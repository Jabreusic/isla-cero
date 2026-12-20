import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1'), '..');
const readJs = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function extractFunction(source, fnName) {
  const start = source.indexOf(`function ${fnName}(`);
  assert.notEqual(start, -1, `Function ${fnName} not found`);
  let depth = 0;
  let inStr = null;
  let escaped = false;
  let started = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (inStr) {
      if (escaped) { escaped = false; continue; }
      if (ch === '\\') { escaped = true; continue; }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '\'' || ch === '"' || ch === '`') { inStr = ch; continue; }
    if (ch === '{') { depth++; started = true; }
    else if (ch === '}') {
      depth--;
      if (started && depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error(`Unclosed function ${fnName}`);
}

test('P0-1: WORLD_NEXUS object events connect cleanly to DAILY_LIFE_DIRECTOR', () => {
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, JSON, RegExp,
    performance: { now: () => 1000 },
    tm: 100,
    S: { d: 3, t: 600, ev: '', util: { luz: 0, agua: 1, net: 1 }, grid: {}, eco: { heat: {} }, life: { rels: {} } },
    pl: { x: 0, z: 0 },
    upFloor: null,
    inBld: null,
    NP: [
      { n: 'Doña Rosa', px: 2, pz: 2, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } },
      { n: 'Vecina Carmen', px: 4, pz: 2, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } }
    ],
    AM: [],
    BLK: true,
    NT: false,
    UBOX: [],
    anm: () => {},
    shout: () => {},
    toast: () => {},
    distAt: () => 'barrio'
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(readJs('js/63-world-nexus.js'), ctx);
  vm.runInContext(readJs('js/79-daily-life-catalog.js'), ctx);
  vm.runInContext(readJs('js/79-daily-life-director.js'), ctx);

  ctx.DAILY_LIFE_DIRECTOR.tick(0.25); // binds to real WORLD_NEXUS
  const evt = ctx.WORLD_NEXUS.emit('power_cut', { district: 'barrio', force: true });
  assert.ok(evt && typeof evt === 'object' && evt.signal === 'power_cut', 'WORLD_NEXUS emits an event object');
  assert.ok(ctx.S.dailyLife.active.length >= 1, 'DAILY_LIFE_DIRECTOR receives WORLD_NEXUS object event and triggers situation');
});

test('P0-2: Alley fight deals real HP damage/consequences and never toasts player in private bathroom', () => {
  const worldSimSrc = readJs('js/07d-world-simulation.js');
  const toasts = [];
  const shouts = [];
  const goals = [];
  const rumors = [];
  const delayed = [];

  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object,
    tm: 100,
    S: { d: 2, t: 720, ev: '' },
    pl: { x: 0, z: 0 },
    upFloor: { id: 'casa_bano' },
    inBld: null,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    anm: () => {},
    shout: (o, txt) => shouts.push({ who: o.n, txt }),
    toast: (m) => toasts.push(m),
    goal: (o, x, z, act) => goals.push({ who: o.n, x, z, act }),
    afterGame: (_sec, fn) => delayed.push(fn),
    distAt: () => 'barrio',
    DINFO: { barrio: { n: 'Barrio Sur' } },
    ECO: { addHeat: () => {}, addRumor: (r) => rumors.push(r) },
    WORLD_NEXUS: { emit: () => {} },
    buildingOccludesSegment: () => false
  });

  vm.runInContext(
    extractFunction(worldSimSrc, 'playerCanPerceiveWorldEvent') + '\n' +
    extractFunction(worldSimSrc, 'resolveNpcAlleyFight'),
    ctx
  );

  const npcA = { n: 'El Flaco', x: 1, z: 1, vis: 1, k: 8, say: 'Normal A', L: { hp: 100, e: 80, injuryRest: 0 } };
  const npcB = { n: 'Pelao', x: 2, z: 1, vis: 1, k: 9, say: 'Normal B', L: { hp: 100, e: 80, injuryRest: 0 } };

  const res = ctx.resolveNpcAlleyFight(npcA, npcB);
  assert.ok(res, 'Fight resolved');
  assert.ok(npcA.L.hp < 100 && npcA.L.hp >= 14, 'NPC A took real non-lethal damage');
  assert.ok(npcB.L.hp < 100 && npcB.L.hp >= 14, 'NPC B took real non-lethal damage');
  assert.equal(toasts.length, 0, 'No omniscient fight toast while player is inside private bathroom');
  assert.equal(shouts.length, 0, 'Player inside bathroom does not perceive exterior alley shouts');

  // Resolve post-fight consequences
  delayed.forEach((fn) => fn());
  assert.ok(goals.length >= 1, 'Loser either flees or goes to clinic');
  assert.ok(rumors.length >= 1, 'Fight generates neighborhood rumor');
});

