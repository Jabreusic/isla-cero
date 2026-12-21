import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const ALL_DISTRICTS = [
  'barrio', 'ciudad', 'puerto', 'playa',
  'lomas_oeste', 'valle_verde', 'centro_norte',
  'bahia_norte', 'ensanche_sur', 'parque_ind_sur'
];

function createFullWorldContext(saved=null) {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1].split('?')[0]);
  const noop = () => {};
  const make2dCtx = () => ({
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: noop, fillRect: noop, strokeRect: noop, clearRect: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop, ellipse: noop,
    quadraticCurveTo: noop, bezierCurveTo: noop, fill: noop, stroke: noop, save: noop, restore: noop,
    translate: noop, scale: noop, rotate: noop, fillText: noop, strokeText: noop,
    measureText: () => ({ width: 50 }), createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }), createPattern: () => ({}),
    drawImage: noop, clip: noop, setLineDash: noop, roundRect: noop
  });
  const makeEl = () => ({
    getContext: make2dCtx,
    style: {}, classList: { add: noop, remove: noop, toggle: noop },
    addEventListener: noop, setAttribute: noop, getAttribute: () => null, removeAttribute: noop, append: noop, appendChild: noop, remove: noop, focus: noop, blur: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    querySelectorAll: () => [], querySelector: () => null,
    width: 1280, height: 720, hidden: false, innerHTML: '', textContent: ''
  });
  const ctxObj = {
    console: { log: noop, info: noop, warn: noop, error: noop },
    Math, Date, JSON, Object, Array, Number, String, Boolean, Set, Map, WeakMap, RegExp, Error,
    parseInt, parseFloat, isNaN, isFinite, URLSearchParams, performance: { now: () => 0 },
    setTimeout: () => 0, clearTimeout: noop, setInterval: () => 0, clearInterval: noop, requestAnimationFrame: () => 0,
    localStorage: { getItem: key => key==='islacero2'?saved:null, setItem: noop, removeItem: noop },
    innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
    addEventListener: noop, removeEventListener: noop,
    location: { search: '', href: '' },
    navigator: { getGamepads: () => [], userAgent: '' },
    matchMedia: () => ({ matches: false }),
    document: {
      getElementById: makeEl, createElement: makeEl,
      body: { classList: { add: noop, remove: noop, toggle: noop }, appendChild: noop },
      addEventListener: noop, querySelectorAll: () => [], querySelector: () => null
    }
  };
  ctxObj.window = ctxObj;
  ctxObj.globalThis = ctxObj;
  const ctx = vm.createContext(ctxObj);
  for (const s of scripts) {
    vm.runInContext(readFileSync(new URL(s, root), 'utf8'), ctx, { filename: s });
  }
  return { ctx, html, scripts };
}

test('Cero Eats exige recogida y cliente presente, con un solo cobro',()=>{
  const {ctx}=createFullWorldContext();
  ctx.check=assert.ok;
  vm.runInContext(`(()=>{
    S.t=600;S.e=100;S.phone.data=0;S.phone.bat=0;
    phoneOnWifi=()=>false;
    const run=()=>PHYS.workAsCourier('independiente');
    check(!run().ok);
    S.phone.bat=90;check(!run().ok);
    S.phone.data=10;
    const initial=S.m,time=S.t;
    check(run().ok);
    const job=S.phys.deliveryJob,order=job.order;
    check(S.phone.missionRoute.id===order.id);
    pl.x=order.entry[0]+10;pl.z=order.entry[1];
    check(!run().ok&&!PHYS.workAsCourier('paquetes').ok);
    [pl.x,pl.z]=order.entry;
    check(run().ok&&order.picked&&!run().ok);
    check(S.m===initial&&S.t===time&&job.completed===0&&S.e===95);
    const p=PHYS.courierGps(order),balance=p.npc.L.m;
    pl.x=p.x;pl.z=p.z;
    S.phone.bat=0;check(!run().ok);S.phone.bat=80;
    const payment=run();
    check(payment.ok&&!job.order&&!S.phone.missionRoute);
    run();
    check(job.completed===1&&job.rep===12&&job.earnings===payment.total);
    check(S.m===initial+payment.total&&p.npc.L.m===balance-payment.total);
  })()`,ctx);
});

