import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const stateSrc=readFileSync(new URL('../js/01-state.js',import.meta.url),'utf8');
const worldSrc=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const uiSrc=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const eduSrc=readFileSync(new URL('../js/16-education.js',import.meta.url),'utf8');
const bizSrc=readFileSync(new URL('../js/18-business-ecosystem.js',import.meta.url),'utf8');
const crimSrc=readFileSync(new URL('../js/19-criminal-ecosystem.js',import.meta.url),'utf8');
const vehSrc=readFileSync(new URL('../js/22-vehicles-world.js',import.meta.url),'utf8');
const physSrc=readFileSync(new URL('../js/26-physical-life.js',import.meta.url),'utf8');
const storeSrc=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');
const dlgSrc=readFileSync(new URL('../js/55-dialogue-world.js',import.meta.url),'utf8');
const socialSrc=readFileSync(new URL('../js/57-npc-social-systems.js',import.meta.url),'utf8');

test('P3: late work shift applies 20% discount and 3 missed days trigger firing',()=>{
  const workFnStart=worldSrc.indexOf('function work(){');
  const workFnEnd=worldSrc.indexOf('\nfunction rent(){');
  const workFn=worldSrc.slice(workFnStart,workFnEnd);
  const msgs=[],rels=[];
  const S={d:2,t:660,m:0,e:80,y:80,job:1,shifts:0,st:{},jobTrack:{lastWorkDay:1,hiredDay:1,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0}};
  const ctx=vm.createContext({
    S,pl:{},wage:()=>20,anm:()=>{},adv:()=>{},checkCh:()=>{},news:()=>{},H:()=>{},
    addR:(n,v)=>rels.push([n,v]),msg:(f,t)=>msgs.push([f,t]),fmtT:()=>'11:00'
  });
  vm.runInContext(`${workFn}\nglobalThis.work=work;`,ctx);
  const res=ctx.work();
  assert.match(res,/Llegaste tarde/);
  assert.equal(S.m,16);
  assert.equal(S.jobTrack.lateDays,1);
  assert.equal(S.jobTrack.lastWorkDay,2);

  // Verify newDay firing logic exists in 06-ui.js
  assert.match(uiSrc,/S\.jobTrack\.missedDays\+\+/);
  assert.match(uiSrc,/Faltaste 3 días seguidos/);
});

test('P4: fridge preserves current freshness on store, notifies on spoil, and allows eatFromStorage',()=>{
  const S={
    d:1,h:30,m:10,inv:['empanada'],foodFresh:{empanada:40},
    phys:{inited:1,storages:{cuarto_p2:{nevera:[],congelador:[],despensa:[]}},nextSeq:1}
  };
  const toasts=[],msgs=[];
  const ctx=vm.createContext({
    S,ITEMS:{empanada:{n:'Empanada tibia',food:1,h:20,c:4}},
    defaultPhys:()=>({inited:1,storages:{cuarto_p2:{nevera:[],congelador:[],despensa:[]}},foodOrders:[],onlineOrders:[],deliveriesDone:[],deliveryJob:{role:'',completed:0,earnings:0,rep:10},npcCouriers:{},atms:{},inkStain:{},txIds:{},parkingOcc:{},homeDecor:{},hudMode:'smart',loans:[],creditScore:620,agendaNotified:{},nextSeq:1,lastDailyD:0}),
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    homePower:()=>false,
    toast:t=>toasts.push(t),
    msg:(f,t)=>msgs.push([f,t]),
    save:()=>{},
    Object,Math,Array
  });
  vm.runInContext(`${physSrc}\nglobalThis.PHYS=PHYS;`,ctx);
  const stored=ctx.PHYS.addFoodToStorage('cuarto_p2','nevera','empanada',1);
  assert.equal(stored.ok,true);
  assert.equal(stored.entry.state,'maduro');
  assert.ok(stored.entry.ageDays>0,'freshness should not reset to 0');

  ctx.PHYS.decayStorageDaily();
  ctx.PHYS.decayStorageDaily();
  assert.equal(stored.entry.state,'vencido');
  assert.ok(toasts.some(t=>/dañó comida/.test(t)));
  assert.ok(msgs.some(m=>m[0]==='Hogar'));

  const eaten=ctx.PHYS.eatFromStorage('cuarto_p2','nevera',stored.entry.uid);
  assert.equal(eaten.ok,true);
  assert.equal(S.phys.storages.cuarto_p2.nevera.length,0);
});

