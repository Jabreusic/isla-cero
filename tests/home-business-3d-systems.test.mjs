import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSrc = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const sysSrc = readFileSync(new URL('../js/03-systems.js', import.meta.url), 'utf8');
const bizSrc = readFileSync(new URL('../js/18-business-ecosystem.js', import.meta.url), 'utf8');
const homeSrc = readFileSync(new URL('../js/20-home-system.js', import.meta.url), 'utf8');
const physSrc = readFileSync(new URL('../js/26-physical-life.js', import.meta.url), 'utf8');

function buildFullContext() {
  const views = [];
  const casaBld = {
    x: 28, z: 11, w: 9, d: 6.5, h: 4.0, n: 'Casa de Alex', sty: 'barrio', open: 1,
    int: { id: 'casa_barrio', fl: 'wood', wc: '#fef3c7', dw: 2.1, st: [
      { k: 'bed', n: 'Tu Cama Propia', x: 24.8, z: 9.0, w: 2.2, d: 1.4, h: 0.65, sol: 1 },
      { k: 'desk', n: 'Oficina PC', x: 31.0, z: 9.0, w: 2.1, d: 0.95, h: 0.92, sol: 1 }
    ] }
  };
  const bizBld = {
    x: 0, z: 0, w: 6, d: 4.5, h: 3.8, n: 'Mi Local', sty: 'barrio', open: 1,
    int: { id: 'mybiz', fl: 'tile', wc: '#dceef1', dw: 1.8, st: [] }
  };
  const context = createContext({
    S: {
      m: 20000, d: 1, t: 600, h: 60, e: 80, y: 80, hp: 100, thirst: 40, rent: 5,
      inv: [], fridge: [], foodFresh: {}, stash: [], appliances: {}, st: {},
      util: { luz: 'legal', agua: 'legal', net: 'legal', inv: 0, tinaco: 0, fibra: 0 },
      grid: { eliteCut: 0, watCut: 0, netCut: 0, fairMode: 0 },
      sectors: { s1: { st: 'normal' } },
      home: { ownBarrio: 1, ownApto: 0, aptoRent: 0 },
      homeSys: { props: {}, storage: [], deliveries: [] },
      biz: { type: '' },
      bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] },
      eco: { bizSec: {} },
      water: { containers: { cubeta: { owned: 0, level: 0, capacity: 10, potable: 0 }, galon: { owned: 0, level: 0, capacity: 4, potable: 1 }, botellon: { owned: 0, level: 0, capacity: 18.9, potable: 1, placedAt: '' } }, storage: { cisterna: 0 } },
      gas: { tank: { owned: 0, level: 0, capacity: 100, placedAt: '' } },
      phys: { onlineOrders: [], deliveriesDone: [], homeDecor: {} },
      hon: { g: 10, p: 10, c: 0, m: 10 }, rel: {}, msgs: [], news: []
    },
    B: [casaBld, bizBld],
    ST: [],
    CO: [],
    MOBJ: [],
    NP: [],
    AM: [],
    UBOX: [],
    BIZ_UTIL: {},
    FLOORS: {
      cuarto_p2: { id: 'cuarto_p2', w: 16, d: 10, zones: [{ x: -8, z: -5, w: 5.8, d: 6.6 }, { x: -2.2, z: -5, w: 4.6, d: 6.6 }, { x: 2.4, z: -5, w: 5.6, d: 6.6 }], st: [] },
      casa_barrio: { id: 'casa_barrio', w: 16, d: 10, zones: [{ x: -8, z: -5, w: 6.2, d: 6.6 }, { x: -1.8, z: -5, w: 4.2, d: 6.6 }, { x: 2.4, z: -5, w: 5.6, d: 6.6 }], st: [] }
    },
    DINFO: { barrio: { n: 'Barrio Sur' }, ciudad: { n: 'Distrito Central' } },
    upFloor: null,
    inBld: casaBld,
    pl: { x: 28, z: 11, fx: 1, fm: 'f' },
    BLK: false,
    tm: 100,
    camOff: 0,
    PM: 1,
    save() {},
    toast() {},
    news() {},
    msg() {},
    H() {},
    adv() {},
    closeDlg() {},
    menu() {},
    payFunds() { return ''; },
    distAt: () => 'barrio',
    sectorOfBld: () => 's1',
    sectorPower: () => true,
    homePower: () => true,
    homeWater: () => true,
    esc: v => String(v),
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    show(view, message, html) { views.push({ view, message, html }); }
  });

  // Load water/gas/botellon helpers from 01-state.js
  const wLine = stateSrc.match(/function defaultWater\(\)[^\n]+/)[0];
  const gLine = stateSrc.match(/function defaultGas\(\)[^\n]+/)[0];
  const helpersStart = stateSrc.indexOf('function ensureWaterState()');
  const helpersEnd = stateSrc.indexOf('function consumeHomeGas(');
  runInContext(
    wLine + '\n' + gLine + '\n' +
    'function addItem(id){S.inv.push(id);return ""}\n' +
    stateSrc.slice(helpersStart, helpersEnd) + '\n' +
    'this.placeBotellonAtHome=placeBotellonAtHome;this.pickUpBotellonFromHome=pickUpBotellonFromHome;this.drinkHomeBotellon=drinkHomeBotellon;this.placeGasTankAtHome=placeGasTankAtHome;this.pickUpGasTankFromHome=pickUpGasTankFromHome;',
    context
  );
  // Load camActive and hasPower from 03-systems.js
  const camLine = sysSrc.match(/const CAM_IDS=\[[^\]]+\];\r?\nfunction camActive\([^\n]+/)[0];
  const pwrLine = sysSrc.match(/function hasPower\([^\n]+/)[0];
  runInContext(camLine + '\n' + pwrLine + '\nthis.camActive=camActive;this.hasPower=hasPower;', context);

  runInContext(homeSrc + '\nthis.HOME=HOME;this.HOME_CATALOG=HOME_CATALOG;', context);
  runInContext(bizSrc + '\nthis.BIZ_ECO=BIZ_ECO;this.BIZ_EQUIPMENT=BIZ_EQUIPMENT;this.BIZ_EXPANSIONS=BIZ_EXPANSIONS;', context);

  // Extract PHYS decor/design helpers from 26-physical-life.js
  const decorStart = physSrc.indexOf('  decorMode:');
  const decorEnd = physSrc.indexOf('  drawWorldOverlay(ctx){', decorStart);
  runInContext(`this.PHYS={ensure(){S.phys=S.phys||{homeDecor:{},nextSeq:1};if(!S.phys.nextSeq)S.phys.nextSeq=1;return S.phys},${physSrc.slice(decorStart, decorEnd)}};`, context);

  return { context, views, casaBld, bizBld };
}

