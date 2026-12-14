import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');
const start=source.indexOf('for(const b of B){if(!vis(b.x,b.z');
const end=source.indexOf('const hid=o=>',start);
const buildingPass=source.slice(start,end);

test('el recorrido de dibujo presenta los modelos de los puestos abiertos',()=>{
  assert.ok(start>=0&&end>start);
  const drawn=[];
  const scope={
    B:[
      {x:7.5,z:28,w:3.8,d:2.4,openAir:true,streetFoodVariant:'cart',int:{st:[]}},
      {x:7.5,z:38,w:3.8,d:2.4,openAir:true,streetFoodVariant:'grill',int:{st:[]}}
    ],
    L:[],f:.5,SW:800,vis:()=>true,P:()=>[400,300,10],
    house:building=>drawn.push(building.streetFoodVariant),
    drawOpenAirCanopy:()=>drawn.push('generic-canopy')
  };
  vm.runInNewContext(buildingPass,scope);
  for(const [,draw] of scope.L)draw();
  assert.deepEqual(drawn,['cart','grill']);
});
