import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import * as vm from 'node:vm';

const source=readFileSync(new URL('../js/27-spatial-director.js',import.meta.url),'utf8')
  .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/,'');
const worldSource=readFileSync(new URL('../js/02-world.js',import.meta.url),'utf8');

function director(){
  const context=createContext({S:{spatial:{nextSeq:1,reservations:{},customBuildings:{},interiors:{}}},B:[]});
  runInContext(`${source}\nglobalThis.director=WSD`,context);
  context.director._inited=true;
  return context.director;
}

test('interior cells follow each actual entrance side',()=>{
  const wsd=director();
  for(const [side,expected] of [
    ['north',{x:0,z:3}],['south',{x:0,z:-3}],
    ['east',{x:4,z:0}],['west',{x:-4,z:0}]
  ]){
    const b={x:20,z:30,w:8,d:6,h:3,n:'Local',int:{id:`local_${side}`,entrySide:side,dw:2,st:[]}};
    const rec=wsd.INT.registerBuildingInterior(b);
    assert.equal(rec.doors[0].x,expected.x);
    assert.equal(rec.doors[0].z,expected.z);
    assert.ok(Object.values(rec.cells).some(cell=>cell.status==='transitable'));
  }
});

test('turning a legacy entrance moves its wall gap and releases old collision cells',()=>{
  const start=worldSource.indexOf('function reorientBuildingEntry(');
  const end=worldSource.indexOf('function bldAt(',start);
  const context=createContext({CO:[]});
  runInContext(`${worldSource.slice(start,end)}\nglobalThis.turn=reorientBuildingEntry`,context);
  const building={x:0,z:0,w:8,d:6,int:{dw:2,entrySide:'north'}};
  context.turn(building,'north');
  const oldWalls=[...context.CO];
  context.turn(building,'east');
  assert.equal(building.int.entrySide,'east');
  assert.equal(context.CO.some(wall=>oldWalls.includes(wall)),false);
  assert.equal(context.CO.filter(wall=>wall[0]>3.5).length,2);
});

test('site frontage is chosen from the building footprint near the sidewalk',()=>{
  const wsd=director();
  const parcel={bounds:{x0:0,x1:12,z0:0,z1:12}};
  const building={x:8,z:7,x0:5,x1:11,z0:4,z1:10};
  wsd.sidewalks=()=>[
    {id:'north',frontSide:'north',x0:0,x1:12,z0:14,z1:16},
    {id:'east',frontSide:'east',x0:14,x1:16,z0:0,z1:12}
  ];
  wsd.roadNetwork=()=>[];
  assert.equal(wsd.buildingFrontages(building,parcel)[0].frontSide,'east');
});

test('registered doors agree with the live world after regional streets load',()=>{
  const root=new URL('../',import.meta.url);
  const integration=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
  const setup=integration.slice(integration.indexOf('function createFullWorldContext()'),
    integration.indexOf("test('el sistema procedural"));
  const createWorld=new Function('readFileSync','vm','root',
    `${setup}; return createFullWorldContext;`)(readFileSync,vm,root);
  const {ctx}=createWorld();
  const mismatches=JSON.parse(JSON.stringify(runInContext(`(() => {
    WSD.ensure();WSD.INT.ensure();
    const doors=B.filter(b=>b.int&&b.int.id&&!b.int.openAir).flatMap(b=>{
      const rec=WSD.INT.interiors['int_'+b.int.id];
      if(!rec)return[{id:b.int.id,reason:'missing'}];
      const expected=WSD.INT.doorForBuilding(b),actual=rec.doors[0];
      return actual.x===expected.x&&actual.z===expected.z?[]:[{id:b.int.id,side:b.int.entrySide,actual,expected}];
    });
    const streets=B.filter(b=>b.int&&b.int.id&&!b.int.openAir&&!b._entrySideAuthored&&b.sty!=='barrio').flatMap(b=>{
      const box=WSD.boxFromCenter(b.x,b.z,b.w,b.d,0);
      const frontage=WSD.buildingFrontages(box,{bounds:box})[0];
      return frontage&&frontage.frontSide!==b.int.entrySide
        ?[{id:b.int.id,side:b.int.entrySide,street:frontage.frontSide}]:[];
    });
    return doors.concat(streets);
  })()`,ctx)));
  assert.deepEqual(mismatches,[]);
});

test('regional buildings keep pedestrian routes clear of streets and sidewalks',()=>{
  const root=new URL('../',import.meta.url);
  const integration=readFileSync(new URL('districts-integration.test.mjs',import.meta.url),'utf8');
  const setup=integration.slice(integration.indexOf('function createFullWorldContext()'),
    integration.indexOf("test('el sistema procedural"));
  const createWorld=new Function('readFileSync','vm','root',
    `${setup}; return createFullWorldContext;`)(readFileSync,vm,root);
  const {ctx}=createWorld();
  const conflicts=JSON.parse(JSON.stringify(runInContext(`WSD.auditWorld().conflicts
    .filter(c=>['road_invasion','sidewalk_invasion','missing_access_route'].includes(c.type))
    .map(c=>({type:c.type,id:c.id}))`,ctx)));
  assert.deepEqual(conflicts,[]);
});
