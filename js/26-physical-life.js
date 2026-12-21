// ISLA CERO — 26: SISTEMAS FÍSICOS DE PERSISTENCIA, CRAFTING, COCINA, NEVERAS, DELIVERY,
// TIENDA EN LÍNEA, ESTACIONAMIENTO INTELIGENTE Y CAJEROS ATM CON SEGURIDAD/TINTA (Fases 1–6)

const STORAGE_CAPS={
  cuarto_p2:{nevera:6,congelador:4,despensa:6,general:8},
  casa_barrio:{nevera:10,congelador:6,despensa:10,general:14},
  apto_ciudad:{nevera:14,congelador:10,despensa:14,general:20},
  lomas_home:{nevera:12,congelador:8,despensa:12,general:16},
  ensanche_apto:{nevera:10,congelador:6,despensa:10,general:14}
};

const PARKING_SPOTS=[
  // Plazas residenciales y automóviles
  {id:'pk_barrio_auto_1',type:'residencial',len:4.8,wd:2.3,x:22.0,z:16.2,ax:'x',allowed:['auto','moto']},
  {id:'pk_barrio_moto_1',type:'moto',len:2.4,wd:1.2,x:8.5,z:-4.2,ax:'x',allowed:['moto','bici','reparto']},
  {id:'pk_ciudad_auto_1',type:'auto',len:5.0,wd:2.3,x:-10.0,z:-58.2,ax:'x',allowed:['auto','moto']},
  {id:'pk_playa_auto_1',type:'auto',len:5.0,wd:2.3,x:56.0,z:-58.2,ax:'x',allowed:['auto','moto']},
  // Zonas de reparto y carga/descarga comercial
  {id:'pk_barrio_deliv_1',type:'reparto',len:5.5,wd:2.4,x:-12.5,z:-3.5,ax:'x',allowed:['reparto','auto','moto','comercial']},
  {id:'pk_barrio_home_deliv',type:'reparto',len:5.5,wd:2.4,x:27.5,z:16.5,ax:'x',allowed:['reparto','auto','moto']},
  {id:'pk_ciudad_deliv_1',type:'carga_descarga',len:7.0,wd:2.6,x:-24.5,z:-82.2,ax:'x',allowed:['reparto','comercial','camion']},
  {id:'pk_ciudad_com_1',type:'comercial',len:6.2,wd:2.5,x:-14.5,z:-58.0,ax:'x',allowed:['reparto','comercial','auto']},
  // Zonas de ambulancias y emergencias (sin bloquear calzada)
  {id:'pk_amb_clinica',type:'ambulancia',len:6.8,wd:2.6,x:31.0,z:-57.6,ax:'x',allowed:['ambulancia','servicios']},
  {id:'pk_amb_barrio',type:'ambulancia',len:6.8,wd:2.6,x:-22.0,z:16.4,ax:'x',allowed:['ambulancia','servicios']},
  {id:'pk_amb_puerto',type:'ambulancia',len:6.8,wd:2.6,x:84.0,z:18.5,ax:'x',allowed:['ambulancia','servicios']},
  {id:'pk_amb_playa',type:'ambulancia',len:6.8,wd:2.6,x:64.0,z:-82.5,ax:'x',allowed:['ambulancia','servicios']},
  // Plazas largas exclusivas para autobuses y camiones pesados / patio industrial
  {id:'pk_bus_central',type:'bus',len:12.5,wd:3.2,x:-5.0,z:-69.5,ax:'x',allowed:['bus']},
  {id:'pk_bus_barrio',type:'bus',len:12.5,wd:3.2,x:6.0,z:9.5,ax:'x',allowed:['bus']},
  {id:'pk_truck_puerto_1',type:'camion',len:13.5,wd:3.4,x:84.0,z:-6.0,ax:'x',allowed:['camion','carga_descarga']},
  {id:'pk_truck_puerto_2',type:'patio_industrial',len:14.5,wd:3.6,x:62.0,z:20.5,ax:'x',allowed:['camion','bus','servicios']},
  {id:'pk_truck_ciudad',type:'carga_descarga',len:11.5,wd:3.2,x:24.0,z:-96.0,ax:'x',allowed:['camion','comercial']}
];

const VEH_SPECS_PARK={
  bici:{len:1.8,wd:0.8,cat:'bici'},
  moto:{len:2.2,wd:1.0,cat:'moto'},
  reparto:{len:4.2,wd:1.9,cat:'reparto'},
  auto:{len:4.4,wd:1.9,cat:'auto'},
  ambulancia:{len:5.8,wd:2.2,cat:'ambulancia'},
  servicios:{len:5.6,wd:2.2,cat:'servicios'},
  bus:{len:11.0,wd:2.6,cat:'bus'},
  camion:{len:10.5,wd:2.7,cat:'camion'}
};

const ONLINE_CATALOG=[
  {id:'on_tv',itemId:'smart_tv',kind:'appliance',name:'Smart TV 4K 50" CeroVision',cat:'electrodomesticos',supplier:'Galería Comercial Norte',price:275,minDays:2,maxDays:3},
  {id:'on_fan',itemId:'abanico_pedestal',kind:'appliance',name:'Abanico de Pedestal Silencioso',cat:'electrodomesticos',supplier:'Ferretería del Muelle',price:68,minDays:1,maxDays:2},
  {id:'on_ac',itemId:'aire_acondicionado',kind:'appliance',name:'Aire Acondicionado Inverter 12k BTU',cat:'electrodomesticos',supplier:'Consorcio Electro',price:420,minDays:2,maxDays:4},
  {id:'on_micro',itemId:'microondas',kind:'appliance',name:'Horno Microondas Digital 1000W',cat:'electrodomesticos',supplier:'Galería Comercial Norte',price:95,minDays:1,maxDays:2},
  {id:'on_sofa',itemId:'sofa_sala',kind:'furniture',name:'Sofá Modular 3 Plazas',cat:'muebles',supplier:'Mueblería del Centro',price:210,minDays:2,maxDays:4},
  {id:'on_desk',itemId:'escritorio',kind:'furniture',name:'Escritorio Ergonómico Home Office',cat:'muebles',supplier:'Mueblería del Centro',price:125,minDays:2,maxDays:3},
  {id:'on_drill',itemId:'taladro',kind:'item',name:'Taladro Eléctrico Profesional',cat:'herramientas',supplier:'Ferretería del Muelle',price:58,minDays:1,maxDays:2},
  {id:'on_multi',itemId:'multimetro',kind:'item',name:'Multímetro Digital de Precisión',cat:'tecnologia',supplier:'Consorcio Electro',price:42,minDays:1,maxDays:2},
  {id:'on_pbank',itemId:'powerbank',kind:'item',name:'Powerbank 20,000mAh Carga Rápida',cat:'tecnologia',supplier:'Consorcio Electro',price:40,minDays:1,maxDays:2},
  {id:'on_laptop',itemId:'laptop',kind:'item',name:'💻 Portátil CeroBook (Trabajo Remoto / Cursos)',cat:'tecnologia',supplier:'Consorcio Electro',price:165,minDays:1,maxDays:2},
  {id:'on_pack_food',itemId:'arroz',kind:'grocery_pack',items:['arroz','platano','pollo','huevo'],name:'Canasta Familiar de Ingredientes (4 uds)',cat:'alimentos',supplier:'Distribuidora Sur',price:24,minDays:1,maxDays:2}
];

