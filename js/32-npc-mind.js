// ISLA CERO — 32: SISTEMA DE INTELIGENCIA, CONOCIMIENTO Y COMPORTAMIENTO DE NPCs (NPC_MIND · v4.0)
// Conocimiento semántico de objetos, necesidades + planificación, adquisición real sobre inventarios finitos,
// personalidad + conocimiento parcial, memoria compacta, conversaciones contextuales y aprendizaje social.

var NPC_MIND={
  _inited:false,
  _accDt:0,
  _simulationTime:0,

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

  SHOP_PRODUCTS:{
    alimentos:[
      {id:'arroz_criollo',name:'Arroz y habichuelas del Valle'},
      {id:'leche_valle',name:'Leche fresca del Valle'},
      {id:'filete_esm',name:'Pescado fresco de Bahía Esmeralda'}
    ],
    bebidas:[
      {id:'agua_pura',name:'Agua Pura Cero'},
      {id:'sol_tropical',name:'Jugo Sol Tropical'},
      {id:'cero_cola',name:'Refresco Cero-Cola'}
    ]
  },

  // Directorio de lugares/servicios por categoría para planificación y recomendaciones
  PLACE_DIRECTORY:{
    comida:[
      {id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:8,shopId:'rosa',cat:'alimentos'},
      {id:'nuevo',n:'Colmado El Nuevo',district:'barrio',cost:8,shopId:'nuevo',cat:'alimentos'},
      {id:'colmado_esquina',n:'Colmado La Esquina',district:'barrio',cost:7,shopId:'colmado_esquina',cat:'alimentos'},
      {id:'panaderia',n:'Panadería La Espiga',district:'barrio',cost:6,shopId:'panaderia',cat:'alimentos'},
      {id:'minimarket_centro',n:'Mini Market Central',district:'ciudad',cost:10,shopId:'minimarket_centro',cat:'alimentos'},
      {id:'comedor',n:'Comedor Ejecutivo',district:'ciudad',cost:16,shopId:'comedor',cat:'alimentos'},
      {id:'cafe',n:'Café Cristal',district:'ciudad',cost:14,shopId:'cafe',cat:'alimentos'},
      {id:'cantina',n:'Cantina del Muelle',district:'puerto',cost:9,shopId:'cantina',cat:'alimentos'},
      {id:'colmado_puerto',n:'Colmado del Muelle',district:'puerto',cost:8,shopId:'colmado_puerto',cat:'alimentos'},
      {id:'oasis',n:'Bar Playa Oasis',district:'playa',cost:18,shopId:'oasis',cat:'alimentos'},
      {id:'mercado_playa',n:'Mercado Costa Fresca',district:'playa',cost:9,shopId:'mercado_playa',cat:'alimentos'},
      {id:'heladeria',n:'Heladería del Malecón',district:'playa',cost:7,shopId:'heladeria',cat:'alimentos'},
      {id:'super_lomas',n:'Supermercado Lomas Express',district:'lomas_oeste',cost:10,shopId:'super_lomas',cat:'alimentos'},
      {id:'finca_valle',n:'Finca Don Tobías',district:'valle_verde',cost:7,shopId:'finca_valle',cat:'alimentos'},
      {id:'chiringuito_bahia',n:'Chiringuito El Pescador',district:'bahia_norte',cost:14,shopId:'chiringuito_bahia',cat:'alimentos'},
      {id:'colmado_ensanche',n:'Colmado El Ensanche',district:'ensanche_sur',cost:9,shopId:'colmado_ensanche',cat:'alimentos'},
      {id:'comedor_sur',n:'Comedor Industrial El Obrero',district:'parque_ind_sur',cost:8,shopId:'comedor_sur',cat:'alimentos'},
      {id:'puesto_empanadas',n:'Puesto nocturno Las Empanadas',district:'barrio',cost:4,shopId:'puesto_empanadas',cat:'alimentos',productId:'empanada'},
      {id:'puesto_hotdogs',n:'Puesto nocturno Hot Dogs',district:'barrio',cost:6,shopId:'puesto_hotdogs',cat:'alimentos',productId:'hotdog'},
      {id:'puesto_chimi',n:'Puesto nocturno El Chimi',district:'barrio',cost:7,shopId:'puesto_chimi',cat:'alimentos',productId:'chimi'}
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
    ],
    sanitario:[
      {id:'ducha',n:'Baño público',district:'barrio',cost:0}
    ],
    lavanderia:[
      {id:'ducha',n:'Lavadora de la Ducha pública',district:'barrio',cost:5,laundry:true},
      {id:'clinica',n:'Lavadora de la Clínica Consorcio Cero',district:'ciudad',cost:5,laundry:true},
      {id:'dispensario',n:'Lavadora del Dispensario Obrero',district:'puerto',cost:5,laundry:true},
      {id:'hotel',n:'Lavadora del Hotel Sol Dorado',district:'playa',cost:5,laundry:true},
      {id:'lavanderia_bahia_norte',n:'Lavandería Bahía Esmeralda',district:'bahia_norte',cost:5,laundry:true},
      {id:'lavanderia_parque_ind_sur',n:'Lavandería Parque Industrial Sur',district:'parque_ind_sur',cost:5,laundry:true}
    ],
    ocio:[
      {id:'rosa',n:'Colmado de Rosa',district:'barrio',cost:0},
      {id:'nuevo',n:'Colmado El Nuevo',district:'barrio',cost:0},
      {id:'colmado_esquina',n:'Colmado La Esquina',district:'barrio',cost:0},
      {id:'panaderia',n:'Panadería La Espiga',district:'barrio',cost:0},
      {id:'minimarket_centro',n:'Mini Market Central',district:'ciudad',cost:0},
      {id:'cafe',n:'Café Cristal',district:'ciudad',cost:0,requiresPower:true},
      {id:'cantina',n:'Cantina del Muelle',district:'puerto',cost:0},
      {id:'colmado_puerto',n:'Colmado del Muelle',district:'puerto',cost:0},
      {id:'cine_centro',n:'Cine-Teatro Cero',district:'ciudad',cost:14,requiresPower:true},
      {id:'casino',n:'Casino Sol Dorado',district:'playa',cost:0,requiresPower:true},
      {id:'oasis',n:'Bar Playa Oasis',district:'playa',cost:0},
      {id:'mercado_playa',n:'Mercado Costa Fresca',district:'playa',cost:0},
      {id:'heladeria',n:'Heladería del Malecón',district:'playa',cost:0},
      {id:'club_vip',n:'Club Nocturno Neón Cero',district:'ciudad',cost:0,requiresPower:true},
      {id:'centro_ensanche',n:'Centro Comunitario Ensanche Sur',district:'ensanche_sur',cost:0},
      {id:'plaza_norte',n:'Plaza Norte',district:'centro_norte',cost:0}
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
    if(nm.agents[npcName])return this.normalizeMind(nm.agents[npcName],npcObj);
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
      simVersion:2,
      education:['basica','bachiller','tecnico','universitario'][hash%4],
      money:25+(hash%75),income:35+(hash%45),
      homeLoc:dist==='lomas_oeste'?'lomas_home':dist==='ensanche_sur'?'ensanche_apto':'casa_barrio',
      needs:{hambre:72,sed:75,sueno:78,higiene:76,salud:88,temperatura:75,entretenimiento:70,comunicacion:75,social:72},
      clothes:{dirty:0,daysSame:0,lastDay:S.d||1},
      toiletDueAt:(S.d||1)*1440+(S.t||0)+4320,
      knownPlaces:Array.from(known),
      knownFacts:[],
      memory:[],
      lastDecision:'rutina_normal',
      lastDecisionDay:S.d||1
    };
    nm.agents[npcName]=mind;
    return this.normalizeMind(mind,npcObj);
  },

  normalizeMind(mind,npcObj){
    mind.needs=Object.assign({hambre:72,sed:75,sueno:78,higiene:76,salud:88,temperatura:75,entretenimiento:70,comunicacion:75,social:72},mind.needs||{});
    if(!mind.clothes||typeof mind.clothes!=='object')mind.clothes={dirty:0,daysSame:0,lastDay:S.d||1};
    if(!Array.isArray(mind.knownPlaces))mind.knownPlaces=[];
    if(!Array.isArray(mind.memory))mind.memory=[];
    if(!Array.isArray(mind.knownFacts))mind.knownFacts=[];
    if(!Array.isArray(mind.commitments))mind.commitments=[];
    if(!Array.isArray(mind.inventory))mind.inventory=[];
    if(!mind.dialogueHistory||typeof mind.dialogueHistory!=='object')mind.dialogueHistory={};
    mind.playerAwareness=Object.assign({benefit:0,harm:0,damage:0,neutral:0,events:[]},mind.playerAwareness||{});
    if(!Array.isArray(mind.playerAwareness.events))mind.playerAwareness.events=[];
    if(!Array.isArray(mind.observedActions))mind.observedActions=[];
    if(!mind.identityRecords||typeof mind.identityRecords!=='object')mind.identityRecords={};
    if(!mind.observedIdentities||typeof mind.observedIdentities!=='object')mind.observedIdentities={};
    if(npcObj&&typeof LIFE!=='undefined'&&LIFE.profile){
      const profile=LIFE.profile(npcObj.n||mind.name);
      mind.profileName=profile.job;
      mind.traits=profile.traits;
      mind.tastes=profile.tastes;
    }
    return mind;
  },

  syncLiveNpc(npc,restore){
    if(!npc||!npc.L||npc.t==='dog')return null;
    const mind=this.getMind(npc.n,npc),L=npc.L,n=mind.needs;
    if(!Number.isFinite(mind.toiletDueAt))mind.toiletDueAt=(S.d||1)*1440+(S.t||0)+4320;
    if(!Number.isFinite(L.toiletDueAt))L.toiletDueAt=mind.toiletDueAt;
    if(!Number.isFinite(L.clothesDirty))L.clothesDirty=mind.clothes.dirty||0;
    if(!Number.isFinite(L.clothesDaysSame))L.clothesDaysSame=mind.clothes.daysSame||0;
    if(!Number.isFinite(L.clothesLastDay))L.clothesLastDay=mind.clothes.lastDay||S.d||1;
    if(restore&&(mind.liveInitialized||!mind.simVersion)){
      L.h=n.hambre;L.e=n.sueno;L.hp=n.salud;L.m=Number.isFinite(mind.money)?mind.money:L.m;
      L.thirst=n.sed;L.y=n.higiene;L.social=n.social;L.fun=n.entretenimiento;
      L.communication=n.comunicacion;L.comfort=n.temperatura;
      L.clothesDirty=Number.isFinite(mind.clothes.dirty)?mind.clothes.dirty:0;
      L.clothesDaysSame=Number.isFinite(mind.clothes.daysSame)?mind.clothes.daysSame:0;
      L.clothesLastDay=mind.clothes.lastDay||S.d||1;
      L.ill=mind.illness||'';L.inj=mind.injury||'';
      L.illnessRest=mind.illnessRest||0;L.injuryRest=mind.injuryRest||0;
    }else if(!mind.liveInitialized){
      n.hambre=L.h;n.sueno=L.e;n.salud=L.hp;n.sed=L.thirst;n.higiene=L.y;
      n.social=L.social;n.entretenimiento=L.fun;n.comunicacion=L.communication;n.temperatura=L.comfort;
      mind.money=L.m;mind.illness=L.ill||'';mind.injury=L.inj||'';
      mind.simVersion=2;
    }
    if(!mind.liveInitialized){
      mind.liveInitialized=1;
    }
    L.extro=mind.traits&&mind.traits.extro||L.extro||50;
    L.profileName=mind.profileName||mind.occupation;
    L.personality=mind.personality;
    L.tastes=mind.tastes||{};
    L.lastDecision=mind.lastDecision||'rutina_normal';
    n.hambre=L.h;n.sueno=L.e;n.salud=L.hp;n.sed=L.thirst;n.higiene=L.y;
    n.social=L.social;n.entretenimiento=L.fun;n.comunicacion=L.communication;n.temperatura=L.comfort;
    mind.money=L.m;mind.illness=L.ill||'';mind.injury=L.inj||'';
    mind.illnessRest=L.illnessRest||0;mind.injuryRest=L.injuryRest||0;
    mind.toiletDueAt=L.toiletDueAt;
    mind.clothes.dirty=L.clothesDirty;
    mind.clothes.daysSame=L.clothesDaysSame;
    mind.clothes.lastDay=L.clothesLastDay||mind.clothes.lastDay||S.d||1;
    return mind;
  },

  priorityFor(npc){
    if(!npc||!npc.L)return null;
    const L=npc.L,mind=this.getMind(npc.n,npc),traits=mind.traits||{},extro=traits.extro||50;
    const score=(value,threshold,weight)=>value<threshold?(threshold-value)*weight+8:0;
    const choices=[
      {need:'lesion',value:L.inj?150:0},
      {need:'enfermedad',value:L.ill?140:0},
      {need:'salud',value:score(L.hp,35,3.8)},
      {need:'toilet',value:(S.d||1)*1440+(S.t||0)>=L.toiletDueAt?70:0},
      {need:'sed',value:score(L.thirst,24,3.3)},
      {need:'hambre',value:score(L.h,25,3)},
      {need:'sueno',value:score(L.e,18,3.1)},
      {need:'higiene',value:score(L.y,28,2.1)},
      {need:'ropa',value:score(100-(L.clothesDirty||0),40,1.5)+(L.clothesDaysSame>=3?12:0)},
      {need:'temperatura',value:score(L.comfort,22,1.8)},
      {need:'social',value:score(L.social,23,1.15+extro/250)},
      {need:'entretenimiento',value:score(L.fun,20,1.1)},
      {need:'comunicacion',value:score(L.communication,18,.85)}
    ];
    choices.sort((a,b)=>b.value-a.value);
    return choices[0].value>=10?choices[0].need:null;
  },

  claimDailyIntent(npcName,intent,family,source,day){
    const mind=this.getMind(npcName);
    const currentDay=day||S.d||1;
    if(mind.dailyIntentDay!==currentDay){
      mind.dailyIntentDay=currentDay;
      mind.dailyIntents=[];
    }
    if(!Array.isArray(mind.dailyIntents))mind.dailyIntents=[];
    else mind.dailyIntents=mind.dailyIntents.filter(entry=>entry&&typeof entry==='object').slice(-16);
    const entries=mind.dailyIntents;
    if(entries.some(entry=>entry.family===family&&entry.source!==source))return false;
    if(entries.some(entry=>entry.intent===intent&&entry.source===source))return false;
    entries.push({intent,family,source});
    return true;
  },

  findNeedDestination(npc,category){
    if(typeof B==='undefined'||!Array.isArray(B))return null;
    const mind=this.getMind(npc.n,npc),pos=typeof pp==='function'?pp(npc):[npc.px||npc.x||0,npc.pz||npc.z||0];
    const district=typeof distAt==='function'?distAt(pos[0],pos[1]):mind.district;
    const list=(this.PLACE_DIRECTORY[category]||[]).slice();
    // Incluir dinámicamente negocios activos creados en BIZ_ECO (jugador o NPCs) para evitar monopolios
    if(category==='comida'&&typeof S!=='undefined'&&S&&S.bizEco&&S.bizEco.businesses){
      const existingIds=new Set(list.map(p=>p.id));
      Object.values(S.bizEco.businesses).forEach(bz=>{
        if(!bz||!bz.bId||existingIds.has(bz.bId)||bz.closed)return;
        if(['colmado','minimarket','supermercado','picapollo','comedor','cafeteria','panaderia','heladeria','restaurante'].includes(bz.type)){
          list.push({id:bz.bId,n:bz.name,district:bz.dist||district,cost:Math.max(4,Math.round(8*(bz.priceMult||1))),shopId:bz.bId,cat:'alimentos',bizId:bz.id});
          existingIds.add(bz.bId);
        }
      });
    }
    const known=new Set(mind.knownPlaces||[]);
    let candidates=list.filter(place=>(known.has(place.id)||place.district===district)
      &&(category!=='higiene'||place.id==='ducha'&&!this.hasBadMemoryOf(mind,place.id))
      &&(category!=='sanitario'||place.id==='ducha')
      &&(category!=='lavanderia'||place.laundry));
    if(!candidates.length)candidates=list.filter(place=>(category!=='higiene'||place.id==='ducha'&&!this.hasBadMemoryOf(mind,place.id))
      &&(category!=='sanitario'||place.id==='ducha')
      &&(category!=='lavanderia'||place.laundry));
    const resolved=candidates.map(place=>{
      const building=B.find(b=>b.int&&b.int.id===place.id);
      if(!building)return null;
      if(typeof bldClosed==='function'&&bldClosed(building))return null;
      if(place.requiresPower&&typeof hasPower==='function'&&!hasPower(building.int.id,building.sty))return null;
      if(category==='lavanderia'){
        if(typeof hasPower==='function'&&!hasPower(building.int.id,building.sty))return null;
        if(typeof INFRA!=='undefined'&&INFRA.getBuildingWaterState&&!INFRA.getBuildingWaterState(place.district,false).hasWater)return null;
      }
      if(category==='internet'&&typeof INFRA!=='undefined'&&INFRA.getDistrictNetState(place.district).status==='caido')return null;
      if(category==='comida'&&this.hasBadMemoryOf(mind,place.id))return null;
      if(Number.isFinite(npc.L.m)&&place.cost>npc.L.m&&category!=='higiene'&&!(category==='comida'&&npc.L.d<200))return null;
      const counter=(building.int.st||[]).find(item=>item&&item.seller&&['counter','grille','desk'].includes(item.k));
      const fixture=category==='lavanderia'
        ?(building.int.st||[]).find(item=>item&&item.k==='washer')
        :null;
      if(category==='lavanderia'&&!fixture)return null;
      return {
        x:fixture?fixture.x:counter?counter.x:building.x,
        z:fixture?fixture.z:building.z+building.d/2+1.6,
        placeId:place.id,placeName:place.n,shopId:place.shopId||'',cost:place.cost||0,
        building,fixture,counterName:counter&&counter.n||'',counterId:counter&&counter.k||'',
        address:typeof WSD!=='undefined'&&typeof WSD.assignAddress==='function'
          ?(WSD.getAddress(building.wsdId||'')||WSD.assignAddress(building.wsdId||`bld_${place.id}`).address||null):null
      };
    }).filter(Boolean);
    if(category==='ocio'&&typeof ST!=='undefined'&&Array.isArray(ST)){
      ST.filter(s=>s.k==='bench_park'&&s.outdoor).forEach(s=>{
        const distance=Math.hypot(s.x-pos[0],s.z-pos[1]);
        if(distance<45)resolved.push({x:s.x,z:s.z+s.d/2+1,placeId:'parque',placeName:s.n,cost:0,building:null});
      });
    }
    const activeCrowd=typeof NP!=='undefined'&&typeof AM!=='undefined'?NP.concat(AM).filter(n=>n&&n.vis&&n.L&&n.L.gl):[];
    const crowdAt=placeId=>activeCrowd.filter(n=>n!==npc&&n.L&&n.L.gl&&n.L.gl.tx&&n.L.gl.tx.placeId===placeId).length;
    const bizList=(typeof S!=='undefined'&&S&&S.bizEco&&S.bizEco.businesses)?Object.values(S.bizEco.businesses):[];
    const prefHash=str=>Array.from(String(str||'')).reduce((a,c)=>((a*31)+c.charCodeAt(0))>>>0,7)%17;
    const destinationScore=place=>{
      let score=Math.hypot(place.x-pos[0],place.z-pos[1]);
      // Anti-monopolio: penalizar locales saturados, diversificar por preferencia personal y variedad reciente
      if(category==='comida'||category==='ocio'){
        score+=crowdAt(place.placeId)*10;
        score+=prefHash(`${npc.n||''}:${place.placeId}`)*1.15;
        if(mind.lastPlaceId&&mind.lastPlaceId===place.placeId)score+=14;
        const bz=bizList.find(b=>b&&b.bId===place.placeId);
        if(bz){
          score+=((bz.priceMult||1)-1)*22;
          score-=((bz.rep||65)-65)*0.18;
        }
      }
      if(category==='ocio'&&mind.tastes&&mind.tastes.place===place.placeName)score-=14;
      if(category==='ocio'&&mind.personality==='sociable'&&['parque','plaza_norte','centro_ensanche'].includes(place.placeId))score-=8;
      if(mind.personality==='ahorrador')score+=(place.cost||0)*.8;
      return score;
    };
    resolved.sort((a,b)=>destinationScore(a)-destinationScore(b));
    const best=resolved[0]||null;
    if(best&&(category==='comida'||category==='ocio'))mind.lastPlaceId=best.placeId;
    if(category==='higiene'&&best&&Math.hypot(best.x-pos[0],best.z-pos[1])>45)return null;
    return best;
  },

  homeFixtureDestination(npc,kind){
    if(!npc)return null;
    const settlement=npc.settlement||(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.get(npc.n));
    const home=settlement&&settlement.home;
    const building=home&&typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.buildingById(home.buildingId);
    const floor=home&&typeof FLOORS!=='undefined'&&FLOORS[home.floorId];
    if(!building)return null;
    const items=[]
      .concat(floor&&floor.st||[])
      .concat(building.int&&building.int.st||[]);
    const unitNumber=(home.unit||'').match(/\d+/);
    const fixture=items.find(item=>item&&(
      kind==='toilet'?item.k==='toilet':
      kind==='shower'?['shower','sink'].includes(item.k):false
    )&&(!unitNumber||!item.n||item.n.indexOf(unitNumber[0])>=0))
      ||items.find(item=>item&&(kind==='toilet'?item.k==='toilet':kind==='shower'&&['shower','sink'].includes(item.k)));
    if(!fixture)return null;
    return{
      x:building.x,z:building.z+building.d/2+1.6,
      placeId:home.floorId||home.buildingId,placeName:home.name,
      building,fixture,homeFixture:true
    };
  },

  homeBed(npc){
    if(!npc||typeof FLOORS==='undefined')return null;
    const settlement=npc.settlement||(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.get(npc.n));
    const floorId=npc.homeInteriorId||settlement&&settlement.home&&settlement.home.floorId;
    const floor=floorId&&FLOORS[floorId];
    if(!floor)return null;
    const beds=(floor.st||[]).filter(item=>item&&(item.k==='bed'||item.func==='sleep'));
    if(!beds.length)return null;
    const unit=settlement&&settlement.home&&settlement.home.unit||'';
    const unitNumber=unit.match(/\d+/);
    return unitNumber&&beds.find(item=>item.n&&item.n.includes(unitNumber[0]))||beds[0];
  },

  recordObjectInteraction(npc,object,action,detail){
    if(!npc||!object)return;
    const name=object.n||object.name||object.kind||'objeto';
    const mind=this.getMind(npc.n,npc);
    const interaction={d:S.d||1,object:name,action,detail:detail||''};
    mind.lastObjectInteraction=interaction;
    npc.lastObjectInteraction=interaction;
    this.remember(mind,'interaccion_objeto',`${action} con ${name}${detail?`: ${detail}`:''}.`,1,{object:name,action});
  },

  selectShopProduct(npc,category,need,placeId){
    const place=Object.values(this.PLACE_DIRECTORY).flat().find(item=>item.id===placeId);
    const stockedItem=place&&place.productId&&typeof ITEMS!=='undefined'?ITEMS[place.productId]:null;
    if(stockedItem)return{id:place.productId,name:stockedItem.n,h:stockedItem.h,e:stockedItem.e};
    const options=this.SHOP_PRODUCTS[category]||[];
    if(!options.length)return null;
    const mind=this.getMind(npc.n,npc);
    if(category==='bebidas'&&need==='sed'){
      const water=options.find(item=>item.id==='agua_pura');
      if(water)return water;
    }
    const hash=Array.from(String(npc.n||'NPC')).reduce((value,char)=>(value*31+char.charCodeAt(0))>>>0,7);
    return options[(hash+(S.d||1))%options.length];
  },

  remember(mind,type,detail,sentiment,meta){
    if(!mind)return;
    mind.memory=mind.memory||[];
    mind.memory.unshift(Object.assign({d:S.d||1,type,detail,sentiment:sentiment||0},meta||{}));
    mind.memory=mind.memory.slice(0,12);
  },

  chooseReaction(npcName,npcObj,event,choices){
    const entries=[];
    const seen=new Set();
    if(Array.isArray(choices))choices.forEach((choice,index)=>{
      const text=typeof choice==='string'?choice:choice&&typeof choice.text==='string'?choice.text:'';
      const voice=typeof choice==='string'?'':String(choice.voice||'');
      const key=`${voice}|${text}`;
      if(text.trim()&&!seen.has(key)){seen.add(key);entries.push({text,voice,index})}
    });
    if(!entries.length)return '';
    const mind=this.getMind(npcName,npcObj);
    mind.dialogueHistory=mind.dialogueHistory||{};
    const profile=typeof LIFE!=='undefined'?LIFE.profile(npcName):null;
    const voice=profile&&profile.speech||'';
    const voicedEntries=entries.filter(entry=>!entry.voice||entry.voice===voice);
    const pool=voicedEntries.length?voicedEntries:entries;
    const key=String(event||'general');
    const history=Array.isArray(mind.dialogueHistory[key])?mind.dialogueHistory[key]:[];
    const avoidCount=Math.min(3,pool.length-1);
    const avoid=avoidCount?history.slice(-avoidCount):[];
    const available=pool.filter(entry=>!avoid.includes(entry.index));
    const selected=(available.length?available:pool)[Math.floor(Math.random()*(available.length||pool.length))];
    history.push(selected.index);
    mind.dialogueHistory[key]=history.slice(-4);
    return selected.text;
  },

  // Analiza una acción desde la perspectiva de este NPC.
  // No asume omnisciencia: solo registra eventos si el NPC los presenció o fue su objetivo directo.
  analyzeAction(npcName,npcObj,opts){
    const mind=this.getMind(npcName,npcObj),o=opts||{};
    const actor=String(o.actor||o.actorName||(o.player?'Jugador':'Alguien'));
    const target=String(o.target||o.targetName||npcName||'NPC');
    const direct=typeof o.direct==='boolean'?o.direct:!!(actor===target&&o.actorName!==undefined)||(target===npcName&&!o.witnessOnly);
    const perception=this.evaluatePerception(npcObj,Object.assign({},o,{witnessed:direct||!!o.witnessed,cameraRelevant:!!o.cameraRelevant||!!o.cameraOn}));
    const anonymous=perception.masked&&(actor==='Jugador'||actor===String(S.playerName||''));
    if(anonymous){
      if(!direct&&!o.witnessed)return null;
      const action=o.action||o.kind||'accion';
      const detail='Una persona con el rostro cubierto · '+action.replace(/_/g,' ');
      const event={d:S.d,actor:'Persona enmascarada',target,action,detail,perception,seen:perception.state};
      this.remember(mind,'incidente_anonimo',detail,0,{actor:event.actor,action,target});
      return event;
    }
    if(actor==='Jugador'||actor===String(S.playerName||'')){
      this.observeIdentity(npcName,npcObj,S.playerName||'Jugador',typeof pl!=='undefined'?pl:null,{
        witnessed:direct||!!o.witnessed,
        cameraOn:perception.cameraOn,
        cameraRelevant:!!o.cameraRelevant,
        closeRange:perception.distance<=18
      });
    }
    let effect=o.effect||o.impact||'neutral';
    if(!['benefit','neutral','harm','damage'].includes(effect)){
      effect=o.damage>0?'damage':(o.sentiment||0)>0?'benefit':(o.sentiment||0)<0?'harm':'neutral';
    }
    if(direct===false&&!o.witnessed)return null;

    const detail=String(o.detail||o.context||`${actor} realizó una acción.`).trim();
    const action=String(o.action||o.kind||'accion').trim();
    const event={
      d:S.d||1,
      actor,target,action,
      effect,detail,
      direct:!!direct,
      witnessed:!!o.witnessed,
      perception,
      seen:perception.state,
      cameraOn:perception.cameraOn,
      amount:Number.isFinite(o.amount||o.damage)?Number(o.amount||o.damage):0
    };
    const awareness=mind.playerAwareness||(mind.playerAwareness={benefit:0,harm:0,damage:0,neutral:0,events:[]});
    awareness.events=awareness.events||[];
    const duplicate=awareness.events.some(e=>e.d===event.d&&e.actor===actor&&e.action===action&&e.detail===detail);
    if(!duplicate){
      awareness.events.unshift(event);
      awareness.events=awareness.events.slice(0,20);
      awareness[effect]=(awareness[effect]||0)+1;
      const sentiment=effect==='benefit'?1:effect==='neutral'?0:-1;
      const meta={actor,target,action,effect,direct:event.direct,witnessed:event.witnessed,amount:event.amount};
      this.remember(mind,`accion_${effect}`,detail,sentiment,meta);
    }
    return event;
  },

  recordPlayerAction(npcName,npcObj,opts){
    const o=Object.assign({},opts||{},{
      actor:(opts&&opts.actor)|| (typeof S!=='undefined'? (S.playerName||'Jugador'):'Jugador'),
      direct:opts&&typeof opts.direct==='boolean'?opts.direct:true
    });
    return this.analyzeAction(npcName,npcObj,o);
  },

  getPlayerAwareness(npcName,npcObj){
    const mind=this.getMind(npcName,npcObj);
    const awareness=mind.playerAwareness||{benefit:0,harm:0,damage:0,neutral:0,events:[]};
    const total=(awareness.benefit||0)-(awareness.harm||0)-(awareness.damage||0)*2;
    return {
      mind,events:awareness.events||[],
      balance:total,
      label:total>=3?'te ve como alguien de confianza':total<=-4?'te considera peligroso':total<0?'desconfía de ti':'no tiene una opinión clara'
    };
  },

  getVisualProfile(subjectName,subjectObj){
    if(subjectName==='Jugador'||subjectObj===pl){
      const look=S.look||{};
      const outfit=typeof OUTFITS!=='undefined'?(OUTFITS[S.outfit||0]||OUTFITS[0]):null;
      return {name:S.playerName||subjectName||'Jugador',faceMasked:!!S.mask,skin:look.sk||'#c68642',
        hair:look.hs||'short',hairColor:look.hc||'#1a1410',beard:look.bd||'none',accessory:look.ac||'none',
        outfit:outfit?(outfit.n||outfit.ot||'ropa urbana'):'ropa urbana',pants:outfit&&outfit.pt?outfit.pt:'pantalón',
        shoes:outfit&&outfit.sh?outfit.sh:'calzado',build:S.look&&S.look.build?S.look.build:'complexión normal'};
    }
    let prof=null;
    if(subjectObj&&typeof NPC_COH!=='undefined')prof=NPC_COH.resolveNpcLook(subjectObj.k||0,subjectName,typeof LO!=='undefined'?LO[subjectObj.k]:null);
    if(!prof&&S.npcProfiles&&subjectObj)prof=S.npcProfiles[String(subjectObj.k||subjectName)];
    prof=prof||{gender:'male',build:'medio',age:'adulto',hs:'short',hc:'#1a1410',bd:'none',ac:'none',ot:'hoodie',pt:'#2b3a55',sh:'#1e293b',sk:'#c68642'};
    return {name:subjectName||'NPC',faceMasked:!!subjectObj.mask,gender:prof.gender,skin:prof.sk,hair:prof.hs,
      hairColor:prof.hc,beard:prof.bd,accessory:prof.ac,outfit:prof.ot,pants:prof.pt,shoes:prof.sh,
      build:prof.build||'medio',age:prof.age||'adulto'};
  },

  describeVisualProfile(profile){
    if(!profile)return '';
    const hairMap={short:'cabello corto',bald:'rapado',afro:'afro',cap:'gorra',mohawk:'mohawk',bun:'moño',long:'cabello largo',braids:'trenzas',fade:'cabello fade',med:'cabello medio'};
    const beardMap={none:'sin barba',stubble:'sombra de barba',mustache:'bigote',goatee:'candado',full:'barba completa',full_long:'barba larga',long:'barba larga',mid:'barba media'};
    const face=profile.faceMasked?'rostro cubierto':[
      profile.gender?`persona ${profile.gender==='female'?'femenina':'masculina'}`:'',
      profile.age||'',profile.build||'',hairMap[profile.hair]||profile.hair||'',
      profile.beard&&profile.beard!=='none'?beardMap[profile.beard]||profile.beard:'',
      profile.accessory&&profile.accessory!=='none'?`accesorio ${profile.accessory}`:''
    ].filter(Boolean).join(', ');
    const clothes=[
      profile.outfit&&profile.outfit!=='none'?`ropa ${profile.outfit}`:'',
      profile.pants&&typeof profile.pants==='string'&&profile.pants.indexOf('#')<0?`pantalón ${profile.pants}`:'',
      profile.shoes&&typeof profile.shoes==='string'&&profile.shoes.indexOf('#')<0?`calzado ${profile.shoes}`:''
    ].filter(Boolean).join(', ');
    return `${face}${clothes?' · vestimenta: '+clothes:''}`;
  },

  observeIdentity(viewerName,viewerObj,subjectName,subjectObj,opts){
    const o=opts||{},mind=this.getMind(viewerName,viewerObj);
    const perception=this.evaluatePerception(viewerObj,Object.assign({witnessed:!!o.witnessed!==false},o));
    const profile=this.getVisualProfile(subjectName,subjectObj);
    const state=perception.state;
    const faceSeen=state==='seen'&&!profile.faceMasked;
    const facePartial=state==='partial'||(state==='seen'&&profile.faceMasked);
    const clothingSeen=state==='seen'||state==='partial';
    let knownName=false;
    if(typeof LIFE!=='undefined'&&LIFE.ensure().met)knownName=!!LIFE.ensure().met[subjectName];
    if(typeof S!=='undefined'&&S.met)knownName=knownName||!!S.met[subjectName];
    if(typeof R==='function'&&typeof subjectName==='string')knownName=knownName||R(subjectName)!==0;
    const certainty=clamp(Math.round(perception.confidence*(faceSeen?1:facePartial?.55:.15)+(knownName&&faceSeen?12:0)),0,100);
    const record={d:S.d||1,subjectName,faceSeen,facePartial,clothingSeen,namedIdentity:!!knownName&&faceSeen,
      identityKnown:knownName&&faceSeen?subjectName:'',certainty,perception:perception.state,cameraOn:perception.cameraOn,
      descriptor:this.describeVisualProfile(profile),profile};
    if(viewerObj)viewerObj.lastIdentity=record;
    mind.identityRecords=Object.assign({},mind.identityRecords||{}, {[subjectName]:record});
    mind.observedIdentities=Object.assign({},mind.observedIdentities||{}, {[subjectName]:record});
    return record;
  },

  getPoliceReport(viewerName,viewerObj,subjectName,subjectObj){
    const mind=this.getMind(viewerName,viewerObj);
    const record=(mind.identityRecords&&mind.identityRecords[subjectName])||this.observeIdentity(viewerName,viewerObj,subjectName,subjectObj,{witnessed:true});
    let identity=record.namedIdentity?subjectName:'persona no identificada';
    let mistaken=false;
    if(!record.namedIdentity&&record.facePartial&&record.certainty>=25){
      const other=Object.values(mind.identityRecords||{}).find(r=>{
        if(r.subjectName===subjectName||!r.namedIdentity||!r.profile||!record.profile)return false;
        const keys=['skin','hair','outfit','build'];
        return keys.filter(k=>r.profile[k]&&r.profile[k]===record.profile[k]).length>=3;
      });
      if(other){identity=other.subjectName;mistaken=true}
    }
    const visual=record.faceSeen?'vio el rostro':record.facePartial?'tuvo una vista parcial':'no vio claramente el rostro';
    const clothes=record.clothingSeen?' · ropa visible':' · ropa no confirmada';
    return {identity,certainty:mistaken?Math.min(45,record.certainty):record.certainty,mistaken,
      desc:`${identity}: ${visual}${clothes}. ${record.descriptor}`,record};
  },

  // Percepción visual: distinguimos confirmación visual, certeza parcial y falta de visión.
  evaluatePerception(npcObj,opts){
    const o=opts||{},npc=npcObj||{};
    let cameraOn=!!o.cameraOn;
    if(!cameraOn&&!o.ignoreCamera&&typeof camActive==='function'&&npc.bldId)cameraOn=camActive(npc.bldId);
    if(typeof camOff!=='undefined'&&typeof tm!=='undefined'&&tm<camOff)cameraOn=false;
    if(typeof BLK!=='undefined'&&BLK)cameraOn=false;

    let state='unseen';
    let confidence=0;
    const pos=npc.px!==undefined||npc.x!==undefined?[
      typeof npc.px==='number'?npc.px:(typeof npc.x==='number'?npc.x:0),
      typeof npc.pz==='number'?npc.pz:(typeof npc.z==='number'?npc.z:0)
    ]:[0,0];
    const playerPos=(typeof pl!=='undefined'&&pl)?[pl.x||0,pl.z||0]:[0,0];
    const distance=Math.hypot(pos[0]-playerPos[0],pos[1]-playerPos[1]);
    const masked=!!(typeof S!=='undefined'&&S.mask);
    const indoors=(typeof upFloor!=='undefined'&&upFloor)||(typeof inBld!=='undefined'&&inBld);

    if(o.witnessed){
      if(masked){state='partial';confidence=45}
      else if(distance<=8&&!indoors){state='seen';confidence=96}
      else if(distance<=18||o.closeRange){state='partial';confidence=64}
      else if(distance<=32){state='partial';confidence=38}
      else{state='unseen';confidence=12}
      if(typeof RAIN!=='undefined'&&RAIN>.45&&state==='seen'){state='partial';confidence=72}
      if(typeof S!=='undefined'&&typeof S.t==='number'){
        const hour=S.t/60;
        if((hour<6||hour>20)&&state==='seen'){state='partial';confidence=68}
      }
    }

    if(cameraOn){
      if(masked)state=state==='seen'?'partial':state;
      else if(!masked&&o.cameraWitness!==false){
        if(state==='unseen'){state='partial';confidence=Math.max(confidence,58)}
        if(o.cameraClear===true||o.cameraWitness==='clear'){state='seen';confidence=100}
      }
    }else if(o.cameraRelevant){
      state=state==='seen'?'seen':'unseen';
      confidence=Math.min(confidence,20);
    }

    if(o.effect==='damage'||o.action==='disparo'||o.action==='golpe'||o.action==='golpe_fuerte'||o.action==='empujon'){
      if(o.witnessed&&state==='unseen'&&distance<32)state='partial';
    }

    const perception={
      state,
      confidence,
      cameraOn,
      cameraRelevant:!!o.cameraRelevant,
      masked,
      distance:+distance.toFixed(1),
      icon:state==='seen'?'👁️':state==='partial'?'👁️‍🗨️':'🙈',
      cameraIcon:cameraOn?'📹 ENCENDIDA':'📷 APAGADA',
      label:state==='seen'?`VISTO (${confidence}%)`:state==='partial'?`MEDIO VISTO (${confidence}%)`:`NO VISTO (${confidence}% seguro)`
    };
    npc.lastPerception=perception;
    return perception;
  },

  formatPerception(npcObj){
    const npc=npcObj||{};
    const p=npc.lastPerception||this.evaluatePerception(npc,{});
    return `${p.icon} ${p.label} · ${p.cameraIcon}`;
  },

  updatePerceptionHud(){
    const el=typeof $==='function'?$('npcPerception'):document.getElementById?document.getElementById('npcPerception'):null;
    if(!el)return;
    const eye=typeof $==='function'?$('npcPerceptionEye'):document.getElementById?document.getElementById('npcPerceptionEye'):null;
    const cam=typeof $==='function'?$('npcPerceptionCam'):document.getElementById?document.getElementById('npcPerceptionCam'):null;
    if(typeof pl==='undefined'||!pl)return;

    const actors=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    let nearest=null,bestDistance=32,nearestWitness=null,witnessDistance=Infinity;
    for(const npc of actors){
      if(!npc||npc.t==='dog'||!npc.vis)continue;
      const px=npc.px!==undefined?npc.px:(npc.x||0);
      const pz=npc.pz!==undefined?npc.pz:(npc.z||0);
      const distance=Math.hypot(px-pl.x,pz-pl.z);
      if(distance<bestDistance){bestDistance=distance;nearest=npc}
      if(distance<=18&&distance<witnessDistance){witnessDistance=distance;nearestWitness=npc}
    }
    const person=nearestWitness||nearest;
    const personDistance=nearestWitness?witnessDistance:bestDistance;

    let cameraCount=0;
    if(typeof camActive==='function'){
      const buildings=typeof B!=='undefined'&&Array.isArray(B)?B:[];
      for(const b of buildings){
        if(!b||!b.int||Math.hypot(b.x-pl.x,b.z+(b.d||0)/2-pl.z)>=14)continue;
        if(camActive(b.int.id))cameraCount++;
      }
    }
    const cameraOn=cameraCount>0;

    if(!person&&!cameraOn){
      el.hidden=true;
      el.className='';
      el.removeAttribute('aria-label');
      if(eye)eye.hidden=true;
      if(cam)cam.hidden=true;
      return;
    }

    const p=person?this.evaluatePerception(person,{witnessed:personDistance<=18,ignoreCamera:true}):null;

    el.hidden=false;
    el.className=person?p.state:'camera-only';
    el.classList.toggle('with-camera',cameraOn&&!!person);
    if(eye){
      eye.hidden=!person;
    }
    if(eye&&person){
      eye.textContent=p.state==='seen'?'👁':p.state==='partial'?'◉':'×';
      const identity=person.lastIdentity?` · Cara: ${person.lastIdentity.faceSeen?'vista':person.lastIdentity.facePartial?'parcial':'no vista'} · Ropa: ${person.lastIdentity.clothingSeen?'vista':'no confirmada'}`:'';
      eye.title=p.label+identity;
    }
    if(cam){
      cam.hidden=!cameraOn;
      if(cameraOn){
        cam.textContent='📹';
        cam.title=`${cameraCount} cámara${cameraCount===1?'':'s'} activa${cameraCount===1?'':'s'} cerca`;
      }
    }
    const label=[person?`Personas cerca: ${p.label}`:'',cameraOn?`${cameraCount} cámara${cameraCount===1?'':'s'} activa${cameraCount===1?'':'s'} cerca`:'' ].filter(Boolean).join('. ');
    if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
  },

  learnFact(mind,topic,text,extra){
    if(!mind)return;
    mind.knownFacts=mind.knownFacts||[];
    if(mind.knownFacts.some(f=>f.topic===topic&&f.text===text))return;
    mind.knownFacts.unshift(Object.assign({d:S.d||1,topic,text},extra||{}));
    mind.knownFacts=mind.knownFacts.slice(0,10);
    if(topic==='compromiso'){
      mind.commitments=mind.commitments||[];
      if(!mind.commitments.some(commitment=>commitment.text===text)){
        mind.commitments.unshift(Object.assign({
          id:`commitment-${(S.d||1)}-${mind.commitments.length+1}`,
          text,createdDay:S.d||1,completed:false
        },extra||{}));
        mind.commitments=mind.commitments.slice(0,12);
      }
      this.remember(mind,'compromiso',text,1,extra);
    }
    if(extra&&extra.placeId&&!mind.knownPlaces.includes(extra.placeId)){
      mind.knownPlaces.push(extra.placeId);
    }
  },

  hasBadMemoryOf(mind,placeId){
    return (mind.memory||[]).some(m=>(m.type==='mala_experiencia'||m.type==='agotado'||m.type==='sin_agua')&&m.placeId===placeId&&(S.d||1)-m.d<=3);
  },

  // 2. Motor de Planificación y Adquisición Real
  decideAndAct(npcName,npcObj,opts){
    const mind=this.getMind(npcName,npcObj);
    const o=opts||{};
    const d=mind.district||'barrio';
    const n=mind.needs;

    // Identificar necesidad más urgente (o forzada en escenario específico)
    const urgent=o.forceNeed||Object.entries(n).sort((a,b)=>a[1]-b[1])[0][0];

    if(urgent==='trabajo'||urgent==='empleo'){
      if(typeof BIZ_ECO==='undefined'||typeof BIZ_ECO.placeUnemployed!=='function'){
        mind.lastDecision='buscar_empleo_sin_sistema';
        return{ok:false,action:'buscar_empleo',msg:`${mind.name} no encontró disponible la bolsa de empleo.`};
      }
      const currentDay=S.d||1,eco=BIZ_ECO.ensure();
      let labor=eco.labor&&eco.labor[npcName];
      if(!labor){
        if(!npcObj||!npcObj.L||npcObj.L.job!==0){
          mind.lastDecision='buscar_empleo_sin_situacion';
          return{ok:false,action:'buscar_empleo',msg:`${mind.name} no tiene una situación de desempleo confirmada.`};
        }
        labor=BIZ_ECO.laborRecord(npcName);
        labor.unemployedSince=currentDay-1;
      }
      if(labor.status==='employed'||npcObj&&npcObj.settlement&&npcObj.settlement.work){
        mind.lastDecision='empleo_vigente';
        return{ok:false,action:'empleo_vigente',businessId:labor.businessId||'',msg:`${mind.name} ya tiene un empleo vigente.`};
      }
      if(currentDay<=labor.unemployedSince){
        mind.lastDecision='buscar_empleo_siguiente_dia';
        return{ok:false,action:'buscar_empleo',msg:`${mind.name} consultará las vacantes en su próximo ciclo diario.`};
      }
      BIZ_ECO.placeUnemployed(npcName);
      labor=eco.labor&&eco.labor[npcName];
      if(labor&&labor.status==='employed'){
        mind.lastDecision=`empleo_${labor.businessId}`;
        this.remember(mind,'empleo',`Conseguí trabajo en ${labor.businessId}.`,1,{businessId:labor.businessId});
        return{ok:true,action:'buscar_empleo',businessId:labor.businessId,msg:`${mind.name} aceptó una vacante en ${labor.businessId}.`};
      }
      mind.lastDecision='buscar_empleo_sin_vacante';
      return{ok:false,action:'buscar_empleo',msg:`${mind.name} buscó empleo, pero no encontró una vacante adecuada.`};
    }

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
      // 3. Elegir establecimiento conocido sin mala experiencia reciente (repartiendo demanda anti-monopolio)
      const knownFood=this.PLACE_DIRECTORY.comida.filter(p=>(mind.knownPlaces.includes(p.id)||p.district===d)&&!this.hasBadMemoryOf(mind,p.id));
      const pool=(knownFood.length?knownFood:this.PLACE_DIRECTORY.comida.slice()).sort((a,b)=>{
        const h=s=>Array.from(String(s)).reduce((x,c)=>((x*31)+c.charCodeAt(0))>>>0,7)%19;
        const sa=(a.district===d?0:18)+(a.cost||8)+h(`${mind.name}:${a.id}:${S.d||1}`)+(mind.lastPlaceId===a.id?16:0);
        const sb=(b.district===d?0:18)+(b.cost||8)+h(`${mind.name}:${b.id}:${S.d||1}`)+(mind.lastPlaceId===b.id?16:0);
        return sa-sb;
      });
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
        mind.lastPlaceId=shop.id;
        this.remember(mind,'compra',`Compré comida en ${shop.n} (-$${shop.cost}).`,1,{placeId:shop.id});
        mind.lastDecision=`comprar_${shop.id}`;
        return {ok:true,action:'comprar_comida',shopId:shop.id,shopName:shop.n,cost:shop.cost,msg:`${mind.name} compró y comió en ${shop.n} (-$${shop.cost}).`};
      }
      mind.lastDecision='buscar_alternativa_comida';
      return {ok:false,action:'sin_abasto',msg:`${mind.name} encontró los comercios conocidos agotados y busca otra alternativa.`};
    }

    // --- B. ROPA: los NPC fuera de pantalla conservan la misma necesidad de lavado ---
    if(urgent==='ropa'){
      const places=this.PLACE_DIRECTORY.lavanderia.filter(place=>place.district===d||mind.knownPlaces.includes(place.id));
      const usable=places.find(place=>{
        const building=typeof B!=='undefined'&&B.find(b=>b.int&&b.int.id===place.id);
        if(!building||!(building.int.st||[]).some(item=>item&&item.k==='washer'))return false;
        if(typeof bldClosed==='function'&&bldClosed(building))return false;
        if(typeof hasPower==='function'&&!hasPower(building.int.id,building.sty))return false;
        return typeof INFRA==='undefined'||!INFRA.getBuildingWaterState||INFRA.getBuildingWaterState(place.district,false).hasWater;
      });
      if(!usable||mind.money<usable.cost){mind.lastDecision='esperar_lavanderia';return{ok:false,action:'esperar_lavanderia',msg:`${mind.name} espera una lavadora disponible y dinero para lavar la ropa.`}}
      mind.money-=usable.cost;mind.clothes.dirty=0;mind.clothes.daysSame=0;mind.clothes.lastDay=S.d||1;
      if(npcObj&&npcObj.L){npcObj.L.m=mind.money;npcObj.L.clothesDirty=0;npcObj.L.clothesDaysSame=0;npcObj.L.clothesLastDay=S.d||1}
      mind.lastDecision='lavar_ropa';this.remember(mind,'lavanderia',`Lavé mi ropa en ${usable.n}.`,1,{placeId:usable.id});
      return{ok:true,action:'lavar_ropa',cost:usable.cost,msg:`${mind.name} lavó su ropa en ${usable.n}.`};
    }

    // --- C. HIGIENE (REACCIONA A FALTA DE AGUA) ---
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
    const distName=DINFO[pick.district]?DINFO[pick.district].n:pick.district;
    const own=typeof DIALOGUE_WORLD!=='undefined'&&DIALOGUE_WORLD.isOwnPlace?DIALOGUE_WORLD.isOwnPlace({n:mind.name},pick):false;
    if(own)return {ok:true,placeId:pick.id,placeName:pick.n,msg:`${mind.name}: «Pásate por mi local, ${pick.n} (${distName}), que yo mismo lo atiendo.»`};
    return {ok:true,placeId:pick.id,placeName:pick.n,msg:`${mind.name}: «Te recomiendo ${pick.n} (${distName}), yo suelo ir ahí.»`};
  },

  // 4. Conversación entre dos NPCs con transmisión real de información y aprendizaje
  npcToNpcTalk(npcAName,npcBName){
    const a=this.getMind(npcAName),b=this.getMind(npcBName);
    const npcA=(typeof NP!=='undefined'?NP.find(n=>n.n===npcAName):null)||(typeof AM!=='undefined'?AM.find(n=>n.n===npcAName):null)||{n:npcAName,k:0};
    const npcB=(typeof NP!=='undefined'?NP.find(n=>n.n===npcBName):null)||(typeof AM!=='undefined'?AM.find(n=>n.n===npcBName):null)||{n:npcBName,k:0};
    this.observeIdentity(npcAName,npcA,npcBName,npcB,{witnessed:true});
    this.observeIdentity(npcBName,npcB,npcAName,npcA,{witnessed:true});
    const nm=this.ensure();
    const factHistoryKey=`sharedWith:${npcBName}`;
    const factHistory=Array.isArray(a.dialogueHistory[factHistoryKey])?a.dialogueHistory[factHistoryKey]:[];
    const unseenFacts=a.knownFacts.filter(f=>!b.knownFacts.some(known=>known.topic===f.topic&&known.text===f.text));
    const freshFacts=unseenFacts.filter(f=>!factHistory.includes(`${f.topic}|${f.text}`));
    let shared=freshFacts[0]||unseenFacts[Math.floor(Math.random()*unseenFacts.length)];
    if(!shared&&typeof DIALOGUE_WORLD!=='undefined')shared=DIALOGUE_WORLD.sharedFact(a,b);
    let learnable=!!shared;
    if(!shared){
      const newPlaces=a.knownPlaces.filter(pid=>!b.knownPlaces.includes(pid));
      const placeHistoryKey=`placesWith:${npcBName}`;
      const placeHistory=Array.isArray(a.dialogueHistory[placeHistoryKey])?a.dialogueHistory[placeHistoryKey]:[];
      const freshPlaces=newPlaces.filter(pid=>!placeHistory.includes(pid));
      const newPlace=freshPlaces[0]||newPlaces[Math.floor(Math.random()*newPlaces.length)];
      if(newPlace){
        const info=Object.values(this.PLACE_DIRECTORY).flat().find(p=>p.id===newPlace);
        shared={topic:'recomendacion',placeId:newPlace,text:`Te recomiendo ${info?info.n:newPlace}; atienden bien.`};
        placeHistory.push(newPlace);
        a.dialogueHistory[placeHistoryKey]=placeHistory.slice(-5);
      }else{
        const topicHistoryKey=`topicsWith:${npcBName}`;
        const topicHistory=Array.isArray(a.dialogueHistory[topicHistoryKey])?a.dialogueHistory[topicHistoryKey]:[];
        const topics=['musica','comida','barrio','pelota'];
        const availableTopics=topics.filter(topic=>!topicHistory.slice(-2).includes(topic));
        const topic=availableTopics[Math.floor(Math.random()*availableTopics.length)]||topics[Math.floor(Math.random()*topics.length)];
        const profile=typeof LIFE!=='undefined'?LIFE.profile(npcAName):null;
        const tastes=profile&&profile.tastes||a.tastes||{};
        const smallTalk={
          musica:`A mí me despeja escuchar ${tastes.music||'música'} después de un día largo.`,
          comida:`Con hambre no se piensa; yo no le digo que no a ${tastes.food||'un buen plato criollo'}.`,
          barrio:`Por ${DINFO[a.district]?DINFO[a.district].n:a.district} siempre aparece algo nuevo que comentar.`,
          pelota:`Cuando se arma la pelota, el barrio entero tiene una opinión.`
        };
        shared={topic,text:smallTalk[topic],learnable:false};
        topicHistory.push(topic);
        a.dialogueHistory[topicHistoryKey]=topicHistory.slice(-5);
      }
    }
    if(shared.learnable!==false)learnable=true;
    if(learnable){
      this.learnFact(b,shared.topic,shared.text,{placeId:shared.placeId,from:a.name});
      if(shared.topic==='recomendacion'&&shared.placeId){
        const placeHistoryKey=`placesWith:${npcBName}`;
        const placeHistory=a.dialogueHistory[placeHistoryKey]||[];
        if(!placeHistory.includes(shared.placeId))a.dialogueHistory[placeHistoryKey]=placeHistory.concat(shared.placeId).slice(-5);
      }else{
        factHistory.push(`${shared.topic}|${shared.text}`);
        a.dialogueHistory[factHistoryKey]=factHistory.slice(-5);
      }
    }
    const profileA=typeof LIFE!=='undefined'?LIFE.profile(npcAName):null;
    const profileB=typeof LIFE!=='undefined'?LIFE.profile(npcBName):null;
    const speechA=profileA&&profileA.speech||'directo y callejero';
    const factText=String(shared.text||'').trim();
    const isCasual=shared.learnable===false;
    const openerLines=isCasual?{
      'directo y callejero':[factText,`Oye, ${factText.charAt(0).toLowerCase()+factText.slice(1)}`],
      'amable y pausado':[factText,`Qué lo qué. ${factText}`],
      'sarcástico e ingenioso':[factText,`Tú sabes cómo es esto: ${factText.charAt(0).toLowerCase()+factText.slice(1)}`],
      'formal y medido':[factText,`Buenas. ${factText}`],
      'expresivo y bromista':[`¡Dime! ${factText}`,factText],
      'cortante y reservado':[factText]
    }:{
      'directo y callejero':[`Oye, te paso este dato: ${factText} ¿Tú qué sabes?`,`Mira, ${factText} ¿Has oído algo de eso?`],
      'amable y pausado':[`Dime, qué lo qué. ${factText} ¿Cómo tú lo ves?`,`Oye, quería comentarte algo: ${factText} ¿Qué te parece?`],
      'sarcástico e ingenioso':[`¡Qué lo qué! ${factText} A ver si tú tienes otra versión.`,`Mira la vuelta: ${factText} ¿Tú te lo crees?`],
      'formal y medido':[`Buenas. Quería comentarte esto: ${factText} ¿Tienes algún dato más?`,`Te comparto algo que escuché: ${factText} ¿Cómo lo ves?`],
      'expresivo y bromista':[`¡Ey, oye esto! ${factText} ¿Y tú qué dices?`,`¡Dime, qué lo qué! ${factText} Se prendió el tema, ¿verdad?`],
      'cortante y reservado':[`Oye. ${factText} ¿Tú sabes algo más?`,`Te digo algo: ${factText} No sé qué pensar todavía.`]
    };
    const opener=openerLines[speechA]||openerLines['directo y callejero'];
    const dialogueA=this.chooseReaction(npcAName,npcA,`npc_charla_${npcBName}_${shared.topic}`,opener);
    const regard=typeof LIFE!=='undefined'?LIFE.relSide(npcBName,npcAName).aff:0;
    const speechB=profileB&&profileB.speech||'directo y callejero';
    const replyStyle=isCasual
      ?(speechB==='formal y medido'
        ?['Totalmente de acuerdo, eso ayuda a despejar la mente.','Así es, cada quien tiene su forma de pasar el día.','Tiene razón, en esta isla hace falta ese respiro.']
        :speechB==='cortante y reservado'
          ?['Sí, está bien.','Puede ser.','Cada quien con lo suyo.']
          :regard>=20
            ?['¡Claro que sí! En eso coincidimos totalmente.','Ya tú sabes, así es que se aguanta la semana.','¡Duro! A mí también me cae bien eso.']
            :['Sí, mano, eso no falla.','Totalmente, por aquí todos pensamos igual.','Así mismo es, qué se le va a hacer.'])
      :speechB==='formal y medido'
      ?['Gracias por comentármelo; lo tendré presente.','Comprendo. Voy a verificarlo antes de sacar conclusiones.','Es un dato importante; conviene confirmarlo.']
      :speechB==='cortante y reservado'
        ?['Puede ser. Voy a averiguar por mi cuenta.','Ajá. Lo voy a tener en mente.','No me convence del todo; mejor lo confirmo.']
        :speechB==='sarcástico e ingenioso'
          ?['Mira tú, la isla nunca se queda sin cuento. Voy a averiguar.','Con razón el barrio está como está. Déjame confirmar esa vuelta.','Eso suena a lío; no me cojas de sorpresa después.']
          :regard>=20
            ?['Gracias por el dato, mi gente. Siempre aparece algo que resolver.','Qué bueno que me lo cuentas; voy a estar pendiente.','Duro, lo voy a tener presente.']
            :regard<=-15
              ?['No sé, con tanto cuento uno no sabe qué creer. Lo averiguo.','Puede ser, pero voy con cuidado hasta confirmarlo.','Ajá, lo voy a comprobar por mi cuenta.']
              :['¿En serio? Voy a averiguar, porque no había oído eso.','Gracias por avisarme; uno tiene que estar al tanto.','Voy a preguntar por ahí a ver qué se sabe.'];
    const dialogueB=this.chooseReaction(npcBName,npcB,`npc_respuesta_${npcAName}_${shared.topic}`,replyStyle);
    this.remember(a,'conversacion',`Hablé con ${b.name} sobre: ${shared.text}`,1,{with:b.name});
    this.remember(b,'conversacion',`${a.name} me contó: ${shared.text}`,1,{with:a.name});
    const entry={d:S.d||1,from:a.name,to:b.name,topic:shared.topic,text:shared.text,dialogue:[dialogueA,dialogueB]};
    nm.gossipLog.unshift(entry);
    nm.gossipLog=nm.gossipLog.slice(0,25);
    return {ok:true,entry,dialogue:entry.dialogue,learnedPlace:shared.placeId||''};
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
    const awareness=this.getPlayerAwareness(npc.n,npc);
    const recent=(awareness.events||[]).find(e=>{
      const age=(S.d||1)-e.d;
      return e.actor==='Jugador'&&age<=7;
    });
    if(recent){
      const vision=recent.perception?`${recent.perception.icon} ${recent.perception.label} · ${recent.perception.cameraIcon}`:'';
      if(recent.effect==='damage')return `${npc.n}: «Todavía recuerdo que me hiciste daño el día ${recent.d}. ${recent.detail}${vision?' '+vision:''}»`;
      if(recent.effect==='harm')return `${npc.n}: «No me convino lo que hiciste el día ${recent.d}. ${recent.detail}${vision?' '+vision:''}»`;
      if(recent.effect==='benefit')return `${npc.n}: «Recuerdo que me ayudaste el día ${recent.d}. ${recent.detail} Gracias por eso.${vision?' '+vision:''}»`;
      return `${npc.n}: «Recuerdo la situación del día ${recent.d}: ${recent.detail}${vision?' '+vision:''}»`;
    }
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

  // 7. Persistencia ligera de necesidades y condiciones + motor de decisiones autónomo
  tick(dt){
    if(!this._inited)return;
    this._accDt+=dt;
    if(this._accDt<1.5)return;
    this._simulationTime+=this._accDt;
    this._accDt=0;
    this.updatePerceptionHud();
    const pool=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    pool.forEach(npc=>{
      this.syncLiveNpc(npc);
      if(!npc||!npc.L||npc.t==='dog')return;
      const mind=this.getMind(npc.n,npc);
      let urgent=this.priorityFor(npc);
      const explicitlyUnemployed=npc.L.job===0
        ||npc.settlement&&npc.settlement.workStatus==='sin empleo';
      if(!urgent&&explicitlyUnemployed){
        const economy=typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure?BIZ_ECO.ensure():null;
        const labor=economy&&economy.labor&&economy.labor[npc.n];
        if(!labor||labor.status==='unemployed')urgent='trabajo';
      }
      if(!urgent)return;
      const lastDecisionDay=mind.lastDecisionDay||0;
      const currentDay=S.d||1;
      if(lastDecisionDay===currentDay&&mind.lastDecision&&mind.lastDecision!=='rutina_normal')return;
      if(mind.money<8&&urgent!=='hambre'&&urgent!=='sed'&&urgent!=='higiene')return;
      const activity=npc.sAct||(npc.L.gl&&npc.L.gl.act)||'';
      const emergency=urgent==='lesion'||urgent==='enfermedad'||urgent==='salud'
        ||urgent==='hambre'&&(npc.L.h||0)<12
        ||urgent==='sed'&&(npc.L.thirst||0)<12;
      const activeCommitment=(mind.commitments||[]).some(commitment=>
        !commitment.completed&&Number.isFinite(commitment.dueAt)
        &&commitment.dueAt>=((S.d||1)*1440+(S.t||0)));
      if((npc.sleepTask||activity==='sleep'||npc.transitTrip&&npc.transitTrip.phase==='riding'
        ||['work','counter','hammer'].includes(activity)||activeCommitment)&&!emergency)return;
      if(npc.pendingDecision||npc.L.pendingDecision)return;
      const family={
        hambre:'food',sed:'water',higiene:'hygiene',ropa:'clothing',salud:'health',
        lesion:'health',enfermedad:'health'
      }[urgent]||urgent;
      if(!this.claimDailyIntent(npc.n,`mind:${urgent}`,family,'npc_mind',currentDay))return;
      this.decideAndAct(npc.n,npc,{forceNeed:urgent});
      this.syncLiveNpc(npc,true);
      mind.lastDecisionDay=currentDay;
      mind.lastDecisionNeed=urgent;
    });
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    const nm=this.ensure();
    nm.inited=1;
    const pool=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    pool.forEach(npc=>this.syncLiveNpc(npc,true));
    this.updatePerceptionHud();
  }
};

NPC_MIND.init();
