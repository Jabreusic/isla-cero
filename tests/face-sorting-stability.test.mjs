import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 2.8, CZ0: 12, F: 420, SW: 800, hy: 120,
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

test('bus y carro en ángulo dibujan ventanas, puertas y detalles por encima de la carrocería', () => {
  const bus = scope.window.ISLA_MODEL_DATA.models['vehicle:bus'];
  for (const cx of [-4, 4]) {
    scope.CX = cx;
    drawn.length = 0;
    assert.equal(scope.window.ISLA_MODEL_RENDER('vehicle:bus', { x: 0, z: 0 }, bus.bounds,
      { ax: 'z', dir: 1 }, '#d94d48', 1), true);
    const bodySideColor = scope.sh('#d94d48', .72);
    const bodyIdx = drawn.findIndex(f => f[4] === bodySideColor);
    const doorIdx = drawn.findIndex(f => f[4] === '#b9871f');
    const stripeIdx = drawn.findIndex(f => f[4] === '#39b9c9');
    const tint = bus.parts.find(p => p.id === 'window-1-0').faces.left;
    const glassIndices = drawn.map((f, i) => f[4] === tint ? i : -1).filter(i => i >= 0);
    const nearGlassAfterBody = glassIndices.filter(i => i > bodyIdx);
    assert.ok(bodyIdx >= 0, 'carrocería lateral visible');
    assert.ok(doorIdx > bodyIdx, `puerta del bus debe dibujarse después de carrocería (cx=${cx})`);
    assert.ok(stripeIdx > bodyIdx, `franja de ruta debe dibujarse después de carrocería (cx=${cx})`);
    assert.ok(nearGlassAfterBody.length >= 6, `las 5 ventanas laterales cercanas y el vidrio de puerta deben quedar sobre la carrocería (cx=${cx})`);
  }

  const car = scope.window.ISLA_MODEL_DATA.models['vehicle:car'];
  for (const cx of [-3.5, 3.5]) {
    scope.CX = cx;
    drawn.length = 0;
    assert.equal(scope.window.ISLA_MODEL_RENDER('vehicle:car', { x: 0, z: 0 }, car.bounds,
      { ax: 'z', dir: 1 }, '#2563eb', 1), true);
    const bodySideColor = scope.sh('#2563eb', .72);
    const bodyIdx = drawn.findIndex(f => f[4] === bodySideColor);
    const emitterColor = scope.sh('#2bbecf', 1);
    const emitterIndices = drawn.map((f, i) => f[4] === emitterColor ? i : -1).filter(i => i >= 0);
    const nearEmittersAfterBody = emitterIndices.filter(i => i > bodyIdx);
    assert.ok(bodyIdx >= 0);
    assert.ok(nearEmittersAfterBody.length >= 2,
      `los 2 emisores laterales cercanos del carro deben quedar sobre la carrocería (cx=${cx})`);
  }
});

test('el bus en primer plano oculta la cara superior del chasis (underbody) sellada contra la carrocería', () => {
  const bus = scope.window.ISLA_MODEL_DATA.models['vehicle:bus'];
  const origFaces = bus.parts[0].faces;
  const prevCZ0 = scope.CZ0, prevCH = scope.CH;
  try {
    bus.parts[0].faces = { ...origFaces, top: '#ff00ff' };
    scope.CH = 2.0;
    for (const cz of [4.5, 5.5, 6.5]) {
      scope.CZ0 = cz;
      for (const bx of [-3, 3]) {
        scope.CX = 0;
        drawn.length = 0;
        assert.equal(scope.window.ISLA_MODEL_RENDER('vehicle:bus', { x: bx, z: 0 }, bus.bounds,
          { ax: 'z', dir: 1 }, '#0284c7', 1), true);
        const underbodyTop = drawn.filter(f => f[4] === '#ff00ff');
        assert.equal(underbodyTop.length, 0, `la cara superior del underbody debe quedar oculta (cz=${cz}, bx=${bx})`);
      }
    }
  } finally {
    bus.parts[0].faces = origFaces;
    scope.CZ0 = prevCZ0;
    scope.CH = prevCH;
  }
});

test('muebles con pantallas, puertas y detalles frontales mantienen orden estable al mover la cámara', () => {
  const checks = [
    ['furniture:home-fridge', '#e0f2fe', '#94a3b8'],
    ['furniture:server', '#172230', '#475569'],
    ['furniture:commercial-stove', '#94a3b8', '#dc2626'],
    ['furniture:bar-counter', '#7c2d12', '#38bdf8']
  ];
  for (const [key, baseColor, detailColor] of checks) {
    const model = scope.window.ISLA_MODEL_DATA.models[key];
    for (const cx of [-2.5, -1, 0, 1, 2.5]) {
      scope.CX = cx;
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(key, { x: 0, z: 0 }, model.bounds,
        { ax: 'z', dir: 1 }, '#7c2d12', 1), true);
      const baseIdx = drawn.findIndex(f => f[4] === baseColor);
      const lastDetailIdx = drawn.map((f, i) => f[4] === detailColor ? i : -1).filter(i => i >= 0).pop();
      assert.ok(baseIdx >= 0 && lastDetailIdx !== undefined && lastDetailIdx > baseIdx,
        `${key} en cx=${cx}: detalle frontal debe dibujarse después del cuerpo base`);
    }
  }
});
