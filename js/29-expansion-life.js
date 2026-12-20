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
    },
    // Problemas comunitarios para los 4 distritos del núcleo (Fase 7)
    {
      id:'prob_barrio_cancha',district:'barrio',bldId:'rosa',
      title:'🏀 Torneo y brigada eléctrica en Barrio Sur',
      desc:'El reflector de la cancha comunitaria falló justo antes del torneo vecinal. Doña Rosa organiza colecta y reparación rápida.',
      pay:44,repG:10,repM:4,energy:14,mins:50,
      doneMsg:'Arreglaste el reflector y apoyaste el torneo de Barrio Sur (+$44, +10 Barrio, +4 Comerciantes).'
    },
    {
      id:'prob_ciudad_protesta',district:'ciudad',bldId:'ayuntamiento',
      title:'📢 Protesta por obras paralizadas en Distrito Central',
      desc:'Vecinos exigen explicaciones frente al Ayuntamiento por baches y desvíos. Puedes mediar un acta pública o documentar las quejas.',
      pay:55,repG:8,repM:5,energy:14,mins:55,
      doneMsg:'Documentaste y mediaste el pliego vecinal ante el Ayuntamiento (+$55, +8 Barrio, +5 Comerciantes).'
    },
    {
      id:'prob_puerto_carga',district:'puerto',bldId:'puerto',
      title:'⚓ Despacho atrasado en El Puerto hacia Complejo Sur',
      desc:'Dos camiones pesados del Complejo Industrial Sur esperan piezas atrapadas en el muelle portuario.',
      pay:62,repG:5,repM:8,energy:16,mins:60,
      doneMsg:'Liberaste el despacho portuario hacia Complejo Industrial Sur (+$62, +8 Comerciantes, +5 Barrio).'
    },
    {
      id:'prob_playa_malecon',district:'playa',bldId:'oasis',
      title:'🌴 Jornada de mantenimiento y seguridad en Costa Dorada',
      desc:'La brisa salina dañó luminarias del malecón antes del evento nocturno en Playa Oasis.',
      pay:50,repG:6,repM:7,energy:14,mins:50,
      doneMsg:'Reparaste las luminarias del malecón de Costa Dorada (+$50, +7 Comerciantes, +6 Barrio).'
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
    const eduM=typeof EDU!=='undefined'&&EDU.salaryMult?EDU.salaryMult(skill):1;
    const total=Math.round(pay*eduM)+bonus;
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
    const message=`🔑 Alquilaste vivienda en ${label} hasta el día ${we.homes[field]} (-$${cost}).`;
    return typeof offerHomePower==='function'?offerHomePower(homeKey==='lomas'?'lomas_home':'ensanche_apto',message):message;
  },

  buySuburban(homeKey,label,cost){
    const we=this.ensureState();
    const field=homeKey==='lomas'?'lomasOwn':'ensancheOwn';
    if(we.homes[field])return `Ya eres propietario en ${label}.`;
    if(S.m<cost)return `Necesitas $${cost} para comprar en ${label}.`;
    S.m-=cost;we.homes[field]=1;H('g',6);H('m',5);
    news(`¡Nueva escritura! Compraste vivienda propia en ${label}.`);
    const message=`🏡 ¡Felicidades! Ahora eres dueño de tu vivienda en ${label} (-$${cost}).`;
    return typeof offerHomePower==='function'?offerHomePower(homeKey==='lomas'?'lomas_home':'ensanche_apto',message):message;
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

  // --- Registro seguro de edificio artesanal de expansión (conectado a bld + WSD + WSD.INT + BIZ_UTIL + INFRA + ground) ---
  gridFootprint(x,z,w,d){
    const cell=(typeof WSD!=='undefined'&&WSD.GRID&&WSD.GRID.cellSize)||2;
    const width=Math.max(cell,Math.round(w/cell)*cell);
    const depth=Math.max(cell,Math.round(d/cell)*cell);
    return {
      x:Math.round((x-width/2)/cell)*cell+width/2,
      z:Math.round((z-depth/2)/cell)*cell+depth/2,
      w:width,d:depth
    };
  },
  defaultFloorFor(cat){
    return cat==='residencial'?'wood':cat==='institucional'?'marble':cat==='industrial'?'cement':'tile';
  },
  defaultWallColorFor(cat){
    return cat==='industrial'?'#cbd5e1':cat==='institucional'?'#dbeafe':cat==='recreativa'?'#fef3c7':cat==='residencial'?'#f6ead4':'#fef3c7';
  },
  overlapsExistingBuilding(x,z,w,d){
    if(typeof B==='undefined')return false;
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
    return B.some(o=>o&&!o.bg&&x0<o.x+o.w/2-.2&&x1>o.x-o.w/2+.2&&z0<o.z+o.d/2-.2&&z1>o.z-o.d/2+.2);
  },
  overlapsRoad(x,z,w,d){
    if(typeof WSD==='undefined'||typeof WSD.roadNetwork!=='function')return false;
    const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
    return WSD.roadNetwork().some(r=>x0<r.x1-.1&&x1>r.x0+.1&&z0<r.z1-.1&&z1>r.z0+.1);
  },

  makeCuratedFurniture(id,sp){
    const cat=sp.cat||'residencial',x=sp.x,z=sp.z,w=sp.w,d=sp.d,dist=sp.dist||'barrio';
    const label=sp.sg||`Local de ${dist}`;
    const priceOf=base=>{
      const f=typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.priceFactor==='function'?WORLD_NEXUS.priceFactor(dist):1;
      return Math.max(1,Math.round(base*f));
    };
    const items=[];
    if(cat==='residencial'){
      items.push(
        {k:'bed',n:'Cama vecinal',homeFixture:true,x:+(x-w/2+1.05).toFixed(2),z:+(z-d/2+.95).toFixed(2),w:Math.min(1.65,w*.32),d:1.2,h:.65,c:'#2563eb',sol:1,
          o:()=>[['🛌 Descansar un rato (+20 energía, +25 min)',()=>{if(typeof S!=='undefined')S.e=Math.min(100,(S.e||0)+20);if(typeof adv==='function')adv(25,'rest');return `Descansas brevemente en ${label}.`}]]},
        {k:'fridge',n:'Nevera doméstica',homeFixture:true,x:+(x+w/2-.75).toFixed(2),z:+(z-d/2+.75).toFixed(2),w:.82,d:.72,h:1.68,c:'#dbeafe',sol:1},
        {k:'water_jug',n:'Botellón de agua',homeFixture:true,x:+(x-w/2+.72).toFixed(2),z:+(z+d/2-.82).toFixed(2),w:.45,d:.45,h:.85,c:'#38bdf8',sol:1},
        {k:'table',n:'Mesa de sala',homeFixture:true,x:+(x+w/2-.95).toFixed(2),z:+(z+d/2-.82).toFixed(2),w:Math.min(1.3,w*.26),d:.8,h:.75,c:'#92400e',sol:1,
          o:()=>[['📋 Pulso vecinal del barrio',()=>{
            const snap=typeof WORLD_NEXUS!=='undefined'&&WORLD_NEXUS.getSnapshot?WORLD_NEXUS.getSnapshot(dist):null;
            return snap?`${label}: Cohesión ${Math.round(snap.field.socialCohesion)}% · Seguridad ${Math.round(100-snap.field.securityStress)}% · Precios x${snap.field.priceFactor.toFixed(2)}.`:`Vivienda vecinal en ${dist}.`;
          }]]}
      );
    }else if(cat==='comercial'||cat==='recreativa'){
      const cD=0.85,cZ=z-d/2+1.32+cD/2;
      const isSalon=/peluquer|barber|sal[oó]n|est[eé]tica/i.test(label);
      items.push(
        {k:'counter',n:`Mostrador · ${label}`,surfaceVariant:'negocio',surfaceSlots:3,x:x,z:cZ,w:Math.min(2.6,w*.48),d:cD,h:.98,c:cat==='recreativa'?'#b45309':'#92400e',sol:1,
          o:()=>[
            [`🛒 Comprar provisión local ($${priceOf(cat==='recreativa'?11:9)})`,()=>{
              const c=priceOf(cat==='recreativa'?11:9);
              if(S.m<c)return `Necesitas $${c}.`;
              S.m-=c;S.h=Math.min(100,(S.h||0)+24);S.th=Math.min(100,(S.th||0)+18);
              if(typeof INFRA!=='undefined'&&INFRA.ensure&&INFRA.ensure().shops&&INFRA.ensure().shops[id]){
                const sh=INFRA.ensure().shops[id];
                if(sh.stock)sh.stock.alimentos=Math.max(0,(sh.stock.alimentos||1)-1);
              }
              if(typeof adv==='function')adv(5,'shop');
              return `Compraste en ${label} (-$${c}, +24 hambre, +18 sed).`;
            }],
            [`🥤 Bebida fría ($${priceOf(5)})`,()=>{
              const c=priceOf(5);
              if(S.m<c)return `Necesitas $${c}.`;
              S.m-=c;S.th=Math.min(100,(S.th||0)+30);
              return `Bebes algo fresco en ${label} (-$${c}, +30 sed).`;
            }]
          ]},
        isSalon
          ?{k:'mirror',n:'Espejo de salón',x:+(x-w/2+.75).toFixed(2),z:+(z+d*.15).toFixed(2),w:.9,d:.25,h:1.4,c:'#e2e8f0',sol:1}
          :{k:'fridge',n:'Nevera exhibidora',x:+(x-w/2+.65).toFixed(2),z:+(z+d*.15).toFixed(2),w:.9,d:.75,h:1.85,c:'#38bdf8',sol:1},
        {k:'chair',n:'Silla plástica de espera',x:+(x+w/2-.72).toFixed(2),z:+(z+d/2-.82).toFixed(2),w:.55,d:.55,h:.84,c:'#f8fafc',sol:1}
      );
    }else if(cat==='industrial'){
      items.push(
        {k:'bench',n:`Banco técnico · ${label}`,x:x,z:z-d*.22,w:Math.min(2.6,w*.42),d:.9,h:.95,c:'#334155',sol:1,
          o:()=>[['🔧 Turno rápido de mantenimiento (+$26, -14 energía, +35 min)',()=>{
            if((S.e||0)<16)return 'Estás demasiado cansado para trabajar en el taller.';
            S.e=Math.max(0,(S.e||0)-14);S.m=(S.m||0)+26;
            if(typeof adv==='function')adv(35,'work');
            if(typeof H==='function')H('g',2);
            if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:dist,sourceId:id,playerInvolved:true,summary:`Mantenimiento en ${label}`,data:{kind:'power'},cooldown:25});
            return `Completaste un turno técnico en ${label} (+$26, +2 Barrio).`;
          }]]},
        {k:'shelf',n:`Estantería industrial · ${label}`,x:+(x-w/2+.85).toFixed(2),z:+(z-d/2+.75).toFixed(2),w:1.1,d:.7,h:1.85,c:'#475569',sol:1},
        {k:'compressor',n:'Compresor industrial',x:+(x-w/2+.85).toFixed(2),z:+(z+d/2-.85).toFixed(2),w:.95,d:.75,h:1.1,c:'#dc2626',sol:1},
        {k:'shelf',n:'Paleta de carga y almacén',x:+(x+w/2-.95).toFixed(2),z:+(z+d/2-.85).toFixed(2),w:1.1,d:.8,h:1.1,c:'#92400e',sol:1}
      );
    }else{
      items.push(
        {k:'desk',n:`Atención · ${label}`,x:x,z:z-d*.22,w:Math.min(2.6,w*.48),d:.85,h:.95,c:'#1e3a8a',sol:1,
          o:()=>[['📊 Estado del distrito',()=>{
            const snap=typeof WORLD_NEXUS!=='undefined'&&WORLD_NEXUS.getSnapshot?WORLD_NEXUS.getSnapshot(dist):null;
            return snap?`${label}: Luz ${Math.round(100-snap.field.powerStress)}% · Agua ${Math.round(100-snap.field.waterStress)}% · Cohesión ${Math.round(snap.field.socialCohesion)}%.`:`Puesto comunitario en ${dist}.`;
          }]]},
        {k:'chair',n:'Silla plástica de espera',x:+(x+w/2-.72).toFixed(2),z:+(z+d/2-.82).toFixed(2),w:.55,d:.55,h:.84,c:'#38bdf8',sol:1},
        {k:'water_jug',n:'Botellón de agua potable',x:+(x-w/2+.72).toFixed(2),z:+(z+d/2-.82).toFixed(2),w:.45,d:.45,h:.85,c:'#38bdf8',sol:1}
      );
    }
    return items;
  },

  registerCuratedShop(id,name,district,cat){
    if(cat!=='comercial'&&cat!=='recreativa')return;
    if(typeof INFRA!=='undefined'&&INFRA.ensure){
      const inf=INFRA.ensure();
      inf.shops=inf.shops||{};
      if(!inf.shops[id]){
        inf.shops[id]={id,n:name,district,hasColdChain:1,
          stock:{alimentos:42,bebidas:48,perecederos:26,limpieza:20},
          cap:85,fridgeTemp:4,spoiledTotal:0,priceMult:1.0,lastRestockDay:(typeof S!=='undefined'&&S.d)||1};
      }
    }
  },

  addBuilding(cfg){
    if(typeof B==='undefined'||typeof bld!=='function')return null;
    const existing=B.find(item=>item.int&&item.int.id===cfg.id);
    if(existing)return existing;
    if(this.overlapsExistingBuilding(cfg.x,cfg.z,cfg.w,cfg.d)){
      console.warn(`[EXP_LIFE] Se omitió ${cfg.name||cfg.id} por solapamiento físico.`);
      return null;
    }
    const cat=cfg.cat||'comercial';
    const intCfg=Object.assign({
      id:cfg.id,ownerNpc:cfg.ownerNpc||'',fl:this.defaultFloorFor(cat),
      wc:this.defaultWallColorFor(cat),category:cat,dw:1.8,entrySide:'north',st:[]
    },cfg.int||{});
    intCfg.id=intCfg.id||cfg.id;
    intCfg.category=intCfg.category||cat;
    intCfg.fl=intCfg.fl||this.defaultFloorFor(cat);
    intCfg.wc=intCfg.wc||this.defaultWallColorFor(cat);
    intCfg.entrySide=intCfg.entrySide||'north';
    const b=bld(cfg.x,cfg.z,cfg.w,cfg.d,cfg.h,cfg.col||'#64748b',cfg.name,cfg.info||'',cfg.o||null,intCfg,cfg.district);
    b._entrySideAuthored=!!(cfg.int&&['north','south','east','west'].includes(cfg.int.entrySide));
    b.expDistrict=cfg.district;
    b.wsdId=`exp_${cfg.id}`;
    if(typeof WSD!=='undefined'&&WSD.registerEntity){
      WSD.registerEntity(b,{id:b.wsdId,district:cfg.district,category:cat,subcategory:cfg.subcategory||'general',owner:cfg.ownerNpc||'Ciudad',createdDay:1});
      if(WSD.INT&&WSD.INT.registerBuildingInterior)WSD.INT.registerBuildingInterior(b);
    }
    if(typeof paintBldToGround==='function')paintBldToGround(b);
    if(typeof BIZ_UTIL!=='undefined'&&!BIZ_UTIL[cfg.id]){
      BIZ_UTIL[cfg.id]={luz:'legal',agua:'legal',net:cfg.net||'legal',gen:cfg.gen?1:0};
    }
    this.registerCuratedShop(cfg.id,cfg.name||cfg.id,cfg.district,cat);
    this.buildings.push(b);
    return b;
  },

  addParkingBay(pk){
    if(typeof PK==='undefined')return;
    PK.push(pk);
  },

  interiorNpcPosition(cfg){
    if(!cfg.bldId||typeof B==='undefined')return null;
    const b=B.find(item=>item.int&&item.int.id===cfg.bldId);
    if(!b||!Array.isArray(b.int.st))return null;
    const radius=.32,items=b.int.st.filter(item=>item.sol);
    const overlaps=(x,z,item)=>Math.abs(x-item.x)<(item.w||1)/2+radius+.04&&
      Math.abs(z-item.z)<(item.d||1)/2+radius+.04;
    if(!items.some(item=>overlaps(cfg.x,cfg.z,item)))return null;
    const side=b.int.entrySide||'north';
    const inward=side==='north'?[0,-1]:side==='south'?[0,1]
      :side==='east'?[-1,0]:[1,0];
    const touching=items.find(item=>overlaps(cfg.x,cfg.z,item));
    const offset=(inward[0]?(touching.w||1):(touching.d||1))/2+radius+.12;
    const candidates=[];
    for(const lateral of [0,-.45,.45,-.9,.9]){
      candidates.push({x:touching.x+inward[0]*offset-inward[1]*lateral,
        z:touching.z+inward[1]*offset+inward[0]*lateral});
    }
    for(let distance=.5;distance<=2.5;distance+=.5)
      for(const [dx,dz] of [[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[-1,1],[1,1]])
        candidates.push({x:cfg.x+dx*distance,z:cfg.z+dz*distance});
    const clear=point=>point.x>b.x-b.w/2+radius+.05&&point.x<b.x+b.w/2-radius-.05&&
      point.z>b.z-b.d/2+radius+.05&&point.z<b.z+b.d/2-radius-.05&&
      !items.some(item=>overlaps(point.x,point.z,item))&&
      !AM.some(n=>n!==cfg&&n.bldId===cfg.bldId&&Math.hypot(n.x-point.x,n.z-point.z)<.75);
    return candidates.find(clear)||null;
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
    },cfg,this.interiorNpcPosition(cfg)||{});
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
    if(a.clerk){
      const station=typeof shopkeeperCounterPosition==='function'&&shopkeeperCounterPosition(a);
      if(station)Object.assign(a,station);
      a.hx=a.x;a.hz=a.z;
    }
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
          [`🥗 Comida fresca para llevar $${p(14)} (al inventario)`,()=>buyItemAtPrice('plato_criollo',p(14))],
          [`🥪 Empanada / merienda $${p(5)} (+22 hambre)`,()=>buy(5,'h',22,'Merienda recién hecha en Lomas Express.')],
          ['🛒 Comprar ingredientes de cocina y bebidas',()=>{marketSuppliesDlg('food');return ''}],
          [`🧴 Detergente líquido $${p(11)}`,()=>buyItem('detergente')],
          ['📡 Recargar Datos Móviles CERO-TEL',()=>{dataPackDlg('Supermercado Lomas Express');return ''}],
          ['💼 Turno Cajero / Repositor 4h (+$48)',()=>EXP_LIFE.shiftWork('Supermercado Lomas Express',48,18,240,'com','m',3)],
          ...(!S.task?[['📦 Hacer envío regional desde Lomas',()=>EXP_LIFE.startRegionalRun('Supermercado Lomas Express','lomas_oeste')]]:[])
        ]},
        {k:'fridge',n:'Góndola Refrigerada',i:'Bebidas frías y lácteos.',x:-68.6,z:-13.6,w:1.2,d:.9,h:2.0,c:'#bae6fd',sol:1,o:()=>[
          [`Beber agua fría aquí $${p(2)} (+35 sed)`,()=>buyDrinkHere('agua',p(2))],
          [`🥡 Llevar Agua fría $${p(3)}`,()=>buyItemAtPrice('agua',p(3))]
        ]}
      ]}
    });

    this.addBuilding({
      id:'clinica_lomas',district:'lomas_oeste',cat:'institucional',sty:'ciudad',ownerNpc:'Dra. Beatriz',gen:1,
      x:-72,z:10,w:8.5,d:5.5,h:4.2,col:'#0ea5e9',name:'Clínica Comunitaria Lomas',
      info:'Salud vecinal accesible, consultas, botiquines y turnos de enfermería.',
      int:{fl:'marble',wc:'#f0f9ff',dw:2.2,st:[
        {k:'desk',n:'Recepción Clínica Lomas',seller:'Dra. Beatriz',i:'Consultas accesibles para residentes del oeste.',x:-72,z:8.6,w:3.6,d:.9,h:1.05,c:'#0284c7',sol:1,o:()=>[
          [`🩺 Consulta médica completa $${S.ins>=S.d?6:p(22)} (100% salud, cura padecimientos)`,()=>{const c=S.ins>=S.d?6:p(22);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;ensureMedical();S.medical.ailments={};syncLegacyMedical();S.hp=100;adv(25);return `Dra. Beatriz te atiende con calma en Clínica Lomas (-$${c}). Salud al 100%.`}],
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
        ]},
        {k:'stairs',n:'Escalera 2.º Piso (Colina Verde)',i:'Sube al apartamento residencial completo con cocina, nevera, baño y oficina PC.',x:-106.8,z:-10.2,w:1.2,d:1.0,h:1.9,c:'#92400e',sol:1,o:()=>[['🏠 Subir al 2.º Piso (Colina Verde)',()=>{enterFloor('lomas_home');return ''}]]}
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
          [`☕ Comprar Café artesanal precio finca $${p(12)} (vende a $34–$46 en Ciudad/Hotel)`,()=>buyItemAtPrice('cafe_grano',p(12))],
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
          [`🌿 Té curativo de montaña $${p(7)} (alivia fiebre, +15 salud)`,()=>{const c=p(7);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;ensureMedical();['fiebre_tropical','gripe_tropical','tos_seca'].forEach(k=>{if(S.medical.ailments[k])S.medical.ailments[k].severity=Math.max(0,S.medical.ailments[k].severity-25)});syncLegacyMedical();S.hp=Math.min(100,S.hp+15);return 'Infusión de hierbas frescas del valle. Te sientes mucho mejor.'}]
        ]}
      ]}
    });

    // ===================== 3. PARQUE LOGÍSTICO NORTE (-38..38, -196..-112) =====================
    this.addBuilding({
      id:'terminal_norte',district:'centro_norte',cat:'infraestructura',sty:'ciudad',ownerNpc:'Despachador Héctor',gen:1,
      x:-12,z:-142,w:8,d:6,h:5.0,col:'#0284c7',name:'Terminal Regional Norte',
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
      x:12,z:-142,w:8,d:6.5,h:5.5,col:'#475569',name:'Centro de Distribución CeroLogística',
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
      x:64,z:-142,w:8,d:6.5,h:6.5,col:'#0d9488',name:'Eco-Resort Bahía Esmeralda',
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
      x:12,z:70,w:8,d:6,h:6.2,col:'#6366f1',name:'Condominio Brisas del Sur',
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
        ]},
        {k:'stairs',n:'Escalera Apartamentos 2.º Piso',i:'Sube al pasillo residencial con apartamentos y vecinos.',x:9.5,z:71.4,w:1.2,d:1.0,h:1.9,c:'#4338ca',sol:1,o:()=>[['🏢 Subir al 2.º Piso (Brisas del Sur)',()=>{enterFloor('ensanche_apto');return ''}]]}
      ]}
    });

    this.addBuilding({
      id:'centro_ensanche',district:'ensanche_sur',cat:'institucional',sty:'ciudad',ownerNpc:'Prof. Darío',
      x:-12,z:94,w:8,d:5.5,h:4.5,col:'#2563eb',name:'Centro Comunitario Ensanche Sur',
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
      x:64,z:70,w:8,d:6.5,h:5.5,col:'#b45309',name:'Fábrica CeroTex Sur',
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
      x:64,z:94,w:8,d:6,h:4.8,col:'#334155',name:'Taller Pesado y Grúas del Sur',
      info:'Diagnóstico de levitación, emisores, mecánica avanzada, soldadura y repuestos.',
      int:{fl:'cement',wc:'#e2e8f0',dw:3.0,st:[
        {k:'bench',n:'Banco Mecánico Pesado',seller:'Maestro Tito',i:'Modificaciones, fabricación de herramientas y turnos de mecánica.',x:62.5,z:92.5,w:3.6,d:1.0,h:1.05,c:'#1e293b',sol:1,o:()=>[
          ...(typeof BIZ_ECO!=='undefined'&&S.bizEco?.playerCareer?.offer&&S.st.jobEmployer!=='wb_taller_sur'?[['📄 Aceptar oferta laboral de Maestro Tito',()=>BIZ_ECO.acceptPlayerOffer()]]:[]),
          ...(S.st.jobEmployer==='wb_taller_sur'?[['💼 Turno contratado con Maestro Tito 4h',()=>EXP_LIFE.shiftWork('Taller Pesado del Sur',S.bizEco?.playerCareer?.offer?.wage||58,20,240,'mec','m',3)]]:[]),
          ...(S.st.jobEmployer==='wb_taller_sur'?[]:[['🔧 Turno Mecánico Industrial 4h (+$58)',()=>EXP_LIFE.shiftWork('Taller Pesado del Sur',58,20,240,'mec','m',3)]]),
          ['🚗 Modificaciones de Vehículo (Estación Taller)',()=>{craftDlg('veh','taller_mecanico');return ''}],
          ['🛠️ Banco de Fabricación (Herramientas / CQC)',()=>{craftDlg('tool','taller_mecanico');return ''}],
          ...(S.moto||S.car?[['🎨 Pintura, turbo y levitación',()=>{vehModDlg();return ''}],...workshopServiceOptions({eng:22,tir:19},'Taller Pesado del Sur')]:[]),
          [`⚡ Kit de calibración $${p(18)}`,()=>buyItem('parche')]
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

    // --- 1b. Edificios transitables adicionales de Fase 2 y Fase 7 (Valle, Norte, Bahía, Ensanche, Industrial y Núcleo) ---
    this.addBuilding({
      id:'mercado_valle',district:'valle_verde',cat:'comercial',sty:'barrio',ownerNpc:'Doña Carmen Rural',
      x:-50,z:-66,w:8.5,d:5.5,h:3.8,col:'#84cc16',name:'Granero y Mercadillo Campesino',
      info:'Acopio de cosechas, precios agrícolas por oferta/demanda y comercio directo entre distritos.',
      int:{fl:'wood',wc:'#ecfccb',dw:2.2,st:[
        {k:'counter',n:'Báscula Mercadillo Campesino',seller:'Doña Carmen Rural',i:'Compra/venta agrícola con precios dinámicos según oferta y demanda de la isla.',x:-50,z:-67.3,w:3.6,d:.9,h:1.05,c:'#4d7c0f',sol:1,o:()=>EXP_LIFE.agroMenuOpts('valle_verde')}
      ]}
    });

    this.addBuilding({
      id:'peaje_norte',district:'centro_norte',cat:'institucional',sty:'ciudad',ownerNpc:'Agente AMET Cruz',gen:1,
      x:12,z:-164,w:8.5,d:5.5,h:4.4,col:'#1e3a8a',name:'Puesto Policial y Peaje Norte',
      info:'Control de tránsito de la Autopista Periférica, pago de multas y reportes viales.',
      int:{fl:'marble',wc:'#e2e8f0',dw:2.2,st:[
        {k:'desk',n:'Caseta AMET y Tránsito Norte',seller:'Agente AMET Cruz',i:'Trámites de tránsito, multas, licencia y vigilancia de autopista.',x:12,z:-165.4,w:3.6,d:.9,h:1.05,c:'#1e40af',sol:1,o:()=>[
          ...(S.fines>0||S.wanted>0?[[`Pagar multas y limpiar expediente ($${Math.max(35,S.fines)})`,payFines]]:[]),
          ...(!S.lic?[['🚗 Tramitar Licencia de Conducir ($40 + Prueba)',()=>{drivingTestDlg(0,0);return ''}]]:[]),
          ['🚦 Turno Control Vial Autopista 3h (+$50, +4 Policía)',()=>EXP_LIFE.shiftWork('Puesto Policial Norte',50,15,180,'adm','p',4)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'parador_norte',district:'centro_norte',cat:'comercial',sty:'puerto',ownerNpc:'Doña Miriam, parador',gen:1,
      x:-28,z:-164,w:8.0,d:5.5,h:4.0,col:'#ea580c',name:'Parador de Camioneros 24h',
      info:'Comida caliente a toda hora, café fuerte, duchas y tablón de fletes pesados.',
      int:{fl:'tile',wc:'#ffedd5',dw:2.0,st:[
        {k:'counter',n:'Barra Parador 24h',seller:'Doña Miriam, parador',i:'Abierto 24h para choferes y viajeros de la periférica.',x:-28,z:-165.4,w:3.4,d:.9,h:1.05,c:'#c2410c',sol:1,o:()=>[
          [`🍛 Comida de carretera $${p(11)} (+55 hambre)`,()=>buy(11,'h',55,'Moro con pollo guisado recién hecho en el parador.')],
          [`☕ Café camionero $${p(4)} (+28 energía)`,()=>buy(4,'e',28,'Café negro 24 horas para no dormirse al volante.')],
          ...(!S.task?[['🚛 Flete pesado hacia Puerto / Sur (+$78+)',()=>EXP_LIFE.startRegionalRun('Parador de Camioneros 24h','centro_norte')]]:[])
        ]}
      ]}
    });

    this.addBuilding({
      id:'mercado_bahia',district:'bahia_norte',cat:'comercial',sty:'playa',ownerNpc:'Artesana Solange',
      x:48,z:-142,w:8.0,d:5.5,h:4.0,col:'#ec4899',name:'Mercado Artesanal Esmeralda',
      info:'Artesanías caribeñas, productos agrícolas de Valle Verde a precio turístico y recuerdos.',
      int:{fl:'tile',wc:'#fdf2f8',dw:2.2,st:[
        {k:'counter',n:'Puesto Artesanal Esmeralda',seller:'Artesana Solange',i:'Comercio legal de artesanía y café premium con turistas.',x:48,z:-143.4,w:3.4,d:.9,h:1.05,c:'#be185d',sol:1,o:()=>[
          ...EXP_LIFE.agroMenuOpts('bahia_norte'),
          [`🎨 Comprar Artesanía $${p(14)}`,()=>buyItem('artesania')],
          ['💼 Turno Vendedor Artesanal 3h (+$48)',()=>EXP_LIFE.shiftWork('Mercado Artesanal Esmeralda',48,14,180,'com','m',3)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'panaderia_ensanche',district:'ensanche_sur',cat:'comercial',sty:'barrio',ownerNpc:'Panadero Ramón',
      x:-28,z:70,w:8.0,d:5.2,h:3.9,col:'#d97706',name:'Panadería y Barbería El Ensanche',
      info:'Pan caliente, café vecinal y cortes de pelo para los residentes del nuevo sur.',
      int:{fl:'tile',wc:'#fef3c7',dw:2.0,st:[
        {k:'counter',n:'Mostrador Panadería Sur',seller:'Panadero Ramón',i:'Pan sobao, empanadas, barbería rápida y turnos.',x:-28,z:68.7,w:3.4,d:.9,h:1.05,c:'#b45309',sol:1,o:()=>[
          [`🥐 Empanada recién horneada $${p(4)} (+22 hambre)`,()=>buy(4,'h',22,'Calientita directa del horno de Ensanche Sur.')],
          ['💈 Corte de pelo y barba (Barbería)',()=>{barberDlg();return ''}],
          ['👨‍🍳 Turno Panadero 3h (+$40)',()=>EXP_LIFE.shiftWork('Panadería El Ensanche',40,16,180,'coc','g',3)]
        ]}
      ]}
    });

    this.addBuilding({
      id:'reciclaje_sur',district:'parque_ind_sur',cat:'industrial',sty:'puerto',ownerNpc:'Don Chucho, reciclador',
      x:48,z:94,w:8.5,d:5.5,h:4.4,col:'#0f766e',name:'Planta de Reciclaje y Chatarra Sur',
      info:'Compra, venta y recuperación de cobre, chatarra, tubos y piezas para crafteo.',
      int:{fl:'cement',wc:'#ccfbf1',dw:2.4,st:[
        {k:'bench',n:'Prensa de Reciclaje y Metales',seller:'Don Chucho, reciclador',i:'Materiales de crafteo a precio industrial y trabajo de clasificación.',x:48,z:92.6,w:3.8,d:1.0,h:1.05,c:'#115e59',sol:1,o:()=>[
          ['♻️ Turno Clasificación y Desmantelamiento 3h (+$52 + Chatarra)',()=>{const r=EXP_LIFE.shiftWork('Planta de Reciclaje Sur',52,18,180,'const','m',3);if(r.startsWith('✅')&&typeof addItem==='function'&&ITEMS.chatarra)addItem('chatarra');return r}],
          ['🔩 Comprar Cobre, Chatarra, Tubos y Celdas',()=>{marketSuppliesDlg('parts');return ''}],
          ...(typeof scavengeScrap==='function'?[['🔩 Buscar chatarra entre los lotes reciclados (1/día)',()=>scavengeScrap('reciclaje_sur','Planta de Reciclaje Sur')]]:[]),
          ...(typeof dismantleDlg==='function'?[['♻️ Desarmar objetos en chatarra / piezas',()=>{dismantleDlg();return ''}]]:[]),
          ['🛠️ Banco de Fabricación Industrial',()=>{craftDlg('tool','taller_mecanico');return ''}],
          ...(typeof shopSellOptions==='function'?shopSellOptions('reciclaje','Planta de Reciclaje Sur','Don Chucho, reciclador'):[]),
          ...(!S.task?[['🚛 Llevar lote reciclado al Almacén del Puerto (+$68)',()=>{S.task={k:'taxi',t:'Lote reciclado al Puerto',to:null,destN:'Almacén del Puerto',x:89,z:-8,pay:68,d:'Lleva metales recuperados desde Complejo Sur al Almacén del Puerto ($68).'};toast('🚛 Flete de reciclaje aceptado → Almacén del Puerto');return 'Cargas cobre y chatarra prensada hacia Almacén del Puerto (+$68).'}]]:[])
        ]}
      ]}
    });

    // Fase 7: 2 nuevos edificios transitables en parcelas libres del Núcleo Original (Ciudad y Costa Dorada)
    this.addBuilding({
      id:'cine_centro',district:'ciudad',cat:'recreativa',sty:'ciudad',ownerNpc:'Proyeccionista Lucas',gen:1,
      x:-12,z:-55,w:7.6,d:5.0,h:5.8,col:'#7c3aed',name:'Cine-Teatro Cero',
      info:'Espacio cultural de Distrito Central: cine caribeño, descanso mental y empleo nocturno.',
      int:{fl:'marble',wc:'#ede9fe',dw:2.8,st:[
        {k:'counter',n:'Taquilla Cine-Teatro Cero',seller:'Proyeccionista Lucas',i:'Funciones de cine (+energía/ánimo) y turnos de taquilla.',x:-12,z:-56.3,w:3.4,d:.9,h:1.05,c:'#5b21b6',sol:1,o:()=>[
          [`🎬 Ver función de cine $${p(14)} (+32 energía, +10 salud)`,()=>{const c=p(14);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.e=Math.min(100,S.e+32);S.hp=Math.min(100,S.hp+10);adv(110);return 'Disfrutas una película caribeña en pantalla grande con aire frío (+32 energía, +10 salud).'}],
          ['🎬 Entrar a la Sala de Proyección',()=>{enterFloor('cine_sala');return ''}],
          ['🎟️ Turno Taquilla / Proyección 4h (+$56)',()=>EXP_LIFE.shiftWork('Cine-Teatro Cero',56,15,240,'hosp','m',3)]
        ]},
        {k:'door',n:'🎬 Sala de Proyección',i:'Acceso a la platea con butacas y pantalla panorámica.',x:-8.45,z:-56.0,w:.45,d:1.3,h:2.1,c:'#7c3aed',sol:0,o:()=>[['🎬 Entrar a la Sala de Cine',()=>{enterFloor('cine_sala');return ''}]]}
      ]}
    });

    this.addBuilding({
      id:'farmacia_playa',district:'playa',cat:'comercial',sty:'playa',ownerNpc:'Farmacéutica Irene',gen:1,
      x:48,z:-48,w:7.5,d:5.0,h:4.2,col:'#10b981',name:'Farmacia del Malecón',
      info:'Medicinas, bloqueador, botiquines y primeros auxilios rápidos en Costa Dorada.',
      int:{fl:'tile',wc:'#ecfdf5',dw:2.0,st:[
        {k:'counter',n:'Mostrador Farmacia Malecón',seller:'Farmacéutica Irene',i:'Curación rápida y medicamentos sin colas de clínica.',x:48,z:-49.3,w:3.2,d:.9,h:1.05,c:'#059669',sol:1,o:()=>[
          [`💊 Primeros auxilios y vitaminas $${p(16)} (+45 salud, alivia padecimientos leves)`,()=>{const c=p(16);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;ensureMedical();Object.entries(S.medical.ailments).forEach(([k,a])=>{if((MEDICAL_CONDITIONS[k]&&MEDICAL_CONDITIONS[k].severity)<60)a.severity=Math.max(0,a.severity-35)});syncLegacyMedical();S.hp=Math.min(100,S.hp+45);return 'Irene te atiende al momento en Farmacia del Malecón (+45 salud).'}],
          [`🩹 Comprar Botiquín $${p(20)}`,()=>buyItem('botiquin')],
          ['💼 Turno Auxiliar de Farmacia 3h (+$48)',()=>EXP_LIFE.shiftWork('Farmacia del Malecón',48,14,180,'sal','m',2)]
        ]}
      ]}
    });

    // --- 2. Casas residenciales, villas, fincas, bodegas y naves validadas por WSD (clave dist corregida) ---
    const fillSpecs=[
      // Lomas del Oeste (10 viviendas y conjuntos residenciales)
      {dist:'lomas_oeste',x:-126,z:-12,w:6.2,d:4.8,h:3.6,col:'#fb923c',sty:'barrio',cat:'residencial',sg:'Vivero Lomas'},
      {dist:'lomas_oeste',x:-126,z:10,w:6.2,d:4.8,h:3.8,col:'#f4a261',sty:'barrio',cat:'residencial',sg:'Se alquila'},
      {dist:'lomas_oeste',x:-126,z:-28,w:6.2,d:4.8,h:3.8,col:'#e9c46a',sty:'barrio',cat:'residencial'},
      {dist:'lomas_oeste',x:-104,z:-28,w:6.4,d:4.8,h:4.2,col:'#38bdf8',sty:'barrio',cat:'residencial',sg:'Conjunto Mirador'},
      {dist:'lomas_oeste',x:-72,z:-28,w:6.4,d:4.8,h:4.0,col:'#2a9d8f',sty:'barrio',cat:'residencial'},
      {dist:'lomas_oeste',x:-50,z:-28,w:6.2,d:4.8,h:3.8,col:'#f472b6',sty:'barrio',cat:'residencial'},
      {dist:'lomas_oeste',x:-50,z:-12,w:6.4,d:4.8,h:4.0,col:'#e9c46a',sty:'barrio',cat:'residencial',sg:'Repostería'},
      {dist:'lomas_oeste',x:-50,z:10,w:6.2,d:4.8,h:3.6,col:'#2a9d8f',sty:'barrio',cat:'residencial'},
      {dist:'lomas_oeste',x:-72,z:28,w:6.4,d:4.8,h:4.2,col:'#f472b6',sty:'barrio',cat:'residencial',sg:'Estética Lomas'},
      {dist:'lomas_oeste',x:-104,z:28,w:6.4,d:4.8,h:3.7,col:'#38bdf8',sty:'barrio',cat:'residencial'},
      // Valle Verde (6 fincas y casas rurales fuera de Reserva Forestal)
      {dist:'valle_verde',x:-72,z:-46,w:6.2,d:4.8,h:3.5,col:'#84cc16',sty:'barrio',cat:'rural',sg:'Queso de hoja'},
      {dist:'valle_verde',x:-50,z:-46,w:6.2,d:4.8,h:3.6,col:'#a3e635',sty:'barrio',cat:'rural',sg:'Miel fresca'},
      {dist:'valle_verde',x:-72,z:-104,w:6.2,d:4.8,h:3.4,col:'#ca8a04',sty:'barrio',cat:'rural',sg:'Finca El Roble'},
      {dist:'valle_verde',x:-50,z:-104,w:6.2,d:4.8,h:3.6,col:'#65a30d',sty:'barrio',cat:'rural',sg:'Huerto Sur'},
      {dist:'valle_verde',x:-104,z:-46,w:6.0,d:4.6,h:3.5,col:'#854d0e',sty:'barrio',cat:'rural',sg:'Veterinaria Rural'},
      {dist:'valle_verde',x:-124,z:-46,w:6.0,d:4.6,h:3.4,col:'#4d7c0f',sty:'barrio',cat:'rural',sg:'Vivero Valle'},
      // Parque Logístico Norte (8 naves y bodegas)
      {dist:'centro_norte',x:-28,z:-142,w:7.0,d:5.2,h:4.6,col:'#475569',sty:'puerto',cat:'industrial',sg:'Importadora'},
      {dist:'centro_norte',x:28,z:-142,w:7.0,d:5.2,h:5.0,col:'#334155',sty:'puerto',cat:'industrial',sg:'Frío Cero'},
      {dist:'centro_norte',x:28,z:-164,w:7.2,d:5.2,h:4.8,col:'#64748b',sty:'puerto',cat:'industrial',sg:'Bodega B2'},
      {dist:'centro_norte',x:-28,z:-122,w:7.0,d:5.0,h:4.5,col:'#52525b',sty:'puerto',cat:'industrial',sg:'Depósito N1'},
      {dist:'centro_norte',x:-12,z:-122,w:7.2,d:5.0,h:4.6,col:'#475569',sty:'puerto',cat:'industrial',sg:'Cargas Express'},
      {dist:'centro_norte',x:12,z:-122,w:7.2,d:5.0,h:4.8,col:'#334155',sty:'puerto',cat:'industrial',sg:'Aduana Norte'},
      {dist:'centro_norte',x:28,z:-122,w:7.0,d:5.0,h:4.6,col:'#64748b',sty:'puerto',cat:'industrial',sg:'Almacén N4'},
      {dist:'centro_norte',x:12,z:-186,w:7.4,d:5.2,h:5.0,col:'#52525b',sty:'puerto',cat:'industrial',sg:'Nave Norte 8'},
      // Bahía Esmeralda (6 villas turísticas fuera de la playa virgen)
      {dist:'bahia_norte',x:48,z:-122,w:6.6,d:5.0,h:4.2,col:'#38bdf8',sty:'playa',cat:'residencial',sg:'Villa Coral'},
      {dist:'bahia_norte',x:64,z:-122,w:6.8,d:5.0,h:4.6,col:'#fbbf24',sty:'playa',cat:'residencial',sg:'Villa Brisa'},
      {dist:'bahia_norte',x:48,z:-186,w:6.6,d:5.0,h:4.4,col:'#f472b6',sty:'playa',cat:'residencial',sg:'Suites Mar'},
      {dist:'bahia_norte',x:64,z:-186,w:6.6,d:5.0,h:4.5,col:'#22d3ee',sty:'playa',cat:'residencial',sg:'Villa Palma'},
      {dist:'bahia_norte',x:82,z:-122,w:6.0,d:4.8,h:4.0,col:'#fb923c',sty:'playa',cat:'residencial',sg:'Cabaña Sol'},
      {dist:'bahia_norte',x:85,z:-186,w:6.0,d:4.8,h:4.0,col:'#34d399',sty:'playa',cat:'residencial',sg:'Posada Norte'},
      // Ensanche Sur (12 viviendas en expansión)
      {dist:'ensanche_sur',x:-28,z:48,w:6.2,d:4.8,h:3.8,col:'#f59e0b',sty:'barrio',cat:'residencial',sg:'Casa Sur 1'},
      {dist:'ensanche_sur',x:28,z:48,w:6.2,d:4.8,h:4.0,col:'#10b981',sty:'barrio',cat:'residencial',sg:'Casa Sur 2'},
      {dist:'ensanche_sur',x:28,z:70,w:6.2,d:4.8,h:4.0,col:'#10b981',sty:'barrio',cat:'residencial',sg:'Farmacia Sur'},
      {dist:'ensanche_sur',x:12,z:94,w:6.4,d:4.8,h:4.2,col:'#ec4899',sty:'barrio',cat:'residencial',sg:'Peluquería'},
      {dist:'ensanche_sur',x:-28,z:94,w:6.2,d:4.8,h:3.6,col:'#fb923c',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:28,z:94,w:6.2,d:4.8,h:3.8,col:'#3b82f6',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:-28,z:114,w:6.2,d:4.8,h:3.8,col:'#e9c46a',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:-12,z:114,w:6.2,d:4.8,h:4.0,col:'#f4a261',sty:'barrio',cat:'residencial',sg:'Se alquila'},
      {dist:'ensanche_sur',x:12,z:114,w:6.2,d:4.8,h:3.9,col:'#2a9d8f',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:28,z:114,w:6.2,d:4.8,h:3.7,col:'#f472b6',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:-34,z:70,w:5.0,d:4.6,h:3.6,col:'#38bdf8',sty:'barrio',cat:'residencial'},
      {dist:'ensanche_sur',x:-34,z:94,w:5.0,d:4.6,h:3.6,col:'#facc15',sty:'barrio',cat:'residencial'},
      // Complejo Industrial Sur (8 naves industriales)
      {dist:'parque_ind_sur',x:88,z:70,w:8.0,d:5.4,h:5.2,col:'#52525b',sty:'puerto',cat:'industrial',sg:'Planta Empaque'},
      {dist:'parque_ind_sur',x:88,z:94,w:8.0,d:5.4,h:4.8,col:'#78716c',sty:'puerto',cat:'industrial',sg:'Metales Sur'},
      {dist:'parque_ind_sur',x:52,z:48,w:6.4,d:5.0,h:4.6,col:'#57534e',sty:'puerto',cat:'industrial',sg:'Nave Ind. 3'},
      {dist:'parque_ind_sur',x:64,z:48,w:7.6,d:5.2,h:5.0,col:'#475569',sty:'puerto',cat:'industrial',sg:'Química Cero'},
      {dist:'parque_ind_sur',x:88,z:48,w:7.8,d:5.2,h:4.8,col:'#334155',sty:'puerto',cat:'industrial',sg:'Plásticos Sur'},
      {dist:'parque_ind_sur',x:48,z:114,w:7.4,d:5.0,h:4.5,col:'#64748b',sty:'puerto',cat:'industrial',sg:'Bodega Sur 6'},
      {dist:'parque_ind_sur',x:64,z:114,w:7.6,d:5.0,h:4.8,col:'#52525b',sty:'puerto',cat:'industrial',sg:'Sindicato Sur'},
      {dist:'parque_ind_sur',x:88,z:114,w:7.8,d:5.0,h:4.6,col:'#78716c',sty:'puerto',cat:'industrial',sg:'Caseta Seguridad'},
      // Fase 7: 2 viviendas obreras en parcelas libres de Zona Industrial (El Puerto)
      {dist:'puerto',x:48,z:-12,w:6.2,d:4.8,h:3.6,col:'#b45309',sty:'puerto',cat:'residencial',sg:'Vivienda Obrera'},
      {dist:'puerto',x:66,z:-28,w:6.2,d:4.8,h:3.8,col:'#78716c',sty:'puerto',cat:'residencial',sg:'Residencia Muelle'}
    ];
    const apartments={exp_fill_4:'lomas_oeste',exp_fill_27:'bahia_norte',exp_fill_31:'ensanche_sur',
      exp_fill_13:'valle_verde',torre_norte:'centro_norte',torre_industrial:'parque_ind_sur',torre_mirador:'mirador_oeste'};
    for(const [id,dist,x,z,sg,cat] of [
      ['torre_norte','centro_norte',-11,-190,'Residencial del Norte','residencial'],
      ['torre_industrial','parque_ind_sur',97,48,'Residencial Obrero','residencial'],
      ['torre_mirador','mirador_oeste',-103,48,'Apartamentos del Mirador','residencial'],
      ['mercado_mirador','mirador_oeste',-126,48,'Mercado del Mirador','comercial'],
      ['casa_huerto','mirador_oeste',-75,48,'Casa del Huerto','residencial'],
      ['fonda_mirador','mirador_oeste',-51,48,'Fonda del Mirador','comercial'],
      ['vivienda_palmas','mirador_oeste',-126,72,'Casa Las Palmas','residencial'],
      ['taller_mirador','mirador_oeste',-103,72,'Taller del Mirador','industrial'],
      ['casa_cedro','mirador_oeste',-75,72,'Casa Cedro','residencial'],
      ['bodega_mirador','mirador_oeste',-51,72,'Bodega del Mirador','comercial'],
      ['casa_limon','mirador_oeste',-126,94,'Casa Limón','residencial'],
      ['finca_mirador','mirador_oeste',-103,94,'Cooperativa agrícola','comercial'],
      ['casa_flores','mirador_oeste',-75,94,'Casa Las Flores','residencial'],
      ['pan_mirador','mirador_oeste',-51,94,'Panadería del Mirador','comercial'],
      ['casa_olivo','mirador_oeste',-104,115,'Casa Olivo','residencial'],
      ['casa_brisa','mirador_oeste',-74,115,'Casa Brisa','residencial']
    ])fillSpecs.push({id,dist,x,z,sg,cat,w:6.4,d:5,h:apartments[id]?8:4,sty:'barrio',
      col:cat==='comercial'?'#e29b56':z%3?'#69ada2':'#e6c887'});
    fillSpecs.forEach((sp,idx)=>{
      const id=sp.id||`exp_fill_${idx+1}`;
      if(B.some(item=>item.int&&item.int.id===id))return;
      if(this.overlapsExistingBuilding(sp.x,sp.z,sp.w,sp.d)||this.overlapsRoad(sp.x,sp.z,sp.w,sp.d))return;
      if([1,7,9,11,15,16,33,34].includes(idx+1))sp.cat='comercial';
      if(apartments[id])sp.cat='residencial';
      const cat=sp.cat||'residencial';
      const name=sp.sg||`Residencia ${sp.dist.replace(/_/g,' ')} #${idx+1}`;
      const intCfg={
        id,fl:this.defaultFloorFor(cat),wc:this.defaultWallColorFor(cat),
        category:cat,dw:1.8,entrySide:'north',st:this.makeCuratedFurniture(id,sp)
      };
      if(apartments[id]){
        intCfg.st=[];
        intCfg.apartments=true;
      }else if(cat==='residencial'&&typeof HOME_PROPERTIES_DEF!=='undefined'){
        intCfg.nativeFacade={kind:'home',frame:'#fff1d5',
          trim:['#325b62','#78422e','#405275','#6e3c50'][idx%4]};
        const price=Math.round(sp.w*sp.d*(sp.dist==='bahia_norte'?85:50));
        HOME_PROPERTIES_DEF[id]={id,n:name,dist:sp.dist,price,rentWeek:Math.ceil(price/18),
          groundHome:true,powerCap:3600,baseRooms:[{id:'sala',n:'Estudio',w:sp.w,d:sp.d}]};
        const bed=intCfg.st.find(item=>item.k==='bed');
        bed.o=()=>HOME.regionalHomeOptions(id);
        const table=intCfg.st.find(item=>item.k==='table'),oldOptions=table.o;
        table.o=()=>HOME.regionalHomeOptions(id).concat(oldOptions());
      }
      if(cat!=='residencial'){
        intCfg.schedule=cat==='industrial'?[6,18]:[8,20];
        const counter=intCfg.st[0];
        if(idx===32)counter.o=()=>[['Comprar botiquín',()=>buyItem('botiquin')]];
        if(idx===8||idx===33)counter.o=()=>[['Servicio de cuidado personal ($12)',()=>buy(12,'y',40,'Sales con un nuevo estilo.')]];
      }
      const b=bld(sp.x,sp.z,sp.w,sp.d,sp.h,sp.col,name,`Edificio vecinal en ${(DINFO[sp.dist]&&DINFO[sp.dist].n)||sp.dist}.`,null,intCfg,sp.dist);
      b._entrySideAuthored=false;
      if(sp.sg)b.sg=sp.sg;
      b.expDistrict=sp.dist;
      b.wsdId=id;
      if(typeof WSD!=='undefined'&&WSD.registerEntity){
        WSD.registerEntity(b,{id,district:sp.dist,category:cat,owner:'Ciudad',createdDay:1});
        if(WSD.INT&&WSD.INT.registerBuildingInterior)WSD.INT.registerBuildingInterior(b);
      }
      if(typeof paintBldToGround==='function')paintBldToGround(b);
      this.registerCuratedShop(id,name,sp.dist,cat);
      if(cat!=='residencial'){
        const names=['Ariel','Nidia','César','Iris','Ana','Nicolás','Yolanda','Lucas','Rosa','René','Alba'];
        const worker=names[idx%names.length]+' · '+name;
        const station=intCfg.st[0];
        if(station.k==='counter')station.seller=worker;
        this.addNpc({n:worker,district:sp.dist,bldId:id,x:b.x,z:b.z,clerk:1,
          h0:intCfg.schedule[0],h1:intCfg.schedule[1],c:sp.col,
          say:`Trabajo en ${name}. Abrimos de ${intCfg.schedule[0]} a ${intCfg.schedule[1]}.`,
          customOpts:()=>station.o()});
      }
      this.buildings.push(b);
    });
  },

  syncAllDistricts(){
    if(typeof NPC_MIND!=='undefined'&&NPC_MIND.PLACE_DIRECTORY){
      const dir=NPC_MIND.PLACE_DIRECTORY;
      const byDist={};
      for(const b of this.buildings){
        if(!b||!b.int||!b.int.id)continue;
        const dist=b.expDistrict||b.sty||'barrio',cat=b.int.category||'comercial',pid=b.int.id;
        const add=(bucket,entry)=>{
          if(!Array.isArray(dir[bucket]))dir[bucket]=[];
          if(!dir[bucket].some(p=>p.id===entry.id))dir[bucket].push(entry);
          (byDist[dist]||(byDist[dist]=[])).push(entry.id);
        };
        if(cat==='comercial')add('comida',{id:pid,n:b.n||pid,district:dist,cost:9,shopId:pid,cat:'alimentos'});
        else if(cat==='recreativa'){
          add('ocio',{id:pid,n:b.n||pid,district:dist,cost:10,shopId:pid,cat:'bebidas'});
          add('comida',{id:pid,n:b.n||pid,district:dist,cost:11,shopId:pid,cat:'alimentos'});
        }else if(cat==='institucional'){
          const health=/Cl[ií]nica|Farmacia|Dispensario|Salud/i.test(b.n||'');
          add(health?'salud':'internet',{id:pid,n:b.n||pid,district:dist,cost:health?18:0});
          add('sanitario',{id:pid,n:b.n||pid,district:dist,cost:0});
        }else if(cat==='industrial'){
          add('tecnico',{id:pid,n:b.n||pid,district:dist,cost:32});
        }
      }
      if(typeof NPC_MIND.getMind==='function'){
        const people=(typeof NP!=='undefined'&&Array.isArray(NP)?NP:[]).concat(typeof AM!=='undefined'&&Array.isArray(AM)?AM:[]);
        for(const npc of people){
          if(!npc||!npc.n)continue;
          const d=npc.expDistrict||npc.district||(typeof distAt==='function'?distAt(npc.px??npc.x??0,npc.pz??npc.z??0):'barrio');
          const ids=byDist[d];
          if(!ids||!ids.length)continue;
          const mind=NPC_MIND.getMind(npc.n,npc);
          if(mind&&Array.isArray(mind.knownPlaces)){
            for(const pid of ids)if(!mind.knownPlaces.includes(pid))mind.knownPlaces.push(pid);
          }
        }
      }
    }
    if(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.ensureResidences){
      NPC_SETTLEMENTS.ensureResidences();
      NPC_SETTLEMENTS.sync();
    }
    if(typeof SURFACE_SYS!=='undefined'&&SURFACE_SYS.init)SURFACE_SYS.init();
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
        const off=ln.c+trafficLaneOffset({t,ax:ln.ax},dir);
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
        if(addTrafficVehicle(v))this.vehicles.push(v);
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
      {n:'Obrero Samuel',district:'parque_ind_sur',x:58.6,z:76,pts:[[58.6,76],[70,76]],sp:1.4,int:80,c:'#64748b',say:'El generador de CeroTex vibra raro desde ayer; ojo con eso.'},
      {n:'Chofer de Grúa Lalo',district:'parque_ind_sur',x:58,z:99,pts:[[58,99],[70,99]],sp:1.3,int:85,c:'#eab308',say:'Si te quedas botado en la periférica, te jalamos al taller.'},
      // --- Fase 2 & 7: NPCs adicionales (dueños nuevos, familias, niños, perros, bañistas, AMET, veterinario, recicladores) ---
      {n:'Doña Carmen Rural',district:'valle_verde',bldId:'mercado_valle',x:-50,z:-68.0,c:'#65a30d',clerk:1,h0:6,h1:19,say:'Comercio justo directo del campo a la mesa.'},
      {n:'Veterinario Dr. Iván',district:'valle_verde',x:-104,z:-42,pts:[[-104,-42],[-96,-42]],sp:1.2,int:80,c:'#0d9488',say:'Revisando el ganado y los perritos de las fincas del valle.'},
      {n:'Senderista Lucía',district:'valle_verde',x:-94,z:-64,pts:[[-94,-64],[-94,-84]],sp:1.4,int:75,c:'#f97316',say:'¡Qué aire más limpio junto a la Reserva Forestal!'},
      {t:'dog',n:'Perro Pastor del Valle',district:'valle_verde',x:-68,z:-60,pts:[[-68,-60],[-56,-60],[-62,-52]],sp:1.5,int:45,c:'#a47148',say:'¡Guau!'},
      {n:'Agente AMET Cruz',district:'centro_norte',bldId:'peaje_norte',x:12,z:-166.1,c:'#1e3a8a',clerk:1,h0:0,h1:24,say:'Licencia y papeles al día en la Autopista Periférica.'},
      {n:'Doña Miriam, parador',district:'centro_norte',bldId:'parador_norte',x:-28,z:-166.1,c:'#ea580c',clerk:1,h0:0,h1:24,say:'Comida caliente las 24 horas para los choferes.'},
      {n:'Camionero Chino Sur',district:'centro_norte',x:4,z:-158,pts:[[4,-158],[22,-158]],sp:1.3,int:85,c:'#334155',say:'Salgo con contenedor refrigerado rumbo al Puerto.'},
      {n:'Artesana Solange',district:'bahia_norte',bldId:'mercado_bahia',x:48,z:-144.1,c:'#ec4899',clerk:1,h0:8,h1:21,say:'Artesanías hechas a mano y café de Valle Verde.'},
      {n:'Salvavidas Bruno',district:'bahia_norte',x:95,z:-146,pts:[[95,-146],[95,-166]],sp:1.3,int:80,c:'#ef4444',say:'Bandera verde hoy en Bahía Esmeralda.'},
      {t:'swim',n:'Bañista Marina (Bahía)',district:'bahia_norte',x:105.5,z:-136,c:'#06b6d4',fx:-1,say:'¡Qué agua cristalina en Bahía Esmeralda!'},
      {t:'swim',n:'Bañista Tomás (Bahía)',district:'bahia_norte',x:105.8,z:-158,c:'#f59e0b',fx:-1,say:'¡Aquí se nada mejor que en ningún lado!'},
      {t:'swim',n:'Bañista Valeria (Bahía)',district:'bahia_norte',x:105.4,z:-174,c:'#ec4899',fx:-1,say:'¡Pura paz en la bahía virgen!'},
      {n:'Panadero Ramón',district:'ensanche_sur',bldId:'panaderia_ensanche',x:-28,z:68.0,c:'#d97706',clerk:1,h0:6,h1:21,say:'Pan sobao y corte limpio en El Ensanche.'},
      {t:'kid',n:'Niño Kevin (Ensanche)',district:'ensanche_sur',x:-18,z:64,pts:[[-18,64],[-14,64],[-16,66]],sp:1.9,int:25,c:'#38bdf8',say:'¡Tira el balón, que estoy libre!'},
      {t:'kid',n:'Niña Sofi (Ensanche)',district:'ensanche_sur',x:-15,z:66,pts:[[-15,66],[-19,65],[-17,63]],sp:1.8,int:28,c:'#f472b6',say:'¡Aquí en la plaza jugamos toda la tarde!'},
      {n:'Vecina Rosa (Lomas)',district:'lomas_oeste',x:-82,z:22,pts:[[-82,22],[-68,22]],sp:1.2,int:85,c:'#a855f7',say:'El parque de Lomas le dio vida a toda la urbanización.'},
      {t:'dog',n:'Perrito Toby (Lomas)',district:'lomas_oeste',x:-80,z:23,pts:[[-80,23],[-70,23],[-75,25]],sp:1.6,int:40,c:'#d97706',say:'¡Guau!'},
      {n:'Don Chucho, reciclador',district:'parque_ind_sur',bldId:'reciclaje_sur',x:48,z:91.9,c:'#0f766e',clerk:1,h0:6,h1:20,say:'Todo cobre y chatarra tiene segunda vida aquí.'},
      {n:'Proyeccionista Lucas',district:'ciudad',bldId:'cine_centro',x:-12,z:-57.0,c:'#7c3aed',clerk:1,h0:11,h1:23.5,say:'Hoy estrenamos documental sobre Isla Cero.'},
      {n:'Farmacéutica Irene',district:'playa',bldId:'farmacia_playa',x:48,z:-50.0,c:'#10b981',clerk:1,h0:7,h1:22,say:'Medicinas y primeros auxilios frente a Costa Dorada.'},
      // Vida vecinal adicional en los 6 distritos de expansión
      {n:'Vecino Ernesto (Lomas)',district:'lomas_oeste',x:-76,z:14,pts:[[-76,14],[-64,14],[-64,4]],sp:1.3,int:75,c:'#0284c7',say:'Voy pasando por Lomas Express antes de que cierre.'},
      {n:'Estudiante Camila (Lomas)',district:'lomas_oeste',x:-102,z:4,pts:[[-102,4],[-94,4],[-94,-6]],sp:1.5,int:70,c:'#f43f5e',say:'El Wi-Fi de Mirador Oeste me salva las tareas.'},
      {n:'Recolector Nando (Valle)',district:'valle_verde',x:-68,z:-80.5,pts:[[-68,-80.5],[-54,-80.5]],sp:1.3,int:80,c:'#ca8a04',say:'Esta semana sale cosecha fuerte de café hacia Barrio Sur.'},
      {n:'Senderista Elena (Valle)',district:'valle_verde',x:-52,z:-86,pts:[[-52,-86],[-44,-86],[-44,-70]],sp:1.4,int:75,c:'#059669',say:'Qué aire tan limpio se respira cerca de la reserva.'},
      {n:'Operador Félix (Norte)',district:'centro_norte',x:4.5,z:-138,pts:[[4.5,-138],[16,-138]],sp:1.4,int:75,c:'#0ea5e9',say:'Si hay retraso en el Puerto, aquí en Norte se siente de una vez.'},
      {n:'Viajera Yessica (Norte)',district:'centro_norte',x:-16,z:-147.8,pts:[[-16,-147.8],[-6,-147.8]],sp:1.3,int:70,c:'#a855f7',say:'Esperando la guagua rumbo a Distrito Central.'},
      {n:'Turista Gael (Bahía)',district:'bahia_norte',x:58,z:-140,pts:[[58,-140],[72,-140]],sp:1.2,int:80,c:'#f97316',say:'Bahía Esmeralda es más tranquila que Costa Dorada.'},
      {n:'Pescador Samuel (Bahía)',district:'bahia_norte',x:72,z:-160,pts:[[72,-160],[84,-160]],sp:1.3,int:80,c:'#0369a1',say:'Traigo pargo fresco directo para el Chiringuito.'},
      {n:'Vecina Yolanda (Ensanche)',district:'ensanche_sur',x:-4,z:68,pts:[[-4,68],[16,68]],sp:1.2,int:75,c:'#ec4899',say:'El Ensanche está lleno de familias jóvenes trabajando duro.'},
      {n:'Albañil Junior (Ensanche)',district:'ensanche_sur',x:-20,z:88,pts:[[-20,88],[-6,88]],sp:1.4,int:75,c:'#d97706',say:'Con las obras nuevas no falta trabajo por aquí.'},
      {n:'Obrero Kelvin (Industrial)',district:'parque_ind_sur',x:58,z:80,pts:[[58,80],[72,80]],sp:1.4,int:75,c:'#475569',say:'Cambio de turno en CeroTex; vamos al comedor obrero.'},
      {n:'Técnica Mariela (Industrial)',district:'parque_ind_sur',x:54,z:96,pts:[[54,96],[68,96]],sp:1.3,int:75,c:'#0d9488',say:'Revisando repuestos para los camiones de carga.'}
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

  // --- 5. Ambientación natural y urbana en los 6 distritos + núcleo (palmas, farolas, sombrillas, mobiliario) ---
  buildRegionalProps(){
    const palms=[
      [-118,-96],[-108,-98],[-102,-82],[-112,-64],[-124,-74],[-100,-58],[-96,-92],[-96,-64],[-60,-98],[-60,-52],
      [-96,-24],[-80,-24],[-60,-24],[-114,24],[-80,24],[-60,24],[-118,-22],[-118,22],
      [90,-124],[90,-138],[90,-156],[90,-172],[90,-184],[82,-124],[82,-176],[94,-132],[94,-166],
      [-26,50],[26,50],[-26,112],[26,112],[-18,62],[18,62]
    ];
    if(typeof PALM!=='undefined'){
      palms.forEach(q=>{
        if(!PALM.some(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<2))PALM.push(q);
      });
    }
    if(typeof PR!=='undefined'){
      // Sombrillas playa virgen Bahía Esmeralda
      for(let z=-186;z<=-120;z+=10){
        if(Math.abs(z+152)>5)PR.push({x:94.5,z,t:7,r:RN()});
      }
      // Bancas de parque (t:8), farolas (t:12), tambores industriales (t:13) y tinacos (t:10)
      [[-82,23],[-76,23],[-70,23],[-18,63],[-14,63],[-60,-62],[-56,-62],[84,-138],[84,-162]].forEach(([x,z])=>PR.push({x,z,t:8,r:RN()}));
      [[-76,-6],[-68,-6],[-108,-6],[-16,-138],[16,-138],[58,-138],[-16,74],[16,74],[58,74],[-76,22],[-16,96],[16,96]].forEach(([x,z])=>PR.push({x,z,t:12,r:RN()}));
      [[42,74],[78,74],[42,96],[78,96],[42,54],[78,54],[54,18],[64,18],[82,-18],[82,18]].forEach(([x,z])=>PR.push({x,z,t:13,r:RN()}));
      [[-120,14],[-54,14],[-22,96],[22,96]].forEach(([x,z])=>PR.push({x,z,t:10,r:RN()}));
    }
    if(typeof PO!=='undefined'){
      for(let x=-124;x<=88;x+=24){
        PO.push([x,-156.5,.2],[x,79.5,.2]);
      }
      for(let z=-172;z<=108;z+=24){
        PO.push([-92.5,z,.2]);
      }
    }
    if(typeof SEC_LABELS!=='undefined'){
      const names={lomas_oeste:'Lomas del Oeste',valle_verde:'Valle Verde',centro_norte:'Parque Logístico Norte',bahia_norte:'Bahía Esmeralda',ensanche_sur:'Ensanche Sur',parque_ind_sur:'Complejo Industrial Sur'};
      Object.entries(names).forEach(([did,nm])=>{
        for(let i=1;i<=4;i++)SEC_LABELS[`${did}_${i}`]=`${nm} · B${i}`;
      });
    }
  },

  // --- 5b. Interiores Multi-Habitación en Expansión (FLOORS.lomas_home & FLOORS.ensanche_apto) ---
  buildFloors(){
    if(typeof FLOORS==='undefined')return;
    if(!FLOORS.lomas_home){
      FLOORS.lomas_home={
        id:'lomas_home',n:'🏡 Residencial Colina Verde · 2.º Piso (Lomas del Oeste)',w:16,d:10,h:3.5,wc:'#fef3c7',sp:[0,2.2],win:'#93c5fd',
        zones:[{x:-8,z:-5,w:5.8,d:6.6,c:'#c28b5b',lb:'Dormitorio'},{x:-2.2,z:-5,w:4.4,d:6.6,c:'#bae6fd',lb:'Baño Privado'},{x:2.2,z:-5,w:5.8,d:6.6,c:'#fde68a',lb:'Cocina y Oficina'},{x:-8,z:1.6,w:16,d:3.4,c:'#d6a77a',lb:'Balcón Lomas'}],
        walls:[
          [-2.35,-5,-2.05,1.7,2.8,'#e5cfa8'],[2.05,-5,2.35,1.7,2.8,'#e5cfa8'],
          [-8,1.45,-5.8,1.7,2.8,'#e5cfa8'],[-4.4,1.45,-2.05,1.7,2.8,'#e5cfa8'],
          [-2.05,1.45,-0.7,1.7,2.8,'#e5cfa8'],[0.7,1.45,2.35,1.7,2.8,'#e5cfa8']
        ],
        st:[
          {k:'bed',n:'Dormitorio Colina Verde',i:'Descansa con brisa de las colinas.',x:-5.5,z:-2.7,w:2.3,d:1.5,h:.68,c:'#2563eb',sol:1,o:()=>[['🛌 Dormir en Colina Verde',()=>EXP_LIFE.restSuburban('lomas','Residencial Colina Verde',95,25)]]},
          {k:'shower',n:'Baño Privado Lomas',i:'Ducha con agua fresca.',x:0,z:-3.4,w:1.8,d:1.3,h:2.2,c:'#0ea5e9',sol:1,o:()=>[['🚿 Ducharte (+90 higiene)',()=>{S.y=Math.min(100,S.y+90);adv(15);return 'Te refrescas en tu baño de Colina Verde (+90 higiene).'}]]},
          {k:'wardrobe',n:'Armario Colina Verde',i:'Guarda y cambia tu ropa.',x:-3.3,z:-3.8,w:1.1,d:.8,h:1.85,c:'#78350f',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
          {k:'stove',n:'Estufa Colina Verde',i:'Prepara comidas caseras en Lomas del Oeste.',x:3.3,z:-3.7,w:1.05,d:.8,h:.92,c:'#94a3b8',sol:1,o:()=>[['🍳 Estufa / Cocina Física',()=>{craftDlg('cook','cocina');return ''}]]},
          {k:'fridge',n:'Nevera y Congelador Lomas',i:'Conserva alimentos refrigerados y congelados.',x:4.6,z:-3.7,w:.95,d:.8,h:1.65,c:'#dbeafe',sol:1,o:()=>[['🧊 Nevera y Congelador',()=>{fridgeDlg('lomas_home');return ''}]]},
          {k:'shelf',n:'Despensa Colina Verde',i:'Almacenamiento seco de víveres (sin electricidad).',x:3.3,z:-1.8,w:.95,d:.75,h:1.45,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa / Alacena',()=>{pantryDlg('lomas_home');return ''}]]},
          {k:'desk',n:'Oficina PC Colina Verde',i:'Trabajo remoto y cursos online desde Lomas del Oeste.',x:6.2,z:-1.6,w:2.0,d:.9,h:.95,c:'#1e3a8a',sol:1,o:()=>[['💻 Trabajo remoto freelance (pago a banco)',()=>remoteWork('casa_barrio')],['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}],['🔋 Cargar CERO-TEL (gratis)',()=>chargePhone(0,'lomas_home')]]},
          {k:'door',down:1,n:'🚪 Puerta · Bajar a Recepción Colina Verde',i:'Regresa a la planta baja en Lomas del Oeste.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#92400e',sol:0,o:()=>{const po=typeof PHYS!=='undefined'?PHYS.pendingDoorOrder('lomas_home'):null;return [...(po?[[`🛵 Recibir delivery en puerta (${po.bizName})`,()=>PHYS.collectFoodOrder(po.id).msg]]:[]),['Bajar a Lomas del Oeste',()=>{exitFloor();return ''}]]}}
        ],
        npcs:[]
      };
    }
    if(!FLOORS.ensanche_apto){
      FLOORS.ensanche_apto={
        id:'ensanche_apto',n:'🏢 Condominio Brisas del Sur · 2.º Piso (Ensanche Sur)',w:16,d:10,h:3.5,wc:'#eef2ff',sp:[0,2.2],win:'#93c5fd',
        zones:[{x:-8,z:-5,w:5.6,d:6.6,c:'#c7d2fe',lb:'Tu Apto 201'},{x:-2.4,z:-5,w:4.4,d:6.6,c:'#bae6fd',lb:'Baño'},{x:2.0,z:-5,w:6.0,d:6.6,c:'#e2e8f0',lb:'Apto 202 (Vecinos)'},{x:-8,z:1.6,w:16,d:3.4,c:'#cbd5e1',lb:'Pasillo Común'}],
        walls:[
          [-2.55,-5,-2.25,1.7,2.8,'#94a3b8'],[1.85,-5,2.15,1.7,2.8,'#94a3b8'],
          [-8,1.45,-5.9,1.7,2.8,'#94a3b8'],[-4.5,1.45,-2.25,1.7,2.8,'#94a3b8'],
          [-2.25,1.45,-0.9,1.7,2.8,'#94a3b8'],[0.5,1.45,2.15,1.7,2.8,'#94a3b8'],
          [2.15,1.45,4.3,1.7,2.8,'#94a3b8'],[5.7,1.45,8,1.7,2.8,'#94a3b8']
        ],
        st:[
          {k:'bed',n:'Tu Cama Apto 201',i:'Apartamento accesible en Ensanche Sur.',x:-5.6,z:-2.7,w:2.2,d:1.5,h:.68,c:'#4f46e5',sol:1,o:()=>[['🛌 Dormir en Brisas del Sur',()=>EXP_LIFE.restSuburban('ensanche','Condominio Brisas del Sur',90,22)]]},
          {k:'wardrobe',n:'Armario Apto 201',i:'Guarda y cambia tu ropa.',x:-3.4,z:-3.9,w:1.05,d:.8,h:1.85,c:'#4338ca',sol:1,o:()=>[['👕 Armario de Ropa',()=>{closetDlg();return ''}]]},
          {k:'stove',n:'Estufa Apto 201',i:'Cocina física para preparar comidas.',x:-3.4,z:-2.3,w:.95,d:.75,h:.92,c:'#94a3b8',sol:1,o:()=>[['🍳 Estufa / Cocina Física',()=>{craftDlg('cook','cocina');return ''}]]},
          {k:'fridge',n:'Nevera y Congelador Apto 201',i:'Conserva alimentos en frío.',x:-3.4,z:-1.1,w:.9,d:.75,h:1.65,c:'#dbeafe',sol:1,o:()=>[['🧊 Nevera y Congelador',()=>{fridgeDlg('ensanche_apto');return ''}]]},
          {k:'shelf',n:'Despensa Apto 201',i:'Alacena seca de víveres (sin electricidad).',x:-3.4,z:.1,w:.9,d:.7,h:1.4,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa / Alacena',()=>{pantryDlg('ensanche_apto');return ''}]]},
          {k:'desk',n:'Escritorio Remoto Apto 201',i:'Estudia cursos o trabaja remoto desde Ensanche Sur.',x:-6.6,z:-.2,w:1.5,d:.9,h:.9,c:'#1e3a8a',sol:1,o:()=>[['💻 Trabajo remoto freelance',()=>remoteWork('casa_barrio')],['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}],['🔋 Cargar CERO-TEL (gratis)',()=>chargePhone(0,'ensanche_apto')]]},
          {k:'shower',n:'Baño Brisas del Sur',i:'Ducha limpia del edificio.',x:-.2,z:-3.5,w:1.8,d:1.3,h:2.2,c:'#0ea5e9',sol:1,o:()=>[['🚿 Ducharte (+88 higiene)',()=>{S.y=Math.min(100,S.y+88);adv(15);return 'Te duchas en Brisas del Sur (+88 higiene).'}]]},
          {k:'bed',n:'Cama Vecino Apto 202',x:5.6,z:-2.7,w:2.2,d:1.5,h:.65,c:'#0d9488',sol:1},
          {k:'door',down:1,n:'🚪 Puerta · Bajar al 1.er Piso',i:'Regresa a la recepción de Brisas del Sur.',x:0,z:4.65,w:1.4,d:.5,h:2.1,c:'#4338ca',sol:0,o:()=>{const po=typeof PHYS!=='undefined'?PHYS.pendingDoorOrder('ensanche_apto'):null;return [...(po?[[`🛵 Recibir delivery en puerta (${po.bizName})`,()=>PHYS.collectFoodOrder(po.id).msg]]:[]),['Bajar a Ensanche Sur',()=>{exitFloor();return ''}]]}}
        ],
        npcs:[
          {n:'Vecino Andrés (202)',k:372,c:'#0d9488',x:4.4,z:-.4,fx:-1,d:'Andrés toma café antes de salir hacia Complejo Industrial Sur.',o:()=>[['Conversar con Andrés',()=>{addR('Vecino Andrés (202)',3);return 'Andrés sonríe: «Vivir en Ensanche Sur cuesta la mitad que el centro y en guagua llegas rápido a cualquier distrito.»'}]]},
          {n:'Vecina Elena (202)',k:373,c:'#f43f5e',x:5.8,z:.4,fx:-1,d:'Elena organiza el grupo comunitario del condominio.',o:()=>[['Conversar con Elena',()=>{addR('Vecina Elena (202)',3);return 'Elena comenta: «Entre todos logramos que avanzaran las obras de la esquina. ¡Aquí se construye futuro!»'}]]}
        ]
      };
    }
  },

  // --- 5c. Fase 3: 8 Cruces Regionales con Semáforos 3D (TL + ICS) + Hitos 3D (LM) + Parqueos extra Costa Dorada ---
  buildLandmarksAndTrafficLights(){
    // 8 cruces regionales con semáforos 3D reales conectados a tlPhase() y trf()
    const regIcs=[[-88,0,2],[-88,-76,7],[-88,-152,12],[-88,84,17],[0,-152,4],[76,-152,9],[0,84,14],[76,84,19]];
    if(typeof ICS!=='undefined'&&typeof TL!=='undefined'){
      regIcs.forEach(([ix,iz,off])=>{
        if(!ICS.some(q=>q[0]===ix&&q[1]===iz))ICS.push([ix,iz,off]);
        if(!TL.some(t=>t.ix===ix&&t.iz===iz)){
          TL.push({x:ix-4.3,z:iz-4.3,ix,iz,ax:'z',off},{x:ix+4.3,z:iz+4.3,ix,iz,ax:'x',off});
        }
        if(typeof paintCrosswalk==='function')paintCrosswalk(ix,iz);
      });
    }
    // Hitos 3D (LM) en los 6 distritos expandidos (todos fuera de carreteras y edificios)
    const newLms=[
      // Lomas del Oeste: cancha vecinal y parada techada
      {t:'hoop',x:-78,z:25,w:1.8,d:1.2,sol:1},
      {t:'busstop',x:-58,z:-9,w:1.6,d:3.6,sol:1},
      // Valle Verde: kiosco de mercadillo campesino
      {t:'kiosk',x:-57.6,z:-64,w:2.8,d:1.8,sol:1},
      // Parque Logístico Norte: contenedores, grúa, vallas de autopista y parada
      {t:'cont',x:26,z:-184,w:3.2,d:6.2,c1:'#dc2626',c2:'#2563eb',sol:1},
      {t:'crane',x:32,z:-184,w:2.6,d:2.6,sol:1},
      {t:'billboard',x:-26,z:-157.5,w:5.2,d:1.2,sol:1},
      {t:'busstop',x:-5.5,z:-146,w:1.6,d:3.6,sol:1},
      // Bahía Esmeralda: torre de salvavidas, kiosco y embarcaciones
      {t:'lifeguard',x:95,z:-158,w:2.4,d:2.4,sol:1},
      {t:'kiosk',x:82,z:-142,w:2.8,d:1.8,sol:1},
      {t:'yacht',x:112,z:-142,w:4.8,d:11,sol:0},
      {t:'ship',x:114,z:-176,w:6.5,d:15,sol:0},
      // Ensanche Sur: plaza con fuente y aro comunitario
      {t:'fountain',x:-16,z:65,w:4.0,d:4.0,sol:1},
      {t:'hoop',x:16,z:64,w:1.8,d:1.2,sol:1},
      // Complejo Industrial Sur: silos y contenedores pesados
      {t:'silo',x:96,z:70,w:5.2,d:3.4,sol:1},
      {t:'cont',x:96,z:94,w:3.2,d:6.2,c1:'#d97706',c2:'#059669',sol:1}
    ];
    if(typeof LM!=='undefined'){
      newLms.forEach(m=>{
        if(LM.some(q=>Math.hypot(q.x-m.x,q.z-m.z)<2))return;
        LM.push(m);
        if(m.sol){
          const r=[m.x-m.w/2,m.z-m.d/2,m.x+m.w/2,m.z+m.d/2];
          FP.push(r);CO.push(r);
        }
      });
    }
    // Fase 7: 2 bahías de parqueo extra en Costa Dorada
    this.addParkingBay({x:48,z:-54,ax:'x',dir:1,lane:{ax:'x',c:-76},bId:'farmacia_playa',door:[48,-45.5],n:'Farmacia del Malecón'});
    this.addParkingBay({x:84,z:-54,ax:'x',dir:-1,lane:{ax:'x',c:-76},bId:'heladeria',door:[84,-45.5],n:'Heladería del Malecón'});
  },

  // --- 5d. Fase 3: 6 Cajeros ATM Físicos conectados a PHYS y economía real ---
  buildRegionalAtms(){
    if(typeof ST==='undefined'||typeof ATM_DEFAULTS==='undefined')return;
    const ids=['atm_lomas','atm_valle','atm_norte','atm_bahia','atm_ensanche','atm_ind_sur'];
    ids.forEach(id=>{
      const def=ATM_DEFAULTS[id];
      if(!def||ST.some(s=>s.atmId===id))return;
      const st={
        k:'atm',outdoor:1,atmId:id,n:`🏧 ${def.name}`,
        i:'Cajero automático 24h conectado a tu cuenta real (retiro, depósito, saldo y seguridad).',
        x:def.x,z:def.z,w:.95,d:.85,h:1.95,c:def.bank==='coop'?'#047857':'#1e3a8a',sol:1,
        o:()=>typeof PHYS!=='undefined'?PHYS.atmOptions(id):[]
      };
      ST.push(st);
      if(typeof CO!=='undefined')CO.push([st.x-st.w/2,st.z-st.d/2,st.x+st.w/2,st.z+st.d/2]);
    });
  },

  // --- 5e. Fase 5: Economía Agrícola y Comercial Conectada entre Distritos (oferta/demanda diaria) ---
  agroPrice(itemId,distId){
    const base={cafe_grano:18,coco:8,pescado:20,artesania:16}[itemId]||14;
    const mult={
      valle_verde:{cafe_grano:0.65,coco:0.6,pescado:1.25,artesania:0.9},
      lomas_oeste:{cafe_grano:1.3,coco:1.2,pescado:1.15,artesania:1.1},
      ciudad:{cafe_grano:1.95,coco:1.4,pescado:1.45,artesania:1.35},
      bahia_norte:{cafe_grano:2.1,coco:0.75,pescado:0.75,artesania:1.85},
      playa:{cafe_grano:2.0,coco:0.85,pescado:0.85,artesania:1.75}
    }[distId]||{};
    const wave=1+Math.sin((S.d||1)*1.7+itemId.length)*0.12;
    return Math.max(4,Math.round(base*(mult[itemId]||1)*wave));
  },

  agroMenuOpts(distId){
    const ops=[];
    const isProducer=(distId==='valle_verde');
    ['cafe_grano','coco','pescado'].forEach(id=>{
      const it=ITEMS[id];if(!it)return;
      const pr=this.agroPrice(id,distId);
      if(isProducer){
        ops.push([`🌱 Comprar ${it.n} al productor ($${pr})`,()=>{if(S.m<pr)return `Necesitas $${pr}.`;if(typeof addItem==='function'){const err=addItem(id);if(err)return err}else S.inv.push(id);S.m-=pr;H('m',2);return `Compraste ${it.n} en Valle Verde por $${pr}. Véndelo en Ciudad, Lomas o Bahía Esmeralda para ganar margen.`}]);
      }
      if(S.inv.includes(id)){
        const sellPr=Math.round(pr*(S.perm?1.15:1));
        ops.push([`💰 Vender ${it.n} (demanda local +$${sellPr})`,()=>sellLegal(id,sellPr,DINFO[distId]?DINFO[distId].n:distId)]);
      }
    });
    return ops;
  },

  // --- 5f. Fase 4: Eventos Urbanos Autónomos (máx. 2 activos, duración, intervención del jugador) ---
  EVENT_TEMPLATES:[
    {id:'ev_mercado_valle',district:'valle_verde',title:'🌽 Mercado Campesino Móvil en Valle Verde',x:-60,z:-64,dur:180,pay:35,repG:5,desc:'Productores venden café y víveres a mitad de precio en la plaza rural.'},
    {id:'ev_torneo_sur',district:'ensanche_sur',title:'🏀 Torneo Comunitario en Ensanche Sur',x:16,z:64,dur:150,pay:40,repG:8,desc:'Jóvenes y vecinos arman partido 3 vs 3 en la plaza de Ensanche Sur.'},
    {id:'ev_coro_bahia',district:'bahia_norte',title:'🎶 Festival Acústico en Bahía Esmeralda',x:82,z:-142,dur:180,pay:45,repG:6,desc:'Músicos locales y turistas celebran atardecer en la playa virgen.'},
    {id:'ev_inspeccion_norte',district:'centro_norte',title:'🚦 Operativo Vial en Autopista Norte',x:12,z:-158,dur:140,pay:50,repG:4,desc:'Agentes AMET revisan camiones y controlan el flujo de la periférica.'},
    {id:'ev_asamblea_ind',district:'parque_ind_sur',title:'🏭 Asamblea Obrera en Complejo Industrial Sur',x:64,z:74,dur:160,pay:55,repG:7,desc:'Trabajadores debaten mejoras de seguridad industrial frente a CeroTex.'},
    {id:'ev_feria_lomas',district:'lomas_oeste',title:'🛍️ Feria Vecinal en el Parque de Lomas',x:-78,z:25,dur:160,pay:38,repG:6,desc:'Familias de Lomas del Oeste intercambian artesanías y comida casera.'}
  ],

  getActiveEvents(){
    const we=this.ensureState();
    we.autoEvents=we.autoEvents||[];
    return we.autoEvents;
  },

  spawnAutonomousEvent(){
    const we=this.ensureState();
    we.autoEvents=we.autoEvents||[];
    if(we.autoEvents.length>=4)return null;
    const activeDists=new Set(we.autoEvents.map(e=>e.district));
    const freshDistrict=this.EVENT_TEMPLATES.filter(t=>!we.autoEvents.some(e=>e.id===t.id)&&!activeDists.has(t.district));
    const avail=freshDistrict.length?freshDistrict:this.EVENT_TEMPLATES.filter(t=>!we.autoEvents.some(e=>e.id===t.id));
    if(!avail.length)return null;
    const pick=avail[Math.floor(Math.random()*avail.length)];
    const ev=Object.assign({},pick,{startedAt:Math.round(S.t||420),day:S.d||1,rem:pick.dur});
    we.autoEvents.push(ev);
    news(`📍 Evento en ${(DINFO[ev.district]&&DINFO[ev.district].n)||ev.district}: ${ev.title}`);
    return ev;
  },

  participateEvent(evId){
    const we=this.ensureState();
    const idx=(we.autoEvents||[]).findIndex(e=>e.id===evId);
    if(idx<0)return 'Ese evento urbano ya terminó.';
    const ev=we.autoEvents[idx];
    we.autoEvents.splice(idx,1);
    S.m+=ev.pay;H('g',ev.repG);adv(45);
    news(`Participaste en ${ev.title}.`);
    if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:ev.district,sourceId:ev.id,playerInvolved:true,summary:`Evento completado: ${ev.title}`,data:{kind:'civic'},cooldown:15});
    return `🎉 Participaste en ${ev.title} (+$${ev.pay}, +${ev.repG} Barrio).`;
  },

  // --- 5g. Fase 6: 6 Misiones Secundarias Regionales integradas en MISSIONS (MD / CERO-TEL Diario) ---
  buildRegionalMissions(){
    if(typeof MISSIONS==='undefined')return;
    const regMissions={
      reg_lomas_luz:{
        id:'reg_lomas_luz',title:'Tensión Vecinal en Lomas del Oeste',type:'side',district:'lomas_oeste',chapter:1,
        giver:'Don Ramiro, gerente',
        summary:'Los cortes eléctricos y de agua dividen a las familias recién mudadas en Lomas del Oeste. Habla con los vecinos y decide cómo resolver el conflicto.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{vecinos:'Los vecinos de Colina Verde organizaron un fondo común para reparar la red.',ramiro:'Don Ramiro ofrece financiar repuestos si alguien coordina la brigada.'},
        resolutions:{
          brigada:{lb:'🔧 Organizar brigada comunitaria (+$65, +12 Barrio)',effects:{money:65,hon:{g:12,m:5},flags:['lomas_luz_ok'],news:'Brigada comunitaria estabilizó servicios en Lomas del Oeste.'},msg:'Coordinas a los vecinos y dejan estable el suministro de Lomas (+$65, +12 Barrio).'},
          consorcio:{lb:'💼 Tramitar contrato privado con Consorcio (+$85, +8 Consorcio)',effects:{money:85,hon:{k:8,g:-3},flags:['lomas_consorcio'],news:'Lomas del Oeste firmó tarifa especial con Consorcio Cero.'},msg:'Firmas acuerdo privado con el Consorcio: cobras comisión de $85 aunque suben las tarifas.'}
        }
      },
      reg_valle_cosecha:{
        id:'reg_valle_cosecha',title:'Cosecha y Comercio Justo en Valle Verde',type:'side',district:'valle_verde',chapter:1,
        giver:'Don Tobías, agricultor',
        summary:'Intermediarios intentan comprar el café de Valle Verde a precio de miseria. Ayuda a Don Tobías a colocar la cosecha directamente en los comercios.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{finca:'Don Tobías tiene sacos listos de café de altura de primera calidad.',coop:'La Cooperativa Campesina respalda la venta directa sin intermediarios.'},
        resolutions:{
          directo:{lb:'🌱 Cerrar trato directo con Eco-Resort y Ciudad (+$78, +10 Comerciantes)',effects:{money:78,hon:{m:10,g:8},flags:['valle_comercio_justo'],news:'Agricultores de Valle Verde logran venta directa sin intermediarios.'},msg:'Conectas a Valle Verde directo con los comercios de la isla (+$78, +10 Comerciantes).'},
          intermediario:{lb:'💰 Aceptar comisión rápida del intermediario (+$95, -6 Barrio)',effects:{money:95,hon:{c:5,g:-6},flags:['valle_intermediario']},msg:'Cobras $95 rápido del acaparador, pero el campo pierde margen.'}
        }
      },
      reg_norte_carga:{
        id:'reg_norte_carga',title:'Mercancía Desaparecida en Parque Norte',type:'side',district:'centro_norte',chapter:1,
        giver:'Sup. Alejandro',
        summary:'Desaparecieron cajas de repuestos electrónicos en CeroLogística. Investiga las rampas de la Autopista Norte y decide a quién reportar el hallazgo.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{rampa:'Los sellos de dos camiones fueron alterados cerca del parador.',amet:'El Agente AMET Cruz registró un desvío no autorizado.'},
        resolutions:{
          entregar_amet:{lb:'🚔 Entregar pruebas al Puesto Policial Norte (+$82, +10 Policía)',effects:{money:82,hon:{p:10,m:6},flags:['norte_carga_recuperada'],news:'Recuperan mercancía robada en Parque Logístico Norte.'},msg:'Recuperan el lote completo y recibes recompensa oficial de $82 (+10 Policía).'},
          negociar_calle:{lb:'🕶️ Negociar devolución discreta (+$110, +8 Calle)',effects:{money:110,hon:{c:8,p:-4},flags:['norte_trato_calle']},msg:'Acuerdas una entrega silenciosa sin escándalo y te quedas con $110.'}
        }
      },
      reg_bahia_costa:{
        id:'reg_bahia_costa',title:'Defensa de la Playa Virgen · Bahía Esmeralda',type:'side',district:'bahia_norte',chapter:1,
        giver:'Capitán Anselmo',
        summary:'Vertidos de embarcaciones amenazan la pesca artesanal en Bahía Esmeralda. Ayuda a los pescadores o negocia con el turismo local.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{pesca:'Los pescadores encontraron bidones arrastrados por la corriente.',resort:'El Eco-Resort apoya una zona de protección marina.'},
        resolutions:{
          proteger:{lb:'🌊 Impulsar brigada y zona marina protegida (+$75, +12 Barrio)',effects:{money:75,hon:{g:12,m:6},flags:['bahia_protegida'],news:'Bahía Esmeralda declara zona de protección pesquera y costera.'},msg:'Pescadores y Eco-Resort firman protección costera (+$75, +12 Barrio).'},
          multa_turismo:{lb:'💼 Cobrar fondo de compensación turística (+$90, +6 Comerciantes)',effects:{money:90,hon:{m:6,k:4},flags:['bahia_fondo']},msg:'Gestionas un fondo de compensación rápida (+$90).'}
        }
      },
      reg_ensanche_vecinos:{
        id:'reg_ensanche_vecinos',title:'Barrio en Construcción · Ensanche Sur',type:'side',district:'ensanche_sur',chapter:1,
        giver:'Prof. Darío',
        summary:'Las nuevas obras y el rápido crecimiento generan roces entre familias en Ensanche Sur. Media entre constructores y vecinos.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{obra:'Los constructores de LOT_09 necesitan materiales para no detener la obra.',escuela:'La escuela nocturna pide respetar horarios de descanso.'},
        resolutions:{
          acuerdo_vecinal:{lb:'🤝 Pacto de horarios y empleo local (+$70, +12 Barrio)',effects:{money:70,hon:{g:12,m:5},flags:['ensanche_pacto'],news:'Ensanche Sur logra pacto vecinal con empleo local en las obras.'},msg:'Acuerdan horarios respetuosos y contratación de vecinos (+$70, +12 Barrio).'},
          acelerar_obra:{lb:'🏗️ Priorizar entrega rápida con bono (+$92, +6 Comerciantes)',effects:{money:92,hon:{m:6,g:-3},flags:['ensanche_rapido']},msg:'Las obras avanzan a doble turno y cobras bono de $92.'}
        }
      },
      reg_ind_reciclaje:{
        id:'reg_ind_reciclaje',title:'Operación Reciclaje Limpio · Industrial Sur',type:'side',district:'parque_ind_sur',chapter:1,
        giver:'Don Chucho, reciclador',
        summary:'Sobrantes metálicos y residuos industriales se acumulan detrás de CeroTex. Organiza su recuperación en la Planta de Reciclaje.',
        requirements:{minChapter:1,flags:[],notFlags:[]},minClues:1,
        clues:{planta:'Don Chucho puede convertir el desecho en cobre y chatarra útil.',fabrica:'Jefa Mirella prefiere evitar multas ambientales.'},
        resolutions:{
          reciclar:{lb:'♻️ Canalizar todo a Planta de Reciclaje (+$84, +10 Barrio, +Chatarra)',effects:{money:84,hon:{g:10,m:8},flags:['ind_reciclaje_ok'],news:'Complejo Industrial Sur inaugura circuito de reciclaje industrial.'},msg:'Transforman residuos en insumos de crafteo y empleo (+$84, +10 Barrio).'},
          vender_lote:{lb:'💵 Liquidar lote de metales en el Puerto (+$105, +6 Calle)',effects:{money:105,hon:{c:6,m:4},flags:['ind_lote_vendido']},msg:'Vendes el lote recuperado directo en el muelle por $105.'}
        }
      }
    };
    Object.entries(regMissions).forEach(([k,v])=>{if(!MISSIONS[k])MISSIONS[k]=v});
  },

  // --- 6. Tick en tiempo real (avisos de problemas cercanos + eventos autónomos + estado de natación) ---
  tick(dt){
    if(!this._inited)return;
    this._probCd-=dt;
    if(this._probCd<=0){
      this._probCd=75;
      this.refreshProblems(false);
      // Generar evento autónomo ocasional (máx 2 activos)
      const evs=this.getActiveEvents();
      for(let i=evs.length-1;i>=0;i--){evs[i].rem-=75;if(evs[i].rem<=0)evs.splice(i,1)}
      if(evs.length<3)this.spawnAutonomousEvent();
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
    this.buildFloors();
    if(typeof WSD!=='undefined')WSD._addingDistricts=true;
    try{this.buildExpansionDistricts()}
    finally{
      if(typeof WSD!=='undefined'){
        WSD._addingDistricts=false;
        WSD.refreshLegacyAccess?.();
      }
    }
    this.buildRegionalTrafficAndParking();
    this.buildLandmarksAndTrafficLights();
    this.buildRegionalAtms();
    this.buildRegionalNpcsAndLife();
    this.buildRegionalProps();
    this.buildRegionalMissions();
    this.syncAllDistricts();
    this.refreshProblems(false);
    this.spawnAutonomousEvent();
    this.spawnAutonomousEvent();
    this.spawnAutonomousEvent();
    if(typeof rebakeGround==='function')rebakeGround();
  }
};

EXP_LIFE.init();
if(typeof PHYS!=='undefined'&&typeof PHYS.syncRegionalHomeBuildings==='function')PHYS.syncRegionalHomeBuildings();
if(typeof WSD!=='undefined'&&typeof WSD.alignLegacyEntrances==='function')WSD.alignLegacyEntrances();
if(typeof BIZ_ECO!=='undefined')BIZ_ECO.syncPlayerLocations();
if(typeof BIZ_ECO!=='undefined')BIZ_ECO.syncBusinessFixtures();
