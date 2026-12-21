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

test('empty home clears starter furniture from collision and interaction lists only', () => {
  const {context,home}=homeContext();
  const desk={k:'desk'},door={k:'door'},own={k:'tv',homeFixture:'casa_barrio'};
  desk._collisionRect=[1,2,3,4];
  context.B=[{int:{id:'casa_barrio',st:[desk,door,own]}}];
  context.ST=[desk,door,own];
  context.MOBJ=[desk,own];
  context.CO=[desk._collisionRect,{modelOwner:own}];
  home.stripStarterFurniture('casa_barrio');
  assert.deepEqual(context.ST,[door,own]);
  assert.deepEqual(context.MOBJ,[own]);
  assert.deepEqual(context.CO,[{modelOwner:own}]);
});

test('phone routes to the entrance and tracks the parked car', () => {
  const {context,home}=homeContext();
  home.ensure();
  context.B=[{x:10,z:20,w:8,d:6,int:{id:'casa_barrio',entrySide:'west'}}];
  context.S.car=1;
  context.pl={x:0,z:0};
  context.VH=[{t:'car',x:12,z:18}];
  const ui=readFileSync(new URL('../js/06-ui.js', import.meta.url),'utf8');
  runInContext(ui.slice(ui.indexOf('function phonePersonalPlaces'),ui.indexOf('function phoneMapAllPlaces')),context);
  assert.equal(context.phoneMapPlace('home_casa_barrio').x,5.3);
  context.VH[0].x=33;
  assert.equal(context.phoneMapPlace('vehicle_car').x,33);
});

test('manually placed TV changes channels and furniture has no power switch',()=>{
  const {context,home}=homeContext();
  context.S.news=[];context.S.e=20;
  const tv={itemId:'smart_tv',uid:'decor_tv'};
  const watch=home.decorActions('casa_barrio',tv)[0];
  assert.match(watch[0],/televisión/);
  assert.match(watch[1](),/Viendo/);
  assert.equal(tv.channel,1);
  assert.equal(home.decorActions('casa_barrio',{itemId:'sofa'}).length,0);
});

test('automatic home layout groups appliances by room and keeps the entrance clear', () => {
  const {context, home} = homeContext();
  context.FLOORS = {casa_barrio: {
    w: 12, d: 8, entrySide: 'north', zones: [
      {x: -6, z: -4, w: 4, d: 6, lb: 'Cocina'},
      {x: -2, z: -4, w: 4, d: 6, lb: 'Baño'},
      {x: 2, z: -4, w: 4, d: 6, lb: 'Sala'},
      {x: -6, z: 2, w: 12, d: 2, lb: 'Pasillo'}
    ], st: [{k: 'stove', x: -5, z: -3, w: 1, d: .8, sol: 1}]
  }};
  const property = home.ensure().props.casa_barrio;
  property.role = 'owner';
  property.placed.push(
    {uid: 'fridge', itemId: 'nevera', roomId: 'sala', rot: 0},
    {uid: 'washer', itemId: 'lavadora', roomId: 'sala', rot: 0},
    {uid: 'sofa', itemId: 'sofa', roomId: 'sala', rot: 0}
  );
  const objects = home.floorObjects('casa_barrio');
  assert.equal(objects.length, 3);
  assert.ok(objects.find(o => o.homeItemId === 'nevera').x < -2);
  assert.ok(Math.abs(objects.find(o => o.homeItemId === 'lavadora').x) < 2);
  assert.ok(objects.find(o => o.homeItemId === 'sofa').x > 2);
  assert.ok(objects.every(o => o.z < 2));
  const fridge = objects.find(o => o.homeItemId === 'nevera');
  assert.ok(Math.abs(fridge.x + 5) >= (fridge.w + 1) / 2 ||
    Math.abs(fridge.z + 3) >= (fridge.d + .8) / 2);
  for (let i = 0; i < objects.length; i++) for (let j = i + 1; j < objects.length; j++) {
    const a = objects[i], b = objects[j];
    assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 ||
      Math.abs(a.z - b.z) >= (a.d + b.d) / 2);
  }
  property.placed[0].worldX = 4.2;
  property.placed[0].worldZ = -1.3;
  property.placed[0].worldPropId = 'casa_barrio';
  assert.equal(home.floorObjects('casa_barrio').find(o => o.homeItemId === 'nevera').x, 4.2);
});

