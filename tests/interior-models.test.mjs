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
    return `rgb(${[16, 8, 0].map(shift => Math.round(((n >> shift) & 255) * amount)).join(',')})`;
  }
};
vm.createContext(scope);
for (const file of ['js/36-model-editor-data.js', 'js/36-interior-object-models.js', 'js/37-model-editor-runtime.js'])
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);

test('los muebles y equipos nuevos se proyectan desde cuatro orientaciones', () => {
  const kinds = ['desk', 'counter', 'bench', 'nightstand', 'chest', 'shelf', 'server',
    'tv', 'ac_unit', 'fan', 'ceiling-fan', 'wall-fan', 'security-camera',
    'smoke-detector', 'security-lock', 'vitrina', 'vault', 'air-fryer', 'toaster',
    'extractor-hood', 'steam-iron', 'water-purifier', 'vacuum-cleaner',
    'kitchen-sink', 'ceiling-light', 'bluetooth-speaker', 'hi-fi-system',
    'kids-bed', 'drawing-table', 'toy-shelf', 'rainbow-rug', 'play-tent',
    'moon-lamp', 'lidded-bin', 'bathroom-mirror-cabinet', 'warehouse-pallet',
    'tires', 'hover_parts'];
  for (const kind of kinds) {
    const key = `furniture:${kind}`;
    const model = scope.window.ISLA_MODEL_DATA.models[key];
    assert.ok(model?.parts.length >= 4, key);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(key, { x: 0, z: 0 }, model.bounds,
        { ax, dir }, '#c68642'), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});
