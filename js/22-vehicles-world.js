// ISLA CERO — 22: SISTEMA VEHICULAR, RED VIAL Y MUNDO CONDUCIBLE (Fases 1–6)
// Red vial jerarquizada, catálogo extensible, física diferenciada, unidades persistentes, combustible/averías,
// tráfico autónomo NPC, logística comercial en camiones, accidentes/policía y robos vehiculares

// ---------- FASE 1: Red Vial Jerarquizada y Zonas de Estacionamiento ----------
const ROAD_TYPES={
  autopista:{id:'autopista',n:'Autopista Costera',width:14,lanes:4,speedLimit:100,surface:'asfalto',signals:true},
  periferica:{id:'periferica',n:'Carretera Periférica',width:8,lanes:2,speedLimit:70,surface:'asfalto',signals:true},
  avenida:{id:'avenida',n:'Avenida Principal Doble Sentido',width:11,lanes:4,speedLimit:70,surface:'asfalto',signals:true},
  interurbana:{id:'interurbana',n:'Carretera Interurbana',width:9,lanes:2,speedLimit:80,surface:'asfalto',signals:true},
  rural:{id:'rural',n:'Carretera Rural',width:7,lanes:2,speedLimit:55,surface:'deteriorada',signals:false},
  industrial:{id:'industrial',n:'Carretera Industrial',width:10,lanes:2,speedLimit:60,surface:'deteriorada',signals:true},
  comercial:{id:'comercial',n:'Calle Comercial',width:8.5,lanes:2,speedLimit:45,surface:'asfalto',signals:true},
  barrio:{id:'barrio',n:'Calle de Barrio',width:7,lanes:2,speedLimit:35,surface:'deteriorada',signals:false},
  residencial:{id:'residencial',n:'Calle Residencial Estrecha',width:5.5,lanes:1,speedLimit:25,surface:'tierra',signals:false},
  peatonal:{id:'peatonal',n:'Zona Peatonal',width:5,lanes:0,speedLimit:0,surface:'asfalto',signals:false},
  carga:{id:'carga',n:'Área de Carga y Descarga',width:9,lanes:1,speedLimit:15,surface:'asfalto',signals:false}
};

// Red vial conectando todos los distritos con rutas principales y alternativas (sin depender de una única calle recta)
const ROAD_SEGMENTS=[
  {id:'av_norte_sur',n:'Av. República de Cero (Sur ↔ Centro)',type:'avenida',from:'barrio',to:'ciudad',ax:'z',coord:0,min:-110,max:36,distKm:2.4},
  {id:'av_sur_puerto',n:'Av. del Muelle (Sur ↔ Puerto)',type:'industrial',from:'barrio',to:'puerto',ax:'x',coord:0,min:-36,max:102,distKm:2.8},
  {id:'autopista_costa',n:'Autopista Costa Dorada (Puerto ↔ Playa)',type:'autopista',from:'puerto',to:'playa',ax:'z',coord:76,min:-110,max:36,distKm:3.2},
  {id:'carretera_norte',n:'Carretera Interurbana Norte (Centro ↔ Playa)',type:'interurbana',from:'ciudad',to:'playa',ax:'x',coord:-76,min:-36,max:102,distKm:3.0},
  {id:'circunvalacion_sur',n:'Circunvalación Alterna Sur (Barrio ↔ Playa)',type:'interurbana',from:'barrio',to:'playa',ax:'diag',coord:24,min:-30,max:90,distKm:3.6},
  {id:'calle_comercial_barrio',n:'Calle Comercial Barrio Sur',type:'comercial',from:'barrio',to:'barrio',ax:'x',coord:-12,min:-28,max:28,distKm:0.8},
  {id:'acceso_residencial_sur',n:'Acceso Residencial Casas del Sur',type:'residencial',from:'barrio',to:'barrio',ax:'x',coord:16,min:-24,max:34,distKm:0.6},
  {id:'muelle_carga',n:'Zona de Carga y Descarga del Puerto',type:'carga',from:'puerto',to:'puerto',ax:'z',coord:88,min:-20,max:20,distKm:0.5}
];

const PEDESTRIAN_ZONES=[
  {id:'parque_barrio_sur',x0:-32,z0:16,x1:-20,z1:22.2},
  {id:'parque_civico',x0:-33,z0:-71,x1:-19,z1:-57},
  {id:'paseo_costero',x0:86,z0:-86,x1:89.5,z1:-70}
];

function pedestrianZoneAt(x,z){return PEDESTRIAN_ZONES.find(zone=>x>=zone.x0&&x<=zone.x1&&z>=zone.z0&&z<=zone.z1)||null}

