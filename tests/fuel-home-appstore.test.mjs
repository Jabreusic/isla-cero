import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSource = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const homeSource = readFileSync(new URL('../js/20-home-system.js', import.meta.url), 'utf8');

function extractRange(src, startMarker, endMarker) {
  const s = src.indexOf(startMarker);
  assert.ok(s >= 0, `Missing start marker: ${startMarker}`);
  const e = endMarker ? src.indexOf(endMarker, s) : src.length;
  assert.ok(e > s, `Missing end marker: ${endMarker}`);
  return src.slice(s, e);
}

test('open-air gas stations and GLP plants have no enclosing walls and do not occlude sightlines', () => {
  const bldSlice = extractRange(worldSource, 'const CO=[],FP=[],ST=[],MOBJ=[],B=[],pl={x:0,z:6,fx:1,mv:0};', 'bld(11.5,-31.5,');
  const gasSlice = extractRange(worldSource, '// --- 2 Bombas de Gasolina Exteriores', 'const PALM=');

  const ctx = createContext({
    S: { moto: 1, car: 1, m: 500, vs: { moto: { glp: 0 }, car: { glp: 0 } } },
    p: (v) => v,
    fuelBulk: () => 'ok',
    fixVeh: () => 'ok',
    buyItem: () => 'ok',
    buyGasTank: () => 'ok',
    refillGasTank: () => 'ok',
    fuelGlpVeh: () => 'ok',
    installGlpKit: () => 'ok'
  });
  runInContext(`${bldSlice}\n${gasSlice}`, ctx);

  const B = runInContext('B', ctx);
  const ids = ['gas1', 'gas2', 'glp1', 'glp2'];
  for (const id of ids) {
    const b = B.find(x => x.int && x.int.id === id);
    assert.ok(b, `Expected station ${id} to exist`);
    assert.equal(b.openAir, true, `${id} should be openAir`);
    assert.equal(b._wallCollisionRects.length, 0, `${id} should have no enclosing wall collisions`);
    assert.ok(b.int.st.every(s => s.outdoor === 1), `${id} fixtures should be outdoor`);
  }
  // Open-air station must not occlude segments passing through it
  assert.equal(runInContext('buildingOccludesSegment(40, -14, 60, -14)', ctx), false);
});

test('3D botellon and 3D GLP gas tank placement, home usage, and GLP vehicle fueling work coherently', () => {
  const waterGasDef = extractRange(stateSource, 'function defaultWater(){', 'function defaultMedical(){');
  const itemsDef = extractRange(stateSource, 'const ITEMS={', 'const APPLIANCES={');
  const waterGasFns = extractRange(stateSource, 'function ensureWaterState(){', 'function disposableWaterBottle(');
  const invHelpers = extractRange(stateSource, 'const invCap=()=>', 'function eatFood(');

  const ctx = createContext({
    S: {
      m: 500, h: 40, e: 50, thirst: 40, bag: 'grande', inv: [],
      moto: 1, car: 1, fuel: 20, fuel2: 20,
      vs: { moto: { glp: 0 }, car: { glp: 0 } },
      huella: { apt: { str: 10 }, upgrades: { cardio: 0, resistencia: 0 } },
      water: null, gas: null
    },
    p: (v) => v,
    upFloor: { id: 'casa_barrio' },
    inBld: null
  });
  runInContext(`${waterGasDef}\n${itemsDef}\n${invHelpers}\n${waterGasFns}\nS.water=defaultWater();S.gas=defaultGas();`, ctx);

  // Buy and place botellon 3D at home
  assert.match(runInContext("buyWaterContainer('botellon_agua')", ctx), /Botellón/);
  assert.equal(ctx.S.inv.includes('botellon_agua'), true);
  assert.match(runInContext("placeBotellonAtHome('casa_barrio')", ctx), /Botellón de Agua 3D/);
  assert.equal(ctx.S.inv.includes('botellon_agua'), false);
  assert.equal(ctx.S.water.containers.botellon.placedAt, 'casa_barrio');

  // Drink from placed 3D botellon
  const beforeL = ctx.S.water.containers.botellon.level;
  assert.match(runInContext("drinkHomeBotellon('casa_barrio')", ctx), /Botellón 3D/);
  assert.ok(ctx.S.water.containers.botellon.level < beforeL);

  // Pick up botellon back to inventory
  assert.match(runInContext("pickUpBotellonFromHome('casa_barrio')", ctx), /Recogiste/);
  assert.equal(ctx.S.water.containers.botellon.placedAt, '');
  assert.equal(ctx.S.inv.includes('botellon_agua'), true);

  // Buy, place, consume, pick up, and refill GLP gas tank
  assert.match(runInContext('buyGasTank()', ctx), /Tanque de Gas GLP/);
  assert.equal(ctx.S.gas.tank.level, 100);
  assert.match(runInContext("placeGasTankAtHome('casa_barrio')", ctx), /Conectaste/);
  assert.equal(ctx.S.gas.tank.placedAt, 'casa_barrio');
  assert.equal(runInContext("consumeHomeGas('casa_barrio', 10)", ctx), true);
  assert.equal(ctx.S.gas.tank.level, 90);
  assert.match(runInContext("pickUpGasTankFromHome('casa_barrio')", ctx), /Desconectaste/);
  assert.match(runInContext('refillGasTank()', ctx), /recargado al 100%/);
  assert.equal(ctx.S.gas.tank.level, 100);

  // Install GLP kit on car and refuel with GLP
  assert.match(runInContext("fuelGlpVeh('car')", ctx), /usa gasolina/i);
  assert.match(runInContext("installGlpKit('car')", ctx), /Kit de Gas GLP instalado/);
  assert.equal(ctx.S.vs.car.glp, 1);
  assert.match(runInContext("fuelGlpVeh('car')", ctx), /cargó Gas GLP/);
  assert.equal(ctx.S.fuel2, 85);
});

