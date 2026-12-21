// ISLA CERO - 73: Inteligencia territorial y movilidad autonoma de NPC
var NPC_SPATIAL_MOBILITY={
  records:{},
  tripCache:new WeakMap(),
  routeQueue:[],
  pendingByActor:new Map(),
  actorIds:new WeakMap(),
  actorSequence:0,
  requestSequence:0,
  requestLog:[],
  mutationHistory:[],
  routeStats:{requested:0,completed:0,failed:0,coalesced:0,cancelled:0,rejected:0},
  captureStats:{requested:0,completed:0,failed:0,coalesced:0,cancelled:0,rejected:0,inFlightAtStart:0},
  captureRecords:{},
  movementRecords:{},
  maxMovementRecords:512,
  simulationTime:0,
  captureActive:false,
  captureAvailable:false,
  captureStartSequence:0,
  maxPendingRoutes:384,
  maxRequestLog:512,
  routePumpScheduled:false,
  routePumpRunning:false,

  ensureNpc(npc){
    if(!npc||!npc.n)return null;
    npc.spatialMobility=npc.spatialMobility||{
      mode:'walking',phase:'idle',routeId:'',waypointIndex:0,
      fromAddress:'',toAddress:'',waitUntil:0,decisions:[],failures:[]
    };
    return npc.spatialMobility;
  },

  renderedPosition(npc){
    const cards=typeof window!=='undefined'&&window.ISLA_PILOT_3D&&window.ISLA_PILOT_3D.characterCards;
    const card=cards&&typeof cards.get==='function'?cards.get(npc):null;
    const position=card&&card.sprite&&card.sprite.position;
    return position&&Number.isFinite(position.x)&&Number.isFinite(position.z)
      ?{x:+position.x.toFixed(2),z:+position.z.toFixed(2)}:null;
  },

  movementBlocker(npc,state,goal,distance,record,now){
    const nav=npc&&npc._nav||{};
    const transit=npc&&npc.transitTrip;
    if(npc&&npc.sleepTask)return{system:'schedule',reason:'sleep_task'};
    if(transit&&transit.phase==='riding')return{system:'transit',reason:'riding'};
    if(nav.navState==='waiting_door')return{system:'collision',reason:'door_queue'};
    if(nav.navState==='yielding'||nav.moveState==='yielding'){
      return{system:'collision',reason:'yielding_to_actor'};
    }
    if(nav.moveState==='blocked'||(Number.isFinite(nav.stuckT)&&nav.stuckT>.25)){
      return{system:'collision',reason:'navigation_blocked'};
    }
    if(state&&state.pendingRequest)return{system:'routing',reason:'route_queued'};
    if(state&&state.phase==='replanning')return{system:'routing',reason:'route_replanning'};
    if(state&&state.retryAt>this.clock())return{system:'routing',reason:'route_retry_backoff'};
    if(record&&Number.isFinite(record.lastNavCallAt)&&typeof WORLD_ACTIVITY!=='undefined'
      &&typeof WORLD_ACTIVITY.tierFor==='function'){
      const tier=WORLD_ACTIVITY.tierFor(npc);
      const interval=tier==='veryFar'?6:tier==='far'?1.2:tier==='medium'?.12:0;
      if(interval&&now-record.lastNavCallAt>(interval+.5)*1000){
        return{system:'simulation_scheduler',reason:`navigation_${tier}_interval`,intervalSeconds:interval};
      }
    }
    if(!goal)return{system:'decision',reason:'no_active_destination'};
    if(distance<=.5)return{system:'destination',reason:'arrived'};
    return{system:'navigation',reason:'no_progress_without_reported_blocker'};
  },

  observeMovement(npc,dt,source='simulation'){
    if(!this.diagnosticsEnabled()||!npc||!npc.n)return null;
    const state=this.ensureNpc(npc),position=this.position(npc),now=this.clock();
    const goal=npc.L&&npc.L.gl&&Number.isFinite(npc.L.gl.x)&&Number.isFinite(npc.L.gl.z)
      ?{x:npc.L.gl.x,z:npc.L.gl.z,activity:npc.L.gl.act||''}
      :npc._nav&&Array.isArray(npc._nav.dest)&&Number.isFinite(npc._nav.dest[0])
        ?{x:npc._nav.dest[0],z:npc._nav.dest[1],activity:npc._nav.goalAct||''}:null;
    const distance=goal?Math.hypot(goal.x-position[0],goal.z-position[1]):0;
    const key=String(this.actorKey(npc));
    let record=this.movementRecords[key];
    if(!record){
      record=this.movementRecords[key]={
        id:this.actorLabel(npc),startedAt:now,lastSampleAt:now,lastPosition:null,
        lastMovedAt:now,stationarySince:null,stationaryMs:0,stationarySimulationSeconds:0,
        observations:0,navCalls:0
      };
      const keys=Object.keys(this.movementRecords);
      if(keys.length>this.maxMovementRecords)delete this.movementRecords[keys[0]];
    }
    const prior=record.lastPosition;
    const moved=!!prior&&Math.hypot(position[0]-prior.x,position[1]-prior.z)>.05;
    const active=!!goal&&distance>.5&&!npc.sleepTask
      &&!(npc.transitTrip&&npc.transitTrip.phase==='riding');
    if(moved||!active){
      record.stationarySince=null;
      record.stationaryMs=0;
      record.stationarySimulationSeconds=0;
      if(moved)record.lastMovedAt=now;
    }else if(active){
      if(record.stationarySince===null)record.stationarySince=now;
      if(source!=='navStep'&&Number.isFinite(dt)&&dt>0)record.stationarySimulationSeconds+=dt;
      record.stationaryMs=Math.max(0,now-record.stationarySince);
    }
    const blocker=this.movementBlocker(npc,state,goal,distance,record,now);
    const rendered=this.renderedPosition(npc);
    const hasSplitPosition=Number.isFinite(npc.px)&&Number.isFinite(npc.x)
      &&Number.isFinite(npc.pz)&&Number.isFinite(npc.z);
    record.lastSampleAt=now;
    record.lastPosition={x:position[0],z:position[1]};
    record.observations++;
    if(source==='navStep'){record.navCalls++;record.lastNavCallAt=now}
    record.active=active;
    record.logicalPosition={x:+position[0].toFixed(2),z:+position[1].toFixed(2)};
    record.visualPosition=rendered;
    record.renderPositionDelta=rendered
      ?+Math.hypot(rendered.x-position[0],rendered.z-position[1]).toFixed(2):null;
    record.positionFieldMismatch=hasSplitPosition
      ?+Math.hypot(npc.px-npc.x,npc.pz-npc.z).toFixed(2):0;
    record.goal=goal;
    record.distanceToGoal=+distance.toFixed(2);
    record.blocker=active?blocker:null;
    record.reason=active?blocker.reason:(goal?'destination_reached':'no_active_destination');
    record.navigationState=npc._nav&&{
      moveState:npc._nav.moveState||'unknown',navState:npc._nav.navState||'unknown',
      stuckSeconds:+(npc._nav.stuckT||0).toFixed(2),recoveries:npc._nav.recovers||0
    };
    record.simulationTier=typeof WORLD_ACTIVITY!=='undefined'
      &&typeof WORLD_ACTIVITY.tierFor==='function'?WORLD_ACTIVITY.tierFor(npc):'unknown';
    const mind=typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.getMind==='function'
      ?NPC_MIND.getMind(npc.n,npc):null;
    record.decision=mind?{
      action:mind.lastDecision||'',decisionDay:mind.lastDecisionDay||0,
      pending:!!(mind.pendingDecision||npc.pendingDecision||npc.L&&npc.L.pendingDecision),
      pendingReason:mind.pendingDecision&&mind.pendingDecision.reason
        ||npc.pendingDecision&&npc.pendingDecision.reason
        ||npc.L&&npc.L.pendingDecision&&npc.L.pendingDecision.reason||''
    }:null;
    const simNow=typeof tm==='number'?tm:this.simulationTime;
    record.conversationActive=Number.isFinite(npc.sht)&&npc.sht>simNow;
    return record;
  },

  getMovementDiagnostics(){
    if(!this.diagnosticsEnabled())return{active:0,stationary:0,byBlocker:{},actors:[]};
    const active=Object.values(this.movementRecords).filter(record=>record.active);
    const stationary=active.filter(record=>record.stationarySince!==null);
    const actors=stationary.sort((a,b)=>b.stationaryMs-a.stationaryMs)
      .map(record=>({
        id:record.id,stationaryMs:+record.stationaryMs.toFixed(1),
        stationarySimulationSeconds:+record.stationarySimulationSeconds.toFixed(2),
        logicalPosition:record.logicalPosition,visualPosition:record.visualPosition,
        renderPositionDelta:record.renderPositionDelta,
        positionFieldMismatch:record.positionFieldMismatch,goal:record.goal,
        distanceToGoal:record.distanceToGoal,blocker:record.blocker,
        navigationState:record.navigationState,simulationTier:record.simulationTier,
        decision:record.decision,
        conversationActive:record.conversationActive,observations:record.observations,
        navCalls:record.navCalls
      }));
    const byBlocker={};
    for(const actor of stationary){
      const key=actor.blocker&&actor.blocker.system||'unknown';
      byBlocker[key]=(byBlocker[key]||0)+1;
    }
    return{scope:this.captureAvailable?'scenario':'session',active:active.length,
      stationary:stationary.length,byBlocker,actors};
  },

  clock(){
    return typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():Date.now();
  },

  actorKey(npc){
    if(!this.actorIds.has(npc))this.actorIds.set(npc,++this.actorSequence);
    return this.actorIds.get(npc);
  },

  actorLabel(npc){
    return String(npc&&(npc.id||npc.n)||`actor-${this.actorKey(npc)}`);
  },

  diagnosticsEnabled(){
    return typeof window!=='undefined'&&window.ISLA_PERFORMANCE
      &&window.ISLA_PERFORMANCE.diagnosticMode==='detail';
  },

  beginCapture(){
    this.captureActive=true;this.captureAvailable=true;
    this.captureStartSequence=this.requestSequence;
    this.captureStats={requested:0,completed:0,failed:0,coalesced:0,cancelled:0,rejected:0,
      inFlightAtStart:this.routeQueue.length};
    this.captureRecords={};
    this.movementRecords={};
    return this.requestSequence;
  },

  endCapture(){
    this.captureActive=false;
  },

  requestPriority(npc,mode){
    const position=this.position(npc),player=typeof pl!=='undefined'?pl:null;
    const distance=player?Math.hypot(position[0]-player.x,position[1]-player.z):100;
    let score=Math.max(0,200-distance);
    const goal=npc&&npc.L&&npc.L.gl;
    if(goal&&goal.act==='urgent'||npc&&npc.emergencyAssignment)score+=1000;
    if(npc===((typeof cur!=='undefined')?cur:null))score+=500;
    if(mode==='private_vehicle'||mode==='driving')score+=300;
    if(mode==='public_transport'||npc&&npc.transitTrip)score+=150;
    if(npc&&(npc.transportAssignment||npc.publicServiceAssignment))score+=100;
    return score;
  },

  insertRouteRequest(request){
    request.effectivePriority=request.priority+Math.max(0,this.clock()-request.createdAt)*.05;
    let index=this.routeQueue.findIndex(item=>
      item.priority+Math.max(0,this.clock()-item.createdAt)*.05<request.effectivePriority);
    if(index<0)index=this.routeQueue.length;
    this.routeQueue.splice(index,0,request);
  },

  scheduleRoutePump(){
    if(this.routePumpScheduled||this.routePumpRunning||!this.routeQueue.length)return;
    if(typeof window==='undefined'||typeof window.requestAnimationFrame!=='function')return;
    this.routePumpScheduled=true;
    window.requestAnimationFrame(()=>this.pumpRoutes());
  },

  cancelRouteRequest(npc,reason='obsolete'){
    const actorKey=this.actorKey(npc),request=this.pendingByActor.get(actorKey);
    if(!request)return;
    request.cancelled=true;
    request.result=reason;
    this.pendingByActor.delete(actorKey);
    this.routeQueue=this.routeQueue.filter(item=>item!==request);
    this.routeStats.cancelled++;
    if(this.captureActive)this.captureStats.cancelled++;
    const state=this.ensureNpc(npc);
    if(state&&state.pendingRequest===request.id)state.pendingRequest='';
    request.status='cancelled';
    if(this.diagnosticsEnabled())this.updateRouteRecord(request);
    request.search=null;request.npc=null;
  },

  queueRouteRequest(npc,gx,gz,force=false){
    if(!npc||typeof WSD==='undefined'||typeof WSD.beginRouteSearch!=='function'
      ||typeof WSD.advanceRouteSearch!=='function')return null;
    const state=this.ensureNpc(npc),from=this.position(npc),goal={x:+gx,z:+gz};
    const mode=this.decideMode(npc,goal),routingMode=mode==='driving'?'vehicle':'pedestrian';
    const graphSignature=typeof WSD.topology!=='undefined'&&WSD.topology._roadSignature||'';
    const graphRevision=typeof WSD.topology!=='undefined'&&WSD.topology._revision||0;
    const signature=`${routingMode}:${goal.x.toFixed(1)}:${goal.z.toFixed(1)}:${graphSignature}:${graphRevision}`;
    const actorKey=this.actorKey(npc),existing=this.pendingByActor.get(actorKey);
    if(existing&&!existing.cancelled&&existing.signature===signature){
      this.routeStats.coalesced++;
      if(this.captureActive)this.captureStats.coalesced++;
      return null;
    }
    if(existing)this.cancelRouteRequest(npc,'superseded');
    const reason=state.pendingReason||(!state.routeSignature?'initial':state.retryCount?'progressive_retry':'destination_changed');
    state.pendingReason='';
    state.destinationX=goal.x;state.destinationZ=goal.z;
    state.mode=mode;
    state.route=null;
    const routeRequest={
      id:`route-${++this.requestSequence}`,sequence:this.requestSequence,actorKey,npcId:this.actorLabel(npc),npc,
      start:{x:from[0],z:from[1]},destination:goal,mode,routingMode,reason,
      previousRoute:state.lastRouteSummary||null,attempts:(state.retryCount||0)+1,
      graphState:{roadSignature:graphSignature,graphRevision,
        mutationVersion:typeof S!=='undefined'&&S.spatial&&S.spatial.mutations&&S.spatial.mutations.version||0},
      territorialChanges:this.mutationHistory.slice(-5),signature,
      priority:this.requestPriority(npc,mode),createdAt:this.clock(),workMs:0,
      status:'queued',search:null,cancelled:false
    };
    if(this.diagnosticsEnabled()){
      this.requestLog.push(routeRequest);
      if(this.requestLog.length>this.maxRequestLog)this.requestLog.shift();
    }
    this.routeStats.requested++;
    if(this.captureActive)this.captureStats.requested++;
    this.pendingByActor.set(actorKey,routeRequest);
    state.pendingRequest=routeRequest.id;
    state.phase='replanning';
    if(this.routeQueue.length>=this.maxPendingRoutes){
      const lowest=this.routeQueue[this.routeQueue.length-1];
      if(lowest&&lowest.priority>routeRequest.priority){
        this.routeQueue.pop();
        this.routeStats.rejected++;
        if(this.captureActive)this.captureStats.rejected++;
        if(this.pendingByActor.get(lowest.actorKey)===lowest)this.pendingByActor.delete(lowest.actorKey);
        lowest.status='dropped_queue_limit';
        const droppedState=this.ensureNpc(lowest.npc);
        if(droppedState&&droppedState.pendingRequest===lowest.id){
          droppedState.pendingRequest='';
          droppedState.phase='replanning';
          droppedState.retryAt=this.clock()+1000;
        }
        if(this.diagnosticsEnabled())this.updateRouteRecord(lowest);
        lowest.search=null;lowest.npc=null;
      }else{
        routeRequest.status='rejected_queue_limit';
        this.pendingByActor.delete(actorKey);
        state.pendingRequest='';
        state.retryAt=this.clock()+1000;
        this.routeStats.rejected++;
        if(this.captureActive)this.captureStats.rejected++;
        if(this.diagnosticsEnabled())this.updateRouteRecord(routeRequest);
        routeRequest.npc=null;
        return null;
      }
    }
    this.insertRouteRequest(routeRequest);
    if(this.diagnosticsEnabled())this.updateRouteRecord(routeRequest);
    this.scheduleRoutePump();
    return null;
  },

  pumpRoutes(){
    if(this.routePumpRunning)return;
    this.routePumpScheduled=false;
    this.routePumpRunning=true;
    const started=this.clock(),budgetMs=1.0,maxExpansions=32;
    let expanded=0,startedNew=0;
    try{
      while(this.routeQueue.length&&expanded<maxExpansions&&this.clock()-started<budgetMs){
        const request=this.routeQueue.shift();
        if(request.cancelled||this.pendingByActor.get(request.actorKey)!==request)continue;
        let stepStarted=this.clock();
        if(!request.search){
          if(Math.hypot(request.destination.x-request.start.x,request.destination.z-request.start.z)<2.2){
            this.completeRouteRequest(request,{ok:true,path:[{x:request.destination.x,z:request.destination.z}],roadIds:[],distance:0});
            continue;
          }
          if(startedNew>=1){this.insertRouteRequest(request);break}
          startedNew++;
          request.status='searching';
          const initial=WSD.beginRouteSearch(request.start,request.destination,request.routingMode);
          request.workMs+=Math.max(0,this.clock()-stepStarted);
          if(initial.done){
            this.completeRouteRequest(request,initial.route);
            continue;
          }
          request.search=initial.search;
          stepStarted=this.clock();
        }
        const advanced=WSD.advanceRouteSearch(request.search,Math.min(12,maxExpansions-expanded));
        request.workMs+=Math.max(0,this.clock()-stepStarted);
        expanded+=advanced.expanded||1;
        if(advanced.done)this.completeRouteRequest(request,advanced.route);
        else this.insertRouteRequest(request);
      }
    }finally{
      this.routePumpRunning=false;
      this.scheduleRoutePump();
    }
  },

  completeRouteRequest(request,route){
    if(request.cancelled||this.pendingByActor.get(request.actorKey)!==request)return;
    const state=this.ensureNpc(request.npc),ok=!!(route&&route.ok);
    if(request.graphState.graphRevision!==(typeof WSD.topology!=='undefined'&&WSD.topology._revision||0)){
      request.status='cancelled_graph_changed';request.result='stale_graph';
      request.durationMs=+request.workMs.toFixed(3);
      this.routeStats.cancelled++;
      if(this.captureActive)this.captureStats.cancelled++;
      state.pendingRequest='';state.routeSignature='';state.pendingReason='graph_changed';
      this.pendingByActor.delete(request.actorKey);
      if(this.diagnosticsEnabled())this.updateRouteRecord(request);
      request.search=null;request.npc=null;
      return;
    }
    state.route=ok?route:null;
    state.routeSignature=request.signature;
    state.mode=request.mode;
    state.phase=ok?(request.mode==='public_transport'?'waiting':request.mode==='private_vehicle'?'parking':'walking'):'replanning';
    state.waypointIndex=0;
    state.pendingRequest='';
    const path=route&&Array.isArray(route.path)?route.path:[];
    const pathSummary=path.length>40
      ?[...path.slice(0,20),...path.slice(-20)].map(point=>({x:point.x,z:point.z}))
      :path.map(point=>({x:point.x,z:point.z}));
    state.lastRouteSummary={ok,mode:request.mode,pathNodes:path.length,path:pathSummary,
      pathTruncated:path.length>40,roadIds:route&&Array.isArray(route.roadIds)?route.roadIds.slice():[]};
    if(ok){
      state.retryCount=0;state.retryAt=0;
      state.toAddress=this.addressForPoint(request.destination.x,request.destination.z);
      this.routeStats.completed++;
      if(this.captureActive)this.captureStats.completed++;
    }else{
      state.retryCount=(state.retryCount||0)+1;
      state.retryAt=this.clock()+Math.min(30000,1000*Math.pow(2,Math.min(5,state.retryCount-1)));
      state.failures.unshift({day:typeof S!=='undefined'?S.d||1:1,type:'route_failed',reason:route&&route.reason||'No se encontro ruta'});
      state.failures=state.failures.slice(0,12);
      this.routeStats.failed++;
      if(this.captureActive)this.captureStats.failed++;
    }
    request.status=ok?'completed':'failed';
    request.result=ok?'success':route&&route.reason||'unreachable';
    request.routeResult=state.lastRouteSummary;
    request.durationMs=+request.workMs.toFixed(3);
    request.completedAt=this.clock();
    const perf=typeof window!=='undefined'&&window.ISLA_PERFORMANCE;
    if(perf)perf.record('navigation.route-recalculation',request.workMs);
    this.pendingByActor.delete(request.actorKey);
    if(this.diagnosticsEnabled())this.updateRouteRecord(request);
    request.search=null;request.npc=null;
  },

  updateRouteRecord(request){
    const outcome=['completed','failed','cancelled','cancelled_graph_changed','dropped_queue_limit','rejected_queue_limit'].includes(request.status);
    const update=(records,countRequest,countOutcome)=>{
      const key=String(request.actorKey);
      let record=records[key];
      if(!record){
        record=records[key]={id:request.npcId,requests:0,completed:0,failed:0,totalMs:0,last:null};
        const keys=Object.keys(records);
        if(keys.length>512)delete records[keys[0]];
      }
      if(countRequest)record.requests++;
      if(countOutcome){
        if(request.status==='completed')record.completed++;
        if(request.status==='failed')record.failed++;
        record.totalMs+=request.durationMs||0;
      }
      record.last={id:request.id,destination:request.destination,mode:request.mode,
        reason:request.reason,result:request.result||request.status,durationMs:request.durationMs||0};
    };
    if(!request.sessionCounted||outcome&&!request.sessionOutcomeCounted){
      update(this.records,!request.sessionCounted,outcome&&!request.sessionOutcomeCounted);
      request.sessionCounted=true;
      if(outcome)request.sessionOutcomeCounted=true;
    }
    if(this.captureActive&&(!request.captureCounted||outcome&&!request.captureOutcomeCounted)){
      update(this.captureRecords,request.sequence>this.captureStartSequence&&!request.captureCounted,
        outcome&&!request.captureOutcomeCounted);
      request.captureCounted=true;
      if(outcome)request.captureOutcomeCounted=true;
    }
  },

  getDiagnostics(afterRequestId=0){
    if(!this.diagnosticsEnabled())return{queueDepth:this.routeQueue.length,stats:Object.assign({},this.routeStats),topActors:[],requests:[],movement:null};
    const scenarioRecords=this.captureAvailable?this.captureRecords:this.records;
    const topActors=Object.values(scenarioRecords).sort((a,b)=>b.requests-a.requests||b.totalMs-a.totalMs)
      .slice(0,30).map(record=>({id:record.id,requests:record.requests,completed:record.completed,
        failed:record.failed,totalMs:+record.totalMs.toFixed(3),last:record.last}));
    const sessionTopActors=Object.values(this.records).sort((a,b)=>b.requests-a.requests||b.totalMs-a.totalMs)
      .slice(0,30).map(record=>({id:record.id,requests:record.requests,completed:record.completed,
        failed:record.failed,totalMs:+record.totalMs.toFixed(3),last:record.last}));
    const requests=this.requestLog.filter(request=>request.sequence>afterRequestId).slice(-64).map(request=>({
      id:request.id,sequence:request.sequence,npcId:request.npcId,start:request.start,destination:request.destination,
      mode:request.mode,routingMode:request.routingMode,reason:request.reason,
      previousRoute:request.previousRoute,result:request.result||request.status,
      routeResult:request.routeResult||null,durationMs:request.durationMs||0,
      attempts:request.attempts,graphState:request.graphState,
      territorialChanges:request.territorialChanges
    }));
    return{scope:this.captureAvailable?'scenario':'session',queueDepth:this.routeQueue.length,
      stats:Object.assign({},this.captureAvailable?this.captureStats:this.routeStats),
      sessionStats:Object.assign({},this.routeStats),topActors,sessionTopActors,requests,lastRequestId:this.requestSequence,
      movement:this.getMovementDiagnostics()};
  },

  position(npc){
    if(typeof pp==='function')return pp(npc);
    return[npc.px??npc.x??0,npc.pz??npc.z??0];
  },

  addressForPoint(x,z,knownAddress){
    if(knownAddress)return knownAddress;
    if(typeof WSD!=='undefined'&&typeof WSD.getAddress==='function'){
      const parcel=WSD.parcelAt&&WSD.parcelAt(x,z);
      if(parcel){
        const address=WSD.getAddress(parcel.id)||WSD.assignAddress(parcel.id);
        if(address&&address.address)return address.address;
      }
    }
    const district=typeof WSD!=='undefined'?WSD.districtForPoint(x,z):'exterior';
    return `${district||'exterior'} · ${x.toFixed(1)},${z.toFixed(1)}`;
  },

  personalVehicle(npc){
    if(typeof VEHICLE_OWNER_MAP==='object')return VEHICLE_OWNER_MAP[npc.n]||null;
    const units=typeof S!=='undefined'&&S.vehWorld&&S.vehWorld.units?Object.values(S.vehWorld.units):[];
    return units.find(unit=>unit.purpose==='personal'&&(unit.owner===npc.n||unit.driverNpc===npc.n))||null;
  },

  personalTrafficVehicle(npc){
    const unit=this.personalVehicle(npc);
    if(!unit||typeof TR==='undefined'||!Array.isArray(TR))return null;
    let veh=TR.find(v=>v&&(v.vehicleId===unit.id||(v.purpose==='personal'&&v.driverNpc===npc.n)));
    if(!veh){
      const ux=Number.isFinite(unit.pos&&unit.pos.x)?unit.pos.x:0;
      const uz=Number.isFinite(unit.pos&&unit.pos.z)?unit.pos.z:0;
      veh={
        ax:'x',dir:1,t:unit.model==='moto'?'moto':'car',c:unit.color||'#3a86ff',
        laneC:Math.abs(uz)<20?0:-76,off:uz,pos:ux,x:ux,z:uz,
        mn:-136,mx:102,v:0,sp:unit.model==='deportivo'?9.2:7.2,
        len:unit.model==='moto'?2.1:unit.model==='pickup'?4.4:3.8,
        wd:unit.model==='moto'?.65:1.75,
        hold:0,wait:0,st:'parked',parkEnd:Infinity,
        k:850+TR.length,n:unit.n,plate:unit.plate,
        vehicleId:unit.id,driverNpc:npc.n,owner:unit.owner||npc.n,
        purpose:'personal',persistent:true,trafficRole:'resident',
        driverStyle:unit.driverStyle||'prudente'
      };
      TR.push(veh);
    }
    return{unit,veh};
  },

  syncNpcPosition(npc,x,z){
    npc.x=x;npc.z=z;
    if(Number.isFinite(npc.px))npc.px=x;
    if(Number.isFinite(npc.pz))npc.pz=z;
    if(npc.L){npc.L.x=x;npc.L.z=z}
  },

  managePersonalDriving(npc,goal){
    if(!npc||!npc.L||npc.transitTrip||npc.transportAssignment||npc.publicServiceAssignment||npc.sleepTask)return false;
    const pair=this.personalTrafficVehicle(npc);
    if(!pair)return false;
    const {unit,veh}=pair;
    const [nx,nz]=this.position(npc);
    const trip=npc.drivingTrip;

    if(trip&&trip.phase==='driving'){
      this.syncNpcPosition(npc,veh.x,veh.z);
      if(unit.pos){unit.pos.x=veh.x;unit.pos.z=veh.z}
      const distToDest=Math.hypot(veh.x-trip.dest.x,veh.z-trip.dest.z);
      const routeDone=!veh.wsdRoute||veh.wsdRoute.index>=veh.wsdRoute.waypoints.length-1;
      if(distToDest<=10||(routeDone&&distToDest<=14)){
        veh.st='parked';veh.v=0;veh.parkEnd=Infinity;veh.turn=null;veh.trafficYaw=null;
        veh.autonomousTrip=null;veh.wsdRoute=null;
        if(unit.pos){unit.pos.x=veh.x;unit.pos.z=veh.z}
        unit.parked=true;unit.engineOn=false;
        const exitPt=(typeof vehDoorPt==='function'?vehDoorPt(veh):[veh.x,veh.z+1.6]);
        const safeExit=this.safeSidewalkPoint(exitPt[0],exitPt[1])||{x:exitPt[0],z:exitPt[1]};
        this.syncNpcPosition(npc,safeExit.x,safeExit.z);
        npc.vis=1;npc.mv=0;
        npc.drivingTrip=null;
        npc.L.gl=trip.goal;
        const st=this.ensureNpc(npc);
        st.mode='walking';st.phase='walking';st.route=null;st.routeSignature='';
        if(typeof shout==='function')shout(npc,'Ya estacioné; voy a hacer lo mío.',2.0);
      }
      return true;
    }

    if(trip&&trip.phase==='to_vehicle'){
      const distToVeh=Math.hypot(nx-veh.x,nz-veh.z);
      if(distToVeh<=4.5){
        const roads=typeof trafficWsdRoads==='function'?trafficWsdRoads():[];
        let road=typeof trafficRoadAt==='function'?trafficRoadAt(veh.x,veh.z,veh.ax):null;
        if(!road&&roads.length){
          let best=null,bestD=Infinity;
          for(const r of roads){
            if(typeof trafficRoadIsClosed==='function'&&trafficRoadIsClosed(r.id))continue;
            const cx=Math.max(r.x0,Math.min(r.x1,veh.x)),cz=Math.max(r.z0,Math.min(r.z1,veh.z));
            const d=Math.hypot(cx-veh.x,cz-veh.z);
            if(d<bestD){bestD=d;best=r}
          }
          road=best;
        }
        if(road){
          veh.ax=road.ax;veh.laneC=road.laneC;veh.roadId=road.id;
          const alongDest=road.ax==='x'?trip.dest.x:trip.dest.z;
          const alongCur=road.ax==='x'?veh.x:veh.z;
          veh.dir=alongDest>=alongCur?1:-1;
          const margin=Math.max(2,veh.len/2+.5);
          veh.mn=road.mn+margin;veh.mx=road.mx-margin;
          veh.pos=Math.max(veh.mn,Math.min(veh.mx,alongCur));
          veh.off=road.laneC+(typeof trafficRoadLaneOffset==='function'?trafficRoadLaneOffset(veh,road,veh.dir,veh.ax):0);
          veh.x=road.ax==='z'?veh.off:veh.pos;
          veh.z=road.ax==='z'?veh.pos:veh.off;
        }
        veh.st='drive';veh.parkEnd=0;veh.pk=null;veh.v=0;veh.hold=0;veh.wait=0;veh.stallTime=0;
        veh.autonomousTrip={npcName:npc.n,npc,vehicleId:unit.id,dest:{...trip.dest}};
        veh.wsdRoute=typeof trafficPlanWsdRoute==='function'?trafficPlanWsdRoute(veh,trip.dest):null;
        unit.parked=false;unit.engineOn=true;
        trip.phase='driving';
        npc.vis=0;npc.mv=0;
        this.syncNpcPosition(npc,veh.x,veh.z);
        const st=this.ensureNpc(npc);
        st.mode='driving';st.phase='driving';
        if(typeof shout==='function')shout(veh,`${npc.n} enciende su vehículo y sale hacia su destino.`,2.0);
        return true;
      }
      return true;
    }

    if(!goal||!Number.isFinite(goal.x)||!Number.isFinite(goal.z))return false;
    const distToGoal=Math.hypot(goal.x-nx,goal.z-nz);
    const vehDistToGoal=Math.hypot(goal.x-veh.x,goal.z-veh.z);
    if(distToGoal>18&&vehDistToGoal>14&&veh.st==='parked'&&!veh.autonomousTrip){
      npc.drivingTrip={
        phase:'to_vehicle',vehicleId:unit.id,
        dest:{x:goal.x,z:goal.z,act:goal.act||''},
        goal:{...goal}
      };
      const st=this.ensureNpc(npc);
      st.mode='walking';st.phase='to_vehicle';st.route=null;st.routeSignature='';
      return true;
    }
    return false;
  },

  decideMode(npc,destination){
    const state=this.ensureNpc(npc);
    const mind=npc&&npc.L&&npc.L.m?npc.L:{m:0};
    const from=this.position(npc),distance=destination?Math.hypot(destination.x-from[0],destination.z-from[1]):0;
    if(npc&&npc.drivingTrip&&npc.drivingTrip.phase==='driving')return'driving';
    if(npc&&npc.drivingTrip&&npc.drivingTrip.phase==='to_vehicle')return'walking';
    if(npc&&npc.transportAssignment||npc&&npc.publicServiceAssignment)return'walking';
    if(this.personalVehicle(npc)&&distance>18&&!(npc&&npc.drivingTrip))return'private_vehicle';
    if(typeof NPC_TRANSIT!=='undefined'){
      const trip=NPC_TRANSIT.destinationFor(npc);
      if(trip&&(npc.L&&npc.L.m||0)>=1&&distance>32)return'public_transport';
    }
    if(npc&&npc._nav&&npc._nav.goalAct==='urgent')return'walking';
    if(npc&&npc.L&&npc.L.hp!==undefined&&npc.L.hp<25)return'walking';
    if((typeof RAIN==='number'&&RAIN>.55)&&distance<28)return'walking';
    if(distance<=4)return'walking';
    if(distance<=24&&(typeof mind.m==='number'?mind.m:0)<8)return'walking';
    return'walking';
  },

  plan(npc,gx,gz,force=false){
    if(!npc||typeof WSD==='undefined'||typeof WSD.findRoute!=='function')return null;
    const state=this.ensureNpc(npc),from=this.position(npc),goal={x:+gx,z:+gz};
    const mode=this.decideMode(npc,goal);
    const routingMode=mode==='driving'?'vehicle':'pedestrian';
    const signature=`${routingMode}:${goal.x.toFixed(1)}:${goal.z.toFixed(1)}:${typeof WSD.topology!=='undefined'&&WSD.topology._roadSignature||''}:${typeof WSD.topology!=='undefined'&&WSD.topology._revision||0}`;
    if(!force&&state.routeSignature===signature&&state.route)return state.route;
    if(typeof WSD.beginRouteSearch!=='function'||typeof WSD.advanceRouteSearch!=='function'){
      const route=WSD.findRoute({x:from[0],z:from[1]},{x:goal.x,z:goal.z},routingMode);
      state.mode=mode;      state.phase=mode==='public_transport'?'waiting':mode==='private_vehicle'?'parking':'walking';
      state.routeSignature=signature;state.route=route.ok?route:null;
      state.destinationX=goal.x;state.destinationZ=goal.z;
      state.waypointIndex=0;
      return state.route;
    }
    this.queueRouteRequest(npc,goal.x,goal.z,force);
    return state.route;
  },

  waypoint(npc,gx,gz){
    if(!npc)return{x:gx,z:gz};
    const state=this.ensureNpc(npc);
    if(!state.route||!Array.isArray(state.route.path)||state.route.path.length<2)return{x:gx,z:gz};
    const [x,z]=this.position(npc);
    const path=state.route.path;
    if(state.waypointIndex>=path.length)return{x:gx,z:gz};
    let index=Math.min(state.waypointIndex,path.length-1);
    const onRoad=typeof WSD!=='undefined'&&typeof WSD.roadAt==='function'&&!!WSD.roadAt(x,z);
    // Avoid backtracking to path[0] when already positioned along the first segment toward path[1]
    if(index===0&&path.length>=2&&!onRoad){
      const a=path[0],b=path[1];
      const segDx=b.x-a.x,segDz=b.z-a.z,segLenSq=segDx*segDx+segDz*segDz;
      if(segLenSq>.25){
        const t=((x-a.x)*segDx+(z-a.z)*segDz)/segLenSq;
        const dToB=Math.hypot(b.x-x,b.z-z),dAB=Math.sqrt(segLenSq);
        if(t>.1&&dToB<dAB&&!this.stepEntersRoadOffCrosswalk(x,z,b.x,b.z,Math.min(dToB,2.5))){
          index=1;
        }
      }
    }
    const canAdvanceTo=nextIdx=>{
      if(!onRoad)return true;
      const nextPt=nextIdx<path.length?path[nextIdx]:{x:gx,z:gz};
      return !this.stepEntersRoadOffCrosswalk(x,z,nextPt.x,nextPt.z,1.2);
    };
    while(index<path.length-1&&Math.hypot(path[index].x-x,path[index].z-z)<1.0&&canAdvanceTo(index+1))index++;
    // Go directly to a nearby goal if closer than the current waypoint (or already closer to goal than waypoint is) and no road lies in between
    const distToGoal=Math.hypot(gx-x,gz-z);
    const wpToGoal=Math.hypot(gx-path[index].x,gz-path[index].z);
    if(!onRoad&&distToGoal<10&&(distToGoal<Math.hypot(path[index].x-x,path[index].z-z)||wpToGoal>distToGoal)
      &&!this.stepEntersRoadOffCrosswalk(x,z,gx,gz,distToGoal)){
      state.waypointIndex=path.length;
      return{x:gx,z:gz};
    }
    // If stuck trying to reach an obstructed waypoint (intermediate or final), advance past it
    const nav=npc._nav;
    if(!onRoad&&nav&&(nav.stuckT>1.2||(nav.recovers||0)>=3)){
      if(index<path.length-1&&canAdvanceTo(index+1)){
        index++;
        nav.stuckT=0;nav.recovers=0;nav.planAt=NaN;
      }else if(index===path.length-1&&!this.stepEntersRoadOffCrosswalk(x,z,gx,gz,Math.min(2.5,distToGoal))){
        state.waypointIndex=path.length;
        nav.stuckT=0;nav.recovers=0;nav.planAt=NaN;
        return{x:gx,z:gz};
      }
    }
    state.waypointIndex=index;
    const point=path[index];
    if(index===path.length-1&&point&&Math.hypot(point.x-x,point.z-z)<1&&canAdvanceTo(path.length)){
      state.waypointIndex=path.length;
      return{x:gx,z:gz};
    }
    if(point)return{x:+point.x,z:+point.z};
    return{x:gx,z:gz};
  },

  crosswalkAt(x,z,margin=.35){
    if(typeof WSD==='undefined'||!WSD.topology)return null;
    let list=WSD.topology.crosswalks;
    if((!list||!Object.keys(list).length)&&typeof WSD.rebuildTopology==='function'){
      WSD.rebuildTopology();
      list=WSD.topology.crosswalks;
    }
    if(!list)return null;
    for(const cross of Object.values(list)){
      const g=cross&&cross.geometry;
      if(!g)continue;
      if(x>=g.x0-margin&&x<=g.x1+margin&&z>=g.z0-margin&&z<=g.z1+margin)return cross;
    }
    return null;
  },

  isInCrosswalk(x,z,margin=.35){
    return !!this.crosswalkAt(x,z,margin);
  },

  animalCrossingExit(animal,tx,tz){
    const {x,z}=animal;
    if(animal._crossExit){
      const exit=animal._crossExit;
      if(!animal._blocked&&Math.hypot(exit.x-x,exit.z-z)>.28&&Math.hypot(exit.x-x,exit.z-z)<24)return exit;
      animal._crossExit=null;
      return null;
    }
    if(typeof WSD==='undefined'||!WSD.topology?.crosswalks)return null;
    const g=this.crosswalkAt(x,z,0)?.geometry;
    if(!g)return null;
    const horizontal=g.x1-g.x0>=g.z1-g.z0;
    const lo=horizontal?g.x0:g.z0,hi=horizontal?g.x1:g.z1;
    const current=horizontal?x:z,goal=horizontal?tx:tz;
    const forward=goal>hi||(goal>=lo&&current>(lo+hi)/2);
    if(goal>=lo&&goal<=hi&&animal.species&&animal.tx===tx&&animal.tz===tz)animal.stateTimer=0;
    for(const side of [forward,!forward]){
      const end=side?hi+.55:lo-.55;
      const exit=horizontal?{x:end,z:(g.z0+g.z1)/2}:{x:(g.x0+g.x1)/2,z:end};
      const building=typeof bldAt==='function'&&bldAt(exit.x,exit.z,.25);
      if(building&&!building.openAir)continue;
      animal._crossExit=exit;
      return exit;
    }
    return null;
  },

  crosswalkGuidePoint(x,z,tx,tz){
    const cross=this.crosswalkAt(x,z,.4);
    if(!cross||!cross.geometry)return null;
    const g=cross.geometry;
    const horiz=(g.x1-g.x0)>=(g.z1-g.z0);
    const gx=horiz?Math.max(g.x0,Math.min(g.x1,tx)):(g.x0+g.x1)/2;
    const gz=horiz?(g.z0+g.z1)/2:Math.max(g.z0,Math.min(g.z1,tz));
    if(Math.hypot(gx-x,gz-z)>.3)return{x:+gx.toFixed(2),z:+gz.toFixed(2)};
    return null;
  },

  safeSidewalkPoint(x,z,tx,tz){
    if(typeof WSD==='undefined'||typeof WSD.roadAt!=='function')return null;
    const road=WSD.roadAt(x,z);
    if(!road)return null;
    const pad=.65;
    const biasGoal=Number.isFinite(tx)&&Number.isFinite(tz);
    const candidates=[
      {x:road.x0-pad,z,d:biasGoal?Math.hypot(road.x0-pad-tx,z-tz):Math.abs(x-(road.x0-pad))},
      {x:road.x1+pad,z,d:biasGoal?Math.hypot(road.x1+pad-tx,z-tz):Math.abs(x-(road.x1+pad))},
      {x,z:road.z0-pad,d:biasGoal?Math.hypot(x-tx,road.z0-pad-tz):Math.abs(z-(road.z0-pad))},
      {x,z:road.z1+pad,d:biasGoal?Math.hypot(x-tx,road.z1+pad-tz):Math.abs(z-(road.z1+pad))}
    ].sort((a,b)=>a.d-b.d);
    for(const c of candidates){
      if(!WSD.roadAt(c.x,c.z))return{x:+c.x.toFixed(2),z:+c.z.toFixed(2)};
    }
    return{x:+candidates[0].x.toFixed(2),z:+candidates[0].z.toFixed(2)};
  },

  sidewalkApproachForCrosswalk(x,z,road,cross){
    if(!road||!cross||typeof WSD==='undefined'||typeof WSD.roadAt!=='function')return null;
    const pad=.75;
    const horizontal=(road.x1-road.x0)>=(road.z1-road.z0);
    let ax,az;
    if(horizontal){
      az=z<=(road.z0+road.z1)/2?road.z0-pad:road.z1+pad;
      ax=cross.x;
    }else{
      ax=x<=(road.x0+road.x1)/2?road.x0-pad:road.x1+pad;
      az=cross.z;
    }
    const candidates=[{x:ax,z:az}];
    if(horizontal){
      candidates.push({x:ax-1.2,z:az},{x:ax+1.2,z:az});
    }else{
      candidates.push({x:ax,z:az-1.2},{x:ax,z:az+1.2});
    }
    for(const c of candidates){
      if(!WSD.roadAt(c.x,c.z)||this.isInCrosswalk(c.x,c.z)){
        return{x:+c.x.toFixed(2),z:+c.z.toFixed(2)};
      }
    }
    return{x:+ax.toFixed(2),z:+az.toFixed(2)};
  },

  stepEntersRoadOffCrosswalk(x,z,tx,tz,stepDist=.8){
    if(typeof WSD==='undefined'||typeof WSD.roadAt!=='function')return null;
    const dx=tx-x,dz=tz-z,dist=Math.hypot(dx,dz);
    if(dist<1e-4)return null;
    const probeDist=Math.min(dist,Math.max(stepDist,.85));
    const steps=Math.max(2,Math.ceil(probeDist/.35));
    for(let i=1;i<=steps;i++){
      const t=i/steps;
      const sx=x+(dx/dist)*probeDist*t;
      const sz=z+(dz/dist)*probeDist*t;
      const rd=WSD.roadAt(sx,sz);
      if(rd&&!this.isInCrosswalk(sx,sz))return{x:sx,z:sz,road:rd};
    }
    return null;
  },

  crossBeforeRoad(npc,x,z){
    if(!npc||typeof WSD==='undefined'||typeof WSD.nearestCrosswalk!=='function')return null;
    const road=WSD.roadAt&&WSD.roadAt(x,z);
    if(!road||road.restricted)return null;
    const cross=WSD.nearestCrosswalk(x,z,18)||WSD.nearestCrosswalk(x,z,48);
    if(!cross)return null;
    const g=cross.geometry;
    return{x:+((g.x0+g.x1)/2).toFixed(2),z:+((g.z0+g.z1)/2).toFixed(2),crosswalkId:cross.id};
  },

  sanitizePedestrianSpawns(){
    if(typeof WSD==='undefined'||typeof WSD.roadAt!=='function')return 0;
    let moved=0;
    const people=[...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])];
    for(const npc of people){
      if(!npc||npc.clerk||npc.publicServiceAssignment||npc.transportAssignment)continue;
      if(npc.transitTrip&&npc.transitTrip.phase==='riding')continue;
      const [x,z]=this.position(npc);
      const road=WSD.roadAt(x,z);
      if(!road||this.isInCrosswalk(x,z))continue;
      const safe=this.safeSidewalkPoint(x,z);
      if(!safe)continue;
      if(Number.isFinite(npc.px))npc.px=safe.x;
      if(Number.isFinite(npc.pz))npc.pz=safe.z;
      if(Number.isFinite(npc.x))npc.x=safe.x;
      if(Number.isFinite(npc.z))npc.z=safe.z;
      moved++;
    }
    return moved;
  },

  onMutation(event){
    if(!event)return;
    const territoryChange={version:event.version||0,type:event.type||'unknown',roadId:event.roadId||'',
      district:event.district||'',x:Number.isFinite(event.x)?event.x:null,z:Number.isFinite(event.z)?event.z:null};
    this.mutationHistory.push(territoryChange);
    if(this.mutationHistory.length>32)this.mutationHistory.shift();
    if(!['road_closure','road_modified'].includes(event.type)||!event.roadId)return;
    for(const npc of [...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])]){
      if(!npc||!npc.n)continue;
      const state=this.ensureNpc(npc),roadIds=state.route&&state.route.roadIds||[];
      if(!roadIds.includes(event.roadId))continue;
      state.route=null;state.routeSignature='';state.phase='replanning';
      state.pendingReason=`${event.type}:${event.roadId}`;
      this.cancelRouteRequest(npc,'territory_changed');
      state.failures.unshift({day:event.day||1,type:event.type,reason:`Via modificada: ${event.roadId}`});
      state.failures=state.failures.slice(0,12);
    }
  },

  tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    this.simulationTime+=dt;
    const people=[...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])].filter(n=>n&&n.n&&n.L);
    people.forEach(npc=>{
      const state=this.ensureNpc(npc),goal=npc.L&&npc.L.gl;
      this.managePersonalDriving(npc,goal);
      this.observeMovement(npc,dt);
      if(npc.drivingTrip&&npc.drivingTrip.phase==='driving')return;
      if(!goal||typeof WSD==='undefined')return;
      const pair=npc.drivingTrip&&npc.drivingTrip.phase==='to_vehicle'?this.personalTrafficVehicle(npc):null;
      const targetX=pair?pair.veh.x:goal.x;
      const targetZ=pair?pair.veh.z:goal.z;
      const destinationX=Number.isFinite(state.destinationX)?state.destinationX:targetX;
      const destinationZ=Number.isFinite(state.destinationZ)?state.destinationZ:targetZ;
      const needsRoute=(!state.routeSignature&&!state.pendingRequest&&(!state.retryAt||this.clock()>=state.retryAt))
        ||Math.hypot(targetX-destinationX,targetZ-destinationZ)>.5
        ||!state.route&&state.retryAt&&this.clock()>=state.retryAt;
      if(needsRoute){
        state.destinationX=targetX;state.destinationZ=targetZ;
        this.plan(npc,targetX,targetZ,true);
      }
      if(state.phase==='replanning'){
        if(!state.pendingRequest&&state.route)this.plan(npc,targetX,targetZ,true);
      }
    });
  },

  lab(){
    const names=['Rosa','Chino','Tía Nena','Don Pancho','Nando','Camila','Lic. Vargas','Sargento Ortiz','Camionero Papo','Doña Ñeña',
      'Compay Luis','Vecina Marisol','Dra. Salcedo','Heladero Nico','Mecánico Naval','Estibador Cheo','Prof. Elena Ríos','Bañista Karla','Kobe del Sur','El Pivot'];
    const people=[...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])].filter(n=>n&&names.includes(n.n));
    const byName=new Map(people.map(npc=>[npc.n,npc]));
    const selected=names.map((name,i)=>byName.get(name)||{n:name,k:i,x:-20+i*2,z:-20+i,px:-20+i*2,pz:-20+i,L:{m:50+i*10,hambre:70,sed:70,hp:100,gl:{x:20+i,z:20-i,act:'work'}}});
    const reports=[];
    for(let day=1;day<=7;day++){
      for(const npc of selected){
        const state=this.ensureNpc(npc);
        const goal=npc.L&&npc.L.gl||{x:20,z:20,act:'work'};
        const route=this.plan(npc,goal.x,goal.z,true);
        const start=this.position(npc);
        const distance=route&&route.path?route.path.reduce((sum,point,i,points)=>sum+(i?Math.hypot(point.x-points[i-1].x,point.z-points[i-1].z):0),0):Math.hypot(goal.x-start[0],goal.z-start[1]);
        const mode=this.decideMode(npc,goal);
        reports.push({
          day,npc:npc.n,mode,start:{x:+start[0].toFixed(1),z:+start[1].toFixed(1)},
          destination:{x:+goal.x.toFixed(1),z:+goal.z.toFixed(1),activity:goal.act||'work'},
          routeOk:!!route&&route.ok,distance:+distance.toFixed(1),
          waypointCount:route&&route.path?route.path.length:0,
          failures:state.failures.slice(),decisions:state.decisions.slice()
        });
      }
    }
    S.spatial&&S.spatial.mutations&&(S.spatial.mutations.labNpcReports=reports);
    if(typeof window!=='undefined')window.NPC_SPATIAL_MOBILITY_LAB={days:7,npcCount:selected.length,reports};
    return{days:7,npcCount:selected.length,reports};
  }
};