test('P0-3 & P0-4: Shop raid causes real cash/stock loss, early closure, and robber is targetable inside shop', () => {
  const worldSimSrc = readJs('js/07d-world-simulation.js');
  const uiSrc = readJs('js/06-ui.js');
  const ecoSrc = readJs('js/11-eco.js');

  const toasts = [];
  const newsLog = [];
  const delayed = [];
  const rosaBld = {
    n: 'Colmado de Rosa', x: -13, z: -11, w: 6, d: 6, sty: 'barrio', open: 1,
    int: { id: 'rosa', npcs: [], st: [{ seller: 'Doña Rosa', x: -13, z: -12, w: 2, d: 1 }] }
  };
  const rosaNpc = { n: 'Doña Rosa', px: -13, pz: -12, vis: 1, clerk: 1, L: { hp: 100, m: 80 } };
  const liveBiz = {
    id: 'wb_rosa', bId: 'rosa', name: 'Colmado de Rosa', owner: 'Doña Rosa',
    cash: 320, invDisplayed: 12, invStored: 20,
    register: { discrepancy: 0, expenses: 0, ledger: [] },
    stats: { lostCash: 0, lostStock: 0 }
  };

  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object, Set, Map, WeakMap,
    tm: 100,
    S: { d: 4, t: 660, m: 50, e: 80, hp: 100, mask: 0, eco: null, home: {}, st: {}, bizEco: { businesses: { wb_rosa: liveBiz } } },
    pl: { x: -13, z: -9 },
    upFloor: null,
    inBld: rosaBld,
    cur: null,
    riding: null,
    B: [rosaBld],
    NP: [rosaNpc],
    AM: [{ n: 'Vecino', x: -11, z: -8, vis: 1, L: { m: 30, hp: 100 } }],
    PD: [],
    ST: [], UBOX: [], VH: [], TR: [],
    BIZ_HOURS: { rosa: [6, 22] },
    defaultEco: () => ({ heat: {}, bizSec: {}, npcMem: {}, events: [], rumors: [], delayed: [] }),
    save: () => {},
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    anm: () => {},
    shout: () => {},
    variedShout: () => {},
    toast: (m) => toasts.push(m),
    news: (m) => newsLog.push(m),
    H: () => {},
    addR: () => {},
    findNpc: (name) => name === 'Doña Rosa' ? rosaNpc : null,
    servingSeller: () => 'Doña Rosa',
    distAt: () => 'barrio',
    afterGame: (_sec, fn) => delayed.push(fn),
    buildingOccludesSegment: () => false,
    BIZ_ECO: { ensure: () => ({ businesses: { wb_rosa: liveBiz } }) },
    WORLD_NEXUS: { emit: () => {} }
  });

  vm.runInContext(ecoSrc, ctx);
  vm.runInContext(
    extractFunction(worldSimSrc, 'playerCanPerceiveWorldEvent') + '\n' +
    extractFunction(worldSimSrc, 'spawnShopRaid'),
    ctx
  );
  vm.runInContext(
    'const contextualIdentity=new WeakMap(),contextualVehicleTargets=new WeakMap(),contextualDoorTargets=new WeakMap();let contextualIdentityNext=0;\n' +
    extractFunction(uiSrc, 'contextualId') + '\n' +
    extractFunction(uiSrc, 'bldClosed') + '\n' +
    extractFunction(uiSrc, 'contextualWorldTargets'),
    ctx
  );

  const spawned = ctx.spawnShopRaid();
  assert.equal(spawned, true, 'Shop raid spawned');
  assert.equal(toasts.length, 0, 'No omniscient toast for another NPC business raid');

  // Verify robber is among contextual targets INSIDE the shop
  const targets = ctx.contextualWorldTargets();
  const robberTarget = targets.find((t) => t.name && t.name.includes('Ladrón en Colmado de Rosa'));
  assert.ok(robberTarget, 'Robber is selectable as a contextual target inside the shop');
  assert.equal(robberTarget.actions.primary.label, 'Detener');

  // Let the raid complete without intervention -> verify real losses & early closure
  const cashBefore = liveBiz.cash;
  const stockBefore = liveBiz.invDisplayed + liveBiz.invStored;
  delayed.forEach((fn) => fn());

  assert.ok(liveBiz.cash < cashBefore, 'Shop lost real cash from register');
  assert.ok((liveBiz.invDisplayed + liveBiz.invStored) < stockBefore, 'Shop lost real merchandise');
  assert.ok(liveBiz.stats.lostCash > 0 && liveBiz.stats.lostStock > 0, 'Shop economy recorded losses');
  assert.equal(ctx.bldClosed(rosaBld), true, 'Shop closed early after robbery');
  const ecoRosa = vm.runInContext('ECO.biz("rosa")', ctx);
  assert.ok(ecoRosa.cam === 1 || ecoRosa.incidents >= 1, 'ECO tracked incident and security adaptation');
});

