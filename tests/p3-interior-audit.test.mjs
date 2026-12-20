import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let cachedWorld = null;
function loadFullWorld() {
  if (cachedWorld) return cachedWorld;
  const root = new URL('../', import.meta.url);
  const source = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
  const setup = source.slice(
    source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural")
  );
  const createWorld = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(
    readFileSync,
    vm,
    root
  );
  cachedWorld = createWorld();
  return cachedWorld;
}

test('P3: ningún NPC interior queda atrapado dentro de muebles sólidos tras las colisiones P0-P2', () => {
  const { ctx } = loadFullWorld();
  const stuck = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const issues = [];
    const allNpcs = (typeof NP !== 'undefined' ? NP : []).concat(typeof AM !== 'undefined' ? AM : []);
    for (const npc of allNpcs) {
      if (!npc || !Number.isFinite(npc.x) || !Number.isFinite(npc.z)) continue;
      const b = B.find(x => x && x.int && !x.openAir &&
        npc.x >= x.x - x.w / 2 && npc.x <= x.x + x.w / 2 &&
        npc.z >= x.z - x.d / 2 && npc.z <= x.z + x.d / 2);
      if (!b) continue;
      for (const s of (b.int.st || [])) {
        if (!s || !s.sol) continue;
        const hw = (s.w || 0.8) / 2, hd = (s.d || 0.8) / 2;
        if (Math.abs(npc.x - s.x) < hw - 0.05 && Math.abs(npc.z - s.z) < hd - 0.05) {
          issues.push({ npc: npc.n, building: b.int.id, item: s.n, nx: npc.x, nz: npc.z, ix: s.x, iz: s.z });
        }
      }
    }
    return issues;
  })()`, ctx)));

  assert.deepEqual(stuck, []);
});

test('P3: rutas interiores transitables en residencias NPC (entrada -> baño cerrado) y Cine-Teatro Cero', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const walkSegment = (fl, points) => {
      const prev = upFloor;
      upFloor = fl;
      let maxDrift = 0;
      for (const [x, z] of points) {
        const q = { x, z };
        colFloor(q, 0.35);
        const drift = Math.hypot(q.x - x, q.z - z);
        if (drift > maxDrift) maxDrift = drift;
      }
      upFloor = prev;
      return maxDrift;
    };

    // 1. Residencia NPC: desde spawn (0, 6.4) -> pasillo -> puerta del baño (-6, 4.9) -> centro del baño (-7.5, 4.9)
    const npcHome = FLOORS.npc_home_ciudad;
    const npcHomeDrift = walkSegment(npcHome, [
      [0, 5.5], [-2.5, 5.0], [-4.8, 4.9], [-6.0, 4.9], [-7.5, 4.9]
    ]);

    // 2. Sala de Cine: desde spawn (0, 5.2) -> pasillo central (x=0) entre las 3 filas de butacas hasta z=-4.0
    const cineSala = FLOORS.cine_sala;
    const cineDrift = walkSegment(cineSala, [
      [0, 5.0], [0, 3.5], [0, 2.2], [0, 0.0], [0, -2.2], [0, -4.0]
    ]);

    // 3. Barbería y lavandería: umbral de entrada libre de muebles sólidos
    const checkEntryClear = id => {
      const b = B.find(x => x.int?.id === id);
      if (!b) return null;
      const side = b.int.entrySide || 'north';
      const ex = side === 'east' ? b.x + b.w / 2 - 0.85 : side === 'west' ? b.x - b.w / 2 + 0.85 : b.x;
      const ez = side === 'north' ? b.z + b.d / 2 - 0.85 : side === 'south' ? b.z - b.d / 2 + 0.85 : b.z;
      const probe = { x: ex, z: ez };
      col(probe, 0.35, true);
      return Math.hypot(probe.x - ex, probe.z - ez);
    };

    return {
      npcHomeDrift,
      cineDrift,
      barberEntryDrift: checkEntryClear('barber'),
      laundryEntryDrift: checkEntryClear('lavanderia_bahia_norte')
    };
  })()`, ctx)));

  assert.ok(res.npcHomeDrift < 0.05, `Ruta al baño de residencia NPC bloqueada (drift=${res.npcHomeDrift})`);
  assert.ok(res.cineDrift < 0.05, `Pasillo central de Cine-Teatro Cero bloqueado (drift=${res.cineDrift})`);
  assert.ok(res.barberEntryDrift < 0.05, `Entrada de Barbería bloqueada (drift=${res.barberEntryDrift})`);
  assert.ok(res.laundryEntryDrift < 0.05, `Entrada de Lavandería bloqueada (drift=${res.laundryEntryDrift})`);
});

