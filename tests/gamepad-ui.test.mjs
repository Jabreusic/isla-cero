import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../js/54-gamepad-ui.js',import.meta.url),'utf8');
const context=vm.createContext({});
vm.runInContext(source.slice(0,source.indexOf('const GAMEPAD_UI=')),context);
const next=context.gamepadNextIndex;
const tile=(left,top)=>({getBoundingClientRect:()=>({left,top,width:100,height:60})});

test('la cruceta recorre una cuadrícula de productos por posición',()=>{
  const items=[tile(0,0),tile(120,0),tile(0,80),tile(120,80)];
  assert.equal(next(items,0,1,0),1);
  assert.equal(next(items,0,0,1),2);
  assert.equal(next(items,3,-1,0),2);
  assert.equal(next(items,3,0,-1),1);
});

test('no salta a una opción fuera de la dirección indicada',()=>{
  const items=[tile(0,0),tile(120,0),tile(0,80)];
  assert.equal(next(items,0,-1,0),-1);
  assert.equal(next(items,0,0,-1),-1);
});
