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
  mesa_negocio:{id:'mesa_negocio',n:'Mesa / Mostrador Montable (3 ranuras)',cat:'general',price:180,space:2,powerW:0,maintDay:1,durability:100,capacity:15,surfaceVariant:'negocio',surfaceSlots:3},
  caja_reg:{id:'caja_reg',n:'Caja registradora',cat:'general',price:85,space:1,powerW:80,maintDay:1,durability:100,capacity:15},
  terminal_pago:{id:'terminal_pago',n:'Terminal de pago (Tarjeta/Transf.)',cat:'general',price:110,space:1,powerW:50,maintDay:2,durability:100,capacity:20},
  estanterias:{id:'estanterias',n:'Estanterías estándar',cat:'general',price:70,space:3,powerW:0,maintDay:1,durability:100,capacity:25},
  estanterias_pesadas:{id:'estanterias_pesadas',n:'Estanterías industriales pesadas',cat:'general',price:160,space:5,powerW:0,maintDay:2,durability:100,capacity:50},
  vitrinas:{id:'vitrinas',n:'Vitrinas exhibidoras de vidrio',cat:'general',price:140,space:3,powerW:120,maintDay:2,durability:100,capacity:20},
  almacen_basico:{id:'almacen_basico',n:'Estiba y almacén básico',cat:'general',price:95,space:4,powerW:0,maintDay:1,durability:100,capacity:40},
  caja_fuerte:{id:'caja_fuerte',n:'Caja fuerte comercial',cat:'general',price:180,space:1,powerW:0,maintDay:1,durability:100,capacity:1200},
  camaras:{id:'camaras',n:'Cámaras de seguridad CCTV',cat:'general',price:150,space:1,powerW:120,maintDay:2,durability:100,capacity:1},
  alarma:{id:'alarma',n:'Sistema de alarma antirrobo',cat:'general',price:130,space:1,powerW:60,maintDay:2,durability:100,capacity:1},
  puerta_seguridad:{id:'puerta_seguridad',n:'Portón y Cerradura de Alta Seguridad',cat:'general',price:175,space:0,powerW:0,maintDay:1,durability:100,capacity:1},
  deposito_agua:{id:'deposito_agua',n:'Depósito de agua potable · 48 unidades',cat:'general',price:120,space:1,powerW:0,maintDay:1,durability:100,capacity:48},
  inversor_biz:{id:'inversor_biz',n:'Inversor Comercial + Banco de Baterías',cat:'general',price:240,space:1,powerW:0,maintDay:2,durability:100,capacity:1},
  estacion_limpieza:{id:'estacion_limpieza',n:'Estación de Limpieza y Saneamiento',cat:'general',price:95,space:1,powerW:0,maintDay:1,durability:100,capacity:1},
  iluminacion_led:{id:'iluminacion_led',n:'Iluminación LED Comercial',cat:'general',price:120,space:0,powerW:90,maintDay:1,durability:100,capacity:1},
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
  barberia:{
    id:'barberia',cat:'F',n:'Barbería y Estética',ic:'💈',startupCost:950,rentDay:16,spaceInit:16,powerInit:2600,
    basePrice:16,quality:78,supplier:'dist_general',needsServed:['higiene','servicios_prof'],evolvesTo:null,
    rolesNeeded:['dependiente','cajero'],
    reqEquip:['mostrador','caja_reg'],
    recEquip:['aire_ac','abanico','camaras','extintores'],
    optEquip:['terminal_pago','estanterias','almacen_basico'],
    restrictedEquip:{},
    incompatibleEquip:['freidora_ind','cocina','cuarto_frio','nevera_exh','congelador','mesa_prep','elevador','compresor','soldadura','diag_auto','diag_tech','servidores']
  },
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
  estacionamiento:{id:'estacionamiento',n:'Estacionamiento clientes (atrae clientes de otros distritos)',cost:480,spaceAdd:4,powerAdd:500,displayAdd:0,storageAdd:0},
  respaldo_inversor:{id:'respaldo_inversor',n:'Cuarto Eléctrico e Inversor Industrial (+4000W · inmune a apagones)',cost:460,spaceAdd:2,powerAdd:4000,displayAdd:0,storageAdd:0},
  sistema_seguridad:{id:'sistema_seguridad',n:'Blindaje, Cámaras CCTV y Alarma Central (seguridad total)',cost:440,spaceAdd:1,powerAdd:400,displayAdd:0,storageAdd:0},
  area_limpieza:{id:'area_limpieza',n:'Área de Saneamiento y Limpieza Comercial (+higiene y reputación)',cost:320,spaceAdd:3,powerAdd:300,displayAdd:0,storageAdd:5},
  remodelacion_local:{id:'remodelacion_local',n:'Remodelación de Pisos, Paredes y Fachada (+12 exhibición · +reputación)',cost:380,spaceAdd:4,powerAdd:600,displayAdd:12,storageAdd:5}
};

const ECON_CONFIG={
  profile:'normal',
  scales:{
    wages:1,
    rent:.20,
    maintenance:.20,
    electricity:.20,
    inventoryPurchase:1,
    transport:1,
    consumptionDemand:1
  }
};

function economicScale(key){
  const scales=S&&S.economicConfig&&S.economicConfig.scales;
  return scales&&Number.isFinite(scales[key])?scales[key]:ECON_CONFIG.scales[key];
}

const BIZ_SUPPLIERS={
  dist_alimentos:{id:'dist_alimentos',n:'Distribuidora Caribe Alimentos',unitCost:5,deliveryDays:1,transportFee:12,active:1},
  dist_ferretera:{id:'dist_ferretera',n:'Mayorista Acero y Materiales Sur',unitCost:11,deliveryDays:2,transportFee:22,active:1},
  dist_tech:{id:'dist_tech',n:'Importadora Cero-Tech',unitCost:15,deliveryDays:2,transportFee:18,active:1},
  dist_auto:{id:'dist_auto',n:'Repuestos y Lubricantes del Puerto',unitCost:14,deliveryDays:1,transportFee:20,active:1},
  dist_general:{id:'dist_general',n:'Almacenes Unidos de Isla Cero',unitCost:9,deliveryDays:1,transportFee:15,active:1}
};

const BIZ_EMP_ROLES={
  cajero:{n:'Cajero/a',wage:18*ECON_CONFIG.scales.wages,cap:12},
  dependiente:{n:'Dependiente',wage:16*ECON_CONFIG.scales.wages,cap:10},
  cocinero:{n:'Cocinero/a',wage:22*ECON_CONFIG.scales.wages,cap:14},
  ayudante:{n:'Ayudante general',wage:14*ECON_CONFIG.scales.wages,cap:8},
  almacenista:{n:'Almacenista',wage:17*ECON_CONFIG.scales.wages,cap:10},
  repartidor:{n:'Repartidor',wage:16*ECON_CONFIG.scales.wages,cap:8},
  tecnico:{n:'Técnico especializado',wage:28*ECON_CONFIG.scales.wages,cap:12},
  limpieza:{n:'Personal de limpieza',wage:13*ECON_CONFIG.scales.wages,cap:5},
  encargado:{n:'Encargado de turno',wage:26*ECON_CONFIG.scales.wages,cap:16},
  administrador:{n:'Administrador de sucursal',wage:34*ECON_CONFIG.scales.wages,cap:18}
};

