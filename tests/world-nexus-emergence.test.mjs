import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const nexusSource = readFileSync(new URL('../js/63-world-nexus.js', import.meta.url), 'utf8');
const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const mainSource = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');
const caribSource = readFileSync(new URL('../js/34-caribbean-life.js', import.meta.url), 'utf8');

function nexusWorld({night = false, honG = 0, boticaStock = 4} = {}) {
  const S = {
    d: 3, t: night ? 1320 : 600,
    hon: {g: honG, p: 0, c: 0, m: 0, k: 0},
    eco: {heat: {barrio: 10, ciudad: 4}},
    city: {distVal: {barrio: 1.0, ciudad: 1.0, puerto: 1.0, playa: 1.0}},
    grid: {watCut: 0, netCut: 0},
    nexus: null
  };
  const infraState = {
    power: {substations: {barrio: {status: 'ok'}, ciudad: {status: 'ok'}}},
    water: {reservoirs: {barrio: {pressure: 70, level: 80, leak: 0}}},
    net: {nodes: {barrio: {status: 'activo'}}},
    fuel: {terminal: {diesel: {stock: 1000}, gasolina: {stock: 1000}}},
    shops: {
      botica: {n: 'Botica del Barrio', dist: 'barrio', stock: {med_suero: boticaStock}},
      rosa: {n: 'Colmado de Rosa', dist: 'barrio', stock: {arroz: 8}}
    }
  };
  const caribState = {
    trash: {bins: [{id: 'b1', dist: 'barrio', fill: 92}]},
    union: {strike: 0}
  };
  const repairs = [];
  const newsLog = [];
  const rumors = [];
  let barterTicks = 0;
  let ecoHeatCalls = 0;

  const AM = [
    {n: 'Vecino 1', x: 2, z: 2, vis: 1, L: {hp: 90, e: 80}},
    {n: 'Vecino 2', x: 3, z: 1, vis: 1, L: {hp: 85, e: 75}},
    {n: 'Vecino 3', x: 4, z: 2, vis: 1, L: {hp: 80, e: 70}}
  ];

  const context = vm.createContext({
    S, tm: 100, NT: night, BLK: false, UBOX: [],
    AM, NP: [{n: 'Doña Rosa'}], pl: {x: 0, z: 0},
    DINFO: {barrio: {n: 'Barrio Sur'}, ciudad: {n: 'Distrito Central'}},
    distAt: () => 'barrio',
    esc: s => String(s),
    show: () => {},
    INFRA: {ensure: () => infraState},
    CARIB: {ensure: () => caribState},
    ECO: {addHeat: (d, n) => { ecoHeatCalls++; S.eco.heat[d] = (S.eco.heat[d] || 0) + n; }},
    NPC_SOCIAL: {tickBarter: dt => { barterTicks += dt; }},
    INFO_GOV: {publishInfo: entry => rumors.push(entry)},
    STRATEGIC_NPC: {
      requestRepair: (actor, kind, dist) => repairs.push({actor, kind, dist}),
      recordNews: (cat, title, body, key) => newsLog.push({cat, title, body, key})
    }
  });

  vm.runInContext(`${nexusSource}\nglobalThis.nexus = WORLD_NEXUS;`, context);
  return {
    nexus: context.nexus, S, infraState, caribState, AM,
    repairs, newsLog, rumors,
    getBarterTicks: () => barterTicks,
    getEcoHeatCalls: () => ecoHeatCalls
  };
}

