// ISLA CERO — 40: CONDUCTORES, TRANSPORTE PÚBLICO Y FLOTAS DE REPARTO
const NPC_TRANSPORT_ASSIGNMENTS=[
  {npc:'Tía Nena',union:'fenatracero',vehicleType:'guagua',vehicleId:'npc_v_bus1',job:'Chofer de guagua',role:'Chofer de guagua · FENATRACERO',employer:'FENATRACERO',employerId:'fenatracero',workplaceId:'terminal_norte',dailyIncome:70},
  {npc:'Don Pancho',union:'ruta_sur',vehicleType:'guagua',job:'Chofer de guagua',role:'Chofer de guagua · Ruta Sur',employer:'Sindicato Ruta Sur',employerId:'ruta_sur',workplaceId:'terminal_norte',dailyIncome:70},
  {npc:'Doña Ñeña',union:'puerto_union',vehicleType:'guagua',job:'Chofer de guagua',role:'Chofer de guagua · Unión del Puerto',employer:'Unión Choferes del Puerto',employerId:'puerto_union',workplaceId:'puerto',dailyIncome:70},
  {npc:'Nando',union:'ruta_sur',vehicleType:'concho',vehicleId:'npc_v_taxi1',job:'Chofer de concho',role:'Chofer de concho · Ruta Sur',employer:'Sindicato Ruta Sur',employerId:'ruta_sur',workplaceId:'terminal_norte',dailyIncome:58},
  {npc:'Compay Luis',union:'fenatracero',vehicleType:'concho',job:'Chofer de concho',role:'Chofer de concho · FENATRACERO',employer:'FENATRACERO',employerId:'fenatracero',workplaceId:'terminal_norte',dailyIncome:58},
  {npc:'Vecina Marisol',union:'puerto_union',vehicleType:'concho',job:'Chofer de concho',role:'Chofer de concho · Unión del Puerto',employer:'Unión Choferes del Puerto',employerId:'puerto_union',workplaceId:'puerto',dailyIncome:58},
  {npc:'Camionero Papo',vehicleId:'npc_v_papo',job:'Camionero de reparto',role:'Camionero · distribución CeroLogística',employer:'CeroLogística',employerId:'cerologistica',workplaceId:'cerologistica',dailyIncome:86},
  {npc:'Camionero Héctor',vehicleId:'npc_v_frio',job:'Camionero de distribución',role:'Camionero · distribución refrigerada',employer:'Distribuidora Caribe Alimentos',employerId:'dist_alimentos',workplaceId:'puerto',dailyIncome:86},
  {npc:'Sargento Ortiz',vehicleId:'npc_v_patrulla',job:'Sargento de Policía Metropolitana',role:'Conductor de patrulla',employer:'Policía Metropolitana',employerId:'policia_metropolitana',workplaceId:'comisaria',dailyIncome:173}
];

const NPC_TRANSPORT_PERSONAL_UNITS=[
  {id:'npc_v_chino',driverNpc:'Chino, mecánico',owner:'Chino, mecánico'},
  {id:'npc_v_vargas',driverNpc:'Lic. Vargas',owner:'Lic. Vargas'},
  {id:'npc_v_camila',driverNpc:'Camila, hotel',owner:'Camila, hotel'}
];

