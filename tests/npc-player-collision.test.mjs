import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const collisionSource=source.slice(source.indexOf('function playerNpcCollision('),source.indexOf('function col(q,R='));
const navigationSource=source.slice(source.indexOf('function ensureNav('),source.indexOf('function schedNP('));

test('el jugador no atraviesa a un NPC y este recibe un destino lateral',()=>{
  const pl={x:.5,z:0},npc={x:.55,z:.1,vis:true,k:1};
  const context=createContext({pl,NP:[npc],AM:[],tm:1,pp:o=>[o.x,o.z],clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
  runInContext(collisionSource,context);
  runInContext('playerNpcCollision(pl,.5,0,0)',context);
  assert.ok(Math.hypot(pl.x-npc.x,pl.z-npc.z)>=.86-1e-9);
  assert.ok(Math.abs(npc._playerYieldTarget[1]-npc.z)>1);
  pl.x=npc.x;pl.z=npc.z;
  runInContext('playerNpcCollision(pl,.5,.35,.1)',context);
  assert.ok(Math.hypot(pl.x-npc.x,pl.z-npc.z)>=.86-1e-9);
});

test('el NPC sigue su destino lateral mientras dura la evasión del jugador',()=>{
  const npc={x:0,z:0,_playerYieldUntil:11,_playerYieldTarget:[0,1],_nav:{
    dest:[3,0],bestGoalDistance:3,noProgressSince:10,maxStuck:6,stuckT:0,hist:[],lastHistT:10,
    planAt:10,planInputX:3,planInputZ:0,planGoalX:3,planGoalZ:0,planBuildingIn:'',planBuildingGoal:'',
    planNavState:'street',planTargetX:3,planTargetZ:0
  }};
  const context=createContext({
    NP:[npc],AM:[],tm:10,pp:o=>[o.x,o.z],bldAt:()=>null,col:q=>q,
    doorRelease:()=>{},FP:[],clamp:(v,a,b)=>Math.max(a,Math.min(b,v))
  });
  runInContext(navigationSource,context);
  runInContext('navStep(NP[0],3,0,2,.1)',context);
  assert.ok(npc.z>0);
  assert.equal(npc._nav.navState,'yielding');
});
