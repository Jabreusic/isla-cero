import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/18-business-ecosystem.js',import.meta.url),'utf8');
const spatialSource=readFileSync(new URL('../js/27-spatial-director.js',import.meta.url),'utf8');

function setup(npcs=[]){
  const S={d:1,m:10000,grid:{watCut:0,fairMode:0},biz:{type:''},bizEco:{inited:0,businesses:{},npcNeeds:{},suppliers:{},brands:{},vacantLots:[],history:[]}};
  const deterministicMath=Object.create(Math);deterministicMath.random=()=>.9;
  const context=createContext({S,NP:npcs,AM:[],PM:1,BLK:false,DINFO:{},Math:deterministicMath,save(){},msg(){},H(){},distAt(){return'barrio'},hasPower(){return false}});
  runInContext(source,context);
  return{S,context,eco:runInContext('BIZ_ECO',context)};
}

test('fundar en Barrio Sur ocupa el local existente y permite gestionarlo allí',()=>{
  const {S,context,eco}=setup();
  const counter={k:'counter',n:'Caja',o:()=>[]};
  const building={x:-26,z:-24,w:7.5,d:5.5,int:{id:'mybiz',st:[counter]}};
  context.B=[building];context.ST=[];context.CO=[];context.MOBJ=[];
  const before=S.m;
  assert.match(eco.foundPlayerBusiness('colmado','','barrio'),/Fundaste/);
  const biz=Object.values(S.bizEco.businesses).find(b=>b.owner==='Jugador');
  assert.equal(biz.bId,'mybiz');
  assert.equal(building.businessId,biz.id);
  assert.equal(counter.businessId,biz.id);
  assert.ok(counter.o()[0][0].includes('gestión'));
  assert.equal(S.m,before-750);
  assert.equal(S.biz.type,'');
});

test('un comercio de servicios existente recibe equipo visible e interactivo',()=>{
  const {S,context,eco}=setup();
  const building={x:4,z:3,w:6,d:5,n:'Panadería de Luis',int:{id:'panaderia',st:[{k:'counter',seller:'Luis',o:()=>[]}]}};
  context.B=[building];context.ST=[];context.CRIM={playerBusinessTheft(){return{msg:'robo'}}};
  eco.syncBusinessFixtures();
  const biz=S.bizEco.businesses.wb_panaderia;
  assert.ok(biz);
  assert.ok(['caja_reg','computadora','caja_fuerte','cocina'].every(id=>biz.equipment[id]));
  assert.deepEqual([...new Set(building.int.st.filter(s=>s.businessSystem).map(s=>s.businessSystem))].sort(),
    ['display','inventory','kitchen','register','safe','storage']);
  assert.ok(building.int.st.find(s=>s.businessSystem==='safe').o().some(action=>/robar/.test(action[0])));
  const count=building.int.st.length;
  eco.syncBusinessFixtures();
  assert.equal(building.int.st.length,count);
});

test('la mercancía de Rosa se coloca en su trastienda transitable',()=>{
  const {S,context,eco}=setup();
  const building={x:-13,z:-10,w:7,d:5,n:'Colmado de Rosa',int:{id:'rosa',st:[]}};
  const floor={id:'rosa_back',w:14,d:9,zones:[{x:-7,z:-4.5,w:7,d:9,lb:'Almacén'}],st:[]};
  context.B=[building];context.ST=[];context.FLOORS={rosa_back:floor};context.CRIM={playerBusinessTheft(){return{msg:'robo'}}};
  eco.syncBusinessFixtures();
  assert.equal(S.bizEco.businesses.wb_rosa.storageFloorId,'rosa_back');
  assert.equal(building.int.st.some(s=>s.businessSystem==='storage'),false);
  assert.equal(floor.st.filter(s=>s.businessSystem==='storage').length,1);
  eco.syncBusinessFixtures();
  assert.equal(floor.st.filter(s=>s.businessSystem==='storage').length,1);
});

test('sin parcela disponible no cobra la inversión ni crea un negocio invisible',()=>{
  const {S,context,eco}=setup();
  context.B=[];
  context.WSD={DISTRICTS:{ciudad:{ref:{x:0,z:-76}}},parcels:{},ensure(){},validatePlacement(){return{ok:false}}};
  const before=S.m;
  assert.match(eco.foundPlayerBusiness('colmado','','ciudad'),/No hay un local o parcela/);
  assert.equal(S.m,before);
  assert.equal(Object.values(S.bizEco.businesses).filter(b=>b.owner==='Jugador').length,0);
});

test('una sucursal nueva queda anclada a una parcela, al mapa y a su mostrador',()=>{
  const {S,context,eco}=setup();
  context.B=[];context.ST=[];context.CO=[];context.MOBJ=[];context.pl={x:12,z:-70};
  context.WSD={DISTRICTS:{ciudad:{ref:{x:0,z:-76}}},parcels:{one:{district:'ciudad',status:'disponible',restricted:false,x:13,z:-73}},
    ensure(){},validatePlacement(){return{ok:true}},requestBuild(req){const building={x:req.x,z:req.z,w:req.w,d:req.d,h:req.h,n:req.name,int:req.int};context.B.push(building);return{ok:true,building}}};
  assert.match(eco.foundPlayerBusiness('colmado','','ciudad'),/Fundaste/);
  const biz=Object.values(S.bizEco.businesses).find(b=>b.owner==='Jugador');
  assert.equal(biz.bId,`biz_${biz.id}`);
  assert.equal(context.B[0].int.st.filter(item=>item.businessId===biz.id).length,1);
  assert.ok(context.B[0].int.st.some(item=>item.businessFixture===biz.id));
  assert.equal(context.ST.filter(item=>item.businessId===biz.id).length,1);
  assert.ok(context.ST.every(item=>context.B[0].int.st.includes(item)));
  assert.equal(context.B[0].x,13);
  const fixturesBefore= context.B[0].int.st.filter(item=>item.businessFixture===biz.id).length;
  eco.attachPlayerCounter(biz);
  assert.equal(context.B[0].int.st.filter(item=>item.businessFixture===biz.id).length,fixturesBefore);
  eco.expandBusiness(biz.id,'segundo_nivel');
  assert.equal(context.B[0].h,6.1);
});

