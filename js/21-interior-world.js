// ISLA CERO — 21: INTERIOR WORLD SYSTEM — Arquitectura Interior Modular, Variaciones por Categoría,
// Estilos Decorativos, Validación de Circulación, Personalización Estructural y Evolución Persistente

const INTERIOR_STYLES={
  moderno:{id:'moderno',n:'Moderno',wallCol:'#f1f5f9',floorCol:'#cbd5e1',trimCol:'#334155',light:'LED neutro',clutter:0.1,wear:0.05},
  tradicional:{id:'tradicional',n:'Tradicional Caribeño',wallCol:'#fef3c7',floorCol:'#d6a77a',trimCol:'#92400e',light:'Cálida',clutter:0.25,wear:0.2},
  economico:{id:'economico',n:'Económico',wallCol:'#e7e5e4',floorCol:'#a8a29e',trimCol:'#78716c',light:'Bombilla básica',clutter:0.35,wear:0.35},
  industrial:{id:'industrial',n:'Industrial',wallCol:'#cbd5e1',floorCol:'#64748b',trimCol:'#1e293b',light:'Tubos fluorescentes',clutter:0.3,wear:0.25},
  comercial:{id:'comercial',n:'Comercial',wallCol:'#fff7ed',floorCol:'#e2e8f0',trimCol:'#ea580c',light:'Blanca brillante',clutter:0.2,wear:0.15},
  familiar:{id:'familiar',n:'Familiar',wallCol:'#fef9c3',floorCol:'#c28b5b',trimCol:'#b45309',light:'Cálida hogareña',clutter:0.4,wear:0.22},
  minimalista:{id:'minimalista',n:'Minimalista',wallCol:'#ffffff',floorCol:'#e5e7eb',trimCol:'#0f172a',light:'Indirecta',clutter:0.05,wear:0.02},
  deteriorado:{id:'deteriorado',n:'Deteriorado',wallCol:'#d6d3d1',floorCol:'#78716c',trimCol:'#44403c',light:'Parpadeante',clutter:0.75,wear:0.75},
  remodelado:{id:'remodelado',n:'Remodelado',wallCol:'#ecfeff',floorCol:'#bae6fd',trimCol:'#0369a1',light:'LED cálido',clutter:0.12,wear:0.05},
  lujo:{id:'lujo',n:'Lujo VIP',wallCol:'#f8fafc',floorCol:'#334155',trimCol:'#d97706',light:'Arquitectónica cálida',clutter:0.04,wear:0.01}
};

