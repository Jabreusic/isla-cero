import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const infraSource = readFileSync(new URL('../js/30-infra-economy.js', import.meta.url), 'utf8');
const businessSource = readFileSync(new URL('../js/18-business-ecosystem.js', import.meta.url), 'utf8');
const lifeSource = readFileSync(new URL('../js/17-life-network.js', import.meta.url), 'utf8');
const crimeSource = readFileSync(new URL('../js/19-criminal-ecosystem.js', import.meta.url), 'utf8');
const institutionsSource = readFileSync(new URL('../js/33-info-institutions.js', import.meta.url), 'utf8');
const urbanSource = readFileSync(new URL('../js/12-city-alive.js', import.meta.url), 'utf8');
const vehicleSource = readFileSync(new URL('../js/22-vehicles-world.js', import.meta.url), 'utf8');

function rng(seed) {
  let state = seed >>> 0;
  return () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function infraWorld(seed = 1) {
  const S = { d: 1, t: 720, m: 0, bill: 0 };
  const math = Object.create(Math);
  math.random = rng(seed);
  const context = createContext({ S, Math: math, RAIN: 0, BLK: false, PM: 1,
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    news() {}, msg() {}, toast() {}, save() {} });
  runInContext(infraSource, context);
  const infra = runInContext('INFRA', context);
  infra.init();
  return { S, infra, context };
}

function businessWorld(seed, population = 12) {
  const S = { d: 1, m: 10000, grid: { watCut: 0, fairMode: 0 }, biz: { type: '' },
    bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] } };
  const NP = Array.from({ length: population }, (_, i) => ({ n: `Vecino ${i}`, x: 0, z: 0,
    L: { m: 600, h: 65, thirst: 70 } }));
  const math = Object.create(Math);
  math.random = rng(seed);
  const context = createContext({ S, NP, AM: [], PM: 1, BLK: false, DINFO: {}, Math: math,
    save() {}, msg() {}, H() {}, distAt() { return 'barrio'; }, hasPower() { return true; } });
  runInContext(businessSource, context);
  const eco = runInContext('BIZ_ECO', context);
  eco.ensure();
  return { S, NP, eco, context };
}

function crimeWorld() {
  const S = { d: 1, t: 720, eco: { heat: { barrio: 0 } },
    crim: { inited: 0, cases: [], stolenItems: [], heists: [], npcRecords: {},
      playerRecord: { convictions: 0, status: 'respetado' }, victimLog: [] } };
  const NP = [{ n: 'El Flaco', L: { m: 5 }, x: 0, z: 0 },
    { n: 'Carmen', L: { m: 100 }, x: 1, z: 0 }];
  const context = createContext({ S, NP, AM: [], clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: () => 'barrio', ECO: { addHeat(d, value) { S.eco.heat[d] += value; }, biz() { return {}; } },
    save() {}, msg() {} });
  runInContext(crimeSource, context);
  return { S, NP, crime: runInContext('CRIM', context), context };
}

test('56: fallo de central propaga cortes, bombeo, telecom y deterioro', t => {
  const { S, infra } = infraWorld();
  const world = infra.ensure();
  world.power.thermo.fault = 1;
  S.t = 1320;
  infra.updatePower(12);
  infra.updateWater(12);
  infra.updateTelecom(12);
  infra.updateFuelAndShops(12);
  const cut = Object.values(world.power.substations).filter(s => s.status === 'corte_rotativo');
  assert.ok(cut.length >= 2);
  assert.equal(world.water.plant.powered, 0);
  assert.equal(world.net.nodes.barrio.status, 'caido');
  assert.ok(world.shops.rosa.spoiledTotal > 0);
  assert.equal(infra.getBuildingPowerState('clinica', 'barrio').mode, 'generador');
  assert.equal(infra.getBuildingPowerState('rosa', 'barrio').hasPower, false);
  t.diagnostic(JSON.stringify({ districtsCut: cut.length, waterPlantPowered: world.water.plant.powered,
    barrioNet: world.net.nodes.barrio.status, spoiledRosa: world.shops.rosa.spoiledTotal,
    clinicPower: infra.getBuildingPowerState('clinica', 'barrio').mode }));
});

