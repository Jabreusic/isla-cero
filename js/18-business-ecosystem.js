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
    if(!Array.isArray(e.vacantLots))e.vacantLots=['barrio_local_2','ciudad_local_1','puerto_local_1','playa_local_1'];
    if(!Array.isArray(e.history))e.history=[];
    if(!e.inited)this.initWorld();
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
      {id:'wb_farmacia',type:'farmacia',name:'Botica y Farmacia Milagros',owner:'Doña Milagros',dist:'barrio',bId:'botica',priceMult:0.96,rep:78,stock:26},
      {id:'wb_super',type:'minimarket',name:'Mini Market Central',owner:'Doña Elsa, cajera',dist:'ciudad',bId:'cafe',priceMult:0.94,rep:73,stock:45}
    ];
    worldBiz.forEach(w=>{
      const bz=this.createBusinessRecord(w.id,w.type,w.name,w.owner,w.dist,true);
      bz.bId=w.bId;bz.priceMult=w.priceMult;bz.rep=w.rep;
      bz.invStored=Math.floor(w.stock*.6);bz.invDisplayed=Math.ceil(w.stock*.4);
      bz.cash=320;
      // Asignar 1 empleado inicial a negocios del mundo
      const cat=BIZ_CATALOG[w.type];
      if(cat.rolesNeeded.length){
        const r0=cat.rolesNeeded[0],ri=BIZ_EMP_ROLES[r0];
        bz.employees.push({name:`Personal ${w.name.split(' ')[0]}`,role:r0,wage:ri.wage,exp:20,productivity:1.0,morale:75,absentToday:0});
      }
      e.businesses[w.id]=bz;
    });
  },

  createBusinessRecord(id,type,name,owner,dist,withReqEquip){
    const cat=BIZ_CATALOG[type]||BIZ_CATALOG.colmado;
    const eq={};
    let usedSp=0,usedPw=0;
    if(withReqEquip){
      cat.reqEquip.forEach(eqId=>{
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
      priceMult:1.0,rep:owner==='Jugador'?60:68,
      equipment:eq,expansions:[],employees:[],pendingOrders:[],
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
    save();
    return`✅ Instalaste ${eq.n} en ${biz.name} (-$${eq.price}).`;
  },

  // Verifica si el establecimiento cumple con todo su equipamiento obligatorio
  canOperate(biz){
    if(biz.status!=='open')return{ok:false,missing:[],reason:'Establecimiento cerrado.'};
    const cat=BIZ_CATALOG[biz.type];
    const missing=cat.reqEquip.filter(id=>!biz.equipment[id]);
    if(missing.length){
      return{ok:false,missing,reason:`Falta equipamiento obligatorio: ${missing.map(id=>BIZ_EQUIPMENT[id].n).join(', ')}.`};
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
  orderSupplies(bizId,units){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return'Negocio no encontrado.';
    const cat=BIZ_CATALOG[biz.type],sup=e.suppliers[cat.supplier]||Object.values(e.suppliers)[0];
    if(!sup||!sup.active)return`⚠️ El proveedor ${sup?sup.n:'principal'} tiene problemas de abastecimiento hoy.`;
    const qty=Math.max(5,units||15);
    const trans=biz.expansions.includes('area_carga')?Math.round(sup.transportFee*.85):sup.transportFee;
    const total=qty*sup.unitCost+trans;
    if(biz.owner==='Jugador'){
      if(S.m<total)return`El pedido de ${qty} uds cuesta $${total} ($${qty*sup.unitCost} + $${trans} transporte).`;
      S.m-=total;
    }else{
      if(biz.cash<total)return'Fondos insuficientes para pedido.';
      biz.cash-=total;
    }
    biz.pendingOrders.push({qty,dueD:S.d+sup.deliveryDays,cost:total,sup:sup.n});
    biz.register.expenses+=total;
    if(typeof VEH_WORLD!=='undefined')VEH_WORLD.dispatchLogisticsTruck(bizId,qty);
    save();
    return`🚚 Pedido enviado a ${sup.n}: ${qty} unidades (-$${total}). Llega el día ${S.d+sup.deliveryDays}.`;
  },

  restockDisplay(biz){
    const space=Math.max(0,biz.displayCap-biz.invDisplayed);
    const move=Math.min(space,biz.invStored);
    if(move>0){biz.invStored-=move;biz.invDisplayed+=move}
    return move;
  },

  hireEmployee(bizId,role,empName){
    const e=this.ensure(),biz=e.businesses[bizId],ri=BIZ_EMP_ROLES[role];
    if(!biz||!ri)return'Puesto inválido.';
    const nm=empName||`${ri.n.split('/')[0]} #${biz.employees.length+1}`;
    biz.employees.push({name:nm,role,wage:ri.wage,exp:10,productivity:1.0,morale:78,absentToday:0});
    save();
    return`👤 Contrataste a ${nm} como ${ri.n} ($${ri.wage}/día) en ${biz.name}.`;
  },

  // ---------- Necesidades y Consumo Autónomo de NPC Reales ----------
  allRealNpcs(){
    const list=[];
    if(typeof NP!=='undefined')NP.forEach(n=>{if(n&&n.n&&n.t!=='dog')list.push(n)});
    if(typeof AM!=='undefined')AM.forEach(a=>{if(a&&a.n&&a.t!=='dog')list.push(a)});
    return list;
  },

  ensureNpcNeeds(npc){
    const e=this.ensure();
    if(!e.npcNeeds[npc.n]){
      const isTech=/Estudiante|Prof\.|Elena|Valeria|Sofía|Rubén|DJ|Lil Jey/i.test(npc.n);
      const isBuild=/Chino|Ernesto|Ramón|Cheo|Kiko|Papo|Mateo|Valdés/i.test(npc.n);
      e.npcNeeds[npc.n]={
        alimentos:55,bebidas:45,comida_prep:30,higiene:25,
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
      nd.budget=Math.max(15,Math.round(npc.L.m||75));
    }
    return nd;
  },

  // Evalúa entre todos los establecimientos competidores cuál elegir para una necesidad real
  chooseBusinessForNeed(npcName,needKey,npcDist,budget){
    const e=this.ensure();
    const candidates=Object.values(e.businesses).filter(bz=>{
      if(bz.status!=='open')return false;
      const cat=BIZ_CATALOG[bz.type];
      return cat&&cat.needsServed.includes(needKey);
    });
    if(!candidates.length)return null;

    let best=null,bestScore=-999;
    candidates.forEach(bz=>{
      const cat=BIZ_CATALOG[bz.type];
      const price=Math.max(4,Math.round(cat.basePrice*bz.priceMult*PM));
      if(price>budget*0.85){bz.stats.lostPrice++;return} // Muy caro para su presupuesto
      const op=this.canOperate(bz);
      if(!op.ok){bz.stats.lostNoEquip++;return} // No tiene equipamiento obligatorio!

      const sameDist=bz.dist===npcDist?25:(bz.expansions.includes('estacionamiento')?12:0);
      const priceScore=Math.max(-25,Math.round((1.15-bz.priceMult)*60));
      const repScore=Math.round((bz.rep-50)*.6);
      const qualScore=Math.round((cat.quality-50)*.4)+(bz.equipment.aire_ac?6:0);
      const trustBonus=(typeof LIFE!=='undefined'&&bz.owner!=='Jugador')?Math.round(LIFE.relSide(npcName,bz.owner).aff*.2):0;
      const score=sameDist+priceScore+repScore+qualScore+trustBonus;
      if(score>bestScore){bestScore=score;best={bz,price,score}}
    });
    return best;
  },

  // Procesa una compra real de un NPC en un negocio elegido
  executeNpcPurchase(npcName,needKey,chosen){
    const {bz,price}=chosen;
    this.restockDisplay(bz);
    // Capacidad de atención según empleados presentes (si un empleado se ausenta, baja la capacidad!)
    const activeEmps=bz.employees.filter(em=>!em.absentToday);
    const staffCap=activeEmps.reduce((s,em)=>s+(BIZ_EMP_ROLES[em.role]?.cap||10)*em.productivity,0)+(bz.owner==='Jugador'&&!bz.employees.length?8:6);
    const hasAbsent=bz.employees.some(em=>em.absentToday);
    if(bz._servedToday>=staffCap){
      bz.stats.lostStaff++;
      if(hasAbsent)bz.rep=Math.max(10,bz.rep-1);
      return{ok:false,reason:'saturado_personal'};
    }
    if(bz.invDisplayed<=0){
      bz.stats.lostStock++;
      bz.rep=Math.max(10,bz.rep-2);
      return{ok:false,reason:'sin_stock'};
    }

    // Venta concretada en caja registradora
    bz.invDisplayed--;
    bz._servedToday=(bz._servedToday||0)+1;
    bz.stats.totalSales+=price;
    bz.stats.totalUnits++;
    bz.stats.customersServed++;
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

    const allBiz=Object.values(e.businesses);

    // 1. Entregas de proveedores, asistencia de empleados y preparación diaria
    allBiz.forEach(bz=>{
      bz._servedToday=0;
      bz._dayRev=0;
      bz._dayExp=0;
      if(bz.status!=='open')return;

      // Entregar pedidos pendientes
      const still=[];
      bz.pendingOrders.forEach(ord=>{
        if(S.d>=ord.dueD){
          bz.invStored=Math.min(bz.storageCap,bz.invStored+ord.qty);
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
        em.absentToday=Math.random()<(em.morale<55?.28:.06)?1:0;
        if(!em.absentToday){
          bz._dayExp+=em.wage;
          em.exp=Math.min(100,em.exp+0.5);
        }
      });
    });

    // 2. Consumo autónomo impulsado por la población REAL de NPCs (cero clientes artificiales)
    const npcs=this.allRealNpcs();
    const needKeys=['alimentos','bebidas','comida_prep','higiene','materiales','herramientas','reparacion_tech','auto_serv','farmacia','ropa'];
    npcs.forEach(npc=>{
      const nd=this.ensureNpcNeeds(npc);
      // Incremento orgánico de necesidades diarias
      nd.alimentos=Math.min(100,nd.alimentos+26);
      nd.bebidas=Math.min(100,nd.bebidas+22);
      nd.comida_prep=Math.min(100,nd.comida_prep+16);
      nd.higiene=Math.min(100,nd.higiene+9);
      nd.materiales=Math.min(100,nd.materiales+10);
      nd.reparacion_tech=Math.min(100,nd.reparacion_tech+8);
      nd.auto_serv=Math.min(100,nd.auto_serv+7);
      nd.farmacia=Math.min(100,nd.farmacia+6);
      nd.ropa=Math.min(100,nd.ropa+5);

      // Elegir hasta 2 necesidades urgentes (>=55) por NPC al día
      const urgent=needKeys.filter(k=>(nd[k]||0)>=55).sort((a,b)=>(nd[b]||0)-(nd[a]||0)).slice(0,2);
      urgent.forEach(nk=>{
        const chosen=this.chooseBusinessForNeed(npc.n,nk,nd.dist,nd.budget);
        if(!chosen)return;
        const res=this.executeNpcPurchase(npc.n,nk,chosen);
        if(res.ok){
          nd[nk]=Math.max(0,nd[nk]-55);
          nd.budget=Math.max(0,nd.budget-res.price);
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

      const net=bz._dayRev-opExp;
      bz.register.ledger.unshift({d:S.d,rev:bz._dayRev,exp:opExp,net,served:bz._servedToday});
      bz.register.ledger=bz.register.ledger.slice(0,14);

      if(net<0)bz.consecutiveLossDays++;
      else bz.consecutiveLossDays=0;

      // Cierre por pérdidas sostenidas y falta de capital
      if(bz.consecutiveLossDays>=4&&bz.cash<-50){
        bz.status='closed';
        e.history.unshift(`Día ${S.d}: ${bz.name} cerró sus puertas por pérdidas acumuladas.`);
        if(typeof LIFE!=='undefined'){
          LIFE.publishArticle('empresas',`Cierre comercial: ${bz.name} baja sus puertas en ${DINFO[bz.dist]?.n||bz.dist}`,`Tras varios días de pérdidas y baja rentabilidad, el local quedó inactivo.`,`close_${bz.id}_${S.d}`);
          LIFE.startRumor(bz.owner==='Jugador'?'Vecina Carmen':bz.owner,bz.name,`${bz.name} tuvo que cerrar porque no lograba cubrir sus gastos`, -1, 'comercio', ['Vecina Carmen']);
        }
      }
    });

    save();
  },

  // ---------- Creación de Negocio del Jugador (Multi-sucursal / Cadena) ----------
  foundPlayerBusiness(type,customName,dist){
    const e=this.ensure(),cat=BIZ_CATALOG[type];
    if(!cat)return'Tipo de negocio no válido.';
    const myBiz=Object.values(e.businesses).filter(b=>b.owner==='Jugador'&&b.status==='open');
    if(myBiz.length>=1&&!myBiz.some(b=>b.expansions.includes('oficina_adm'))){
      return'Para abrir una segunda sucursal o cadena comercial, primero construye una Oficina Administrativa en tu negocio actual.';
    }
    if(S.m<cat.startupCost)return`Abrir ${cat.n} requiere $${cat.startupCost} de inversión inicial.`;
    S.m-=cat.startupCost;
    const id=`pb_${type}_${S.d}_${Math.floor(Math.random()*999)}`;
    const bz=this.createBusinessRecord(id,type,customName||`Mi ${cat.n}`,'Jugador',dist||'barrio',true);
    e.businesses[id]=bz;
    // Sincronizar con S.biz para compatibilidad con misiones existentes
    if(!S.biz.type){S.biz.type=type;S.biz.stock=bz.invStored+bz.invDisplayed}
    H('m',8);H('g',4);
    if(typeof LIFE!=='undefined'){
      LIFE.addRep('comercio',6);
      LIFE.publishArticle('empresas',`Nuevo establecimiento: ${bz.name} abre en ${DINFO[bz.dist]?.n||bz.dist}`,`El emprendimiento local amplía la oferta de ${BIZ_CATS[cat.cat]}.`,`open_${id}`);
    }
    save();
    return`🎉 ¡Fundaste ${bz.name} (${cat.n}) en ${DINFO[bz.dist]?.n||bz.dist}! Ya cuenta con equipamiento base y stock inicial para recibir clientes reales.`;
  },

  // ---------- UI del Ecosistema Comercial (Gestión, Equipamiento, Expansión, Proveedores y Mercado) ----------
  openManagerDlg(tab,selBizId){
    const e=this.ensure(),curTab=tab||'mis_negocios';
    const myList=Object.values(e.businesses).filter(b=>b.owner==='Jugador');
    const biz=selBizId?e.businesses[selBizId]:myList[0];

    if(curTab==='fundar'){
      const html=`<div class="card"><h4>🏗️ Fundar Establecimiento (Categorías A–F)</h4><div style="font-size:11px;color:var(--mut);margin-bottom:4px">Cada negocio tiene equipamiento obligatorio, restricciones físicas y demanda real de vecinos.</div>`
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
      const html=`<div class="card"><h4>⚙️ Equipamiento · ${esc(biz.name)}</h4><div style="font-size:11px;color:var(--mut)">Espacio: ${biz.spaceUsed}/${biz.spaceMax} · Energía: ${biz.powerUsed}/${biz.powerMax}W</div>`
        +uniq.map(id=>{
          const eq=BIZ_EQUIPMENT[id],chk=this.checkEquipCompat(biz,id);
          return `<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${esc(eq.n)}</b> ($${eq.price}) — <span style="color:${chk.canBuy?'var(--ok)':'var(--bad)'}">[${chk.cls}]</span> <small style="color:var(--mut)">${esc(chk.reason)}</small></div>`;
        }).join('')+`</div>`;
      const ops=uniq.filter(id=>!biz.equipment[id]).slice(0,8).map(id=>{
        const eq=BIZ_EQUIPMENT[id],chk=this.checkEquipCompat(biz,id);
        return[`${chk.canBuy?'✅':'⛔'} ${eq.n} ($${eq.price} · ${chk.cls})`,()=>{toast(this.installEquipment(biz.id,id));this.openManagerDlg('equip',biz.id);return ''}];
      });
      ops.push(['← Volver al negocio',()=>{this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      show({n:`⚙️ Equipamiento · ${biz.name}`,o:()=>ops},'Solo puedes instalar equipos compatibles con tu rubro, espacio y capacidad eléctrica.',html);
      return;
    }

    if(curTab==='expand'&&biz){
      const ops=Object.values(BIZ_EXPANSIONS).filter(x=>!biz.expansions.includes(x.id)).map(ex=>[
        `🏗️ ${ex.n} ($${ex.cost})`,
        ()=>{toast(this.expandBusiness(biz.id,ex.id));this.openManagerDlg('expand',biz.id);return ''}
      ]);
      const cat=BIZ_CATALOG[biz.type];
      if(cat.evolvesTo){
        const nc=BIZ_CATALOG[cat.evolvesTo];
        ops.unshift([`🚀 Evolucionar formato a ${nc.n} ($${Math.round(nc.startupCost*.55)})`,()=>{toast(this.evolveBusiness(biz.id));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      }
      ops.push(['← Volver al negocio',()=>{this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      show({n:`🏗️ Expansión Física · ${biz.name}`,o:()=>ops},`Espacio actual: ${biz.spaceUsed}/${biz.spaceMax} · Energía: ${biz.powerUsed}/${biz.powerMax}W · Almacén: ${biz.storageCap}`);
      return;
    }

    if(curTab==='mercado'){
      const all=Object.values(e.businesses);
      const html=`<div class="card"><h4>📊 Ecosistema Comercial de Isla Cero (${all.length} locales)</h4>`
        +all.map(b=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${BIZ_CATALOG[b.type]?.ic||'🏪'} ${esc(b.name)}</b> (${esc(DINFO[b.dist]?.n||b.dist)}) · ${b.status==='open'?'🟢 Abierto':'🔴 Cerrado'}<div style="color:var(--mut)">Dueño: ${esc(b.owner)} · Ventas: $${b.stats.totalSales} · Clientes: ${b.stats.customersServed} · Rep: ${b.rep}</div></div>`).join('')+`</div>`;
      show({n:'📊 Mercado y Competencia · Isla Cero',o:()=>[['← Volver',()=>{this.openManagerDlg('mis_negocios');return ''}]]},'Estado real de todos los comercios y su competencia.',html);
      return;
    }

    // Vista principal: Mis Negocios / Panel de gestión
    const html=biz
      ?`<div class="card"><h4><span>${BIZ_CATALOG[biz.type]?.ic||'🏪'} ${esc(biz.name)}</span><span>${biz.status==='open'?'🟢 Operativo':'🔴 Cerrado'}</span></h4>`
        +`<div class="kv"><div class="kvi"><small>💵 Caja</small><strong>$${biz.cash}</strong></div><div class="kvi"><small>📦 Stock</small><strong>${biz.invDisplayed} exh / ${biz.invStored} alm</strong></div><div class="kvi"><small>👥 Empleados</small><strong>${biz.employees.length}</strong></div><div class="kvi"><small>⭐ Reputación</small><strong>${biz.rep}/100</strong></div></div>`
        +`<div style="margin-top:5px;font-size:11px;color:var(--mut)">Espacio: ${biz.spaceUsed}/${biz.spaceMax} · Energía: ${biz.powerUsed}/${biz.powerMax}W · Ventas totales: $${biz.stats.totalSales} (${biz.stats.customersServed} clientes) · Perdidas sin stock: ${biz.stats.lostStock}</div></div>`
      :`<div class="card"><h4>🏪 Ecosistema Empresarial de Isla Cero</h4><div style="font-size:11.5px;color:var(--mut)">Aún no posees un establecimiento en el ecosistema empresarial. Funda un ventorrillo, colmado, pica pollo, ferretería, centro tecnológico, taller o empresa.</div></div>`;
    const ops=[];
    if(biz){
      if(biz.cash>0)ops.push([`💰 Retirar caja (+$${biz.cash})`,()=>{const g=biz.cash;S.m+=g;biz.cash=0;toast(`Retiraste $${g} de ${biz.name}.`);this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push(['🚚 Pedir mercancía a proveedor (+15 uds)',()=>{toast(this.orderSupplies(biz.id,15));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push(['⚙️ Gestionar Equipamiento y Restricciones',()=>{this.openManagerDlg('equip',biz.id);return ''}]);
      ops.push(['🏗️ Expansión Física y Evolución de Formato',()=>{this.openManagerDlg('expand',biz.id);return ''}]);
      const nextRole=(BIZ_CATALOG[biz.type]?.rolesNeeded||['dependiente'])[0];
      ops.push([`👤 Contratar ${BIZ_EMP_ROLES[nextRole].n} ($${BIZ_EMP_ROLES[nextRole].wage}/día)`,()=>{toast(this.hireEmployee(biz.id,nextRole));this.openManagerDlg('mis_negocios',biz.id);return ''}]);
      ops.push([`🏷️ Ajustar precios (actual x${biz.priceMult.toFixed(2)})`,()=>{biz.priceMult=biz.priceMult>=1.15?0.90:+(biz.priceMult+0.10).toFixed(2);toast(`Precios ajustados a x${biz.priceMult.toFixed(2)}.`);this.openManagerDlg('mis_negocios',biz.id);return ''}]);
    }
    ops.push(['🏗️ Fundar Nuevo Establecimiento / Sucursal (A–F)',()=>{this.openManagerDlg('fundar');return ''}]);
    ops.push(['📊 Ver Mercado, Competencia y Locales del Mundo',()=>{this.openManagerDlg('mercado');return ''}]);
    ops.push(['← Volver a Emprendimiento clásico',()=>{bizDlg();return ''}]);
    show({n:'🏢 Ecosistema Comercial · Isla Cero',o:()=>ops},'Gestiona establecimientos, equipamiento, expansión, proveedores, caja y personal.',html);
  }
};
