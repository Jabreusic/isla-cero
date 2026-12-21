import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const art=runInNewContext(read('js/52-product-art.js').toString()+
  '\n({cells:GAME_ICON_CELLS,productArt,placeIcon,phoneAppIcon})');

test('las tres hojas contienen 160 celdas únicas de 96 px y se instalan offline',()=>{
  for(const [file,rows] of [['interfaz.png',8],['interfaz-2.png',6],['interfaz-3.png',6]]){
    const png=read('icons/'+file);
    assert.equal(png.readUInt32BE(16),768);
    assert.equal(png.readUInt32BE(20),96*rows);
    assert.equal(png[25],6); // RGBA
    assert.ok(read('sw.js').includes('./icons/'+file));
  }
  assert.equal(art.cells.size,160);
});

test('cada aplicación de CERO-TEL y los 32 artículos nuevos tienen ilustración',()=>{
  const ui=read('js/06-ui.js').toString();
  const apps=ui.slice(ui.indexOf('const allApps=['),ui.indexOf('const html=',ui.indexOf('const allApps=[')));
  const ids=Array.from(apps.matchAll(/\['(\w+)','[^']+','[^']+','#/g),m=>m[1]);
  assert.ok(ids.length>=24);
  for(const id of ids)assert.match(art.phoneAppIcon(id,''),/game-icon/,id);
  const state=read('js/01-state.js').toString();
  for(const [id,i] of art.cells){
    if(i<80||i>=112)continue;
    assert.ok(state.includes(id+':{'),id);
    assert.match(art.productArt(id),/game-icon-2 product-art/,id);
  }
  assert.match(art.productArt('cables_arranque'),/--ix:7;--iy:5/);
});

test('los 16 destinos y 32 objetos de la tercera hoja usan la celda correcta',()=>{
  const world=read('js/02-world.js').toString();
  const state=read('js/01-state.js').toString();
  for(const [id,i] of art.cells){
    if(i<112)continue;
    const place=i<128;
    assert.ok(place?world.includes(`id:'${id}'`):state.includes(id+':{'),id);
    const html=place?art.placeIcon(id):art.productArt(id);
    assert.match(html,/game-icon-3/,id);
    assert.ok(html.includes(`--ix:${i%8};--iy:${Math.floor((i-112)/8)}`),id);
  }
  assert.equal(art.placeIcon('glp2'),art.placeIcon('glp1'));
});

test('tienda, mochila, teléfono y mapa resuelven iconos y mantienen alternativas',()=>{
  assert.match(art.productArt('alicate'),/--ix:1;--iy:4/);
  assert.match(art.productArt('chimi'),/--ix:6;--iy:0/);
  assert.equal(art.productArt('botella_agua'),art.productArt('agua'));
  assert.match(art.productArt('parche'),/^<svg/);
  assert.match(art.placeIcon('gas2'),/--ix:7;--iy:4/);
  assert.equal(art.placeIcon('desconocido'),'');
  assert.match(art.phoneAppIcon('map'),/--ix:2;--iy:3/);
  assert.equal(art.phoneAppIcon('desconocida','📻'),'📻');
});
