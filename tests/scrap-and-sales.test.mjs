import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSrc=readFileSync(new URL('../js/01-state.js',import.meta.url),'utf8');
const craftSrc=readFileSync(new URL('../js/14-life-craft.js',import.meta.url),'utf8');
const systemsSrc=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const storefrontSrc=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');

function createHarness(){
  const itemsBlock=stateSrc.slice(stateSrc.indexOf('const ITEMS={'),stateSrc.indexOf('const APPLIANCES={'));
  const pawnBlock=systemsSrc.slice(systemsSrc.indexOf('function sellLegal('),systemsSrc.indexOf('const CAM_IDS='));
  const S={
    m:100,d:1,e:80,perm:0,bag:'',weapon:'',st:{},inv:[],
    hon:{g:0,p:0,c:0,m:0,k:0},
    huella:{trades:{mec:12,elec:15,coc:10}},
    fiscal:{illicitCash:0}
  };
  let lastStorefront=null;
  const ctx=createContext({
    S,
    Math,
    p:v=>v,
    H:(k,v)=>{S.hon[k]=(S.hon[k]||0)+v},
    R:()=>0,
    addR:()=>{},
    adv:()=>{},
    save:()=>{},
    toast:()=>{},
    news:()=>{},
    esc:String,
    invCap:()=>10,
    addItem:id=>{if(S.inv.length>=10)return 'Sin espacio';S.inv.push(id);return ''},
    buyItem:id=>{const it=ctx.ITEMS[id];if(!it)return 'No existe';if(S.m<it.c)return 'No te alcanza';S.m-=it.c;S.inv.push(id);return `Compraste ${it.n}`},
    show:()=>{},
    closeDlg:()=>{},
    showStorefront:(title,desc,opts)=>{lastStorefront={title,desc,opts}},
    getLastStorefront:()=>lastStorefront
  });
  runInContext(itemsBlock,ctx);
  runInContext(craftSrc.slice(0,craftSrc.indexOf('// ---------- Transporte Público')),ctx);
  runInContext(craftSrc.slice(craftSrc.indexOf('function marketSuppliesDlg(')),ctx);
  runInContext(pawnBlock,ctx);
  runInContext(storefrontSrc.slice(0,storefrontSrc.indexOf('function openStorefront(')),ctx);
  return {S,ctx};
}

test('dismantling tools yields chatarra that can craft a ganzua',()=>{
  const {S,ctx}=createHarness();
  S.inv.push('llave_inglesa');
  const res=ctx.dismantleItemToScrap(0);
  assert.match(res,/Desarmaste Llave inglesa/);
  assert.deepEqual(S.inv,['chatarra','chatarra']);
  const crafted=ctx.craftItem('t_ganz','taller_mecanico');
  assert.match(crafted,/Fabricaste Ganzúa/);
  assert.deepEqual(S.inv,['ganzua']);
});

test('scavenging scrap gives material once per day per industrial spot',()=>{
  const {S,ctx}=createHarness();
  const first=ctx.scavengeScrap('taller','Taller de Chino');
  assert.match(first,/Recuperaste/);
  assert.equal(S.inv.length,1);
  const second=ctx.scavengeScrap('taller','Taller de Chino');
  assert.match(second,/Vuelve mañana/);
  assert.equal(S.inv.length,1);
});

test('pawn shop sells scrap/parts and buys both legal secondhand items and stolen loot',()=>{
  const {S,ctx}=createHarness();
  S.inv.push('destornillador','cartera');
  ctx.pawnDlg();
  const sf=ctx.getLastStorefront();
  assert.ok(sf);
  const labels=sf.opts.map(o=>o[0]);
  assert.ok(labels.some(l=>l.includes('Comprar Chatarra metálica')));
  assert.ok(labels.some(l=>l.includes('Vender Destornillador aislado')));
  assert.ok(labels.some(l=>l.includes('Vender Billetera ajena')));
  const sellLegalOpt=sf.opts.find(([l])=>l.includes('Vender Destornillador aislado'));
  assert.equal(ctx.storeSection(sellLegalOpt[0]),'ventas');
  const cashBefore=S.m;
  sellLegalOpt[1]();
  assert.ok(S.m>cashBefore);
  assert.ok(!S.inv.includes('destornillador'));
});

test('matching shops expose sell options in the ventas section',()=>{
  const {S,ctx}=createHarness();
  S.inv.push('chatarra','laptop','llave_inglesa','agua');
  const recOpts=ctx.shopSellOptions('reciclaje','Planta de Reciclaje Sur','Don Chucho, reciclador');
  const techOpts=ctx.shopSellOptions('tech','CeroTech','Ing. Mateo');
  const ferrOpts=ctx.shopSellOptions('ferreteria','Ferretería del Muelle','Don Ernesto');
  const tallOpts=ctx.shopSellOptions('taller','Taller de Chino','Chino, mecánico');

  assert.ok(recOpts.some(([l])=>l.includes('Vender Chatarra metálica')));
  assert.ok(!recOpts.some(([l])=>l.includes('Agua fría')));
  assert.ok(techOpts.some(([l])=>l.includes('Vender 💻 Portátil CeroBook')));
  assert.ok(!techOpts.some(([l])=>l.includes('Chatarra')));
  assert.ok(ferrOpts.some(([l])=>l.includes('Vender Llave inglesa')));
  assert.ok(tallOpts.some(([l])=>l.includes('Vender Chatarra metálica')));

  for(const opt of [...recOpts,...techOpts,...ferrOpts,...tallOpts]){
    assert.equal(ctx.storeSection(opt[0]),'ventas');
  }

  const cashBefore=S.m;
  const msg=recOpts.find(([l])=>l.includes('Chatarra'))[1]();
  assert.match(msg,/Vendiste Chatarra metálica/);
  assert.ok(S.m>cashBefore);
  assert.ok(!S.inv.includes('chatarra'));
});
