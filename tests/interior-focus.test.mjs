import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');
const helper = source.match(/^function interiorFocusStrength\([^\n]+/m)?.[0];
assert.ok(helper, 'interiorFocusStrength debe estar disponible');
const focus = runInContext(`${helper}; interiorFocusStrength`, createContext({
  clamp: (value, min, max) => Math.max(min, Math.min(max, value))
}));

test('el enfoque exterior empieza después de cruzar cada puerta y sube gradualmente', () => {
  const building = { x: 0, z: 0, w: 8, d: 8, open: 1, int: {} };
  const positions = {
    north: [[0, 4.2], [0, 4], [0, 3.5], [0, 2]],
    south: [[0, -4.2], [0, -4], [0, -3.5], [0, -2]],
    east: [[4.2, 0], [4, 0], [3.5, 0], [2, 0]],
    west: [[-4.2, 0], [-4, 0], [-3.5, 0], [-2, 0]]
  };
  for (const [side, points] of Object.entries(positions)) {
    building.int.entrySide = side;
    const values = points.map(([x, z]) => focus(building, x, z));
    assert.equal(values[0], 0, `${side}: afuera`);
    assert.equal(values[1], 0, `${side}: umbral`);
    assert.ok(values[2] > 0 && values[2] < 1, `${side}: entrando`);
    assert.equal(values[3], 1, `${side}: adentro`);
  }
});
