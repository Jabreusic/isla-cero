import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const homeSource = readFileSync(new URL('../js/20-home-system.js', import.meta.url), 'utf8');
const infoSource = readFileSync(new URL('../js/33-info-institutions.js', import.meta.url), 'utf8');
const businessSource = readFileSync(new URL('../js/18-business-ecosystem.js', import.meta.url), 'utf8');
const lifeSource = readFileSync(new URL('../js/17-life-network.js', import.meta.url), 'utf8');

function homeWorld() {
  let power = true;
  const S = { d: 1, m: 5000, e: 50, home: { ownBarrio: 1 },
    homeSys: { props: {}, storage: [], deliveries: [] }, appliances: {}, fridge: [], foodFresh: {} };
  const context = createContext({ S, BLK: false, save() {}, H() {}, news() {},
    clamp: (x, a, b) => Math.max(a, Math.min(b, x)), homePower: () => power, homeWater: () => true });
  runInContext(homeSource, context);
  return { S, home: runInContext('HOME', context), setPower: value => { power = value; } };
}

test('91: una nevera comprada no enciende sin electricidad y vuelve a funcionar con luz', () => {
  const { home, setPower } = homeWorld();
  const purchase = home.buyHomeItem('nevera', 'casa_barrio', false);
  assert.equal(purchase.ok, true);
  setPower(false);
  assert.equal(home.toggleAppliance('casa_barrio', purchase.uid, { on: true }).ok, false);
  assert.equal(home.powerLoadWatts('casa_barrio'), 0);
  setPower(true);
  assert.equal(home.toggleAppliance('casa_barrio', purchase.uid, { on: true }).ok, true);
  assert.equal(home.powerLoadWatts('casa_barrio'), 280);
});

test('93 y 95: equipos físicos suman consumo y el abanico mejora el confort térmico', () => {
  const { home } = homeWorld();
  const before = home.comfortReport('casa_barrio');
  const fan = home.buyHomeItem('abanico_pedestal', 'casa_barrio', false);
  assert.equal(fan.ok, true);
  assert.equal(home.toggleAppliance('casa_barrio', fan.uid, { on: true, speed: 1 }).ok, true);
  const after = home.comfortReport('casa_barrio');
  assert.ok(after.temp > before.temp);
  const tv = home.buyHomeItem('tv_smart', 'casa_barrio', false);
  assert.equal(tv.ok, true);
  const wattsBefore = home.powerLoadWatts('casa_barrio');
  assert.equal(home.toggleAppliance('casa_barrio', tv.uid, { on: true }).ok, true);
  assert.equal(home.powerLoadWatts('casa_barrio') - wattsBefore, 110);
});

test('101 y 102: un aviso falso se cierra sin reparación y los duplicados comparten orden', () => {
  const S = { d: 1 };
  const infrastructure = { power: { thermo: { fault: 0 }, substations: { barrio: { status: 'ok', health: 90 } } },
    water: { plant: { fault: 0 }, reservoirs: {} }, net: { dataCenter: { fault: 0 }, nodes: {} }, companies: { ceroenergia: { budget: 200, employees: 5 } } };
  const context = createContext({ S, DINFO: { barrio: { n: 'Barrio Sur' } }, news() {},
    INFRA: { ensure: () => infrastructure } });
  runInContext(infoSource, context);
  const gov = runInContext('INFO_GOV', context);
  const before = gov.ensure().workOrders.length;
  gov.reportPublicFault('electricidad', 'barrio');
  assert.equal(gov.reportPublicFault('electricidad', 'barrio').duplicate, true);
  assert.equal(gov.ensure().reports.length, 1);
  assert.equal(gov.ensure().workOrders.length, before + 1);
  assert.equal(gov.ensure().workOrders[0].status, 'pendiente');
  S.d = 2;
  gov.dailyTick();
  assert.equal(gov.ensure().reports[0].status, 'no_confirmado');
  assert.equal(gov.ensure().workOrders[0].status, 'cancelada');
  assert.equal(infrastructure.companies.ceroenergia.employees, 5);
});