test('P0-5: NPC cannot ask for 5 plátanos from a bathroom or with $0, and real outdoor buyer completes transaction', () => {
  const shouts = [];
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, JSON, RegExp,
    tm: 100,
    S: { d: 2, t: 600, m: 50, inv: [], vices: {}, st: {} },
    pl: { x: 100, z: 100 },
    NP: [],
    AM: [],
    PD: [],
    B: [],
    TR: [],
    VH: [],
    ITEMS: { agua: { n: 'Agua' } },
    bldAt: () => null,
    anm: () => {},
    shout: (n, line) => shouts.push({ who: n.n, line }),
    toast: () => {},
    distAt: () => 'barrio'
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(readJs('js/78-dominican-street-life.js'), ctx);
  const scenes = ctx.DOMINICAN_LIFE.RD_SCENES;
  const platanera = scenes.find((s) => s.kind === 'platanera');
  assert.ok(platanera, 'Platanera scene exists');

  // 1) NPC inside bathroom with $0 next to platanera coordinates -> must NOT shout or buy
  const bathNpc = { n: 'NPC Baño', x: platanera.x + 2, z: platanera.z + 1, vis: 1, floorId: 'bano_publico', L: { m: 0, h: 40 } };
  ctx.AM.push(bathNpc);
  ctx.DOMINICAN_LIFE.tick(0.5);
  assert.equal(shouts.length, 0, 'NPC inside bathroom does not react to outdoor platanera');

  // 2) NPC outdoors with $0 -> must NOT ask for 5 plátanos
  ctx.AM.length = 0;
  const brokeNpc = { n: 'NPC Sin Dinero', x: platanera.x + 2, z: platanera.z + 1, vis: 1, floorId: 'exterior', L: { m: 0, h: 40 } };
  ctx.AM.push(brokeNpc);
  ctx.DOMINICAN_LIFE.tick(12);
  assert.ok(!shouts.some((s) => s.line.includes('5 plátanos')), 'Broke NPC does not ask to buy 5 plátanos');

  // 3) NPC outdoors with $20 and hunger < 82 -> asks for 5 plátanos AND actually pays $5 & consumes stock
  shouts.length = 0;
  ctx.AM.length = 0;
  const buyerNpc = { n: 'NPC Comprador', x: platanera.x + 2, z: platanera.z + 1, vis: 1, floorId: 'exterior', L: { m: 20, h: 45 } };
  ctx.AM.push(buyerNpc);
  ctx.DOMINICAN_LIFE.tick(12);
  assert.ok(shouts.some((s) => s.line.includes('5 plátanos')), 'Eligible outdoor NPC asks for 5 plátanos');
  assert.equal(buyerNpc.L.m, 15, 'Buyer NPC actually paid $5');
  assert.ok(buyerNpc.L.h > 45, 'Buyer NPC hunger increased after purchase');
});

