import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/20-home-system.js', import.meta.url), 'utf8');
const businessSource = readFileSync(new URL('../js/18-business-ecosystem.js', import.meta.url), 'utf8');
const physicalSource = readFileSync(new URL('../js/26-physical-life.js', import.meta.url), 'utf8');
const stateSource = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');

function homeContext() {
  const views = [];
  const context = createContext({
    S: { m: 10000, d: 1, rent: 0, home: { ownBarrio: 1, ownApto: 0, aptoRent: 0 }, homeSys: { props: {}, storage: [], deliveries: [] }, appliances: {} },
    upFloor: null, BLK: false, save() {}, show(view, message, html) { views.push({ view, message, html }); },
    toast() {}, esc: value => String(value), clamp: (value, min, max) => Math.max(min, Math.min(max, value)), homePower: () => true, homeWater: () => true,
    H() {}, news() {}, payFunds() { return ''; }
  });
  runInContext(source + '\nthis.HOME=HOME;', context);
  return { context, views, home: context.HOME };
}

test('purchased appliances can be moved and each one has a management action', () => {
  const { context, views, home } = homeContext();
  const first = home.buyHomeItem('nevera', 'casa_barrio', false);
  const second = home.buyHomeItem('tv_smart', 'casa_barrio', false);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  const prop = home.ensure().props.casa_barrio;
  assert.equal(prop.placed.length, 2);
  assert.equal(home.moveItem('casa_barrio', first.uid, 'cocina').ok, true);
  assert.equal(prop.placed.find(p => p.uid === first.uid).roomId, 'cocina');
  home.openMyHomeDlg('casa_barrio');
  const labels = views.at(-1).view.o().map(option => option[0]);
  assert.ok(labels.some(label => label.includes('Nevera Doméstica')));
  assert.ok(labels.some(label => label.includes('Televisor Smart')));
  assert.equal(context.S.homeSys.storage.length, 0);
});

test('an appliance bought at a physical store appears as an interactive object at home', () => {
  const { context, home } = homeContext();
  context.FLOORS = { casa_barrio: { zones: [
    { x: -8, z: -5, w: 6, d: 6 }, { x: -2, z: -5, w: 4, d: 6 }, { x: 2, z: -5, w: 6, d: 6 }
  ], st: [] } };
  const start = stateSource.indexOf('const APPLIANCES=');
  const end = stateSource.indexOf('function useAppliance(', start);
  runInContext(stateSource.slice(start, end), context);
  assert.match(runInContext("buyAppliance('lavadora')", context), /Compraste e instalaste/);
  const object = home.floorObjects('casa_barrio').find(o => o.n === 'Lavadora Automática');
  assert.ok(object);
  assert.match(object.o()[0][1](), /lavado completado/);
  assert.ok(object.o().some(([label]) => label.includes('Gestionar')));
});

test('legacy purchases become physical furniture and stay interactive', () => {
  const { context, home } = homeContext();
  context.S.appliances = { cafetera: 1, tv: 1 };
  context.FLOORS = { casa_barrio: { zones: [
    { x: -8, z: -5, w: 6, d: 6 }, { x: -2, z: -5, w: 4, d: 6 }, { x: 2, z: -5, w: 6, d: 6 }
  ], st: [] } };
  const prop = home.ensure().props.casa_barrio;
  assert.equal(prop.placed.length, 2);
  const physical = home.floorObjects('casa_barrio');
  assert.equal(physical.length, 2);
  assert.ok(physical.every(object => object.o().some(action => action[0].includes('Gestionar'))));
  home.ensure();
  assert.equal(prop.placed.length, 2);
});

test('CeroShop appliance deliveries become visible and usable objects at their destination', () => {
  const { context, home } = homeContext();
  context.FLOORS = { casa_barrio: { zones: [
    { x: -8, z: -5, w: 6, d: 6 }, { x: -2, z: -5, w: 4, d: 6 }, { x: 2, z: -5, w: 6, d: 6 }
  ], st: [] } };
  const start = physicalSource.indexOf('  receiveOnlinePackage(orderId){');
  const end = physicalSource.indexOf('  // =========================================================================', start);
  runInContext(`this.PHYS={ensure(){return S.phys},${physicalSource.slice(start, end)}};`, context);
  const orders = [
    ['smart_tv', 'tv_smart'], ['abanico_pedestal', 'abanico_pedestal'],
    ['aire_acondicionado', 'aire_ac'], ['microondas', 'microondas']
  ];
  context.S.phys = { onlineOrders: orders.map(([itemId], index) => ({
    id: `pkg_${index}`, itemId, kind: 'appliance', destProp: 'casa_barrio',
    status: 'en_reparto', etaDay: 1
  })), deliveriesDone: [] };
  for (const [index, [, itemId]] of orders.entries()) {
    assert.equal(context.PHYS.receiveOnlinePackage(`pkg_${index}`).ok, true);
    const placed = home.ensure().props.casa_barrio.placed.find(p => p.itemId === itemId);
    assert.ok(placed, `${itemId} must be installed`);
    const object = home.floorObjects('casa_barrio').find(o => o.n === runInContext(`HOME_CATALOG.${itemId}.n`, context));
    assert.ok(object, `${itemId} must be visible in the room`);
    assert.ok(object.o().some(([label]) => label.includes('Usar')));
    assert.ok(object.o().some(([label]) => label.includes('Gestionar')));
  }
  assert.equal(context.PHYS.receiveOnlinePackage('pkg_0').ok, false);
});

