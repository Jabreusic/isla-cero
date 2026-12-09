import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const banking=source.slice(source.indexOf('const BANKS='),source.indexOf('function fuelBulk('));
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
  assert.match(op('cero','dep',600,null,'salario'),/Depositaste/);
  assert.match(op('cero','wdr',1001),/Límite/);
});
