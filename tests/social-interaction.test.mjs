import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../js/17-life-network.js', import.meta.url), 'utf8');

function world(){
  const S={d:1,t:720,met:{},rel:{},social:{allies:[],enemies:[],partner:''},life:{inited:1,profiles:{},knowledge:{},rels:{},memories:[],posts:[],newsPortal:[],chats:{},rumors:[],rep:{barrio:0,trabajo:0,comercio:0,amigos:0,digital:0},following:[],blocked:[]}};
  let saves=0;
  const ctx=vm.createContext({S,Math,console,NP:[],AM:[],DINFO:{barrio:{n:'Barrio Sur'}},distAt:()=> 'barrio',pp:n=>[n.x||0,n.z||0],clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),save:()=>{saves++}});
  vm.runInContext(`${source}\nglobalThis.life=LIFE;`,ctx);
  return {S,life:ctx.life,npcs:ctx.NP,saves:()=>saves};
}

test('four unpaid rent days remove an NPC home and repayment restores it',()=>{
  const {S,life,npcs}=world();
  const home={buildingId:'casa_barrio',floorId:'cuarto_p2',name:'Cuarto',district:'barrio'};
  const npc={n:'Vecino endeudado',L:{m:0,h:80,e:80,hp:80},settlement:{home}};
  npcs.push(npc);
  life.profile(npc.n);
  for(let day=1;day<=4;day++){
    S.d=day;
    life.settleEconomicHousehold({members:[npc.n],arrears:day===1?0:10*day});
  }
  assert.equal(npc.settlement.home,null);
  assert.equal(life.economicRecord(npc.n).housingStatus,'sin hogar');
  npc.L.m=100;
  S.d=5;
  life.settleEconomicHousehold({members:[npc.n],arrears:40});
  assert.equal(npc.settlement.home,home);
  assert.equal(life.economicRecord(npc.n).housingStatus,'alojado');
});

test('dos NPC cercanos pueden iniciar una relación sin intervención del jugador',()=>{
  const {life,npcs}=world();
  const a={n:'Ana del barrio',x:0,z:0,vis:1,L:{m:50,h:80,e:80,hp:80}};
  const b={n:'Beto del barrio',x:1,z:1,vis:1,L:{m:50,h:80,e:80,hp:80}};
  npcs.push(a,b);
  life.profile(a.n).traits.warmth=80;
  life.profile(b.n).traits.warmth=80;
  life.adjustRel(a.n,b.n,{know:30,aff:50,trust:40,attract:40});
  life.adjustRel(b.n,a.n,{know:30,aff:50,trust:40,attract:40});
  life.autonomousSocialStep();
  assert.equal(life.getRel(a.n,b.n).tag,'pareja');
});

test('un amigo pregunta por el jugador tras una semana de silencio y respeta la espera',()=>{
  const {S,life}=world();
  S.met['Vecina Carmen']=1;
  life.adjustRel('Vecina Carmen','Jugador',{aff:40,trust:30,know:40});
  life.getKnowledge('Vecina Carmen').lastTalkD=1;
  S.d=8;
  life.socialAbsenceTick();
  const thread=S.life.chats['dm_Vecina Carmen'];
  assert.equal(thread.msgs.length,1);
  S.d=9;
  life.socialAbsenceTick();
  assert.equal(thread.msgs.length,1);
  S.d=22;
  life.socialAbsenceTick();
  assert.equal(thread.msgs.length,2);
});

test('la clínica conserva una cola de urgencias y limita la atención diaria',()=>{
  const {S,life}=world();
  for(let i=0;i<6;i++)assert.equal(life.reserveClinicSlot(`Paciente ${i}`,'clinica',20).ok,true);
  assert.equal(life.reserveClinicSlot('Paciente estable','clinica',10).ok,false);
  assert.equal(life.reserveClinicSlot('Paciente grave','clinica',90).ok,false);
  S.d=2;
  assert.equal(life.reserveClinicSlot('Paciente grave','clinica',90).ok,true);
  assert.equal(life.reserveClinicSlot('Paciente estable','clinica',10).ok,true);
  assert.equal(S.life.clinics.clinica.served.length,2);
});

test('una deuda médica se descuenta gradualmente del próximo turno de trabajo',()=>{
  const {life,npcs}=world();
  const npc={n:'Paciente trabajador',L:{m:0,e:80,fun:80,social:80}};
  npcs.push(npc);
  life.economicRecord(npc.n).medicalDebt=30;
  life.finishEconomicShift(npc.n,20);
  assert.equal(npc.L.m,14);
  assert.equal(life.economicRecord(npc.n).medicalDebt,24);
});

