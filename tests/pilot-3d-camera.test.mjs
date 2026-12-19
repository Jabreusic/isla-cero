import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {clamp,lerpAngle} from '../js/60-pilot-3d-camera.mjs';
import assert from 'node:assert/strict';
import {
  GTA_CAMERA_PRESETS,
  CAMERA_LIMITS,
  applyOrbitLookInput,
  clampCameraPitch,
  createFrustumCuller,
  getPreset,
  intersectSegmentOBB,
  clampSegmentToRoom,
  inferWorldFacing,
  resolveCardView,
  resolveSmartCamera,
  resolveTerrainCameraPosition
} from '../js/60-pilot-3d-camera.mjs';
import * as THREE from '../vendor/three/package/build/three.module.js';

test('el protagonista conserva ocho vistas al girar la cámara alrededor de él',()=>{
  const keys=[];
  for(let i=0;i<8;i++){
    const yaw=i*Math.PI/4;
    const moving=resolveCardView({x:0,z:0,camX:0,camZ:5,worldYaw:yaw,eightWay:true});
    const orbit=resolveCardView({x:0,z:0,camX:-5*Math.sin(yaw),camZ:5*Math.cos(yaw),worldYaw:0,eightWay:true});
    assert.equal(moving.key,orbit.key);
    assert.equal(moving.bk,[3,4,5].includes(i));
    keys.push(moving.key);
  }
  assert.deepEqual(keys,['f:1','df:1','s:1','db:1','b:1','db:-1','s:-1','df:-1']);
});

test('camera frustum rejects off-screen and behind-camera spheres but keeps intersecting bounds',()=>{
  const camera=new THREE.PerspectiveCamera(60,1,.1,100);
  camera.position.set(0,0,0);
  camera.lookAt(0,0,-1);
  camera.updateProjectionMatrix();
  const culler=createFrustumCuller(THREE);
  culler.update(camera);

  assert.equal(culler.intersectsSphere(0,0,-5,1),true);
  assert.equal(culler.intersectsSphere(30,0,-5,1),false);
  assert.equal(culler.intersectsSphere(0,0,5,1),false);
  assert.equal(culler.intersectsSphere(0,0,-.2,.2),true,
    'bounds crossing the near plane should remain visible');
});

test('outdoor simulation skips terrain beyond the character draw radius as the camera turns',()=>{
  const camera=new THREE.PerspectiveCamera(60,1,.1,200);
  const culler=createFrustumCuller(THREE);
  let samples=0;
  const terrain=()=>{samples++;return 0};
  for(let i=0;i<72;i++){
    const angle=i*Math.PI/36;
    const x=Math.sin(angle),z=Math.cos(angle);
    camera.position.set(-6*x,1.5,-6*z);
    camera.lookAt(0,1.5,0);
    culler.update(camera);
    assert.equal(culler.seesCharacter(30*x,30*z,terrain),false);
    assert.equal(samples,i*2);
    assert.equal(culler.seesCharacter(28*x,28*z,terrain),true);
    assert.equal(culler.seesCharacter(-20*x,-20*z,terrain),false);
  }
  camera.position.set(0,1.5,6);
  camera.lookAt(0,1.5,0);
  culler.update(camera,{x:0,z:0});
  assert.equal(culler.seesCharacter(0,-35,terrain),true);
  culler.update(camera,camera.position,true);
  assert.equal(culler.seesCharacter(0,-50,terrain),true);
});

test('a full orbit keeps the nearest exact hit for rotated and narrow obstacles',()=>{
  const pivot={x:0,y:2,z:0};
  const obstacles=Array.from({length:80},(_,i)=>({
    x:Math.sin(i)*(5+i),z:Math.cos(i)*(5+i),w:.2,d:8,y0:0,y1:6,rotationY:i*.7
  }));
  for(let i=0;i<360;i++){
    const yaw=i*Math.PI/180;
    const end={x:15*Math.sin(yaw),y:2,z:15*Math.cos(yaw)};
    let fraction=1;
    for(const box of obstacles)
      fraction=Math.min(fraction,intersectSegmentOBB(pivot,end,box,CAMERA_LIMITS.obstaclePad)??1);
    const result=resolveSmartCamera({pivot,yaw,pitch:0,desiredDistance:15,obstacles});
    assert.equal(result.targetDistance,Math.max(CAMERA_LIMITS.minClearanceDistance,15*fraction));
  }
});

