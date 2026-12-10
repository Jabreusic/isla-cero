import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const systems=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const physical=readFileSync(new URL('../js/26-physical-life.js',import.meta.url),'utf8');
const witnessCode=systems.slice(systems.indexOf('function robberyWitnesses('),systems.indexOf('function pickpocket('));
const robberyCode=systems.slice(systems.indexOf('function robShop('),systems.indexOf('function hackTarget('));
const sellerCode=ui.slice(ui.indexOf('function sellerHere('),ui.indexOf('function servingSeller('));

test('bank staff witness an assault, flee, stop serving and remember the player',()=>{
  const teller={n:'Rubén, cajero',x:15,z:-90,vis:1,clerk:1,sp:1.55,L:{gl:null}};
  const customer={n:'Cliente del banco',x:17,z:-89,vis:1,L:{gl:null}};
  const remote={n:'Vecina lejana',x:60,z:10,vis:1,L:{gl:null}};
  const S={d:4,t:600,npcMind:{agents:{}}};
  const memories=[],relations=[],shouts=[];
  const ctx=createContext({S,AM:[teller,customer,remote],NP:[],
    pp:o=>[o.x,o.z],goal(o,x,z,act){o.L.gl={x,z,act}},done(o){o.L.gl={act:'back'}},
    anm(){},shout(o,text){shouts.push([o.n,text])},
    NPC_MIND:{getMind(name){return S.npcMind.agents[name]??={memory:[]}},
      recordPlayerAction(name,o,event){S.npcMind.agents[name].memory.push(event)}},
    LIFE:{addMemory(...args){memories.push(args)},adjustRel(...args){relations.push(args)}},
    findNpc:name=>[teller,customer,remote].find(o=>o.n===name),tm:0});
  runInContext(witnessCode+sellerCode,ctx);
  const witnesses=runInContext("bankRobberyWitnesses({x:15,z:-89,loot:200,cameraOn:true})",ctx);
  assert.equal(witnesses.length,2);
  assert.equal(teller.L.gl.act,'flee_robbery');
  assert.equal(customer.L.gl.act,'flee_robbery');
  assert.equal(remote.L.gl,null);
  assert.equal(S.npcMind.agents['Rubén, cajero'].memory[0].action,'asalto_local');
  assert.equal(memories.length,2);
  assert.equal(relations.length,2);
  assert.ok(shouts.some(([name])=>name==='Rubén, cajero'));
  assert.equal(runInContext("sellerHere('Rubén, cajero',15,-90)",ctx),false);
  S.t+=91;
  runInContext('bankWitnessTick()',ctx);
  assert.equal(teller.L.gl.act,'back');
  assert.equal(S.npcMind.agents['Rubén, cajero'].crimeFearUntil,0);
  assert.ok(S.npcMind.agents['Rubén, cajero'].crimeFear>0);
  assert.equal(S.robberyIncidents.length,0);
  const fear=S.npcMind.agents['Rubén, cajero'].crimeFear;
  S.d=5;runInContext('bankFearDaily()',ctx);
  assert.equal(S.npcMind.agents['Rubén, cajero'].crimeFear,fear-8);
  assert.equal(S.npcMind.agents['Rubén, cajero'].memory[0].action,'asalto_local');
});

