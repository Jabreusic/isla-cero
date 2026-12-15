import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const drawn=[];
const scope=createContext({window:{},CX:0,CH:4,CZ0:8,F:500,SW:800,
  ctx:{save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}},
  PJ:(x,y,z)=>[400+x*500/(8-z),(4-y)*500/(8-z)],
  quad:(...face)=>drawn.push(face),sh:color=>color});
for(const file of ['36-model-editor-data.js','36-chino-repair-models.js','37-model-editor-runtime.js'])
  runInContext(readFileSync(new URL(`../js/${file}`,import.meta.url),'utf8'),scope);

test('el sedán de Chino tiene seis variantes 3D con piezas que cambian por etapa',()=>{
  for(let stage=0;stage<6;stage++){
    const key=`furniture:chino-repair-${stage}`;
    const model=scope.window.ISLA_MODEL_DATA.models[key];
    assert.ok(model?.parts.length>=30,key);
    drawn.length=0;
    assert.equal(scope.window.ISLA_MODEL_RENDER(key,{x:0,z:0},model.bounds,{ax:'z',dir:1},'#b91c1c'),true);
    assert.ok(drawn.length>0,key);
    assert.ok(drawn.every(face=>face.slice(0,4).every(point=>point.every(Number.isFinite))),key);
    assert.equal(model.parts.some(part=>part.id==='raised-hood'),stage<5);
    assert.equal(model.parts.some(part=>part.id==='battery'),stage>=4);
    assert.equal(model.parts.some(part=>part.id==='emitter-controller'),stage>=5);
  }
});