test('la búsqueda encuentra una parcela válida con las reglas espaciales reales',()=>{
  const {S,context,eco}=setup();
  S.spatial={customBuildings:{},reservations:{},expansions:{},demolished:[],history:[],nextSeq:1};
  Object.assign(context,{B:[],CO:[],FP:[],ST:[],MOBJ:[],UBOX:[],pl:{x:0,z:-76},defaultSpatial:()=>({})});
  runInContext(spatialSource+';globalThis.WSD=WSD',context);
  const site=eco.findPlayerSite('ciudad','real_site');
  assert.ok(site);
  assert.equal(context.WSD.validatePlacement({id:site.buildingId,district:'ciudad',category:'comercial',
    x:site.x,z:site.z,w:6,d:4,h:3.8,int:{id:site.buildingId,fl:'tile',dw:1.8,st:[]}}).ok,true);
  const opening=eco.foundPlayerBusiness('colmado','','ciudad');
  assert.match(opening,/Fundaste/);
  const biz=Object.values(S.bizEco.businesses).find(b=>b.owner==='Jugador');
  assert.ok(context.B.some(b=>b.int?.id===biz.bId));
  assert.ok(S.spatial.customBuildings[biz.bId]);
  const savedSpatial=JSON.parse(JSON.stringify(S.spatial));
  const savedBusiness=JSON.parse(JSON.stringify(biz));
  const restored=setup();
  restored.S.spatial=savedSpatial;
  restored.S.bizEco.inited=1;
  restored.S.bizEco.businesses={[biz.id]:savedBusiness};
  Object.assign(restored.context,{B:[],CO:[],FP:[],ST:[],MOBJ:[],UBOX:[],pl:{x:0,z:-76},defaultSpatial:()=>({})});
  runInContext(spatialSource+';globalThis.WSD=WSD',restored.context);
  restored.eco.syncPlayerLocations();
  assert.equal(restored.context.B.filter(b=>b.int?.id===biz.bId).length,1);
  assert.equal(restored.context.B[0].int.st.filter(item=>item.businessId===biz.id).length,1);
});

test('la promoción social atrae clientes reales y la segunda caja amplía atención',()=>{
  const {S,context,eco}=setup();
  eco.ensure();
  const mine=eco.createBusinessRecord('mine','colmado','Colmado Jugador','Jugador','barrio',true);
  const rival=eco.createBusinessRecord('rival','colmado','Colmado Rival','Vecino','barrio',true);
  for(const biz of [mine,rival]){biz.invDisplayed=60;biz.displayCap=70;biz.invStored=0;biz.rep=60;biz._servedToday=0;S.bizEco.businesses[biz.id]=biz}
  for(const biz of Object.values(S.bizEco.businesses))if(biz!==mine&&biz!==rival)biz.status='closed';
  rival.rep=65;
  assert.equal(eco.chooseBusinessForNeed('Cliente','alimentos','barrio',100).bz.id,rival.id);
  context.useData=mb=>mb===3;
  assert.match(eco.promoteBusiness(mine.id),/Anuncio publicado/);
  assert.equal(eco.chooseBusinessForNeed('Cliente','alimentos','barrio',100).bz.id,mine.id);
  const purchase=eco.executeNpcPurchase('Cliente','alimentos',{bz:mine,price:10});
  assert.equal(purchase.ok,true);
  assert.equal(mine.recentCustomers[0].name,'Cliente');
  mine._servedToday=8;
  assert.equal(eco.executeNpcPurchase('Otro','alimentos',{bz:mine,price:10}).ok,false);
  mine.expansions.push('nueva_caja');
  assert.equal(eco.executeNpcPurchase('Otro','alimentos',{bz:mine,price:10}).ok,true);
});

test('un local del jugador cerrado requiere recapitalización para reabrir',()=>{
  const {S,eco}=setup();eco.ensure();
  const biz=eco.createBusinessRecord('mine','colmado','Mi Colmado','Jugador','barrio',true);
  S.bizEco.businesses[biz.id]=biz;biz.status='closed';biz.cash=-40;biz.consecutiveLossDays=5;
  S.m=100;
  assert.match(eco.reopenBusiness(biz.id),/cuesta/);
  assert.equal(biz.status,'closed');
  S.m=200;
  assert.match(eco.reopenBusiness(biz.id),/reabrió/);
  assert.equal(biz.status,'open');
  assert.equal(biz.cash,80);
  assert.equal(S.m,80);
});

test('contratar vincula una persona real y despedirla libera su puesto',()=>{
  const npc={n:'Vecina Elena',x:0,z:0,L:{m:50},settlement:{work:null}};
  const {S,eco}=setup([npc]);eco.ensure();
  const biz=eco.createBusinessRecord('mine','colmado','Mi Colmado','Jugador','barrio',true);
  biz.bId='mybiz';S.bizEco.businesses[biz.id]=biz;
  assert.match(eco.hireEmployee(biz.id,'cajero'),/Elige una persona real/);
  assert.match(eco.hireEmployee(biz.id,'cajero',npc.n),/Contrataste/);
  assert.equal(npc.settlement.work.businessId,biz.id);
  assert.equal(S.bizEco.labor[npc.n].status,'employed');
  assert.match(eco.fireEmployee(biz.id,npc.n),/salió de la plantilla/);
  assert.equal(npc.settlement.work,null);
  assert.equal(S.bizEco.labor[npc.n].status,'unemployed');
});

