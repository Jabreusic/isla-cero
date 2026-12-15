import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const animaliaSource = readFileSync(new URL('../js/65-animalia.js', import.meta.url), 'utf8');
const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const stateSource = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');

function setup(extra = {}) {
  const S = {
    d: 3,
    t: 720,
    m: 200,
    e: 60,
    hp: 90,
    rent: 7,
    home: { ownBarrio: 0, ownApto: 0, aptoRent: 0 },
    hon: { g: 5, c: 0, m: 0, k: 0, p: 0 },
    inv: ['comida_mascota', 'comida_mascota', 'golosina_mascota', 'botella_agua', 'juguete_mascota', 'champu_mascota', 'botiquin_vet', 'collar_mascota'],
    ...(extra.S || {})
  };
  const pl = { x: -7.0, z: 4.5, fx: 1, mv: 0, ...(extra.pl || {}) };
  const messages = [];
  const newsLog = [];
  const ctx = createContext({
    S,
    pl,
    tm: 10,
    RAIN: 0,
    upFloor: null,
    riding: null,
    TR: [],
    ITEMS: {
      comida_mascota: { n: 'Comida para mascota', c: 6 },
      golosina_mascota: { n: 'Premio / Galleta animal', c: 4 },
      botella_agua: { n: 'Botella de agua potable', c: 2 }
    },
    DINFO: {
      barrio: { n: 'Barrio Sur' },
      ciudad: { n: 'Distrito Central' },
      puerto: { n: 'Zona Industrial' },
      playa: { n: 'Costa Dorada' }
    },
    Math,
    Date,
    save: () => {},
    toast: () => {},
    news: t => newsLog.push(t),
    msg: (f, t) => messages.push({ f, t }),
    H: (k, v) => { S.hon[k] = (S.hon[k] || 0) + v; },
    p: v => v,
    esc: s => String(s),
    distAt: (x, z) => (x < 38 ? (z < -38 ? 'ciudad' : 'barrio') : (z < -38 ? 'playa' : 'puerto')),
    buildingOccludesSegment: () => false,
    hasWater: () => true,
    ...extra.globals
  });
  runInContext(`${animaliaSource}\nglobalThis.SYS = ANIMALIA;`, ctx);
  ctx.SYS.init();
  return { S, pl, sys: ctx.SYS, ctx, messages, newsLog };
}

test('seeds diverse species, strays, NPC pets, wildlife, and shelter animals', () => {
  const { sys } = setup();
  const all = sys.getAnimals();
  assert.ok(all.length >= 14, 'should seed a rich population of world animals');

  const species = new Set(all.map(a => a.species));
  for (const sp of ['perro', 'gato', 'ave', 'iguana', 'gallo', 'cangrejo']) {
    assert.ok(species.has(sp), `missing species ${sp}`);
  }

  const statuses = new Set(all.map(a => a.status));
  for (const st of ['callejero', 'mascota_npc', 'silvestre']) {
    assert.ok(statuses.has(st), `missing status ${st}`);
  }

  assert.ok(sys.ensure().shelter.length >= 2, 'shelter should have adoptable animals');
});

test('stray bonding, care, curing ailments, and street adoption work end-to-end', () => {
  const { S, sys } = setup();
  const sato = sys.getById('an_sato_barrio');
  assert.ok(sato);
  assert.equal(sato.status, 'callejero');

  // Cannot adopt before trust >= 60 (healthy stray)
  const early = sys.adoptStray(sato, 'Canela');
  assert.equal(early.ok, false);

  // Feed, treat, water, and pet to build trust >= 60
  assert.equal(sys.feedAnimal(sato, 'comida_mascota').ok, true);
  assert.equal(sys.feedAnimal(sato, 'golosina_mascota').ok, true);
  assert.equal(sys.waterAnimal(sato).ok, true);
  assert.equal(sys.petAnimal(sato).ok, true);
  assert.ok(sato.trust >= 60, `expected trust >= 60, got ${sato.trust}`);

  // Adopt succeeds and upgrades to mascota_jugador
  const adopted = sys.adoptStray(sato, 'Canela');
  assert.equal(adopted.ok, true);
  assert.equal(sato.status, 'mascota_jugador');
  assert.equal(sato.name, 'Canela');
  assert.equal(sato.mode, 'seguir');
  assert.equal(sys.getPlayerPets().length, 1);
  assert.ok(sys.homeGuardBonus() > 0, 'adopted dog should provide home guard bonus');

  // Injured stray can be cured with vet kit or bathed for fleas
  const catPlaza = sys.getById('an_gato_centro');
  assert.equal(catPlaza.ailment, 'pulgas');
  assert.equal(sys.washAnimal(catPlaza).ok, true);
  assert.equal(catPlaza.ailment, null);

  const puppy = sys.getById('an_cachorro_botica');
  assert.equal(puppy.ailment, 'herida_leve');
  assert.equal(sys.healAnimal(puppy, false).ok, true);
  assert.equal(puppy.ailment, null);
  assert.equal(puppy.dewormed, true);
  assert.ok(S.hon.g > 5, 'caring for strays improves neighborhood reputation');
});

