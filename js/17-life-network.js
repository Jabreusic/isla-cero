// ISLA CERO — 17: LIFE NETWORK — Personalidades Profundas, Descubrimiento Progresivo, Relaciones Bidireccionales,
// Memoria Social, Rumores Multi-salto, CeroRed (Red Social), Diario Cero (Noticias) y Cero-Chat (Mensajería)

const LIFE_POOLS={
  music:['Bachata clásica','Dembow del bloque','Salsa vieja','Merengue típico','Reguetón','Jazz caribeño','Boleros','Rock alternativo','Electrónica','Lo-fi'],
  food:['Mangú con los tres golpes','Pescado con tostones','Chimi de la esquina','Sancocho dominical','Empanadas de yuca','Arroz con habichuelas','Café colado','Fritura caliente','Coco frío','Mofongo'],
  place:['Colmado de Rosa','Malecón de Costa Dorada','Cancha de Barrio Sur','Café Cristal','Cantina del Muelle','Instituto Técnico Cero','Playa Oasis','Parque Central','Taller de Chino','La Esquina Caliente'],
  hobby:['Dominó en la esquina','Básquet callejero','Cocinar recetas criollas','Reparar motores','Escuchar radio y política','Videojuegos retro','Fotografía urbana','Leer novelas','Bailar bachata','Seguir la pelota invernal'],
  topic:['Economía y precios','Chismes del barrio','Música y conciertos','Trabajo y negocios','Deportes locales','Política del Consorcio','Tecnología y Cero-Net','Relaciones y familia'],
  dislikes:['Los apagones sin aviso','El ruido a las 3 AM','La gente hipócrita','Los impuestos abusivos','La impuntualidad','Los abusadores del Consorcio','El calor sin abanico','Las mentiras en redes'],
  speech:['directo y callejero','amable y pausado','sarcástico e ingenioso','formal y medido','expresivo y bromista','cortante y reservado'],
  aspirations:['Abrir su propio negocio estable','Mudarse a un apartamento con inversor','Terminar estudios técnicos o universitarios','Ahorrar y salir de deudas con prestamistas','Conseguir un empleo digno en el centro','Viajar fuera de Isla Cero','Ganar respeto en toda la comunidad'],
  fears:['Quedarse sin trabajo ni ahorros','Caer en manos de Mikey o la policía','Perder la confianza de su familia','Enfermarse sin seguro médico','Quedarse solo en la isla'],
  secrets:['Tiene una deuda escondida que nadie en su familia conoce','Está buscando mudarse de distrito sin avisar','Guarda resentimiento por una traición laboral pasada','Escribió una denuncia anónima contra el Consorcio','Aún recuerda a una expareja del puerto','Ahorra efectivo escondido porque no confía en los bancos']
};

const LIFE_NPC_PROFILES={
  'Doña Rosa':{job:'Comerciante / Dueña de colmado',econ:'Variable según ventas y fiados',eduLvl:'Técnica práctica',aspiration:'Mantener el colmado vivo sin depender de Mikey',speech:'amable y pausado',secret:'Registra la protección y el fiado en una libreta separada',traits:{warmth:88,generous:82,gossip:74}},
  'Chino, mecánico':{job:'Mecánico y jefe de taller',econ:'Ingreso estable, gasto constante en repuestos',eduLvl:'Técnica práctica',aspiration:'Abrir un taller propio más grande en la carretera',speech:'directo y callejero',secret:'Puede reparar motores que oficialmente ya no tienen piezas',traits:{curious:72,practical:82}},
  'Mikey':{job:'Cobranza informal y control de protección',econ:'Ingreso irregular en efectivo',eduLvl:'Básica / Bachillerato',aspiration:'Dominar el cobro de toda la zona sur',speech:'cortante y reservado',secret:'Debe una suma mayor a un intermediario del puerto',traits:{distrust:88,impulsive:67,grudging:82}},
  'Yeyo, ambulante':{job:'Vendedor ambulante e informante callejero',econ:'Ajustada al día a día',eduLvl:'Básica / Bachillerato',aspiration:'Montar un puesto fijo sin pagarle a la calle',speech:'expresivo y bromista',secret:'Cobra comisión por pasar datos útiles a varias personas',traits:{extro:88,gossip:92,humor:90}},
  'Vecina Carmen':{job:'Vecina, mediadora comunitaria y mensajera',econ:'Modesta con ahorros ocultos',eduLvl:'Básica / Bachillerato',aspiration:'Que el barrio tenga una red solidaria propia',speech:'amable y pausado',secret:'Guarda copias de documentos que podrían comprometer a varios vecinos',traits:{warmth:94,gossip:96,generous:78}},
  'Sofía, periodista':{job:'Periodista independiente',econ:'Ingreso variable por publicaciones',eduLvl:'Universitario',aspiration:'Publicar una investigación que derrumbe al Consorcio',speech:'formal y medido',secret:'Una fuente dentro del Consorcio conoce su identidad',traits:{curious:96,ambitious:90,distrust:72}},
  'Lic. Vargas':{job:'Abogado y gestor de favores',econ:'Estable (clase media-alta)',eduLvl:'Universitario',aspiration:'Convertirse en abogado oficial de las grandes empresas',speech:'sarcástico e ingenioso',secret:'Cobra por limpiar expedientes que sabe que deberían existir',traits:{distrust:82,grudging:74,impulsive:28}},
  'Mateo, sindicalista':{job:'Organizador sindical portuario',econ:'Ingreso sindical modesto',eduLvl:'Universitario / Técnico',aspiration:'Lograr un contrato seguro para todos los estibadores',speech:'directo y callejero',secret:'Tiene una grabación privada de una reunión patronal',traits:{ambitious:88,warmth:76,curious:84}},
  'El Capitán':{job:'Capitán de carga portuaria',econ:'Ingreso alto con costos ocultos',eduLvl:'Técnica práctica',aspiration:'Controlar rutas marítimas sin quedar registrado',speech:'cortante y reservado',secret:'Algunos contenedores llevan mercancía distinta al manifiesto',traits:{distrust:92,impulsive:44}},
  'Camila, hotel':{job:'Recepcionista y coordinadora de turnos',econ:'Modesta, con propinas variables',eduLvl:'Técnico',aspiration:'Ahorrar para estudiar administración hotelera',speech:'amable y pausado',secret:'Sabe quién filtra datos de huéspedes VIP',traits:{warmth:81,curious:74,ambitious:78}},
  'Turista Leo':{job:'Turista extranjero',econ:'Holgada por viaje',eduLvl:'Universitario',aspiration:'Encontrar una historia auténtica que llevar a sus redes',speech:'expresivo y bromista',secret:'La isla no es su primer destino clandestino',traits:{extro:90,curious:88,impulsive:70}},
  'Inquilino Pablo':{job:'Estudiante e inquilino',econ:'Ajustada a becas y trabajos ocasionales',eduLvl:'Bachillerato técnico',aspiration:'Terminar estudios técnicos sin perder su cuarto',speech:'amable y pausado',secret:'Esconde dinero para mudarse si vuelve el apagón',traits:{shy:68,curious:82,ambitious:74}},
  'Ing. Morales':{job:'Ingeniero de infraestructura del Consorcio',econ:'Estable (clase media-alta)',eduLvl:'Universitario',aspiration:'Mantener el sistema eléctrico sin asumir más riesgos',speech:'formal y medido',secret:'Conoce qué subestaciones reciben mantenimiento real',traits:{distrust:79,curious:70,ambitious:67}},
  'Huésped VIP':{job:'Empresario turístico extranjero',econ:'Holgada',eduLvl:'Universitario',aspiration:'Identificar una oportunidad de inversión en la isla',speech:'formal y medido',secret:'Viaja acompañado de intereses que no declaró',traits:{distrust:58,ambitious:91,impulsive:35}},
  'Mozo Andrés':{job:'Mozo de hotel',econ:'Modesta; paga alquiler por turnos',eduLvl:'Bachillerato',aspiration:'Volverse jefe de servicio sin entregar propinas a gerencia',speech:'cortante y reservado',secret:'Conoce habitaciones que usan empresarios para reuniones secretas',traits:{warmth:63,shy:48,gossip:72}},
  'Preso Ramón':{job:'Motoconchero detenido por multas',econ:'Sin ingreso mientras permanezca preso',eduLvl:'Básica / Bachillerato',aspiration:'Recuperar la moto y pagar la deuda sin venderla',speech:'sarcástico e ingenioso',secret:'Tiene un testigo que vio manipular su licencia',traits:{grudging:76,impulsive:58,generous:48}},
  'Enfermero Luis':{job:'Enfermero de turno',econ:'Estable, pero con facturas médicas personales',eduLvl:'Técnico universitario',aspiration:'Trabajar en una clínica sin listas de espera',speech:'amable y pausado',secret:'Se niega a cobrar suministros a vecinos que conoce',traits:{warmth:88,generous:74,shy:45}},
  'Alcalde Don Aurelio':{job:'Alcalde de Isla Cero',econ:'Alta y opaca',eduLvl:'Universitario',aspiration:'Posicionar a la isla como zona segura para inversión',speech:'formal y medido',secret:'Las obras fantasma tienen cuentas destinadas a su campaña',traits:{distrust:86,ambitious:96,grudging:82}},
  'Contratista Tapia':{job:'Contratista público',econ:'Alta y irregular',eduLvl:'Técnica práctica',aspiration:'Volver a ganar cada licitación municipal',speech:'sarcástico e ingenioso',secret:'Paga más por silenciar que por construir',traits:{distrust:83,impulsive:43,grudging:68}},
  'Administradora Lucía':{job:'Administradora de edificios',econ:'Estable (clase media)',eduLvl:'Técnico administrativo',aspiration:'Convertirse en propietaria de varios inmuebles',speech:'formal y medido',secret:'Conoce quién alquila habitaciones con contratos falsos',traits:{distrust:74,curious:66,ambitious:85}}
};
const LIFE_ECON_FAMILY_GROUPS=[
  ['Doña Rosa','Doña Milagros']
];
let LIFE_ECON_GROUP_CACHE=null;

const LIFE_NEWS_CATS={
  local:'📍 Local',nacional:'🇩🇴 Nacional',economia:'💵 Economía',politica:'🏛️ Política',
  seguridad:'🚔 Seguridad',sucesos:'⚡ Sucesos',deportes:'🏀 Deportes',cultura:'🎶 Cultura',empresas:'🏪 Empresas'
};

function lifeHash(str){
  let h=2166136261>>>0;
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
  return h>>>0;
}
function lifeRng(seed){
  let s=seed>>>0;
  return()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296};
}

