import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

function worldDistricts(){
  const district=(id,bounds,connections=[])=>({id,bounds,connections});
  return{
    barrio:district('barrio',{x0:-38,x1:38,z0:-38,z1:38},['ciudad','puerto']),
    ciudad:district('ciudad',{x0:-38,x1:38,z0:-112,z1:-38},['barrio']),
    puerto:district('puerto',{x0:38,x1:104,z0:-38,z1:38},['barrio']),
    playa:district('playa',{x0:38,x1:104,z0:-112,z1:-38},['ciudad','puerto']),
    lomas_oeste:district('lomas_oeste',{x0:-136,x1:-38,z0:-38,z1:38},['barrio']),
    ensanche_sur:district('ensanche_sur',{x0:-38,x1:38,z0:38,z1:124},['barrio']),
    valle_verde:district('valle_verde',{x0:-136,x1:-38,z0:-112,z1:-38},['lomas_oeste']),
    parque_magico:district('parque_magico',{x0:-136,x1:-38,z0:-196,z1:-112},['valle_verde']),
    centro_norte:district('centro_norte',{x0:-38,x1:38,z0:-196,z1:-112},['ciudad']),
    bahia_norte:district('bahia_norte',{x0:38,x1:104,z0:-196,z1:-112},['centro_norte']),
    parque_ind_sur:district('parque_ind_sur',{x0:38,x1:104,z0:38,z1:124},['puerto'])
  };
}

function districtAt(districts,x,z){
  return Object.values(districts).find(({bounds})=>x>=bounds.x0&&x<=bounds.x1
    &&z>=bounds.z0&&z<=bounds.z1)?.id||null;
}

test('Three stays active across the playable perimeter even where district lookup returns null',()=>{
  const districts=worldDistricts();
  const bounds={x0:-136,x1:105.5,z0:-196,z1:124};
  const context={window:{},WSD:{DISTRICTS:districts,ensure(){},
    districtForPoint:(x,z)=>districtAt(districts,x,z)},
    WORLD_EXP:{getPlayableBounds:()=>bounds},S:{t:480},pl:{x:0,z:0},
    inBld:null,upFloor:null,riding:null,NP:[],PD:[],AM:[],VH:[],TR:[]};
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const source=context.window.ISLA_PILOT_SOURCE;
  for(const x of [-136,-100,-38,0,38,104,104.01,105,105.5]){
    for(const z of [-196,-112,-38,0,38,100,124]){
      context.pl={x,z};
      assert.equal(source.frame().canRender3D,true,`x=${x} z=${z}`);
    }
  }
  assert.equal(source.frame().district,null);
  context.pl.x=150;
  assert.equal(source.frame().canRender3D,false);
  context.retPos={x:105,z:-80};
  context.upFloor={id:'room'};
  context.FLOORS={room:context.upFloor};
  context.pl={x:0,z:0};
  assert.equal(source.frame().canRender3D,true);
  context.retPos=null;
  assert.equal(source.frame().canRender3D,false);
});

