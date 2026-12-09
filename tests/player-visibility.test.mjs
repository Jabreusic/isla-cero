import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');
const helper = source.slice(source.indexOf('function playerViewBlocked('), source.indexOf('let playerOcclusionFade='));
const blocked = runInContext(`${helper}; playerViewBlocked`, createContext({ CH: 8 }));

test('marca al jugador solo si un obstáculo alto corta la vista de la cámara', () => {
  const building = { x: 0, z: 5, w: 6, d: 4, h: 6 };
  assert.equal(blocked(0, 10, 0, 0, [building]), true);
  assert.equal(blocked(8, 10, 8, 0, [building]), false);
  assert.equal(blocked(0, 10, 0, 0, [{ ...building, h: 1 }]), false);
});

test('la señal se apaga en un interior abierto y si la cámara está dentro', () => {
  const building = { x: 0, z: 5, w: 6, d: 4, h: 6, open: 1 };
  assert.equal(blocked(0, 10, 0, 5, [building]), false);
  assert.equal(blocked(0, 5, 0, 0, [{ ...building, open: 0 }]), false);
});
