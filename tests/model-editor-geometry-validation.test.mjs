import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['js/36-model-editor-data.js', 'js/36-vehicle-models.js',
  'js/36-building-models.js', 'js/36-isla-magica-models.js', 'js/36-outdoor-models.js', 'js/36-detailed-object-models.js', 'js/36-phase1-object-models.js',
  'js/36-phase2-object-models.js', 'js/36-phase3-object-models.js',
  'js/36-phase4-object-models.js', 'js/36-phase5-object-models.js',
  'js/36-phase6-pending-object-models.js', 'js/36-phase7-variant-models.js',
  'js/36-interior-object-models.js'];
const catalog = { window: {} };
vm.createContext(catalog);
for (const file of files) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), catalog);

const server = fs.readFileSync(path.join(root, 'serve.mjs'), 'utf8');
const begin = server.indexOf('function isRecord(');
const end = server.indexOf('function jsonResponse(', begin);
assert.ok(begin >= 0 && end > begin);
const validation = { allowedFaces: ['front', 'back', 'left', 'right', 'top', 'bottom'] };
vm.createContext(validation);
vm.runInContext(server.slice(begin, end), validation);

test('el editor acepta el catálogo completo con cilindros, pendientes y vidrio', () => {
  const error = validation.validateModelData(catalog.window.ISLA_MODEL_DATA);
  assert.equal(error, '');
  assert.ok(Buffer.byteLength(JSON.stringify(catalog.window.ISLA_MODEL_DATA)) < 1024 * 1024,
    'el catálogo debe caber en el límite de guardado del editor');
});

test('cada variante dominicana se puede personalizar dentro del límite de guardado',()=>{
  const data=catalog.window.ISLA_MODEL_DATA;
  const payload=JSON.parse(JSON.stringify(data));
  assert.equal(catalog.window.ISLA_DOM_CATALOG.length,42);
  for(const {code} of catalog.window.ISLA_DOM_CATALOG){
    const key='building:'+code;
    assert.ok(!payload.models[key]);
    const model=data.models[key];
    assert.equal(validation.validateModelData({version:1,models:{[key]:model}}),'',code);
    assert.equal(new Set(model.parts.map(p=>p.id)).size,model.parts.length,code);
    payload.models[key]=model;
    assert.ok(Buffer.byteLength(JSON.stringify(payload))<1024*1024,code);
    delete payload.models[key];
  }
});

test('los indicadores del catálogo solo aceptan booleanos', () => {
  const model = structuredClone(catalog.window.ISLA_MODEL_DATA.models['building:ciudad']);
  const payload = { version: 1, models: { 'building:ciudad': model } };
  for (const [target, key] of [[model,'pilotOnly'], [model,'keepProportions'], [model.parts[0],'groundFloor']]) {
    target[key] = 'false';
    assert.ok(validation.validateModelData(payload));
    target[key] = false;
    assert.equal(validation.validateModelData(payload), '');
  }
});

test('los modelos guardados por el usuario prevalecen sobre los modelos base', () => {
  const saved = catalog.window.ISLA_MODEL_DATA.models['furniture:laptop'];
  saved.name = 'Personalizado';
  vm.runInContext(fs.readFileSync(path.join(root, 'js/36-detailed-object-models.js'), 'utf8'), catalog);
  assert.equal(catalog.window.ISLA_MODEL_DATA.models['furniture:laptop'], saved);
  assert.equal(saved.name, 'Personalizado');
});
