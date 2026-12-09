import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/05-city.js',import.meta.url),'utf8');
const scenic=source.slice(source.indexOf('const SCENIC_BLOCKS='),source.indexOf('// Barrio Sur procedural houses'));

test('house footprints cannot cover the Barrio Sur park or court',()=>{
  const context=createContext({});runInContext(scenic,context);
  assert.equal(runInContext('sceneOverlap(-26,19,5,4)',context),true);
  assert.equal(runInContext('sceneOverlap(-26,26,5,4)',context),true);
  assert.equal(runInContext('sceneOverlap(32,32,4,4)',context),false);
});
