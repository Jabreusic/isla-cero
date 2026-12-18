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

test('el tendido principal permanece independiente y las acometidas salen de postes',()=>{
  const source=readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8');
  assert.match(source,/electricalServiceDrops\(electrical\)/);
  assert.match(source,/poleIndex:candidate\.index/);
  assert.match(source,/ubox:\{x:box\.x,y:2\.82,z:box\.z\}/);
  assert.match(source,/capacity:6/);
  assert.doesNotMatch(source,/electricalAerialWires/);
  const citySource=readFileSync(new URL('../js/05-city.js',import.meta.url),'utf8');
  assert.doesNotMatch(citySource,/WR\.push\(\[q\[0\],5\.3,q\[1\],b\.x/);
});

test('Three.js renderiza acometidas separadas del tendido principal',()=>{
  const source=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  assert.match(source,/function addElectricalServiceDrops\(\)/);
  assert.match(source,/individual electrical service drop/);
  assert.match(source,/addElectricalServiceDrops\(\)/);
});

test('Distrito Central usa infraestructura subterránea sin cable aéreo',()=>{
  const source=readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8');
  assert.match(source,/infrastructure:'underground'/);
  assert.match(source,/electricalDistrictAt\(x,z\)/);
  assert.match(source,/isSubterraneanDistrict/);
  const three=readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  assert.match(three,/service-tube\|service-head\|service-anchor/);
  assert.match(three,/object\.infrastructure==='underground'/);
});

test('cortes físicos persisten estado y recrean conexión al reparar',()=>{
  const systems=readFileSync(new URL('../js/03-systems.js',import.meta.url),'utf8');
  assert.match(systems,/setUboxPhysicalConnection\(id,'disconnected','breaker_fisico_cortado'\)/);
  assert.match(systems,/setUboxPhysicalConnection\(id,'connected','reparacion_manual'\)/);
  assert.match(systems,/electricalTopology\.connections/);
  assert.match(systems,/physicalState:persisted/);
});

test('Valle Verde recibe tendido principal generado desde calles regionales',()=>{
  const source=readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8');
  assert.match(source,/REGIONAL_ROADS/);
  assert.match(source,/electricalMainInfrastructure/);
  assert.match(source,/const step=14/);
  assert.match(source,/addPole\(cx,z\)/);
  assert.match(source,/addPole\(x,cz\)/);
});

test('rental opens UBOX and repeated clicks charge only one contract',()=>{
  const world=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');
  const S={d:1,rent:0,m:65,st:{},util:{luz:'none'},water:{storage:{}}};
  let click,stored;
  const context=createContext({S,news(){},homePower:()=>S.util.luz==='legal',
    hasWater:()=>true,homeNet:()=>false,ensureWaterState(){},H(){},esc:String,
    save(){stored=S.util.luz},cur:null,show(view){context.cur=view},
    document:{querySelectorAll:()=>[{dataset:{homeUtilityAction:'0'},
      addEventListener(type,fn){click=fn}}]}});
  runInContext(utilitySource+world.slice(world.indexOf('function offerHomePower('),
    world.indexOf('\n',world.indexOf('function rent(){'))),context);
  context.rent();
  assert.equal(S.m,20);
  assert.equal(S.util.luz,'none');
  const sign=click;
  S.m=19;
  sign();
  assert.equal(S.util.luz,'none');
  S.m=40;
  sign();sign();
  assert.equal(stored,'legal');
  assert.equal(S.m,20);
});