test('137: la compra de comida y agua cambia hambre, sed y dinero de la misma persona', () => {
  const npc = { n: 'Vecina en crisis', x: 0, z: 0, L: { m: 120, h: 12, thirst: 9, hp: 90 } };
  const S = { d: 1, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [npc], AM: [], PM: 1, BLK: false, DINFO: {},
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  const before = { cash: npc.L.m, hunger: npc.L.h, thirst: npc.L.thirst };
  S.d = 2;
  eco.dailyTick();
  assert.ok(npc.L.m < before.cash);
  assert.ok(npc.L.h > before.hunger);
  assert.ok(npc.L.thirst > before.thirst);
});

test('137: una trabajadora despedida busca plaza y conserva una trayectoria de 30 días sin dinero externo', t => {
  const npc = { n: 'Trabajadora en crisis', x: 0, z: 0,
    L: { m: 30, h: 65, thirst: 65, hp: 90, e: 80 } };
  const S = { d: 1, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [npc], AM: [], PM: 1, BLK: false, DINFO: {},
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  const rosa = S.bizEco.businesses.wb_rosa;
  rosa.employees.push({ name: npc.n, role: 'dependiente', wage: 16, exp: 10,
    productivity: 1, morale: 80, absentToday: 0 });
  const record = eco.laborRecord(npc.n);
  record.status = 'employed'; record.businessId = rosa.id;
  rosa.cash = -200; rosa.consecutiveLossDays = 3;
  const snapshots = [];
  for (let day = 2; day <= 31; day++) {
    S.d = day;
    eco.dailyTick();
    if ([2, 3, 10, 20, 31].includes(day)) snapshots.push({ day,
      cash: npc.L.m, hunger: npc.L.h, thirst: npc.L.thirst,
      work: record.status, employer: record.businessId || '' });
  }
  assert.equal(snapshots[0].work, 'unemployed');
  assert.equal(snapshots[1].work, 'employed');
  assert.ok(snapshots.every(x => Number.isFinite(x.cash) && x.cash >= 0));
  t.diagnostic(JSON.stringify(snapshots));
});

test('81 y 83: precio de PC$1 y salario triple se cargan al negocio real', () => {
  const S = { d: 1, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [], AM: [], PM: 1, BLK: false, DINFO: {},
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  const shop = S.bizEco.businesses.wb_rosa;
  shop.owner = 'Jugador';
  assert.match(eco.setPlayerPrice(shop.id, 1 / 11), /PC\$1/);
  assert.equal(eco.chooseBusinessForNeed('Vecina', 'alimentos', 'barrio', 1)?.price, 1);
  const worker = shop.employees[0];
  const baseline = worker.wage;
  assert.match(eco.setPlayerWage(shop.id, worker.name, 3), /cobrará/);
  assert.equal(worker.wage, baseline * 3);
});

test('138: un rival NPC baja su precio al perder clientes frente a otro colmado', () => {
  const S = { d: 2, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [], AM: [], PM: 1, BLK: false, DINFO: {},
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {},
    INFRA: { _inited: true, getBuildingPowerState: () => ({ hasPower: true }) } });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  eco.supplyConditions = biz => {
    const supplier = S.bizEco.suppliers[({ colmado: 'dist_alimentos' })[biz.type] || 'dist_general'];
    return { unitCost: supplier.unitCost, transportFee: supplier.transportFee, deliveryDays: 1 };
  };
  const rival = S.bizEco.businesses.wb_nuevo;
  const winner = S.bizEco.businesses.wb_rosa;
  winner.priceMult = .7;
  winner.register.ledger.unshift({ served: 10 });
  rival.register.ledger.unshift({ served: 0 });
  const before = rival.priceMult;
  eco.dailyTick();
  assert.ok(rival.priceMult < before);
  assert.ok(rival.basePriceMult < 1.08);
});

test('115: el pedido online conserva la dirección original tras cambiar de casa', () => {
  const { S, home } = homeWorld();
  const purchase = home.buyHomeItem('tv_smart', 'casa_barrio', true);
  assert.equal(purchase.ok, true);
  assert.equal(home.ensure().props.casa_barrio.placed.length, 0);
  S.home.ownApto = 1;
  home.ensure();
  S.d = 3;
  home.dailyTick();
  const order = home.ensure().deliveries.find(d => d.id === purchase.deliveryId);
  assert.equal(order.propId, 'casa_barrio');
  assert.equal(order.status, 'entregado');
  assert.equal(home.ensure().props.casa_barrio.placed.some(p => p.itemId === 'tv_smart'), true);
  assert.equal(home.ensure().props.apto_ciudad.placed.some(p => p.itemId === 'tv_smart'), false);
});

test('137: empleo y vivienda de una persona avanzan juntos sin ingreso artificial', t => {
  const home = { buildingId: 'casa_barrio', floorId: 'cuarto_p2', name: 'Cuarto', district: 'barrio' };
  const npc = { n: 'Trabajadora con alquiler', x: 0, z: 0, vis: 1,
    settlement: { home }, L: { m: 20, h: 50, thirst: 50, hp: 90, e: 80 } };
  const S = { d: 1, t: 720, m: 0, met: {}, rel: {}, social: { allies: [], enemies: [], partner: '' },
    life: { inited: 1, profiles: {}, knowledge: {}, rels: {}, memories: [], posts: [],
      newsPortal: [], chats: {}, rumors: [], rep: {}, following: [], blocked: [] },
    grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [npc], AM: [], PM: 1, BLK: false,
    DINFO: { barrio: { n: 'Barrio Sur' } }, pp: n => [n.x, n.z],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  runInContext(lifeSource, context);
  const eco = runInContext('BIZ_ECO', context);
  const life = runInContext('LIFE', context);
  eco.ensure();
  const snapshots = [];
  for (let day = 1; day <= 30; day++) {
    S.d = day;
    eco.dailyTick();
    life.economicTick(true);
    if ([1, 4, 10, 30].includes(day)) snapshots.push({ day, cash: npc.L.m,
      housing: life.economicRecord(npc.n).housingStatus || 'alojado',
      work: eco.laborRecord(npc.n).status });
  }
  assert.equal(snapshots.length, 4);
  assert.ok(snapshots.every(x => Number.isFinite(x.cash) && x.cash >= 0));
  t.diagnostic(JSON.stringify(snapshots));
});

test('124: un cliente espera cuando se agota la atención y vuelve a comprar al día siguiente', () => {
  const npc = { n: 'Cliente paciente', x: 0, z: 0, L: { m: 100, h: 10, thirst: 80, hp: 90 } };
  const S = { d: 1, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const context = createContext({ S, NP: [npc], AM: [], PM: 1, BLK: false, DINFO: {},
    distAt: () => 'barrio', hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  const shop = S.bizEco.businesses.wb_rosa;
  Object.values(S.bizEco.businesses).forEach(b => { if (b !== shop) b.status = 'closed'; });
  shop.employees = [];
  shop._servedToday = 6;
  const chosen = eco.chooseBusinessForNeed(npc.n, 'alimentos', 'barrio', npc.L.m);
  assert.equal(eco.executeNpcPurchase(npc.n, 'alimentos', chosen).reason, 'saturado_personal');
  assert.equal(shop.queue[0].name, npc.n);
  S.d = 2;
  eco.dailyTick();
  assert.equal(shop.queue.length, 0);
  assert.ok(shop.stats.customersServed > 0);
});

test('137 y 139: una trabajadora y su barrio avanzan 90 días con capital inicial finito', t => {
  const home = { buildingId: 'casa_barrio', floorId: 'cuarto_p2', name: 'Cuarto', district: 'barrio' };
  const worker = { n: 'Trabajadora del barrio', x: 0, z: 0, vis: 1,
    settlement: { home }, L: { m: 15, h: 70, thirst: 70, hp: 90, e: 80 } };
  const neighbors = Array.from({ length: 45 }, (_, i) => ({ n: `Cliente ${i}`, x: 0, z: 0,
    L: { m: 450, h: 60, thirst: 65, hp: 90, e: 80 } }));
  const owners = ['Doña Rosa', 'Tito, colmadero', 'Chef Marcos', 'Don Ernesto',
    'Ing. Valdés', 'Chino, mecánico', 'Maestro Tito', 'Doña Milagros', 'Doña Elsa, cajera']
    .map(n => ({ n, x: 0, z: 0, L: { m: 80, h: 65, thirst: 65, hp: 90, e: 80 } }));
  const S = { d: 1, t: 720, m: 0, met: {}, rel: {}, social: { allies: [], enemies: [], partner: '' },
    life: { inited: 1, profiles: {}, knowledge: {}, rels: {}, memories: [], posts: [],
      newsPortal: [], chats: {}, rumors: [], rep: {}, following: [], blocked: [] },
    grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {}, npcNeeds: {},
      suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const math = Object.create(Math); math.random = () => .9;
  const context = createContext({ S, NP: [worker, ...neighbors, ...owners], AM: [], Math: math,
    PM: 1, BLK: false, DINFO: { barrio: { n: 'Barrio Sur' } }, pp: n => [n.x, n.z],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)), distAt: () => 'barrio',
    hasPower: () => true, save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  runInContext(lifeSource, context);
  const eco = runInContext('BIZ_ECO', context), life = runInContext('LIFE', context);
  eco.ensure();
  const rosa = S.bizEco.businesses.wb_rosa;
  rosa.employees.push({ name: worker.n, role: 'dependiente', wage: 16, exp: 10,
    productivity: 1, morale: 80, absentToday: 0 });
  rosa.cash = -300; rosa.consecutiveLossDays = 3;
  const snapshots = [];
  for (let day = 1; day <= 90; day++) {
    S.d = day;
    eco.dailyTick();
    life.economicTick(true);
    if ([1, 4, 10, 20, 30, 60, 90].includes(day)) snapshots.push({ day, cash: worker.L.m,
      housing: life.economicRecord(worker.n).housingStatus || 'alojado',
      work: eco.laborRecord(worker.n).status,
      employer: eco.laborRecord(worker.n).businessId,
      openShops: Object.values(S.bizEco.businesses).filter(b => b.status === 'open').length });
  }
  assert.equal(snapshots.length, 7);
  assert.equal(snapshots[4].housing, 'alojado');
  assert.equal(snapshots[4].work, 'employed');
  assert.ok(snapshots[4].cash > snapshots[0].cash);
  t.diagnostic(JSON.stringify(snapshots));
});

test('127 y 138: las ganancias de un comercio NPC circulan hacia su propietaria', () => {
  const owner = { n: 'Doña Rosa', x: 0, z: 0, L: { m: 0, h: 100, thirst: 100, hp: 100 } };
  const buyers = Array.from({ length: 24 }, (_, i) => ({ n: `Comprador ${i}`, x: 0, z: 0,
    L: { m: 100, h: 25, thirst: 90, hp: 100 } }));
  const S = { d: 2, m: 0, grid: {}, biz: { type: '' }, bizEco: { inited: 0, businesses: {},
    npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const math = Object.create(Math); math.random = () => .9;
  const context = createContext({ S, NP: [owner, ...buyers], AM: [], PM: 1, BLK: false,
    DINFO: {}, Math: math, distAt: () => 'barrio', hasPower: () => true,
    save() {}, msg() {}, H() {} });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  Object.values(S.bizEco.businesses).forEach(b => { if (b.id !== 'wb_rosa') b.status = 'closed'; });
  S.bizEco.npcNeeds[owner.n] = { alimentos: 0, bebidas: 0, comida_prep: 0, agua: 0,
    higiene: 0, materiales: 0, reparacion_tech: 0, auto_serv: 0, farmacia: 0, ropa: 0,
    budget: 0, dist: 'barrio' };
  eco.dailyTick();
  const shop = S.bizEco.businesses.wb_rosa;
  assert.ok(shop.register.ledger[0].draw > 0);
  assert.ok(owner.L.m >= shop.register.ledger[0].draw);
});