test('older CeroShop packages in storage can still be placed physically', () => {
  const { context, home } = homeContext();
  context.S.phys = { onlineOrders: [{ id: 'pkg_old', destProp: 'casa_barrio' }] };
  context.S.homeSys.storage.push({ id: 'smart_tv', fromOrder: 'pkg_old', boughtDay: 1 });
  const entry = home.ensure().storage[0];
  assert.equal(entry.itemId, 'tv_smart');
  assert.equal(entry.propId, 'casa_barrio');
  assert.equal(home.placeStoredItem(0, 'casa_barrio', 'sala').ok, true);
  assert.equal(home.ensure().props.casa_barrio.placed[0].itemId, 'tv_smart');
});

test('storage is tied to its home and placement never consumes an item without room', () => {
  const { context, home } = homeContext();
  const prop = home.ensure().props.casa_barrio;
  prop.rooms = [{ id: 'sala', n: 'Sala', w: 1, d: 1 }];
  const purchased = home.buyHomeItem('nevera', 'casa_barrio', false);
  assert.equal(purchased.ok, true);
  assert.equal(purchased.uid, null);
  assert.equal(context.S.homeSys.storage[0].propId, 'casa_barrio');
  assert.equal(home.placeStoredItem(0, 'casa_barrio', 'sala').ok, false);
  assert.equal(context.S.homeSys.storage.length, 1);
  prop.rooms = [{ id: 'sala', n: 'Sala', w: 4, d: 4 }];
  assert.equal(home.placeStoredItem(0, 'casa_barrio', 'sala').ok, true);
  assert.equal(context.S.homeSys.storage.length, 0);
  assert.equal(prop.placed.length, 1);
});

test('owned homes and completed expansions remain visible', () => {
  const { context, views, home } = homeContext();
  context.S.worldExp = { homes: { lomasOwn: 1 } };
  const props = home.ensure().props;
  props.casa_puerto.role = 'owner';
  props.casa_puerto.expansions.push('galeria_ext');
  home.openMyHomeDlg('casa_barrio');
  assert.ok(views.at(-1).view.o().some(option => option[0].includes('Casa Familiar del Muelle')));
  assert.match(views.at(-1).html, /Residencial Colina Verde/);
  home.openExpansionsDlg('casa_puerto');
  assert.match(views.at(-1).html, /Galería Frontal Caribeña/);
  assert.match(views.at(-1).html, /class="storefront"/);
  home.openExpansionsDlg('casa_puerto','balcon');
  assert.match(views.at(-1).html, /data-home-expansion-item="balcon"/);
  assert.match(views.at(-1).html, /data-home-expansion="balcon"/);
  home.openShopDlg('clima',false,'casa_barrio','abanico_pedestal');
  assert.match(views.at(-1).html, /data-home-item="abanico_pedestal"/);
  assert.match(views.at(-1).html, /data-home-buy="abanico_pedestal"/);
});

test('business panel shows every owned local, home, and completed expansion', () => {
  const views = [];
  const S = { d: 1, m: 10000, grid: { watCut: 0, fairMode: 0 }, biz: { type: '' }, worldExp: { homes: { ensancheOwn: 1 } }, bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [], AM: [], PM: 1, BLK: false, DINFO: {}, pl: { x: 0, z: 0 },
    HOME: { ensure: () => ({ props: { casa_puerto: { id: 'casa_puerto', n: 'Casa del Muelle', role: 'owner', expansions: ['galeria_ext'], value: 22000 } } }), openMyHomeDlg() {} },
    show(view, message, html) { views.push({ view, message, html }); }, esc: value => String(value),
    save() {}, msg() {}, H() {}, distAt: () => 'barrio', hasPower: () => false });
  runInContext(businessSource + '\nthis.BIZ_ECO=BIZ_ECO;', context);
  const eco = context.BIZ_ECO;
  const list = Object.values(eco.ensure().businesses);
  for (const b of list.slice(0, 2)) b.owner = 'Jugador';
  assert.equal(eco.expandBusiness(list[0].id, 'ampliar_local').includes('Expansión'), true);
  eco.openManagerDlg('mis_negocios', list[0].id);
  assert.match(views.at(-1).html, /Casa del Muelle/);
  assert.match(views.at(-1).html, /Condominio Brisas del Sur/);
  assert.match(views.at(-1).html, /Ampliación del local/);
  assert.ok(views.at(-1).view.o().some(option => option[0].includes(list[1].name)));

  // Proveedores tab renders active supplier, order packages, and island supplier directory
  eco.openManagerDlg('proveedores', list[0].id);
  assert.match(views.at(-1).html, /PROVEEDORES Y ABASTECIMIENTO/);
  assert.match(views.at(-1).html, /data-biz-supply-qty="10"/);
  assert.match(views.at(-1).html, /Red de proveedores de Isla Cero/);
});

test('home menu requires physical presence to operate installed equipment or place stored furniture', () => {
  const { context, views, home } = homeContext();
  context.upFloor = null; // Outside the home
  home.buyHomeItem('abanico_pedestal', 'casa_barrio', false);
  const uid = home.ensure().props.casa_barrio.placed[0].uid;
  home.openItemDlg('casa_barrio', uid);
  assert.match(views.at(-1).html, /REMOTO/);
  assert.equal(views.at(-1).view.o().some(([label]) => /Mover a|Girar|Encender|Apagar/.test(label)), false);

  context.upFloor = { id: 'casa_barrio' }; // Physically inside
  home.openItemDlg('casa_barrio', uid);
  assert.match(views.at(-1).html, /PRESENTE/);
  assert.equal(views.at(-1).view.o().some(([label]) => /Girar 90°/.test(label)), true);
});
