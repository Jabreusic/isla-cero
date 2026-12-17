import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function loadPilotSource(overrides={}){
  const calls=[];
  let activeContext=null;
  const drawing={
    drawSprite(context,...args){
      calls.push({type:'sprite',context,args});
    },
    withContext(context,draw){
      const previous=activeContext;
      activeContext=context;
      try{return draw()}
      finally{activeContext=previous}
    }
  };
  const context={
    window:{ISLA_CHARACTER_DRAW:drawing},
    resolveEntityAnim:()=> 'walk',
    ANIMALIA:{
      drawAnimal(animal,x,y,size,options){
        calls.push({type:'animal',context:activeContext,animal,x,y,size,options});
      }
    },
    ...overrides
  };
  vm.runInNewContext(readFileSync(
    new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'
  ),context);
  return{source:context.window.ISLA_PILOT_SOURCE,calls};
}

function cardCanvas(){
  const operations=[];
  const context={
    setTransform(...args){operations.push(['setTransform',...args])},
    clearRect(...args){operations.push(['clearRect',...args])},
    getImageData(){throw new Error('No debe leerse la tarjeta píxel por píxel')},
    putImageData(){throw new Error('No debe reconstruirse la tarjeta píxel por píxel')},
    fillRect(){throw new Error('La tarjeta debe conservar su transparencia')},
  };
  return{
    output:{width:128,height:160,getContext:kind=>{
      assert.equal(kind,'2d');
      return context;
    }},
    context,operations
  };
}

test('character cards draw directly into a cleared transparent RGBA canvas',()=>{
  const{source,calls}=loadPilotSource();
  const{output,context,operations}=cardCanvas();

  source.renderCharacterCard({k:12,c:'#7c3aed',mv:1,fx:-1},output);

  assert.deepEqual(operations,[
    ['setTransform',1,0,0,1,0,0],
    ['clearRect',0,0,128,160]
  ]);
  assert.equal(calls.length,1);
  assert.equal(calls[0].type,'sprite');
  assert.equal(calls[0].context,context);
  assert.equal(calls[0].args[0],'#7c3aed');
  assert.equal(calls[0].args[5],1);
  assert.equal(typeof source.renderAlphaCard,'undefined');
});

test('Animalia cards use the same direct transparent drawing context',()=>{
  const{source,calls}=loadPilotSource();
  const{output,context,operations}=cardCanvas();
  const animal={species:'perro',x:3,z:4,fx:1,state:'play'};

  source.renderAnimalCard(animal,output);

  assert.deepEqual(operations,[
    ['setTransform',1,0,0,1,0,0],
    ['clearRect',0,0,128,160]
  ]);
  assert.deepEqual(calls.map(call=>call.type),['animal']);
  assert.equal(calls[0].context,context);
  assert.equal(calls[0].animal,animal);
  assert.deepEqual({...calls[0].options},{drawShadow:false,drawLabels:false});
});

test('direct card rendering surfaces character drawing errors',()=>{
  const{source}=loadPilotSource({
    window:{ISLA_CHARACTER_DRAW:{
      drawSprite(){throw new Error('render failure')},
      withContext(){throw new Error('unused')}
    }}
  });
  const{output}=cardCanvas();

  assert.throws(()=>source.renderCharacterCard({
    k:12,c:'#7c3aed',mv:1,fx:-1
  },output),/render failure/);
});
