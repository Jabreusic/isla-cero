import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';

const state=readFileSync(new URL('../js/01-state.js',import.meta.url),'utf8');
const world=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
const store=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');
const life=readFileSync(new URL('../js/14-life-craft.js',import.meta.url),'utf8');
const items=state.slice(state.indexOf('const ITEMS={'),state.indexOf('const APPLIANCES=',state.indexOf('const ITEMS={')));
const eat=state.slice(state.indexOf('function eatFood('),state.indexOf('function ensureWaterState(',state.indexOf('function eatFood(')));
const buy=world.slice(world.indexOf('function buyItemAtPrice('),world.indexOf('function buyDrinkHere(',world.indexOf('function buyItemAtPrice(')));
const helpers=store.slice(store.indexOf('function storeSection('),store.indexOf('function openStorefront('));
const vice=life.slice(life.indexOf('function useVice('),life.indexOf('let _viceMsgCd=',life.indexOf('function useVice(')));

function makeContext(){
  const S={m:100,h:20,e:20,hp:50,thirst:20,inv:[],foodFresh:{},vices:{drunk:0,nic:0,alc:0,craving:0}};
  const context=createContext({S,Math,pl:{},anm:()=>{},addItem:id=>{if(S.inv.length>=4)return 'Sin espacio';S.inv.push(id);S.foodFresh[id]=100;return ''}});
  runInContext(`${items}\n${eat}\n${buy}\n${helpers}\n${vice}`,context);
  return {S,context};
}

test('un café comprado para guardar recupera energía y sed al beberlo más tarde',()=>{
  const {S,context}=makeContext();
  const actions=runInContext("storeConsumableActions(storeEntries([['Café de especialidad $22',()=>{}]],'compras')[0],{})",context);
  assert.deepEqual(Array.from(actions,a=>a.label),['Beber aquí','Comprar y guardar']);
  assert.match(actions[1].run(),/Compraste/);
  assert.equal(S.m,78);
  assert.deepEqual(S.inv,['cafe_especialidad']);
  assert.equal(S.e,20);
  runInContext("eatFood('cafe_especialidad',S.inv)",context);
  assert.equal(S.e,60);
  assert.equal(S.thirst,50);
  assert.equal(S.inv.length,0);
});

test('la bebida de bar se guarda y conserva su efecto al usarla después',()=>{
  const {S,context}=makeContext();
  const actions=runInContext("storeConsumableActions(storeEntries([['Cerveza Fría en barra $9',()=>{}]],'compras')[0],{})",context);
  assert.deepEqual(Array.from(actions,a=>a.label),['Consumir aquí','Comprar y guardar']);
  actions[1].run();
  assert.equal(S.m,91);
  assert.deepEqual(S.inv,['cerveza_bar']);
  runInContext("useVice('cerveza_bar')",context);
  assert.equal(S.vices.drunk,22);
  assert.equal(S.inv.length,0);
});

test('el almuerzo ejecutivo guardado conserva su mejora de salud',()=>{
  const {S,context}=makeContext();
  const actions=runInContext("storeConsumableActions(storeEntries([['Almuerzo ejecutivo $38',()=>{}]],'compras')[0],{})",context);
  actions.find(action=>action.label==='Comprar y guardar').run();
  assert.equal(S.hp,50);
  runInContext("eatFood('almuerzo_ejecutivo',S.inv)",context);
  assert.equal(S.hp,70);
  assert.equal(S.h,100);
});

test('sin espacio no se cobra el producto para guardar',()=>{
  const {S,context}=makeContext();
  S.inv.push('agua','agua','agua','agua');
  const result=runInContext("buyItemAtPrice('helado_tropical',6)",context);
  assert.equal(result,'Sin espacio');
  assert.equal(S.m,100);
});

test('comidas y bebidas de los locales se vinculan a objetos de inventario',()=>{
  const {context}=makeContext();
  const examples=[
    ['Fritura $2','fritura'],['Almuerzo ejecutivo $38','almuerzo_ejecutivo'],
    ['Plato Obrero del Sur $8','plato_obrero_sur'],['Comida de carretera $11','comida_carretera'],
    ['Pescado fresco con tostones $18','pescado'],['Empanada / merienda $5','empanada_horneada'],
    ['Café de Valle Verde $6','cafe_valle'],['Café expreso $8','cafe_expresso'],
    ['Agua de coco fresca $4','coco_fresco'],['Helado tropical $6','helado_tropical'],
    ['Cóctel Neón VIP $24','coctel_neon'],['Trago de Ron $15','ron_bar']
  ];
  for(const [label,id] of examples)assert.equal(runInContext(`storeProductKey(${JSON.stringify(label)})`,context),id,label);
});

test('al elegir un artículo se crea su tarjeta de acciones sin ocultar el catálogo',()=>{
  let html='',itemButtons=[];
  const context=createContext({
    ITEMS:{funda_agua:{n:'Funda de agua potable',d:'Agua potable',w:.5}},
    S:{m:10,inv:[]},
    invCap:()=>8,
    esc:value=>String(value),
    show:(_view,_message,content)=>{html=content},
    document:{
      querySelectorAll(selector){
        const attribute=selector.includes('data-store-item')?'data-store-item':selector.includes('data-store-tab')?'data-store-tab':selector.includes('data-store-action')?'data-store-action':'';
        if(!attribute)return[];
        const pattern=new RegExp(`${attribute}="([^"]*)"`, 'g');
        const buttons=Array.from(html.matchAll(pattern),match=>{
          const button={dataset:{[attribute.replace('data-','').replace(/-(.)/g,(_match,char)=>char.toUpperCase())]:match[1]}};
          button.addEventListener=(_type,handler)=>{button.click=handler};
          return button;
        });
        if(attribute==='data-store-item')itemButtons=buttons;
        return buttons;
      }
    }
  });
  runInContext(store,context);
  runInContext("showStorefront('Colmado','Compra algo', [['Beber agua potable aquí $1',()=>{}],['Funda de agua potable $1',()=>{}]])",context);
  itemButtons[0].click();
  assert.match(html,/class="store-inline-detail"/);
  assert.match(html,/data-store-action="0"/);
  assert.match(html,/aria-expanded="true"/);
  assert.equal((html.match(/data-store-item=/g)||[]).length,1);
});

test('el catálogo categoriza sin mezclar compras, ventas, finanzas, servicios, trabajo y riesgo',()=>{
  const {context}=makeContext();
  assert.equal(runInContext("storeSection('🏦 Abrir cuenta · depósito inicial $20')",context),'finanzas');
  assert.equal(runInContext("storeSection('💵 Depositar $50 (sin comisión)')",context),'finanzas');
  assert.equal(runInContext("storeSection('💳 Solicitar Tarjeta Cero-Card ($15)')",context),'finanzas');
  assert.equal(runInContext("storeSection('📊 Turno Analista Bancario 4h')",context),'trabajo');
  assert.equal(runInContext("storeSection('♻️ Desarmar objetos en chatarra / piezas')",context),'servicios');
  assert.equal(runInContext("storeSection('💰 Vender Chatarra metálica (+$5)')",context),'ventas');
  assert.equal(runInContext("storeSection('🔩 Comprar Chatarra metálica $6')",context),'compras');
  assert.equal(runInContext("storeSection('🔫 Asaltar Banco de Cero')",context),'otros');
});
