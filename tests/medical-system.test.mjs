import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const start = source.indexOf('const MEDICAL_CONDITIONS={');
const end = source.indexOf('function plColor(){', start);
const medicalSource = source.slice(start, end);

test('medical ailments combine and can be treated independently', () => {
  const S = { d: 3, hp: 60, e: 40, h: 50, thirst: 50, ill: '', inj: '', medical: null };
  const context = createContext({ S, addR: () => {}, H: () => {}, adv: () => {}, Math });
  runInContext(`function defaultMedical(){return{inited:1,ailments:{},history:[],lastTickD:1,lastTickT:420}}\n${medicalSource}`, context);

  runInContext("addMedicalAilment('fiebre_tropical',58,'tormenta')", context);
  runInContext("addMedicalAilment('tos_seca',30,'gripe')", context);
  runInContext("addMedicalAilment('hematoma',42,'caida')", context);

  assert.equal(S.medical.ailments.fiebre_tropical.severity, 58);
  assert.equal(S.medical.ailments.tos_seca.severity, 30);
  assert.equal(S.medical.ailments.hematoma.severity, 42);
  assert.match(runInContext('medAilmentSummary()', context), /Fiebre tropical/);
  assert.match(runInContext('medAilmentSummary()', context), /Hematoma/);

  runInContext("removeMedicalAilment('fiebre_tropical')", context);
  assert.equal(S.medical.ailments.fiebre_tropical, undefined);
  assert.equal(S.medical.ailments.tos_seca.severity, 30);
  assert.equal(S.medical.ailments.hematoma.severity, 42);
});
