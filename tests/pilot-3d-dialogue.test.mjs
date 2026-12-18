import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {activeSpeech,vehicleSpeech,wrapSpeechLines} from '../js/60-pilot-3d-dialogue.mjs';

test('active speech requires non-empty text and an unexpired game-time deadline',()=>{
  assert.equal(activeSpeech({speechText:'  Hola  ',speechExpiresAt:8},7),'Hola');
  assert.equal(activeSpeech({speechText:'Hola',speechExpiresAt:7},7),'');
  assert.equal(activeSpeech({speechText:'',speechExpiresAt:8},7),'');
  assert.equal(activeSpeech({speechText:'Hola',speechExpiresAt:8},NaN),'');
});

test('speech text wraps into the configured number of lines and signals truncation',()=>{
  const context={measureText:text=>({width:text.length})};
  assert.deepEqual(wrapSpeechLines('uno dos tres cuatro',context,7,3),
    ['uno dos','tres','cuatro']);
  assert.deepEqual(wrapSpeechLines('uno dos tres cuatro cinco',context,7,2),
    ['uno dos','tres…']);
});

test('vehicles expose timed lines and speech while stopped in traffic',()=>{
  assert.deepEqual(vehicleSpeech({sh:'¡Cuidado!',sht:8},7),
    {text:'¡Cuidado!',expiresAt:8});
  assert.deepEqual(vehicleSpeech({wait:2.5,hold:3,say:'¡Se dañó el carro!'},7),
    {text:'¡Se dañó el carro!',expiresAt:8});
  assert.deepEqual(vehicleSpeech({wait:2.5,k:1},7),
    {text:'¡Muévete, mano!',expiresAt:8});
  assert.equal(vehicleSpeech({wait:1},7),null);
  assert.equal(vehicleSpeech({},7),null);
});

test('speech layout rejects invalid drawing inputs and dimensions',()=>{
  assert.throws(()=>wrapSpeechLines('texto',null),TypeError);
  assert.throws(()=>wrapSpeechLines('texto',{measureText(){}},0),RangeError);
});

const renderer=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
test('speech uses the camera-facing sprite shader and pivots at the painted tail',()=>{
  const factory=renderer.slice(renderer.indexOf('function createSpeechCard('),
    renderer.indexOf('function acquireSpeechCard('));
  const {group}=runInNewContext(factory+';createSpeechCard()',{
    THREE,document:{createElement:()=>({getContext:()=>({})})},setCullBounds(){}
  });
  assert.ok(group.isSprite && group.material.isSpriteMaterial);
  assert.equal(group.material.depthTest,true);
  assert.equal(group.material.depthWrite,false);
  assert.deepEqual(group.center.toArray(),[.5,7/128]);
});

test('speech follows the rendered speaker and disappears when the speaker leaves',()=>{
  const npc={sh:'Hola',sht:8,x:4,z:18};
  const position=new THREE.Vector3(3,.91,16);
  const state={characterCards:new Map([[npc,{sprite:{position}}]]),
    animalCards:new Map(),dialogueCards:new Map(),scene:new THREE.Scene()};
  const update=runInNewContext(renderer.slice(renderer.indexOf('function updateSpeechCards('),
    renderer.indexOf('function updatePoops('))+';updateSpeechCards',{
    state,activeSpeech,acquireSpeechCard:()=>({group:new THREE.Sprite()}),
    cameraSees:()=>true,paintSpeechCard(){},releaseSpeechCard(){}
  });
  const frame={worldTime:7,player:{x:0,z:0},vehicles:[],npcs:[npc],animals:[]};
  update(frame);
  const bubble=state.dialogueCards.get(npc).group;
  assert.equal(bubble.position.x,3);
  position.z=17;
  update(frame);
  assert.equal(bubble.position.z,17);
  state.characterCards.clear();
  update(frame);
  assert.equal(state.dialogueCards.size,0);
});
