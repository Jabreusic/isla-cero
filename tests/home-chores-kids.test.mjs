import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/69-home-chores-kids.js', import.meta.url), 'utf8');

function createHarness(overrides = {}) {
  const S = {
    d: 3,
    t: 600,
    m: 10,
    debt: 200,
    fines: 50,
    wanted: 1,
    charges: ['test'],
    rent: 0,
    e: 80,
    h: 65,
    thirst: 70,
    home: { ownBarrio: 0, ownApto: 0, aptoRent: 0 },
    playerName: 'Sofía',
    ...overrides
  };

  const homeProps = {
    casa_barrio: { id: 'casa_barrio', n: 'Casa Familiar · Barrio Sur', role: 'none', keys: false, unlocked: false, cleanliness: 70 }
  };
  const mpSentCash = [];
  const mpChoreNotices = [];
  const toasts = [];
  let mpCount = 0;

  const context = createContext({
    S,
    HOME: {
      ensure: () => ({ props: homeProps }),
      activePropId: () => 'casa_barrio'
    },
    MP_LOCAL: {
      getState: () => ({ count: mpCount }),
      remoteHomeOwner: () => null,
      notifyChoreDone: (propId, choreId, choreName, reward) => {
        mpChoreNotices.push({ propId, choreId, choreName, reward });
      },
      sendCash: (targetId, amount, mode) => {
        mpSentCash.push({ targetId, amount, mode });
        return `💵 Enviaste $${amount} a ${targetId}`;
      }
    },
    syncCashState: () => {},
    save: () => {},
    toast: msg => toasts.push(msg),
    anm: () => {},
    pl: {},
    formatPCAmount: amt => `PC$${Math.round(amt * 100).toLocaleString('es-DO')}`
  });

  runInContext(source, context);
  return {
    S,
    HOME_LIFE: context.HOME_LIFE,
    homeProps,
    mpSentCash,
    mpChoreNotices,
    toasts,
    setMpCount(n) { mpCount = n; }
  };
}

test('washing dishes and taking out trash clean the house, grant stars, and regenerate on dailyTick', () => {
  const { S, HOME_LIFE, homeProps } = createHarness();
  const hs = HOME_LIFE.ensureHomeState('casa_barrio');
  assert.ok(hs.dirtyDishes > 0);
  assert.ok(hs.trashFill >= 15);

  const r1 = HOME_LIFE.doChore('casa_barrio', 'wash_dishes');
  assert.equal(r1.ok, true);
  assert.equal(hs.dirtyDishes, 0);
  assert.equal(homeProps.casa_barrio.cleanliness, 80);

  // Repeating wash_dishes while clean is blocked
  assert.equal(HOME_LIFE.doChore('casa_barrio', 'wash_dishes').ok, false);

  const r2 = HOME_LIFE.doChore('casa_barrio', 'take_out_trash');
  assert.equal(r2.ok, true);
  assert.equal(hs.trashFill, 0);
  assert.equal(HOME_LIFE.ensure().stars, 4);

  // Next day accumulates dishes and trash again
  S.d += 1;
  HOME_LIFE.dailyTick();
  assert.ok(hs.dirtyDishes >= 2);
  assert.ok(hs.trashFill >= 22);
  assert.equal(hs.bedMade, false);
});

test('Kids Mode removes debts/rent, pays local allowance for chores, and lets kids buy ice cream and toys', () => {
  const { S, HOME_LIFE, homeProps } = createHarness({ m: 0, debt: 200, fines: 50, wanted: 2 });

  const modeRes = HOME_LIFE.setKidsMode(true, { parentName: 'Papá' });
  assert.equal(modeRes.ok, true);
  assert.equal(HOME_LIFE.isKidsMode(), true);
  assert.equal(S.debt, 0);
  assert.equal(S.fines, 0);
  assert.equal(S.wanted, 0);
  assert.ok(S.rent > S.d);
  assert.equal(homeProps.casa_barrio.keys, true);

  // Configure 2x allowance and do chores solo -> earns cash directly
  HOME_LIFE.setAllowanceConfig(2, true);
  const c1 = HOME_LIFE.doChore('casa_barrio', 'take_out_trash'); // 10 * 2 = 20
  assert.equal(c1.ok, true);
  assert.equal(c1.paidNow, 20);
  assert.equal(S.m, 20);

  // Buy ice cream (-5) and a toy (-15)
  const ice = HOME_LIFE.doKidsActivity('buy_icecream');
  assert.equal(ice.ok, true);
  assert.equal(S.m, 15);
  assert.equal(S.h, 90);

  const toy = HOME_LIFE.buyToy('peluche_caribe');
  assert.equal(toy.ok, true);
  assert.equal(S.m, 0);
  assert.ok(HOME_LIFE.ensure().toysOwned.includes('peluche_caribe'));
});

