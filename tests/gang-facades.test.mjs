import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';

test('La firma sigue las cuatro paredes reales y se retira al disolver',()=>{
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  let mark;
  const stamps=[];
  let atlas=null;
  const ctx={translate(){},rotate(){},transform(){},fillRect(){},strokeText(){},fillText(){},scale(){},drawImage(...args){stamps.push(args)}};
  const sync=new Function('THREE','GANGAS','document',
    src.slice(src.indexOf('function syncGangPaint'),src.indexOf('function syncBuildings'))+';return syncGangPaint;'
  )(THREE,{mark:()=>mark,wallArt:()=>atlas},{createElement:()=>({getContext:()=>ctx})});
  const group=new THREE.Group();
  group.position.set(10,0,-20);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(6,4,8));
  wall.position.y=2;
  group.add(wall);
  const b={w:8,d:10,id:'test'};
  for(const side of ['x','z'])for(const sign of [-1,1]){
    mark={tag:'SUR',side,sign,color:'#ff3300',offset:.5,emblem:31};
    sync(group,b,0);
    assert.equal(group.children.length,2);
    const mesh=group.children[1];
    assert.ok(Math.abs(mesh.position[side]-sign*(side==='x'?3.025:4.025))<.001);
    sync(group,b,0);
    assert.equal(group.children[1],mesh);
  }
  atlas={};
  sync(group,b,0);
  assert.deepEqual(stamps[0].slice(0,5),[atlas,672,288,96,96]);
  mark.emblem=2;
  sync(group,b,0);
  assert.deepEqual(stamps[1].slice(0,5),[atlas,192,0,96,96]);
  mark=null;
  sync(group,b,0);
  assert.deepEqual(group.children,[wall]);
});
