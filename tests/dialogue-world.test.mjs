import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/55-dialogue-world.js',import.meta.url),'utf8');

function setup(){
  const S={d:4,ev:'huelga',sectors:{barrio:{st:'normal'}},life:{newsPortal:[]},camp:{flags:{}}};
  const minds={},awareness={events:[]};
  const ctx=vm.createContext({S,Math:{floor:Math.floor,min:Math.min,random:()=>0},DINFO:{barrio:{n:'Barrio Sur'}},distAt:()=> 'barrio',pp:()=>[0,0],
    NP:[{n:'Rosa'},{n:'Mateo'}],AM:[],
    NPC_MIND:{PLACE_DIRECTORY:{comida:[{id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:8},{id:'nuevo',n:'Colmado El Nuevo',district:'barrio',cost:8}]},
      getMind(name){return minds[name]??=( {name,occupation:'residente',district:'barrio',needs:{hambre:80},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}})},
      getPlayerAwareness:()=>awareness,objectsForNeed:()=>[],recommendPlace:()=>({ok:false})},
    LIFE:{profile:()=>({job:'vendedora',tastes:{food:'arroz',music:'merengue'},aspiration:'abrir un local'}),getRel:()=>({trust:0}),pairKey:(a,b)=>[a,b].sort().join('|')}});
  vm.runInContext(`${source}\nglobalThis.dialogue=DIALOGUE_WORLD`,ctx);
  return {S,minds,awareness,dialogue:ctx.dialogue};
}

test('national events generate one public article per day and NPC reactions',()=>{
  const {S,minds,dialogue}=setup();
  const published=[];
  const life={publishArticle(cat,title,detail,key){if(!published.some(a=>a.key===key))published.push({cat,title,detail,key})}};
  dialogue.syncNews(life);dialogue.syncNews(life);
  assert.equal(published.length,1);
  assert.match(published[0].title,/huelga/i);
  const npc={n:'Vecina Carmen'};
  for(let i=0;i<12;i++)dialogue.line(npc,'general');
  assert.equal(minds[npc.n].lastFeeling,'frustración');
  assert.equal(minds[npc.n].lastThought,'el transporte');
  S.life.newsPortal=[{id:'1',cat:'nacional',d:4,title:published[0].title,summary:published[0].detail}];
  assert.match(dialogue.line(npc,'noticias'),/Vecina Carmen: «/);
});

test('conversation reflects a local outage and a recent player action',()=>{
  const {S,minds,awareness,dialogue}=setup();
  S.ev='';S.sectors.barrio.st='outage';
  const mind=minds.Rosa={name:'Rosa',occupation:'comerciante',district:'barrio',needs:{hambre:80},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}};
  const lines=Array.from({length:14},()=>dialogue.line({n:'Rosa'},'general'));
  assert.ok(lines.some(s=>/luz falta en Barrio Sur/i.test(s)),lines.join('\n'));
  assert.equal(mind.lastThought,'el apagón');
  awareness.events.push({actor:'Jugador',d:4,effect:'benefit',detail:'me ayudaste con las cajas.'});
  const after=Array.from({length:14},()=>dialogue.line({n:'Rosa'},'general'));
  assert.ok(after.some(s=>/me ayudaste con las cajas/i.test(s)));
});

test('place and person answers are limited to what this NPC knows',()=>{
  const {S,minds,dialogue}=setup();
  const npc={n:'Carmen'};
  minds.Carmen={name:'Carmen',knownPlaces:['rosa'],knownFacts:[],needs:{},memory:[],inventory:[],dialogueHistory:{}};
  const relationship={a:'Carmen',b:'Rosa',aToB:{know:20,aff:18,trust:0,respect:0},bToA:{know:0,aff:0,trust:0,respect:0}};
  S.life.rels={};
  S.life.rels['Carmen|Rosa']=relationship;

  assert.deepEqual(Array.from(dialogue.knownPlaces(npc),place=>place.id),['rosa']);
  assert.match(dialogue.askAboutPlace(npc,'rosa'),/Colmado de Rosa.*Barrio Sur/);
  assert.match(dialogue.askAboutPlace(npc,'nuevo'),/No conozco ese lugar/);
  assert.deepEqual(Array.from(dialogue.knownPeople(npc),person=>person.n),['Rosa']);
  assert.match(dialogue.askAboutPerson(npc,'Rosa'),/A Rosa la conozco/);
  assert.match(dialogue.askAboutPerson(npc,'Mateo'),/No conozco suficiente/);
});

