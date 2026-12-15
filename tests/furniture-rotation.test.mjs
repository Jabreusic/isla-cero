import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/37-model-editor-runtime.js',import.meta.url),'utf8');

test('quarter turns rotate asymmetric model colliders without changing their proportions',()=>{
  const window={ISLA_MODEL_DATA:{models:{'furniture:test':{
    bounds:{x:2,y:1,z:1},parts:[],colliders:[{position:{x:.5,y:.5,z:.1},size:{x:1,y:1,z:.5}}]
  }}}};
  runInContext(source,createContext({window}));
  const rect=rot=>window.ISLA_MODEL_COLLISION_RECTS('furniture:test',{x:0,z:0},{x:2,y:1,z:1},{rot})[0];
  const center=r=>({x:+((r.x0+r.x1)/2).toFixed(6),z:+((r.z0+r.z1)/2).toFixed(6),w:+(r.x1-r.x0).toFixed(6),d:+(r.z1-r.z0).toFixed(6)});
  assert.deepEqual(center(rect(0)),{x:.5,z:.1,w:1,d:.5});
  assert.deepEqual(center(rect(90)),{x:.1,z:-.5,w:.5,d:1});
  assert.deepEqual(center(rect(180)),{x:-.5,z:-.1,w:1,d:.5});
  assert.deepEqual(center(rect(270)),{x:-.1,z:.5,w:.5,d:1});
});
