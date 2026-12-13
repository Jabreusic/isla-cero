import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const grouping=source.slice(source.indexOf('function groupNpcOpts('),source.indexOf('const SHOP_CATS='));
const placement=source.slice(source.indexOf('function projectUiPoint('),source.indexOf('function pieChipText('));

test('radial separates conversation topics from relationships and services',()=>{
  const ctx=vm.createContext({});
  vm.runInContext(`${grouping}\nglobalThis.group=groupNpcOpts;globalThis.cats=NPC_CATS;`,ctx);
  const options=[
    ['Dar $10',()=>{}],['Hablar de trabajo y dinero',()=>{}],['Saludar',()=>{}],['Vender un objeto',()=>{}],
    ['Escuchar cómo se siente',()=>{}],['Hablar',()=>{}],['Amenazar',()=>{}],
    ['Comprar comida',()=>{}]
  ];
  const groups=ctx.group(options);
  assert.deepEqual(Array.from(groups.talk,option=>option[0]),['Hablar','Escuchar cómo se siente','Saludar','Hablar de trabajo y dinero','Vender un objeto']);
  assert.deepEqual(Array.from(groups.social,option=>option[0]),['Dar $10']);
  assert.deepEqual(Array.from(groups.street,option=>option[0]),['Amenazar']);
  assert.deepEqual(Array.from(groups.work,option=>option[0]),['Comprar comida']);
  assert.equal(ctx.cats[0][0],'talk');
});

test('a conversation answer keeps the radial open for a follow-up',()=>{
  const radial=source.slice(source.indexOf('function showPie('),source.indexOf('let phoneCheatTapCount='));
  const element=()=>({hidden:false,style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},appendChild(child){this.children.push(child)},children:[],set innerHTML(value){this.children=[]},get innerHTML(){return ''}});
  const elements=Object.fromEntries(['pie','pieHub','pieRing','dlg','scrim','pieChip','pieIc','pieNm','pieDialogue'].map(id=>[id,element()]));
  let shown=0,closed=0;
  const npc={n:'Vecina Carmen'};
  const ctx=vm.createContext({
    $:id=>elements[id],document:{body:element(),createElement:element},
    NPC_CATS:[['talk','💬 Conversar']],dlgCat:'talk',piePage:0,dlgLastMsg:'',pieDialogueText:'',cur:npc,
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
  ctx.radial(npc,[['Hablar del barrio',()=> 'El barrio está tranquilo.']],'Conocido');
  assert.equal(elements.pieDialogue.hidden,false);
  assert.match(elements.pieDialogue.textContent,/El barrio está tranquilo/);
});

test('conversation wheel uses free space beside both people on wide screens',()=>{
  const W=1000,H=700;
  const ctx=vm.createContext({innerWidth:W,innerHeight:H,SW:W,SH:H,
    PJ:(x,y)=>[x,H*.52+(1.35-y)*60],pl:{x:450,z:0},
    findDialogActor:o=>o,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),lastPiePos:null});
  vm.runInContext(`${placement}\nglobalThis.place=projectTargetScreen;`,ctx);
  const [x,y]=ctx.place({n:'Vecina Carmen',x:550,z:0,L:{}});
  assert.ok(x<330||x>670,`wheel should clear both speakers: ${x}`);
  assert.ok(y>250&&y<480);
  assert.deepEqual(Array.from(ctx.place({n:'Caja',x:550,z:0})),[550,364]);
});

test('conversation wheel moves above the pair on a narrow screen',()=>{
  const W=360,H=600;
  const ctx=vm.createContext({innerWidth:W,innerHeight:H,SW:W,SH:H,
    PJ:(x,y)=>[x,H*.52+(1.35-y)*60],pl:{x:160,z:0},
    findDialogActor:o=>o,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),lastPiePos:null});
  vm.runInContext(`${placement}\nglobalThis.place=projectTargetScreen;`,ctx);
  const [x,y]=ctx.place({n:'Vecina Carmen',x:200,z:0,L:{}});
  assert.ok(x>=120&&x<=240);
  assert.ok(y<205,`wheel should leave bodies visible: ${y}`);
});

