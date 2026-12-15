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