test('P0-6: DAILY_LIFE_DIRECTOR.getNearbyActionable and intervene enforce floor/interior boundaries', () => {
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, JSON, RegExp,
    performance: { now: () => 1000 },
    tm: 100,
    S: { d: 2, t: 600, util: { luz: 1, agua: 1, net: 1 }, grid: {} },
    pl: { x: 10, z: 10 },
    upFloor: null,
    inBld: null,
    NP: [
      { n: 'Doña Rosa', px: 10, pz: 10, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } },
      { n: 'Vecina Carmen', px: 11, pz: 10, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } }
    ],
    AM: [],
    anm: () => {},
    shout: () => {},
    toast: () => {},
    distAt: () => 'barrio'
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(readJs('js/79-daily-life-catalog.js'), ctx);
  vm.runInContext(readJs('js/79-daily-life-director.js'), ctx);

  const firstId = ctx.DAILY_LIFE_CATALOG[0].id;
  const res = ctx.DAILY_LIFE_DIRECTOR.triggerById(firstId, {
    forceConditions: true, x: 10, z: 10, floorId: 'exterior'
  });
  assert.equal(res.ok, true);
  ctx.DAILY_LIFE_DIRECTOR.stepInstance(res.situation.id); // PERCEPCION
  ctx.DAILY_LIFE_DIRECTOR.stepInstance(res.situation.id); // INICIO

  // On exterior -> actionable
  assert.equal(ctx.DAILY_LIFE_DIRECTOR.getNearbyActionable(10, 10, 8).length, 1);

  // Move player to upper floor -> NOT actionable and intervene rejected
  ctx.upFloor = { id: 'cuarto_p2' };
  assert.equal(ctx.DAILY_LIFE_DIRECTOR.getNearbyActionable(10, 10, 8).length, 0, 'Exterior event not detected from upper floor');
  const blocked = ctx.DAILY_LIFE_DIRECTOR.intervene(res.situation.id, 'ayudar');
  assert.equal(blocked.ok, false, 'Cross-floor intervention rejected');
});

