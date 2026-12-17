import test from 'node:test';
import assert from 'node:assert/strict';
import {
  characterRepaintInterval,
  interpolateCharacterPosition,
  shouldRepaintCharacter
} from '../js/60-pilot-3d-character-visuals.mjs';

test('position smoothing is time-based and snaps after teleport-sized changes',()=>{
  const oneStep={renderPosition:{x:0,z:0}};
  const twoSteps={renderPosition:{x:0,z:0}};

  interpolateCharacterPosition(oneStep,3,2,.05);
  interpolateCharacterPosition(twoSteps,3,2,.025);
  interpolateCharacterPosition(twoSteps,3,2,.025);
  assert.ok(Math.abs(oneStep.renderPosition.x-twoSteps.renderPosition.x)<1e-10);
  assert.ok(Math.abs(oneStep.renderPosition.z-twoSteps.renderPosition.z)<1e-10);

  const teleported=interpolateCharacterPosition(oneStep,20,5,.016);
  assert.deepEqual(teleported,{x:20,z:5});
});

test('character repaint LOD prioritizes animated and nearby actors at 30 and 60 FPS',()=>{
  const at60=1000/60,at30=1000/30;
  assert.equal(characterRepaintInterval(8,true,at60),at60);
  assert.equal(characterRepaintInterval(8,true,at30),at30);
  assert.ok(characterRepaintInterval(18,true,at60)>at60);
  assert.ok(characterRepaintInterval(30,true,at60)
    >characterRepaintInterval(18,true,at60));
  assert.ok(characterRepaintInterval(8,false,at60)
    <characterRepaintInterval(18,false,at60));
  assert.ok(characterRepaintInterval(18,false,at30)
    <characterRepaintInterval(30,false,at30));
});

test('character repaint LOD rejects invalid distances and frame intervals',()=>{
  assert.throws(()=>characterRepaintInterval(-1,true,16),RangeError);
  assert.throws(()=>characterRepaintInterval(1,true,0),RangeError);
});

test('off-screen cards defer texture work but repaint on state changes or re-entry',()=>{
  const stable={visible:true,lastPaint:100,now:120,interval:40};
  assert.equal(shouldRepaintCharacter({...stable,visible:false,stateChanged:true}),false);
  assert.equal(shouldRepaintCharacter(stable),false);
  assert.equal(shouldRepaintCharacter({...stable,stateChanged:true}),true);
  assert.equal(shouldRepaintCharacter({...stable,becameVisible:true}),true);
  assert.equal(shouldRepaintCharacter({...stable,now:140}),true);
});