test('si la dueña atendía el local, su sucesión no la elige como heredera',()=>{
  const rosa={n:'Doña Rosa',x:0,z:0,L:{m:40}};
  const {S,eco}=setup([rosa]);eco.ensure();
  const biz=S.bizEco.businesses.wb_rosa;
  assert.equal(biz.employees[0].name,'Doña Rosa');
  eco.recordNpcDeath('Doña Rosa');
  assert.notEqual(biz.owner,'Doña Rosa');
  assert.equal(biz.employees.some(em=>em.name==='Doña Rosa'),false);
});

test('la compra de un NPC consume su dinero real y paga al comercio',()=>{
  const npc={n:'Vecino de prueba',x:0,z:0,L:{m:100,h:40}};
  const {S,eco}=setup([npc]);
  eco.ensure();
  Object.values(S.bizEco.businesses).forEach(b=>{if(b.id!=='wb_rosa')b.status='closed'});
  const rosa=S.bizEco.businesses.wb_rosa;
  const before=npc.L.m,cash=rosa.cash;
  S.d=2;eco.dailyTick();
  assert.ok(npc.L.m<before);
  assert.ok(rosa.stats.customersServed>0);
  assert.ok(rosa.cash>cash-100);
});

test('el salario paga deuda, reserva ahorro y deja efectivo para necesidades',()=>{
  const npc={n:'Trabajadora',x:0,z:0,L:{m:0,h:70}};
  const {S,eco}=setup([npc]);eco.ensure();
  const rec=eco.laborRecord(npc.n);
  rec.debt=30;
  S.bizEco.npcNeeds[npc.n]={alimentos:90,agua:80,bebidas:60};
  const first=eco.allocateNpcWage(npc.n,100,npc);
  assert.equal(first.debtPayment,30);
  assert.equal(first.saved,8);
  assert.equal(first.spendable,62);
  assert.equal(npc.L.m,62);
  assert.equal(rec.debt,0);
  S.bizEco.npcNeeds[npc.n].alimentos=20;
  S.bizEco.npcNeeds[npc.n].agua=20;
  const second=eco.allocateNpcWage(npc.n,100,npc);
  assert.equal(second.saved,20);
  assert.equal(rec.savings,28);
  assert.equal(npc.L.m,142);
});

test('una quiebra deja desempleados que buscan otra plaza al día siguiente',()=>{
  const {S,eco}=setup();eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  const employee=rosa.employees[0].name;
  rosa.cash=-200;rosa.consecutiveLossDays=3;
  S.d=2;eco.dailyTick();
  assert.equal(rosa.status,'closed');
  assert.equal(S.bizEco.labor[employee].status,'unemployed');
  S.d=3;eco.dailyTick();
  assert.equal(S.bizEco.labor[employee].status,'employed');
  assert.notEqual(S.bizEco.labor[employee].businessId,rosa.id);
});

test('un local sin historial rentable no reabre aunque haya capital disponible',()=>{
  const investor={n:'Vecina inversora',x:0,z:0,L:{m:500,h:70,thirst:70}};
  const {S,eco}=setup([investor]);eco.ensure();
  const biz=S.bizEco.businesses.wb_rosa;
  biz.status='closed';
  biz.closedD=1;
  S.d=21;
  assert.equal(eco.npcReopenClosedBusiness(),false);
  assert.equal(biz.status,'closed');
  assert.equal(investor.L.m,500);
  assert.match(S.bizEco.history[0],/historial_insuficiente/);
});

test('un NPC solo reabre con rentabilidad reciente y reserva después de conservar el déficit previo',()=>{
  const investor={n:'Vecina inversora',x:0,z:0,L:{m:500,h:70,thirst:70}};
  const {S,eco}=setup([investor]);eco.ensure();
  const biz=S.bizEco.businesses.wb_rosa;
  biz.status='closed';
  biz.closedD=1;
  biz.cash=320;
  biz.invStored=20;
  biz.dailyLedger=Array.from({length:7},(_,index)=>({
    day:7-index,netProfit:5,customers:2
  }));
  S.d=21;
  assert.equal(eco.npcReopenClosedBusiness(),true);
  assert.equal(biz.owner,investor.n);
  assert.equal(biz.status,'open');
  assert.equal(investor.L.m,250);
  assert.equal(biz.cash,570);
  assert.equal(S.bizEco.circulationLedger[0].reason,'inversion_reapertura');
});

test('el equipamiento y las ampliaciones muestran sus acciones junto al catálogo',()=>{
  const {S,context,eco}=setup();
  const views=[];
  context.esc=value=>String(value);
  context.show=(view,message,html)=>views.push({view,message,html});
  const biz=eco.createBusinessRecord('ui','colmado','Colmado de prueba','Jugador','barrio',true);
  S.bizEco.businesses[biz.id]=biz;
  const firstEquipment=runInContext('BIZ_CATALOG.colmado.reqEquip[0]',context);
  eco.openManagerDlg('equip',biz.id,firstEquipment);
  assert.match(views.at(-1).html,new RegExp(`data-biz-equip-item="${firstEquipment}"`));
  assert.match(views.at(-1).html,new RegExp(`data-biz-equip-buy="${firstEquipment}"`));
  eco.openManagerDlg('expand',biz.id,'ampliar_local');
  assert.match(views.at(-1).html,/data-biz-expansion-item="ampliar_local"/);
  assert.match(views.at(-1).html,/data-biz-expand="ampliar_local"/);
});

