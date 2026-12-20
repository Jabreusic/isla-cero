import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  INTERIOR_FLOOR_KINDS,
  classifyInteriorFloorKind,
  createInteriorFloorTexturePack,
  applyInteriorFloorShader,
  floorSurface
} from '../js/72-interior-surfaces.mjs';

test('classifyInteriorFloorKind clasifica madera, mármol, cerámica, terracota y hormigón', () => {
  assert.equal(classifyInteriorFloorKind('wood'), INTERIOR_FLOOR_KINDS.wood);
  assert.equal(classifyInteriorFloorKind('marble'), INTERIOR_FLOOR_KINDS.marble);
  assert.equal(classifyInteriorFloorKind('terracotta'), INTERIOR_FLOOR_KINDS.terracotta);
  assert.equal(classifyInteriorFloorKind('concrete'), INTERIOR_FLOOR_KINDS.concrete);
  assert.equal(classifyInteriorFloorKind('cement'), INTERIOR_FLOOR_KINDS.concrete);
  assert.equal(classifyInteriorFloorKind('tile'), INTERIOR_FLOOR_KINDS.ceramic);
  assert.equal(classifyInteriorFloorKind('check'), INTERIOR_FLOOR_KINDS.ceramic);
});

test('createInteriorFloorTexturePack genera 4 canales tileables con relieve rico', () => {
  const pack = createInteriorFloorTexturePack(128, 8);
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
    assert.ok(max - min > 70, `canal interior ${ch} debe tener detalle rico (${min}..${max})`);
  }
  pack.dispose();
});

test('floorSurface genera geometría con atributo aFloorKind y material Phong 3D texturizado', () => {
  const mesh = floorSurface({
    cx: 0, cz: 0, w: 8, d: 6, fl: 'tile',
    zones: [
      { x: -4, z: -3, w: 4, d: 3, floorType: 'wood', floorCol: '#b38052' },
      { x: 0, z: -3, w: 4, d: 3, floorType: 'marble', floorCol: '#e2e8f0' },
      { x: -4, z: 0, w: 4, d: 3, floorType: 'terracotta' },
      { x: 0, z: 0, w: 4, d: 3, floorType: 'concrete' }
    ]
  });
  const kindsAttr = mesh.geometry.getAttribute('aFloorKind');
  assert.ok(kindsAttr, 'la geometría del piso debe incluir el atributo aFloorKind');
  assert.equal(kindsAttr.count, mesh.geometry.getAttribute('position').count);

  const seenKinds = new Set(kindsAttr.array);
  for (const expected of [
    INTERIOR_FLOOR_KINDS.grout,
    INTERIOR_FLOOR_KINDS.wood,
    INTERIOR_FLOOR_KINDS.marble,
    INTERIOR_FLOOR_KINDS.terracotta,
    INTERIOR_FLOOR_KINDS.concrete
  ]) {
    assert.ok(seenKinds.has(expected), `debe incluir zona de tipo ${expected}`);
  }

  assert.equal(mesh.material.isMeshPhongMaterial, true);
  assert.equal(mesh.material.vertexColors, true);
  assert.equal(typeof mesh.material.onBeforeCompile, 'function');

  const shader = {
    uniforms: {},
    vertexShader: THREE.ShaderLib.phong.vertexShader,
    fragmentShader: THREE.ShaderLib.phong.fragmentShader
  };
  applyInteriorFloorShader(shader, createInteriorFloorTexturePack(64, 4));
  assert.match(shader.vertexShader, /attribute float aFloorKind;/);
  assert.match(shader.fragmentShader, /sampleInteriorFloorChannel/);
  assert.match(shader.fragmentShader, /specularStrength \*= fSpec;/);
  assert.match(shader.fragmentShader, /normal = normalize\(normal \+ fViewPerturb\)/);

  mesh.geometry.dispose();
  mesh.material.dispose();
});
