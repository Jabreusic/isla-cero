import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
const start=source.indexOf('function uboxDlg(');
const end=source.indexOf('// ---------- Sistema de Educación',start);
const uboxSource=source.slice(start,end);
const utilityStart=source.indexOf('function utilDlg(');
const utilityEnd=source.indexOf('function remoteWork(',utilityStart);
const utilitySource=source.slice(utilityStart,utilityEnd);
const businessStart=source.indexOf('function bizDlg(');
const businessEnd=source.indexOf('const HAIR_STYLES',businessStart);
const businessSource=source.slice(businessStart,businessEnd);

test('el panel UBOX presenta los servicios y acciones en tarjetas',()=>{
  const views=[];
  const context=createContext({
    S:{m:100,d:1,e:50,inv:[],st:{},edu:{courses:{elec:0}},grid:{netCut:0},sectors:{sector_1:{st:'normal'}}},
    tm:0,BLK:false,BIZ_UTIL:{shop:{luz:'legal',agua:'legal',net:'none',gen:0}},
    hasPower:()=>true,hasWater:()=>true,hasElecTool:()=>false,bizUtilInfo:()=> 'Estado de prueba.',
    esc:value=>String(value),show(view,message,html){views.push({view,message,html});}
  });
  runInContext(uboxSource,context);
  runInContext("uboxDlg({bId:'shop',b:{n:'Local de prueba'},sty:'barrio',sec:'sector_1',n:'Caja UBOX',x:0,z:0,cutUntil:0})",context);
  assert.equal(views.at(-1).view.modal, 1);
  assert.match(views.at(-1).html,/class="storefront"/);
  assert.match(views.at(-1).html,/data-ubox-action="0"/);
  assert.match(views.at(-1).html,/Electricidad: Activa/);
});

test('el panel UBOX residencial comparte el mismo diseño de tarjetas',()=>{
  const views=[],S={m:1000,util:{luz:'none',agua:'none',net:'none'},water:{storage:{tinacoCapacity:450,cisternaCapacity:1000}}};
  const context=createContext({
    S,homePower:()=>true,hasWater:()=>true,homeNet:()=>true,ensureWaterState(){},
    H(){},esc:value=>String(value),show(view,message,html){views.push({view,message,html});}
  });
  runInContext(utilitySource,context);
  runInContext("utilDlg('casa_barrio')",context);
  assert.match(views.at(-1).html,/UBOX · SERVICIOS DEL HOGAR/);
  assert.match(views.at(-1).html,/data-home-utility-action="0"/);
  assert.match(views.at(-1).html,/class="storefront"/);
  assert.doesNotMatch(views.at(-1).html,/Colchón Ortopédico/);
  assert.match(views.at(-1).html,/\$20/);
});

test('el menú del negocio ejecuta y actualiza sus acciones en el mismo panel',()=>{
  const views=[],buttons=[];
  const context=createContext({
    S:{m:100,biz:{type:'colmado',cash:30,stock:5,emp:0,taxDue:0,protPaid:1},cards:{cero:0,coop:0}},
    BIZ_TYPES:{colmado:{n:'Colmado',cost:50,maxStock:20,minInc:5,maxInc:10,empWage:3,tax:2,prot:4}},
    cur:'biz',hasPower:()=>true,hasWater:()=>true,H(){},toast(){},addR(){},
    esc:value=>String(value),
    document:{querySelectorAll(){return buttons}},
    show(view,message,html){
      views.push({view,message,html});
      buttons.splice(0,buttons.length,...Array.from(html.matchAll(/data-legacy-biz-action="(\d+)"/g),match=>({
        dataset:{legacyBizAction:match[1]},addEventListener(event,listener){this.listener=listener;}
      })));
    }
  });
  runInContext(businessSource,context);
  runInContext('bizDlg()',context);
  assert.equal(views.at(-1).view.modal,1);
  assert.match(views.at(-1).html,/data-legacy-biz-action="1"/);
  buttons[1].listener();
  assert.equal(context.S.biz.stock,15);
  assert.equal(context.S.m,80);
  assert.match(views.at(-1).html,/Stock: 15\/20/);
  context.S.m=5;
  runInContext('bizDlg()',context);
  buttons[1].listener();
  assert.match(views.at(-1).html,/Necesitas \$20/);
});

test('el modelo UBOX incluye tubo y cabezal físico de acometida',()=>{
  const modelSource=readFileSync(new URL('../js/36-outdoor-models.js',import.meta.url),'utf8');
  assert.match(modelSource,/service-tube/);
  assert.match(modelSource,/service-head/);
  assert.match(modelSource,/add\('furniture:ubox', \.72, 2\.95, \.52/);
});

test('el piloto enruta cables hacia el cabezal UBOX, no a techos',()=>{
  const source=readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8');
  assert.match(source,/electricalAerialWires\(\)/);
  assert.match(source,/result\[1\]=2\.82/);
  assert.match(source,/result\[4\]=2\.82/);
  assert.doesNotMatch(source,/wires:typeof WR/);
});
