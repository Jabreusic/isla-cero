import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

test('NPC mobility consumes WSD route planning and records seven-day population lab',()=>{
  const source=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
  const route={ok:true,path:[{x:0,z:0},{x:20,z:20},{x:40,z:40}]};
  let routeCalls=0;
  const WSD={
    findRoute(){routeCalls++;return route},
    districtForPoint(){return'barrio'},
    subscribeSpatialMutation(){}
  };
  const context={
    console,
    WSD,
    S:{d:1,spatial:{mutations:{},addresses:{}},vehWorld:{units:{}}},
    NP:[{n:'Rosa',px:-20,pz:-20,L:{m:50,hp:100,gl:{x:40,z:40,act:'work'}}}],
    AM:[{n:'Chino',px:-10,pz:-10,L:{m:30,hp:100,gl:{x:20,z:20,act:'work'}}}],
    pp:npc=>[npc.px??npc.x??0,npc.pz??npc.z??0],
    navStep(npc,gx,gz,sp,dt){
      npc._nav=npc._nav||{};
      npc._nav.dest=[gx,gz];
      return{npc:npc.n,x:gx,z:gz};
    },
    window:{},
    RAIN:0
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  assert.equal(typeof mobility.plan,'function');
  const planned=mobility.plan(context.NP[0],40,40,true);
  assert.equal(planned.ok,true);
  context.navStep(context.NP[0],40,40,1,.1);
  context.NP[0].px=5;
  context.navStep(context.NP[0],40,40,1,.1);
  assert.equal(routeCalls,1);
  const walker=context.NP[0];
  walker.spatialMobility.waypointIndex=2;
  Object.assign(walker,{px:40,pz:40});
  assert.equal(mobility.waypoint(walker,48,40).x,48);
  Object.assign(walker,{px:44,pz:40});
  assert.equal(mobility.waypoint(walker,48,40).x,48);
  context.navStep(context.NP[0],60,60,1,.1);
  assert.equal(routeCalls,2);
  const lab=mobility.lab();
  assert.equal(lab.days,7);
  assert.equal(lab.npcCount,20);
  assert.equal(lab.reports.length,140);
});

test('public transit destination and NPC mobility prefer WSD districts',()=>{
  const transitSource=fs.readFileSync(path.join(root,'js/58-npc-public-transit.js'),'utf8');
  assert.match(transitSource,/WSD.*districtForPoint/);
  const mobilitySource=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
  assert.match(mobilitySource,/WSD\.findRoute/);
  assert.match(mobilitySource,/nearestCrosswalk/);
  assert.match(mobilitySource,/WSD\.subscribeSpatialMutation/);
});

test('route requests are deduplicated, cancellable, and advanced within a per-frame budget',()=>{
  const source=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
  const callbacks=[],measurements=[];
  let synchronousCalls=0,expandedTotal=0;
  const route={ok:true,path:[{id:'a',x:0,z:0},{id:'b',x:40,z:40}],roadIds:['road-a']};
  const WSD={
    topology:{_roadSignature:'roads-v1',_revision:3},
    findRoute(){synchronousCalls++;throw new Error('NPC route ran synchronously')},
    beginRouteSearch(){return{done:false,search:{expanded:0}}},
    advanceRouteSearch(search,budget){
      const step=Math.min(budget,100-search.expanded);
      search.expanded+=step;expandedTotal+=step;
      return search.expanded>=100?{done:true,route,expanded:step}:{done:false,expanded:step};
    },
    districtForPoint(){return'barrio'},
    subscribeSpatialMutation(){}
  };
  const npc={n:'Rosa',px:1,pz:1,L:{m:50,hp:100,gl:{x:40,z:40,act:'work'}}};
  const context={
    console,WSD,S:{d:1,spatial:{mutations:{version:0},addresses:{}},vehWorld:{units:{}}},
    NP:[npc],AM:[],pl:{x:0,z:0},pp:actor=>[actor.px,actor.pz],RAIN:0,
    performance,window:{
      ISLA_PERFORMANCE:{
        diagnosticMode:'detail',
        record:(name,value)=>measurements.push({name,value}),
        measure:(_name,callback)=>callback()
      },
      requestAnimationFrame:callback=>callbacks.push(callback)
    },
    navStep(actor,gx,gz){actor._nav={dest:[gx,gz]};return{x:gx,z:gz}}
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  mobility.beginCapture();

  context.navStep(npc,40,40,1,.1);
  mobility.plan(npc,40,40,true);
  assert.equal(mobility.routeQueue.length,1);
  assert.equal(mobility.routeStats.coalesced,1);

  context.navStep(npc,60,40,1,.1);
  assert.equal(mobility.routeQueue.length,1);
  assert.equal(mobility.routeStats.cancelled,1);
  assert.equal(mobility.getDiagnostics().requests.length,2);

  let frames=0;
  while(callbacks.length&&frames<10){
    callbacks.shift()();
    frames++;
  }
  assert.ok(frames>1);
  assert.equal(expandedTotal,100);
  assert.equal(synchronousCalls,0);
  assert.equal(npc.spatialMobility.route.ok,true);
  assert.equal(mobility.getDiagnostics().topActors[0].requests,2);
  const captureDiagnostics=mobility.getDiagnostics();
  assert.equal(captureDiagnostics.scope,'scenario');
  assert.equal(captureDiagnostics.stats.requested,2);
  assert.equal(captureDiagnostics.stats.completed,1);
  assert.equal(captureDiagnostics.stats.cancelled,1);
  assert.ok(measurements.some(item=>item.name==='navigation.route-recalculation'));
});

test('unreachable destinations retry with progressive backoff instead of every simulation step',()=>{
  const source=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
  const callbacks=[];
  let now=0,searches=0;
  const WSD={
    topology:{_roadSignature:'roads-v1',_revision:1},
    findRoute(){throw new Error('NPC route should use the queue')},
    beginRouteSearch(){searches++;return{done:true,route:{ok:false,reason:'No existe ruta conectada',path:[]}}},
    advanceRouteSearch(){throw new Error('completed search should not advance')},
    districtForPoint(){return'barrio'},
    subscribeSpatialMutation(){}
  };
  const npc={n:'Nando',px:1,pz:1,L:{m:50,hp:100,gl:{x:40,z:40,act:'work'}}};
  const context={
    console,WSD,S:{d:1,spatial:{mutations:{version:0},addresses:{}},vehWorld:{units:{}}},
    NP:[npc],AM:[],pl:{x:0,z:0},pp:actor=>[actor.px,actor.pz],RAIN:0,performance,
    window:{ISLA_PERFORMANCE:{diagnosticMode:'detail',record(){},measure:(_name,fn)=>fn()},
      requestAnimationFrame:callback=>callbacks.push(callback)},
    navStep(actor,gx,gz){actor._nav={dest:[gx,gz]};return{x:gx,z:gz}}
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  mobility.clock=()=>now;

  context.navStep(npc,40,40,1,.1);
  callbacks.shift()();
  assert.equal(searches,1);
  assert.equal(npc.spatialMobility.retryAt,1000);
  for(let i=0;i<5;i++)context.navStep(npc,40,40,1,.1);
  assert.equal(searches,1);

  now=1000;
  context.navStep(npc,40,40,1,.1);
  callbacks.shift()();
  assert.equal(searches,2);
  assert.equal(npc.spatialMobility.retryAt,3000);
});

test('production mobility tick shares navStep route queue and reaches its physical destination',()=>{
  const source=fs.readFileSync(path.join(root,'js/73-npc-spatial-mobility.js'),'utf8');
  const callbacks=[];
  const route={ok:true,path:[{x:0,z:0},{x:2,z:0},{x:4,z:0}],roadIds:['road-a']};
  const WSD={
    topology:{_roadSignature:'roads-v1',_revision:1},
    beginRouteSearch(){return{done:false,search:{}};},
    advanceRouteSearch(){return{done:true,route,expanded:1};},
    findRoute(){throw new Error('NPC route should use the incremental queue');},
    districtForPoint(){return'barrio'},
    subscribeSpatialMutation(){}
  };
  const npc={n:'Rosa',px:0,pz:0,L:{m:50,hp:100,gl:{x:4,z:0,act:'work'}}};
  const context={
    console,WSD,S:{d:1,spatial:{mutations:{version:0},addresses:{}},vehWorld:{units:{}}},
    NP:[npc],AM:[],pl:{x:0,z:0},pp:actor=>[actor.px,actor.pz],RAIN:0,performance,
    window:{ISLA_PERFORMANCE:{diagnosticMode:'off',record(){},measure:(_name,fn)=>fn()},
      requestAnimationFrame:callback=>callbacks.push(callback)},
    navStep(actor,gx,gz,speed,dt){
      const dx=gx-actor.px,dz=gz-actor.pz,distance=Math.hypot(dx,dz),step=speed*dt;
      if(distance<=step){actor.px=gx;actor.pz=gz}
      else if(distance>0){actor.px+=dx/distance*step;actor.pz+=dz/distance*step}
      return{x:actor.px,z:actor.pz};
    }
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  mobility.tick(.25);
  context.navStep(npc,4,0,1,.5);
  assert.equal(mobility.routeStats.requested,1,'tick and navStep coalesce to one route request');
  assert.equal(mobility.routeQueue.length,1);

  while(callbacks.length)callbacks.shift()();
  for(let frame=0;frame<16&&npc.px<4;frame++){
    mobility.tick(.25);
    context.navStep(npc,4,0,1,.5);
    while(callbacks.length)callbacks.shift()();
  }

  assert.equal(mobility.routeStats.requested,1,'no duplicate route is requested while following the same goal');
  assert.equal(mobility.routeStats.completed,1);
  assert.ok(Math.hypot(npc.px-4,npc.pz)<.5,'the actor physically reaches the goal');
});
