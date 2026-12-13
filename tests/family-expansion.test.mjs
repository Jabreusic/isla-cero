import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const fwSource = readFileSync(new URL('../js/70-family-expansion.js', import.meta.url), 'utf8');

function createHarness(overrides = {}) {
  const S = {
    d: 4,
    m: 500,
    bank: 0,
    banks: { cero: 0, coop: 0 },
    e: 60,
    h: 50,
    thirst: 50,
    y: 40,
    env: { temp: 31 },
    look: { cc: '#3a86ff', ot: 'hoodie' },
    ...overrides
  };
  const pl = { x: -98, z: -162 };
  const homeLifeState = { kidsMode: false, stars: 0 };
  const placedItems = [];
  const sentEvents = [];

  const context = createContext({
    S,
    pl,
    upFloor: null,
    HOME_LIFE: {
      ensure: () => homeLifeState,
      isKidsMode: () => homeLifeState.kidsMode,
      speakKid: () => {}
    },
    HOME: {
      activePropId: () => 'casa_barrio',
      autoPlaceItem: (propId, itemId) => {
        placedItems.push({ propId, itemId });
        return { ok: true };
      }
    },
    MP_LOCAL: {
      sendFamilyEvent: (targetId, eventKind, payload) => {
        sentEvents.push({ targetId, eventKind, payload });
        return true;
      }
    },
    syncCashState: () => {},
    save: () => {},
    news: () => {},
    toast: () => {},
    anm: () => {},
    formatPCAmount: amt => `PC$${Math.round(amt * 100).toLocaleString('es-DO')}`
  });

  runInContext(fwSource, context);
  return { S, pl, homeLifeState, placedItems, sentEvents, FAMILY_WORLD: context.FAMILY_WORLD };
}

test('Isla Magica rides are paid for adults, free in Kids Mode, and grant stars/energy', () => {
  const { S, homeLifeState, FAMILY_WORLD } = createHarness({ m: 20, e: 60 });

  const rAdult = FAMILY_WORLD.rideAttraction('rueda_fortuna');
  assert.equal(rAdult.ok, true);
  assert.equal(S.m, 15);
  assert.equal(S.e, 80);
  assert.equal(homeLifeState.stars, 2);

  homeLifeState.kidsMode = true;
  const rKid = FAMILY_WORLD.rideAttraction('montana_rusa');
  assert.equal(rKid.ok, true);
  assert.equal(S.m, 15); // free in Kids Mode
  assert.equal(homeLifeState.stars, 5);
});

test('Escuelita Infantil enrolls kids, tracks classes, awards diploma at 5 classes, and supports remote MP enroll', () => {
  const { S, sentEvents, FAMILY_WORLD } = createHarness({ m: 100 });

  assert.equal(FAMILY_WORLD.enrollInSchool('p_hija').ok, true);
  assert.equal(sentEvents.length, 1);
  assert.equal(sentEvents[0].eventKind, 'school_enroll');

  assert.equal(FAMILY_WORLD.enrollInSchool().ok, true);
  for (let i = 0; i < 5; i++) {
    const r = FAMILY_WORLD.attendSchoolActivity(['colores', 'letras', 'musica', 'cuentos'][i % 4]);
    assert.equal(r.ok, true);
  }
  assert.equal(FAMILY_WORLD.ensure().schoolDiploma, true);
});

test('Beach activities bathe player to 100% hygiene, cool temperature, build sandcastles, and sync in MP', () => {
  const { S, sentEvents, FAMILY_WORLD } = createHarness({ y: 40, e: 50, env: { temp: 32 } });

  const r1 = FAMILY_WORLD.beachActivity('swim_sea', 'p_hija');
  assert.equal(r1.ok, true);
  assert.equal(S.y, 100);
  assert.equal(S.env.temp, 26);
  assert.equal(FAMILY_WORLD.ensure().beachSwimsTotal, 1);
  assert.equal(sentEvents[0].eventKind, 'beach_play');

  const r2 = FAMILY_WORLD.beachActivity('sand_castle');
  assert.equal(r2.ok, true);
  assert.equal(FAMILY_WORLD.ensure().sandCastles, 1);
});

test('Kid outfits can be bought/worn locally or gifted via MP, and kids room installs 6 themed items', () => {
  const { S, placedItems, sentEvents, FAMILY_WORLD } = createHarness({ m: 300 });

  // Gift outfit to daughter over MP
  assert.equal(FAMILY_WORLD.buyKidOutfit('vestido_princesa', 'p_hija').ok, true);
  assert.equal(sentEvents[0].eventKind, 'gift_outfit');
  assert.equal(sentEvents[0].payload.outfitId, 'vestido_princesa');

  // Receive gifted outfit on daughter's side
  assert.equal(FAMILY_WORLD.onRemoteFamilyEvent({ fromName: 'Papá', eventKind: 'gift_outfit', outfitId: 'vestido_princesa' }).ok, true);
  assert.equal(S.look.cc, '#f472b6');
  assert.equal(S.look.ot, 'dress');

  // Decorate kids room
  const roomRes = FAMILY_WORLD.decorateKidsRoom('casa_barrio', 'Sofía');
  assert.equal(roomRes.ok, true);
  assert.equal(placedItems.length, 6);
  assert.equal(FAMILY_WORLD.ensure().kidsRoom.kidName, 'Sofía');
});

test('nearPoint detects Ferris Wheel, Escuelita, and Beach shoreline', () => {
  const { pl, FAMILY_WORLD } = createHarness();
  pl.x = -98; pl.z = -162;
  assert.match(FAMILY_WORLD.nearPoint().n, /Rueda de la Fortuna/);

  pl.x = -66; pl.z = -142;
  assert.match(FAMILY_WORLD.nearPoint().n, /Escuelita/);

  pl.x = 92; pl.z = -76;
  assert.match(FAMILY_WORLD.nearPoint().n, /Costa Dorada/);
});
