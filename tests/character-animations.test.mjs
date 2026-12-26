import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const render=readFileSync(new URL('../js/07e-cardboard-sprites.js',import.meta.url),'utf8');
const registry=render.slice(render.indexOf('const CHARACTER_ANIMATIONS='),render.indexOf('function limb(',render.indexOf('const CHARACTER_ANIMATIONS=')));
const poses=render.slice(render.indexOf('function pose('),render.indexOf('function limbF(',render.indexOf('function pose(')));
const context=vm.createContext({tm:0,Math});
vm.runInContext(`${registry}\n${poses}\nglobalThis.animationApi={anm,cancelStationaryAnim,resolveEntityAnim,resolveAmbientAnim,pose,types:CHARACTER_ANIMATIONS,upperBody:UPPER_BODY_ANIMATIONS,stationary:STATIONARY_ANIMATIONS};`,context);
const {anm,cancelStationaryAnim,resolveEntityAnim,resolveAmbientAnim,pose,types,upperBody,stationary}=context.animationApi;

test('las nuevas acciones tienen articulaciones válidas y poses distintas',()=>{
  const names=['dance','think','eat','drink','sleep','talk','doubt','cheer','use','interact','receive','give','wash','counter','swim','block','aim'];
  const idle=JSON.stringify(pose(9,0,'idle',false,1));
  for(const name of names){
    assert.ok(Object.hasOwn(types,name),name);
    const p=pose(9,0,name,false,1);
    assert.notEqual(JSON.stringify(p),idle,name);
    assert.equal(p.ar.length,2,name);
    assert.equal(p.lg.length,2,name);
    assert.ok([p.rot,p.dx,p.dy,p.sx,p.sy,p.hr,...p.lg,...p.kn,...p.ar.flat()].every(Number.isFinite),name);
  }
  assert.equal(pose(9,0,'dance',false,1).ar[0][0]!==pose(9,0,'cheer',false,1).ar[0][0],true);
});

test('todas las animaciones registradas producen poses finitas',()=>{
  context.tm=1.25;
  for(const name of Object.keys(types)){
    const p=pose(9,0,name,false,1);
    assert.ok([p.rot,p.dx,p.dy,p.sx,p.sy,p.hr,...p.lg,...p.kn,...p.ar.flat()].every(Number.isFinite),name);
  }
});

test('animaciones de tren superior mezclan zancada de piernas al caminar sin deslizarse',()=>{
  context.tm=0.4;
  for(const name of ['wave','talk','drink','eat','phone','aim','pay','give']){
    assert.ok(upperBody.has(name),name);
    const still=pose(9,0,name,false,1);
    const moving=pose(9,1,name,false,1);
    assert.notDeepEqual(moving.lg,still.lg,`legs should animate while moving during ${name}`);
    assert.ok(Math.abs(moving.lg[0])>0.01,`non-zero stride for ${name}`);
  }
});

test('las animaciones estacionarias se cancelan al moverse y resolveEntityAnim mantiene coherencia',()=>{
  context.tm=5;
  const npc={t:'sit',mv:0};
  assert.equal(resolveEntityAnim(npc,{mv:0}),'sit');
  assert.equal(resolveEntityAnim(npc,{mv:1}),'walk');

  const player={pose:'sit',mv:0};
  anm(player,'sit',3);
  assert.equal(resolveEntityAnim(player,{mv:0}),'sit');
  assert.equal(resolveEntityAnim(player,{mv:1}),'walk');
  assert.equal(player.aa,'');
  assert.equal(player.at,0);

  const swimmer={t:'swim',mv:0};
  assert.equal(resolveEntityAnim(swimmer,{mv:0,inWater:true}),'swim');
  assert.equal(resolveEntityAnim(swimmer,{mv:0,inWater:false}),'idle');

  const fighter={mv:0};
  anm(fighter,'down',2);
  assert.equal(resolveEntityAnim(fighter,{mv:1,talking:true,aiming:true}),'down');

  const shooter={mv:1};
  assert.equal(resolveEntityAnim(shooter,{mv:1,aiming:true}),'aim');

  const cleaner={};
  anm(cleaner,'wash',2.6);
  assert.ok(stationary.has('wash'));
  assert.equal(cancelStationaryAnim(cleaner),true);
  assert.equal(cleaner.aa,'');
});

test('la animación temporal vence y la duración predeterminada es utilizable por jugador y NPC',()=>{
  context.tm=0;
  const player={},npc={};
  assert.equal(anm(player,'dance'),true);
  assert.equal(player.aa,'dance');
  assert.equal(player.at,4);
  context.tm=10;
  assert.equal(anm(npc,'receive',1.8),true);
  assert.equal(npc.at,11.8);
  assert.equal(anm(null,'talk'),false);
});