test('paquetería respeta la cancelación y deposita una sola vez',()=>{
  const {ctx}=createFullWorldContext();
  ctx.check=assert.ok;
  vm.runInContext(`(()=>{
    S.t=600;S.e=100;S.phone.data=10;S.phone.bat=90;
    bankAccounts=()=>({cero:true,coop:false});
    S.banks.cero=100;
    const run=()=>PHYS.workAsCourier('paquetes');
    check(run().ok);
    const job=S.phys.deliveryJob;
    PHYS.clearCourier(job);
    check(!job.order&&!S.phone.missionRoute&&S.banks.cero===100);
    check(run().ok&&job.order.shop==='cerologistica');
    [pl.x,pl.z]=job.order.entry;
    check(run().ok);
    const p=PHYS.courierGps(job.order);
    pl.x=p.x;pl.z=p.z;
    const payment=run();
    run();
    check(payment.ok&&S.banks.cero===100+payment.total&&job.completed===1);
  })()`,ctx);
});

test('turnos, cuadrillas y obras públicas avanzan sin cobrar jornadas improductivas',()=>{
  const {ctx}=createFullWorldContext();
  ctx.check=assert.ok;
  vm.runInContext(`(()=>{
    WSD.ensure();
    const lots=S.city.lots,own=lots.LOT_02;
    own.playerOwned=1;
    S.m=500;S.e=100;S.t=420;
    URBAN.startBuild(own.id,'Ferretería',120);
    const work=URBAN.lotMenuOpts(own.id)[1][1];
    work();work();
    check(own.phase===2&&LOT_BLDS.LOT_02.workPhase===2);
    own.crew=2;own.mats=0;
    const budget=own.funds,cash=S.m;
    S.d++;URBAN.dailyTick();
    check(own.st==='halted'&&own.funds===budget&&cash===S.m);
    URBAN.supplyMaterials(own.id);
    S.d++;URBAN.dailyTick();
    check(own.phase===3);
    for(let day=0;day<7;day++){S.d++;URBAN.dailyTick()}
    check(lots.LOT_09.st==='apartments'&&lots.LOT_14.st==='business');
  })()`,ctx);
});

test('las obras abren puertas transitables y mantienen los servicios al cargar',()=>{
  const {ctx}=createFullWorldContext();
  ctx.check=assert.ok;
  const saved=vm.runInContext(`(()=>{
    WSD.ensure();
    for(const b of Object.values(LOT_BLDS)){
      const lot=S.city.lots[b._lot];
      if(lot.st==='house_poor')continue;
      URBAN.startBuild(lot.id,lot.id==='LOT_09'?'Apartamentos Populares':'Colmado',200);
      lot.mats=7;
      for(let phase=1;phase<8;phase++){
        check(b.workPhase===phase&&WSD.entities[b.wsdId].h===b.h);
        URBAN.advanceBuild(lot.id);
      }
      check(!b.workPhase&&b.int.id===lot.id&&!CO.includes(b._collisionRect));
    }
    return serializeGameState(S);
  })()`,ctx);
  for(const world of [ctx,createFullWorldContext(saved).ctx]){
    const issues=vm.runInContext(`(()=>{
      const t=WSD.rebuildTopology(true),issues=[];
      for(const b of Object.values(LOT_BLDS)){
        if(S.city.lots[b._lot].st==='house_poor')continue;
        const entry=t.entrances['entr_'+b.wsdId];
        if(!entry?.accessible||!b.int?.st[0]?.o){issues.push(b._lot);continue}
        const [x,z]=navPoints(b).entry,q={x,z};col(q,.5,true);
        if(Math.hypot(x-q.x,z-q.z)>.01)issues.push(b._lot+' bloqueado');
      }
      S.m=100;S.h=40;
      LOT_BLDS.LOT_02.int.st[0].o()[1][1]();
      if(S.m!==90||S.h!==70)issues.push('servicio');
      return issues;
    })()`,world);
    assert.deepEqual([...issues],[]);
  }
});

test('el sistema procedural fue retirado limpiamente de index.html', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  assert.equal(html.includes('52-procedural-world.js'), false);
});

