// ISLA CERO — 18: BUSINESS ECOSYSTEM — Clasificación de Negocios (A–F), Matriz de Equipamiento y Restricciones,
// Expansión Física, Ciclo Operativo, Caja Registradora, Proveedores, Empleados y Consumo Autónomo de NPC Reales

const BIZ_CATS={
  A:'🍽️ Alimentación y Comercio Cotidiano',
  B:'🏗️ Construcción y Suministros',
  C:'💻 Tecnología y Servicios',
  D:'🔧 Automoción',
  E:'🛍️ Comercio General',
  F:'🏢 Empresas y Servicios Profesionales'
};

// Catálogo extensible de equipamiento general y especializado
const BIZ_EQUIPMENT={
  // Equipamiento general
  mostrador:{id:'mostrador',n:'Mostrador comercial',cat:'general',price:60,space:2,powerW:0,maintDay:1,durability:100,capacity:10},
  caja_reg:{id:'caja_reg',n:'Caja registradora',cat:'general',price:85,space:1,powerW:80,maintDay:1,durability:100,capacity:15},
  terminal_pago:{id:'terminal_pago',n:'Terminal de pago (Tarjeta/Transf.)',cat:'general',price:110,space:1,powerW:50,maintDay:2,durability:100,capacity:20},
  estanterias:{id:'estanterias',n:'Estanterías estándar',cat:'general',price:70,space:3,powerW:0,maintDay:1,durability:100,capacity:25},
  estanterias_pesadas:{id:'estanterias_pesadas',n:'Estanterías industriales pesadas',cat:'general',price:160,space:5,powerW:0,maintDay:2,durability:100,capacity:50},
  vitrinas:{id:'vitrinas',n:'Vitrinas exhibidoras de vidrio',cat:'general',price:140,space:3,powerW:120,maintDay:2,durability:100,capacity:20},
  almacen_basico:{id:'almacen_basico',n:'Estiba y almacén básico',cat:'general',price:95,space:4,powerW:0,maintDay:1,durability:100,capacity:40},
  caja_fuerte:{id:'caja_fuerte',n:'Caja fuerte comercial',cat:'general',price:180,space:1,powerW:0,maintDay:1,durability:100,capacity:1200},
  camaras:{id:'camaras',n:'Cámaras de seguridad CCTV',cat:'general',price:150,space:1,powerW:120,maintDay:2,durability:100,capacity:1},
  alarma:{id:'alarma',n:'Sistema de alarma antirrobo',cat:'general',price:130,space:1,powerW:60,maintDay:2,durability:100,capacity:1},
  extintores:{id:'extintores',n:'Extintores y botiquín comercial',cat:'general',price:55,space:1,powerW:0,maintDay:1,durability:100,capacity:1},
  aire_ac:{id:'aire_ac',n:'Aire acondicionado Inverter',cat:'general',price:240,space:1,powerW:1400,maintDay:5,durability:100,capacity:1},
  abanico:{id:'abanico',n:'Ventilador comercial',cat:'general',price:45,space:1,powerW:120,maintDay:1,durability:100,capacity:1},
  computadora:{id:'computadora',n:'Computadora de gestión',cat:'general',price:210,space:1,powerW:300,maintDay:2,durability:100,capacity:1},
  impresora:{id:'impresora',n:'Impresora / Fotocopiadora',cat:'general',price:135,space:1,powerW:250,maintDay:2,durability:100,capacity:1},
  facturacion:{id:'facturacion',n:'Sistema de inventario y facturación',cat:'general',price:160,space:0,powerW:50,maintDay:2,durability:100,capacity:1},
  // Equipamiento especializado
  nevera_exh:{id:'nevera_exh',n:'Nevera exhibidora de bebidas',cat:'especial',price:220,space:3,powerW:700,maintDay:4,durability:100,capacity:30},
  congelador:{id:'congelador',n:'Congelador horizontal',cat:'especial',price:260,space:3,powerW:900,maintDay:5,durability:100,capacity:35},
  cuarto_frio:{id:'cuarto_frio',n:'Cuarto frío industrial',cat:'especial',price:950,space:8,powerW:3200,maintDay:12,durability:100,capacity:120,needsExpansion:'cuarto_frio_obra'},
  cocina:{id:'cocina',n:'Cocina comercial',cat:'especial',price:240,space:3,powerW:1100,maintDay:4,durability:100,capacity:20},
  freidora_ind:{id:'freidora_ind',n:'Freidora industrial',cat:'especial',price:320,space:3,powerW:1800,maintDay:6,durability:100,capacity:30},
  campana:{id:'campana',n:'Campana extractora de humo',cat:'especial',price:210,space:2,powerW:600,maintDay:3,durability:100,capacity:1},
  mesa_prep:{id:'mesa_prep',n:'Mesa de preparación inox',cat:'especial',price:120,space:2,powerW:0,maintDay:1,durability:100,capacity:15},
  balanza:{id:'balanza',n:'Balanza digital comercial',cat:'especial',price:75,space:1,powerW:30,maintDay:1,durability:100,capacity:1},
  diag_auto:{id:'diag_auto',n:'Escáner de diagnóstico automotriz',cat:'especial',price:340,space:1,powerW:200,maintDay:3,durability:100,capacity:1},
  diag_tech:{id:'diag_tech',n:'Banco de diagnóstico electrónico/PC',cat:'especial',price:290,space:2,powerW:450,maintDay:3,durability:100,capacity:1},
  herramientas_pro:{id:'herramientas_pro',n:'Juego de herramientas profesionales',cat:'especial',price:190,space:2,powerW:0,maintDay:2,durability:100,capacity:1},
  compresor:{id:'compresor',n:'Compresor neumático industrial',cat:'especial',price:280,space:3,powerW:1600,maintDay:4,durability:100,capacity:1},
  elevador:{id:'elevador',n:'Elevador hidráulico de vehículos',cat:'especial',price:880,space:8,powerW:2800,maintDay:10,durability:100,capacity:1,needsExpansion:'ampliar_local'},
  soldadura:{id:'soldadura',n:'Equipo de soldadura industrial',cat:'especial',price:260,space:2,powerW:1900,maintDay:4,durability:100,capacity:1},
  servidores:{id:'servidores',n:'Rack de servidores y redes',cat:'especial',price:520,space:3,powerW:1500,maintDay:7,durability:100,capacity:1}
};

