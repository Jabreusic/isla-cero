import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const missionsSource = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const campaignSource = readFileSync(new URL('../js/13-campaign-full.js', import.meta.url), 'utf8');
const cinematicsSource = readFileSync(new URL('../js/88-cinematics.js', import.meta.url), 'utf8');

function createHarness() {
  const honLog = [];
  const relLog = [];
  const newsLog = [];
  const emotionalMemories = [];
  const S = {
    m: 100,
    e: 90,
    d: 2,
    t: 600,
    ch: 1,
    playerName: 'Mateo',
    look: { sk: '#d8a47f', hc: '#1e293b', ac: 'none' },
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    phone: {},
    rent: 0,
    shifts: 0,
    bank: 0,
    edu: { lvl: 0, courses: {} },
    biz: {},
    job: null,
    st: {},
    sectors: { barrio_1: { st: 'fault', cause: 'test', stage: 'idle' } },
    grid: { fairMode: 0, eliteCut: 1, watCut: 1 }
  };

  const NP = [
    { n: 'Vecina Carmen', x: 10, z: -4 },
    { n: 'Doña Rosa', x: 14, z: -8 },
    { n: 'Mikey', x: -6, z: 12 },
    { n: 'Sofía, periodista', x: 22, z: -42 },
    { n: 'Lic. Vargas', x: 18, z: -48 }
  ];

  const context = createContext({
    S,
    NP,
    pl: { x: 8, z: -4 },
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    save: () => {},
    msg: () => {},
    hasElecTool: () => true,
    H: (k, v) => honLog.push({ k, v }),
    addR: (n, v) => relLog.push({ n, v }),
    R: () => 10,
    isEnemy: () => false,
    isAlly: () => false,
    news: (t) => newsLog.push(t),
    NARRATIVE_DIRECTOR: {
      recordEmotionalMemory: (npc, other, tag, intensity, summary) => {
        emotionalMemories.push({ npc, other, tag, intensity, summary });
      }
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  });

  runInContext(missionsSource, context);
  runInContext(campaignSource, context);
  runInContext(cinematicsSource, context);

  return { context, S, honLog, relLog, newsLog, emotionalMemories };
}

test('CINEMATICS reproduce prólogo, aplica decisiones, graba memoria NPC y genera pose de cámara', () => {
  const { context, S, honLog, relLog, emotionalMemories } = createHarness();

  const started = runInContext("CINEMATICS.playOnce('prologue_arrival')", context);
  assert.equal(started, true);
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);

  // Beat 0 es title card, avanzamos hasta el beat de decisión
  const pose0 = runInContext('CINEMATICS.getCameraPose(1.0)', context);
  assert.ok(pose0 && pose0.position && pose0.lookAt);
  assert.equal(pose0.mode, 'establishing');

  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);

  // En el beat de decisión no se puede saltar sin decidir
  assert.equal(runInContext('CINEMATICS.advance()', context), false);

  // Elegir postura solidaria
  assert.equal(runInContext("CINEMATICS.choose('barrio_solidario')", context), true);
  assert.equal(S.camp.flags.intro_solidario, 1);
  assert.ok(S.camp.active.ch1_llegada, 'debe iniciar automáticamente la primera misión ch1_llegada');
  assert.ok(honLog.some(e => e.k === 'g' && e.v === 6));
  assert.ok(relLog.some(e => e.n === 'Vecina Carmen' && e.v === 6));
  assert.equal(emotionalMemories.length, 1);
  assert.equal(emotionalMemories[0].npc, 'Vecina Carmen');
  assert.equal(S.camp.cinematics.memories.length, 1);
  assert.equal(S.camp.cinematics.history.length, 1);

  // Avanzar beat de respuesta y cerrar
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.isActive()', context), false);
  assert.ok(S.camp.cinematics.seen.prologue_arrival);

  // playOnce no repite una escena ya vista
  assert.equal(runInContext("CINEMATICS.playOnce('prologue_arrival')", context), false);
});

test('CINEMATICS.playMissionDecision resuelve una misión lista (La cuenta de la luz) con consecuencias reales', () => {
  const { context, S } = createHarness();

  runInContext("MD.start('ch1_cuenta_luz')", context);
  runInContext("MD.clue('ch1_cuenta_luz', 'carmen')", context);
  runInContext("MD.clue('ch1_cuenta_luz', 'ubox')", context);
  assert.equal(runInContext("MD.ready('ch1_cuenta_luz')", context), true);

  assert.equal(runInContext("CINEMATICS.playMissionDecision('ch1_cuenta_luz')", context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext("CINEMATICS.choose('repair')", context), true);

  assert.ok(S.camp.done.ch1_cuenta_luz);
  assert.equal(S.camp.done.ch1_cuenta_luz.res, 'repair');
  assert.equal(S.camp.flags.luz_reparada, 1);
  assert.equal(S.sectors.barrio_1.st, 'normal');

  runInContext('CINEMATICS.advance()', context);
  assert.equal(runInContext('CINEMATICS.isActive()', context), false);
});

test('Avanzar de capítulo en MD.resolve dispara automáticamente la cinemática de transición (Cap. 2)', () => {
  const { context, S } = createHarness();

  runInContext("MD.start('ch1_oportunidades')", context);
  S.shifts = 2;
  assert.equal(runInContext("MD.ready('ch1_oportunidades')", context), true);

  runInContext("MD.resolve('ch1_oportunidades', 'path_community')", context);
  assert.equal(S.ch, 2);
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);
  assert.equal(runInContext('CINEMATICS.getActive().scene.id', context), 'ch2_intro');

  // Modo replay no duplica dinero ni re-registra historial
  runInContext('CINEMATICS.reset()', context);
  const moneyBefore = S.m;
  const historyBefore = S.camp.cinematics.history.length;
  runInContext("CINEMATICS.play('prologue_arrival', { replay: true })", context);
  runInContext('CINEMATICS.skipToDecisionOrEnd()', context);
  assert.equal(runInContext("CINEMATICS.choose('ambicion_pragmatica')", context), true);
  assert.equal(S.m, moneyBefore);
  assert.equal(S.camp.cinematics.history.length, historyBefore);
});

test('CINEMATICS genera escena universal para misiones secundarias y permite alternar el temporizador', () => {
  const { context, S } = createHarness();

  assert.equal(runInContext('CINEMATICS.toggleDecisionTimer()', context), false);
  assert.equal(S.camp.cinematics.timerEnabled, false);
  assert.equal(runInContext('CINEMATICS.toggleDecisionTimer()', context), true);

  runInContext("MD.start('side_barrio_vecino')", context);
  runInContext("MD.clue('side_barrio_vecino', 'hablar')", context);
  assert.equal(runInContext("CINEMATICS.playMissionDecision('side_barrio_vecino')", context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext("CINEMATICS.choose('mediar')", context), true);
  assert.ok(S.camp.done.side_barrio_vecino);
  assert.equal(S.camp.flags.vecino_mediado, 1);
});
