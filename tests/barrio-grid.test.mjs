import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);
test('Barrio Sur mantiene edificios y parcelas fuera de calles, aceras y parques por sector',()=>{
const {ctx}=createFullWorldContext();
const out=JSON.parse(JSON.stringify(vm.runInContext(`(() => {
  WORLD_EXP.ensure(); WSD.ensure();
  const overlap=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>0.01&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>0.01;
  const buildings=B.filter(b=>distAt(b.x,b.z)==='barrio').map(b=>({name:b.n,x:b.x,z:b.z,box:WSD.boxFromCenter(b.x,b.z,b.w,b.d,0)}));
  const roads=WSD.roadNetwork(),sidewalks=WSD.sidewalks();
  const conflicts=buildings.flatMap(b=>[
    ...roads.filter(r=>overlap(b.box,r)).map(r=>({type:'road',name:b.name,x:b.x,z:b.z,with:r.name})),
    ...sidewalks.filter(s=>overlap(b.box,s)).map(s=>({type:'sidewalk',name:b.name,x:b.x,z:b.z,with:s.name}))]);
  const pairs=[];for(let i=0;i<buildings.length;i++)for(let j=i+1;j<buildings.length;j++)if(overlap(buildings[i].box,buildings[j].box))pairs.push([buildings[i].name,buildings[j].name]);
  const parcels=Object.values(WSD.parcels).filter(p=>p.district==='barrio');
  const obstacles=[...roads,...sidewalks,...WSD.PROTECTED];
  const parcelConflicts=parcels.filter(p=>!p.restricted).flatMap(p=>obstacles.filter(o=>overlap(p.bounds,o)).map(o=>({parcel:p.id,obstacle:o.name})));
  const sectors={NO:0,NE:0,SO:0,SE:0};
  for(const p of parcels.filter(p=>!p.restricted))sectors[(p.z<0?'N':'S')+(p.x<0?'O':'E')]++;
  return {buildings:buildings.length,conflicts,pairs,parcelConflicts,sectors,
    reclaimed:parcels.filter(p=>!p.restricted&&(p.w<10||p.d<10)).map(p=>p.id),
    bus:buildings.find(b=>b.name==='Parada de bus')};
})()`,ctx)));
assert.equal(out.buildings,60);
assert.deepEqual(out.conflicts,[]);
assert.deepEqual(out.pairs,[]);
assert.deepEqual(out.parcelConflicts,[]);
assert.ok(out.reclaimed.includes('barrio_p007'));
assert.deepEqual(Object.keys(out.sectors).sort(),['NE','NO','SE','SO']);
assert.ok(Object.values(out.sectors).every(count=>count>0),JSON.stringify(out.sectors));
});