test('60 parcial: economía de NPCs avanza 365 días con dos semillas', t => {
  const summaries = [11, 29].map(seed => {
    const { S, NP, eco } = businessWorld(seed);
    const snapshots = [];
    for (let day = 1; day <= 365; day++) {
      S.d = day;
      eco.dailyTick();
      if ([1, 30, 90, 180, 365].includes(day)) {
        const businesses = Object.values(S.bizEco.businesses);
        snapshots.push({ day, open: businesses.filter(b => b.status === 'open').length,
          closed: businesses.filter(b => b.status === 'closed').length,
          meanCash: Math.round(businesses.reduce((sum, b) => sum + b.cash, 0) / businesses.length),
          npcCash: Math.round(NP.reduce((sum, n) => sum + n.L.m, 0) / NP.length) });
      }
    }
    assert.equal(S.bizEco.lastDailyD, 365);
    assert.ok(Object.values(S.bizEco.businesses).every(b => Number.isFinite(b.cash) && b.invStored >= 0 && b.invDisplayed >= 0));
    assert.ok(NP.every(n => Number.isFinite(n.L.m) && n.L.m >= 0));
    return snapshots;
  });
  assert.equal(summaries.length, 2);
  t.diagnostic(JSON.stringify(summaries));
});

test('60: sensibilidad a población e ingreso continuo de NPCs', t => {
  const { S, eco, NP } = businessWorld(11, 100);
  const summary = [];
  for (let day = 1; day <= 365; day++) {
    S.d = day;
    if (day > 1) NP.forEach(n => { n.L.m += 43; });
    eco.dailyTick();
    if ([1, 30, 90, 180, 365].includes(day)) summary.push({ day,
      open: Object.values(S.bizEco.businesses).filter(b => b.status === 'open').length,
      closed: Object.values(S.bizEco.businesses).filter(b => b.status === 'closed').length });
  }
  t.diagnostic(JSON.stringify(summary));
  assert.equal(S.bizEco.lastDailyD, 365);
});

test('24 parcial: retraso del puerto aplaza pedidos nuevos', () => {
  const { S, infra } = infraWorld();
  const port = infra.ensure().port;
  assert.equal(infra.triggerCrisis('retraso_puerto').ok, true);
  assert.equal(port.delayedDays, 2);
  const order = infra.orderImport('bebidas', 100, false);
  assert.equal(order.ok, true);
  const pending = port.imports.find(i => i.status === 'en_mar' && i.qty === 100);
  assert.equal(pending.etaDay, 4);
  S.d = 3;
  infra.processPortArrivals();
  assert.equal(pending.status, 'en_mar');
  S.d = 4;
  infra.processPortArrivals();
  assert.equal(pending.status, 'recibido');
});

test('24: puerto cerrado siete días retiene buques y encarece importados', () => {
  const { S, infra } = infraWorld();
  const state = infra.ensure();
  assert.equal(infra.triggerCrisis('retraso_puerto', 7).ok, true);
  const first = state.port.imports[0];
  for (let day = 1; day <= 7; day++) { S.d = day; infra.dailyTick(); }
  assert.equal(first.status, 'en_mar');
  assert.ok(state.resources.importados.price > state.resources.importados.basePrice);
  S.d = 8;
  infra.dailyTick();
  assert.equal(first.status, 'recibido');
});

test('20: un comercio con generador sigue atendiendo durante el corte', () => {
  const { S, infra } = infraWorld();
  const business = businessWorld(3);
  business.context.INFRA = infra;
  business.context.hasPower = (id, district) => infra.getBuildingPowerState(id, district).hasPower;
  const generators = infra.ensure().power.generators;
  generators.rosa.on = 1;
  infra.ensure().power.thermo.fault = 1;
  S.t = 1320;
  infra.updatePower(1);
  assert.equal(business.eco.canOperate(business.S.bizEco.businesses.wb_rosa).ok, true);
  assert.equal(business.eco.canOperate(business.S.bizEco.businesses.wb_nuevo).ok, false);
});