test('a hostile NPC keeps distance and does not advance discovery',()=>{
  const {life,S}=world(),npc={n:'Vecina Carmen',L:{h:80,e:80,hp:90,social:80}};
  life.adjustRel(npc.n,'Jugador',{aff:-35,trust:-30,resent:30});
  const before=life.getKnowledge(npc.n).level;
  assert.match(life.converse(npc,'general'),/mantener distancia|arreglar las cosas/);
  assert.equal(life.getKnowledge(npc.n).level,before);
  assert.equal(S.met[npc.n],undefined);
});

test('private secret requires trust even when discovery is complete',()=>{
  const {life}=world(),npc={n:'Vecina Carmen',L:{h:80,e:80,hp:90,social:80}};
  const kn=life.getKnowledge(npc.n);
  kn.level=100;
  life.adjustRel(npc.n,'Jugador',{trust:20,know:70});
  for(let i=0;i<8;i++)assert.doesNotMatch(life.converse(npc),/Guarda copias de documentos/);
  assert.equal(kn.revealed.includes('secret'),false);
  life.adjustRel(npc.n,'Jugador',{trust:50});
  assert.match(life.converse(npc),/Guarda copias de documentos|Mi meta es/);
  for(let i=0;i<10&&!kn.revealed.includes('secret');i++)life.revealClue(npc.n,0,'conversación');
  assert.equal(kn.revealed.includes('secret'),true);
});

test('listening responds to a real need and has a cooldown',()=>{
  const {life,S}=world(),npc={n:'Yeyo, ambulante',L:{h:80,e:80,hp:90,social:12}};
  const first=life.listen(npc);
  assert.match(first,/casi no hablo con nadie/);
  assert.equal(npc.L.social,20);
  const trust=life.relSide(npc.n,'Jugador').trust;
  assert.match(life.listen(npc),/Ya te conté/);
  assert.equal(life.relSide(npc.n,'Jugador').trust,trust);
  S.t+=121;
  assert.match(life.listen(npc),/casi no hablo con nadie/);
});

test('conversation remembers recent replies across NPC instances',()=>{
  const {life}=world();
  const npc={n:'Yeyo, ambulante',L:{h:80,e:80,hp:90,social:80}};
  const first=life.converse(npc,'comida');
  const second=life.converse({...npc},'comida');
  assert.notEqual(first,second);
  assert.equal(life.getKnowledge(npc.n).lastReplies.comida.length,2);
});

test('deep conversation records the topic and intention for later recall',()=>{
  const {life}=world();
  const npc={n:'Mateo, sindicalista',L:{h:80,e:80,hp:90,social:80}};
  life.recordConversationIntention(npc,'negociar','trabajo');
  life.converse(npc,'trabajo');
  const conversation=life.getKnowledge(npc.n).conversation;
  assert.equal(conversation.lastIntention,'negociar');
  assert.equal(conversation.lastTopic,'trabajo');
  assert.equal(conversation.topics.trabajo,1);
  assert.equal(Array.from(conversation.discussed).join(','),'trabajo');
});

test('deep conversation rejects critical needs and occupied or hidden NPCs',()=>{
  const {life}=world();
  const unknown={n:'Desconocido',vis:1,L:{h:80,e:80,hp:90,social:80}};
  assert.equal(life.conversationAvailability(unknown).ok,true);
  unknown.L.hp=20;
  assert.equal(life.conversationAvailability(unknown).ok,false);
  unknown.L.hp=90;
  unknown.vis=0;
  assert.equal(life.conversationAvailability(unknown).ok,false);
  const clerk={n:'Comerciante ocupada',vis:1,clerk:1,L:{h:80,e:80,hp:90,social:80}};
  const availability=life.conversationAvailability(clerk);
  assert.equal(availability.short,true);
});

test('diagnostic describes the active conversation and emotional state',()=>{
  const {life}=world();
  const npc={n:'Vecina Carmen',vis:1,L:{h:80,e:80,hp:90,social:80}};
  life.recordConversationIntention(npc,'escuchar','barrio');
  life.converse(npc,'barrio');
  const diagnostic=life.conversationDiagnostic(npc);
  assert.equal(diagnostic.npc,npc.n);
  assert.equal(diagnostic.conversation.lastIntention,'escuchar');
  assert.equal(diagnostic.availability.ok,true);
  assert.equal(typeof diagnostic.emotionalState,'string');
});

