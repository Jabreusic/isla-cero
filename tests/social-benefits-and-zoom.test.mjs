import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const mainSrc=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');
const systemsSrc=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const uiSrc=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');
const cssSrc=readFileSync(new URL('../css/styles.css',import.meta.url),'utf8');

test('deep conversation camera focuses directly on the spoken NPC and keeps them framed even when player stands south of NPC',()=>{
  const start=mainSrc.indexOf('function applyDeepConversationCamera(');
  const end=mainSrc.indexOf('function drawFloor(',start);
  const npc={n:'Mikey',px:10,pz:-20,fx:1,bk:true,fm:'b'};
  const pl={x:8,z:-20,fx:1};
  const ctx=createContext({
    pl,tm:10,Math,SW:1280,SH:720,D:6.2,CH:5.0,hy:220,F:420,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    pp:o=>[o.px,o.pz],
    anm:()=>{},
    window:{DEEP_CONVERSATION_CAMERA:{state:{startedAt:9,player:{x:8,z:-20},target:{x:10,z:-20},npc}}}
  });
  runInContext(mainSrc.slice(start,end),ctx);
  const [cx,cz0]=ctx.applyDeepConversationCamera(8,-12);
  // Strongly focused on Mikey (x=10) with slight context of player (x=8) -> 9.7
  assert.ok(cx>9.4&&cx<=10,`Expected camera X strongly focused on NPC, got ${cx}`);
  // Close-up Z distance anchored to NPC (+3.5 in landscape -> -16.5)
  assert.ok(Math.abs(cz0-(-16.5))<0.05,`Expected close-up Z=-16.5, got ${cz0}`);
  // NPC turns to face forward instead of keeping back turned
  assert.equal(npc.bk,false);
  assert.equal(npc.fm,'f');
  // Camera height CH and distance D scale down proportionally so NPC stays centered in frame
  assert.ok(ctx.D<6.2,`Expected D to zoom in from 6.2, got ${ctx.D}`);
  assert.ok(ctx.CH<5.0,`Expected CH to drop proportionally from 5.0, got ${ctx.CH}`);
  const footY=ctx.hy+ctx.CH*ctx.F/(cz0-npc.pz);
  assert.ok(footY>ctx.SH*0.74&&footY<ctx.SH*0.88,`Expected NPC feet framed around 82% screen height, got ${footY} of ${ctx.SH}`);

  // Player standing 2m south of NPC (pz=-18, nz=-20): camera must still stay close to NPC, not push NPC away
  const plSouth={x:10,z:-18,fx:1};
  const npcNorth={n:'Doña Rosa',px:10,pz:-20,fx:1,bk:true,fm:'b'};
  const ctxSouth=createContext({
    pl:plSouth,tm:10,Math,SW:533,SH:300,D:6.2,CH:3.5,hy:69,F:285,
    clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
    pp:o=>[o.px,o.pz],
    anm:()=>{},
    window:{DEEP_CONVERSATION_CAMERA:{state:{startedAt:9,player:{x:10,z:-18},target:{x:10,z:-20},npc:npcNorth}}}
  });
  runInContext(mainSrc.slice(start,end),ctxSouth);
  const [cxS,cz0S]=ctxSouth.applyDeepConversationCamera(10,-11.8);
  assert.ok(Math.abs(cxS-10)<0.05,`Expected camera X centered on NPC, got ${cxS}`);
  const npcDist=cz0S-npcNorth.pz;
  assert.ok(npcDist>=3.4&&npcDist<=3.7,`Expected NPC close-up distance ~3.5 even when player is south, got ${npcDist}`);
  const npcFootYS=ctxSouth.hy+ctxSouth.CH*ctxSouth.F/npcDist;
  assert.ok(npcFootYS>ctxSouth.SH*0.76&&npcFootYS<ctxSouth.SH*0.88,`Expected NPC feet framed cleanly when player is south, got ${npcFootYS} of ${ctxSouth.SH}`);
});

