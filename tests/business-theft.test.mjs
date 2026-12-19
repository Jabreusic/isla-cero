import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/19-criminal-ecosystem.js',import.meta.url),'utf8');
const systems=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const witnessSource=systems.slice(systems.indexOf('function robberyWitnesses('),systems.indexOf('function bankRobberyWitnesses('));

function setup({witness=false,power=false}={}){
  const biz={id:'shop',bId:'shop',name:'Colmado',owner:'Rosa',dist:'barrio',type:'colmado',status:'open',
    equipment:{caja_fuerte:{durability:100},camaras:{durability:100},alarma:{durability:100}},
    cash:100,safeCash:90,invDisplayed:8,invStored:10,rep:70,employees:[]};
  const building={int:{id:'shop',st:[]}};
  const S={d:1,t:1320,e:80,m:0,mask:0,inv:['ganzua'],st:{},charges:[],fines:0,crim:{cases:[],stolenItems:[],heists:[],npcRecords:{},playerRecord:{convictions:0},victimLog:[]}};
  const posts=[];
  const calls=[];
  const ctx=createContext({S,B:[building],inBld:building,pl:{x:0,z:0},NP:witness?[{n:'Testigo',x:0,z:0,vis:1,L:{}}]:[],AM:[],
    pp:n=>[n.x,n.z],bldAt:()=>building,bldClosed:()=>!witness,BLK:!power,tm:100,camOff:0,
    INFRA:{_inited:1,getBuildingPowerState(){return{hasPower:power}}},
    BIZ_ECO:{ensure(){return{businesses:{shop:biz}}}},BIZ_CATALOG:{colmado:{basePrice:12}},
    LIFE:{createPost(...args){posts.push(args)},addMemory(){},publishArticle(){}},
    ECO:{addHeat(){}},Math:Object.assign(Object.create(Math),{random:()=>.9}),
    clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),save(){},H(){},markIllicitCash(){},
    goal(n,x,z,act){n.L.gl={x,z,act}},anm(n,act){n.aa=act},shout(n,msg){calls.push(['shout',msg])},
    addCrime(level,charge){calls.push(['police',level,charge]);S.wanted=level}});
  runInContext(witnessSource,ctx);
  runInContext(source,ctx);
  return{S,biz,posts,calls,ctx,crim:runInContext('CRIM',ctx)};
}

function connectWitnessSystems(ctx){
  const read=name=>readFileSync(new URL('../js/'+name+'.js',import.meta.url),'utf8');
  ctx.S.eco={bizSec:{},heat:{},events:[],delayed:[]};
  ctx.S.playerName='Alex';
  ctx.S.wanted=0;
  Object.assign(ctx,{TR:[],COPS:[],distAt:()=>'barrio',toast(){},news(){},evadeT:0});
  runInContext(read('11-eco'),ctx);
  runInContext(systems.slice(systems.indexOf('function addCrime('),systems.indexOf('function payFines(')),ctx);
  runInContext(read('32-npc-mind').split('NPC_MIND.init();')[0],ctx);
  const mind={};
  ctx.NPC_MIND.getMind=()=>mind;
  return {mind,eco:runInContext('ECO',ctx)};
}

test('el testigo huye y denuncia sin atribuir el asalto enmascarado a una persona',()=>{
  const {ctx,S,crim}=setup({witness:true,power:true});
  const {mind,eco}=connectWitnessSystems(ctx);
  S.mask=1;
  S.charges.push('Anterior');
  S.fines=25;
  ctx.LIFE.adjustRel=()=>assert.fail('No debe cambiar la confianza');
  const result=crim.playerBusinessTheft('shop','mostrador','asalto');
  assert.equal(result.identified,false);
  assert.match(result.msg,/Rostro cubierto/);
  assert.equal(ctx.NP[0].aa,'panic');
  assert.equal(S.wanted,2);
  assert.equal(S.fines,25);
  assert.deepEqual(S.charges,['Anterior']);
  assert.equal(S.crim.cases[0].suspects.length,0);
  assert.equal(mind.memory[0].actor,'Persona enmascarada');
  assert.equal(mind.playerAwareness,undefined);
  assert.equal(mind.lastRobbery.masked,true);
  const floors=readFileSync(new URL('../js/04-floors.js',import.meta.url),'utf8');
  ctx.n=ctx.NP[0];
  ctx.crimeMemory=mind;
  ctx.options=[];
  runInContext(floors.slice(floors.indexOf('  const recognizesRobber='),floors.indexOf('  options.push(...npcHelpOptions(n))')),ctx);
  S.mask=0;
  S.d++;
  assert.match(ctx.options[0][1](),/No sé quién era/);
  assert.doesNotMatch(eco.onVisitShop('shop','Rosa'),/te reconoce/);
  assert.equal(eco.biz('shop').recognized,0);
  eco.onShopCrime('shop','Colmado','rob',false,true);
  assert.match(eco.onVisitShop('shop','Rosa'),/te reconoce/);
  S.mask=1;
  assert.doesNotMatch(eco.onVisitShop('shop','Rosa'),/te reconoce/);
  S.mask=0;
  assert.match(eco.onVisitShop('shop','Rosa'),/te reconoce/);
});

