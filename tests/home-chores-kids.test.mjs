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
