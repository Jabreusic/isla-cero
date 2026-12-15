import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInContext, createContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/44-world-activity.js', import.meta.url), 'utf8');

function createDirector(pilot = null) {
  const globals = {
    pl: { x: 0, z: 0 },
    CX: 1000,
    CZ0: -1000,
    cur: null,
    riding: null,
    NP: [],
    window: pilot ? { ISLA_PILOT_3D: pilot } : undefined
  };
  const context = createContext(globals);
  return { director: runInContext(`${source}\nWORLD_ACTIVITY`, context), globals };
}

test('uses the live Three.js camera range instead of the frozen legacy camera', () => {
  const { director } = createDirector({
    active: true,
    isPointInCameraRange: (x, z) => x === 100 && z === 0
  });
  const visibleNpc = { x: 100, z: 0 };
  const offscreenNpc = { x: 0, z: 100 };

  assert.equal(director.tierFor(visibleNpc), 'full');
  assert.equal(director.tierFor(offscreenNpc), 'far');
});

test('falls back to the legacy camera when the Three.js frustum is unavailable', () => {
  const { director } = createDirector({
    active: true,
    isPointInCameraRange: () => null
  });

  assert.equal(director.isInCameraRange({ x: 1000, z: -1000 }), true);
  assert.equal(director.isInCameraRange({ x: 0, z: 0 }), false);
});

test('classifies NPCs by distance and keeps distant named NPCs summarized', () => {
  const { director, globals } = createDirector();
  const namedNpc = { x: 200, z: 0, n: 'Rosa' };
  globals.NP.push(namedNpc);

  assert.equal(director.tierFor({ x: 10, z: 0 }), 'full');
  assert.equal(director.tierFor({ x: 50, z: 0 }), 'medium');
  assert.equal(director.tierFor({ x: 100, z: 0 }), 'far');
  assert.equal(director.tierFor(namedNpc), 'veryFar');
});

test('uses detailed medium steps and summarized far steps at their intervals', () => {
  const { director } = createDirector();
  const mediumNpc = { x: 50, z: 0 };
  const farNpc = { x: 100, z: 0 };
  const veryFarNpc = { x: 200, z: 0 };

  assert.equal(director.simulationStep(mediumNpc, .05), null);
  const mediumStep = director.simulationStep(mediumNpc, .1);
  assert.equal(mediumStep.tier, 'medium');
  assert.equal(mediumStep.detailed, true);

  assert.equal(director.simulationStep(farNpc, .6), null);
  const farStep = director.simulationStep(farNpc, .6);
  assert.equal(farStep.tier, 'far');
  assert.equal(farStep.detailed, false);

  assert.equal(director.simulationStep(veryFarNpc, 3), null);
  const veryFarStep = director.simulationStep(veryFarNpc, 3);
  assert.equal(veryFarStep.tier, 'veryFar');
  assert.equal(veryFarStep.detailed, false);
});

test('preserves fine simulation for player-critical NPCs at any distance', () => {
  const { director } = createDirector();
  const npc = { x: 500, z: 0, L: { gl: { tx: null, act: 'chase' } } };

  assert.equal(director.simulationStep(npc, .01).tier, 'full');
});

test('uses hysteresis when distant NPCs cross the far-tier boundary', () => {
  const { director } = createDirector();
  const npc = { x: 155, z: 0 };

  assert.equal(director.simulationStep(npc, .1), null);
  npc.x = 165;
  assert.equal(director.tierFor(npc), 'far');
  npc.x = 167;
  assert.equal(director.tierFor(npc), 'veryFar');
});