test('contextual topics are ranked and explain their availability',()=>{
  const {S,minds,dialogue}=setup();
  const npc={n:'Chino, mecánico',occupation:'mecanico'};
  minds[npc.n]={name:npc.n,occupation:'mecanico',district:'barrio',needs:{hambre:20,sed:80},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}};
  S.ev='huelga';

  const topics=dialogue.contextualTopics(npc);
  assert.ok(topics.some(topic=>topic.id==='trabajo'&&/taller/.test(topic.reason)));
  assert.ok(topics.some(topic=>topic.id==='comida'&&/hambre/.test(topic.reason)));
  assert.ok(topics.some(topic=>topic.id==='noticias'&&/huelga/.test(topic.reason)));
  assert.equal(topics.every(topic=>typeof topic.reason==='string'&&topic.reason.length>0),true);
  assert.equal(dialogue.conversationDiagnostic(npc).npc,npc.n);
});

test('topic responses stay coherent and deepLine elaborates without unrelated inventory chatter',()=>{
  const {S,minds,dialogue}=setup();
  S.ev='alza';
  const npc={n:'Rosa'};
  minds.Rosa={name:'Rosa',occupation:'comerciante',district:'barrio',needs:{hambre:75},knownPlaces:['rosa'],knownFacts:[],memory:[],inventory:['agua','empanada'],dialogueHistory:{}};
  const foodLine=dialogue.line(npc,'comida');
  assert.doesNotMatch(foodLine,/Traigo \d+ cosa/);
  assert.match(foodLine,/comida|alza|precios|arroz/i);
  const deep=dialogue.deepLine(npc,'trabajo',1,{});
  assert.match(deep,/oficio|precios|turno|trabajo/i);
  S.life.newsPortal=[{id:'n42',cat:'economia',d:4,title:'Suben los víveres en el mercado',summary:'Los precios ajustan esta semana.'}];
  const share=dialogue.shareableInfo(npc);
  assert.equal(share.kind,'news');
  assert.match(share.text,/Suben los víveres/);
});

test('dialogueSignals and actionableTip extract real conversational hooks and world-grounded tips',()=>{
  const {S,minds,dialogue}=setup();
  S.ev='huelga';
  const npc={n:'Rosa',L:{thirst:25,h:80,hp:90,e:80}};
  minds.Rosa={name:'Rosa',occupation:'comerciante',district:'barrio',needs:{sed:25,hambre:80},knownPlaces:['rosa'],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}};
  S.life.rels={'Mateo|Rosa':{a:'Mateo',b:'Rosa',aToB:{know:25,aff:20,trust:20,respect:15},bToA:{know:25,aff:20,trust:20,respect:15}}};

  const signals=dialogue.dialogueSignals(npc,'Rosa: «Hace calor y necesito agua. ¿Cómo va tu día en Colmado de Rosa?»','general',{});
  assert.equal(signals.askedQuestion,true);
  assert.equal(signals.questionKind,'how_are_you');
  assert.equal(signals.mentionedNeed,'agua');
  assert.equal(signals.mentionedPlace.id,'rosa');
  assert.equal(signals.mentionedPerson.n,'Mateo');

  const tip=dialogue.actionableTip(npc);
  assert.equal(tip.kind,'event');
  assert.match(tip.text,/huelga de transporte/i);

  const meta=dialogue.moodMeta('entusiasmo');
  assert.equal(meta.tone,'warm');
  assert.ok(meta.icon.length>0);
});
