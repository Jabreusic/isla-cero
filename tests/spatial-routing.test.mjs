import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source=fs.readFileSync(new URL('../js/27-spatial-director.js',import.meta.url),'utf8')
  .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');

function setup(){
  const nodes={
    a:{id:'a',x:0,z:0},b:{id:'b',x:1,z:0},c:{id:'c',x:1,z:1},d:{id:'d',x:2,z:0}
  };
  const edges={
    ab:{a:'a',b:'b',properties:{roadId:'road-ab'}},
    bd:{a:'b',b:'d',properties:{roadId:'road-bd'}},
    ac:{a:'a',b:'c',properties:{roadId:'road-ac'}},
    cd:{a:'c',b:'d',properties:{roadId:'road-cd'}}
  };
  const S={d:1,spatial:{
    topology:{nodes:{},edges:{},crosswalks:{},parking:{},entrances:{},_roadSignature:''},
    networks:{pedestrian:{nodes,edges},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},
      emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},
    infrastructure:{},roadClosures:{},mutations:{version:0,history:[]},roadMutations:[]
  }};
  const context=vm.createContext({S,console});
  vm.runInContext(source+'\nglobalThis.WSD=WSD;',context);
  const WSD=context.WSD;
  WSD._inited=true;
  S.spatial.topology={nodes:{},edges:{},crosswalks:{},parking:{},entrances:{},_roadSignature:''};
  S.spatial.networks={pedestrian:{nodes,edges},vehicle:{nodes:{},edges:{}},
    publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}};
  WSD.topology=S.spatial.topology;
  WSD.networks=S.spatial.networks;
  const methods={
    roadNetwork:WSD.roadNetwork.bind(WSD),
    sidewalks:WSD.sidewalks.bind(WSD),
    rebuildNetworks:WSD.rebuildNetworks.bind(WSD),
    rebuildInfrastructure:WSD.rebuildInfrastructure.bind(WSD)
  };
  WSD.roadNetwork=()=>[];
  WSD.sidewalks=()=>[];
  WSD.rebuildNetworks=()=>{throw new Error('unchanged topology rebuilt its navigation networks')};
  WSD.rebuildInfrastructure=()=>{throw new Error('route request rebuilt infrastructure')};
  WSD._networksRoadSignature='';
  return{WSD,S,methods};
}

test('route searches advance in bounded steps and cache by graph nodes',()=>{
  const {WSD}=setup();
  const request=WSD.beginRouteSearch({x:0,z:0},{x:2,z:0},'pedestrian');
  assert.equal(request.done,false);
  let result=WSD.advanceRouteSearch(request.search,1);
  assert.equal(result.done,false);
  assert.equal(result.expanded,1);
  let steps=1;
  while(!result.done&&steps<10){
    result=WSD.advanceRouteSearch(request.search,1);
    steps++;
  }
  assert.equal(result.done,true);
  assert.equal(result.route.ok,true);
  assert.equal(result.route.path[0].id,'a');
  assert.equal(result.route.path.at(-1).id,'d');
  assert.ok(result.route.roadIds.includes('road-bd'));
  const cached=WSD.beginRouteSearch({x:.1,z:0},{x:1.9,z:0},'pedestrian');
  assert.equal(cached.done,true);
  assert.equal(cached.route.path.length,result.route.path.length);
});

test('closing a road invalidates only cached routes that depend on it',()=>{
  const {WSD,S}=setup();
  const first=WSD.findRoute({x:0,z:0},{x:2,z:0},'pedestrian');
  assert.ok(first.roadIds.includes('road-bd'));
  S.spatial.roadClosures['road-bd']={until:null};
  WSD.invalidateRouteCache({type:'road_closure',roadId:'road-bd',closed:true});
  const alternate=WSD.findRoute({x:0,z:0},{x:2,z:0},'pedestrian');
  assert.equal(alternate.ok,true);
  assert.ok(alternate.roadIds.includes('road-cd'));
  assert.ok(!alternate.roadIds.includes('road-bd'));
});

test('road junctions and sidewalks connect to navigable graph segments',()=>{
  const {WSD,methods}=setup();
  WSD.roadNetwork=methods.roadNetwork;
  WSD.sidewalks=methods.sidewalks;
  WSD.rebuildNetworks=methods.rebuildNetworks;
  WSD.rebuildInfrastructure=()=>{};
  WSD.ROADS=[
    {id:'vertical',type:'avenida',x0:-1,x1:1,z0:-10,z1:10,sidewalkWidth:2},
    {id:'horizontal',type:'avenida',x0:-10,x1:10,z0:-1,z1:1,sidewalkWidth:2}
  ];
  WSD.parcels={};
  WSD.rebuildTopology(true);
  const route=WSD.findRoute({x:0,z:-10},{x:10,z:0},'vehicle');
  assert.equal(route.ok,true);
  assert.ok(route.path.some(node=>node.kind==='intersection'));
  const pedestrianEdges=Object.values(WSD.networks.pedestrian.edges);
  assert.ok(pedestrianEdges.some(edge=>edge.kind==='pedestrian'&&edge.properties.sidewalkId));
  assert.ok(pedestrianEdges.some(edge=>edge.kind==='pedestrian'&&edge.properties.roadId==='vertical'
    &&WSD.networks.pedestrian.nodes[edge.a].kind==='sidewalk_node'
    &&['road_endpoint','intersection'].includes(WSD.networks.pedestrian.nodes[edge.b].kind)));
});
