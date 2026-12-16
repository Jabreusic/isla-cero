import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  computeAtmosphereState,
  computeStreetLampFlicker,
  computeWorldHorizon,
  createDistantBackdrop
} from '../js/60-pilot-3d-atmosphere.mjs';

test('day, twilight, and night lighting transitions smoothly with moonlight at night',()=>{
  const noon=computeAtmosphereState(12);
  const dusk=computeAtmosphereState(18);
  const midnight=computeAtmosphereState(0);

  assert.ok(noon.daylight>.95);
  assert.equal(noon.starOpacity,0);
  assert.ok(noon.keyIntensity>2.0);
  assert.ok(noon.fogFar>180,'noon fog should reveal distant horizon smoothly');

  assert.ok(dusk.twilight>.85,'sunset should trigger strong twilight');
  assert.ok(dusk.horizonColor[0]>dusk.horizonColor[2],'sunset horizon should be warm');

  assert.equal(midnight.daylight,0);
  assert.ok(midnight.night>.95);
  assert.ok(midnight.starOpacity>.9,'stars should be visible at midnight');
  assert.ok(midnight.keyIntensity>.35,'moonlight should keep night readable');
  assert.ok(midnight.hemiIntensity>=.82,'ambient fill should keep streets visible at night');
  assert.ok(midnight.fillIntensity>=.52,'secondary fill should soften dark building faces');
  assert.ok(midnight.cityLightsFactor>.9,'street/window lights should shine at midnight');
  assert.ok(midnight.exposure>noon.exposure,'night streets receive more exposure than daylight');
  assert.ok(midnight.hemiIntensity>1,'ambient light should reveal unlit buildings');
});

test('damaged street lamps flicker irregularly while healthy lamps stay steady',()=>{
  assert.equal(computeStreetLampFlicker(0,1,12),1);
  const flicker=Array.from({length:600},(_,i)=>
    computeStreetLampFlicker(.7,1,i/10));
  assert.ok(Math.min(...flicker)<.1,'damaged lamps should briefly cut out');
  assert.ok(Math.max(...flicker)>.7,'damaged lamps should recover between flickers');
});

test('distant silhouettes keep their colors beyond the local fog',()=>{
  const backdrop=createDistantBackdrop(THREE,{x0:-136,x1:104,z0:-196,z1:124});
  for(const name of ['hillNear','hillFar','skyline']){
    assert.equal(backdrop.materials[name].fog,false);
    assert.equal(backdrop.materials[name].toneMapped,false);
  }
  assert.ok(computeAtmosphereState(12).cloudColor.every(channel=>channel<.95));
});

test('blackout dims city artificial lights while preserving moonlight and interior fallback',()=>{
  const normalNight=computeAtmosphereState(22,{blackout:false});
  const blackoutNight=computeAtmosphereState(22,{blackout:true});

  assert.ok(blackoutNight.cityLightsFactor<normalNight.cityLightsFactor*.25);
  assert.ok(blackoutNight.keyIntensity>=.35,'moonlight remains active during blackout');

  const indoorNormal=computeAtmosphereState(22,{insideRoom:true,blackout:false});
  const indoorBlackout=computeAtmosphereState(22,{insideRoom:true,blackout:true});
  assert.ok(indoorNormal.hemiIntensity>indoorBlackout.hemiIntensity);
  assert.ok(indoorNormal.fillIntensity>indoorBlackout.fillIntensity);
});

test('horizon distance scales beyond the full city bounds',()=>{
  const barrio=computeWorldHorizon({x0:-38,x1:38,z0:-38,z1:38});
  const island=computeWorldHorizon({x0:-136,x1:104,z0:-196,z1:124});

  assert.equal(island.radius,200);
  assert.ok(island.fogNear>barrio.fogNear);
  assert.ok(island.fogFar>400,'fog must not hide districts at the city edge');
  assert.ok(island.cameraFar>island.fogFar);
  assert.ok(island.shelfInner>island.radius);
  assert.ok(island.seaRadius>island.radius+island.cameraFar);
});
