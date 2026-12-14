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

test('nearPoint detects Ferris Wheel, Escuelita, Souvenir Shop, new attractions, and Beach shoreline', () => {
  const { pl, FAMILY_WORLD } = createHarness();
  pl.x = -98; pl.z = -162;
  assert.match(FAMILY_WORLD.nearPoint().n, /Rueda de la Fortuna/);

  pl.x = -54; pl.z = -172;
  assert.match(FAMILY_WORLD.nearPoint().n, /Parque Acuático/);

  pl.x = -76; pl.z = -124;
  assert.match(FAMILY_WORLD.nearPoint().n, /Tiendita de Recuerdos/);

  pl.x = -66; pl.z = -142;
  const schoolNp = FAMILY_WORLD.nearPoint();
  assert.match(schoolNp.n, /Escuelita/);
  assert.ok(schoolNp.o().some(([label]) => /Escuela Normal/.test(label)));

  pl.x = 92; pl.z = -76;
  assert.match(FAMILY_WORLD.nearPoint().n, /Costa Dorada/);
});

test('Expanded Isla Magica has 10 attractions, awards tickets & Explorer Medal, cools at water park, and redeems souvenirs', () => {
  const { S, homeLifeState, FAMILY_WORLD } = createHarness({ m: 200, e: 50, y: 35, env: { temp: 33 } });
  assert.equal(Object.keys(FAMILY_WORLD.ATTRACTIONS).length, 10);

  // Parque Acuático refreshes hygiene & cools temperature
  const wp = FAMILY_WORLD.rideAttraction('parque_acuatico');
  assert.equal(wp.ok, true);
  assert.equal(S.y, 100);
  assert.equal(S.env.temp, 25);

  // Visit 5 more distinct attractions to unlock Explorer Medal (6 total)
  const more = ['rueda_fortuna', 'carrusel', 'tren_magico', 'feria_premios', 'teatro_magia'];
  for (const id of more) {
    assert.equal(FAMILY_WORLD.rideAttraction(id).ok, true);
  }
  const fw = FAMILY_WORLD.ensure();
  assert.equal(fw.parkMedal, true);
  assert.ok(fw.parkTickets >= 20);

  // Redeem souvenir with tickets
  const prevTickets = fw.parkTickets;
  const red = FAMILY_WORLD.redeemSouvenir('globo_magico', true);
  assert.equal(red.ok, true);
  assert.equal(fw.parkTickets, prevTickets - 5);
  assert.ok(fw.ownedSouvenirs.includes('globo_magico'));
  assert.ok(homeLifeState.stars > 10);
});

test('Escuelita connects directly to the normal game school (Instituto Tecnico Cero) via travel, GPS, menu, and MP', () => {
  let eduOpened = false;
  let exitedFloor = false;
  const S = {
    d: 2,
    t: 600,
    m: 0,
    e: 80,
    y: 80,
    bank: 0,
    banks: { cero: 0, coop: 0 },
    met: {},
    phone: { route: '' },
    edu: { lvl: 0, basic: 0, prog: 0, courses: {}, enrollments: {}, certs: {}, theory: {}, workExp: {}, instRep: { instituto: 65 }, transcript: [], dropped: [], classmates: [], events: [], laborRep: 0 }
  };
  const pl = { x: -66, z: -142 };
  const sentEvents = [];
  const homeLifeState = { kidsMode: true, stars: 0 };

  const eduSource = readFileSync(new URL('../js/16-education.js', import.meta.url), 'utf8');
  const context = createContext({
    S,
    pl,
    upFloor: { id: 'cuarto_p2' },
    exitFloor: () => { exitedFloor = true; context.upFloor = null; },
    eduDlg: () => { eduOpened = true; },
    HOME_LIFE: {
      ensure: () => homeLifeState,
      isKidsMode: () => homeLifeState.kidsMode,
      speakKid: () => {}
    },
    MP_LOCAL: {
      sendFamilyEvent: (targetId, eventKind, payload) => {
        sentEvents.push({ targetId, eventKind, payload });
        return true;
      }
    },
    defaultEdu: () => ({ lvl: 0, basic: 0, prog: 0, courses: {}, enrollments: {}, certs: {}, theory: {}, workExp: {}, instRep: { instituto: 65 }, transcript: [], dropped: [], classmates: [], events: [], laborRep: 0 }),
    dayN: () => 'Martes',
    adv: () => {},
    addR: () => {},
    syncCashState: () => {},
    save: () => {},
    news: () => {},
    toast: () => {},
    anm: () => {},
    formatPCAmount: amt => `PC$${Math.round(amt * 100).toLocaleString('es-DO')}`
  });

  runInContext(`${eduSource}\nglobalThis.EDU = EDU;`, context);
  runInContext(fwSource, context);

  const { FAMILY_WORLD, EDU } = context;

  // GPS mode routes to academia
  const rGps = FAMILY_WORLD.goToNormalSchool('gps');
  assert.equal(rGps.ok, true);
  assert.equal(S.phone.route, 'academia');

  // Travel mode exits indoors, moves player to Instituto Tecnico Cero entrance, and syncs MP
  const rTravel = FAMILY_WORLD.goToNormalSchool('travel', 'p_hija');
  assert.equal(rTravel.ok, true);
  assert.equal(exitedFloor, true);
  assert.equal(pl.x, FAMILY_WORLD.NORMAL_SCHOOL.doorX);
  assert.equal(pl.z, FAMILY_WORLD.NORMAL_SCHOOL.doorZ);
  assert.equal(sentEvents[0].eventKind, 'go_normal_school');

  // Open menu mode opens normal school dialog
  const rMenu = FAMILY_WORLD.goToNormalSchool('open_menu');
  assert.equal(rMenu.ok, true);
  assert.equal(eduOpened, true);

  // Kids Mode gets free scholarship in normal school (acad_basica) and can attend class flexibly
  const chk = EDU.canEnrollAcad('acad_basica');
  assert.equal(chk.ok, true);
  assert.equal(chk.cost, 0);
  EDU.enrollAcad('acad_basica', 'diurno');
  const clsMsg = EDU.attendClass('acad_basica', false);
  assert.match(clsMsg, /Clase 1\/6/);
  assert.equal(homeLifeState.stars, 2);
});
