import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 5, CZ0: 24, F: 500, SW: 800, hy: 0,
  OL: '#000000', ctx: {
    save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}
  },
  PJ(x, y, z) { return z < 23 ? [400 + x * 500 / (24 - z), (5 - y) * 500 / (24 - z)] : null; },
  quad(...args) { drawn.push(args); },
  sh(color, amount) {
    const n = parseInt(color.slice(1), 16);
    return `rgb(${[16, 8, 0].map(shift => Math.round(((n >> shift) & 255) * amount)).join(',')})`;
  }
};
vm.createContext(scope);
for (const file of ['js/36-model-editor-data.js', 'js/36-vehicle-models.js', 'js/37-model-editor-runtime.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

test('los vehículos dibujan caras válidas en cuatro orientaciones', () => {
  for (const type of ['car', 'brisa', 'trueno', 'sierra', 'coral', 'lucero', 'truck', 'platanera', 'bus', 'moto', 'bici']) {
    const model = scope.window.ISLA_MODEL_DATA.models[`vehicle:${type}`];
    assert.ok(model.parts.length >= 8, type);
    assert.ok(model.hoverHeight >= .4, type);
    assert.ok(!model.parts.some(part => part.id.includes('wheel')), type);
    assert.ok(model.parts.some(part => part.id.includes('emitter')), type);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`vehicle:${type}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }, '#e63946'), true);
      assert.ok(drawn.length > 0, `${type} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});

test('el renderizador oculta las caras traseras y las inferiores', () => {
  const model = { bounds: { x: 2, y: 2, z: 2 }, parts: [{
    position: { x: 0, y: 1, z: 0 }, size: { x: 2, y: 2, z: 2 },
    faces: { front: '#111111', back: '#222222', left: '#333333',
      right: '#444444', top: '#555555', bottom: '#666666' }
  }] };
  scope.window.ISLA_MODEL_DATA.models['vehicle:visibility-test'] = model;
  drawn.length = 0;
  scope.window.ISLA_MODEL_RENDER('vehicle:visibility-test', { x: 0, z: 0 }, model.bounds, { ax: 'z', dir: 1 });
  const colors = drawn.map(face => face[4]);
  assert.ok(colors.includes('#111111'));
  assert.ok(colors.includes('#555555'));
  assert.ok(!colors.includes('#222222'));
  assert.ok(!colors.includes('#666666'));
});

test('el modelo apagado descansa en el suelo y apaga los emisores', () => {
  const model = scope.window.ISLA_MODEL_DATA.models['vehicle:car'];
  const render = lift => {
    drawn.length = 0;
    scope.window.ISLA_MODEL_RENDER('vehicle:car', { x: 0, z: 0 }, model.bounds,
      { ax: 'z', dir: 1 }, '#e63946', lift);
    return drawn.map(face => face.slice());
  };
  const airborne = render(1);
  const grounded = render(0);
  assert.equal(airborne.length, grounded.length);
  const lowest = faces => Math.max(...faces.flatMap(face => face.slice(0, 4).map(point => point[1])));
  assert.ok(lowest(grounded) > lowest(airborne));
  assert.notDeepEqual(grounded.map(face => face[4]), airborne.map(face => face[4]));
});