test('18: vecina busca agua disponible en otro distrito', () => {
  const { S, NP, eco, context } = businessWorld(8, 1);
  const trips = [];
  context.WORLD_EXP = { moveNpcToRegion(name, district) { trips.push({ name, district }); } };
  Object.values(S.bizEco.businesses).filter(b => b.dist === 'barrio').forEach(b => { b.waterStock = 0; });
  const urgent = eco.ensureNpcNeeds(NP[0]);
  urgent.agua = 100;
  urgent.alimentos = 0;
  urgent.bebidas = 0;
  S.d = 2;
  eco.dailyTick();
  const need = eco.ensureNpcNeeds(NP[0]);
  assert.equal(need.lastTravel?.purpose, 'agua');
  assert.notEqual(need.lastTravel.to, 'barrio');
  assert.ok(trips.some(t => t.name === NP[0].n && t.district === need.lastTravel.to));
});

test('25, 29 y 30: insumos, diésel y plantilla logística afectan precio y entrega', () => {
  const { infra } = infraWorld();
  const { S, eco, context } = businessWorld(5);
  context.INFRA = infra;
  const tech = S.bizEco.businesses.wb_tech;
  tech.cash = 1000;
  const baseline = eco.supplyConditions(tech);
  const state = infra.ensure();
  state.resources.importados.price *= 2;
  state.fuel.terminal.diesel.price *= 2;
  state.port.delayedDays = 7;
  state.companies.cerologistica.employees = 10;
  const stressed = eco.supplyConditions(tech);
  assert.ok(stressed.unitCost > baseline.unitCost);
  assert.ok(stressed.transportFee > baseline.transportFee);
  assert.equal(stressed.deliveryDays, baseline.deliveryDays + 9);
  const priceBefore = tech.priceMult;
  assert.match(eco.orderSupplies(tech.id, 10), /Pedido enviado/);
  assert.equal(tech.pendingOrders.at(-1).dueD, S.d + stressed.deliveryDays);
  S.d = 2;
  eco.dailyTick();
  assert.ok(tech.priceMult > priceBefore);
});

test('23: avería de gasolinera inmoviliza un vehículo sin combustible', () => {
  const { infra } = infraWorld();
  const S = { d: 1, m: 1000, vehWorld: { inited: 0, units: {}, logistics: [], accidents: [] } };
  const context = createContext({ S, INFRA: infra, PM: 1, Math, save() {},
    distAt() { return 'barrio'; } });
  runInContext(vehicleSource, context);
  const vehicles = runInContext('VEH_WORLD', context);
  const car = vehicles.createUnit({ id: 'test_car', model: 'compacto', owner: 'Vecino', dist: 'barrio', fuel: 1 });
  const station = infra.ensure().fuel.stations.taller;
  station.status = 'averia';
  assert.equal(vehicles.refuelUnit(car.id, 10).ok, false);
  assert.equal(car.fuel, 1);
  const kmBefore = car.km;
  S.d = 2;
  vehicles.dailyTick();
  assert.equal(car.km, kmBefore);
  station.status = 'ok';
  const before = station.gasolina;
  const result = vehicles.refuelUnit(car.id, 10);
  assert.equal(result.ok, true);
  assert.equal(car.fuel, 11);
  assert.equal(station.gasolina, before - 10);
});

test('19: técnicos ocupados acumulan averías y la eléctrica contrata', () => {
  const { infra } = infraWorld();
  const state = infra.ensure();
  const company = state.companies.ceroenergia;
  const initialEmployees = company.employees;
  company.busyTechnicians = Math.floor(company.employees / 8);
  state.power.substations.barrio.status = 'averia';
  state.power.substations.ciudad.status = 'averia';
  for (let i = 0; i < 3; i++) infra.servicePowerFaults();
  assert.equal(company.repairBacklog, 2);
  assert.equal(company.employees, initialEmployees + 1);
  infra.servicePowerFaults();
  assert.equal(company.repairBacklog, 1);
  assert.equal(state.power.substations.barrio.status, 'ok');
});

