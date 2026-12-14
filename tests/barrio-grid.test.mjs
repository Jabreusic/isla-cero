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
  const protectedConflicts=buildings.flatMap(b=>WSD.PROTECTED.filter(zone=>zone.district==='barrio'&&overlap(b.box,zone)).map(zone=>({building:b.name,zone:zone.name})));
  const parking=PK.filter(p=>p.bId&&B.some(b=>b.int?.id===p.bId&&distAt(b.x,b.z)==='barrio'));
  const parkingConflicts=parking.flatMap(p=>{
    const bounds=WSD.boxFromCenter(p.x,p.z,p.ax==='x'?4.6:2.6,p.ax==='x'?2.5:4.6,0);
    return [...sidewalks.filter(s=>overlap(bounds,s)).map(s=>({parking:p.n,sidewalk:s.name})),
      ...buildings.filter(b=>overlap(bounds,b.box)).map(b=>({parking:p.n,building:b.name}))];
  });
  const entranceConflicts=B.filter(b=>b.int&&!b.int.openAir&&distAt(b.x,b.z)==='barrio').flatMap(b=>{
    const side=b.int.entrySide||'north',width=b.int.dw||1.8;
    const access=side==='north'?WSD.boxFromCenter(b.x,b.z+b.d/2+.8,width,1.6,0)
      :side==='south'?WSD.boxFromCenter(b.x,b.z-b.d/2-.8,width,1.6,0)
      :side==='east'?WSD.boxFromCenter(b.x+b.w/2+.8,b.z,1.6,width,0)
      :WSD.boxFromCenter(b.x-b.w/2-.8,b.z,1.6,width,0);
    return [...roads.filter(r=>overlap(access,r)).map(r=>({entrance:b.n,road:r.name})),
      ...B.filter(other=>other!==b&&overlap(access,WSD.boxFromCenter(other.x,other.z,other.w,other.d,0))).map(other=>({entrance:b.n,building:other.n}))];
  });
  const sectors={NO:0,NE:0,SO:0,SE:0};
  for(const p of parcels.filter(p=>!p.restricted))sectors[(p.z<0?'N':'S')+(p.x<0?'O':'E')]++;
  const glp=B.find(b=>b.int?.id==='glp1');
  const entrances=B.filter(b=>b.int&&!b.int.openAir&&distAt(b.x,b.z)==='barrio');
  const withoutRoute=entrances.filter(b=>!WSD.entities[b.wsdId]?.legacyAccess&&!WSD.entities[b.wsdId]?.sitePlan?.accessBounds).map(b=>b.n);
  const routeConflicts=entrances.flatMap(b=>{
    const route=WSD.entities[b.wsdId]?.legacyAccess;
    if(!route)return [];
    const walk=sidewalks.find(sidewalk=>sidewalk.id===route.sidewalkId);
    const last=route.path[route.path.length-1];
    const issues=[];
    if(!walk||last.x<walk.x0||last.x>walk.x1||last.z<walk.z0||last.z>walk.z1)issues.push({building:b.n,issue:'endpoint'});
    for(const segment of route.segments){
      if(roads.some(road=>overlap(segment,road)))issues.push({building:b.n,issue:'road'});
      if(B.some(other=>other!==b&&!other.bg&&overlap(segment,WSD.boxFromCenter(other.x,other.z,other.w,other.d,0))))issues.push({building:b.n,issue:'building'});
    }
    return issues;
  });
  const missingAccess=WSD.auditWorld().conflicts.filter(c=>c.district==='barrio'&&c.type==='missing_access_route').map(c=>c.name);
  return {buildings:buildings.length,conflicts,pairs,parcelConflicts,protectedConflicts,parkingConflicts,entranceConflicts,parkingCount:parking.length,sectors,withoutRoute,entranceCount:entrances.length,routeConflicts,
    missingAccess,parcelCount:parcels.length,edgeIds:parcels.filter(p=>p.id>='barrio_p050').map(p=>p.id),
    gridAligned:parcels.every(p=>['x0','x1','z0','z1'].every(edge=>WSD.GRID.isGridLine(p.bounds[edge]))),
    reclaimed:parcels.filter(p=>!p.restricted&&(p.w<10||p.d<10)).map(p=>p.id),
    glpInsidePuerto:WSD.insideDistrict(WSD.boxFromCenter(glp.x,glp.z,glp.w,glp.d,0),'puerto'),
    interiorIssues:B.filter(b=>['colmado_esquina','pension_palma'].includes(b.int?.id)).flatMap(b=>INTERIOR.auditBuilding(b).violations)};
})()`,ctx)));
assert.equal(out.buildings,60);
assert.deepEqual(out.conflicts,[]);
assert.deepEqual(out.pairs,[]);
assert.deepEqual(out.parcelConflicts,[]);
assert.deepEqual(out.protectedConflicts,[]);
assert.deepEqual(out.parkingConflicts,[]);
assert.deepEqual(out.entranceConflicts,[]);
assert.deepEqual(out.withoutRoute,[]);
assert.deepEqual(out.routeConflicts,[]);
assert.deepEqual(out.missingAccess,[]);
assert.ok(out.entranceCount>10);
assert.equal(out.parcelCount,64);
assert.equal(out.edgeIds.length,15);
assert.equal(out.gridAligned,true);
assert.ok(out.parkingCount>=10);
assert.equal(out.glpInsidePuerto,true);
assert.deepEqual(out.interiorIssues,[]);
assert.ok(out.reclaimed.includes('barrio_p007'));
assert.deepEqual(Object.keys(out.sectors).sort(),['NE','NO','SE','SO']);
assert.ok(Object.values(out.sectors).every(count=>count>0),JSON.stringify(out.sectors));
});
