// ISLA CERO — 58: traslados autónomos de NPCs en guagua y concho.
var NPC_TRANSIT={
  _elapsed:0,
  BOARD_STOP_RADIUS:2.4,
  VEHICLE_BOARD_RADIUS:10,
  VEHICLE_ALIGHT_RADIUS:11,
  MAX_WAIT_SECONDS:90,

  people(){
    return (typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .filter(n=>n&&n.n&&n.L&&n.t!=='dog'&&n.t!=='kid'&&!n.sleepTask&&!n.gone);
  },

  position(npc){
    return typeof pp==='function'?pp(npc):[npc.px??npc.x??0,npc.pz??npc.z??0];
  },

  hasPersonalVehicle(npc){
    const units=Object.values(S.vehWorld&&S.vehWorld.units||{});
    if(units.some(v=>v.purpose==='personal'&&(v.owner===npc.n||v.driverNpc===npc.n)))return true;
    return (typeof VH!=='undefined'?VH:[]).some(v=>v&&v.purpose==='personal'&&(v.owner===npc.n||v.driverNpc===npc.n));
  },

  destinationFor(npc){
    const goal=npc.L&&npc.L.gl;
    if(!goal||!Number.isFinite(goal.x)||!Number.isFinite(goal.z))return null;
    const [x,z]=this.position(npc);
    const from=typeof WSD!=='undefined'&&WSD.districtForPoint
      ?WSD.districtForPoint(x,z):(typeof distAt==='function'?distAt(x,z):'');
    const to=typeof WSD!=='undefined'&&WSD.districtForPoint
      ?WSD.districtForPoint(goal.x,goal.z):(typeof distAt==='function'?distAt(goal.x,goal.z):'');
    if(!from||!to||from===to||Math.hypot(goal.x-x,goal.z-z)<32)return null;
    const source=(typeof TRANSIT_STOPS!=='undefined'?TRANSIT_STOPS:[]).find(s=>s.id===from);
    const target=(typeof TRANSIT_STOPS!=='undefined'?TRANSIT_STOPS:[]).find(s=>s.id===to);
    return source&&target?{from,to,source,target,goal:{...goal}}:null;
  },

  servingVehicles(from,to){
    if(typeof TR==='undefined'||!Array.isArray(TR))return [];
    const vehicles=TR.filter(v=>(v.guagua||v.concho)&&!v.towed&&v.st!=='parked'&&v.st!=='down');
    const routePreference=(from==='puerto'||from==='parque_ind_sur'||to==='puerto'||to==='parque_ind_sur')
      ?'puerto_union':(from==='barrio'||from==='ensanche_sur'||to==='barrio'||to==='ensanche_sur')
        ?'ruta_sur':'fenatracero';
    return vehicles.filter(v=>{
      const id=v.union||'';
      if(id!==routePreference&&id!=='ruta_sur'&&id!=='fenatracero'&&id!=='puerto_union')return false;
      const union=typeof CARIB!=='undefined'&&CARIB.UNIONS[id];
      const state=typeof CARIB!=='undefined'&&CARIB.ensure?CARIB.ensure().union:null;
      return !(union&&state&&state.strike);
    });
  },

  activeVehicle(from,to,source){
    const serving=this.servingVehicles(from,to);
    return serving.sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)
      -Math.hypot(b.x-source.x,b.z-source.z))[0]||null;
  },

  vehicleAtStop(from,to,stop,preferredKey){
    const serving=this.servingVehicles(from,to);
    const isHere=v=>v&&(v.atStopId===stop.id||Math.hypot(v.x-stop.x,v.z-stop.z)<=this.VEHICLE_BOARD_RADIUS);
    if(preferredKey!==undefined&&preferredKey!==null){
      const pref=serving.find(v=>v.k===preferredKey&&isHere(v));
      if(pref)return pref;
    }
    return serving.filter(isHere)
      .sort((a,b)=>Math.hypot(a.x-stop.x,a.z-stop.z)-Math.hypot(b.x-stop.x,b.z-stop.z))[0]||null;
  },

  setPosition(npc,x,z){
    npc.x=x;npc.z=z;
    if(Number.isFinite(npc.px))npc.px=x;
    if(Number.isFinite(npc.pz))npc.pz=z;
    if(npc.L){npc.L.x=x;npc.L.z=z}
    if(npc._nav){npc._nav.dest=null;npc._nav.path=[];npc._nav.moveState='idle';npc._nav.navState='idle'}
  },

  begin(npc,trip){
    if(npc.transitTrip||npc.drivingTrip||npc.transportAssignment||npc.publicServiceAssignment||this.hasPersonalVehicle(npc))return false;
    const vehicle=this.activeVehicle(trip.from,trip.to,trip.source);
    if(!vehicle)return false;
    const central=['barrio','ciudad','puerto','playa'].includes(trip.from)&&['barrio','ciudad','puerto','playa'].includes(trip.to);
    const nexusFactor=typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.priceFactor==='function'
      ?Math.max(.85,Math.min(1.5,WORLD_NEXUS.priceFactor(trip.from))):1;
    const fare=+(((vehicle.guagua?0.5:1)+(central?0:0.5))*nexusFactor).toFixed(2);
    if((npc.L.m||0)<fare)return false;
    npc.transitTrip={
      phase:'walking',from:trip.from,to:trip.to,source:trip.source,target:trip.target,
      goal:trip.goal,vehicleKey:vehicle.k,vehicleName:vehicle.n,fare,waitElapsed:0
    };
    npc.L.gl={x:trip.source.x,z:trip.source.z,act:'transit_board',tx:{from:trip.from,to:trip.to}};
    if(typeof shout==='function')shout(npc,`Voy a esperar la guagua en la parada para llegar a ${trip.to}.`,2.1);
    return true;
  },

  cancel(npc,message){
    const trip=npc&&npc.transitTrip;if(!trip)return;
    const vehicle=typeof TR!=='undefined'&&TR.find(v=>v.k===trip.vehicleKey);
    if(vehicle&&Array.isArray(vehicle.npcPassengers))vehicle.npcPassengers=vehicle.npcPassengers.filter(name=>name!==npc.n);
    if(npc.L)npc.L.gl=trip.goal;
    npc.transitTrip=null;npc.vis=1;npc.mv=0;
    if(message&&typeof shout==='function')shout(npc,message,2.1);
  },

  board(npc,vehicle){
    const trip=npc.transitTrip;
    if(!trip||(trip.phase!=='walking'&&trip.phase!=='waiting'))return false;
    const physVehicle=vehicle||this.vehicleAtStop(trip.from,trip.to,trip.source,trip.vehicleKey);
    if(!physVehicle){
      trip.phase='waiting';
      npc.mv=0;
      return false;
    }
    const dist=Math.hypot(physVehicle.x-trip.source.x,physVehicle.z-trip.source.z);
    if(physVehicle.atStopId!==trip.from&&dist>this.VEHICLE_BOARD_RADIUS){
      trip.phase='waiting';
      npc.mv=0;
      return false;
    }
    if((npc.L.m||0)<trip.fare){this.cancel(npc,'No me alcanza para el pasaje; tendré que ir caminando.');return false}
    npc.L.m-=trip.fare;
    trip.vehicleKey=physVehicle.k;
    trip.vehicleName=physVehicle.n;
    trip.phase='riding';npc.L.gl=null;npc.vis=0;npc.mv=0;
    this.setPosition(npc,physVehicle.x,physVehicle.z);
    physVehicle.npcPassengers=Array.isArray(physVehicle.npcPassengers)?physVehicle.npcPassengers:[];
    if(!physVehicle.npcPassengers.includes(npc.n))physVehicle.npcPassengers.push(npc.n);
    if(typeof shout==='function')shout(physVehicle,`${npc.n} aborda rumbo a ${trip.to}.`,2);
    return true;
  },

  alight(npc,vehicle){
    const trip=npc.transitTrip;if(!trip)return false;
    const physVehicle=vehicle||(typeof TR!=='undefined'&&TR.find(v=>v.k===trip.vehicleKey));
    if(physVehicle&&Array.isArray(physVehicle.npcPassengers)){
      physVehicle.npcPassengers=physVehicle.npcPassengers.filter(name=>name!==npc.n);
    }
    const x=trip.target.x,z=trip.target.z;
    const goal=trip.goal;
    this.setPosition(npc,x,z);
    npc.transitTrip=null;npc.vis=1;npc.mv=0;
    npc.L.gl=goal;
    if(typeof shout==='function')shout(npc,`Llegué a ${trip.to}; sigo hacia mi destino.`,2.1);
    return true;
  },

  tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    this._elapsed+=dt;
    const people=this.people();
    people.forEach(npc=>{
      if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()&&STREET_FIGHT_ENGINE.session.enemy.actor===npc)return;
      const trip=npc.transitTrip;
      if(trip&&trip.phase==='walking'){
        const [x,z]=this.position(npc);
        if(Math.hypot(x-trip.source.x,z-trip.source.z)<=this.BOARD_STOP_RADIUS){
          const vehicle=this.vehicleAtStop(trip.from,trip.to,trip.source,trip.vehicleKey);
          if(vehicle)this.board(npc,vehicle);
          else{trip.phase='waiting';trip.waitElapsed=0;npc.mv=0}
        }
        return;
      }
      if(trip&&trip.phase==='waiting'){
        trip.waitElapsed=(trip.waitElapsed||0)+dt;
        const vehicle=this.vehicleAtStop(trip.from,trip.to,trip.source,trip.vehicleKey);
        if(vehicle){this.board(npc,vehicle);return}
        if(trip.waitElapsed>=this.MAX_WAIT_SECONDS){
          this.cancel(npc,'La guagua no pasó; seguiré a pie.');
        }
        return;
      }
      if(trip&&trip.phase==='riding'){
        const vehicle=typeof TR!=='undefined'&&TR.find(v=>v.k===trip.vehicleKey);
        if(!vehicle||vehicle.towed||vehicle.st==='down'){
          this.cancel(npc,'La guagua quedó fuera de servicio; sigo a pie desde aquí.');
          return;
        }
        this.setPosition(npc,vehicle.x,vehicle.z);
        const arrived=vehicle.atStopId===trip.to
          ||Math.hypot(vehicle.x-trip.target.x,vehicle.z-trip.target.z)<=this.VEHICLE_ALIGHT_RADIUS;
        if(arrived)this.alight(npc,vehicle);
        return;
      }
      if(this._elapsed<1||npc.drivingTrip||npc.transportAssignment||npc.publicServiceAssignment||npc.sleepTask
        ||!npc.L||!npc.L.gl||this.hasPersonalVehicle(npc))return;
      const destination=this.destinationFor(npc);
      if(destination)this.begin(npc,destination);
    });
    if(this._elapsed>=1)this._elapsed=0;
  },

  isRiding(npc){return !!(npc&&npc.transitTrip&&npc.transitTrip.phase==='riding')}
};
