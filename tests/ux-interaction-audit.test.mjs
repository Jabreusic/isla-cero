import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const archSrc = readFileSync(new URL('../js/81-interaction-architecture.js', import.meta.url), 'utf8');
const worldSrc = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const uiSrc = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const storeSrc = readFileSync(new URL('../js/53-storefront.js', import.meta.url), 'utf8');
const craftSrc = readFileSync(new URL('../js/14-life-craft.js', import.meta.url), 'utf8');

function sliceBetween(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  assert.ok(s >= 0, `Missing start marker: ${startMarker}`);
  const e = endMarker ? src.indexOf(endMarker, s) : src.length;
  assert.ok(e > s, `Missing end marker: ${endMarker}`);
  return src.slice(s, e);
}

test('1. Compra rechazada por inventario lleno NO modifica caja, stock ni ventas del comercio', () => {
  const buySlice = sliceBetween(worldSrc, 'function activeOpenStoreBiz()', 'function ownKey()');
  const biz = {
    bId: 'rosa',
    name: 'Colmado de Rosa',
    status: 'open',
    cash: 0,
    invDisplayed: 5,
    invStored: 3,
    stats: { totalSales: 0, customersServed: 0 }
  };
  const S = { m: 50, inv: ['a', 'b', 'c', 'd'], thirst: 50, e: 50 };
  const ctx = createContext({
    S,
    Math,
    ITEMS: { agua: { n: 'Agua fría', c: 10, w: 0.5, food: 1 } },
    p: v => v,
    inBld: { int: { id: 'rosa' } },
    BIZ_ECO: { ensure: () => ({ businesses: { rosa: biz } }) },
    invCap: () => 4,
    invW: () => 2,
    maxW: () => 10,
    addItem: () => 'Sin espacio'
  });
  runInContext(buySlice, ctx);

  const r1 = runInContext("buyItem('agua')", ctx);
  assert.match(r1, /Sin espacio/);
  assert.equal(S.m, 50);
  assert.equal(biz.cash, 0);
  assert.equal(biz.invDisplayed, 5);
  assert.equal(biz.invStored, 3);
  assert.equal(biz.stats.totalSales, 0);
  assert.equal(biz.stats.customersServed, 0);

  // También si addItem falla inesperadamente cuando invCap permitiría
  ctx.invCap = () => 10;
  const r2 = runInContext("buyItemAtPrice('agua', 10)", ctx);
  assert.equal(r2, 'Sin espacio');
  assert.equal(S.m, 50);
  assert.equal(biz.cash, 0);
  assert.equal(biz.invDisplayed, 5);
  assert.equal(biz.stats.totalSales, 0);
});

test('2. Precio mostrado al beber botella de agua coincide exactamente con el cobrado', () => {
  const buySlice = sliceBetween(worldSrc, 'function activeOpenStoreBiz()', 'function ownKey()');
  const storeHelpers = sliceBetween(storeSrc, 'function storeSection(', 'function openStorefront(');
  const S = { m: 50, inv: [], thirst: 20, e: 50 };
  const ctx = createContext({
    S,
    Math,
    ITEMS: { botella_agua: { n: 'Botella potable', c: 8, w: 0.6, food: 1, drink: 1 } },
    p: v => v * 2, // Si no pasara shopPrice cobraría 16 en vez de 5
    anm: () => {},
    pl: {}
  });
  runInContext(`${buySlice}\n${storeHelpers}`, ctx);
  const actions = runInContext("storeConsumableActions(storeEntries([['💧 Botella potable $5 (600 ml)', () => {}]], 'compras')[0], {})", ctx);
  const drinkAct = actions.find(a => a.label === 'Beber aquí');
  assert.ok(drinkAct, 'Debe existir acción Beber aquí');
  assert.equal(drinkAct.price, '$5');
  const msg = drinkAct.run();
  assert.match(msg, /-\$5/);
  assert.equal(S.m, 45);
  assert.equal(S.thirst, 58);
});