test('both botellones (colmado + HOME) unify and appear physically in 3D inside ground casa_barrio and upper floors', () => {
  const { context, casaBld } = buildFullContext();
  const { S, HOME } = context;

  // 1. Place colmado botellon_agua in ground-level casa_barrio
  S.inv.push('botellon_agua');
  S.water.containers.botellon = { owned: 1, level: 18.9, capacity: 18.9, potable: 1, placedAt: '' };
  const placeMsg = context.placeBotellonAtHome('casa_barrio');
  assert.match(placeMsg, /Colocaste el Botellón de Agua 3D/);

  const groundJug = casaBld.int.st.find(s => s.k === 'water_jug');
  assert.ok(groundJug, 'botellon_agua must render physically in ground casa_barrio');
  assert.ok(context.ST.includes(groundJug), 'ground botellon_agua must be interactive in ST');
  assert.match(groundJug.o()[0][1](), /Bebiste agua fresca/);

  // 2. Also buy botellon_3d in HOME catalog — should unify without duplicating
  const buyRes = HOME.buyHomeItem('botellon_3d', 'casa_barrio', false);
  assert.equal(buyRes.ok, true);
  assert.equal(casaBld.int.st.filter(s => s.k === 'water_jug').length, 1, 'should unify into a single visible 3D water jug');
  assert.equal(HOME.floorObjects('casa_barrio').filter(s => s.k === 'water_jug').length, 1);

  // 3. Using botellon_3d via HOME.useAppliance drinks water instead of toggling power
  const placedBot = HOME.ensure().props.casa_barrio.placed.find(p => p.itemId === 'botellon_3d');
  assert.ok(placedBot);
  const useRes = HOME.useAppliance('casa_barrio', placedBot.uid);
  assert.equal(useRes.ok, true);
  assert.match(useRes.msg, /Bebiste agua fresca/);
});

