import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const itemsStart = source.indexOf('const ITEMS={');
const itemsEnd = source.indexOf('const invCap=', itemsStart);
const itemsSource = source.slice(itemsStart, itemsEnd);
const waterStart = source.indexOf('function ensureWaterState(){');
const waterEnd = source.indexOf('function plColor(){', waterStart);
const waterSource = source.slice(waterStart, waterEnd);
const defaultWaterStart = source.indexOf('function defaultWater(){');
const defaultWaterEnd = source.indexOf('const D0=', defaultWaterStart);
const defaultWaterSource = source.slice(defaultWaterStart, defaultWaterEnd);

test('water containers are reusable, rechargeable and track potable storage', () => {
  const S = { m: 100, inv: [], thirst: 40, h: 50, e: 50, ill: '', util: { tinaco: 0 } };
  const context = createContext({
    S,
    p: n => n,
    anm: () => {},
    pl: {},
    addItem: id => { S.inv.push(id); return ''; },
    Math
  });
  runInContext(`${itemsSource}\n${defaultWaterSource}\n${waterSource}`, context);

  assert.match(runInContext("buyWaterContainer('botellon_agua')", context), /18.9 L/);
  assert.equal(S.water.containers.botellon.level, 18.9);
  assert.equal(S.m, 82);

  runInContext("S.water.containers.botellon.level=2", context);
  assert.match(runInContext("refillWaterContainer('botellon_agua')", context), /Recargaste/);
  assert.equal(S.water.containers.botellon.level, 18.9);
  assert.equal(S.m, 77);

  runInContext("drinkWaterContainer('botellon_agua')", context);
  assert.ok(S.thirst > 40);
  assert.equal(S.ill, '');

  assert.match(runInContext("buyWaterContainer('cubeta_agua')", context), /no potable/);
  context.Math = Object.create(Math);
  context.Math.random = () => 0;
  runInContext("drinkWaterContainer('cubeta_agua')", context);
  assert.equal(S.ill, 'ameba');
});
