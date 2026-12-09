import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/08-main.js', import.meta.url), 'utf8');
const entryStart = source.indexOf("if(HOME.canEnter('apto_ciudad')");
const entryEnd = source.indexOf('\n  else if(inBld', entryStart);
const apartmentEntry = source.slice(entryStart, entryEnd).trim();

test('exiting the VIP apartment returns outside its entry trigger', () => {
  let entries = 0;
  const context = createContext({
    HOME: {
      canEnter: () => ({ ok: true }),
      enterProperty: () => {
        entries++;
        context.retPos = { x: context.pl.x, z: context.pl.z };
        context.upFloor = { id: 'apto_ciudad' };
      }
    },
    pl: { x: -28, z: -84.5 },
    retPos: null,
    upFloor: null
  });

  assert.notEqual(entryStart, -1);
  assert.notEqual(entryEnd, -1);
  runInContext(apartmentEntry, context);
  assert.equal(entries, 1);
  assert.equal(context.retPos.x, -28);
  assert.equal(context.retPos.z, -83.2);

  context.pl = { ...context.retPos };
  context.retPos = null;
  context.upFloor = null;
  runInContext(apartmentEntry, context);
  assert.equal(entries, 1);
  assert.equal(context.retPos, null);
});
