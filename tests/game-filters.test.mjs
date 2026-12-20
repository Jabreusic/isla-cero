import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function loadGameFilters(env = {}) {
  const code = readFileSync(new URL('../js/77-game-filters.js', import.meta.url), 'utf8');
  const sandbox = {
    window: {},
    globalThis: {},
    ...env
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox);
  return sandbox.GAME_FILTERS;
}

test('auto mode resolves mojado, frio, calor, nocturno, and normal from climate state', () => {
  const filters = loadGameFilters();

  const wet = filters.resolveState({ mode: 'auto', temp: 25, rain: 0.85, storm: true, insideRoom: false, hasUmbrella: false });
  assert.equal(wet.key, 'mojado');
  assert.ok(wet.intensity >= 0.8);
  assert.notEqual(wet.canvasFilter, 'none');

  const wetWithUmbrella = filters.resolveState({ mode: 'auto', temp: 25, rain: 0.85, storm: true, insideRoom: false, hasUmbrella: true });
  assert.equal(wetWithUmbrella.key, 'mojado');
  assert.ok(wetWithUmbrella.intensity < wet.intensity);

  const coldAc = filters.resolveState({ mode: 'auto', temp: 21, comfort: 'normal', rain: 0, insideRoom: true });
  assert.equal(coldAc.key, 'frio');
  assert.ok(coldAc.intensity >= 0.5);

  const hot = filters.resolveState({ mode: 'auto', temp: 35, comfort: 'calor', rain: 0, insideRoom: false });
  assert.equal(hot.key, 'calor');
  assert.ok(hot.intensity >= 0.7);

  const night = filters.resolveState({ mode: 'auto', temp: 26, comfort: 'normal', rain: 0, hour: 22, insideRoom: false });
  assert.equal(night.key, 'nocturno');
  assert.ok(night.intensity >= 0.4);

  const normal = filters.resolveState({ mode: 'auto', temp: 28, comfort: 'normal', rain: 0, hour: 10, insideRoom: false });
  assert.equal(normal.key, 'normal');
  assert.equal(normal.intensity, 0);
  assert.equal(normal.canvasFilter, 'none');
});

test('manual presets and off/ultraLow performance guards work as expected', () => {
  const filters = loadGameFilters();

  for (const preset of ['calor', 'frio', 'mojado', 'caribe', 'nocturno']) {
    const state = filters.resolveState({ mode: preset, temp: 28, rain: 0, hour: 12 });
    assert.equal(state.key, preset);
    assert.equal(state.intensity, 1);
    assert.notEqual(state.canvasFilter, 'none');
  }

  const off = filters.resolveState({ mode: 'off', temp: 36, storm: true, rain: 1 });
  assert.equal(off.key, 'off');
  assert.equal(off.intensity, 0);
  assert.equal(off.canvasFilter, 'none');

  const ultraLowAuto = filters.resolveState({ mode: 'auto', temp: 36, storm: true, rain: 1, ultraLow: true });
  assert.equal(ultraLowAuto.key, 'normal');
  assert.equal(ultraLowAuto.canvasFilter, 'none');
  assert.equal(ultraLowAuto.overlayOpacity, 0);
});

test('sync updates overlay and both 2D and 3D canvases only when state changes', () => {
  let cssWrites = 0;
  const overlay = {
    dataset: {},
    style: {
      setProperty(k, v) {
        this[k] = v;
        cssWrites++;
      }
    }
  };
  const cv2d = { style: { filter: '' } };
  const cv3d = { style: { filter: '' } };

  const S = { env: { temp: 35, comfort: 'calor' }, ev: '', t: 13 * 60, inv: [] };
  const filters = loadGameFilters({
    S,
    RAIN: 0,
    BLK: false,
    inBld: null,
    upFloor: null,
    getGfxCfg: () => ({ visualFilter: 'auto', quality: 'media', lowFx: false }),
    getPerfProfile: () => ({ lowFx: false, ultraLow: false }),
    document: {
      body: {},
      getElementById: id => id === 'gameFilterOverlay' ? overlay : id === 'cv' ? cv2d : id === 'pilot3dCanvas' ? cv3d : null
    }
  });

  const first = filters.sync();
  assert.equal(first.key, 'calor');
  assert.equal(overlay.dataset.filter, 'calor');
  assert.ok(cv2d.style.filter.includes('sepia'));
  assert.equal(cv3d.style.filter, cv2d.style.filter);
  assert.equal(cssWrites, 1);

  // Calling sync again with identical climate performs zero DOM writes.
  filters.sync();
  assert.equal(cssWrites, 1);
});