const BIZ_ECO={
  ensure(){
    if(!S.bizEco)S.bizEco=defaultBizEco();
    if(!S.economicConfig)S.economicConfig={
      profile:'legacy',
      scales:{wages:1,rent:1,maintenance:1,electricity:1,inventoryPurchase:1,transport:1,consumptionDemand:1},
      calibratedD:0
    };
    const e=S.bizEco;
    if(!e.businesses)e.businesses={};
    if(!e.npcNeeds)e.npcNeeds={};
    if(!e.suppliers)e.suppliers={};
    if(!e.brands)e.brands={};
    if(!e.npcStudies)e.npcStudies={};
    if(!Array.isArray(e.circulationLedger))e.circulationLedger=[];
    if(!Array.isArray(e.contracts))e.contracts=[];
    if(!Array.isArray(e.economicEvents))e.economicEvents=[];
    if(!e.sequence)e.sequence={economic:1,contract:1};
    if(!e.labor)e.labor={};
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
      if(!Array.isArray(b.dailyLedger))b.dailyLedger=[];
      if(!Number.isFinite(b.initialCapital))b.initialCapital=b.cash||0;
      if(!Number.isFinite(b.bankCash))b.bankCash=0;
      if(!b.health)b.health={liquidity:0,rentabilidad:0,endeudamiento:0,abastecimiento:0,demanda:0,productividad:0,competitividad:0,risk:'unknown',survivalDays:null};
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
      {id:'wb_esquina',type:'colmado',name:'Colmado La Esquina',owner:'Don Ramiro, bodeguero',dist:'barrio',bId:'colmado_esquina',priceMult:0.96,rep:70,stock:32},
      {id:'wb_panaderia',type:'cafeteria',name:'Panadería La Espiga',owner:'Panadero Don Luis',dist:'barrio',bId:'panaderia',priceMult:0.95,rep:74,stock:28},
      {id:'wb_picapollo',type:'picapollo',name:'Pica Pollo El Sabor Sur',owner:'Chef Marcos',dist:'barrio',bId:'comedor',priceMult:1.0,rep:70,stock:26},
      {id:'wb_colmado_puerto',type:'colmado',name:'Colmado del Muelle',owner:'Don Cheo, colmadero',dist:'puerto',bId:'colmado_puerto',priceMult:0.98,rep:68,stock:30},
      {id:'wb_mercado_playa',type:'minimarket',name:'Mercado Costa Fresca',owner:'Doña Teresa, mercadera',dist:'playa',bId:'mercado_playa',priceMult:1.02,rep:72,stock:34},
      {id:'wb_ferreteria',type:'ferreteria',name:'Ferretería del Muelle',owner:'Don Ernesto',dist:'puerto',bId:'ferreteria',priceMult:1.0,rep:74,stock:30},
      {id:'wb_tech',type:'centro_tech',name:'Centro Tecnológico Cero',owner:'Ing. Valdés',dist:'ciudad',bId:'galeria',priceMult:1.05,rep:76,stock:22},
      {id:'wb_taller',type:'taller_mec',name:'Taller de Chino',owner:'Chino, mecánico',dist:'barrio',bId:'taller',priceMult:0.98,rep:75,stock:24},
      {id:'wb_taller_sur',type:'taller_mec',name:'Taller Pesado del Sur',owner:'Maestro Tito',dist:'parque_ind_sur',bId:'taller_sur',priceMult:1.04,rep:71,stock:20},
      {id:'wb_farmacia',type:'farmacia',name:'Botica y Farmacia Milagros',owner:'Doña Milagros',dist:'barrio',bId:'botica',priceMult:0.96,rep:78,stock:26},
      {id:'wb_super',type:'minimarket',name:'Mini Market Central',owner:'Doña Elsa, cajera',dist:'ciudad',bId:'minimarket_centro',priceMult:0.94,rep:73,stock:45}
    ];
    worldBiz.forEach(w=>{
      const bz=this.createBusinessRecord(w.id,w.type,w.name,w.owner,w.dist,true);
      bz.bId=w.bId;bz.priceMult=w.priceMult;bz.rep=w.rep;
      bz.invStored=Math.floor(w.stock*.6);bz.invDisplayed=Math.ceil(w.stock*.4);
      bz.waterStock=BIZ_CATALOG[w.type].needsServed.includes('bebidas')?12:0;
      bz.cash=320;
      bz.initialCapital=bz.cash;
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
      initialCapital:owner==='Jugador'?120:250,bankCash:0,
      dailyLedger:[],health:{liquidity:0,rentabilidad:0,endeudamiento:0,abastecimiento:0,demanda:0,productividad:0,competitividad:0,risk:'unknown',survivalDays:null},
      closeReason:'',
      register:{sales:0,refunds:0,voids:0,cashIn:0,cardIn:0,transferIn:0,creditIn:0,expenses:0,discrepancy:0,ledger:[]},
      stats:{totalSales:0,totalUnits:0,lostStock:0,lostNoEquip:0,lostStaff:0,lostPrice:0,customersServed:0}
    };
  },

  // ---------- Matriz de Compatibilidad y Restricciones de Equipamiento (6 clases) ----------
  checkEquipCompat(biz,eqId){
    const cat=BIZ_CATALOG[biz.type],eq=BIZ_EQUIPMENT[eqId];
    if(!cat||!eq)return{cls:'incompatible',canBuy:false,reason:'Equipo o tipo de negocio inválido.'};
    if(eqId==='inversor_biz'&&biz.expansions.includes('respaldo_inversor'))return{cls:'instalado',canBuy:false,reason:'El inversor industrial ya protege el local.'};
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
    if(eqId==='deposito_agua')biz.waterStock=eq.capacity;
    if(eqId==='mesa_negocio'||eqId==='estanterias'||eqId==='estanterias_pesadas'||eqId==='vitrinas')biz.displayCap+=eq.capacity;
    if(eqId==='almacen_basico'||eqId==='cuarto_frio'||eqId==='nevera_exh'||eqId==='congelador')biz.storageCap+=eq.capacity;
    if(eqId==='estacion_limpieza'){biz.cleanliness=100;biz.rep=Math.min(100,(biz.rep||50)+3)}
    if(eqId==='iluminacion_led'||eqId==='camaras'||eqId==='alarma'||eqId==='puerta_seguridad'||eqId==='inversor_biz'){biz.rep=Math.min(100,(biz.rep||50)+2)}
    if(biz.owner==='Jugador')this.attachPlayerCounter(biz);
    save();
    return`✅ Instalaste ${eq.n} en ${biz.name} (-$${eq.price}). Ya es visible en 3D dentro del local.`;
  },

  securityScore(biz){
    if(!biz)return 0;
    const eq=biz.equipment||{},ex=Array.isArray(biz.expansions)?biz.expansions:[];
    let score=20;
    if(eq.camaras)score+=22;
    if(eq.alarma)score+=20;
    if(eq.puerta_seguridad)score+=18;
    if(eq.caja_fuerte)score+=10;
    if(eq.extintores)score+=5;
    if(ex.includes('sistema_seguridad'))score+=25;
    return Math.min(100,score);
  },

  setBusinessTheme(bizId,wc,fl){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return{ok:false,msg:'Negocio no encontrado.'};
    biz.decor=biz.decor||{wc:'#dceef1',fl:'tile'};
    if(wc)biz.decor.wc=wc;
    if(fl)biz.decor.fl=fl;
    if(biz.owner==='Jugador')this.attachPlayerCounter(biz);
    save();
    return{ok:true,msg:`🎨 Pisos y paredes de ${biz.name} actualizados en 3D.`};
  },

  cleanBusiness(bizId){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return{ok:false,msg:'Negocio no encontrado.'};
    const cut=typeof hasWater==='function'&&!hasWater(biz.dist,false);
    if(cut&&!(biz.waterStock>0))return{ok:false,msg:'Sin agua de red. Abastece la reserva de agua potable para limpiar.'};
    if(cut)biz.waterStock--;
    const hasStation=!!(biz.equipment&&biz.equipment.estacion_limpieza)||(Array.isArray(biz.expansions)&&biz.expansions.includes('area_limpieza'));
    biz.cleanliness=100;
    biz.rep=Math.min(100,(biz.rep||50)+(hasStation?2:1));
    if(typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getPoops==='function'&&typeof ANIMALIA.cleanPoop==='function'){
      ANIMALIA.getPoops().filter(p0=>p0&&p0.bId&&(p0.bId===biz.bId||p0.bId===biz.id)).forEach(p0=>ANIMALIA.cleanPoop(p0.id,'Personal de limpieza'));
    }
    if(typeof adv==='function')adv(hasStation?10:20);
    S.e=Math.max(0,(S.e||50)-(hasStation?4:10));
    save();
    return{ok:true,msg:`🧹 Limpiaste ${biz.name} al 100%${hasStation?' con tu estación de saneamiento':''} (+reputación).`};
  },

  applyDailyHygiene(bz){
    if(!bz||bz.status!=='open')return{cleanliness:0,fine:0};
    if(!Number.isFinite(bz.cleanliness))bz.cleanliness=85;
    const trafficDirt=Math.min(10,Math.floor((bz._servedToday||0)/3));
    let delta=-(3+trafficDirt);
    const hasStation=!!(bz.equipment&&bz.equipment.estacion_limpieza)||(Array.isArray(bz.expansions)&&bz.expansions.includes('area_limpieza'));
    const cleaners=Array.isArray(bz.employees)?bz.employees.filter(em=>em&&em.role==='limpieza'&&!em.absentToday).length:0;
    if(cleaners>0)delta+=cleaners*(hasStation?26:18);
    else if(hasStation)delta+=6;
    bz.cleanliness=Math.max(0,Math.min(100,bz.cleanliness+delta));
    if(bz.owner!=='Jugador'&&bz.cleanliness<55){
      bz.cleanliness=Math.min(100,bz.cleanliness+24);
    }
    let fine=0;
    if(bz.cleanliness>=85)bz.rep=Math.min(100,(bz.rep||50)+1);
    else if(bz.cleanliness<40)bz.rep=Math.max(0,(bz.rep||50)-2);
    if(bz.cleanliness<25){
      fine=35;
      bz.cash-=fine;
      bz.sanitaryWarning=S.d||1;
      if(bz.owner==='Jugador'){
        const warnTxt=`Salud Pública multó a ${bz.name} con $${fine} por baja higiene (${Math.round(bz.cleanliness)}%). Limpia el local o contrata personal de limpieza.`;
        if(typeof msg==='function')msg('Salud Pública',warnTxt);
        if(typeof news==='function')news(warnTxt);
      }
    }
    return{cleanliness:bz.cleanliness,fine,cleaners,hasStation};
  },

  waterCapacity(biz){return biz.equipment?.deposito_agua?48:24},
  refillWater(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return 'Solo puedes abastecer tus locales.';
    const qty=Math.min(12,this.waterCapacity(biz)-(biz.waterStock||0));
    if(qty<=0)return 'La reserva de agua ya está llena.';
    if(S.m<qty)return `Necesitas $${qty} para el reparto de agua.`;
    S.m-=qty;biz.waterStock=(biz.waterStock||0)+qty;
    save();
    return `💧 Recibiste ${qty} unidades de agua en ${biz.name} (-$${qty}).`;
  },
  waterAction(biz){
    const max=this.waterCapacity(biz),stock=biz.waterStock||0;
    return {ic:'💧',lb:'Abastecer agua potable',sub:`Reserva ${stock}/${max} · reparto de hasta 12 unidades`,
      price:stock>=max?'Llena':'$'+Math.min(12,max-stock),stay:1,fn:()=>this.refillWater(biz.id)};
  },

  setEquipmentWorldPos(bizId,eqId,x,z,rot){
    const e=this.ensure(),biz=e.businesses[bizId];
    if(!biz)return{ok:false,msg:'Negocio no encontrado.'};
    biz.customFixturePos=biz.customFixturePos||{};
    biz.customFixturePos[eqId]={x:+Number(x).toFixed(2),z:+Number(z).toFixed(2),rot:Number.isFinite(rot)?rot%360:0};
    if(biz.owner==='Jugador')this.attachPlayerCounter(biz);
    save();
    return{ok:true,msg:`📐 ${BIZ_EQUIPMENT[eqId]?.n||eqId} ubicado en (${biz.customFixturePos[eqId].x}, ${biz.customFixturePos[eqId].z}) dentro de ${biz.name}.`};
  },

  // Verifica si el establecimiento cumple con todo su equipamiento obligatorio
  canOperate(biz){
    if(biz.status!=='open')return{ok:false,missing:[],reason:'Establecimiento cerrado.'};
    if(biz.tempClosedUntil>=S.d)return{ok:false,missing:[],reason:'Servicio suspendido temporalmente.'};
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
    biz.rep=Math.min(100,biz.rep+(expId==='remodelacion_local'||expId==='area_limpieza'?7:4));
    if(expId==='area_limpieza')biz.cleanliness=100;
    if(expId==='remodelacion_local'){biz.decor=biz.decor||{wc:'#f8fafc',fl:'marble'};biz.decor.wc='#f8fafc';biz.decor.fl='marble'}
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
    const supplyOrder={
      id:`supply_${S.d||1}_${biz.id}_${e.sequence.economic++}`,
      qty,dueD:S.d+conditions.deliveryDays,cost:total,sup:sup.n
    };
    biz.pendingOrders.push(supplyOrder);
    biz.register.expenses+=total;
    this.recordCycleStage(biz.id,'proveedor','connected',{supplier:sup.n,units:qty});
    this.recordCycleStage(biz.id,'cotizacion','connected',{unitCost:conditions.unitCost,transportFee:trans,total});
    this.recordCycleStage(biz.id,'pedido','connected',{orderId:supplyOrder.id,units:qty,dueDay:supplyOrder.dueD});
    this.recordCycleStage(biz.id,'pago','connected',{amount:total,payer:biz.owner,payee:sup.n});
    biz._dayPurchases=(biz._dayPurchases||0)+qty*conditions.unitCost;
    biz._dayTransport=(biz._dayTransport||0)+trans;
    this.recordTransfer({
      kind:'internal_authorized',from:biz.owner,fromAccount:biz.owner==='Jugador'?'efectivo_jugador':'caja_negocio',
      to:sup.n,toAccount:'proveedor',amount:total,reason:'pedido_de_mercancia',
      details:{businessId:biz.id,units:qty,goods:qty*conditions.unitCost,transport:trans}
    });
    if(typeof VEH_WORLD!=='undefined'&&typeof VEH_WORLD.dispatchLogisticsTruck==='function'){
      const shipment=VEH_WORLD.dispatchLogisticsTruck(bizId,qty,supplyOrder.id,supplyOrder.dueD);
      if(shipment.ok)supplyOrder.logisticsId=shipment.order.id;
    }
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

  openHiringDlg(bizId,notice=''){
    const biz=this.ensure().businesses[bizId];if(!biz||biz.owner!=='Jugador')return;
    const roles=BIZ_CATALOG[biz.type]?.rolesNeeded||['dependiente'];
    const candidates=this.allRealNpcs().filter(n=>{
      const x=n.x??n.px??0,z=n.z??n.pz??0;
      return !n.clerk&&distAt(x,z)===biz.dist&&
        !Object.values(this.ensure().businesses).some(b=>b.employees.some(em=>em.name===n.n))&&
        !n.settlement?.work;
    }).slice(0,8);
    const offers=[];
    for(const n of candidates)for(const role of roles.slice(0,2))offers.push({name:n.n,role,roleName:BIZ_EMP_ROLES[role]?.n||role,wage:BIZ_EMP_ROLES[role]?.wage||0});
    const html=`<div class="storefront"><div class="store-hero"><small>PERSONAL · ${esc(biz.name)}</small><strong>Contratar en ${esc(DINFO[biz.dist]?.n||biz.dist)}</strong><span>El personal cobra cada día y aumenta la capacidad de atención y limpieza.</span><div class="store-balances"><b>👥 Plantilla: ${biz.employees.length}</b><b>Candidatos: ${candidates.length}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-list">${offers.length?offers.map((of,i)=>`<div class="store-entry"><button type="button" class="store-product" data-hire-idx="${i}"><span class="store-icon" aria-hidden="true">👤</span><span class="store-copy"><strong>${esc(of.name)}</strong><small>${esc(of.roleName)}</small></span><span class="store-price">$${of.wage}/día</span></button></div>`).join(''):'<div class="store-notice">No hay candidatos libres en este distrito hoy.</div>'}</div>`
      +`<button type="button" class="store-back" data-hire-back>← Volver al negocio</button></div>`;
    show({n:'👥 Contratar personal',phone:1,o:()=>[]},'Selecciona a una persona del distrito.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-hire-idx]').forEach(btn=>btn.addEventListener('click',()=>{
      const of=offers[Number(btn.dataset.hireIdx)];if(!of)return;
      const msg=this.hireEmployee(bizId,of.role,of.name);toast(msg);this.openHiringDlg(bizId,msg);
    }));
    const back=document.querySelector('#dv [data-hire-back]');
    if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',bizId));
  },

  recordTransfer(transfer){
    const e=this.ensure();
    if(!Array.isArray(e.circulationLedger))e.circulationLedger=[];
    const amount=Number.isFinite(transfer.amount)?Math.max(0,transfer.amount):0;
    if(amount===0)return null;
    const record={
      id:`econ_${S.d||1}_${e.sequence.economic++}`,
      day:S.d||1,
      kind:transfer.kind||'internal_transfer',
      from:transfer.from||'desconocido',
      fromAccount:transfer.fromAccount||'cuenta_no_especificada',
      to:transfer.to||'desconocido',
      toAccount:transfer.toAccount||'cuenta_no_especificada',
      amount,reason:transfer.reason||'operacion',
      details:transfer.details||{}
    };
    e.circulationLedger.unshift(record);
    e.circulationLedger=e.circulationLedger.slice(0,2000);
    return record;
  },

  recordCycleStage(bizId,stage,status,evidence={}){
    const biz=this.ensure().businesses[bizId];
    if(!biz)return null;
    if(!Array.isArray(biz.cycleLedger))biz.cycleLedger=[];
    const record={
      id:`cycle_${S.d||1}_${biz.cycleSeq||(biz.cycleSeq=1)}_${stage}`,
      day:S.d||1,stage,status,
      evidence:JSON.parse(JSON.stringify(evidence||{}))
    };
    biz.cycleLedger.unshift(record);
    biz.cycleLedger=biz.cycleLedger.slice(0,500);
    return record;
  },

  auditEconomicCycles(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz)return{ok:false,msg:'Negocio no encontrado.',cycles:[]};
    const cat=BIZ_CATALOG[biz.type]||BIZ_CATALOG.colmado;
    const stages=[];
    const add=(stage,status,evidence)=>stages.push({stage,status,evidence});
    add('origen_demanda',typeof this.allRealNpcs==='function'&&this.allRealNpcs().length?'connected':'missing',
      {npcCount:typeof this.allRealNpcs==='function'?this.allRealNpcs().length:0});
    add('consumidor',Object.values(this.ensure().npcNeeds||{}).length?'connected':'missing',
      {needsTracked:Object.keys(this.ensure().npcNeeds||{}).length});
    add('capacidad_productiva',this.canOperate(biz).ok?'connected':'partial',
      {operation:this.canOperate(biz)});
    add('inventario',(biz.invStored||0)+(biz.invDisplayed||0)>0?'connected':'missing',
      {stored:biz.invStored||0,displayed:biz.invDisplayed||0});
    add('proveedor',!!this.ensure().suppliers[cat.supplier]?'connected':'missing',
      {supplier:this.ensure().suppliers[cat.supplier]?.n||cat.supplier});
    add('pedido',biz.pendingOrders?.length?'partial':'missing',
      {pending:biz.pendingOrders?.length||0});
    add('entrega',(biz.dailyLedger||[]).some(row=>row.purchases>0||row.transport>0)?'connected':'missing',
      {recent:biz.dailyLedger?.[0]||null});
    add('transaccion',(biz.register?.ledger||[]).some(row=>row.rev>0)?'connected':'missing',
      {sales:biz.register?.sales||0});
    add('pagos',(biz.circulationLedger||this.ensure().circulationLedger||[]).some(row=>row.details?.businessId===biz.id)?'connected':'missing',
      {owner:biz.owner,cash:biz.cash});
    add('residuos',Number.isFinite(biz.invExpired)&&biz.invExpired>=0?'connected':'missing',
      {expired:biz.invExpired||0,damaged:biz.invDamaged||0});
    if(biz.type==='taller_mec'){
      const vehicles=typeof VEH_WORLD!=='undefined'?Object.values(VEH_WORLD.ensure().units):[];
      const damaged=vehicles.filter(unit=>unit.damages?.length||Object.values(unit.components||{}).some(value=>value<85));
      add('desgaste_vehiculos',vehicles.length?'connected':'missing',{vehicleCount:vehicles.length});
      add('averias',damaged.length?'connected':'partial',{damagedCount:damaged.length});
      add('acceso_fisico',!!biz.bId?'connected':'missing',{buildingId:biz.bId});
      add('repuestos',(biz.invStored||0)>0?'connected':'missing',{parts:biz.invStored||0});
      add('orden_trabajo',vehicles.some(unit=>(unit.workOrders||[]).some(order=>order.bizId===biz.id))?'connected':'missing',{});
      add('reparacion',(biz.register?.ledger||[]).some(row=>row.service>0)?'connected':'missing',
        {serviceRevenue:biz.register?.serviceSales||0});
    }
    biz.cycleAudit={day:S.d||1,stages};
    return{ok:true,cycle:biz.type,bizId:biz.id,stages};
  },

  dailyLedger(biz){
    if(!biz||typeof biz!=='object')return null;
    const ledger=biz.register?.ledger?.[0]||null;
    return ledger&&Array.isArray(biz.dailyLedger)?biz.dailyLedger.find(row=>row.day===ledger.d)||null:null;
  },

  healthIndicators(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz)return null;
    const cat=BIZ_CATALOG[biz.type]||BIZ_CATALOG.colmado;
    const recent=(biz.register?.ledger||[]).slice(0,14);
    const positive=recent.filter(row=>row.net>0).length;
    const loss=recent.filter(row=>row.net<0).length;
    const revenue=recent.reduce((sum,row)=>sum+row.rev,0);
    const expenses=recent.reduce((sum,row)=>sum+row.exp,0);
    const debt=(biz.debtSupplier||0)+(biz.taxDue||0);
    const liquidity=biz.cash+(biz.safeCash||0)+(biz.bankCash||0);
    const supplyUnits=(biz.invStored||0)+(biz.invDisplayed||0);
    const demand=(biz.register?.ledger?.[0]?.potentialDemand||0);
    const productivity=biz.employees.length?Math.round(revenue/(biz.employees.length*Math.max(1,recent.length))):revenue;
    const dailyBurn=recent.length?expenses/recent.length:cat.rentDay;
    const survivalDays=dailyBurn>0?Math.floor(Math.max(0,liquidity)/dailyBurn):null;
    const debtRatio=liquidity+revenue>0?debt/(liquidity+revenue):debt>0?1:0;
    const risk=biz.status==='closed'||liquidity<0?'insolvente'
      :survivalDays!==null&&survivalDays<7?'alto'
      :loss>positive?'moderado':'bajo';
    biz.health={
      liquidity,liquidez:liquidity,rentabilidad:revenue-expenses,
      endeudamiento:debt,ratioEndeudamiento:+debtRatio.toFixed(3),
      abastecimiento:supplyUnits,coberturaInventario:biz.storageCap?+(supplyUnits/biz.storageCap).toFixed(3):0,
      demanda:demand,productividad:productivity,competitividad:biz.rep||0,
      risk,riesgo:risk,survivalDays,
      diasSupervivenciaEstimada:survivalDays
    };
    return biz.health;
  },

  preventClosure(bizId){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.status!=='open')return{ok:false,alternatives:[],reason:'negocio_no_operativo'};
    const health=this.healthIndicators(bizId);
    const alternatives=[];
    if(biz.pendingOrders.length)alternatives.push('reducir_compras');
    if(biz.priceMult>0.75)alternatives.push('modificar_precio');
    alternatives.push('negociar_proveedor','renegociar_alquiler','solicitar_financiacion','reestructurar_deudas');
    alternatives.push('modificar_horarios','promocionar','buscar_clientes','cambiar_productos');
    alternatives.push('compartir_gastos','solicitar_apoyo_socios','trasladar','vender_activos','suspender_temporalmente');
    const negotiationRequired=alternatives.filter(action=>
      ['negociar_proveedor','renegociar_alquiler','solicitar_financiacion',
        'reestructurar_deudas','compartir_gastos','solicitar_apoyo_socios'].includes(action));
    const executableAlternatives=alternatives.filter(action=>
      ['reducir_compras','modificar_precio','suspender_temporalmente'].includes(action)
      ||(biz.owner==='Jugador'&&['promocionar','buscar_clientes'].includes(action)));
    const blockedAlternatives=alternatives.filter(action=>
      !executableAlternatives.includes(action)&&!negotiationRequired.includes(action));
    return{ok:health.risk!=='insolvente',health,alternatives,executableAlternatives,
      blockedAlternatives,
      negotiationRequired,risk:health.risk};
  },

  executePreventiveAction(bizId,action){
    const biz=this.ensure().businesses[bizId];
    if(!biz)return{ok:false,msg:'Negocio no encontrado.'};
    const known=['reducir_compras','modificar_precio','negociar_proveedor','renegociar_alquiler','solicitar_financiacion','reestructurar_deudas','modificar_horarios','promocionar','buscar_clientes','cambiar_productos','compartir_gastos','solicitar_apoyo_socios','trasladar','vender_activos','suspender_temporalmente'];
    if(!known.includes(action))return{ok:false,msg:'Alternativa no autorizada.'};
    if(action==='reducir_compras'){
      const previous=biz.autoOrderLimit||18;
      const next=Math.min(previous,8);
      const applied=next<previous;
      biz.autoOrderLimit=next;
      biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
      biz.preventiveLog.unshift({day:S.d,action,applied:applied?1:0,
        reason:applied?'limite_aplicado':'limite_ya_reducido'});
      if(!applied)return{ok:false,msg:'Los próximos pedidos ya están limitados.',action};
      return{ok:true,msg:'El límite de los próximos pedidos automáticos se redujo; los pedidos ya pagados permanecen intactos.',action};
    }
    if(action==='modificar_precio'){
      const before=biz.basePriceMult||biz.priceMult||1;
      biz.basePriceMult=Math.max(.75,(biz.basePriceMult||biz.priceMult||1)-.05);
      const applied=biz.basePriceMult<before;
      biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
      biz.preventiveLog.unshift({day:S.d,action,applied:applied?1:0});
      if(!applied)return{ok:false,msg:'El precio base ya alcanzó el mínimo preventivo.',action};
      return{ok:true,msg:'Se redujo el precio base un 5% para preservar demanda verificable.',action};
    }
    if(action==='promocionar'||action==='buscar_clientes'){
      if(biz.owner!=='Jugador'){
        biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
        biz.preventiveLog.unshift({day:S.d,action,applied:0,reason:'requiere_campana_del_propietario'});
        return{ok:false,msg:'La promoción requiere una campaña del propietario y no puede usar los datos del jugador.',action};
      }
      if(typeof useData==='function'&&!useData(3)){
        biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
        biz.preventiveLog.unshift({day:S.d,action,applied:0,reason:'datos_insuficientes'});
        return{ok:false,msg:'No hay datos para promocionar.',action};
      }
      biz.promoUntil=S.d+3;
      biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
      biz.preventiveLog.unshift({day:S.d,action,applied:1});
      return{ok:true,msg:'Promoción registrada durante tres días; no crea caja ni inventario.',action};
    }
    if(action==='suspender_temporalmente'){
      biz.tempClosedUntil=S.d+3;
      biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
      biz.preventiveLog.unshift({day:S.d,action,applied:1});
      return{ok:true,msg:'Operación suspendida temporalmente tres días sin liquidar activos ni obligaciones.',action};
    }
    biz.preventiveLog=Array.isArray(biz.preventiveLog)?biz.preventiveLog:[];
    biz.preventiveLog.unshift({day:S.d,action,applied:0,reason:'negociacion_o_aprobacion_no_conectada'});
    return{ok:false,msg:`${action} requiere negociación o aprobación y todavía no tiene un ejecutor conectado.`,action};
  },

  createContract(type,from,to,terms={}){
    const e=this.ensure();
    if(!['abastecimiento','arrendamiento','empleo','financiacion','servicios','asociacion','compraventa','distribucion'].includes(type))return{ok:false,msg:'Tipo de contrato no soportado.'};
    if(!from||!to||typeof terms!=='object')return{ok:false,msg:'Origen, destinatario y términos reales requeridos.'};
    const contract={
      id:`contract_${S.d||1}_${e.sequence.contract++}`,type,from,to,terms:JSON.parse(JSON.stringify(terms)),
      status:'propuesto',createdDay:S.d||1,expiresDay:Number.isFinite(terms.expiresDay)?terms.expiresDay:(S.d||1)+7,
      history:[{day:S.d||1,action:'solicitud',actor:from}]
    };
    e.contracts.push(contract);
    e.contracts=e.contracts.slice(-500);
    return{ok:true,contract};
  },
  proposeContract(type,from,to,terms){return this.createContract(type,from,to,terms)},
  counterOffer(contractId,actor,terms){
    const contract=this.ensure().contracts.find(item=>item.id===contractId);
    if(!contract||contract.status!=='propuesto')return{ok:false,msg:'El contrato no admite contraoferta.'};
    contract.terms=Object.assign({},contract.terms,terms);
    contract.status='contraoferta';contract.history.push({day:S.d||1,action:'contraoferta',actor});
    return{ok:true,contract};
  },
  acceptContract(contractId,actor){
    const contract=this.ensure().contracts.find(item=>item.id===contractId);
    if(!contract||!['propuesto','contraoferta'].includes(contract.status))return{ok:false,msg:'Contrato no disponible.'};
    contract.status='aceptado';contract.acceptedBy=actor;contract.acceptedDay=S.d||1;
    contract.history.push({day:S.d||1,action:'aceptacion',actor});
    return{ok:true,contract};
  },
  rejectContract(contractId,actor,reason=''){
    const contract=this.ensure().contracts.find(item=>item.id===contractId);
    if(!contract||!['propuesto','contraoferta'].includes(contract.status))return{ok:false,msg:'Contrato no disponible.'};
    contract.status='rechazado';contract.history.push({day:S.d||1,action:'rechazo',actor,reason});
    return{ok:true,contract};
  },
  expireContracts(){
    const day=S.d||1;
    this.ensure().contracts.forEach(contract=>{
      if(contract.status==='propuesto'||contract.status==='contraoferta'){
        if(day>=contract.expiresDay){contract.status='vencido';contract.history.push({day,action:'vencimiento'});}
      }
    });
  },
  breachContract(contractId,reason=''){
    const contract=this.ensure().contracts.find(item=>item.id===contractId);
    if(!contract||contract.status!=='aceptado')return{ok:false,msg:'Solo se puede registrar incumplimiento de contratos aceptados.'};
    contract.status='incumplido';contract.breachReason=reason;contract.history.push({day:S.d||1,action:'incumplimiento',reason});
    return{ok:true,contract};
  },
  fulfillContract(contractId,actor,evidence={}){
    const contract=this.ensure().contracts.find(item=>item.id===contractId);
    if(!contract||contract.status!=='aceptado')return{ok:false,msg:'Solo se pueden completar contratos aceptados.'};
    if(actor!==contract.from&&actor!==contract.to)return{ok:false,msg:'Solo una parte del contrato puede registrar su cumplimiento.'};
    contract.status='cumplido';
    contract.completedDay=S.d||1;
    contract.evidence=Object.assign({},evidence);
    contract.history.push({day:S.d||1,action:'cumplimiento',actor,evidence:contract.evidence});
    return{ok:true,contract};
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

  placeUnemployed(targetName){
    const e=this.ensure();
    Object.values(e.labor||{}).filter(r=>r.status==='unemployed'&&S.d>r.unemployedSince
      &&(!targetName||r.name===targetName)).forEach(rec=>{
      const openings=Object.values(e.businesses).filter(b=>!b.ambientOnly&&b.owner!=='Jugador'&&b.status==='open'&&b.employees.length<2&&b.cash>80&&!(b.tempClosedUntil>=S.d)&&
        !b.employees.some(em=>em.name===rec.name)&&
        !(S.crim?.npcRecords?.[rec.name]?.offenses?.length&&['farmacia','centro_tech','oficina_adm'].includes(b.type)));
      const worker=this.allRealNpcs().find(n=>n.n===rec.name);
      const homeDistrict=worker?.settlement?.home?.district||
        (worker&&typeof distAt==='function'?distAt(worker.x||0,worker.z||0):'');
      openings.sort((a,b)=>{
        const score=biz=>{
          const role=BIZ_CATALOG[biz.type]?.rolesNeeded?.[0];
          const wage=BIZ_EMP_ROLES[role]?.wage||0;
          return Math.min(30,biz.cash/15)+wage-(biz.dist===homeDistrict?0:Math.round(wage*.18))+
            (rec.qualified&&['tecnico','administrador','encargado'].includes(role)?4:0);
        };
        return score(b)-score(a);
      });
      const opening=openings[0];
      if(!opening)return;
      const role=(BIZ_CATALOG[opening.type]?.rolesNeeded||[])[0];
      if(!role)return;
      const wage=BIZ_EMP_ROLES[role].wage;
      const proposal=this.proposeContract('empleo',opening.owner,rec.name,{
        businessId:opening.id,role,wage,expiresDay:S.d+7,reason:'plaza_real_disponible'
      });
      if(!proposal.ok)return;
      const accepted=this.acceptContract(proposal.contract.id,rec.name);
      if(!accepted.ok){this.rejectContract(proposal.contract.id,rec.name,accepted.msg);return}
      const placeholder=opening.employees.findIndex(em=>em.role===role&&em.name?.startsWith('Personal '));
      if(worker&&placeholder>=0){
        const [removed]=opening.employees.splice(placeholder,1);
        const previous=this.laborRecord(removed.name);
        if(previous.businessId===opening.id){
          previous.status='inactive';
          previous.businessId='';
        }
      }
      opening.employees.push({name:rec.name,role,wage,exp:rec.experience,productivity:1+rec.experience/300,morale:70,absentToday:0});
      rec.status='employed';rec.businessId=opening.id;
      this.syncNpcWork(rec.name,opening);
      this.fulfillContract(proposal.contract.id,opening.owner,{
        businessId:opening.id,role,wage,employee:rec.name
      });
      e.history.unshift(`Día ${S.d}: ${rec.name} consiguió trabajo en ${opening.name}.`);
    });
  },

  tradeBetweenBusinesses(){
    const e=this.ensure(),open=Object.values(e.businesses).filter(b=>!b.ambientOnly&&b.status==='open'&&!(b.tempClosedUntil>=S.d));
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

  initiateAutonomousSupplyContracts(){
    const e=this.ensure();
    const initiated=[];
    const day=S.d||1;
    Object.values(e.businesses).filter(bz=>!bz.ambientOnly&&bz.status==='open'&&bz.owner!=='Jugador').forEach(bz=>{
      const cat=BIZ_CATALOG[bz.type],supplier=e.suppliers[cat?.supplier];
      if(bz.tempClosedUntil>=S.d||!cat||!supplier||!supplier.active||bz.pendingOrders?.length)return;
      const stock=(bz.invStored||0)+(bz.invDisplayed||0);
      if(stock>=12)return;
      const qty=Math.max(5,Math.min(bz.autoOrderLimit||18,18-stock));
      const conditions=this.supplyConditions(bz);
      const total=qty*conditions.unitCost+conditions.transportFee;
      if((bz.cash||0)<total)return;
      const exists=e.contracts.some(contract=>contract.status==='propuesto'&&contract.type==='abastecimiento'
        &&contract.from===bz.owner&&contract.to===supplier.n&&contract.terms?.businessId===bz.id);
      if(exists)return;
      const proposal=this.proposeContract('abastecimiento',bz.owner,supplier.n,{
        businessId:bz.id,supplierId:supplier.id,qty,expiresDay:day+7,reason:'stock_bajo_real'
      });
      if(proposal.ok){
        initiated.push(proposal.contract);
        const accepted=this.acceptContract(proposal.contract.id,supplier.n);
        if(accepted.ok){
          this.orderSupplies(bz.id,qty);
        }else{
          this.rejectContract(proposal.contract.id,supplier.n,accepted.msg);
        }
        e.history.unshift(`Día ${day}: ${bz.owner} inició una propuesta real de abastecimiento a ${supplier.n}.`);
      }
    });
    e.history=e.history.slice(0,30);
    return initiated;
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
    newBiz.cash=candidate.savings;
    newBiz.initialCapital=newBiz.cash;
    candidate.savings=0;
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
    const closed=Object.values(e.businesses).filter(b=>b.status==='closed'&&b.owner!=='Jugador'&&BIZ_CATALOG[b.type]);
    if(!closed.length)return false;
    e.lastNpcFoundD=S.d||1;
    const biz=closed.sort((a,b)=>(a.closedD||0)-(b.closedD||0))[0];
    const cat=BIZ_CATALOG[biz.type];
    const recent=(biz.dailyLedger||[]).slice(0,7);
    const averageNet=recent.length?recent.reduce((sum,row)=>sum+(row.netProfit||0),0)/recent.length:0;
    const averageCustomers=recent.length?recent.reduce((sum,row)=>sum+(row.customers||0),0)/recent.length:0;
    const liabilities=Math.max(0,biz.debtSupplier||0)+Math.max(0,biz.taxDue||0);
    const inventory=(biz.invStored||0)+(biz.invDisplayed||0);
    const supplier=e.suppliers[cat.supplier];
    const conditions=supplier&&this.supplyConditions(biz);
    const transport=biz.expansions.includes('area_carga')
      ?Math.round((conditions?.transportFee||0)*.85):(conditions?.transportFee||0);
    const orderReserve=inventory<12&&conditions
      ?Math.max(5,biz.autoOrderLimit||18)*(conditions.unitCost||0)+transport:0;
    const maintenance=Object.keys(biz.equipment||{}).reduce((sum,id)=>
      sum+(BIZ_EQUIPMENT[id]?.maintDay||1),0);
    const operatingReserve=(cat.rentDay+maintenance)*7;
    const investment=250;
    const availableCash=(biz.cash||0)+investment-liabilities;
    let reason='';
    if((S.d||1)-(biz.closedD||S.d||1)<7)reason='periodo_de_cierre_menor_a_siete_dias';
    else if(recent.length<7)reason='historial_insuficiente';
    else if(averageNet<=0||averageCustomers<=0)reason='demanda_reciente_no_rentable';
    else if(liabilities>0)reason='obligaciones_pendientes';
    else if(!supplier||!supplier.active||!conditions)reason='proveedor_no_disponible';
    else if(availableCash<operatingReserve+orderReserve)reason='capital_insuficiente_para_reserva_y_abastecimiento';
    if(reason){
      e.history.unshift(`Día ${S.d}: No se reabrió ${biz.name}: ${reason}.`);
      return false;
    }
    const investor=this.allRealNpcs().find(n=>n.L&&n.L.m>=400&&!e.deceased?.[n.n]&&
      !Object.values(e.businesses).some(b=>b.owner===n.n&&b.status==='open'));
    if(!investor){
      e.history.unshift(`Día ${S.d}: No se reabrió ${biz.name}: no hay inversor disponible con $400.`);
      return false;
    }
    const oldOwner=biz.owner;
    investor.L.m-=investment;
    biz.owner=investor.n;
    biz.cash=(biz.cash||0)+investment;
    biz.status='open';
    biz.closedD=0;
    biz.consecutiveLossDays=0;
    biz.employees=(biz.employees||[]).filter(employee=>
      e.labor[employee.name]?.status==='employed'&&e.labor[employee.name]?.businessId===biz.id);
    this.syncBuildingOwner(biz);
    this.recordTransfer({kind:'capital_injection',from:investor.n,fromAccount:'efectivo_npc',
      to:biz.name,toAccount:'caja_negocio',amount:investment,reason:'inversion_reapertura',
      details:{businessId:biz.id,previousOwner:oldOwner}});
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

  vehicleNeedsRepair(unit){
    return!!(unit&&(unit.damages?.length||Object.values(unit.components||{}).some(value=>value<85)));
  },

  autoServiceDecisionSignature(npcName){
    const actor=this.allRealNpcs().find(person=>person.n===npcName);
    const needs=this.ensure().npcNeeds[npcName]||{};
    const housingDue=actor?.settlement?.home
      ?10+Math.min(5,typeof LIFE!=='undefined'?(LIFE.economicRecord(actor).householdArrears||0):0):0;
    const availableFunds=Math.max(0,(needs.budget??actor?.L?.m??0)-housingDue);
    const vehicles=typeof VEH_WORLD!=='undefined'
      ?Object.values(VEH_WORLD.ensure().units).filter(unit=>
        unit.owner===npcName&&this.vehicleNeedsRepair(unit))
      :[];
    const vehicle=vehicles[0]||null;
    const workshops=Object.values(this.ensure().businesses)
      .filter(biz=>biz.type==='taller_mec'&&!biz.ambientOnly)
      .map(biz=>{
        const operation=biz.status==='open'?this.canOperate(biz):{ok:false,reason:'taller_cerrado'};
        const quote=vehicle&&operation.ok&&typeof VEH_WORLD!=='undefined'
          &&typeof VEH_WORLD.quoteRepair==='function'
          ?VEH_WORLD.quoteRepair(vehicle.id,biz.id):null;
        const funded=!!(quote?.ok&&availableFunds>=quote.cost);
        return[biz.id,biz.status,((biz.invStored||0)+(biz.invDisplayed||0))>0,
          (biz.employees||[]).some(employee=>!employee.absentToday),
          operation.ok,operation.reason||'',quote?.ok||false,quote?.reason||'',funded];
      });
    return JSON.stringify({
      vehicles:vehicles.map(unit=>[unit.id,(unit.damages||[]).slice().sort()]),
      workshops
    });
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
        auto_serv:0,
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
    const serviceVehicle=needKey==='auto_serv'&&typeof VEH_WORLD!=='undefined'
      ?Object.values(VEH_WORLD.ensure().units).find(unit=>
        unit.owner===npcName&&this.vehicleNeedsRepair(unit)):null;
    if(needKey==='auto_serv'&&!serviceVehicle)return null;
    const candidates=Object.values(e.businesses).filter(bz=>{
      if(bz.ambientOnly||bz.status!=='open')return false;
      const cat=BIZ_CATALOG[bz.type];
      if(!cat)return false;
      if(needKey==='auto_serv'&&bz.type!=='taller_mec')return false;
      if(bz.invStored+bz.invDisplayed<1)return false;
      if(needKey==='agua'||needKey==='bebidas')return cat.needsServed.includes('bebidas')&&(bz.waterStock||0)>0;
      return cat.needsServed.includes(needKey);
    });
    if(!candidates.length)return null;

    let best=null,bestScore=-999;
    candidates.forEach(bz=>{
      const cat=BIZ_CATALOG[bz.type];
      const quote=needKey==='auto_serv'&&typeof VEH_WORLD.quoteRepair==='function'
        ?VEH_WORLD.quoteRepair(serviceVehicle.id,bz.id):null;
      if(needKey==='auto_serv'&&!quote?.ok){
        bz.stats.lostNoEquip++;
        return;
      }
      const price=quote?quote.cost:Math.max(1,Math.round(cat.basePrice*bz.priceMult*PM));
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
      if(score>bestScore){bestScore=score;best={bz,price,score,quote}}
    });
    return best;
  },

  // Procesa una compra real de un NPC en un negocio elegido
  executeNpcPurchase(npcName,needKey,chosen){
    const {bz,price}=chosen;
    if(bz.tempClosedUntil>=S.d)return{ok:false,reason:'suspendido'};
    if(needKey==='auto_serv'&&bz.type==='taller_mec'){
      const vehicles=typeof VEH_WORLD!=='undefined'?Object.values(VEH_WORLD.ensure().units).filter(unit=>unit.owner===npcName):[];
      const vehicle=vehicles.find(unit=>this.vehicleNeedsRepair(unit));
      if(!vehicle)return{ok:false,reason:'sin_averia_detectada'};
      if(bz.status!=='open')return{ok:false,reason:'taller_cerrado'};
      const operation=this.canOperate(bz);
      if(!operation.ok)return{ok:false,reason:'taller_no_operativo',msg:operation.reason};
      if(bz.invStored+bz.invDisplayed<1)return{ok:false,reason:'sin_repuestos'};
      if(typeof VEH_WORLD==='undefined'||typeof VEH_WORLD.quoteRepair!=='function'
        ||typeof VEH_WORLD.repairUnit!=='function')return{ok:false,reason:'sistema_taller_no_disponible'};
      if(!Array.isArray(vehicle.workOrders))vehicle.workOrders=[];
      const actor=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).find(person=>person.n===npcName);
      if(!bz.employees.some(employee=>!employee.absentToday)&&bz.owner!==npcName)return{ok:false,reason:'sin_mecanico_disponible'};
      if(!actor||!actor.L||!Number.isFinite(actor.L.m))return{ok:false,reason:'propietario_no_disponible'};
      const quote=VEH_WORLD.quoteRepair(vehicle.id,bz.id);
      if(!quote.ok)return{ok:false,reason:quote.reason||'cotizacion_rechazada',msg:quote.msg};
      if(actor.L.m<quote.cost)return{ok:false,reason:'sin_dinero_reparacion',cost:quote.cost};
      let contract=null;
      if(bz.owner!==npcName){
        const proposal=this.proposeContract('servicios',npcName,bz.owner,{
          businessId:bz.id,vehicleId:vehicle.id,cost:quote.cost,expiresDay:S.d||1
        });
        if(!proposal.ok)return{ok:false,reason:'contrato_no_disponible',msg:proposal.msg};
        contract=proposal.contract;
        const accepted=this.acceptContract(contract.id,bz.owner);
        if(!accepted.ok){
          this.rejectContract(contract.id,npcName,accepted.msg);
          return{ok:false,reason:'contrato_rechazado',msg:accepted.msg};
        }
      }
      const result=VEH_WORLD.repairUnit(vehicle.id,bz.id);
      if(!result.ok){
        if(contract)this.breachContract(contract.id,result.msg||result.reason||'reparacion_rechazada');
        return result;
      }
      const customer=bz.owner!==npcName;
      if(customer){
        actor.L.m-=result.cost;
        bz.cash+=result.cost;
        this.recordTransfer({kind:'servicio_real',from:npcName,fromAccount:'efectivo_npc',
          to:bz.owner,toAccount:'caja_taller',amount:result.cost,
          details:{businessId:bz.id,vehicleId:vehicle.id,need:'auto_serv',repair:true}});
      }
      bz.invStored>0?bz.invStored--:bz.invDisplayed--;
      if(contract)this.fulfillContract(contract.id,bz.owner,{vehicleId:vehicle.id,cost:result.cost});
      vehicle.workOrders.unshift({day:S.d,bizId:bz.id,status:'completada',cost:result.cost,
        paid:customer?result.cost:0,vehicleId:vehicle.id});
      vehicle.workOrders=vehicle.workOrders.slice(0,20);
      if(customer){
        bz.register.serviceSales=(bz.register.serviceSales||0)+result.cost;
        bz.register.sales=(bz.register.sales||0)+result.cost;
        bz.register.cashIn=(bz.register.cashIn||0)+result.cost;
        bz.stats.totalSales=(bz.stats.totalSales||0)+result.cost;
        bz.stats.customersServed=(bz.stats.customersServed||0)+1;
        bz.recentCustomers=bz.recentCustomers||[];
        bz.recentCustomers.unshift({name:npcName,need:'auto_serv',day:S.d,price:result.cost,vehicleId:vehicle.id});
        bz.recentCustomers=bz.recentCustomers.slice(0,6);
      }
      this.recordCycleStage(bz.id,'orden_trabajo','connected',{
        vehicleId:vehicle.id,owner:npcName,paid:customer?result.cost:0});
      this.recordCycleStage(bz.id,'reparacion','connected',{vehicleId:vehicle.id,cost:result.cost});
      this.recordCycleStage(bz.id,'consumo_final','connected',{vehicleId:vehicle.id,components:'100%'});
      return{ok:true,price:customer?result.cost:0,quotedPrice:result.cost,
        bizId:bz.id,service:'repair',vehicleId:vehicle.id,contractId:contract?.id||''};
    }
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
    this.recordTransfer({kind:'consumo_real',from:npcName,fromAccount:'efectivo_npc',to:bz.name,
      toAccount:'caja_registradora',amount:price,reason:`compra_${needKey}`,
      details:{businessId:bz.id,need:needKey}});
    return{ok:true,price,bizId:bz.id};
  },

  // ---------- Ciclo Diario Autónomo de Toda la Economía Comercial ----------
  dailyTick(){
    const e=this.ensure();
    if(e.lastDailyD===S.d)return;
    e.lastDailyD=S.d;
    this.expireContracts();

    this.syncLabor();
    this.placeUnemployed();
    this.tradeBetweenBusinesses();
    this.initiateAutonomousSupplyContracts();
    this.updatePlayerCareer();

    const allBiz=Object.values(e.businesses).filter(b=>!b.ambientOnly);
    const expiredBefore=new Map(allBiz.map(b=>[b.id,b.invExpired||0]));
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
      bz._cashBefore=bz.cash;
      bz._dayPurchases=0;
      bz._dayTransport=0;
      bz._daySalaries=0;
      bz._potentialDemand=0;
      bz.queue=bz.queue.filter(entry=>S.d-entry.sinceD<=2);
      if(bz.status!=='open'||bz.tempClosedUntil>=S.d)return;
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
      bz.pendingOrders.forEach((ord,index)=>{
        if(!ord.id)ord.id=`legacy_supply_${bz.id}_${ord.dueD}_${ord.qty}_${index}`;
        if(typeof VEH_WORLD!=='undefined'&&typeof VEH_WORLD.ensure==='function'){
          const legacyShipment=VEH_WORLD.ensure().logistics.find(shipment=>
            shipment.bizId===bz.id&&shipment.status==='en_ruta'&&!shipment.supplyOrderId
            &&shipment.qty<=ord.qty&&shipment.dispatchedD<=S.d&&ord.dueD>=shipment.dispatchedD);
          if(legacyShipment){
            legacyShipment.supplyOrderId=ord.id;
            legacyShipment.dueD=ord.dueD;
            ord.logisticsId=legacyShipment.id;
          }
        }
        if(S.d>=ord.dueD){
          bz.invStored=Math.min(bz.storageCap,bz.invStored+ord.qty);
          const supplyContract=e.contracts.find(contract=>contract.status==='aceptado'
            &&contract.type==='abastecimiento'&&contract.terms?.businessId===bz.id
            &&contract.terms?.supplierId===BIZ_CATALOG[bz.type]?.supplier
            &&contract.terms?.qty===ord.qty);
          if(supplyContract){
            this.fulfillContract(supplyContract.id,supplyContract.to,{
              orderId:ord.id,units:ord.qty,supplier:supplyContract.to
            });
          }
          this.recordCycleStage(bz.id,'recepcion','connected',{orderId:ord.id,units:ord.qty,supplier:ord.sup});
          this.recordCycleStage(bz.id,'reposicion','connected',{inventoryStored:bz.invStored});
          if(BIZ_CATALOG[bz.type].needsServed.includes('bebidas'))bz.waterStock=Math.min(this.waterCapacity(bz),(bz.waterStock||0)+Math.ceil(ord.qty*.5));
        }else still.push(ord);
      });
      bz.pendingOrders=still;
      this.restockDisplay(bz);

      // Auto-abastecimiento para negocios propiedad de NPCs
      if(bz.owner!=='Jugador'&&bz.invStored+bz.invDisplayed<12&&!bz.pendingOrders.length){
        this.recordCycleStage(bz.id,'stock_bajo','connected',{stored:bz.invStored,displayed:bz.invDisplayed});
        this.recordCycleStage(bz.id,'demanda_futura','connected',{recentDemand:(bz.register?.ledger?.[0]?.served||0),potentialDemand:(bz.register?.ledger?.[0]?.potentialDemand||0)});
        this.orderSupplies(bz.id,bz.autoOrderLimit||18);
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
          bz._daySalaries=(bz._daySalaries||0)+paid;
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
      const needsRepair=typeof VEH_WORLD!=='undefined'
        &&Object.values(VEH_WORLD.ensure().units).some(unit=>
          unit.owner===npc.n&&this.vehicleNeedsRepair(unit));
      nd.auto_serv=needsRepair?Math.max(55,nd.auto_serv||0):0;
      if(!needsRepair)delete nd.lastAutoServiceAttempt;
      nd.farmacia=Math.min(100,nd.farmacia+6);
      nd.ropa=Math.min(100,nd.ropa+5);

      // Elegir hasta 2 necesidades urgentes (>=55) por NPC al día
      const urgency=k=>{
        const bodily=k==='alimentos'||k==='comida_prep'?Math.max(0,100-(npc.L?.h??100)):
          k==='agua'||k==='bebidas'?Math.max(0,100-(npc.L?.thirst??100)):0;
        return Math.max(nd[k]||0,bodily);
      };
      const priority=k=>{
        const critical=(k==='alimentos'||k==='comida_prep')&&(npc.L?.h??100)<25
          ||(k==='agua'||k==='bebidas')&&(npc.L?.thirst??100)<25;
        if(critical)return 2000+urgency(k);
        if(k==='auto_serv'&&needsRepair)return 1000+urgency(k);
        return urgency(k);
      };
      const urgent=[...needKeys,'agua'].filter(k=>urgency(k)>=55)
        .sort((a,b)=>priority(b)-priority(a)).slice(0,2);
      urgent.forEach(nk=>{
        if(nk==='auto_serv'){
          const signature=this.autoServiceDecisionSignature(npc.n);
          if(nd.lastAutoServiceAttempt?.signature===signature)return;
          nd.lastAutoServiceAttempt={day:S.d||1,signature};
        }
        if(typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.claimDailyIntent==='function'){
          const family={
            alimentos:'food',comida_prep:'food',bebidas:'water',agua:'water',
            higiene:'hygiene',ropa:'clothing',farmacia:'health'
          }[nk]||nk;
          if(!NPC_MIND.claimDailyIntent(npc.n,`biz:${nk}`,family,'biz_eco',S.d||1))return;
        }
        const essential=['alimentos','comida_prep','agua','bebidas'].includes(nk);
        const critical=essential&&(npc.L?.h<25||npc.L?.thirst<25);
        const housingDue=npc.settlement?.home?10+
          Math.min(5,typeof LIFE!=='undefined'?(LIFE.economicRecord(npc.n).householdArrears||0):0):0;
        // Cuatro días de impago provocan el desalojo. El hambre y la sed críticas tienen prioridad.
        const spendable=critical?nd.budget:Math.max(0,nd.budget-4*housingDue);
        const chosen=this.chooseBusinessForNeed(npc.n,nk,nd.dist,spendable);
        if(!chosen){if(nk==='agua')nd.waterShortageDays=(nd.waterShortageDays||0)+1;return}
        chosen.bz._potentialDemand=(chosen.bz._potentialDemand||0)+1;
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
          if(nk==='auto_serv')delete nd.lastAutoServiceAttempt;
          allBiz.forEach(b=>{b.queue=b.queue.filter(entry=>entry.name!==npc.n)});
          if(chosen.bz.dist!==nd.dist){
            nd.lastTravel={day:S.d,from:nd.dist,to:chosen.bz.dist,purpose:nk};
            if(typeof WORLD_EXP!=='undefined')WORLD_EXP.moveNpcToRegion(npc.n,chosen.bz.dist);
          }
          nd[nk]=Math.max(0,nd[nk]-55);
          nd.budget=Math.max(0,nd.budget-res.price);
          // Repairs settle directly in executeNpcPurchase.
          if(res.service!=='repair'&&npc.L&&Number.isFinite(npc.L.m))npc.L.m=Math.max(0,npc.L.m-res.price);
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
      if((bz.tempClosedUntil||0)>=S.d){
        bz._dayRev=0;
        bz._dayExp=0;
        bz._dayPurchases=0;
        bz._dayTransport=0;
        bz._daySalaries=0;
        return;
      }
      const cat=BIZ_CATALOG[bz.type];
      const maint=Math.max(1,Math.round(Object.keys(bz.equipment).reduce((s,id)=>s+((BIZ_EQUIPMENT[id]?.maintDay)||1),0)*economicScale('maintenance')));
      const elecCost=Math.max(1,Math.round((bz.powerUsed/1000)*3*economicScale('electricity')));
      const rent=Math.max(1,Math.round((cat.rentDay+(bz.extraDailyRent||0))*economicScale('rent')));
      const internet=0,water=0,taxes=0,interest=0;
      const opExp=bz._dayExp+maint+elecCost+rent+internet+water+taxes+interest;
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

      // Higiene diaria, personal de limpieza e inspección de Salud Pública
      this.applyDailyHygiene(bz);

      const purchases=bz._dayPurchases||0;
      const transport=bz._dayTransport||0;
      const spoilage=(bz.invExpired||0)-(expiredBefore.get(bz.id)||0);
      const net=bz._dayRev-(opExp+purchases+transport);
      const owner=npcs.find(n=>n.n===bz.owner&&n.L);
      const draw=owner&&net>0?Math.min(Math.floor(net*.35),Math.max(0,Math.floor(bz.cash-150))):0;
      if(draw>0){bz.cash-=draw;owner.L.m=Math.max(0,(owner.L.m||0)+draw)}
      bz.register.ledger.unshift({d:S.d,rev:bz._dayRev,exp:opExp+purchases+transport,net,draw,served:bz._servedToday,potentialDemand:bz._potentialDemand||0});
      bz.register.ledger=bz.register.ledger.slice(0,14);
      const initialCapital=bz.initialCapital||0;
      const daily={
        day:S.d,initialCapital,cashBefore:Number.isFinite(bz._cashBefore)?bz._cashBefore:initialCapital,bank:bz.bankCash||0,
        sales:bz._dayRev,customers:bz._servedToday,potentialDemand:bz._potentialDemand||0,
        purchases,transport,salaries:bz._daySalaries||0,rent:rent,electricity:elecCost,
        water, internet,taxes,maintenance:maint,debt:bz.debtSupplier||0,interest,
        spoilage:Math.max(0,spoilage),netProfit:net,
        inventoryStored:bz.invStored||0,inventoryDisplayed:bz.invDisplayed||0,
        capacity:{employees:bz.employees.length,staff:bz._servedToday,storage:bz.storageCap,display:bz.displayCap},
        closeReason:'',cashAfter:bz.cash
      };
      if(!Array.isArray(bz.dailyLedger))bz.dailyLedger=[];
      bz.dailyLedger.unshift(daily);bz.dailyLedger=bz.dailyLedger.slice(0,365);

      if(net<0)bz.consecutiveLossDays++;
      else bz.consecutiveLossDays=0;

      if(S._economicLab?.disableSuspension!==true&&bz.owner!=='Jugador'&&bz.cash>=0&&net<0&&bz._servedToday===0&&bz.consecutiveLossDays>=2&&(bz.tempClosedUntil||0)<S.d){
        bz.tempClosedUntil=S.d+3;
        bz.autoOrderLimit=Math.min(bz.autoOrderLimit||18,8);
        e.history.unshift(`Día ${S.d}: ${bz.name} suspendió operaciones tres días por cero ventas, redujo pedidos futuros y conservó activos y obligaciones.`);
      }

      // Cierre por pérdidas sostenidas y falta de capital
      if(bz.consecutiveLossDays>=4&&bz.cash<-50){
        if(typeof STRATEGIC_NPC!=='undefined'){
          STRATEGIC_NPC.evaluateBusinessBeforeClosure(bz);
        }
        bz.status='closed';
        bz.closedD=S.d;
        bz.closeReason=`pérdidas netas ${bz.consecutiveLossDays} días consecutivos y caja ${bz.cash} por debajo de -50`;
        if(bz.dailyLedger?.[0])bz.dailyLedger[0].closeReason=bz.closeReason;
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
    if(biz.decor){
      if(biz.decor.wc)building.int.wc=biz.decor.wc;
      if(biz.decor.fl)building.int.fl=biz.decor.fl;
    }
    if(!Number.isFinite(biz.cleanliness))biz.cleanliness=85;
    if(!Number.isFinite(biz.baseBuildingH))biz.baseBuildingH=building.h;
    building.h=biz.baseBuildingH+(biz.expansions.includes('segundo_nivel')?2.3:0);
    if(typeof WSD!=='undefined'&&WSD.entities?.[building.wsdId])WSD.entities[building.wsdId].h=building.h;
    if(S.spatial?.customBuildings?.[building.wsdId])S.spatial.customBuildings[building.wsdId].h=building.h;
    building.o=()=>[[`🏪 Gestionar ${biz.name}`,()=>{this.openLocalDlg(biz.id);return ''}]];
    let counter=building.int.st.find(s=>s.businessId===biz.id);
    if(!counter&&biz.bId==='mybiz')counter=building.int.st.find(s=>s.k==='counter');
    // Un mostrador atendido conserva su catálogo y su vendedor.
    if(!counter&&building.int.st.some(s=>s.seller))return this.syncPlayerEquipment(biz,building);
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
    const tabletopBizMap={terminal_pago:'pos_terminal',computadora:'pos_terminal',impresora:'impresora_mesa',cafetera:'cafetera_pro'};
    if(typeof SURFACE_SYS!=='undefined'){
      counter._surfaceBound=0;
      const defaults=[];
      if(biz.equipment&&biz.equipment.caja_reg)defaults.push('caja_registradora');
      Object.keys(biz.equipment||{}).forEach(eqId=>{
        const mapped=tabletopBizMap[eqId];
        if(mapped&&!defaults.includes(mapped))defaults.push(mapped);
      });
      if(!defaults.length)defaults.push('caja_registradora','libreta_cuentas');
      SURFACE_SYS.bindSurface(counter,'negocio',defaults);
    }
    return this.syncPlayerEquipment(biz,building);
  },

  syncPlayerEquipment(biz,building){
    if(typeof ST!=='undefined'){
      for(let i=ST.length-1;i>=0;i--)if(ST[i].businessFixture===biz.id&&!ST[i].businessSystem&&ST[i].b===building)ST.splice(i,1);
    }
    building.int.st=building.int.st.filter(s=>s.businessFixture!==biz.id||s.businessSystem);
    // Equipos de sobremesa (terminal_pago, computadora, impresora, caja_reg) se montan en el mostrador/mesa en vez de ocupar suelo
    const eqVisual={
      deposito_agua:{k:'cisterna',w:.82,d:.82,h:1.25,c:'#0284c7',sol:1},
      inversor_biz:{k:'inverter',w:.72,d:.52,h:1.08,c:'#0f766e',sol:1},
      camaras:{k:'camera',w:.42,d:.42,h:2.1,c:'#1e293b',sol:0},
      alarma:{k:'alarm',w:.45,d:.32,h:1.6,c:'#dc2626',sol:0},
      puerta_seguridad:{k:'alarm',w:.42,d:.32,h:1.4,c:'#334155',sol:0},
      estacion_limpieza:{k:'cleaning_station',w:.62,d:.52,h:1.15,c:'#0ea5e9',sol:1},
      almacen_basico:{k:'shelf',w:1.25,d:.85,h:.95,c:'#b7794c',sol:1},
      estanterias:{k:'shelf',w:1.05,d:.55,h:1.65,c:'#92400e',sol:1},
      estanterias_pesadas:{k:'shelf',w:1.2,d:.7,h:1.85,c:'#475569',sol:1},
      iluminacion_led:{k:'lamp',w:.45,d:.45,h:1.75,c:'#fef08a',sol:0},
      extintores:{k:'extinguisher',w:.38,d:.38,h:.92,c:'#dc2626',sol:0},
      aire_ac:{k:'ac_unit',w:.95,d:.4,h:1.8,c:'#f8fafc',sol:0},
      abanico:{k:'fan',w:.55,d:.55,h:1.35,c:'#cbd5e1',sol:1},
      caja_fuerte:{k:'vault',w:.72,d:.62,h:1.05,c:'#475569',sol:1},
      nevera_exh:{k:'fridge',w:.88,d:.72,h:1.65,c:'#a9d5e5',sol:1},
      congelador:{k:'fridge',w:.95,d:.75,h:1.05,c:'#bae6fd',sol:1},
      cuarto_frio:{k:'fridge',w:1.1,d:.82,h:1.95,c:'#0284c7',sol:1},
      vitrinas:{k:'vitrina',w:1.1,d:.65,h:1.15,c:'#38bdf8',sol:1},
      cocina:{k:'stove',w:.9,d:.72,h:.95,c:'#94a3b8',sol:1},
      freidora_ind:{k:'stove',w:.8,d:.68,h:.95,c:'#64748b',sol:1},
      campana:{k:'ac_unit',w:1.0,d:.55,h:2.05,c:'#cbd5e1',sol:0},
      mesa_prep:{k:'table',w:1.1,d:.68,h:.88,c:'#cbd5e1',sol:1},
      balanza:{k:'register',w:.55,d:.45,h:.75,c:'#94a3b8',sol:0},
      servidores:{k:'server',w:.75,d:.6,h:1.65,c:'#1e293b',sol:1},
      compresor:{k:'compressor',w:.75,d:.58,h:.92,c:'#dc2626',sol:1},
      soldadura:{k:'compressor',w:.68,d:.55,h:.8,c:'#f59e0b',sol:1},
      elevador:{k:'carlift',w:1.6,d:1.0,h:1.0,c:'#b91c1c',sol:1},
      herramientas_pro:{k:'bench',w:1.1,d:.65,h:.92,c:'#475569',sol:1},
      diag_auto:{k:'desk',w:.85,d:.6,h:1.05,c:'#1e3a8a',sol:1},
      diag_tech:{k:'desk',w:.95,d:.62,h:1.05,c:'#0f172a',sol:1}
    };
    const toPlace=Object.keys(biz.equipment||{}).filter(id=>!['mostrador','caja_reg','terminal_pago','computadora','impresora','facturacion'].includes(id));
    if(Array.isArray(biz.expansions)){
      if(biz.expansions.includes('respaldo_inversor')&&!toPlace.includes('inversor_biz'))toPlace.push('inversor_biz');
      if(biz.expansions.includes('sistema_seguridad')){
        if(!toPlace.includes('camaras'))toPlace.push('camaras');
        if(!toPlace.includes('alarma'))toPlace.push('alarma');
      }
      if(biz.expansions.includes('area_limpieza')&&!toPlace.includes('estacion_limpieza'))toPlace.push('estacion_limpieza');
    }
    const hw=Math.max(1.8,(building.w||6)/2-.55),hd=Math.max(1.2,(building.d||4)/2-.55);
    const slots=[
      [-hw,-hd+.15],[hw,-hd+.15],[-hw,0],[hw,0],[-hw,hd-.45],[hw,hd-.45],
      [-hw*.52,-hd+.15],[hw*.52,-hd+.15],[-hw*.52,hd-.45],[hw*.52,hd-.45],
      [0,-hd+.15],[-hw*.75,-hd*.35],[hw*.75,-hd*.35],[-hw*.75,hd*.35],[hw*.75,hd*.35]
    ];
    toPlace.forEach((id,index)=>{
      const eq=BIZ_EQUIPMENT[id];if(!eq)return;
      const customPos=biz.customFixturePos&&biz.customFixturePos[id];
      const sl=slots[index%slots.length];
      const fx=customPos&&Number.isFinite(customPos.x)?customPos.x:+(building.x+sl[0]).toFixed(2);
      const fz=customPos&&Number.isFinite(customPos.z)?customPos.z:+(building.z+sl[1]).toFixed(2);
      const swapped=customPos&&(customPos.rot===90||customPos.rot===270);
      if(id==='mesa_negocio'){
        const tw=swapped?.72:1.4,td=swapped?1.4:.72;
        const tbl={businessFixture:biz.id,fixtureEqId:id,b:building,k:'mesa_negocio',n:eq.n,
          x:fx,z:fz,w:tw,d:td,h:1.0,c:'#78350f',sol:1,surfaceVariant:'negocio',surfaceSlots:3,
          o:()=>[
            ...(typeof PHYS!=='undefined'?[['📐 Mover libremente en 3D',()=>{PHYS.startDecorPlace(biz.bId,id,eq.n,'#78350f','mesa_negocio',tw,td,1.0,{bizId:biz.id,bizEqId:id,ignoreUid:`biz_${biz.id}_${id}`});return ''}]]:[]),
            ['🏪 Gestionar local',()=>{this.openLocalDlg(biz.id);return ''}]
          ]};
        tbl.placedUid=`biz_${biz.id}_${id}`;
        if(typeof SURFACE_SYS!=='undefined')SURFACE_SYS.bindSurface(tbl,'negocio',['vitrina_mesa','balanza']);
        building.int.st.push(tbl);
        if(typeof ST!=='undefined')ST.push(tbl);
        return;
      }
      const vis=eqVisual[id]||{k:'shelf',w:.78,d:.58,h:1.15,c:'#b18a54',sol:0};
      const vw=swapped?vis.d:vis.w,vd=swapped?vis.w:vis.d;
      const fixture={
        businessFixture:biz.id,fixtureEqId:id,placedUid:`biz_${biz.id}_${id}`,b:building,k:vis.k,n:eq.n,
        i:`Equipo instalado en ${biz.name} (${eq.powerW}W · durabilidad ${biz.equipment[id]?.durability??100}%).`,
        x:fx,z:fz,w:vw,d:vd,h:vis.h,c:vis.c,sol:0,
        o:()=>[
          ...(id==='estacion_limpieza'?[[`🧹 Limpiar ${biz.name} (limpieza ${biz.cleanliness||85}%)`,()=>this.cleanBusiness(biz.id).msg]]:[]),
          ...(id==='deposito_agua'?[[`💧 Reponer agua (${biz.waterStock||0}/48)`,()=>this.refillWater(biz.id)]]:[]),
          ...(id==='inversor_biz'?[['🔋 Estado del Inversor Comercial',()=>`🔋 Inversor activo en ${biz.name}: el local mantiene electricidad incluso durante apagones.`]]:[]),
          ...(id==='camaras'||id==='alarma'||id==='puerta_seguridad'?[[`🛡️ Seguridad del local (${this.securityScore(biz)}/100)`,()=>`🛡️ Nivel de seguridad en ${biz.name}: ${this.securityScore(biz)}/100.`]]:[]),
          ...(typeof PHYS!=='undefined'?[[`📐 Mover ${eq.n} libremente en 3D`,()=>{PHYS.startDecorPlace(biz.bId,id,eq.n,vis.c,vis.k,vw,vd,vis.h,{bizId:biz.id,bizEqId:id,ignoreUid:`biz_${biz.id}_${id}`});return ''}]]:[]),
          [`⚙️ Abrir equipamiento de ${biz.name}`,()=>{this.openManagerDlg('equip',biz.id);return ''}]
        ]
      };
      building.int.st.push(fixture);
      if(typeof ST!=='undefined')ST.push(fixture);
    });
    return building;
  },

  // Equipamiento físico de todos los comercios registrados, conectado a su inventario real.
  syncBusinessFixtures(){
    if(typeof B==='undefined'||typeof CRIM==='undefined')return;
    const records=this.ensure().businesses;
    const isResidenceBuilding=b=>{
      if(!b||!b.int)return false;
      const bid=String(b.int.id||'');
      const lbl=`${b.n||''} ${bid}`.toLowerCase();
      return b.sty==='home'
        ||/^(cuarto|pension_palma|casa_|apto_|torres_sur|cabana_|npc_home_)/.test(bid)
        ||/casa de cuartos|pensi[oó]n|residencial|vivienda|apartamento|caba[ñn]a/i.test(lbl);
    };
    const isBarberLabel=lbl=>/barber[ií]a|peluquer[ií]a|sal[oó]n\s+de\s+belleza|(?:^|[^a-z0-9áéíóúñ])barber(?:$|[^a-z0-9áéíóúñ])/.test(lbl)&&!/panader/.test(lbl);
    const detachFixture=(list,item)=>{
      const idx=list.indexOf(item);
      if(idx>=0)list.splice(idx,1);
      if(item&&item._collisionRect&&typeof CO!=='undefined'){
        const ci=CO.indexOf(item._collisionRect);
        if(ci>=0)CO.splice(ci,1);
      }
      if(typeof MOBJ!=='undefined'){
        const mi=MOBJ.indexOf(item);
        if(mi>=0)MOBJ.splice(mi,1);
      }
      if(typeof ST!=='undefined'){
        const si=ST.indexOf(item);
        if(si>=0)ST.splice(si,1);
      }
    };
    // Migración automática de partidas guardadas: limpia negocios ambientales en residencias y barberías mal clasificadas
    for(const [rid,biz] of Object.entries(records)){
      if(!biz||!biz.ambientOnly)continue;
      const b=B.find(x=>x.int?.id===biz.bId);
      if(!b||!b.int)continue;
      if(isResidenceBuilding(b)){
        for(const stale of (b.int.st||[]).filter(s=>s&&s.businessFixture===biz.id))detachFixture(b.int.st,stale);
        delete records[rid];
        continue;
      }
      const lbl=`${b.n||biz.name||''} ${b.int.id}`.toLowerCase();
      if(isBarberLabel(lbl)&&biz.type!=='barberia'){
        biz.type='barberia';
        biz.cat=BIZ_CATALOG.barberia?BIZ_CATALOG.barberia.cat:'F';
        if(biz.equipment){
          delete biz.equipment.cocina;
          delete biz.equipment.freidora_ind;
          delete biz.equipment.nevera_exh;
          delete biz.equipment.congelador;
        }
        for(const stale of (b.int.st||[]).filter(s=>s&&s.businessFixture===biz.id&&(s.businessSystem==='kitchen'||s.k==='stove'||s.k==='fridge'))){
          detachFixture(b.int.st,stale);
        }
      }
    }
    for(const building of B){
      if(!building.int?.id||Object.values(records).some(b=>b.bId===building.int.id))continue;
      const counter=building.int.st?.find(s=>s.seller&&s.o);
      if(!counter)continue;
      const id=`local_${building.int.id}`;
      const label=`${building.n||counter.n} ${building.int.id}`.toLowerCase();
      if(isResidenceBuilding(building))continue;
      const isBarber=isBarberLabel(label);
      const isFood=/restaurante|comedor|caf[eé]|cantina|(?:^|[^a-z0-9áéíóúñ])bar(?:$|[^a-z0-9áéíóúñ])|panader|helader|pica pollo|parador/.test(label);
      const type=/taller|mec[aá]nic|surtidor|gasolin/.test(label)?'taller_mec':
        isBarber?'barberia':
        isFood?'restaurante':
        /farmacia|botica|cl[ií]nica/.test(label)?'farmacia':
        /ferreter|materiales/.test(label)?'ferreteria':
        /tecnol|cero.?tech|electr[oó]nic/.test(label)?'centro_tech':
        /banco|cooperativa|instituto|academia|escuela|oficina|consorcio|hotel|cine|teatro/.test(label)?'oficina_adm':'colmado';
      const biz=this.createBusinessRecord(id,type,building.n||counter.n,counter.seller,
        typeof distAt==='function'?distAt(building.x,building.z):'barrio',true);
      biz.bId=building.int.id;biz.ambientOnly=1;biz.cash=150;biz.safeCash=65;
      if(type==='restaurante')biz.equipment.cocina={id:'cocina',durability:100,installedD:S.d};
      if(type!=='barberia'&&type!=='oficina_adm'&&/helader|bebida|farmacia|botica|caf[eé]|colmado|market/.test(label))biz.equipment.nevera_exh={id:'nevera_exh',durability:100,installedD:S.d};
      records[id]=biz;
    }
    const ensureFixtureCollision=(obj,room)=>{
      obj.sol=1;
      if(room)return;
      const rect=[obj.x-obj.w/2,obj.z-obj.d/2,obj.x+obj.w/2,obj.z+obj.d/2];
      rect.modelOwner=obj;
      if(obj._collisionRect&&typeof CO!=='undefined'){
        const ci=CO.indexOf(obj._collisionRect);
        if(ci>=0)CO.splice(ci,1);
      }
      obj._collisionRect=rect;
      if(typeof CO!=='undefined')CO.push(rect);
      if(typeof MOBJ!=='undefined'&&!MOBJ.includes(obj))MOBJ.push(obj);
    };
    for(const biz of Object.values(records)){
      const building=B.find(b=>b.int?.id===biz.bId);
      if(!building||!building.int?.st)continue;
      building.businessId=biz.id;
      const annexId=biz.bId==='rosa'?'rosa_back':biz.bId==='taller'?'taller_back':
        building.int.homeFloorId&&building.int.st.some(s=>s.k==='door'&&s.homeFloorId===building.int.homeFloorId)
          ?building.int.homeFloorId:'';
      const storageFloor=typeof FLOORS!=='undefined'&&annexId?FLOORS[annexId]:null;
      biz.storageFloorId=storageFloor?annexId:'';
      for(const stale of building.int.st.filter(s=>s.businessFixture===biz.id&&['register','inventory','safe','storage'].includes(s.businessSystem))){
        detachFixture(building.int.st,stale);
      }
      const names=[
        ['display',
          biz.type==='taller_mec'?'shelf':biz.type==='barberia'?'shelf':/nevera|congelador/.test(Object.keys(biz.equipment).join(' '))?'fridge':'vitrine',
          biz.type==='taller_mec'?'Estante de repuestos':biz.type==='barberia'?'Estante de barbería':/nevera|congelador/.test(Object.keys(biz.equipment).join(' '))?'Nevera exhibidora':'Vitrina de mercancía',
          -1.15,0,.8,biz.type==='barberia'?.5:.6],
        ['register','counter','Caja registradora',.15,-.9,.8,.6],
        ['inventory','desk','PC de inventario',.9,.75,.7,.55],
        ['safe','safe','Caja fuerte',0,-1.0,.75,.65],
        ['storage','shelf','Trastienda y almacén',1.15,-1.0,.8,.6]
      ];
      if(biz.type!=='barberia'&&(biz.equipment.cocina||biz.equipment.freidora_ind)){
        names.push(['kitchen','stove','Cocina comercial',-1.15,-1.0,.8,.6]);
      }
      const mainCounter=building.int.st.find(s=>s&&(s.seller||s.k==='counter'||s.k==='grille'||s.k==='mesa_negocio')&&!s.businessFixture);
      const placeInRoom=(targetList,w,d,candidates,area=building)=>{
        const originX=area===building?building.x:0,originZ=area===building?building.z:0;
        const xMin=originX-area.w/2+w/2+.3,xMax=originX+area.w/2-w/2-.3;
        const zMin=originZ-area.d/2+d/2+.3,zMax=originZ+area.d/2-d/2-(area===building?.9:.3);
        const clampP=(px,pz)=>[Math.max(xMin,Math.min(xMax,px)),Math.max(zMin,Math.min(zMax,pz))];
        const valid=(px,pz)=>{
          if(area===building){
            const side=building.int.entrySide||'north';
            const across=side==='east'||side==='west';
            const along=across?px-building.x:pz-building.z;
            const lateral=across?pz-building.z:px-building.x;
            const depth=(across?building.w:building.d)/2-
              (side==='west'||side==='south'?-along:along);
            if(depth<1.55+(across?w:d)/2&&Math.abs(lateral)<(building.int.dw||1.8)/2+(across?d:w)/2)return false;
          }
          for(const other of targetList){
            if(!other)continue;
            const ow=other.w||.8,od=other.d||.8;
            if(Math.abs(px-other.x)<(w+ow)/2+.06&&Math.abs(pz-other.z)<(d+od)/2+.06)return false;
          }
          if(area.walls&&area.walls.some(wall=>px+w/2>wall[0]&&px-w/2<wall[2]&&
            pz+d/2>wall[1]&&pz-d/2<wall[3]))return false;
          if(area===building&&mainCounter){
            const cTop=mainCounter.z-(mainCounter.d||.9)/2;
            const cHalf=(mainCounter.w||2.4)/2+.15;
            if(pz+d/2<=cTop+.05&&Math.abs(px-mainCounter.x)<cHalf+w/2)return false;
          }
          return true;
        };
        for(const [cx,cz] of candidates){
          const [px,pz]=clampP(cx,cz);
          if(valid(px,pz))return[px,pz];
        }
        for(let gz=zMin;gz<=zMax+.01;gz+=.55){
          for(let gx=xMin;gx<=xMax+.01;gx+=.6){
            if(valid(gx,gz))return[gx,gz];
          }
        }
        return null;
      };
      for(const [id,k,n,dx,dz,w,d] of names){
        const privateBusinessFixture=['storage','inventory','safe','kitchen'].includes(id);
        const room=privateBusinessFixture&&storageFloor?storageFloor:null;
        const groundStorage=room?building.int.st.find(s=>s.businessSystem===id&&s.businessFixture===biz.id):null;
        if(groundStorage){
          detachFixture(building.int.st,groundStorage);
        }
        const target=room?room.st:building.int.st;
        let obj=target.find(s=>s.businessSystem===id&&s.businessFixture===biz.id);
        const side=building.int.entrySide||'north';
        const ox=side==='south'?-dx:side==='east'?dz:side==='west'?-dz:dx;
        const oz=side==='south'?-dz:side==='east'?-dx:side==='west'?dx:dz;
        if(!obj){
          let fx,fz;
          if(room){
            const zone=room.zones&&room.zones.find(z=>/almac|repuesto|bodega|stock/i.test(z.lb||''));
            fx=zone?zone.x+Math.min(zone.w-1,1.2):-room.w/2+1.2;
            fz=zone?zone.z+Math.min(zone.d-1,1.2):-room.d/2+1.2;
            const placed=placeInRoom(target,w,d,[[fx,fz],[fx+1.2,fz],[fx,fz+1.2]],room);
            if(!placed)continue;
            [fx,fz]=placed;
          }else{
            const lx=building.x-building.w/2+w/2+.35,rx=building.x+building.w/2-w/2-.35;
            const bz=building.z-building.d/2+d/2+.35,fzWall=building.z+building.d/2-d/2-.95;
            const midZ=mainCounter?Math.min(fzWall,mainCounter.z+(mainCounter.d||.9)/2+d/2+.35):building.z+.4;
            const prefs=id==='display'
              ?[[lx,midZ],[rx,midZ],[building.x+ox,midZ],[lx,fzWall],[rx,fzWall]]
              :id==='safe'
                ?[[rx,bz],[lx,bz],[rx,midZ],[lx,midZ]]
                :id==='storage'
                  ?[[rx,bz+.85],[lx,bz+.85],[rx,fzWall],[lx,fzWall]]
                  :id==='kitchen'
                    ?[[lx,bz],[rx,bz],[lx,bz+.9]]
                    :[[rx,midZ],[lx,midZ],[building.x+ox,building.z+oz]];
            if(building.int.id==='nuevo'){
              const spot={display:[-2.45,1.36],safe:[-2.45,-1.56],storage:[2.32,-1.56]}[id];
              if(spot)prefs.unshift([building.x+spot[0],building.z+spot[1]]);
            }
            const placed=placeInRoom(target,w,d,prefs);
            if(!placed)continue;
            [fx,fz]=placed;
          }
          obj={businessFixture:biz.id,businessSystem:id,k,n,
            x:+fx.toFixed(2),z:+fz.toFixed(2),
            w,d,h:id==='safe'?.8:1.05,
            c:id==='safe'?'#64748b':id==='inventory'?'#334155':id==='display'?'#93c5d5':'#8b6b4a',sol:1,b:building};
          target.push(obj);if(!room&&typeof ST!=='undefined')ST.push(obj);
        }
        ensureFixtureCollision(obj,room);
        obj.o=()=>{
          const owner=biz.owner==='Jugador';
          const inspect=()=>id==='inventory'?`Inventario: ${biz.invDisplayed} en exhibición y ${biz.invStored} guardadas. Caja: $${biz.cash}.`:
            id==='safe'?(owner?`Caja fuerte: $${biz.safeCash||0}.`:'La caja fuerte está cerrada. No puedes ver su contenido.'):`${n} de ${biz.name}.`;
          const actions=[['Examinar',inspect]];
          if(owner){actions.push(['Gestionar negocio',()=>{this.openLocalDlg(biz.id);return ''}]);return actions}
          if(id==='register')actions.push(['Asaltar directamente',()=>CRIM.attemptBusinessTheft(biz.id,'mostrador','asalto').msg],['Vaciar caja',()=>CRIM.attemptBusinessTheft(biz.id,'mostrador','sigilo').msg]);
          if(id==='safe')actions.push(['Abrir y robar caja fuerte',()=>CRIM.attemptBusinessTheft(biz.id,'caja_fuerte','sigilo').msg]);
          if(id==='display')actions.push(['Hurtar mercancía exhibida',()=>CRIM.attemptBusinessTheft(biz.id,'vitrina','sigilo').msg]);
          if(id==='storage')actions.push(['Robar en trastienda',()=>CRIM.attemptBusinessTheft(biz.id,'trastienda','sigilo').msg]);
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

  openLocalDlg(bizId,notice=''){
    const biz=this.ensure().businesses[bizId];
    if(!biz||biz.owner!=='Jugador')return;
    const building=typeof B!=='undefined'?B.find(b=>b.int?.id===biz.bId):null;
    const last=biz.register.ledger[0];
    const secScore=this.securityScore(biz);
    const hasInv=!!(biz.equipment?.inversor_biz||biz.expansions?.includes('respaldo_inversor'));
    const actions=[];
    if(biz.status!=='open')actions.push({ic:'🔑',lb:'Recapitalizar y reabrir local',sub:'Reactiva el establecimiento para atender clientes',price:'Reabrir',stay:1,fn:()=>this.reopenBusiness(bizId)});
    actions.push(
      {ic:'📦',lb:'Pasar mercancía al mostrador',sub:`Exhibición ${biz.invDisplayed}/${biz.displayCap} · Almacén ${biz.invStored}/${biz.storageCap}`,price:'Reponer',stay:1,fn:()=>{const moved=this.restockDisplay(biz);return moved?`${moved} unidades colocadas para venta.`:'No hay mercancía guardada o espacio de exhibición.'}},
      {ic:'🚚',lb:'Encargar 15 unidades al proveedor',sub:'Abastecimiento directo para este local',price:'Pedir',stay:1,fn:()=>this.orderSupplies(bizId,15)},
      this.waterAction(biz),
        {ic:'⚙️',lb:'Equipos 3D (Inversor, Cámaras, Seguridad, Limpieza)',sub:`Espacio ${biz.spaceUsed}/${biz.spaceMax} · ⚡ ${biz.powerUsed}/${biz.powerMax}W · ${hasInv?'🔋 Con Inversor':'Sin inversor'}`,price:'Instalar',fn:()=>{this.openManagerDlg('equip',bizId)}},
      {ic:'🏗️',lb:'Expansiones y Obras del Local',sub:`${biz.expansions.length} completadas · Inversor industrial, blindaje, remodelación`,price:'Obras',fn:()=>{this.openManagerDlg('expand',bizId)}},
      {ic:'🎨',lb:'Pisos, Paredes y Limpieza del Local',sub:`Limpieza ${biz.cleanliness??85}% · Seguridad ${secScore}/100 · Personaliza acabados 3D`,price:'Diseñar',fn:()=>{this.openManagerDlg('decor',bizId)}},
      {ic:'📊',lb:'Panel de Gestión Completa',sub:'Caja, nómina, proveedores, precios y sucursales',price:'Abrir',fn:()=>{this.openManagerDlg('mis_negocios',bizId)}}
    );
    const html=`<div class="storefront"><div class="store-hero"><small>LOCAL PROPIO · ${esc(DINFO[biz.dist]?.n||biz.dist)}</small><strong>${esc(biz.name)}</strong><span>${biz.status==='open'?'🟢 Atendiendo al barrio':'🔴 Local cerrado'} · ${building?`X ${Math.round(building.x)}, Z ${Math.round(building.z)}`:'Sin ubicación física'}${last?` · Último neto $${last.net} (${last.served} clientes)`:''}</span><div class="store-balances"><b>💵 Caja: $${biz.cash}</b><b>📦 ${biz.invDisplayed}/${biz.invStored}</b><b>🧹 ${biz.cleanliness??85}%</b><b>🛡️ ${secScore}/100</b><b>${hasInv?'🔋 Inversor':'⚡ Red'}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
      +`<div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-local-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div></div>`;
    show({n:`🏪 ${biz.name}`,modal:1,o:()=>[]},'Gestiona tu establecimiento desde su mostrador.',html);
    if(typeof document==='undefined')return;
    document.querySelectorAll('#dv [data-local-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=actions[Number(btn.dataset.localAct)];if(!act)return;
      const msg=act.fn();
      if(act.stay){if(msg)toast(msg);this.openLocalDlg(bizId,msg||'')}
    }));
  },

  askForJobAt(npc){
    if(!npc||!npc.n)return 'No se encontró al encargado.';
    if(S.y<25)return `${npc.n} te mira de arriba abajo: «Date una ducha primero; así no puedo ponerte frente a los clientes.»`;
    if(S.e<20)return 'Estás demasiado cansado para cubrir un turno ahora.';
    const e=this.ensure();
    const biz=Object.values(e.businesses).find(b=>b&&b.status==='open'&&b.owner===npc.n);
    const key=biz?biz.id:`clerk_${npc.n}`;
    S.st=S.st||{};
    S.st.tempJobsDone=S.st.tempJobsDone||{};
    if(S.st.tempJobsDone[key]===S.d)return `${npc.n}: «Ya cubriste el turno de hoy${biz?` en ${biz.name}`:''}. Vuelve mañana si necesitas más trabajo.»`;
    if(biz){
      const cat=BIZ_CATALOG[biz.type]||{};
      const maxStaff=Math.max(2,(cat.maxStaff||2)+1);
      if(biz.cash<14&&biz.employees.length>=maxStaff){
        return `${npc.n}: «Ahora mismo tengo el personal completo y la caja justa en ${biz.name}. Vuelve en unos días.»`;
      }
      const trade=cat.cat==='tecnologia'?'tech':cat.cat==='servicios'?'mec':'admin';
      const eduM=typeof EDU!=='undefined'&&EDU.salaryMult?EDU.salaryMult(trade):1;
      const baseWage=cat.baseWage||18;
      const pay=Math.max(14,Math.round(baseWage*eduM));
      if((biz.cash||0)<pay){
        return `${npc.n}: «Ahora mismo la caja de ${biz.name} no tiene fondos suficientes ($${Math.round(biz.cash||0)}/$${pay}) para pagarte el turno. Vuelve cuando entren ventas.»`;
      }
      const stayPos={x:Number.isFinite(npc.hx)?npc.hx:(typeof pl!=='undefined'?pl.x:0),z:Number.isFinite(npc.hz)?npc.hz:(typeof pl!=='undefined'?pl.z:0)};
      const finishShift=()=>{
        if(S.st.tempJobsDone[key]===S.d)return `Ya cobraste el turno de hoy en ${biz.name}.`;
        const available=Math.max(0,Math.round((Number(biz.cash)||0)*100)/100);
        const actualPay=Math.min(available,pay);
        if(actualPay<=0)return `${npc.n}: «Lo siento, ${biz.name} se quedó sin efectivo en caja para liquidar este turno.»`;
        biz.cash=Math.max(0,Math.round((available-actualPay)*100)/100);
        biz.rep=Math.min(100,(biz.rep||50)+1);
        S.m=Math.round(((Number(S.m)||0)+actualPay)*100)/100;
        S.e=Math.max(0,S.e-18);
        S.y=Math.max(0,S.y-10);
        S.shifts=(S.shifts||0)+1;
        S.st.tempJobsDone[key]=S.d;
        if(typeof addR==='function')addR(npc.n,4);
        if(typeof H==='function')H('m',1);
        if(typeof EDU!=='undefined'&&EDU.recordWorkExp)EDU.recordWorkExp(trade,1);
        if(typeof shout==='function')shout(npc,`¡Volví! Gracias por cubrirme en ${biz.name}, aquí tienes tus $${actualPay}.`,4.2);
        if(typeof save==='function')save();
        return `💼 Terminaste tu turno de 3h cubriendo ${biz.name}: +$${actualPay} (+Confianza con ${npc.n}).`;
      };
      if(typeof WORK_SHIFT!=='undefined'){
        return WORK_SHIFT.start({
          title:`🏪 Cubriendo turno · ${biz.name}`,
          subtitle:`${npc.n} salió a hacer diligencias · Quédate atendiendo el local`,
          durationSec:14,
          gameMinutes:180,
          anim:'use',
          stayPos,
          maxRadius:7.5,
          npcRelieved:npc.n,
          onStart:()=>{
            if(typeof shout==='function')shout(npc,`¡Gracias! Salgo a hacer unas diligencias; te encargo el mostrador de ${biz.name}.`,4.2);
            if(typeof pl!=='undefined'&&Number.isFinite(npc.hx)&&Number.isFinite(npc.hz)){pl.x=npc.hx;pl.z=npc.hz;}
          },
          onComplete:finishShift
        });
      }
      const msg=finishShift();
      if(typeof adv==='function')adv(180,'work');
      return msg;
    }
    if(npc.clerk){
      const eduM=typeof EDU!=='undefined'&&EDU.salaryMult?EDU.salaryMult('admin'):1;
      const pay=Math.max(15,Math.round(16*eduM));
      const stayPos={x:Number.isFinite(npc.hx)?npc.hx:(typeof pl!=='undefined'?pl.x:0),z:Number.isFinite(npc.hz)?npc.hz:(typeof pl!=='undefined'?pl.z:0)};
      const finishClerk=()=>{
        if(S.st.tempJobsDone[key]===S.d)return `Ya cobraste el turno de hoy con ${npc.n}.`;
        S.m=Math.round(((Number(S.m)||0)+pay)*100)/100;
        S.e=Math.max(0,S.e-16);
        S.y=Math.max(0,S.y-9);
        S.shifts=(S.shifts||0)+1;
        S.st.tempJobsDone[key]=S.d;
        if(typeof addR==='function')addR(npc.n,3);
        if(typeof H==='function')H('m',1);
        if(typeof EDU!=='undefined'&&EDU.recordWorkExp)EDU.recordWorkExp('admin',1);
        if(typeof shout==='function')shout(npc,`¡De vuelta! Excelente turno, toma tus $${pay}.`,4.0);
        if(typeof save==='function')save();
        return `💼 Terminaste el turno de apoyo (3h) cubriendo a ${npc.n}: +$${pay} (+Confianza).`;
      };
      if(typeof WORK_SHIFT!=='undefined'){
        return WORK_SHIFT.start({
          title:`💼 Cubriendo mostrador · ${npc.n}`,
          subtitle:`${npc.n} se retiró temporalmente · Quédate cubriendo el puesto`,
          durationSec:14,
          gameMinutes:180,
          anim:'use',
          stayPos,
          maxRadius:7.5,
          npcRelieved:npc.n,
          onStart:()=>{
            if(typeof shout==='function')shout(npc,'¡Qué alivio! Me tomo un descanso y vuelvo en 3 horas, cuídame el puesto.',4.0);
            if(typeof pl!=='undefined'&&Number.isFinite(npc.hx)&&Number.isFinite(npc.hz)){pl.x=npc.hx;pl.z=npc.hz;}
          },
          onComplete:finishClerk
        });
      }
      const msg=finishClerk();
      if(typeof adv==='function')adv(180,'work');
      return msg;
    }
    return `${npc.n}: «Yo no manejo un local ahora mismo. Pregunta en los comercios abiertos o en el Taller de Chino.»`;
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

  rentPlayerBusiness(type,customName,dist){
    const e=this.ensure(),cat=BIZ_CATALOG[type];
    if(!cat)return'Tipo de negocio no válido.';
    const myBiz=Object.values(e.businesses).filter(b=>b.owner==='Jugador'&&b.status==='open');
    if(myBiz.length>=1&&!myBiz.some(b=>b.expansions.includes('oficina_adm'))){
      return'Para abrir una segunda sucursal o cadena comercial, primero construye una Oficina Administrativa en tu negocio actual.';
    }
    const deposit=Math.max(40,Math.round(cat.startupCost*0.25));
    if(S.m<deposit)return`Alquilar un local vacío para ${cat.n} requiere $${deposit} de depósito inicial.`;
    const id=`pb_rent_${type}_${S.d}_${Math.floor(Math.random()*999)}`;
    const district=dist||'barrio';
    const site=typeof B!=='undefined'?this.findPlayerSite(district,id):null;
    if(typeof B!=='undefined'&&!site)return`No hay un local o parcela comercial libre en ${DINFO[district]?.n||district}. Prueba otro distrito.`;
    const bz=this.createBusinessRecord(id,type,customName||`Local ${cat.n}`,'Jugador',district,true);
    bz.rented=1;
    bz.extraDailyRent=12;
    bz.rentDeposit=deposit;
    if(site&&!site.existing){
      const built=WSD.requestBuild({id:site.buildingId,name:bz.name,info:`Local alquilado de ${bz.name}.`,district,
        category:'comercial',x:site.x,z:site.z,w:6,d:4,h:3.8,color:'#2b7a78',owner:'Jugador',
        int:{id:site.buildingId,fl:'tile',wc:'#dceef1',dw:1.8,st:[]}});
      if(!built.ok)return`No se pudo ocupar el local: ${built.reason}`;
    }
    S.m-=deposit;
    if(site)bz.bId=site.buildingId;
    e.businesses[id]=bz;
    if(site){this.attachPlayerCounter(bz);this.syncBusinessFixtures()}
    H('m',5);H('g',3);
    if(typeof LIFE!=='undefined'){
      LIFE.addRep('comercio',4);
      LIFE.publishArticle('empresas',`Nuevo local alquilado: ${bz.name} abre en ${DINFO[bz.dist]?.n||bz.dist}`,`Un emprendedor alquiló un espacio vacío para ofrecer ${BIZ_CATS[cat.cat]}.`,`rent_${id}`);
    }
    save();
    return`🔑 ¡Alquilaste un local vacío para ${bz.name} (${cat.n}) por $${deposit} de depósito (+$${bz.extraDailyRent}/día de alquiler)! Ya puedes contratar personal y abastecerlo.`;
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
      const cats=Object.values(BIZ_CATALOG),selectedCat=cats.find(c=>c.id===selectedId);
      const selectedHtml=selectedCat?(()=>{const dep=Math.max(40,Math.round(selectedCat.startupCost*0.25));return `<div class="store-inline-detail"><div class="store-inline-copy"><strong>${selectedCat.ic} ${esc(selectedCat.n)}</strong><span>${esc(BIZ_CATS[selectedCat.cat]||selectedCat.cat)} · Espacio inicial ${selectedCat.spaceInit} · ${selectedCat.powerInit}W</span><small>Precio base $${selectedCat.basePrice} · Alquiler diario $${selectedCat.rentDay}</small></div><div class="store-actions"><button type="button" data-fund-buy="${selectedCat.id}"><strong>🏗️ Fundar local</strong><span>$${selectedCat.startupCost}</span></button><button type="button" data-fund-rent="${selectedCat.id}"><strong>🔑 Alquilar local</strong><span>Dep. $${dep}</span></button></div></div>`})():'';
      const html=`<div class="storefront"><div class="store-hero"><small>NUEVO NEGOCIO · ${esc(DINFO[district]?.n||district)}</small><strong>Elige tu próximo establecimiento</strong><span>${site?`Parcela disponible cerca de X ${Math.round(site.x)}, Z ${Math.round(site.z)}.`:'No hay parcela comercial libre aquí; prueba otro distrito.'}</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>${cats.length} rubros (A–F)</b></div></div>`
        +`<div class="store-list">${cats.map(c=>`<div class="store-entry"><button type="button" class="store-product${selectedCat&&selectedCat.id===c.id?' on':''}" aria-expanded="${!!(selectedCat&&selectedCat.id===c.id)}" data-fund-item="${c.id}"><span class="store-icon" aria-hidden="true">${c.ic}</span><span class="store-copy"><strong>${esc(c.n)}</strong><small>${esc(BIZ_CATS[c.cat]||c.cat)} · Espacio ${c.spaceInit} · ${c.powerInit}W</small></span><span class="store-price">$${c.startupCost}</span></button>${selectedCat&&selectedCat.id===c.id?selectedHtml:''}</div>`).join('')}</div>`
        +`<button type="button" class="store-back" data-biz-back>← Volver a Mis Negocios</button></div>`;
      show({n:'🏗️ Fundar Nuevo Negocio · Isla Cero',phone:1,o:()=>[]},'Elige el rubro y formato de tu nuevo establecimiento.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-fund-item]').forEach(btn=>btn.addEventListener('click',()=>this.openManagerDlg('fundar',selBizId,selectedId===btn.dataset.fundItem?'':btn.dataset.fundItem)));
        const buy=document.querySelector('#dv [data-fund-buy]');
        if(buy)buy.addEventListener('click',()=>{toast(this.foundPlayerBusiness(buy.dataset.fundBuy,'',distAt(pl.x,pl.z)));this.openManagerDlg('mis_negocios')});
        const rent=document.querySelector('#dv [data-fund-rent]');
        if(rent)rent.addEventListener('click',()=>{toast(this.rentPlayerBusiness(rent.dataset.fundRent,'',distAt(pl.x,pl.z)));this.openManagerDlg('mis_negocios')});
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios'));
      }
      return;
    }

    if(curTab==='decor'&&biz){
      const dec=biz.decor||{wc:'#dceef1',fl:'tile'};
      const secScore=this.securityScore(biz);
      const hasInv=!!(biz.equipment?.inversor_biz||biz.expansions?.includes('respaldo_inversor'));
      const themes=[
        {lb:'Cerámica Blanca · Pared Celeste',wc:'#dceef1',fl:'tile',ic:'🧱'},
        {lb:'Mármol Moderno · Pared Blanca',wc:'#f8fafc',fl:'marble',ic:'🏛️'},
        {lb:'Madera Cálida · Pared Crema',wc:'#fef3c7',fl:'wood',ic:'🪵'},
        {lb:'Ajedrez Clásico · Pared Terracota',wc:'#fed7aa',fl:'check',ic:'♟️'},
        {lb:'Terracota Caribe · Pared Verde Salvia',wc:'#dcfce7',fl:'terracotta',ic:'🌴'},
        {lb:'Concreto Industrial · Pared Gris',wc:'#e2e8f0',fl:'concrete',ic:'🏭'}
      ];
      const html=`<div class="storefront"><div class="store-hero"><small>DISEÑO, LIMPIEZA Y SEGURIDAD · ${esc(biz.name)}</small><strong>Pisos, Paredes y Estado del Local</strong><span>Los cambios de pisos y paredes se reflejan inmediatamente en 3D dentro de tu negocio.</span><div class="store-balances"><b>🧹 Limpieza: ${biz.cleanliness??85}%</b><b>🛡️ Seguridad: ${secScore}/100</b><b>${hasInv?'🔋 Inversor activo':'⚡ Solo red'}</b><b>Piso: ${esc(dec.fl)}</b></div></div>`
        +`<div class="store-list">`
        +`<div class="store-entry"><button type="button" class="store-product" data-biz-clean><span class="store-icon" aria-hidden="true">🧹</span><span class="store-copy"><strong>Limpiar y desinfectar el local ahora</strong><small>Restaura limpieza al 100% y mejora la reputación con clientes</small></span><span class="store-price">${biz.cleanliness??85}% → 100%</span></button></div>`
        +themes.map((t,i)=>`<div class="store-entry"><button type="button" class="store-product${dec.fl===t.fl&&dec.wc===t.wc?' on':''}" data-biz-theme="${i}"><span class="store-icon" aria-hidden="true">${t.ic}</span><span class="store-copy"><strong>${esc(t.lb)}</strong><small>Piso ${esc(t.fl)} · Pared ${esc(t.wc)}</small></span><span class="store-price">${dec.fl===t.fl&&dec.wc===t.wc?'Activo':'Aplicar'}</span></button></div>`).join('')
        +`</div><button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`🎨 Diseño y Limpieza · ${biz.name}`,phone:1,o:()=>[]},'Personaliza pisos, paredes y mantén impecable tu establecimiento.',html);
      if(typeof document!=='undefined'){
        const cleanBtn=document.querySelector('#dv [data-biz-clean]');
        if(cleanBtn)cleanBtn.addEventListener('click',()=>{toast(this.cleanBusiness(biz.id).msg);this.openManagerDlg('decor',biz.id)});
        document.querySelectorAll('#dv [data-biz-theme]').forEach(btn=>btn.addEventListener('click',()=>{
          const th=themes[Number(btn.dataset.bizTheme)];if(!th)return;
          toast(this.setBusinessTheme(biz.id,th.wc,th.fl).msg);this.openManagerDlg('decor',biz.id);
        }));
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz.id));
      }
      return;
    }

    if(curTab==='equip'&&biz){
      const cat=BIZ_CATALOG[biz.type];
      const universal=['inversor_biz','deposito_agua','mesa_negocio','estanterias','vitrinas','camaras','alarma','puerta_seguridad','estacion_limpieza','iluminacion_led','extintores'];
      const eqKeys=[...universal,...cat.reqEquip,...cat.recEquip,...(cat.optEquip||[]),...Object.keys(cat.restrictedEquip||{}),...(cat.incompatibleEquip||[]).slice(0,2)];
      const uniq=Array.from(new Set(eqKeys)).filter(id=>BIZ_EQUIPMENT[id]);
      const selected=uniq.includes(selectedId)?selectedId:'',selectedEq=selected&&BIZ_EQUIPMENT[selected],selectedCheck=selectedEq&&this.checkEquipCompat(biz,selected);
      const selectedHtml=selectedEq?`<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(selectedEq.n)}</strong><span>${esc(selectedCheck.reason)}</span><small>${selectedEq.space} espacio · ${selectedEq.powerW}W · Capacidad ${selectedEq.capacity} · ${selectedCheck.cls}</small></div><div class="store-actions"><button type="button" data-biz-equip-buy="${selected}" ${selectedCheck.canBuy?'':'disabled'}><strong>${selectedCheck.canBuy?'⚙️ Instalar equipo':biz.equipment[selected]?'✅ Ya instalado':'🔒 No disponible'}</strong><span>${biz.equipment[selected]?'Instalado':`$${selectedEq.price}`}</span></button></div></div>`:'';
      const html=`<div class="storefront"><div class="store-hero"><small>MEJORAS DEL NEGOCIO · EQUIPAMIENTO</small><strong>${esc(biz.name)}</strong><span>Elige un objeto para instalarlo. El depósito incluye agua y el inversor da respaldo durante apagones.</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>Espacio: ${biz.spaceUsed}/${biz.spaceMax}</b><b>⚡ ${biz.powerUsed}/${biz.powerMax}W</b></div></div><div class="store-list">`
        +uniq.map(id=>{const eq=BIZ_EQUIPMENT[id],chk=this.checkEquipCompat(biz,id),isSelected=selected===id;return `<div class="store-entry"><button type="button" class="store-product${isSelected?' on':''}" aria-expanded="${isSelected}" data-biz-equip-item="${id}"><span class="store-icon" aria-hidden="true">⚙️</span><span class="store-copy"><strong>${esc(eq.n)}</strong><small>${biz.equipment[id]?'✅ Instalado':esc(chk.cls)} · ${eq.space} espacio · ${eq.powerW}W</small></span><span class="store-price">$${eq.price}</span></button>${isSelected?selectedHtml:''}</div>`}).join('')+`</div><button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`⚙️ Equipamiento · ${biz.name}`,phone:1,o:()=>[]},'Solo puedes instalar equipos compatibles con tu rubro, espacio y capacidad eléctrica.',html);
      if(typeof document!=='undefined'){
        const detail=document.querySelector('#dv .store-inline-detail');
        detail?.scrollIntoView?.({block:'nearest'});
        document.querySelectorAll('#dv [data-biz-equip-item]').forEach(button=>button.addEventListener('click',()=>this.openManagerDlg('equip',biz.id,selected===button.dataset.bizEquipItem?'':button.dataset.bizEquipItem)));
        const install=document.querySelector('#dv [data-biz-equip-buy]');
        if(detail&&selectedCheck?.cls==='restringido'){
          const expand=document.createElement('button');
          expand.className='store-back';expand.textContent='Ver ampliaciones';
          expand.onclick=()=>this.openManagerDlg('expand',biz.id);detail.appendChild(expand);
        }
        if(detail&&biz.equipment[selected]){
          const fixture=typeof B!=='undefined'&&B.find(b=>b.int?.id===biz.bId)?.int.st?.find(s=>s.businessFixture===biz.id&&s.fixtureEqId===selected);
          if(fixture&&typeof PHYS!=='undefined'){
            const move=document.createElement('button');move.className='store-back';
            move.textContent='Mover objeto en el local';
            move.onclick=()=>{
              if(typeof inBld==='undefined'||inBld?.int?.id!==biz.bId||typeof upFloor!=='undefined'&&upFloor)return toast('Entra en la planta baja del local para mover el equipo.');
              PHYS.startDecorPlace(biz.bId,selected,fixture.n,fixture.c,fixture.k,fixture.w,fixture.d,fixture.h,{bizId:biz.id,bizEqId:selected,ignoreUid:fixture.placedUid});
            };
            detail.appendChild(move);
          }
        }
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
        document.querySelector('#dv .store-inline-detail')?.scrollIntoView?.({block:'nearest'});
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

    if(curTab==='proveedores'&&biz){
      const cat=BIZ_CATALOG[biz.type];
      const sup=e.suppliers[cat.supplier]||Object.values(e.suppliers)[0];
      const cond=this.supplyConditions(biz);
      const trans=biz.expansions.includes('area_carga')?Math.round(cond.transportFee*.85):cond.transportFee;
      const packs=[10,20,35].map(qty=>({qty,goods:qty*cond.unitCost,trans,total:qty*cond.unitCost+trans}));
      const pendingHtml=biz.pendingOrders.length
        ?biz.pendingOrders.map(o=>`<div class="estate-row"><b>🚚 ${o.qty} uds · ${esc(o.sup)}</b><small>Llega día ${o.dueD} · Costo $${o.cost}${o.logisticsId?' · Camión asignado':''}</small></div>`).join('')
        :'<div style="color:var(--mut)">No hay entregas en camino para este local.</div>';
      const allSups=Object.values(e.suppliers).map(s=>`<div class="estate-row"><div class="estate-row-head"><b>${esc(s.n)}</b><small>${s.active?'🟢 Activo':'🔴 Con retrasos'}</small></div><small>Base $${s.unitCost}/ud · Transporte $${s.transportFee} · ${s.deliveryDays}d${sup&&s.id===sup.id?' · ★ Tu proveedor asignado':''}</small></div>`).join('');
      const html=`<div class="storefront"><div class="store-hero"><small>PROVEEDORES Y ABASTECIMIENTO</small><strong>${esc(sup?sup.n:'Proveedor principal')}</strong><span>${esc(biz.name)} · Precio actual $${cond.unitCost}/ud · Transporte $${trans}${biz.expansions.includes('area_carga')?' (-15% área de carga)':''} · Entrega en ${cond.deliveryDays} día(s).</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>📦 Almacén: ${biz.invStored}/${biz.storageCap}</b><b>🏪 Exhibición: ${biz.invDisplayed}/${biz.displayCap}</b><b>🚚 En camino: ${biz.pendingOrders.length}</b></div></div>`
        +`<div class="store-list">${packs.map(pk=>`<div class="store-entry"><button type="button" class="store-product" data-biz-supply-qty="${pk.qty}"><span class="store-icon" aria-hidden="true">🚚</span><span class="store-copy"><strong>Pedir lote de ${pk.qty} unidades</strong><small>Mercancía $${pk.goods} + Transporte $${pk.trans} · Llega día ${S.d+cond.deliveryDays}</small></span><span class="store-price">$${pk.total}</span></button></div>`).join('')}</div>`
        +`<div class="card"><h4>📦 Entregas en tránsito</h4>${pendingHtml}</div>`
        +`<div class="card"><h4>🏭 Red de proveedores de Isla Cero</h4>${allSups}</div>`
        +`<button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`🚚 Proveedores · ${biz.name}`,phone:1,o:()=>[]},'Gestiona lotes, tarifas de transporte y entregas físicas de proveedores.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-biz-supply-qty]').forEach(button=>button.addEventListener('click',()=>{
          toast(this.orderSupplies(biz.id,Number(button.dataset.bizSupplyQty)));
          this.openManagerDlg('proveedores',biz.id);
        }));
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz.id));
      }
      return;
    }

    if(curTab==='precios'&&biz){
      const baseP=BIZ_CATALOG[biz.type].basePrice;
      const actions=[
        ...[['Precio popular (PC$1)',1/baseP],['Precio base justo',1],['Precio premium (x3)',3]].map(([label,mult])=>({ic:'🏷️',lb:`Fijar ${label}`,sub:`Multiplicador x${mult.toFixed(2)} sobre base $${baseP}`,price:'Aplicar',fn:()=>this.setPlayerPrice(biz.id,mult)})),
        ...biz.employees.flatMap(em=>[
          {ic:'💰',lb:`Subir salario x3 a ${em.name}`,sub:`${em.role||'personal'} · Actual $${em.wage}/día`,price:'Subir',fn:()=>this.setPlayerWage(biz.id,em.name,3)},
          {ic:'👤',lb:`Despedir a ${em.name}`,sub:`${em.role||'personal'} · $${em.wage}/día`,price:'Despedir',danger:1,fn:()=>this.fireEmployee(biz.id,em.name)}
        ])
      ];
      const html=`<div class="storefront"><div class="store-hero"><small>PRECIOS Y NÓMINA · ${esc(biz.name)}</small><strong>Política comercial y salarios</strong><span>Precio base de referencia: $${baseP}. Empleados activos: ${biz.employees.length}.</span><div class="store-balances"><b>👥 Plantilla: ${biz.employees.length}</b><b>💵 Caja: $${biz.cash}</b></div></div>`
        +`<div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product${a.danger?' store-danger':''}" data-price-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div>`
        +`<button type="button" class="store-back" data-biz-back>← Volver al negocio</button></div>`;
      show({n:`🏷️ Precios y Nómina · ${biz.name}`,phone:1,o:()=>[]},'Ajusta precios de venta y salarios de tu personal.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-price-act]').forEach(btn=>btn.addEventListener('click',()=>{
          const act=actions[Number(btn.dataset.priceAct)];if(!act)return;
          toast(act.fn());this.openManagerDlg('precios',biz.id);
        }));
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz.id));
      }
      return;
    }

    if(curTab==='mercado'){
      const all=Object.values(e.businesses);
      const shares=Array.from(new Set(all.map(b=>b.dist))).map(dist=>`${DINFO[dist]?.n||dist}: ${this.marketShare(dist).percent}%`).join(' · ');
      const buyables=all.filter(b=>b.owner!=='Jugador');
      const html=`<div class="storefront"><div class="store-hero"><small>MERCADO Y COMPETENCIA</small><strong>Ecosistema Comercial (${all.length} locales)</strong><span>Cuota de clientes: ${esc(shares)}</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>🏪 Adquiribles: ${buyables.length}</b></div></div>`
        +`<div class="store-list">${all.map(b=>{
          const canBuy=b.owner!=='Jugador';
          return `<div class="store-entry"><button type="button" class="store-product" ${canBuy?`data-mkt-buy="${b.id}"`:'disabled'}><span class="store-icon" aria-hidden="true">${BIZ_CATALOG[b.type]?.ic||'🏪'}</span><span class="store-copy"><strong>${esc(b.name)} (${esc(DINFO[b.dist]?.n||b.dist)})</strong><small>Dueño: ${esc(b.owner)} · ${b.status==='open'?'🟢 Abierto':'🔴 Cerrado'} · Ventas $${b.stats.totalSales} · Rep ${b.rep}</small></span><span class="store-price">${canBuy?'Comprar':'Tuyo'}</span></button></div>`;
        }).join('')}</div><button type="button" class="store-back" data-biz-back>← Volver a Mis Negocios</button></div>`;
      show({n:'📊 Mercado y Competencia · Isla Cero',phone:1,o:()=>[]},'Estado real de todos los comercios y su competencia.',html);
      if(typeof document!=='undefined'){
        document.querySelectorAll('#dv [data-mkt-buy]').forEach(btn=>btn.addEventListener('click',()=>{
          toast(this.acquireBusiness(btn.dataset.mktBuy));this.openManagerDlg('mercado');
        }));
        const back=document.querySelector('#dv [data-biz-back]');
        if(back)back.addEventListener('click',()=>this.openManagerDlg('mis_negocios'));
      }
      return;
    }

    // Vista principal: Mis Negocios / Panel operativo con KPIs, alertas y áreas (.storefront moderno)
    const homes=typeof HOME!=='undefined'?Object.values(HOME.ensure().props).filter(p=>p.role==='owner'):[];
    const local=biz&&typeof B!=='undefined'?B.find(b=>b.int?.id===biz.bId):null;
    const operation=biz?this.canOperate(biz):null;
    const secScore=biz?this.securityScore(biz):0;
    const hasInv=!!(biz&&(biz.equipment?.inversor_biz||biz.expansions?.includes('respaldo_inversor')));
    const bizAreaTabs=[
      ['resumen','📊 Resumen'],
      ['inventario','📦 Inventario'],
      ['empleados','👥 Empleados'],
      ['finanzas','💵 Finanzas'],
      ['equipamiento','⚙️ Equipamiento'],
      ['seguridad','🛡️ Seguridad']
    ];
    const activeBizArea=bizAreaTabs.some(([k])=>k===selectedId)?selectedId:'resumen';
    const allActions=[];
    myList.filter(b=>b.id!==biz?.id).forEach(b=>allActions.push({area:'resumen',ic:'🏪',lb:`Gestionar ${b.name}`,sub:`${DINFO[b.dist]?.n||b.dist} · Caja $${b.cash}`,price:'Abrir',fn:()=>{this.openManagerDlg('mis_negocios',b.id)}}));
    if(S.biz?.type)allActions.push({area:'resumen',ic:'🏪',lb:'Negocio de barrio (clásico)',sub:`Caja $${S.biz.cash||0} · Stock ${S.biz.stock||0}`,price:'Abrir',fn:()=>{bizDlg()}});
    if(biz){
      const bizBld=typeof B!=='undefined'?B.find(b=>b&&b.int&&b.int.id===biz.bId):null;
      const nearGround=!!(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id===biz.bId)||!!(bizBld&&typeof pl!=='undefined'&&Math.hypot((pl.x||0)-bizBld.x,(pl.z||0)-bizBld.z)<=10);
      const atBiz=typeof upFloor==='undefined'||(upFloor&&upFloor.id===biz.bId)||(!upFloor&&nearGround);
      const openBanks=typeof bankAccounts==='function'?['coop','cero'].filter(k=>bankAccounts()[k]):[];
      if(biz.status!=='open')allActions.push({area:'resumen',ic:'🔑',lb:'Recapitalizar y reabrir local',sub:'Reabre el local para atender clientes',price:'Reabrir',stay:1,fn:()=>this.reopenBusiness(biz.id)});
      if(biz.cash>0){
        if(atBiz){
          allActions.push({area:'finanzas',ic:'💰',lb:`Retirar caja en efectivo (+$${biz.cash})`,sub:'Retiro físico desde la caja registradora',price:`+$${biz.cash}`,stay:1,fn:()=>{const g=biz.cash;S.m+=g;biz.cash=0;return `Retiraste $${g} en efectivo de la caja de ${biz.name}.`}});
        }else if(openBanks.length){
          const targetBk=openBanks[0],bkName=targetBk==='coop'?'Cooperativa Sur':'Banco de Cero';
          allActions.push({area:'finanzas',ic:'🏦',lb:`Depositar caja a ${bkName}`,sub:'Transferencia remota desde la caja del local',price:`+$${biz.cash}`,stay:1,fn:()=>{const g=biz.cash;S.banks=S.banks||{cero:0,coop:0};S.banks[targetBk]=(S.banks[targetBk]||0)+g;biz.cash=0;if(typeof syncBankTotal==='function')syncBankTotal();S.txLog=S.txLog||[];S.txLog.unshift({d:S.d||1,b:targetBk,t:`Cierre caja ${biz.name}`,a:g});S.txLog=S.txLog.slice(0,20);return `Depositaste $${g} de ${biz.name} en ${bkName}.`}});
        }else{
          allActions.push({area:'finanzas',ic:'💵',lb:`Caja pendiente ($${biz.cash})`,sub:'Acude al local o abre cuenta bancaria para retirar',price:'En local',stay:1,fn:()=>`Acude físicamente a ${biz.name} para retirar el efectivo de la caja, o abre una cuenta bancaria.`});
        }
      }
      const wAct=this.waterAction(biz);
      if(wAct)allActions.push({...wAct,area:'inventario'});
      allActions.push(
        {area:'inventario',ic:'📦',lb:'Pasar mercancía al mostrador',sub:`Exhibición ${biz.invDisplayed}/${biz.displayCap} · Almacén ${biz.invStored}/${biz.storageCap}`,price:'Reponer',stay:1,fn:()=>{const moved=this.restockDisplay(biz);return moved?`${moved} unidades colocadas para venta.`:'No hay mercancía guardada o espacio de exhibición.'}},
        {area:'inventario',ic:'🚚',lb:`Proveedores y Abastecimiento (${biz.pendingOrders.length} en camino)`,sub:`Exhibición ${biz.invDisplayed}/${biz.displayCap} · Almacén ${biz.invStored}/${biz.storageCap}`,price:'Pedir',fn:()=>{this.openManagerDlg('proveedores',biz.id)}},
        {area:'empleados',ic:'👥',lb:`Contratar personal (${biz.employees.length} activos)`,sub:'Contrata dependientes, cajeros, técnicos o personal de limpieza',price:'Plantilla',fn:()=>{this.openHiringDlg(biz.id)}},
        {area:'finanzas',ic:'🏷️',lb:'Precios y Nómina',sub:'Ajusta precios de venta y salarios del equipo',price:'Ajustar',fn:()=>{this.openManagerDlg('precios',biz.id)}},
        {area:'finanzas',ic:'📣',lb:'Promocionar en CeroRed (3 MB · 3 días)',sub:(biz.promoUntil||0)>=S.d?`Anuncio activo hasta día ${biz.promoUntil}`:'Aumenta visitas de clientes del distrito',price:'3 MB',stay:1,fn:()=>this.promoteBusiness(biz.id)},
        {area:'equipamiento',ic:'⚙️',lb:'Equipamiento 3D (Inversor, Cámaras, Seguridad, Limpieza)',sub:`Espacio ${biz.spaceUsed}/${biz.spaceMax} · ⚡ ${biz.powerUsed}/${biz.powerMax}W · ${hasInv?'🔋 Con inversor':'Sin inversor'}`,price:'Instalar',fn:()=>{this.openManagerDlg('equip',biz.id)}},
        {area:'equipamiento',ic:'🏗️',lb:`Expansiones Físicas y Evolución (${biz.expansions.length})`,sub:'Ampliación, 2.º nivel, inversor industrial, seguridad, remodelación',price:'Obras',fn:()=>{this.openManagerDlg('expand',biz.id)}},
        {area:'seguridad',ic:'🎨',lb:'Pisos, Paredes y Limpieza del Local',sub:`Limpieza ${biz.cleanliness??85}% · Seguridad ${secScore}/100 · Acabados 3D`,price:'Diseñar',fn:()=>{this.openManagerDlg('decor',biz.id)}},
        {area:'seguridad',ic:'🛡️',lb:`Seguridad y Respaldo (${secScore}/100)`,sub:'Instala cámaras, blindaje o inversor desde equipamiento 3D',price:'Equipos',fn:()=>{this.openManagerDlg('equip',biz.id)}}
      );
    }
    allActions.push(
      {area:'resumen',ic:'🏗️',lb:'Fundar Nuevo Establecimiento / Sucursal (A–F)',sub:'Abre un nuevo negocio o alquila un local comercial',price:'Fundar',fn:()=>{this.openManagerDlg('fundar')}},
      {area:'finanzas',ic:'📊',lb:'Mercado y Competencia de Isla Cero',sub:'Consulta cuota de mercado y compra otros negocios',price:'Ver',fn:()=>{this.openManagerDlg('mercado')}}
    );
    const actions=activeBizArea==='resumen'
      ?allActions
      :allActions.filter(a=>a.area===activeBizArea);

    const bizAlerts=[];
    if(biz){
      if(biz.status!=='open')bizAlerts.push('🔴 Local cerrado: requiere recapitalización para reabrir.');
      if(!operation.ok)bizAlerts.push(`⚠️ Operación limitada: ${operation.reason}`);
      if((biz.invDisplayed||0)+(biz.invStored||0)<=4)bizAlerts.push('📦 Queda poca mercancía. Encarga abastecimiento al proveedor.');
      if(typeof biz.waterStock==='number'&&biz.waterStock<=3)bizAlerts.push(`💧 Quedan pocas botellas de agua (${biz.waterStock}).`);
      if(biz.pendingOrders.length)bizAlerts.push(`🚚 ${biz.pendingOrders.length} pedido(s) de proveedor en camino.`);
      if((biz.cleanliness??85)<55)bizAlerts.push(`🧹 Limpieza baja (${biz.cleanliness}%): reduce satisfacción de clientes.`);
    }
    const lastLedger=biz&&biz.register&&biz.register.ledger?biz.register.ledger[0]:null;
    const kpiHtml=biz?`<div class="dash-kpis"><div><small>Ventas recientes</small><strong>$${lastLedger?lastLedger.gross:(biz.stats?.totalSales||0)}</strong></div><div><small>Beneficio est.</small><strong style="color:${(lastLedger?.net??0)>=0?'var(--ok)':'#fb7185'}">$${lastLedger?lastLedger.net:0}</strong></div><div><small>Dinero en caja</small><strong>$${biz.cash}</strong></div><div><small>Clientes</small><strong>${lastLedger?lastLedger.served:(biz.stats?.customersServed||0)}</strong></div></div>`:'';
    const alertsHtml=bizAlerts.length?`<div class="dash-alerts">${bizAlerts.map(al=>`<div>${esc(al)}</div>`).join('')}</div>`:'';
    const tabBar=biz?`<div class="store-tabs" role="tablist" aria-label="Áreas del negocio">${bizAreaTabs.map(([k,lb])=>`<button type="button" role="tab" aria-selected="${k===activeBizArea}" class="${k===activeBizArea?'on':''}" data-mgr-area="${k}">${lb}</button>`).join('')}</div>`:'';

    const regional=S.worldExp?.homes||{};
    const regionalHomes=[['Residencial Colina Verde · Lomas del Oeste',regional.lomasOwn],['Condominio Brisas del Sur · Ensanche Sur',regional.ensancheOwn]].filter(([,owned])=>owned);
    const completedExpHtml=biz&&biz.expansions.length?`<div class="store-notice">✓ Mejoras: ${biz.expansions.map(id=>esc(BIZ_EXPANSIONS[id]?.n||id)).join(' · ')}</div>`:'';
    const regionalHtml=(homes.length||regionalHomes.length)?`<div class="card"><h4>🏘️ Viviendas registradas (gestionar en Mi Hogar)</h4>${homes.map(p=>`<div>🏠 ${esc(p.n)} · ${p.expansions.length} ampliaciones · $${p.value}</div>`).join('')}${regionalHomes.map(([name])=>`<div>${esc(name)} · Propia</div>`).join('')}</div>`:'';
    const html=`<div class="storefront"><div class="store-hero"><small>ECOSISTEMA EMPRESARIAL · ${biz?(biz.status==='open'?'🟢 OPERATIVO':'🔴 CERRADO'):'SIN LOCAL'}</small><strong>${biz?`${BIZ_CATALOG[biz.type]?.ic||'🏪'} ${esc(biz.name)}`:'Mis Negocios y Propiedades'}</strong><span>${biz?`${esc(DINFO[biz.dist]?.n||biz.dist)} · ${esc(BIZ_CATALOG[biz.type]?.n||biz.type)} · ${local?`X ${Math.round(local.x)}, Z ${Math.round(local.z)}`:'Sin mapa'} · ${operation.ok?'🟢 Operativo':`⚠️ ${esc(operation.reason)}`}`:'Funda un negocio, instala equipamiento 3D y expande tus propiedades.'}</span>`
      +(biz?`<div class="store-balances"><b>💵 Caja: $${biz.cash}</b><b>📦 ${biz.invDisplayed}/${biz.invStored}</b><b>👥 ${biz.employees.length}</b><b>⭐ ${biz.rep}/100</b><b>🧹 ${biz.cleanliness??85}%</b><b>🛡️ ${secScore}/100</b></div>`:`<div class="store-balances"><b>💵 Efectivo: $${S.m}</b><b>🏠 Propiedades: ${homes.length}</b></div>`)
      +`${completedExpHtml}</div>${kpiHtml}${alertsHtml}${tabBar}<div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-mgr-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div>${regionalHtml}`
      +`<button type="button" class="store-back" data-mgr-back>← Volver al Teléfono</button></div>`;
    show({n:'🏢 Mis negocios y propiedades',phone:1,o:()=>[]},'Selecciona un local o vivienda y gestiona sus mejoras 3D.',html);
    if(typeof document!=='undefined'){
      document.querySelectorAll('#dv [data-mgr-area]').forEach(btn=>btn.addEventListener('click',()=>this.openManagerDlg('mis_negocios',biz?.id,btn.dataset.mgrArea)));
      document.querySelectorAll('#dv [data-mgr-act]').forEach(btn=>btn.addEventListener('click',()=>{
        const act=actions[Number(btn.dataset.mgrAct)];if(!act)return;
        const msg=act.fn();
        if(act.stay){if(msg)toast(msg);this.openManagerDlg('mis_negocios',biz?.id,activeBizArea)}
      }));
      const back=document.querySelector('#dv [data-mgr-back]');
      if(back)back.addEventListener('click',()=>menu('home'));
    }
  }
};
if(typeof window!=='undefined')window.BIZ_ECO=BIZ_ECO;
