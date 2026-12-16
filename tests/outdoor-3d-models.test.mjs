import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 5, CZ0: 22, F: 400, SW: 800, hy: 120,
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
for (const file of ['js/36-model-editor-data.js', 'js/36-isla-magica-models.js',
  'js/36-outdoor-models.js', 'js/36-building-models.js', 'js/37-model-editor-runtime.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

test('los objetos exteriores y atracciones se proyectan en cuatro orientaciones', () => {
  const keys = [
    ['furniture:ubox', 'meter-glass'],
    ['sanitation:street-bin', 'bin-body'],
    ['prop:0', 'bag-main'],
    ['prop:1', 'tire-rim'],
    ['prop:2', 'crate-core'],
    ['prop:3', 'drum-body'],
    ['prop:4', 'backrest'],
    ['prop:5', 'seat'],
    ['prop:6', 'board'],
    ['prop:7', 'canopy-low'],
    ['prop:8', 'led-bar'],
    ['prop:9', 'surfboard'],
    ['prop:10', 'rim'],
    ['prop:11', 'shirt-0'],
    ['prop:12', 'crossbar'],
    ['prop:13', 'cone-stripe'],
    ['prop:14', 'crown'],
    ['landmark:watertower', 'tank-band'],
    ['landmark:hoop', 'rim'],
    ['landmark:cont', 'top-cont'],
    ['landmark:crane', 'boom'],
    ['landmark:fountain', 'hologram-core'],
    ['landmark:ship', 'hull'],
    ['landmark:yacht', 'cabin'],
    ['landmark:statue', 'led-ring-front'],
    ['landmark:busstop', 'glass-panel'],
    ['landmark:silo', 'silo-left'],
    ['landmark:lifeguard', 'hut'],
    ['landmark:stage', 'light-truss']
  ];
  for (const [key, definingPart] of keys) {
    const model = scope.window.ISLA_MODEL_DATA.models[key];
    assert.ok(model, `falta modelo ${key}`);
    assert.ok(model.parts.some(p => p.id === definingPart), `${key}: falta pieza ${definingPart}`);
    assert.ok(model.colliders?.length > 0, `${key}: falta colisionador`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(key, { x: 0, z: 0 }, model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
    for (const kind of ['entrance', 'wheel-support', 'carousel', 'coaster', 'train-track',
      'waterpark', 'cotton-stand', 'bounce-castle', 'bumper-arena', 'prize-booth',
      'theater', 'souvenir-shop', 'school']) {
      const model = scope.window.ISLA_MODEL_DATA.models[`building:magic-${kind}`];
      assert.ok(model, `falta modelo de Isla Mágica: ${kind}`);
      assert.ok(model.parts.length > 0, `${kind} no tiene geometría`);
    }
  }
  for (const type of ['fountain', 'ship', 'yacht', 'statue', 'busstop', 'silo', 'lifeguard', 'stage'])
    assert.equal(scope.window.ISLA_MODEL_DATA.models[`landmark:${type}`].pilotOnly,true,
      `${type} debe conservar su renderizador 2D original`);
});

test('carrito y plancha callejera proyectan geometrías distintas sin muros de local', () => {
  for(const [key,feature] of [['building:street-food-cart','wheel-0'],['building:street-food-grill','griddle-top']]){
    const model=scope.window.ISLA_MODEL_DATA.models[key];
    assert.ok(model);
    assert.ok(model.parts.some(part=>part.id===feature));
    assert.equal(model.parts.some(part=>part.id==='walls'),false);
    drawn.length=0;
    assert.equal(scope.window.ISLA_MODEL_RENDER(key,{x:0,z:0},model.bounds,{ax:'z',dir:1},'#f97316'),true);
    assert.ok(drawn.length>0);
    assert.ok(drawn.every(face=>face.slice(0,4).every(point=>point.every(Number.isFinite))));
  }
});
