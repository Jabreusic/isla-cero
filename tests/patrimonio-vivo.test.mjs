import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const patSource = readFileSync(new URL('../js/67-patrimonio-vivo.js', import.meta.url), 'utf8');
const infraSource = readFileSync(new URL('../js/30-infra-economy.js', import.meta.url), 'utf8');
const vehSource = readFileSync(new URL('../js/22-vehicles-world.js', import.meta.url), 'utf8');

function createHarness(overrides = {}, { loadInfra = false, loadVeh = false } = {}) {
  const S = {
    d: 5,
    t: 1320, // 22:00 (noche)
    m: 2000,
    bank: 80000,
    banks: { cero: 60000, coop: 20000 },
    txLog: [],
    e: 70,
    fines: 0,
    playerName: 'Alex',
    rel: {},
    life: { posts: [], rep: { barrio: 0, amigos: 0, comercio: 0, digital: 0 } },
    carib: { domino: { wins: 3 }, bettas: { owned: [{ str: 28 }] } },
    ...overrides
  };

  const articles = [];
  const newsFeed = [];
  const npcCash = {};
  const honorLog = [];
  let saves = 0;

  const homeProps = {
    casa_barrio: { id: 'casa_barrio', n: 'Casa Propia · Barrio Sur', dist: 'barrio', role: 'owner', cleanliness: 90, visitors: [] },
    cuarto_p2: { id: 'cuarto_p2', n: 'Cuarto Alquilado · Barrio Sur', dist: 'barrio', role: 'tenant', cleanliness: 85, visitors: [] },
    villa_playa: { id: 'villa_playa', n: 'Villa Costa Dorada', dist: 'playa', role: 'owner', cleanliness: 95, visitors: [] }
  };

  const context = createContext({
    S,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: (x, z) => (x > 50 ? 'playa' : 'barrio'),
    DINFO: { barrio: { n: 'Barrio Sur' }, playa: { n: 'Costa Dorada' }, ciudad: { n: 'Distrito Central' }, puerto: { n: 'Puerto' } },
    NP: [
      { n: 'Doña Rosa', x: 0, z: 0 },
      { n: 'Chino, mecánico', x: 5, z: 0 },
      { n: 'Camila, hotel', x: 10, z: 0 },
      { n: 'Lic. Vargas', x: -10, z: -20 },
      { n: 'Doña Mireya', x: 12, z: -20 },
      { n: 'Rubén, cajero', x: -5, z: -15 },
      { n: 'El Capitán', x: 40, z: 0 },
      { n: 'Huésped VIP', x: 60, z: -70 }
    ],
    AM: [],
    B: [],
    BLK: 0,
    HOME: { ensure: () => ({ props: homeProps }) },
    LIFE: {
      adjustRel: (_from, to, delta) => { S.rel[to] = Math.min(100, (S.rel[to] || 0) + delta); },
      addRep: (domain, delta) => { S.life.rep[domain] = (S.life.rep[domain] || 0) + delta; },
      publishArticle: (cat, title, summary, refKey) => { articles.push({ cat, title, summary, refKey }); },
      economicRecord: name => {
        if (!npcCash[name]) npcCash[name] = { cash: 100 };
        return npcCash[name];
      }
    },
    H: (k, v) => { honorLog.push([k, v]); },
    news: txt => { newsFeed.push(txt); },
    save: () => { saves += 1; },
    toast: () => {},
    esc: s => String(s),
    show: () => {},
    formatPCAmount: amount => `PC$${Math.round(amount * 100).toLocaleString('es-DO')}`
  });

  runInContext(patSource, context);
  if (loadInfra) runInContext(infraSource, context);
  if (loadVeh) runInContext(vehSource, context);

  return { S, context, homeProps, articles, newsFeed, npcCash, honorLog, get saves() { return saves; } };
}

test('hosting a Gala VIP draws combined cash+bank funds, boosts relationships, posts socially, and triggers noise fine without permit', () => {
  const { S, context, homeProps, articles, newsFeed } = createHarness({ m: 2000, banks: { cero: 20000, coop: 0 }, t: 1350 });
  // rng always returns 0.05 -> triggers nocturnal noise fine when no permit
  const res = context.PATRIMONIO.hostParty('villa_playa', 'gala_villa', ['catering_premium'], () => 0.05);

  assert.equal(res.ok, true);
  assert.equal(res.cost, 13800);
  assert.equal(S.m, 0);
  assert.equal(S.banks.cero, 8200);
  assert.ok(res.guests.length >= 10);
  assert.equal(homeProps.villa_playa.visitors.length, 8);
  assert.ok(homeProps.villa_playa.cleanliness < 95);
  assert.ok(S.rel[res.guests[0]] >= 21); // 16 base + 5 catering
  assert.equal(S.e, 88); // 70 + 18 catering
  assert.equal(res.fineApplied, 250);
  assert.equal(S.fines, 250);
  assert.equal(articles.length, 1);
  assert.ok(S.life.posts.length >= 1);
  assert.ok(newsFeed.length >= 1);

  // Cooldown blocks a second party the same day at the same property
  const second = context.PATRIMONIO.hostParty('villa_playa', 'coro_patio', [], () => 0.9);
  assert.equal(second.ok, false);
});

