import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const setup = readFileSync(new URL('tests/districts-integration.test.mjs', root), 'utf8');
const createWorld = new Function('readFileSync', 'vm', 'root',
  setup.slice(setup.indexOf('function createFullWorldContext()'), setup.indexOf("test('el sistema procedural")) +
  ';return createFullWorldContext;')(readFileSync, vm, root);
const {ctx} = createWorld();
vm.runInContext(readFileSync(new URL('js/78a-cruces-catalog.js', root), 'utf8'), ctx);
vm.runInContext(readFileSync(new URL('js/78-dominican-street-life.js', root), 'utf8'), ctx);
vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js', root), 'utf8'), ctx);

test('ITEMS includes Cerveza Gobernador and Ron Grabul with alcohol vice stats', () => {
  const items = vm.runInContext(`({
    gob: ITEMS.cerveza_gobernador,
    trago: ITEMS.trago_grabul,
    ron: ITEMS.ron_grabul
  })`, ctx);
  assert.ok(items.gob && items.gob.vice === 'alc' && items.gob.drunk > 0);
  assert.ok(items.trago && items.trago.vice === 'alc' && items.trago.drunk > 0);
  assert.ok(items.ron && items.ron.vice === 'alc' && items.ron.drunk >= 40);
});

test('CERO_ENCOUNTER_DIRECTOR and DOMINICAN_LIFE provide 64 unique Cruces de Cero across districts, drinking coros, and 3D street bottles', () => {
  const res = vm.runInContext(`(() => {
    S.t = 660; // 11:00 AM
    const catalog = CERO_ENCOUNTER_DIRECTOR.getCatalog();
    const ids = new Set(catalog.map(s => s.id));
    const dists = new Set(catalog.map(s => s.dist));
    DOMINICAN_LIFE.syncWorldActors();
    const corosInPd = PD.filter(p => p && p._coroId).length;
    const crucesInPd = PD.filter(p => p && p._cruceId).length;
    const bottles = DOMINICAN_LIFE.getBottles();
    const frameBottles = window.ISLA_PILOT_SOURCE.frame().bottles;
    const first = bottles[0];
    pl.x = first.x; pl.z = first.z;
    const cashBefore = S.m;
    const collected = DOMINICAN_LIFE.collectBottleNear(2.5);
    return {
      totalEncounters: catalog.length,
      uniqueIds: ids.size,
      districtsCovered: dists.size,
      corosInPd,
      crucesInPd,
      bottlesBefore: bottles.length + 1,
      frameBottlesCount: frameBottles.length,
      collectedOk: !!collected?.ok,
      cashGain: S.m - cashBefore
    };
  })()`, ctx);
  assert.equal(res.totalEncounters, 64, `expected 64 encounters, got ${res.totalEncounters}`);
  assert.equal(res.uniqueIds, 64);
  assert.ok(res.districtsCovered >= 10, `expected >= 10 districts covered, got ${res.districtsCovered}`);
  assert.ok(res.corosInPd >= 8);
  assert.ok(res.crucesInPd >= 1, `expected contextual cruces spawned, got ${res.crucesInPd}`);
  assert.ok(res.bottlesBefore >= 24);
  assert.equal(res.collectedOk, true);
  assert.equal(res.cashGain, 2);
});

test('drinking in a coro increases alcohol, drops a street bottle, and triggers drunk reactions at high drunk level', () => {
  const res = vm.runInContext(`(() => {
    S.m = 100;
    S.vices = { drunk: 50, nic: 0, alc: 10, craving: 0 };
    const coroNpc = PD.find(p => p && p._coroId);
    const beforeBottles = DOMINICAN_LIFE.getBottles().length;
    const drinkOpt = coroNpc.o()[1]; // Ron Grabul
    const msg = drinkOpt[1]();
    const shouts = [];
    const prevShout = shout;
    shout = (actor, text) => shouts.push(text);
    try {
      DOMINICAN_LIFE.tick(20);
    } finally {
      shout = prevShout;
    }
    return {
      msg,
      drunk: S.vices.drunk,
      alc: S.vices.alc,
      bottlesAdded: DOMINICAN_LIFE.getBottles().length - beforeBottles,
      shouts
    };
  })()`, ctx);
  assert.match(res.msg, /Ron Grabul/i);
  assert.ok(res.drunk >= 80);
  assert.ok(res.alc >= 20);
  assert.equal(res.bottlesAdded, 1);
  assert.ok(res.shouts.length >= 1);
});

