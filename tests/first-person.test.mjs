import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as THREE from '../vendor/three/package/build/three.module.js';
import * as cameraTools from '../js/60-pilot-3d-camera.mjs';
import {ContextualInteractionRegistry} from '../js/74-contextual-interactions.mjs';

function setup(){
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const state={camera:new THREE.PerspectiveCamera(),orbitCamera:true,cameraPresetIndex:1,
    cameraStick:{x:0,y:0},buildingColliders:[],roomGroundY:4,interiorWallColliders:[]};
  const scene={...cameraTools,state,insideGroundFloorStructure:()=>false,
    groundYForPosition:()=>2,positionCameraAboveTerrain:p=>p,
    orbitYaw:0,orbitPitch:.34,orbitDistance:2.2,effectiveOrbitDistance:1,
    lastInsideRoom:false,lastPlayerPos:null,recenterTargetYaw:null,
    orbitDestination:new THREE.Vector3(),orbitTarget:new THREE.Vector3()};
  runInNewContext(src.slice(src.indexOf('function aimScore('),src.indexOf('async function ensureProtagonistDevTools')),scene);
  return scene;
}

test('el zoom manual activa la vista a los ojos, se conserva al entrar y sale al alejar',()=>{
  const s=setup(),frame={player:{x:1,z:3}};
  const update=()=>s.updateOrbitCamera(frame,.016,100);
  update();
  assert.deepEqual(s.state.camera.position.toArray(),[1,3.55,3]);
  frame.upperFloor=true;
  frame.roomId='room';
  update();
  assert.equal(s.state.firstPerson,true);
  assert.equal(s.state.camera.position.y,5.55);
  s.orbitDistance+=.01;
  update();
  assert.equal(s.state.firstPerson,false);
  assert.ok(s.state.camera.position.z>3);
});

test('la mira selecciona al frente, descarta objetivos fuera de alcance y vuelve a la prioridad habitual',async()=>{
  const s=setup(),player={x:0,z:0};
  s.updateOrbitCamera({player},.016,100);
  const registry=new ContextualInteractionRegistry();
  const used=[];
  for(const [id,x,z,priority] of [['frente',0,-1,0],['detrás',0,1,10],['lejos',3,0,20]]){
    registry.register({id,x,y:.8,z,priority,primaryAction:()=>used.push(id)});
  }
  registry.update(0,{player});
  registry.setAim(s.aimScore);
  await registry.execute();
  assert.deepEqual(used,['frente']);
  s.orbitYaw=-Math.PI/2;
  assert.equal(await registry.execute(),false);
  registry.setAim(s.aimScore);
  assert.equal(registry.selected,null);
  registry.setAim(null);
  assert.equal(registry.selectedId,'detrás');
});

test('rueda y pellizco controlan la vista sin ejecutar acciones al arrastrar',()=>{
  const s=setup(),handlers={},used=[];
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  s.state.active=true;
  Object.assign(s,{orbitDistance:5,activePointers:new Map(),performance,
    canvas:{style:{},setPointerCapture(){},addEventListener(type,fn){handlers[type]=fn}},
    window:{ISLA_CONTEXTUAL_INTERACTIONS:{selected:{primaryAvailable:true}},
      ISLA_CONTEXTUAL_RUNTIME:{execute:name=>used.push(name)}}});
  const start=src.indexOf("canvas.addEventListener('pointerdown'");
  runInNewContext(src.slice(start,src.indexOf("addEventListener('blur'",start)),s);
  function send(type,x=0,id=1){
    handlers[type]({type,pointerId:id,button:0,pointerType:'touch',clientX:x,clientY:0,
      deltaY:x,preventDefault(){}});
    s.updateOrbitCamera({player:{x:0,z:0}},.016,100);
  }
  send('wheel',-500);
  assert.equal(s.state.firstPerson,true);
  send('pointerdown');send('pointerup');
  send('pointerdown');send('pointermove',40);send('pointerup',40);
  send('wheel',1);
  assert.equal(s.state.firstPerson,false);
  send('pointerdown');send('pointerdown',100,2);send('pointermove',150,2);
  assert.equal(s.state.firstPerson,true);
  send('pointermove',140,2);
  assert.equal(s.state.firstPerson,false);
  send('pointerup',140,2);send('pointerup');
  assert.deepEqual(used,['primary']);
});
