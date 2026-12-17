import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('the 3D pilot resolves model-backed category buildings and street-food stalls',()=>{
  const models=Object.fromEntries([
    'barrio','barrio-shop','civic','ciudad','puerto','street-food-grill'
  ].map(key=>[`building:${key}`,{bounds:{x:4,y:3,z:2}}]));
  const context={
    window:{ISLA_MODEL_DATA:{models}},
    resolveBuildingModelKey:building=>building.streetFoodVariant==='grill'
      ?'street-food-grill':building.sty||'barrio'
  };
  vm.runInNewContext(readFileSync(
    new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'
  ),context);
  const source=context.window.ISLA_PILOT_SOURCE;

  assert.equal(source.buildingKey({
    name:'Negocio nuevo',category:'business',district:'barrio'
  }),'barrio-shop');
  assert.equal(source.buildingKey({
    name:'Edificio público',category:'public',district:'ciudad'
  }),'civic');
  assert.equal(source.buildingKey({
    name:'Puesto El Chimi',streetFoodVariant:'grill',sty:'barrio',
    int:{id:'puesto_chimi'}
  }),'street-food-grill');
});
