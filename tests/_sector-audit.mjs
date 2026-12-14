import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../',import.meta.url);
const src=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
const setup=src.slice(src.indexOf('function createFullWorldContext()'),src.indexOf("test('el sistema procedural"));
const make=new Function('readFileSync','vm','root',`${setup};return createFullWorldContext`)(readFileSync,vm,root);
const {ctx}=make();
const report=vm.runInContext(`(()=>{
 WORLD_EXP.ensure();WSD.ensure();
 const ov=(a,b)=>Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>.01&&Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>.01;
 const box=(x,z,w,d)=>WSD.boxFromCenter(x,z,w,d,0);
 const sector=(x,z)=>(z<0?'N':'S')+(x<0?'O':'E');
 const roads=WSD.roadNetwork(),sides=WSD.sidewalks();
 const bs=B.filter(b=>distAt(b.x,b.z)==='barrio');
 const pk=PK.filter(p=>distAt(p.x,p.z)==='barrio').map(p=>({...p,box:box(p.x,p.z,p.ax==='x'?4.6:2.6,p.ax==='x'?2.5:4.6)}));
 const parking=pk.map(p=>({p:p.n,sector:sector(p.x,p.z),buildings:bs.filter(b=>ov(p.box,box(b.x,b.z,b.w,b.d))).map(b=>b.n),roads:roads.filter(r=>ov(p.box,r)).map(r=>r.name),sidewalks:sides.filter(s=>ov(p.box,s)).map(s=>s.name)}));
 const entrances=bs.filter(b=>b.int&&!b.int.openAir).map(b=>{const side=b.int.entrySide||'north',width=b.int.dw||1.8;
   const ent=side==='north'?box(b.x,b.z+b.d/2+.8,width,1.6):side==='south'?box(b.x,b.z-b.d/2-.8,width,1.6):side==='east'?box(b.x+b.w/2+.8,b.z,1.6,width):box(b.x-b.w/2-.8,b.z,1.6,width);
   return {name:b.n,sector:sector(b.x,b.z),side,roads:roads.filter(r=>ov(ent,r)).map(r=>r.name),otherBuildings:bs.filter(q=>q!==b&&ov(ent,box(q.x,q.z,q.w,q.d))).map(q=>q.n),frontage:WSD.parcelFrontage(WSD.parcelAt(b.x,b.z))?.frontSide||''};
 });
 const parcels=Object.values(WSD.parcels).filter(p=>p.district==='barrio');
 const counts={};for(const s of ['NO','NE','SO','SE'])counts[s]={total:0,free:0,occupied:0,protected:0,frontage:0};
 for(const p of parcels){const c=counts[sector(p.x,p.z)];c.total++;if(p.status==='disponible')c.free++;if(p.status==='ocupada')c.occupied++;if(p.restricted)c.protected++;if(!p.restricted&&WSD.parcelFrontage(p))c.frontage++}
 return {counts,parking,entrances:entrances.filter(e=>e.roads.length||e.otherBuildings.length||!e.frontage),noFrontage:parcels.filter(p=>!p.restricted&&!WSD.parcelFrontage(p)).map(p=>({id:p.id,sector:sector(p.x,p.z),status:p.status,bounds:p.bounds})),audit:WSD.auditWorld().conflicts.filter(c=>c.district==='barrio'&&!['grid_misaligned','missing_access_route','missing_utility_box'].includes(c.type))};
})()`,ctx);
console.log(JSON.stringify(report,null,2));