test('empleado enfermo falta y comerciante enfermo cierra sin sustituto',()=>{
  const employee={n:'Trabajadora enferma',x:0,z:0,L:{m:0,h:70,hp:25,ill:'fiebre'}};
  const owner={n:'Doña Rosa',x:0,z:0,L:{m:50,h:70,hp:25,ill:'fiebre'}};
  const {S,eco}=setup([employee,owner]);eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.employees[0].name=employee.n;
  S.d=2;eco.dailyTick();
  assert.equal(rosa.employees[0].absentToday,1);
  assert.equal(employee.L.careIntent,'clinic');
  assert.equal(rosa.tempClosedUntil,2);
  assert.equal(eco.canOperate(rosa).ok,false);
});

test('antecedentes impiden una plaza sensible pero permiten otro empleador',()=>{
  const {S,eco}=setup();eco.ensure();
  Object.values(S.bizEco.businesses).forEach(b=>{b.status='closed';b.employees=[]});
  const tech=S.bizEco.businesses.wb_tech,rosa=S.bizEco.businesses.wb_rosa;
  tech.status='open';rosa.status='open';
  S.bizEco.businesses={ [tech.id]:tech,[rosa.id]:rosa,wb_taller_sur:S.bizEco.businesses.wb_taller_sur };
  const rec=eco.laborRecord('Solicitante');rec.status='unemployed';rec.unemployedSince=1;
  S.crim={npcRecords:{Solicitante:{offenses:[{d:1}]}}};
  S.d=2;eco.placeUnemployed();
  assert.equal(rec.status,'employed');
  assert.equal(rec.businessId,rosa.id);
});

test('dos días sin energía estropean stock refrigerado',()=>{
  const {S,eco}=setup();eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.equipment.nevera_exh={id:'nevera_exh',durability:100};
  rosa.outageDays=1;
  const before=rosa.invExpired;
  S.d=2;eco.dailyTick();
  assert.ok(rosa.invExpired>before);
  assert.equal(rosa.dailyLedger[0].spoilage,rosa.invExpired-before);
  const firstDaySpoilage=rosa.dailyLedger[0].spoilage;
  const beforeNextDay=rosa.invExpired;
  S.d=3;eco.dailyTick();
  assert.equal(rosa.dailyLedger[0].spoilage,rosa.invExpired-beforeNextDay);
  assert.equal(rosa.dailyLedger[1].spoilage,firstDaySpoilage);
  assert.ok(S.bizEco.history.some(row=>row.includes('apagón')));
});

test('comprar un competidor cambia dueño y permite gestionar su local',()=>{
  const {S,eco}=setup();eco.ensure();
  const before=S.m;
  const result=eco.acquireBusiness('wb_rosa');
  assert.match(result,/Compraste/);
  assert.equal(S.bizEco.businesses.wb_rosa.owner,'Jugador');
  assert.ok(S.m<before);
});

test('dos negocios NPC pueden intercambiar inventario y dinero',()=>{
  const {S,eco}=setup();eco.ensure();
  const buyer=S.bizEco.businesses.wb_rosa,seller=S.bizEco.businesses.wb_nuevo;
  buyer.invStored=0;buyer.invDisplayed=0;
  seller.invStored=20;
  const oldCash=buyer.cash,oldStock=seller.invStored;
  eco.tradeBetweenBusinesses();
  assert.ok(buyer.invStored>0);
  assert.ok(buyer.cash<oldCash);
  assert.ok(seller.invStored<oldStock);
});

test('un trabajador con experiencia y ahorros puede fundar su propia empresa',()=>{
  const {S,eco}=setup();eco.ensure();
  const owner=S.bizEco.businesses.wb_taller;
  const worker=owner.employees[0];
  const rec=eco.laborRecord(worker.name);
  rec.status='employed';rec.businessId=owner.id;rec.experience=70;rec.savings=10000;
  S.d=30;
  eco.npcMobility();
  assert.equal(rec.status,'owner');
  const founded=Object.values(S.bizEco.businesses).find(b=>b.owner===worker.name&&b.type==='taller_mec');
  assert.ok(founded);
  assert.equal(rec.savings,0);
  assert.equal(founded.initialCapital,founded.cash);
  assert.ok(founded.cash>0&&founded.cash<10000);
  assert.ok(!owner.employees.some(em=>em.name===worker.name));
});

test('un accidente retrasa al empleado que cruza distritos y reduce su paga',()=>{
  const npc={n:'Empleado viajero',x:0,z:0,L:{m:0,h:100},settlement:{home:{district:'puerto'}}};
  const {S,eco}=setup([npc]);eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.employees[0].name=npc.n;
  S.vehWorld={accidents:[{active:true}]};
  S.d=2;eco.dailyTick();
  assert.equal(rosa.employees[0].lateToday,1);
  assert.ok(npc.L.m<rosa.employees[0].wage);
  assert.ok(S.bizEco.labor[npc.n].savings>0);
  assert.ok(S.bizEco.history.some(row=>row.includes('embotellamiento')));
});

test('agotar el agua de los comercios impide que un vecino calme su sed',()=>{
  const npc={n:'Vecina sedienta',x:0,z:0,L:{m:1000,h:100,thirst:10}};
  const {S,eco}=setup([npc]);eco.ensure();
  Object.values(S.bizEco.businesses).forEach(b=>b.waterStock=0);
  S.d=2;eco.dailyTick();
  assert.equal(eco.ensureNpcNeeds(npc).waterShortageDays,1);
  assert.equal(npc.L.thirst,10);
});

