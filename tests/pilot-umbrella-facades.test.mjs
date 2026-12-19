import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {createCartoonProtagonist} from '../js/61-pilot-protagonist.mjs';
import {createUmbrella,positionUmbrella} from '../js/60-pilot-umbrella.mjs';
import {addNativeFacade} from '../js/60-pilot-facades.mjs';
import {buildingLocalFootprint} from '../js/60-pilot-3d-interior.mjs';
import {compileStaticMeshes,releaseCompiledMeshes} from '../js/60-pilot-3d-model-compiler.mjs';
import {surfaceColor} from '../js/60-pilot-materials.mjs';
import {createAmbientDetails} from '../js/60-pilot-3d-details.mjs';
import {terrainTilesNear} from '../js/60-pilot-3d-terrain.mjs';

const root=new URL('../',import.meta.url);
const setup=readFileSync(new URL('tests/districts-integration.test.mjs',root),'utf8');
const createWorld=new Function('readFileSync','vm','root',
  setup.slice(setup.indexOf('function createFullWorldContext()'),setup.indexOf("test('el sistema procedural"))+
  ';return createFullWorldContext;')(readFileSync,vm,root);
const {ctx}=createWorld();
vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js',root),'utf8'),ctx);

test('el paraguas se abre solo bajo lluvia, a pie, en exterior y con inventario',()=>{
  const states=vm.runInContext(`(()=>{
    const check=()=>window.ISLA_PILOT_SOURCE.frame().umbrella;
    RAIN=.7;S.inv=[];const values=[check()];
    S.inv.push('paraguas');values.push(check());
    riding={t:'car'};values.push(check());riding=null;
    inBld=B.find(b=>b.int?.id==='rosa');values.push(check());inBld=null;
    RAIN=0;values.push(check());return values;
  })()`,ctx);
  assert.deepEqual([...states],[false,true,false,false,false]);
});

test('el mango sigue la mano sobre terreno elevado y cubre también al personaje clásico',()=>{
  const actor=createCartoonProtagonist(THREE);
  const scale=1.7/actor.getProportions().height;
  const umbrella=createUmbrella(),player={x:4,z:6,mv:1,umbrella:true};
  for(let i=0;i<35;i++){
    actor.update({...player,heading:i*.05},1/30,i/30);
    actor.root.position.y+=3;actor.root.scale.multiplyScalar(scale);
    positionUmbrella(umbrella,player,3,0,actor);
    assert.ok(umbrella.position.distanceTo(actor.anchors.objects.rightHand.getWorldPosition(new THREE.Vector3()))<1e-6);
    const bounds=new THREE.Box3().setFromObject(umbrella,true);
    assert.ok(bounds.max.y>5&&bounds.min.x<4&&bounds.max.x>4&&bounds.min.z<6&&bounds.max.z>6);
  }
  positionUmbrella(umbrella,player,3,Math.PI/2,null);
  assert.ok(Math.abs(umbrella.position.y-4.02)<.001);
});

