// ISLA CERO — 20: HOME & PROPERTY SYSTEM — Propiedades, Acceso sin Bloqueos, Catálogo de Muebles/Electrodomésticos,
// Colocación con Colisiones, Expansiones Residenciales, Servicios, Mantenimiento, Comodidad y Mi Vivienda

const HOME_CATS={
  clima:'🌀 Climatización',
  entretenimiento:'📺 Entretenimiento',
  cocina:'🍳 Cocina',
  limpieza:'🧺 Limpieza',
  mobiliario:'🛋️ Mobiliario',
  iluminacion:'💡 Iluminación',
  bano:'🚿 Baño',
  seguridad:'🔒 Seguridad'
};

const HOME_STORES={
  electro:{n:'Tienda de Electrodomésticos (Galería Norte)',dist:'ciudad',cats:['clima','cocina','limpieza','entretenimiento']},
  muebleria:{n:'Mueblería y Decoración Caribe (Centro)',dist:'ciudad',cats:['mobiliario','iluminacion','bano']},
  ferreteria:{n:'Ferretería del Muelle (Puerto)',dist:'puerto',cats:['seguridad','iluminacion','clima','bano']},
  tech:{n:'Centro Tecnológico Cero (Distrito Central)',dist:'ciudad',cats:['entretenimiento','seguridad']},
  online:{n:'Pedidos Online CERO-NET (Entrega a domicilio)',dist:'online',cats:['clima','entretenimiento','cocina','limpieza','mobiliario','iluminacion','bano','seguridad']}
};

// Catálogo ampliable de equipamiento y mobiliario doméstico (8 categorías)
const HOME_CATALOG={
  // Climatización
  abanico_pedestal:{id:'abanico_pedestal',n:'Abanico de Pedestal',cat:'clima',price:75,w:1,d:1,powerW:65,store:'electro',needsPower:1,speeds:3,coolC:4,desc:'3 velocidades · consume 65W · baja hasta -4°C'},
  abanico_techo:{id:'abanico_techo',n:'Abanico de Techo',cat:'clima',price:110,w:1,d:1,powerW:55,store:'ferreteria',needsPower:1,speeds:3,coolC:4,desc:'3 velocidades · silencioso · 55W'},
  abanico_pared:{id:'abanico_pared',n:'Abanico de Pared',cat:'clima',price:68,w:1,d:1,powerW:50,store:'electro',needsPower:1,speeds:3,coolC:3,desc:'Ahorra espacio · 3 velocidades · 50W'},
  aire_ac:{id:'aire_ac',n:'Aire Acondicionado Inverter',cat:'clima',price:280,w:2,d:1,powerW:1400,store:'electro',needsPower:1,tempRange:[18,26],coolC:9,desc:'Regula 18–26°C · 1400W · requiere mantenimiento periódico'},
  extractor:{id:'extractor',n:'Extractor de Aire',cat:'clima',price:85,w:1,d:1,powerW:80,store:'ferreteria',needsPower:1,coolC:2,desc:'Renueva aire en cocina y baño · 80W'},

  // Entretenimiento
  tv_smart:{id:'tv_smart',n:'Televisor Smart CERO',cat:'entretenimiento',price:160,w:2,d:1,powerW:110,store:'tech',needsPower:1,channels:['Noticias Diario Cero','Deportes Isla','Novela Caribe','Clima y 16 Sectores'],desc:'Noticias, deportes y entretenimiento · 110W'},
  equipo_sonido:{id:'equipo_sonido',n:'Equipo de Sonido Hi-Fi',cat:'entretenimiento',price:195,w:2,d:1,powerW:95,store:'tech',needsPower:1,desc:'Música ambiental y fiestas en casa · 95W'},
  bocinas_bt:{id:'bocinas_bt',n:'Bocinas Bluetooth',cat:'entretenimiento',price:65,w:1,d:1,powerW:40,store:'tech',needsPower:1,desc:'Audio portátil para sala o patio · 40W'},
  consola:{id:'consola',n:'Consola de Videojuegos',cat:'entretenimiento',price:260,w:1,d:1,powerW:150,store:'tech',needsPower:1,desc:'Ocio interactivo en casa · 150W'},

  // Cocina
  nevera:{id:'nevera',n:'Nevera Doméstica',cat:'cocina',price:240,w:2,d:2,powerW:280,store:'electro',needsPower:1,cap:14,desc:'Almacena hasta 14 alimentos y frena su deterioro (requiere luz)'},
  estufa:{id:'estufa',n:'Estufa de Gas / Eléctrica',cat:'cocina',price:95,w:2,d:1,powerW:900,store:'electro',needsPower:0,desc:'Prepara platos caseros y recetas de cocina'},
  microondas:{id:'microondas',n:'Microondas Digital',cat:'cocina',price:90,w:1,d:1,powerW:850,store:'electro',needsPower:1,desc:'Calienta comida rápida · 850W'},
  licuadora:{id:'licuadora',n:'Licuadora',cat:'cocina',price:48,w:1,d:1,powerW:300,store:'electro',needsPower:1,desc:'Prepara jugos naturales · 300W'},
  freidora_aire:{id:'freidora_aire',n:'Freidora de Aire',cat:'cocina',price:115,w:1,d:1,powerW:1100,store:'electro',needsPower:1,desc:'Cocina rápido con menos aceite · 1100W'},
  cafetera:{id:'cafetera',n:'Cafetera Espresso',cat:'cocina',price:65,w:1,d:1,powerW:650,store:'electro',needsPower:1,desc:'Prepara café cargado en casa (+28 energía) · 650W'},
  congelador:{id:'congelador',n:'Congelador Doméstico',cat:'cocina',price:260,w:2,d:2,powerW:340,store:'electro',needsPower:1,cap:12,desc:'Amplía conservación de alimentos (+12 cap) · 340W'},
  purificador:{id:'purificador',n:'Purificador de Agua',cat:'cocina',price:125,w:1,d:1,powerW:0,store:'electro',desc:'Agua limpia en casa: +40 sed, +12 salud y +15 energía'},
  botellon_3d:{id:'botellon_3d',n:'Dispensador y Botellón 3D (18.9 L)',cat:'cocina',price:24,w:1,d:1,powerW:0,store:'electro',desc:'Botellón de agua potable 3D para beber en casa'},
  tanque_gas_3d:{id:'tanque_gas_3d',n:'Tanque de Gas GLP 3D (25 lb)',cat:'cocina',price:28,w:1,d:1,powerW:0,store:'ferreteria',desc:'Cilindro GLP 3D para cocinar incluso durante apagones'},
  tostadora:{id:'tostadora',n:'Tostadora Eléctrica',cat:'cocina',price:42,w:1,d:1,powerW:700,store:'electro',needsPower:1,desc:'Desayuno rápido: $2 por +26 hambre'},

  // Limpieza
  lavadora:{id:'lavadora',n:'Lavadora Automática',cat:'limpieza',price:140,w:2,d:2,powerW:500,store:'electro',needsPower:1,needsWater:1,desc:'Ciclos de lavado · requiere luz, agua y detergente'},
  secadora:{id:'secadora',n:'Secadora de Ropa',cat:'limpieza',price:175,w:2,d:2,powerW:1200,store:'electro',needsPower:1,desc:'Secado rápido de ropa · 1200W'},
  aspiradora:{id:'aspiradora',n:'Aspiradora',cat:'limpieza',price:85,w:1,d:1,powerW:400,store:'electro',needsPower:1,desc:'Mejora el orden y limpieza del hogar · 400W'},
  plancha:{id:'plancha',n:'Plancha a Vapor',cat:'limpieza',price:38,w:1,d:1,powerW:700,store:'electro',needsPower:1,desc:'Mantiene tu ropa impecable · 700W'},

  // Mobiliario
  cama_basica:{id:'cama_basica',n:'Cama Individual',cat:'mobiliario',price:120,w:2,d:3,powerW:0,store:'muebleria',restBonus:1.0,desc:'Descanso básico en dormitorio'},
  cama_ortopedica:{id:'cama_ortopedica',n:'Cama King Ortopédica',cat:'mobiliario',price:320,w:3,d:3,powerW:0,store:'muebleria',restBonus:1.3,desc:'Máxima calidad de sueño (+30% recuperación)'},
  sofa:{id:'sofa',n:'Sofá Familiar',cat:'mobiliario',price:165,w:3,d:2,powerW:0,store:'muebleria',desc:'Descansa, lee o mira TV con mayor comodidad'},
  mesa_comedor:{id:'mesa_comedor',n:'Mesa y Sillas de Comedor',cat:'mobiliario',price:145,w:3,d:2,powerW:0,store:'muebleria',desc:'Espacio para comer y recibir visitas'},
  mesa_hogar:{id:'mesa_hogar',n:'Mesa de Hogar Montable (3 ranuras)',cat:'mobiliario',price:95,w:2,d:1,powerW:0,store:'muebleria',surfaceVariant:'hogar',surfaceSlots:3,desc:'Mesa doméstica donde puedes montar cafetera, microondas, licuadora, portátil o radio encima'},
  armario:{id:'armario',n:'Armario de Madera',cat:'mobiliario',price:130,w:2,d:1,powerW:0,store:'muebleria',desc:'Guarda ropa y mejora el orden'},
  escritorio:{id:'escritorio',n:'Escritorio de Trabajo',cat:'mobiliario',price:115,w:2,d:1,powerW:0,store:'muebleria',desc:'Ideal para estudio online y trabajo remoto'},
  estanteria:{id:'estanteria',n:'Estantería Doméstica',cat:'mobiliario',price:75,w:2,d:1,powerW:0,store:'muebleria',desc:'Organiza libros y objetos del hogar'},

  // Iluminación
  lampara_pie:{id:'lampara_pie',n:'Lámpara de Pie LED',cat:'iluminacion',price:42,w:1,d:1,powerW:18,store:'muebleria',needsPower:1,desc:'Iluminación cálida de bajo consumo · 18W'},
  lampara_techo:{id:'lampara_techo',n:'Lámpara de Techo',cat:'iluminacion',price:58,w:1,d:1,powerW:25,store:'ferreteria',needsPower:1,desc:'Ilumina toda la habitación · 25W'},

  // Baño
  calentador_agua:{id:'calentador_agua',n:'Calentador de Agua',cat:'bano',price:150,w:1,d:1,powerW:800,store:'ferreteria',needsPower:1,needsWater:1,desc:'Duchas con agua tibia (+15% higiene y confort)'},
  espejo_bano:{id:'espejo_bano',n:'Espejo y Gabinete de Baño',cat:'bano',price:65,w:1,d:1,powerW:0,store:'muebleria',desc:'Mejora presentación personal y orden'},

  // Seguridad
  cerradura_ref:{id:'cerradura_ref',n:'Cerradura Reforzada',cat:'seguridad',price:95,w:1,d:1,powerW:0,store:'ferreteria',desc:'Reduce drásticamente riesgo de allanamiento'},
  camara_hogar:{id:'camara_hogar',n:'Cámara Residencial WiFi',cat:'seguridad',price:135,w:1,d:1,powerW:40,store:'tech',needsPower:1,desc:'Monitorea accesos de tu vivienda · 40W'},
  alarma_hogar:{id:'alarma_hogar',n:'Alarma Doméstica',cat:'seguridad',price:145,w:1,d:1,powerW:30,store:'ferreteria',needsPower:1,desc:'Disuade robos nocturnos · 30W'},
  detector_humo:{id:'detector_humo',n:'Detector de Humo',cat:'seguridad',price:45,w:1,d:1,powerW:5,store:'ferreteria',needsPower:0,desc:'Previene incendios domésticos en cocina'}
};