test('P3: presupuesto móvil de geometría en los nuevos modelos 3D (<= 12 primitivas por modelo)', () => {
  const { ctx } = loadFullWorld();
  const report = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const models = window.ISLA_MODEL_DATA?.models || {};
    const added = ['commercial-washer', 'plastic-chair', 'laundry-dryer', 'medical-monitor', 'school-desk'];
    return added.map(id => {
      const m = models['furniture:' + id];
      return {
        id,
        exists: !!m,
        parts: m?.parts?.length || 0,
        colliders: m?.colliders?.length || 0,
        validBounds: !!(m?.bounds && m.bounds.x > 0 && m.bounds.y > 0 && m.bounds.z > 0)
      };
    });
  })()`, ctx)));

  for (const item of report) {
    assert.equal(item.exists, true, `Falta el modelo furniture:${item.id}`);
    assert.equal(item.validBounds, true, `Bounds inválidos en ${item.id}`);
    assert.ok(item.parts >= 4 && item.parts <= 12, `${item.id} excede presupuesto móvil (${item.parts} piezas)`);
    assert.ok(item.colliders >= 1, `${item.id} requiere al menos 1 collider`);
  }
});

test('P3: migración de partidas guardadas corrige barbería heredada y limpia comercios en residencias', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const records = BIZ_ECO.ensure().businesses;
    // Simular guardado viejo: barbería como restaurante con cocina y nevera, y residencia con vitrina/caja fuerte
    records.local_barber.type = 'restaurante';
    records.local_barber.ambientOnly = 1;
    records.local_barber.equipment.cocina = { id: 'cocina', durability: 100 };
    records.local_barber.equipment.nevera_exh = { id: 'nevera_exh', durability: 100 };
    records.local_cuarto = { id: 'local_cuarto', bId: 'cuarto', type: 'colmado', ambientOnly: 1, name: 'Casa de cuartos', equipment: {} };
    const cuarto = B.find(b => b.int?.id === 'cuarto');
    cuarto.int.st.push({ businessFixture: 'local_cuarto', businessSystem: 'safe', k: 'safe', n: 'Caja fuerte', x: cuarto.x, z: cuarto.z, w: 0.75, d: 0.65, sol: 1 });

    BIZ_ECO.syncBusinessFixtures();

    const barber = B.find(b => b.int?.id === 'barber');
    return {
      barberType: records.local_barber?.type,
      barberHasCocina: !!records.local_barber?.equipment?.cocina,
      barberHasNevera: !!records.local_barber?.equipment?.nevera_exh,
      barberHasStoveFixture: (barber?.int?.st || []).some(s => s.k === 'stove' || s.k === 'fridge'),
      cuartoRecordRemoved: !records.local_cuarto,
      cuartoHasCommercialFixture: (cuarto?.int?.st || []).some(s => s.businessFixture || s.k === 'safe' || s.k === 'vitrine')
    };
  })()`, ctx)));

  assert.equal(res.barberType, 'barberia');
  assert.equal(res.barberHasCocina, false);
  assert.equal(res.barberHasNevera, false);
  assert.equal(res.barberHasStoveFixture, false);
  assert.equal(res.cuartoRecordRemoved, true);
  assert.equal(res.cuartoHasCommercialFixture, false);
});

