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
  const WSD={
    findRoute(){return route},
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
    navStep(npc,gx,gz,sp,dt){return{npc:npc.n,x:gx,z:gz}},
    window:{},
    RAIN:0
  };
  vm.createContext(context);
  vm.runInContext(source,context);
  const mobility=context.NPC_SPATIAL_MOBILITY;
  assert.equal(typeof mobility.plan,'function');
  const planned=mobility.plan(context.NP[0],40,40,true);
  assert.equal(planned.ok,true);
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