test('la economía avanza 100 días sin acciones del jugador y conserva estados finitos',()=>{
  const npc={n:'Residente persistente',x:0,z:0,L:{m:500,h:65,thirst:60}};
  const {S,eco}=setup([npc]);eco.ensure();
  for(let day=2;day<=101;day++){S.d=day;eco.dailyTick()}
  assert.equal(S.bizEco.lastDailyD,101);
  assert.ok(Object.values(S.bizEco.businesses).every(b=>Number.isFinite(b.cash)&&b.invStored>=0&&b.invDisplayed>=0));
  assert.ok(Object.values(S.bizEco.businesses).some(b=>b.status==='closed'));
  assert.ok(S.bizEco.history.length>0);
});

test('al fallecer Rosa, su colmado pasa a una heredera y deja de consumir',()=>{
  const rosaNpc={n:'Doña Rosa',vis:1,L:{m:200,h:80}};
  const {S,eco}=setup([rosaNpc]);eco.ensure();
  const business=S.bizEco.businesses.wb_rosa;
  assert.equal(eco.recordNpcDeath('Doña Rosa'),true);
  assert.equal(business.owner,'Municipio de Isla Cero');
  assert.equal(rosaNpc.vis,0);
  assert.equal(eco.allRealNpcs().length,0);
  assert.equal(eco.recordNpcDeath('Doña Rosa'),false);
});

test('prestigio mecánico genera oferta y Chino responde con aumento',()=>{
  const {S,eco}=setup();eco.ensure();
  S.job=1;S.shifts=12;S.d=20;S.st={};
  S.huella={trades:{mec:25}};S.edu={certs:{mec:1}};
  eco.updatePlayerCareer();
  assert.equal(S.bizEco.playerCareer.offer.bizId,'wb_taller_sur');
  assert.ok(S.st.chinoRaise>0);
  assert.match(eco.acceptPlayerOffer(),/Aceptaste/);
  assert.equal(S.st.jobEmployer,'wb_taller_sur');
});

test('un colmado más barato desvía clientes del competidor',()=>{
  const npcs=Array.from({length:8},(_,i)=>({n:`Comprador ${i}`,x:0,z:0,L:{m:1000,h:40,thirst:70}}));
  const {S,eco}=setup(npcs);eco.ensure();
  const mine=eco.createBusinessRecord('pb_test','colmado','Colmado económico','Jugador','barrio',true);
  mine.priceMult=.9;mine.invDisplayed=500;mine.displayCap=500;
  S.bizEco.businesses[mine.id]=mine;
  const rosa=S.bizEco.businesses.wb_rosa;
  S.d=2;eco.dailyTick();
  assert.ok(mine.stats.customersServed>rosa.stats.customersServed);
});

test('el NPC recuerda su comercio y cambia cuando otro ofrece mejor precio',()=>{
  const npc={n:'Compradora con memoria',x:0,z:0,L:{m:1000,h:55,thirst:70}};
  const {S,eco}=setup([npc]);eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa,nuevo=S.bizEco.businesses.wb_nuevo;
  rosa.priceMult=.96;
  S.d=2;eco.dailyTick();
  const needs=eco.ensureNpcNeeds(npc);
  assert.equal(needs.preferredBiz.alimentos,rosa.id);
  nuevo.priceMult=.65;
  const next=eco.chooseBusinessForNeed(npc.n,'alimentos','barrio',npc.L.m);
  assert.equal(next.bz.id,nuevo.id);
});

test('un estudiante se gradúa y busca la vacante mejor pagada',()=>{
  const student={n:'Estudiante Karla',x:0,z:0,L:{m:100,h:70,hp:100,thirst:70}};
  const {S,eco}=setup([student]);eco.ensure();
  for(let day=1;day<=30;day++){S.d=day;eco.npcEducationTick()}
  const study=S.bizEco.npcStudies[student.n],rec=eco.laborRecord(student.n);
  assert.equal(study.graduated,30);
  assert.equal(rec.qualified,1);
  assert.ok(rec.experience>=45);
  Object.values(S.bizEco.businesses).forEach(b=>{b.status='closed';b.employees=[]});
  const rosa=S.bizEco.businesses.wb_rosa,tech=S.bizEco.businesses.wb_tech;
  rosa.status='open';tech.status='open';rosa.cash=500;tech.cash=500;
  S.d=31;eco.placeUnemployed();
  assert.equal(rec.status,'employed');
  assert.equal(rec.businessId,tech.id);
});

test('el propietario operador no se paga dos veces y inicia abastecimiento por necesidad real',()=>{
  const owner={n:'Doña Rosa',x:0,z:0,L:{m:40,h:100,thirst:100}};
  const {S,eco}=setup([owner]);eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.cash=320;
  rosa.invStored=2;
  rosa.invDisplayed=2;
  rosa.pendingOrders=[];
  const proposalCount=S.bizEco.contracts.length;
  eco.dailyTick();
  assert.ok(S.bizEco.contracts.length>proposalCount);
  assert.ok(S.bizEco.contracts.some(contract=>contract.type==='abastecimiento'&&contract.from==='Doña Rosa'));
  const dayLedger=rosa.dailyLedger[0];
  assert.ok(!dayLedger||dayLedger.salaries>=0);
  assert.ok(!rosa.employees.some(em=>em.name==='Doña Rosa'&&em.absentToday));
});

