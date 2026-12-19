import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const banking=source.slice(source.indexOf('const BANKS='),source.indexOf('function fuelBulk('));

test('ventanilla permite justificar un importe parcial con un negocio del gestor y respeta el límite compartido',()=>{
  const {S,context,op}=fixture();
  S.m=2500;S.idDoc=1;S.bizEco={businesses:{local:{owner:'Jugador',status:'open'}}};
  op('cero','open',0);
  let view;
  context.show=(o,m,html)=>view={o,html};
  context.bankDlg('cero',false);
  view.o.o().find(([l])=>l.includes('Justificar ingresos'))[1]();
  const available=context.depositAllowances().negocio;
  assert.ok(available>0&&available<S.m);
  const before=S.m;
  view.o.o().find(([l])=>l.includes('Ventas del negocio'))[1]();
  assert.equal(S.m,before-available);
  assert.equal(context.depositAllowances().negocio,0);
  assert.match(view.html,/Depositaste/);
  S.d++;
  assert.equal(context.depositAllowances().negocio,1000);
});

test('el teléfono permite consultar comprobantes pero solo se deposita en ventanilla',()=>{
  const {S,context,op}=fixture();
  S.m=400;S.idDoc=1;S.shifts=2;
  op('cero','open',0);
  let view;
  context.show=(o,m,html)=>view={o,html};
  context.bankIncomeDlg('cero',true);
  assert.equal(view.o.o().some(([l])=>l.includes('Depositar')),false);
  assert.match(view.html,/2 turnos pendientes/);
  context.bankIncomeDlg('cero',false);
  assert.ok(view.o.o().some(([l])=>l.includes('Salario')));
  op('cero','dep',150,null,'salario');
  assert.equal(context.depositAllowances().salario,150);
});
const physicalSource=readFileSync(new URL('../js/26-physical-life.js',import.meta.url),'utf8');
const systemsSource=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
function fixture(){
  const S={m:1000000,bank:0,banks:{cero:0,coop:0},cards:{cero:0,coop:0},txLog:[],d:1,idDoc:0,lic:0,job:0,shifts:0,biz:{type:''}};
  const context=createContext({S,syncBankTotal:()=>{S.bank=S.banks.cero+S.banks.coop},show:()=>{},toast:()=>{},esc:String});
  runInContext(banking,context);return {S,context,op:(...args)=>context.bankOp(...args)};
}

test('new accounts require identity and an in-person opening deposit',()=>{
  const {S,op}=fixture();
  assert.match(op('cero','dep',50),/abre una cuenta/);
  assert.match(op('cero','open',0),/cédula/);
  S.lic=1;
  assert.match(op('coop','open',0),/Abriste cuenta/);
  assert.equal(S.banks.coop,20);
  assert.match(op('cero','open',0),/cédula/);
  S.idDoc=1;
  assert.match(op('cero','open',0),/Abriste cuenta/);
  assert.equal(S.banks.cero,100);
});

test('large unexplained cash is rejected and teller withdrawal limits differ',()=>{
  const {S,op}=fixture();S.idDoc=1;S.job=1;
  op('cero','open',0);
  const cash=S.m;
  assert.match(op('cero','dep',1000000),/revisión de procedencia|declara la procedencia/);
  assert.equal(S.m,cash);
  assert.match(op('cero','dep',600,null,'salario'),/revisión de procedencia/);
  assert.match(op('cero','dep',120,null,'salario'),/Depositaste/);
  assert.match(op('cero','wdr',1001),/Límite/);
});

test('bank robbery cash cannot be deposited in small pieces or declared as salary',()=>{
  const {S,context,op}=fixture();S.idDoc=1;S.shifts=2;
  op('cero','open',0);
  S.m=300;
  runInContext("markIllicitCash(250,'Asalto al Banco de Cero')",context);
  const before=S.banks.cero;
  assert.match(op('cero','dep',100),/robo/);
  assert.match(op('cero','dep',250,null,'salario'),/robo/);
  assert.equal(S.banks.cero,before);
  assert.match(op('cero','dep',50),/Depositaste/);
  assert.match(op('cero','dep',50),/robo/);
});

test('deposit review considers daily volume and documented shifts',()=>{
  const {S,op}=fixture();S.idDoc=1;
  op('cero','open',0);
  assert.match(op('cero','dep',150),/Depositaste/);
  assert.match(op('cero','dep',100),/revisión de procedencia/);
  assert.match(op('cero','dep',300,null,'salario'),/turnos nuevos/);
  S.shifts=1;
  assert.match(op('cero','dep',100,null,'salario'),/Depositaste/);
  assert.match(op('cero','dep',100,null,'salario'),/turnos nuevos/);
});

test('municipal contribution is assessed on wealth and can be paid at city hall',()=>{
  const {S,context}=fixture();S.d=7;S.m=800;S.banks.cero=1200;
  runInContext('ceroRevenueDaily()',context);
  const due=S.fiscal.taxDue;
  assert.ok(due>0);
  runInContext('ceroRevenueDaily()',context);
  assert.equal(S.fiscal.taxDue,due);
  assert.match(runInContext('payMunicipalTax()',context),/Pagaste/);
  assert.equal(S.fiscal.taxDue,0);
  assert.equal(S.m+S.banks.cero,due?2000-due:2000);
});

