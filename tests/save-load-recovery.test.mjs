import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stateSrc = fs.readFileSync(path.join(root, 'js/01-state.js'), 'utf8');
const gfxSrc = fs.readFileSync(path.join(root, 'js/07c-gfx-config.js'), 'utf8');

function bootState(store) {
  const ctx = vm.createContext({
    Math, Number, String, Array, Object, JSON, Date, Set, Map, URLSearchParams,
    location: { search: '' },
    window: { addEventListener() {} },
    addEventListener() {},
    document: {
      documentElement: { setAttribute() {}, getAttribute() { return ''; } },
      body: { classList: { add() {}, remove() {}, toggle() {} } }
    },
    localStorage: {
      getItem: k => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: k => { store.delete(k); }
    },
    console
  });
  return vm.runInContext(stateSrc + '\n;({ S, save })', ctx);
}

test('Guardado y recuperación: save() persiste el estado principal y un nuevo arranque lo restaura íntegro', () => {
  const store = new Map();
  const s1 = bootState(store);

  s1.S.m = 1480;
  s1.S.d = 7;
  s1.S.t = 915;
  s1.S.h = 64;
  s1.S.e = 72;
  s1.S.hp = 88;
  s1.S.driveMode = 'rotary';
  s1.S.inv.push('paraguas', 'herramienta');
  s1.S.phone.personalRoute = { id: 'clinica', label: 'Clínica', x: 12, z: -24 };
  s1.save();

  assert.ok(store.has('islacero2'), 'save() debe escribir en localStorage[islacero2]');

  // Simular recarga limpia del juego
  const s2 = bootState(store);
  assert.equal(s2.S.m, 1480);
  assert.equal(s2.S.d, 7);
  assert.equal(s2.S.t, 915);
  assert.equal(s2.S.h, 64);
  assert.equal(s2.S.e, 72);
  assert.equal(s2.S.hp, 88);
  assert.equal(s2.S.driveMode, 'rotary');
  assert.ok(s2.S.inv.includes('paraguas'));
  assert.ok(s2.S.inv.includes('herramienta'));
  assert.equal(s2.S.phone.personalRoute.id, 'clinica');
});

test('Guardado y recuperación: un JSON corrupto en localStorage no bloquea el arranque', () => {
  const store = new Map([['islacero2', '{corrupto:::']]);
  assert.doesNotThrow(() => {
    const ctx = bootState(store);
    assert.ok(ctx.S && typeof ctx.S.m === 'number');
  });
});

test('Guardado y recuperación: ajustes gráficos 3D persisten independientemente de 07-render.js', () => {
  const store = new Map([['islacero_gfx', JSON.stringify({ quality: 'alta', fpsCap: 30, lowFx: false, crowd: 'normal' })]]);
  const ctx = vm.createContext({
    localStorage: { getItem: k => store.get(k) ?? null },
    window: {},
    document: {}
  });
  vm.runInContext(gfxSrc, ctx);
  const cfg = ctx.getGfxCfg();
  const prof = ctx.getPerfProfile(cfg);
  assert.equal(cfg.quality, 'alta');
  assert.equal(prof.fpsCap, 30);
  assert.equal(prof.maxDrawDist, 102);
});
