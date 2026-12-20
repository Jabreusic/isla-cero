// ISLA CERO — 28: EXPANSIÓN DEL MUNDO, ESCALA GEOGRÁFICA, REGIONES, CARRETERAS REGIONALES,
// MAPA MULTI-ZOOM, CRECIMIENTO URBANO Y CARGA/DESCARGA DE REGIONES (Fases 1–9)
// Construido directamente sobre World Spatial Director (WSD) sin duplicar sistemas ni mover los 4 distritos originales.

var WORLD_EXP={
  ISLAND:{
    id:'isl_cero',
    name:'Isla Cero',
    bounds:{x0:-136,x1:105.5,z0:-196,z1:124},
    regions:{}
  },

  // 6 niveles de zoom del mapa general expandible
  ZOOM_LEVELS:[
    {id:'isla',label:'Isla completa',span:330},
    {id:'region',label:'Región',span:220},
    {id:'distrito',label:'Distrito',span:145},
    {id:'sector',label:'Sector',span:95},
    {id:'manzana',label:'Manzana',span:60},
    {id:'parcela',label:'Parcela',span:36}
  ],

  // Regiones jerárquicas (ISLA -> REGIONES -> DISTRITOS -> SECTORES -> MANZANAS -> PARCELAS)
  BASE_REGIONS:{
    reg_urbana:{
      id:'reg_urbana',islandId:'isl_cero',name:'Región Urbana (Núcleo)',kind:'urbana',
      bounds:{x0:-38,x1:104,z0:-112,z1:38},
      districts:['barrio','ciudad','puerto','playa'],
      color:'#94a3b8'
    },
    reg_oeste:{
      id:'reg_oeste',islandId:'isl_cero',name:'Región Oeste (Natural y Residencial)',kind:'natural_residencial',
      bounds:{x0:-136,x1:-38,z0:-112,z1:38},
      districts:['lomas_oeste','valle_verde'],
      color:'#4d7c3f'
    },
    reg_norte:{
      id:'reg_norte',islandId:'isl_cero',name:'Región Norte (Isla Mágica, Logística y Costa)',kind:'comercial_costera',
      bounds:{x0:-136,x1:104,z0:-196,z1:-112},
      districts:['parque_magico','centro_norte','bahia_norte'],
      color:'#64748b'
    },
    reg_sur:{
      id:'reg_sur',islandId:'isl_cero',name:'Región Sur (Expansión e Industria)',kind:'expansion_industrial',
      bounds:{x0:-136,x1:104,z0:38,z1:124},
      districts:['mirador_oeste','ensanche_sur','parque_ind_sur'],
      color:'#b08968'
    }
  },

  // Nuevos distritos expandidos (los 4 originales en WSD.DISTRICTS permanecen intactos en sus coordenadas)
  EXPANSION_DISTRICTS:{
    mirador_oeste:{
      id:'mirador_oeste',regionId:'reg_sur',name:'Mirador del Oeste',subtitle:'Huertos, talleres y residencias',
      bounds:{x0:-136,x1:-38,z0:38,z1:124},ref:{x:-76,z:72},area:98*86,
      connections:['lomas_oeste','ensanche_sur'],zoningDefault:'residencial',
      allowedMixed:['comercial','industrial'],terrainType:'urbano',growthStage:'en_crecimiento'
    },
    lomas_oeste:{
      id:'lomas_oeste',regionId:'reg_oeste',name:'Lomas del Oeste',subtitle:'Urbanizaciones periféricas y colinas',
      bounds:{x0:-136,x1:-38,z0:-38,z1:38},ref:{x:-88,z:0},area:98*76,
      connections:['barrio','valle_verde'],zoningDefault:'residencial',allowedMixed:['comercial','recreativa'],
      terrainType:'residencial',growthStage:'en_crecimiento'
    },
    valle_verde:{
      id:'valle_verde',regionId:'reg_oeste',name:'Valle Verde',subtitle:'Granjas, bosques y áreas naturales protegidas',
      bounds:{x0:-136,x1:-38,z0:-112,z1:-38},ref:{x:-88,z:-76},area:98*74,
      connections:['ciudad','lomas_oeste','parque_magico'],zoningDefault:'rural',allowedMixed:['natural','residencial'],
      terrainType:'rural',growthStage:'rural'
    },
    parque_magico:{
      id:'parque_magico',regionId:'reg_norte',name:'Isla Mágica',subtitle:'Gran Parque de Diversiones, Parque Acuático, Teatro y Escuelita',
      bounds:{x0:-136,x1:-38,z0:-196,z1:-112},ref:{x:-96,z:-154},area:98*84,
      connections:['valle_verde','centro_norte'],zoningDefault:'recreativa',allowedMixed:['comercial','institucional'],
      terrainType:'recreativa',growthStage:'consolidado'
    },
    centro_norte:{
      id:'centro_norte',regionId:'reg_norte',name:'Parque Logístico Norte',subtitle:'Autopista, grandes almacenes y terminal',
      bounds:{x0:-38,x1:38,z0:-196,z1:-112},ref:{x:0,z:-152},area:76*84,
      connections:['ciudad','bahia_norte'],zoningDefault:'comercial',allowedMixed:['industrial','infraestructura'],
      terrainType:'comercial',growthStage:'en_crecimiento'
    },
    bahia_norte:{
      id:'bahia_norte',regionId:'reg_norte',name:'Bahía Esmeralda',subtitle:'Playas vírgenes y expansión turística',
      bounds:{x0:38,x1:104,z0:-196,z1:-112},ref:{x:76,z:-152},area:66*84,
      connections:['playa','centro_norte'],zoningDefault:'recreativa',allowedMixed:['comercial','natural'],
      terrainType:'costero',growthStage:'reserva'
    },
    ensanche_sur:{
      id:'ensanche_sur',regionId:'reg_sur',name:'Ensanche Sur',subtitle:'Nuevos barrios residenciales en desarrollo',
      bounds:{x0:-38,x1:38,z0:38,z1:124},ref:{x:0,z:84},area:76*86,
      connections:['barrio','parque_ind_sur'],zoningDefault:'residencial',allowedMixed:['comercial','institucional'],
      terrainType:'urbano',growthStage:'terreno_vacio'
    },
    parque_ind_sur:{
      id:'parque_ind_sur',regionId:'reg_sur',name:'Complejo Industrial Sur',subtitle:'Fábricas, logística pesada y carga',
      bounds:{x0:38,x1:104,z0:38,z1:124},ref:{x:76,z:84},area:66*86,
      connections:['puerto','ensanche_sur'],zoningDefault:'industrial',allowedMixed:['infraestructura','comercial'],
      terrainType:'industrial',growthStage:'en_crecimiento'
    }
  },

  // Red vial regional expandida + calles interiores cuadriculadas coherentes por distrito (respetando reservas y playas)
  REGIONAL_ROADS:[
    {id:'st_v_enlace_oeste',name:'Enlace del Oeste',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',
      connects:['parque_magico','valle_verde','lomas_oeste','mirador_oeste'],
      x0:-43.2,x1:-39.8,z0:-192,z1:120},
    {id:'hwy_perif_norte',name:'Autopista Periférica Norte',type:'autopista',lanes:2,speedLimit:90,direction:'bidireccional',restrictions:[],condition:95,capacity:120,connects:['centro_norte','bahia_norte','valle_verde'],x0:-136,x1:87.5,z0:-155.2,z1:-148.8},
    {id:'hwy_perif_sur',name:'Carretera Periférica Sur',type:'periferica',lanes:2,speedLimit:70,direction:'bidireccional',restrictions:[],condition:85,capacity:80,connects:['ensanche_sur','parque_ind_sur','lomas_oeste'],x0:-136,x1:100,z0:80.8,z1:87.2},
    {id:'rd_oeste_rural',name:'Carretera Rural del Oeste',type:'rural',lanes:2,speedLimit:55,direction:'bidireccional',restrictions:['camion_pesado'],condition:78,capacity:45,connects:['lomas_oeste','valle_verde','barrio','ciudad'],x0:-91.2,x1:-84.8,z0:-190,z1:118},
    // Calles interiores horizontales Norte (Parque Logístico Norte y Bahía Esmeralda, deteniéndose antes de la playa virgen x=88)
    {id:'st_int_n1',name:'Calle Interior Norte 1',type:'comercial',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:90,capacity:50,connects:['centro_norte','bahia_norte'],x0:-45,x1:87.5,z0:-177.8,z1:-174.2},
    {id:'st_int_n2',name:'Calle Interior Norte 2',type:'comercial',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:90,capacity:50,connects:['centro_norte','bahia_norte'],x0:-45,x1:87.5,z0:-133.8,z1:-130.2},
    // Calles interiores horizontales Sur (Ensanche Sur y Complejo Industrial Sur)
    {id:'st_int_s1',name:'Calle Interior Sur 1',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:86,capacity:45,connects:['mirador_oeste','ensanche_sur','parque_ind_sur'],x0:-132,x1:100,z0:58.2,z1:61.8},
    {id:'st_int_s2',name:'Calle Interior Sur 2',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:86,capacity:45,connects:['mirador_oeste','ensanche_sur','parque_ind_sur'],x0:-132,x1:100,z0:102.2,z1:105.8},
    // Calles interiores horizontales Oeste (Lomas del Oeste y acceso rural a Valle Verde sin invadir la Reserva Forestal x:-132..-98)
    {id:'st_int_w1',name:'Calle Interior Oeste 1',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:82,capacity:40,connects:['lomas_oeste','barrio'],x0:-132,x1:-38,z0:16.2,z1:19.8},
    {id:'st_int_w2',name:'Camino Rural Valle Verde',type:'rural',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:80,capacity:40,connects:['valle_verde','ciudad'],x0:-91,x1:-38,z0:-57.8,z1:-54.2},
    {id:'st_int_w3',name:'Calle Interior Oeste 3',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:82,capacity:40,connects:['lomas_oeste','valle_verde'],x0:-132,x1:-38,z0:-21.8,z1:-18.2},
    // Calles verticales interiores en Lomas del Oeste y Valle Verde (cuadrícula navegable que rodea la reserva)
    {id:'st_v_w_lomas1',name:'Transversal Lomas Oeste 1',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:82,capacity:35,connects:['lomas_oeste'],x0:-117.7,x1:-114.3,z0:-36,z1:120},
    {id:'st_v_w_lomas2',name:'Transversal Oeste Central',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:82,capacity:35,connects:['lomas_oeste','valle_verde'],x0:-63.7,x1:-60.3,z0:-110,z1:120},
    // Calles verticales interiores en Norte (-192..-114)
    {id:'st_v_n_c1',name:'Transversal Parque Norte 1',type:'comercial',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:88,capacity:40,connects:['centro_norte'],x0:-21.7,x1:-18.3,z0:-192,z1:-112},
    {id:'st_v_n_c2',name:'Transversal Parque Norte 2',type:'comercial',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:88,capacity:40,connects:['centro_norte','bahia_norte'],x0:18.3,x1:21.7,z0:-192,z1:-112},
    {id:'st_v_n_e1',name:'Transversal Bahía Norte',type:'comercial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:88,capacity:40,connects:['bahia_norte'],x0:54.3,x1:57.7,z0:-192,z1:-112},
    // Calles verticales interiores en Sur (38..122)
    {id:'st_v_s_c1',name:'Transversal Ensanche 1',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:86,capacity:40,connects:['ensanche_sur'],x0:-21.7,x1:-18.3,z0:38,z1:122},
    {id:'st_v_s_c2',name:'Transversal Ensanche 2',type:'residencial',lanes:1,speedLimit:35,direction:'unidireccional',restrictions:[],condition:86,capacity:40,connects:['ensanche_sur','parque_ind_sur'],x0:18.3,x1:21.7,z0:38,z1:122},
    {id:'st_v_s_e1',name:'Transversal Industrial Sur',type:'industrial',lanes:1,speedLimit:40,direction:'unidireccional',restrictions:[],condition:85,capacity:45,connects:['parque_ind_sur'],x0:54.3,x1:57.7,z0:38,z1:122}
  ],

  // Áreas naturales protegidas en las nuevas regiones
  REGIONAL_PROTECTED:[
    {id:'prot_bosque_valle',name:'Reserva Forestal Valle Verde',district:'valle_verde',cat:'natural',x0:-132,x1:-98,z0:-106,z1:-52},
    {id:'prot_playa_esmeralda',name:'Playa Virgen Bahía Esmeralda',district:'bahia_norte',cat:'natural',x0:88,x1:104,z0:-194,z1:-114}
  ],

  // Estado LOD de regiones cargadas/descargadas
  regionLOD:{},
  _inited:false,

  ensure(){
    if(!S.worldExp||typeof S.worldExp!=='object')S.worldExp=defaultWorldExp();
    const we=S.worldExp;
    if(!we.explored)we.explored={barrio:1};
    if(!we.regions)we.regions={};
    if(!we.sectors)we.sectors={};
    if(!we.customRegions)we.customRegions={};
    if(!we.customDistricts)we.customDistricts={};
    if(!we.npcRegions)we.npcRegions={};
    if(!this._inited){
      this._inited=true;
      this.registerAllIntoWSD();
      this.streamRegions(typeof pl!=='undefined'?pl.x:0,typeof pl!=='undefined'?pl.z:0);
    }
    return we;
  },

  getPlayableBounds(){
    let x0=this.ISLAND.bounds.x0,x1=this.ISLAND.bounds.x1,z0=this.ISLAND.bounds.z0,z1=this.ISLAND.bounds.z1;
    for(const r of Object.values(this.ISLAND.regions)){
      if(r&&r.bounds){
        x0=Math.min(x0,r.bounds.x0);x1=Math.max(x1,r.bounds.x1);
        z0=Math.min(z0,r.bounds.z0);z1=Math.max(z1,r.bounds.z1);
      }
    }
    return {x0,x1,z0,z1};
  },

  registerAllIntoWSD(){
    const we=S.worldExp||defaultWorldExp();
    // 1. Registrar regiones base + personalizadas
    this.ISLAND.regions=Object.assign({},this.BASE_REGIONS,we.customRegions||{});
    for(const r of Object.values(this.ISLAND.regions)){
      if(!we.regions[r.id]){
        we.regions[r.id]={id:r.id,visited:r.id==='reg_urbana'?1:0,lod:r.id==='reg_urbana'?'near':'unvisited',entitiesSnapshot:[],economyIdx:100};
      }
    }
    if(typeof WSD==='undefined')return;
    // 2. Registrar carreteras regionales y áreas naturales protegidas en WSD (evitando duplicados)
    for(const rd of this.REGIONAL_ROADS){
      if(!WSD.roadNetwork().some(x=>x.id===rd.id)){
        const registered=WSD.registerRoad(rd);
        if(!registered.ok)console.warn('[WORLD_EXP] Via regional no registrada:',registered.reason);
      }
    }
    for(const pr of this.REGIONAL_PROTECTED){
      if(!WSD.PROTECTED.some(x=>x.id===pr.id))WSD.PROTECTED.push(pr);
    }
    // 3. Registrar distritos de expansión + personalizados en WSD.DISTRICTS y crear sus parcelas
    const allNew=Object.assign({},this.EXPANSION_DISTRICTS,we.customDistricts||{});
    for(const d of Object.values(allNew)){
      if(!WSD.DISTRICTS[d.id]){
        WSD.DISTRICTS[d.id]=Object.assign({},d);
        WSD.index[d.id]=WSD.index[d.id]||[];
        this.buildParcelsForDistrict(d);
      }
      if(typeof DINFO!=='undefined'&&!DINFO[d.id]){
        DINFO[d.id]={n:d.name,sub:d.subtitle||d.regionId};
      }
    }
    // 3b. Registrar lotes y construcciones existentes en los distritos de expansión (ej. LOT_09..LOT_15)
    if(typeof B!=='undefined'&&typeof WSD.registerEntity==='function'){
      for(const b of B){
        if(!b||b.bg||b.wsdId||(b.openAir&&b.int&&/^puesto_/.test(b.int.id||'')))continue;
        const dist=WSD.districtForPoint(b.x,b.z);
        if(!dist||dist==='exterior'||!WSD.DISTRICTS[dist])continue;
        WSD.registerEntity(b,{district:dist});
      }
    }
    // 4. Reconstruir edificios personalizados en las nuevas regiones si existen
    if(WSD.restoreCustomBuildings)WSD.restoreCustomBuildings();
  },

  buildParcelsForDistrict(d){
    if(typeof WSD==='undefined'||!d||!d.bounds)return 0;
    const step=8,roads=WSD.roadNetwork(),walks=WSD.sidewalks();
    const obstacles=[...roads,...walks,...WSD.PROTECTED];
    let idx=1,added=0;
    for(let x=d.bounds.x0+step/2;x<=d.bounds.x1-step/2;x+=step){
      for(let z=d.bounds.z0+step/2;z<=d.bounds.z1-step/2;z+=step){
        const pid=`${d.id}_p${String(idx++).padStart(3,'0')}`;
        if(WSD.parcels[pid])continue;
        const cell=WSD.boxFromCenter(x,z,step,step,0);
        const hits=obstacles.filter(o=>WSD.boxesOverlap(cell,o,0));
        // Keep the largest clear rectangle without changing saved parcel IDs.
        let candidates=[cell];
        for(const obstacle of hits){
          candidates=candidates.flatMap(b=>!WSD.boxesOverlap(b,obstacle,0)?[b]:[
            {...b,x1:obstacle.x0},{...b,x0:obstacle.x1},
            {...b,z1:obstacle.z0},{...b,z0:obstacle.z1}
          ].filter(part=>part.x1-part.x0>=1&&part.z1-part.z0>=1));
        }
        const size=b=>(b.x1-b.x0)*(b.z1-b.z0);
        const box=candidates.sort((a,b)=>size(b)-size(a))[0]||cell;
        const isRoad=!candidates.length&&hits.some(o=>o.kind==='road'||o.kind==='sidewalk');
        const isProt=!candidates.length&&!isRoad,hitProt=hits[0];
        const area=size(box);
        WSD.parcels[pid]={
          id:pid,district:d.id,regionId:d.regionId||'',
          x:(box.x0+box.x1)/2,z:(box.z0+box.z1)/2,w:box.x1-box.x0,d:box.z1-box.z0,area,bounds:box,
          usableRatio:candidates.length?area/(step*step):0,
          roadAdjacent:!!candidates.length&&walks.some(w=>WSD.boxesOverlap(box,w,2.2)),
          terrain:isRoad?'vial':isProt?(hitProt&&hitProt.cat||'natural'):(d.terrainType||'urbano'),
          zoning:isRoad?'infraestructura':isProt?'recreativa':(d.zoningDefault||'urbano'),
          status:(isRoad||isProt)?'protegida':'disponible',
          restricted:!!(isRoad||isProt),
          buildingId:''
        };
        added++;
      }
    }
    return added;
  },

  // --- API Escalable: añadir nuevas regiones, distritos y sectores dinámicamente ---
  addRegion(cfg){
    const we=this.ensure();
    if(!cfg||!cfg.id||!cfg.bounds)return {ok:false,reason:'Región inválida (requiere id y bounds).'};
    const reg={
      id:cfg.id,islandId:'isl_cero',name:cfg.name||cfg.id,kind:cfg.kind||'mixta',
      bounds:cfg.bounds,districts:cfg.districts||[],color:cfg.color||'#64748b'
    };
    this.ISLAND.regions[reg.id]=reg;
    we.customRegions[reg.id]=reg;
    we.regions[reg.id]=we.regions[reg.id]||{id:reg.id,visited:0,lod:'unvisited',entitiesSnapshot:[],economyIdx:100};
    return {ok:true,region:reg};
  },

  addDistrict(cfg){
    const we=this.ensure();
    if(!cfg||!cfg.id||!cfg.bounds)return {ok:false,reason:'Distrito inválido (requiere id y bounds).'};
    const d={
      id:cfg.id,regionId:cfg.regionId||'reg_urbana',name:cfg.name||cfg.id,subtitle:cfg.subtitle||'Nuevo Distrito',
      bounds:cfg.bounds,ref:cfg.ref||{x:(cfg.bounds.x0+cfg.bounds.x1)/2,z:(cfg.bounds.z0+cfg.bounds.z1)/2},
      area:(cfg.bounds.x1-cfg.bounds.x0)*(cfg.bounds.z1-cfg.bounds.z0),
      connections:cfg.connections||['barrio'],zoningDefault:cfg.zoningDefault||'residencial',
      allowedMixed:cfg.allowedMixed||['comercial'],terrainType:cfg.terrainType||'urbano',growthStage:'terreno_vacio'
    };
    we.customDistricts[d.id]=d;
    if(typeof WSD!=='undefined'){
      WSD.DISTRICTS[d.id]=d;
      WSD.index[d.id]=WSD.index[d.id]||[];
      this.buildParcelsForDistrict(d);
    }
    if(typeof DINFO!=='undefined')DINFO[d.id]={n:d.name,sub:d.subtitle};
    const reg=this.ISLAND.regions[d.regionId];
    if(reg&&!reg.districts.includes(d.id))reg.districts.push(d.id);
    return {ok:true,district:d};
  },

  addSector(cfg){
    const we=this.ensure();
    if(!cfg||!cfg.id||!cfg.districtId)return {ok:false,reason:'Sector inválido.'};
    const sec={
      id:cfg.id,districtId:cfg.districtId,name:cfg.name||cfg.id,
      zoning:cfg.zoning||'residencial',stage:cfg.stage||'terreno_vacio',
      blocks:cfg.blocks||1,createdDay:S.d||1
    };
    we.sectors[sec.id]=sec;
    return {ok:true,sector:sec};
  },

  // Determinación de distrito y región para cualquier coordenada de la isla
  districtAt(x,z){
    if(typeof WSD!=='undefined'&&WSD.DISTRICTS){
      for(const d of Object.values(WSD.DISTRICTS)){
        const b=d.bounds;
        if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return d.id;
      }
    }
    return x<38?(z<-38?'ciudad':'barrio'):(z<-38?'playa':'puerto');
  },

  regionForPoint(x,z){
    for(const r of Object.values(this.ISLAND.regions)){
      const b=r.bounds;
      if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return r.id;
    }
    return 'reg_urbana';
  },

  // --- Fase 6: Distancias reales y tiempos de desplazamiento entre regiones/distritos ---
  estimateTravel(fromDist,toDist,vehType){
    const d1=typeof WSD!=='undefined'&&WSD.DISTRICTS[fromDist];
    const d2=typeof WSD!=='undefined'&&WSD.DISTRICTS[toDist];
    if(!d1||!d2)return {ok:false,reason:'Distrito desconocido.'};
    const distM=Math.hypot(d1.ref.x-d2.ref.x,d1.ref.z-d2.ref.z);
    const speedKmh={pie:5,bici:16,moto:48,car:60,camion:42,guagua:36}[vehType||'pie']||25;
    const weatherMult=(typeof RAIN==='number'&&RAIN>0.25)?1.22:1.0;
    const mins=Math.max(2,Math.round((distM/(speedKmh*1000/60))*weatherMult*4.5));
    return {ok:true,from:fromDist,to:toDist,distMeters:+distM.toFixed(1),vehType:vehType||'pie',etaMins:mins};
  },

  // --- Fase 7: Crecimiento Urbano Progresivo (siempre vía WSD.requestBuild) ---
  urbanGrowthTick(){
    const we=this.ensure();
    if(typeof WSD==='undefined')return {built:0};
    const stages=['terreno_vacio','viviendas','comercio','servicios','barrio_consolidado'];
    let built=0;
    const failures=[];
    for(const d of Object.values(this.EXPANSION_DISTRICTS)){
      const st=we.sectors[d.id]||(we.sectors[d.id]={id:`sec_${d.id}`,districtId:d.id,stage:d.growthStage||'terreno_vacio',buildings:0});
      if(st.buildings>=3)continue;
      const cat=st.buildings===0?'residencial':st.buildings===1?'comercial':'institucional';
      const names={residencial:`Residencial ${d.name} #${st.buildings+1}`,comercial:`Mercado ${d.name}`,institucional:`Centro Comunitario ${d.name}`};
      const offsets=[[14,12],[25,12],[14,23]];
      const [ox,oz]=offsets[st.buildings]||[14+st.buildings*11,12];
      const res=WSD.requestBuild({
        name:names[cat],category:cat,district:d.id,x:d.ref.x+ox,z:d.ref.z+oz,
        w:4,d:4,h:4.2,autoRelocate:true
      });
      if(res.ok){
        st.buildings++;
        st.stage=stages[Math.min(stages.length-1,st.buildings)];
        built++;
        delete st.lastBuildError;
      }else{
        st.lastBuildError={code:res.code,reason:res.reason,diagnostic:res.diagnostic};
        failures.push({district:d.id,name:names[cat],code:res.code,diagnostic:res.diagnostic});
      }
    }
    return {built,failures};
  },

  // --- Fase 8: Carga y Descarga de Regiones (LOD) preservando 100% de los datos ---
  streamRegions(px,pz){
    const we=this.ensure();
    const curReg=this.regionForPoint(px,pz);
    const curDistId=this.districtAt(px,pz);
    we.explored[curDistId]=1;
    for(const r of Object.values(this.ISLAND.regions)){
      const cx=(r.bounds.x0+r.bounds.x1)/2,cz=(r.bounds.z0+r.bounds.z1)/2;
      const dist=Math.hypot(px-cx,pz-cz);
      const prev=this.regionLOD[r.id]||'unvisited';
      const next=(r.id===curReg||dist<125)?'near':(we.regions[r.id]&&we.regions[r.id].visited)?'far':'unvisited';
      if(next==='near'&&we.regions[r.id])we.regions[r.id].visited=1;
      if(prev==='near'&&next!=='near')this.unloadRegion(r.id);
      if(prev!=='near'&&next==='near')this.loadRegion(r.id);
      this.regionLOD[r.id]=next;
      if(we.regions[r.id])we.regions[r.id].lod=next;
    }
    return {currentRegion:curReg,currentDistrict:curDistId,lod:Object.assign({},this.regionLOD)};
  },

  unloadRegion(regId){
    const we=this.ensure();
    const reg=this.ISLAND.regions[regId];
    if(!reg||!we.regions[regId])return false;
    const ids=[];
    if(typeof WSD!=='undefined'){
      (reg.districts||[]).forEach(did=>{
        (WSD.index[did]||[]).forEach(eid=>ids.push(eid));
      });
    }
    we.regions[regId].entitiesSnapshot=ids;
    we.regions[regId].lod='far';
    return true;
  },

  loadRegion(regId){
    const we=this.ensure();
    if(!we.regions[regId])return false;
    we.regions[regId].lod='near';
    we.regions[regId].visited=1;
    return true;
  },

  // Desplazamiento de NPC entre regiones (abstracto si está lejos, físico si está cerca)
  moveNpcToRegion(npcName,targetDist){
    const we=this.ensure();
    if(typeof WSD==='undefined'||!WSD.DISTRICTS[targetDist])return {ok:false,reason:'Distrito destino no existe.'};
    const d=WSD.DISTRICTS[targetDist];
    we.npcRegions[npcName]={district:targetDist,region:d.regionId||'reg_urbana',x:d.ref.x,z:d.ref.z,day:S.d||1};
    return {ok:true,npc:npcName,district:targetDist,region:d.regionId||'reg_urbana'};
  },

  // --- Fase 5: Mapa General Multi-Zoom Expandible ---
  setMapZoom(delta){
    const we=this.ensure();
    we.mapZoom=clamp((we.mapZoom||0)+delta,0,this.ZOOM_LEVELS.length-1);
    this.drawIslandMap();
    return this.ZOOM_LEVELS[we.mapZoom];
  },

  drawIslandMap(){
    const mc=$('mm');if(!mc)return;
    const g=mc.getContext('2d'),W=mc.width,H=mc.height;
    const we=this.ensure();
    const zIdx=clamp(we.mapZoom!==undefined?we.mapZoom:1,0,this.ZOOM_LEVELS.length-1);
    const zCfg=this.ZOOM_LEVELS[zIdx];
    const half=zCfg.span/2;
    const cx=zIdx===0?-10:(typeof pl!=='undefined'?pl.x:0);
    const cz=zIdx===0?-36:(typeof pl!=='undefined'?pl.z:0);
    const mx=x=>((x-(cx-half))/zCfg.span)*W;
    const mz=z=>((z-(cz-half))/zCfg.span)*H;

    // Fondo océano y tierra de la isla
    g.fillStyle='#026e9e';g.fillRect(0,0,W,H);
    const pb=this.getPlayableBounds();
    g.fillStyle='#4b6043';g.fillRect(mx(pb.x0),mz(pb.z0),mx(pb.x1)-mx(pb.x0),mz(pb.z1)-mz(pb.z0));

    // Dibujar TODOS los distritos registrados dinámicamente desde WSD.DISTRICTS
    const colors={barrio:'#c9a66b',ciudad:'#9fb0c4',puerto:'#787d84',playa:'#e8d59a',lomas_oeste:'#6a994e',valle_verde:'#386641',parque_magico:'#f472b6',centro_norte:'#64748b',bahia_norte:'#d4c392',ensanche_sur:'#b08968',parque_ind_sur:'#52525b'};
    if(typeof WSD!=='undefined'){
      for(const d of Object.values(WSD.DISTRICTS)){
        const b=d.bounds;
        g.fillStyle=colors[d.id]||'#84a98c';
        g.fillRect(mx(b.x0),mz(b.z0),mx(b.x1)-mx(b.x0),mz(b.z1)-mz(b.z0));
        g.strokeStyle='rgba(15,23,42,0.55)';g.lineWidth=1;
        g.strokeRect(mx(b.x0),mz(b.z0),mx(b.x1)-mx(b.x0),mz(b.z1)-mz(b.z0));
      }
      // Zonas protegidas (parques, bosques, playas)
      for(const pr of WSD.PROTECTED){
        g.fillStyle=pr.cat==='natural'?'rgba(34,197,94,0.55)':'rgba(101,163,13,0.75)';
        g.fillRect(mx(pr.x0),mz(pr.z0),mx(pr.x1)-mx(pr.x0),mz(pr.z1)-mz(pr.z0));
      }
      // Red vial completa (núcleo + carreteras regionales)
      g.fillStyle='#3d424d';
      for(const rd of WSD.ROADS){
        g.fillRect(mx(rd.x0),mz(rd.z0),Math.max(2,mx(rd.x1)-mx(rd.x0)),Math.max(2,mz(rd.z1)-mz(rd.z0)));
      }
      // Al acercar (Sector / Manzana / Parcela), mostrar parcelas libres y edificios reales
      if(zIdx>=4){
        g.strokeStyle='rgba(255,255,255,0.22)';g.lineWidth=0.7;
        for(const p of Object.values(WSD.parcels)){
          if(p.x<cx-half-12||p.x>cx+half+12||p.z<cz-half-12||p.z>cz+half+12)continue;
          g.strokeRect(mx(p.bounds.x0),mz(p.bounds.z0),mx(p.bounds.x1)-mx(p.bounds.x0),mz(p.bounds.z1)-mz(p.bounds.z0));
        }
      }
      // Edificios
      for(const e of Object.values(WSD.entities)){
        if(e.x<cx-half-10||e.x>cx+half+10||e.z<cz-half-10||e.z>cz+half+10)continue;
        g.fillStyle=e.category==='institucional'?'#3b82f6':e.category==='industrial'?'#f59e0b':e.category==='residencial'?'#10b981':'#ffb703';
        const bw=Math.max(3,mx(e.bounds.x1)-mx(e.bounds.x0)),bd=Math.max(3,mz(e.bounds.z1)-mz(e.bounds.z0));
        g.fillRect(mx(e.x)-bw/2,mz(e.z)-bd/2,bw,bd);
      }
      // Etiquetas de distritos
      g.font=`800 ${zIdx<=1?8:9}px system-ui`;g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;
      for(const d of Object.values(WSD.DISTRICTS)){
        const lx=mx(d.ref.x),lz=mz(d.ref.z);
        if(lx<-20||lx>W+20||lz<-10||lz>H+10)continue;
        const lbl=d.name.toUpperCase();
        g.strokeText(lbl,lx,lz);g.fillText(lbl,lx,lz);
      }
    }
    // Posición del jugador + indicador de zoom
    if(typeof pl!=='undefined'){
      g.fillStyle='#3a86ff';g.strokeStyle='#fff';g.lineWidth=2;
      g.beginPath();g.arc(mx(pl.x),mz(pl.z),5,0,7);g.fill();g.stroke();
    }
    g.fillStyle='rgba(15,23,42,0.82)';g.fillRect(6,6,118,18);
    g.font='800 10px system-ui';g.textAlign='left';g.fillStyle='#fde68a';
    g.fillText(`🔍 Zoom: ${zCfg.label}`,11,18);
  },

  dailyTick(){
    const we=this.ensure();
    if(typeof EXP_LIFE!=='undefined'&&EXP_LIFE.refreshProblems)EXP_LIFE.refreshProblems(true);
    if((S.d||1)-we.growthDay>=3){
      we.growthDay=S.d||1;
      this.urbanGrowthTick();
    }
  }
};

WORLD_EXP.ensure();
if(typeof WSD!=='undefined'&&typeof WSD.alignLegacyEntrances==='function')WSD.alignLegacyEntrances();
distAt=(x,z)=>WORLD_EXP.districtAt(x,z);
if(typeof PHYS!=='undefined'&&S.intro&&S.playerPos)PHYS.restorePlayerPosition();
