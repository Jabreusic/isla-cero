import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const missionSource = source.slice(source.indexOf('const MISSIONS='), source.indexOf('// ---------- Fase 3'));

test('mission tracking keeps one optional mission objective and marks a map route', () => {
  const S = {
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    d: 3,
    t: 600,
    ch: 1,
    phone: {},
    rent: 0,
    shifts: 0,
    bank: 0,
    edu: { lvl: 0, courses: {} },
    biz: {},
    job: null,
    st: {}
  };
  const context = createContext({
    S,
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    save: () => {},
    hasElecTool: () => false,
    H: () => {},
    addR: () => {},
    news: () => {}
  });

  runInContext(missionSource, context);
  runInContext("MD.start('ch1_favor')", context);

  assert.equal(runInContext("MD.track('ch1_favor')", context), true);
  assert.equal(S.camp.tracked, 'ch1_favor');
  assert.equal(S.phone.route, 'taller');
  assert.match(runInContext("MD.objective('ch1_favor')", context), /pista|pistas/i);

  runInContext("MD.untrack()", context);
  assert.equal(S.camp.tracked, null);
  assert.equal(S.phone.route, undefined);
});