// Matriz configurable de tipos de negocio (categorías A–F) con equipamiento obligatorio, recomendado, opcional, restringido e incompatible
const BIZ_CATALOG={
  // A. Alimentación y comercio cotidiano
  ventorrillo:{
    id:'ventorrillo',cat:'A',n:'Ventorrillo de Barrio',ic:'🧺',startupCost:280,rentDay:6,spaceInit:10,powerInit:1600,
    basePrice:8,quality:52,supplier:'dist_alimentos',needsServed:['alimentos','bebidas'],evolvesTo:'colmado',
    rolesNeeded:['dependiente'],
    reqEquip:['mostrador','caja_reg'],recEquip:['estanterias','abanico'],optEquip:['nevera_exh','balanza'],
    restrictedEquip:{congelador:'Requiere ampliar local y capacidad eléctrica'},
    incompatibleEquip:['freidora_ind','cuarto_frio','elevador','compresor','soldadura','servidores','diag_auto','diag_tech']
  },
  colmado:{
    id:'colmado',cat:'A',n:'Colmado',ic:'🛒',startupCost:750,rentDay:14,spaceInit:18,powerInit:3400,
    basePrice:11,quality:64,supplier:'dist_alimentos',needsServed:['alimentos','bebidas','higiene','limpieza'],evolvesTo:'minimarket',
    rolesNeeded:['cajero','dependiente','repartidor'],
    reqEquip:['mostrador','estanterias','caja_reg','almacen_basico'],
    recEquip:['nevera_exh','congelador','abanico','extintores'],
    optEquip:['caja_fuerte','camaras','alarma','terminal_pago','balanza','aire_ac'],
    restrictedEquip:{cuarto_frio:'Requiere obra de Cuarto Frío y ampliación eléctrica'},
    incompatibleEquip:['freidora_ind','elevador','compresor','soldadura','diag_auto','diag_tech','servidores']
  },
  minimarket:{
    id:'minimarket',cat:'A',n:'Mini Market',ic:'🏪',startupCost:1650,rentDay:26,spaceInit:28,powerInit:6200,
    basePrice:12,quality:76,supplier:'dist_alimentos',needsServed:['alimentos','bebidas','higiene','limpieza'],evolvesTo:'supermercado',
    rolesNeeded:['cajero','dependiente','almacenista','limpieza'],
    reqEquip:['mostrador','estanterias','caja_reg','almacen_basico','nevera_exh','facturacion'],
    recEquip:['congelador','terminal_pago','camaras','aire_ac','extintores'],
    optEquip:['caja_fuerte','alarma','balanza','computadora'],
    restrictedEquip:{cuarto_frio:'Requiere obra de Cuarto Frío'},
    incompatibleEquip:['elevador','compresor','soldadura','diag_auto','diag_tech']
  },
  supermercado:{
    id:'supermercado',cat:'A',n:'Supermercado',ic:'🏬',startupCost:3800,rentDay:55,spaceInit:46,powerInit:12000,
    basePrice:10,quality:86,supplier:'dist_alimentos',needsServed:['alimentos','bebidas','higiene','limpieza','hogar'],evolvesTo:null,
    rolesNeeded:['cajero','dependiente','almacenista','limpieza','administrador','encargado'],
    reqEquip:['mostrador','estanterias','caja_reg','terminal_pago','almacen_basico','nevera_exh','congelador','facturacion','camaras'],
    recEquip:['cuarto_frio','aire_ac','caja_fuerte','alarma','extintores','computadora'],
    optEquip:['balanza','impresora'],
    restrictedEquip:{},
    incompatibleEquip:['elevador','compresor','soldadura','diag_auto']
  },
  picapollo:{
    id:'picapollo',cat:'A',n:'Pica Pollo',ic:'🍗',startupCost:920,rentDay:18,spaceInit:18,powerInit:5200,
    basePrice:14,quality:70,supplier:'dist_alimentos',needsServed:['comida_prep','bebidas'],evolvesTo:'restaurante',
    rolesNeeded:['cocinero','cajero','ayudante','repartidor'],
    reqEquip:['cocina','freidora_ind','campana','nevera_exh','mesa_prep','almacen_basico','caja_reg','extintores'],
    recEquip:['mostrador','congelador','abanico','camaras'],
    optEquip:['terminal_pago','aire_ac','caja_fuerte','alarma'],
    restrictedEquip:{cuarto_frio:'Requiere obra de Cuarto Frío'},
    incompatibleEquip:['elevador','compresor','soldadura','diag_auto','diag_tech','servidores']
  },
  restaurante:{
    id:'restaurante',cat:'A',n:'Restaurante Criollo',ic:'🍲',startupCost:1850,rentDay:30,spaceInit:28,powerInit:7500,
    basePrice:20,quality:82,supplier:'dist_alimentos',needsServed:['comida_prep','bebidas','ocio'],evolvesTo:null,
    rolesNeeded:['cocinero','cajero','ayudante','limpieza','encargado'],
    reqEquip:['cocina','campana','nevera_exh','mesa_prep','almacen_basico','caja_reg','extintores'],
    recEquip:['freidora_ind','congelador','aire_ac','terminal_pago','facturacion'],
    optEquip:['cuarto_frio','camaras','caja_fuerte','alarma'],
    restrictedEquip:{},
    incompatibleEquip:['elevador','compresor','soldadura','diag_auto','diag_tech']
  },
  cafeteria:{
    id:'cafeteria',cat:'A',n:'Cafetería / Panadería',ic:'☕',startupCost:780,rentDay:15,spaceInit:16,powerInit:3800,
    basePrice:10,quality:72,supplier:'dist_alimentos',needsServed:['comida_prep','bebidas','ocio'],evolvesTo:'restaurante',
    rolesNeeded:['cocinero','cajero'],
    reqEquip:['mostrador','vitrinas','cocina','caja_reg','nevera_exh'],
    recEquip:['mesa_prep','aire_ac','terminal_pago','extintores'],
    optEquip:['camaras','abanico','caja_fuerte'],
    restrictedEquip:{freidora_ind:'Solo con campana extractora y ampliación de cocina'},
    incompatibleEquip:['elevador','compresor','soldadura','diag_auto','servidores']
  },

  // B. Construcción y suministros
  ferreteria:{
    id:'ferreteria',cat:'B',n:'Ferretería',ic:'🔨',startupCost:1350,rentDay:22,spaceInit:26,powerInit:3600,
    basePrice:24,quality:74,supplier:'dist_ferretera',needsServed:['materiales','herramientas','hogar'],evolvesTo:'materiales',
    rolesNeeded:['dependiente','cajero','almacenista'],
    reqEquip:['estanterias_pesadas','mostrador','caja_reg','almacen_basico','facturacion'],
    recEquip:['camaras','alarma','extintores','computadora','terminal_pago'],
    optEquip:['caja_fuerte','abanico','aire_ac','herramientas_pro'],
    restrictedEquip:{soldadura:'Requiere área de carga y taller habilitado'},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','nevera_exh','congelador','mesa_prep']
  },
  materiales:{
    id:'materiales',cat:'B',n:'Depósito de Materiales y Constructora',ic:'🏗️',startupCost:2900,rentDay:40,spaceInit:42,powerInit:6500,
    basePrice:45,quality:84,supplier:'dist_ferretera',needsServed:['materiales','herramientas'],evolvesTo:null,
    rolesNeeded:['almacenista','cajero','tecnico','administrador','repartidor'],
    reqEquip:['estanterias_pesadas','mostrador','caja_reg','almacen_basico','facturacion','extintores'],
    recEquip:['computadora','camaras','alarma','herramientas_pro','soldadura','terminal_pago'],
    optEquip:['caja_fuerte','compresor','aire_ac'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','nevera_exh','mesa_prep']
  },

  // C. Tecnología y servicios
  centro_tech:{
    id:'centro_tech',cat:'C',n:'Centro Tecnológico y Reparación',ic:'💻',startupCost:1450,rentDay:24,spaceInit:20,powerInit:4600,
    basePrice:32,quality:78,supplier:'dist_tech',needsServed:['reparacion_tech','tecnologia','impresion'],evolvesTo:'celulares',
    rolesNeeded:['tecnico','cajero','dependiente'],
    reqEquip:['mostrador','vitrinas','computadora','diag_tech','almacen_basico','facturacion','camaras'],
    recEquip:['aire_ac','terminal_pago','alarma','impresora','extintores'],
    optEquip:['caja_fuerte','servidores','estanterias'],
    restrictedEquip:{servidores:'Requiere aire acondicionado y energía suficiente'},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','elevador','compresor','soldadura','nevera_exh']
  },
  celulares:{
    id:'celulares',cat:'C',n:'Distribuidora y Tienda Tecnológica',ic:'📱',startupCost:2600,rentDay:36,spaceInit:28,powerInit:6400,
    basePrice:40,quality:86,supplier:'dist_tech',needsServed:['reparacion_tech','tecnologia','impresion'],evolvesTo:null,
    rolesNeeded:['tecnico','cajero','dependiente','administrador'],
    reqEquip:['mostrador','vitrinas','computadora','diag_tech','almacen_basico','facturacion','camaras','alarma'],
    recEquip:['aire_ac','terminal_pago','caja_fuerte','servidores','impresora'],
    optEquip:['estanterias','extintores'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','elevador','compresor','soldadura']
  },
  reparacion_electro:{
    id:'reparacion_electro',cat:'C',n:'Taller de Electrodomésticos',ic:'🔌',startupCost:880,rentDay:15,spaceInit:18,powerInit:4200,
    basePrice:26,quality:72,supplier:'dist_tech',needsServed:['reparacion_tech','hogar'],evolvesTo:'centro_tech',
    rolesNeeded:['tecnico','ayudante'],
    reqEquip:['mostrador','herramientas_pro','diag_tech','almacen_basico','caja_reg'],
    recEquip:['extintores','estanterias','abanico'],
    optEquip:['camaras','computadora','soldadura'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','elevador']
  },

  // D. Automoción
  taller_mec:{
    id:'taller_mec',cat:'D',n:'Taller de Levitación y Mecánica',ic:'🔧',startupCost:1400,rentDay:22,spaceInit:26,powerInit:5800,
    basePrice:35,quality:75,supplier:'dist_auto',needsServed:['auto_serv','herramientas'],evolvesTo:'repuestos',
    rolesNeeded:['tecnico','ayudante','encargado'],
    reqEquip:['herramientas_pro','compresor','almacen_basico','extintores','caja_reg'],
    recEquip:['diag_auto','mostrador','camaras','alarma'],
    optEquip:['soldadura','facturacion','terminal_pago','abanico'],
    restrictedEquip:{elevador:'Requiere ampliación de local e infraestructura eléctrica'},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','vitrinas','mesa_prep']
  },
  repuestos:{
    id:'repuestos',cat:'D',n:'Centro Automotriz y Repuestos',ic:'🚗',startupCost:2800,rentDay:38,spaceInit:38,powerInit:9000,
    basePrice:42,quality:85,supplier:'dist_auto',needsServed:['auto_serv','herramientas'],evolvesTo:null,
    rolesNeeded:['tecnico','cajero','almacenista','administrador'],
    reqEquip:['herramientas_pro','compresor','diag_auto','estanterias_pesadas','almacen_basico','facturacion','extintores'],
    recEquip:['elevador','camaras','alarma','terminal_pago','mostrador'],
    optEquip:['soldadura','caja_fuerte','aire_ac'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','mesa_prep']
  },

  // E. Comercio general
  farmacia:{
    id:'farmacia',cat:'E',n:'Farmacia y Salud',ic:'💊',startupCost:1550,rentDay:24,spaceInit:20,powerInit:4000,
    basePrice:18,quality:80,supplier:'dist_general',needsServed:['farmacia','higiene'],evolvesTo:null,
    rolesNeeded:['dependiente','cajero','limpieza'],
    reqEquip:['mostrador','estanterias','vitrinas','caja_reg','nevera_exh','facturacion'],
    recEquip:['aire_ac','camaras','alarma','terminal_pago','extintores'],
    optEquip:['caja_fuerte','computadora'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','elevador','compresor','soldadura']
  },
  tienda_ropa:{
    id:'tienda_ropa',cat:'E',n:'Tienda de Ropa y Hogar',ic:'👕',startupCost:1200,rentDay:20,spaceInit:22,powerInit:3200,
    basePrice:28,quality:74,supplier:'dist_general',needsServed:['ropa','hogar'],evolvesTo:null,
    rolesNeeded:['dependiente','cajero'],
    reqEquip:['mostrador','estanterias','vitrinas','caja_reg'],
    recEquip:['aire_ac','camaras','terminal_pago','facturacion'],
    optEquip:['alarma','caja_fuerte','almacen_basico'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','elevador','compresor','soldadura']
  },

  // F. Empresas y servicios profesionales
  oficina_adm:{
    id:'oficina_adm',cat:'F',n:'Empresa de Servicios y Logística',ic:'🏢',startupCost:2100,rentDay:32,spaceInit:24,powerInit:4800,
    basePrice:48,quality:82,supplier:'dist_general',needsServed:['servicios_prof','impresion','ocio'],evolvesTo:null,
    rolesNeeded:['administrador','tecnico','repartidor','limpieza'],
    reqEquip:['mostrador','computadora','impresora','facturacion','aire_ac'],
    recEquip:['terminal_pago','camaras','alarma','caja_fuerte'],
    optEquip:['servidores','estanterias','extintores'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','elevador','compresor','soldadura']
  }
};

// Expansiones físicas reales con impacto en espacio, energía, capacidad y visibilidad urbana
const BIZ_EXPANSIONS={
  ampliar_local:{id:'ampliar_local',n:'Ampliación del local (+14 esp · +3500W)',cost:420,spaceAdd:14,powerAdd:3500,displayAdd:18,storageAdd:15},
  segundo_nivel:{id:'segundo_nivel',n:'Construcción de segundo nivel (+20 esp · +4500W)',cost:980,spaceAdd:20,powerAdd:4500,displayAdd:25,storageAdd:30},
  almacen_trasero:{id:'almacen_trasero',n:'Almacén trasero (+50 capacidad stock)',cost:340,spaceAdd:6,powerAdd:800,displayAdd:0,storageAdd:50},
  cuarto_frio_obra:{id:'cuarto_frio_obra',n:'Infraestructura de Cuarto Frío (+4000W · habilita Cuarto Frío)',cost:560,spaceAdd:8,powerAdd:4000,displayAdd:0,storageAdd:25},
  area_carga:{id:'area_carga',n:'Área de carga y descarga (-15% costo transporte)',cost:390,spaceAdd:8,powerAdd:1000,displayAdd:0,storageAdd:25},
  cocina_grande:{id:'cocina_grande',n:'Ampliación de cocina (+50% capacidad comida)',cost:450,spaceAdd:8,powerAdd:2500,displayAdd:15,storageAdd:10},
  nueva_caja:{id:'nueva_caja',n:'Segunda caja / punto de despacho (+50% atención)',cost:280,spaceAdd:3,powerAdd:600,displayAdd:10,storageAdd:0},
  oficina_adm:{id:'oficina_adm',n:'Oficina administrativa (habilita gestión de cadena/sucursales)',cost:520,spaceAdd:6,powerAdd:1200,displayAdd:0,storageAdd:10},
  estacionamiento:{id:'estacionamiento',n:'Estacionamiento clientes (atrae clientes de otros distritos)',cost:480,spaceAdd:4,powerAdd:500,displayAdd:0,storageAdd:0}
};

const BIZ_SUPPLIERS={
  dist_alimentos:{id:'dist_alimentos',n:'Distribuidora Caribe Alimentos',unitCost:5,deliveryDays:1,transportFee:12,active:1},
  dist_ferretera:{id:'dist_ferretera',n:'Mayorista Acero y Materiales Sur',unitCost:11,deliveryDays:2,transportFee:22,active:1},
  dist_tech:{id:'dist_tech',n:'Importadora Cero-Tech',unitCost:15,deliveryDays:2,transportFee:18,active:1},
  dist_auto:{id:'dist_auto',n:'Repuestos y Lubricantes del Puerto',unitCost:14,deliveryDays:1,transportFee:20,active:1},
  dist_general:{id:'dist_general',n:'Almacenes Unidos de Isla Cero',unitCost:9,deliveryDays:1,transportFee:15,active:1}
};

const BIZ_EMP_ROLES={
  cajero:{n:'Cajero/a',wage:18,cap:12},
  dependiente:{n:'Dependiente',wage:16,cap:10},
  cocinero:{n:'Cocinero/a',wage:22,cap:14},
  ayudante:{n:'Ayudante general',wage:14,cap:8},
  almacenista:{n:'Almacenista',wage:17,cap:10},
  repartidor:{n:'Repartidor',wage:16,cap:8},
  tecnico:{n:'Técnico especializado',wage:28,cap:12},
  limpieza:{n:'Personal de limpieza',wage:13,cap:5},
  encargado:{n:'Encargado de turno',wage:26,cap:16},
  administrador:{n:'Administrador de sucursal',wage:34,cap:18}
};

const BIZ_ECO={
  ensure(){
    if(!S.bizEco)S.bizEco=defaultBizEco();
    const e=S.bizEco;
    if(!e.businesses)e.businesses={};
    if(!e.npcNeeds)e.npcNeeds={};
    if(!e.suppliers)e.suppliers={};
    if(!e.brands)e.brands={};
    if(!e.npcStudies)e.npcStudies={};
    if(!Array.isArray(e.vacantLots))e.vacantLots=['barrio_local_2','ciudad_local_1','puerto_local_1','playa_local_1'];
    if(!Array.isArray(e.history))e.history=[];
    if(!e.inited)this.initWorld();
    if(!e.businesses.wb_taller_sur){
      const workshop=this.createBusinessRecord('wb_taller_sur','taller_mec','Taller Pesado del Sur','Maestro Tito','parque_ind_sur',true);
      workshop.bId='taller_sur';
      e.businesses[workshop.id]=workshop;
    }
    Object.values(e.businesses).forEach(b=>{
      if(!Number.isFinite(b.waterStock))b.waterStock=BIZ_CATALOG[b.type]?.needsServed.includes('bebidas')?8:0;
      if(!Number.isFinite(b.basePriceMult))b.basePriceMult=b.priceMult||1;
      if(!Array.isArray(b.queue))b.queue=[];
    });
    return e;
  },

  initWorld(){
    const e=S.bizEco;
    e.inited=1;
    Object.values(BIZ_SUPPLIERS).forEach(s=>{e.suppliers[s.id]=Object.assign({},s)});

    // Poblar los negocios vivos iniciales del mundo real en los 4 distritos
    const worldBiz=[
      {id:'wb_rosa',type:'colmado',name:'Colmado de Rosa',owner:'Doña Rosa',dist:'barrio',bId:'rosa',priceMult:1.0,rep:72,stock:34},
      {id:'wb_nuevo',type:'colmado',name:'Colmado El Nuevo',owner:'Tito, colmadero',dist:'barrio',bId:'nuevo',priceMult:1.08,rep:62,stock:28},
      {id:'wb_picapollo',type:'picapollo',name:'Pica Pollo El Sabor Sur',owner:'Chef Marcos',dist:'barrio',bId:'comedor',priceMult:1.0,rep:70,stock:26},
      {id:'wb_ferreteria',type:'ferreteria',name:'Ferretería del Muelle',owner:'Don Ernesto',dist:'puerto',bId:'ferreteria',priceMult:1.0,rep:74,stock:30},
      {id:'wb_tech',type:'centro_tech',name:'Centro Tecnológico Cero',owner:'Ing. Valdés',dist:'ciudad',bId:'galeria',priceMult:1.05,rep:76,stock:22},
      {id:'wb_taller',type:'taller_mec',name:'Taller de Chino',owner:'Chino, mecánico',dist:'barrio',bId:'taller',priceMult:0.98,rep:75,stock:24},
      {id:'wb_taller_sur',type:'taller_mec',name:'Taller Pesado del Sur',owner:'Maestro Tito',dist:'parque_ind_sur',bId:'taller_sur',priceMult:1.04,rep:71,stock:20},
      {id:'wb_farmacia',type:'farmacia',name:'Botica y Farmacia Milagros',owner:'Doña Milagros',dist:'barrio',bId:'botica',priceMult:0.96,rep:78,stock:26},
      {id:'wb_super',type:'minimarket',name:'Mini Market Central',owner:'Doña Elsa, cajera',dist:'ciudad',bId:'cafe',priceMult:0.94,rep:73,stock:45}
    ];
    worldBiz.forEach(w=>{
      const bz=this.createBusinessRecord(w.id,w.type,w.name,w.owner,w.dist,true);
      bz.bId=w.bId;bz.priceMult=w.priceMult;bz.rep=w.rep;
      bz.invStored=Math.floor(w.stock*.6);bz.invDisplayed=Math.ceil(w.stock*.4);
      bz.waterStock=BIZ_CATALOG[w.type].needsServed.includes('bebidas')?12:0;
      bz.cash=320;
      bz.safeCash=80;
      // Asignar 1 empleado inicial a negocios del mundo
      const cat=BIZ_CATALOG[w.type];
      if(cat.rolesNeeded.length){
        const r0=cat.rolesNeeded[0],ri=BIZ_EMP_ROLES[r0];
        const ownerActor=this.allRealNpcs().find(n=>n.n===w.owner);
        bz.employees.push({name:ownerActor?.n||`Personal ${w.name.split(' ')[0]}`,role:r0,wage:ri.wage,exp:20,productivity:1.0,morale:75,absentToday:0});
      }
      e.businesses[w.id]=bz;
    });
  },

  createBusinessRecord(id,type,name,owner,dist,withReqEquip){
    const cat=BIZ_CATALOG[type]||BIZ_CATALOG.colmado;
    const eq={};
    let usedSp=0,usedPw=0;
    if(withReqEquip){
      [...new Set([...cat.reqEquip,'caja_reg','computadora','caja_fuerte'])].forEach(eqId=>{
        const item=BIZ_EQUIPMENT[eqId];
        if(item){eq[eqId]={id:eqId,durability:100,installedD:S.d};usedSp+=item.space;usedPw+=item.powerW}
      });
    }
    return{
      id,type,cat:cat.cat,name:name||cat.n,owner:owner||'Jugador',dist:dist||'barrio',bId:'',
      status:'open',foundedD:S.d,level:1,brand:'',
      spaceMax:Math.max(cat.spaceInit,usedSp+4),spaceUsed:usedSp,
      powerMax:Math.max(cat.powerInit,usedPw+800),powerUsed:usedPw,
      storageCap:35,displayCap:20,
      invStored:withReqEquip?12:0,invDisplayed:withReqEquip?8:0,invDamaged:0,invExpired:0,
      waterStock:cat.needsServed.includes('bebidas')?(withReqEquip?8:0):0,
      priceMult:1.0,basePriceMult:1.0,rep:owner==='Jugador'?60:68,
      equipment:eq,expansions:[],employees:[],pendingOrders:[],queue:[],
      cash:owner==='Jugador'?120:250,safeCash:0,debtSupplier:0,taxDue:0,
      consecutiveLossDays:0,
      register:{sales:0,refunds:0,voids:0,cashIn:0,cardIn:0,transferIn:0,creditIn:0,expenses:0,discrepancy:0,ledger:[]},
      stats:{totalSales:0,totalUnits:0,lostStock:0,lostNoEquip:0,lostStaff:0,lostPrice:0,customersServed:0}
    };
  },

  // ---------- Matriz de Compatibilidad y Restricciones de Equipamiento (6 clases) ----------
  checkEquipCompat(biz,eqId){
    const cat=BIZ_CATALOG[biz.type],eq=BIZ_EQUIPMENT[eqId];
    if(!cat||!eq)return{cls:'incompatible',canBuy:false,reason:'Equipo o tipo de negocio inválido.'};
    if(biz.equipment[eqId])return{cls:'instalado',canBuy:false,reason:'Ya está instalado en este establecimiento.'};
    if(cat.incompatibleEquip&&cat.incompatibleEquip.includes(eqId)){
      return{cls:'incompatible',canBuy:false,reason:`Incompatible con ${cat.n}: este tipo de negocio no admite ${eq.n}.`};
    }
    if(eq.needsExpansion&&!biz.expansions.includes(eq.needsExpansion)){
      const exN=(BIZ_EXPANSIONS[eq.needsExpansion]||{}).n||eq.needsExpansion;
      return{cls:'no_adquirible',canBuy:false,reason:`Requiere obra/instalación previa: ${exN}.`};
    }
    if(cat.restrictedEquip&&cat.restrictedEquip[eqId]){
      if(biz.spaceUsed+eq.space>biz.spaceMax||biz.powerUsed+eq.powerW>biz.powerMax){
        return{cls:'restringido',canBuy:false,reason:cat.restrictedEquip[eqId]};
      }
    }
    if(biz.spaceUsed+eq.space>biz.spaceMax){
      return{cls:'restringido',canBuy:false,reason:`Sin espacio suficiente (${biz.spaceUsed}/${biz.spaceMax} · ocupa ${eq.space}). Amplía el local primero.`};
    }
    if(biz.powerUsed+eq.powerW>biz.powerMax){
      return{cls:'restringido',canBuy:false,reason:`Capacidad eléctrica insuficiente (${biz.powerUsed}/${biz.powerMax}W · consume ${eq.powerW}W). Amplía la red eléctrica del local.`};
    }
    const cls=cat.reqEquip.includes(eqId)?'obligatorio':cat.recEquip.includes(eqId)?'recomendado':'opcional';
    return{cls,canBuy:true,reason:`Compatible (${cls}).`};
  },

  installEquipment(bizId,eqId){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return'Negocio no encontrado.';
    const chk=this.checkEquipCompat(biz,eqId);
    if(!chk.canBuy)return`⛔ No se puede instalar: ${chk.reason}`;
    const eq=BIZ_EQUIPMENT[eqId];
    if(biz.owner==='Jugador'){
      if(S.m<eq.price)return`Necesitas $${eq.price} para comprar ${eq.n}.`;
      S.m-=eq.price;
    }else{
      if(biz.cash<eq.price)return'Fondos insuficientes.';
      biz.cash-=eq.price;
    }
    biz.equipment[eqId]={id:eqId,durability:100,installedD:S.d};
    if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'hammer',2.2);
    if(typeof AUDIO!=='undefined')AUDIO.play('tool_hit');
    biz.spaceUsed+=eq.space;
    biz.powerUsed+=eq.powerW;
    if(eqId==='estanterias'||eqId==='estanterias_pesadas'||eqId==='vitrinas')biz.displayCap+=eq.capacity;
    if(eqId==='almacen_basico'||eqId==='cuarto_frio'||eqId==='nevera_exh'||eqId==='congelador')biz.storageCap+=eq.capacity;
    if(biz.owner==='Jugador')this.attachPlayerCounter(biz);
    save();
    return`✅ Instalaste ${eq.n} en ${biz.name} (-$${eq.price}).`;
  },

  // Verifica si el establecimiento cumple con todo su equipamiento obligatorio
  canOperate(biz){
    if(biz.status!=='open')return{ok:false,missing:[],reason:'Establecimiento cerrado.'};
    if(biz.tempClosedUntil===S.d)return{ok:false,missing:[],reason:'El comerciante está enfermo y no hay sustituto.'};
    const cat=BIZ_CATALOG[biz.type];
    const missing=cat.reqEquip.filter(id=>!biz.equipment[id]);
    if(missing.length){
      return{ok:false,missing,reason:`Falta equipamiento obligatorio: ${missing.map(id=>BIZ_EQUIPMENT[id].n).join(', ')}.`};
    }
    if(typeof INFRA!=='undefined'&&INFRA._inited&&cat.reqEquip.some(id=>BIZ_EQUIPMENT[id]?.powerW>0)){
      const powered=typeof hasPower==='function'?hasPower(biz.bId||biz.id,biz.dist):
        INFRA.getBuildingPowerState(biz.bId||biz.id,biz.dist).hasPower;
      if(!powered)return{ok:false,missing:[],reason:'Sin electricidad para el equipo obligatorio.'};
    }
    return{ok:true,missing:[],reason:'Operativo'};
  },

  // ---------- Expansión Física y Evolución de Establecimiento ----------
  expandBusiness(bizId,expId){
    const e=this.ensure(),biz=e.businesses[bizId],ex=BIZ_EXPANSIONS[expId];
    if(!biz||!ex)return'Expansión inválida.';
    if(biz.expansions.includes(expId))return`Ya completaste: ${ex.n}.`;
    if(biz.owner==='Jugador'){
      if(S.m<ex.cost)return`Necesitas $${ex.cost} para ${ex.n}.`;
      S.m-=ex.cost;
    }else{
      if(biz.cash<ex.cost)return'Fondos insuficientes.';
      biz.cash-=ex.cost;
    }
    biz.expansions.push(expId);
    biz.spaceMax+=ex.spaceAdd;
    biz.powerMax+=ex.powerAdd;
    biz.displayCap+=ex.displayAdd;
    biz.storageCap+=ex.storageAdd;
    biz.level++;
    biz.rep=Math.min(100,biz.rep+4);
    if(biz.owner==='Jugador')this.attachPlayerCounter(biz);
    e.history.unshift(`Día ${S.d}: ${biz.name} realizó obra física (${ex.n}).`);
    e.history=e.history.slice(0,30);
    if(typeof URBAN!=='undefined')URBAN.publish(`${biz.name} amplió sus instalaciones físicas en ${DINFO[biz.dist]?.n||biz.dist}.`);
    if(typeof LIFE!=='undefined')LIFE.publishArticle('empresas',`${biz.name} expande su local en ${DINFO[biz.dist]?.n||biz.dist}`,`La obra (${ex.n}) aumenta su capacidad operativa y oferta comercial.`,`exp_${biz.id}_${expId}`);
    save();
    return`🏗️ ¡Expansión completada en ${biz.name}! ${ex.n} · Espacio ${biz.spaceUsed}/${biz.spaceMax}, Energía ${biz.powerUsed}/${biz.powerMax}W.`;
  },

  evolveBusiness(bizId){
    const e=this.ensure(),biz=e.businesses[bizId],cat=BIZ_CATALOG[biz.type];
    if(!biz||!cat||!cat.evolvesTo)return'Este negocio ya está en su formato máximo.';
    const nextCat=BIZ_CATALOG[cat.evolvesTo];
    const cost=Math.round(nextCat.startupCost*.55);
    if(biz.owner==='Jugador'){
      if(S.m<cost)return`Transformar ${biz.name} en ${nextCat.n} cuesta $${cost}.`;
      S.m-=cost;
    }else if(biz.cash>=cost){biz.cash-=cost}else return'Fondos insuficientes.';
    biz.type=nextCat.id;
    biz.spaceMax=Math.max(biz.spaceMax+8,nextCat.spaceInit);
    biz.powerMax=Math.max(biz.powerMax+2000,nextCat.powerInit);
    biz.level++;
    biz.rep=Math.min(100,biz.rep+8);
    if(typeof LIFE!=='undefined')LIFE.publishArticle('empresas',`¡${biz.name} evoluciona a ${nextCat.n}!`,`El crecimiento sostenido permitió dar el salto comercial en ${DINFO[biz.dist]?.n||biz.dist}.`,`evo_${biz.id}_${nextCat.id}`);
    save();
    return`🚀 ¡${biz.name} evolucionó oficialmente a ${nextCat.n}! Revisa el nuevo equipamiento recomendado/obligatorio.`;
  },

  // ---------- Proveedores, Inventario y Empleados ----------
  supplyConditions(biz){
    const cat=BIZ_CATALOG[biz.type];
    const sup=this.ensure().suppliers[cat.supplier]||Object.values(this.ensure().suppliers)[0];
    if(!sup)return{unitCost:0,transportFee:0,deliveryDays:1};
    if(typeof INFRA==='undefined'||!INFRA._inited)return{unitCost:sup.unitCost,transportFee:sup.transportFee,deliveryDays:sup.deliveryDays};
    const inf=INFRA.ensure();
    const resourceId={dist_alimentos:'alimentos',dist_ferretera:'materiales',dist_tech:'importados',
      dist_auto:'repuestos',dist_general:'importados'}[sup.id];
    const resource=inf.resources[resourceId];
    const resourceMult=resource?Math.max(.8,Math.min(2.5,resource.price/resource.basePrice)):1;
    const fuel=inf.fuel.terminal.diesel;
    const fuelMult=Math.max(.8,Math.min(2.5,fuel.price/1.1));
    const imports=['dist_tech','dist_auto','dist_general'].includes(sup.id);
    const logistics=inf.companies.cerologistica;
    const workers=logistics?logistics.employees:38;
    return{
      unitCost:Math.max(1,Math.round(sup.unitCost*resourceMult)),
      transportFee:Math.max(1,Math.round(sup.transportFee*fuelMult)),
      deliveryDays:sup.deliveryDays+(imports?(inf.port.delayedDays||0):0)+(workers<20?2:workers<30?1:0)
    };
  },

  orderSupplies(bizId,units){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return'Negocio no encontrado.';
    const cat=BIZ_CATALOG[biz.type],sup=e.suppliers[cat.supplier]||Object.values(e.suppliers)[0];
    if(!sup||!sup.active)return`⚠️ El proveedor ${sup?sup.n:'principal'} tiene problemas de abastecimiento hoy.`;
    const qty=Math.max(5,units||15);
    const conditions=this.supplyConditions(biz);
    const imported=typeof INFRA!=='undefined'&&INFRA._inited&&
      ['dist_tech','dist_general'].includes(sup.id)?INFRA.ensure().resources.importados:null;
    if(imported&&imported.stock<qty)return`⚠️ ${sup.n} no tiene importados suficientes hasta que llegue un buque.`;
    const trans=biz.expansions.includes('area_carga')?Math.round(conditions.transportFee*.85):conditions.transportFee;
    const total=qty*conditions.unitCost+trans;
    if(biz.owner==='Jugador'){
      if(S.m<total)return`El pedido de ${qty} uds cuesta $${total} ($${qty*sup.unitCost} + $${trans} transporte).`;
      S.m-=total;
    }else{
      if(biz.cash<total)return'Fondos insuficientes para pedido.';
      biz.cash-=total;
    }
    if(imported)imported.stock-=qty;
    biz.pendingOrders.push({qty,dueD:S.d+conditions.deliveryDays,cost:total,sup:sup.n});
    biz.register.expenses+=total;
    if(typeof VEH_WORLD!=='undefined')VEH_WORLD.dispatchLogisticsTruck(bizId,qty);
    save();
    return`🚚 Pedido enviado a ${sup.n}: ${qty} unidades (-$${total}). Llega el día ${S.d+conditions.deliveryDays}.`;
  },

  promoteBusiness(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return'Este negocio no está a tu cargo.';
    if(biz.status!=='open')return'Abre el local antes de anunciarlo.';
    if((biz.promoUntil||0)>=S.d)return`La promoción de ${biz.name} sigue activa hasta el día ${biz.promoUntil}.`;
    if(typeof useData==='function'&&!useData(3))return'📵 Necesitas 3 MB de datos o conexión WiFi para publicar.';
    biz.promoUntil=S.d+2;
    if(typeof LIFE!=='undefined'&&typeof LIFE.playerPost==='function')
      LIFE.playerPost('promo',`¡Visita ${biz.name} en ${DINFO[biz.dist]?.n||biz.dist}! Tenemos mercancía y atención para el barrio. 🏪`,'#EmprendimientoCero');
    save();
    return`📣 Anuncio publicado: ${biz.name} gana visibilidad hasta el día ${biz.promoUntil}.`;
  },

  setPlayerPrice(bizId,multiplier){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return 'Este negocio no está a tu cargo.';
    const value=Number(multiplier);
    if(!Number.isFinite(value)||value<=0||value>5)return 'El precio solicitado está fuera del rango permitido.';
    biz.priceMult=value;
    biz.basePriceMult=value;
    save();
    return `Precios de ${biz.name}: PC$${Math.max(1,Math.round(BIZ_CATALOG[biz.type].basePrice*value*PM))} por unidad base.`;
  },

  setPlayerWage(bizId,name,multiplier){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return 'Este negocio no está a tu cargo.';
    const employee=biz.employees.find(em=>em.name===name);
    if(!employee)return 'La persona no trabaja en este negocio.';
    const factor=Number(multiplier);
    if(!Number.isFinite(factor)||factor<1||factor>3)return 'Salario fuera del rango permitido.';
    employee.wage=Math.round((BIZ_EMP_ROLES[employee.role]?.wage||employee.wage)*factor);
    employee.morale=Math.min(100,employee.morale+Math.round((factor-1)*8));
    save();
    return `${name} cobrará PC$${employee.wage} por día.`;
  },

  reopenBusiness(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return'Este local no está a tu cargo.';
    if(biz.status==='open')return`${biz.name} ya está abierto.`;
    const cost=Math.max(120,80-Math.min(0,biz.cash));
    if(S.m<cost)return`Reabrir ${biz.name} cuesta $${cost} para cubrir deudas y capital de operación.`;
    S.m-=cost;biz.cash=80;biz.status='open';biz.consecutiveLossDays=0;biz.closedD=0;
    this.ensure().history.unshift(`Día ${S.d}: ${biz.name} reabrió tras una inversión de $${cost}.`);
    save();
    return`🏪 ${biz.name} reabrió. Caja $80. Revisa stock, personal y equipamiento para mantenerlo operativo.`;
  },

  restockDisplay(biz){
    const space=Math.max(0,biz.displayCap-biz.invDisplayed);
    const move=Math.min(space,biz.invStored);
    if(move>0){biz.invStored-=move;biz.invDisplayed+=move}
    return move;
  },

  waterBusinessForStore(title){
    return Object.values(this.ensure().businesses).find(b=>b.status==='open'&&
      (b.name===title||b.bId&&title.toLowerCase().includes(b.bId)))||null;
  },

  takeWaterFromStore(title){
    const biz=this.waterBusinessForStore(title);
    if(!biz)return{ok:true};
    if(!Number.isFinite(biz.waterStock))biz.waterStock=8;
    if(biz.waterStock<=0)return{ok:false,msg:`${biz.name} agotó el agua potable. Espera el próximo reparto o busca otro distrito.`};
    biz.waterStock--;
    return{ok:true,biz};
  },

  hireEmployee(bizId,role,empName){
    const e=this.ensure(),biz=e.businesses[bizId],ri=BIZ_EMP_ROLES[role];
    if(!biz||!ri)return'Puesto inválido.';
    if(!empName)return'Elige una persona real del distrito para contratar.';
    const nm=empName;
    const actor=this.allRealNpcs().find(n=>n.n===nm);
    if(!actor)return`${nm} no está disponible como trabajador en la isla.`;
    if(actor.clerk||actor.settlement?.work)return`${nm} ya tiene un puesto asignado.`;
    if(distAt(actor.x??actor.px??0,actor.z??actor.pz??0)!==biz.dist)return`${nm} reside en otro distrito. Busca personal local.`;
    if(Object.values(e.businesses).some(b=>b.employees.some(em=>em.name===nm)))return`${nm} ya trabaja en otro establecimiento.`;
    biz.employees.push({name:nm,role,wage:ri.wage,exp:10,productivity:1.0,morale:78,absentToday:0});
    const rec=this.laborRecord(nm);rec.status='employed';rec.businessId=biz.id;rec.experience=Math.max(rec.experience,10);
    this.syncNpcWork(nm,biz);
    save();
    return`👤 Contrataste a ${nm} como ${ri.n} ($${ri.wage}/día) en ${biz.name}.`;
  },

  fireEmployee(bizId,name){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return'No puedes cambiar esta plantilla.';
    const index=biz.employees.findIndex(em=>em.name===name);
    if(index<0)return'La persona no trabaja en este local.';
    biz.employees.splice(index,1);
    const rec=this.laborRecord(name);rec.status='unemployed';rec.businessId='';rec.unemployedSince=S.d;
    this.syncNpcWork(name,null);save();
    return`${name} salió de la plantilla de ${biz.name}.`;
  },

  openHiringDlg(bizId){
    const biz=this.ensure().businesses[bizId];if(!biz||biz.owner!=='Jugador')return;
    const roles=BIZ_CATALOG[biz.type]?.rolesNeeded||['dependiente'];
    const candidates=this.allRealNpcs().filter(n=>{
      const x=n.x??n.px??0,z=n.z??n.pz??0;
      return !n.clerk&&distAt(x,z)===biz.dist&&
        !Object.values(this.ensure().businesses).some(b=>b.employees.some(em=>em.name===n.n))&&
        !n.settlement?.work;
    }).slice(0,8);
    const html=`<div class="card estate-hero"><small>PERSONAL · ${esc(biz.name)}</small><h3>Contratar en ${esc(DINFO[biz.dist]?.n||biz.dist)}</h3><p>El personal cobra cada día y aumenta la capacidad de atención. Ausencias y retrasos afectan las ventas.</p></div>`
      +`<div class="card"><h4>Candidatos disponibles (${candidates.length})</h4>${candidates.length?candidates.map(n=>`<div class="estate-row">${esc(n.n)}</div>`).join(''):'No hay candidatos libres en este distrito hoy.'}</div>`;
    const ops=[];
    for(const n of candidates)for(const role of roles.slice(0,2))ops.push([`👤 ${n.n} · ${BIZ_EMP_ROLES[role]?.n||role} ($${BIZ_EMP_ROLES[role]?.wage||0}/día)`,()=>{toast(this.hireEmployee(bizId,role,n.n));this.openHiringDlg(bizId);return ''}]);
    ops.push(['← Volver al negocio',()=>{this.openManagerDlg('mis_negocios',bizId);return ''}]);
    show({n:'👥 Contratar personal',phone:1,o:()=>ops},'Selecciona a una persona del distrito.',html);
  },

  // La nómina conserva identidad y situación laboral aunque cambie de empresa.
  laborRecord(name){
    const e=this.ensure();
    if(!e.labor)e.labor={};
    if(!e.labor[name])e.labor[name]={name,status:'unemployed',businessId:'',unemployedSince:S.d,experience:0,savings:0};
    return e.labor[name];
  },

  allocateNpcWage(name,amount,actor){
    const rec=this.laborRecord(name);
    const paid=Math.max(0,amount||0);
    const debtBudget=Math.floor(paid*.3);
    const personalPayment=Math.min(rec.debt||0,debtBudget);
    rec.debt=Math.max(0,(rec.debt||0)-personalPayment);
    const medical=typeof LIFE!=='undefined'?LIFE.economicRecord(name):null;
    const medicalPayment=medical?Math.min(medical.medicalDebt||0,debtBudget-personalPayment):0;
    if(medical)medical.medicalDebt=Math.max(0,(medical.medicalDebt||0)-medicalPayment);
    const debtPayment=personalPayment+medicalPayment;
    const needs=this.ensure().npcNeeds[name];
    const urgent=needs&&(needs.alimentos>=70||needs.agua>=70||needs.bebidas>=70);
    const saved=urgent?Math.floor(paid*.08):Math.floor(paid*.2);
    rec.savings=Math.max(0,(rec.savings||0)+saved);
    rec.lastWage={day:S.d,paid,debtPayment,saved,spendable:paid-debtPayment-saved};
    if(actor?.L)actor.L.m=Math.max(0,(actor.L.m||0)+rec.lastWage.spendable);
    return rec.lastWage;
  },

  syncNpcWork(name,biz){
    const npc=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).find(n=>n.n===name);
    if(!npc?.settlement)return;
    npc.settlement.work=biz?{buildingId:biz.bId||'',name:biz.name,businessId:biz.id,organizationId:'',role:'empleado'}:null;
    npc.settlement.workStatus=biz?'asignado':'sin empleo';
    npc.workplaceId=biz?.bId||'';npc.businessId=biz?.id||'';
  },

  syncLabor(){
    const e=this.ensure();
    Object.values(e.businesses).forEach(b=>b.employees.forEach(em=>{
      const rec=this.laborRecord(em.name);
      if(b.status==='open'){
        if(rec.status!=='employed'||rec.businessId!==b.id)this.syncNpcWork(em.name,b);
        rec.status='employed';rec.businessId=b.id;rec.experience=Math.max(rec.experience,em.exp||0);
      }else if(rec.businessId===b.id){
        rec.status='unemployed';rec.businessId='';rec.unemployedSince=S.d;
        this.syncNpcWork(em.name,null);
      }
    }));
  },

  placeUnemployed(){
    const e=this.ensure();
    Object.values(e.labor||{}).filter(r=>r.status==='unemployed'&&S.d>r.unemployedSince).forEach(rec=>{
      const openings=Object.values(e.businesses).filter(b=>!b.ambientOnly&&b.owner!=='Jugador'&&b.status==='open'&&b.employees.length<2&&b.cash>80&&
        !b.employees.some(em=>em.name===rec.name)&&
        !(S.crim?.npcRecords?.[rec.name]?.offenses?.length&&['farmacia','centro_tech','oficina_adm'].includes(b.type)));
      const worker=this.allRealNpcs().find(n=>n.n===rec.name);
      const homeDistrict=worker?.settlement?.home?.district||
        (worker&&typeof distAt==='function'?distAt(worker.x||0,worker.z||0):'');
      openings.sort((a,b)=>{
        const score=biz=>{
          const role=BIZ_CATALOG[biz.type]?.rolesNeeded?.[0];
          const wage=BIZ_EMP_ROLES[role]?.wage||0;
          return wage-(biz.dist===homeDistrict?0:Math.round(wage*.18))+
            (rec.qualified&&['tecnico','administrador','encargado'].includes(role)?4:0);
        };
        return score(b)-score(a);
      });
      const opening=openings[0];
      if(!opening)return;
      const role=(BIZ_CATALOG[opening.type]?.rolesNeeded||[])[0];
      if(!role)return;
      const wage=BIZ_EMP_ROLES[role].wage;
      opening.employees.push({name:rec.name,role,wage,exp:rec.experience,productivity:1+rec.experience/300,morale:70,absentToday:0});
      rec.status='employed';rec.businessId=opening.id;
      this.syncNpcWork(rec.name,opening);
      e.history.unshift(`Día ${S.d}: ${rec.name} consiguió trabajo en ${opening.name}.`);
    });
  },

  tradeBetweenBusinesses(){
    const e=this.ensure(),open=Object.values(e.businesses).filter(b=>!b.ambientOnly&&b.status==='open');
    open.filter(b=>b.owner!=='Jugador'&&b.invStored+b.invDisplayed<8&&b.cash>=25).forEach(buyer=>{
      const seller=open.find(b=>b!==buyer&&b.type===buyer.type&&b.invStored>=16&&b.owner!=='Jugador');
      if(!seller)return;
      const qty=Math.min(6,seller.invStored),unit=Math.max(2,Math.round((BIZ_CATALOG[seller.type]?.basePrice||8)*.45));
      const cost=qty*unit;
      if(buyer.cash<cost)return;
      seller.invStored-=qty;buyer.invStored=Math.min(buyer.storageCap,buyer.invStored+qty);
      buyer.cash-=cost;seller.cash+=cost;
      e.history.unshift(`Día ${S.d}: ${buyer.name} compró ${qty} unidades a ${seller.name} por $${cost}.`);
    });
  },

  npcMobility(){
    const e=this.ensure();
    if(e.lastNpcFoundD&&S.d-e.lastNpcFoundD<20)return;
    const candidate=Object.values(e.labor||{}).find(r=>r.status==='employed'&&r.experience>=45&&r.savings>=500&&
      !Object.values(e.businesses).some(b=>b.owner===r.name));
    if(!candidate)return;
    const previous=e.businesses[candidate.businessId];
    const type=previous?.type||'colmado',cat=BIZ_CATALOG[type];
    if(!cat||candidate.savings<cat.startupCost+100)return;
    candidate.savings-=cat.startupCost;
    if(previous)previous.employees=previous.employees.filter(em=>em.name!==candidate.name);
    const id=`nb_${S.d}_${Object.keys(e.businesses).length}`;
    const newBiz=this.createBusinessRecord(id,type,`${cat.n} de ${candidate.name}`,candidate.name,previous?.dist||'barrio',true);
    newBiz.cash=Math.max(100,candidate.savings);
    e.businesses[id]=newBiz;
    candidate.status='owner';candidate.businessId=id;
    this.syncNpcWork(candidate.name,newBiz);
    const founder=this.allRealNpcs().find(n=>n.n===candidate.name);
    if(founder?.settlement?.work)founder.settlement.work.role='propietario';
    e.lastNpcFoundD=S.d;
    e.history.unshift(`Día ${S.d}: ${candidate.name} dejó su empleo y abrió ${newBiz.name}.`);
  },

  npcEducationTick(){
    const e=this.ensure();
    this.allRealNpcs().filter(n=>n.L&&(/Estudiante/i.test(n.n)||n.education?.enrolled)).forEach(npc=>{
      const study=e.npcStudies[npc.n]||(e.npcStudies[npc.n]={progress:0,graduated:0});
      if(study.graduated||npc.L.ill||npc.L.hp<35)return;
      study.progress++;
      if(study.progress<30)return;
      study.graduated=S.d;
      const rec=this.laborRecord(npc.n);
      rec.experience=Math.max(45,rec.experience||0);
      rec.qualified=1;
      if(rec.status==='employed'){
        const employer=e.businesses[rec.businessId];
        if(employer)employer.employees=employer.employees.filter(em=>em.name!==npc.n);
        rec.status='unemployed';rec.businessId='';rec.unemployedSince=S.d;
        this.syncNpcWork(npc.n,null);
      }
      e.history.unshift(`Día ${S.d}: ${npc.n} terminó sus estudios y empezó a buscar un empleo mejor remunerado.`);
      if(typeof LIFE!=='undefined')LIFE.addMemory('graduacion',[npc.n],`${npc.n} terminó sus estudios y busca trabajo.`,3,40,[npc.n]);
    });
  },

  npcReopenClosedBusiness(){
    const e=this.ensure();
    if((S.d||1)-(e.lastNpcFoundD||0)<20)return false;
    const open=Object.values(e.businesses).filter(b=>!b.ambientOnly&&b.status==='open');
    if(open.length>=3)return false;
    const closed=Object.values(e.businesses).filter(b=>b.status==='closed'&&b.owner!=='Jugador'&&BIZ_CATALOG[b.type]);
    if(!closed.length)return false;
    const investor=this.allRealNpcs().find(n=>n.L&&n.L.m>=400&&!e.deceased?.[n.n]&&
      !Object.values(e.businesses).some(b=>b.owner===n.n&&b.status==='open'));
    if(!investor)return false;
    const district=distAt(investor.x||0,investor.z||0);
    const biz=closed.find(b=>b.dist===district)||closed[0];
    const oldOwner=biz.owner;
    const investment=250;
    investor.L.m-=investment;
    biz.owner=investor.n;
    biz.cash=investment;
    biz.status='open';
    biz.closedD=0;
    biz.consecutiveLossDays=0;
    biz.employees=[];
    biz.priceMult=Math.max(.85,Math.min(1.1,biz.priceMult||1));
    e.lastNpcFoundD=S.d;
    this.syncBuildingOwner(biz);
    e.history.unshift(`Día ${S.d}: ${investor.n} invirtió $${investment} y reabrió ${biz.name}, cerrado por ${oldOwner}.`);
    if(typeof LIFE!=='undefined')LIFE.publishArticle('empresas',`${biz.name} reabre en ${DINFO[biz.dist]?.n||biz.dist}`,
      `${investor.n} recuperó el local con capital propio.`, `reopen_${biz.id}_${S.d}`);
    return true;
  },

  updatePlayerCareer(){
    const e=this.ensure();
    if(!e.playerCareer)e.playerCareer={offer:null,lastOfferD:0};
    const career=e.playerCareer;
    if(!S.job||S.st?.jobEmployer==='wb_taller_sur'||S.shifts<8||S.d-career.lastOfferD<14)return;
    const skill=(S.huella?.trades?.mec||0)+(S.edu?.certs?.mec||0)*10;
    if(skill<12)return;
    const competitor=Object.values(e.businesses).find(b=>b.id!=='wb_taller'&&b.type==='taller_mec'&&b.status==='open');
    if(!competitor)return;
    career.offer={bizId:competitor.id,wage:58+Math.floor(skill/10),expiresD:S.d+7};
    career.lastOfferD=S.d;
    const chino=e.businesses.wb_taller;
    if(chino?.status==='open'&&chino.cash>=150&&S.st?.jobEmployer!=='wb_taller_sur'){
      S.st.chinoRaise=Math.max(S.st.chinoRaise||0,8+Math.floor(skill/20));
      chino.cash-=30;
      msg('Chino, mecánico',`Supe que ${competitor.owner} te quiere contratar. Te subo $${S.st.chinoRaise} por turno si te quedas.`);
    }
    msg(competitor.owner,`Tu trabajo mecánico llamó la atención. Oferta de $${career.offer.wage} por turno en ${competitor.name}; vence el día ${career.offer.expiresD}.`);
  },

  acceptPlayerOffer(){
    const offer=this.ensure().playerCareer?.offer;
    if(!offer||S.d>offer.expiresD)return'La oferta laboral expiró.';
    const biz=this.ensure().businesses[offer.bizId];
    if(!biz||biz.status!=='open')return'El taller ya no está contratando.';
    S.st.jobEmployer=biz.id;
    save();
    return`Aceptaste trabajar para ${biz.owner} por $${offer.wage} por turno.`;
  },

  // ---------- Necesidades y Consumo Autónomo de NPC Reales ----------
  allRealNpcs(){
    const list=[];
    if(typeof NP!=='undefined')NP.forEach(n=>{if(n&&n.n&&n.t!=='dog'&&!S.bizEco?.deceased?.[n.n])list.push(n)});
    if(typeof AM!=='undefined')AM.forEach(a=>{if(a&&a.n&&a.t!=='dog'&&!S.bizEco?.deceased?.[a.n])list.push(a)});
    return list;
  },

  ensureNpcNeeds(npc){
    const e=this.ensure();
    if(!e.npcNeeds[npc.n]){
      const isTech=/Estudiante|Prof\.|Elena|Valeria|Sofía|Rubén|DJ|Lil Jey/i.test(npc.n);
      const isBuild=/Chino|Ernesto|Ramón|Cheo|Kiko|Papo|Mateo|Valdés/i.test(npc.n);
      e.npcNeeds[npc.n]={
        alimentos:55,bebidas:45,comida_prep:30,higiene:25,
        agua:45,waterShortageDays:0,
        materiales:isBuild?55:12,herramientas:isBuild?40:10,
        reparacion_tech:isTech?45:18,tecnologia:isTech?30:10,
        auto_serv:/Chino|Papo|Mikey|Vargas/i.test(npc.n)?45:15,
        farmacia:15,ropa:15,hogar:15,
        budget:(npc.L&&npc.L.m)||85,
        dist:distAt(npc.x||0,npc.z||0)
      };
    }
    const nd=e.npcNeeds[npc.n];
    // Sincronizar con hambre y dinero reales del NPC
    if(npc.L){
      if(npc.L.h<50)nd.comida_prep=Math.min(100,nd.comida_prep+22);
      if(npc.L.h<65)nd.alimentos=Math.min(100,nd.alimentos+18);
      nd.budget=Math.max(0,Math.round(npc.L.m||0));
    }
    return nd;
  },

  // Evalúa entre todos los establecimientos competidores cuál elegir para una necesidad real
  chooseBusinessForNeed(npcName,needKey,npcDist,budget){
    const e=this.ensure();
    const candidates=Object.values(e.businesses).filter(bz=>{
      if(bz.ambientOnly||bz.status!=='open')return false;
      const cat=BIZ_CATALOG[bz.type];
      if(!cat)return false;
      if(needKey==='agua'||needKey==='bebidas')return cat.needsServed.includes('bebidas')&&(bz.waterStock||0)>0;
      return cat.needsServed.includes(needKey);
    });
    if(!candidates.length)return null;

    let best=null,bestScore=-999;
    candidates.forEach(bz=>{
      const cat=BIZ_CATALOG[bz.type];
      const price=Math.max(1,Math.round(cat.basePrice*bz.priceMult*PM));
      if(price>budget){bz.stats.lostPrice++;return} // No puede pagar con dinero real
      const op=this.canOperate(bz);
      if(!op.ok){bz.stats.lostNoEquip++;return} // No tiene equipamiento obligatorio!

      const sameDist=bz.dist===npcDist?25:(bz.expansions.includes('estacionamiento')?12:0);
      const priceScore=Math.max(-40,Math.min(40,Math.round((1.15-bz.priceMult)*120)));
      const repScore=Math.round((bz.rep-50)*.6);
      const qualScore=Math.round((cat.quality-50)*.4)+(bz.equipment.aire_ac?6:0);
      const trustBonus=(typeof LIFE!=='undefined'&&bz.owner!=='Jugador')?Math.round(LIFE.relSide(npcName,bz.owner).aff*.2):0;
      const memoryBonus=e.npcNeeds[npcName]?.preferredBiz?.[needKey]===bz.id?8:0;
      const promoBonus=(bz.promoUntil||0)>=S.d?(bz.dist===npcDist?10:4):0;
      const score=sameDist+priceScore+repScore+qualScore+trustBonus+memoryBonus+promoBonus;
      if(score>bestScore){bestScore=score;best={bz,price,score}}
    });
    return best;
  },

  // Procesa una compra real de un NPC en un negocio elegido
  executeNpcPurchase(npcName,needKey,chosen){
    const {bz,price}=chosen;
    if((needKey==='agua'||needKey==='bebidas')&&!(bz.waterStock>0))return{ok:false,reason:'sin_agua'};
    this.restockDisplay(bz);
    // Capacidad de atención según empleados presentes (si un empleado se ausenta, baja la capacidad!)
    const activeEmps=bz.employees.filter(em=>!em.absentToday);
    const baseStaffCap=activeEmps.reduce((s,em)=>s+(BIZ_EMP_ROLES[em.role]?.cap||10)*em.productivity,0)+(bz.owner==='Jugador'&&!bz.employees.length?8:6);
    const staffCap=Math.ceil(baseStaffCap*(bz.expansions.includes('nueva_caja')?1.5:1)*(needKey==='comida_prep'&&bz.expansions.includes('cocina_grande')?1.5:1));
    const hasAbsent=bz.employees.some(em=>em.absentToday);
    if(bz._servedToday>=staffCap){
      bz.stats.lostStaff++;
      if(hasAbsent)bz.rep=Math.max(10,bz.rep-1);
      if(!bz.queue.some(entry=>entry.name===npcName))bz.queue.push({name:npcName,need:needKey,sinceD:S.d});
      return{ok:false,reason:'saturado_personal',waiting:Math.min(2,bz.queue.length)};
    }
    if(bz.invDisplayed<=0){
      bz.stats.lostStock++;
      bz.rep=Math.max(10,bz.rep-2);
      return{ok:false,reason:'sin_stock'};
    }

    // Venta concretada en caja registradora
    bz.invDisplayed--;
    bz.queue=bz.queue.filter(entry=>entry.name!==npcName);
    if(needKey==='agua'||needKey==='bebidas')bz.waterStock--;
    bz._servedToday=(bz._servedToday||0)+1;
    bz.stats.totalSales+=price;
    bz.stats.totalUnits++;
    bz.stats.customersServed++;
    bz.recentCustomers=bz.recentCustomers||[];
    bz.recentCustomers.unshift({name:npcName,need:needKey,day:S.d,price});
    bz.recentCustomers.length=Math.min(6,bz.recentCustomers.length);
    const useCard=!!bz.equipment.terminal_pago&&Math.random()<.35;
    bz.register.sales+=price;
    if(useCard)bz.register.cardIn+=price;else bz.register.cashIn+=price;
    bz.cash+=price;
    return{ok:true,price,bizId:bz.id};
  },

  // ---------- Ciclo Diario Autónomo de Toda la Economía Comercial ----------
  dailyTick(){
    const e=this.ensure();
    if(e.lastDailyD===S.d)return;
    e.lastDailyD=S.d;

    this.syncLabor();
    this.placeUnemployed();
    this.tradeBetweenBusinesses();
    this.updatePlayerCareer();

    const allBiz=Object.values(e.businesses).filter(b=>!b.ambientOnly);
    Object.values(e.businesses).filter(b=>b.ambientOnly).forEach(b=>{
      b.cash=Math.min(150,(b.cash||0)+30);
      b.safeCash=Math.min(65,(b.safeCash||0)+10);
      b.invDisplayed=Math.min(8,(b.invDisplayed||0)+2);
      b.invStored=Math.min(12,(b.invStored||0)+3);
    });
    const npcs=this.allRealNpcs();

    // 1. Entregas de proveedores, asistencia de empleados y preparación diaria
    allBiz.forEach(bz=>{
      bz._servedToday=0;
      bz._dayRev=0;
      bz._dayExp=0;
      bz.queue=bz.queue.filter(entry=>S.d-entry.sinceD<=2);
      if(bz.status!=='open')return;
      if(bz.owner!=='Jugador'&&typeof INFRA!=='undefined'&&INFRA._inited){
        const sup=e.suppliers[BIZ_CATALOG[bz.type].supplier];
        if(sup){
          const conditions=this.supplyConditions(bz);
          const pressure=.8*(conditions.unitCost/sup.unitCost)+.2*(conditions.transportFee/sup.transportFee);
          const competitors=allBiz.filter(other=>other!==bz&&other.status==='open'&&other.type===bz.type&&other.dist===bz.dist);
          const rival=competitors.find(other=>other.priceMult<bz.priceMult*.9&&
            (other.register?.ledger?.[0]?.served||0)>(bz.register?.ledger?.[0]?.served||0));
          if(rival)bz.basePriceMult=Math.max(.65,(bz.basePriceMult||1)-.05);
          const target=Math.max(.65,Math.min(2,bz.basePriceMult*pressure));
          bz.priceMult=+(bz.priceMult*.7+target*.3).toFixed(2);
        }
      }

      // Entregar pedidos pendientes
      const still=[];
      bz.pendingOrders.forEach(ord=>{
        if(S.d>=ord.dueD){
          bz.invStored=Math.min(bz.storageCap,bz.invStored+ord.qty);
          if(BIZ_CATALOG[bz.type].needsServed.includes('bebidas'))bz.waterStock=Math.min(24,(bz.waterStock||0)+Math.ceil(ord.qty*.5));
        }else still.push(ord);
      });
      bz.pendingOrders=still;
      this.restockDisplay(bz);

      // Auto-abastecimiento para negocios propiedad de NPCs
      if(bz.owner!=='Jugador'&&bz.invStored+bz.invDisplayed<12&&!bz.pendingOrders.length){
        this.orderSupplies(bz.id,18);
      }

      // Asistencia de empleados (pueden ausentarse y afectar el servicio)
      bz.employees.forEach(em=>{
        const actor=npcs.find(n=>n.n===em.name);
        const ill=!!(actor?.L&&(actor.L.ill||actor.L.hp<40));
        em.absentToday=ill||Math.random()<(em.morale<55?.28:.06)?1:0;
        if(ill){actor.L.careIntent='clinic';actor.L.lastDecision='buscar_atencion_medica'}
        const homeDist=actor?.settlement?.home?.district;
        const trafficBlocked=!!S.vehWorld?.accidents?.some(a=>a.active);
        em.lateToday=!em.absentToday&&trafficBlocked&&homeDist&&homeDist!==bz.dist?1:0;
        if(!em.absentToday){
          const paid=em.lateToday?Math.max(0,em.wage-5):em.wage;
          bz._dayExp+=paid;
          em.exp=Math.min(100,em.exp+0.5);
          const rec=this.laborRecord(em.name);
          this.allocateNpcWage(em.name,paid,actor);
          rec.experience=em.exp;
          if(em.lateToday){
            em.morale=Math.max(0,em.morale-5);
            e.history.unshift(`Día ${S.d}: ${em.name} llegó tarde a ${bz.name} por un embotellamiento y perdió $5 de salario.`);
          }
        }
      });
      const ownerActor=npcs.find(n=>n.n===bz.owner);
      const ownerIll=!!(ownerActor?.L&&(ownerActor.L.ill||ownerActor.L.hp<40));
      bz.tempClosedUntil=ownerIll&&!bz.employees.some(em=>!em.absentToday)?S.d:0;
      if(ownerIll){ownerActor.L.careIntent='clinic';ownerActor.L.lastDecision='buscar_atencion_medica'}
    });

    // 2. Consumo autónomo impulsado por la población REAL de NPCs (cero clientes artificiales)
    const needKeys=['alimentos','bebidas','comida_prep','higiene','materiales','herramientas','reparacion_tech','auto_serv','farmacia','ropa'];
    const waitingSince=new Map();
    allBiz.forEach(b=>b.queue.forEach(q=>waitingSince.set(q.name,Math.min(waitingSince.get(q.name)??Infinity,q.sinceD))));
    npcs.sort((a,b)=>(waitingSince.get(a.n)??Infinity)-(waitingSince.get(b.n)??Infinity)).forEach(npc=>{
      const nd=this.ensureNpcNeeds(npc);
      if(npc.L&&Number.isFinite(npc.L.m))nd.budget=Math.max(0,npc.L.m);
      // Incremento orgánico de necesidades diarias
      nd.alimentos=Math.min(100,nd.alimentos+26);
      nd.bebidas=Math.min(100,nd.bebidas+22);
      nd.agua=Math.min(100,(nd.agua||30)+(npc.L?.thirst<50?35:18));
      nd.comida_prep=Math.min(100,nd.comida_prep+16);
      nd.higiene=Math.min(100,nd.higiene+9);
      nd.materiales=Math.min(100,nd.materiales+10);
      nd.reparacion_tech=Math.min(100,nd.reparacion_tech+8);
      nd.auto_serv=Math.min(100,nd.auto_serv+7);
      nd.farmacia=Math.min(100,nd.farmacia+6);
      nd.ropa=Math.min(100,nd.ropa+5);

      // Elegir hasta 2 necesidades urgentes (>=55) por NPC al día
      const urgency=k=>{
        const bodily=k==='alimentos'||k==='comida_prep'?Math.max(0,100-(npc.L?.h??100)):
          k==='agua'||k==='bebidas'?Math.max(0,100-(npc.L?.thirst??100)):0;
        return Math.max(nd[k]||0,bodily);
      };
      const urgent=[...needKeys,'agua'].filter(k=>urgency(k)>=55)
        .sort((a,b)=>urgency(b)-urgency(a)).slice(0,2);
      urgent.forEach(nk=>{
        const essential=['alimentos','comida_prep','agua','bebidas'].includes(nk);
        const critical=essential&&(npc.L?.h<25||npc.L?.thirst<25);
        const housingDue=npc.settlement?.home?10+
          Math.min(5,typeof LIFE!=='undefined'?(LIFE.economicRecord(npc.n).householdArrears||0):0):0;
        const spendable=critical?nd.budget:Math.max(0,nd.budget-housingDue);
        const chosen=this.chooseBusinessForNeed(npc.n,nk,nd.dist,spendable);
        if(!chosen){if(nk==='agua')nd.waterShortageDays=(nd.waterShortageDays||0)+1;return}
        let res=this.executeNpcPurchase(npc.n,nk,chosen);
        if(!res.ok){
          // El comprador prueba otro local cuando no hay stock o atención.
          const previous=chosen.bz.status;
          chosen.bz.status='unavailable_today';
          const alternative=this.chooseBusinessForNeed(npc.n,nk,nd.dist,spendable);
          chosen.bz.status=previous;
          if(alternative){chosen.bz=alternative.bz;res=this.executeNpcPurchase(npc.n,nk,alternative)}
        }
        if(!res.ok&&nk==='agua')nd.waterShortageDays=(nd.waterShortageDays||0)+1;
        if(res.ok){
          allBiz.forEach(b=>{b.queue=b.queue.filter(entry=>entry.name!==npc.n)});
          if(chosen.bz.dist!==nd.dist){
            nd.lastTravel={day:S.d,from:nd.dist,to:chosen.bz.dist,purpose:nk};
            if(typeof WORLD_EXP!=='undefined')WORLD_EXP.moveNpcToRegion(npc.n,chosen.bz.dist);
          }
          nd[nk]=Math.max(0,nd[nk]-55);
          nd.budget=Math.max(0,nd.budget-res.price);
          if(npc.L&&Number.isFinite(npc.L.m))npc.L.m=Math.max(0,npc.L.m-res.price);
          if(nk==='agua'){
            nd.waterShortageDays=0;
            if(npc.L)npc.L.thirst=Math.min(100,(npc.L.thirst||0)+35);
          }
          if(npc.L&&(nk==='bebidas'))npc.L.thirst=Math.min(100,(npc.L.thirst||0)+30);
          if(npc.L&&(nk==='alimentos'||nk==='comida_prep'))npc.L.h=Math.min(100,(npc.L.h||0)+(nk==='comida_prep'?45:30));
          if(npc.L&&S.npcMind?.agents?.[npc.n])S.npcMind.agents[npc.n].money=npc.L.m;
          nd.preferredBiz=nd.preferredBiz||{};
          nd.preferredBiz[nk]=chosen.bz.id;
          chosen.bz._dayRev+=res.price;
        }
      });
    });

    // 3. Cierre diario de caja, gastos operativos, caducidad, pérdidas y cierre por quiebra
    allBiz.forEach(bz=>{
      if(bz.status!=='open')return;
      const cat=BIZ_CATALOG[bz.type];
      const maint=Object.keys(bz.equipment).reduce((s,id)=>s+((BIZ_EQUIPMENT[id]?.maintDay)||1),0);
      const elecCost=Math.round((bz.powerUsed/1000)*3);
      const rent=cat.rentDay;
      const opExp=bz._dayExp+maint+elecCost+rent;
      bz.cash-=opExp;
      bz.register.expenses+=opExp;

      // Caducidad leve en alimentación si no tiene refrigeración/cuarto frío
      if(cat.cat==='A'&&!bz.equipment.cuarto_frio&&!bz.equipment.nevera_exh&&bz.invDisplayed>2){
        const expQty=Math.min(2,Math.floor(bz.invDisplayed*.15));
        bz.invDisplayed-=expQty;bz.invExpired+=expQty;
      }

      // La cadena de frío pierde mercancía durante apagones prolongados.
      if(cat.cat==='A'&&(bz.equipment.cuarto_frio||bz.equipment.nevera_exh||bz.equipment.congelador)){
        const powered=typeof hasPower==='function'?hasPower(bz.bId||bz.id,bz.dist):!BLK;
        bz.outageDays=powered?0:(bz.outageDays||0)+1;
        if(bz.outageDays>=2){
          const lost=Math.min(bz.invStored+bz.invDisplayed,Math.max(1,Math.ceil((bz.invStored+bz.invDisplayed)*.2)));
          const fromStore=Math.min(lost,bz.invStored);
          bz.invStored-=fromStore;bz.invDisplayed-=lost-fromStore;
          bz.invExpired+=lost;bz.stats.lostStock+=lost;
          e.history.unshift(`Día ${S.d}: ${bz.name} perdió ${lost} unidades refrigeradas por el apagón.`);
        }
      }

      const net=bz._dayRev-opExp;
      const owner=npcs.find(n=>n.n===bz.owner&&n.L);
      const draw=owner&&net>0?Math.min(Math.floor(net*.35),Math.max(0,Math.floor(bz.cash-150))):0;
      if(draw>0){bz.cash-=draw;owner.L.m=Math.max(0,(owner.L.m||0)+draw)}
      bz.register.ledger.unshift({d:S.d,rev:bz._dayRev,exp:opExp,net,draw,served:bz._servedToday});
      bz.register.ledger=bz.register.ledger.slice(0,14);

      if(net<0)bz.consecutiveLossDays++;
      else bz.consecutiveLossDays=0;

      // Cierre por pérdidas sostenidas y falta de capital
      if(bz.consecutiveLossDays>=4&&bz.cash<-50){
        bz.status='closed';
        bz.closedD=S.d;
        bz.employees.forEach(em=>{
          const rec=this.laborRecord(em.name);
          rec.status='unemployed';rec.businessId='';rec.unemployedSince=S.d;rec.experience=Math.max(rec.experience,em.exp||0);
          this.syncNpcWork(em.name,null);
        });
        e.history.unshift(`Día ${S.d}: ${bz.name} cerró sus puertas por pérdidas acumuladas.`);
        if(typeof LIFE!=='undefined'){
          LIFE.publishArticle('empresas',`Cierre comercial: ${bz.name} baja sus puertas en ${DINFO[bz.dist]?.n||bz.dist}`,`Tras varios días de pérdidas y baja rentabilidad, el local quedó inactivo.`,`close_${bz.id}_${S.d}`);
          LIFE.startRumor(bz.owner==='Jugador'?'Vecina Carmen':bz.owner,bz.name,`${bz.name} tuvo que cerrar porque no lograba cubrir sus gastos`, -1, 'comercio', ['Vecina Carmen']);
        }
      }
    });

    this.npcMobility();
    this.npcReopenClosedBusiness();
    this.npcEducationTick();

    save();
  },

  // ---------- Creación de Negocio del Jugador (Multi-sucursal / Cadena) ----------
  findPlayerSite(dist,id){
    if(typeof B!=='undefined'&&Array.isArray(B)&&dist==='barrio'&&!S.biz?.type&&
       !Object.values(this.ensure().businesses).some(b=>b.bId==='mybiz'&&b.owner==='Jugador')){
      const existing=B.find(b=>b.int?.id==='mybiz');
      if(existing)return{existing,buildingId:'mybiz',x:existing.x,z:existing.z};
    }
    if(typeof WSD==='undefined'||!WSD.validatePlacement)return null;
    WSD.ensure();
    if(!WSD.DISTRICTS[dist])return null;
    const px=typeof pl!=='undefined'?pl.x:WSD.DISTRICTS[dist].ref.x;
    const pz=typeof pl!=='undefined'?pl.z:WSD.DISTRICTS[dist].ref.z;
    const parcels=Object.values(WSD.parcels).filter(p=>p.district===dist&&!p.restricted&&['disponible','libre'].includes(p.status))
      .sort((a,b)=>Math.hypot(a.x-px,a.z-pz)-Math.hypot(b.x-px,b.z-pz));
    for(const parcel of parcels)for(const dx of [0,-1,1])for(const dz of [-1,1,0]){
      const x=parcel.x+dx,z=parcel.z+dz;
      if(WSD.validatePlacement({id:`biz_${id}`,district:dist,category:'comercial',x,z,w:6,d:4,h:3.8,
        int:{id:`biz_${id}`,fl:'tile',dw:1.8,st:[]}}).ok)
        return{buildingId:`biz_${id}`,x,z};
    }
    return null;
  },

  attachPlayerCounter(biz){
    if(typeof B==='undefined'||!biz.bId)return null;
    const building=B.find(b=>b.int?.id===biz.bId);
    if(!building)return null;
    building.owner='Jugador';building.int.ownerNpc='';
    building.businessId=biz.id;
    building.n=biz.name;
    if(!Number.isFinite(biz.baseBuildingH))biz.baseBuildingH=building.h;
    building.h=biz.baseBuildingH+(biz.expansions.includes('segundo_nivel')?2.3:0);
    if(typeof WSD!=='undefined'&&WSD.entities?.[building.wsdId])WSD.entities[building.wsdId].h=building.h;
    if(S.spatial?.customBuildings?.[building.wsdId])S.spatial.customBuildings[building.wsdId].h=building.h;
    building.o=()=>[[`🏪 Gestionar ${biz.name}`,()=>{this.openLocalDlg(biz.id);return ''}]];
    let counter=building.int.st.find(s=>s.businessId===biz.id);
    if(!counter&&biz.bId==='mybiz')counter=building.int.st.find(s=>s.k==='counter');
    if(!counter&&building.int.st.some(s=>s.seller))return building;
    if(!counter){
      counter={k:'counter',n:`Caja · ${biz.name}`,x:building.x,z:building.z-.6,w:Math.min(2.8,building.w-1),d:.8,h:1,c:'#256d86',sol:1};
      counter.b=building;building.int.st.push(counter);
      if(typeof ST!=='undefined')ST.push(counter);
      if(typeof CO!=='undefined'){
        const rect=[counter.x-counter.w/2,counter.z-counter.d/2,counter.x+counter.w/2,counter.z+counter.d/2];
        rect.modelOwner=counter;counter._collisionRect=rect;CO.push(rect);
      }
      if(typeof MOBJ!=='undefined')MOBJ.push(counter);
    }
    counter.businessId=biz.id;
    counter._storeView=1;
    counter.n=`Mostrador y Caja · ${biz.name}`;
    counter.i='Atiende clientes desde el mostrador. La caja, el inventario y la bóveda se gestionan desde sus áreas internas.';
    counter.o=()=>{
      const owner=biz.owner==='Jugador';
      const actions=owner
        ?[
            [`🏪 Abrir gestión de ${biz.name}`,()=>{this.openLocalDlg(biz.id);return ''}],
            [`💵 Caja registradora · $${biz.cash||0}`,()=>`Caja registradora: $${biz.cash||0} disponibles. El inventario de oficina está fuera del área de atención.`]
          ]
        :[
            [`💵 Consultar caja registradora`,()=>`Caja registradora de ${biz.name}: operación disponible desde el mostrador.`],
            ['🕶️ Vaciar caja registradora',()=>typeof CRIM!=='undefined'?CRIM.playerBusinessTheft(biz.id,'mostrador','sigilo').msg:'Acción no disponible ahora.']
          ];
      return actions;
    };
    building.int.st=building.int.st.filter(s=>s.businessFixture!==biz.id||s.businessSystem);
    const extra=Object.keys(biz.equipment).filter(id=>!['mostrador','caja_reg'].includes(id)).slice(0,4);
    extra.forEach((id,index)=>{
      const eq=BIZ_EQUIPMENT[id];if(!eq)return;
      const isCold=/nevera|congelador|frio/.test(id),isTech=/computadora|terminal|impresora|servidores/.test(id);
      building.int.st.push({businessFixture:biz.id,k:isCold?'fridge':isTech?'desk':'shelf',n:eq.n,
        x:building.x+(index%2?2.15:-2.15),z:building.z+(index<2?-.95:.65),
        w:.75,d:.6,h:isCold?1.5:1.1,c:isCold?'#a9d5e5':isTech?'#304e69':'#b18a54',sol:0});
    });
    return building;
  },

  // Equipamiento físico de todos los comercios registrados, conectado a su inventario real.
  syncBusinessFixtures(){
    if(typeof B==='undefined'||typeof CRIM==='undefined')return;
    const records=this.ensure().businesses;
    for(const building of B){
      if(!building.int?.id||Object.values(records).some(b=>b.bId===building.int.id))continue;
      const counter=building.int.st?.find(s=>s.seller&&s.o);
      if(!counter)continue;
      const id=`local_${building.int.id}`;
      const label=`${building.n||counter.n} ${building.int.id}`.toLowerCase();
      const type=/taller|mec[aá]nic|surtidor|gasolin/.test(label)?'taller_mec':
        /restaurante|comedor|caf[eé]|bar|panader|helader|pica pollo|parador/.test(label)?'restaurante':
        /farmacia|botica|cl[ií]nica/.test(label)?'farmacia':
        /tecnol|cero.?tech|electr[oó]nic/.test(label)?'centro_tech':'colmado';
      const biz=this.createBusinessRecord(id,type,building.n||counter.n,counter.seller,
        typeof distAt==='function'?distAt(building.x,building.z):'barrio',true);
      biz.bId=building.int.id;biz.ambientOnly=1;biz.cash=150;biz.safeCash=65;
      if(type==='restaurante')biz.equipment.cocina={id:'cocina',durability:100,installedD:S.d};
      if(/helader|bebida|farmacia|botica|caf[eé]|colmado|market/.test(label))biz.equipment.nevera_exh={id:'nevera_exh',durability:100,installedD:S.d};
      records[id]=biz;
    }
    for(const biz of Object.values(records)){
      const building=B.find(b=>b.int?.id===biz.bId);
      if(!building||!building.int?.st)continue;
      building.businessId=biz.id;
      const annexId=biz.bId==='rosa'?'rosa_back':biz.bId==='taller'?'taller_back':
        building.int.homeFloorId&&building.int.st.some(s=>s.k==='door'&&s.homeFloorId===building.int.homeFloorId)
          ?building.int.homeFloorId:'';
      const storageFloor=typeof FLOORS!=='undefined'&&annexId?FLOORS[annexId]:null;
      biz.storageFloorId=storageFloor?annexId:'';
      building.int.st=building.int.st.filter(s=>{
        if(s.businessFixture===biz.id&&['register','inventory','safe','storage'].includes(s.businessSystem)){
          return false;
        }
        return true;
      });
      const names=[
        ['display',biz.type==='taller_mec'?'shelf':/nevera|congelador/.test(Object.keys(biz.equipment).join(' '))?'fridge':'vitrine',
          biz.type==='taller_mec'?'Estante de repuestos':/nevera|congelador/.test(Object.keys(biz.equipment).join(' '))?'Nevera exhibidora':'Vitrina de mercancía',-1.15,0,.8,.6]
      ];
      if(storageFloor)names.push(
        ['inventory','desk','PC de inventario',.9,.75,.7,.55],
        ['safe','safe','Caja fuerte',0,-1.0,.75,.65],
        ['storage','shelf','Trastienda y almacén',1.15,-1.0,.8,.6]
      );
      if(storageFloor&&(biz.equipment.cocina||biz.equipment.freidora_ind))names.push(['kitchen','stove','Cocina comercial',-1.15,-1.0,.8,.6]);
      for(const [id,k,n,dx,dz,w,d] of names){
        const privateBusinessFixture=['storage','inventory','safe','kitchen'].includes(id);
        const room=privateBusinessFixture&&storageFloor?storageFloor:null;
        const groundStorage=room?building.int.st.find(s=>s.businessSystem===id&&s.businessFixture===biz.id):null;
        if(groundStorage){
          building.int.st.splice(building.int.st.indexOf(groundStorage),1);
          if(typeof ST!=='undefined'){const i=ST.indexOf(groundStorage);if(i>=0)ST.splice(i,1)}
        }
        const target=room?room.st:building.int.st;
        let obj=target.find(s=>s.businessSystem===id&&s.businessFixture===biz.id);
        const side=building.int.entrySide||'north';
        const ox=side==='south'?-dx:side==='east'?dz:side==='west'?-dz:dx;
        const oz=side==='south'?-dz:side==='east'?-dx:side==='west'?dx:dz;
        if(!obj){
          const zone=room?.zones?.find(z=>/almac|repuesto|bodega|stock/i.test(z.lb||''));
          obj={businessFixture:biz.id,businessSystem:id,k,n,
            x:room?(zone?zone.x+Math.min(zone.w-1,1.2):-room.w/2+1.2):building.x+Math.max(-building.w/2+.65,Math.min(building.w/2-.65,ox)),
            z:room?(zone?zone.z+Math.min(zone.d-1,1.2):-room.d/2+1.2):building.z+Math.max(-building.d/2+.65,Math.min(building.d/2-.65,oz)),
            w,d,h:id==='safe'?.8:1.05,
            c:id==='safe'?'#64748b':id==='inventory'?'#334155':id==='display'?'#93c5d5':'#8b6b4a',sol:0,b:building};
          target.push(obj);if(!room&&typeof ST!=='undefined')ST.push(obj);
        }
        obj.o=()=>{
          const owner=biz.owner==='Jugador';
          const inspect=()=>id==='inventory'?`Inventario: ${biz.invDisplayed} en exhibición y ${biz.invStored} guardadas. Caja: $${biz.cash}.`:
            id==='safe'?(owner?`Caja fuerte: $${biz.safeCash||0}.`:'La caja fuerte está cerrada. No puedes ver su contenido.'):`${n} de ${biz.name}.`;
          const actions=[['Examinar',inspect]];
          if(owner){actions.push(['Gestionar negocio',()=>{this.openLocalDlg(biz.id);return ''}]);return actions}
          if(id==='register')actions.push(['Asaltar directamente',()=>CRIM.playerBusinessTheft(biz.id,'mostrador','asalto').msg],['Vaciar caja',()=>CRIM.playerBusinessTheft(biz.id,'mostrador','sigilo').msg]);
          if(id==='safe')actions.push(['Abrir y robar caja fuerte',()=>CRIM.playerBusinessTheft(biz.id,'caja_fuerte','sigilo').msg]);
          if(id==='display')actions.push(['Hurtar mercancía exhibida',()=>CRIM.playerBusinessTheft(biz.id,'vitrina','sigilo').msg]);
          if(id==='storage')actions.push(['Robar en trastienda',()=>CRIM.playerBusinessTheft(biz.id,'trastienda','sigilo').msg]);
          return actions;
        };
      }
    }
  },

  syncPlayerLocations(){
    if(typeof B==='undefined')return;
    for(const biz of Object.values(this.ensure().businesses).filter(b=>b.owner==='Jugador')){
      if(biz.bId&&B.some(b=>b.int?.id===biz.bId)){this.attachPlayerCounter(biz);continue}
      if(biz.bId)continue;
      const site=this.findPlayerSite(biz.dist,biz.id);
      if(!site)continue;
      if(site.existing){biz.bId=site.buildingId;this.attachPlayerCounter(biz);continue}
      const built=WSD.requestBuild({id:site.buildingId,name:biz.name,info:`Local de ${biz.name}.`,district:biz.dist,
        category:'comercial',x:site.x,z:site.z,w:6,d:4,h:3.8,color:'#256d86',owner:'Jugador',
        int:{id:site.buildingId,fl:'tile',wc:'#dceef1',dw:1.8,st:[]}});
      if(built.ok){biz.bId=site.buildingId;this.attachPlayerCounter(biz)}
    }
  },

  openLocalDlg(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return;
    const building=typeof B!=='undefined'?B.find(b=>b.int?.id===biz.bId):null;
    const last=biz.register.ledger[0];
    const html=`<div class="card estate-hero"><small>LOCAL PROPIO · ${esc(DINFO[biz.dist]?.n||biz.dist)}</small><h3>${esc(biz.name)}</h3><p>${biz.status==='open'?'Atendiendo al barrio':'Local cerrado'} · ${building?`X ${Math.round(building.x)} · Z ${Math.round(building.z)}`:'Sin ubicación física'}</p><div class="estate-stats"><span>💵 Caja $${biz.cash}</span><span>📦 ${biz.invDisplayed} exhibidas · ${biz.invStored} guardadas</span></div></div>`
      +`<div class="card"><h4>Último cierre</h4>${last?`Ingresos $${last.rev} · Gastos $${last.exp} · Neto $${last.net} · ${last.served} clientes`:'Todavía no hay ventas registradas.'}</div>`;
    const ops=[['📦 Pasar mercancía al mostrador',()=>{const moved=this.restockDisplay(biz);toast(moved?`${moved} unidades colocadas para venta.`:'No hay mercancía guardada o espacio de exhibición.');this.openLocalDlg(bizId);return ''}],
      ['🚚 Encargar 15 unidades al proveedor',()=>{toast(this.orderSupplies(bizId,15));this.openLocalDlg(bizId);return ''}],
      ['⚙️ Equipos y mejoras del local',()=>{this.openManagerDlg('equip',bizId);return ''}],
      ['📊 Ver gestión completa',()=>{this.openManagerDlg('mis_negocios',bizId);return ''}]];
    if(biz.status!=='open')ops.unshift(['🔑 Recapitalizar y reabrir local',()=>{toast(this.reopenBusiness(bizId));this.openLocalDlg(bizId);return ''}]);
    show({n:`🏪 ${biz.name}`,o:()=>ops},'Gestiona tu establecimiento desde su mostrador.',html);
  },

  foundPlayerBusiness(type,customName,dist){
    const e=this.ensure(),cat=BIZ_CATALOG[type];
    if(!cat)return'Tipo de negocio no válido.';
    const myBiz=Object.values(e.businesses).filter(b=>b.owner==='Jugador'&&b.status==='open');
    if(myBiz.length>=1&&!myBiz.some(b=>b.expansions.includes('oficina_adm'))){
      return'Para abrir una segunda sucursal o cadena comercial, primero construye una Oficina Administrativa en tu negocio actual.';
    }
    if(S.m<cat.startupCost)return`Abrir ${cat.n} requiere $${cat.startupCost} de inversión inicial.`;
    const id=`pb_${type}_${S.d}_${Math.floor(Math.random()*999)}`;
    const district=dist||'barrio';
    const site=typeof B!=='undefined'?this.findPlayerSite(district,id):null;
    if(typeof B!=='undefined'&&!site)return`No hay un local o parcela comercial libre en ${DINFO[district]?.n||district}. Prueba otro distrito.`;
    const bz=this.createBusinessRecord(id,type,customName||`Mi ${cat.n}`,'Jugador',district,true);
    if(site&&!site.existing){
      const built=WSD.requestBuild({id:site.buildingId,name:bz.name,info:`Local de ${bz.name}.`,district,
        category:'comercial',x:site.x,z:site.z,w:6,d:4,h:3.8,color:'#256d86',owner:'Jugador',
        int:{id:site.buildingId,fl:'tile',wc:'#dceef1',dw:1.8,st:[]}});
      if(!built.ok)return`No se pudo ocupar la parcela: ${built.reason}`;
    }
    S.m-=cat.startupCost;
    if(site)bz.bId=site.buildingId;
    e.businesses[id]=bz;
    if(site){this.attachPlayerCounter(bz);this.syncBusinessFixtures()}
    H('m',8);H('g',4);
    if(typeof LIFE!=='undefined'){
      LIFE.addRep('comercio',6);
      LIFE.publishArticle('empresas',`Nuevo establecimiento: ${bz.name} abre en ${DINFO[bz.dist]?.n||bz.dist}`,`El emprendimiento local amplía la oferta de ${BIZ_CATS[cat.cat]}.`,`open_${id}`);
    }
    save();
    return`🎉 ¡Fundaste ${bz.name} (${cat.n}) en ${DINFO[bz.dist]?.n||bz.dist}! ${site?`Local en X ${Math.round(site.x)}, Z ${Math.round(site.z)}. `:''}Ya cuenta con equipamiento base y stock inicial para recibir clientes reales.`;
  },

  marketShare(dist){
    const list=Object.values(this.ensure().businesses).filter(b=>b.status==='open'&&b.dist===dist);
    const total=list.reduce((sum,b)=>sum+b.stats.customersServed,0);
    const mine=list.filter(b=>b.owner==='Jugador').reduce((sum,b)=>sum+b.stats.customersServed,0);
    return{mine,total,percent:total?Math.round(mine/total*100):0};
  },

  syncBuildingOwner(biz){
    if(typeof B==='undefined'||!Array.isArray(B)||!biz.bId)return;
    const building=B.find(b=>b.int?.id===biz.bId);
    if(building){building.owner=biz.owner;building.int.ownerNpc=biz.owner==='Jugador'?'':biz.owner;
      if(biz.owner==='Jugador'){this.attachPlayerCounter(biz);this.syncBusinessFixtures()}
      else if(building.businessId===biz.id){building.businessId='';building.o=null}}
  },

  acquireBusiness(id){
    const bz=this.ensure().businesses[id];
    if(!bz||bz.owner==='Jugador')return'Este local ya es tuyo o no existe.';
    const price=Math.max(120,Math.round((BIZ_CATALOG[bz.type]?.startupCost||200)*1.5+Math.max(0,bz.cash)*.5));
    if(S.m<price)return`Necesitas $${price} para comprar ${bz.name}.`;
    S.m-=price;
    const formerOwner=bz.owner;
    bz.owner='Jugador';
    this.syncBuildingOwner(bz);
    if(bz.status==='closed'){bz.status='open';bz.consecutiveLossDays=0;bz.cash=Math.max(80,bz.cash)}
    this.ensure().history.unshift(`Día ${S.d}: compraste ${bz.name} a ${formerOwner} por $${price}.`);
    if(typeof LIFE!=='undefined')LIFE.publishArticle('empresas',`${bz.name} cambia de dueño`,`${formerOwner} vendió el local al jugador. La competencia del distrito cambia.`,`acquire_${id}_${S.d}`);
    save();
    return`Compraste ${bz.name} por $${price}. Cuota de mercado en ${DINFO[bz.dist]?.n||bz.dist}: ${this.marketShare(bz.dist).percent}%.`;
  },

  recordNpcDeath(name){
    const e=this.ensure();
    if(!e.deceased)e.deceased={};
    if(e.deceased[name])return false;
    const family=typeof LIFE!=='undefined'?LIFE.economicRelationships(name).find(t=>t.tag==='familia'&&!e.deceased[t.name]):null;
    const owned=Object.values(e.businesses).filter(b=>b.owner===name);
    const heir=family?.name||owned.flatMap(b=>b.employees).filter(em=>em.name!==name).sort((a,b)=>(b.exp||0)-(a.exp||0))[0]?.name||'Municipio de Isla Cero';
    e.deceased[name]={day:S.d,heir};
    owned.forEach(b=>{b.owner=heir;b.inheritedD=S.d;b.employees=b.employees.filter(em=>em.name!==name);this.syncBuildingOwner(b)});
    if(e.labor?.[name]){e.labor[name].status='deceased';e.labor[name].businessId=''}
    if(typeof HOME!=='undefined')Object.values(HOME.ensure().props).filter(p=>p.owner===name).forEach(p=>{
      p.owner=heir;p.role='npc_owner';p.keys=false;p.unlocked=false;
    });
    const deceased=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).find(n=>n.n===name);
    const inheritor=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).find(n=>n.n===heir);
    if(deceased){
      const money=Math.max(0,deceased.L?.m||0);
      if(inheritor?.L)inheritor.L.m=(inheritor.L.m||0)+money;
      if(deceased.L)deceased.L.m=0;
      deceased.vis=0;deceased.dead=1;
    }
    e.history.unshift(`Día ${S.d}: falleció ${name}. ${heir} heredó ${owned.map(b=>b.name).join(', ')||'su patrimonio'}.`);
    if(typeof LIFE!=='undefined')LIFE.publishArticle('sucesos',`Fallece ${name}`,`${heir} asumió la sucesión de sus bienes y negocios.`,`death_${name}_${S.d}`);
    save();
    return true;
  },

  // ---------- UI del Ecosistema Comercial (Gestión, Equipamiento, Expansión, Proveedores y Mercado) ----------
  openManagerDlg(tab,selBizId,selectedId=''){
    const e=this.ensure(),curTab=tab||'mis_negocios';
    if(typeof B!=='undefined'&&Object.values(e.businesses).some(b=>b.owner==='Jugador'&&(!b.bId||!B.some(site=>site.int?.id===b.bId))))
      this.syncPlayerLocations();
    const myList=Object.values(e.businesses).filter(b=>b.owner==='Jugador');
    const biz=selBizId?e.businesses[selBizId]:myList[0];

    if(curTab==='fundar'){
      const district=distAt(pl.x,pl.z),site=typeof B!=='undefined'?this.findPlayerSite(district,'preview'):null;
      const html=`<div class="card estate-hero"><small>NUEVO NEGOCIO · ${esc(DINFO[district]?.n||district)}</small><h3>Elige tu próximo local</h3><p>${site?`Parcela disponible cerca de X ${Math.round(site.x)}, Z ${Math.round(site.z)}. La inversión solo se cobra al ocuparla.`:'No hay parcela comercial libre en este distrito. Prueba otro distrito.'}</p></div><div class="card"><h4>Fundar establecimiento (A–F)</h4><div style="font-size:11px;color:var(--mut);margin-bottom:4px">Cada negocio tiene equipamiento obligatorio, restricciones físicas y demanda real de vecinos.</div>`
        +Object.values(BIZ_CATALOG).slice(0,12).map(c=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${c.ic} ${esc(c.n)}</b> (${BIZ_CATS[c.cat].split(' ')[0]}) — $${c.startupCost}</div>`).join('')+`</div>`;
      const ops=Object.values(BIZ_CATALOG).map(c=>[
        `${c.ic} Fundar ${c.n} ($${c.startupCost})`,
        ()=>{const r=this.foundPlayerBusiness(c.id,'',distAt(pl.x,pl.z));toast(r);this.openManagerDlg('mis_negocios');return ''}
      ]);
      ops.push(['← Volver al Ecosistema Comercial',()=>{this.openManagerDlg('mis_negocios');return ''}]);
      show({n:'🏗️ Fundar Nuevo Negocio · Isla Cero',o:()=>ops},'Elige el rubro y formato de tu nuevo establecimiento.',html);
      return;
    }

    if(curTab==='equip'&&biz){
      const cat=BIZ_CATALOG[biz.type];
      const eqKeys=[...cat.reqEquip,...cat.recEquip,...cat.optEquip,...Object.keys(cat.restrictedEquip||{}),...(cat.incompatibleEquip||[]).slice(0,2)];
      const uniq=Array.from(new Set(eqKeys));
      const selected=uniq.includes(selectedId)?selectedId:'',selectedEq=selected&&BIZ_EQUIPMENT[selected],selectedCheck=selectedEq&&this.checkEquipCompat(biz,selected);
      const selectedHtml=selectedEq?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selectedEq.n)}</strong><span>${esc(selectedCheck.reason)}</span><small>${selectedEq.space} espacio · ${selectedEq.powerW}W · Capacidad ${selectedEq.capacity} · ${selectedCheck.cls}</small></div><div class="store-actions"><button type="button" data-biz-equip-buy="${selected}" ${selectedCheck.canBuy?'':'disabled'}><strong>${selectedCheck.canBuy?'⚙️ Instalar equipo':biz.equipment[selected]?'✅ Ya instalado':'🔒 No disponible'}</strong><span>${biz.equipment[selected]?'Instalado':`$${selectedEq.price}`}</span></button></div></div>`:'';
      const html=`<div class="storefront"><div class="store-hero"><small>MEJORAS DEL NEGOCIO · EQUIPAMIENTO</small><strong>${esc(biz.name)}</strong><span>Selecciona un equipo para revisar compatibilidad y capacidad.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>Espacio: ${biz.spaceUsed}/${biz.spaceMax}</b><b>⚡ ${biz.powerUsed}/${biz.powerMax}W</b></div></div><div class="store-list">`
        +uniq.map(id=>{const eq=BIZ_EQUIPMENT[id],chk=this.checkEquipCompat(biz,id),isSelected=selected===id;return `<div class="store-entry"><button type="button" class="store-product${isSelected?' on':''}" aria-expanded="${isSelected}" data-biz-equip-item="${id}"><span class="store-icon" aria-hidden="true">⚙️</span><span class="store-copy"><strong>${esc(eq.n)}</strong><small>${biz.equipment[id]?'✅ Instalado':esc(chk.cls)} · ${eq.space} espacio · ${eq.powerW}W</small></span><span class="store-price">$${eq.price}</span></button>${isSelected?selectedHtml:''}</div>`}).join('')+`</div><button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`⚙️ Equipamiento · ${biz.name}`,phone:1,o:()=>[]},'Solo puedes instalar equipos compatibles con tu rubro, espacio y capacidad eléctrica.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-biz-equip-item]').forEach(button=>button.addEventListener('click',()=>this.openManagerDlg('equip',biz.id,selected===button.dataset.bizEquipItem?'':button.dataset.bizEquipItem)));
        const install=document.querySelector('#dv [data-biz-equip-buy]');
        if(install)install.addEventListener('click',()=>{toast(this.installEquipment(biz.id,selected));this.openManagerDlg('equip',biz.id,selected)});
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz.id));
      }
      return;
    }

    if(curTab==='expand'&&biz){
      const completed=biz.expansions.map(id=>BIZ_EXPANSIONS[id]?.n||id);
      const available=Object.values(BIZ_EXPANSIONS).filter(x=>!biz.expansions.includes(x.id));
      const cat=BIZ_CATALOG[biz.type];
      const nextCat=cat.evolvesTo&&BIZ_CATALOG[cat.evolvesTo],selected=selectedId==='evolucion'?'evolucion':available.some(ex=>ex.id===selectedId)?selectedId:'';
      const selectedEx=available.find(ex=>ex.id===selected);
      const selectedHtml=selected==='evolucion'&&nextCat?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>🚀 Evolucionar a ${esc(nextCat.n)}</strong><span>Actualiza el formato y los servicios disponibles de ${esc(biz.name)}.</span><small>Inversión: $${Math.round(nextCat.startupCost*.55)}</small></div><div class="store-actions"><button type="button" data-biz-evolve><strong>🚀 Confirmar evolución</strong><span>$${Math.round(nextCat.startupCost*.55)}</span></button></div></div>`:selectedEx?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selectedEx.n)}</strong><span>Ampliación física del establecimiento.</span><small>+${selectedEx.spaceAdd} espacio · +${selectedEx.powerAdd}W · +${selectedEx.displayAdd} exhibición · +${selectedEx.storageAdd} almacén</small></div><div class="store-actions"><button type="button" data-biz-expand="${selectedEx.id}"><strong>🏗️ Construir ampliación</strong><span>$${selectedEx.cost}</span></button></div></div>`:'';
      const expansionCards=available.map(ex=>`<div class="store-entry"><button type="button" class="store-product${selected===ex.id?' on':''}" aria-expanded="${selected===ex.id}" data-biz-expansion-item="${ex.id}"><span class="store-icon" aria-hidden="true">🏗️</span><span class="store-copy"><strong>${esc(ex.n)}</strong><small>+${ex.spaceAdd} espacio · +${ex.powerAdd}W</small></span><span class="store-price">$${ex.cost}</span></button>${selected===ex.id?selectedHtml:''}</div>`).join('');
      const evolutionCard=nextCat?`<div class="store-entry"><button type="button" class="store-product${selected==='evolucion'?' on':''}" aria-expanded="${selected==='evolucion'}" data-biz-expansion-item="evolucion"><span class="store-icon" aria-hidden="true">🚀</span><span class="store-copy"><strong>Evolucionar a ${esc(nextCat.n)}</strong><small>Nuevo formato comercial</small></span><span class="store-price">$${Math.round(nextCat.startupCost*.55)}</span></button>${selected==='evolucion'?selectedHtml:''}</div>`:'';
      const html=`<div class="storefront"><div class="store-hero"><small>MEJORAS DEL NEGOCIO · EXPANSIÓN</small><strong>${esc(biz.name)}</strong><span>Elige una obra para ampliar las capacidades del local.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>Espacio: ${biz.spaceUsed}/${biz.spaceMax}</b><b>⚡ ${biz.powerUsed}/${biz.powerMax}W</b><b>Exhibición: ${biz.displayCap}</b><b>Almacén: ${biz.storageCap}</b><b>Completadas: ${completed.length}</b></div>${completed.length?`<div class="store-notice">✓ ${completed.map(esc).join(' · ')}</div>`:''}</div><div class="store-list">${evolutionCard}${expansionCards}</div><button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`🏗️ Expansión Física · ${biz.name}`,phone:1,o:()=>[]},'Supervisa las mejoras terminadas y elige la siguiente obra.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-biz-expansion-item]').forEach(button=>button.addEventListener('click',()=>this.openManagerDlg('expand',biz.id,selected===button.dataset.bizExpansionItem?'':button.dataset.bizExpansionItem)));
        const expand=document.querySelector('#dv [data-biz-expand]');
        if(expand)expand.addEventListener('click',()=>{toast(this.expandBusiness(biz.id,selected));this.openManagerDlg('expand',biz.id,selected)});
        const evolve=document.querySelector('#dv [data-biz-evolve]');
        if(evolve)evolve.addEventListener('click',()=>{toast(this.evolveBusiness(biz.id));this.openManagerDlg('mis_negocios',biz.id)});
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz.id));
      }
      return;
    }

    if(curTab==='mercado'){
      const all=Object.values(e.businesses);
      const shares=Array.from(new Set(all.map(b=>b.dist))).map(dist=>`${DINFO[dist]?.n||dist}: ${this.marketShare(dist).percent}%`).join(' · ');
      const html=`<div class="card"><h4>📊 Ecosistema Comercial de Isla Cero (${all.length} locales)</h4>`
        +`<div style="font-size:11px;color:var(--mut)">Tu cuota de clientes: ${esc(shares)}</div>`
        +all.map(b=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${BIZ_CATALOG[b.type]?.ic||'🏪'} ${esc(b.name)}</b> (${esc(DINFO[b.dist]?.n||b.dist)}) · ${b.status==='open'?'🟢 Abierto':'🔴 Cerrado'}<div style="color:var(--mut)">Dueño: ${esc(b.owner)} · Ventas: $${b.stats.totalSales} · Clientes: ${b.stats.customersServed} · Rep: ${b.rep}</div></div>`).join('')+`</div>`;
      const ops=all.filter(b=>b.owner!=='Jugador').map(b=>[`🏪 Comprar ${b.name}`,()=>{toast(this.acquireBusiness(b.id));this.openManagerDlg('mercado');return ''}]);
      ops.push(['← Volver',()=>{this.openManagerDlg('mis_negocios');return ''}]);
      show({n:'📊 Mercado y Competencia · Isla Cero',o:()=>ops},'Estado real de todos los comercios y su competencia.',html);
      return;
    }

    // Vista principal: Mis Negocios / Panel de gestión
    const portfolio=myList.length>1?`<div class="card"><h4>🏪 Mis negocios (${myList.length})</h4>${myList.map(b=>`<div>${BIZ_CATALOG[b.type]?.ic||'🏪'} ${esc(b.name)} · ${esc(DINFO[b.dist]?.n||b.dist)} · ${b.expansions.length} ampliaciones</div>`).join('')}</div>`:'';
    const homes=typeof HOME!=='undefined'?Object.values(HOME.ensure().props).filter(p=>p.role==='owner'):[];
    const regional=S.worldExp?.homes||{};
    const regionalHomes=[['Residencial Colina Verde · Lomas del Oeste',regional.lomasOwn],['Condominio Brisas del Sur · Ensanche Sur',regional.ensancheOwn]].filter(([,owned])=>owned);
    const propertyCard=homes.length||regionalHomes.length?`<div class="card"><h4>🏠 Propiedades compradas (${homes.length+regionalHomes.length})</h4>${homes.map(p=>`<div>${esc(p.n)} · ${p.expansions.length} ampliaciones · $${p.value}</div>`).join('')}${regionalHomes.map(([name])=>`<div>${esc(name)} · Propia</div>`).join('')}</div>`:'';
    const local= biz&&typeof B!=='undefined'?B.find(b=>b.int?.id===biz.bId):null;
    const lastDay=biz?.register?.ledger?.[0];
    const operation=biz?this.canOperate(biz):null;
    const worldCard=biz?`<div class="card"><h4>📍 Local y actividad real</h4>`
      +`<div>${local?`${esc(DINFO[biz.dist]?.n||biz.dist)} · X ${Math.round(local.x)}, Z ${Math.round(local.z)} · visible en el mapa`:'Ubicación pendiente de asignar en el mundo'}</div>`
      +`<div style="margin-top:5px;color:${operation.ok?'var(--ok)':'var(--bad)'}">${operation.ok?'🟢 Puede atender clientes':`⚠️ ${esc(operation.reason)}`}</div>`
      +`<div class="estate-row"><b>Último cierre</b><p>${lastDay?`Día ${lastDay.d}: $${lastDay.rev} ventas · $${lastDay.exp} gastos · $${lastDay.net} neto · ${lastDay.served} clientes`:'Aún no hay actividad registrada.'}</p></div>`
      +`<div class="estate-row"><b>Pedidos en camino (${biz.pendingOrders.length})</b><p>${biz.pendingOrders.length?biz.pendingOrders.map(o=>`${o.qty} uds de ${esc(o.sup)} · llega día ${o.dueD}`).join(' · '):'No hay pedidos pendientes.'}</p></div>`
      +`<div class="estate-row"><b>Clientes recientes</b><p>${biz.recentCustomers?.length?biz.recentCustomers.slice(0,4).map(c=>`${esc(c.name)} · ${esc(c.need)} · $${c.price}`).join('<br>'):'Ningún cliente registrado todavía.'}</p></div>`
      +`<div class="estate-row"><b>Personas en espera (${biz.queue.length})</b><p>${biz.queue.length?biz.queue.slice(0,4).map(q=>`${esc(q.name)} · ${esc(q.need)} · desde día ${q.sinceD}`).join('<br>'):'Sin espera.'}</p></div>`
      +`<div class="estate-row"><b>Visibilidad</b><p>${(biz.promoUntil||0)>=S.d?`Anuncio en CeroRed activo hasta el día ${biz.promoUntil}`:'Sin anuncio activo'}</p></div></div>`:'';
    const html=(biz
      ?`<div class="card estate-hero"><small>MI NEGOCIO · ${biz.status==='open'?'🟢 OPERATIVO':'🔴 CERRADO'}</small><h3>${BIZ_CATALOG[biz.type]?.ic||'🏪'} ${esc(biz.name)}</h3><p>${esc(DINFO[biz.dist]?.n||biz.dist)} · ${esc(BIZ_CATALOG[biz.type]?.n||biz.type)}</p>`
        +`<div class="kv"><div class="kvi"><small>💵 Caja</small><strong>$${biz.cash}</strong></div><div class="kvi"><small>📦 Stock</small><strong>${biz.invDisplayed} exh / ${biz.invStored} alm</strong></div><div class="kvi"><small>👥 Empleados</small><strong>${biz.employees.length}</strong></div><div class="kvi"><small>⭐ Reputación</small><strong>${biz.rep}/100</strong></div></div>`
        +`<div style="margin-top:5px;font-size:11px;color:var(--mut)">Espacio: ${biz.spaceUsed}/${biz.spaceMax} · Energía: ${biz.powerUsed}/${biz.powerMax}W · Ventas totales: $${biz.stats.totalSales} (${biz.stats.customersServed} clientes) · Perdidas sin stock: ${biz.stats.lostStock}</div></div>`
      :`<div class="card"><h4>🏪 Ecosistema Empresarial de Isla Cero</h4><div style="font-size:11.5px;color:var(--mut)">Aún no posees un establecimiento en el ecosistema empresarial. Funda un ventorrillo, colmado, pica pollo, ferretería, centro tecnológico, taller o empresa.</div></div>`)
      +worldCard+portfolio+propertyCard
      +(S.biz?.type?`<div class="card"><h4>🏪 Negocio de barrio</h4><div>Formato clásico · Caja $${S.biz.cash||0} · Stock ${S.biz.stock||0}</div></div>`:'')
      +(biz?`<div class="card"><h4>🏗️ Mejoras de ${esc(biz.name)}</h4>${biz.expansions.length?biz.expansions.map(id=>`<div>✓ ${esc(BIZ_EXPANSIONS[id]?.n||id)}</div>`).join(''):'<div style="color:var(--mut)">Sin ampliaciones todavía.</div>'}</div>`:'');
    const ops=[];
    myList.filter(b=>b.id!==biz?.id).forEach(b=>ops.push([`🏪 Gestionar ${b.name}`,()=>{this.openManagerDlg('mis_negocios',b.id);return ''}]));
    homes.forEach(p=>ops.push([`🏠 Ver ${p.n}`,()=>{HOME.openMyHomeDlg(p.id);return ''}]));
    if(S.biz?.type)ops.push(['🏪 Gestionar negocio de barrio',()=>{bizDlg();return ''}]);
    if(biz){
      if(biz.status!=='open')ops.push(['🔑 Recapitalizar y reabrir local',()=>{toast(this.reopenBusiness(biz.id));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      if(biz.cash>0)ops.push([`💰 Retirar caja (+$${biz.cash})`,()=>{const g=biz.cash;S.m+=g;biz.cash=0;toast(`Retiraste $${g} de ${biz.name}.`);this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push(['🚚 Pedir mercancía a proveedor (+15 uds)',()=>{toast(this.orderSupplies(biz.id,15));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push(['📣 Promocionar el local en CeroRed (3 MB · 3 días)',()=>{toast(this.promoteBusiness(biz.id));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push(['⚙️ Gestionar Equipamiento y Restricciones',()=>{this.openManagerDlg('equip',biz.id);return ''}]);
      ops.push(['🏗️ Expansión Física y Evolución de Formato',()=>{this.openManagerDlg('expand',biz.id);return ''}]);
      ops.push(['👥 Contratar personal del distrito',()=>{this.openHiringDlg(biz.id);return ''}]);
      biz.employees.forEach(em=>ops.push([`👤 Despedir a ${em.name} ($${em.wage}/día)`,()=>{toast(this.fireEmployee(biz.id,em.name));this.openManagerDlg('mis_negocios',biz.id);return ''}]));
      for(const [label,mult] of [['PC$1',1/BIZ_CATALOG[biz.type].basePrice],['precio base',1],['precio triple',3]])
        ops.push([`🏷️ Vender a ${label}`,()=>{toast(this.setPlayerPrice(biz.id,mult));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      biz.employees.forEach(em=>ops.push([`💰 Salario triple para ${em.name} (PC$${em.wage}/día)`,()=>{toast(this.setPlayerWage(biz.id,em.name,3));this.openManagerDlg('mis_negocios',biz.id);return ''}]));
    }
    ops.push(['🏗️ Fundar Nuevo Establecimiento / Sucursal (A–F)',()=>{this.openManagerDlg('fundar');return ''}]);
    ops.push(['📊 Ver Mercado, Competencia y Locales del Mundo',()=>{this.openManagerDlg('mercado');return ''}]);
    ops.push(['← Volver al teléfono',()=>{menu('home');return ''}]);
    show({n:'🏢 Mis negocios y propiedades',phone:1,o:()=>ops},'Selecciona un local o vivienda y supervisa sus mejoras.',html);
  }
};
