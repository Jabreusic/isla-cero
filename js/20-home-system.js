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
function homeItemArt(id,fallback='🏠'){
  return typeof productArt==='function'&&HOME_CATALOG[id]?productArt(id):fallback;
}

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
  estacion_limpieza_hogar:{id:'estacion_limpieza_hogar',n:'Estación de Limpieza y Desinfección',cat:'limpieza',price:65,w:1,d:1,powerW:0,store:'ferreteria',desc:'Balde, trapeador y desinfectante 3D: restaura limpieza del hogar al 100%'},
  zafacon_hogar:{id:'zafacon_hogar',n:'Zafacón Doméstico con Tapa',cat:'limpieza',price:18,w:1,d:1,powerW:0,store:'ferreteria',desc:'Recoge basura de la casa; sácalo cuando se llene para mantener el hogar limpio'},
  fregadero_trastes:{id:'fregadero_trastes',n:'Fregadero y Escurridor de Trastes',cat:'cocina',price:32,w:2,d:1,powerW:0,store:'ferreteria',desc:'Espacio organizado para fregar platos, vasos y ollas de la casa'},

  // Mobiliario
  cama_basica:{id:'cama_basica',n:'Cama Individual',cat:'mobiliario',price:120,w:2,d:3,powerW:0,store:'muebleria',restBonus:1.0,desc:'Descanso básico en dormitorio'},
  cama_ortopedica:{id:'cama_ortopedica',n:'Cama King Ortopédica',cat:'mobiliario',price:320,w:3,d:3,powerW:0,store:'muebleria',restBonus:1.3,desc:'Máxima calidad de sueño (+30% recuperación)'},
  sofa:{id:'sofa',n:'Sofá Familiar',cat:'mobiliario',price:165,w:3,d:2,powerW:0,store:'muebleria',desc:'Descansa, lee o mira TV con mayor comodidad'},
  mesa_comedor:{id:'mesa_comedor',n:'Mesa y Sillas de Comedor',cat:'mobiliario',price:145,w:3,d:2,powerW:0,store:'muebleria',desc:'Espacio para comer y recibir visitas'},
  mesa_hogar:{id:'mesa_hogar',n:'Mesa de Hogar Montable (3 ranuras)',cat:'mobiliario',price:95,w:2,d:1,powerW:0,store:'muebleria',surfaceVariant:'hogar',surfaceSlots:3,desc:'Mesa doméstica donde puedes montar cafetera, microondas, licuadora, portátil o radio encima'},
  armario:{id:'armario',n:'Armario de Madera',cat:'mobiliario',price:130,w:2,d:1,powerW:0,store:'muebleria',desc:'Guarda ropa y mejora el orden'},
  escritorio:{id:'escritorio',n:'Escritorio de Trabajo',cat:'mobiliario',price:115,w:2,d:1,powerW:0,store:'muebleria',desc:'Ideal para estudio online y trabajo remoto'},
  estanteria:{id:'estanteria',n:'Estantería Doméstica',cat:'mobiliario',price:75,w:2,d:1,powerW:0,store:'muebleria',desc:'Organiza libros y objetos del hogar'},
  cama_infantil:{id:'cama_infantil',n:'Camita de Estrellas y Nubes',cat:'mobiliario',price:110,w:2,d:2,powerW:0,store:'muebleria',restBonus:1.2,desc:'Cama infantil colorida para la habitación de tu hija'},
  mesa_dibujo_kids:{id:'mesa_dibujo_kids',n:'Mesita de Dibujo y Colores',cat:'mobiliario',price:65,w:2,d:1,powerW:0,store:'muebleria',desc:'Mesa infantil con crayolas y pinturas'},
  estante_peluches:{id:'estante_peluches',n:'Estante de Peluches y Juguetes',cat:'mobiliario',price:75,w:2,d:1,powerW:0,store:'muebleria',desc:'Exhibe peluches, muñecas y cuentos'},
  alfombra_arcoiris:{id:'alfombra_arcoiris',n:'Alfombra Arcoíris de Juegos',cat:'mobiliario',price:55,w:2,d:2,powerW:0,store:'muebleria',desc:'Alfombra suave para jugar en el suelo'},
  lampara_luna:{id:'lampara_luna',n:'Lámpara de Luna y Estrellas',cat:'iluminacion',price:45,w:1,d:1,powerW:12,store:'muebleria',needsPower:1,desc:'Luz nocturna mágica para dormir tranquila'},
  casita_juegos:{id:'casita_juegos',n:'Carpa / Casita de Juegos Interior',cat:'entretenimiento',price:95,w:2,d:2,powerW:0,store:'muebleria',desc:'Rincón secreto de juegos dentro de su cuarto'},

  // Iluminación
  lampara_pie:{id:'lampara_pie',n:'Lámpara de Pie LED',cat:'iluminacion',price:42,w:1,d:1,powerW:18,store:'muebleria',needsPower:1,desc:'Iluminación cálida de bajo consumo · 18W'},
  lampara_techo:{id:'lampara_techo',n:'Lámpara de Techo',cat:'iluminacion',price:58,w:1,d:1,powerW:25,store:'ferreteria',needsPower:1,desc:'Ilumina toda la habitación · 25W'},

  // Baño
  calentador_agua:{id:'calentador_agua',n:'Calentador de Agua',cat:'bano',price:150,w:1,d:1,powerW:800,store:'ferreteria',needsPower:1,needsWater:1,desc:'Duchas con agua tibia (+15% higiene y confort)'},
  espejo_bano:{id:'espejo_bano',n:'Espejo y Gabinete de Baño',cat:'bano',price:65,w:1,d:1,powerW:0,store:'muebleria',desc:'Mejora presentación personal y orden'},

  // Seguridad
  inversor_hogar:{id:'inversor_hogar',n:'Inversor Residencial + Baterías',cat:'seguridad',price:140,w:1,d:1,powerW:0,store:'ferreteria',desc:'Respaldo eléctrico 3D: mantiene tu vivienda con luz durante apagones'},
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

function homeVisualCategory(item){
  if(!item)return'';
  if(['cama_basica','cama_ortopedica','cama_infantil','armario','estante_peluches',
    'mesa_dibujo_kids','casita_juegos','lampara_luna'].includes(item.id))return'dormitorio';
  return item.cat==='clima'||item.cat==='iluminacion'?'mobiliario':item.cat||'mobiliario';
}