test('dormir en cama coloca visualmente al jugador sobre el colchón y no en el piso',()=>{
  const worldSrc=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
  const start=worldSrc.indexOf('function findNearbyBed(');
  const end=worldSrc.indexOf('function washPublic(',start);
  const sleepSlice=worldSrc.slice(start,end);
  const pl={x:-5.0,z:-2.2,aa:'',at:0};
  const bed={k:'bed',x:-6.2,z:-3.5,w:2.2,d:1.5,h:.68,sol:1};
  const ctx2=vm.createContext({
    Math,Number,Array,Object,tm:10,pl,cur:bed,
    upFloor:{id:'cuarto_p2',st:[bed]},inBld:null,
    S:{d:2,rent:5,e:30,hp:80,y:70,home:{ownBarrio:0,ownApto:0,aptoRent:0},appliances:{},util:{cama:0}},
    homePower:()=>true,advanceToHour:()=>{},anm:(o,a,d)=>{o.aa=a;o.at=10+d;return true}
  });
  vm.runInContext(`${sleepSlice}\nglobalThis.sleepHome=sleepHome;`,ctx2);
  ctx2.sleepHome('cuarto_p2');
  assert.ok(pl.bedSleep,'pl.bedSleep se activa al dormir en cama');
  assert.equal(pl.bedSleep.x,bed.x);
  assert.equal(pl.bedSleep.z,bed.z);
  assert.equal(pl.bedSleep.h,bed.h);
  assert.equal(pl.aa,'sleep');
  assert.equal(pl.x,-5.0,'mantiene la posición física válida fuera del colisionador de la cama');
  assert.equal(pl.z,-2.2);
});

test('buildingOccludesSegment optimizado bloquea paredes cerradas y permite puerta abierta',()=>{
  const worldSrc=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
  const start=worldSrc.indexOf('let _intBldsCache=null');
  const end=worldSrc.indexOf('return false}',start)+'return false}'.length;
  const occSlice=worldSrc.slice(start,end);
  const bldClosed={x:0,z:0,w:4,d:4,open:0,int:{entrySide:'north',dw:2}};
  const ctx3=vm.createContext({Math,B:[bldClosed,{x:0,z:0,w:4,d:4,int:null}]});
  vm.runInContext(`${occSlice}\nglobalThis.occ=buildingOccludesSegment;`,ctx3);
  assert.equal(ctx3.occ(0,5,0,0),true,'pared cerrada bloquea visión');
  bldClosed.open=1;
  assert.equal(ctx3.occ(0,5,0,0),false,'puerta norte abierta permite visión');
  assert.equal(ctx3.occ(-5,0,0,0),true,'pared oeste sigue bloqueando');
});

test('el botón de personaje (emoteDlg) organiza acciones coherentes sin sobrescribir gestos con talk',()=>{
  const uiSrc=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
  const start=uiSrc.indexOf('function emoteDlg(){');
  const end=uiSrc.indexOf("$('bA').addEventListener",start);
  const emoteSlice=uiSrc.slice(start,end);
  let lastShown=null;
  const pl={x:0,z:0,pose:'',aa:'',at:0,bedSleep:null};
  const S={e:35,h:60,thirst:70,inv:['agua','empanada'],wardrobe:{topOn:1,pantsOn:1,shoesOn:1,dirty:10,daysSame:0},groom:{hairLen:2,beardLen:0}};
  const ITEMS={agua:{n:'Agua',food:1},empanada:{n:'Empanada',food:1}};
  const ctx4=vm.createContext({
    Math,Object,Array,Number,String,pl,S,ITEMS,upFloor:{id:'cuarto_p2'},inBld:null,
    show:(obj)=>{lastShown=obj},
    toast:()=>{},adv:()=>{},eatFood:()=>'Comido',useVice:()=>'Usado',
    toggleGarment:(k)=>{S.wardrobe[k+'On']=S.wardrobe[k+'On']?0:1;return 'Cambiado'},
    trimGroom:()=>'Recortado',useToilet:()=>'Baño',washClothes:()=>'Lavado',
    findNearbyBed:()=>({k:'bed',x:-6,z:-3,d:1.5,h:.68}),
    startBedSleep:(bed,dur)=>{pl.bedSleep={x:bed.x,z:bed.z,h:bed.h,until:dur};pl.aa='sleep';return true},
    anm:(o,a,d)=>{o.aa=a;o.at=d;return true},
    cancelStationaryAnim:()=>false
  });
  vm.runInContext(`${emoteSlice}\nglobalThis.emoteDlg=emoteDlg;`,ctx4);
  ctx4.emoteDlg();
  assert.equal(lastShown.selfActionMenu,1,'marca selfActionMenu para evitar que triggerActionVisuals pise la animación');
  const rootOpts=lastShown.o();
  assert.ok(rootOpts.length<=6,`el anillo principal debe mantenerse compacto (${rootOpts.length} botones)`);
  assert.ok(rootOpts.some(o=>/Posturas y Descanso/.test(o[0])));
  assert.ok(rootOpts.some(o=>/Gestos/.test(o[0])));
  assert.ok(rootOpts.some(o=>/Consumir/.test(o[0])),'agrupa múltiples consumibles en un submenú limpio');

  // Abrir Gestos y ejecutar Bailar
  rootOpts.find(o=>/Gestos/.test(o[0]))[1]();
  const gestureOpts=lastShown.o();
  assert.ok(!gestureOpts.some(o=>/Comer|Beber|Dormir/.test(o[0])),'Gestos no incluye mímicas falsas de comer/beber/dormir');
  assert.ok(gestureOpts.some(o=>/Volver/.test(o[0])),'Gestos incluye botón Volver');
  gestureOpts.find(o=>/Bailar/.test(o[0]))[1]();
  assert.equal(pl.aa,'dance','Bailar activa la animación dance');

  // Abrir Posturas y recostarse junto a cama
  ctx4.emoteDlg();
  lastShown.o().find(o=>/Posturas/.test(o[0]))[1]();
  const poseOpts=lastShown.o();
  poseOpts.find(o=>/Recostarse/.test(o[0]))[1]();
  assert.ok(pl.bedSleep,'recostarse junto a una cama coloca al jugador sobre el colchón');

  // Abrir Prendas y Aseo: oculta recortar barba si beardLen === 0
  ctx4.emoteDlg();
  lastShown.o().find(o=>/Prendas/.test(o[0]))[1]();
  const gOpts=lastShown.o();
  assert.ok(gOpts.some(o=>/Recortar pelo/.test(o[0])));
  assert.ok(!gOpts.some(o=>/Recortar barba/.test(o[0])),'no ofrece recortar barba si ya está en nivel 0');
});