if(typeof WSD!=='undefined'&&typeof WSD.subscribeSpatialMutation==='function'){
  WSD.subscribeSpatialMutation(event=>NPC_SPATIAL_MOBILITY.onMutation(event));
}

if(typeof navStep==='function'){
  const _npcSpatialOriginalNavStep=navStep;
  navStep=function npcSpatialNavStep(npc,gx,gz,speed,dt){
    if(npc&&(npc.t==='dog'||npc.species)){
      const exit=NPC_SPATIAL_MOBILITY.animalCrossingExit(npc,gx,gz);
      return _npcSpatialOriginalNavStep(npc,exit?.x??gx,exit?.z??gz,speed,dt);
    }
    if(npc&&npc.drivingTrip&&npc.drivingTrip.phase==='driving'){
      return false;
    }
    if(typeof WSD==='undefined'||!npc||npc.transitTrip&&npc.transitTrip.phase==='riding'){
      return _npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
    }
    if(npc.drivingTrip&&npc.drivingTrip.phase==='to_vehicle'){
      const pair=NPC_SPATIAL_MOBILITY.personalTrafficVehicle(npc);
      if(pair){gx=pair.veh.x;gz=pair.veh.z}
    }
    if((npc.clerk||npc.L?.gl?.tx?.coverSeller)&&typeof bldAt==='function'){
      const [x,z]=NPC_SPATIAL_MOBILITY.position(npc),b=bldAt(x,z,.08);
      if(b&&b===bldAt(gx,gz,-.05))return _npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
    }
    const state=NPC_SPATIAL_MOBILITY.ensureNpc(npc);
    const goalChanged=!Number.isFinite(state.destinationX)||!Number.isFinite(state.destinationZ)
      ||Math.hypot(gx-state.destinationX,gz-state.destinationZ)>.5;
    if(goalChanged){
      state.destinationX=gx;state.destinationZ=gz;
      state.route=null;state.routeSignature='';state.phase='replanning';state.waypointIndex=0;
      state.pendingReason='destination_changed';
      NPC_SPATIAL_MOBILITY.plan(npc,gx,gz,true);
    }
    if(!state.route&&!state.pendingRequest&&(!state.retryAt||NPC_SPATIAL_MOBILITY.clock()>=state.retryAt)){
      NPC_SPATIAL_MOBILITY.plan(npc,gx,gz,true);
    }
    const [cx,cz]=NPC_SPATIAL_MOBILITY.position(npc);
    const stepDist=Math.max(.5,(Number(speed)||1.5)*(Number(dt)||.1));
    const isPedestrian=state.mode!=='private_vehicle'&&state.mode!=='driving'&&!npc.publicServiceAssignment;
    const runSafeStep=(tx,tz)=>{
      if(isPedestrian&&typeof WSD.roadAt==='function'){
        const curRoad=WSD.roadAt(cx,cz);
        const inCrossNow=curRoad&&NPC_SPATIAL_MOBILITY.isInCrosswalk(cx,cz);
        const onRoadNow=curRoad&&!inCrossNow;
        if(onRoadNow){
          const escape=NPC_SPATIAL_MOBILITY.safeSidewalkPoint(cx,cz)||NPC_SPATIAL_MOBILITY.crossBeforeRoad(npc,cx,cz);
          if(escape){
            if(npc._nav)npc._nav.planAt=NaN;
            npc._stT=0;
            const res=_npcSpatialOriginalNavStep(npc,escape.x,escape.z,speed,dt);
            NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
            return res;
          }
        }
        const blocked=NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,tx,tz,stepDist);
        if(blocked){
          if(inCrossNow){
            const guide=NPC_SPATIAL_MOBILITY.crosswalkGuidePoint(cx,cz,tx,tz);
            if(guide&&!NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,guide.x,guide.z,stepDist)){
              if(npc._nav)npc._nav.planAt=NaN;
              const res=_npcSpatialOriginalNavStep(npc,guide.x,guide.z,speed,dt);
              NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
              return res;
            }
            const exitPt=NPC_SPATIAL_MOBILITY.safeSidewalkPoint(cx,cz,tx,tz);
            if(exitPt&&Math.hypot(exitPt.x-tx,exitPt.z-tz)<Math.hypot(cx-tx,cz-tz)+1.5
              &&!NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,exitPt.x,exitPt.z,stepDist)){
              if(npc._nav)npc._nav.planAt=NaN;
              const res=_npcSpatialOriginalNavStep(npc,exitPt.x,exitPt.z,speed,dt);
              NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
              return res;
            }
          }
          const cross=NPC_SPATIAL_MOBILITY.crossBeforeRoad(npc,blocked.x,blocked.z);
          if(cross&&!NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,cross.x,cross.z,stepDist)){
            const res=_npcSpatialOriginalNavStep(npc,cross.x,cross.z,speed,dt);
            NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
            return res;
          }
          if(cross){
            const approach=NPC_SPATIAL_MOBILITY.sidewalkApproachForCrosswalk(cx,cz,blocked.road,cross);
            if(approach&&Math.hypot(approach.x-cx,approach.z-cz)>.25&&!NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,approach.x,approach.z,stepDist)){
              const res=_npcSpatialOriginalNavStep(npc,approach.x,approach.z,speed,dt);
              NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
              return res;
            }
          }
          // Parallel sidewalk slide toward target when no direct crosswalk approach is clear
          if(blocked.road){
            const r=blocked.road,pad=.75,horiz=(r.x1-r.x0)>=(r.z1-r.z0);
            const slideX=horiz?tx:(cx<=(r.x0+r.x1)/2?r.x0-pad:r.x1+pad);
            const slideZ=horiz?(cz<=(r.z0+r.z1)/2?r.z0-pad:r.z1+pad):tz;
            if(Math.hypot(slideX-cx,slideZ-cz)>.25&&!NPC_SPATIAL_MOBILITY.stepEntersRoadOffCrosswalk(cx,cz,slideX,slideZ,stepDist)){
              const res=_npcSpatialOriginalNavStep(npc,slideX,slideZ,speed,dt);
              NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
              return res;
            }
          }
          NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
          return false;
        }
      }
      const perf=typeof window!=='undefined'&&window.ISLA_PERFORMANCE;
      const res=perf
        ?perf.measure('navigation.navStep',()=>_npcSpatialOriginalNavStep(npc,tx,tz,speed,dt))
        :_npcSpatialOriginalNavStep(npc,tx,tz,speed,dt);
      NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
      return res;
    };
    if(state.route&&state.phase!=='replanning'&&(state.phase!=='waiting'||!npc.transitTrip)){
      const way=NPC_SPATIAL_MOBILITY.waypoint(npc,gx,gz);
      return runSafeStep(way.x,way.z);
    }
    return runSafeStep(gx,gz);
  };
}
