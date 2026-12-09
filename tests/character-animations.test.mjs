import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const render=readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');
const registry=render.slice(render.indexOf('const CHARACTER_ANIMATIONS='),render.indexOf('initLife();',render.indexOf('const CHARACTER_ANIMATIONS=')));
const poses=render.slice(render.indexOf('function pose('),render.indexOf('let CQC=',render.indexOf('function pose(')));
const context=vm.createContext({tm:0,Math});
vm.runInContext(`${registry}\n${poses}\nglobalThis.animationApi={anm,pose,types:CHARACTER_ANIMATIONS};`,context);
const {anm,pose,types}=context.animationApi;

test('las nuevas acciones tienen articulaciones válidas y poses distintas',()=>{
  const names=['dance','think','eat','drink','sleep','talk','doubt','cheer','use','interact','receive','give'];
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

test('la animación temporal vence y la duración predeterminada es utilizable por jugador y NPC',()=>{
  const player={},npc={};
  assert.equal(anm(player,'dance'),true);
  assert.equal(player.aa,'dance');
  assert.equal(player.at,4);
  context.tm=10;
  assert.equal(anm(npc,'receive',1.8),true);
  assert.equal(npc.at,11.8);
  assert.equal(anm(null,'talk'),false);
});
