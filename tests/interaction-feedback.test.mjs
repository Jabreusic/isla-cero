import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('an NPC replies immediately and discards stale ambient speech',()=>{
  const source=readFileSync(new URL('../js/07-render.js',import.meta.url),'utf8');
  const speech=source.slice(source.indexOf('function showNextNpcSpeech('),source.indexOf('function variedShout('));
  const ctx=vm.createContext({tm:10,pl:{},console});
  vm.runInContext(speech,ctx);
  const npc={L:{},sh:'Voy al mercado',sht:14,_speechQueue:[{text:'Después paso por casa',duration:3,expiresAt:30}]};
  ctx.shout(npc,'¡Claro, te ayudo!',3,true);
  assert.equal(npc.sh,'¡Claro, te ayudo!');
  assert.equal(npc._speechQueue.length,0);
  assert.equal(npc.sht,13);
});

test('notifications retain consecutive distinct results without replacing the current one',()=>{
  const source=readFileSync(new URL('../js/01-state.js',import.meta.url),'utf8');
  const toastSource=source.slice(source.indexOf('function toast('),source.indexOf('function news('));
  const el={textContent:''};
  const timers=[];
  const ctx=vm.createContext({$:()=>el,formatPCMoneyText:s=>s,setTimeout:fn=>{timers.push(fn);return timers.length},clearTimeout:()=>{}});
  vm.runInContext(toastSource,ctx);
  ctx.toast('Acción completada');
  ctx.toast('Nuevo mensaje');
  ctx.toast('Nuevo mensaje');
  assert.equal(el.textContent,'Acción completada');
  assert.equal(ctx.toast.queue.length,1);
  timers.shift()();
  assert.equal(el.textContent,'Nuevo mensaje');
});
