import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/61-mi-camino.js', import.meta.url), 'utf8');
const missionSource = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8')
  .split('// ---------- Fase 3')[0];

function createGame(overrides = {}) {
  const S = {
    d: 3,
    m: 30,
    job: 0,
    shifts: 0,
    bank: 0,
    home: { ownBarrio: 0, ownApto: 0, aptoRent: 0 },
    rent: 0,
    bill: 0,
    social: { partner: '', allies: [], enemies: [] },
    edu: { transcript: [] },
    worldExp: { explored: { barrio: 1 } },
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    bizEco: { businesses: {}, playerCareer: { offer: null } },
    crim: { playerRecord: { daysServed: 0, convictions: 0, reinsertionPts: 0 } },
    infra: { playerOps: { hasGen: 0, hasCisterna: 0, contracts: [] } },
    st: {},
    ...overrides
  };
  let saves = 0;
  const context = createContext({
    S,
    save: () => { saves += 1; },
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    hasElecTool: () => false,
    H: () => {},
    addR: () => {},
    news: () => {},
    msg: () => {}
  });
  runInContext(source, context);
  return { S, context, get saves() { return saves; } };
}

test('records goals completed before discovery and persists the factual history', () => {
  const { S, context } = createGame({ shifts: 4, d: 6 });

  runInContext('MI_CAMINO.refresh()', context);

  assert.equal(S.miCamino.goals['profession.first_shift'].status, 'completed');
  assert.equal(S.miCamino.goals['profession.first_shift'].completedAt, 6);
  assert.match(S.miCamino.biography[0].text, /turno de trabajo/);
  const saved = JSON.parse(JSON.stringify(S));
  assert.equal(saved.miCamino.goals['profession.first_shift'].status, 'completed');
  const restored = createGame(saved);
  runInContext('MI_CAMINO.refresh()', restored.context);
  assert.equal(restored.S.miCamino.goals['profession.first_shift'].status, 'completed');
});

test('mission decisions enter the biography once as real game events', () => {
  const { S, context } = createGame();

  runInContext("MI_CAMINO.onEvent('mission_completed',{id:'mission_1',title:'Llegada',resolution:'Pedir ayuda',day:4})", context);
  runInContext("MI_CAMINO.onEvent('mission_completed',{id:'mission_1',title:'Llegada',resolution:'Pedir ayuda',day:4})", context);

  assert.equal(S.miCamino.biography.length, 1);
  assert.equal(S.miCamino.biography[0].d, 4);
  assert.match(S.miCamino.biography[0].text, /Pedir ayuda/);
});

test('mission resolution flows through the authorized event hook into Mi Camino', () => {
  const { S, context } = createGame();
  runInContext(missionSource, context);

  runInContext("MD.start('ch1_llegada'); MD.clue('ch1_llegada','rosa'); MD.resolve('ch1_llegada','ask_shelter')", context);

  assert.equal(S.camp.done.ch1_llegada.d, 3);
  assert.equal(S.miCamino.biography.length, 1);
  assert.match(S.miCamino.biography[0].text, /apoyo vecinal/i);
});

test('objectives can be tracked, swapped, abandoned, recovered, hidden and restored', () => {
  const { S, context } = createGame();

  assert.equal(runInContext("MI_CAMINO.track('housing.roof')", context), true);
  assert.equal(S.miCamino.tracked, 'housing.roof');
  assert.equal(runInContext("MI_CAMINO.track('profession.first_shift')", context), true);
  assert.equal(S.miCamino.tracked, 'profession.first_shift');
  assert.equal(runInContext("MI_CAMINO.abandon('profession.first_shift')", context), true);
  assert.equal(S.miCamino.tracked, null);
  assert.equal(runInContext("MI_CAMINO.recover('profession.first_shift')", context), true);
  assert.equal(runInContext("MI_CAMINO.hide('profession.first_shift')", context), true);
  assert.equal(S.miCamino.goals['profession.first_shift'].hidden, true);
  assert.equal(runInContext("MI_CAMINO.restore('profession.first_shift')", context), true);
  assert.equal(S.miCamino.goals['profession.first_shift'].hidden, false);
});

test('a real job offer stops being suggested and expires without changing the world', () => {
  const offer = { bizId: 'taller_cliente', expiresD: 4, wage: 58 };
  const { S, context } = createGame({
    d: 3,
    job: 1,
    bizEco: {
      playerCareer: { offer },
      businesses: { taller_cliente: { name: 'Taller Cliente', status: 'open' } }
    }
  });

  runInContext('MI_CAMINO.refresh()', context);
  assert.equal(S.miCamino.goals['profession.consider_offer'].status, 'available');
  assert.deepEqual(Array.from(runInContext('MI_CAMINO.suggestions().map(s=>s.id)', context)), ['career-offer', 'housing-search']);
  S.d = 5;
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['profession.consider_offer'].status, 'failed');
  assert.equal(S.miCamino.goals['profession.consider_offer'].failedAt, 5);
  assert.equal(runInContext("MI_CAMINO.suggestions().some(s=>s.id==='career-offer')", context), false);
  assert.equal(S.bizEco.playerCareer.offer, offer);
});

