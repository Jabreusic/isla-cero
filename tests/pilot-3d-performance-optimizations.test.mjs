import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createFauna} from '../js/60-pilot-fauna.mjs';
import {releaseCompiledMeshes} from '../js/60-pilot-3d-model-compiler.mjs';

test('createFauna compiles static MeshPhongMaterial parts while keeping animated limbs grounded', () => {
  const materials = new Map();
  const phong = color => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshPhongMaterial({ color }));
    return materials.get(color);
  };

  for (const species of ['perro', 'gato', 'chivo', 'cangrejo', 'ave']) {
    const animal = { species, x: 0, z: 0, size: 1, mv: true };
    const model = createFauna(animal, phong);
    const meshes = [];
    model.root.traverse(child => { if (child.isMesh) meshes.push(child); });

    // Static head/body/eyes/ears/snout/collar collapse into 1 compiled mesh.
    const compiled = meshes.filter(mesh => mesh.userData.modelCompilerCacheKey);
    assert.equal(compiled.length, 1, `${species} should have 1 compiled static mesh`);
    assert.ok(meshes.length <= 10, `${species} should have <= 10 total meshes, got ${meshes.length}`);

    animal.z = 1;
    model.update(250, 0);
    const bounds = new THREE.Box3().setFromObject(model.root, true);
    assert.ok(Math.abs(bounds.min.y) < 0.01, `${species} min.y=${bounds.min.y}`);
    releaseCompiledMeshes(model.root);
  }
});

test('mergeSimpleGeometries merges multiple tube geometries into one indexed BufferGeometry', () => {
  const code = readFileSync(new URL('../js/60-pilot-3d.mjs', import.meta.url), 'utf8');
  const start = code.indexOf('function mergeSimpleGeometries(');
  const end = code.indexOf('function addStreetScenery(');
  assert.ok(start > 0 && end > start);

  const mergeSimpleGeometries = new Function('THREE', `
    ${code.slice(start, end)}
    return mergeSimpleGeometries;
  `)(THREE);

  const curveA = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 5, 0), new THREE.Vector3(5, 4.5, 0), new THREE.Vector3(10, 5, 0)
  );
  const curveB = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(10, 5, 0), new THREE.Vector3(15, 4.5, 0), new THREE.Vector3(20, 5, 0)
  );
  const gA = new THREE.TubeGeometry(curveA, 8, 0.018, 3, false);
  const gB = new THREE.TubeGeometry(curveB, 8, 0.018, 3, false);
  const expectedVerts = gA.getAttribute('position').count + gB.getAttribute('position').count;
  const expectedIndices = gA.index.count + gB.index.count;

  const merged = mergeSimpleGeometries([gA, gB], false);
  assert.ok(merged);
  assert.equal(merged.getAttribute('position').count, expectedVerts);
  assert.equal(merged.index.count, expectedIndices);
  assert.ok(merged.boundingSphere && merged.boundingSphere.radius > 9);
  merged.dispose();
});

test('updateLocalLights selects the 4 closest lights without allocating a sorted source array', () => {
  const code = readFileSync(new URL('../js/60-pilot-3d.mjs', import.meta.url), 'utf8');
  const start = code.indexOf('function updateLocalLights(');
  const end = code.indexOf('let terrainCameraLift=');
  assert.ok(start > 0 && end > start);

  const localLights = Array.from({ length: 4 }, () => new THREE.PointLight('#ffc987', 0, 16, 2));
  const state = {
    localLights,
    visibleInteriorBuilding: null,
    streetLamps: [
      { x: 10, y: 5, z: 0, color: '#ffc987', intensity: 8, distance: 20, flicker: 1 },
      { x: 2, y: 5, z: 0, color: '#ff0000', intensity: 8, distance: 20, flicker: 1 },
      { x: 6, y: 5, z: 0, color: '#00ff00', intensity: 8, distance: 20, flicker: 1 },
      { x: 4, y: 5, z: 0, color: '#0000ff', intensity: 8, distance: 20, flicker: 1 },
      { x: 8, y: 5, z: 0, color: '#ffffff', intensity: 8, distance: 20, flicker: 1 },
      { x: 50, y: 5, z: 0, color: '#111111', intensity: 8, distance: 20, flicker: 1 }
    ],
    uboxLights: [],
    parkLights: [],
    stationLights: [],
    trafficHeads: [],
    buildingWindowSources: []
  };

  const updateLocalLights = new Function('state', 'source', 'insideGroundFloorStructure', 'terrainHeightAt', `
    ${code.slice(start, end)}
    return updateLocalLights;
  `)(state, { trafficPhase: () => 'g' }, () => false, () => 0);

  updateLocalLights({ player: { x: 0, z: 0 }, upperFloor: false, vehicles: [] }, { cityLightsFactor: 1, night: 1, blackout: false }, 1000);
  assert.deepEqual(localLights.map(l => l.position.x), [2, 4, 6, 8]);
  assert.ok(localLights.every(l => l.intensity === 8));
});
