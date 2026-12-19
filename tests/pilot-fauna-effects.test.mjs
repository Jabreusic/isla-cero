import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createFauna} from '../js/60-pilot-fauna.mjs';

const material=color=>new THREE.MeshBasicMaterial({color});
test('la fauna terrestre apoya las patas en el plano local al caminar y descansar',()=>{
  for(const species of ['perro','gato','chivo','iguana','ave','gallo','cangrejo']){
    const animal={species,x:1,z:0,size:.82};
    const model=createFauna(animal,material);
    for(const state of ['roam','rest','sleep']){
      Object.assign(animal,{state,mv:state==='roam',z:animal.z+1});
      model.update(130,0);
      const bounds=new THREE.Box3().setFromObject(model.root,true);
      assert.ok(Math.abs(bounds.min.y)<.001,species+' '+state+' '+bounds.min.y);
      assert.equal(model.root.rotation.y,-Math.PI/2);
    }
  }
});

test('el transformador sigue la avería y las pisadas deforman la misma malla',()=>{
  const code=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const state={worldGroup:new THREE.Group(),poopObjects:new Map()};
  const update=new Function('THREE','state','material',`
    const source={isPilotPoint:()=>true},terrainHeightAt=()=>3,groundYForPosition=()=>3;
    const poopGeometry=new THREE.SphereGeometry(),boxGeometry=new THREE.BoxGeometry();
    const setCullBounds=()=>{};
    ${code.slice(code.indexOf('function box('),code.indexOf('function storefrontGlass('))}
    ${code.slice(code.indexOf('function updateTransformer('),code.indexOf('function setRgb('))}
    return frame=>{updateTransformer(frame,100);updatePoops(frame)};
  `)(THREE,state,material);
  const poop={id:'a',x:1,z:2},frame={damagedTransformer:{x:4,z:7},player:{x:1,z:2},poops:[poop]};
  update(frame);
  const group=state.poopObjects.get('a');
  assert.deepEqual(state.faultGroup.position.toArray(),[4,3,7]);
  assert.equal(group.scale.y,1);
  frame.damagedTransformer=null;
  poop.steppedNpcs=['Peatón'];
  update(frame);
  assert.equal(state.faultGroup.visible,false);
  assert.ok(group.scale.x>1&&group.scale.y<.2);
  poop.steppedNpcs=[];
  poop.steppedPlayer=true;
  update(frame);
  assert.ok(group.scale.y<.2);
});

import {computeAtmosphereState} from '../js/60-pilot-3d-atmosphere.mjs';

test('la iluminación se adapta progresivamente al entrar y salir',()=>{
  const code=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const state={protagonistLightingOverride:'live',sun:new THREE.DirectionalLight(),
    ambient:new THREE.HemisphereLight(),streetLamps:[],scene:{fog:new THREE.Fog(0)},
    renderer:{setClearColor(){}}};
  const update=new Function('state','THREE','computeAtmosphereState',`
    const insideGroundFloorStructure=f=>f.insideRoom;
    const buildingWindowLitMaterial={},ledDiffuserMaterial={},vehicleHeadlampMaterial={},
      vehicleTaillampMaterial={},trafficSignalMaterials={};
    ${code.slice(code.indexOf('function setRgb('),code.indexOf('function updateLocalLights('))}
    return updateLighting;
  `)(state,THREE,computeAtmosphereState);
  const outside={hour:22},inside={hour:22,insideRoom:true,roomPowered:true};
  const start=update(outside,0);
  const first=update(inside,16);
  const end=computeAtmosphereState(22,{insideRoom:true});
  for(const key of ['exposure','fogFar','hemiIntensity']){
    assert.ok(first[key]>Math.min(start[key],end[key])&&first[key]<Math.max(start[key],end[key]),key);
  }
  for(let i=1;i<=20;i++)update(inside,16+i*100);
  assert.ok(Math.abs(state.lightState.exposure-end.exposure)<.001);
  const exit=update(outside,2032);
  assert.ok(exit.exposure>end.exposure&&exit.exposure<start.exposure);
});