test('P1-1, P1-2, P1-3: Priority rent alerts are never displaced, 0% battery suppresses phone popups, and messages deduplicate & drain fully', () => {
  const stateSrc = readJs('js/01-state.js');
  const timers = [];
  const alertEl = { hidden: true, textContent: '', dataset: {} };
  const tkEl = { textContent: '' };
  const popEl = {
    hidden: true, textContent: '', dataset: {}, children: [],
    appendChild(c) { this.children.push(c); }
  };

  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object, Set, Map,
    S: { d: 5, t: 500, news: [], msgs: [], phone: { bat: 50 } },
    formatPCMoneyText: (s) => s,
    dayN: () => 'Vie',
    $: (id) => id === 'tk' ? tkEl : null,
    document: {
      getElementById: (id) => id === 'alertBanner' ? alertEl : id === 'msgPop' ? popEl : null,
      createElement: (tag) => ({ tag, textContent: '' })
    },
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout: () => {}
  });

  vm.runInContext(
    extractFunction(stateSrc, 'toast') + '\n' +
    extractFunction(stateSrc, 'news') + '\n' +
    extractFunction(stateSrc, 'flushMsgPop') + '\n' +
    extractFunction(stateSrc, 'msg'),
    ctx
  );

  // 1) Rent reminder must NOT be displaced by 5 lower-priority warnings
  ctx.toast('⚠️ Evento activo inicial', { channel: 'alert', sev: 'warn' });
  ctx.toast('🏠 Recordatorio personal: mañana vence tu alquiler semanal ($45).', { channel: 'personal', priority: 'personal', sev: 'warn' });
  for (let i = 1; i <= 5; i++) {
    ctx.toast(`⚠️ Aviso menor ajeno #${i}`, { channel: 'alert', sev: 'warn', priority: 'warn' });
  }
  assert.ok(
    ctx.toast.alertQueue.some((q) => q.m.includes('alquiler')),
    'Personal rent reminder stays protected at the front of alertQueue'
  );
  assert.ok(ctx.toast.alertQueue[0].m.includes('alquiler'), 'Rent reminder has highest priority in queue');

  // 2) Phone at 0% battery: message saved to S.msgs, NO popup shown
  ctx.S.phone.bat = 0;
  ctx.msg('Casera', 'Recuerda el alquiler.');
  assert.equal(ctx.S.msgs.length, 1, 'Message persisted in inbox while phone is dead');
  assert.equal(popEl.hidden, true, 'Phone popup suppressed at 0% battery');

  // 3) Deduplication + full queue drain when battery > 0
  ctx.S.phone.bat = 60;
  ctx.S.msgs = [];
  timers.length = 0;
  ctx.msg('Doña Rosa', 'Llegó el pedido');
  ctx.msg('Doña Rosa', 'Llegó el pedido'); // duplicate
  ctx.msg('Chino', 'Tu moto está lista');
  ctx.msg('Sofía', 'Tengo una pista');
  ctx.msg('Mateo', 'Reunión en el puerto');
  assert.equal(ctx.S.msgs.length, 4, 'Duplicate message was not added twice');

  const shown = [popEl.dataset.key];
  while (timers.length > 0) {
    const fn = timers.shift();
    fn();
    if (!popEl.hidden && popEl.dataset.key) shown.push(popEl.dataset.key);
  }
  assert.equal(shown.length, 4, 'All 4 distinct messages were shown sequentially without getting stuck');
  assert.equal(ctx.msg.queue.length, 0, 'Message queue completely drained');
});

test('P0-7: Doña Rosa blocks commercial and inventory training dialogues inside a public bathroom', () => {
  const floorsSrc = readJs('js/04-floors.js');
  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object, Set, Map,
    tm: 100,
    S: { d: 3, t: 600, m: 100, y: 80, hon: { g: 10, m: 10, c: 0 }, met: {}, rel: {}, social: { allies: [], enemies: [] }, inv: [], st: {}, ev: '', fiado: 10 },
    pl: { x: 0, z: 0 },
    upFloor: null,
    inBld: { int: { id: 'bano_publico' } },
    DINFO: { barrio: { n: 'Barrio Sur' } },
    HUELLA: { mentorOpts: () => [['🎓 Formación: Gestión de inventario', () => 'OK']] },
    NPC_MIND: { getMind: () => ({ occupation: 'comerciante', needs: {}, knownPlaces: [], knownFacts: [], memory: [], inventory: [], dialogueHistory: {} }), getPlayerAwareness: () => ({ events: [] }) },
    LIFE: { profile: () => ({ job: 'Comerciante' }), getRel: () => null, relSide: () => null, getKnowledge: () => ({}), converse: () => 'Hola' }
  });

  vm.runInContext(readJs('js/55-dialogue-world.js'), ctx);
  vm.runInContext(extractFunction(floorsSrc, 'isNpcDialogueBlocked'), ctx);

  const rosa = { n: 'Doña Rosa', clerk: 1, floorId: 'bano_publico', L: { h: 70, e: 70, hp: 100, gl: { act: 'toilet' } } };
  const topics = ctx.DIALOGUE_WORLD.contextualTopics(rosa);
  assert.equal(topics.length, 0, 'No commercial or casual topics offered while in bathroom');

  const line = ctx.DIALOGUE_WORLD.line(rosa, 'trabajo');
  assert.match(line, /baño/i, 'Dialogue line politely refuses while in bathroom');

  const gate = ctx.isNpcDialogueBlocked(rosa, 'commercial');
  assert.equal(gate.blocked, true, 'Commercial/training gate blocks options in bathroom');
  assert.equal(gate.inBathroom, true);
});
