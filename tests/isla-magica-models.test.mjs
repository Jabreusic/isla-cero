import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const ctx = new Proxy({}, { get(target, key) { return target[key] ?? (() => {}); } });
const scope = {
  window: {}, ctx, CX: 0, CH: 7, CZ0: 30, F: 400, SW: 800, hy: 120, tm: 1,
  PJ(x, y, z) { const depth = 30 - z; return depth > .6 ? [400 + x * 400 / depth, 120 + (7 - y) * 400 / depth] : null; },
  quad(...args) { drawn.push(args); },
  sh(color) { return color; }
};
vm.createContext(scope);
for (const file of [
  'js/36-model-editor-data.js', 'js/36-isla-magica-models.js',
  'js/37-model-editor-runtime.js', 'js/70-family-expansion.js'
]) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);

const kinds = ['entrance', 'wheel-support', 'carousel', 'coaster', 'train-track',
  'waterpark', 'cotton-stand', 'bounce-castle', 'bumper-arena', 'prize-booth',
  'theater', 'souvenir-shop', 'school'];

test('las estructuras de Isla Mágica proyectan volumen desde cuatro lados', () => {
  for (const kind of kinds) {
    const key = `building:magic-${kind}`;
    const model = scope.window.ISLA_MODEL_DATA.models[key];
    assert.ok(model?.parts.length >= 4, key);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(key, { x: 0, z: 0 }, model.bounds,
        { ax, dir }, '#a855f7'), true);
      assert.ok(drawn.length > 0, `${kind} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
    }
  }
});

test('la escena del parque usa los modelos 3D sin quitar las atracciones móviles', () => {
  const called = [];
  const render = scope.window.ISLA_MODEL_RENDER;
  scope.window.ISLA_MODEL_RENDER = (...args) => { called.push(args[0]); return render(...args); };
  const layers = [];
  scope.FAMILY_WORLD.drawWorldExtras(layers, (x, z) => [400 + x, 180 + z, 4], () => true, () => false);
  for (const [, draw] of layers) draw();
  for (const kind of kinds) assert.ok(called.includes(`building:magic-${kind}`), kind);
  assert.equal(Object.keys(scope.FAMILY_WORLD.ATTRACTIONS).length, 10);
  const outdoor = scope.FAMILY_WORLD.outdoorObjects();
  assert.equal(outdoor.length, kinds.length);
  assert.deepEqual(Array.from(outdoor, object => object.model).sort(), [...kinds].sort());
  assert.ok(outdoor.every(object => Number.isFinite(object.x)
    && Number.isFinite(object.z) && object.lightColor));
  assert.equal(outdoor.filter(object => object.motion).length, 11);
});
