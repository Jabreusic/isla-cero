import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const setup = readFileSync(new URL('tests/districts-integration.test.mjs', root), 'utf8');
const createWorld = new Function('readFileSync', 'vm', 'root',
  setup.slice(setup.indexOf('function createFullWorldContext()'), setup.indexOf("test('el sistema procedural")) +
  ';return createFullWorldContext;')(readFileSync, vm, root);
const {ctx} = createWorld();
vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js', root), 'utf8'), ctx);

test('all 15 dynamic lots (LOT_01..LOT_15) are registered in WSD and visible in 3D buildings', () => {
  const missing = vm.runInContext(`(() => {
    const src = window.ISLA_PILOT_SOURCE;
    const pilotRefs = new Set(src.buildings().map(b => b.ref));
    return LOT_DEFS.filter(df => !pilotRefs.has(LOT_BLDS[df.id])).map(df => df.id);
  })()`, ctx);
  assert.deepEqual([...missing], []);
});

test('outdoor GLP tanks and garage_sign are rendered with valid 3D models (zero missing outdoor models)', () => {
  const report = vm.runInContext(`(() => {
    const outdoor = window.ISLA_PILOT_SOURCE.outdoorObjects();
    const glpTanks = outdoor.filter(o => o.key === 'furniture:glp_tank');
    const garageSigns = outdoor.filter(o => o.key === 'furniture:garage_sign');
    const missingModels = outdoor.filter(o => !o.key.startsWith('food:') && o.missingModel).map(o => o.key);
    return {
      glpTanks: glpTanks.length,
      garageSigns: garageSigns.length,
      missingModels
    };
  })()`, ctx);
  assert.equal(report.glpTanks, 2);
  assert.equal(report.garageSigns, 1);
  assert.deepEqual([...report.missingModels], []);
});

test('groundYForPosition keeps characters on top of fuel station and gas plant concrete pads', () => {
  const code = readFileSync(new URL('js/60-pilot-3d.mjs', root), 'utf8');
  const start = code.indexOf('function openAirPadHeightAt(');
  const end = code.indexOf('function updateCharacters(');
  assert.ok(start > 0 && end > start);

  const state = {
    flights: [],
    entries: [],
    houseExterior: null,
    roomGroundY: 0,
    land: { x1: 104 },
    openAirPads: [
      { x: 50, z: -14, w: 9.4, d: 5.8, c: 1, s: 0, topY: 3.18 }
    ]
  };
  const groundY = new Function('state', 'entryHeightAt', 'beachHeight', 'terrainHeightAt', `
    ${code.slice(start, end)}
    return groundYForPosition;
  `)(state, () => null, () => 0, () => 2.6);

  const frame = { insideRoom: false, upperFloor: false, interiorBuilding: null };
  assert.equal(groundY(frame, 50, -14), 3.18);
  assert.equal(groundY(frame, 47.6, -13.6), 3.18);
  assert.equal(groundY(frame, 60, -14), 2.6);
});
