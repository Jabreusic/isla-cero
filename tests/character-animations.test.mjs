import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const render=readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');
const registry=render.slice(render.indexOf('const CHARACTER_ANIMATIONS='),render.indexOf('initLife();',render.indexOf('const CHARACTER_ANIMATIONS=')));
const poses=render.slice(render.indexOf('function pose('),render.indexOf('let CQC=',render.indexOf('function pose(')));
const context=vm.createContext({tm:0,Math});
vm.runInContext(`${registry}\n${poses}\nglobalThis.animationApi={anm,cancelStationaryAnim,resolveEntityAnim,pose,types:CHARACTER_ANIMATIONS,upperBody:UPPER_BODY_ANIMATIONS,stationary:STATIONARY_ANIMATIONS};`,context);
const {anm,cancelStationaryAnim,resolveEntityAnim,pose,types,upperBody,stationary}=context.animationApi;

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
