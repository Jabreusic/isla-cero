import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../js/52-procedural-world.js',import.meta.url),'utf8')
  .replace('return{VERSION,TARGETS,generateNew,restoreGeneratedWorld};',
    'return{VERSION,TARGETS,generateNew,restoreGeneratedWorld,activateGeneratedWorld,auditGenerated};');

function world(side,category='residencial',w=4,d=4){
  const id='proc_test_001',building={x:20,z:30,w,d,n:'Casa de prueba',
    int:{id,entrySide:side,dw:1.8,st:[]},open:0,wsdId:id};
  const entity={id,ref:building,x:20,z:30,w,d,district:'barrio',category,
    bounds:{x0:20-w/2,x1:20+w/2,z0:30-d/2,z1:30+d/2},sitePlan:{entrySide:side,accessBounds:{},utility:{}}};
  const context={B:[building],CO:[],MOBJ:[],ST:[],FLOORS:{},S:{d:1},BIZ_CATALOG:{},
    WSD:{entities:{[id]:entity},insideDistrict:()=>true,INT:{syncExistingInteriors(){}}}};
  vm.runInNewContext(`${source}\nglobalThis.PROC_WORLD=PROC_WORLD;`,context);
  return {context,id,building};
}

for(const category of ['residencial','comercial','institucional','industrial','recreativa'])
for(const side of ['north','south','east','west'])
for(const [w,d] of [[4,4],[8,6]])test(`${category} ${w}x${d} con acceso ${side}`,()=>{
  const {context,id,building}=world(side,category,w,d);
  context.PROC_WORLD.activateGeneratedWorld([id]);
  const floor=context.FLOORS[id];
  assert.equal(floor.w,building.w);
  assert.equal(floor.d,building.d);
  assert.equal(floor.st.filter(item=>item.k==='door'&&item.down).length,1);
  for(const item of floor.st.filter(item=>item.k!=='door')){
    assert.ok(Math.abs(item.x)+item.w/2<=floor.w/2-.3);
    assert.ok(Math.abs(item.z)+item.d/2<=floor.d/2-.3);
  }
  assert.equal(building.int.st.some(item=>item.outdoor||item.k==='stairs'),false);
  const door=building.int.st.find(item=>item.k==='door');
  assert.equal(!!door,w>=6&&d>=6);
  if(door){
    assert.equal(side==='north'?door.z<building.z:side==='south'?door.z>building.z:
      side==='east'?door.x<building.x:door.x>building.x,true);
  }
  const edge=side==='north'?[building.x,building.z+d/2]:side==='south'?[building.x,building.z-d/2]:
    side==='east'?[building.x+w/2,building.z]:[building.x-w/2,building.z];
  assert.equal(building._wallCollisionRects.some(rect=>edge[0]>rect[0]&&edge[0]<rect[2]&&
    edge[1]>rect[1]&&edge[1]<rect[3]),false);
  for(const item of building.int.st.filter(item=>item.k!=='door')){
    assert.ok(Math.abs(item.x-building.x)+item.w/2<=w/2-.3);
    assert.ok(Math.abs(item.z-building.z)+item.d/2<=d/2-.3);
  }
  assert.equal(context.PROC_WORLD.auditGenerated([id]).ok,true);
  const collisions=context.CO.length,objects=context.MOBJ.length,interactions=context.ST.length;
  context.PROC_WORLD.activateGeneratedWorld([id]);
  assert.equal(context.CO.length,collisions);
  assert.equal(context.MOBJ.length,objects);
  assert.equal(context.ST.length,interactions);
  assert.equal(building.int.st.filter(item=>item.k==='door').length,w>=6&&d>=6?1:0);
});

test('la cámara fija evita nuevos accesos en la cara trasera',()=>{
  const parcels=[{id:'front',district:'barrio',side:'north',status:'disponible',x:20,z:30},
    {id:'rear',district:'barrio',side:'south',status:'disponible',x:40,z:30}];
  const context={B:[],CO:[],MOBJ:[],ST:[],FP:[],FLOORS:{},BIZ_CATALOG:{},
    S:{d:1,spatial:{customBuildings:{}},worldGen:{buildingIds:[]}},
    D0:{spatial:{customBuildings:{}}}};
  context.WSD={DISTRICTS:{barrio:{zoningDefault:'residencial'}},GRID:{blocks:{},occupancy:{}},
    INT:{ensure(){},syncExistingInteriors(){}},entities:{},parcels:{},index:{},
    ensure(){for(const p of parcels)this.parcels[p.id]={...p}},
    parcelFrontage:p=>({frontSide:p.side}),validatePlacement:()=>({ok:true}),
    insideDistrict:()=>true,
    requestBuild(req){
      const parcel=this.parcels[req.parcelId];parcel.status='ocupada';
      const building={x:req.x,z:req.z,w:req.w,d:req.d,n:req.name,int:{id:req.id,
        entrySide:parcel.side,dw:1.8,st:[]},wsdId:req.id};
      context.B.push(building);
      this.entities[req.id]={id:req.id,ref:building,x:req.x,z:req.z,w:req.w,d:req.d,
        category:req.category,district:'barrio',bounds:{},sitePlan:{entrySide:parcel.side,accessBounds:{},utility:{}}};
      this.index.barrio.push(req.id);
      return{ok:true,id:req.id,building};
    }};
  vm.runInNewContext(`${source}\nglobalThis.PROC_WORLD=PROC_WORLD;`,context);
  const result=context.PROC_WORLD.generateNew({seed:123});
  assert.equal(result.ok,true);
  assert.equal(result.report.parcelCandidates,1);
  assert.equal(result.report.generated,1);
  assert.equal(context.B[0].int.entrySide,'north');
});