function homeVisualZoneScore(zone,category,roomId){
  const label=String(zone.lb||zone.n||zone.id||'').toLowerCase();
  const target=roomId&&roomId!=='sala'?String(roomId).toLowerCase():'';
  if(target&&label.includes(target))return 80;
  const terms=category==='cocina'?/cocina|comedor|despensa|alacena/
    :category==='bano'||category==='limpieza'?/bañ|bano|lavado|servicio/
    :category==='dormitorio'?/dormitorio|cuarto|suite|habitaci/
    :category==='seguridad'?/entrada|acceso|sala/
    :/sala|estar|oficina|estudio/;
  return terms.test(label)?60:/pasillo|galer[ií]a|entrada|acceso/.test(label)?-30:0;
}
function homeOrganizedSpot(zones,occupied,w,d,{category='mobiliario',roomId='',door=null}={}){
  let best=null;
  const anchors=occupied.filter(item=>item.category===category||
    category==='cocina'&&['stove','fridge','shelf','sink'].includes(item.k)||
    (category==='bano'||category==='limpieza')&&['shower','toilet','washer'].includes(item.k));
  for(const zone of zones){
    if(!zone||!Number.isFinite(zone.x)||!Number.isFinite(zone.z)||!Number.isFinite(zone.w)||!Number.isFinite(zone.d))continue;
    const minX=zone.x+w/2+.18,maxX=zone.x+zone.w-w/2-.18;
    const minZ=zone.z+d/2+.18,maxZ=zone.z+zone.d-d/2-.18;
    if(minX>maxX||minZ>maxZ)continue;
    const priority=homeVisualZoneScore(zone,category,roomId);
    for(let z=minZ;z<=maxZ+.001;z+=.55)for(let x=minX;x<=maxX+.001;x+=.55){
      const px=Math.min(x,maxX),pz=Math.min(z,maxZ);
      if(occupied.some(item=>Math.abs(item.x-px)<(item.w+w)/2+.18&&
        Math.abs(item.z-pz)<(item.d+d)/2+.18))continue;
      if(door){
        const side=door.side||'north',span=Math.max(1.1,(door.width||1.8)/2+.45);
        if((side==='north'||side==='south')&&Math.abs(px-door.x)<span+w/2&&
          (side==='north'?pz+d/2>door.z-1.6:pz-d/2<door.z+1.6))continue;
        if((side==='east'||side==='west')&&Math.abs(pz-door.z)<span+d/2&&
          (side==='east'?px+w/2>door.x-1.6:px-w/2<door.x+1.6))continue;
      }
      const wallGap=Math.min(px-minX,maxX-px,pz-minZ,maxZ-pz);
      let anchorDistance=anchors.length?Infinity:4;
      for(const item of anchors)anchorDistance=Math.min(anchorDistance,
        Math.hypot(item.x-px,item.z-pz));
      const score=priority*10-Math.min(4,wallGap)*9-Math.min(8,anchorDistance)*3;
      if(!best||score>best.score)best={x:+px.toFixed(2),z:+pz.toFixed(2),score};
    }
  }
  return best?{x:best.x,z:best.z}:null;
}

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
      if(def.groundHome&&pr.role==='tenant'&&S.d>=pr.leaseEnd){
        Object.assign(pr,{role:'none',keys:false,unlocked:false,leaseEnd:0});
      }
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
    if(typeof inBld!=='undefined'&&inBld?.int&&['owner','tenant'].includes(h.props[inBld.int.id]?.role))
      return inBld.int.id;
    if(upFloor&&h.props[upFloor.id])return upFloor.id;
    if(h.props.casa_barrio.role==='owner')return 'casa_barrio';
    if(h.props.apto_ciudad.role==='owner'||h.props.apto_ciudad.role==='tenant')return 'apto_ciudad';
    const owned=Object.values(h.props).find(p=>p.role==='owner');
    if(owned)return owned.id;
    if(h.props.cuarto_p2.role==='tenant')return 'cuarto_p2';
    return 'casa_barrio';
  },

  // ---------- 1. Compra, Propiedad, Permisos y Acceso Directo sin Bloqueos ----------
  regionalHomeOptions(id){
    const def=HOME_PROPERTIES_DEF[id],pr=this.ensure().props[id];
    if(!def?.groundHome||!pr)return [];
    if(pr.role==='npc_owner')return [[`Vivienda de ${pr.owner}`,()=> 'Esta vivienda está ocupada.']];
    const options=[];
    if(pr.role==='owner'||pr.role==='tenant')
      options.push(['Dormir hasta las 7 de la mañana',()=>sleepHome(id)],
        ['Mi vivienda y muebles',()=>{this.openMyHomeDlg(id);return ''}],
        ['Decorar y cambiar acabados',()=>{PHYS.openHomeDesignDlg(id);return ''}]);
    if(pr.role==='owner')return options;
    const lease=pr.role==='tenant'?`Renovar desde el día ${pr.leaseEnd}`:'Alquilar';
    options.push([`${lease} por 7 días ($${def.rentWeek})`,()=>{
      const current=this.ensure().props[id];
      if(!['none','tenant'].includes(current.role))return 'Vivienda no disponible.';
      const err=payFunds(def.rentWeek,'cash');
      if(err)return err;
      current.leaseEnd=Math.max(S.d,current.leaseEnd||0)+7;
      Object.assign(current,{role:'tenant',keys:true,unlocked:true});
      save();
      const message=`Tienes las llaves de ${def.n} hasta el día ${current.leaseEnd}.`;
      return typeof offerHomePower==="function"?offerHomePower(id,message):message;
    }],[`Comprar vivienda vacía ($${def.price})`,()=>this.buyProperty(id,'cash',{furnished:false})],[`Comprar vivienda amueblada ($${def.price+380})`,()=>this.buyProperty(id,'cash',{furnished:true})]);
    return options;
  },

  stripStarterFurniture(propId){
    const keepKinds=new Set(['door','stairs','shower','toilet','sink']);
    if(typeof B!=='undefined'&&Array.isArray(B)){
      const bMatch=B.find(b=>b&&b.int&&(b.int.id===propId||(propId==='lomas_home'&&b.int.id==='casa_lomas')||(propId==='ensanche_apto'&&b.int.id==='condo_ensanche')));
      if(bMatch&&bMatch.int&&Array.isArray(bMatch.int.st)){
        const removed=new Set(bMatch.int.st.filter(s=>s&&!keepKinds.has(s.k)&&!s.homeFixture&&!s.decorUid));
        bMatch.int.st=bMatch.int.st.filter(s=>s&&!removed.has(s));
        for(const list of [typeof ST!=='undefined'&&ST,typeof MOBJ!=='undefined'&&MOBJ]){
          if(list)for(let i=list.length-1;i>=0;i--)if(removed.has(list[i]))list.splice(i,1);
        }
        if(typeof CO!=='undefined'){
          const rects=new Set([...removed].map(s=>s._collisionRect).filter(Boolean));
          for(let i=CO.length-1;i>=0;i--)if(removed.has(CO[i].modelOwner)||rects.has(CO[i]))CO.splice(i,1);
        }
      }
    }
    if(typeof FLOORS!=='undefined'&&FLOORS[propId]&&Array.isArray(FLOORS[propId].st)){
      FLOORS[propId].st=FLOORS[propId].st.filter(s=>s&&(keepKinds.has(s.k)||s.homeFixture||s.decorUid));
    }
  },

  buildExpansionFloor(propId,expId){
    const ex=HOME_EXPANSIONS[expId];
    if(!ex||typeof FLOORS==='undefined')return null;
    const flId=`exp_${propId}_${expId}`;
    const w=Math.max(8,Math.min(16,(ex.room?.w||5)*2));
    const d=Math.max(6,Math.min(12,(ex.room?.d||4)*2));
    const palette={
      nuevo_bano:{wc:'#e0f2fe',zc:'#cffafe',win:'#bae6fd',ic:'🚿'},
      ampliar_cocina:{wc:'#fef3c7',zc:'#fde68a',win:'#fde68a',ic:'🍳'},
      cocina_exterior:{wc:'#ffedd5',zc:'#fed7aa',win:'#fdba74',ic:'🔥'},
      oficina_casa:{wc:'#e2e8f0',zc:'#cbd5e1',win:'#93c5fd',ic:'💻'},
      lavanderia:{wc:'#e0f2fe',zc:'#bae6fd',win:'#7dd3fc',ic:'🧺'},
      almacen_hogar:{wc:'#f1f5f9',zc:'#cbd5e1',win:'#94a3b8',ic:'📦'},
      sala_entretenimiento:{wc:'#ede9fe',zc:'#ddd6fe',win:'#a78bfa',ic:'🎬'},
      marquesina_garaje:{wc:'#e2e8f0',zc:'#94a3b8',win:'#cbd5e1',ic:'🚗'},
      patio_jardin:{wc:'#dcfce7',zc:'#86efac',win:'#4ade80',ic:'🌿'},
      terraza:{wc:'#fef9c3',zc:'#fde047',win:'#38bdf8',ic:'☀️'},
      balcon:{wc:'#e0f2fe',zc:'#bae6fd',win:'#38bdf8',ic:'🌅'},
      galeria_ext:{wc:'#fef3c7',zc:'#e7d3b0',win:'#fde68a',ic:'🪑'},
      segundo_nivel_casa:{wc:'#fef3c7',zc:'#d6a77a',win:'#93c5fd',ic:'🏢'}
    }[expId]||{wc:'#fef3c7',zc:'#d6a77a',win:'#fde68a',ic:'🛋️'};
    const st=[];
    const backDoor={k:'door',down:1,n:'Volver a la vivienda',i:'Regresa a la sala principal.',x:0,z:d/2-.5,w:1.5,d:.8,h:2,c:'#7f5539',sol:1,o:()=>[['🚪 Volver a la vivienda',()=>{exitFloor();return ''}]]};
    if(expId==='nuevo_bano'){
      st.push(
        {k:'shower',n:'Ducha Nueva',i:'Baño adicional construido.',x:-w/4,z:-d/4,w:1.8,d:1.3,h:2.2,c:'#0ea5e9',sol:1,o:()=>[['🚿 Ducharte',()=>washHome(propId)]]},
        {k:'toilet',n:'Inodoro Nuevo',i:'Inodoro de tu baño adicional.',x:w/4,z:-d/4,w:.85,d:1.0,h:.82,c:'#f8fafc',sol:1,o:()=>[typeof PERSONAL_CARE!=='undefined'&&PERSONAL_CARE.toiletOption?PERSONAL_CARE.toiletOption():['🚽 Usar inodoro',useToilet]]},
        {k:'sink',n:'Lavamanos Nuevo',i:'Lavamanos del baño adicional.',x:0,z:-d/4,w:.95,d:.7,h:.95,c:'#38bdf8',sol:1,o:()=>[['🧼 Lavarte la cara (+25 higiene)',()=>{if(!hasWater('barrio',true))return '💧 Sin agua.';S.y=Math.min(100,S.y+25);adv(5);return 'Te refrescas (+25 higiene).'}]]}
      );
    }else if(expId==='ampliar_cocina'||expId==='cocina_exterior'){
      st.push(
        {k:'stove',n:expId==='cocina_exterior'?'Parrilla / Cocina Exterior':'Estufa Ampliada',i:'Cocina espaciosa para preparar comidas.',x:-w/4,z:-d/4,w:1.2,d:.85,h:.95,c:'#94a3b8',sol:1,o:()=>[['🍳 Cocinar aquí',()=>{craftDlg('cook','cocina');return ''}]]},
        {k:'shelf',n:'Alacena Extendida',i:'Espacio extra para víveres.',x:w/4,z:-d/4,w:1.1,d:.75,h:1.5,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa',()=>{pantryDlg(propId);return ''}]]}
      );
    }else if(expId==='oficina_casa'){
      st.push(
        {k:'desk',n:'Escritorio de Oficina Privada',i:'Estación dedicada para trabajo remoto y estudio.',x:0,z:-d/4,w:2.2,d:1.0,h:.95,c:'#1e3a8a',sol:1,o:()=>[['💻 Trabajo remoto freelance',()=>remoteWork(propId)],['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}]]}
      );
    }else if(expId==='lavanderia'){
      st.push(
        {k:'bench',n:'Estación de Lavandería',i:'Lava tu ropa sin salir de casa.',x:0,z:-d/4,w:1.4,d:.85,h:.95,c:'#38bdf8',sol:1,o:()=>[['🧺 Lavar tu ropa (deja 0% suciedad)',()=>{if(!hasWater('barrio',true))return '💧 Sin agua para lavar.';if(!S.wardrobe)S.wardrobe={dirty:0,daysSame:0};S.wardrobe.dirty=0;S.wardrobe.daysSame=0;adv(20);return '🧺 Ropa lavada y limpia en tu lavandería (0% suciedad).'}]]}
      );
    }else if(expId==='almacen_hogar'){
      st.push(
        {k:'chest',n:'Bodega / Almacén Doméstico (24 esp)',i:'Almacenamiento ampliado bajo llave.',x:0,z:-d/4,w:1.6,d:.95,h:1.1,c:'#92400e',sol:1,o:()=>[['🧰 Abrir Almacén (24 esp)',()=>{stashDlg(24,propId);return ''}]]}
      );
    }else if(expId==='sala_entretenimiento'){
      st.push(
        {k:'sofa',n:'Sofá de Entretenimiento',i:'Descansa y sube tu ánimo y ocio.',x:0,z:-d/4,w:2.6,d:1.1,h:.6,c:'#7c3aed',sol:1,o:()=>[['🎬 Relajarte en la Sala de Entretenimiento (+25 ocio)',()=>{if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(6,25);S.e=Math.min(100,S.e+8);adv(30);return '🎬 Pasaste un buen rato en tu sala de entretenimiento (+25 ocio, +8 energía).'}]]}
      );
    }else if(expId==='marquesina_garaje'){
      st.push(
        {k:'bench',n:'Banco de Herramientas del Garaje',i:'Espacio techado para mantenimiento y herramientas.',x:-w/4,z:-d/4,w:1.5,d:.85,h:.92,c:'#64748b',sol:1,o:()=>[['🛠️ Mesa de Herramientas del Garaje',()=>{craftDlg('tool','mesa_trabajo');return ''}]]}
      );
    }else if(['patio_jardin','terraza','balcon','galeria_ext','ampliar_sala'].includes(expId)){
      st.push(
        {k:'sofa',n:`Zona de descanso · ${ex.room.n}`,i:'Espacio abierto y ventilado de tu ampliación.',x:0,z:-d/4,w:2.2,d:1.0,h:.65,c:'#0d9488',sol:1,o:()=>[[`${palette.ic} Descansar en ${ex.room.n} (+15 ocio, +10 energía)`,()=>{if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(5,15);S.e=Math.min(100,S.e+10);adv(25);return `${palette.ic} Disfrutaste un momento en ${ex.room.n} (+15 ocio, +10 energía).`}]]}
      );
    }else{
      st.push(
        {k:'bed',n:`Cama · ${ex.room.n}`,i:'Habitación adicional lista para descansar.',x:-w/4,z:-d/4,w:2.2,d:1.5,h:.68,c:'#0d9488',sol:1,o:()=>[['🛌 Descansar aquí',()=>sleepHome(propId)]]},
        {k:'wardrobe',n:'Armario',i:'Guardarropa de la habitación.',x:w/4,z:-d/4,w:1.1,d:.85,h:1.85,c:'#78350f',sol:1,o:()=>[['👕 Abrir Armario',()=>{closetDlg();return ''}]]}
      );
    }
    st.push(backDoor);
    FLOORS[flId]={id:flId,n:`${palette.ic} ${ex.room.n} · Ampliación`,w,d,h:3.3,wc:palette.wc,sp:[0,d/2-1.4],win:palette.win,
      zones:[{x:-w/2,z:-d/2,w,d,c:palette.zc,lb:ex.room.n}],walls:[],st,npcs:[]};
    return flId;
  },

  syncExpansionFloors(propId){
    const h=this.ensure(),pr=h.props[propId];
    if(!pr||!Array.isArray(pr.expansions))return[];
    return pr.expansions.map(expId=>({expId,flId:this.buildExpansionFloor(propId,expId),name:HOME_EXPANSIONS[expId]?.room?.n||expId})).filter(x=>x.flId);
  },

  buyProperty(propId,payMode,opts={}){
    const h=this.ensure(),def=HOME_PROPERTIES_DEF[propId],pr=h.props[propId];
    if(!def||!pr||!def.price)return'Propiedad no disponible para compra.';
    if(pr.role==='owner')return`Ya eres propietario de ${pr.n}. Puedes entrar libremente.`;
    if(pr.role==='npc_owner')return`${pr.n} ya fue comprada por ${pr.owner}. Busca otra vivienda o espera una venta.`;
    const furnished=!!opts.furnished;
    const totalPrice=def.price+(furnished?380:0);
    const err=payFunds(totalPrice,payMode||'cash');
    if(err)return err;
    pr.owner='Jugador';pr.role='owner';pr.keys=true;pr.unlocked=true;pr.furnished=furnished;
    if(!furnished)this.stripStarterFurniture(propId);
    if(propId==='casa_barrio'){S.home.ownBarrio=1;if(typeof PHYS!=='undefined')PHYS.syncHomeBuilding()}
    if(propId==='apto_ciudad')S.home.ownApto=1;
    H('g',8);H('m',8);
    news(`Compraste ${pr.n} (${furnished?'amueblada':'vacía para decorar'}). Acceso residencial y llaves activadas.`);
    save();
    const message=`🏡 ¡Felicidades! Compraste ${pr.n} ${furnished?'amueblada':'vacía'} (-$${totalPrice}). ${furnished?'Incluye mobiliario básico.':'Abre Mi vivienda en el teléfono para colocar muebles. En Mapa → Casa y vehículos puedes marcar la entrada.'}`;
    return typeof offerHomePower==="function"?offerHomePower(propId,message):message;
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
    if(itemId==='inversor_hogar'){S.util=S.util||{};S.util.inv=1}
    if(itemId==='botellon_3d'){
      if(typeof ensureWaterState==='function')ensureWaterState();
      if(S.water&&S.water.containers&&S.water.containers.botellon){
        const b=S.water.containers.botellon;
        b.owned=1;b.level=Math.max(b.level||0,b.capacity||18.9);b.placedAt=pid;
      }
    }
    if(itemId==='tanque_gas_3d'){
      if(typeof ensureGasState==='function')ensureGasState();
      if(S.gas&&S.gas.tank){
        const t=S.gas.tank;
        t.owned=1;t.level=Math.max(t.level||0,t.capacity||100);t.placedAt=pid;
      }
    }
    this.syncGroundHomeObjects(pid);
    save();
    if(placed.ok)return{ok:true,uid:placed.uid,msg:`🏠 Compraste e instalaste ${it.n} en ${placed.roomName} (-$${total}). Ya es visible en 3D dentro de tu vivienda.`};
    h.storage.push({itemId,propId:pid,boughtD:S.d});
    return{ok:true,uid:null,msg:`📦 Compraste ${it.n} (-$${total}). Guardado en almacén doméstico: usa «Colocar en 3D» para ubicarlo.`};
  },

  itemVisualMeta(itemId){
    const it=HOME_CATALOG[itemId]||{n:itemId,cat:'mobiliario',w:1,d:1};
    const byId={
      botellon_3d:{k:'water_jug',w:.55,d:.55,h:1.34,c:'#38bdf8'},
      tanque_gas_3d:{k:'gas_cylinder',w:.52,d:.52,h:1.06,c:'#ea580c'},
      inversor_hogar:{k:'inverter',w:.72,d:.52,h:1.08,c:'#0f766e'},
      camara_hogar:{k:'camera',w:.42,d:.42,h:1.95,c:'#1e293b'},
      alarma_hogar:{k:'alarm',w:.45,d:.35,h:1.55,c:'#dc2626'},
      cerradura_ref:{k:'alarm',w:.42,d:.32,h:1.35,c:'#475569'},
      detector_humo:{k:'alarm',w:.38,d:.38,h:1.85,c:'#f8fafc'},
      estacion_limpieza_hogar:{k:'cleaning_station',w:.62,d:.52,h:1.15,c:'#0ea5e9'},
      aspiradora:{k:'cleaning_station',w:.55,d:.5,h:1.05,c:'#2563eb'},
      zafacon_hogar:{k:'bin',w:.45,d:.45,h:.7,c:'#64748b'},
      fregadero_trastes:{k:'sink',w:1.1,d:.65,h:.94,c:'#cbd5e1'},
      abanico_techo:{k:'fan',w:1.1,d:1.1,h:1.85,c:'#8b5e3c'},
      abanico_pared:{k:'fan',w:.7,d:.5,h:1.7,c:'#cbd5e1'},
      lavadora:{k:'washer',w:.82,d:.75,h:.98,c:'#f1f5f9'},
      secadora:{k:'washer',w:.82,d:.75,h:.98,c:'#e2e8f0'},
      plancha:{k:'table',w:.65,d:.45,h:.85,c:'#94a3b8'},
      aire_ac:{k:'ac_unit',w:1.0,d:.42,h:1.7,c:'#f8fafc'},
      extractor:{k:'ac_unit',w:.65,d:.4,h:1.65,c:'#cbd5e1'},
      tv_smart:{k:'tv',w:1.15,d:.42,h:1.05,c:'#0f172a'},
      equipo_sonido:{k:'speaker',w:.65,d:.52,h:1.25,c:'#1e293b'},
      bocinas_bt:{k:'speaker',w:.52,d:.45,h:.88,c:'#334155'},
      cama_infantil:{k:'bed',w:1.5,d:1.2,h:.82,c:'#a78bfa'},
      mesa_dibujo_kids:{k:'table',w:.95,d:.7,h:.68,c:'#facc15'},
      estante_peluches:{k:'shelf',w:1.05,d:.5,h:1.35,c:'#d97706'},
      alfombra_arcoiris:{k:'rug',w:1.2,d:1.2,h:.07,c:'#a78bfa'},
      lampara_luna:{k:'lamp',w:.5,d:.4,h:1.15,c:'#fde68a'},
      casita_juegos:{k:'tent',w:1.25,d:1.2,h:1.4,c:'#a78bfa'},
      lampara_techo:{k:'lamp',w:.5,d:.5,h:1.85,c:'#fef08a'},
      espejo_bano:{k:'sink',w:.72,d:.3,h:1.2,c:'#bae6fd'},
      consola:{k:'tv',w:.72,d:.45,h:.78,c:'#1d4ed8'},
      nevera:{k:'fridge',w:.92,d:.8,h:1.75,c:'#dbeafe'},
      congelador:{k:'fridge',w:1.0,d:.8,h:1.12,c:'#bae6fd'},
      estufa:{k:'stove',w:.92,d:.75,h:.95,c:'#f8fafc'},
      microondas:{k:'stove',w:.62,d:.48,h:.82,c:'#cbd5e1'},
      freidora_aire:{k:'stove',w:.52,d:.48,h:.82,c:'#334155'},
      cafetera:{k:'stove',w:.48,d:.45,h:.82,c:'#1e293b'},
      tostadora:{k:'stove',w:.48,d:.42,h:.78,c:'#94a3b8'},
      licuadora:{k:'counter',w:.48,d:.45,h:.82,c:'#38bdf8'},
      purificador:{k:'water_jug',w:.52,d:.52,h:1.22,c:'#0ea5e9'},
      cama_basica:{k:'bed',w:1.8,d:1.3,h:.68,c:'#3b82f6'},
      cama_ortopedica:{k:'bed',w:2.0,d:1.4,h:.72,c:'#1d4ed8'},
      sofa:{k:'sofa',w:1.8,d:.9,h:.55,c:'#ea580c'},
      mesa_comedor:{k:'table',w:1.35,d:.9,h:.78,c:'#a47148'},
      mesa_hogar:{k:'mesa_hogar',w:1.35,d:.75,h:.82,c:'#92400e'},
      armario:{k:'wardrobe',w:1.15,d:.65,h:1.8,c:'#78350f'},
      escritorio:{k:'desk',w:1.3,d:.75,h:.88,c:'#475569'},
      estanteria:{k:'shelf',w:1.05,d:.48,h:1.65,c:'#92400e'},
      lampara_pie:{k:'lamp',w:.45,d:.45,h:1.62,c:'#fde68a'},
      lampara_techo:{k:'lamp',w:.48,d:.48,h:1.75,c:'#fef08a'},
      calentador_agua:{k:'boiler',w:.55,d:.5,h:1.05,c:'#e2e8f0'}
    };
    if(byId[itemId])return byId[itemId];
    const k=it.cat==='clima'?'fan':it.cat==='entretenimiento'?'tv':it.cat==='cocina'?'fridge':it.cat==='limpieza'?'washer':it.cat==='iluminacion'?'lamp':it.cat==='bano'?'sink':it.cat==='seguridad'?'alarm':'table';
    const c=it.cat==='clima'?'#8fd3e6':it.cat==='entretenimiento'?'#334155':it.cat==='cocina'?'#d9e8ed':it.cat==='seguridad'?'#dc2626':'#a47b64';
    return{k,w:Math.min((it.w||1)*.72,1.25),d:Math.min((it.d||1)*.72,1.05),h:k==='fridge'?1.55:k==='tv'?1.0:.9,c};
  },

  _buildBotellonStation(propId,x,z,parentBld){
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    const lvl=bot?Number(bot.level||0):18.9,cap=bot?Number(bot.capacity||18.9):18.9;
    return{k:'water_jug',n:'💧 Botellón de Agua 3D',i:`Botellón de agua potable instalado en casa (${lvl.toFixed(1)}/${cap} L).`,x,z,w:.55,d:.55,h:1.34,c:'#38bdf8',sol:1,b:parentBld||undefined,homeFixture:propId,placedUid:'__botellon__',o:()=>[
      [`💧 Beber agua potable (${(S.water?.containers?.botellon?.level||0).toFixed(1)}/${S.water?.containers?.botellon?.capacity||18.9} L)`,()=>drinkHomeBotellon(propId)],
      ...(typeof PHYS!=='undefined'?[['📐 Mover libremente en 3D',()=>{PHYS.startDecorPlace(propId,'botellon_agua','💧 Botellón de Agua 3D','#38bdf8','water_jug',.55,.55,1.34,{ignoreUid:'__botellon__'});return ''}]]:[]),
      ['📦 Recoger Botellón al inventario (para recargar en colmado)',()=>pickUpBotellonFromHome(propId)]
    ]};
  },

  _buildGasStation(propId,x,z,parentBld){
    const gt=S.gas&&S.gas.tank;
    const lvl=gt?Math.round(gt.level||0):100;
    return{k:'gas_cylinder',n:'🔥 Tanque de Gas GLP 3D',i:`Cilindro de gas GLP (25 lb) conectado a tu estufa (${lvl}% gas).`,x,z,w:.52,d:.52,h:1.06,c:'#ea580c',sol:1,b:parentBld||undefined,homeFixture:propId,placedUid:'__gas__',o:()=>[
      [`🍳 Cocinar con estufa a Gas GLP (${Math.round(S.gas?.tank?.level||0)}% gas)`,()=>{craftDlg('cook','cocina');return ''}],
      ...(typeof PHYS!=='undefined'?[['📐 Mover libremente en 3D',()=>{PHYS.startDecorPlace(propId,'tanque_gas','🔥 Tanque de Gas GLP 3D','#ea580c','gas_cylinder',.52,.52,1.06,{ignoreUid:'__gas__'});return ''}]]:[]),
      ['📦 Desconectar y recoger Tanque de Gas (para recargar en Planta de Gas)',()=>pickUpGasTankFromHome(propId)]
    ]};
  },

  setPlacedWorldPos(propId,uid,x,z,rot){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&pr.placed.find(p=>p.uid===uid);
    if(!obj)return{ok:false,msg:'Objeto no encontrado.'};
    obj.worldX=+Number(x).toFixed(2);
    obj.worldZ=+Number(z).toFixed(2);
    obj.worldPropId=propId;
    if(Number.isFinite(rot))obj.rot=rot%360;
    this.syncGroundHomeObjects(propId);
    save();
    return{ok:true,msg:`📐 ${HOME_CATALOG[obj.itemId]?.n||obj.itemId} colocado en (${obj.worldX}, ${obj.worldZ}).`};
  },

  placeStoredItemAtWorldPos(index,propId,x,z,rot){
    const h=this.ensure(),entry=h.storage[index],pr=h.props[propId];
    if(!entry||!pr||!['owner','tenant'].includes(pr.role))return{ok:false,msg:'Artículo o vivienda no disponible.'};
    if(entry.propId&&entry.propId!==propId)return{ok:false,msg:'El artículo está guardado en otra vivienda.'};
    const it=HOME_CATALOG[entry.itemId];
    if(!it)return{ok:false,msg:'Artículo no encontrado.'};
    const roomId=(pr.rooms[0]&&pr.rooms[0].id)||'sala';
    const uid=`hi_${it.id}_${S.d}_${pr.placed.length}_${Math.floor(Math.random()*999)}`;
    pr.placed.push({
      uid,itemId:it.id,roomId,x:0,z:0,rot:rot||0,
      worldX:+Number(x).toFixed(2),worldZ:+Number(z).toFixed(2),worldPropId:propId,
      on:it.id==='nevera'||it.id==='congelador'?1:0,
      speed:it.speeds?1:0,targetTemp:it.tempRange?22:0,channel:it.channels?0:0,
      condition:100,maintDue:0
    });
    h.storage.splice(index,1);
    if(it.id==='inversor_hogar'){S.util=S.util||{};S.util.inv=1}
    if(it.id==='botellon_3d'&&S.water&&S.water.containers&&S.water.containers.botellon){
      const b=S.water.containers.botellon;b.owned=1;b.level=Math.max(b.level||0,b.capacity||18.9);b.placedAt=propId;b.x=+Number(x).toFixed(2);b.z=+Number(z).toFixed(2);
    }
    if(it.id==='tanque_gas_3d'&&S.gas&&S.gas.tank){
      const t=S.gas.tank;t.owned=1;t.level=Math.max(t.level||0,t.capacity||100);t.placedAt=propId;t.x=+Number(x).toFixed(2);t.z=+Number(z).toFixed(2);
    }
    this.syncGroundHomeObjects(propId);
    save();
    return{ok:true,uid,msg:`✅ Instalaste ${it.n} libremente en 3D (${(+Number(x).toFixed(2))}, ${(+Number(z).toFixed(2))}).`};
  },

  syncGroundHomeObjects(propId){
    if(typeof B==='undefined')return 0;
    const h=this.ensure();
    const targets=propId?[propId]:Object.keys(h.props);
    let total=0;
    for(const pid of targets){
      const pr=h.props[pid];
      if(pr?.role==='owner'&&pr.furnished===false)this.stripStarterFurniture(pid);
      const hb=B.find(b=>b&&b.int&&b.int.id===pid);
      if(!pr||!hb||!hb.int||!Array.isArray(hb.int.st))continue;
      if(typeof ST!=='undefined'){
        for(let i=ST.length-1;i>=0;i--)if(ST[i].homeFixture===pid&&ST[i].b===hb)ST.splice(i,1);
      }
      hb.int.st=hb.int.st.filter(s=>s.homeFixture!==pid);
      if(!['owner','tenant'].includes(pr.role))continue;
      const occupied=hb.int.st.map(s=>({x:s.x,z:s.z,w:s.w||1,d:s.d||1,k:s.k,
        category:homeVisualCategory(HOME_CATALOG[s.homeItemId])}));
      const x0=hb.x-hb.w/2+.6,x1=hb.x+hb.w/2-.6,z0=hb.z-hb.d/2+.55,z1=hb.z+hb.d/2-.95;
      const side=hb.int.entrySide||'north';
      const door={side,width:hb.int.dw||1.8,
        x:hb.x+(side==='east'?hb.w/2:side==='west'?-hb.w/2:0),
        z:hb.z+(side==='north'?hb.d/2:side==='south'?-hb.d/2:0)};
      const groundZones=hb.int.editorZones||[
        {x:hb.x-hb.w/2,z:hb.z-hb.d/2,w:hb.w/3,d:hb.d,lb:'Dormitorio'},
        {x:hb.x-hb.w/6,z:hb.z-hb.d/2,w:hb.w/3,d:hb.d,lb:'Cocina'},
        {x:hb.x+hb.w/6,z:hb.z-hb.d/2,w:hb.w/3,d:hb.d,lb:'Sala'}
      ];
      const findSpot=(w,d,category='mobiliario',roomId='')=>{
        const organized=homeOrganizedSpot(groundZones,occupied,w,d,{category,roomId,door});
        if(organized)return organized;
        const zList=[];
        if(category==='seguridad'){zList.push(z0+.15,z0+.85,z1-.25);for(let z=z0+.45;z<=z1;z+=.65)zList.push(z)}
        else{for(let z=z0+.35;z<=z1;z+=.65)zList.push(z)}
        for(const z of zList){
          for(let x=x0;x<=x1;x+=.72){
            if(Math.abs(x-door.x)<1.25&&z>door.z-1.65)continue;
            if(occupied.some(o=>Math.abs(o.x-x)<(o.w+w)/2+.12&&Math.abs(o.z-z)<(o.d+d)/2+.12))continue;
            return{x:+x.toFixed(2),z:+z.toFixed(2)};
          }
        }
        return{x:+(hb.x-hb.w/2+w/2+.18).toFixed(2),
          z:+(hb.z-hb.d/2+d/2+.18).toFixed(2)};
      };
      const pushFixture=(stObj)=>{
        occupied.push(stObj);
        hb.int.st.push(stObj);
        if(typeof ST!=='undefined')ST.push(stObj);
        total++;
      };
      let hasBotellon=false,hasGas=false,hasInverter=false;
      for(const placed of pr.placed){
        const it=HOME_CATALOG[placed.itemId];if(!it)continue;
        if(placed.itemId==='botellon_3d'){
          hasBotellon=true;
          const bot=S.water&&S.water.containers&&S.water.containers.botellon;
          const pos=(bot&&Number.isFinite(bot.x)&&Number.isFinite(bot.z))?{x:bot.x,z:bot.z}:(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===pid)?{x:placed.worldX,z:placed.worldZ}:findSpot(.55,.55,'cocina');
          pushFixture(this._buildBotellonStation(pid,pos.x,pos.z,hb));
          continue;
        }
        if(placed.itemId==='tanque_gas_3d'){
          hasGas=true;
          const gt=S.gas&&S.gas.tank;
          const pos=(gt&&Number.isFinite(gt.x)&&Number.isFinite(gt.z))?{x:gt.x,z:gt.z}:(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===pid)?{x:placed.worldX,z:placed.worldZ}:findSpot(.52,.52,'cocina');
          pushFixture(this._buildGasStation(pid,pos.x,pos.z,hb));
          continue;
        }
        if(placed.itemId==='inversor_hogar')hasInverter=true;
        const vis=this.itemVisualMeta(placed.itemId);
        const swapped=placed.rot===90||placed.rot===270;
        const vw=swapped?vis.d:vis.w,vd=swapped?vis.w:vis.d;
        const category=homeVisualCategory(it);
        const pos=(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===pid)?{x:placed.worldX,z:placed.worldZ}:findSpot(vw,vd,category,placed.roomId);
        const stObj={
          k:vis.k,n:it.n,i:it.desc,x:pos.x,z:pos.z,w:vw,d:vd,h:vis.h,c:vis.c,rot:placed.rot||0,
          sol:vis.k==='camera'||vis.k==='alarm'||['alfombra_arcoiris','lampara_techo','abanico_techo'].includes(placed.itemId)?0:1,b:hb,homeFixture:pid,homeItemId:placed.itemId,placedUid:placed.uid,
          surfaceVariant:it.surfaceVariant||undefined,surfaceSlots:it.surfaceSlots||undefined,
          o:()=>[
            ...(this.itemAction(it)?[['Usar · '+this.itemAction(it),()=>{const result=this.useAppliance(pid,placed.uid);save();return result.msg}]]:[]),
            ...(placed.on&&it.needsPower?[[`Apagar ${it.n}`,()=>this.toggleAppliance(pid,placed.uid).msg]]:[]),
            ...(typeof PHYS!=='undefined'?[[`📐 Mover ${it.n} libremente en 3D`,()=>{PHYS.startDecorPlace(pid,placed.itemId,it.n,vis.c,vis.k,vw,vd,vis.h,{homePlacedUid:placed.uid,ignoreUid:placed.uid,origRot:placed.rot||0});return ''}]]:[]),
            [`⚙️ Gestionar ${it.n}`,()=>{this.openItemDlg(pid,placed.uid);return ''}]
          ]
        };
        if(it.surfaceVariant&&typeof SURFACE_SYS!=='undefined')SURFACE_SYS.bindSurface(stObj,it.surfaceVariant,[]);
        pushFixture(stObj);
      }
      const bot=S.water&&S.water.containers&&S.water.containers.botellon;
      if(!hasBotellon&&bot&&bot.placedAt===pid){
        const bp=(Number.isFinite(bot.x)&&Number.isFinite(bot.z))?{x:bot.x,z:bot.z}:findSpot(.55,.55,'cocina');
        pushFixture(this._buildBotellonStation(pid,bp.x,bp.z,hb));
      }
      const gt=S.gas&&S.gas.tank;
      if(!hasGas&&gt&&gt.placedAt===pid){
        const gp=(Number.isFinite(gt.x)&&Number.isFinite(gt.z))?{x:gt.x,z:gt.z}:findSpot(.52,.52,'cocina');
        pushFixture(this._buildGasStation(pid,gp.x,gp.z,hb));
      }
      if(!hasInverter&&S.util&&S.util.inv){
        const ip=findSpot(.72,.52,'seguridad');
        pushFixture({k:'inverter',n:'🔋 Inversor Residencial',i:'Banco de baterías e inversor activo: consulta la carga y mejora su capacidad.',x:ip.x,z:ip.z,w:.72,d:.52,h:1.08,c:'#0f766e',sol:1,b:hb,homeFixture:pid,o:()=>[
          ['🔋 Ver carga y mejorar Inversor',()=>{if(typeof openInverterDlg==='function')openInverterDlg(pid);else if(typeof utilDlg==='function')utilDlg(pid);return ''}],
          ['🔌 Abrir panel UBOX',()=>{if(typeof utilDlg==='function')utilDlg(pid);return ''}]
        ]});
      }
    }
    return total;
  },

  floorObjects(propId){
    if(typeof FLOORS==='undefined'||!FLOORS[propId])return[];
    const pr=this.ensure().props[propId],fl=FLOORS[propId];
    const hasHomeAccess=(pr&&['owner','tenant'].includes(pr.role))
      ||(propId==='cuarto_p2'&&S.rent>=S.d)
      ||(propId==='pension_palma_p2'&&S.rent>=S.d)
      ||(propId==='casa_barrio'&&S.home&&S.home.ownBarrio)
      ||(propId==='apto_ciudad'&&S.home&&(S.home.ownApto||S.home.aptoRent>=S.d));
    const botPlacedHere=!!(S.water&&S.water.containers&&S.water.containers.botellon&&S.water.containers.botellon.placedAt===propId);
    const gasPlacedHere=!!(S.gas&&S.gas.tank&&S.gas.tank.placedAt===propId);
    if(!hasHomeAccess&&!botPlacedHere&&!gasPlacedHere)return[];
    const zones=fl.zones.filter(z=>z.z<0&&z.w>3);
    const searchZones=zones.length?zones:fl.zones;
    const occupied=fl.st.filter(s=>s.sol).map(s=>({x:s.x,z:s.z,w:s.w||1,d:s.d||1,k:s.k,
      category:homeVisualCategory(HOME_CATALOG[s.homeItemId])}));
    const objects=[];
    const side=fl.entrySide||'north';
    const door={side,width:fl.dw||1.8,
      x:side==='east'?fl.w/2:side==='west'?-fl.w/2:0,
      z:side==='north'?fl.d/2:side==='south'?-fl.d/2:0};
    const findFreeSpot=(w,d,order,category='mobiliario',roomId='')=>{
      const organized=homeOrganizedSpot(fl.zones,occupied,w,d,{category,roomId,door});
      if(organized)return organized;
      for(const zone of order.filter(Boolean)){
        for(let z=zone.z+.65;z<zone.z+zone.d-.5;z+=.95)for(let x=zone.x+.7;x<zone.x+zone.w-.5;x+=1.0){
          if(occupied.some(o=>Math.abs(o.x-x)<(o.w+w)/2+.12&&Math.abs(o.z-z)<(o.d+d)/2+.12))continue;
          return{x:+x.toFixed(2),z:+z.toFixed(2)};
        }
      }
      return{x:+(-fl.w/2+w/2+.18).toFixed(2),
        z:+(-fl.d/2+d/2+.18).toFixed(2)};
    };
    let hasBotellon=false,hasGas=false,hasInverter=false;
    for(const placed of (pr&&Array.isArray(pr.placed)?pr.placed:[])){
      const it=HOME_CATALOG[placed.itemId];if(!it)continue;
      if(placed.itemId==='botellon_3d'){
        hasBotellon=true;
        const bot=S.water&&S.water.containers&&S.water.containers.botellon;
        const bp=(bot&&Number.isFinite(bot.x)&&Number.isFinite(bot.z))?{x:bot.x,z:bot.z}:(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===propId)?{x:placed.worldX,z:placed.worldZ}:findFreeSpot(.55,.55,[searchZones[0],searchZones[2],searchZones[1]],'cocina');
        const bm=this._buildBotellonStation(propId,bp.x,bp.z,null);
        occupied.push(bm);objects.push(bm);
        continue;
      }
      if(placed.itemId==='tanque_gas_3d'){
        hasGas=true;
        const gt=S.gas&&S.gas.tank;
        const gp=(gt&&Number.isFinite(gt.x)&&Number.isFinite(gt.z))?{x:gt.x,z:gt.z}:(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===propId)?{x:placed.worldX,z:placed.worldZ}:findFreeSpot(.52,.52,[searchZones[2],searchZones[0],searchZones[1]],'cocina');
        const gm=this._buildGasStation(propId,gp.x,gp.z,null);
        occupied.push(gm);objects.push(gm);
        continue;
      }
      if(placed.itemId==='inversor_hogar')hasInverter=true;
      const vis=this.itemVisualMeta(placed.itemId);
      const swapped=placed.rot===90||placed.rot===270;
      const vw=swapped?vis.d:vis.w,vd=swapped?vis.w:vis.d;
      const order=it.cat==='cocina'?[searchZones[0],searchZones[2],searchZones[1]]:it.cat==='bano'||it.cat==='limpieza'?[searchZones[1],searchZones[0],searchZones[2]]:[searchZones[2],searchZones[0],searchZones[1]];
      const category=homeVisualCategory(it);
      const pos=(Number.isFinite(placed.worldX)&&Number.isFinite(placed.worldZ)&&placed.worldPropId===propId)?{x:placed.worldX,z:placed.worldZ}:findFreeSpot(vw,vd,order,category,placed.roomId);
      const model={k:vis.k,n:it.n,i:it.desc,x:pos.x,z:pos.z,w:vw,d:vd,h:vis.h,c:vis.c,rot:placed.rot||0,sol:vis.k==='camera'||vis.k==='alarm'||['alfombra_arcoiris','lampara_techo','abanico_techo'].includes(placed.itemId)?0:1,homeFixture:propId,homeItemId:placed.itemId,placedUid:placed.uid,surfaceVariant:it.surfaceVariant||undefined,surfaceSlots:it.surfaceSlots||undefined,o:()=>[
        ...(this.itemAction(it)?[['Usar · '+this.itemAction(it),()=>{const result=this.useAppliance(propId,placed.uid);save();return result.msg}]]:[]),
        ...(placed.on&&it.needsPower?[[`Apagar ${it.n}`,()=>this.toggleAppliance(propId,placed.uid).msg]]:[]),...(typeof PHYS!=='undefined'?[[`📐 Mover ${it.n} libremente en 3D`,()=>{PHYS.startDecorPlace(propId,placed.itemId,it.n,vis.c,vis.k,vw,vd,vis.h,{homePlacedUid:placed.uid,ignoreUid:placed.uid,origRot:placed.rot||0});return ''}]]:[]),[`⚙️ Gestionar ${it.n}`,()=>{this.openItemDlg(propId,placed.uid);return ''}]]};
      if(it.surfaceVariant&&typeof SURFACE_SYS!=='undefined')SURFACE_SYS.bindSurface(model,it.surfaceVariant,[]);
      occupied.push(model);objects.push(model);
    }
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    if(!hasBotellon&&bot&&bot.placedAt===propId){
      const bp=(Number.isFinite(bot.x)&&Number.isFinite(bot.z))?{x:bot.x,z:bot.z}:findFreeSpot(.55,.55,[searchZones[0],searchZones[2],searchZones[1]],'cocina');
      const bm=this._buildBotellonStation(propId,bp.x,bp.z,null);
      occupied.push(bm);objects.push(bm);
    }
    const gt=S.gas&&S.gas.tank;
    if(!hasGas&&gt&&gt.placedAt===propId){
      const gp=(Number.isFinite(gt.x)&&Number.isFinite(gt.z))?{x:gt.x,z:gt.z}:findFreeSpot(.52,.52,[searchZones[2],searchZones[0],searchZones[1]],'cocina');
      const gm=this._buildGasStation(propId,gp.x,gp.z,null);
      occupied.push(gm);objects.push(gm);
    }
    if(!hasInverter&&S.util&&S.util.inv){
      const ip=findFreeSpot(.72,.52,[searchZones[2],searchZones[0],searchZones[1]],'seguridad');
      const im={k:'inverter',n:'🔋 Inversor Residencial',i:'Banco de baterías e inversor activo: consulta la carga y mejora su capacidad.',x:ip.x,z:ip.z,w:.72,d:.52,h:1.08,c:'#0f766e',sol:1,o:()=>[
        ['🔋 Ver carga y mejorar Inversor',()=>{if(typeof openInverterDlg==='function')openInverterDlg(propId);else if(typeof utilDlg==='function')utilDlg(propId);return ''}],
        ['🔌 Abrir panel UBOX',()=>{if(typeof utilDlg==='function')utilDlg(propId);return ''}]
      ]};
      occupied.push(im);objects.push(im);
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
    this.syncGroundHomeObjects(propId);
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
    obj.rot=newRot;this.syncGroundHomeObjects(propId);save();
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
          Object.assign(obj,{roomId,x,z,rot});
          delete obj.worldX;delete obj.worldZ;delete obj.worldPropId;
          this.syncGroundHomeObjects(propId);
          save();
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

  toggleAppliance(propId,uid,opts,decor=null){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&(decor||pr.placed.find(p=>p.uid===uid));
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
    if(o.channel!==undefined&&it.channels){
      obj.channel=o.channel%it.channels.length;
      obj.screenChannel=obj.channel;
    }
    const watts=this.powerLoadWatts(propId);
    if(watts>pr.powerCap){
      obj.on=0;
      return{ok:false,msg:`⚡ ¡Sobrecarga eléctrica! (${watts}W > ${pr.powerCap}W). Apaga otro equipo o amplía la red.`};
    }
    save();
    return{ok:true,on:!!obj.on,watts,msg:`${obj.on?'🟢 Encendido':'⚪ Apagado'}: ${it.n}${obj.on&&it.speeds?` (Vel. ${obj.speed})`:''}${obj.on&&it.tempRange?` (${obj.targetTemp}°C)`:''} · Consumo total hogar: ${watts}W.`};
  },

  decorActions(pid,item){
    const itemId=({smart_tv:'tv_smart',aire_acondicionado:'aire_ac'})[item.itemId]||item.itemId;
    const it=HOME_CATALOG[itemId];
    if(!it)return [];
    const run=(toggle=false)=>{
      const obj={condition:100,channel:0,...item,itemId};
      const result=toggle?this.toggleAppliance(pid,item.uid,{},obj):this.useAppliance(pid,item.uid,null,obj);
      item.on=obj.on;item.channel=obj.channel;item.screenChannel=obj.screenChannel;save();
      return result.msg;
    };
    const label=this.itemAction(it),actions=[];
    if(label)actions.push([label,()=>run()]);
    if(it.needsPower&&item.on)actions.push(['Apagar '+it.n,()=>run(true)]);
    return actions;
  },

  itemAction(it){
    const labels={tv_smart:'Ver televisión y cambiar de canal',nevera:'Revisar alimentos',congelador:'Revisar congelados',estufa:'Cocinar ($4)',microondas:'Calentar comida ($3)',licuadora:'Preparar batida',freidora_aire:'Preparar tostones ($4)',cafetera:'Preparar café',tostadora:'Preparar tostadas ($2)',purificador:'Beber agua',lavadora:'Lavar ropa con detergente',aspiradora:'Aspirar la vivienda',estacion_limpieza_hogar:'Limpiar la vivienda',camara_hogar:'Activar vigilancia',alarma_hogar:'Activar alarma',botellon_3d:'Beber agua',tanque_gas_3d:'Abrir recetas',inversor_hogar:'Consultar respaldo'};
    return labels[it.id]||(it.cat==='clima'?'Climatizar la habitación':it.needsPower?'Encender '+it.n:'');
  },

  useAppliance(propId,uid,action,decor=null){
    const h=this.ensure(),pr=h.props[propId];
    const obj=pr&&(decor||pr.placed.find(p=>p.uid===uid));
    if(!obj)return{ok:false,msg:'Objeto no encontrado.'};
    const it=HOME_CATALOG[obj.itemId];
    if(obj.condition<=10)return{ok:false,msg:`⚠️ ${it.n} necesita reparación.`};

    if(it.id==='tv_smart'){
      if(!this.hasPower(propId))return{ok:false,msg:'⚡ Sin luz eléctrica no funciona el televisor.'};
      obj.on=1;
      if(typeof PLAYER_LIFE!=='undefined'){advanceGameMinutes(15,'tv');PLAYER_LIFE.gain(0,20)}
      obj.channel=obj.channel||0;
      obj.screenChannel=obj.channel%it.channels.length;
      const ch=it.channels[obj.screenChannel];
      obj.channel=(obj.channel+1)%it.channels.length;
      S.e=Math.min(100,S.e+12);
      const topNews=(S.life&&S.life.newsPortal&&S.life.newsPortal[0])?S.life.newsPortal[0].title:(S.news[0]||'Jornada tranquila en Isla Cero.');
      return{ok:true,channel:ch,msg:`📺 Viendo «${ch}» en ${it.n}: ${topNews} (+12 energía · +20 ocio · 15 min).`};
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
    if(it.id==='botellon_3d'){
      if(typeof drinkHomeBotellon==='function')return{ok:true,msg:drinkHomeBotellon(propId)};
      S.thirst=Math.min(100,(S.thirst||0)+36);return{ok:true,msg:'💧 Bebiste agua fresca del Botellón 3D (+36 sed).'};
    }
    if(it.id==='tanque_gas_3d'){
      if(typeof craftDlg==='function')craftDlg('cook','cocina');
      return{ok:true,msg:`🔥 Tanque de Gas GLP 3D conectado (${Math.round(S.gas?.tank?.level||100)}% gas).`};
    }
    if(it.id==='inversor_hogar'){
      S.util=S.util||{};
      if(!S.util.inv){S.util.inv=1;S.util.invLevel=1;S.util.invCharge=100;S.util.invWhMax=2500;}
      else if(typeof ensureHomeUtilityBackup==='function')ensureHomeUtilityBackup();
      if(typeof openInverterDlg==='function'){openInverterDlg(propId);return{ok:true,msg:''};}
      const st=typeof getInverterStatus==='function'?getInverterStatus(propId):{pct:Math.round(S.util.invCharge||100),whNow:2500,whMax:2500};
      return{ok:true,msg:`🔋 Inversor Residencial: ${st.pct}% (${st.whNow}/${st.whMax} Wh).`};
    }
    if(it.id==='estacion_limpieza_hogar'||it.id==='aspiradora'){
      pr.cleanliness=100;S.e=Math.max(0,(S.e||50)-5);
      if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'use',1.5);
      return{ok:true,msg:`🧹 Limpiaste ${pr.n} con ${it.n}. Limpieza al 100% (+comodidad).`};
    }
    if(it.cat==='seguridad'){
      const activation=this.toggleAppliance(propId,uid,{on:true},decor);
      if(!activation.ok)return activation;
      return{ok:true,msg:`🔒 ${it.n} activo y protegiendo ${pr.n}.`};
    }
    const legacy={cafetera:'cafetera',abanico_pedestal:'ventilador',aire_ac:'ac',microondas:'microondas',licuadora:'licuadora',freidora_aire:'freidora_aire',purificador:'purificador',tostadora:'tostadora'}[it.id];
    if(legacy&&typeof useAppliance==='function'){
      if(it.cat==='clima'){
        const result=this.toggleAppliance(propId,uid,{on:true},decor);
        if(!result.ok)return result;
      }
      return{ok:true,msg:useAppliance(legacy,propId,true)};
    }
    return this.toggleAppliance(propId,uid,{on:true},decor);
  },

  cleanHome(propId){
    const h=this.ensure(),pid=propId||this.activePropId(),pr=h.props[pid];
    if(!pr)return{ok:false,msg:'Vivienda no encontrada.'};
    const hasTools=pr.placed.some(p=>p.itemId==='estacion_limpieza_hogar'||p.itemId==='aspiradora');
    pr.cleanliness=100;
    if(typeof adv==='function')adv(hasTools?10:20);
    S.e=Math.max(0,(S.e||50)-(hasTools?4:10));
    save();
    return{ok:true,msg:`🧹 Limpiaste ${pr.n} al 100%${hasTools?' rápidamente con tu equipo de limpieza':''}.`};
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
      this.buildExpansionFloor(propId,ex.id);
      if(ex.id==='segundo_nivel_casa'&&typeof B!=='undefined'){
        const bMatch=B.find(b=>b&&b.int&&(b.int.id===propId||(propId==='lomas_home'&&b.int.id==='casa_lomas')||(propId==='ensanche_apto'&&b.int.id==='condo_ensanche')));
        if(bMatch){
          bMatch.h=Math.max(Number(bMatch.h)||3.5,5.8);
          if(typeof WSD!=='undefined'&&bMatch.wsdId&&WSD.entities?.[bMatch.wsdId])WSD.entities[bMatch.wsdId].h=bMatch.h;
        }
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

  // ---------- 13. Interfaz MI VIVIENDA + Directorio Residencial (UI moderna .storefront) ----------
  openDirectoryDlg(){
    const html=`<div class="storefront"><div class="store-hero"><small>HOGAR · DIRECTORIO RESIDENCIAL</small><strong>Tiendas y Servicios del Hogar</strong><span>Dónde comprar electrodomésticos, muebles, materiales y solicitar expansiones.</span><div class="store-balances"><b>🏬 ${Object.keys(HOME_STORES).length} comercios</b><b>💵 Efectivo: $${S.m}</b></div></div>`
      +`<div class="store-list">${Object.values(HOME_STORES).map(st=>`<div class="store-entry"><button type="button" class="store-product" data-dir-cat="${st.cats[0]||'clima'}"><span class="store-icon" aria-hidden="true">${st.dist==='online'?'📦':'🏬'}</span><span class="store-copy"><strong>${esc(st.n)}</strong><small>${st.cats.map(c=>HOME_CATS[c]).join(' · ')}</small></span><span class="store-price">Ver</span></button></div>`).join('')}</div>`
      +`<button type="button" class="store-back" data-dir-back>← Volver a Mi Vivienda</button></div>`;
    show({n:'📍 Directorio Residencial',phone:1,o:()=>[]},'Dónde comprar electrodomésticos, muebles, materiales y solicitar expansiones.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-dir-cat]').forEach(btn=>btn.addEventListener('click',()=>this.openShopDlg(btn.dataset.dirCat,true)));
    const back=document.querySelector('#dv [data-dir-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg());
  },

  openShopDlg(catId,online,propId,selectedId=''){
    const curCat=catId||'clima',pid=propId||this.activePropId(),prop=this.ensure().props[pid];
    const here=this.isAtProperty(pid);
    const list=Object.values(HOME_CATALOG).filter(it=>it.cat===curCat),selected=list.find(it=>it.id===selectedId);
    const selectedHtml=selected?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selected.n)}</strong><span>${esc(selected.desc||'')}</span><small>${selected.needsPower?'⚡ Requiere luz · ':''}${selected.needsWater?'💧 Requiere agua · ':''}${selected.powerW}W ${online?'· Envío $12':''}</small></div><div class="store-actions">${here&&!online&&typeof PHYS!=='undefined'?`<button type="button" data-home-buy-3d="${selected.id}"><strong>📐 Comprar y colocar en 3D</strong><span>$${selected.price}</span></button>`:''}<button type="button" data-home-buy="${selected.id}"><strong>🛒 Comprar e instalar 3D</strong><span>$${selected.price+(online?12:0)}</span></button></div></div>`:'';
    const html=`<div class="storefront"><div class="store-hero"><small>HOGAR · ${online?'TIENDA EN LÍNEA':'TIENDA RESIDENCIAL'}</small><strong>${esc(prop?.n||'Vivienda')}</strong><span>Compra muebles y equipos con presencia 3D y efectos reales en tu hogar.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>${list.length} opciones</b></div></div>`
      +`<div class="store-tabs" role="tablist" aria-label="Categorías del hogar">${Object.entries(HOME_CATS).map(([key,label])=>`<button type="button" role="tab" aria-selected="${key===curCat}" class="${key===curCat?'on':''}" data-home-category="${key}">${label}</button>`).join('')}</div>`
      +`<div class="store-list">${list.map(it=>`<div class="store-entry"><button type="button" class="store-product${selected&&selected.id===it.id?' on':''}" aria-expanded="${!!(selected&&selected.id===it.id)}" data-home-item="${it.id}"><span class="store-icon" aria-hidden="true">${homeItemArt(it.id)}</span><span class="store-copy"><strong>${esc(it.n)}</strong><small>${esc(it.desc||'')}</small></span><span class="store-price">$${it.price+(online?12:0)}</span></button>${selected&&selected.id===it.id?selectedHtml:''}</div>`).join('')}</div>`
      +`<button type="button" class="store-back" data-home-back>← Volver a Mi Vivienda</button></div>`;
    show({n:online?'📦 Tienda Residencial Online':'🏬 Tienda de Muebles y Electrodomésticos',phone:1,o:()=>[]},`Destino: ${prop?.n||'sin vivienda'}. Se instala físicamente en 3D o colócalo donde quieras.`,html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-home-category]').forEach(button=>button.addEventListener('click',()=>this.openShopDlg(button.dataset.homeCategory,online,pid)));
    document.querySelectorAll('#dv [data-home-item]').forEach(button=>button.addEventListener('click',()=>this.openShopDlg(curCat,online,pid,selected&&selected.id===button.dataset.homeItem?'':button.dataset.homeItem)));
    const buy3d=document.querySelector('#dv [data-home-buy-3d]');
    if(buy3d)buy3d.addEventListener('click',()=>{
      const result=this.buyHomeItem(selected.id,pid,false);
      toast(result.msg);
      if(result.ok&&result.uid&&typeof PHYS!=='undefined'){
        const vis=this.itemVisualMeta(selected.id);
        PHYS.startDecorPlace(pid,selected.id,selected.n,vis.c,vis.k,vis.w,vis.d,vis.h,{homePlacedUid:result.uid,ignoreUid:result.uid});
        return;
      }
      this.openShopDlg(curCat,online,pid,selected.id);
    });
    const buy=document.querySelector('#dv [data-home-buy]');
    if(buy)buy.addEventListener('click',()=>{const result=this.buyHomeItem(selected.id,pid,online);toast(result.msg);this.openShopDlg(curCat,online,pid,selected.id)});
    const back=document.querySelector('#dv [data-home-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg(pid));
  },

  isAtProperty(propId){
    if(typeof upFloor==='undefined'&&typeof inBld==='undefined')return true;
    if(typeof upFloor!=='undefined'&&upFloor&&upFloor.id){
      return upFloor.id===propId||(propId==='cuarto'&&upFloor.id==='cuarto_p2');
    }
    if(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id){
      return inBld.int.id===propId;
    }
    return false;
  },

  openItemDlg(propId,uid,notice=''){
    const pr=this.ensure().props[propId],obj=pr?.placed.find(p=>p.uid===uid),it=obj&&HOME_CATALOG[obj.itemId];
    if(!it)return this.openMyHomeDlg(propId);
    const room=pr.rooms.find(r=>r.id===obj.roomId);
    const here=this.isAtProperty(propId);
    const actions=[];
    if(here){
      const vis=this.itemVisualMeta(obj.itemId);
      if(typeof INTERIOR_EDITOR!=='undefined')actions.push({ic:'🗺️',lb:'Reubicar en el plano',sub:'Arrástralo o pulsa Buscar espacio libre',price:'Editar',close:1,fn:()=>INTERIOR_EDITOR.open(propId,{selectUid:uid})});
      if(typeof PHYS!=='undefined')actions.push({ic:'📐',lb:'Mover libremente en 3D',sub:'Camina por tu casa y colócalo exactamente donde quieras (R rotar · E confirmar)',price:'Colocar 3D',close:1,fn:()=>{PHYS.startDecorPlace(propId,obj.itemId,it.n,vis.c,vis.k,vis.w,vis.d,vis.h,{homePlacedUid:uid,ignoreUid:uid});return ''}});
      if(it.needsPower||it.cat==='clima')actions.push({ic:obj.on?'⚪':'🟢',lb:obj.on?'Apagar equipo':'Encender equipo',sub:'Control eléctrico directo',price:obj.on?'OFF':'ON',fn:()=>this.toggleAppliance(propId,uid).msg});
      if(it.speeds)actions.push({ic:'🌀',lb:'Cambiar velocidad',sub:'Enciende el equipo a la siguiente velocidad',price:(obj.speed||1)+' / '+it.speeds,fn:()=>this.toggleAppliance(propId,uid,{on:true,speed:(obj.speed||1)%it.speeds+1}).msg});
      if(it.tempRange)for(const delta of [-1,1]){
        const temp=(obj.targetTemp||24)+delta;
        if(temp>=it.tempRange[0]&&temp<=it.tempRange[1])actions.push({ic:'🌡️',lb:delta<0?'Bajar temperatura':'Subir temperatura',sub:'Encender y ajustar el aire',price:temp+' °C',fn:()=>this.toggleAppliance(propId,uid,{on:true,targetTemp:temp}).msg});
      }
      if(obj.itemId==='inversor_hogar'&&typeof openInverterDlg==='function'){
        const invSt=typeof getInverterStatus==='function'?getInverterStatus(propId):{pct:Math.round(S.util?.invCharge||0),whNow:0,whMax:2500,nextTier:null};
        actions.push({ic:'🔋',lb:`Energía y mejoras (${invSt.pct}% · ${invSt.whNow}/${invSt.whMax} Wh)`,sub:invSt.nextTier?`Ver respaldo o mejorar a ${invSt.nextTier.n}`:'Ver estado y horas de respaldo',price:invSt.nextTier?`$${invSt.nextTier.cost}`:'Ver',close:1,fn:()=>{openInverterDlg(propId);return ''}});
      }
      if(this.itemAction(it)&&!this.itemAction(it).startsWith('Encender '))actions.unshift({ic:'▶',lb:this.itemAction(it),sub:it.desc,price:'Usar',fn:()=>{const r=this.useAppliance(propId,uid);save();return r.msg}});
      for(const r of pr.rooms)actions.push({ic:'📍',lb:`Mover a ${r.n}`,sub:'Reubica el objeto dentro de la vivienda',price:'Mover',fn:()=>this.moveItem(propId,uid,r.id).msg});
      actions.push({ic:'🔄',lb:'Girar 90°',sub:'Cambia la orientación 3D del objeto',price:'Girar',fn:()=>this.rotateItem(propId,uid).msg||'Objeto girado.'});
    }
    const html=`<div class="storefront"><div class="store-hero"><small>EQUIPO 3D INSTALADO · ${esc(room?.n||obj.roomId)} · ${here?'📍 PRESENTE':'📱 REMOTO'}</small><strong><span class="home-art">${homeItemArt(obj.itemId)}</span>${esc(it.n)}</strong><span>${esc(it.desc||'')}</span><div class="store-balances">${it.needsPower?`<b>${obj.on?'🟢 Encendido':'⚪ Apagado'}</b>`:''}<b>Estado: ${obj.condition}%</b><b>⚡ ${it.powerW}W</b></div>${here?'':'<div class="store-notice">Acude físicamente a esta vivienda para encender, usar, mover o girar este equipo.</div>'}${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-item-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div>`
      +`<button type="button" class="store-back" data-item-back>← Volver a Mi Vivienda</button></div>`;
    show({n:`🛠️ ${it.n}`,phone:1,o:()=>[]},here?'Elige cómo usar o ubicar este objeto.':'Solo consulta remota: acude físicamente a la vivienda.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-item-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=actions[Number(btn.dataset.itemAct)];if(!act)return;
      const msg=act.fn();if(act.close)return;if(msg)toast(msg);this.openItemDlg(propId,uid,msg||'');
    }));
    const back=document.querySelector('#dv [data-item-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg(propId));
  },

  openStorageDlg(propId,notice=''){
    const h=this.ensure(),pr=h.props[propId],entries=h.storage.map((entry,index)=>({entry,index})).filter(x=>!x.entry.propId||x.entry.propId===propId);
    const here=this.isAtProperty(propId);
    const hasBotInv=Array.isArray(S.inv)&&S.inv.includes('botellon_agua');
    const hasGasInv=Array.isArray(S.inv)&&S.inv.includes('tanque_gas');
    const actions=[];
    if(here&&hasBotInv)actions.push({ic:homeItemArt('botellon_3d','💧'),lb:'Instalar Botellón de Agua 3D (de mochila)',sub:'Coloca el botellón físicamente en tu vivienda para beber agua potable',price:'Instalar 3D',fn:()=>typeof placeBotellonAtHome==='function'?placeBotellonAtHome(propId):'No disponible.'});
    if(here&&hasGasInv)actions.push({ic:homeItemArt('tanque_gas_3d','🔥'),lb:'Conectar Tanque de Gas GLP 3D (de mochila)',sub:'Conecta el cilindro de gas a tu estufa doméstica',price:'Conectar 3D',fn:()=>typeof placeGasTankAtHome==='function'?placeGasTankAtHome(propId):'No disponible.'});
    if(here){
      for(const {entry,index} of entries){
        const it=HOME_CATALOG[entry.itemId];
        if((entry.decor||!it)&&typeof INTERIOR_EDITOR!=='undefined'){
          const meta=entry.decor||{n:entry.itemId,k:'table',w:1,d:.75,h:.9,c:'#38bdf8'};
          actions.push({ic:'🗺️',lb:meta.n||entry.itemId,sub:'Recuperar decoración guardada',price:'Colocar',close:1,
            fn:()=>INTERIOR_EDITOR.open(propId,{...meta,id:entry.itemId,storageIdx:index,findSpace:true})});
          continue;
        }
        const vis=this.itemVisualMeta(entry.itemId);
        actions.push({ic:homeItemArt(entry.itemId,'📐'),lb:`Posicionar en 3D: ${it?.n||entry.itemId}`,sub:'Elige tú mismo el lugar exacto dentro de tu vivienda',price:'Colocar 3D',close:1,fn:()=>{if(typeof PHYS!=='undefined')PHYS.startDecorPlace(propId,entry.itemId,it?.n||entry.itemId,vis.c,vis.k,vis.w,vis.d,vis.h,{storageIdx:index});return ''}});
        if(typeof INTERIOR_EDITOR!=='undefined'&&it)actions.push({ic:'🗺️',lb:`Buscar espacio para ${it.n}`,sub:'Revisa la ubicación en el plano antes de confirmar',price:'Plano',close:1,fn:()=>INTERIOR_EDITOR.open(propId,{...vis,id:it.id,n:it.n,storageIdx:index,findSpace:true})});
        for(const room of pr.rooms){
          actions.push({ic:'📍',lb:`Instalar automático: ${it?.n||entry.itemId} → ${room.n}`,sub:'Ubica en el primer espacio libre de esa habitación',price:'Auto',fn:()=>this.placeStoredItem(index,propId,room.id).msg});
        }
      }
    }
    const html=`<div class="storefront"><div class="store-hero"><small>ALMACÉN E INSTALACIÓN 3D · ${here?'📍 PRESENTE':'📱 REMOTO'}</small><strong>${esc(pr.n)}</strong><span>Instala físicamente tus muebles, electrodomésticos, botellón o tanque de gas.</span><div class="store-balances"><b>📦 En almacén: ${entries.length}</b><b>💧 Botellón mochila: ${hasBotInv?'Sí':'No'}</b><b>🔥 Gas mochila: ${hasGasInv?'Sí':'No'}</b></div>${here?'':'<div class="store-notice">📍 Entra físicamente a tu vivienda para colocar estos objetos en 3D.</div>'}${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-list">${actions.length?actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-stor-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join(''):'<div class="store-notice">No hay objetos pendientes de instalar en esta vivienda.</div>'}</div>`
      +`<button type="button" class="store-back" data-stor-back>← Volver a Mi Vivienda</button></div>`;
    show({n:'📦 Objetos por instalar en 3D',phone:1,o:()=>[]},here?'Elige colocar en 3D manualmente o instalar automáticamente.':'Acude a tu vivienda para instalar estos objetos.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-stor-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=actions[Number(btn.dataset.storAct)];if(!act)return;
      const msg=act.fn();if(act.close)return;
      if(msg)toast(msg);this.openStorageDlg(propId,msg||'');
    }));
    const back=document.querySelector('#dv [data-stor-back]');
    if(back)back.addEventListener('click',()=>this.openMyHomeDlg(propId));
  },

  openMyHomeDlg(propId,notice='',opts={}){
    const h=this.ensure(),rawPid=propId==='cuarto'?'cuarto_p2':propId,pid=(rawPid&&h.props[rawPid])?rawPid:this.activePropId(),pr=h.props[pid];
    if(!pr)return;
    const comf=this.comfortReport(pid),pwr=this.hasPower(pid),wat=this.hasWater(pid);
    const here=this.isAtProperty(pid);
    const pendingCount=h.storage.filter(x=>!x.propId||x.propId===pid).length+(Array.isArray(S.inv)&&S.inv.includes('botellon_agua')?1:0)+(Array.isArray(S.inv)&&S.inv.includes('tanque_gas')?1:0);
    const areaTabs=[
      ['resumen','🏠 Resumen'],
      ['servicios','🔌 Servicios'],
      ['mobiliario','🛋️ Mobiliario'],
      ['construccion','🏗️ Construcción'],
      ['mantenimiento','🧹 Mantenimiento'],
      ['convivencia','👨‍👩‍👧 Convivencia']
    ];
    const activeArea=areaTabs.some(([k])=>k===opts.area)?opts.area:'resumen';
    const allActions=[
      {area:'mobiliario',ctx:'📱 Teléfono',ic:'🛒',lb:'Tienda de Muebles y Electrodomésticos',sub:'Compra e instala equipos 3D (inversor, botellón, clima, seguridad, limpieza)',price:'Tienda',fn:()=>{this.openShopDlg('clima',true,pid)}},
      ...(here?[{area:'mobiliario',ctx:'📍 En casa',ic:'🎨',lb:'Pisos, Paredes y Colocación 3D',sub:'Cambia pisos/paredes y coloca artículos manualmente en el espacio 3D',price:'Diseñar',fn:()=>{if(typeof PHYS!=='undefined')PHYS.openHomeDesignDlg(pid)}}]:[{area:'mobiliario',ctx:'📍 Requiere estar en casa',ic:'🎨',lb:'Pisos, Paredes y Colocación 3D',sub:'📍 Acude físicamente a tu vivienda para decorar o mover muebles',price:'En casa',stay:1,fn:()=>'📍 Debes estar físicamente en tu vivienda para cambiar acabados o colocar muebles en 3D.'}]),
      {area:'mobiliario',ctx:here?'📍 En casa':'📱 Solo consulta',ic:'📦',lb:`Instalar objetos pendientes (${pendingCount})`,sub:here?'Almacén doméstico, Botellón de Agua y Tanque de Gas GLP':'Solo consulta remota (entra a tu vivienda para instalar)',price:pendingCount?`${pendingCount} listos`:'Vacío',fn:()=>{this.openStorageDlg(pid)}},
      {area:'construccion',ctx:'👷 Contratista',ic:'🏗️',lb:`Expansiones Interiores y Exteriores (${pr.expansions.length})`,sub:pr.construction?`En curso: ${HOME_EXPANSIONS[pr.construction.expId]?.n} (${pr.construction.daysDone}/${pr.construction.daysReq}d)`:'Amplía habitaciones, patio, garaje o segundo nivel',price:'Obras',fn:()=>{this.openExpansionsDlg(pid)}},
      ...(here?[{area:'mantenimiento',ctx:'📍 En casa',ic:'🧹',lb:`Limpiar vivienda (${pr.cleanliness}%)`,sub:'Restaura la higiene del hogar y mejora la comodidad diaria',price:'Limpiar',stay:1,fn:()=>this.cleanHome(pid).msg}]:[]),
      ...(typeof HOME_LIFE!=='undefined'?[{area:'mantenimiento',ctx:'📍 Objeto en casa',ic:'🍽️',lb:`Oficios, Zafacón y Trastes (${HOME_LIFE.ensureHomeState(pid).dirtyDishes} trastes · ${HOME_LIFE.ensureHomeState(pid).trashFill}% zafacón)`,sub:'Fregar trastes, sacar zafacón, tender cama y Modo Niños',price:'Oficios',fn:()=>{HOME_LIFE.openApp('oficios',pid)}}]:[]),
      ...(typeof FAMILY_WORLD!=='undefined'?[{area:'convivencia',ctx:'📱 Teléfono',ic:'🛏️',lb:'Decorar Habitación Infantil / Isla Mágica',sub:'Set de cuarto infantil, Parque Isla Mágica, Escuelita y Ropa',price:'Familia',fn:()=>{FAMILY_WORLD.openHub('cuarto')}}]:[]),
      ...(typeof PATRIMONIO!=='undefined'?[{area:'convivencia',ctx:'📱 Teléfono',ic:'🎉',lb:'Organizar Coro o Fiesta en esta vivienda',sub:'Invita vecinos y panas, sube afinidad y mueve la red social',price:'Eventos',fn:()=>{PATRIMONIO.openApp('fiestas',pr.dist)}}]:[]),
      {area:'convivencia',ctx:'📱 Teléfono',ic:'📍',lb:'Directorio Residencial',sub:'Tiendas físicas y pedidos en línea de Isla Cero',price:'Ver',fn:()=>{this.openDirectoryDlg()}}
    ];
    if(typeof utilDlg==='function'&&pr&&['owner','tenant'].includes(pr.role)){
      const invTag=S.util?.inv?` · 🔋 Inversor ${Math.round(S.util.invCharge||0)}%`:'';
      if(here){
        allActions.push({area:'servicios',ctx:'📍 Caja UBOX',ic:'🔌',lb:'Servicios UBOX (Luz, Inversor, Agua, Tinaco y Red)',sub:`Luz ${pwr?'OK':'CORTE'} · Agua ${wat?'OK':'CORTE'}${invTag}`,price:'UBOX',fn:()=>{utilDlg(pid)}});
      }else{
        allActions.push({area:'servicios',ctx:'📍 Requiere estar en casa',ic:'🔌',lb:'Servicios UBOX (requiere estar en la vivienda)',sub:`Luz ${pwr?'OK':'CORTE'} · Agua ${wat?'OK':'CORTE'}${invTag} · Acude a la caja exterior UBOX`,price:'Presencial',stay:1,fn:()=>'📍 Acude físicamente a la caja UBOX de tu vivienda para contratar servicios, enganchar o gestionar infraestructura.'});
      }
    }
    if(here&&typeof INTERIOR_EDITOR!=='undefined')allActions.unshift({area:'mobiliario',ctx:'📍 En casa',ic:'🗺️',lb:'Organizar muebles en el plano',sub:'Mover, girar, guardar o buscar un espacio libre',price:'Editar',fn:()=>INTERIOR_EDITOR.open(pid)});
    if(pr.issues.length){
      const iss=pr.issues[0];
      if(here)allActions.push({area:'mantenimiento',ctx:'📍 En casa',ic:'🔧',lb:`Reparar tú mismo: ${iss.desc}`,sub:'Reparación manual con materiales domésticos',price:'$12',stay:1,fn:()=>this.repairIssue(pid,iss.id,true).msg});
      allActions.push({area:'mantenimiento',ctx:'👷 Técnico contratado',ic:'👷',lb:`Enviar técnico: ${iss.desc}`,sub:'Servicio técnico profesional a domicilio',price:'$45',stay:1,fn:()=>this.repairIssue(pid,iss.id,false).msg});
    }
    if(pr.role==='owner'&&pr.expansions.includes('nueva_habitacion')){
      allActions.push({area:'convivencia',ctx:'📱 Teléfono',ic:'🔑',lb:pr.rentedOutIncome?'Habitación adicional alquilada (+$35/día)':'Alquilar habitación adicional (+$35/día)',sub:'Genera ingresos diarios automáticos por alquiler',price:pr.rentedOutIncome?'Activa':'Alquilar',stay:1,fn:()=>{pr.rentedOutIncome=pr.rentedOutIncome?0:35;save();return pr.rentedOutIncome?'Habitación alquilada (+$35/día).':'Dejaste de alquilar la habitación.'}});
    }
    pr.placed.forEach(p=>allActions.push({area:'mobiliario',ctx:'📍 Objeto en casa',ic:homeItemArt(p.itemId,'🛠️'),lb:HOME_CATALOG[p.itemId]?.n||p.itemId,sub:`${pr.rooms.find(r=>r.id===p.roomId)?.n||p.roomId} · ${HOME_CATALOG[p.itemId]?.needsPower?(p.on?'🟢 Encendido · ':'⚪ Apagado · '):''}Estado ${p.condition}%`,price:'Gestionar',fn:()=>{this.openItemDlg(pid,p.uid)}}));
    Object.values(h.props).filter(p=>p.id!==pid&&['owner','tenant'].includes(p.role)).forEach(p=>allActions.push({area:'resumen',ctx:'📱 Teléfono',ic:'🏠',lb:`Cambiar a ${p.n}`,sub:'Gestionar esta otra propiedad',price:'Abrir',fn:()=>{this.openMyHomeDlg(p.id)}}));

    if(!here&&typeof phoneMapPlace==='function'&&phoneMapPlace('home_'+pid)){
      allActions.unshift({area:'resumen',ctx:'📍 GPS',ic:'🗺️',lb:'Cómo llegar a mi vivienda',sub:'Marcar la entrada en el mapa',price:'Ruta',fn:()=>phoneMapSelect('home_'+pid)});
    }
    const actions=activeArea==='resumen'
      ?allActions
      :allActions.filter(a=>a.area===activeArea);

    const homeAlerts=[];
    if(!pwr)homeAlerts.push('⚡ Sin servicio eléctrico en esta vivienda.');
    if(!wat)homeAlerts.push('💧 Sin presión de agua potable.');
    if(pr.issues.length)homeAlerts.push(`⚠️ ${pr.issues.length} avería(s) pendiente(s) de reparación.`);
    if(pr.cleanliness<50)homeAlerts.push(`🧹 Limpieza baja (${pr.cleanliness}%).`);
    if(pendingCount>0)homeAlerts.push(`📦 Tienes ${pendingCount} objeto(s) pendiente(s) por instalar.`);

    const alertsHtml=homeAlerts.length?`<div class="dash-alerts">${homeAlerts.map(al=>`<div>${esc(al)}</div>`).join('')}</div>`:'';
    const tabBar=`<div class="store-tabs" role="tablist" aria-label="Áreas de la vivienda">${areaTabs.map(([k,lb])=>`<button type="button" role="tab" aria-selected="${k===activeArea}" class="${k===activeArea?'on':''}" data-myhome-area="${k}">${lb}</button>`).join('')}</div>`;
    const regional=S.worldExp?.homes||{};
    const regionalHomes=[['Residencial Colina Verde · Lomas del Oeste',regional.lomasOwn,regional.lomasRent],['Condominio Brisas del Sur · Ensanche Sur',regional.ensancheOwn,regional.ensancheRent]].filter(([,own,rent])=>own||rent>=S.d);
    const regionalHtml=regionalHomes.length?`<div class="card"><h4>🏘️ Otras viviendas adquiridas</h4>${regionalHomes.map(([name,own,rent])=>`<div>${esc(name)} · ${own?'Propia':`Alquiler hasta día ${rent}`}</div>`).join('')}</div>`:'';
    const html=`<div class="storefront"><div class="store-hero"><small>MI HOGAR · ${pr.role==='owner'?'🔑 PROPIETARIO':pr.role==='tenant'?'📝 INQUILINO':'SIN ACCESO'} · ${here?'📍 ESTÁS AQUÍ':'📱 REMOTO'}</small><strong>${esc(pr.n)}</strong><span>${here?'Estás físicamente en la vivienda: instala en 3D, opera equipos y personaliza pisos/paredes.':'Consulta remota: compra muebles, contrata obras o envía técnicos.'}</span><div class="store-balances"><b>⭐ Comodidad: ${comf.overall}/100</b><b>⚡ ${comf.watts}/${pr.powerCap}W</b><b>🧹 ${pr.cleanliness}%</b><b>🏠 ${pr.rooms.length} cuartos</b><b>💵 $${pr.value}</b><b>⚠️ ${pr.issues.length} averías</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>${alertsHtml}${tabBar}`
      +`<div class="store-list">${actions.length?actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-myhome-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}${a.ctx?` · <em>${esc(a.ctx)}</em>`:''}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join(''):'<div class="xfer-empty">Sin acciones pendientes en esta categoría.</div>'}</div>${regionalHtml}`
      +`<button type="button" class="store-back" data-myhome-back>${opts.returnTo==='ubox'?'← Volver a UBOX':opts.returnTo==='close'?'← Cerrar':'← Volver al Teléfono'}</button></div>`;
    show({n:'🏠 Mi Vivienda · Isla Cero',phone:1,o:()=>[]},'Gestión integral de tu propiedad, muebles 3D, servicios y expansiones.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-myhome-area]').forEach(btn=>btn.addEventListener('click',()=>this.openMyHomeDlg(pid,'',{...opts,area:btn.dataset.myhomeArea})));
    document.querySelectorAll('#dv [data-myhome-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=actions[Number(btn.dataset.myhomeAct)];if(!act)return;
      const msg=act.fn();
      if(act.stay){if(msg)toast(msg);this.openMyHomeDlg(pid,msg||'',{...opts,area:activeArea})}
    }));
    const back=document.querySelector('#dv [data-myhome-back]');
    if(back)back.addEventListener('click',()=>{
      if(opts.returnTo==='ubox'&&typeof utilDlg==='function')utilDlg(pid);
      else if(opts.returnTo==='close'&&typeof closeDlg==='function')closeDlg();
      else menu('home');
    });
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
