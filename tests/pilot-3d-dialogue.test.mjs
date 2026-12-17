import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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

test('world dialogue uses a flat camera-facing 2D card rather than 3D geometry',()=>{
  const renderer=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  assert.match(renderer,/new THREE\.Sprite\(material\)/);
  assert.doesNotMatch(renderer,/THREE\.ExtrudeGeometry/);
});