test('59 parcial: un rumor llega gradualmente a NPCs sin conocimiento global', () => {
  const S = { d: 1, life: { inited: 1, profiles: {}, knowledge: {}, rels: {}, memories: [],
    posts: [], newsPortal: [], chats: {}, rumors: [], rep: {}, following: [], blocked: [] } };
  const context = createContext({ S });
  runInContext(lifeSource, context);
  const life = runInContext('LIFE', context);
  const names = ['Rosa', 'Luis', 'Carmen', 'Tito'];
  life.allNpcNames = () => names;
  life.profile = () => ({ traits: { gossip: 20, impulsive: 0 }, socialActivity: 0 });
  const rumor = life.startRumor('Rosa', 'Puerto', 'Llegó tarde el barco', -1, 'comercio');
  assert.deepEqual(Array.from(rumor.knownBy), ['Rosa']);
  life.propagateRumors();
  assert.equal(rumor.knownBy.length, 2);
  assert.equal(rumor.knownBy.includes('Tito'), false);
  life.propagateRumors();
  assert.equal(rumor.knownBy.length, 3);
});

test('41: un NPC roba a otro, denuncia y la investigación avanza sin jugador', () => {
  const { S, NP, crime } = crimeWorld();
  const result = crime.simulateNpcPersonTheft('El Flaco', 'Carmen', { witnesses: ['Vecino'] });
  assert.equal(result.ok, true);
  assert.equal(NP[0].L.m, 25);
  assert.equal(NP[1].L.m, 80);
  assert.equal(S.crim.cases.length, 1);
  for (let day = 2; day <= 6; day++) { S.d = day; crime.advanceInvestigations(); }
  assert.equal(S.crim.cases[0].status, 'solved');
  assert.ok(S.crim.npcRecords['El Flaco'].offenses.length > 0);
});

test('42 y 43: cámara reduce riesgo, corte nocturno lo eleva y la apaga', () => {
  const { S, crime, context } = crimeWorld();
  const biz = { id: 'colmado', bId: 'colmado', dist: 'barrio', equipment: {}, employees: [] };
  const ordinary = crime.theftRisk(biz);
  biz.equipment.camaras = { durability: 100 };
  const math = Object.create(Math); math.random = () => .9;
  context.Math = math;
  const protectedRisk = crime.theftRisk(biz);
  assert.ok(protectedRisk < ordinary);
  context.INFRA = { _inited: true, getBuildingPowerState: () => ({ hasPower: false }) };
  S.t = 1380;
  const darkRisk = crime.theftRisk(biz);
  assert.ok(darkRisk > protectedRisk);
  assert.equal(crime.securityRating(biz).camWorking, false);
});

test('22 y 55 parcial: mora suspende servicios y un acuerdo los restablece', () => {
  const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
  const systemsSource = readFileSync(new URL('../js/03-systems.js', import.meta.url), 'utf8');
  const worldSource = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
  const S = { d: 1, m: 100, bill: 80, debt: 0, fiado: 0, rent: 0,
    home: { ownBarrio: 0, ownApto: 0, aptoRent: 0 },
    util: { luz: 'legal', agua: 'legal', net: 'legal', inv: 0, tinaco: 0 },
    grid: { eliteCut: 0, watCut: 0, netCut: 0, fairMode: 0 },
    phone: { planExp: 0 }, biz: {}, vs: {} };
  const math = Object.create(Math); math.random = () => .9;
  const context = createContext({ S, Math: math, PM: 1, BLK: false, blkCd: 0, rainT: 0,
    bizDailyTick() {}, socialDailyTick() {}, news() {}, msg() {}, toast() {}, H() {},
    sectorOfBld() { return 'barrio_1'; }, sectorPower() { return true; } });
  runInContext(uiSource.slice(uiSource.indexOf('function newDay()'), uiSource.indexOf('function faint()')), context);
  runInContext(systemsSource.slice(systemsSource.indexOf('function hasWater('), systemsSource.indexOf('function hasElecTool(')), context);
  const negotiate = worldSource.match(/function negotiateBill\(\)\{[\s\S]*?\n\}/)?.[0];
  assert.ok(negotiate);
  runInContext(negotiate, context);
  for (let day = 1; day <= 4; day++) { S.d = day; runInContext('newDay()', context); }
  assert.equal(S.utilityDebt.suspended, 1);
  assert.equal(runInContext("homePower('cuarto_p2')", context), false);
  assert.equal(runInContext("hasWater('barrio',true)", context), false);
  assert.equal(runInContext("homeNet('cuarto_p2')", context), false);
  assert.match(runInContext('negotiateBill()', context), /Restablecieron/);
  assert.equal(S.utilityDebt.suspended, 0);
  assert.equal(runInContext("homePower('cuarto_p2')", context), true);
});

