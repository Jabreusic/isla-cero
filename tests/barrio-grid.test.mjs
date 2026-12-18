import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('districts-integration.test.mjs', import.meta.url), 'utf8');
const setup = src.slice(src.indexOf('function createFullWorldContext()'), src.indexOf("test('el sistema procedural"));
const createFullWorldContext = new Function('readFileSync', 'vm', 'root', `${setup}; return createFullWorldContext;`)(readFileSync, vm, root);
test('las bahías urbanas y regionales dejan libres calzadas y pasos peatonales',()=>{
  const {ctx}=createFullWorldContext();
  const issues=vm.runInContext(`(()=>{
    const blocked=[...WSD.roadNetwork(),...WSD.sidewalks(),...WSD.PROTECTED];
    const issues=[];
    if(!PK.some(p=>p.lane.c===84)||!PK.some(p=>p.len>=7))issues.push('faltan bahías');
    for(const p of PK){
      const box=WSD.boxFromCenter(p.x,p.z,p.ax==='x'?p.len:p.wd,p.ax==='x'?p.wd:p.len,0);
      if(blocked.some(r=>WSD.boxesOverlap(box,r,0)))issues.push(p.n);
      const side=(p.ax==='x'?p.z:p.x)-p.lane.c;
      if(side*trafficLaneOffset(p)<=0)issues.push('contravía '+p.n);
      blocked.push(box);
    }
    return issues;
  })()`,ctx);
  assert.deepEqual([...issues],[]);
});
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
assert.equal(out.buildings,61);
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

test('las entradas de Barrio Sur quedan en la fachada que mira a la acera cercana',()=>{
const {ctx}=createFullWorldContext();
const entrances=JSON.parse(JSON.stringify(vm.runInContext(`(() => {
  WSD.ensure();
  return ['rosa','taller','cuarto','casa_barrio','torres_sur'].map(id=>{
    const building=B.find(item=>item.int&&item.int.id===id);
    const entity=WSD.entities[building.wsdId];
    return{id,side:building.int.entrySide,routeSide:entity.legacyAccess&&entity.legacyAccess.entrySide};
  });
})()`,ctx)));
assert.deepEqual(entrances,[
  {id:'rosa',side:'north',routeSide:'north'},
  {id:'taller',side:'north',routeSide:'north'},
  {id:'cuarto',side:'south',routeSide:'south'},
  {id:'casa_barrio',side:'west',routeSide:'west'},
  {id:'torres_sur',side:'east',routeSide:'east'}
]);
});

test('el nuevo trazado mixto asigna comercios y vivienda a celdas sin perder contenido ni acceso',()=>{
const {ctx}=createFullWorldContext();
const out=JSON.parse(JSON.stringify(vm.runInContext(`(()=>{
  WSD.ensure();
  const ids=['taller','banca','botica','pawn','coop','mybiz','barber','cerotech','drink_sur','casa_barrio'];
  const sites=ids.map(id=>{
    const b=B.find(item=>item.int&&item.int.id===id),entity=WSD.entities[b.wsdId];
    return{id,x:b.x,z:b.z,cell:b.int.siteCellId,parcel:WSD.parcelAt(b.x,b.z)?.id,
      route:!!(entity.legacyAccess||entity.sitePlan?.accessBounds),
      contentsFit:b.int.st.every(item=>Math.abs(item.x-b.x)<=b.w/2&&Math.abs(item.z-b.z)<=b.d/2)};
  });
  const parked=PK.filter(item=>ids.includes(item.bId)).map(item=>({
    id:item.bId,ax:item.ax,lane:item.lane.c,x:item.x,z:item.z,door:item.door
  }));
  const staff=BARRIO_LAYOUT_MOVES.map(move=>{
    const b=B.find(item=>item.int&&item.int.id===move.id),side=b.int.entrySide;
    const door=side==='north'?[b.x,b.z+b.d/2+.8]:side==='south'?[b.x,b.z-b.d/2-.8]
      :side==='east'?[b.x+b.w/2+.8,b.z]:[b.x-b.w/2-.8,b.z];
    const matches=[...AM,...NP].filter(actor=>move.staffNames.includes(actor.n||actor.name));
    const near=matches.some(actor=>{
      const points=Number.isFinite(actor.x)&&Number.isFinite(actor.z)?[[actor.x,actor.z]]:actor.pts||[];
      return points.some(point=>Math.hypot(point[0]-door[0],point[1]-door[1])<2);
    });
    return{id:move.id,count:matches.length,near};
  });
  return{sites,parked,staff};
})()`,ctx)));
assert.deepEqual(out.sites,[
  {id:'taller',x:17,z:-13,cell:'barrio_p038',parcel:'barrio_p038',route:true,contentsFit:true},
  {id:'banca',x:16,z:-22,cell:'barrio_p037',parcel:'barrio_p037',route:true,contentsFit:true},
  {id:'botica',x:-23,z:9,cell:'barrio_p012',parcel:'barrio_p012',route:true,contentsFit:true},
  {id:'pawn',x:27,z:-13,cell:'barrio_p045',parcel:'barrio_p045',route:true,contentsFit:true},
  {id:'coop',x:27,z:17,cell:'barrio_p048',parcel:'barrio_p048',route:true,contentsFit:true},
  {id:'mybiz',x:-33,z:-23,cell:'barrio_p002',parcel:'barrio_p002',route:true,contentsFit:true},
  {id:'barber',x:17,z:27,cell:'barrio_p042',parcel:'barrio_p042',route:true,contentsFit:true},
  {id:'cerotech',x:-23,z:-33,cell:'barrio_p008',parcel:'barrio_p008',route:true,contentsFit:true},
  {id:'drink_sur',x:27,z:34,cell:'barrio_p056',parcel:'barrio_p056',route:true,contentsFit:true},
  {id:'casa_barrio',x:17,z:17,cell:'barrio_p041',parcel:'barrio_p041',route:true,contentsFit:true}
]);
assert.ok(out.parked.length>0);
assert.ok(out.parked.every(item=>Number.isFinite(item.door[0])&&Number.isFinite(item.door[1])));
assert.ok(out.parked.every(item=>item.lane===0));
assert.ok(out.staff.filter(item=>item.count>0).every(item=>item.near),JSON.stringify(out.staff));
});
