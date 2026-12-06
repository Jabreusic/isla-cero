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
    if(l.profiles[name])return l.profiles[name];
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

  getRel(a,b){
    const l=this.ensure(),k=this.pairKey(a,b);
    if(!l.rels[k]){
      const mk=()=>({know:0,aff:0,trust:0,respect:0,attract:0,rival:0,resent:0,admire:0,debt:0});
      l.rels[k]={a:a<b?a:b,b:a<b?b:a,aToB:mk(),bToA:mk(),tag:'desconocido',sinceD:S.d};
    }
    return l.rels[k];
  },

  // Vista direccional desde `from` hacia `to`
  relSide(from,to){
    const r=this.getRel(from,to);
    return r.a===from?r.aToB:r.bToA;
  },

  adjustRel(from,to,delta,newTag){
    const r=this.getRel(from,to);
    const side=r.a===from?r.aToB:r.bToA;
    Object.entries(delta||{}).forEach(([k,v])=>{
      if(typeof side[k]==='number'){
        const min=(k==='aff'||k==='trust'||k==='respect')?-100:0;
        side[k]=clamp(Math.round(side[k]+v),min,100);
      }
    });
    if(newTag)r.tag=newTag;
    else this.recomputeTag(r);
    // Sincronizar con S.rel si involucra al jugador
    if(from==='Jugador'||to==='Jugador'){
      const other=from==='Jugador'?to:from;
      const npcToP=this.relSide(other,'Jugador');
      if(typeof S.rel[other]==='number'){
        const blend=Math.round((npcToP.aff+npcToP.trust)/2);
        if(Math.abs(blend-S.rel[other])>8)S.rel[other]=clamp(Math.round((S.rel[other]+blend)/2),-100,100);
      }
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
    return l.knowledge[name];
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
    const knowers=Array.from(new Set([origin,...(initialKnowers||[])]));
    const rum={
      id:`rum_${S.d}_${Math.floor(Math.random()*9999)}`,
      d:S.d,origin,subject,truth:truthText,currentText:truthText,
      distortion:0,knownBy:knowers,hops:0,
      sentiment:sentiment||0,domain:domain||'barrio'
    };
    l.rumors.unshift(rum);
    l.rumors=l.rumors.slice(0,25);
    if(typeof ECO!=='undefined')ECO.addRumor(truthText);
    return rum;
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

  // ---------- Portal de Noticias Diario Cero (basado en hechos reales del mundo) ----------
  publishArticle(cat,title,summary,refKey){
    const l=this.ensure();
    if(refKey&&l.newsPortal.some(a=>a.refKey===refKey))return null;
    const art={id:`art_${S.d}_${l.newsPortal.length}`,d:S.d,cat:cat||'local',title,summary,refKey:refKey||''};
    l.newsPortal.unshift(art);
    l.newsPortal=l.newsPortal.slice(0,40);
    return art;
  },

  syncWorldNews(){
    const l=this.ensure();
    const badSecs=Object.entries(S.sectors||{}).filter(([,v])=>v.st!=='normal');
    if(badSecs.length>0){
      this.publishArticle('sucesos',`Averías eléctricas afectan ${badSecs.length} sector(es) de Isla Cero`,`Vecinos reportan cortes en ${badSecs.slice(0,3).map(([k])=>SEC_LABELS[k]||k).join(', ')}. El Consorcio promete brigadas sin fecha clara.`,`sec_${S.d}_${badSecs.length}`);
    }
    if(S.ev==='alza')this.publishArticle('economia',`Alza de precios golpea el bolsillo (Factor x${PM.toFixed(2)})`,`Comerciantes y consumidores debaten en CeroRed el nuevo ajuste del Consorcio Cero.`,`ev_alza_${S.d}`);
    else if(S.ev==='huelga')this.publishArticle('politica',`Huelga de transporte paraliza rutas principales`,`Choferes de guaguas y conchos exigen reducción de peajes; tarifas exprés se duplican.`,`ev_huelga_${S.d}`);
    else if(S.ev==='tormenta')this.publishArticle('sucesos',`Tormenta tropical azota los 4 distritos`,`Autoridades recomiendan resguardo bajo techo y precaución ante cables caídos.`,`ev_torm_${S.d}`);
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
          this.publishArticle('seguridad',`Tensión comercial en ${nm} tras incidentes recientes`,`La administración reforzó vigilancia y los clientes debaten en redes sobre la seguridad del local.`,`eco_biz_${bId}_${bs.incidents}`);
        }
      });
    }
    if(!l.newsPortal.length){
      this.publishArticle('nacional','República de Cero debate nuevos impuestos y servicios básicos','Mientras el gobierno promete modernización, los barrios exigen luz estable y agua diaria.',`init_nac_${S.d}`);
    }
  },

  // ---------- Mensajería Privada y Grupos (Cero-Chat) ----------
  ensureThread(id,name,isGroup,members){
    const l=this.ensure();
    if(!l.chats[id]){
      l.chats[id]={id,name,isGroup:!!isGroup,members:members||[name],blocked:0,unread:0,msgs:[],lastD:S.d};
    }
    return l.chats[id];
  },

  receiveChat(threadId,from,text,isGroup,members){
    const l=this.ensure();
    if(l.blocked.includes(from))return null;
    const th=this.ensureThread(threadId,isGroup?threadId:from,isGroup,members||[from]);
    if(th.blocked)return null;
    th.msgs.push({from,text,d:S.d,h:Math.floor(S.t/60)});
    th.msgs=th.msgs.slice(-30);
    th.unread=(th.unread||0)+1;
    th.lastD=S.d;
    // Sincronizar notificación en bandeja general S.msgs
    if(!isGroup&&typeof msg==='function')msg(from,text);
    return th;
  },

  sendChat(threadId,text,topic){
    const l=this.ensure(),th=l.chats[threadId];
    if(!th)return 'Conversación no encontrada.';
    if(th.blocked)return 'Tienes bloqueada esta conversación.';
    th.msgs.push({from:'Jugador',text,d:S.d,h:Math.floor(S.t/60)});
    th.msgs=th.msgs.slice(-30);
    th.lastD=S.d;
    // Calcular respuesta diferida realista según personalidad/horario/relación
    const responder=th.isGroup?th.members[Math.floor(Math.random()*th.members.length)]:th.name;
    const pr=this.profile(responder);
    const rel=this.relSide(responder,'Jugador');
    const delayMins=rel.aff<=-20?240:(pr.traits.extro>60?15:75);
    th.pendingReply={who:responder,dueMin:(S.d*1440+S.t)+delayMins,topic:topic||'charla'};
    if(!th.isGroup){
      this.adjustRel(responder,'Jugador',{know:3,aff:rel.aff<-20?0:2});
      this.revealClue(responder,4,'chat');
    }
    save();
    return delayMins<=20?`Mensaje enviado a ${th.name} (en línea, responderá pronto).`:`Mensaje enviado a ${th.name} (visto · puede tardar según su horario).`;
  },

  processPendingReplies(){
    const l=this.ensure(),nowAbs=S.d*1440+S.t;
    Object.values(l.chats).forEach(th=>{
      if(!th.pendingReply||nowAbs<th.pendingReply.dueMin)return;
      const {who,topic}=th.pendingReply;
      th.pendingReply=null;
      const pr=this.profile(who),rel=this.relSide(who,'Jugador');
      let reply='';
      if(rel.aff<=-20||rel.resent>=35)reply=`Mira, ahora mismo no tengo ganas de hablar contigo.`;
      else if(topic==='invitar')reply=pr.traits.extro>45?`¡Claro que sí! Me apunto. Nos vemos por ${pr.tastes.place} cuando puedas.`:`Déjame cuadrar mi horario y te confirmo, gracias por pensar en mí.`;
      else if(topic==='chisme'){
        const rum=l.rumors[0];
        reply=rum?`Oye, no digas que fui yo, pero: ${rum.currentText}`:`Todo tranquilo por ahora, solo los precios subiendo como siempre.`;
      }else{
        reply=`Todo bien por aquí, escuchando un poco de ${pr.tastes.music}. ¿Cómo te va con tus planes en la isla?`;
      }
      th.msgs.push({from:who,text:reply,d:S.d,h:Math.floor(S.t/60)});
      th.msgs=th.msgs.slice(-30);
      th.unread=(th.unread||0)+1;
      th.lastD=S.d;
    });
  },

  // ---------- Vida Social Autónoma (NPC ↔ NPC sin intervención del jugador) ----------
  autonomousSocialStep(){
    const l=this.ensure(),names=this.allNpcNames();
    if(names.length<4)return;
    // 1. Amistad o cercanía espontánea entre dos vecinos con gustos/barrio afines
    for(let tries=0;tries<4;tries++){
      const a=names[Math.floor(Math.random()*names.length)];
      const b=names[Math.floor(Math.random()*names.length)];
      if(a===b)continue;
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
    // 2. Posible fricción o discusión entre dos NPCs (impulsivos o rivales)
    if(Math.random()<.55){
      const imp=names.filter(n=>this.profile(n).traits.impulsive>=45);
      if(imp.length>=2){
        const a=imp[Math.floor(Math.random()*imp.length)];
        const b=imp.find(x=>x!==a);
        if(b){
          const rel=this.getRel(a,b);
          if(rel.tag!=='familia'){
            this.adjustRel(a,b,{know:10,aff:-24,rival:22,resent:20});
            this.adjustRel(b,a,{know:10,aff:-24,rival:22,resent:20});
            this.addMemory('discusion',[a,b],`${a} y ${b} tuvieron una discusión fuerte en público.`,3,-55,[a,b]);
            this.startRumor(a,b,`${a} y ${b} discutieron fuerte frente a varios vecinos`, -1, 'barrio', [a,b]);
          }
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
    if(starter&&l.profiles[starter]){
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
    this.profile(npcName);
    if(kind==='help'||kind==='gift'){
      this.adjustRel(npcName,'Jugador',{know:8,aff:12,trust:10,respect:6});
      this.adjustRel('Jugador',npcName,{know:8,aff:8,trust:8});
      this.addMemory('favor',[npcName,'Jugador'],context||`Ayudaste a ${npcName} cuando lo necesitaba.`,4,65,[npcName,'Jugador']);
      this.revealClue(npcName,12,'favor');
      this.addRep('barrio',2);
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
    save();
  },

  // ---------- Conversación Contextual No Repetitiva ----------
  converse(npc){
    const name=npc.n,pr=this.profile(name),kn=this.getKnowledge(name);
    const rel=this.relSide(name,'Jugador');
    const mems=this.memoriesFor(name,'Jugador');
    const h=S.t/60,dn=DINFO[distAt(pl.x,pl.z)]?.n||'la isla';
    const greet=h<12?'Buenos días':h<19?'Buenas tardes':'Buenas noches';

    // Registrar interacción y descubrimiento progresivo
    S.met[name]=1;
    this.adjustRel(name,'Jugador',{know:6,aff:rel.aff<-20?0:3});
    this.adjustRel('Jugador',name,{know:6});
    const clue=this.revealClue(name,10,'conversación');

    // Construir respuesta contextual (evitando repetir la última frase)
    const lines=[];
    if(typeof NPC_MIND!=='undefined'){
      const ctxLine=NPC_MIND.contextualDialogue(npc);
      if(ctxLine)lines.push(ctxLine);
    }
    if(mems.length&&mems[0].importance>=3){
      const m=mems[0];
      if(m.emotion>20)lines.push(`${greet}. Todavía me acuerdo del día ${m.d} cuando me echaste la mano (${m.context}). Eso no se olvida.`);
      else if(m.emotion<-20)lines.push(`No creas que olvidé lo del día ${m.d}: ${m.context}. Conmigo anda suave.`);
    }
    if(kn.level<20){
      lines.push(`${greet}, vecino/a. Por aquí en ${dn} todo el mundo anda corriendo. (${pr.speech}).`);
    }else if(kn.level<50){
      lines.push(`Oye, ya que nos vemos seguido: a mí me despeja la mente ${pr.tastes.hobby.toLowerCase()} y escuchar ${pr.tastes.music}.`);
    }else if(kn.level<80){
      lines.push(`Te digo la verdad porque ya hay confianza: ${pr.econ}. Mi meta es ${pr.aspiration.toLowerCase()}.`);
    }else{
      lines.push(`Entre tú y yo, sin que salga de aquí: ${pr.privateInfo.secret}. Confío en que lo guardes.`);
    }
    // Rumor que este NPC conoce
    const l=this.ensure();
    const myRum=l.rumors.find(r=>r.knownBy.includes(name));
    if(myRum)lines.push(`Por cierto, ¿escuchaste? ${myRum.currentText}`);

    const filt=lines.filter(x=>x!==npc._lastLifeSay);
    const pick=(filt.length?filt:lines)[Math.floor(Math.random()*(filt.length?filt.length:lines.length))];
    npc._lastLifeSay=pick;

    return `${name} (${this.getRel(name,'Jugador').tag} · Conocimiento ${kn.level}%):\n«${pick}»${clue?`\n\n🔍 Descubriste sobre ${name}: ${clue.txt}.`:''}`;
  },

  // Tick diario y horario (ligero, basado en eventos — nunca por fotograma!)
  dailyTick(){
    const l=this.ensure();
    if(l.lastDailyD===S.d)return;
    l.lastDailyD=S.d;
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
  },

  // ---------- UI: CeroRed (Red Social), Diario Cero (Noticias) y Cero-Chat (Mensajería) ----------
  openSocialApp(tab,targetNpc){
    const l=this.ensure(),curTab=tab||'feed';
    this.processPendingReplies();

    if(curTab==='perfil'&&targetNpc){
      const pr=this.profile(targetNpc),kn=this.getKnowledge(targetNpc);
      const r=this.getRel('Jugador',targetNpc),npcToP=this.relSide(targetNpc,'Jugador');
      const isFol=l.following.includes(targetNpc);
      const npcPosts=l.posts.filter(p=>p.author===targetNpc).slice(0,4);
      const privHtml=kn.revealed.length
        ?kn.revealed.map(k=>{
          const map={job:pr.job,music:`Música: ${pr.tastes.music}`,food:`Comida: ${pr.tastes.food}`,hobby:`Afición: ${pr.tastes.hobby}`,dislikes:`Detesta: ${pr.tastes.dislikes}`,econ:`Economía: ${pr.econ}`,aspiration:`Meta: ${pr.aspiration}`,romance:`Sentimental: ${pr.privateInfo.romance}`,secret:`🤫 Secreto: ${pr.privateInfo.secret}`};
          return `<div>• ${esc(map[k]||k)}</div>`;
        }).join('')
        :'<span style="color:var(--mut)">🔒 Información privada oculta. Conversa y convive más para descubrir quién es realmente.</span>';
      const html=`<div class="card"><h4><span style="color:${pr.avatarCol}">● ${esc(targetNpc)}</span><span>${pr.followers} seg.</span></h4>`
        +`<div style="font-size:12px;margin-bottom:4px">${esc(pr.bio)}</div>`
        +`<div style="font-size:11px;color:var(--mut)">Relación: <b>${esc(r.tag)}</b> · Cómo te ve: Afinidad ${npcToP.aff} · Confianza ${npcToP.trust} · Descubrimiento ${kn.level}%</div></div>`
        +`<div class="card"><h4>🔍 Lo que has descubierto (Privacidad)</h4><div style="font-size:11.5px">${privHtml}</div></div>`
        +`<div class="card"><h4>📸 Publicaciones recientes</h4>${npcPosts.length?npcPosts.map(p=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>Día ${p.d}</b> · ${esc(p.text)} <small style="color:var(--mut)">(${p.likes.length} ❤️)</small></div>`).join(''):'<span style="color:var(--mut)">No suele publicar a menudo.</span>'}</div>`;
      show({n:`👤 Perfil CeroRed · ${targetNpc}`,phone:1,o:()=>[
        [isFol?'✓ Siguiendo (Dejar de seguir)':'➕ Seguir perfil',()=>{if(isFol)l.following=l.following.filter(x=>x!==targetNpc);else l.following.push(targetNpc);this.openSocialApp('perfil',targetNpc);return ''}],
        ['💬 Enviar mensaje privado (Cero-Chat)',()=>{this.ensureThread(`dm_${targetNpc}`,targetNpc,false,[targetNpc]);this.openChatApp(`dm_${targetNpc}`);return ''}],
        ['← Volver a CeroRed',()=>{this.openSocialApp('feed');return ''}]
      ]},`Perfil digital de ${targetNpc} en CeroRed.`,html);
      return;
    }

    if(curTab==='publicar'){
      const ops=[
        ['📸 Publicar foto de tu día en Isla Cero',()=>{this.playerPost('foto',`Recorriendo ${DINFO[distAt(pl.x,pl.z)].n} hoy. ¡Seguimos en pie!`,'#VidaEnCero');toast('📸 Publicado en CeroRed');this.openSocialApp('feed');return ''}],
        ['💬 Quejarse de los apagones / precios',()=>{this.playerPost('estado','Otro día más con precios por las nubes y la red CERO fallando... ¿hasta cuándo?','#RealidadCero');toast('💬 Publicado en CeroRed');this.openSocialApp('feed');return ''}],
      ];
      if(S.edu&&S.edu.transcript&&S.edu.transcript.length){
        const lt=S.edu.transcript[S.edu.transcript.length-1];
        ops.push([`🎓 Presumir logro: ${lt.title}`,()=>{this.playerPost('logro',`¡Oficialmente certificado en ${lt.title} (${lt.code})! El esfuerzo rinde frutos. 🎓`,'#OrgulloCero');toast('🎓 Logro compartido en CeroRed');this.openSocialApp('feed');return ''}]);
      }
      if(S.biz&&S.biz.type){
        ops.push([`🏪 Promocionar tu negocio (${S.biz.type})`,()=>{this.playerPost('promo',`¡Pasen por mi negocio (${S.biz.type})! Calidad garantizada para toda la isla. 🔥`,'#EmprendimientoCero');toast('🏪 Promoción publicada');this.openSocialApp('feed');return ''}]);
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
      ops.push([`❤️ Reaccionar y comentar post de ${fp.author}`,()=>{if(!fp.likes.includes('Jugador'))fp.likes.push('Jugador');fp.comments.push({author:'Jugador',text:'¡Buena esa! 👏',d:S.d});if(fp.author!=='Jugador')this.adjustRel(fp.author,'Jugador',{aff:3,know:2});toast(`Reaccionaste a la publicación de ${fp.author}.`);this.openSocialApp('feed');return ''}]);
      if(fp.author!=='Jugador')ops.push([`👤 Ver perfil de ${fp.author}`,()=>{this.openSocialApp('perfil',fp.author);return ''}]);
    }
    ops.push(['📰 Ir al Portal Diario Cero',()=>{this.openNewsPortal();return ''}]);
    ops.push(['← Volver a Internet CERO-NET',()=>{appInternet('news');return ''}]);
    show({n:'🌐 CeroRed · Red Social de Isla Cero',phone:1,o:()=>ops},'Red social viva de Isla Cero.',html);
  },

  openNewsPortal(catFilter){
    const l=this.ensure();
    this.syncWorldNews();
    const list=catFilter?l.newsPortal.filter(a=>a.cat===catFilter):l.newsPortal;
    const html=`<div class="card"><h4><span>📰 Diario Cero Digital</span><span>${catFilter?LIFE_NEWS_CATS[catFilter]:'Todas las secciones'}</span></h4>`
      +(list.length?list.slice(0,8).map(a=>`<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><div style="font-size:10.5px;color:var(--ac)">${LIFE_NEWS_CATS[a.cat]||a.cat} · Día ${a.d}</div><b>${esc(a.title)}</b><div style="font-size:11.5px;color:var(--mut)">${esc(a.summary)}</div></div>`).join(''):'<span style="color:var(--mut)">Sin artículos en esta sección todavía.</span>')+`</div>`;
    const ops=[
      ['📰 Todas las noticias',()=>{this.openNewsPortal('');return ''}],
      ['💵 Economía y Empresas',()=>{this.openNewsPortal('economia');return ''}],
      ['🚔 Seguridad y Sucesos',()=>{this.openNewsPortal('seguridad');return ''}],
      ['📍 Local y Cultura',()=>{this.openNewsPortal('local');return ''}],
      ['🌐 Ir a CeroRed (Red Social)',()=>{this.openSocialApp('feed');return ''}],
      ['← Volver a CERO-NET',()=>{appInternet('news');return ''}]
    ];
    show({n:'📰 Portal Diario Cero · Noticias Reales',phone:1,o:()=>ops},'Noticias generadas a partir de acontecimientos reales de Isla Cero.',html);
  },

  openChatApp(threadId){
    const l=this.ensure();
    this.processPendingReplies();
    if(threadId&&l.chats[threadId]){
      const th=l.chats[threadId];
      th.unread=0;
      const html=`<div class="card"><h4><span>${th.isGroup?'👥':'💬'} ${esc(th.name)}</span><span>${th.blocked?'🚫 Bloqueado':'Activo'}</span></h4>`
        +(th.msgs.length?th.msgs.slice(-8).map(m=>`<div class="chat" style="${m.from==='Jugador'?'border-left:3px solid #2563eb':''}"><b><span>${esc(m.from)}</span><small>Día ${m.d} · ${String(m.h||0).padStart(2,'0')}:00</small></b><p>${esc(m.text)}</p></div>`).join(''):'<span style="color:var(--mut)">Inicia la conversación.</span>')+`</div>`;
      const ops=[
        ['👋 Saludar y preguntar cómo va todo',()=>{toast(this.sendChat(threadId,'¡Hola! ¿Cómo va todo por ahí?','charla'));this.openChatApp(threadId);return ''}],
        ['🍻 Invitar a salir / organizar reunión',()=>{toast(this.sendChat(threadId,'¿Qué tal si nos juntamos más tarde a compartir?','invitar'));this.openChatApp(threadId);return ''}],
        ['🗣️ Preguntar qué se comenta en el barrio',()=>{toast(this.sendChat(threadId,'Oye, ¿qué se anda comentando hoy por la isla?','chisme'));this.openChatApp(threadId);return ''}],
        [th.blocked?'🔓 Desbloquear contacto':'🚫 Bloquear conversación',()=>{th.blocked=th.blocked?0:1;if(!th.isGroup){if(th.blocked&&!l.blocked.includes(th.name))l.blocked.push(th.name);else l.blocked=l.blocked.filter(x=>x!==th.name)}this.openChatApp(threadId);return ''}],
        ['← Volver a Cero-Chat',()=>{this.openChatApp();return ''}]
      ];
      show({n:`💬 ${th.name}`,phone:1,o:()=>ops},'Mensajería privada y grupal Cero-Chat.',html);
      return;
    }

    const threads=Object.values(l.chats).sort((a,b)=>(b.lastD||0)-(a.lastD||0));
    const html=`<div class="card"><h4>💬 Conversaciones y Grupos (${threads.length})</h4>`
      +threads.slice(0,8).map(th=>{
        const last=th.msgs[th.msgs.length-1];
        return `<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${th.isGroup?'👥':'👤'} ${esc(th.name)}</b> ${th.unread?`<span class="pill" style="background:#7c3aed;color:#fff">${th.unread}</span>`:''}<div style="color:var(--mut)">${last?esc(`${last.from}: ${last.text.slice(0,55)}`):'Sin mensajes aún'}</div></div>`;
      }).join('')+`</div>`;
    const ops=threads.slice(0,7).map(th=>[`${th.isGroup?'👥':'💬'} ${th.name}${th.unread?` (${th.unread})`:''}`,()=>{this.openChatApp(th.id);return ''}]);
    ops.push(['📨 Ver bandeja clásica de notificaciones',()=>{menu('msg_legacy');return ''}]);
    ops.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
    show({n:'💬 Cero-Chat · Mensajería y Grupos',phone:1,o:()=>ops},'Mensajes privados, grupos vecinales y contactos.',html);
  }
};
