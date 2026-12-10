import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/56-neighbor-utilities.js', import.meta.url), 'utf8');
const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const billHelpersSource = uiSource.slice(
  uiSource.indexOf('function ensureCeroBillLedger()'),
  uiSource.indexOf('function newDay()')
);

function createGame() {
  const home = { bId: 'casa_barrio', b: { n: 'Casa del jugador', x: 0, z: 0 }, sty: 'barrio', cutUntil: 0 };
  const business = {
    bId: 'coop',
    b: { n: 'Cooperativa', x: 10, z: 0, int: { st: [{ seller: 'Nora' }] } },
    sty: 'barrio',
    cutUntil: 0
  };
  const S = {
    neighborUtils: null, rent: 0, d: 1, m: 40, bill: 0, inv: ['usb', 'alicate'],
    home: { ownBarrio: 1 }, util: { net: 'legal', luz: 'legal' }, grid: { netCut: 0 },
    edu: { courses: {} }, rel: { Nora: 25 }
  };
  const context = createContext({
    S, UBOX: [home, business], BIZ_UTIL: { coop: { net: 'legal' } },
    NP: [{ n: 'Nora', t: 'person', x: 10, z: 0 }], AM: [], upFloor: { id: 'casa_barrio' }, tm: 0,
    hasPower: () => true, hasElecTool: () => S.inv.includes('alicate'),
    R: name => S.rel[name] || 0,
    addR: (name, value) => { S.rel[name] = (S.rel[name] || 0) + value; },
    H: () => {}, msg: () => {}, addCrime: (...args) => { context.crime = args; },
    show: () => {}
  });
  runInContext(billHelpersSource, context);
  runInContext(source, context);
  return { context, S, home, business };
}

test('Wi-Fi sharing requires permission, while clandestine access needs the USB', () => {
  const { context, S } = createGame();
  S.rel.Nora = 10;
  assert.match(runInContext('NEIGHBOR_UTILS.askPassword(UBOX[1], {n:"Nora"})', context), /rechaza/);
  assert.equal(S.m, 40);

  S.rel.Nora = 25;
  assert.match(runInContext('NEIGHBOR_UTILS.askPassword(UBOX[1], {n:"Nora"})', context), /compartió la clave/);
  assert.equal(S.m, 35);
  assert.equal(runInContext('NEIGHBOR_UTILS.homeNet()', context), true);

  runInContext('NEIGHBOR_UTILS.state().wifi.active = 0; S.inv = []', context);
  assert.match(runInContext('NEIGHBOR_UTILS.access(UBOX[1], "wifi", "hack")', context), /USB Hackeador/);
  runInContext('S.inv = ["usb"]', context);
  assert.match(runInContext('NEIGHBOR_UTILS.access(UBOX[1], "wifi", "hack")', context), /clandestina/);
});

test('unauthorized utility use raises the household bill and can be claimed', () => {
  const { context, S } = createGame();
  runInContext(`NEIGHBOR_UTILS.state().intrusions.wifi = {
    npc: 'Nora', active: 1, discovered: 0, claimed: 0, charges: 0, sinceDay: 1
  }; S.d = 4`, context);

  runInContext('NEIGHBOR_UTILS.dailyTick()', context);
  assert.equal(S.neighborUtils.intrusions.wifi.charges, 6);
  assert.equal(S.bill, 6);

  assert.match(runInContext('NEIGHBOR_UTILS.inspect()', context), /Nora/);
  assert.match(runInContext('NEIGHBOR_UTILS.fileClaim("wifi")', context), /reclamo prospera/);
  assert.equal(S.neighborUtils.intrusions.wifi.active, 0);
  assert.equal(S.bill, 0);
  assert.equal(S.neighborUtils.cases[0].status, 'resuelto');
});

test('a reconnection job needs the owner’s approval, the UBOX repair, and a return visit to collect', () => {
  const { context, S, business } = createGame();
  runInContext('UBOX[1].cutUntil = 100', context);
  const offer = runInContext('NEIGHBOR_UTILS.npcOptions({n:"Nora"})', context)
    .find(([label]) => /Ofrecer reconectar/.test(label));
  assert.ok(offer);
  assert.match(offer[1](), /Acepto/);
  assert.equal(S.m, 40);
  assert.equal(business.cutUntil, 100);
  assert.equal(runInContext('NEIGHBOR_UTILS.hasReconnectJob(UBOX[1])', context), true);
  assert.match(runInContext('NEIGHBOR_UTILS.claimReconnect(UBOX[1], {n:"Nora"})', context), /Primero reconecta/);
  assert.equal(runInContext('NEIGHBOR_UTILS.boxOptions(UBOX[1]).some(([label]) => /Ofrecer reconexión/.test(label))', context), false);

  assert.match(runInContext('NEIGHBOR_UTILS.completeReconnect(UBOX[1])', context), /Vuelve con Nora para cobrar/);
  assert.equal(S.m, 40);
  assert.equal(business.cutUntil, 0);

  const collect = runInContext('NEIGHBOR_UTILS.npcOptions({n:"Nora"})', context)
    .find(([label]) => /Cobrar reconexión/.test(label));
  assert.ok(collect);
  assert.match(collect[1](), /te paga \$18/);
  assert.equal(S.m, 58);
  assert.match(collect[1](), /ya te pagó/);
});

