import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {batchStaticMeshes} from '../js/60-pilot-3d-batching.mjs';

test('batches matching opaque meshes in root-local space and preserves excluded meshes', () => {
  const root = new THREE.Group();
  root.position.set(12, 0, -4);
  const nested = new THREE.Group();
  nested.position.set(2, 0, 3);
  root.add(nested);
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial();
  const first = new THREE.Mesh(geometry, material);
  first.position.set(1, 0, 0);
  const second = new THREE.Mesh(geometry, material);
  second.position.set(4, 0, 0);
  nested.add(first, second);

  const transparent = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true }));
  const preserved = new THREE.Mesh(geometry, material);
  preserved.userData.preserve = true;
  root.add(transparent, preserved);
  root.updateMatrixWorld(true);
  const expected = [first, second].map(mesh => mesh.getWorldPosition(new THREE.Vector3()));

  const result = batchStaticMeshes(root, mesh => mesh.userData.preserve);
  root.updateMatrixWorld(true);
  const instances = root.children.find(child => child.isInstancedMesh);

  assert.deepEqual(result, { sourceMeshCount: 2, batchCount: 1 });
  assert.ok(instances);
  assert.equal(instances.count, 2);
  assert.equal(transparent.parent, root);
  assert.equal(preserved.parent, root);
  for (let index = 0; index < instances.count; index++) {
    const matrix = new THREE.Matrix4();
    instances.getMatrixAt(index, matrix);
    const actual = new THREE.Vector3().setFromMatrixPosition(matrix);
    root.localToWorld(actual);
    assert.ok(expected.some(position => position.distanceTo(actual) < 1e-6));
  }
});
