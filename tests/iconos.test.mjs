import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=path=>readFileSync(new URL('../'+path,import.meta.url));
const art=runInNewContext(read('js/52-product-art.js').toString()+
  '\n({cells:GAME_ICON_CELLS,productArt,placeIcon,phoneAppIcon})');

test('las seis hojas contienen 304 celdas únicas de 96 px y se instalan offline',()=>{
  for(const [file,rows] of [['interfaz.png',8],['interfaz-2.png',6],['interfaz-3.png',6],['interfaz-4.png',6],['interfaz-5.png',6],['interfaz-6.png',6]]){
    const png=read('icons/'+file);
    assert.equal(png.readUInt32BE(16),768);
    assert.equal(png.readUInt32BE(20),96*rows);
    assert.equal(png[25],6); // RGBA
    assert.ok(read('sw.js').includes('./icons/'+file));
  }
  assert.equal(art.cells.size,304);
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
    if(i<112||i>=160)continue;
    const place=i<128;
    assert.ok(place?world.includes(`id:'${id}'`):state.includes(id+':{'),id);
    const html=place?art.placeIcon(id):art.productArt(id);
    assert.match(html,/game-icon-3/,id);
    assert.ok(html.includes(`--ix:${i%8};--iy:${Math.floor((i-112)/8)}`),id);
  }
  assert.equal(art.placeIcon('glp2'),art.placeIcon('glp1'));
});

test('grafitis, Niebla, suministros, barrios y acciones ocupan 96 celdas distintas',()=>{
  const cells=new Set();
  for(const [name,i] of art.cells){
    if(i<160||i>=256)continue;
    const html=i>=224&&i<240?art.placeIcon(name):art.productArt(name);
    const [,sheet,x,y]=html.match(/game-icon-(\d).*--ix:(\d);--iy:(\d)/);
    assert.equal((Number(sheet)-4)*48+Number(y)*8+Number(x),i-160,name);
    cells.add([sheet,x,y].join());
  }
  assert.equal(cells.size,96);
});

test('los 50 artículos de vivienda usan las 48 ilustraciones nuevas y dos existentes',()=>{
  const src=read('js/20-home-system.js').toString();
  const catalog=runInNewContext(src.slice(src.indexOf('const HOME_CATALOG='),src.indexOf('const HOME_EXPANSIONS='))+'\nHOME_CATALOG');
  assert.equal(Object.keys(catalog).length,50);
  assert.equal(art.productArt('botellon_3d'),art.productArt('botellon_agua'));
  assert.equal(art.productArt('tanque_gas_3d'),art.productArt('tanque_gas'));
  for(const [id,i] of art.cells){
    if(i<256)continue;
    assert.equal(catalog[id].id,id);
    assert.match(art.productArt(id),/game-icon-6 product-art/);
    assert.ok(art.productArt(id).includes(`--ix:${i%8};--iy:${Math.floor((i-256)/8)}`),id);
  }
});

test('tienda, mochila, teléfono y mapa resuelven iconos y mantienen alternativas',()=>{
  assert.match(art.productArt('alicate'),/--ix:1;--iy:4/);
  assert.match(art.productArt('chimi'),/--ix:6;--iy:0/);
  assert.equal(art.productArt('botella_agua'),art.productArt('agua'));
  assert.match(art.productArt('spray_pintura'),/game-icon-5 product-art.*--ix:0;--iy:0/);
  assert.match(art.productArt('almuerzo_dia'),/^<svg/);
  assert.match(art.placeIcon('gas2'),/--ix:7;--iy:4/);
  assert.equal(art.placeIcon('desconocido'),'');
  assert.match(art.phoneAppIcon('map'),/--ix:2;--iy:3/);
  assert.equal(art.phoneAppIcon('desconocida','📻'),'📻');
});
