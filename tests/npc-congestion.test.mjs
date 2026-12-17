import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import test from 'node:test';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mobilitySource=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
const uiSource=fs.readFileSync(path.join(root,'js/06-ui.js'),'utf8');
const navigationSource=uiSource.slice(
  uiSource.indexOf('function ensureNav('),uiSource.indexOf('function schedNP(')
);

function createScenario(count){
  const people=Array.from({length:count},(_,index)=>{
    const lane=((index%5)-2)*.12;
    const direction=index%4;
    const start=direction===0?[-12,lane]
      :direction===1?[12,lane]
        :direction===2?[lane,-12]:[lane,12];
    const goal=direction===0?[12,lane]
      :direction===1?[-12,lane]
        :direction===2?[lane,12]:[lane,-12];
    return{
      n:`Congestion-${index}`,id:`congestion-${index}`,k:index,px:start[0],pz:start[1],
      mv:0,sht:index<2?8:0,L:{
        m:50,hp:100,gl:{x:goal[0],z:goal[1],act:'work'}
      }
    };
  });
  let now=0,routeRequests=0;
  const WSD={
    findRoute(from,to){
      routeRequests++;
      return{ok:true,mode:'pedestrian',path:[
        {x:from.x,z:from.z},{x:0,z:0},{x:to.x,z:to.z}
      ],roadIds:['crossing-north-south','crossing-east-west']};
    },
    districtForPoint(){return'centro'},
    subscribeSpatialMutation(){}
  };
  const context={
    console,WSD,NP:people,AM:[],S:{d:1,spatial:{mutations:{version:0},addresses:{}},vehWorld:{units:{}}},
    pl:{x:-20,z:-20},pp:npc=>[npc.px,npc.pz],RAIN:0,performance,tm:0,
    window:{ISLA_PERFORMANCE:{diagnosticMode:'detail',record(){},measure:(_name,fn)=>fn()}},
    bldAt:()=>null,doorRelease(){},doorClaim:()=>true,doorQueuePoint:()=>[0,0],
    navPoints:()=>null,bldClosed:()=>false,isShopOwner:()=>false,shout(){},
    abandonGoal(){},logNav(){},FP:[],segHit:()=>null,vehBoxAt:()=>null,
    col(position){position.x=Math.max(-20,Math.min(20,position.x));position.z=Math.max(-20,Math.min(20,position.z))},
    clamp:(value,min,max)=>Math.max(min,Math.min(max,value))
  };
  vm.createContext(context);
  vm.runInContext(navigationSource,context);
  vm.runInContext(mobilitySource,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  mobility.clock=()=>now;
  const position=npc=>[npc.px??npc.x,npc.pz??npc.z];
  const conversationMoved=new Set();
  return{
    people,mobility,context,get routeRequests(){return routeRequests},
    conversationMoved,
    setMind(mind){context.NPC_MIND=mind},
    position,
    advance(dt){now+=dt*1000;context.tm+=dt},
    step(dt,move=true){
      this.advance(dt);
      mobility.tick(dt);
      if(move)for(const npc of people){
        const before=position(npc),talking=npc.sht>context.tm;
        context.navStep(npc,npc.L.gl.x,npc.L.gl.z,4,dt);
        const after=position(npc);
        if(talking&&Math.hypot(after[0]-before[0],after[1]-before[1])>.01)
          conversationMoved.add(npc.id);
      }
    }
  };
}

test('5, 20, 50 y 150 NPCs cruzan la intersección y completan desplazamientos laborales',()=>{
  const measurements=[];
  for(const count of [5,20,50,150]){
    const scenario=createScenario(count),{people,mobility,position}=scenario;
    const crossed=new Set();
    let elapsed=0;
    while(elapsed<30&&people.some(npc=>{
      const [x,z]=position(npc);
      return Math.hypot(npc.L.gl.x-x,npc.L.gl.z-z)>.5;
    })){
      scenario.step(.1);elapsed+=.1;
      people.forEach((npc,index)=>{
        const [x,z]=position(npc),direction=index%4;
        if(direction===0&&x>=0||direction===1&&x<=0
          ||direction===2&&z>=0||direction===3&&z<=0)crossed.add(npc.id);
      });
    }
    const arrived=people.filter(npc=>{
      const [x,z]=position(npc);
      return Math.hypot(npc.L.gl.x-x,npc.L.gl.z-z)<=.5;
    }).length;
    const activeConversationMoved=people.slice(0,2).every(npc=>scenario.conversationMoved.has(npc.id));
    const metrics={
      npcCount:count,arrived,crossings:crossed.size,routeRequests:mobility.routeStats.requested,
      failedRoutes:mobility.routeStats.failed,elapsedSeconds:+elapsed.toFixed(1),
      activeConversationMoved
    };
    metrics.routeRequests=scenario.routeRequests;
    if(arrived!==count)console.log(`Atasco ${count}: ${JSON.stringify({
      elapsed,unarrived:people.filter(npc=>Math.hypot(npc.L.gl.x-npc.px,npc.L.gl.z-npc.pz)>.5)
        .slice(0,8).map(npc=>({id:npc.id,x:npc.px,z:npc.pz,goal:npc.L.gl,
          nav:{move:npc._nav&&npc._nav.moveState,state:npc._nav&&npc._nav.navState,
            stuck:npc._nav&&npc._nav.stuckT,sid:npc._sid,until:npc._stT},
          route:npc.spatialMobility&&npc.spatialMobility.phase,
          stationary:mobility.movementRecords[String(mobility.actorKey(npc))]}))
    })}`);
    measurements.push(metrics);
    assert.equal(arrived,count,`${count} NPCs deben llegar al destino laboral`);
    assert.equal(crossed.size,count,`${count} NPCs deben cruzar la intersección`);
    assert.equal(mobility.routeStats.failed,0);
    assert.equal(activeConversationMoved,true,'la conversación no debe congelar el desplazamiento');
  }
  console.log(`Métricas de congestión después: ${JSON.stringify(measurements)}`);
});

test('el diagnóstico mide inmovilidad, decisión y bloqueador, y se limpia al reanudar',()=>{
  const scenario=createScenario(1),npc=scenario.people[0],{mobility}=scenario;
  npc.sht=20;
  scenario.setMind({getMind:()=>({lastDecision:'buscar_trabajo',lastDecisionDay:1})});
  npc.pendingDecision={reason:'needs_pending'};
  npc._nav={dest:[npc.L.gl.x,npc.L.gl.z],moveState:'blocked',navState:'street',stuckT:1,recovers:0};
  scenario.step(.25,false);
  scenario.step(.25,false);
  const diagnostics=mobility.getMovementDiagnostics();
  assert.equal(diagnostics.stationary,1);
  assert.equal(diagnostics.actors[0].blocker.system,'collision');
  assert.equal(diagnostics.actors[0].blocker.reason,'navigation_blocked');
  assert.equal(diagnostics.actors[0].goal.activity,'work');
  assert.equal(diagnostics.actors[0].conversationActive,true);
  assert.equal(diagnostics.actors[0].decision.action,'buscar_trabajo');
  assert.equal(diagnostics.actors[0].decision.pending,true);
  assert.equal(diagnostics.actors[0].decision.pendingReason,'needs_pending');
  assert.ok(diagnostics.actors[0].stationarySimulationSeconds>=.25);

  npc.px+=1;npc.x=npc.px;
  scenario.step(.25,false);
  assert.equal(mobility.getMovementDiagnostics().stationary,0);
});

test('el diagnóstico atribuye las pausas de navegación al planificador de actividad',()=>{
  const scenario=createScenario(1),npc=scenario.people[0],{mobility,context}=scenario;
  context.WORLD_ACTIVITY={tierFor:()=> 'veryFar',routeInterval:()=>6};
  npc._nav={dest:[npc.L.gl.x,npc.L.gl.z],moveState:'walking',navState:'street',stuckT:0,recovers:0};
  scenario.advance(.1);
  mobility.observeMovement(npc,.1,'navStep');
  scenario.advance(6.6);
  mobility.observeMovement(npc,6.6);
  const diagnostic=mobility.getMovementDiagnostics().actors[0];
  assert.equal(diagnostic.simulationTier,'veryFar');
  assert.equal(diagnostic.blocker.system,'simulation_scheduler');
  assert.equal(diagnostic.blocker.reason,'navigation_veryFar_interval');
});

test('decisiones y movilidad se ejecutan en el ciclo productivo y Three.js lee posiciones lógicas',()=>{
  const main=fs.readFileSync(path.join(root,'js/08-main.js'),'utf8');
  const mind=fs.readFileSync(path.join(root,'js/32-npc-mind.js'),'utf8');
  const pilot=fs.readFileSync(path.join(root,'js/60-pilot-3d.mjs'),'utf8');
  assert.match(main,/NPC_MIND\.tick\(sdt\);if\(typeof NPC_SPATIAL_MOBILITY!=='undefined'\)NPC_SPATIAL_MOBILITY\.tick\(sdt\)/);
  assert.match(main,/navStep\(n,q\[0\],q\[1\]/);
  assert.match(mind,/this\.decideAndAct\(npc\.n,npc,\{forceNeed:urgent\}\)/);
  assert.match(pilot,/Number\(npc\.px\?\?npc\.x\),z=Number\(npc\.pz\?\?npc\.z\)/);
});

test('el controlador de navegación recupera movimiento al despejarse un bloqueo persistente',()=>{
  const npc={n:'Bloqueado',x:0,z:0,L:{gl:{x:10,z:0,act:'work'}}};
  let blockedCalls=0,maxCollisionArgs=0;
  const context={
    NP:[npc],AM:[],tm:0,pp:actor=>[actor.x,actor.z],bldAt:()=>null,
    navPoints:()=>null,doorClaim:()=>true,doorQueuePoint:()=>[0,0],doorRelease(){},
    bldClosed:()=>false,isShopOwner:()=>false,shout(){},abandonGoal(){},
    logNav(){},FP:[],segHit:()=>null,vehBoxAt:()=>null,
    col(position){
      maxCollisionArgs=Math.max(maxCollisionArgs,arguments.length);
      if(context.tm<15){blockedCalls++;position.x=0;position.z=0}
    },
    clamp:(value,min,max)=>Math.max(min,Math.min(max,value))
  };
  vm.createContext(context);
  vm.runInContext(navigationSource,context);
  let elapsed=0;
  let resumedAt=null;
  while(elapsed<25&&npc.x<9.5){
    context.tm=elapsed;
    context.navStep(npc,10,0,2,.1);
    if(resumedAt===null&&npc.x>.01)resumedAt=elapsed;
    elapsed+=.1;
  }
  assert.ok(npc.x>=9.5,`debe llegar tras despejarse el bloqueo sin teletransporte: ${JSON.stringify(npc._nav)}`);
  assert.ok(npc._nav.recovers>0,'un bloqueo sostenido debe provocar replanificación determinista');
  assert.ok(elapsed<25);
  assert.ok(blockedCalls>0);
  assert.equal(maxCollisionArgs,2,'la recuperación debe respetar las colisiones');
  console.log(`Recuperación ante bloqueo: ${JSON.stringify({
    blockedSeconds:15,resumedAtSeconds:+resumedAt.toFixed(1),arrivedAtSeconds:+elapsed.toFixed(1),
    recoveries:npc._nav.recovers,
    blockedCalls,finalPosition:{x:+npc.x.toFixed(1),z:+npc.z.toFixed(1)}
  })}`);
});
