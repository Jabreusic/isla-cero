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
