import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const nexusSource = readFileSync(new URL('../js/63-world-nexus.js', import.meta.url), 'utf8');

function createSim({night = false, day = 1, playerDist = 'barrio', savedNexus = null} = {}) {
  const S = {
    d: day, t: night ? 1320 : 600,
    hon: {g: 0, p: 0, c: 0, m: 0, k: 0},
    eco: {heat: {barrio: 10, ciudad: 5, puerto: 8, playa: 4}, npcMem: {}},
    city: {distVal: {barrio: 1.0, ciudad: 1.0, puerto: 1.0, playa: 1.0}},
    grid: {watCut: 0, netCut: 0},
    life: {rels: {'Doña Rosa': 25, 'Mateo': 20}},
    nexus: savedNexus ? JSON.parse(JSON.stringify(savedNexus)) : null
  };
  const infraState = {
    power: {substations: {barrio: {status: 'ok'}, ciudad: {status: 'ok'}, puerto: {status: 'ok'}, playa: {status: 'ok'}}},
    water: {reservoirs: {barrio: {pressure: 70, level: 80, leak: 0}}},
    net: {nodes: {barrio: {status: 'activo'}}},
    fuel: {terminal: {diesel: {stock: 600}, gasolina: {stock: 600}}},
    shops: {
      botica: {n: 'Botica Barrio Sur', dist: 'barrio', cash: 120, stock: {med_suero: 2, leche_fresca: 5}},
      farmacia_centro: {n: 'Farmacia Central', dist: 'ciudad', cash: 200, stock: {med_suero: 10}},
      rosa: {n: 'Colmado de Rosa', dist: 'barrio', cash: 150, status: 'open', bankrupt: false, stock: {arroz: 8, leche_fresca: 6}}
    }
  };
  const caribState = {
    trash: {bins: [{id: 'b1', dist: 'barrio', fill: 20}]},
    union: {strike: 0}
  };
  const AM = [
    {n: 'Doña Rosa', x: 1, z: 1, vis: 1, L: {hp: 95, e: 80, m: 40}},
    {n: 'Mateo', x: 2, z: 1, vis: 1, L: {hp: 90, e: 80, m: 35}},
    {n: 'Clara', x: 3, z: 1, vis: 1, L: {hp: 90, e: 80, m: 30}},
    {n: 'Luis', x: 4, z: 1, vis: 1, L: {hp: 90, e: 80, m: 25}}
  ];
  const repairs = [];
  const context = vm.createContext({
    S, tm: 100, NT: night, BLK: false, UBOX: [],
    AM, NP: [{n: 'Doña Rosa'}], pl: {x: playerDist === 'barrio' ? 0 : 76, z: playerDist === 'barrio' ? 0 : -76},
    DINFO: {barrio: {n: 'Barrio Sur'}, ciudad: {n: 'Distrito Central'}, puerto: {n: 'Puerto'}, playa: {n: 'Costa Dorada'}},
    distAt: (x) => x > 40 ? 'playa' : 'barrio',
    esc: s => String(s),
    show: () => {},
    INFRA: {ensure: () => infraState},
    CARIB: {ensure: () => caribState},
    ECO: {addHeat: (d, n) => { S.eco.heat[d] = (S.eco.heat[d] || 0) + n; }},
    NPC_SOCIAL: {tickBarter: () => {}},
    INFO_GOV: {publishInfo: () => {}},
    STRATEGIC_NPC: {
      requestRepair: (actor, kind, dist) => repairs.push({actor, kind, dist}),
      recordNews: () => {}
    }
  });
  vm.runInContext(`${nexusSource}\nglobalThis.nexus = WORLD_NEXUS;`, context);
  return {context, nexus: context.nexus, S, infraState, caribState, AM, repairs};
}

test('161: two independent faults in the same district both emit and receive dispatch tickets', () => {
  const {nexus, S} = createSim();
  const e1 = nexus.emit('power_cut', {district: 'barrio', sourceId: 'ubox_rosa', data: {durationMin: 90}});
  const e2 = nexus.emit('power_cut', {district: 'barrio', sourceId: 'ubox_botica', data: {durationMin: 90}});
  assert.ok(e1 && e2);
  assert.notEqual(e1.id, e2.id);
  const open = S.nexus.dispatchQueue.filter(t => t.district === 'barrio' && t.status !== 'done');
  assert.equal(open.length, 2);
});

