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
  const biz=S.bizEco.businesses.local_panaderia;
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
  assert.equal(context.ST.length,1);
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

test('un NPC solvente recupera un local cerrado con su propio capital',()=>{
  const investor={n:'Vecina inversora',x:0,z:0,L:{m:500,h:70,thirst:70}};
  const {S,eco}=setup([investor]);eco.ensure();
  Object.values(S.bizEco.businesses).forEach(b=>b.status='closed');
  S.d=21;
  assert.equal(eco.npcReopenClosedBusiness(),true);
  const reopened=Object.values(S.bizEco.businesses).find(b=>b.owner===investor.n&&b.status==='open');
  assert.ok(reopened);
  assert.equal(investor.L.m,250);
  assert.equal(reopened.cash,250);
  assert.equal(reopened.employees.length,0);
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
  assert.ok(Object.values(S.bizEco.businesses).some(b=>b.owner===worker.name&&b.type==='taller_mec'));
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
