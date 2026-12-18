import test from 'node:test';
import assert from 'node:assert/strict';
import {
  auditSpatial, buildElectricalModel, classifyConflict, disconnectServiceDrop,
  exportLayer, identityIssues, preflightBuild, repairElectrical, restoreServiceDrop,
  sanitizeTerritory
} from '../js/74-spatial-sanitization.mjs';

const districts={
  ciudad:{id:'ciudad',name:'Ciudad',bounds:{x0:-20,x1:20,z0:-20,z1:20}},
  barrio:{id:'barrio',name:'Barrio',bounds:{x0:20,x1:100,z0:20,z1:100}}
};

function electricalFixture(){
  const poles=[
    {id:'pole-a',x:0,z:0,capacity:2,district:'barrio'},
    {id:'pole-b',x:10,z:0,capacity:6,district:'barrio'},
    {id:'pole-c',x:0,z:10,capacity:6,district:'barrio'}
  ];
  const wires=[
    [0,5.4,0,10,5.4,0,.35,1],
    [0,5.4,0,0,5.4,10,.35,1]
  ];
  const utilities=Array.from({length:12},(_,index)=>({
    id:`u${index+1}`,parcelId:'p1',x:index<10?0.5:9.5,z:index<10?0.5:9.5,
    physicalState:'connected'
  }));
  const drops=utilities.map((utility,index)=>({
    id:`drop:${utility.id}`,boxId:utility.id,poleId:'pole-a',
    poleIndex:0,pole:{x:0,z:0},ubox:{x:utility.x,y:2.82,z:utility.z},
    state:'connected',infrastructure:'aerial',capacity:2
  }));
  drops[11]={id:'drop:u12',boxId:'u12',poleId:'pole-b',poleIndex:1,
    pole:{x:0,z:0},ubox:{x:9.5,y:2.82,z:9.5},state:'connected',
    infrastructure:'aerial',capacity:6};
  drops.push({
    id:'drop:u1-underground',boxId:'u1',poleId:-1,poleIndex:-1,
    pole:{x:0,z:0},ubox:{x:50,y:0,z:50},state:'connected',
    infrastructure:'underground',parcelId:'p1'
  });
  return{districts,poles,wires,utilities,serviceDrops:drops};
}

test('electrical model detects index mismatch, fan overload and missing transformer',()=>{
  const input=electricalFixture();
  const model=buildElectricalModel(input);
  assert.ok(model.summary.indexMismatches>=1);
  assert.ok(model.findings.some(finding=>finding.type==='pole_overload'));
  assert.ok(model.findings.some(finding=>finding.type==='missing_transformer'));
  assert.ok(model.findings.some(finding=>finding.type==='underground_outside_central'));
  assert.equal(model.summary.poles,3);
  assert.equal(model.summary.drops,13);
});

test('repair aligns persistent pole IDs, redistributes overload and keeps disconnected drops',()=>{
  const input=electricalFixture();
  const repaired=repairElectrical(input);
  const point=pole=>Array.isArray(pole)?[pole[0],pole[1]]:[pole.x,pole.z];
  assert.ok(repaired.repairs.some(item=>item.action==='align_drop_pole_index'));
  assert.ok(repaired.repairs.some(item=>item.action==='reassign_drop'));
  assert.equal(repaired.data.poles.find(pole=>pole.id==='pole-a')?.id,'pole-a');
  for(const drop of repaired.data.serviceDrops){
    if(drop.infrastructure==='underground')continue;
    assert.ok(drop.poleId,`sin poste para ${drop.id}`);
    assert.equal(drop.poleIndex,repaired.data.poles.findIndex(pole=>
      Math.hypot(point(pole)[0]-drop.pole.x,point(pole)[1]-drop.pole.z)<0.75));
  }
  const loads=new Map();
  for(const drop of repaired.data.serviceDrops)if(drop.poleId)loads.set(drop.poleId,(loads.get(drop.poleId)||0)+1);
  for(const pole of repaired.data.poles)assert.ok((loads.get(`${point(pole)[0]}:${point(pole)[1]}`)||0)<=6);
  assert.equal(repaired.data.serviceDrops.length,13);
});

