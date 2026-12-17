// ISLA CERO - 73: Inteligencia territorial y movilidad autonoma de NPC
var NPC_SPATIAL_MOBILITY={
  records:{},
  tripCache:new WeakMap(),

  ensureNpc(npc){
    if(!npc||!npc.n)return null;
    npc.spatialMobility=npc.spatialMobility||{
      mode:'walking',phase:'idle',routeId:'',waypointIndex:0,
      fromAddress:'',toAddress:'',waitUntil:0,decisions:[],failures:[]
    };
    return npc.spatialMobility;
  },

  position(npc){
    if(typeof pp==='function')return pp(npc);
    return[npc.px??npc.x??0,npc.pz??npc.z??0];
  },

  addressForPoint(x,z,knownAddress){
    if(knownAddress)return knownAddress;
    if(typeof WSD!=='undefined'&&typeof WSD.getAddress==='function'){
      const parcel=WSD.parcelAt&&WSD.parcelAt(x,z);
      if(parcel){
        const address=WSD.getAddress(parcel.id)||WSD.assignAddress(parcel.id);
        if(address&&address.address)return address.address;
      }
    }
    const district=typeof WSD!=='undefined'?WSD.districtForPoint(x,z):'exterior';
    return `${district||'exterior'} · ${x.toFixed(1)},${z.toFixed(1)}`;
  },

  personalVehicle(npc){
    if(typeof VEHICLE_OWNER_MAP==='object')return VEHICLE_OWNER_MAP[npc.n]||null;
    const units=typeof S!=='undefined'&&S.vehWorld&&S.vehWorld.units?Object.values(S.vehWorld.units):[];
    return units.find(unit=>unit.purpose==='personal'&&(unit.owner===npc.n||unit.driverNpc===npc.n))||null;
  },

  decideMode(npc,destination){
    const state=this.ensureNpc(npc);
    const mind=npc&&npc.L&&npc.L.m?npc.L:{m:0};
    const from=this.position(npc),distance=destination?Math.hypot(destination.x-from[0],destination.z-from[1]):0;
    if(npc&&npc.transportAssignment||npc&&npc.publicServiceAssignment)return'walking';
    if(this.personalVehicle(npc)&&distance>18)return'private_vehicle';
    if(typeof NPC_TRANSIT!=='undefined'){
      const trip=NPC_TRANSIT.destinationFor(npc);
      if(trip&&(npc.L&&npc.L.m||0)>=1&&distance>32)return'public_transport';
    }
    if(npc&&npc._nav&&npc._nav.goalAct==='urgent')return'walking';
    if(npc&&npc.L&&npc.L.hp!==undefined&&npc.L.hp<25)return'walking';
    if((typeof RAIN==='number'&&RAIN>.55)&&distance<28)return'walking';
    if(distance<=4)return'walking';
    if(distance<=24&&(typeof mind.m==='number'?mind.m:0)<8)return'walking';
    return'walking';
  },

  plan(npc,gx,gz,force=false){
    if(!npc||typeof WSD==='undefined'||typeof WSD.findRoute!=='function')return null;
    const state=this.ensureNpc(npc),from=this.position(npc),goal={x:+gx,z:+gz};
    const signature=`${from[0].toFixed(2)}:${from[1].toFixed(2)}:${goal.x.toFixed(2)}:${goal.z.toFixed(2)}:${typeof WSD.topology!=='undefined'&&WSD.topology._roadSignature||''}`;
    if(!force&&state.routeSignature===signature&&state.route)return state.route;
    const mode=this.decideMode(npc,goal);
    const wsdMode=mode==='private_vehicle'||mode==='driving'?'vehicle':'pedestrian';
    const route=WSD.findRoute({x:from[0],z:from[1]},{x:goal.x,z:goal.z},wsdMode);
    state.mode=mode;state.phase=mode==='walking'?'walking':mode==='public_transport'?'waiting':mode==='private_vehicle'?'parking':'walking';
    state.routeSignature=signature;state.route=route.ok?route:null;
    state.waypointIndex=0;
    state.toAddress=this.addressForPoint(goal.x,goal.z);
    state.decisions.unshift({day:typeof S!=='undefined'?S.d||1:1,mode,distance:+Math.hypot(goal.x-from[0],goal.z-from[1]).toFixed(1)});
    state.decisions=state.decisions.slice(0,12);
    this.tripCache.set(npc,{mode,route:route.ok?route:null});
    return state.route;
  },

  waypoint(npc,gx,gz){
    if(!npc)return{x:gx,z:gz};
    const state=this.ensureNpc(npc);
    if(!state.route||!Array.isArray(state.route.path)||state.route.path.length<2)return{x:gx,z:gz};
    const [x,z]=this.position(npc);
    let index=Math.min(state.waypointIndex,state.route.path.length-1);
    while(index<state.route.path.length-1&&Math.hypot(state.route.path[index].x-x,state.route.path[index].z-z)<1.0)index++;
    state.waypointIndex=index;
    const point=state.route.path[index];
    if(point)return{x:+point.x,z:+point.z};
    return{x:gx,z:gz};
  },

  crossBeforeRoad(npc,x,z){
    if(!npc||typeof WSD==='undefined'||typeof WSD.nearestCrosswalk!=='function')return null;
    const road=WSD.roadAt&&WSD.roadAt(x,z);
    if(!road||road.restricted)return null;
    const cross=WSD.nearestCrosswalk(x,z,18);
    if(!cross)return null;
    const g=cross.geometry;
    return{x:+((g.x0+g.x1)/2).toFixed(2),z:+((g.z0+g.z1)/2).toFixed(2),crosswalkId:cross.id};
  },

  onMutation(event){
    if(!event)return;
    for(const npc of [...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])]) {
      if(!npc||!npc.n)continue;
      const state=this.ensureNpc(npc);
      if(npc.L&&npc.L.gl)state.route=null,state.routeSignature='',state.phase='replanning';
      if(event.type==='road_closure'||event.type==='road_modified'||event.type==='road_added'){
        state.failures.unshift({day:event.day||1,type:event.type,reason:'Territorio modificado'});
        state.failures=state.failures.slice(0,12);
      }
    }
  },

  tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    const people=[...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])].filter(n=>n&&n.n&&n.L);
    people.forEach(npc=>{
      const state=this.ensureNpc(npc),goal=npc.L&&npc.L.gl;
      if(!goal||typeof WSD==='undefined')return;
      if(!state.routeSignature||Math.hypot(goal.x-(state.destinationX||goal.x),goal.z-(state.destinationZ||goal.z))>.5){
        state.destinationX=goal.x;state.destinationZ=goal.z;
        this.plan(npc,goal.x,goal.z,true);
      }
      if(state.phase==='replanning'){
        this.plan(npc,goal.x,goal.z,true);
        state.phase='walking';
      }
    });
  },

  lab(){
    const names=['Rosa','Chino','Tía Nena','Don Pancho','Nando','Camila','Lic. Vargas','Sargento Ortiz','Camionero Papo','Doña Ñeña',
      'Compay Luis','Vecina Marisol','Dra. Salcedo','Heladero Nico','Mecánico Naval','Estibador Cheo','Prof. Elena Ríos','Bañista Karla','Kobe del Sur','El Pivot'];
    const people=[...(typeof NP!=='undefined'?NP:[]),...(typeof AM!=='undefined'?AM:[])].filter(n=>n&&names.includes(n.n));
    const byName=new Map(people.map(npc=>[npc.n,npc]));
    const selected=names.map((name,i)=>byName.get(name)||{n:name,k:i,x:-20+i*2,z:-20+i,px:-20+i*2,pz:-20+i,L:{m:50+i*10,hambre:70,sed:70,hp:100,gl:{x:20+i,z:20-i,act:'work'}}});
    const reports=[];
    for(let day=1;day<=7;day++){
      for(const npc of selected){
        const state=this.ensureNpc(npc);
        const goal=npc.L&&npc.L.gl||{x:20,z:20,act:'work'};
        const route=this.plan(npc,goal.x,goal.z,true);
        const start=this.position(npc);
        const distance=route&&route.path?route.path.reduce((sum,point,i,points)=>sum+(i?Math.hypot(point.x-points[i-1].x,point.z-points[i-1].z):0),0):Math.hypot(goal.x-start[0],goal.z-start[1]);
        const mode=this.decideMode(npc,goal);
        reports.push({
          day,npc:npc.n,mode,start:{x:+start[0].toFixed(1),z:+start[1].toFixed(1)},
          destination:{x:+goal.x.toFixed(1),z:+goal.z.toFixed(1),activity:goal.act||'work'},
          routeOk:!!route&&route.ok,distance:+distance.toFixed(1),
          waypointCount:route&&route.path?route.path.length:0,
          failures:state.failures.slice(),decisions:state.decisions.slice()
        });
      }
    }
    S.spatial&&S.spatial.mutations&&(S.spatial.mutations.labNpcReports=reports);
    if(typeof window!=='undefined')window.NPC_SPATIAL_MOBILITY_LAB={days:7,npcCount:selected.length,reports};
    return{days:7,npcCount:selected.length,reports};
  }
};

if(typeof WSD!=='undefined'&&typeof WSD.subscribeSpatialMutation==='function'){
  WSD.subscribeSpatialMutation(event=>NPC_SPATIAL_MOBILITY.onMutation(event));
}

if(typeof navStep==='function'){
  const _npcSpatialOriginalNavStep=navStep;
  navStep=function npcSpatialNavStep(npc,gx,gz,speed,dt){
    if(typeof WSD==='undefined'||!npc||npc.transitTrip&&npc.transitTrip.phase==='riding'){
      return _npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
    }
    if(!npc._nav||npc._nav.dest&&(npc._nav.dest[0]!==gx||npc._nav.dest[1]!==gz)){
      NPC_SPATIAL_MOBILITY.plan(npc,gx,gz,true);
    }
    const state=npc.spatialMobility;
    if(state&&state.route&&state.phase!=='waiting'){
      const way=NPC_SPATIAL_MOBILITY.waypoint(npc,gx,gz);
      return _npcSpatialOriginalNavStep(npc,way.x,way.z,speed,dt);
    }
    return _npcSpatialOriginalNavStep(npc,gx,gz,speed,dt);
  };
}
