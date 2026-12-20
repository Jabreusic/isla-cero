import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  PROP_SURFACES,
  classifyVehiclePartSurface,
  classifyObjectPartSurface,
  createPropTexturePack,
  applyProp3DShader
} from '../js/60-pilot-3d-props.mjs';
import {
  compileStaticMeshes,
  releaseCompiledMeshes
} from '../js/60-pilot-3d-model-compiler.mjs';

test('classifyVehiclePartSurface clasifica carrocería, cromo, goma, tapicería y faros', () => {
  assert.equal(classifyVehiclePartSurface('hood', '#d1495b'), 'carpaint');
  assert.equal(classifyVehiclePartSurface('body', '#2563eb'), 'carpaint');
  assert.equal(classifyVehiclePartSurface('front-bumper', '#46505a'), 'metal');
  assert.equal(classifyVehiclePartSurface('door-handle-1', '#46505a'), 'metal');
  assert.equal(classifyVehiclePartSurface('hover-pod-1-1', '#202e39'), 'rubber');
  assert.equal(classifyVehiclePartSurface('seat-front-1', '#825847'), 'fabric');
  assert.equal(classifyVehiclePartSurface('headlamp-1', '#fff4b1'), 'emissive');
  assert.equal(classifyVehiclePartSurface('hover-emitter-1--1', '#5be7ef'), 'emissive');
});

test('classifyObjectPartSurface clasifica objetos urbanos, puestos y mobiliario', () => {
  assert.equal(classifyObjectPartSurface('bench-slat', 'outdoor:park-bench', '#8b5a2b'), 'propwood');
  assert.equal(classifyObjectPartSurface('hydrant-body', 'outdoor:hydrant', '#dc2626'), 'metal');
  assert.equal(classifyObjectPartSurface('planter-base', 'outdoor:planter', '#94a3b8'), 'propstone');
  assert.equal(classifyObjectPartSurface('awning-top', 'outdoor:market-stall', '#ef4444'), 'fabric');
  assert.equal(classifyObjectPartSurface('trash-bin', 'sanitation:street-bin', '#334155'), 'rubber');
  assert.equal(classifyObjectPartSurface('screen-0', 'furniture:laptop', '#38bdf8'), 'emissive');
});

test('createPropTexturePack genera 4 canales tileables con relieve rico', () => {
  const pack = createPropTexturePack(THREE, 128, 8);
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
    assert.ok(max - min > 70, `canal de vehículo/objeto ${ch} debe tener contraste rico (${min}..${max})`);
  }
  pack.dispose();
});

test('applyProp3DShader inyecta tri-planar en espacio métrico local (sin deslizamiento al moverse)', () => {
  const pack = createPropTexturePack(THREE, 64, 4);
  for (const surface of PROP_SURFACES) {
    const shader = {
      uniforms: {},
      vertexShader: THREE.ShaderLib.phong.vertexShader,
      fragmentShader: THREE.ShaderLib.phong.fragmentShader
    };
    applyProp3DShader(shader, pack, surface);
    assert.match(shader.vertexShader, /varying vec3 vPropLocalPos;/);
    assert.match(shader.vertexShader, /vPropLocalPos = transformed \* pScale;/);
    assert.match(shader.fragmentShader, /samplePropTriplanar/);
    assert.match(shader.fragmentShader, /totalEmissiveRadiance \+= pEmissiveBoost;/);
    assert.match(shader.fragmentShader, /specularStrength \*= pSpecMod;/);
    assert.match(shader.fragmentShader, /normal = normalize\(normal \+ pViewPerturb\)/);
  }
  pack.dispose();
});

test('compileStaticMeshes preserva los shaders 3D de vehículos y props en lotes compilados', () => {
  const pack = createPropTexturePack(THREE, 64, 4);
  const root = new THREE.Group();
  const geo = new THREE.BoxGeometry(1, 1, 1);

  const makeMat = (color, surface) => {
    const mat = new THREE.MeshPhongMaterial({ color });
    const hook = shader => applyProp3DShader(shader, pack, surface);
    mat.userData.buildingSurface = surface;
    mat.userData.applyBuildingShader = hook;
    mat.onBeforeCompile = hook;
    mat.customProgramCacheKey = () => `isla-surface-3d-${surface}-v1`;
    return mat;
  };

  root.add(
    new THREE.Mesh(geo, makeMat('#e63946', 'carpaint')),
    new THREE.Mesh(geo, makeMat('#1d3557', 'carpaint')),
    new THREE.Mesh(geo, makeMat('#46505a', 'metal')),
    new THREE.Mesh(geo, makeMat('#202e39', 'rubber'))
  );

  const res = compileStaticMeshes(root);
  assert.equal(res.sourceMeshCount, 4);
  assert.equal(res.batchCount, 3);
  assert.deepEqual(
    root.children.map(m => m.material.userData.buildingSurface).sort(),
    ['carpaint', 'metal', 'rubber']
  );

  releaseCompiledMeshes(root);
  geo.dispose();
  pack.dispose();
});
