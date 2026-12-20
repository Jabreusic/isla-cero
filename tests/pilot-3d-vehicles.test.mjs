import test from 'node:test';
import assert from 'node:assert/strict';
import {vehicleRiderPose} from '../js/60-pilot-3d-vehicles.mjs';
import fs from 'node:fs';
import vm from 'node:vm';

const models={};
vm.runInNewContext(fs.readFileSync(new URL('../js/36-vehicle-models.js',import.meta.url),'utf8'),
  {window:{ISLA_MODEL_DATA:{models}}});

test('jugador y tráfico se apoyan sobre la plataforma de ambos modelos',()=>{
  for(const t of ['bici','moto']){
    const deck=models['vehicle:'+t].parts.find(p=>p.id==='foot-deck');
    for(const player of [true,false]){
      const pose=vehicleRiderPose({t,st:'drive'},player,.8,2,10);
      assert.equal(pose.pose,'scoot');
      assert.ok(Math.abs(pose.y-pose.height*(145/160-.5)-deck.position.y-deck.size.y/2)<.01);
    }
  }
});

test('las cabinas incluyen asiento, cristales y conductor dentro del techo',()=>{
  for(const t of ['car','bus','truck','platanera']){
    const {parts,bounds}=models['vehicle:'+t];
    const pose=vehicleRiderPose({t,st:'drive'},false,bounds.x,bounds.z,10);
    assert.equal(pose.pose,'ride');
    assert.match(parts.find(p=>p.id==='windshield').faces.front,/^rgba\(/);
    assert.ok(parts.some(p=>p.id.startsWith('seat-')));
    assert.ok(pose.y+pose.height*.36<parts.find(p=>p.id==='roof'||p.id==='cab-roof').position.y);
    assert.ok(Math.abs(pose.x)<bounds.x/2&&Math.abs(pose.z)<bounds.z/2);
  }
});

test('sin doble de conductor estacionado, ausente o caído',()=>{
  for(const v of [{},{st:'parked'},{st:'drive',out:true},{st:'drive',dn:12},{st:'drive',down:true}]){
    assert.equal(vehicleRiderPose({t:'moto',...v},false,.8,2,10),null);
  }
  assert.ok(vehicleRiderPose({t:'car',st:'parked'},true,1.7,3.8,10));
});

test('la tarjeta 2D se reutiliza al conducir y se devuelve al bajar',()=>{
  const src=fs.readFileSync(new URL('../js/60-pilot-3d.mjs',import.meta.url),'utf8');
  const draws=[],children=new Set();
  const group={userData:{},add:o=>children.add(o),remove:o=>children.delete(o)};
  const transform=()=>({set(){}});
  const scene={tm:12,vehicleRiderPose,state:{camera:{position:{x:2,z:1}}},
    cameraSees:()=>true,resolveCardView:()=>({key:'f',billboardYaw:0}),
    acquireCharacterCard:()=>({texture:{},sprite:{position:transform(),rotation:transform(),scale:transform()}}),
    releaseCharacterCard:card=>assert.ok(!children.has(card.sprite)),
    source:{vehicleDriver:()=>({k:12,c:'blue'}),
      renderCharacterCard:(actor,canvas,player,view)=>draws.push([actor.k,player,view.vehiclePose])},
    recordCharacterPaint:(card,paint)=>paint(),characterCardStateKey:actor=>actor.c};
  vm.runInNewContext(src.slice(src.indexOf('function releaseRider('),src.indexOf('function syncVehicleModels(')),scene);
  const v={t:'moto',st:'drive',x:0,z:0};
  const update=player=>scene.syncRider(group,v,player,.8,2,0);
  update();update();
  assert.equal(children.size,1);
  update({k:9,c:'red'});
  assert.equal(children.size,1);
  assert.deepEqual(draws,[[12,false,'scoot'],[9,true,'scoot']]);
  v.st='parked';update();
  assert.equal(children.size,0);
});

test('solo la moto lleva motor trasero y escapes, sin invadir el centro de la plataforma',()=>{
  const engine=models['vehicle:moto'].parts.find(p=>p.id==='engine-block');
  assert.ok(engine.position.z+engine.size.z/2<-.45);
  assert.equal(models['vehicle:moto'].parts.filter(p=>p.id.startsWith('exhaust-')).length,2);
  assert.ok(!models['vehicle:bici'].parts.some(p=>p.id==='engine-block'));
});

test('los asientos tienen soporte, cojín y cabecera sobre el piso interior',()=>{
  for(const t of ['car','truck','platanera','bus']){
    const {parts}=models['vehicle:'+t];
    const find=id=>parts.find(p=>p.id===id);
    const floor=find('carpet').position.y;
    const body=find(t==='truck'||t==='platanera'?'cab':'body');
    assert.ok(body.position.y+body.size.y/2<=floor+.001);
    for(const p of parts.filter(p=>p.id.startsWith('seat-'))){
      const id=p.id.slice(5);
      assert.ok(find('base-'+id).position.y>floor);
      assert.ok(find('cushion-'+id).position.y<p.position.y);
      assert.ok(find('headrest-'+id).position.y>p.position.y);
    }
  }
});

test('la platanera sigue estructura de vehículo flotante con cama abierta, víveres atrás y bocina',()=>{
  const model=models['vehicle:platanera'];
  assert.ok(model,'vehicle:platanera must exist');
  assert.ok(model.hoverHeight>=.45,'platanera must have hoverHeight like heavy vehicles');
  const ids=model.parts.map(p=>p.id);
  assert.ok(!ids.some(id=>id.includes('wheel')),'platanera must not have wheels');
  assert.ok(ids.filter(id=>id.startsWith('hover-pod-')).length===4,'platanera must have 4 hover pods');
  assert.ok(ids.filter(id=>id.startsWith('hover-emitter-')).length===4,'platanera must have 4 hover emitters');
  assert.ok(ids.includes('bed-floor')&&ids.includes('bed-tailgate'),'platanera must have open rear cargo bed');
  assert.ok(!ids.includes('cargo-roof'),'platanera rear bed must stay open (no closed cargo-roof)');
  assert.ok(ids.some(id=>id.startsWith('bed-rail-')),'platanera must have side bed rails');
  const viveres=model.parts.filter(p=>p.id.startsWith('viveres-'));
  assert.ok(viveres.length>=8,`expected >= 8 víveres parts in rear bed, got ${viveres.length}`);
  assert.ok(viveres.every(p=>p.position.z<0),'all víveres must sit in the rear bed (z < 0)');
  assert.ok(ids.includes('speaker-horn'),'platanera must include roof megaphone');
});
