import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const uiSource=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const worldSource=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const start=uiSource.indexOf('function contextualWorldTargets(){');
const end=uiSource.indexOf('\nfunction contextualPlayerState(){',start);
assert.ok(start>=0&&end>start,'contextual world target source should be present');
const targetSource=uiSource.slice(start,end);

test('the barber chair footprint matches the reusable 3D chair model',()=>{
  const buildingStart=worldSource.indexOf(
    "bld(13,24,7,5.2,3.6,'#db2777','Barbería Corte Cero'");
  const buildingEnd=worldSource.indexOf("\nbld(-13,24,",buildingStart);
  assert.ok(buildingStart>=0&&buildingEnd>buildingStart);
  const context={interior:null,bld(_x,_z,_w,_d,_h,_color,_name,_info,_action,interior){
    context.interior=interior;
  }};
  runInNewContext(worldSource.slice(buildingStart,buildingEnd),context);
  const chair=context.interior.st.find(item=>item.n==='Sillón de Barbería');
  assert.deepEqual([chair.w,chair.d,chair.h],[1,1.15,1]);
});

test('the 3D contextual target source exposes the live barber chair inside its building',()=>{
  const chair={
    n:'Sillón de Barbería',x:13,z:22.8,w:1,d:1.15,o:()=>[['Servicio',()=>true]]
  };
  const context={
    cur:null,upFloor:null,inBld:{int:{id:'barber',st:[chair]}},
    pl:{x:13,z:23.1},contextualIdentity:new WeakMap(),
    contextualVehicleTargets:new WeakMap(),contextualDoorTargets:new WeakMap(),
    contextualIdentityNext:0,clamp:(value,min,max)=>Math.max(min,Math.min(max,value)),
    WSD:{districtForPoint:()=> 'barrio'},
    act(){context.actedOn=context.tgt}
  };
  runInNewContext(`
    let tgt=null;
    function act(){globalThis.actedOn=tgt}
    function contextualId(){return 'furniture:barber-chair'}
    ${targetSource}
    globalThis.targets=contextualWorldTargets();
  `,context);
  assert.equal(context.targets.length,1);
  assert.equal(context.targets[0].target,chair);
  assert.equal(context.targets[0].interiorId,'barber');
  context.targets[0].actions.primary.run();
  assert.equal(context.actedOn,chair);
});

test('furniture interaction points honor authored access points and use a local reach radius',()=>{
  const chair={
    n:'Sillón de Barbería',x:13,z:22.8,w:1,d:1.15,
    accessPoint:{x:13,z:23.5},o:()=>[['Servicio',()=>true]]
  };
  const context={
    cur:null,upFloor:null,inBld:{int:{id:'barber',st:[chair]}},
    pl:{x:13,z:23.1},contextualIdentity:new WeakMap(),
    contextualVehicleTargets:new WeakMap(),contextualDoorTargets:new WeakMap(),
    contextualIdentityNext:0,clamp:(value,min,max)=>Math.max(min,Math.min(max,value)),
    WSD:{districtForPoint:()=> 'barrio'}
  };
  runInNewContext(`
    let tgt=null;
    function act(){}
    function contextualId(){return 'furniture:barber-chair'}
    ${targetSource}
    globalThis.target=contextualWorldTargets()[0];
  `,context);
  assert.equal(context.target.interactionPoint.x,13);
  assert.equal(context.target.interactionPoint.z,23.5);
  assert.equal(context.target.radius,1.35);
});