const ATM_DEFAULTS={
  atm_ciudad:{id:'atm_ciudad',name:'ATM Banco de Cero · Distrito Central',bank:'cero',district:'ciudad',x:21.2,z:-83.2,status:'operativo',cashReserve:1800,maxReserve:2400,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_barrio:{id:'atm_barrio',name:'ATM Cooperativa Sur · Barrio Sur',bank:'coop',district:'barrio',x:21.5,z:22.0,status:'operativo',cashReserve:950,maxReserve:1400,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_playa:{id:'atm_playa',name:'ATM Banco de Cero · Costa Dorada',bank:'cero',district:'playa',x:53.0,z:-86.5,status:'operativo',cashReserve:2100,maxReserve:2600,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_puerto:{id:'atm_puerto',name:'ATM Cooperativa · Puerto Industrial',bank:'coop',district:'puerto',x:55.5,z:22.0,status:'operativo',cashReserve:1100,maxReserve:1600,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_lomas:{id:'atm_lomas',name:'ATM Lomas Express · Lomas del Oeste',bank:'coop',district:'lomas_oeste',x:-67.0,z:-9.2,status:'operativo',cashReserve:1250,maxReserve:1800,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_valle:{id:'atm_valle',name:'ATM Cooperativa Campesina · Valle Verde',bank:'coop',district:'valle_verde',x:-67.2,z:-87.2,status:'operativo',cashReserve:900,maxReserve:1400,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_norte:{id:'atm_norte',name:'ATM Terminal Regional · Parque Norte',bank:'cero',district:'centro_norte',x:-6.6,z:-139.2,status:'operativo',cashReserve:2000,maxReserve:2600,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_bahia:{id:'atm_bahia',name:'ATM Eco-Resort · Bahía Esmeralda',bank:'cero',district:'bahia_norte',x:58.6,z:-139.2,status:'operativo',cashReserve:1900,maxReserve:2400,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_ensanche:{id:'atm_ensanche',name:'ATM Plaza Sur · Ensanche Sur',bank:'coop',district:'ensanche_sur',x:-7.4,z:72.8,status:'operativo',cashReserve:1100,maxReserve:1600,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_ind_sur:{id:'atm_ind_sur',name:'ATM CeroTex · Complejo Industrial Sur',bank:'cero',district:'parque_ind_sur',x:58.6,z:72.8,status:'operativo',cashReserve:1500,maxReserve:2000,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]}
};

const PHYS={
  ensure(){
    if(!S.phys||typeof S.phys!=='object')S.phys=defaultPhys();
    const ph=S.phys;
    if(!ph.storages)ph.storages=defaultPhys().storages;
    Object.keys(STORAGE_CAPS).forEach(fid=>{
      if(!ph.storages[fid])ph.storages[fid]={nevera:[],congelador:[],despensa:[],general:[]};
      ['nevera','congelador','despensa','general'].forEach(k=>{
        if(!Array.isArray(ph.storages[fid][k]))ph.storages[fid][k]=[];
      });
    });
    if(!Array.isArray(ph.foodOrders))ph.foodOrders=[];
    if(!Array.isArray(ph.onlineOrders))ph.onlineOrders=[];
    if(!Array.isArray(ph.deliveriesDone))ph.deliveriesDone=[];
    if(!ph.deliveryJob)ph.deliveryJob=defaultPhys().deliveryJob;
    if(!ph.npcCouriers)ph.npcCouriers={};
    if(!ph.atms)ph.atms={};
    for(const [id,def] of Object.entries(ATM_DEFAULTS)){
      if(!ph.atms[id])ph.atms[id]=JSON.parse(JSON.stringify(def));
      else if(!Array.isArray(ph.atms[id].history))ph.atms[id].history=[];
    }
    if(!ph.inkStain)ph.inkStain=defaultPhys().inkStain;
    if(!ph.txIds)ph.txIds={};
    if(!ph.parkingOcc)ph.parkingOcc={};
    if(!ph.nextSeq||ph.nextSeq<1)ph.nextSeq=1;
    if(!ph.inited){
      ph.inited=1;
      // Migrar S.fridge legado hacia nevera de la vivienda activa sin perder alimentos
      if(Array.isArray(S.fridge)&&S.fridge.length){
        const fid=S.home&&S.home.ownBarrio?'casa_barrio':S.home&&S.home.ownApto?'apto_ciudad':'cuarto_p2';
        S.fridge.forEach(itemId=>{
          if(!ph.storages[fid].nevera.some(x=>x.id===itemId)){
            ph.storages[fid].nevera.push({uid:`mig_${ph.nextSeq++}`,id:itemId,qty:1,boughtDay:S.d||1,shelfDays:this.baseShelfDays(itemId),state:'fresco',storageType:'nevera'});
          }
        });
      }
      // Inicializar repartidores NPC autónomos
      if(!Object.keys(ph.npcCouriers).length){
        ph.npcCouriers={
          'Repartidor Junior':{name:'Repartidor Junior',role:'restaurante',biz:'Colmado de Rosa',veh:'moto',busy:0,orderId:'',earnings:0,deliveries:0,rep:18},
          'Repartidora Carla':{name:'Repartidora Carla',role:'independiente',biz:'CeroEats',veh:'moto',busy:0,orderId:'',earnings:0,deliveries:0,rep:24},
          'Mensajero Félix':{name:'Mensajero Félix',role:'paquetes',biz:'CeroLogística',veh:'reparto',busy:0,orderId:'',earnings:0,deliveries:0,rep:30}
        };
      }
    }
    return ph;
  },

  // =========================================================================
  // FASE 1: PERSISTENCIA DE POSICIÓN, MIGRACIONES Y PAGOS BANCARIOS REMOTOS
  // =========================================================================
  capturePlayerPosition(){
    if(typeof pl==='undefined')return null;
    if(typeof VH!=='undefined'){
      S.vehPos=S.vehPos||{};
      VH.forEach(v=>{if(v&&v.t)S.vehPos[v.t]={x:+v.x.toFixed(2),z:+v.z.toFixed(2),ax:v.ax||'x',dir:v.dir||1}});
    }
    S.playerPos={
      x:+pl.x.toFixed(2),
      z:+pl.z.toFixed(2),
      fx:pl.fx||1,
      fm:pl.fm||'f',
      facingYaw:pl.facingYaw,
      spriteView:pl.spriteView,
      dist:typeof distAt==='function'?distAt(pl.x,pl.z):(typeof curDist==='string'?curDist:'barrio'),
      upFloorId:(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)?upFloor.id:'',
      retPos:(typeof retPos!=='undefined'&&retPos&&typeof retPos.x==='number')?{x:+retPos.x.toFixed(2),z:+retPos.z.toFixed(2)}:null,
      ridingType:(typeof riding!=='undefined'&&riding&&riding.t)?riding.t:'',
      day:S.d||1,
      min:Math.round(S.t||420)
    };
    return S.playerPos;
  },

  restorePlayerPosition(){
    if(!S.intro||!S.playerPos||typeof S.playerPos.x!=='number'||typeof pl==='undefined')return {restored:false,reason:'new_game'};
    const p=S.playerPos;
    pl.facingYaw=Number.isFinite(p.facingYaw)?p.facingYaw:undefined;
    pl.spriteView=p.spriteView;
    pl.bk=p.fm==='b';
    // Restaurar interior válido si estaba en una planta/vivienda
    if(p.upFloorId&&typeof FLOORS!=='undefined'&&FLOORS[p.upFloorId]){
      const fl=FLOORS[p.upFloorId];
      upFloor=fl;
      retPos=p.retPos&&typeof p.retPos.x==='number'?{x:p.retPos.x,z:p.retPos.z}:{x:0,z:4};
      pl.x=clamp(p.x,-fl.w/2+.6,fl.w/2-.6);
      pl.z=clamp(p.z,-fl.d/2+.6,fl.d/2-.6);
      if(typeof colFloor==='function')colFloor(pl,.38);
      if(typeof draw==='function'){draw.cx=pl.x;draw.cz=pl.z}
      pl.fx=p.fx||1;pl.fm=p.fm||'f';
      return {restored:true,inside:p.upFloorId,x:pl.x,z:pl.z};
    }
    // Restaurar exterior con validación de límites y colisiones
    upFloor=null;
    const lim=typeof WSIZE==='number'?WSIZE-2:120;
    let tx=clamp(p.x,-lim,lim),tz=clamp(p.z,-lim,lim);
    pl.x=tx;pl.z=tz;pl.fx=p.fx||1;pl.fm=p.fm||'f';
    if(typeof col==='function')col(pl,.5);
    // Si col() empujó demasiado o cayó dentro de un edificio cerrado, buscar posición segura cercana
    if(typeof bldAt==='function'){
      const b=bldAt(pl.x,pl.z,-.1);
      if(b&&typeof bldClosed==='function'&&bldClosed(b)){
        pl.x=b.x;pl.z=b.z+b.d/2+1.6;
        if(typeof col==='function')col(pl,.5);
      }
    }
    if(typeof distAt==='function')curDist=distAt(pl.x,pl.z);
    if(typeof draw==='function'){draw.cx=pl.x;draw.cz=pl.z}
    return {restored:true,inside:'',x:pl.x,z:pl.z,dist:curDist};
  },

  // Registro anti-duplicación de pagos bancarios (trabajo remoto, nóminas, entregas bancarias)
  payToBank(opts){
    const ph=this.ensure();
    const o=opts||{};
    const txId=o.txId||`tx_${S.d}_${Math.round(S.t)}_${ph.nextSeq++}`;
    if(ph.txIds[txId])return {ok:false,duplicate:true,msg:'Transacción ya procesada anteriormente.'};
    const amt=Math.max(0,Math.round(o.amount||0));
    if(amt<=0)return {ok:false,msg:'Monto inválido.'};
    const bk=o.bank||'cero';
    S.banks=S.banks||{cero:0,coop:0};
    const hasAccount=typeof bankAccounts!=='function'||bankAccounts()[bk];
    if(hasAccount)S.banks[bk]=(S.banks[bk]||0)+amt;
    else S.m+=amt;
    if(typeof syncBankTotal==='function')syncBankTotal();
    ph.txIds[txId]={day:S.d||1,amount:amt,bank:hasAccount?bk:'cash',employer:o.employer||'Empleador',concept:o.concept||'Pago bancario'};
    S.txLog=S.txLog||[];
    S.txLog.unshift({
      id:txId,d:S.d||1,dw:typeof dayN==='function'?dayN():'Día',
      bk,op:'nomina_remota',amt,fee:0,
      employer:o.employer||'Cliente Remoto',
      concept:o.concept||'Transferencia bancaria',
      method:hasAccount?'banco':'efectivo'
    });
    if(S.txLog.length>40)S.txLog.length=40;
    return {ok:true,txId,bank:hasAccount?bk:'cash',amount:amt,balance:S.banks[bk]};
  },

  // =========================================================================
  // FASE 1/7: ESTACIONAMIENTO INTELIGENTE POR DIMENSIONES Y CATEGORÍA
  // =========================================================================
  isSpotCompatible(spot,vehType){
    if(!spot)return false;
    const spec=VEH_SPECS_PARK[vehType]||VEH_SPECS_PARK.auto;
    if(!spot.allowed||!spot.allowed.includes(spec.cat))return false;
    if(spot.len<spec.len+0.4||spot.wd<spec.wd+0.2)return false;
    return true;
  },

  findBestParking(vehType,targetX,targetZ){
    const ph=this.ensure();
    const compatible=PARKING_SPOTS.filter(sp=>this.isSpotCompatible(sp,vehType));
    if(!compatible.length)return null;
    const free=compatible.filter(sp=>!ph.parkingOcc[sp.id]||ph.parkingOcc[sp.id].until<tm);
    const pool=free.length?free:compatible;
    pool.sort((a,b)=>Math.hypot(a.x-targetX,a.z-targetZ)-Math.hypot(b.x-targetX,b.z-targetZ));
    return pool[0];
  },

  claimParking(spotId,vehId,durationSec){
    const ph=this.ensure();
    const sp=PARKING_SPOTS.find(s=>s.id===spotId);
    if(!sp)return false;
    ph.parkingOcc[spotId]={vehId:vehId||'veh',until:tm+(durationSec||30)};
    return true;
  },

  // =========================================================================
  // FASE 2: ESTACIONES FÍSICAS DE CRAFTING, COCINA, NEVERAS Y TALLERES
  // =========================================================================
  recipeStationInfo(rec){
    if(!rec)return {station:'mesa_trabajo',label:'Mesa de Trabajo',where:'Ferretería del Muelle o Taller de Chino'};
    if(rec.cat==='cook')return {station:'cocina',label:'Cocina / Estufa funcional',where:'tu vivienda (Cuarto, Casa Propia o Apartamento VIP)'};
    if(rec.cat==='veh')return {station:'taller_mecanico',label:'Taller Mecánico equipado',where:'Taller de Chino (Barrio Sur)'};
    if(rec.id==='t_usb'||rec.id==='t_linterna')return {station:'mesa_electronica',label:'Mesa de Electrónica / Banco Técnico',where:'Taller de Chino o Ferretería del Muelle'};
    if(rec.cat==='weap')return {station:'banco_reparacion',label:'Banco de Trabajo / Herrería',where:'Taller de Chino o Ferretería del Muelle'};
    return {station:'mesa_trabajo',label:'Mesa de Trabajo',where:'Ferretería del Muelle, Taller de Chino o tu vivienda'};
  },

  stationSupports(stationType,reqStation){
    if(!stationType||stationType==='phone')return false;
    if(stationType===reqStation)return true;
    if(stationType==='taller_mecanico'&&['banco_reparacion','mesa_trabajo','mesa_electronica'].includes(reqStation))return true;
    if(stationType==='mesa_trabajo'&&['banco_reparacion','mesa_electronica'].includes(reqStation))return true;
    return false;
  },

  canModifyVehicle(vehType,modId,atWorkshop){
    const majorMods=['turbo','alarm','hoverCore','suspension','pintura','motor','transmision'];
    const minorMods=['parche','aceite','bidon'];
    if(!S[vehType])return {ok:false,msg:`No eres propietario de ${vehType==='car'?'un carro':'una moto'}.`};
    if(majorMods.includes(modId)&&!atWorkshop){
      return {ok:false,msg:`🔧 La modificación «${modId}» requiere un Taller Mecánico equipado (Taller de Chino). No puede hacerse en plena calle.`};
    }
    if(minorMods.includes(modId))return {ok:true,msg:'Mantenimiento menor permitido en el vehículo.'};
    return {ok:true,msg:'Modificación autorizada en taller.'};
  },

  // Conservación de alimentos y neveras
  baseShelfDays(itemId){
    const it=ITEMS[itemId];
    if(!it)return 3;
    if(it.perish===0)return 30;
    if(['pollo','pescado','salami'].includes(itemId))return 2;
    if(['platano','huevo','empanada','fritura','chimi','mangu','plato_criollo'].includes(itemId))return 3;
    return 5;
  },

  storageMult(storageType,hasPwr){
    if(storageType==='congelador')return hasPwr?4.0:0.7;
    if(storageType==='nevera')return hasPwr?2.5:0.6;
    if(storageType==='despensa')return 1.2;
    return 0.75;
  },

  ensureHomeStorage(fid){
    const ph=this.ensure();
    const id=fid||'cuarto_p2';
    if(!ph.storages[id])ph.storages[id]={nevera:[],congelador:[],despensa:[],general:[]};
    ['nevera','congelador','despensa','general'].forEach(k=>{
      if(!Array.isArray(ph.storages[id][k]))ph.storages[id][k]=[];
    });
    return ph.storages[id];
  },

  addFoodToStorage(fid,storageType,itemId,qty,freshIn){
    const ph=this.ensure();
    const homeSt=this.ensureHomeStorage(fid);
    if(!homeSt||!homeSt[storageType])return {ok:false,msg:'Almacenamiento no válido.'};
    const cap=(STORAGE_CAPS[fid]&&STORAGE_CAPS[fid][storageType])||8;
    const count=qty||1;
    const curTotal=homeSt[storageType].reduce((a,x)=>a+(x.qty||1),0);
    if(curTotal+count>cap)return {ok:false,msg:`${storageType} llena (${curTotal}/${cap}).`};
    const it=ITEMS[itemId];
    if(!it)return {ok:false,msg:'Producto desconocido.'};
    if((storageType==='nevera'||storageType==='congelador')&&!it.food&&!['platano','arroz','pollo','salami','huevo'].includes(itemId)){
      return {ok:false,msg:`${it.n} no es un alimento compatible con ${storageType}.`};
    }
    const baseShelf=this.baseShelfDays(itemId);
    const hasPwr=typeof homePower==='function'?homePower(fid):true;
    const effShelf=Math.max(1,baseShelf*this.storageMult(storageType,hasPwr));
    const curFresh=Number.isFinite(freshIn)
      ?clamp(freshIn,0,100)
      :(typeof getFoodUnitFresh==='function'&&Array.isArray(S.inv)&&S.inv.includes(itemId)
        ?clamp(getFoodUnitFresh(itemId),0,100)
        :(S.foodFresh&&typeof S.foodFresh[itemId]==='number'?clamp(S.foodFresh[itemId],0,100):100));
    const initAge=Math.round(effShelf*(1-curFresh/100)*100)/100;
    const initState=curFresh<=15?'vencido':curFresh<50?'maduro':'fresco';
    const entry={
      uid:`fd_${ph.nextSeq++}`,
      id:itemId,
      qty:count,
      boughtDay:S.d||1,
      shelfDays:baseShelf,
      ageDays:initAge,
      fresh:+curFresh.toFixed(2),
      state:initState,
      storageType
    };
    homeSt[storageType].push(entry);
    return {ok:true,entry,msg:`Guardado ${it.n} (x${count}, ${initState}) en ${storageType}.`};
  },

  withdrawFoodFromStorage(fid,storageType,uid){
    const homeSt=this.ensureHomeStorage(fid);
    const list=homeSt&&homeSt[storageType];
    if(!list)return {ok:false,msg:'Almacenamiento no encontrado.'};
    const idx=list.findIndex(x=>x.uid===uid);
    if(idx<0)return {ok:false,msg:'Artículo no encontrado.'};
    const entry=list[idx];
    const hasPwr=typeof homePower==='function'?homePower(fid):true;
    const effShelf=Math.max(1,(entry.shelfDays||this.baseShelfDays(entry.id))*this.storageMult(storageType,hasPwr));
    const withdrawnFresh=Number.isFinite(entry.fresh)
      ?clamp(entry.fresh,0,100)
      :(Number.isFinite(entry.ageDays)
        ?clamp(Math.round((1-entry.ageDays/effShelf)*10000)/100,0,100)
        :(entry.state==='vencido'?0:entry.state==='maduro'?45:100));
    const hadSame=Array.isArray(S.inv)&&S.inv.includes(entry.id);
    if(typeof addItem==='function'){
      const err=addItem(entry.id,{fresh:withdrawnFresh});
      if(err)return {ok:false,msg:err};
    }else{
      S.inv.push(entry.id);
      S.foodFresh=S.foodFresh||{};
      S.foodFresh[entry.id]=hadSame&&typeof S.foodFresh[entry.id]==='number'?Math.min(S.foodFresh[entry.id],withdrawnFresh):withdrawnFresh;
    }
    if((entry.qty||1)>1)entry.qty--;
    else list.splice(idx,1);
    return {ok:true,entry,fresh:withdrawnFresh,msg:`Retiraste ${(ITEMS[entry.id]||{n:entry.id}).n} (${entry.state}) a tu inventario.`};
  },

  eatFromStorage(fid,storageType,uid){
    const homeSt=this.ensureHomeStorage(fid);
    const list=homeSt&&homeSt[storageType];
    if(!list)return {ok:false,msg:'Almacenamiento no encontrado.'};
    const idx=list.findIndex(x=>x.uid===uid);
    if(idx<0)return {ok:false,msg:'Artículo no encontrado.'};
    const entry=list[idx],it=ITEMS[entry.id];
    if(!it||!it.food)return {ok:false,msg:'Ese producto no se come directamente; cocínalo primero.'};
    const prevFresh=S.foodFresh&&Object.prototype.hasOwnProperty.call(S.foodFresh,entry.id)?S.foodFresh[entry.id]:undefined;
    S.foodFresh=S.foodFresh||{};
    S.foodFresh[entry.id]=Number.isFinite(entry.fresh)?clamp(entry.fresh,0,100):(entry.state==='vencido'?0:entry.state==='maduro'?45:100);
    let msgOut=`Comiste ${it.n} (${entry.state}).`;
    if(typeof eatFood==='function'){
      msgOut=eatFood(entry.id,[entry.id]);
    }else{
      const gain=entry.state==='vencido'?Math.round((it.h||15)*.3):entry.state==='maduro'?Math.round((it.h||15)*.65):(it.h||15);
      S.h=Math.min(100,(S.h||0)+gain);
    }
    if(prevFresh===undefined)delete S.foodFresh[entry.id];
    else S.foodFresh[entry.id]=prevFresh;
    if((entry.qty||1)>1)entry.qty--;
    else list.splice(idx,1);
    return {ok:true,msg:msgOut};
  },

  decayStorageDaily(){
    const ph=this.ensure();
    const spoiledNames=[];
    for(const [fid,conts] of Object.entries(ph.storages)){
      const hasPwr=typeof homePower==='function'?homePower(fid):true;
      for(const [stType,list] of Object.entries(conts)){
        const mult=this.storageMult(stType,hasPwr);
        for(const item of list){
          const prevState=item.state;
          const effShelf=Math.max(1,(item.shelfDays||3)*mult);
          item.ageDays=(item.ageDays||0)+1;
          const ratio=item.ageDays/effShelf;
          item.fresh=Math.max(0,Math.round((1-ratio)*10000)/100);
          if(ratio>=1||item.fresh<=15)item.state='vencido';
          else if(ratio>=0.65||item.fresh<50)item.state='maduro';
          else item.state='fresco';
          if(prevState!=='vencido'&&item.state==='vencido'){
            spoiledNames.push((ITEMS[item.id]||{n:item.id}).n);
          }
        }
      }
    }
    if(spoiledNames.length){
      const sample=[...new Set(spoiledNames)].slice(0,3).join(', ');
      if(typeof toast==='function')toast(`🤢 Se dañó comida en tu almacenamiento: ${sample}.`);
      if(typeof msg==='function')msg('Hogar',`Se venció comida en tu nevera/despensa (${sample}). Revísala antes de comerla.`);
    }
  },

  buyIngredientFromShop(bizName,itemId,qty){
    const it=ITEMS[itemId];
    if(!it)return {ok:false,msg:'Ingrediente no existe.'};
    const count=qty||1;
    const unitPrice=typeof p==='function'?p(it.c):it.c;
    const total=unitPrice*count;
    if(S.m<total)return {ok:false,msg:`Necesitas $${total} para comprar ${it.n} (x${count}).`};
    // Si el negocio existe en BIZ_ECO, descontar del stock real del negocio
    if(typeof BIZ_ECO!=='undefined'&&S.bizEco&&S.bizEco.businesses){
      const biz=Object.values(S.bizEco.businesses).find(b=>b.name&&b.name.toLowerCase().includes((bizName||'rosa').toLowerCase()));
      if(biz&&biz.stock>0)biz.stock=Math.max(0,biz.stock-count);
    }
    S.m-=total;
    for(let i=0;i<count;i++){
      if(typeof addItem==='function'){const err=addItem(itemId);if(err){S.m+=unitPrice;return {ok:false,msg:err}}}
      else{S.inv.push(itemId);if(typeof pushFoodUnit==='function')pushFoodUnit(itemId,100)}
    }
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,msg:`🛒 Compraste ${it.n} (x${count}) en ${bizName||'Colmado'} por $${total}. Llévalo a tu nevera.`};
  },

  discardFromStorage(fid,storageType,uid){
    const ph=this.ensure();
    const list=ph.storages[fid]&&ph.storages[fid][storageType];
    if(!list)return {ok:false,msg:'Almacenamiento no encontrado.'};
    const idx=list.findIndex(x=>x.uid===uid);
    if(idx<0)return {ok:false,msg:'Artículo no encontrado.'};
    const entry=list[idx],it=ITEMS[entry.id]||{n:entry.id};
    if((entry.qty||1)>1)entry.qty--;
    else list.splice(idx,1);
    if(typeof save==='function')save();
    return {ok:true,msg:`🗑️ Desechaste ${it.n} de ${storageType}.`};
  },

  openPantryDlg(flId){
    return this.openStorageDlg(flId,'pantry');
  },

  openStorageDlg(flId,mode='fridge',activeTab='',selectedSide='',selectedKey='',notice=''){
    const ph=this.ensure();
    const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
    const conts=this.ensureHomeStorage(fid);
    const caps=STORAGE_CAPS[fid]||STORAGE_CAPS.cuarto_p2;
    const pwr=typeof homePower==='function'?homePower(fid):true;
    const isPantry=mode==='pantry';
    const isAll=mode==='all';
    const sections=isPantry
      ?[['despensa','🥫 Despensa']]
      :isAll
        ?[['nevera','🧊 Nevera'],['congelador','❄️ Congelador'],['despensa','🥫 Despensa']]
        :[['nevera','🧊 Nevera'],['congelador','❄️ Congelador']];
    const curTab=sections.some(([k])=>k===activeTab)?activeTab:sections[0][0];
    const destArr=conts[curTab]||[];
    const destUsed=destArr.reduce((a,x)=>a+(x.qty||1),0);
    const destCap=caps[curTab]||8;

    // Agrupar alimentos de la mochila con conteo real
    const invCounts=new Map();
    (S.inv||[]).forEach(id=>{
      const it=ITEMS[id];
      if(it&&(it.food||['platano','arroz','pollo','salami','huevo'].includes(id))){
        invCounts.set(id,(invCounts.get(id)||0)+1);
      }
    });
    const invEntries=Array.from(invCounts.entries()).map(([id,qty])=>({id,qty,it:ITEMS[id]}));
    const stateMeta=st=>st==='vencido'?['bad','Vencido']:st==='maduro'?['warn','Por vencer']:['ok','Fresco'];
    const headerTitle=isPantry?'🥫 Despensa / Alacena':isAll?'🧊 Almacenamiento Doméstico':'🧊 Nevera y Congelador';
    const headerBadge=curTab==='despensa'?'📦 Seco · Sin electricidad':(pwr?'⚡ Con electricidad':'🔴 Sin electricidad');

    const leftRows=invEntries.length
      ?invEntries.map(e=>{
        const isSel=selectedSide==='inv'&&selectedKey===e.id;
        return `<button type="button" class="xfer-item${isSel?' on':''}" data-xfer-pick="inv:${e.id}"><span class="xfer-name">${esc(e.it.n)}</span><span class="xfer-qty">×${e.qty}</span></button>`;
      }).join('')
      :'<div class="xfer-empty">Sin alimentos en la mochila</div>';

    const rightRows=destArr.length
      ?destArr.map(x=>{
        const it=ITEMS[x.id]||{n:x.id};
        const [stCls,stLbl]=stateMeta(x.state);
        const isSel=selectedSide==='dest'&&selectedKey===x.uid;
        return `<button type="button" class="xfer-item${isSel?' on':''}" data-xfer-pick="dest:${x.uid}"><span class="xfer-name">${esc(it.n)}${(x.qty||1)>1?` ×${x.qty}`:''}</span><span class="xfer-state ${stCls}">${stLbl}</span></button>`;
      }).join('')
      :'<div class="xfer-empty">Contenedor vacío</div>';

    let actionBar='';
    if(selectedSide==='inv'&&selectedKey&&invCounts.has(selectedKey)){
      const it=ITEMS[selectedKey],qty=invCounts.get(selectedKey);
      const tabLabel=(sections.find(([k])=>k===curTab)||['','Nevera'])[1];
      actionBar=`<div class="xfer-actions"><div class="xfer-sel-head"><strong>🎒 ${esc(it.n)}</strong><small>Tienes ×${qty} en mochila · Espacio en ${esc(tabLabel)}: ${destUsed}/${destCap}</small></div><div class="xfer-btns"><button type="button" class="pri" data-xfer-act="store:1">Guardar ×1 en ${esc(tabLabel)}</button>${qty>1?`<button type="button" data-xfer-act="store:${qty}">Guardar todo (×${qty})</button>`:''}${it.food?`<button type="button" data-xfer-act="eat-inv">🍽️ Consumir ahora</button>`:''}</div></div>`;
    }else if(selectedSide==='dest'&&selectedKey){
      const entry=destArr.find(x=>x.uid===selectedKey);
      if(entry){
        const it=ITEMS[entry.id]||{n:entry.id};
        const [,stLbl]=stateMeta(entry.state);
        actionBar=`<div class="xfer-actions"><div class="xfer-sel-head"><strong>${esc(it.n)}</strong><small>Estado: ${stLbl} · Cantidad: ×${entry.qty||1}</small></div><div class="xfer-btns"><button type="button" class="pri" data-xfer-act="withdraw">🎒 Retirar a mochila</button>${it.food?`<button type="button" data-xfer-act="eat-dest">🍽️ Consumir ahora</button>`:''}<button type="button" class="dng" data-xfer-act="discard">🗑️ Desechar</button></div></div>`;
      }
    }

    const extraBtns=[];
    if(!isPantry){
      const fridgeUsed=(conts.nevera||[]).reduce((a,x)=>a+(x.qty||1),0);
      const freeSlots=Math.max(0,(caps.nevera||8)-fridgeUsed);
      if(freeSlots>0){
        const basicQuote=this.quoteFridgeGroceries(fid,'basic');
        const fullQuote=this.quoteFridgeGroceries(fid,'full');
        if(basicQuote.items.length)extraBtns.push({k:'order-basic',lb:`🛒 Compra rápida (${basicQuote.items.length} · $${basicQuote.total})`});
        if(fullQuote.items.length>basicQuote.items.length)extraBtns.push({k:'order-full',lb:`🛒 Llenar nevera (${fullQuote.items.length} · $${fullQuote.total})`});
      }
    }
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    if(S.inv.includes('botellon_agua')&&typeof placeBotellonAtHome==='function'){
      extraBtns.push({k:'place-bot',lb:'💧 Colocar Botellón de Agua'});
    }else if(bot&&bot.placedAt===fid){
      extraBtns.push({k:'drink-bot',lb:`💧 Beber Botellón (${(bot.level||0).toFixed(1)}/${bot.capacity||18.9} L)`});
      if((bot.level||0)<(bot.capacity||18.9)-0.5)extraBtns.push({k:'refill-bot',lb:'🚚 Recarga Botellón ($8)'});
    }

    const tabHtml=sections.length>1
      ?`<div class="store-tabs">${sections.map(([k,lb])=>{const u=(conts[k]||[]).reduce((a,x)=>a+(x.qty||1),0);return `<button type="button" class="${k===curTab?'on':''}" data-xfer-tab="${k}">${lb} <small>${u}/${caps[k]||8}</small></button>`}).join('')}</div>`
      :'';
    const html=`<div class="storefront"><div class="store-hero"><small>${esc(headerBadge)}</small><strong>${esc(headerTitle)}</strong><span>Toca un alimento de tu mochila o del almacenamiento para transferirlo, consumirlo o desecharlo.</span><div class="store-balances"><b>🎒 Mochila: ${S.inv.length}/${typeof invCap==='function'?invCap():7}</b><b>${esc((sections.find(([k])=>k===curTab)||['',''])[1])}: ${destUsed}/${destCap}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>${tabHtml}<div class="xfer-grid"><div class="xfer-col"><div class="xfer-col-head"><b>🎒 Mochila</b><span>${S.inv.length}/${typeof invCap==='function'?invCap():7} esp</span></div><div class="xfer-list">${leftRows}</div></div><div class="xfer-col"><div class="xfer-col-head"><b>${esc((sections.find(([k])=>k===curTab)||['','Contenedor'])[1])}</b><span>${destUsed}/${destCap} esp</span></div><div class="xfer-list">${rightRows}</div></div></div>${actionBar}${extraBtns.length?`<div class="xfer-extras">${extraBtns.map(b=>`<button type="button" data-xfer-extra="${b.k}">${esc(b.lb)}</button>`).join('')}</div>`:''}</div>`;

    const dlgTitle=isPantry?'🥫 Despensa / Alacena':isAll?'🧊 Nevera, Congelador y Despensa':'🧊 Nevera y Congelador';
    show({n:dlgTitle,modal:1,o:()=>[]},'Transferencia de alimentos entre mochila y almacenamiento doméstico.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-xfer-tab]').forEach(btn=>btn.addEventListener('click',()=>this.openStorageDlg(fid,mode,btn.dataset.xferTab,'','','')));
    document.querySelectorAll('#dv [data-xfer-pick]').forEach(btn=>btn.addEventListener('click',()=>{
      const [side,key]=btn.dataset.xferPick.split(':');
      const toggleOff=side===selectedSide&&key===selectedKey;
      this.openStorageDlg(fid,mode,curTab,toggleOff?'':side,toggleOff?'':key,'');
    }));
    document.querySelectorAll('#dv [data-xfer-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=btn.dataset.xferAct;
      let msg='';
      if(act.startsWith('store:')){
        const count=Math.max(1,Number(act.split(':')[1])||1);
        let moved=0;
        for(let i=0;i<count;i++){
          const idx=S.inv.indexOf(selectedKey);
          if(idx<0)break;
          const unitFresh=typeof getFoodUnitFresh==='function'?getFoodUnitFresh(selectedKey):undefined;
          const r=this.addFoodToStorage(fid,curTab,selectedKey,1,unitFresh);
          if(!r.ok){msg=r.msg;break}
          if(typeof takeFoodUnit==='function')takeFoodUnit(selectedKey);
          S.inv.splice(idx,1);moved++;msg=r.msg;
        }
        if(moved>1)msg=`Guardaste ×${moved} ${(ITEMS[selectedKey]||{n:selectedKey}).n} en ${curTab}.`;
      }else if(act==='eat-inv'){
        msg=typeof eatFood==='function'?eatFood(selectedKey,S.inv):'Consumido.';
      }else if(act==='withdraw'){
        msg=this.withdrawFoodFromStorage(fid,curTab,selectedKey).msg;
      }else if(act==='eat-dest'){
        msg=this.eatFromStorage(fid,curTab,selectedKey).msg;
      }else if(act==='discard'){
        msg=this.discardFromStorage(fid,curTab,selectedKey).msg;
      }
      if(msg)toast(msg);
      this.openStorageDlg(fid,mode,curTab,'','',msg);
    }));
    document.querySelectorAll('#dv [data-xfer-extra]').forEach(btn=>btn.addEventListener('click',()=>{
      const k=btn.dataset.xferExtra;
      let msg='';
      if(k==='order-basic')msg=this.orderFridgeGroceries(fid,'basic').msg;
      else if(k==='order-full')msg=this.orderFridgeGroceries(fid,'full').msg;
      else if(k==='place-bot')msg=placeBotellonAtHome(fid);
      else if(k==='drink-bot')msg=drinkHomeBotellon(fid);
      else if(k==='refill-bot')msg=this.orderBotellonRefill(fid).msg;
      if(msg)toast(msg);
      this.openStorageDlg(fid,mode,curTab,'','',msg);
    }));
  },

  quoteFridgeGroceries(flId,pack='full'){
    const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
    const conts=this.ensureHomeStorage(fid);
    const caps=STORAGE_CAPS[fid]||STORAGE_CAPS.cuarto_p2;
    const used=(conts.nevera||[]).reduce((a,x)=>a+(x.qty||1),0);
    const freeSlots=Math.max(0,(caps.nevera||8)-used);
    const catalog=['plato_criollo','mangu','empanada','agua','refresco','fritura'].filter(id=>ITEMS[id]);
    const targetCount=pack==='basic'?Math.min(4,freeSlots):freeSlots;
    const items=[];
    for(let i=0;i<targetCount;i++)items.push(catalog[i%catalog.length]);
    const fee=pack==='basic'?5:8;
    const subtotal=Math.round(items.reduce((a,id)=>a+(typeof p==='function'?p(ITEMS[id].c||4):(ITEMS[id].c||4)),0)*100)/100;
    const total=Math.round((subtotal+fee)*100)/100;
    return{fid,items,subtotal,fee,total,freeSlots};
  },

  orderFridgeGroceries(flId,pack='full'){
    const q=this.quoteFridgeGroceries(flId,pack);
    if(!q.items.length)return{ok:false,msg:'Tu nevera ya está llena.'};
    if((S.m||0)<q.total)return{ok:false,msg:`Necesitas $${q.total} (compra $${q.subtotal} + mandado $${q.fee}).`};
    S.m=Math.round(((S.m||0)-q.total)*100)/100;
    let added=0;
    q.items.forEach(id=>{
      const r=this.addFoodToStorage(q.fid,'nevera',id,1);
      if(r.ok)added++;
    });
    if(typeof adv==='function')adv(15);
    if(typeof save==='function')save();
    return{ok:true,added,total:q.total,msg:`🛒 ¡Compra recibida! Te llenaron la nevera con ${added} productos frescos (-$${q.total}).`};
  },

  orderBotellonRefill(flId){
    if(typeof ensureWaterState==='function')ensureWaterState();
    const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    if(!bot||bot.placedAt!==fid)return{ok:false,msg:'No tienes un botellón colocado en esta vivienda.'};
    if((bot.level||0)>=(bot.capacity||18.9)-0.5)return{ok:false,msg:'Tu botellón ya está lleno.'};
    const cost=8;
    if((S.m||0)<cost)return{ok:false,msg:`Necesitas $${cost} para pedir la recarga del botellón a domicilio.`};
    S.m=Math.round(((S.m||0)-cost)*100)/100;
    bot.level=bot.capacity||18.9;
    if(typeof adv==='function')adv(10);
    if(typeof save==='function')save();
    return{ok:true,msg:`🚚 ¡Botellón recargado a domicilio! Ahora tienes ${bot.level.toFixed(1)}/${bot.capacity} L (-$${cost}).`};
  },

  // =========================================================================
  // FASE 3: DELIVERY DE COMIDA (CEROEATS) Y TRABAJOS DE REPARTIDOR
  // =========================================================================
  getDeliveryBusinesses(){
    const h=(S.t||420)/60;
    const base=[
      {id:'rosa',name:'Colmado de Rosa',foodType:'Fritura y Comida Criolla',x:-13,z:-10,openH:6,closeH:22,fee:5,menu:['empanada','fritura','mangu','agua','refresco']},
      {id:'comedor',name:'Comedor Ejecutivo',foodType:'Platos del Día',x:-30,z:-48,openH:8,closeH:20,fee:7,menu:['plato_criollo','mangu','cafe_taza','agua']},
      {id:'cafe',name:'Café Cristal',foodType:'Cafetería y Snacks',x:-15,z:-64,openH:7,closeH:21,fee:8,menu:['cafe_taza','empanada','refresco']},
      {id:'oasis',name:'Bar Playa Oasis',foodType:'Mariscos y Coco',x:84,z:-64,openH:9,closeH:23,fee:10,menu:['pescado','coco','refresco']},
      {id:'super_lomas',name:'Supermercado Lomas Express',foodType:'Mercado y Comida Fresca',x:-72,z:-12,openH:7,closeH:22,fee:6,menu:['plato_criollo','empanada','agua','refresco']},
      {id:'chiringuito_bahia',name:'Chiringuito El Pescador',foodType:'Mariscos Bahía Esmeralda',x:64,z:-164,openH:7,closeH:21,fee:9,menu:['pescado','coco','agua']},
      {id:'colmado_ensanche',name:'Colmado El Ensanche',foodType:'Comida Casera Sur',x:-12,z:70,openH:6,closeH:22,fee:5,menu:['plato_criollo','mangu','empanada','refresco']},
      {id:'comedor_sur',name:'Comedor Industrial El Obrero',foodType:'Platos Obreros',x:48,z:70,openH:6,closeH:20,fee:6,menu:['plato_criollo','cafe_taza','agua']}
    ];
    return base.map(b=>Object.assign({},b,{open:h>=b.openH&&h<b.closeH}));
  },

  homeDoorCoords(propId){
    if(propId==='apto_ciudad')return {x:-28,z:-84,label:'Residencial Mirador (Apto VIP)'};
    if(propId==='casa_barrio')return {x:28,z:15.2,label:'Casa Propia (Barrio Sur)'};
    if(propId==='lomas_home')return {x:-104,z:-8.5,label:'Residencial Colina Verde (Lomas del Oeste)'};
    if(propId==='ensanche_apto')return {x:12,z:73.5,label:'Condominio Brisas del Sur (Ensanche Sur)'};
    return {x:-13,z:14.8,label:'Casa de Cuartos (Barrio Sur)'};
  },

  placeFoodOrder(bizId,itemIds,destPropId){
    const ph=this.ensure();
    const biz=this.getDeliveryBusinesses().find(b=>b.id===bizId);
    if(!biz)return {ok:false,msg:'Establecimiento no disponible en delivery.'};
    if(!biz.open)return {ok:false,msg:`🔒 ${biz.name} está cerrado (horario ${biz.openH}:00–${biz.closeH}:00).`};
    const items=(Array.isArray(itemIds)?itemIds:[itemIds]).filter(id=>ITEMS[id]);
    if(!items.length)return {ok:false,msg:'Selecciona al menos un producto.'};
    const sub=items.reduce((a,id)=>a+(ITEMS[id].c||5),0);
    const total=sub+biz.fee;
    if(S.m<total)return {ok:false,msg:`Fondos insuficientes: total $${total} (comida $${sub} + envío $${biz.fee}).`};
    if(!useData(3))return {ok:false,msg:'📵 Sin datos o conexión (se requieren 3 MB): no se envió el pedido ni se descontó dinero.'};

    let dest=destPropId;
    let door;
    if(dest==='ubicacion_actual'||(!dest&&!(typeof upFloor!=='undefined'&&upFloor)&&typeof pl!=='undefined')){
      dest='ubicacion_actual';
      door={x:+pl.x.toFixed(1),z:+pl.z.toFixed(1),label:`tu ubicación actual (${typeof distAt==='function'?DINFO[distAt(pl.x,pl.z)].n:'calle'})`};
    }else{
      dest=dest||(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','casa_barrio','apto_ciudad'].includes(upFloor.id)?upFloor.id:(S.home&&S.home.ownBarrio?'casa_barrio':S.home&&S.home.ownApto?'apto_ciudad':'cuarto_p2'));
      door=this.homeDoorCoords(dest);
    }
    const dist=Math.hypot(biz.x-door.x,biz.z-door.z);
    const etaMins=Math.round(clamp(10+dist*0.22+(RAIN>0.25?6:0),12,35));

    S.m-=total;
    const courier=Object.values(ph.npcCouriers).find(c=>!c.busy&&c.role!=='paquetes')||Object.values(ph.npcCouriers)[0];
    const oid=`fdel_${S.d}_${ph.nextSeq++}`;
    const order={
      id:oid,
      bizId:biz.id,
      bizName:biz.name,
      items,
      total,
      fee:biz.fee,
      destProp:dest,
      destLabel:door.label,
      doorX:door.x,
      doorZ:door.z,
      courierName:courier?courier.name:'Repartidor Local',
      status:'preparando',
      orderedDay:S.d||1,
      orderedMin:Math.round(S.t||420),
      etaMins,
      remainingMins:etaMins,
      parkSpotId:'',
      arrivedAtDoor:0,
      collected:0
    };
    if(courier){courier.busy=1;courier.orderId=oid}
    ph.foodOrders.push(order);
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,order,msg:`🛵 Pedido #${oid} confirmado en ${biz.name} ($${total}).\nDestino: ${door.label} · Tiempo estimado: ~${etaMins} min de juego (repartidor: ${order.courierName}).`};
  },

  spawnDeliveryCourier(order){
    if(typeof PD==='undefined'||!order||order.collected)return null;
    if(PD.some(p=>p.deliveryOrderId===order.id&&!p.gone))return PD.find(p=>p.deliveryOrderId===order.id);
    // Posición visible y 100% despejada justo frente a la puerta o frente al jugador
    const targetX=order.destProp==='ubicacion_actual'&&typeof pl!=='undefined'?pl.x:order.doorX;
    const targetZ=order.destProp==='ubicacion_actual'&&typeof pl!=='undefined'?pl.z+1.4:order.doorZ;
    const startX=clamp(targetX+2.4,-WSIZE+4,WSIZE-4);
    const startZ=clamp(targetZ+1.6,-WSIZE+4,WSIZE-4);
    const ped={
      x:startX,z:startZ,k:240+(order.id.length%20),c:'#e11d48',
      mv:1,fx:targetX>=startX?1:-1,sp:2.6,
      n:`🛵 ${order.courierName} (Delivery)`,
      deliveryOrderId:order.id,
      deliveryBiz:order.bizName,
      tg:{x:targetX,z:targetZ},
      cb:()=>{
        if(typeof anm==='function')anm(ped,'wave',2.6);
        if(typeof shout==='function')shout(ped,`¡Delivery de ${order.bizName}! ¡Aquí está tu pedido!`,4.5);
      },
      o:()=>[
        [`📦 Recibir pedido de ${order.bizName} (${order.items.map(i=>(ITEMS[i]||{n:i}).n).join(', ')})`,()=>{
          const res=PHYS.collectFoodOrder(order.id);
          return res.msg;
        }],
        ['💬 Preguntar por el pedido',()=>`${order.courierName}: «Traje tu orden #${order.id} de ${order.bizName} calentita. Toca Recibir pedido para entregártela.»`]
      ]
    };
    PD.push(ped);
    // Si el jugador está dentro de una planta interior (cuarto_p2 o apto_ciudad), mostrar también al repartidor en la puerta interior
    if(typeof upFloor!=='undefined'&&upFloor&&Array.isArray(upFloor.npcs)&&order.destProp===upFloor.id){
      if(!upFloor.npcs.some(n=>n.deliveryOrderId===order.id)){
        upFloor.npcs.push({
          n:`🛵 ${order.courierName} (Puerta)`,k:245,c:'#e11d48',x:0,z:2.9,fx:1,
          deliveryOrderId:order.id,
          d:`¡Llegó tu delivery de ${order.bizName}!`,
          o:()=>[[`📦 Recibir pedido de ${order.bizName}`,()=>{const r=PHYS.collectFoodOrder(order.id);const idx=upFloor.npcs.findIndex(x=>x.deliveryOrderId===order.id);if(idx>=0)upFloor.npcs.splice(idx,1);return r.msg}]]
        });
      }
    }
    if(typeof shout==='function')shout(ped,`¡Delivery de ${order.bizName} llegando!`,3.5);
    return ped;
  },

  syncDoorCouriers(){
    const ph=this.ensure();
    ph.foodOrders.filter(o=>o.status==='en_puerta'&&!o.collected).forEach(o=>this.spawnDeliveryCourier(o));
  },

  pendingDoorOrder(propId){
    const ph=this.ensure();
    return ph.foodOrders.find(o=>o.status==='en_puerta'&&!o.collected&&(!propId||o.destProp===propId));
  },

  advanceFoodOrders(dm){
    const ph=this.ensure();
    for(const o of ph.foodOrders){
      if(o.collected||o.status==='entregado'||o.status==='cancelado')continue;
      if(o.remainingMins>0){
        o.remainingMins=Math.max(0,o.remainingMins-dm);
        const pct=1-(o.remainingMins/Math.max(1,o.etaMins));
        if(pct<0.35)o.status='preparando';
        else if(pct<0.65)o.status='recogido';
        else if(o.remainingMins>0)o.status='en_camino';
        if(o.remainingMins<=0){
          o.status='en_puerta';
          o.arrivedAtDoor=1;
          const sp=this.findBestParking('reparto',o.doorX,o.doorZ);
          if(sp){o.parkSpotId=sp.id;this.claimParking(sp.id,o.id,60)}
          this.spawnDeliveryCourier(o);
          if(typeof msg==='function')msg(`🛵 ${o.courierName}`,`¡Llegué con tu pedido de ${o.bizName} (#${o.id})! Estoy afuera en ${o.destLabel||o.destProp}. Acércate a mí o abre la puerta.`);
        }
      }
    }
  },

  collectFoodOrder(orderId){
    const ph=this.ensure();
    const o=ph.foodOrders.find(x=>x.id===orderId);
    if(!o)return {ok:false,msg:'Pedido no encontrado.'};
    if(o.collected||o.status==='entregado')return {ok:false,msg:'Este pedido ya fue entregado.'};
    if(o.status!=='en_puerta')return {ok:false,msg:`El pedido aún está en estado «${o.status}» (faltan ~${Math.ceil(o.remainingMins)} min).`};
    o.collected=1;
    o.status='entregado';
    o.items.forEach(id=>{
      S.inv.push(id);
      if(typeof pushFoodUnit==='function')pushFoodUnit(id,100);
      else if(ITEMS[id]&&ITEMS[id].perish)S.foodFresh[id]=S.foodFresh&&Number.isFinite(S.foodFresh[id])?Math.min(S.foodFresh[id],100):100;
    });
    const cr=ph.npcCouriers[o.courierName];
    if(cr){cr.busy=0;cr.orderId='';cr.deliveries++;cr.earnings+=o.fee}
    if(typeof PD!=='undefined'){
      const ped=PD.find(p=>p.deliveryOrderId===o.id);
      if(ped){
        if(typeof shout==='function')shout(ped,'¡Buen provecho! Gracias por pedir en CeroEats.',3);
        ped.o=null;
        ped.tg={x:clamp(ped.x+14,-WSIZE+4,WSIZE-4),z:clamp(ped.z+10,-WSIZE+4,WSIZE-4)};
        ped.cb=()=>{ped.gone=1};
      }
    }
    if(typeof anm==='function')anm(pl,'wave',1.2);
    return {ok:true,items:o.items,msg:`📦 Recibiste tu pedido de ${o.bizName} (${o.items.map(i=>ITEMS[i].n).join(', ')}).`};
  },

  clearCourier(job){
    if(S.phone?.missionRoute?.id===job.activeOrderId)NAV_HUD.clearMissionRoute({silent:true});
    job.activeOrderId='';
    delete job.order;
  },

  courierGps(order,tracking=false){
    const npc=order.picked&&BIZ_ECO.allRealNpcs().find(n=>n.n===order.client&&n.vis&&!n.gone&&Number.isFinite(n.L?.m));
    if(order.picked&&!npc)return null;
    const [x,z]=npc?pp(npc):order.entry;
    const label=npc?npc.n:order.store;
    const previous=S.phone.missionRoute;
    if(tracking&&previous?.id===order.id&&Math.hypot(previous.x-x,previous.z-z)<1)return;
    NAV_HUD.setGpsTarget({id:order.id,x,z,label,radius:2},{source:'activity',silent:true});
    return {x,z,label,npc};
  },

  workAsCourier(role){
    const ph=this.ensure(),job=ph.deliveryJob,order=job.order;
    const fail=msg=>({ok:false,msg});
    if(!(S.phone?.bat>0))return fail('Carga el teléfono.');
    if(!phoneOnWifi()&&!(S.phone.data>=.1))return fail('Necesitas datos o Wi-Fi.');
    const r=['restaurante','paquetes'].includes(role)?role:'independiente';
    if(!order){
      const shops=r==='paquetes'?[{id:'cerologistica'}]:this.getDeliveryBusinesses().filter(b=>b.open);
      const stores=shops.map(shop=>B.find(b=>b.int?.id===shop.id&&!bldClosed(b))).filter(Boolean);
      stores.sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z));
      const store=stores[0];
      if(!store)return fail('No hay locales abiertos.');
      const entry=navPoints(store).entry;
      const pay=r==='paquetes'?34:r==='restaurante'?28:30,tip=Math.round(3+Math.random()*9);
      const people=BIZ_ECO.allRealNpcs();
      const names=new Set(),duplicates=new Set();
      for(const n of people){
        if(names.has(n.n))duplicates.add(n.n);
        names.add(n.n);
      }
      const clients=people.filter(n=>{
        if(duplicates.has(n.n))return false;
        if(!n.vis||n.gone||!(n.L?.m>=pay+tip))return false;
        const [x,z]=pp(n);
        return Math.hypot(x-entry[0],z-entry[1])>=12;
      });
      if(!clients.length)return fail('Sin clientes disponibles.');
      const client=clients[Math.floor(Math.random()*clients.length)].n;
      job.sequence=(job.sequence||0)+1;
      job.activeOrderId='courier-'+job.sequence;
      job.order={id:job.activeOrderId,role:r,client,entry,store:store.n,shop:store.int.id,pay,tip,picked:false};
      useData(.1);
      this.courierGps(job.order);
      return {ok:true,msg:'Recoge en '+store.n+' desde Cero Eats.'};
    }
    if(order.role!==r)return fail('Ya tienes un pedido activo.');
    const point=this.courierGps(order);
    if(!point)return fail('Cliente ausente. Espera o cancela.');
    if(upFloor||!(Math.hypot(pl.x-point.x,pl.z-point.z)<=2))return fail('Acércate a '+point.label+'. GPS actualizado.');
    if(!order.picked){
      const store=B.find(b=>b.int?.id===order.shop);
      if(!store||bldClosed(store)||(r!=='paquetes'&&!this.getDeliveryBusinesses().some(b=>b.id===order.shop&&b.open)))return fail('Local cerrado. Espera o cancela.');
      if(S.e<5)return fail('Necesitas 5% de energía.');
      useData(.1);
      S.e-=5;
      order.picked=true;
      this.courierGps(order);
      return {ok:true,msg:'Entrega el pedido a '+order.client+'.'};
    }
    if(Math.hypot(pl.x-order.entry[0],pl.z-order.entry[1])<6)return fail('Aléjate del punto de recogida para entregar.');
    const {tip,pay}=order,total=pay+tip;
    if(!(point.npc.L?.m>=total))return fail('Cliente sin fondos. Puedes cancelar.');
    useData(.1);
    point.npc.L.m-=total;
    this.clearCourier(job);
    ph.deliveryJob.role=r;
    ph.deliveryJob.completed++;
    ph.deliveryJob.earnings+=total;
    ph.deliveryJob.rep=clamp((ph.deliveryJob.rep||10)+2,0,100);
    // Pago según modalidad: paquetes depositan en tu cuenta bancaria abierta (o efectivo si no tienes cuenta)
    const accts=typeof bankAccounts==='function'?bankAccounts():{cero:Boolean(S.banks&&S.banks.cero>0),coop:Boolean(S.banks&&S.banks.coop>0)};
    const openBank=accts.cero?'cero':accts.coop?'coop':'';
    let paidNote='en efectivo';
    if(r==='paquetes'&&openBank){
      this.payToBank({bank:openBank,amount:total,employer:'CeroLogística',concept:`Ruta de entrega de paquetes (${ph.deliveryJob.completed})`});
      paidNote=`depositado en ${openBank==='coop'?'Cooperativa Sur':'Banco de Cero'}`;
    }else{
      S.m+=total;
      if(r==='paquetes')paidNote='en efectivo (sin cuenta bancaria abierta)';
    }
    return {ok:true,role:r,total,msg:`Entrega a ${order.client}: +$${total} (incluye $${tip} propina · ${paidNote}).`};
  },

  // =========================================================================
  // FASE 4: TIENDA EN LÍNEA (CEROSHOP — ENTREGAS DE VARIOS DÍAS)
  // =========================================================================
  placeOnlineOrder(catalogId,destPropId){
    const ph=this.ensure();
    const prod=ONLINE_CATALOG.find(c=>c.id===catalogId);
    if(!prod)return {ok:false,msg:'Producto no encontrado en el catálogo.'};
    const shipFee=12;
    const total=prod.price+shipFee;
    const accts=typeof bankAccounts==='function'?bankAccounts():{cero:true,coop:Boolean(S.banks&&S.banks.coop>0)};
    const payBank=['coop','cero'].find(k=>accts[k]&&(S.banks&&S.banks[k]||0)>=total)||'';
    if(!payBank&&S.m<total)return {ok:false,msg:`Necesitas $${total} (efectivo o saldo en tu cuenta bancaria abierta).`};
    if(!useData(3))return {ok:false,msg:'📵 Sin datos o conexión (se requieren 3 MB): no se confirmó la compra ni se descontó dinero.'};
    if(payBank){S.banks[payBank]-=total;if(typeof syncBankTotal==='function')syncBankTotal()}
    else S.m-=total;

    const days=prod.minDays+Math.floor(Math.random()*(prod.maxDays-prod.minDays+1));
    const dest=destPropId||(S.home&&S.home.ownBarrio?'casa_barrio':S.home&&S.home.ownApto?'apto_ciudad':'cuarto_p2');
    const oid=`pkg_${S.d}_${ph.nextSeq++}`;
    const order={
      id:oid,
      catalogId:prod.id,
      itemId:prod.itemId,
      kind:prod.kind,
      items:prod.items||[prod.itemId],
      name:prod.name,
      supplier:prod.supplier,
      total,
      destProp:dest,
      orderedDay:S.d||1,
      etaDay:(S.d||1)+days,
      status:'confirmado',
      delivered:0
    };
    ph.onlineOrders.push(order);
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,order,msg:`📦 Pedido online #${oid} confirmado: ${prod.name} ($${total}).\nLlegada estimada: Día ${order.etaDay} (${days} días de juego · proveedor: ${prod.supplier}).`};
  },

  advanceOnlineOrdersDaily(){
    const ph=this.ensure();
    const today=S.d||1;
    for(const o of ph.onlineOrders){
      if(o.delivered||o.status==='entregado'||o.status==='cancelado')continue;
      const left=o.etaDay-today;
      if(left<=0){
        o.status='en_reparto';
        if(typeof msg==='function')msg('📦 CeroShop Logística',`Tu paquete #${o.id} (${o.name}) llegó a tu propiedad (${o.destProp}). Recíbelo desde la app o en la puerta.`);
      }else if(left===1)o.status='en_transito';
      else if(today>o.orderedDay)o.status='enviado';
      else o.status='empaquetado';
    }
  },

  receiveOnlinePackage(orderId){
    const ph=this.ensure();
    const o=ph.onlineOrders.find(x=>x.id===orderId);
    if(!o)return {ok:false,msg:'Paquete no encontrado.'};
    if(o.delivered||ph.deliveriesDone.includes(o.id))return {ok:false,msg:'Este paquete ya fue recibido (sin duplicados).'};
    if(o.status!=='en_reparto'&&(S.d||1)<o.etaDay){
      return {ok:false,msg:`Tu paquete aún está «${o.status}» (llegada estimada: Día ${o.etaDay}).`};
    }
    o.delivered=1;
    o.status='entregado';
    ph.deliveriesDone.push(o.id);
    if(o.kind==='appliance'||o.kind==='furniture'){
      const homeItemId=({smart_tv:'tv_smart',aire_acondicionado:'aire_ac',sofa_sala:'sofa'})[o.itemId]||o.itemId;
      if(typeof HOME!=='undefined'){
        const home=HOME.ensure(),prop=home.props[o.destProp];
        const placed=prop&&['owner','tenant'].includes(prop.role)
          ?HOME.autoPlaceItem(o.destProp,homeItemId):null;
        if(!placed?.ok)home.storage.push({itemId:homeItemId,propId:o.destProp,boughtD:S.d||1,fromOrder:o.id});
      }
      if(o.kind==='appliance'){
        S.appliances=S.appliances||{};
        const legacyId=({tv_smart:'tv',aire_ac:'ac',abanico_pedestal:'ventilador'})[homeItemId]||homeItemId;
        S.appliances[legacyId]=1;
      }
    }else{
      (o.items||[o.itemId]).forEach(id=>{if(ITEMS[id])S.inv.push(id)});
    }
    return {ok:true,order:o,msg:`✅ Paquete #${o.id} recibido: ${o.name} añadido a tu propiedad/inventario.`};
  },

  // =========================================================================
  // FASE 5: CAJEROS ATM FUNCIONALES, SEGURIDAD Y SISTEMA DE TINTA
  // =========================================================================
  getAtm(atmId){
    const ph=this.ensure();
    return ph.atms[atmId]||ph.atms.atm_ciudad;
  },

  atmOperation(atmId,op,amount,targetBank){
    const atm=this.getAtm(atmId);
    if(!atm)return {ok:false,msg:'Cajero no encontrado.'};
    if(atm.status==='dañado'||atm.status==='averiado')return {ok:false,msg:`⚠️ ${atm.name} está fuera de servicio (${atm.status}).`};
    const atmDist=atm.dist||'ciudad';
    if((typeof BLK!=='undefined'&&BLK)||(typeof hasPower==='function'&&!hasPower(atmDist))){
      return {ok:false,msg:`⚡ ${atm.name} está apagado por el apagón eléctrico.`};
    }
    const bk=atm.bank||'cero';
    S.banks=S.banks||{cero:0,coop:0};
    if(typeof bankAccounts==='function'&&!bankAccounts()[bk])return {ok:false,msg:'Primero abre una cuenta en la ventanilla del banco.'};
    if(!S.cards||!S.cards[bk])return {ok:false,msg:'Necesitas la tarjeta activa de este banco para operar el cajero.'};
    const bal=S.banks[bk]||0;
    const amt=Math.max(0,Math.round(amount||0));

    if(op==='saldo'){
      return {ok:true,balance:bal,cashReserve:atm.cashReserve,msg:`🏦 Saldo en ${bk==='coop'?'Cooperativa Sur':'Banco de Cero'}: $${bal} · Efectivo en bolsillo: $${S.m}`};
    }
    if(op==='depositar'){
      if(amt>500)return {ok:false,msg:'El cajero admite hasta $500 por depósito. En ventanilla abre Finanzas → Justificar ingresos para declarar salario o ventas.'};
      if(amt<=0||S.m<amt)return {ok:false,msg:'Efectivo insuficiente para depositar.'};
      if(typeof reviewCashDeposit==='function'){
        const review=reviewCashDeposit(amt);if(review)return {ok:false,msg:review};
      }
      S.m-=amt;
      S.banks[bk]=bal+amt;
      if(typeof recordCashDeposit==='function')recordCashDeposit(amt);
      atm.cashReserve=Math.min(atm.maxReserve,atm.cashReserve+amt);
      if(typeof syncBankTotal==='function')syncBankTotal();
      atm.history.unshift({d:S.d||1,op:'dep',amt});
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');
      return {ok:true,balance:S.banks[bk],cash:S.m,msg:`💵 Depositaste $${amt} en ${bk}. Nuevo saldo: $${S.banks[bk]}.`};
    }
    if(op==='retirar'){
      if(amt>BANKS[bk].atmLimit)return {ok:false,msg:`Límite por operación en este cajero: $${BANKS[bk].atmLimit}.`};
      if(atm.cashReserve<=0){atm.status='sin_efectivo';return {ok:false,msg:'⚠️ Este ATM se quedó sin efectivo disponible.'}}
      const fee=bankFee(bk,'wdr',amt);
      if(amt<=0||bal<amt+fee)return {ok:false,msg:`Saldo insuficiente: necesitas $${amt+fee} con comisión.`};
      if(atm.cashReserve<amt)return {ok:false,msg:`Este ATM solo dispone de $${atm.cashReserve} en billetes.`};
      S.banks[bk]=bal-amt-fee;
      S.m+=amt;
      atm.cashReserve-=amt;
      if(atm.cashReserve<=0)atm.status='sin_efectivo';
      if(typeof syncBankTotal==='function')syncBankTotal();
      atm.history.unshift({d:S.d||1,op:'wdr',amt});
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');
      return {ok:true,balance:S.banks[bk],cash:S.m,msg:`💸 Retiraste $${amt} (comisión $${fee}). Saldo restante: $${S.banks[bk]} · Efectivo: $${S.m}.`};
    }
    if(op==='transferir'){
      if(typeof INFRA!=='undefined'&&INFRA.getDistrictNetState(atm.district||'ciudad').status==='caido'){
        return {ok:false,msg:'📡 Red CERORED caída en este sector: transferencias interbancarias suspendidas temporalmente (efectivo local disponible).'};
      }
      const dest=targetBank||(bk==='cero'?'coop':'cero');
      if(!bankAccounts()[dest])return {ok:false,msg:'Abre primero la cuenta de destino.'};
      const fee=bankFee(bk,'xfer',amt);
      if(amt<=0||bal<amt+fee)return {ok:false,msg:`Saldo insuficiente para transferir $${amt+fee} con comisión.`};
      S.banks[bk]=bal-amt-fee;
      S.banks[dest]=(S.banks[dest]||0)+amt;
      if(typeof syncBankTotal==='function')syncBankTotal();
      atm.history.unshift({d:S.d||1,op:'xfer',amt,to:dest});
      return {ok:true,balance:S.banks[bk],destBalance:S.banks[dest],msg:`🔁 Transferiste $${amt} de ${bk} a ${dest}.`};
    }
    return {ok:false,msg:'Operación no soportada.'};
  },

  // Interacción criminal abstracta en ATM (sin instrucciones técnicas reales) + Tinta de Seguridad
  atmCrimeAttempt(atmId,mode){
    const ph=this.ensure();
    const atm=this.getAtm(atmId);
    if(!atm)return {ok:false,msg:'Cajero no encontrado.'};
    if(atm.status==='dañado')return {ok:false,msg:'Este cajero ya está dañado e inutilizado.'};
    const isPhysical=mode==='forzar';
    const hasProtection=!!(S.inv.includes('pasamontanas')&&S.inv.includes('cinta_aislante'));
    const hasUsb=S.inv.includes('usb');

    // Alarma, daño y evidencia
    atm.alarmActive=1;
    atm.damaged=1;
    atm.status='dañado';
    atm.repairDay=(S.d||1)+2;
    if(typeof AUDIO!=='undefined')AUDIO.play('veh_alarm',{x:atm.x,z:atm.z});
    if(typeof addCrime==='function')addCrime(2,`Incidente criminal en ${atm.name}`,180,false,!!S.mask);
    if(typeof CRIM!=='undefined'&&typeof CRIM.openCase==='function'){
      CRIM.openCase({
        type:'robo_atm',
        district:atm.district||'ciudad',
        targetName:atm.name,
        suspect:S.mask?'sospechoso_enmascarado':(S.playerName||'Alex'),
        evidence:[
          {type:'camara',desc:`Cámara de seguridad del ${atm.name}`,strength:S.mask?0.35:0.75},
          {type:'alarma',desc:'Sensor de impacto/manipulación activado',strength:0.5}
        ],
        stolenValue:0
      });
    }
    if(typeof robberyWitnesses==='function')robberyWitnesses({x:atm.x,z:atm.z,loot:0,cameraOn:!!atm.hasInkProtection,
      placeId:atm.id,placeName:atm.name,sellerName:''});

    // Protección de tinta de seguridad (solo en cajeros configurados con hasInkProtection)
    if(atm.hasInkProtection&&!hasProtection){
      const marked=Math.min(atm.cashReserve,Math.round(140+Math.random()*160));
      atm.cashReserve=Math.max(0,atm.cashReserve-marked);
      ph.inkStain={active:1,untilDay:(S.d||1)+2,markedCash:marked,atmId:atm.id};
      if(typeof anm==='function')anm(pl,'dazed',1.8);
      if(typeof shout==='function')shout(pl,'¡Maldición! ¡Se activó la tinta de seguridad!',2.5);
      if(typeof news==='function')news(`🎨 Alerta policial: el sistema de tinta de seguridad del ${atm.name} marcó a un sospechoso.`);
      return {
        ok:true,
        inkTriggered:true,
        markedCash:marked,
        usableCash:0,
        msg:`🎨 ¡SISTEMA DE TINTA ACTIVADO en ${atm.name}!\nUna nube de tinta indeleble manchó tu ropa y marcó $${marked} (dinero inutilizable). Alarma activada e investigación policial abierta.`
      };
    }

    // Robo abstracto exitoso limitado a la reserva física real del cajero
    const chance=isPhysical?0.55:(hasUsb?0.72:0.25);
    if(Math.random()<chance&&atm.cashReserve>0){
      const stolen=Math.min(atm.cashReserve,Math.round(110+Math.random()*180));
      atm.cashReserve-=stolen;
      S.m+=stolen;
      if(typeof markIllicitCash==='function')markIllicitCash(stolen,`Robo en ${atm.name}`);
      if(typeof H==='function'){H('c',8);H('p',-10)}
      return {ok:true,inkTriggered:false,usableCash:stolen,msg:`💰 Lograste extraer $${stolen} del ${atm.name} (reserva restante: $${atm.cashReserve}). Alarma activada y caso policial abierto.`};
    }
    return {ok:false,inkTriggered:false,usableCash:0,msg:`🚨 Fallaste el intento en ${atm.name}. El cajero quedó bloqueado, sonó la alarma y se abrió investigación policial.`};
  },

  atmOptions(atmId){
    const atm=this.getAtm(atmId);
    const bk=atm.bank||'cero';
    return [
      ['📊 Consultar saldo',()=>this.atmOperation(atm.id,'saldo').msg],
      ['💸 Retirar $50',()=>this.atmOperation(atm.id,'retirar',50).msg],
      ['💸 Retirar $100',()=>this.atmOperation(atm.id,'retirar',100).msg],
      ['💵 Depositar $50',()=>this.atmOperation(atm.id,'depositar',50).msg],
      ['🔁 Transferir $50 a otra cuenta',()=>this.atmOperation(atm.id,'transferir',50).msg],
      ['🏦 Abrir panel completo de Banco',()=>{bankDlg(bk);return ''}],
      ['⚠️ Manipular / Forzar ATM (actividad criminal)',()=>this.atmCrimeAttempt(atm.id,'forzar').msg]
    ];
  },

  // Apps del teléfono: CeroEats (Delivery con Carrito) y CeroShop (Tienda Online)
  getDeliveryCart(bizId){
    if(!this._deliveryCart||this._deliveryCart.bizId!==bizId){
      this._deliveryCart={bizId,items:[],dest:'ubicacion_actual'};
    }
    return this._deliveryCart;
  },

  addToDeliveryCart(bizId,itemId){
    const cart=this.getDeliveryCart(bizId);
    if(ITEMS[itemId])cart.items.push(itemId);
    return cart;
  },

  removeFromDeliveryCart(bizId,itemId){
    const cart=this.getDeliveryCart(bizId);
    const idx=cart.items.lastIndexOf(itemId);
    if(idx>=0)cart.items.splice(idx,1);
    return cart;
  },

  openDeliveryBizMenu(bizId){
    const bizList=this.getDeliveryBusinesses();
    const b=bizList.find(x=>x.id===bizId);
    if(!b){this.openDeliveryApp();return ''}
    if(!b.open){toast(`🔒 ${b.name} está cerrado (${b.openH}:00–${b.closeH}:00).`);this.openDeliveryApp();return ''}
    const homeId=(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto'].includes(upFloor.id))?upFloor.id:(S.home&&S.home.ownBarrio?'casa_barrio':S.home&&S.home.ownApto?'apto_ciudad':'cuarto_p2');
    const cart=this.getDeliveryCart(b.id);
    const counts={};
    cart.items.forEach(id=>{counts[id]=(counts[id]||0)+1});
    const sub=cart.items.reduce((acc,id)=>acc+(ITEMS[id]?.c||5),0);
    const total=cart.items.length?sub+b.fee:0;
    const isHere=cart.dest==='ubicacion_actual';
    const itemOps=[];
    // Acciones por producto: agregar (+1) y quitar (-1) sin salir del menú
    b.menu.forEach(id=>{
      itemOps.push([`➕ Agregar ${ITEMS[id].n} ($${ITEMS[id].c})`,()=>{
        this.addToDeliveryCart(b.id,id);
        this.openDeliveryBizMenu(b.id);
        return '';
      }]);
      itemOps.push([`➖ Quitar ${ITEMS[id].n}`,()=>{
        this.removeFromDeliveryCart(b.id,id);
        this.openDeliveryBizMenu(b.id);
        return '';
      }]);
    });
    const idxDestHere=itemOps.length;
    itemOps.push(['📍 Destino: Mi ubicación actual',()=>{cart.dest='ubicacion_actual';this.openDeliveryBizMenu(b.id);return ''}]);
    const idxDestHome=itemOps.length;
    itemOps.push(['🏠 Destino: Mi vivienda',()=>{cart.dest=homeId;this.openDeliveryBizMenu(b.id);return ''}]);
    const idxConfirm=itemOps.length;
    itemOps.push([`🛵 Confirmar pedido (${cart.items.length} art. · $${total})`,()=>{
      const res=this.placeFoodOrder(b.id,cart.items.slice(),cart.dest);
      toast(res.msg);
      if(res.ok){cart.items=[];this.openDeliveryApp()}
      else this.openDeliveryBizMenu(b.id);
      return '';
    }]);
    const idxClear=itemOps.length;
    itemOps.push(['🗑️ Vaciar carrito',()=>{cart.items=[];this.openDeliveryBizMenu(b.id);return ''}]);
    const idxBack=itemOps.length;
    itemOps.push(['← Volver a CeroEats',()=>{this.openDeliveryApp();return ''}]);

    const cartSummary=cart.items.length
      ?`<div class="app-order" style="flex-direction:column;align-items:stretch;gap:6px">`
        +`<div><strong>🛒 Carrito (${cart.items.length} ${cart.items.length===1?'artículo':'artículos'})</strong><small>Comida $${sub} + 1 envío $${b.fee} = <b>$${total}</b> · Efectivo: $${S.m}</small></div>`
        +`<div style="display:flex;gap:6px;flex-wrap:wrap">`
        +`<button type="button" onclick="phoneRunAction(${idxConfirm})" style="flex:1">🛵 Pedir todo junto ($${total})</button>`
        +`<button type="button" onclick="phoneRunAction(${idxClear})">🗑️ Vaciar</button>`
        +`</div></div>`
      :`<div class="app-empty">Tu carrito está vacío. Toca <b>+ Agregar</b> en varios platos para pedirlos todos juntos con un solo envío ($${b.fee}).</div>`;

    const menuHtml=`<div class="app-hero eats-hero"><small>MENÚ · ${esc(b.name)}</small><strong>${esc(b.foodType)}</strong><span>Envío único: $${b.fee} · Agrega todo lo que quieras al carrito.</span></div>`
      +`<div class="app-work-actions" style="margin-bottom:8px">`
      +`<button type="button" onclick="phoneRunAction(${idxDestHere})" style="${isHere?'outline:2px solid #f43f5e;font-weight:900':''}">📍 Recibir aquí${isHere?' ✓':''}</button>`
      +`<button type="button" onclick="phoneRunAction(${idxDestHome})" style="${!isHere?'outline:2px solid #f43f5e;font-weight:900':''}">🏠 Recibir en casa${!isHere?' ✓':''}</button>`
      +`</div>`
      +cartSummary
      +b.menu.map((id,i)=>{
        const qty=counts[id]||0;
        return `<div class="food-item"><div><strong>${esc(ITEMS[id].n)}${qty?` <span style="color:#fbbf24">×${qty}</span>`:''}</strong><small>$${ITEMS[id].c} c/u</small></div>`
          +(qty?`<button type="button" onclick="phoneRunAction(${i*2+1})">−</button>`:'')
          +`<button type="button" onclick="phoneRunAction(${i*2})">+ Agregar</button></div>`;
      }).join('')
      +`<div style="margin-top:8px"><button type="button" onclick="phoneRunAction(${idxBack})" style="width:100%">← Volver a locales</button></div>`;
    show({n:b.name,phone:1,phoneInline:1,o:()=>itemOps},`Menú de ${b.name}`,menuHtml);
    return '';
  },

  openDeliveryApp(){
    const ph=this.ensure();
    const bizList=this.getDeliveryBusinesses();
    const activeOrders=ph.foodOrders.filter(o=>!o.collected&&o.status!=='cancelado');
    const ops=[];
    const ready=activeOrders.filter(o=>o.status==='en_puerta');
    ready.forEach(o=>{
      ops.push([`📦 Recoger pedido en la puerta (#${o.id} · ${o.bizName})`,()=>{toast(this.collectFoodOrder(o.id).msg);this.openDeliveryApp();return ''}]);
    });
    bizList.forEach(b=>{
      ops.push([`${b.open?'🟢':'🔴'} ${b.name} (${b.foodType} · envío $${b.fee})`,()=>{
        if(!b.open)return `${b.name} está cerrado (${b.openH}:00–${b.closeH}:00).`;
        return this.openDeliveryBizMenu(b.id);
      }]);
    });
    const job=ph.deliveryJob,order=job.order,offset=ops.length;
    const run=role=>{toast(this.workAsCourier(role).msg);this.openDeliveryApp();return ''};
    const actions=order
      ?[[order.picked?'Entregar a '+order.client:'Recoger en '+order.store,()=>run(order.role)],
        ['Cancelar pedido',()=>{this.clearCourier(job);this.openDeliveryApp();return 'Pedido cancelado.'}]]
      :[['🛵 Reparto local ($30 + propina)',()=>run('independiente')],['📦 Paquetería ($34 + propina)',()=>run('paquetes')]];
    ops.push(...actions);
    const html=`<div class="app-hero eats-hero"><small>COMIDA Y REPARTIDORES</small><strong>¿Qué se come hoy?</strong><span>Arma tu carrito en cualquier local y recibe todo junto con un solo envío.</span></div>`
      +`<div class="app-stat-row"><span>💵 Efectivo <b>$${S.m}</b></span><span>⚡ Energía <b>${Math.round(S.e||0)}%</b></span><span>🛵 Entregas <b>${ph.deliveryJob.completed||0}</b></span></div>`
      +`<div class="id-section-title">Tus pedidos</div>`
      +(activeOrders.length?activeOrders.map(o=>{const idx=ready.indexOf(o);const destLb=o.destProp==='ubicacion_actual'?'Tu ubicación':(o.destLabel||o.destProp||'Vivienda');return `<div class="app-order"><span>🥡</span><div><strong>${esc(o.bizName)} (${o.items.length} art.)</strong><small>#${esc(o.id)} · ${esc(o.status)} · ${o.courierName?`Repartidor: ${esc(o.courierName)} · `:''}${esc(destLb)} · ${Math.ceil(o.remainingMins)} min</small></div>${idx>=0?`<button type="button" onclick="phoneRunAction(${idx})">Recoger</button>`:''}</div>`}).join(''):'<div class="app-empty">Sin pedidos activos. Elige un local para empezar.</div>')
      +`<div class="id-section-title">Locales <span>${bizList.filter(b=>b.open).length} abiertos</span></div>`
      +bizList.map((b,i)=>`<button class="app-restaurant" type="button" onclick="phoneRunAction(${ready.length+i})"><span>🍽️</span><div><strong>${esc(b.name)}</strong><small>${esc(b.foodType)} · Envío $${b.fee}</small></div><b class="${b.open?'open':''}">${b.open?'Abierto':'Cerrado'}</b></button>`).join('')
      +`<div class="id-section-title">Repartos · Rep. ${job.rep||10} · ${order?'Pedido para '+esc(order.client)+' · $'+(order.pay+order.tip):'5% energía al recoger'}</div><div class="app-work-actions">${actions.map(([label],i)=>`<button type="button" onclick="phoneRunAction(${offset+i})">${esc(label)}</button>`).join('')}</div>`;
    show({n:'CeroEats',phone:1,phoneInline:1,o:()=>ops},'Comida y entregas en Isla Cero.',html);
  },

  openOnlineShopApp(){
    const ph=this.ensure();
    const pending=ph.onlineOrders.filter(o=>!o.delivered&&o.status!=='cancelado');
    const accts=typeof bankAccounts==='function'?bankAccounts():{cero:Boolean(S.banks&&S.banks.cero>0),coop:Boolean(S.banks&&S.banks.coop>0)};
    const bankBalance=(accts.cero?(S.banks&&S.banks.cero||0):0)+(accts.coop?(S.banks&&S.banks.coop||0):0);
    const bankLabel=accts.cero&&accts.coop?'Bancos':accts.coop?'Cooperativa Sur':accts.cero?'Banco de Cero':'Sin cuenta';
    const ops=[];
    const ready=pending.filter(o=>o.status==='en_reparto'||(S.d||1)>=o.etaDay);
    ready.forEach(o=>{
      ops.push([`✅ Recibir paquete en puerta: ${o.name} (#${o.id})`,()=>{toast(this.receiveOnlinePackage(o.id).msg);this.openOnlineShopApp();return ''}]);
    });
    ONLINE_CATALOG.forEach(c=>{
      ops.push([`🛒 ${c.name} — $${c.price} (+$12 envío · ${c.minDays}-${c.maxDays}d)`,()=>{toast(this.placeOnlineOrder(c.id).msg);this.openOnlineShopApp();return ''}]);
    });
    const html=`<div class="app-hero shop-hero"><small>TIENDA EN LÍNEA · ENVÍOS A TU VIVIENDA</small><strong>Lo que necesitas, hasta tu puerta.</strong><span>Consulta proveedores, tiempos reales de envío y recibe tus paquetes en puerta.</span></div>`
      +`<div class="app-stat-row"><span>🏦 ${esc(bankLabel)} <b>$${bankBalance}</b></span><span>💵 Efectivo <b>$${S.m}</b></span></div>`
      +`<div class="id-section-title">Mis pedidos <span>${pending.length} en camino</span></div>`
      +(pending.length?pending.map(o=>{const idx=ready.indexOf(o);return `<div class="app-order"><span>📦</span><div><strong>${esc(o.name)}</strong><small>#${esc(o.id)} · ${esc(o.supplier||'Proveedor')} · ${esc(o.status)} · Entrega día ${o.etaDay}</small></div>${idx>=0?`<button type="button" onclick="phoneRunAction(${idx})">Recibir</button>`:''}</div>`}).join(''):'<div class="app-empty">Todavía no tienes paquetes en camino.</div>')
      +`<div class="id-section-title">Catálogo <span>${ONLINE_CATALOG.length} artículos</span></div><div class="app-product-grid">${ONLINE_CATALOG.map((c,i)=>`<button type="button" onclick="phoneRunAction(${ready.length+i})"><span>📦</span><strong>${esc(c.name)}</strong><b>$${c.price}</b><small>${esc(c.supplier||'Envío')} · +$12 · ${c.minDays}–${c.maxDays}d</small></button>`).join('')}</div>`;
    show({n:'CeroShop',phone:1,phoneInline:1,o:()=>ops},'Compras con entrega en Isla Cero.',html);
  },

  // =========================================================================
  // PERSONALIZACIÓN DE HOGAR, POSICIONAMIENTO 3D DE MUEBLES Y HUD INTELIGENTE RDR2
  // =========================================================================
  decorMode:{active:false,propId:'casa_barrio',itemId:'',itemName:'',kind:'appliance',color:'#38bdf8',w:1.1,d:0.8,h:1.0},
  hudState:{mode:'smart',wakeMo:5,wakeLoc:5,wakeVitals:5,wakeOb:5,lastM:-1,lastDebt:-1,lastHp:-1,lastH:-1,lastE:-1,lastY:-1,lastThirst:-1,lastIll:'',lastDist:'',lastInBld:'',lastWanted:0},

  wakeHud(sec){
    const until=(typeof tm==='number'?tm:0)+(sec||4.5);
    this.hudState.wakeMo=Math.max(this.hudState.wakeMo,until);
    this.hudState.wakeLoc=Math.max(this.hudState.wakeLoc,until);
    this.hudState.wakeVitals=Math.max(this.hudState.wakeVitals,until);
    this.hudState.wakeOb=Math.max(this.hudState.wakeOb,until);
    if(typeof document!=='undefined'&&document.body&&document.body.classList){
      ['hud-sleep','hud-hide-mo','hud-hide-loc','hud-hide-vitals','hud-hide-ob'].forEach(c=>document.body.classList.remove(c));
    }
  },

  wakeTopHud(sec){
    const st=this.hudState,until=(typeof tm==='number'?tm:0)+(sec||5);
    st.wakeMo=Math.max(st.wakeMo,until);st.wakeLoc=Math.max(st.wakeLoc,until);st.wakeOb=Math.max(st.wakeOb,until);
    if(typeof document!=='undefined'&&document.body&&document.body.classList)document.body.classList.remove('hud-hide-mo','hud-hide-loc','hud-hide-ob');
  },

  wakeVitalsHud(sec){
    this.hudState.wakeVitals=Math.max(this.hudState.wakeVitals,(typeof tm==='number'?tm:0)+(sec||5));
    if(typeof document!=='undefined'&&document.body&&document.body.classList)document.body.classList.remove('hud-hide-vitals');
  },

  setHudMode(mode){
    const ph=this.ensure();
    ph.hudMode=mode==='always'?'always':'smart';
    this.hudState.mode=ph.hudMode;
    if(ph.hudMode==='always')this.wakeHud(9999);
    else this.wakeHud(3.5);
    return ph.hudMode;
  },

  smartHudTick(){
    const ph=this.ensure();
    const st=this.hudState;
    if(ph.hudMode)st.mode=ph.hudMode;
    const cl=typeof document!=='undefined'&&document.body&&document.body.classList;
    if(!cl)return;
    if(st.mode==='always'){
      ['hud-sleep','hud-hide-mo','hud-hide-loc','hud-hide-vitals','hud-hide-ob'].forEach(c=>cl.remove(c));
      $('hudTopPeek').hidden=true;$('hudNeedsPeek').hidden=true;
      return;
    }
    const now=typeof tm==='number'?tm:0;
    const inB=(typeof inBld!=='undefined'&&inBld&&inBld.int)?inBld.int.id:'';
    const dNow=typeof curDist==='string'?curDist:'';
    // Cada micro-HUD despierta independientemente solo cuando su dato cambia
    const currentDebt=this.totalDebt();
    if(S.m!==st.lastM||currentDebt!==st.lastDebt){st.lastM=S.m;st.lastDebt=currentDebt;st.wakeMo=Math.max(st.wakeMo,now+4.2)}
    if(dNow!==st.lastDist||inB!==st.lastInBld||(S.wanted||0)!==st.lastWanted){
      st.lastDist=dNow;st.lastInBld=inB;st.lastWanted=S.wanted||0;
      st.wakeLoc=Math.max(st.wakeLoc,now+4.5);st.wakeOb=Math.max(st.wakeOb,now+4.5);
    }
    if(Math.round(S.hp)!==st.lastHp||Math.abs(S.h-st.lastH)>=3||Math.abs(S.e-st.lastE)>=5||Math.abs(S.y-st.lastY)>=4||Math.abs(S.thirst-st.lastThirst)>=4||(S.ill||'')!==st.lastIll){
      st.lastHp=Math.round(S.hp);st.lastH=S.h;st.lastE=S.e;st.lastY=S.y;st.lastThirst=S.thirst;st.lastIll=S.ill||'';
      st.wakeVitals=Math.max(st.wakeVitals,now+5);
    }
    const inCombat=typeof COMBAT!=='undefined'&&(COMBAT.live.active||COMBAT.live.aiming);
    const critLoc=(S.wanted>0)||(S.jail>0)||(typeof riding!=='undefined'&&!!riding)||(this.decorMode&&this.decorMode.active);
    const showMo=now<st.wakeMo;
    const showLoc=critLoc||(now<st.wakeLoc);
    const showVitals=inCombat||(now<st.wakeVitals)||(typeof PLAYER_LIFE!=='undefined'&&PLAYER_LIFE.urgent());
    const showOb=(S.wanted>0)||(S.jail>0)||(now<st.wakeOb);
    cl.toggle('hud-hide-mo',!showMo);
    cl.toggle('hud-hide-loc',!showLoc);
    cl.toggle('hud-hide-vitals',!showVitals);
    cl.toggle('hud-hide-ob',!showOb);
    cl.toggle('hud-sleep',!showMo&&!showLoc&&!showVitals&&!showOb);
    $('hudTopPeek').hidden=showMo&&showLoc;
    $('hudNeedsPeek').hidden=showVitals;
  },

  syncHomeBuilding(){
    const ph=this.ensure();
    if(typeof B==='undefined')return;
    const hb=B.find(b=>b.int&&b.int.id==='casa_barrio');
    if(!hb){this.syncRegionalHomeBuildings(ph);return;}
    // Actualizar nombre dinámico del edificio: nunca "Casa en Venta" si ya es tuya o de un jugador en tu sala multijugador
    const mpHomeOwner=typeof MP_LOCAL!=='undefined'?MP_LOCAL.remoteHomeOwner('casa_barrio'):null;
    hb.n=(S.home&&S.home.ownBarrio)?`🏡 Casa de ${S.playerName||'Alex'}`:mpHomeOwner?`🏡 Casa de ${mpHomeOwner.name} (Visita)`:'Casa en Venta · Barrio Sur';
    // Aplicar personalización de paredes y piso guardada
    ph.homeDecor=ph.homeDecor||{casa_barrio:{wc:'#fef3c7',fl:'wood',placed:[]}};
    if(!ph.homeDecor.casa_barrio)ph.homeDecor.casa_barrio={wc:'#fef3c7',fl:'wood',placed:[]};
    const dec=ph.homeDecor.casa_barrio;
    hb.int.wc=dec.wc||'#fef3c7';
    hb.int.fl=dec.fl||'wood';
    // Sincronizar muebles/electrodomésticos colocados por el jugador como estaciones 3D reales en ST y hb.int.st
    if(typeof ST!=='undefined'){
      for(let i=ST.length-1;i>=0;i--)if(ST[i].customDecor&&ST[i].b===hb)ST.splice(i,1);
      hb.int.st=hb.int.st.filter(s=>!s.customDecor);
      (dec.placed||[]).forEach(item=>{
        const stObj={
          k:item.k||'table',n:item.name,i:`Objeto personalizado colocado en tu hogar (${item.itemId}).`,
          x:item.x,z:item.z,w:item.w||1.1,d:item.d||0.8,h:item.h||0.95,c:item.c||'#38bdf8',rot:item.rot||0,
          sol:1,b:hb,customDecor:1,decorUid:item.uid,screenHome:'casa_barrio',homeItemId:item.itemId,
          o:()=>[
            ...(typeof HOME!=='undefined'?HOME.decorActions('casa_barrio',item):[]),
            [`📐 Mover ${item.name} a otra posición`,()=>{this.startDecorPlace('casa_barrio',item.itemId,item.name,item.c,item.k,item.w,item.d,item.h,{decorUid:item.uid,ignoreUid:item.uid,origRot:item.rot||0});return ''}],
            [`📦 Guardar ${item.name} en almacenamiento`,()=>{const r=this.removeDecorItem('casa_barrio',item.uid,false);toast(r.msg);return ''}]
          ]
        };
        hb.int.st.push(stObj);
        ST.push(stObj);
      });
    }
    if(typeof HOME!=='undefined'&&typeof HOME.syncGroundHomeObjects==='function'){
      HOME.syncGroundHomeObjects('casa_barrio');
      for(const p of Object.values(S.homeSys?.props||{})){
        if(p.id!=='casa_barrio'&&p.role==='owner'&&p.furnished===false)HOME.stripStarterFurniture(p.id);
      }
      for(const [id,prop] of Object.entries(S.homeSys?.props||{})){
        if(this.isRegionalDecorHome(id)&&prop.placed?.length)HOME.syncGroundHomeObjects(id);
      }
    }
    if(typeof FLOORS!=='undefined'&&ph.homeDecor){
      ['cuarto_p2','casa_barrio','apto_ciudad'].forEach(fid=>{
        const fl=FLOORS[fid],dc=ph.homeDecor[fid];
        if(!fl||!dc)return;
        if(dc.wc)fl.wc=dc.wc;
        if(dc.fl)fl.fl=dc.fl;
        fl.st=fl.st.filter(s=>!s.customDecor);
        (dc.placed||[]).forEach(item=>{
          if(item.inFloor!==fid)return;
          fl.st.push({
            k:item.k||'table',n:item.name,x:item.x,z:item.z,w:item.w||1.1,d:item.d||0.8,h:item.h||0.95,c:item.c||'#38bdf8',rot:item.rot||0,
            sol:1,customDecor:1,decorUid:item.uid,screenHome:fid,homeItemId:item.itemId,pieChip:'📐 Mueble colocado',
            o:()=>[
              ...(typeof HOME!=='undefined'?HOME.decorActions(fid,item):[]),
              [`📐 Mover ${item.name}`,()=>{this.startDecorPlace(fid,item.itemId,item.name,item.c,item.k,item.w,item.d,item.h,{decorUid:item.uid,ignoreUid:item.uid,origRot:item.rot||0});return ''},'pri'],
              [`📦 Guardar ${item.name}`,()=>{const r=this.removeDecorItem(fid,item.uid,false);toast(r.msg);return ''}]
            ]
          });
        });
      });
    }
    this.syncRegionalHomeBuildings(ph);
  },

  isRegionalDecorHome(id){
    return ['casa_lomas','condo_ensanche'].includes(id)||
      (typeof HOME_PROPERTIES_DEF!=='undefined'&&!!HOME_PROPERTIES_DEF[id]?.groundHome);
  },

  syncRegionalHomeBuildings(ph=this.ensure()){
    if(typeof B==='undefined')return;
    for(const pid of Object.keys(ph.homeDecor||{}).filter(this.isRegionalDecorHome)){
      const b=B.find(item=>item.int&&item.int.id===pid),dec=ph.homeDecor&&ph.homeDecor[pid];
      if(!b||!dec)continue;
      if(dec.wc)b.int.wc=dec.wc;
      if(dec.fl)b.int.fl=dec.fl;
      const old=b.int.st.filter(item=>item.regionalDecor);
      for(const item of old){
        if(typeof ST!=='undefined'){const at=ST.indexOf(item);if(at>=0)ST.splice(at,1)}
        if(typeof MOBJ!=='undefined'){const at=MOBJ.indexOf(item);if(at>=0)MOBJ.splice(at,1)}
        if(typeof CO!=='undefined'&&item._collisionRect){const at=CO.indexOf(item._collisionRect);if(at>=0)CO.splice(at,1)}
      }
      b.int.st=b.int.st.filter(item=>!item.regionalDecor);
      for(const item of dec.placed||[]){
        const o={k:item.k||'table',n:item.name||item.itemId,i:'Mueble de tu propiedad.',
          x:item.x,z:item.z,w:item.w||1,d:item.d||.8,h:item.h||.9,c:item.c||'#64748b',rot:item.rot||0,
          sol:1,b,customDecor:1,regionalDecor:1,decorUid:item.uid,screenHome:pid,homeItemId:item.itemId,
          o:()=>[...(typeof HOME!=='undefined'?HOME.decorActions(pid,item):[]),
            [`📐 Mover ${item.name||item.itemId}`,()=>{this.startDecorPlace(pid,item.itemId,item.name||item.itemId,item.c,item.k,item.w,item.d,item.h,{decorUid:item.uid,ignoreUid:item.uid,origRot:item.rot||0});return ''}],
            ['Guardar mueble',()=>{const r=this.removeDecorItem(pid,item.uid,false);return r.msg||`${item.name} guardado.`}]]};
        b.int.st.push(o);
        if(typeof ST!=='undefined')ST.push(o);
        if(typeof MOBJ!=='undefined')MOBJ.push(o);
        if(typeof CO!=='undefined'){
          const rect=[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2];
          rect.modelOwner=o;o._collisionRect=rect;CO.push(rect);
        }
      }
    }
  },

  setHomeTheme(propId,wc,fl){
    const ph=this.ensure();
    ph.homeDecor=ph.homeDecor||{};
    if(!ph.homeDecor[propId])ph.homeDecor[propId]={wc:'#fef3c7',fl:'wood',placed:[]};
    if(wc)ph.homeDecor[propId].wc=wc;
    if(fl)ph.homeDecor[propId].fl=fl;
    this.syncHomeBuilding();
    save();
    return {ok:true,msg:'🎨 Estilo de tu hogar actualizado y guardado.'};
  },

  getOwnedDecorables(propId){
    const list=[];
    const catMap={
      smart_tv:{n:'📺 Smart TV 4K',k:'tv',c:'#0f172a',w:1.15,d:0.45,h:1.05},
      abanico_pedestal:{n:'🌀 Abanico Pedestal',k:'fan',c:'#38bdf8',w:0.65,d:0.65,h:1.35},
      aire_acondicionado:{n:'❄️ Aire Acondicionado',k:'ac_unit',c:'#e2e8f0',w:1.0,d:0.42,h:1.65},
      microondas:{n:'🍲 Horno Microondas',k:'stove',c:'#94a3b8',w:0.62,d:0.48,h:0.82},
      sofa_sala:{n:'🛋️ Sofá Modular',k:'sofa',c:'#ea580c',w:1.9,d:0.9,h:0.55},
      escritorio:{n:'🖥️ Escritorio Home Office',k:'desk',c:'#78350f',w:1.35,d:0.75,h:0.88},
      licuadora:{n:'🥤 Licuadora',k:'counter',c:'#14b8a6',w:0.48,d:0.45,h:0.82},
      freidora_aire:{n:'🍟 Freidora de Aire',k:'stove',c:'#334155',w:0.52,d:0.48,h:0.82}
    };
    const seen=new Set();
    // 1. Botellón y Tanque de Gas en mochila listos para colocar en 3D
    if(Array.isArray(S.inv)&&S.inv.includes('botellon_agua')){
      seen.add('botellon_agua');
      list.push({id:'botellon_agua',n:'💧 Botellón de Agua 3D (de mochila)',k:'water_jug',c:'#38bdf8',w:.55,d:.55,h:1.34,fromInv:1});
    }
    if(Array.isArray(S.inv)&&S.inv.includes('tanque_gas')){
      seen.add('tanque_gas');
      list.push({id:'tanque_gas',n:'🔥 Tanque de Gas GLP 3D (de mochila)',k:'gas_cylinder',c:'#ea580c',w:.52,d:.52,h:1.06,fromInv:1});
    }
    // 2. Artículos pendientes en el almacén de Mi Vivienda (S.homeSys.storage)
    if(S.homeSys&&Array.isArray(S.homeSys.storage)){
      S.homeSys.storage.forEach((s,idx)=>{
        if(!s)return;
        if(propId&&s.propId&&s.propId!==propId)return;
        const itemId=s.itemId||s.id;
        if(!itemId)return;
        const hCat=typeof HOME_CATALOG!=='undefined'&&HOME_CATALOG[itemId];
        const vis=typeof HOME!=='undefined'&&typeof HOME.itemVisualMeta==='function'?HOME.itemVisualMeta(itemId):null;
        const fallback=catMap[itemId];
        const meta=s.decor|| (hCat&&vis?{n:hCat.n,k:vis.k,c:vis.c,w:vis.w,d:vis.d,h:vis.h}:fallback||{n:itemId,k:'table',c:'#38bdf8',w:1.0,d:0.75,h:0.9});
        list.push(Object.assign({id:itemId,storageIdx:idx},meta));
        seen.add(itemId);
      });
    }
    // 3. Electrodomésticos heredados (S.appliances) que aún no estén en la lista
    if(S.appliances){
      const legToHome={ventilador:'abanico_pedestal',ac:'aire_acondicionado',tv:'smart_tv',microondas:'microondas',licuadora:'licuadora',freidora_aire:'freidora_aire'};
      Object.keys(S.appliances).forEach(k=>{
        if(!S.appliances[k])return;
        const mapped=catMap[k]?k:legToHome[k];
        if(mapped&&catMap[mapped]&&!seen.has(mapped)){
          seen.add(mapped);
          list.push(Object.assign({id:mapped},catMap[mapped]));
        }
      });
    }
    return list;
  },

  startDecorPlace(propId,itemId,itemName,color,k,w,d,h,extra){
    closeDlg();
    const meta=extra||{};
    this.decorMode={
      active:true,
      propId:propId||'casa_barrio',
      itemId,
      itemName:itemName||itemId,
      color:color||'#38bdf8',
      k:k||'table',
      w:Number.isFinite(w)&&w>0?w:1.1,
      d:Number.isFinite(d)&&d>0?d:0.8,
      h:Number.isFinite(h)&&h>0?h:0.95,
      rot:Number.isFinite(meta.origRot)?((meta.origRot%360)+360)%360:0,
      storageIdx:meta.storageIdx,
      fromInv:!!meta.fromInv,
      homePlacedUid:meta.homePlacedUid||'',
      decorUid:meta.decorUid||'',
      bizId:meta.bizId||'',
      bizEqId:meta.bizEqId||'',
      ignoreUid:meta.ignoreUid||''
    };
    this.wakeHud(12);
    toast(`📐 Modo Colocación 3D: muévete donde quieras poner ${this.decorMode.itemName}, pulsa Acción/E para instalar (R rotar · Esc cancelar).`);
    return {ok:true};
  },

  rotateDecor(){
    if(!this.decorMode.active)return;
    const tmp=this.decorMode.w;this.decorMode.w=this.decorMode.d;this.decorMode.d=tmp;
    this.decorMode.rot=((this.decorMode.rot||0)+90)%360;
    toast(`🔄 Rotado ${this.decorMode.rot}° (${this.decorMode.w}×${this.decorMode.d}m)`);
  },

  cancelDecorPlace(){
    this.decorMode.active=false;
    toast('Modo posicionamiento cancelado.');
  },

  previewDecorPos(){
    const px=pl.x+(pl.fx||1)*1.15,pz=pl.z+(pl.fm==='b'?-0.8:pl.fm==='f'?0.8:0);
    const mw=this.decorMode.w||1.1,md=this.decorMode.d||0.8;
    const ignoreUid=this.decorMode.ignoreUid||'';
    const isSelf=s=>!!(ignoreUid&&(s.placedUid===ignoreUid||s.decorUid===ignoreUid));
    if(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','casa_barrio','apto_ciudad','casa_extra','casa_bano'].includes(upFloor.id)){
      const hw=upFloor.w/2,hd=upFloor.d/2;
      const inB=(px-mw/2>-hw+0.35)&&(px+mw/2<hw-0.35)&&(pz-md/2>-hd+0.35)&&(pz+md/2<hd-0.55);
      const allObjs=(upFloor.st||[]).concat(typeof HOME!=='undefined'?HOME.floorObjects(upFloor.id):[]);
      const partition=(upFloor.walls||[]).some(([x0,z0,x1,z1])=>
        px+mw/2>x0&&px-mw/2<x1&&pz+md/2>z0&&pz-md/2<z1);
      const hit=partition||allObjs.some(s=>s.sol&&!isSelf(s)&&Math.abs(px-s.x)<(mw+(s.w||1))*0.48&&Math.abs(pz-s.z)<(md+(s.d||1))*0.48);
      const blkDoor=Math.abs(px)<1.4&&pz>hd-1.8;
      return {x:+px.toFixed(2),z:+pz.toFixed(2),inFloor:upFloor.id,valid:inB&&!hit&&!blkDoor,reason:!inB?'Fuera de los límites del cuarto':hit?'Choca con otro mueble':blkDoor?'No bloquees la salida':''};
    }
    const targetBld=typeof B!=='undefined'?(this.decorMode.bizId
      ?B.find(b=>b&&b.int&&(b.businessId===this.decorMode.bizId||b.int.id===this.decorMode.propId))
      :B.find(b=>b&&b.int&&b.int.id===(this.decorMode.propId||'casa_barrio'))):null;
    if(!targetBld)return {x:px,z:pz,valid:false,reason:'Debes estar dentro del local o vivienda'};
    const inBounds=(px-mw/2>targetBld.x-targetBld.w/2+0.35)&&(px+mw/2<targetBld.x+targetBld.w/2-0.35)&&(pz-md/2>targetBld.z-targetBld.d/2+0.35)&&(pz+md/2<targetBld.z+targetBld.d/2-0.45);
    const localX=px-targetBld.x,localZ=pz-targetBld.z;
    const doorway=typeof WSD!=='undefined'&&WSD.INT?WSD.INT.doorForBuilding(targetBld).clearanceBox:null;
    const blocksDoor=doorway
      ?localX+mw/2>doorway.x0&&localX-mw/2<doorway.x1&&localZ+md/2>doorway.z0&&localZ-md/2<doorway.z1
      :Math.abs(localX)<1.25&&localZ>targetBld.d/2-1.45;
    const partition=(targetBld.int.walls||[]).some(([x0,z0,x1,z1])=>
      px+mw/2>x0&&px-mw/2<x1&&pz+md/2>z0&&pz-md/2<z1);
    const hit=partition||(targetBld.int&&Array.isArray(targetBld.int.st)?targetBld.int.st:[]).some(s=>s.sol&&!isSelf(s)&&Math.abs(px-s.x)<(mw+(s.w||1))*0.46&&Math.abs(pz-s.z)<(md+(s.d||1))*0.46);
    return {x:+px.toFixed(2),z:+pz.toFixed(2),lx:+(px-targetBld.x).toFixed(2),lz:+(pz-targetBld.z).toFixed(2),valid:inBounds&&!blocksDoor&&!hit,reason:!inBounds?'Fuera de los límites interiores':blocksDoor?'No bloquees la puerta de entrada':hit?'Choca con otro mueble':''};
  },

  confirmDecorPlace(){
    if(!this.decorMode.active)return {ok:false,msg:'No estás en modo posicionamiento.'};
    const pv=this.previewDecorPos();
    if(!pv.valid)return {ok:false,msg:`❌ Posición inválida: ${pv.reason}.`};
    const ph=this.ensure();
    const pid=pv.inFloor||this.decorMode.propId||'casa_barrio';
    const rot=this.decorMode.rot||0;
    const groundHome=typeof HOME_PROPERTIES_DEF!=='undefined'&&HOME_PROPERTIES_DEF[pid]?.groundHome;
    if(groundHome&&!HOME.canEnter(pid).ok)return {ok:false,msg:'Ya no tienes acceso a esta vivienda.'};
    const regional=this.isRegionalDecorHome(pid)&&!groundHome;
    // 1. Mover libremente un equipo ya instalado en un negocio
    if(this.decorMode.bizId&&this.decorMode.bizEqId&&typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.setEquipmentWorldPos==='function'){
      const res=BIZ_ECO.setEquipmentWorldPos(this.decorMode.bizId,this.decorMode.bizEqId,pv.x,pv.z,rot);
      this.decorMode.active=false;
      if(typeof anm==='function')anm(pl,'hammer',1.2);
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
      return Object.assign({x:pv.x,z:pv.z},res);
    }
    // 2. Mover libremente un mueble/electrodoméstico ya instalado de HOME (pr.placed)
    if(this.decorMode.homePlacedUid&&typeof HOME!=='undefined'&&typeof HOME.setPlacedWorldPos==='function'){
      const res=HOME.setPlacedWorldPos(pid,this.decorMode.homePlacedUid,pv.x,pv.z,rot);
      this.decorMode.active=false;
      if(typeof anm==='function')anm(pl,'hammer',1.2);
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
      return Object.assign({x:pv.x,z:pv.z},res);
    }
    // 2b. Mover libremente un mueble personalizado ya colocado (ph.homeDecor[pid].placed) sin eliminarlo antes de confirmar
    if(this.decorMode.decorUid){
      ph.homeDecor=ph.homeDecor||{};
      const origPid=this.decorMode.propId||pid;
      const srcDec=ph.homeDecor[origPid];
      const srcList=srcDec&&Array.isArray(srcDec.placed)?srcDec.placed:null;
      const idx=srcList?srcList.findIndex(x=>x.uid===this.decorMode.decorUid):-1;
      if(idx>=0){
        const existing=srcList[idx];
        existing.x=pv.x;
        existing.z=pv.z;
        existing.w=this.decorMode.w;
        existing.d=this.decorMode.d;
        existing.h=this.decorMode.h;
        existing.rot=rot;
        existing.inFloor=pv.inFloor||'';
        if(origPid!==pid){
          srcList.splice(idx,1);
          if(!ph.homeDecor[pid])ph.homeDecor[pid]={wc:'#fef3c7',fl:'wood',placed:[]};
          ph.homeDecor[pid].placed.push(existing);
        }
        this.decorMode.active=false;
        this.syncHomeBuilding();
        if(typeof save==='function')save();
        if(typeof anm==='function')anm(pl,'hammer',1.2);
        if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
        return {ok:true,uid:existing.uid,x:pv.x,z:pv.z,msg:`📐 Moviste ${existing.name||this.decorMode.itemName} a (${pv.x}, ${pv.z}).`};
      }
    }
    // 3. Colocar o mover libremente el Botellón de Agua 3D
    if(!regional&&this.decorMode.itemId==='botellon_agua'&&typeof placeBotellonAtHome==='function'){
      this.decorMode.active=false;
      const msg=placeBotellonAtHome(pid,{x:pv.x,z:pv.z});
      this.syncHomeBuilding();
      if(typeof anm==='function')anm(pl,'use',1.0);
      return {ok:true,x:pv.x,z:pv.z,msg};
    }
    // 4. Colocar o mover libremente el Tanque de Gas GLP 3D
    if(!regional&&this.decorMode.itemId==='tanque_gas'&&typeof placeGasTankAtHome==='function'){
      this.decorMode.active=false;
      const msg=placeGasTankAtHome(pid,{x:pv.x,z:pv.z});
      this.syncHomeBuilding();
      if(typeof anm==='function')anm(pl,'use',1.0);
      return {ok:true,x:pv.x,z:pv.z,msg};
    }
    // 5. Instalar un objeto guardado en S.homeSys.storage directamente en pr.placed con su coordenada exacta
    const storedEntry=Number.isInteger(this.decorMode.storageIdx)&&S.homeSys&&Array.isArray(S.homeSys.storage)?S.homeSys.storage[this.decorMode.storageIdx]:null;
    if(!regional&&storedEntry&&!storedEntry.decor&&(!groundHome||HOME_CATALOG[this.decorMode.itemId])&&typeof HOME!=='undefined'&&typeof HOME.placeStoredItemAtWorldPos==='function'){
      const res=HOME.placeStoredItemAtWorldPos(this.decorMode.storageIdx,pid,pv.x,pv.z,rot);
      if(!res.ok&&groundHome)return res;
      if(res.ok){
        this.decorMode.active=false;
        if(typeof anm==='function')anm(pl,'hammer',1.2);
        if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
        return Object.assign({x:pv.x,z:pv.z},res);
      }
    }
    ph.homeDecor=ph.homeDecor||{};
    if(!ph.homeDecor[pid])ph.homeDecor[pid]={wc:'#fef3c7',fl:'wood',placed:[]};
    const uid=`dec_${ph.nextSeq++}`;
    ph.homeDecor[pid].placed.push({
      uid,itemId:this.decorMode.itemId,name:this.decorMode.itemName,inFloor:pv.inFloor||'',
      k:this.decorMode.k,c:this.decorMode.color,x:pv.x,z:pv.z,w:this.decorMode.w,d:this.decorMode.d,h:this.decorMode.h,rot,on:1
    });
    if(storedEntry&&Number.isInteger(this.decorMode.storageIdx)&&S.homeSys&&Array.isArray(S.homeSys.storage))S.homeSys.storage.splice(this.decorMode.storageIdx,1);
    if(regional&&this.decorMode.fromInv&&Array.isArray(S.inv)){
      const at=S.inv.indexOf(this.decorMode.itemId);if(at>=0)S.inv.splice(at,1);
    }
    this.decorMode.active=false;
    this.syncHomeBuilding();
    save();
    if(typeof anm==='function')anm(pl,'hammer',1.2);
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,uid,x:pv.x,z:pv.z,msg:`✅ Instalaste ${this.decorMode.itemName} en 3D en (${pv.x}, ${pv.z}).`};
  },

  removeDecorItem(propId,uid,silent,opts){
    const ph=this.ensure();
    const pid=propId||'casa_barrio';
    const dec=ph.homeDecor&&ph.homeDecor[pid];
    if(!dec||!Array.isArray(dec.placed))return {ok:false,msg:'No encontrado.'};
    const idx=dec.placed.findIndex(x=>x.uid===uid);
    if(idx<0)return {ok:false,msg:'Objeto no encontrado.'};
    const rem=dec.placed.splice(idx,1)[0];
    const storeToHome=(opts&&opts.store!==undefined)?!!opts.store:!silent;
    if(storeToHome&&typeof HOME!=='undefined'&&typeof HOME.ensure==='function'){
      const h=HOME.ensure();
      if(h&&Array.isArray(h.storage)){
        h.storage.push({
          itemId:rem.itemId,
          propId:pid,
          boughtD:S.d||1,
          decor:{
            n:rem.name||rem.itemId,
            k:rem.k||'table',
            c:rem.c||'#38bdf8',
            w:Number.isFinite(rem.w)&&rem.w>0?rem.w:1.1,
            d:Number.isFinite(rem.d)&&rem.d>0?rem.d:0.8,
            h:Number.isFinite(rem.h)&&rem.h>0?rem.h:0.95
          }
        });
      }
    }
    this.syncHomeBuilding();
    if(storeToHome&&typeof save==='function')save();
    return {ok:true,removed:rem,stored:storeToHome,msg:silent?'':`📦 Guardaste ${rem.name} en tu almacenamiento.`};
  },

  openHomeDesignDlg(propId,tab='colocar',notice=''){
    const ph=this.ensure();
    const pid=propId||(typeof HOME!=='undefined'?HOME.activePropId():'casa_barrio');
    const curTab=tab||'colocar';
    const dec=(ph.homeDecor&&ph.homeDecor[pid])||{wc:'#fef3c7',fl:'wood',placed:[]};
    const owned=this.getOwnedDecorables(pid);
    const quickCatalog=[
      {id:'mesa_madera',n:'Mesa de Madera',p:25,k:'table',c:'#b45309',w:1.2,d:0.9,h:0.75},
      {id:'sofa_sala',n:'Sofá Caribeño',p:55,k:'sofa',c:'#ea580c',w:1.9,d:0.9,h:0.55},
      {id:'abanico_pie',n:'Abanico de Pie',p:30,k:'fan',c:'#e2e8f0',w:0.65,d:0.65,h:1.45},
      {id:'tv_hogar',n:'Televisor LED',p:65,k:'tv',c:'#0f172a',w:1.1,d:0.45,h:0.85},
      {id:'pecera_dec',n:'Pecera Decorativa',p:40,k:'betta_tank',c:'#0ea5e9',w:1.2,d:0.65,h:1.1},
      {id:'lampara_pie',n:'Lámpara de Pie LED',p:42,k:'lamp',c:'#fde68a',w:0.45,d:0.45,h:1.62}
    ];
    const themes=[
      {lb:'Crema Cálido · Piso Madera',wc:'#fef3c7',fl:'wood',ic:'🪵'},
      {lb:'Azul Costero · Piso Cerámica',wc:'#dbeafe',fl:'tile',ic:'🧱'},
      {lb:'Blanco Moderno · Piso Mármol',wc:'#f8fafc',fl:'marble',ic:'🏛️'},
      {lb:'Terracota Caribe · Piso Terracota',wc:'#fed7aa',fl:'terracotta',ic:'🌴'},
      {lb:'Verde Salvia · Piso Cerámica',wc:'#dcfce7',fl:'tile',ic:'🌿'},
      {lb:'Gris Urbano · Piso Concreto',wc:'#e2e8f0',fl:'concrete',ic:'🏢'},
      {lb:'Blanco Clásico · Piso Ajedrez',wc:'#f1f5f9',fl:'check',ic:'♟️'}
    ];
    let listHtml='';
    if(curTab==='colocar'){
      listHtml=owned.length
        ?owned.map((it,i)=>`<div class="store-entry"><button type="button" class="store-product" data-dec-place="${i}"><span class="store-icon" aria-hidden="true">📐</span><span class="store-copy"><strong>${esc(it.n)}</strong><small>Coloca este artículo físicamente en el espacio 3D (R rotar · E confirmar)</small></span><span class="store-price">Colocar 3D</span></button></div>`).join('')
        :`<div class="store-notice">No tienes muebles pendientes en almacén o mochila. Compra en el Catálogo Rápido o en la Tienda Residencial.</div>`;
    }else if(curTab==='temas'){
      listHtml=themes.map((t,i)=>`<div class="store-entry"><button type="button" class="store-product${dec.wc===t.wc&&dec.fl===t.fl?' on':''}" data-dec-theme="${i}"><span class="store-icon" aria-hidden="true">${t.ic}</span><span class="store-copy"><strong>${esc(t.lb)}</strong><small>Piso ${esc(t.fl)} · Pared ${esc(t.wc)}</small></span><span class="store-price">${dec.wc===t.wc&&dec.fl===t.fl?'Activo':'Aplicar'}</span></button></div>`).join('');
    }else{
      listHtml=quickCatalog.map((it,i)=>`<div class="store-entry"><button type="button" class="store-product" data-dec-quick="${i}"><span class="store-icon" aria-hidden="true">🛋️</span><span class="store-copy"><strong>${esc(it.n)}</strong><small>Compra y entra directo al modo de posicionamiento 3D</small></span><span class="store-price">$${it.p}</span></button></div>`).join('')
        +`<div class="store-entry"><button type="button" class="store-product" data-dec-homeshop><span class="store-icon" aria-hidden="true">🏬</span><span class="store-copy"><strong>Abrir Tienda Residencial Completa</strong><small>Inversor, botellón, clima, seguridad, limpieza y mobiliario</small></span><span class="store-price">Ver todo</span></button></div>`;
    }
    const html=`<div class="storefront"><div class="store-hero"><small>DISEÑO 3D DEL HOGAR · ${esc(pid)}</small><strong>Pisos, Paredes y Mobiliario 3D</strong><span>Posiciona cualquier artículo comprado en 3D y cambia el acabado de tu vivienda.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>📐 Listos: ${owned.length}</b><b>🏠 Colocados: ${(dec.placed||[]).length}</b><b>Piso: ${esc(dec.fl)}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-tabs" role="tablist"><button type="button" role="tab" aria-selected="${curTab==='colocar'}" class="${curTab==='colocar'?'on':''}" data-dec-tab="colocar">📐 Colocar 3D (${owned.length})</button><button type="button" role="tab" aria-selected="${curTab==='temas'}" class="${curTab==='temas'?'on':''}" data-dec-tab="temas">🎨 Paredes y Pisos</button><button type="button" role="tab" aria-selected="${curTab==='rapido'}" class="${curTab==='rapido'?'on':''}" data-dec-tab="rapido">🛒 Catálogo Rápido</button></div>`
      +`<div class="store-list"><button type="button" class="store-product" data-interior-editor><span class="store-icon">🗺️</span><span class="store-copy"><strong>Editor de interior · vista cenital</strong><small>Selecciona habitaciones, cambia acabados y arrastra o gira muebles en subceldas de 0,25 m.</small></span><span class="store-price">Abrir</span></button>${listHtml}</div>`
      +`<button type="button" class="store-back" data-dec-back>← Volver a Mi Vivienda</button></div>`;
    show({n:'🎨 Personalizar y Amueblar Hogar 3D',modal:1,o:()=>[]},'Personaliza pisos y paredes y posiciona tus artículos en 3D.',html);
    if(typeof document==='undefined')return;
    const editorButton=document.querySelector('#dv [data-interior-editor]');
    if(editorButton)editorButton.addEventListener('click',()=>{if(typeof INTERIOR_EDITOR!=='undefined')INTERIOR_EDITOR.open(pid)});
    document.querySelectorAll('#dv [data-dec-tab]').forEach(btn=>btn.addEventListener('click',()=>this.openHomeDesignDlg(pid,btn.dataset.decTab)));
    document.querySelectorAll('#dv [data-dec-place]').forEach(btn=>btn.addEventListener('click',()=>{
      const it=owned[Number(btn.dataset.decPlace)];if(!it)return;
      if(typeof INTERIOR_EDITOR!=='undefined')return INTERIOR_EDITOR.open(pid,it);
      this.startDecorPlace(pid,it.id,it.n,it.c,it.k,it.w,it.d,it.h,{storageIdx:it.storageIdx,fromInv:it.fromInv});
    }));
    document.querySelectorAll('#dv [data-dec-theme]').forEach(btn=>btn.addEventListener('click',()=>{
      const th=themes[Number(btn.dataset.decTheme)];if(!th)return;
      const r=this.setHomeTheme(pid,th.wc,th.fl);toast(r.msg);this.openHomeDesignDlg(pid,'temas',r.msg);
    }));
    document.querySelectorAll('#dv [data-dec-quick]').forEach(btn=>btn.addEventListener('click',()=>{
      const it=quickCatalog[Number(btn.dataset.decQuick)];if(!it)return;
      if(S.m<it.p){const msg=`Necesitas $${it.p} para comprar ${it.n}.`;toast(msg);this.openHomeDesignDlg(pid,'rapido',msg);return}
      if(typeof INTERIOR_EDITOR!=='undefined')return INTERIOR_EDITOR.open(pid,{...it,price:it.p});
      S.m-=it.p;this.startDecorPlace(pid,it.id,it.n,it.c,it.k,it.w,it.d,it.h);
    }));
    const hs=document.querySelector('#dv [data-dec-homeshop]');
    if(hs)hs.addEventListener('click',()=>{if(typeof HOME!=='undefined')HOME.openShopDlg('clima',false,pid);else this.openOnlineShopApp()});
    const back=document.querySelector('#dv [data-dec-back]');
    if(back)back.addEventListener('click',()=>{if(typeof HOME!=='undefined')HOME.openMyHomeDlg(pid);else closeDlg()});
  },

  drawWorldOverlay(ctx){
    if(!ctx||typeof P!=='function')return;
    // 1. Marcador visual 3D flotante sobre repartidores activos en PD para que SIEMPRE sean visibles
    if(typeof PD!=='undefined'){
      for(const q of PD){
        if(!q||q.gone||!q.deliveryOrderId)continue;
        const sp=P(q.x,q.z);
        if(sp){
          ctx.save();
          // Pequeña moto roja de reparto junto al repartidor
          ctx.fillStyle='#e11d48';ctx.fillRect(sp[0]+sp[2]*0.45,sp[1]-sp[2]*0.42,sp[2]*0.85,sp[2]*0.34);
          ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(sp[0]+sp[2]*0.6,sp[1]-sp[2]*0.06,sp[2]*0.16,0,Math.PI*2);ctx.arc(sp[0]+sp[2]*1.15,sp[1]-sp[2]*0.06,sp[2]*0.16,0,Math.PI*2);ctx.fill();
          // Etiqueta brillante flotante encima del repartidor
          const tag='🛵 DELIVERY AQUÍ';
          ctx.font='900 11px system-ui';ctx.textAlign='center';
          const tw=ctx.measureText(tag).width+12;
          const ty=sp[1]-sp[2]*2.45;
          ctx.fillStyle='rgba(225,29,72,0.92)';ctx.fillRect(sp[0]-tw/2,ty-13,tw,18);
          ctx.fillStyle='#fff';ctx.fillText(tag,sp[0],ty);
          ctx.restore();
        }
      }
    }
    // 2. Vista previa 3D fantasma en Modo Posicionamiento de Muebles/Electrodomésticos
    if(this.decorMode&&this.decorMode.active){
      const pv=this.previewDecorPos();
      const sp=P(pv.x,pv.z);
      if(sp){
        const bw=Math.max(24,sp[2]*(this.decorMode.w||1.1)),bh=Math.max(20,sp[2]*(this.decorMode.h||0.95));
        ctx.save();
        ctx.fillStyle=pv.valid?'rgba(52,211,153,0.45)':'rgba(244,63,94,0.48)';
        ctx.strokeStyle=pv.valid?'#34d399':'#f43f5e';ctx.lineWidth=2.5;
        ctx.fillRect(sp[0]-bw/2,sp[1]-bh,bw,bh);
        ctx.strokeRect(sp[0]-bw/2,sp[1]-bh,bw,bh);
        ctx.font='800 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';
        ctx.fillText(pv.valid?`[E] Colocar ${this.decorMode.itemName}`:`✖ ${pv.reason}`,sp[0],sp[1]-bh-8);
        ctx.restore();
      }
    }
  },

  hasHomeExpansion(propId){
    const pid=propId||'casa_barrio';
    const pr=S.homeSys&&S.homeSys.props&&S.homeSys.props[pid];
    if(!pr)return false;
    return (Array.isArray(pr.expansions)&&pr.expansions.length>0)||(Array.isArray(pr.rooms)&&pr.rooms.length>4);
  },

  syncSavedVehicles(){
    if(typeof VH==='undefined'||!S.vehPos)return;
    VH.forEach(v=>{
      const sv=v&&v.t&&S.vehPos[v.t];
      if(sv&&typeof sv.x==='number'&&typeof sv.z==='number'){
        v.x=sv.x;v.z=sv.z;if(sv.ax)v.ax=sv.ax;if(sv.dir)v.dir=sv.dir;
      }
    });
  },

  parkOrSummonGarage(vehType){
    if(typeof VH==='undefined')return {ok:false,msg:'Sin vehículos disponibles.'};
    if(vehType==='moto'&&!S.moto)return {ok:false,msg:'Aún no has comprado una moto.'};
    if(vehType==='car'&&!S.car)return {ok:false,msg:'Aún no has comprado un carro.'};
    if(S.impound&&S.impound[vehType])return {ok:false,msg:`Tu ${vehType==='car'?'carro':'moto'} está incautado en la Comisaría.`};
    let v=VH.find(x=>x.t===vehType);
    if(!v){
      if(vehType==='moto'&&typeof spawnMoto==='function')spawnMoto();
      else if(vehType==='car'&&typeof spawnCar==='function')spawnCar();
      v=VH.find(x=>x.t===vehType);
    }
    if(!v)return {ok:false,msg:'No se pudo ubicar el vehículo.'};
    const slot={bici:{x:33.2,z:14.6},moto:{x:34.6,z:14.6},car:{x:36.4,z:14.8}}[vehType]||{x:35.0,z:14.6};
    v.x=slot.x;v.z=slot.z;v.ax='x';v.dir=1;v.down=false;
    S.vehPos=S.vehPos||{};S.vehPos[vehType]={x:v.x,z:v.z,ax:'x',dir:1};
    save();
    return {ok:true,msg:`🅿️ Tu ${v.n} quedó estacionado y guardado en tu Garaje Privado (${slot.x}, ${slot.z}).`};
  },

  openHomeGarageDlg(notice=''){
    const owned=[['bici','🛴 Patineta eléctrica (tuya)',1],['moto','🛵 Moto de plataforma',!!S.moto],['car','🚗 Carro',!!S.car]].filter(x=>x[2]);
    const vUnits=S.vehWorld&&S.vehWorld.units?Object.values(S.vehWorld.units).filter(u=>u.owner==='Jugador'):[];
    const html=`<div class="storefront"><div class="store-hero"><small>GARAJE PRIVADO · BARRIO SUR</small><strong>Marquesina de Tu Casa</strong><span>Estaciona o trae tus vehículos directamente frente a tu vivienda.</span><div class="store-balances"><b>🚘 Vehículos: ${owned.length + vUnits.length}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-list">${owned.map(([t,lb])=>{const v=typeof VH!=='undefined'?VH.find(x=>x.t===t):null;return `<div class="store-entry"><button type="button" class="store-product" data-gar-veh="${t}"><span class="store-icon" aria-hidden="true">🅿️</span><span class="store-copy"><strong>${esc(lb)}</strong><small>${v?`Ubicación actual (${Math.round(v.x)}, ${Math.round(v.z)})`:'Guardado en marquesina'}</small></span><span class="store-price">Traer aquí</span></button></div>`}).join('')}</div></div>`;
    show({n:'🅿️ Garaje Privado de Tu Casa',modal:1,o:()=>[]},'Estaciona y resguarda tus vehículos junto a tu casa en Barrio Sur.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-gar-veh]').forEach(btn=>btn.addEventListener('click',()=>{
      const r=this.parkOrSummonGarage(btn.dataset.garVeh);toast(r.msg);this.openHomeGarageDlg(r.msg);
    }));
  },

  // =========================================================================
  // AGENDA INTELIGENTE, CALENDARIO, NOTIFICACIONES Y PRÉSTAMOS (LEGALES / BARRIO)
  // =========================================================================
  loanOffers(){
    return [
      {id:'coop_micro',kind:'legal',lender:'Cooperativa Popular del Sur',bank:'coop',amount:250,rate:0.12,days:10,reqId:1,minScore:540,desc:'Microcrédito comunitario (12% · 10 días · depósito a Cooperativa).'},
      {id:'banco_personal',kind:'legal',lender:'Banco de Cero',bank:'cero',amount:600,rate:0.18,days:12,reqId:1,minScore:600,desc:'Préstamo personal bancario (18% · 12 días · depósito a Banco de Cero).'},
      {id:'banco_pyme',kind:'legal',lender:'Banco de Cero · PyME',bank:'cero',amount:1400,rate:0.16,days:16,reqId:1,minScore:660,desc:'Crédito empresarial (16% · 16 días · requiere historial excelente).'},
      {id:'barrio_mikey',kind:'barrio',lender:'Mikey (Préstamo de Barrio)',bank:'cash',amount:200,rate:0.35,days:5,reqId:0,minScore:0,desc:'Efectivo inmediato sin papeles (35% · 5 días · cobro estricto).'},
      {id:'barrio_gato',kind:'barrio',lender:'El Gato (Prestamista)',bank:'cash',amount:400,rate:0.40,days:6,reqId:0,minScore:0,desc:'Efectivo rápido sin banco (40% · 6 días · mora agresiva).'}
    ];
  },

  totalDebt(){
    const ph=this.ensure();
    const loansBal=(ph.loans||[]).filter(l=>l.status==='activo'||l.status==='mora').reduce((a,l)=>a+(l.remaining||0),0);
    return Math.max(0,Math.round((S.debt||0)+loansBal));
  },

  takeLoan(offerId){
    const ph=this.ensure();
    const off=this.loanOffers().find(x=>x.id===offerId);
    if(!off)return {ok:false,msg:'Oferta de préstamo no válida.'};
    const activeSame=(ph.loans||[]).some(l=>l.offerId===offerId&&(l.status==='activo'||l.status==='mora'));
    if(activeSame)return {ok:false,msg:`Ya tienes un préstamo activo con ${off.lender}. Págalo antes de solicitar otro.`};
    const hasDefault=(ph.loans||[]).some(l=>l.status==='mora');
    if(off.kind==='legal'){
      if(!S.idDoc)return {ok:false,msg:'❌ Los préstamos legales requieren Cédula Insular vigente (Comisaría).'};
      if(typeof bankAccounts==='function'&&!bankAccounts()[off.bank])return {ok:false,msg:'Abre primero una cuenta en la entidad que ofrece el préstamo.'};
      if((S.wanted||0)>0)return {ok:false,msg:'❌ Solicitud rechazada por alerta policial activa.'};
      if(hasDefault)return {ok:false,msg:'❌ Tienes un préstamo en mora. Regularízalo antes de pedir crédito legal.'};
      if((ph.creditScore||620)<off.minScore)return {ok:false,msg:`❌ Score crediticio insuficiente (${ph.creditScore||620}/${off.minScore}). Paga préstamos a tiempo para subir tu historial.`};
    }
    const totalDue=Math.round(off.amount*(1+off.rate));
    const dueDay=(S.d||1)+off.days;
    const lid=`ln_${S.d}_${ph.nextSeq++}`;
    const loan={
      id:lid,offerId:off.id,kind:off.kind,lender:off.lender,bank:off.bank,
      principal:off.amount,totalDue,remaining:totalDue,
      takenDay:S.d||1,dueDay,status:'activo',lateDays:0
    };
    ph.loans.push(loan);
    if(off.bank==='cash'){
      S.m=Math.round(((Number(S.m)||0)+off.amount)*100)/100;
      if(typeof syncCashState==='function')syncCashState();
    }else{
      this.payToBank({txId:`loan_disb_${lid}`,bank:off.bank,amount:off.amount,employer:off.lender,concept:`Desembolso préstamo #${lid}`});
    }
    if(typeof save==='function')save();
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');
    return {ok:true,loan,msg:`💳 Préstamo aprobado (${off.lender}): +$${off.amount} ${off.bank==='cash'?'en efectivo':`en ${off.bank}`}.\nTotal a pagar: $${totalDue} · Vence: Día ${dueDay}.`};
  },

  findLoanPayBank(loan,payAmt){
    const accts=typeof bankAccounts==='function'?bankAccounts():{cero:true,coop:true};
    const order=loan&&loan.bank==='coop'?['coop','cero']:loan&&loan.bank==='cero'?['cero','coop']:['coop','cero'];
    return order.find(bk=>accts[bk]&&S.banks&&((Number(S.banks[bk])||0)>=payAmt))||'';
  },

  payLoan(loanId,amount,method){
    const ph=this.ensure();
    if(typeof syncCashState==='function')syncCashState();
    const l=(ph.loans||[]).find(x=>x.id===loanId&&(x.status==='activo'||x.status==='mora'));
    if(!l)return {ok:false,msg:'Préstamo activo no encontrado.'};
    if(amount!==undefined&&(!Number.isFinite(Number(amount))||Number(amount)<=0))return {ok:false,msg:'Indica un monto válido para pagar.'};
    const rem=Math.max(0,Math.round((Number(l.remaining)||0)*100)/100);
    if(!(rem>0)){l.remaining=0;l.status='pagado';if(typeof save==='function')save();return {ok:false,msg:'Este préstamo ya está saldado.'};}
    const payAmt=Math.min(rem,Math.max(1,Math.round((amount===undefined?rem:Number(amount))*100)/100));
    const bankCandidate=this.findLoanPayBank(l,payAmt);
    const useBank=method==='bank'||(method!=='cash'&&((l.bank!=='cash'&&!!bankCandidate)||((Number(S.m)||0)<payAmt&&!!bankCandidate)));
    let paidFrom='efectivo';
    if(useBank){
      const bk=bankCandidate||(l.bank==='coop'?'coop':'cero');
      const accts=typeof bankAccounts==='function'?bankAccounts():{cero:true,coop:true};
      if(!accts[bk])return {ok:false,msg:'Necesitas una cuenta bancaria abierta para pagar desde el banco.'};
      if(!S.banks||(Number(S.banks[bk])||0)<payAmt)return {ok:false,msg:`Saldo insuficiente en ${bk} ($${(S.banks&&S.banks[bk])||0}).`};
      S.banks[bk]=Math.max(0,Math.round(((Number(S.banks[bk])||0)-payAmt)*100)/100);
      if(typeof syncBankTotal==='function')syncBankTotal();
      S.txLog=S.txLog||[];
      S.txLog.unshift({d:S.d||1,b:bk,t:`Pago préstamo ${l.lender}`,a:-payAmt});
      S.txLog=S.txLog.slice(0,20);
      paidFrom=bk==='coop'?'Cooperativa Sur':'Banco de Cero';
    }else{
      if((Number(S.m)||0)<payAmt)return {ok:false,msg:`Efectivo insuficiente ($${S.m}/${payAmt}).`};
      S.m=Math.max(0,Math.round(((Number(S.m)||0)-payAmt)*100)/100);
      if(typeof syncCashState==='function')syncCashState();
    }
    l.remaining=Math.max(0,Math.round((rem-payAmt)*100)/100);
    const npcLender=l.offerId==='barrio_mikey'?'Mikey':l.offerId==='barrio_gato'?'El Gato, empeñero':'';
    if(npcLender&&typeof findNpc==='function'){
      const npc=findNpc(npcLender);
      if(npc&&npc.L&&Number.isFinite(Number(npc.L.m)))npc.L.m=Math.round((Number(npc.L.m)+payAmt)*100)/100;
      if(typeof addR==='function')addR(npcLender,2);
    }
    if(l.remaining===0){
      const onTime=l.status!=='mora'&&(S.d||1)<=l.dueDay;
      l.status='pagado';
      if(l.kind==='legal')ph.creditScore=clamp((ph.creditScore||620)+(onTime?28:10),300,850);
      if(typeof save==='function')save();
      if(typeof AUDIO!=='undefined')AUDIO.play('mission_done');
      return {ok:true,paidOff:true,remaining:0,paidFrom,creditScore:ph.creditScore,msg:`✅ ¡Préstamo con ${l.lender} saldado por completo (${paidFrom})!${l.kind==='legal'?` Score crediticio: ${ph.creditScore}.`:''}`};
    }
    if(typeof save==='function')save();
    return {ok:true,paidOff:false,remaining:l.remaining,paidFrom,msg:`💵 Abonaste $${payAmt} a ${l.lender} (${paidFrom}). Saldo pendiente: $${l.remaining}.`};
  },

  processLoansDaily(){
    const ph=this.ensure();
    const today=S.d||1;
    for(const l of (ph.loans||[])){
      if(l.status!=='activo'&&l.status!=='mora')continue;
      if(today>l.dueDay){
        l.status='mora';
        l.lateDays=(l.lateDays||0)+1;
        const fee=Math.max(10,Math.round(l.remaining*(l.kind==='barrio'?0.14:0.06)));
        l.remaining+=fee;
        if(l.kind==='legal'){
          ph.creditScore=clamp((ph.creditScore||620)-25,300,850);
          if(typeof msg==='function')msg(l.lender,`⚠️ Préstamo #${l.id} en MORA (+$${fee} recargo · total $${l.remaining}).`);
        }else{
          const npcName=l.offerId==='barrio_gato'?'El Gato, empeñero':'Mikey';
          if(typeof addR==='function')addR(npcName,-8);
          if(typeof H==='function')H('g',-4);
          if(typeof msg==='function')msg(l.lender,`💢 Te pasaste de fecha con tu préstamo de barrio (+$${fee} mora · debes $${l.remaining}). Paga pronto.`);
        }
      }
    }
  },

  getAgenda(){
    const ph=this.ensure();
    const today=S.d||1,h=(S.t||420)/60;
    const items=[];
    // 1. Horarios de trabajo
    if(S.job){
      const activeNow=h>=6&&h<14;
      items.push({cat:'trabajo',prio:activeNow?9:6,day:today,time:'06:00–14:00',title:'🔧 Turno Taller de Chino',detail:activeNow?'Horario abierto ahora':'Disponible mañana desde las 06:00'});
    }
    // 2. Cursos e inscripciones activas
    if(S.edu&&S.edu.enrollments){
      Object.entries(S.edu.enrollments).forEach(([cid,en])=>{
        if(en&&en.status==='enrolled'){
          items.push({cat:'curso',prio:8,day:today,time:'18:00–21:00',title:`🎓 Clase activa: ${en.name||cid}`,detail:`Asistencia ${en.attended||0}/${en.reqAtt||3} · Instituto Técnico Cero`});
        }
      });
    }
    // 3. Misiones y encargos activos
    if(S.task)items.push({cat:'mision',prio:9,day:today,time:'Hoy',title:`🎯 Encargo: ${S.task.t}`,detail:`Recompensa +$${S.task.pay||0}`});
    if(S.camp&&S.camp.active){
      Object.entries(S.camp.active).forEach(([k,v])=>{
        if(v)items.push({cat:'mision',prio:7,day:today,time:'En curso',title:`📜 Misión: ${v.title||k}`,detail:v.step||'Sigue tu progreso en la isla'});
      });
    }
    // 4. Préstamos, deudas, alquiler y facturas
    if((S.debt||0)>0)items.push({cat:'finanzas',prio:((today-1)%7===4)?10:7,day:today,time:'Viernes',title:`💳 Deuda inicial con Mikey ($${S.debt})`,detail:`Abono semanal $20 (llevas $${S.paidW||0})`});
    (ph.loans||[]).filter(l=>l.status==='activo'||l.status==='mora').forEach(l=>{
      const left=l.dueDay-today;
      items.push({cat:'finanzas',prio:left<=1?10:7,day:l.dueDay,time:left<=0?'¡VENCIDO!':`En ${left}d (Día ${l.dueDay})`,title:`💳 Préstamo ${l.lender}: $${l.remaining}`,detail:l.status==='mora'?'En mora: paga cuanto antes':`Tipo: ${l.kind}`});
    });
    if(S.rent>0&&S.rent-today<=2)items.push({cat:'vivienda',prio:8,day:S.rent,time:`Día ${S.rent}`,title:'🏠 Vencimiento alquiler de cuarto',detail:S.rent<today?'Alquiler vencido ($45)':'Renueva por $45'});
    if((S.bill||0)>0)items.push({cat:'finanzas',prio:7,day:today,time:'Pendiente',title:`⚡ Recibo Consorcio Cero ($${S.bill})`,detail:'Págalo en la app Consorcio o desde Banco'});
    if((S.fiado||0)>0)items.push({cat:'finanzas',prio:6,day:today,time:'Colmado',title:`🧾 Fiado con Doña Rosa ($${S.fiado})`,detail:'Liquídalo en Colmado de Rosa para cuidar tu reputación'});
    if((S.medBill||0)>0)items.push({cat:'finanzas',prio:7,day:today,time:'Clínica',title:`🏥 Factura Clínica Consorcio ($${S.medBill})`,detail:'Puedes pagarla desde el Diario o en Clínica'});
    if(S.fiscal&&(S.fiscal.taxDue||0)>0)items.push({cat:'finanzas',prio:7,day:today,time:'Ayuntamiento',title:`🏛️ Contribución municipal ($${S.fiscal.taxDue})`,detail:'Evita recargos pagando en el Ayuntamiento'});
    // 4b. Préstamos que otros NPC te deben (cobrables en Banco)
    if(S.npcSocial&&Array.isArray(S.npcSocial.requests)){
      S.npcSocial.requests.filter(r=>r&&r.status==='accepted'&&r.loanRemaining>0).forEach(r=>{
        const left=(r.dueDay||today)-today;
        items.push({cat:'finanzas',prio:left<=0?8:6,day:r.dueDay||today,time:left<=0?'Cobro listo':`Día ${r.dueDay}`,title:`💵 ${r.npc} te debe $${r.loanRemaining}`,detail:'Cobra el préstamo desde Banco → Pagos a NPC'});
      });
    }
    // 4c. Promesas sociales pendientes de conversaciones profundas
    if(S.life&&S.life.knowledge){
      Object.entries(S.life.knowledge).forEach(([npcName,kn])=>{
        const list=kn&&kn.conversation&&Array.isArray(kn.conversation.commitments)?kn.conversation.commitments:[];
        list.filter(c=>c&&c.status==='pendiente').forEach(c=>{
          items.push({cat:'social',prio:7,day:c.day||today,time:`Desde Día ${c.day||today}`,title:`🤝 Promesa con ${npcName}`,detail:`Ayudar con ${c.concern||c.topic||'lo acordado'} (habla con ${npcName})`});
        });
      });
    }
    // 5. Pedidos y trámites con fecha
    (ph.onlineOrders||[]).filter(o=>!o.delivered&&o.status!=='cancelado').forEach(o=>{
      items.push({cat:'pedido',prio:6,day:o.etaDay,time:`Día ${o.etaDay}`,title:`📦 Paquete CeroShop: ${o.name}`,detail:`Estado: ${o.status}`});
    });
    if(S.combatSys&&S.combatSys.license&&S.combatSys.license.status==='pending'){
      items.push({cat:'tramite',prio:6,day:S.combatSys.license.reviewDay,time:`Día ${S.combatSys.license.reviewDay}`,title:'📋 Resolución Licencia Civil',detail:'Comisaría Metropolitana'});
    }
    // 6. Problemas regionales activos en los distritos de expansión
    if(typeof EXP_LIFE!=='undefined'&&EXP_LIFE.getActiveProblems){
      EXP_LIFE.getActiveProblems().forEach(pr=>{
        const dn=(typeof DINFO!=='undefined'&&DINFO[pr.district]&&DINFO[pr.district].n)||pr.district;
        items.push({cat:'mision',prio:8,day:today,time:dn,title:pr.title,detail:`Recompensa +$${pr.pay} · Visita ${dn}`});
      });
    }
    return items.sort((a,b)=>b.prio-a.prio);
  },

  tickSmartNotifications(){
    const ph=this.ensure();
    const today=S.d||1,hr=Math.floor((S.t||420)/60);
    const notifyOnce=(key,from,text)=>{
      if(ph.agendaNotified[key])return;
      ph.agendaNotified[key]=1;
      if(typeof msg==='function')msg(from,text);
    };
    if(S.job&&hr===6)notifyOnce(`job_${today}`,'📅 Agenda · Trabajo','Tu turno en Taller de Chino abre ahora (06:00–14:00).');
    if(S.edu&&S.edu.enrollments&&Object.values(S.edu.enrollments).some(e=>e&&e.status==='enrolled')&&hr===17){
      notifyOnce(`edu_${today}`,'📅 Agenda · Cursos','Recuerda: tus clases nocturnas en el Instituto Técnico empiezan a las 18:00.');
    }
    (ph.loans||[]).filter(l=>l.status==='activo'||l.status==='mora').forEach(l=>{
      const left=l.dueDay-today;
      if(left<=1)notifyOnce(`loan_${l.id}_${today}`,'📅 Agenda · Préstamo',left<=0?`⚠️ Tu préstamo con ${l.lender} ($${l.remaining}) vence HOY.`:`Recordatorio: mañana vence tu préstamo con ${l.lender} ($${l.remaining}).`);
    });
  },

  openAgendaApp(){
    const items=this.getAgenda();
    const hh=Math.floor((S.t||420)/60),mm=Math.floor((S.t||420)%60);
    const today=items.filter(it=>(it.day||S.d)===S.d),later=items.filter(it=>(it.day||S.d)>S.d),overdue=items.filter(it=>(it.day||S.d)<S.d);
    const rows=list=>list.map(it=>`<div class="agenda-item"><span class="agenda-dot"></span><div><small>${esc(it.time)}</small><strong>${esc(it.title)}</strong><span>${esc(it.detail)}</span></div></div>`).join('');
    const html=`<div class="agenda-hero"><small>${typeof dayN==='function'?dayN():''} · DÍA ${S.d}</small><strong>${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}</strong><span>${today.length?`${today.length} pendiente${today.length===1?'':'s'} para hoy`:'Tu día está libre por ahora'}</span></div>`
      +`<div class="id-section-title">Hoy</div>${today.length?rows(today):'<div class="app-empty">Sin tareas ni vencimientos para hoy.</div>'}`
      +`<div class="id-section-title">Vencidos</div>${overdue.length?rows(overdue):'<div class="app-empty">No hay pagos ni entregas vencidas.</div>'}`
      +`<div class="id-section-title">Próximamente</div>${later.length?rows(later):'<div class="app-empty">No hay eventos próximos registrados.</div>'}`;
    const ops=[];
    if(typeof appBanco==='function'&&((S.debt||0)>0||items.some(it=>it.cat==='finanzas')))ops.push(['🏦 Abrir Banco',()=>{appBanco();return ''}]);
    if(typeof appConsorcio==='function'&&(S.bill||0)>0)ops.push([`🏢 Pagar Consorcio ($${S.bill})`,()=>{appConsorcio();return ''}]);
    if(typeof this.openLoansDlg==='function'&&typeof this.totalDebt==='function'&&this.totalDebt()>0)ops.push([`💳 Ver Préstamos ($${this.totalDebt()})`,()=>{this.openLoansDlg();return ''}]);
    if(typeof menu==='function')ops.push(['📋 Abrir Diario',()=>{menu('hoy');return ''}]);
    show({n:'Agenda',phone:1,o:()=>ops},'Tus horarios, pagos, promesas y entregas.',html);
  },

  openLoansDlg(){
    const notice=arguments[0]||'';
    const ph=this.ensure();
    if(cur&&cur.phone&&!usePhoneContent('loans',3)){
      show({n:'💳 Centro de Préstamos · Sin Conexión',phone:1,o:()=>[['← Pantalla de Inicio',()=>{menu('home');return ''}]]},'📵 Consultar ofertas y saldos requiere 3 MB y conexión.');
      return;
    }
    const active=(ph.loans||[]).filter(l=>l.status==='activo'||l.status==='mora');
    const offers=this.loanOffers();
    const ops=[];
    const loanCards=[];
    if((S.debt||0)>0){
      const payCashIdx=ops.length;
      ops.push([`💵 Pagar deuda inicial con Mikey ($${S.debt})`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se realizó el pago.';const bk=typeof npcTransferBank==='function'?npcTransferBank(S.debt):'';const res=(S.m>=S.debt)?payDebt(S.debt):(bk?payMikeyDebtFromBank(bk,S.debt):payDebt(S.debt));toast(res);this.openLoansDlg(res);return ''}]);
      let partIdx=-1;
      if(S.debt>20){
        const part=Math.min(50,S.debt);
        partIdx=ops.length;
        ops.push([`💵 Abonar $${part} a deuda inicial con Mikey`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se realizó el abono.';const bk=typeof npcTransferBank==='function'?npcTransferBank(part):'';const res=(S.m>=part)?payDebt(part):(bk?payMikeyDebtFromBank(bk,part):payDebt(part));toast(res);this.openLoansDlg(res);return ''}]);
      }
      loanCards.push(`<div class="loan-card"><div><small>activo · Cuota semanal (viernes)</small><strong>Mikey (Deuda Inicial)</strong><b>$${S.debt} pendiente</b></div><div class="loan-actions"><button type="button" onclick="phoneRunAction(${payCashIdx})">Pagar todo</button>${partIdx>=0?`<button type="button" onclick="phoneRunAction(${partIdx})">Abonar $${Math.min(50,S.debt)}</button>`:''}</div></div>`);
    }
    active.forEach(l=>{
      const payIndex=ops.length;
      ops.push([`💵 Pagar total $${l.remaining} a ${l.lender}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se realizó el pago.';const res=this.payLoan(l.id,l.remaining).msg;toast(res);this.openLoansDlg(res);return ''}]);
      let partIndex=-1;
      if(l.remaining>50){partIndex=ops.length;ops.push([`💵 Abonar $50 a ${l.lender}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se realizó el abono.';const res=this.payLoan(l.id,50).msg;toast(res);this.openLoansDlg(res);return ''}])}
      loanCards.push(`<div class="loan-card"><div><small>${esc(l.status)} · Vence día ${l.dueDay}</small><strong>${esc(l.lender)}</strong><b>$${l.remaining} pendiente</b></div><div class="loan-actions"><button type="button" onclick="phoneRunAction(${payIndex})">Pagar todo</button>${partIndex>=0?`<button type="button" onclick="phoneRunAction(${partIndex})">Abonar $50</button>`:''}</div></div>`);
    });
    const offerCards=[];
    offers.forEach(o=>{
      const idx=ops.length;
      ops.push([`${o.kind==='legal'?'🏦':'🕶️'} Solicitar $${o.amount} · ${o.lender} (${Math.round(o.rate*100)}% · ${o.days}d)`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se envió la solicitud.';const res=this.takeLoan(o.id).msg;toast(res);this.openLoansDlg(res);return ''}]);
      offerCards.push(`<div class="loan-card"><div><small>${o.kind==='legal'?'CRÉDITO FORMAL':'CRÉDITO DE BARRIO'}</small><strong>${esc(o.lender)}</strong><b>$${o.amount} · ${Math.round(o.rate*100)}% · ${o.days} días</b></div><button type="button" onclick="phoneRunAction(${idx})">Solicitar</button></div>`);
    });
    const activeCount=active.length+((S.debt||0)>0?1:0);
    const noticeHtml=notice?`<div class="card" role="status" style="border-color:var(--ac);padding:8px 10px;font-size:12px">${esc(notice)}</div>`:'';
    const html=noticeHtml+`<div class="loan-hero"><small>PUNTUACIÓN CREDITICIA · ${ph.creditScore||620}</small><strong>$${this.totalDebt()}</strong><span>Deuda pendiente</span></div>`
      +`<div class="id-section-title">Mis préstamos <span>${activeCount} activos</span></div>${loanCards.length?loanCards.join(''):'<div class="app-empty">No tienes préstamos activos.</div>'}`
      +`<div class="id-section-title">Ofertas disponibles</div>${offerCards.length?offerCards.join(''):'<div class="app-empty">No hay ofertas para tu perfil en este momento.</div>'}`;
    show({n:'Préstamos',phone:1,phoneInline:1,o:()=>ops},'Tus préstamos y ofertas.',html);
  },

  // =========================================================================
  // VIGILANCIA DE ÁREAS PRIVADAS/TRASTIENDAS Y RESOLUTOR DE SOLAPAMIENTOS (0 OVERLAPS)
  // =========================================================================
  restrictedRules(){
    return {
      rosa_back:{owner:'Doña Rosa',minTrust:20,jobKey:'',label:'Trastienda de Colmado de Rosa',warn:'Doña Rosa te detiene: «¡Ey! ¿Para dónde vas? La trastienda es solo para gente de confianza.»'},
      taller_back:{owner:'Chino, mecánico',minTrust:20,jobKey:'job',label:'Altillo y Almacén de Taller de Chino',warn:'Chino te corta el paso: «Hermano, ahí arriba solo suben empleados del taller o panas de confianza.»'},
      hotel_p2:{owner:'Recepción Hotel Sol Dorado',minTrust:18,jobKey:'hotelPass',label:'Suite y Pasillo VIP del Hotel',warn:'Seguridad del Hotel te frena: «Acceso exclusivo para huéspedes registrados o personal autorizado.»'},
      consorcio_p2:{owner:'Elena, recepción',minTrust:15,jobKey:'ch2',label:'Piso 18 · Oficinas y Servidores Consorcio',warn:'Guardia Consorcio bloquea el ascensor: «Zona corporativa restringida. Sin credencial ni autorización no subes.»'}
    };
  },

  checkRestrictedFloor(floorId){
    const rule=this.restrictedRules()[floorId];
    if(!rule)return {allowed:true};
    const trust=typeof R==='function'?R(rule.owner):0;
    const hasJob=(rule.jobKey==='job'&&!!S.job)||(rule.jobKey==='ch2'&&(S.ch||1)>=2)||(rule.jobKey==='hotelPass'&&!!(S.st&&S.st.hotelPass>=S.d));
    if(trust>=rule.minTrust||hasJob)return {allowed:true,owner:rule.owner,reason:'autorizado'};
    return {allowed:false,owner:rule.owner,minTrust:rule.minTrust,trust,rule};
  },

  attemptStealthEntry(floorId){
    const chk=this.checkRestrictedFloor(floorId);
    if(chk.allowed){enterFloor(floorId,true);return {ok:true,caught:false,msg:'Entraste con autorización.'}}
    const hr=(S.t||420)/60;
    const nightBonus=(hr<6||hr>=21)?0.25:0;
    const maskBonus=S.mask?0.12:0;
    const stealthProb=clamp(0.32+nightBonus+maskBonus,0.15,0.75);
    if(Math.random()<stealthProb){
      enterFloor(floorId,true);
      toast(`🤫 Te colaste en ${chk.rule.label}. Si el dueño te ve, llamará a la policía.`);
      return {ok:true,caught:false,stealth:true,msg:`Te colaste sin ser visto en ${chk.rule.label}.`};
    }
    // Descubierto por el dueño / vigilante
    if(!S.mask&&typeof addR==='function')addR(chk.owner,-12);
    if(typeof H==='function'){H('g',-4);H('c',2)}
    if(typeof addCrime==='function')addCrime(1,`Intrusión en área privada (${chk.rule.label})`,45,false,!!S.mask);
    if(typeof CRIM!=='undefined'&&typeof CRIM.openCase==='function'){
      CRIM.openCase({type:'intrusion',district:typeof distAt==='function'?distAt(pl.x,pl.z):'barrio',targetName:chk.rule.label,suspect:S.mask?'Persona enmascarada':S.playerName||'Alex',evidence:[{type:'testigo',desc:`${chk.owner} te sorprendió intentando entrar sin permiso`,strength:0.7}],stolenValue:0});
    }
    return {ok:false,caught:true,msg:`🚨 ¡Te descubrió ${chk.owner}! «¡Fuera de aquí ahora mismo o llamo a la policía!» ${S.mask?'Rostro cubierto · sin identificar.':'(-12 relación · alerta policial).'}`};
  },

  openRestrictedDlg(floorId,chk){
    const r=chk.rule;
    const html=`<div class="card"><h4><span>🚫 Área Privada Vigilada</span><span>Confianza ${chk.trust}/${chk.minTrust}</span></h4>`
      +`<div style="font-size:11.5px">Propietario/Vigilancia: <b>${esc(chk.owner)}</b><br>${esc(r.warn)}</div></div>`;
    show({n:`🚫 Acceso Restringido · ${r.label}`,o:()=>[
      ['🙏 Disculparse y retirarse (sin problemas)',()=>{closeDlg();toast('Te retiras respetando el área privada.');return ''}],
      ['🤫 Intentar colarse en sigilo (riesgo de ser atrapado + policía)',()=>{const res=this.attemptStealthEntry(floorId);if(res.caught)return res.msg;return ''},'dng']
    ]},`${r.warn}\n\nPara entrar libremente necesitas confianza ≥ ${chk.minTrust} con ${chk.owner} o trabajar aquí.`,html);
  },

  // Resolutor geométrico definitivo: garantiza 0 solapamientos entre edificios en todo el mapa
  resolveBuildingOverlaps(){
    if(typeof B==='undefined'||!Array.isArray(B))return {removed:0,remaining:0};
    const isPriority=b=>!!(b&&(b.n||b.int));
    const kept=[];
    let removed=0;
    // 1. Mantener primero todos los edificios funcionales/nombrados y lotes
    const prioritized=B.slice().sort((a,b)=>(isPriority(b)?1:0)-(isPriority(a)?1:0));
    for(const cand of prioritized){
      const prio=isPriority(cand);
      const overlaps=kept.some(o=>{
        const dx=Math.abs(cand.x-o.x)-(cand.w+o.w)/2;
        const dz=Math.abs(cand.z-o.z)-(cand.d+o.d)/2;
        return dx<0.45&&dz<0.45;
      });
      if(!overlaps||prio){
        // Si es prioritario pero solapa con otro prioritario, ajustarlo suavemente solo si es un LOT
        if(overlaps&&prio&&cand.n&&cand.n.startsWith('LOT_')){
          cand.x+=4.5;
        }
        kept.push(cand);
      }else{
        removed++;
      }
    }
    B.length=0;
    kept.forEach(b=>B.push(b));
    return {removed,remaining:B.length};
  },

  // Ticks de simulación
  tick(dt){
    // Convertir dt de tiempo real a minutos de juego aproximados (~1 min/s de simulación activa)
    if(dt>0)this.advanceFoodOrders(dt*0.8);
    const order=S.phys?.deliveryJob?.order;
    if(order?.picked&&S.phone?.bat>0&&S.phone.missionRoute?.id===order.id){
      this.courierTimer=(this.courierTimer||0)+dt;
      if(this.courierTimer>=1){
        this.courierTimer=0;
        if(S.phone.data>0||phoneOnWifi())this.courierGps(order,true);
      }
    }
    this.tickSmartNotifications();
  },

  dailyTick(){
    const ph=this.ensure();
    const today=S.d||1;
    if(ph.lastDailyD===today)return;
    ph.lastDailyD=today;
    this.decayStorageDaily();
    this.advanceOnlineOrdersDaily();
    this.processLoansDaily();
    // Reparación y reposición de ATMs dañados o vacíos
    for(const atm of Object.values(ph.atms)){
      if(atm.status==='dañado'&&atm.repairDay&&today>=atm.repairDay){
        atm.status='operativo';atm.damaged=0;atm.alarmActive=0;atm.cashReserve=Math.round(atm.maxReserve*0.75);
      }else if(atm.status==='sin_efectivo'){
        atm.status='operativo';atm.cashReserve=atm.maxReserve;
      }
    }
    if(ph.inkStain&&ph.inkStain.active&&today>=ph.inkStain.untilDay){
      ph.inkStain.active=0;
    }
  }
};

PHYS.ensure();
PHYS.resolveBuildingOverlaps();
if(S.intro&&S.playerPos)PHYS.restorePlayerPosition();
PHYS.syncSavedVehicles();
PHYS.syncHomeBuilding();
PHYS.syncDoorCouriers();
