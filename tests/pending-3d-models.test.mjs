import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 4, CZ0: 20, F: 360, SW: 640, hy: 0,
  ctx: { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {} },
  PJ(x, y, z) { return z < 19 ? [320 + x * 360 / (20 - z), (4 - y) * 360 / (20 - z)] : null; },
  quad(...args) { drawn.push(args); },
  sh(color, amount) {
    const n = parseInt(color.slice(1), 16);
    return `rgb(${[16, 8, 0].map(shift => Math.min(255, Math.max(0, Math.round(((n >> shift) & 255) * amount)))).join(',')})`;
  }
};
vm.createContext(scope);
for (const file of [
  'js/36-model-editor-data.js', 'js/36-vehicle-models.js',
  'js/36-detailed-object-models.js', 'js/36-phase1-object-models.js',
  'js/36-phase2-object-models.js', 'js/36-phase3-object-models.js',
  'js/36-phase4-object-models.js', 'js/36-phase5-object-models.js',
  'js/36-phase6-pending-object-models.js', 'js/36-phase7-variant-models.js',
  'js/36-interior-object-models.js', 'js/37-model-editor-runtime.js'
]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

const mainSrc = fs.readFileSync(path.join(root, 'js/08-main.js'), 'utf8');
const mapScope = {};
vm.runInNewContext(
  mainSrc.match(/const OBJ3D_MODEL_KIND=\{[\s\S]*?\};/)[0].replace('const ', 'this.') + '\n' +
  mainSrc.match(/const FURN_MODEL_ALIAS=\{[\s\S]*?\};/)[0].replace('const ', 'this.'),
  mapScope
);

test('los 21 diseños 3D pendientes se renderizan en cuatro orientaciones', () => {
  const pending = [
    ['domestic-freezer', 'lid-handle'],
    ['blender', 'glass-jar'],
    ['clothes-dryer', 'smoked-door'],
    ['water-heater', 'hot-pipe'],
    ['caribbean-radio', 'speaker-left'],
    ['water_jug', 'jug-water'],
    ['gas_cylinder', 'brass-valve'],
    ['cistern', 'hatch-lid'],
    ['water-pump', 'pressure-tank'],
    ['speaker', 'woofer-low'],
    ['slot', 'reel-window'],
    ['pump', 'meter-screen'],
    ['glp_pump', 'glp-readout'],
    ['glp_tank', 'orange-band'],
    ['plant', 'foliage-mid'],
    ['lamp', 'shade'],
    ['extinguisher', 'hose-horn'],
    ['cleaning_station', 'mop-pole'],
    ['alarm', 'siren-dome'],
    ['betta_tank', 'water-volume'],
    ['grille', 'bar-0']
  ];
  for (const [key, definingPart] of pending) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model, `falta modelo furniture:${key}`);
    assert.ok(model.parts.some(p => p.id === definingPart), `${key}: falta pieza ${definingPart}`);
    assert.ok(model.colliders?.length > 0, `${key}: falta colisionador`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }, '#dc2626'), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});

test('la tragamonedas muestra rodillos y controles y toma el color de cada local', () => {
  const model = scope.window.ISLA_MODEL_DATA.models['furniture:slot'];
  for (const id of ['reel-0', 'reel-1', 'reel-2', 'symbol-seven',
    'symbol-cherry', 'symbol-bar', 'play-button-0', 'coin-slot', 'coin-tray', 'lever-knob']) {
    assert.ok(model.parts.some(part => part.id === id), `falta ${id}`);
  }
  assert.equal(model.parts.find(part => part.id === 'upper-cabinet').faces.front, '@body');
  drawn.length = 0;
  assert.equal(scope.window.ISLA_MODEL_RENDER('furniture:slot', { x: 0, z: 0 },
    { x: .95, y: 1.65, z: .85 }, { ax: 'z', dir: 1 }, '#eab308'), true);
  assert.ok(drawn.some(face => face[4] === '#eab308'), 'el casino conserva su color dorado');
  assert.match(mainSrc, /else if\(it\.k==='slot'&&!modelDrawn\)/,
    'el dibujo plano anterior solo debe usarse cuando falte el modelo');
});

test('el 100% del catálogo OBJ3D resuelve a un modelo 3D propio', () => {
  const obj3dSrc = fs.readFileSync(path.join(root, 'js/31-objects-3d.js'), 'utf8');
  const entries = [...obj3dSrc.matchAll(/(\w+):\{id:'(\w+)',cat:'(\w+)',n:'([^']+)',k:'([^']+)'/g)];
  assert.ok(entries.length >= 50, 'catálogo OBJ3D cargado');
  for (const [, id, , , name, k] of entries) {
    const modelKey = mapScope.OBJ3D_MODEL_KIND[id] || mapScope.FURN_MODEL_ALIAS[k] || k;
    assert.ok(scope.window.ISLA_MODEL_DATA.models[`furniture:${modelKey}`],
      `${id} (${name}) no resuelve a modelo 3D (clave: ${modelKey})`);
  }
});

test('los alias de mobiliario de pisos y edificios resuelven a modelos 3D registrados', () => {
  for (const [k, target] of Object.entries(mapScope.FURN_MODEL_ALIAS)) {
    assert.ok(scope.window.ISLA_MODEL_DATA.models[`furniture:${target}`],
      `alias ${k} -> furniture:${target} no existe`);
  }
});

test('el 100% de los objetos de sobremesa (SURFACE_SYS) tienen modelo 3D y se renderizan elevados sobre mostradores', () => {
  const surfScope = { window: scope.window };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/64-surface-tables.js'), 'utf8'), surfScope);
  const catalog = surfScope.TABLETOP_OBJECTS;
  const map = surfScope.SURFACE_SYS.MODEL_MAP;
  for (const id of Object.keys(catalog)) {
    const key = map[id];
    assert.ok(key, `falta MODEL_MAP para objeto de sobremesa ${id}`);
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model, `falta modelo furniture:${key} para ${id}`);
    drawn.length = 0;
    assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, y: 1.0, z: 0 },
      { x: catalog[id].w, y: catalog[id].h, z: catalog[id].d }, { ax: 'z', dir: 1 }, catalog[id].c), true);
    assert.ok(drawn.length > 0, `${id} renderizado elevado`);
    assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
  }
});
