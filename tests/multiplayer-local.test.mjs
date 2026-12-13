import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const mpSource = readFileSync(new URL('../js/66-multiplayer.js', import.meta.url), 'utf8');

function makeMpContext(playerName = 'Papá') {
  const toasts = [];
  const shouts = [];
  const ctx = createContext({
    S: {
      playerName,
      m: 100,
      t: 600,
      d: 2,
      ev: '',
      outfit: 0,
      inv: ['empanada', 'agua'],
      look: { hs: 'afro', hc: '#1a1410', bd: 'none', sk: '#c68642', gender: 'male', hairType: 'crespo' },
      wardrobe: { topOn: 1, pantsOn: 1, shoesOn: 1, braCol: '#f472b6', underwearCol: '#f8fafc', dirty: 0 }
    },
    OUTFITS: [{ n: 'Urbano Azul', c: '#3a86ff', ot: 'hoodie', pt: '#2b3a55', sh: '#f8fafc' }],
    ITEMS: { empanada: { n: 'Empanada tibia', food: 1 }, agua: { n: 'Agua fría', drink: 1 } },
    pl: { x: 5, z: 8, fx: 1, bk: false, fm: 'f', mv: 0 },
    upFloor: null,
    riding: null,
    RAIN: 0,
    tm: 20,
    addItem: (id) => { ctx.S.inv.push(id); return ''; },
    toast: (m) => toasts.push(m),
    shout: (who, m) => shouts.push(m),
    anm: () => {},
    save: () => {},
    syncCashState: () => {}
  });
  runInContext(mpSource, ctx);
  return { ctx, toasts, shouts };
}

test('builds local player snapshot with appearance and smoothly interpolates remote players', () => {
  const { ctx } = makeMpContext('Papá');
  const snap = ctx.MP_LOCAL.buildLocalSnapshot();
  assert.equal(snap.name, 'Papá');
  assert.equal(snap.look.hs, 'afro');
  assert.equal(snap.look.gender, 'male');
  assert.equal(snap.x, 5);
  assert.equal(snap.z, 8);

  // Remote daughter joins nearby
  ctx.MP_LOCAL.applyRemoteSnapshot({
    id: 'p_hija1',
    name: 'Camila',
    x: 6.2,
    z: 8.4,
    fx: -1,
    floorId: null,
    shirt: '#f43f5e',
    look: { hs: 'long_wavy', gender: 'female', ot: 'crop_top' }
  });
  const remotes = ctx.MP_LOCAL.getRemotes();
  assert.ok(remotes.p_hija1, 'Remote player should be registered');

  // Move daughter and verify smooth interpolation via tick
  ctx.MP_LOCAL.applyRemoteSnapshot({ id: 'p_hija1', name: 'Camila', x: 9.0, z: 8.4, floorId: null });
  const beforeRx = remotes.p_hija1.rx;
  ctx.MP_LOCAL.tick(0.05);
  assert.ok(remotes.p_hija1.rx > beforeRx && remotes.p_hija1.rx < 9.0, 'Remote position should interpolate smoothly');

  // Nearby interaction works when close
  remotes.p_hija1.rx = 6.0;
  remotes.p_hija1.rz = 8.2;
  const near = ctx.MP_LOCAL.nearPlayer();
  assert.ok(near && /Camila/.test(near.n));
});

test('chat messages, cash gifts, item gifts, and teleportToPlayer work properly', () => {
  const { ctx, toasts } = makeMpContext('Camila');
  const myId = ctx.MP_LOCAL.getState().myId;

  // Receive cash gift
  ctx.MP_LOCAL.handleMessage({ type: 'gift_cash', fromId: 'p_papa', fromName: 'Papá', toId: myId, amount: 25 });
  assert.equal(ctx.S.m, 125);
  assert.ok(toasts.some(t => /Papá te envió/i.test(t)));

  // Receive item gift
  ctx.MP_LOCAL.handleMessage({ type: 'gift_item', fromId: 'p_papa', fromName: 'Papá', toId: myId, itemId: 'empanada' });
  assert.equal(ctx.S.inv.filter(i => i === 'empanada').length, 2);
  assert.ok(toasts.some(t => /regaló: Empanada/i.test(t)));

  // Receive chat message
  ctx.MP_LOCAL.applyRemoteSnapshot({ id: 'p_papa', name: 'Papá', x: 20, z: -10, floorId: null });
  ctx.MP_LOCAL.handleMessage({ type: 'chat', fromId: 'p_papa', fromName: 'Papá', text: '¡Vamos por helado!', anim: 'wave' });
  assert.equal(ctx.MP_LOCAL.getRemotes().p_papa.say, '¡Vamos por helado!');

  // Teleport to Papá
  const tpMsg = ctx.MP_LOCAL.teleportToPlayer('p_papa');
  assert.match(tpMsg, /reuniste con Papá/i);
  assert.ok(Math.hypot(ctx.pl.x - 20, ctx.pl.z - (-10)) < 2.0);
});