test('seguridad_permiso prevents nocturnal noise fines and tenant cannot host Gala VIP', () => {
  const { S, context } = createHarness({ m: 20000, t: 1380 });

  const blocked = context.PATRIMONIO.hostParty('cuarto_p2', 'gala_villa', [], () => 0.01);
  assert.equal(blocked.ok, false);

  const ok = context.PATRIMONIO.hostParty('casa_barrio', 'fiesta_casa', ['seguridad_permiso'], () => 0.01);
  assert.equal(ok.ok, true);
  assert.equal(ok.fineApplied, 0);
  assert.equal(S.fines, 0);
});

test('sponsoring a tournament pays podium prizes, updates NPC cash, and enforces daily cooldown', () => {
  const { S, context, articles, npcCash } = createHarness({ m: 30000 });
  const res = context.PATRIMONIO.sponsorTournament('betta_elite', true, () => 0.5);

  assert.equal(res.ok, true);
  assert.equal(res.cost, 20000);
  assert.equal(res.podium.length, 3);
  assert.equal(articles.length, 1);
  assert.ok(S.life.rep.comercio >= 25);
  const npcWinners = res.podium.filter(p => !p.isPlayer);
  assert.ok(npcWinners.length >= 2);
  assert.ok(npcCash[npcWinners[0].name].cash > 100);

  const again = context.PATRIMONIO.sponsorTournament('domino_barrio', false, () => 0.5);
  assert.equal(again.ok, false);
});

test('civic solar plant and water cistern complete over days and protect Barrio Sur in INFRA', () => {
  const { S, context, newsFeed } = createHarness({ m: 5000, banks: { cero: 100000, coop: 0 } }, { loadInfra: true });
  const { PATRIMONIO, INFRA } = context;

  const rSolar = PATRIMONIO.fundCivicWork('barrio', 'solar_comunitaria');
  const rWater = PATRIMONIO.fundCivicWork('barrio', 'cisterna_barrial');
  assert.equal(rSolar.ok, true);
  assert.equal(rWater.ok, true);

  // Duplicate funding while building is rejected
  assert.equal(PATRIMONIO.fundCivicWork('barrio', 'solar_comunitaria').ok, false);

  // Advance 3 days so both works complete
  S.d += 3;
  PATRIMONIO.dailyTick();
  const boosts = PATRIMONIO.districtBoosts('barrio');
  assert.equal(boosts.powerKw, 140);
  assert.equal(boosts.preventsRollingCut, true);
  assert.equal(boosts.waterLpm, 90);
  assert.equal(boosts.minPressure, 55);
  assert.ok(newsFeed.some(n => n.includes('Inaugurada Micro-planta Solar Comunitaria')));

  // Simulate severe power deficit + offline water plant in INFRA
  const inf = INFRA.ensure();
  inf.power.thermo.online = 0;
  inf.power.solar.online = 0;
  inf.power.industrial.online = 0;
  INFRA.updatePower(1);
  // Barrio Sur stays protected instead of corte_rotativo
  assert.notEqual(inf.power.substations.barrio.status, 'corte_rotativo');
  assert.ok(inf.power.substations.barrio.suppliedKw >= 100);

  inf.water.plant.online = 0;
  inf.water.reservoirs.barrio.level = 100;
  INFRA.updateWater(1);
  assert.ok(inf.water.reservoirs.barrio.pressure >= 55);
});

test('civic asphalt upgrade turns deteriorated Barrio Sur streets into asfalto in roadAt', () => {
  const { S, context } = createHarness({ m: 25000 }, { loadVeh: true });
  const { PATRIMONIO, roadAt } = context;

  // Before civic work, Barrio Sur residential fallback street is deteriorada
  const before = roadAt(15, 20);
  assert.equal(before.surface, 'deteriorada');

  const funded = PATRIMONIO.fundCivicWork('barrio', 'asfaltado_alumbrado');
  assert.equal(funded.ok, true);
  S.d += 2;
  PATRIMONIO.dailyTick();

  const after = roadAt(15, 20);
  assert.equal(after.surface, 'asfalto');
  assert.equal(after.civicAsphalt, true);
});

test('community donations increase legacy rank and record spending history', () => {
  const { context } = createHarness({ m: 50000 });
  const before = context.PATRIMONIO.legacyRank();
  const res = context.PATRIMONIO.donateCommunity('barrio', 'fondo_isla');
  assert.equal(res.ok, true);
  const after = context.PATRIMONIO.legacyRank();
  assert.ok(after.score > before.score);
  assert.equal(context.PATRIMONIO.ensure().donationsTotal, 10000);
});