test('las aceras conectan con las puertas y permiten cruzar el umbral sin colisión',()=>{
  const {ctx}=createFullWorldContext();
  const issues=vm.runInContext(`(()=>{
    const topology=WSD.rebuildTopology(),net=WSD.networks.pedestrian;
    const saved=JSON.parse(serializeGameState(S)).spatial;
    if(saved.networks||saved.topology.nodes||!saved.topology.parking||!saved.addresses)
      throw Error('Guardado espacial incoherente');
    const entries=Object.values(topology.entrances),issues=[];
    const expected=Object.values(WSD.entities).filter(e=>e.ref.int&&!e.ref.int.openAir);
    if(!expected.length||entries.length!==expected.length)issues.push('entradas incompletas');
    const streets=[...WSD.roadNetwork(),...WSD.sidewalks()];
    for(const p of Object.values(WSD.parcels)){
      if(!p.restricted&&streets.some(s=>WSD.boxesOverlap(p.bounds,s,0)))issues.push(p.id);
    }
    for(const edge of Object.values(net.edges))if(edge.kind!=='pedestrian')issues.push(edge.id);
    const origin=net.nodes[entries.find(e=>e.accessible).nodeId];
    for(const entry of entries){
      const door=net.nodes[entry.nodeId],id=entry.buildingId;
      if(!entry.accessible||!door||!WSD.findRoute(origin,door).ok){issues.push(id+' sin ruta');continue}
      const inside=Object.values(WSD.networks.interior.edges).find(edge=>edge.a===door.id);
      if(!inside||!entry.parcelId){issues.push(id+' sin interior o parcela');continue}
      const path=[...entry.path].reverse();
      path.push(topology.nodes[inside.b]);
      // Use the outdoor player radius and static collisions, excluding moving vehicles.
      segments:for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*4);
        for(let k=0;k<=steps&&steps;k++){
          const x=a.x+(b.x-a.x)*k/steps,z=a.z+(b.z-a.z)*k/steps,q={x,z};
          col(q,.5,true);
          if(Math.hypot(q.x-x,q.z-z)>.01){issues.push([id,x,z]);break segments}
        }
      }
    }
    return issues;
  })()`,ctx);
  assert.deepEqual(Array.from(issues),[]);
});

test('el dibujo 2D del jugador distingue ocho orientaciones en reposo, marcha y carrera',()=>{
  const {ctx}=createFullWorldContext();
  const counts=vm.runInContext(`(()=>{
    let calls=[];
    const canvas=new Proxy({},{
      get:(obj,key)=>obj[key]??((...args)=>{
        if(args.some(a=>typeof a==='number'&&!Number.isFinite(a)))throw Error(key);
        if(['rotate','translate','arc','scale'].includes(key))calls.push([key,...args]);
      })
    });
    return ['idle','walk','run'].map(act=>{
      const poses=new Set();
      for(const fm of ['f','df','s','db','b']){
        for(const fx of ['b','f'].includes(fm)?[1]:[1,-1]){
          calls=[];
          window.ISLA_CHARACTER_DRAW.drawSprite(canvas,plColor(),64,145,43,9,
            act==='idle'?0:1,fx,0,false,act,fm==='db'||fm==='b',fm,false);
          poses.add(JSON.stringify(calls));
        }
      }
      return poses.size;
    });
  })()`,ctx);
  assert.deepEqual(Array.from(counts),[8,8,8]);
});

test('Vega rodea el mostrador y el catálogo registra una sola venta con licencia',()=>{
  const {ctx}=createFullWorldContext();
  vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js',root),'utf8'),ctx);
  const check=vm.runInContext(`(()=>{
    const b=B.find(b=>b.int?.id==='armeria'),v=findNpc('Inspector Vega');
    const desk=b.int.st.find(s=>s.seller===v.n);
    cur=null;inBld=b;pl.x=b.x;pl.z=b.z;
    S.t=600;S.m=1200;S.idDoc=1;
    v.x=b.x-3;v.z=b.z;
    for(let i=0;i<160;i++){
      tm+=.04;navStep(v,v.hx,v.hz,1.55,.04);
      if(Math.abs(v.x-desk.x)<desk.w/2&&Math.abs(v.z-desk.z)<desk.d/2)throw Error('cruzó el mostrador');
    }
    const option=contextualWorldTargets().find(t=>t.target===desk);
    const visible=window.ISLA_PILOT_SOURCE.frame().npcs.includes(v);
    const cs=COMBAT.ensure(),stock=cs.armory.stock.p_isla9;
    const denied=!COMBAT.buyFromArmory('p_isla9').ok&&S.m===1200;
    cs.license.status='approved';cs.license.expiresDay=S.d+1;
    option.actions.primary.run();
    cur.o().find(([text])=>text.includes('Isla-9'))[1]();
    const sale=COMBAT.playerWeapons().find(w=>w.model==='p_isla9');
    S.t=1080;
    return [Math.hypot(v.x-v.hx,v.z-v.hz)<.3,visible,
      option.actions.primary.label==='Catálogo',option.actions.secondary.label==='Hablar',
      denied,sale.serial===cs.armory.salesLog[0].serial&&!cur.o().some(([text])=>text.includes('Isla-9')),
      S.m===260&&cs.armory.stock.p_isla9===stock-1,
      !schedAM(v,18,AM.indexOf(v)).vis&&bldClosed(b)&&!COMBAT.isArmoryOpen()];
  })()`,ctx);
  assert.deepEqual(Array.from(check),Array(8).fill(true));
});

