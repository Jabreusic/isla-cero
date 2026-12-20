import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('Fase 2 P1 GPS compartido: NAV_HUD.getSharedGpsState reutiliza un único cálculo para HUD, minimapa y 3D', () => {
  const navSrc = read('js/68-nav-hud.js');
  const ctx = vm.createContext({
    Math, Number, String, Array, Object, Date,
    window: {},
    S: { phone: { personalRoute: { id: 'p1', label: 'Colmado', x: 40, z: 30 } }, ch: 0 },
    pl: { x: 0, z: 0 },
    upFloor: null,
    inBld: null,
    riding: null,
    B: [],
    NP: []
  });
  vm.runInContext(navSrc, ctx);
  const nav = ctx.NAV_HUD;

  const t1 = nav.getSharedGpsState({ noAutoClear: true, now: 1000 });
  const t2 = nav.getSharedGpsState({ noAutoClear: true, now: 1030 });
  const t3 = nav.getSharedGpsState({ noAutoClear: true, now: 1070 });
  assert.ok(t1 && t1.label === 'Colmado');
  assert.strictEqual(t1, t2, 'minimapa debe reutilizar la misma referencia GPS sin recalcular');
  assert.strictEqual(t2, t3, 'balizas 3D deben reutilizar la misma referencia GPS sin recalcular');
  assert.equal(nav.getSharedGpsStats().computations, 1);

  // Al cambiar el destino se invalida la caché
  nav.setPersonalRoute({ id: 'p2', label: 'Clínica', x: -20, z: 15 }, { silent: true });
  const t4 = nav.getSharedGpsState({ noAutoClear: true, now: 1080 });
  assert.equal(t4.label, 'Clínica');
  assert.equal(nav.getSharedGpsStats().computations, 2);

  // Verificar que los 3 consumidores usan getSharedGpsState
  assert.match(read('js/83-hud-minimap.js'), /NAV_HUD\.getSharedGpsState/);
  assert.match(read('js/60-pilot-3d.mjs'), /navHud\.getSharedGpsState/);
  assert.match(read('js/08-main.js'), /NAV_HUD\.getSharedGpsState/);
});

test('Fase 2 P1 Índice espacial: HUD_MINIMAP.queryNearbyEntities consulta solo celdas cercanas', () => {
  const miniSrc = read('js/83-hud-minimap.js');
  const ctx = vm.createContext({
    Math, Number, String, Array, Object, Map, Date,
    window: {}
  });
  vm.runInContext(miniSrc, ctx);

  const entities = {
    nearA: { id: 'nearA', x: 5, z: 5, bounds: { x0: 2, x1: 8, z0: 2, z1: 8 } },
    nearB: { id: 'nearB', x: -12, z: 10, bounds: { x0: -15, x1: -9, z0: 7, z1: 13 } },
    farC:  { id: 'farC', x: 180, z: -170, bounds: { x0: 175, x1: 185, z0: -175, z1: -165 } },
    farD:  { id: 'farD', x: -140, z: 130, bounds: { x0: -145, x1: -135, z0: 125, z1: 135 } }
  };

  const nearby = ctx.HUD_MINIMAP.queryNearbyEntities(0, 0, 25, entities);
  const ids = Array.from(nearby, e => e.id).sort();
  assert.deepEqual(ids, ['nearA', 'nearB']);
});

test('Fase 2 P1/P2: throttle de elementos alejados en 3D y carga bajo demanda de módulos de diagnóstico', () => {
  const pilot = read('js/60-pilot-3d.mjs');
  const html = read('index.html');

  // Throttle de fauna, props ambientales y globos de diálogo en 60-pilot-3d.mjs
  assert.match(pilot, /const animalStepMs=animalDist>38\?240:animalDist>22\?120:0/);
  assert.match(pilot, /state\.lastAmbientPropSync/);
  assert.match(pilot, /state\.lastSpeechSync/);

  // Inspector espacial importado dinámicamente solo en dev (footprint separado en 60-pilot-footprint.mjs)
  assert.doesNotMatch(pilot, /^import\s+\{[^}]*installSpatialInspector[^}]*\}\s+from/m);
  assert.match(pilot, /import\('\.\/60-pilot-spatial-inspector\.mjs\?v=15'\)/);
  assert.match(pilot, /from '\.\/60-pilot-footprint\.mjs\?v=1'/);

  // Labs de combate y vida cotidiana cargados bajo ?dev=1 en vez de tags <script> incondicionales
  assert.doesNotMatch(html, /<script\s+src="js\/25b-street-fight-lab\.js/);
  assert.doesNotMatch(html, /<script\s+src="js\/79-daily-life-lab\.js/);
  assert.match(html, /'js\/25b-street-fight-lab\.js\?v=1','js\/79-daily-life-lab\.js\?v=1'/);
});

test('Fase 2 Desacoplamiento: física de vehículos e infracciones separadas en js/07b-vehicle-physics.js', () => {
  const veh = read('js/07b-vehicle-physics.js');
  const render = read('js/07-render.js');
  const html = read('index.html');

  assert.match(veh, /function ride2\(dt\)/);
  assert.match(veh, /function lawTick\(/);
  assert.match(veh, /function mount2\(/);
  assert.match(veh, /function dismount2\(/);
  assert.doesNotMatch(render, /function ride2\(dt\)/);
  assert.doesNotMatch(render, /function lawTick\(/);
  assert.match(html, /<script src="js\/07b-vehicle-physics\.js\?v=\d+"><\/script>/);
  assert.match(html, /<script src="js\/07c-gfx-config\.js\?v=\d+"><\/script>/);
  assert.match(html, /<script src="js\/07d-world-simulation\.js\?v=\d+"><\/script>/);
  assert.match(html, /<script src="js\/07e-cardboard-sprites\.js\?v=\d+"><\/script>/);
  assert.match(read('js/07c-gfx-config.js'), /function getPerfProfile\(/);
  assert.match(read('js/07d-world-simulation.js'), /function copTick\(/);
  assert.match(read('js/07e-cardboard-sprites.js'), /window\.ISLA_CHARACTER_DRAW=/);
  assert.match(read('js/07e-cardboard-sprites.js'), /function resolveBuildingModelKey\(/);
  assert.doesNotMatch(render, /window\.ISLA_CHARACTER_DRAW=/);
  assert.doesNotMatch(render, /function copTick\(/);
});
