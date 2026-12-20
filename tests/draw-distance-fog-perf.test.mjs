import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const renderSrc = fs.readFileSync(path.join(root, 'js/07c-gfx-config.js'), 'utf8') + '\n' + fs.readFileSync(path.join(root, 'js/07-render.js'), 'utf8');
const mainSrc = fs.readFileSync(path.join(root, 'js/08-main.js'), 'utf8');
const runtimeSrc = fs.readFileSync(path.join(root, 'js/37-model-editor-runtime.js'), 'utf8');

function extractFn(source, name) {
  const start = source.indexOf(`function ${name}(`);
  let depth = 0, inBrace = false;
  for (let i = start; i < source.length; i++) {
    if (source[i] === '{') { depth++; inBrace = true; }
    else if (source[i] === '}') { depth--; if (inBrace && depth === 0) return source.slice(start, i + 1); }
  }
  throw new Error(`Missing ${name}`);
}

test('getPerfProfile escala distancia de dibujado, LOD topológico y ventana anti-pop-in por calidad', () => {
  const ctx = vm.createContext({ localStorage: { getItem: () => null } });
  vm.runInContext(`${extractFn(renderSrc, 'getGfxCfg')}\n${extractFn(renderSrc, 'getPerfProfile')}`, ctx);

  const pUltraLow = ctx.getPerfProfile({ quality: 'ultrabaja', crowd: 'minima' });
  const pMedia = ctx.getPerfProfile({ quality: 'media' });
  const pAlta = ctx.getPerfProfile({ quality: 'alta' });
  const pUltra = ctx.getPerfProfile({ quality: 'ultra' });

  assert.ok(pUltraLow.maxDrawDist < pMedia.maxDrawDist);
  assert.ok(pMedia.maxDrawDist < pAlta.maxDrawDist);
  assert.ok(pAlta.maxDrawDist < pUltra.maxDrawDist);
  assert.equal(pAlta.maxDrawDist, 102);
  assert.equal(pUltra.maxDrawDist, 120);
  assert.ok(pUltraLow.modelTopoDist < pMedia.modelTopoDist && pMedia.modelTopoDist < pUltra.modelTopoDist);
  assert.ok(pMedia.popFadeSpan >= 14 && pUltra.popFadeSpan >= 20);
});

test('neblina multi-capa, degradado de horizonte de 5 paradas, anti-pop-in y culling frustum están activos', () => {
  assert.match(mainSrc, /fg\.addColorStop\(\.18,/);
  assert.match(mainSrc, /fg\.addColorStop\(\.72,/);
  assert.match(mainSrc, /_maxD\*\.76/);
  assert.match(mainSrc, /const popStart=Math\.max\(fogS,_maxD-_popSpan\)/);
  assert.match(mainSrc, /const popAl=1-tPop\*tPop\*\(3-2\*tPop\)/);
  assert.match(mainSrc, /const _frustumK=/);
});

test('el renderizador 3D cachea solidBoxes, descarta detrás de cámara, aplica culling lateral y LOD por distancia', () => {
  assert.match(runtimeSrc, /model\._solidBase/);
  assert.match(runtimeSrc, /if \(camDepth \+ maxHoriz <= \.65\) return true;/);
  assert.match(runtimeSrc, /if \(screenSpan > SW \* \.54\) return true;/);
  assert.match(runtimeSrc, /if \(n > 1 && camDepth <= topoDist\)/);
});
