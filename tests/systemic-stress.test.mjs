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
const strategicSource = readFileSync(new URL('../js/62-strategic-npc-director.js', import.meta.url), 'utf8');
const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const billHelpersSource = uiSource.slice(
  uiSource.indexOf('function ensureCeroBillLedger()'),
  uiSource.indexOf('function newDay()')
);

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
  runInContext(billHelpersSource, context);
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
  const summaries = [17, 29].map(seed => {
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
          npcCash: Math.round(NP.reduce((sum, n) => sum + n.L.m, 0) / NP.length),
          rosa:{status:S.bizEco.businesses.wb_rosa.status,closedD:S.bizEco.businesses.wb_rosa.closedD||null,cash:S.bizEco.businesses.wb_rosa.cash,
            reason:S.bizEco.businesses.wb_rosa.closeReason||'',ledger:S.bizEco.businesses.wb_rosa.dailyLedger?.find(row=>row.day===S.bizEco.businesses.wb_rosa.closedD)||null},
          chino:{status:S.bizEco.businesses.wb_taller.status,closedD:S.bizEco.businesses.wb_taller.closedD||null,cash:S.bizEco.businesses.wb_taller.cash,
            reason:S.bizEco.businesses.wb_taller.closeReason||'',ledger:S.bizEco.businesses.wb_taller.dailyLedger?.find(row=>row.day===S.bizEco.businesses.wb_taller.closedD)||null} });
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
  runInContext(billHelpersSource, context);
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

function integratedWorld(seed, autonomous = false) {
  const S = { d: 1, t: 720, m: 0, bill: 0, biz: { type: '' }, economicConfig:{profile:'normal',scales:{wages:1,rent:.20,maintenance:.20,electricity:.20,inventoryPurchase:1,transport:1,consumptionDemand:1},calibratedD:0}, grid: {},
    eco: { heat: {} }, city: { lots: {}, distVal: {}, paper: [] },
    bizEco: { inited: 0, businesses: {}, npcNeeds: {}, suppliers: {}, brands: {}, vacantLots: [], history: [] },
    crim: { inited: 0, cases: [], stolenItems: [], heists: [], npcRecords: {},
      playerRecord: { convictions: 0, status: 'respetado' }, victimLog: [] } };
  const math = Object.create(Math); math.random = rng(seed);
  const districts = ['barrio', 'ciudad', 'puerto', 'playa', 'lomas_oeste',
    'valle_verde', 'centro_norte', 'bahia_norte', 'ensanche_sur', 'parque_ind_sur'];
  const strategicCast = ['Doña Rosa', 'Chino, mecánico', 'Vecina Carmen', 'Mikey',
    'Sofía, periodista', 'Lic. Vargas', 'Secretaria Magaly', 'Sargento Ortiz',
    'Mateo, sindicalista', 'Camila, hotel'];
  const NP = Array.from({ length: autonomous ? 12 : 100 }, (_, i) => ({
    n: autonomous ? strategicCast[i] || `Residente ${i}` : ['El Flaco', 'Pelao', 'Brayan'][i] || `Residente ${i}`,
    x: autonomous ? 0 : i % 10, z: 0,
    L: { m: autonomous ? 600 : 60 + i % 50, h: 65, thirst: 70, inc: .03 }
  }));
  const DINFO = Object.fromEntries(districts.map(id => [id, { n: id }]));
  const context = createContext({ S, NP, AM: [], DINFO, Math: math, PM: 1, BLK: false, RAIN: 0,
    B: [], clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: x => districts[Math.max(0, Math.min(9, Math.round(x)))],
    bld() { return {}; }, sectorAt() { return 'barrio_1'; }, sectorPower() { return true; },
    dayN() { return 'lunes'; }, news() {}, msg() {}, toast() {}, save() {}, H() {} });
  runInContext(billHelpersSource, context);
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
  let vehicles = null;
  let strategic = null;
  if (autonomous) {
    S.vehWorld = { inited: 0, units: {}, activeUnitId: '', logistics: [], accidents: [], fuelPrice: 1, lastDailyD: 0 };
    context.LIFE = {
      economicRecord() { return { householdArrears: 0 }; },
      relSide() { return { aff: 0 }; },
      publishArticle() {},
      startRumor() {},
      adjustRel() {}
    };
    runInContext(vehicleSource, context);
    vehicles = runInContext('VEH_WORLD', context);
    vehicles.ensure();
    runInContext(strategicSource, context);
    strategic = runInContext('STRATEGIC_NPC', context);
    strategic.ensure();
  }
  return { S, NP, context, infra, business, crime, urban, gov, vehicles, strategic };
}

test('una avería real activa una reparación y contrato mediante los ciclos NPC y propietarios', t => {
  const { S, NP, context, business, vehicles } = integratedWorld(17, true);
  const owner = NP.find(person => person.n === 'Lic. Vargas');
  const vehicle = vehicles.ensure().units.npc_v_vargas;
  const workshop = S.bizEco.businesses.wb_taller;
  const needs = business.ensureNpcNeeds(owner);
  context.PM = 1;
  context.Math.random = () => .9;
  context.hasPower = () => true;
  owner.L.m = 1000;
  owner.L.h = 100;
  owner.L.thirst = 100;
  Object.assign(needs, {
    alimentos: 100, bebidas: 100, comida_prep: 100, higiene: 100, agua: 100,
    materiales: 100, herramientas: 100, reparacion_tech: 100, auto_serv: 100,
    farmacia: 100, ropa: 100
  });
  vehicle.components.motor = 50;
  vehicle.damages.push('motor_recalentado');
  workshop.status = 'open';
  workshop.invStored = 10;
  workshop.invDisplayed = 2;
  S.bizEco.businesses.wb_taller_sur.status = 'closed';
  const cashBefore = owner.L.m;
  const inventoryBefore = workshop.invStored + workshop.invDisplayed;

  S.d = 1;
  business.dailyTick();

  assert.equal(vehicles.ensure().units.npc_v_vargas.components.motor, 100);
  assert.ok(owner.L.m < cashBefore);
  assert.ok(workshop.register.serviceSales > 0);
  assert.ok(S.bizEco.circulationLedger.some(row=>
    row.kind==='servicio_real'&&row.from==='Lic. Vargas'&&row.to==='Chino, mecánico'));
  assert.equal(workshop.invStored + workshop.invDisplayed, inventoryBefore - 1);
  assert.equal(vehicle.workOrders[0].status, 'completada');
  assert.equal(S.bizEco.contracts[0].status, 'cumplido');
  assert.equal(S.bizEco.contracts[0].evidence.vehicleId, vehicle.id);
});

