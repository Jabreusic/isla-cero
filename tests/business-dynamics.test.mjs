import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/18-business-ecosystem.js',import.meta.url),'utf8');

function setup(npcs=[]){
  const S={d:1,m:10000,grid:{watCut:0,fairMode:0},biz:{type:''},bizEco:{inited:0,businesses:{},npcNeeds:{},suppliers:{},brands:{},vacantLots:[],history:[]}};
  const deterministicMath=Object.create(Math);deterministicMath.random=()=>.9;
  const context=createContext({S,NP:npcs,AM:[],PM:1,BLK:false,DINFO:{},Math:deterministicMath,save(){},msg(){},H(){},distAt(){return'barrio'},hasPower(){return false}});
  runInContext(source,context);
  return{S,eco:runInContext('BIZ_ECO',context)};
}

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
  assert.equal(business.owner,business.employees[0].name);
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
