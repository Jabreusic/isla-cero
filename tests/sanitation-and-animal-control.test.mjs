import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const read = name => readFileSync(new URL(`../js/${name}`, import.meta.url), 'utf8');

function createHarness() {
  const S = {
    d: 3, t: 600, m: 200, hp: 100, h: 80, e: 80, y: 80, thirst: 80,
    inv: [], home: { ownBarrio: 1 }, st: {}, hon: { c: 0, m: 0, g: 0 },
    wardrobe: { dirty: 0 },
    bizEco: {
      inited: 1,
      businesses: {
        biz_rosa: {
          id: 'biz_rosa', bId: 'rosa', name: 'Colmado de Rosa', type: 'colmado', dist: 'barrio',
          owner: 'Doña Rosa', status: 'open', cash: 400, rep: 70, cleanliness: 85,
          equipment: { estacion_limpieza: { durability: 100 } }, expansions: [], employees: [],
          _servedToday: 12
        },
        biz_player: {
          id: 'biz_player', bId: 'mybiz', name: 'Mi Colmado', type: 'colmado', dist: 'barrio',
          owner: 'Jugador', status: 'open', cash: 400, rep: 65, cleanliness: 24,
          equipment: {}, expansions: [], employees: [],
          _servedToday: 9
        }
      }
    }
  };
  const B = [
    { x: -13, z: -10, w: 7, d: 5, n: 'Colmado de Rosa', int: { id: 'rosa', st: [] } },
    { x: 10, z: -10, w: 7, d: 5, n: 'Mi Colmado', int: { id: 'mybiz', st: [] } }
  ];
  const shouts = [];
  const toasts = [];
  const messages = [];
  const newsLog = [];
  const ctx = createContext({
    S, B, ST: [], NP: [{ n: 'Doña Rosa', x: -13, z: -10, vis: 1 }], AM: [], PD: [], TR: [],
    pl: { x: -13, z: -9.5, fx: 1, fm: 'f' },
    tm: 100,
    DINFO: { barrio: { n: 'Barrio Sur' } },
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    distAt: () => 'barrio',
    pp: n => [n.x, n.z],
    shout: (who, txt) => shouts.push({ who: who && who.n || 'player', txt }),
    toast: txt => toasts.push(txt),
    msg: (title, txt) => messages.push({ title, txt }),
    news: txt => newsLog.push(txt),
    H: () => {},
    adv: () => {},
    anm: () => {},
    save: () => {},
    p: v => v,
    esc: s => String(s ?? ''),
    Math, Date, JSON, Array, Object, String, Number, Boolean, Set, Map,
    console
  });
  runInContext(read('18-business-ecosystem.js') + '\nglobalThis.BIZ_ECO = BIZ_ECO;', ctx);
  runInContext(read('65-animalia.js') + '\nglobalThis.ANIMALIA = ANIMALIA;', ctx);
  return { S, B, ctx, shouts, toasts, messages, newsLog, ANIMALIA: ctx.ANIMALIA, BIZ_ECO: ctx.BIZ_ECO };
}

test('indoor animal poop lowers business cleanliness, can be cleaned by player for a tip, and staff auto-clean it', () => {
  const { S, ctx, ANIMALIA } = createHarness();
  ANIMALIA.init();
  const dog = ANIMALIA.getAnimals().find(a => a.species === 'perro');
  assert.ok(dog);
  dog.x = -13; dog.z = -10; dog.fx = 1; dog.inFloor = null;

  const beforeClean = S.bizEco.businesses.biz_rosa.cleanliness;
  const poop = ANIMALIA.spawnStreetPoop(dog);
  assert.equal(poop.bId, 'rosa');
  assert.ok(S.bizEco.businesses.biz_rosa.cleanliness < beforeClean);

  // Player nearPoop interaction
  ctx.pl.x = poop.x + 0.5; ctx.pl.z = poop.z;
  const inter = ANIMALIA.nearPoop();
  assert.ok(inter && /Caca/.test(inter.n));
  const cleanRes = ANIMALIA.cleanPoop(poop.id, 'player');
  assert.equal(cleanRes.ok, true);
  assert.equal(cleanRes.tip, 3);
  assert.equal(ANIMALIA.getPoops().length, 0);

  // Second indoor poop is auto-cleaned by shop staff after >12s
  const poop2 = ANIMALIA.spawnStreetPoop(dog);
  poop2.createdAt = 80;
  ctx.tm = 100;
  ANIMALIA.tick(0.05);
  assert.equal(ANIMALIA.getPoops().some(p => p.id === poop2.id), false);
});

test('Aseo Urbano sweeps street poops without touching indoor poops', () => {
  const { ANIMALIA } = createHarness();
  ANIMALIA.init();
  const dog = ANIMALIA.getAnimals().find(a => a.species === 'perro');
  // Street poop
  dog.x = 0; dog.z = 5; dog.fx = 1; dog.inFloor = null;
  const streetPoop = ANIMALIA.spawnStreetPoop(dog);
  assert.equal(streetPoop.bId, '');
  // Indoor poop nearby
  dog.x = -13; dog.z = -10;
  const indoorPoop = ANIMALIA.spawnStreetPoop(dog);
  assert.equal(indoorPoop.bId, 'rosa');

  const swept = ANIMALIA.sweepStreetPoopsNear(0, 5, 8.5, 'Obrero Samuel');
  assert.equal(swept, 1);
  assert.equal(ANIMALIA.getPoops().some(p => p.id === streetPoop.id), false);
  assert.equal(ANIMALIA.getPoops().some(p => p.id === indoorPoop.id), true);
});

test('citizens shoo strays out of buildings and Control Animal resolves repeated chaos', () => {
  const { ANIMALIA, newsLog } = createHarness();
  ANIMALIA.init();
  const stray = ANIMALIA.getAnimals().find(a => a.status === 'callejero');
  assert.ok(stray);
  stray.district = 'barrio';
  stray.temperament = 'arisco';
  stray.x = -13; stray.z = -10; stray.inFloor = null;

  const shoo = ANIMALIA.shooAnimal(stray, { n: 'Doña Rosa', x: -13, z: -10.5 });
  assert.equal(shoo.ok, true);
  assert.equal(shoo.exitedBuilding, true);
  assert.equal(stray.state, 'flee');

  // Two attacks trigger municipal Control Animal relocation to shelter
  ANIMALIA.triggerAnimalAttack(stray, 'bite');
  ANIMALIA.triggerAnimalAttack(stray, 'bite');
  assert.ok(newsLog.some(l => /Control Animal/.test(l)));
  assert.equal(ANIMALIA.getById(stray.id), null);
});

test('business daily hygiene decays, fines critical unsanitary player shops, and limpeza staff restores it', () => {
  const { S, BIZ_ECO, messages } = createHarness();
  const playerBiz = S.bizEco.businesses.biz_player;
  const resBad = BIZ_ECO.applyDailyHygiene(playerBiz);
  assert.equal(resBad.fine, 35);
  assert.ok(messages.some(m => m.title === 'Salud Pública'));

  // Hiring a limpeza employee + installing cleaning station recovers hygiene
  playerBiz.employees.push({ name: 'Sofía Limpieza', role: 'limpieza', absentToday: false });
  playerBiz.equipment.estacion_limpieza = { durability: 100 };
  const before = playerBiz.cleanliness;
  const resGood = BIZ_ECO.applyDailyHygiene(playerBiz);
  assert.ok(resGood.cleanliness > before);
});