test('shelter adoption, pet modes, supplies, home gear, and dailyTick lifecycle', () => {
  const { S, sys } = setup({ S: { hon: { g: 25 } } });
  const shelterCat = sys.ensure().shelter.find(s => s.species === 'gato');
  assert.ok(shelterCat);

  const moneyBefore = S.m;
  const res = sys.adoptFromShelter(shelterCat.id, 'Milo');
  assert.equal(res.ok, true);
  assert.ok(S.m < moneyBefore, 'shelter fee should be charged');
  assert.equal(sys.homePestBonus(), true, 'adopted cat enables home pest control');

  const pet = res.pet;
  assert.equal(sys.renamePet(pet, 'Nube').ok, true);
  assert.equal(pet.name, 'Nube');

  // Install home bed and bowl
  assert.equal(sys.buySupply('cama_mascota').ok, true);
  assert.equal(sys.buySupply('plato_mascota').ok, true);
  assert.equal(sys.setPetMode(pet, 'en_casa').ok, true);
  assert.equal(pet.inFloor, 'cuarto_p2');

  // Simulate dailyTick: auto-feeds from bowl
  pet.hunger = 50;
  pet.thirst = 50;
  const foodBefore = sys.ensure().homeGear.bowlFood;
  sys.dailyTick();
  assert.equal(sys.ensure().homeGear.bowlFood, foodBefore - 1);
  assert.ok(pet.hunger >= 80, 'home bowl should auto-feed pet during dailyTick');

  // Rehome responsibly
  assert.equal(sys.rehomePet(pet).ok, true);
  assert.equal(pet.status, 'mascota_npc');
  assert.equal(sys.getPlayerPets().length, 0);
});

test('autonomous behaviors: follow player, flee loud noise, and bird flight', () => {
  const { pl, sys } = setup();
  const sato = sys.getById('an_sato_barrio');
  sato.trust = 80;
  assert.equal(sys.adoptStray(sato, 'Toby').ok, true);

  // Move player away and tick -> pet follows closer
  pl.x = 2.0;
  pl.z = 4.5;
  const startDist = Math.hypot(sato.x - pl.x, sato.z - pl.z);
  for (let i = 0; i < 8; i++) sys.tick(0.5);
  const endDist = Math.hypot(sato.x - pl.x, sato.z - pl.z);
  assert.ok(endDist < startDist, 'following pet should move toward player');

  // Loud noise makes birds take flight and guard dogs alert
  const pigeon = sys.getById('an_paloma_2');
  sys.onLoudNoise(pigeon.x, pigeon.z, 10);
  assert.equal(pigeon.state, 'flee');
  assert.ok(pigeon.yOff > 0, 'pigeon should lift off when startled');

  sys.onLoudNoise(sato.x, sato.z, 10);
  assert.equal(sato.state, 'guard');
});

test('world integration: nearAnimal, drawWorldExtras, index.html and ITEMS', () => {
  const { pl, sys } = setup();
  const sato = sys.getById('an_sato_barrio');
  pl.x = sato.x + 0.5;
  pl.z = sato.z;

  const near = sys.nearAnimal();
  assert.ok(near, 'nearAnimal should detect nearby animal');
  assert.equal(near._animalia.id, sato.id);
  assert.ok(near.o().length >= 4, 'animal interaction menu should expose care and adoption options');

  const drawList = [];
  sys.drawWorldExtras(drawList, () => [100, 100, 20], () => true, () => false);
  assert.ok(drawList.length >= 14, 'drawWorldExtras should enqueue outdoor animals');

  assert.match(indexHtml, /js\/65-animalia\.js/);
  for (const itemId of ['comida_mascota', 'golosina_mascota', 'juguete_mascota', 'champu_mascota', 'botiquin_vet', 'collar_mascota']) {
    assert.ok(stateSource.includes(`${itemId}:`), `01-state.js ITEMS should include ${itemId}`);
  }
});

test('drawAnimal can omit its ground shadow for a Three.js billboard', () => {
  const ellipses = [];
  const canvasContext = {
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {},
    bezierCurveTo() {}, arc() {}, fill() {}, stroke() {}, fillRect() {}, strokeRect() {},
    ellipse(...args) { ellipses.push(args); }
  };
  const { sys } = setup({ globals: { ctx: canvasContext } });
  const dog = sys.getById('an_sato_barrio');
  const isGroundShadow = ([x, y, rx, ry]) => x === 0 && y === 0 &&
    Math.abs(rx - 4.8) < 0.001 && Math.abs(ry - 1.4) < 0.001;

  sys.drawAnimal(dog, 64, 145, 10, { drawShadow: false, drawLabels: false });
  assert.equal(ellipses.some(isGroundShadow), false);
  sys.drawAnimal(dog, 64, 145, 10);
  assert.equal(ellipses.some(isGroundShadow), true);
});
