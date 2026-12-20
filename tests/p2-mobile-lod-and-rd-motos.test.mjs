import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P2-1: LOD móvil clasifica vehículos en full/medium/far y completa viajes lejanos preservando destino y parqueo', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    NPC_TRANSPORT._synced = false;
    NPC_TRANSPORT.sync();

    // Jugador muy lejos en Bahía Esmeralda (norte-este)
    pl.x = 80; pl.z = -160;

    // 1. Verificar clasificación de tiers
    const tFull = trafficSimTier({ x: 80, z: -150 });
    const tMed = trafficSimTier({ x: 80, z: -80 });
    const tFar = trafficSimTier({ x: 0, z: 20 });

    // 2. Chino inicia viaje autónomo lejos del jugador (Barrio Sur -> Ensanche Sur)
    const chino = NPC_TRANSPORT.liveNpc('Chino, mecánico');
    const { unit, veh } = NPC_SPATIAL_MOBILITY.personalTrafficVehicle(chino);
    veh.x = 1.65; veh.z = 10; veh.pos = 10; veh.ax = 'z'; veh.dir = 1; veh.st = 'parked'; veh.parkEnd = Infinity;
    NPC_SPATIAL_MOBILITY.syncNpcPosition(chino, 1.65, 10);
    chino.L.gl = { x: 0, z: 75, act: 'work' };

    // Abordar
    NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
    NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
    const boarded = chino.drivingTrip && chino.drivingTrip.phase === 'driving';

    // Simular 35s en modo 'far' macro LOD (sin jugador presente)
    let sawFarTier = false;
    for (let i = 0; i < 350; i++) {
      tm += 0.1;
      advanceCityTraffic(0.1);
      if (veh.simTier === 'far') sawFarTier = true;
      NPC_SPATIAL_MOBILITY.managePersonalDriving(chino, chino.L.gl);
      if (!chino.drivingTrip && veh.st === 'parked') break;
    }

    return {
      tFull, tMed, tFar,
      boarded, sawFarTier,
      arrivedAndParked: !chino.drivingTrip && veh.st === 'parked' && unit.parked === true,
      chinoVisible: chino.vis === 1,
      distToGoal: +Math.hypot(veh.x - 0, veh.z - 75).toFixed(2),
      stats: advanceCityTraffic.stats
    };
  })()`, ctx);

  assert.equal(res.tFull, 'full');
  assert.equal(res.tMed, 'medium');
  assert.equal(res.tFar, 'far');
  assert.equal(res.boarded, true);
  assert.equal(res.sawFarTier, true, 'El viaje lejano debe ejecutarse en tier far (macro LOD)');
  assert.equal(res.arrivedAndParked, true, 'Chino debe llegar y estacionar incluso lejos del jugador');
  assert.equal(res.chinoVisible, true);
  assert.ok(res.distToGoal <= 14, `Vehículo quedó demasiado lejos del destino: ${res.distToGoal}m`);
  assert.ok(res.stats && res.stats.far > 0);
});

test('P2-2 (RD Motos): motorista filtra por huecos en tapón y supera carros detenidos sin quedar trancado', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    DOMINICAN_LIFE.getTrafficObstacles = () => [];
    TR.length = 0; VH.length = 0; HMN = []; PD.length = 0;
    pl.x = 15; pl.z = 12; tm = 11; RAIN = 0;

    const stoppedCar = {
      ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: 20, x: 20, z: 1.65,
      mn: -130, mx: 100, v: 0, sp: 7, len: 3.8, wd: 1.7, hold: 20, wait: 0,
      st: 'drive', k: 950, roadId: 'road_ew_south'
    };
    const moto = {
      ax: 'x', dir: 1, t: 'moto', laneC: 0, off: 2.25, pos: 14, x: 14, z: 2.25,
      mn: -130, mx: 100, v: 3, sp: 9.5, len: 2.2, wd: 0.6, hold: 0, wait: 0,
      st: 'drive', k: 951, driverStyle: 'impaciente', roadId: 'road_ew_south'
    };
    moto.wsdRoute = { waypoints: [{ x: 90, z: 2.25 }], index: 0, roadIds: ['road_ew_south'], revision: WSD.topology._revision };
    TR.push(stoppedCar, moto);

    let sawManeuver = '';
    for (let i = 0; i < 60; i++) {
      tm += 0.1;
      advanceCityTraffic(0.1);
      if (moto.motoManeuver && !sawManeuver) sawManeuver = moto.motoManeuver.kind;
      if (sawManeuver && !moto.motoManeuver && moto.x > stoppedCar.x + 3) break;
    }

    return {
      sawManeuver,
      passedStoppedCar: moto.x > stoppedCar.x + 3,
      returnedToLane: Math.abs(moto.z - 2.25) < 0.35
    };
  })()`, ctx);

  assert.ok(['lane_split', 'curb_gap', 'sidewalk_bypass'].includes(res.sawManeuver),
    `La moto debe activar maniobra de filtrado RD, obtuvo: "${res.sawManeuver}"`);
  assert.equal(res.passedStoppedCar, true, 'La moto debe rebasar al carro trancado');
  assert.equal(res.returnedToLane, true, 'La moto debe volver a su línea tras filtrar');
});