test('sin corriente ni testigos el comercio tampoco identifica un rostro descubierto',()=>{
  const {ctx,S,crim}=setup();
  const {eco}=connectWitnessSystems(ctx);
  crim.playerBusinessTheft('shop','caja_fuerte','sigilo');
  assert.equal(eco.biz('shop').recognized,0);
  assert.equal(S.eco.events[0].cam,false);
});

test('robo nocturno sin luz ni testigos se descubre al día siguiente sin identificar al jugador',()=>{
  const {S,biz,posts,crim}=setup();
  const result=crim.playerBusinessTheft('shop','caja_fuerte','sigilo');
  assert.equal(result.ok,true);
  assert.equal(result.detected,false);
  assert.equal(S.crim.cases.length,0);
  assert.equal(posts.length,0);
  assert.equal(biz.safeCash,36);
  S.d=2;crim.dailyTick();
  assert.equal(S.crim.cases.length,1);
  assert.equal(S.crim.cases[0].suspects.length,0);
  assert.equal(S.crim.cases[0].witnesses.length,0);
  assert.equal(posts.length,1);
  assert.equal(biz.rep,67);
});

test('un testigo presente identifica y provoca denuncia inmediata',()=>{
  const {S,calls,ctx,crim}=setup({witness:true,power:true});
  const result=crim.playerBusinessTheft('shop','mostrador','asalto');
  assert.equal(result.ok,true);
  assert.equal(result.detected,true);
  assert.equal(result.identified,true);
  assert.equal(S.crim.cases.length,1);
  assert.equal(S.crim.cases[0].suspects[0],'Jugador');
  assert.equal(ctx.NP[0].aa,'panic');
  assert.equal(ctx.NP[0].L.gl.act,'flee_robbery');
  assert.equal(calls.filter(c=>c[0]==='police').length,1);
});

test('al hurtar mercancía delante del NPC, entra en pánico y llama a la policía',()=>{
  const {S,calls,ctx,crim}=setup({witness:true,power:true});
  const result=crim.playerBusinessTheft('shop','vitrina','sigilo');
  assert.equal(result.ok,true);
  assert.equal(result.detected,true);
  assert.match(result.msg,/llamó a la policía/);
  assert.equal(ctx.NP[0].aa,'panic');
  assert.equal(ctx.NP[0].L.gl.act,'flee_robbery');
  assert.equal(S.wanted,2);
  assert.equal(calls.filter(c=>c[0]==='police').length,1);
  assert.match(calls.find(c=>c[0]==='shout')[1],/Llamen a la policía/);
});

test('la cámara encendida conserva evidencia para la denuncia del día siguiente',()=>{
  const {S,biz,crim}=setup({power:true});
  biz.equipment.alarma.durability=0;
  const result=crim.playerBusinessTheft('shop','vitrina','sigilo');
  assert.equal(result.detected,false);
  assert.equal(S.crim.cases.length,0);
  S.d=2;crim.dailyTick();
  assert.equal(S.crim.cases[0].suspects[0],'Jugador');
  assert.equal(S.crim.cases[0].evidence.length,1);
});

test('el almacén de otro piso solo se puede robar desde ese cuarto',()=>{
  const {biz,ctx,crim}=setup();
  biz.storageFloorId='rosa_back';
  assert.match(crim.playerBusinessTheft('shop','trastienda','sigilo').msg,/Debes entrar/);
  ctx.upFloor={id:'rosa_back',npcs:[]};
  const result=crim.playerBusinessTheft('shop','trastienda','sigilo');
  assert.equal(result.ok,true);
  assert.equal(biz.invStored,6);
});