test('home items (inverter, camera, cleaning, furniture) render physically in 3D and appear in PHYS.getOwnedDecorables()', () => {
  const { context, casaBld } = buildFullContext();
  const { S, HOME, PHYS } = context;

  assert.equal(HOME.buyHomeItem('inversor_hogar', 'casa_barrio', false).ok, true);
  assert.equal(HOME.buyHomeItem('camara_hogar', 'casa_barrio', false).ok, true);
  assert.equal(HOME.buyHomeItem('estacion_limpieza_hogar', 'casa_barrio', false).ok, true);
  assert.equal(S.util.inv, 1, 'inversor_hogar activates residential inverter');

  const kinds = casaBld.int.st.map(s => s.k);
  assert.ok(kinds.includes('inverter'), 'inverter visible in ground casa_barrio');
  assert.ok(kinds.includes('camera'), 'camera visible in ground casa_barrio');
  assert.ok(kinds.includes('cleaning_station'), 'cleaning station visible in ground casa_barrio');

  // Verify storage + backpack items show up in PHYS.getOwnedDecorables()
  S.homeSys.storage.push({ itemId: 'sofa', propId: 'casa_barrio', boughtD: 1 });
  S.inv.push('botellon_agua');
  const decorables = PHYS.getOwnedDecorables('casa_barrio');
  assert.ok(decorables.some(d => d.id === 'sofa'), 'stored HOME_CATALOG items are exposed for 3D placement');
  assert.ok(decorables.some(d => d.id === 'botellon_agua'), 'backpack botellon_agua is exposed for 3D placement');
});

