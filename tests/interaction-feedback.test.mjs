import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('an NPC replies immediately and discards stale ambient speech',()=>{
  const source=readFileSync(new URL('../js/07d-world-simulation.js',import.meta.url),'utf8');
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

test('ambient NPC chatter is blocked while the player is talking to that NPC',()=>{
  const source=readFileSync(new URL('../js/07d-world-simulation.js',import.meta.url),'utf8');
  const speech=source.slice(source.indexOf('function showNextNpcSpeech('),source.indexOf('function variedShout('));
  const npc={n:'Doña Rosa',L:{},sh:'¡Buen día! ¿Qué tal?',sht:14,_speechQueue:[{text:'Voy a buscar agua',duration:2,expiresAt:30,priority:false}]};
  const ctx=vm.createContext({tm:10,pl:{},cur:{n:'Doña Rosa',actor:npc,deepConversation:true},console});
  vm.runInContext(speech,ctx);

  // Random ambient shout without priority is ignored during active conversation
  ctx.shout(npc,'¡Tengo hambre!',2.4);
  assert.equal(npc.sh,'¡Buen día! ¿Qué tal?');
  // Even after current bubble expires, stale non-priority queued chatter is discarded
  ctx.tm=16;
  assert.equal(ctx.showNextNpcSpeech(npc),false);
  assert.equal(npc._speechQueue.length,0);
  // Priority dialogue response still renders immediately
  ctx.shout(npc,'En Barrio Sur todos estamos atentos al apagón.',3,true);
  assert.match(npc.sh,/Barrio Sur/);
});

test('head bubbles avoid 3rd-person narrator bios and notifications strip dialogue headers cleanly',()=>{
  const ui=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
  const helpers=ui.slice(ui.indexOf('function npcGreetingBubble('),ui.indexOf('function findDialogActor('));
  const ctx=vm.createContext({S:{t:600},R:()=>10,isEnemy:()=>false});
  vm.runInContext(`${helpers}\nglobalThis.extract=extractBubbleLine;globalThis.notify=actionNotificationText;`,ctx);

  const rosa={n:'Doña Rosa',clerk:1,L:{hp:90,h:80,thirst:80}};
  // 3rd-person bio becomes a natural 1st-person greeting
  const greeting=ctx.extract('Rosa atiende el colmado desde las 6.','',rosa);
  assert.doesNotMatch(greeting,/atiende el colmado/i);
  assert.match(greeting,/orden|día|tardes|noches|tal/i);
  // Failed action produces no fake cheerful bubble
  assert.equal(ctx.extract('Necesitas $25 para compensar el daño.','🕊️ Disculparte',rosa),'');
  // Pure dialogue with header produces empty notification after bubble already showed it
  const spoken='La vuelta por Barrio Sur sigue igual.';
  assert.equal(ctx.notify(`Doña Rosa (Conocido · Conocimiento 20% · barrio):\n«${spoken}»`,[spoken]),'');
  // Discovery note is preserved cleanly without leaking the NPC header
  const withDiscovery=ctx.notify(`Doña Rosa (Conocido · Conocimiento 20% · barrio):\n«${spoken}»\n\n🔍 Descubriste sobre Doña Rosa: Le gusta el merengue.`,[spoken]);
  assert.equal(withDiscovery,'🔍 Descubriste sobre Doña Rosa: Le gusta el merengue');
});