test('3. Detector de fallos reconoce mensajes críticos y no dispara animaciones de éxito', () => {
  const ctx = createContext({ window: {} });
  runInContext(archSrc, ctx);
  const arch = ctx.window.INTERACTION_ARCH;

  const failures = [
    'No te alcanza ($15).',
    'Receta inválida.',
    'Nevera llena.',
    'Sin espacio en bolsillos/mochila (7/7).',
    'Te faltan ingredientes/piezas: Salami criollo.',
    '⚠️ Uno de los ingredientes está VENCIDO y no sirve para cocinar una receta fresca.',
    '📦 Colmado de Rosa se quedó sin mercancía disponible.',
    '⚡ Sin electricidad: el terminal de pago bancario está fuera de servicio.'
  ];
  for (const msg of failures) {
    assert.equal(arch.isFailureMessage(msg), true, `Debe detectar fallo: ${msg}`);
    const norm = arch.normalizeResult(msg, { animation: { player: 'eat', duration: 2 } });
    assert.equal(norm.ok, false);
    assert.equal(norm.status, 'failed');
    assert.equal(norm.animation, null, 'No debe adjuntar animación de éxito si falló');
  }

  // Verificar que execute() no anima ni ejecuta si no cumple requisitos
  let ran = false, playedAnim = false, playedSound = '';
  const execCtx = createContext({
    window: {},
    S: { m: 5, inv: [], e: 10 },
    pl: {},
    anm: () => { playedAnim = true; },
    AUDIO: { play: s => { playedSound = s; } }
  });
  runInContext(archSrc, execCtx);
  const res = execCtx.window.INTERACTION_ARCH.execute({
    id: 'test_buy',
    requirements: { money: 20 },
    animation: { player: 'give', duration: 2 },
    run: () => { ran = true; return 'Compraste algo.'; }
  });
  assert.equal(ran, false);
  assert.equal(res.ok, false);
  assert.equal(playedAnim, false);
  assert.equal(playedSound, 'ui_error');
});

test('4. shortPieLabel no recorta requisitos a 46 caracteres y conserva textos largos', () => {
  const fn = sliceBetween(uiSrc, 'function shortPieLabel(', 'function pieIconFor(');
  const ctx = createContext({});
  runInContext(`${fn}\nglobalThis.shortPieLabel = shortPieLabel;`, ctx);
  const longLabel = '🔧 Reparar motor carro $35 — requiere nivel 2 en mecánica';
  const out = ctx.shortPieLabel(longLabel);
  assert.equal(out, longLabel);
  assert.ok(out.length > 46);
});

test('5. Opciones urgentes de NPC nunca desaparecen cuando hay más de 2', () => {
  assert.match(uiSrc, /g\.urgent\.length<=3\?\[\.\.\.g\.urgent\]:\[\.\.\.g\.urgent\.slice\(0,2\),\[`⚡ Más urgentes \(\$\{g\.urgent\.length\}\)`/);
  assert.match(uiSrc, /dlgCat===\['urgent'\]\[0\]/);
});

test('6. Cocina en casa usa ingredientes de la nevera y no consume materiales si falla por energía', () => {
  const craftCore = sliceBetween(craftSrc, 'const CRAFT_RECIPES=[', 'function phoneRecipeCategory(');
  const S = {
    inv: ['platano', 'huevo'],
    e: 2, // Sin energía suficiente (<6)
    foodFresh: {},
    huella: { trades: { coc: 5 } }
  };
  const fridgeStorage = {
    cuarto_p2: {
      nevera: [{ uid: 'fd_1', id: 'salami', qty: 1, state: 'fresco' }],
      congelador: [],
      despensa: []
    }
  };
  const ctx = createContext({
    S,
    Math,
    ITEMS: {
      platano: { n: 'Plátanos verdes' },
      salami: { n: 'Salami criollo' },
      huevo: { n: 'Huevos frescos' },
      mangu_3golpes: { n: 'Mangú con los 3 Golpes', perish: 1 }
    },
    upFloor: { id: 'cuarto_p2' },
    PHYS: {
      ensure: () => ({ storages: fridgeStorage }),
      recipeStationInfo: () => ({ station: 'cocina', label: 'Estufa' }),
      stationSupports: (st, req) => st === req
    },
    invCap: () => 7,
    adv: () => {},
    anm: () => {},
    pl: {}
  });
  runInContext(craftCore, ctx);

  // Con poca energía: falla SIN eliminar materiales ni de mochila ni de nevera
  const failRes = runInContext("craftItem('c_mangu', 'cocina')", ctx);
  assert.match(failRes, /Sin energía/);
  assert.equal(S.inv.length, 2);
  assert.equal(fridgeStorage.cuarto_p2.nevera.length, 1);

  // Con energía suficiente: cocina tomando el salami de la nevera
  S.e = 40;
  const okRes = runInContext("craftItem('c_mangu', 'cocina')", ctx);
  assert.match(okRes, /Cocinaste Mangú con los 3 Golpes/);
  assert.equal(fridgeStorage.cuarto_p2.nevera.length, 0);
  assert.deepEqual(Array.from(S.inv), ['mangu_3golpes']);
  assert.equal(S.e, 34);
});
