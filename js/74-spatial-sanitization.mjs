export const IDENTITY_TYPES={
  parcel:'parcel',
  building:'building',
  business:'business',
  utilityBox:'utilityBox',
  pole:'pole',
  transformer:'transformer',
  serviceDrop:'serviceDrop',
  entrance:'entrance',
  parking:'parking',
  road:'road',
  sidewalk:'sidewalk',
  water:'water',
  internet:'internet',
  infringement:'infringement'
};

export const ID_PREFIXES={
  parcel:'parcel_',
  building:'building_',
  business:'business_',
  utilityBox:'utility_',
  pole:'pole_',
  transformer:'transformer_',
  serviceDrop:'drop_',
  entrance:'entrance_',
  parking:'parking_',
  road:'road_',
  sidewalk:'sidewalk_',
  water:'water_',
  internet:'internet_',
  infringement:'infringement_'
};

export const UNDERGROUND_DISTRICTS=['ciudad'];

const EPS=1e-6;
const OVERLAP_TOLERANCE=0.2;
const PARCEL_TOLERANCE=0.05;
const CONNECT_TOLERANCE=0.75;

const finite=value=>Number.isFinite(Number(value));
const round=value=>Math.round(Number(value)*100)/100;

export function canonicalId(type,id){
  const prefix=ID_PREFIXES[type]||`${type}_`;
  return `${prefix}${id}`;
}

export function parseCanonicalId(value){
  if(typeof value!=='string')return null;
  const separator=value.indexOf(':');
  if(separator<0)return null;
  return{type:value.slice(0,separator),id:value.slice(separator+1)};
}

export function isCanonicalId(type,value){
  return typeof value==='string'&&value.startsWith(ID_PREFIXES[type]||`${type}_`);
}

export function asBounds(item){
  if(!item)return null;
  if(item.bounds){
    const b=item.bounds;
    if([b.x0,b.x1,b.z0,b.z1].every(Number.isFinite))return{x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1};
  }
  if([item.x0,item.x1,item.z0,item.z1].every(Number.isFinite))
    return{x0:item.x0,x1:item.x1,z0:item.z0,z1:item.z1};
  if([item.x,item.z,item.w,item.d].every(Number.isFinite))
    return{x0:item.x-item.w/2,x1:item.x+item.w/2,z0:item.z-item.d/2,z1:item.z+item.d/2};
  return null;
}

export function boundsOverlap(a,b,tolerance=0){
  const A=asBounds(a),B=asBounds(b);
  if(!A||!B)return false;
  return A.x0<=B.x1+tolerance&&A.x1>=B.x0-tolerance
    &&A.z0<=B.z1+tolerance&&A.z1>=B.z0-tolerance;
}

export function overlapArea(a,b,tolerance=0){
  const A=asBounds(a),B=asBounds(b);
  if(!A||!B)return 0;
  const x0=Math.max(A.x0,B.x0),x1=Math.min(A.x1,B.x1);
  const z0=Math.max(A.z0,B.z0),z1=Math.min(A.z1,B.z1);
  if(x1-x0<=tolerance||z1-z0<=tolerance)return 0;
  return (x1-x0)*(z1-z0);
}

export function containsPoint(bounds,x,z,tolerance=EPS){
  const b=asBounds(bounds);
  if(!b)return false;
  return x>=b.x0-tolerance&&x<=b.x1+tolerance&&z>=b.z0-tolerance&&z<=b.z1+tolerance;
}

export function containsBounds(outer,inner,tolerance=0){
  const A=asBounds(outer),B=asBounds(inner);
  if(!A||!B)return false;
  return A.x0<=B.x0+tolerance&&A.x1>=B.x1-tolerance
    &&A.z0<=B.z0+tolerance&&A.z1>=B.z1-tolerance;
}

export function sharedEdge(a,b,tolerance=CONNECT_TOLERANCE){
  const A=asBounds(a),B=asBounds(b);
  if(!A||!B)return false;
  const xOverlap=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0);
  const zOverlap=Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0);
  const xGap=A.x0-B.x1>tolerance?A.x0-B.x1:B.x0-A.x1;
  const zGap=A.z0-B.z1>tolerance?A.z0-B.z1:B.z0-A.z1;
  return (xOverlap>-EPS&&zGap<=tolerance)||(zOverlap>-EPS&&xGap<=tolerance);
}

export function parcelsContiguous(parcelIds,parcels,tolerance=CONNECT_TOLERANCE){
  const ids=parcelIds.filter(id=>parcels[id]);
  if(ids.length<2)return{ok:true,contiguous:ids.length<2,components:ids.length?ids.map(id=>[id]):[]};
  const adjacency=new Map(ids.map(id=>[id,[]]));
  for(const id of ids)for(const other of ids)if(id!==other&&sharedEdge(parcels[id],parcels[other],tolerance))
    adjacency.get(id).push(other);
  const seen=new Set(),components=[];
  for(const start of ids){
    if(seen.has(start))continue;
    const stack=[start],component=[];
    seen.add(start);
    while(stack.length){
      const id=stack.pop();
      component.push(id);
      for(const next of adjacency.get(id)||[])if(!seen.has(next)){
        seen.add(next);
        stack.push(next);
      }
    }
    components.push(component);
  }
  return{ok:components.length===1,contiguous:components.length===1,components};
}

function byId(collection){
  if(Array.isArray(collection))return Object.fromEntries(collection.map((item,index)=>[item?.id??item?.bId??item?.id??String(index),item]));
  return collection&&typeof collection==='object'?collection:{};
}

function listOf(value){
  if(Array.isArray(value))return value;
  if(value&&typeof value==='object')return Object.values(value);
  return[];
}

function buildingParcelCandidates(building,parcels,parcelList){
  const requested=building.parcelIds?.length?building.parcelIds:[building.parcelId].filter(Boolean);
  let candidates=requested.filter(id=>parcels[id]);
  if(building.parcelIds?.length)return candidates;
  if(candidates.length===1&&building.bounds){
    const extra=parcelList.filter(parcel=>parcel.id!==candidates[0]
      &&overlapArea(building.bounds,parcel.bounds,0)>0.01)
      .sort((a,b)=>overlapArea(building.bounds,b.bounds,0)-overlapArea(building.bounds,a.bounds,0))
      .slice(0,8).map(parcel=>parcel.id);
    candidates=[...new Set([...candidates,...extra])];
  }
  if(!candidates.length&&building.bounds){
    candidates=parcelList.filter(parcel=>overlapArea(building.bounds,parcel.bounds,0)>0)
      .sort((a,b)=>overlapArea(building.bounds,b.bounds,0)-overlapArea(building.bounds,a.bounds,0))
      .slice(0,8).map(parcel=>parcel.id);
  }
  return candidates;
}

function utilityParcelId(utility,parcels){
  if(utility.parcelId&&parcels[utility.parcelId])return utility.parcelId;
  const hits=Object.values(parcels).filter(parcel=>containsPoint(parcel.bounds,utility.x,utility.z,0));
  if(hits.length===1)return hits[0].id;
  if(hits.length>1){
    hits.sort((a,b)=>areaOf(a.bounds)-areaOf(b.bounds));
    return hits[0].id;
  }
  return utility.parcelId;
}

function areaOf(bounds){
  return Math.max(0,bounds.x1-bounds.x0)*Math.max(0,bounds.z1-bounds.z0);
}

function unionBounds(parcelIds,parcels){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(const id of parcelIds){
    const bounds=asBounds(parcels[id]);
    if(!bounds)continue;
    x0=Math.min(x0,bounds.x0);z0=Math.min(z0,bounds.z0);
    x1=Math.max(x1,bounds.x1);z1=Math.max(z1,bounds.z1);
  }
  return Number.isFinite(x0)&&Number.isFinite(x1)
    ?{x0,x1,z0,z1}:null;
}

function uniqueId(base,taken){
  if(!taken.has(base))return base;
  let index=2;
  while(taken.has(`${base}_${index}`))index++;
  return `${base}_${index}`;
}

