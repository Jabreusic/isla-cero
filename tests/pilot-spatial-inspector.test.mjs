import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  SPATIAL_INSPECTOR_LAYERS,auditSeverity,measureBuildingFootprint,spatialSummary
} from '../js/60-pilot-spatial-inspector.mjs';

test('rendered building footprint uses transformed geometry and excludes entry access',()=>{
  const root=new THREE.Group();
  root.position.set(10,0,20);
  root.rotation.y=Math.PI/2;
  root.add(new THREE.Mesh(
    new THREE.BoxGeometry(4,3,2),new THREE.MeshBasicMaterial()
  ));
  const roof=new THREE.Mesh(
    new THREE.BoxGeometry(4.4,.2,2.4),new THREE.MeshBasicMaterial()
  );
  roof.userData.exteriorRoof=true;
  root.add(roof);
  const access=new THREE.Group();
  access.userData.spatialRole='entry_access';
  access.position.z=1.7;
  access.add(new THREE.Mesh(
    new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial()
  ));
  root.add(access);

  const measured=measureBuildingFootprint(THREE,root);
  assert.ok(measured.structure);
  assert.ok(measured.roof);
  assert.ok(measured.access);
  assert.equal(Math.round(measured.structure.x1-measured.structure.x0),2);
  assert.equal(Math.round(measured.structure.z1-measured.structure.z0),4);
  assert.equal(Math.round(measured.roof.x1-measured.roof.x0),2);
  assert.equal(Math.round(measured.roof.z1-measured.roof.z0),4);
});

test('rendered footprint bounds come from transformed vertices, not synthetic AABB corners',()=>{
  const root=new THREE.Group();
  root.rotation.y=Math.PI/4;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([
    0,0,0, 2,0,0, 0,0,1
  ],3));
  root.add(new THREE.Mesh(geometry,new THREE.MeshBasicMaterial()));

  const measured=measureBuildingFootprint(THREE,root).structure;
  assert.ok(Math.abs(measured.x1-Math.SQRT2)<1e-6);
  assert.ok(Math.abs(measured.z0+Math.SQRT2)<1e-6);
});

test('inspector exposes independent electrical and audit layers',()=>{
  const ids=SPATIAL_INSPECTOR_LAYERS.map(layer=>layer.id);
  for(const required of ['trunk','poles','transformers','drops','underground','logical-graph','infringements']){
    assert.ok(ids.includes(required),`Falta la capa ${required}`);
  }
  assert.equal(ids.filter(id=>id==='logical-graph').length,1);
});

test('spatial summary counts authoritative parcel, building and infrastructure records',()=>{
  const result=spatialSummary({
    parcels:[{status:'ocupada'},{status:'disponible'},{status:'protegida'}],
    buildings:[{category:'residencial'},{category:'comercial'},{category:'industrial'}],
    utilities:[{id:'u1'},{id:'u2'}],
    world:{poles:[[0,0],[1,1]],transformers:[{}],serviceDrops:[{},{}]}
  });
  assert.deepEqual(result,{
    parcels:3,occupied:1,available:1,buildings:3,residential:1,commercial:1,
    utilities:2,poles:2,transformers:1,serviceDrops:2
  });
});

test('spatial audit incidents are ordered into explicit severity bands',()=>{
  assert.equal(auditSeverity('road_invasion'),'critica');
  assert.equal(auditSeverity('missing_access_route'),'critica');
  assert.equal(auditSeverity('sidewalk_invasion'),'alta');
  assert.equal(auditSeverity('building_overlap'),'alta');
  assert.equal(auditSeverity('rendered_parcel_invasion'),'alta');
  assert.equal(auditSeverity('rendered_footprint_mismatch'),'baja');
  assert.equal(auditSeverity('grid_cell_overlap'),'media');
  assert.equal(auditSeverity('grid_misaligned'),'baja');
});