test('conversation wheel stays locked to one side across camera/NPC jitter around screen center',()=>{
  const W=1000,H=700;
  const npc={n:'Vecina Carmen',x:548,z:0,L:{}};
  const pl={x:450,z:0};
  const ctx=vm.createContext({innerWidth:W,innerHeight:H,SW:W,SH:H,
    PJ:(x,y)=>[x,H*.52+(1.35-y)*60],pl,
    findDialogActor:o=>o&&o.actor?o.actor:o,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),lastPiePos:null});
  vm.runInContext(`${placement}\nglobalThis.place=projectTargetScreen;`,ctx);
  const first=ctx.place(npc);
  const initialSide=first[0]<W/2?'left':'right';
  // Simulate camera/NPC jitter crossing W/2 back and forth every frame
  for(const offset of [-18,-4,2,12,24,-10,8,16,-6]){
    pl.x=450+offset;
    npc.x=548+offset;
    const pos=ctx.place({n:npc.n,actor:npc,deepConversation:true,L:npc.L});
    const side=pos[0]<W/2?'left':'right';
    assert.equal(side,initialSide,`wheel jumped sides at offset ${offset}: ${pos[0]}`);
  }
});

test('smart radial routes deep conversation, gifts, promises, and mood styling cleanly',()=>{
  const ctx=vm.createContext({});
  vm.runInContext(`${grouping}\nglobalThis.group=groupNpcOpts;`,ctx);
  const options=[
    ['✅ Cumplir promesa (el apagón)',()=>{}],
    ['Ayudar: compartir agua',()=>{}],
    ['💬 Conversación profunda',()=>{}],
    ['✨ Hablar del apagón en Barrio Sur',()=>{}],
    ['Hablar',()=>{}],
    ['🎁 Regalar Empanada',()=>{}],
    ['👤 Ver perfil digital (CeroRed)',()=>{}],
    ['Comprar repuesto',()=>{}]
  ];
  const groups=ctx.group(options);
  assert.deepEqual(Array.from(groups.urgent,o=>o[0]),['✅ Cumplir promesa (el apagón)','Ayudar: compartir agua']);
  assert.deepEqual(Array.from(groups.talk,o=>o[0]),['Hablar','💬 Conversación profunda','✨ Hablar del apagón en Barrio Sur']);
  assert.deepEqual(Array.from(groups.social,o=>o[0]),['🎁 Regalar Empanada','👤 Ver perfil digital (CeroRed)']);
  assert.deepEqual(Array.from(groups.work,o=>o[0]),['Comprar repuesto']);

  const radial=source.slice(source.indexOf('function showPie('),source.indexOf('let phoneCheatTapCount='));
  const element=()=>({hidden:false,style:{setProperty(){}},dataset:{},classList:{toggle(){}},setAttribute(){},appendChild(child){this.children.push(child)},children:[],set innerHTML(value){this.children=[]},get innerHTML(){return ''}});
  const elements=Object.fromEntries(['pie','pieHub','pieRing','dlg','scrim','pieChip','pieIc','pieNm','pieDialogue'].map(id=>[id,element()]));
  const deepNpc={n:'Vecina Carmen',deepConversation:true,emotion:'entusiasmo',moodIcon:'😊',moodTone:'warm'};
  const pCtx=vm.createContext({
    $:id=>elements[id],document:{body:element(),createElement:element},
    NPC_CATS:[['talk','💬 Conversar']],dlgCat:null,piePage:0,dlgLastMsg:'',pieDialogueText:'Qué buena charla.',cur:deepNpc,
    projectTargetScreen:()=>[250,250],pieIconFor:()=> '💬',shortPieLabel:s=>s,
    formatPCMoneyText:s=>s,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
    innerWidth:800,innerHeight:600,triggerActionVisuals:()=>[],
    actionNotificationText:s=>s,showSub:()=>{},show:()=>{},closeDlg:()=>{}
  });
  vm.runInContext(`${radial}\nglobalThis.radial=showPie;`,pCtx);
  pCtx.radial(deepNpc,[['🌟 Pedir referencia',()=>{},'soc'],['👋 Despedirse',()=>{},'cls']],'Pana · 😊 entusiasmo');
  assert.equal(elements.pie.dataset.mode,'deep');
  assert.equal(elements.pie.dataset.tone,'warm');
  assert.equal(elements.pieDialogue.dataset.tone,'warm');
  assert.match(elements.pieDialogue.textContent,/\[😊 entusiasmo\]: Qué buena charla\./);
  assert.match(elements.pieRing.children[0].className,/\bsoc\b/);
  assert.match(elements.pieRing.children[1].className,/\bback\b/);
});