function normalizePole(pole,index){
  if(Array.isArray(pole)){
    const x=Number(pole[0]),z=Number(pole[1]);
    if(!Number.isFinite(x)||!Number.isFinite(z))return null;
    return{id:pole.id||`pole:${x.toFixed(2)}:${z.toFixed(2)}`,x,z,
      variant:Number(pole[2]??0.2),kind:pole.kind||'pole',
      district:pole.district||'',capacity:Number(pole.capacity??6),
      load:Number(pole.load??0),isSource:!!pole.isSource,transformerId:pole.transformerId||'',
      synthetic:!!pole.synthetic,raw:pole};
  }
  if(!pole||!finite(pole.x)||!finite(pole.z))return null;
  return{id:pole.id||`pole:${Number(pole.x).toFixed(2)}:${Number(pole.z).toFixed(2)}`,
    x:Number(pole.x),z:Number(pole.z),variant:Number(pole.variant??0.2),
    kind:pole.kind||'pole',district:pole.district||'',
    capacity:Number(pole.capacity??6),load:Number(pole.load??0),
    isSource:!!pole.isSource,transformerId:pole.transformerId||'',
    synthetic:!!pole.synthetic,raw:pole};
}

function normalizeWire(wire,index){
  if(Array.isArray(wire)){
    if(wire.length<6)return null;
    return{id:wire.id||`wire:${Number(wire[0]).toFixed(2)}:${Number(wire[2]).toFixed(2)}:${Number(wire[3]).toFixed(2)}:${Number(wire[5]).toFixed(2)}`,
      x1:Number(wire[0]),y1:Number(wire[1]??5.4),z1:Number(wire[2]),
      x2:Number(wire[3]),y2:Number(wire[4]??5.4),z2:Number(wire[5]),
      weight:Number(wire[6]??0.35),flags:Number(wire[7]??0),
      kind:wire.kind||'trunk',logical:!!wire.logical,raw:wire};
  }
  if(!wire||!finite(wire.x1)||!finite(wire.z1)||!finite(wire.x2)||!finite(wire.z2))return null;
  return{id:wire.id||`wire:${Number(wire.x1).toFixed(2)}:${Number(wire.z1).toFixed(2)}:${Number(wire.x2).toFixed(2)}:${Number(wire.z2).toFixed(2)}`,
    x1:Number(wire.x1),y1:Number(wire.y1??5.4),z1:Number(wire.z1),
    x2:Number(wire.x2),y2:Number(wire.y2??5.4),z2:Number(wire.z2),
    weight:Number(wire.weight??wire[6]??0.35),flags:Number(wire.flags??wire[7]??0),
    kind:wire.kind||'trunk',logical:!!wire.logical,raw:wire};
}

function normalizeUtility(utility,index){
  if(!utility)return null;
  const id=utility.bId||utility.id||utility.utilityBoxId||`utility:${index}`;
  return{id,bId:utility.bId||id,parcelId:utility.parcelId||utility.spatialEntityId||'',
    x:Number(utility.x),z:Number(utility.z),w:Number(utility.w??0.72),
    d:Number(utility.d??0.52),state:utility.physicalState||utility.state||'connected',
    infrastructure:utility.infrastructure||(utility.x<38&&utility.z<-38?'underground':'aerial'),
    utilityBoxId:utility.utilityBoxId||id,bounds:utility.bounds||null,
    spatialError:utility.spatialError||'',raw:utility};
}

function normalizeDrop(drop,index,utilities){
  if(!drop)return null;
  const boxId=drop.boxId||drop.utilityBoxId||drop.id||`drop:${index}`;
  const utility=utilities&&utilities.find(item=>item.id===boxId)||null;
  const poleId=drop.poleId||'';
  const pole=drop.pole||null;
  const poleIndex=Number.isFinite(Number(drop.poleIndex))?Number(drop.poleIndex):null;
  return{id:drop.id||`drop:${boxId}`,boxId,parcelId:drop.parcelId||utility?.parcelId||'',
    poleId,pole:pole?{x:Number(pole.x),y:Number(pole.y??5.4),z:Number(pole.z)}:null,
    poleIndex,poleCoordinate:pole?{x:Number(pole.x),z:Number(pole.z)}:null,
    ubox:drop.ubox?{x:Number(drop.ubox.x),y:Number(drop.ubox.y??2.82),z:Number(drop.ubox.z)}
      :{x:Number(utility?.x??drop.x),y:Number(utility?.y??2.82),z:Number(utility?.z??drop.z)},
    state:drop.state||utility?.state||'connected',
    infrastructure:drop.infrastructure||utility?.infrastructure||'aerial',
    capacity:Number(drop.capacity??utility?.capacity??6),
    load:Number(drop.load??utility?.load??0),raw:drop};
}

function normalizeTransformer(transformer,index){
  if(!transformer)return null;
  const id=transformer.id||`transformer:${index}`;
  return{id,district:transformer.district||'',x:Number(transformer.x??transformer.cx??0),
    z:Number(transformer.z??transformer.cz??0),capacity:Number(transformer.capacity??0),
    status:transformer.status||'ok',connectedPoleId:transformer.connectedPoleId||'',
    provisional:!!transformer.provisional,raw:transformer};
}

function indexByKey(items,keyFn){
  const map=new Map();
  for(const item of items)if(item)map.set(keyFn(item),item);
  return map;
}

function componentsFor(nodes,edges){
  const adjacency=new Map(nodes.map(node=>[node.id,[]]));
  for(const edge of edges)if(adjacency.has(edge.a)&&adjacency.has(edge.b)){
    adjacency.get(edge.a).push(edge.b);
    adjacency.get(edge.b).push(edge.a);
  }
  const seen=new Set(),components=[];
  for(const node of nodes){
    if(seen.has(node.id))continue;
    const stack=[node.id],component=[];
    seen.add(node.id);
    while(stack.length){
      const id=stack.pop();
      component.push(id);
      for(const next of adjacency.get(id)||[])if(!seen.has(next)){
        seen.add(next);
        stack.push(next);
      }
    }
    components.push(component);
  }
  return components;
}