test('una necesidad bloqueada no repite la búsqueda hasta que aparece un taller operativo', () => {
  const { S, NP, context, business, vehicles } = integratedWorld(17, true);
  const owner = NP.find(person => person.n === 'Lic. Vargas');
  const vehicle = vehicles.ensure().units.npc_v_vargas;
  const workshop = S.bizEco.businesses.wb_taller;
  const needs = business.ensureNpcNeeds(owner);
  context.Math.random = () => .9;
  owner.L.m = 1000;
  owner.L.h = 100;
  owner.L.thirst = 100;
  Object.assign(needs, {
    alimentos: 0, bebidas: 0, comida_prep: 0, higiene: 0, agua: 0,
    materiales: 0, herramientas: 0, reparacion_tech: 0, auto_serv: 0,
    farmacia: 0, ropa: 0
  });
  vehicle.components.motor = 50;
  vehicle.damages.push('motor_recalentado');
  vehicle.workOrders = [];
  Object.values(S.bizEco.businesses).filter(biz => biz.type === 'taller_mec')
    .forEach(biz => { biz.status = 'closed'; });
  workshop.invStored = 10;
  workshop.invDisplayed = 2;
  context.hasPower = () => true;
  let autoServiceSelections = 0;
  const choose = business.chooseBusinessForNeed.bind(business);
  business.chooseBusinessForNeed = (...args) => {
    if (args[0] === owner.n && args[1] === 'auto_serv') autoServiceSelections++;
    return choose(...args);
  };

  S.d = 1;
  business.dailyTick();
  S.d = 2;
  business.dailyTick();
  assert.equal(autoServiceSelections, 1);
  assert.equal(vehicle.workOrders.length, 0);

  workshop.status = 'open';
  S.d = 3;
  business.dailyTick();
  assert.equal(autoServiceSelections, 2);
  assert.equal(vehicle.workOrders[0].status, 'completada');
});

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

test('un pedido pagado que viaja en camión solo repone el inventario una vez', () => {
  const { S, NP, business, vehicles } = integratedWorld(17, true);
  NP.splice(0);
  Object.values(S.bizEco.businesses).forEach(biz => {
    if (biz.id !== 'wb_rosa') biz.status = 'closed';
  });
  const rosa = S.bizEco.businesses.wb_rosa;
  rosa.cash = 5000;
  rosa.invStored = 0;
  rosa.invDisplayed = 0;
  const initialSpoilage = rosa.invExpired;
  const response = business.orderSupplies(rosa.id, 18);
  assert.match(response, /Pedido enviado/);
  const order = rosa.pendingOrders[0];
  const shipment = vehicles.ensure().logistics.find(item => item.bizId === rosa.id);
  assert.ok(order);
  assert.ok(shipment);
  S.d = order.dueD;
  business.dailyTick();
  vehicles.dailyTick();
  assert.equal(rosa.invStored + rosa.invDisplayed + rosa.stats.totalUnits
    + rosa.invExpired - initialSpoilage, order.qty);
  assert.equal(rosa.cycleLedger.filter(item => item.stage === 'recepcion')
    .reduce((sum, item) => sum + (item.evidence?.units || 0), 0), order.qty);
});

test('una entrega antigua en tránsito se vincula al pedido pagado al cargar una partida', () => {
  const { S, NP, business, vehicles } = integratedWorld(17, true);
  NP.splice(0);
  Object.values(S.bizEco.businesses).forEach(biz => {
    if (biz.id !== 'wb_rosa') biz.status = 'closed';
  });
  const rosa = S.bizEco.businesses.wb_rosa;
  rosa.invStored = 0;
  rosa.invDisplayed = 0;
  const initialSpoilage = rosa.invExpired;
  const pendingOrder = { qty: 18, dueD: 2, cost: 102, sup: 'Distribuidora Caribe Alimentos' };
  rosa.pendingOrders.push(pendingOrder);
  const legacyShipment = {
    id: 'legacy_log_1', truckId: 'npc_v_frio', bizId: rosa.id, qty: 16,
    status: 'en_ruta', dispatchedD: 1, deliveredD: 0
  };
  vehicles.ensure().logistics.push(legacyShipment);
  S.d = 2;
  business.dailyTick();
  vehicles.dailyTick();
  assert.ok(pendingOrder.id);
  assert.equal(legacyShipment.supplyOrderId, pendingOrder.id);
  assert.equal(legacyShipment.status, 'entregado');
  assert.equal(rosa.invStored + rosa.invDisplayed + rosa.stats.totalUnits
    + rosa.invExpired - initialSpoilage, pendingOrder.qty);
});

