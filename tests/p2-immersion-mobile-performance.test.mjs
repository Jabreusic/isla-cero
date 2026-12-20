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

test('P2-1: Rumors propagate organically between nearby NPCs (skipping distant/bathroom NPCs)', () => {
  const minds = {};
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, JSON, RegExp,
    tm: 100,
    S: { d: 4, t: 600, ev: '', life: null, met: {}, rel: {}, social: { allies: [], enemies: [] } },
    pl: { x: 0, z: 0 },
    upFloor: null,
    inBld: null,
    NP: [
      { n: 'Doña Rosa', px: 5, pz: 5, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } },
      { n: 'Vecina Carmen', px: 9, pz: 5, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } },
      { n: 'Chino, mecánico', px: 80, pz: 80, vis: 1, floorId: 'exterior', L: { h: 70, e: 70, hp: 100 } },
      { n: 'Mikey', px: 6, pz: 6, vis: 1, floorId: 'bano_publico', L: { h: 70, e: 70, hp: 100, gl: { act: 'toilet' } } }
    ],
    AM: [],
    B: [],
    DINFO: { barrio: { n: 'Barrio Sur' } },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    defaultLife: () => ({ profiles: {}, rels: {}, memories: [], rumors: [], posts: [], threads: {}, newsPortal: [], rep: {}, knowledge: {}, events: [], pendingReplies: [], lastHourKey: '' }),
    save: () => {},
    R: () => 10,
    isEnemy: () => false,
    NPC_MIND: {
      getMind: (name) => {
        if (!minds[name]) minds[name] = { occupation: 'residente', needs: {}, knownPlaces: [], knownFacts: [], memory: [], inventory: [], dialogueHistory: {} };
        return minds[name];
      },
      getPlayerAwareness: () => ({ events: [] })
    }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(readJs('js/17-life-network.js'), ctx);
  vm.runInContext(readJs('js/55-dialogue-world.js'), ctx);

  const rum = vm.runInContext(
    `LIFE.startRumor('Doña Rosa', 'Colmado de Rosa', 'Asaltaron el colmado y cerraron temprano.', -1, 'barrio', ['Doña Rosa'])`,
    ctx
  );
  assert.ok(rum && rum.knownBy.includes('Doña Rosa'));
  assert.equal(rum.knownBy.includes('Vecina Carmen'), false);

  const passed = vm.runInContext(`LIFE.propagateNearbyRumors(3)`, ctx);
  assert.equal(passed, 1, 'Exactly one nearby outdoor NPC received the rumor');
  assert.equal(rum.knownBy.includes('Vecina Carmen'), true, 'Nearby Vecina Carmen learned the rumor');
  assert.equal(rum.knownBy.includes('Chino, mecánico'), false, 'Far away Chino did NOT learn the rumor');
  assert.equal(rum.knownBy.includes('Mikey'), false, 'NPC in bathroom did NOT learn the rumor');
  assert.ok(minds['Vecina Carmen'].knownFacts.some((f) => f.rumorId === rum.id), 'Rumor synced into receiver NPC_MIND');
});