// Plantillas arquitectónicas diferenciadas (dimensiones, zonas, paredes estructurales/divisorias, puertas, ventanas y mobiliario funcional)
const INTERIOR_ARCHETYPES={
  // --- VIVIENDAS (múltiples tipos con topologías totalmente distintas) ---
  viv_estudio:{
    cat:'vivienda',sub:'Apartamento Estudio',style:'economico',w:10,d:8,levels:1,
    rooms:[
      {id:'ambiente_unico',n:'Sala-Cocina-Dormitorio Integrado',x:0,z:0,w:7,d:8,zone:'living'},
      {id:'bano',n:'Baño Compacto',x:7,z:0,w:3,d:5,zone:'bath'},
      {id:'entrada',n:'Acceso',x:7,z:5,w:3,d:3,zone:'entry'}
    ],
    walls:[{id:'w1',x1:7,z1:0,x2:7,z2:5,structural:false}],
    doors:[{from:'ambiente_unico',to:'bano',x:7,z:2},{from:'ambiente_unico',to:'entrada',x:7,z:6}],
    furniture:[
      {k:'bed',n:'Cama individual',room:'ambiente_unico',x:1,z:1,func:'sleep'},
      {k:'stove',n:'Cocineta integrada',room:'ambiente_unico',x:4,z:1,func:'cook'},
      {k:'shower',n:'Ducha',room:'bano',x:8,z:1,func:'wash'}
    ]
  },
  viv_casa_tradicional:{
    cat:'vivienda',sub:'Casa Tradicional Caribeña',style:'tradicional',w:16,d:12,levels:1,
    rooms:[
      {id:'galeria',n:'Galería Frontal',x:0,z:9,w:16,d:3,zone:'entry'},
      {id:'sala_comedor',n:'Sala y Comedor',x:0,z:4,w:9,d:5,zone:'living'},
      {id:'cocina',n:'Cocina Independiente',x:9,z:4,w:7,d:5,zone:'kitchen'},
      {id:'hab1',n:'Dormitorio Principal',x:0,z:0,w:6,d:4,zone:'bedroom'},
      {id:'bano',n:'Baño Privado',x:6,z:0,w:4,d:4,zone:'bath'},
      {id:'patio',n:'Patio Trasero y Lavadero',x:10,z:0,w:6,d:4,zone:'yard'}
    ],
    walls:[
      {id:'w_ext_gal',x1:0,z1:9,x2:16,z2:9,structural:true},
      {id:'w_kit',x1:9,z1:4,x2:9,z2:9,structural:false},
      {id:'w_hab',x1:6,z1:0,x2:6,z2:4,structural:false}
    ],
    doors:[
      {from:'galeria',to:'sala_comedor',x:4,z:9},{from:'sala_comedor',to:'cocina',x:9,z:6},
      {from:'sala_comedor',to:'hab1',x:3,z:4},{from:'sala_comedor',to:'bano',x:7,z:4},
      {from:'cocina',to:'patio',x:12,z:4}
    ],
    furniture:[
      {k:'sofa',n:'Sofá familiar',room:'sala_comedor',x:2,z:5,func:'rest'},
      {k:'table',n:'Comedor de madera',room:'sala_comedor',x:6,z:6,func:'eat'},
      {k:'stove',n:'Estufa y despensa',room:'cocina',x:11,z:5,func:'cook'},
      {k:'bed',n:'Cama matrimonial',room:'hab1',x:1,z:1,func:'sleep'},
      {k:'shower',n:'Ducha privada',room:'bano',x:7,z:1,func:'wash'}
    ]
  },
  viv_lujo_2niv:{
    cat:'vivienda',sub:'Residencia de Lujo (2 Niveles)',style:'lujo',w:20,d:14,levels:2,
    rooms:[
      {id:'vestibulo',n:'Vestíbulo Panorámico',x:0,z:10,w:12,d:4,zone:'entry'},
      {id:'gran_sala',n:'Gran Sala de Estar',x:0,z:4,w:10,d:6,zone:'living'},
      {id:'cocina_gourmet',n:'Cocina Gourmet con Isla',x:10,z:4,w:10,d:6,zone:'kitchen'},
      {id:'oficina',n:'Oficina Ejecutiva',x:12,z:10,w:8,d:4,zone:'office'},
      {id:'suite',n:'Suite Master (Nivel 2)',x:0,z:0,w:8,d:4,zone:'bedroom'},
      {id:'bano_spa',n:'Baño Spa VIP (Nivel 2)',x:8,z:0,w:5,d:4,zone:'bath'},
      {id:'terraza',n:'Terraza con Vista al Caribe',x:13,z:0,w:7,d:4,zone:'yard'}
    ],
    walls:[
      {id:'w_struct_main',x1:10,z1:4,x2:10,z2:10,structural:true},
      {id:'w_ofc',x1:12,z1:10,x2:12,z2:14,structural:false}
    ],
    doors:[
      {from:'vestibulo',to:'gran_sala',x:5,z:10},{from:'vestibulo',to:'oficina',x:12,z:12},
      {from:'gran_sala',to:'cocina_gourmet',x:10,z:7},{from:'gran_sala',to:'suite',x:4,z:4},
      {from:'suite',to:'bano_spa',x:8,z:2},{from:'cocina_gourmet',to:'terraza',x:15,z:4}
    ],
    furniture:[
      {k:'sofa',n:'Sala de diseñador',room:'gran_sala',x:3,z:6,func:'rest'},
      {k:'tv',n:'Smart TV 65"',room:'gran_sala',x:1,z:5,func:'entertain'},
      {k:'fridge',n:'Nevera doble puerta',room:'cocina_gourmet',x:16,z:5,func:'store_food'},
      {k:'desk',n:'Escritorio ejecutivo',room:'oficina',x:15,z:11,func:'work'},
      {k:'bed',n:'Cama King VIP',room:'suite',x:2,z:1,func:'sleep'},
      {k:'shower',n:'Jacuzzi Spa',room:'bano_spa',x:9,z:1,func:'wash'}
    ]
  },

  // --- TRES VARIACIONES DISTINTAS DE COLMADO (nunca iguales!) ---
  colmado_pequeno_frontal:{
    cat:'colmado',sub:'Colmado Pequeño · Mostrador Frontal',style:'tradicional',w:11,d:9,levels:1,
    rooms:[
      {id:'atencion',n:'Área de Atención Frontal',x:0,z:5,w:11,d:4,zone:'sales'},
      {id:'mostrador_z',n:'Mostrador y Caja',x:0,z:2,w:7,d:3,zone:'counter'},
      {id:'neveras_z',n:'Zona de 2 Neveras',x:7,z:2,w:4,d:3,zone:'cold'},
      {id:'almacen',n:'Almacén Reducido',x:0,z:0,w:11,d:2,zone:'storage'}
    ],
    walls:[{id:'w_alm',x1:0,z1:2,x2:11,z2:2,structural:false}],
    doors:[{from:'atencion',to:'mostrador_z',x:3,z:5},{from:'atencion',to:'neveras_z',x:8,z:5},{from:'mostrador_z',to:'almacen',x:2,z:2}],
    furniture:[
      {k:'counter',n:'Mostrador frontal',room:'mostrador_z',x:2,z:3,func:'sell'},
      {k:'fridge',n:'Nevera de bebidas #1',room:'neveras_z',x:8,z:3,func:'cold'},
      {k:'shelf',n:'Estiba de sacos',room:'almacen',x:4,z:0,func:'stock'}
    ]
  },
  colmado_pasillos_amplio:{
    cat:'colmado',sub:'Colmado Amplio · Distribución en Pasillos',style:'comercial',w:16,d:11,levels:1,
    rooms:[
      {id:'pasillos',n:'Pasillos de Autoservicio',x:0,z:4,w:10,d:7,zone:'sales'},
      {id:'bebidas',n:'Área de Bebidas y Neveras Laterales',x:10,z:4,w:6,d:7,zone:'cold'},
      {id:'caja',n:'Zona de Caja Rápida',x:0,z:0,w:6,d:4,zone:'counter'},
      {id:'almacen_ind',n:'Almacén Independiente y Recepción',x:6,z:0,w:10,d:4,zone:'storage'}
    ],
    walls:[{id:'w_alm2',x1:6,z1:0,x2:6,z2:4,structural:false},{id:'w_back',x1:6,z1:4,x2:16,z2:4,structural:true}],
    doors:[{from:'pasillos',to:'bebidas',x:10,z:7},{from:'pasillos',to:'caja',x:3,z:4},{from:'caja',to:'almacen_ind',x:6,z:2}],
    furniture:[
      {k:'shelf',n:'Góndolas en pasillos',room:'pasillos',x:3,z:6,func:'display'},
      {k:'fridge',n:'Batería de neveras laterales',room:'bebidas',x:13,z:6,func:'cold'},
      {k:'counter',n:'Caja con lector',room:'caja',x:2,z:1,func:'sell'},
      {k:'crates',n:'Recepción de proveedores',room:'almacen_ind',x:11,z:1,func:'stock'}
    ]
  },
  colmado_esquina_familiar:{
    cat:'colmado',sub:'Colmado Familiar · Mostrador en Esquina',style:'familiar',w:12,d:10,levels:1,
    rooms:[
      {id:'entrada_esq',n:'Entrada Esquinera y Coro',x:0,z:5,w:6,d:5,zone:'sales'},
      {id:'mostrador_esq',n:'Mostrador en Esquina',x:6,z:5,w:6,d:5,zone:'counter'},
      {id:'trastienda',n:'Mercancía Acumulada e Improvisada',x:0,z:0,w:8,d:5,zone:'storage'},
      {id:'rincon_fam',n:'Rincón Familiar Trasero',x:8,z:0,w:4,d:5,zone:'rest'}
    ],
    walls:[{id:'w_fam',x1:8,z1:0,x2:8,z2:5,structural:false}],
    doors:[{from:'entrada_esq',to:'mostrador_esq',x:6,z:7},{from:'entrada_esq',to:'trastienda',x:3,z:5},{from:'trastienda',to:'rincon_fam',x:8,z:2}],
    furniture:[
      {k:'counter',n:'Mostrador antiguo en L',room:'mostrador_esq',x:8,z:7,func:'sell'},
      {k:'crates',n:'Cajas apiladas',room:'trastienda',x:2,z:2,func:'stock'},
      {k:'sofa',n:'Sillón gastado familiar',room:'rincon_fam',x:9,z:2,func:'rest'}
    ]
  },

  // --- FERRETERÍA ---
  ferreteria:{
    cat:'ferreteria',sub:'Ferretería y Materiales',style:'industrial',w:18,d:12,levels:1,
    rooms:[
      {id:'exhibicion',n:'Exhibición y Herramientas',x:0,z:5,w:10,d:7,zone:'sales'},
      {id:'mostrador',n:'Mostrador y Despacho',x:10,z:5,w:8,d:7,zone:'counter'},
      {id:'materiales',n:'Zona de Materiales Voluminosos',x:0,z:0,w:11,d:5,zone:'materials'},
      {id:'almacen_ferr',n:'Almacén y Carga',x:11,z:0,w:7,d:5,zone:'storage'}
    ],
    walls:[{id:'w_mat',x1:11,z1:0,x2:11,z2:5,structural:true}],
    doors:[{from:'exhibicion',to:'mostrador',x:10,z:8},{from:'exhibicion',to:'materiales',x:5,z:5},{from:'mostrador',to:'almacen_ferr',x:14,z:5}],
    furniture:[
      {k:'shelf',n:'Estanterías pesadas de herramientas',room:'exhibicion',x:3,z:7,func:'display'},
      {k:'counter',n:'Mostrador de despacho',room:'mostrador',x:13,z:8,func:'sell'},
      {k:'crates',n:'Sacos de cemento y varillas',room:'materiales',x:4,z:2,func:'stock'},
      {k:'bench',n:'Zona de corte y carga',room:'almacen_ferr',x:14,z:2,func:'load'}
    ]
  },

  // --- PICA POLLO ---
  picapollo:{
    cat:'picapollo',sub:'Pica Pollo Caribeño',style:'comercial',w:14,d:10,levels:1,
    rooms:[
      {id:'clientes',n:'Área de Clientes y Espera',x:0,z:6,w:14,d:4,zone:'dining'},
      {id:'despacho',n:'Mostrador y Caja',x:0,z:3,w:6,d:3,zone:'counter'},
      {id:'cocina_frit',n:'Cocina de Freidoras y Campana',x:6,z:3,w:8,d:3,zone:'kitchen'},
      {id:'preparacion',n:'Preparación y Lavado',x:0,z:0,w:8,d:3,zone:'prep'},
      {id:'frio',n:'Refrigeración y Almacén',x:8,z:0,w:6,d:3,zone:'cold'}
    ],
    walls:[{id:'w_coc',x1:6,z1:3,x2:6,z2:6,structural:false},{id:'w_prep',x1:8,z1:0,x2:8,z2:3,structural:false}],
    doors:[
      {from:'clientes',to:'despacho',x:3,z:6},{from:'despacho',to:'cocina_frit',x:6,z:4},
      {from:'cocina_frit',to:'preparacion',x:6,z:3},{from:'preparacion',to:'frio',x:8,z:1}
    ],
    furniture:[
      {k:'counter',n:'Caja y barra de despacho',room:'despacho',x:2,z:4,func:'sell'},
      {k:'stove',n:'Freidoras industriales + campana',room:'cocina_frit',x:10,z:4,func:'cook'},
      {k:'table',n:'Mesa inox de sazón',room:'preparacion',x:3,z:1,func:'prep'},
      {k:'fridge',n:'Congelador de aves',room:'frio',x:11,z:1,func:'cold'}
    ]
  },

  // --- RESTAURANTE ---
  restaurante:{
    cat:'restaurante',sub:'Restaurante Criollo Completo',style:'remodelado',w:20,d:13,levels:1,
    rooms:[
      {id:'recepcion',n:'Recepción y Barra',x:0,z:9,w:7,d:4,zone:'entry'},
      {id:'salon_mesas',n:'Salón de Mesas',x:7,z:5,w:13,d:8,zone:'dining'},
      {id:'cocina_rest',n:'Cocina Caliente',x:0,z:4,w:7,d:5,zone:'kitchen'},
      {id:'prep_alm',n:'Preparación y Almacén',x:0,z:0,w:10,d:4,zone:'storage'},
      {id:'banos_emp',n:'Baños y Área de Empleados',x:10,z:0,w:10,d:5,zone:'staff'}
    ],
    walls:[{id:'w_rcoc',x1:7,z1:4,x2:7,z2:9,structural:true},{id:'w_stf',x1:10,z1:0,x2:10,z2:5,structural:false}],
    doors:[
      {from:'recepcion',to:'salon_mesas',x:7,z:10},{from:'recepcion',to:'cocina_rest',x:3,z:9},
      {from:'cocina_rest',to:'prep_alm',x:4,z:4},{from:'salon_mesas',to:'banos_emp',x:14,z:5}
    ],
    furniture:[
      {k:'counter',n:'Recepción y caja',room:'recepcion',x:2,z:10,func:'sell'},
      {k:'table',n:'Mesas de comensales',room:'salon_mesas',x:12,z:8,func:'eat'},
      {k:'stove',n:'Cocina profesional',room:'cocina_rest',x:3,z:6,func:'cook'},
      {k:'fridge',n:'Despensa refrigerada',room:'prep_alm',x:4,z:1,func:'cold'}
    ]
  },

  // --- CENTRO TECNOLÓGICO ---
  centro_tech:{
    cat:'tecnologia',sub:'Centro Tecnológico y Reparaciones',style:'moderno',w:16,d:11,levels:1,
    rooms:[
      {id:'exhib_tech',n:'Exhibición de Equipos y Vitrinas',x:0,z:5,w:9,d:6,zone:'sales'},
      {id:'atencion_tech',n:'Mostrador y Soporte',x:9,z:5,w:7,d:6,zone:'counter'},
      {id:'lab_rep',n:'Laboratorio de Reparación',x:0,z:0,w:8,d:5,zone:'repair'},
      {id:'alm_ofc',n:'Almacén de Piezas y Oficina',x:8,z:0,w:8,d:5,zone:'office'}
    ],
    walls:[{id:'w_lab',x1:8,z1:0,x2:8,z2:5,structural:false}],
    doors:[{from:'exhib_tech',to:'atencion_tech',x:9,z:8},{from:'exhib_tech',to:'lab_rep',x:4,z:5},{from:'atencion_tech',to:'alm_ofc',x:12,z:5}],
    furniture:[
      {k:'vitrine',n:'Vitrinas de celulares y laptops',room:'exhib_tech',x:3,z:7,func:'display'},
      {k:'counter',n:'Mostrador de diagnóstico',room:'atencion_tech',x:12,z:7,func:'sell'},
      {k:'bench',n:'Banco electrónico y soldador',room:'lab_rep',x:3,z:2,func:'repair'},
      {k:'desk',n:'Oficina de inventario',room:'alm_ofc',x:11,z:2,func:'admin'}
    ]
  },

  // --- OFICINA PEQUEÑA ---
  oficina_pequena:{
    cat:'oficina',sub:'Oficina Administrativa Pequeña',style:'minimalista',w:13,d:9,levels:1,
    rooms:[
      {id:'recep_ofc',n:'Recepción',x:0,z:5,w:6,d:4,zone:'entry'},
      {id:'espacio_abierto',n:'Área de Trabajo Abierto',x:6,z:0,w:7,d:9,zone:'office'},
      {id:'archivo_bano',n:'Archivo y Baño',x:0,z:0,w:6,d:5,zone:'archive'}
    ],
    walls:[{id:'w_arc',x1:6,z1:0,x2:6,z2:5,structural:false}],
    doors:[{from:'recep_ofc',to:'espacio_abierto',x:6,z:7},{from:'recep_ofc',to:'archivo_bano',x:3,z:5}],
    furniture:[
      {k:'desk',n:'Recepción',room:'recep_ofc',x:2,z:6,func:'admin'},
      {k:'desk',n:'Puestos de oficina',room:'espacio_abierto',x:9,z:4,func:'work'},
      {k:'shelf',n:'Archivadores',room:'archivo_bano',x:2,z:2,func:'archive'}
    ]
  },

  // --- EMPRESA GRANDE ---
  empresa_grande:{
    cat:'empresa',sub:'Sede Empresarial Corporativa (2 Niveles)',style:'moderno',w:22,d:14,levels:2,
    rooms:[
      {id:'lobby_corp',n:'Recepción Corporativa',x:0,z:10,w:10,d:4,zone:'entry'},
      {id:'open_office',n:'Espacio Abierto de Departamentos',x:0,z:4,w:12,d:6,zone:'office'},
      {id:'sala_juntas',n:'Sala de Reuniones',x:12,z:8,w:10,d:6,zone:'meeting'},
      {id:'dir_gen',n:'Oficinas Ejecutivas Individuales',x:12,z:3,w:10,d:5,zone:'exec'},
      {id:'cuarto_tec',n:'Cuarto Técnico y Servidores',x:0,z:0,w:7,d:4,zone:'tech'},
      {id:'area_emp',n:'Comedor de Empleados y Baños',x:7,z:0,w:8,d:4,zone:'staff'},
      {id:'alm_corp',n:'Archivo Central y Almacén',x:15,z:0,w:7,d:3,zone:'storage'}
    ],
    walls:[
      {id:'w_corp_str',x1:12,z1:3,x2:12,z2:14,structural:true},
      {id:'w_srv',x1:7,z1:0,x2:7,z2:4,structural:true}
    ],
    doors:[
      {from:'lobby_corp',to:'open_office',x:5,z:10},{from:'lobby_corp',to:'sala_juntas',x:12,z:11},
      {from:'open_office',to:'dir_gen',x:12,z:6},{from:'open_office',to:'cuarto_tec',x:3,z:4},
      {from:'open_office',to:'area_emp',x:9,z:4},{from:'dir_gen',to:'alm_corp',x:17,z:3}
    ],
    furniture:[
      {k:'desk',n:'Recepción corporativa',room:'lobby_corp',x:4,z:11,func:'admin'},
      {k:'desk',n:'Estaciones de trabajo',room:'open_office',x:5,z:6,func:'work'},
      {k:'table',n:'Mesa de juntas',room:'sala_juntas',x:16,z:10,func:'meeting'},
      {k:'server',n:'Servidores centrales',room:'cuarto_tec',x:2,z:1,func:'tech'}
    ]
  },

  // --- ALMACÉN ---
  almacen_industrial:{
    cat:'almacen',sub:'Almacén Logístico y Despacho',style:'industrial',w:20,d:12,levels:1,
    rooms:[
      {id:'muelle_carga',n:'Área de Carga y Descarga',x:0,z:8,w:12,d:4,zone:'loading'},
      {id:'racks',n:'Nave Principal de Estanterías',x:0,z:0,w:14,d:8,zone:'storage'},
      {id:'control_inv',n:'Oficina de Control y Despacho',x:12,z:8,w:8,d:4,zone:'office'},
      {id:'jaula_seg',n:'Jaula de Mercancía Valiosa',x:14,z:0,w:6,d:8,zone:'secure'}
    ],
    walls:[{id:'w_sec',x1:14,z1:0,x2:14,z2:8,structural:true}],
    doors:[{from:'muelle_carga',to:'racks',x:6,z:8},{from:'muelle_carga',to:'control_inv',x:12,z:10},{from:'racks',to:'jaula_seg',x:14,z:4}],
    furniture:[
      {k:'crates',n:'Palets de carga',room:'muelle_carga',x:4,z:9,func:'load'},
      {k:'shelf',n:'Racks industriales altos',room:'racks',x:5,z:3,func:'stock'},
      {k:'desk',n:'Control de inventario',room:'control_inv',x:15,z:9,func:'admin'}
    ]
  },

  // --- TALLER MECÁNICO ---
  taller_mecanico:{
    cat:'taller',sub:'Taller Mecánico y Diagnóstico',style:'industrial',w:18,d:12,levels:1,
    rooms:[
      {id:'bahia_rep',n:'Bahía de Reparación Vehicular',x:0,z:4,w:11,d:8,zone:'repair'},
      {id:'maquinaria',n:'Zona de Compresor y Maquinaria',x:11,z:4,w:7,d:4,zone:'machinery'},
      {id:'recep_taller',n:'Recepción y Oficina',x:11,z:8,w:7,d:4,zone:'office'},
      {id:'repuestos',n:'Almacén de Emisores y Herramientas',x:0,z:0,w:12,d:4,zone:'storage'},
      {id:'vestuario',n:'Vestuario y Lavado',x:12,z:0,w:6,d:4,zone:'staff'}
    ],
    walls:[{id:'w_rep',x1:12,z1:0,x2:12,z2:4,structural:false}],
    doors:[
      {from:'recep_taller',to:'bahia_rep',x:11,z:10},{from:'bahia_rep',to:'maquinaria',x:11,z:6},
      {from:'bahia_rep',to:'repuestos',x:5,z:4},{from:'maquinaria',to:'vestuario',x:14,z:4}
    ],
    furniture:[
      {k:'bench',n:'Elevador y banco mecánico',room:'bahia_rep',x:4,z:7,func:'repair'},
      {k:'machine',n:'Compresor y balanceadora',room:'maquinaria',x:14,z:5,func:'machine'},
      {k:'shelf',n:'Estantes de emisores y bobinas',room:'repuestos',x:4,z:1,func:'stock'},
      {k:'desk',n:'Recepción de vehículos',room:'recep_taller',x:14,z:9,func:'admin'}
    ]
  },

  // --- INSTITUTO EDUCATIVO ---
  instituto_educativo:{
    cat:'educacion',sub:'Instituto Técnico y Facultad',style:'moderno',w:20,d:12,levels:1,
    rooms:[
      {id:'hall_acad',n:'Vestíbulo e Inscripciones',x:0,z:8,w:20,d:4,zone:'entry'},
      {id:'aula_1',n:'Aula Teórica',x:0,z:0,w:7,d:8,zone:'classroom'},
      {id:'taller_prac',n:'Laboratorio / Taller Práctico',x:7,z:0,w:8,d:8,zone:'lab'},
      {id:'decanato',n:'Dirección y Archivo Académico',x:15,z:0,w:5,d:8,zone:'office'}
    ],
    walls:[{id:'w_a1',x1:7,z1:0,x2:7,z2:8,structural:false},{id:'w_dec',x1:15,z1:0,x2:15,z2:8,structural:true}],
    doors:[{from:'hall_acad',to:'aula_1',x:3,z:8},{from:'hall_acad',to:'taller_prac',x:11,z:8},{from:'hall_acad',to:'decanato',x:17,z:8}],
    furniture:[
      {k:'desk',n:'Escritorio de inscripciones',room:'hall_acad',x:9,z:9,func:'admin'},
      {k:'table',n:'Pupitres y pizarra',room:'aula_1',x:3,z:3,func:'study'},
      {k:'bench',n:'Bancos de práctica técnica',room:'taller_prac',x:10,z:3,func:'practice'}
    ]
  }
};