test('the Three.js pilot reads existing Barrio Sur models and live interior objects',()=>{
  const shop={x:8,z:9,w:6,d:5,h:3,col:'#e07a5f',sty:'barrio',
    int:{id:'shop',wc:'#fef3c7',fl:'tile',st:[
      {k:'counter',x:8,z:8,w:2,d:.8,h:1,c:'#92400e'},
      {k:'door',x:8,z:11,w:1,d:.3,h:2}
    ]}};
  const animals=[{id:'an_sato_barrio',x:2,z:3,inFloor:null}];
  const poops=[{id:'poop_1',x:3,z:4}];
  const groundTexture={canvas:{width:4096,height:4096},x0:-160,z0:-220,
    width:384,height:384,pixelsPerUnit:4096/384,revision:2};
  const models={
    'building:home':{bounds:{x:8,y:4,z:6}},
    'prop:0':{bounds:{x:.9,y:.7,z:.8}},
    'sanitation:street-bin':{bounds:{x:.9,y:1.3,z:.85}},
    'building:magic-entrance':{bounds:{x:8,y:4,z:.9}},
    'landmark:watertower':{bounds:{x:3,y:7,z:3}},
    'landmark:billboard':{bounds:{x:5.6,y:5.3,z:1.2}},
    'landmark:kiosk':{bounds:{x:2.8,y:2.65,z:1.8}},
    'landmark:ship':{bounds:{x:7,y:7.2,z:18}},
    'landmark:yacht':{bounds:{x:4.8,y:3.2,z:11}},
    'furniture:ubox':{bounds:{x:.72,y:1.75,z:.52}},
    'furniture:home-bed':{bounds:{x:2,y:.7,z:1.5}}
  };
  const districts=worldDistricts();
  const context={
    window:{ISLA_MODEL_DATA:{models},ISLA_GROUND_TEXTURE_DATA:groundTexture},B:[shop],
    PR:[{x:4,z:5,t:0},{x:5,z:6,t:15},{x:90,z:5,t:0}],
    LM:[{x:10,z:10,t:'watertower'},{t:'billboard',x:6,z:7,w:5.6,d:1.2},
      {t:'kiosk',x:8,z:8,w:2.8,d:1.8},{t:'ship',x:114,z:-18,w:7,d:18},
      {t:'yacht',x:114,z:-76,w:4.8,d:11}],
    WR:[[1,5,2,3,4,4,.35,1],[1,5,2,90,4,4,.35]],
    UBOX:[{bId:'shop',sty:'barrio',x:11,z:10,cutUntil:0},
      {bId:'far',sty:'barrio',x:88,z:10,cutUntil:0}],
    PALM:[[5,6],[90,6]],PO:[[7,8,.2],[90,8,.2]],
    TL:[{x:4,z:4,ix:0,iz:0,ax:'z'},{x:90,z:4,ix:76,iz:0,ax:'x'}],
    tlPhase:()=> 'r',
    ST:[{k:'bed',x:7,z:6,w:2,d:1.5,h:.7,outdoor:1},
      {k:'missing-bench',x:12,z:12,w:2,d:.8,h:.7,outdoor:1},
      {k:'bed',x:8,z:8,w:2,d:1.5,h:.7,b:shop}],
    WSD:{districtForPoint:(x,z)=>districtAt(districts,x,z),ensure(){},DISTRICTS:districts,
      entities:Object.fromEntries(['barrio','ciudad','puerto','lomas_oeste','ensanche_sur','valle_verde']
        .map((district,index)=>[String(index),{id:String(index),district}])),
      roadNetwork:()=>[],sidewalks:()=>[],boxesOverlap:()=>true,PROTECTED:[]},
    CARIB:{ensure:()=>({trash:{bins:[
      {id:'near-bin',x:2,z:11,fill:56},{id:'full-bin',x:4,z:12,fill:90},
      {id:'outside-bin',x:120,z:12,fill:95}
    ]}})},
    FAMILY_WORLD:{outdoorObjects:()=>[
      {id:'entrance',model:'entrance',x:-88,z:-118,lightColor:'#f43f5e'}
    ]},
    resolveBuildingModelKey:()=> 'home',
    resolveFurnitureModelKey:object=>object.k==='bed'?'home-bed':object.k,
    S:{t:480,phys:{}},tm:20,BIZ_UTIL:{shop:{luz:'legal'},illegal:{luz:'ilegal'}},
    hasPower(id){return id==='shop'||id==='illegal'},homePower(){return false},
    pl:{x:8,z:9},inBld:shop,upFloor:null,riding:null,
    NP:[],PD:[],AM:[],VH:[{t:'moto',x:2,z:3}],TR:[{t:'car',x:4,z:5}],
    ANIMALIA:{getAnimals:()=>animals,getPoops:()=>poops}
  };
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const source=context.window.ISLA_PILOT_SOURCE;
  assert.equal(source.buildingKey(shop),'home');
  assert.equal(source.buildingRotation({int:{entrySide:'north'}}),0);
  assert.equal(source.buildingRotation({int:{entrySide:'east'}}),Math.PI/2);
  assert.equal(source.buildingRotation({ref:{int:{entrySide:'south'}}}),Math.PI);
  assert.equal(source.buildingRotation({sitePlan:{entrySide:'west'},
    ref:{int:{entrySide:'north'}},rotation:90}),0);
  assert.deepEqual(Array.from(source.staticWorld().districtIds).sort(),
    ['bahia_norte','barrio','centro_norte','ciudad','ensanche_sur','lomas_oeste',
      'parque_ind_sur','parque_magico','playa','puerto','valle_verde']);
  assert.deepEqual({...source.staticWorld().bounds},{x0:-136,x1:104,z0:-196,z1:124});
  assert.equal(source.isPilotPoint(0,-80),true);
  assert.equal(source.isPilotPoint(-80,0),true);
  assert.equal(source.isPilotPoint(0,80),true);
  assert.equal(source.isPilotPoint(-80,-150),true);
  assert.equal(source.isPilotPoint(0,-150),true);
  assert.equal(source.isPilotPoint(80,-150),true);
  assert.equal(source.isPilotPoint(80,80),true);
  assert.equal(source.isPilotPoint(-80,-80),true);
  assert.equal(source.isPilotPoint(-100,100),false);
  assert.equal(source.isPilotPoint(150,0),false);
  assert.deepEqual(Array.from(source.buildings(),entity=>entity.district).sort(),
    ['barrio','ciudad','ensanche_sur','lomas_oeste','puerto','valle_verde']);
  const outdoorObjects=source.outdoorObjects();
  assert.deepEqual(Array.from(outdoorObjects,item=>item.key),
    ['prop:0','prop:15','prop:0','landmark:watertower','landmark:billboard','landmark:kiosk',
      'landmark:ship','landmark:yacht',
      'sanitation:street-bin','sanitation:street-bin','building:magic-entrance',
      'furniture:home-bed','furniture:missing-bench','furniture:ubox','furniture:ubox']);
  assert.deepEqual(Array.from(outdoorObjects.filter(item=>item.id.startsWith('trash-bin:')),
    item=>[item.id,item.fillTier,item.color]),
  [['trash-bin:near-bin',1,'#166534'],['trash-bin:full-bin',2,'#78350f']]);
  assert.equal(outdoorObjects.find(item=>item.id==='family:entrance').lightColor,'#f43f5e');
  assert.equal(outdoorObjects.find(item=>item.key==='furniture:missing-bench').missingModel,true);
  assert.equal(source.groundTexture(),groundTexture);
  context.UBOX.push(
    {bId:'illegal',sty:'barrio',x:12,z:10,cutUntil:0},
    {bId:'shop',sty:'barrio',x:13,z:10,cutUntil:30},
    {bId:'far',sty:'barrio',x:14,z:10,cutUntil:0}
  );
  assert.deepEqual(Array.from(source.outdoorObjects())
    .filter(item=>item.key==='furniture:ubox').map(item=>item.indicator),
  ['green','off','yellow','red','off']);
  const world=source.staticWorld();
  assert.deepEqual(Array.from(world.palms,q=>q[0]),[5,90]);
  // Short spans collapse onto a shared support without dangling cables.
  assert.deepEqual(Array.from(world.poles,q=>[q[0],q[1]]),[[1,2],[90,4],[7,8]]);
  assert.equal(world.wires.length,1);
  assert.deepEqual(Array.from(world.wires[0].slice(0,6)),[1,5,2,90,4,4]);
  assert.equal(world.wires[0][6],.35);
  assert.deepEqual(Array.from(world.trafficLights,t=>t.x),[4,90]);
  assert.equal(source.trafficPhase(world.trafficLights[0]),'r');
  assert.equal(source.frame().roomId,'shop');
  assert.equal(source.frame().insideRoom,true);
  assert.equal(source.frame().upperFloor,false);
  assert.equal(source.frame().activeBuildingId,'shop');
  assert.equal(source.frame().interiorBuilding,shop);
  assert.equal(source.frame().insideBuildingFootprint,true);
  context.pl.z=12.4;
  const doorwayFrame=source.frame();
  assert.equal(doorwayFrame.insideRoom,true);
  assert.equal(doorwayFrame.insideBuildingFootprint,false);
  assert.equal(doorwayFrame.interiorBuilding,shop);
  context.pl.z=9;
  context.riding={t:'car'};
  context.ang=Math.PI/2;
  const drivingFrame=source.frame();
  assert.equal(drivingFrame.vehicleHeading,Math.PI/2);
  assert.equal(drivingFrame.ridingVehicle,context.riding);
  assert.ok(drivingFrame.vehicles.includes(context.riding));
  assert.equal(context.riding.x,context.pl.x);
  assert.equal(context.riding.z,context.pl.z);
  assert.equal(context.riding.ax,'x');
  assert.equal(context.riding.dir,1);
  context.riding=null;
  assert.equal(source.frame().vehicleHeading,null);
  assert.equal(source.frame().animals[0],animals[0]);
  assert.equal(source.frame().poops[0],poops[0]);
  const vehicles=source.frame().vehicles;
  assert.equal(vehicles.length,2);
  assert.equal(vehicles[0],context.VH[0]);
  assert.equal(vehicles[1],context.TR[0]);
  const floor=source.interiorFloor('shop');
  assert.equal(floor.cx,8);
  assert.equal(floor.cz,9);
  assert.deepEqual(Array.from(floor.objects,item=>item.k),['counter','door']);
  delete context.BIZ_HOURS;
  const unscheduled={x:13,z:-102,w:8.5,d:5.5,int:{id:'armeria',fl:'marble',st:[
    {k:'counter',x:13,z:-103.4,w:3.8,d:.9,h:1.05}
  ]}};
  assert.equal(source.buildingIsOpen(unscheduled),true,
    'edificios sin horario deben seguir usando el estado real de apertura');
  context.BIZ_HOURS={shop:[6,22]};
  assert.equal(source.buildingIsOpen(shop),true);
  assert.equal(source.nearbyOpenInterior({x:8,z:13},5)?.roomId,'shop');
  assert.equal(source.nearbyOpenInterior({x:8,z:16}),null);
  assert.equal(source.nearbyOpenInterior({x:30,z:30},5),null);
  context.S.t=23*60;
  assert.equal(source.buildingIsOpen(shop),false);
  assert.equal(source.nearbyOpenInterior({x:8,z:13},5),null);
  context.S.t=8*60;
  context.bldClosed=()=>true;
  assert.equal(source.nearbyOpenInterior({x:8,z:13},5),null);
});