test('trash overflow cascades organically through health demand, botica depletion, and neighborhood barter', () => {
  const {nexus, S, infraState, AM, rumors, getBarterTicks} = nexusWorld({boticaStock: 4});

  const root = nexus.emit('trash_overflow', {district: 'barrio', force: true});
  assert.ok(root);

  const signals = S.nexus.chainLog.map(e => e.signal);
  assert.ok(signals.includes('trash_overflow'));
  assert.ok(signals.includes('health_demand'));
  assert.ok(signals.includes('stock_depleted'));
  assert.ok(signals.includes('barter_surge'));

  const healthEvt = S.nexus.chainLog.find(e => e.signal === 'health_demand');
  const stockEvt = S.nexus.chainLog.find(e => e.signal === 'stock_depleted');
  const barterEvt = S.nexus.chainLog.find(e => e.signal === 'barter_surge');
  assert.equal(healthEvt.causeId, root.id);
  assert.equal(stockEvt.causeId, healthEvt.id);
  assert.equal(barterEvt.causeId, stockEvt.id);
  assert.equal(barterEvt.depth, 3);

  assert.equal(AM[0].L.hp, 84);
  assert.ok(infraState.shops.botica.stock.med_suero <= 2);
  assert.ok(nexus.priceFactor('barrio') > 1.0);
  assert.ok(nexus.barterBoost('barrio') > 1.0);
  assert.ok(getBarterTicks() > 0);
  assert.ok(rumors.some(r => /Escasez/.test(r.title)));
});

test('night power cut cascades into security drop, local value erosion without magic transfer, repair dispatch, and news', () => {
  const {nexus, S, repairs, newsLog, getEcoHeatCalls} = nexusWorld({night: true});
  const barrioBefore = S.city.distVal.barrio;
  const ciudadBefore = S.city.distVal.ciudad;

  const root = nexus.emit('power_cut', {district: 'barrio', force: true});
  const secEvt = S.nexus.chainLog.find(e => e.signal === 'security_drop');

  assert.ok(secEvt);
  assert.equal(secEvt.causeId, root.id);
  assert.equal(getEcoHeatCalls(), 1);
  assert.ok(S.city.distVal.barrio < barrioBefore);
  assert.equal(S.city.distVal.ciudad, ciudadBefore);
  assert.equal(repairs.length, 1);
  assert.equal(repairs[0].kind, 'power');
  assert.ok(newsLog.some(n => n.cat === 'seguridad'));
});

test('social tension peak bifurcates by district socialCohesion (independent of player S.hon.g)', () => {
  const highCohesion = nexusWorld({honG: 0});
  highCohesion.nexus.ensure().field.barrio.socialCohesion = 72;
  highCohesion.nexus.emit('social_tension_peak', {district: 'barrio', force: true});
  assert.ok(highCohesion.S.nexus.chainLog.some(e => e.signal === 'neighbor_solidarity'));
  assert.equal(highCohesion.caribState.union.strike, 0);

  const lowCohesion = nexusWorld({honG: 50});
  lowCohesion.nexus.ensure().field.barrio.socialCohesion = 30;
  lowCohesion.nexus.emit('social_tension_peak', {district: 'barrio', force: true});
  assert.equal(lowCohesion.caribState.union.strike, 1);
  assert.ok(lowCohesion.S.nexus.chainLog.some(e => e.signal === 'logistics_disrupted'));
  assert.ok(lowCohesion.S.nexus.chainLog.some(e => e.signal === 'stock_depleted'));
  assert.ok(lowCohesion.S.nexus.chainLog.some(e => e.signal === 'barter_surge'));
});

test('relief events stabilize district metrics and cascade depth guard stops runaway loops', () => {
  const {nexus, S} = nexusWorld();
  S.nexus = nexus.ensure();
  S.nexus.field.barrio.socialTension = 60;
  const valBefore = S.city.distVal.barrio;
  const heatBefore = S.eco.heat.barrio;

  nexus.emit('relief_event', {district: 'barrio', force: true});
  assert.ok(S.city.distVal.barrio > valBefore);
  assert.ok(S.eco.heat.barrio < heatBefore);
  assert.equal(S.nexus.field.barrio.socialTension, 45);

  const blocked = nexus.emit('power_cut', {district: 'barrio', depth: 6, force: true});
  assert.equal(blocked, null);
});

test('WORLD_NEXUS is wired into index.html, main loop tick, and Sandbox inspector', () => {
  assert.match(indexHtml, /js\/63-world-nexus\.js/);
  assert.match(mainSource, /WORLD_NEXUS\.tick\(sdt\)/);
  assert.match(caribSource, /WORLD_NEXUS\.openInspectorDlg\(\)/);
});