test('52 y 53: reportes acumulados cambian recursos y la noticia se conoce por persona', () => {
  const { S, infra } = infraWorld();
  S.infoGov = { inited: 1, playerRoles: {}, npcRoles: {}, workOrders: [], reports: [],
    feed: [], npcHeard: {}, nextSeq: 1 };
  const context = createContext({ S, INFRA: infra, NP: [{ n: 'Carmen', x: 0, z: 0 },
    { n: 'Luis', x: 1, z: 0 }], AM: [], distAt: () => 'barrio',
    DINFO: { barrio: { n: 'Barrio Sur' } } });
  runInContext(institutionsSource, context);
  const gov = runInContext('INFO_GOV', context);
  const reservoir = infra.ensure().water.reservoirs.barrio;
  reservoir.leak = 1;
  reservoir.pressure = 12;
  for (let i = 0; i < 3; i++) gov.reportPublicFault('agua', 'barrio', `Vecino ${i}`);
  assert.equal(S.infoGov.workOrders.length, 1);
  assert.equal(reservoir.leak, 1);
  S.d = 2;
  gov.dailyTick();
  assert.equal(reservoir.leak, 0);
  assert.ok(reservoir.pressure >= 55);
  assert.ok(S.infoGov.reports.every(r => r.status === 'resuelto'));
  assert.equal(infra.ensure().companies.ceroagua.employees, 35);
  const item = S.infoGov.feed[0];
  assert.equal(gov.npcKnowsItem('Carmen', item.id), true);
  assert.equal(gov.npcKnowsItem('Luis', item.id), false);
  S.d = 3;
  gov.dailyTick();
  assert.equal(gov.npcKnowsItem('Luis', item.id), true);
});

test('26 y 49: excedente y cierre industrial reducen producción y plantilla', () => {
  const { S, infra } = infraWorld();
  const state = infra.ensure();
  const resource = state.resources.industriales;
  const factory = state.companies.cerotex;
  resource.stock = 850;
  resource.demand = 0;
  S.d = 7;
  infra.updateIndustrialProduction();
  assert.ok(resource.prod < 85);
  assert.ok(resource.price < resource.basePrice);
  assert.equal(factory.employees, 47);
  factory.status = 'cerrada';
  S.d = 8;
  infra.updateIndustrialProduction();
  assert.equal(resource.prod, 0);
  assert.equal(factory.employees, 45);
});

test('48: crecimiento de población eleva demanda eléctrica y de agua', () => {
  const { infra, context } = infraWorld();
  context.NP = [];
  context.AM = [];
  context.distAt = () => 'barrio';
  infra.updatePower(1);
  infra.updateWater(1);
  const beforePower = infra.ensure().power.substations.barrio.demandKw;
  const beforeWater = infra.ensure().water.reservoirs.barrio.demandLpm;
  context.NP = Array.from({ length: 30 }, (_, i) => ({ n: `Nuevo ${i}`, x: 0, z: 0 }));
  infra.updatePower(1);
  infra.updateWater(1);
  assert.ok(infra.ensure().power.substations.barrio.demandKw > beforePower);
  assert.ok(infra.ensure().water.reservoirs.barrio.demandLpm > beforeWater);
});

test('40 y 47: inseguridad reduce visitas y valor; seguridad permite reapertura', () => {
  const S = { d: 1, m: 0, eco: { heat: { barrio: 60, ciudad: 0, puerto: 0, playa: 0 } },
    city: { lots: {}, distVal: { barrio: 1, ciudad: 1, puerto: 1, playa: 1 }, paper: [] } };
  const DINFO = Object.fromEntries(['barrio', 'ciudad', 'puerto', 'playa', 'ensanche_sur']
    .map(id => [id, { n: id }]));
  const context = createContext({ S, DINFO, bld() { return {}; },
    sectorAt() { return 'barrio_1'; }, sectorPower() { return true; },
    dayN() { return 'lunes'; }, news() {}, msg() {} });
  runInContext(urbanSource, context);
  const urban = runInContext('URBAN', context);
  const lot = S.city.lots.LOT_02;
  lot.st = 'business'; lot.use = 'Colmado'; lot.profit = 0;
  urban.dailyTick();
  assert.ok(lot.visitors < 12);
  S.d = 2;
  urban.dailyTick();
  assert.equal(lot.st, 'empty_shop');
  assert.equal(S.city.distVal.barrio, .96);
  S.eco.heat.barrio = 0;
  S.d = 7;
  urban.dailyTick();
  assert.equal(lot.st, 'business');
  assert.equal(S.city.distVal.barrio, .98);
});

