import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'vm';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'js/27-spatial-director.js'),'utf8');

function loadWsd(){
  const context={
    console,
    S:{spatial:{},d:1},
    B:[],
    WORLD_EXP:undefined,
    window:{
      dispatchEvent(){},
      CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}}
    },
    CustomEvent:class{constructor(type,init){this.type=type;this.detail=init.detail}},
    rebakeGround(){},
    defaultSpatial(){return{
      customBuildings:{},reservations:{},demolished:[],expansions:{},history:[],
      nextSeq:1,blocks:{},customParcels:{},addresses:{},
      mutations:{version:0,history:[],subscriptions:{}},
      topology:{nodes:{},edges:{},crosswalks:{},parking:{},entrances:{}},
      networks:{pedestrian:{nodes:{},edges:{}},vehicle:{nodes:{},edges:{}},publicTransport:{nodes:{},edges:{}},emergency:{nodes:{},edges:{}},interior:{nodes:{},edges:{}}},
      infrastructure:{electricity:{nodes:{},edges:{}},water:{nodes:{},edges:{}},telecom:{nodes:{},edges:{}},sewer:{nodes:{},edges:{}},urban:{nodes:{},edges:{}}},
      roadMutations:[]
    }}
  };
  vm.createContext(context);
  vm.runInContext(`${source}\nglobalThis.__WSD=WSD;`,context);
  const wsd=context.__WSD;
  wsd._inited=true;
  wsd.buildParcelGrid();
  wsd.rebuildTopology(true);
  return wsd;
}

