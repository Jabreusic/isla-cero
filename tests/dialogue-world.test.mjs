import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/55-dialogue-world.js',import.meta.url),'utf8');

function setup(){
  const S={d:4,ev:'huelga',sectors:{barrio:{st:'normal'}},life:{newsPortal:[]},camp:{flags:{}}};
  const minds={},awareness={events:[]};
  const ctx=vm.createContext({S,Math:{floor:Math.floor,min:Math.min,random:()=>0},DINFO:{barrio:{n:'Barrio Sur'}},distAt:()=> 'barrio',pp:()=>[0,0],
    NPC_MIND:{getMind(name){return minds[name]??=( {name,occupation:'residente',district:'barrio',needs:{hambre:80},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}})},getPlayerAwareness:()=>awareness,objectsForNeed:()=>[],recommendPlace:()=>({ok:false})},
    LIFE:{profile:()=>({job:'vendedora',tastes:{food:'arroz',music:'merengue'},aspiration:'abrir un local'}),getRel:()=>({trust:0})}});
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
