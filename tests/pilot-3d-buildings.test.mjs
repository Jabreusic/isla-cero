import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  BUILDING_SURFACES,
  classifyBuildingPartSurface,
  createBuildingTexturePack,
  applyBuilding3DShader
} from '../js/60-pilot-3d-buildings.mjs';
import {
  compileStaticMeshes,
  releaseCompiledMeshes
} from '../js/60-pilot-3d-model-compiler.mjs';

test('classifyBuildingPartSurface asigna superficies arquitectónicas coherentes por pieza y tipo de edificio', () => {
  assert.equal(classifyBuildingPartSurface('walls', 'home', '#e2c9a2'), 'stucco');
  assert.equal(classifyBuildingPartSurface('walls', 'corporate-tower', '#cbd5e1'), 'modern');
  assert.equal(classifyBuildingPartSurface('walls', 'workshop', '#94a3b8'), 'industrial');
  assert.equal(classifyBuildingPartSurface('roof-ridge', 'barrio', '#7f4f38'), 'roof');
  assert.equal(classifyBuildingPartSurface('apartment-window-0-0', 'residential-tower', '#345468'), 'glass');
  assert.equal(classifyBuildingPartSurface('front-door', 'home', '#78350f'), 'wood');
  assert.equal(classifyBuildingPartSurface('walls', 'barrio', '#d4c3a3', { central: true }), 'modern');
  assert.equal(classifyBuildingPartSurface('walls', 'barrio', '#d4c3a3', { kind: 'garage' }), 'industrial');
});

test('createBuildingTexturePack genera 4 canales arquitectónicos tileables con contraste rico', () => {
  const pack = createBuildingTexturePack(THREE, 128, 8);
  assert.equal(pack.image.width, 128);
  assert.equal(pack.image.height, 128);
  assert.equal(pack.wrapS, THREE.RepeatWrapping);
  assert.equal(pack.wrapT, THREE.RepeatWrapping);
  assert.equal(pack.anisotropy, 8);

  const data = pack.image.data;
  for (let ch = 0; ch < 4; ch++) {
    let min = 255, max = 0;
    for (let i = ch; i < data.length; i += 4) {
      if (data[i] < min) min = data[i];
      if (data[i] > max) max = data[i];
    }
    assert.ok(max - min > 70, `canal arquitectónico ${ch} debe tener relieve rico (${min}..${max})`);
  }
  pack.dispose();
});

test('applyBuilding3DShader inyecta texturizado tri-planar y relieve normalizado para cada superficie', () => {
  const pack = createBuildingTexturePack(THREE, 64, 4);
  for (const surface of BUILDING_SURFACES) {
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.phong.vertexShader,
      fragmentShader: THREE.ShaderLib.phong.fragmentShader
    };
    applyBuilding3DShader(shader, pack, surface);
    assert.match(shader.vertexShader, /varying vec3 vBldWorldPos;/);
    assert.match(shader.vertexShader, /vBldWorldNormal = normalize/);
    assert.match(shader.fragmentShader, /sampleBuildingTriplanar/);
    assert.match(shader.fragmentShader, /specularStrength \*= bSpecMod;/);
    assert.match(shader.fragmentShader, /normal = normalize\(normal \+ bViewPerturb\)/);
  }
  pack.dispose();
});

test('compileStaticMeshes preserva los shaders 3D de edificios al combinar mallas por superficie', () => {
  const pack = createBuildingTexturePack(THREE, 64, 4);
  const root = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);

  const makeMat = (color, surface) => {
    const mat = new THREE.MeshPhongMaterial({ color });
    const hook = shader => applyBuilding3DShader(shader, pack, surface);
    mat.userData.buildingSurface = surface;
    mat.userData.applyBuildingShader = hook;
    mat.onBeforeCompile = hook;
    mat.customProgramCacheKey = () => `isla-building-3d-${surface}-v1`;
    return mat;
  };

  const wallA = new THREE.Mesh(geo, makeMat('#d9b689', 'stucco'));
  const wallB = new THREE.Mesh(geo, makeMat('#c9a66b', 'stucco'));
  const roof = new THREE.Mesh(geo, makeMat('#624f46', 'roof'));
  root.add(wallA, wallB, roof);

  const res = compileStaticMeshes(root);
  assert.equal(res.sourceMeshCount, 3);
  assert.equal(res.batchCount, 2, 'estuco y techo deben compilarse en lotes separados preservando sus shaders');

  const surfaces = root.children
    .map(m => m.material.userData.buildingSurface)
    .sort();
  assert.deepEqual(surfaces, ['roof', 'stucco']);
  for (const mesh of root.children) {
    assert.equal(typeof mesh.material.onBeforeCompile, 'function');
    assert.equal(typeof mesh.material.userData.applyBuildingShader, 'function');
  }

  releaseCompiledMeshes(root);
  geo.dispose();
  pack.dispose();
});
