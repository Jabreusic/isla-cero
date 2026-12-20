import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P0-1: simulación de 60s conectada a WSD sin saltos laterales de 3.3m ni eliminación de vehículos persistentes', () => {
  const { ctx } = createFullWorldContext();
  const report = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    NPC_TRANSPORT._synced = false;
    NPC_TRANSPORT.sync();

    const initialCount = TR.length;
    const persistentInitial = TR.filter(v => v.persistent).map(v => v.k);
    const roadsVisited = new Set();
    let maxStepJump = 0;
    let jumpEvents = 0;
    let uTurnsStarted = 0;
    let turnsStarted = 0;

    const prevPos = new Map();
    const prevTurning = new Map();
    for (const v of TR) {
      prevPos.set(v.k, { x: v.x, z: v.z });
      prevTurning.set(v.k, !!v.turn);
      const r = trafficRoadAt(v.x, v.z, v.ax);
      if (r) roadsVisited.add(r.id);
    }

    const dt = 0.1;
    for (let step = 0; step < 600; step++) {
      tm += dt;
      advanceCityTraffic(dt);
      for (const v of TR) {
        const prev = prevPos.get(v.k);
        if (prev) {
          const jump = Math.hypot(v.x - prev.x, v.z - prev.z);
          if (jump > maxStepJump) maxStepJump = jump;
          if (jump > 1.5) jumpEvents++;
        }
        prevPos.set(v.k, { x: v.x, z: v.z });
        const wasTurning = prevTurning.get(v.k);
        if (!wasTurning && v.turn) {
          if (v.turn.isUTurn) uTurnsStarted++;
          else turnsStarted++;
        }
        prevTurning.set(v.k, !!v.turn);
        const r = trafficRoadAt(v.x, v.z, v.ax);
        if (r) roadsVisited.add(r.id);
      }
    }

    const persistentRemaining = persistentInitial.filter(k => TR.some(v => v.k === k));
    const ambientCount = TR.filter(v => v.trafficRole === 'ambient').length;
    const residentCount = TR.filter(v => v.trafficRole === 'resident').length;

    return {
      initialCount,
      remainingCount: TR.length,
      persistentInitialCount: persistentInitial.length,
      persistentRemainingCount: persistentRemaining.length,
      roadsVisitedCount: roadsVisited.size,
      maxStepJump: +maxStepJump.toFixed(3),
      jumpEvents,
      turnsStarted,
      uTurnsStarted,
      ambientCount,
      residentCount
    };
  })()`, ctx);

  assert.equal(report.jumpEvents, 0, `Se detectaron ${report.jumpEvents} saltos > 1.5m (máximo ${report.maxStepJump}m)`);
  assert.ok(report.maxStepJump <= 1.5, `Salto máximo por tick demasiado alto: ${report.maxStepJump}m`);
  assert.equal(report.persistentRemainingCount, report.persistentInitialCount, 'Ningún vehículo persistente debe ser eliminado por atasco');
  assert.ok(report.residentCount >= 10, `Se esperaban >= 10 vehículos de residentes/flota, obtenidos ${report.residentCount}`);
  assert.ok(report.ambientCount > 0, 'Debe existir tráfico ambiental diferenciado');
  assert.ok(report.roadsVisitedCount >= 8, `Se esperaban >= 8 calles recorridas, obtenidas ${report.roadsVisitedCount}`);
});

test('P0-2: tráfico respeta cierres viales de WSD y no gira hacia calles cerradas', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    // Cerrar Avenida Norte (road_ew_north)
    WSD.setRoadClosed('road_ew_north', true, 'Mantenimiento de prueba');
    const crossRoad = trafficRoadById('road_ew_north');
    const v = {
      ax: 'z', dir: -1, t: 'car', laneC: 0, off: 1.65, pos: -71.5,
      x: 1.65, z: -71.5, mn: -190, mx: 120, len: 3.8, wd: 1.7, v: 5, st: 'drive', roadId: 'road_ns_west'
    };
    const planClosed = trafficTurnPlan(v, -76, crossRoad);

    // Reabrir y verificar que ahora sí puede planificar giro si tiene ruta
    WSD.setRoadClosed('road_ew_north', false);
    v.wsdRoute = { waypoints: [{ x: 30, z: -76 }], index: 0, roadIds: ['road_ns_west', 'road_ew_north'], revision: WSD.topology._revision };
    const planOpen = trafficTurnPlan(v, -76, crossRoad);

    return {
      closedBlocked: planClosed === null,
      openAllowed: planOpen !== null && planOpen.end.roadId === 'road_ew_north'
    };
  })()`, ctx);

  assert.equal(result.closedBlocked, true, 'Un vehículo no debe girar hacia una calle cerrada en WSD');
  assert.equal(result.openAllowed, true, 'Un vehículo debe poder girar hacia la calle cuando está abierta');
});

