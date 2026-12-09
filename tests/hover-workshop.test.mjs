import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const systems = readFileSync(new URL('../js/03-systems.js', import.meta.url), 'utf8');
const world = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const upgrade = systems.slice(systems.indexOf('function modVeh('), systems.indexOf('function vehModDlg('));
const service = world.slice(world.indexOf('function useOnVeh('), world.indexOf('function vehDlg('));
const workshop = world.slice(world.indexOf('function workshopServiceOptions('), world.indexOf('function useOnVeh('));

test('el núcleo reforzado se compra una vez y el kit recupera emisores', () => {
  const S = {
    m: 200, moto: 1, fuel: 60,
    vs: { moto: { eng: 85, tir: 32, oil: 70, hoverCore: 0, trunk: [] } }
  };
  const context = createContext({ S, VH: [], FK: () => 'fuel' });
  runInContext(`${upgrade}\n${service}`, context);

  const installed = runInContext("modVeh('moto','hoverCore',1,120)", context);
  assert.match(installed, /levitación reforzado/);
  assert.equal(S.m, 80);
  assert.equal(S.vs.moto.hoverCore, 1);
  assert.match(runInContext("modVeh('moto','hoverCore',1,120)", context), /Ya tiene/);
  assert.equal(S.m, 80);

  const inventory = ['parche']; // ID heredado para conservar partidas existentes.
  context.inventory = inventory;
  assert.match(runInContext("useOnVeh({t:'moto'},'parche',inventory)", context), /emisores/);
  assert.equal(S.vs.moto.tir, 82);
  assert.equal(inventory.length, 0);
});

test('los talleres ofrecen servicio para cada vehículo y reparan el elegido', () => {
  const S = {
    m: 100, moto: 1, car: 1, edu: { courses: { mec: false } },
    vs: { moto: { eng: 40, tir: 30, oil: 50 }, car: { eng: 60, tir: 70, oil: 80 } }
  };
  const context = createContext({ S, p: n => n, ownKey: () => 'car' });
  runInContext(workshop, context);
  const options = runInContext('workshopServiceOptions()', context);
  assert.equal(options.length, 6);
  assert.match(options[1][0], /emisores moto/);
  assert.match(options[4][0], /emisores carro/);
  assert.match(options[1][1](), /100%/);
  assert.equal(S.vs.moto.tir, 100);
  assert.equal(S.vs.car.tir, 70);
  assert.equal(S.m, 75);
});
