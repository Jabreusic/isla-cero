import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const animaliaSource = readFileSync(new URL('../js/65-animalia.js', import.meta.url), 'utf8');

function makeAnimaliaContext() {
  const shouts = [];
  const toasts = [];
  const ailments = [];
  const npc1 = { n: 'Doña Rosa', px: 2, pz: 2, vis: 1, sh: '', sht: 0 };
  const npc2 = { n: 'Chino', px: 4, pz: 3, vis: 1, sh: '', sht: 0 };
  const ctx = createContext({
    S: {
      d: 1, t: 720, m: 100, hp: 100, y: 85, e: 80,
      inv: [], wardrobe: { dirty: 0 }, home: {}, hon: { g: 0 }
    },
    pl: { x: 0, z: 0, fx: 1, mv: 0 },
    upFloor: null,
    riding: null,
    RAIN: 0,
    tm: 10,
    NP: [npc1, npc2],
    AM: [],
    PD: [],
    TR: [],
    bldAt: () => null,
    distAt: () => 'barrio',
    shout: (who, text) => { shouts.push({ who: who === ctx.pl ? 'player' : who.n, text }); who.sh = text; },
    toast: (text) => { toasts.push(text); },
    anm: () => {},
    addMedicalAilment: (id, sev, src) => { ailments.push({ id, sev, src }); },
    save: () => {}
  });
  runInContext(animaliaSource, ctx);
  runInContext('ANIMALIA.init();', ctx);
  return { ctx, shouts, toasts, ailments, npc1, npc2 };
}

test('birds, roosters, cats, dogs, and goats actively move instead of staying static', () => {
  const { ctx } = makeAnimaliaContext();
  const animals = runInContext('ANIMALIA.getAnimals()', ctx);
  const targets = [
    animals.find(a => a.species === 'ave' && a.district === 'barrio'),
    animals.find(a => a.species === 'gallo'),
    animals.find(a => a.species === 'gato' && a.district === 'barrio'),
    animals.find(a => a.species === 'perro' && a.district === 'barrio'),
    animals.find(a => a.species === 'chivo')
  ];
  assert.ok(targets.every(Boolean), 'Expected ave, gallo, gato, perro, and chivo in barrio');

  const startPos = targets.map(a => ({ id: a.id, x: a.x, z: a.z }));
  for (let i = 0; i < 40; i++) {
    ctx.tm += 0.1;
    runInContext('ANIMALIA.tick(0.1)', ctx);
  }

  for (let i = 0; i < targets.length; i++) {
    const a = targets[i], s = startPos[i];
    const moved = Math.hypot(a.x - s.x, a.z - s.z);
    assert.ok(moved > 0.3, `Expected ${a.species} (${a.id}) to move, moved only ${moved.toFixed(3)}`);
  }
});

test('rooster peck, cat scratch, dog bite, and bird poop trigger injuries, hygiene loss, and NPC comments', () => {
  const { ctx, shouts, toasts, ailments, npc1 } = makeAnimaliaContext();
  const animals = runInContext('ANIMALIA.getAnimals()', ctx);
  const rooster = animals.find(a => a.species === 'gallo');
  const cat = animals.find(a => a.species === 'gato');
  const dog = animals.find(a => a.species === 'perro');
  const bird = animals.find(a => a.species === 'ave');

  // Rooster peck
  const hp0 = ctx.S.hp;
  ctx.ANIMALIA.triggerAnimalAttack(rooster, 'peck');
  assert.equal(ctx.S.hp, hp0 - 5);
  assert.ok(toasts.some(t => /picó/i.test(t)));
  assert.ok(shouts.some(s => s.who !== 'player'), 'Nearby NPC should comment on rooster peck');

  // Cat scratch
  const hp1 = ctx.S.hp;
  ctx.ANIMALIA.triggerAnimalAttack(cat, 'scratch');
  assert.equal(ctx.S.hp, hp1 - 6);
  assert.ok(toasts.some(t => /arañó/i.test(t)));
  assert.ok(ailments.some(a => a.id === 'rasguno'));

  // Dog bite
  const hp2 = ctx.S.hp;
  ctx.ANIMALIA.triggerAnimalAttack(dog, 'bite');
  assert.equal(ctx.S.hp, hp2 - 10);
  assert.ok(toasts.some(t => /mordió/i.test(t)));

  // Bird poop on player
  const hy0 = ctx.S.y;
  ctx.ANIMALIA.triggerBirdPoop(bird, null);
  assert.equal(ctx.S.y, hy0 - 14);
  assert.ok(ctx.S.wardrobe.dirty >= 18);
  assert.ok(toasts.some(t => /cagó encima/i.test(t)));

  // Bird poop on NPC
  shouts.length = 0;
  ctx.ANIMALIA.triggerBirdPoop(bird, npc1);
  assert.ok(shouts.some(s => s.who === 'Doña Rosa'));
  assert.ok(shouts.some(s => s.who === 'Chino'));
});

test('animals defecate on the street and player + NPCs react and comment when stepping in poop', () => {
  const { ctx, shouts, toasts, npc1 } = makeAnimaliaContext();
  const animals = runInContext('ANIMALIA.getAnimals()', ctx);
  const dog = animals.find(a => a.species === 'perro');
  dog.x = 0.2;
  dog.z = 0.2;

  const poop = ctx.ANIMALIA.spawnStreetPoop(dog);
  assert.ok(poop, 'Expected street poop to spawn');
  assert.equal(ctx.ANIMALIA.getPoops().length, 1);

  // Player steps in street poop
  const hyBefore = ctx.S.y;
  runInContext('ANIMALIA.tick(0.1)', ctx);
  assert.equal(poop.steppedPlayer, true);
  assert.equal(ctx.S.y, hyBefore - 12);
  assert.ok(ctx.S.wardrobe.dirty >= 20);
  assert.ok(toasts.some(t => /Pisaste caca/i.test(t)));
  assert.ok(shouts.some(s => s.who === 'player' && /caca/i.test(s.text)));
  assert.ok(shouts.some(s => s.who !== 'player'), 'Nearby NPC should comment when player steps in poop');

  // NPC steps in another street poop
  shouts.length = 0;
  dog.x = npc1.px;
  dog.z = npc1.pz;
  const poop2 = ctx.ANIMALIA.spawnStreetPoop(dog);
  runInContext('ANIMALIA.tick(0.1)', ctx);
  assert.ok(poop2.steppedNpcs.includes('Doña Rosa'));
  assert.ok(shouts.some(s => s.who === 'Doña Rosa' && /caca/i.test(s.text)));
  assert.ok(shouts.some(s => s.who === 'Chino'), 'Nearby NPC should comment when another NPC steps in poop');
});
