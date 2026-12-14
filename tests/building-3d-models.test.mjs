import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 7, CZ0: 26, F: 420, SW: 800, hy: 120,
  ctx: { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {} },
  PJ(x, y, z) {
    const depth = scope.CZ0 - z;
    return depth > .6 ? [scope.SW / 2 + (x - scope.CX) * scope.F / depth, scope.hy + (scope.CH - y) * scope.F / depth] : null;
  },
  quad(...args) { drawn.push(args); },
  sh(color, amount) {
    const n = parseInt(color.slice(1), 16);
    return `rgb(${[16, 8, 0].map(shift => Math.min(255, Math.max(0, Math.round(((n >> shift) & 255) * amount)))).join(',')})`;
  }
};
vm.createContext(scope);
for (const file of ['js/36-model-editor-data.js', 'js/36-building-models.js', 'js/37-model-editor-runtime.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

const renderSrc = fs.readFileSync(path.join(root, 'js/07-render.js'), 'utf8');
const rStart = renderSrc.indexOf('function resolveBuildingModelKey(b){');
const rEnd = renderSrc.indexOf('function house(b,x,y,s,f,night){', rStart);
assert.ok(rStart > 0 && rEnd > rStart, 'resolveBuildingModelKey found');
vm.runInContext(renderSrc.slice(rStart, rEnd), scope);

test('los 10 modelos 3D de edificios, casas y locales se proyectan en cuatro orientaciones', () => {
  const keys = [
    ['barrio', 'roof-ridge'],
    ['barrio-shop', 'store-awning'],
    ['barrio-2f', 'balcony-slab'],
    ['home', 'porch-deck'],
    ['workshop', 'garage-bay'],
    ['ciudad', 'crown-neon'],
    ['civic', 'portico-top'],
    ['puerto', 'loading-bay'],
    ['playa', 'tropical-canopy'],
    ['bus-stop', 'shelter-roof']
  ];
  for (const [key, definingPart] of keys) {
    const model = scope.window.ISLA_MODEL_DATA.models[`building:${key}`];
    assert.ok(model, `falta building:${key}`);
    assert.ok(model.parts.some(p => p.id === definingPart), `${key}: falta pieza ${definingPart}`);
    assert.ok(model.colliders?.length > 0, `${key}: falta colisionador`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`building:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }, '#f4a261'), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});

test('resolveBuildingModelKey diferencia casas, colmados, talleres, torres, cívicos, puerto y playa', () => {
  const resolve = scope.window.resolveBuildingModelKey;
  assert.equal(resolve({ n: 'Colmado de Rosa', sty: 'barrio', w: 8, d: 6, h: 4, int: { id: 'rosa' } }), 'barrio-shop');
  assert.equal(resolve({ n: 'Tu Casa Propia', sty: 'barrio', w: 8, d: 6, h: 3.8, int: { id: 'casa_propia' } }), 'home');
  assert.equal(resolve({ n: 'Taller de Chino', sty: 'barrio', w: 10, d: 6, h: 4, int: { id: 'taller' } }), 'workshop');
  assert.equal(resolve({ n: 'Casa de cuartos', sty: 'barrio', w: 8, d: 6, h: 5.8, f2: 1, int: { id: 'cuarto' } }), 'barrio-2f');
  assert.equal(resolve({ n: 'Torre Consorcio Cero', sty: 'ciudad', w: 12, d: 8, h: 11, int: { id: 'consorcio' } }), 'ciudad');
  assert.equal(resolve({ n: 'Clínica Consorcio Cero', sty: 'ciudad', w: 10, d: 7, h: 6, int: { id: 'clinica' } }), 'civic');
  assert.equal(resolve({ n: 'Almacén Portuario', sty: 'puerto', w: 10, d: 7, h: 5 }), 'puerto');
  assert.equal(resolve({ n: 'Bar Playa Oasis', sty: 'playa', w: 9, d: 6, h: 4, int: { id: 'oasis' } }), 'playa');
  assert.equal(resolve({ n: 'Parada de bus', sty: 'barrio', w: 3, d: 1.5, h: 2.5 }), 'bus-stop');
  assert.equal(resolve({ n: '', sty: 'barrio', w: 7, d: 5, h: 3.4 }), 'barrio');
});