test('P3: TP interiores y accesos de apartamentos usan puerta pegada a la pared y nunca escalera en la entrada', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const badAptAccess = [];
    for (const b of B) {
      if (!b.int?.homeFloorId) continue;
      const tp = (b.int.st || []).find(s => s && s.homeFloorId === b.int.homeFloorId);
      if (!tp) continue;
      const side = b.int.entrySide || 'north';
      const dx = side === 'east' ? 1 : side === 'west' ? -1 : 0;
      const dz = side === 'north' ? 1 : side === 'south' ? -1 : 0;
      // Debe estar en el lado OPUESTO a la entrada (producto punto con vector de entrada < 0)
      const dot = (tp.x - b.x) * dx + (tp.z - b.z) * dz;
      const distToBackWall = (dx ? b.w / 2 : b.d / 2) - Math.abs(dx ? tp.x - b.x : tp.z - b.z);
      if (tp.k !== 'door' || dot >= 0 || distToBackWall > 0.55) {
        badAptAccess.push({ id: b.int.id, k: tp.k, dot, distToBackWall });
      }
    }
    const badFloorExits = [];
    for (const fl of Object.values(FLOORS)) {
      const exits = (fl.st || []).filter(s => s && s.down);
      for (const ex of exits) {
        const distToSouthWall = fl.d / 2 - ex.z;
        if (ex.k !== 'door' || distToSouthWall > 0.45) {
          badFloorExits.push({ flId: fl.id, k: ex.k, z: ex.z, distToSouthWall });
        }
      }
    }
    return { badAptAccess, badFloorExits };
  })()`, ctx)));

  assert.deepEqual(res.badAptAccess, []);
  assert.deepEqual(res.badFloorExits, []);
});

test('P3: pisos compartidos y de alquiler cierran baños y habitaciones con muros y puertas transitables', () => {
  const { ctx } = loadFullWorld();
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    const checkFloor = (id, doorways) => {
      const fl = FLOORS[id];
      const prev = upFloor;
      upFloor = fl;
      let maxDrift = 0;
      for (const [x, z] of doorways) {
        const q = { x, z };
        colFloor(q, 0.35);
        const drift = Math.hypot(q.x - x, q.z - z);
        if (drift > maxDrift) maxDrift = drift;
      }
      upFloor = prev;
      return { id, wallCount: (fl.walls || []).length, maxDrift };
    };
    return [
      checkFloor('cuarto_p2', [[-5.1, 1.55], [0.1, 1.55], [5.2, 1.55]]),
      checkFloor('pension_palma_p2', [[-5.1, 1.55], [0.1, 1.55], [5.2, 1.55]]),
      checkFloor('casa_barrio', [[-4.9, 1.55], [0.3, 1.55]]),
      checkFloor('apto_ciudad', [[-5.5, 1.65], [0.0, 1.65]]),
      checkFloor('torres_sur', [[-6.0, 1.15], [0.0, 1.15], [6.0, 1.15]]),
      checkFloor('npc_home_ciudad', [[-6.7, -1.1], [-0.1, -1.1], [6.6, -1.1], [-6.0, 4.9]])
    ];
  })()`, ctx)));

  for (const r of res) {
    assert.ok(r.wallCount >= 6, `${r.id} debe tener muros frontales cerrando habitaciones/baño (tiene ${r.wallCount})`);
    assert.ok(r.maxDrift < 0.05, `${r.id}: vano de puerta bloqueado (drift=${r.maxDrift})`);
  }
});

test('P3: el carro de chipeo nocturno (NOISE_EV.car) aparece en la fuente 3D y tiene colisión sólida', () => {
  const { ctx } = loadFullWorld();
  if (!vm.runInContext('!!window.ISLA_PILOT_SOURCE', ctx)) {
    vm.runInContext(readFileSync(new URL('../js/59-pilot-3d-source.js', import.meta.url), 'utf8'), ctx);
  }
  const res = JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    spawnNightCoro();
    const snap = window.ISLA_PILOT_SOURCE.frame();
    const in3D = snap.vehicles.includes(NOISE_EV.car);
    const probe = { x: NOISE_EV.car.x, z: NOISE_EV.car.z };
    col(probe, 0.38, false);
    const pushDist = Math.hypot(probe.x - NOISE_EV.car.x, probe.z - NOISE_EV.car.z);
    clearNightCoro();
    const afterClear = window.ISLA_PILOT_SOURCE.frame().vehicles.some(v => v && v.chipeo);
    return { in3D, pushDist, afterClear };
  })()`, ctx)));

  assert.equal(res.in3D, true);
  assert.ok(res.pushDist >= 0.5, `Expected collision push >= 0.5, got ${res.pushDist}`);
  assert.equal(res.afterClear, false);
});
