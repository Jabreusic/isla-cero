import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const appearanceSource = readFileSync(new URL('../js/24-npc-coherence.js', import.meta.url), 'utf8');
const mindSource = readFileSync(new URL('../js/32-npc-mind.js', import.meta.url), 'utf8');

test('new NPCs receive face and clothing variants while saved identities keep their look', () => {
  const S = { npcProfiles: { 7: { gender: 'male', hs: 'short', ot: 'suit', sk: '#c68642', hc: '#1a1410' } }, npcStates: {} };
  const context = createContext({ S, NP: [], AM: [], LO: {} });
  const npc = runInContext(`${appearanceSource}\nNPC_COH`, context);
  const saved = npc.resolveNpcLook(7, 'Luis');
  assert.equal(saved.hs, 'short');
  assert.equal(saved.ot, 'suit');
  assert.ok(saved.eye && saved.nose && saved.mouth && saved.pants && saved.shoes);
  const generated = Array.from({ length: 80 }, (_, i) => npc.generateAppearance(i + 100, { gender: 'male' }));
  assert.ok(generated.some(profile => ['linen', 'polo', 'leather', 'windbreaker', 'striped', 'travelvest', 'coat', 'workshirt'].includes(profile.ot)));
  assert.ok(generated.some(profile => profile.hs === 'fade' || profile.hs === 'curly' || profile.hs === 'dreads'));
});

test('NPC laundry needs water, power and payment before cleaning persisted clothing', () => {
  const S = { d: 4 };
  const building = { int: { id: 'ducha', st: [{ k: 'washer' }] }, sty: 'local' };
  const npc = { n: 'Eva', L: { m: 20, clothesDirty: 91, clothesDaysSame: 4, clothesLastDay: 3 } };
  const mindState = { name: 'Eva', district: 'barrio', knownPlaces: ['ducha'], money: 20, clothes: { dirty: 91, daysSame: 4, lastDay: 3 } };
  let water = false;
  let power = true;
  const context = createContext({ S, B: [building], document: { getElementById: () => null }, hasPower: () => power, INFRA: { getBuildingWaterState: () => ({ hasWater: water }) } });
  const mind = runInContext(`${mindSource}\nNPC_MIND`, context);
  mind.getMind = () => mindState;
  mind.remember = () => {};
  mindState.liveInitialized = 1;
  mindState.needs = { hambre: 70, sed: 70, sueno: 70, higiene: 70, salud: 90, temperatura: 70, entretenimiento: 70, comunicacion: 70, social: 70 };
  npc.L.clothesDirty = 0;
  mind.syncLiveNpc(npc, true);
  assert.equal(npc.L.clothesDirty, 91);
  assert.equal(mind.decideAndAct('Eva', npc, { forceNeed: 'ropa' }).ok, false);
  water = true; power = false;
  assert.equal(mind.decideAndAct('Eva', npc, { forceNeed: 'ropa' }).ok, false);
  power = true;
  const result = mind.decideAndAct('Eva', npc, { forceNeed: 'ropa' });
  assert.equal(result.action, 'lavar_ropa');
  assert.equal(mindState.money, 15);
  assert.equal(npc.L.clothesDirty, 0);
  assert.equal(mindState.clothes.dirty, 0);
  assert.equal(mindState.clothes.daysSame, 0);
});