test('hidden and contextual objectives stay undiscovered until their real conditions occur', () => {
  const { S, context } = createGame();

  assert.equal(runInContext("MI_CAMINO.list().some(x=>x.definition.id==='profession.consider_offer')", context), false);
  assert.equal(runInContext("MI_CAMINO.list().some(x=>x.definition.id==='research.first_clue')", context), false);
  assert.equal(runInContext("MI_CAMINO.track('research.first_clue')", context), false);
  S.camp.clues.push('Pista que el personaje conoció.');
  assert.equal(runInContext("MI_CAMINO.list().some(x=>x.definition.id==='research.first_clue')", context), true);
  assert.equal(S.miCamino.goals['research.first_clue'].status, 'completed');
});

test('contextual suggestions remain available during the day without repeating on later days', () => {
  const { S, context } = createGame({ job: 0 });

  assert.deepEqual(Array.from(runInContext('MI_CAMINO.suggestions().map(s=>s.id)', context)), ['housing-search', 'job-search']);
  assert.deepEqual(Array.from(runInContext('MI_CAMINO.suggestions().map(s=>s.id)', context)), ['housing-search', 'job-search']);
  S.d += 1;
  assert.equal(runInContext("MI_CAMINO.suggestions().some(s=>['housing-search','job-search'].includes(s.id))", context), false);
});

test('a later offer remains usable and a recurrent housing objective follows real bill changes', () => {
  const { S, context } = createGame({
    home: { ownBarrio: 1, ownApto: 0, aptoRent: 0 },
    bizEco: {
      playerCareer: { offer: { bizId: 'taller_cliente', expiresD: 8, wage: 58 } },
      businesses: { taller_cliente: { name: 'Taller Cliente', status: 'open' } }
    }
  });

  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['housing.utilities'].status, 'completed');
  S.bill = 25;
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['housing.utilities'].status, 'available');
  assert.equal(S.miCamino.goals['housing.utilities'].completedAt, 0);
  S.bill = 0;
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['housing.utilities'].status, 'completed');
  assert.equal(S.miCamino.goals['housing.utilities'].completionHistory.length, 1);

  S.d = 9;
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['profession.consider_offer'].status, 'failed');
  S.bizEco.playerCareer.offer = { bizId: 'taller_cliente', expiresD: 16, wage: 60 };
  S.d = 10;
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['profession.consider_offer'].status, 'available');
  S.st.jobEmployer = 'taller_cliente';
  runInContext('MI_CAMINO.dailyTick()', context);
  assert.equal(S.miCamino.goals['profession.consider_offer'].status, 'completed');
});

test('aspirations are multi-select and do not alter simulation-owned data', () => {
  const { S, context } = createGame({ bank: 42, rent: 0, job: 0 });

  runInContext("MI_CAMINO.toggleAspiration('own_home'); MI_CAMINO.toggleAspiration('learn'); MI_CAMINO.setProject('Vivir a mi manera')", context);

  assert.deepEqual(Array.from(S.miCamino.aspirations), ['own_home', 'learn']);
  assert.equal(S.miCamino.personalProject, 'Vivir a mi manera');
  assert.equal(S.bank, 42);
  assert.equal(S.rent, 0);
  assert.equal(S.job, 0);
  assert.equal(runInContext("MI_CAMINO.audit().find(x=>x.id==='familia').status", context), 'pendiente');
  S.miCamino.aspirations.push('family', 'community');
  runInContext('MI_CAMINO.ensure()', context);
  assert.deepEqual(Array.from(S.miCamino.aspirations), ['own_home', 'learn']);
});

test('adaptive suggestions prioritize immediate verified needs and do not surface unsupported aspirations', () => {
  const { S, context } = createGame({ job: 0, bill: 0 });

  assert.deepEqual(
    Array.from(runInContext('MI_CAMINO.suggestions().map(s=>s.id)', context)),
    ['housing-search', 'job-search']
  );
  S.home.ownBarrio = 1;
  S.bill = 25;
  S.worldExp.explored = { barrio: 1, ciudad: 1, puerto: 1, playa: 1 };
  assert.deepEqual(
    Array.from(runInContext('MI_CAMINO.suggestions().map(s=>s.id)', context)),
    ['home-bill', 'job-search']
  );
  assert.equal(runInContext("MI_CAMINO.toggleAspiration('family')", context), false);
  assert.equal(runInContext("MI_CAMINO.toggleAspiration('community')", context), false);
});
