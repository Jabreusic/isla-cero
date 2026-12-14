import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 4, CZ0: 20, F: 360, SW: 640, hy: 0, upFloor: null,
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
const resolverStart = mainSrc.indexOf('const OBJ3D_MODEL_KIND=');
const resolverEnd = mainSrc.indexOf('function furn(it){', resolverStart);
assert.ok(resolverStart > 0 && resolverEnd > resolverStart, 'resolver block found');
vm.runInContext(mainSrc.slice(resolverStart, resolverEnd), scope);

test('las 17 variantes contextuales se proyectan en cuatro orientaciones', () => {
  const variants = [
    ['commercial-stove', 'backsplash'],
    ['walkin-cooler', 'chrome-latch'],
    ['prep-table', 'steel-top'],
    ['bar-counter', 'footrail'],
    ['reception-desk', 'transaction-top'],
    ['clinic-gurney', 'iv-pole'],
    ['prison-cot', 'steel-frame'],
    ['vip-bed', 'tufted-headboard'],
    ['lounge-sofa', 'chrome-legs-l'],
    ['cafe-table', 'round-top'],
    ['barber-chair', 'footrest'],
    ['blackjack-table', 'green-felt'],
    ['roulette-table', 'wheel-ring'],
    ['clothing-rack', 'garment-1'],
    ['filing-cabinet', 'drawer-0'],
    ['herb-shelf', 'jar-1'],
    ['dj-booth', 'turntable-l']
  ];
  for (const [key, definingPart] of variants) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model, `falta variante furniture:${key}`);
    assert.ok(model.parts.some(p => p.id === definingPart), `${key}: falta pieza ${definingPart}`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }, '#1d4ed8'), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(pt => pt.every(Number.isFinite))));
      assert.ok(drawn.every(face => typeof face[4] === 'string' && !face[4].startsWith('@')));
    }
  }
});

