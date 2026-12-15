import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const source=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const repair=source.slice(source.indexOf('const CHINO_CAR_JOBS='),source.indexOf("bld(13,-10,10,6,4"));

function setup(st={}){
  const S={st,m:0,e:100,y:100};
  const events=[];
  const context=createContext({S,pl:{},anm:()=>{},adv:()=>{},addR:()=>events.push('rel'),H:()=>{},news:()=>events.push('news')});
  runInContext(repair,context);
  return {S,events,options:()=>runInContext('chinoCarOptions()',context)};
}

test('Chino repara seis sistemas en orden y entrega el carro una sola vez',()=>{
  const {S,events,options}=setup();
  const stages=['Diagnóstico','Motor','Frenos','Batería','Emisores','Carrocería'];
  for(let i=0;i<stages.length;i++){
    const actions=options();
    assert.match(actions[0][0],new RegExp(stages[i]));
    assert.match(actions[1][1](),new RegExp(stages[i]));
    actions[0][1]();
    assert.equal(S.m,(i+1)*24+(i===5?35:0));
  }
  assert.equal(S.st.chinoCarN,1);
  assert.equal(S.st.chinoCarStep,0);
  assert.deepEqual(events,['rel','news']);
  assert.match(options()[0][0],/Diagnóstico/);
});

test('respeta cansancio y migra progreso de reparaciones anteriores',()=>{
  const {S,options}=setup({chinoCarProg:50});
  assert.match(options()[0][0],/Batería/);
  S.e=15;
  assert.match(options()[0][1](),/cansado/);
  assert.equal(S.st.chinoCarStep,3);
  assert.equal(S.m,0);
});