test('162: a 5-minute blackout avoids exaggerated economic consequences', () => {
  const {nexus, S, infraState} = createSim({night: true});
  const valBefore = S.city.distVal.barrio;
  const cashBefore = infraState.shops.rosa.cash;
  const e = nexus.emit('power_cut', {district: 'barrio', sourceId: 'brief_1', data: {durationMin: 5}, force: true});
  assert.equal(e.data.economicImpact, 0);
  assert.equal(S.city.distVal.barrio, valBefore);
  assert.equal(infraState.shops.rosa.cash, cashBefore);
  assert.ok(!S.nexus.chainLog.some(x => x.signal === 'refrigeration_loss'));
});

test('163: a 3-day blackout progressively escalates losses and refrigeration spoilage', () => {
  const {nexus, S, infraState} = createSim();
  const e1 = nexus.emit('power_cut', {district: 'barrio', sourceId: 'd1', data: {durationMin: 24 * 60}, force: true});
  const lossAfter1d = infraState.shops.rosa.lostValue;
  const e3 = nexus.emit('power_cut', {district: 'barrio', sourceId: 'd3', data: {durationMin: 72 * 60}, force: true});
  assert.ok(e3.data.economicImpact > e1.data.economicImpact);
  assert.ok(infraState.shops.rosa.lostValue > lossAfter1d);
  assert.ok(S.nexus.chainLog.some(x => x.signal === 'refrigeration_loss'));
});

test('164: repairing a fault after a business goes bankrupt keeps the bankruptcy intact', () => {
  const {nexus, infraState} = createSim();
  infraState.shops.rosa.status = 'closed';
  infraState.shops.rosa.bankrupt = true;
  infraState.shops.rosa.cash = 0;

  nexus.emit('relief_event', {district: 'barrio', sourceId: 'substation', data: {kind: 'power'}, force: true});
  assert.equal(infraState.shops.rosa.status, 'closed');
  assert.equal(infraState.shops.rosa.bankrupt, true);
  assert.equal(infraState.shops.rosa.cash, 0);
});

test('165: accumulating trash near a hospital increases local health demand', () => {
  const {nexus, S} = createSim();
  nexus.emit('trash_overflow', {district: 'barrio', sourceId: 'bin_hosp', data: {nearHospital: true}, force: true});
  const hd = S.nexus.chainLog.find(e => e.signal === 'health_demand');
  assert.ok(hd);
  assert.equal(hd.data.nearHospital, true);
});

test('166: when a local pharmacy runs out of medicine, sick NPCs pay and redirect to another pharmacy', () => {
  const {nexus, infraState, AM} = createSim();
  const rosaMoneyBefore = AM[0].L.m;
  const centralStockBefore = infraState.shops.farmacia_centro.stock.med_suero;

  nexus.emit('health_demand', {district: 'barrio', data: {affected: 4}, force: true});
  assert.equal(infraState.shops.botica.stock.med_suero, 0);
  assert.ok(AM[0].L.m < rosaMoneyBefore);
  assert.ok(infraState.shops.farmacia_centro.stock.med_suero < centralStockBefore);
});

test('167: replenishing pharmacy stock normalizes scarcity and prices', () => {
  const {nexus, S, infraState} = createSim();
  infraState.shops.botica.stock.med_suero = 0;
  nexus.recomputeField();
  nexus.emit('stock_depleted', {district: 'barrio', force: true});
  const highPrice = nexus.priceFactor('barrio');

  infraState.shops.botica.stock.med_suero = 20;
  nexus.emit('stock_replenished', {district: 'barrio', force: true});
  assert.ok(nexus.priceFactor('barrio') < highPrice);
  assert.ok(S.nexus.field.barrio.scarcityStress < 30);
});

test('168: simultaneous crises across two districts compete for finite crew capacity', () => {
  const {nexus, S} = createSim();
  S.nexus = nexus.ensure();
  S.nexus.crewCapacity = 1;
  nexus.emit('power_cut', {district: 'barrio', sourceId: 'b_sub', data: {durationMin: 120, priority: 70}, force: true});
  nexus.emit('power_cut', {district: 'ciudad', sourceId: 'c_sub', data: {durationMin: 120, priority: 85}, force: true});
  const assigned = S.nexus.dispatchQueue.filter(t => t.status === 'assigned');
  const pending = S.nexus.dispatchQueue.filter(t => t.status === 'pending');
  assert.equal(assigned.length, 1);
  assert.equal(assigned[0].district, 'ciudad');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].district, 'barrio');
});