function roadAt(x,z){
  if(typeof WSD!=='undefined'&&typeof WSD.classifySurfaceAt==='function'){
    const surface=WSD.classifySurfaceAt(x,z);
    if(surface.primary==='protected')return{id:'protected_surface',n:'Zona protegida',type:'peatonal',speedLimit:0,lanes:0,signals:false,restricted:true,unified:true};
    if(surface.road){
      const type=ROAD_TYPES[surface.road.type]||ROAD_TYPES.avenida;
      return Object.assign({},type,surface.road,{
        n:surface.road.name,id:surface.road.id,type:surface.road.type,
        unified:true,surfaceKind:surface.primary
      });
    }
    return{id:'wsd_surface_unclassified',n:'Exterior sin calzada',type:'exterior',speedLimit:0,lanes:0,signals:false,restricted:true,unified:true,surfaceKind:surface.primary};
  }
  console.warn('[roadAt] WSD no disponible; usando catalogo vehicular legado de compatibilidad.');
  const regional=typeof EXP_LIFE!=='undefined'&&Array.isArray(EXP_LIFE.REGIONAL_ROADS)
    ?EXP_LIFE.REGIONAL_ROADS.find(road=>x>=road.x0&&x<=road.x1&&z>=road.z0&&z<=road.z1):null;
  if(regional){
    const type=ROAD_TYPES[regional.type]||ROAD_TYPES.avenida;
    const road=Object.assign({},type,regional,{n:regional.name,isRegional:true,legacyFallback:true});
    if(typeof PATRIMONIO!=='undefined'&&PATRIMONIO.hasAsphaltUpgrade&&PATRIMONIO.hasAsphaltUpgrade(road.district||'barrio')){
      road.surface='asfalto';
      road.civicAsphalt=true;
    }
    return road;
  }
  let nearest=null;
  for(const segment of ROAD_SEGMENTS){
    const type=ROAD_TYPES[segment.type];
    if(!type||segment.ax==='diag')continue;
    const inRange=segment.ax==='z'?z>=segment.min&&z<=segment.max:x>=segment.min&&x<=segment.max;
    const offset=segment.ax==='z'?Math.abs(x-segment.coord):Math.abs(z-segment.coord);
    if(!inRange||offset>type.width/2)continue;
    if(!nearest||offset<nearest.offset)nearest={offset,road:Object.assign({},type,segment,{legacyFallback:true})};
  }
  if(nearest){
    const road=nearest.road;
    if(road.surface==='deteriorada'||road.surface==='tierra'){
      const district=typeof distAt==='function'?distAt(x,z):(road.from||'barrio');
      if(typeof PATRIMONIO!=='undefined'&&PATRIMONIO.hasAsphaltUpgrade&&PATRIMONIO.hasAsphaltUpgrade(district)){
        road.surface='asfalto';
        road.civicAsphalt=true;
      }
    }
    return road;
  }
  const district=typeof distAt==='function'?distAt(x,z):'barrio';
  const fallbackType={barrio:'barrio',ciudad:'comercial',puerto:'industrial',playa:'residencial'}[district]||'comercial';
  const road=Object.assign({},ROAD_TYPES[fallbackType],{district,isFallback:true,legacyFallback:true});
  if((road.surface==='deteriorada'||road.surface==='tierra')&&typeof PATRIMONIO!=='undefined'&&PATRIMONIO.hasAsphaltUpgrade&&PATRIMONIO.hasAsphaltUpgrade(district)){
    road.surface='asfalto';
    road.civicAsphalt=true;
  }
  return road;
}

const SURFACE_MODS={
  asfalto:{grip:1.0,wear:1.0,spd:1.0},
  tierra:{grip:0.78,wear:1.35,spd:0.82},
  deteriorada:{grip:0.85,wear:1.5,spd:0.86},
  mojada:{grip:0.72,wear:1.1,spd:0.84}
};

const PARKING_ZONES=[
  {id:'pk_casa_sur',n:'Estacionamiento Casa Propia Sur',kind:'residencial',dist:'barrio',x:28,z:16.5,cap:2},
  {id:'pk_mirador',n:'Garaje Residencial Mirador',kind:'privado',dist:'ciudad',x:-28,z:-82.5,cap:3},
  {id:'pk_colmado_rosa',n:'Parqueo Comercial Colmado de Rosa',kind:'comercial',dist:'barrio',x:-8.2,z:-5.4,cap:2},
  {id:'pk_taller_chino',n:'Patio de Taller de Chino',kind:'comercial',dist:'barrio',x:10.5,z:-5.4,cap:3},
  {id:'pk_puerto_carga',n:'Área de Carga Almacén Puerto',kind:'industrial',dist:'puerto',x:84,z:-5.4,cap:4},
  {id:'pk_playa_pub',n:'Estacionamiento Público Costa Dorada',kind:'publico',dist:'playa',x:84,z:-70.4,cap:5}
];

// ---------- FASE 2: Catálogo Escalable de Vehículos con Física Diferenciada ----------
const VEH_CATALOG={
  // Particulares
  compacto:{id:'compacto',cat:'particular',n:'Compacto Urbano',price:1200,maxSpd:115,accel:6.2,brake:8.5,weight:980,turnRadius:4.4,traction:0.92,cargoCap:4,fuelCap:45,fuelRate:0.065,secLvl:1},
  sedan:{id:'sedan',cat:'particular',n:'Sedán Familiar',price:1850,maxSpd:135,accel:6.8,brake:8.2,weight:1320,turnRadius:5.1,traction:0.94,cargoCap:6,fuelCap:55,fuelRate:0.08,secLvl:2},
  deportivo:{id:'deportivo',cat:'particular',n:'Coupé Deportivo',price:4200,maxSpd:195,accel:10.5,brake:10.2,weight:1240,turnRadius:4.8,traction:0.98,cargoCap:2,fuelCap:58,fuelRate:0.13,secLvl:3},
  suv:{id:'suv',cat:'particular',n:'SUV / Jeepeta 4x4',price:3100,maxSpd:145,accel:6.4,brake:7.5,weight:1950,turnRadius:5.8,traction:1.05,cargoCap:10,fuelCap:72,fuelRate:0.115,secLvl:3},
  pickup:{id:'pickup',cat:'particular',n:'Camioneta Pickup',price:2600,maxSpd:130,accel:5.8,brake:7.2,weight:2100,turnRadius:6.0,traction:1.02,cargoCap:16,fuelCap:75,fuelRate:0.12,secLvl:2},
  brisa:{id:'brisa',bodyModel:'brisa',cat:'particular',n:'Brisa Cabrio',color:'#14b8a6',price:2850,maxSpd:155,accel:7.8,brake:8.7,weight:1130,turnRadius:4.6,traction:.93,cargoCap:3,fuelCap:47,fuelRate:.085,secLvl:2},
  trueno:{id:'trueno',bodyModel:'trueno',cat:'particular',n:'Trueno GT',color:'#dc2626',price:4950,maxSpd:210,accel:11,brake:10.6,weight:1290,turnRadius:4.9,traction:1,cargoCap:2,fuelCap:62,fuelRate:.14,secLvl:3},
  sierra:{id:'sierra',bodyModel:'sierra',cat:'particular',n:'Sierra Expedición',color:'#657638',price:3450,maxSpd:138,accel:6,brake:7.7,weight:1990,turnRadius:5.7,traction:1.09,cargoCap:13,fuelCap:75,fuelRate:.12,secLvl:3},
  coral:{id:'coral',bodyModel:'coral',cat:'particular',n:'Coral Familiar',color:'#f97316',price:2190,maxSpd:128,accel:6.3,brake:8.1,weight:1460,turnRadius:5.2,traction:.95,cargoCap:9,fuelCap:56,fuelRate:.078,secLvl:2},
  lucero:{id:'lucero',bodyModel:'lucero',cat:'particular',n:'Lucero Clásico',color:'#7e22ce',price:3680,maxSpd:148,accel:7,brake:7.9,weight:1680,turnRadius:5.5,traction:.91,cargoCap:5,fuelCap:65,fuelRate:.105,secLvl:3},
  // Comerciales
  furgoneta:{id:'furgoneta',cat:'comercial',n:'Furgoneta de Reparto',price:2900,maxSpd:110,accel:4.8,brake:6.5,weight:2450,turnRadius:6.4,traction:0.88,cargoCap:28,fuelCap:80,fuelRate:0.135,secLvl:2},
  camion_carga:{id:'camion_carga',cat:'comercial',n:'Camión de Carga Mediano',price:5200,maxSpd:92,accel:3.2,brake:5.2,weight:5600,turnRadius:8.5,traction:0.84,cargoCap:60,fuelCap:140,fuelRate:0.22,secLvl:2},
  camion_frio:{id:'camion_frio',cat:'comercial',n:'Camión Refrigerado',price:6400,maxSpd:90,accel:3.0,brake:5.0,weight:6200,turnRadius:8.8,traction:0.84,cargoCap:55,fuelCap:150,fuelRate:0.25,secLvl:3},
  grua:{id:'grua',cat:'comercial',n:'Grúa de Auxilio Vial',price:4800,maxSpd:88,accel:3.4,brake:5.4,weight:5100,turnRadius:8.2,traction:0.86,cargoCap:20,fuelCap:130,fuelRate:0.21,secLvl:2},
  // Públicos
  taxi:{id:'taxi',cat:'publico',n:'Taxi Concho / Urbano',price:1750,maxSpd:130,accel:6.5,brake:8.0,weight:1300,turnRadius:4.9,traction:0.93,cargoCap:5,fuelCap:55,fuelRate:0.085,secLvl:2},
  autobus:{id:'autobus',cat:'publico',n:'Autobús / Guagua Urbana',price:7500,maxSpd:85,accel:2.6,brake:4.8,weight:9200,turnRadius:10.5,traction:0.82,cargoCap:30,fuelCap:180,fuelRate:0.28,secLvl:2},
  // Especiales
  moto:{id:'moto',cat:'especial',n:'Motocicleta Urbana',price:480,maxSpd:120,accel:8.5,brake:9.0,weight:190,turnRadius:2.4,traction:0.9,cargoCap:2,fuelCap:16,fuelRate:0.035,secLvl:1},
  patrulla:{id:'patrulla',cat:'especial',n:'Patrulla Policía Metropolitana',price:0,maxSpd:165,accel:8.8,brake:9.4,weight:1580,turnRadius:5.0,traction:0.96,cargoCap:4,fuelCap:65,fuelRate:0.11,secLvl:4},
  ambulancia:{id:'ambulancia',cat:'especial',n:'Ambulancia Consorcio',price:0,maxSpd:140,accel:6.0,brake:7.5,weight:3200,turnRadius:6.8,traction:0.9,cargoCap:8,fuelCap:90,fuelRate:0.16,secLvl:3}
};

