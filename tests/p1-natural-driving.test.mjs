import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P1-1: las 6 personalidades producen aceleración, velocidad, distancia y retraso de reacción diferenciados', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    RAIN = 0;

    const origObstacles = DOMINICAN_LIFE.getTrafficObstacles;
    DOMINICAN_LIFE.getTrafficObstacles = () => [];
    const runProfile = (style, ticks) => {
      TR.length = 0;
      VH.length = 0;
      HMN = [];
      PD.length = 0;
      pl.x = 12; pl.z = 14;
      tm = 11; // semáforo en verde para eje X
      const v = {
        ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: 12, x: 12, z: 1.65,
        mn: -130, mx: 100, v: 0, sp: 7, len: 3.8, wd: 1.7, hold: 0, wait: 0,
        st: 'drive', k: 901, driverStyle: style, roadId: 'road_ew_south'
      };
      v.wsdRoute = { waypoints: [{ x: 90, z: 1.65 }], index: 0, roadIds: ['road_ew_south'], revision: WSD.topology._revision };
      TR.push(v);
      let speedAfterHalfSec = 0;
      for (let i = 0; i < ticks; i++) {
        tm += 0.1;
        advanceCityTraffic(0.1);
        if (i === 3) speedAfterHalfSec = v.v; // t = 0.4s
      }
      return {
        style,
        speedAfter04s: +speedAfterHalfSec.toFixed(3),
        finalSpeed: +v.v.toFixed(3),
        profile: trafficDriverProfile(v)
      };
    };

    const rapido = runProfile('rapido', 25);
    const prudente = runProfile('prudente', 25);
    const novato = runProfile('novato', 25);
    const distraido = runProfile('distraido', 25);
    const experimentado = runProfile('experimentado', 25);
    const impaciente = runProfile('impaciente', 25);
    DOMINICAN_LIFE.getTrafficObstacles = origObstacles;

    return { rapido, prudente, novato, distraido, experimentado, impaciente };
  })()`, ctx);

  // Rápido acelera más fuerte y alcanza mayor velocidad que prudente y novato
  assert.ok(result.rapido.finalSpeed > result.prudente.finalSpeed + 1.2,
    `Rápido (${result.rapido.finalSpeed}) debe ser notablemente más rápido que prudente (${result.prudente.finalSpeed})`);
  assert.ok(result.prudente.finalSpeed > result.novato.finalSpeed,
    `Prudente (${result.prudente.finalSpeed}) debe superar a novato (${result.novato.finalSpeed})`);

  // Distraído tiene retraso de reacción visible al arrancar (0.4s aún no arranca vs experimentado ya en movimiento)
  assert.equal(result.distraido.speedAfter04s, 0,
    `Distraído debe tener retraso de reacción a 0.4s, obtuvo ${result.distraido.speedAfter04s}`);
  assert.ok(result.experimentado.speedAfter04s > 1.0,
    `Experimentado debe arrancar de inmediato (${result.experimentado.speedAfter04s})`);

  // Impaciente toca bocina mucho antes y busca adelantar más que prudente
  assert.ok(result.impaciente.profile.hornThreshold < result.prudente.profile.hornThreshold);
  assert.ok(result.impaciente.profile.overtakeWill > result.prudente.profile.overtakeWill);

  // Novato exige más margen espacial para girar/estacionar que experimentado
  assert.ok(result.novato.profile.baySpacePad > result.experimentado.profile.baySpacePad);
  assert.ok(result.experimentado.profile.turnSpeedMult > result.novato.profile.turnSpeedMult);
});

test('P1-2: roles de conducción (motorista, camionero, concho, guagua) se diferencian claramente', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    const moto = trafficDriverProfile({ t: 'moto', driverStyle: 'experimentado' });
    const camion = trafficDriverProfile({ t: 'truck', supplier: 1, driverStyle: 'experimentado' });
    const concho = trafficDriverProfile({ t: 'car', concho: 1, driverStyle: 'impaciente' });
    const guagua = trafficDriverProfile({ t: 'bus', guagua: 1, driverStyle: 'prudente' });
    return { moto, camion, concho, guagua };
  })()`, ctx);

  assert.equal(res.moto.role, 'motorista');
  assert.equal(res.camion.role, 'camionero');
  assert.equal(res.concho.role, 'chofer_concho');
  assert.equal(res.guagua.role, 'chofer_guagua');
  assert.ok(res.moto.accelMult > res.camion.accelMult);
  assert.ok(res.moto.turnSpeedMult > res.camion.turnSpeedMult);
  assert.ok(res.concho.overtakeWill > res.guagua.overtakeWill);
  assert.ok(res.concho.hornThreshold < res.guagua.hornThreshold);
});

