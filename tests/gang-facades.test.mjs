import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';

test('La firma sigue las cuatro paredes reales y se retira al disolver',()=>{
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  let mark;
  const ctx={translate(){},rotate(){},transform(){},fillRect(){},strokeText(){},fillText(){}};
  const sync=new Function('THREE','GANGAS','document',
    src.slice(src.indexOf('function syncGangPaint'),src.indexOf('function syncBuildings'))+';return syncGangPaint;'
  )(THREE,{mark:()=>mark},{createElement:()=>({getContext:()=>ctx})});
  const group=new THREE.Group();
  group.position.set(10,0,-20);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(6,4,8));
  wall.position.y=2;
  group.add(wall);
  const b={w:8,d:10,id:'test'};
  for(const side of ['x','z'])for(const sign of [-1,1]){
    mark={tag:'SUR',side,sign,color:'#ff3300',offset:.5};
    sync(group,b,0);
    assert.equal(group.children.length,2);
    const mesh=group.children[1];
    assert.ok(Math.abs(mesh.position[side]-sign*(side==='x'?3.025:4.025))<.001);
    sync(group,b,0);
    assert.equal(group.children[1],mesh);
  }
  mark=null;
  sync(group,b,0);
  assert.deepEqual(group.children,[wall]);
});