test('P2-3 (RD Motos): moto impaciente puede subir brevemente a la acera libre ante tapón total, prudente no, y respeta peatones', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    const road = trafficRoadById('road_ew_south');

    // Tapón total: un bus en el centro-carril y otro bloqueando el borde
    const bus = { ax: 'x', dir: 1, t: 'bus', laneC: 0, off: 1.3, pos: 22, x: 22, z: 1.3, mn: -130, mx: 100, v: 0, sp: 6, len: 7, wd: 2.3, hold: 20, st: 'drive', k: 960 };
    const van = { ax: 'x', dir: 1, t: 'car', laneC: 0, off: 2.9, pos: 22, x: 22, z: 2.9, mn: -130, mx: 100, v: 0, sp: 6, len: 4, wd: 1.7, hold: 20, st: 'drive', k: 961 };

    const makeMoto = (style) => ({
      ax: 'x', dir: 1, t: 'moto', laneC: 0, off: 2.25, pos: 15, x: 15, z: 2.25,
      mn: -130, mx: 100, v: 0, sp: 9.5, len: 2.2, wd: 0.6, hold: 0, wait: 1.2,
      st: 'drive', k: 962, driverStyle: style, roadId: 'road_ew_south'
    });

    // 1. Impaciente sin peatones en acera: activa sidewalk_bypass
    const mImp = makeMoto('impaciente');
    const clrImp = trafficClearance(mImp, [mImp, bus, van]);
    trafficMotoRdStep(mImp, road, clrImp, [mImp, bus, van], [], 0.1, trafficDriverProfile(mImp));
    const impKind = mImp.motoManeuver ? mImp.motoManeuver.kind : '';

    // 2. Prudente ante el mismo tapón: NO sube a la acera
    const mPru = makeMoto('prudente');
    const clrPru = trafficClearance(mPru, [mPru, bus, van]);
    trafficMotoRdStep(mPru, road, clrPru, [mPru, bus, van], [], 0.1, trafficDriverProfile(mPru));
    const pruKind = mPru.motoManeuver ? mPru.motoManeuver.kind : '';

    // 3. Impaciente CON peatón en la acera delante: NO sube a la acera
    const mPed = makeMoto('impaciente');
    const clrPed = trafficClearance(mPed, [mPed, bus, van]);
    const pedestrian = { x: 18, z: 4.55, gone: 0 };
    trafficMotoRdStep(mPed, road, clrPed, [mPed, bus, van], [pedestrian], 0.1, trafficDriverProfile(mPed));
    const pedKind = mPed.motoManeuver ? mPed.motoManeuver.kind : '';

    return { impKind, pruKind, pedKind };
  })()`, ctx);

  assert.equal(res.impKind, 'sidewalk_bypass', 'Motorista impaciente debe usar contén/acera libre ante tapón total');
  assert.notEqual(res.pruKind, 'sidewalk_bypass', 'Motorista prudente no debe subirse a la acera');
  assert.notEqual(res.pedKind, 'sidewalk_bypass', 'Motorista no debe subirse a la acera si hay peatones en el paso');
});

test('P2-4 (RD Motos): motorista impaciente puede cruzar roja solo si el cruce está vacío y sin patrulla cerca', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    const mImp = { ax: 'x', dir: 1, t: 'moto', x: -5, z: 2.25, driverStyle: 'impaciente' };
    const mPru = { ax: 'x', dir: 1, t: 'moto', x: -5, z: 2.25, driverStyle: 'prudente' };
    const copNear = { ax: 'z', dir: 1, t: 'car', cop: 1, x: 0, z: -12, st: 'drive' };
    const crossCar = { ax: 'z', dir: 1, t: 'car', x: 0, z: -8, st: 'drive' };

    return {
      impEmpty: trafficMotoCanRunRed(mImp, 0, 0, [mImp], [], trafficDriverProfile(mImp)),
      impWithCop: trafficMotoCanRunRed(mImp, 0, 0, [mImp, copNear], [], trafficDriverProfile(mImp)),
      impWithCross: trafficMotoCanRunRed(mImp, 0, 0, [mImp, crossCar], [], trafficDriverProfile(mImp)),
      pruEmpty: trafficMotoCanRunRed(mPru, 0, 0, [mPru], [], trafficDriverProfile(mPru))
    };
  })()`, ctx);

  assert.equal(res.impEmpty, true);
  assert.equal(res.impWithCop, false, 'Si hay patrulla cerca debe respetar la luz roja');
  assert.equal(res.impWithCross, false, 'Si viene tráfico transversal no debe cruzar en rojo');
  assert.equal(res.pruEmpty, false, 'Motorista prudente siempre respeta la luz roja');
});
