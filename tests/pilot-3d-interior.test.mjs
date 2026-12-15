import test from 'node:test';
import assert from 'node:assert/strict';
import {buildingEntryWallSections,interiorWallSections,interiorObjectPose} from '../js/60-pilot-3d-interior.mjs';

test('a building entry leaves a clear opening while keeping the facade header',()=>{
  const sections=buildingEntryWallSections({
    center:{x:0,y:1.8,z:0},size:{x:8,y:3.2,z:.2},openingWidth:1.6,openingHeight:2.2
  });
  assert.equal(sections.length,3);
  assert.deepEqual(sections.map(section=>section.w),[3.2,3.2,1.6]);
  assert.equal(sections[0].h,3.2);
  assert.equal(sections[2].h,1);
  assert.ok(Math.abs(sections[2].y-2.9)<1e-9);
});

test('the orbital room opens only the wall facing its registered entrance',()=>{
  const centers={north:[20,33],south:[20,27],east:[24,30],west:[16,30]};
  for(const side of Object.keys(centers)){
    const sections=interiorWallSections({cx:20,cz:30,w:8,d:6,entrySide:side,dw:2});
    const blocks=([x,z])=>sections.some(w=>w.y-w.h/2<1&&w.y+w.h/2>1
      &&Math.abs(x-w.x)<w.w/2+.01&&Math.abs(z-w.z)<w.d/2+.01);
    assert.equal(sections.length,6);
    assert.equal(blocks(centers[side]),false,`${side} door should be open`);
    for(const other of Object.keys(centers)){
      if(other!==side)assert.equal(blocks(centers[other]),true,`${other} wall should stay closed`);
    }
  }
});

test('rotated furniture matches its saved floor footprint after the group turns',()=>{
  const pose=interiorObjectPose({w:2.4,d:.8,h:1.1,rot:90});
  assert.deepEqual(pose.bounds,{x:.8,y:1.1,z:2.4});
  assert.equal(pose.rotationY,Math.PI/2);
});