test('repeated power cuts still trigger investigation when offering a reconnection job', () => {
  const { context, S, business } = createGame();
  runInContext('NEIGHBOR_UTILS.onCut(UBOX[1]); NEIGHBOR_UTILS.onCut(UBOX[1]); NEIGHBOR_UTILS.onCut(UBOX[1]); UBOX[1].cutUntil = 100', context);

  assert.match(runInContext('NEIGHBOR_UTILS.requestReconnect(UBOX[1], {n:"Nora"})', context), /rechaza el encargo y presenta una denuncia/);
  assert.equal(S.neighborUtils.targets.coop.reported, 1);
  assert.equal(S.neighborUtils.cases[0].status, 'abierto');
  assert.equal(context.crime[0], 1);
  assert.equal(business.cutUntil, 100);
});

test('a player can claim billed theft after disconnecting the neighbor', () => {
  const { context, S } = createGame();
  S.bill = 12;
  S.neighborUtils = null;
  runInContext(`NEIGHBOR_UTILS.state().intrusions.power = {
    npc: 'Nora', active: 1, discovered: 1, claimed: 0, charges: 22, sinceDay: 1
  }`, context);
  assert.match(runInContext('NEIGHBOR_UTILS.disconnect("power")', context), /Desconectaste/);
  let options;
  context.show = o => { options = o.o(); };
  runInContext('NEIGHBOR_UTILS.openHome()', context);
  const claim = options.find(([label]) => /Reclamar luz/.test(label));
  assert.ok(claim);
  assert.match(claim[1](), /\$12 de crédito/);
  assert.equal(S.bill, 0);
  assert.equal(S.neighborUtils.intrusions.power.claimed, 1);
});

test('a clandestine cable raises the owner bill until an investigation reports it', () => {
  const { context, S } = createGame();
  assert.match(runInContext('NEIGHBOR_UTILS.access(UBOX[1], "wifi", "wired")', context), /clandestina/);
  assert.equal(runInContext('NEIGHBOR_UTILS.homeNet()', context), true);
  for (const day of [4, 8, 12, 16, 20]) {
    S.d = day;
    runInContext('NEIGHBOR_UTILS.dailyTick()', context);
  }
  assert.equal(S.neighborUtils.targets.coop.extraBill, 30);
  assert.equal(S.neighborUtils.wifi.active, 0);
  assert.equal(S.neighborUtils.cases[0].kind, 'contra_jugador');
  assert.equal(context.crime[0], 1);
});

test('a cut and an accepted reconnection job survive a reload', () => {
  const { context, S, business } = createGame();
  runInContext('NEIGHBOR_UTILS.onCut(UBOX[1]); UBOX[1].cutUntil = 120', context);
  assert.match(runInContext('NEIGHBOR_UTILS.requestReconnect(UBOX[1], {n:"Nora"})', context), /Acepto/);
  business.cutUntil = 0;
  runInContext('NEIGHBOR_UTILS.restoreCuts()', context);
  assert.ok(business.cutUntil > 0);
  assert.equal(S.neighborUtils.targets.coop.reconnect.status, 'accepted');
  runInContext('NEIGHBOR_UTILS.completeReconnect(UBOX[1])', context);
  business.cutUntil = 0;
  runInContext('NEIGHBOR_UTILS.restoreCuts()', context);
  assert.equal(business.cutUntil, 0);
});

test('a regional owned home uses its exterior box for nearby cable access', () => {
  const { context, S, home } = createGame();
  home.bId = 'casa_lomas';
  S.home.ownBarrio = 0;
  S.worldExp = { homes: { lomasOwn: 1 } };
  context.upFloor = { id: 'lomas_home' };
  assert.match(runInContext('NEIGHBOR_UTILS.access(UBOX[1], "wifi", "wired")', context), /clandestina/);
  assert.equal(runInContext('NEIGHBOR_UTILS.homeNet()', context), true);
});