test('DOMINICAN_LIFE includes iconic RD street scenes (pole climber, kites, platanera, broken concho, beta fight, beach coro, domino, carwash) with 3D exposure and interactive menus', () => {
  const res = vm.runInContext(`(() => {
    S.m = 250;
    DOMINICAN_LIFE.syncWorldActors();
    const scenes = DOMINICAN_LIFE.getRdScenes();
    const frameScenes = window.ISLA_PILOT_SOURCE.frame().rdScenes;
    const kinds = Array.from(new Set(scenes.map(s => s.kind)));
    const sceneNpcs = PD.filter(p => p && p._rdSceneId);
    const poleNpc = sceneNpcs.find(p => p._rdSceneKind === 'pole_climber');
    const plataneraNpc = sceneNpcs.find(p => p._rdSceneKind === 'platanera');
    const betaNpc = sceneNpcs.find(p => p._rdSceneKind === 'beta_fight');
    const conchoNpc = sceneNpcs.find(p => p._rdSceneKind === 'broken_concho');
    const plataneraMsg = plataneraNpc && plataneraNpc.o()[0][1]();
    const betaMsg = betaNpc && betaNpc.o()[0][1]();
    const conchoMsg = conchoNpc && conchoNpc.o()[0][1]();
    return {
      sceneCount: scenes.length,
      frameSceneCount: frameScenes.length,
      kinds,
      sceneNpcCount: sceneNpcs.length,
      poleYOff: poleNpc ? poleNpc.yOff : 0,
      plataneraMsg,
      betaMsg,
      conchoMsg
    };
  })()`, ctx);
  assert.ok(res.sceneCount >= 12, `expected >= 12 RD scenes, got ${res.sceneCount}`);
  assert.equal(res.frameSceneCount, res.sceneCount);
  for (const expected of ['pole_climber', 'kites', 'platanera', 'broken_concho', 'beta_fight', 'beach_coro', 'domino', 'carwash']) {
    assert.ok(res.kinds.includes(expected), `missing RD scene kind: ${expected}`);
  }
  assert.ok(res.sceneNpcCount >= res.sceneCount);
  assert.ok(res.poleYOff >= 4, `expected pole climber yOff >= 4, got ${res.poleYOff}`);
  assert.match(res.plataneraMsg, /plátano|víveres|yuca/i);
  assert.match(res.betaMsg, /beta/i);
  assert.match(res.conchoMsg, /concho|bujía|correa|prendió|propina/i);
});