const NPC_TRANSPORT={
  _synced:false,

  liveNpc(name){
    return typeof NPC_SETTLEMENTS==='undefined'
      ?null
      :NPC_SETTLEMENTS.liveNpcs().find(n=>n.n===name&&n.t!=='dog'&&n.t!=='kid'&&n.L)||null;
  },

  assignWork(assignment){
    const npc=this.liveNpc(assignment.npc);
    if(!npc)throw new Error(`NPC_TRANSPORT: falta un NPC vivo existente para el puesto de conductor: ${assignment.npc}. No se generaron NPCs.`);
    const profile=LIFE.profile(npc.n);
    npc.transportAssignment=assignment;
    if(profile.job==='Residente de Isla Cero'||!profile.job)profile.job=assignment.job;
    if(assignment.dailyIncome&&npc.L){
      npc.L.inc=Math.max(npc.L.inc||0,assignment.dailyIncome/1440);
    }
    NPC_SETTLEMENTS.assignNpc(npc,profile);
    return npc;
  },

  linkUnit(assignment){
    const unit=S.vehWorld.units[assignment.vehicleId];
    if(!unit)throw new Error(`NPC_TRANSPORT: falta la unidad ${assignment.vehicleId} para ${assignment.npc}.`);
    unit.driverNpc=assignment.npc;
    unit.purpose=assignment.vehicleId==='npc_v_patrulla'?'public_service':assignment.vehicleId==='npc_v_taxi1'||assignment.vehicleId==='npc_v_bus1'?'public_transport':'distribution';
    unit.routeId=assignment.union||unit.routeId||'';
    unit.workplaceId=assignment.workplaceId;
    unit.company=assignment.employer;
    unit.companyId=assignment.employerId||'';
    unit.owner=assignment.employer;
  },

  syncUnits(){
    NPC_TRANSPORT_PERSONAL_UNITS.forEach(assignment=>{
      const unit=S.vehWorld.units[assignment.id];
      if(!unit)throw new Error(`NPC_TRANSPORT: falta el vehículo personal ${assignment.id}.`);
      unit.driverNpc=assignment.driverNpc;
      unit.owner=assignment.owner;
      unit.purpose='personal';
    });
    const abandoned=S.vehWorld.units.npc_v_abandonado;
    if(abandoned){
      abandoned.purpose='abandoned';
      abandoned.driverNpc='';
    }
    Object.values(S.vehWorld.units).forEach(unit=>{
      if(unit.owner==='Concesionario Isla Cero'){
        unit.purpose='dealer_stock';
        unit.driverNpc='';
        return;
      }
      if(!unit.purpose){
        const spec=VEH_CATALOG[unit.model]||{};
        unit.purpose=unit.legalStatus==='abandonado'?'abandoned':unit.owner==='Jugador'?'personal':unit.owner==='NPC'?'ambient_traffic':spec.cat==='particular'?'personal':spec.cat==='comercial'?'distribution':spec.cat==='publico'?'public_transport':'public_service';
      }
      if(unit.owner==='Jugador')unit.purpose='personal';
    });
  },

  syncTraffic(){
    if(typeof TR==='undefined'||!Array.isArray(TR))return;
    TR.forEach(vehicle=>{
      if(vehicle.guagua||vehicle.concho){
        vehicle.purpose='public_transport';
        vehicle.company=(CARIB.UNIONS[vehicle.union]||{}).n||'Transporte público';
        vehicle.companyId=vehicle.union||'';
      }else if(vehicle.supplier){
        vehicle.purpose='distribution';
        vehicle.company=vehicle.k===340?'CeroLogística':'Distribuidora Caribe';
        vehicle.companyId=vehicle.k===340?'cerologistica':'dist_alimentos';
      }else if(vehicle.garbage){
        vehicle.purpose='public_service';
        vehicle.company='Aseo Urbano';
        vehicle.companyId='aseo_urbano';
      }else if(vehicle.reg&&vehicle.t==='bus'){
        vehicle.purpose='public_transport';
        vehicle.company='Transporte regional';
        vehicle.companyId='transporte_regional';
      }else if(vehicle.reg&&vehicle.t==='truck'||vehicle.t==='truck'){
        vehicle.purpose='distribution';
        vehicle.company='Carga regional';
        vehicle.companyId='distribucion_regional';
      }else{
        vehicle.purpose='ambient_traffic';
        vehicle.company='';
        vehicle.companyId='';
      }
      vehicle.trafficRole=vehicle.purpose==='ambient_traffic'?'ambient':'resident';
      if(vehicle.purpose!=='ambient_traffic')vehicle.persistent=true;
    });

    NPC_TRANSPORT_ASSIGNMENTS.filter(a=>a.union).forEach(assignment=>{
      const vehicle=TR.find(v=>v.union===assignment.union&&!!v[assignment.vehicleType]);
      if(!vehicle)throw new Error(`NPC_TRANSPORT: no se encontró vehículo ${assignment.vehicleType} para la ruta ${assignment.union}.`);
      vehicle.driverNpc=assignment.npc;
      vehicle.driverWork=assignment.role;
      vehicle.routeId=assignment.union;
      vehicle.company=assignment.employer;
      vehicle.persistent=true;
      vehicle.trafficRole='resident';
      if(assignment.vehicleId)vehicle.vehicleId=assignment.vehicleId;
    });

    TR.filter(v=>v.supplier).forEach(vehicle=>{
      const unitId=vehicle.k===340?'npc_v_papo':'npc_v_frio';
      const assignment=NPC_TRANSPORT_ASSIGNMENTS.find(a=>a.vehicleId===unitId);
      if(assignment){
        vehicle.driverNpc=assignment.npc;
        vehicle.company=assignment.employer;
        vehicle.companyId=assignment.employerId;
        vehicle.vehicleId=assignment.vehicleId;
        vehicle.persistent=true;
        vehicle.trafficRole='resident';
      }
    });

    // Vincular patrulla persistente si existe en tráfico
    const patrolUnit=S.vehWorld&&S.vehWorld.units&&S.vehWorld.units.npc_v_patrulla;
    const patrolTraffic=TR.find(v=>v.cop&&!v.vehicleId);
    if(patrolUnit&&patrolTraffic){
      patrolTraffic.vehicleId=patrolUnit.id;
      patrolTraffic.driverNpc=patrolUnit.driverNpc||'Sargento Ortiz';
      patrolTraffic.purpose='public_service';
      patrolTraffic.persistent=true;
      patrolTraffic.trafficRole='resident';
    }

    // Asegurar representación física persistente en TR para vehículos personales de NPCs
    const personalUnits=Object.values(S.vehWorld&&S.vehWorld.units||{})
      .filter(u=>u&&u.purpose==='personal'&&u.owner!=='Jugador'&&u.driverNpc);
    personalUnits.forEach((unit,idx)=>{
      let vehicle=TR.find(v=>v.vehicleId===unit.id);
      if(!vehicle){
        const ux=Number.isFinite(unit.pos&&unit.pos.x)?unit.pos.x:0;
        const uz=Number.isFinite(unit.pos&&unit.pos.z)?unit.pos.z:0;
        const isMoto=unit.model==='moto';
        const isTruck=unit.model==='pickup'||unit.model==='camion_carga';
        const t=isMoto?'moto':'car';
        vehicle={
          ax:'x',dir:1,t,c:unit.color||'#3a86ff',
          laneC:Math.abs(uz)<20?0:-76,off:uz,pos:ux,x:ux,z:uz,
          mn:-136,mx:102,v:0,sp:unit.model==='deportivo'?9.2:7.2,
          len:isMoto?2.1:isTruck?4.4:3.8,wd:isMoto?.65:1.75,
          hold:0,wait:0,st:'parked',parkEnd:Infinity,
          k:800+idx,n:unit.n,plate:unit.plate,
          vehicleId:unit.id,driverNpc:unit.driverNpc,owner:unit.owner,
          purpose:'personal',persistent:true,trafficRole:'resident',
          driverStyle:unit.driverStyle||'prudente'
        };
        TR.push(vehicle);
      }else{
        vehicle.driverNpc=unit.driverNpc;
        vehicle.owner=unit.owner;
        vehicle.purpose='personal';
        vehicle.persistent=true;
        vehicle.trafficRole='resident';
        vehicle.driverStyle=unit.driverStyle||vehicle.driverStyle||'prudente';
      }
    });
  },

  createCoworkerRelations(){
    if(typeof LIFE==='undefined'||typeof LIFE.getRel!=='function')return;
    const groups={};
    NPC_TRANSPORT_ASSIGNMENTS.forEach(a=>{
      if(!a.employerId)return;
      (groups[a.employerId]||(groups[a.employerId]=[])).push(a.npc);
    });
    Object.values(groups).forEach(names=>{
      if(names.length<2)return;
      const relation=LIFE.getRel(names[0],names[1]);
      if(relation.tag==='desconocido')relation.tag='compañero';
      relation.aToB.know=Math.max(relation.aToB.know,45);
      relation.bToA.know=Math.max(relation.bToA.know,45);
      relation.aToB.trust=Math.max(relation.aToB.trust,30);
      relation.bToA.trust=Math.max(relation.bToA.trust,30);
    });
  },

  sync(){
    if(this._synced)return this.validate();
    VEH_WORLD.ensure();
    const countBefore=NPC_SETTLEMENTS.liveNpcs().length;
    NPC_TRANSPORT_ASSIGNMENTS.forEach(assignment=>{
      this.assignWork(assignment);
      if(assignment.vehicleId)this.linkUnit(assignment);
    });
    this.syncUnits();
    this.syncTraffic();
    this.createCoworkerRelations();
    if(LIFE_ECON_GROUP_CACHE!==null)LIFE_ECON_GROUP_CACHE=null;
    const result=this.validate();
    if(result.missingDrivers.length||result.unlinkedTransit.length||result.missingTransitRoutes.length||result.wrongAssignments.length||result.unclassifiedTraffic||result.generatedNpcs!==0){
      throw new Error(`NPC_TRANSPORT: validación fallida: ${JSON.stringify(result)}.`);
    }
    if(NPC_SETTLEMENTS.liveNpcs().length!==countBefore){
      throw new Error('NPC_TRANSPORT: la asignación modificó el número de NPCs; no debe crear ni eliminar habitantes.');
    }
    this._synced=true;
    if(typeof save==='function')save();
    return result;
  },

  vehicleFor(name){
    const unit=Object.values(S.vehWorld&&S.vehWorld.units||{}).find(v=>v.driverNpc===name);
    if(unit){
      const union=typeof CARIB!=='undefined'&&CARIB.UNIONS[unit.routeId];
      return{name:unit.n,company:unit.company||unit.owner,route:union?union.route:unit.routeId||''};
    }
    const traffic=typeof TR!=='undefined'&&TR.find(v=>v.driverNpc===name);
    const union=traffic&&typeof CARIB!=='undefined'&&CARIB.UNIONS[traffic.routeId];
    return traffic?{
      name:traffic.n,
      company:traffic.company||'',
      route:union?union.route:traffic.routeId||''
    }:null;
  },

  validate(){
    const names=new Set(NPC_SETTLEMENTS.liveNpcs().filter(n=>n.L).map(n=>n.n));
    const units=Object.values(S.vehWorld&&S.vehWorld.units||{});
    const required=units.filter(u=>['personal','distribution','public_transport','public_service'].includes(u.purpose)&&u.owner!=='Jugador');
    const missingDrivers=required.filter(u=>!u.driverNpc||!names.has(u.driverNpc)).map(u=>u.id);
    const transit=typeof TR!=='undefined'?TR.filter(v=>v.guagua||v.concho):[];
    const unlinkedTransit=transit.filter(v=>!v.driverNpc||!names.has(v.driverNpc)).map(v=>v.n);
    const traffic=typeof TR!=='undefined'?TR:[];
    const missingTransitRoutes=NPC_TRANSPORT_ASSIGNMENTS.filter(a=>a.union&&!traffic.some(v=>v.union===a.union&&!!v[a.vehicleType])).map(a=>`${a.union}:${a.vehicleType}`);
    const wrongAssignments=NPC_TRANSPORT_ASSIGNMENTS.filter(a=>{
      if(a.vehicleId&&(!S.vehWorld.units[a.vehicleId]||S.vehWorld.units[a.vehicleId].driverNpc!==a.npc))return true;
      if(a.union){
        const vehicle=traffic.find(v=>v.union===a.union&&!!v[a.vehicleType]);
        return !vehicle||vehicle.driverNpc!==a.npc;
      }
      return false;
    }).map(a=>`${a.npc}:${a.vehicleId||a.union}`);
    return{
      units:units.length,
      namedDrivers:required.length-missingDrivers.length,
      transitVehicles:transit.length,
      missingDrivers,
      unlinkedTransit,
      missingTransitRoutes,
      wrongAssignments,
      unclassifiedTraffic:traffic.filter(v=>!v.purpose).length,
      generatedNpcs:0
    };
  }
};

NPC_TRANSPORT.sync();