test('60 final: semillas 17 y 29 integran reparaciones, abastecimiento y decisiones autónomas', t => {
  const runs = [17, 29].map(seed => {
    const { S, NP, context, infra, business, vehicles, strategic } = integratedWorld(seed, true);
    const initialInventory = Object.fromEntries(['wb_taller', 'wb_rosa'].map(id => {
      const biz = S.bizEco.businesses[id];
      return [id, biz.invStored + biz.invDisplayed];
    }));
    const decisionHistory = new Map();
    const preventiveActions = [];
    const autoServiceAttempts = [];
    const vehicleSnapshots = [];
    const businessEvents = [];
    const dailySnapshots = [];
    let firstAutoNeedDay = null;
    const decisionFunnel = { byNeed: {}, contracts: {
      proposeContract: 0, counterOffer: 0, acceptContract: 0, rejectContract: 0
    }};
    const generatedToday = new Map();
    const detectedToday = new Map();
    const catalog = runInContext('BIZ_CATALOG', context);
    const needKeys = ['alimentos', 'bebidas', 'comida_prep', 'higiene', 'agua',
      'materiales', 'herramientas', 'reparacion_tech', 'auto_serv', 'farmacia', 'ropa'];
    const ensureFunnel = needKey => decisionFunnel.byNeed[needKey] ||= {
      generated: 0, detected: 0, considered: 0, discarded: {},
      alternativesConsidered: 0, selected: 0, requested: 0, rejected: {},
      executed: 0, completed: 0, selectedAlternatives: {}
    };
    const autoServiceDecisionSignature = business.autoServiceDecisionSignature.bind(business);
    business.autoServiceDecisionSignature = npcName => {
      const funnel = ensureFunnel('auto_serv');
      funnel.detected++;
      if (!detectedToday.has(npcName)) detectedToday.set(npcName, new Set());
      detectedToday.get(npcName).add('auto_serv');
      const signature = autoServiceDecisionSignature(npcName);
      const previous = S.bizEco.npcNeeds[npcName]?.lastAutoServiceAttempt;
      if (previous?.signature === signature) {
        funnel.discarded.sin_cambio_en_alternativas =
          (funnel.discarded.sin_cambio_en_alternativas || 0) + 1;
      }
      return signature;
    };
    const chooseBusinessForNeed = business.chooseBusinessForNeed.bind(business);
    business.chooseBusinessForNeed = (npcName, needKey, npcDist, budget) => {
      const funnel = ensureFunnel(needKey);
      funnel.considered++;
      if (!detectedToday.has(npcName)) detectedToday.set(npcName, new Set());
      detectedToday.get(npcName).add(needKey);
      const supported = Object.values(business.ensure().businesses).filter(candidate =>
        !candidate.ambientOnly && catalog[candidate.type]?.needsServed.includes(needKey));
      funnel.alternativesConsidered += supported.length;
      const serviceVehicle = needKey === 'auto_serv'
        ? Object.values(vehicles.ensure().units).find(unit =>
          unit.owner === npcName && business.vehicleNeedsRepair(unit))
        : null;
      supported.forEach(candidate => {
        let reason = '';
        if (candidate.status !== 'open') reason = 'negocio_cerrado';
        else if (needKey === 'auto_serv' && candidate.invStored + candidate.invDisplayed < 1) reason = 'sin_repuestos';
        else if (needKey === 'auto_serv' && !serviceVehicle) reason = 'sin_averia_real';
        else if (needKey === 'auto_serv' && !vehicles.quoteRepair(serviceVehicle.id, candidate.id).ok) {
          reason = 'cotizacion_rechazada';
        } else if ((needKey === 'agua' || needKey === 'bebidas') && !(candidate.waterStock > 0)) reason = 'sin_agua';
        else if ((needKey === 'auto_serv'
          ? vehicles.quoteRepair(serviceVehicle.id, candidate.id).cost
          : Math.max(1, Math.round(catalog[candidate.type].basePrice
            * candidate.priceMult * context.PM))) > budget) reason = 'sin_capacidad_economica';
        else {
          const operation = business.canOperate(candidate);
          if (!operation.ok) reason = operation.reason || 'condicion_operativa';
        }
        if (reason) {
          const bucket = ensureFunnel(needKey).discarded;
          bucket[reason] = (bucket[reason] || 0) + 1;
        }
      });
      const selected = chooseBusinessForNeed(npcName, needKey, npcDist, budget);
      if (selected) {
        funnel.selected++;
        const id = selected.bz.id;
        funnel.selectedAlternatives[id] = (funnel.selectedAlternatives[id] || 0) + 1;
      } else {
        funnel.discarded.sin_alternativa_viable = (funnel.discarded.sin_alternativa_viable || 0) + 1;
      }
      return selected;
    };
    const executePreventiveAction = business.executePreventiveAction.bind(business);
    business.executePreventiveAction = (bizId, action) => {
      const result = executePreventiveAction(bizId, action);
      preventiveActions.push({ day: S.d, bizId, action, ok: result.ok });
      return result;
    };
    const executeNpcPurchase = business.executeNpcPurchase.bind(business);
    business.executeNpcPurchase = (npcName, needKey, chosen) => {
      const result = executeNpcPurchase(npcName, needKey, chosen);
      if (needKey === 'auto_serv') autoServiceAttempts.push({
        day: S.d, npc: npcName, bizId: chosen.bz.id, ok: result.ok, reason: result.reason || ''
      });
      const funnel = ensureFunnel(needKey);
      funnel.requested++;
      if (result.ok) {
        funnel.executed++;
        funnel.completed++;
      } else {
        const reason = result.reason || 'rechazo_sin_motivo';
        funnel.rejected[reason] = (funnel.rejected[reason] || 0) + 1;
      }
      return result;
    };
    ['proposeContract', 'counterOffer', 'acceptContract', 'rejectContract'].forEach(method => {
      const original = business[method].bind(business);
      business[method] = (...args) => {
        decisionFunnel.contracts[method]++;
        return original(...args);
      };
    });
    for (let day = 1; day <= 365; day++) {
      S.d = day;
      generatedToday.clear();
      detectedToday.clear();
      context.PM = 1;
      for (const hour of [720, 1320]) {
        S.t = hour;
        infra.updatePower(12);
        infra.updateWater(12);
        infra.updateTelecom(12);
        infra.updateFuelAndShops(12);
      }
      const previousHistoryLength = S.bizEco.history.length;
      const previousOwners = {
        wb_taller: S.bizEco.businesses.wb_taller.owner,
        wb_rosa: S.bizEco.businesses.wb_rosa.owner
      };
      NP.forEach(npc => {
        const needs = business.ensureNpcNeeds(npc);
        const values = Object.assign({}, needs, {
          alimentos: Math.min(100, needs.alimentos + 26),
          bebidas: Math.min(100, needs.bebidas + 22),
          agua: Math.min(100, (needs.agua || 30) + (npc.L?.thirst < 50 ? 35 : 18)),
          comida_prep: Math.min(100, needs.comida_prep + 16),
          higiene: Math.min(100, needs.higiene + 9),
          materiales: Math.min(100, needs.materiales + 10),
          reparacion_tech: Math.min(100, needs.reparacion_tech + 8),
          auto_serv: Object.values(vehicles.ensure().units).some(unit =>
            unit.owner === npc.n && business.vehicleNeedsRepair(unit))
            ? Math.max(55, needs.auto_serv || 0) : 0,
          farmacia: Math.min(100, needs.farmacia + 6),
          ropa: Math.min(100, needs.ropa + 5)
        });
        const active = new Set(needKeys.filter(key => {
          const bodily = key === 'alimentos' || key === 'comida_prep'
            ? Math.max(0, 100 - (npc.L?.h ?? 100))
            : key === 'agua' || key === 'bebidas'
              ? Math.max(0, 100 - (npc.L?.thirst ?? 100)) : 0;
          return Math.max(values[key] || 0, bodily) >= 55;
        }));
        generatedToday.set(npc.n, active);
        active.forEach(key => {
          ensureFunnel(key).generated++;
          if (key === 'auto_serv' && firstAutoNeedDay === null) firstAutoNeedDay = day;
        });
      });
      business.dailyTick();
      generatedToday.forEach((active, npcName) => {
        const detected = detectedToday.get(npcName) || new Set();
        active.forEach(key => {
          if (detected.has(key)) return;
          const discarded = ensureFunnel(key).discarded;
          discarded.limite_dos_necesidades_diarias =
            (discarded.limite_dos_necesidades_diarias || 0) + 1;
        });
      });
      const newHistory = S.bizEco.history.slice(0, S.bizEco.history.length - previousHistoryLength);
      newHistory.forEach(entry => {
        const id = entry.includes('Taller de Chino') ? 'wb_taller'
          : entry.includes('Colmado de Rosa') ? 'wb_rosa' : '';
        if (!id) return;
        const type = entry.includes('cerró sus puertas') ? 'cierre'
          : entry.includes('reabrió') ? 'reapertura' : '';
        if (!type) return;
        const biz = S.bizEco.businesses[id];
        const closeRow = type === 'cierre' ? biz.dailyLedger.find(row => row.day === day) : null;
        businessEvents.push({
          day, id, type, previousOwner: previousOwners[id], message: entry,
          cashAtClose: closeRow?.cashAfter ?? null,
          inventoryAtClose: closeRow ? closeRow.inventoryStored + closeRow.inventoryDisplayed : null,
          ownerCash: NP.find(npc => npc.n === previousOwners[id])?.L.m ?? null
        });
      });
      vehicles.dailyTick();
      if (day === 63) {
        Object.values(vehicles.ensure().units)
          .filter(unit => ['Chino, mecánico', 'Lic. Vargas', 'Camila, hotel'].includes(unit.owner))
          .forEach(unit => {
            const owner = NP.find(npc => npc.n === unit.owner);
            const damage = Object.values(unit.components).reduce((sum, value) => sum + 100 - value, 0);
            vehicleSnapshots.push({
              day, owner: unit.owner, cash: owner?.L.m ?? null,
              autoNeed: S.bizEco.npcNeeds[unit.owner]?.auto_serv ?? null,
              damaged: unit.damages.length > 0 || Object.values(unit.components).some(value => value < 85),
              estimatedRepairCost: Math.max(15, Math.round(damage * .36)),
              workshops: Object.values(S.bizEco.businesses).filter(biz => biz.type === 'taller_mec')
                .map(biz => ({ id: biz.id, status: biz.status, mechanicAvailable: biz.employees.some(employee => !employee.absentToday) }))
            });
          });
      }
      infra.dailyTick();
      strategic.dailyTick();
      strategic.ensure().decisionLog.forEach(item => {
        if (/evaluar_cierre_preventivo|reducir_compras|modificar_precio/.test(item.action)) {
          decisionHistory.set(item.id, item);
        }
      });
      if (day <= 7 || day === 30) {
        dailySnapshots.push({
          day,
          businesses: ['wb_taller', 'wb_rosa'].map(id => {
            const biz = S.bizEco.businesses[id];
            const ledger = biz.dailyLedger?.[0] || null;
            return {
              id, owner: biz.owner, status: biz.status, closeReason: biz.closeReason || '',
              cash: biz.cash, inventory: biz.invStored + biz.invDisplayed,
              sales: ledger?.sales ?? 0, customers: ledger?.customers ?? 0,
              potentialDemand: ledger?.potentialDemand ?? 0,
              purchases: ledger?.purchases ?? 0, transport: ledger?.transport ?? 0,
              spoilage: ledger?.spoilage ?? 0, netProfit: ledger?.netProfit ?? 0,
              debt: biz.debtSupplier || 0
            };
          }),
          vehicles: Object.values(vehicles.ensure().units).filter(unit =>
            ['Chino, mecánico', 'Lic. Vargas', 'Camila, hotel'].includes(unit.owner))
            .map(unit => ({
              id: unit.id, owner: unit.owner,
              km: unit.km, wear: Object.values(unit.components).reduce((sum,value)=>sum+100-value,0),
              minComponent: Math.min(...Object.values(unit.components)), damages: unit.damages.slice(),
              workOrders: (unit.workOrders || []).map(order => ({
                day: order.day, status: order.status, cost: order.cost
              }))
            })),
          autoServiceAttempts: autoServiceAttempts.filter(attempt => attempt.day === day),
          funnel: {
            auto_serv: decisionFunnel.byNeed.auto_serv
              ?Object.assign({},decisionFunnel.byNeed.auto_serv):null,
            contracts: Object.assign({},decisionFunnel.contracts)
          }
        });
      }
    }

    const measure = id => {
      const biz = S.bizEco.businesses[id];
      const rows = biz.dailyLedger || [];
      const stages = biz.cycleLedger || [];
      const supplierId = id === 'wb_rosa' ? 'dist_alimentos' : 'dist_auto';
      const unitCost = business.ensure().suppliers[supplierId]?.unitCost || 0;
      const openDays = rows.length;
      const purchases = rows.reduce((sum, row) => sum + row.purchases, 0);
      const transport = rows.reduce((sum, row) => sum + row.transport, 0);
      const ownerCash = NP.find(npc => npc.n === biz.owner)?.L.m ?? null;
      const businessNetWorth = biz.cash + (biz.bankCash || 0) + (biz.safeCash || 0)
        + (biz.invStored + biz.invDisplayed) * unitCost - (biz.debtSupplier || 0) - (biz.taxDue || 0);
      return {
        owner: biz.owner,
        status: biz.status,
        closedDay: biz.closedD || null,
        sales: rows.reduce((sum, row) => sum + row.sales, 0),
        customers: rows.reduce((sum, row) => sum + row.customers, 0),
        potentialCustomers: rows.reduce((sum, row) => sum + row.potentialDemand, 0),
        unitsSold: biz.stats.totalUnits || 0,
        unitsExpired: rows.reduce((sum, row) => sum + row.spoilage, 0),
        profitLoss: rows.reduce((sum, row) => sum + row.netProfit, 0),
        grossAfterGoods: rows.reduce((sum, row) => sum + row.sales, 0) - purchases,
        operatingExpenses: rows.reduce((sum, row) =>
          sum + row.salaries + row.rent + row.electricity + row.maintenance, 0),
        openDays,
        averageCustomersPerOpenDay:openDays
          ?rows.reduce((sum, row) => sum + row.customers, 0)/openDays:0,
        lostSales:{price:biz.stats.lostPrice||0,stock:biz.stats.lostStock||0,
          staff:biz.stats.lostStaff||0,noEquipment:biz.stats.lostNoEquip||0},
        cash: biz.cash,
        ownerCash,
        businessNetWorth,
        recordedLiquidWealth: ownerCash === null ? null : ownerCash + businessNetWorth,
        orders: stages.filter(row => row.stage === 'pedido').length,
        received: stages.filter(row => row.stage === 'recepcion')
          .reduce((sum, row) => sum + (row.evidence?.units || 0), 0),
        pending: biz.pendingOrders.length,
        inventory: biz.invStored + biz.invDisplayed,
        initialInventory:initialInventory[id],
        purchases,
        transport,
        prevention: biz.preventiveLog?.length || 0,
        preventionApplied: (biz.preventiveLog || []).filter(item => item.applied === 1).length,
        preventionNoChange: (biz.preventiveLog || []).filter(item => item.applied === 0).length
      };
    };
    const contracts = S.bizEco.contracts || [];
    const vehiclesState = vehicles.ensure();
    const shopUnits = Object.values(vehiclesState.units)
      .filter(unit => ['Chino, mecánico', 'Lic. Vargas', 'Camila, hotel'].includes(unit.owner));
    const repairs = Object.values(vehiclesState.units)
      .flatMap(unit => unit.workOrders || [])
      .filter(order => order.status === 'completada' && ['wb_taller', 'wb_taller_sur'].includes(order.bizId)).length;
    return {
      seed,
      chino: measure('wb_taller'),
      rosa: measure('wb_rosa'),
      repairs,
      businessEvents: businessEvents.filter(event => ['wb_taller', 'wb_rosa'].includes(event.id)),
      autoServiceAttempts: autoServiceAttempts.reduce((counts, attempt) => {
        const reason = attempt.ok ? 'reparacion' : attempt.reason || 'sin_motivo';
        counts[reason] = (counts[reason] || 0) + 1;
        return counts;
      }, {}),
      firstAutoNeedDay,
      autoServiceAttemptByNpc: autoServiceAttempts.reduce((counts, attempt) => {
        counts[attempt.npc] = (counts[attempt.npc] || 0) + 1;
        return counts;
      }, {}),
      vehicleSnapshots,
      damagedVehicles: shopUnits.filter(unit => unit.damages?.length
        || Object.values(unit.components || {}).some(value => value < 85)).length,
      logisticsDelivered: vehiclesState.logistics.filter(order => order.status === 'entregado'
        && ['wb_taller', 'wb_rosa'].includes(order.bizId)).length,
      negotiatedContracts: contracts.filter(contract => ['contraoferta', 'aceptado', 'rechazado', 'vencido', 'incumplido'].includes(contract.status)).length,
      executedContracts: contracts.filter(contract => contract.status === 'cumplido').length,
      preventiveDecisions: [...decisionHistory.values()].map(item => ({
        day: item.day, actor: item.actor, action: item.action, affected: item.affected
      })),
      dailySnapshots,
      decisionFunnel,
      preventiveActions: preventiveActions.filter(action => ['wb_taller', 'wb_rosa'].includes(action.bizId)),
      days: { business: S.bizEco.lastDailyD, vehicles: vehiclesState.lastDailyD, strategic: S.strategicNPC.lastDailyD }
    };
  });
  t.diagnostic(JSON.stringify(runs));
  assert.deepEqual(runs.map(run => run.days), [
    { business: 365, vehicles: 365, strategic: 365 },
    { business: 365, vehicles: 365, strategic: 365 }
  ]);
  assert.ok(runs.every(run => Number.isFinite(run.chino.sales) && Number.isFinite(run.rosa.sales)));
  assert.ok(runs.every(run => run.rosa.orders > 0 && run.rosa.received > 0));
  assert.ok(runs.every(run => run.preventiveDecisions.length > 0));
});