test('169: a district stable for months improves its economy, security, and attracts businesses', () => {
  const {nexus, S} = createSim({day: 1});
  S.eco.heat.playa = 15;
  const valBefore = S.city.distVal.playa;
  for (let d = 2; d <= 65; d++) {
    S.d = d;
    nexus.onNewDay(d);
  }
  assert.ok(S.city.distVal.playa > valBefore);
  assert.ok(S.eco.heat.playa < 15);
  assert.ok(S.nexus.adaptation.playa.attractedBusinesses > 0);
  assert.equal(S.nexus.adaptation.playa.economyProfile, 'polo_seguro');
});

test('170 & 171: repeated night blackouts trigger generator adaptation and lower grid dependency', () => {
  const {nexus, S} = createSim({night: true});
  for (let i = 1; i <= 4; i++) {
    nexus.emit('power_cut', {district: 'barrio', sourceId: `night_${i}`, data: {durationMin: 120}, force: true});
  }
  const ad = S.nexus.adaptation.barrio;
  assert.ok(ad.generatorsOwned >= 2);
  assert.ok(ad.gridDependency < 1.0);
  assert.ok(S.nexus.chainLog.some(e => e.signal === 'community_adaptation'));
});

test('172: generator fuel demand reduces fuel terminal stock and slows deliveries', () => {
  const {nexus, S, infraState} = createSim({night: true});
  S.nexus = nexus.ensure();
  S.nexus.adaptation.barrio.generatorsOwned = 4;
  infraState.fuel.terminal.diesel.stock = 560;

  nexus.emit('power_cut', {district: 'barrio', sourceId: 'fuel_test', data: {durationMin: 600}, force: true});
  assert.ok(infraState.fuel.terminal.diesel.stock < 560);
  assert.ok(S.nexus.chainLog.some(e => e.signal === 'fuel_shortage'));
  assert.ok(S.nexus.adaptation.barrio.deliveryDelayFactor > 1.0);
});

test('173: installing cameras reduces local security stress and crime heat', () => {
  const {nexus, S} = createSim();
  S.eco.heat.barrio = 30;
  nexus.recomputeField();
  const stressBefore = S.nexus.field.barrio.securityStress;

  nexus.emit('camera_installed', {district: 'barrio', sourceId: 'cam_rosa', force: true});
  assert.equal(S.nexus.adaptation.barrio.camerasInstalled, 1);
  assert.ok(S.nexus.field.barrio.securityStress < stressBefore);
});

test('174: improved security raises district attractiveness and attracts businesses', () => {
  const {nexus, S} = createSim({day: 1});
  S.eco.heat.ciudad = 0;
  for (let d = 2; d <= 35; d++) {
    S.d = d;
    nexus.onNewDay(d);
  }
  nexus.recomputeField();
  assert.ok(S.nexus.field.ciudad.attractiveness >= 70);
  assert.ok(S.nexus.adaptation.ciudad.attractedBusinesses >= 1);
});

test('175: a strike disrupting logistics pushes merchants to activate alternate suppliers', () => {
  const {nexus, S} = createSim();
  nexus.emit('logistics_disrupted', {district: 'barrio', sourceId: 'strike_1', force: true});
  assert.equal(S.nexus.adaptation.barrio.altSupplierActive, true);
  assert.ok(S.nexus.chainLog.some(e => e.signal === 'supplier_switch'));
});

test('176: saving during a crisis and loading continues the chain without duplicating events', () => {
  const sim1 = createSim();
  const first = sim1.nexus.emit('power_cut', {district: 'barrio', sourceId: 'sub_1', cooldown: 60});
  assert.ok(first);

  const saved = JSON.parse(JSON.stringify(sim1.S.nexus));
  const sim2 = createSim({savedNexus: saved});
  const dup = sim2.nexus.emit('power_cut', {district: 'barrio', sourceId: 'sub_1', cooldown: 60});
  assert.equal(dup, null);
  assert.equal(sim2.S.nexus.stats.signals, saved.stats.signals);
});

test('177: moving far away from the affected district still advances the crisis autonomously', () => {
  const {nexus, S} = createSim({day: 1, playerDist: 'playa'});
  nexus.emit('power_cut', {district: 'barrio', sourceId: 'remote_1', data: {durationMin: 120}, force: true});
  assert.equal(S.nexus.dispatchQueue[0].status, 'assigned');

  S.d = 2;
  nexus.onNewDay(2);
  assert.equal(S.nexus.dispatchQueue[0].status, 'done');
  assert.ok(S.nexus.chainLog.some(e => e.signal === 'relief_event' && e.district === 'barrio'));
});