test('platanera stays clear of Taller de Chino and circulates on road, and repaired concho drives away', () => {
  const res = vm.runInContext(`(() => {
    const plat = DOMINICAN_LIFE.getRdScenes().find(s => s.id === 'platanera_1');
    const concho = DOMINICAN_LIFE.getRdScenes().find(s => s.id === 'concho_danao_1');
    const taller = B.find(b => /Taller de Chino/i.test(b.n || ''));
    const overlapsTaller = taller
      ? Math.abs(plat.x - taller.x) < (taller.w / 2 + 1.5) && Math.abs(plat.z - taller.z) < (taller.d / 2 + 1.5)
      : false;
    // Alejar jugador y limpiar stopUntil previo para que la platanera y el concho reparado aceleren y circulen
    plat.stopUntil = 0;
    pl.x = -100; pl.z = -100;
    const platX0 = plat.x;
    const conchoZ0 = concho.z;
    const repairedFlag = !!concho.repaired;
    for (let i = 0; i < 8; i++) DOMINICAN_LIFE.tick(0.1);
    const platX1 = plat.x;
    const conchoZ1 = concho.z;
    // Pasar cerca sin interactuar NO debe frenar la platanera
    pl.x = plat.x; pl.z = plat.z + 3.5;
    const platPass0 = plat.x;
    for (let i = 0; i < 4; i++) DOMINICAN_LIFE.tick(0.1);
    const platPass1 = plat.x;
    // Al interactuar (abrir menú), sí frena y se detiene para despachar
    const platNpc = PD.find(p => p && p._rdSceneId === 'platanera_1');
    platNpc.o();
    for (let i = 0; i < 10; i++) DOMINICAN_LIFE.tick(0.1);
    const platBeforePause = plat.x;
    DOMINICAN_LIFE.tick(0.1);
    const platAfterPause = plat.x;
    plat.stopUntil = 0;
    return {
      overlapsTaller,
      platMoved: Math.abs(platX1 - platX0) > 0.2,
      platKeptDrivingNearPlayer: Math.abs(platPass1 - platPass0) > 0.2,
      platPausedOnInteract: Math.abs(platAfterPause - platBeforePause) < 0.001,
      repairedFlag,
      conchoMoved: Math.abs(conchoZ1 - conchoZ0) > 0.5
    };
  })()`, ctx);
  assert.equal(res.overlapsTaller, false, 'platanera_1 must not overlap Taller de Chino');
  assert.equal(res.platMoved, true, 'platanera should circulate along its road lane');
  assert.equal(res.platKeptDrivingNearPlayer, true, 'platanera should keep driving when player merely passes nearby');
  assert.equal(res.platPausedOnInteract, true, 'platanera should stop when player interacts with it');
  assert.equal(res.repairedFlag, true, 'concho should be marked repaired after player helps');
  assert.equal(res.conchoMoved, true, 'repaired concho should drive away on its road lane');
  const pilot3d = readFileSync(new URL('js/60-pilot-3d.mjs', root), 'utf8');
  assert.match(pilot3d, /source\.model\('vehicle:platanera'\)/, 'platanera should use dedicated vehicle:platanera model');
  assert.match(pilot3d, /hoverVehicle\s*=\s*\{[\s\S]*t:'platanera'/, 'platanera should configure hoverVehicle state for levitation');
  assert.match(pilot3d, /const motion=vehicleHoverMotion\(hv\);/, 'RD hover vehicles should levitate with vehicleHoverMotion');
  assert.match(pilot3d, /source\.model\('vehicle:car'\)/, 'broken_concho should use real vehicle:car model');
});

test('RD vehicles have solid collisions, dismount NPCs outside the chassis, and trigger nearby NPC reactions', () => {
  const res = vm.runInContext(`(() => {
    const plat = DOMINICAN_LIFE.getRdScenes().find(s => s.id === 'platanera_1');
    const platNpc = PD.find(p => p && p._rdSceneId === 'platanera_1');
    // 1. Colisión física del jugador contra la platanera
    const probe = { x: plat.x, z: plat.z };
    col(probe, 0.5);
    const pushedOutside = Math.abs(probe.x - plat.x) >= 2.2 || Math.abs(probe.z - plat.z) >= 1.4;
    // 2. Mientras circula sin interactuar, el conductor va oculto dentro (vis=0)
    plat.stopUntil = 0;
    pl.x = -120; pl.z = -120;
    DOMINICAN_LIFE.tick(0.2);
    const visWhileMoving = platNpc.vis;
    // 3. Al interactuar con la platanera, frena hasta detenerse y el vendedor se desmonta AFUERA del camión
    platNpc.o();
    for (let i = 0; i < 8; i++) DOMINICAN_LIFE.tick(0.1);
    const visWhenStopped = platNpc.vis;
    const vendorOutsideChassis = Math.abs(platNpc.z - plat.z) > 1.2 || Math.abs(platNpc.x - plat.x) > 2.3;
    plat.stopUntil = 0;
    // 4. Otros NPCs cercanos son empujados fuera de la carrocería y reaccionan con comentarios
    const bystander = NP[0];
    const prevPos = { x: bystander.px, z: bystander.pz, vis: bystander.vis };
    bystander.px = plat.x + 0.1; bystander.pz = plat.z + 0.1; bystander.vis = 1;
    const shouts = [];
    const prevShout = shout;
    shout = (actor, text) => shouts.push({ actor, text });
    try {
      DOMINICAN_LIFE.tick(12);
    } finally {
      shout = prevShout;
    }
    const bystanderPushed = Math.abs(bystander.px - plat.x) >= 2.5 || Math.abs(bystander.pz - plat.z) >= 1.4;
    const bystanderReacted = shouts.some(s => s.actor === bystander && /platan|aguacate|guineo|megáfono|concho/i.test(s.text));
    bystander.px = prevPos.x; bystander.pz = prevPos.z; bystander.vis = prevPos.vis;
    return { pushedOutside, visWhileMoving, visWhenStopped, vendorOutsideChassis, bystanderPushed, bystanderReacted };
  })()`, ctx);
  assert.equal(res.pushedOutside, true, 'player should collide solidly with platanera');
  assert.equal(res.visWhileMoving, 0, 'driver should stay inside cab (vis=0) while vehicle moves');
  assert.equal(res.visWhenStopped, 1, 'vendor should appear (vis=1) when vehicle stops');
  assert.equal(res.vendorOutsideChassis, true, 'vendor must dismount outside vehicle chassis');
  assert.equal(res.bystanderPushed, true, 'other NPCs must be pushed out of vehicle chassis');
  assert.equal(res.bystanderReacted, true, 'nearby NPCs must react to platanera/concho');
});

test('RD vehicles obey safe following distance, never pass through traffic cars, stop at red lights, and expose obstacles to city traffic', () => {
  const res = vm.runInContext(`(() => {
    const plat = DOMINICAN_LIFE.getRdScenes().find(s => s.id === 'platanera_1');
    pl.x = -120; pl.z = -120;
    // 1. Poner un carro de tráfico parado justo delante de la platanera
    plat.ax = 'x'; plat.dir = 1; plat.x = 20; plat.z = 1.65; plat.v = 2.0;
    const blocker = { t: 'car', ax: 'x', dir: 1, x: 25.2, z: 1.65, wd: 1.7, len: 3.8, v: 0, st: 'drive' };
    TR.push(blocker);
    for (let i = 0; i < 15; i++) DOMINICAN_LIFE.tick(0.1);
    const gapAfterStop = (blocker.x - 1.9) - (plat.x + 2.25);
    const stoppedBehindCar = plat.v < 0.05 && gapAfterStop >= 0.8;
    TR.pop();
    // 2. Probar semáforo en rojo en cruce (0, 0)
    plat.x = -7.8; plat.z = 1.65; plat.dir = 1; plat.v = 2.0;
    const prevTl = typeof tlPhase === 'function' ? tlPhase : null;
    tlPhase = () => 'r';
    try {
      for (let i = 0; i < 20; i++) DOMINICAN_LIFE.tick(0.1);
    } finally {
      if (prevTl) tlPhase = prevTl;
    }
    const stoppedAtRed = plat.v < 0.05 && plat.x < -6.0;
    // 3. Verificar que getTrafficObstacles expone los vehículos RD al tráfico de ciudad
    const obs = DOMINICAN_LIFE.getTrafficObstacles();
    return { stoppedBehindCar, gapAfterStop, stoppedAtRed, platXAtRed: plat.x, obsCount: obs.length };
  })()`, ctx);
  assert.equal(res.stoppedBehindCar, true, `platanera should stop safely behind car ahead (gap=${res.gapAfterStop})`);
  assert.equal(res.stoppedAtRed, true, `platanera should stop at red light (x=${res.platXAtRed})`);
  assert.ok(res.obsCount >= 4, `expected >= 4 RD vehicle obstacles for city traffic, got ${res.obsCount}`);
});
