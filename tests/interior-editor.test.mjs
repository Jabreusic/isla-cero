import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/72-interior-editor.js',import.meta.url),'utf8');
function makeEditor(){
  const floor={id:'casa_barrio',w:8,d:6,fl:'wood',zones:[{x:-4,z:-3,w:8,d:6,c:'#aabbcc',lb:'Sala'}],walls:[[0,-3,.2,1,2.5,'#ffffff']],st:[{k:'table',n:'Mesa',x:-2,z:-1,w:1,d:1,sol:1},{k:'door',x:0,z:2,w:1,d:.5,sol:1}]};
  const context=createContext({S:{interiors:{customMods:{editorFloors:{}}},phys:{homeDecor:{}}},FLOORS:{casa_barrio:floor},HOME:{floorObjects:()=>[]},save:()=>{}});
  runInContext(source+'\nglobalThis.editor=INTERIOR_EDITOR;',context);
  context.editor.floor=floor;
  return{editor:context.editor,floor,context};
}

test('interior editor rejects walls, furniture and exit clearance',()=>{
  const {editor}=makeEditor();
  assert.equal(editor.valid({x:.1,z:-1,w:1,d:1}), 'Atraviesa pared');
  assert.equal(editor.valid({x:-2,z:-1,w:1,d:1}), 'Choca con otro objeto');
  assert.equal(editor.valid({x:0,z:2,w:.5,d:.5}), 'Bloquea puerta');
  assert.equal(editor.valid({x:2,z:-1,w:.5,d:.5}), '');
});

test('interior finishes and fixed furniture positions survive reapplying saved edits',()=>{
  const {editor,floor}=makeEditor();
  editor.zone=0;editor.wall=0;
  editor.setZone({floorCol:'#123456',floorType:'tile'});
  editor.setWall('#abcdef');
  editor.selected={source:'base',id:0,obj:floor.st[0]};
  editor.moveSelected(-3,-2);
  floor.zones[0].floorCol='';floor.walls[0][5]='#ffffff';floor.st[0].x=-2;
  editor.apply('casa_barrio');
  assert.equal(floor.zones[0].floorCol,'#123456');
  assert.equal(floor.zones[0].floorType,'tile');
  assert.equal(floor.walls[0][5],'#abcdef');
  assert.equal(floor.st[0].x,-3);
});

test('the street-level house uses its world-space interior as an editable plan',()=>{
  const house={x:28,z:11,w:9,d:6.5,int:{id:'casa_barrio',fl:'wood',wc:'#ffffff',st:[{k:'table',n:'Mesa',x:27,z:10,w:1,d:1,sol:1}]}};
  const context=createContext({S:{interiors:{customMods:{editorFloors:{}}},phys:{homeDecor:{}}},FLOORS:{},B:[house],save:()=>{}});
  runInContext(source+'\nglobalThis.editor=INTERIOR_EDITOR;',context);
  const editor=context.editor;
  editor.floor=editor.ground();editor.propId='casa_barrio';
  assert.equal(editor.floor.cx,28);
  assert.equal(editor.floor.zones.length,3);
  assert.equal(editor.valid({x:30,z:10,w:.5,d:.5}), '');
  editor.selected={source:'base',id:0,obj:house.int.st[0]};
  editor.moveSelected(26.5,10);
  assert.equal(house.int.st[0].x,26.5);
  assert.equal(editor.state('casa_barrio_ground').objects[0].x,26.5);
});

test('adjacent quarter-meter footprints touch without occupying the same cell',()=>{
  const {editor}=makeEditor();
  const first={x:1,z:0,w:.95,d:.8};
  const next={...first,...editor.snap({x:2,z:0},first)};
  assert.equal(editor.cellBounds(first).x1,editor.cellBounds(next).x0);
  assert.equal(editor.cellOverlap(first,next),false);
  assert.equal(editor.cellOverlap(first,{...next,x:next.x-.25}),true);
});

test('the 3D room projection maps pointer movement back to the same floor coordinates',()=>{
  const {editor}=makeEditor();editor.scale=24;editor.ox=320;editor.oy=240;
  editor.canvas={getBoundingClientRect:()=>({left:12,top:18})};
  const screen=editor.xy(1.75,-1.25);
  const floor=editor.point({clientX:screen[0]+12,clientY:screen[1]+18});
  assert.ok(Math.abs(floor.x-1.75)<1e-9);
  assert.ok(Math.abs(floor.z+1.25)<1e-9);
  const dragged=editor.snap({x:floor.x+.5,z:floor.z}, {w:1,d:.75});
  assert.ok(Math.abs(dragged.x-editor.snap(floor,{w:1,d:.75}).x-.5)<1e-9);
});