test('las fachadas nativas dejan libre la entrada en todos los edificios migrados',t=>{
  const src=ctx.ISLA_PILOT_SOURCE;
  const buildings=src.buildings().filter(b=>b.ref?.int?.nativeFacade);
  const shops=buildings.filter(b=>b.ref.int.nativeFacade.label&&!b.ref.int.nativeFacade.central);
  const central=buildings.filter(b=>b.ref.int.nativeFacade.central);
  const homes=buildings.filter(b=>b.ref.int.nativeFacade.kind==='home');
  t.diagnostic(shops.length+' locales, '+central.length+' edificios del centro y '+homes.length+' viviendas');
  assert.equal(shops.length,11);
  assert.equal(central.length,14);
  assert.ok(homes.length>0);
  const geometry=new THREE.BoxGeometry();
  function box(parent,x,y,z,w,h,d,color){
    const mesh=new THREE.Mesh(geometry,new THREE.MeshPhongMaterial({color}));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  globalThis.document=ctx.document;
  try{
    for(const b of buildings){
      const {w,d}=buildingLocalFootprint(b.w,b.d,src.buildingRotation(b));
      const {dw,nativeFacade}=b.ref.int;
      const shell=new THREE.Group();
      addNativeFacade(shell,w,d,b.h,dw,nativeFacade,true,box);
      const passage=new THREE.Box3(new THREE.Vector3(-dw/2+.01,0,d/2-.1),
        new THREE.Vector3(dw/2-.01,2.1,d/2+1));
      for(const child of shell.children){
        assert.ok(!passage.intersectsBox(new THREE.Box3().setFromObject(child)),b.id);
      }
      compileStaticMeshes(shell,()=>false,true);
      assert.ok(shell.children.some(m=>m.userData.exteriorShellSide==='north'));
      releaseCompiledMeshes(shell);
    }
  }finally{delete globalThis.document}
});

test('el baño permite salir, El Nuevo tiene pasillo y las entradas del centro son transitables',()=>{
  const issues=vm.runInContext(`(()=>{
    const issues=[],src=window.ISLA_PILOT_SOURCE;
    for(const b of B.filter(b=>b.int?.nativeFacade?.central||['ducha','nuevo'].includes(b.int?.id))){
      const id=b.int.id;
      if(!INTERIOR.auditBuilding(b).ok)issues.push(id+' distribución');
      const floor=src.interiorFloor(id,b);
      if(floor.cx!==b.x||floor.cz!==b.z)issues.push(id+' planta');
      const [dx,dz]={north:[0,1],south:[0,-1],east:[1,0],west:[-1,0]}[b.int.entrySide];
      const x=b.x+dx*b.w/2,z=b.z+dz*b.d/2;
      for(const offset of [-.35,0,.35]){
        const q=id==='ducha'?pl:{};
        q.x=x+dx*1.5+dz*offset;q.z=z+dz*1.5+dx*offset;
        for(const dir of [-1,1]){
          for(let i=0;i<(id==='ducha'?48:35);i++){
            const px=q.x,pz=q.z;
            q.x+=dir*dx*.08;q.z+=dir*dz*.08;
            col(q,.42,true,px,pz);
          }
          if(((q.x-x)*dx+(q.z-z)*dz)*dir<1.2)issues.push([id,offset,dir]);
        }
      }
    }
    return issues;
  })()`,ctx);
  assert.deepEqual([...issues],[]);
});

test('los cristales de nevera y vitrina conservan su color y transparencia',()=>{
  for(const key of ['vitrina','display-fridge','refrigerated-case']){
    const model=ctx.ISLA_PILOT_SOURCE.model('furniture:'+key);
    const glass=model.parts.find(p=>p.id.includes('glass'));
    const {color,opacity}=surfaceColor(glass.faces.front);
    assert.ok(opacity>.1&&opacity<.6);
    assert.notEqual(color,'#b8a987');
  }
  assert.deepEqual(surfaceColor('rgba(104,194,220,.42)'),{color:'#68c2dc',opacity:.42});
});

test('las ventanas nocturnas tocan la pared real y no se generan en paradas sin paredes',()=>{
  const code=readFileSync(new URL('js/60-pilot-3d.mjs',root),'utf8');
  const state={worldGroup:new THREE.Group(),buildingGroups:new Map(),windowCutawayBuildingId:''};
  const shell={center:{x:.3,y:1.5,z:-.2},size:{x:5,y:3,z:4}};
  state.buildingGroups.set('local',{userData:{windowShell:shell}});
  state.buildingGroups.set('parada',{userData:{}});
  const sync=new Function('state','THREE',`
    const source={buildingRotation:()=>0,buildingKey:()=>''};
    const buildingHeight=()=>5,buildingGround=()=>({base:0});
    const windowPosition=new THREE.Vector3(),windowScale=new THREE.Vector3(),
      windowQuaternion=new THREE.Quaternion(),windowMatrix=new THREE.Matrix4(),
      windowUp=new THREE.Vector3(0,1,0),windowGeometry=new THREE.BoxGeometry(1,1,.04),
      buildingWindowDarkMaterial=new THREE.MeshBasicMaterial(),buildingWindowLitMaterial=buildingWindowDarkMaterial;
    ${code.slice(code.indexOf('function windowHash('),code.indexOf('function syncBuildings('))}
    return syncBuildingWindows;
  `)(state,THREE);
  sync([{id:'local',x:0,z:0,w:9,d:8},{id:'parada',x:30,z:5,w:3,d:2}],null);
  let total=0;
  for(const mesh of state.worldGroup.children)for(let i=0;i<mesh.count;i++){
    const m=new THREE.Matrix4();mesh.getMatrixAt(i,m);
    const {x,z}=new THREE.Vector3().setFromMatrixPosition(m);
    assert.ok(Math.abs(z+2.2)<.02||Math.abs(Math.abs(x-.3)-2.5)<.02);
    total++;
  }
  assert.equal(total,3);
});

test('la parada y el kiosco del oeste quedan fuera de la calzada con toda su huella',()=>{
  const src=ctx.ISLA_PILOT_SOURCE,world=src.staticWorld();
  const stops=src.outdoorObjects().filter(o=>o.x<-38&&['landmark:busstop','landmark:kiosk'].includes(o.key));
  assert.equal(stops.length,2);
  for(const {x,z,bounds} of stops)assert.ok(!world.roads.some(b=>
    x+bounds.x/2>b.x0&&x-bounds.x/2<b.x1&&z+bounds.z/2>b.z0&&z-bounds.z/2<b.z1));
});

test('la vegetación del centro se carga por sectores sin plantar árboles en las vías',()=>{
  const src=ctx.ISLA_PILOT_SOURCE,world=src.staticWorld();
  globalThis.document=ctx.document;
  try{
    const details=createAmbientDetails(THREE,world,()=>0,src.buildings());
    details.sync(terrainTilesNear(world.bounds,0,-75,43));
    let trees=0;
    details.root.traverse(mesh=>{
      if(mesh.geometry?.type!=='CylinderGeometry')return;
      for(let i=0;i<(mesh.count||1);i++){
        const m=new THREE.Matrix4();
        if(mesh.isInstancedMesh)mesh.getMatrixAt(i,m);
        else m.makeTranslation(mesh.position.x,mesh.position.y,mesh.position.z);
        const {x,z}=new THREE.Vector3().setFromMatrixPosition(m);
        assert.ok(![...world.roads,...world.sidewalks].some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1));
        trees++;
      }
    });
    assert.ok(trees>0);
    details.sync([]);assert.equal(details.tiles.size,0);details.dispose();
  }finally{delete globalThis.document}
});