test('el recolector sale del lado del zafacón, regresa y libera el vehículo',()=>{
  const {ctx}=createFullWorldContext();
  const result=vm.runInContext(`(()=>{
    const truck=TR.find(t=>t.garbage),n=findNpc(truck.collectorNpc);
    const garbage=CARIB.ensure().trash,bin=garbage.bins[0];
    const axis=truck.ax==='z'?'x':'z';
    bin.x=truck.x;bin.z=truck.z;bin[axis]-=3;bin.fill=60;
    const start=NPC_SERVICES.startGarbageCollection(truck,bin);
    const outside=n[axis]<vehicleFootprint(truck)[axis+'0']&&n.vis===1;
    NPC_SERVICES.setPosition(n,bin.x,bin.z);
    arrive(n,n.L.gl,.1);NPC_SERVICES.tickGarbage(2);
    const returning=n.L.gl.act==='service_garbage_return'&&truck.hold>0;
    NPC_SERVICES.setPosition(n,n.L.gl.x,n.L.gl.z);
    arrive(n,n.L.gl,.1);NPC_SERVICES.tickGarbage(1);
    const boarded=!n.vis&&!truck.garbageState&&!truck.hold&&truck.ridingCollector===n.n;
    bin.fill=60;NPC_SERVICES.startGarbageCollection(truck,bin);
    NPC_SERVICES.tickGarbage(33);
    return [start,outside,returning,boarded,bin.fill===60&&!truck.hold&&!truck.garbageState];
  })()`,ctx);
  assert.deepEqual(Array.from(result),Array(5).fill(true));
});

test('el piloto integra la armería, los puestos, la costa y la vivienda regional',()=>{
  const {ctx}=createFullWorldContext();
  vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js',root),'utf8'),ctx);
  const result=vm.runInContext(`(()=>{
    const src=window.ISLA_PILOT_SOURCE,world=src.staticWorld();
    for(const [i,[x,z]] of world.poles.entries()){
      if(ALY.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))throw Error('poste en callejón');
      if(world.poles.slice(i+1).some(([a,b])=>Math.hypot(x-a,z-b)<6))throw Error('postes agrupados');
    }
    const shop=B.find(b=>b.int?.id==='armeria');
    inBld=shop;pl.x=shop.x;pl.z=shop.z;
    const frame=src.frame(),room=src.interiorFloor(frame.roomId);
    const homes=Object.values(HOME_PROPERTIES_DEF).filter(d=>d.groundHome);
    const home=homes.find(d=>d.id==='exp_fill_2');
    S.m=home.rentWeek+home.price;
    HOME.regionalHomeOptions(home.id)[0][1]();
    const leased=HOME.canEnter(home.id).role==='tenant'&&S.m===home.price;
    S.d+=7;
    const expired=!HOME.canEnter(home.id).ok;
    HOME.buyProperty(home.id,'cash');
    const bought=HOME.canEnter(home.id).role==='owner'&&S.m===0;
    const buildings=B.filter(b=>b.int?.apartments);
    const occupied=buildings.filter(b=>AM.some(n=>n.homeId===b.int.id));
    const objects=src.outdoorObjects(),water=world.waterAreas[0];
    return {
      shop:frame.insideBuildingFootprint&&frame.activeBuildingId==='armeria'&&room.cx===shop.x&&room.cz===shop.z,
      stalls:objects.filter(o=>o.key.startsWith('food:')).length,
      poles:world.poles.filter(([x,z])=>WSD.roadAt(x,z)).length,
      beach:world.palms.every(([x])=>x<water.x0)&&objects.every(o=>!o.key.startsWith('prop:')||o.x<water.x0),
      leased,expired,bought,occupied:occupied.length,homes:homes.length,
      west:WSD.findRoute({x:-116,z:104},{x:76,z:-132},'vehicle').ok
    };
  })()`,ctx);
  assert.equal(result.stalls,9);
  assert.equal(result.poles,0);
  assert.ok(result.occupied>=7&&result.homes>=20);
  for(const key of ['shop','beach','leased','expired','bought','west'])assert.equal(result[key],true,key);
});