test('neveras, estufas, mesas y equipos distinguen hogar vs negocio y locales específicos', () => {
  const resolve = scope.window.resolveFurnitureModelKey;
  const models = scope.window.ISLA_MODEL_DATA.models;

  // Neveras: hogar vs colmado/negocio vs congeladores vs cuarto frío vs usos especiales
  scope.upFloor = { id: 'casa_barrio' };
  const homeFridge = resolve({ k: 'fridge', n: 'Nevera y Congelador' });
  const homeFreezer = resolve({ k: 'fridge', n: 'Congelador Doméstico', homeItemId: 'congelador' });
  const homeStove = resolve({ k: 'stove', n: 'Estufa / Cocina' });
  const homeTable = resolve({ k: 'table', n: 'Mesa comunitaria' });
  const homeBed = resolve({ k: 'bed', n: 'Tu Cama Propia' });
  const homeBench = resolve({ k: 'bench', n: 'Mesa de Trabajo Doméstica' });
  const homeSofa = resolve({ k: 'sofa', n: 'Sofá familiar' });

  scope.upFloor = null;
  const shopFridge = resolve({ k: 'fridge', n: 'Nevera', b: { n: 'Colmado de Rosa', sty: 'shop' } });
  const bizDisplayFridge = resolve({ k: 'fridge', n: 'Nevera Exhibidora', businessFixture: 'b1', fixtureEqId: 'nevera_exh' });
  const bizChestFreezer = resolve({ k: 'fridge', n: 'Congelador', businessFixture: 'b1', fixtureEqId: 'congelador' });
  const bizWalkin = resolve({ k: 'fridge', n: 'Cuarto Frío', businessFixture: 'b1', fixtureEqId: 'cuarto_frio' });
  const bizStove = resolve({ k: 'stove', n: 'Cocina Comercial', businessFixture: 'b1', fixtureEqId: 'cocina' });
  const bizFryer = resolve({ k: 'stove', n: 'Freidora', businessFixture: 'b1', fixtureEqId: 'freidora_ind' });
  const bizPrepTable = resolve({ k: 'mesa_negocio', n: 'Mesa de Negocio', businessFixture: 'b1' });
  const shopBench = resolve({ k: 'bench', n: 'Banco de taller', b: { n: 'Taller de Chino', sty: 'workshop' } });

  assert.equal(homeFridge, 'home-fridge');
  assert.equal(shopFridge, 'display-fridge');
  assert.notEqual(homeFridge, shopFridge, 'nevera de hogar y de negocio deben ser distintas');
  assert.equal(bizDisplayFridge, 'display-fridge');
  assert.equal(homeFreezer, 'domestic-freezer');
  assert.equal(bizChestFreezer, 'chest-freezer');
  assert.notEqual(homeFreezer, bizChestFreezer);
  assert.equal(bizWalkin, 'walkin-cooler');

  assert.equal(homeStove, 'range-oven');
  assert.equal(bizStove, 'commercial-stove');
  assert.notEqual(homeStove, bizStove, 'estufa de hogar y de negocio deben ser distintas');
  assert.equal(bizFryer, 'commercial-fryer');

  assert.equal(homeTable, 'dining-table');
  assert.equal(bizPrepTable, 'prep-table');
  assert.notEqual(homeTable, bizPrepTable);

  assert.equal(homeBench, 'bench');
  assert.equal(shopBench, 'heavy-workbench');
  assert.notEqual(homeBench, shopBench);

  assert.equal(homeBed, 'home-bed');
  assert.equal(resolve({ k: 'bed', n: 'Camilla 1 (Observación)' }), 'clinic-gurney');
  assert.equal(resolve({ k: 'bed', n: 'Camastro de celda' }), 'prison-cot');
  assert.equal(resolve({ k: 'bed', n: 'Cama King Presidencial' }), 'vip-bed');

  assert.equal(homeSofa, 'home-sofa');
  assert.equal(resolve({ k: 'sofa', n: 'Sala de espera VIP' }), 'lounge-sofa');

  // Locales específicos
  assert.equal(resolve({ k: 'fridge', n: 'Estante de Hierbas' }), 'herb-shelf');
  assert.equal(resolve({ k: 'fridge', n: 'Archivo Confidencial' }), 'filing-cabinet');
  assert.equal(resolve({ k: 'counter', n: 'Barra Neón VIP' }), 'bar-counter');
  assert.equal(resolve({ k: 'counter', n: 'Vitrina y Horno La Espiga' }), 'refrigerated-case');
  assert.equal(resolve({ k: 'desk', n: 'Sillón de Barbería' }), 'barber-chair');
  assert.equal(resolve({ k: 'desk', n: 'Ruleta Sol Dorado' }), 'roulette-table');
  assert.equal(resolve({ k: 'desk', n: 'Recepción Consorcio' }), 'reception-desk');
  assert.equal(resolve({ k: 'table', n: 'Mesa Blackjack 21' }), 'blackjack-table');
  assert.equal(resolve({ k: 'table', n: 'Mesa Café' }), 'cafe-table');
  assert.equal(resolve({ k: 'chest', n: 'Perchero de Ropa' }), 'clothing-rack');
  assert.equal(resolve({ k: 'speaker', n: 'Cabina DJ Neón' }), 'dj-booth');

  for (const key of [
    homeFridge, shopFridge, bizDisplayFridge, homeFreezer, bizChestFreezer, bizWalkin,
    homeStove, bizStove, bizFryer, homeTable, bizPrepTable, homeBench, shopBench,
    'clinic-gurney', 'prison-cot', 'vip-bed', 'lounge-sofa', 'herb-shelf',
    'filing-cabinet', 'bar-counter', 'refrigerated-case', 'barber-chair',
    'roulette-table', 'reception-desk', 'blackjack-table', 'cafe-table',
    'clothing-rack', 'dj-booth'
  ]) {
    assert.ok(models[`furniture:${key}`], `modelo faltante: furniture:${key}`);
  }
});

