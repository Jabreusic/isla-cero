import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSrc = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const craftSrc = readFileSync(new URL('../js/14-life-craft.js', import.meta.url), 'utf8');
const eduSrc = readFileSync(new URL('../js/16-education.js', import.meta.url), 'utf8');
const crimSrc = readFileSync(new URL('../js/19-criminal-ecosystem.js', import.meta.url), 'utf8');
const infraSrc = readFileSync(new URL('../js/30-infra-economy.js', import.meta.url), 'utf8');
const actSrc = readFileSync(new URL('../js/85-activities.js', import.meta.url), 'utf8');
const patSrc = readFileSync(new URL('../js/67-patrimonio-vivo.js', import.meta.url), 'utf8');

test('CRIM.reinsertionActivity enforces daily cooldown, energy cost, and time progression', () => {
  let minsAdvanced = 0;
  const S = {
    d: 3, m: 100, e: 50,
    crim: {
      inited: 1, cases: [], stolenItems: [], heists: [], npcRecords: {}, victimLog: [],
      playerRecord: { convictions: 1, daysServed: 2, status: 'antecedentes', reinsertionPts: 0, visits: [] }
    }
  };
  const ctx = createContext({
    S, Math,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    H: () => {}, news: () => {}, save: () => {},
    adv: m => { minsAdvanced += m; },
    defaultCrim: () => S.crim
  });
  runInContext(`${crimSrc}\nglobalThis.CRIM=CRIM;`, ctx);

  const first = ctx.CRIM.reinsertionActivity('comunidad');
  assert.match(first, /completado/);
  assert.equal(S.crim.playerRecord.reinsertionPts, 20);
  assert.equal(S.e, 36);
  assert.equal(minsAdvanced, 90);

  // Same day spam is blocked
  const second = ctx.CRIM.reinsertionActivity('comunidad');
  assert.match(second, /Vuelve mañana/);
  assert.equal(S.crim.playerRecord.reinsertionPts, 20);

  // Next day with low energy is blocked
  S.d = 4;
  S.e = 5;
  const lowE = ctx.CRIM.reinsertionActivity('comunidad');
  assert.match(lowE, /energía/);
});

test('dismantleItemToScrap requires and consumes energy and advances time', () => {
  const itemsBlock = stateSrc.slice(stateSrc.indexOf('const ITEMS={'), stateSrc.indexOf('const APPLIANCES={'));
  let mins = 0;
  const S = { m: 50, d: 1, e: 2, inv: ['destornillador'], weapon: '', st: {}, huella: { trades: { mec: 10 } } };
  const ctx = createContext({
    S, Math, Number, Array, Object,
    invCap: () => 10,
    adv: m => { mins += m; },
    save: () => {}
  });
  runInContext(itemsBlock, ctx);
  runInContext(craftSrc.slice(0, craftSrc.indexOf('// ---------- Transporte Público')), ctx);

  const blocked = ctx.dismantleItemToScrap(0);
  assert.match(blocked, /energía/);
  assert.equal(S.inv.length, 1);

  S.e = 20;
  const ok = ctx.dismantleItemToScrap(0);
  assert.match(ok, /Desarmaste/);
  assert.equal(S.e, 16);
  assert.equal(mins, 10);
});

test('INFRA.playerRepairFault does not waste energy when no fault exists and uses electric minigame in browser', () => {
  let launched = null;
  let settleCb = null;
  const S = { d: 2, t: 600, m: 20, e: 80, st: {} };
  const ctx = createContext({
    S, Math, Object, Array,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    DINFO: { barrio: { n: 'Barrio Sur' } },
    H: () => {}, adv: () => {}, save: () => {},
    document: { body: {} },
    ACTIVITIES: {
      run(id, opts) {
        launched = id;
        settleCb = opts.settle;
        return '';
      }
    }
  });
  runInContext(`${infraSrc}\nglobalThis.INFRA=INFRA;`, ctx);
  const inf = ctx.INFRA.ensure();
  inf.power.thermo.fault = 0;
  inf.power.substations.barrio.status = 'ok';

  // No fault: no energy lost, no minigame
  const noFault = ctx.INFRA.playerRepairFault('power', 'barrio');
  assert.match(noFault, /operando normal/);
  assert.equal(S.e, 80);
  assert.equal(launched, null);

  // Real fault: launches electric minigame; losing keeps fault active, winning fixes it
  inf.power.substations.barrio.status = 'averiado';
  ctx.INFRA.playerRepairFault('power', 'barrio');
  assert.equal(launched, 'electric');
  assert.equal(typeof settleCb, 'function');

  const loseMsg = settleCb(false);
  assert.match(loseMsg, /sigue activa/);
  assert.equal(inf.power.substations.barrio.status, 'averiado');

  const winMsg = settleCb(true);
  assert.match(winMsg, /Reparaste/);
  assert.equal(inf.power.substations.barrio.status, 'ok');
  assert.ok(S.m > 20);
});

