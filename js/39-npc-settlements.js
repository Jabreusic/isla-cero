// ISLA CERO — 39: HOGARES, EMPLEOS Y ACCESO A INTERIORES DE NPCs
const NPC_SETTLEMENT_HOME_RULES={
  barrio:{ids:['torres_sur','pension_palma','cuarto']},
  ciudad:{name:/Residencial Mirador/i},
  puerto:{name:/LOT_06.*Vivienda obrera/i},
  playa:{id:'hotel'},
  lomas_oeste:{name:/Residencial Lomas del Oeste #1/i},
  valle_verde:{name:/Residencial Valle Verde #1/i},
  centro_norte:{name:/Residencial Parque Logístico Norte #1/i},
  bahia_norte:{name:/Residencial Bahía Esmeralda #1/i},
  ensanche_sur:{name:/Residencial Ensanche Sur #1/i},
  parque_ind_sur:{name:/Residencial Complejo Industrial Sur #1/i}
};

const NPC_SETTLEMENT_UNITS=[101,102,103];
const NPC_SETTLEMENT_VISITOR_RE=/turista|hu[eé]sped|visitante|bañista/i;
const NPC_SETTLEMENT_INMATE_RE=/preso|detenid|prision|cautiv/i;
const NPC_SETTLEMENT_JOB_RE=/comerc|negocio|dueñ|vended|ambulante|informal|calle|period|abogad|gestor|sindical|capit[aá]n|recepci|mozo|estudiant|ingenier|salud|m[eé]dic|enferm|alcalde|contratista|agricult|pescador|gu[ií]a|forest|polic|amet|guardia|despachador|bombero|barista|mec[aá]nic|panader|artesan|salvavidas|reciclador|obrer|operari|albañil|industrial|profes|chofer|camionero|estibador|coquero|bartender|cajero|gerente|instructor|farmac[eé]utic|periodista|repartidor/i;
const NPC_SETTLEMENT_JOB_BUILDINGS=[
  {re:/profes|estudiant|docen|educaci[oó]n|acad[eé]mic/i,ids:['academia','academia_cero','centro_ensanche']},
  {re:/enferm|m[eé]dic|salud|farmac[eé]utic|veterin/i,ids:['clinica','clinica_lomas','botica','dispensario','farmacia_playa']},
  {re:/polic|guardia|amet|bombero/i,ids:['comisaria','peaje_norte','gas_norte']},
  {re:/agricult|campes|ganader|bi[oó]log|forest|reciclador/i,ids:['finca_valle','coop_valle','mercado_valle','reciclaje_sur']},
  {re:/sindical|estibador|camionero|despachador|log[ií]st|capit[aá]n|pescador/i,ids:['puerto','cerologistica','terminal_norte','parador_norte','chiringuito_bahia']},
  {re:/mec[aá]nic|taller|ingenier|operari|obrer|albañil|industrial|t[eé]cnic/i,ids:['taller','taller_sur','fabrica_sur','cerotech','galeria']},
  {re:/abogad|alcalde|contratista|corporativ|administr|gerente|ejecutiv|sindical/i,ids:['consorcio','ayuntamiento','banco','torres_sur']},
  {re:/hotel|mozo|barista|bartender|chef|cocin|meser|turismo|salvavidas|instructor/i,ids:['hotel','resort_bahia','cafe_lomas','comedor_sur','oasis']}
];

const NPC_SETTLEMENTS={
  _synced:false,

  liveNpcs(){
    const all=[];
    if(typeof NP!=='undefined'&&Array.isArray(NP))all.push(...NP);
    if(typeof AM!=='undefined'&&Array.isArray(AM))all.push(...AM);
    return all.filter(n=>{
      if(!n||!n.n)return false;
      if(S.bizEco?.deceased?.[n.n]){n.vis=0;n.dead=1;return false}
      return true;
    });
  },

  districtOf(npc){
    const district=npc.expDistrict||npc.district||(typeof distAt==='function'?distAt(npc.x||0,npc.z||0):'barrio');
    return NPC_SETTLEMENT_HOME_RULES[district]?district:'barrio';
  },

  buildingById(id){
    if(typeof B==='undefined'||!Array.isArray(B))return null;
    return B.find(b=>b&&b.int&&b.int.id===id)||null;
  },

  buildingByName(pattern){
    if(typeof B==='undefined'||!Array.isArray(B))return null;
    return B.find(b=>b&&pattern.test(b.n||''))||null;
  },

  floorForBuilding(building){
    if(!building)return'';
    const id=building.int&&building.int.id;
    if(building.int&&building.int.homeFloorId&&typeof FLOORS!=='undefined'&&FLOORS[building.int.homeFloorId]){
      return building.int.homeFloorId;
    }
    if(building.homeFloorId&&typeof FLOORS!=='undefined'&&FLOORS[building.homeFloorId]){
      return building.homeFloorId;
    }
    const known={
      cuarto:'cuarto_p2',
      pension_palma:'pension_palma_p2',
      torres_sur:'torres_sur',
      casa_lomas:'lomas_home',
      condo_ensanche:'ensanche_apto',
      hotel:'hotel_p2'
    };
    if(id&&known[id]&&typeof FLOORS!=='undefined'&&FLOORS[known[id]])return known[id];
    if(building.n==='Casa de Doña Carmen'&&typeof FLOORS!=='undefined'&&FLOORS.casa_carmen)return'casa_carmen';
    return'';
  },

  addResidentialFloor(id,name){
    if(typeof FLOORS==='undefined'||FLOORS[id])return;
    FLOORS[id]={
      id,n:`🏠 ${name} · Apartamentos`,w:20,d:16,h:3.3,wc:'#fef3c7',sp:[0,6.4],win:'#bfdbfe',
      zones:[
        {x:-10,z:-8,w:6.6,d:7, c:'#d6a77a',lb:'Apto 101'},
        {x:-3.4,z:-8,w:6.6,d:7,c:'#cbd5e1',lb:'Apto 102'},
        {x:3.2,z:-8,w:6.8,d:7,c:'#bae6fd',lb:'Apto 103'},
        {x:-10,z:3,w:4,d:5, c:'#cffafe',lb:'Baño compartido'},
        {x:-10,z:-1,w:20,d:4, c:'#e7e5e4',lb:'Pasillo y áreas comunes'},
        {x:-6,z:3,w:16,d:5, c:'#e7e5e4',lb:'Hall de entrada'}
      ],
      walls:[
        [-3.5,-8,-3.25,-1.0,2.5,'#c4b5a5'],
        [3.1,-8,3.35,-1.0,2.5,'#c4b5a5'],
        [-10,-1.25,-7.4,-1.0,2.5,'#c4b5a5'],
        [-6.0,-1.25,-3.25,-1.0,2.5,'#c4b5a5'],
        [-3.25,-1.25,-0.8,-1.0,2.5,'#c4b5a5'],
        [0.6,-1.25,3.35,-1.0,2.5,'#c4b5a5'],
        [3.35,-1.25,5.9,-1.0,2.5,'#c4b5a5'],
        [7.3,-1.25,10,-1.0,2.5,'#c4b5a5'],
        [-10,2.85,-6,3.1,2.5,'#c4b5a5'],
        [-6.15,3.1,-5.9,4.2,2.5,'#c4b5a5'],
        [-6.15,5.6,-5.9,8,2.5,'#c4b5a5']
      ],
      st:[
        {k:'bed',n:'Cama y descanso Apto 101',x:-7,z:-5,w:2.1,d:1.4,h:.65,c:'#2563eb',sol:1},
        {k:'bed',n:'Cama y descanso Apto 102',x:0,z:-5,w:2.1,d:1.4,h:.65,c:'#0f766e',sol:1},
        {k:'bed',n:'Cama y descanso Apto 103',x:7,z:-5,w:2.1,d:1.4,h:.65,c:'#0284c7',sol:1},
        {k:'table',n:'Comedor comunitario',x:0,z:2,w:2.3,d:1.1,h:.75,c:'#92400e',sol:1},
        {k:'door',down:1,n:'🚪 Puerta · Salir de la residencia',x:0,z:7.65,w:1.4,d:.5,h:2.1,c:'#7f5539',sol:0,
          o:()=>[['🚪 Salir al exterior',()=>{exitFloor();return''}]]}
      ],
      npcs:[]
    };
  },

  installResidentialAccess(building,floorId,label,stableId){
    if(!building||!floorId||typeof FLOORS==='undefined'||!FLOORS[floorId])return false;
    if(!building.int)building.int={id:stableId,fl:'wood',wc:'#fef3c7',dw:1.8,st:[]};
    if(building._collisionRect&&typeof reorientBuildingEntry==='function'){
      const index=CO.indexOf(building._collisionRect);
      if(index>=0)CO.splice(index,1);
      delete building._collisionRect;
      reorientBuildingEntry(building,building.int.entrySide||'north');
    }
    if(!building.int.id)building.int.id=stableId;
    if(typeof applyCentralFacade==='function')applyCentralFacade(building.int);
    if(!Array.isArray(building.int.st))building.int.st=[];
    building.int.homeFloorId=floorId;
    const hasDoor=building.int.st.some(s=>s&&s.homeFloorId===floorId);
    if(!hasDoor){
      const side=building.int.entrySide||'north';
      const dx=side==='east'?1:side==='west'?-1:0,dz=side==='north'?1:side==='south'?-1:0;
      // Puerta interior pegada a la pared opuesta a la entrada (nunca en medio de la puerta principal)
      building.int.st.push({
        k:'door',n:`🚪 Puerta · ${label}`,i:`Acceso al interior residencial de ${label}.`,
        x:+(building.x-dx*(building.w/2-.36)).toFixed(2),z:+(building.z-dz*(building.d/2-.36)).toFixed(2),
        w:dx?.45:1.35,d:dx?1.35:.45,h:2.1,c:'#7f5539',sol:0,homeFloorId:floorId,
        o:()=>[[`🚪 Entrar a ${label}`,()=>{enterFloor(floorId);return''}]]
      });
    }
    if(typeof WSD!=='undefined'&&WSD.registerEntity){
      const entityId=building.wsdId||`npc_residence_${stableId}`;
      WSD.registerEntity(building,{
        id:entityId,category:'residencial',district:this.districtOf({x:building.x,z:building.z}),
        owner:building.int.ownerNpc||''
      });
      building.wsdId=entityId;
      if(WSD.INT&&WSD.INT.registerInterior){
        WSD.INT.registerInterior({
          id:`npc_${floorId}`,buildingId:entityId,name:FLOORS[floorId].n,category:'residencial',
          w:FLOORS[floorId].w,d:FLOORS[floorId].d,h:FLOORS[floorId].h,originX:0,originZ:0
        });
      }
    }
    return true;
  },

  ensureResidences(){
    if(typeof B==='undefined'||!Array.isArray(B)||typeof FLOORS==='undefined')return;
    for(const b of B)if(b.int?.apartments&&b.expDistrict)
      NPC_SETTLEMENT_HOME_RULES[b.expDistrict]={id:b.int.id};
    const rules=Object.entries(NPC_SETTLEMENT_HOME_RULES);
    rules.forEach(([district,rule])=>{
      const candidates=Array.isArray(rule.ids)
        ?rule.ids.map(id=>this.buildingById(id)).filter(Boolean)
        :[rule.id?this.buildingById(rule.id):this.buildingByName(rule.name)].filter(Boolean);
      candidates.forEach(building=>{
        let floorId=this.floorForBuilding(building);
        if(!floorId){
          const key=(building.int&&building.int.id)||`npc_home_${district}`;
          floorId=`npc_home_${district}`;
          this.addResidentialFloor(floorId,building.n||district);
          this.installResidentialAccess(building,floorId,building.n||district,key);
        }
        if(floorId&&FLOORS[floorId]){
          building.int=building.int||{id:`npc_home_${district}`,st:[]};
          building.int.homeFloorId=floorId;
        }
      });
    });

    const carmen=this.buildingByName(/^Casa de Doña Carmen$/i);
    if(carmen&&FLOORS.casa_carmen){
      carmen.homeFloorId='casa_carmen';
      carmen.homeAccess='confianza';
    }

    if(typeof B!=='undefined'){
      const lomas=this.buildingById('casa_lomas');
      if(lomas&&FLOORS.lomas_home)this.installResidentialAccess(lomas,'lomas_home',lomas.n,'casa_lomas');
      const condo=this.buildingById('condo_ensanche');
      if(condo&&FLOORS.ensanche_apto)this.installResidentialAccess(condo,'ensanche_apto',condo.n,'condo_ensanche');
    }
  },

  familyGroups(){
    const names=this.liveNpcs().map(n=>n.n);
    const parent={};
    names.forEach(n=>{parent[n]=n});
    const find=n=>{
      if(!parent[n])parent[n]=n;
      if(parent[n]!==n)parent[n]=find(parent[n]);
      return parent[n];
    };
    const join=(a,b)=>{
      if(!a||!b)return;
      const ra=find(a),rb=find(b);
      if(ra!==rb)parent[rb]=ra;
    };
    const relations=S.life&&S.life.rels||{};
    Object.values(relations).forEach(r=>{if(r&&r.tag==='familia')join(r.a,r.b)});
    (typeof LIFE_ECON_FAMILY_GROUPS!=='undefined'?LIFE_ECON_FAMILY_GROUPS:[]).forEach(g=>join(g[0],g[1]));
    const groups={};
    names.forEach(n=>{
      const root=find(n);
      (groups[root]||(groups[root]=[])).push(n);
    });
    return groups;
  },

  homeFor(npc,householdMembers){
    const names=householdMembers||[npc.n];
    const fullNames=names.join(' ');
    const anchorName=names.slice().sort()[0];
    const anchorNpc=this.liveNpcs().find(n=>n.n===anchorName)||npc;
    if(/Arq\. Sofía Méndez/.test(fullNames)){
      const building=this.buildingById('casa_lomas');
      if(building)return{building,floorId:'lomas_home',unit:'Residencia Colina Verde',access:'interior habilitado'};
    }
    if(/Admin\. Patricia/.test(fullNames)){
      const building=this.buildingById('condo_ensanche');
      if(building)return{building,floorId:'ensanche_apto',unit:'Condominio Brisas del Sur',access:'interior habilitado'};
    }
    if(/Vecina Carmen/.test(fullNames)){
      const carmen=this.buildingByName(/^Casa de Doña Carmen$/i);
      if(carmen)return{building:carmen,floorId:'casa_carmen',unit:'Vivienda familiar',access:'requiere confianza'};
    }
    if(/Inquilino Pablo/.test(fullNames)){
      const cuarto=this.buildingById('cuarto');
      if(cuarto)return{building:cuarto,floorId:'cuarto_p2',unit:'Cuarto alquilado',access:'interior habilitado'};
    }
    const district=this.districtOf(anchorNpc);
    let building;
    if(district==='barrio'&&/Panadero Don Luis/.test(fullNames))building=this.buildingById('torres_sur');
    else if(district==='barrio'&&/Elena, recepción/.test(fullNames))building=this.buildingById('torres_sur');
    else if(district==='barrio'&&/Doña Rosa|Doña Milagros/.test(fullNames))building=this.buildingById('torres_sur');
    else{
      const rule=NPC_SETTLEMENT_HOME_RULES[district];
      if(rule&&Array.isArray(rule.ids)){
        const options=rule.ids.map(id=>this.buildingById(id)).filter(Boolean);
        if(options.length){
          const pickIdx=lifeHash(`npc-home-bld:${anchorName||npc.n}`)%options.length;
          building=options[pickIdx];
        }
      }else if(rule){
        building=rule.id?this.buildingById(rule.id):this.buildingByName(rule.name);
      }
    }
    if(!building){
      const fallback=this.buildingById('torres_sur')||this.buildingById('cuarto')||this.buildingById('hotel');
      building=fallback;
    }
    const floorId=this.floorForBuilding(building)||(building&&building.int&&building.int.homeFloorId)||'';
    const stable=anchorName||npc.n;
    const unitIndex=lifeHash(`npc-home-unit:${stable}`)%NPC_SETTLEMENT_UNITS.length;
    const unit=building&&building.int&&building.int.id==='torres_sur'
      ?`Apartamento ${NPC_SETTLEMENT_UNITS[unitIndex]}`
      :`Unidad ${NPC_SETTLEMENT_UNITS[unitIndex]}`;
    return{building,floorId,unit,access:'interior habilitado'};
  },

  isVisitorOrDependent(npc,profile){
    const text=`${npc.n} ${(profile&&profile.job)||''}`;
    return npc.t==='dog'||npc.t==='kid'||/estudiant/i.test(text)||NPC_SETTLEMENT_VISITOR_RE.test(text)||NPC_SETTLEMENT_INMATE_RE.test(text);
  },

  businessForOwner(name){
    if(typeof BIZ_ECO==='undefined')return null;
    const businesses=Object.values(BIZ_ECO.ensure().businesses||{});
    return businesses.find(b=>b.owner===name)||null;
  },

  ownerBuilding(name){
    if(typeof B==='undefined')return null;
    return B.find(b=>b&&b.int&&b.int.ownerNpc===name)||null;
  },

  sellerBuilding(name){
    if(typeof B==='undefined')return null;
    return B.find(b=>b&&b.int&&(b.int.st||[]).some(s=>s&&s.seller===name))||null;
  },

  workplaceFor(npc,profile,business,ownedBuilding,seller){
    if(npc.publicServiceAssignment){
      const assignment=npc.publicServiceAssignment;
      return{
        building:this.buildingById(assignment.workplaceId),
        businessId:'',
        organizationId:assignment.org,
        role:assignment.role,
        name:assignment.org==='aseo_urbano'?'Aseo Urbano':'CEROENERGÍA'
      };
    }
    if(npc.transportAssignment){
      const assignment=npc.transportAssignment;
      return{
        building:this.buildingById(assignment.workplaceId),
        businessId:'',
        organizationId:assignment.employerId||'',
        role:assignment.role,
        name:assignment.employer
      };
    }
    if(business){
      const b=this.buildingById(business.bId);
      return{building:b||ownedBuilding||seller,businessId:business.id,role:'propietario',name:business.name};
    }
    if(ownedBuilding)return{building:ownedBuilding,businessId:'',role:'propietario',name:ownedBuilding.n};
    if(seller)return{building:seller,businessId:'',role:npc.clerk?'empleado':'autoempleo',name:seller.n};
    if(npc.bldId){
      const b=this.buildingById(npc.bldId);
      if(b)return{building:b,businessId:'',role:npc.clerk?'empleado':'profesional',name:b.n};
    }
    const job=`${npc.n} ${(profile&&profile.job)||''}`;
    const rule=NPC_SETTLEMENT_JOB_BUILDINGS.find(r=>r.re.test(job));
    if(rule){
      for(const id of rule.ids){
        const b=this.buildingById(id);
        if(b)return{building:b,businessId:'',role:npc.clerk?'empleado':'profesional',name:b.n};
      }
    }
    if(npc.clerk&&typeof B!=='undefined'){
      const local=B.filter(b=>b&&b.int&&b.int.id&&!/residencial|casa|cuarto|hotel/i.test(`${b.n} ${b.int.id}`));
      local.sort((a,b)=>Math.hypot((a.x||0)-(npc.x||0),(a.z||0)-(npc.z||0))-Math.hypot((b.x||0)-(npc.x||0),(b.z||0)-(npc.z||0)));
      if(local[0])return{building:local[0],businessId:'',role:'empleado',name:local[0].n};
    }
    if(NPC_SETTLEMENT_JOB_RE.test(job)){
      return{building:null,businessId:'',role:'actividad independiente',name:`Actividad independiente · ${this.districtOf(npc)}`};
    }
    return null;
  },

  assignNpc(npc,profile,groups){
    if(!npc||!npc.n)return null;
    const isHuman=npc.t!=='dog';
    const prof=profile||(isHuman&&typeof LIFE!=='undefined'?LIFE.profile(npc.n):null);
    const family=(groups&&Object.values(groups).find(g=>g.includes(npc.n)))||[npc.n];
    let companion=null;
    if(!isHuman){
      companion=this.liveNpcs().filter(n=>n&&n.n&&n.t!=='dog'&&this.districtOf(n)===this.districtOf(npc))
        .sort((a,b)=>Math.hypot((a.x||0)-(npc.x||0),(a.z||0)-(npc.z||0))-Math.hypot((b.x||0)-(npc.x||0),(b.z||0)-(npc.z||0)))[0]||null;
    }
    let home;
    if(companion&&companion.settlement&&companion.settlement.home){
      const companionHome=companion.settlement.home;
      const homeBuilding=this.buildingById(companionHome.buildingId)
        ||(typeof B!=='undefined'&&B.find(b=>b&&b.n===companionHome.name));
      home={building:homeBuilding,floorId:companionHome.floorId,unit:companionHome.unit,access:companionHome.access};
    }else{
      home=this.homeFor(npc,family);
    }
    const business=isHuman?this.businessForOwner(npc.n):null;
    const owner=isHuman?this.ownerBuilding(npc.n):null;
    const seller=isHuman?this.sellerBuilding(npc.n):null;
    const excluded=this.isVisitorOrDependent(npc,prof);
    const workplace=!excluded?this.workplaceFor(npc,prof,business,owner,seller):null;
    const building=home&&home.building;
    const floorId=home&&home.floorId;
    if(!building||!floorId||typeof FLOORS==='undefined'||!FLOORS[floorId]){
      throw new Error(`NPC_SETTLEMENTS: no hay vivienda interior habilitada para ${npc.n}.`);
    }
    const anchorName=family.slice().sort()[0]||npc.n;
    const householdAnchor=this.liveNpcs().find(n=>n.n===anchorName)||npc;
    const householdId=companion?companion.householdId:`hogar_${lifeHash(`npc-household:${anchorName}`).toString(36)}`;
    const homeDistrict=companion&&companion.settlement
      ?companion.settlement.home?.district||this.districtOf(householdAnchor)
      :this.districtOf(householdAnchor);
    const homeId=building.int&&building.int.id||building.homeFloorId||floorId;
    const settlement={
      householdId,
      home:{buildingId:homeId,name:building.n,unit:home.unit,floorId,access:home.access,district:homeDistrict},
      occupation:excluded?'no aplica':((prof&&prof.job)||'Ocupación no registrada'),
      work:workplace?{
        buildingId:workplace.building&&workplace.building.int&&workplace.building.int.id||'',
        name:workplace.name||workplace.building&&workplace.building.n||'',
        businessId:workplace.businessId||'',
        organizationId:workplace.organizationId||'',
        role:workplace.role
      }:null,
      workStatus:excluded?'no aplica':workplace?'asignado':'sin empleo'
    };
    if(prof&&prof.economy&&prof.economy.housingStatus==='sin hogar')settlement.home=null;
    npc.homeId=settlement.home?homeId:'';
    npc.homeInteriorId=settlement.home?floorId:'';
    npc.householdId=settlement.householdId;
    npc.workplaceId=settlement.work?settlement.work.buildingId:'';
    npc.businessId=settlement.work?settlement.work.businessId:'';
    npc.settlement=settlement;
    if(prof)prof.settlement=settlement;
    return settlement;
  },

  get(name){
    const npc=this.liveNpcs().find(n=>n.n===name);
    if(!npc)return null;
    const profile=npc.t==='dog'?null:(typeof LIFE!=='undefined'?LIFE.profile(name):null);
    return npc.settlement||this.assignNpc(npc,profile);
  },

  sync(){
    this.ensureResidences();
    const groups=this.familyGroups();
    const unique=new Map();
    this.liveNpcs().forEach(n=>{if(!unique.has(n.n))unique.set(n.n,n)});
    let assigned=0,working=0;
    const ordered=Array.from(unique.values()).sort((a,b)=>(a.t==='dog'?1:0)-(b.t==='dog'?1:0));
    ordered.forEach(npc=>{
      const prof=npc.t==='dog'?null:(typeof LIFE!=='undefined'?LIFE.profile(npc.n):null);
      const result=this.assignNpc(npc,prof,groups);
      assigned++;
      if(result.workStatus==='asignado')working++;
    });
    if(typeof save==='function')save();
    this._synced=true;
    return{assigned,working,homes:Object.keys(NPC_SETTLEMENT_HOME_RULES).length};
  },

  validate(){
    const missingHome=[],missingInterior=[],unassignedWorkers=[];
    this.liveNpcs().forEach(npc=>{
      const result=this.get(npc.n);
      if(!result||!result.home||!result.home.buildingId)missingHome.push(npc.n);
      if(!result||!result.home||!FLOORS[result.home.floorId])missingInterior.push(npc.n);
      if(result&&result.workStatus==='asignado'&&!result.work)unassignedWorkers.push(npc.n);
    });
    return{total:this.liveNpcs().length,missingHome,missingInterior,unassignedWorkers};
  }
};

if(typeof LIFE!=='undefined'&&!LIFE._npcSettlementsWrapped){
  const lifeProfile=LIFE.profile;
  LIFE.profile=function(name){
    const profile=lifeProfile.call(this,name);
    const npc=NPC_SETTLEMENTS.liveNpcs().find(n=>n.n===name);
    if(npc){
      if(npc.publicServiceAssignment)profile.job=npc.publicServiceAssignment.job;
      NPC_SETTLEMENTS.assignNpc(npc,profile,NPC_SETTLEMENTS.familyGroups());
    }
    return profile;
  };
  LIFE._npcSettlementsWrapped=true;
}

NPC_SETTLEMENTS.sync();
if(typeof WSD!=='undefined'&&typeof WSD.alignLegacyEntrances==='function')WSD.alignLegacyEntrances();