test('laboratorio Fase V: viabilidad comparada de diez semillas a 7, 15 y 30 días', t => {
  const seeds=[1,3,5,7,11,17,19,23,29,31];
  const runs=[];
  for(const seed of seeds){
    const worlds=[7,15,30].map(duration=>{
      const {S,NP,context,infra,business,vehicles,strategic}=integratedWorld(seed,true);
      const initialOpenIds=new Set(Object.values(S.bizEco.businesses).filter(biz=>biz.status==='open').map(biz=>biz.id));
      let previousOpenIds=initialOpenIds;
      const daily=[];
      for(let day=1;day<=duration;day++){
        S.d=day;context.PM=1;
        for(const hour of [720,1320]){
          S.t=hour;
          infra.updatePower(12);infra.updateWater(12);infra.updateTelecom(12);infra.updateFuelAndShops(12);
        }
        business.dailyTick();vehicles.dailyTick();infra.dailyTick();strategic.dailyTick();
        if(duration===30){
          const openIds=new Set(Object.values(S.bizEco.businesses).filter(biz=>biz.status==='open').map(biz=>biz.id));
          const suspensions=Object.values(S.bizEco.businesses).filter(biz=>(biz.tempClosedUntil||0)>=S.d).length;
          const labor=Object.values(S.bizEco.labor||{});
          daily.push({
            day:S.d,
            open:openIds.size,
            closed:Object.values(S.bizEco.businesses).length-openIds.size,
            employed:labor.filter(row=>row.status==='employed').length,
            unemployed:labor.filter(row=>row.status==='unemployed').length,
            npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
            businessCash:Math.round(Object.values(S.bizEco.businesses).reduce((sum,biz)=>sum+(biz.cash||0)+(biz.safeCash||0)+(biz.bankCash||0),0)),
            suspensions,
            newClosures:[...previousOpenIds].filter(id=>!openIds.has(id)),
            newOpenings:[...openIds].filter(id=>!previousOpenIds.has(id))
          });
          previousOpenIds=openIds;
        }
      }
      const businesses=Object.values(S.bizEco.businesses);
      const open=businesses.filter(biz=>biz.status==='open');
      const catalog=runInContext('BIZ_CATALOG',context);
      const byType=Object.fromEntries(Object.entries(catalog).map(([type,cat])=>{
        const list=businesses.filter(biz=>biz.type===type);
        if(!list.length)return [type,null];
        return [type,{
          open:list.filter(biz=>biz.status==='open').length,
          closed:list.filter(biz=>biz.status==='closed').length,
          sales:list.reduce((sum,biz)=>sum+(biz.stats?.totalSales||0),0),
          net:list.reduce((sum,biz)=>sum+(biz.dailyLedger||[]).reduce((a,row)=>a+(row.netProfit||0),0),0),
          inventory:list.reduce((sum,biz)=>sum+(biz.invStored||0)+(biz.invDisplayed||0),0)
        }];
      }).filter(([,value])=>value));
      const labor=Object.values(S.bizEco.labor||{});
      const wages=businesses.reduce((sum,biz)=>sum+(biz.dailyLedger||[]).reduce((part,row)=>part+(row.salaries||0),0),0);
      const savings=labor.reduce((sum,row)=>sum+(row.savings||0),0);
      const householdDebt=labor.reduce((sum,row)=>sum+(row.debt||0),0);
      const consumption=businesses.reduce((sum,biz)=>sum+(biz.stats?.totalSales||0),0);
      runs.push({
        seed,duration,
        open:open.length,closed:businesses.length-open.length,
        classification:duration===30?(open.length>=6?'economia_operativa':open.length>=3?'economia_vulnerable':open.length>=1?'economia_en_crisis':'colapso_economico'):null,
        daily,
        openTypes:Object.fromEntries(open.map(biz=>[biz.id,biz.type])),
        employment:{employed:labor.filter(row=>row.status==='employed').length,unemployed:labor.filter(row=>row.status==='unemployed').length,owners:labor.filter(row=>row.status==='owner').length},
        npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
        businessCash:Math.round(businesses.reduce((sum,biz)=>sum+(biz.cash||0)+(biz.safeCash||0)+(biz.bankCash||0),0)),
        household:{population:NP.length,employed:labor.filter(row=>row.status==='employed').length,unemployed:labor.filter(row=>row.status==='unemployed').length,wages,savings,householdDebt,consumption},
        monetary:{bank:Number.isFinite(S.bank)?S.bank:0,government:Number.isFinite(S.ceroTax)?S.ceroTax:0,
          providers:S.bizEco.circulationLedger.filter(row=>row.toAccount==='proveedor').reduce((sum,row)=>sum+(row.amount||0),0),
          wages:S.bizEco.circulationLedger.filter(row=>row.kind==='laboral').reduce((sum,row)=>sum+(row.amount||0),0),
          consumption:S.bizEco.circulationLedger.filter(row=>row.kind==='consumo_real'||row.kind==='servicio_real').reduce((sum,row)=>sum+(row.amount||0),0)},
        circulation:S.bizEco.circulationLedger.length,
        contracts:S.bizEco.contracts.length,
        fulfilled:S.bizEco.contracts.filter(contract=>contract.status==='cumplido').length,
        repairs:Object.values(vehicles.ensure().units).reduce((sum,unit)=>sum+(unit.workOrders||[]).filter(order=>order.status==='completada').length,0),
        byType
      });
      return runs.at(-1);
    });
  }
  const summaries=runs.map(run=>({
    seed:run.seed,duration:run.duration,open:run.open,closed:run.closed,
    classification:run.classification,
    firstDivergence:run.duration===30?(run.daily.find(row=>row.newClosures.length||row.newOpenings.length)?.day||null):null,
    openTypes:run.openTypes,
    closeReasons:Object.fromEntries(Object.entries(run.byType||{}).filter(([,value])=>value?.closed>0).map(([type,value])=>[type,{closed:value.closed,net:value.net,inventory:value.inventory}])),
    employed:run.employment.employed,unemployed:run.employment.unemployed,
    household:run.household,
    npcCash:run.npcCash,businessCash:run.businessCash,
    contracts:run.contracts,fulfilled:run.fulfilled,repairs:run.repairs
  }));
  t.diagnostic(JSON.stringify(summaries));
  assert.equal(runs.length,30);
  assert.ok(runs.every(run=>run.open>=0&&run.closed>=0));
  assert.ok(runs.filter(run=>run.duration===30).some(run=>run.open>=1));
});

