import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const world = readFileSync(new URL('../js/02-world.js', import.meta.url), 'utf8');
const start = world.indexOf('function buyDrinkHere(');
const end = world.indexOf('function ownKey(', start);
const drinkSource = world.slice(start, end);

test('beber agua en el mostrador aumenta sed sin ocupar mochila', () => {
  const S = {m:10,thirst:40,e:50,inv:[]};
  const context = createContext({S,ITEMS:{funda_agua:{n:'Funda de agua potable',c:1,e:3,food:1}},p:n=>n,Math});
  runInContext(drinkSource,context);
  const result=runInContext("buyDrinkHere('funda_agua')",context);
  assert.match(result,/Sed actual: 68%/);
  assert.equal(S.m,9);
  assert.equal(S.thirst,68);
  assert.equal(S.inv.length,0);
  S.m=0;
  assert.match(runInContext("buyDrinkHere('funda_agua')",context),/No te alcanza/);
  assert.equal(S.thirst,68);
  S.m=10;
  runInContext("buyDrinkHere('funda_agua',4)",context);
  assert.equal(S.m,6);
});

test('el taller y las demás tiendas físicas abren fichas de artículos', () => {
  const source=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');
  const context=createContext({ITEMS:{destornillador:{n:'Destornillador aislado'}}});
  runInContext(source.slice(source.indexOf('function isStorefrontTarget('),source.indexOf('function storeItemDetail(')),context);
  assert.equal(runInContext("isStorefrontTarget({k:'pump',o:()=>[]})",context),true);
  assert.equal(runInContext("isStorefrontTarget({k:'desk',i:'venta de artesanía',o:()=>[]})",context),true);
  assert.equal(runInContext("storeSection('Destornillador aislado $18')",context),'compras');
  assert.equal(runInContext("storeProductKey('Comprar kit de calibración $18')",context),'parche');
});

test('el catálogo distingue compras y ventas', () => {
  const source=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');
  const classify=source.slice(source.indexOf('function storeSection('),source.indexOf('function storeItemDetail('));
  const context=createContext({});
  runInContext(classify,context);
  assert.equal(runInContext("storeSection('Beber agua potable aquí $1 (+28 sed)')",context),'compras');
  assert.equal(runInContext("storeSection('Vender artesanía (+$27)')",context),'ventas');
  assert.equal(runInContext("storeSection('Recargar datos móviles')",context),'servicios');
});

test('el agua es un artículo con acciones de beber o guardar', () => {
  const source=readFileSync(new URL('../js/53-storefront.js',import.meta.url),'utf8');
  const context=createContext({});
  runInContext(source.slice(source.indexOf('function storeSection('),source.indexOf('function storeItemDetail(')),context);
  runInContext(source.slice(source.indexOf('function storeEntries('),source.indexOf('function storeActionLabel(')),context);
  const result=runInContext("storeEntries([['Beber agua potable aquí $1',()=>{}],['Funda de agua potable $1',()=>{}],['Botella potable $2',()=>{}]],'compras').map(e=>[e.productId,e.options.length])",context);
  assert.deepEqual(Array.from(result,entry=>Array.from(entry)),[['funda_agua',2],['botella_agua',1]]);
});