function integratedWorld(seed) {
  const S = { d: 1, t: 720, m: 0, bill: 0, biz: { type: '' }, grid: {},
    eco: { heat: {} }, city: { lots: {}, distVal: {}, paper: [] },
    bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] },
    crim: { inited: 0, cases: [], stolenItems: [], heists: [], npcRecords: {},
      playerRecord: { convictions: 0, status: 'respetado' }, victimLog: [] } };
  const math = Object.create(Math); math.random = rng(seed);
  const districts = ['barrio', 'ciudad', 'puerto', 'playa', 'lomas_oeste',
    'valle_verde', 'centro_norte', 'bahia_norte', 'ensanche_sur', 'parque_ind_sur'];
  const NP = Array.from({ length: 100 }, (_, i) => ({
    n: ['El Flaco', 'Pelao', 'Brayan'][i] || `Residente ${i}`,
    x: i % 10, z: 0, L: { m: 60 + i % 50, h: 65, thirst: 70, inc: .03 }
  }));
  const DINFO = Object.fromEntries(districts.map(id => [id, { n: id }]));
  const context = createContext({ S, NP, AM: [], DINFO, Math: math, PM: 1, BLK: false, RAIN: 0,
    B: [], clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: x => districts[Math.max(0, Math.min(9, Math.round(x)))],
    bld() { return {}; }, sectorAt() { return 'barrio_1'; }, sectorPower() { return true; },
    dayN() { return 'lunes'; }, news() {}, msg() {}, toast() {}, save() {}, H() {} });
  context.ECO = { addHeat(d, value) { S.eco.heat[d] = Math.min(100, (S.eco.heat[d] || 0) + value); },
    biz() { return {}; } };
  runInContext(infraSource, context);
  runInContext(businessSource, context);
  runInContext(crimeSource, context);
  runInContext(urbanSource, context);
  runInContext(institutionsSource, context);
  const infra = runInContext('INFRA', context);
  const business = runInContext('BIZ_ECO', context);
  const crime = runInContext('CRIM', context);
  const urban = runInContext('URBAN', context);
  const gov = runInContext('INFO_GOV', context);
  context.hasPower = (id, district) => infra.getBuildingPowerState(id, district).hasPower;
  infra.init();
  business.ensure();
  return { S, NP, context, infra, business, crime, urban, gov };
}

test('60 integrado parcial: infraestructura, comercio, crimen y ciudad avanzan 365 días', t => {
  const runs = [11, 29].map(seed => {
    const { S, NP, context, infra, business, crime, urban, gov } = integratedWorld(seed);
    const snapshots = [];
    for (let day = 1; day <= 365; day++) {
      S.d = day;
      context.PM = 1;
      if (day > 1) NP.forEach(n => { n.L.m += 43; });
      for (const hour of [720, 1320]) {
        S.t = hour;
        infra.updatePower(12);
        infra.updateWater(12);
        infra.updateTelecom(12);
        infra.updateFuelAndShops(12);
      }
      business.dailyTick();
      crime.dailyTick();
      infra.dailyTick();
      urban.dailyTick();
      gov.dailyTick();
      if ([1, 30, 90, 180, 365].includes(day)) {
        const shops = Object.values(S.bizEco.businesses);
        snapshots.push({ day, population: NP.length,
          open: shops.filter(b => b.status === 'open').length,
          closed: shops.filter(b => b.status === 'closed').length,
          unemployed: Object.values(S.bizEco.labor || {}).filter(r => r.status === 'unemployed').length,
          meanNpcCash: Math.round(NP.reduce((sum, n) => sum + n.L.m, 0) / NP.length),
          cases: S.crim.cases.length,
          construction: Object.values(S.city.lots).filter(l => l.st === 'building' || l.st === 'apartments').length,
          powerCuts: Object.values(S.infra.power.substations).filter(s => s.status === 'corte_rotativo').length,
          foodSupply: S.infra.resources.alimentos.status });
      }
    }
    assert.ok(NP.every(n => Number.isFinite(n.L.m) && n.L.m >= 0));
    assert.ok(Object.values(S.bizEco.businesses).every(b => Number.isFinite(b.cash)));
    return snapshots;
  });
  t.diagnostic(JSON.stringify(runs));
  assert.notDeepEqual(runs[0], runs[1]);
});