test('syncs owned homes, parked vehicles, and supports passenger riding on motos and cars', () => {
  const { ctx } = makeMpContext('Camila');
  ctx.VH = [{ t: 'moto', c: '#e63946', x: 12, z: -4, ax: 'x', dir: 1, len: 2.0, wd: 0.7 }];
  ctx.S.home = { ownBarrio: 1, ownApto: 0, aptoRent: 0 };

  // Local snapshot includes parked vehicles and owned homes
  const snap = ctx.MP_LOCAL.buildLocalSnapshot();
  assert.equal(snap.homes.casa_barrio, true);
  assert.equal(snap.parkedVehicles.length, 1);
  assert.equal(snap.parkedVehicles[0].t, 'moto');

  // Remote Papá owns casa_barrio and is riding a moto
  ctx.MP_LOCAL.applyRemoteSnapshot({
    id: 'p_papa',
    name: 'Papá',
    x: 15,
    z: 5,
    fx: 1,
    floorId: null,
    ridingType: 'moto',
    ridingCol: '#2b2d42',
    ridingAx: 'x',
    ridingDir: 1,
    ridingAng: 0,
    homes: { casa_barrio: true, apto_ciudad: false, cuarto_p2: false },
    parkedVehicles: [{ t: 'car', c: '#8ecae6', x: 18, z: 6, ax: 'x', dir: 1 }]
  });
  const homeOwner = ctx.MP_LOCAL.remoteHomeOwner('casa_barrio');
  assert.ok(homeOwner && homeOwner.name === 'Papá');

  // Board as passenger on Papá's moto
  assert.equal(ctx.MP_LOCAL.isPassenger(), false);
  const bMsg = ctx.MP_LOCAL.boardPassenger('p_papa');
  assert.match(bMsg, /Subiste de pasajero/i);
  assert.equal(ctx.MP_LOCAL.isPassenger(), true);

  // Driver moves and passenger follows automatically during tick
  ctx.MP_LOCAL.applyRemoteSnapshot({
    id: 'p_papa', name: 'Papá', x: 25, z: 5, floorId: null,
    ridingType: 'moto', ridingAng: 0, homes: { casa_barrio: true }
  });
  ctx.MP_LOCAL.tick(0.2);
  assert.ok(ctx.pl.x > 16, 'Passenger should move with driver');
  assert.equal(ctx.pl.pose, 'ride');

  // Leave passenger
  ctx.MP_LOCAL.leavePassenger(true);
  assert.equal(ctx.MP_LOCAL.isPassenger(), false);
  assert.equal(ctx.pl.pose, '');
});

