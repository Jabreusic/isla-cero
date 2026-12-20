import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

test('un testigo con vista parcial puede confundir dos apariencias similares',()=>{
  const source=readFileSync(new URL('../js/32-npc-mind.js',import.meta.url),'utf8');
  const ctx=createContext({S:{d:4},clamp:(v,a,b)=>Math.max(a,Math.min(b,v))});
  runInContext(source.replace(/NPC_MIND\.init\(\);\s*$/,''),ctx);
  const mind=runInContext('NPC_MIND',ctx);
  const known={subjectName:'Jugador',namedIdentity:true,profile:{skin:'morena',hair:'short',outfit:'azul',build:'medio'}};
  const partial={subjectName:'Otro NPC',namedIdentity:false,facePartial:true,faceSeen:false,clothingSeen:true,
    certainty:48,descriptor:'chaqueta azul',profile:{skin:'morena',hair:'short',outfit:'azul',build:'alto'}};
  mind.getMind=()=>({identityRecords:{Jugador:known,'Otro NPC':partial}});
  const report=mind.getPoliceReport('Testigo',{},'Otro NPC',{});
  assert.equal(report.identity,'Jugador');
  assert.equal(report.mistaken,true);
  assert.ok(report.certainty<=45);
});

test('una identificación débil se puede impugnar y limpia el expediente',()=>{
  const source=readFileSync(new URL('../js/19-criminal-ecosystem.js',import.meta.url),'utf8');
  const S={d:5,fines:60,charges:['Robo en colmado'],crim:{cases:[{id:'caso_1',title:'Robo en colmado',realCulprit:'Otro NPC',suspects:['Jugador'],
    status:'solved',lossValue:50,evidence:[{pointsTo:'Jugador',strength:23}]}],stolenItems:[],heists:[],npcRecords:{},
    playerRecord:{convictions:1,status:'antecedentes'},victimLog:[]}};
  const ctx=createContext({S,save(){}});
  runInContext(source,ctx);
  const crim=runInContext('CRIM',ctx);
  assert.match(crim.contestFalseAccusation(),/Impugnaste/);
  assert.equal(S.crim.cases[0].status,'appealed');
  assert.equal(S.charges.length,0);
  assert.equal(S.fines,20);
});

test('un policía desconfiado rechaza sobornos mientras otro los acepta',()=>{
  const source=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
  const method=source.match(/function bribeStation\(\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(method);
  const S={d:1,m:200,fines:40};
  let personality='desconfiado',cleared=0;
  const ctx=createContext({S,NP:[],AM:[],NPC_MIND:{getMind(){return{personality}}},
    news(){},H(){},clearPolice(){cleared++;S.fines=0}});
  runInContext(method,ctx);
  const bribe=runInContext('bribeStation',ctx);
  assert.match(bribe(),/rechaza/);
  assert.equal(S.m,200);
  assert.equal(cleared,0);
  personality='practico';
  assert.match(bribe(),/rompe la hoja/);
  assert.ok(S.m<200);
  assert.equal(cleared,1);
});
test('la patrulla pierde contacto tras paredes, en interiores y a distancia en callejones',()=>{
  const src=readFileSync(new URL('../js/07d-world-simulation.js',import.meta.url),'utf8');
  const sees=new Function('pl','inBld','buildingOccludesSegment',
    src.slice(src.indexOf('function patrolSees('),src.indexOf('function copTick('))+';return patrolSees');
  const cop={x:0,z:0,fm:'f',trackingUntil:0};
  const canSee=(distance,wall=false,inside=false,alley=false)=>
    sees({x:0,z:distance},inside,()=>wall)(cop,distance,alley);
  assert.equal(canSee(8),true);
  assert.equal(canSee(1,true),false);
  assert.equal(canSee(1,false,true),false);
  assert.equal(canSee(8,false,false,true),false);
  assert.equal(canSee(2,false,false,true),true);
});
