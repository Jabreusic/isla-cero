import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSource = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const huellaSource = readFileSync(new URL('../js/10-huella.js', import.meta.url), 'utf8');
const defaultStart = stateSource.indexOf('function defaultHuella(){');
const defaultEnd = stateSource.indexOf('function defaultEdu(){', defaultStart);
const defaultHuellaSource = stateSource.slice(defaultStart, defaultEnd);
const huellaStart = huellaSource.indexOf('const APT_INFO=');
const huellaEnd = huellaSource.indexOf('function appPerfil(', huellaStart);
const huellaSlice = huellaSource.slice(huellaStart, huellaEnd);

test('permanent and temporary character upgrades affect stamina, immunity and capacity', () => {
  const S = { d: 5, m: 500, e: 80, huella: null };
  const context = createContext({
    S,
    adv: () => {},
    toast: () => {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    R: () => 0,
    msg: () => {},
    addR: () => {},
    save: () => {}
  });
  runInContext(`${defaultHuellaSource}\n${huellaSlice}\nS.huella=defaultHuella();`, context);
  const base = runInContext('HUELLA.bonuses()', context);
  assert.equal(base.energyMax, 100);
  assert.equal(base.fatigue, 1);

  runInContext("HUELLA.buyUpgrade('cardio')", context);
  runInContext("HUELLA.buyUpgrade('inmunidad')", context);
  const upgraded = runInContext('HUELLA.bonuses()', context);
  assert.equal(upgraded.energyMax, 108);
  assert.ok(upgraded.fatigue < 1);
  assert.ok(upgraded.immunity < 1);

  runInContext("S.huella.boosts.energia=S.d+2;S.huella.boosts.inmunidad=S.d+3", context);
  const boosted = runInContext('HUELLA.bonuses()', context);
  assert.equal(boosted.energyMax, 128);
  assert.ok(boosted.immunity < upgraded.immunity);
});
