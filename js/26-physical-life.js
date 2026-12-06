// ISLA CERO — 26: SISTEMAS FÍSICOS DE PERSISTENCIA, CRAFTING, COCINA, NEVERAS, DELIVERY,
// TIENDA EN LÍNEA, ESTACIONAMIENTO INTELIGENTE Y CAJEROS ATM CON SEGURIDAD/TINTA (Fases 1–6)

const STORAGE_CAPS={
  cuarto_p2:{nevera:6,congelador:4,despensa:6,general:8},
  casa_barrio:{nevera:10,congelador:6,despensa:10,general:14},
  apto_ciudad:{nevera:14,congelador:10,despensa:14,general:20}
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
  {id:'on_pack_food',itemId:'arroz',kind:'grocery_pack',items:['arroz','platano','pollo','huevo'],name:'Canasta Familiar de Ingredientes (4 uds)',cat:'alimentos',supplier:'Distribuidora Sur',price:24,minDays:1,maxDays:2}
];

const ATM_DEFAULTS={
  atm_ciudad:{id:'atm_ciudad',name:'ATM Banco de Cero · Distrito Central',bank:'cero',district:'ciudad',x:21.2,z:-83.2,status:'operativo',cashReserve:1800,maxReserve:2400,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_barrio:{id:'atm_barrio',name:'ATM Cooperativa Sur · Barrio Sur',bank:'coop',district:'barrio',x:21.5,z:22.0,status:'operativo',cashReserve:950,maxReserve:1400,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_playa:{id:'atm_playa',name:'ATM Banco de Cero · Costa Dorada',bank:'cero',district:'playa',x:53.0,z:-86.5,status:'operativo',cashReserve:2100,maxReserve:2600,hasInkProtection:true,alarmActive:0,damaged:0,repairDay:0,history:[]},
  atm_puerto:{id:'atm_puerto',name:'ATM Cooperativa · Puerto Industrial',bank:'coop',district:'puerto',x:55.5,z:22.0,status:'operativo',cashReserve:1100,maxReserve:1600,hasInkProtection:false,alarmActive:0,damaged:0,repairDay:0,history:[]}
};

const PHYS={
  ensure(){
    if(!S.phys||typeof S.phys!=='object')S.phys=defaultPhys();
    const ph=S.phys;
    if(!ph.storages)ph.storages=defaultPhys().storages;
    ['cuarto_p2','casa_barrio','apto_ciudad'].forEach(fid=>{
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
    S.playerPos={
      x:+pl.x.toFixed(2),
      z:+pl.z.toFixed(2),
      fx:pl.fx||1,
      fm:pl.fm||'f',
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
    S.banks[bk]=(S.banks[bk]||0)+amt;
    if(typeof syncBankTotal==='function')syncBankTotal();
    ph.txIds[txId]={day:S.d||1,amount:amt,bank:bk,employer:o.employer||'Empleador',concept:o.concept||'Pago bancario'};
    S.txLog=S.txLog||[];
    S.txLog.unshift({
      id:txId,d:S.d||1,dw:typeof dayN==='function'?dayN():'Día',
      bk,op:'nomina_remota',amt,fee:0,
      employer:o.employer||'Cliente Remoto',
      concept:o.concept||'Transferencia bancaria',
      method:'banco'
    });
    if(S.txLog.length>40)S.txLog.length=40;
    return {ok:true,txId,bank:bk,amount:amt,balance:S.banks[bk]};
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
    const majorMods=['turbo','alarm','suspension','pintura','motor','transmision'];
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

  addFoodToStorage(fid,storageType,itemId,qty){
    const ph=this.ensure();
    const homeSt=ph.storages[fid];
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
    const entry={
      uid:`fd_${ph.nextSeq++}`,
      id:itemId,
      qty:count,
      boughtDay:S.d||1,
      shelfDays:this.baseShelfDays(itemId),
      ageDays:0,
      state:'fresco',
      storageType
    };
    homeSt[storageType].push(entry);
    return {ok:true,entry,msg:`Guardado ${it.n} (x${count}) en ${storageType}.`};
  },

  withdrawFoodFromStorage(fid,storageType,uid){
    const ph=this.ensure();
    const list=ph.storages[fid]&&ph.storages[fid][storageType];
    if(!list)return {ok:false,msg:'Almacenamiento no encontrado.'};
    const idx=list.findIndex(x=>x.uid===uid);
    if(idx<0)return {ok:false,msg:'Artículo no encontrado.'};
    const entry=list[idx];
    if(typeof addItem==='function'){
      const err=addItem(entry.id);
      if(err)return {ok:false,msg:err};
    }else S.inv.push(entry.id);
    if(entry.state==='vencido')S.foodFresh[entry.id]=0;
    else if(entry.state==='maduro')S.foodFresh[entry.id]=45;
    else S.foodFresh[entry.id]=100;
    if((entry.qty||1)>1)entry.qty--;
    else list.splice(idx,1);
    return {ok:true,entry,msg:`Retiraste ${(ITEMS[entry.id]||{n:entry.id}).n} (${entry.state}) a tu inventario.`};
  },

  decayStorageDaily(){
    const ph=this.ensure();
    for(const [fid,conts] of Object.entries(ph.storages)){
      const hasPwr=typeof homePower==='function'?homePower(fid):true;
      for(const [stType,list] of Object.entries(conts)){
        const mult=this.storageMult(stType,hasPwr);
        for(const item of list){
          const effShelf=Math.max(1,(item.shelfDays||3)*mult);
          item.ageDays=(item.ageDays||0)+1;
          const ratio=item.ageDays/effShelf;
          if(ratio>=1)item.state='vencido';
          else if(ratio>=0.65)item.state='maduro';
          else item.state='fresco';
        }
      }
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
      else S.inv.push(itemId);
    }
    S.foodFresh[itemId]=100;
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_buy');
    return {ok:true,msg:`🛒 Compraste ${it.n} (x${count}) en ${bizName||'Colmado'} por $${total}. Llévalo a tu nevera.`};
  },

  openStorageDlg(flId){
    const ph=this.ensure();
    const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
    const conts=ph.storages[fid]||ph.storages.cuarto_p2;
    const caps=STORAGE_CAPS[fid]||STORAGE_CAPS.cuarto_p2;
    const pwr=typeof homePower==='function'?homePower(fid):true;
    const renderSec=(k,lb)=>{
      const arr=conts[k]||[];
      const tot=arr.reduce((a,x)=>a+(x.qty||1),0);
      return `<div style="margin-top:5px"><b>${lb} (${tot}/${caps[k]})</b>: ${arr.length?arr.map(x=>`<span class="pill">${esc((ITEMS[x.id]||{n:x.id}).n)} x${x.qty||1} [${x.state}]</span>`).join(''):'<span style="color:var(--mut)">vacío</span>'}</div>`;
    };
    const html=`<div class="card"><h4><span>🧊 Almacenamiento Doméstico (${esc(fid)})</span><span>${pwr?'❄️ Con luz':'⚠️ Sin luz'}</span></h4>`
      +renderSec('nevera','🧊 Nevera')+renderSec('congelador','❄️ Congelador')+renderSec('despensa','🥫 Despensa')+`</div>`;
    const ops=[];
    ['nevera','congelador','despensa'].forEach(stType=>{
      (conts[stType]||[]).forEach(x=>{
        ops.push([`🎒 Retirar de ${stType}: ${(ITEMS[x.id]||{n:x.id}).n} [${x.state}]`,()=>{toast(this.withdrawFoodFromStorage(fid,stType,x.uid).msg);this.openStorageDlg(fid);return ''}]);
      });
    });
    const invFoods=[...new Set(S.inv.filter(id=>ITEMS[id]&&(ITEMS[id].food||['platano','arroz','pollo','salami','huevo'].includes(id))))];
    invFoods.forEach(id=>{
      ops.push([`🧊 Guardar en Nevera: ${ITEMS[id].n}`,()=>{
        const idx=S.inv.indexOf(id);if(idx<0)return 'No está en tu inventario.';
        const r=this.addFoodToStorage(fid,'nevera',id,1);
        if(r.ok)S.inv.splice(idx,1);
        toast(r.msg);this.openStorageDlg(fid);return '';
      }]);
      ops.push([`❄️ Guardar en Congelador: ${ITEMS[id].n}`,()=>{
        const idx=S.inv.indexOf(id);if(idx<0)return 'No está en tu inventario.';
        const r=this.addFoodToStorage(fid,'congelador',id,1);
        if(r.ok)S.inv.splice(idx,1);
        toast(r.msg);this.openStorageDlg(fid);return '';
      }]);
    });
    ops.push(['🍳 Ir a la Estufa / Cocina',()=>{craftDlg('cook','cocina');return ''}]);
    show({n:'🧊 Nevera, Congelador y Despensa',o:()=>ops},'Almacena alimentos con conservación diferenciada. Los productos vencidos no sirven para recetas frescas.',html);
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
      {id:'oasis',name:'Bar Playa Oasis',foodType:'Mariscos y Coco',x:84,z:-64,openH:9,closeH:23,fee:10,menu:['pescado','coco','refresco']}
    ];
    return base.map(b=>Object.assign({},b,{open:h>=b.openH&&h<b.closeH}));
  },

  homeDoorCoords(propId){
    if(propId==='apto_ciudad')return {x:-28,z:-84,label:'Residencial Mirador (Apto VIP)'};
    if(propId==='casa_barrio')return {x:28,z:15.2,label:'Casa Propia (Barrio Sur)'};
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
    const sp=order.parkSpotId?PARKING_SPOTS.find(s=>s.id===order.parkSpotId):null;
    const startX=sp&&Math.hypot(sp.x-order.doorX,sp.z-order.doorZ)<22?sp.x:clamp(order.doorX+5.5,-WSIZE+4,WSIZE-4);
    const startZ=sp&&Math.hypot(sp.x-order.doorX,sp.z-order.doorZ)<22?sp.z:clamp(order.doorZ+4.5,-WSIZE+4,WSIZE-4);
    const ped={
      x:startX,z:startZ,k:240+(order.id.length%20),c:'#e11d48',
      mv:1,fx:order.doorX>=startX?1:-1,sp:2.4,
      n:`🛵 ${order.courierName} (Delivery)`,
      deliveryOrderId:order.id,
      tg:{x:order.doorX,z:order.doorZ},
      cb:()=>{
        if(typeof anm==='function')anm(ped,'wave',2.4);
        if(typeof shout==='function')shout(ped,`¡Delivery de ${order.bizName}! ¡Aquí está tu pedido!`,4);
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
    if(typeof shout==='function')shout(ped,`¡Voy llegando con tu pedido de ${order.bizName}!`,3);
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
      if(ITEMS[id]&&ITEMS[id].perish)S.foodFresh[id]=100;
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

  // Trabajos de repartidor (restaurante, independiente, paquetes)
  workAsCourier(role){
    const ph=this.ensure();
    const valid=['restaurante','independiente','paquetes'];
    const r=valid.includes(role)?role:'independiente';
    if(S.e<15)return {ok:false,msg:'Estás demasiado cansado para hacer repartos.'};
    const pay=r==='paquetes'?34:r==='restaurante'?28:30;
    const tip=Math.round(3+Math.random()*9);
    const total=pay+tip;
    S.e=Math.max(0,S.e-14);
    ph.deliveryJob.role=r;
    ph.deliveryJob.completed++;
    ph.deliveryJob.earnings+=total;
    ph.deliveryJob.rep=clamp((ph.deliveryJob.rep||10)+2,0,100);
    // Pago según modalidad: paquetes/app depositan en banco o efectivo según tipo
    if(r==='paquetes'){
      this.payToBank({bank:'cero',amount:total,employer:'CeroLogística',concept:`Ruta de entrega de paquetes (${ph.deliveryJob.completed})`});
    }else{
      S.m+=total;
    }
    if(typeof adv==='function')adv(45,'work');
    return {ok:true,role:r,total,msg:`🛵 Entrega completada como repartidor (${r}): +$${total} (incluye $${tip} propina${r==='paquetes'?' · depositado en banco':''}).`};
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
    if(S.m<total&&(S.banks.cero||0)<total)return {ok:false,msg:`Necesitas $${total} (efectivo o cuenta Banco de Cero).`};
    if((S.banks.cero||0)>=total){S.banks.cero-=total;if(typeof syncBankTotal==='function')syncBankTotal()}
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
      if(typeof HOME!=='undefined'&&S.homeSys){
        S.homeSys.storage=S.homeSys.storage||[];
        S.homeSys.storage.push({id:o.itemId,boughtDay:S.d||1,fromOrder:o.id});
      }
      if(S.appliances&&o.kind==='appliance')S.appliances[o.itemId]=1;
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
    const bk=atm.bank||'cero';
    S.banks=S.banks||{cero:0,coop:0};
    const bal=S.banks[bk]||0;
    const amt=Math.max(0,Math.round(amount||0));

    if(op==='saldo'){
      return {ok:true,balance:bal,cashReserve:atm.cashReserve,msg:`🏦 Saldo en ${bk==='coop'?'Cooperativa Sur':'Banco de Cero'}: $${bal} · Efectivo en bolsillo: $${S.m}`};
    }
    if(op==='depositar'){
      if(amt<=0||S.m<amt)return {ok:false,msg:'Efectivo insuficiente para depositar.'};
      S.m-=amt;
      S.banks[bk]=bal+amt;
      atm.cashReserve=Math.min(atm.maxReserve,atm.cashReserve+amt);
      if(typeof syncBankTotal==='function')syncBankTotal();
      atm.history.unshift({d:S.d||1,op:'dep',amt});
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');
      return {ok:true,balance:S.banks[bk],cash:S.m,msg:`💵 Depositaste $${amt} en ${bk}. Nuevo saldo: $${S.banks[bk]}.`};
    }
    if(op==='retirar'){
      if(atm.cashReserve<=0){atm.status='sin_efectivo';return {ok:false,msg:'⚠️ Este ATM se quedó sin efectivo disponible.'}}
      if(amt<=0||bal<amt)return {ok:false,msg:`Saldo insuficiente en cuenta ($${bal}).`};
      if(atm.cashReserve<amt)return {ok:false,msg:`Este ATM solo dispone de $${atm.cashReserve} en billetes.`};
      S.banks[bk]=bal-amt;
      S.m+=amt;
      atm.cashReserve-=amt;
      if(atm.cashReserve<=0)atm.status='sin_efectivo';
      if(typeof syncBankTotal==='function')syncBankTotal();
      atm.history.unshift({d:S.d||1,op:'wdr',amt});
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');
      return {ok:true,balance:S.banks[bk],cash:S.m,msg:`💸 Retiraste $${amt}. Saldo restante: $${S.banks[bk]} · Efectivo: $${S.m}.`};
    }
    if(op==='transferir'){
      const dest=targetBank||(bk==='cero'?'coop':'cero');
      if(amt<=0||bal<amt)return {ok:false,msg:`Saldo insuficiente para transferir ($${bal}).`};
      S.banks[bk]=bal-amt;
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
    if(typeof addCrime==='function')addCrime(2,`Incidente criminal en ${atm.name}`,180,false);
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
      if(typeof H==='function'){H('c',8);H('p',-10)}
      return {ok:true,inkTriggered:false,usableCash:stolen,msg:`💰 Lograste extraer $${stolen} del ${atm.name} (reserva restante: $${atm.cashReserve}). Alarma activada y caso policial abierto.`};
    }
    return {ok:false,inkTriggered:false,usableCash:0,msg:`🚨 Fallaste el intento en ${atm.name}. El cajero quedó bloqueado, sonó la alarma y se abrió investigación policial.`};
  },

  openAtmDlg(atmId){
    const atm=this.getAtm(atmId);
    const bk=atm.bank||'cero';
    const bal=(S.banks&&S.banks[bk])||0;
    const html=`<div class="card"><h4><span>🏧 ${esc(atm.name)}</span><span>${atm.status==='operativo'?'🟢 Operativo':'🔴 '+esc(atm.status)}</span></h4>`
      +`<div style="font-size:11.5px">Cuenta (${bk==='coop'?'Cooperativa Sur':'Banco de Cero'}): <b>$${bal}</b> · Efectivo: <b>$${S.m}</b><br>Reserva ATM: <b>$${atm.cashReserve}</b> · Protección tinta: <b>${atm.hasInkProtection?'🎨 Activa':'Estándar'}</b></div></div>`;
    const ops=[
      ['📊 Consultar saldo',()=>this.atmOperation(atm.id,'saldo').msg],
      ['💸 Retirar $50',()=>this.atmOperation(atm.id,'retirar',50).msg],
      ['💸 Retirar $100',()=>this.atmOperation(atm.id,'retirar',100).msg],
      ['💵 Depositar $50',()=>this.atmOperation(atm.id,'depositar',50).msg],
      ['🔁 Transferir $50 a otra cuenta',()=>this.atmOperation(atm.id,'transferir',50).msg],
      ['🏦 Abrir panel completo de Banco',()=>{bankDlg(bk);return ''}],
      ['⚠️ Manipular / Forzar ATM (actividad criminal)',()=>this.atmCrimeAttempt(atm.id,'forzar').msg]
    ];
    show({n:`🏧 ${atm.name}`,o:()=>ops},'Operaciones bancarias conectadas a tu cuenta real.',html);
  },

  // Apps del teléfono: CeroEats (Delivery) y CeroShop (Tienda Online)
  openDeliveryApp(){
    const ph=this.ensure();
    const bizList=this.getDeliveryBusinesses();
    const activeOrders=ph.foodOrders.filter(o=>!o.collected&&o.status!=='cancelado');
    const html=`<div class="card"><h4><span>🛵 CeroEats · Pedidos a Domicilio</span><span>💵 $${S.m}</span></h4>`
      +(activeOrders.length?activeOrders.map(o=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd)"><b>#${esc(o.id)} · ${esc(o.bizName)}</b> — <b>${esc(o.status)}</b> (${Math.ceil(o.remainingMins)}m)</div>`).join(''):'<div style="color:var(--mut)">Sin pedidos activos.</div>')+`</div>`;
    const ops=[];
    activeOrders.filter(o=>o.status==='en_puerta').forEach(o=>{
      ops.push([`📦 Recoger pedido en la puerta (#${o.id} · ${o.bizName})`,()=>{toast(this.collectFoodOrder(o.id).msg);this.openDeliveryApp();return ''}]);
    });
    bizList.forEach(b=>{
      ops.push([`${b.open?'🟢':'🔴'} ${b.name} (${b.foodType} · envío $${b.fee})`,()=>{
        if(!b.open)return `${b.name} está cerrado (${b.openH}:00–${b.closeH}:00).`;
        const homeId=(typeof upFloor!=='undefined'&&upFloor&&['cuarto_p2','casa_barrio','apto_ciudad'].includes(upFloor.id))?upFloor.id:(S.home&&S.home.ownBarrio?'casa_barrio':S.home&&S.home.ownApto?'apto_ciudad':'cuarto_p2');
        show({n:`🛵 Menú · ${b.name}`,o:()=>[
          ...b.menu.map(id=>[`📍 Pedir aquí (${ITEMS[id].n} · $${ITEMS[id].c + b.fee})`,()=>{toast(this.placeFoodOrder(b.id,[id],'ubicacion_actual').msg);this.openDeliveryApp();return ''}]),
          ...b.menu.map(id=>[`🏠 Pedir a mi vivienda (${ITEMS[id].n} · $${ITEMS[id].c + b.fee})`,()=>{toast(this.placeFoodOrder(b.id,[id],homeId).msg);this.openDeliveryApp();return ''}]),
          ['← Volver a CeroEats',()=>{this.openDeliveryApp();return ''}]
        ]},`Elige si quieres recibir tu pedido de ${b.name} en tu ubicación actual o en la puerta de tu vivienda.`);
        return '';
      }]);
    });
    ops.push(['🛵 Trabajar como Repartidor Independiente (+$30+propina)',()=>this.workAsCourier('independiente').msg]);
    ops.push(['📦 Trabajar como Repartidor de Paquetes (pago a banco)',()=>this.workAsCourier('paquetes').msg]);
    ops.push(['← Volver al Teléfono',()=>{menu();return ''}]);
    show({n:'🛵 CeroEats · Delivery',phone:1,o:()=>ops},'Pide comida a establecimientos reales de Isla Cero o acepta rutas como repartidor.',html);
  },

  openOnlineShopApp(){
    const ph=this.ensure();
    const pending=ph.onlineOrders.filter(o=>!o.delivered&&o.status!=='cancelado');
    const html=`<div class="card"><h4><span>📦 CeroShop · Tienda en Línea</span><span>Banco $${S.banks.cero||0} · Cash $${S.m}</span></h4>`
      +(pending.length?pending.map(o=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd)"><b>#${esc(o.id)} · ${esc(o.name)}</b> — <b>${esc(o.status)}</b> (Día ${o.etaDay})</div>`).join(''):'<div style="color:var(--mut)">Sin paquetes en camino.</div>')+`</div>`;
    const ops=[];
    pending.filter(o=>o.status==='en_reparto'||(S.d||1)>=o.etaDay).forEach(o=>{
      ops.push([`✅ Recibir paquete en puerta: ${o.name} (#${o.id})`,()=>{toast(this.receiveOnlinePackage(o.id).msg);this.openOnlineShopApp();return ''}]);
    });
    ONLINE_CATALOG.forEach(c=>{
      ops.push([`🛒 ${c.name} — $${c.price} (+$12 envío · ${c.minDays}-${c.maxDays}d)`,()=>{toast(this.placeOnlineOrder(c.id).msg);this.openOnlineShopApp();return ''}]);
    });
    ops.push(['← Volver al Teléfono',()=>{menu();return ''}]);
    show({n:'📦 CeroShop · Compras Online',phone:1,o:()=>ops},'Compras por internet con envío logístico de varios días de juego.',html);
  },

  // Ticks de simulación
  tick(dt){
    // Convertir dt de tiempo real a minutos de juego aproximados (~1 min/s de simulación activa)
    if(dt>0)this.advanceFoodOrders(dt*0.8);
  },

  dailyTick(){
    const ph=this.ensure();
    const today=S.d||1;
    if(ph.lastDailyD===today)return;
    ph.lastDailyD=today;
    this.decayStorageDaily();
    this.advanceOnlineOrdersDaily();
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
if(S.intro&&S.playerPos)PHYS.restorePlayerPosition();
PHYS.syncDoorCouriers();
