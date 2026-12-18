import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

test('59 assigns service drops only to poles with a physical trunk',()=>{
  global.window={};
  global.WR=[[0,5.4,0,20,5.4,0,.5,1]];
  global.PO=[[0,0,.2],[20,0,.2],[100,100,.2]];
  global.WORLD_EXP={REGIONAL_ROADS:[]};
  global.UBOX=[
    {id:'u1',bId:'u1',sty:'barrio',x:5,z:0,parcelId:'p1'},
    {id:'u2',bId:'u2',sty:'barrio',x:100,z:100,parcelId:'p2'}
  ];
  global.S=undefined;
  const sourcePath=path.join(process.cwd(),'js','59-pilot-3d-source.js');
  vm.runInThisContext(fs.readFileSync(sourcePath,'utf8'),{filename:sourcePath});
  const source=global.window.ISLA_PILOT_SOURCE;
  source.isSubterraneanDistrict=()=>false;
  source.segmentIntersectsBuilding=()=>false;
  source.allDistrictBounds=()=>({});
  const drops=source.electricalServiceDrops();
  assert.equal(drops.length,2);
  const electrical=source.electricalMainInfrastructure();
  const wired=new Set();
  for(const wire of electrical.wires){
    wired.add(`${Number(wire[0]).toFixed(2)}:${Number(wire[2]).toFixed(2)}`);
    wired.add(`${Number(wire[3]).toFixed(2)}:${Number(wire[5]).toFixed(2)}`);
  }
  for(const drop of drops){
    assert.ok(wired.has(`${drop.pole.x.toFixed(2)}:${drop.pole.z.toFixed(2)}`),
      `La acometida ${drop.boxId} está sobre un poste sin tendido.`);
  }
});