test('caja fuerte, vitrinas y electrodomesticos usan su modelo propio', () => {
  const resolve = scope.window.resolveFurnitureModelKey;
  const models = scope.window.ISLA_MODEL_DATA.models;
  const cases = [
    [{ k: 'vault', n: 'Caja Fuerte Personal' }, 'vault'],
    [{ k: 'safe', n: 'Caja fuerte', businessSystem: 'safe' }, 'safe'],
    [{ k: 'vitrina', n: 'Vitrina de Empeños' }, 'vitrina'],
    [{ k: 'vitrine', n: 'Vitrina de mercancía', businessSystem: 'display' }, 'vitrina'],
    [{ k: 'vitrina', n: 'Vitrina', fixtureEqId: 'vitrinas' }, 'vitrina'],
    [{ k: 'stove', homeItemId: 'freidora_aire' }, 'air-fryer'],
    [{ k: 'stove', itemId: 'freidora_aire' }, 'air-fryer'],
    [{ k: 'stove', homeItemId: 'tostadora' }, 'toaster'],
    [{ k: 'ac_unit', homeItemId: 'extractor' }, 'extractor-hood'],
    [{ k: 'table', homeItemId: 'plancha' }, 'steam-iron'],
    [{ k: 'water_jug', homeItemId: 'purificador' }, 'water-purifier'],
    [{ k: 'cleaning_station', homeItemId: 'aspiradora' }, 'vacuum-cleaner']
  ];
  for (const [item, expected] of cases) {
    assert.equal(resolve(item), expected);
    assert.ok(models[`furniture:${expected}`], expected);
  }
  for (const [key, bounds] of [
    ['safe', { x: .75, y: .8, z: .65 }],
    ['vitrina', { x: .8, y: 1.05, z: .6 }]
  ]) {
    drawn.length = 0;
    assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 }, bounds,
      { ax: 'z', dir: 1 }, '#64748b'), true);
    assert.ok(drawn.length > 0, `${key} debe dibujar caras en Mode 7`);
  }
});

test('ventiladores, cámaras y seguridad seleccionan variantes correctas', () => {
  const resolve = scope.window.resolveFurnitureModelKey;
  const cases = [
    [{ k: 'fan', homeItemId: 'abanico_pedestal' }, 'fan'],
    [{ k: 'fan', homeItemId: 'abanico_techo' }, 'ceiling-fan'],
    [{ k: 'fan', homeItemId: 'abanico_pared' }, 'wall-fan'],
    [{ k: 'camera', homeItemId: 'camara_hogar' }, 'security-camera'],
    [{ k: 'camera', fixtureEqId: 'camaras' }, 'security-camera'],
    [{ k: 'inverter', homeItemId: 'inversor_hogar' }, 'battery-inverter'],
    [{ k: 'inverter', fixtureEqId: 'inversor_biz' }, 'battery-inverter'],
    [{ k: 'alarm', homeItemId: 'detector_humo' }, 'smoke-detector'],
    [{ k: 'alarm', fixtureEqId: 'puerta_seguridad' }, 'security-lock']
  ];
  for (const [item, expected] of cases) {
    assert.equal(resolve(item), expected);
    assert.ok(scope.window.ISLA_MODEL_DATA.models[`furniture:${expected}`], expected);
  }
});

test('objetos pendientes de casa y negocio dejan de heredar modelos genéricos', () => {
  const resolve = scope.window.resolveFurnitureModelKey;
  const cases = [
    [{ k: 'bin', homeItemId: 'zafacon_hogar' }, 'lidded-bin'],
    [{ k: 'fridge', homeItemId: 'fregadero_trastes' }, 'kitchen-sink'],
    [{ k: 'speaker', homeItemId: 'equipo_sonido' }, 'hi-fi-system'],
    [{ k: 'speaker', homeItemId: 'bocinas_bt' }, 'bluetooth-speaker'],
    [{ k: 'lamp', homeItemId: 'lampara_techo' }, 'ceiling-light'],
    [{ k: 'bed', homeItemId: 'cama_infantil' }, 'kids-bed'],
    [{ k: 'table', homeItemId: 'mesa_dibujo_kids' }, 'drawing-table'],
    [{ k: 'shelf', homeItemId: 'estante_peluches' }, 'toy-shelf'],
    [{ k: 'rug', homeItemId: 'alfombra_arcoiris' }, 'rainbow-rug'],
    [{ k: 'lamp', homeItemId: 'lampara_luna' }, 'moon-lamp'],
    [{ k: 'sink', homeItemId: 'espejo_bano' }, 'bathroom-mirror-cabinet'],
    [{ k: 'tent', homeItemId: 'casita_juegos' }, 'play-tent'],
    [{ k: 'register', fixtureEqId: 'balanza' }, 'scale'],
    [{ k: 'compressor', fixtureEqId: 'soldadura' }, 'arc-welder'],
    [{ k: 'lamp', fixtureEqId: 'iluminacion_led' }, 'ceiling-light'],
    [{ k: 'shelf', fixtureEqId: 'almacen_basico' }, 'warehouse-pallet'],
    [{ k: 'shelf', fixtureEqId: 'estanterias_pesadas' }, 'storage-shelf']
  ];
  for (const [item, expected] of cases) {
    assert.equal(resolve(item), expected);
    assert.ok(scope.window.ISLA_MODEL_DATA.models[`furniture:${expected}`], expected);
  }
});
