import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('owned regional homes persist decor, collision and editable room zones',()=>{
  const root=new URL('../',import.meta.url);
  const source=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
  const setup=source.slice(source.indexOf('function createFullWorldContext()'),
    source.indexOf("test('el sistema procedural"));
  const createWorld=new Function('readFileSync','vm','root',
    `${setup}; return createFullWorldContext;`)(readFileSync,vm,root);
  const {ctx}=createWorld();
  const result=JSON.parse(JSON.stringify(vm.runInContext(`(() => {
    S.worldExp.homes.lomasOwn=1;
    S.phys.homeDecor.casa_lomas={wc:'#dbeafe',fl:'wood',placed:[
      {uid:'regional_test',itemId:'sofa_sala',name:'Sofá propio',k:'sofa',c:'#ea580c',
        x:-104,z:-11.6,w:.8,d:.7,h:.55,rot:0,on:1}
    ]};
    PHYS.syncRegionalHomeBuildings();
    PHYS.syncRegionalHomeBuildings();
    const b=B.find(item=>item.int&&item.int.id==='casa_lomas');
    const furniture=b.int.st.filter(item=>item.decorUid==='regional_test');
    const plan=INTERIOR_EDITOR.buildingPlan(b);
    INTERIOR_EDITOR.floor=plan;INTERIOR_EDITOR.syncSpatialFloor();INTERIOR_EDITOR.floor=null;
    return{editable:INTERIOR_EDITOR.canCustomize('casa_lomas'),zones:plan.zones.length,
      furniture:furniture.length,collision:furniture[0]&&CO.includes(furniture[0]._collisionRect),
      stations:ST.filter(item=>item.decorUid==='regional_test').length,
      registered:!!WSD.INT.interiors.int_casa_lomas.objects.regional_test,
      wall:b.int.wc};
  })()`,ctx)));
  assert.deepEqual(result,{editable:true,zones:3,furniture:1,collision:true,
    stations:1,registered:true,wall:'#dbeafe'});
});