test('robberies at two shops keep separate witnesses and memories',()=>{
  const rosa={n:'Doña Rosa',x:-13,z:-7,vis:1,L:{gl:null},clerk:1};
  const tito={n:'Tito, colmadero',x:26,z:5,vis:1,L:{gl:null},clerk:1};
  const S={d:2,t:500,npcMind:{agents:{}}};
  const ctx=createContext({S,AM:[rosa,tito],NP:[],pp:o=>[o.x,o.z],
    goal(o,x,z,act){o.L.gl={x,z,act}},done(o){o.L.gl={act:'back'}},
    NPC_MIND:{getMind(name){return S.npcMind.agents[name]??={memory:[]}},
      recordPlayerAction(name,o,event){S.npcMind.agents[name].memory.push(event)}},
    LIFE:{addMemory(){},adjustRel(){}},findNpc:name=>[rosa,tito].find(o=>o.n===name),tm:0});
  runInContext(witnessCode+sellerCode,ctx);
  assert.equal(runInContext("robberyWitnesses({x:-13,z:-7,loot:50,placeId:'rosa',placeName:'Colmado de Rosa',sellerName:'Doña Rosa'})",ctx).length,1);
  assert.equal(runInContext("robberyWitnesses({x:26,z:5,loot:60,placeId:'nuevo',placeName:'Colmado El Nuevo',sellerName:'Tito, colmadero'})",ctx).length,1);
  assert.equal(S.robberyIncidents.length,2);
  assert.equal(S.npcMind.agents['Doña Rosa'].lastRobbery.placeId,'rosa');
  assert.equal(S.npcMind.agents['Tito, colmadero'].lastRobbery.placeId,'nuevo');
  assert.equal(runInContext("sellerHere('Doña Rosa',-13,-7)",ctx),false);
  assert.equal(runInContext("sellerHere('Tito, colmadero',26,5)",ctx),false);
  S.t+=91;runInContext('bankWitnessTick()',ctx);
  assert.equal(S.robberyIncidents.length,0);
  assert.equal(rosa.L.gl.act,'back');
  assert.equal(tito.L.gl.act,'back');
});

test('shop assault and ATM attack trigger witnesses in their own areas',()=>{
  const clerk={n:'Doña Rosa',x:-13,z:-7,vis:1,L:{gl:null},clerk:1};
  const bystander={n:'Vecino cercano',x:22,z:21,vis:1,L:{gl:null}};
  const S={d:1,t:600,m:0,e:80,st:{},inv:[],hon:{},npcMind:{agents:{}},phys:{inkStain:{}}};
  const ctx=createContext({S,AM:[clerk,bystander],NP:[],pl:{x:-13,z:-7},
    pp:o=>[o.x,o.z],goal(o,x,z,act){o.L.gl={x,z,act}},done(o){o.L.gl={act:'back'}},
    B:[{int:{id:'rosa',st:[{seller:'Doña Rosa'}]}}],DINFO:{barrio:{n:'Barrio Sur'}},
    camActive:()=>false,adv(){},H(){},addCrime(){},news(){},addItem(){return ''},
    distAt:()=> 'barrio',markIllicitCash(){},
    NPC_MIND:{getMind(name){return S.npcMind.agents[name]??={memory:[]}},
      recordPlayerAction(name,o,event){S.npcMind.agents[name].memory.push(event)}},
    LIFE:{addMemory(){},adjustRel(){}},
    PHYS:null,tm:0});
  runInContext(witnessCode+robberyCode,ctx);
  assert.match(runInContext("robShop('rosa','Colmado de Rosa',80)",ctx),/Asalto ejecutado/);
  assert.equal(clerk.L.gl.act,'flee_robbery');
  assert.equal(bystander.L.gl,null);
  assert.equal(S.robberyIncidents[0].placeId,'rosa');

  const start=physical.indexOf('  atmCrimeAttempt(atmId,mode){');
  const end=physical.indexOf('  atmOptions(atmId){',start);
  const atm={id:'atm_barrio',name:'ATM Barrio',x:22,z:21,district:'barrio',cashReserve:300,
    status:'operativo',repairDay:0,hasInkProtection:true};
  ctx.atm=atm;ctx.pl={x:22,z:21};
  runInContext(`this.PHYS={ensure(){return S.phys},getAtm(){return atm},${physical.slice(start,end)}}`,ctx);
  runInContext("PHYS.atmCrimeAttempt('atm_barrio','forzar')",ctx);
  assert.equal(bystander.L.gl.act,'flee_robbery');
  assert.equal(S.robberyIncidents[1].placeId,'atm_barrio');
  assert.equal(S.npcMind.agents['Vecino cercano'].lastRobbery.placeId,'atm_barrio');
});
