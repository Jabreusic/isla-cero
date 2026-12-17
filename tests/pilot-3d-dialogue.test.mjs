import test from 'node:test';
import assert from 'node:assert/strict';
import {activeSpeech,wrapSpeechLines} from '../js/60-pilot-3d-dialogue.mjs';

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

test('speech layout rejects invalid drawing inputs and dimensions',()=>{
  assert.throws(()=>wrapSpeechLines('texto',null),TypeError);
  assert.throws(()=>wrapSpeechLines('texto',{measureText(){}},0),RangeError);
});
