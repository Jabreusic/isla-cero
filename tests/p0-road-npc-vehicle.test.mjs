import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P0.1: catálogo y geometría vial coinciden al 100% y todos los carriles permiten paso de autobús (>= 3.2 m)', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    const roads = WSD.roadNetwork();
    const widthMismatches = [];
    const narrowLanes = [];
    for (const r of roads) {
      const dx = +(r.x1 - r.x0).toFixed(2);
      const dz = +(r.z1 - r.z0).toFixed(2);
      const eff = dx >= dz ? dz : dx;
      if (Math.abs(r.width - eff) > 0.01) widthMismatches.push({ id: r.id, width: r.width, eff });
      if (r.lanes > 0 && r.laneWidth < 3.2) narrowLanes.push({ id: r.id, lanes: r.lanes, laneWidth: r.laneWidth });
    }
    return { count: roads.length, widthMismatches, narrowLanes };
  })()`, ctx);

  assert.equal(result.count, 23);
  assert.deepEqual([...result.widthMismatches], []);
  assert.deepEqual([...result.narrowLanes], []);
});

test('P0.2: NPC con ruta pendiente en Transversal Oeste Central no invade la calzada y 0 peatones iniciales nacen en calzada', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    // 1. Verificar 0 NPCs peatonales iniciales en calzada fuera de paso peatonal
    const spawnsOnRoad = [];
    for (const list of [NP, AM]) {
      for (const npc of list) {
        if (!npc || npc.clerk || npc.publicServiceAssignment || npc.transportAssignment) continue;
        const [x, z] = NPC_SPATIAL_MOBILITY.position(npc);
        const rd = WSD.roadAt(x, z);
        if (rd && !NPC_SPATIAL_MOBILITY.isInCrosswalk(x, z)) {
          spawnsOnRoad.push({ n: npc.n, x, z, road: rd.id });
        }
      }
    }

    // 2. Reproducir bug de Transversal Oeste Central (x: -63.7..-60.3, z: -110..120)
    // NPC junto al bordillo oeste (x=-64.3, z=-65) con destino al lado este (x=-58, z=-65)
    // mientras la ruta está en replanning (sin route todavía).
    const testNpc = {
      n: 'Peaton Prueba Valle',
      px: -64.3, pz: -65, x: -64.3, z: -65,
      L: { m: 10, hp: 100, gl: { x: -58, z: -65, act: 'walk' } }
    };
    const st = NPC_SPATIAL_MOBILITY.ensureNpc(testNpc);
    st.route = null;
    st.phase = 'replanning';
    st.pendingRequest = { id: 'pending' };
    st.destinationX = -58;
    st.destinationZ = -65;

    let enteredRoad = false;
    for (let i = 0; i < 20; i++) {
      navStep(testNpc, -58, -65, 1.5, 0.2);
      const [nx, nz] = NPC_SPATIAL_MOBILITY.position(testNpc);
      if (WSD.roadAt(nx, nz) && !NPC_SPATIAL_MOBILITY.isInCrosswalk(nx, nz)) {
        enteredRoad = true;
        break;
      }
    }

    return { spawnsOnRoad, enteredRoad, finalPos: NPC_SPATIAL_MOBILITY.position(testNpc) };
  })()`, ctx);

  assert.deepEqual([...result.spawnsOnRoad], []);
  assert.equal(result.enteredRoad, false);
});

test('P0.3: colVehicleOBB impide que el morro o las esquinas de un sedán (3.8×1.7 m) invadan paredes a 0°, 45° y 90°', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    // Pared AABB aislada en zona libre: x in [10, 12], z in [-5, 5]
    const wall = [10, -5, 12, 5];
    CO.push(wall);
    col.grid = null; // forzar reconstrucción del índice espacial

    const halfLen = 1.9, halfWid = 0.85;
    const cornersInsideWall = (cx, cz, angle) => {
      const fx = Math.sin(angle), fz = Math.cos(angle);
      const rx = fz, rz = -fx;
      const signs = [[1,1],[1,-1],[-1,1],[-1,-1]];
      for (const [sf, sr] of signs) {
        const px = cx + fx * halfLen * sf + rx * halfWid * sr;
        const pz = cz + fz * halfLen * sf + rz * halfWid * sr;
        if (px > wall[0] + 1e-4 && px < wall[2] - 1e-4 && pz > wall[1] + 1e-4 && pz < wall[3] - 1e-4) {
          return true;
        }
      }
      return false;
    };

    const angles = [
      { label: '90deg_frontal', ang: Math.PI / 2, x: 9.0, z: 0 },
      { label: '45deg_diagonal', ang: Math.PI / 4, x: 9.1, z: 0 },
      { label: '0deg_lateral', ang: 0, x: 9.4, z: 0 }
    ];

    const outcomes = angles.map(({ label, ang, x, z }) => {
      const veh = { x, z, veh: true };
      colVehicleOBB(veh, halfLen, halfWid, ang, true);
      return { label, penetrated: cornersInsideWall(veh.x, veh.z, ang), x: +veh.x.toFixed(3), z: +veh.z.toFixed(3) };
    });

    CO.pop();
    col.grid = null;
    return outcomes;
  })()`, ctx);

  for (const o of result) {
    assert.equal(o.penetrated, false, `${o.label} penetró la pared en (${o.x}, ${o.z})`);
  }
});