test('beds prefer the bedroom while sofas prefer the living area', () => {
  const {context} = homeContext();
  const result = runInContext(`({
    bed: homeOrganizedSpot([
      {x:-5,z:-3,w:5,d:6,lb:'Dormitorio'},
      {x:0,z:-3,w:5,d:6,lb:'Sala'}
    ],[],1.8,1.3,{category:homeVisualCategory(HOME_CATALOG.cama_basica)}),
    sofa: homeOrganizedSpot([
      {x:-5,z:-3,w:5,d:6,lb:'Dormitorio'},
      {x:0,z:-3,w:5,d:6,lb:'Sala'}
    ],[],1.8,.9,{category:homeVisualCategory(HOME_CATALOG.sofa)})
  })`, context);
  assert.ok(result.bed.x < 0);
  assert.ok(result.sofa.x > 0);
});

test('street-level home keeps an open route from its door to grouped furniture', () => {
  const {context, home} = homeContext();
  context.B = [{x: 0, z: 0, w: 9, d: 6, int: {id: 'casa_barrio', dw: 2,
    st: [{k: 'stove', x: -.7, z: -1.5, w: .9, d: .8, sol: 1}]}}];
  context.ST = [];
  const property = home.ensure().props.casa_barrio;
  property.role = 'owner';
  property.placed.push(
    {uid: 'bed', itemId: 'cama_basica', roomId: 'sala', rot: 0},
    {uid: 'fridge', itemId: 'nevera', roomId: 'sala', rot: 0},
    {uid: 'sofa', itemId: 'sofa', roomId: 'sala', rot: 0}
  );
  home.syncGroundHomeObjects('casa_barrio');
  const placed = context.B[0].int.st.filter(o => o.homeItemId);
  assert.equal(placed.length, 3);
  assert.ok(placed.find(o => o.homeItemId === 'cama_basica').x < -1.5);
  assert.ok(Math.abs(placed.find(o => o.homeItemId === 'nevera').x) < 1.5);
  assert.ok(placed.find(o => o.homeItemId === 'sofa').x > 1.5);
  assert.ok(placed.every(o => Math.abs(o.x) >= 1.4 || o.z + o.d / 2 < 1.4));
});

test('purchased appliances can be moved and each one has a management action', () => {
  const { context, views, home } = homeContext();
  const first = home.buyHomeItem('nevera', 'casa_barrio', false);
  const second = home.buyHomeItem('tv_smart', 'casa_barrio', false);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  const prop = home.ensure().props.casa_barrio;
  assert.equal(prop.placed.length, 2);
  prop.placed.find(p => p.uid === first.uid).worldX = 3.2;
  prop.placed.find(p => p.uid === first.uid).worldZ = 1.1;
  prop.placed.find(p => p.uid === first.uid).worldPropId = 'casa_barrio';
  assert.equal(home.moveItem('casa_barrio', first.uid, 'cocina').ok, true);
  assert.equal(prop.placed.find(p => p.uid === first.uid).roomId, 'cocina');
  assert.equal(prop.placed.find(p => p.uid === first.uid).worldX, undefined);
  home.openMyHomeDlg('casa_barrio');
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.match(views.at(-1).html, /Nevera Doméstica/);
  assert.match(views.at(-1).html, /Televisor Smart/);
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
  assert.match(views.at(-1).html, /Casa Familiar del Muelle/);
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
  assert.match(views.at(-1).html, /class="storefront"/);
  assert.match(views.at(-1).html, /Casa del Muelle/);
  assert.match(views.at(-1).html, /Condominio Brisas del Sur/);
  assert.match(views.at(-1).html, /Ampliación del local/);
  assert.ok(views.at(-1).html.includes(list[1].name));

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
  assert.equal(/Girar 90°/.test(views.at(-1).html), false);

  context.upFloor = { id: 'casa_barrio' }; // Physically inside
  home.openItemDlg('casa_barrio', uid);
  assert.match(views.at(-1).html, /PRESENTE/);
  assert.match(views.at(-1).html, /Girar 90°/);
});
