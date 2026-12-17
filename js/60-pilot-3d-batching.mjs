import * as THREE from '../vendor/three/package/build/three.module.js';

export function batchStaticMeshes(root, exclude = () => false) {
  root.updateMatrixWorld(true);
  const rootInverse = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const batches = new Map();
  root.traverse(mesh => {
    if (!mesh.isMesh || mesh.isInstancedMesh || exclude(mesh)) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.some(material => !material || material.transparent || material.opacity < 1)) return;
    const key = `${mesh.geometry.uuid}:${materials.map(material => material.uuid).join(',')}:${mesh.renderOrder}`;
    let batch = batches.get(key);
    if (!batch) {
      batch = { geometry: mesh.geometry, material: mesh.material, renderOrder: mesh.renderOrder, meshes: [] };
      batches.set(key, batch);
    }
    batch.meshes.push(mesh);
  });

  let sourceMeshCount = 0;
  let batchCount = 0;
  for (const batch of batches.values()) {
    if (batch.meshes.length < 2) continue;
    const instances = new THREE.InstancedMesh(batch.geometry, batch.material, batch.meshes.length);
    instances.renderOrder = batch.renderOrder;
    const matrix = new THREE.Matrix4();
    for (let index = 0; index < batch.meshes.length; index++) {
      const mesh = batch.meshes[index];
      matrix.multiplyMatrices(rootInverse, mesh.matrixWorld);
      instances.setMatrixAt(index, matrix);
      mesh.parent.remove(mesh);
    }
    instances.instanceMatrix.needsUpdate = true;
    instances.computeBoundingSphere();
    root.add(instances);
    sourceMeshCount += batch.meshes.length;
    batchCount++;
  }
  return { sourceMeshCount, batchCount };
}