test('abastecimiento autónomo propone, acepta, paga y cumple al recibir',()=>{
  const {S,eco,context}=setup([]);
  eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.cash=1000;
  rosa.invStored=2;
  rosa.invDisplayed=2;
  rosa.pendingOrders=[];
  context.PM=1;
  S.d=2;
  eco.dailyTick();
  const contract=S.bizEco.contracts.find(item=>item.type==='abastecimiento'
    &&item.from==='Doña Rosa');
  assert.ok(contract);
  assert.equal(contract.status,'aceptado');
  assert.ok(contract.terms.qty>0);
  assert.ok(rosa.pendingOrders.some(order=>order.qty===contract.terms.qty));
  const due=rosa.pendingOrders.find(order=>order.qty===contract.terms.qty)?.dueD;
  S.d=due||3;
  eco.dailyTick();
  assert.equal(contract.status,'cumplido');
  assert.ok(rosa.invStored+rosa.invDisplayed>=contract.terms.qty);
});

test('la auditoría registra ventas, costos, inventario y circulación sin inventar caja',()=>{
  const npc={n:'Comprador auditado',x:0,z:0,L:{m:1000,h:20,thirst:20}};
  const {S,eco}=setup([npc]);eco.ensure();
  S.d=2;eco.dailyTick();
  const audit=Object.values(S.bizEco.businesses).map(b=>eco.healthIndicators(b.id));
  assert.ok(audit.every(item=>item&&Number.isFinite(item.liquidity)));
  const rosa=S.bizEco.businesses.wb_rosa;
  assert.ok(Array.isArray(rosa.dailyLedger));
  assert.equal(rosa.dailyLedger[0].day,2);
  assert.ok(Number.isFinite(rosa.dailyLedger[0].netProfit));
  assert.ok(S.bizEco.circulationLedger.every(row=>row.amount>0&&row.from&&row.to));
});

test('las decisiones preventivas conservan recursos y los contratos tienen ciclo completo',()=>{
  const {S,eco}=setup();eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  const before=rosa.cash;
  rosa.pendingOrders.push({qty:12,dueD:5});
  const assessment=eco.preventClosure(rosa.id);
  assert.ok(assessment.alternatives.length>=10);
  assert.ok(assessment.executableAlternatives.includes('reducir_compras'));
  assert.ok(assessment.executableAlternatives.includes('modificar_precio'));
  assert.ok(assessment.negotiationRequired.includes('negociar_proveedor'));
  assert.ok(assessment.blockedAlternatives.includes('promocionar'));
  assert.ok(!assessment.executableAlternatives.includes('promocionar'));
  assert.equal(eco.executePreventiveAction(rosa.id,'reducir_compras').ok,true);
  assert.equal(rosa.pendingOrders[0].qty,12);
  assert.equal(rosa.autoOrderLimit,8);
  assert.equal(eco.executePreventiveAction(rosa.id,'opcion_falsa').ok,false);
  assert.equal(rosa.preventiveLog[0].action,'reducir_compras');
  assert.equal(rosa.preventiveLog[0].applied,1);
  assert.equal(eco.executePreventiveAction(rosa.id,'modificar_precio').ok,true);
  assert.equal(rosa.preventiveLog[0].action,'modificar_precio');
  assert.equal(rosa.preventiveLog[1].action,'reducir_compras');
  for(let i=0;i<4;i++)assert.equal(eco.executePreventiveAction(rosa.id,'modificar_precio').ok,true);
  const noOp=eco.executePreventiveAction(rosa.id,'modificar_precio');
  assert.equal(noOp.ok,false);
  assert.equal(rosa.preventiveLog[0].applied,0);
  assert.equal(rosa.basePriceMult,.75);
  assert.equal(rosa.cash,before);
  const proposal=eco.proposeContract('abastecimiento','Doña Rosa','Distribuidora Caribe Alimentos',{qty:12,expiresDay:8});
  assert.equal(proposal.ok,true);
  const id=proposal.contract.id;
  assert.equal(eco.counterOffer(id,'Distribuidora Caribe Alimentos',{qty:10}).ok,true);
  assert.equal(eco.acceptContract(id,'Doña Rosa').ok,true);
  assert.equal(eco.rejectContract(id,'Doña Rosa').ok,false);
  assert.equal(eco.breachContract(id,'pedido incompleto').ok,true);
  const completion=eco.proposeContract('servicios','Cliente','Taller',{workOrder:'repair_1'});
  assert.equal(eco.acceptContract(completion.contract.id,'Taller').ok,true);
  assert.equal(eco.fulfillContract(completion.contract.id,'Taller',{workOrder:'repair_1'}).ok,true);
  assert.equal(completion.contract.status,'cumplido');
  assert.equal(S.bizEco.contracts.find(contract=>contract.id===id).status,'incumplido');
});

test('el auditor identifica conexiones parciales y faltantes sin estados paralelos',()=>{
  const {S,eco,context}=setup();
  eco.ensure();
  const audit=eco.auditEconomicCycles('wb_taller');
  assert.equal(audit.ok,true);
  assert.ok(audit.stages.some(stage=>stage.stage==='origen_demanda'));
  assert.ok(audit.stages.some(stage=>stage.stage==='averias'));
  assert.ok(audit.stages.some(stage=>stage.stage==='repuestos'));
  assert.equal(S.bizEco.businesses.wb_taller.cycleAudit.stages.length,audit.stages.length);
});

test('la suspensión conserva caja e inventario hasta el último día incluido',()=>{
  const {S,eco}=setup();
  const shop=eco.ensure().businesses.wb_rosa;
  shop.tempClosedUntil=3;
  const cash=shop.cash,stock=shop.invDisplayed;
  for(S.d=1;S.d<=3;S.d++){
    eco.dailyTick();
    assert.equal(eco.canOperate(shop).ok,false);
    assert.equal(eco.executeNpcPurchase('Visitante','alimentos',{bz:shop,price:10}).ok,false);
    assert.equal(shop.invDisplayed,stock);
    assert.equal(shop.cash,cash);
  }
  assert.equal(eco.canOperate(shop).ok,true);
});

