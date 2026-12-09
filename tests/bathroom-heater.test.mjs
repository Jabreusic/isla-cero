import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const floors=readFileSync(new URL('../js/04-floors.js',import.meta.url),'utf8');
const objects=readFileSync(new URL('../js/31-objects-3d.js',import.meta.url),'utf8');

test('the secondary bathroom heater is seeded and usable',()=>{
  const context=createContext({S:{d:1,m:200,obj3d:{instances:{},roomTemp:{},nextSeq:1}},B:[],ST:[],CO:[],
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),homePower:()=>true,hasWater:()=>true});
  runInContext(floors.slice(0,floors.indexOf('function enterFloor(')),context);
  runInContext(objects,context);
  const result=runInContext("OBJ3D.interact('seed_bano_cal','use')",context);
  assert.equal(result.ok,true,result.msg);
  assert.equal(result.on,0);
  delete context.S.obj3d.instances.seed_bano_cal;
  const recovered=runInContext("OBJ3D.interact('seed_bano_cal','use')",context);
  assert.equal(recovered.ok,true,recovered.msg);
  assert.equal(recovered.on,0);
});