test('chat shares only rumors the responding NPC knows',()=>{
  const {life,S}=world();
  const name='Yeyo, ambulante';
  life.adjustRel(name,'Jugador',{trust:20});
  S.life.rumors=[{currentText:'Un rumor reservado',knownBy:['Vecina Carmen']}];
  const thread={name,id:'dm_yeyo',isGroup:false,msgs:[],pendingReply:{who:name,dueMin:0,topic:'chisme'}};
  S.life.chats[thread.id]=thread;
  life.processPendingReplies();
  assert.doesNotMatch(thread.msgs.at(-1).text,/rumor reservado/);
  S.life.rumors[0].knownBy.push(name);
  thread.pendingReply={who:name,dueMin:0,topic:'chisme'};
  life.processPendingReplies();
  assert.match(thread.msgs.at(-1).text,/rumor reservado/);
});

test('deep conversation tracks promises across days, shares real news, and adapts humor to mood',()=>{
  const dwSource=readFileSync(new URL('../js/55-dialogue-world.js',import.meta.url),'utf8');
  const S={d:2,t:720,ev:'alza',sectors:{barrio:{st:'normal'}},inv:['empanada'],met:{},rel:{},social:{allies:[],enemies:[],partner:''},life:{inited:1,profiles:{},knowledge:{},rels:{},memories:[],posts:[],newsPortal:[{id:'art1',cat:'economia',d:2,title:'Suben los precios del colmado',summary:'Comerciantes ajustan tarifas.'}],chats:{},rumors:[],rep:{barrio:0,trabajo:0,comercio:0,amigos:0,digital:0},following:[],blocked:[]}};
  const minds={};
  const ctx=vm.createContext({
    S,Math,console,NP:[],AM:[],DINFO:{barrio:{n:'Barrio Sur'}},
    ITEMS:{empanada:{n:'Empanada',food:1}},
    distAt:()=> 'barrio',pp:n=>[n.x||0,n.z||0],clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),save:()=>{},
    NPC_MIND:{
      PLACE_DIRECTORY:{comida:[{id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:8}]},
      getMind(name){return minds[name]??=({name,occupation:'residente',district:'barrio',needs:{hambre:40},knownPlaces:['rosa'],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}})},
      getPlayerAwareness:()=>({events:[]}),objectsForNeed:()=>[],recommendPlace:()=>({ok:true,placeName:'Colmado de Rosa'})
    }
  });
  vm.runInContext(`${source}\n${dwSource}\nglobalThis.life=LIFE;`,ctx);
  const npc={n:'Vecina Carmen',vis:1,L:{h:40,e:80,hp:90,social:70}};
  ctx.life.adjustRel(npc.n,'Jugador',{aff:35,trust:25,know:30});
  ctx.life.startDeepConversation(npc,'comida');

  // Sharing real news transfers it into NPC_MIND.knownFacts
  const shareReply=ctx.life.respondDeep(npc,'compartir','comida',false);
  assert.match(shareReply,/Suben los precios del colmado/);
  assert.ok(minds[npc.n].knownFacts.some(f=>f.topic==='noticia:art1'));

  // Promising creates a persistent commitment remembered on a later day
  const promiseReply=ctx.life.respondDeep(npc,'prometer','comida',false);
  assert.match(promiseReply,/recordar tu palabra|echa.*mano/i);
  S.d=3;
  ctx.life.startDeepConversation(npc,'comida');
  const nextDayOpening=ctx.life.respondDeep(npc,'informarse','comida',true);
  assert.match(nextDayOpening,/quedamos/i);
  const opts=ctx.life.deepOptions(npc,'comida');
  assert.ok(opts.some(o=>o.intention==='cumplir_promesa'));
  const trustBefore=ctx.life.relSide(npc.n,'Jugador').trust;
  const fulfillReply=ctx.life.respondDeep(npc,'cumplir_promesa','comida',false);
  assert.match(fulfillReply,/Cumpliste tu palabra/);
  assert.ok(ctx.life.relSide(npc.n,'Jugador').trust>trustBefore);
  assert.equal(ctx.life.getKnowledge(npc.n).conversation.commitments[0].status,'cumplida');

  // Joking when the NPC is angry/resentful gets pushback
  ctx.life.adjustRel(npc.n,'Jugador',{resent:30});
  const jokeReply=ctx.life.respondDeep(npc,'bromear','comida',false);
  assert.match(jokeReply,/no estoy para chistes/i);
});

