import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const renderSrc=readFileSync(new URL('../js/07d-world-simulation.js',import.meta.url),'utf8')+'\n'+readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');
const activitySrc=readFileSync(new URL('../js/44-world-activity.js',import.meta.url),'utf8');

function createNpcDecisionHarness(){
  const start=renderSrc.indexOf('function clerkHasCounterCover(');
  const end=renderSrc.indexOf('function arrive(',start);
  const snippet=renderSrc.slice(start,end);
  const S={d:1,t:600,grid:{watCut:0}};
  const restroom={x:13,z:11,placeId:'ducha',placeName:'Ducha Pública'};
  const meal={x:-13,z:-10,placeId:'rosa',placeName:'Colmado de Rosa'};
  const NP=[];
  const AM=[];
  const ctx=createContext({
    S,NP,AM,B:[],
    tm:100,RAIN:0,BLK:false,Math,
    pp:o=>[o.px!==undefined?o.px:o.x,o.pz!==undefined?o.pz:o.z],
    distAt:()=>'barrio',
    bldAt:()=>null,
    bldClosed:()=>false,
    isTalkingToPlayer:()=>false,
    shout:()=>{},
    anm:()=>{},
    findShelter:()=>null,
    NPC_MIND:{
      priorityFor:o=>o._need||null,
      homeFixtureDestination:()=>null,
      findNeedDestination:(o,cat)=>cat==='sanitario'||cat==='higiene'?restroom:cat==='comida'?meal:null,
      getMind:()=>({})
    }
  });
  runInContext(snippet,ctx);
  return {S,NP,AM,ctx,restroom,meal};
}

test('only one NPC is routed to a public restroom at a time so NPCs do not pile up in bathrooms',()=>{
  const {AM,ctx}=createNpcDecisionHarness();
  const a={n:'Vecino A',x:0,z:0,hx:0,hz:0,k:1,vis:true,_need:'toilet',L:{h:80,e:80,hp:100,thirst:80,y:80,social:80,fun:80,m:50,d:0,nx:0,gl:null}};
  const b={n:'Vecino B',x:2,z:0,hx:2,hz:0,k:2,vis:true,_need:'toilet',L:{h:80,e:80,hp:100,thirst:80,y:80,social:80,fun:80,m:50,d:0,nx:0,gl:null}};
  AM.push(a,b);

  ctx.decide(a,AM);
  assert.equal(a.L.gl?.act,'toilet');

  ctx.decide(b,AM);
  assert.equal(b.L.gl,null);
  assert.ok(b.L.nx>100);
});

test('clerks on duty without substitute cover handle needs in-place and do not leave shops empty',()=>{
  const {NP,AM,ctx}=createNpcDecisionHarness();
  const clerk={n:'Doña Rosa',clerk:1,px:-13,pz:-10,hx:-13,hz:-10,k:0,vis:true,_need:'toilet',L:{h:20,e:80,hp:100,thirst:10,y:80,social:80,fun:80,m:50,d:0,nx:0,errCd:0,gl:null}};
  NP.push(clerk);

  ctx.decide(clerk,NP);
  assert.equal(clerk.L.gl,null);

  clerk._need='sed';
  ctx.decide(clerk,NP);
  assert.equal(clerk.L.gl,null);
  assert.ok(clerk.L.thirst>10);

  clerk._need=null;
  ctx.clerkErrand(clerk);
  assert.equal(clerk.L.gl,null);

  // With an active substitute worker covering her counter, an errand is allowed
  const sub={n:'Ayudante',vis:true,x:-13,z:-10,L:{gl:{act:'work',workUntil:200,tx:{coverSeller:'Doña Rosa',counterX:-13,counterZ:-10}}}};
  AM.push(sub);
  ctx.Math=Object.assign(Object.create(Math),{random:()=>0}); // Choose the available meal destination.
  ctx.clerkErrand(clerk);
  assert.ok(clerk.L.gl);
});

test('WORLD_ACTIVITY collisionRelevant focuses on NPCs near the player',()=>{
  const ctx=createContext({pl:{x:0,z:0},CX:1000,CZ0:-1000,cur:null,riding:null,NP:[]});
  const wa=runInContext(`${activitySrc}\nWORLD_ACTIVITY`,ctx);
  assert.equal(wa.collisionRelevant({x:20,z:0}),true);
  assert.equal(wa.collisionRelevant({x:45,z:0}),false);
  assert.equal(wa.collisionRelevant({x:120,z:0,errand:1}),true);
});
