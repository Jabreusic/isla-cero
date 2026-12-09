import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const floors = readFileSync(new URL('../js/04-floors.js', import.meta.url), 'utf8');
const main = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');

test('secondary room exits return to the living area and defer reentry', () => {
  const exitSource = floors.slice(floors.indexOf('function exitFloor()'), floors.indexOf('function colFloor('));
  const context = createContext({
    upFloor: { id: 'casa_extra' }, retPos: { x: 30.6, z: 12 },
    pl: { x: 0, z: 3.2 }, draw: {}, tm: 10, homeExitCooldown: 0,
    S: { jail: 0 }, closeDlg: () => {}, AUDIO: { play: () => {} }
  });
  runInContext(exitSource + '\nexitFloor()', context);
  assert.deepEqual({ x: context.pl.x, z: context.pl.z }, { x: 30.6, z: 12 });
  assert.equal(context.upFloor, null);
  assert.ok(context.homeExitCooldown > context.tm);
  assert.equal(context.retPos, null);
});

test('room entry saves a return point in the living area after entering the room', () => {
  assert.match(main, /enterFloor\('casa_bano'\);if\(upFloor&&upFloor\.id==='casa_bano'\)retPos=\{x:25\.4,z:12\.0\}/);
  assert.match(main, /enterFloor\('casa_extra'\);if\(upFloor&&upFloor\.id==='casa_extra'\)retPos=\{x:30\.6,z:12\.0\}/);
});