test('2D card view follows the camera and preserves the character world facing',()=>{
  const front=resolveCardView({x:0,z:0,worldYaw:0,camX:0,camZ:5});
  const side=resolveCardView({x:0,z:0,worldYaw:0,camX:5,camZ:0});
  const back=resolveCardView({x:0,z:0,worldYaw:0,camX:0,camZ:-5});
  assert.equal(front.fm,'f');
  assert.equal(side.fm,'s');
  assert.equal(back.fm,'b');
  assert.notEqual(side.key,resolveCardView({
    x:0,z:0,worldYaw:0,camX:-5,camZ:0
  }).key,'opposite profiles must repaint with the mirrored frame');
  assert.ok(Math.abs(front.billboardYaw)<1e-8);
  assert.ok(Math.abs(back.billboardYaw-Math.PI)<1e-8);
});

test('world facing uses recent movement, then the sprite direction as its idle fallback',()=>{
  assert.ok(Math.abs(inferWorldFacing({x:1,z:0},{x:0,z:0})-Math.PI/2)<1e-8);
  assert.ok(Math.abs(inferWorldFacing({fm:'s',fx:-1},null,0)+Math.PI/2)<1e-8);
  assert.ok(Math.abs(inferWorldFacing({bk:true},null)-Math.PI)<1e-8);
});

test('GTA camera presets provide closer outdoor and indoor framing',()=>{
  const close=getPreset(0);
  const medium=getPreset(1);
  const far=getPreset(2);
  assert.equal(GTA_CAMERA_PRESETS.length,3);
  assert.ok(close.distance<medium.distance&&medium.distance<far.distance);
  assert.ok(medium.distance<7,'default GTA camera should be noticeably closer than 11.5m');
  assert.ok(close.indoorDistance<medium.indoorDistance&&medium.indoorDistance<far.indoorDistance);
  assert.equal(getPreset(3).id,close.id);
  assert.equal(getPreset(-1).id,far.id);
});

test('orbit pitch stays low enough to keep vertical sprite cards legible',()=>{
  const outdoor=clampCameraPitch(1.4);
  const indoor=clampCameraPitch(1.4,true);
  assert.ok(outdoor<CAMERA_LIMITS.maxPitch+1e-8);
  assert.ok(indoor<CAMERA_LIMITS.indoorMaxPitch+1e-8);
  assert.ok(Math.cos(outdoor)>.73,'outdoor camera must not flatten vertical cards');
  assert.ok(Math.cos(indoor)>.77,'indoor camera must not flatten vertical cards');
  assert.equal(clampCameraPitch(-1),CAMERA_LIMITS.minPitch);
});

test('right camera joystick rotates orbit and respects pitch limits',()=>{
  const rotated=applyOrbitLookInput(0,.3,{x:1,y:-1},.1);
  assert.ok(Math.abs(rotated.yaw+.21)<1e-8);
  assert.ok(Math.abs(rotated.pitch-.14)<1e-8);
  assert.equal(applyOrbitLookInput(0,.3,{x:0,y:0},.1).yaw,0);
  assert.equal(applyOrbitLookInput(0,.7,{x:0,y:1},.1).pitch,CAMERA_LIMITS.maxPitch);
});

test('smart blocking pulls camera in front of buildings and respects rotated footprints',()=>{
  const pivot={x:0,y:1.6,z:0};
  const building={x:0,z:4.5,w:4,d:2,y0:0,y1:4,rotationY:0};
  const blocked=resolveSmartCamera({
    pivot,yaw:0,pitch:.25,desiredDistance:6.2,currentDistance:6.2,
    delta:0,insideRoom:false,obstacles:[building],smartBlock:true
  });
  assert.equal(blocked.blocked,true);
  assert.ok(blocked.effectiveDistance<3.5,'camera should stop before hitting the building wall');
  assert.ok(blocked.effectiveDistance>=CAMERA_LIMITS.minClearanceDistance);
  assert.ok(blocked.position.z<3.5,'camera position must stay outside building');

  const unblocked=resolveSmartCamera({
    pivot,yaw:0,pitch:.25,desiredDistance:6.2,currentDistance:6.2,
    delta:0,insideRoom:false,obstacles:[building],smartBlock:false
  });
  assert.equal(unblocked.blocked,false);
  assert.ok(Math.abs(unblocked.effectiveDistance-6.2)<1e-6);

  // Rotated building hit check
  const rotated={x:3,z:3,w:6,d:1.5,y0:0,y1:4,rotationY:Math.PI/4};
  const hit=intersectSegmentOBB(pivot,{x:6,y:1.6,z:6},rotated,CAMERA_LIMITS.obstaclePad);
  assert.ok(hit!==null&&hit>0&&hit<1);
});