test('Fase VI: viabilidad prolongada 90 y 365 días con semillas conocidas y reserva', t => {
  const seeds=[17,29,37,53];
  const runs=[];
  for(const seed of seeds){
    for(const duration of [90,365]){
      const {S,NP,context,infra,business,vehicles,strategic}=integratedWorld(seed,true);
      for(let day=1;day<=duration;day++){
        S.d=day;context.PM=1;
        for(const hour of [720,1320]){
          S.t=hour;
          infra.updatePower(12);infra.updateWater(12);infra.updateTelecom(12);infra.updateFuelAndShops(12);
        }
        business.dailyTick();vehicles.dailyTick();infra.dailyTick();strategic.dailyTick();
      }
      const businesses=Object.values(S.bizEco.businesses);
      const open=businesses.filter(biz=>biz.status==='open').length;
      const labor=Object.values(S.bizEco.labor||{});
      runs.push({
        seed,duration,open,closed:businesses.length-open,
        employed:labor.filter(row=>row.status==='employed').length,
        unemployed:labor.filter(row=>row.status==='unemployed').length,
        npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
        businessCash:Math.round(businesses.reduce((sum,biz)=>sum+(biz.cash||0)+(biz.safeCash||0)+(biz.bankCash||0),0)),
        contracts:S.bizEco.contracts.filter(contract=>contract.status==='cumplido').length,
        repairs:Object.values(vehicles.ensure().units).reduce((sum,unit)=>sum+(unit.workOrders||[]).filter(order=>order.status==='completada').length,0)
      });
    }
  }
  t.diagnostic(JSON.stringify(runs));
  assert.equal(runs.length,8);
  assert.ok(runs.every(run=>Number.isFinite(run.open)&&run.open>=0&&run.open<=9));
  assert.ok(runs.every(run=>Number.isFinite(run.businessCash)));
});