test('el ciclo diario descuenta una sola vez la reparación del vehículo',()=>{
  const npc={n:'Cliente taller',x:0,z:0,L:{m:100,h:100,thirst:100,hp:100}};
  const {eco,context}=setup([npc]);
  const shops=eco.ensure().businesses;
  for(const b of Object.values(shops))if(b.id!=='wb_taller')b.status='closed';
  const car={id:'auto',owner:npc.n,damages:['motor_recalentado'],components:{motor:30},workOrders:[]};
  context.VEH_WORLD={
    ensure:()=>({units:{auto:car},logistics:[]}),
    quoteRepair:()=>({ok:true,cost:35}),
    repairUnit:()=>({ok:true,cost:35})
  };
  eco.dailyTick();
  assert.equal(car.workOrders.length,1);
  assert.equal(npc.L.m,65);
});

test('una avería real genera diagnóstico, reparación pagada y cierre de la orden',()=>{
  const owner={n:'Chino, mecánico',x:0,z:0,L:{m:100,h:70}};
  const {S,eco,context}=setup([owner]);eco.ensure();
  const workshop=S.bizEco.businesses.wb_taller;
  workshop.status='open';
  workshop.owner='Maestro Tito';
  const testVehicle={
    id:'test_veh',owner:'Chino, mecánico',damages:['motor_recalentado'],
    components:{motor:30,transmision:90,frenos:90,neumaticos:90,suspension:90,bateria:90,electrico:90,radiador:90,carroceria:90},
    workOrders:[]
  };
  context.VEH_WORLD={
    ensure(){return{units:{test_veh:testVehicle}}},
    quoteRepair(){return{ok:true,cost:35}},
    repairUnit(id){
      const vehicle=context.VEH_WORLD.ensure().units[id];
      vehicle.components.motor=100;vehicle.damages=[];vehicle.history=[];
      return{ok:true,cost:35};
    }
  };
  const cashBefore=workshop.cash;
  const result=eco.executeNpcPurchase(owner.n,'auto_serv',{bz:workshop,price:35});
  assert.equal(result.ok,true);
  assert.equal(result.service,'repair');
  assert.equal(owner.L.m,65);
  assert.equal(workshop.cash,cashBefore+35);
  assert.equal(workshop.invStored+workshop.invDisplayed,23);
  assert.ok(context.VEH_WORLD.ensure().units.test_veh.workOrders.some(order=>order.status==='completada'));
  assert.equal(S.bizEco.contracts[0].status,'cumplido');
  assert.ok(workshop.cycleLedger.some(row=>row.stage==='orden_trabajo'));
  assert.ok(workshop.cycleLedger.some(row=>row.stage==='reparacion'));
  assert.ok(S.bizEco.circulationLedger.some(row=>row.kind==='servicio_real'&&row.amount===35));
});

test('una cotización que supera la liquidez rechaza la reparación antes de alterar vehículo o caja',()=>{
  const owner={n:'Dueño del auto',x:0,z:0,L:{m:10,h:70}};
  const {S,eco,context}=setup([owner]);eco.ensure();
  const workshop=S.bizEco.businesses.wb_taller;
  workshop.status='open';
  workshop.owner='Maestro Tito';
  const vehicle={
    id:'test_veh',owner:owner.n,damages:['motor_recalentado'],
    components:{motor:30,transmision:90,frenos:90,neumaticos:90,suspension:90,bateria:90,electrico:90,radiador:90,carroceria:90},
    workOrders:[]
  };
  let repairs=0;
  context.VEH_WORLD={
    ensure(){return{units:{test_veh:vehicle}}},
    quoteRepair(){return{ok:true,cost:35}},
    repairUnit(){repairs++;return{ok:true,cost:35}}
  };
  const before=workshop.cash;
  const result=eco.executeNpcPurchase(owner.n,'auto_serv',{bz:workshop,price:35});
  assert.equal(result.ok,false);
  assert.equal(result.reason,'sin_dinero_reparacion');
  assert.equal(repairs,0);
  assert.equal(vehicle.components.motor,30);
  assert.equal(workshop.cash,before);
});

test('un taller sin repuestos descarta la orden antes de reparar o cobrar',()=>{
  const owner={n:'Dueño del auto',x:0,z:0,L:{m:100,h:70}};
  const {S,eco,context}=setup([owner]);eco.ensure();
  const workshop=S.bizEco.businesses.wb_taller;
  workshop.status='open';
  workshop.owner='Maestro Tito';
  workshop.invStored=0;
  workshop.invDisplayed=0;
  const vehicle={
    id:'test_veh',owner:owner.n,damages:['motor_recalentado'],
    components:{motor:30,transmision:90,frenos:90,neumaticos:90,suspension:90,bateria:90,electrico:90,radiador:90,carroceria:90},
    workOrders:[]
  };
  let repairs=0;
  context.VEH_WORLD={
    ensure(){return{units:{test_veh:vehicle}}},
    quoteRepair(){return{ok:true,cost:35}},
    repairUnit(){repairs++;return{ok:true,cost:35}}
  };
  const result=eco.executeNpcPurchase(owner.n,'auto_serv',{bz:workshop,price:35});
  assert.equal(result.ok,false);
  assert.equal(result.reason,'sin_repuestos');
  assert.equal(repairs,0);
  assert.equal(vehicle.components.motor,30);
  assert.equal(owner.L.m,100);
});