test('P2-2: News pipeline only publishes confirmed events and routes unconfirmed items to rumors', () => {
  const stateSrc = readJs('js/01-state.js');
  const rumors = [];
  const ctx = vm.createContext({
    console, Math, Date, Number, String, Array, Object, Set, Map, JSON, RegExp,
    tm: 100,
    PM: 1.0,
    S: {
      d: 5, t: 700, ev: '', news: [], confirmedNews: [], sectors: {},
      nexus: {
        chainLog: [
          { id: 'nx_10', signal: 'security_drop', district: 'barrio', summary: 'Asalto comercial en Colmado de Rosa', data: { cashLoss: 55 } },
          { id: 'nx_11', signal: 'power_cut', district: 'ciudad', summary: 'Corte eléctrico en Distrito Central', data: {} }
        ]
      }
    },
    B: [],
    NP: [],
    AM: [],
    DINFO: { barrio: { n: 'Barrio Sur' }, ciudad: { n: 'Distrito Central' } },
    SEC_LABELS: {},
    formatPCMoneyText: (s) => s,
    dayN: () => 'Vie',
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    defaultLife: () => ({ profiles: {}, rels: {}, memories: [], rumors: [], posts: [], threads: {}, newsPortal: [], rep: {}, knowledge: {}, events: [], pendingReplies: [], lastHourKey: '' }),
    save: () => {},
    ECO: { addRumor: (r) => rumors.push(r) }
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.runInContext(extractFunction(stateSrc, 'news'), ctx);
  vm.runInContext(readJs('js/17-life-network.js'), ctx);

  // Unconfirmed news is rejected from S.news and routed to rumors
  const unconf = ctx.news('Dicen que cayó un meteorito en el parque', { confirmed: false, origin: 'Yeyo' });
  assert.equal(unconf, false, 'Unconfirmed news rejected');
  assert.equal(ctx.S.news.length, 0, 'S.news remains clean of unconfirmed claims');
  assert.ok(rumors.length >= 1, 'Unconfirmed claim routed to rumors');

  // Confirmed news is published and recorded in S.confirmedNews
  const conf = ctx.news('Asaltaron el colmado (-$55).', { confirmed: true, source: 'shop_raid', eventId: 'nx_10' });
  assert.equal(conf, true);
  assert.equal(ctx.S.confirmedNews.length, 1);
  assert.equal(ctx.S.confirmedNews[0].confirmed, true);

  // LIFE.publishConfirmedNews rejects unverified articles
  const rejectedArt = vm.runInContext(`LIFE.publishConfirmedNews({ verified: false, title: 'Falso', refKey: 'x' })`, ctx);
  assert.equal(rejectedArt, null);

  // LIFE.syncWorldNews publishes confirmed WORLD_NEXUS articles
  vm.runInContext(`LIFE.syncWorldNews()`, ctx);
  const articles = ctx.S.life.newsPortal;
  assert.ok(articles.some((a) => a.refKey === 'nx_nx_10' && a.confirmed === true), 'Confirmed robbery published to Diario Cero');
  assert.ok(articles.some((a) => a.refKey === 'nx_nx_11' && a.confirmed === true), 'Confirmed outage published to Diario Cero');
});

test('P2-3: Distant fights and shop raids run in simplified mode without spawning actors, animations, or shouts', () => {
  const worldSimSrc = readJs('js/07d-world-simulation.js');
  const anims = [];
  const shouts = [];
  const delayed = [];
  const rosaBld = {
    n: 'Colmado de Rosa', x: 80, z: 80, w: 6, d: 6, sty: 'barrio', open: 1,
    int: { id: 'rosa', npcs: [], st: [{ seller: 'Doña Rosa', x: 80, z: 80 }] }
  };
  const liveBiz = {
    id: 'wb_rosa', bId: 'rosa', name: 'Colmado de Rosa', owner: 'Doña Rosa',
    cash: 300, invDisplayed: 10, invStored: 20,
    register: { discrepancy: 0, expenses: 0, ledger: [] },
    stats: { lostCash: 0, lostStock: 0 }
  };

  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object,
    tm: 100,
    S: { d: 3, t: 600, ev: '', news: [], confirmedNews: [] },
    pl: { x: 0, z: 0 }, // 113m away from the shop & fight
    upFloor: null,
    inBld: null,
    B: [rosaBld],
    AM: [],
    PD: [],
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    anm: (o, a) => anims.push({ who: o.n, a }),
    shout: (o, t) => shouts.push({ who: o.n, t }),
    goal: () => {},
    afterGame: (_s, fn) => delayed.push(fn),
    distAt: () => 'barrio',
    DINFO: { barrio: { n: 'Barrio Sur' } },
    BIZ_ECO: { ensure: () => ({ businesses: { wb_rosa: liveBiz } }) },
    ECO: { addHeat: () => {}, addRumor: () => {}, onShopIncident: () => {} },
    WORLD_NEXUS: { emit: () => {} },
    news: () => {},
    buildingOccludesSegment: () => false
  });

  vm.runInContext(
    extractFunction(worldSimSrc, 'playerCanPerceiveWorldEvent') + '\n' +
    extractFunction(worldSimSrc, 'resolveNpcAlleyFight') + '\n' +
    extractFunction(worldSimSrc, 'simulateDistantShopRaid'),
    ctx
  );

  // 1) Distant alley fight -> simplified mode, zero anims/shouts, real HP damage
  const npcA = { n: 'A', x: 75, z: 75, vis: 1, k: 8, say: '', L: { hp: 100, e: 80, injuryRest: 0 } };
  const npcB = { n: 'B', x: 76, z: 75, vis: 1, k: 9, say: '', L: { hp: 100, e: 80, injuryRest: 0 } };
  const fightRes = ctx.resolveNpcAlleyFight(npcA, npcB);
  assert.equal(fightRes.mode, 'simplified');
  assert.equal(anims.length, 0, 'No punch animations triggered for distant fight');
  assert.equal(shouts.length, 0, 'No shouts triggered for distant fight');
  assert.ok(npcA.L.hp < 100 && npcB.L.hp < 100, 'Distant fight still applies real HP consequences');

  // 2) Distant shop raid -> simplified mode, zero PD actors, zero anims/shouts, real cash/stock loss
  const raidRes = ctx.simulateDistantShopRaid(rosaBld);
  assert.equal(raidRes.mode, 'simplified');
  assert.equal(ctx.PD.length, 0, 'No PD robber actor spawned for distant raid');
  assert.equal(anims.length, 0, 'No animations for distant raid');
  assert.equal(shouts.length, 0, 'No shouts for distant raid');
  assert.ok(liveBiz.cash < 300 && (liveBiz.invDisplayed + liveBiz.invStored) < 30, 'Distant raid still deducts real cash & stock');
  assert.equal(rosaBld._closedAfterRaidDay, 3, 'Distant raided shop closes early');
});

