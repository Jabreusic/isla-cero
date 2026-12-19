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
  const shops=buildings.filter(b=>b.ref.int.nativeFacade.label);
  const homes=buildings.filter(b=>b.ref.int.nativeFacade.kind==='home');
  t.diagnostic(shops.length+' locales y '+homes.length+' viviendas');
  assert.equal(shops.length,11);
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
