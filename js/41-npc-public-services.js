// ISLA CERO — 41: CUADRILLAS DE ASEO, ELECTRICIDAD Y ROTACIÓN DE TURNOS
const NPC_SERVICE_GARBAGE_CREWS=[
  {driver:'Camionero Wilber',collector:'Obrero Samuel'},
  {driver:'Chofer de Grúa Lalo',collector:'Don Chucho, reciclador'},
  {driver:'Camionero Chino Sur',collector:'Mecánico Brayan'}
];

const NPC_SERVICE_ELECTRICIANS=[
  {npc:'Ing. Valdés',skill:5,role:'tecnico_de_campo'},
  {npc:'Guardia Planta CERO',skill:4,role:'operador_de_campo'},
  {npc:'Ingeniero Industrial',skill:3,role:'tecnico_en_formacion'}
];

const NPC_SERVICES={
  _inited:false,
  _electricTask:null,

  ensure(){
    const ig=INFO_GOV.ensure();
    if(!ig.serviceRoster)ig.serviceRoster={day:0,repairSeq:0};
    return ig.serviceRoster;
  },

  actor(name){
    const npc=NPC_SETTLEMENTS.liveNpcs().find(n=>n.n===name&&n.t!=='dog'&&n.t!=='kid');
    if(!npc)return null;
    if(!npc.L){
      const point=typeof pp==='function'?pp(npc):[npc.x||0,npc.z||0];
      const x=point[0]!==undefined?point[0]:npc.x||0,z=point[1]!==undefined?point[1]:npc.z||0;
      npc.hx=x;
      npc.hz=z;
      npc.L={
        h:76,e:74,m:45,d:0,hp:100,thirst:78,y:72,social:66,fun:66,
        communication:70,comfort:70,ill:'',inj:'',illnessRest:0,injuryRest:0,
        nx:0,errCd:45,gl:null,inc:npc.clerk?0.12:0.03
      };
    }
    return npc;
  },

  workplace(ids){
    for(const id of ids){
      const building=NPC_SETTLEMENTS.buildingById(id);
      if(building)return building.int&&building.int.id||id;
    }
    throw new Error(`NPC_SERVICES: no existe lugar de trabajo entre ${ids.join(', ')}.`);
  },

  allStaff(){
    const staff=[];
    NPC_SERVICE_GARBAGE_CREWS.forEach((crew,index)=>{
      staff.push({name:crew.driver,org:'aseo_urbano',role:'chofer',job:'Chofer de Aseo Urbano · Turno rotativo',skill:'cond',level:[4,3,3][index],minLevel:3,income:62});
      staff.push({name:crew.collector,org:'aseo_urbano',role:'recolector',job:'Recolector de residuos · Turno rotativo',skill:'manual',level:[3,3,2][index],minLevel:2,income:54});
    });
    NPC_SERVICE_ELECTRICIANS.forEach(person=>{
      staff.push({name:person.npc,org:'ceroenergia',role:person.role,job:'Técnico de cuadrilla eléctrica · Turno rotativo',skill:'elec',level:person.skill,minLevel:3,income:78});
    });
    return staff;
  },

  applyStaffAssignment(person,active,workplaceId){
    const npc=this.actor(person.name);
    if(!npc)throw new Error(`NPC_SERVICES: falta el NPC vivo existente ${person.name}; no se crearán NPCs.`);
    const assignment={
      org:person.org,role:person.role,job:person.job,workplaceId,
      skill:person.skill,skillLevel:person.level,activeToday:!!active
    };
    if(!npc.serviceOriginalIncome)npc.serviceOriginalIncome=npc.L.inc||0;
    npc.publicServiceAssignment=assignment;
    npc.serviceSkillLevels=npc.serviceSkillLevels||{};
    npc.serviceSkillLevels[person.skill]=Math.max(npc.serviceSkillLevels[person.skill]||0,person.level);
    npc.L.inc=Math.max(npc.serviceOriginalIncome,person.income*(active?1:.35)/1440);
    const profile=LIFE.profile(npc.n);
    profile.job=person.job;
    NPC_SETTLEMENTS.assignNpc(npc,profile);
    const existing=INFO_GOV.ensure().npcRoles[npc.n];
    if(!existing||existing.org!==person.org||existing.role!==person.role){
      INFO_GOV.grantRole(npc.n,person.org,person.role,{workplaceId,skill:person.skill,activeToday:!!active});
    }else{
      existing.activeToday=!!active;
      existing.workplaceId=workplaceId;
    }
    return npc;
  },

  rosterForDay(day){
    const index=Math.max(0,(day||1)-1)%NPC_SERVICE_GARBAGE_CREWS.length;
    return{
      garbage:[
        NPC_SERVICE_GARBAGE_CREWS[index],
        NPC_SERVICE_GARBAGE_CREWS[(index+1)%NPC_SERVICE_GARBAGE_CREWS.length]
      ],
      electrical:[
        NPC_SERVICE_ELECTRICIANS[index],
        NPC_SERVICE_ELECTRICIANS[(index+1)%NPC_SERVICE_ELECTRICIANS.length]
      ]
    };
  },

  syncRoster(){
    const trucks=(typeof TR!=='undefined'?TR:[]).filter(v=>v.garbage).sort((a,b)=>a.k-b.k);
    const roster=this.ensure(),day=S.d||1;
    if(trucks.length!==2){
      this._inited=false;
      return null;
    }
    const populationBefore=NPC_SETTLEMENTS.liveNpcs().length;
    const rotation=this.rosterForDay(day);
    const active=new Set();
    rotation.garbage.forEach(crew=>{active.add(crew.driver);active.add(crew.collector)});
    rotation.electrical.forEach(person=>active.add(person.npc));
    const workplaces={
      aseo_urbano:this.workplace(['reciclaje_sur','ayuntamiento']),
      ceroenergia:this.workplace(['planta','fabrica_sur'])
    };
    this.allStaff().forEach(person=>{
      this.applyStaffAssignment(person,active.has(person.name),workplaces[person.org]);
    });

    trucks.forEach((truck,index)=>{
      const crew=rotation.garbage[index];
      if(truck.garbageState)throw new Error('NPC_SERVICES: no se puede rotar la cuadrilla durante una recolección.');
      const oldCollector=truck.collectorNpc&&this.actor(truck.collectorNpc);
      if(oldCollector&&oldCollector.n!==crew.collector)this.releaseCollector(oldCollector,truck);
      truck.driverNpc=crew.driver;
      truck.collectorNpc=crew.collector;
      truck.driverWork='Chofer de Aseo Urbano';
      truck.collectorWork='Recolector de Aseo Urbano';
      truck.vehicleId=`garbage_${truck.k}`;
      truck.company='Aseo Urbano';
      truck.companyId='aseo_urbano';
      truck.purpose='public_service';
      truck.ridingCollector=crew.collector;
      const collector=this.actor(crew.collector);
      this.setRideState(collector,truck);
    });
    roster.day=day;
    roster.garbage=rotation.garbage.map(c=>({driver:c.driver,collector:c.collector}));
    roster.electrical=rotation.electrical.map(p=>p.npc);
    if(NPC_SETTLEMENTS.liveNpcs().length!==populationBefore)throw new Error('NPC_SERVICES: la rotación modificó el número de NPCs.');
    const validation=this.validate();
    if(validation.missingStaff.length||validation.invalidTrucks.length||validation.duplicateNames.length||validation.ineligibleStaff.length){
      throw new Error(`NPC_SERVICES: validación fallida: ${JSON.stringify(validation)}.`);
    }
    this._inited=true;
    if(typeof save==='function')save();
    return roster;
  },

  setPosition(npc,x,z){
    if(npc.px!==undefined){npc.px=x;npc.pz=z}
    else{npc.x=x;npc.z=z}
  },

  ridePosition(vehicle){
    const side=vehicle.garbageState?.side||1;
    const box=typeof vehicleFootprint==='function'?vehicleFootprint(vehicle):null;
    const x=vehicle.x,z=vehicle.z;
    if(vehicle.ax==='z')return{x:box?(side>0?box.x1:box.x0)+side*.58:x+side*2,z};
    return{x,z:box?(side>0?box.z1:box.z0)+side*.58:z+side*2};
  },

  setRideState(npc,vehicle){
    if(!npc||!npc.L)return;
    const point=this.ridePosition(vehicle);
    npc.publicServiceTask=null;
    npc.vis=0;
    npc.L.gl={x:point.x,z:point.z,act:'service_garbage_ride',tx:{truckKey:vehicle.k}};
    this.setPosition(npc,point.x,point.z);
  },

  releaseCollector(npc,vehicle){
    if(!npc||!npc.L)return;
    npc.publicServiceTask=null;
    npc.L.gl=null;
    npc.vis=0;
    const depot=NPC_SETTLEMENTS.buildingById('reciclaje_sur');
    if(depot)this.setPosition(npc,depot.x,depot.z);
    if(vehicle.ridingCollector===npc.n)vehicle.ridingCollector='';
  },

  startGarbageCollection(vehicle,bin){
    if(!this._inited||!vehicle||!bin||vehicle.garbageState)return false;
    if(vehicle.retryBinId===bin.id&&vehicle.retryBinTime>0)return false;
    const collector=this.actor(vehicle.collectorNpc);
    if(!collector||collector.sleepTask||collector.transitTrip?.phase==='riding')return false;
    const state={phase:'walking',binId:bin.id,collectorNpc:collector.n,timer:0};
    state.side=Math.sign(vehicle.ax==='z'?bin.x-vehicle.x:bin.z-vehicle.z)||1;
    vehicle.garbageState=state;
    vehicle.ridingCollector='';
    const door=this.ridePosition(vehicle);
    this.setPosition(collector,door.x,door.z);
    vehicle.hold=1;
    vehicle.v=0;
    collector.publicServiceTask={type:'garbage',truckKey:vehicle.k};
    collector.vis=1;
    goal(collector,bin.x,bin.z,'service_garbage_collect',{truckKey:vehicle.k,binId:bin.id});
    shout(vehicle,`♻️ ${collector.n}: bajo a recoger el zafacón.`,2.8);
    return true;
  },

  vehicleForTask(task){
    return(typeof TR!=='undefined'?TR:[]).find(v=>v.k===task.truckKey&&v.garbage)||null;
  },

  handleNpcArrival(npc,goalState){
    if(!goalState||!goalState.tx)return false;
    const act=goalState.act,task=goalState.tx;
    if(act==='service_garbage_ride'||act==='service_garbage_load'||act==='service_garbage_board')return true;
    if(act==='service_garbage_collect'){
      const vehicle=this.vehicleForTask(task),state=vehicle&&vehicle.garbageState;
      if(!state||state.collectorNpc!==npc.n||state.phase!=='walking')return true;
      const data=CARIB.ensure().trash;
      const bin=data.bins.find(item=>item.id===state.binId);
      if(bin&&bin.fill>=1){
        bin.fill=0;
        data.collectedTotal++;
      }
      state.phase='loading';
      state.timer=1.6;
      anm(npc,'sweep',1.6);
      shout(npc,'Zafacón vacío. Lo subo al camión.',2.5);
      goal(npc,bin?bin.x:pp(npc)[0],bin?bin.z:pp(npc)[1],'service_garbage_load',task);
      if(typeof save==='function')save();
      return true;
    }
    if(act==='service_garbage_return'){
      const vehicle=this.vehicleForTask(task),state=vehicle&&vehicle.garbageState;
      if(!state||state.collectorNpc!==npc.n||state.phase!=='returning')return true;
      state.phase='boarding';
      state.timer=.8;
      const point=this.ridePosition(vehicle);
      goal(npc,point.x,point.z,'service_garbage_board',task);
      shout(npc,'Ya terminé. Regreso a la cabina.',2.4);
      return true;
    }
    if(act==='service_electric_arrive'||act==='service_electric_work'){
      const current=this._electricTask;
      if(!current||current.id!==task.taskId||!current.members.includes(npc.n))return true;
      if(act==='service_electric_arrive'){
        current.arrived.add(npc.n);
        if(current.arrived.size===current.members.length){
          current.phase='repairing';
          current.timer=3.2;
          current.members.forEach(name=>{
            const member=this.actor(name);
            if(member)goal(member,current.x,current.z,'service_electric_work',{taskId:current.id});
          });
          shout(npc,'La cuadrilla está en sitio. Vamos a restablecer el servicio.',3);
        }
      }
      return true;
    }
    if(act==='service_blackout_arrive'){
      const event=typeof BLK_EV!=='undefined'?BLK_EV:null;
      if(!event||!event.serviceCrew||event.id!==task.eventId)return true;
      if(!event.workersArrived)event.workersArrived=new Set();
      event.workersArrived.add(npc.n);
      if(event.workersArrived.size===event.peds.length){
        event.st='fix';
        event.t=tm+20;
        const crew=event.peds;
        if(crew[0])anm(crew[0],'wrench',20);
        if(crew[1])anm(crew[1],'hammer',20);
        if(crew[0])shout(crew[0],'Cuadrilla acreditada: reparando el transformador.',3.2);
      }
      return true;
    }
    if(act==='service_blackout_return'){
      if(npc.L){
        npc.L.gl=null;
        npc.publicServiceTask=null;
        npc.vis=0;
      }
      return true;
    }
    return false;
  },

  sweepStreetNear(x,z,workerName,radius=8.5){
    if(typeof ANIMALIA==='undefined'||typeof ANIMALIA.sweepStreetPoopsNear!=='function')return 0;
    return ANIMALIA.sweepStreetPoopsNear(x,z,radius,workerName||'Aseo Urbano');
  },

  tickGarbage(dt){
    const trucks=typeof TR!=='undefined'?TR.filter(v=>v.garbage):[];
    trucks.forEach(vehicle=>{
      // Las cuadrillas de Aseo Urbano barren heces y suciedad callejera a su paso
      if(Number.isFinite(vehicle.x)&&Number.isFinite(vehicle.z)){
        const cleaned=this.sweepStreetNear(vehicle.x,vehicle.z,vehicle.ridingCollector||vehicle.driverNpc||'Aseo Urbano',8.5);
        if(cleaned>0)vehicle.say='🧹 Aseo Urbano limpió la acera.';
      }
      if(vehicle.retryBinTime>0)vehicle.retryBinTime-=dt;
      const state=vehicle.garbageState;
      if(state){
        vehicle.hold=1;
        vehicle.v=0;
        const actor=this.actor(state.collectorNpc);
        state.elapsed=(state.elapsed||0)+dt;
        if(!actor||state.elapsed>32){
          // Unreachable stop or interrupted shift. Never credit an uncollected bin.
          vehicle.retryBinId=state.binId;
          vehicle.retryBinTime=20;
          vehicle.garbageState=null;
          vehicle.hold=0;
          vehicle.ridingCollector=actor?actor.n:'';
          if(actor)this.setRideState(actor,vehicle);
          return;
        }
        actor.vis=1;
        const ap=typeof pp==='function'?pp(actor):[actor.x||0,actor.z||0];
        if(this.sweepStreetNear(ap[0],ap[1],actor.n,6.5)>0&&typeof shout==='function'){
          shout(actor,'🧹 Calle limpia, seguimos la ruta.',2.4);
        }
        if(state.phase==='loading'){
          state.timer-=dt;
          if(state.timer<=0){
            const bin=CARIB.ensure().trash.bins.find(item=>item.id===state.binId);
            const point=this.ridePosition(vehicle);
            state.phase='returning';
            goal(actor,point.x,point.z,'service_garbage_return',{truckKey:vehicle.k,binId:state.binId});
            if(!bin)shout(actor,'El zafacón ya no está; regreso al camión.',2);
          }
        }else if(state.phase==='boarding'){
          state.timer-=dt;
          if(state.timer<=0){
            vehicle.ridingCollector=actor.n;
            vehicle.garbageState=null;
            this.setRideState(actor,vehicle);
            vehicle.hold=0;
            vehicle.v=0;
            vehicle.say='♻️ Cuadrilla a bordo. Seguimos la ruta.';
          }
        }
        return;
      }
      if(vehicle.ridingCollector){
        const actor=this.actor(vehicle.ridingCollector);
        if(actor)this.setRideState(actor,vehicle);
      }
    });
  },

  findElectricalFault(){
    if(typeof INFRA==='undefined')return null;
    const power=INFRA.ensure().power;
    if(power.thermo.fault)return{kind:'thermo',district:'puerto',label:'Central Termoeléctrica'};
    const sub=Object.values(power.substations).find(item=>item.status==='averia');
    return sub?{kind:'substation',district:sub.district,label:`Subestación ${sub.district}`}:null;
  },

  districtPoint(district){
    const points={
      barrio:[0,0],ciudad:[0,-76],puerto:[64,0],playa:[64,-76],
      lomas_oeste:[-90,0],valle_verde:[-72,-80],centro_norte:[0,-145],
      bahia_norte:[64,-150],ensanche_sur:[0,80],parque_ind_sur:[64,80]
    };
    const point=points[district]||points.barrio;
    return{x:point[0],z:point[1]};
  },

  startElectricalRepair(fault){
    if(this._electricTask||typeof BLK_EV!=='undefined'&&BLK_EV)return false;
    const roster=this.ensure();
    const skillLevels=new Map(NPC_SERVICE_ELECTRICIANS.map(person=>[person.npc,person.skill]));
    const names=(roster.electrical||[]).slice(0,2).sort((a,b)=>(skillLevels.get(b)||0)-(skillLevels.get(a)||0));
    if(names.length!==2)return false;
    const members=names.map(name=>this.actor(name));
    if(members.some(npc=>!npc))throw new Error('NPC_SERVICES: cuadrilla eléctrica sin personal vivo asignado.');
    const point=this.districtPoint(fault.district);
    const id=`repair_${roster.repairSeq++}_${S.d||1}`;
    this._electricTask={id,fault,members:names,arrived:new Set(),phase:'travelling',timer:0,x:point.x,z:point.z};
    members.forEach(npc=>{
      npc.publicServiceTask={type:'electric',taskId:id};
      npc.vis=1;
      goal(npc,point.x,point.z,'service_electric_arrive',{taskId:id});
    });
    const order=INFO_GOV.ensure().workOrders.find(item=>item.org==='ceroenergia'&&item.district===fault.district&&item.status!=='completada');
    if(order){order.assignedTo=names[0];order.status='asignada'}
    shout(members[0],`⚡ Cuadrilla CEROENERGÍA en ruta a ${fault.label}.`,3);
    return true;
  },

  repairElectricalFault(task){
    const inf=INFRA.ensure(),power=inf.power;
    if(task.fault.kind==='thermo'&&power.thermo.fault){
      power.thermo.fault=0;
      power.thermo.health=85;
    }else if(task.fault.kind==='substation'){
      const sub=power.substations[task.fault.district];
      if(sub&&sub.status==='averia'){
        sub.status='ok';
        sub.health=90;
        sub.suppliedKw=sub.demandKw;
        sub.outageReason='';
        sub.repairEta=0;
      }
    }
    if(BLK&&!BLK_EV)BLK=false;
    const order=INFO_GOV.ensure().workOrders.find(item=>item.org==='ceroenergia'&&item.district===task.fault.district&&item.status!=='completada');
    if(order){order.status='completada';order.completedDay=S.d||1;order.assignedTo=task.members[0]}
    task.members.forEach(name=>{
      const npc=this.actor(name);
      if(npc){
        npc.publicServiceTask=null;
        npc.L.gl=null;
        shout(npc,'Servicio eléctrico restablecido. Regresamos a la base.',2.8);
      }
    });
    news(`⚡ Cuadrilla de CEROENERGÍA reparó ${task.fault.label}.`);
    this._electricTask=null;
    if(typeof save==='function')save();
  },

  electricalFieldCrew(){
    const roster=this.ensure();
    return(roster.electrical||[]).slice(0,2).sort((a,b)=>{
      const skill=name=>(NPC_SERVICE_ELECTRICIANS.find(person=>person.npc===name)||{}).skill||0;
      return skill(b)-skill(a);
    }).map(name=>{
      const npc=this.actor(name);
      if(!npc)throw new Error(`NPC_SERVICES: falta técnico acreditado ${name}.`);
      return npc;
    });
  },

  finishBlackoutRepair(event){
    const fault=this.findElectricalFault();
    if(!fault)return;
    const power=INFRA.ensure().power;
    if(fault.kind==='thermo'&&power.thermo.fault){
      power.thermo.fault=0;
      power.thermo.health=85;
    }else if(fault.kind==='substation'){
      const sub=power.substations[fault.district];
      if(sub&&sub.status==='averia'){
        sub.status='ok';
        sub.health=90;
        sub.suppliedKw=sub.demandKw;
        sub.outageReason='';
        sub.repairEta=0;
      }
    }
    const lead=event.peds[0]&&event.peds[0].n;
    const order=INFO_GOV.ensure().workOrders.find(item=>item.org==='ceroenergia'&&item.district===fault.district&&item.status!=='completada');
    if(order){order.status='completada';order.completedDay=S.d||1;if(lead)order.assignedTo=lead}
    news(`⚡ Cuadrilla CEROENERGÍA reparó ${fault.label}.`);
    if(typeof save==='function')save();
  },

  returnElectricalCrew(event){
    const point=this.districtPoint('puerto');
    const members=event.serviceCrew?event.peds:[];
    members.forEach(npc=>{
      if(!npc||!npc.L)return;
      const assignment=npc.publicServiceAssignment;
      const workplace=assignment&&NPC_SETTLEMENTS.buildingById(assignment.workplaceId);
      const x=workplace?workplace.x:point.x,z=workplace?workplace.z:point.z;
      npc.publicServiceTask={type:'electric',eventId:event.id};
      npc.vis=1;
      goal(npc,x,z,'service_blackout_return',{eventId:event.id});
    });
  },

  tickElectrical(dt){
    if(this._electricTask){
      const task=this._electricTask;
      task.members.forEach(name=>{
        const npc=this.actor(name);
        if(npc)npc.vis=1;
      });
      if(task.phase==='repairing'){
        task.timer-=dt;
        if(task.timer<=0)this.repairElectricalFault(task);
      }
      return;
    }
    const fault=this.findElectricalFault();
    if(fault)this.startElectricalRepair(fault);
  },

  playerEligibility(){
    if(typeof EDU==='undefined')return{ok:false,reason:'El expediente educativo no está disponible.'};
    return EDU.checkJobAccess('elec',3,45,0);
  },

  applyPlayerElectricianRole(){
    const access=this.playerEligibility();
    if(!access.ok)return`Aún no calificas. ${access.reason} Estudia Electricidad y Redes en el Instituto Técnico Cero o acumula práctica HUELLA.`;
    const result=INFO_GOV.grantRole('Jugador','ceroenergia','tecnico_de_campo',{
      trade:'elec',workplaceId:this.workplace(['planta','fabrica_sur']),qualification:access.mode
    });
    if(!result.ok)return result.msg;
    const order=INFO_GOV.ensure().workOrders.find(item=>item.org==='ceroenergia'&&item.status!=='completada'&&item.assignedTo!=='Jugador');
    if(order){order.assignedTo='Jugador';order.status='asignada'}
    if(typeof save==='function')save();
    return`⚡ Acreditación CEROENERGÍA obtenida (${access.mode==='certified'?'certificación oficial':'experiencia HUELLA'}). Revisa las órdenes en la terminal autorizada.`;
  },

  publicStatus(){
    const roster=this.ensure();
    const garbageCount=(typeof TR!=='undefined'?TR:[]).filter(v=>v.garbage&&v.driverNpc&&v.collectorNpc).length;
    return{
      garbage:`${garbageCount}/2 camiones con conductor y recolector`,
      electrical:`${(roster.electrical||[]).length}/2 técnicos en turno · ${NPC_SERVICE_ELECTRICIANS.length} disponibles en rotación`
    };
  },

  tick(dt){
    if(!this._inited){
      this.syncRoster();
      if(!this._inited)return;
    }
    const roster=this.ensure();
    const trucks=typeof TR!=='undefined'?TR.filter(v=>v.garbage):[];
    if(roster.day!==(S.d||1)&&!this._electricTask&&!trucks.some(v=>v.garbageState))this.syncRoster();
    this.tickGarbage(dt);
    this.tickElectrical(dt);
    if(typeof BLK_EV!=='undefined'&&BLK_EV&&BLK_EV.serviceCrew){
      BLK_EV.peds.forEach(npc=>{if(npc&&npc.L&&npc.publicServiceTask)npc.vis=1});
    }
  },

  validate(){
    const names=new Set(NPC_SETTLEMENTS.liveNpcs().filter(n=>n.L).map(n=>n.n));
    const trucks=typeof TR!=='undefined'?TR.filter(v=>v.garbage):[];
    const missingStaff=this.allStaff().filter(person=>!names.has(person.name)).map(person=>person.name);
    const ineligibleStaff=this.allStaff().filter(person=>person.level<person.minLevel).map(person=>person.name);
    const invalidTrucks=trucks.filter(v=>!names.has(v.driverNpc)||!names.has(v.collectorNpc)).map(v=>v.k);
    const duplicateActive=trucks.map(v=>v.driverNpc).concat(trucks.map(v=>v.collectorNpc));
    const duplicateNames=duplicateActive.filter((name,index)=>duplicateActive.indexOf(name)!==index);
    return{population:NPC_SETTLEMENTS.liveNpcs().length,garbageTrucks:trucks.length,missingStaff,ineligibleStaff,invalidTrucks,duplicateNames,generatedNpcs:0};
  }
};

NPC_SERVICES.syncRoster();
