import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createVehicleRider} from '../js/60-pilot-3d-vehicles.mjs';

test('bicycle and motorcycle riders are Three meshes with the expected helmet',()=>{
  const bicycle=createVehicleRider(THREE,{t:'bici',k:2},true);
  const motorcycle=createVehicleRider(THREE,{t:'moto',k:1},false);

  assert.ok(bicycle.getObjectByName('rider-torso').isMesh);
  assert.ok(bicycle.getObjectByName('rider-arm-upper-1').isMesh);
  assert.equal(bicycle.getObjectByName('rider-helmet'),undefined);
  assert.equal(motorcycle.getObjectByName('rider-helmet').isMesh,true);
  assert.equal(motorcycle.getObjectByName('rider-visor').isMesh,true);
  assert.equal(bicycle.getObjectByName('rider-torso').material.color.getHexString(),'3a86ff');
  assert.equal(motorcycle.getObjectByName('rider-torso').material.color.getHexString(),'e63946');

  const bounds=new THREE.Box3().setFromObject(motorcycle);
  assert.ok(bounds.getSize(new THREE.Vector3()).y>1.5);
});