test('sendCash supports bank and combined auto funding, and sendItem supports any item with multi-quantity', () => {
  const { ctx } = makeMpContext('Sofía');
  ctx.S.m = 30;
  ctx.S.banks = { cero: 200, coop: 100 };
  ctx.S.bank = 300;
  ctx.S.txLog = [];
  ctx.S.inv = ['llave_inglesa', 'llave_inglesa', 'linterna'];
  ctx.MP_LOCAL.applyRemoteSnapshot({ id: 'p_alex', name: 'Alex', x: 5, z: 5, floorId: null });

  // Bank transfer directly from Banco de Cero
  const r1 = ctx.MP_LOCAL.sendCash('p_alex', 150, 'cero');
  assert.match(r1, /Banco de Cero/i);
  assert.equal(ctx.S.banks.cero, 50);
  assert.equal(ctx.S.bank, 150);
  assert.equal(ctx.S.txLog.length, 1);

  // Combined auto transfer using cash + cero + coop
  const r2 = ctx.MP_LOCAL.sendCash('p_alex', 120, 'auto');
  assert.match(r2, /Efectivo \+ Banco/i);
  assert.equal(ctx.S.m, 0);
  assert.equal(ctx.S.banks.cero, 0);
  assert.equal(ctx.S.banks.coop, 60);

  // Send non-consumable item with qty=2
  const r3 = ctx.MP_LOCAL.sendItem('p_alex', 'llave_inglesa', 2);
  assert.match(r3, /×2/);
  assert.deepEqual(ctx.S.inv, ['linterna']);

  // Receive multi-quantity item packet
  const myId = ctx.MP_LOCAL.getState().myId;
  ctx.MP_LOCAL.handleMessage({ type: 'gift_item', fromId: 'p_alex', fromName: 'Alex', toId: myId, itemId: 'agua', qty: 3 });
  assert.equal(ctx.S.inv.filter(x => x === 'agua').length, 3);

  // Receive host_summon -> teleports player next to Host freely
  ctx.MP_LOCAL.handleMessage({ type: 'host_summon', fromId: 'p_alex', fromName: 'Papá', toId: myId, x: 40, z: -20, floorId: null });
  assert.ok(Math.hypot(ctx.pl.x - 40, ctx.pl.z - (-20)) < 2.2);

  // Physical care is rejected when remote player is far away
  ctx.MP_LOCAL.applyRemoteSnapshot({ id: 'p_far', name: 'Camila', x: 80, z: 80, floorId: null });
  const farRes = ctx.MP_LOCAL.careForPlayer('p_far', 'bath');
  assert.match(farRes, /Acércate más/i);
  assert.equal(ctx.MP_LOCAL.isHoldingHand('p_far'), false);

  // Physical care + hold_hand works when near, and release_hand works anytime
  ctx.MP_LOCAL.applyRemoteSnapshot({ id: 'p_near', name: 'Camila', x: ctx.pl.x + 1, z: ctx.pl.z + 1, floorId: null });
  const holdRes = ctx.MP_LOCAL.careForPlayer('p_near', 'hold_hand');
  assert.match(holdRes, /Agarraste de la mano/i);
  assert.equal(ctx.MP_LOCAL.isHoldingHand('p_near'), true);

  const relRes = ctx.MP_LOCAL.careForPlayer('p_near', 'release_hand');
  assert.match(relRes, /Soltaste la mano/i);
  assert.equal(ctx.MP_LOCAL.isHoldingHand('p_near'), false);
});

test('trash bin bottle recycling pays realistic amount ($1-$2) and enforces cooldown', () => {
  const caribSrc = readFileSync(new URL('../js/34-caribbean-life.js', import.meta.url), 'utf8');
  const start = caribSrc.indexOf('function trashBinOpts(bin) {');
  const end = caribSrc.indexOf('// 4. Crianza y Jugadas de Peces Beta', start);
  const slice = caribSrc.slice(start, end);

  const ctx = createContext({
    S: { d: 1, t: 600, m: 10, e: 80, y: 80 },
    ensure: () => ({ trash: { complaints: 0, delayUntilDay: 1 } }),
    H: () => {},
    adv: (mins) => { ctx.S.t += mins; }
  });
  runInContext(slice, ctx);

  const bin = { id: 'bin_1', n: 'Zafacón Test', fill: 80, dist: 'barrio' };
  const ops = ctx.trashBinOpts(bin);
  const recycleBtn = ops.find(o => /Reciclar botellas/.test(o[0]));
  const res1 = recycleBtn[1]();
  assert.match(res1, /\+\$[12]\)/);
  assert.ok(ctx.S.m >= 11 && ctx.S.m <= 12, `Expected realistic pay $1-$2, got total $${ctx.S.m}`);

  // Immediate second attempt is blocked by cooldown
  const ops2 = ctx.trashBinOpts(bin);
  const res2 = ops2.find(o => /Reciclar botellas/.test(o[0]))[1]();
  assert.match(res2, /hace poco/i);
});