// Expansiones interiores y exteriores con obra por días y modificación real de la estructura
const HOME_EXPANSIONS={
  // Interiores
  ampliar_sala:{id:'ampliar_sala',kind:'interior',n:'Ampliar Sala (+6×4 espacio)',cost:380,mats:4,days:2,room:{id:'sala_amp',n:'Sala Ampliada',w:10,d:8},valAdd:480},
  ampliar_cocina:{id:'ampliar_cocina',kind:'interior',n:'Ampliar Cocina (+espacio electrodomésticos)',cost:420,mats:5,days:2,room:{id:'cocina_amp',n:'Cocina Amplia',w:8,d:7},valAdd:520},
  nueva_habitacion:{id:'nueva_habitacion',kind:'interior',n:'Construir Habitación Adicional (alquilable o familiar)',cost:580,mats:8,days:3,room:{id:'hab_extra',n:'Habitación Nueva',w:8,d:8},valAdd:760},
  nuevo_bano:{id:'nuevo_bano',kind:'interior',n:'Añadir Baño Completo',cost:460,mats:6,days:3,room:{id:'bano_2',n:'Segundo Baño',w:6,d:6},valAdd:590},
  lavanderia:{id:'lavanderia',kind:'interior',n:'Construir Cuarto de Lavandería',cost:310,mats:4,days:2,room:{id:'lavanderia',n:'Lavandería',w:6,d:6},valAdd:390},
  almacen_hogar:{id:'almacen_hogar',kind:'interior',n:'Crear Almacén / Vestidor (+10 esp baúl)',cost:290,mats:4,days:2,room:{id:'almacen',n:'Almacén / Vestidor',w:6,d:6},valAdd:360},
  oficina_casa:{id:'oficina_casa',kind:'interior',n:'Crear Oficina Privada (+15% trabajo remoto)',cost:440,mats:5,days:2,room:{id:'oficina',n:'Oficina en Casa',w:7,d:6},valAdd:540},
  sala_entretenimiento:{id:'sala_entretenimiento',kind:'interior',n:'Espacio de Entretenimiento',cost:490,mats:6,days:3,room:{id:'entretenimiento',n:'Sala de Entretenimiento',w:8,d:7},valAdd:620},
  // Exteriores
  galeria_ext:{id:'galeria_ext',kind:'exterior',n:'Galería Frontal Caribeña',cost:340,mats:5,days:2,room:{id:'galeria',n:'Galería Exterior',w:10,d:4},valAdd:430},
  balcon:{id:'balcon',kind:'exterior',n:'Balcón Panorámico',cost:390,mats:5,days:2,room:{id:'balcon',n:'Balcón',w:8,d:4},valAdd:490},
  patio_jardin:{id:'patio_jardin',kind:'exterior',n:'Patio y Jardín Trasero',cost:320,mats:4,days:2,room:{id:'patio',n:'Patio / Jardín',w:10,d:8},valAdd:410},
  terraza:{id:'terraza',kind:'exterior',n:'Terraza Social para Reuniones',cost:520,mats:7,days:3,room:{id:'terraza',n:'Terraza Social',w:10,d:8},valAdd:680},
  marquesina_garaje:{id:'marquesina_garaje',kind:'exterior',n:'Marquesina / Garaje Privado',cost:640,mats:8,days:3,room:{id:'garaje',n:'Marquesina / Garaje',w:10,d:8},valAdd:820},
  cocina_exterior:{id:'cocina_exterior',kind:'exterior',n:'Cocina Exterior / Fogón',cost:360,mats:5,days:2,room:{id:'cocina_ext',n:'Cocina Exterior',w:7,d:6},valAdd:450},
  segundo_nivel_casa:{id:'segundo_nivel_casa',kind:'exterior',n:'Construcción de Segundo Nivel Residencial',cost:1250,mats:14,days:5,room:{id:'nivel_2',n:'Segundo Nivel',w:12,d:10},valAdd:1650}
};

const HOME_PROPERTIES_DEF={
  casa_barrio:{id:'casa_barrio',n:'Casa Propia · Barrio Sur',dist:'barrio',price:1600,rentWeek:0,floorId:'casa_barrio',powerCap:4500,doorZone:{x:4,z:7,w:2,d:2},baseRooms:[{id:'sala',n:'Sala Principal',w:10,d:8},{id:'dormitorio',n:'Dormitorio',w:8,d:8},{id:'cocina',n:'Cocina',w:7,d:6},{id:'bano',n:'Baño Privado',w:5,d:5}]},
  apto_ciudad:{id:'apto_ciudad',n:'Apartamento VIP · Residencial Mirador',dist:'ciudad',price:38000,rentWeek:90,floorId:'apto_ciudad',powerCap:8500,doorZone:{x:4,z:7,w:2,d:2},baseRooms:[{id:'sala',n:'Estudio / Sala VIP',w:10,d:8},{id:'dormitorio',n:'Suite Principal',w:9,d:8},{id:'cocina',n:'Cocina Moderna',w:7,d:6},{id:'bano',n:'Baño Spa',w:6,d:6}]},
  cuarto_p2:{id:'cuarto_p2',n:'Cuarto Alquilado · Barrio Sur',dist:'barrio',price:0,rentWeek:45,floorId:'cuarto_p2',powerCap:2400,doorZone:{x:3,z:5,w:2,d:2},baseRooms:[{id:'dormitorio',n:'Habitación',w:7,d:6}]},
  casa_puerto:{id:'casa_puerto',n:'Casa Familiar del Muelle (Inversión/Vivienda)',dist:'puerto',price:22000,rentWeek:0,floorId:'casa_barrio',powerCap:5200,doorZone:{x:4,z:7,w:2,d:2},baseRooms:[{id:'sala',n:'Sala',w:9,d:8},{id:'dormitorio',n:'Dormitorio 1',w:8,d:7},{id:'cocina',n:'Cocina',w:7,d:6}]},
  villa_playa:{id:'villa_playa',n:'Villa Costa Dorada (Inversión/Vivienda)',dist:'playa',price:54000,rentWeek:0,floorId:'apto_ciudad',powerCap:11000,doorZone:{x:4,z:7,w:2,d:2},baseRooms:[{id:'sala',n:'Gran Sala',w:12,d:10},{id:'dormitorio',n:'Suite Mar',w:10,d:8},{id:'cocina',n:'Cocina Gourmet',w:8,d:7},{id:'bano',n:'Baño Lujo',w:6,d:6}]}
};

let homeExitCooldown=0;

