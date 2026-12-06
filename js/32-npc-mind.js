// ISLA CERO — 32: SISTEMA DE INTELIGENCIA, CONOCIMIENTO Y COMPORTAMIENTO DE NPCs (NPC_MIND · v3.5)
// Conocimiento semántico de objetos, necesidades + planificación, adquisición real sobre inventarios finitos,
// personalidad + conocimiento parcial, memoria compacta, conversaciones contextuales y aprendizaje social.

var NPC_MIND={
  _inited:false,
  _accDt:0,
  _cursor:0,

  // 1. Conocimiento semántico estructurado de objetos funcionales (conectado a OBJ3D e INFRA)
  OBJECT_SEMANTICS:{
    nevera:{fn:'Conservar alimentos y bebidas en frío',satisfies:['hambre','sed'],requires:['electricidad'],whereToBuy:['galeria','ferreteria','super_lomas'],alternatives:['colmado','comedor']},
    congelador:{fn:'Conservar alimentos congelados a largo plazo',satisfies:['hambre'],requires:['electricidad'],whereToBuy:['galeria','ferreteria'],alternatives:['nevera','colmado']},
    estufa:{fn:'Cocinar alimentos y preparar comidas calientes',satisfies:['hambre'],requires:['combustible'],whereToBuy:['galeria','ferreteria'],alternatives:['comedor','colmado']},
    inodoro:{fn:'Higiene sanitaria diaria',satisfies:['higiene'],requires:['agua'],whereToBuy:['ferreteria'],alternatives:['ducha_publica']},
    ducha:{fn:'Aseo personal con agua fría o caliente',satisfies:['higiene','salud'],requires:['agua'],whereToBuy:['ferreteria'],alternatives:['ducha_publica','lavamanos']},
    lavamanos:{fn:'Lavado rápido de manos y rostro',satisfies:['higiene'],requires:['agua'],whereToBuy:['ferreteria'],alternatives:['agua_embotellada']},
    lavadora:{fn:'Lavar ropa usando agua, electricidad y detergente',satisfies:['higiene'],requires:['electricidad','agua','detergente'],whereToBuy:['galeria'],alternatives:['lavamanos']},
    aire_ac:{fn:'Enfriar el ambiente interior',satisfies:['temperatura','sueno'],requires:['electricidad'],whereToBuy:['galeria'],alternatives:['abanico','parque']},
    abanico:{fn:'Ventilar y refrescar la habitación con bajo consumo',satisfies:['temperatura'],requires:['electricidad'],whereToBuy:['galeria','ferreteria'],alternatives:['parque']},
    tv:{fn:'Entretenimiento e información local',satisfies:['entretenimiento'],requires:['electricidad'],whereToBuy:['galeria'],alternatives:['radio','social']},
    cama:{fn:'Dormir y recuperar energía y salud',satisfies:['sueno','salud'],requires:[],whereToBuy:['galeria'],alternatives:['sofa','hotel']},
    sofa:{fn:'Descansar brevemente y recibir visitas',satisfies:['sueno','entretenimiento'],requires:[],whereToBuy:['galeria'],alternatives:['banca_urbana']},
    computadora:{fn:'Trabajar remoto, estudiar y comunicarse',satisfies:['trabajo','comunicacion','entretenimiento'],requires:['electricidad','internet'],whereToBuy:['cerotech','pawn'],alternatives:['cafe','centro_ensanche']},
    router:{fn:'Proveer conexión a internet CERORED en el local/hogar',satisfies:['comunicacion'],requires:['electricidad','internet'],whereToBuy:['cerotech'],alternatives:['cafe','terminal_norte']},
    pos:{fn:'Cobrar con tarjeta o transferencia vía CERORED',satisfies:['trabajo','economia'],requires:['electricidad','internet'],whereToBuy:['cerotech'],alternatives:['efectivo']},
    generador:{fn:'Proveer energía de respaldo durante apagones',satisfies:['electricidad','temperatura'],requires:['combustible'],whereToBuy:['ferreteria','taller_sur'],alternatives:['bateria_inv','panel_solar']}
  },

  // Directorio de lugares/servicios por categoría para planificación y recomendaciones
  PLACE_DIRECTORY:{
    comida:[
      {id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:8,shopId:'rosa',cat:'alimentos'},
      {id:'nuevo',n:'Colmado El Nuevo',district:'barrio',cost:8,shopId:'nuevo',cat:'alimentos'},
      {id:'comedor',n:'Comedor Ejecutivo',district:'ciudad',cost:16,shopId:'comedor',cat:'alimentos'},
      {id:'cantina',n:'Cantina del Muelle',district:'puerto',cost:9,shopId:'cantina',cat:'alimentos'},
      {id:'oasis',n:'Bar Playa Oasis',district:'playa',cost:18,shopId:'oasis',cat:'alimentos'},
      {id:'super_lomas',n:'Supermercado Lomas Express',district:'lomas_oeste',cost:10,shopId:'super_lomas',cat:'alimentos'},
      {id:'finca_valle',n:'Finca Don Tobías',district:'valle_verde',cost:7,shopId:'finca_valle',cat:'alimentos'},
      {id:'chiringuito_bahia',n:'Chiringuito El Pescador',district:'bahia_norte',cost:14,shopId:'chiringuito_bahia',cat:'alimentos'},
      {id:'colmado_ensanche',n:'Colmado El Ensanche',district:'ensanche_sur',cost:9,shopId:'colmado_ensanche',cat:'alimentos'},
      {id:'comedor_sur',n:'Comedor Industrial El Obrero',district:'parque_ind_sur',cost:8,shopId:'comedor_sur',cat:'alimentos'}
    ],
    internet:[
      {id:'cafe',n:'Café Cristal',district:'ciudad',cost:6},
      {id:'terminal_norte',n:'Terminal Regional Norte',district:'centro_norte',cost:2},
      {id:'centro_ensanche',n:'Centro Comunitario Ensanche Sur',district:'ensanche_sur',cost:0},
      {id:'cerotech',n:'Centro Tecnológico CeroTech',district:'barrio',cost:5}
    ],
    tecnico:[
      {id:'taller',n:'Taller de Chino',district:'barrio',cost:35,tech:'Chino, mecánico'},
      {id:'ferreteria',n:'Ferretería del Muelle',district:'puerto',cost:32,tech:'Don Ernesto'},
      {id:'cerotech',n:'Centro Tecnológico CeroTech',district:'barrio',cost:38,tech:'Ing. Mateo'},
      {id:'taller_sur',n:'Taller Pesado del Sur',district:'parque_ind_sur',cost:34,tech:'Maestro Tito'}
    ],
    salud:[
      {id:'botica',n:'Botica Doña Milagros',district:'barrio',cost:10},
      {id:'clinica',n:'Clínica Consorcio Cero',district:'ciudad',cost:45},
      {id:'clinica_lomas',n:'Clínica Comunitaria Lomas',district:'lomas_oeste',cost:18},
      {id:'farmacia_playa',n:'Farmacia del Malecón',district:'playa',cost:16}
    ],
    higiene:[
      {id:'ducha',n:'Ducha pública',district:'barrio',cost:3},
      {id:'rosa',n:'Agua embotellada (Colmado de Rosa)',district:'barrio',cost:3}
    ]
  },

  ensure(){
    if(!S.npcMind||typeof S.npcMind!=='object')S.npcMind=typeof defaultNpcMind==='function'?defaultNpcMind():{inited:0,agents:{},gossipLog:[],lastTickD:1};
    const nm=S.npcMind;
    if(!nm.agents)nm.agents={};
    if(!Array.isArray(nm.gossipLog))nm.gossipLog=[];
    return nm;
  },

  objectsForNeed(need){
    return Object.entries(this.OBJECT_SEMANTICS)
      .filter(([,sem])=>sem.satisfies.includes(need))
      .map(([id,sem])=>Object.assign({id},sem));
  },

  // Perfil cognitivo, conocimiento parcial por ocupación/distrito y memoria compacta
  getMind(npcName,npcObj){
    const nm=this.ensure();
    if(nm.agents[npcName])return nm.agents[npcName];
    const hash=Array.from(String(npcName||'NPC')).reduce((a,c)=>a*31+c.charCodeAt(0),7)>>>0;
    const dist=(npcObj&&(npcObj.district||npcObj.expDistrict))||(npcObj&&typeof distAt==='function'?distAt(npcObj.px||npcObj.x||0,npcObj.pz||npcObj.z||0):'barrio');
    const occ=/mecánico|taller|tito/i.test(npcName)?'mecanico':/colmad|rosa|julio|ramiro|gerente|cajer/i.test(npcName)?'comerciante':/elec|ing\.|valdés|mateo/i.test(npcName)?'tecnico':/dra\.|enf\.|milagros|irene/i.test(npcName)?'salud':/agricult|tobías|campesin/i.test(npcName)?'agricultor':/obrero|estibador|mirella/i.test(npcName)?'industrial':'residente';
    const personalities=['ahorrador','sociable','practico','desconfiado','emprendedor'];
    const pers=personalities[hash%personalities.length];

    // Conocimiento PARCIAL: cada NPC conoce negocios de su distrito + los de su ocupación
    const known=new Set();
    Object.values(this.PLACE_DIRECTORY).forEach(list=>{
      list.filter(p=>p.district===dist).forEach(p=>known.add(p.id));
    });
    if(occ==='mecanico')['taller','ferreteria','taller_sur'].forEach(id=>known.add(id));
    else if(occ==='comerciante')['rosa','super_lomas','finca_valle'].forEach(id=>known.add(id));
    else if(occ==='tecnico')['cerotech','ferreteria','taller'].forEach(id=>known.add(id));
    else if(occ==='salud')['botica','clinica_lomas','farmacia_playa'].forEach(id=>known.add(id));
    if(!known.size)known.add('rosa');

    const mind={
      name:npcName,district:dist,occupation:occ,personality:pers,
      education:['basica','bachiller','tecnico','universitario'][hash%4],
      money:25+(hash%75),income:35+(hash%45),
      homeLoc:dist==='lomas_oeste'?'lomas_home':dist==='ensanche_sur'?'ensanche_apto':'casa_barrio',
      needs:{hambre:72,sed:75,sueno:78,higiene:76,salud:88,temperatura:75,entretenimiento:70,comunicacion:75,social:72},
      knownPlaces:Array.from(known),
      knownFacts:[],
      memory:[],
      lastDecision:'rutina_normal',
      lastDecisionDay:S.d||1
    };
    nm.agents[npcName]=mind;
    return mind;
  },

  remember(mind,type,detail,sentiment,meta){
    if(!mind)return;
    mind.memory=mind.memory||[];
    mind.memory.unshift(Object.assign({d:S.d||1,type,detail,sentiment:sentiment||0},meta||{}));
    mind.memory=mind.memory.slice(0,12);
  },

  learnFact(mind,topic,text,extra){
    if(!mind)return;
    mind.knownFacts=mind.knownFacts||[];
    if(mind.knownFacts.some(f=>f.topic===topic&&f.text===text))return;
    mind.knownFacts.unshift(Object.assign({d:S.d||1,topic,text},extra||{}));
    mind.knownFacts=mind.knownFacts.slice(0,10);
    if(extra&&extra.placeId&&!mind.knownPlaces.includes(extra.placeId)){
      mind.knownPlaces.push(extra.placeId);
    }
  },

  hasBadMemoryOf(mind,placeId){
    return (mind.memory||[]).some(m=>(m.type==='mala_experiencia'||m.type==='agotado')&&m.placeId===placeId&&(S.d||1)-m.d<=3);
  },

  // 2. Motor de Planificación y Adquisición Real
  decideAndAct(npcName,npcObj,opts){
    const mind=this.getMind(npcName,npcObj);
    const o=opts||{};
    const d=mind.district||'barrio';
    const n=mind.needs;

    // Identificar necesidad más urgente (o forzada en escenario específico)
    const urgent=o.forceNeed||Object.entries(n).sort((a,b)=>a[1]-b[1])[0][0];

    // --- A. NECESIDAD DE HAMBRE / SED ---
    if(urgent==='hambre'||urgent==='sed'){
      // 1. Verificar nevera propia si tiene acceso
      if(typeof OBJ3D!=='undefined'&&o.fridgeUid){
        const frg=OBJ3D.ensure().instances[o.fridgeUid];
        if(frg&&frg.broken){
          this.remember(mind,'averia',`Mi nevera (${frg.id}) está averiada.`, -1,{objId:frg.id,kind:'nevera'});
          return this.hireTechnician(mind,frg.id);
        }
        if(frg&&OBJ3D.checkPower(frg)){
          n.hambre=Math.min(100,n.hambre+35);n.sed=Math.min(100,n.sed+30);
          mind.lastDecision='usar_nevera';
          return {ok:true,action:'usar_nevera',msg:`${mind.name} toma alimentos frescos de su nevera.`};
        }
      }
      // 2. Si no tiene dinero suficiente → alternativa realista (trabajar o pedir prestado/fiado)
      if(mind.money<8){
        if(mind.personality==='sociable'||mind.personality==='emprendedor'){
          mind.money+=15;
          this.remember(mind,'deuda','Pedí $15 prestados a un vecino de confianza para comer.',0,{amount:15});
          mind.lastDecision='pedir_prestado';
          return {ok:true,action:'pedir_prestado',money:mind.money,msg:`${mind.name} no tenía efectivo y pidió $15 prestados a un conocido.`};
        }
        mind.money+=24;n.sueno=Math.max(10,n.sueno-15);
        this.remember(mind,'trabajo','Hice un turno rápido para conseguir dinero para comida.',1,{earned:24});
        mind.lastDecision='trabajar_para_comer';
        return {ok:true,action:'trabajar_para_comer',money:mind.money,msg:`${mind.name} sin dinero aceptó un turno rápido (+$24) antes de comprar comida.`};
      }
      // 3. Elegir establecimiento conocido sin mala experiencia reciente
      const knownFood=this.PLACE_DIRECTORY.comida.filter(p=>mind.knownPlaces.includes(p.id)&&!this.hasBadMemoryOf(mind,p.id));
      const pool=knownFood.length?knownFood:this.PLACE_DIRECTORY.comida.filter(p=>p.district===d||mind.knownPlaces.includes(p.id));
      for(const shop of pool){
        if(mind.money<shop.cost)continue;
        if(typeof INFRA!=='undefined'&&shop.shopId){
          const res=INFRA.consumeShopStock(shop.shopId,urgent==='sed'?'bebidas':'alimentos',1);
          if(!res.ok){
            this.remember(mind,'agotado',`${shop.n} tenía agotado ${urgent==='sed'?'bebidas':'alimentos'}.`,-1,{placeId:shop.id,shopId:shop.shopId});
            this.learnFact(mind,'agotado',`En ${shop.n} se agotó la comida.`,{shopId:shop.shopId});
            continue;
          }
        }
        mind.money-=shop.cost;
        n.hambre=Math.min(100,n.hambre+45);n.sed=Math.min(100,n.sed+35);
        this.remember(mind,'compra',`Compré comida en ${shop.n} (-$${shop.cost}).`,1,{placeId:shop.id});
        mind.lastDecision=`comprar_${shop.id}`;
        return {ok:true,action:'comprar_comida',shopId:shop.id,shopName:shop.n,cost:shop.cost,msg:`${mind.name} compró y comió en ${shop.n} (-$${shop.cost}).`};
      }
      mind.lastDecision='buscar_alternativa_comida';
      return {ok:false,action:'sin_abasto',msg:`${mind.name} encontró los comercios conocidos agotados y busca otra alternativa.`};
    }

    // --- B. HIGIENE (REACCIONA A FALTA DE AGUA) ---
    if(urgent==='higiene'){
      const watOk=typeof INFRA!=='undefined'?INFRA.getBuildingWaterState(d,true).hasWater:true;
      if(!watOk){
        this.remember(mind,'sin_agua',`No hay agua en ${DINFO[d]?DINFO[d].n:d}; tuve que comprar agua embotellada.`, -1,{district:d});
        this.learnFact(mind,'sin_agua',`Hay corte de agua en ${DINFO[d]?DINFO[d].n:d}.`,{district:d});
        if(mind.money>=3){mind.money-=3;n.higiene=Math.min(100,n.higiene+25)}
        mind.lastDecision='alternativa_sin_agua';
        return {ok:true,action:'alternativa_sin_agua',waterAvailable:false,msg:`${mind.name} modificó su rutina por falta de agua y compró agua embotellada.`};
      }
      n.higiene=Math.min(100,n.higiene+55);
      mind.lastDecision='ducharse';
      return {ok:true,action:'ducharse',waterAvailable:true,msg:`${mind.name} se aseó normalmente con agua corriente.`};
    }

    // --- C. TEMPERATURA / APAGÓN ---
    if(urgent==='temperatura'||urgent==='entretenimiento'){
      const pwrOk=typeof INFRA!=='undefined'?INFRA.getBuildingPowerState(mind.homeLoc,d).hasPower:true;
      if(!pwrOk){
        this.remember(mind,'apagon',`Sufrí un apagón en ${DINFO[d]?DINFO[d].n:d} y salí a buscar un lugar fresco/respaldo.`,-1,{district:d});
        this.learnFact(mind,'apagon',`Hay apagón en ${DINFO[d]?DINFO[d].n:d}.`,{district:d});
        n.temperatura=Math.min(100,n.temperatura+25);
        mind.lastDecision='alternativa_apagon';
        return {ok:true,action:'alternativa_apagon',powerAvailable:false,msg:`${mind.name} sufrió un apagón y recurrió a una alternativa (parque / respaldo).`};
      }
      n.temperatura=Math.min(100,n.temperatura+40);n.entretenimiento=Math.min(100,n.entretenimiento+30);
      mind.lastDecision='usar_electrodomestico';
      return {ok:true,action:'usar_electrodomestico',powerAvailable:true,msg:`${mind.name} disfrutó de ventilación/TV con electricidad estable.`};
    }

    // --- D. COMUNICACIÓN / INTERNET ---
    if(urgent==='comunicacion'){
      const netOk=typeof INFRA!=='undefined'?INFRA.getDistrictNetState(d).status!=='caido':true;
      if(!netOk){
        const alt=this.PLACE_DIRECTORY.internet.find(p=>typeof INFRA==='undefined'||INFRA.getDistrictNetState(p.district).status!=='caido')||this.PLACE_DIRECTORY.internet[0];
        this.remember(mind,'sin_internet',`Sin CERORED en ${d}; fui a conectarme a ${alt.n}.`,0,{placeId:alt.id});
        this.learnFact(mind,'internet_alt',`Si cae CERORED puedes conectarte en ${alt.n}.`,{placeId:alt.id});
        n.comunicacion=Math.min(100,n.comunicacion+40);
        mind.lastDecision=`buscar_internet_${alt.id}`;
        return {ok:true,action:'buscar_internet',targetPlace:alt.id,targetName:alt.n,msg:`${mind.name} se quedó sin internet y fue a conectarse en ${alt.n}.`};
      }
      n.comunicacion=Math.min(100,n.comunicacion+35);
      mind.lastDecision='usar_internet_local';
      return {ok:true,action:'usar_internet_local',msg:`${mind.name} se conectó a CERORED sin problemas.`};
    }

    n[urgent]=Math.min(100,(n[urgent]||50)+25);
    mind.lastDecision=`atender_${urgent}`;
    return {ok:true,action:mind.lastDecision,msg:`${mind.name} atendió su necesidad de ${urgent}.`};
  },

  // Contratación real de técnico cuando un objeto (ej. nevera) está averiado
  hireTechnician(mind,objUid){
    const techs=this.PLACE_DIRECTORY.tecnico;
    const knownTech=techs.find(t=>mind.knownPlaces.includes(t.id))||techs[0];
    if(mind.money<knownTech.cost){
      this.remember(mind,'sin_fondos',`Necesito $${knownTech.cost} para contratar a ${knownTech.tech}.`,-1,{objId:objUid});
      mind.lastDecision='ahorrar_reparacion';
      return {ok:false,action:'sin_fondos_tecnico',tech:knownTech.tech,msg:`${mind.name} necesita ahorrar $${knownTech.cost} para reparar su equipo.`};
    }
    mind.money-=knownTech.cost;
    if(typeof OBJ3D!=='undefined'&&objUid)OBJ3D.interact(objUid,'repair',knownTech.tech);
    this.remember(mind,'tecnico',`Contraté a ${knownTech.tech} (${knownTech.n}) para reparar mi equipo (-$${knownTech.cost}).`,1,{placeId:knownTech.id,objId:objUid});
    mind.lastDecision='contratar_tecnico';
    return {ok:true,action:'contratar_tecnico',tech:knownTech.tech,place:knownTech.n,cost:knownTech.cost,msg:`${mind.name} contrató a ${knownTech.tech} (${knownTech.n}) y reparó el equipo.`};
  },

  // 3. Recomendación basada SOLO en conocimiento real y buena experiencia
  recommendPlace(npcName,category){
    const mind=this.getMind(npcName);
    const list=this.PLACE_DIRECTORY[category||'comida']||this.PLACE_DIRECTORY.comida;
    const known=list.filter(p=>mind.knownPlaces.includes(p.id)&&!this.hasBadMemoryOf(mind,p.id));
    if(!known.length)return {ok:false,msg:`${mind.name}: «La verdad no conozco un buen sitio de ${category} ahora mismo.»`};
    const pick=known[0];
    return {ok:true,placeId:pick.id,placeName:pick.n,msg:`${mind.name}: «Te recomiendo ${pick.n} (${DINFO[pick.district]?DINFO[pick.district].n:pick.district}), yo suelo ir ahí.»`};
  },

  // 4. Conversación entre dos NPCs con transmisión real de información y aprendizaje
  npcToNpcTalk(npcAName,npcBName){
    const a=this.getMind(npcAName),b=this.getMind(npcBName);
    const nm=this.ensure();
    let shared=a.knownFacts[0];
    if(!shared){
      // Compartir un lugar que A conoce y B aún no conoce
      const newPlace=a.knownPlaces.find(pid=>!b.knownPlaces.includes(pid));
      if(newPlace){
        const info=Object.values(this.PLACE_DIRECTORY).flat().find(p=>p.id===newPlace);
        shared={topic:'recomendacion',placeId:newPlace,text:`Te recomiendo ${info?info.n:newPlace}, atienden bien.`};
      }else{
        shared={topic:'barrio',text:`Las cosas en ${DINFO[a.district]?DINFO[a.district].n:a.district} están movidas hoy.`};
      }
    }
    this.learnFact(b,shared.topic,shared.text,{placeId:shared.placeId,from:a.name});
    this.remember(a,'conversacion',`Hablé con ${b.name} sobre: ${shared.text}`,1,{with:b.name});
    this.remember(b,'conversacion',`${a.name} me contó: ${shared.text}`,1,{with:a.name});
    const entry={d:S.d||1,from:a.name,to:b.name,topic:shared.topic,text:shared.text};
    nm.gossipLog.unshift(entry);
    nm.gossipLog=nm.gossipLog.slice(0,25);
    return {ok:true,entry,learnedPlace:shared.placeId||''};
  },

  // 5. Informe real de comerciante sobre stock agotado/escaso
  merchantStockReport(shopId,merchantName){
    if(typeof INFRA==='undefined')return null;
    const sh=INFRA.ensure().shops[shopId];
    if(!sh)return null;
    const empty=Object.entries(sh.stock).filter(([,v])=>v<2).map(([k])=>k);
    if(empty.length){
      return `${merchantName||'El encargado'}: «Disculpa, hoy se nos agotó ${empty.join(', ')} en ${sh.n}. Estamos esperando el camión de CEROLOGÍSTICA.»`;
    }
    if(sh.fridgeTemp>=12){
      return `${merchantName||'El encargado'}: «Con este apagón las neveras subieron a ${sh.fridgeTemp}°C y estamos perdiendo mercancía.»`;
    }
    return null;
  },

  // 6. Diálogo contextual basado en el estado real del mundo, memoria y relación
  contextualDialogue(npc){
    if(!npc)return '';
    const mind=this.getMind(npc.n,npc);
    const d=mind.district||'barrio';
    // Si es comerciante y su local tiene stock agotado o nevera caliente, lo informa primero
    if(npc.bldId){
      const rep=this.merchantStockReport(npc.bldId,npc.n);
      if(rep)return rep;
    }
    if(typeof INFRA!=='undefined'){
      const inf=INFRA.ensure();
      if(inf.power.substations[d]&&inf.power.substations[d].status!=='ok'){
        return `${npc.n}: «Otra vez sin luz en ${DINFO[d]?DINFO[d].n:d} (${inf.power.substations[d].outageReason||'avería'}). Así no aguanta ni la nevera.»`;
      }
      if(inf.water.reservoirs[d]&&inf.water.reservoirs[d].pressure<25){
        return `${npc.n}: «CEROAGUA nos dejó casi sin presión en ${DINFO[d]?DINFO[d].n:d} (${inf.water.reservoirs[d].pressure}%). Toca buscar botellones.»`;
      }
      if(inf.net.nodes[d]&&inf.net.nodes[d].status==='caido'){
        return `${npc.n}: «Se cayó CERORED aquí en el sector; ni los cajeros ni los pagos digitales pasan bien.»`;
      }
    }
    if(mind.memory.length){
      const last=mind.memory[0];
      return `${npc.n}: «${last.detail}»`;
    }
    const rec=this.recommendPlace(npc.n,'comida');
    return rec.ok?rec.msg:`${npc.n}: «Todo tranquilo hoy por ${DINFO[d]?DINFO[d].n:d}.»`;
  },

  // 7. Tick escalable (simula 2 NPCs cercanos por intervalo de 6s sin impacto de FPS)
  tick(dt){
    if(!this._inited)return;
    this._accDt+=dt;
    if(this._accDt<6.0)return;
    this._accDt=0;
    const pool=(typeof AM!=='undefined'?AM:[]).filter(a=>a&&a.t!=='dog'&&a.t!=='swim');
    if(!pool.length)return;
    for(let i=0;i<2;i++){
      const npc=pool[(this._cursor++)%pool.length];
      const mind=this.getMind(npc.n,npc);
      // Desgaste gradual de necesidades
      mind.needs.hambre=Math.max(5,mind.needs.hambre-4);
      mind.needs.sed=Math.max(5,mind.needs.sed-5);
      mind.needs.higiene=Math.max(10,mind.needs.higiene-2);
      mind.needs.comunicacion=Math.max(15,mind.needs.comunicacion-2);
      if(Object.values(mind.needs).some(v=>v<35)){
        this.decideAndAct(npc.n,npc);
      }
    }
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    this.ensure();
  }
};

NPC_MIND.init();