test('57 parcial: un NPC acumula una trayectoria económica propia durante 30 días', t => {
  const { S, NP, context, infra, business, crime, urban, gov } = integratedWorld(17);
  const protagonist = NP[3];
  const diary = [];
  for (let day = 1; day <= 30; day++) {
    S.d = day;
    context.PM = 1;
    if (day > 1) NP.forEach(n => { n.L.m += 43; });
    S.t = 720;
    infra.updatePower(12); infra.updateWater(12); infra.updateTelecom(12); infra.updateFuelAndShops(12);
    business.dailyTick(); crime.dailyTick(); infra.dailyTick(); urban.dailyTick(); gov.dailyTick();
    if ([1, 10, 20, 30].includes(day)) {
      const needs = S.bizEco.npcNeeds[protagonist.n];
      const labor = S.bizEco.labor?.[protagonist.n];
      diary.push({ day, cash: Math.round(protagonist.L.m),
        work: labor?.status || 'sin empleo comercial',
        foodNeed: needs?.alimentos, waterNeed: needs?.agua,
        criminalRecord: S.crim.npcRecords[protagonist.n]?.offenses.length || 0 });
    }
  }
  t.diagnostic(JSON.stringify(diary));
  assert.equal(diary.length, 4);
  assert.notEqual(diary[0].cash, diary.at(-1).cash);
});

test('58 parcial: inversión en un distrito desvía compras frente a otro igual', t => {
  const { S, NP, eco, context } = businessWorld(31, 40);
  NP.forEach((n, i) => { n.x = i < 20 ? -1 : 1; n.L.m = 500; });
  context.distAt = x => x < 0 ? 'barrio' : 'ciudad';
  const dormant = S.bizEco.businesses.wb_taller_sur;
  dormant.status = 'closed'; dormant.employees = [];
  S.bizEco.businesses = { [dormant.id]: dormant };
  S.bizEco.labor = {};
  S.bizEco.lastNpcFoundD = 1000;
  const barrio = eco.createBusinessRecord('test_barrio', 'colmado', 'Colmado Barrio', 'Dueña A', 'barrio', true);
  const ciudad = eco.createBusinessRecord('test_ciudad', 'colmado', 'Colmado Ciudad', 'Dueña B', 'ciudad', true);
  for (const b of [barrio, ciudad]) { b.cash = 1500; b.invStored = 30; b.invDisplayed = 20; }
  S.bizEco.businesses[barrio.id] = barrio;
  S.bizEco.businesses[ciudad.id] = ciudad;
  const opening = eco.foundPlayerBusiness('colmado', 'Nuevo Barrio', 'barrio');
  assert.match(opening, /Fundaste/);
  const playerBiz = Object.values(S.bizEco.businesses).find(b => b.owner === 'Jugador');
  S.m -= 1000; playerBiz.cash += 1000;
  eco.hireEmployee(playerBiz.id, 'cajero', NP[0].n);
  for (let day = 1; day <= 60; day++) {
    S.d = day;
    NP.forEach(n => { n.L.m += 40; });
    eco.dailyTick();
  }
  const result = { barrio: { originalSales: barrio.stats.customersServed,
    newSales: playerBiz.stats.customersServed, open: [barrio, playerBiz].filter(b => b.status === 'open').length },
    ciudad: { originalSales: ciudad.stats.customersServed, open: ciudad.status === 'open' ? 1 : 0 } };
  t.diagnostic(JSON.stringify(result));
  assert.ok(result.barrio.newSales > 0);
  assert.ok(result.ciudad.originalSales > 0);
});

test('el día nuevo llama al mantenimiento diario de infraestructura', () => {
  const source = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
  assert.match(source, /if\(typeof INFRA!==['"]undefined['"]\)INFRA\.dailyTick\(\)/);
});