test('multiplayer chore sync auto-pays allowance when enabled or queues pending reward for manual approval', () => {
  const { HOME_LIFE, mpSentCash, mpChoreNotices, setMpCount } = createHarness({ playerName: 'Papá' });
  setMpCount(1);

  // Auto-allowance ON -> pays immediately when daughter finishes chore
  HOME_LIFE.setAllowanceConfig(2, true);
  const autoRes = HOME_LIFE.onRemoteChoreDone({
    fromId: 'p_hija',
    fromName: 'Camila',
    propId: 'casa_barrio',
    choreId: 'wash_dishes',
    choreName: 'Fregar los trastes',
    reward: 16
  });
  assert.equal(autoRes.autoPaid, true);
  assert.equal(mpSentCash.length, 1);
  assert.equal(mpSentCash[0].targetId, 'p_hija');
  assert.equal(mpSentCash[0].amount, 16);

  // Auto-allowance OFF -> queues pending reward, then pays on click
  HOME_LIFE.setAllowanceConfig(2, false);
  const manualRes = HOME_LIFE.onRemoteChoreDone({
    fromId: 'p_hija',
    fromName: 'Camila',
    propId: 'casa_barrio',
    choreId: 'take_out_trash',
    choreName: 'Sacar el zafacón',
    reward: 20
  });
  assert.equal(manualRes.autoPaid, false);
  assert.equal(HOME_LIFE.ensure().pendingRewards.length, 1);

  const paid = HOME_LIFE.payPendingReward(manualRes.entry.id);
  assert.equal(paid.ok, true);
  assert.equal(HOME_LIFE.ensure().pendingRewards.length, 0);
  assert.equal(mpSentCash.length, 2);

  // Doing a chore while connected to MP notifies the room
  HOME_LIFE.ensureHomeState('casa_barrio').bedMade = false;
  HOME_LIFE.doChore('casa_barrio', 'make_bed');
  assert.equal(mpChoreNotices.length, 1);
  assert.equal(mpChoreNotices[0].choreId, 'make_bed');
});

test('Kids Mode shrinks spriteScale to 0.72, sets kid appearance, supports parent care, follow-parent, and visual quick actions', () => {
  const { S, HOME_LIFE } = createHarness({
    h: 20, thirst: 20, y: 15, e: 20, hp: 50, inj: 'raspon', ill: 'gripe',
    look: { hs: 'bald', bd: 'full', gender: 'male', cc: '#000' }
  });

  assert.equal(HOME_LIFE.spriteScale(), 1.0);
  HOME_LIFE.setKidsMode(true, { kidGender: 'female', parentName: 'Papá' });
  assert.equal(HOME_LIFE.spriteScale(), 0.72);
  assert.equal(S.look.gender, 'female');
  assert.equal(S.look.bd, 'none');
  assert.equal(S.look.hs, 'ponytail');

  // Parent care actions: feed, bath, sleep, heal, hug, follow_toggle
  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'feed' });
  assert.equal(S.h, 100);
  assert.equal(S.thirst, 100);

  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'bath' });
  assert.equal(S.y, 100);

  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'sleep' });
  assert.equal(S.e, 100);

  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'heal' });
  assert.equal(S.hp, 100);
  assert.equal(S.inj, '');
  assert.equal(S.ill, '');

  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'hold_hand' });
  assert.equal(HOME_LIFE.ensure().followParentId, 'p_papa');
  assert.equal(HOME_LIFE.ensure().handHeld, true);

  // While hand is held by dad, passive releaseFollow() stays held until dad releases hand
  assert.equal(HOME_LIFE.releaseFollow(), false);
  HOME_LIFE.onParentCare({ fromId: 'p_papa', fromName: 'Papá', action: 'release_hand' });
  assert.equal(HOME_LIFE.ensure().followParentId, '');
  assert.equal(HOME_LIFE.ensure().handHeld, false);

  // Host-assigned Kids Mode locks self-toggle for guest
  HOME_LIFE.setKidsMode(true, { fromHost: true, kidGender: 'female', parentName: 'Papá' });
  assert.equal(HOME_LIFE.canSelfToggleKidsMode(), false);
  const blockedToggle = HOME_LIFE.setKidsMode(false);
  assert.equal(blockedToggle.ok, false);
  assert.equal(HOME_LIFE.isKidsMode(), true);
  // Host can still disable it
  const hostOff = HOME_LIFE.setKidsMode(false, { fromHost: true });
  assert.equal(hostOff.ok, true);
  assert.equal(HOME_LIFE.isKidsMode(), false);
  // Re-enable for safety floor check
  HOME_LIFE.setKidsMode(true, { fromHost: true });

  // Safety floor in Kids Mode prevents distress
  S.h = 10;
  S.e = 10;
  HOME_LIFE.tick(0.1);
  assert.equal(S.h, 35);
  assert.equal(S.e, 35);

  // Host fun actions: confetti_party, give_treat, give_surprise, mini_race
  const beforeStars = HOME_LIFE.ensure().stars;
  assert.equal(HOME_LIFE.onHostFun({ fromName: 'Papá', kind: 'confetti_party' }).ok, true);
  assert.equal(HOME_LIFE.ensure().stars, beforeStars + 2);

  S.h = 50; S.thirst = 50;
  assert.equal(HOME_LIFE.onHostFun({ fromName: 'Papá', kind: 'give_treat' }).ok, true);
  assert.equal(S.h, 85);
  assert.equal(S.thirst, 80);

  assert.equal(HOME_LIFE.onHostFun({ fromName: 'Papá', kind: 'give_surprise' }).ok, true);
  assert.ok(HOME_LIFE.ensure().toysOwned.length >= 1);

  assert.equal(HOME_LIFE.onHostFun({ fromName: 'Papá', kind: 'mini_race', x: 42, z: -18 }).ok, true);
  assert.equal(S.task.k, 'guide');
  assert.equal(S.task.x, 42);
  assert.equal(S.task.z, -18);
});
