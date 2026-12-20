// ISLA CERO — 27: WORLD SPATIAL DIRECTOR (WSD) — PLANIFICACIÓN URBANA, DISTRITOS, PARCELAS Y CONTROL ESPACIAL (Fases 1–7)
// Mapa maestro de los 4 distritos, parcelas urbanas, zonas protegidas (parques, canchas, playas, plazas),
// red vial protegida, validación obligatoria antes de construir, reservas simultáneas, ampliaciones,
// demolición, índice espacial por distrito, auditoría urbana completa y persistencia/migración en S.spatial.

const WSD={
  // FASE 2: Mapa Maestro de los 4 Distritos con límites geográficos exactos
  DISTRICTS:{
    barrio:{
      id:'barrio',name:'Barrio Sur',subtitle:'Residencial y Comercio Barrial',
      bounds:{x0:-38,x1:38,z0:-38,z1:38},ref:{x:0,z:0},
      area:76*76,connections:['ciudad','puerto'],
      zoningDefault:'residencial',allowedMixed:['comercial','institucional','recreativa']
    },
    ciudad:{
      id:'ciudad',name:'Distrito Central',subtitle:'Comercial, Financiero e Institucional',
      bounds:{x0:-38,x1:38,z0:-112,z1:-38},ref:{x:0,z:-76},
      area:76*74,connections:['barrio','playa'],
      zoningDefault:'comercial',allowedMixed:['residencial','institucional','recreativa']
    },
    puerto:{
      id:'puerto',name:'Zona Industrial',subtitle:'Puerto, Talleres y Logística',
      bounds:{x0:38,x1:104,z0:-38,z1:38},ref:{x:76,z:0},
      area:66*76,connections:['barrio','playa'],
      zoningDefault:'industrial',allowedMixed:['comercial','infraestructura']
    },
    playa:{
      id:'playa',name:'Costa Dorada',subtitle:'Turismo, Hoteles y Recreación',
      bounds:{x0:38,x1:104,z0:-112,z1:-38},ref:{x:76,z:-76},
      area:66*74,connections:['ciudad','puerto'],
      zoningDefault:'recreativa',allowedMixed:['comercial','residencial']
    }
  },

  // Espacios públicos y naturales PROTEGIDOS (nunca construibles)
  PROTECTED:[
    {id:'prot_cancha_sur',name:'Cancha Comunitaria Barrio Sur',district:'barrio',cat:'recreativa',x0:-31,x1:-21,z0:23.5,z1:30.0},
    {id:'prot_parque_sur',name:'Parque Comunitario Barrio Sur',district:'barrio',cat:'recreativa',x0:-32,x1:-20,z0:16.0,z1:22.2},
    {id:'prot_parque_civico',name:'Parque / Plaza Cívica Distrito Central',district:'ciudad',cat:'recreativa',x0:-33,x1:-19,z0:-71,z1:-57},
    {id:'prot_explanada_ayunt',name:'Explanada del Ayuntamiento',district:'ciudad',cat:'recreativa',x0:9,x1:27,z0:-44.8,z1:-41.0},
    {id:'prot_parque_costero',name:'Parque Paseo Costero',district:'playa',cat:'recreativa',x0:86,x1:89.5,z0:-86,z1:-70},
    {id:'prot_playa_malecon',name:'Malecón y Playa Costa Dorada',district:'playa',cat:'natural',x0:89.8,x1:112,z0:-112,z1:-38},
    {id:'prot_piscina_hotel',name:'Piscina Hotel Sol Dorado',district:'playa',cat:'recreativa',x0:48,x1:55,z0:-99,z1:-94},
    {id:'prot_patio_grua',name:'Patio de Carga y Grúas Puerto',district:'puerto',cat:'infraestructura',x0:94.6,x1:104,z0:-32,z1:20},
    {id:'prot_mar_caribe',name:'Mar Caribe',district:'puerto',cat:'natural',x0:103.5,x1:148,z0:-148,z1:76}
  ],

  // Red vial principal (calzadas asfaltadas protegidas — edificios pueden alinearse al borde de acera pero nunca invadir la calle)
  ROADS:[
    {id:'road_ns_west',name:'Avenida Oeste (N-S)',type:'avenida',lanes:2,speedLimit:70,direction:'bidireccional',condition:90,surface:'asfalto',x0:-3.6,x1:3.6,z0:-196,z1:124},
    {id:'road_ns_east',name:'Avenida Este (N-S)',type:'avenida',lanes:2,speedLimit:70,direction:'bidireccional',condition:90,surface:'asfalto',x0:72.4,x1:79.6,z0:-196,z1:124},
    {id:'road_ew_south',name:'Avenida Sur (E-O)',type:'avenida',lanes:2,speedLimit:70,direction:'bidireccional',condition:90,surface:'asfalto',x0:-136,x1:104,z0:-3.6,z1:3.6},
    {id:'road_ew_north',name:'Avenida Norte (E-O)',type:'avenida',lanes:2,speedLimit:70,direction:'bidireccional',condition:90,surface:'asfalto',x0:-136,x1:89,z0:-79.6,z1:-72.4}
  ],

  ROAD_TYPES:{
    autopista:{id:'autopista',name:'Autopista',category:'highway',width:14,lanes:4,speedLimit:100,surface:'asfalto',sidewalkWidth:0,signals:true},
    periferica:{id:'periferica',name:'Carretera Periférica',category:'peripheral',width:8,lanes:2,speedLimit:70,surface:'asfalto',sidewalkWidth:2,signals:true},
    avenida:{id:'avenida',name:'Avenida Principal',category:'avenue',width:11,lanes:4,speedLimit:70,surface:'asfalto',sidewalkWidth:2,signals:true},
    interurbana:{id:'interurbana',name:'Carretera Interurbana',category:'interurban',width:9,lanes:2,speedLimit:80,surface:'asfalto',sidewalkWidth:2,signals:true},
    rural:{id:'rural',name:'Carretera Rural',category:'rural',width:7,lanes:2,speedLimit:55,surface:'deteriorada',sidewalkWidth:1.5,signals:false},
    industrial:{id:'industrial',name:'Carretera Industrial',category:'industrial',width:10,lanes:2,speedLimit:60,surface:'deteriorada',sidewalkWidth:2,signals:true},
    comercial:{id:'comercial',name:'Calle Comercial',category:'street',width:8.5,lanes:2,speedLimit:45,surface:'asfalto',sidewalkWidth:2,signals:true},
    barrio:{id:'barrio',name:'Calle de Barrio',category:'street',width:7,lanes:2,speedLimit:35,surface:'deteriorada',sidewalkWidth:2,signals:false},
    residencial:{id:'residencial',name:'Calle Residencial',category:'street',width:5.5,lanes:1,speedLimit:25,surface:'tierra',sidewalkWidth:1.5,signals:false},
    peatonal:{id:'peatonal',name:'Zona Peatonal',category:'pedestrian',width:5,lanes:0,speedLimit:0,surface:'adoquin',sidewalkWidth:0,signals:false},
    carga:{id:'carga',name:'Area de Carga',category:'industrial',width:9,lanes:1,speedLimit:15,surface:'asfalto',sidewalkWidth:1.5,signals:false}
  },

  SURFACE_TYPES:{
    road:'calzada',sidewalk:'acera',parcel:'parcela',block:'manzana',
    protected:'zona_protegida',building:'edificio',exterior:'exterior',
    water:'agua',district:'distrito',street:'calle'
  },

  // Prioridades de ocupación espacial (impide conflictos antes de colocar entidades; nunca borra existentes)
  PRIORITY:{
    infraestructura_vial:1,
    servicios_esenciales:2,
    edificios_principales:3,
    viviendas_comercios:4,
    parques_publicos:5,
    decoracion_mobiliario:6
  },

  PARCEL_STATES:['disponible','libre','ocupada','protegida','reservada','en_construccion','bloqueada_temp'],

  topology:{nodes:{},edges:{},crosswalks:{},parking:{},entrances:{}},
  networks:{pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},
  infrastructure:{electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}},

  // Estado en memoria + índice espacial por distrito
  entities:{},       // id -> SpatialEntity
  parcels:{},        // parcelId -> Parcel
  index:{barrio:[],ciudad:[],puerto:[],playa:[]},
  rejectedBuilds:[],
  _inited:false,
  _utilitiesChecked:false,
  _barrioLayoutDependentsSynced:false,
  _networksRoadSignature:'',

  recordBuildFailure(req,result){
    const diagnostic=result.diagnostic||this.GRID.diagnostic(req,result.code,result.reason,result.conflictId);
    const entry={day:S.d||1,code:result.code,reason:result.reason,diagnostic};
    this.rejectedBuilds.push(entry);
    if(this.rejectedBuilds.length>50)this.rejectedBuilds.shift();
    return{ok:false,code:result.code,reason:result.reason,conflictId:result.conflictId||'',diagnostic};
  },

  ensure(){
    if(!S.spatial||typeof S.spatial!=='object')S.spatial=defaultSpatial();
    const sp=S.spatial;
    sp.version=Math.max(4,Number(sp.version)||1);
    sp.topology=Object.assign({nodes:{},edges:{},crosswalks:{},parking:{},entrances:{}},sp.topology||{});
    sp.networks=Object.assign({pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},sp.networks||{});
    sp.infrastructure=Object.assign({electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}},sp.infrastructure||{});
    if(!Array.isArray(sp.roadMutations))sp.roadMutations=[];
    this.topology=sp.topology;this.networks=sp.networks;this.infrastructure=sp.infrastructure;
    if(!sp.addresses||typeof sp.addresses!=='object')sp.addresses={};
    if(!sp.mutations||typeof sp.mutations!=='object')sp.mutations={version:0,history:[],subscriptions:{}};
    if(!sp.roadClosures||typeof sp.roadClosures!=='object')sp.roadClosures={};
    if(!sp.customBuildings)sp.customBuildings={};
    if(!sp.reservations)sp.reservations={};
    if(!Array.isArray(sp.demolished))sp.demolished=[];
    if(!sp.expansions)sp.expansions={};
    if(!Array.isArray(sp.history))sp.history=[];
    if(!sp.nextSeq||sp.nextSeq<1)sp.nextSeq=1;
    if(!this._inited){
      this._inited=true;
      this.buildParcelGrid();
      this.alignLegacyEntrances();
      this.syncExistingWorld();
      if(this.GRID&&this.GRID.restoreSaved)this.GRID.restoreSaved();
      this.restoreCustomBuildings();
      if(this.GRID&&this.GRID.ensureExistingUtilityBoxes)this.GRID.ensureExistingUtilityBoxes();
      if(!this._barrioLayoutDependentsSynced&&typeof applyBarrioLayoutDependents==='function'){
        applyBarrioLayoutDependents();
        this._barrioLayoutDependentsSynced=true;
      }
      this.rebuildTopology(true);
      this._legacyBCount=typeof B!=='undefined'?B.length:0;
    }
    if(!this._addingDistricts&&typeof B!=='undefined'&&this._legacyBCount!==B.length)this.refreshLegacyAccess();
    return sp;
  },

  // --- Utilidades geométricas ---
  boxFromCenter(x,z,w,d,margin){
    const m=margin||0;
    return {x0:x-w/2-m,x1:x+w/2+m,z0:z-d/2-m,z1:z+d/2+m};
  },

  boxesOverlap(a,b,pad){
    const p=pad||0;
    return (a.x0<b.x1+p)&&(a.x1+p>b.x0)&&(a.z0<b.z1+p)&&(a.z1+p>b.z0);
  },

  _spatialIndex:{cellSize:16,cells:{},signature:''},
  _routeCache:{},
  _routeAdjacency:{},
  _mutationListeners:{},

  rebuildSpatialIndex(force=false){
    this.ensure();
    if(!force&&this._spatialIndex.signature&&this._spatialIndex.version===S.spatial.mutations.version)
      return this._spatialIndex;
    const items=[...this.roadNetwork().map(item=>Object.assign({},item,{kind:'road'})),
      ...this.sidewalks().map(item=>Object.assign({},item,{kind:'sidewalk'})),
      ...Object.values(this.parcels||{}).map(item=>Object.assign({},item,{kind:'parcel'})),
      ...Object.values(this.entities||{}).map(item=>Object.assign({},item,{kind:'building'})),
      ...this.PROTECTED.map(item=>Object.assign({},item,{kind:'protected'}))];
    const signature=`${items.length}|${S.spatial.mutations.version}`;
    const cells={},size=this._spatialIndex.cellSize||16;
    for(const item of items){
      const bounds=item.bounds||item;
      if(![bounds.x0,bounds.x1,bounds.z0,bounds.z1].every(Number.isFinite))continue;
      const cx0=Math.floor(bounds.x0/size),cx1=Math.floor(bounds.x1/size);
      const cz0=Math.floor(bounds.z0/size),cz1=Math.floor(bounds.z1/size);
      for(let cx=cx0;cx<=cx1;cx++)for(let cz=cz0;cz<=cz1;cz++){
        const key=`${cx}:${cz}`;(cells[key]||(cells[key]=[])).push({id:item.id,kind:item.kind,ref:item});
      }
    }
    this._spatialIndex={cellSize:size,cells,signature,version:S.spatial.mutations.version};
    return this._spatialIndex;
  },

  queryNearby(x,z,radius=16,kind){
    const perf=typeof window!=='undefined'&&window.ISLA_PERFORMANCE;
    const started=perf?performance.now():0;
    this.rebuildSpatialIndex();
    const size=this._spatialIndex.cellSize||16,cx0=Math.floor((x-radius)/size),cx1=Math.floor((x+radius)/size);
    const cz0=Math.floor((z-radius)/size),cz1=Math.floor((z+radius)/size),found=[],seen=new Set();
    for(let cx=cx0;cx<=cx1;cx++)for(let cz=cz0;cz<=cz1;cz++){
      for(const item of this._spatialIndex.cells[`${cx}:${cz}`]||[]){
        if(seen.has(`${item.kind}:${item.id}`)||kind&&item.kind!==kind)continue;
        seen.add(`${item.kind}:${item.id}`);
        const b=item.ref.bounds||item.ref;
        const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);
        if(dx*dx+dz*dz<=radius*radius)found.push(item.ref);
      }
    }
    if(perf)perf.record('spatial.queryNearby',performance.now()-started);
    return found;
  },

  subscribeSpatialMutation(listener){
    if(typeof listener!=='function')return{ok:false,reason:'Listener invalido.'};
    const id=`sub_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    this._mutationListeners[id]=listener;
    return{ok:true,id,unsubscribe:()=>{delete this._mutationListeners[id]}};
  },

  notifySpatialMutation(change){
    this.ensure();
    const sp=S.spatial;
    sp.mutations.version=(Number(sp.mutations.version)||0)+1;
    const event=Object.assign({version:sp.mutations.version,day:S.d||1,timestamp:typeof Date!=='undefined'?Date.now():0},change||{});
    sp.mutations.history.unshift(event);if(sp.mutations.history.length>200)sp.mutations.history.length=200;
    if(sp.roadMutations)sp.roadMutations.unshift({op:event.type,roadId:event.roadId||'',event});
    this.invalidateRouteCache(event);
    if(['road_added','road_modified','building_added','building_expanded','building_demolished'].includes(event.type)){
      this.rebuildSpatialIndex(true);
    }
    for(const listener of Object.values(this._mutationListeners))listener(event);
    if(typeof window!=='undefined'&&typeof window.dispatchEvent==='function'&&typeof CustomEvent==='function'){
      window.dispatchEvent(new CustomEvent('wsd-spatial-mutation',{detail:event}));
    }
    if(['road_added','road_modified','building_added','building_expanded','building_demolished'].includes(event.type)&&typeof rebakeGround==='function')rebakeGround();
    return event;
  },

  invalidateRouteCache(event){
    const type=event&&event.type,roadId=event&&event.roadId;
    if(type==='road_closure'&&event.closed&&roadId){
      for(const [key,entry] of Object.entries(this._routeCache)){
        if(entry.route.roadIds&&entry.route.roadIds.includes(roadId))delete this._routeCache[key];
      }
      return;
    }
    if(type==='road_modified'&&roadId){
      for(const [key,entry] of Object.entries(this._routeCache)){
        if(!entry.route.ok||entry.route.roadIds&&entry.route.roadIds.includes(roadId))delete this._routeCache[key];
      }
      this._routeAdjacency={};
      return;
    }
    if(type==='road_added'){
      for(const [key,entry] of Object.entries(this._routeCache)){
        if(!entry.route.ok)delete this._routeCache[key];
      }
      this._routeAdjacency={};
      return;
    }
    if(type==='road_closure'&&!event.closed){
      this._routeCache={};
      return;
    }
  },

  districtForPoint(x,z){
    for(const d of Object.values(this.DISTRICTS)){
      const b=d.bounds;
      if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return d.id;
    }
    return null;
  },

  insideDistrict(box,distId){
    const d=this.DISTRICTS[distId];
    if(!d)return false;
    const b=d.bounds;
    return box.x0>=b.x0&&box.x1<=b.x1&&box.z0>=b.z0&&box.z1<=b.z1;
  },

  nearestRoadDist(x,z){
    let best=1e9;
    for(const r of this.ROADS){
      const dx=x<r.x0?r.x0-x:x>r.x1?x-r.x1:0;
      const dz=z<r.z0?r.z0-z:z>r.z1?z-r.z1:0;
      const d=Math.hypot(dx,dz);
      if(d<best)best=d;
    }
    return +best.toFixed(2);
  },

  roadNetwork(){
    const regional=typeof WORLD_EXP!=='undefined'&&Array.isArray(WORLD_EXP.REGIONAL_ROADS)
      ?WORLD_EXP.REGIONAL_ROADS:[];
    const roads=this.ROADS.slice();
    for(const road of regional)if(!roads.some(item=>item.id===road.id))roads.push(road);
    return roads.map(road=>this.normalizeRoad(road));
  },

  roadLanes(road){
    if(!road)return[];
    const lanes=Math.max(0,Number(road.lanes)||0);
    if(!lanes)return[];
    const axis=road.axis||((road.x1-road.x0)>=(road.z1-road.z0)?'x':'z');
    const effW=Number(road.effectiveWidth)||Number(road.width)||(axis==='x'?(road.z1-road.z0):(road.x1-road.x0));
    const laneW=+(effW/lanes).toFixed(2);
    const center=axis==='x'?(road.z0+road.z1)/2:(road.x0+road.x1)/2;
    const halfW=effW/2;
    const out=[];
    for(let i=0;i<lanes;i++){
      const offset=+(-halfW+(i+.5)*laneW).toFixed(2);
      const lo=+(center-halfW+i*laneW).toFixed(2);
      const hi=+(center-halfW+(i+1)*laneW).toFixed(2);
      let dir=road.oneWayDir||1;
      if(lanes>1&&road.direction!=='unidireccional'){
        dir=axis==='x'?(offset>=0?1:-1):(offset<0?1:-1);
      }
      out.push({
        id:`${road.id}_lane_${i}`,
        roadId:road.id,
        index:i,
        axis,
        dir,
        centerOffset:offset,
        width:laneW,
        bounds:axis==='x'?{x0:road.x0,x1:road.x1,z0:lo,z1:hi}:{x0:lo,x1:hi,z0:road.z0,z1:road.z1}
      });
    }
    return out;
  },

  alleys(){
    const list=typeof ALY!=='undefined'&&Array.isArray(ALY)?ALY:[];
    return list.map((a,i)=>{
      const x0=Math.min(a[0],a[2]),x1=Math.max(a[0],a[2]);
      const z0=Math.min(a[1],a[3]),z1=Math.max(a[1],a[3]);
      const dx=+(x1-x0).toFixed(2),dz=+(z1-z0).toFixed(2);
      const axis=dx>=dz?'x':'z';
      return{
        id:`alley_${i+1}`,
        name:`Callejón Peatonal ${i+1}`,
        kind:'alley',
        surfaceType:this.SURFACE_TYPES.sidewalk,
        axis,
        width:axis==='x'?dz:dx,
        x0,x1,z0,z1
      };
    });
  },

  normalizeRoad(road){
    if(!road)return null;
    const type=this.ROAD_TYPES[road.type]||this.ROAD_TYPES.avenida;
    const hasBounds=Number.isFinite(road.x0)&&Number.isFinite(road.x1)&&Number.isFinite(road.z0)&&Number.isFinite(road.z1);
    const dx=hasBounds?Math.abs(road.x1-road.x0):0;
    const dz=hasBounds?Math.abs(road.z1-road.z0):0;
    const axis=hasBounds?(dx>=dz?'x':'z'):(road.axis||'x');
    const effectiveWidth=hasBounds&&dx>0&&dz>0?+(axis==='x'?dz:dx).toFixed(2):(Number(road.width)||type.width);
    const lanes=Number.isFinite(road.lanes)?road.lanes:type.lanes;
    const laneWidth=lanes>0?+(effectiveWidth/lanes).toFixed(2):effectiveWidth;
    const direction=road.direction||(lanes===1?'unidireccional':'bidireccional');
    const normalized=Object.assign({},type,road,{
      kind:'road',
      surfaceType:this.SURFACE_TYPES.road,
      name:road.name||type.name,
      type:road.type||type.id,
      axis,
      width:effectiveWidth,
      effectiveWidth,
      lanes,
      laneWidth,
      speedLimit:Number.isFinite(road.speedLimit)?road.speedLimit:type.speedLimit,
      direction,
      surface:road.surface||type.surface,
      sidewalkWidth:Number.isFinite(road.sidewalkWidth)?road.sidewalkWidth:type.sidewalkWidth
    });
    normalized.laneSpecs=hasBounds?this.roadLanes(normalized):[];
    return normalized;
  },

  roadAt(x,z){
    return this.roadNetwork().find(road=>x>=road.x0&&x<=road.x1&&z>=road.z0&&z<=road.z1)||null;
  },

  isRoadClosed(roadId){
    this.ensure();
    const closure=S.spatial.roadClosures&&S.spatial.roadClosures[roadId];
    return !!(closure&&(!Number.isFinite(closure.until)||closure.until>=(typeof tm==='number'?tm:0)));
  },

  setRoadClosed(roadId,closed,reason='',until=null){
    this.ensure();
    const road=this.roadNetwork().find(item=>item.id===roadId);
    if(!road)return{ok:false,reason:`Via inexistente: ${roadId}`};
    if(closed)S.spatial.roadClosures[roadId]={reason:reason||'Cierre vial',until:Number.isFinite(until)?until:null};
    else delete S.spatial.roadClosures[roadId];
    S.spatial.topology._revision=(Number(S.spatial.topology._revision)||0)+1;
    this.notifySpatialMutation({type:'road_closure',roadId,closed:!!closed,reason});
    return{ok:true,roadId,closed:!!closed};
  },

  nearestCrosswalk(x,z,radius=30){
    this.ensure();
    this.rebuildTopology();
    let best=null;
    for(const crosswalk of Object.values(this.topology.crosswalks||{})){
      const g=crosswalk.geometry,cx=(g.x0+g.x1)/2,cz=(g.z0+g.z1)/2;
      const distance=Math.hypot(cx-x,cz-z);
      if(distance<=radius&&(!best||distance<best.distance))best={...crosswalk,distance:+distance.toFixed(2)};
    }
    return best;
  },

  sidewalkAt(x,z){
    if(this.roadAt(x,z))return null;
    return this.sidewalks().find(sidewalk=>x>=sidewalk.x0&&x<=sidewalk.x1&&z>=sidewalk.z0&&z<=sidewalk.z1)||null;
  },

  sidewalks(){
    const result=[];
    for(const road of this.roadNetwork()){
      const sidewalkWidth=Math.max(.5,Number(road.sidewalkWidth)||2);
      const horizontal=(road.x1-road.x0)>=(road.z1-road.z0);
      if(horizontal){
        result.push(
          {id:`${road.id}_side_n`,name:`Acera de ${road.name}`,kind:'sidewalk',surfaceType:this.SURFACE_TYPES.sidewalk,frontSide:'south',road,
            x0:road.x0,x1:road.x1,z0:road.z1,z1:road.z1+sidewalkWidth},
          {id:`${road.id}_side_s`,name:`Acera de ${road.name}`,kind:'sidewalk',surfaceType:this.SURFACE_TYPES.sidewalk,frontSide:'north',road,
            x0:road.x0,x1:road.x1,z0:road.z0-sidewalkWidth,z1:road.z0}
        );
      }else{
        result.push(
          {id:`${road.id}_side_e`,name:`Acera de ${road.name}`,kind:'sidewalk',surfaceType:this.SURFACE_TYPES.sidewalk,frontSide:'west',road,
            x0:road.x1,x1:road.x1+sidewalkWidth,z0:road.z0,z1:road.z1},
          {id:`${road.id}_side_w`,name:`Acera de ${road.name}`,kind:'sidewalk',surfaceType:this.SURFACE_TYPES.sidewalk,frontSide:'east',road,
            x0:road.x0-sidewalkWidth,x1:road.x0,z0:road.z0,z1:road.z1}
        );
      }
    }
    return result;
  },

  classifySurfaceAt(x,z){
    this.ensure();
    const district=this.districtForPoint(x,z)||'exterior';
    const building=typeof this.entities==='object'
      ?Object.values(this.entities).find(entity=>entity&&entity.bounds&&
        x>=entity.bounds.x0&&x<=entity.bounds.x1&&z>=entity.bounds.z0&&z<=entity.bounds.z1)||null
      :null;
    const protectedArea=this.PROTECTED.find(zone=>x>=zone.x0&&x<=zone.x1&&z>=zone.z0&&z<=zone.z1)||null;
    const sidewalk=this.sidewalkAt(x,z);
    const road=this.roadAt(x,z);
    const parcel=this.parcelAt(x,z);
    let primary='exterior',kind=this.SURFACE_TYPES.exterior,name='Exterior';
    if(building){primary='building';kind=this.SURFACE_TYPES.building;name=building.name||building.id}
    else if(protectedArea){primary='protected';kind=this.SURFACE_TYPES.protected;name=protectedArea.name}
    else if(sidewalk){primary='sidewalk';kind=this.SURFACE_TYPES.sidewalk;name=sidewalk.name}
    else if(road){primary='road';kind=this.SURFACE_TYPES.road;name=road.name}
    else if(parcel){primary='parcel';kind=this.SURFACE_TYPES.parcel;name=parcel.id}
    else if(district!=='exterior'){primary='district';kind=this.SURFACE_TYPES.district;name=this.DISTRICTS[district]?.name||district}
    return{
      x:+x,y:0,z:+z,primary,kind,name,district,
      building,protectedArea,sidewalk,road,parcel,
      isBuilding:!!building,isProtected:!!protectedArea,isSidewalk:!!sidewalk,
      isRoad:!!road,isParcel:!!parcel,isExterior:primary==='exterior',
      drivable:!!road&&(road.type==='peatonal'?false:road.lanes>0),
      pedestrian:true
    };
  },

  isDrivablePoint(x,z){return this.classifySurfaceAt(x,z).drivable},
  isPedestrianPoint(x,z){return this.classifySurfaceAt(x,z).pedestrian},
  isSidewalkPoint(x,z){return !!this.sidewalkAt(x,z)},
  isRoadPoint(x,z){return !!this.roadAt(x,z)},
  isParcelPoint(x,z){return !!this.parcelAt(x,z)},

  rebuildTopology(force=false){
    this.ensure();
    const sp=S.spatial;
    const roads=this.roadNetwork();
    const roadSignature=roads.map(r=>[r.id,r.x0,r.x1,r.z0,r.z1,r.sidewalkWidth].join(':')).join('|');
    if(!force&&!this._accessDirty&&sp.topology._roadSignature===roadSignature){
      this.topology=sp.topology;
      if(this._networksRoadSignature!==roadSignature)this.rebuildNetworks();
      return sp.topology;
    }
    const revision=(Number(sp.topology._revision)||0)+1;
    const nodes={},edges={},crosswalks={},lanes={},alleys={},parking=Object.assign({},sp.topology.parking||{}),entrances={};
    const addNode=(x,z,kind,relations)=>{
      const id=`node_${Math.round(x*10)}_${Math.round(z*10)}`;
      if(!nodes[id])nodes[id]={id,kind,x:+x.toFixed(2),z:+z.toFixed(2),relations:relations||[]};
      return nodes[id];
    };
    const addEdge=(a,b,kind,properties)=>{
      if(!a||!b||a.id===b.id)return;
      const id=`edge_${a.id}_${b.id}_${kind}`;
      edges[id]={id,a:a.id,b:b.id,kind,distance:+Math.hypot(a.x-b.x,a.z-b.z).toFixed(2),properties:properties||{}};
    };
    // Split every axis at its junctions before emitting edges.
    const axis=box=>{
      const horizontal=box.x1-box.x0>=box.z1-box.z0;
      const at=horizontal?(box.z0+box.z1)/2:(box.x0+box.x1)/2;
      const lo=horizontal?box.x0:box.z0,hi=horizontal?box.x1:box.z1;
      const points=new Map();
      const insert=(value,kind,relations)=>{
        const t=Math.max(lo,Math.min(hi,value));
        const node=addNode(horizontal?t:at,horizontal?at:t,kind,relations);
        if(kind==='intersection')node.kind=kind;
        points.set(node.id,node);
        return node;
      };
      const ordered=()=>[...points.values()].sort((a,b)=>horizontal?a.x-b.x:a.z-b.z);
      return{box,horizontal,at,lo,hi,insert,ordered};
    };
    const junctions=(axes,visit)=>{
      for(const h of axes.filter(a=>a.horizontal)){
        for(const v of axes.filter(a=>!a.horizontal)){
          if(v.at>=h.lo&&v.at<=h.hi&&h.at>=v.lo&&h.at<=v.hi)visit(h,v);
        }
      }
    };
    const streets=roads.map(axis),walks=this.sidewalks().map(axis);
    junctions(streets,(h,v)=>{
      const ids=[h.box.id,v.box.id];
      h.insert(v.at,'intersection',ids);
      v.insert(h.at,'intersection',ids);
    });
    for(const line of streets){
      const road=line.box,roadId=road.id;
      const laneSpecs=Array.isArray(road.laneSpecs)&&road.laneSpecs.length?road.laneSpecs:this.roadLanes(road);
      for(const ln of laneSpecs)lanes[ln.id]=ln;
      for(const t of [line.lo,line.hi])line.insert(t,'road_endpoint',[roadId]);
      const list=line.ordered();
      for(let i=1;i<list.length;i++){
        const a=list[i-1],b=list[i];
        addEdge(a,b,'vehicle',{
          roadId,roadType:road.type,lanes:road.lanes,direction:road.direction,speedLimit:road.speedLimit,
          laneIds:laneSpecs.map(l=>l.id),
          directedLanes:laneSpecs.map(l=>({id:l.id,dir:l.dir,centerOffset:l.centerOffset,width:l.width}))
        });
        addEdge(a,b,'emergency',{roadId,restricted:false});
        addEdge(a,b,'publicTransport',{roadId,stops:[]});
      }
    }
    junctions(walks,(h,v)=>{
      const ids=[h.box.id,v.box.id];
      h.insert(v.at,'sidewalk_node',ids);
      v.insert(h.at,'sidewalk_node',ids);
    });
    // A crossing belongs to the street being crossed, not the one followed.
    for(const line of walks){
      const walk=line.box,roadId=walk.road.id;
      for(const t of [line.lo,line.hi]){
        const end=line.insert(t,'sidewalk_node',[roadId,walk.id]);
        const street=streets.find(a=>a.box.id===roadId);
        const tip=street.ordered().find(n=>line.horizontal?n.x===t:n.z===t);
        if(tip){
          const endCrossId=`cross_end_${walk.id}_${Math.round(t*10)}`;
          const rdW=line.horizontal?(walk.road.z1-walk.road.z0):(walk.road.x1-walk.road.x0);
          const swW=Math.max(.5,Number(walk.road.sidewalkWidth)||2);
          crosswalks[endCrossId]={
            id:endCrossId,kind:'crosswalk',roadIds:[roadId],
            geometry:this.boxFromCenter(tip.x,tip.z,line.horizontal?1.6:(rdW+swW*2),line.horizontal?(rdW+swW*2):1.6,0),
            accessible:true
          };
          addEdge(end,tip,'pedestrian',{sidewalkId:walk.id,roadId,crosswalk:true,crosswalkId:endCrossId});
        }
      }
      for(const street of streets){
        if(street.horizontal===line.horizontal||street.at<=line.lo||street.at>=line.hi||
          line.at<street.lo||line.at>street.hi)continue;
        const id='cross_'+walk.id+'_'+street.box.id;
        const width=line.horizontal?street.box.x1-street.box.x0:street.box.z1-street.box.z0;
        const mid=line.insert(street.at,'intersection',[walk.id,street.box.id]);
        crosswalks[id]={id,kind:'crosswalk',roadIds:[roadId,street.box.id],
          geometry:this.boxFromCenter(mid.x,mid.z,line.horizontal?width:1.6,line.horizontal?1.6:width,0),accessible:true};
      }
    }
    for(const entity of Object.values(this.entities)){
      const b=entity.ref;
      if(!b?.int||b.int.openAir)continue;
      const plan=entity.sitePlan,legacy=entity.legacyAccess;
      const line=walks.find(a=>a.box.id===(plan?.frontage?.id||legacy?.sidewalkId));
      const door=this.INT.doorForBuilding(b);
      const x=b.x+door.x,z=b.z+door.z;
      const id='entr_'+entity.id;
      const entry=entrances[id]={id,kind:'entrance',parcelId:entity.parcelId,buildingId:entity.id,
        interiorId:b.int.id,geometry:this.boxFromCenter(x,z,1,1,0),accessible:false};
      if(!line)continue;
      const path=legacy?.path||[],last=path.at(-1)||{x,z};
      const walk=line.box,roadId=walk.road.id;
      const join=line.insert(line.horizontal?last.x:last.z,'sidewalk_node',[walk.id]);
      const threshold=addNode(x,z,'door',[entity.id]);
      const inside=addNode(x-Math.sign(door.x)*.85,z-Math.sign(door.z)*.85,'interior',[b.int.id]);
      addEdge(threshold,inside,'interior',{buildingId:entity.id});
      let prev=threshold;
      entry.path=[threshold];
      for(let i=0;i<path.length;i++){
        const p=path[i],a=path[i-1],c=path[i+1];
        if(a&&c&&(a.x===c.x||a.z===c.z))continue;
        const next=addNode(p.x,p.z,'access',[entity.id]);
        entry.path.push(next);
        addEdge(prev,next,'pedestrian',{roadId,buildingId:entity.id});
        prev=next;
      }
      addEdge(prev,join,'pedestrian',{roadId,buildingId:entity.id});
      entry.path.push(join);
      Object.assign(entry,{accessible:true,nodeId:threshold.id,frontageId:walk.id,roadId});
      const address=sp.addresses[entity.id];
      if(address)Object.assign(address,{entranceId:id,frontageId:walk.id,roadId,street:walk.road.name,
        address:walk.road.name+' '+address.number+', '+address.districtName});
    }
    for(const line of walks){
      const list=line.ordered(),walk=line.box;
      for(let i=1;i<list.length;i++){
        const a=list[i-1],b=list[i];
        const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
        const crossed=roads.find(r=>r.id!==walk.road.id&&mx>r.x0&&mx<r.x1&&mz>r.z0&&mz<r.z1);
        let crossId=null;
        if(crossed){
          crossId=`cross_${walk.id}_${crossed.id}`;
          if(!crosswalks[crossId]){
            const w=Math.max(1.6,Math.abs(b.x-a.x));
            const d=Math.max(1.6,Math.abs(b.z-a.z));
            crosswalks[crossId]={id:crossId,kind:'crosswalk',roadIds:[walk.road.id,crossed.id],
              geometry:this.boxFromCenter(mx,mz,w,d,0),accessible:true};
          }else{
            const g=crosswalks[crossId].geometry;
            g.x0=Math.min(g.x0,Math.min(a.x,b.x)-.6);
            g.x1=Math.max(g.x1,Math.max(a.x,b.x)+.6);
            g.z0=Math.min(g.z0,Math.min(a.z,b.z)-.6);
            g.z1=Math.max(g.z1,Math.max(a.z,b.z)+.6);
          }
        }
        addEdge(a,b,'pedestrian',{sidewalkId:walk.id,roadId:crossed?.id||walk.road.id,crosswalk:!!crossed,crosswalkId:crossId,accessible:true});
      }
    }
    // Integrar los callejones peatonales (ALY) como vías peatonales independientes conectadas a las aceras cercanas
    const sidewalkNodes=Object.values(nodes).filter(n=>n.kind==='sidewalk_node'||n.kind==='intersection');
    for(const alley of this.alleys()){
      const horizontal=alley.axis==='x';
      const midX=+((alley.x0+alley.x1)/2).toFixed(2);
      const midZ=+((alley.z0+alley.z1)/2).toFixed(2);
      const nStart=addNode(horizontal?alley.x0:midX,horizontal?midZ:alley.z0,'alley_node',[alley.id]);
      const nMid=addNode(midX,midZ,'alley_node',[alley.id]);
      const nEnd=addNode(horizontal?alley.x1:midX,horizontal?midZ:alley.z1,'alley_node',[alley.id]);
      addEdge(nStart,nMid,'pedestrian',{alleyId:alley.id,alley:true,accessible:true});
      addEdge(nMid,nEnd,'pedestrian',{alleyId:alley.id,alley:true,accessible:true});
      const connected=[];
      for(const endNode of [nStart,nEnd]){
        let best=null,bestDist=Infinity;
        for(const swNode of sidewalkNodes){
          const d=Math.hypot(swNode.x-endNode.x,swNode.z-endNode.z);
          if(d<bestDist){bestDist=d;best=swNode}
        }
        if(best&&bestDist<=28){
          addEdge(endNode,best,'pedestrian',{alleyId:alley.id,alley:true,accessible:true});
          connected.push(best.id);
        }
      }
      alleys[alley.id]={...alley,nodeIds:[nStart.id,nMid.id,nEnd.id],connectedSidewalkNodes:connected,accessible:connected.length>0};
    }
    this._accessDirty=false;
    this._routeCache={};
    sp.topology={nodes,edges,crosswalks,lanes,alleys,parking,entrances,_roadSignature:roadSignature,_revision:revision};
    this.topology=sp.topology;
    this.rebuildNetworks();
    this.rebuildInfrastructure();
    return sp.topology;
  },

  rebuildNetworks(){
    this.ensure();
    const sp=S.spatial,topology=sp.topology||{};
    const networks={
      pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},
      publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}
    };
    for(const [id,edge] of Object.entries(topology.edges||{})){
      const network=networks[edge.kind];
      if(!network)continue;
      network.edges[id]=edge;
      network.nodes[edge.a]=topology.nodes[edge.a];
      network.nodes[edge.b]=topology.nodes[edge.b];
    }
    sp.networks=networks;
    this.networks=networks;
    this._networksRoadSignature=this.topology._roadSignature||'';
    return sp.networks;
  },

  rebuildInfrastructure(){
    this.ensure();
    const sp=S.spatial,roads=this.roadNetwork();
    const infrastructure={electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}};
    for(const road of roads){
      const cx=(road.x0+road.x1)/2,cz=(road.z0+road.z1)/2;
      for(const [service,network] of Object.entries(infrastructure)){
        const id=`${service}_${road.id}`;
        network.nodes[id]={id,kind:`${service}_connection`,roadId:road.id,x:+cx.toFixed(2),z:+cz.toFixed(2),available:true};
      }
    }
    for(const parcel of Object.values(this.parcels||{})){
      if(!parcel||!parcel.bounds)continue;
      const frontage=this.parcelFrontage(parcel);
      if(!frontage)continue;
      for(const [service,network] of Object.entries(infrastructure)){
        const propertyId=`${service}_${parcel.id}`;
        const roadNodeId=`${service}_${frontage.road.id}`;
        network.nodes[propertyId]={id:propertyId,kind:`${service}_service`,parcelId:parcel.id,x:+parcel.x.toFixed(2),z:+parcel.z.toFixed(2),available:true};
        network.edges[`edge_${roadNodeId}_${propertyId}`]={id:`edge_${roadNodeId}_${propertyId}`,a:roadNodeId,b:propertyId,kind:'service_connection',distance:Math.hypot(parcel.x-frontage.road.x0,parcel.z-frontage.road.z0)};
      }
    }
    sp.infrastructure=infrastructure;
    this.infrastructure=infrastructure;
    return infrastructure;
  },

  assignAddress(propertyId,config){
    this.ensure();
    const entity=this.entities[propertyId]||null;
    const parcel=propertyId&&this.parcels[propertyId]?this.parcels[propertyId]
      :(entity&&entity.parcelId&&this.parcels[entity.parcelId])||null;
    if(!parcel&&!entity)return{ok:false,reason:'Propiedad o parcela inexistente.'};
    const box=entity&&entity.bounds||parcel&&parcel.bounds||null;
    if(!box)return{ok:false,reason:'Propiedad sin geometria verificable.'};
    const frontage=parcel?this.parcelFrontage(parcel):null;
    const road=frontage&&frontage.road||this.roadAt((box.x0+box.x1)/2,(box.z0+box.z1)/2);
    const district=entity&&entity.district||parcel&&parcel.district||this.districtForPoint((box.x0+box.x1)/2,(box.z0+box.z1)/2)||'exterior';
    const districtName=this.DISTRICTS[district]&&this.DISTRICTS[district].name||district;
    const existing=S.spatial.addresses[propertyId];
    let number=existing&&existing.number;
    if(!Number.isFinite(Number(number))){
      number=Math.max(1,Math.round(10+Math.abs((box.x0+box.z0)*2)%890));
    }
    const street=road&&road.name||config&&config.street||'Calle sin clasificar';
    const address={id:`addr_${propertyId}`,propertyId,parcelId:parcel&&parcel.id||'',buildingId:entity&&entity.id||propertyId,
      street,number:Number(number),district, districtName, address:`${street} ${number}, ${districtName}`,
      coordinates:{x:+((box.x0+box.x1)/2).toFixed(2),z:+((box.z0+box.z1)/2).toFixed(2)},
      frontageId:frontage&&frontage.id||'',roadId:road&&road.id||'',entranceId:`entr_${parcel&&parcel.id||propertyId}`,
      stable:existing?!!existing.stable:true};
    S.spatial.addresses[propertyId]=address;
    this.notifySpatialMutation({type:'address_assigned',entityId:propertyId,parcelId:address.parcelId,address:address.address});
    return{ok:true,address};
  },

  getAddress(propertyId){this.ensure();return S.spatial.addresses[propertyId]||null},
  resolveAddress(addressText){
    this.ensure();
    const needle=String(addressText||'').trim().toLowerCase();
    if(!needle)return null;
    return Object.values(S.spatial.addresses).find(address=>
      address.address.toLowerCase()===needle||address.id.toLowerCase()===needle)||null;
  },

  setInfrastructureStatus(service,parcelId,available,reason=''){
    this.ensure();
    if(!this.infrastructure[service])return{ok:false,reason:`Servicio desconocido: ${service}`};
    const network=this.infrastructure[service];
    const nodeId=`${service}_${parcelId}`,node=network.nodes[nodeId];
    if(!node)return{ok:false,reason:'La propiedad no tiene conexion verificada.'};
    node.available=!!available;node.reason=reason||'';node.updatedDay=S.d||1;
    this.notifySpatialMutation({type:'infrastructure_changed',service,parcelId,available:!!available,reason});
    return{ok:true,node};
  },

  hierarchyAt(x,z){
    this.ensure();
    const districtId=this.districtForPoint(x,z)||'exterior';
    const district=districtId==='exterior'?null:this.DISTRICTS[districtId];
    const parcel=this.parcelAt(x,z);
    const block=parcel&&parcel.blockId&&this.GRID.blocks[parcel.blockId]?this.GRID.blocks[parcel.blockId]:null;
    const entity=Object.values(this.entities).find(item=>item.bounds&&
      x>=item.bounds.x0&&x<=item.bounds.x1&&z>=item.bounds.z0&&z<=item.bounds.z1)||null;
    const interior=entity?Object.values(this.INT.interiors).find(item=>item.buildingId===entity.id)||null:null;
    return{
      district:district?{id:district.id,name:district.name,bounds:district.bounds}:null,
      block:block?{id:block.id,name:block.name,bounds:block.bounds}:null,
      parcel:parcel?{id:parcel.id,status:parcel.status,zoning:parcel.zoning,bounds:parcel.bounds}:null,
      building:entity?{id:entity.id,name:entity.name,bounds:entity.bounds,h:entity.h}:null,
      floor:interior?{id:`flr_${interior.id}`,buildingId:entity.id,rooms:interior.rooms||[]}:null,
      room:interior?((interior.rooms||[]).find(room=>x>=room.x0&&x<=room.x1&&z>=room.z0&&z<=room.z1)||null):null,
      object:null
    };
  },

  findRoute(from,to,mode='pedestrian'){
    const request=this.beginRouteSearch(from,to,mode);
    if(request.done)return request.route;
    let result;
    do{result=this.advanceRouteSearch(request.search,256)}while(!result.done);
    return result.route;
  },

  beginRouteSearch(from,to,mode='pedestrian'){
    this.ensure();
    this.rebuildTopology();
    const network=this.networks&&this.networks[mode];
    if(!network)return{done:true,route:{ok:false,mode,reason:`Red no disponible: ${mode}`,path:[],roadIds:[]}};
    const nodes=Object.values(network.nodes||{});
    const crossesRoad=(px,pz,nx,nz)=>{
      if(mode!=='pedestrian'||typeof this.roadAt!=='function')return false;
      if(this.roadAt(px,pz))return false;
      const dist=Math.hypot(nx-px,nz-pz);
      if(dist<.5)return false;
      const steps=Math.min(12,Math.max(2,Math.ceil(dist/1.5)));
      for(let i=1;i<steps;i++){
        const t=i/steps;
        if(this.roadAt(px+(nx-px)*t,pz+(nz-pz)*t))return true;
      }
      return false;
    };
    const nearest=point=>{
      let best=null,bestScore=Infinity;
      for(const node of nodes){
        const dx=node.x-point.x,dz=node.z-point.z,distSq=dx*dx+dz*dz;
        if(distSq>=bestScore)continue;
        const score=distSq+(crossesRoad(point.x,point.z,node.x,node.z)?400:0);
        if(score<bestScore){best=node;bestScore=score}
      }
      return best;
    };
    const start=nearest(from),goal=nearest(to);
    if(!start||!goal)return{done:true,route:{ok:false,mode,reason:'No existen nodos navegables',path:[],roadIds:[]}};
    const key=`${mode}:${start.id}:${goal.id}`,cached=this._routeCache[key],now=Date.now();
    if(cached&&cached.expiresAt>now)return{done:true,route:this.routeForRequest(cached.route,from,to)};
    if(cached)delete this._routeCache[key];
    let graph=this._routeAdjacency[mode];
    if(!graph||graph.network!==network){
      const adjacency=new Map();
      for(const nodeId of Object.keys(network.nodes||{}))adjacency.set(nodeId,[]);
      for(const edge of Object.values(network.edges||{})){
        if(!adjacency.has(edge.a)||!adjacency.has(edge.b))continue;
        const na=network.nodes[edge.a],nb=network.nodes[edge.b];
        const cost=na&&nb?Math.max(.1,Math.hypot(nb.x-na.x,nb.z-na.z)):1;
        const roadId=edge.properties&&edge.properties.roadId||edge.roadId||'';
        adjacency.get(edge.a).push({id:edge.b,roadId,cost});
        adjacency.get(edge.b).push({id:edge.a,roadId,cost});
      }
      graph=this._routeAdjacency[mode]={network,adjacency};
    }
    const gScore=new Map([[start.id,0]]);
    const fStart=Math.hypot(goal.x-start.x,goal.z-start.z);
    const search={key,mode,from:{x:from.x,z:from.z},to:{x:to.x,z:to.z},network,adjacency:graph.adjacency,
      startId:start.id,goalId:goal.id,goalNode:goal,open:[{id:start.id,f:fStart}],gScore,
      closed:new Set(),previous:new Map(),previousRoad:new Map()};
    return{done:false,search};
  },

  routeForRequest(route,from,to){
    return Object.assign({},route,{start:{x:from.x,z:from.z},goal:{x:to.x,z:to.z}});
  },

  cacheRoute(key,route){
    this._routeCache[key]={route,expiresAt:Date.now()+(route.ok?30000:5000)};
    const keys=Object.keys(this._routeCache);
    while(keys.length>512)delete this._routeCache[keys.shift()];
    return route;
  },

  advanceRouteSearch(search,maxExpansions=64){
    if(!search)return{done:true,route:{ok:false,reason:'Busqueda de ruta invalida.',path:[],roadIds:[]}};
    let expanded=0;
    const goalNode=search.goalNode;
    while(search.open.length&&expanded<maxExpansions){
      let bestIdx=0;
      for(let i=1;i<search.open.length;i++){
        if(search.open[i].f<search.open[bestIdx].f)bestIdx=i;
      }
      const entry=search.open.splice(bestIdx,1)[0];
      const id=entry.id;
      if(search.closed.has(id))continue;
      search.closed.add(id);
      expanded++;
      if(id===search.goalId){
        const ids=[],roadIds=new Set();let current=id;
        while(current){
          ids.unshift(current);
          if(current===search.startId)break;
          const roadId=search.previousRoad.get(current);if(roadId)roadIds.add(roadId);
          current=search.previous.get(current);
        }
        const route={ok:true,mode:search.mode,start:search.from,goal:search.to,
          path:ids.map(nodeId=>search.network.nodes[nodeId]).filter(Boolean),roadIds:Array.from(roadIds)};
        this.cacheRoute(search.key,route);
        return{done:true,route:this.routeForRequest(route,search.from,search.to),expanded};
      }
      const curG=search.gScore.get(id)??0;
      for(const edge of search.adjacency.get(id)||[]){
        if(edge.roadId&&this.isRoadClosed(edge.roadId)||search.closed.has(edge.id))continue;
        const nextG=curG+(edge.cost||1);
        const prevG=search.gScore.get(edge.id);
        if(prevG!==undefined&&nextG>=prevG)continue;
        search.gScore.set(edge.id,nextG);
        search.previous.set(edge.id,id);
        if(edge.roadId)search.previousRoad.set(edge.id,edge.roadId);
        const nextNode=search.network.nodes[edge.id];
        const h=nextNode&&goalNode?Math.hypot(goalNode.x-nextNode.x,goalNode.z-nextNode.z):0;
        search.open.push({id:edge.id,f:nextG+h});
      }
    }
    if(search.open.length)return{done:false,expanded};
    const route={ok:false,mode:search.mode,reason:'No existe ruta conectada',path:[],roadIds:[]};
    this.cacheRoute(search.key,route);
    return{done:true,route,expanded};
  },

  validateSpatialAction(entityOrKind,action,x,z){
    const kind=typeof entityOrKind==='string'?entityOrKind:(entityOrKind&&entityOrKind.category)||'generic';
    const surface=this.classifySurfaceAt(x,z);
    const rules={
      vehicle:{road:true,sidewalk:false,parcel:false,building:false,protected:false},
      pedestrian:{road:true,sidewalk:true,parcel:true,building:true,protected:true},
      construction:{road:false,sidewalk:false,parcel:true,building:false,protected:false},
      service:{road:true,sidewalk:true,parcel:true,building:true,protected:true},
      emergency:{road:true,sidewalk:true,parcel:true,building:true,protected:true},
      publicTransport:{road:true,sidewalk:true,parcel:false,building:false,protected:false}
    };
    const allowed=rules[kind]||rules.pedestrian;
    const allowedSurface=allowed[surface.primary]===true;
    if(allowedSurface)return{ok:true,kind,action,surface:surface.primary,reason:''};
    return{ok:false,kind,action,surface:surface.primary,reason:`${kind} no puede ${action} sobre ${surface.primary}.`};
  },

  auditSpatial(){
    this.ensure();
    this.rebuildTopology(true);
    const conflicts=[],isolated=[];
    for(const parcel of Object.values(this.parcels||{})){
      if(!parcel||parcel.restricted||parcel.status==='protegida')continue;
      if(!this.parcelFrontage(parcel))isolated.push({type:'parcel_isolated',parcelId:parcel.id,status:parcel.status});
    }
    for(const entity of Object.values(this.entities||{})){
      if(!entity||!entity.bounds)continue;
      for(const road of this.roadNetwork()){
        if(this.boxesOverlap(entity.bounds,road,0))conflicts.push({type:'entity_on_road',entityId:entity.id,roadId:road.id});
      }
      for(const sidewalk of this.sidewalks()){
        if(this.boxesOverlap(entity.bounds,sidewalk,0))conflicts.push({type:'entity_on_sidewalk',entityId:entity.id,sidewalkId:sidewalk.id});
      }
    }
    const graph=this.networks.vehicle;
    const vehicleConnected=Object.values(graph.edges||{}).length>0;
    const pedestrianRoute=this.findRoute({x:0,z:0},{x:76,z:84},'pedestrian');
    return{ok:conflicts.length===0&&isolated.length===0&&vehicleConnected&&pedestrianRoute.ok,
      conflicts,isolated,vehicleEdges:Object.keys(graph.edges||{}).length,
      pedestrianRoute:pedestrianRoute.ok?'connected':'disconnected',
      topologyNodes:Object.keys(this.topology.nodes||{}).length,
      topologyEdges:Object.keys(this.topology.edges||{}).length};
  },

  registerRoad(config){
    this.ensure();
    const c=config||{};
    if(!c.id||![c.x0,c.x1,c.z0,c.z1].every(Number.isFinite)||c.x1<=c.x0||c.z1<=c.z0){
      return{ok:false,reason:'Geometria vial invalida.'};
    }
    if(this.ROADS.some(road=>road.id===c.id)||this.roadNetwork().some(road=>road.id===c.id)){
      return{ok:false,reason:`La via ${c.id} ya existe.`};
    }
    const road=this.normalizeRoad(Object.assign({kind:'road',surfaceType:this.SURFACE_TYPES.road},c));
    if(this.entities&&Object.values(this.entities).some(entity=>entity.bounds&&this.boxesOverlap(entity.bounds,road,0))){
      return{ok:false,reason:'La via se solapa con edificios existentes.'};
    }
    this.ROADS.push(road);
    S.spatial.roadMutations.push({op:'add',roadId:road.id,road,day:S.d||1});
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'road_added',roadId:road.id,road});
    return{ok:true,road};
  },

  modifyRoad(roadId,changes){
    this.ensure();
    const road=this.roadNetwork().find(item=>item.id===roadId);
    if(!road)return{ok:false,reason:`Via ${roadId} inexistente.`};
    const modified=Object.assign({},road,changes||{});
    if(![modified.x0,modified.x1,modified.z0,modified.z1].every(Number.isFinite)||modified.x1<=modified.x0||modified.z1<=modified.z0){
      return{ok:false,reason:'Geometria vial invalida.'};
    }
    if(Object.values(this.entities||{}).some(entity=>entity.bounds&&this.boxesOverlap(entity.bounds,modified,0))){
      return{ok:false,reason:'La modificacion invade edificios existentes.'};
    }
    let source=this.ROADS.find(item=>item.id===roadId)||null;
    if(!source&&typeof WORLD_EXP!=='undefined')source=(WORLD_EXP.REGIONAL_ROADS||[]).find(item=>item.id===roadId)||null;
    if(source)Object.assign(source,modified);
    S.spatial.roadMutations.push({op:'modify',roadId,changes,day:S.d||1});
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'road_modified',roadId,changes,road:modified});
    return{ok:true,road:this.normalizeRoad(modified)};
  },

  registerParking(config){
    this.ensure();
    const c=config||{},id=c.id||`parking_${S.spatial.nextSeq++}`;
    if(![c.x0,c.x1,c.z0,c.z1].every(Number.isFinite))return{ok:false,reason:'Geometria de estacionamiento invalida.'};
    const parking={id,name:c.name||'Estacionamiento',kind:'parking',roadId:c.roadId||'',geometry:{x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1},capacity:Number(c.capacity)||1,occupied:0,restrictions:c.restrictions||[]};
    S.spatial.topology.parking[id]=parking;
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'parking_registered',parkingId:id,roadId:parking.roadId,geometry:parking.geometry});
    return{ok:true,parking};
  },

  parcelFrontage(parcel){
    if(!parcel)return null;
    const b=parcel.bounds,maxGap=8,minSpan=2;
    const rankSide=s=>s==='north'?0:s==='east'||s==='west'?1:2;
    let best=null;
    for(const side of this.sidewalks()){
      const zOverlap=Math.min(b.z1,side.z1)-Math.max(b.z0,side.z0);
      const xOverlap=Math.min(b.x1,side.x1)-Math.max(b.x0,side.x0);
      const gap=side.frontSide==='north'?side.z0-b.z1
        :side.frontSide==='south'?b.z0-side.z1
        :side.frontSide==='east'?side.x0-b.x1
        :b.x0-side.x1;
      const span=side.frontSide==='north'||side.frontSide==='south'?xOverlap:zOverlap;
      if(gap>=-0.01&&gap<=maxGap&&span>=minSpan){
        const cand=Object.assign({gap},side);
        if(!best||cand.gap<best.gap-0.5||(Math.abs(cand.gap-best.gap)<=0.5&&rankSide(cand.frontSide)<rankSide(best.frontSide))){
          best=cand;
        }
      }
    }
    return best;
  },

  buildingFrontages(building,parcel){
    if(!parcel)return [];
    const b=building,p=parcel.bounds;
    const options=[];
    for(const walk of this.sidewalks()){
      const side=walk.frontSide;
      const parcelGap=side==='north'?walk.z0-p.z1:side==='south'?p.z0-walk.z1
        :side==='east'?walk.x0-p.x1:p.x0-walk.x1;
      const gap=side==='north'?walk.z0-b.z1:side==='south'?b.z0-walk.z1
        :side==='east'?walk.x0-b.x1:b.x0-walk.x1;
      const span=side==='north'||side==='south'
        ?Math.min(b.x1,walk.x1)-Math.max(b.x0,walk.x0)
        :Math.min(b.z1,walk.z1)-Math.max(b.z0,walk.z0);
      if(parcelGap<-.01||parcelGap>8||gap<2-1e-8||gap>16||span<2)continue;
      const access=this.siteAccessBounds(b,walk);
      if(this.roadNetwork().some(road=>this.boxesOverlap(access,road,0)))continue;
      options.push({...walk,gap});
    }
    return options.sort((a,b)=>a.gap-b.gap||a.id.localeCompare(b.id));
  },

  alignLegacyEntrances(){
    if(typeof B==='undefined'||typeof reorientBuildingEntry!=='function')return;
    for(const building of B){
      if(!building.int||building.int.openAir||building._entrySideAuthored||building.sty==='barrio')continue;
      const bounds=this.boxFromCenter(building.x,building.z,building.w,building.d,0);
      const frontage=this.buildingFrontages(bounds,{bounds})[0];
      if(frontage&&frontage.frontSide!==building.int.entrySide){
        reorientBuildingEntry(building,frontage.frontSide);
        const entity=this.entities[building.wsdId];
        if(entity&&!entity.sitePlan){
          entity.legacyAccess=this.legacyPedestrianAccess(building,entity.district);
          entity.roadConnected=!!entity.legacyAccess;
        }
        const rec=this.INT&&this.INT.interiors[`int_${building.int.id}`];
        if(rec){rec.doors=[this.INT.doorForBuilding(building)];this.INT.refreshCellStates(rec)}
      }
    }
  },

  siteAccessBounds(building,frontage){
    const b=building,side=frontage.frontSide;
    if(side==='north')return{x0:b.x-1,x1:b.x+1,z0:b.z1,z1:frontage.z0};
    if(side==='south')return{x0:b.x-1,x1:b.x+1,z0:frontage.z1,z1:b.z0};
    if(side==='east')return{x0:b.x1,x1:frontage.x0,z0:b.z-1,z1:b.z+1};
    return{x0:frontage.x1,x1:b.x0,z0:b.z-1,z1:b.z+1};
  },

  planSite(req,parcel,building){
    const options=this.buildingFrontages(building,parcel);
    const desired=req.entrySide||(req.int&&req.int.entrySide);
    const frontage=desired?options.find(option=>option.frontSide===desired)
      ||options[0]||this.parcelFrontage(parcel)
      :options[0]||this.parcelFrontage(parcel);
    if(!frontage){
      return{
        ok:false,code:'no_sidewalk_frontage',reason:`La parcela ${parcel.id} no tiene frente conectado a una acera registrada.`,
        parcelBounds:parcel.bounds
      };
    }
    const requestedSide=req.entrySide||(req.int&&req.int.entrySide)||frontage.frontSide;
    if(requestedSide!==frontage.frontSide){
      return{
        ok:false,code:'entry_orientation',reason:`La entrada debe mirar hacia la acera de la parcela (${frontage.frontSide}); se solicitó ${requestedSide}.`,
        entrySide:requestedSide,frontageSide:frontage.frontSide,parcelBounds:parcel.bounds
      };
    }
    const access=this.siteAccessBounds(building,frontage);
    const accessLength=frontage.frontSide==='north'||frontage.frontSide==='south'
      ?access.z1-access.z0:access.x1-access.x0;
    if(accessLength<2-1e-8){
      return{
        ok:false,code:'entry_clearance',reason:'La entrada necesita un camino privado transitable de al menos 2 m hasta la acera.',
        accessBounds:access,entrySide:frontage.frontSide
      };
    }
    const crossedRoad=this.roadNetwork().find(road=>this.boxesOverlap(access,road,0));
    if(crossedRoad){
      return{
        ok:false,code:'access_crosses_road',conflictId:crossedRoad.id,
        reason:`El camino peatonal cruza la calzada ${crossedRoad.name} antes de llegar a la acera.`,
        accessBounds:access,entrySide:frontage.frontSide
      };
    }
    const accessCells=this.GRID.cellsForBounds(access);
    for(const cell of accessCells){
      const owners=(this.GRID.occupancy[cell.id]||[]).filter(id=>id!==req.ignoreId);
      if(owners.length){
        return{
          ok:false,code:'access_blocked',conflictId:owners[0],
          reason:`El camino peatonal queda bloqueado en ${cell.id} por ${owners.join(', ')}.`,
          accessBounds:access,entrySide:frontage.frontSide,
          conflictCell:{id:cell.id,coordinates:{x:cell.x0,z:cell.z0},bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}}
        };
      }
      const crossedParcel=Object.values(this.parcels).find(other=>other.id!==parcel.id&&
        this.boxesOverlap(cell,other.bounds,0)&&
        (!other.restricted||!['acera','vial'].includes(other.terrain)));
      if(crossedParcel){
        return{
          ok:false,code:'access_blocked',conflictId:crossedParcel.id,
          reason:`El camino peatonal cruza la parcela ${crossedParcel.id}, que no está reservada como espacio público.`,
          accessBounds:access,entrySide:frontage.frontSide,
          conflictCell:{id:cell.id,coordinates:{x:cell.x0,z:cell.z0},bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}}
        };
      }
      const reservation=Object.entries((S.spatial&&S.spatial.reservations)||{}).find(([id,res])=>
        id!==req.reservationId&&(res.occupiedCells||this.GRID.cellsForBounds(res.bounds)).some(resCell=>resCell.id===cell.id)
      );
      if(reservation){
        return{
          ok:false,code:'access_reserved',conflictId:reservation[0],
          reason:`El camino peatonal invade la reserva ${reservation[0]} en ${cell.id}.`,
          accessBounds:access,entrySide:frontage.frontSide,
          conflictCell:{id:cell.id,coordinates:{x:cell.x0,z:cell.z0},bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}}
        };
      }
      const protectedZone=this.PROTECTED.find(zone=>this.boxesOverlap(cell,zone,0));
      if(protectedZone){
        return{
          ok:false,code:'access_blocked',conflictId:protectedZone.id,
          reason:`El camino peatonal está bloqueado por ${protectedZone.name}.`,
          accessBounds:access,entrySide:frontage.frontSide,
          conflictCell:{id:cell.id,coordinates:{x:cell.x0,z:cell.z0},bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}}
        };
      }
      const landmark=typeof LM!=='undefined'&&LM.find(item=>item&&item.sol&&
        this.boxesOverlap(cell,this.boxFromCenter(item.x,item.z,item.w||2,item.d||2,0),0));
      if(landmark){
        return{
          ok:false,code:'access_blocked',conflictId:`landmark:${landmark.t||'static'}`,
          reason:`El camino peatonal está bloqueado por el hito ${landmark.t||'urbano'}.`,
          accessBounds:access,entrySide:frontage.frontSide,
          conflictCell:{id:cell.id,coordinates:{x:cell.x0,z:cell.z0},bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}}
        };
      }
    }
    const utility=this.GRID.planUtilityBox(req,parcel,building,access,frontage.frontSide);
    if(!utility.ok)return Object.assign({},utility,{frontage,entrySide:frontage.frontSide,accessBounds:access,accessCells});
    return{
      ok:true,frontage,entrySide:frontage.frontSide,accessBounds:access,
      accessCells,utility:utility.plan,
      occupiedCells:[...this.GRID.cellsForBounds(building),...accessCells,...utility.plan.occupiedCells]
        .filter((cell,index,all)=>all.findIndex(item=>item.id===cell.id)===index)
    };
  },

  inferCategory(b){
    const nm=(b.n||'').toLowerCase(),id=(b.int&&b.int.id)||'';
    if(/armer/.test(nm)||id==='armeria')return {cat:'comercial',sub:'armeria'};
    if(/casa|cuarto|residencial|torres|apto/.test(nm)||['casa_barrio','cuarto_p2','torres_sur'].includes(id))return {cat:'residencial',sub:'vivienda'};
    if(/comisar|clínica|clinica|instituto|ayuntamiento|dispensario/.test(nm)||['comisaria','clinica','academia'].includes(id))return {cat:'institucional',sub:'publico'};
    if(/taller|almac|planta|depósito|ferreter|puerto/.test(nm)||['taller','planta','almacen'].includes(id))return {cat:'industrial',sub:'taller_almacen'};
    if(/hotel|casino|playa|helader|club|drink/.test(nm))return {cat:'recreativa',sub:'turismo_ocio'};
    return {cat:'comercial',sub:'comercio'};
  },

  // --- FASE 3: Generación de cuadrícula de parcelas urbanas por distrito ---
  coreBuildableBounds(box){
    // Conservar el ID de la parcela original y rescatar solo celdas completas de 2 m.
    // Así una franja de calle, acera o parque no inutiliza toda la manzana.
    const obstacles=[...this.roadNetwork(),...this.sidewalks(),...this.PROTECTED];
    let best=null;
    for(let x0=box.x0;x0<=box.x1-4;x0+=2){
      for(let x1=x0+4;x1<=box.x1;x1+=2){
        for(let z0=box.z0;z0<=box.z1-4;z0+=2){
          for(let z1=z0+4;z1<=box.z1;z1+=2){
            const candidate={x0,x1,z0,z1};
            const area=(x1-x0)*(z1-z0);
            if(best&&area<=best.area)continue;
            if(obstacles.some(obstacle=>this.boxesOverlap(candidate,obstacle,0)))continue;
            best={bounds:candidate,area};
          }
        }
      }
    }
    return best&&best.bounds;
  },

  buildParcelGrid(){
    this.parcels={};
    const step=10;
    const addParcel=(d,box,pid)=>{
      const hitRoad=this.roadNetwork().some(r=>this.boxesOverlap(box,r,-0.2));
      const hitSidewalk=this.sidewalks().some(s=>this.boxesOverlap(box,s,0));
      const hitProt=this.PROTECTED.find(pr=>this.boxesOverlap(box,pr,-0.2));
      const core=['barrio','ciudad','puerto','playa'].includes(d.id);
      const usable=core&&(hitRoad||hitSidewalk||hitProt)
        ?this.coreBuildableBounds(box):null;
      const parcelBox=usable||box;
      const restricted=!usable&&!!(hitRoad||hitSidewalk||hitProt);
      this.parcels[pid]={
        id:pid,district:d.id,
        x:(parcelBox.x0+parcelBox.x1)/2,z:(parcelBox.z0+parcelBox.z1)/2,
        w:parcelBox.x1-parcelBox.x0,d:parcelBox.z1-parcelBox.z0,
        area:(parcelBox.x1-parcelBox.x0)*(parcelBox.z1-parcelBox.z0),
        bounds:parcelBox,
        terrain:restricted?(hitRoad?'vial':hitSidewalk?'acera':hitProt.cat):'urbano',
        zoning:restricted?(hitRoad||hitSidewalk?'infraestructura':'recreativa'):d.zoningDefault,
        status:restricted?'protegida':'disponible',
        restricted,generatedGrid:true,buildingId:''
      };
    };
    for(const d of Object.values(this.DISTRICTS)){
      const b=d.bounds;
      let idx=1;
      for(let x=b.x0+step/2;x<=b.x1-step/2;x+=step){
        for(let z=b.z0+step/2;z<=b.z1-step/2;z+=step){
          const box=this.boxFromCenter(x,z,step,step,0);
          const pid=`${d.id}_p${String(idx++).padStart(3,'0')}`;
          addParcel(d,box,pid);
        }
      }
      if(['barrio','ciudad','puerto','playa'].includes(d.id)){
        // Completar las franjas de borde sin renumerar las parcelas existentes.
        const xEdge=b.x0+Math.floor((b.x1-b.x0)/step)*step;
        const zEdge=b.z0+Math.floor((b.z1-b.z0)/step)*step;
        if(zEdge<b.z1)for(let x=b.x0;x<xEdge;x+=step){
          addParcel(d,{x0:x,x1:x+step,z0:zEdge,z1:b.z1},
            `${d.id}_p${String(idx++).padStart(3,'0')}`);
        }
        if(xEdge<b.x1)for(let z=b.z0;z<b.z1;z+=step){
          addParcel(d,{x0:xEdge,x1:b.x1,z0:z,z1:Math.min(z+step,b.z1)},
            `${d.id}_p${String(idx++).padStart(3,'0')}`);
        }
      }
    }
  },

  parcelAt(x,z){
    const did=this.districtForPoint(x,z);
    if(!did)return null;
    for(const p of Object.values(this.parcels)){
      if(p.district!==did)continue;
      if(p.restricted||p.status==='bloqueada_temp')continue;
      if(x>=p.bounds.x0&&x<=p.bounds.x1&&z>=p.bounds.z0&&z<=p.bounds.z1)return p;
    }
    return null;
  },

  pedestrianPropBounds(){
    if(typeof PR==='undefined'||typeof modelStaticCollisionRects!=='function')return [];
    return PR.flatMap(prop=>modelStaticCollisionRects(prop)||[]);
  },

  legacyPedestrianAccess(b,districtId,props=this.pedestrianPropBounds()){
    const district=this.DISTRICTS[districtId];
    if(!district||!district.bounds||!b.int||b.int.openAir||typeof B==='undefined')return null;
    const side=b.int.entrySide||'north';
    const door=side==='south'?{x:b.x,z:b.z-b.d/2-0.8}
      :side==='east'?{x:b.x+b.w/2+0.8,z:b.z}
      :side==='west'?{x:b.x-b.w/2-0.8,z:b.z}
      :{x:b.x,z:b.z+b.d/2+0.8};
    const roads=this.roadNetwork(),sidewalks=this.sidewalks();
    const buildings=B.filter(other=>!other.bg&&
      this.boxesOverlap(this.boxFromCenter(other.x,other.z,other.w,other.d,0),
        district.bounds,0)).map(other=>this.boxFromCenter(other.x,other.z,other.w,other.d,0));
    if(typeof CO!=='undefined')for(const rect of CO){
      if(rect.modelOwner?.b||rect.modelOwner?._wallCollisionRects)continue;
      const box={x0:rect[0],z0:rect[1],x1:rect[2],z1:rect[3]};
      if(this.boxesOverlap(box,district.bounds,0))buildings.push(box);
    }
    for(const box of props)if(this.boxesOverlap(box,district.bounds,0))buildings.push(box);
    const clear=(x,z)=>{
      if(x<district.bounds.x0||x>district.bounds.x1||
        z<district.bounds.z0||z>district.bounds.z1)return false;
      const step={x0:x-.5,x1:x+.5,z0:z-.5,z1:z+.5};
      return !roads.some(road=>this.boxesOverlap(step,road,0))&&
        !buildings.some(box=>this.boxesOverlap(step,box,0));
    };
    const starts=[[door.x,door.z]].filter(([x,z])=>clear(x,z));
    if(!starts.length)return null;
    const nodes=[],seen=new Set();
    for(const [x,z] of starts){const key=`${x},${z}`;if(seen.has(key))continue;seen.add(key);nodes.push({x,z,parent:-1})}
    for(let i=0;i<nodes.length;i++){
      const here=nodes[i];
      const target=sidewalks.find(walk=>here.x>=walk.x0&&here.x<=walk.x1&&here.z>=walk.z0&&here.z<=walk.z1);
      if(target){
        const path=[];for(let at=i;at>=0;at=nodes[at].parent)path.push({x:nodes[at].x,z:nodes[at].z});
        path.reverse();
        const segments=[];
        for(let j=0;j<path.length;j++){
          const a=path[j],next=path[j+1]||a;
          segments.push({x0:Math.min(a.x,next.x)-.5,x1:Math.max(a.x,next.x)+.5,
            z0:Math.min(a.z,next.z)-.5,z1:Math.max(a.z,next.z)+.5});
        }
        return{sidewalkId:target.id,entrySide:side,path,segments};
      }
      for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0]]){
        const x=here.x+dx,z=here.z+dz,key=`${x},${z}`;
        if(seen.has(key)||!clear(x,z))continue;
        const segment={x0:Math.min(here.x,x)-.5,x1:Math.max(here.x,x)+.5,
          z0:Math.min(here.z,z)-.5,z1:Math.max(here.z,z)+.5};
        if(roads.some(road=>this.boxesOverlap(segment,road,0))||
          buildings.some(box=>this.boxesOverlap(segment,box,0)))continue;
        seen.add(key);nodes.push({x,z,parent:i});
      }
    }
    return null;
  },

  refreshLegacyAccess(){
    if(typeof B==='undefined')return;
    const props=this.pedestrianPropBounds();
    for(const ent of Object.values(this.entities)){
      if(ent.sitePlan||!ent.ref)continue;
      ent.legacyAccess=this.legacyPedestrianAccess(ent.ref,ent.district,props);
      ent.roadConnected=!!ent.legacyAccess;
    }
    this._legacyBCount=B.length;
    this._accessDirty=true;
  },

  // --- FASE 1 & 6: Registro espacial de edificios existentes + migración + reparación ---
  registerEntity(b,opts){
    const sp=S.spatial||defaultSpatial();
    const o=opts||{};
    const id=o.id||b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:`bld_${sp.nextSeq++}`);
    const previous=this.entities[id];
    const sitePlan=o.sitePlan||(previous&&previous.ref===b?previous.sitePlan:null);
    const previousCells=previous&&previous.ref===b?previous.occupiedCells:null;
    this.GRID.releaseEntity(id);
    b.wsdId=id;
    const dist=o.district||this.districtForPoint(b.x,b.z)||'barrio';
    const info=o.category?{cat:o.category,sub:o.subcategory||'general'}:this.inferCategory(b);
    const w=Number(b.w)||6,d=Number(b.d)||5,h=Number(b.h)||3.5;
    const box=this.boxFromCenter(b.x,b.z,w,d,0);
    const parcel=(o.parcelId&&this.parcels[o.parcelId])||this.parcelAt(b.x,b.z);
    const legacyAccess=!sitePlan
      ?this.legacyPedestrianAccess(b,dist):null;
    const ent={
      id,
      name:b.n||`Estructura ${id}`,
      category:info.cat,
      subcategory:info.sub,
      district:dist,
      parcelId:parcel?parcel.id:'',
      x:+b.x.toFixed(2),
      z:+b.z.toFixed(2),
      w:+w.toFixed(2),
      d:+d.toFixed(2),
      h:+h.toFixed(2),
      area:+(w*d).toFixed(1),
      rotation:0,
      bounds:box,
      siteCellId:b.int&&b.int.siteCellId||'',
      occupiedCells:sitePlan?sitePlan.occupiedCells:previousCells||this.GRID.cellsForBounds(box),
      sitePlan:sitePlan||null,
      legacyAccess,
      footprint:{w,d,entryFront:1.4},
      status:o.status||'ocupada',
      owner:o.owner||(b.int&&b.int.ownerNpc)||(b.int&&b.int.id==='casa_barrio'&&S.home&&S.home.ownBarrio?S.playerName||'Alex':'Ciudad'),
      roadDist:this.nearestRoadDist(b.x,b.z),
      roadConnected:!!((sitePlan&&sitePlan.accessBounds)||legacyAccess),
      origin:o.origin||(previous&&previous.origin)||'base',
      createdDay:o.createdDay||1,
      ref:b
    };
    this.entities[id]=ent;
    this._spatialIndex.signature='';
    this._accessDirty=true;
    this.GRID.claimEntity(ent);
    if(sitePlan&&this.GRID.attachUtilityBox){
      this.GRID.attachUtilityBox(ent,sitePlan.utility);
    }
    if(this.index[dist]&&!this.index[dist].includes(id))this.index[dist].push(id);
    // Marcar todas las parcelas libres cubiertas por la huella real (soporte multi-parcela)
    for(const p of Object.values(this.parcels)){
      if(p.district!==dist||p.restricted)continue;
      if(this.boxesOverlap(box,p.bounds,-0.15)){
        p.status='ocupada';p.buildingId=id;
      }
    }
    if(parcel&&!parcel.restricted){parcel.status='ocupada';parcel.buildingId=id}
    if(!S.spatial.addresses[id])this.assignAddress(id);
    return ent;
  },

  syncExistingWorld(){
    this.entities={};
    this.index={barrio:[],ciudad:[],puerto:[],playa:[]};
    this.GRID.occupancy={};
    if(typeof B==='undefined')return;
    const sp=S.spatial||defaultSpatial();
    const seenIds=new Set();
    // 1. Limpiar edificios demolidos previamente guardados en S.spatial.demolished
    for(let i=B.length-1;i>=0;i--){
      const b=B[i];
      const bid=b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:'');
      if(bid&&sp.demolished.includes(bid))B.splice(i,1);
    }
    // 2. Conservar y registrar todas las construcciones existentes, incluso si requieren auditoría.
    for(let i=B.length-1;i>=0;i--){
      const b=B[i];
      const dist=this.districtForPoint(b.x,b.z);
      if(!dist)continue; // Perímetro decorativo exterior fuera de los 4 distritos jugables
      let baseId=b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:`bld_${sp.nextSeq++}`);
      while(seenIds.has(baseId))baseId=`${baseId}_${sp.nextSeq++}`;
      seenIds.add(baseId);
      // Aplicar ampliaciones persistidas
      const exp=sp.expansions&&sp.expansions[baseId];
      if(exp){b.w=exp.w;b.d=exp.d}
      this.registerEntity(b,{id:baseId,district:dist});
    }
  },

  // --- FASE 3 & 4: Motor de Validación Obligatoria Antes de Construir (14 pasos) ---
  validatePlacement(req){
    this.ensure();
    const r=req||{};
    if(r.reservationId){
      const reservation=S.spatial&&S.spatial.reservations&&S.spatial.reservations[r.reservationId];
      if(!reservation||reservation.x!==Number(r.x)||reservation.z!==Number(r.z)||
         reservation.w!==(r.w===undefined?6:Number(r.w))||
         reservation.d!==(r.d===undefined?6:Number(r.d))||
         (r.parcelId&&r.parcelId!==reservation.parcelId)){
        return{ok:false,code:'invalid_reservation',reason:'La reserva no existe o no corresponde a la construcción solicitada.'};
      }
    }
    if(r.id&&this.entities[r.id]&&r.ignoreId!==r.id){
      return{ok:false,code:'duplicate_id',conflictId:r.id,reason:`Ya existe una entidad registrada con el identificador ${r.id}.`};
    }
    const w=r.w===undefined?6:Number(r.w),d=r.d===undefined?6:Number(r.d),h=r.h===undefined?3.8:Number(r.h);
    if(!Number.isFinite(Number(r.x))||!Number.isFinite(Number(r.z))){
      return {ok:false,code:'invalid_coordinates',reason:'Las coordenadas X/Z deben ser números finitos.'};
    }
    if(!Number.isFinite(w)||!Number.isFinite(d)||!Number.isFinite(h)||w<=0||d<=0||h<=0){
      return {ok:false,code:'invalid_dimensions',reason:'Dimensiones inválidas (w/d/h deben ser números finitos mayores que cero).' };
    }
    const distId=r.district||this.districtForPoint(r.x,r.z);
    if(!distId||!this.DISTRICTS[distId]){
      return {ok:false,code:'out_of_bounds',reason:`Coordenadas (${r.x}, ${r.z}) fuera de los límites de los 4 distritos.`};
    }
    const box=this.boxFromCenter(r.x,r.z,w,d,0);
    const gridCheck=this.GRID.validateFootprint({
      id:r.id,name:r.name,x:r.x,z:r.z,w,d,bounds:box,
      ignoreId:r.ignoreId,reservationId:r.reservationId
    });
    if(!gridCheck.ok){
      return {
        ok:false,code:gridCheck.code,reason:gridCheck.reason,
        conflictId:gridCheck.conflictId||'',
        diagnostic:Object.assign(this.GRID.diagnostic(
          Object.assign({},r,{bounds:box}),gridCheck.code,gridCheck.reason,gridCheck.conflictId
        ),gridCheck.diagnostic||{})
      };
    }
    // 1. Límites estrictos del distrito
    if(!this.insideDistrict(box,distId)){
      return {ok:false,code:'out_of_district',reason:`La huella (${w}×${d}m) excede los límites de ${this.DISTRICTS[distId].name}.`};
    }
    // 2. Carreteras y aceras protegidas
    const hitRoad=this.roadNetwork().find(rd=>this.boxesOverlap(box,rd,0.2));
    if(hitRoad){
      return {ok:false,code:'road_collision',conflictId:hitRoad.id,reason:`Invade infraestructura vial protegida: ${hitRoad.name}.`};
    }
    const hitSidewalk=this.sidewalks().find(sidewalk=>this.boxesOverlap(box,sidewalk,0));
    if(hitSidewalk){
      return {ok:false,code:'sidewalk_collision',conflictId:hitSidewalk.id,reason:`Invade espacio peatonal protegido: ${hitSidewalk.name}.`};
    }
    // 3. Parques, canchas, plazas, playas y zonas protegidas
    const hitProt=this.PROTECTED.find(pr=>this.boxesOverlap(box,pr,0.35));
    if(hitProt){
      return {ok:false,code:'protected_zone',conflictId:hitProt.id,reason:`Prohibido construir sobre zona protegida: ${hitProt.name}.`};
    }
    // 3b. Hitos 3D y mobiliario urbano sólido (nunca sobrescribir fuentes, parques, canchas, silos o grúas)
    if(typeof LM!=='undefined'&&!r.ignoreLandmarks){
      const hitLm=LM.find(m=>m&&m.sol&&this.boxesOverlap(box,this.boxFromCenter(m.x,m.z,m.w||2,m.d||2,0.3),0.2));
      if(hitLm){
        return {ok:false,code:'landmark_collision',conflictId:hitLm.t||'landmark',reason:`Colisión con hito urbano existente (${hitLm.t}).`};
      }
    }
    // 3c. Verificar estado de parcelas cubiertas (bloquea en_construccion o bloqueada_temp; colisión exacta edificio-edificio se valida en paso 4)
    const touchedParcels=Object.values(this.parcels).filter(p=>
      p.district===distId&&!p.supersededBy&&this.boxesOverlap(box,p.bounds,-0.15)
    );
    const blockedParcel=touchedParcels.find(p=>p.status==='en_construccion'||p.status==='bloqueada_temp');
    if(blockedParcel){
      return {ok:false,code:'parcel_unavailable',parcelId:blockedParcel.id,conflictId:blockedParcel.id,reason:`Parcela ${blockedParcel.id} no disponible (${blockedParcel.status}).`};
    }
    // 4. Colisión con edificios existentes en el mismo distrito (consulta indexada)
    const entryBox={x0:box.x0,x1:box.x1,z0:box.z0,z1:box.z1+0.9}; // Espacio frontal de entrada
    const ids=this.index[distId]||[];
    for(const eid of ids){
      if(r.ignoreId&&eid===r.ignoreId)continue;
      const ent=this.entities[eid];
      if(!ent||ent.status==='demolicion')continue;
      if(this.boxesOverlap(entryBox,ent.bounds,0.35)){
        return {ok:false,code:'building_overlap',conflictId:eid,reason:`Solapamiento con edificio existente: ${ent.name} (${eid}).`};
      }
      if(ent.legacyAccess&&ent.legacyAccess.segments.some(segment=>this.boxesOverlap(box,segment,0))){
        return {ok:false,code:'access_blocked',conflictId:eid,reason:`La obra bloquearía el acceso peatonal de ${ent.name}.`};
      }
    }
    // 5. Colisión con reservas simultáneas activas (evita doble reserva)
    const resMap=(S.spatial&&S.spatial.reservations)||{};
    for(const [resId,res] of Object.entries(resMap)){
      if(r.reservationId&&resId===r.reservationId)continue;
      if(res.district!==distId)continue;
      if(this.boxesOverlap(entryBox,res.bounds,0.35)){
        return {ok:false,code:'parcel_reserved',conflictId:resId,reason:`Espacio ya reservado por otra construcción en curso (${resId}).`};
      }
    }
    // 6. Zonificación compatible
    const distCfg=this.DISTRICTS[distId];
    const cat=r.category||'comercial';
    if(cat==='industrial'&&distId==='playa'){
      return {ok:false,code:'zoning_mismatch',reason:'Uso industrial no permitido en zona turística Costa Dorada.'};
    }
    if(r.subcategory==='armeria'&&distId==='playa'){
      return {ok:false,code:'zoning_mismatch',reason:'Armerías no permitidas en zona recreativa/turística.'};
    }
    // 7. La conectividad requiere frente real de acera y un acceso despejado.
    const rDist=this.nearestRoadDist(r.x,r.z);
    const parcel=this.GRID.findParcelForBounds(box,distId,r.parcelId,r.reservationId,r.ignoreId);
    if(!parcel){
      const requested=r.parcelId?this.parcels[r.parcelId]:null;
      const detail=requested
        ?`La huella no cabe completamente en la parcela ${r.parcelId} o esta no está disponible.`
        :'No hay una parcela disponible que contenga toda la huella.';
      return {
        ok:false,code:'parcel_fit',reason:detail,
        diagnostic:this.GRID.diagnostic({x:r.x,z:r.z,w,d,bounds:box},'parcel_fit',detail)
      };
    }
    if(parcel.owner&&parcel.owner!==r.owner&&
       !(r.ignoreId&&this.entities[r.ignoreId]&&this.entities[r.ignoreId].owner===parcel.owner)){
      return{ok:false,code:'parcel_owner',parcelId:parcel.id,conflictId:parcel.id,
        reason:`La parcela ${parcel.id} pertenece a ${parcel.owner}.`};
    }
    const sitePlan=this.planSite(r,parcel,Object.assign({x:Number(r.x),z:Number(r.z),w,d},box));
    if(!sitePlan.ok){
      const diagnostic=this.GRID.diagnostic(Object.assign({},r,{bounds:box}),sitePlan.code,sitePlan.reason,sitePlan.conflictId);
      diagnostic.parcel={id:parcel.id,bounds:parcel.bounds};
      if(sitePlan.accessBounds){
        diagnostic.access={
          entrySide:sitePlan.entrySide,
          bounds:sitePlan.accessBounds,
          occupiedCells:(sitePlan.accessCells||this.GRID.cellsForBounds(sitePlan.accessBounds)).map(cell=>cell.id)
        };
      }
      if(sitePlan.frontage)diagnostic.frontage={side:sitePlan.frontage.frontSide,sidewalkId:sitePlan.frontage.id,gap:sitePlan.frontage.gap};
      if(sitePlan.conflictCell)diagnostic.conflictCell=sitePlan.conflictCell;
      if(sitePlan.candidates)diagnostic.utilityCandidates=sitePlan.candidates;
      return{
        ok:false,code:sitePlan.code,reason:sitePlan.reason,
        conflictId:sitePlan.conflictId||'',
        diagnostic
      };
    }
    if(typeof window!=='undefined'&&window.SpatialSanitization&&r.utilityBoxId){
      const context={
        parcels:this.parcels,
        buildings:this.entities,
        roads:this.roadNetwork(),
        sidewalks:this.sidewalks(),
        protectedAreas:this.PROTECTED,
        utilities:typeof UBOX!=='undefined'?UBOX:[],
        poles:[],wires:[],serviceDrops:[]
      };
      const pre=window.SpatialSanitization.preflightBuild(
        Object.assign({},r,{parcelIds:[parcel.id],ignoreId:r.ignoreId}),
        Object.assign(context,{options:{requireUtilityBox:true,requireElectrical:false}})
      );
      if(!pre.ok)return{ok:false,code:pre.code,reason:pre.reason,diagnostic:pre.diagnostic};
    }
    return {
      ok:true,district:distId,parcelId:parcel.id,bounds:box,
      occupiedCells:gridCheck.cells,roadDist:rDist,zoning:distCfg.zoningDefault,
      sitePlan
    };
  },

  // Reservar espacio para construcción simultánea / futura
  reserveSpace(req){
    const sp=this.ensure();
    const v=this.validatePlacement(req);
    if(!v.ok)return this.recordBuildFailure(req,v);
    const resId=`res_${sp.nextSeq++}`;
    sp.reservations[resId]={
      id:resId,
      name:req.name||'Obra en curso',
      category:req.category||'comercial',
      district:v.district,
      parcelId:v.parcelId,
      x:Number(req.x),z:Number(req.z),w:req.w===undefined?6:Number(req.w),d:req.d===undefined?6:Number(req.d),
      bounds:v.bounds,
      occupiedCells:v.sitePlan.occupiedCells,
      sitePlan:v.sitePlan,
      status:'reservada',
      createdDay:S.d||1
    };
    if(v.parcelId&&this.parcels[v.parcelId])this.parcels[v.parcelId].status='reservada';
    return {ok:true,reservationId:resId,reservation:sp.reservations[resId]};
  },

  releaseReservation(resId){
    const sp=this.ensure();
    const res=sp.reservations[resId];
    if(!res)return false;
    if(res.parcelId&&this.parcels[res.parcelId]&&this.parcels[res.parcelId].status==='reservada'){
      this.parcels[res.parcelId].status='disponible';
    }
    delete sp.reservations[resId];
    return true;
  },

  // Busca una ubicación compatible cuando una construcción rechazada no puede
  // conservar su distrito o parcela original. Las llamadas que fijan una parcela
  // (reservas, colocación manual y ediciones) mantienen el comportamiento estricto.
  findRelocationCandidate(req,failedValidation){
    if(req.autoRelocate===false||req.reservationId||req.parcelId||req.ignoreId)return null;
    const originalDistrict=req.district||this.districtForPoint(Number(req.x),Number(req.z));
    const originalConfig=originalDistrict&&this.DISTRICTS[originalDistrict];
    const originalRegion=originalConfig&&originalConfig.regionId;
    const districtDistance=(districtId)=>{
      const district=this.DISTRICTS[districtId];
      if(!district||!district.bounds)return Number.POSITIVE_INFINITY;
      const x=req.x,z=req.z;
      const b=district.bounds;
      const dx=x<b.x0?b.x0-x:x>b.x1?x-b.x1:0;
      const dz=z<b.z0?b.z0-z:z>b.z1?z-b.z1:0;
      return Math.hypot(dx,dz);
    };
    const connected=new Set(originalConfig&&Array.isArray(originalConfig.connections)?originalConfig.connections:[]);
    const priority=Object.keys(this.DISTRICTS).sort((a,b)=>{
      if(a===originalDistrict)return -1;
      if(b===originalDistrict)return 1;
      const aConnected=connected.has(a),bConnected=connected.has(b);
      if(aConnected!==bConnected)return aConnected?-1:1;
      const aRegion=originalRegion&&this.DISTRICTS[a].regionId===originalRegion;
      const bRegion=originalRegion&&this.DISTRICTS[b].regionId===originalRegion;
      if(aRegion!==bRegion)return aRegion?-1:1;
      return districtDistance(a)-districtDistance(b);
    });

    const w=req.w===undefined?6:Number(req.w);
    const d=req.d===undefined?6:Number(req.d);
    const x0=Number(req.x),z0=Number(req.z);
    for(const districtId of priority){
      const candidates=Object.values(this.parcels)
        .filter(parcel=>parcel&&parcel.district===districtId&&!parcel.restricted&&
          (parcel.status==='disponible'||parcel.status==='libre')&&!parcel.buildingId)
        .map(parcel=>{
          const bx=this.boxFromCenter(parcel.x,parcel.z,w,d,0);
          const fits=bx.x0>=parcel.bounds.x0-1e-8&&bx.x1<=parcel.bounds.x1+1e-8&&
            bx.z0>=parcel.bounds.z0-1e-8&&bx.z1<=parcel.bounds.z1+1e-8;
          const distance=Math.hypot(parcel.x-x0,parcel.z-z0);
          return fits?{parcel,distance}:null;
        })
        .filter(Boolean)
        .sort((a,b)=>a.distance-b.distance);

      for(const candidate of candidates){
        const parcel=candidate.parcel;
        const candidateReq=Object.assign({},req,{
          x:parcel.x,z:parcel.z,district:districtId,parcelId:parcel.id,
          autoRelocate:false
        });
        const validation=this.validatePlacement(candidateReq);
        if(validation.ok)return {
          ok:true,
          district:districtId,
          parcelId:parcel.id,
          x:parcel.x,z:parcel.z,
          validation,
          original:failedValidation
        };
      }
    }
    return null;
  },

  // Solicitud oficial de construcción (TODOS los generadores deben pasar por aquí)
  requestBuild(req){
    const sp=this.ensure();
    const r=Object.assign({w:6,d:6,h:4.2,color:'#64748b',category:'comercial',subcategory:'comercio'},req||{});
    let val=this.validatePlacement(r);
    let fx=r.x,fz=r.z;
    if(!val.ok){
      const relocation=this.findRelocationCandidate(r,val);
      if(relocation&&relocation.ok){
        val=relocation.validation;
        r.district=relocation.district;
        r.parcelId=relocation.parcelId;
        fx=relocation.x;
        fz=relocation.z;
      }else{
        return this.recordBuildFailure(r,val);
      }
    }

    const bid=r.id||`wsd_${sp.nextSeq++}`;
    const parcelBefore=Object.fromEntries(Object.entries(this.parcels)
      .map(([id,parcel])=>[id,{status:parcel.status,buildingId:parcel.buildingId,owner:parcel.owner}]));
    const entrySide=val.sitePlan.entrySide;
    const doorSpan=entrySide==='north'||entrySide==='south'?r.w:r.d;
    const defaultFl=r.category==='residencial'?'wood':r.category==='institucional'?'marble':r.category==='industrial'?'cement':'tile';
    const defaultWc=r.category==='industrial'?'#cbd5e1':r.category==='institucional'?'#dbeafe':r.category==='recreativa'?'#fef3c7':'#f5ebd6';
    const intCfg=Object.assign({
      id:bid,fl:defaultFl,wc:defaultWc,category:r.category||'comercial',dw:Math.max(.5,Math.min(1.9,doorSpan-.56)),entrySide,st:[]
    },r.int||{});
    intCfg.id=intCfg.id||bid;
    intCfg.entrySide=entrySide;
    intCfg.dw=Math.max(.5,Math.min(Number(intCfg.dw)||1.8,doorSpan-.56));
    const bObj=typeof bld==='function'
      ?bld(fx,fz,r.w,r.d,r.h,r.color,r.name||`Edificio ${bid}`,r.info||'Estructura registrada por el World Spatial Director.',r.o||null,intCfg,val.district)
      :{x:fx,z:fz,w:r.w,d:r.d,h:r.h,col:r.color,c:r.color,n:r.name||`Edificio ${bid}`,i:r.info||'',o:r.o||null,int:intCfg,sty:val.district,wsdId:bid};
    bObj.wsdId=bid;
    bObj.c=r.color;
    if(typeof B!=='undefined'&&B.indexOf(bObj)<0)B.push(bObj);
    const ent=this.registerEntity(bObj,{id:bid,district:val.district,parcelId:val.parcelId,category:r.category,subcategory:r.subcategory,owner:r.owner||'Ciudad',origin:r.origin||(r.persist===false?'base':'custom'),createdDay:S.d||1,sitePlan:val.sitePlan});
    const postCheck=this.GRID.verifyEntity(ent,r.reservationId);
    if(!postCheck.ok){
      this.GRID.releaseEntity(bid);
      delete this.entities[bid];
      this.index[val.district]=this.index[val.district].filter(id=>id!==bid);
      if(typeof B!=='undefined')B.splice(B.indexOf(bObj),1);
      for(const list of [typeof CO!=='undefined'?CO:[],typeof FP!=='undefined'?FP:[],
        typeof MOBJ!=='undefined'?MOBJ:[],typeof ST!=='undefined'?ST:[]]){
        for(let i=list.length-1;i>=0;i--){
          const item=list[i];
          if(item.modelOwner===bObj||item.b===bObj)list.splice(i,1);
        }
      }
      if(typeof UBOX!=='undefined'){
        for(let i=UBOX.length-1;i>=0;i--)if(UBOX[i].spatialEntityId===bid)UBOX.splice(i,1);
      }
      delete sp.customBuildings[bid];
      for(const [id,previous] of Object.entries(parcelBefore)){
        const parcel=this.parcels[id];
        if(!parcel)continue;
        parcel.status=previous.status;
        parcel.buildingId=previous.buildingId;
        if(previous.owner===undefined)delete parcel.owner;
        else parcel.owner=previous.owner;
      }
      return this.recordBuildFailure(r,{
        code:'post_build_validation',reason:postCheck.reason,diagnostic:postCheck.diagnostic
      });
    }
    if(r.reservationId)this.releaseReservation(r.reservationId);
    if(this.INT&&this.INT.registerBuildingInterior)this.INT.registerBuildingInterior(bObj);
    if(typeof paintBldToGround==='function')paintBldToGround(bObj);
    if(!r.deferRebake&&typeof rebakeGround==='function')rebakeGround();
    if(r.persist!==false){
      sp.customBuildings[bid]={
        id:bid,name:bObj.n,info:bObj.i,color:bObj.col||bObj.c,x:fx,z:fz,w:r.w,d:r.d,h:r.h,
        district:val.district,category:r.category,subcategory:r.subcategory,owner:ent.owner,
        parcelId:val.parcelId,createdDay:S.d||1,entrySide,sitePlan:val.sitePlan
      };
    }
    sp.history.unshift({day:S.d||1,ev:'build',id:bid,name:bObj.n,district:val.district,x:fx,z:fz});
    if(sp.history.length>50)sp.history.length=50;
    this.assignAddress(bid,{street:val.sitePlan&&val.sitePlan.accessBounds?'':'',number:0});
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'building_added',entityId:bid,parcelId:val.parcelId,district:val.district,x:fx,z:fz});
    return {ok:true,id:bid,entity:ent,building:bObj,relocated:(fx!==r.x||fz!==r.z)};
  },

  // Ampliación de edificio existente validando superficie adicional
  expandBuilding(id,addW,addD){
    const sp=this.ensure();
    const ent=this.entities[id];
    if(!ent)return {ok:false,reason:'Edificio no encontrado en el registro espacial.'};
    const newW=+(ent.w+(addW||0)).toFixed(2),newD=+(ent.d+(addD||0)).toFixed(2);
    const val=this.validatePlacement({
      x:ent.x,z:ent.z,w:newW,d:newD,district:ent.district,
      category:ent.category,subcategory:ent.subcategory,owner:ent.owner,ignoreId:id,parcelId:ent.parcelId,
      entrySide:ent.sitePlan&&ent.sitePlan.entrySide,
      int:ent.ref&&ent.ref.int?{id:ent.ref.int.id}:undefined
    });
    if(!val.ok)return {ok:false,code:val.code,reason:`Ampliación rechazada: ${val.reason}`};
    this.GRID.releaseEntity(id);
    ent.w=newW;ent.d=newD;ent.area=+(newW*newD).toFixed(1);ent.bounds=val.bounds;
    ent.sitePlan=val.sitePlan;
    ent.occupiedCells=val.sitePlan.occupiedCells;
    this.GRID.claimEntity(ent);
    if(ent.ref){ent.ref.w=newW;ent.ref.d=newD}
    if(ent.sitePlan&&ent.utilityBoxId){
      const box=typeof UBOX!=='undefined'&&UBOX.find(item=>(item.bId||item.id)===ent.utilityBoxId);
      if(box){
        const utility=this.GRID.planUtilityBox({int:{id:ent.utilityBoxId},ignoreId:id},this.parcels[ent.parcelId],
          Object.assign({x:ent.x,z:ent.z,w:newW,d:newD},val.bounds),ent.sitePlan.accessBounds,ent.sitePlan.entrySide);
        if(utility.ok)this.GRID.attachUtilityBox(ent,utility.plan);
        else{
          ent.utilityIssue=utility.reason;
          box.spatialError=utility.reason;
        }
      }
    }
    sp.expansions[id]={w:newW,d:newD,day:S.d||1};
    if(sp.customBuildings[id]){
      sp.customBuildings[id].w=newW;sp.customBuildings[id].d=newD;
      sp.customBuildings[id].sitePlan=ent.sitePlan;
    }
    sp.history.unshift({day:S.d||1,ev:'expand',id,w:newW,d:newD});
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'building_expanded',entityId:id,parcelId:ent.parcelId,w:newW,d:newD});
    return {ok:true,id,w:newW,d:newD,area:ent.area};
  },

  // Demolición de edificio y liberación de parcela
  demolishBuilding(id){
    const sp=this.ensure();
    const ent=this.entities[id];
    if(!ent)return {ok:false,reason:'Edificio no encontrado.'};
    if(ent.parcelId&&this.parcels[ent.parcelId]){
      this.parcels[ent.parcelId].status='disponible';
      this.parcels[ent.parcelId].buildingId='';
    }
    if(this.index[ent.district])this.index[ent.district]=this.index[ent.district].filter(x=>x!==id);
    this.GRID.releaseEntity(id);
    if(typeof B!=='undefined'&&ent.ref){
      const idx=B.indexOf(ent.ref);
      if(idx>=0)B.splice(idx,1);
    }
    if(typeof UBOX!=='undefined'){
      for(let i=UBOX.length-1;i>=0;i--)if(UBOX[i].spatialEntityId===id)UBOX.splice(i,1);
    }
    delete this.entities[id];
    delete sp.customBuildings[id];
    if(!sp.demolished.includes(id))sp.demolished.push(id);
    sp.history.unshift({day:S.d||1,ev:'demolish',id,name:ent.name});
    delete S.spatial.addresses[id];
    this.rebuildTopology(true);
    this.notifySpatialMutation({type:'building_demolished',entityId:id,parcelId:ent.parcelId});
    return {ok:true,id,freedParcel:ent.parcelId};
  },

  clearNavigationCaches(){
    this._routeCache={};
    this._routeAdjacency={};
  },

  resetSession(cleanupIds){
    const ids=new Set(Array.isArray(cleanupIds)?cleanupIds:[]);
    if(typeof S!=='undefined'&&S&&S.spatial&&S.spatial.customBuildings){
      Object.keys(S.spatial.customBuildings).forEach(id=>ids.add(id));
    }
    if(this.entities){
      for(const [id,ent] of Object.entries(this.entities)){
        if(ent&&(ent.origin==='custom'||ids.has(id))){
          ids.add(id);
        }
      }
    }
    let removed=0;
    for(const id of ids){
      const ent=this.entities&&this.entities[id];
      if(ent){
        if(ent.parcelId&&this.parcels&&this.parcels[ent.parcelId]){
          this.parcels[ent.parcelId].status='disponible';
          this.parcels[ent.parcelId].buildingId='';
        }
        if(this.index&&this.index[ent.district]){
          this.index[ent.district]=this.index[ent.district].filter(x=>x!==id);
        }
        if(this.GRID&&typeof this.GRID.releaseEntity==='function')this.GRID.releaseEntity(id);
        if(typeof B!=='undefined'&&Array.isArray(B)&&ent.ref){
          const idx=B.indexOf(ent.ref);
          if(idx>=0)B.splice(idx,1);
        }
        delete this.entities[id];
        removed++;
      }
      if(typeof B!=='undefined'&&Array.isArray(B)){
        for(let i=B.length-1;i>=0;i--){
          const b=B[i];
          if(b&&(b.wsdId===id||(b.int&&b.int.id===id&&b.wsdId))){
            B.splice(i,1);
            removed++;
          }
        }
      }
      if(typeof UBOX!=='undefined'&&Array.isArray(UBOX)){
        for(let i=UBOX.length-1;i>=0;i--){
          if(UBOX[i]&&UBOX[i].spatialEntityId===id)UBOX.splice(i,1);
        }
      }
    }
    if(this.roadClosures)this.roadClosures={};
    this.clearNavigationCaches();
    if(typeof this.rebuildTopology==='function')this.rebuildTopology(true);
    return {ok:true,removed,clearedIds:Array.from(ids)};
  },

  restoreCustomBuildings(){
    const sp=S.spatial;
    if(!sp||!sp.customBuildings)return;
    for(const cb of Object.values(sp.customBuildings)){
      if(this.entities[cb.id])continue;
      // Los distritos de expansión se registran después del arranque de WSD.
      // Restaurarlos antes deja edificios permanentes sin parcela ni acceso.
      if(!this.DISTRICTS[cb.district])continue;
      const cbFl=cb.category==='residencial'?'wood':cb.category==='institucional'?'marble':cb.category==='industrial'?'cement':'tile';
      const cbWc=cb.category==='industrial'?'#cbd5e1':cb.category==='institucional'?'#dbeafe':cb.category==='recreativa'?'#fef3c7':'#f5ebd6';
      const int=cb.entrySide?{id:cb.id,fl:cbFl,wc:cbWc,category:cb.category||'comercial',dw:Math.min(2,cb.w),entrySide:cb.entrySide,st:[]}:null;
      const val=int?this.validatePlacement({
        id:cb.id,name:cb.name,x:cb.x,z:cb.z,w:cb.w,d:cb.d,h:cb.h,district:cb.district,
        category:cb.category,subcategory:cb.subcategory,owner:cb.owner,parcelId:cb.parcelId,int
      }):{ok:false,reason:'Construcción guardada antes de registrar accesos y contadores.'};
      const buildInt=val.ok?Object.assign({},int,{entrySide:val.sitePlan.entrySide}):int;
      const bObj=val.ok&&typeof bld==='function'
        ?bld(cb.x,cb.z,cb.w,cb.d,cb.h,cb.color||'#64748b',cb.name,cb.info||'',null,buildInt,cb.district)
        :{x:cb.x,z:cb.z,w:cb.w,d:cb.d,h:cb.h,col:cb.color||'#64748b',c:cb.color||'#64748b',n:cb.name,i:cb.info||'',sty:cb.district,int:buildInt,wsdId:cb.id};
      bObj.wsdId=cb.id;
      bObj.c=cb.color||'#64748b';
      if(typeof B!=='undefined'&&B.indexOf(bObj)<0)B.push(bObj);
      this.registerEntity(bObj,{
        id:cb.id,district:cb.district,parcelId:val.ok?val.parcelId:cb.parcelId,category:cb.category,
        subcategory:cb.subcategory,owner:cb.owner,origin:'custom',createdDay:cb.createdDay,sitePlan:val.ok?val.sitePlan:null
      });
      if(!val.ok){
        this.entities[cb.id].restoreIssue=val.reason;
        this.recordBuildFailure(cb,{code:'legacy_build_unvalidated',reason:val.reason});
      }else if(this.INT&&this.INT.registerBuildingInterior)this.INT.registerBuildingInterior(bObj);
    }
  },

  // --- FASE 12: Auditoría Urbana Completa y Diagnóstico ---
  auditWorld(){
    this.ensure();
    const ents=Object.values(this.entities);
    const conflicts=[];
    const idCount={};
    for(const e of ents){
      idCount[e.id]=(idCount[e.id]||0)+1;
      if(!e.id||e.w<=0||e.d<=0)conflicts.push({type:'invalid_dims',id:e.id,name:e.name,district:e.district});
      if(!this.insideDistrict(e.bounds,e.district))conflicts.push({type:'out_of_bounds',id:e.id,name:e.name,district:e.district,x:e.x,z:e.z});
      const misaligned=['x0','x1','z0','z1'].filter(edge=>!this.GRID.isGridLine(e.bounds[edge]));
      if(misaligned.length){
        conflicts.push({
          type:'grid_misaligned',id:e.id,name:e.name,district:e.district,
          position:{x:e.x,z:e.z},dimensions:{w:e.w,d:e.d},edges:misaligned,
          occupiedCells:e.occupiedCells.map(cell=>cell.id)
        });
      }
      for(const rd of this.roadNetwork()){
        if(this.boxesOverlap(e.bounds,rd,-0.1))conflicts.push({type:'road_invasion',id:e.id,name:e.name,road:rd.name,district:e.district,x:e.x,z:e.z});
      }
      for(const sidewalk of this.sidewalks()){
        if(this.boxesOverlap(e.bounds,sidewalk,-0.1))conflicts.push({type:'sidewalk_invasion',id:e.id,name:e.name,sidewalk:sidewalk.name,district:e.district,x:e.x,z:e.z});
      }
      if(e.ref&&e.ref.int&&!e.ref.int.openAir&&
        (!e.sitePlan||!e.sitePlan.accessBounds)&&!e.legacyAccess){
        conflicts.push({type:'missing_access_route',id:e.id,name:e.name,district:e.district,x:e.x,z:e.z,reason:'Construcción heredada sin ruta peatonal registrada.'});
      }
      if(e.ref&&e.ref.int&&e.ref.int.id){
        const utility=typeof UBOX!=='undefined'&&UBOX.find(item=>(item.bId||item.id)===e.ref.int.id);
        if(!utility||!e.utilityBounds){
          conflicts.push({type:'missing_utility_box',id:e.id,name:e.name,district:e.district,x:e.x,z:e.z,reason:e.utilityIssue||'No hay contador anclado y validado.'});
        }else if(utility.spatialError){
          conflicts.push({type:'invalid_utility_box',id:e.id,name:e.name,utilityId:e.ref.int.id,position:{x:utility.x,z:utility.z},reason:utility.spatialError});
        }
      }
      for(const pr of this.PROTECTED){
        if(this.boxesOverlap(e.bounds,pr,-0.1))conflicts.push({type:'park_or_protected',id:e.id,name:e.name,zone:pr.name,district:e.district,x:e.x,z:e.z});
      }
    }
    for(const parcel of Object.values(this.parcels)){
      const misaligned=['x0','x1','z0','z1'].filter(edge=>!this.GRID.isGridLine(parcel.bounds[edge]));
      if(parcel.custom&&misaligned.length){
        conflicts.push({type:'parcel_grid_misaligned',id:parcel.id,edges:misaligned,bounds:parcel.bounds});
      }
    }
    for(const [id,cnt] of Object.entries(idCount)){
      if(cnt>1)conflicts.push({type:'duplicate_id',id,count:cnt});
    }
    for(const [cellId,owners] of Object.entries(this.GRID.occupancy)){
      if(owners.length>1){
        const cell=this.GRID.cellsForBounds({
          x0:Number(cellId.split('_')[1])*this.GRID.cellSize,
          x1:(Number(cellId.split('_')[1])+1)*this.GRID.cellSize,
          z0:Number(cellId.split('_')[2])*this.GRID.cellSize,
          z1:(Number(cellId.split('_')[2])+1)*this.GRID.cellSize
        })[0];
        conflicts.push({
          type:'grid_cell_overlap',cell:cellId,coordinates:{x:cell.x0,z:cell.z0},
          owners:owners.map(id=>({id,name:this.entities[id]&&this.entities[id].name||id}))
        });
      }
    }
    // Chequear solapamientos por distrito (optimizado)
    for(const [did,ids] of Object.entries(this.index)){
      for(let i=0;i<ids.length;i++){
        for(let j=i+1;j<ids.length;j++){
          const a=this.entities[ids[i]],b=this.entities[ids[j]];
          if(a&&b&&this.boxesOverlap(a.bounds,b.bounds,-0.05)){
            conflicts.push({type:'building_overlap',a:a.id,aName:a.name,b:b.id,bName:b.name,district:did});
          }
        }
      }
    }
    const summary={
      districts:Object.keys(this.DISTRICTS).length,
      totalEntities:ents.length,
      totalParcels:Object.keys(this.parcels).length,
      protectedZones:this.PROTECTED.length,
      rejectedBuilds:this.rejectedBuilds.length,
      conflictsCount:conflicts.length,
      conflicts
    };
    return summary;
  },

  districtStats(){
    this.ensure();
    const out={};
    for(const d of Object.values(this.DISTRICTS)){
      const ps=Object.values(this.parcels).filter(p=>p.district===d.id);
      out[d.id]={
        name:d.name,
        entities:(this.index[d.id]||[]).length,
        parcelsTotal:ps.length,
        available:ps.filter(p=>p.status==='disponible').length,
        occupied:ps.filter(p=>p.status==='ocupada').length,
        protected:ps.filter(p=>p.status==='protegida').length
      };
    }
    return out;
  },

  openAuditDlg(){
    const au=this.auditWorld();
    const iau=this.INT?this.INT.auditAllInteriors():{interiorsCount:0,objectsCount:0,conflictsCount:0};
    const st=this.districtStats();
    const rows=Object.values(st).map(d=>`<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(d.name)}</b></span><span>${d.entities} edif · ${d.available} libres · ${d.protected} prot.</span></div>`).join('');
    const conflictRows=au.conflicts.slice(0,8).map(item=>
      `<div style="font-size:10px;padding:2px 0">${esc(item.type)} · ${esc(item.name||item.aName||item.cell||item.id||'Conflicto espacial')}</div>`
    ).join('');
    const rejectedRows=this.rejectedBuilds.slice(-5).reverse().map(item=>{
      const diag=item.diagnostic||{},pos=diag.position||{},cells=(diag.occupiedCells||[]).map(cell=>cell.id).join(', ');
      const conflict=diag.conflict&&diag.conflict.name?` · Conflicto: ${esc(diag.conflict.name)}`:'';
      return `<div style="font-size:10px;padding:2px 0">${esc(diag.object||'Construcción')} · ${esc(item.code)} · (${esc(pos.x)}, ${esc(pos.z)}) · Celdas: ${esc(cells||'—')}${conflict}<br>${esc(item.reason)}</div>`;
    }).join('');
    const html=`<div class="card"><h4><span>🗺️ World Spatial Director · Auditoría</span><span>${au.conflictsCount===0&&iau.conflictsCount===0?'✅ 0 Conflictos':'⚠️ '+(au.conflictsCount+iau.conflictsCount)+' Conflictos'}</span></h4>${rows}`
      +`<div style="margin-top:6px;font-size:11px;color:var(--mut)">Exterior: <b>${au.totalEntities}</b> edificios · <b>${au.totalParcels}</b> parcelas · <b>${au.rejectedBuilds}</b> construcciones rechazadas.<br>Interiores: <b>${iau.interiorsCount}</b> planos · <b>${iau.objectsCount}</b> objetos · <b>${iau.conflictsCount}</b> conflictos.</div>`
      +`${conflictRows?`<div style="margin-top:6px"><b>Conflictos detectados</b>${conflictRows}</div>`:''}`
      +`${rejectedRows?`<div style="margin-top:6px"><b>Últimos rechazos</b>${rejectedRows}</div>`:''}</div>`;
    show({n:'🗺️ Planificación Urbana e Interiores',o:()=>[['← Cerrar',()=>{closeDlg();return ''}]]},'Registro espacial centralizado de los 4 distritos y todos los interiores.',html);
  },

  // =========================================================================
  // EXTENSIÓN: SISTEMA DE CELDAS, PARCELAS Y PLANIFICACIÓN ESPACIAL DE INTERIORES
  // =========================================================================
  INT:{
    interiors:{},
    _inited:false,
    subCellSize:0.25,

    cellsForBounds(bounds){
      const size=this.subCellSize,eps=1e-8;
      const x0=Math.floor((bounds.x0+eps)/size),x1=Math.ceil((bounds.x1-eps)/size)-1;
      const z0=Math.floor((bounds.z0+eps)/size),z1=Math.ceil((bounds.z1-eps)/size)-1;
      const cells=[];
      for(let cx=x0;cx<=x1;cx++){
        for(let cz=z0;cz<=z1;cz++)cells.push(`i_${cx}_${cz}`);
      }
      return cells;
    },

    ensure(){
      const sp=WSD.ensure();
      if(!sp.interiors||typeof sp.interiors!=='object')sp.interiors={};
      if(!this._inited){
        this._inited=true;
        this.syncExistingInteriors();
        this.restoreSavedInteriors();
      }else if(typeof B!=='undefined'){
        for(const building of B){
          if(building.int&&building.int.id&&!this.interiors[`int_${building.int.id}`])
            this.registerBuildingInterior(building);
        }
      }
      return sp.interiors;
    },

    // Construye cuadrícula local de celdas (1m x 1m) para un interior
    buildCells(intRec){
      const cells={};
      const hw=intRec.w/2,hd=intRec.d/2;
      const cols=Math.max(1,Math.floor(intRec.w)),rows=Math.max(1,Math.floor(intRec.d));
      for(let ix=0;ix<cols;ix++){
        for(let iz=0;iz<rows;iz++){
          const lx=-hw+ix+0.5,lz=-hd+iz+0.5;
          const room=intRec.rooms.find(rm=>lx>=rm.x0&&lx<=rm.x1&&lz>=rm.z0&&lz<=rm.z1);
          const cid=`c_${ix}_${iz}`;
          cells[cid]={
            id:cid,cx:ix,cz:iz,x:+lx.toFixed(2),z:+lz.toFixed(2),w:1,d:1,
            roomId:room?room.id:'principal',
            surface:intRec.surface||'tile',
            status:'libre',
            objectIds:[]
          };
        }
      }
      intRec.cells=cells;
      this.refreshCellStates(intRec);
    },

    refreshCellStates(intRec){
      for(const c of Object.values(intRec.cells)){
        const cBox={x0:c.x-0.5,x1:c.x+0.5,z0:c.z-0.5,z1:c.z+0.5};
        c.objectIds=[];
        c.status='libre';
        // Paredes internas bloquean la celda
        if(intRec.walls.some(w=>WSD.boxesOverlap(cBox,w,-0.02))){c.status='bloqueada';continue}
        // Zona de puerta es transitable obligatoria (restringida para muebles)
        if(intRec.doors.some(dr=>WSD.boxesOverlap(cBox,dr.clearanceBox,-0.02))){c.status='transitable'}
      }
      for(const obj of Object.values(intRec.objects)){
        for(const c of Object.values(intRec.cells)){
          const cBox={x0:c.x-0.5,x1:c.x+0.5,z0:c.z-0.5,z1:c.z+0.5};
          if(WSD.boxesOverlap(cBox,obj.bounds,-0.05)){
            c.status='ocupada';
            c.objectIds.push(obj.id);
          }
        }
      }
    },

    makeInteractBox(x,z,w,d,rot,dist){
      const r=(((rot||0)%360)+360)%360;
      const idist=dist!==undefined?dist:0.75;
      if(idist<=0)return null;
      if(r===180)return {x0:x-w/2+0.1,x1:x+w/2-0.1,z0:z-d/2-idist,z1:z-d/2};
      if(r===90)return {x0:x+w/2,x1:x+w/2+idist,z0:z-d/2+0.1,z1:z+d/2-0.1};
      if(r===270)return {x0:x-w/2-idist,x1:x-w/2,z0:z-d/2+0.1,z1:z+d/2-0.1};
      return {x0:x-w/2+0.1,x1:x+w/2-0.1,z0:z+d/2,z1:z+d/2+idist}; // Frente (+Z)
    },

    registerInterior(cfg){
      const w=Number(cfg.w)||8,d=Number(cfg.d)||6,h=Number(cfg.h)||3.4;
      const hw=w/2,hd=d/2;
      const rooms=(cfg.rooms&&cfg.rooms.length)?cfg.rooms:[{id:'principal',name:'Espacio Principal',zone:cfg.zone||'general',x0:-hw,x1:hw,z0:-hd,z1:hd}];
      const doors=(cfg.doors&&cfg.doors.length)?cfg.doors:[{id:'door_main',x:0,z:hd,w:cfg.dw||1.8,clearanceBox:{x0:-(cfg.dw||1.8)/2-0.25,x1:(cfg.dw||1.8)/2+0.25,z0:hd-1.35,z1:hd+0.2}}];
      const rec={
        id:cfg.id,
        buildingId:cfg.buildingId||`bld_${cfg.id}`,
        name:cfg.name||cfg.id,
        category:cfg.category||'general',
        w:+w.toFixed(2),d:+d.toFixed(2),h:+h.toFixed(2),
        originX:cfg.originX||0,originZ:cfg.originZ||0,
        orientation:cfg.orientation||0,
        surface:cfg.surface||'tile',
        rooms,
        walls:(cfg.walls||[]).map(wl=>Array.isArray(wl)?{x0:wl[0],z0:wl[1],x1:wl[2],z1:wl[3]}:wl),
        doors,
        cells:{},
        objects:{},
        reservations:{}
      };
      this.interiors[rec.id]=rec;
      this.buildCells(rec);
      return rec;
    },

    doorForBuilding(b){
      const side=b.int.entrySide||'north',dw=b.int.dw||1.8,hw=b.w/2,hd=b.d/2;
      let door;
      if(side==='south')door={id:'door_main',x:0,z:-hd,w:dw,clearanceBox:{x0:-dw/2-.25,x1:dw/2+.25,z0:-hd-.2,z1:-hd+1.35}};
      else if(side==='east')door={id:'door_main',x:hw,z:0,w:dw,clearanceBox:{x0:hw-1.35,x1:hw+.2,z0:-dw/2-.25,z1:dw/2+.25}};
      else if(side==='west')door={id:'door_main',x:-hw,z:0,w:dw,clearanceBox:{x0:-hw-.2,x1:-hw+1.35,z0:-dw/2-.25,z1:dw/2+.25}};
      else door={id:'door_main',x:0,z:hd,w:dw,clearanceBox:{x0:-dw/2-.25,x1:dw/2+.25,z0:hd-1.35,z1:hd+.2}};
      return door;
    },

    registerBuildingInterior(b){
      if(!b||!b.int||!b.int.id)return null;
      const dw=b.int.dw||1.8,door=this.doorForBuilding(b);
      const rec=this.registerInterior({
        id:`int_${b.int.id}`,buildingId:b.wsdId||`bld_${b.int.id}`,
        name:b.n||b.int.id,category:WSD.inferCategory(b).cat,
        w:b.w,d:b.d,h:b.h,originX:b.x,originZ:b.z,
        surface:b.int.fl||'tile',dw,doors:[door]
      });
      (b.int.st||[]).forEach((item,index)=>{
        if(item.k==='door'||item.k==='stairs')return;
        const x=+(item.x-b.x).toFixed(2),z=+(item.z-b.z).toFixed(2);
        const w=Math.max(.4,Number(item.w)||1),d=Math.max(.4,Number(item.d)||.8),h=Math.max(.3,Number(item.h)||.9);
        const id=item.decorUid||`${rec.id}_obj_${index+1}`;
        const bounds=WSD.boxFromCenter(x,z,w,d,0);
        rec.objects[id]={
          id,name:item.n||item.k||'Objeto',category:item.k||'mueble',subcategory:item.k||'general',
          x,z,w,d,h,rotation:0,roomId:'principal',support:'piso',
          interactDist:.6,interactBox:this.makeInteractBox(x,z,w,d,0,.6),
          bounds,functional:true,reservedBy:'',_liveSource:true
        };
      });
      this.refreshCellStates(rec);
      return rec;
    },

    syncExistingInteriors(){
      // 1. Edificios walk-in en B (coordenadas locales respecto a b.x, b.z)
      if(typeof B!=='undefined'){
        for(const b of B){
          if(!b||!b.int||!b.int.id)continue;
          this.registerBuildingInterior(b);
        }
      }
      // 2. Plantas interiores en FLOORS
      if(typeof FLOORS!=='undefined'){
        for(const [fid,fl] of Object.entries(FLOORS)){
          const rooms=(fl.zones||[]).map((z,i)=>({id:`rm_${i+1}`,name:z.lb||`Zona ${i+1}`,zone:(z.lb||'general').toLowerCase(),x0:z.x,x1:z.x+z.w,z0:z.z,z1:z.z+z.d}));
          const rec=this.registerInterior({
            id:`fl_${fid}`,buildingId:`floor_${fid}`,name:fl.n||fid,category:'interior',
            w:fl.w,d:fl.d,h:fl.h,originX:0,originZ:0,rooms,walls:fl.walls||[],dw:1.8
          });
          (fl.st||[]).forEach((s,idx)=>{
            if(s.k==='door'||s.k==='stairs')return;
            const ow=Math.max(0.4,Number(s.w)||1),od=Math.max(0.4,Number(s.d)||0.8),oh=Math.max(0.3,Number(s.h)||0.9);
            const oid=`${rec.id}_obj_${idx+1}`;
            const bounds=WSD.boxFromCenter(s.x,s.z,ow,od,0);
            const rm=rec.rooms.find(r=>s.x>=r.x0&&s.x<=r.x1&&s.z>=r.z0&&s.z<=r.z1);
            rec.objects[oid]={
              id:oid,name:s.n||s.k||'Objeto',category:s.k||'mueble',subcategory:s.k||'general',
              x:+s.x.toFixed(2),z:+s.z.toFixed(2),w:ow,d:od,h:oh,rotation:0,
              roomId:rm?rm.id:'principal',support:'piso',interactDist:0.6,
              interactBox:this.makeInteractBox(s.x,s.z,ow,od,0,0.6),
              bounds,functional:true,reservedBy:'',_liveSource:true
            };
          });
          this.refreshCellStates(rec);
        }
      }
    },

    // --- Validación obligatoria de colocación interior (13 pasos) ---
    validateObjectPlacement(intId,req){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec)return {ok:false,code:'interior_not_found',reason:`Interior ${intId} no registrado.`};
      const r=req||{};
      const rot=(((r.rotation||0)%360)+360)%360;
      const swap=(rot===90||rot===270);
      const w=Number(swap?r.d:r.w)||1,d=Number(swap?r.w:r.d)||0.8,h=Number(r.h)||0.9;
      if(!Number.isFinite(Number(r.x))||!Number.isFinite(Number(r.z))||
         !Number.isFinite(w)||!Number.isFinite(d)||!Number.isFinite(h)||w<=0||d<=0||h<=0){
        return {ok:false,code:'invalid_dimensions',reason:'El objeto requiere coordenadas y dimensiones finitas mayores que cero.'};
      }
      if(h>rec.h-0.1)return {ok:false,code:'exceeds_height',reason:`Altura (${h}m) excede el techo (${rec.h}m).`};

      const hw=rec.w/2-0.15,hd=rec.d/2-0.15;
      const bounds=WSD.boxFromCenter(r.x,r.z,w,d,0);
      const occupiedCells=this.cellsForBounds(bounds);
      const gridAligned=[bounds.x0,bounds.x1,bounds.z0,bounds.z1].every(value=>{
        const units=value/this.subCellSize;
        return Math.abs(units-Math.round(units))<1e-8;
      });
      if(!gridAligned){
        const reason=`La huella debe coincidir con la subcuadrícula interior de ${this.subCellSize} m.`;
        return{
          ok:false,code:'grid_misaligned',reason,
          diagnostic:{object:r.name||r.id||'Objeto interior',position:{x:r.x,z:r.z},dimensions:{w,d},occupiedCells}
        };
      }
      for(const obj of Object.values(rec.objects)){
        if(r.ignoreId&&obj.id===r.ignoreId)continue;
        const shared=this.cellsForBounds(obj.bounds).find(cell=>occupiedCells.includes(cell));
        if(shared){
          const reason=`Subcelda ${shared} ya ocupada por ${obj.name} (${obj.id}).`;
          return{
            ok:false,code:'occupied_cell',conflictId:obj.id,reason,
            diagnostic:{
              object:r.name||r.id||'Objeto interior',position:{x:r.x,z:r.z},dimensions:{w,d},
              occupiedCells,conflict:{id:obj.id,name:obj.name,position:{x:obj.x,z:obj.z},bounds:obj.bounds},
              conflictCell:shared
            }
          };
        }
      }
      // 1. Dentro de límites del interior
      if(bounds.x0<-hw||bounds.x1>hw||bounds.z0<-hd||bounds.z1>hd){
        return {ok:false,code:'out_of_interior',reason:'El objeto se sale de los muros exteriores del interior.'};
      }
      // 2. No atravesar paredes/divisiones internas
      for(const wl of rec.walls){
        if(WSD.boxesOverlap(bounds,wl,0.04)){
          return {ok:false,code:'wall_collision',reason:'El objeto atraviesa una pared o división interior.'};
        }
      }
      // 3. No bloquear puertas ni su espacio de apertura
      for(const dr of rec.doors){
        if(WSD.boxesOverlap(bounds,dr.clearanceBox,0.05)){
          return {ok:false,code:'door_blocked',reason:'El objeto bloquea una puerta o su zona de apertura.'};
        }
      }
      // 4. No colisionar con otros objetos
      for(const obj of Object.values(rec.objects)){
        if(r.ignoreId&&obj.id===r.ignoreId)continue;
        if(WSD.boxesOverlap(bounds,obj.bounds,0.05)){
          return {ok:false,code:'object_overlap',conflictId:obj.id,reason:`Colisiona con objeto existente: ${obj.name} (${obj.id}).`};
        }
      }
      // 5. Verificar espacio de interacción / apertura frontal (nevera, cama, estufa, cajones)
      const idist=r.interactDist!==undefined?r.interactDist:0.65;
      const ibox=this.makeInteractBox(r.x,r.z,w,d,rot,idist);
      if(ibox){
        if(ibox.x0<-rec.w/2||ibox.x1>rec.w/2||ibox.z0<-rec.d/2||ibox.z1>rec.d/2){
          return {ok:false,code:'no_interaction_space',reason:'No queda espacio frontal suficiente para abrir/usar el objeto.'};
        }
        if(rec.walls.some(wl=>WSD.boxesOverlap(ibox,wl,-0.02))){
          return {ok:false,code:'no_interaction_space',reason:'Una pared bloquea la zona de uso/apertura del objeto.'};
        }
        for(const obj of Object.values(rec.objects)){
          if(r.ignoreId&&obj.id===r.ignoreId)continue;
          if(WSD.boxesOverlap(ibox,obj.bounds,-0.04)){
            return {ok:false,code:'no_interaction_space',conflictId:obj.id,reason:`${obj.name} bloquea el acceso/apertura de este equipo.`};
          }
        }
      }
      // 6. Habitación compatible
      const room=rec.rooms.find(rm=>r.x>=rm.x0&&r.x<=rm.x1&&r.z>=rm.z0&&r.z<=rm.z1)||rec.rooms[0];
      if(r.allowedRooms&&room&&!r.allowedRooms.some(ar=>room.zone.includes(ar)||room.id===ar)){
        return {ok:false,code:'room_incompatible',reason:`Este objeto no es compatible con la habitación «${room.name}».`};
      }
      return {ok:true,bounds,interactBox:ibox,w,d,h,rotation:rot,roomId:room?room.id:'principal',occupiedCells};
    },

    placeObject(intId,req){
      const saved=this.ensure();
      const val=this.validateObjectPlacement(intId,req);
      if(!val.ok)return val;
      const rec=this.interiors[intId];
      const oid=req.id||`${intId}_obj_${S.spatial.nextSeq++}`;
      const obj={
        id:oid,name:req.name||'Mueble',category:req.category||'mueble',subcategory:req.subcategory||'general',
        x:+req.x.toFixed(2),z:+req.z.toFixed(2),w:+val.w.toFixed(2),d:+val.d.toFixed(2),h:+val.h.toFixed(2),
        rotation:val.rotation,roomId:val.roomId,support:req.support||'piso',
        interactDist:req.interactDist!==undefined?req.interactDist:0.65,
        interactBox:val.interactBox,bounds:val.bounds,functional:true,reservedBy:''
      };
      obj.occupiedCells=val.occupiedCells;
      rec.objects[oid]=obj;
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,id:oid,object:obj};
    },

    moveObject(intId,objId,nx,nz,nRot){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,code:'not_found',reason:'Objeto no encontrado.'};
      const old=rec.objects[objId];
      const val=this.validateObjectPlacement(intId,{
        x:nx,z:nz,w:old.w,d:old.d,h:old.h,rotation:nRot!==undefined?nRot:old.rotation,
        interactDist:old.interactDist,ignoreId:objId
      });
      if(!val.ok)return val;
      old.x=+nx.toFixed(2);old.z=+nz.toFixed(2);old.w=+val.w.toFixed(2);old.d=+val.d.toFixed(2);
      old.rotation=val.rotation;old.roomId=val.roomId;old.bounds=val.bounds;old.interactBox=val.interactBox;
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,object:old};
    },

    removeObject(intId,objId){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,reason:'Objeto no encontrado.'};
      delete rec.objects[objId];
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,id:objId};
    },

    // --- Generador Inteligente de Interiores Diferenciados (plano -> habitaciones -> zonas -> muebles -> validación) ---
    generateInterior(spec){
      this.ensure();
      const s=spec||{};
      const kind=s.kind||'vivienda_pequena';
      const id=s.id||`gen_${kind}_${S.spatial.nextSeq++}`;
      const templates={
        vivienda_pequena:{
          w:8,d:6,h:3.2,surface:'wood',
          rooms:[{id:'sala',name:'Sala/Cocina',zone:'sala_cocina',x0:-4,x1:0,z0:-3,z1:3},{id:'dorm',name:'Dormitorio',zone:'dormitorio',x0:0,x1:4,z0:-3,z1:3}],
          walls:[{x0:-0.1,z0:-3,x1:0.1,z1:0.8}],
          items:[
            {name:'Estufa',category:'cocina',x:-2.75,z:-2.0,w:1.0,d:1.0,h:0.9,interactDist:0.75},
            {name:'Nevera',category:'cocina',x:-1.25,z:-2.0,w:1.0,d:1.0,h:1.8,interactDist:0.75},
            {name:'Cama',category:'dormitorio',x:2.0,z:-1.75,w:2.0,d:1.5,h:0.7,interactDist:0.75},
            {name:'Armario',category:'dormitorio',x:3.0,z:1.25,w:1.0,d:1.0,h:1.9,interactDist:0.75,rotation:270}
          ]
        },
        vivienda_grande:{
          w:14,d:10,h:3.5,surface:'wood',
          rooms:[
            {id:'cocina',name:'Cocina',zone:'cocina',x0:-7,x1:-2,z0:-5,z1:1},
            {id:'sala',name:'Sala Principal',zone:'sala',x0:-2,x1:3,z0:-5,z1:1},
            {id:'dorm',name:'Dormitorio Principal',zone:'dormitorio',x0:3,x1:7,z0:-5,z1:1},
            {id:'pasillo',name:'Pasillo',zone:'pasillo',x0:-7,x1:7,z0:1,z1:5}
          ],
          walls:[{x0:-2.1,z0:-5,x1:-1.9,z1:1},{x0:2.9,z0:-5,x1:3.1,z1:1}],
          items:[
            {name:'Estufa 4 Hornillas',category:'cocina',x:-5.5,z:-4.0,w:1.5,d:1.0,h:0.9,interactDist:0.75},
            {name:'Nevera Doble',category:'cocina',x:-3.5,z:-4.0,w:1.0,d:1.0,h:1.9,interactDist:0.75},
            {name:'Sofá Familiar',category:'sala',x:0.5,z:-3.75,w:2.5,d:1.0,h:0.75,interactDist:0.75},
            {name:'Smart TV',category:'sala',x:0.5,z:-1.0,w:1.5,d:0.5,h:1.1,interactDist:0.6,rotation:180},
            {name:'Cama King',category:'dormitorio',x:5.0,z:-3.5,w:2.0,d:1.5,h:0.7,interactDist:0.75},
            {name:'Escritorio',category:'dormitorio',x:5.0,z:-0.5,w:1.5,d:1.0,h:0.85,interactDist:0.7,rotation:180}
          ]
        },
        colmado:{
          w:10,d:7,h:3.6,surface:'tile',
          rooms:[{id:'tienda',name:'Área de Ventas',zone:'comercio',x0:-5,x1:5,z0:-3.5,z1:3.5}],
          walls:[],
          items:[
            {name:'Mostrador y Caja',category:'comercio',x:-2.0,z:-2.25,w:3.0,d:1.0,h:1.05,interactDist:0.75},
            {name:'Nevera Comercial',category:'comercio',x:3.25,z:-2.25,w:2.0,d:1.0,h:2.0,interactDist:0.75},
            {name:'Estantería Abarrotes 1',category:'comercio',x:-3.5,z:0.5,w:1.5,d:1.0,h:1.8,interactDist:0.7},
            {name:'Estantería Abarrotes 2',category:'comercio',x:3.5,z:0.5,w:1.5,d:1.0,h:1.8,interactDist:0.7}
          ]
        },
        taller:{
          w:12,d:8,h:4.2,surface:'cement',
          rooms:[{id:'bahia',name:'Bahía Mecánica',zone:'taller',x0:-6,x1:6,z0:-4,z1:4}],
          walls:[],
          items:[
            {name:'Plataforma de calibración',category:'taller',x:0,z:-1.25,w:3.0,d:2.0,h:2.4,interactDist:1.0},
            {name:'Banco de Herramientas',category:'taller',x:-4.25,z:-2.75,w:2.0,d:1.0,h:1.0,interactDist:0.75},
            {name:'Banco de bobinas y emisores',category:'taller',x:4.5,z:-2.75,w:1.5,d:1.0,h:1.2,interactDist:0.7},
            {name:'Estante Repuestos',category:'taller',x:-4.5,z:0.75,w:1.5,d:1.0,h:1.9,interactDist:0.7}
          ]
        },
        barberia:{
          w:8,d:6,h:3.4,surface:'tile',
          rooms:[
            {id:'corte',name:'Estaciones de Corte',zone:'barberia',x0:-4,x1:1,z0:-3,z1:3},
            {id:'espera',name:'Espera y Lavado',zone:'espera',x0:1,x1:4,z0:-3,z1:3}
          ],
          walls:[],
          items:[
            {name:'Espejo de Barbería',category:'barberia',x:-2.25,z:-2.5,w:1.5,d:0.5,h:1.4,interactDist:0.5},
            {name:'Sillón de Barbería',category:'barberia',x:-2.25,z:-1.0,w:1.0,d:1.0,h:1.15,interactDist:0.75},
            {name:'Lavacabezas',category:'barberia',x:2.5,z:-2.25,w:1.0,d:1.0,h:0.9,interactDist:0.75},
            {name:'Sillón de Espera',category:'espera',x:2.25,z:0.75,w:2.0,d:1.0,h:0.75,interactDist:0.75,rotation:180}
          ]
        },
        restaurante:{
          w:12,d:8,h:3.6,surface:'tile',
          rooms:[
            {id:'cocina',name:'Cocina',zone:'cocina',x0:-6,x1:-1,z0:-4,z1:0},
            {id:'comedor',name:'Comedor',zone:'comedor',x0:-1,x1:6,z0:-4,z1:4}
          ],
          walls:[{x0:-1.1,z0:-4,x1:-0.9,z1:0}],
          items:[
            {name:'Estufa Comercial',category:'cocina',x:-4.5,z:-3.0,w:1.5,d:1.0,h:1.15,interactDist:0.75},
            {name:'Nevera Comercial',category:'cocina',x:-2.25,z:-3.0,w:1.0,d:1.0,h:1.9,interactDist:0.75},
            {name:'Mostrador de Servicio',category:'comedor',x:2.0,z:-3.0,w:3.0,d:1.0,h:1.05,interactDist:0.75},
            {name:'Mesa de Comedor 1',category:'comedor',x:1.0,z:0.75,w:1.5,d:1.0,h:0.75,interactDist:0.75},
            {name:'Mesa de Comedor 2',category:'comedor',x:4.0,z:0.75,w:1.5,d:1.0,h:0.75,interactDist:0.75}
          ]
        },
        farmacia:{
          w:10,d:7,h:3.5,surface:'tile',
          rooms:[
            {id:'despacho',name:'Despacho',zone:'farmacia',x0:-5,x1:2,z0:-3.5,z1:3.5},
            {id:'almacen',name:'Almacén',zone:'almacen',x0:2,x1:5,z0:-3.5,z1:0.5}
          ],
          walls:[{x0:1.9,z0:-3.5,x1:2.1,z1:0.5}],
          items:[
            {name:'Mostrador de Despacho',category:'farmacia',x:-1.5,z:-2.25,w:3.0,d:1.0,h:1.05,interactDist:0.75},
            {name:'Estantería de Medicamentos',category:'farmacia',x:-3.5,z:0.5,w:1.5,d:1.0,h:1.9,interactDist:0.75},
            {name:'Nevera Farmacéutica',category:'almacen',x:3.5,z:-2.25,w:1.0,d:1.0,h:1.8,interactDist:0.75},
            {name:'Estante de Inventario',category:'almacen',x:3.5,z:1.25,w:1.5,d:1.0,h:1.8,interactDist:0.75,rotation:180}
          ]
        },
        lavanderia:{
          w:10,d:7,h:3.5,surface:'tile',
          rooms:[{id:'lavado',name:'Área de Lavado',zone:'lavanderia',x0:-5,x1:5,z0:-3.5,z1:3.5}],
          walls:[],
          items:[
            {name:'Lavadora Industrial 1',category:'lavanderia',x:-3.25,z:-2.25,w:1.5,d:1.0,h:1.2,interactDist:0.75},
            {name:'Lavadora Industrial 2',category:'lavanderia',x:-1.0,z:-2.25,w:1.5,d:1.0,h:1.2,interactDist:0.75},
            {name:'Secadora Industrial',category:'lavanderia',x:2.5,z:-2.25,w:1.5,d:1.0,h:1.2,interactDist:0.75},
            {name:'Mesa de Doblado',category:'lavanderia',x:2.5,z:0.75,w:2.0,d:1.0,h:0.85,interactDist:0.75}
          ]
        },
        clinica:{
          w:12,d:8,h:3.6,surface:'tile',
          rooms:[
            {id:'espera',name:'Recepción y Espera',zone:'espera',x0:-6,x1:0,z0:-4,z1:4},
            {id:'consultorio',name:'Consultorio',zone:'consultorio',x0:0,x1:6,z0:-4,z1:4}
          ],
          walls:[{x0:-0.1,z0:-4,x1:0.1,z1:0.5}],
          items:[
            {name:'Recepción Médica',category:'espera',x:-3.0,z:-2.75,w:2.5,d:1.0,h:1.05,interactDist:0.75},
            {name:'Sillón de Espera',category:'espera',x:-3.5,z:1.0,w:2.0,d:1.0,h:0.75,interactDist:0.75,rotation:180},
            {name:'Camilla Clínica',category:'consultorio',x:3.0,z:-2.5,w:2.0,d:1.5,h:0.85,interactDist:0.75},
            {name:'Gabinete Médico',category:'consultorio',x:4.0,z:1.0,w:1.5,d:1.0,h:1.8,interactDist:0.75,rotation:180}
          ]
        },
        cine:{
          w:14,d:10,h:4.2,surface:'tile',
          rooms:[
            {id:'pantalla',name:'Escenario y Pantalla',zone:'pantalla',x0:-7,x1:7,z0:-5,z1:-2},
            {id:'platea',name:'Platea',zone:'platea',x0:-7,x1:7,z0:-2,z1:5}
          ],
          walls:[],
          items:[
            {name:'Pantalla Panorámica',category:'cine',x:0,z:-4.25,w:6.0,d:0.5,h:3.0,interactDist:0.75},
            {name:'Butacas Fila 1 Izq',category:'cine',x:-3.5,z:-1.0,w:3.0,d:1.0,h:0.85,interactDist:0.75},
            {name:'Butacas Fila 1 Der',category:'cine',x:3.5,z:-1.0,w:3.0,d:1.0,h:0.85,interactDist:0.75},
            {name:'Butacas Fila 2 Izq',category:'cine',x:-3.5,z:1.5,w:3.0,d:1.0,h:0.85,interactDist:0.75},
            {name:'Butacas Fila 2 Der',category:'cine',x:3.5,z:1.5,w:3.0,d:1.0,h:0.85,interactDist:0.75}
          ]
        }
      };
      const tpl=templates[kind]||templates.vivienda_pequena;
      const rec=this.registerInterior({
        id,buildingId:s.buildingId||`bld_${id}`,name:s.name||`Interior ${kind}`,
        category:kind,w:s.w||tpl.w,d:s.d||tpl.d,h:s.h||tpl.h,
        surface:tpl.surface,rooms:tpl.rooms.map(r=>Object.assign({},r)),
        walls:tpl.walls.map(w=>Object.assign({},w))
      });
      const placed=[],rejected=[];
      for(const it of tpl.items){
        const r=this.placeObject(id,it);
        if(r.ok)placed.push(r.object);
        else rejected.push({item:it.name,reason:r.reason});
      }
      return {ok:rejected.length===0,id,interior:rec,placedCount:placed.length,rejected};
    },

    // --- Acceso y Reservas de Estación para NPCs ---
    canNpcAccess(intId,objId,npcName){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,reason:'Estación/objeto inexistente.'};
      const obj=rec.objects[objId];
      if(!obj.functional)return {ok:false,reason:'Equipo fuera de servicio.'};
      if(obj.reservedBy&&obj.reservedBy!==npcName)return {ok:false,reason:`En uso por ${obj.reservedBy}.`};
      if(obj.interactBox){
        for(const other of Object.values(rec.objects)){
          if(other.id===obj.id)continue;
          if(WSD.boxesOverlap(obj.interactBox,other.bounds,-0.04))return {ok:false,reason:`Acceso bloqueado por ${other.name}.`};
        }
      }
      return {ok:true,object:obj};
    },

    reserveObject(intId,objId,npcName){
      const chk=this.canNpcAccess(intId,objId,npcName);
      if(!chk.ok)return chk;
      chk.object.reservedBy=npcName||'NPC';
      return {ok:true,object:chk.object};
    },

    releaseObject(intId,objId,npcName){
      const rec=this.interiors[intId];
      if(rec&&rec.objects[objId]&&(!npcName||rec.objects[objId].reservedBy===npcName))rec.objects[objId].reservedBy='';
      return true;
    },

    // --- Persistencia y Migración de Interiores ---
    persistInterior(intId){
      const sp=S.spatial;
      if(!sp)return;
      sp.interiors=sp.interiors||{};
      const rec=this.interiors[intId];
      if(!rec)return;
      sp.interiors[intId]={
        id:rec.id,buildingId:rec.buildingId,name:rec.name,category:rec.category,
        w:rec.w,d:rec.d,h:rec.h,surface:rec.surface,
        originX:rec.originX,originZ:rec.originZ,orientation:rec.orientation,
        rooms:rec.rooms,walls:rec.walls,doors:rec.doors,objects:rec.objects
      };
    },

    restoreSavedInteriors(){
      const saved=(S.spatial&&S.spatial.interiors)||{};
      for(const [id,data] of Object.entries(saved)){
        const rec=this.registerInterior(data);
        rec.objects=Object.assign({},data.objects||{});
        if(id.startsWith('int_')&&typeof B!=='undefined'){
          const building=B.find(b=>b.int&&b.int.id===id.slice(4));
          if(building){
            rec.originX=building.x;rec.originZ=building.z;
            rec.doors=[this.doorForBuilding(building)];
          }
        }
        this.refreshCellStates(rec);
      }
    },

    // --- Auditoría de Todos los Interiores ---
    auditAllInteriors(){
      this.ensure();
      const conflicts=[];
      let objectsCount=0;
      for(const rec of Object.values(this.interiors)){
        const objs=Object.values(rec.objects);
        objectsCount+=objs.length;
        const seen=new Set();
        for(let i=0;i<objs.length;i++){
          const a=objs[i];
          if(!a.id||a.w<=0||a.d<=0)conflicts.push({type:'invalid_object',interiorId:rec.id,objId:a.id});
          if(seen.has(a.id))conflicts.push({type:'duplicate_obj_id',interiorId:rec.id,objId:a.id});
          seen.add(a.id);
          for(const wl of rec.walls){
            if(WSD.boxesOverlap(a.bounds,wl,-0.02))conflicts.push({type:'object_in_wall',interiorId:rec.id,objId:a.id,name:a.name});
          }
          for(let j=i+1;j<objs.length;j++){
            const b=objs[j];
            if(WSD.boxesOverlap(a.bounds,b.bounds,-0.05)){
              conflicts.push({type:'object_overlap',interiorId:rec.id,a:a.id,b:b.id});
            }
          }
        }
      }
      return {interiorsCount:Object.keys(this.interiors).length,objectsCount,conflictsCount:conflicts.length,conflicts};
    },

    // --- Auditoría de Plantas Superiores / Interiores Multi-Habitación (FLOORS) ---
    auditAllFloors(){
      const conflicts=[];
      let floorsCount=0,objectsCount=0;
      if(typeof FLOORS==='undefined')return {floorsCount:0,objectsCount:0,conflictsCount:0,conflicts};
      for(const fl of Object.values(FLOORS)){
        floorsCount++;
        const hw=fl.w/2,hd=fl.d/2;
        const st=fl.st||[];
        objectsCount+=st.length;
        const hasExit=st.some(s=>s.down||s.k==='door'||s.k==='stairs');
        if(!hasExit)conflicts.push({type:'floor_no_exit',floorId:fl.id});
        for(let i=0;i<st.length;i++){
          const a=st[i],ab=WSD.boxFromCenter(a.x,a.z,a.w||1,a.d||1,0);
          if(ab.x0<-hw-0.25||ab.x1>hw+0.25||ab.z0<-hd-0.25||ab.z1>hd+0.25){
            conflicts.push({type:'floor_out_of_bounds',floorId:fl.id,name:a.n});
          }
          for(let j=i+1;j<st.length;j++){
            const b=st[j],bb=WSD.boxFromCenter(b.x,b.z,b.w||1,b.d||1,0);
            if(WSD.boxesOverlap(ab,bb,-0.08)){
              conflicts.push({type:'floor_furniture_overlap',floorId:fl.id,a:a.n,b:b.n});
            }
          }
        }
      }
      return {floorsCount,objectsCount,conflictsCount:conflicts.length,conflicts};
    }
  },

  // =========================================================================
  // CUADRÍCULA MAESTRA, MANZANAS, PARCELAS VARIABLES, SNAP Y PROYECCIÓN MODE 7
  // Regla fundamental: el mundo lógico controla coordenadas; Mode 7 solo proyecta.
  // =========================================================================
  VOLUME:{
    cellHeight:1,
    chunkCells:16,

    worldToCell(x,y,z){
      if(![x,y,z].every(Number.isFinite))return null;
      const size=WSD.GRID.cellSize;
      const cx=Math.floor(x/size),cy=Math.floor(y/this.cellHeight),cz=Math.floor(z/size);
      return{id:`v_${cx}_${cy}_${cz}`,cx,cy,cz,
        bounds:{x0:cx*size,x1:(cx+1)*size,y0:cy*this.cellHeight,y1:(cy+1)*this.cellHeight,
          z0:cz*size,z1:(cz+1)*size}};
    },

    chunkForCell(cx,cz){
      const x=Math.floor(cx/this.chunkCells),z=Math.floor(cz/this.chunkCells);
      return{id:`chunk_${x}_${z}`,cx:x,cz:z};
    },

    inspect(x,y,z){
      WSD.ensure();
      const cell=this.worldToCell(x,y,z);
      if(!cell)return null;
      const {cx,cy,cz,bounds}=cell;
      const district=WSD.districtForPoint(x,z)||'exterior';
      const contains=box=>x>=box.x0&&x<box.x1&&z>=box.z0&&z<box.z1;
      const parcel=Object.values(WSD.parcels).find(item=>
        item.district===district&&!item.supersededBy&&contains(item.bounds))||null;
      const buildingIds=[];
      for(const entity of Object.values(WSD.entities)){
        const bottom=Number(entity.elevation)||0;
        if(entity.bounds&&WSD.boxesOverlap(bounds,entity.bounds,0)&&
           bounds.y0<bottom+(Number(entity.h)||0)&&bounds.y1>bottom){
          buildingIds.push(entity.id);
        }
      }
      const surface=cy===0;
      const road=surface?WSD.roadNetwork().find(item=>contains(item)):null;
      const sidewalk=surface?WSD.sidewalks().find(item=>contains(item)):null;
      const protectedArea=surface?WSD.PROTECTED.find(item=>contains(item)):null;
      const groundCellId=`g_${cx}_${cz}`;
      const reservationIds=surface?Object.entries((S.spatial&&S.spatial.reservations)||{})
        .filter(([,reservation])=>(reservation.occupiedCells||[]).some(item=>item.id===groundCellId))
        .map(([id])=>id):[];
      return{cell,chunk:this.chunkForCell(cx,cz),district,
        layer:cy<0?'subsuelo':cy===0?'suelo':'aire_o_interior',
        parcel:parcel?{id:parcel.id,status:parcel.status,owner:parcel.owner||'',zoning:parcel.zoning,
          buildingId:parcel.buildingId||''}:null,
        buildingIds,reservationIds,
        terrain:road?'carretera':sidewalk?'acera':protectedArea?protectedArea.cat||'protegido':
          parcel?parcel.terrain||'urbano':'exterior'};
    }
  },

  GRID:{
    cellSize:2,
    subCellsPerSide:4,
    subCellsPerCell:16,
    blocks:{},
    occupancy:{},
    debug:{enabled:false,grid:true,parcels:true,blocks:true,footprints:true,roads:true,protected:true,coords:true,
      lanes:true,sidewalks:true,nodes:true,connections:true,entrances:true,infrastructure:true,routes:true,conflicts:true},
    manual:{active:false,name:'',category:'comercial',w:6,d:6,h:4,rotation:0,color:'#38bdf8',parcelId:''},

    setCellSize(sz){
      if(Number(sz)!==2)return {ok:false,code:'fixed_grid',reason:'La cuadrícula maestra es fija: 2 m.'};
      this.cellSize=2;
      if(S.spatial)S.spatial.gridCellSize=2;
      return {ok:true,cellSize:2};
    },

    subCellSize(){
      return (this.cellSize||2)/this.subCellsPerSide;
    },

    // --- Conversión bidireccional exacta Mundo Lógico <-> Celdas <-> Pantalla Mode 7 ---
    worldToCell(x,z){
      const cs=this.cellSize||2;
      return {cx:Math.floor(x/cs),cz:Math.floor(z/cs),id:`g_${Math.floor(x/cs)}_${Math.floor(z/cs)}`};
    },

    isGridLine(value){
      const units=Number(value)/(this.cellSize||2);
      return Number.isFinite(units)&&Math.abs(units-Math.round(units))<1e-8;
    },

    cellsForBounds(bounds){
      const cs=this.cellSize||2,eps=1e-8;
      const cx0=Math.floor((bounds.x0+eps)/cs),cx1=Math.ceil((bounds.x1-eps)/cs)-1;
      const cz0=Math.floor((bounds.z0+eps)/cs),cz1=Math.ceil((bounds.z1-eps)/cs)-1;
      const cells=[];
      for(let cx=cx0;cx<=cx1;cx++){
        for(let cz=cz0;cz<=cz1;cz++){
          cells.push({id:`g_${cx}_${cz}`,cx,cz,x0:cx*cs,x1:(cx+1)*cs,z0:cz*cs,z1:(cz+1)*cs});
        }
      }
      return cells;
    },

    claimEntity(entity){
      const cells=entity.occupiedCells||this.cellsForBounds(entity.bounds);
      entity.occupiedCells=cells;
      for(const cell of cells){
        if(!this.occupancy[cell.id])this.occupancy[cell.id]=[];
        if(!this.occupancy[cell.id].includes(entity.id))this.occupancy[cell.id].push(entity.id);
      }
    },

    planUtilityBox(req,parcel,building,access,entrySide){
      if(typeof UBOX==='undefined')return{ok:false,code:'utility_registry_missing',reason:'El registro de contadores eléctricos no está disponible.'};
      const b=building,front=entrySide||'north';
      const sides=front==='north'||front==='south'?['east','west']:['north','south'];
      const occupiedByAccess=new Set(this.cellsForBounds(access).map(cell=>cell.id));
      const rejected=[];
      const existingBoxes=UBOX.filter(item=>(item.bId||item.id)!==(req.int&&req.int.id)&&
        item.x!==undefined&&item.z!==undefined);
      for(const side of sides){
        let bounds,clearance;
        if(side==='east'){
          const x=b.x+b.w/2;
          bounds={x0:x,x1:x+1,z0:b.z-.5,z1:b.z+.5};
          clearance={x0:bounds.x1,x1:bounds.x1+1,z0:b.z-.5,z1:b.z+.5};
        }else if(side==='west'){
          const x=b.x-b.w/2;
          bounds={x0:x-1,x1:x,z0:b.z-.5,z1:b.z+.5};
          clearance={x0:bounds.x0-1,x1:bounds.x0,z0:b.z-.5,z1:b.z+.5};
        }else if(side==='north'){
          const z=b.z+b.d/2;
          bounds={x0:b.x-.5,x1:b.x+.5,z0:z,z1:z+1};
          clearance={x0:b.x-.5,x1:b.x+.5,z0:bounds.z1,z1:bounds.z1+1};
        }else{
          const z=b.z-b.d/2;
          bounds={x0:b.x-.5,x1:b.x+.5,z0:z-1,z1:z};
          clearance={x0:b.x-.5,x1:b.x+.5,z0:bounds.z0-1,z1:bounds.z0};
        }
        if(['x0','x1','z0','z1'].some(edge=>Math.abs(bounds[edge]*2-Math.round(bounds[edge]*2))>1e-8)||
           ['x0','x1','z0','z1'].some(edge=>Math.abs(clearance[edge]*2-Math.round(clearance[edge]*2))>1e-8)){
          rejected.push({side,bounds,clearance,reason:'La posición del contador o su mantenimiento no coincide con la subcuadrícula de 0,5 m.'});
          continue;
        }
        const within=box=>box.x0>=parcel.bounds.x0-1e-8&&box.x1<=parcel.bounds.x1+1e-8&&
          box.z0>=parcel.bounds.z0-1e-8&&box.z1<=parcel.bounds.z1+1e-8;
        if(!within(bounds)||!within(clearance)){
          rejected.push({side,bounds,clearance,reason:'El contador o su espacio de mantenimiento excede la parcela.'});
          continue;
        }
        if(WSD.boxesOverlap(bounds,access,0)||WSD.boxesOverlap(clearance,access,0)){
          rejected.push({side,bounds,clearance,reason:'El contador o mantenimiento bloquea el camino de entrada.'});
          continue;
        }
        const road=WSD.roadNetwork().find(item=>WSD.boxesOverlap(bounds,item,0)||WSD.boxesOverlap(clearance,item,0));
        const sidewalk=WSD.sidewalks().find(item=>WSD.boxesOverlap(bounds,item,0)||WSD.boxesOverlap(clearance,item,0));
        const protectedZone=WSD.PROTECTED.find(item=>WSD.boxesOverlap(bounds,item,0)||WSD.boxesOverlap(clearance,item,0));
        const landmark=typeof LM!=='undefined'&&LM.find(item=>item&&item.sol&&
          (WSD.boxesOverlap(bounds,WSD.boxFromCenter(item.x,item.z,item.w||2,item.d||2,0))||
           WSD.boxesOverlap(clearance,WSD.boxFromCenter(item.x,item.z,item.w||2,item.d||2,0))));
        if(road||sidewalk||protectedZone||landmark){
          const conflict=road||sidewalk||protectedZone||landmark;
          rejected.push({side,bounds,clearance,conflictId:conflict.id||conflict.t||'landmark',reason:`Colisión con ${conflict.name||conflict.t||'un hito urbano'}.`});
          continue;
        }
        const conflictingBox=existingBoxes.find(item=>{
          const itemBounds=item.bounds||WSD.boxFromCenter(item.x,item.z,item.w||1,item.d||1,0);
          return WSD.boxesOverlap(bounds,itemBounds,0);
        });
        if(conflictingBox){
          rejected.push({side,bounds,clearance,conflictId:conflictingBox.bId||conflictingBox.id||'utility',reason:'El contador se solapa con otro contador eléctrico.'});
          continue;
        }
        const cells=[...this.cellsForBounds(bounds),...this.cellsForBounds(clearance)];
        const uniqueCells=cells.filter((cell,index,all)=>all.findIndex(other=>other.id===cell.id)===index);
        let conflictCell=null,conflictId='';
        for(const cell of uniqueCells){
          if(occupiedByAccess.has(cell.id)){conflictCell=cell;conflictId='access-route';break}
          const owner=(this.occupancy[cell.id]||[]).find(id=>id!==req.ignoreId);
          if(owner){conflictCell=cell;conflictId=owner;break}
          const reservation=Object.entries((S.spatial&&S.spatial.reservations)||{}).find(([id,res])=>
            id!==req.reservationId&&(res.occupiedCells||this.cellsForBounds(res.bounds)).some(item=>item.id===cell.id)
          );
          if(reservation){conflictCell=cell;conflictId=reservation[0];break}
        }
        if(conflictCell){
          rejected.push({
            side,bounds,clearance,conflictId,reason:`Celda ${conflictCell.id} ocupada o reservada.`,
            conflictCell:{id:conflictCell.id,coordinates:{x:conflictCell.x0,z:conflictCell.z0},bounds:{x0:conflictCell.x0,x1:conflictCell.x1,z0:conflictCell.z0,z1:conflictCell.z1}}
          });
          continue;
        }
        const plan={
          side,bounds,clearanceBounds:clearance,w:1,d:1,
          x:+((bounds.x0+bounds.x1)/2).toFixed(2),
          z:+((bounds.z0+bounds.z1)/2).toFixed(2),
          occupiedCells:uniqueCells
        };
        return{ok:true,plan};
      }
      return{
        ok:false,code:'utility_space_unavailable',
        reason:`No cabe un contador anclado de 1×1 m con 1 m de espacio de mantenimiento dentro de la parcela ${parcel.id}.`,
        candidates:rejected
      };
    },

    attachUtilityBox(entity,plan){
      if(typeof UBOX==='undefined'||!plan)return null;
      const building=entity.ref;
      const utilityId=(building&&building.int&&building.int.id)||entity.id;
      let box=UBOX.find(item=>(item.bId||item.id)===utilityId);
      if(!box){
        box={ubox:1,bId:utilityId,id:utilityId,cutUntil:0,n:`🔌 Caja de Conexiones · ${entity.name}`};
        UBOX.push(box);
      }
      Object.assign(box,{
        ubox:1,bId:utilityId,id:utilityId,b:building,sty:entity.district,
        x:plan.x,z:plan.z,w:plan.w,d:plan.d,face:plan.side,
        bounds:plan.bounds,maintenanceBounds:plan.clearanceBounds,
        spatialEntityId:entity.id,spatialError:''
      });
      entity.utilityBoxId=utilityId;
      entity.utilityBounds=plan.bounds;
      entity.utilityClearance=plan.clearanceBounds;
      return box;
    },

    ensureUtilityBox(entity){
      if(!entity||!entity.ref||!entity.ref.int||typeof UBOX==='undefined')return{ok:false,reason:'La propiedad no tiene identificador de servicio eléctrico.'};
      const building=entity.ref,id=building.int.id;
      const parcel=WSD.parcels[entity.parcelId];
      if(!parcel){
        entity.utilityIssue=`${entity.name}: no hay parcela asignada para anclar el contador.`;
        return{ok:false,reason:entity.utilityIssue};
      }
      const access=entity.sitePlan&&entity.sitePlan.accessBounds
        ?entity.sitePlan.accessBounds:{x0:building.x,x1:building.x,z0:building.z,z1:building.z};
      const buildingBox=Object.assign({x:entity.x,z:entity.z,w:entity.w,d:entity.d},entity.bounds);
      const plan=this.planUtilityBox({int:{id},ignoreId:entity.id},parcel,buildingBox,access,
        entity.sitePlan&&entity.sitePlan.entrySide||'north');
      if(!plan.ok){
        entity.utilityIssue=plan.reason;
        const existing=UBOX.find(item=>(item.bId||item.id)===id);
        if(existing)existing.spatialError=plan.reason;
        return plan;
      }
      const box=this.attachUtilityBox(entity,plan.plan);
      const currentCells=entity.occupiedCells||this.cellsForBounds(entity.bounds);
      const allCells=[...currentCells,...plan.plan.occupiedCells]
        .filter((cell,index,cells)=>cells.findIndex(item=>item.id===cell.id)===index);
      if(allCells.length!==currentCells.length){
        this.releaseEntity(entity.id);
        entity.occupiedCells=allCells;
        this.claimEntity(entity);
      }
      entity.utilityIssue='';
      return{ok:true,box};
    },

    ensureExistingUtilityBoxes(){
      if(WSD._utilitiesChecked||typeof UBOX==='undefined')return;
      WSD._utilitiesChecked=true;
      for(const entity of Object.values(WSD.entities)){
        if(!entity.ref||!entity.ref.int||!entity.ref.int.id)continue;
        const id=entity.ref.int.id;
        const matching=UBOX.filter(item=>(item.bId||item.id)===id);
        if(matching.length>1){
          const primary=matching[0];
          primary.cutUntil=Math.max(...matching.map(item=>Number(item.cutUntil)||0));
          for(const duplicate of matching.slice(1))UBOX.splice(UBOX.indexOf(duplicate),1);
        }
        this.ensureUtilityBox(entity);
      }
    },

    releaseEntity(id){
      for(const [cellId,owners] of Object.entries(this.occupancy)){
        const remaining=owners.filter(owner=>owner!==id);
        if(remaining.length)this.occupancy[cellId]=remaining;
        else delete this.occupancy[cellId];
      }
    },

    diagnostic(req,code,reason,conflictId){
      const r=req||{},w=Number(r.w)||0,d=Number(r.d)||0;
      const bounds=r.bounds||WSD.boxFromCenter(Number(r.x)||0,Number(r.z)||0,w,d,0);
      const cells=this.cellsForBounds(bounds);
      let conflict=null;
      if(conflictId){
        const entity=WSD.entities[conflictId];
        conflict=entity
          ?{id:entity.id,name:entity.name,position:{x:entity.x,z:entity.z},bounds:entity.bounds}
          :{id:conflictId};
      }
      return{
        object:r.name||r.id||'Construcción solicitada',
        code,reason,
        position:{x:r.x,z:r.z},
        dimensions:{w,d},
        bounds,
        occupiedCells:cells.map(cell=>({id:cell.id,cx:cell.cx,cz:cell.cz})),
        conflict
      };
    },

    validateFootprint(req){
      const r=req||{},bounds=r.bounds||WSD.boxFromCenter(r.x,r.z,r.w,r.d,0);
      const cells=this.cellsForBounds(bounds);
      const misaligned=['x0','x1','z0','z1'].filter(edge=>!this.isGridLine(bounds[edge]));
      if(misaligned.length){
        const reason=`La huella debe coincidir con líneas de la cuadrícula maestra de ${this.cellSize} m (${misaligned.join(', ')} desalineado).`;
        return{
          ok:false,code:'grid_misaligned',reason,
          diagnostic:this.diagnostic(r,'grid_misaligned',reason)
        };
      }
      for(const cell of cells){
        const owners=(this.occupancy[cell.id]||[]).filter(id=>id!==r.ignoreId);
        const         terrain=[
          ...WSD.roadNetwork().filter(road=>WSD.boxesOverlap(cell,road,0)).map(road=>({id:road.id,name:road.name,type:'road'})),
          ...WSD.sidewalks().filter(sidewalk=>WSD.boxesOverlap(cell,sidewalk,0)).map(sidewalk=>({id:sidewalk.id,name:sidewalk.name,type:'sidewalk'})),
          ...WSD.PROTECTED.filter(zone=>WSD.boxesOverlap(cell,zone,0)).map(zone=>({id:zone.id,name:zone.name,type:'protected'}))
        ];
        if(terrain.length){
          const reason=`Celda ${cell.id} restringida por ${terrain[0].name}.`;
          const diagnostic=this.diagnostic(r,'restricted_cell',reason,terrain[0].id);
          diagnostic.conflictCell={id:cell.id,cx:cell.cx,cz:cell.cz,bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}};
          diagnostic.conflict={id:terrain[0].id,name:terrain[0].name,type:terrain[0].type};
          return{ok:false,code:'restricted_cell',reason,conflictId:terrain[0].id,diagnostic};
        }
        if(typeof LM!=='undefined'){
          const landmark=LM.find((item,index)=>item&&item.sol&&
            this.cellsForBounds(WSD.boxFromCenter(item.x,item.z,item.w||2,item.d||2,0)).some(itemCell=>itemCell.id===cell.id));
          if(landmark){
            const reason=`Celda ${cell.id} ocupada por hito urbano ${landmark.t||'sin nombre'}.`;
            const diagnostic=this.diagnostic(r,'occupied_cell',reason,`landmark:${landmark.t||'static'}`);
            diagnostic.conflict={id:`landmark:${landmark.t||'static'}`,name:landmark.t||'Hito urbano',position:{x:landmark.x,z:landmark.z}};
            diagnostic.conflictCell={id:cell.id,cx:cell.cx,cz:cell.cz,bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}};
            return{ok:false,code:'occupied_cell',reason,conflictId:diagnostic.conflict.id,diagnostic};
          }
        }
        const reservation=Object.entries((S.spatial&&S.spatial.reservations)||{}).find(([id,res])=>
          id!==r.reservationId&&res.district===WSD.districtForPoint(r.x,r.z)&&
          (res.occupiedCells||this.cellsForBounds(res.bounds)).some(resCell=>resCell.id===cell.id)
        );
        if(owners.length||reservation){
          const conflictId=owners[0]||(reservation&&reservation[0])||'';
          const reason=owners.length
            ?`Celda ${cell.id} ya ocupada por ${owners.join(', ')}.`
            :`Celda ${cell.id} reservada por ${conflictId}.`;
          const diagnostic=this.diagnostic(r,'occupied_cell',reason,conflictId);
          diagnostic.conflictCell={id:cell.id,cx:cell.cx,cz:cell.cz,bounds:{x0:cell.x0,x1:cell.x1,z0:cell.z0,z1:cell.z1}};
          return{ok:false,code:'occupied_cell',reason,conflictId,diagnostic};
        }
      }
      return{ok:true,cells};
    },

    verifyEntity(entity,reservationId){
      const check=this.validateFootprint({
        x:entity.x,z:entity.z,w:entity.w,d:entity.d,bounds:entity.bounds,ignoreId:entity.id,reservationId
      });
      if(!check.ok)return check;
      const claimed=new Set((this.occupancy&&Object.keys(this.occupancy)||[]).filter(id=>(this.occupancy[id]||[]).includes(entity.id)));
      const missing=(entity.occupiedCells||[]).filter(cell=>!claimed.has(cell.id));
      if(missing.length){
        const reason=`La construcción ${entity.id} no registró todas sus celdas ocupadas.`;
        return{ok:false,reason,diagnostic:this.diagnostic(entity,'post_build_validation',reason)};
      }
      return{ok:true};
    },

    findParcelForBounds(bounds,district,parcelId,reservationId,ignoreId){
      const reservation=reservationId&&S.spatial&&S.spatial.reservations&&S.spatial.reservations[reservationId];
      const candidates=parcelId
        ?[WSD.parcels[parcelId]].filter(Boolean)
        :Object.values(WSD.parcels).filter(parcel=>parcel.district===district);
      return candidates.find(parcel=>{
        if(parcel.district!==district||parcel.restricted)return false;
        if(bounds.x0<parcel.bounds.x0-1e-8||bounds.x1>parcel.bounds.x1+1e-8||
           bounds.z0<parcel.bounds.z0-1e-8||bounds.z1>parcel.bounds.z1+1e-8)return false;
        if(parcel.status==='disponible'||parcel.status==='libre')return true;
        if(ignoreId&&parcel.buildingId===ignoreId)return true;
        return !!(reservation&&reservation.parcelId===parcel.id&&parcel.status==='reservada');
      })||null;
    },

    cellToWorld(cx,cz){
      const cs=this.cellSize||2;
      return {x:+(cx*cs+cs/2).toFixed(2),z:+(cz*cs+cs/2).toFixed(2),x0:cx*cs,x1:(cx+1)*cs,z0:cz*cs,z1:(cz+1)*cs};
    },

    worldToSubCell(x,z){
      const ss=this.subCellSize();
      return {sx:Math.floor(x/ss),sz:Math.floor(z/ss),id:`s_${Math.floor(x/ss)}_${Math.floor(z/ss)}`};
    },

    // Proyección exacta Mundo (x,y,z) -> Pantalla Mode 7 (sx,sy,scale), independiente de datos lógicos
    worldToScreen(x,y,z){
      if(typeof CX!=='number'||typeof CZ0!=='number'||typeof F!=='number'||typeof SW!=='number')return null;
      const zd=CZ0-z;
      if(zd<=0.8||zd>=90)return null;
      const s=F/zd;
      return {sx:SW/2+(x-CX)*s,sy:hy+(CH-(y||0))*s,scale:s,zd};
    },

    // Inversa exacta Pantalla Mode 7 (sx,sy) -> Mundo Lógico (x,z) sobre plano del terreno y=0
    screenToWorld(sx,sy){
      if(typeof CX!=='number'||typeof CZ0!=='number'||typeof F!=='number'||typeof SW!=='number'||sy<=hy+0.5)return null;
      const zd=(CH*F)/(sy-hy);
      if(zd<=0.8||zd>=140)return null;
      const z=CZ0-zd;
      const x=CX+((sx-SW/2)*zd)/F;
      return {x:+x.toFixed(2),z:+z.toFixed(2),zd:+zd.toFixed(2)};
    },

    // --- Ajuste automático (Snap) y Rotación real (0 / 90 / 180 / 270) ---
    rotatedDims(w,d,rotation){
      const rot=(((rotation||0)%360)+360)%360;
      const swap=(rot===90||rot===270);
      return {w:+(swap?d:w).toFixed(2),d:+(swap?w:d).toFixed(2),rotation:rot};
    },

    snapToGrid(x,z,w,d,rotation){
      const cs=this.cellSize||2;
      const dims=this.rotatedDims(w||6,d||6,rotation||0);
      const x0=Math.round((x-dims.w/2)/cs)*cs;
      const z0=Math.round((z-dims.d/2)/cs)*cs;
      const sx=x0+dims.w/2;
      const sz=z0+dims.d/2;
      const bounds=WSD.boxFromCenter(sx,sz,dims.w,dims.d,0);
      const cells=this.cellsForBounds(bounds).map(cell=>cell.id);
      return {x:+sx.toFixed(2),z:+sz.toFixed(2),w:dims.w,d:dims.d,rotation:dims.rotation,bounds,cells};
    },

    // --- Manzanas (Blocks) y Parcelas de tamaños/formas variadas ---
    createBlock(cfg){
      const sp=WSD.ensure();
      const x=Number(cfg.x),z=Number(cfg.z),w=Number(cfg.w),d=Number(cfg.d);
      if(![x,z,w,d].every(Number.isFinite)||w<=0||d<=0){
        return{ok:false,code:'invalid_dimensions',reason:'La manzana requiere coordenadas y dimensiones válidas.'};
      }
      const id=cfg.id||`blk_${sp.nextSeq++}`;
      const dist=cfg.district||WSD.districtForPoint(x,z)||'barrio';
      const bounds=WSD.boxFromCenter(x,z,w,d,0);
      if(['x0','x1','z0','z1'].some(edge=>!this.isGridLine(bounds[edge]))){
        return{ok:false,code:'grid_misaligned',reason:'Los límites de la manzana deben coincidir con la cuadrícula de 2 m.'};
      }
      if(!WSD.insideDistrict(bounds,dist))return{ok:false,code:'out_of_district',reason:'La manzana excede los límites del distrito.'};
      const road=WSD.roadNetwork().find(item=>WSD.boxesOverlap(bounds,item,0));
      if(road)return{ok:false,code:'road_collision',conflictId:road.id,reason:`La manzana invade ${road.name}.`};
      const sidewalk=WSD.sidewalks().find(item=>WSD.boxesOverlap(bounds,item,0));
      if(sidewalk)return{ok:false,code:'sidewalk_collision',conflictId:sidewalk.id,reason:`La manzana invade ${sidewalk.name}.`};
      const protectedZone=WSD.PROTECTED.find(item=>WSD.boxesOverlap(bounds,item,0));
      if(protectedZone)return{ok:false,code:'protected_zone',conflictId:protectedZone.id,reason:`La manzana invade ${protectedZone.name}.`};
      if(Object.values(this.blocks).some(block=>WSD.boxesOverlap(bounds,block.bounds,0))){
        return{ok:false,code:'block_overlap',reason:'La manzana se solapa con otra manzana registrada.'};
      }
      const blk={
        id,district:dist,name:cfg.name||`Manzana ${id}`,
        x:+x.toFixed(2),z:+z.toFixed(2),w:+w.toFixed(2),d:+d.toFixed(2),
        bounds,
        parcelIds:[],adjacentRoads:cfg.adjacentRoads||[]
      };
      this.blocks[id]=blk;
      sp.blocks[id]=blk;
      return {ok:true,block:blk};
    },

    createParcel(cfg){
      const sp=WSD.ensure();
      const x=Number(cfg.x),z=Number(cfg.z),w=cfg.w===undefined?8:Number(cfg.w),d=cfg.d===undefined?6:Number(cfg.d);
      if(![x,z,w,d].every(Number.isFinite)||w<=0||d<=0){
        return{ok:false,code:'invalid_dimensions',reason:'La parcela requiere coordenadas y dimensiones válidas.'};
      }
      const id=cfg.id||`prc_${sp.nextSeq++}`;
      const dist=cfg.district||WSD.districtForPoint(x,z)||'barrio';
      const box=WSD.boxFromCenter(x,z,w,d,0);
      if(['x0','x1','z0','z1'].some(edge=>!this.isGridLine(box[edge]))){
        return{ok:false,code:'grid_misaligned',reason:'Los límites de la parcela deben coincidir con la cuadrícula de 2 m.'};
      }
      if(!WSD.insideDistrict(box,dist))return{ok:false,code:'out_of_district',reason:'La parcela excede los límites del distrito.'};
      if(cfg.blockId&&this.blocks[cfg.blockId]){
        const block=this.blocks[cfg.blockId];
        if(box.x0<block.bounds.x0||box.x1>block.bounds.x1||box.z0<block.bounds.z0||box.z1>block.bounds.z1){
          return{ok:false,code:'parcel_out_of_block',reason:'La parcela excede los límites de su manzana.'};
        }
      }
      const overlapping=Object.values(WSD.parcels).filter(parcel=>parcel.district===dist&&WSD.boxesOverlap(box,parcel.bounds,0));
      const conflict=overlapping.find(parcel=>!parcel.generatedGrid||parcel.status!=='disponible'||parcel.restricted);
      if(conflict)return{ok:false,code:'parcel_overlap',conflictId:conflict.id,reason:`La parcela se solapa con ${conflict.id}, que no puede subdividirse.`};
      const hitRoad=WSD.roadNetwork().some(r=>WSD.boxesOverlap(box,r,-0.05));
      const hitSidewalk=WSD.sidewalks().some(s=>WSD.boxesOverlap(box,s,0));
      const hitProt=WSD.PROTECTED.some(pr=>WSD.boxesOverlap(box,pr,-0.05));
      if(hitRoad)return {ok:false,code:'road_collision',reason:'La parcela invade una carretera.'};
      if(hitSidewalk)return {ok:false,code:'sidewalk_collision',reason:'La parcela invade una acera.'};
      if(hitProt)return {ok:false,code:'protected_zone',reason:'La parcela invade un parque o zona protegida.'};
      const prc={
        id,blockId:cfg.blockId||'',district:dist,
        x:+x.toFixed(2),z:+z.toFixed(2),w:+w.toFixed(2),d:+d.toFixed(2),
        area:+(w*d).toFixed(1),shape:cfg.shape||(w===d?'cuadrada':'rectangular'),
        orientation:cfg.orientation||0,bounds:box,
        terrain:cfg.terrain||'urbano',zoning:cfg.zoning||'mixto',owner:cfg.owner||'',
        roadAccess:!!WSD.parcelFrontage({bounds:box}),
        status:'disponible',restricted:false,buildingId:'',custom:true
      };
      for(const baseParcel of overlapping){
        baseParcel.status='bloqueada_temp';
        baseParcel.restricted=true;
        baseParcel.supersededBy=id;
      }
      WSD.parcels[id]=prc;
      sp.customParcels[id]=prc;
      if(prc.blockId&&this.blocks[prc.blockId]&&!this.blocks[prc.blockId].parcelIds.includes(id)){
        this.blocks[prc.blockId].parcelIds.push(id);
      }
      return {ok:true,parcel:prc};
    },

    // Colocar edificio dentro de una parcela específica con snap, rotación y verificación estricta de límites de parcela
    placeOnParcel(parcelId,req){
      WSD.ensure();
      const prc=WSD.parcels[parcelId];
      if(!prc)return {ok:false,code:'parcel_not_found',reason:`Parcela ${parcelId} no existe.`};
      if(prc.status==='ocupada'||prc.buildingId)return {ok:false,code:'parcel_occupied',reason:`Parcela ${parcelId} ya está ocupada (${prc.buildingId}).`};
      if(prc.restricted||prc.status==='protegida')return {ok:false,code:'parcel_protected',reason:`Parcela ${parcelId} es zona protegida.`};

      const dims=this.rotatedDims(req.w||6,req.d||6,req.rotation||0);
      // Un edificio NO puede quedar parcialmente fuera de su parcela
      if(dims.w>prc.w+0.01||dims.d>prc.d+0.01){
        return {ok:false,code:'exceeds_parcel',reason:`El edificio (${dims.w}×${dims.d}m) excede la parcela ${parcelId} (${prc.w}×${prc.d}m).`};
      }
      const res=WSD.requestBuild(Object.assign({},req,{
        x:prc.x,z:prc.z,w:dims.w,d:dims.d,district:prc.district,parcelId,autoRelocate:false
      }));
      if(!res.ok)return res;
      res.entity.rotation=dims.rotation;
      res.entity.parcelId=parcelId;
      res.entity.elevation=req.elevation||0;
      if(S.spatial&&S.spatial.customBuildings[res.id]){
        S.spatial.customBuildings[res.id].rotation=dims.rotation;
        S.spatial.customBuildings[res.id].parcelId=parcelId;
        S.spatial.customBuildings[res.id].elevation=req.elevation||0;
      }
      prc.status='ocupada';
      prc.buildingId=res.id;
      return {ok:true,id:res.id,entity:res.entity,parcel:prc};
    },

    // Inspeccionar cualquier coordenada lógica del mundo (celda + parcela + edificio + distrito)
    inspectAt(x,z,y=0){
      WSD.ensure();
      const cell=this.worldToCell(x,z);
      const dist=WSD.districtForPoint(x,z)||'exterior';
      const prc=WSD.parcelAt(x,z);
      const ent=Object.values(WSD.entities).find(e=>x>=e.bounds.x0&&x<=e.bounds.x1&&z>=e.bounds.z0&&z<=e.bounds.z1)||null;
      const surface=WSD.classifySurfaceAt(x,z);
      const road=surface.road;
      const sidewalk=surface.sidewalk;
      const prot=WSD.PROTECTED.find(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)||null;
      return {
        x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),cell,district:dist,
        volume:WSD.VOLUME.inspect(x,y,z),
        parcel:prc?{id:prc.id,status:prc.status,zoning:prc.zoning,w:prc.w,d:prc.d,blockId:prc.blockId||''}:null,
        building:ent?{id:ent.id,name:ent.name,w:ent.w,d:ent.d,h:ent.h,rotation:ent.rotation||0}:null,
        surface:{primary:surface.primary,kind:surface.kind,name:surface.name,drivable:surface.drivable,
          roadType:road?road.type:'',roadName:road?road.name:'',sidewalkName:sidewalk?sidewalk.name:''},
        road:road?road.name:'',sidewalk:sidewalk?sidewalk.name:'',
        accessFrontage:prc?!!WSD.parcelFrontage(prc):false,protectedZone:prot?prot.name:''
      };
    },

    // --- Colocación Manual con Previsualización Mode 7 ---
    startManualPlace(cfg){
      const c=cfg||{};
      this.manual={active:true,name:c.name||'Edificio Nuevo',category:c.category||'comercial',w:c.w||6,d:c.d||6,h:c.h||4.2,rotation:c.rotation||0,color:c.color||'#38bdf8'};
      this.debug.enabled=true;
      return {ok:true};
    },

    rotateManualPreview(){
      if(!this.manual.active)return 0;
      this.manual.rotation=(this.manual.rotation+90)%360;
      return this.manual.rotation;
    },

    previewManualAt(x,z){
      const snap=this.snapToGrid(x,z,this.manual.w,this.manual.d,this.manual.rotation);
      const val=WSD.validatePlacement({x:snap.x,z:snap.z,w:snap.w,d:snap.d,category:this.manual.category});
      return Object.assign(snap,{valid:val.ok,reason:val.ok?'Válido para construir':val.reason});
    },

    confirmManualAt(x,z){
      if(!this.manual.active)return {ok:false,reason:'Modo manual inactivo.'};
      const pv=this.previewManualAt(x,z);
      if(!pv.valid)return {ok:false,reason:pv.reason};
      const res=WSD.requestBuild({name:this.manual.name,category:this.manual.category,x:pv.x,z:pv.z,w:pv.w,d:pv.d,h:this.manual.h,color:this.manual.color,autoRelocate:false});
      if(res.ok){
        res.entity.rotation=pv.rotation;
        this.manual.active=false;
      }
      return res;
    },

    toggleDebug(force){
      this.debug.enabled=force!==undefined?!!force:!this.debug.enabled;
      return this.debug.enabled;
    },

    setDebugLayer(layer,force){
      if(!Object.prototype.hasOwnProperty.call(this.debug,layer))return{ok:false,reason:`Capa desconocida: ${layer}`};
      this.debug[layer]=force!==undefined?!!force:!this.debug[layer];
      return{ok:true,layer,enabled:this.debug[layer]};
    },

    restoreSaved(){
      const sp=S.spatial;
      if(!sp)return;
      this.cellSize=2;
      sp.gridCellSize=2;
      if(sp.blocks)this.blocks=Object.assign({},sp.blocks);
      if(sp.customParcels){
        for(const [id,prc] of Object.entries(sp.customParcels)){
          const restored=Object.assign({},prc);
          const misaligned=['x0','x1','z0','z1'].some(edge=>!this.isGridLine(restored.bounds&&restored.bounds[edge]));
          const owners=Object.values(WSD.entities).filter(entity=>entity.district===restored.district&&
            WSD.boxesOverlap(entity.bounds,restored.bounds,0));
          const overlappingCustom=Object.values(WSD.parcels).find(parcel=>parcel.custom&&parcel.district===restored.district&&
            WSD.boxesOverlap(parcel.bounds,restored.bounds,0));
          const assignedBuilding=Object.values(sp.customBuildings||{}).find(building=>building.parcelId===id);
          const unrelatedOwner=owners.find(entity=>!assignedBuilding||entity.id!==assignedBuilding.id);
          if(misaligned||unrelatedOwner||overlappingCustom){
            restored.restricted=true;restored.status='bloqueada_temp';
            if(overlappingCustom){overlappingCustom.restricted=true;overlappingCustom.status='bloqueada_temp'}
          }else if(assignedBuilding&&!WSD.entities[assignedBuilding.id]){
            restored.status='disponible';
            restored.buildingId='';
          }
          WSD.parcels[id]=restored;
          if(!restored.restricted){
            for(const baseParcel of Object.values(WSD.parcels)){
              if(baseParcel.id===id||!baseParcel.generatedGrid||baseParcel.district!==restored.district||
                 !WSD.boxesOverlap(baseParcel.bounds,restored.bounds,0))continue;
              baseParcel.status='bloqueada_temp';
              baseParcel.restricted=true;
              baseParcel.supersededBy=id;
            }
          }
        }
      }
      if(sp.customBuildings){
        for(const [id,cb] of Object.entries(sp.customBuildings)){
          if(WSD.entities[id]){
            if(cb.rotation)WSD.entities[id].rotation=cb.rotation;
            if(cb.parcelId){
              WSD.entities[id].parcelId=cb.parcelId;
              if(WSD.parcels[cb.parcelId]){
                WSD.parcels[cb.parcelId].status='ocupada';
                WSD.parcels[cb.parcelId].buildingId=id;
              }
            }
          }
        }
      }
    },

    // --- Renderizado Mode 7 real de la Cuadrícula de Depuración sobre el terreno ---
    drawQuadM7(ctx,box,stroke,fill,lw){
      const p0=this.worldToScreen(box.x0,0.03,box.z0),p1=this.worldToScreen(box.x1,0.03,box.z0),
            p2=this.worldToScreen(box.x1,0.03,box.z1),p3=this.worldToScreen(box.x0,0.03,box.z1);
      if(!p0||!p1||!p2||!p3)return;
      ctx.beginPath();ctx.moveTo(p0.sx,p0.sy);ctx.lineTo(p1.sx,p1.sy);ctx.lineTo(p2.sx,p2.sy);ctx.lineTo(p3.sx,p3.sy);ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.2;ctx.stroke()}
    },

    drawDebugOverlay(ctx){
      if(!ctx||(!this.debug.enabled&&!this.manual.active)||typeof pl==='undefined'||typeof upFloor!=='undefined'&&upFloor)return;
      ctx.save();
      const rad=28,cs=this.cellSize||2;
      const xStart=Math.floor((pl.x-rad)/cs)*cs,xEnd=Math.ceil((pl.x+rad)/cs)*cs;
      const zStart=Math.floor((pl.z-rad)/cs)*cs,zEnd=Math.ceil((pl.z+rad)/cs)*cs;
      // 1. Cuadrícula lógica proyectada con Mode 7 real
      if(this.debug.grid){
        const ss=this.subCellSize();
        ctx.strokeStyle='rgba(56,189,248,0.12)';ctx.lineWidth=1;
        for(let gx=Math.floor((pl.x-rad)/ss)*ss;gx<=Math.ceil((pl.x+rad)/ss)*ss;gx+=ss){
          const a=this.worldToScreen(gx,0.018,zStart),b=this.worldToScreen(gx,0.018,zEnd);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        for(let gz=Math.floor((pl.z-rad)/ss)*ss;gz<=Math.ceil((pl.z+rad)/ss)*ss;gz+=ss){
          const a=this.worldToScreen(xStart,0.018,gz),b=this.worldToScreen(xEnd,0.018,gz);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        ctx.strokeStyle='rgba(56,189,248,0.32)';ctx.lineWidth=1.4;
        for(let gx=xStart;gx<=xEnd;gx+=cs){
          const a=this.worldToScreen(gx,0.02,zStart),b=this.worldToScreen(gx,0.02,zEnd);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        for(let gz=zStart;gz<=zEnd;gz+=cs){
          const a=this.worldToScreen(xStart,0.02,gz),b=this.worldToScreen(xEnd,0.02,gz);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
      }
      // 2. Parcelas cercanas
      if(this.debug.parcels){
        for(const p of Object.values(WSD.parcels)){
          if(Math.abs(p.x-pl.x)>rad+12||Math.abs(p.z-pl.z)>rad+12)continue;
          const col=p.status==='ocupada'?'rgba(251,191,36,0.55)':p.status==='protegida'?'rgba(244,63,94,0.6)':p.status==='reservada'?'rgba(56,189,248,0.65)':'rgba(52,211,153,0.45)';
          this.drawQuadM7(ctx,p.bounds,col,null,1.5);
        }
      }
      // 3. Zonas protegidas y huellas de edificios
      if(this.debug.protected){
        for(const pr of WSD.PROTECTED){
          if(pr.x1<pl.x-rad-15||pr.x0>pl.x+rad+15||pr.z1<pl.z-rad-15||pr.z0>pl.z+rad+15)continue;
          this.drawQuadM7(ctx,pr,'#22c55e','rgba(34,197,94,0.16)',2);
        }
        for(const sidewalk of WSD.sidewalks()){
          if(sidewalk.x1<pl.x-rad-15||sidewalk.x0>pl.x+rad+15||sidewalk.z1<pl.z-rad-15||sidewalk.z0>pl.z+rad+15)continue;
          this.drawQuadM7(ctx,sidewalk,'#cbd5e1','rgba(203,213,225,0.18)',1.5);
        }
      }
      if(this.debug.lanes||this.debug.nodes||this.debug.connections||this.debug.entrances||this.debug.infrastructure||this.debug.routes||this.debug.conflicts){
        WSD.rebuildTopology();
        if(this.debug.nodes){
          for(const node of Object.values(WSD.topology.nodes)){
            if(Math.abs(node.x-pl.x)>rad||Math.abs(node.z-pl.z)>rad)continue;
            const p=this.worldToScreen(node.x,.08,node.z);
            if(p){ctx.fillStyle=node.kind==='intersection'?'#38bdf8':'#fbbf24';ctx.beginPath();ctx.arc(p.sx,p.sy,node.kind==='intersection'?3:2,0,Math.PI*2);ctx.fill()}
          }
        }
        if(this.debug.connections){
          for(const edge of Object.values(WSD.topology.edges)){
            const a=WSD.topology.nodes[edge.a],b=WSD.topology.nodes[edge.b];if(!a||!b)continue;
            const pa=this.worldToScreen(a.x,.09,a.z),pb=this.worldToScreen(b.x,.09,b.z);
            if(pa&&pb){ctx.strokeStyle=edge.kind==='pedestrian'?'#94a3b8':'#22d3ee';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pa.sx,pa.sy);ctx.lineTo(pb.sx,pb.sy);ctx.stroke()}
          }
        }
        if(this.debug.entrances){
          for(const entrance of Object.values(WSD.topology.entrances||{})){
            const g=entrance.geometry;if(g&&Math.abs((g.x0+g.x1)/2-pl.x)<rad&&Math.abs((g.z0+g.z1)/2-pl.z)<rad)this.drawQuadM7(ctx,g,'#22c55e','rgba(34,197,94,.25)',2);
          }
        }
        if(this.debug.infrastructure){
          for(const network of Object.values(WSD.infrastructure||{})){
            for(const node of Object.values(network.nodes||{})){
              if(Math.abs(node.x-pl.x)>rad||Math.abs(node.z-pl.z)>rad)continue;
              const p=this.worldToScreen(node.x,.12,node.z);if(p){ctx.fillStyle='#c084fc';ctx.fillRect(p.sx-2,p.sy-2,4,4)}
            }
          }
        }
        if(this.debug.routes){
          const route=WSD.findRoute({x:pl.x,z:pl.z},{x:76,z:84},'pedestrian');
          if(route.ok)for(let i=1;i<route.path.length;i++){
            const a=this.worldToScreen(route.path[i-1].x,.11,route.path[i-1].z),b=this.worldToScreen(route.path[i].x,.11,route.path[i].z);
            if(a&&b){ctx.strokeStyle='#2dd4bf';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
          }
        }
        if(this.debug.conflicts){
          const audit=WSD.auditSpatial();
          for(const conflict of audit.conflicts||[]){
            const entity=WSD.entities[conflict.entityId];if(!entity||Math.abs(entity.x-pl.x)>rad||Math.abs(entity.z-pl.z)>rad)continue;
            this.drawQuadM7(ctx,entity.bounds,'#f43f5e','rgba(244,63,94,.18)',2.5);
          }
        }
      }
      if(this.debug.footprints){
        for(const e of Object.values(WSD.entities)){
          if(Math.abs(e.x-pl.x)>rad+10||Math.abs(e.z-pl.z)>rad+10)continue;
          this.drawQuadM7(ctx,e.bounds,'#fbbf24','rgba(251,191,36,0.12)',2);
          if(e.sitePlan&&e.sitePlan.accessBounds)this.drawQuadM7(ctx,e.sitePlan.accessBounds,'#22d3ee','rgba(34,211,238,0.2)',1.8);
          if(e.legacyAccess)for(const segment of e.legacyAccess.segments)
            this.drawQuadM7(ctx,segment,'#22d3ee','rgba(34,211,238,0.12)',1);
          if(e.utilityBounds)this.drawQuadM7(ctx,e.utilityBounds,'#c084fc','rgba(192,132,252,0.3)',1.5);
          if(e.utilityClearance)this.drawQuadM7(ctx,e.utilityClearance,'#a78bfa','rgba(167,139,250,0.12)',1);
        }
      }
      // 4. Previsualización de colocación manual
      if(this.manual.active){
        const pv=this.previewManualAt(pl.x+(pl.fx||1)*5,pl.z-3);
        this.drawQuadM7(ctx,pv.bounds,pv.valid?'#34d399':'#f43f5e',pv.valid?'rgba(52,211,153,0.32)':'rgba(244,63,94,0.35)',2.5);
      }
      // 5. Panel compacto de inspección de celda actual del jugador
      if(this.debug.coords&&typeof SW==='number'){
        const info=this.inspectAt(pl.x,pl.z);
        const sub=this.worldToSubCell(pl.x,pl.z);
        const txt=`[F3 GRID] (${info.x}, ${info.z}) · ${info.cell.id} / ${sub.id} · 16 subceldas · ${info.district}${info.parcel?` · Parcela ${info.parcel.id} [${info.parcel.status}]`:''}${info.building?` · ${info.building.name}`:''}`;
        ctx.font='700 10.5px system-ui';ctx.textAlign='center';
        const tw=ctx.measureText(txt).width+16;
        ctx.fillStyle='rgba(15,23,42,0.86)';ctx.fillRect(SW/2-tw/2,10,tw,18);
        ctx.fillStyle='#38bdf8';ctx.fillText(txt,SW/2,23);
      }
      ctx.restore();
    }
  }
};

WSD.ensure();
WSD.INT.ensure();
if(typeof window!=='undefined'){window.ISLA_WSD=WSD;window.WSD=WSD;}
