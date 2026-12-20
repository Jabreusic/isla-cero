import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const renderSource = readFileSync(new URL('../js/07c-gfx-config.js', import.meta.url), 'utf8') + '\n' + readFileSync(new URL('../js/07-render.js', import.meta.url), 'utf8');

function extractFn(source, name) {
  const start = source.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `Expected function ${name} in source`);
  let depth = 0;
  let inBrace = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (ch === '{') {
      depth++;
      inBrace = true;
    } else if (ch === '}') {
      depth--;
      if (inBrace && depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Could not extract function ${name}`);
}

function createPerfHarness(initialCfg = null) {
  const store = new Map();
  if (initialCfg) store.set('islacero_gfx', JSON.stringify(initialCfg));
  const ctx = createContext({
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v))
    }
  });
  const snippet = `${extractFn(renderSource, 'getGfxCfg')}\n${extractFn(renderSource, 'getPerfProfile')}`;
  runInContext(snippet, ctx);
  return { store, getGfxCfg: ctx.getGfxCfg, getPerfProfile: ctx.getPerfProfile };
}

test('getPerfProfile returns aggressive low-spec mobile optimization values for ultrabaja', () => {
  const { getPerfProfile } = createPerfHarness({
    quality: 'ultrabaja',
    display: 'movil',
    fpsCap: 24,
    lowFx: true,
    crowd: 'minima'
  });

  const p = getPerfProfile();
  assert.equal(p.ultraLow, true);
  assert.equal(p.low, true);
  assert.equal(p.lowFx, true);
  assert.equal(p.fpsCap, 24);
  assert.ok(p.frameMs > 41 && p.frameMs < 42);
  assert.equal(p.groundStepX, 2);
  assert.equal(p.groundStepY, 2);
  assert.equal(p.maxGroundDist, 48);
  assert.equal(p.maxDrawDist, 46);
  assert.equal(p.npcDrawDist, 28);
  assert.equal(p.trfDrawDist, 36);
  assert.equal(p.propDrawDist, 26);
  assert.equal(p.simSkip, 2);
  assert.equal(p.hudInterval, 220);
});

test('getPerfProfile keeps full draw distance and 60fps auto for media quality', () => {
  const { getPerfProfile } = createPerfHarness({ quality: 'media' });
  const p = getPerfProfile();
  assert.equal(p.ultraLow, false);
  assert.equal(p.low, false);
  assert.equal(p.lowFx, false);
  assert.equal(p.fpsCap, 0);
  assert.equal(p.frameMs, 0);
  assert.equal(p.groundStepX, 1);
  assert.equal(p.groundStepY, 1);
  assert.equal(p.maxDrawDist, 82);
  assert.equal(p.simSkip, 1);
  assert.equal(p.hudInterval, 90);
});

test('getPerfProfile enables 2x2 ground stepping when baja + lowFx are combined', () => {
  const { getPerfProfile } = createPerfHarness({ quality: 'baja', lowFx: true, crowd: 'reducida', fpsCap: 30 });
  const p = getPerfProfile();
  assert.equal(p.low, true);
  assert.equal(p.ultraLow, false);
  assert.equal(p.groundStepX, 2);
  assert.equal(p.groundStepY, 2);
  assert.equal(p.fpsCap, 30);
  assert.equal(p.npcDrawDist, 42);
  assert.equal(p.hudInterval, 160);
});

test('07-render.js startup rs() executes without TDZ ReferenceError on _groundDirty', () => {
  const make2dCtx = () => ({
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    translate: () => {},
    rotate: () => {},
    scale: () => {},
    closePath: () => {},
    fillRect: () => {},
    strokeRect: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    arc: () => {},
    ellipse: () => {},
    bezierCurveTo: () => {},
    fill: () => {},
    stroke: () => {},
    save: () => {},
    restore: () => {},
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    putImageData: () => {},
    createPattern: () => ({})
  });
  const makeCanvas = () => ({ width: 320, height: 240, getContext: () => make2dCtx() });
  const bootEnd = renderSource.indexOf('const lerpc=');
  assert.notEqual(bootEnd, -1);
  const bootSlice = renderSource.slice(0, bootEnd);
  const ctx = createContext({
    $: () => makeCanvas(),
    B: [],
    ICS: [],
    PK: [],
    ALY: [],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    innerWidth: 360,
    innerHeight: 640,
    addEventListener: () => {},
    localStorage: { getItem: () => JSON.stringify({ quality: 'ultrabaja', display: 'movil', fpsCap: 24, lowFx: true, crowd: 'minima' }) },
    document: {
      createElement: () => makeCanvas(),
      body: { classList: { toggle: () => {} } }
    },
    window: { matchMedia: () => ({ matches: true }) }
  });
  assert.doesNotThrow(() => runInContext(bootSlice, ctx));
  assert.equal(ctx._groundDirty, true);
});
