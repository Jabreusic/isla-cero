// Banco de conversaciones y crónica pública de República de Cero.
// Las frases se construyen a partir del estado guardado; no inventan sucesos.
var DIALOGUE_WORLD={
  // Cada entrada tiene una situación, una reacción y una consecuencia práctica.
  EVENTS:{
    apagon:{cat:'nacional',title:'Apagones alteran la jornada en República de Cero',detail:'Hogares y comercios ajustan sus horarios mientras se revisa la red eléctrica.',feel:'preocupación',lines:['Otra vez se fue la luz; estoy calculando cuánto aguanta la comida.','Con el apagón cambié mis planes y busqué un lugar con respaldo.','Avisa a los vecinos si sabes cuándo vuelve la electricidad.']},
    alza:{cat:'economia',title:'Suben los precios de la canasta en República de Cero',detail:'Los comercios ajustan sus precios y las familias comparan dónde comprar.',feel:'preocupación',lines:['Esta alza me obligó a revisar lo que compro; cada moneda cuenta.','Hoy la gente pregunta los precios antes de entrar al colmado.','Si siguen subiendo los víveres, tocará comprar entre vecinos.']},
    huelga:{cat:'nacional',title:'La huelga de transporte altera las rutas del país',detail:'Choferes reclaman por los peajes y usuarios buscan rutas alternativas.',feel:'frustración',lines:['La huelga me cambió la ruta al trabajo; salí más temprano.','Hay gente que hoy no pudo llegar al turno por la falta de guaguas.','Entiendo el reclamo, pero el pasaje también nos pesa a quienes viajamos.']},
    tormenta:{cat:'nacional',title:'Tormenta afecta a comunidades de República de Cero',detail:'Lluvias y viento complican la movilidad y los servicios; se recomienda resguardo.',feel:'inquietud',lines:['Con esta tormenta, primero aseguro la casa y luego salgo.','Si ves un cable caído, avisa y aléjate; esto no es juego.','Ojalá las brigadas lleguen también a los barrios apartados.']},
    redada:{cat:'seguridad',title:'Operativo policial modifica la circulación en Distrito Central',detail:'Hay controles y demoras en varios accesos de la zona.',feel:'cautela',lines:['Hay controles en el centro; llevo mis documentos a mano.','El operativo pone a todo el mundo nervioso, aunque uno solo vaya a trabajar.','Antes de repetir lo que dicen de la redada, prefiero saber qué ocurrió.']}
  },
  TOPICS:{
    barrio:['En {place} el día empieza temprano; hoy me preocupa {concern}.','La gente de {place} se organiza cuando falla algo. Yo puedo ayudar con {help}.','Si preguntas por {place}, escucha a quienes viven aquí; cada calle tiene su historia.'],
    trabajo:['En mi oficio de {job}, {concern} cambia el turno entero.','Hoy tengo pendiente {task}; después puedo descansar un rato.','Para ganarse la vida aquí hay que contar también el costo de moverse.'],
    comida:['Si falta agua o luz, hasta preparar comida se complica.','Yo prefiero {food}; cuando puedo, compro cerca de casa.','Antes de llevarme algo, miro si está fresco y cuánto cuesta.'],
    musica:['Cuando termino el turno pongo {music}; me ayuda a soltar la tensión.','Por aquí cada quien tiene su ritmo, pero la música reúne a la gente.','Si hay un coro tranquilo después del trabajo, me quedo un rato.'],
    familia:['En casa hablamos de cómo repartir los gastos y los mandados.','A veces uno se preocupa por los suyos y no lo dice en voz alta.','Cuando alguien de la familia necesita ayuda, trato de sacar tiempo.'],
    planes:['Quiero llegar a {goal}; por ahora voy resolviendo paso a paso.','Estoy pensando cómo ahorrar sin descuidar lo de hoy.','Mi próximo paso depende de que el trabajo y los servicios se estabilicen.'],
    general:['Hoy tengo la cabeza en {concern}. ¿Cómo va tu día?','Acabo de salir de {task}; todavía estoy organizando lo que sigue.','Por {place} siempre hay algo que resolver entre todos.']
  },
  NEEDS:{hambre:['Tengo hambre; necesito comer antes de seguir.','No he comido bien hoy y se me nota.'],sed:['Hace calor y necesito agua.','Voy a buscar algo de beber antes de continuar.'],sueno:['Dormí poco; hoy voy más despacio.','Me vendría bien terminar el turno y descansar.'],higiene:['Necesito agua para asearme y aquí está escasa.','Voy a buscar dónde lavar la ropa y darme un baño.'],salud:['No me encuentro bien; voy a atenderme.','Hoy la salud va primero, el resto puede esperar.'],social:['Me alegró que te acercaras a conversar.','Llevaba rato sin hablar con nadie con calma.']},
  OBJECTS:{nevera:['Revisa si la nevera tiene luz; sin frío se pierde la comida.','Si la nevera dejó de enfriar, hay que mover lo perecedero.'],generador:['El generador ayuda en el apagón, pero hay que contar el combustible.','Antes de encender el generador, compruebo que haya ventilación.'],ducha:['Sin presión de agua, la ducha no resuelve nada.','Voy a averiguar si ya volvió el agua antes de bañarme.'],computadora:['Con CERORED caído, la computadora sirve para trabajar sin conexión.','Necesito luz y red para terminar lo que hago en la computadora.'],pos:['Si la red cae, toca cobrar en efectivo y llevar la cuenta.','El terminal de pago depende de luz y conexión.'],estufa:['Si falla el combustible, habrá que cocinar de otra manera.','Una comida caliente cambia el ánimo después del turno.']},
  ROLE_LINES:{comerciante:['Si se corta la luz, reviso primero la mercancía fría.','Hoy me preguntaron por el precio antes que por la marca.'],mecanico:['Una avería pequeña se vuelve grande si nadie la revisa a tiempo.','En el taller siempre aparece alguien que necesita llegar al trabajo.'],tecnico:['Primero confirmo la falla; después digo cuánto tardará la reparación.','Un cable arreglado aquí puede devolverle la luz a varias casas.'],salud:['Cuando alguien llega enfermo, escucho los síntomas antes de recomendar nada.','La falta de agua limpia termina llenando la consulta.'],agricultor:['Si la ruta del puerto se atrasa, la cosecha pierde valor.','Miro el tiempo antes de sacar producto hacia el mercado.'],industrial:['Un retraso en el puerto cambia el turno de todos.','Aquí se nota enseguida cuando falta transporte o electricidad.'],residente:['Estoy pendiente de los servicios de mi sector.','Hay días en que todo depende de que pase la guagua.']},
  contextualTopics(npc){
    if(!npc||!npc.n)return [];
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const profile=typeof LIFE!=='undefined'?LIFE.profile(npc.n):null;
    const role=mind&&mind.occupation||profile&&profile.job&&String(profile.job).toLowerCase();
    const rel=typeof LIFE!=='undefined'?LIFE.getRel(npc.n,'Jugador'):null;
    let trust=0;
    if(rel){
      const side=rel.a===npc.n?rel.aToB:rel.bToA;
      trust=side&&side.trust||0;
    }
    const needs=mind&&mind.needs||npc.L||{};
    const ctx=this.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}});
    const topics=[
      {id:'general',label:'Hablar de cómo va el día',category:'vida',priority:20,intention:'conocer',reason:'El NPC puede hablar de su situación inmediata.'},
      {id:'barrio',label:`Hablar de ${ctx.label}`,category:'lugar',priority:40,intention:'informarse',reason:'El tema está ligado al distrito actual del NPC.'},
      {id:'planes',label:'Hablar de planes futuros',category:'aspiraciones',priority:35,intention:'conocer',reason:'El NPC tiene una aspiración persistente registrada.'}
    ];
    if(needs.hambre<30||needs.h<30)topics.push({id:'comida',label:'Hablar de comida y provisiones',category:'necesidad',priority:85,intention:'ayudar',reason:'La necesidad de hambre del NPC está por debajo del umbral crítico.'});
    if(needs.sed<30||needs.thirst<30)topics.push({id:'objetos',label:'Hablar de agua y objetos útiles',category:'necesidad',priority:82,intention:'ayudar',reason:'La necesidad de agua del NPC está por debajo del umbral crítico.'});
    if(needs.salud<30||needs.hp<50)topics.push({id:'objetos',label:'Hablar de atención y servicios',category:'necesidad',priority:88,intention:'ayudar',reason:'La necesidad de salud o heridas están activas.'});
    if(/comerciante|Rosa/i.test(role||npc.n))topics.push({id:'trabajo',label:'Preguntar por mercancía y ventas',category:'negocio',priority:78,intention:'informarse',reason:'El NPC administra o participa en un comercio real.'});
    if(/mecanic|Chino/i.test(role||npc.n))topics.push({id:'trabajo',label:'Preguntar por el taller y los repuestos',category:'negocio',priority:78,intention:'informarse',reason:'El NPC tiene un taller, empleados o una actividad mecánica registrada.'});
    if(/periodista|Sofía/i.test(role||npc.n))topics.push({id:'noticias',label:'Preguntar por investigaciones y pruebas',category:'informacion',priority:80,intention:'informarse',reason:'El oficio periodístico y las pruebas conocidas respaldan el tema.'});
    if(/sindical|Mateo/i.test(role||npc.n))topics.push({id:'trabajo',label:'Hablar de condiciones laborales',category:'contrato',priority:82,intention:'negociar',reason:'El NPC tiene actividad sindical y condiciones laborales existentes.'});
    if(/hotel|Camila/i.test(role||npc.n))topics.push({id:'trabajo',label:'Hablar de empleo y turnos del hotel',category:'empleo',priority:78,intention:'informarse',reason:'El NPC trabaja en turnos hoteleros reales.'});
    if(trust>=20)topics.push({id:'familia',label:'Hablar de familia y vida personal',category:'personal',priority:55,intention:'conocer',reason:`La relación tiene ${trust}% de confianza, suficiente para entrar en asuntos personales.`});
    if(S.ev)topics.push({id:'noticias',label:'Hablar del acontecimiento reciente',category:'noticia',priority:75,intention:'informarse',reason:`Existe un acontecimiento mundial activo: ${S.ev}.`});
    const unique=new Map();
    topics.forEach(topic=>{const key=topic.id+':'+topic.label;if(!unique.has(key))unique.set(key,topic)});
    return Array.from(unique.values()).sort((a,b)=>b.priority-a.priority);
  },
  conversationDiagnostic(npc){
    if(!npc||!npc.n)return null;
    const topics=this.contextualTopics(npc);
    return {npc:npc.n,selectedTopics:topics,alternatives:topics.map(topic=>topic.id),dataSources:['NPC_MIND','LIFE','DIALOGUE_WORLD','S']};
  },
  emotion(npc,mind){
    const ctx=this.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}});
    if(ctx.low&&ctx.low[0]==='hambre')return'preocupación';
    if(ctx.low&&ctx.low[0]==='sueno')return'cansancio';
    if(ctx.low&&ctx.low[0]==='salud')return'preocupación';
    if(typeof S!=='undefined'&&S.ev==='huelga')return'frustración';
    if(typeof S!=='undefined'&&S.ev==='tormenta')return'preocupación';
    if(typeof LIFE!=='undefined'){
      const rel=LIFE.relSide(npc.n,'Jugador');
      if(rel&&rel.resent>=25)return'enojo';
      if(rel&&rel.aff>=45)return'entusiasmo';
    }
    return'calma';
  },
  personalitySpeech(npc,profile,text){
    const speech=profile&&profile.speech||'amable y pausado';
    const emotion=typeof LIFE!=='undefined'&&LIFE.socialState(npc).pressure;
    if(speech==='formal y medido')return text.replace(/qué lo qué|mano|tú sabes|jevi|pila/gi,'');
    if(speech==='cortante y reservado')return text.replace(/¡|!|muchacho|amigo/gi,'');
    if(speech==='expresivo y bromista'&&!/!/.test(text))return text.replace(/\.$/,'.');
    if(emotion==='salud'||emotion==='cansancio')return text.replace(/./,m=>m);
    return text;
  },
  district(npc,mind){const pos=typeof pp==='function'?pp(npc):[npc.x||npc.px||0,npc.z||npc.pz||0];return typeof distAt==='function'?distAt(pos[0],pos[1]):mind.district||'barrio'},
  pick(mind,key,lines){if(!lines||!lines.length)return '';const hist=mind.dialogueHistory||(mind.dialogueHistory={});const used=hist[key]||[];const candidates=lines.map((_,i)=>i).filter(i=>!used.includes(i));const pool=candidates.length?candidates:lines.map((_,i)=>i);const index=pool[Math.floor(Math.random()*pool.length)];hist[key]=used.concat(index).slice(-Math.min(2,lines.length-1)||undefined);return lines[index]},
  situation(npc,mind){
    const d=this.district(npc,mind),label=typeof DINFO!=='undefined'&&DINFO[d]?DINFO[d].n:d;
    const ns=mind.needs||{};const low=Object.entries(ns).filter(([k,v])=>this.NEEDS[k]&&v<30).sort((a,b)=>a[1]-b[1])[0];
    let concern=low?low[0]:'los servicios',help='un mandado',task=(mind.lastDecision||'mi trabajo').replace(/_/g,' ');
    const sec=typeof S!=='undefined'&&S.sectors||{};const cut=Object.entries(sec).find(([k,v])=>v&&v.st!=='normal'&&(k===d||String(k).includes(d)));
    if(cut)concern='el apagón';
    if(typeof INFRA!=='undefined'&&S.infra&&S.infra.water&&S.infra.water.reservoirs){const r=S.infra.water.reservoirs[d];if(r&&r.pressure<25)concern='la presión del agua'}
    if(S.ev==='huelga')concern='el transporte';
    if(S.ev==='tormenta')concern='la tormenta';
    if(S.ev==='alza')concern='los precios';
    if(cut)help='avisar a la cuadrilla';
    return {d,label,low,concern,help,task};
  },
  line(npc,topic){
    if(!npc||!npc.n)return '';
    const mind=NPC_MIND.getMind(npc.n,npc),ctx=this.situation(npc,mind),profile=typeof LIFE!=='undefined'?LIFE.profile(npc.n):null;
    const rel=typeof LIFE!=='undefined'?LIFE.getRel(npc.n,'Jugador'):null;
    const role=mind.occupation||'residente';const entries=[];
    const awareness=NPC_MIND.getPlayerAwareness(npc.n,npc);const action=(awareness.events||[]).find(e=>e.actor==='Jugador'&&S.d-e.d<=7);
    if(action&&action.effect==='benefit')entries.push(`Todavía recuerdo que me ayudaste: ${action.detail} Me dio alivio.`);
    if(action&&(action.effect==='harm'||action.effect==='damage'))entries.push(`Sigo molesto por lo que hiciste: ${action.detail}`);
    if(ctx.low)entries.push(...this.NEEDS[ctx.low[0]]);
    if(ctx.concern==='el apagón')entries.push(`La luz falta en ${ctx.label}; me preocupa la comida que necesita frío.`);
    if(ctx.concern==='la presión del agua')entries.push(`El agua llega con poca presión a ${ctx.label}; estoy guardando lo que puedo.`);
    const ev=this.EVENTS[S.ev];if(ev)entries.push(...ev.lines);
    const recent=(S.life&&S.life.newsPortal||[]).find(a=>a.cat==='nacional'&&S.d-a.d<=2);
    if(recent&&(!ev||!recent.title.includes(ev.title)))entries.push(`Leí en Diario Cero: ${recent.title}. Quiero saber cómo nos afecta aquí.`);
    const object=(mind.memory||[]).find(m=>m&&m.meta&&m.meta.objId);if(object)entries.push(`Todavía pienso en ${object.detail}`);
    if(mind.inventory&&mind.inventory.length)entries.push(`Traigo ${mind.inventory.length} cosa${mind.inventory.length===1?'':'s'} conmigo; tengo que organizar mis mandados.`);
    const known=(mind.knownFacts||[]).find(f=>f&&f.text&&!String(f.topic).includes('privado'));if(known)entries.push(`Me contaron que ${known.text} Quiero comprobarlo.`);
    if(topic==='noticias'){
      const publicNews=(S.life&&S.life.newsPortal||[]).filter(a=>S.d-a.d<=3);
      if(publicNews.length)entries.push(...publicNews.slice(0,3).map(a=>`Diario Cero publicó: ${a.title}. ${a.summary}`));
      else entries.push('Todavía no hay un boletín reciente; prefiero esperar información confirmada.');
    }
    if(topic==='objetos'){
      const needs=ctx.low&&ctx.low[0];
      const useful=needs?NPC_MIND.objectsForNeed(needs):[];
      const ids=useful.map(o=>o.id).filter(id=>this.OBJECTS[id]);
      const selected=ids.length?ids:Object.keys(this.OBJECTS).filter(id=>mind.knownPlaces&&mind.knownPlaces.length||id==='nevera');
      selected.slice(0,4).forEach(id=>entries.push(...this.OBJECTS[id]));
      const place=NPC_MIND.recommendPlace(npc.n,needs==='salud'?'salud':'comida');
      if(place.ok)entries.push(`Si necesitas un lugar concreto, conozco ${place.placeName}.`);
    }
    if(topic==='trabajo'||topic==='general')entries.push(...(this.ROLE_LINES[role]||this.ROLE_LINES.residente));
    if(rel&&rel.trust>=30&&profile&&topic==='planes')entries.push(`Te lo digo con confianza: quiero ${profile.aspiration.toLowerCase()}.`);
    const templates=this.TOPICS[topic]||this.TOPICS.general;
    entries.push(...templates.map(s=>s.replaceAll('{place}',ctx.label).replaceAll('{concern}',ctx.concern).replaceAll('{help}',ctx.help).replaceAll('{task}',ctx.task).replaceAll('{job}',profile?profile.job.toLowerCase():role).replaceAll('{food}',profile?profile.tastes.food.toLowerCase():'comida criolla').replaceAll('{music}',profile?profile.tastes.music:'música').replaceAll('{goal}',profile?profile.aspiration.toLowerCase():'tener más estabilidad')));
    const chosen=this.pick(mind,`world:${topic||'general'}:${S.d}`,entries);
    mind.lastFeeling=action&&action.effect==='harm'?'molestia':ctx.low?'cansancio':ev?ev.feel:'calma';
    mind.lastThought=ctx.concern;
    return `${npc.n}: «${chosen}»`;
  },
  knownPlaces(npc){
    if(!npc||!npc.n||typeof NPC_MIND==='undefined'||typeof NPC_MIND.getMind!=='function')return [];
    const mind=NPC_MIND.getMind(npc.n,npc),known=new Set(mind.knownPlaces||[]);
    const seen=new Set();
    return Object.values(NPC_MIND.PLACE_DIRECTORY||{}).flat().filter(place=>{
      if(!known.has(place.id)||seen.has(place.id))return false;
      seen.add(place.id);
      return true;
    });
  },
  askAboutPlace(npc,placeId){
    if(!npc||!npc.n||typeof NPC_MIND==='undefined')return '';
    const place=this.knownPlaces(npc).find(item=>item.id===placeId);
    if(!place)return `${npc.n}: «No conozco ese lugar; prefiero no inventarte una dirección.»`;
    const district=typeof DINFO!=='undefined'&&DINFO[place.district]?DINFO[place.district].n:place.district;
    const purpose=Object.entries(NPC_MIND.PLACE_DIRECTORY||{})
      .filter(([,items])=>items.some(item=>item.id===place.id))
      .map(([category])=>category)[0];
    return `${npc.n}: «Conozco ${place.n}${district?`, por ${district}`:''}${purpose?`. Lo ubico como un lugar de ${purpose}`:''}. Es lo que sé de ahí.»`;
  },
  knownPeople(npc){
    if(!npc||!npc.n||typeof LIFE==='undefined'||typeof NP==='undefined')return [];
    return NP.concat(typeof AM!=='undefined'?AM:[]).filter(person=>{
      if(!person||!person.n||person.n===npc.n||person.t==='dog')return false;
      const rel=this.relationshipKnowledge(npc.n,person.n);
      const side=rel&&(rel.a===npc.n?rel.aToB:rel.bToA);
      return !!(side&&(side.know>=10||side.aff>=12||side.trust>=10||side.respect>=15));
    });
  },
  relationshipKnowledge(first,second){
    if(typeof LIFE==='undefined'||typeof LIFE.pairKey!=='function')return null;
    const rel=S.life&&S.life.rels&&S.life.rels[LIFE.pairKey(first,second)];
    return rel||null;
  },
  askAboutPerson(npc,personName){
    if(!npc||!npc.n||typeof LIFE==='undefined')return '';
    const person=this.knownPeople(npc).find(item=>item.n===personName);
    if(!person)return `${npc.n}: «No conozco suficiente a esa persona para hablarte de ella.»`;
    const rel=this.relationshipKnowledge(npc.n,person.n),side=rel.a===npc.n?rel.aToB:rel.bToA;
    const closeness=side.aff>=35?'somos cercanos':side.aff>=12?'la conozco':'hemos tenido diferencias';
    return `${npc.n}: «A ${person.n} ${closeness}. No sé más que eso.»`;
  },
  sharedFact(a,b){
    const articles=S.life&&S.life.newsPortal||[];
    const article=articles.find(n=>n&&S.d-n.d<=3&&(n.cat==='nacional'||n.cat==='economia'||n.cat==='seguridad')&&!b.knownFacts.some(f=>f.topic===`noticia:${n.id}`));
    if(!article)return null;
    return {topic:`noticia:${article.id}`,text:`Diario Cero informó: ${article.title}. ${article.summary}`,learnable:true};
  },
  syncNews(life){
    const event=this.EVENTS[S.ev];
    if(event)life.publishArticle(event.cat,event.title,event.detail,`pais_${S.ev}_${S.d}`);
    const sectors=Object.entries(S.sectors||{}).filter(([,v])=>v&&v.st!=='normal');
    if(sectors.length)life.publishArticle('nacional',`Cortes eléctricos afectan ${sectors.length} sectores de República de Cero`,`Los vecinos organizan alternativas mientras las cuadrillas revisan las averías.`,`pais_luz_${S.d}_${sectors.length}`);
    const infra=S.infra||{};
    const reservoirs=infra.water&&infra.water.reservoirs||{};
    const dry=Object.entries(reservoirs).filter(([,r])=>r&&r.pressure<30);
    if(dry.length)life.publishArticle('nacional',`Baja presión de agua afecta ${dry.length} zonas del país`,'CEROAGUA recibe reportes de vecinos; se recomiendan reservas de agua potable.',`pais_agua_${S.d}_${dry.length}`);
    const nodes=infra.net&&infra.net.nodes||{};
    const offline=Object.entries(nodes).filter(([,n])=>n&&n.status==='caido');
    if(offline.length)life.publishArticle('nacional',`Fallas de CERORED afectan ${offline.length} zonas`,'Comercios y hogares informan problemas de conexión y pagos digitales.',`pais_red_${S.d}_${offline.length}`);
    if(infra.port&&infra.port.delayedDays>0)life.publishArticle('economia','Retrasos en el puerto afectan los suministros',`Las cargas acumulan ${infra.port.delayedDays} día(s) de demora y algunos comercios esperan reposición.`,`pais_puerto_${S.d}_${infra.port.delayedDays}`);
    if(S.camp&&S.camp.flags){
      if(S.camp.flags.final_exponer)life.publishArticle('nacional','Investigación pública abre debate sobre el Consorcio Cero','Documentos publicados provocan protestas y pedidos de reforma.', 'pais_final_exponer');
      if(S.camp.flags.ch3_mesa_unida)life.publishArticle('nacional','Barrio Sur y el Puerto acuerdan apoyo mutuo','Organizaciones vecinales y trabajadores coordinan ayuda y reclamos.', 'pais_pacto');
    }
  }
};