test('business equipment (>4 items), inverter, cameras, security, cleaning, expansions, and walls/floors work coherently in 3D', () => {
  const { context, bizBld } = buildFullContext();
  const { S, BIZ_ECO } = context;

  BIZ_ECO.ensure();
  const biz = BIZ_ECO.createBusinessRecord('player_shop', 'colmado', 'Colmado Cero 3D', 'Jugador', 'barrio', true);
  biz.bId = 'mybiz';
  biz.spaceMax = 40;
  biz.powerMax = 12000;
  S.bizEco.businesses[biz.id] = biz;

  // Install 6 distinct equipment pieces (previously capped at 4!)
  for (const eqId of ['inversor_biz', 'camaras', 'alarma', 'estacion_limpieza', 'puerta_seguridad', 'nevera_exh']) {
    const res = BIZ_ECO.installEquipment(biz.id, eqId);
    assert.match(res, /Instalaste/, `expected ${eqId} to install cleanly, got: ${res}`);
  }

  // All 6 fixtures must be physically present in building.int.st AND interactive in ST
  const kinds = bizBld.int.st.map(s => s.k);
  assert.ok(kinds.includes('inverter'), 'business inverter rendered in 3D');
  assert.ok(kinds.includes('camera'), 'business camera rendered in 3D');
  assert.ok(kinds.includes('alarm'), 'business alarm rendered in 3D');
  assert.ok(kinds.includes('cleaning_station'), 'business cleaning station rendered in 3D');
  assert.ok(kinds.includes('fridge'), 'business display fridge rendered in 3D');
  assert.ok(context.ST.filter(s => s.businessFixture === biz.id).length >= 6, 'all >4 business fixtures are interactive in ST');

  // Inverter protects business during blackout; cameras remain active!
  context.BLK = true;
  assert.equal(context.hasPower('mybiz', 'barrio'), true, 'inversor_biz keeps business powered during blackout');
  assert.equal(context.camActive('mybiz'), true, 'camaras + inversor_biz keep CCTV active during blackout');
  assert.ok(BIZ_ECO.securityScore(biz) >= 80, 'security score reflects cameras, alarm, and security door');

  // Business expansions + theme (walls & floors) + cleaning
  assert.match(BIZ_ECO.expandBusiness(biz.id, 'respaldo_inversor'), /Expansión completada/);
  assert.match(BIZ_ECO.expandBusiness(biz.id, 'sistema_seguridad'), /Expansión completada/);
  assert.match(BIZ_ECO.expandBusiness(biz.id, 'area_limpieza'), /Expansión completada/);
  assert.match(BIZ_ECO.expandBusiness(biz.id, 'remodelacion_local'), /Expansión completada/);
  assert.equal(bizBld.int.fl, 'marble');

  assert.equal(BIZ_ECO.setBusinessTheme(biz.id, '#fed7aa', 'terracotta').ok, true);
  assert.equal(bizBld.int.wc, '#fed7aa');
  assert.equal(bizBld.int.fl, 'terracotta');

  biz.cleanliness = 50;
  assert.equal(BIZ_ECO.cleanBusiness(biz.id).ok, true);
  assert.equal(biz.cleanliness, 100);
});

test('all upgraded home, business, and design dialogs use the new storefront UI (no legacy ops lists)', () => {
  const { context, views } = buildFullContext();
  const { S, HOME, BIZ_ECO, PHYS } = context;

  BIZ_ECO.ensure();
  const biz = BIZ_ECO.createBusinessRecord('player_shop', 'colmado', 'Colmado Cero', 'Jugador', 'barrio', true);
  biz.bId = 'mybiz';
  S.bizEco.businesses[biz.id] = biz;

  HOME.openMyHomeDlg('casa_barrio');
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.equal(views.at(-1).view.o().length, 0);

  HOME.openStorageDlg('casa_barrio');
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.equal(views.at(-1).view.o().length, 0);

  HOME.openDirectoryDlg();
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.equal(views.at(-1).view.o().length, 0);

  PHYS.openHomeDesignDlg('casa_barrio', 'temas');
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.equal(views.at(-1).view.o().length, 0);

  for (const tab of ['mis_negocios', 'fundar', 'equip', 'expand', 'decor', 'proveedores', 'precios', 'mercado']) {
    BIZ_ECO.openManagerDlg(tab, biz.id);
    assert.match(views.at(-1).html, /class="storefront"/, `BIZ_ECO tab ${tab} should use storefront UI`);
    assert.equal(views.at(-1).view.o().length, 0, `BIZ_ECO tab ${tab} should not use legacy ops`);
  }

  BIZ_ECO.openLocalDlg(biz.id);
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.equal(views.at(-1).view.o().length, 0);
});

