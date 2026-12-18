import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {SEA_LEVEL,landBounds,beachHeight,createCoast,createOcean} from '../js/60-pilot-3d-ocean.mjs';
import {terrainHeightAt,terrainTilesNear} from '../js/60-pilot-3d-terrain.mjs';

const world={x0:-136,x1:148,z0:-196,z1:124};
const land=landBounds(world,[{...world,x0:103.5}]);

test('coastal tiles stop on the protected shoreline and preserve the full texture bounds',()=>{
  const tiles=terrainTilesNear(land,104,-85,100);
  assert.equal(Math.max(...tiles.map(t=>t.bounds.x1)),103.5);
  assert.equal(world.x1,148);
  assert.deepEqual(landBounds(world,[{...world,x0:38,z0:0}]),world);
  for(let z=world.z0;z<=world.z1;z++){
    assert.equal(beachHeight(land.x1,z,land),terrainHeightAt(land.x1,z));
    assert.ok(beachHeight(105.5,z,land)<SEA_LEVEL);
  }
});

test('coast closes around the island with upward faces and a submerged outer edge',()=>{
  const {geometry}=createCoast(THREE,land);
  const p=geometry.attributes.position;
  const point=i=>new THREE.Vector3().fromBufferAttribute(p,i);
  for(let i=0;i<5;i++)assert.ok(point(i).distanceTo(point(p.count-5+i))<1e-5);
  for(let i=0;i<p.count;i+=5){
    assert.ok(p.getY(i)>SEA_LEVEL);
    assert.ok(p.getY(i+4)<SEA_LEVEL);
  }
  const indices=geometry.index.array;
  for(let i=0;i<indices.length;i+=3){
    const a=point(indices[i]),b=point(indices[i+1]),c=point(indices[i+2]);
    assert.ok(b.sub(a).cross(c.sub(a)).y>=-1e-5);
  }
});

test('ocean uses the Three.js basic shader with animated displacement, foam and fog',()=>{
  const {mesh,uniforms}=createOcean(THREE,land,900);
  const shader={...THREE.ShaderLib.basic,uniforms:{}};
  mesh.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.uSeaTime,uniforms.uSeaTime);
  assert.match(shader.vertexShader,/transformed.y\+=/);
  assert.match(shader.fragmentShader,/float foam=/);
  assert.match(shader.fragmentShader,/#include <fog_fragment>/);
  assert.equal(mesh.position.y,SEA_LEVEL);
});
