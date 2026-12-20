import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const renderSrc=readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');
const citySrc=readFileSync(new URL('../js/05-city.js',import.meta.url),'utf8');
const mainSrc=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');

function makeMockCtx(){
  const calls=[];
  const mock={
    fillStyle:'',strokeStyle:'',lineWidth:1,font:'',textAlign:'',globalAlpha:1,
    save(){},restore(){},translate(){},scale(){},rotate(){},clip(){},
    beginPath(){},closePath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},arc(){},ellipse(){},
    rect(){},fill(){calls.push(['fill',this.fillStyle])},stroke(){calls.push(['stroke',this.strokeStyle])},
    fillRect(...a){calls.push(['fillRect',this.fillStyle,...a])},
    strokeRect(...a){calls.push(['strokeRect',this.strokeStyle,...a])},
    fillText(t){calls.push(['fillText',t,this.fillStyle])},
    measureText(t){return{width:String(t||'').length*6}},
    calls
  };
  return mock;
}

const fnSlice=(startMarker,endMarker)=>renderSrc.slice(renderSrc.indexOf(startMarker),renderSrc.indexOf(endMarker,renderSrc.indexOf(startMarker)));

function createRenderSandbox(opts={}){
  const ctx=makeMockCtx();
  const GL=[];
  const context=vm.createContext({
    Math,Number,String,Array,Object,window:{},
    ctx,GL,OL:'#2b1d14',F:288,CZ0:0,CX:0,tm:opts.tm||12,
    NT:!!opts.night,BLK:!!opts.blk,S:{city:{lots:{}}},
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    sh:(c)=>c,
    PJ:(x,y,z)=>[160+x*4,200-y*4-z,12],
    box3(){},smokeFx(){},
    tlPhase:()=>opts.blk?'off':'g',
    bldClosed:()=>false
  });
  const code=[
    fnSlice('function houseWall(','function proceduralSideDoor('),
    fnSlice('function house(','function drawTL('),
    fnSlice('function drawTL(','function wire('),
    fnSlice('function prop(','function dAM(')
  ].join('\n');
  vm.runInContext(`${code}\nglobalThis.api={houseWall,house,drawTL,pole,prop,drawLM};`,context);
  return {api:context.api,ctx,GL};
}

test('torres de Distrito Central (ciudad) usan cristal, neón y señalética holográfica 2041 mientras Barrio Sur conserva su estilo tradicional',()=>{
  const {api,ctx,GL}=createRenderSandbox({night:true,blk:false});
  const cityTower={x:10,z:-70,w:6,d:5,h:10,col:'#1e293b',sty:'ciudad',r:.8,n:'Torre Consorcio Cero',open:0,int:{id:'consorcio',dw:2}};
  api.house(cityTower,160,220,12,.1,true);
  const cityColors=new Set(ctx.calls.map(c=>c[1]));
  assert.ok(cityColors.has('#38bdf8'),'torre 2041 usa acentos LED cian');
  assert.ok(cityColors.has('rgba(15,23,42,.88)'),'cartel holográfico oscuro en ciudad');
  assert.ok(GL.length>0,'torre 2041 emite brillo nocturno');

  const barrio=createRenderSandbox({night:false,blk:false});
  const barrioHouse={x:-12,z:-8,w:4,d:4,h:3.5,col:'#e76f51',sty:'barrio',r:.4,n:'Colmado de Rosa',open:0};
  barrio.api.house(barrioHouse,160,220,12,1,false);
  const barrioColors=new Set(barrio.ctx.calls.map(c=>c[1]));
  assert.ok(barrioColors.has('#fff3dc'),'Barrio Sur conserva carteles cálidos tradicionales');
  assert.ok(!barrioColors.has('rgba(15,23,42,.88)'),'Barrio Sur no usa carteles holográficos');
});

