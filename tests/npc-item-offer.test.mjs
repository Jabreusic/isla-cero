import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/17-life-network.js',import.meta.url),'utf8');
const offerStart=source.indexOf('  openItemOffer(');
const offerEnd=source.indexOf('\n  // Vista direccional',offerStart);
const offerMethod=source.slice(offerStart,offerEnd).trim().replace(/,$/,'');

test('item offer has one close control and keeps the proposed price after rejection',()=>{
  let shown;
  const context=vm.createContext({
    S:{inv:['watch']},ITEMS:{watch:{n:'Reloj',c:100}},NP:[{n:'Nora',L:{}}],AM:[],PC_CURRENCY_SCALE:100,esc:String,
    show:(dialog,message,html)=>{shown={dialog,message,html}}
  });
  vm.runInContext(`globalThis.LIFE={${offerMethod}}`,context);
  context.LIFE.openItemOffer('Nora','watch','Está muy caro.',75);

  assert.equal(shown.dialog.hideCloseOption,1);
  assert.equal(shown.dialog.o().length,0);
  assert.match(shown.html,/value="7500"/);
  assert.match(shown.html,/Proponer precio/);
  assert.match(shown.html,/Está muy caro\./);
  assert.equal(shown.message,'Está muy caro.');
});

test('submitting an offer forwards the chosen price and retains it on rejection',()=>{
  const input={value:'7300'};
  const state={transferred:null,reopened:null};
  const context=vm.createContext({
    $:id=>id==='npcOfferPrice'?input:null,PC_CURRENCY_SCALE:100,
    LIFE:{
      transferItem:(npcName,itemId,mode,price)=>{state.transferred={npcName,itemId,mode,price};return 'La oferta fue rechazada.'},
      openItemOffer:(npcName,itemId,message,price)=>{state.reopened={npcName,itemId,message,price}}
    },
    closeDlg:()=>{},toast:()=>{}
  });
  const submitStart=source.indexOf('let NPC_ITEM_OFFER=null;');
  const submitEnd=source.indexOf('const LIFE={',submitStart);
  vm.runInContext(source.slice(submitStart,submitEnd)+'NPC_ITEM_OFFER={npcName:"Nora",itemId:"watch"};submitNpcItemOffer();',context);

  assert.deepEqual(state.transferred,{npcName:'Nora',itemId:'watch',mode:'sell',price:73});
  assert.deepEqual(state.reopened,{npcName:'Nora',itemId:'watch',message:'La oferta fue rechazada.',price:73});
});
