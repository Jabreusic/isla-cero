import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const yieldSource=source.slice(source.indexOf('function npcYieldTarget('),source.indexOf('function navStep('));

test('one NPC yields sideways when two routes meet head on',()=>{
  const a={k:1,x:0,z:0,_nav:{dest:[3,0]}},b={k:2,x:1,z:0,_nav:{dest:[-3,0]}};
  const context=createContext({NP:[a,b],AM:[],pp:o=>[o.x,o.z]});
  runInContext(yieldSource,context);
  const yielding=runInContext('npcYieldTarget(NP[1],1,0,-3,0)',context);
  const priority=runInContext('npcYieldTarget(NP[0],0,0,3,0)',context);
  assert.equal(yielding[0],1);
  assert.notEqual(yielding[1],0);
  assert.equal(priority,null);
});
