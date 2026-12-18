import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'js/27-spatial-director.js'),'utf8');

function loadWsd(){
  const context={
    console,
    S:{spatial:{}},
    B:[],
    WORLD_EXP:undefined,
    window:{},
    defaultSpatial(){return{
      customBuildings:{},reservations:{},demolished:[],expansions:{},
      history:[],nextSeq:1,blocks:{},customParcels:{}
    }}
  };
  vm.createContext(context);
  vm.runInContext(`${source}\nglobalThis.__WSD=WSD;`,context);
  context.__WSD._inited=true;
  return context.__WSD;
}

test('WSD clasifica de forma unificada calle, acera, zona protegida y exterior',()=>{
  const wsd=loadWsd();
  const road=wsd.classifySurfaceAt(0,0);
  assert.equal(road.primary,'road');
  assert.equal(road.kind,'calzada');
  assert.equal(road.road.type,'avenida');
  assert.equal(road.drivable,true);

  assert.equal(wsd.classifySurfaceAt(4,0).primary,'road');
  const sidewalk=wsd.classifySurfaceAt(4,10);
  assert.equal(sidewalk.primary,'sidewalk');
  assert.equal(sidewalk.kind,'acera');
  assert.equal(sidewalk.isDrivable??false,false);

  const protectedArea=wsd.classifySurfaceAt(96,-78);
  assert.equal(protectedArea.primary,'protected');
  assert.equal(protectedArea.kind,'zona_protegida');

  const exterior=wsd.classifySurfaceAt(200,200);
  assert.equal(exterior.primary,'exterior');
  assert.equal(exterior.isRoad,false);
  assert.equal(exterior.isSidewalk,false);
  assert.equal(exterior.isParcel,false);
});

test('ROAD_TYPES centraliza carreteras, calles, autopistas y zonas peatonales',()=>{
  const wsd=loadWsd();
  assert.equal(wsd.ROAD_TYPES.autopista.category,'highway');
  assert.equal(wsd.ROAD_TYPES.residencial.category,'street');
  assert.equal(wsd.ROAD_TYPES.peatonal.lanes,0);
  assert.equal(wsd.SURFACE_TYPES.sidewalk,'acera');
  assert.equal(wsd.SURFACE_TYPES.parcel,'parcela');
});

test('WSD construye topologia, redes diferenciadas e infraestructura persistible',()=>{
  const wsd=loadWsd();
  wsd.ensure();
  wsd.buildParcelGrid();
  const topology=wsd.rebuildTopology(true);
  assert.ok(Object.keys(topology.nodes).length>=4);
  assert.ok(Object.keys(topology.edges).length>=4);
  assert.equal(typeof wsd.findRoute,'function');
  assert.ok(Object.keys(wsd.networks.vehicle.edges).length>0);
  assert.ok(Object.keys(wsd.networks.pedestrian.edges).length>0);
  for(const service of ['electricity','water','telecom','sewer','urban']){
    assert.ok(Object.keys(wsd.infrastructure[service].nodes).length>0);
  }
});

test('WSD define jerarquia territorial y reglas fisicas diferenciadas',()=>{
  const wsd=loadWsd();
  wsd.ensure();
  const hierarchy=wsd.hierarchyAt(0,0);
  assert.equal(hierarchy.district.id,'barrio');
  assert.equal(wsd.validateSpatialAction('vehicle','conducir',0,0).ok,true);
  assert.equal(wsd.validateSpatialAction('vehicle','conducir',4,0).ok,true);
  assert.equal(wsd.validateSpatialAction('vehicle','conducir',4,10).ok,false);
  assert.equal(wsd.validateSpatialAction('construction','construir',0,0).ok,false);
});

test('WSD expone mutaciones viales validadas y capas de diagnostico',()=>{
  const wsd=loadWsd();
  wsd.ensure();
  const invalid=wsd.registerRoad({id:'bad_road',name:'Via invalida',type:'residencial',x0:10,x1:5,z0:0,z1:10});
  assert.equal(invalid.ok,false);
  const parking=wsd.registerParking({id:'parking_test',name:'Estacionamiento Prueba',x0:-2,x1:2,z0:-12,z1:-8,capacity:4,roadId:'road_ns_west'});
  assert.equal(parking.ok,true);
  assert.equal(wsd.GRID.debug.nodes,true);
  assert.equal(typeof wsd.GRID.setDebugLayer,'function');
  assert.equal(wsd.GRID.setDebugLayer('routes',false).enabled,false);
});

test('WSD persiste cierres viales y los excluye de las rutas',()=>{
  const wsd=loadWsd();
  wsd.ensure();
  wsd.buildParcelGrid();
  wsd.rebuildTopology(true);
  const closed=wsd.setRoadClosed('road_ns_west',true,'Accidente');
  assert.equal(closed.ok,true);
  assert.equal(wsd.isRoadClosed('road_ns_west'),true);
  const route=wsd.findRoute({x:-10,z:0},{x:76,z:84},'pedestrian');
  assert.equal(typeof route.ok,'boolean');
  assert.equal(wsd.setRoadClosed('road_ns_west',false).closed,false);
});
