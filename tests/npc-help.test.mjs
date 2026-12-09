import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/04-floors.js',import.meta.url),'utf8');
const helper=source.slice(source.indexOf('function npcHelpOptions('),source.indexOf('gen=function(n)'));

test('help is tied to a real need and cannot be repeated for every NPC',()=>{
  const S={d:1,st:{},inv:['agua'],e:70,m:0};
  const npc={n:'Vecino',t:'stand',L:{thirst:80,h:70,hp:100,e:80}};
  const context=createContext({S,ITEMS:{agua:{}},addR:()=>{},H:()=>{}});
  runInContext(helper,context);
  assert.equal(runInContext('npcHelpOptions(npc)',Object.assign(context,{npc})).length,0);
  npc.L.thirst=10;
  const offers=runInContext('npcHelpOptions(npc)',context);
  assert.match(offers[0][0],/agua/);
  assert.match(offers[0][1](),/Ayudaste/);
  assert.equal(npc.L.thirst,55);
  assert.equal(S.inv.length,0);
  assert.equal(runInContext('npcHelpOptions(npc)',context).length,0);
});
