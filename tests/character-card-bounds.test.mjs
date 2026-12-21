import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {Matrix3,Vector2} from '../vendor/three/package/build/three.module.js';

// Reproducir la pila de transformaciones del lienzo sin depender del navegador.
function trackingContext(width,height,label){
  let matrix=new Matrix3();
  const stack=[];
  function point(x,y){
    const p=new Vector2(x,y).applyMatrix3(matrix);
    assert.ok(p.x>0&&p.x<width&&p.y>0&&p.y<height,
      label+' ('+p.x+', '+p.y+')');
  }
  function rect(x,y,w,h){
    point(x,y);point(x+w,y);point(x,y+h);point(x+w,y+h);
  }
  return new Proxy({
    save(){stack.push(matrix.clone())},
    restore(){matrix=stack.pop()},
    translate(x,y){matrix.multiply(new Matrix3().makeTranslation(x,y))},
    rotate(a){matrix.multiply(new Matrix3().makeRotation(a))},
    scale(x,y){matrix.multiply(new Matrix3().makeScale(x,y))},
    arc(x,y,r){this.ellipse(x,y,r,r)},
    ellipse(x,y,rx,ry){
      for(let i=0;i<16;i++)point(x+rx*Math.cos(i*Math.PI/8),y+ry*Math.sin(i*Math.PI/8));
    },
    fillText(text,x,y){point(x,y)},
    moveTo:point,lineTo:point,rect,roundRect:rect,fillRect:rect,strokeRect:rect
  },{get:(target,key)=>target[key]??(()=>{})});
}

test('el jugador y los NPC caben en ambas tarjetas durante caídas y reposo',()=>{
  const sandbox={window:{},S:{e:80},pl:{},tm:0,ctx:null,legacyMainContext:{},
    OL:'#111',sh:c=>c,clamp:(v,min,max)=>Math.max(min,Math.min(max,v))};
  vm.runInNewContext(readFileSync(new URL('../js/07e-cardboard-sprites.js',import.meta.url),'utf8'),sandbox);
  for(const [width,height,y,u] of [[224,184,160,42],[224,192,161,43]])
  for(const k of [9,12])for(const fx of [-1,1])for(const view of ['f','s','db'])
  for(const action of ['fall','sleep','lie','down','sf_knockdown','sit'])
  for(const t of [0,Math.PI/24,Math.PI/8,1.1]){
    sandbox.tm=t;
    const ctx=trackingContext(width,height,[k,fx,view,action,t].join(' '));
    sandbox.window.ISLA_CHARACTER_DRAW.drawSprite(ctx,'#369',width/2,y,u,k,0,fx,0,false,action,false,view,false);
  }
});