test('P5: evicted player is blocked at cuarto_p2 stairs',()=>{
  assert.match(worldSrc,/if\(S\.rent<S\.d\)return '🔒 La casera cambió el candado/);
});

test('P6: player can borrow money from trusted neighbor, repay, and suffer overdue penalty',()=>{
  const S={d:2,t:600,m:5,npcSocial:null};
  const msgs=[],rels={Carmen:25};
  const npc={n:'Carmen',L:{m:50}};
  const ctx=vm.createContext({
    S,NP:[npc],AM:[],
    R:n=>rels[n]||0,
    addR:(n,v)=>{rels[n]=(rels[n]||0)+v;},
    H:()=>{},isEnemy:()=>false,save:()=>{},
    msg:(f,t)=>msgs.push([f,t]),
    LIFE:{onPlayerAction:()=>{}}
  });
  vm.runInContext(`${socialSrc}\nglobalThis.NPC_SOCIAL=NPC_SOCIAL;`,ctx);

  const borrowMsg=ctx.NPC_SOCIAL.requestLoanFromNpc(npc);
  assert.match(borrowMsg,/te presta \$20/);
  assert.equal(S.m,25);
  assert.equal(npc.L.m,30);
  const active=ctx.NPC_SOCIAL.activeLoanWith('Carmen');
  assert.equal(active.remaining,20);
  assert.equal(active.dueDay,6);

  // Overdue check on day 7
  S.d=7;
  ctx.NPC_SOCIAL.dailyLoanTick();
  assert.equal(active.status,'overdue');
  assert.equal(rels.Carmen,20);
  assert.ok(msgs.some(m=>m[0]==='Carmen'&&/\$20/.test(m[1])));

  // Repay
  const repayMsg=ctx.NPC_SOCIAL.repayNpcLoan(npc);
  assert.match(repayMsg,/Saldaste/);
  assert.equal(S.m,5);
  assert.equal(npc.L.m,50);
  assert.equal(ctx.NPC_SOCIAL.activeLoanWith('Carmen'),null);
});

test('P8: workAsCourier requires physical pickup at store and delivery to real NPC client',()=>{
  const courierSrc=physSrc.slice(
    physSrc.indexOf('  workAsCourier(role){'),
    physSrc.indexOf('  placeOnlineOrder(')
  ).replace(/\/\/ =+[\s\S]*$/,'');
  const S={m:0,e:80,phone:{bat:80,data:5},banks:{cero:0,coop:0}};
  const pl={x:0,z:0};
  const client={n:'Ana',vis:1,gone:0,x:20,z:0,L:{m:100}};
  const store={n:'Colmado Rosa',x:2,z:0,int:{id:'rosa'}};
  const deliveryJob={role:'',completed:0,earnings:0,rep:10};
  const ctx=vm.createContext({
    S,pl,upFloor:null,B:[store],deliveryJob,client,
    BIZ_ECO:{allRealNpcs:()=>[client]},
    pp:n=>[n.x,n.z],
    navPoints:b=>({entry:[b.x,b.z]}),
    bldClosed:()=>false,
    phoneOnWifi:()=>true,
    useData:()=>{},
    Math:{round:Math.round,max:Math.max,min:Math.min,floor:Math.floor,hypot:Math.hypot,random:()=>0.5},
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    bankAccounts:()=>({cero:false,coop:false}),
    Set
  });
  vm.runInContext(`const PHYS={
    ensure:()=>({deliveryJob}),
    getDeliveryBusinesses:()=>[{id:'rosa',open:true}],
    courierGps:o=>o.picked?{x:client.x,z:client.z,label:o.client,npc:client}:{x:o.entry[0],z:o.entry[1],label:o.store},
    clearCourier:j=>{delete j.order;delete j.activeOrderId;},
    payToBank(){},
    ${courierSrc}
  };
  globalThis.step1=PHYS.workAsCourier('independiente');
  pl.x=2;pl.z=0;
  globalThis.step2=PHYS.workAsCourier('independiente');
  pl.x=20;pl.z=0;
  globalThis.step3=PHYS.workAsCourier('independiente');`,ctx);
  assert.equal(ctx.step1.ok,true);
  assert.equal(ctx.step2.ok,true);
  assert.equal(S.e,75);
  assert.equal(ctx.step3.ok,true);
  assert.ok(S.m>0,'player gets paid after physical delivery');
  assert.ok(client.L.m<100,'client NPC pays from real pocket money');
});

test('P11: CRIM.playerBusinessTheft notifies ECO.onShopCrime and storefront blocks recognized thief',()=>{
  assert.match(crimSrc,/ECO\.onShopCrime&&biz\.bId/);
  assert.match(storeSrc,/bs&&bs\.recognized&&!S\.mask/);
});

test('P14: EDU.salaryMult does not double-multiply cTier',()=>{
  const S={edu:{lvl:0,certs:{mec:5},laborRep:0},huella:{trades:{mec:0}}};
  const ctx=vm.createContext({S,defaultEdu:()=>({lvl:0,certs:{},courses:{},enrollments:{},theory:{},workExp:{},instRep:{},transcript:[],dropped:[],classmates:[],events:[],laborRep:0})});
  vm.runInContext(`${eduSrc}\nglobalThis.EDU=EDU;`,ctx);
  const mult=ctx.EDU.salaryMult('mec');
  assert.equal(mult,1.3,'tier 5 cert should add +0.30, not +1.50');
});

test('P16: atBiz check in business manager handles ground-floor buildings',()=>{
  assert.match(bizSrc,/const nearGround=!!\(typeof inBld/);
});

test('P17: BLK/PM hydrate from S.ev and blackouts block ATM and bank storefront transfers',()=>{
  assert.match(stateSrc,/let PM=S\.ev==='alza'\?1\.3:S\.ev==='apagon'\?1\.2:1,BLK=S\.ev==='apagon'/);
  const S={m:50,banks:{cero:100,coop:0},cards:{cero:1,coop:0},phys:{inited:1,atms:{atm_ciudad:{id:'atm_ciudad',name:'ATM Central',bank:'cero',dist:'ciudad',status:'operativo',cashReserve:500,maxReserve:1000,history:[]}}}};
  const ctx=vm.createContext({
    S,BLK:true,bankAccounts:()=>({cero:true,coop:false}),
    defaultPhys:()=>({inited:1,storages:{cuarto_p2:{nevera:[],congelador:[],despensa:[]}},foodOrders:[],onlineOrders:[],deliveriesDone:[],deliveryJob:{role:'',completed:0,earnings:0,rep:10},npcCouriers:{},atms:{},inkStain:{},txIds:{},parkingOcc:{},homeDecor:{},hudMode:'smart',loans:[],creditScore:620,agendaNotified:{},nextSeq:1,lastDailyD:0})
  });
  vm.runInContext(`${physSrc}\nglobalThis.PHYS=PHYS;`,ctx);
  const atmRes=ctx.PHYS.atmOperation('atm_ciudad','saldo',0);
  assert.equal(atmRes.ok,false);
  assert.match(atmRes.msg,/apagón/);
  assert.match(storeSrc,/terminal de pago bancario está fuera de servicio durante el apagón/);
});

test('P2: player can ask any open business owner for work and get paid from business cash',()=>{
  const S={d:2,t:600,m:10,e:80,y:80,shifts:0,st:{},bizEco:{inited:1,businesses:{b1:{id:'b1',name:'Colmado Sol',type:'colmado',owner:'Doña Rosa',status:'open',cash:100,rep:50,employees:[]}}}};
  const ctx=vm.createContext({
    S,DINFO:{barrio:{n:'Barrio Sur'}},
    defaultBizEco:()=>({inited:1,businesses:{},npcNeeds:{},suppliers:{},brands:{},labor:{},deceased:{},playerCareer:{},vacantLots:[],history:[],circulationLedger:[],contracts:[],economicEvents:[],sequence:{economic:1,contract:1}}),
    addR:()=>{},H:()=>{},adv:()=>{},save:()=>{},Object,Math,Array
  });
  vm.runInContext(`${bizSrc}\nglobalThis.BIZ_ECO=BIZ_ECO;`,ctx);
  const res=ctx.BIZ_ECO.askForJobAt({n:'Doña Rosa',clerk:1});
  assert.match(res,/Terminaste tu turno de 3h cubriendo Colmado Sol|contrata para cubrir un turno/);
  assert.ok(S.m>10);
  assert.equal(S.shifts,1);
  assert.ok(S.bizEco.businesses.b1.cash<100);
  const again=ctx.BIZ_ECO.askForJobAt({n:'Doña Rosa',clerk:1});
  assert.match(again,/Ya cubriste el turno de hoy/);
});

test('P7: closed business exposes owner contact and persists forced/courtesy door passes',()=>{
  assert.match(uiSrc,/function buildingOwnerName\(/);
  assert.match(uiSrc,/S\.st\?\.forcedDoors\?\.\[b\.int\.id\]>nowMin/);
  assert.match(uiSrc,/S\.st\.doorPasses\[b\.int\.id\]=nowMin\+30/);
  assert.match(uiSrc,/📱 Contactar a \$\{ownerName\}/);
});

test('P13: buyItem consumes BIZ_ECO displayed stock, blocks when empty, and storefront shows stock',()=>{
  const helperStart=worldSrc.indexOf('function activeOpenStoreBiz(');
  const helperEnd=worldSrc.indexOf('\nfunction buyDrinkHere(');
  const snippet=worldSrc.slice(helperStart,helperEnd);
  const biz={id:'b1',bId:'rosa',name:'Colmado de Doña Rosa',status:'open',invDisplayed:1,invStored:0,cash:20,stats:{totalSales:0,customersServed:0}};
  const S={m:50,inv:[]};
  const ctx=vm.createContext({
    S,inBld:{int:{id:'rosa'}},
    ITEMS:{empanada:{n:'Empanada',c:4,w:0.2}},
    p:c=>c,
    addItem:id=>{S.inv.push(id);return '';},
    BIZ_ECO:{ensure:()=>({businesses:{b1:biz}})}
  });
  vm.runInContext(`${snippet}\nglobalThis.buyItem=buyItem;`,ctx);
  const first=ctx.buyItem('empanada');
  assert.match(first,/Compraste Empanada/);
  assert.equal(biz.invDisplayed,0);
  assert.equal(biz.cash,24);
  const second=ctx.buyItem('empanada');
  assert.match(second,/se quedó sin mercancía disponible/);
  assert.equal(S.inv.length,1);
  assert.match(storeSrc,/📦 Stock: \$\{activeBiz\.invDisplayed\|\|0\} exh/);
});

test('P16: player can rent a vacant business space with 25% deposit and extra daily rent',()=>{
  const S={d:2,m:200,st:{},bizEco:null};
  const ctx=vm.createContext({
    S,DINFO:{barrio:{n:'Barrio Sur'}},
    defaultBizEco:()=>({inited:1,businesses:{},npcNeeds:{},suppliers:{},brands:{},labor:{},deceased:{},playerCareer:{},vacantLots:[],history:[],circulationLedger:[],contracts:[],economicEvents:[],sequence:{economic:1,contract:1}}),
    H:()=>{},save:()=>{},Object,Math,Array
  });
  vm.runInContext(`${bizSrc}\nglobalThis.BIZ_ECO=BIZ_ECO;`,ctx);
  const msgOut=ctx.BIZ_ECO.rentPlayerBusiness('colmado','Mi Colmado Alquilado','barrio');
  assert.match(msgOut,/Alquilaste un local vacío/);
  const created=Object.values(S.bizEco.businesses).find(b=>b.owner==='Jugador');
  assert.ok(created);
  assert.equal(created.rented,1);
  assert.equal(created.extraDailyRent,12);
  assert.ok(S.m<200);
});

test('P18: neighbor dialogue answers specific product, service, and job lead queries',()=>{
  const S={d:1,job:0};
  const ctx=vm.createContext({
    S,DINFO:{barrio:{n:'Barrio Sur'}},
    NPC_MIND:{
      PLACE_DIRECTORY:{comida:[{id:'rosa',n:'Colmado de Doña Rosa',district:'barrio'}],salud:[{id:'botica',n:'Botica Doña Milagros',district:'barrio'}]},
      getMind:()=>({knownPlaces:['rosa','botica']})
    },
    BIZ_ECO:{ensure:()=>({businesses:{b1:{id:'b1',name:'Colmado Sol',owner:'Doña Rosa',dist:'barrio',status:'open',cash:50}}})},
    Object,Array,Set
  });
  vm.runInContext(`${dlgSrc}\nglobalThis.DIALOGUE_WORLD=DIALOGUE_WORLD;`,ctx);
  const npc={n:'Carmen'};
  assert.match(ctx.DIALOGUE_WORLD.askForProduct(npc,'agua'),/Colmado de Doña Rosa/);
  assert.match(ctx.DIALOGUE_WORLD.askForService(npc,'salud'),/Botica Doña Milagros/);
  assert.match(ctx.DIALOGUE_WORLD.askForJobLeads(npc),/Taller de Chino|Colmado Sol/);
});
