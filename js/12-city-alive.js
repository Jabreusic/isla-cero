// ISLA CERO — 12: CIUDAD VIVA — Evolución Urbana, 8 Parcelas Dinámicas, Obras en 8 Fases y Periódico de Isla Cero
const BUILD_PHASES=['','Preparación del terreno','Cimentación','Estructura','Paredes','Techo','Instalaciones','Acabados','Inauguración'];
const LOT_BIZ_POOL={
  barrio:['Colmado','Ferretería','Farmacia','Taller Mecánico'],
  ciudad:['Sucursal Bancaria','Supermercado','Gimnasio','Centro Médico','Oficina'],
  puerto:['Ferretería Industrial','Taller Pesado','Almacén Comercial','Estación de Servicio'],
  playa:['Restaurante Caribeño','Tienda de Ropa','Hotel Boutique','Gimnasio VIP'],
  ensanche_sur:['Apartamentos Populares','Colmado Vecinal','Panadería Sur','Farmacia Comunitaria'],
  lomas_oeste:['Supermercado Vecinal','Clínica Barrial','Cafetería Mirador','Residencias Lomas'],
  valle_verde:['Mercado Agrícola','Cooperativa Café','Posada Rural','Vivero Comunitario'],
  centro_norte:['Centro Logístico','Almacén Express','Parador Norte','Oficina de Carga'],
  bahia_norte:['Hotel Boutique','Restaurante Costero','Club Náutico','Mercado Artesanal'],
  parque_ind_sur:['Taller Pesado','Planta de Reciclaje','Fábrica Textil','Depósito Industrial']
};
const LOT_DEFS=[
  {id:'LOT_01',x:-26,z:-10,w:6.2,d:4.8,dist:'barrio',initSt:'house_poor',owner:'Familia Morales',val:240,use:'Casa deteriorada'},
  {id:'LOT_02',x:26,z:-24,w:6.4,d:4.8,dist:'barrio',initSt:'vacant',owner:'Ayuntamiento',val:210,use:'Solar vacío'},
  {id:'LOT_03',x:-28,z:-102,w:6.8,d:5.2,dist:'ciudad',initSt:'empty_shop',owner:'Inversiones Cero',val:920,use:'Local comercial vacío'},
  {id:'LOT_04',x:31,z:-48,w:6.8,d:5.2,dist:'ciudad',initSt:'vacant',owner:'Constructora Sur',val:560,use:'Solar comercial'},
  {id:'LOT_05',x:48,z:-28,w:6.8,d:5,dist:'puerto',initSt:'vacant',owner:'Consorcio Industrial',val:360,use:'Solar industrial'},
  {id:'LOT_06',x:66,z:26,w:6.2,d:4.8,dist:'puerto',initSt:'house_poor',owner:'Obreros del Muelle',val:480,use:'Vivienda obrera deteriorada'},
  {id:'LOT_07',x:48,z:-64,w:6.8,d:5,dist:'playa',initSt:'vacant',owner:'Grupo Costa Dorada',val:640,use:'Solar turístico'},
  {id:'LOT_08',x:48,z:-89,w:6.6,d:5,dist:'playa',initSt:'empty_shop',owner:'Sol Inversiones',val:600,use:'Local turístico vacío'},
  {id:'LOT_09',x:-12,z:48,w:6.6,d:5.0,dist:'ensanche_sur',initSt:'building',owner:'Cooperativa Constructora Sur',val:320,use:'En obra: Apartamentos Populares'},
  {id:'LOT_10',x:12,z:48,w:6.6,d:5.0,dist:'ensanche_sur',initSt:'vacant',owner:'Fideicomiso Ensanche Sur',val:290,use:'Solar residencial en expansión'},
  {id:'LOT_11',x:-50,z:28,w:6.4,d:4.8,dist:'lomas_oeste',initSt:'vacant',owner:'Asociación Lomas del Oeste',val:340,use:'Solar comercial en Lomas'},
  {id:'LOT_12',x:-50,z:-48,w:6.4,d:4.8,dist:'valle_verde',initSt:'empty_shop',owner:'Cooperativa Valle Verde',val:280,use:'Mercado rural disponible'},
  {id:'LOT_13',x:-28,z:-122,w:6.8,d:5.0,dist:'centro_norte',initSt:'vacant',owner:'Consorcio Logístico Norte',val:520,use:'Solar logístico norte'},
  {id:'LOT_14',x:48,z:-122,w:6.6,d:5.0,dist:'bahia_norte',initSt:'building',owner:'Inversiones Esmeralda',val:580,use:'En obra: Hotel Boutique'},
  {id:'LOT_15',x:76,z:94,w:6.8,d:5.0,dist:'parque_ind_sur',initSt:'empty_shop',owner:'Sindicato Industrial Sur',val:390,use:'Nave industrial disponible'}
];
const LOT_BLDS={};
const URBAN={
  ensure(){if(!S.city)S.city=defaultCity();if(!S.city.lots)S.city.lots={};if(!S.city.distVal)S.city.distVal={};
    for(const dk of ['barrio','ciudad','puerto','playa','lomas_oeste','valle_verde','centro_norte','bahia_norte','ensanche_sur','parque_ind_sur']){
      if(!Number.isFinite(S.city.distVal[dk]))S.city.distVal[dk]=1;
    }
    if(!Array.isArray(S.city.paper))S.city.paper=[];
    LOT_DEFS.forEach(df=>{if(!S.city.lots[df.id]){
      S.city.lots[df.id]={id:df.id,dist:df.dist,st:df.initSt,phase:df.initSt==='building'?2:0,targetUse:df.initSt==='building'?'Apartamentos Populares':'',owner:df.owner,playerOwned:0,rented:0,val:df.val,use:df.use,funds:df.initSt==='vacant'?90:85,mats:4,profit:0,hist:[{d:1,txt:`Estado inicial: ${df.use}`}]}}});
    return S.city},
  publish(headline){const c=this.ensure();const entry=`Día ${S.d} (${dayN()}): ${headline}`;if(!c.paper.includes(entry))c.paper.unshift(entry);c.paper=c.paper.slice(0,20);news(headline)},
  logHist(lot,txt){lot.hist=lot.hist||[];lot.hist.unshift({d:S.d,txt});lot.hist=lot.hist.slice(0,12)},
  estValue(lot){const mult=(this.ensure().distVal[lot.dist]||1);const stK={vacant:.85,demolished:.7,abandoned:.75,house_poor:.85,empty_shop:1,building:1.05,halted:.9,house_ok:1.15,remodeled:1.3,business:1.5,apartments:1.75}[lot.st]||1;return Math.round(lot.val*mult*stK)},
  startBuild(id,targetUse,funds){const lot=this.ensure().lots[id];if(!lot)return false;
    lot.st='building';lot.phase=1;lot.targetUse=targetUse||LOT_BIZ_POOL[lot.dist][0];lot.use=`En obra: ${lot.targetUse}`;
    if(funds!==undefined)lot.funds=funds;lot.mats=Math.max(lot.mats||0,4);
    this.logHist(lot,`Inicia obra: ${lot.targetUse} (Fase 1: ${BUILD_PHASES[1]})`);
    this.publish(`Inician trabajos de construcción (${lot.targetUse}) en ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist}.`);
    this.syncVisual(id);return true},
  advanceBuild(id){const lot=this.ensure().lots[id];if(!lot||(lot.st!=='building'&&lot.st!=='halted'))return false;
    if(lot.funds<25||lot.mats<1){
      if(lot.st!=='halted'){lot.st='halted';this.logHist(lot,'Obra detenida por falta de financiación o materiales');this.publish(`Obra detenida en ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist} (${lot.targetUse}) por falta de fondos.`);this.syncVisual(id)}
      return false}
    lot.st='building';lot.funds-=25;lot.mats-=1;lot.phase=Math.min(8,(lot.phase||1)+1);
    if(lot.phase>=8){
      lot.st=lot.targetUse&&/Apartamentos/i.test(lot.targetUse)?'apartments':'business';
      lot.use=lot.targetUse||'Local Comercial';lot.profit=40;
      const dv=this.ensure().distVal;dv[lot.dist]=+(Math.min(1.6,(dv[lot.dist]||1)+.06)).toFixed(2);
      this.logHist(lot,`Inauguración: ${lot.use}`);
      this.publish(`¡Inauguran nuevo ${lot.use} en ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist}! Sube el valor de la zona.`);
      if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:lot.dist,sourceId:id,summary:`Inauguración de ${lot.use} en ${lot.dist}`,data:{kind:'civic'},cooldown:20});
    }else{this.logHist(lot,`Obra avanza a Fase ${lot.phase}: ${BUILD_PHASES[lot.phase]}`)}
    this.syncVisual(id);return true},
  remodel(id,byPlayer){const lot=this.ensure().lots[id];if(!lot)return false;
    lot.st='remodeled';lot.use='Vivienda remodelada';lot.val=Math.round(lot.val*1.2);
    this.logHist(lot,byPlayer?'Remodelada por el jugador':'Remodelada por su propietario');
    this.publish(`Una vivienda deteriorada fue remodelada en ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist}.`);
    this.syncVisual(id);return true},
  closeBiz(id,reason){const lot=this.ensure().lots[id];if(!lot||lot.st!=='business')return false;
    const old=lot.use;lot.st='empty_shop';lot.use='Local cerrado (en alquiler)';lot.profit=0;
    const dv=this.ensure().distVal;dv[lot.dist]=+(Math.max(.7,(dv[lot.dist]||1)-.04)).toFixed(2);
    this.logHist(lot,`Cierra ${old} (${reason||'pérdidas'})`);
    this.publish(`Cierra ${old} en ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist} tras acumular pérdidas.`);
    if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('logistics_disrupted',{district:lot.dist,sourceId:id,summary:`Cierre comercial de ${old} en ${lot.dist}`,data:{reason:reason||'perdidas'},cooldown:25});
    this.syncVisual(id);return true},
  changeOwner(id,newOwner,isPlayer){const lot=this.ensure().lots[id];if(!lot)return false;
    lot.owner=newOwner;lot.playerOwned=isPlayer?1:0;
    this.logHist(lot,`Cambia de propietario → ${newOwner}`);
    this.syncVisual(id);return true},
  syncVisual(id){const b=LOT_BLDS[id],lot=this.ensure().lots[id];if(!b||!lot)return;
    const st=lot.st;
    b.n=`${lot.id} · ${lot.use}`;
    if(st==='vacant'||st==='demolished'){b.h=.45;b.col='#8b7355';b.f2=0;b.sg=st==='vacant'?'SOLAR EN VENTA':'DEMOLIDO'}
    else if(st==='building'||st==='halted'){b.h=1.1+(lot.phase||1)*.48;b.col=st==='halted'?'#64748b':'#94a3b8';b.f2=lot.phase>=5?1:0;b.sg=st==='halted'?'OBRA DETENIDA':`OBRA F.${lot.phase}/8`}
    else if(st==='house_poor'||st==='abandoned'){b.h=2.8;b.col='#78716c';b.f2=0;b.sg=st==='abandoned'?'ABANDONADA':'DETERIORADA'}
    else if(st==='remodeled'||st==='house_ok'){b.h=3.6;b.col='#f4a261';b.f2=1;b.sg=lot.playerOwned?'TU PROPIEDAD':'REMODELADA'}
    else if(st==='empty_shop'){b.h=3.6;b.col='#cbd5e1';b.f2=0;b.sg='LOCAL VACÍO'}
    else if(st==='apartments'){b.h=7.4;b.col='#38bdf8';b.f2=1;b.sg='APARTAMENTOS'}
    else{b.h=4.4;b.col=lot.dist==='playa'?'#f59e0b':lot.dist==='ciudad'?'#0284c7':'#2a9d8f';b.f2=0;b.sg=lot.use.slice(0,18).toUpperCase()}
  },
  initWorld(){this.ensure();
    LOT_DEFS.forEach(df=>{
      const b=bld(df.x,df.z,df.w,df.d,3,'#94a3b8',df.use,'Parcela evolutiva de Isla Cero.',()=>this.lotMenuOpts(df.id),null,df.dist);
      b._lot=df.id;LOT_BLDS[df.id]=b;this.syncVisual(df.id);
    })},
  lotMenuOpts(id){const lot=this.ensure().lots[id],val=this.estValue(lot),ops=[];
    ops.push([`📋 Ver ficha histórica (${lot.hist.length} registros)`,()=>`${lot.id} (${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist})\nPropietario: ${lot.owner} · Estado: ${lot.st}\nUso: ${lot.use} · Valor estimado: $${val}${lot.st==='building'||lot.st==='halted'?`\nObra: Fase ${lot.phase}/8 (${BUILD_PHASES[lot.phase]||''}) · Fondos: $${lot.funds} · Materiales: ${lot.mats}`:''}\n\nHISTORIAL:\n${lot.hist.slice(0,6).map(h=>`• Día ${h.d}: ${h.txt}`).join('\n')}`]);
    if(lot.st==='building'){
      ops.push(['👷 Trabajar como obrero en esta obra (+$48 · avanza fase)',()=>{if(S.e<22)return 'Estás demasiado cansado.';S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-14);S.m+=48;lot.mats=(lot.mats||0)+1;lot.funds=(lot.funds||0)+25;this.advanceBuild(id);if(typeof HUELLA!=='undefined'){HUELLA.practice('const','obra_'+id,{diff:2,tool:1});HUELLA.trainApt('str',1)}adv(180,'work');return `Trabajaste en la obra de ${lot.id} (+$48). Ahora en Fase ${lot.phase}/8 (${BUILD_PHASES[lot.phase]||'Terminada'}).`}]);
      if(lot.phase===6&&(S.edu.courses.elec||(S.huella&&S.huella.trades.elec>=20)))ops.push(['⚡ Instalar sistema eléctrico de la obra (+$72)',()=>{S.m+=72;lot.funds+=25;lot.mats+=1;this.advanceBuild(id);if(typeof HUELLA!=='undefined')HUELLA.practice('elec','inst_obra_'+id,{diff:3,tool:1});return 'Completaste el cableado eléctrico de la obra (+$72).'}]);
    }
    if(lot.st==='halted')ops.push(['💰 Financiar obra detenida ($60 · reactiva + $90 al inaugurar)',()=>{if(S.m<60)return 'Necesitas $60.';S.m-=60;lot.funds+=75;lot.mats+=3;this.advanceBuild(id);H('m',5);return 'Inyectaste capital y materiales: ¡la obra se reactiva!'}]);
    if(!lot.playerOwned&&(lot.st==='vacant'||lot.st==='house_poor'||lot.st==='abandoned'||lot.st==='empty_shop')){
      ops.push([`🏡 Comprar esta propiedad ($${val})`,()=>{if(S.m<val)return `Necesitas $${val}.`;S.m-=val;this.changeOwner(id,'Tú (Jugador)',true);H('m',6);return `¡Compraste ${lot.id} por $${val}! Ahora puedes remodelarla, construir o venderla con plusvalía.`}]);
    }
    if(lot.playerOwned){
      if(lot.st==='house_poor'||lot.st==='abandoned')ops.push(['🔨 Remodelar vivienda ($120 · sube valor)',()=>{if(S.m<120)return 'Necesitas $120.';S.m-=120;this.remodel(id,true);return 'Remodelaste tu propiedad. Su valor y alquiler aumentaron.'}]);
      if(lot.st==='vacant'||lot.st==='empty_shop')ops.push(['🏗️ Iniciar construcción comercial ($150)',()=>{if(S.m<150)return 'Necesitas $150.';S.m-=150;this.startBuild(id,LOT_BIZ_POOL[lot.dist][0],120);return '¡Iniciaste construcción en tu propiedad!'}]);
      if(lot.st==='remodeled'||lot.st==='business'||lot.st==='apartments')ops.push([lot.rented?'🏠 Dejar de alquilar propiedad':'💵 Poner en alquiler (+ingreso pasivo diario)',()=>{lot.rented=lot.rented?0:1;return lot.rented?'Propiedad alquilada: recibirás renta diaria automática.':'Cancelaste el alquiler.'}]);
      ops.push([`💰 Vender propiedad ahora (+$${val})`,()=>{S.m+=val;lot.rented=0;this.changeOwner(id,'Inversionista Local',false);return `Vendiste ${lot.id} por $${val}.`}]);
    }
    return ops},
  dailyTick(){const c=this.ensure(),heat=(S.eco&&S.eco.heat)||{};
    Object.values(c.lots).forEach(lot=>{
      const secOk=sectorPower(sectorAt(LOT_DEFS.find(x=>x.id===lot.id).x,LOT_DEFS.find(x=>x.id===lot.id).z));
      // 1. Ingresos pasivos por propiedades del jugador alquiladas
      if(lot.playerOwned&&lot.rented){const r=Math.round(this.estValue(lot)*.06);S.m+=r;msg('Bienes Raíces',`🏠 Alquiler cobrado de ${lot.id}: +$${r}.`)}
      // 2. Evolución autónoma condicionada por economía, luz y seguridad (sin aleatoriedad vacía)
      if(lot.st==='building'){
        if(secOk)this.advanceBuild(lot.id);
      }else if(lot.st==='vacant'&&!lot.playerOwned&&S.d%5===0&&((heat[lot.dist]||0)<25)){
        const pool=LOT_BIZ_POOL[lot.dist],pick=pool[(S.d+lot.id.charCodeAt(5))%pool.length];
        this.startBuild(lot.id,pick,110);
      }else if(lot.st==='house_poor'&&!lot.playerOwned&&S.d%6===0){
        if((c.distVal[lot.dist]||1)>=1.05){this.remodel(lot.id,false)}
        else if((heat[lot.dist]||0)>=25){lot.st='abandoned';lot.use='Casa abandonada';this.logHist(lot,'Abandonada por deterioro e inseguridad');this.syncVisual(lot.id)}
      }else if(lot.st==='empty_shop'&&!lot.playerOwned&&S.d%7===0&&(heat[lot.dist]||0)<20){
        const pick=LOT_BIZ_POOL[lot.dist][0];lot.st='business';lot.use=pick;lot.profit=35;
        c.distVal[lot.dist]=+(Math.min(1.6,(c.distVal[lot.dist]||1)+.02)).toFixed(2);
        this.logHist(lot,`Abre nuevo negocio: ${pick}`);this.publish(`${pick} abre sus puertas en un local vacío de ${(DINFO[lot.dist]&&DINFO[lot.dist].n)||lot.dist}.`);this.syncVisual(lot.id);
      }else if(lot.st==='business'&&!lot.playerOwned){
        lot.visitors=Math.max(0,Math.round(12*(1-(heat[lot.dist]||0)/100)*(secOk?1:.2)));
        const prevProfit=Number.isFinite(lot.profit)?lot.profit:20;
        if(!secOk||(heat[lot.dist]||0)>=35)lot.profit=prevProfit-20;else lot.profit=prevProfit+5;
        if(lot.profit<=-20)this.closeBiz(lot.id,'pérdidas por cortes/inseguridad');
      }
    })}
};
URBAN.initWorld();