test('ACTIVITIES exposes lockpick and mechanic minigames and CRIM.attemptBusinessTheft routes through lockpick in browser', () => {
  assert.match(actSrc, /lockpick:\['Ganzúa y sigilo',lockpick\]/);
  assert.match(actSrc, /mechanic:\['Mecánica',g=>repair\(g,false\)\]/);

  let minigameLaunched = null;
  let settleFn = null;
  let heatAdded = 0;
  const biz = { id: 'b1', bId: 'rosa', name: 'Colmado Rosa', owner: 'Doña Rosa', dist: 'barrio', cash: 100, safeCash: 80, equipment: { caja_fuerte: { id: 'caja_fuerte' } } };
  const S = { d: 2, e: 50, m: 10, st: {}, inv: ['ganzua'], crim: { inited: 1, cases: [], stolenItems: [], heists: [], npcRecords: {}, victimLog: [], playerRecord: { convictions: 0, daysServed: 0, status: 'respetado', reinsertionPts: 0, visits: [] } } };
  const ctx = createContext({
    S, Math,
    document: { body: {} },
    BIZ_ECO: { ensure: () => ({ businesses: { b1: biz } }) },
    ECO: { addHeat: (_d, amt) => { heatAdded += amt; } },
    ACTIVITIES: { run: (id, opts) => { minigameLaunched = id; settleFn = opts.settle; return ''; } },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    defaultCrim: () => S.crim
  });
  runInContext(`${crimSrc}\nglobalThis.CRIM=CRIM;`, ctx);

  const res = ctx.CRIM.attemptBusinessTheft('b1', 'caja_fuerte', 'sigilo');
  assert.equal(res.ok, true);
  assert.equal(minigameLaunched, 'lockpick');
  const failMsg = settleFn(false);
  assert.match(failMsg, /Fallaste/);
  assert.equal(heatAdded, 4);
  assert.equal(S.m, 10);
});

test('EDU.openExamDlg presents a 3-question interactive exam instead of a single click', () => {
  let shownTitle = '';
  let shownOps = [];
  const S = {
    d: 5, t: 600, m: 50, e: 80,
    huella: { trades: { mec: 30 } },
    edu: {
      lvl: 0, basic: 0, courses: {}, certs: {}, theory: { acad_basica: 80 }, workExp: {}, instRep: {},
      transcript: [], dropped: [], classmates: [], events: [], laborRep: 0,
      enrollments: {
        acad_basica: { id: 'acad_basica', kind: 'acad', title: 'Educación Básica', inst: 'Instituto Técnico Cero', classesDone: 6, classesReq: 6, absences: 0, lates: 0, evalScores: [], finalAttempts: 0, status: 'active', theoryPts: 80 }
      }
    }
  };
  const ctx = createContext({
    S, Math, String, Array, Object,
    show: (cfg) => { shownTitle = cfg.n; shownOps = cfg.o(); },
    toast: () => {}, news: () => {}, save: () => {}, H: () => {}, adv: () => {},
    defaultEdu: () => S.edu
  });
  runInContext(`${eduSrc}\nglobalThis.EDU=EDU;`, ctx);

  ctx.EDU.openExamDlg('acad_basica', false);
  assert.match(shownTitle, /\(1\/3\)/);
  // Answering question 1 advances to question 2/3 rather than finishing immediately
  shownOps[0][1]();
  assert.match(shownTitle, /\(2\/3\)/);
  shownOps[0][1]();
  assert.match(shownTitle, /\(3\/3\)/);
});

test('PATRIMONIO.sponsorTournament accepts matchBonus from live domino match', () => {
  assert.match(patSrc, /DOMINO\.open\(0,\s*\{/);
  assert.match(patSrc, /function sponsorTournament\(tierId, playerJoins = true, rng = Math\.random, matchBonus = 0\)/);
});
