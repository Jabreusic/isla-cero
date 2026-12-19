import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

const read=name=>readFileSync(new URL('../js/'+name+'.js',import.meta.url),'utf8');
function setup(){
  const S={d:1,t:600,y:95,e:80,outfit:0,wardrobe:{dirty:0},toiletDueDay:4,
    inv:['jabon'],ownedOutfits:[0],mask:0,phone:{bat:60},m:200};
  const ctx=createContext({S,toast(){},esc:String,LO:{9:{}},LK:{},H(){},
    payFunds(n){S.m-=n;return ''},advanceGameMinutes(n){S.t+=n},
    OUTFITS:[{n:'Normal',price:0},{n:'Formal',price:120}]});
  const state=read('01-state');
  runInContext(read('76-player-life')+';this.life=PLAYER_LIFE;'+
    state.slice(state.indexOf('function buyOutfit('),state.indexOf('const HAIR_TYPES=')),ctx);
  return {S,ctx,life:ctx.life};
}

test('baño conserva el reloj entre días, pierde higiene y se llena al usar el inodoro',()=>{
  const {S,ctx,life}=setup();
  assert.equal(life.bathroom(),100);
  S.d=2;S.t+=720;
  assert.equal(life.bathroom(),50);
  S.d=4;life.tick(40);
  assert.equal(life.bathroom(),0);
  assert.ok(S.y<95);
  ctx.useToilet();
  assert.equal(life.bathroom(),100);
  const saved=JSON.parse(JSON.stringify(S));
  ctx.S=saved;saved.d++;
  assert.equal(Math.round(life.bathroom()),67);
});

test('social y ocio bajan despierto, la radio recupera ocio y se respetan los topes',()=>{
  const {S,life}=setup();
  const p=life.state();
  life.tick(100,'sleep');assert.equal(p.social,75);
  life.tick(100,'work');assert.ok(p.social<75&&p.fun<70);
  const prior=p.fun;
  S.audioCfg={radioOn:1};life.tick(100);
  assert.ok(p.fun>prior);
  life.gain(100,100);assert.equal(p.social,100);assert.equal(p.fun,100);
  assert.match(life.panel(),/Imagen pública/);
});

test('comprar, vestir y lavar son acciones distintas y no se duplican propiedades',()=>{
  const {S,ctx,life}=setup();
  const initial=life.image().score;
  ctx.buyOutfit(1);ctx.buyOutfit(1);
  assert.equal(life.state().purchases,1);
  assert.ok(life.image().score>initial);
  assert.equal(life.image().premium,false);
  S.wardrobe.dirty=90;
  ctx.changeOutfit(1);assert.equal(life.image().premium,true);
  ctx.changeOutfit(0);assert.equal(S.wardrobe.dirty,90);
  ctx.washClothes();assert.equal(S.wardrobe.dirty,0);
  S.home={ownBarrio:1};S.homeSys={props:{casa_barrio:{role:'owner'},cuarto_p2:{role:'tenant'}}};
  S.bizEco={businesses:{x:{owner:'Jugador',status:'open'}}};
  assert.equal(life.image().homes,1);
  assert.equal(life.image().businesses,1);
});

test('los hábitos persisten después de un baño y la máscara evita comentarios personales',()=>{
  const {S,life}=setup();
  S.y=5;S.wardrobe.dirty=95;life.tick(4000);
  S.y=100;S.wardrobe.dirty=0;
  assert.equal(life.image().habit,'Descuido habitual');
  life.tick(5000);
  assert.equal(life.image().habit,'Cuida su presentación');
  assert.match(life.greeting('Ana'),/impecable/);
  S.mask=1;assert.equal(life.greeting('Ana'),'');
});
