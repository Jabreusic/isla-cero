import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P1.1: 100% de palmeras (PALM) y postes (PO) responden a colisión en su centro usando col.grid', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    col.grid = null;

    let palmsBlocked = 0;
    for (const p of PALM) {
      const q = { x: p[0], z: p[1] };
      col(q, 0.45, true);
      if (Math.hypot(q.x - p[0], q.z - p[1]) > 0.05) palmsBlocked++;
    }

    let polesBlocked = 0;
    for (const p of PO) {
      const q = { x: p[0], z: p[1] };
      col(q, 0.45, true);
      if (Math.hypot(q.x - p[0], q.z - p[1]) > 0.05) polesBlocked++;
    }

    return {
      palmTotal: PALM.length,
      palmsBlocked,
      poleTotal: PO.length,
      polesBlocked
    };
  })()`, ctx);

  assert.ok(result.palmTotal >= 50);
  assert.equal(result.palmsBlocked, result.palmTotal);
  assert.ok(result.poleTotal >= 100);
  assert.equal(result.polesBlocked, result.poleTotal);
});

test('P1.2: WSD genera carriles con sentidos de circulación independientes por vía y los adjunta a la red vehicular', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    const roads = WSD.roadNetwork();
    const bidirRoads = roads.filter(r => r.direction === 'bidireccional' && r.lanes >= 2);
    const badBidir = [];
    for (const r of bidirRoads) {
      const dirs = new Set((r.laneSpecs || []).map(l => l.dir));
      if (!dirs.has(1) || !dirs.has(-1)) badBidir.push(r.id);
    }

    const oneWayRoads = roads.filter(r => r.direction === 'unidireccional');
    const badOneWay = oneWayRoads.filter(r => !r.laneSpecs || r.laneSpecs.length !== 1).map(r => r.id);

    const vehEdges = Object.values(WSD.networks.vehicle.edges || {});
    const edgesMissingLanes = vehEdges.filter(e => !Array.isArray(e.properties?.directedLanes) || !e.properties.directedLanes.length).length;

    return {
      laneCount: Object.keys(WSD.topology.lanes || {}).length,
      bidirCount: bidirRoads.length,
      oneWayCount: oneWayRoads.length,
      badBidir,
      badOneWay,
      vehEdgeCount: vehEdges.length,
      edgesMissingLanes
    };
  })()`, ctx);

  assert.ok(result.laneCount >= 23);
  assert.ok(result.bidirCount >= 7);
  assert.ok(result.oneWayCount >= 16);
  assert.deepEqual([...result.badBidir], []);
  assert.deepEqual([...result.badOneWay], []);
  assert.ok(result.vehEdgeCount > 0);
  assert.equal(result.edgesMissingLanes, 0);
});

test('P1.3: los 4 callejones están integrados en la red peatonal y todos los cruces peatonales caen sobre su superficie señalizada', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    const alleys = Object.values(WSD.topology.alleys || {});
    const accessibleAlleys = alleys.filter(a => a.accessible && a.nodeIds.length === 3 && a.connectedSidewalkNodes.length > 0);
    const alleyEdges = Object.values(WSD.networks.pedestrian.edges || {}).filter(e => e.properties && e.properties.alley);

    // Verificar que cada arista peatonal marcada como crosswalk cae sobre una superficie de WSD.topology.crosswalks
    const crosses = Object.values(WSD.topology.crosswalks || {});
    const crossEdges = Object.values(WSD.networks.pedestrian.edges || {}).filter(e => e.properties && e.properties.crosswalk);
    const outOfSurface = [];
    for (const e of crossEdges) {
      const a = WSD.topology.nodes[e.a], b = WSD.topology.nodes[e.b];
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      const hit = crosses.some(c => {
        const g = c.geometry;
        return mx >= g.x0 - 0.15 && mx <= g.x1 + 0.15 && mz >= g.z0 - 0.15 && mz <= g.z1 + 0.15;
      });
      if (!hit) outOfSurface.push(e.id);
    }

    return {
      alleyCount: alleys.length,
      accessibleAlleyCount: accessibleAlleys.length,
      alleyEdgeCount: alleyEdges.length,
      crossEdgeCount: crossEdges.length,
      outOfSurface
    };
  })()`, ctx);

  assert.equal(result.alleyCount, 4);
  assert.equal(result.accessibleAlleyCount, 4);
  assert.ok(result.alleyEdgeCount >= 12);
  assert.ok(result.crossEdgeCount > 0);
  assert.deepEqual([...result.outOfSurface], []);
});
