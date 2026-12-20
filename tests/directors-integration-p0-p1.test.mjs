import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function read(rel) {
  return fs.readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');
}

test('P0: Global state bridge exists in 08-main.js and fight far from origin stays active with camera context', () => {
  const mainSrc = read('js/08-main.js');
  assert.match(mainSrc, /Object\.defineProperty\(window,\s*name/, '08-main.js must define live window bridge');
  assert.match(mainSrc, /bind\('S'/, 'window.S bridge missing');
  assert.match(mainSrc, /bind\('pl'/, 'window.pl bridge missing');
  assert.match(mainSrc, /bind\('NP'/, 'window.NP bridge missing');
  assert.match(mainSrc, /bind\('AM'/, 'window.AM bridge missing');
  assert.match(mainSrc, /function syncStreetFightHud3D/, '3D combat HUD overlay missing');
  assert.match(mainSrc, /function applyStreetFightCamera/, '2D combat camera missing');

  const combatSrc = read('js/25-combat-weapons.js');
  assert.match(combatSrc, /playerActor:pl,stateOverride:S/, 'COMBAT.engageLive must pass pl and S explicitly');
  assert.match(combatSrc, /CQC=null;/, 'COMBAT.tick must clear CQC when street fight ends');

  // Simulate browser environment where S, pl, NP, AM are bridged onto window and player is far from (0,0)
  const sandbox = {
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, console,
    performance: { now: () => 1000 }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  // Declare let/const in lexical scope + live window bridge (exact same pattern as 08-main.js)
  vm.runInContext(`
    let S = { hp: 100, e: 85, h: 80, m: 100, d: 2, t: 600, hon: { g: 0, m: 0, c: 0 }, vices: { drunk: 0 }, mask: 0 };
    const pl = { x: 42, z: -38, fx: 1, mv: 0 };
    const NP = [{ n: 'Tigre de la Esquina', x: 43.8, z: -38, vis: 1, t: 'npc' }];
    const AM = [];
    let CQC = null;
    let tm = 12;
    const bind = (name, g, s) => Object.defineProperty(window, name, s ? { configurable: true, get: g, set: s } : { configurable: true, get: g });
    bind('S', () => S, v => { S = v; });
    bind('pl', () => pl);
    bind('NP', () => NP);
    bind('AM', () => AM);
    bind('CQC', () => CQC, v => { CQC = v; });
    bind('tm', () => tm, v => { tm = v; });
  `, ctx);

  vm.runInContext(read('js/25a-street-fight-engine.js'), ctx);
  const sf = sandbox.STREET_FIGHT_ENGINE;
  assert.ok(sf, 'STREET_FIGHT_ENGINE loaded');

  const foe = sandbox.NP[0];
  const startRes = sf.startFight(foe, { modality: 'street' });
  assert.equal(startRes.ok, true);
  assert.equal(sf.isActive(), true);

  // Tick several frames — previously this IMMEDIATELY ended with 'escape' because pl defaulted to (0,0)
  for (let i = 0; i < 15; i++) {
    sf.tick(0.016);
  }
  assert.equal(sf.isActive(), true, 'Fight must remain active far from (0,0) when global.pl is bridged');
  const cam = sf.getCameraContext();
  assert.ok(cam && cam.active, 'Camera context must be active');
  assert.ok(Math.abs(cam.playerPos.x - 42) < 5, `Camera playerPos.x should be near 42, got ${cam.playerPos.x}`);
  assert.ok(cam.blend > 0.5, 'Camera blend should ramp up across ticks');

  // Verify live S reassignment reflects through window.S
  vm.runInContext(`S = Object.assign({}, S, { m: 777 });`, ctx);
  assert.equal(sandbox.S.m, 777, 'Reassigning lexical S must be visible via window.S');
});

test('P1: Combat end notifies DAILY_LIFE_DIRECTOR.recordExternalEvent and CRUCES_DE_CERO.recordCombatOutcome', () => {
  const sandbox = {
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, console,
    performance: { now: () => 2000 },
    S: { hp: 100, e: 85, h: 80, m: 100, d: 3, t: 720, hon: { g: 0, m: 0, c: 0 }, vices: { drunk: 0 }, mask: 0, rel: {} },
    pl: { x: 10, z: 10, fx: 1, mv: 0 },
    NP: [
      { n: 'Doña Rosa', x: 14, z: 11, vis: 1 },
      { n: 'Lejos', x: 95, z: 95, vis: 1 }
    ],
    AM: [],
    tm: 50,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    addR: () => {},
    H: () => {},
    toast: () => {},
    save: () => {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  vm.runInContext(read('js/79-daily-life-catalog.js'), ctx);
  vm.runInContext(read('js/79-daily-life-director.js'), ctx);
  vm.runInContext(read('js/78a-cruces-catalog.js'), ctx);
  vm.runInContext(read('js/78-dominican-street-life.js'), ctx);
  vm.runInContext(read('js/25a-street-fight-engine.js'), ctx);

  assert.equal(typeof sandbox.DAILY_LIFE_DIRECTOR.recordExternalEvent, 'function');
  assert.equal(typeof sandbox.CRUCES_DE_CERO.recordCombatOutcome, 'function');

  const firstCruces = sandbox.CRUCES_DE_CERO.getCatalog()[0];
  assert.ok(firstCruces && firstCruces.name, 'Cruces catalog has characters');

  const foe = { n: firstCruces.name, x: 11.8, z: 10, vis: 1 };
  sandbox.NP.push(foe);

  sandbox.STREET_FIGHT_ENGINE.startFight(foe, { modality: 'street' });
  sandbox.STREET_FIGHT_ENGINE.endFight('enemy_ko', 'KO de prueba');

  const dl = sandbox.DAILY_LIFE_DIRECTOR.ensure();
  assert.ok(dl.history.some(h => h.sitId === 'ext_street_fight'), 'Fight must be recorded in DAILY_LIFE history');
  assert.ok(Array.isArray(dl.memories['Doña Rosa']) && dl.memories['Doña Rosa'].some(m => m.tag === 'pelea_callejera'),
    'Nearby witness Doña Rosa must remember the street fight');
  assert.ok(!dl.memories['Lejos'] || !dl.memories['Lejos'].some(m => m.tag === 'pelea_callejera'),
    'Distant NPC must NOT witness the street fight');

  const rec = sandbox.CRUCES_DE_CERO.getRecord(firstCruces.id);
  assert.ok(rec.combatOutcome && rec.combatOutcome.playerWon === true,
    'CRUCES_DE_CERO must record combatOutcome for matched character');
});

test('P1: Initial life physical events require reaching the world location before paying out', () => {
  const sandbox = {
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, console,
    D0: {
      m: 0, bank: 0, debt: 0, paidW: 0, d: 1, t: 480, e: 85, h: 80, y: 80, hp: 100, thirst: 80,
      inv: [], msgs: [], rel: {}, met: {}, hon: { g: 0, m: 0, c: 0 },
      vs: { moto: { eng: 45, tir: 45 }, car: { eng: 45, tir: 45 } },
      util: { luz: 1, agua: 1 },
      home: {}, st: {}, ch: 1, shifts: 0, gigs: 0, camp: { clues: [], flags: {} }
    },
    S: null,
    pl: { x: 0, z: 6, fx: 1, mv: 0 },
    B: [],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    toast: () => {},
    save: () => {},
    anm: () => {},
    adv: () => {}
  };
  sandbox.S = JSON.parse(JSON.stringify(sandbox.D0));
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  vm.runInContext(read('js/80-initial-life-director.js'), ctx);
  const ILD = sandbox.INITIAL_LIFE_DIRECTOR;

  // Pick a plan whose opening event has a physical choice
  let physicalChoice = null;
  for (let i = 1; i <= 30 && !physicalChoice; i++) {
    sandbox.S = JSON.parse(JSON.stringify(sandbox.D0));
    ILD.startNewLife({ mode: 'random', seed: `phys-test-${i}` });
    const ev = ILD.OPENING_EVENTS[sandbox.S.initialLife.openingEvent.id];
    const ch = ev && ev.choices.find(c => ILD.isChoicePhysicalActivity(c) && (c.effect?.m || 0) >= 0);
    if (ch) physicalChoice = ch;
  }
  assert.ok(physicalChoice, 'Should find a physical opening event choice');

  const moneyBefore = sandbox.S.m;
  const start = ILD.startOpeningActivity(physicalChoice.id);
  assert.equal(start.ok, true);
  assert.equal(start.inProgress, true);
  assert.equal(sandbox.S.initialLife.openingEvent.status, 'in_progress');
  assert.equal(sandbox.S.m, moneyBefore, 'Money must NOT be awarded before reaching the location');
  assert.match(ILD.getHudHint(), /m · sigue la ruta GPS/);

  // Cannot complete from far away
  const tooFar = ILD.completeOpeningActivity();
  assert.equal(tooFar.ok, false);
  assert.equal(tooFar.tooFar, true);

  // Physically walk to the waypoint and dwell
  const act = sandbox.S.initialLife.openingEvent.activity;
  sandbox.pl.x = act.x;
  sandbox.pl.z = act.z;
  ILD.tickOpeningActivity(0.6);
  assert.equal(sandbox.S.initialLife.openingEvent.status, 'in_progress');
  ILD.tickOpeningActivity(0.7);
  assert.equal(sandbox.S.initialLife.openingEvent.status, 'resolved');
  assert.equal(ILD.getHudHint(), '');
  if (physicalChoice.effect?.m > 0) {
    assert.equal(sandbox.S.m, moneyBefore + physicalChoice.effect.m, 'Reward granted upon physical completion');
  }
});

test('Regression: DAILY_LIFE_DIRECTOR never leaks autonomous NPC anims or shouts onto global.pl', () => {
  const playerCalls = [];
  const sandbox = {
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, console,
    performance: { now: () => 3000 },
    S: { hp: 100, e: 25, h: 25, y: 15, m: 50, d: 2, t: 600, hon: { g: 0, m: 0, c: 0 }, vices: { drunk: 0 }, mask: 0, rel: {}, grid: { watCut: 0 } },
    pl: { x: 10, z: 10, fx: 1, mv: 0 },
    NP: [
      { n: 'Doña Rosa', x: 13, z: 10, vis: 1 },
      { n: 'Chino, mecánico', x: 14, z: 12, vis: 1 }
    ],
    AM: [],
    tm: 100,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    anm: (actor, name) => { if (actor === sandbox.pl) playerCalls.push({ kind: 'anm', name }); },
    shout: (actor, text) => { if (actor === sandbox.pl) playerCalls.push({ kind: 'shout', text }); }
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  vm.runInContext(read('js/79-daily-life-catalog.js'), ctx);
  vm.runInContext(read('js/79-daily-life-director.js'), ctx);

  const dld = sandbox.DAILY_LIFE_DIRECTOR;
  // Trigger multiple situations with Jugador as subject and step them through all stages
  const cat = sandbox.DAILY_LIFE_CATALOG.slice(0, 10);
  for (const def of cat) {
    const res = dld.triggerById(def.id, { subject: 'Jugador', x: 10, z: 10, force: true });
    if (res && res.instance) {
      for (let s = 0; s < 8; s++) dld.stepInstance(res.instance);
    }
  }
  assert.equal(playerCalls.length, 0, `Player must never receive autonomous INICIO anims/shouts, got: ${JSON.stringify(playerCalls)}`);
});