test('P1-3: adelantamiento dinámico evalúa tráfico contrario y ejecuta rebase gradual cuando está despejado', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    RAIN = 0;

    // 1. Con tráfico contrario cerca: NO debe adelantar
    const road = trafficRoadById('road_ew_south');
    const leader = { ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: 15, x: 15, z: 1.65, mn: -130, mx: 100, v: 0, sp: 7, len: 3.8, wd: 1.7, hold: 15, st: 'drive', k: 910 };
    const passer = { ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: 8, x: 8, z: 1.65, mn: -130, mx: 100, v: 4, sp: 8, len: 3.8, wd: 1.7, hold: 0, st: 'drive', k: 911, driverStyle: 'impaciente' };
    const oncoming = { ax: 'x', dir: -1, t: 'car', laneC: 0, off: -1.65, pos: 26, x: 26, z: -1.65, mn: -130, mx: 100, v: 7, sp: 7, len: 3.8, wd: 1.7, hold: 0, st: 'drive', k: 912 };

    const prof = trafficDriverProfile(passer);
    const clrBlocked = trafficClearance(passer, [passer, leader, oncoming]);
    const startedWithOncoming = trafficOvertakeStep(passer, road, clrBlocked, [passer, leader, oncoming], [], 0.1, prof);

    // 2. Sin tráfico contrario: debe iniciar shift_out, pasar al líder y regresar a su carril
    TR.length = 0;
    tm = 11;
    passer.wsdRoute = { waypoints: [{ x: 90, z: 1.65 }], index: 0, roadIds: ['road_ew_south'], revision: WSD.topology._revision };
    TR.push(leader, passer);
    let sawShiftOut = false, sawPassing = false, sawShiftBack = false;
    for (let i = 0; i < 60; i++) {
      tm += 0.1;
      advanceCityTraffic(0.1);
      if (passer.overtake) {
        if (passer.overtake.phase === 'shift_out') sawShiftOut = true;
        if (passer.overtake.phase === 'passing') sawPassing = true;
        if (passer.overtake.phase === 'shift_back') sawShiftBack = true;
      }
      if (sawShiftBack && !passer.overtake) break;
    }

    return {
      startedWithOncoming,
      sawShiftOut,
      sawPassing,
      sawShiftBack,
      passedLeader: passer.x > leader.x + 3,
      returnedToLane: Math.abs(passer.z - 1.65) < 0.25
    };
  })()`, ctx);

  assert.equal(res.startedWithOncoming, false, 'No debe adelantar si viene tráfico contrario');
  assert.equal(res.sawShiftOut, true, 'Debe iniciar cambio de carril gradual');
  assert.equal(res.sawPassing, true, 'Debe pasar al vehículo lento/averiado');
  assert.equal(res.passedLeader, true, 'Debe superar físicamente al líder');
  assert.equal(res.returnedToLane, true, 'Debe reincorporarse a su carril tras adelantar');
});

test('P1-4: vehículos civiles ceden paso a ambulancias/patrullas y reducen velocidad bajo lluvia', () => {
  const { ctx } = createFullWorldContext();
  const res = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    // 1. Emergencia acercándose por detrás
    TR.length = 0;
    RAIN = 0;
    const amb = { ax: 'x', dir: 1, t: 'truck', amb: 1, laneC: 0, off: 1.65, pos: 5, x: 5, z: 1.65, mn: -130, mx: 100, v: 7, sp: 8, len: 5.2, wd: 2, hold: 0, st: 'drive', k: 920 };
    const civ = { ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: 18, x: 18, z: 1.65, mn: -130, mx: 100, v: 6, sp: 7, len: 3.8, wd: 1.7, hold: 0, st: 'drive', k: 921, driverStyle: 'prudente', roadId: 'road_ew_south' };
    TR.push(amb, civ);
    const startZ = civ.z;
    for (let i = 0; i < 10; i++) { tm += 0.1; advanceCityTraffic(0.1); }
    const yieldedRight = civ.z > startZ + 0.3;
    const slowedForEmergency = civ.v <= 2.2;

    // 2. Clima (RAIN = 0 vs RAIN = 0.9)
    const measureCruising = (rainVal) => {
      TR.length = 0;
      RAIN = rainVal;
      const v = { ax: 'x', dir: 1, t: 'car', laneC: 0, off: 1.65, pos: -20, x: -20, z: 1.65, mn: -130, mx: 100, v: 0, sp: 7, len: 3.8, wd: 1.7, hold: 0, st: 'drive', k: 922, driverStyle: 'prudente', roadId: 'road_ew_south' };
      TR.push(v);
      for (let i = 0; i < 30; i++) { tm += 0.1; advanceCityTraffic(0.1); }
      return v.v;
    };
    const drySpeed = measureCruising(0);
    const rainSpeed = measureCruising(0.9);
    RAIN = 0;

    return { yieldedRight, slowedForEmergency, drySpeed: +drySpeed.toFixed(2), rainSpeed: +rainSpeed.toFixed(2) };
  })()`, ctx);

  assert.equal(res.yieldedRight, true, 'El vehículo civil debe apartarse hacia el borde derecho ante la ambulancia');
  assert.equal(res.slowedForEmergency, true, 'El vehículo civil debe reducir velocidad para ceder paso a la emergencia');
  assert.ok(res.rainSpeed < res.drySpeed - 0.8, `Con lluvia (${res.rainSpeed}) debe circular más lento que en seco (${res.drySpeed})`);
});