test('free 3D interior placement and repositioning works for home items, botellones, storage, and business equipment', () => {
  const { context, casaBld, bizBld } = buildFullContext();
  const { S, HOME, BIZ_ECO, PHYS } = context;

  // 1. Move an already-installed home item freely in 3D inside casa_barrio
  const bought = HOME.buyHomeItem('tv_smart', 'casa_barrio', false);
  assert.equal(bought.ok, true);
  context.pl.x = 27.0; context.pl.z = 10.6; context.pl.fx = 1; context.pl.fm = 's';
  PHYS.startDecorPlace('casa_barrio', 'tv_smart', 'Televisor Smart', '#0f172a', 'tv', 1.15, 0.42, 1.05, { homePlacedUid: bought.uid, ignoreUid: bought.uid });
  const moved = PHYS.confirmDecorPlace();
  assert.equal(moved.ok, true, moved.msg);
  const tvStation = casaBld.int.st.find(s => s.placedUid === bought.uid);
  assert.ok(tvStation);
  assert.equal(tvStation.x, moved.x);
  assert.equal(tvStation.z, moved.z);
  assert.ok(tvStation.o().some(([lb]) => /Mover .* libremente en 3D/.test(lb)));

  // 2. Freely place botellon_agua at an exact (x, z) inside casa_barrio
  S.inv.push('botellon_agua');
  S.water.containers.botellon = { owned: 1, level: 18.9, capacity: 18.9, potable: 1, placedAt: '' };
  context.pl.x = 25.0; context.pl.z = 11.2; context.pl.fx = 1; context.pl.fm = 's';
  PHYS.startDecorPlace('casa_barrio', 'botellon_agua', 'Botellón 3D', '#38bdf8', 'water_jug', 0.55, 0.55, 1.34, { fromInv: 1, ignoreUid: '__botellon__' });
  const botPlaced = PHYS.confirmDecorPlace();
  assert.equal(botPlaced.ok, true, botPlaced.msg);
  const jugStation = casaBld.int.st.find(s => s.k === 'water_jug');
  assert.ok(jugStation);
  assert.equal(jugStation.x, botPlaced.x);
  assert.equal(jugStation.z, botPlaced.z);

  // 3. Install a stored HOME item freely in 3D directly into pr.placed
  S.homeSys.storage.push({ itemId: 'lampara_pie', propId: 'casa_barrio', boughtD: 1 });
  context.pl.x = 29.0; context.pl.z = 11.0; context.pl.fx = 1; context.pl.fm = 's';
  PHYS.startDecorPlace('casa_barrio', 'lampara_pie', 'Lámpara de Pie LED', '#fde68a', 'lamp', 0.45, 0.45, 1.62, { storageIdx: 0 });
  const lampPlaced = PHYS.confirmDecorPlace();
  assert.equal(lampPlaced.ok, true, lampPlaced.msg);
  assert.equal(S.homeSys.storage.length, 0);
  const lampStation = casaBld.int.st.find(s => s.k === 'lamp');
  assert.ok(lampStation);
  assert.equal(lampStation.x, lampPlaced.x);
  assert.equal(lampStation.z, lampPlaced.z);

  // 4. Move an installed business equipment fixture freely in 3D inside the business
  BIZ_ECO.ensure();
  const biz = BIZ_ECO.createBusinessRecord('player_shop', 'colmado', 'Colmado Libre', 'Jugador', 'barrio', true);
  biz.bId = 'mybiz';
  biz.spaceMax = 30;
  biz.powerMax = 8000;
  S.bizEco.businesses[biz.id] = biz;
  assert.match(BIZ_ECO.installEquipment(biz.id, 'inversor_biz'), /Instalaste/);
  context.inBld = bizBld;
  context.pl.x = 0.9; context.pl.z = 0.7; context.pl.fx = 1; context.pl.fm = 's';
  PHYS.startDecorPlace('mybiz', 'inversor_biz', 'Inversor Comercial', '#0f766e', 'inverter', 0.72, 0.52, 1.08, { bizId: biz.id, bizEqId: 'inversor_biz', ignoreUid: `biz_${biz.id}_inversor_biz` });
  const invMoved = PHYS.confirmDecorPlace();
  assert.equal(invMoved.ok, true, invMoved.msg);
  const invStation = bizBld.int.st.find(s => s.fixtureEqId === 'inversor_biz');
  assert.ok(invStation);
  assert.equal(invStation.x, invMoved.x);
  assert.equal(invStation.z, invMoved.z);
});