test('smart blocking clamps camera inside interior rooms and blocks on partition walls',()=>{
  const room={cx:10,cz:10,w:6,d:6,ceilingY:2.42};
  const pivot={x:10,y:1.45,z:10};
  const fraction=clampSegmentToRoom(pivot,{x:10,y:1.8,z:16},room);
  assert.ok(fraction<1,'ray exiting room should be clamped');

  const partition={x:10,z:11.8,w:4,d:.2,y0:0,y1:2.4,rotationY:0};
  const resolved=resolveSmartCamera({
    pivot,yaw:0,pitch:.3,desiredDistance:4.5,currentDistance:4.5,
    delta:0,insideRoom:true,room,obstacles:[partition],smartBlock:true
  });
  assert.equal(resolved.blocked,true);
  assert.ok(resolved.position.z<11.8,'camera should stay in front of interior partition wall');
  assert.ok(resolved.position.y<=room.ceilingY+1e-6,'camera must stay below ceiling');
});

test('ground clearance prevents camera from clipping underground and tilts lookAt upward',()=>{
  const resolved=resolveSmartCamera({
    pivot:{x:0,y:1.2,z:0},yaw:0,pitch:-.22,desiredDistance:7.5,currentDistance:7.5,
    delta:0,insideRoom:false,obstacles:[],smartBlock:true
  });
  assert.equal(resolved.groundClamped,true);
  assert.ok(resolved.position.y>=CAMERA_LIMITS.groundClearance-1e-6);
  assert.ok(resolved.lookAt.y>1.2,'low-angle ground clamp should tilt lookAt slightly upward');
});

test('terrain-aware camera rises above ridges between the player and camera',()=>{
  const target={x:0,y:1.6,z:0};
  const position={x:0,y:3,z:10};
  const terrain=(x,z)=>Math.max(0,6-Math.abs(z-5));
  const safe=resolveTerrainCameraPosition(position,target,terrain);
  const flat=resolveTerrainCameraPosition(position,target,()=>0);

  assert.ok(safe.y>position.y);
  assert.equal(flat.y,position.y);
  for(let i=1;i<=100;i++){
    const t=i/100;
    const z=target.z+(safe.z-target.z)*t;
    const rayY=target.y+(safe.y-target.y)*t;
    assert.ok(rayY>=terrain(0,z)+CAMERA_LIMITS.groundClearance-1e-8);
  }
});

test('spring-arm pulls in faster on obstacle than it eases back out when clear',()=>{
  const building={x:0,z:3.5,w:4,d:1.5,y0:0,y1:4,rotationY:0};
  const pullIn=resolveSmartCamera({
    pivot:{x:0,y:1.6,z:0},yaw:0,pitch:.2,desiredDistance:6.2,currentDistance:6.2,
    delta:.033,insideRoom:false,obstacles:[building],smartBlock:true
  });
  const easeOut=resolveSmartCamera({
    pivot:{x:0,y:1.6,z:0},yaw:0,pitch:.2,desiredDistance:6.2,currentDistance:2.2,
    delta:.033,insideRoom:false,obstacles:[],smartBlock:true
  });
  const pullDelta=6.2-pullIn.effectiveDistance;
  const easeDelta=easeOut.effectiveDistance-2.2;
  assert.ok(pullDelta>easeDelta,'pull-in speed must be significantly faster than ease-out');
});

test('al conducir se mira hacia la vía y al bajar se recupera la inclinación previa',()=>{
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const camera=new THREE.PerspectiveCamera();
  const scene={state:{camera,smartLock:true,cameraPresetIndex:1,cameraStick:{x:0,y:0},
      buildingColliders:[]},insideGroundFloorStructure:()=>false,
    CAMERA_LIMITS,getPreset,resolveSmartCamera,clampCameraPitch,lerpAngle,clamp,
    groundYForPosition:()=>0,positionCameraAboveTerrain:p=>p,
    orbitYaw:0,orbitPitch:1.18,orbitDistance:6.2,effectiveOrbitDistance:6.2,
    lastInsideRoom:false,orbitDrag:null,lastManualOrbitAt:0,recenterTargetYaw:null,
    orbitDestination:new THREE.Vector3(),orbitTarget:new THREE.Vector3(),
    lastPlayerPos:null,travelHeadingYaw:0,terrainCameraLift:0};
  runInNewContext(src.slice(src.indexOf('let walkingOrbit='),src.indexOf('function setProtagonist3D(')),scene);
  const frame={player:{x:0,z:0},riding:true,vehicleHeading:Math.PI/2};
  scene.updateOrbitCamera(frame,.016,3000);
  const direction=camera.getWorldDirection(new THREE.Vector3());
  assert.ok(camera.position.x<0&&direction.x>.94&&Math.abs(direction.y)<.3);
  scene.orbitPitch=1.15;
  for(let i=0;i<30;i++)scene.updateOrbitCamera(frame,.05,3100+i*50);
  assert.ok(scene.orbitPitch<.25);
  frame.riding=false;
  scene.updateOrbitCamera(frame,.016,5000);
  assert.equal(scene.orbitPitch,1.18);
  assert.equal(scene.orbitYaw,0);
});
