import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/41-npc-public-services.js', import.meta.url), 'utf8');

test('public services wait when the garbage fleet is not ready', () => {
  const S = { d: 1 };
  const context = createContext({
    S,
    TR: [],
    INFO_GOV: {
      ensure: () => ({ serviceRoster: { day: 0, repairSeq: 0 }, npcRoles: {} }),
      grantRole: () => {}
    },
    NPC_SETTLEMENTS: {
      liveNpcs: () => [],
      buildingById: () => null,
      assignNpc: () => {}
    },
    LIFE: { profile: () => ({}) },
    save: () => {}
  });

  assert.doesNotThrow(() => runInContext(source, context));
  assert.equal(runInContext('NPC_SERVICES._inited', context), false);
  assert.doesNotThrow(() => runInContext('NPC_SERVICES.tick(1)', context));
});