const INTERIOR={
  ensure(){
    if(!S.interiors)S.interiors=defaultInteriors();
    const s=S.interiors;
    if(!s.blueprints)s.blueprints={};
    if(!s.customMods)s.customMods={};
    if(!s.inited)this.initWorld();
    return s;
  },

  // Fuente única Three.js para edificios, plantas y mobiliario persistente.
  // Reutiliza las entidades WSD y los interiores existentes; no crea un mundo paralelo.
  SMART_INTERIOR_ENGINE:{
    catalog:{
      bed:{category:'dormitorio',footprint:{x:.9,z:1.9},interaction:{z:.65},clearance:.3,wallAnchored:true,rotatable:true},
      sofa:{category:'sala',footprint:{x:2.2,z:.95},interaction:{z:.75},clearance:.45,wallAnchored:true,rotatable:true},
      fridge:{category:'cocina',footprint:{x:.9,z:.8},interaction:{z:.75},clearance:.6,wallAnchored:true,rotatable:true},
      stove:{category:'cocina',footprint:{x:.9,z:.75},interaction:{z:.55},clearance:.45,wallAnchored:true,rotatable:true},
      counter:{category:'comercio',footprint:{x:1.2,z:.8},interaction:{z:.75},clearance:.65,wallAnchored:true,rotatable:true},
      table:{category:'comedor',footprint:{x:1.2,z:.75},interaction:{x:.45,z:.45},clearance:.45,wallAnchored:false,rotatable:true},
      chair:{category:'comedor',footprint:{x:.48,z:.48},interaction:{z:.35},clearance:.25,wallAnchored:false,rotatable:true},
      toilet:{category:'baño',footprint:{x:.42,z:.62},interaction:{z:.55},clearance:.55,wallAnchored:true,rotatable:true},
      shower:{category:'baño',footprint:{x:.9,z:.9},interaction:{z:.25},clearance:.35,wallAnchored:true,rotatable:true},
      wardrobe:{category:'dormitorio',footprint:{x:1.2,z:.58},interaction:{z:.75},clearance:.55,wallAnchored:true,rotatable:true},
      tv:{category:'sala',footprint:{x:1.1,z:.12},interaction:{z:1.8},clearance:.8,wallAnchored:true,rotatable:true}
    },

    placementMetadata(object){
      if(!object)return null;
      const kind=String(object.k||'');
      const catalogEntry=this.catalog[kind];
      const width=Number(object.w)||catalogEntry&&catalogEntry.footprint.x||.7;
      const depth=Number(object.d)||catalogEntry&&catalogEntry.footprint.z||.7;
      return{
        kind,category:catalogEntry&&catalogEntry.category||'general',
        footprint:{x:width,z:depth},
        interaction:catalogEntry&&catalogEntry.interaction||{x:.35,z:.35},
        clearance:catalogEntry&&catalogEntry.clearance||.35,
        wallAnchored:!!(catalogEntry&&catalogEntry.wallAnchored),
        rotatable:catalogEntry?catalogEntry.rotatable!==false:true
      };
    },

    validatePlacement(floor,object){
      const violations=[];
      if(!floor||!object)return{ok:false,violations:[{rule:'PLACEMENT_INPUT',detail:'Falta planta o objeto'}]};
      const metadata=this.placementMetadata(object);
      const hw=(floor.w||10)/2,hd=(floor.d||8)/2;
      const x0=object.x-object.w/2,x1=object.x+object.w/2;
      const z0=object.z-object.d/2,z1=object.z+object.d/2;
      if(x0<-hw-.02||x1>hw+.02||z0<-hd-.02||z1>hd+.02)
        violations.push({rule:'BOUNDS',item:object.n||object.k,detail:'El objeto sale de la planta'});
      for(const wall of floor.walls||[]){
        if(!Array.isArray(wall)||wall.length<4)continue;
        const wx0=wall[0],wz0=wall[1],wx1=wall[2],wz1=wall[3];
        const overlap=x0<wx1+.02&&x1>wx0-.02&&z0<wz1+.02&&z1>wz0-.02;
        if(overlap)violations.push({rule:'NO_OVERLAP',item:object.n||object.k,detail:'Atraviesa una pared'});
      }
      for(const other of floor.objects||[]){
        if(other===object||!other)continue;
        const ax0=object.x-(object.w||metadata.footprint.x)/2;
        const ax1=object.x+(object.w||metadata.footprint.x)/2;
        const az0=object.z-(object.d||metadata.footprint.z)/2;
        const az1=object.z+(object.d||metadata.footprint.z)/2;
        const bx0=other.x-(other.w||1)/2,bx1=other.x+(other.w||1)/2;
        const bz0=other.z-(other.d||1)/2,bz1=other.z+(other.d||1)/2;
        if(ax0<bx1-.02&&ax1>bx0+.02&&az0<bz1-.02&&az1>bz0+.02)
          violations.push({rule:'NO_OVERLAP',item:object.n||object.k,detail:`Solapa con ${other.n||other.k}`});
      }
      if(metadata.wallAnchored){
        const distance=Math.min(hw-Math.abs(object.x),hd-Math.abs(object.z));
        if(distance>metadata.clearance+.15)
          violations.push({rule:'WALL_PROXIMITY',item:object.n||object.k,
            detail:`Requiere proximidad a pared dentro de ${metadata.clearance.toFixed(2)}m`});
      }
      return{ok:violations.length===0,metadata,violations};
    },

    validateNavigation(floor){
      const violations=[];
      if(!floor)return{ok:false,violations:[{rule:'NAVIGATION_FLOOR',detail:'Falta la planta'}]};
      const entryWidth=Math.max(.8,Number(floor.dw)||1.8);
      const objects=Array.isArray(floor.objects)?floor.objects:[];
      const entrySide=floor.entrySide||'north';
      const cx=floor.cx||0,cz=floor.cz||0;
      const entryPoint=entrySide==='north'?{x:cx,z:cz+(floor.d||6)/2}
        :entrySide==='south'?{x:cx,z:cz-(floor.d||6)/2}
          :entrySide==='east'?{x:cx+(floor.w||10)/2,z:cz}
            :{x:cx-(floor.w||10)/2,z:cz};
      for(const object of objects){
        if(!object||!Number.isFinite(object.x)||!Number.isFinite(object.z))continue;
        const dx=Math.abs(entryPoint.x-object.x),dz=Math.abs(entryPoint.z-object.z);
        if(dx<Math.max(.3,(object.w||.7)/2)&&dz<Math.max(.3,(object.d||.7)/2+entryWidth*.25))
          violations.push({rule:'ENTRY_CLEARANCE',item:object.n||object.k,
            detail:'Un objeto invade el acceso principal'});
      }
      if(entryWidth<.8)violations.push({rule:'ENTRY_WIDTH',detail:'La entrada es inferior a 0.80 m'});
      return{ok:violations.length===0,entryPoint,entryWidth,violations};
    },

    buildDefinition(building){
      if(!building)return null;
      const interior=building.int||(typeof FLOORS!=='undefined'&&FLOORS[building.id])||{};
      const floorObjects=Array.isArray(interior.st)?interior.st
        :Array.isArray(interior.objects)?interior.objects:[];
      const entrySide=interior.entrySide||building.int&&building.int.entrySide||'north';
      const parcelId=building.parcelId||(typeof WSD!=='undefined'&&WSD.entityParcel
        ?WSD.entityParcel(building.id||'')?.id:'')||'';
      return{
        id:building.int&&building.int.id||building.id||'',
        parcelId,
        owner:building.owner||S.owner||'',
        occupants:Array.isArray(building.occupants)?building.occupants.slice():[],
        exterior:{
          x:Number(building.x)||0,z:Number(building.z)||0,
          width:Number(building.w)||8,depth:Number(building.d)||6,
          height:Number(building.h)||3,rotation:Number(building.rotation)||0,
          entrySide
        },
        floors:[{
          id:building.int&&building.int.id||building.id||'',
          width:Number(building.w)||interior.w||8,
          depth:Number(building.d)||interior.d||6,
          height:Number(interior.h)||2.6,
          rooms:(interior.editorZones||interior.zones||[]).map(zone=>({
            id:zone.id||zone.lb||'',name:zone.lb||zone.id||'',purpose:zone.zone||zone.purpose||'',
            x:zone.x,z:zone.z,width:zone.w,height:0,depth:zone.d
          })),
          walls:(interior.walls||[]).map(wall=>Array.isArray(wall)?wall.slice():wall),
          doors:floorObjects.filter(object=>object&&object.k==='door').map(object=>({...object})),
          windows:floorObjects.filter(object=>object&&object.k==='window').map(object=>({...object})),
          objects:floorObjects.map(object=>({...object}))
        }],
        infrastructure:{ubox:Array.isArray(building.ubox)?building.ubox.slice():[],
          electric:interior.electric||null,water:interior.water||null,net:interior.net||null},
        seed:INTERIOR.smarterSeed(building.int&&building.int.id||building.id||building.n||'isla-cero'),
        migrationVersion:2
      };
    },

    getOrCreate(building){
      if(!S.interiors)S.interiors=defaultInteriors();
      if(!S.interiors.definitions)S.interiors.definitions={};
      const id=building&&building.int&&building.int.id||building&&building.id||'';
      if(!id)return null;
      const existing=S.interiors.definitions[id];
      if(existing&&existing.migrationVersion>=2)return existing;
      const definition=this.buildDefinition(building);
      if(definition)S.interiors.definitions[id]=definition;
      return definition||null;
    },

    validate(definition){
      const violations=[];
      if(!definition||!definition.id)violations.push({rule:'ARCHITECTURE_ID',detail:'Falta ID arquitectónico'});
      if(!Array.isArray(definition&&definition.floors)||!definition.floors.length)
        violations.push({rule:'ARCHITECTURE_FLOORS',detail:'El edificio no tiene plantas persistentes'});
      for(const floor of definition&&definition.floors||[]){
        if(!(Number(floor.width)>0&&Number(floor.depth)>0&&Number(floor.height)>0))
          violations.push({rule:'ARCHITECTURE_BOUNDS',item:floor.id,detail:'Dimensiones físicas inválidas'});
      }
      return{ok:violations.length===0,violations};
    },

    persistModification(buildingId,operation){
      if(!buildingId||!operation||typeof operation!=='object')return{ok:false,reason:'invalid-operation'};
      if(!S.interiors)S.interiors=defaultInteriors();
      if(!S.interiors.customMods)S.interiors.customMods={};
      const list=S.interiors.customMods[buildingId]||(S.interiors.customMods[buildingId]=[]);
      const reversible={...operation,at:typeof tm==='number'?tm:0,
        id:`${buildingId}:${list.length}:${INTERIOR.smarterSeed(operation.kind||'mod')}`};
      list.push(reversible);
      if(typeof S.spatial==='object')S.spatial.mutations&&(S.spatial.mutations.version=(S.spatial.mutations.version||0)+1);
      return{ok:true,operation:reversible};
    },

    undoModification(buildingId,operationId){
      if(!S.interiors||!S.interiors.customMods)return{ok:false,reason:'no-modifications'};
      const list=S.interiors.customMods[buildingId];
      if(!Array.isArray(list))return{ok:false,reason:'no-modifications'};
      const index=list.findIndex(operation=>operation.id===operationId);
      if(index<0)return{ok:false,reason:'operation-not-found'};
      const removed=list.splice(index,1)[0];
      if(typeof S.spatial==='object')S.spatial.mutations&&(S.spatial.mutations.version=(S.spatial.mutations.version||0)+1);
      return{ok:true,operation:removed};
    },

    migrateDefinitions(){
      if(!S.interiors)S.interiors=defaultInteriors();
      if(!S.interiors.definitions)S.interiors.definitions={};
      let migrated=0;
      for(const [id,definition] of Object.entries(S.interiors.definitions)){
        if(!definition||typeof definition!=='object')continue;
        if(Number(definition.migrationVersion||1)<2){
          definition.migrationVersion=2;
          definition.source='legacy-interior';
          if(!Array.isArray(definition.floors))definition.floors=[];
          migrated++;
        }
      }
      return{ok:true,migrated};
    },

    planEvolution(definition,context){
      if(!definition||!context||typeof context!=='object')
        return{ok:false,reason:'missing-context',operations:[]};
      const budget=Math.max(0,Number(context.budget)||0);
      const purpose=String(context.purpose||definition.cat||'');
      const operations=[];
      if(context.need==='bed')
        operations.push({kind:'replace-object',category:'dormitorio',reason:'Necesidad de descanso',cost:120});
      if(context.need==='kitchen')
        operations.push({kind:'add-object',category:'cocina',reason:'Capacidad de preparación insuficiente',cost:220});
      if(context.need==='bathroom')
        operations.push({kind:'add-object',category:'baño',reason:'Capacidad sanitaria insuficiente',cost:180});
      if(context.need==='expansion'&&purpose==='vivienda')
        operations.push({kind:'add-floor',reason:'Ampliación residencial justificada',cost:500});
      const affordable=operations.filter(operation=>operation.cost<=budget);
      return{ok:true,definitionId:definition.id||'',operations:affordable,
        rejected:operations.filter(operation=>operation.cost>budget).length};
    }
  },

  smarterSeed(value){
    let hash=2166136261;
    for(let i=0;i<String(value||'').length;i++){
      hash^=String(value).charCodeAt(i);
      hash=Math.imul(hash,16777619);
    }
    return(hash>>>0).toString(36);
  },

  initWorld(){
    const s=S.interiors;
    s.inited=1;
    // Instanciar los interiores clave del mundo con arquetipos ÚNICOS (eliminando homogeneidad!)
    this.getOrCreate('cuarto_p2','viv_estudio',{owner:'Doña Lourdes',style:'economico'});
    this.getOrCreate('casa_barrio','viv_casa_tradicional',{owner:'Jugador',style:'tradicional'});
    this.getOrCreate('apto_ciudad','viv_lujo_2niv',{owner:'Jugador',style:'lujo'});
    this.getOrCreate('colmado_rosa','colmado_pequeno_frontal',{owner:'Doña Rosa',style:'tradicional'});
    this.getOrCreate('colmado_nuevo','colmado_pasillos_amplio',{owner:'Tito, colmadero',style:'comercial'});
    this.getOrCreate('colmado_familiar','colmado_esquina_familiar',{owner:'Compay Luis',style:'familiar'});
    this.getOrCreate('ferreteria_muelle','ferreteria',{owner:'Don Ernesto',style:'industrial'});
    this.getOrCreate('picapollo_sur','picapollo',{owner:'Chef Marcos',style:'comercial'});
    this.getOrCreate('restaurante_central','restaurante',{owner:'Chef Marcos',style:'remodelado'});
    this.getOrCreate('centro_tech_cero','centro_tech',{owner:'Ing. Valdés',style:'moderno'});
    this.getOrCreate('oficina_muni','oficina_pequena',{owner:'Ayuntamiento',style:'minimalista'});
    this.getOrCreate('empresa_consorcio','empresa_grande',{owner:'Consorcio Cero',style:'moderno'});
    this.getOrCreate('almacen_puerto','almacen_industrial',{owner:'Mateo, sindicalista',style:'industrial'});
    this.getOrCreate('taller_chino','taller_mecanico',{owner:'Chino, mecánico',style:'industrial'});
    this.getOrCreate('academia_cero','instituto_educativo',{owner:'Prof. Elena Ríos',style:'moderno'});
    // Sincronizar colores/zonas diferenciadas en FLOORS para las 3 viviendas existentes
    this.syncToFloors();
  },

  getOrCreate(buildingId,archetypeId,opts){
    const s=S.interiors||(S.interiors=defaultInteriors());
    if(s.blueprints[buildingId])return s.blueprints[buildingId];
    const arch=INTERIOR_ARCHETYPES[archetypeId]||INTERIOR_ARCHETYPES.viv_casa_tradicional;
    const o=opts||{};
    const styleId=o.style||arch.style||'tradicional';
    const st=INTERIOR_STYLES[styleId]||INTERIOR_STYLES.tradicional;
    const bp={
      id:buildingId,
      archetype:archetypeId,
      cat:arch.cat,
      sub:arch.sub,
      owner:o.owner||'NPC',
      style:styleId,
      wallCol:st.wallCol,
      floorCol:st.floorCol,
      w:arch.w,d:arch.d,levels:arch.levels||1,
      rooms:arch.rooms.map(r=>Object.assign({},r)),
      walls:arch.walls.map(w=>Object.assign({},w)),
      doors:arch.doors.map(dr=>Object.assign({},dr)),
      furniture:arch.furniture.map(f=>Object.assign({},f)),
      evolutions:[]
    };
    s.blueprints[buildingId]=bp;
    return bp;
  },

  // Firma estructural para verificar que dos edificios NO compartan una distribución genérica idéntica
  layoutSignature(buildingId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return'';
    return`${bp.w}x${bp.d}L${bp.levels}|${bp.rooms.map(r=>`${r.zone}:${r.w}x${r.d}@${r.x},${r.z}`).join(';')}|${bp.style}`;
  },

  // Validación real de accesibilidad y circulación (BFS desde la primera habitación / entrada)
  validateCirculation(buildingId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp||!bp.rooms.length)return{ok:false,reachable:0,total:0};
    const start=bp.rooms[0].id;
    const adj={};
    bp.rooms.forEach(r=>{adj[r.id]=[]});
    bp.doors.forEach(dr=>{
      if(adj[dr.from])adj[dr.from].push(dr.to);
      if(adj[dr.to])adj[dr.to].push(dr.from);
    });
    const vis=new Set([start]),q=[start];
    while(q.length){
      const cur=q.shift();
      (adj[cur]||[]).forEach(nx=>{if(!vis.has(nx)){vis.add(nx);q.push(nx)}});
    }
    // Verificar que ningún mueble salga de su habitación
    const badFurn=bp.furniture.filter(f=>{
      const rm=bp.rooms.find(r=>r.id===f.room);
      return !rm||f.x<rm.x||f.x>=rm.x+rm.w||f.z<rm.z||f.z>=rm.z+rm.d;
    });
    return{ok:vis.size===bp.rooms.length&&badFurn.length===0,reachable:vis.size,total:bp.rooms.length,badFurn:badFurn.length};
  },

  // ---------- Personalización del Jugador (respeta paredes estructurales!) ----------
  paintWalls(buildingId,hexCol,styleId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return{ok:false,msg:'Interior no encontrado.'};
    bp.wallCol=hexCol||(INTERIOR_STYLES[styleId]?.wallCol)||'#fef3c7';
    if(styleId&&INTERIOR_STYLES[styleId]){bp.style=styleId;bp.floorCol=INTERIOR_STYLES[styleId].floorCol}
    this.syncToFloors();save();
    return{ok:true,msg:`🎨 Paredes y estilo actualizados en ${bp.sub}.`};
  },

  demolishWall(buildingId,wallId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return{ok:false,msg:'Interior no encontrado.'};
    const idx=bp.walls.findIndex(w=>w.id===wallId);
    if(idx<0)return{ok:false,msg:'Pared no encontrada.'};
    if(bp.walls[idx].structural){
      return{ok:false,msg:'⛔ No puedes derribar una pared estructural de carga sin comprometer el edificio.'};
    }
    bp.walls.splice(idx,1);
    bp.evolutions.push(`Día ${S.d}: Derribada división interior ${wallId}`);
    save();
    return{ok:true,msg:`🔨 División no estructural (${wallId}) derribada para ampliar el espacio abierto.`};
  },

  addExpansionRoom(buildingId,roomName,w,d,zoneType,connectToRoomId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return{ok:false,msg:'Interior no encontrado.'};
    const rid=`exp_${bp.rooms.length}_${S.d}`;
    const target=connectToRoomId||bp.rooms[0].id;
    const newX=bp.w,newZ=0;
    bp.rooms.push({id:rid,n:roomName,x:newX,z:newZ,w:w||6,d:d||6,zone:zoneType||'extra'});
    bp.doors.push({from:target,to:rid,x:newX,z:2});
    bp.w+=w||6;
    bp.evolutions.push(`Día ${S.d}: Nueva área arquitectónica «${roomName}» (${w||6}×${d||6})`);
    this.syncToFloors();save();
    return{ok:true,roomId:rid,newWidth:bp.w};
  },

  addSecondLevel(buildingId){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return{ok:false,msg:'Interior no encontrado.'};
    if(bp.levels>=2)return{ok:false,msg:'Este edificio ya cuenta con segundo nivel.'};
    bp.levels=2;
    const rid=`lvl2_${S.d}`;
    bp.rooms.push({id:rid,n:'Segundo Nivel / Planta Alta',x:0,z:bp.d,w:bp.w,d:6,zone:'level2'});
    bp.doors.push({from:bp.rooms[0].id,to:rid,x:2,z:bp.d});
    bp.d+=6;
    bp.evolutions.push(`Día ${S.d}: Construcción de segundo nivel`);
    save();
    return{ok:true,levels:bp.levels};
  },

  // ---------- Evolución Autónoma de Interiores con el Tiempo ----------
  evolveInterior(buildingId,eventDesc,newFurniture){
    const bp=this.ensure().blueprints[buildingId];
    if(!bp)return false;
    if(newFurniture){
      const rm=bp.rooms.find(r=>r.id===newFurniture.room)||bp.rooms[0];
      bp.furniture.push(Object.assign({x:rm.x+1,z:rm.z+1},newFurniture,{room:rm.id}));
    }
    bp.evolutions.push(`Día ${S.d}: ${eventDesc}`);
    bp.evolutions=bp.evolutions.slice(-20);
    save();
    return true;
  },

  dailyTick(){
    const s=this.ensure();
    if(s.lastDailyD===S.d)return;
    s.lastDailyD=S.d;
    // Conectar evolución real con BIZ_ECO (negocios prósperos añaden equipos; negocios en problemas se deterioran)
    if(typeof BIZ_ECO!=='undefined'){
      const rosa=BIZ_ECO.ensure().businesses.wb_rosa;
      if(rosa&&rosa.stats.customersServed>=10&&!s.blueprints.colmado_rosa.evolutions.some(e=>e.includes('nevera'))){
        this.evolveInterior('colmado_rosa','Instaló nueva nevera exhibidora por aumento de ventas',{k:'fridge',n:'Nevera adicional',room:'neveras_z',func:'cold'});
      }
    }
  },

  // Reglas arquitectónicas y de coherencia 3D para todos los interiores del juego
  RULES:{
    BOUNDS:'Todo objeto 3D debe quedar dentro de los límites físicos de su planta sin sobresalir de los muros exteriores.',
    NO_OVERLAP:'Ningún objeto 3D puede solaparse con otro objeto ni atravesar muros divisorios.',
    CLEAR_ACCESS:'El punto de entrada (sp), puertas y escaleras deben mantenerse transitables.',
    ZONE_COHERENCE:'Sanitarios solo en baños/suites con ducha; nunca inodoros en cocinas, salas o estudios; sin camas privadas en recepciones públicas.',
    VISUAL_KIND:'Cada función usa su modelo 3D propio (sink, toilet, wardrobe, stove, fridge) en lugar de un baúl genérico (chest).',
    WALL_ANCHORING:'Bóvedas, cajas fuertes, vitrinas, armarios y cajas de fusibles deben quedar adosados a un muro exterior o divisorio (≤ 0.95 m), nunca flotando en el centro.',
    SELLER_SPACE:'Todo mostrador o ventanilla con vendedor debe conservar espacio libre detrás del mostrador (≥ 0.65 m hasta la pared trasera y sin objetos invadiendo su puesto).',
    COUNTER_PROXIMITY:'Equipos de punto de venta y exhibición (vitrina, pos, PC de cobro) en locales con mostrador deben ubicarse junto o cerca del mostrador (≤ 2.8 m) sin invadir el espacio del vendedor.',
    CUSTOMER_AREA_PROXIMITY:'El área frontal de clientes delante del mostrador debe conservar ≥ 1.1 m libres hasta la entrada, y los equipos de uso del cliente (vitrina, nevera exhibidora, tragamonedas, ATM, mesas/asientos) deben ubicarse accesibles desde el salón de clientes y sin bloquear la entrada.'
  },

  auditFloor(floor){
    const violations=[];
    if(!floor||!Array.isArray(floor.st))return {ok:true,id:floor&&floor.id||'',violations};
    const hw=(floor.w||10)/2,hd=(floor.d||8)/2;
    const overlap=(a,b,margin=0.02)=>{
      const ax0=a.x-(a.w||1)/2,ax1=a.x+(a.w||1)/2,az0=a.z-(a.d||1)/2,az1=a.z+(a.d||1)/2;
      const bx0=b.x-(b.w||1)/2,bx1=b.x+(b.w||1)/2,bz0=b.z-(b.d||1)/2,bz1=b.z+(b.d||1)/2;
      return ax0<bx1-margin&&ax1>bx0+margin&&az0<bz1-margin&&az1>bz0+margin;
    };
    const distToNearestWall=it=>{
      const iw=(it.w||1)/2,id=(it.d||1)/2;
      let minDist=Math.min(
        Math.abs((-hw)-(it.x-iw)),
        Math.abs((hw)-(it.x+iw)),
        Math.abs((-hd)-(it.z-id)),
        Math.abs((hd)-(it.z+id))
      );
      for(const [wx0,wz0,wx1,wz1] of (floor.walls||[])){
        const dx=Math.max(0,Math.max(wx0-(it.x+iw),(it.x-iw)-wx1));
        const dz=Math.max(0,Math.max(wz0-(it.z+id),(it.z-id)-wz1));
        minDist=Math.min(minDist,Math.hypot(dx,dz));
      }
      return minDist;
    };
    const wallAnchoredKinds=new Set(['vault','vitrina','fusebox','wardrobe']);
    const zoneOf=it=>(floor.zones||[]).find(z=>it.x>=z.x&&it.x<=z.x+z.w&&it.z>=z.z&&it.z<=z.z+z.d)||null;
    const items=floor.st;
    for(const it of items){
      if(it.x-(it.w||1)/2<-hw-0.02||it.x+(it.w||1)/2>hw+0.02||it.z-(it.d||1)/2<-hd-0.02||it.z+(it.d||1)/2>hd+0.02){
        violations.push({rule:'BOUNDS',item:it.n,detail:`Fuera de límites (${it.x},${it.z})`});
      }
      for(const [wx0,wz0,wx1,wz1] of (floor.walls||[])){
        const wb={x:(wx0+wx1)/2,z:(wz0+wz1)/2,w:wx1-wx0,d:wz1-wz0};
        if(overlap(it,wb,0.02))violations.push({rule:'NO_OVERLAP',item:it.n,detail:'Atraviesa muro divisorio'});
      }
      if(wallAnchoredKinds.has(it.k)&&distToNearestWall(it)>0.95){
        violations.push({rule:'WALL_ANCHORING',item:it.n,detail:`Flotando a ${distToNearestWall(it).toFixed(2)}m del muro más cercano`});
      }
      if(it.k==='toilet'){
        const z=zoneOf(it);
        const lb=String(z&&z.lb||'');
        if(z&&/cocina|estudio|vestidor|sala|pasillo|galer|recibidor|oficina|recepci/i.test(lb)&&!/baño|bano|bath|spa|suite|apto/i.test(lb)){
          violations.push({rule:'ZONE_COHERENCE',item:it.n,detail:`Inodoro ubicado en zona incoherente: ${lb}`});
        }
      }
      if(it.k==='chest'&&/lavamanos|cocina|nevera|inodoro|ducha/i.test(String(it.n||''))){
        violations.push({rule:'VISUAL_KIND',item:it.n,detail:'Usa modelo genérico chest para función con modelo 3D propio'});
      }
    }
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
      if(overlap(items[i],items[j],0.02)){
        violations.push({rule:'NO_OVERLAP',item:`${items[i].n} <-> ${items[j].n}`,detail:'Solapamiento físico entre muebles'});
      }
    }
    return {ok:!violations.length,id:floor.id,violations};
  },

  auditAllFloors(){
    if(typeof FLOORS==='undefined')return [];
    return Object.values(FLOORS).map(fl=>this.auditFloor(fl));
  },

  auditBuilding(b){
    const violations=[];
    if(!b||!b.int||!Array.isArray(b.int.st))return {ok:true,id:b&&b.int&&b.int.id||'',violations};
    const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;
    const items=b.int.st;
    const overlap=(a,c,margin=0.02)=>{
      const ax0=a.x-(a.w||1)/2,ax1=a.x+(a.w||1)/2,az0=a.z-(a.d||1)/2,az1=a.z+(a.d||1)/2;
      const bx0=c.x-(c.w||1)/2,bx1=c.x+(c.w||1)/2,bz0=c.z-(c.d||1)/2,bz1=c.z+(c.d||1)/2;
      return ax0<bx1-margin&&ax1>bx0+margin&&az0<bz1-margin&&az1>bz0+margin;
    };
    const counters=items.filter(s=>s&&s.seller&&['counter','desk','grille'].includes(s.k));
    const pockets=counters.map(c=>({
      counter:c,
      x0:c.x-(c.w||2)/2-0.1,x1:c.x+(c.w||2)/2+0.1,
      z0,z1:c.z-(c.d||0.9)/2
    }));
    const dw=(b.int&&b.int.dw)||1.8;
    const customerKinds=new Set(['vitrina','fridge','slot','atm','vending','table','chair','sofa']);
    for(const c of counters){
      const backGap=(c.z-(c.d||0.9)/2)-z0;
      if(backGap<0.65){
        violations.push({rule:'SELLER_SPACE',item:c.n,detail:`Espacio trasero del vendedor insuficiente (${backGap.toFixed(2)}m < 0.65m)`});
      }
      const frontGap=z1-(c.z+(c.d||0.9)/2);
      if(frontGap<1.1){
        violations.push({rule:'CUSTOMER_AREA_PROXIMITY',item:c.n,detail:`Área frontal de clientes insuficiente (${frontGap.toFixed(2)}m < 1.10m)`});
      }
    }
    const primaryCounter=counters[0]||null;
    for(const it of items){
      const iw=(it.w||1)/2,id=(it.d||1)/2;
      if(it.x-iw<x0-0.05||it.x+iw>x1+0.05||it.z-id<z0-0.05||it.z+id>z1+0.05){
        violations.push({rule:'BOUNDS',item:it.n,detail:`Fuera de límites del edificio (${it.x},${it.z})`});
      }
      if(!counters.includes(it)){
        for(const pk of pockets){
          if(it.x+iw>pk.x0&&it.x-iw<pk.x1&&it.z+id>pk.z0&&it.z-id<pk.z1){
            violations.push({rule:'SELLER_SPACE',item:it.n,detail:`Invade el espacio de trabajo detrás de ${pk.counter.n}`});
          }
        }
      }
      if(counters.length&&['vitrina','pos'].includes(it.k)){
        const nearest=Math.min(...counters.map(c=>Math.hypot(it.x-c.x,it.z-c.z)));
        if(nearest>2.8){
          violations.push({rule:'COUNTER_PROXIMITY',item:it.n,detail:`Demasiado lejos del mostrador (${nearest.toFixed(2)}m > 2.8m)`});
        }
      }
      if(primaryCounter&&customerKinds.has(it.k)&&!counters.includes(it)){
        const behindCounterLine=it.z<(primaryCounter.z-(primaryCounter.d||0.9)/2-0.45);
        const side=b.int.entrySide||'north';
        const across=side==='east'||side==='west'?Math.abs(it.z-b.z)-id:Math.abs(it.x-b.x)-iw;
        const depth=side==='east'?x1-it.x-iw:side==='west'?it.x-iw-x0:
          side==='south'?it.z-id-z0:z1-it.z-id;
        const blocksFrontDoor=depth<.85&&across<dw/2;
        if(behindCounterLine){
          violations.push({rule:'CUSTOMER_AREA_PROXIMITY',item:it.n,detail:'Encerrado detrás de la línea del mostrador, inaccesible para clientes'});
        }
        if(blocksFrontDoor){
          violations.push({rule:'CUSTOMER_AREA_PROXIMITY',item:it.n,detail:'Bloquea el acceso principal del área de clientes'});
        }
      }
    }
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){
      if(overlap(items[i],items[j],0.02)){
        violations.push({rule:'NO_OVERLAP',item:`${items[i].n} <-> ${items[j].n}`,detail:'Solapamiento físico en planta baja'});
      }
    }
    return {ok:!violations.length,id:b.int.id,violations};
  },

  auditAllBuildings(){
    if(typeof B==='undefined')return [];
    return B.filter(b=>b&&b.int&&Array.isArray(b.int.st)).map(b=>this.auditBuilding(b));
  },

  // Sincroniza las variaciones reales con FLOORS para que se reflejen visualmente al entrar en 3D
  syncToFloors(){
    if(typeof FLOORS==='undefined')return;
    const s=S.interiors;
    if(!s||!s.blueprints)return;
    ['cuarto_p2','casa_barrio','apto_ciudad'].forEach(fid=>{
      const bp=s.blueprints[fid],fl=FLOORS[fid];
      if(!bp||!fl)return;
      fl.wc=bp.wallCol;
    });
  }
};
