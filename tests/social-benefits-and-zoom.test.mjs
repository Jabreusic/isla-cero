import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const mainSrc=readFileSync(new URL('../js/08-main.js',import.meta.url),'utf8');
const systemsSrc=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const uiSrc=readFileSync(new URL('../js/06-ui.js',import.meta.url),'utf8');

test('deep conversation camera zooms directly onto the spoken NPC and player and scales CH/D to keep them in frame',()=>{
  const start=mainSrc.indexOf('function applyDeepConversationCamera(');
  const end=mainSrc.indexOf('function drawFloor(',start);
  const npc={n:'Mikey',px:10,pz:-20,fx:1};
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
  // Centered between player (x=8) and Mikey (x=10), favoring Mikey (9.3)
  assert.ok(cx>8.8&&cx<9.8,`Expected camera X focused on NPC & player, got ${cx}`);
  // Close-up Z distance (+3.9 in landscape from max(pz, nz) = -16.1)
  assert.ok(Math.abs(cz0-(-16.1))<0.05,`Expected close-up Z=-16.1, got ${cz0}`);
  // Camera height CH and distance D scale down proportionally so characters stay centered in frame
  assert.ok(ctx.D<6.2,`Expected D to zoom in from 6.2, got ${ctx.D}`);
  assert.ok(ctx.CH<5.0,`Expected CH to drop proportionally from 5.0, got ${ctx.CH}`);
  const footY=ctx.hy+ctx.CH*ctx.F/(cz0-(-20));
  assert.ok(footY>ctx.SH*0.65&&footY<ctx.SH*0.85,`Expected feet framed around 76% screen height, got ${footY} of ${ctx.SH}`);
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