test('driving HUD avoids overlapping right-turn button on touch devices and stays compact in phone landscape',()=>{
  const coarseIdx=cssSrc.lastIndexOf('@media (pointer: coarse), (max-width: 760px){',cssSrc.indexOf('  #driveHud{'));
  assert.ok(coarseIdx>=0,'Expected coarse/mobile media query in styles.css');
  const coarseBlock=cssSrc.slice(coarseIdx,cssSrc.indexOf('\n}',coarseIdx)+2);
  assert.match(coarseBlock,/#driveHud\{[^}]*bottom:calc\(env\(safe-area-inset-bottom,0px\) \+ 128px\)/,'Mobile portrait #driveHud should sit above touch steering buttons');

  const landIdx=cssSrc.indexOf('@media (orientation: landscape) and (max-height: 540px){');
  assert.ok(landIdx>=0,'Expected phone landscape media query in styles.css');
  const landBlock=cssSrc.slice(landIdx,cssSrc.indexOf('\n}',landIdx)+2);
  assert.match(landBlock,/#driveHud\{[^}]*flex-direction:row/,'Phone landscape #driveHud should collapse into a compact single-row strip');
  assert.match(landBlock,/#driveHud\{[^}]*calc\(100vw - var\(--sal\) - var\(--sar\) - 268px\)/,'Phone landscape #driveHud should reserve horizontal clearance for #cL/#cR and #cB/#cA');
});

test('radial dial shortPieLabel preserves full action phrases without cutting words mid-phrase',()=>{
  const start=uiSrc.indexOf('function shortPieLabel(');
  const end=uiSrc.indexOf('function showPie(',start);
  const ctx=createContext({String});
  runInContext(uiSrc.slice(start,end),ctx);
  assert.equal(ctx.shortPieLabel('💬 Conversación profunda'),'💬 Conversación profunda');
  assert.equal(ctx.shortPieLabel('🎁 Beneficios de confianza (2/3)'),'🎁 Beneficios de confianza (2/3)');
  assert.equal(ctx.shortPieLabel('🪪 Tramitar Cédula Insular Falsa $45'),'🪪 Tramitar Cédula Insular Falsa $45');
});

test('key NPC benefits unlock fake ID, fake license with Mikey, and illicit cash laundering with El Gato',()=>{
  const start=systemsSrc.indexOf('const KEY_NPC_BENEFITS=');
  const S={
    m:200,d:2,idDoc:0,lic:0,perm:0,fines:0,wanted:0,paidW:0,h:50,e:50,
    st:{},inv:[],rel:{Mikey:10,'El Gato, empeñero':35},
    fiscal:{illicitCash:100}
  };
  const ctx=createContext({
    S,Math,
    ITEMS:{chatarra:{n:'Chatarra metálica'}},
    R:name=>S.rel[name]||0,
    H:()=>{},
    save:()=>{},
    toast:()=>{},
    esc:String,
    addItem:id=>{S.inv.push(id);return ''},
    fiscalState:()=>S.fiscal,
    syncCashState:()=>{S.m=Math.max(0,Math.round(S.m*100)/100);S.fiscal.illicitCash=Math.min(S.m,S.fiscal.illicitCash)}
  });
  runInContext(systemsSrc.slice(start),ctx);

  // Blocked below trust threshold
  assert.match(ctx.claimNpcBenefit('Mikey','fake_lic'),/Requiere confianza ≥ 20/);
  assert.match(ctx.nextKeyNpcBenefitHint('Mikey',10),/Cédula Insular Falsa/);

  // Unlock fake ID and fake driving license
  S.rel.Mikey=22;
  assert.match(ctx.claimNpcBenefit('Mikey','fake_id'),/Cédula Insular falsa/);
  assert.equal(S.idDoc,1);
  assert.equal(S.fakeDocs.idDoc,1);

  assert.match(ctx.claimNpcBenefit('Mikey','fake_lic'),/Licencia de Conducir falsa/);
  assert.equal(S.lic,1);
  assert.equal(S.fakeDocs.lic,1);

  // Launder illicit cash with El Gato
  const cashBefore=S.m;
  const launderRes=ctx.claimNpcBenefit('El Gato, empeñero','gato_launder');
  assert.match(launderRes,/blanqueó \$100/);
  assert.equal(S.fiscal.illicitCash,0);
  assert.equal(S.m,cashBefore-15);
});
