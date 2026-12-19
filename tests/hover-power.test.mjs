import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const source = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');
const hoverLogic = source.slice(source.indexOf('function vehicleHoverTarget('), source.indexOf('function drawM('));

test('el vehículo aterriza al apagarse o dañarse y despega al encenderse', () => {
  const car = { t: 'car', veh: 1, on: false };
  const S = { vs: { car: { eng: 80, tir: 70 } } };
  const context = createContext({ S, riding: null, tm: 0, window: {} });
  runInContext(hoverLogic, context);
  context.car = car;

  assert.equal(runInContext('vehicleHoverLevel(car)', context), 0);
  car.on = true;
  context.tm = .25;
  assert.equal(runInContext('vehicleHoverLevel(car)', context), .5);
  context.tm = .5;
  assert.equal(runInContext('vehicleHoverLevel(car)', context), 1);

  car.on = false;
  context.tm = .75;
  assert.equal(runInContext('vehicleHoverLevel(car)', context), .5);
  context.tm = 1;
  assert.equal(runInContext('vehicleHoverLevel(car)', context), 0);

  car.on = true;
  context.tm = 1.5;
  runInContext('vehicleHoverLevel(car)', context);
  assert.ok(car.hoverLift > 0);
  S.vs.car.tir = 0;
  context.tm = 1.75;
  runInContext('vehicleHoverLevel(car)', context);
  context.tm = 2;
  assert.equal(runInContext('vehicleHoverLevel(car)', context), 0);
});

test('el tráfico activo flota y los vehículos estacionados descansan', () => {
  const context = createContext({ S: { vs: {} }, riding: null, tm: 0, window: {} });
  runInContext(hoverLogic, context);
  context.driving = { t: 'bus', st: 'drive', v: 0 };
  context.parked = { t: 'bus', st: 'parked', v: 0 };
  assert.equal(runInContext('vehicleHoverTarget(driving)', context), true);
  assert.equal(runInContext('vehicleHoverTarget(parked)', context), false);
});

test('el vuelo oscila en reposo, responde a las curvas y se estabiliza al apagar',()=>{
  const car={t:'car',veh:1,on:true,x:3,z:4};
  const c=createContext({S:{vs:{}},riding:car,car,tm:0,vel:0,ang:0});
  runInContext(hoverLogic,c);
  const sample=()=>runInContext('({...vehicleHoverMotion(car)})',c);
  const first=sample();
  c.tm=.2;
  assert.notEqual(sample().bob,first.bob);
  c.tm=.3;c.vel=6;c.ang=.25;
  const turn=sample();
  assert.ok(turn.pitch<-.01&&turn.roll>.015);
  assert.deepEqual([car.x,car.z],[3,4]);
  car.on=false;
  c.tm=.55;sample();c.tm=.8;
  const parked=sample();
  assert.ok(parked.bob===0&&parked.pitch===0&&parked.roll===0);
});