test('Fase VI: población ampliada mantiene actividad en comunidad integrada', t => {
  const runs=[17,29].map(seed=>{
    const {S,NP,context,infra,business,vehicles,strategic}=integratedWorld(seed,false);
    for(let day=1;day<=365;day++){
      S.d=day;context.PM=1;
      for(const hour of [720,1320]){
        S.t=hour;
        infra.updatePower(12);infra.updateWater(12);infra.updateTelecom(12);infra.updateFuelAndShops(12);
      }
      business.dailyTick();if(vehicles)vehicles.dailyTick();infra.dailyTick();if(strategic)strategic.dailyTick();
    }
    const businesses=Object.values(S.bizEco.businesses);
    return{
      seed,population:NP.length,
      open:businesses.filter(biz=>biz.status==='open').length,
      closed:businesses.filter(biz=>biz.status==='closed').length,
      npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
      sales:businesses.reduce((sum,biz)=>sum+(biz.stats?.totalSales||0),0),
      contracts:S.bizEco.contracts.filter(contract=>contract.status==='cumplido').length
    };
  });
  t.diagnostic(JSON.stringify(runs));
  assert.equal(runs.length,2);
  assert.ok(runs.every(run=>run.population>=100&&Number.isFinite(run.open)));
});

test('Fase V-C: semillas de reserva verifican resistencia fuera del ajuste conocido', t => {
  const seeds=[37,41,43,47,53];
  const runs=seeds.map(seed=>{
    const {S,NP,context,infra,business,vehicles,strategic}=integratedWorld(seed,true);
    for(let day=1;day<=30;day++){
      S.d=day;context.PM=1;
      for(const hour of [720,1320]){
        S.t=hour;
        infra.updatePower(12);infra.updateWater(12);infra.updateTelecom(12);infra.updateFuelAndShops(12);
      }
      business.dailyTick();vehicles.dailyTick();infra.dailyTick();strategic.dailyTick();
    }
    const businesses=Object.values(S.bizEco.businesses);
    return{
      seed,
      open:businesses.filter(biz=>biz.status==='open').length,
      closed:businesses.filter(biz=>biz.status==='closed').length,
      npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
      contracts:S.bizEco.contracts.length,
      fulfilled:S.bizEco.contracts.filter(contract=>contract.status==='cumplido').length
    };
  });
  t.diagnostic(JSON.stringify(runs));
  assert.equal(runs.length,5);
  assert.ok(runs.every(run=>Number.isFinite(run.open)&&run.contracts>=run.fulfilled));
});

