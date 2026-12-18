import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  createTerrainGeometry,
  createTerrainTileGeometry,
  terrainTilesNear,
  terrainHeightAt,
  terrainFootprintRange,
  terrainVehiclePose,
  entryHeightAt,planBuildingSteps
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

test('elevated entrances receive steps facing the door and ground-level entrances do not',()=>{
  const flat=()=>2;
  assert.equal(planBuildingSteps(0,0,6,4,0,2,flat),null);
  const north=planBuildingSteps(0,0,6,4,0,3,flat);
  const east=planBuildingSteps(0,0,6,4,Math.PI/2,3,(x,z)=>2+.1*x);
  assert.ok(north.steps.length>=4);
  assert.ok(east.steps.length>=1);
  assert.ok(north.steps[0].distance>2);
  assert.ok(north.steps.at(-1).top>=flat()-.25);
});

test('vehicles follow a slope without burying the front contact points',()=>{
  const height=(x,z)=>2+.12*x+.08*z;
  const pose=terrainVehiclePose(0,0,2,5,0,height);
  assert.ok(pose.pitch<0);
  assert.ok(pose.roll>0);
  for(const x of [-.84,.84])for(const z of [-2.1,2.1]){
    const contactY=pose.height+x*Math.tan(pose.roll)-z*Math.tan(pose.pitch);
    assert.ok(contactY>=height(x,z)-.001);
  }
});

test('building foundation spans the highest and lowest footprint samples',()=>{
  const range=terrainFootprintRange(0,0,8,6,Math.PI/4,(x,z)=>3+.2*x-.1*z);
  assert.ok(range.max>3);
  assert.ok(range.min<3);
  assert.ok(range.max-range.min>.5);
});

test('terrain streaming selects nearby tiles and keeps shared texture seams aligned',()=>{
  const world={x0:0,x1:96,z0:0,z1:96};
  const near=terrainTilesNear(world,8,8,34,32);
  assert.ok(near.length<9);
  assert.ok(near.some(tile=>tile.key==='0:0'));
  assert.ok(!near.some(tile=>tile.key==='2:2'));
  const left=createTerrainTileGeometry(THREE,{x0:0,x1:32,z0:0,z1:32},world,4);
  const right=createTerrainTileGeometry(THREE,{x0:32,x1:64,z0:0,z1:32},world,4);
  const a=left.getAttribute('uv'),b=right.getAttribute('uv');
  assert.equal(a.getX(8),b.getX(0));
  assert.equal(a.getY(8),b.getY(0));
  left.dispose();right.dispose();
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

test('stairs match the landing and tread heights in all four orientations',()=>{
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const plan=planBuildingSteps(7,10,6,4,yaw,3,()=>2);
    const access={cx:7,cz:10,c,s,base:3,front:2,plan};
    const sample=(d,side=0)=>entryHeightAt(access,7+s*d+c*side,10+c*d-s*side);
    assert.equal(sample(2.3),3.04);
    for(const step of plan.steps)assert.equal(sample(step.distance),step.top+.04);
    assert.equal(sample(2.3,2),null);
    assert.equal(sample(6),null);
  }
});