const HOME={
  ensure(){
    if(!S.homeSys)S.homeSys=defaultHomeSys();
    const h=S.homeSys;
    if(!h.props)h.props={};
    if(!Array.isArray(h.storage))h.storage=[];
    if(!Array.isArray(h.deliveries))h.deliveries=[];
    // Paquetes de CeroShop de partidas anteriores usaban `id` y no tenían vivienda.
    for(const entry of h.storage){
      if(!entry.itemId&&entry.id){
        entry.itemId=({smart_tv:'tv_smart',aire_acondicionado:'aire_ac',sofa_sala:'sofa'})[entry.id]||entry.id;
        entry.propId=entry.propId||S.phys?.onlineOrders?.find(o=>o.id===entry.fromOrder)?.destProp||(S.home?.ownBarrio?'casa_barrio':S.home?.ownApto?'apto_ciudad':'cuarto_p2');
      }
    }
    Object.values(HOME_PROPERTIES_DEF).forEach(def=>{
      if(!h.props[def.id]){
        h.props[def.id]={
          id:def.id,n:def.n,dist:def.dist,owner:'',role:'none',keys:false,unlocked:false,
          powerCap:def.powerCap,value:def.price||400,
          rooms:def.baseRooms.map(r=>Object.assign({},r)),
          placed:[], // [{uid, itemId, roomId, x, z, rot, on, speed, targetTemp, channel, condition, maintDue}]
          expansions:[],
          construction:null, // {expId, daysDone, daysReq, startedD}
          issues:[], // [{id, kind, desc, severity}]
          cleanliness:85,detergent:5,rentedOutIncome:0,visitors:[]
        };
      }
      const pr=h.props[def.id];
      if(!Array.isArray(pr.rooms))pr.rooms=def.baseRooms.map(r=>Object.assign({},r));
      if(!Array.isArray(pr.placed))pr.placed=[];
      if(!Array.isArray(pr.expansions))pr.expansions=[];
      if(!Array.isArray(pr.issues))pr.issues=[];
    });
    // Sincronizar con S.home heredado (compatibilidad con partidas guardadas)
    if(S.home&&S.home.ownBarrio){
      const p=h.props.casa_barrio;p.owner='Jugador';p.role='owner';p.keys=true;p.unlocked=true;
    }
    if(S.home&&S.home.ownApto){
      const p=h.props.apto_ciudad;p.owner='Jugador';p.role='owner';p.keys=true;p.unlocked=true;
    }else if(S.home&&S.home.aptoRent>=S.d){
      const p=h.props.apto_ciudad;if(p.role!=='owner'){p.role='tenant';p.keys=true;p.unlocked=true}
    }
    if(S.rent>=S.d){
      const p=h.props.cuarto_p2;p.role='tenant';p.keys=true;p.unlocked=true;
    }
    h.inited=1;
    // Las compras del catálogo original se hicieron antes de existir la colocación física.
    if(!h._importingLegacy&&S.appliances){
      const legacy={ventilador:'abanico_pedestal',ac:'aire_ac',tv:'tv_smart',estufa:'estufa',cafetera:'cafetera',lavadora:'lavadora',microondas:'microondas',licuadora:'licuadora',freidora_aire:'freidora_aire',purificador:'purificador',tostadora:'tostadora'};
      const destination=Object.values(h.props).find(p=>['owner','tenant'].includes(p.role));
      if(destination){
        h._importingLegacy=true;
        try{for(const [oldId,itemId] of Object.entries(legacy)){
          if(!S.appliances[oldId]||Object.values(h.props).some(p=>p.placed.some(o=>o.itemId===itemId))||h.storage.some(o=>o.itemId===itemId))continue;
          if(!this.autoPlaceItem(destination.id,itemId).ok)h.storage.push({itemId,propId:destination.id,boughtD:S.d});
        }}finally{h._importingLegacy=false}
      }
    }
    return h;
  },

  activePropId(){
    const h=this.ensure();
    if(upFloor&&h.props[upFloor.id])return upFloor.id;
    if(h.props.casa_barrio.role==='owner')return 'casa_barrio';
    if(h.props.apto_ciudad.role==='owner'||h.props.apto_ciudad.role==='tenant')return 'apto_ciudad';
    const owned=Object.values(h.props).find(p=>p.role==='owner');
    if(owned)return owned.id;
    if(h.props.cuarto_p2.role==='tenant')return 'cuarto_p2';
    return 'casa_barrio';
  },

  // ---------- 1. Compra, Propiedad, Permisos y Acceso Directo sin Bloqueos ----------
  buyProperty(propId,payMode){
    const h=this.ensure(),def=HOME_PROPERTIES_DEF[propId],pr=h.props[propId];
    if(!def||!pr||!def.price)return'Propiedad no disponible para compra.';
    if(pr.role==='owner')return`Ya eres propietario de ${pr.n}. Puedes entrar libremente.`;
    if(pr.role==='npc_owner')return`${pr.n} ya fue comprada por ${pr.owner}. Busca otra vivienda o espera una venta.`;
    const err=payFunds(def.price,payMode||'cash');
    if(err)return err;
    pr.owner='Jugador';pr.role='owner';pr.keys=true;pr.unlocked=true;
    if(propId==='casa_barrio'){S.home.ownBarrio=1;if(typeof PHYS!=='undefined')PHYS.syncHomeBuilding()}
    if(propId==='apto_ciudad')S.home.ownApto=1;
    H('g',8);H('m',8);
    news(`Compraste ${pr.n}. Acceso residencial y llaves activadas.`);
    save();
    return`🏡 ¡Felicidades! Compraste ${pr.n} (-$${def.price}). Tus llaves y acceso permanente están desbloqueados: ya puedes entrar y salir libremente.`;
  },

  canEnter(propId){
    const h=this.ensure(),pr=h.props[propId];
    if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.remoteHomeOwner(propId))return{ok:true,role:'visitor',keys:1};
    if(!pr)return{ok:false,role:'none'};
    const ok=pr.role==='owner'||pr.role==='tenant'||pr.role==='visitor'||pr.unlocked;
    return{ok,role:pr.role,keys:pr.keys};
  },

  enterProperty(propId){
    const acc=this.canEnter(propId);
    if(!acc.ok)return{ok:false,msg:'No tienes llaves ni permiso de acceso a esta vivienda.'};
    const def=HOME_PROPERTIES_DEF[propId];
    if(def&&def.floorId&&typeof enterFloor==='function'){
      enterFloor(def.floorId);
    }
    return{ok:true,role:acc.role,floorId:def?def.floorId:propId};
  },

  exitProperty(){
    homeExitCooldown=(typeof tm==='number'?tm:0)+2.5;
    if(typeof exitFloor==='function')exitFloor();
    return{ok:true};
  },

  // ---------- 2 & 3. Compra y Colocación con Validación de Colisiones (Nunca bloquea puertas ni paredes) ----------
  buyHomeItem(itemId,propId,online){
    const h=this.ensure(),it=HOME_CATALOG[itemId];
    if(!it)return{ok:false,msg:'Artículo no encontrado.'};
    const deliveryFee=online?12:0;
    const total=it.price+deliveryFee;
    const pid=propId||this.activePropId();
    if(!h.props[pid]||!['owner','tenant'].includes(h.props[pid].role))return{ok:false,msg:'Selecciona una vivienda propia o alquilada antes de comprar.'};
    if(S.m<total)return{ok:false,msg:`Necesitas $${total} para comprar ${it.n}.`};
    S.m-=total;
    if(online){
      const order={id:`ent_${S.d}_${h.deliveries.length+1}`,itemId,propId:pid,
        orderedD:S.d,dueD:S.d+2,status:'en_camino'};
      h.deliveries.push(order);
      save();
      return{ok:true,deliveryId:order.id,msg:`📦 Compraste ${it.n} (-$${total}). Entrega a ${h.props[pid].n} el día ${order.dueD}.`};
    }
    // Sincronizar con APPLIANCES legacy si aplica
    const legMap={abanico_pedestal:'ventilador',aire_ac:'ac',tv_smart:'tv',estufa:'estufa',cafetera:'cafetera',lavadora:'lavadora',microondas:'microondas',licuadora:'licuadora',freidora_aire:'freidora_aire',purificador:'purificador',tostadora:'tostadora'};
    // Auto-colocar en primer espacio válido de la vivienda o guardar en almacén
    const placed=this.autoPlaceItem(pid,itemId);
    if(legMap[itemId]){S.appliances=S.appliances||{};S.appliances[legMap[itemId]]=1}
    save();
    if(placed.ok)return{ok:true,uid:placed.uid,msg:`🏠 Compraste e instalaste ${it.n} en ${placed.roomName} (-$${total}).`};
    h.storage.push({itemId,propId:pid,boughtD:S.d});
    return{ok:true,uid:null,msg:`📦 Compraste ${it.n} (-$${total}). Guardado en almacén doméstico para ubicarlo.`};
  },

  floorObjects(propId){
    if(typeof FLOORS==='undefined'||!FLOORS[propId])return[];
    const pr=this.ensure().props[propId],fl=FLOORS[propId];
    if(!pr||!['owner','tenant'].includes(pr.role))return[];
    const zones=fl.zones.filter(z=>z.z<0&&z.w>3);
    const occupied=fl.st.filter(s=>s.sol).map(s=>({x:s.x,z:s.z,w:s.w,d:s.d}));
    const objects=[];
    for(const placed of pr.placed){
      const it=HOME_CATALOG[placed.itemId];if(!it)continue;
      const kind=placed.itemId==='botellon_3d'?'water_jug':placed.itemId==='tanque_gas_3d'?'gas_cylinder':it.cat==='clima'?'fan':it.cat==='entretenimiento'?'tv':it.cat==='cocina'?'fridge':it.cat==='mobiliario'?'table':'chest';
      const w=Math.min(it.w*.7,1.25),d=Math.min(it.d*.7,1.05);
      const order=it.cat==='cocina'?[zones[0],zones[2],zones[1]]:it.cat==='bano'||it.cat==='limpieza'?[zones[1],zones[0],zones[2]]:[zones[2],zones[0],zones[1]];
      let pos=null;
      for(const zone of order.filter(Boolean)){
        for(let z=zone.z+.65;z<zone.z+zone.d-.5&&!pos;z+=1.1)for(let x=zone.x+.7;x<zone.x+zone.w-.5;x+=1.15){
          if(occupied.some(o=>Math.abs(o.x-x)<(o.w+w)/2+.15&&Math.abs(o.z-z)<(o.d+d)/2+.15))continue;
          pos={x,z};break;
        }
        if(pos)break;
      }
      if(!pos)continue;
      const model={k:kind,n:it.n,i:it.desc,x:pos.x,z:pos.z,w,d,h:kind==='fridge'?1.5:kind==='tv'?1:.85,c:it.cat==='clima'?'#8fd3e6':it.cat==='entretenimiento'?'#334155':it.cat==='cocina'?'#d9e8ed':'#a47b64',sol:1,o:()=>[[`▶ Usar ${it.n}`,()=>{const result=this.useAppliance(propId,placed.uid);save();return result.msg}],[`⚙️ Gestionar ${it.n}`,()=>{this.openItemDlg(propId,placed.uid);return ''}]]};
      occupied.push(model);objects.push(model);
    }
    const findFreeSpot=(w,d,order)=>{
      for(const zone of order.filter(Boolean)){
        for(let z=zone.z+.65;z<zone.z+zone.d-.5;z+=1.0)for(let x=zone.x+.7;x<zone.x+zone.w-.5;x+=1.05){
          if(occupied.some(o=>Math.abs(o.x-x)<(o.w+w)/2+.12&&Math.abs(o.z-z)<(o.d+d)/2+.12))continue;
          return{x,z};
        }
      }
      return{x:-2.4,z:-.8};
    };
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    if(bot&&bot.placedAt===propId){
      const bp=findFreeSpot(.55,.55,[zones[0],zones[2],zones[1]]);
      const bm={k:'water_jug',n:'💧 Botellón de Agua 3D',i:`Botellón de agua potable colocado en casa (${(bot.level||0).toFixed(1)}/${bot.capacity||18.9} L).`,x:bp.x,z:bp.z,w:.55,d:.55,h:1.34,c:'#38bdf8',sol:1,o:()=>[
        [`💧 Beber agua potable (${(bot.level||0).toFixed(1)}/${bot.capacity||18.9} L)`,()=>drinkHomeBotellon(propId)],
        ['📦 Recoger Botellón al inventario (para recargar en colmado)',()=>pickUpBotellonFromHome(propId)]
      ]};
      occupied.push(bm);objects.push(bm);
    }
    const gt=S.gas&&S.gas.tank;
    if(gt&&gt.placedAt===propId){
      const gp=findFreeSpot(.52,.52,[zones[2],zones[0],zones[1]]);
      const gm={k:'gas_cylinder',n:'🔥 Tanque de Gas GLP 3D',i:`Cilindro de gas GLP (25 lb) conectado a tu estufa (${Math.round(gt.level||0)}% gas).`,x:gp.x,z:gp.z,w:.52,d:.52,h:1.06,c:'#ea580c',sol:1,o:()=>[
        [`🍳 Cocinar con estufa a Gas GLP (${Math.round(gt.level||0)}% gas)`,()=>{craftDlg('cook','cocina');return ''}],
        ['📦 Desconectar y recoger Tanque de Gas (para recargar en Planta de Gas)',()=>pickUpGasTankFromHome(propId)]
      ]};
      occupied.push(gm);objects.push(gm);
    }
    return objects;
  },

  checkPlacementCollision(prop,roomId,x,z,w,d,ignoreUid){
    const room=prop.rooms.find(r=>r.id===roomId);
    if(!room)return{ok:false,reason:'Habitación no existe en esta vivienda.'};
    if(x<0||z<0||x+w>room.w||z+d>room.d)return{ok:false,reason:'Atraviesa una pared o sale de los límites de la habitación.'};
    // Proteger zona de puerta principal (nunca permitir bloquear accesos!)
    const def=HOME_PROPERTIES_DEF[prop.id];
    if(roomId===prop.rooms[0].id&&def&&def.doorZone){
      const dz=def.doorZone;
      const overlapDoor=!(x+w<=dz.x||x>=dz.x+dz.w||z+d<=dz.z||z>=dz.z+dz.d);
      if(overlapDoor)return{ok:false,reason:'No puedes bloquear la puerta ni el pasillo de acceso.'};
    }
    // Verificar solapamiento con muebles existentes en la misma habitación
    for(const pl0 of prop.placed){
      if(pl0.uid===ignoreUid||pl0.roomId!==roomId)continue;
      const it0=HOME_CATALOG[pl0.itemId]||{w:1,d:1};
      const w0=(pl0.rot===90||pl0.rot===270)?it0.d:it0.w;
      const d0=(pl0.rot===90||pl0.rot===270)?it0.w:it0.d;
      const ov=!(x+w<=pl0.x||x>=pl0.x+w0||z+d<=pl0.z||z>=pl0.z+d0);
      if(ov)return{ok:false,reason:`Choca con ${it0.n} ya colocado en esa posición.`};
    }
    return{ok:true};
  },

  placeItem(propId,itemId,roomId,x,z,rot){
    const h=this.ensure(),pr=h.props[propId],it=HOME_CATALOG[itemId];
    if(!pr||!it)return{ok:false,msg:'Propiedad o artículo inválido.'};
    if(!['owner','tenant'].includes(pr.role))return{ok:false,msg:'No tienes permiso para colocar objetos en esta vivienda.'};
    const r=rot||0,w=(r===90||r===270)?it.d:it.w,d=(r===90||r===270)?it.w:it.d;
    const col=this.checkPlacementCollision(pr,roomId,x,z,w,d,null);
    if(!col.ok)return{ok:false,msg:`⛔ Ubicación bloqueada: ${col.reason}`};
    const uid=`hi_${itemId}_${S.d}_${pr.placed.length}_${Math.floor(Math.random()*999)}`;
    pr.placed.push({
      uid,itemId,roomId,x,z,rot:r,
      on:itemId==='nevera'||itemId==='congelador'?1:0,
      speed:it.speeds?1:0,
      targetTemp:it.tempRange?22:0,
      channel:it.channels?0:0,
      condition:100,maintDue:0
    });
    save();
    return{ok:true,uid,roomName:(pr.rooms.find(rm=>rm.id===roomId)||{}).n||roomId};
  },

  autoPlaceItem(propId,itemId){
    const h=this.ensure(),pr=h.props[propId],it=HOME_CATALOG[itemId];
    if(!pr||!it)return{ok:false};
    const preferred=pr.rooms.filter(r=>r.id===it.cat||r.id.startsWith(it.cat)||r.id.includes(it.cat));
    for(const room of [...preferred,...pr.rooms.filter(r=>!preferred.includes(r))]){
      for(const rot of [0,90]){
        const w=rot===90?it.d:it.w,d=rot===90?it.w:it.d;
        for(let z=0;z<=room.d-d;z++){
          for(let x=0;x<=room.w-w;x++){
            const res=this.placeItem(propId,itemId,room.id,x,z,rot);
            if(res.ok)return res;
          }
        }
      }
    }
    return{ok:false};
  },

  rotateItem(propId,uid){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&pr.placed.find(p=>p.uid===uid);
    if(!obj)return{ok:false,msg:'Objeto no encontrado.'};
    const it=HOME_CATALOG[obj.itemId],newRot=((obj.rot||0)+90)%360;
    const w=(newRot===90||newRot===270)?it.d:it.w,d=(newRot===90||newRot===270)?it.w:it.d;
    const col=this.checkPlacementCollision(pr,obj.roomId,obj.x,obj.z,w,d,uid);
    if(!col.ok)return{ok:false,msg:`No se puede girar aquí: ${col.reason}`};
    obj.rot=newRot;save();
    return{ok:true,rot:newRot};
  },

  moveItem(propId,uid,roomId){
    const pr=this.ensure().props[propId],obj=pr&&pr.placed.find(p=>p.uid===uid),it=obj&&HOME_CATALOG[obj.itemId];
    if(!obj||!it)return{ok:false,msg:'Objeto no encontrado.'};
    const room=pr.rooms.find(r=>r.id===roomId);
    if(!room)return{ok:false,msg:'Habitación no disponible.'};
    for(const rot of [obj.rot||0,((obj.rot||0)+90)%360]){
      const w=(rot===90||rot===270)?it.d:it.w,d=(rot===90||rot===270)?it.w:it.d;
      for(let z=0;z<=room.d-d;z++)for(let x=0;x<=room.w-w;x++){
        if(this.checkPlacementCollision(pr,roomId,x,z,w,d,uid).ok){
          Object.assign(obj,{roomId,x,z,rot});save();
          return{ok:true,msg:`${it.n} ubicado en ${room.n}.`};
        }
      }
    }
    return{ok:false,msg:`No hay espacio libre para ${it.n} en ${room.n}.`};
  },

  placeStoredItem(index,propId,roomId){
    const h=this.ensure(),entry=h.storage[index],pr=h.props[propId];
    if(!entry||!pr||!['owner','tenant'].includes(pr.role))return{ok:false,msg:'Artículo o vivienda no disponible.'};
    if(entry.propId&&entry.propId!==propId)return{ok:false,msg:'El artículo está guardado en otra vivienda.'};
    const it=HOME_CATALOG[entry.itemId],room=pr.rooms.find(r=>r.id===roomId);
    if(!it||!room)return{ok:false,msg:'Artículo o habitación no disponible.'};
    for(const rot of [0,90]){
      const w=rot===90?it.d:it.w,d=rot===90?it.w:it.d;
      for(let z=0;z<=room.d-d;z++)for(let x=0;x<=room.w-w;x++){
        if(this.checkPlacementCollision(pr,roomId,x,z,w,d,null).ok){
          const result=this.placeItem(propId,it.id,roomId,x,z,rot);
          if(result.ok){h.storage.splice(index,1);save();return{ok:true,msg:`${it.n} colocado en ${room.n}.`}}
        }
      }
    }
    return{ok:false,msg:`No hay espacio libre para ${it.n} en ${room.n}.`};
  },

  // ---------- 4. Funcionamiento Real de Electrodomésticos, Electricidad y Agua ----------
  hasPower(propId){
    const h=this.ensure();
    if(h.powerCutOverride)return false;
    return typeof homePower==='function'?homePower(propId):!BLK;
  },

  hasWater(propId){
    return typeof homeWater==='function'?homeWater(propId):true;
  },

  powerLoadWatts(propId){
    const h=this.ensure(),pr=h.props[propId];
    if(!pr||!this.hasPower(propId))return 0;
    return pr.placed.reduce((sum,p)=>{
      if(!p.on||p.condition<=10)return sum;
      const it=HOME_CATALOG[p.itemId];
      if(!it||!it.powerW)return sum;
      const spMult=it.speeds?(0.7+(p.speed||1)*0.25):1;
      return sum+Math.round(it.powerW*spMult);
    },0);
  },

  toggleAppliance(propId,uid,opts){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&pr.placed.find(p=>p.uid===uid);
    if(!obj)return{ok:false,msg:'Electrodoméstico no encontrado.'};
    const it=HOME_CATALOG[obj.itemId];
    const o=opts||{};
    if(obj.condition<=10)return{ok:false,msg:`⚠️ ${it.n} está averiado (${obj.condition}%). Repáralo primero.`};
    const wantOn=o.on!==undefined?!!o.on:!obj.on;
    if(wantOn&&it.needsPower&&!this.hasPower(propId)){
      obj.on=0;
      return{ok:false,msg:`⚡ Sin electricidad: ${it.n} no puede encender durante un corte eléctrico.`};
    }
    if(wantOn&&it.needsWater&&!this.hasWater(propId)){
      obj.on=0;
      return{ok:false,msg:`💧 Sin agua: ${it.n} necesita suministro de agua activo.`};
    }
    obj.on=wantOn?1:0;
    if(o.speed&&it.speeds)obj.speed=clamp(o.speed,1,it.speeds);
    if(o.targetTemp&&it.tempRange)obj.targetTemp=clamp(o.targetTemp,it.tempRange[0],it.tempRange[1]);
    if(o.channel!==undefined&&it.channels)obj.channel=o.channel%it.channels.length;
    const watts=this.powerLoadWatts(propId);
    if(watts>pr.powerCap){
      obj.on=0;
      return{ok:false,msg:`⚡ ¡Sobrecarga eléctrica! (${watts}W > ${pr.powerCap}W). Apaga otro equipo o amplía la red.`};
    }
    save();
    return{ok:true,on:!!obj.on,watts,msg:`${obj.on?'🟢 Encendido':'⚪ Apagado'}: ${it.n}${obj.on&&it.speeds?` (Vel. ${obj.speed})`:''}${obj.on&&it.tempRange?` (${obj.targetTemp}°C)`:''} · Consumo total hogar: ${watts}W.`};
  },

  useAppliance(propId,uid,action){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&pr.placed.find(p=>p.uid===uid);
    if(!obj)return{ok:false,msg:'Objeto no encontrado.'};
    const it=HOME_CATALOG[obj.itemId];
    if(obj.condition<=10)return{ok:false,msg:`⚠️ ${it.n} necesita reparación.`};

    if(it.id==='tv_smart'){
      if(!this.hasPower(propId))return{ok:false,msg:'⚡ Sin luz eléctrica no funciona el televisor.'};
      obj.on=1;
      const ch=it.channels[obj.channel%it.channels.length];
      obj.channel=(obj.channel+1)%it.channels.length;
      S.e=Math.min(100,S.e+12);
      const topNews=(S.life&&S.life.newsPortal&&S.life.newsPortal[0])?S.life.newsPortal[0].title:(S.news[0]||'Jornada tranquila en Isla Cero.');
      return{ok:true,channel:ch,msg:`📺 Viendo «${ch}» en ${it.n}: ${topNews} (+12 energía).`};
    }
    if(it.id==='nevera'||it.id==='congelador'){
      const pwr=this.hasPower(propId);
      if(action&&action.storeFood){
        const cap=it.cap||14;
        if(S.fridge.length>=cap)return{ok:false,msg:`La nevera está llena (${S.fridge.length}/${cap}).`};
        S.fridge.push(action.storeFood);
        S.foodFresh[action.storeFood]=S.foodFresh[action.storeFood]||100;
        save();
        return{ok:true,msg:`🧊 Guardaste ${action.storeFood} en ${it.n} (${S.fridge.length}/${cap})${pwr?' · refrigerando':' · ⚠️ SIN LUZ'}.`};
      }
      return{ok:true,powered:pwr,count:S.fridge.length,msg:`🧊 ${it.n}: ${S.fridge.length}/${it.cap} alimentos · ${pwr?'❄️ Refrigerando':'⚠️ Apagada por falta de luz (riesgo de deterioro)'}.`};
    }
    if(it.id==='lavadora'){
      if(!this.hasPower(propId)||!this.hasWater(propId))return{ok:false,msg:'⚡💧 La lavadora requiere electricidad y agua activas.'};
      if(pr.detergent<=0)return{ok:false,msg:'🧴 Te quedaste sin detergente (compra más en el colmado o en Mi Vivienda).'};
      pr.detergent--;S.y=100;pr.cleanliness=Math.min(100,pr.cleanliness+10);
      return{ok:true,msg:'🧺 Ciclo de lavado completado: ropa limpia (100% higiene · -1 detergente).'};
    }
    if(it.id==='estufa'){
      if(S.m<4)return{ok:false,msg:'Necesitas $4 para ingredientes.'};
      S.m-=4;S.h=Math.min(100,S.h+55);
      if(typeof HUELLA!=='undefined')HUELLA.practice('coc','estufa_hogar',{diff:1,tool:1});
      return{ok:true,msg:'🍳 Preparaste comida casera en tu estufa (+55 hambre).'};
    }
    const legacy={cafetera:'cafetera',abanico_pedestal:'ventilador',aire_ac:'ac',microondas:'microondas',licuadora:'licuadora',freidora_aire:'freidora_aire',purificador:'purificador',tostadora:'tostadora'}[it.id];
    if(legacy&&typeof useAppliance==='function')return{ok:true,msg:useAppliance(legacy,propId)};
    return this.toggleAppliance(propId,uid,{on:true});
  },

  // Simular corte eléctrico y consecuencias inmediatas sobre todos los electrodomésticos
  simulatePowerOutage(propId,active){
    const h=this.ensure(),pr=h.props[propId];
    h.powerCutOverride=active?1:0;
    const shutOff=[];
    if(active&&pr){
      if(typeof AUDIO!=='undefined')AUDIO.emitEvent('power_cut');
      pr.placed.forEach(p=>{
        const it=HOME_CATALOG[p.itemId];
        if(it&&it.needsPower&&p.on){p.on=0;shutOff.push(it.n)}
      });
    }
    return{powerOn:this.hasPower(propId),shutOff};
  },

  // ---------- 6 & 7. Expansiones Residenciales con Obra Multi-día ----------
  startExpansion(propId,expId){
    const h=this.ensure(),pr=h.props[propId],ex=HOME_EXPANSIONS[expId];
    if(!pr||!ex)return{ok:false,msg:'Expansión no válida.'};
    if(pr.role!=='owner')return{ok:false,msg:'Solo el propietario puede ampliar esta vivienda.'};
    if(pr.expansions.includes(expId))return{ok:false,msg:`Ya completaste: ${ex.n}.`};
    if(pr.construction)return{ok:false,msg:`Ya hay una obra en curso (${HOME_EXPANSIONS[pr.construction.expId]?.n}).`};
    const matCost=ex.mats*15,total=ex.cost+matCost;
    if(S.m<total)return{ok:false,msg:`Presupuesto total: $${total} ($${ex.cost} obra + $${matCost} materiales).`};
    S.m-=total;
    pr.construction={expId,daysDone:0,daysReq:ex.days,startedD:S.d};
    save();
    return{ok:true,msg:`🏗️ ¡Obra iniciada en ${pr.n}! ${ex.n} (-$${total}). Duración estimada: ${ex.days} días (habrá polvo y ruido temporal).`};
  },

  advanceConstruction(propId){
    const h=this.ensure(),pr=h.props[propId];
    if(!pr||!pr.construction)return null;
    pr.construction.daysDone++;
    pr.cleanliness=Math.max(30,pr.cleanliness-8); // Polvo temporal durante obra
    if(pr.construction.daysDone>=pr.construction.daysReq){
      const ex=HOME_EXPANSIONS[pr.construction.expId];
      pr.expansions.push(ex.id);
      pr.rooms.push(Object.assign({},ex.room));
      pr.value+=ex.valAdd;
      pr.powerCap+=1200;
      pr.construction=null;
      if(typeof INTERIOR!=='undefined'){
        INTERIOR.ensure();
        if(ex.id==='segundo_nivel_casa')INTERIOR.addSecondLevel(propId);
        else INTERIOR.addExpansionRoom(propId,ex.room.n,ex.room.w,ex.room.d,ex.kind);
      }
      news(`¡Ampliación terminada! ${pr.n} ahora cuenta con ${ex.room.n}.`);
      save();
      return{completed:true,room:ex.room};
    }
    save();
    return{completed:false,daysDone:pr.construction.daysDone,daysReq:pr.construction.daysReq};
  },

  // ---------- 9 & 10. Mantenimiento, Averías y Comodidad Real ----------
  addIssue(propId,kind,desc){
    const h=this.ensure(),pr=h.props[propId];
    if(!pr)return;
    if(pr.issues.some(x=>x.kind===kind))return;
    pr.issues.push({id:`iss_${S.d}_${pr.issues.length}`,kind,desc,severity:20});
    save();
  },

  repairIssue(propId,issueId,selfFix){
    const h=this.ensure(),pr=h.props[propId];
    const idx=pr?pr.issues.findIndex(x=>x.id===issueId):-1;
    if(idx<0)return{ok:false,msg:'Avería no encontrada.'};
    const iss=pr.issues[idx];
    const cost=selfFix?12:45;
    if(S.m<cost)return{ok:false,msg:`Necesitas $${cost} para reparar (${selfFix?'materiales':'técnico profesional'}).`};
    S.m-=cost;
    pr.issues.splice(idx,1);
    if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'hammer',2.2);
    if(typeof AUDIO!=='undefined')AUDIO.play('tool_hit');
    pr.placed.forEach(p=>{if(p.condition<50)p.condition=100});
    if(selfFix&&typeof HUELLA!=='undefined'){
      const tr=iss.kind==='averia_elec'?'elec':iss.kind==='fuga_agua'?'plom':'const';
      HUELLA.practice(tr,'reparar_hogar',{diff:2,tool:1});
    }
    save();
    return{ok:true,msg:`🔧 Reparación completada: ${iss.desc} (-$${cost}).`};
  },

  comfortReport(propId){
    const h=this.ensure(),pr=h.props[propId];
    if(!pr)return{overall:50,temp:50,rest:50,ent:30,sec:40,hygiene:50};
    const pwr=this.hasPower(propId),wat=this.hasWater(propId);
    const hasAcOn=pwr&&pr.placed.some(p=>p.itemId==='aire_ac'&&p.on);
    const hasFanOn=pwr&&pr.placed.some(p=>p.itemId.startsWith('abanico')&&p.on);
    const hasTv=pwr&&pr.placed.some(p=>p.itemId==='tv_smart');
    const hasGoodBed=pr.placed.some(p=>p.itemId==='cama_ortopedica');
    const hasSec=pr.placed.some(p=>HOME_CATALOG[p.itemId]?.cat==='seguridad');
    const issuePen=pr.issues.length*12;

    const temp=clamp((hasAcOn?96:hasFanOn?78:48)-issuePen,10,100);
    const rest=clamp((hasGoodBed?94:70)+(hasAcOn?8:0)-issuePen,10,100);
    const ent=clamp((hasTv?82:35)+(pr.placed.some(p=>p.itemId==='consola')?15:0),10,100);
    const sec=clamp((hasSec?85:45),10,100);
    const hygiene=clamp((wat?75:25)+(pr.placed.some(p=>p.itemId==='lavadora')&&pwr?15:0),10,100);
    const overall=Math.round((temp+rest+ent+sec+hygiene+pr.cleanliness)/6);
    return{overall,temp,rest,ent,sec,hygiene,cleanliness:pr.cleanliness,watts:this.powerLoadWatts(propId)};
  },

  dailyTick(){
    const h=this.ensure();
    if(h.lastDailyD===S.d)return;
    h.lastDailyD=S.d;
    h.deliveries.filter(order=>order.status==='en_camino'&&S.d>=order.dueD).forEach(order=>{
      const prop=h.props[order.propId];
      const placed=prop&&['owner','tenant'].includes(prop.role)?this.autoPlaceItem(order.propId,order.itemId):null;
      if(!placed?.ok)h.storage.push({itemId:order.itemId,propId:order.propId,boughtD:order.orderedD});
      order.status='entregado';order.deliveredD=S.d;order.placement=placed?.ok?'instalado':'almacenado';
      const legacy={abanico_pedestal:'ventilador',aire_ac:'ac',tv_smart:'tv',estufa:'estufa',cafetera:'cafetera',lavadora:'lavadora'}[order.itemId];
      if(legacy){S.appliances=S.appliances||{};S.appliances[legacy]=1}
    });
    Object.values(h.props).forEach(pr=>{
      if(pr.role!=='owner'&&pr.role!=='tenant')return;
      if(pr.construction)this.advanceConstruction(pr.id);
      // Desgaste leve de electrodomésticos encendidos
      pr.placed.forEach(p=>{
        if(p.on){
          p.condition=Math.max(5,p.condition-(p.itemId==='aire_ac'?3:1));
          if(p.condition<=20)this.addIssue(pr.id,'equipo_danado',`${HOME_CATALOG[p.itemId]?.n} requiere mantenimiento urgente`);
        }
      });
      // Consumo eléctrico a factura
      const w=this.powerLoadWatts(pr.id);
      if(w>0)h.elecBill+=Math.max(2,Math.round(w/350));
      // Ingreso por alquiler de habitación extra si existe
      if(pr.expansions.includes('nueva_habitacion')&&pr.rentedOutIncome>0){
        S.m+=pr.rentedOutIncome;
      }
      // Probabilidad controlada de humedad/avería si limpieza baja
      pr.cleanliness=Math.max(20,pr.cleanliness-3);
      if(Math.random()<.12&&pr.issues.length<3){
        this.addIssue(pr.id,'fuga_agua','Pequeña fuga en tubería del baño');
      }
    });
    // Los comerciantes solventes pueden competir por viviendas aún en venta.
    if(typeof BIZ_ECO!=='undefined'&&S.d>=10&&S.d%7===0){
      const candidates=Object.values(BIZ_ECO.ensure().businesses).filter(b=>b.status==='open'&&b.owner!=='Jugador'&&b.cash>0);
      const available=Object.values(h.props).filter(pr=>pr.role==='none'&&HOME_PROPERTIES_DEF[pr.id]?.price>0);
      for(const pr of available){
        const price=HOME_PROPERTIES_DEF[pr.id].price;
        const buyer=candidates.find(b=>b.dist===pr.dist&&b.cash>=price*1.2&&
          !Object.values(h.props).some(p=>p.owner===b.owner));
        if(!buyer)continue;
        buyer.cash-=price;
        pr.owner=buyer.owner;pr.role='npc_owner';pr.keys=false;pr.unlocked=false;
        news(`${buyer.owner} compró ${pr.n} antes de que saliera del mercado.`);
        if(typeof LIFE!=='undefined')LIFE.addMemory('compra_vivienda',[buyer.owner],`${buyer.owner} compró ${pr.n}.`,2,25,[buyer.owner]);
      }
    }
    save();
  },

  // ---------- 13. Interfaz MI VIVIENDA + Directorio Residencial ----------
  openDirectoryDlg(){
    const html=`<div class="card"><h4>📍 Directorio Residencial de Isla Cero</h4>`
      +Object.values(HOME_STORES).map(st=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${esc(st.n)}</b><div style="color:var(--mut)">Rubros: ${st.cats.map(c=>HOME_CATS[c]).join(' · ')}</div></div>`).join('')
      +`</div><div class="card" style="font-size:11.5px"><b>🏗️ Expansiones y Reparaciones:</b> Desde <b>Mi Vivienda</b> puedes solicitar presupuestos de ampliación interior/exterior y reparar averías tú mismo o contratar un técnico.</div>`;
    show({n:'📍 Directorio Residencial',phone:1,o:()=>[
      ['🛒 Pedir Electrodomésticos / Muebles Online',()=>{this.openShopDlg('clima',true);return ''}],
      ['← Volver a Mi Vivienda',()=>{this.openMyHomeDlg();return ''}]
    ]},'Dónde comprar electrodomésticos, muebles, materiales y solicitar expansiones.',html);
  },

  openShopDlg(catId,online,propId,selectedId=''){
    const curCat=catId||'clima',pid=propId||this.activePropId(),prop=this.ensure().props[pid];
    const list=Object.values(HOME_CATALOG).filter(it=>it.cat===curCat),selected=list.find(it=>it.id===selectedId);
    const selectedHtml=selected?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selected.n)}</strong><span>${esc(selected.desc||'')}</span><small>${selected.needsPower?'⚡ Requiere luz · ':''}${selected.needsWater?'💧 Requiere agua · ':''}${selected.powerW}W ${online?'· Envío $12':''}</small></div><div class="store-actions"><button type="button" data-home-buy="${selected.id}"><strong>🛒 Comprar e instalar</strong><span>$${selected.price+(online?12:0)}</span></button></div></div>`:'';
    const html=`<div class="storefront"><div class="store-hero"><small>HOGAR · ${online?'TIENDA EN LÍNEA':'TIENDA RESIDENCIAL'}</small><strong>${esc(prop?.n||'Vivienda')}</strong><span>Compra muebles y equipos con efectos reales en tu hogar.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>${list.length} opciones</b></div></div>`
      +`<div class="store-tabs" role="tablist" aria-label="Categorías del hogar">${Object.entries(HOME_CATS).map(([key,label])=>`<button type="button" role="tab" aria-selected="${key===curCat}" class="${key===curCat?'on':''}" data-home-category="${key}">${label}</button>`).join('')}</div>`
      +`<div class="store-list">${list.map(it=>`<div class="store-entry"><button type="button" class="store-product${selected&&selected.id===it.id?' on':''}" aria-expanded="${!!(selected&&selected.id===it.id)}" data-home-item="${it.id}"><span class="store-icon" aria-hidden="true">${it.cat==='clima'?'❄️':it.cat==='entretenimiento'?'📺':it.cat==='cocina'?'🍳':it.cat==='mobiliario'?'🛋️':'🏠'}</span><span class="store-copy"><strong>${esc(it.n)}</strong><small>${esc(it.desc||'')}</small></span><span class="store-price">$${it.price+(online?12:0)}</span></button>${selected&&selected.id===it.id?selectedHtml:''}</div>`).join('')}</div>`
      +`<button type="button" class="store-back" data-home-back>← Volver a Mi Vivienda</button></div>`;
    show({n:online?'📦 Tienda Residencial Online':'🏬 Tienda de Muebles y Electrodomésticos',phone:1,o:()=>[]},`Destino: ${prop?.n||'sin vivienda'}. Se instala en el primer espacio libre; si no cabe, pasa al almacén.`,html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-home-category]').forEach(button=>button.addEventListener('click',()=>this.openShopDlg(button.dataset.homeCategory,online,pid)));
    document.querySelectorAll('#dv [data-home-item]').forEach(button=>button.addEventListener('click',()=>this.openShopDlg(curCat,online,pid,selected&&selected.id===button.dataset.homeItem?'':button.dataset.homeItem)));
    const buy=document.querySelector('#dv [data-home-buy]');
    if(buy)buy.addEventListener('click',()=>{const result=this.buyHomeItem(selected.id,pid,online);toast(result.msg);this.openShopDlg(curCat,online,pid,selected.id)});
    const back=document.querySelector('#dv [data-home-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg(pid));
  },

  isAtProperty(propId){
    if(typeof upFloor==='undefined')return true;
    if(!upFloor||!upFloor.id)return false;
    return upFloor.id===propId||(propId==='cuarto'&&upFloor.id==='cuarto_p2');
  },

  openItemDlg(propId,uid){
    const pr=this.ensure().props[propId],obj=pr?.placed.find(p=>p.uid===uid),it=obj&&HOME_CATALOG[obj.itemId];
    if(!it)return this.openMyHomeDlg(propId);
    const room=pr.rooms.find(r=>r.id===obj.roomId);
    const here=this.isAtProperty(propId);
    const html=`<div class="card estate-hero"><small>EQUIPO INSTALADO · ${esc(room?.n||obj.roomId)} · ${here?'📍 PRESENTE':'📱 REMOTO'}</small><h3>${esc(it.n)}</h3><p>${esc(it.desc||'')}</p><div class="estate-stats"><span>${obj.on?'🟢 Encendido':'⚪ Apagado'}</span><span>Estado ${obj.condition}%</span><span>${it.powerW}W</span></div>${here?'':'<p style="margin-top:6px;color:var(--mut)">Acude físicamente a esta vivienda para encender, usar, mover o girar este equipo.</p>'}</div>`;
    const ops=[];
    if(here){
      if(it.needsPower||it.cat==='clima')ops.push([obj.on?'⚪ Apagar':'🟢 Encender',()=>{toast(this.toggleAppliance(propId,uid).msg);this.openItemDlg(propId,uid);return ''}]);
      ops.push(['▶ Usar',()=>{toast(this.useAppliance(propId,uid).msg);save();this.openItemDlg(propId,uid);return ''}]);
      for(const r of pr.rooms)ops.push([`📍 Mover a ${r.n}`,()=>{toast(this.moveItem(propId,uid,r.id).msg);this.openItemDlg(propId,uid);return ''}]);
      ops.push(['🔄 Girar 90°',()=>{toast(this.rotateItem(propId,uid).msg||'Objeto girado.');this.openItemDlg(propId,uid);return ''}]);
    }
    ops.push(['← Volver a Mi Vivienda',()=>{this.openMyHomeDlg(propId);return ''}]);
    show({n:`🛠️ ${it.n}`,phone:1,o:()=>ops},here?'Elige cómo usar o ubicar este objeto.':'Solo consulta remota: debes estar físicamente en la vivienda para manipular este objeto.',html);
  },

  openStorageDlg(propId){
    const h=this.ensure(),pr=h.props[propId],entries=h.storage.map((entry,index)=>({entry,index})).filter(x=>!x.entry.propId||x.entry.propId===propId);
    const here=this.isAtProperty(propId);
    const html=`<div class="card"><h4>📦 Almacén · ${esc(pr.n)}</h4>${here?'':'<div style="color:var(--mut);margin-bottom:4px">📍 Debes estar físicamente en la vivienda para acomodar muebles u objetos guardados.</div>'}${entries.length?entries.map(({entry})=>`<div>${esc(HOME_CATALOG[entry.itemId]?.n||entry.itemId)}</div>`).join(''):'<div style="color:var(--mut)">No hay objetos pendientes de colocar.</div>'}</div>`;
    const ops=[];
    if(here)for(const {entry,index} of entries)for(const room of pr.rooms)ops.push([`📍 ${HOME_CATALOG[entry.itemId]?.n||entry.itemId} → ${room.n}`,()=>{toast(this.placeStoredItem(index,propId,room.id).msg);this.openStorageDlg(propId);return ''}]);
    ops.push(['← Volver a Mi Vivienda',()=>{this.openMyHomeDlg(propId);return ''}]);
    show({n:'📦 Objetos por colocar',phone:1,o:()=>ops},here?'Solo se retira del almacén cuando encuentra espacio libre.':'Acude a tu vivienda para instalar estos objetos.',html);
  },

  openMyHomeDlg(propId){
    const h=this.ensure(),pid=propId||this.activePropId(),pr=h.props[pid];
    const comf=this.comfortReport(pid),pwr=this.hasPower(pid),wat=this.hasWater(pid);
    const here=this.isAtProperty(pid);
    const regional=S.worldExp?.homes||{};
    const regionalHomes=[['Residencial Colina Verde · Lomas del Oeste',regional.lomasOwn,regional.lomasRent],['Condominio Brisas del Sur · Ensanche Sur',regional.ensancheOwn,regional.ensancheRent]].filter(([,own,rent])=>own||rent>=S.d);
    const html=`<div class="card estate-hero"><small>MI HOGAR · ${pr.role==='owner'?'🔑 PROPIETARIO':pr.role==='tenant'?'📝 INQUILINO':'SIN ACCESO'} · ${here?'📍 ESTÁS AQUÍ':'📱 REMOTO'}</small><h3>${esc(pr.n)}</h3><p>${here?'Estás físicamente en la vivienda: puedes operar equipos, mover muebles y reparar averías.':'Consulta remota: puedes pedir entregas, enviar técnicos y contratar obras; ve al lugar para operar objetos.'}</p>`
      +`<div class="kv"><div class="kvi"><small>Comodidad</small><strong>${comf.overall}/100</strong></div><div class="kvi"><small>Consumo</small><strong>${comf.watts}/${pr.powerCap}W</strong></div><div class="kvi"><small>Habitaciones</small><strong>${pr.rooms.length}</strong></div><div class="kvi"><small>Valor Mercado</small><strong>$${pr.value}</strong></div></div>`
      +`<div style="margin-top:5px;font-size:11.5px">⚡ Luz: <b>${pwr?'OK':'CORTE'}</b> · 💧 Agua: <b>${wat?'OK':'CORTE'}</b> · 🧹 Limpieza: ${pr.cleanliness}% · ⚠️ Averías: ${pr.issues.length}</div>`
      +(pr.construction?`<div style="margin-top:4px;color:var(--ac);font-size:11.5px">🏗️ Obra en curso: ${esc(HOME_EXPANSIONS[pr.construction.expId]?.n)} (${pr.construction.daysDone}/${pr.construction.daysReq} días)</div>`:'')
      +`</div>`
      +`<div class="card"><h4>🔌 Equipos y beneficios (${pr.placed.length})</h4>`
      +(pr.placed.length?pr.placed.map(p=>`<div class="estate-row"><div class="estate-row-head"><b>${esc(HOME_CATALOG[p.itemId]?.n||p.itemId)}</b><small>${p.on?'🟢 ON':'⚪ OFF'}</small></div><p>${esc(HOME_CATALOG[p.itemId]?.desc||'')}</p><small>${esc(pr.rooms.find(r=>r.id===p.roomId)?.n||p.roomId)} · Estado ${p.condition}%</small></div>`).join(''):'<span style="color:var(--mut)">Sin equipamiento instalado.</span>')+`</div>`
      +`<div class="card"><h4>📦 Pedidos para esta dirección</h4>${h.deliveries.filter(d=>d.propId===pid).slice(-5).map(d=>`<div>${esc(HOME_CATALOG[d.itemId]?.n||d.itemId)} · ${d.status==='en_camino'?`🚚 en camino (llega día ${d.dueD})`:`✅ entregado el día ${d.deliveredD}`}</div>`).join('')||'Sin pedidos recientes.'}</div>`
      +`<div class="card"><h4>🏗️ Ampliaciones (${pr.expansions.length})</h4>${pr.expansions.length?pr.expansions.map(id=>`<div>✓ ${esc(HOME_EXPANSIONS[id]?.n||id)}</div>`).join(''):'<div style="color:var(--mut)">Ninguna terminada.</div>'}</div>`
      +(regionalHomes.length?`<div class="card"><h4>🏘️ Otras viviendas adquiridas</h4>${regionalHomes.map(([name,own,rent])=>`<div>${esc(name)} · ${own?'Propia':`Alquiler hasta día ${rent}`}</div>`).join('')}</div>`:'');
    const ops=[
      ['🛒 Pedir Electrodomésticos y Muebles Online (+$12 envío)',()=>{this.openShopDlg('clima',true,pid);return ''}],
      [`📦 Colocar objetos guardados (${h.storage.filter(x=>!x.propId||x.propId===pid).length})`,()=>{this.openStorageDlg(pid);return ''}],
      ['🏗️ Expansiones Interiores y Exteriores (Obras)',()=>{this.openExpansionsDlg(pid);return ''}],
      ['📍 Directorio Residencial (Tiendas físicas)',()=>{this.openDirectoryDlg();return ''}]
    ];
    if(typeof utilDlg==='function'&&['cuarto','casa_barrio','apto_ciudad'].includes(pid)){
      ops.push(['🔌 Servicios UBOX (Luz, Agua, Tinaco y Red)',()=>{utilDlg(pid==='cuarto'?'cuarto_p2':pid);return ''}]);
    }
    pr.placed.forEach(p=>ops.push([`🛠️ ${HOME_CATALOG[p.itemId]?.n||p.itemId} · ${pr.rooms.find(r=>r.id===p.roomId)?.n||p.roomId}`,()=>{this.openItemDlg(pid,p.uid);return ''}]));
    Object.values(h.props).filter(p=>p.id!==pid&&['owner','tenant'].includes(p.role)).forEach(p=>ops.push([`🏠 Ver ${p.n}`,()=>{this.openMyHomeDlg(p.id);return ''}]));
    if(pr.issues.length){
      const iss=pr.issues[0];
      if(here)ops.push([`🔧 Reparar tú mismo «${iss.desc}» ($12)`,()=>{toast(this.repairIssue(pid,iss.id,true).msg);this.openMyHomeDlg(pid);return ''}]);
      ops.push([`👷 Enviar técnico para «${iss.desc}» ($45)`,()=>{toast(this.repairIssue(pid,iss.id,false).msg);this.openMyHomeDlg(pid);return ''}]);
    }
    if(pr.role==='owner'&&pr.expansions.includes('nueva_habitacion')){
      ops.push([pr.rentedOutIncome?'🔑 Habitación alquilada (+$35/día)':'🔑 Alquilar habitación adicional (+$35/día)',()=>{pr.rentedOutIncome=pr.rentedOutIncome?0:35;toast(pr.rentedOutIncome?'Habitación alquilada (+$35/día).':'Dejaste de alquilar la habitación.');this.openMyHomeDlg(pid);return ''}]);
    }
    ops.push(['← Volver al Teléfono',()=>{menu('home');return ''}]);
    show({n:'🏠 Mi Vivienda · Isla Cero',phone:1,o:()=>ops},'Gestión integral de tu propiedad, muebles, electrodomésticos, servicios y expansiones.',html);
  },

  openExpansionsDlg(propId,selectedId=''){
    const h=this.ensure(),pr=h.props[propId];
    const avail=Object.values(HOME_EXPANSIONS).filter(x=>!pr.expansions.includes(x.id));
    const selected=avail.find(ex=>ex.id===selectedId);
    const selectedHtml=selected?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selected.n)}</strong><span>${selected.kind==='interior'?'Ampliación interior':'Ampliación exterior'} · ${selected.room.w}×${selected.room.d} m · +$${selected.valAdd} al valor</span><small>Obra: $${selected.cost} · Materiales: $${selected.mats*15} · Total: $${selected.cost+selected.mats*15} · ${selected.days} días</small></div><div class="store-actions"><button type="button" data-home-expansion="${selected.id}" ${pr.construction?'disabled':''}><strong>🏗️ Solicitar obra</strong><span>${pr.construction?'Obra en curso':`$${selected.cost+selected.mats*15}`}</span></button></div></div>`:'';
    const html=`<div class="storefront"><div class="store-hero"><small>MEJORAS DEL HOGAR · ${pr.role==='owner'?'PROPIETARIO':'SOLO PROPIETARIO'}</small><strong>${esc(pr.n)}</strong><span>Elige una obra para ampliar tu vivienda y aumentar su valor.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>🏗️ Completadas: ${pr.expansions.length}</b><b>Disponibles: ${avail.length}</b></div>${pr.expansions.length?`<div class="store-notice">✓ Terminadas: ${pr.expansions.map(id=>esc(HOME_EXPANSIONS[id]?.n||id)).join(' · ')}</div>`:''}${pr.construction?`<div class="store-notice">🚧 En curso: ${esc(HOME_EXPANSIONS[pr.construction.expId]?.n||pr.construction.expId)} · ${pr.construction.daysDone}/${pr.construction.daysReq} días</div>`:''}</div>`
      +`<div class="store-list">${avail.map(ex=>`<div class="store-entry"><button type="button" class="store-product${selected&&selected.id===ex.id?' on':''}" aria-expanded="${!!(selected&&selected.id===ex.id)}" data-home-expansion-item="${ex.id}"><span class="store-icon" aria-hidden="true">${ex.kind==='interior'?'🛋️':'🏡'}</span><span class="store-copy"><strong>${esc(ex.n)}</strong><small>${ex.kind==='interior'?'Interior':'Exterior'} · ${ex.days} días · ${ex.room.w}×${ex.room.d} m</small></span><span class="store-price">$${ex.cost+ex.mats*15}</span></button>${selected&&selected.id===ex.id?selectedHtml:''}</div>`).join('')}</div><button type="button" class="store-back" data-home-back>← Volver a Mi Vivienda</button></div>`;
    show({n:`🏗️ Expansiones · ${pr.n}`,phone:1,o:()=>[]},'Las ampliaciones añaden habitaciones reales y aumentan el valor de tu vivienda.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-home-expansion-item]').forEach(button=>button.addEventListener('click',()=>this.openExpansionsDlg(propId,selected&&selected.id===button.dataset.homeExpansionItem?'':button.dataset.homeExpansionItem)));
    const build=document.querySelector('#dv [data-home-expansion]');
    if(build)build.addEventListener('click',()=>{const result=this.startExpansion(propId,selected.id);toast(result.msg);this.openExpansionsDlg(propId,selected.id)});
    const back=document.querySelector('#dv [data-home-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg(propId));
  }
};