test('sin avería real el propietario no solicita ni paga una reparación',()=>{
  const owner={n:'Dueño sin avería',x:0,z:0,L:{m:100,h:70}};
  const {S,eco,context}=setup([owner]);eco.ensure();
  const workshop=S.bizEco.businesses.wb_taller;
  workshop.status='open';
  workshop.owner='Maestro Tito';
  const vehicle={
    id:'test_veh',owner:owner.n,damages:[],
    components:{motor:100,transmision:100,frenos:100,neumaticos:100,suspension:100,bateria:100,electrico:100,radiador:100,carroceria:100},
    workOrders:[]
  };
  let repairs=0;
  context.VEH_WORLD={
    ensure(){return{units:{test_veh:vehicle}}},
    quoteRepair(){return{ok:true,cost:35}},
    repairUnit(){repairs++;return{ok:true,cost:35}}
  };
  const result=eco.executeNpcPurchase(owner.n,'auto_serv',{bz:workshop,price:35});
  assert.equal(result.ok,false);
  assert.equal(result.reason,'sin_averia_detectada');
  assert.equal(repairs,0);
  assert.equal(owner.L.m,100);
});

test('un proveedor con menor costo reduce el siguiente pedido sin cambiar transporte ni plazo',()=>{
  const {S,eco}=setup();eco.ensure();
  const rosa=S.bizEco.businesses.wb_rosa;
  rosa.cash=1000;
  const supplier=S.bizEco.suppliers.dist_alimentos;
  const before=eco.supplyConditions(rosa);
  supplier.unitCost-=1;
  const improved=eco.supplyConditions(rosa);
  assert.equal(improved.unitCost,before.unitCost-1);
  assert.equal(improved.transportFee,before.transportFee);
  assert.equal(improved.deliveryDays,before.deliveryDays);
  assert.match(eco.orderSupplies(rosa.id,5),/Pedido enviado/);
  const order=rosa.pendingOrders.at(-1);
  assert.equal(order.cost,5*improved.unitCost+improved.transportFee);
});

test('contratos, ledgers y ciclos sobreviven una serialización real del estado',()=>{
  const {S,eco}=setup();eco.ensure();
  eco.proposeContract('abastecimiento','Doña Rosa','Distribuidora Caribe Alimentos',{qty:9});
  eco.recordTransfer({kind:'test_persistencia',from:'Doña Rosa',to:'Proveedor',amount:9,reason:'prueba'});
  eco.recordCycleStage('wb_rosa','stock_bajo','connected',{source:'test'});
  eco.executePreventiveAction('wb_rosa','modificar_precio');
  const restored=JSON.parse(JSON.stringify(S));
  assert.equal(restored.bizEco.contracts.length,1);
  assert.equal(restored.bizEco.circulationLedger.length,1);
  assert.equal(restored.bizEco.businesses.wb_rosa.cycleLedger.length,1);
  assert.equal(restored.bizEco.businesses.wb_rosa.preventiveLog[0].action,'modificar_precio');
});

test('el depósito instalado conserva su capacidad y abastece la limpieza durante un corte',()=>{
  const {S,context,eco}=setup();
  const biz=eco.createBusinessRecord('local','colmado','Local','Jugador','barrio',true);
  S.bizEco.businesses.local=biz;
  const before=S.m;
  assert.match(eco.installEquipment('local','deposito_agua'),/Instalaste/);
  assert.equal(biz.waterStock,48);
  assert.equal(S.m,before-120);
  eco.installEquipment('local','deposito_agua');
  eco.refillWater('local');
  assert.equal(S.m,before-120);
  context.hasWater=()=>false;
  assert.equal(eco.cleanBusiness('local').ok,true);
  assert.equal(biz.waterStock,47);
  eco.refillWater('local');
  assert.equal(biz.waterStock,48);
  assert.equal(S.m,before-121);
  biz.waterStock=0;S.m=0;
  eco.refillWater('local');
  assert.equal(eco.cleanBusiness('local').ok,false);
  assert.equal(biz.waterStock,0);
});

test('lavadero de barrio opera con inversor y reserva de agua durante apagón',()=>{
  const sys=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
  const S={d:1,m:500,biz:{type:'lavadero',stock:10},edu:{courses:{}}};
  const ctx=createContext({S,save(){},msg(){},hasPower:()=>false,hasWater:()=>false,sectorOfBld:()=>0});
  runInContext(sys.slice(sys.indexOf('const BIZ_TYPES='),sys.indexOf('function bizDlg(')),ctx);
  assert.match(ctx.bizDailyTick(),/falta de luz/);
  ctx.upgradeNeighborhoodShop('inverter');
  ctx.upgradeNeighborhoodShop('inverter');
  assert.match(ctx.bizDailyTick(),/no tuvo agua/);
  ctx.upgradeNeighborhoodShop('tank');
  assert.equal(S.m,140);
  ctx.bizDailyTick();
  assert.equal(S.biz.water,11);
  assert.ok(S.biz.cash>0);
});

test('un local con vendedor conserva su catálogo y muestra el equipo comprado una sola vez',()=>{
  const {S,context,eco}=setup();
  const seller={k:'counter',seller:'Ana',o:()=>[['Comprar pan']]};
  const building={x:8,z:3,w:8,d:6,h:3,int:{id:'local',st:[seller]}};
  context.B=[building];context.ST=[seller];
  const biz=eco.createBusinessRecord('propio','colmado','Local','Jugador','barrio',true);
  biz.bId='local';S.bizEco.businesses.propio=biz;
  eco.installEquipment('propio','inversor_biz');
  eco.installEquipment('propio','deposito_agua');
  assert.equal(seller.o()[0][0],'Comprar pan');
  for(const id of ['inversor_biz','deposito_agua']){
    assert.equal(building.int.st.filter(obj=>obj.fixtureEqId===id).length,1);
    assert.equal(context.ST.filter(obj=>obj.fixtureEqId===id).length,1);
  }
});
