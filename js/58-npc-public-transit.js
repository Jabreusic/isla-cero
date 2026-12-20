// ISLA CERO — 58: traslados autónomos de NPCs en guagua y concho.
var NPC_TRANSIT={
  _elapsed:0,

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
    if(!from||!to||from===to||Math.hypot(goal.x-this.position(npc)[0],goal.z-this.position(npc)[1])<32)return null;
    const source=(typeof TRANSIT_STOPS!=='undefined'?TRANSIT_STOPS:[]).find(s=>s.id===from);
    const target=(typeof TRANSIT_STOPS!=='undefined'?TRANSIT_STOPS:[]).find(s=>s.id===to);
    return source&&target?{from,to,source,target,goal:{...goal}}:null;
  },

  activeVehicle(from,to,source){
    if(typeof TR==='undefined'||!Array.isArray(TR))return null;
    const vehicles=TR.filter(v=>(v.guagua||v.concho)&&v.st!=='parked'&&v.st!=='down');
    const routePreference=(from==='puerto'||from==='parque_ind_sur'||to==='puerto'||to==='parque_ind_sur')
      ?'puerto_union':(from==='barrio'||from==='ensanche_sur'||to==='barrio'||to==='ensanche_sur')
        ?'ruta_sur':'fenatracero';
    const serving=vehicles.filter(v=>{
      const id=v.union||'';
      if(id!==routePreference&&id!=='ruta_sur'&&id!=='fenatracero'&&id!=='puerto_union')return false;
      const union=typeof CARIB!=='undefined'&&CARIB.UNIONS[id];
      const state=typeof CARIB!=='undefined'&&CARIB.ensure?CARIB.ensure().union:null;
      return !(union&&state&&state.strike);
    });
    return serving.sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)
      -Math.hypot(b.x-source.x,b.z-source.z))[0]||null;
  },

  setPosition(npc,x,z){
    npc.x=x;npc.z=z;
    if(Number.isFinite(npc.px))npc.px=x;
    if(Number.isFinite(npc.pz))npc.pz=z;
    if(npc.L){npc.L.x=x;npc.L.z=z}
    if(npc._nav){npc._nav.dest=null;npc._nav.path=[];npc._nav.moveState='idle';npc._nav.navState='idle'}
  },

  begin(npc,trip){
    if(npc.transitTrip||npc.transportAssignment||npc.publicServiceAssignment||this.hasPersonalVehicle(npc))return false;
    const vehicle=this.activeVehicle(trip.from,trip.to,trip.source);
    if(!vehicle)return false;
    const central=['barrio','ciudad','puerto','playa'].includes(trip.from)&&['barrio','ciudad','puerto','playa'].includes(trip.to);
    const nexusFactor=typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.priceFactor==='function'
      ?Math.max(.85,Math.min(1.5,WORLD_NEXUS.priceFactor(trip.from))):1;
    const fare=+(((vehicle.guagua?0.5:1)+(central?0:0.5))*nexusFactor).toFixed(2);
    if((npc.L.m||0)<fare)return false;
    npc.transitTrip={
      phase:'walking',from:trip.from,to:trip.to,source:trip.source,target:trip.target,
      goal:trip.goal,vehicleKey:vehicle.k,vehicleName:vehicle.n,fare,remaining:0
    };
    npc.L.gl={x:trip.source.x,z:trip.source.z,act:'transit_board',tx:{from:trip.from,to:trip.to}};
    if(typeof shout==='function')shout(npc,`Voy a tomar la guagua para llegar a ${trip.to}.`,2.1);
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

  board(npc){
    const trip=npc.transitTrip;
    if(!trip||trip.phase!=='walking')return;
    const vehicle=typeof TR!=='undefined'&&TR.find(v=>v.k===trip.vehicleKey);
    if(!vehicle){this.cancel(npc,'La guagua no está en servicio; seguiré a pie.');return}
    if((npc.L.m||0)<trip.fare){this.cancel(npc,'No me alcanza para el pasaje; tendré que ir caminando.');return}
    npc.L.m-=trip.fare;
    const minutes=Math.hypot(trip.target.x-trip.source.x,trip.target.z-trip.source.z);
    trip.remaining=Math.max(7,Math.min(24,minutes/5));
    trip.phase='riding';npc.L.gl=null;npc.vis=0;npc.mv=0;
    vehicle.npcPassengers=Array.isArray(vehicle.npcPassengers)?vehicle.npcPassengers:[];
    if(!vehicle.npcPassengers.includes(npc.n))vehicle.npcPassengers.push(npc.n);
    if(typeof shout==='function')shout(vehicle,`${npc.n} aborda rumbo a ${trip.to}.`,2);
  },

  alight(npc){
    const trip=npc.transitTrip;if(!trip)return;
    const x=trip.target.x,z=trip.target.z;
    const goal=trip.goal;
    const vehicle=typeof TR!=='undefined'&&TR.find(v=>v.k===trip.vehicleKey);
    if(vehicle&&Array.isArray(vehicle.npcPassengers))vehicle.npcPassengers=vehicle.npcPassengers.filter(name=>name!==npc.n);
    this.setPosition(npc,x,z);
    npc.transitTrip=null;npc.vis=1;npc.mv=0;
    npc.L.gl=goal;
    if(typeof shout==='function')shout(npc,`Llegué a ${trip.to}; sigo hacia mi destino.`,2.1);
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
        if(Math.hypot(x-trip.source.x,z-trip.source.z)<=1.4)this.board(npc);
        return;
      }
      if(trip&&trip.phase==='riding'){
        trip.remaining-=dt;
        if(trip.remaining<=0)this.alight(npc);
        return;
      }
      if(this._elapsed<1||npc.transportAssignment||npc.publicServiceAssignment||npc.sleepTask
        ||!npc.L||!npc.L.gl||this.hasPersonalVehicle(npc))return;
      const destination=this.destinationFor(npc);
      if(destination)this.begin(npc,destination);
    });
    if(this._elapsed>=1)this._elapsed=0;
  },

  isRiding(npc){return !!(npc&&npc.transitTrip&&npc.transitTrip.phase==='riding')}
};
