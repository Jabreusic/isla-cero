import test from 'node:test';
import assert from 'node:assert/strict';
import {ContextualInteractionRegistry} from '../js/74-contextual-interactions.mjs';

const action=(run,extra={})=>({label:'Hablar',run,...extra});
const entity=(id,x,z,extra={})=>({
  id,position:{x,y:0,z},radius:2,actions:{primary:action(()=>id)},...extra
});
const frame=(player={x:0,y:0,z:0,heading:0},extra={})=>({
  player,queryRadius:5,floorId:'ground',interiorId:'',territoryId:'barrio',...extra
});

test('spatial query keeps nearby candidates and ignores entities outside local cells',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.replaceSource('world',[entity('near',0,1),entity('far',80,80)]);
  registry.update(0,frame());
  assert.deepEqual(registry.candidates.map(item=>item.entity.id),['near']);
});

test('selection favors facing and priority, then uses hysteresis around close scores',()=>{
  const registry=new ContextualInteractionRegistry({selectionMargin:.5});
  registry.replaceSource('crowd',[
    entity('behind',0,-1),
    entity('ahead',0,1),
    entity('high-priority',.2,1,{priority:1})
  ]);
  registry.update(0,frame());
  assert.equal(registry.selected.entity.id,'high-priority');
  registry.replaceSource('crowd',[
    entity('high-priority',.2,1,{priority:1}),
    entity('new',0,.99,{priority:1.05})
  ]);
  registry.update(200,frame());
  assert.equal(registry.selected.entity.id,'high-priority');
});

test('candidate cycling is stable and floor, territory, and visibility reject invalid targets',()=>{
  const registry=new ContextualInteractionRegistry({hasLineOfSight:(_player,_point,target)=>target.id!=='wall-blocked'});
  registry.replaceSource('world',[
    entity('same-floor',0,1),
    entity('other-floor',0,1,{floorId:'upper'}),
    entity('other-territory',0,1,{territoryId:'otra'}),
    entity('wall-blocked',0,1)
  ]);
  registry.update(0,frame());
  assert.deepEqual(registry.candidates.map(item=>item.entity.id),['same-floor']);
  assert.equal(registry.cycle().entity.id,'same-floor');
});

test('actions are revalidated and incompatible executions cannot overlap',async()=>{
  let allowed=true,resolve;
  const registry=new ContextualInteractionRegistry();
  const target=entity('door',0,1,{
    condition:()=>allowed,
    actions:{primary:action(()=>new Promise(done=>{resolve=done}),{label:'Abrir'})}
  });
  registry.register(target);
  registry.update(0,frame());
  const first=registry.execute();
  assert.equal(await registry.execute(),false);
  allowed=false;
  registry.update(200,frame());
  assert.equal(registry.selected,null);
  resolve('opened');
  assert.equal(await first,'opened');
  assert.equal(registry.busy,false);
});

test('moving and removed entities are reindexed, and selections are cleared',()=>{
  const registry=new ContextualInteractionRegistry();
  const npc=entity('moving-npc',1,0);
  registry.register(npc);
  registry.update(0,frame());
  assert.equal(registry.selected.entity.id,'moving-npc');
  npc.position={x:30,y:0,z:30};
  registry.register(npc);
  registry.update(200,frame());
  assert.equal(registry.selected,null);
  registry.unregister(npc.id);
  assert.equal(registry.entities.has(npc.id),false);
});

test('unavailable entities expose no contextual action',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.register(entity('shop',0,1,{available:false}));
  registry.update(0,frame());
  assert.equal(registry.selected,null);
  assert.equal(registry.candidates.length,0);
});

test('a zero interaction radius requires occupying the exact physical point',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.register(entity('point-only',0,0,{radius:0}));
  registry.update(0,frame({x:.01,y:0,z:0}));
  assert.equal(registry.selected,null);
  registry.update(200,frame({x:0,y:0,z:0}));
  assert.equal(registry.selected.entity.id,'point-only');
});

test('modal UI locks contextual candidates without deleting registered entities',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.register(entity('nearby',0,1));
  registry.update(0,frame(undefined,{interactionEnabled:false}));
  assert.equal(registry.selected,null);
  assert.equal(registry.entities.has('nearby'),true);
  registry.update(200,frame());
  assert.equal(registry.selected.entity.id,'nearby');
});

test('crowded NPCs, shops, parked vehicles, and adjacent doors remain individually selectable',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.replaceSource('busy-world',[
    ...Array.from({length:5},(_,index)=>entity(`npc:${index}`,index*.25,.9)),
    ...Array.from({length:3},(_,index)=>entity(`shop:${index}`,-.5+index*.3,1.3,
      {priority:.1,actions:{primary:action(()=>index)}})),
    entity('car:driver-access',1,0,{name:'Carro · chofer',priority:.2}),
    entity('car:trunk-access',1.2,0,{name:'Carro · maletero',priority:.2}),
    entity('door:left',-.8,1.5,{priority:.1}),
    entity('door:right',-.6,1.5,{priority:.1})
  ]);
  registry.update(0,frame());
  assert.equal(registry.candidates.length,12);
  const first=registry.selected.entity.id;
  const cycled=registry.cycle().entity.id;
  assert.equal(cycled,registry.candidates[1].entity.id);
  assert.notEqual(registry.selected.entity.id,first);
  registry.update(200,frame());
  assert.equal(registry.selected.entity.id,cycled,'manual cycling remains selected between refreshes');
  assert.equal(registry.select('door:right'),true);
  registry.update(400,frame());
  assert.equal(registry.selected.entity.id,'door:right');
});

test('camera rotation does not alter facing-based target selection',()=>{
  const registry=new ContextualInteractionRegistry();
  registry.replaceSource('npcs',[entity('front',0,1),entity('rear',0,-1)]);
  registry.update(0,frame({x:0,y:0,z:0,heading:0,cameraYaw:0}));
  assert.equal(registry.selected.entity.id,'front');
  registry.update(200,frame({x:0,y:0,z:0,heading:0,cameraYaw:Math.PI}));
  assert.equal(registry.selected.entity.id,'front');
});

test('execution rejects a target that disappears between candidate refreshes',async()=>{
  let present=true,ran=false;
  const registry=new ContextualInteractionRegistry();
  registry.register(entity('dynamic',0,1,{
    revalidate:()=>present?entity('dynamic',0,1,{actions:{primary:action(()=>{ran=true})}}):null
  }));
  registry.update(0,frame());
  present=false;
  assert.equal(await registry.execute('primary'),false);
  assert.equal(ran,false);
});
