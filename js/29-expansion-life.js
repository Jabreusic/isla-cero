// ISLA CERO — 29: VIDA COTIDIANA, EDIFICIOS, CASAS, NEGOCIOS, NPCs, TRÁNSITO Y PROBLEMAS
// EN LOS 6 DISTRITOS DE EXPANSIÓN (Lomas del Oeste, Valle Verde, Parque Logístico Norte,
// Bahía Esmeralda, Ensanche Sur y Complejo Industrial Sur)
// Conectado 100% con WSD, WSD.GRID, WSD.INT, WORLD_EXP, TR, PK, BIZ_UTIL, UBOX, PHYS, EDU, HUELLA y Agenda.

var EXP_LIFE={
  _inited:false,
  _probCd:18,
  buildings:[],
  npcs:[],
  vehicles:[],

  // Problemas regionales dinámicos (rotan por día y se resuelven en el distrito correspondiente)
  PROBLEM_CATALOG:[
    {
      id:'prob_lomas_agua',district:'lomas_oeste',bldId:'super_lomas',
      title:'💧 Rotura de tubería en Lomas del Oeste',
      desc:'Una válvula principal reventó en Lomas del Oeste y dejó a media urbanización sin agua. Don Ramiro busca manos para cerrar la fuga y repartir botellones.',
      pay:52,repG:8,repM:4,energy:16,mins:60,
      doneMsg:'Cerraste la válvula principal y repartiste botellones en Lomas del Oeste (+$52, +8 Barrio, +4 Comerciantes).'
    },
    {
      id:'prob_valle_cosecha',district:'valle_verde',bldId:'finca_valle',
      title:'🌾 Cosecha urgente antes de la lluvia en Valle Verde',
      desc:'Se acerca aguacero sobre Valle Verde y Don Tobías necesita ayuda urgente para recoger y embalar café y víveres antes de que se dañen.',
      pay:58,repG:6,repM:8,energy:18,mins:75,
      doneMsg:'Salvaste la cosecha de la finca Don Tobías antes de la tormenta (+$58, +8 Comerciantes, +6 Barrio).'
    },
    {
      id:'prob_norte_carga',district:'centro_norte',bldId:'cerologistica',
      title:'🚛 Carga retenida y tapón en Parque Logístico Norte',
      desc:'Un lote urgente de repuestos y mercancía quedó bloqueado en CeroLogística. El supervisor necesita reorganizar el despacho rápido.',
      pay:74,repG:4,repM:8,energy:18,mins:70,
      doneMsg:'Desatascas el despacho logístico y liberas los camiones de la Autopista Norte (+$74, +8 Comerciantes).'
    },
    {
      id:'prob_bahia_playa',district:'bahia_norte',bldId:'chiringuito_bahia',
      title:'🌊 Jornada de limpieza costera en Bahía Esmeralda',
      desc:'La marea arrastró plásticos y desechos desde los cargueros hasta la playa virgen de Bahía Esmeralda. El Capitán Anselmo organiza brigada.',
      pay:60,repG:10,repM:4,energy:16,mins:60,
      doneMsg:'Limpiaste la orilla virgen de Bahía Esmeralda junto a los pescadores (+$60, +10 Barrio, +4 Comerciantes).'
    },
    {
      id:'prob_ensanche_luz',district:'ensanche_sur',bldId:'centro_ensanche',
      title:'⚡ Transformador averiado en Ensanche Sur',
      desc:'Un fusible quemado dejó a oscuras la escuela nocturna y varias casas de Ensanche Sur. El Prof. Darío busca quien apoye con la reparación comunitaria.',
      pay:56,repG:9,repM:3,energy:15,mins:60,
      doneMsg:'Restableciste el suministro del centro comunitario y la manzana en Ensanche Sur (+$56, +9 Barrio).'
    },
    {
      id:'prob_ind_generador',district:'parque_ind_sur',bldId:'fabrica_sur',
      title:'🏭 Avería de generador y tensión laboral en CeroTex',
      desc:'El generador principal de la fábrica falló y los obreros amenazan con parar el turno. Jefa Mirella necesita apoyo técnico y mediación.',
      pay:72,repG:6,repM:6,energy:18,mins:75,
      doneMsg:'Estabilizaste el generador y mediaste un bono de seguridad para los obreros (+$72, +6 Barrio, +6 Comerciantes).'
    }
  ],

  ensureState(){
    const we=typeof WORLD_EXP!=='undefined'?WORLD_EXP.ensure():(S.worldExp=S.worldExp||{});
    if(!we.problems)we.problems={active:{},solved:{},lastDay:0};
    if(!we.homes)we.homes={lomasRent:0,lomasOwn:0,ensancheRent:0,ensancheOwn:0};
    return we;
  },

  // --- Helpers de acciones de edificios de expansión ---
  shiftWork(label,pay,eCost,mins,skill,hKey,hVal){
    if(S.e<eCost+4)return 'Estás demasiado cansado para completar este turno.';
    S.e=Math.max(0,S.e-eCost);
    S.y=Math.max(0,S.y-Math.round(eCost*0.45));
    const bonus=S.idDoc?10:0;
    const total=pay+bonus;
    S.m+=total;S.shifts=(S.shifts||0)+1;
    if(hKey)H(hKey,hVal||2);
    if(skill&&typeof HUELLA!=='undefined')HUELLA.practice(skill,'exp_'+skill,{diff:2});
    if(skill&&typeof EDU!=='undefined')EDU.recordWorkExp(skill,1);
    adv(mins,'work');
    news(`Completaste turno en ${label}.`);
    return `✅ Turno en ${label} completado (+$${total}${bonus?' incluye +$10 Cédula':''}).`;
  },

  restSuburban(homeKey,label,eGain,hpGain){
    const we=this.ensureState();
    const own=homeKey==='lomas'?we.homes.lomasOwn:we.homes.ensancheOwn;
    const rent=homeKey==='lomas'?we.homes.lomasRent:we.homes.ensancheRent;
    if(!own&&(rent||0)<S.d)return `🔒 No tienes alquiler ni propiedad activa en ${label}.`;
    S.e=Math.min(100,S.e+eGain);
    S.hp=Math.min(100,S.hp+hpGain);
    S.h=Math.max(0,S.h-10);
    adv(360,'sleep');
    return `🛌 Descansaste tranquilo en ${label} (+${eGain} energía, +${hpGain} salud).`;
  },

  rentSuburban(homeKey,label,cost){
    const we=this.ensureState();
    if(S.m<cost)return `Necesitas $${cost} para alquilar 7 días en ${label}.`;
    S.m-=cost;
    const field=homeKey==='lomas'?'lomasRent':'ensancheRent';
    we.homes[field]=Math.max(we.homes[field]||0,S.d)+7;
    H('g',2);
    return `🔑 Alquilaste vivienda en ${label} hasta el día ${we.homes[field]} (-$${cost}).`;
  },

  buySuburban(homeKey,label,cost){
    const we=this.ensureState();
    const field=homeKey==='lomas'?'lomasOwn':'ensancheOwn';
    if(we.homes[field])return `Ya eres propietario en ${label}.`;
    if(S.m<cost)return `Necesitas $${cost} para comprar en ${label}.`;
    S.m-=cost;we.homes[field]=1;H('g',6);H('m',5);
    news(`¡Nueva escritura! Compraste vivienda propia en ${label}.`);
    return `🏡 ¡Felicidades! Ahora eres dueño de tu vivienda en ${label} (-$${cost}).`;
  },

  startRegionalRun(fromName,fromDist){
    if(S.task)return 'Ya tienes un encargo activo. Revisa tu teléfono 📱.';
    const dests=[
      {n:'Supermercado Lomas Express',x:-72,z:-7.5,dist:'lomas_oeste'},
      {n:'Finca Don Tobías (Valle Verde)',x:-72,z:-61.5,dist:'valle_verde'},
      {n:'Terminal Regional Norte',x:-12,z:-137.5,dist:'centro_norte'},
      {n:'Eco-Resort Bahía Esmeralda',x:64,z:-137.5,dist:'bahia_norte'},
      {n:'Colmado El Ensanche',x:-12,z:74.5,dist:'ensanche_sur'},
      {n:'Fábrica CeroTex (Ind. Sur)',x:64,z:74.5,dist:'parque_ind_sur'},
      {n:'Torre Consorcio Cero',x:-15,z:-83.5,dist:'ciudad'},
      {n:'Colmado de Rosa',x:-13,z:-5.8,dist:'barrio'}
    ].filter(d=>d.dist!==fromDist);
    const d=dests[Math.floor(Math.random()*dests.length)];
    const hasV=S.moto||S.car;
    const pay=Math.round((56+(hasV?18:0))*(S.ev==='huelga'?1.6:1));
    S.task={k:'taxi',t:`Envío regional a ${d.n}`,to:null,destN:d.n,x:d.x,z:d.z,pay,d:`Lleva el pedido desde ${fromName} hasta ${d.n}. Paga $${pay}.`};
    toast(`📦 Envío regional aceptado → ${d.n} (+$${pay})`);
    return `Te entregan una carga regional desde ${fromName} hacia ${d.n}. Al llegar cobras $${pay}.`;
  },

  // --- Problemas Regionales Activos ---
  refreshProblems(force){
    const we=this.ensureState();
    const pr=we.problems;
    if(!force&&pr.lastDay===S.d&&Object.keys(pr.active).length>=2)return pr.active;
    pr.lastDay=S.d||1;
    // Mantener máximo 3 problemas activos simultáneos en distintos distritos
    const activeIds=Object.keys(pr.active).filter(id=>!pr.solved[id]);
    const pool=this.PROBLEM_CATALOG.filter(c=>!pr.active[c.id]&&pr.solved[c.id]!==S.d);
    while(activeIds.length<3&&pool.length){
      const idx=(S.d*7+activeIds.length*3)%pool.length;
      const pick=pool.splice(idx,1)[0];
      pr.active[pick.id]={id:pick.id,district:pick.district,bldId:pick.bldId,title:pick.title,desc:pick.desc,pay:pick.pay,day:S.d||1};
      activeIds.push(pick.id);
    }
    return pr.active;
  },

  getActiveProblems(){
    const we=this.ensureState();
    return Object.values(we.problems.active||{});
  },

  problemForBuilding(bldId){
    const we=this.ensureState();
    return Object.values(we.problems.active||{}).find(p=>p.bldId===bldId)||null;
  },

  solveProblem(probId){
    const we=this.ensureState();
    const act=we.problems.active[probId];
    const cfg=this.PROBLEM_CATALOG.find(c=>c.id===probId);
    if(!act||!cfg)return 'Ese problema regional ya fue resuelto.';
    if(S.e<cfg.energy)return `Necesitas al menos ${cfg.energy} de energía para resolver esto.`;
    S.e=Math.max(0,S.e-cfg.energy);
    S.m+=cfg.pay;
    if(cfg.repG)H('g',cfg.repG);
    if(cfg.repM)H('m',cfg.repM);
    delete we.problems.active[probId];
    we.problems.solved[probId]=S.d||1;
    S.gigs=(S.gigs||0)+1;
    adv(cfg.mins,'work');
    news(`Problema resuelto en ${(DINFO[cfg.district]&&DINFO[cfg.district].n)||cfg.district}: ${cfg.title}`);
    toast(`✅ ${cfg.title} resuelto (+$${cfg.pay})`);
    return cfg.doneMsg;
  },

  problemOptsFor(bldId){
    const pr=this.problemForBuilding(bldId);
    if(!pr)return [];
    return [[`🚨 Resolver problema: ${pr.title} (+$${pr.pay})`,()=>this.solveProblem(pr.id)]];
  },

  // --- Registro seguro de edificio de expansión (conectado a bld + WSD + WSD.INT + BIZ_UTIL + UBOX + ground) ---
  addBuilding(cfg){
    if(B.some(b=>b.int&&b.int.id===cfg.id))return null;
    // Asignar dueño en interior
    const intCfg=cfg.int?Object.assign({id:cfg.id,ownerNpc:cfg.ownerNpc||''},cfg.int):null;
    const b=bld(cfg.x,cfg.z,cfg.w,cfg.d,cfg.h,cfg.col,cfg.name,cfg.info,cfg.o||null,intCfg,cfg.sty||cfg.district);
    b.expDistrict=cfg.district;
    // Registrar en WSD sin duplicados
    if(typeof WSD!=='undefined'){
      const eid=`exp_${cfg.id}`;
      WSD.registerEntity({
        id:eid,name:cfg.name,category:cfg.cat||'comercial',
        x:cfg.x,z:cfg.z,w:cfg.w,d:cfg.d,h:cfg.h,
        district:cfg.district,bldRef:b,owner:cfg.ownerNpc||'',
        hasInterior:!!intCfg,intId:cfg.id,custom:false
      });
      if(intCfg&&WSD.INT&&WSD.INT.registerInterior){
        WSD.INT.registerInterior(b,eid);
      }
    }
    // Servicios públicos BIZ_UTIL + caja UBOX
    if(typeof BIZ_UTIL!=='undefined'&&!BIZ_UTIL[cfg.id]){
      BIZ_UTIL[cfg.id]={luz:'legal',agua:'legal',net:cfg.net||'legal',gen:cfg.gen?1:0};
    }
    if(typeof UBOX!=='undefined'&&!UBOX.some(u=>u.bId===cfg.id)){
      UBOX.push({x:cfg.x-cfg.w/2-.28,z:cfg.z+cfg.d/2-.4,bId:cfg.id,n:cfg.name,sty:cfg.sty||cfg.district,cutUntil:0});
    }
    // Pintar piso interior y acera en el mapa Mode 7
    if(typeof paintBldToGround==='function')paintBldToGround(b);
    this.buildings.push(b);
    return b;
  },

  addParkingBay(pk){
    if(typeof PK==='undefined')return;
    if(PK.some(q=>Math.abs(q.x-pk.x)<1&&Math.abs(q.z-pk.z)<1))return;
    PK.push(pk);
    if(typeof paintPkToGround==='function')paintPkToGround(pk);
  },

  addNpc(cfg){
    if(typeof AM==='undefined')return null;
    if(AM.some(a=>a.n===cfg.n))return null;
    const idx=AM.length;
    const a=Object.assign({
      t:cfg.pts?'stand':(cfg.t||'stand'),
      k:500+idx,vis:1,mv:0,fx:cfg.fx||1,fm:'f',
      d:`${cfg.n} te mira. «${cfg.say}»`,
      expDistrict:cfg.district
    },cfg);
    a.o=()=>{
      const base=typeof gen==='function'?gen(a):[];
      const extra=[];
      if(cfg.bldId){
        const pOpts=EXP_LIFE.problemOptsFor(cfg.bldId);
        if(pOpts.length)extra.push(...pOpts);
      }
      if(cfg.customOpts)extra.push(...cfg.customOpts());
      return extra.concat(base);
    };
    AM.push(a);
    this.npcs.push(a);
    return a;
  },

  // --- 1. Construir los 18 edificios funcionales + casas/naves en los 6 distritos ---
  buildExpansionDistricts(){
    // ===================== 1. LOMAS DEL OESTE (-136..-38, -38..38) =====================
    this.addBuilding({
      id:'super_lomas',district:'lomas_oeste',cat:'comercial',sty:'barrio',ownerNpc:'Don Ramiro, gerente',
      x:-72,z:-12,w:9,d:6,h:4.5,col:'#16a34a',name:'Supermercado Lomas Express',
      info:'Abastos, alimentos frescos, artículos del hogar y recargas para Lomas del Oeste.',
      int:{fl:'tile',wc:'#f0fdf4',dw:2.2,st:[
        {k:'counter',n:'Caja Lomas Express',seller:'Don Ramiro, gerente',i:'Alimentos frescos, suministros, recargas y turnos de cajero.',x:-72,z:-13.4,w:3.8,d:.9,h:1.05,c:'#15803d',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('super_lomas'),
          [`🥗 Comida fresca para llevar $${p(14)} (al inventario)`,()=>buyItem('plato_criollo')],
          [`🥪 Empanada / merienda $${p(5)} (+22 hambre)`,()=>buy(5,'h',22,'Merienda recién hecha en Lomas Express.')],
          ['🛒 Comprar ingredientes de cocina y bebidas',()=>{marketSuppliesDlg('food');return ''}],
          [`🧴 Detergente líquido $${p(11)}`,()=>buyItem('detergente')],
          ['📡 Recargar Datos Móviles CERO-TEL',()=>{dataPackDlg('Supermercado Lomas Express');return ''}],
          ['💼 Turno Cajero / Repositor 4h (+$48)',()=>EXP_LIFE.shiftWork('Supermercado Lomas Express',48,18,240,'com','m',3)],
          ...(!S.task?[['📦 Hacer envío regional desde Lomas',()=>EXP_LIFE.startRegionalRun('Supermercado Lomas Express','lomas_oeste')]]:[])
        ]},
        {k:'fridge',n:'Góndola Refrigerada',i:'Bebidas frías y lácteos.',x:-68.6,z:-13.6,w:1.2,d:.9,h:2.0,c:'#bae6fd',sol:1,o:()=>[
          [`Agua fría $${p(2)} (+8 hambre)`,()=>buy(2,'h',8,'Agua bien fría de Lomas Express.')],
          [`🥡 Llevar Agua fría $${p(3)}`,()=>buyItem('agua')]
        ]}
      ]}
    });

    this.addBuilding({
      id:'clinica_lomas',district:'lomas_oeste',cat:'institucional',sty:'ciudad',ownerNpc:'Dra. Beatriz',gen:1,
      x:-72,z:10,w:8.5,d:5.5,h:4.2,col:'#0ea5e9',name:'Clínica Comunitaria Lomas',
      info:'Salud vecinal accesible, consultas, botiquines y turnos de enfermería.',
      int:{fl:'marble',wc:'#f0f9ff',dw:2.2,st:[
        {k:'desk',n:'Recepción Clínica Lomas',seller:'Dra. Beatriz',i:'Consultas accesibles para residentes del oeste.',x:-72,z:8.6,w:3.6,d:.9,h:1.05,c:'#0284c7',sol:1,o:()=>[
          [`🩺 Consulta médica completa $${S.ins>=S.d?6:p(22)} (100% salud, cura golpes/fiebre)`,()=>{const c=S.ins>=S.d?6:p(22);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.hp=100;S.inj='';S.ill='';adv(25);return `Dra. Beatriz te atiende con calma en Clínica Lomas (-$${c}). Salud al 100%.`}],
          [`🩹 Comprar Botiquín $${p(18)}`,()=>buyItem('botiquin')],
          ['💼 Turno Asistente de Clínica 4h (+$50)',()=>EXP_LIFE.shiftWork('Clínica Comunitaria Lomas',50,18,240,'sal','g',3)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'casa_lomas',district:'lomas_oeste',cat:'residencial',sty:'barrio',ownerNpc:'Arq. Sofía Méndez',
      x:-104,z:-12,w:8,d:6,h:4.2,col:'#f59e0b',name:'Residencial Colina Verde',
      info:'Vivienda periférica tranquila en Lomas del Oeste. Disponible en alquiler semanal o compra.',
      int:{fl:'wood',wc:'#fef3c7',dw:2.0,st:[
        {k:'bed',n:'Cama Colina Verde',i:'Descansa en un barrio tranquilo lejos del ruido del centro.',x:-106.2,z:-13.2,w:2.2,d:1.5,h:.68,c:'#2563eb',sol:1,o:()=>[
          ['🛌 Dormir en Colina Verde',()=>EXP_LIFE.restSuburban('lomas','Residencial Colina Verde',90,22)]
        ]},
        {k:'desk',n:'Escritorio y Administración',seller:'Arq. Sofía Méndez',i:'Alquila o compra esta vivienda, o trabaja remoto si ya vives aquí.',x:-101.8,z:-13.4,w:2.2,d:.9,h:.95,c:'#92400e',sol:1,o:()=>[
          ['🔑 Alquilar vivienda 7 días ($95)',()=>EXP_LIFE.rentSuburban('lomas','Residencial Colina Verde',95)],
          ['🏡 Comprar vivienda propia ($1650)',()=>EXP_LIFE.buySuburban('lomas','Residencial Colina Verde',1650)],
          ['💻 Trabajo remoto desde Lomas (req. Portátil)',()=>remoteWork('casa_barrio')],
          ['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}]
        ]}
      ]}
    });

    this.addBuilding({
      id:'cafe_lomas',district:'lomas_oeste',cat:'comercial',sty:'barrio',ownerNpc:'Barista Dani',
      x:-104,z:10,w:7.5,d:5.5,h:3.8,col:'#ea580c',name:'Cafetería Mirador Oeste',
      info:'Café colado de Valle Verde, empanadas y conexión Wi-Fi vecinal.',
      int:{fl:'tile',wc:'#ffedd5',dw:2.0,st:[
        {k:'counter',n:'Barra Mirador Oeste',seller:'Barista Dani',i:'Café recién colado, carga de celular y turnos de barista.',x:-104,z:8.6,w:3.4,d:.9,h:1.05,c:'#c2410c',sol:1,o:()=>[
          [`☕ Café de Valle Verde $${p(6)} (+28 energía)`,()=>buy(6,'e',28,'Café aromático traído directamente de Valle Verde.')],
          [`🥐 Empanada casera $${p(5)} (+24 hambre)`,()=>buy(5,'h',24,'Crujiente y recién horneada.')],
          ['🔌 Cargar CERO-TEL ($2 · 100%)',()=>chargePhone(2,'Cafetería Mirador Oeste')],
          ['💼 Turno Barista 3h (+$42)',()=>EXP_LIFE.shiftWork('Cafetería Mirador Oeste',42,15,180,'coc','m',2)]
        ]}
      ]}
    });

    // ===================== 2. VALLE VERDE (-136..-38, -112..-38) =====================
    this.addBuilding({
      id:'finca_valle',district:'valle_verde',cat:'rural',sty:'barrio',ownerNpc:'Don Tobías, agricultor',
      x:-72,z:-66,w:9,d:6,h:4.0,col:'#65a30d',name:'Finca y Mercado Don Tobías',
      info:'Productos agrícolas directos del campo: café en grano, víveres y cosecha.',
      int:{fl:'wood',wc:'#ecfccb',dw:2.2,st:[
        {k:'counter',n:'Puesto Agrícola Don Tobías',seller:'Don Tobías, agricultor',i:'Compra directa al productor a precio de finca y turnos de cosecha.',x:-72,z:-67.4,w:3.8,d:.9,h:1.05,c:'#4d7c0f',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('finca_valle'),
          [`☕ Comprar Café artesanal precio finca $${p(12)} (vende a $34–$46 en Ciudad/Hotel)`,()=>buyItem('cafe_grano')],
          [`🥥 Agua de coco fresca $${p(4)} (+18 hambre, +15 energía)`,()=>{const r=buy(4,'h',18,'Coco recién tumbado de la palma.');if(r.startsWith('Coco'))S.e=Math.min(100,S.e+15);return r}],
          ['🛒 Comprar ingredientes frescos de campo',()=>{marketSuppliesDlg('food');return ''}],
          ['🌾 Turno de Cosecha Agrícola 4h (+$46)',()=>EXP_LIFE.shiftWork('Finca Don Tobías',46,20,240,'const','g',3)],
          ...(!S.task?[['🚛 Llevar cosecha a la ciudad / expansión',()=>EXP_LIFE.startRegionalRun('Finca Don Tobías','valle_verde')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'coop_valle',district:'valle_verde',cat:'institucional',sty:'barrio',ownerNpc:'Doña Maritza',
      x:-72,z:-90,w:8.5,d:5.5,h:4.2,col:'#15803d',name:'Cooperativa Campesina Valle Verde',
      info:'Ahorro rural, comercio justo, microcréditos y red de apoyo agrícola.',
      int:{fl:'tile',wc:'#dcfce7',dw:2.0,st:[
        {k:'desk',n:'Mesa Cooperativa Campesina',seller:'Doña Maritza',i:'Gestión bancaria comunitaria, préstamos justos y venta de artesanía.',x:-72,z:-91.4,w:3.6,d:.9,h:1.05,c:'#166534',sol:1,o:()=>[
          ['🏦 Cuenta Comunitaria (Cooperativa)',()=>{bankDlg('coop');return ''}],
          ['💳 Préstamos y Microcréditos Legales',()=>{if(typeof PHYS!=='undefined')PHYS.openLoansDlg();return ''}],
          ...(S.inv.includes('artesania')?[[`🎨 Vender Artesanía (+$${S.perm?32:26})`,()=>sellLegal('artesania',S.perm?32:26,'Cooperativa Valle Verde')]]:[]),
          ['📋 Turno Gestión Comunitaria 3h (+$44)',()=>EXP_LIFE.shiftWork('Cooperativa Valle Verde',44,14,180,'adm','g',4)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'cabana_valle',district:'valle_verde',cat:'recreativa',sty:'barrio',ownerNpc:'Guía Mateo Forestal',
      x:-50,z:-90,w:7.5,d:5.5,h:3.8,col:'#854d0e',name:'Cabaña Ecoturística del Bosque',
      info:'Hospedaje rural junto a la Reserva Forestal Valle Verde y senderos guiados.',
      int:{fl:'wood',wc:'#fef9c3',dw:2.0,st:[
        {k:'bed',n:'Litera Ecoturística',i:'Aire puro de montaña para recuperar energía y salud.',x:-51.8,z:-91.2,w:2.2,d:1.4,h:.68,c:'#16a34a',sol:1,o:()=>[
          [`🌲 Pasar la noche en la cabaña $${p(28)} (+95 energía, +25 salud)`,()=>{const c=p(28);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.e=Math.min(100,S.e+95);S.hp=Math.min(100,S.hp+25);adv(360,'sleep');return `Duermes escuchando el bosque de Valle Verde (-$${c}). Despiertas renovado.`}]
        ]},
        {k:'desk',n:'Mostrador Senderismo',seller:'Guía Mateo Forestal',i:'Turnos de guía ecológico y remedios naturales.',x:-48.2,z:-91.3,w:2.0,d:.9,h:.95,c:'#713f12',sol:1,o:()=>[
          ['🥾 Turno Guía de Sendero 3h (+$44)',()=>EXP_LIFE.shiftWork('Cabaña Ecoturística',44,16,180,'hosp','g',3)],
          [`🌿 Té curativo de montaña $${p(7)} (cura fiebre, +15 salud)`,()=>{const c=p(7);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.ill='';S.hp=Math.min(100,S.hp+15);return 'Infusión de hierbas frescas del valle. Te sientes mucho mejor.'}]
        ]}
      ]}
    });

    // ===================== 3. PARQUE LOGÍSTICO NORTE (-38..38, -196..-112) =====================
    this.addBuilding({
      id:'terminal_norte',district:'centro_norte',cat:'infraestructura',sty:'ciudad',ownerNpc:'Despachador Héctor',gen:1,
      x:-12,z:-142,w:10,d:6,h:5.0,col:'#0284c7',name:'Terminal Regional Norte',
      info:'Estación central de guaguas y conchos hacia los 10 distritos de Isla Cero.',
      int:{fl:'marble',wc:'#e0f2fe',dw:2.6,st:[
        {k:'desk',n:'Boletería Terminal Norte',seller:'Despachador Héctor',i:'Rutas a toda la isla, envíos regionales y turnos de despacho.',x:-12,z:-143.5,w:4.0,d:.9,h:1.05,c:'#0369a1',sol:1,o:()=>[
          ['🚌 Viajar en Transporte Público (10 Distritos)',()=>{transitDlg();return ''}],
          ['💼 Turno Despachador de Terminal 4h (+$58)',()=>EXP_LIFE.shiftWork('Terminal Regional Norte',58,18,240,'adm','m',3)],
          ...(!S.task?[['📦 Aceptar envío regional expreso',()=>EXP_LIFE.startRegionalRun('Terminal Regional Norte','centro_norte')]]:[]),
          ['🔌 Cargar CERO-TEL ($2 · 100%)',()=>chargePhone(2,'Terminal Regional Norte')]
        ]}
      ]}
    });

    this.addBuilding({
      id:'cerologistica',district:'centro_norte',cat:'industrial',sty:'puerto',ownerNpc:'Sup. Alejandro',gen:1,
      x:12,z:-142,w:10,d:6.5,h:5.5,col:'#475569',name:'Centro de Distribución CeroLogística',
      info:'Gran centro logístico de paquetería, repuestos al por mayor y despachos CeroShop.',
      int:{fl:'cement',wc:'#e2e8f0',dw:2.8,st:[
        {k:'bench',n:'Plataforma CeroLogística',seller:'Sup. Alejandro',i:'Turnos de operador logístico, piezas de crafteo y paquetes regionales.',x:12,z:-143.6,w:4.2,d:1.0,h:1.05,c:'#334155',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('cerologistica'),
          ['📦 Turno Operador Logístico 4h (+$64)',()=>EXP_LIFE.shiftWork('CeroLogística',64,20,240,'const','m',3)],
          ['🔩 Comprar piezas y materiales de crafteo',()=>{marketSuppliesDlg('parts');return ''}],
          ['🛠️ Banco de Ensamblaje (Herramientas)',()=>{craftDlg('tool','mesa_trabajo');return ''}],
          ...(!S.task?[['🚛 Ruta de reparto regional',()=>EXP_LIFE.startRegionalRun('CeroLogística','centro_norte')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'gas_norte',district:'centro_norte',cat:'comercial',sty:'puerto',ownerNpc:'Bombero Kelvin',gen:1,
      x:-12,z:-164,w:8.5,d:5.5,h:4.2,col:'#dc2626',name:'Estación Autopista Norte',
      info:'Combustible 24h en la Autopista Periférica, mecánica ligera y minimarket.',
      int:{fl:'cement',wc:'#fee2e2',dw:2.4,st:[
        {k:'pump',n:'Surtidor Autopista Norte',seller:'Bombero Kelvin',i:'Combustible, bidones, snacks de carretera y turnos.',x:-12,z:-165.4,w:3.4,d:.9,h:1.5,c:'#b91c1c',sol:1,o:()=>[
          [S.moto?`⛽ Gasolina moto $${p(11)} (+55)`:'⛽ Bidón de gasolina $16',S.moto?refuel:()=>buyItem('bidon')],
          [S.car?`⛽ Gasolina carro $${p(16)} (+55)`:'🛢️ Aceite de motor $14',S.car?refuelC:()=>buyItem('aceite')],
          [`☕ Café de carretera $${p(5)} (+22 energía)`,()=>buy(5,'e',22,'Café caliente para seguir en la autopista.')],
          ['💼 Turno Bombero Autopista 4h (+$48)',()=>EXP_LIFE.shiftWork('Estación Autopista Norte',48,16,240,'mec','m',2)]
        ]}
      ]}
    });

    // ===================== 4. BAHÍA ESMERALDA (38..104, -196..-112) =====================
    this.addBuilding({
      id:'resort_bahia',district:'bahia_norte',cat:'comercial',sty:'playa',ownerNpc:'Gerente Valentina',gen:1,
      x:64,z:-142,w:10,d:6.5,h:6.5,col:'#0d9488',name:'Eco-Resort Bahía Esmeralda',
      info:'Resort ecológico frente a la bahía virgen: suites, turismo y comercio legal premium.',
      int:{fl:'marble',wc:'#ccfbf1',dw:2.6,st:[
        {k:'desk',n:'Recepción Eco-Resort',seller:'Gerente Valentina',i:'Suites ecológicas, turnos de hotelería y compra de café/artesanía local.',x:64,z:-143.6,w:4.0,d:1.0,h:1.05,c:'#0f766e',sol:1,o:()=>[
          [`🌴 Suite Ecológica $${p(95)} (descanso total +35 salud)`,()=>{const c=p(95);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.e=100;S.hp=Math.min(100,S.hp+35);S.y=100;adv(420,'sleep');return 'Descansas frente a Bahía Esmeralda con brisa marina. Energía, salud e higiene al 100%.'}],
          [`💼 Turno Hotelería Eco-Resort 4h (+$${S.edu.courses.hosp?86:58})`,()=>EXP_LIFE.shiftWork('Eco-Resort Bahía Esmeralda',S.edu.courses.hosp?86:58,18,240,'hosp','m',3)],
          ...(S.inv.includes('cafe_grano')?[[`☕ Vender Café artesanal premium (+$${S.perm?48:40})`,()=>sellLegal('cafe_grano',S.perm?48:40,'Eco-Resort Bahía Esmeralda')]]:[]),
          ...(S.inv.includes('artesania')?[[`🎨 Vender Artesanía local (+$${S.perm?38:31})`,()=>sellLegal('artesania',S.perm?38:31,'Eco-Resort Bahía Esmeralda')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'chiringuito_bahia',district:'bahia_norte',cat:'comercial',sty:'playa',ownerNpc:'Capitán Anselmo',
      x:64,z:-164,w:8,d:5.5,h:3.8,col:'#f59e0b',name:'Chiringuito El Pescador',
      info:'Pescado fresco del día, cocos fríos y punto de encuentro de pescadores.',
      int:{fl:'wood',wc:'#fef3c7',dw:2.2,st:[
        {k:'counter',n:'Barra El Pescador',seller:'Capitán Anselmo',i:'Mariscos frescos, bebidas y turnos junto al bote.',x:64,z:-165.4,w:3.6,d:.9,h:1.05,c:'#d97706',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('chiringuito_bahia'),
          [`🐟 Pescado fresco con tostones $${p(18)} (+65 hambre)`,()=>buy(18,'h',65,'Pescado recién sacado de Bahía Esmeralda.')],
          [`🥥 Coco frío $${p(6)} (+18 hambre, +18 energía)`,()=>{const r=buy(6,'h',18,'Coco bien frío mirando la playa virgen.');if(r.startsWith('Coco'))S.e=Math.min(100,S.e+18);return r}],
          ['🎣 Turno Ayudante de Pesca 3h (+$52)',()=>EXP_LIFE.shiftWork('Chiringuito El Pescador',52,18,180,'coc','g',3)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'surf_bahia',district:'bahia_norte',cat:'recreativa',sty:'playa',ownerNpc:'Instructor Leo',
      x:48,z:-164,w:7.5,d:5.5,h:3.8,col:'#06b6d4',name:'Escuela de Surf Esmeralda',
      info:'Clases de surf, salvavidas y actividades acuáticas en el norte.',
      int:{fl:'wood',wc:'#ecfeff',dw:2.0,st:[
        {k:'counter',n:'Mostrador Surf Esmeralda',seller:'Instructor Leo',i:'Turnos de instructor/salvavidas y tours costeros.',x:48,z:-165.4,w:3.2,d:.9,h:1.05,c:'#0891b2',sol:1,o:()=>[
          ['🏄 Turno Instructor / Salvavidas 3h (+$54)',()=>EXP_LIFE.shiftWork('Escuela de Surf Esmeralda',54,18,180,'hosp','g',3)],
          ['🌊 Sesión de surf recreativo ($12 · +25 energía, +10 salud)',()=>{if(S.m<12)return 'Necesitas $12.';S.m-=12;S.e=Math.min(100,S.e+25);S.hp=Math.min(100,S.hp+10);adv(60);return 'Surfeas las olas limpias de Bahía Esmeralda. ¡Te sientes con pilas nuevas!'}]
        ]}
      ]}
    });

    // ===================== 5. ENSANCHE SUR (-38..38, 38..124) =====================
    this.addBuilding({
      id:'colmado_ensanche',district:'ensanche_sur',cat:'comercial',sty:'barrio',ownerNpc:'Don Julio',
      x:-12,z:70,w:8.5,d:5.5,h:4.0,col:'#f97316',name:'Colmado y Ferretería El Ensanche',
      info:'Colmado vecinal y ferretería ligera para las familias del nuevo Ensanche Sur.',
      int:{fl:'tile',wc:'#ffedd5',dw:2.0,st:[
        {k:'counter',n:'Mostrador Don Julio',seller:'Don Julio',i:'Comida criolla, herramientas básicas, recargas y envíos.',x:-12,z:68.6,w:3.6,d:.9,h:1.05,c:'#ea580c',sol:1,o:()=>[
          [`🍛 Plato del día $${p(12)} (+50 hambre)`,()=>buy(12,'h',50,'Comida casera abundante de Ensanche Sur.')],
          ['🛒 Comprar víveres y bebidas',()=>{marketSuppliesDlg('food');return ''}],
          [`🔧 Destornillador aislado $${p(18)}`,()=>buyItem('destornillador')],
          ['📡 Recargar Datos Móviles CERO-TEL',()=>{dataPackDlg('Colmado El Ensanche');return ''}],
          ['💼 Turno Despachador 3h (+$40)',()=>EXP_LIFE.shiftWork('Colmado El Ensanche',40,15,180,'com','g',3)],
          ...(!S.task?[['📦 Reparto desde Ensanche Sur',()=>EXP_LIFE.startRegionalRun('Colmado El Ensanche','ensanche_sur')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'condo_ensanche',district:'ensanche_sur',cat:'residencial',sty:'barrio',ownerNpc:'Admin. Patricia',
      x:12,z:70,w:9,d:6,h:6.2,col:'#6366f1',name:'Condominio Brisas del Sur',
      info:'Apartamentos modernos y económicos en el nuevo barrio residencial.',
      int:{fl:'tile',wc:'#eef2ff',dw:2.2,st:[
        {k:'bed',n:'Cama Brisas del Sur',i:'Apartamento cómodo en Ensanche Sur.',x:9.4,z:68.6,w:2.2,d:1.5,h:.68,c:'#4f46e5',sol:1,o:()=>[
          ['🛌 Dormir en Brisas del Sur',()=>EXP_LIFE.restSuburban('ensanche','Condominio Brisas del Sur',88,20)]
        ]},
        {k:'desk',n:'Administración Brisas del Sur',seller:'Admin. Patricia',i:'Alquiler accesible ($75/7d), compra ($1400) y escritorio remoto.',x:14.2,z:68.5,w:2.4,d:.9,h:.95,c:'#4338ca',sol:1,o:()=>[
          ['🔑 Alquilar apartamento 7 días ($75)',()=>EXP_LIFE.rentSuburban('ensanche','Condominio Brisas del Sur',75)],
          ['🏡 Comprar apartamento propio ($1400)',()=>EXP_LIFE.buySuburban('ensanche','Condominio Brisas del Sur',1400)],
          ['💻 Trabajo remoto (req. Portátil)',()=>remoteWork('casa_barrio')],
          ['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}]
        ]}
      ]}
    });

    this.addBuilding({
      id:'centro_ensanche',district:'ensanche_sur',cat:'institucional',sty:'ciudad',ownerNpc:'Prof. Darío',
      x:-12,z:94,w:9,d:5.5,h:4.5,col:'#2563eb',name:'Centro Comunitario Ensanche Sur',
      info:'Escuela nocturna, bolsa de empleo vecinal y organización comunitaria.',
      int:{fl:'marble',wc:'#dbeafe',dw:2.2,st:[
        {k:'desk',n:'Coordinación Comunitaria',seller:'Prof. Darío',i:'Inscripción a cursos, tutorías pagadas y resolución de problemas del sector.',x:-12,z:92.6,w:3.8,d:.9,h:1.05,c:'#1d4ed8',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('centro_ensanche'),
          ['🎓 Abrir Catálogo de Estudios y Cursos',()=>{eduDlg(false);return ''}],
          ['📚 Turno Tutor Comunitario 3h (+$42, +5 Barrio)',()=>EXP_LIFE.shiftWork('Centro Comunitario Ensanche Sur',42,14,180,'adm','g',5)],
          ['🔌 Cargar CERO-TEL gratis (energía comunitaria)',()=>chargePhone(0,'Centro Comunitario Ensanche Sur')]
        ]}
      ]}
    });

    // ===================== 6. COMPLEJO INDUSTRIAL SUR (38..104, 38..124) =====================
    this.addBuilding({
      id:'fabrica_sur',district:'parque_ind_sur',cat:'industrial',sty:'puerto',ownerNpc:'Jefa Mirella',gen:1,
      x:64,z:70,w:10,d:6.5,h:5.5,col:'#b45309',name:'Fábrica CeroTex Sur',
      info:'Manufactura textil, ensamblaje industrial y producción a gran escala.',
      int:{fl:'cement',wc:'#fef3c7',dw:2.8,st:[
        {k:'bench',n:'Línea de Producción CeroTex',seller:'Jefa Mirella',i:'Turnos industriales bien pagados, piezas y problemas técnicos.',x:64,z:68.4,w:4.2,d:1.0,h:1.05,c:'#92400e',sol:1,o:()=>[
          ...EXP_LIFE.problemOptsFor('fabrica_sur'),
          ['🏭 Turno Operario Industrial 4h (+$62)',()=>EXP_LIFE.shiftWork('Fábrica CeroTex Sur',62,22,240,'const','m',3)],
          ['🔩 Comprar materiales y piezas industriales',()=>{marketSuppliesDlg('parts');return ''}],
          ...(!S.task?[['🚛 Transportar lote industrial',()=>EXP_LIFE.startRegionalRun('Fábrica CeroTex Sur','parque_ind_sur')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'taller_sur',district:'parque_ind_sur',cat:'industrial',sty:'puerto',ownerNpc:'Maestro Tito',
      x:64,z:94,w:9.5,d:6,h:4.8,col:'#334155',name:'Taller Pesado y Grúas del Sur',
      info:'Mecánica avanzada, modificaciones de vehículos, soldadura y banco de herramientas.',
      int:{fl:'cement',wc:'#e2e8f0',dw:3.0,st:[
        {k:'bench',n:'Banco Mecánico Pesado',seller:'Maestro Tito',i:'Modificaciones, fabricación de herramientas y turnos de mecánica.',x:62.5,z:92.5,w:3.6,d:1.0,h:1.05,c:'#1e293b',sol:1,o:()=>[
          ['🔧 Turno Mecánico Industrial 4h (+$58)',()=>EXP_LIFE.shiftWork('Taller Pesado del Sur',58,20,240,'mec','m',3)],
          ['🚗 Modificaciones de Vehículo (Estación Taller)',()=>{craftDlg('veh','taller_mecanico');return ''}],
          ['🛠️ Banco de Fabricación (Herramientas / CQC)',()=>{craftDlg('tool','taller_mecanico');return ''}],
          ...(S.moto||S.car?[['🎨 Pintura, Turbo y Alarma',()=>{vehModDlg();return ''}],['🔧 Reparar motor $22 (100%)',()=>fixVeh('eng',22,'Motor reconstruido en Taller Pesado del Sur.')]]:[])
        ]},
        {k:'pump',n:'Surtidor Industrial Sur',i:'Combustible al por mayor para el sur.',x:67.0,z:92.8,w:1.2,d:1.0,h:1.8,c:'#dc2626',sol:1,o:()=>[
          [`⛽ Gasolina moto al por mayor $${p(9)} (+60)`,()=>fuelBulk('fuel',9,60)],
          [`⛽ Gasolina carro al por mayor $${p(13)} (+60)`,()=>fuelBulk('fuel2',13,60)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'comedor_sur',district:'parque_ind_sur',cat:'comercial',sty:'puerto',ownerNpc:'Doña Nidia',
      x:48,z:70,w:8,d:5.2,h:3.8,col:'#dc2626',name:'Comedor Industrial El Obrero',
      info:'Almuerzos económicos y café fuerte para los trabajadores del parque industrial.',
      int:{fl:'tile',wc:'#fee2e2',dw:2.0,st:[
        {k:'counter',n:'Barra El Obrero',seller:'Doña Nidia',i:'Platos contundentes a precio obrero y turnos de cocina.',x:48,z:68.7,w:3.4,d:.9,h:1.05,c:'#991b1b',sol:1,o:()=>[
          [`🍛 Plato Obrero del Sur $${p(8)} (+52 hambre)`,()=>buy(8,'h',52,'Arroz, habichuela, carne guisada y ensalada. Energía pura.')],
          [`☕ Café espeso $${p(4)} (+26 energía)`,()=>buy(4,'e',26,'Café bien cargado para aguantar el turno industrial.')],
          ['🍳 Turno Ayudante de Cocina 3h (+$42)',()=>EXP_LIFE.shiftWork('Comedor El Obrero',42,16,180,'coc','g',3)]
        ]}
      ]}
    });

    // --- 2. Casas residenciales, fincas y naves secundarias validadas por WSD ---
    const fillSpecs=[
      // Lomas del Oeste (viviendas periféricas)
      {d:'lomas_oeste',x:-124,z:-12,w:6.4,d:5.0,h:3.6,col:'#fb923c',sty:'barrio',cat:'residencial',sg:'Vivero Lomas'},
      {d:'lomas_oeste',x:-124,z:10,w:6.2,d:4.8,h:3.8,col:'#f4a261',sty:'barrio',cat:'residencial',sg:'Se alquila'},
      {d:'lomas_oeste',x:-50,z:-12,w:6.5,d:5.0,h:4.0,col:'#e9c46a',sty:'barrio',cat:'residencial',sg:'Repostería'},
      {d:'lomas_oeste',x:-50,z:10,w:6.2,d:4.8,h:3.6,col:'#2a9d8f',sty:'barrio',cat:'residencial'},
      {d:'lomas_oeste',x:-72,z:28,w:6.6,d:5.0,h:4.2,col:'#f472b6',sty:'barrio',cat:'residencial',sg:'Estética'},
      {d:'lomas_oeste',x:-104,z:28,w:6.4,d:4.8,h:3.7,col:'#38bdf8',sty:'barrio',cat:'residencial'},
      // Valle Verde (fincas y casas rurales fuera de la reserva forestal)
      {d:'valle_verde',x:-50,z:-66,w:6.4,d:5.0,h:3.4,col:'#84cc16',sty:'barrio',cat:'rural',sg:'Miel fresca'},
      {d:'valle_verde',x:-72,z:-46,w:6.2,d:4.8,h:3.5,col:'#a3e635',sty:'barrio',cat:'rural',sg:'Queso de hoja'},
      {d:'valle_verde',x:-50,z:-46,w:6.0,d:4.8,h:3.6,col:'#ca8a04',sty:'barrio',cat:'rural'},
      // Parque Logístico Norte (almacenes y depósitos)
      {d:'centro_norte',x:12,z:-164,w:8.0,d:5.6,h:4.8,col:'#64748b',sty:'puerto',cat:'industrial',sg:'Bodega B2'},
      {d:'centro_norte',x:-28,z:-142,w:7.2,d:5.4,h:4.6,col:'#475569',sty:'puerto',cat:'industrial',sg:'Importadora'},
      {d:'centro_norte',x:28,z:-142,w:7.2,d:5.4,h:5.0,col:'#334155',sty:'puerto',cat:'industrial',sg:'Frío Cero'},
      // Bahía Esmeralda (villas turísticas fuera de la playa virgen protegida)
      {d:'bahia_norte',x:48,z:-142,w:6.8,d:5.2,h:4.4,col:'#38bdf8',sty:'playa',cat:'residencial',sg:'Villa Coral'},
      {d:'bahia_norte',x:48,z:-122,w:6.6,d:5.0,h:4.2,col:'#f472b6',sty:'playa',cat:'residencial',sg:'Villa Brisa'},
      {d:'bahia_norte',x:64,z:-122,w:6.8,d:5.0,h:4.6,col:'#fbbf24',sty:'playa',cat:'residencial',sg:'Suites Mar'},
      // Ensanche Sur (casas y pequeños comercios)
      {d:'ensanche_sur',x:-28,z:70,w:6.4,d:5.0,h:3.8,col:'#f59e0b',sty:'barrio',cat:'residencial',sg:'Banca Sur'},
      {d:'ensanche_sur',x:28,z:70,w:6.4,d:5.0,h:4.0,col:'#10b981',sty:'barrio',cat:'residencial',sg:'Farmacia'},
      {d:'ensanche_sur',x:12,z:94,w:6.6,d:5.0,h:4.2,col:'#ec4899',sty:'barrio',cat:'residencial',sg:'Peluquería'},
      {d:'ensanche_sur',x:-28,z:94,w:6.2,d:4.8,h:3.6,col:'#fb923c',sty:'barrio',cat:'residencial'},
      {d:'ensanche_sur',x:28,z:94,w:6.2,d:4.8,h:3.8,col:'#3b82f6',sty:'barrio',cat:'residencial'},
      // Complejo Industrial Sur (naves y silos)
      {d:'parque_ind_sur',x:88,z:70,w:8.2,d:5.6,h:5.2,col:'#52525b',sty:'puerto',cat:'industrial',sg:'Planta Empaque'},
      {d:'parque_ind_sur',x:88,z:94,w:8.0,d:5.6,h:4.8,col:'#78716c',sty:'puerto',cat:'industrial',sg:'Metales Sur'},
      {d:'parque_ind_sur',x:48,z:94,w:7.4,d:5.2,h:4.4,col:'#57534e',sty:'puerto',cat:'industrial',sg:'Logística Sur'}
    ];
    fillSpecs.forEach((sp,idx)=>{
      const id=`exp_fill_${idx+1}`;
      if(typeof WSD!=='undefined'){
        const val=WSD.validatePlacement({x:sp.x,z:sp.z,w:sp.w,d:sp.d,h:sp.h,district:sp.d,category:sp.cat,name:sp.sg||`Edificio ${sp.d}`});
        if(!val.ok)return;
      }
      const b=bld(sp.x,sp.z,sp.w,sp.d,sp.h,sp.col,null,null,null,null,sp.sty);
      if(sp.sg)b.sg=sp.sg;
      b.expDistrict=sp.d;
      if(typeof WSD!=='undefined'){
        WSD.registerEntity({id,name:sp.sg||`Edificio ${sp.d} #${idx+1}`,category:sp.cat,x:sp.x,z:sp.z,w:sp.w,d:sp.d,h:sp.h,district:sp.d,bldRef:b,hasInterior:false,custom:false});
      }
      if(typeof paintBldToGround==='function')paintBldToGround(b);
    });
  },

  // --- 3. Bahías de parqueo, tráfico regional y semáforos ---
  buildRegionalTrafficAndParking(){
    const newPks=[
      {x:-72,z:-5.4,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'super_lomas',door:[-72,-9],n:'Supermercado Lomas Express'},
      {x:-72,z:5.6,ax:'x',dir:1,lane:{ax:'x',c:0},bId:'clinica_lomas',door:[-72,12.8],n:'Clínica Comunitaria Lomas'},
      {x:-104,z:-5.4,ax:'x',dir:-1,lane:{ax:'x',c:0},bId:'casa_lomas',door:[-104,-9],n:'Residencial Colina Verde'},
      {x:-72,z:-70.4,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'finca_valle',door:[-72,-63],n:'Finca Don Tobías'},
      {x:-72,z:-81.6,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'coop_valle',door:[-72,-87],n:'Cooperativa Valle Verde'},
      {x:-12,z:-146.4,ax:'x',dir:1,lane:{ax:'x',c:-152},bId:'terminal_norte',door:[-12,-139],n:'Terminal Regional Norte'},
      {x:12,z:-146.4,ax:'x',dir:-1,lane:{ax:'x',c:-152},bId:'cerologistica',door:[12,-139],n:'CeroLogística'},
      {x:-12,z:-157.6,ax:'x',dir:-1,lane:{ax:'x',c:-152},bId:'gas_norte',door:[-12,-161],n:'Estación Autopista Norte'},
      {x:64,z:-146.4,ax:'x',dir:1,lane:{ax:'x',c:-152},bId:'resort_bahia',door:[64,-139],n:'Eco-Resort Bahía Esmeralda'},
      {x:64,z:-157.6,ax:'x',dir:-1,lane:{ax:'x',c:-152},bId:'chiringuito_bahia',door:[64,-161],n:'Chiringuito El Pescador'},
      {x:-12,z:78.4,ax:'x',dir:-1,lane:{ax:'x',c:84},bId:'colmado_ensanche',door:[-12,73],n:'Colmado El Ensanche'},
      {x:12,z:78.4,ax:'x',dir:1,lane:{ax:'x',c:84},bId:'condo_ensanche',door:[12,73],n:'Condominio Brisas del Sur'},
      {x:-12,z:89.6,ax:'x',dir:1,lane:{ax:'x',c:84},bId:'centro_ensanche',door:[-12,97],n:'Centro Comunitario Sur'},
      {x:64,z:78.4,ax:'x',dir:-1,lane:{ax:'x',c:84},bId:'fabrica_sur',door:[64,73],n:'Fábrica CeroTex Sur'},
      {x:64,z:89.6,ax:'x',dir:1,lane:{ax:'x',c:84},bId:'taller_sur',door:[64,97],n:'Taller Pesado del Sur'}
    ];
    newPks.forEach(pk=>this.addParkingBay(pk));

    if(typeof TR==='undefined')return;
    // 20 vehículos regionales circulando en Autopista Norte, Periférica Sur, Carretera Oeste y Avenidas extendidas
    const lanes=[
      {ax:'x',c:-152,mn:-132,mx:96,types:['bus','truck','car','moto']},
      {ax:'x',c:84,mn:-132,mx:96,types:['truck','car','bus','moto']},
      {ax:'z',c:-88,mn:-186,mx:114,types:['car','truck','moto','car']},
      {ax:'z',c:0,mn:-186,mx:114,types:['bus','car','moto','car']},
      {ax:'z',c:76,mn:-186,mx:114,types:['truck','car','moto','car']}
    ];
    const cols=['#e63946','#3a86ff','#06d6a0','#ffbe0b','#fb5607','#0284c7','#f8fafc','#8b5cf6'];
    lanes.forEach((ln,li)=>{
      ln.types.forEach((t,j)=>{
        const dir=(j%2===0)?1:-1;
        const mo=t==='moto';
        const pos=ln.mn+20+j*Math.floor((ln.mx-ln.mn-40)/ln.types.length);
        const off=ln.c+dir*(mo?2.4:1.2);
        const v={
          reg:1,ax:ln.ax,dir,t,c:cols[(li*4+j)%cols.length],
          laneC:ln.c,off,pos,mn:ln.mn,mx:ln.mx,v:0,
          sp:t==='bus'?7.2:t==='truck'?6.4:mo?10.2:8.2,
          len:t==='bus'?7:t==='truck'?6:mo?1.9:3.8,
          wd:t==='bus'?2.3:t==='truck'?2.1:mo?.6:1.7,
          hold:0,wait:0,st:'drive',k:140+TR.length,loco:mo&&(j===3)?1:0
        };
        if(li===0&&j===2){v.cop=1;v.loco=0;v.c='#f8fafc';v.sp=8.8}
        if(li===1&&j===1){v.cop=1;v.loco=0;v.c='#f8fafc';v.sp=8.6}
        if(li===2&&j===3){v.amb=1;v.loco=0;v.t='truck';v.len=5.2;v.wd=2;v.c='#f8fafc';v.sp=8.0}
        if(v.ax==='z'){v.x=v.off;v.z=v.pos}else{v.z=v.off;v.x=v.pos}
        if(typeof pickPk==='function')v.pkGoal=pickPk(v);
        TR.push(v);
        this.vehicles.push(v);
      });
    });
  },

  // --- 4. NPCs, rutinas cotidianas y rumores de los 6 distritos ---
  buildRegionalNpcsAndLife(){
    const specs=[
      // Lomas del Oeste
      {n:'Don Ramiro, gerente',district:'lomas_oeste',bldId:'super_lomas',x:-72,z:-14.1,c:'#15803d',clerk:1,h0:7,h1:22,say:'En Lomas Express siempre hay víveres frescos y ofertas.'},
      {n:'Dra. Beatriz',district:'lomas_oeste',bldId:'clinica_lomas',x:-72,z:7.9,c:'#0ea5e9',clerk:1,h0:6,h1:22,say:'Aquí atendemos a la comunidad sin las tarifas locas del Consorcio.'},
      {n:'Arq. Sofía Méndez',district:'lomas_oeste',bldId:'casa_lomas',x:-101.8,z:-14.1,c:'#f59e0b',clerk:1,h0:8,h1:20,say:'Colina Verde está creciendo con calles ordenadas y paz.'},
      {n:'Barista Dani',district:'lomas_oeste',bldId:'cafe_lomas',x:-104,z:7.9,c:'#ea580c',clerk:1,h0:7,h1:21,say:'Café traído esta mañana desde Valle Verde, vecino.'},
      {n:'Vecina Laura (Lomas)',district:'lomas_oeste',x:-80,z:-7.5,pts:[[-80,-7.5],[-64,-7.5]],sp:1.3,int:80,c:'#ec4899',say:'Qué alivio vivir en Lomas lejos del tapón del centro.'},
      {n:'Corredor Marcos (Lomas)',district:'lomas_oeste',x:-96,z:7.5,pts:[[-96,7.5],[-112,7.5]],sp:1.9,int:70,c:'#38bdf8',say:'Correr por estas colinas en la mañana te cambia el día.'},
      // Valle Verde
      {n:'Don Tobías, agricultor',district:'valle_verde',bldId:'finca_valle',x:-72,z:-68.1,c:'#65a30d',clerk:1,h0:5.5,h1:19,say:'Sin el campo de Valle Verde, la capital no desayuna.'},
      {n:'Doña Maritza',district:'valle_verde',bldId:'coop_valle',x:-72,z:-92.1,c:'#16a34a',clerk:1,h0:7,h1:18,say:'Aquí nos apoyamos entre campesinos con crédito justo.'},
      {n:'Guía Mateo Forestal',district:'valle_verde',bldId:'cabana_valle',x:-48.2,z:-92.0,c:'#854d0e',clerk:1,h0:7,h1:20,say:'La Reserva Forestal está protegida; respeta el monte.'},
      {n:'Campesino Jacinto',district:'valle_verde',x:-80,z:-62,pts:[[-80,-62],[-62,-62]],sp:1.2,int:90,c:'#a16207',say:'Hoy se cosecha café de altura para toda Isla Cero.'},
      {n:'Bióloga Clara',district:'valle_verde',x:-95,z:-72,pts:[[-95,-72],[-95,-86]],sp:1.3,int:85,c:'#10b981',say:'El bosque de Valle Verde regula el agua de toda la isla.'},
      // Parque Logístico Norte
      {n:'Despachador Héctor',district:'centro_norte',bldId:'terminal_norte',x:-12,z:-144.2,c:'#0284c7',clerk:1,h0:5,h1:23,say:'Guaguas saliendo cada diez minutos hacia los diez distritos.'},
      {n:'Sup. Alejandro',district:'centro_norte',bldId:'cerologistica',x:12,z:-144.3,c:'#475569',clerk:1,h0:6,h1:22,say:'Todo paquete de CeroShop pasa primero por estas rampas.'},
      {n:'Bombero Kelvin',district:'centro_norte',bldId:'gas_norte',x:-12,z:-166.1,c:'#dc2626',clerk:1,h0:0,h1:24,say:'¿Llenamos el tanque antes de cruzar la periférica?'},
      {n:'Camionero Wilber',district:'centro_norte',x:-4,z:-145,pts:[[-4,-145],[18,-145]],sp:1.4,int:80,c:'#f97316',say:'Llevo carga desde el Parque Norte hasta el Complejo Sur.'},
      {n:'Pasajera Rosaura',district:'centro_norte',x:-18,z:-137,pts:[[-18,-137],[-8,-137]],sp:1.2,int:85,c:'#8b5cf6',say:'Por fin hay terminal digna para moverse por la isla.'},
      // Bahía Esmeralda
      {n:'Gerente Valentina',district:'bahia_norte',bldId:'resort_bahia',x:64,z:-144.3,c:'#0d9488',clerk:1,h0:7,h1:23,say:'Bienvenidos a Bahía Esmeralda, turismo sostenible.'},
      {n:'Capitán Anselmo',district:'bahia_norte',bldId:'chiringuito_bahia',x:64,z:-166.1,c:'#f59e0b',clerk:1,h0:6,h1:21,say:'Pescado fresco de madrugada y cero cuentos.'},
      {n:'Instructor Leo',district:'bahia_norte',bldId:'surf_bahia',x:48,z:-166.1,c:'#06b6d4',clerk:1,h0:7,h1:19,say:'¡Las mejores olas de Isla Cero rompen aquí al norte!'},
      {n:'Turista Elena',district:'bahia_norte',x:84,z:-146,pts:[[84,-146],[84,-162]],sp:1.2,int:95,c:'#fb7185',say:'Esta bahía virgen es mil veces más bonita que el casino.'},
      {n:'Pescador Roque',district:'bahia_norte',x:86,z:-166,pts:[[86,-166],[86,-178]],sp:1.1,int:90,c:'#0369a1',say:'Si cuidamos la playa, siempre habrá pesca para el pueblo.'},
      // Ensanche Sur
      {n:'Don Julio',district:'ensanche_sur',bldId:'colmado_ensanche',x:-12,z:67.9,c:'#f97316',clerk:1,h0:6.5,h1:22.5,say:'Aquí en El Ensanche nos conocemos todos y nos damos la mano.'},
      {n:'Admin. Patricia',district:'ensanche_sur',bldId:'condo_ensanche',x:14.2,z:67.8,c:'#6366f1',clerk:1,h0:8,h1:20,say:'Brisas del Sur ofrece alquiler justo para trabajadores.'},
      {n:'Prof. Darío',district:'ensanche_sur',bldId:'centro_ensanche',x:-12,z:91.9,c:'#2563eb',clerk:1,h0:8,h1:21.5,say:'La escuela nocturna está abierta a todo el que quiera superarse.'},
      {n:'Vecino Joel (Ensanche)',district:'ensanche_sur',x:-4,z:76,pts:[[-4,76],[18,76]],sp:1.3,int:85,c:'#10b981',say:'Este barrio nuevo promete, solo falta que no falle la luz.'},
      {n:'Estudiante Camila (Sur)',district:'ensanche_sur',x:-18,z:99,pts:[[-18,99],[-6,99]],sp:1.4,int:75,c:'#f43f5e',say:'Vengo a repasar informática en el Centro Comunitario.'},
      // Complejo Industrial Sur
      {n:'Jefa Mirella',district:'parque_ind_sur',bldId:'fabrica_sur',x:64,z:67.7,c:'#b45309',clerk:1,h0:6,h1:20,say:'Turno puntual y casco puesto en la planta CeroTex.'},
      {n:'Maestro Tito',district:'parque_ind_sur',bldId:'taller_sur',x:62.5,z:91.8,c:'#334155',clerk:1,h0:6.5,h1:21,say:'Aquí reparamos desde motoconchos hasta camiones pesados.'},
      {n:'Doña Nidia',district:'parque_ind_sur',bldId:'comedor_sur',x:48,z:68.0,c:'#dc2626',clerk:1,h0:5.5,h1:19.5,say:'Plato obrero caliente a ocho pesos, sin lujos pero sabroso.'},
      {n:'Obrero Samuel',district:'parque_ind_sur',x:56,z:76,pts:[[56,76],[70,76]],sp:1.4,int:80,c:'#64748b',say:'El generador de CeroTex vibra raro desde ayer; ojo con eso.'},
      {n:'Chofer de Grúa Lalo',district:'parque_ind_sur',x:58,z:99,pts:[[58,99],[70,99]],sp:1.3,int:85,c:'#eab308',say:'Si te quedas botado en la periférica, te jalamos al taller.'}
    ];
    specs.forEach(s=>this.addNpc(s));

    // Rumores por distrito en RUM_DIST
    if(typeof RUM_DIST!=='undefined'){
      RUM_DIST.lomas_oeste=[
        'En Lomas del Oeste hay paz, pero cuando revienta una tubería media urbanización se queda seca.',
        'El café de Mirador Oeste viene directo de Valle Verde y cuesta la tercera parte que en el centro.',
        'Mucha gente de Barrio Sur está ahorrando para mudarse a Colina Verde.'
      ];
      RUM_DIST.valle_verde=[
        'Si compras café en grano en Finca Don Tobías, lo vendes al triple en el Eco-Resort o en Café Cristal.',
        'La Reserva Forestal Valle Verde es zona protegida; ni el Consorcio ha podido meter cemento ahí.',
        'La Cooperativa Campesina apoya con microcréditos sin los abusos de los prestamistas.'
      ];
      RUM_DIST.centro_norte=[
        'Desde la Terminal Regional Norte salen guaguas y conchos hacia los diez distritos de Isla Cero.',
        'En CeroLogística pagan bien los turnos de operador si tienes la cédula al día.',
        'En la Autopista Periférica Norte conviene llenar el tanque antes de seguir hacia el oeste.'
      ];
      RUM_DIST.bahia_norte=[
        'Bahía Esmeralda todavía conserva playa virgen, pero la marea a veces trae basura de los cargueros.',
        'En el Eco-Resort pagan el mejor precio de toda la isla por artesanía y café legal.',
        'El pescado frito del Chiringuito El Pescador es el secreto mejor guardado del norte.'
      ];
      RUM_DIST.ensanche_sur=[
        'Condominio Brisas del Sur tiene los alquileres más decentes para empezar sin endeudarse.',
        'El Prof. Darío da clases y cursos en el Centro Comunitario para sacar adelante a los jóvenes.',
        'Ensanche Sur crece cada semana con calles cuadriculadas y vecinos trabajadores.'
      ];
      RUM_DIST.parque_ind_sur=[
        'En Fábrica CeroTex pagan bien, pero los obreros piden mejor mantenimiento en los generadores.',
        'El Maestro Tito del Taller Pesado deja cualquier motor como nuevo por menos que el centro.',
        'El plato obrero de Doña Nidia llena más que un almuerzo ejecutivo de treinta y ocho pesos.'
      ];
    }
  },

  // --- 5. Ambientación natural y urbana en los 6 distritos (palmas, farolas, sombrillas, mobiliario) ---
  buildRegionalProps(){
    // Palmas y árboles en Valle Verde, Lomas y Bahía Esmeralda
    const palms=[
      [-118,-96],[-108,-98],[-102,-82],[-112,-64],[-124,-74],[-100,-58],
      [-96,-24],[-80,-24],[-60,-24],[-114,24],[-80,24],
      [90,-124],[90,-138],[90,-156],[90,-172],[90,-184],[82,-124],[82,-176],
      [-26,50],[26,50],[-26,112],[26,112]
    ];
    if(typeof PALM!=='undefined'){
      palms.forEach(q=>{
        if(!PALM.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<2))PALM.push(q);
      });
    }
    // Sombrillas en la playa virgen de Bahía Esmeralda y farolas/mobiliario seguro fuera de vías
    if(typeof PR!=='undefined'){
      for(let z=-186;z<=-120;z+=12){
        if(Math.abs(z+152)>5)PR.push({x:94.5,z,t:7,r:RN()});
      }
      [[-76,-6],[-68,-6],[-16,-138],[16,-138],[58,-138],[-16,74],[16,74],[58,74]].forEach(([x,z])=>{
        PR.push({x,z,t:12,r:RN()});
      });
      [[42,74],[78,74],[42,96],[78,96]].forEach(([x,z])=>PR.push({x,z,t:13,r:RN()}));
    }
    // Postes a lo largo de la Autopista Norte, Periférica Sur y Carretera Oeste
    if(typeof PO!=='undefined'){
      for(let x=-124;x<=88;x+=24){
        PO.push([x,-156.5,.2],[x,79.5,.2]);
      }
      for(let z=-172;z<=108;z+=24){
        PO.push([-92.5,z,.2]);
      }
    }
    // Etiquetas de sectores eléctricos para los 6 nuevos distritos
    if(typeof SEC_LABELS!=='undefined'){
      const names={lomas_oeste:'Lomas del Oeste',valle_verde:'Valle Verde',centro_norte:'Parque Logístico Norte',bahia_norte:'Bahía Esmeralda',ensanche_sur:'Ensanche Sur',parque_ind_sur:'Complejo Industrial Sur'};
      Object.entries(names).forEach(([did,nm])=>{
        for(let i=1;i<=4;i++)SEC_LABELS[`${did}_${i}`]=`${nm} · B${i}`;
      });
    }
  },

  // --- 6. Tick en tiempo real (avisos de problemas cercanos + vida cotidiana) ---
  tick(dt){
    if(!this._inited)return;
    this._probCd-=dt;
    if(this._probCd<=0){
      this._probCd=75;
      this.refreshProblems(false);
      if(typeof pl!=='undefined'){
        const curD=distAt(pl.x,pl.z);
        const localProb=this.getActiveProblems().find(p=>p.district===curD);
        if(localProb&&!localProb._notified){
          localProb._notified=1;
          toast(`🚨 ${localProb.title} · Paga $${localProb.pay}`);
        }
      }
    }
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    this.ensureState();
    this.buildExpansionDistricts();
    this.buildRegionalTrafficAndParking();
    this.buildRegionalNpcsAndLife();
    this.buildRegionalProps();
    this.refreshProblems(false);
    if(typeof rebakeGround==='function')rebakeGround();
  }
};

EXP_LIFE.init();