test('Cero App Store starts with basic apps, downloads apps coherently, and Settings works at 0% battery', () => {
  const deadSlice = extractRange(uiSource, 'function phoneDeadScreen(){', 'function appIdentidad(){');
  const storeAndCfgSlice = extractRange(uiSource, 'const PHONE_APP_STORE_CATALOG=[', 'const PHONE_MAP_PLACES=[');

  let lastShown = null;
  const ctx = createContext({
    DEFAULT_PHONE_APPS: ['id', 'msg', 'map', 'hoy', 'perfil', 'appstore', 'cfg'],
    S: {
      inv: [], util: { fibra: 0, net: 'none' },
      phone: { bat: 80, data: 30, plan: 'prepago', sound: 1, installedApps: ['id', 'msg', 'map', 'hoy', 'perfil', 'appstore', 'cfg'] }
    },
    D0: {},
    cur: null,
    phoneHistory: [],
    phoneRecentApps: [],
    phoneOnWifi: () => false,
    phoneFlowDepth: 0,
    phoneInternetCache: new Map(),
    document: { documentElement: { getAttribute: () => 'dark' }, querySelectorAll: () => [] },
    esc: (s) => String(s),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    toast: () => {},
    phoneBatState: () => (ctx.S.phone.bat <= 0 ? 'agotada' : 'normal'),
    drainBat: (n) => { ctx.S.phone.bat = Math.max(0, ctx.S.phone.bat - n); return ctx.S.phone.bat; },
    useData: (mb) => { if (ctx.S.phone.data < mb) return false; ctx.S.phone.data -= mb; return true; },
    capturePhoneView: () => null,
    show: (o, body, html) => { lastShown = { o, body, html }; },
    menu: () => 'home',
    gfxDlg: () => {},
    dataPackDlg: () => {},
    setTheme: () => {},
    save: () => {}
  });
  runInContext(`${deadSlice}\n${storeAndCfgSlice}`, ctx);

  // Basic apps installed by default; optional apps not yet installed
  assert.equal(runInContext("isAppInstalled('id')", ctx), true);
  assert.equal(runInContext("isAppInstalled('appstore')", ctx), true);
  assert.equal(runInContext("isAppInstalled('eats')", ctx), false);

  // Download CeroEats (14 MB) from App Store
  const dlMsg = runInContext("installPhoneApp('eats')", ctx);
  assert.match(dlMsg, /descargada e instalada/i);
  assert.equal(runInContext("isAppInstalled('eats')", ctx), true);
  assert.equal(ctx.S.phone.data, 16);

  runInContext("appStoreDlg('Comida')",ctx);
  assert.match(lastShown.html,/openApp\('eats'\)/);
  assert.match(lastShown.html,/Desinstalar CeroEats/);
  ctx.phoneRecentApps.push({id:'eats'});
  // Basic apps cannot be uninstalled
  assert.match(runInContext("uninstallPhoneApp('id')", ctx), /no se pueden desinstalar/i);
  // Optional apps can be uninstalled
  assert.match(runInContext("uninstallPhoneApp('eats')", ctx), /Desinstalaste/i);
  assert.equal(runInContext("isAppInstalled('eats')", ctx), false);

  assert.equal(ctx.phoneRecentApps.length,0);
  ctx.phoneOnWifi=()=>true;
  runInContext("installPhoneApp('bank')",ctx);
  assert.equal(ctx.S.phone.data,16);
  // When battery is 0%, phoneDeadScreen offers Settings, and openApp('cfg') opens Settings without blocking!
  ctx.S.phone.bat = 0;
  runInContext('phoneDeadScreen()', ctx);
  const deadOpts = lastShown.o.o();
  assert.ok(deadOpts.some(op => /Ajustes del juego/i.test(op[0])), 'Dead phone screen should expose Game Settings');

  lastShown = null;
  runInContext("openApp('cfg')", ctx);
  assert.ok(lastShown && /Ajustes del Juego/i.test(lastShown.o.n), 'openApp("cfg") must open Game Settings even at 0% battery');
  const cfgOpts = lastShown.o.o();
  assert.ok(!cfgOpts.some(op => /Paquete de Datos/i.test(op[0])), 'Phone-only data pack purchase should be hidden when battery is 0%');
});
