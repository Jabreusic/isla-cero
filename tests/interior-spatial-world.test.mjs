import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('all loaded interiors register distinct functional object footprints',()=>{
  const root=new URL('../',import.meta.url);
  const source=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
  const setup=source.slice(source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural"));
  const createWorld=new Function('readFileSync','vm','root',
    `${setup}; return createFullWorldContext;`)(readFileSync,vm,root);
  const {ctx}=createWorld();
  const report=JSON.parse(JSON.stringify(vm.runInContext('WSD.INT.auditAllInteriors()',ctx)));
  assert.ok(report.interiorsCount>=100);
  assert.ok(report.objectsCount>=400);
  assert.deepEqual(report.conflicts,[]);
});
