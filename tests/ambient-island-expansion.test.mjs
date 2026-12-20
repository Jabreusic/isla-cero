import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createAmbientDetails} from '../js/60-pilot-3d-details.mjs';
import {terrainTilesNear} from '../js/60-pilot-3d-terrain.mjs';

function mockDocument() {
  const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }) });
  return {
    createElement: () => ({ width: 128, height: 128, getContext: () => ctx })
  };
}

test('all island regions receive biome-specific ambient props without invading roads or sidewalks', () => {
  const world = {
    bounds: { x0: -136, x1: 105, z0: -196, z1: 124 },
    roads: [
      { x0: -3.6, x1: 3.6, z0: -196, z1: 124 },
      { x0: 72.4, x1: 79.6, z0: -196, z1: 124 },
      { x0: -136, x1: 104, z0: -3.6, z1: 3.6 },
      { x0: -136, x1: 89, z0: -79.6, z1: -72.4 }
    ],
    sidewalks: [
      { x0: -6, x1: -3.6, z0: -112, z1: 38 },
      { x0: 3.6, x1: 6, z0: -112, z1: 38 }
    ],
    waterAreas: [
      { x0: 103.5, x1: 148, z0: -196, z1: 124 }
    ]
  };

  const prevDoc = globalThis.document;
  globalThis.document = mockDocument();
  try {
    const details = createAmbientDetails(THREE, world, () => 0, []);
    const regions = [
      { name: 'Barrio Sur', x: -16, z: 16 },
      { name: 'Distrito Central', x: 16, z: -60 },
      { name: 'Puerto Industrial', x: 56, z: 18 },
      { name: 'Costa Dorada', x: 88, z: -60 },
      { name: 'Valle Verde', x: -88, z: -60 },
      { name: 'Lomas del Oeste', x: -88, z: 20 },
      { name: 'Isla Mágica', x: -88, z: -150 },
      { name: 'Ensanche Sur', x: 18, z: 80 }
    ];

    const solidGeoTypes = new Set(['CylinderGeometry', 'IcosahedronGeometry', 'BoxGeometry', 'ConeGeometry', 'DodecahedronGeometry']);
    for (const region of regions) {
      const tiles = terrainTilesNear(world.bounds, region.x, region.z, 24);
      details.sync(tiles);
      let solidInstances = 0;
      let instancedBatches = 0;
      details.root.traverse(mesh => {
        if (!mesh.isMesh) return;
        if (mesh.isInstancedMesh) instancedBatches++;
        if (!solidGeoTypes.has(mesh.geometry?.type)) return;
        const count = mesh.isInstancedMesh ? mesh.count : 1;
        for (let i = 0; i < count; i++) {
          const m = new THREE.Matrix4();
          if (mesh.isInstancedMesh) mesh.getMatrixAt(i, m);
          else m.makeTranslation(mesh.position.x, mesh.position.y, mesh.position.z);
          const pos = new THREE.Vector3().setFromMatrixPosition(m);
          assert.ok(
            !world.roads.some(b => pos.x >= b.x0 && pos.x <= b.x1 && pos.z >= b.z0 && pos.z <= b.z1),
            `${region.name}: solid prop on road at (${pos.x.toFixed(1)}, ${pos.z.toFixed(1)})`
          );
          assert.ok(
            !world.sidewalks.some(b => pos.x >= b.x0 && pos.x <= b.x1 && pos.z >= b.z0 && pos.z <= b.z1),
            `${region.name}: solid prop on sidewalk at (${pos.x.toFixed(1)}, ${pos.z.toFixed(1)})`
          );
          solidInstances++;
        }
      });
      assert.ok(solidInstances >= 12, `${region.name} should have rich ambient props (got ${solidInstances})`);
      assert.ok(instancedBatches > 0, `${region.name} should batch repeated props into InstancedMesh`);
      const colliders = details.getColliders();
      assert.ok(colliders.length > 0, `${region.name} should expose colliders for solid ambient props`);
      for (const box of colliders) {
        assert.ok(box.x1 > box.x0 && box.z1 > box.z0, `${region.name}: invalid collider box`);
      }
      details.sync([]);
      assert.equal(details.getColliders().length, 0, `${region.name}: colliders must clear when tiles unload`);
    }

    // Verify specific prop kinds (cones, crates, rocks, barrels, barriers, planters, bollards) all emit colliders
    const allKinds = new Set();
    for (const region of regions) {
      details.sync(terrainTilesNear(world.bounds, region.x, region.z, 28));
      for (const box of details.getColliders()) allKinds.add(box.kind);
      details.sync([]);
    }
    for (const expected of ['cone', 'crate', 'rock', 'barrel', 'barrier', 'planter', 'bollard', 'tree', 'bush']) {
      assert.ok(allKinds.has(expected), `expected ambient collider kind "${expected}" (got: ${[...allKinds].join(', ')})`);
    }
    details.dispose();
  } finally {
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
  }
});