test('pilot terrain bounds include the protected Caribbean water beyond the districts',()=>{
  const district={id:'barrio',bounds:{x0:-38,x1:38,z0:-38,z1:38}};
  const context={
    window:{},B:[],WR:[],PO:[],PALM:[],TL:[],UBOX:[],
    WSD:{DISTRICTS:{barrio:district},
      PROTECTED:[{id:'prot_mar_caribe',district:'barrio',x0:103.5,x1:148,z0:-148,z1:76}],
      ensure(){},districtForPoint:()=> 'barrio',roadNetwork:()=>[],sidewalks:()=>[],
      boxesOverlap:()=>true}
  };
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const world=context.window.ISLA_PILOT_SOURCE.staticWorld();
  assert.deepEqual({...world.bounds},{x0:-38,x1:148,z0:-148,z1:76});
  assert.deepEqual(Array.from(world.waterAreas,area=>({...area})),
    [{x0:103.5,x1:148,z0:-148,z1:76}]);
});

test('outdoor model registry covers the Barrio Sur landmark shapes',()=>{
  const context={window:{ISLA_MODEL_DATA:{models:{}}}};
  vm.runInNewContext(readFileSync(new URL('../js/36-outdoor-models.js',import.meta.url),'utf8'),context);
  const models=context.window.ISLA_MODEL_DATA.models;
  for(const key of ['prop:15','landmark:billboard','landmark:kiosk']){
    assert.ok(models[key],`missing ${key}`);
    assert.ok(models[key].parts.length>0,`${key} has no model parts`);
  }
  assert.equal(models['landmark:billboard'].pilotOnly,true);
  assert.equal(models['landmark:kiosk'].pilotOnly,true);
});

