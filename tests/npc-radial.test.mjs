import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const grouping=source.slice(source.indexOf('function groupNpcOpts('),source.indexOf('const SHOP_CATS='));

test('radial separates conversation topics from relationships and services',()=>{
  const ctx=vm.createContext({});
  vm.runInContext(`${grouping}\nglobalThis.group=groupNpcOpts;globalThis.cats=NPC_CATS;`,ctx);
  const options=[
    ['Dar $10',()=>{}],['Hablar de trabajo y dinero',()=>{}],['Saludar',()=>{}],
    ['Escuchar cómo se siente',()=>{}],['Hablar',()=>{}],['Amenazar',()=>{}],
    ['Comprar comida',()=>{}]
  ];
  const groups=ctx.group(options);
  assert.deepEqual(Array.from(groups.talk,option=>option[0]),['Hablar','Escuchar cómo se siente','Saludar','Hablar de trabajo y dinero']);
  assert.deepEqual(Array.from(groups.social,option=>option[0]),['Dar $10']);
  assert.deepEqual(Array.from(groups.street,option=>option[0]),['Amenazar']);
  assert.deepEqual(Array.from(groups.work,option=>option[0]),['Comprar comida']);
  assert.equal(ctx.cats[0][0],'talk');
});

test('a conversation answer keeps the radial open for a follow-up',()=>{
  const radial=source.slice(source.indexOf('function showPie('),source.indexOf('let phoneCheatTapCount='));
  const element=()=>({hidden:false,style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},appendChild(child){this.children.push(child)},children:[],set innerHTML(value){this.children=[]},get innerHTML(){return ''}});
  const elements=Object.fromEntries(['pie','pieHub','pieRing','dlg','scrim','pieChip','pieIc','pieNm'].map(id=>[id,element()]));
  let shown=0,closed=0;
  const npc={n:'Vecina Carmen'};
  const ctx=vm.createContext({
    $:id=>elements[id],document:{body:element(),createElement:element},
    NPC_CATS:[['talk','💬 Conversar']],dlgCat:'talk',piePage:0,dlgLastMsg:'',cur:npc,
    projectTargetScreen:()=>[250,250],pieIconFor:()=> '💬',shortPieLabel:s=>s,
    formatPCMoneyText:s=>s,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
    innerWidth:600,innerHeight:500,triggerActionVisuals:()=>[],
    actionNotificationText:s=>s,showSub:()=>{},show:()=>{shown++},closeDlg:()=>{closed++}
  });
  vm.runInContext(`${radial}\nglobalThis.radial=showPie;`,ctx);
  ctx.radial(npc,[['Hablar del barrio',()=> 'El barrio está tranquilo.']],'Conocido');
  elements.pieRing.children[0].onclick();
  assert.equal(shown,1);
  assert.equal(closed,0);
});
