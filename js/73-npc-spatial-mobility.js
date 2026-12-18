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
    const mode=this.decideMode(npc,goal),routingMode=mode==='private_vehicle'||mode==='driving'?'vehicle':'pedestrian';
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
    const started=this.clock(),budgetMs=1.5,maxExpansions=64;
    let expanded=0;
    try{
      while(this.routeQueue.length&&expanded<maxExpansions&&this.clock()-started<budgetMs){
        const request=this.routeQueue.shift();
        if(request.cancelled||this.pendingByActor.get(request.actorKey)!==request)continue;
        let stepStarted=this.clock();
        if(!request.search){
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
        const advanced=WSD.advanceRouteSearch(request.search,Math.min(16,maxExpansions-expanded));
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

  decideMode(npc,destination){
    const state=this.ensureNpc(npc);
    const mind=npc&&npc.L&&npc.L.m?npc.L:{m:0};
    const from=this.position(npc),distance=destination?Math.hypot(destination.x-from[0],destination.z-from[1]):0;
    if(npc&&npc.transportAssignment||npc&&npc.publicServiceAssignment)return'walking';
    if(this.personalVehicle(npc)&&distance>18)return'private_vehicle';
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
    const routingMode=mode==='private_vehicle'||mode==='driving'?'vehicle':'pedestrian';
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
    if(state.waypointIndex>=state.route.path.length)return{x:gx,z:gz};
    let index=Math.min(state.waypointIndex,state.route.path.length-1);
    while(index<state.route.path.length-1&&Math.hypot(state.route.path[index].x-x,state.route.path[index].z-z)<1.0)index++;
    state.waypointIndex=index;
    const point=state.route.path[index];
    if(index===state.route.path.length-1&&point&&Math.hypot(point.x-x,point.z-z)<1){
      state.waypointIndex=state.route.path.length;
      return{x:gx,z:gz};
    }
    if(point)return{x:+point.x,z:+point.z};
    return{x:gx,z:gz};
  },

  crossBeforeRoad(npc,x,z){
    if(!npc||typeof WSD==='undefined'||typeof WSD.nearestCrosswalk!=='function')return null;
    const road=WSD.roadAt&&WSD.roadAt(x,z);
    if(!road||road.restricted)return null;
    const cross=WSD.nearestCrosswalk(x,z,18);
    if(!cross)return null;
    const g=cross.geometry;
    return{x:+((g.x0+g.x1)/2).toFixed(2),z:+((g.z0+g.z1)/2).toFixed(2),crosswalkId:cross.id};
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
      this.observeMovement(npc,dt);
      if(!goal||typeof WSD==='undefined')return;
      const destinationX=Number.isFinite(state.destinationX)?state.destinationX:goal.x;
      const destinationZ=Number.isFinite(state.destinationZ)?state.destinationZ:goal.z;
      const needsRoute=(!state.routeSignature&&!state.pendingRequest&&(!state.retryAt||this.clock()>=state.retryAt))
        ||Math.hypot(goal.x-destinationX,goal.z-destinationZ)>.5
        ||!state.route&&state.retryAt&&this.clock()>=state.retryAt;
      if(needsRoute){
        state.destinationX=goal.x;state.destinationZ=goal.z;
        this.plan(npc,goal.x,goal.z,true);
      }
      if(state.phase==='replanning'){
        if(!state.pendingRequest&&state.route)this.plan(npc,goal.x,goal.z,true);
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
    if(typeof WSD==='undefined'||!npc||npc.transitTrip&&npc.transitTrip.phase==='riding'){
      return _npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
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
    if(state.route&&state.phase!=='waiting'&&state.phase!=='replanning'){
      const way=NPC_SPATIAL_MOBILITY.waypoint(npc,gx,gz);
      const result=_npcSpatialOriginalNavStep(npc,way.x,way.z,speed,dt);
      NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
      return result;
    }
    const perf=typeof window!=='undefined'&&window.ISLA_PERFORMANCE;
    const result=perf
      ?perf.measure('navigation.navStep',()=>_npcSpatialOriginalNavStep(npc,gx,gz,speed,dt))
      :_npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
    NPC_SPATIAL_MOBILITY.observeMovement(npc,dt,'navStep');
    return result;
  };
}