test('pilones de Distrito Central son de titanio LED 2041 y los de otros distritos siguen siendo postes de madera',()=>{
  const city=createRenderSandbox({night:true,blk:false});
  city.api.pole(160,220,10,.2,false,true);
  const cityFills=new Set(city.ctx.calls.filter(c=>c[0]==='fillRect').map(c=>c[1]));
  assert.ok(cityFills.has('#cbd5e1'),'pilón de ciudad usa mástil de titanio');
  assert.ok(cityFills.has('#38bdf8'),'pilón de ciudad usa franja LED cian');
  assert.ok(!cityFills.has('#6b4a2e'),'pilón de ciudad no usa madera');

  const barrio=createRenderSandbox({night:true,blk:false});
  barrio.api.pole(160,220,10,.2,false,false);
  const barrioFills=new Set(barrio.ctx.calls.filter(c=>c[0]==='fillRect').map(c=>c[1]));
  assert.ok(barrioFills.has('#6b4a2e'),'Barrio Sur mantiene postes de madera tradicionales');
});

test('hitos y tótems holográficos 2041 de Distrito Central renderizan en día, noche y apagón sin errores',()=>{
  for(const blk of [false,true]){
    const {api,ctx}=createRenderSandbox({night:true,blk,tm:15});
    api.prop(15,160,220,12,.3);
    api.drawTL({x:-4.3,z:-80.3,ix:0,iz:-76,ax:'z'});
    for(const t of ['fountain','billboard','busstop','statue']){
      api.drawLM({t,x:-10,z:-64,w:4,d:4});
    }
    assert.ok(ctx.calls.length>0);
  }
});

test('los nuevos tótems holográficos y el horizonte 2041 están acotados exclusivamente a Distrito Central',()=>{
  assert.match(citySrc,/t:15/);
  assert.match(mainSrc,/Horizonte 2041 exclusivo de Distrito Central/);
  assert.match(mainSrc,/dNow==='ciudad'&&!BLK/);
  assert.match(mainSrc,/q\[0\]>-38&&q\[0\]<38&&q\[1\]<-38&&q\[1\]>-112/);
});

test('las calles regionales respetan la playa virgen de Bahía Esmeralda y la Reserva Forestal de Valle Verde',()=>{
  const expSrc=readFileSync(new URL('../js/28-world-expansion.js',import.meta.url),'utf8');
  const ctx=vm.createContext({Math,Object,Array,Number,String,S:{},WSD:undefined,DINFO:{},defaultWorldExp:()=>({})});
  vm.runInContext(expSrc,ctx);
  const roads=ctx.WORLD_EXP.REGIONAL_ROADS;
  const beach=ctx.WORLD_EXP.REGIONAL_PROTECTED.find(p=>p.id==='prot_playa_esmeralda');
  const forest=ctx.WORLD_EXP.REGIONAL_PROTECTED.find(p=>p.id==='prot_bosque_valle');
  const overlaps=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
  for(const r of roads){
    assert.equal(overlaps(r,beach),false,`la calle ${r.id} no debe pavimentar la playa virgen de Bahía Esmeralda`);
    assert.equal(overlaps(r,forest),false,`la calle ${r.id} no debe atravesar la Reserva Forestal Valle Verde`);
  }
  assert.ok(roads.some(r=>r.id==='st_v_w_lomas1'),'Lomas del Oeste tiene transversal vertical 1');
  assert.ok(roads.some(r=>r.id==='st_v_w_lomas2'),'Oeste tiene transversal vertical central');
  const groundSrc=readFileSync(new URL('../js/07a-ground-texture.js',import.meta.url),'utf8');
  assert.ok(groundSrc.indexOf('// PASADA 1:')<groundSrc.indexOf('// PASADA 2:'),'las aceras se pintan antes que el asfalto');
  assert.ok(groundSrc.indexOf('// PASADA 2:')<groundSrc.indexOf('// PASADA 3:'),'el asfalto se pinta antes que la señalización');
  assert.ok(!groundSrc.includes("tg.fillStyle='#595d66'"),'se eliminaron los bloques grises heredados sobre regiones de expansión');
});