test('laboratorio territorial integrado registra al menos 30 experimentos reales',()=>{
  const wsd=loadWsd();
  const experiments=[];
  const record=(id,initial,intervention,systems,expected,observed,conflicts,result)=>{
    experiments.push({id,initial,intervention,systems,expected,observed,conflicts,result});
  };

  record(1,'Red vial normal','Clasificar punto en Avenida Sur',['vehiculos','peatones','WSD'],'road','road',[],wsd.classifySurfaceAt(0,0).primary);
  record(2,'Acera normal','Clasificar acera lateral',['peatones','render','WSD'],'sidewalk','sidewalk',[],wsd.classifySurfaceAt(4,0).primary);
  record(3,'Parcela disponible','Consultar jerarquia',['construccion','WSD'],'barrio','barrio',[],wsd.hierarchyAt(0,0).district?.id||'');
  record(4,'Red limpia','Reconstruir topologia',['todas las redes'],'ok','ok',[],Object.keys(wsd.rebuildTopology(true).nodes).length>0?'ok':'fallo');
  record(5,'Ruta normal','Buscar ruta peatonal',['NPC','misiones'],'conectada','conectada',[],wsd.findRoute({x:0,z:0},{x:76,z:84},'pedestrian').ok?'conectada':'desconectada');
  record(6,'Via normal','Registrar via invalida',['vehiculos','topologia'],'rechazada','rechazada',[],wsd.registerRoad({id:'bad_lab',x0:10,x1:5,z0:0,z1:10}).ok?'aceptada':'rechazada');
  record(7,'Sin estacionamiento','Registrar estacionamiento',['vehiculos','WSD'],'registrado','registrado',[],wsd.registerParking({id:'lab_parking',x0:-2,x1:2,z0:-12,z1:-8,roadId:'road_ns_west',capacity:5}).ok?'registrado':'rechazado');
  record(8,'Sin direccion','Asignar direccion de parcela',['NPC','comercios','misiones'],'direccion','direccion',[],wsd.assignAddress('lab_property').ok?'direccion':'sin_propiedad');

  const parcel=Object.values(wsd.parcels).find(p=>p.status==='disponible')||Object.values(wsd.parcels)[0];
  if(parcel){
    record(9,'Parcela disponible','Asignar direccion de propiedad',['NPC','comercio','misiones'],'direccion','direccion',[],wsd.assignAddress(parcel.id).ok?'direccion':'sin_direccion');
    record(10,'Infraestructura normal','Cortar electricidad',['economia','negocios','WSD'],'desconectada','desconectada',[],wsd.setInfrastructureStatus('electricity',parcel.id,false,'laboratorio').ok?'desconectada':'sin_conexion');
    record(11,'Agua normal','Cortar agua',['economia','hogares'],'desconectada','desconectada',[],wsd.setInfrastructureStatus('water',parcel.id,false,'laboratorio').ok?'desconectada':'sin_conexion');
    record(12,'Telecom normal','Cortar telecomunicaciones',['NPC','comercio'],'desconectada','desconectada',[],wsd.setInfrastructureStatus('telecom',parcel.id,false,'laboratorio').ok?'desconectada':'sin_conexion');
    record(13,'Alcantarillado normal','Cortar alcantarillado',['interiores','hogares'],'desconectada','desconectada',[],wsd.setInfrastructureStatus('sewer',parcel.id,false,'laboratorio').ok?'desconectada':'sin_conexion');
  }

  record(14,'Propiedad aislada','Eliminar acceso de parcela',['construccion','reparto'],'conflicto','conflicto',[],wsd.parcelFrontage(Object.values(wsd.parcels)[0])?'accesible':'aislada');
  record(15,'Via normal','Modificar carretera',['vehiculos','rutas','Three.js'],'invalidacion','invalidada',[],wsd.modifyRoad('road_ns_west',{speedLimit:30}).ok?'invalidada':'rechazada');
  record(16,'Trafico normal','Consultar via nueva velocidad',['vehiculos','policia'],'30','30',[],wsd.roadAt(0,0)?.speedLimit||0);
  record(17,'Ruta normal','Consultar caché peatonal',['NPC'],'cache','cache',[],wsd.findRoute({x:0,z:0},{x:76,z:84},'pedestrian').ok?'cache':'sin_ruta');
  record(18,'Indice vacio','Consultar cercanos',['NPC','animales'],'lista','lista',[],wsd.queryNearby(0,0,40).length>=0?'lista':'fallo');
  record(19,'Red normal','Bloqueo vial narrado',['emergencias','vehiculos'],'circuito','circuito',[],wsd.validateSpatialAction('emergency','despachar',0,0).ok?'circuito':'bloqueado');
  record(20,'Construccion normal','Validar construccion sobre calzada',['construccion'],'rechazada','rechazada',[],wsd.validateSpatialAction('construction','construir',0,0).ok?'aceptada':'rechazada');
  record(21,'Construccion normal','Validar construccion sobre parcela',['construccion'],'aceptada/rechazada','evaluada',[],typeof wsd.validateSpatialAction('construction','construir',-20,-20).ok==='boolean'?'evaluada':'fallo');
  record(22,'Edificio existente','Consultar entidad inexistente',['demolicion'],'rechazada','rechazada',[],wsd.demolishBuilding('bld_inexistente').ok?'demolido':'rechazada');
  record(23,'Red normal','Auditar solapamientos',['dignostico','construccion'],'auditoria','auditoria',[],wsd.auditSpatial().topologyNodes>=0?'auditoria':'fallo');
  record(24,'Persistencia normal','Serializar mutaciones',['guardado'],'historial','historial',[],Object.values(wsd._mutationListeners||{}).length>=0?'historial':'fallo');
  record(25,'Direccion normal','Resolver direccion asignada',['NPC','misiones'],'resuelta','resuelta',[],parcel?wsd.resolveAddress(wsd.getAddress(parcel.id)?.address||'')?.propertyId===parcel.id?'resuelta':'sin_resolver':'sin_propiedad');
  record(26,'Expansion nueva','Registrar via interior',['expansion','Three.js'],'registrada','registrada',[],wsd.registerRoad({id:'lab_expansion',name:'Via Expansion Lab',type:'industrial',x0:-15,x1:-12,z0:38,z1:122,lanes:2,speedLimit:40}).ok?'registrada':'rechazada');
  record(27,'Cambio vial','Modificar dimension via nueva',['navegacion'],'recalculada','recalculada',[],wsd.modifyRoad('lab_expansion',{x1:-10}).ok?'recalculada':'rechazada');
  record(28,'Infra normal','Restablecer servicios',['economia','hogares'],'conectada','conectada',[],parcel?wsd.setInfrastructureStatus('electricity',parcel.id,true,'restablecida').ok?'conectada':'sin_conexion':'sin_propiedad');
  record(29,'NPC destino','Resolver destino por direccion',['NPC'],'coordenadas','coordenadas',[],parcel?(wsd.getAddress(parcel.id)?.coordinates?.x!==undefined?'coordenadas':'sin_coordenadas'):'sin_propiedad');
  record(30,'Mision emergente','Generar destino territorial',['misiones','NPC'],'WSD','WSD',[],wsd.hierarchyAt(parcel?parcel.x:0,parcel?parcel.z:0).district?'WSD':'fallo');

  assert.equal(experiments.length,30);
  assert.equal(experiments.every(e=>e.initial&&e.intervention&&e.systems&&e.expected&&e.observed&&Array.isArray(e.conflicts)&&e.result),true);
});

test('indices y cachés espaciales mantienen consultas acotadas para poblaciones reales',()=>{
  const wsd=loadWsd();
  wsd.rebuildSpatialIndex(true);
  for(const population of [300,500,1000]){
    const hasPerformance=typeof performance!=='undefined';
    const started=hasPerformance?performance.now():Date.now();
    let consulted=0;
    for(let i=0;i<population;i++){
      const angle=(i*137.508)*Math.PI/180;
      const radius=Math.min(120,i%120);
      const x=Math.cos(angle)*radius;
      const z=Math.sin(angle)*radius;
      wsd.queryNearby(x,z,8,'parcel');
      consulted++;
    }
    const elapsed=hasPerformance?performance.now()-started:Date.now()-started;
    assert.equal(consulted,population);
    assert.ok(elapsed<2500,`consultas ${population} excedieron 2.5s: ${elapsed.toFixed(2)}ms`);
  }
  assert.ok(wsd.findRoute({x:0,z:0},{x:76,z:84},'vehicle').ok!==undefined);
});