test('nuevas animaciones cotidianas, standby, posturas diferenciadas y reacciones ambientales son válidas y distintas',()=>{
  context.tm=1.1;
  const idle=JSON.stringify(pose(9,0,'idle',false,1));
  const extra=['toilet','sit_chair','sit_floor','push','breathe','look_around','sniff_armpit','hot','cold','bad_smell'];
  for(const name of extra){
    assert.ok(Object.hasOwn(types,name),name);
    const p=pose(9,0,name,false,1);
    assert.notEqual(JSON.stringify(p),idle,`${name} debe diferir de idle`);
    assert.ok([p.rot,p.dx,p.dy,p.sx,p.sy,p.hr,...p.lg,...p.kn,...p.ar.flat()].every(Number.isFinite),name);
  }
  const chair=pose(9,0,'sit_chair',false,1);
  const floor=pose(9,0,'sit_floor',false,1);
  assert.ok(floor.dy<chair.dy,'sentarse en el suelo debe bajar más el cuerpo que en silla');
  assert.notEqual(JSON.stringify(pose(9,0,'hot',false,1)),JSON.stringify(pose(9,0,'cold',false,1)));
  assert.notEqual(JSON.stringify(pose(9,0,'hot',false,1)),JSON.stringify(pose(9,0,'bad_smell',false,1)));

  // Standby idle cicla respiración profunda, mirar a los lados y olerse los sobacos
  context.tm=0;
  const idleCalm=pose(0,0,'idle',false,1);
  context.tm=4.9;
  const idleBreath=pose(0,0,'idle',false,1);
  context.tm=8.4;
  const idleLook=pose(0,0,'idle',false,1);
  context.tm=12.7;
  const idleSniff=pose(0,0,'idle',false,1);
  assert.ok(idleBreath.sy>idleCalm.sy,'standby incluye respiración profunda');
  assert.ok(Math.abs(idleLook.hr)>0.1,'standby incluye mirar a los lados');
  assert.ok(idleSniff.ar[1][0]>1.2,'standby incluye olerse los sobacos');

  // Reacciones ambientales solo se aplican en reposo y no pisan movimiento ni acciones activas
  context.tm=9.0;
  assert.equal(resolveAmbientAnim({k:0},{filterKey:'calor'}),'hot');
  assert.equal(resolveAmbientAnim({k:0},{filterKey:'frio'}),'cold');
  context.tm=1.0;
  assert.equal(resolveAmbientAnim({k:0},{nearBadSmell:true}),'bad_smell');
  context.tm=5.0;
  assert.equal(resolveAmbientAnim({k:0},{hygiene:15}),'sniff_armpit');
  assert.equal(resolveEntityAnim({mv:0},{mv:0,ambient:'hot'}),'hot');
  assert.equal(resolveEntityAnim({mv:1},{mv:1,ambient:'hot'}),'walk');
});