test('178: beneficiaries remember when the player helps resolve a crisis', () => {
  const {nexus, S} = createSim();
  nexus.emit('relief_event', {
    district: 'barrio', sourceId: 'sub_1', playerInvolved: true,
    affected: ['Doña Rosa', 'Mateo'],
    summary: 'Jugador reparó subestación de Barrio Sur', force: true
  });
  assert.equal(S.nexus.playerHelpMemory.barrio.length, 1);
  assert.ok(S.eco.npcMem['Doña Rosa'].some(m => m.kind === 'helped_crisis'));
});

test('179: resolving two crises while a higher-priority third emerges reprioritizes crews', () => {
  const {nexus, S} = createSim();
  S.nexus = nexus.ensure();
  S.nexus.crewCapacity = 2;
  nexus.emit('power_cut', {district: 'barrio', sourceId: 'c1', data: {priority: 50}, force: true});
  nexus.emit('power_cut', {district: 'ciudad', sourceId: 'c2', data: {priority: 60}, force: true});
  nexus.emit('power_cut', {district: 'puerto', sourceId: 'c3', data: {priority: 95}, force: true});

  const assigned = S.nexus.dispatchQueue.filter(t => t.status === 'assigned').map(t => t.district);
  assert.ok(assigned.includes('puerto'));
  assert.ok(assigned.includes('ciudad'));
  assert.ok(!assigned.includes('barrio'));
});

test('180 & Expediente Causal: 365-day autonomous run adapts without collapse and builds multi-week dossiers', () => {
  const {nexus, S} = createSim({day: 1});
  // Simular cadena multi-día (>5 pasos longitudinales sin tope síncrono)
  const d19 = nexus.emit('power_cut', {district: 'barrio', sourceId: 'rosa_line', day: 19, affected: ['Doña Rosa'], summary: 'Avería eléctrica en Barrio Sur', force: true});
  const d20 = nexus.linkConsequence(d19.id, 'refrigeration_loss', {district: 'barrio', day: 20, affected: ['Doña Rosa', 'Clientes habituales'], summary: 'Pérdida de mercancía refrigerada'});
  const d21 = nexus.linkConsequence(d20.id, 'revenue_drop', {district: 'barrio', day: 21, affected: ['Doña Rosa'], summary: 'Disminución de ventas'});
  const d23 = nexus.linkConsequence(d21.id, 'liquidity_crisis', {district: 'barrio', day: 23, affected: ['Doña Rosa', 'Proveedores'], summary: 'Falta de liquidez'});
  const d25 = nexus.linkConsequence(d23.id, 'payroll_overdue', {district: 'barrio', day: 25, affected: ['Empleados'], summary: 'Nómina pendiente'});
  const d27 = nexus.linkConsequence(d25.id, 'business_closure', {district: 'barrio', day: 27, status: 'irreversible', affected: ['Doña Rosa', 'Empleados', 'Clientes habituales', 'Proveedores'], summary: 'Cierre del Colmado de Rosa'});

  const dossier = nexus.buildDossier(d27.id);
  const text = nexus.formatDossierText(dossier);
  assert.equal(dossier.origin.day, 19);
  assert.equal(dossier.consequences.length, 5);
  assert.match(text, /WORLD_NEXUS — EXPEDIENTE CAUSAL/);
  assert.match(text, /Día 19: Avería eléctrica en Barrio Sur/);
  assert.match(text, /Día 27: Cierre del Colmado de Rosa/);
  assert.match(text, /Participación del jugador: Ninguna/);
  assert.match(text, /Irreversible/);

  // Avanzar 365 días con perturbaciones periódicas: la sociedad se adapta y refuerza red sin colapsar
  for (let d = 2; d <= 365; d++) {
    S.d = d;
    if (d % 45 === 0) {
      nexus.emit('power_cut', {district: 'barrio', sourceId: `storm_${d}`, day: d, data: {durationMin: 120}, force: true});
    }
    nexus.onNewDay(d);
  }
  assert.ok(S.nexus.adaptation.barrio.infraTier >= 2);
  assert.ok(Number.isFinite(S.city.distVal.barrio) && S.city.distVal.barrio >= 0.5);
  assert.ok(S.nexus.stats.preventions >= 1);
});