test('Fase V-C: contrafactuales separados para abastecimiento, empleo, suspensión e historial vehicular', t => {
  const cases=['baseline','sin_abastecimiento','sin_empleo','sin_suspension','historial_neutral'];
  const runs=cases.map(name=>{
    const opts={};const seed=17;
    const world=integratedWorld(seed,true);
    const {S,NP,context,infra,business,vehicles,strategic}=world;
    if(name==='sin_abastecimiento')business.initiateAutonomousSupplyContracts=()=>[];
    if(name==='sin_empleo')business.placeUnemployed=()=>{};
    if(name==='sin_suspension')S._economicLab={disableSuspension:true};
    if(name==='historial_neutral'){
      Object.values(vehicles.ensure().units).forEach(unit=>{
        unit.km=Math.round(unit.km||1000);
        unit.history=(unit.history||[]).filter(item=>!/Historial previo|Historial:/i.test(item));
        unit.components={motor:92,transmision:94,frenos:92,neumaticos:90,suspension:90,bateria:95,electrico:96,radiador:93,carroceria:95};
      });
    }
    for(let day=1;day<=30;day++){
      S.d=day;context.PM=1;
      for(const hour of [720,1320]){
        S.t=hour;
        infra.updatePower(12);infra.updateWater(12);infra.updateTelecom(12);infra.updateFuelAndShops(12);
      }
      business.dailyTick();vehicles.dailyTick();infra.dailyTick();strategic.dailyTick();
    }
    const businesses=Object.values(S.bizEco.businesses);
    const labor=Object.values(S.bizEco.labor||{});
    return{
      name,
      open:businesses.filter(biz=>biz.status==='open').length,
      closed:businesses.filter(biz=>biz.status==='closed').length,
      employed:labor.filter(row=>row.status==='employed').length,
      unemployed:labor.filter(row=>row.status==='unemployed').length,
      npcCash:Math.round(NP.reduce((sum,npc)=>sum+(npc.L?.m||0),0)),
      businessCash:Math.round(businesses.reduce((sum,biz)=>sum+(biz.cash||0)+(biz.safeCash||0)+(biz.bankCash||0),0)),
      contracts:S.bizEco.contracts.length,
      fulfilled:S.bizEco.contracts.filter(contract=>contract.status==='cumplido').length,
      repairs:Object.values(vehicles.ensure().units).reduce((sum,unit)=>sum+(unit.workOrders||[]).filter(order=>order.status==='completada').length,0)
    };
  });
  t.diagnostic(JSON.stringify(runs));
  assert.equal(runs.length,5);
  assert.ok(runs.every(run=>Number.isFinite(run.open)&&Number.isFinite(run.npcCash)));
});