test('the pilot keeps authored Barrio Sur floors in Three and uses the entry district',()=>{
  const upstairs={id:'taller_back',w:15,d:9,h:3.3,wc:'#cbd5e1',
    zones:[{x:-7.5,z:-4.5,w:15,d:9,c:'#ddd'}],walls:[],st:[
      {k:'shelf',x:1,z:1,w:1,d:.5,h:1.8},
      {k:'stairs',x:0,z:3,w:1,d:1,h:2}
    ],npcs:[{n:'Chino',x:2,z:-1,k:24}]};
  const districts=worldDistricts();
  const context={window:{},WSD:{DISTRICTS:districts,ensure(){},
    districtForPoint:(x,z)=>districtAt(districts,x,z)},
    FLOORS:{taller_back:upstairs},B:[],HOME:{floorObjects:()=>[]},
    S:{t:480,phys:{}},pl:{x:0,z:0},retPos:{x:9,z:-8},upFloor:upstairs,
    inBld:null,riding:null,NP:[],PD:[],AM:[],VH:[],TR:[]};
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const source=context.window.ISLA_PILOT_SOURCE;
  const visiting={id:'guest',floorId:'taller_back',x:1,z:1};
  context.MP_LOCAL={getRemotes:()=>({visiting,outside:{floorId:null,x:1,z:1}})};
  assert.equal(source.frame().peers.length,1);
  assert.equal(source.frame().peers[0],visiting);
  assert.equal(source.frame().roomId,'taller_back');
  assert.equal(source.frame().insideRoom,true);
  assert.equal(source.frame().upperFloor,true);
  assert.equal(source.frame().activeBuildingId,'');
  assert.equal(source.frame().interiorBuilding,null);
  assert.equal(source.frame().npcs[0],upstairs.npcs[0]);
  assert.deepEqual(Array.from(source.interiorFloor('taller_back').objects,o=>o.k),['shelf','stairs']);
  context.retPos={x:75,z:-8};
  assert.equal(source.frame().district,'puerto');
  assert.equal(source.frame().insideRoom,true);
  context.retPos={x:150,z:0};
  assert.equal(source.frame().district,null);
  assert.equal(source.frame().insideRoom,false);
  context.retPos=null;
  assert.equal(source.frame().roomId,'');
});

