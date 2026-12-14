import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const root=new URL('../',import.meta.url);
const src=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
const setup=src.slice(src.indexOf('function createFullWorldContext()'),src.indexOf("test('el sistema procedural"));
const createFullWorldContext=new Function('readFileSync','vm','root',`${setup};return createFullWorldContext`)(readFileSync,vm,root);
test('Distrito Central, Puerto y Costa Dorada mantienen parcelas, vías y accesos coherentes',()=>{
const {ctx}=createFullWorldContext();
const report=JSON.parse(JSON.stringify(vm.runInContext(`(()=>{
 WORLD_EXP.ensure();WSD.ensure();
 const overlap=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.01&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>.01;
 const box=b=>WSD.boxFromCenter(b.x,b.z,b.w,b.d,0);
 const roads=WSD.roadNetwork(),sidewalks=WSD.sidewalks();
 return ['ciudad','puerto','playa'].map(id=>{
  const district=WSD.DISTRICTS[id],buildings=B.filter(b=>WSD.districtForPoint(b.x,b.z)===id),parcels=Object.values(WSD.parcels).filter(p=>p.district===id);
  const parking=PK.filter(p=>p.bId&&buildings.some(b=>b.int?.id===p.bId));
  return {id,buildings:buildings.length,parcels:parcels.length,
   uncovered:{x:district.bounds.x1-Math.max(...parcels.map(p=>p.bounds.x1)),z:district.bounds.z1-Math.max(...parcels.map(p=>p.bounds.z1))},
   buildingConflicts:buildings.flatMap(b=>[
    ...roads.filter(r=>overlap(box(b),r)).map(r=>({type:'road',building:b.n,with:r.name})),
    ...sidewalks.filter(s=>overlap(box(b),s)).map(s=>({type:'sidewalk',building:b.n,with:s.name})),
    ...WSD.PROTECTED.filter(p=>overlap(box(b),p)).map(p=>({type:'protected',building:b.n,with:p.name})),
    ...(!WSD.insideDistrict(box(b),id)?[{type:'boundary',building:b.n,bounds:box(b)}]:[])]),
   parkingConflicts:parking.flatMap(p=>{
    const bounds=WSD.boxFromCenter(p.x,p.z,p.ax==='x'?4.6:2.6,p.ax==='x'?2.5:4.6,0);
    return [...sidewalks.filter(s=>overlap(bounds,s)).map(s=>({parking:p.n,with:s.name})),...buildings.filter(b=>overlap(bounds,box(b))).map(b=>({parking:p.n,with:b.n}))];
   }),
   parcelConflicts:parcels.filter(p=>!p.restricted).flatMap(p=>[
    ...roads.filter(r=>overlap(p.bounds,r)).map(r=>({parcel:p.id,type:'road',with:r.name})),
    ...sidewalks.filter(s=>overlap(p.bounds,s)).map(s=>({parcel:p.id,type:'sidewalk',with:s.name})),
    ...WSD.PROTECTED.filter(a=>overlap(p.bounds,a)).map(a=>({parcel:p.id,type:'protected',with:a.name}))]),
   free:parcels.filter(p=>p.status==='disponible').length,
   routeIssues:buildings.filter(b=>b.int&&!b.int.openAir).flatMap(b=>{
     const route=WSD.entities[b.wsdId]?.legacyAccess;
     if(!route)return [{building:b.n,issue:'missing'}];
     const walk=sidewalks.find(s=>s.id===route.sidewalkId),last=route.path[route.path.length-1];
     const issues=[];
     if(!walk||last.x<walk.x0||last.x>walk.x1||last.z<walk.z0||last.z>walk.z1)issues.push({building:b.n,issue:'endpoint'});
     for(const segment of route.segments){
       if(roads.some(r=>overlap(segment,r)))issues.push({building:b.n,issue:'road'});
       if(B.some(other=>other!==b&&!other.bg&&overlap(segment,box(other))))issues.push({building:b.n,issue:'building'});
     }
     return issues;
   }),
   interiorIssues:buildings.filter(b=>b.int&&!b.int.openAir).flatMap(b=>INTERIOR.auditBuilding(b).violations.map(v=>({building:b.n,...v}))),
   buildingPairs:buildings.flatMap((a,i)=>buildings.slice(i+1).filter(b=>overlap(box(a),box(b))).map(b=>[a.n,b.n]))};
 });
})()`,ctx)));
for(const district of report){
  assert.ok(district.buildings>=10,district.id);
  assert.ok(district.parcels>=56,district.id);
  assert.ok(district.free>0,district.id);
  assert.deepEqual(district.uncovered,{x:0,z:0},district.id);
  for(const field of ['buildingConflicts','parkingConflicts','parcelConflicts','routeIssues','interiorIssues','buildingPairs']){
    assert.deepEqual(district[field],[],`${district.id}: ${field}`);
  }
}
});
