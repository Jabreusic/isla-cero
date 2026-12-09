import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const world=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const render=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');
const wash=world.slice(world.indexOf('function washHome('),world.indexOf('function sleepStreet('));

test('a successful home shower starts a short private visual state',()=>{
  const S={y:20,e:40,rent:0,d:1};const pl={};let water=true;
  const heater={on:1,broken:0};
  const context=createContext({S,pl,tm:5,upFloor:{id:'casa_bano'},hasWater:()=>water,adv:()=>{},buy:()=>'',OBJ3D:{ensure:()=>({instances:{seed_bano_cal:heater}}),checkPower:()=>true}});
  runInContext(wash,context);
  const result=runInContext("washHome('casa_barrio')",context);
  assert.match(result,/duchas/);
  assert.ok(pl.showeringUntil>5);
  assert.equal(S.y,100);
  assert.equal(S.e,52);
  heater.on=0;S.y=20;
  runInContext("washHome('casa_barrio')",context);
  assert.equal(S.y,85);
  assert.match(render,/a&&\!\(pl\.showeringUntil>tm\)/);
  water=false;pl.showeringUntil=0;
  runInContext("washHome('casa_barrio')",context);
  assert.equal(pl.showeringUntil,0);
});