test('exploration destinations follow real Barrio Sur building entrances',()=>{
  const buildings=[
    {n:'Taller de Chino',x:13,z:-10,w:10,d:6,int:{id:'taller',entrySide:'west'}},
    {n:'Casa de cuartos',x:-13,z:11,w:9,d:6,int:{id:'cuarto'}},
    {n:'Colmado lejano',x:80,z:10,w:6,d:5,int:{id:'rosa'}},
    {n:'Café del Centro',x:10,z:-60,w:6,d:5,int:{id:'cafe_centro'}}
  ];
  const districts=worldDistricts();
  const context={window:{},B:buildings,WSD:{DISTRICTS:districts,ensure(){},
    districtForPoint:(x,z)=>districtAt(districts,x,z)}};
  vm.runInNewContext(readFileSync(new URL('../js/59-pilot-3d-source.js',import.meta.url),'utf8'),context);
  const places=context.window.ISLA_PILOT_SOURCE.explorationPlaces();
  assert.deepEqual(Array.from(places,p=>p.id),['cuarto','rosa','taller','cafe_centro']);
  assert.equal(places.find(place=>place.id==='cuarto').z,11+3+1.1);
  assert.equal(places.find(place=>place.id==='taller').x,13-5-1.1);
  assert.equal(places.find(place=>place.id==='cafe_centro').z,-60+2.5+1.1);
  assert.equal(buildings[0].x,13);
});
