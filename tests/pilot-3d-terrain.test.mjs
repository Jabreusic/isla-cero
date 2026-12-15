import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  createTerrainGeometry,
  terrainHeightAt
} from '../js/60-pilot-3d-terrain.mjs';

test('terrain profile raises the western highlands and keeps the eastern coast low',()=>{
  const barrio=terrainHeightAt(0,0);
  const lomas=terrainHeightAt(-88,0);
  const valle=terrainHeightAt(-105,-68);
  const bahia=terrainHeightAt(76,-154);

  assert.ok(lomas>barrio+3);
  assert.ok(valle>lomas);
  assert.ok(bahia<barrio);
  assert.throws(()=>terrainHeightAt(NaN,0),TypeError);
});

test('terrain mesh samples smooth elevations and produces usable normals and bounds',()=>{
  const geometry=createTerrainGeometry(THREE,
    {x0:-136,x1:104,z0:-196,z1:124},4);
  const positions=geometry.getAttribute('position');
  const heights=Array.from({length:positions.count},(_,i)=>positions.getZ(i));
  const normals=geometry.getAttribute('normal');

  assert.ok(Math.max(...heights)-Math.min(...heights)>8);
  assert.ok(normals.getY(0)>0);
  assert.ok(geometry.boundingSphere.radius>0);
  geometry.dispose();
});

test('terrain geometry rejects invalid bounds and resolution',()=>{
  assert.throws(()=>createTerrainGeometry(THREE,null),RangeError);
  assert.throws(()=>createTerrainGeometry(THREE,
    {x0:1,x1:0,z0:0,z1:1}),RangeError);
  assert.throws(()=>createTerrainGeometry(THREE,
    {x0:0,x1:1,z0:0,z1:1},0),RangeError);
});