test('smart dynamic conversation buttons react to NPC needs, questions, tips, and social referrals',()=>{
  const dwSource=readFileSync(new URL('../js/55-dialogue-world.js',import.meta.url),'utf8');
  const S={d:4,t:720,ev:'alza',hp:35,e:70,m:50,st:{},sectors:{barrio:{st:'normal'}},inv:['agua'],met:{},rel:{},social:{allies:[],enemies:[],partner:''},life:{inited:1,profiles:{},knowledge:{},rels:{},memories:[],posts:[],newsPortal:[],chats:{},rumors:[],rep:{barrio:0,trabajo:0,comercio:0,amigos:0,digital:0},following:[],blocked:[]}};
  const minds={};
  const carmen={n:'Vecina Carmen',vis:1,L:{h:80,thirst:28,e:80,hp:90,social:70}};
  const rosa={n:'Doña Rosa',vis:1,L:{h:80,thirst:80,e:80,hp:90,social:70}};
  const ctx=vm.createContext({
    S,Math,console,NP:[carmen,rosa],AM:[],DINFO:{barrio:{n:'Barrio Sur'}},
    ITEMS:{agua:{n:'Agua',drink:1}},
    distAt:()=> 'barrio',pp:n=>[n.x||0,n.z||0],clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),save:()=>{},
    NPC_MIND:{
      PLACE_DIRECTORY:{comida:[{id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:8}]},
      getMind(name){return minds[name]??=({name,occupation:'residente',district:'barrio',needs:{sed:name==='Vecina Carmen'?28:80,hambre:80},knownPlaces:['rosa'],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}})},
      getPlayerAwareness:()=>({events:[]}),objectsForNeed:()=>[],recommendPlace:()=>({ok:true,placeName:'Colmado de Rosa'})
    }
  });
  vm.runInContext(`${source}\n${dwSource}\nglobalThis.life=LIFE;`,ctx);
  ctx.life.adjustRel(carmen.n,'Jugador',{aff:35,trust:30,know:40});
  ctx.life.adjustRel(carmen.n,rosa.n,{know:25,aff:25,trust:25,respect:20});
  ctx.life.startDeepConversation(carmen,'general');
  // Seed a turn where Carmen asks how the player's day is going while thirsty
  const session=ctx.life.getKnowledge(carmen.n).conversation.session;
  session.turns.push({intention:'informarse',topic:'general',emotional:'preocupación',response:'Vecina Carmen: «Hace calor y necesito agua. ¿Cómo va tu día?»',day:4,time:720});

  const opts=ctx.life.deepOptions(carmen,'general');
  // Exit button stays accessible on page 1 (within first 5 options)
  const exitIdx=opts.findIndex(o=>o.intention==='despedirse');
  assert.ok(exitIdx>=0&&exitIdx<=4,`Despedirse should be on page 1, got index ${exitIdx}`);
  // Dynamic water-sharing action, direct question reply, tip, and referral are surfaced
  assert.ok(opts.some(o=>o.intention==='ayudar_agua'));
  assert.ok(opts.some(o=>o.intention==='responder_pregunta'));
  assert.ok(opts.some(o=>o.intention==='pedir_dato'));
  const refOpt=opts.find(o=>o.intention==='pedir_referencia');
  assert.ok(refOpt&&refOpt.meta&&refOpt.meta.personName==='Doña Rosa');

  // Sharing water in-conversation consumes the item, restores NPC thirst, and shifts mood to alivio
  const waterReply=ctx.life.respondDeep(carmen,'ayudar_agua','general',false);
  assert.match(waterReply,/agua/i);
  assert.equal(S.inv.includes('agua'),false);
  assert.ok(carmen.L.thirst>60);
  assert.equal(session.mood,'alivio');

  // Answering Carmen's question reacts to player's low HP (35)
  const answerReply=ctx.life.respondDeep(carmen,'responder_pregunta','general',false,{questionKind:'how_are_you'});
  assert.match(answerReply,/golpeado|clínica/i);

  // Asking for a referral genuinely improves trust with Doña Rosa and respects daily cooldown
  const rosaTrustBefore=ctx.life.relSide(rosa.n,'Jugador').trust;
  const refReply=ctx.life.respondDeep(carmen,'pedir_referencia','general',false,{personName:'Doña Rosa'});
  assert.match(refReply,/Doña Rosa/);
  assert.ok(ctx.life.relSide(rosa.n,'Jugador').trust>rosaTrustBefore);
  const secondRef=ctx.life.respondDeep(carmen,'pedir_referencia','general',false,{personName:'Doña Rosa'});
  assert.match(secondRef,/Ya te recomendé hoy/i);

  // Asking for a neighborhood tip returns a world-grounded alza tip
  const tipReply=ctx.life.respondDeep(carmen,'pedir_dato','general',false);
  assert.match(tipReply,/alza de precios|comparar/i);
});