test('ningún edificio inicial ocupa una calzada regional o urbana', () => {
  const { ctx } = createFullWorldContext();
  const conflicts = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    const roads = WSD.roadNetwork();
    return B.flatMap(building => {
      const box = {x0:building.x-building.w/2,x1:building.x+building.w/2,z0:building.z-building.d/2,z1:building.z+building.d/2};
      return roads.filter(road =>
        Math.min(box.x1,road.x1)-Math.max(box.x0,road.x0)>0.01 &&
        Math.min(box.z1,road.z1)-Math.max(box.z0,road.z0)>0.01
      ).map(road => ({building:building.n,road:road.name}));
    });
  })()`, ctx);
  assert.equal(conflicts.length, 0, JSON.stringify(conflicts));
});

test('el crecimiento urbano genera edificios fuera de las calzadas', () => {
  const { ctx } = createFullWorldContext();
  const result = vm.runInContext(`(() => {
    WORLD_EXP.ensure();
    const before = B.length;
    const growth = WORLD_EXP.urbanGrowthTick();
    const roads = WSD.roadNetwork();
    const conflicts = B.slice(before).flatMap(building => {
      const box = {x0:building.x-building.w/2,x1:building.x+building.w/2,z0:building.z-building.d/2,z1:building.z+building.d/2};
      return roads.filter(road =>
        Math.min(box.x1,road.x1)-Math.max(box.x0,road.x0)>0.01 &&
        Math.min(box.z1,road.z1)-Math.max(box.z0,road.z0)>0.01
      ).map(road => ({building:building.n,road:road.name}));
    });
    return {growth,conflicts};
  })()`, ctx);
  assert.ok(result.growth.built > 0, JSON.stringify(result.growth));
  assert.equal(result.conflicts.length, 0, JSON.stringify(result.conflicts));
});

test('los puestos callejeros usan dos modelos propios y estructuras independientes', () => {
  const { ctx } = createFullWorldContext();
  const report = vm.runInContext(`(() => {
    NPC_STREET_FOOD.ensure();
    return NPC_STREET_FOOD_STALLS.map(stall => {
      const matches=B.filter(building=>building.streetFoodId===stall.id);
      const building=matches[0];
      const key=building&&resolveBuildingModelKey(building);
      return {id:stall.id,variant:stall.variant,count:matches.length,
        model:key,hasModel:!!window.ISLA_MODEL_DATA.models['building:'+key],
        openAir:!!(building&&building.openAir),hasWalls:!!(building&&building._wallCollisionRects&&building._wallCollisionRects.length),
        ownCounter:!!(building&&stall.counter&&stall.counter.b===building)};
    });
  })()`, ctx);
  assert.equal(report.length, 9);
  assert.deepEqual([...new Set(report.map(item=>item.variant))].sort(), ['cart','grill']);
  for(const item of report){
    assert.equal(item.count,1,item.id);
    assert.equal(item.model,`street-food-${item.variant}`,item.id);
    assert.equal(item.hasModel,true,item.id);
    assert.equal(item.openAir,true,item.id);
    assert.equal(item.hasWalls,false,item.id);
    assert.equal(item.ownCounter,true,item.id);
  }
});

test('los 10 distritos artesanales tienen edificios entrables con paredes opacas, NPCs, paradas y lotes dinámicos', () => {
  const { ctx } = createFullWorldContext();
  const report = vm.runInContext(`
    const res = {};
    const allNpcs = (typeof NP !== 'undefined' ? NP : []).concat(typeof AM !== 'undefined' ? AM : []);
    URBAN.ensure();
    for (const d of ${JSON.stringify(ALL_DISTRICTS)}) {
      const blds = B.filter(b => (b.expDistrict || distAt(b.x, b.z)) === d);
      const enterable = blds.filter(b => b.int);
      const opaque = enterable.filter(b => typeof b.int.wc === 'string' && /^#[0-9a-f]{3,8}$/i.test(b.int.wc));
      const npcs = allNpcs.filter(n => (n.expDistrict || distAt(n.px !== undefined ? n.px : n.x, n.pz !== undefined ? n.pz : n.z)) === d);
      const hasStop = TRANSIT_STOPS.some(s => s.id === d);
      const hasDistVal = Number.isFinite(S.city.distVal[d]);
      const hasPool = Array.isArray(LOT_BIZ_POOL[d]) && LOT_BIZ_POOL[d].length > 0;
      res[d] = { total: blds.length, enterable: enterable.length, opaque: opaque.length, npcs: npcs.length, hasStop, hasDistVal, hasPool };
    }
    res;
  `, ctx);

  for (const d of ALL_DISTRICTS) {
    const r = report[d];
    assert.ok(r.enterable >= 6, `${d} debe tener >= 6 edificios entrables (tiene ${r.enterable})`);
    assert.equal(r.opaque, r.enterable, `${d}: todos los edificios entrables deben tener color de pared opaco`);
    assert.ok(r.npcs >= 10, `${d} debe tener >= 10 NPCs activos (tiene ${r.npcs})`);
    assert.equal(r.hasStop, true, `${d} debe tener parada de transporte público`);
    assert.equal(r.hasDistVal, true, `${d} debe tener valor inmobiliario en CITY_ALIVE`);
    assert.equal(r.hasPool, true, `${d} debe tener pool comercial en CITY_ALIVE`);
  }

  const interiorAudit = vm.runInContext(`
    const audits = INTERIOR.auditAllBuildings();
    const failed = audits.filter(a => !a.ok);
    let withoutMounted = 0;
    for (const b of B) {
      if (!b || !b.int || !Array.isArray(b.int.st)) continue;
      for (const st of b.int.st) {
        if (['counter', 'mesa_negocio', 'desk', 'grille'].includes(st.k) && (st.seller || b.int.category === 'comercial' || b.int.category === 'recreativa')) {
          if (!SURFACE_SYS.getMounted(st).length) withoutMounted++;
        }
      }
    }
    ({ total: audits.length, failedCount: failed.length, failed, withoutMounted });
  `, ctx);
  assert.equal(interiorAudit.failedCount, 0, `todos los edificios deben pasar INTERIOR.auditAllBuildings() con 0 violaciones: ${JSON.stringify(interiorAudit.failed)}`);
  assert.equal(interiorAudit.withoutMounted, 0, 'todos los mostradores comerciales deben tener objetos montados en mesa');
});

test('WORLD_NEXUS propaga disrupciones logísticas desde el Puerto hacia distritos dependientes', () => {
  const { ctx } = createFullWorldContext();
  const out = vm.runInContext(`
    const nx = WORLD_NEXUS.ensure();
    const beforeBarrio = nx.field.barrio.scarcityStress;
    const beforePrice = nx.field.barrio.priceFactor;
    WORLD_NEXUS.emit('logistics_disrupted', { district: 'puerto', sourceId: 'test_port', summary: 'Paro portuario de prueba', force: true });
    ({
      beforeBarrio,
      afterBarrio: nx.field.barrio.scarcityStress,
      beforePrice,
      afterPrice: nx.field.barrio.priceFactor,
      afterCiudad: nx.field.ciudad.scarcityStress
    });
  `, ctx);
  assert.ok(out.afterBarrio > out.beforeBarrio);
  assert.ok(out.afterPrice > out.beforePrice);
  assert.ok(out.afterCiudad > 0);
});

test('WSD.parcelFrontage y siteAccessBounds resuelven correctamente calles verticales este y oeste', () => {
  const wsdSrc = readFileSync(new URL('js/27-spatial-director.js', root), 'utf8')
    .replace(/\nWSD\.ensure\(\);\s*WSD\.INT\.ensure\(\);\s*$/, '');
  const ctx = { S: { spatial: { customBuildings: {}, reservations: {} } } };
  vm.runInNewContext(`${wsdSrc}\nglobalThis.WSD = WSD;`, ctx);
  ctx.WSD.roadNetwork = () => [{ id: 'v_road', name: 'Calle Vertical', x0: 18, x1: 22, z0: -40, z1: 40 }];
  const westParcel = { id: 'p_west', bounds: { x0: 4, x1: 16, z0: 0, z1: 12 } };
  const eastParcel = { id: 'p_east', bounds: { x0: 24, x1: 36, z0: 0, z1: 12 } };
  const fWest = ctx.WSD.parcelFrontage(westParcel);
  const fEast = ctx.WSD.parcelFrontage(eastParcel);
  assert.equal(fWest.frontSide, 'east');
  assert.equal(fWest.gap, 0);
  assert.equal(fEast.frontSide, 'west');
  assert.equal(fEast.gap, 0);
  const aWest = ctx.WSD.siteAccessBounds({ x: 10, z: 6, x0: 8, x1: 12, z0: 4, z1: 8 }, fWest);
  const aEast = ctx.WSD.siteAccessBounds({ x: 30, z: 6, x0: 28, x1: 32, z0: 4, z1: 8 }, fEast);
  assert.ok(aWest.x1 - aWest.x0 >= 4);
  assert.ok(aEast.x1 - aEast.x0 >= 4);
});

test('Chino atiende su surtidor y las viviendas compradas conservan decoración en Three',()=>{
  const {ctx}=createFullWorldContext();
  vm.runInContext(readFileSync(new URL('js/59-pilot-3d-source.js',root),'utf8'),ctx);
  const result=vm.runInContext(`(()=>{
    const chino=NP.find(n=>n.n==='Chino, mecánico');
    const stand=shopkeeperCounterPosition(chino);
    const shift=[6,10,12.5,15,18.9].every(h=>{
      const target=schedNP(chino,h);
      return target.vis&&Math.hypot(target.x-stand.x,target.z-stand.z)<.05;
    });
    const src=window.ISLA_PILOT_SOURCE;
    const bath=src.interiorFloor('ducha');
    const id='exp_fill_2',b=B.find(item=>item.int?.id===id);
    S.m=HOME_PROPERTIES_DEF[id].price;
    HOME.buyProperty(id,'cash');
    const menu=HOME.regionalHomeOptions(id);
    inBld=b;
    PHYS.startDecorPlace(id,'mesa_madera','Mesa','#888888','table',.65,.65,.7);
    for(let x=-2;x<2;x+=.25){
      pl.x=b.x+x-1.15;pl.z=b.z;pl.fx=1;pl.fm='';
      if(PHYS.previewDecorPos().valid)break;
    }
    const preview=src.frame().decorPreview;
    const placed=PHYS.confirmDecorPlace();
    const rendered=src.interiorFloor(id).objects.filter(o=>o.uid===placed.uid);
    return [shift,bath.walls.length,menu.some(([name])=>name.includes('Decorar')),
      preview?.valid,placed.ok,rendered.length,rendered[0]?.x===preview?.x];
  })()`,ctx);
  assert.deepEqual([...result],[true,2,true,true,true,1,true]);
});

test('Gangas, relevos y tráfico con los módulos reales del juego',()=>{
  const {ctx}=createFullWorldContext();
  const run=code=>vm.runInContext(code,ctx);
  run(`
    WSD.ensure();
    const oldGet=document.getElementById;
    document.getElementById=id=>id==='gangName'?{value:'Los Pinos'}:oldGet(id);
    GANGAS.open();
    cur.o()[0][1]();
    const gang=S.st.gangas;
    const sample=Object.keys(gang.walls).map(id=>WSD.entities[id]).find(b=>b.w>5);
    pl.x=sample.x;pl.z=sample.z+sample.d/2+.6;
    inBld=null;upFloor=null;riding=null;S.e=100;
    const target=GANGAS.nearby();
    GANGAS.paint(target);
  `);
  assert.equal(run('WORK_SHIFT.active.title'),'Pintando · LOSPI');
  run('WORK_SHIFT.cancel()');
  assert.notEqual(run('GANGAS.mark(target.id)?.owner'),2);
  run('GANGAS.paint(target); WORK_SHIFT.tick(5)');
  assert.notEqual(run('GANGAS.mark(target.id)?.owner'),2);
  run('WORK_SHIFT.tick(1)');
  assert.equal(run('GANGAS.mark(target.id).owner'),2);
  run('delete gang.walls[target.id]');
  assert.match(run(`S.inv=[];S.m=100;
    const counter=B.find(b=>b.int?.id==='ferreteria').int.st.find(s=>s.k==='counter');
    const sprayOption=counter.o().find(([name])=>name.includes('Spray de pintura'));
    sprayOption[1]()`),/Compraste Spray/);
  assert.equal(run("storeProductKey(sprayOption[0])"),'spray_pintura');
  run('GANGAS.paint(target); WORK_SHIFT.tick(5)');
  assert.equal(run('GANGAS.mark(target.id).owner'),2);
  assert.equal(run("S.inv.includes('spray_pintura')"),true);
  assert.equal(run('GANGAS.mark(target.id).emblem'),2);
  run("GANGAS.choose(31)");
  assert.equal(run('GANGAS.mark(target.id).emblem'),31);
  assert.equal(run('JSON.parse(serializeGameState(S)).st.gangas.emblem'),31);
  assert.equal(run('JSON.parse(serializeGameState(S)).st.gangas.name'),'Los Pinos');
  assert.equal(run('GANGAS.control([1,1,2])'),2);
  assert.equal(run('GANGAS.control([2,1,2])'),-1);
  run(`
    let paid=0;
    WORK_SHIFT.start({title:'Mostrador',durationSec:5,npcRelieved:'Rosa',gameMinutes:30,onComplete:()=>{paid++}});
    WORK_SHIFT.tick(2);
  `);
  assert.equal(run('paid'),0);
  assert.equal(run("WORK_SHIFT.isRelieved('Rosa')"),true);
  run('WORK_SHIFT.tick(3); WORK_SHIFT.tick(5)');
  assert.equal(run('paid'),1);
  run(`
    const testCar={t:'car',st:'drive',x:1.65,z:10,ax:'z',dir:1,laneC:0,off:1.65,pos:10,len:4,wd:1.8,mn:0,mx:100,sp:8};
    const obstacle={...testCar,z:14.4,pos:14.4};
    trafficEnsureRoute=()=>null;
  `);
  assert.equal(run('trafficSafeMacro(testCar,.2,[testCar,obstacle])'),false);
  assert.equal(run('testCar.z'),10);
  assert.equal(run("trafficCrossBusy(testCar,0,0,1,[{...testCar,ax:'x',x:6,z:1.6,len:9}])"),true);
});

test('Niebla · suministro, cultivo, contratos, zonas, sanciones y guardado',()=>{
  const {ctx}=createFullWorldContext();
  const run=code=>vm.runInContext(code,ctx);
  run(`
    globalThis.Math=Object.create(Math);
    const get=document.getElementById;document.getElementById=id=>id==="alertBanner"?null:get(id);
    WSD.ensure();pl.x=-12;pl.z=13;inBld=null;upFloor=null;riding=null;
    S.m=300;S.e=100;S.t=480;S.jail=0;
    function choose(page,title){
      TRAPICHEO.open(page);
      const opt=cur.o().find(o=>o[0].startsWith(title));
      if(!opt)throw Error(title+' / '+cur.o().map(o=>o[0]));
      opt[1]();
    }
    choose('supply','Comprar 3 semillas');
    const stash=S.st.niebla;
  `);
  assert.equal(run('stash.seeds'),3);
  assert.equal(run('S.m'),288);
  run("choose('grow','Plantar aquí');WORK_SHIFT.cancel()");
  assert.equal(run('stash.seeds'),3);
  run("choose('grow','Plantar aquí');WORK_SHIFT.tick(6)");
  assert.equal(run('stash.plots.length'),1);
  assert.equal(run('stash.seeds'),2);
  assert.equal(run('TRAPICHEO.plots()[0].growth'),0);
  run("choose('crew','Contratar · Cira');choose('crew','Contratar · Nelo');choose('crew','Contratar · Rubí');closeDlg();tick(1);");
  assert.equal(run('stash.crew.harvest.left'),3);
  const saved=run('serializeGameState(S)');
  const loaded=createFullWorldContext(saved).ctx;
  assert.equal(vm.runInContext('S.st.niebla.plots.length',loaded),1);
  assert.equal(vm.runInContext('S.st.niebla.crew.sell.left',loaded),3);
  run('Math.random=()=>.85;adv(130);delete Math.random');
  assert.equal(run('S.fiscal.lastOrigin'),'Trapicheo de Niebla');
  assert.equal(run('stash.plots.length'),0);
  assert.equal(run('stash.packs'),3);
  assert.equal(run('stash.crew.sell.left'),2);
  run("choose('crew','Finalizar sin reembolso · Rubí');choose('home','Vender 1');WORK_SHIFT.cancel()");
  assert.equal(run('stash.packs'),3);
  run("choose('home','Vender 1');WORK_SHIFT.tick(4)");
  assert.equal(run('stash.packs'),2);
  assert.equal(run('TRAPICHEO.market().hot'),true);
  run("choose('zones','← Trapicheo');choose('supply','Comprar 3 paquetes');choose('supply','Comprar 3 paquetes')");
  assert.equal(run('stash.packs'),8);
  assert.equal(run("cur.o().some(o=>o[0].startsWith('Comprar 3 paquetes'))"),false);
  run("choose('home','Vender 1');const random=Math.random;try{Math.random=()=>.01;WORK_SHIFT.tick(4)}finally{Math.random=random}");
  assert.equal(run("S.charges.includes('Trapicheo de Niebla')"),true);
  assert.equal(run('stash.packs'),7);
  run("choose('crew','Finalizar sin reembolso · Cira');choose('crew','Finalizar sin reembolso · Nelo');choose('grow','Plantar aquí');WORK_SHIFT.tick(6)");
  assert.equal(run('stash.plots.length'),1);
  run("adv(121);choose('grow','Cosechar #');WORK_SHIFT.tick(6)");
  assert.equal(run('stash.raw'),4);
  run("choose('grow','Empacar');WORK_SHIFT.tick(6)");
  assert.equal(run('stash.raw'),0);
  assert.equal(run('stash.packs'),11);
  run("S.d++;TRAPICHEO.open('supply')");
  assert.equal(run("cur.o().some(o=>o[0].startsWith('Comprar 3 paquetes'))"),true);
});