let NPC_ITEM_OFFER=null;
function submitNpcItemOffer(){
  if(!NPC_ITEM_OFFER)return;
  const offer=NPC_ITEM_OFFER,input=$('npcOfferPrice');
  const currencyScale=typeof PC_CURRENCY_SCALE==='number'?PC_CURRENCY_SCALE:1;
  const offeredPrice=input?Number(input.value)/currencyScale:NaN;
  const result=LIFE.transferItem(offer.npcName,offer.itemId,'sell',offeredPrice);
  if(result.startsWith('Le vendiste')){
    NPC_ITEM_OFFER=null;
    closeDlg();
    toast(result);
    return;
  }
  LIFE.openItemOffer(offer.npcName,offer.itemId,result,offeredPrice);
}
const LIFE={
  ensure(){
    if(!S.life)S.life=defaultLife();
    const l=S.life;
    if(!l.profiles)l.profiles={};
    if(!l.knowledge)l.knowledge={};
    if(!l.rels)l.rels={};
    if(!Array.isArray(l.memories))l.memories=[];
    if(!Array.isArray(l.posts))l.posts=[];
    if(!Array.isArray(l.newsPortal))l.newsPortal=[];
    if(!l.chats)l.chats={};
    if(!Array.isArray(l.rumors))l.rumors=[];
    if(!l.rep)l.rep={barrio:0,trabajo:0,comercio:0,amigos:0,digital:0};
    if(!Array.isArray(l.following))l.following=[];
    if(!Array.isArray(l.blocked))l.blocked=[];
    if(!Array.isArray(l.meetups))l.meetups=[];
    if(!l.clinics)l.clinics={};
    if(!l.inited)this.initWorld();
    return l;
  },

  allNpcNames(){
    const set=new Set();
    if(typeof NP!=='undefined')NP.forEach(n=>{if(n&&n.n&&n.t!=='dog')set.add(n.n)});
    if(typeof AM!=='undefined')AM.forEach(a=>{if(a&&a.n&&a.t!=='dog')set.add(a.n)});
    return Array.from(set);
  },

  // Genera o devuelve el perfil persistente y coherente de un NPC (determinístico por nombre)
  profile(name){
    const l=S.life||(S.life=defaultLife());
    const custom=LIFE_NPC_PROFILES[name];
    if(l.profiles[name]){
      const existing=l.profiles[name];
      if(custom){
        existing.job=custom.job||existing.job;
        existing.econ=custom.econ||existing.econ;
        existing.eduLvl=custom.eduLvl||existing.eduLvl;
        existing.aspiration=custom.aspiration||existing.aspiration;
        existing.speech=custom.speech||existing.speech;
        existing.traits=Object.assign({},existing.traits||{},custom.traits||{});
        existing.tastes=Object.assign({},existing.tastes||{},custom.tastes||{});
        existing.privateInfo=Object.assign({},existing.privateInfo||{},{
          secret:custom.secret||existing.privateInfo?.secret,
          fear:custom.fear||existing.privateInfo?.fear,
          conflict:custom.conflict||existing.privateInfo?.conflict
        });
        if(custom.bio)existing.bio=custom.bio;
      }
      if(!existing.economy)existing.economy={arrears:0,householdArrears:0,lastExpenseDay:S.d||1,lastWorkDay:0,workEarnings:0,supportGiven:0,supportReceived:0};
      return l.profiles[name];
    }
    const seed=lifeHash('ISLACERO_NPC_'+name);
    const r=lifeRng(seed);
    const pick=arr=>arr[Math.floor(r()*arr.length)];
    const val=(min,max)=>Math.round(min+r()*(max-min));

    // Sesgos coherentes según rol conocido del NPC
    const isBiz=/Rosa|Chino|Tito|Ernesto|Marcos|Sofi|Milagros|Gato|Eddy|Elsa/i.test(name);
    const isEdu=/Prof\.|Decano|Estudiante/i.test(name);
    const isStreet=/Mikey|Yeyo|Flaco|Pelao|Lil Jey|Yei-B|DJ|Brayan/i.test(name);
    const isCorp=/Vargas|Valeria|Méndez|Rubén|Elena, recepción|Camila/i.test(name);
    const isGossip=/Carmen|Mireya|Nena|Ñeña|Sofía/i.test(name);

    const traits={
      extro:val(isStreet||isGossip?55:20,isStreet||isGossip?95:88),
      warmth:val(isBiz?45:18,isCorp?75:95),
      curious:val(isEdu||isGossip?55:25,95),
      ambitious:val(isCorp||isEdu?55:20,95),
      impulsive:val(isStreet?50:12,isStreet?92:78),
      distrust:val(isStreet||isCorp?45:15,90),
      generous:val(isBiz?35:15,88),
      gossip:val(isGossip?65:15,isGossip?98:80),
      grudging:val(15,88),
      humor:val(20,92),
      shy:val(10,75)
    };
    // Actividad en redes: algunos publican mucho, otros solo miran, otros casi nunca usan redes
    const socialActivity=traits.extro>65||isGossip||isStreet||isBiz?val(45,92):val(5,48);
    const job=isBiz?'Comerciante / Oficio local':isEdu?'Sector Académico':isCorp?'Empleado Corporativo':isStreet?'Economía informal / Calle':'Residente de Isla Cero';
    const econ=isCorp?'Estable (clase media-alta)':isBiz?'Variable según ventas del mes':isStreet?'Ajustada al día a día':'Modesta con gastos crecientes';
    const eduLvl=isEdu||isCorp?'Universitario / Técnico':isBiz?'Técnico práctico':'Básica / Bachillerato';
    const tastes={
      music:pick(LIFE_POOLS.music),
      food:pick(LIFE_POOLS.food),
      place:pick(LIFE_POOLS.place),
      hobby:pick(LIFE_POOLS.hobby),
      topic:pick(LIFE_POOLS.topic),
      dislikes:pick(LIFE_POOLS.dislikes)
    };
    const bio=isBiz?`Trabajando duro por ${tastes.place}. Fan de ${tastes.food.toLowerCase()}.`
      :isEdu?`Creyendo en la formación real en Isla Cero · ${tastes.hobby}.`
      :isStreet?`En el bloque sonando ${tastes.music} 🔥 · Cero bulto.`
      :`Viviendo día a día en República de Cero · ${tastes.music} y ${tastes.hobby.toLowerCase()}.`;

    const prof={
      name,seed,traits,tastes,bio,
      speech:pick(LIFE_POOLS.speech),
      eduLvl,econ,job,socialActivity,
      aspiration:pick(LIFE_POOLS.aspirations),
      privateInfo:{
        romance:r()<.35?'En relación discreta':r()<.65?'Soltero/a':'Recuperándose de una ruptura',
        debt:r()<.4?'Tiene pagos atrasados que le preocupan':'Mantiene sus cuentas al día',
        secret:pick(LIFE_POOLS.secrets),
        fear:pick(LIFE_POOLS.fears),
        conflict:`Diferencias personales por ${tastes.dislikes.toLowerCase()}`
      },
      followers:val(14,isBiz||isStreet?240:120),
      avatarCol:['#e76f51','#2a9d8f','#6366f1','#ec4899','#f59e0b','#06b6d4','#10b981','#8b5cf6'][seed%8]
    };
    if(custom){
      Object.assign(prof,{
        job:custom.job||prof.job,
        econ:custom.econ||prof.econ,
        eduLvl:custom.eduLvl||prof.eduLvl,
        aspiration:custom.aspiration||prof.aspiration,
        speech:custom.speech||prof.speech,
        bio:custom.bio||`${custom.job}. ${prof.bio}`
      });
      prof.traits=Object.assign({},prof.traits,custom.traits||{});
      prof.tastes=Object.assign({},prof.tastes,custom.tastes||{});
      prof.privateInfo=Object.assign({},prof.privateInfo,{
        secret:custom.secret||prof.privateInfo.secret,
        fear:custom.fear||prof.privateInfo.fear,
        conflict:custom.conflict||prof.privateInfo.conflict
      });
    }
    prof.economy={arrears:0,householdArrears:0,lastExpenseDay:S.d||1,lastWorkDay:0,workEarnings:0,supportGiven:0,supportReceived:0};
    l.profiles[name]=prof;
    return prof;
  },

  // Inicialización del tejido social inicial (relaciones NPC↔NPC, grupos y publicaciones semilla)
  initWorld(){
    const l=S.life;
    l.inited=1;
    const names=this.allNpcNames();
    names.forEach(n=>this.profile(n));

    // Relaciones iniciales realistas entre habitantes (familia, amistad, trabajo, rivalidad, expareja)
    const seeds=[
      ['Doña Rosa','Vecina Carmen','amigo',58,62],
      ['Doña Rosa','Doña Milagros','familia',72,74],
      ['Chino, mecánico','Estudiante Mateo','compañero',45,55],
      ['Chino, mecánico','Mikey','rival',-25,-30],
      ['Sofía, periodista','Lic. Vargas','enemigo',-55,-45],
      ['Sofía, periodista','Vecina Carmen','amigo',50,48],
      ['Camila, hotel','Mesero Ricky','compañero',42,46],
      ['Ing. Valdés','Estudiante Raysa','compañero',48,54],
      ['Lil Jey, rapero','Yei-B, dembow','amigo',70,68],
      ['Lil Jey, rapero','DJ Menor','amigo',66,64],
      ['Prof. Elena Ríos','Prof. Morales','compañero',56,58],
      ['Tito, colmadero','Doña Rosa','rival',-15,-12],
      ['Mateo, sindicalista','El Capitán','rival',-35,-28],
      ['Yeyo, ambulante','El Flaco','amigo',40,36],
      ['Beto, bartender','Coro: Braulio DJ','amigo',46,42],
      ['Estudiante Karla','Estudiante Raysa','amigo',52,55],
      ['Don Pancho','Compay Luis','amigo',60,58],
      ['Kobe del Sur','El Pivot','amigo',64,62]
    ];
    seeds.forEach(([a,b,tag,ab,ba])=>{
      if(l.profiles[a]&&l.profiles[b]){
        const rel=this.getRel(a,b);
        rel.tag=tag;
        rel.aToB.know=Math.max(rel.aToB.know,55);
        rel.bToA.know=Math.max(rel.bToA.know,55);
        rel.aToB.aff=ab;rel.bToA.aff=ba;
        if(ab>20){rel.aToB.trust=Math.round(ab*.7);rel.bToA.trust=Math.round(ba*.7)}
        if(ab<-15){rel.aToB.rival=Math.abs(ab);rel.bToA.rival=Math.abs(ba)}
      }
    });
    LIFE_ECON_GROUP_CACHE=null;
    this.economicTick(false);

    // Grupos de chat comunitarios iniciales
    this.ensureThread('grp_barrio','🏘️ Vecinos de Barrio Sur',true,['Doña Rosa','Vecina Carmen','Chino, mecánico','Don Pancho']);
    this.ensureThread('grp_coro','🔥 Chisme y Coro Cero',true,['Yeyo, ambulante','Coro: Braulio DJ','Lil Jey, rapero','Estudiante Karla']);
    this.ensureThread('grp_negocios','💼 Empleo y Negocios Isla',true,['Prof. Elena Ríos','Camila, hotel','Don Ernesto','Ing. Valdés']);

    // Seguir inicialmente a algunos perfiles públicos clave
    l.following=['Doña Rosa','Sofía, periodista','Chino, mecánico','Prof. Elena Ríos','Vecina Carmen'];

    // Sembrar 1 noticia real del día y 3 publicaciones coherentes
    this.syncWorldNews();
    ['Doña Rosa','Sofía, periodista','Chino, mecánico'].forEach(nm=>{
      if(l.profiles[nm])this.createNpcPost(nm);
    });
  },

  // ---------- Relaciones Bidireccionales (Jugador↔NPC y NPC↔NPC) ----------
  pairKey(a,b){return a<b?`${a}||${b}`:`${b}||${a}`},

  economicGroups(){
    const day=S.d||1;
    if(LIFE_ECON_GROUP_CACHE&&LIFE_ECON_GROUP_CACHE.day===day)return LIFE_ECON_GROUP_CACHE;
    const names=this.allNpcNames(),parent={};
    names.forEach(name=>parent[name]=name);
    const find=name=>{
      if(parent[name]!==name)parent[name]=find(parent[name]);
      return parent[name];
    };
    const join=(a,b)=>{
      if(parent[a]!==undefined&&parent[b]!==undefined)parent[find(a)]=find(b);
    };
    LIFE_ECON_FAMILY_GROUPS.forEach(group=>{
      for(let i=1;i<group.length;i++)join(group[0],group[i]);
    });
    Object.values(this.ensure().rels).forEach(rel=>{
      if(rel.tag==='familia')join(rel.a,rel.b);
    });
    const byName={},groups={};
    names.forEach(name=>{
      const members=groups[find(name)]||(groups[find(name)]=[]);
      members.push(name);
    });
    Object.values(groups).forEach(members=>{
      members.sort();
      const householdId=`hogar_${lifeHash(members.join('|')).toString(36)}`;
      members.forEach(name=>byName[name]={id:householdId,members});
    });
    LIFE_ECON_GROUP_CACHE={day,byName};
    return LIFE_ECON_GROUP_CACHE;
  },

  liveNpc(name){
    const all=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    return all.find(n=>n&&n.n===name&&n.t!=='dog'&&n.L)||null;
  },

  economicRecord(name){
    const prof=this.profile(name);
    if(!prof.economy)prof.economy={arrears:0,householdArrears:0,lastExpenseDay:S.d||1,lastWorkDay:0,workEarnings:0,supportGiven:0,supportReceived:0};
    const rec=prof.economy;
    if(!Number.isFinite(rec.arrears))rec.arrears=0;
    if(!Number.isFinite(rec.householdArrears))rec.householdArrears=0;
    if(!Number.isFinite(rec.lastExpenseDay))rec.lastExpenseDay=S.d||1;
    if(!Number.isFinite(rec.lastWorkDay))rec.lastWorkDay=0;
    if(!Number.isFinite(rec.workEarnings))rec.workEarnings=0;
    if(!Number.isFinite(rec.supportGiven))rec.supportGiven=0;
    if(!Number.isFinite(rec.supportReceived))rec.supportReceived=0;
    return rec;
  },

  reserveClinicSlot(name,clinicId,severity=0){
    const l=this.ensure(),id=clinicId||'clinica';
    const clinic=l.clinics[id]||(l.clinics[id]={day:S.d||1,served:[],queue:[]});
    if(clinic.day!==(S.d||1)){
      clinic.day=S.d||1;clinic.served=[];
      clinic.queue=clinic.queue.filter(q=>(S.d||1)-q.sinceD<=2)
        .sort((a,b)=>b.severity-a.severity||a.sinceD-b.sinceD);
    }
    if(clinic.served.includes(name))return{ok:true,alreadyServed:true};
    let entry=clinic.queue.find(q=>q.name===name);
    if(!entry){entry={name,severity:Math.max(0,severity||0),sinceD:S.d||1};clinic.queue.push(entry)}
    else entry.severity=Math.max(entry.severity,severity||0);
    clinic.queue.sort((a,b)=>b.severity-a.severity||a.sinceD-b.sinceD);
    const capacity=id==='clinica'?6:3;
    if(clinic.served.length>=capacity||clinic.queue[0]!==entry)
      return{ok:false,position:clinic.queue.indexOf(entry)+1,capacity};
    clinic.queue.shift();clinic.served.push(name);
    return{ok:true,capacity};
  },

  economicCosts(npc){
    const dependent=npc&&npc.t==='kid';
    const person=dependent?10:14;
    return {food:Math.round(person*.55),health:Math.round(person*.2),transport:person-Math.round(person*.55)-Math.round(person*.2),household:10};
  },

  economicGroupsSnapshot(){
    const {byName}=this.economicGroups(),groups={};
    Object.entries(byName).forEach(([name,group])=>{
      const household=groups[group.id]||(groups[group.id]={id:group.id,members:group.members,cash:0,income:0,expenses:0,arrears:0});
      const npc=this.liveNpc(name),rec=this.economicRecord(name),cost=this.economicCosts(npc);
      const cash=npc?Math.max(0,npc.L.m||0):Math.max(0,rec.cash||0);
      const wage=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().labor?.[name]?.lastWage:null;
      const recentWage=wage&&((S.d||1)-wage.day<=1)?Math.max(0,wage.paid||0):0;
      const income=npc?Math.max(recentWage,Number.isFinite(npc.L.inc)?Math.max(0,npc.L.inc*1440):0):0;
      household.cash+=cash;
      household.income+=income;
      household.expenses+=cost.food+cost.health+cost.transport;
      household.arrears=Math.max(household.arrears,rec.householdArrears||0);
      rec.cash=cash;
      rec.incomeDaily=Math.round(income);
      rec.costsDaily=cost.food+cost.health+cost.transport;
      rec.householdId=group.id;
      rec.householdMembers=group.members.slice();
    });
    Object.values(groups).forEach(household=>{
      household.expenses+=10;
      household.net=household.income-household.expenses;
      household.runway=household.cash/Math.max(1,household.expenses);
      household.status=this.economicStatusLabel(household);
    });
    return groups;
  },

  economicStatusLabel(household){
    if(household.net<0&&household.cash<household.expenses)return 'en crisis';
    if(household.net<0||household.runway<3)return 'ajustado';
    if(household.net>=household.expenses*.35&&household.runway>=30)return 'holgado';
    return 'estable';
  },

  economicStatus(name,npcObj){
    const rec=this.economicRecord(name),npc=npcObj||this.liveNpc(name),groups=this.economicGroupsSnapshot();
    const household=groups[rec.householdId]||{id:rec.householdId,members:[name],cash:rec.cash||0,income:rec.incomeDaily||0,expenses:(rec.costsDaily||14)+10,arrears:rec.householdArrears||0,net:0,runway:0,status:'ajustado'};
    const ownCash=npc?Math.max(0,npc.L.m||0):rec.cash||0;
    const ownIncome=rec.incomeDaily||0;
    const ownCosts=rec.costsDaily||this.economicCosts(npc).food+this.economicCosts(npc).health+this.economicCosts(npc).transport;
    const runway=household.cash/Math.max(1,household.expenses);
    const deficit=Math.max(0,(household.expenses-household.income)/Math.max(1,household.expenses));
    const surplus=Math.max(0,(household.income-household.expenses)/Math.max(1,household.expenses));
    const motivation=Math.max(0,Math.min(100,Math.round(18+Math.max(0,12-runway)*4+deficit*55+(household.arrears>0?16:0)-Math.max(0,runway-24)*.8-Math.min(40,surplus*8))));
    const mode=motivation>=42?'buscar ingresos':household.status==='holgado'?'ahorrar y disfrutar':'cubrir necesidades';
    return {
      cash:Math.round(ownCash),income:Math.round(ownIncome),expenses:Math.round(ownCosts),
      status:household.status,householdId:household.id,members:household.members,
      householdCash:Math.round(household.cash),householdIncome:Math.round(household.income),
      householdExpenses:Math.round(household.expenses),householdArrears:Math.round(household.arrears),
      runway:Math.round(runway*10)/10,motivation,mode,
      personalNet:Math.round(ownIncome-ownCosts),
      name:npc&&npc.n||name
    };
  },

  economicRelationships(name){
    const groups=this.economicGroups(),group=groups.byName[name];
    if(!group)return [];
    const ties={};
    group.members.forEach(member=>{
      if(member!==name)ties[member]={name:member,tag:'familia',trust:0};
    });
    Object.values(this.ensure().rels).forEach(rel=>{
      if(rel.a!==name&&rel.b!==name)return;
      const other=rel.a===name?rel.b:rel.a;
      if(other==='Jugador')return;
      const direction=rel.a===name?rel.aToB:rel.bToA;
      const family=groups.byName[other]&&groups.byName[other].id===group.id;
      if(family||direction&&direction.trust>=35){
        ties[other]={name:other,tag:family?'familia':rel.tag,trust:direction&&direction.trust||0};
      }
    });
    return Object.values(ties).sort((a,b)=>(a.tag==='familia'?-1:0)-(b.tag==='familia'?-1:0)||b.trust-a.trust).slice(0,6);
  },

  settleEconomicHousehold(household){
    const due=10+household.arrears;
    let remaining=due;
    const members=household.members.map(name=>({name,npc:this.liveNpc(name),rec:this.economicRecord(name)}))
      .sort((a,b)=>((b.npc&&b.npc.L.m)||0)-((a.npc&&a.npc.L.m)||0));
    members.forEach(member=>{
      if(!member.npc||remaining<=0)return;
      const cash=Math.max(0,member.npc.L.m||0),paid=Math.min(cash,remaining);
      member.npc.L.m=Math.max(0,cash-paid);
      remaining-=paid;
    });
    const arrears=Math.round(remaining);
    household.members.forEach(name=>{
      const rec=this.economicRecord(name);
      rec.householdArrears=arrears;
      rec.lastExpenseDay=S.d||1;
      rec.unpaidHousingDays=arrears>0?(rec.unpaidHousingDays||0)+1:0;
      const npc=this.liveNpc(name);
      const settlement=npc&&npc.settlement;
      if(rec.unpaidHousingDays>=4&&rec.housingStatus!=='sin hogar'){
        rec.housingStatus='sin hogar';
        if(settlement){rec.previousHome=settlement.home;settlement.home=null;settlement.workStatus=settlement.work?'asignado':'sin empleo'}
        if(npc){npc.homeId='';npc.homeInteriorId=''}
        this.addMemory('desalojo',[name],`${name} perdió su vivienda por atrasos de alquiler.`,3,-45,[name]);
      }else if(!arrears&&rec.housingStatus==='sin hogar'){
        rec.housingStatus='alojado';
        if(settlement&&rec.previousHome){
          settlement.home=rec.previousHome;
          if(npc){npc.homeId=rec.previousHome.buildingId;npc.homeInteriorId=rec.previousHome.floorId}
        }
        rec.previousHome=null;
        this.addMemory('realojo',[name],`${name} pagó sus atrasos y recuperó vivienda.`,2,30,[name]);
      }
    });
    household.cash=members.reduce((sum,member)=>sum+(member.npc?Math.max(0,member.npc.L.m||0):member.rec.cash||0),0);
  },

  supportPoorHouseholds(groups){
    const households=Object.values(groups).sort((a,b)=>a.cash-a.expenses-(b.cash-b.expenses));
    households.forEach(target=>{
      if(target.status!=='en crisis'&&target.status!=='ajustado')return;
      const candidates=[];
      target.members.forEach(name=>{
        Object.values(this.ensure().rels).forEach(rel=>{
          if(rel.a!==name&&rel.b!==name)return;
          const other=rel.a===name?rel.b:rel.a;
          if(other==='Jugador'||target.members.includes(other))return;
          const direction=rel.a===name?rel.aToB:rel.bToA;
          if(rel.tag!=='familia'&&(!direction||direction.trust<45||rel.tag==='enemigo'))return;
          const donor=this.liveNpc(other);
          if(donor&&donor.L.m>55)candidates.push({other,donor,trust:direction&&direction.trust||0});
        });
      });
      candidates.sort((a,b)=>b.trust-a.trust||b.donor.L.m-a.donor.L.m);
      const candidate=candidates[0];
      if(!candidate)return;
      const amount=Math.min(10,Math.floor(candidate.donor.L.m-40));
      if(amount<4)return;
      candidate.donor.L.m-=amount;
      const recipientName=target.members.slice().sort((a,b)=>((this.liveNpc(a)&&this.liveNpc(a).L.m)||0)-((this.liveNpc(b)&&this.liveNpc(b).L.m)||0))[0];
      const receiver=this.liveNpc(recipientName);
      if(receiver)receiver.L.m+=amount;
      this.economicRecord(candidate.other).supportGiven+=amount;
      this.economicRecord(recipientName).supportReceived+=amount;
      this.adjustRel(candidate.other,recipientName,{trust:2,aff:1});
      if(typeof NPC_MIND!=='undefined'){
        NPC_MIND.remember(NPC_MIND.getMind(candidate.other,candidate.donor),'ayuda_economica',`Compartí $${amount} con ${recipientName} para los gastos del hogar.`,1,{amount,target:recipientName});
        NPC_MIND.remember(NPC_MIND.getMind(recipientName,receiver),'ayuda_economica',`${candidate.other} aportó $${amount} para los gastos del hogar.`,1,{amount,source:candidate.other});
      }
    });
  },

  economicTick(settle){
    const names=this.allNpcNames();
    names.forEach(name=>this.economicRecord(name));
    let groups=this.economicGroupsSnapshot();
    if(settle){
      Object.values(groups).forEach(household=>{
        const dueToday=household.members.some(name=>this.economicRecord(name).lastExpenseDay<(S.d||1));
        if(dueToday)this.settleEconomicHousehold(household);
      });
      groups=this.economicGroupsSnapshot();
      this.supportPoorHouseholds(groups);
      groups=this.economicGroupsSnapshot();
    }
    Object.values(groups).forEach(household=>{
      household.members.forEach(name=>{
        const rec=this.economicRecord(name),npc=this.liveNpc(name),cost=this.economicCosts(npc);
        const status=this.economicStatusLabel(household);
        const runway=household.cash/Math.max(1,household.expenses);
        const deficit=Math.max(0,(household.expenses-household.income)/Math.max(1,household.expenses));
        rec.status=status;
        const surplus=Math.max(0,(household.income-household.expenses)/Math.max(1,household.expenses));
        rec.motivation=Math.max(0,Math.min(100,Math.round(18+Math.max(0,12-runway)*4+deficit*55+(household.arrears>0?16:0)-Math.max(0,runway-24)*.8-Math.min(40,surplus*8))));
        rec.mode=rec.motivation>=42?'buscar ingresos':status==='holgado'?'ahorrar y disfrutar':'cubrir necesidades';
        rec.householdIncome=Math.round(household.income);
        rec.householdExpenses=Math.round(household.expenses);
        rec.householdCash=Math.round(household.cash);
        rec.costBreakdown={food:cost.food,health:cost.health,transport:cost.transport};
      });
    });
    LIFE_ECON_GROUP_CACHE=null;
  },

  economicWorkAllowed(name){
    return this.economicRecord(name).lastWorkDay!==(S.d||1);
  },

  economicWorkplace(npc){
    const pos=typeof pp==='function'?pp(npc):[npc.hx||0,npc.hz||0];
    const district=typeof distAt==='function'?distAt(pos[0],pos[1]):'barrio';
    const buildings=typeof B!=='undefined'?B.filter(b=>b&&b.int&&(typeof bldClosed!=='function'||!bldClosed(b))):[];
    const candidates=buildings.filter(b=>typeof distAt!=='function'||distAt(b.x,b.z)===district);
    candidates.sort((a,b)=>Math.hypot(a.x-pos[0],a.z-pos[1])-Math.hypot(b.x-pos[0],b.z-pos[1]));
    const workers=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    const uncovered=candidates.flatMap(b=>(b.int.st||[]).filter(s=>s.seller&&['counter','desk','grille','pump'].includes(s.k)&&typeof sellerHere==='function'&&!sellerHere(s.seller,s.x,s.z)&&!bldClosed(b)).map(s=>({b,s})))
      .find(({s})=>!workers.some(worker=>{const g=worker.L&&worker.L.gl;return worker.vis&&g&&g.act==='work'&&g.tx&&g.tx.coverSeller===s.seller}));
    if(uncovered){
      const {b,s}=uncovered;
      const {x,z}=sellerStation(b,s);
      return {x,z,building:b,placeName:b.n,coverSeller:s.seller,counterX:s.x,counterZ:s.z};
    }
    const b=candidates[0]||buildings[0];
    return b?{x:b.x,z:b.z+b.d/2+1.6,building:b,placeName:b.n}: {x:npc.hx||pos[0],z:npc.hz||pos[1],placeName:'un trabajo temporal'};
  },

  beginEconomicShift(name){
    const rec=this.economicRecord(name);
    if(rec.lastWorkDay===(S.d||1))return false;
    rec.lastWorkDay=S.d||1;
    return true;
  },

  finishEconomicShift(name,amount){
    const rec=this.economicRecord(name),npc=this.liveNpc(name);
    const debtPayment=Math.min(rec.medicalDebt||0,Math.floor(Math.max(0,amount)*.3));
    rec.medicalDebt=Math.max(0,(rec.medicalDebt||0)-debtPayment);
    if(npc){
      npc.L.m=Math.max(0,(npc.L.m||0)+amount-debtPayment);
      npc.L.e=Math.max(0,npc.L.e-10);
      npc.L.fun=Math.max(0,npc.L.fun-8);
      npc.L.social=Math.max(0,npc.L.social-4);
    }
    rec.workEarnings+=amount;
    rec.cash=npc?Math.max(0,npc.L.m||0):rec.cash||0;
  },

  getRel(a,b){
    const l=this.ensure(),k=this.pairKey(a,b);
    if(!l.rels[k]){
      const mk=()=>({know:0,aff:0,trust:0,respect:0,attract:0,rival:0,resent:0,admire:0,debt:0});
      l.rels[k]={a:a<b?a:b,b:a<b?b:a,aToB:mk(),bToA:mk(),tag:'desconocido',sinceD:S.d};
    }
    if(a==='Jugador'||b==='Jugador'){
      const name=a==='Jugador'?b:a,rel=l.rels[k],pSide=rel.a==='Jugador'?rel.aToB:rel.bToA,nSide=rel.a==='Jugador'?rel.bToA:rel.aToB;
      if(pSide.aff===0&&pSide.know===0&&nSide.aff===0&&nSide.know===0&&Number.isFinite(S.rel&&S.rel[name])&&S.rel[name]!==0){
        const legacy=clamp(S.rel[name],-100,100);
        pSide.aff=legacy;
        nSide.aff=legacy;
      }
    }
    return l.rels[k];
  },

  playerAffinity(name){
    return this.relSide('Jugador',name).aff;
  },

  syncLegacyRelationship(name){
    const affinity=this.playerAffinity(name);
    S.rel[name]=affinity;
    if(!S.social)return affinity;
    if(affinity<=-20){
      if(!S.social.enemies.includes(name))S.social.enemies.push(name);
      S.social.allies=S.social.allies.filter(item=>item!==name);
      if(S.social.partner===name)S.social.partner='';
    }else if(affinity>-10){
      S.social.enemies=S.social.enemies.filter(item=>item!==name);
    }
    return affinity;
  },

  transferItem(npcName,itemId,mode,offeredPrice){
    const npc=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .find(actor=>actor&&actor.n===npcName&&actor.L&&actor.t!=='dog');
    const item=typeof ITEMS!=='undefined'?ITEMS[itemId]:null;
    const inventoryIndex=S.inv.indexOf(itemId);
    if(!npc||!item||inventoryIndex<0)return 'No puedes hacer esa transferencia.';
    if(isEnemy(npcName))return `${npcName} no acepta intercambios mientras siga enemistado contigo.`;
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npcName,npc):null;
    if(!mind)return 'No se pudo registrar la transferencia.';
    mind.inventory=Array.isArray(mind.inventory)?mind.inventory:[];
    const NPC_INV_CAP=16;
    if(mind.inventory.length>=NPC_INV_CAP)return `${npcName} no tiene espacio para guardar más artículos (${mind.inventory.length}/${NPC_INV_CAP}).`;
    const defaultValue=Math.max(1,Math.floor((Number(item.c)||1)*.65));
    const value=offeredPrice===undefined?defaultValue:Number(offeredPrice);
    if(mode!=='gift'&&mode!=='sell')return 'Tipo de transferencia no válido.';
    if(mode==='sell'&&offeredPrice!==undefined&&typeof NPC_SOCIAL!=='undefined'){
      const decision=NPC_SOCIAL.evaluateOffer(npc,itemId,value);
      if(!decision.accepted)return decision.reason;
    }
    if(mode==='sell'&&offeredPrice!==undefined&&typeof NPC_SOCIAL==='undefined'
      &&(!Number.isFinite(value)||value<1||Math.floor(value)!==value))return 'El precio debe ser un monto entero mayor que cero.';
    const available=typeof npcBankAvailable==='function'
      ?npcBankAvailable(npc):Math.max(0,Number(npc.L.m)||0);
    if(mode==='sell'&&(!Number.isFinite(npc.L.m)||npc.L.m<value||available<value))return `${npcName} no tiene suficiente dinero disponible para pagar $${value}.`;
    const transferredFresh=item.food&&item.perish
      ?(typeof takeFoodUnit==='function'?takeFoodUnit(itemId):(S.foodFresh&&Number.isFinite(S.foodFresh[itemId])?S.foodFresh[itemId]:100))
      :undefined;
    S.inv.splice(inventoryIndex,1);
    if(S.weapon===itemId&&!S.inv.includes(itemId))S.weapon='';
    mind.inventory.push(itemId);
    if(Number.isFinite(transferredFresh)){
      mind.foodUnits=mind.foodUnits&&typeof mind.foodUnits==='object'?mind.foodUnits:{};
      if(!Array.isArray(mind.foodUnits[itemId]))mind.foodUnits[itemId]=[];
      mind.foodUnits[itemId].push(transferredFresh);
      mind.foodUnits[itemId].sort((a,b)=>a-b);
    }
    if(mode==='sell'){
      npc.L.m-=value;
      mind.money=npc.L.m;
      S.m+=value;
      this.onPlayerAction('trade',npcName,`Vendiste ${item.n} a ${npcName} por $${value}.`);
    }else{
      this.onPlayerAction('gift_item',npcName,`Le regalaste ${item.n} a ${npcName}.`);
    }
    if(typeof NPC_MIND!=='undefined'){
      const memMeta=Number.isFinite(transferredFresh)?{itemId,fresh:transferredFresh}:{itemId};
      NPC_MIND.remember(mind,mode==='sell'?'compra':'regalo',`${mode==='sell'?'Compré':'Recibí'} ${item.n} ${mode==='sell'?'por $'+value:'como regalo'}.`,1,memMeta);
    }
    save();
    return mode==='sell'
      ?`Le vendiste ${item.n} a ${npcName} por $${value}.`
      :`${npcName} recibió ${item.n} como regalo.`;
  },

  barterWithNpc(npcName,playerItemId,npcItemId){
    const npc=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .find(actor=>actor&&actor.n===npcName&&actor.L&&actor.t!=='dog');
    const pItem=typeof ITEMS!=='undefined'?ITEMS[playerItemId]:null;
    const nItem=typeof ITEMS!=='undefined'?ITEMS[npcItemId]:null;
    if(!npc||!pItem||!nItem)return {ok:false,msg:'Trueque no válido.'};
    if(isEnemy(npcName))return {ok:false,msg:`${npcName} no acepta trueques mientras siga enemistado contigo.`};
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npcName,npc):null;
    if(!mind)return {ok:false,msg:'No se pudo iniciar el trueque.'};
    if(typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.seedInventory==='function')NPC_SOCIAL.seedInventory(npc,mind);
    mind.inventory=Array.isArray(mind.inventory)?mind.inventory:[];
    const pIdx=S.inv.indexOf(playerItemId);
    const nIdx=mind.inventory.indexOf(npcItemId);
    if(pIdx<0)return {ok:false,msg:`No llevas ${pItem.n} en tu mochila.`};
    if(nIdx<0)return {ok:false,msg:`${npcName} ya no tiene ${nItem.n} disponible.`};
    if(typeof invW==='function'&&typeof maxW==='function'){
      const nextW=+(invW()-(pItem.w||.5)+(nItem.w||.5)).toFixed(2);
      if(nextW>maxW()+.01)return {ok:false,msg:`Demasiado peso para recibir ${nItem.n} (${nextW}/${maxW()} kg).`};
    }
    const pVal=Math.max(1,Number(pItem.c)||1);
    const nVal=Math.max(1,Number(nItem.c)||1);
    const trust=typeof R==='function'?R(npcName):0;
    const npcWants=typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.wantsNpcItem==='function'&&NPC_SOCIAL.wantsNpcItem(npc,playerItemId);
    const minRatio=npcWants?.65:(trust>=15?.72:.85);
    if(pVal<nVal*minRatio){
      return {ok:false,msg:`${npcName}: «Tu ${pItem.n} ($${pVal}) vale menos que mi ${nItem.n} ($${nVal}). Ofréceme algo más equivalente.»`};
    }
    const pFresh=pItem.food&&pItem.perish
      ?(typeof takeFoodUnit==='function'?takeFoodUnit(playerItemId):(S.foodFresh&&Number.isFinite(S.foodFresh[playerItemId])?S.foodFresh[playerItemId]:100))
      :undefined;
    let nFresh=undefined;
    if(nItem.food&&nItem.perish){
      const npcUnits=mind.foodUnits&&Array.isArray(mind.foodUnits[npcItemId])?mind.foodUnits[npcItemId]:null;
      nFresh=npcUnits&&npcUnits.length?npcUnits.shift():100;
    }
    S.inv.splice(pIdx,1);
    mind.inventory.splice(nIdx,1);
    if(S.weapon===playerItemId&&!S.inv.includes(playerItemId))S.weapon='';
    S.inv.push(npcItemId);
    if(Number.isFinite(nFresh)&&typeof pushFoodUnit==='function')pushFoodUnit(npcItemId,nFresh);
    mind.inventory.push(playerItemId);
    if(Number.isFinite(pFresh)){
      mind.foodUnits=mind.foodUnits&&typeof mind.foodUnits==='object'?mind.foodUnits:{};
      if(!Array.isArray(mind.foodUnits[playerItemId]))mind.foodUnits[playerItemId]=[];
      mind.foodUnits[playerItemId].push(pFresh);
      mind.foodUnits[playerItemId].sort((a,b)=>a-b);
    }
    this.onPlayerAction('trade',npcName,`Hiciste trueque con ${npcName}: ${pItem.n} por ${nItem.n}.`);
    if(typeof NPC_MIND!=='undefined'){
      NPC_MIND.remember(mind,'trueque',`Cambié ${nItem.n} por ${pItem.n}.`,1,{gave:npcItemId,got:playerItemId,fresh:pFresh});
    }
    if(typeof save==='function')save();
    return {ok:true,msg:`🔄 Trueque completado con ${npcName}: entregaste ${pItem.n} y recibiste ${nItem.n}.`};
  },

  openBarterDlg(npcName){
    const npc=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .find(actor=>actor&&actor.n===npcName&&actor.L&&actor.t!=='dog');
    if(!npc)return 'Personaje no disponible para trueque.';
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npcName,npc):null;
    if(!mind)return 'No se pudo consultar el inventario.';
    if(typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.seedInventory==='function')NPC_SOCIAL.seedInventory(npc,mind);
    const npcItems=Array.from(new Set((mind.inventory||[]).filter(id=>ITEMS[id])));
    const playerItems=Array.from(new Set((S.inv||[]).filter(id=>ITEMS[id])));
    if(!npcItems.length)return `${npcName} no tiene objetos disponibles para trueque ahora mismo.`;
    if(!playerItems.length)return 'No llevas ningún objeto en tu mochila para ofrecer en trueque.';
    const pickNpc=npcItems.map(nid=>[`📦 Pedir ${ITEMS[nid].n} (~$${ITEMS[nid].c||1})`,()=>{
      const pickPlayer=playerItems.map(pid=>[`🤝 Ofrecer ${ITEMS[pid].n} (~$${ITEMS[pid].c||1})`,()=>this.barterWithNpc(npcName,pid,nid).msg]);
      show({n:`🔄 Trueque con ${npcName}`,o:()=>pickPlayer},`Elige qué entregar a cambio de ${ITEMS[nid].n}.`);
      return '';
    }]);
    show({n:`🔄 Trueque con ${npcName}`,o:()=>pickNpc},`Elige qué objeto de ${npcName} quieres intercambiar.`);
    return '';
  },

  openItemOffer(npcName,itemId,message,offeredPrice){
    const npc=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .find(actor=>actor&&actor.n===npcName&&actor.L&&actor.t!=='dog');
    const item=typeof ITEMS!=='undefined'?ITEMS[itemId]:null;
    if(!npc||!item)return 'No puedes hacer esa oferta.';
    NPC_ITEM_OFFER={npcName,itemId};
    const defaultValue=Math.max(1,Math.floor((Number(item.c)||1)*.65));
    const currencyScale=typeof PC_CURRENCY_SCALE==='number'?PC_CURRENCY_SCALE:1;
    const value=Number.isFinite(offeredPrice)?offeredPrice:defaultValue;
    const displayValue=Math.round(value*currencyScale);
    const feedback=message||`${npcName} decidirá según lo que necesita, su dinero y las alternativas que conoce.`;
    const html=`<div class="card"><h4><span>💱 Tu oferta a ${esc(npcName)}</span><span>${esc(item.n)}</span></h4>`
      +`<p>${esc(feedback)}</p>`
      +`<label class="kvi"><small>Precio que propones (PC$)</small><input id="npcOfferPrice" type="number" min="${currencyScale}" max="${99999*currencyScale}" step="${currencyScale}" value="${displayValue}" inputmode="numeric"></label>`
      +`<button class="web-cta" type="button" onclick="submitNpcItemOffer()">Proponer precio</button></div>`;
    show({n:`💱 Vender ${item.n}`,modal:1,hideCloseOption:1,o:()=>[]},
      feedback,html);
    return '';
  },

  // Vista direccional desde `from` hacia `to`
  relSide(from,to){
    const r=this.getRel(from,to);
    return r.a===from?r.aToB:r.bToA;
  },

  adjustRel(from,to,delta,newTag){
    const r=this.getRel(from,to);
    const side=r.a===from?r.aToB:r.bToA;
    const otherSide=r.a===from?r.bToA:r.aToB;
    Object.entries(delta||{}).forEach(([k,v])=>{
      if(typeof side[k]==='number'){
        const min=(k==='aff'||k==='trust'||k==='respect')?-100:0;
        side[k]=clamp(Math.round(side[k]+v),min,100);
      }
    });
    // Mantener afinidad sincronizada entre ambos sentidos en la relación con el Jugador
    // para que R(name), #npcRelCard, converse() y respondDeep() reflejen siempre el mismo vínculo.
    if((from==='Jugador'||to==='Jugador')&&delta&&typeof delta.aff==='number'&&delta.aff!==0){
      otherSide.aff=clamp(Math.round(otherSide.aff+delta.aff),-100,100);
    }
    if(newTag)r.tag=newTag;
    else this.recomputeTag(r);
    // Mantener los campos legados como proyección de la relación canónica.
    if(from==='Jugador'||to==='Jugador'){
      const other=from==='Jugador'?to:from;
      this.syncLegacyRelationship(other);
    }
    return r;
  },

  recomputeTag(r){
    const avgAff=(r.aToB.aff+r.bToA.aff)/2;
    const avgRiv=(r.aToB.rival+r.bToA.rival+r.aToB.resent+r.bToA.resent)/4;
    if(r.tag==='familia'||r.tag==='pareja'||r.tag==='expareja')return;
    if(avgRiv>=45||avgAff<=-35)r.tag='enemigo';
    else if(avgRiv>=22||avgAff<=-15)r.tag='rival';
    else if(avgAff>=45&&r.aToB.trust>=30&&r.bToA.trust>=30)r.tag='amigo';
    else if(r.aToB.know>=15||r.bToA.know>=15)r.tag='conocido';
  },

  // ---------- Descubrimiento Social Progresivo ----------
  getKnowledge(name){
    const l=this.ensure();
    if(!l.knowledge[name])l.knowledge[name]={level:0,revealed:[],misconceptions:[],lastTalkD:0};
    const kn=l.knowledge[name];
    if(!kn.conversation)kn.conversation={topics:{},pending:[],commitments:[],discussed:[],lastIntention:'',lastTopic:''};
    kn.conversation.pending=Array.isArray(kn.conversation.pending)?kn.conversation.pending:[];
    kn.conversation.commitments=Array.isArray(kn.conversation.commitments)?kn.conversation.commitments:[];
    kn.conversation.discussed=Array.isArray(kn.conversation.discussed)?kn.conversation.discussed:[];
    kn.conversation.topics=kn.conversation.topics&&typeof kn.conversation.topics==='object'?kn.conversation.topics:{};
    return kn;
  },

  canProgressSocial(name,kind,minutes){
    const knowledge=this.getKnowledge(name);
    const now=((S.d||1)-1)*1440+(S.t||0);
    knowledge.lastSocialProgress=knowledge.lastSocialProgress||{};
    const last=knowledge.lastSocialProgress[kind];
    if(Number.isFinite(last)&&now-last<(minutes||15))return false;
    knowledge.lastSocialProgress[kind]=now;
    if(typeof PLAYER_LIFE!=='undefined'){
      const points={saludo:4,conversación:15,escuchar:12}[kind];
      if(points)PLAYER_LIFE.gain(points,kind==='saludo'?0:4);
    }
    return true;
  },

  socialState(npc){
    const pr=this.profile(npc.n),rel=this.relSide(npc.n,'Jugador');
    const needs=npc.L||{};
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const hunger=Number.isFinite(needs.h)?needs.h:mind&&mind.needs.hambre;
    const energy=Number.isFinite(needs.e)?needs.e:mind&&mind.needs.sueno;
    const health=Number.isFinite(needs.hp)?needs.hp:mind&&mind.needs.salud;
    const social=Number.isFinite(needs.social)?needs.social:mind&&mind.needs.social;
    const recent=this.memoriesFor(npc.n,'Jugador').find(m=>(S.d||1)-m.d<=4&&m.importance>=3);
    const guarded=rel.aff<=-20||rel.resent>=25||rel.trust<=-25;
    const busy=!!npc.clerk&&S.t>=360&&S.t<1080;
    const pressure=health<40?'salud':energy<25?'cansancio':hunger<25?'hambre':social<25?'soledad':'';
    return {pr,rel,recent,guarded,busy,pressure};
  },

  listen(npc){
    const name=npc.n,state=this.socialState(npc);
    if(state.guarded)return `${name}: «Ahora mismo prefiero mantener distancia. Hay cosas pendientes entre nosotros.»`;
    if(!this.canProgressSocial(name,'escuchar',120))return `${name}: «Gracias por preguntar. Ya te conté cómo voy; hablamos luego.»`;
    const lines={
      salud:`No me he sentido bien. Necesito atenderme antes de seguir con todo esto.`,
      cansancio:`Estoy rendido/a. Dormir un poco me vendría mejor que otra vuelta por la isla.`,
      hambre:`No he comido bien hoy. Con el precio de las cosas, toca hacer cuentas.`,
      soledad:`Hace días que casi no hablo con nadie. Se agradece que te detengas.`,
      '':`Ando pensando en ${state.pr.aspiration.toLowerCase()}. Gracias por escuchar sin meter presión.`
    };
    this.adjustRel(name,'Jugador',{know:3,aff:state.busy?1:3,trust:state.busy?1:2});
    this.adjustRel('Jugador',name,{know:2});
    if(npc.L&&state.pressure==='soledad')npc.L.social=Math.min(100,npc.L.social+8);
    this.addMemory('escucha',[name,'Jugador'],`Escuchaste a ${name} cuando necesitaba hablar.`,2,25,[name,'Jugador']);
    this.revealClue(name,state.busy?3:6,'escucha');
    save();
    return `${name}: «${lines[state.pressure]}»`;
  },

  revealClue(name,amount,source){
    const kn=this.getKnowledge(name),pr=this.profile(name);
    kn.level=clamp(kn.level+(amount||8),0,100);
    kn.lastTalkD=S.d;
    const stages=[
      [10,'job',`Trabaja en: ${pr.job}`],
      [20,'music',`Le encanta escuchar ${pr.tastes.music}`],
      [30,'food',`Su comida favorita es ${pr.tastes.food}`],
      [40,'hobby',`En su tiempo libre disfruta: ${pr.tastes.hobby}`],
      [50,'dislikes',`No soporta: ${pr.tastes.dislikes}`],
      [62,'econ',`Situación económica: ${pr.econ}`],
      [74,'aspiration',`Su meta personal: ${pr.aspiration}`],
      [84,'romance',`Vida sentimental: ${pr.privateInfo.romance}`],
      [92,'secret',`Secreto personal: ${pr.privateInfo.secret}`]
    ];
    let newly=null;
    for(const [req,key,txt] of stages){
      if(key==='secret'&&this.relSide(name,'Jugador').trust<65)continue;
      if(kn.level>=req&&!kn.revealed.includes(key)){
        kn.revealed.push(key);
        newly={key,txt,source:source||'conversación'};
        break;
      }
    }
    // Posibilidad pequeña de malentendido si el conocimiento aún es bajo y viene de terceros
    if(source==='rumor'&&kn.level<45&&Math.random()<.35&&kn.misconceptions.length<2){
      const fake=`Alguien dijo que ${name} tiene problemas graves con el Consorcio (sin confirmar)`;
      if(!kn.misconceptions.includes(fake))kn.misconceptions.push(fake);
    }
    return newly;
  },

  // ---------- Memoria Social Persistente ----------
  addMemory(kind,participants,context,importance,emotion,knownBy){
    const l=this.ensure();
    const id=`mem_${S.d}_${l.memories.length}_${Math.floor(Math.random()*999)}`;
    const mem={
      id,d:S.d,kind,
      participants:Array.isArray(participants)?participants:[participants],
      context,importance:clamp(importance||2,1,5),
      emotion:clamp(emotion||0,-100,100),
      knownBy:Array.from(new Set(knownBy||participants))
    };
    l.memories.unshift(mem);
    // Retener recuerdos importantes: si excede 120, eliminar primero los de baja importancia y más antiguos
    if(l.memories.length>120){
      l.memories.sort((a,b)=>(b.importance*20+b.d)-(a.importance*20+a.d));
      l.memories=l.memories.slice(0,120);
      l.memories.sort((a,b)=>b.d-a.d);
    }
    return mem;
  },

  memoriesFor(npcName,withWho){
    const l=this.ensure();
    return l.memories.filter(m=>
      (m.participants.includes(npcName)||m.knownBy.includes(npcName))&&
      (!withWho||m.participants.includes(withWho))
    );
  },

  // ---------- Rumores Multi-salto y Reputación por Ámbitos ----------
  addRep(domain,delta){
    const l=this.ensure();
    if(typeof l.rep[domain]==='number')l.rep[domain]=clamp(Math.round(l.rep[domain]+delta),-100,100);
  },

  startRumor(origin,subject,truthText,sentiment,domain,initialKnowers){
    const l=this.ensure();
    const cleanTruth=String(truthText||'').trim();
    if(!cleanTruth)return null;
    const existing=l.rumors.find(r=>r&&r.truth===cleanTruth&&((S.d||1)-(r.d||1))<=2);
    if(existing){
      (initialKnowers||[]).forEach(k=>{if(k&&!existing.knownBy.includes(k))existing.knownBy.push(k)});
      return existing;
    }
    const knowers=Array.from(new Set([origin,...(initialKnowers||[])].filter(Boolean)));
    const rum={
      id:`rum_${S.d}_${Math.floor(Math.random()*9999)}`,
      d:S.d,origin,subject,truth:cleanTruth,currentText:cleanTruth,
      distortion:0,knownBy:knowers,hops:0,
      sentiment:sentiment||0,domain:domain||'barrio',
      confirmed:false
    };
    l.rumors.unshift(rum);
    l.rumors=l.rumors.slice(0,25);
    if(typeof ECO!=='undefined')ECO.addRumor(cleanTruth);
    return rum;
  },

  spreadRumor(npcName,text,opts){
    const o=opts||{};
    return this.startRumor(
      npcName||'Vecino',
      o.subject||'Barrio',
      text,
      o.sentiment||0,
      o.domain||'barrio',
      o.initialKnowers||[npcName]
    );
  },

  getKnownRumorsFor(npcName){
    if(!npcName)return [];
    const l=this.ensure();
    return (l.rumors||[]).filter(r=>r&&Array.isArray(r.knownBy)&&r.knownBy.includes(npcName));
  },

  propagateNearbyRumors(maxPairs){
    const l=this.ensure();
    if(!Array.isArray(l.rumors)||!l.rumors.length)return 0;
    const actors=[];
    if(typeof NP!=='undefined'&&Array.isArray(NP))actors.push(...NP);
    if(typeof AM!=='undefined'&&Array.isArray(AM))actors.push(...AM);
    const live=actors.filter(a=>a&&a.n&&a.vis!==0&&!a.gone&&a.t!=='dog'&&a.t!=='kid');
    if(live.length<2)return 0;
    let passed=0;
    const limit=maxPairs||3;
    for(let i=0;i<live.length&&passed<limit;i++){
      const a=live[i];
      const aFloor=String(a.floorId||a.interiorId||'exterior');
      const aAct=String(a.sAct||(a.L&&a.L.gl&&a.L.gl.act)||'').toLowerCase();
      if(aAct==='toilet'||aAct==='sleep'||aAct==='dormir'||/bano|baño|toilet/.test(aFloor))continue;
      const aRumors=l.rumors.filter(r=>r&&r.hops<5&&r.knownBy.length<16&&r.knownBy.includes(a.n));
      if(!aRumors.length)continue;
      const ax=a.px!==undefined?a.px:a.x,az=a.pz!==undefined?a.pz:a.z;
      for(let j=0;j<live.length&&passed<limit;j++){
        if(i===j)continue;
        const b=live[j];
        const bFloor=String(b.floorId||b.interiorId||'exterior');
        if(bFloor!==aFloor)continue;
        const bAct=String(b.sAct||(b.L&&b.L.gl&&b.L.gl.act)||'').toLowerCase();
        if(bAct==='toilet'||bAct==='sleep'||bAct==='dormir')continue;
        const bx=b.px!==undefined?b.px:b.x,bz=b.pz!==undefined?b.pz:b.z;
        if(Math.hypot(ax-bx,az-bz)>10)continue;
        const rum=aRumors.find(r=>!r.knownBy.includes(b.n));
        if(!rum)continue;
        rum.knownBy.push(b.n);
        rum.hops++;
        const pr=this.profile(a.n);
        if(pr&&pr.traits&&(pr.traits.gossip>=55||pr.traits.impulsive>=60)){
          rum.distortion=Math.min(3,(rum.distortion||0)+1);
          if(rum.distortion===1)rum.currentText=`Dicen por ahí que ${rum.truth.toLowerCase()} (y la cosa fue más seria).`;
          else if(rum.distortion>=2)rum.currentText=`¡Escándalo en el bloque! Aseguran que ${rum.truth.toLowerCase()} y medio barrio lo vio.`;
        }
        if(typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.getMind==='function'){
          try{
            const mind=NPC_MIND.getMind(b.n,b);
            if(mind){
              mind.knownFacts=Array.isArray(mind.knownFacts)?mind.knownFacts:[];
              if(!mind.knownFacts.some(f=>f&&f.rumorId===rum.id)){
                mind.knownFacts.unshift({topic:'rumor',rumorId:rum.id,text:rum.currentText,from:a.n,d:S.d||1});
                mind.knownFacts=mind.knownFacts.slice(0,12);
              }
            }
          }catch(_){}
        }
        passed++;
      }
    }
    return passed;
  },

  propagateRumors(){
    const l=this.ensure();
    const names=this.allNpcNames();
    l.rumors.forEach(rum=>{
      if(rum.hops>=5||rum.knownBy.length>=16)return;
      const spreaders=rum.knownBy.filter(nm=>{const pr=l.profiles[nm];return pr&&pr.traits.gossip>=35});
      const src=spreaders[0]||rum.knownBy[0];
      if(!src)return;
      // Buscar contactos conectados en rels o vecinos del barrio
      const candidates=Object.values(l.rels)
        .filter(r=>(r.a===src||r.b===src)&&r.tag!=='enemigo')
        .map(r=>r.a===src?r.b:r.a)
        .filter(nm=>nm!=='Jugador'&&!rum.knownBy.includes(nm));
      if(!candidates.length){
        const fb=names.find(nm=>!rum.knownBy.includes(nm));
        if(fb)candidates.push(fb);
      }
      const target=candidates[0];
      if(!target)return;
      rum.knownBy.push(target);
      rum.hops++;
      // Distorsión progresiva en cada salto
      const pr=this.profile(src);
      if(pr.traits.gossip>=55||pr.traits.impulsive>=60){
        rum.distortion=Math.min(3,rum.distortion+1);
        if(rum.distortion===1)rum.currentText=`Dicen por ahí que ${rum.truth.toLowerCase()} (y la cosa fue más seria).`;
        else if(rum.distortion>=2)rum.currentText=`¡Escándalo en el bloque! Aseguran que ${rum.truth.toLowerCase()} y medio barrio lo vio.`;
      }
      // Si el objetivo es activo en redes y el rumor lleva >=2 saltos, puede publicar indirecta
      const tpr=this.profile(target);
      if(rum.hops===2&&tpr.socialActivity>=40){
        this.createPost(target,'indirecta',`Hay gente en esta isla que hace cada cosa y cree que nadie se entera... 👀 #ChismeCero`,'#f59e0b','#ChismeCero',rum.id);
      }
      if(rum.subject==='Jugador'){
        this.addRep(rum.domain,rum.sentiment<0?-2:2);
      }
    });
  },

  // ---------- Red Social CeroRed ----------
  createPost(author,kind,text,visualCol,hashtag,refEvent){
    const l=this.ensure();
    const pr=author==='Jugador'?{avatarCol:'#2563eb',tastes:{music:'Caribe'}}:this.profile(author);
    const post={
      id:`p_${S.d}_${Math.floor(S.t)}_${Math.floor(Math.random()*9999)}`,
      author,d:S.d,h:Math.floor(S.t/60),kind:kind||'estado',
      text,visualTag:kind==='foto'?'📸 Foto publicada':kind==='logro'?'🎓 Logro verificado':kind==='promo'?'🏪 Promoción local':kind==='indirecta'?'👀 Indirecta':'💬 Estado',
      visualCol:visualCol||pr.avatarCol||'#0284c7',
      hashtag:hashtag||'#IslaCero',
      likes:[],comments:[],shares:0,refEvent:refEvent||''
    };
    l.posts.unshift(post);
    l.posts=l.posts.slice(0,60);
    return post;
  },

  createNpcPost(name){
    const pr=this.profile(name),r=Math.random();
    let kind='estado',text='',tag='#IslaCero',col=pr.avatarCol;
    if(r<.28){
      kind='foto';
      text=`Nada como disfrutar ${pr.tastes.food} hoy escuchando ${pr.tastes.music}. ¡Energía pa' seguir!`;
      tag='#SaboresDeCero';col='#ea580c';
    }else if(r<.52){
      kind='estado';
      text=`Mi gente, ¿hasta cuándo con ${pr.tastes.dislikes.toLowerCase()}? Aquí cada día se inventan algo nuevo.`;
      tag='#RealidadCero';col='#dc2626';
    }else if(r<.75&&/Rosa|Chino|Tito|Ernesto|Marcos|Sofi|Milagros|Eddy/i.test(name)){
      kind='promo';
      text=`Pasen hoy por ${pr.tastes.place}: atención de primera y precios justos pese al alza del Consorcio.`;
      tag='#ComercioLocal';col='#059669';
    }else{
      kind='foto';
      text=`Tarde de ${pr.tastes.hobby.toLowerCase()} cerca de ${pr.tastes.place}. El que sabe, sabe.`;
      tag='#VidaEnLaIsla';col='#7c3aed';
    }
    const post=this.createPost(name,kind,text,col,tag);
    // 1–2 NPCs relacionados reaccionan/comentan
    const l=this.ensure();
    const peers=Object.values(l.rels)
      .filter(rel=>(rel.a===name||rel.b===name)&&rel.tag!=='desconocido')
      .map(rel=>({who:rel.a===name?rel.b:rel.a,tag:rel.tag}));
    peers.slice(0,2).forEach(p=>{
      if(p.who==='Jugador')return;
      if(p.tag==='amigo'||p.tag==='familia'||p.tag==='compañero'){
        post.likes.push(p.who);
        post.comments.push({author:p.who,text:'¡Así mismo es! 🔥',d:S.d});
      }else if(p.tag==='rival'||p.tag==='enemigo'){
        post.comments.push({author:p.who,text:'Mucho bulto y poca acción...',d:S.d});
      }
    });
    return post;
  },

  // Publicación del jugador con reacciones coherentes de amigos, indiferentes y rivales
  playerPost(kind,customText,hashtag){
    const post=this.createPost('Jugador',kind,customText,'#2563eb',hashtag||'#IslaCero');
    const l=this.ensure();
    this.addRep('digital',kind==='logro'?5:2);
    const known=Object.keys(S.met||{}).filter(n=>l.profiles[n]);
    known.slice(0,6).forEach(nm=>{
      const rel=this.relSide(nm,'Jugador');
      const pr=this.profile(nm);
      if(rel.aff>=20||R(nm)>=20){
        post.likes.push(nm);
        const msgTxt=kind==='logro'?`¡Muchísimas felicidades! Se nota el esfuerzo real 👏`:kind==='promo'?`¡Éxito con eso! Paso pronto a apoyar 🙌`:`¡Durísimo! Saludos por ahí.`;
        post.comments.push({author:nm,text:msgTxt,d:S.d});
        this.adjustRel(nm,'Jugador',{admire:kind==='logro'?6:2,aff:2});
      }else if(rel.rival>=20||rel.aff<=-15||isEnemy(nm)){
        const envy=pr.traits.grudging>50?`Ahora cualquiera presume en redes... veremos cuánto dura.`:`Qué casualidad todo esto.`;
        post.comments.push({author:nm,text:envy,d:S.d});
        this.adjustRel(nm,'Jugador',{resent:3});
      }
    });
    save();
    return post;
  },

  // ---------- Portal de Noticias Diario Cero (basado en hechos confirmados del mundo) ----------
  publishArticle(cat,title,summary,refKey,meta){
    const l=this.ensure();
    if(refKey&&l.newsPortal.some(a=>a.refKey===refKey))return null;
    const m=meta||{};
    const art={
      id:`art_${S.d}_${l.newsPortal.length}`,
      d:S.d,
      cat:cat||'local',
      title,
      summary,
      refKey:refKey||'',
      confirmed:m.confirmed!==false,
      source:m.source||'world_state',
      eventId:m.eventId||''
    };
    l.newsPortal.unshift(art);
    l.newsPortal=l.newsPortal.slice(0,40);
    return art;
  },

  publishConfirmedNews(evt){
    if(!evt||!evt.title||!evt.verified)return null;
    if(!evt.refKey&&!evt.eventId)return null;
    return this.publishArticle(
      evt.cat||'local',
      evt.title,
      evt.summary||evt.title,
      evt.refKey||`ev_${evt.eventId}`,
      {confirmed:true,source:evt.source||'confirmed_event',eventId:evt.eventId||''}
    );
  },

  syncWorldNews(){
    const l=this.ensure();
    const badSecs=Object.entries(S.sectors||{}).filter(([,v])=>v.st!=='normal');
    if(badSecs.length>0){
      this.publishArticle('sucesos',`Averías eléctricas afectan ${badSecs.length} sector(es) de Isla Cero`,`Vecinos reportan cortes en ${badSecs.slice(0,3).map(([k])=>SEC_LABELS[k]||k).join(', ')}. El Consorcio promete brigadas sin fecha clara.`,`sec_${S.d}_${badSecs.length}`);
    }
    if(S.ev==='alza')this.publishArticle('economia',`Alza de precios golpea el bolsillo (Factor x${PM.toFixed(2)})`,`Comerciantes y consumidores debaten en CeroRed el nuevo ajuste del Consorcio Cero.`,`ev_alza_${S.d}`);
    else if(S.ev==='huelga')this.publishArticle('politica',`Huelga de transporte paraliza rutas principales`,`Choferes de guaguas y conchos exigen reducción de peajes; tarifas exprés se duplican.`,`ev_huelga_${S.d}`);
    else if(S.ev==='tormenta')this.publishArticle('sucesos',`Tormenta tropical afecta a República de Cero`,`Autoridades recomiendan resguardo bajo techo y precaución ante cables caídos.`,`ev_torm_${S.d}`);
    else if(S.ev==='redada')this.publishArticle('seguridad',`Operativo policial sorpresa en Distrito Central`,`La Policía Metropolitana instaló retenes y revisiones documentales.`,`ev_red_${S.d}`);

    if(S.biz&&S.biz.type){
      this.publishArticle('empresas',`Emprendimiento local: nuevo negocio dinamiza el sector`,`Vecinos comentan el movimiento comercial del emprendimiento (${S.biz.type}) en la isla.`,`biz_${S.biz.type}`);
    }
    if(S.edu&&S.edu.transcript&&S.edu.transcript.length){
      const lastT=S.edu.transcript[S.edu.transcript.length-1];
      this.publishArticle('cultura',`Graduación en ${lastT.inst}: nuevos profesionales certificados`,`Se emitieron folios verificados en ${lastT.title}, fortaleciendo la mano de obra local.`,`edu_${lastT.code}`);
    }
    if(S.city&&S.city.paper&&S.city.paper.length){
      const top=S.city.paper[0];
      this.publishArticle('local',`Evolución Urbana: ${top.replace(/^Día \d+ \([^)]+\): /,'')}`,`El desarrollo inmobiliario y comunitario sigue transformando el mapa de Isla Cero.`,`paper_${top.slice(0,32)}`);
    }
    // Cadena comercial emergente: si algún comercio tiene incidentes o caída en ECO
    if(S.eco&&S.eco.bizSec){
      Object.entries(S.eco.bizSec).forEach(([bId,bs])=>{
        if(bs.incidents>=1){
          const b=B.find(x=>x.int&&x.int.id===bId),nm=b?b.n:bId;
          this.publishConfirmedNews({
            verified:true,cat:'seguridad',source:'eco_biz',
            title:`Tensión comercial en ${nm} tras incidentes recientes`,
            summary:`La administración reforzó vigilancia y los clientes debaten en redes sobre la seguridad del local.`,
            refKey:`eco_biz_${bId}_${bs.incidents}`
          });
        }
      });
    }
    // Eventos confirmados de WORLD_NEXUS (cortes eléctricos, robos con pérdida confirmada, basura crítica)
    if(S.nexus&&Array.isArray(S.nexus.chainLog)){
      S.nexus.chainLog.slice(0,12).forEach(ev=>{
        if(!ev||!ev.id||!ev.signal)return;
        if(ev.signal==='security_drop'&&ev.data&&(ev.data.cashLoss>0||ev.data.stolen>0)){
          this.publishConfirmedNews({
            verified:true,cat:'seguridad',source:'world_nexus',eventId:ev.id,
            title:`Reporte confirmado: ${ev.summary}`,
            summary:`Autoridades y vecinos confirmaron el incidente en ${typeof DINFO!=='undefined'&&DINFO[ev.district]?DINFO[ev.district].n:ev.district}.`,
            refKey:`nx_${ev.id}`
          });
        }else if(ev.signal==='power_cut'){
          this.publishConfirmedNews({
            verified:true,cat:'sucesos',source:'world_nexus',eventId:ev.id,
            title:`Apagón confirmado en ${typeof DINFO!=='undefined'&&DINFO[ev.district]?DINFO[ev.district].n:ev.district}`,
            summary:`Se registró caída de suministro eléctrico en el distrito; brigadas evalúan la falla.`,
            refKey:`nx_${ev.id}`
          });
        }
      });
    }
    if(!l.newsPortal.length){
      this.publishArticle('nacional','República de Cero debate nuevos impuestos y servicios básicos','Mientras el gobierno promete modernización, los barrios exigen luz estable y agua diaria.',`init_nac_${S.d}`);
    }
    if(typeof DIALOGUE_WORLD!=='undefined')DIALOGUE_WORLD.syncNews(this);
  },

  // ---------- Mensajería Privada y Grupos (Cero-Chat estilo WhatsApp) ----------
  ensureThread(id,name,isGroup,members){
    const l=this.ensure();
    if(!l.chats[id]){
      l.chats[id]={id,name,isGroup:!!isGroup,members:members||[name],blocked:0,unread:0,msgs:[],lastD:S.d,lastT:S.t||480};
    }
    return l.chats[id];
  },

  threadIdFor(name){
    return `dm_${String(name||'contacto').trim()}`;
  },

  syncIncomingMsg(from,text){
    const l=this.ensure();
    const sender=String(from||'').trim();
    if(!sender||sender==='Jugador'||l.blocked.includes(sender))return null;
    const tid=this.threadIdFor(sender);
    const th=this.ensureThread(tid,sender,false,[sender]);
    if(th.blocked)return null;
    const last=th.msgs[th.msgs.length-1];
    if(last&&last.from===sender&&last.text===text&&last.d===S.d)return th;
    const hh=Math.floor((S.t||0)/60),mm=Math.floor((S.t||0)%60);
    th.msgs.push({from:sender,text,d:S.d,h:hh,m:mm});
    th.msgs=th.msgs.slice(-30);
    th.unread=(th.unread||0)+1;
    th.lastD=S.d;
    th.lastT=S.t||0;
    return th;
  },

  unreadTotal(){
    const l=this.ensure();
    return Object.values(l.chats||{}).reduce((acc,th)=>acc+(th&&!th.blocked?(Number(th.unread)||0):0),0);
  },

  startDirectChat(name){
    const clean=String(name||'').trim();
    if(!clean)return '';
    const tid=this.threadIdFor(clean);
    this.ensureThread(tid,clean,false,[clean]);
    this.openChatApp(tid);
    return '';
  },

  locateContact(name){
    const clean=String(name||'').trim();
    if(!clean)return false;
    let loc=null;
    if(typeof MD!=='undefined'&&typeof MD.resolveEntityCoords==='function'){
      loc=MD.resolveEntityCoords(clean,null);
    }
    if(!loc&&typeof NP!=='undefined'&&Array.isArray(NP)){
      const npc=NP.find(n=>n&&n.n===clean);
      if(npc&&Number.isFinite(npc.x)&&Number.isFinite(npc.z))loc={x:npc.x,z:npc.z,entity:npc.n};
    }
    if(loc&&Number.isFinite(loc.x)&&Number.isFinite(loc.z)){
      if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setPersonalRoute==='function'){
        NAV_HUD.setPersonalRoute({id:loc.placeId||`npc_${clean}`,placeId:loc.placeId||null,x:loc.x,z:loc.z,label:`💬 ${clean}`,entity:clean,kind:'gps'});
      }
      if(typeof toast==='function')toast(`📍 Ubicación de ${clean} marcada en el GPS.`);
      return true;
    }
    if(typeof toast==='function')toast(`No se pudo ubicar a ${clean} ahora mismo.`);
    return false;
  },

  receiveChat(threadId,from,text,isGroup,members){
    const l=this.ensure();
    if(l.blocked.includes(from))return null;
    const th=this.ensureThread(threadId,isGroup?threadId:from,isGroup,members||[from]);
    if(th.blocked)return null;
    const hh=Math.floor((S.t||0)/60),mm=Math.floor((S.t||0)%60);
    th.msgs.push({from,text,d:S.d,h:hh,m:mm});
    th.msgs=th.msgs.slice(-30);
    th.unread=(th.unread||0)+1;
    th.lastD=S.d;
    th.lastT=S.t||0;
    // Sincronizar notificación en bandeja general S.msgs sin bucle
    if(!isGroup&&typeof msg==='function')msg(from,text,{_fromChat:1});
    return th;
  },

  detectChatTopic(text,explicitTopic){
    if(explicitTopic)return explicitTopic;
    const s=String(text||'').toLowerCase();
    if(/misi[oó]n|pista|ayuda|trabajo|encargo|que hago|qué hago/.test(s))return 'mision';
    if(/d[oó]nde est[aá]s|ubicaci[oó]n|por d[oó]nde|en qu[eé] zona/.test(s))return 'ubicacion';
    if(/pr[eé]stamo|deuda|prestas|pagar/.test(s))return 'prestamo';
    if(/c[oó]mo te sientes|salud|enferm|cansad|hambre/.test(s))return 'salud';
    if(/salir|juntar|vernos|caf[eé]|birra|reuni|quedar|invit/.test(s))return 'invitar';
    if(/chisme|rumor|barrio|pasa|novedad|noticia/.test(s))return 'chisme';
    if(/perd[oó]n|disculp|lo siento|paz/.test(s))return 'disculpa';
    return 'charla';
  },

  activeMeetupWith(npcName){
    const l=this.ensure(),today=(typeof S!=='undefined'&&S.d)||1;
    return (l.meetups||[]).find(m=>m&&m.who===npcName&&m.status==='pendiente'&&(m.expiresDay||m.day)>=today)||null;
  },

  sendChat(threadId,text,topic){
    const l=this.ensure(),th=l.chats[threadId];
    if(!th)return 'Conversación no encontrada.';
    if(th.blocked)return 'Tienes bloqueada esta conversación.';
    const clean=String(text||'').trim().slice(0,180);
    if(!clean)return 'Escribe un mensaje antes de enviar.';
    const resolvedTopic=this.detectChatTopic(clean,topic);
    const hh=Math.floor((S.t||0)/60),mm=Math.floor((S.t||0)%60);
    th.msgs.push({from:'Jugador',text:clean,d:S.d,h:hh,m:mm,ticks:'✓✓'});
    th.msgs=th.msgs.slice(-30);
    th.lastD=S.d;
    th.lastT=S.t||0;
    // Calcular respuesta realista según personalidad/horario/relación
    const responder=th.isGroup?th.members[Math.floor(Math.random()*th.members.length)]:th.name;
    const pr=this.profile(responder);
    const rel=this.relSide(responder,'Jugador');
    const quickTopic=resolvedTopic==='mision'||resolvedTopic==='disculpa'||resolvedTopic==='ubicacion'||resolvedTopic==='prestamo';
    const delayMins=quickTopic?0:(rel.aff<=-20?180:(pr.traits.extro>55?10:45));
    th.pendingReply={who:responder,dueMin:(S.d*1440+(S.t||0))+delayMins,topic:resolvedTopic};
    if(!th.isGroup){
      this.getKnowledge(responder).lastTalkD=S.d;
      const gainAff=resolvedTopic==='disculpa'?5:(rel.aff<-20?0:2);
      const chatDelta={know:3,resent:resolvedTopic==='disculpa'?-8:0};
      if(typeof addR==='function'&&(rel.aff>-20||resolvedTopic==='disculpa')){
        this.adjustRel(responder,'Jugador',chatDelta);
        addR(responder,resolvedTopic==='disculpa'?3:1);
      }else{
        chatDelta.aff=gainAff;
        this.adjustRel(responder,'Jugador',chatDelta);
      }
      this.revealClue(responder,4,'chat');
    }
    if(delayMins===0)this.processPendingReplies();
    save();
    return delayMins===0?`${th.name} respondió al instante.`:delayMins<=15?`✓✓ Enviado a ${th.name} (en línea, responderá pronto).`:`✓✓ Enviado a ${th.name} (visto · responderá según su horario).`;
  },

  sendChatMoney(threadId,amount=15){
    const l=this.ensure(),th=l.chats[threadId];
    if(!th||th.isGroup)return 'Solo puedes transferir en chats privados.';
    if(th.blocked)return 'Desbloquea este contacto primero.';
    const amt=Math.max(5,Math.round(Number(amount)||15));
    if((S.m||0)<amt)return `Necesitas $${amt} en efectivo para transferir.`;
    S.m-=amt;
    const targetNpc=this.liveNpc(th.name);
    if(targetNpc&&targetNpc.L)targetNpc.L.m=(Number(targetNpc.L.m)||0)+amt;
    const hh=Math.floor((S.t||0)/60),mm=Math.floor((S.t||0)%60);
    th.msgs.push({from:'Jugador',text:`💸 Transferencia enviada: $${amt} («Para que te ayudes por ahí.»)`,d:S.d,h:hh,m:mm,ticks:'✓✓'});
    th.msgs=th.msgs.slice(-30);
    th.lastD=S.d;th.lastT=S.t||0;
    const firstToday=th.lastMoneyRelD!==S.d;
    th.lastMoneyRelD=S.d;
    if(firstToday){
      this.adjustRel(th.name,'Jugador',{trust:5,resent:-10});
      if(typeof addR==='function')addR(th.name,5);
      else this.adjustRel(th.name,'Jugador',{aff:5});
    }
    th.msgs.push({from:th.name,text:firstToday
      ?`«¡Wao, gracias por esos $${amt}! De verdad se agradece el detalle, cuenta conmigo.»`
      :`«Recibí los $${amt}, gracias. Ya me ayudaste hoy, no hacía falta mandar más.»`,d:S.d,h:hh,m:mm});
    if(firstToday&&typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(6,2);
    save();
    return firstToday?`💸 Enviaste $${amt} a ${th.name} (+5 confianza).`:`💸 Enviaste $${amt} a ${th.name} (acreditado; el bonus de confianza es 1 vez al día).`;
  },

  processPendingReplies(){
    const l=this.ensure(),nowAbs=S.d*1440+(S.t||0);
    Object.values(l.chats).forEach(th=>{
      if(!th.pendingReply||nowAbs<th.pendingReply.dueMin)return;
      const {who,topic}=th.pendingReply;
      th.pendingReply=null;
      const pr=this.profile(who),rel=this.relSide(who,'Jugador');
      const live=this.liveNpc(who);
      let reply='';
      if(topic==='mision'&&typeof MD!=='undefined'&&typeof MISSIONS!=='undefined'){
        const camp=MD.ensure();
        const actM=Object.keys(camp.active||{}).map(id=>MISSIONS[id]).find(m=>m&&m.giver===who);
        const availM=Object.values(MISSIONS).find(m=>m&&m.giver===who&&MD.canStart(m.id));
        if(actM){
          reply=MD.ready(actM.id)
            ?`«Ya tienes todo listo para «${actM.title}». Pásate a verme en persona para tomar la decisión.»`
            :`«Sobre «${actM.title}»: ${MD.objective(actM.id)}»`;
        }else if(availM){
          reply=`«Justo te iba a escribir por «${availM.title}». Pásate por ${MD.districtLabel(availM.district)} y hablamos cara a cara.»`;
        }else{
          reply=`«Por ahora no tengo encargos urgentes para ti, pero mantente atento al Diario y al Mapa.»`;
        }
      }else if(topic==='ubicacion'){
        if(live){
          const pos=typeof pp==='function'?pp(live):[live.px??live.x??0,live.pz??live.z??0];
          const dKey=typeof distAt==='function'?distAt(pos[0],pos[1]):'barrio';
          const dName=(typeof DINFO!=='undefined'&&DINFO[dKey]&&DINFO[dKey].n)||dKey;
          reply=`«Ahora mismo ando por ${dName}. Si quieres pasar, dale al botón 📍 GPS arriba y te sale mi ubicación.»`;
        }else{
          reply=`«Ando moviéndome por ${pr.tastes.place}; cuando me veas por la zona hablamos.»`;
        }
      }else if(topic==='prestamo'){
        const loan=typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.activeLoanWith==='function'?NPC_SOCIAL.activeLoanWith(who):null;
        if(loan){
          reply=loan.status==='overdue'
            ?`«Todavía me debes $${loan.remaining} (venció el día ${loan.dueDay}). Pásate en persona a saldar eso cuando puedas.»`
            :`«Recuerda que tenemos el préstamo de $${loan.remaining} pendiente (vence el día ${loan.dueDay}). Cuando quieras lo saldas en persona.»`;
        }else if(rel.aff>=18){
          reply=`«Si necesitas un préstamo de emergencia, búscame en persona y lo cuadramos según lo que tenga disponible.»`;
        }else{
          reply=`«De dinero prestado prefiero hablar cuando ya tengamos más confianza.»`;
        }
      }else if(topic==='salud'){
        const L=live&&live.L;
        if(L&&L.hp<45)reply=`«No me siento nada bien hoy; ando buscando cómo atenderme o un botiquín.»`;
        else if(L&&L.h<35)reply=`«Ando con bastante hambre y el turno todavía no termina.»`;
        else if(L&&L.thirst<35)reply=`«Con este calor me urge tomar agua fría.»`;
        else if(L&&L.e<30)reply=`«Estoy agotado/a hoy; deseando terminar para descansar.»`;
        else reply=`«Gracias por preguntar, voy aguantando bien el ritmo hoy. ¿Y tú cómo andas?»`;
      }else if(topic==='disculpa'){
        reply=rel.aff<=-15?`«Está bien, agradezco que escribas. Vamos despacio y a ver si arreglamos las cosas.»`:`«Tranquilo, aquí no pasa nada. Seguimos bien.»`;
      }else if(rel.aff<=-20||rel.resent>=35)reply=`Mira, ahora mismo no tengo ganas de hablar contigo.`;
      else if(topic==='invitar'){
        if(rel.aff>=15&&rel.trust>=10){
          const existing=this.activeMeetupWith(who);
          if(!existing){
            l.meetups.unshift({id:`meet_${S.d}_${who}`,who,place:pr.tastes.place,day:S.d||1,expiresDay:(S.d||1)+1,status:'pendiente'});
            l.meetups=l.meetups.slice(0,20);
          }
          reply=pr.traits.extro>45
            ?`¡Claro que sí! Me apunto. Quedamos por ${pr.tastes.place} — búscame en persona (puedes usar 📍 GPS) y compartimos.`
            :`Me viene bien despejarme. Quedamos por ${pr.tastes.place} antes de mañana; pásate a verme y conversamos.`;
        }else{
          reply=`Gracias por invitarme, pero prefiero que nos conozcamos mejor antes de quedar.`;
        }
      }else if(topic==='chisme'){
        const rum=l.rumors.find(r=>Array.isArray(r.knownBy)&&r.knownBy.includes(who));
        reply=rum&&pr.traits.gossip>=40&&rel.trust>=8?`Oye, no digas que fui yo, pero se comenta esto: ${rum.currentText}`:`Por ahora está tranquila la esquina, si escucho algo te escribo de una vez.`;
      }else{
        const charProf=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.getCharacterProfile==='function'?DIALOGUE_WORLD.getCharacterProfile(who):null;
        if(charProf&&!charProf.suffersCero){
          if(S.ev&&typeof DIALOGUE_WORLD.eventReactionFor==='function'){
            reply=`«${DIALOGUE_WORLD.eventReactionFor(who,S.ev)}»`;
          }else{
            reply=charProf.tier==='elite_politica'
              ?`«Agradezco su mensaje, ciudadano. Mi agenda oficial está completa; si tiene un asunto formal, tramítelo con Secretaría.»`
              :charProf.tier==='elite_corporativa'
                ?`«Recibido. Si se trata de un acuerdo o contrato de interés para Consorcio Cero, concrete su propuesta.»`
                :`«Recibido. Mantenga sus papeles en regla y evite novedades.»`;
          }
        }else if(live&&typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.line==='function'&&typeof NPC_MIND!=='undefined'){
          const rawLine=DIALOGUE_WORLD.line(live,'general');
          const m=String(rawLine).match(/«([\s\S]*?)»/);
          reply=m?m[1]:rawLine;
        }else if(S.ev&&typeof DIALOGUE_WORLD!=='undefined'&&DIALOGUE_WORLD.EVENTS&&DIALOGUE_WORLD.EVENTS[S.ev]){
          reply=DIALOGUE_WORLD.EVENTS[S.ev].lines[0];
        }else{
          const pool=[
            `Todo bien por aquí, escuchando un poco de ${pr.tastes.music}. ¿Cómo te va con tus planes en la isla?`,
            `Aquí en la lucha diaria con ${pr.job.toLowerCase()}. Cuando quieras pásate por ${pr.tastes.place} y conversamos.`,
            `Se me antoja ${pr.tastes.food.toLowerCase()} después del turno. ¿Cómo va tu día?`
          ];
          reply=pool[(S.d+(th.msgs.length||0))%pool.length];
        }
      }
      if(typeof PLAYER_LIFE!=='undefined'&&rel.aff>-20&&rel.resent<35)PLAYER_LIFE.gain(7,2);
      const hh=Math.floor((S.t||0)/60),mm=Math.floor((S.t||0)%60);
      th.msgs.push({from:who,text:reply,d:S.d,h:hh,m:mm});
      // En grupos vecinales, un segundo participante puede añadir una reacción breve al tema/evento
      if(th.isGroup&&Array.isArray(th.members)&&th.members.length>=2&&topic!=='disculpa'){
        const other=th.members.find(m=>m&&m!==who);
        if(other){
          const secondLine=S.ev&&typeof DIALOGUE_WORLD!=='undefined'&&DIALOGUE_WORLD.EVENTS&&DIALOGUE_WORLD.EVENTS[S.ev]
            ?`Confirmo por mi zona: ${DIALOGUE_WORLD.EVENTS[S.ev].lines[1]||DIALOGUE_WORLD.EVENTS[S.ev].lines[0]}`
            :`¡Así mismo! Cualquier novedad avisen por el grupo.`;
          th.msgs.push({from:other,text:secondLine,d:S.d,h:hh,m:mm});
        }
      }
      th.msgs=th.msgs.slice(-30);
      th.unread=(th.unread||0)+1;
      th.lastD=S.d;
      th.lastT=S.t||0;
    });
  },

  // ---------- Vida Social Autónoma (NPC ↔ NPC sin intervención del jugador) ----------
  autonomousSocialStep(){
    const l=this.ensure(),names=this.allNpcNames();
    const active=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .filter(n=>n&&n.n&&n.t!=='dog'&&n.vis&&!n.sleepTask&&n.L&&!(n.clerk&&n.L.gl));
    const nearbyPairs=[];
    for(let i=0;i<active.length;i++){
      for(let j=i+1;j<active.length;j++){
        const a=active[i],b=active[j],pa=typeof pp==='function'?pp(a):[a.x||0,a.z||0],
          pb=typeof pp==='function'?pp(b):[b.x||0,b.z||0];
        if(Math.hypot(pa[0]-pb[0],pa[1]-pb[1])<=10)nearbyPairs.push([a.n,b.n]);
      }
    }
    // 1. Amistad o cercanía espontánea entre dos vecinos con gustos/barrio afines
    for(let tries=0;tries<Math.min(4,nearbyPairs.length);tries++){
      if(!nearbyPairs.length)break;
      const [a,b]=nearbyPairs[Math.floor(Math.random()*nearbyPairs.length)];
      const pa=this.profile(a),pb=this.profile(b),rel=this.getRel(a,b);
      const compat=(pa.tastes.music===pb.tastes.music?25:0)+(pa.tastes.place===pb.tastes.place?20:0)+(pa.traits.warmth+pb.traits.warmth)/5;
      if(compat>=28&&rel.tag!=='enemigo'){
        this.adjustRel(a,b,{know:18,aff:16,trust:12});
        this.adjustRel(b,a,{know:18,aff:16,trust:12});
        if(rel.aToB.aff>=35){rel.tag='amigo'}
        this.addMemory('amistad',[a,b],`${a} y ${b} coincidieron en ${pa.tastes.place} y conectaron muy bien.`,2,35,[a,b]);
        break;
      }
    }
    // Las relaciones sentimentales cambian con la convivencia, incluso sin el jugador.
    if(nearbyPairs.length){
      const [a,b]=nearbyPairs[Math.floor(Math.random()*nearbyPairs.length)];
      const rel=this.getRel(a,b);
      const pa=this.profile(a),pb=this.profile(b);
      if(rel.tag==='pareja'){
        if(rel.aToB.aff<0||rel.bToA.aff<0||rel.aToB.resent>55||rel.bToA.resent>55){
          rel.tag='separados';
          this.addMemory('separacion',[a,b],`${a} y ${b} se separaron tras varios conflictos.`,3,-30,[a,b]);
        }else{
          this.adjustRel(a,b,{aff:2,trust:2});this.adjustRel(b,a,{aff:2,trust:2});
          rel.tag='pareja';
        }
      }else if(rel.tag!=='familia'&&rel.tag!=='enemigo'&&rel.tag!=='separados'&&
        rel.aToB.aff>=35&&rel.bToA.aff>=35&&pa.traits.warmth+pb.traits.warmth>=100){
        this.adjustRel(a,b,{attract:15});this.adjustRel(b,a,{attract:15});
        if(rel.aToB.attract>=45&&rel.bToA.attract>=45){
          rel.tag='pareja';
          this.addMemory('pareja',[a,b],`${a} y ${b} empezaron una relación.`,3,45,[a,b]);
        }
      }
    }
    // 2. Posible fricción o discusión entre dos NPCs (impulsivos o rivales)
    if(Math.random()<.55){
      const impulsivePairs=nearbyPairs.filter(([a,b])=>
        this.profile(a).traits.impulsive>=45&&this.profile(b).traits.impulsive>=45);
      if(impulsivePairs.length){
        const [a,b]=impulsivePairs[Math.floor(Math.random()*impulsivePairs.length)];
          const rel=this.getRel(a,b);
          if(rel.tag!=='familia'){
            this.adjustRel(a,b,{know:10,aff:-24,rival:22,resent:20});
            this.adjustRel(b,a,{know:10,aff:-24,rival:22,resent:20});
            this.addMemory('discusion',[a,b],`${a} y ${b} tuvieron una discusión fuerte en público.`,3,-55,[a,b]);
            this.startRumor(a,b,`${a} y ${b} discutieron fuerte frente a varios vecinos`, -1, 'barrio', [a,b]);
          }
      }
    }
    // 3. Publicaciones autónomas en CeroRed (2–3 NPCs activos por día)
    const activePosters=names.filter(n=>this.profile(n).socialActivity>=40);
    for(let i=0;i<2&&activePosters.length;i++){
      const nm=activePosters[Math.floor(Math.random()*activePosters.length)];
      this.createNpcPost(nm);
    }
    // 4. Un NPC toma iniciativa y escribe al jugador por Cero-Chat
    const known=Object.keys(S.met||{}).filter(n=>l.profiles[n]&&!l.blocked.includes(n));
    const starter=known.length?known[Math.floor(Math.random()*known.length)]:'Vecina Carmen';
    if(starter&&l.profiles[starter]&&Math.random()<.12){
      const pr=this.profile(starter),rel=this.relSide(starter,'Jugador');
      const opener=rel.aff>=20?`¡Ey! ¿Estás por casa o trabajando? Más tarde paso por ${pr.tastes.place} si quieres coincidir.`
        :rel.aff<=-15?`Oye, todavía tengo pendiente hablar contigo por lo que pasó.`
        :`Saludos vecino/a, ¿todo bien por el barrio? Si sabes de algún trabajito o chisme me avisas.`;
      this.receiveChat(`dm_${starter}`,starter,opener,false,[starter]);
    }
  },

  // ---------- Eventos del Jugador hacia la Sociedad ----------
  onPlayerAction(kind,npcName,context){
    const l=this.ensure();
    if(!npcName||npcName==='Jugador')return;
    if(typeof PLAYER_LIFE!=='undefined'&&(kind==='date'||kind==='hangout'))PLAYER_LIFE.gain(30,25);
    if(S.mask&&['argue','threat','fight','damage'].includes(kind)){
      this.addMemory('discusion',[npcName],`Enfrentamiento de ${npcName} con alguien de rostro cubierto.`,5,-80,[npcName]);
      save();
      return;
    }
    this.profile(npcName);
    this.getKnowledge(npcName).lastTalkD=S.d;
    if(kind==='help'||kind==='gift'||kind==='gift_item'){
      this.adjustRel(npcName,'Jugador',{know:8,aff:12,trust:10,respect:6});
      this.adjustRel('Jugador',npcName,{know:8,aff:8,trust:8});
      this.addMemory('favor',[npcName,'Jugador'],context||`Ayudaste a ${npcName} cuando lo necesitaba.`,4,65,[npcName,'Jugador']);
      this.revealClue(npcName,12,'favor');
      this.addRep('barrio',2);
    }else if(kind==='trade'){
      this.adjustRel(npcName,'Jugador',{know:2,aff:1});
      this.adjustRel('Jugador',npcName,{know:2,aff:1});
    }else if(kind==='apology'){
      const rel=this.getRel(npcName,'Jugador');
      rel.aToB.aff=Math.max(rel.aToB.aff,-9);
      rel.bToA.aff=Math.max(rel.bToA.aff,-9);
      rel.aToB.trust=Math.max(rel.aToB.trust,10);
      rel.bToA.trust=Math.max(rel.bToA.trust,10);
      rel.aToB.rival=rel.bToA.rival=0;
      rel.aToB.resent=rel.bToA.resent=0;
      rel.aToB.know=Math.max(rel.aToB.know,15);
      rel.bToA.know=Math.max(rel.bToA.know,15);
      this.recomputeTag(rel);
      this.syncLegacyRelationship(npcName);
      this.addMemory('reconciliacion',[npcName,'Jugador'],context||`Te disculpaste con ${npcName} y trataste de reparar la relación.`,3,35,[npcName,'Jugador']);
      this.addRep('barrio',1);
    }else if(kind==='greet'){
      const first=!S.met[npcName];
      this.adjustRel(npcName,'Jugador',{know:first?8:2,aff:first?4:1,trust:1});
      this.adjustRel('Jugador',npcName,{know:first?8:2,aff:first?4:1});
      S.met[npcName]=1;
      if(first){this.addRep('barrio',1);this.revealClue(npcName,8,'saludo')}
    }else if(kind==='argue'||kind==='threat'||kind==='fight'){
      this.adjustRel(npcName,'Jugador',{know:10,aff:-28,trust:-25,rival:26,resent:30});
      this.adjustRel('Jugador',npcName,{know:10,aff:-20,rival:20});
      this.addMemory('discusion',[npcName,'Jugador'],context||`Tuviste un enfrentamiento serio con ${npcName}.`,5,-80,[npcName,'Jugador']);
      this.startRumor(npcName,'Jugador',`Hubo una pelea/discusión seria entre ${npcName} y ${S.playerName||'Alex'}`, -1, 'barrio', [npcName]);
      this.addRep('barrio',-4);
    }else if(kind==='date'||kind==='hangout'){
      this.adjustRel(npcName,'Jugador',{know:14,aff:14,trust:10,attract:8});
      this.adjustRel('Jugador',npcName,{know:14,aff:12,trust:10});
      this.addMemory('salida',[npcName,'Jugador'],context||`Compartiste una salida memorable con ${npcName}.`,3,55,[npcName,'Jugador']);
      this.revealClue(npcName,18,'salida');
      this.addRep('amigos',3);
    }
    if(typeof NPC_MIND!=='undefined'){
      const npc=(typeof NP!=='undefined'?NP.find(n=>n.n===npcName):null)||(typeof AM!=='undefined'?AM.find(n=>n.n===npcName):null)||{n:npcName};
      const effect=(kind==='help'||kind==='gift'||kind==='gift_item'||kind==='date'||kind==='hangout'||kind==='apology')?'benefit':
        (kind==='fight'||kind==='damage')?'damage':
        (kind==='argue'||kind==='threat')?'harm':'neutral';
      const amount=(effect==='damage'?kind==='fight'?18:0:effect==='benefit'?1:0);
      let cameraOn=false;
      if(npc.bldId&&typeof camActive==='function')cameraOn=camActive(npc.bldId);
      NPC_MIND.recordPlayerAction(npcName,npc,{
        action:kind,
        effect,
        detail:context||`${kind==='help'||kind==='gift'?'La acción te benefició':effect==='harm'||effect==='damage'?'La acción te perjudicó':'Fue una acción neutral'}.`,
        amount,
        cameraRelevant:!!npc.bldId||cameraOn,
        cameraOn
      });
    }
    save();
  },

  socialAbsenceTick(){
    const l=this.ensure();
    Object.entries(l.knowledge).forEach(([name,kn])=>{
      if(!kn.lastTalkD||!S.met?.[name]||l.blocked.includes(name))return;
      const days=S.d-kn.lastTalkD;
      if(days<7)return;
      const rel=this.relSide(name,'Jugador');
      if(rel.aff<25||rel.trust<15)return;
      if(!kn.lastCheckinD||S.d-kn.lastCheckinD>=14){
        this.receiveChat(`dm_${name}`,name,'Hace días que no sé de ti. ¿Todo bien por ahí?',false,[name]);
        kn.lastCheckinD=S.d;
      }
      if(days%14===0&&kn.lastAbsenceDecayD!==S.d){
        this.adjustRel(name,'Jugador',{aff:-2,trust:-1});
        kn.lastAbsenceDecayD=S.d;
      }
    });
  },

  // ---------- Conversación Contextual No Repetitiva ----------
  converse(npc,topic){
    const name=npc.n,pr=this.profile(name),kn=this.getKnowledge(name);
    const conversation=kn.conversation;
    const requestedTopic=topic&&typeof topic==='string'?topic:'general';
    const validTopic=['barrio','trabajo','musica','comida','familia','planes','noticias','objetos'].includes(requestedTopic)?requestedTopic:'general';
    conversation.lastTopic=validTopic;
    conversation.topics[validTopic]=(conversation.topics[validTopic]||0)+1;
    if(!conversation.discussed.includes(validTopic))conversation.discussed.push(validTopic);
    conversation.discussed=conversation.discussed.slice(-12);
    const state=this.socialState(npc),rel=state.rel;
    const mems=this.memoriesFor(name,'Jugador');
    const position=typeof pp==='function'?pp(npc):[npc.x||0,npc.z||0];
    const district=DINFO[distAt(position[0],position[1])]?.n||'la isla';
    const hour=S.t/60;
    const greet=hour<12?'Buen día':hour<19?'Buenas tardes':'Buenas noches';
    const selectedTopic=validTopic;
    const knownRumor=this.ensure().rumors.find(r=>Array.isArray(r.knownBy)&&r.knownBy.includes(name));

    if(state.guarded){
      return `${name}: «No estoy listo/a para hablar como si nada. Si quieres arreglar las cosas, empieza por lo que pasó entre nosotros.»`;
    }
    if(state.busy&&selectedTopic==='general')return `${name}: «Estoy trabajando ahora. Pregúntame algo concreto y te respondo en un momento.»`;

    const canProgress=this.canProgressSocial(name,'conversación',15);
    let clue=null;
    if(canProgress){
      S.met[name]=1;
      const image=typeof PLAYER_LIFE!=='undefined'&&!S.mask?PLAYER_LIFE.image():null;
      const impression=image?(image.care<35?-1:image.score>=65&&image.care>=65?1:0):0;
      const gain=state.busy?2:6;
      this.adjustRel(name,'Jugador',{know:gain,aff:state.busy?0:2+impression,trust:state.busy?0:1});
      this.adjustRel('Jugador',name,{know:gain});
      clue=this.revealClue(name,state.busy?3:8,'conversación');
    }

    const contextual=[];
    if(typeof NPC_MIND!=='undefined'){
      const line=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.line(npc,selectedTopic):NPC_MIND.contextualDialogue(npc);
      if(line){
        const start=line.indexOf('«'),end=line.lastIndexOf('»');
        contextual.push(start>=0&&end>start?line.slice(start+1,end):line);
      }
    }
    if(state.recent){
      const memory=state.recent;
      if(memory.emotion>20)contextual.push(`Todavía me acuerdo de cuando me echaste la mano (${memory.context}). Eso no se olvida.`);
      else if(memory.emotion<-20)contextual.push(`No creas que olvidé lo que pasó: ${memory.context}.`);
    }

    const style=pr.speech==='formal y medido'
      ?'Buenas, ¿cómo marcha todo?'
      :pr.speech==='cortante y reservado'
        ?'Dime, ¿qué lo qué?'
        :pr.traits.humor>=75
          ?'¡Qué lo qué! ¿Y ese coro?'
          :pr.traits.warmth>=75
            ?'¡Dime, qué bueno verte!'
            :'Oye, ¿cómo va la cosa?';
    const responses={
      barrio:[
        `${style} Por ${district} la gente está fajada, pero siempre aparece quien resuelva. ¿Qué se comenta por tu lado?`,
        `La vuelta por ${district} sigue igual: mucho movimiento y poco descanso. Hay que apoyarse entre vecinos, ¿tú sabes?`
      ],
      trabajo:[
        `${style} Yo ando en lo mío como ${pr.job.toLowerCase()}. La cosa es trabajar y que el dinero rinda, porque todo está caro.`,
        `Aquí uno se busca la vuelta con ${pr.job.toLowerCase()}. Si sale un turno bueno, hay que aprovecharlo; no se puede vivir de bulto.`
      ],
      musica:[
        `${style} Ponme ${pr.tastes.music} y ya cambia el ambiente. Si se arma un coro tranquilo, me apunto.`,
        `Cuando termino lo mío, me despejo con ${pr.tastes.music.toLowerCase()} y ${pr.tastes.hobby.toLowerCase()}. Un chin de música ayuda pila.`
      ],
      comida:[
        `${style} A mí me gusta ${pr.tastes.food.toLowerCase()}. Con buen sazón y una fría, uno queda jevi.`,
        `Si aparece ${pr.tastes.food.toLowerCase()}, guarda un chin pa' mí. En esta isla siempre hay alguien inventando algo rico.`
      ],
      familia:[
        rel.trust>=25&&rel.know>=30
          ?`${style} La familia y la gente cercana son quienes aparecen cuando la cosa se pone fea. Yo trato de cuidar ese vínculo.`
          :`${style} La familia es un tema serio; prefiero coger confianza antes de hablar mucho de eso. ¿Y tú, tienes gente cerca?`,
        rel.trust>=25&&rel.know>=30
          ?`Uno aprende a valorar a los suyos, aunque a veces haya diferencias. Lo importante es hablar claro y no dejar que el orgullo mande.`
          :`Hay cosas personales que no se cuentan de una vez, tú sabes. Vamos hablando y después habrá más confianza.`
      ],
      planes:[
        rel.trust>=20&&rel.know>=20
          ?`${style} Si todo sale bien, quiero ${pr.aspiration.toLowerCase()}. Paso a paso, sin vender sueños de humo.`
          :`${style} Uno siempre tiene sus planes, pero primero hay que resolver el día a día. ¿Qué te gustaría lograr a ti?`,
        rel.trust>=20&&rel.know>=20?`A mí me gustaría ${pr.aspiration.toLowerCase()}. Está difícil, pero quedándose quieto no se llega a ningún lado.`:`Tengo planes, pero todavía prefiero guardármelos.`
      ]
    };

    let lines;
    if(selectedTopic==='general'){
      lines=contextual.slice();
      if(kn.level<20)lines.push(`${greet}, vecino/a. Por aquí en ${district} todo el mundo anda corriendo.`);
      else if(kn.level<50)lines.push(`${style} A mí me despeja la mente ${pr.tastes.hobby.toLowerCase()} y escuchar ${pr.tastes.music}.`);
      else if(kn.level<80||rel.trust<45)lines.push(`${style} Me gusta ${pr.tastes.hobby.toLowerCase()}. Con el trabajo, cada día trae lo suyo.`);
      else if(rel.trust>=65&&kn.level>=92)lines.push(`${style} Entre tú y yo, sin que salga de aquí: ${pr.privateInfo.secret}. Confío en que lo guardes.`);
      else lines.push(`${style} Mi meta es ${pr.aspiration.toLowerCase()}. Voy paso a paso.`);
      if(knownRumor&&pr.traits.gossip>=50&&rel.trust>=10)lines.push(`Por cierto, escuché esto, aunque no sé si es cierto: ${knownRumor.currentText}`);
    }else{
      lines=contextual.slice();
      lines.push(...(responses[selectedTopic]||[]));
      if(selectedTopic==='trabajo'&&rel.trust>=20)lines.push(`Te hablo claro: ${pr.econ}. Uno hace malabares pa' que alcance.`);
      if(selectedTopic==='planes'&&rel.trust>=40&&rel.know>=30)lines.push(`No te voy a vender sueños: ${pr.aspiration}. Ojalá se dé, pero hay que meter mano.`);
    }

    if(state.pressure){
      const concern={salud:'No me siento bien hoy; primero tengo que atender mi salud.',cansancio:'Estoy agotado/a. Hablamos mejor cuando haya descansado.',hambre:'Ahora mismo tengo la cabeza en conseguir algo de comer.',soledad:'Me alegra que alguien se haya detenido a conversar.'};
      lines.unshift(concern[state.pressure]);
    }

    const pendingCommitment=(conversation.commitments||[]).find(c=>c&&c.status==='pendiente'&&c.day<(S.d||1));
    if(pendingCommitment){
      contextual.push(`Me acordé de que quedamos pendientes con lo de ${pendingCommitment.concern||pendingCommitment.topic}. ¿Pudiste ver algo de eso?`);
    }

    kn.lastReplies=kn.lastReplies||{};
    const history=Array.isArray(kn.lastReplies[selectedTopic])?kn.lastReplies[selectedTopic]:[];
    const freshLines=lines.filter(line=>!history.includes(line));
    const candidates=freshLines.length?freshLines:lines;
    const freshContextual=freshLines.find(line=>contextual.includes(line));
    const response=state.pressure&&candidates.includes(lines[0])
      ?lines[0]
      :(typeof DIALOGUE_WORLD!=='undefined'&&freshContextual)
        ?freshContextual
        :candidates[Math.floor(Math.random()*candidates.length)];
    kn.lastReplies[selectedTopic]=history.concat(response).slice(-2);
    save();
    const topicLabel=selectedTopic==='general'?'':` · ${selectedTopic==='musica'?'música':selectedTopic}`;
    return `${name} (${this.getRel(name,'Jugador').tag} · Conocimiento ${kn.level}%${topicLabel}):\n«${response}»${clue?`\n\n🔍 Descubriste sobre ${name}: ${clue.txt}.`:''}`;
  },

  deepTopics(npc){
    if(!npc||typeof DIALOGUE_WORLD==='undefined'||typeof DIALOGUE_WORLD.contextualTopics!=='function')return [];
    return DIALOGUE_WORLD.contextualTopics(npc);
  },

  recordConversationIntention(npc,intention,topic){
    if(!npc)return null;
    const kn=this.getKnowledge(npc.n);
    kn.conversation.lastIntention=intention||'conocer';
    kn.conversation.lastTopic=topic||kn.conversation.lastTopic||'general';
    return kn.conversation;
  },

  conversationAvailability(npc){
    if(!npc||!npc.n||npc.gone||npc.dead)return{ok:false,reason:'Este personaje no está disponible ahora.'};
    if(npc.vis===0)return{ok:false,reason:'El NPC no está visible ni disponible para conversar.'};
    if(npc.at&&npc.at>tm&&(npc.aa==='down'||npc.aa==='fall'))return{ok:false,reason:`${npc.n} está atendiendo una emergencia y no puede hablar ahora.`};
    const state=this.socialState(npc);
    if(state.pressure==='salud'||state.pressure==='cansancio'||state.pressure==='hambre'){
      const inv=Array.isArray(S&&S.inv)?S.inv:[];
      const canHelpNow=(state.pressure==='salud'&&inv.includes('botiquin'))
        ||(state.pressure==='hambre'&&inv.some(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].food));
      if(canHelpNow){
        return{ok:true,short:true,urgentHelp:state.pressure,reason:`${npc.n} necesita ayuda urgente (${state.pressure}), pero llevas algo para ayudarle.`};
      }
      return{ok:false,reason:`${npc.n} necesita atender una necesidad crítica antes de conversar.`};
    }
    if(npc.clerk&&S.t>=360&&S.t<1080)return{ok:true,reason:'El NPC está trabajando y puede hablar poco tiempo.',short:true};
    return{ok:true,reason:'Disponible para conversar.',short:false};
  },

  expireOverdueCommitments(npcName){
    const kn=this.getKnowledge(npcName),conversation=kn.conversation;
    const today=(typeof S!=='undefined'&&S.d)||1;
    let expired=0;
    (conversation.commitments||[]).forEach(c=>{
      if(!c||c.status!=='pendiente')return;
      const due=Number.isFinite(c.dueDay)?c.dueDay:((c.day||1)+3);
      if(today>due){
        c.status='incumplida';
        c.expiredDay=today;
        expired++;
        this.adjustRel(npcName,'Jugador',{aff:-3,trust:-5,resent:6});
        this.addMemory('promesa_incumplida',[npcName,'Jugador'],`No cumpliste a tiempo la promesa con ${npcName} (${c.concern||c.topic}).`,-4,65,[npcName,'Jugador']);
      }
    });
    return expired;
  },

  canFulfillCommitment(npc,commitment){
    if(!commitment||commitment.status!=='pendiente')return{ok:false,reason:'No hay compromiso pendiente.'};
    const inv=Array.isArray(S&&S.inv)?S.inv:[];
    if(commitment.needsItem==='food'){
      const hasFood=inv.some(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].food);
      return hasFood?{ok:true}:{ok:false,reason:'Necesitas llevar comida en tu inventario para cumplir esta promesa.'};
    }
    if(commitment.needsItem==='water'){
      return inv.includes('agua')?{ok:true}:{ok:false,reason:'Necesitas llevar agua en tu inventario para cumplir esta promesa.'};
    }
    if(commitment.needsItem==='med'){
      return inv.includes('botiquin')?{ok:true}:{ok:false,reason:'Necesitas llevar un botiquín en tu inventario para cumplir esta promesa.'};
    }
    const today=(typeof S!=='undefined'&&S.d)||1;
    if(today<=(commitment.day||1)){
      return{ok:false,reason:'Acabas de hacer esta promesa hoy; vuelve otro día después de gestionarlo.'};
    }
    return{ok:true};
  },

  deepOptions(npc,topic){
    if(typeof DIALOGUE_WORLD==='undefined'||typeof DIALOGUE_WORLD.contextualTopics!=='function')return[];
    const kn=this.getKnowledge(npc.n),conversation=kn.conversation;
    const session=conversation.session||{turns:[],commitments:[]};
    const current=topic||session.topic||conversation.lastTopic||'general';
    const rel=this.relSide(npc.n,'Jugador');
    const state=this.socialState(npc);
    const options=[];
    const contextTopics=DIALOGUE_WORLD.contextualTopics(npc);
    const selected=contextTopics.find(item=>item.id===current)||contextTopics[0];
    const turns=Array.isArray(session.turns)?session.turns:[];
    const turnsOnTopic=turns.filter(t=>t&&t.topic===current).length;
    const lastTurn=turns.length?turns[turns.length-1]:null;
    const lastIntention=lastTurn&&lastTurn.intention||'';
    const usedIntentions=new Set(turns.map(t=>t&&t.intention).filter(Boolean));
    const topicClean=selected?selected.label.replace(/^Hablar de |^Preguntar por /,''):'el tema';
    const pendingCommitment=(conversation.commitments||[]).find(c=>c&&c.status==='pendiente');
    const signals=typeof DIALOGUE_WORLD.dialogueSignals==='function'
      ?DIALOGUE_WORLD.dialogueSignals(npc,lastTurn&&lastTurn.response||'',current,session)
      :{askedQuestion:false,questionKind:null,mentionedNeed:null,mentionedPlace:null,mentionedPerson:null,canIntroduce:null};
    const inv=Array.isArray(S&&S.inv)?S.inv:[];
    const hasWater=inv.includes('agua');
    const hasFood=inv.some(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].food);
    const hasMed=inv.includes('botiquin');
    const isEnemyNpc=typeof isEnemy==='function'?isEnemy(npc.n):(rel.resent>=35||rel.aff<=-25);
    const isAllyNpc=typeof isAlly==='function'?isAlly(npc.n):false;
    const relScore=typeof R==='function'?R(npc.n):Math.round((rel.aff||0)+(rel.trust||0)/2);

    const pendingMeetup=this.activeMeetupWith(npc.n);
    if(pendingMeetup){
      options.push({
        label:`🍻 Cumplir quedada (${pendingMeetup.place})`,
        intention:'cumplir_quedada',
        topic:current,
        reason:'Quedaste por Cero-Chat en encontrarte con esta persona.',
        priority:97,
        kind:'social',
        cls:'pri'
      });
    }
    if(pendingCommitment&&this.canFulfillCommitment(npc,pendingCommitment).ok){
      options.push({label:`✅ Cumplir promesa (${pendingCommitment.concern||pendingCommitment.topic})`,intention:'cumplir_promesa',topic:pendingCommitment.topic||current,reason:'Hay un compromiso previo pendiente que ya puedes cumplir con este personaje.',priority:100,kind:'action',cls:'pri'});
    }
    if(typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.activeLoanWith==='function'){
      const activeLoan=NPC_SOCIAL.activeLoanWith(npc.n);
      if(activeLoan){
        const canPay=(Number(S&&S.m)||0)>0;
        options.push({
          label:canPay?`💵 ${Number(S&&S.m)>=activeLoan.remaining?'Saldar':'Abonar'} préstamo ($${activeLoan.remaining})`:`💵 Hablar del préstamo ($${activeLoan.remaining})`,
          intention:'pagar_prestamo',
          topic:current,
          reason:activeLoan.status==='overdue'?'Tienes un préstamo vencido con este personaje.':'Tienes un préstamo pendiente con este personaje.',
          priority:activeLoan.status==='overdue'?99:91,
          kind:'social',
          cls:'pri'
        });
      }else if((Number(S&&S.m)||0)<25&&relScore>=18&&!isEnemyNpc&&!usedIntentions.has('pedir_prestamo')&&npc.L&&(Number(npc.L.m)||0)>=15){
        options.push({
          label:'💵 Pedir dinero prestado',
          intention:'pedir_prestamo',
          topic:current,
          reason:'Andas corto de efectivo y tienes suficiente confianza para pedirle un préstamo.',
          priority:70,
          kind:'social'
        });
      }
    }
    if(signals.mentionedNeed==='agua'&&hasWater&&!usedIntentions.has('ayudar_agua')){
      options.push({label:'💧 Compartir agua ahora',intention:'ayudar_agua',topic:current,reason:'El NPC expresó necesidad de agua y llevas una en tu inventario.',priority:95,kind:'action',cls:'pri'});
    }else if(signals.mentionedNeed==='comida'&&hasFood&&!usedIntentions.has('ayudar_comida')){
      options.push({label:'🍽️ Compartir comida ahora',intention:'ayudar_comida',topic:current,reason:'El NPC expresó hambre y llevas comida en tu inventario.',priority:95,kind:'action',cls:'pri'});
    }else if(signals.mentionedNeed==='salud'&&hasMed&&!usedIntentions.has('ayudar_salud')){
      options.push({label:'🩹 Ofrecer botiquín ahora',intention:'ayudar_salud',topic:current,reason:'El NPC necesita atención de salud y llevas un botiquín.',priority:96,kind:'action',cls:'pri'});
    }
    if(signals.askedQuestion&&lastIntention!=='responder_pregunta'&&lastIntention!=='coincidir'){
      const qMap={
        how_are_you:{label:'🗣️ Contar cómo va mi día',intention:'responder_pregunta',reason:'El NPC acaba de preguntarte cómo estás o cómo va tu jornada.'},
        opinion:{label:'👍 Coincidir y respaldar',intention:'coincidir',reason:'El NPC pidió tu opinión sobre lo que ocurre.'},
        goal:{label:'🧭 Compartir mi meta',intention:'responder_pregunta',reason:'El NPC te preguntó por tus planes o metas.'},
        place:{label:'📍 Contar dónde resuelvo',intention:'responder_pregunta',reason:'El NPC te preguntó por tus lugares habituales.'},
        leisure:{label:'🎵 Contar cómo desconecto',intention:'responder_pregunta',reason:'El NPC te preguntó cómo te despejas.'},
        general:{label:'🗣️ Responder a su pregunta',intention:'responder_pregunta',reason:'El NPC dejó una pregunta abierta en la conversación.'}
      };
      const replyOpt=qMap[signals.questionKind]||qMap.general;
      options.push({label:replyOpt.label,intention:replyOpt.intention,topic:current,reason:replyOpt.reason,priority:89,kind:'spoken',cls:'pri',meta:{questionKind:signals.questionKind||'general'}});
    }
    if(selected){
      options.push({
        label:turnsOnTopic>=1?`💬 Profundizar en ${topicClean}`:`💬 Preguntar sobre ${topicClean}`,
        intention:turnsOnTopic>=1?'profundizar':'informarse',
        topic:selected.id,
        reason:selected.reason,
        priority:turnsOnTopic>=3?52:turnsOnTopic>=1?80:84,
        kind:'spoken',
        cls:'pri'
      });
    }
    if(state.pressure||(npc.L&&npc.L.h<50)||session.mood==='preocupación'||session.mood==='frustración'||session.mood==='cansancio'){
      options.push({label:'👂 Escuchar cómo se siente',intention:'escuchar',topic:current,reason:'El estado emocional o necesidad del NPC justifica escucharlo.',priority:86,kind:'spoken'});
    }
    if(rel.resent>=15||rel.aff<=-10||session.mood==='enojo'||session.mood==='tenso'){
      options.push({label:'🕊️ Disculparse por lo ocurrido',intention:'disculparse',topic:'general',reason:'Hay una tensión social real registrada.',priority:90,kind:'social',cls:'pri'});
    }
    const shareInfo=typeof DIALOGUE_WORLD.shareableInfo==='function'?DIALOGUE_WORLD.shareableInfo(npc):null;
    if(shareInfo){
      options.push({label:`📢 ${shareInfo.label}`,intention:'compartir',topic:current,reason:'El jugador tiene información real que el NPC aún no conoce.',priority:82,kind:'spoken'});
    }else{
      options.push({label:'📢 Compartir información',intention:'compartir',topic:current,reason:'El jugador puede contrastar lo que sabe del distrito.',priority:40,kind:'spoken'});
    }
    if(signals.mentionedPlace&&!usedIntentions.has('preguntar_lugar')){
      options.push({label:`📍 Preguntar por ${signals.mentionedPlace.n}`,intention:'preguntar_lugar',topic:current,reason:`El NPC conoce ${signals.mentionedPlace.n} y puede darte referencias reales.`,priority:78,kind:'spoken',meta:{placeId:signals.mentionedPlace.id,placeName:signals.mentionedPlace.n}});
    }
    if(signals.mentionedPerson&&!usedIntentions.has('preguntar_persona')){
      options.push({label:`👤 Preguntar por ${signals.mentionedPerson.n}`,intention:'preguntar_persona',topic:current,reason:`El NPC tiene relación registrada con ${signals.mentionedPerson.n}.`,priority:76,kind:'spoken',meta:{personName:signals.mentionedPerson.n}});
    }
    if((rel.trust>=10||rel.aff>=12)&&!usedIntentions.has('pedir_dato')){
      options.push({label:'💡 Pedir un dato del barrio',intention:'pedir_dato',topic:current,reason:'Existe confianza inicial para pedir un consejo práctico sobre la zona.',priority:72,kind:'spoken'});
    }
    if(relScore>=35&&!isAllyNpc&&!isEnemyNpc&&!usedIntentions.has('proponer_aliado')){
      options.push({label:'🤝 Proponer ser Pana / Aliado',intention:'proponer_aliado',topic:current,reason:'La relación alcanzó el nivel necesario para formar una alianza real.',priority:88,kind:'social',cls:'pri'});
    }
    const refDays=S&&S.st&&S.st.npcRefDays||{};
    if(rel.trust>=25&&signals.canIntroduce&&refDays[npc.n]!==(S&&S.d)&&!usedIntentions.has('pedir_referencia')){
      options.push({label:`🌟 Pedir referencia con ${signals.canIntroduce.n}`,intention:'pedir_referencia',topic:current,reason:`${npc.n} confía en ti y puede recomendarte con ${signals.canIntroduce.n}.`,priority:75,kind:'social',meta:{personName:signals.canIntroduce.n}});
    }
    if(/trabajo|comercio|negocio|contrato|empleo/.test(String((selected&&selected.category)||''))){
      options.push({label:'💼 Negociar una solución',intention:'negociar',topic:selected.id,reason:'El tema activo tiene una base laboral o comercial real.',priority:73,kind:'spoken'});
    }
    if(rel.trust>=15){
      options.push({label:'🧭 Dar un consejo',intention:'aconsejar',topic:current,reason:'Existe suficiente confianza para opinar sobre sus decisiones.',priority:56,kind:'spoken'});
    }
    if(rel.aff>=20){
      const tenseMood=session.mood==='enojo'||session.mood==='tenso'||rel.resent>=20;
      options.push({label:'😄 Bromear con naturalidad',intention:'bromear',topic:current,reason:'La relación permite distender la charla.',priority:tenseMood?22:58,kind:'spoken'});
    }
    if(rel.aff>=25||rel.trust>=20){
      options.push({label:'🙏 Agradecer su trato',intention:'agradecer',topic:current,reason:'Existe una relación o experiencia real que agradecer.',priority:54,kind:'social'});
    }
    if(rel.aff>=30&&!pendingCommitment){
      options.push({label:'🤝 Prometer ayuda concreta',intention:'prometer',topic:selected&&selected.id||current,reason:'La relación y el contexto permiten asumir un compromiso real.',priority:63,kind:'social'});
    }
    if(relScore>=22&&!isEnemyNpc&&!usedIntentions.has('invitar_salir')){
      options.push({label:'🍻 Invitar a pasar el rato',intention:'invitar_salir',topic:current,reason:'La cercanía actual permite proponer una salida social.',priority:60,kind:'social'});
    }
    options.push({label:'🤨 Expresar desacuerdo',intention:'desacuerdo',topic:current,reason:'La conversación permite disentir con argumentos.',priority:34,kind:'spoken',cls:'dng'});
    const nextTopic=contextTopics.find(item=>item.id!==current&&!turns.some(t=>t&&t.topic===item.id))
      ||contextTopics.find(item=>item.id!==current)
      ||contextTopics[0];
    if(nextTopic&&nextTopic.id!==current){
      options.push({label:`🔁 Cambiar a: ${nextTopic.label.replace(/^Hablar de |^Preguntar por /,'')}`,intention:'cambiar',topic:nextTopic.id,reason:'El director encontró otro tema respaldado por el contexto.',priority:turnsOnTopic>=2?74:50,kind:'topic'});
    }

    const scored=options.map(opt=>{
      let p=opt.priority||50;
      if(lastIntention&&opt.intention===lastIntention&&opt.intention!=='cumplir_promesa')p-=26;
      return Object.assign({},opt,{priority:p});
    }).sort((a,b)=>b.priority-a.priority);

    const exitOption={label:'👋 Despedirse',intention:'despedirse',topic:current,reason:'Cierra la conversación con coherencia.',priority:10,kind:'exit',cls:'cls'};
    if(scored.length>4){
      scored.splice(4,0,exitOption);
    }else{
      scored.push(exitOption);
    }
    return scored;
  },

  startDeepConversation(npc,topic){
    const availability=this.conversationAvailability(npc);
    if(!availability.ok){if(typeof toast==='function')toast(availability.reason);return availability.reason;}
    const kn=this.getKnowledge(npc.n),conversation=kn.conversation;
    conversation.commitments=Array.isArray(conversation.commitments)?conversation.commitments:[];
    this.expireOverdueCommitments(npc.n);
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const initialMood=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.emotion(npc,mind):'calma';
    const pendingReminder=conversation.commitments.find(c=>c&&c.status==='pendiente'&&c.day<(S.d||1))||null;
    conversation.session={
      startedDay:S.d||1,
      startedTime:S.t||0,
      topic:topic||conversation.lastTopic||'general',
      mood:initialMood,
      rapportDelta:0,
      pendingReminder,
      pending:[],
      commitments:conversation.commitments.filter(c=>c&&c.status==='pendiente'),
      turns:[]
    };
    conversation.lastTopic=conversation.session.topic;
    if(typeof window!=='undefined'&&window.DEEP_CONVERSATION_CAMERA)window.DEEP_CONVERSATION_CAMERA.start(npc);
    if(typeof document!=='undefined'&&document.body&&document.body.classList)document.body.classList.add('deep-conversation');
    return conversation.session;
  },

  respondDeep(npc,intention,topic,opening,meta){
    if(!npc)return '';
    const availability=this.conversationAvailability(npc);
    if(!opening&&!availability.ok)return `${npc.n}: «Tengo poco tiempo ahora; mejor seguimos después.»`;
    const kn=this.getKnowledge(npc.n),conversation=kn.conversation;
    conversation.commitments=Array.isArray(conversation.commitments)?conversation.commitments:[];
    this.expireOverdueCommitments(npc.n);
    const profile=this.profile(npc.n),mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const ctx=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}}):{label:'el barrio',concern:'el día a día',task:'mis asuntos',low:null};
    const session=conversation.session||(conversation.session={startedDay:S.d||1,startedTime:S.t||0,topic:topic||'general',mood:'calma',rapportDelta:0,pending:[],commitments:[],turns:[]});
    session.topic=topic||session.topic||'general';
    const rel=this.relSide(npc.n,'Jugador');
    const mems=this.memoriesFor(npc.n,'Jugador');
    const charProf=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.getCharacterProfile==='function'
      ?DIALOGUE_WORLD.getCharacterProfile(npc.n)
      :{tier:'pueblo_trabajador',formality:'tu',suffersCero:true};
    const regKey=charProf.formality==='usted'?'formal':charProf.tier==='calle_poder'?'calle':'pueblo';
    const pickReg=(intentKey,variants)=>{
      const pool=(variants&&variants[regKey]&&variants[regKey].length)?variants[regKey]:(variants&&variants.pueblo)||[];
      if(!pool.length)return '';
      if(typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.pick==='function'&&mind){
        return DIALOGUE_WORLD.pick(mind,`deepIntent:${intentKey}:${regKey}`,pool);
      }
      return pool[Math.floor(Math.random()*pool.length)];
    };
    const emotional=session.mood||(typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.emotion(npc,mind):'calma');
    const turnsOnTopic=(session.turns||[]).filter(t=>t&&t.topic===session.topic).length;
    conversation.lastIntention=intention;
    conversation.lastTopic=session.topic;
    let response='';

    if(intention==='despedirse'){
      const pending=conversation.commitments.find(c=>c&&c.status==='pendiente');
      if(pending){
        response=`${npc.n}: «${pickReg('bye_pending',{
          formal:[`Quedamos en ese entendido respecto a ${pending.concern||pending.topic}. Espero su respuesta.`,`Tome nota de lo acordado sobre ${pending.concern||pending.topic}. Hasta pronto.`],
          calle:[`Ya quedamos claros con lo de ${pending.concern||pending.topic}. No me quedes mal.`,`Acuérdate de lo de ${pending.concern||pending.topic}. Hablamos luego.`],
          pueblo:[`Quedamos así entonces. Recuerda lo que hablamos sobre ${pending.concern||pending.topic}; nos vemos pronto.`,`Nos vemos luego; no te olvides de lo de ${pending.concern||pending.topic}.`]
        })}»`;
      }else if(session.rapportDelta>=4){
        response=`${npc.n}: «${pickReg('bye_warm',{
          formal:[`Ha sido una conversación productiva. Cuando guste, podemos retomarla.`,`Agradezco su tiempo y su claridad. Que tenga una excelente jornada.`],
          calle:[`Buena charla. Así sí vale la pena sentarse a hablar. Nos vemos por ahí.`,`Todo claro entre nosotros. Cuídate y mantente activo.`],
          pueblo:[`Qué buena charla. Cuando quieras seguimos conversando con calma.`,`Da gusto hablar así contigo. Cuídate mucho y nos vemos pronto.`]
        })}»`;
      }else if(session.mood==='tenso'||session.mood==='enojo'){
        response=`${npc.n}: «${pickReg('bye_tense',{
          formal:[`Doy por concluida esta conversación. Que pase buen día.`,`Mejor retomamos esto cuando haya un tono más adecuado.`],
          calle:[`Mejor dejamos esto aquí antes de que se caliente la esquina.`,`Ya estuvo bueno por hoy. Hablamos otro día.`],
          pueblo:[`Mejor lo dejamos aquí por ahora. Hablamos otro día.`,`Creo que nos conviene enfriar la cabeza y hablar después.`]
        })}»`;
      }else{
        response=`${npc.n}: «${pickReg('bye_neutral',{
          formal:[`De acuerdo. Que continúe bien su jornada.`,`Entendido. Si surge otro asunto, me hace saber.`],
          calle:[`Está bien, nos vemos en la vuelta.`,`Dale, seguimos hablando después.`],
          pueblo:[`De acuerdo. Seguimos hablando cuando tengas tiempo.`,`Nos vemos por el barrio. Que te rinda el día.`]
        })}»`;
      }
      session.ended=true;
    }else if(intention==='cumplir_quedada'){
      const meetup=this.activeMeetupWith(npc.n);
      if(meetup){
        meetup.status='completada';
        meetup.completedDay=S.d||1;
        this.adjustRel(npc.n,'Jugador',{aff:6,trust:4,know:4});
        if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(20,12);
        this.addMemory('quedada',[npc.n,'Jugador'],`Cumpliste la quedada de Cero-Chat con ${npc.n} (${meetup.place}).`,5,65,[npc.n,'Jugador']);
        response=`${npc.n}: «¡Qué bien que llegaste! Hacía falta compartir en persona como quedamos por Cero-Chat.»`;
        session.mood='entusiasmo';
        session.rapportDelta=(session.rapportDelta||0)+6;
      }else{
        response=`${npc.n}: «Cuando quieras cuadramos otra salida por Cero-Chat.»`;
      }
    }else if(intention==='pagar_prestamo'){
      const res=typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.repayNpcLoan==='function'
        ?NPC_SOCIAL.repayNpcLoan(npc):'No tienes préstamos registrados.';
      const paid=/saldado|Saldaste|Abonaste/i.test(String(res));
      response=paid
        ?`${npc.n}: «${res}»`
        :`${npc.n}: «${res}»`;
      if(paid){session.mood='alivio';session.rapportDelta=(session.rapportDelta||0)+4;}
    }else if(intention==='pedir_prestamo'){
      const res=typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.requestLoanFromNpc==='function'
        ?NPC_SOCIAL.requestLoanFromNpc(npc):'Ahora mismo no puede prestarte dinero.';
      const granted=/te presta \$/i.test(String(res));
      response=res.includes('«')?res:`${npc.n}: «${res}»`;
      if(granted){session.mood='calma';session.rapportDelta=(session.rapportDelta||0)+2;}
    }else if(intention==='ayudar_agua'||intention==='ayudar_comida'||intention==='ayudar_salud'){
      const inv=Array.isArray(S.inv)?S.inv:[];
      let usedLabel='',ok=false;
      if(intention==='ayudar_agua'){
        const idx=inv.indexOf('agua');
        if(idx>=0){inv.splice(idx,1);if(npc.L)npc.L.thirst=Math.min(100,(npc.L.thirst||40)+45);usedLabel='agua';ok=true;}
      }else if(intention==='ayudar_comida'){
        const idx=inv.findIndex(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].food);
        if(idx>=0){const id=inv.splice(idx,1)[0];if(npc.L)npc.L.h=Math.min(100,(npc.L.h||40)+40);usedLabel=ITEMS[id].n.toLowerCase();ok=true;}
      }else if(intention==='ayudar_salud'){
        const idx=inv.indexOf('botiquin');
        if(idx>=0){inv.splice(idx,1);if(npc.L)npc.L.hp=Math.min(100,(npc.L.hp||40)+38);usedLabel='un botiquín';ok=true;}
      }
      if(ok){
        this.adjustRel(npc.n,'Jugador',{trust:5,gratitude:6});
        if(typeof addR==='function')addR(npc.n,5);
        else this.adjustRel(npc.n,'Jugador',{aff:5});
        if(typeof H==='function')H('g',2);
        this.addMemory('ayuda',[npc.n,'Jugador'],`Compartiste ${usedLabel} con ${npc.n} en plena conversación.`,5,70,[npc.n,'Jugador']);
        session.mood='alivio';
        session.rapportDelta=(session.rapportDelta||0)+6;
        response=`${npc.n}: «¿En serio me pasas ${usedLabel}? Justo lo necesitaba ahora mismo. Te pasaste; esto no se me olvida.»`;
      }else{
        response=`${npc.n}: «Gracias por la intención, aunque veo que ya no traes eso encima. Igual se agradece el gesto.»`;
      }
    }else if(intention==='responder_pregunta'){
      const qKind=meta&&meta.questionKind||'general';
      if(qKind==='how_are_you'){
        if(typeof S!=='undefined'&&S.hp<45){
          response=`${npc.n}: «Oye, si andas golpeado/a no te descuides. En ${ctx.label} hay que cuidarse el cuerpo primero; descansa o pasa por la clínica.»`;
          this.adjustRel(npc.n,'Jugador',{aff:3,know:3,trust:1});
          session.mood='calma';
        }else if(typeof S!=='undefined'&&S.e<25){
          response=`${npc.n}: «Se te nota que el día te ha dado duro. Cuando termines tus vueltas, date un respiro; mañana sigue la lucha.»`;
          this.adjustRel(npc.n,'Jugador',{aff:3,know:2});
          session.mood='calma';
        }else if(typeof S!=='undefined'&&S.m<15){
          response=`${npc.n}: «Entiendo esa presión de andar corto de dinero. Aquí todos hemos pasado por ahí; si sale un buen turno o encargo, te aviso.»`;
          this.adjustRel(npc.n,'Jugador',{aff:2,trust:2,know:3});
          session.mood='calma';
        }else{
          response=`${npc.n}: «Me alegra escuchar que te estás moviendo firme. Con esa actitud uno resuelve incluso cuando aprieta ${ctx.concern}.»`;
          this.adjustRel(npc.n,'Jugador',{aff:3,know:2});
          session.mood='entusiasmo';
        }
      }else if(qKind==='goal'){
        response=`${npc.n}: «Me gusta oír a alguien con dirección clara. Aquí en ${ctx.label} hace falta gente que piense más allá del día de hoy.»`;
        this.adjustRel(npc.n,'Jugador',{trust:3,respect:2,know:3});
        session.mood='entusiasmo';
      }else if(qKind==='place'){
        response=`${npc.n}: «Buen dato ese. Siempre conviene saber dónde rinde más el dinero y dónde te tratan bien.»`;
        this.adjustRel(npc.n,'Jugador',{know:3,aff:2});
        session.mood='calma';
      }else{
        response=`${npc.n}: «Gracias por contármelo con franqueza. Así da gusto conversar, de ida y vuelta.»`;
        this.adjustRel(npc.n,'Jugador',{aff:2,know:3});
      }
      session.rapportDelta=(session.rapportDelta||0)+3;
    }else if(intention==='coincidir'){
      response=`${npc.n}: «${pickReg('coincidir',{
        formal:[
          `Celebro que usted comparta esa lectura sobre ${ctx.concern}. No es frecuente encontrar criterio realista.`,
          `Exactamente. Cuando se analiza ${ctx.concern} con cabeza fría, la conclusión es evidente.`,
          `Coincidimos en el diagnóstico. Eso facilita cualquier gestión futura en ${ctx.label}.`
        ],
        calle:[
          `Así mismo es. Tú sí entiendes cómo se mueve ${ctx.concern} en ${ctx.label}.`,
          `Exacto, sin adornos. Al menos contigo no hay que explicar lo obvio.`,
          `Totalmente de acuerdo. Aquí sobrevive quien ve claro lo de ${ctx.concern}.`
        ],
        pueblo:[
          `Exacto, eso mismo digo yo. Cuando alguien en ${ctx.label} entiende lo de ${ctx.concern}, uno siente que no está hablando con la pared.`,
          `¡Tal cual! Da alivio hablar con alguien que vive la realidad de ${ctx.label} y no se hace de la vista gorda.`,
          `Me quitaste las palabras de la boca. Si más gente pensara así sobre ${ctx.concern}, nos organizaríamos mejor.`
        ]
      })}»`;
      this.adjustRel(npc.n,'Jugador',{aff:3,respect:2,trust:1});
      session.mood=session.mood==='tenso'?'calma':'entusiasmo';
      session.rapportDelta=(session.rapportDelta||0)+3;
    }else if(intention==='preguntar_lugar'){
      const placeId=meta&&meta.placeId;
      response=typeof DIALOGUE_WORLD!=='undefined'&&placeId
        ?DIALOGUE_WORLD.askAboutPlace(npc,placeId)
        :`${npc.n}: «Por ${ctx.label} siempre hay sitios clave para resolver; si ubico algo mejor te cuento.»`;
      this.adjustRel(npc.n,'Jugador',{know:2,aff:1});
      this.revealClue(npc.n,4,'referencia local');
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else if(intention==='preguntar_persona'){
      const personName=meta&&meta.personName;
      response=typeof DIALOGUE_WORLD!=='undefined'&&personName
        ?DIALOGUE_WORLD.askAboutPerson(npc,personName)
        :`${npc.n}: «Prefiero hablar solo de la gente que conozco bien.»`;
      this.adjustRel(npc.n,'Jugador',{know:2,aff:1});
      if(personName){
        this.adjustRel(personName,'Jugador',{know:3});
        this.revealClue(personName,4,`referencia de ${npc.n}`);
      }
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else if(intention==='pedir_dato'){
      const tip=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.actionableTip==='function'
        ?DIALOGUE_WORLD.actionableTip(npc):null;
      response=tip
        ?`${npc.n}: «Te paso un dato útil: ${tip.text}»`
        :`${npc.n}: «Ahora mismo lo más importante en ${ctx.label} es estar pendiente de ${ctx.concern}.»`;
      this.adjustRel(npc.n,'Jugador',{know:3,trust:1});
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else if(intention==='pedir_referencia'){
      const targetName=meta&&meta.personName;
      const refDays=(S.st||(S.st={})).npcRefDays||(S.st.npcRefDays={});
      if(targetName&&refDays[npc.n]!==(S.d||1)){
        refDays[npc.n]=S.d||1;
        this.adjustRel(targetName,'Jugador',{know:10,trust:6,aff:5});
        this.adjustRel('Jugador',targetName,{know:8});
        this.addMemory('referencia',[npc.n,targetName,'Jugador'],`${npc.n} habló bien de ti con ${targetName}.`,4,55,[npc.n,targetName,'Jugador']);
        response=`${npc.n}: «Cuenta con eso. Cuando vea a ${targetName} le voy a decir que eres de confianza y que respondes bien. Te va a recibir con otra cara.»`;
        session.mood='entusiasmo';
        session.rapportDelta=(session.rapportDelta||0)+4;
        if(typeof toast==='function')toast(`🌟 ${npc.n} te recomendó con ${targetName} (+confianza).`);
      }else{
        response=`${npc.n}: «Ya te recomendé hoy; dame tiempo para mover ese contacto sin forzar las cosas.»`;
      }
    }else if(intention==='proponer_aliado'){
      if(typeof makeAlly==='function'){
        const res=makeAlly(npc);
        const line=pickReg('proponer_aliado',{
          formal:[`Acepto formalizar esta alianza. Usted ha demostrado criterio y lealtad; cuente con mi respaldo.`,`De acuerdo. A partir de hoy usted forma parte de mi círculo de confianza en ${ctx.label}.`],
          calle:[`Trato sellado. Desde hoy eres de los míos: nos avisamos de cualquier movimiento y nos cubrimos la espalda.`,`Me demostraste que cumples. Cuenta conmigo como socio de verdad.`],
          pueblo:[`Me convenciste. Desde hoy somos panas de verdad: nos avisamos de cualquier vuelta y nos cubrimos la espalda.`,`¡Hecho! En esta isla tener un pana de confianza vale más que el dinero.`]
        });
        response=`${npc.n}: «${line}»${res?` (${res})`:''}`;
      }else{
        this.adjustRel(npc.n,'Jugador',{aff:8,trust:8,respect:6});
        response=`${npc.n}: «${regKey==='formal'?`Trato formalizado. Desde hoy usted cuenta con mi respaldo en ${ctx.label}.`:`Trato hecho. Desde hoy cuentas conmigo como aliado en ${ctx.label}.`}»`;
      }
      session.mood='entusiasmo';
      session.rapportDelta=(session.rapportDelta||0)+6;
    }else if(intention==='invitar_salir'){
      if(typeof dateNpc==='function'){
        const res=dateNpc(npc);
        const failed=/Necesitas|cuesta \$15|no tienes/i.test(String(res||''));
        response=failed
          ?`${npc.n}: «Con calma, cuando tengas $15 encima salimos a despejarnos un rato por la zona.»`
          :`${npc.n}: «¡De una! Hacía falta desconectar un rato de ${ctx.concern} y pasarla bien.»`;
        if(!failed){session.mood='entusiasmo';session.rapportDelta=(session.rapportDelta||0)+5;}
      }else{
        this.adjustRel(npc.n,'Jugador',{aff:5,trust:2});
        session.mood='entusiasmo';
        session.rapportDelta=(session.rapportDelta||0)+4;
        response=`${npc.n}: «Me apunto; un rato de buena conversación siempre levanta el ánimo.»`;
      }
    }else if(intention==='escuchar'){
      const listened=this.listen(npc);
      const alreadyListened=/Ya te conté/i.test(listened);
      response=alreadyListened
        ?`${npc.n}: «Gracias por seguir atento. Solo poder soltar lo de ${ctx.concern} ya me despeja un poco la cabeza.»`
        :listened;
      this.addMemory('escucha',[npc.n,'Jugador'],`Escuchaste con atención a ${npc.n} sobre ${ctx.concern}.`,3,40,[npc.n,'Jugador']);
      session.mood='calma';
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else if(intention==='bromear'){
      const badTiming=session.mood==='enojo'||session.mood==='tenso'||rel.resent>=20||(S.ev==='tormenta'||S.ev==='redada')&&profile.traits.humor<65;
      if(badTiming){
        response=`${npc.n}: «${pickReg('bromear_bad',{
          formal:[`Con todo respeto, no estoy para chistes con lo de ${ctx.concern} sobre la mesa. Mantengamos la seriedad.`,`No es momento para bromas, ciudadano; no estoy para chistes hoy.`],
          calle:[`Bájale dos rayitas, que con lo de ${ctx.concern} encima no estoy para chistes.`,`Ahora no estoy para chistes. Habla serio o hablamos luego.`],
          pueblo:[`Con lo de ${ctx.concern} encima no estoy para chistes ahora mismo. Mejor hablemos en serio.`,`Hoy no tengo cabeza para bromas; no estoy para chistes con todo lo que pasa.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{aff:-1});
        session.mood='tenso';
        session.rapportDelta=(session.rapportDelta||0)-1;
      }else if(profile.traits.humor>=55||rel.aff>=25){
        response=`${npc.n}: «${pickReg('bromear_good',{
          formal:[`Ja, admito que tiene usted buen sentido del humor. No viene mal distender la jornada.`,`Ingenioso comentario. Incluso en mi agenda hace falta un respiro así.`],
          calle:[`Jaja, te pasaste con esa. Hacía falta reírse un poco entre tanto lío con ${ctx.concern}.`,`No te niego que me sacaste una risa. Tienes chispa.`],
          pueblo:[`Jaja, hacía falta reírse un poco entre tanto lío con ${ctx.concern}. Contigo se pasa buen rato.`,`¡Ay, qué ocurrencia! Me alegraste el rato en medio de la rutina.`,`Jaja, así sí se lleva mejor el día en ${ctx.label}.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{aff:3,trust:1});
        session.mood='entusiasmo';
        session.rapportDelta=(session.rapportDelta||0)+3;
      }else{
        response=`${npc.n}: «${pickReg('bromear_mild',{
          formal:[`Aprecio el intento de distender el ambiente, aunque prefiero volver a lo concreto.`,`Tiene gracia, pero no perdamos de vista lo importante.`],
          calle:[`Está bien, no estuvo mala, pero vamos al grano.`,`Un poco de humor está bien mientras no tapemos lo serio.`],
          pueblo:[`Bueno, al menos intentas levantar el ánimo. Un poco de humor no hace daño si no tapamos lo importante.`,`Se agradece la buena vibra, aunque todavía tengo la cabeza en ${ctx.concern}.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{aff:2});
        session.mood='calma';
        session.rapportDelta=(session.rapportDelta||0)+1;
      }
    }else if(intention==='agradecer'){
      const goodMem=mems.find(m=>m&&m.emotion>0);
      response=goodMem
        ?`${npc.n}: «${regKey==='formal'?`No hay de qué; recuerdo bien aquel gesto (${goodMem.context}). La reciprocidad se valora.`:`No hay de qué; todavía me acuerdo de cuando pasó aquello (${goodMem.context}). Aquí nos apoyamos.`}»`
        :`${npc.n}: «${pickReg('agradecer',{
          formal:[`Agradezco su reconocimiento. Es grato tratar con personas que valoran la gestión bien hecha.`,`Es usted muy amable. La cortesía sigue abriendo puertas en República de Cero.`],
          calle:[`Se agradece que lo reconozcas. Aquí cada favor y cada palabra se recuerdan.`,`Tranquilo, cuando alguien responde derecho yo también respondo.`],
          pueblo:[`Gracias por decirlo. En ${ctx.label} uno suele ir a la carrera y rara vez alguien se detiene a reconocer el esfuerzo.`,`Qué bonito detalle el tuyo. Saber que se valora el trato anima a cualquiera.`,`A ti también gracias por el respeto; así da gusto compartir barrio.`]
        })}»`;
      this.adjustRel(npc.n,'Jugador',{aff:4,trust:2,gratitude:3});
      session.mood='entusiasmo';
      session.rapportDelta=(session.rapportDelta||0)+4;
    }else if(intention==='disculparse'){
      const badMem=mems.find(m=>m&&m.emotion<0);
      response=badMem
        ?`${npc.n}: «${regKey==='formal'?`Tomo nota de sus disculpas respecto a "${badMem.context}". Con hechos podremos recomponer la relación.`:`Agradezco que des la cara por lo de "${badMem.context}". No se borra en un segundo, pero es un buen primer paso.`}»`
        :`${npc.n}: «${pickReg('disculparse',{
          formal:[`Acepto su aclaración. Valoro que usted asuma responsabilidad con franqueza.`,`Comprendido. Dejemos el incidente atrás y continuemos con profesionalismo.`],
          calle:[`Está bien, respeto que des la cara en vez de hacerte el loco. Seguimos adelante.`,`Okey, borrón y cuenta nueva, pero mantén tu palabra.`],
          pueblo:[`Lo escucho. Si hubo un malentendido entre nosotros, prefiero aclararlo de frente y seguir adelante.`,`Gracias por hablar claro. Aquí todos cometemos errores; lo que importa es corregirlo.`]
        })}»`;
      this.adjustRel(npc.n,'Jugador',{aff:2,trust:3,resent:-6});
      session.mood=rel.resent>15?'cauteloso':'calma';
      session.rapportDelta=(session.rapportDelta||0)+3;
    }else if(intention==='prometer'){
      const needsItem=(npc.L&&npc.L.h<45)?'food':(npc.L&&npc.L.thirst<45)?'water':(npc.L&&npc.L.hp<55)?'med':null;
      const dueDay=(S.d||1)+3;
      const commitment={id:`promise_${S.d}_${session.turns.length}`,topic:session.topic,concern:ctx.concern,text:`Ayudar a ${npc.n} con ${ctx.concern} (${session.topic}).`,day:S.d||1,dueDay,needsItem,status:'pendiente'};
      conversation.commitments.push(commitment);
      conversation.commitments=conversation.commitments.slice(-10);
      session.commitments.push(commitment);
      const itemHint=needsItem==='food'?' Si me consigues algo de comer, te lo agradezco el doble.'
        :needsItem==='water'?' Si me traes agua, me salvas el día.'
        :needsItem==='med'?' Si consigues un botiquín, pásate por aquí.':'';
      response=`${npc.n}: «Si de verdad me echas una mano con ${ctx.concern} antes del día ${dueDay}, te lo voy a agradecer mucho.${itemHint} Voy a recordar tu palabra.»`;
      this.addMemory('promesa',[npc.n,'Jugador'],`Prometiste ayudar a ${npc.n} con ${ctx.concern}.`,4,60,[npc.n,'Jugador']);
      session.mood='calma';
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else if(intention==='cumplir_promesa'){
      const pending=conversation.commitments.find(c=>c&&c.status==='pendiente');
      const check=this.canFulfillCommitment(npc,pending);
      if(!pending){
        response=`${npc.n}: «No tenías nada pendiente conmigo, pero aprecio la intención.»`;
      }else if(!check.ok){
        response=`${npc.n}: «Todavía no hemos cerrado eso (${check.reason}). Cuando lo resuelvas me avisas.»`;
      }else{
        let fulfilledNote='cumpliste con tu palabra';
        if((pending.needsItem==='food'||(npc.L&&npc.L.h<45))&&Array.isArray(S.inv)){
          const foodIdx=S.inv.findIndex(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&ITEMS[id].food);
          if(foodIdx>=0){const id=S.inv.splice(foodIdx,1)[0];if(npc.L)npc.L.h=Math.min(100,npc.L.h+38);fulfilledNote=`le trajiste ${ITEMS[id].n}`}
        }else if((pending.needsItem==='water'||(npc.L&&npc.L.thirst<45))&&Array.isArray(S.inv)&&S.inv.includes('agua')){
          S.inv.splice(S.inv.indexOf('agua'),1);if(npc.L)npc.L.thirst=Math.min(100,npc.L.thirst+42);fulfilledNote='le trajiste agua';
        }else if((pending.needsItem==='med'||(npc.L&&npc.L.hp<55))&&Array.isArray(S.inv)&&S.inv.includes('botiquin')){
          S.inv.splice(S.inv.indexOf('botiquin'),1);if(npc.L)npc.L.hp=Math.min(100,npc.L.hp+35);fulfilledNote='le trajiste un botiquín';
        }
        pending.status='cumplida';
        pending.fulfilledDay=S.d||1;
        this.adjustRel(npc.n,'Jugador',{aff:6,trust:8,gratitude:5});
        this.addMemory('compromiso_cumplido',[npc.n,'Jugador'],`Cumpliste tu promesa con ${npc.n} (${pending.concern||pending.topic}).`,5,75,[npc.n,'Jugador']);
        response=`${npc.n}: «Cumpliste tu palabra con lo de ${pending.concern||pending.topic}. Hoy en día poca gente responde así; cuentas conmigo.»`;
        session.mood='entusiasmo';
        session.rapportDelta=(session.rapportDelta||0)+6;
        if(typeof toast==='function'&&fulfilledNote!=='cumpliste con tu palabra')toast(`Promesa cumplida: ${fulfilledNote}.`);
      }
    }else if(intention==='negociar'){
      const job=profile&&profile.job?profile.job.toLowerCase():'mi oficio';
      if(rel.trust>=25){
        response=`${npc.n}: «${pickReg('negociar_high',{
          formal:[`Con usted sí se puede negociar con seriedad. Presente términos claros sobre ${ctx.concern} y evaluamos un acuerdo.`,`Su trayectoria genera confianza. Si hay beneficio mutuo, podemos coordinarlo.`],
          calle:[`Contigo sí cuadran los números. Si nos alineamos con lo de ${ctx.concern}, salimos ganando los dos.`,`Sé que cumples tu parte. Dime qué propones y lo cerramos.`],
          pueblo:[`Contigo sí puedo hablar de tratos. En ${job} ahora mismo pesa ${ctx.concern}; si nos coordinamos bien, salimos ganando los dos.`,`Cuando alguien es serio como tú, vale la pena buscar un punto medio en ${job}.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{trust:2,respect:2});
        session.rapportDelta=(session.rapportDelta||0)+2;
      }else{
        response=`${npc.n}: «${pickReg('negociar_low',{
          formal:[`No cierro acuerdos verbales sin garantías. Demuestre solvencia y volveremos a conversar.`,`Las condiciones actuales por ${ctx.concern} exigen cautela; primero necesito ver resultados de su parte.`],
          calle:[`Aquí nadie firma en blanco. Demuestra primero que cumples y luego hablamos de negocios.`,`Con ${ctx.concern} encima no arriesgo nada con quien apenas conozco.`],
          pueblo:[`En ${job} no puedo prometer nada al aire, menos con ${ctx.concern}. Si demostramos seriedad y recursos reales, lo hablamos.`,`Primero vamos ganando confianza; después sí podemos cuadrar algún trato en ${job}.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{know:2});
      }
    }else if(intention==='aconsejar'){
      if(rel.trust>=25){
        response=`${npc.n}: «${pickReg('aconsejar_high',{
          formal:[`Es una observación sensata sobre ${ctx.concern}. La tendré presente en mis próximas decisiones.`,`Valoro su perspectiva. Siempre conviene escuchar a alguien con criterio.`],
          calle:[`Buen punto ese sobre ${ctx.concern}. Lo voy a tener en cuenta antes de mover ficha.`,`Tiene cabeza lo que dices. Me sirve para cuadrar lo próximo.`],
          pueblo:[`Tiene sentido lo que dices sobre ${ctx.concern}. Voy a tomarlo en cuenta antes de dar el próximo paso en ${profile.aspiration?profile.aspiration.toLowerCase():'mis planes'}.`,`Gracias por el consejo. A veces uno está tan metido en el problema que necesita otra mirada.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{trust:2,aff:1});
        session.pending.push({text:`Consejo sobre ${session.topic} (${ctx.concern}) valorado`,day:S.d||1,status:'considerando'});
        session.rapportDelta=(session.rapportDelta||0)+2;
      }else{
        response=`${npc.n}: «${pickReg('aconsejar_low',{
          formal:[`Agradezco su opinión, ciudadano, aunque mis decisiones siguen otros criterios institucionales.`,`Escucho su punto de vista, pero todavía no tenemos la confianza para que usted oriente mi agenda.`],
          calle:[`Te escucho, pero yo manejo mis vueltas a mi manera.`,`Gracias por el consejo, aunque primero prefiero ver cómo te mueves tú.`],
          pueblo:[`Escucho tu punto, aunque todavía nos estamos conociendo. Antes de cambiar mis planes quiero medir bien mis recursos.`,`Lo anoto, pero prefiero ir paso a paso antes de dar un giro.`]
        })}»`;
        session.pending.push({text:`Consejo sobre ${session.topic} pendiente de evaluación`,day:S.d||1,status:'considerando'});
      }
    }else if(intention==='compartir'){
      const info=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.shareableInfo==='function'?DIALOGUE_WORLD.shareableInfo(npc):null;
      if(info){
        if(mind){
          mind.knownFacts=Array.isArray(mind.knownFacts)?mind.knownFacts:[];
          if(!mind.knownFacts.some(f=>f&&f.topic===info.topic))mind.knownFacts.push({topic:info.topic,text:info.text,day:S.d||1,source:'Jugador'});
        }
        if(info.rumor&&Array.isArray(info.rumor.knownBy)&&!info.rumor.knownBy.includes(npc.n))info.rumor.knownBy.push(npc.n);
        this.adjustRel(npc.n,'Jugador',{know:4,trust:2,aff:1});
        response=info.kind==='rumor'
          ?`${npc.n}: «¿En serio corre eso de "${info.text}"? Gracias por avisarme; voy a verificarlo antes de repetirlo.»`
          :`${npc.n}: «No había visto eso: ${info.text} Gracias por ponerme al día; eso cambia cómo me organizo hoy en ${ctx.label}.»`;
        session.rapportDelta=(session.rapportDelta||0)+3;
      }else{
        response=`${npc.n}: «Por lo que veo estamos manejando la misma información sobre ${ctx.label}. Si te enteras de algo nuevo y confirmado, me avisas.»`;
      }
    }else if(intention==='desacuerdo'){
      if(rel.trust>=25||profile.traits.warmth>=60){
        response=`${npc.n}: «${pickReg('desacuerdo_ok',{
          formal:[`Discrepamos sobre ${ctx.concern}, pero respeto que usted exponga su postura con franqueza.`,`No comparto su lectura, aunque prefiero una objeción honesta a la adulación vacía.`],
          calle:[`No lo veo igual que tú, pero respeto que me lo digas de frente y no por la espalda.`,`Ahí no coincidimos, aunque se agradece hablar sin hipocresía.`],
          pueblo:[`No coincidimos en cómo ves lo de ${ctx.concern}, pero respeto que me lo digas de frente en vez de darme la razón por compromiso.`,`Cada quien lo vive distinto en ${ctx.label}; está bien no estar de acuerdo si hay respeto.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{respect:2,know:2});
        session.mood='cauteloso';
      }else{
        response=`${npc.n}: «${pickReg('desacuerdo_bad',{
          formal:[`Permítame disentir por completo. Usted desconoce los factores reales detrás de ${ctx.concern}.`,`No estoy de acuerdo con su planteamiento y no creo productivo prolongar esa discusión.`],
          calle:[`Ahí sí te equivocas. Desde mi esquina en ${ctx.label}, eso de ${ctx.concern} se ve muy distinto.`,`No me vengas con ese cuento; yo sé bien cómo funcionan las cosas aquí.`],
          pueblo:[`Ahí sí no estoy de acuerdo contigo. Desde mi lado en ${ctx.label}, lo de ${ctx.concern} se vive muy distinto.`,`No lo veo así para nada; cuando te toca lidiar con ${ctx.concern} todos los días, cambia la película.`]
        })}»`;
        this.adjustRel(npc.n,'Jugador',{aff:-2});
        session.mood='tenso';
        session.rapportDelta=(session.rapportDelta||0)-2;
      }
    }else if(intention==='cambiar'){
      const nextLine=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.deepLine==='function'
        ?DIALOGUE_WORLD.deepLine(npc,session.topic,0,session)
        :this.converse(npc,session.topic);
      const inner=(String(nextLine).match(/«([\s\S]*?)»/)||[])[1]||nextLine;
      response=`${npc.n}: «Cambiando de tema... ${inner}»`;
      if(this.canProgressSocial(npc.n,'conversación',15))this.adjustRel(npc.n,'Jugador',{know:2,aff:1});
    }else if(intention==='profundizar'){
      response=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.deepLine==='function'
        ?DIALOGUE_WORLD.deepLine(npc,session.topic,Math.max(1,turnsOnTopic),session)
        :this.converse(npc,session.topic);
      this.adjustRel(npc.n,'Jugador',{know:3,aff:1,trust:1});
      if(typeof PLAYER_LIFE!=='undefined')this.canProgressSocial(npc.n,'conversación',15);
      this.revealClue(npc.n,5,'conversación profunda');
      session.rapportDelta=(session.rapportDelta||0)+2;
    }else{
      if(opening&&session.pendingReminder){
        const rem=session.pendingReminder;
        const base=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.deepLine==='function'
          ?DIALOGUE_WORLD.deepLine(npc,session.topic,0,session)
          :this.converse(npc,session.topic);
        const inner=(String(base).match(/«([\s\S]*?)»/)||[])[1]||base;
        response=`${npc.n}: «Antes de seguir: me acordé de lo que quedamos sobre ${rem.concern||rem.topic}. ${inner}»`;
        session.pendingReminder=null;
      }else{
        response=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.deepLine==='function'
          ?DIALOGUE_WORLD.deepLine(npc,session.topic,turnsOnTopic,session)
          :this.converse(npc,session.topic);
      }
    }

    const cleaned=typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.personalitySpeech(npc,profile,response):response;
    session.turns.push({intention,topic:session.topic,emotional:session.mood||emotional,response:cleaned,day:S.d||1,time:S.t||0});
    session.turns=session.turns.slice(-20);
    save();
    return cleaned;
  },

  _showDeepTurn(npc,topic,response){
    const kn=this.getKnowledge(npc.n),conversation=kn.conversation;
    const session=conversation.session||{};
    const last=session.turns&&session.turns.at(-1);
    const emotion=session.mood||last&&last.emotional||'calma';
    const moodInfo=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.moodMeta==='function'
      ?DIALOGUE_WORLD.moodMeta(emotion):{icon:'💬',label:emotion,tone:'neutral'};
    const topicNames={general:'Día a día',barrio:'Barrio',trabajo:'Trabajo',comida:'Comida',musica:'Música',familia:'Familia',planes:'Planes',noticias:'Noticias',objetos:'Servicios'};
    const topicLabel=topicNames[topic]||'Charla';
    const options=()=>this.deepOptions(npc,topic).map(option=>[
      option.label,
      ()=>{
        this.recordConversationIntention(npc,option.intention,option.topic);
        const reply=this.respondDeep(npc,option.intention,option.topic,false,option.meta);
        if(option.intention==='despedirse'){
          if(typeof window!=='undefined'&&window.DEEP_CONVERSATION_CAMERA)window.DEEP_CONVERSATION_CAMERA.end();
          closeDlg();
          return reply;
        }
        this.openDeepConversationTurn(npc,option.topic);
        return '';
      },
      option.cls||(option.kind==='social'?'soc':option.kind==='topic'?'cat':option.kind==='exit'?'cls':undefined)
    ]);
    pieDialogueText=(String(response).match(/«([\s\S]*?)»/)||[])[1]||String(response);
    pieDialogueText=pieDialogueText.trim();
    const relTxt=typeof relTag==='function'&&typeof R==='function'?relTag(R(npc.n)):'';
    const rapportTxt=session.rapportDelta>0?` · +${session.rapportDelta} sintonía`:session.rapportDelta<0?` · ${session.rapportDelta} tensión`:'';
    const chip=[relTxt,`${moodInfo.icon} ${moodInfo.label}`,topicLabel].filter(Boolean).join(' · ')+rapportTxt;
    show({n:npc.n,actor:npc,pts:npc.pts,x:npc.px??npc.x,z:npc.pz??npc.z,L:npc.L,deepConversation:true,topic,topicLabel,emotion,moodTone:moodInfo.tone,moodIcon:moodInfo.icon,turnsCount:(session.turns||[]).length,rapportDelta:session.rapportDelta||0,pieChip:chip,o:options},response);
  },

  openDeepConversation(npc,topic){
    const available=this.conversationAvailability(npc);
    if(!available.ok){if(typeof toast==='function')toast(available.reason);return '';}
    this.startDeepConversation(npc,topic);
    const ranked=this.deepTopics(npc);
    const firstTopic=topic||(ranked[0]&&ranked[0].id)||this.getKnowledge(npc.n).conversation.lastTopic||'general';
    const first=this.respondDeep(npc,'informarse',firstTopic,true);
    this._showDeepTurn(npc,firstTopic,first);
    return '';
  },

  openDeepConversationTurn(npc,topic){
    const kn=this.getKnowledge(npc.n),conversation=kn.conversation;
    const session=conversation.session;
    const response=session&&session.turns&&session.turns.at(-1)&&session.turns.at(-1).response||'';
    this._showDeepTurn(npc,topic,response);
  },

  conversationDiagnostic(npc){
    const kn=npc&&this.getKnowledge(npc.n);
    const director=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.conversationDiagnostic==='function'
      ?DIALOGUE_WORLD.conversationDiagnostic(npc):null;
    if(!kn)return null;
    return Object.assign({},director||{npc:npc.n,selectedTopics:[],alternatives:[],dataSources:['LIFE']},{
      conversation:kn.conversation,
      knowledgeLevel:kn.level,
      revealed:kn.revealed||[],
      availability:this.conversationAvailability(npc),
      alternatives:kn.conversation&&kn.conversation.alternatives||[],
      emotionalState:typeof DIALOGUE_WORLD!=='undefined'?DIALOGUE_WORLD.emotion(npc,typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null):'calma'
    });
  },

  // Tick diario y horario (ligero, basado en eventos — nunca por fotograma!)
  dailyTick(){
    const l=this.ensure();
    if(l.lastDailyD===S.d)return;
    l.lastDailyD=S.d;
    Object.keys(l.knowledge||{}).forEach(nm=>this.expireOverdueCommitments(nm));
    this.economicTick(true);
    this.socialAbsenceTick();
    this.propagateRumors();
    this.autonomousSocialStep();
    this.syncWorldNews();
    this.processPendingReplies();
    save();
  },

  hourlyTick(){
    const l=this.ensure();
    const key=`${S.d}_${Math.floor(S.t/60)}`;
    if(l.lastHourKey===key)return;
    l.lastHourKey=key;
    this.processPendingReplies();
    this.propagateNearbyRumors(3);
  },

  // ---------- UI: CeroRed (Red Social), Diario Cero (Noticias) y Cero-Chat (Mensajería) ----------
  openSocialApp(tab,targetNpc){
    const l=this.ensure(),curTab=tab||'feed';
    this.processPendingReplies();
    const socialKey=curTab==='perfil'?`social:perfil:${targetNpc||''}`:`social:${curTab}`;
    if(curTab!=='publicar'&&cur&&cur.phone&&!usePhoneContent(socialKey,6)){
      show({n:'🌐 CeroRed · Sin Conexión',phone:1,o:()=>[['← Volver a Internet CERO-NET',()=>{appInternet('news');return ''}]]},'📵 Este feed necesita 6 MB y conexión. Lo que ya cargaste sigue disponible.');
      return;
    }

    if(curTab==='perfil'&&targetNpc){
      const pr=this.profile(targetNpc),kn=this.getKnowledge(targetNpc);
      const eco=this.economicStatus(targetNpc);
      const econTies=this.economicRelationships(targetNpc);
      const r=this.getRel('Jugador',targetNpc),npcToP=this.relSide(targetNpc,'Jugador');
      const isFol=l.following.includes(targetNpc);
      const npcPosts=l.posts.filter(p=>p.author===targetNpc).slice(0,4);
      const privHtml=kn.revealed.length
        ?kn.revealed.map(k=>{
          const map={job:pr.job,music:`Música: ${pr.tastes.music}`,food:`Comida: ${pr.tastes.food}`,hobby:`Afición: ${pr.tastes.hobby}`,dislikes:`Detesta: ${pr.tastes.dislikes}`,econ:`Economía: ${pr.econ}`,aspiration:`Meta: ${pr.aspiration}`,romance:`Sentimental: ${pr.privateInfo.romance}`,secret:`🤫 Secreto: ${pr.privateInfo.secret}`};
          return `<div>• ${esc(map[k]||k)}</div>`;
        }).join('')
        :'<span style="color:var(--mut)">🔒 Información privada oculta. Conversa y convive más para descubrir quién es realmente.</span>';
      const traitsHtml=[
        `Extraversión ${pr.traits.extro}`,
        `Cálida/e ${pr.traits.warmth}`,
        `Ambición ${pr.traits.ambitious}`,
        `Desconfianza ${pr.traits.distrust}`
      ].map(v=>`<div style="padding:2px 0">• ${esc(v)}</div>`).join('');
      const tieHtml=econTies.length
        ?econTies.map(t=>`<div>• ${esc(t.name)} (${esc(t.tag)}${t.trust?` · confianza ${t.trust}`:''})</div>`).join('')
        :'<div>• Sin familia o red de apoyo económica registrada.</div>';
      const settlement=typeof NPC_SETTLEMENTS!=='undefined'?NPC_SETTLEMENTS.get(targetNpc):pr.settlement;
      const residence=settlement&&settlement.home;
      const workplace=settlement&&settlement.work;
      const transport=typeof NPC_TRANSPORT!=='undefined'?NPC_TRANSPORT.vehicleFor(targetNpc):null;
      const homeDistrictName=residence&&DINFO[residence.district]?DINFO[residence.district].n:residence&&residence.district;
      const settlementHtml=`<div>• Hogar: ${residence?`${esc(residence.name)} · ${esc(residence.unit)} (${esc(homeDistrictName)})`:this.economicRecord(targetNpc).housingStatus==='sin hogar'?'Sin hogar':'Sin asignar'}</div>`
        +`<div>• Interior: ${residence&&FLOORS[residence.floorId]?`${esc(FLOORS[residence.floorId].n)} · ${esc(residence.access||'entrada habilitada')}`:'No disponible'}</div>`
        +`<div>• Trabajo/negocio: ${workplace?`${esc(workplace.name)} · ${esc(workplace.role)}`:settlement&&settlement.workStatus==='sin empleo'?'Sin empleo asignado':'No aplica'}</div>`
        +`${transport?`<div>• Vehículo/ruta: ${esc(transport.name)} · ${esc(transport.company)}${transport.route?` · ${esc(transport.route)}`:''}</div>`:''}`;
      const html=`<div class="card"><h4><span style="color:${pr.avatarCol}">● ${esc(targetNpc)}</span><span>${pr.followers} seg.</span></h4>`
        +`<div style="font-size:12px;margin-bottom:4px">${esc(pr.bio)}</div>`
        +`<div style="font-size:11px;color:var(--mut)">Relación: <b>${esc(r.tag)}</b> · Cómo te ve: Afinidad ${npcToP.aff} · Confianza ${npcToP.trust} · Descubrimiento ${kn.level}%</div></div>`
        +`<div class="card"><h4>📋 Ficha del NPC</h4><div style="font-size:11.5px">`
        +`<div>• Oficio: ${esc(pr.job)}</div><div>• Economía: ${esc(pr.econ)}</div><div>• Educación: ${esc(pr.eduLvl)}</div>`
        +`<div>• Forma de hablar: ${esc(pr.speech)}</div></div><h4 style="margin-top:7px">Rasgos principales</h4><div style="font-size:11.5px">${traitsHtml}</div></div>`
        +`<div class="card"><h4>💵 Economía y motivación</h4><div style="font-size:11.5px">`
        +`<div>• Estado: <b>${esc(eco.status)}</b> · Motivación: ${eco.motivation}/100</div>`
        +`<div>• Efectivo: $${eco.cash} · Ingreso estimado: $${eco.income}/día</div>`
        +`<div>• Subsistencia individual: $${eco.expenses}/día · ${eco.personalNet>=0?'cubre sus gastos':'no cubre sus gastos'}</div>`
        +`<div>• Hogar (${eco.members.length}): $${eco.householdCash} disponibles · $${eco.householdIncome} ingresos / $${eco.householdExpenses} gastos diarios</div>`
        +`<div>• Deuda del hogar: $${eco.householdArrears} · Prioridad: ${esc(eco.mode)}</div>`
        +`</div><h4 style="margin-top:7px">Familia y red de apoyo</h4><div style="font-size:11.5px">${tieHtml}</div></div>`
        +`<div class="card"><h4>🏠 Hogar, empleo e interiores</h4><div style="font-size:11.5px">${settlementHtml}</div></div>`
        +`<div class="card"><h4>🔍 Lo que has descubierto (Privacidad)</h4><div style="font-size:11.5px">${privHtml}</div></div>`
        +`<div class="card"><h4>📸 Publicaciones recientes</h4>${npcPosts.length?npcPosts.map(p=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>Día ${p.d}</b> · ${esc(p.text)} <small style="color:var(--mut)">(${p.likes.length} ❤️)</small></div>`).join(''):'<span style="color:var(--mut)">No suele publicar a menudo.</span>'}</div>`;
      show({n:`👤 Perfil CeroRed · ${targetNpc}`,phone:1,o:()=>[
        [isFol?'✓ Siguiendo (Dejar de seguir)':'➕ Seguir perfil',()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se actualizó el seguimiento.';if(isFol)l.following=l.following.filter(x=>x!==targetNpc);else l.following.push(targetNpc);this.openSocialApp('perfil',targetNpc);return ''}],
        ['💬 Enviar mensaje privado (Cero-Chat)',()=>{this.ensureThread(`dm_${targetNpc}`,targetNpc,false,[targetNpc]);this.openChatApp(`dm_${targetNpc}`);return ''}],
        ['← Volver a CeroRed',()=>{this.openSocialApp('feed');return ''}]
      ]},`Perfil digital de ${targetNpc} en CeroRed.`,html);
      return;
    }

    if(curTab==='publicar'){
      const ops=[
        ['📸 Publicar foto de tu día en Isla Cero',()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se publicó.';this.playerPost('foto',`Recorriendo ${DINFO[distAt(pl.x,pl.z)].n} hoy. ¡Seguimos en pie!`,'#VidaEnCero');toast('📸 Publicado en CeroRed');this.openSocialApp('feed');return ''}],
        ['💬 Quejarse de los apagones / precios',()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se publicó.';this.playerPost('estado','Otro día más con precios por las nubes y la red CERO fallando... ¿hasta cuándo?','#RealidadCero');toast('💬 Publicado en CeroRed');this.openSocialApp('feed');return ''}],
      ];
      if(S.edu&&S.edu.transcript&&S.edu.transcript.length){
        const lt=S.edu.transcript[S.edu.transcript.length-1];
        ops.push([`🎓 Presumir logro: ${lt.title}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se publicó.';this.playerPost('logro',`¡Oficialmente certificado en ${lt.title} (${lt.code})! El esfuerzo rinde frutos. 🎓`,'#OrgulloCero');toast('🎓 Logro compartido en CeroRed');this.openSocialApp('feed');return ''}]);
      }
      if(typeof BIZ_ECO!=='undefined'){
        Object.values(BIZ_ECO.ensure().businesses).filter(b=>b.owner==='Jugador').forEach(b=>ops.push([
          `🏪 Promocionar ${b.name} (3 MB)`,()=>{const result=BIZ_ECO.promoteBusiness(b.id);toast(result);this.openSocialApp('feed');return ''}
        ]));
      }
      if(S.biz&&S.biz.type){
        ops.push([`🏪 Promocionar tu negocio (${S.biz.type})`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se publicó.';this.playerPost('promo',`¡Pasen por mi negocio (${S.biz.type})! Calidad garantizada para toda la isla. 🔥`,'#EmprendimientoCero');toast('🏪 Promoción publicada');this.openSocialApp('feed');return ''}]);
      }
      ops.push(['← Volver al Feed',()=>{this.openSocialApp('feed');return ''}]);
      show({n:'✍️ Nueva Publicación · CeroRed',phone:1,o:()=>ops},'Comparte momentos, logros o promociones. Tus amigos, conocidos y rivales reaccionarán según tu relación.');
      return;
    }

    if(curTab==='tendencias'){
      const counts={};
      l.posts.forEach(p=>{counts[p.hashtag]=(counts[p.hashtag]||0)+1});
      const topTags=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,6);
      const html=`<div class="card"><h4>🔥 Tendencias en Isla Cero</h4>${topTags.map(([t,c])=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd)"><b>${esc(t)}</b> — ${c} publicaciones</div>`).join('')}</div>`
        +`<div class="card"><h4>📊 Tu Reputación por Ámbitos</h4><div class="kv">`
        +`<div class="kvi"><small>Vecindario</small><strong>${l.rep.barrio}</strong></div>`
        +`<div class="kvi"><small>Trabajo</small><strong>${l.rep.trabajo}</strong></div>`
        +`<div class="kvi"><small>Comercios</small><strong>${l.rep.comercio}</strong></div>`
        +`<div class="kvi"><small>Digital</small><strong>${l.rep.digital}</strong></div></div></div>`
        +`<div class="card"><h4>🗣️ Rumores en circulación (${l.rumors.length})</h4>${l.rumors.slice(0,5).map(r=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px">• ${esc(r.currentText)} <small style="color:var(--mut)">(${r.knownBy.length} personas lo saben)</small></div>`).join('')||'<span style="color:var(--mut)">Sin rumores fuertes hoy.</span>'}</div>`;
      show({n:'🔥 Tendencias y Rumores · CeroRed',phone:1,o:()=>[['← Volver al Feed',()=>{this.openSocialApp('feed');return ''}]]},'Tendencias digitales y rumores activos.',html);
      return;
    }

    // Feed principal de CeroRed
    const feed=l.posts.slice(0,8);
    const html=`<div class="card" style="padding:7px 10px;font-size:11.5px"><b>🌐 CeroRed</b> · Siguiendo: ${l.following.length} · Reputación digital: <b>${l.rep.digital}</b></div>`
      +feed.map(p=>`<div class="card"><div style="display:flex;justify-content:space-between;font-size:12px"><b style="color:${p.visualCol}">● ${esc(p.author)}</b><small style="color:var(--mut)">Día ${p.d} · ${esc(p.hashtag)}</small></div>`
        +`<div style="margin:4px 0;padding:6px 8px;border-radius:6px;background:${p.visualCol}22;border-left:3px solid ${p.visualCol};font-size:11.5px"><b>${p.visualTag}</b><div style="margin-top:2px">${esc(p.text)}</div></div>`
        +`<div style="font-size:11px;color:var(--mut)">❤️ ${p.likes.length} · 💬 ${p.comments.length} · 🔁 ${p.shares||0}</div>`
        +(p.comments.length?`<div style="margin-top:3px;font-size:11px;border-top:1px solid var(--bd);padding-top:3px">${p.comments.slice(0,2).map(c=>`<div><b>${esc(c.author)}:</b> ${esc(c.text)}</div>`).join('')}</div>`:'')
        +`</div>`).join('');
    const ops=[
      ['✍️ Publicar en CeroRed (Foto / Logro / Estado)',()=>{this.openSocialApp('publicar');return ''}],
      ['🔥 Ver Tendencias, Reputación y Rumores',()=>{this.openSocialApp('tendencias');return ''}]
    ];
    if(feed[0]){
      const fp=feed[0];
      ops.push([fp.likes.includes('Jugador')?'✓ Ya reaccionaste a esta publicación':`❤️ Reaccionar y comentar post de ${fp.author}`,()=>{if(fp.likes.includes('Jugador')){toast('Ya reaccionaste a esta publicación.');return ''}if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se publicó la reacción.';fp.likes.push('Jugador');fp.comments.push({author:'Jugador',text:'¡Buena esa! 👏',d:S.d});if(fp.author!=='Jugador'){this.adjustRel(fp.author,'Jugador',{aff:3,know:2});this.onPlayerAction('react',fp.author,`Reaccionaste a la publicación de ${fp.author}.`)}toast(`Reaccionaste a la publicación de ${fp.author}.`);this.openSocialApp('feed');return ''}]);
      if(fp.author!=='Jugador')ops.push([`👤 Ver perfil de ${fp.author}`,()=>{this.openSocialApp('perfil',fp.author);return ''}]);
    }
    ops.push(['📰 Ir al Portal Diario Cero',()=>{this.openNewsPortal();return ''}]);
    ops.push(['← Volver a Internet CERO-NET',()=>{appInternet('news');return ''}]);
    show({n:'🌐 CeroRed · Red Social de Isla Cero',phone:1,o:()=>ops},'Red social viva de Isla Cero.',html);
  },

  openNewsPortal(catFilter){
    const l=this.ensure();
    if(cur&&cur.phone&&!usePhoneContent(`news:${catFilter||'all'}`,6)){
      show({n:'📰 Diario Cero · Sin Conexión',phone:1,o:()=>[['← Volver a CERO-NET',()=>{appInternet('news');return ''}]]},'📵 Esta sección necesita 6 MB y conexión. Las noticias ya cargadas siguen disponibles.');
      return;
    }
    this.syncWorldNews();
    const list=catFilter?l.newsPortal.filter(a=>a.cat===catFilter):l.newsPortal;
    const html=`<div class="card"><h4><span>📰 Diario Cero Digital</span><span>${catFilter?LIFE_NEWS_CATS[catFilter]:'Todas las secciones'}</span></h4>`
      +(list.length?list.slice(0,8).map(a=>`<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><div style="font-size:10.5px;color:var(--ac)">${LIFE_NEWS_CATS[a.cat]||a.cat} · Día ${a.d}</div><b>${esc(a.title)}</b><div style="font-size:11.5px;color:var(--mut)">${esc(a.summary)}</div></div>`).join(''):'<span style="color:var(--mut)">Sin artículos en esta sección todavía.</span>')+`</div>`;
    const ops=[
      ['📰 Todas las noticias',()=>{this.openNewsPortal('');return ''}],
      ['🏛️ República de Cero',()=>{this.openNewsPortal('nacional');return ''}],
      ['💵 Economía y Empresas',()=>{this.openNewsPortal('economia');return ''}],
      ['🚔 Seguridad y Sucesos',()=>{this.openNewsPortal('seguridad');return ''}],
      ['📍 Local y Cultura',()=>{this.openNewsPortal('local');return ''}],
      ['🌐 Ir a CeroRed (Red Social)',()=>{this.openSocialApp('feed');return ''}],
      ['← Volver a CERO-NET',()=>{appInternet('news');return ''}]
    ];
    show({n:'📰 Portal Diario Cero · Noticias Reales',phone:1,o:()=>ops},'Noticias generadas a partir de acontecimientos reales de Isla Cero.',html);
  },

  submitChatInput(threadId){
    if(typeof document==='undefined')return;
    const inp=document.getElementById('waInput');
    if(!inp)return;
    const txt=inp.value.trim();
    if(!txt)return;
    if(cur&&cur.phone&&typeof useData==='function'&&!useData(2)){
      if(typeof toast==='function')toast('📵 Sin datos móviles (se requieren 2 MB).');
      return;
    }
    const res=this.sendChat(threadId,txt);
    if(typeof toast==='function'&&res)toast(res);
    this.openChatApp(threadId);
  },

  openChatApp(threadId,tab='chats'){
    const l=this.ensure();
    this.processPendingReplies();
    // Importar mensajes pendientes de S.msgs hacia hilos de Cero-Chat si aún no existen
    if(Array.isArray(S.msgs)){
      S.msgs.slice().reverse().forEach(m=>{
        if(m&&m.from&&m.text){
          const tid=this.threadIdFor(m.from);
          const th=this.ensureThread(tid,m.from,false,[m.from]);
          if(!th.msgs.some(x=>x.from===m.from&&x.text===m.text&&x.d===m.d)){
            th.msgs.push({from:m.from,text:m.text,d:m.d||S.d,h:12,m:0});
            th.msgs=th.msgs.slice(-30);
            if(m.u)th.unread=(th.unread||0)+1;
          }
        }
      });
    }

    const avatarFor=name=>{
      const str=String(name||'?').trim();
      const parts=str.split(/\s+/);
      const init=(parts[0]?.[0]||'')+(parts[1]?.[0]||'');
      let h=0;for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;
      const cols=['#059669','#0284c7','#7c3aed','#d97706','#db2777','#0891b2','#dc2626'];
      return {init:(init||str.slice(0,2)).toUpperCase(),col:cols[h%cols.length]};
    };
    const relBadge=name=>{
      if(typeof isEnemy==='function'&&isEnemy(name))return '💀 Enemigo';
      if(S.social&&S.social.partner===name)return '❤️ Pareja';
      if(typeof isAlly==='function'&&isAlly(name))return '🤝 Pana';
      const r=typeof R==='function'?R(name):0;
      return r>=20?`⭐ Confianza (${r})`:r>=5?`🙂 Conocido (${r})`:'👤 Contacto';
    };

    if(threadId&&l.chats[threadId]){
      const th=l.chats[threadId];
      th.unread=0;
      if(Array.isArray(S.msgs))S.msgs.forEach(m=>{if(m&&m.from===th.name)m.u=0});
      const av=avatarFor(th.name);
      const statusTxt=th.blocked?'🚫 Bloqueado':th.pendingReply?'escribiendo…':(th.isGroup?`${th.members.length} participantes`:`${relBadge(th.name)} · en línea`);
      const bubbles=th.msgs.length
        ?th.msgs.slice(-14).map(m=>{
          const mine=m.from==='Jugador';
          const hh=String(m.h!=null?m.h:12).padStart(2,'0');
          const mm=String(m.m!=null?m.m:0).padStart(2,'0');
          return `<div class="wa-row-msg ${mine?'mine':'theirs'}"><div class="wa-bubble ${mine?'mine':'theirs'}">${(!mine&&th.isGroup)?`<div class="wa-sender">${esc(m.from)}</div>`:''}<div class="wa-msg-txt">${esc(m.text)}</div><div class="wa-msg-meta">${hh}:${mm}${mine?` <span class="wa-ticks">${esc(m.ticks||'✓✓')}</span>`:''}</div></div></div>`;
        }).join('')
        :'<div class="wa-empty">Envía un mensaje para iniciar la conversación en Cero-Chat.</div>';
      const quickBar=`<div class="wa-quick-chips">
        <button type="button" onclick="if(typeof useData==='function'&&!useData(2))return toast('📵 Sin datos (2 MB)');toast(LIFE.sendChat('${esc(threadId)}','¡Hola! ¿Cómo va todo por ahí?','charla'));LIFE.openChatApp('${esc(threadId)}')">👋 Saludar</button>
        <button type="button" onclick="if(typeof useData==='function'&&!useData(2))return toast('📵 Sin datos (2 MB)');toast(LIFE.sendChat('${esc(threadId)}','¿Tienes alguna misión o pista para mí?','mision'));LIFE.openChatApp('${esc(threadId)}')">📖 Misión</button>
        <button type="button" onclick="if(typeof useData==='function'&&!useData(2))return toast('📵 Sin datos (2 MB)');toast(LIFE.sendChat('${esc(threadId)}','¿Nos juntamos más tarde a compartir?','invitar'));LIFE.openChatApp('${esc(threadId)}')">🍻 Quedar</button>
        <button type="button" onclick="if(typeof useData==='function'&&!useData(2))return toast('📵 Sin datos (2 MB)');toast(LIFE.sendChat('${esc(threadId)}','¿Qué se anda comentando por el barrio?','chisme'));LIFE.openChatApp('${esc(threadId)}')">🗣️ Barrio</button>
        ${!th.isGroup?`<button type="button" onclick="toast(LIFE.sendChatMoney('${esc(threadId)}',15));LIFE.openChatApp('${esc(threadId)}')">💸 $15</button>`:''}
      </div>`;
      const html=`<div class="wa-shell">
        <div class="wa-top">
          <div class="wa-av" style="background:${av.col}">${th.isGroup?'👥':esc(av.init)}</div>
          <div class="wa-top-info"><strong>${esc(th.name)}</strong><small>${esc(statusTxt)}</small></div>
          ${!th.isGroup?`<button type="button" class="wa-gps-btn" onclick="LIFE.locateContact('${esc(th.name)}')" title="Marcar ubicación en GPS">📍 GPS</button>`:''}
        </div>
        <div class="wa-bubbles" id="waBubbles">${bubbles}</div>
        ${th.blocked?'<div class="wa-blocked-note">🚫 Conversación bloqueada. Desbloquéala abajo para escribir.</div>':quickBar+`<div class="wa-composer"><input id="waInput" type="text" maxlength="180" placeholder="Escribe un mensaje..." onkeydown="if(event.key==='Enter'){event.preventDefault();LIFE.submitChatInput('${esc(threadId)}')}"/><button type="button" onclick="LIFE.submitChatInput('${esc(threadId)}')" aria-label="Enviar">➤</button></div>`}
      </div>`;
      const ops=[
        ...(!th.isGroup?[['📍 Ubicar a '+th.name+' en el GPS',()=>{this.locateContact(th.name);return ''}]]:[]),
        [th.blocked?'🔓 Desbloquear contacto':'🚫 Bloquear conversación',()=>{th.blocked=th.blocked?0:1;if(!th.isGroup){if(th.blocked&&!l.blocked.includes(th.name))l.blocked.push(th.name);else l.blocked=l.blocked.filter(x=>x!==th.name)}this.openChatApp(threadId);return ''}],
        ['← Volver a Cero-Chat',()=>{this.openChatApp();return ''}]
      ];
      show({n:`💬 ${th.name} · Cero-Chat`,phone:1,o:()=>ops},`Chat con ${th.name} (${statusTxt}).`,html);
      setTimeout(()=>{const b=typeof document!=='undefined'&&document.getElementById('waBubbles');if(b)b.scrollTop=b.scrollHeight},15);
      return;
    }

    const allThreads=Object.values(l.chats).sort((a,b)=>((b.lastD||0)*1440+(b.lastT||0))-((a.lastD||0)*1440+(a.lastT||0)));
    const dmThreads=allThreads.filter(t=>!t.isGroup);
    const groupThreads=allThreads.filter(t=>t.isGroup);
    const unreadSum=this.unreadTotal();
    const tabsHtml=`<div class="wa-tabs">${[
      ['chats',`💬 Chats${unreadSum?` (${unreadSum})`:''}`],
      ['grupos',`👥 Grupos (${groupThreads.length})`],
      ['contactos','📒 Contactos']
    ].map(([k,lb])=>`<button type="button" class="wa-tab${tab===k?' on':''}" onclick="LIFE.openChatApp(null,'${k}')">${lb}</button>`).join('')}
    <button type="button" class="wa-tab" onclick="LIFE.openSocialApp('feed')">🌐 Estados</button></div>`;

    let listHtml='';
    if(tab==='contactos'){
      const roster=Array.from(new Set([
        ...(typeof CAST!=='undefined'?Object.keys(CAST):[]),
        'Doña Rosa','Chino, mecánico','Vecina Carmen','Mikey','Sofía, periodista','Lic. Vargas','Mateo, sindicalista','Camila, hotel','Doña Milagros','Doña Lourdes, casera'
      ]));
      listHtml=roster.map(name=>{
        const av=avatarFor(name);
        const role=(typeof CAST!=='undefined'&&CAST[name]&&CAST[name].role)?CAST[name].role:'Habitante de Isla Cero';
        return `<button type="button" class="wa-row" onclick="LIFE.startDirectChat('${esc(name)}')">
          <span class="wa-av" style="background:${av.col}">${esc(av.init)}</span>
          <span class="wa-row-body"><strong>${esc(name)}</strong><small>${esc(role)} · ${esc(relBadge(name))}</small></span>
          <span class="wa-row-right"><small style="color:#25d366">💬</small></span>
        </button>`;
      }).join('');
    }else{
      const shown=tab==='grupos'?groupThreads:dmThreads;
      listHtml=shown.length
        ?shown.map(th=>{
          const av=avatarFor(th.name);
          const last=th.msgs[th.msgs.length-1];
          const timeStr=last?`${String(last.h!=null?last.h:12).padStart(2,'0')}:${String(last.m!=null?last.m:0).padStart(2,'0')}`:'';
          return `<button type="button" class="wa-row" onclick="LIFE.openChatApp('${esc(th.id)}')">
            <span class="wa-av" style="background:${av.col}">${th.isGroup?'👥':esc(av.init)}</span>
            <span class="wa-row-body"><strong>${esc(th.name)}</strong><small>${last?esc(`${last.from==='Jugador'?'Tú: ':''}${last.text.slice(0,48)}${last.text.length>48?'…':''}`):'Toca para escribir…'}</small></span>
            <span class="wa-row-right"><small>${timeStr}</small>${th.unread?`<span class="wa-unread">${th.unread}</span>`:''}</span>
          </button>`;
        }).join('')
        :'<div class="wa-empty">Sin conversaciones aquí. Abre «📒 Contactos» para iniciar un chat.</div>';
    }

    const html=`<div class="wa-shell"><div class="wa-top wa-brand"><div class="wa-top-info"><strong>Cero-Chat</strong><small>Mensajería instantánea · República de Cero</small></div><span class="wa-online-dot">● 4G</span></div>${tabsHtml}<div class="wa-list">${listHtml}</div></div>`;
    const ops=[
      ['📒 Nuevo chat con un contacto',()=>{this.openChatApp(null,'contactos');return ''}],
      ['🌐 Abrir CeroRed (Red Social y Estados)',()=>{this.openSocialApp('feed');return ''}],
      ['👥 Ver Círculo Social y Facciones',()=>{menu('gente');return ''}],
      ['← Pantalla de Inicio',()=>{menu('home');return ''}]
    ];
    show({n:'💬 Cero-Chat · Mensajería',phone:1,o:()=>ops},'Mensajería privada, grupos vecinales y contactos de Isla Cero.',html);
  }
};
if(typeof window!=='undefined')window.LIFE=LIFE;
