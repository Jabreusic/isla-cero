import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('pilot spatial bridge exposes live WSD inventory and audit methods',()=>{
  const district={id:'district-a',name:'District A',bounds:{x0:0,x1:20,z0:0,z1:20}};
  const parcel={id:'parcel-a',district:'district-a',status:'disponible',bounds:{x0:0,x1:10,z0:0,z1:10}};
  const building={id:'building-a',district:'district-a',bounds:{x0:10,x1:16,z0:10,z1:16}};
  let ensured=0;
  const expectedAudit={conflictsCount:1,conflicts:[{type:'road_invasion'}]};
  const WSD={
    DISTRICTS:{'district-a':district},
    parcels:{'parcel-a':parcel},
    entities:{'building-a':building},
    PROTECTED:[],
    topology:{nodes:{},edges:{}},
    networks:{pedestrian:{nodes:{},edges:{}}},
    GRID:{blocks:{}},
    ensure(){ensured++},
    roadNetwork(){return[{id:'road-a'}]},
    sidewalks(){return[{id:'sidewalk-a'}]},
    districtStats(){return{'district-a':{parcelsTotal:1,entities:1}}},
    hierarchyAt(x,z){return{x,z,district:{id:'district-a'}}},
    auditWorld(){return expectedAudit},
    getAddress(id){return{id,address:`Address ${id}`}}
  };
  const context={
    window:{},
    WSD,
    S:{spatial:{mutations:{version:7}}},
    UBOX:[{bId:'building-a',x:12,z:12,physicalState:'connected'}]
  };
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const source=context.window.ISLA_PILOT_SOURCE;
  const data=source.spatialData();
  assert.equal(ensured,1);
  assert.equal(data.parcels[0],parcel);
  assert.equal(data.buildings[0],building);
  assert.equal(data.roads[0].id,'road-a');
  assert.equal(data.sidewalks[0].id,'sidewalk-a');
  assert.equal(data.utilities[0].id,'building-a');
  assert.equal(source.spatialAt(2,3).district.id,'district-a');
  assert.equal(source.spatialAudit(),expectedAudit);
  assert.equal(source.spatialAddress('building-a').address,'Address building-a');
  assert.equal(source.spatialVersion(),7);
});
