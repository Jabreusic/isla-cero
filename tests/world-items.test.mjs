import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const setup=readFileSync(new URL('tests/districts-integration.test.mjs',root),'utf8');
const {ctx}=new Function('readFileSync','vm','root',
  setup.slice(setup.indexOf('function createFullWorldContext()'),setup.indexOf("test('el sistema procedural"))+
  ';return createFullWorldContext();')(readFileSync,vm,root);
vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js',root),'utf8'),ctx);
ctx.check=assert;
const run=code=>vm.runInContext('(()=>{const src=window.ISLA_PILOT_SOURCE;'+code+'})()',ctx);

test('soltar conserva el objeto al guardar, al cambiar de planta y al intentar recoger sin espacio',()=>run(`
  cur=null;S.inv=['laptop','papeles'];
  check.equal(WORLD_ITEMS.drop('papeles').ok,false);
  invAction('drop','laptop');
  const [item]=src.frame().groundItems;
  check.equal(JSON.parse(serializeGameState(S)).groundItems[0].itemId,'laptop');
  check.equal(S.inv.includes('laptop'),false);
  upFloor=FLOORS.cuarto_p2;
  check.equal(WORLD_ITEMS.nearby().length,0);
  WORLD_ITEMS.pick(item.id);
  upFloor=null;
  S.inv=Array(invCap()).fill('papeles');
  WORLD_ITEMS.pick(item.id);
  check.equal(S.groundItems.length,1);
  S.inv=[];
  const target=contextualWorldTargets().find(t=>t.id===item.id);
  check.equal(target.actions.primary.label,'Recoger');
  target.actions.primary.run();
  WORLD_ITEMS.pick(item.id);
  check.equal(S.inv.join(','),'laptop');
  check.equal(src.frame().groundItems.length,0);
`));

test('una PC de la mochila ocupa una ranura real y vuelve sin cobro ni duplicados',()=>run(`
  upFloor=FLOORS.cuarto_p2;
  const table=upFloor.st.find(o=>o.k==='table');
  pl.x=table.x;pl.z=table.z+1;
  check.ok(SURFACE_SYS.nearby().includes(table));
  S.inv=['laptop','powerbank'];
  const money=S.m;
  const result=SURFACE_SYS.placeInventory(table,'laptop');
  check.ok(result.ok);
  check.ok(src.mountedItems(table).some(o=>o.model==='laptop'));
  check.equal(SURFACE_SYS.placeInventory(table,'powerbank').ok,false);
  check.equal(S.inv.join(','),'powerbank');
  S.inv=Array(invCap()).fill('papeles');
  check.equal(SURFACE_SYS.unmount(table,result.entry.slot).ok,false);
  S.inv=[];
  check.ok(SURFACE_SYS.unmount(table,result.entry.slot).ok);
  check.equal(S.m,money);
  check.equal(S.inv.join(','),'laptop');
  upFloor=null;
`));

test('la ventanilla y el escritorio permiten consultar el mismo reclamo',()=>run(`
  const office=B.find(b=>b.int?.id==='consorcio').int.st.find(o=>o.n.includes('Ventanilla de Servicios'));
  const prev=show;
  try{
    let menu;
    show=o=>{menu=o.o()};
    office.o()[0][1]();
    check.ok(menu.some(([name])=>name.includes('Abrir contrato')));
    S.util.agua='legal';
    menu.find(([name])=>name.includes('Reclamar · Agua'))[1]();
    CERO_SERVICES.claim('agua',serviceHome());
    check.equal(S.serviceClaims.length,1);
    S.util.net=S.util.luz='legal';
    CERO_DESKTOP.open();
    check.ok(menu.some(([name])=>name.includes('Aula virtual')));
    menu.find(([name])=>name.includes('Contratos'))[1]();
    check.ok(menu.some(([name])=>name.includes('Consultar #1')));
  }finally{show=prev}
`));

test('la cuadrícula de colisión se reutiliza y detecta ediciones sin cambio de cantidad',()=>run(`
  col({x:0,z:6});const grid=col.grid;
  tm+=.02;col({x:0,z:6});check.ok(grid===col.grid);
  const old=CO[0][0];
  try{CO[0][0]-=.1;tm+=.02;col({x:0,z:6});check.ok(grid!==col.grid)}
  finally{CO[0][0]=old}
`));
