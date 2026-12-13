import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const missionSource = source.slice(source.indexOf('const MISSIONS='), source.indexOf('// ---------- Fase 3'));

test('mission tracking keeps one optional mission objective and marks a map route', () => {
  const S = {
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    d: 3,
    t: 600,
    ch: 1,
    phone: {},
    rent: 0,
    shifts: 0,
    bank: 0,
    edu: { lvl: 0, courses: {} },
    biz: {},
    job: null,
    st: {}
  };
  const context = createContext({
    S,
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    save: () => {},
    hasElecTool: () => false,
    H: () => {},
    addR: () => {},
    news: () => {}
  });

  runInContext(missionSource, context);
  runInContext("MD.start('ch1_favor')", context);

  assert.equal(runInContext("MD.track('ch1_favor')", context), true);
  assert.equal(S.camp.tracked, 'ch1_favor');
  assert.equal(S.phone.route, 'taller');
  assert.match(runInContext("MD.objective('ch1_favor')", context), /pista|pistas/i);

  runInContext("MD.untrack()", context);
  assert.equal(S.camp.tracked, null);
  assert.equal(S.phone.route, undefined);
});

test('MD cubre rutas en los 10 distritos, pistas específicas, objetivo HUD y contratos emergentes WORLD_NEXUS', () => {
  const nexusEvents = [];
  const S = {
    m: 40, e: 80, d: 4, t: 600, ch: 1,
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    phone: {}, rent: 0, shifts: 0, bank: 0, edu: { lvl: 0, courses: {} }, biz: {}, job: null, st: {}
  };
  const context = createContext({
    S,
    WORLD_NEXUS: {
      ensure: () => ({ field: { lomas_oeste: { powerStress: 55, sanitationStress: 0, scarcityStress: 0, securityStress: 0 } } }),
      emit: (sig, payload) => nexusEvents.push({ sig, payload })
    },
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    save: () => {},
    adv: () => {},
    hasElecTool: () => true,
    H: () => {},
    addR: () => {},
    news: () => {}
  });
  runInContext(missionSource, context);

  // Rutas en distritos de expansión
  assert.equal(runInContext("MD.mapTarget('Don Ramiro, gerente')", context), 'super_lomas');
  assert.equal(runInContext("MD.mapTarget('Don Tobías, agricultor')", context), 'finca_valle');
  assert.equal(runInContext("MD.mapTarget('Sup. Alejandro')", context), 'cerologistica');
  assert.equal(runInContext("MD.mapTarget('Capitán Anselmo')", context), 'chiringuito_bahia');
  assert.equal(runInContext("MD.mapTarget('Prof. Darío')", context), 'centro_ensanche');
  assert.equal(runInContext("MD.mapTarget('Don Chucho, reciclador')", context), 'reciclaje_sur');

  // HUD objective y pista específica
  runInContext("MD.start('ch1_cuenta_luz'); MD.track('ch1_cuenta_luz')", context);
  const hud = runInContext("MD.hudObjective()", context);
  assert.match(hud, /La cuenta de la luz/);
  assert.match(hud, /Vecina Carmen|UBOX|pista/i);

  // Contratos emergentes conectados a WORLD_NEXUS
  const contracts = runInContext("MD.syncEmergentContracts()", context);
  assert.equal(contracts.length, 1);
  assert.equal(contracts[0].district, 'lomas_oeste');
  runInContext(`MD.acceptEmergent('${contracts[0].id}')`, context);
  const beforeMoney = S.m;
  runInContext(`MD.completeEmergent('${contracts[0].id}')`, context);
  assert.ok(S.m > beforeMoney);
  assert.ok(nexusEvents.some(e => e.sig === 'relief_event' && e.payload.district === 'lomas_oeste'));

  // Resolución narrativa emite señal a WORLD_NEXUS
  runInContext("MD.clue('ch1_cuenta_luz','carmen'); MD.clue('ch1_cuenta_luz','ubox'); MD.resolve('ch1_cuenta_luz','repair')", context);
  assert.ok(nexusEvents.some(e => e.sig === 'relief_event' && e.payload.sourceId === 'ch1_cuenta_luz'));
});