test('P0-3: ciclo completo de movilidad personal de NPC (Chino camina a su vehículo, aborda, conduce por WSD, estaciona y baja)', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    NPC_TRANSPORT._synced = false;
    NPC_TRANSPORT.sync();

    const chino = NPC_TRANSPORT.liveNpc('Chino, mecánico');
    const pair = NPC_SPATIAL_MOBILITY.personalTrafficVehicle(chino);
    const { unit, veh } = pair;

    // Colocar a Chino a 10m de su camioneta estacionada y darle un destino lejano en Distrito Central
    NPC_SPATIAL_MOBILITY.syncNpcPosition(chino, veh.x - 8, veh.z);
    chino.vis = 1;
    chino.L.gl = { x: 0, z: -70, act: 'work' };

    // 1. Inicia secuencia: fase to_vehicle, caminando en modo peatonal (NO en ruta vehicular)
    NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
    const phaseStart = chino.drivingTrip && chino.drivingTrip.phase;
    const walkMode = NPC_SPATIAL_MOBILITY.decideMode(chino, { x: veh.x, z: veh.z });

    // 2. Chino camina hasta la camioneta y aborda
    NPC_SPATIAL_MOBILITY.syncNpcPosition(chino, veh.x - 1, veh.z);
    NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
    const phaseDriving = chino.drivingTrip && chino.drivingTrip.phase;
    const visWhileDriving = chino.vis;
    const vehStateDriving = veh.st;
    const unitParkedWhileDriving = unit.parked;

    // 3. Simular avance del vehículo hasta el destino
    veh.x = 0; veh.z = -68; veh.pos = -68;
    NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
    const tripAfterPark = chino.drivingTrip;
    const visAfterPark = chino.vis;
    const vehStateAfterPark = veh.st;
    const vehParkEnd = veh.parkEnd;
    const unitParkedAfter = unit.parked;
    const distNpcToDest = Math.hypot(chino.x - 0, chino.z - (-70));

    return {
      phaseStart,
      walkMode,
      phaseDriving,
      visWhileDriving,
      vehStateDriving,
      unitParkedWhileDriving,
      tripAfterPark,
      visAfterPark,
      vehStateAfterPark,
      staysParked: vehParkEnd === Infinity,
      unitParkedAfter,
      distNpcToDest: +distNpcToDest.toFixed(2)
    };
  })()`, ctx);

  assert.equal(result.phaseStart, 'to_vehicle');
  assert.equal(result.walkMode, 'walking', 'Al caminar hacia su auto debe usar modo peatonal, nunca caminar por ruta vehicular');
  assert.equal(result.phaseDriving, 'driving');
  assert.equal(result.visWhileDriving, 0);
  assert.equal(result.vehStateDriving, 'drive');
  assert.equal(result.unitParkedWhileDriving, false);
  assert.equal(result.tripAfterPark, null);
  assert.equal(result.visAfterPark, 1);
  assert.equal(result.vehStateAfterPark, 'parked');
  assert.equal(result.staysParked, true, 'El vehículo debe permanecer estacionado durante la jornada');
  assert.equal(result.unitParkedAfter, true);
  assert.ok(result.distNpcToDest <= 14);
});

test('P0-4: transporte público físico elimina teletransporte a Valle Verde cuando la guagua está a 60m', () => {
  const transitSource = readFileSync(new URL('../js/58-npc-public-transit.js', import.meta.url), 'utf8');
  const npc = { n: 'Pasajero Valle', x: 6, z: 7.5, vis: 1, L: { m: 10, gl: { x: -72, z: -60.5, act: 'visit' } } };
  // Guagua a 60 metros de la parada de Barrio Sur (x=66, z=7.5)
  const guagua = { k: 42, n: 'Guagua Ruta Sur', x: 66, z: 7.5, guagua: 1, st: 'drive', union: 'ruta_sur' };
  const context = vm.createContext({
    S: { vehWorld: { units: {} } },
    NP: [npc], AM: [], VH: [], TR: [guagua],
    TRANSIT_STOPS: [
      { id: 'barrio', x: 6, z: 7.5 },
      { id: 'valle_verde', x: -72, z: -60.5 }
    ],
    distAt: (x, z) => (x < -40 ? 'valle_verde' : 'barrio'),
    pp: a => [a.x, a.z],
    CARIB: { UNIONS: { ruta_sur: {} }, ensure: () => ({ union: { strike: false } }) },
    shout: () => {}
  });
  vm.runInContext(`${transitSource}\nglobalThis.transit = NPC_TRANSIT;`, context);

  // 1. Inicia viaje hacia parada
  context.transit.tick(1);
  assert.equal(npc.transitTrip.phase, 'walking');

  // 2. Llega a la parada con la guagua a 60m: debe ESPERAR, nunca abordar
  context.transit.tick(0.1);
  assert.equal(npc.transitTrip.phase, 'waiting');
  assert.equal(npc.vis, 1);

  // 3. Pasan 25 segundos con la guagua quieta a 60m: sigue esperando en Barrio Sur (NO teletransportado a Valle Verde)
  for (let i = 0; i < 25; i++) context.transit.tick(1);
  assert.equal(npc.transitTrip.phase, 'waiting');
  assert.deepEqual([npc.x, npc.z], [6, 7.5]);

  // 4. La guagua llega físicamente a la parada de Barrio Sur: ahora sí aborda
  guagua.x = 8; guagua.z = 7.5;
  context.transit.tick(0.5);
  assert.equal(npc.transitTrip.phase, 'riding');
  assert.equal(npc.vis, 0);
  assert.deepEqual([npc.x, npc.z], [8, 7.5]);

  // 5. La guagua se mueve a mitad de camino y pasan 30s: el pasajero sigue a bordo acompañando a la guagua
  guagua.x = -30; guagua.z = -25;
  for (let i = 0; i < 30; i++) context.transit.tick(1);
  assert.equal(npc.transitTrip.phase, 'riding');
  assert.deepEqual([npc.x, npc.z], [-30, -25]);

  // 6. La guagua llega físicamente a Valle Verde: el pasajero baja en Valle Verde
  guagua.x = -70; guagua.z = -58;
  context.transit.tick(0.5);
  assert.equal(npc.transitTrip, null);
  assert.equal(npc.vis, 1);
  assert.deepEqual([npc.x, npc.z], [-72, -60.5]);
  assert.equal(npc.L.gl.act, 'visit');
});
