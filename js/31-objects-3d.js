// ISLA CERO — 31: CATÁLOGO DE OBJETOS 3D FUNCIONALES (OBJ3D · v3.4)
// 8 categorías (Hogar, Baño, Mobiliario, Tecnología, Comercio, Infraestructura, Industria, Ciudad)
// Conectado con INFRA (electricidad, agua, internet, combustible), WSD.INT, FLOORS, PHYS y NPCs.

var OBJ3D={
  _inited:false,
  _accDt:0,

  CATEGORIES:[
    {id:'hogar',n:'🏠 Hogar'},
    {id:'bano',n:'🚿 Baño'},
    {id:'mobiliario',n:'🛋️ Mobiliario'},
    {id:'tecnologia',n:'💻 Tecnología'},
    {id:'comercio',n:'🏪 Comercio'},
    {id:'infraestructura',n:'⚡ Infraestructura'},
    {id:'industria',n:'🏭 Industria'},
    {id:'ciudad',n:'🌆 Ciudad'}
  ],

  // Catálogo equilibrado de 54 objetos funcionales con dimensiones reales, consumo y efectos
  CATALOG:{
    // --- HOGAR ---
    nevera:{id:'nevera',cat:'hogar',n:'Nevera Doméstica',k:'fridge',w:0.9,d:0.8,h:1.9,c:'#e0f2fe',powerW:220,waterL:0,needsNet:0,storageCap:12,price:180,repairCost:35,wearRate:0.4,coldTarget:4,npcUsable:1},
    congelador:{id:'congelador',cat:'hogar',n:'Congelador Doméstico',k:'fridge',w:1.0,d:0.8,h:1.1,c:'#bae6fd',powerW:280,waterL:0,needsNet:0,storageCap:14,price:210,repairCost:40,wearRate:0.4,coldTarget:-16,npcUsable:1},
    estufa:{id:'estufa',cat:'hogar',n:'Estufa con Horno',k:'stove',w:0.9,d:0.75,h:0.95,c:'#f8fafc',powerW:120,waterL:0,needsNet:0,storageCap:0,price:145,repairCost:28,wearRate:0.5,npcUsable:1},
    microondas:{id:'microondas',cat:'hogar',n:'Horno Microondas',k:'microwave',w:0.55,d:0.45,h:0.38,c:'#cbd5e1',powerW:950,waterL:0,needsNet:0,storageCap:0,price:65,repairCost:18,wearRate:0.6,npcUsable:1},
    licuadora:{id:'licuadora',cat:'hogar',n:'Licuadora',k:'counter',w:0.3,d:0.3,h:0.42,c:'#38bdf8',powerW:350,waterL:1,needsNet:0,storageCap:0,price:32,repairCost:10,wearRate:0.7,npcUsable:0},
    lavadora:{id:'lavadora',cat:'hogar',n:'Lavadora Automática',k:'washer',w:0.8,d:0.75,h:0.95,c:'#f1f5f9',powerW:650,waterL:18,needsNet:0,storageCap:0,price:240,repairCost:45,wearRate:0.8,needsDetergent:1,npcUsable:1},
    secadora:{id:'secadora',cat:'hogar',n:'Secadora de Ropa',k:'washer',w:0.8,d:0.75,h:0.95,c:'#e2e8f0',powerW:1400,waterL:0,needsNet:0,storageCap:0,price:230,repairCost:45,wearRate:0.8,npcUsable:0},
    aire_ac:{id:'aire_ac',cat:'hogar',n:'Aire Acondicionado Inverter',k:'ac_unit',w:1.0,d:0.35,h:0.45,c:'#f8fafc',powerW:1350,waterL:0,needsNet:0,storageCap:0,price:290,repairCost:55,wearRate:0.6,tempDelta:-6,npcUsable:0},
    abanico:{id:'abanico',cat:'hogar',n:'Abanico de Pedestal',k:'fan',w:0.5,d:0.5,h:1.45,c:'#cbd5e1',powerW:75,waterL:0,needsNet:0,storageCap:0,price:38,repairCost:12,wearRate:0.5,tempDelta:-2,npcUsable:0},
    calentador:{id:'calentador',cat:'hogar',n:'Calentador de Agua',k:'boiler',w:0.55,d:0.5,h:1.0,c:'#e2e8f0',powerW:1100,waterL:0,needsNet:0,storageCap:0,price:120,repairCost:25,wearRate:0.5,hotWater:1,npcUsable:0},
    tv:{id:'tv',cat:'hogar',n:'Televisor LED 42"',k:'tv',w:1.2,d:0.35,h:0.95,c:'#0f172a',powerW:120,waterL:0,needsNet:0,storageCap:0,price:175,repairCost:35,wearRate:0.4,npcUsable:1},
    radio:{id:'radio',cat:'hogar',n:'Radio Caribeño',k:'speaker',w:0.45,d:0.3,h:0.35,c:'#dc2626',powerW:25,waterL:0,needsNet:0,storageCap:0,price:28,repairCost:8,wearRate:0.3,npcUsable:1},
    cafetera:{id:'cafetera',cat:'hogar',n:'Cafetera Eléctrica',k:'coffeemaker',w:0.35,d:0.35,h:0.4,c:'#1e293b',powerW:600,waterL:1,needsNet:0,storageCap:0,price:40,repairCost:12,wearRate:0.5,npcUsable:1},
    botellon_3d:{id:'botellon_3d',cat:'hogar',n:'Botellón de Agua 3D (18.9L)',k:'water_jug',w:0.55,d:0.55,h:1.34,c:'#38bdf8',powerW:0,waterL:0,needsNet:0,storageCap:19,price:24,repairCost:6,wearRate:0.1,npcUsable:1},
    tanque_gas_3d:{id:'tanque_gas_3d',cat:'hogar',n:'Tanque de Gas GLP 3D (25 lb)',k:'gas_cylinder',w:0.52,d:0.52,h:1.06,c:'#ea580c',powerW:0,waterL:0,needsNet:0,storageCap:100,price:28,repairCost:8,wearRate:0.1,npcUsable:0},

    // --- BAÑO ---
    inodoro:{id:'inodoro',cat:'bano',n:'Inodoro Sanitario',k:'toilet',w:0.6,d:0.75,h:0.85,c:'#f8fafc',powerW:0,waterL:6,needsNet:0,storageCap:0,price:75,repairCost:18,wearRate:0.3,npcUsable:1},
    lavamanos:{id:'lavamanos',cat:'bano',n:'Lavamanos con Grifo',k:'sink',w:0.75,d:0.55,h:0.9,c:'#f1f5f9',powerW:0,waterL:3,needsNet:0,storageCap:0,price:65,repairCost:15,wearRate:0.3,npcUsable:1},
    ducha:{id:'ducha',cat:'bano',n:'Cabina de Ducha',k:'shower',w:1.2,d:1.1,h:2.15,c:'#38bdf8',powerW:0,waterL:14,needsNet:0,storageCap:0,price:130,repairCost:25,wearRate:0.3,npcUsable:1},
    banera:{id:'banera',cat:'bano',n:'Bañera Relajante',k:'bathtub',w:1.7,d:0.85,h:0.65,c:'#e0f2fe',powerW:0,waterL:28,needsNet:0,storageCap:0,price:220,repairCost:35,wearRate:0.2,npcUsable:1},
    espejo:{id:'espejo',cat:'bano',n:'Espejo de Baño',k:'mirror',w:0.7,d:0.12,h:0.9,c:'#bae6fd',powerW:0,waterL:0,needsNet:0,storageCap:0,price:28,repairCost:8,wearRate:0.1,npcUsable:0},
    tinaco:{id:'tinaco',cat:'bano',n:'Tinaco 1,100L',k:'tank',w:1.1,d:1.1,h:1.4,c:'#0284c7',powerW:0,waterL:0,needsNet:0,storageCap:100,price:95,repairCost:20,wearRate:0.2,npcUsable:0},
    cisterna:{id:'cisterna',cat:'bano',n:'Cisterna Subterránea',k:'chest',w:1.4,d:1.2,h:0.7,c:'#0369a1',powerW:0,waterL:0,needsNet:0,storageCap:250,price:190,repairCost:40,wearRate:0.2,npcUsable:0},
    bomba_agua:{id:'bomba_agua',cat:'bano',n:'Bomba de Agua Presurizada',k:'compressor',w:0.55,d:0.45,h:0.55,c:'#0ea5e9',powerW:450,waterL:0,needsNet:0,storageCap:0,price:115,repairCost:25,wearRate:0.6,npcUsable:0},

    // --- MOBILIARIO ---
    cama:{id:'cama',cat:'mobiliario',n:'Cama Matrimonial',k:'bed',w:2.1,d:1.5,h:0.68,c:'#2563eb',powerW:0,waterL:0,needsNet:0,storageCap:0,price:160,repairCost:25,wearRate:0.1,npcUsable:1},
    sofa:{id:'sofa',cat:'mobiliario',n:'Sofá 3 Plazas',k:'sofa',w:2.1,d:0.95,h:0.5,c:'#ea580c',powerW:0,waterL:0,needsNet:0,storageCap:0,price:140,repairCost:20,wearRate:0.1,npcUsable:1},
    mesa:{id:'mesa',cat:'mobiliario',n:'Mesa de Comedor',k:'table',w:1.4,d:0.9,h:0.76,c:'#a47148',powerW:0,waterL:0,needsNet:0,storageCap:0,price:85,repairCost:15,wearRate:0.1,npcUsable:1},
    silla:{id:'silla',cat:'mobiliario',n:'Silla de Madera',k:'chair',w:0.5,d:0.5,h:0.82,c:'#8d5524',powerW:0,waterL:0,needsNet:0,storageCap:0,price:24,repairCost:6,wearRate:0.1,npcUsable:1},
    escritorio:{id:'escritorio',cat:'mobiliario',n:'Escritorio de Trabajo',k:'desk',w:1.6,d:0.85,h:0.85,c:'#475569',powerW:0,waterL:0,needsNet:0,storageCap:4,price:110,repairCost:18,wearRate:0.1,npcUsable:1},
    armario:{id:'armario',cat:'mobiliario',n:'Armario Guardarropa',k:'chest',w:1.3,d:0.65,h:1.95,c:'#78350f',powerW:0,waterL:0,needsNet:0,storageCap:16,price:135,repairCost:20,wearRate:0.1,npcUsable:0},
    estanteria:{id:'estanteria',cat:'mobiliario',n:'Estantería Multiuso',k:'chest',w:1.2,d:0.45,h:1.75,c:'#92400e',powerW:0,waterL:0,needsNet:0,storageCap:12,price:70,repairCost:12,wearRate:0.1,npcUsable:0},

    // --- TECNOLOGÍA ---
    computadora:{id:'computadora',cat:'tecnologia',n:'Computadora de Escritorio',k:'desk',w:0.9,d:0.65,h:0.95,c:'#1e293b',powerW:320,waterL:0,needsNet:1,storageCap:0,price:280,repairCost:50,wearRate:0.4,npcUsable:1},
    laptop_obj:{id:'laptop_obj',cat:'tecnologia',n:'Portátil CeroBook (Base)',k:'laptop',w:0.5,d:0.4,h:0.35,c:'#334155',powerW:65,waterL:0,needsNet:1,storageCap:0,price:165,repairCost:35,wearRate:0.4,npcUsable:1},
    router:{id:'router',cat:'tecnologia',n:'Router Fibra CERORED',k:'router',w:0.4,d:0.3,h:0.25,c:'#0f172a',powerW:18,waterL:0,needsNet:1,storageCap:0,price:55,repairCost:15,wearRate:0.3,npcUsable:0},
    camara_seg:{id:'camara_seg',cat:'tecnologia',n:'Cámara CCTV + DVR',k:'cctv',w:0.4,d:0.35,h:0.35,c:'#1e293b',powerW:45,waterL:0,needsNet:1,storageCap:0,price:150,repairCost:30,wearRate:0.3,npcUsable:0},
    consola:{id:'consola',cat:'tecnologia',n:'Consola CeroPlay',k:'tv',w:0.55,d:0.4,h:0.28,c:'#1d4ed8',powerW:140,waterL:0,needsNet:0,storageCap:0,price:195,repairCost:35,wearRate:0.4,npcUsable:1},
    impresora:{id:'impresora',cat:'tecnologia',n:'Impresora Multifunción',k:'printer',w:0.55,d:0.45,h:0.4,c:'#e2e8f0',powerW:220,waterL:0,needsNet:1,storageCap:0,price:115,repairCost:24,wearRate:0.5,npcUsable:0},
    pos:{id:'pos',cat:'tecnologia',n:'Terminal POS (Tarjeta/Red)',k:'pos',w:0.55,d:0.45,h:0.5,c:'#0f172a',powerW:40,waterL:0,needsNet:1,storageCap:0,price:125,repairCost:25,wearRate:0.4,npcUsable:1},

    // --- COMERCIO ---
    nevera_exh:{id:'nevera_exh',cat:'comercio',n:'Nevera Exhibidora Comercial',k:'fridge',w:1.1,d:0.85,h:2.1,c:'#0284c7',powerW:700,waterL:0,needsNet:0,storageCap:30,price:240,repairCost:45,wearRate:0.5,coldTarget:3,npcUsable:1},
    congelador_hor:{id:'congelador_hor',cat:'comercio',n:'Congelador Horizontal',k:'chest',w:1.5,d:0.85,h:0.95,c:'#e0f2fe',powerW:900,waterL:0,needsNet:0,storageCap:36,price:270,repairCost:50,wearRate:0.5,coldTarget:-18,npcUsable:1},
    vitrina_ref:{id:'vitrina_ref',cat:'comercio',n:'Vitrina Refrigerada',k:'counter',w:1.8,d:0.85,h:1.15,c:'#38bdf8',powerW:650,waterL:0,needsNet:0,storageCap:22,price:260,repairCost:45,wearRate:0.5,coldTarget:5,npcUsable:1},
    maquina_hielo:{id:'maquina_hielo',cat:'comercio',n:'Máquina de Hielo',k:'washer',w:0.85,d:0.75,h:1.25,c:'#bae6fd',powerW:850,waterL:10,needsNet:0,storageCap:20,price:290,repairCost:55,wearRate:0.6,npcUsable:0},
    dispensador_ref:{id:'dispensador_ref',cat:'comercio',n:'Dispensador de Refrescos',k:'vending',w:0.85,d:0.75,h:1.65,c:'#dc2626',powerW:450,waterL:4,needsNet:0,storageCap:25,price:220,repairCost:40,wearRate:0.5,npcUsable:1},
    freidora:{id:'freidora',cat:'comercio',n:'Freidora Comercial',k:'stove',w:0.85,d:0.75,h:0.95,c:'#94a3b8',powerW:1800,waterL:0,needsNet:0,storageCap:0,price:250,repairCost:45,wearRate:0.7,npcUsable:1},
    caja_reg:{id:'caja_reg',cat:'comercio',n:'Caja Registradora',k:'register',w:0.65,d:0.5,h:0.55,c:'#334155',powerW:80,waterL:0,needsNet:0,storageCap:0,price:95,repairCost:20,wearRate:0.4,npcUsable:1},

    // --- INFRAESTRUCTURA ---
    generador:{id:'generador',cat:'infraestructura',n:'Generador Eléctrico Diésel',k:'generator',w:1.2,d:0.8,h:1.05,c:'#eab308',powerW:-4500,waterL:0,needsNet:0,storageCap:40,price:380,repairCost:65,wearRate:0.8,needsFuel:1,npcUsable:0},
    transformador:{id:'transformador',cat:'infraestructura',n:'Transformador de Sector',k:'server',w:1.1,d:0.9,h:1.8,c:'#475569',powerW:0,waterL:0,needsNet:0,storageCap:0,price:520,repairCost:90,wearRate:0.3,npcUsable:0},
    panel_solar:{id:'panel_solar',cat:'infraestructura',n:'Panel Solar Fotovoltaico',k:'solar_panel',w:1.5,d:1.0,h:0.9,c:'#1d4ed8',powerW:-600,waterL:0,needsNet:0,storageCap:0,price:260,repairCost:40,wearRate:0.2,npcUsable:0},
    bateria_inv:{id:'bateria_inv',cat:'infraestructura',n:'Banco de Baterías + Inversor',k:'server',w:0.9,d:0.6,h:1.2,c:'#0f766e',powerW:0,waterL:0,needsNet:0,storageCap:100,price:220,repairCost:40,wearRate:0.3,npcUsable:0},
    panel_elec:{id:'panel_elec',cat:'infraestructura',n:'Panel Eléctrico / Breakers',k:'server',w:0.65,d:0.3,h:1.1,c:'#64748b',powerW:0,waterL:0,needsNet:0,storageCap:0,price:90,repairCost:20,wearRate:0.2,npcUsable:0},

    // --- INDUSTRIA ---
    compresor:{id:'compresor',cat:'industria',n:'Compresor de Aire Industrial',k:'compressor',w:0.95,d:0.65,h:0.95,c:'#dc2626',powerW:1500,waterL:0,needsNet:0,storageCap:0,price:280,repairCost:55,wearRate:0.7,npcUsable:1},
    soldadora:{id:'soldadora',cat:'industria',n:'Soldadora Eléctrica Arco',k:'compressor',w:0.7,d:0.55,h:0.75,c:'#f59e0b',powerW:2200,waterL:0,needsNet:0,storageCap:0,price:240,repairCost:45,wearRate:0.7,npcUsable:1},
    banco_trabajo:{id:'banco_trabajo',cat:'industria',n:'Banco de Trabajo Pesado',k:'bench',w:2.2,d:0.95,h:0.98,c:'#475569',powerW:0,waterL:0,needsNet:0,storageCap:12,price:145,repairCost:25,wearRate:0.2,npcUsable:1},
    elevador_hid:{id:'elevador_hid',cat:'industria',n:'Elevador Hidráulico Vehicular',k:'carlift',w:2.8,d:1.4,h:1.1,c:'#b91c1c',powerW:2400,waterL:0,needsNet:0,storageCap:0,price:650,repairCost:110,wearRate:0.6,npcUsable:1},
    montacargas:{id:'montacargas',cat:'industria',n:'Montacargas Logístico',k:'forklift',w:1.3,d:1.9,h:1.85,c:'#facc15',powerW:0,waterL:0,needsNet:0,storageCap:30,price:850,repairCost:120,wearRate:0.6,needsFuel:1,npcUsable:1},

    // --- CIUDAD ---
    expendedora:{id:'expendedora',cat:'ciudad',n:'Máquina Expendedora Cero-Cola',k:'vending',w:0.95,d:0.8,h:1.9,c:'#dc2626',powerW:380,waterL:0,needsNet:0,storageCap:24,price:320,repairCost:55,wearRate:0.4,npcUsable:1},
    hidrante:{id:'hidrante',cat:'ciudad',n:'Hidrante Urbano CEROAGUA',k:'hydrant',w:0.45,d:0.45,h:0.88,c:'#ef4444',powerW:0,waterL:20,needsNet:0,storageCap:0,price:0,repairCost:25,wearRate:0.2,npcUsable:0},
    papelera:{id:'papelera',cat:'ciudad',n:'Papelera Urbana',k:'bin',w:0.5,d:0.5,h:0.85,c:'#16a34a',powerW:0,waterL:0,needsNet:0,storageCap:8,price:25,repairCost:8,wearRate:0.1,npcUsable:0},
    banca_urbana:{id:'banca_urbana',cat:'ciudad',n:'Banca de Plaza',k:'bench_park',w:1.8,d:0.65,h:0.55,c:'#78350f',powerW:0,waterL:0,needsNet:0,storageCap:0,price:55,repairCost:12,wearRate:0.1,npcUsable:1},
    luminaria:{id:'luminaria',cat:'ciudad',n:'Luminaria LED Urbana',k:'streetlamp',w:0.35,d:0.35,h:2.4,c:'#334155',powerW:110,waterL:0,needsNet:0,storageCap:0,price:80,repairCost:20,wearRate:0.2,npcUsable:0}
  },

  ensure(){
    if(!S.obj3d||typeof S.obj3d!=='object')S.obj3d=typeof defaultObj3d==='function'?defaultObj3d():{inited:0,instances:{},roomTemp:{},nextSeq:1};
    const o=S.obj3d;
    if(!o.instances)o.instances={};
    if(!o.roomTemp)o.roomTemp={};
    if(!o.nextSeq)o.nextSeq=1;
    return o;
  },

  // --- Verificar estado de servicios reales para un objeto ---
  checkPower(inst){
    const spec=this.CATALOG[inst.kind];if(!spec||!spec.powerW||spec.powerW<=0)return true;
    const isFloor=typeof FLOORS!=='undefined'&&!!FLOORS[inst.locId];
    if(isFloor&&typeof homePower==='function'&&['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto','casa_bano'].includes(inst.locId)){
      return homePower(inst.locId==='casa_bano'?'casa_barrio':inst.locId);
    }
    if(typeof hasPower==='function')return hasPower(inst.locId,inst.district||'barrio');
    return true;
  },

  checkWater(inst){
    const spec=this.CATALOG[inst.kind];if(!spec||!spec.waterL)return true;
    const isHome=['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto','casa_bano'].includes(inst.locId);
    if(typeof hasWater==='function')return hasWater(inst.district||'barrio',isHome);
    return true;
  },

  checkNet(inst){
    const spec=this.CATALOG[inst.kind];if(!spec||!spec.needsNet)return true;
    if(!this.checkPower(inst))return false;
    if(typeof INFRA!=='undefined'){
      return INFRA.getDistrictNetState(inst.district||'barrio').status!=='caido';
    }
    return true;
  },

  consumeWater(inst,liters){
    if(typeof INFRA==='undefined')return true;
    const inf=INFRA.ensure();
    const r=inf.water.reservoirs[inst.district||'barrio'];
    if(r&&r.pressure>=20){
      r.level=Math.max(0,+(r.level-liters*0.25).toFixed(2));
      inst.waterUsed=(inst.waterUsed||0)+liters;
      return true;
    }
    const isHome=['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto','casa_bano'].includes(inst.locId);
    if(isHome&&S.util&&S.util.tinaco){
      const ws=S.water&&S.water.storage;
      if(ws&&ws.tinaco&&ws.tinacoLevel>=liters*0.25){
        ws.tinacoLevel=Math.max(0,+(ws.tinacoLevel-liters*0.25).toFixed(2));
        inst.waterUsed=(inst.waterUsed||0)+liters;
        return true;
      }
      if(ws&&ws.cisterna&&ws.cisternaLevel>=liters*0.25){
        ws.cisternaLevel=Math.max(0,+(ws.cisternaLevel-liters*0.25).toFixed(2));
        inst.waterUsed=(inst.waterUsed||0)+liters;
        return true;
      }
      if(inf.water.homeTank.level>=liters*0.25){
        inf.water.homeTank.level=Math.max(0,+(inf.water.homeTank.level-liters*0.25).toFixed(2));
        inst.waterUsed=(inst.waterUsed||0)+liters;
        return true;
      }
    }
    return false;
  },

  // --- Interacción real del jugador o NPC con cualquier objeto 3D ---
  interact(uid,action,actorName){
    const o=this.ensure();
    let inst=o.instances[uid];
    if(!inst&&uid==='seed_bano_cal'){
      if(typeof FLOORS!=='undefined'&&FLOORS.casa_bano)FLOORS.casa_bano.st=FLOORS.casa_bano.st.filter(item=>item.obj3dId!==uid);
      this.seedWorldObjects();
      inst=o.instances[uid];
    }
    if(!inst)return {ok:false,msg:'Objeto no encontrado.'};
    const spec=this.CATALOG[inst.kind];
    if(!spec)return {ok:false,msg:'Tipo de objeto desconocido.'};
    if(inst.broken&&action!=='repair'){
      return {ok:false,msg:`⚠️ ${spec.n} está averiado (${Math.round(inst.health)}%). Repáralo por $${spec.repairCost}.`};
    }

    if(action==='repair'){
      if(!inst.broken&&inst.health>=95)return {ok:true,msg:`${spec.n} está en buen estado (${Math.round(inst.health)}%).`};
      if(!actorName&&S.m<spec.repairCost)return {ok:false,msg:`Necesitas $${spec.repairCost} para reparar ${spec.n}.`};
      if(!actorName)S.m-=spec.repairCost;
      inst.health=100;inst.broken=0;
      return {ok:true,msg:`🔧 ${spec.n} reparado al 100%${!actorName?` (-$${spec.repairCost})`:''}.`};
    }

    if(inst.kind==='calentador'){
      if(!this.checkPower(inst))return {ok:false,msg:'⚡ El calentador no tiene electricidad.'};
      if(typeof hasWater==='function'&&!hasWater(inst.district||'barrio',true))return {ok:false,msg:'💧 El calentador no tiene suministro de agua.'};
      inst.on=inst.on?0:1;
      return {ok:true,on:inst.on,msg:`🚿 Calentador ${inst.on?'encendido: la ducha tendrá agua caliente':'apagado: la ducha tendrá agua fría'}.`};
    }

    const pwr=this.checkPower(inst);
    const wat=this.checkWater(inst);
    const net=this.checkNet(inst);
    inst.lastUsedDay=S.d||1;

    // Desgaste progresivo
    inst.health=Math.max(0,+(inst.health-(spec.wearRate||0.3)).toFixed(1));
    if(inst.health<=5)inst.broken=1;

    // 1. NEVERA / CONGELADOR / VITRINA REFRIGERADA
    if(spec.coldTarget!==undefined){
      if(!pwr){
        return {ok:false,coldOk:false,temp:inst.temp,msg:`⚡ ${spec.n} sin electricidad (${inst.temp}°C): está perdiendo capacidad de conservación.`};
      }
      if(!actorName&&typeof fridgeDlg==='function'&&['cuarto_p2','casa_barrio','apto_ciudad','lomas_home','ensanche_apto'].includes(inst.locId)){
        fridgeDlg(inst.locId);
      }
      return {ok:true,coldOk:true,temp:inst.temp,msg:`🧊 ${spec.n} operando a ${inst.temp}°C (conservación activa · ${spec.powerW}W).`};
    }

    // 2. INODORO
    if(inst.kind==='inodoro'){
      if(!wat||!this.consumeWater(inst,spec.waterL)){
        return {ok:false,msg:'💧 No hay agua disponible para descargar el inodoro.'};
      }
      if(!actorName){S.y=Math.min(100,S.y+8);adv(5)}
      return {ok:true,waterConsumed:spec.waterL,msg:`🚽 Usaste y descargaste el inodoro (-${spec.waterL}L de agua · +8 higiene).`};
    }

    // 3. LAVAMANOS
    if(inst.kind==='lavamanos'){
      if(!wat||!this.consumeWater(inst,spec.waterL)){
        return {ok:false,msg:'💧 El grifo está seco: no hay presión de agua.'};
      }
      if(!actorName){S.y=Math.min(100,S.y+18);adv(5)}
      return {ok:true,waterConsumed:spec.waterL,msg:`🚰 Abriste el grifo y te lavaste (-${spec.waterL}L de agua · +18 higiene).`};
    }

    // 4. DUCHA / BAÑERA (detecta si existe calentador funcional con luz!)
    if(inst.kind==='ducha'||inst.kind==='banera'){
      if(!wat||!this.consumeWater(inst,spec.waterL)){
        return {ok:false,msg:'💧 Sin suministro de agua: la ducha no funciona.'};
      }
      const heater=Object.values(o.instances).find(x=>x.locId===inst.locId&&x.kind==='calentador'&&x.on&&!x.broken&&this.checkPower(x));
      const hot=!!heater;
      if(!actorName){
        S.y=Math.min(100,S.y+(hot?90:65));
        if(hot)S.e=Math.min(100,S.e+12);
        adv(15);
      }
      return {ok:true,hotWater:hot,waterConsumed:spec.waterL,msg:`🚿 Ducha con agua ${hot?'caliente (calentador activo · +90 higiene, +12 energía)':'fría (+65 higiene)'} (-${spec.waterL}L).`};
    }

    // 5. LAVADORA (requiere electricidad + agua + detergente!)
    if(inst.kind==='lavadora'){
      if(!pwr)return {ok:false,msg:'⚡ La lavadora necesita electricidad para funcionar.'};
      if(!wat)return {ok:false,msg:'💧 La lavadora necesita suministro de agua.'};
      const detIdx=!actorName?S.inv.indexOf('detergente'):0;
      if(!actorName&&detIdx<0)return {ok:false,msg:'🧴 Necesitas Detergente líquido (Supermercado Lomas / Ferretería) para lavar ropa.'};
      if(!this.consumeWater(inst,spec.waterL))return {ok:false,msg:'💧 Reserva de agua insuficiente para el ciclo de lavado.'};
      if(!actorName){S.inv.splice(detIdx,1);S.y=Math.min(100,S.y+35);adv(35)}
      return {ok:true,waterConsumed:spec.waterL,msg:`🧺 Ciclo de lavado completado (-${spec.waterL}L agua, ${spec.powerW}W · ropa limpia y +35 higiene).`};
    }

    // 6. AIRE ACONDICIONADO / ABANICO (consume luz y modifica temperatura interior real!)
    if(inst.kind==='aire_ac'||inst.kind==='abanico'){
      if(action==='off'){inst.on=0;this.recalcRoomTemp(inst.locId);return {ok:true,on:0,msg:`❄️ ${spec.n} apagado.`}}
      if(!pwr){inst.on=0;this.recalcRoomTemp(inst.locId);return {ok:false,on:0,msg:`⚡ Sin electricidad: ${spec.n} no puede encenderse.`}}
      inst.on=inst.on?0:1;
      const temp=this.recalcRoomTemp(inst.locId);
      if(!actorName&&inst.on)S.e=Math.min(100,S.e+6);
      return {ok:true,on:inst.on,roomTemp:temp,powerW:inst.on?spec.powerW:0,msg:`❄️ ${spec.n} ${inst.on?'ENCENDIDO':'APAGADO'} · Temperatura interior: ${temp}°C (${inst.on?spec.powerW+'W':'0W'}).`};
    }

    // 7. ROUTER (depende de electricidad Y red CERORED!)
    if(inst.kind==='router'){
      if(!pwr)return {ok:false,online:false,msg:'⚡ Router apagado: no hay electricidad.'};
      if(!net)return {ok:false,online:false,msg:'📡 Router encendido pero sin señal CERORED en este distrito.'};
      inst.on=1;
      return {ok:true,online:true,msg:`📡 Router CERORED en línea (${spec.powerW}W · conexión estable).`};
    }

    // 8. TERMINAL POS (responde a conectividad CERORED!)
    if(inst.kind==='pos'){
      if(!pwr)return {ok:false,online:false,mode:'apagado',msg:'⚡ Terminal POS apagado (sin electricidad).'};
      if(!net)return {ok:true,online:false,mode:'solo_efectivo',msg:'📡 Terminal POS sin red CERORED: modo respaldo (solo pagos en efectivo).'};
      return {ok:true,online:true,mode:'online',msg:'💳 Terminal POS conectado a CERORED: acepta tarjetas y transferencias.'};
    }

    // 9. TELEVISOR / RADIO / CONSOLA
    if(inst.kind==='tv'||inst.kind==='radio'||inst.kind==='consola'){
      if(!pwr){inst.on=0;return {ok:false,msg:`⚡ Sin electricidad para encender ${spec.n}.`}}
      inst.on=inst.on?0:1;
      if(!actorName&&inst.on){S.e=Math.min(100,S.e+12);adv(25)}
      return {ok:true,on:inst.on,msg:`📺 ${spec.n} ${inst.on?'ENCENDIDO (+12 energía)':'APAGADO'} (${inst.on?spec.powerW+'W':'0W'}).`};
    }

    // 10. ESTUFA / MICROONDAS / CAFETERA / FREIDORA
    if(inst.kind==='estufa'||inst.kind==='microondas'||inst.kind==='cafetera'||inst.kind==='freidora'){
      if(spec.powerW>200&&!pwr)return {ok:false,msg:`⚡ ${spec.n} requiere electricidad.`};
      if(!actorName&&inst.kind==='cafetera'){S.e=Math.min(100,S.e+18);adv(10);return {ok:true,msg:'☕ Preparaste café recién colado (+18 energía).'}}
      if(!actorName&&typeof craftDlg==='function')craftDlg('cook','cocina');
      return {ok:true,msg:`🍳 ${spec.n} listo para cocinar.`};
    }

    // 11. SOFÁ / SILLA / BANCA URBANA / CAMA
    if(inst.kind==='sofa'||inst.kind==='silla'||inst.kind==='banca_urbana'){
      if(!actorName){S.e=Math.min(100,S.e+14);adv(20)}
      return {ok:true,msg:`🛋️ Te sientas a descansar en ${spec.n} (+14 energía).`};
    }
    if(inst.kind==='cama'){
      if(!actorName){S.e=Math.min(100,S.e+85);S.hp=Math.min(100,S.hp+15);if(typeof startBedSleep==='function')startBedSleep(inst,2.6);adv(360,'sleep')}
      return {ok:true,msg:'🛌 Descansaste profundamente en la cama (+85 energía).'};
    }

    // 12. MÁQUINA EXPENDEDORA
    if(inst.kind==='expendedora'){
      if(!pwr)return {ok:false,msg:'⚡ Máquina expendedora fuera de servicio (sin electricidad).'};
      if(!actorName){
        if(S.m<4)return {ok:false,msg:'Necesitas $4 para comprar un Refresco Cero-Cola.'};
        S.m-=4;S.h=Math.min(100,S.h+12);S.e=Math.min(100,S.e+8);
      }
      return {ok:true,msg:'🥤 Compraste un Refresco Cero-Cola bien frío (-$4, +12 hambre, +8 energía).'};
    }

    // 13. GENERADOR
    if(inst.kind==='generador'){
      inst.on=inst.on?0:1;
      return {ok:true,on:inst.on,msg:`🔋 ${spec.n} ${inst.on?'ENCENDIDO (generando 4.5 kW)':'APAGADO'}.`};
    }

    return {ok:true,msg:`Interactuaste con ${spec.n} (salud ${Math.round(inst.health)}%).`};
  },

  recalcRoomTemp(locId){
    const o=this.ensure();
    let base=29;
    const list=Object.values(o.instances).filter(x=>x.locId===locId&&x.on&&!x.broken);
    for(const it of list){
      const sp=this.CATALOG[it.kind];
      if(sp&&sp.tempDelta&&this.checkPower(it))base+=sp.tempDelta;
    }
    const t=clamp(base,18,36);
    o.roomTemp[locId]=t;
    if(typeof upFloor!=='undefined'&&upFloor&&upFloor.id===locId&&S.env)S.env.temp=t;
    return t;
  },

  // --- Colocación validada (sin superposiciones ni bloqueo de puertas) ---
  placeObject(cfg){
    const o=this.ensure();
    const spec=this.CATALOG[cfg.kind];
    if(!spec)return {ok:false,reason:'Objeto inexistente en catálogo.'};
    const uid=cfg.id||`obj3d_${o.nextSeq++}`;
    if(o.instances[uid])return {ok:true,instance:o.instances[uid]};

    // Validar colisión dentro de FLOORS si aplica
    const fl=typeof FLOORS!=='undefined'&&FLOORS[cfg.locId];
    if(fl){
      const hw=fl.w/2,hd=fl.d/2;
      const box={x0:cfg.x-spec.w/2,x1:cfg.x+spec.w/2,z0:cfg.z-spec.d/2,z1:cfg.z+spec.d/2};
      if(box.x0<-hw+0.1||box.x1>hw-0.1||box.z0<-hd+0.1||box.z1>hd-0.1){
        return {ok:false,reason:'Fuera de los límites de la habitación.'};
      }
      const hit=(fl.st||[]).some(s=>{
        const sb={x0:s.x-(s.w||1)/2,x1:s.x+(s.w||1)/2,z0:s.z-(s.d||1)/2,z1:s.z+(s.d||1)/2};
        return box.x0<sb.x1-0.05&&box.x1>sb.x0+0.05&&box.z0<sb.z1-0.05&&box.z1>sb.z0+0.05;
      });
      if(hit)return {ok:false,reason:'Solapamiento con mueble existente.'};
    }

    const inst={
      id:uid,kind:spec.id,locId:cfg.locId||'exterior',district:cfg.district||'barrio',
      x:cfg.x,z:cfg.z,on:cfg.on!==undefined?cfg.on:(spec.coldTarget!==undefined||spec.id==='router'||spec.id==='calentador'?1:0),
      health:100,broken:0,temp:spec.coldTarget!==undefined?spec.coldTarget:26,
      fuel:spec.needsFuel?25:0,waterUsed:0,inUseBy:'',lastUsedDay:S.d||1
    };
    o.instances[uid]=inst;
    this.mountStation(inst);
    return {ok:true,instance:inst};
  },

  mountStation(inst){
    const spec=this.CATALOG[inst.kind];if(!spec)return;
    const stObj={
      obj3dId:inst.id,k:spec.k,n:spec.n,
      pieChip:`${spec.powerW>0?`⚡${spec.powerW}W`:''}${spec.waterL>0?` 💧${spec.waterL}L`:''}${inst.broken?' · ⚠️ Averiado':''}`.trim()||spec.cat,
      x:inst.x,z:inst.z,w:spec.w,d:spec.d,h:spec.h,c:spec.c,sol:1,
      o:()=>[
        [`⚙️ Usar ${spec.n}`,()=>OBJ3D.interact(inst.id,'use').msg,'pri'],
        ...(inst.health<95||inst.broken?[[`🔧 Reparar ($${spec.repairCost})`,()=>OBJ3D.interact(inst.id,'repair').msg]]:[])
      ]
    };
    if(typeof FLOORS!=='undefined'&&FLOORS[inst.locId]){
      const fl=FLOORS[inst.locId];
      if(!fl.st.some(s=>s.obj3dId===inst.id))fl.st.push(stObj);
    }else if(inst.locId==='exterior'&&typeof ST!=='undefined'){
      stObj.outdoor=1;
      if(!ST.some(s=>s.obj3dId===inst.id)){
        ST.push(stObj);
        if(typeof CO!=='undefined')CO.push([stObj.x-stObj.w/2,stObj.z-stObj.d/2,stObj.x+stObj.w/2,stObj.z+stObj.d/2]);
      }
    }else if(typeof B!=='undefined'){
      const b=B.find(q=>q.int&&q.int.id===inst.locId);
      if(b&&b.int&&b.int.st&&!b.int.st.some(s=>s.obj3dId===inst.id)){
        stObj.b=b;b.int.st.push(stObj);
        if(typeof ST!=='undefined')ST.push(stObj);
      }
    }
  },

  // --- Sembrar objetos clave en viviendas, baños, comercios y calles (0 solapamientos) ---
  seedWorldObjects(){
    const seeds=[
      // Baño privado casa_bano (w:10, d:8 → x:-5..5, z:-4..4)
      {id:'seed_bano_wc',kind:'inodoro',locId:'casa_bano',district:'barrio',x:-3.2,z:0.4},
      {id:'seed_bano_cal',kind:'calentador',locId:'casa_bano',district:'barrio',x:3.2,z:0.4},
      {id:'seed_bano_lav',kind:'lavadora',locId:'casa_bano',district:'barrio',x:-0.2,z:-2.4},
      // Casa propia Barrio Sur (w:16, d:10 → x:-8..8, z:-5..5)
      {id:'seed_cb_ac',kind:'aire_ac',locId:'casa_barrio',district:'barrio',x:-6.8,z:-0.3},
      {id:'seed_cb_tv',kind:'tv',locId:'casa_barrio',district:'barrio',x:6.6,z:-0.6},
      {id:'seed_cb_rtr',kind:'router',locId:'casa_barrio',district:'barrio',x:3.4,z:-3.6},
      {id:'seed_cb_frg',kind:'nevera',locId:'casa_barrio',district:'barrio',x:3.4,z:2.4},
      {id:'seed_cb_frz',kind:'congelador',locId:'casa_barrio',district:'barrio',x:-5.6,z:2.4},
      // Residencial Colina Verde 2.º Piso (lomas_home)
      {id:'seed_lm_wc',kind:'inodoro',locId:'lomas_home',district:'lomas_oeste',x:-1.4,z:-0.5},
      {id:'seed_lm_cal',kind:'calentador',locId:'lomas_home',district:'lomas_oeste',x:1.3,z:-0.5},
      {id:'seed_lm_lav',kind:'lavadora',locId:'lomas_home',district:'lomas_oeste',x:3.8,z:-0.6},
      {id:'seed_lm_ac',kind:'aire_ac',locId:'lomas_home',district:'lomas_oeste',x:-6.8,z:-0.4},
      {id:'seed_lm_tv',kind:'tv',locId:'lomas_home',district:'lomas_oeste',x:6.4,z:0.6},
      {id:'seed_lm_rtr',kind:'router',locId:'lomas_home',district:'lomas_oeste',x:6.4,z:-3.6},
      // Condominio Brisas del Sur 2.º Piso (ensanche_apto)
      {id:'seed_en_wc',kind:'inodoro',locId:'ensanche_apto',district:'ensanche_sur',x:-1.4,z:-0.5},
      {id:'seed_en_fan',kind:'abanico',locId:'ensanche_apto',district:'ensanche_sur',x:3.2,z:-3.5},
      {id:'seed_en_tv',kind:'tv',locId:'ensanche_apto',district:'ensanche_sur',x:6.6,z:-0.4},
      {id:'seed_en_rtr',kind:'router',locId:'ensanche_apto',district:'ensanche_sur',x:3.2,z:-0.4},
      // Comercios: POS conectados a CERORED
      {id:'seed_pos_rosa',kind:'pos',locId:'rosa',district:'barrio',x:-15.2,z:-10.6},
      {id:'seed_pos_lomas',kind:'pos',locId:'super_lomas',district:'lomas_oeste',x:-75.0,z:-13.4},
      // Objetos urbanos exteriores (seguros fuera de calles)
      {id:'seed_vend_ciudad',kind:'expendedora',locId:'exterior',district:'ciudad',x:-10.2,z:-63.0},
      {id:'seed_vend_norte',kind:'expendedora',locId:'exterior',district:'centro_norte',x:-16.2,z:-139.2},
      {id:'seed_hyd_barrio',kind:'hidrante',locId:'exterior',district:'barrio',x:-5.6,z:-8.5},
      {id:'seed_hyd_lomas',kind:'hidrante',locId:'exterior',district:'lomas_oeste',x:-67.5,z:-6.5}
    ];
    seeds.forEach(s=>this.placeObject(s));
    // Re-montar instancias personalizadas guardadas
    const o=this.ensure();
    Object.values(o.instances).forEach(inst=>this.mountStation(inst));
  },

  // --- Vida Autónoma NPC: usar objeto disponible sin atravesarlo ---
  npcUseObject(npc,locId,uid){
    if(!npc||!npc.L||!locId)return {ok:false,msg:'El NPC o la ubicación no son válidos.'};
    const o=this.ensure();
    const position=typeof pp==='function'?pp(npc):[npc.px||npc.x||0,npc.pz||npc.z||0];
    const candidates=Object.values(o.instances).filter(it=>{
      const sp=this.CATALOG[it.kind];
      return sp&&sp.npcUsable&&!it.broken&&it.locId===locId&&(!uid||it.id===uid)
        &&(!it.inUseBy||it.inUseBy===npc.n)
        &&Math.hypot(position[0]-it.x,position[1]-it.z)<=3.2;
    }).sort((a,b)=>Math.hypot(position[0]-a.x,position[1]-a.z)-Math.hypot(position[0]-b.x,position[1]-b.z));
    if(!candidates.length)return {ok:false};
    const pick=candidates[0];
    if(pick.kind==='expendedora'&&npc.L.m<4)return {ok:false,msg:'El NPC no tiene dinero para usar la máquina.'};
    pick.inUseBy=npc.n;
    try{
      const res=this.interact(pick.id,'use',npc.n);
      if(!res.ok)return {ok:false,objectId:pick.id,kind:pick.kind,msg:res.msg};
      const L=npc.L;
      if(pick.kind==='expendedora'){
        L.m=Math.max(0,L.m-4);L.h=Math.min(100,L.h+12);L.e=Math.min(100,L.e+8);
      }else if(['sofa','silla','banca_urbana'].includes(pick.kind)){
        L.e=Math.min(100,L.e+14);L.social=Math.min(100,(L.social||0)+4);
      }else if(['tv','radio','consola'].includes(pick.kind)){
        L.fun=Math.min(100,(L.fun||0)+14);
      }else if(pick.kind==='ducha'||pick.kind==='banera'){
        L.y=Math.min(100,L.y+(res.hotWater?90:65));
        if(res.hotWater)L.e=Math.min(100,L.e+12);
        L.hp=Math.min(100,L.hp+4);
      }else if(pick.kind==='lavamanos'){
        L.y=Math.min(100,L.y+18);
      }else if(pick.kind==='inodoro'){
        L.y=Math.min(100,L.y+8);
      }
      if(typeof NPC_MIND!=='undefined'&&NPC_MIND.recordObjectInteraction){
        NPC_MIND.recordObjectInteraction(npc,pick,'usar',res.msg);
      }
      return {ok:true,objectId:pick.id,kind:pick.kind,x:pick.x,z:pick.z,msg:res.msg};
    }finally{
      pick.inUseBy='';
    }
  },

  // --- Interfaz del Catálogo 3D ---
  openCatalogDlg(locId,catId){
    const c=catId||'hogar';
    const items=Object.values(this.CATALOG).filter(x=>x.cat===c);
    const html=`<div class="card"><h4><span>🛋️ Catálogo de Objetos 3D Funcionales</span><span>${Object.keys(this.CATALOG).length} modelos</span></h4>`
      +items.map(it=>`<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)"><b>${esc(it.n)}</b> · $${it.price}${it.powerW>0?` · ⚡${it.powerW}W`:''}${it.waterL>0?` · 💧${it.waterL}L`:''}${it.needsNet?' · 📡Red':''}</div>`).join('')+`</div>`;
    const ops=[
      ...this.CATEGORIES.filter(k=>k.id!==c).map(k=>[k.n,()=>{this.openCatalogDlg(locId,k.id);return ''},'cat']),
      ['← Cerrar',()=>{closeDlg();return ''},'cls']
    ];
    show({n:`🛋️ Catálogo 3D · ${this.CATEGORIES.find(k=>k.id===c)?.n||c}`,o:()=>ops},'Objetos 3D funcionales conectados a electricidad, agua, internet y vida NPC.',html);
  },

  // --- Tick agregado (actualiza temperaturas de neveras/congeladores y cuartos) ---
  tick(dt){
    if(!this._inited)return;
    this._accDt+=dt;
    if(this._accDt<5.0)return;
    const hrs=this._accDt/60;
    this._accDt=0;
    const o=this.ensure();
    for(const inst of Object.values(o.instances)){
      const sp=this.CATALOG[inst.kind];
      if(!sp||sp.coldTarget===undefined)continue;
      const pwr=this.checkPower(inst)&&!inst.broken;
      if(pwr){
        inst.temp=Math.max(sp.coldTarget,+(inst.temp-4.0*hrs).toFixed(1));
      }else{
        inst.temp=Math.min(26,+(inst.temp+5.0*hrs).toFixed(1));
      }
    }
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    this.ensure();
    this.seedWorldObjects();
  }
};

OBJ3D.init();