function pointInDistricts(x,z,districts){
  for(const district of Object.values(districts||{})){
    const b=district.bounds||district;
    if(b&&x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return district.id||district.name;
  }
  return'';
}

function allowedUndergroundDistricts(exceptions){
  const set=new Set(UNDERGROUND_DISTRICTS);
  for(const item of exceptions||[]){
    if(typeof item==='string')set.add(item);
    else if(item&&Array.isArray(item.districts))item.districts.forEach(id=>set.add(id));
    else if(item&&item.district)set.add(item.district);
  }
  return set;
}

export function buildElectricalModel(input={}){
  const world=input.world||input;
  const electrical=input.electrical||{};
  const districts=input.districts||world.districts||{};
  const parcels=byId(input.parcels||world.parcels||{});
  const utilities=listOf(input.utilities||world.utilities||electrical.utilities||[])
    .map(normalizeUtility).filter(Boolean)
    .map(utility=>{
      const parcelId=utilityParcelId(utility,parcels);
      return parcelId&&parcels[parcelId]?{...utility,parcelId}:utility;
    });
  const poles=listOf(input.poles||world.poles||electrical.poles||[]).map(normalizePole).filter(Boolean);
  const wires=listOf(input.wires||world.wires||electrical.wires||[]).map(normalizeWire).filter(Boolean);
  const drops=listOf(input.serviceDrops||world.serviceDrops||input.drops||electrical.serviceDrops||[]).map((drop,index)=>normalizeDrop(drop,index,utilities)).filter(Boolean);
  const transformers=listOf(input.transformers||world.transformers||electrical.transformers||[]).map(normalizeTransformer).filter(Boolean);
  const exceptions=input.undergroundExceptions||world.undergroundExceptions||[];
  const allowedUnderground=allowedUndergroundDistricts(exceptions);

  const poleByKey=new Map();
  for(const pole of poles)poleByKey.set(`${pole.x.toFixed(2)}:${pole.z.toFixed(2)}`,pole);
  const poleById=new Map(poles.map(pole=>[pole.id,pole]));

  const resolvedWires=wires.map(wire=>{
    const a=poleByKey.get(`${wire.x1.toFixed(2)}:${wire.z1.toFixed(2)}`)
      ||poles.find(pole=>Math.hypot(pole.x-wire.x1,pole.z-wire.z1)<=CONNECT_TOLERANCE);
    const b=poleByKey.get(`${wire.x2.toFixed(2)}:${wire.z2.toFixed(2)}`)
      ||poles.find(pole=>Math.hypot(pole.x-wire.x2,pole.z-wire.z2)<=CONNECT_TOLERANCE);
    return{...wire,aId:a?.id||null,bId:b?.id||null,a,b};
  });

  const resolvedDrops=drops.map(drop=>{
    const byId=drop.poleId?poleById.get(drop.poleId):null;
    const byCoordinates=drop.pole
      ?poleByKey.get(`${drop.pole.x.toFixed(2)}:${drop.pole.z.toFixed(2)}`)
        ||poles.find(pole=>Math.hypot(pole.x-drop.pole.x,pole.z-drop.pole.z)<=CONNECT_TOLERANCE)
      :null;
    const byIndex=Number.isFinite(drop.poleIndex)?poles[Math.trunc(drop.poleIndex)]:null;
    let pole=byId||byCoordinates||byIndex||null;
    let indexMismatch=false;
    if(drop.poleIndex!=null&&byIndex&&byId&&byId.id!==byIndex.id)indexMismatch=true;
    if(drop.poleIndex!=null&&byIndex&&byCoordinates&&byCoordinates.id!==byIndex.id)indexMismatch=true;
    if(!pole&&byIndex)pole=byIndex;
    const utility=utilities.find(item=>item.id===drop.boxId)||null;
    return{...drop,pole:pole?{id:pole.id,x:pole.x,z:pole.z,y:5.4}:null,
      poleId:pole?.id||drop.poleId||'',utility,
      indexMismatch,indexFound:!!byIndex,
      expectedPoleIndex:pole?poles.indexOf(pole):null};
  });

  const loads=new Map(poles.map(pole=>[pole.id,0]));
  const dropCounts=new Map();
  for(const drop of resolvedDrops){
    if(!drop.poleId)continue;
    loads.set(drop.poleId,(loads.get(drop.poleId)||0)+1);
    dropCounts.set(drop.poleId,(dropCounts.get(drop.poleId)||0)+1);
  }
  const trunkEdges=resolvedWires.filter(wire=>wire.aId&&wire.bId&&!wire.logical);
  const graphEdges=resolvedWires.filter(wire=>wire.logical);
  const transformerByPole=new Map();
  for(const transformer of transformers)if(transformer.connectedPoleId)
    transformerByPole.set(transformer.connectedPoleId,transformer);
  const isSourcePole=(pole)=>!!(pole&&(pole.isSource||pole.transformerId||transformerByPole.has(pole.id)));
  const trunkPoleIds=new Set(trunkEdges.flatMap(edge=>[edge.aId,edge.bId]));
  const isEnergizedDrop=(drop)=>{
    if(drop.state==='disconnected')return false;
    if(drop.infrastructure==='underground')return true;
    if(!drop.poleId)return false;
    if(trunkPoleIds.has(drop.poleId))return true;
    const pole=poleById.get(drop.poleId);
    return isSourcePole(pole);
  };
  const nodes=poles.map(pole=>({id:pole.id,x:pole.x,z:pole.z,district:pole.district,
    capacity:pole.capacity,load:loads.get(pole.id)||0,source:isSourcePole(pole),
    transformerId:pole.transformerId||transformerByPole.get(pole.id)?.id||''}));
  const edges=trunkEdges.map(wire=>({id:wire.id,a:wire.aId,b:wire.bId,
    weight:wire.weight,logical:false,kind:'trunk'}));
  const logicalNodes=Array.from(new Map([...nodes,...graphEdges.map(edge=>edge.a)].map(node=>[node.id,node])).values());
  const logicalEdges=graphEdges.map(wire=>({id:wire.id,a:wire.aId,b:wire.bId,weight:wire.weight,logical:true}));

  const components=componentsFor(nodes,edges);
  const componentOf=new Map();
  components.forEach((component,index)=>component.forEach(id=>componentOf.set(id,index)));

  const findings=[];
  const addFinding=(type,severity,details)=>findings.push({type,severity,...details});

  for(const wire of resolvedWires){
    if(wire.logical){
      addFinding('logical_graph_used_as_geometry','alta',
        {wireId:wire.id,reason:'El grafo lógico no debe usarse como geometría de cables.'});
      continue;
    }
    if(!wire.aId||!wire.bId){
      addFinding('orphan_wire_endpoint','alta',
        {wireId:wire.id,endpoint:wire.aId?'b':'a',
          reason:'El segmento físico no termina en un poste identificado.'});
    }
  }

  for(const pole of poles){
    const connected=trunkEdges.some(wire=>wire.aId===pole.id||wire.bId===pole.id);
    const hasService=resolvedDrops.some(drop=>drop.poleId===pole.id&&drop.state!=='disconnected');
    if(!connected&&hasService&&!isSourcePole(pole)){
      addFinding('pole_without_trunk','media',
        {poleId:pole.id,x:pole.x,z:pole.z,district:pole.district,
          reason:'El poste tiene acometidas pero no está conectado al tendido físico.'});
    }
  }

  for(const drop of resolvedDrops){
    if(drop.indexMismatch){
      addFinding('drop_pole_index_mismatch','alta',
        {dropId:drop.id,boxId:drop.boxId,poleIndex:drop.poleIndex,
          poleId:drop.poleId,expectedPoleIndex:drop.expectedPoleIndex,
          reason:'El índice de poste no coincide con la identidad o coordenadas registradas.'});
    }
    if(drop.poleId&&!poleById.has(drop.poleId)){
      addFinding('drop_pole_missing','alta',
        {dropId:drop.id,boxId:drop.boxId,poleId:drop.poleId,
          reason:'La acometida apunta a un poste que no existe.'});
    }
    if(!drop.poleId&&drop.infrastructure!=='underground'){
      addFinding('drop_pole_missing','alta',
        {dropId:drop.id,boxId:drop.boxId,reason:'La acometida aérea no tiene poste asignado.'});
    }
    if(drop.utility&&!drop.utility.parcelId){
      addFinding('utility_box_without_parcel','alta',
        {dropId:drop.id,boxId:drop.boxId,reason:'El UBOX no tiene parcela asociada.'});
    }
    if(drop.utility&&!containsPoint(drop.utility.bounds||drop.utility,drop.ubox.x,drop.ubox.z,1)){
      addFinding('utility_box_geometry_mismatch','media',
        {dropId:drop.id,boxId:drop.boxId,reason:'Las coordenadas del UBOX no coinciden con su registro.'});
    }
    if(drop.infrastructure==='underground'){
      const district=drop.utility?.district||pointInDistricts(drop.ubox.x,drop.ubox.z,districts);
      if(!allowedUnderground.has(district)){
        addFinding('underground_outside_central','critica',
          {dropId:drop.id,boxId:drop.boxId,district,
            reason:'Infraestructura subterránea fuera del Distrito Central sin excepción configurada.'});
      }
    }
  }

  for(const utility of utilities){
    const connected=resolvedDrops.some(drop=>drop.boxId===utility.id&&isEnergizedDrop(drop));
    if(!connected&&!utilities.some(item=>item.id===utility.id&&item.infrastructure==='underground'
      &&item.parcelId)){
      addFinding('utility_box_without_connection','alta',
        {boxId:utility.id,parcelId:utility.parcelId,reason:'El UBOX no tiene acometida energizada.'});
    }
  }

  for(const component of components){
    const hasSource=component.some(id=>nodes.find(node=>node.id===id)?.source)
      ||component.some(id=>nodes.find(node=>node.id===id)?.transformerId);
    const hasService=component.some(id=>resolvedDrops.some(drop=>drop.poleId===id&&drop.state!=='disconnected'));
    if(!hasSource&&hasService){
      addFinding('missing_transformer','alta',
        {poleIds:component,reason:'La red no tiene un transformador o fuente registrada para este componente.'});
    }
  }

  for(const pole of poles){
    if((loads.get(pole.id)||0)>pole.capacity){
      addFinding('pole_overload','alta',
        {poleId:pole.id,load:loads.get(pole.id),capacity:pole.capacity,
          reason:'El poste excede su capacidad de distribución.'});
    }
  }

  for(const drop of resolvedDrops){
    if(drop.state==='disconnected'){
      addFinding('drop_disconnected','baja',
        {dropId:drop.id,boxId:drop.boxId,reason:'Acometida físicamente desconectada; debe mantenerse en el registro para restauración.'});
    }
  }

  const summary={
    poles:poles.length,wires:resolvedWires.length,trunkSegments:trunkEdges.length,
    logicalEdges:logicalEdges.length,drops:resolvedDrops.length,connectedDrops:resolvedDrops.filter(isEnergizedDrop).length,
    utilities:utilities.length,transformers:transformers.length,
    components:components.length,findings:findings.length,
    indexMismatches:resolvedDrops.filter(drop=>drop.indexMismatch).length,
    polesWithoutTrunk:findings.filter(finding=>finding.type==='pole_without_trunk').length
  };

  return{poles,wires:resolvedWires,drops:resolvedDrops,transformers,
    nodes,edges,logicalNodes,logicalEdges,components,componentOf,findings,summary,
    poleById,poleByKey};
}

export function repairElectrical(input={},options={}){
  const model=buildElectricalModel(input);
  const data=structuredClone(input);
  const world=data.world||data;
  const allowedUnderground=allowedUndergroundDistricts(input.undergroundExceptions||world.undergroundExceptions||[]);
  const repairs=[];
  const poles=model.poles.map(pole=>({...pole}));
  const poleById=new Map(poles.map(pole=>[pole.id,pole]));
  const poleByKey=new Map(poles.map(pole=>[`${pole.x.toFixed(2)}:${pole.z.toFixed(2)}`,pole]));
  const utilities=listOf(data.utilities||world.utilities||data.electrical?.utilities||[]).map(normalizeUtility).filter(Boolean);
  const drops=model.drops.map(drop=>({...drop}));
  const dropsById=new Map(drops.map(drop=>[drop.id,drop]));
  const loads=new Map(poles.map(pole=>[pole.id,0]));
  const orphanWires=model.wires.filter(wire=>!wire.aId||!wire.bId);
  if(orphanWires.length){
    model.wires=model.wires.filter(wire=>wire.aId&&wire.bId);
    for(const wire of orphanWires)repairs.push({action:'remove_orphan_wire',wireId:wire.id,
      reason:'Se elimina el segmento físico huérfano sin extremo en un poste registrado.'});
  }

  for(const drop of drops){
    let pole=null;
    if(drop.poleId)pole=poleById.get(drop.poleId)||null;
    if(!pole&&drop.poleCoordinate)pole=poleByKey.get(`${drop.poleCoordinate.x.toFixed(2)}:${drop.poleCoordinate.z.toFixed(2)}`)||null;
    if(!pole&&Number.isFinite(drop.poleIndex))pole=poles[Math.trunc(drop.poleIndex)]||null;
    if(drop.poleId&&!pole){
      repairs.push({action:'resolve_drop_pole',dropId:drop.id,boxId:drop.boxId,
        fromPoleId:drop.poleId,toPoleId:'',reason:'El poste referenciado ya no existe.'});
    }
    if(pole){
      if(drop.poleIndex!=null&&poles[Math.trunc(drop.poleIndex)]?.id!==pole.id){
        repairs.push({action:'align_drop_pole_index',dropId:drop.id,boxId:drop.boxId,
          fromPoleIndex:drop.poleIndex,toPoleIndex:poles.indexOf(pole),
          poleId:pole.id,reason:'Se alinea el índice derivado al poste persistente.'});
      }
      drop.poleId=pole.id;
      drop.pole={x:pole.x,y:5.4,z:pole.z};
      drop.poleCoordinate={x:pole.x,z:pole.z};
      drop.poleIndex=poles.indexOf(pole);
      loads.set(pole.id,(loads.get(pole.id)||0)+1);
    }else if(drop.infrastructure==='aerial'){
      repairs.push({action:'mark_drop_unconnected',dropId:drop.id,boxId:drop.boxId,
        reason:'No hay poste compatible para la acometida.'});
    }
  }

  const assignDrop=(utility,pole,state='connected',infrastructure='aerial')=>{
    const existing=drops.find(drop=>drop.boxId===utility.id);
    if(existing){
      existing.poleId=pole.id;
      existing.pole={x:pole.x,y:5.4,z:pole.z};
      existing.poleCoordinate={x:pole.x,z:pole.z};
      existing.poleIndex=poles.indexOf(pole);
      existing.ubox={x:utility.x,y:2.82,z:utility.z};
      existing.state=state;
      existing.infrastructure=infrastructure;
      existing.capacity=pole.capacity;
      return existing;
    }
    const drop={id:`drop:${utility.id}`,boxId:utility.id,parcelId:utility.parcelId||'',
      poleId:pole.id,pole:{x:pole.x,y:5.4,z:pole.z},
      poleCoordinate:{x:pole.x,z:pole.z},poleIndex:poles.indexOf(pole),
      ubox:{x:utility.x,y:2.82,z:utility.z},state,
      infrastructure,capacity:pole.capacity,load:1,raw:null};
    drops.push(drop);
    dropsById.set(drop.id,drop);
    loads.set(pole.id,(loads.get(pole.id)||0)+1);
    repairs.push({action:'assign_drop',dropId:drop.id,boxId:utility.id,poleId:pole.id,
      reason:'Se asigna una acometida individual desde un poste compatible.'});
    return drop;
  };

  const candidatePoles=(utility)=>poles.filter(pole=>pole.capacity>0)
    .filter(pole=>!pole.isSource||true)
    .sort((a,b)=>Math.hypot(b.x-utility.x,b.z-utility.z)-Math.hypot(a.x-utility.x,a.z-utility.z))
    .reverse();

  for(const utility of utilities){
    if(utility.infrastructure==='underground'){
      const district=utility.district||pointInDistricts(utility.x,utility.z,data.districts||{});
      if(!allowedUnderground.has(district)){
        const pole=candidatePoles(utility).find(item=>loads.get(item.id)<item.capacity);
        if(pole){
          const drop=assignDrop(utility,pole,'connected','aerial');
          repairs.push({action:'convert_underground_to_aerial',dropId:drop.id,boxId:utility.id,
            fromDistrict:district,toPoleId:pole.id,
            reason:'Se convierte la acometida subterránea en aérea para respetar el distrito.'});
        }else{
          repairs.push({action:'mark_underground_invalid',boxId:utility.id,district,
            reason:'No hay poste compatible para sustituir la acometida subterránea.'});
        }
      }
      continue;
    }
    const existing=drops.find(drop=>drop.boxId===utility.id&&drop.state!=='disconnected'&&drop.poleId);
    if(existing)continue;
    const pole=candidatePoles(utility).find(item=>loads.get(item.id)<item.capacity);
    if(pole)assignDrop(utility,pole);
  }

  for(const pole of poles){
    const assigned=drops.filter(drop=>drop.poleId===pole.id&&drop.state!=='disconnected');
    while(assigned.length>pole.capacity){
      const drop=assigned.pop();
      const replacement=candidatePoles({x:drop.ubox.x,z:drop.ubox.z})
        .find(item=>item.id!==pole.id&&loads.get(item.id)<item.capacity);
      if(!replacement)break;
      drop.poleId=replacement.id;
      drop.pole={x:replacement.x,y:5.4,z:replacement.z};
      drop.poleCoordinate={x:replacement.x,z:replacement.z};
      drop.poleIndex=poles.indexOf(replacement);
      loads.set(pole.id,Math.max(0,(loads.get(pole.id)||0)-1));
      loads.set(replacement.id,(loads.get(replacement.id)||0)+1);
      repairs.push({action:'reassign_drop',dropId:drop.id,boxId:drop.boxId,
        fromPoleId:pole.id,toPoleId:replacement.id,
        reason:'Se redistribuye la acometida para respetar la capacidad del poste.'});
    }
  }

  if(options.reconnectDisconnected){
    for(const drop of drops.filter(item=>item.state==='disconnected')){
      const utility=utilities.find(item=>item.id===drop.boxId);
      if(!utility)continue;
      const pole=candidatePoles(utility).find(item=>loads.get(item.id)<item.capacity
        &&item.id!==drop.poleId);
      if(!pole)continue;
      drop.poleId=pole.id;
      drop.pole={x:pole.x,y:5.4,z:pole.z};
      drop.poleCoordinate={x:pole.x,z:pole.z};
      drop.poleIndex=poles.indexOf(pole);
      drop.state='connected';
      drop.infrastructure=utility.infrastructure==='underground'?'underground':'aerial';
      loads.set(pole.id,(loads.get(pole.id)||0)+1);
      repairs.push({action:'restore_drop',dropId:drop.id,boxId:drop.boxId,poleId:pole.id,
        reason:'Se restaura la acometida en un poste con capacidad disponible.'});
    }
  }

  if(options.registerMissingTransformers){
    const containers=[world,data,data.electrical].filter(Boolean);
    const existingTransformers=[];
    for(const container of containers){
      if(!Array.isArray(container.transformers))continue;
      for(const item of container.transformers){
        const normalized=normalizeTransformer(item);
        if(normalized&&!existingTransformers.some(existing=>existing.id===normalized.id))
          existingTransformers.push(normalized);
      }
    }
    const existingPoles=new Set(existingTransformers.map(item=>item.connectedPoleId));
    const physicalEdges=model.wires
      .filter(wire=>!wire.logical&&wire.aId&&wire.bId)
      .map(wire=>({a:wire.aId,b:wire.bId}));
    const components=componentsFor(model.poles,physicalEdges);
    for(const component of components){
      if(component.some(id=>existingPoles.has(id)))continue;
      const pole=model.poles.find(item=>component.includes(item.id));
      if(!pole)continue;
      const transformer={id:`transformer:${pole.district||pole.id}`,district:pole.district||'',
        x:pole.x,z:pole.z,capacity:pole.capacity,status:'ok',
        connectedPoleId:pole.id,provisional:true};
      if(existingTransformers.some(item=>item.id===transformer.id))continue;
      existingTransformers.push(transformer);
      for(const container of containers){
        if(!Array.isArray(container.transformers))container.transformers=[];
        if(!container.transformers.includes(transformer))container.transformers.push(transformer);
      }
      repairs.push({action:'register_transformer',transformerId:transformer.id,poleId:pole.id,
        reason:'Se registra un transformador provisional para el componente sin fuente.'});
    }
  }

  const repairedDrops=drops.map(drop=>{
    const pole=poleById.get(drop.poleId);
    return{...drop,pole:pole?{x:pole.x,y:5.4,z:pole.z}:drop.pole,
      poleId:pole?.id||drop.poleId,
      poleIndex:pole?poles.indexOf(pole):drop.poleIndex};
  });

  if(Array.isArray(world.serviceDrops))world.serviceDrops=repairedDrops;
  else if(Array.isArray(data.serviceDrops))data.serviceDrops=repairedDrops;

  const writePoles=(container,key,original)=>{
    if(!original)return;
    if(Array.isArray(original)){
      if(original.every(item=>Array.isArray(item)))
        container[key]=poles.map(pole=>[pole.x,pole.z,pole.variant]);
      else
        container[key]=poles.map(pole=>({...pole,id:pole.id,
          x:pole.x,z:pole.z,variant:pole.variant??0.2,kind:pole.kind||'pole'}));
    }else if(original&&typeof original==='object'){
      container[key]=Object.fromEntries(poles.map(pole=>[pole.id,pole]));
    }
  };
  const writeWires=(container,key,original)=>{
    if(!original)return;
    if(Array.isArray(original)){
      if(original.every(item=>Array.isArray(item)))
        container[key]=model.wires.map(wire=>[
          wire.x1,wire.y1,wire.z1,wire.x2,wire.y2,wire.z2,wire.weight,wire.flags
        ]);
      else
        container[key]=model.wires.map(wire=>({...wire,id:wire.id,
          x1:wire.x1,y1:wire.y1,z1:wire.z1,x2:wire.x2,y2:wire.y2,z2:wire.z2,
          weight:wire.weight,flags:wire.flags,kind:wire.kind||'trunk'}));
    }else if(original&&typeof original==='object'){
      container[key]=Object.fromEntries(model.wires.map(wire=>[wire.id,wire]));
    }
  };

  writePoles(world,'poles',world.poles);
  writePoles(data,'poles',data.poles);
  writeWires(world,'wires',world.wires);
  writeWires(data,'wires',data.wires);
  if(data.electrical){
    writePoles(data.electrical,'poles',data.electrical.poles);
    writeWires(data.electrical,'wires',data.electrical.wires);
    if(Array.isArray(data.electrical.serviceDrops))data.electrical.serviceDrops=repairedDrops;
  }

  const findings=model.findings.filter(finding=>!finding.type.includes('index_mismatch'));
  return{data,dataWorld:world,model:{...model,drops:repairedDrops},
    repairs,findings,summary:{...model.summary,repairs:repairs.length}};
}

export function classifyConflict(conflict,context={}){
  const type=conflict?.type||'';
  const tolerance=conflict?.tolerance??OVERLAP_TOLERANCE;
  const entity=context.entities?.[conflict.id]
    ||context.entities?.[conflict.entityId]
    ||context.entities?.[conflict.a]
    ||context.entities?.[conflict.b]
    ||null;
  const overlap=conflict.overlapArea??conflict.area
    ??(entity&&conflict.aBounds?overlapArea(conflict.aBounds,conflict.bBounds):0);
  const overhang=conflict.overhang??conflict.overhangBounds??null;
  switch(type){
    case 'rendered_footprint_mismatch':
      if(Number.isFinite(overhang)&&overhang<=0.25)
        return{verdict:'false_positive',reason:'Desviación menor al umbral de tolerancia de huella.'};
      return{verdict:'real',reason:'La geometría renderizada excede la huella lógica más allá de la tolerancia.'};
    case 'grid_misaligned':
      if(entity?.custom&&Number(conflict.deviation??0)<=0.01)
        return{verdict:'false_positive',reason:'Parcela customizada con alineación intencional y desviación nula.'};
      return{verdict:'real',reason:'Los límites no caen en líneas de la cuadrícula maestra.'};
    case 'rendered_parcel_invasion':
      if(Number.isFinite(overhang)&&overhang<=PARCEL_TOLERANCE)
        return{verdict:'false_positive',reason:'Invasión menor al margen de parcela.'};
      return{verdict:'real',reason:'La huella invade la parcela más allá del margen.'};
    case 'building_overlap':
      if(overlap>0.5)return{verdict:'real',reason:'Dos edificios activos se solapan en más de 0,5 m².'};
      return{verdict:'false_positive',reason:'Solapamiento simbólico o menor al umbral de conflicto.'};
    case 'sidewalk_invasion':
      if(overlap>0.25)return{verdict:'real',reason:'La construcción invade la acera más allá del umbral.'};
      return{verdict:'false_positive',reason:'Invasión de acera menor al umbral o zona de acceso.'};
    case 'road_invasion':
      return{verdict:'real',reason:'La construcción invade la calzada.'};
    case 'missing_utility_box':
      if(entity?.utilityBoxId||entity?.utilityBounds)
        return{verdict:'false_positive',reason:'El edificio ya tiene contador anclado registrado.'};
      return{verdict:'real',reason:'No existe contador eléctrico anclado y validado.'};
    case 'missing_access_route':
      if(entity?.legacyAccess)
        return{verdict:'false_positive',reason:'El edificio heredado conserva una ruta de acceso legítima.'};
      return{verdict:'real',reason:'Falta ruta peatonal registrada para el acceso.'};
    case 'grid_cell_overlap':
      if(conflict.owners?.length===1)
        return{verdict:'false_positive',reason:'La celda tiene un único propietario efectivo.'};
      return{verdict:'real',reason:'Dos entidades distintas ocupan la misma celda.'};
    case 'utility_box_without_parcel':
      return{verdict:'real',reason:'El UBOX no está asociado a una parcela.'};
    case 'utility_box_without_connection':
      return{verdict:'real',reason:'El UBOX no tiene acometida activa.'};
    case 'drop_pole_missing':
      return{verdict:'real',reason:'La acometida no tiene un poste válido asignado.'};
    case 'drop_pole_index_mismatch':
      return{verdict:'real',reason:'El índice de poste no coincide con la identidad o las coordenadas.'};
    case 'drop_disconnected':
      return{verdict:'real',reason:'Existe una acometida físicamente desconectada registrada.'};
    case 'pole_overload':
      return{verdict:'real',reason:'Un poste excede su capacidad de distribución.'};
    case 'underground_outside_central':
      return{verdict:'real',reason:'Infraestructura subterránea fuera del Distrito Central sin excepción.'};
    case 'logical_graph_used_as_geometry':
      return{verdict:'real',reason:'El grafo lógico se está usando como geometría de cables.'};
    case 'orphan_wire_endpoint':
      return{verdict:'real',reason:'Un segmento físico no termina en un poste identificado.'};
    case 'pole_without_trunk':
      return{verdict:'real',reason:'Un poste no tiene ningún segmento de tendido físico.'};
    case 'missing_transformer':
      return{verdict:'real',reason:'Un componente de red no tiene transformador ni fuente registrada.'};
    case 'non_contiguous_parcels':
      return{verdict:'real',reason:'Las parcelas que ocupa el edificio no son contiguas.'};
    case 'building_exceeds_parcels':
      return{verdict:'real',reason:'El edificio excede la unión de sus parcelas.'};
    case 'building_without_parcel':
      return{verdict:'real',reason:'El edificio no tiene parcela asignada.'};
    case 'parcel_owner_conflict':
      return{verdict:'real',reason:'La parcela pertenece a otro edificio.'};
    case 'utility_invasion':
      return{verdict:'real',reason:'El UBOX invade una zona protegida o vial.'};
    case 'blocked_access':
      return{verdict:'real',reason:'El acceso está bloqueado por una entidad o infraestructura.'};
    default:
      return{verdict:'investigate',reason:'Conflicto requiere inspección para clasificar.'};
  }
}

export function auditSpatial(input={}){
  const world=input.world||input;
  const parcels=byId(input.parcels||world.parcels||{});
  const buildings=byId(input.buildings||world.entities||input.entities||{});
  const utilities=listOf(input.utilities||world.utilities).map(normalizeUtility).filter(Boolean);
  const roads=listOf(input.roads||world.roads).map(item=>asBounds(item)).filter(Boolean);
  const sidewalks=listOf(input.sidewalks||world.sidewalks).map(item=>asBounds(item)).filter(Boolean);
  const protectedZones=listOf(input.protectedAreas||world.protectedAreas||world.PROTECTED)
    .map(item=>asBounds(item)).filter(Boolean);
  const electrical=buildElectricalModel(input);
  const provided=(input.conflicts||[]).map(conflict=>({...conflict}));
  const conflicts=[];

  const add=(conflict)=>{
    const classification=classifyConflict(conflict,{entities:buildings});
    conflicts.push({...conflict,...classification});
  };

  for(const building of Object.values(buildings)){
    if(!building?.bounds)continue;
    const entityBounds=building.bounds;
    for(const road of roads)if(overlapArea(entityBounds,road,0)>0)
      add({type:'road_invasion',id:building.id,name:building.name,district:building.district,
        roadBounds:road,overlapArea:overlapArea(entityBounds,road,0)});
    for(const sidewalk of sidewalks)if(overlapArea(entityBounds,sidewalk,0)>0)
      add({type:'sidewalk_invasion',id:building.id,name:building.name,district:building.district,
        sidewalkBounds:sidewalk,overlapArea:overlapArea(entityBounds,sidewalk,0)});
    for(const zone of protectedZones)if(overlapArea(entityBounds,zone,0)>0)
      add({type:'park_or_protected',id:building.id,name:building.name,district:building.district,
        zoneBounds:zone,overlapArea:overlapArea(entityBounds,zone,0)});
    for(const other of Object.values(buildings)){
      if(other===building||!other.bounds)continue;
      const area=overlapArea(entityBounds,other.bounds,0);
      if(area>0.5)add({type:'building_overlap',id:building.id,entityId:other.id,
        aName:building.name,bName:other.name,district:building.district,overlapArea:area});
    }
  }

  const parcelList=Object.values(parcels);
  for(const building of Object.values(buildings)){
    if(!building?.bounds)continue;
    const candidates=buildingParcelCandidates(building,parcels,parcelList);
    if(!candidates.length){
      add({type:'building_without_parcel',id:building.id,name:building.name,
        district:building.district,reason:'El edificio no está dentro de ninguna parcela.'});
      continue;
    }
    const contiguity=parcelsContiguous(candidates,parcels);
    if(!contiguity.ok){
      add({type:'non_contiguous_parcels',id:building.id,parcelIds:candidates,
        components:contiguity.components,reason:'Las parcelas del edificio no forman una unidad continua.'});
    }
const union=unionBounds(contiguity.components.flat(),parcels);
    const insideUnion=!!union&&containsBounds(union,building.bounds,PARCEL_TOLERANCE);
    if(!insideUnion){
      add({type:'building_exceeds_parcels',id:building.id,parcelIds:candidates,
        buildingBounds:building.bounds,
        parcelBounds:union?[union.x0,union.x1,union.z0,union.z1]:[],
        reason:'La huella del edificio excede la unión de sus parcelas.'});
    }
    for(const id of candidates){
      const parcel=parcels[id];
      if(parcel.buildingId&&parcel.buildingId!==building.id)
        add({type:'parcel_owner_conflict',id:building.id,parcelId:id,
          owner:parcel.buildingId,reason:'La parcela está asignada a otro edificio.'});
    }
  }

  for(const utility of utilities){
    const parcelId=utilityParcelId(utility,parcels);
    const parcel=parcels[parcelId];
    if(!parcel){
      add({type:'utility_box_without_parcel',boxId:utility.id,
        parcelId,reason:'El UBOX no tiene una parcela válida.'});
    }else if(!containsPoint(parcel.bounds,utility.x,utility.z,1)){
      add({type:'utility_box_without_parcel',boxId:utility.id,parcelId,
        reason:'El UBOX está fuera de los límites de su parcela.'});
    }
    for(const sidewalk of sidewalks)if(overlapArea(utility,sidewalk,0)>0)
      add({type:'utility_invasion',boxId:utility.id,sidewalkBounds:sidewalk,
        overlapArea:overlapArea(utility,sidewalk,0),reason:'El UBOX invade una acera.'});
    for(const road of roads)if(overlapArea(utility,road,0)>0)
      add({type:'utility_invasion',boxId:utility.id,roadBounds:road,
        overlapArea:overlapArea(utility,road,0),reason:'El UBOX invade la calzada.'});
  }

  const electricalFindings=electrical.findings.map(finding=>{
    const classification=classifyConflict(finding,{});
    return{...finding,...classification,classification:classification.verdict};
  });
  for(const finding of electricalFindings){
    if(finding.type==='utility_box_without_parcel'){
      const utility=utilities.find(item=>item.id===finding.boxId);
      const parcelId=utility?utilityParcelId(utility,parcels):'';
      if(parcelId&&parcels[parcelId])continue;
    }
    if(finding.verdict==='real'||finding.verdict==='investigate')
      conflicts.push(finding);
  }

  for(const conflict of provided){
    const classification=classifyConflict(conflict,{entities:buildings});
    conflicts.push({...conflict,...classification});
  }

  const seenUtilityBoxes=new Set();
  const deduplicated=[];
  for(const conflict of conflicts){
    if(conflict.type==='utility_box_without_parcel'){
      const key=conflict.boxId||conflict.id;
      if(!key){deduplicated.push(conflict);continue;}
      if(seenUtilityBoxes.has(key))continue;
      seenUtilityBoxes.add(key);
    }
    deduplicated.push(conflict);
  }
  conflicts.length=0;
  conflicts.push(...deduplicated);

  const real=conflicts.filter(item=>item.verdict==='real');
  const falsePositives=conflicts.filter(item=>item.verdict==='false_positive');
  const investigate=conflicts.filter(item=>item.verdict==='investigate');
  const byType={};
  for(const item of conflicts)byType[item.type]=(byType[item.type]||0)+1;

  return{
    ok:real.length===0,
    conflicts,
    realConflicts:real,
    falsePositives,
    investigate,
    summary:{total:conflicts.length,real:real.length,falsePositives:falsePositives.length,
      investigate:investigate.length,byType},
    electrical:{summary:electrical.summary,findings:electrical.findings}
  };
}

export function preflightBuild(req={},context={}){
  const options=context.options||{};
  const requireUtilityBox=options.requireUtilityBox??true;
  const requireElectrical=options.requireElectrical??true;
  const warnings=[];
  const fail=(code,reason,diagnostic={})=>({ok:false,code,reason,diagnostic,warnings});
  const w=Number(req.w??6),d=Number(req.d??6),h=Number(req.h??4.2);
  if(!Number.isFinite(Number(req.x))||!Number.isFinite(Number(req.z)))
    return fail('invalid_coordinates','Las coordenadas deben ser finitas.');
  if(!Number.isFinite(w)||!Number.isFinite(d)||!Number.isFinite(h)||w<=0||d<=0||h<=0)
    return fail('invalid_dimensions','Las dimensiones deben ser mayores que cero.');
  const bounds={x0:Number(req.x)-w/2,x1:Number(req.x)+w/2,
    z0:Number(req.z)-d/2,z1:Number(req.z)+d/2};
  const buildings=byId(context.buildings||{});
  const parcels=byId(context.parcels||{});
  const roads=listOf(context.roads).map(item=>asBounds(item)).filter(Boolean);
  const sidewalks=listOf(context.sidewalks).map(item=>asBounds(item)).filter(Boolean);
  const protectedZones=listOf(context.protectedAreas).map(item=>asBounds(item)).filter(Boolean);
  for(const road of roads)if(overlapArea(bounds,road,0.2)>0)
    return fail('road_collision','La obra invade una calzada protegida.',{roadBounds:road});
  for(const sidewalk of sidewalks)if(overlapArea(bounds,sidewalk,0)>0)
    return fail('sidewalk_collision','La obra invade una acera protegida.',{sidewalkBounds:sidewalk});
  for(const zone of protectedZones)if(overlapArea(bounds,zone,0.2)>0)
    return fail('protected_zone','La obra invade una zona protegida.',{zoneBounds:zone});
  for(const other of Object.values(buildings)){
    if(!other?.bounds||other.id===req.ignoreId)continue;
    const area=overlapArea(bounds,other.bounds,0.35);
    if(area>0)return fail('building_overlap','La obra solapa con un edificio existente.',
      {entityId:other.id,overlapArea:area});
  }
  const requested=req.parcelIds?.length?req.parcelIds:[req.parcelId].filter(Boolean);
  let candidates=requested.filter(id=>parcels[id]);
  if(!candidates.length){
    candidates=Object.values(parcels).filter(parcel=>overlapArea(bounds,parcel.bounds,0)>0)
      .sort((a,b)=>overlapArea(bounds,b.bounds,0)-overlapArea(bounds,a.bounds,0))
      .slice(0,8).map(parcel=>parcel.id);
  }
  if(!candidates.length)return fail('parcel_fit','No hay una parcela que contenga la huella.');
  const contiguity=parcelsContiguous(candidates,parcels);
  if(!contiguity.ok)return fail('non_contiguous_parcels','Las parcelas seleccionadas no son contiguas.',
    {parcelIds:candidates,components:contiguity.components});
const union=unionBounds(contiguity.components.flat(),parcels);
  const inside=!!union&&containsBounds(union,bounds,PARCEL_TOLERANCE);
  if(!inside)return fail('exceeds_parcels','La huella excede la unión de sus parcelas.',
    {parcelIds:candidates,
      parcelBounds:union?[union.x0,union.x1,union.z0,union.z1]:[]});
  for(const id of candidates){
    const parcel=parcels[id];
    if(parcel.restricted||['protegida','en_construccion','bloqueada_temp'].includes(parcel.status))
      return fail('parcel_unavailable',`La parcela ${id} no está disponible (${parcel.status}).`,
        {parcelId:id});
    if(parcel.buildingId&&parcel.buildingId!==req.ignoreId)
      return fail('parcel_owner_conflict',`La parcela ${id} está ocupada por ${parcel.buildingId}.`,
        {parcelId:id,entityId:parcel.buildingId});
    if(parcel.owner&&req.owner&&parcel.owner!==req.owner)
      return fail('parcel_owner','La parcela pertenece a otro propietario.',{parcelId:id,owner:parcel.owner});
  }
  const utilityId=req.utilityBoxId||req.sitePlan?.utility?.id||'';
  const utilities=byId(context.utilities||{});
  const utility=utilityId?utilities[utilityId]:null;
  if(requireUtilityBox&&!utility)
    return fail('missing_utility_box','La construcción no tiene un contador eléctrico válido.',
      {utilityBoxId:utilityId});
  if(utility){
    const related=req.parcelIds?.length?req.parcelIds:[req.parcelId].filter(Boolean);
    const parcelsMatch=!related.length||related.includes(utility.parcelId)
      ||(utility.parcelIds||[]).some(id=>related.includes(id));
    if(!parcelsMatch)
      return fail('invalid_utility_box','El contador no está asociado a las parcelas de la obra.',
        {utilityBoxId:utility.id,parcelId:utility.parcelId});
    if(utility.state==='disconnected')
      return fail('invalid_utility_box','El contador está físicamente desconectado.',
        {utilityBoxId:utility.id});
  }
  if(requireElectrical){
    const electrical=buildElectricalModel(context);
    const utilityRecord=utility?utilities[utility.id]:null;
    const drop=utilityRecord?electrical.drops.find(item=>item.boxId===utility.id&&item.state!=='disconnected'):null;
    if(!drop){
      warnings.push({code:'electrical_connection_unverified',
        reason:'No hay acometida activa verificada para el contador.'});
    }else{
      const pole=electrical.poleById.get(drop.poleId);
      if(pole&&(pole.load||0)>=pole.capacity)
        return fail('electrical_overload','El poste de distribución está al máximo.',
          {poleId:pole.id,load:pole.load,capacity:pole.capacity});
    }
  }
  const access=req.sitePlan?.accessBounds;
  if(access){
    if(roads.some(road=>overlapArea(access,road,0)>0))
      return fail('access_crosses_road','El acceso peatonal cruza una calzada.',{accessBounds:access});
    if(protectedZones.some(zone=>overlapArea(access,zone,0)>0))
      return fail('access_blocked','El acceso cruza una zona protegida.',{accessBounds:access});
    if(!sidewalks.some(sidewalk=>overlapArea(access,sidewalk,0)>0))
      warnings.push({code:'access_no_sidewalk',reason:'El acceso no toca una acera registrada.'});
  }else{
    warnings.push({code:'access_not_verified',reason:'No se proporcionó ruta de acceso para validación.'});
  }
  if(!req.utilityBoxId&&!req.sitePlan?.utility)
    warnings.push({code:'utility_not_anchored',reason:'El contador se asignará al registrar la obra.'});
  return{ok:true,code:'ok',reason:'Modificación territorial válida.',warnings,
    diagnostic:{bounds,parcelIds:candidates,utilityBoxId:utilityId}};
}

export function disconnectServiceDrop(input={},boxId){
  const data=structuredClone(input);
  const world=data.world||data;
  const drops=data.serviceDrops||world.serviceDrops||[];
  const drop=drops.find(item=>item.boxId===boxId||item.id===boxId);
  if(!drop)return{ok:false,code:'drop_not_found',reason:'No existe la acometida indicada.'};
  drop.state='disconnected';
  drop.physical=true;
  drop.disconnectedAt=new Date().toISOString();
  if(Array.isArray(world.serviceDrops))world.serviceDrops=drops;
  if(Array.isArray(data.serviceDrops))data.serviceDrops=drops;
  return{ok:true,drop:data,summary:{disconnected:drops.filter(item=>item.state==='disconnected').length}};
}

export function restoreServiceDrop(input={},boxId,options={}){
  const data=structuredClone(input);
  const result=repairElectrical(data,{...options,reconnectDisconnected:true});
  const drops=result.data.serviceDrops||result.data.world?.serviceDrops||[];
  const drop=drops.find(item=>item.boxId===boxId||item.id===boxId);
  if(!drop)return{ok:false,code:'drop_not_found',reason:'No existe la acometida indicada.'};
  if(drop.state!=='connected')
    return{ok:false,code:'drop_not_restored',drop:result.data,repairs:result.repairs,
      reason:'No hay poste con capacidad disponible para restaurar la acometida.'};
  return{ok:true,drop:result.data,repairs:result.repairs,summary:result.summary};
}

export function sanitizeTerritory(input={},options={}){
  const data=structuredClone(input);
  const world=data.world||data;
  const repairs=repairElectrical(data,options.electrical||{});
  const corrected=repairs.data;
  const correctedWorld=corrected.world||corrected;
  const electrical=buildElectricalModel(corrected);
  const spatial=auditSpatial(corrected);
  const relations=[];
  const parcelList=Object.values(corrected.parcels||{});
  for(const building of Object.values(corrected.buildings||correctedWorld.entities||{})){
    if(!building?.bounds)continue;
    const candidates=buildingParcelCandidates(building,corrected.parcels||{},parcelList);
    if(candidates.length>1){
      const contiguity=parcelsContiguous(candidates,corrected.parcels);
      relations.push({buildingId:building.id,parcelIds:candidates,
        contiguous:contiguity.ok,components:contiguity.components,
        validated:!!contiguity.ok});
    }
  }
  const report={
    generatedAt:new Date().toISOString(),
    before:counts(input),
    after:counts(corrected),
    identity:identityIssues(input),
    parcelRelations:relations,
    electrical:{
      summary:electrical.summary,
      findings:repairs.findings,
      repairs:repairs.repairs
    },
    spatial:spatial.summary,
    spatialDetails:spatial,
    actions:repairs.repairs.map(item=>item.action),
    options:{registerMissingTransformers:!!options.electrical?.registerMissingTransformers}
  };
  return{data:corrected,report};
}

export function counts(input={}){
  const world=input.world||input;
  const parcels=Object.values(input.parcels||world.parcels||{});
  const buildings=Object.values(input.buildings||world.entities||input.entities||{});
  const utilities=listOf(input.utilities||world.utilities||input.electrical?.utilities||[]).length;
  const poles=listOf(input.poles||world.poles||input.electrical?.poles||[]).length;
  const drops=listOf(input.serviceDrops||world.serviceDrops||input.drops||input.electrical?.serviceDrops||[]).length;
  const transformers=listOf(input.transformers||world.transformers||input.electrical?.transformers||[]).length;
  return{parcels:parcels.length,buildings:buildings.length,utilities,poles,drops,
    transformers,findings:identityIssues(input).count};
}

export function identityIssues(input={}){
  const world=input.world||input;
  const parcels=Object.values(input.parcels||world.parcels||{});
  const buildings=Object.values(input.buildings||world.entities||input.entities||{});
  const utilities=listOf(input.utilities||world.utilities||input.electrical?.utilities||[]);
  const poles=listOf(input.poles||world.poles||input.electrical?.poles||[]);
  const drops=listOf(input.serviceDrops||world.serviceDrops||input.drops||input.electrical?.serviceDrops||[]);
  const issues=[];
  const duplicate=(items,label)=>{
    const seen=new Map();
    for(const item of items){
      const id=item?.id||item?.bId;
      if(!id)continue;
      seen.set(id,(seen.get(id)||0)+1);
    }
    for(const [id,count] of seen)if(count>1)
      issues.push({type:'duplicate_id',target:label,id,count,
        reason:`Hay ${count} registros con el identificador ${id}.`});
  };
  duplicate(parcels,'parcela');
  duplicate(buildings,'edificio');
  duplicate(utilities,'UBOX');
  duplicate(poles,'poste');
  duplicate(drops,'acometida');
  for(const building of buildings){
    if(!building.parcelId&&!building.parcelIds?.length)
      issues.push({type:'building_without_parcel',target:'edificio',id:building.id,
        reason:'El edificio no tiene parcela asignada.'});
    if(building.parcelId&&!parcels.some(parcel=>parcel.id===building.parcelId))
      issues.push({type:'missing_parcel_reference',target:'edificio',id:building.id,
        parcelId:building.parcelId,reason:'La parcela referenciada no existe.'});
  }
  for(const utility of utilities){
    if(!utility.parcelId&&!utility.spatialEntityId)
      issues.push({type:'utility_without_parcel',target:'UBOX',id:utility.id,
        reason:'El UBOX no tiene parcela ni entidad asociada.'});
  }
  for(const drop of drops){
    if(drop.poleIndex!=null&&Number.isFinite(Number(drop.poleIndex))){
      const pole=Array.isArray(poles)?poles[Math.trunc(drop.poleIndex)]:null;
      const coordinates=pole?[Number(pole[0]),Number(pole[1])]:null;
      if(coordinates&&drop.pole&&(
        Math.hypot(Number(drop.pole.x)-coordinates[0],
          Number(drop.pole.z)-coordinates[1])>CONNECT_TOLERANCE)){
        issues.push({type:'drop_pole_index_mismatch',target:'acometida',id:drop.id,
          poleIndex:drop.poleIndex,poleId:drop.poleId,
          reason:'El índice de poste no coincide con las coordenadas registradas.'});
      }
    }
  }
  return{issues,count:issues.length};
}

export function exportLayer(layer,data={}){
  const world=data.world||data;
  const parcels=Object.values(data.parcels||world.parcels||{});
  const buildings=Object.values(data.buildings||world.entities||data.entities||{});
  const utilities=listOf(data.utilities||world.utilities||data.electrical?.utilities||[]);
  const poles=listOf(data.poles||world.poles||data.electrical?.poles||[]);
  const wires=listOf(data.wires||world.wires||data.electrical?.wires||[]);
  const drops=listOf(data.serviceDrops||world.serviceDrops||data.drops||data.electrical?.serviceDrops||[]);
  const transformers=listOf(data.transformers||world.transformers||data.electrical?.transformers||[]);
  let records=[];
  switch(layer){
    case 'parcels':
    case 'parcel-groups':
      records=parcels.map(parcel=>({
        id:parcel.id,district:parcel.district,
        bounds:parcel.bounds||asBounds(parcel),
        status:parcel.status,owner:parcel.owner,
        parcelIds:parcel.parcelIds||[],blockId:parcel.blockId||''
      }));
      break;
    case 'buildings':
    case 'footprints':
      records=buildings.map(building=>({
        id:building.id,name:building.name,district:building.district,
        category:building.category,parcelId:building.parcelId,
        parcelIds:building.parcelIds||[],
        bounds:building.bounds||asBounds(building),
        owner:building.owner,w:building.w,d:building.d,h:building.h
      }));
      break;
    case 'roads':
    case 'road-limits':
      records=(data.roads||world.roads||[]).map(road=>({
        id:road.id,name:road.name,type:road.type,
        bounds:normalizeBounds(road)
      }));
      break;
    case 'sidewalks':
      records=(data.sidewalks||world.sidewalks||[]).map(sidewalk=>({
        id:sidewalk.id,name:sidewalk.name,bounds:normalizeBounds(sidewalk)
      }));
      break;
    case 'entrances':
      records=Object.values(data.topology?.entrances||{});
      break;
    case 'parking':
      records=Object.values(data.topology?.parking||{});
      break;
    case 'utilities':
      records=utilities.map(item=>({
        id:item.id||item.bId,
        parcelId:item.parcelId||item.spatialEntityId,
        x:item.x,z:item.z,w:item.w,d:item.d,
        state:item.physicalState||item.state,
        infrastructure:item.infrastructure||''
      }));
      break;
    case 'poles':
      records=poles.map(pole=>Array.isArray(pole)
        ?{id:`pole:${Number(pole[0]).toFixed(2)}:${Number(pole[1]).toFixed(2)}`,
          x:Number(pole[0]),z:Number(pole[1]),variant:Number(pole[2]??0.2)}
        :{id:pole.id,x:pole.x,z:pole.z,
          variant:pole.variant??0.2,kind:pole.kind||'pole'});
      break;
    case 'transformers':
      records=transformers.map(item=>({
        id:item.id,district:item.district,status:item.status,
        capacity:item.capacity,connectedPoleId:item.connectedPoleId||''
      }));
      break;
    case 'trunk':
      records=wires.map(wire=>Array.isArray(wire)
        ?{id:`wire:${Number(wire[0]).toFixed(2)}:${Number(wire[2]).toFixed(2)}:${Number(wire[3]).toFixed(2)}:${Number(wire[5]).toFixed(2)}`,
          x1:Number(wire[0]),y1:Number(wire[1]??5.4),z1:Number(wire[2]),
          x2:Number(wire[3]),y2:Number(wire[4]??5.4),z2:Number(wire[5]),
          weight:Number(wire[6]??0.35),flags:Number(wire[7]??0),kind:'trunk'}
        :{id:wire.id,x1:wire.x1,y1:wire.y1,z1:wire.z1,x2:wire.x2,y2:wire.y2,z2:wire.z2,
          weight:wire.weight,kind:wire.kind||'trunk'});
      break;
    case 'drops':
      records=drops.map(drop=>({
        id:drop.id||drop.boxId,boxId:drop.boxId,poleId:drop.poleId||'',
        poleIndex:drop.poleIndex??null,state:drop.state||'connected',
        infrastructure:drop.infrastructure||'aerial',
        pole:drop.pole||null,ubox:drop.ubox||null
      }));
      break;
    case 'underground':
      records=drops.filter(drop=>drop.infrastructure==='underground')
        .map(drop=>({id:drop.id,boxId:drop.boxId,
          parcelId:drop.parcelId||'',state:drop.state||'connected',
          ubox:drop.ubox||null}));
      break;
    case 'logical-graph':
      records=(data.logicalGraph?.edges||[]).map(edge=>({
        id:edge.id,a:edge.a,b:edge.b,logical:true,kind:'logical'
      }));
      break;
    case 'water':
    case 'internet':{
      const service=layer==='water'?'water':'telecom';
      const network=data.infrastructure?.[service]||data.networks?.[service]||{};
      records=Object.values(network.edges||{}).map(edge=>({
        id:edge.id,a:edge.a,b:edge.b,kind:service,logical:false
      }));
      break;
    }
    case 'infringements':
      records=(data.audit?.conflicts||[]).map(item=>({
        id:item.id||item.type,type:item.type,
        verdict:item.verdict||'investigate',
        reason:item.reason||'',x:item.x,z:item.z
      }));
      break;
    default:
      records=[];
  }
  return{layer,id:layer,records};
}

function normalizeBounds(item){
  const b=asBounds(item);
  return b?{x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1}:null;
}

const api={
  IDENTITY_TYPES,ID_PREFIXES,canonicalId,parseCanonicalId,isCanonicalId,
  asBounds,boundsOverlap,overlapArea,containsPoint,containsBounds,sharedEdge,
  parcelsContiguous,buildElectricalModel,repairElectrical,disconnectServiceDrop,restoreServiceDrop,
  auditSpatial,preflightBuild,
  sanitizeTerritory,counts,identityIssues,exportLayer,classifyConflict
};

if(typeof window!=='undefined')window.SpatialSanitization=api;