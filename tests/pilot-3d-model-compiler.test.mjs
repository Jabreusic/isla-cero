import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  compileStaticMeshes,
  getModelCompilerStats,
  releaseCompiledMeshes
} from '../js/60-pilot-3d-model-compiler.mjs';

test('keeps all six sides of single-material boxes and allows independent facade fading',()=>{
  const root=new THREE.Group();
  const geometry=new THREE.BoxGeometry();
  const material=new THREE.MeshPhongMaterial();
  for(const side of ['west','west','east','roof']){
    const mesh=new THREE.Mesh(geometry,material);
    if(side==='roof')mesh.userData.exteriorRoof=true;
    else mesh.userData.exteriorShellSide=side;
    root.add(mesh);
  }
  assert.equal(compileStaticMeshes(root,()=>false,true).batchCount,3);
  assert.deepEqual(root.children.map(m=>m.userData.exteriorShellSide||'roof'),['west','east','roof']);
  assert.deepEqual(root.children.map(m=>m.geometry.attributes.position.count),[72,36,36]);
  assert.equal(root.children[2].userData.exteriorRoof,true);
  releaseCompiledMeshes(root);
});

function makeRoot(x, geometry, materials) {
  const root = new THREE.Group();
  root.position.x = x;
  const nested = new THREE.Group();
  nested.position.set(1, 0, 2);
  root.add(nested);
  for (const offset of [0, 2]) {
    const mesh = new THREE.Mesh(geometry, materials);
    mesh.position.x = offset;
    nested.add(mesh);
  }
  const transparent = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ transparent: true }));
  root.add(transparent);
  const preserved = new THREE.Mesh(geometry, materials);
  preserved.userData.keepSeparate = true;
  root.add(preserved);
  return { root, transparent, preserved };
}

test('compiles colored static model parts, reuses cached geometry, and keeps special meshes separate', () => {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const materials = ['#d1495b', '#00798c', '#edae49', '#30638e', '#003d5b', '#d1495b']
    .map(color => new THREE.MeshPhongMaterial({ color }));
  const first = makeRoot(10, geometry, materials);
  const firstResult = compileStaticMeshes(first.root, mesh => mesh.userData.keepSeparate);
  const compiledFirst = first.root.children.find(child => child.userData.modelCompilerCacheKey);

  assert.deepEqual(firstResult, { sourceMeshCount: 2, batchCount: 1 });
  assert.equal(compiledFirst.geometry.index, null);
  assert.equal(compiledFirst.geometry.getAttribute('position').count, 72);
  assert.equal(compiledFirst.geometry.getAttribute('color').count, 72);
  assert.ok(compiledFirst.material.vertexColors);
  assert.ok(Math.abs(compiledFirst.geometry.getAttribute('color').getX(0)
    - materials[0].color.r) < 1e-6);
  assert.equal(first.transparent.parent, first.root);
  assert.equal(first.preserved.parent, first.root);

  const hitsBefore = getModelCompilerStats().cacheHits;
  const second = makeRoot(80, geometry, materials);
  const secondResult = compileStaticMeshes(second.root, mesh => mesh.userData.keepSeparate);
  const compiledSecond = second.root.children.find(child => child.userData.modelCompilerCacheKey);
  assert.equal(secondResult.batchCount, 1);
  assert.equal(compiledSecond.geometry, compiledFirst.geometry);
  assert.equal(getModelCompilerStats().cacheHits, hitsBefore+1);

  releaseCompiledMeshes(first.root);
  releaseCompiledMeshes(second.root);
  assert.equal(getModelCompilerStats().activeReferences, 0);
});