const DRIVER_STYLES=['prudente','impaciente','rapido','distraido','experimentado','novato'];

const VEH_WORLD={
  ensure(){
    if(!S.vehWorld)S.vehWorld=defaultVehWorld();
    const w=S.vehWorld;
    if(!w.units)w.units={};
    if(!Array.isArray(w.logistics))w.logistics=[];
    if(!Array.isArray(w.accidents))w.accidents=[];
    const coreUnits=['npc_v_chino','npc_v_vargas','npc_v_camila','npc_v_papo','npc_v_frio','npc_v_taxi1','npc_v_bus1','npc_v_patrulla','npc_v_abandonado'];
    if(!w.inited||coreUnits.some(id=>!w.units[id]))this.initWorld();
    for(const unit of Object.values(w.units)){
      if(Array.isArray(unit.damages))unit.damages=unit.damages.map(damage=>damage==='neumatico_pinchado'?'emisor_desalineado':damage);
      if(!unit.fuelType)unit.fuelType=unit.cat==='comercial'||unit.model==='autobus'?'diesel':'gasolina';
    }
    return w;
  },

  makePlate(seed){
    const letters='ABCDEFGHJKLMNPRSTUVWXYZ';
    const a=letters[seed%letters.length],b=letters[(seed*7)%letters.length];
    const num=String(1000+(seed*137)%8999);
    return`IC-${a}${b}${num}`;
  },

  createUnit(opts){
    const w=S.vehWorld||(S.vehWorld=defaultVehWorld());
    const o=opts||{};
    const spec=VEH_CATALOG[o.model]||VEH_CATALOG.sedan;
    const id=o.id||`veh_${spec.id}_${Object.keys(w.units).length+1}`;
    // Evitar duplicación de unidades con el mismo ID
    if(w.units[id])return w.units[id];
    const unit={
      id,model:spec.id,cat:spec.cat,n:o.name||spec.n,
      plate:o.plate||this.makePlate(Object.keys(w.units).length*31+7),
      color:o.color||'#3a86ff',
      owner:o.owner||'NPC',
      legalStatus:o.legalStatus||'legitimo', // legitimo | robado | denunciado | recuperado | abandonado
      pos:{x:o.x??0,z:o.z??0,dist:o.dist||distAt(o.x??0,o.z??0)},
      parked:o.parked!==undefined?!!o.parked:true,
      parkZoneId:o.parkZoneId||'',
      purpose:o.purpose||(o.legalStatus==='abandonado'?'abandoned':!o.owner?'ambient_traffic':o.owner==='Jugador'?'personal':spec.cat==='comercial'?'distribution':spec.cat==='publico'?'public_transport':spec.cat==='especial'?'public_service':'personal'),
      driverNpc:o.driverNpc||'',
      company:o.company||'',
      companyId:o.companyId||'',
      routeId:o.routeId||'',
      workplaceId:o.workplaceId||'',
      engineOn:false,lights:false,hazard:false,handbrake:true,
      doorsLocked:o.doorsLocked!==undefined?!!o.doorsLocked:true,
      alarm:o.alarm!==undefined?!!o.alarm:(spec.secLvl>=2),
      fuel:o.fuel!==undefined?o.fuel:spec.fuelCap,
      fuelCap:spec.fuelCap,
      fuelType:o.fuelType||(spec.cat==='comercial'||spec.id==='autobus'?'diesel':'gasolina'),
      km:o.km||Math.round(Math.random()*18000),
      driverStyle:o.driverStyle||DRIVER_STYLES[Object.keys(w.units).length%DRIVER_STYLES.length],
      components:{
        motor:o.motor??92,transmision:o.transmision??94,frenos:o.frenos??92,neumaticos:o.neumaticos??90,
        suspension:o.suspension??90,bateria:o.bateria??95,electrico:o.electrico??96,radiador:o.radiador??93,carroceria:o.carroceria??95
      },
      damages:[],mods:[],cargo:[],
      history:[`Día ${S.d}: Registrado a nombre de ${o.owner||'NPC'}.`],
      insured:!!o.insured
    };
    if(Number.isFinite(o.ageDays))unit.history.push(`Historial previo: ${Math.max(0,Math.round(o.ageDays/365))} años de utilización y ${unit.km.toLocaleString('es-DO')} km.`);
    if(o.maintenanceHistory)unit.history.push(o.maintenanceHistory);
    w.units[id]=unit;
    return unit;
  },

  initWorld(){
    const w=S.vehWorld;
    w.inited=1;
    // Poblar vehículos persistentes de NPCs reales, transporte público, policía y logística (sin duplicar)
    this.createUnit({id:'npc_v_chino',model:'pickup',owner:'Chino, mecánico',driverNpc:'Chino, mecánico',purpose:'personal',color:'#2a9d8f',x:10.5,z:-5.4,dist:'barrio',parkZoneId:'pk_taller_chino',driverStyle:'experimentado',km:78000,ageDays:2200,motor:92,frenos:90,neumaticos:88,bateria:90,maintenanceHistory:'Historial: mantenimientos periódicos recientes; una revisión preventiva de frenos y neumáticos permanece disponible.'});
    this.createUnit({id:'npc_v_vargas',model:'deportivo',owner:'Lic. Vargas',driverNpc:'Lic. Vargas',purpose:'personal',color:'#1e293b',x:-14,z:-82,dist:'ciudad',driverStyle:'rapido',alarm:true,km:42000,ageDays:1450,motor:88,frenos:82,neumaticos:80,maintenanceHistory:'Historial: cambio de aceite reciente y neumáticos revisados.'});
    this.createUnit({id:'npc_v_camila',model:'compacto',owner:'Camila, hotel',driverNpc:'Camila, hotel',purpose:'personal',color:'#ec4899',x:64,z:-81.6,dist:'playa',driverStyle:'prudente',km:96000,ageDays:2600,motor:92,frenos:90,neumaticos:88,bateria:90,maintenanceHistory:'Historial: uso urbano intensivo con mantenimiento reciente.'});
    this.createUnit({id:'npc_v_papo',model:'camion_carga',owner:'CeroLogística',driverNpc:'Camionero Papo',purpose:'distribution',company:'CeroLogística',companyId:'cerologistica',workplaceId:'cerologistica',color:'#f59e0b',x:84,z:-5.4,dist:'puerto',parkZoneId:'pk_puerto_carga',driverStyle:'experimentado',km:210000,ageDays:3300,motor:69,transmision:72,frenos:65,neumaticos:64,suspension:68,maintenanceHistory:'Historial: flota comercial con revisiones por rutas y carga.'});
    this.createUnit({id:'npc_v_frio',model:'camion_frio',owner:'Distribuidora Caribe Alimentos',driverNpc:'Camionero Héctor',purpose:'distribution',company:'Distribuidora Caribe Alimentos',companyId:'dist_alimentos',workplaceId:'puerto',color:'#f8fafc',x:86,z:-7,dist:'puerto',driverStyle:'prudente',km:165000,ageDays:2900,motor:73,transmision:75,frenos:70,neumaticos:72,radiador:76,maintenanceHistory:'Historial: mantenimiento refrigerado periódico y desgaste por viajes frecuentes.'});
    this.createUnit({id:'npc_v_taxi1',model:'taxi',owner:'Sindicato Ruta Sur',purpose:'public_transport',company:'Sindicato Ruta Sur',companyId:'ruta_sur',routeId:'ruta_sur',workplaceId:'terminal_norte',color:'#facc15',x:0,z:-24,dist:'barrio',driverStyle:'impaciente',parked:false});
    this.createUnit({id:'npc_v_bus1',model:'autobus',owner:'FENATRACERO',purpose:'public_transport',company:'FENATRACERO',companyId:'fenatracero',routeId:'fenatracero',workplaceId:'terminal_norte',color:'#0284c7',x:0,z:-60,dist:'ciudad',driverStyle:'prudente',parked:false});
    this.createUnit({id:'npc_v_patrulla',model:'patrulla',owner:'Policía Metropolitana',driverNpc:'Sargento Ortiz',purpose:'public_service',company:'Policía Metropolitana',companyId:'policia_metropolitana',workplaceId:'comisaria',color:'#1d4ed8',x:15,z:-70.4,dist:'ciudad',driverStyle:'experimentado',parked:false});
    this.createUnit({id:'npc_v_abandonado',model:'compacto',owner:'Desconocido',purpose:'abandoned',legalStatus:'abandonado',color:'#78716c',x:-22,z:20,dist:'barrio',doorsLocked:false,alarm:false,motor:35,fuel:8});

    // Migrar vehículos previos del jugador si existen en partidas guardadas antiguas (100% compatibilidad!)
    if(S.moto&&!w.units.player_moto){
      this.createUnit({id:'player_moto',model:'moto',owner:'Jugador',color:(S.vs&&S.vs.moto&&S.vs.moto.col)||'#2b2d42',x:9,z:-5,dist:'barrio',fuel:Math.max(4,Math.round((S.fuel||60)*0.16))});
    }
    if(S.car&&!w.units.player_car&&!w.units[S.vs?.car?.unitId]){
      this.createUnit({id:'player_car',model:'sedan',owner:'Jugador',color:(S.vs&&S.vs.car&&S.vs.car.col)||'#8ecae6',x:12,z:-5,dist:'barrio',fuel:Math.max(10,Math.round((S.fuel2||70)*0.55))});
    }
  },

  // ---------- FASE 2 & 3: Entrar, Conducir, Física por Terreno, Combustible, Averías y Estacionar ----------
  enterUnit(unitId){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return{ok:false,msg:'Vehículo no encontrado.'};
    if(u.owner!=='Jugador'&&u.doorsLocked&&u.legalStatus==='legitimo'){
      return{ok:false,msg:`🔒 ${u.n} (${u.plate}) pertenece a ${u.owner} y está cerrado. Usa la opción de robo si asumes el riesgo.`};
    }
    w.activeUnitId=u.id;
    u.parked=false;
    u.handbrake=false;
    return{ok:true,unit:u,msg:`🚗 Entraste a ${u.n} (${u.plate}) · Combustible ${Math.round(u.fuel)}/${u.fuelCap}L.`};
  },

  startEngine(unitId){
    const w=this.ensure(),u=w.units[unitId||w.activeUnitId];
    if(!u)return{ok:false,msg:'No estás en un vehículo.'};
    if(u.fuel<=0)return{ok:false,msg:'⛽ Sin combustible: el motor no arranca.'};
    if(u.components.bateria<=10)return{ok:false,msg:'🔋 Batería descargada: el vehículo no enciende.'};
    if(u.components.motor<=12)return{ok:false,msg:'🔧 Motor averiado: necesita reparación en taller.'};
    u.engineOn=true;
    return{ok:true,msg:`🔑 Motor de ${u.n} encendido.`};
  },

  // Simulación de conducción real por ruta / superficie / componentes (diferenciada por modelo y terreno!)
  driveUnit(unitId,targetDist,opts){
    const w=this.ensure(),u=w.units[unitId||w.activeUnitId];
    if(!u)return{ok:false,msg:'Vehículo no encontrado.'};
    if(!u.engineOn){
      const st=this.startEngine(u.id);
      if(!st.ok)return st;
    }
    const o=opts||{},spec=VEH_CATALOG[u.model]||VEH_CATALOG.sedan;
    // Elegir segmento vial hacia distrito destino (o ruta alternativa)
    const wsdRoads=typeof WSD!=='undefined'&&typeof WSD.roadNetwork==='function'?WSD.roadNetwork():[];
    const seg=wsdRoads.find(r=>WSD.DISTRICTS[targetDist]&&
      r.x0<=WSD.DISTRICTS[targetDist].bounds.x1&&r.x1>=WSD.DISTRICTS[targetDist].bounds.x0&&
      r.z0<=WSD.DISTRICTS[targetDist].bounds.z1&&r.z1>=WSD.DISTRICTS[targetDist].bounds.z0)
      ||wsdRoads.find(r=>r.id==='road_ns_west'||r.id==='road_ew_south')||null;
    if(!seg)return{ok:false,msg:'WSD no ofrece una via hacia el distrito destino.'};
    const roadT=ROAD_TYPES[seg.type]||ROAD_TYPES.avenida;
    const surfKey=(RAIN>.35)?'mojada':(o.surface||roadT.surface||'asfalto');
    const surf=SURFACE_MODS[surfKey]||SURFACE_MODS.asfalto;

    // Verificar si hay un accidente bloqueando esta vía
    const activeAcc=w.accidents.find(a=>a.segId===seg.id&&a.active);
    const trafficDelay=activeAcc?15:0;

    // "neumaticos" conserva la clave de las partidas guardadas; representa los estabilizadores de levitación.
    const mechFactor=Math.min(1,(u.components.motor/100)*0.6+(u.components.neumaticos/100)*0.4);
    const brakeFactor=u.components.frenos/100;
    const effSpeed=Math.max(12,Math.round(Math.min(spec.maxSpd,roadT.speedLimit*1.15)*surf.spd*mechFactor));
    const distKm=o.distKm||seg.distKm||2.0;

    // Consumo real de combustible según vehículo y distancia
    const fuelUsed=+(distKm*spec.fuelRate*(o.aggressive?1.35:1)*(1+(1-mechFactor)*.4)*6).toFixed(2);
    if(u.fuel<fuelUsed){
      u.fuel=0;u.engineOn=false;
      return{ok:false,reason:'sin_combustible',msg:`⛽ Te quedaste sin combustible a mitad de ${seg.n}.`};
    }

    u.fuel=Math.max(0,+(u.fuel-fuelUsed).toFixed(2));
    u.km=+(u.km+distKm).toFixed(1);
    u.pos.dist=targetDist||u.pos.dist;
    const destCoords={barrio:[0,0],ciudad:[0,-76],puerto:[76,0],playa:[76,-76]}[u.pos.dist]||[0,0];
    u.pos.x=o.x!==undefined?o.x:destCoords[0];
    u.pos.z=o.z!==undefined?o.z:destCoords[1];

    // Desgaste mecánico proporcional a superficie y uso
    u.components.neumaticos=Math.max(5,+(u.components.neumaticos-distKm*0.6*surf.wear).toFixed(1));
    u.components.motor=Math.max(5,+(u.components.motor-distKm*0.35).toFixed(1));
    u.components.frenos=Math.max(5,+(u.components.frenos-distKm*0.4*(o.aggressive?1.6:1)).toFixed(1));
    if(u.components.neumaticos<20&&!u.damages.includes('emisor_desalineado'))u.damages.push('emisor_desalineado');

    // Tiempo y aprendizaje real de conducción en HUELLA
    const mins=Math.max(5,Math.round((distKm/effSpeed)*60)+trafficDelay);
    adv(mins,'work');
    if(typeof HUELLA!=='undefined')HUELLA.practice('cond','drive_'+u.model,{diff:spec.weight>3000?3:2,solo:1});
    if(u.owner==='Jugador'){pl.x=u.pos.x;pl.z=u.pos.z}
    save();
    return{ok:true,effSpeed,brakeFactor,fuelUsed,fuelLeft:u.fuel,dist:u.pos.dist,seg:seg.n,trafficDelay,msg:`🚗 Condujiste ${u.n} por ${seg.n} hasta ${DINFO[u.pos.dist]?.n||u.pos.dist} (${effSpeed} km/h · -${fuelUsed}L).`};
  },

  parkAndExit(unitId,x,z,parkZoneId){
    const w=this.ensure(),u=w.units[unitId||w.activeUnitId];
    if(!u)return{ok:false,msg:'No hay vehículo activo.'};
    u.engineOn=false;u.parked=true;u.handbrake=true;
    if(x!==undefined)u.pos.x=x;
    if(z!==undefined)u.pos.z=z;
    u.pos.dist=distAt(u.pos.x,u.pos.z);
    u.parkZoneId=parkZoneId||'';
    if(w.activeUnitId===u.id)w.activeUnitId='';
    save();
    return{ok:true,pos:u.pos,msg:`🅿️ Estacionaste ${u.n} (${u.plate}) en ${DINFO[u.pos.dist]?.n||u.pos.dist}. Permanecerá aquí.`};
  },

  // ---------- FASE 3 & 11–12: Combustible, Talleres, Reparación y Compra/Venta ----------
  refuelUnit(unitId,liters){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return{ok:false,msg:'Vehículo no encontrado.'};
    const need=Math.max(0,u.fuelCap-u.fuel);
    if(need<=0)return{ok:true,add:0,cost:0,msg:'El tanque ya está lleno.'};
    const fuelType=u.fuelType||'gasolina';
    const station=typeof INFRA!=='undefined'?Object.values(INFRA.ensure().fuel.stations)
      .find(st=>st.district===u.pos.dist&&st.status!=='averia'&&st.status!=='cerrada'&&(st[fuelType]||0)>0):null;
    if(typeof INFRA!=='undefined'&&!station)return{ok:false,msg:'No hay una estación operativa con combustible en este distrito.'};
    const add=Math.min(need,liters||need,station?(station[fuelType]||0):need);
    const cost=Math.max(2,Math.round(add*0.85*w.fuelPrice*PM));
    if(u.owner==='Jugador'){if(S.m<cost)return{ok:false,msg:`Necesitas $${cost} para repostar.`};S.m-=cost}
    if(station)station[fuelType]=+(station[fuelType]-add).toFixed(1);
    u.fuel=+(u.fuel+add).toFixed(1);
    save();
    return{ok:true,add,cost,msg:`⛽ Repostaste ${add.toFixed(1)}L en ${u.n} (-$${cost}).`};
  },

  quoteRepair(unitId,workshopBizId){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return{ok:false,reason:'vehiculo_no_encontrado',msg:'Vehículo no encontrado.'};
    const biz=typeof BIZ_ECO!=='undefined'&&workshopBizId?BIZ_ECO.ensure().businesses[workshopBizId]:null;
    const isSpec=biz&&biz.equipment&&biz.equipment.diag_auto;
    const dmgSum=Object.values(u.components).reduce((s,v)=>s+(100-v),0);
    const cost=Math.max(15,Math.round(dmgSum*(isSpec?0.28:0.36)*(S.edu&&S.edu.certs&&S.edu.certs.mec>=3?0.75:1)));
    return{ok:true,cost,vehicleId:u.id,workshopId:biz?.id||''};
  },

  repairUnit(unitId,workshopBizId){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return{ok:false,msg:'Vehículo no encontrado.'};
    const quote=this.quoteRepair(unitId,workshopBizId);
    if(!quote.ok)return quote;
    const biz=typeof BIZ_ECO!=='undefined'&&workshopBizId?BIZ_ECO.ensure().businesses[workshopBizId]:null;
    const cost=quote.cost;
    if(u.owner==='Jugador'){if(S.m<cost)return{ok:false,msg:`La reparación cuesta $${cost}.`};S.m-=cost}
    Object.keys(u.components).forEach(k=>{u.components[k]=100});
    if(u.owner==='Jugador'&&S.vs){
      const vk=u.model==='moto'?'moto':'car';
      if(S.vs[vk]){S.vs[vk].eng=100;S.vs[vk].tir=100;S.vs[vk].oil=100;}
    }
    if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'hammer',2.2);
    if(typeof AUDIO!=='undefined')AUDIO.play('tool_hit');
    u.damages=[];
    if(biz&&u.owner==='Jugador')biz.cash+=cost;
    if(typeof HUELLA!=='undefined')HUELLA.practice('mec','taller_repair_'+u.model,{diff:2,tool:1});
    u.history.push(`Día ${S.d}: Reparación completa en taller ($${cost}).`);
    save();
    return{ok:true,cost,msg:`🔧 ${u.n} reparado al 100% (-$${cost}).`};
  },

  selectCar(u){
    if(u.owner!=='Jugador'||u.cat!=='particular')return;
    const car=S.vs.car,previous=S.vehWorld.units[car.unitId];
    if(previous)previous.color=car.col;
    car.unitId=u.id;
    car.bodyModel=VEH_CATALOG[u.model]?.bodyModel||'car';
    car.col=u.color;
    S.car=1;
    if(typeof spawnCar==='function')spawnCar();
    const v=typeof VH!=='undefined'&&VH.find(v=>v.t==='car');
    if(v)Object.assign(v,{bodyModel:car.bodyModel,n:u.n,c:u.color});
  },

  buyVehicle(modelId,color){
    const spec=VEH_CATALOG[modelId];
    if(!spec||!spec.price)return{ok:false,msg:'Modelo no disponible a la venta.'};
    if(S.m<spec.price)return{ok:false,msg:`Necesitas $${spec.price} para comprar ${spec.n}.`};
    S.m-=spec.price;
    const u=this.createUnit({model:modelId,owner:'Jugador',color:color||spec.color||'#3a86ff',x:10.5,z:-5.4,dist:'barrio',parked:true,insured:true});
    if(modelId==='moto'){S.moto=1;S.fuel=Math.max(S.fuel||0,50);if(typeof spawnMoto==='function')spawnMoto();}
    if(spec.cat==='particular'&&modelId!=='moto'){S.fuel2=Math.max(S.fuel2||0,50);this.selectCar(u);}
    save();
    return{ok:true,unit:u,msg:`🎉 Compraste ${u.n} (Matrícula ${u.plate}) por $${spec.price}.`};
  },

  sellVehicle(unitId){
    const w=this.ensure(),u=w.units[unitId];
    if(!u||u.owner!=='Jugador')return{ok:false,msg:'No eres propietario legal de este vehículo.'};
    if(u.legalStatus==='robado'||u.legalStatus==='denunciado')return{ok:false,msg:'⛔ No puedes vender legalmente un vehículo robado/denunciado.'};
    const spec=VEH_CATALOG[u.model]||VEH_CATALOG.sedan;
    const avgCond=Object.values(u.components).reduce((a,b)=>a+b,0)/900;
    const pay=Math.max(120,Math.round(spec.price*0.62*avgCond));
    S.m+=pay;
    u.owner='Concesionario Isla Cero';
    u.purpose='dealer_stock';
    u.driverNpc='';
    u.history.push(`Día ${S.d}: Vendido por Jugador ($${pay}).`);
    save();
    return{ok:true,pay,msg:`💵 Vendiste ${u.n} (${u.plate}) por +$${pay}.`};
  },

  // ---------- FASE 4: Tráfico Autónomo NPC y Accidentes ----------
  triggerAccident(unitId,segId){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return null;
    const seg=ROAD_SEGMENTS.find(r=>r.id===segId)||ROAD_SEGMENTS[0];
    u.components.carroceria=Math.max(15,u.components.carroceria-35);
    u.components.motor=Math.max(15,u.components.motor-25);
    u.components.radiador=Math.max(10,u.components.radiador-30);
    if(!u.damages.includes('abolladura_frontal'))u.damages.push('abolladura_frontal');
    const acc={id:`acc_${S.d}_${w.accidents.length}`,d:S.d,segId:seg.id,segName:seg.n,unitId:u.id,plate:u.plate,active:true};
    w.accidents.unshift(acc);
    w.accidents=w.accidents.slice(0,15);
    if(typeof AUDIO!=='undefined')AUDIO.emitEvent('accident');
    if(typeof LIFE!=='undefined'){
      LIFE.publishArticle('sucesos',`Accidente de tránsito en ${seg.n}`,`Un ${u.n} (${u.plate}) sufrió daños y provocó congestión temporal en la vía.`,`acc_${acc.id}`);
    }
    save();
    return acc;
  },

  // ---------- FASE 5: Camiones, Logística Comercial y Entregas Reales ----------
  dispatchLogisticsTruck(bizId,unitsQty,supplyOrderId,dueDay){
    const w=this.ensure();
    const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[bizId]:null;
    if(!biz)return{ok:false,msg:'Negocio no encontrado.'};
    const isCold=biz.cat==='A';
    const truck=Object.values(w.units).find(u=>u.model===(isCold?'camion_frio':'camion_carga'))||w.units.npc_v_papo;
    if(!truck||!truck.driverNpc)return{ok:false,msg:'No se puede despachar: la unidad no tiene un conductor asignado.'};
    const spec=VEH_CATALOG[truck.model];
    const load=Math.min(spec.cargoCap,Math.max(5,unitsQty||15));
    const order={
      id:supplyOrderId?`log_${supplyOrderId}`:`log_${S.d}_${w.logistics.length}`,
      truckId:truck.id,driverNpc:truck.driverNpc,companyId:truck.companyId||'',bizId:biz.id,bizName:biz.name,
      qty:load,origin:'puerto',dest:biz.dist,
      supplyOrderId:supplyOrderId||'',dueD:Number.isFinite(dueDay)?dueDay:0,
      status:'en_ruta',dispatchedD:S.d,deliveredD:0
    };
    truck.cargo.push({bizId:biz.id,qty:load});
    truck.parked=false;
    w.logistics.unshift(order);
    w.logistics=w.logistics.slice(0,25);
    save();
    return{ok:true,order,truckId:truck.id,msg:`🚛 ${truck.n} (${truck.plate}) despachado con ${load} uds hacia ${biz.name}.`};
  },

  advanceLogistics(){
    const w=this.ensure();
    let delivered=0;
    w.logistics.forEach(ord=>{
      if(ord.status!=='en_ruta')return;
      if(ord.dueD&&S.d<ord.dueD)return;
      const truck=w.units[ord.truckId];
      const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[ord.bizId]:null;
      if(truck){
        truck.pos.dist=ord.dest;
        truck.km=+(truck.km+2.8).toFixed(1);
        truck.fuel=Math.max(5,+(truck.fuel-3.5).toFixed(1));
        truck.cargo=truck.cargo.filter(c=>c.bizId!==ord.bizId);
        truck.parked=true;
      }
      if(biz&&!ord.supplyOrderId){
        biz.invStored=Math.min(biz.storageCap,biz.invStored+ord.qty);
      }
      ord.status='entregado';
      ord.deliveredD=S.d;
      delivered++;
    });
    return delivered;
  },

  // ---------- FASE 6: Robo de Vehículos, Alarmas, Denuncias e Investigación Policial ----------
  stealVehicle(unitId,thiefName,witnesses){
    const w=this.ensure(),u=w.units[unitId];
    if(!u)return{ok:false,msg:'Vehículo no encontrado.'};
    const thief=thiefName||'Jugador';
    if(u.owner===thief)return{ok:false,msg:'Ya eres el propietario de este vehículo.'};
    const origOwner=u.owner;
    const alarmTriggered=!!u.alarm;
    const wits=Array.isArray(witnesses)?witnesses: [];
    const identified=wits.length>0&&!(thief==='Jugador'&&S.mask);

    // Posesión física cambia (NO la propiedad legal!)
    u.legalStatus=wits.length||alarmTriggered?'denunciado':'robado';
    u.doorsLocked=false;
    u.parked=false;
    u.history.push(`Día ${S.d}: Sustraído (${u.legalStatus}) · Propietario legal sigue siendo ${origOwner}.`);

    let policeCase=null;
    if(typeof CRIM!=='undefined'){
      const ev=[];
      if(wits.length)ev.push({desc:`Testigo vio el robo del vehículo ${u.plate}`,pointsTo:identified?thief:'',strength:identified?40:0});
      if(alarmTriggered)ev.push({desc:`Señal de alarma GPS del vehículo ${u.plate}`,pointsTo:'',strength:25});
      policeCase=CRIM.openCase({
        cat:'propiedad',
        title:`Robo de vehículo ${u.n} (${u.plate})`,
        victim:origOwner,
        realCulprit:thief,
        reportedBy:wits[0]||origOwner,
        witnesses:wits,
        evidence:ev,
        suspects:ev.filter(e=>e.pointsTo).map(e=>e.pointsTo),
        lossValue:VEH_CATALOG[u.model]?.price||1500
      });
    }
    if(thief==='Jugador'){
      w.activeUnitId=u.id;
      if(alarmTriggered&&typeof addCrime==='function')addCrime(2,`Robo de vehículo ${u.plate}`,120,true,!identified);
      if(identified&&typeof LIFE!=='undefined')LIFE.onPlayerAction('argue',origOwner,`Robaste el vehículo ${u.plate} de ${origOwner}.`);
    }
    save();
    return{ok:true,alarmTriggered,legalStatus:u.legalStatus,ownerStill:u.owner,caseId:policeCase?policeCase.id:'',msg:`🚨 Tomaste ${u.n} (${u.plate}) [${u.legalStatus}]. Propietario legal: ${u.owner}. ${identified?'Un testigo reconoció al responsable.':'Sin identificación visual.'}`};
  },

  // ---------- Ciclo Diario Escalable (NPCs conducen, logística entrega, accidentes se despejan) ----------
  dailyTick(){
    const w=this.ensure();
    if(w.lastDailyD===S.d)return;
    w.lastDailyD=S.d;
    w.fuelPrice=+(0.9+(S.ev==='alza'?0.35:0)+(Math.random()*0.2)).toFixed(2);

    // 1. Entregar pedidos logísticos en ruta
    this.advanceLogistics();

    // 2. Despejar accidentes del día anterior
    w.accidents.forEach(a=>{if(S.d>a.d)a.active=false});

    // 3. Conducción autónoma de NPCs propietarios (simulación ligera por distrito/eventos)
    const dists=['barrio','ciudad','puerto','playa'];
    Object.values(w.units).forEach(u=>{
      if(u.owner==='Jugador'||u.purpose==='dealer_stock'||u.legalStatus==='abandonado'||u.components.motor<=15)return;
      if(u.fuel<4)this.refuelUnit(u.id,20);
      if(u.fuel<1.4)return;
      const nextDist=dists[(S.d+u.km|0)%dists.length];
      u.pos.dist=nextDist;
      u.km=+(u.km+3.2).toFixed(1);
      u.fuel=Math.max(1,+(u.fuel-1.4).toFixed(1));
      u.components.neumaticos=Math.max(5,+(u.components.neumaticos-.12).toFixed(1));
      u.components.motor=Math.max(5,+(u.components.motor-.08).toFixed(1));
      u.components.frenos=Math.max(5,+(u.components.frenos-.1).toFixed(1));
      u.components.bateria=Math.max(5,+(u.components.bateria-.05).toFixed(1));
      if(u.components.neumaticos<20&&!u.damages.includes('emisor_desalineado'))u.damages.push('emisor_desalineado');
      if(u.components.motor<35&&!u.damages.includes('motor_recalentado'))u.damages.push('motor_recalentado');
      u.parked=true;
    });

    save();
  },

  // ---------- UI: Red Vial, Concesionario y Garaje ----------
  openVehWorldDlg(){
    const w=this.ensure();
    const myUnits=Object.values(w.units).filter(u=>u.owner==='Jugador'||w.activeUnitId===u.id);
    const activeLogs=w.logistics.filter(l=>l.status==='en_ruta').length;
    const activeAcc=w.accidents.filter(a=>a.active).length;
    const purposeLabels={personal:'Personal',distribution:'Distribución',public_transport:'Transporte público',public_service:'Servicio público',ambient_traffic:'Tráfico ambiental',abandoned:'Abandonado',dealer_stock:'En venta'};
    const fleetHtml=Object.values(w.units).map(u=>`<div style="font-size:11.5px">• <b>${esc(u.n)}</b> · ${esc(purposeLabels[u.purpose]||u.purpose)} · ${esc(u.company||u.owner)} · ${u.driverNpc?`Conduce ${esc(u.driverNpc)}`:u.owner==='Jugador'?'Lo conduces tú':'Sin conductor'}${u.routeId?` · Ruta ${esc(u.routeId)}`:''}${u.owner==='Jugador'?` · ⚡ Estabilizadores ${Math.round(u.components.neumaticos)}%`:''}</div>`).join('');
    const html=`<div class="card"><h4><span>🚘 Mundo Vehicular y Red Vial</span><span>⛽ x${w.fuelPrice}</span></h4>`
      +`<div class="kv"><div class="kvi"><small>Tus Vehículos</small><strong>${myUnits.length}</strong></div><div class="kvi"><small>Flota Isla</small><strong>${Object.keys(w.units).length} uds</strong></div><div class="kvi"><small>Logística</small><strong>${activeLogs} en ruta</strong></div><div class="kvi"><small>Accidentes</small><strong>${activeAcc} activos</strong></div></div></div>`
      +`<div class="card"><h4>🚚 Propósito y conductores de la flota</h4>${fleetHtml}</div>`
      +`<div class="card"><h4>🛣️ Red Vial (${ROAD_SEGMENTS.length} vías)</h4>${ROAD_SEGMENTS.slice(0,5).map(r=>`<div style="font-size:11.5px">• <b>${esc(r.n)}</b> (${ROAD_TYPES[r.type].speedLimit} km/h · ${ROAD_TYPES[r.type].surface})</div>`).join('')}</div>`;
    const ops=[];
    if(myUnits.length){
      const u=myUnits.find(unit=>unit.id===S.vs?.car?.unitId)||myUnits[0];
      for(const car of myUnits.filter(unit=>unit.owner==='Jugador'&&unit.cat==='particular'&&unit.id!==S.vs?.car?.unitId)){
        ops.push([`🔑 Usar ${car.n} (${car.plate})`,()=>{this.selectCar(car);save();this.openVehWorldDlg();return ''}]);
      }
      ops.push([`🚗 Conducir ${u.n} (${u.plate}) a Distrito Central`,()=>{toast(this.driveUnit(u.id,'ciudad').msg);this.openVehWorldDlg();return ''}]);
      ops.push([`⛽ Repostar ${u.n} (${Math.round(u.fuel)}/${u.fuelCap}L)`,()=>{toast(this.refuelUnit(u.id).msg);this.openVehWorldDlg();return ''}]);
      ops.push([`⚡ Revisión integral y emisores · ${u.n}`,()=>{toast(this.repairUnit(u.id,'wb_taller').msg);this.openVehWorldDlg();return ''}]);
    }
    for(const id of ['sedan','pickup','brisa','trueno','sierra','coral','lucero']){
      const spec=VEH_CATALOG[id];
      ops.push([`🛒 Comprar ${spec.n} (${spec.price})`,()=>{toast(this.buyVehicle(id).msg);this.openVehWorldDlg();return ''}]);
    }
    ops.push(['← Volver al Teléfono',()=>{menu('home');return ''}]);
    show({n:'🚘 Red Vial, Vehículos y Logística',phone:1,o:()=>ops},'Gestión de vehículos, viajes entre distritos, talleres y logística.',html);
  }
};