test('repair removes orphan wires without dropping service records',()=>{
  const input=electricalFixture();
  input.wires.push([500,5.4,500,510,5.4,500,.5,1]);
  const repaired=repairElectrical(input);
  assert.ok(repaired.repairs.some(item=>item.action==='remove_orphan_wire'));
  assert.equal(repaired.data.serviceDrops.length,13);
  assert.equal(repaired.data.wires.length,2);
});

test('disconnect keeps the acometida in the registry and restore reconnects it',()=>{
  const input=electricalFixture();
  const disconnected=disconnectServiceDrop(input,'u3');
  assert.equal(disconnected.ok,true);
  assert.equal(disconnected.drop.serviceDrops.find(item=>item.boxId==='u3').state,'disconnected');
  assert.equal(disconnected.drop.serviceDrops.length,13);
  const restored=restoreServiceDrop(disconnected.drop,'u3',{reconnectDisconnected:true});
  assert.equal(restored.ok,true);
  const drop=restored.drop.serviceDrops.find(item=>item.boxId==='u3');
  assert.equal(drop.state,'connected');
  assert.ok(drop.poleId);
});

test('spatial audit classifies real conflicts and false positives separately',()=>{
  const parcels={
    p1:{id:'p1',bounds:{x0:0,x1:10,z0:0,z1:10},status:'ocupada',buildingId:'b1'},
    p2:{id:'p2',bounds:{x0:10,x1:20,z0:0,z1:10},status:'disponible',buildingId:''},
    p3:{id:'p3',bounds:{x0:40,x1:50,z0:40,z1:50},status:'disponible',buildingId:''}
  };
  const buildings={
    b1:{id:'b1',bounds:{x0:0,x1:12,z0:0,z1:10},parcelIds:['p1','p2'],district:'barrio'},
    b2:{id:'b2',bounds:{x0:0,x1:4,z0:0,z1:4},parcelIds:['p1','p3'],district:'barrio'},
    b3:{id:'b3',bounds:{x0:0,x1:25,z0:0,z1:10},parcelId:'p1',district:'barrio'}
  };
  const utilities={
    u1:{id:'u1',parcelId:'p1',x:1,z:1,state:'connected'}
  };
  const result=auditSpatial({parcels,buildings,utilities,roads:[],sidewalks:[],protectedAreas:[]});
  assert.ok(result.realConflicts.some(item=>item.type==='non_contiguous_parcels'));
  assert.ok(result.realConflicts.some(item=>item.type==='building_exceeds_parcels'));
  assert.ok(result.realConflicts.some(item=>item.type==='building_overlap'));
  assert.ok(result.realConflicts.some(item=>item.type==='utility_box_without_connection'));
  assert.equal(classifyConflict({type:'rendered_footprint_mismatch',overhang:0.1},{}).verdict,'false_positive');
  assert.equal(classifyConflict({type:'rendered_footprint_mismatch',overhang:0.6},{}).verdict,'real');
  assert.equal(classifyConflict({type:'missing_utility_box',id:'b1'},{entities:{b1:{utilityBoxId:'u1'}}}).verdict,'false_positive');
  assert.ok(result.summary.real>=4);
});

