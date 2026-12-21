import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';

test('Niebla 3D · la planta crece, florece y desaparece al cosechar',()=>{
  const src=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const scene=new THREE.Scene(),frame={player:{x:4,z:12}};
  const plots=[{id:1,x:4,z:12,growth:0}];
  const sync=new Function('THREE','state','TRAPICHEO','groundYForPosition',
    src.slice(src.indexOf('const nieblaMeshes='),src.indexOf('function updateGroundItems('))+';return syncNieblaPlants;'
  )(THREE,{scene},{plots:()=>plots},()=>1.25);
  sync(frame);
  const pot=scene.children[0],plant=pot.children.at(-1),flower=plant.children.at(-1);
  assert.deepEqual(pot.position.toArray(),[4,1.25,12]);
  assert.equal(flower.visible,false);
  assert.ok(plant.scale.y<.5);
  plots[0].growth=1;
  sync(frame);
  assert.equal(scene.children.length,1);
  assert.equal(flower.visible,true);
  assert.equal(plant.scale.y,1);
  sync({...frame,insideRoom:true});
  assert.equal(pot.visible,false);
  plots.pop();
  sync(frame);
  assert.equal(scene.children.length,0);
});