test('every walk-in building can expose a plan without granting edits',()=>{
  const {editor,context}=makeEditor();
  const building={x:12,z:-8,w:8,d:6,h:3.5,n:'Local',int:{id:'local',fl:'tile',st:[
    {k:'counter',n:'Caja',x:12,z:-9,w:2,d:1,sol:1}
  ]}};
  const plan=editor.buildingPlan(building);
  assert.equal(plan.cx,12);
  assert.equal(plan.zones[0].w,8);
  assert.equal(plan.st[0],building.int.st[0]);
  context.HOME={ensure:()=>({props:{local:{role:'none'},casa_barrio:{role:'owner'}}})};
  assert.equal(editor.canCustomize('local'),false);
  assert.equal(editor.canCustomize('casa_barrio'),true);
  context.HOME={ensure:()=>({props:{cuarto_p2:{role:'tenant'}}})};
  context.S.rent=2;context.S.d=3;
  assert.equal(editor.canCustomize('cuarto_p2'),false);
  context.S.rent=3;
  assert.equal(editor.canCustomize('cuarto_p2'),true);
  editor.floor=plan;editor.readOnly=true;editor.zone=0;
  editor.setZone({floorCol:'#123456'});
  assert.equal(plan.zones[0].floorCol,undefined);
});

test('moving a fixed object updates its spatial cells',()=>{
  const {editor,floor,context}=makeEditor();
  const rec={id:'fl_casa_barrio',objects:{fl_casa_barrio_obj_1:{id:'fl_casa_barrio_obj_1',interactDist:.6}},cells:{}};
  let refreshed=0;
  context.WSD={boxFromCenter:(x,z,w,d)=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2}),
    INT:{interiors:{fl_casa_barrio:rec},makeInteractBox:()=>({}),refreshCellStates:()=>{refreshed++}}};
  editor.floor=floor;editor.selected={source:'base',id:0,obj:floor.st[0]};
  editor.moveSelected(-3,-2);
  assert.equal(rec.objects.fl_casa_barrio_obj_1.x,-3);
  assert.equal(rec.objects.fl_casa_barrio_obj_1.bounds.x0,-3.5);
  assert.equal(refreshed,1);
});

test('live floor sync retains independent spatial objects',()=>{
  const {editor,floor,context}=makeEditor();
  const rec={id:'fl_casa_barrio',objects:{generated:{id:'generated',x:1,z:1,w:.5,d:.5}},cells:{}};
  let refreshed=0;
  context.WSD={boxFromCenter:(x,z,w,d)=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2}),
    INT:{interiors:{fl_casa_barrio:rec},makeInteractBox:()=>({}),refreshCellStates:()=>{refreshed++}}};
  editor.floor=floor;editor.syncSpatialFloor();
  assert.ok(rec.objects.generated);
  assert.equal(rec.objects.fl_casa_barrio_obj_1.x,-2);
  assert.equal(refreshed,1);
});

test('buscar espacio evita la puerta y los muebles, sin comprar ni mover hasta confirmar un pedido',()=>{
  const {editor,context}=makeEditor();
  context.S.m=250;
  editor.pending={n:'Nevera',w:1,d:1,x:-2,z:-1,price:100};
  editor.findFreeSpot();
  assert.equal(editor.valid(editor.pending), '');
  assert.equal(context.S.m,250);
  assert.match(editor.notice,/Confirma/);
  editor.pending={w:10,d:10,x:0,z:0,price:100};
  editor.findFreeSpot();
  assert.match(editor.notice,/No cabe/);
  assert.equal(context.S.m,250);
});

test('se puede liberar una posición ocupada sin perder el objeto seleccionado',()=>{
  const {editor,floor}=makeEditor();
  editor.selected=editor.items()[0];
  editor.findFreeSpot();
  assert.notEqual(Math.hypot(floor.st[0].x+2,floor.st[0].z+1),0);
  assert.equal(editor.valid(floor.st[0],editor.selected),'');
});

test('la decoración guardada vuelve al plano una sola vez sin cobrar de nuevo',()=>{
  const {editor,context}=makeEditor();
  editor.propId='casa_barrio';
  const decor={n:'Pecera',k:'betta_tank',w:1.2,d:.65,h:1.1,c:'#0284c7'};
  const storage=[{propId:editor.propId,itemId:'pecera_dec',decor}];
  context.HOME.ensure=()=>({storage});
  context.PHYS={ensure:()=>context.S.phys,syncHomeBuilding(){}};
  context.S.m=25;
  editor.pending={...decor,id:'pecera_dec',storageIdx:0};
  editor.addAt({x:2,z:0});
  assert.equal(storage.length,0);
  const installed=context.S.phys.homeDecor.casa_barrio.placed;
  assert.equal(installed[0].k,'betta_tank');
  editor.pending={...decor,id:'pecera_dec',storageIdx:0};
  editor.addAt({x:3,z:0});
  assert.equal(installed.length,1);
  assert.equal(context.S.m,25);
});