test('60 auditoría: diez semillas mantienen comercio, vehículos y director durante 30 días', t => {
  const seeds = [1, 3, 5, 7, 11, 17, 19, 23, 29, 31];
  const runs = seeds.map(seed => {
    const { S, NP, context, infra, business, vehicles, strategic } = integratedWorld(seed, true);
    const snapshots = [];
    for (let day = 1; day <= 30; day++) {
      S.d = day;
      context.PM = 1;
      for (const hour of [720, 1320]) {
        S.t = hour;
        infra.updatePower(12);
        infra.updateWater(12);
        infra.updateTelecom(12);
        infra.updateFuelAndShops(12);
      }
      business.dailyTick();
      vehicles.dailyTick();
      infra.dailyTick();
      strategic.dailyTick();
      if (day === 7 || day === 30) {
        snapshots.push({
          day,
          repairs: Object.values(vehicles.ensure().units)
            .flatMap(unit => unit.workOrders || [])
            .filter(order => order.status === 'completada').length,
          contracts: S.bizEco.contracts.filter(contract => contract.status === 'cumplido').length,
          shopsOpen: Object.values(S.bizEco.businesses).filter(biz => biz.status === 'open').length,
          rosaSales: S.bizEco.businesses.wb_rosa.stats.totalSales,
          chinoStatus: S.bizEco.businesses.wb_taller.status
        });
      }
    }
    assert.deepEqual({
      business: S.bizEco.lastDailyD,
      vehicles: vehicles.ensure().lastDailyD,
      strategic: S.strategicNPC.lastDailyD
    }, { business: 30, vehicles: 30, strategic: 30 });
    assert.ok(NP.every(person => Number.isFinite(person.L.m) && person.L.m >= 0));
    assert.ok(Object.values(S.bizEco.businesses).every(biz =>
      Number.isFinite(biz.cash) && biz.invStored >= 0 && biz.invDisplayed >= 0));
    return { seed, snapshots };
  });
  t.diagnostic(JSON.stringify(runs));
  assert.equal(runs.length, 10);
  assert.ok(runs.every(run => run.snapshots.length === 2));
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