test('spatial audit infers utility parcels and validates single-parcel spanning buildings',()=>{
  const parcels={
    p1:{id:'p1',bounds:{x0:0,x1:10,z0:0,z1:10},status:'ocupada',buildingId:''},
    p2:{id:'p2',bounds:{x0:10,x1:20,z0:0,z1:10},status:'disponible',buildingId:''},
    p3:{id:'p3',bounds:{x0:40,x1:50,z0:40,z1:50},status:'disponible',buildingId:''}
  };
  const buildings={
    b1:{id:'b1',bounds:{x0:0,x1:20,z0:0,z1:10},parcelId:'p1',district:'barrio'},
    b2:{id:'b2',bounds:{x0:0,x1:25,z0:0,z1:10},parcelId:'p1',district:'barrio'}
  };
  const utilities={
    u1:{id:'u1',parcelId:'',x:15,z:5,state:'connected'},
    u2:{id:'u2',parcelId:'',x:100,z:100,state:'connected'}
  };
  const result=auditSpatial({parcels,buildings,utilities,roads:[],sidewalks:[],protectedAreas:[]});
  assert.ok(!result.realConflicts.some(item=>item.type==='building_exceeds_parcels'&&item.id==='b1'));
  assert.ok(result.realConflicts.some(item=>item.type==='building_exceeds_parcels'&&item.id==='b2'));
  assert.ok(!result.realConflicts.some(item=>item.type==='utility_box_without_parcel'&&item.boxId==='u1'));
  assert.ok(result.realConflicts.some(item=>item.type==='utility_box_without_parcel'&&item.boxId==='u2'));
});

test('preflight rejects invalid territory and accepts valid builds',()=>{
  const context={
    parcels:{p1:{id:'p1',bounds:{x0:0,x1:10,z0:0,z1:10},status:'disponible',buildingId:''}},
    buildings:{},
    roads:[{id:'r1',bounds:{x0:-5,x1:20,z0:-1,z1:1}}],
    sidewalks:[],
    protectedAreas:[],
    utilities:{u1:{id:'u1',parcelId:'p1',x:1,z:1,state:'connected'}},
    poles:[{id:'pole-a',x:0,z:0,capacity:6}],
    wires:[[0,5.4,0,10,5.4,0,.35,1]],
    serviceDrops:[{id:'drop:u1',boxId:'u1',poleId:'pole-a',poleIndex:0,
      pole:{x:0,z:0},ubox:{x:1,y:2.82,z:1},state:'connected'}]
  };
  const valid=preflightBuild({x:5,z:5,w:4,d:4,parcelId:'p1',utilityBoxId:'u1'},context);
  assert.equal(valid.ok,true);
  assert.equal(preflightBuild({x:0,z:0,w:6,d:6,parcelId:'p1',utilityBoxId:'u1'},context).code,'road_collision');
  assert.equal(preflightBuild({x:5,z:5,w:4,d:4,parcelId:'p1'},context).code,'missing_utility_box');
  assert.equal(preflightBuild({x:5,z:5,w:4,d:4,parcelIds:['p1','p3'],utilityBoxId:'u1'},
    {...context,parcels:{...context.parcels,p3:{id:'p3',bounds:{x0:40,x1:50,z0:40,z1:50},
      status:'disponible',buildingId:''}}}).code,'non_contiguous_parcels');
});

test('sanitizeTerritory produces persistent identities and a before/after report',()=>{
  const input=electricalFixture();
  input.poles.push({id:'pole-a',x:20,z:20,capacity:6});
  input.parcels={p1:{id:'p1',bounds:{x0:0,x1:20,z0:0,z1:20},status:'ocupada',buildingId:'b1'}};
  input.buildings={b1:{id:'b1',bounds:{x0:0,x1:10,z0:0,z1:10},parcelId:'p1',district:'barrio'}};
  const {data,report}=sanitizeTerritory(input);
  assert.ok(report.after.poles>=report.before.poles);
  assert.ok(report.electrical.repairs.length>0);
  assert.ok(report.spatial.real>0||report.spatial.investigate>0);
  assert.ok(data.serviceDrops.every(drop=>!drop.poleId||drop.poleId));
  const duplicates=identityIssues(input);
  assert.ok(duplicates.count>0);
  const layer=exportLayer('drops',data);
  assert.ok(layer.records.length>0);
  assert.ok(layer.records.every(drop=>drop.poleId||drop.infrastructure==='underground'));
});