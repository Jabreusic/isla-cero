import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const cheatSource = source.slice(
  source.indexOf('let phoneCheatTapCount='),
  source.indexOf('function show(')
);

test('six clock taps unlock cheats only within the same in-game hour', () => {
  const views = [];
  const context = createContext({
    S: { d: 1, t: 120 },
    window: {}, localStorage: {getItem:()=>null},
    cur: { phone: 0 },
    save: () => {},
    clearPolice: () => {}
  });
  context.show = (o, message) => { views.push({ o, message }); context.cur = o; };
  runInContext(cheatSource, context);

  for (let i = 0; i < 6; i++) runInContext('phoneCheatTap()', context);
  assert.equal(views.length, 0);

  runInContext('cur={phone:1}', context);
  for (let i = 0; i < 5; i++) runInContext('phoneCheatTap()', context);
  assert.equal(views.length, 0);

  runInContext('S.t=180; phoneCheatTap()', context);
  for (let i = 0; i < 4; i++) runInContext('phoneCheatTap()', context);
  assert.equal(views.length, 0);
  runInContext('phoneCheatTap()', context);
  assert.equal(views.length, 1);
  assert.equal(views[0].o.phoneCheatMenu, 1);
  assert.equal(views[0].o.o().length, 10);
});

test('only the clock, not other phone content, counts toward the cheat shortcut', () => {
  assert.match(source, /\$\('pclk'\)\.addEventListener\('click',phoneCheatTap\)/);
  assert.doesNotMatch(source, /\$\('dbody'\)\.addEventListener\('click',phoneCheatTap\)/);
});

test('phone cheats apply the five selected effects and persist them', () => {
  let saves = 0;
  const S = {
    m: 30, hp: 40, h: 10, thirst: 20, e: 30, y: 40,
    wanted: 2, fines: 500, charges: ['hurto'], jail: 1,
    phone: { bat: 12, data: 4 }
  };
  const context = createContext({
    S, cur: { phone: 1 },
    window: {}, localStorage: {getItem:()=>null},
    save: () => { saves++; },
    clearPolice: () => {
      S.wanted = 0;
      S.fines = 0;
      S.charges = [];
      S.jail = 0;
    }
  });
  context.show = o => { context.cur = o; };
  runInContext(cheatSource, context);
  runInContext('phoneCheatMenu()', context);
  const options = runInContext('cur.o()', context);

  options.slice(-5).forEach(([, apply]) => apply());
  assert.equal(S.m, 130);
  assert.equal(S.hp, 100);
  assert.deepEqual([S.h, S.thirst, S.e, S.y], [100, 100, 100, 100]);
  assert.deepEqual([S.wanted, S.fines, S.charges, S.jail], [0, 0, [], 0]);
  assert.deepEqual(S.phone, { bat: 100, data: 1000 });
  assert.equal(saves, 5);
});

test('test menu changes hour, spawns a parked vehicle, and toggles debug controls', () => {
  const saved = new Map();
  const vehicles = [];
  let saves = 0;
  const context = createContext({
    S: {d: 2, t: 720}, cur: {phone: 1}, TR: vehicles, pl: {x: 4, z: 8},
    window: {}, Date, save: () => {saves++;},
    localStorage: {
      getItem: key => saved.get(key) || null,
      setItem: (key, value) => saved.set(key, value)
    }
  });
  context.show = o => {context.cur = o;};
  runInContext(cheatSource, context);
  runInContext('phoneCheatMenu()', context);
  let options = runInContext('cur.o()', context);
  options[0][1]();
  runInContext('cur.o()[0][1]()', context);
  assert.equal(context.S.t, 0);
  assert.equal(context.S.d, 2);
  runInContext('phoneCheatMenu()', context);
  options = runInContext('cur.o()', context);
  options[1][1]();
  runInContext('cur.o()[0][1]()', context);
  assert.equal(vehicles.length, 1);
  assert.equal(vehicles[0].st, 'parked');
  assert.equal(vehicles[0].locked, false);
  runInContext('phoneCheatMenu()', context);
  runInContext('cur.o()[2][1]()', context);
  assert.equal(JSON.parse(saved.get('islacero_3d_debug_ui')).cameraControls, true);
  assert.equal(saves, 1);
});
