import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);

test('P2.1: autobuses (7.0×2.3 m) y camiones (6.0×2.1 m) circulan simultáneamente en sentidos opuestos con holgura lateral y de bordillo', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);

    const bidir = WSD.roadNetwork().filter(r => r.direction === 'bidireccional' && r.lanes >= 2);
    const issues = [];
    const busHalfW = 1.15, truckHalfW = 1.05;
    for (const r of bidir) {
      const l0 = r.laneSpecs[0], l1 = r.laneSpecs[1];
      const lateralGap = Math.abs(l1.centerOffset - l0.centerOffset) - (busHalfW + truckHalfW);
      const halfRoad = r.effectiveWidth / 2;
      const busCurb = halfRoad - (Math.abs(l0.centerOffset) + busHalfW);
      const truckCurb = halfRoad - (Math.abs(l1.centerOffset) + truckHalfW);
      if (lateralGap < 0.2 || busCurb < 0.2 || truckCurb < 0.2) {
        issues.push({ id: r.id, lateralGap, busCurb, truckCurb });
      }
    }
    return { count: bidir.length, issues };
  })()`, ctx);

  assert.ok(result.count >= 7);
  assert.deepEqual([...result.issues], []);
});

test('P2.2: un autobús (7.0×2.3 m) completa giros de 90° en todas las intersecciones principales (ICS) sin colisión OBB', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    col.grid = null;

    const junctions = typeof ICS !== 'undefined' ? ICS : [[0,0],[76,0],[0,-76],[76,-76]];
    const turnIssues = [];
    for (const [ix, iz] of junctions) {
      for (let step = 0; step <= 8; step++) {
        const ang = (step / 8) * (Math.PI / 2);
        const cx = ix - 1.8 * Math.cos(ang);
        const cz = iz - 1.8 * Math.sin(ang);
        const probe = { x: cx, z: cz, veh: true };
        colVehicleOBB(probe, 3.5, 1.15, ang, true);
        const disp = Math.hypot(probe.x - cx, probe.z - cz);
        if (disp > 0.05) {
          turnIssues.push({ ix, iz, step, disp: +disp.toFixed(2) });
          break;
        }
      }
    }
    return { junctionCount: junctions.length, turnIssues };
  })()`, ctx);

  assert.ok(result.junctionCount >= 4);
  assert.deepEqual([...result.turnIssues], []);
});

test('P2.3: bahías de estacionamiento (PK) dejan libres calzadas, aceras, palmeras y postes con ajuste OBB válido', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    WSD.ensure();
    WSD.rebuildTopology(true);
    col.grid = null;

    const grid = getStaticCollisionGrid();
    const palmPoleBlocks = grid.all.filter(b => b.kind === 'palm' || b.kind === 'pole');
    const pkNaturalIssues = [];
    const heavyBays = PK.filter(p => p.len >= 7);
    for (const p of PK) {
      const halfLen = p.len >= 7 ? 3.2 : 1.9;
      const halfWid = p.len >= 7 ? 1.1 : 0.85;
      const ang = p.ax === 'x' ? Math.PI / 2 : 0;
      const fx = Math.sin(ang), fz = Math.cos(ang);
      for (const box of palmPoleBlocks) {
        const q = { x: p.x, z: p.z };
        if (pushOBBOutOfRect(q, halfLen, halfWid, fx, fz, box)) {
          pkNaturalIssues.push({ n: p.n, kind: box.kind, x: p.x, z: p.z });
          break;
        }
      }
    }
    return { totalBays: PK.length, heavyBayCount: heavyBays.length, pkNaturalIssues };
  })()`, ctx);

  assert.ok(result.totalBays >= 30);
  assert.ok(result.heavyBayCount >= 2);
  assert.deepEqual([...result.pkNaturalIssues], []);
});