test('ATM deposits use the same origin check as the bank teller',()=>{
  const {S,context,op}=fixture();S.idDoc=1;op('cero','open',0);S.cards.cero=1;
  S.m=180;runInContext("markIllicitCash(180,'Robo en ATM')",context);
  const start=physicalSource.indexOf('  atmOperation(atmId,op,amount,targetBank){');
  const end=physicalSource.indexOf('  // Interacción criminal abstracta',start);
  const atm={id:'atm_centro',bank:'cero',name:'ATM Centro',cashReserve:500,maxReserve:1000,history:[]};
  context.atm=atm;
  runInContext(`this.PHYS={getAtm(){return atm},${physicalSource.slice(start,end)}};`,context);
  const result=context.PHYS.atmOperation('atm_centro','depositar',50);
  assert.equal(result.ok,false);
  assert.match(result.msg,/robo/);
  assert.equal(S.m,180);
  assert.equal(atm.cashReserve,500);
});

test('a bank heist marks its actual cash loot before a teller can receive it',()=>{
  const {S,context,op}=fixture();S.idDoc=1;op('cero','open',0);
  S.m=0;S.e=80;S.st={};S.inv=['ganzua'];S.hon={};
  Object.assign(context,{adv(){},camActive(){return true},H(){},addCrime(){},
    addItem(){return 'sin espacio'},news(){},robberyWitnesses(){return []},DINFO:{ciudad:{n:'Distrito Central'}},
    distAt(){return 'ciudad'},pl:{x:0,z:0}});
  const start=systemsSource.indexOf('function robShop(');
  const end=systemsSource.indexOf('function hackTarget(',start);
  runInContext(systemsSource.slice(start,end),context);
  assert.match(runInContext("robShop('banco','Banco de Cero',200)",context),/Botín/);
  assert.ok(S.m>0);
  assert.equal(S.fiscal.illicitCash,S.m);
  assert.match(op('cero','dep',50),/robo/);
});

test('floating-point cash drift and clean decimal cash do not break account opening or deposits',()=>{
  const {S,op}=fixture();
  S.lic=1;
  S.m=30-1.35-1.35-1.35-5.95; // 19.999999999999996 in IEEE-754
  assert.match(op('coop','open',0),/Abriste cuenta/);
  assert.equal(S.banks.coop,20);
  assert.equal(S.m,0);
  S.m=28.5;
  assert.match(op('coop','dep',S.m),/Depositaste \$28\.5/);
  assert.equal(S.banks.coop,48.5);
  assert.equal(S.m,0);
});

test('spending stolen cash clears stale illicitCash so later clean earnings can open a bank account',()=>{
  const {S,context,op}=fixture();
  S.idDoc=1;
  S.m=150;
  runInContext("markIllicitCash(150,'Asalto menor')",context);
  assert.match(op('cero','open',0),/robo/);
  S.m=0;
  runInContext('cashSync()',context);
  assert.equal(S.fiscal.illicitCash,0);
  S.m=100;
  assert.match(op('cero','open',0),/Abriste cuenta/);
  assert.equal(S.banks.cero,100);
});

test('same-day deposits at one bank do not block opening an account at the other bank',()=>{
  const {S,op}=fixture();
  S.idDoc=1;
  S.m=400;
  assert.match(op('coop','open',0),/Abriste cuenta/);
  assert.match(op('coop','dep',150),/Depositaste/);
  assert.match(op('cero','open',0),/Abriste cuenta/);
  assert.equal(S.banks.cero,100);
});

test('bankDlg shows inline opening status and feedback notice on action',()=>{
  const {S,context}=fixture();
  let lastHtml='',lastObj=null;
  context.show=(o,_body,html)=>{lastObj=o;lastHtml=html};
  S.m=30;
  runInContext("bankDlg('coop')",context);
  assert.match(lastHtml,/Sin abrir/);
  assert.match(lastHtml,/depósito inicial \$20/);
  const openBtn=lastObj.o().find(([label])=>label.includes('Abrir cuenta'));
  assert.ok(openBtn);
  openBtn[1]();
  assert.match(lastHtml,/cédula o licencia/);
});

test('bankDlg visually separates clean cash, bank accounts, and illicit cash to launder',()=>{
  const {S,context,op}=fixture();
  let lastHtml='',lastObj=null;
  context.show=(o,_body,html)=>{lastObj=o;lastHtml=html};
  S.idDoc=1;
  S.m=220;
  assert.match(op('coop','open',0),/Abriste cuenta/);
  runInContext("markIllicitCash(120,'Robo callejero')",context);
  runInContext("bankDlg('coop')",context);
  assert.match(lastHtml,/Efectivo limpio: \$80/);
  assert.match(lastHtml,/En cuentas: \$20/);
  assert.match(lastHtml,/Ilícito por blanquear: \$120/);
  const cleanDepBtn=lastObj.o().find(([label])=>label.includes('Depositar efectivo limpio ($80)'));
  assert.ok(cleanDepBtn);
  cleanDepBtn[1]();
  assert.equal(S.banks.coop,100);
  assert.equal(S.m,120);
  assert.equal(S.fiscal.illicitCash,120);
});