test('P2-4: Detailed animations (anm) and non-priority speech (shout) only execute when perceptible', () => {
  const spritesSrc = readJs('js/07e-cardboard-sprites.js');
  const worldSimSrc = readJs('js/07d-world-simulation.js');

  const ctx = vm.createContext({
    console, Math, Number, String, Array, Object, Set,
    tm: 50,
    pl: { x: 0, z: 0, n: 'Jugador' },
    upFloor: null,
    inBld: null,
    CHARACTER_ANIMATIONS: { wave: 2, talk: 3, use: 2.4, down: 3, fall: 1 },
    isTalkingToPlayer: () => false,
    formatPCMoneyText: (s) => s,
    splitSpeechPages: (s) => [s],
    showNextNpcSpeech: () => {}
  });

  vm.runInContext(
    extractFunction(spritesSrc, 'anm') + '\n' +
    extractFunction(worldSimSrc, 'shout'),
    ctx
  );

  const farNpc = { n: 'Lejano', x: 65, z: 0, floorId: 'exterior' };
  const otherFloorNpc = { n: 'OtraPlanta', x: 2, z: 0, floorId: 'cuarto_p2' };
  const nearNpc = { n: 'Cercano', x: 5, z: 0, floorId: 'exterior' };

  assert.equal(ctx.anm(farNpc, 'wave', 2), false, 'Far NPC animation skipped');
  assert.equal(farNpc.aa, undefined);
  assert.equal(ctx.anm(otherFloorNpc, 'wave', 2), false, 'Other-floor NPC animation skipped');
  assert.equal(ctx.anm(nearNpc, 'wave', 2), true, 'Nearby same-floor NPC animation runs');
  assert.equal(nearNpc.aa, 'wave');

  ctx.shout(farNpc, 'Hola desde lejos', 2);
  assert.equal(farNpc.sh, undefined, 'Far NPC non-priority shout skipped');
  ctx.shout(otherFloorNpc, 'Hola desde arriba', 2);
  assert.equal(otherFloorNpc.sh, undefined, 'Other-floor NPC non-priority shout skipped');
  ctx.shout(nearNpc, 'Hola vecino', 2);
  assert.equal(nearNpc.sh, 'Hola vecino', 'Nearby same-floor NPC shout displays');
});
