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
  ROLE_LINES:{comerciante:['Si se corta la luz, reviso primero la mercancía fría.','Hoy me preguntaron por el precio antes que por la marca.'],mecanico:['Una avería pequeña se vuelve grande si nadie la revisa a tiempo.','En el taller siempre aparece alguien que necesita llegar al trabajo.'],tecnico:['Primero confirmo la falla; después digo cuánto tardará la reparación.','Un cable arreglado aquí puede devolverle la luz a varias casas.'],salud:['Cuando alguien llega enfermo, escucho los síntomas antes de recomendar nada.','La falta de agua limpia termina llenando la consulta.'],agricultor:['Si la ruta del puerto se atrasa, la cosecha pierde valor.','Miro el tiempo antes de sacar producto hacia el mercado.'],industrial:['Un retraso en el puerto cambia el turno de todos.','Aquí se nota enseguida cuando falta transporte o electricidad.'],residente:['Estoy pendiente de los servicios de mi sector.','Hay días en que todo depende de que pase la guagua.'],elite_politica:['Mi despacho tiene planta eléctrica y presupuesto aprobado; los detalles técnicos son asunto de prensa.','En campaña prometimos progreso y las vallas se ven impecables desde la avenida.','A un funcionario de mi investidura se le solicita audiencia por Secretaría.'],elite_corporativa:['En Consorcio Cero no hablamos de apagones, sino de reasignación estratégica de carga hacia zonas rentables.','La eficiencia tiene un costo operativo; quien no puede cubrirlo debe ajustar sus expectativas.','Tiempo es liquidez. Si tiene una propuesta formal, preséntela por escrito.'],autoridad:['Mantenga sus documentos al día y evite contratiempos.','Aquí seguimos órdenes de la comandancia; los reclamos van en ventanilla.'],calle_poder:['Aquí no manda el papel sellado, manda quien cumple su palabra en la esquina.','Si vas a hablar conmigo, ve directo al grano y sin rodeos.']},

  // Perfiles de jerarquía social, protocolo (usted vs tú) y postura frente a Consorcio/Estado
  CHARACTER_TIERS:{
    'Alcalde Don Aurelio':{tier:'elite_politica',formality:'usted',title:'Señor Alcalde',suffersCero:false,guarded:true,attitude:'arrogante y propagandístico'},
    'Contratista Tapia':{tier:'elite_politica',formality:'usted',title:'Ingeniero Tapia',suffersCero:false,guarded:true,attitude:'cínico y calculador'},
    'Decano Vargas':{tier:'elite_politica',formality:'usted',title:'Señor Decano',suffersCero:false,guarded:false,attitude:'burocrático y solemne'},
    'Lic. Vargas':{tier:'elite_corporativa',formality:'usted',title:'Licenciado Vargas',suffersCero:false,guarded:true,attitude:'frío, elegante y pragmático'},
    'Elena, recepción':{tier:'elite_corporativa',formality:'usted',title:'Señorita Elena',suffersCero:false,guarded:false,attitude:'corporativa y protocolaria'},
    'Crupier Renata':{tier:'elite_corporativa',formality:'usted',title:'Renata',suffersCero:false,guarded:false,attitude:'sofisticada y distante'},
    'Sargento Ortiz':{tier:'autoridad',formality:'usted',title:'Sargento',suffersCero:false,guarded:false,attitude:'seco, vigilante y pragmático'},
    'Escolta Municipal':{tier:'autoridad',formality:'usted',title:'Oficial',suffersCero:false,guarded:false,attitude:'estricto e inflexible'},
    'Mikey':{tier:'calle_poder',formality:'tu',title:'Mikey',suffersCero:true,guarded:true,attitude:'territorial, seco y directo'},
    'El Capitán':{tier:'calle_poder',formality:'tu',title:'Capitán',suffersCero:true,guarded:false,attitude:'astuto y reservado'},
    'El Gato, empeñero':{tier:'calle_poder',formality:'tu',title:'El Gato',suffersCero:true,guarded:false,attitude:'oportunista y callejero'}
  },

  ELITE_EVENT_LINES:{
    elite_politica:{
      apagon:'¿Apagón? Aquí en el Palacio Municipal tenemos planta automática y aire a dieciocho grados. Ya mandé a prensa a llamarlo «mantenimiento preventivo».',
      alza:'Los indicadores macroeconómicos son excelentes, ciudadano. Lo que usted llama carestía nosotros lo llamamos dinamismo comercial.',
      huelga:'Esos sindicalistas solo buscan cámaras. Ya pedí un informe para inaugurar una parada modelo y cambiar la conversación.',
      tormenta:'Mi equipo ya preparó los chalecos para la foto después de que pase la lluvia. La imagen institucional es lo primero.',
      redada:'Orden y control, como debe ser. Eso sí, dígale a prensa que las patrullas salgan bien encuadradas.'
    },
    elite_corporativa:{
      apagon:'No es una falla, es priorización energética hacia Costa Dorada y Distrito Central. El contrato nos respalda en cada cláusula.',
      alza:'El mercado ajusta márgenes según riesgo y suministro. Quien entiende el modelo invierte; quien no, se queja.',
      huelga:'Cada hora detenida en el puerto se compensa con recargo tarifario el mes siguiente. Nada altera nuestros dividendos.',
      tormenta:'Nuestras torres y resorts cuentan con redundancia completa. El clima solo afecta a la infraestructura no rentable.',
      redada:'La seguridad privada y los acuerdos institucionales mantienen limpios nuestros corredores comerciales.'
    }
  },

  getCharacterProfile(npcName){
    const key=String(npcName||'').trim();
    if(this.CHARACTER_TIERS[key])return this.CHARACTER_TIERS[key];
    if(/alcalde|diputad|ministro|contratista|decano/i.test(key)){
      return {tier:'elite_politica',formality:'usted',title:key,suffersCero:false,guarded:true,attitude:'institucional y distante'};
    }
    if(/lic\.|gerente|ejecutiv|crupier|recepci[oó]n|consorcio/i.test(key)){
      return {tier:'elite_corporativa',formality:'usted',title:key,suffersCero:false,guarded:false,attitude:'corporativo y frío'};
    }
    if(/sargento|polic|guardia|escolta|vigilante|inspector/i.test(key)){
      return {tier:'autoridad',formality:'usted',title:key,suffersCero:false,guarded:false,attitude:'autoritario y vigilante'};
    }
    if(/mikey|capit[aá]n|gato|pelao|flaco/i.test(key)){
      return {tier:'calle_poder',formality:'tu',title:key,suffersCero:true,guarded:false,attitude:'callejero y territorial'};
    }
    return {tier:'pueblo_trabajador',formality:'tu',title:key||'Vecino',suffersCero:true,guarded:false,attitude:'cotidiano y cercano'};
  },

  eventReactionFor(npcName,eventKey){
    const prof=this.getCharacterProfile(npcName);
    const elitePool=this.ELITE_EVENT_LINES[prof.tier];
    if(elitePool&&elitePool[eventKey])return elitePool[eventKey];
    const ev=this.EVENTS[eventKey];
    if(ev&&Array.isArray(ev.lines)&&ev.lines.length)return ev.lines[0];
    return '';
  },

  checkRestrictedAccess(zoneId){
    const st=typeof S!=='undefined'&&S?S:{};
    const hon=st.hon||{};
    const outfitId=Number(st.outfit)||0;
    const isFormalOutfit=[9,23,4,5].includes(outfitId);
    const hasId=!!st.idDoc;
    const cleanWanted=!(st.wanted>0);
    const cleanHygiene=(st.y==null?60:st.y)>=40;

    if(zoneId==='ayuntamiento_p2'){
      const hasPass=!!(st.st&&st.st.mayorPass===st.d);
      const hasInfluence=(hon.g||0)>=25||(hon.k||0)>=18||(hon.m||0)>=20;
      if(!cleanWanted){
        return {allowed:false,reason:'wanted',guard:'Escolta Municipal',msg:'🛑 Escolta Municipal te bloquea las escaleras: «¡Quietico ahí! Usted tiene alerta policial activa. Ni sueñe con subir al Despacho del Señor Alcalde.»'};
      }
      if(!cleanHygiene&&!hasPass){
        return {allowed:false,reason:'hygiene',guard:'Escolta Municipal',msg:'🛑 Escolta Municipal arruga la cara: «Con esa presentación no puede subir al Despacho del Señor Alcalde. Dúchese primero y saque audiencia en Secretaría.»'};
      }
      if(hasPass||hasInfluence||(isFormalOutfit&&hasId)){
        return {allowed:true,via:hasPass?'audiencia':hasInfluence?'influencia':'protocolo',guard:'Escolta Municipal',msg:hasPass?'Escolta Municipal verifica tu pase de Secretaría y te abre paso: «Adelante. Recuerde tratar al Señor Alcalde de usted.»':'Escolta Municipal revisa tu presencia y asiente con reserva: «Puede pasar al Despacho, pero guarde el debido protocolo con el Señor Alcalde.»'};
      }
      return {allowed:false,reason:'no_clearance',guard:'Escolta Municipal',msg:'🛑 Escolta Municipal se interpone frente a la escalinata: «¿A dónde va usted? Al Despacho del Señor Alcalde solo se sube con audiencia de la Secretaria Magaly (Cédula + cita), traje formal con Cédula o influencia reconocida.»'};
    }

    if(zoneId==='consorcio_p2'){
      const hasPass=!!(st.st&&st.st.consPass===st.d);
      const isEmployee=st.job==='corp'||st.job==='sys';
      const hasCorpRep=(hon.k||0)>=12;
      const hasUsb=Array.isArray(st.inv)&&st.inv.some(i=>i&&i.id==='usb');
      if(hasPass||isEmployee||hasCorpRep||(isFormalOutfit&&hasId)){
        return {allowed:true,via:hasPass?'pase':isEmployee?'empleado':hasCorpRep?'reputacion':'ejecutivo',guard:'Seguridad Consorcio',msg:'Seguridad Privada escanea tu credencial en el ascensor: «Acceso autorizado al Piso 18.»'};
      }
      if(hasUsb){
        return {allowed:true,via:'usb_hack',guard:'Seguridad Consorcio',msg:'⚡ Clonas el lector magnético del ascensor con tu USB Cero-OS mientras Seguridad mira las cámaras. Subes al Piso 18 en sigilo.'};
      }
      return {allowed:false,reason:'no_clearance',guard:'Seguridad Consorcio',msg:'🛑 Seguridad Privada bloquea el ascensor: «Piso 18 restringido a personal ejecutivo de Consorcio Cero. Necesita credencial corporativa, traje ejecutivo con Cédula, reputación con el Consorcio o un USB Cero-OS.»'};
    }

    return {allowed:true,via:'open',guard:'',msg:''};
  },
  MOOD_META:{
    entusiasmo:{icon:'😊',label:'entusiasmo',tone:'warm'},
    alivio:{icon:'😌',label:'alivio',tone:'warm'},
    calma:{icon:'🙂',label:'calma',tone:'neutral'},
    cauteloso:{icon:'🤨',label:'cauteloso',tone:'caution'},
    cansancio:{icon:'🥱',label:'cansancio',tone:'tired'},
    preocupación:{icon:'😟',label:'preocupación',tone:'concern'},
    inquietud:{icon:'😟',label:'inquietud',tone:'concern'},
    frustración:{icon:'😤',label:'frustración',tone:'tense'},
    tenso:{icon:'😬',label:'tenso',tone:'tense'},
    enojo:{icon:'😠',label:'enojo',tone:'hostile'}
  },
  moodMeta(mood){
    const key=String(mood||'calma').toLowerCase();
    return this.MOOD_META[key]||this.MOOD_META.calma;
  },
  isNpcInBathroom(npc){
    if(!npc)return false;
    const fid=String(npc.floorId||npc.interiorId||'').toLowerCase();
    if(/bano|baño|restroom|toilet|ducha|bath/.test(fid))return true;
    const act=String(npc.sAct||(npc.L&&npc.L.gl&&npc.L.gl.act)||'').toLowerCase();
    if(act==='toilet'||act==='shower'||act==='bano'||act==='baño')return true;
    const pName=String((npc.L&&npc.L.gl&&npc.L.gl.tx&&(npc.L.gl.tx.placeName||npc.L.gl.tx.placeId))||'').toLowerCase();
    if(/bano|baño|restroom|toilet|ducha/.test(pName))return true;
    const curFloor=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)
      ||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'';
    if(/bano|baño|restroom|toilet|ducha/.test(String(curFloor).toLowerCase()))return true;
    if(typeof isPlayerInBathroom==='function'){
      try{if(isPlayerInBathroom())return true}catch(_){}
    }
    return false;
  },
  validateDialogueContext(npc,opts={}){
    if(!npc||!npc.n)return {ok:false,reason:'no_npc',inBathroom:false,busy:false,reply:''};
    const intent=opts.intent||'casual';
    const inBathroom=this.isNpcInBathroom(npc);
    const act=String(npc.sAct||(npc.L&&npc.L.gl&&npc.L.gl.act)||'').toLowerCase();
    const sleeping=act==='sleep'||act==='dormir'||!!npc.sleepTask;
    const driving=act==='drive'||act==='conducir'||!!npc.driving;
    const raidShock=typeof tm==='number'&&npc._raidShockUntil&&tm<npc._raidShockUntil;
    const busy=inBathroom||sleeping||driving||raidShock;
    if(inBathroom){
      return {
        ok:false,
        reason:'in_bathroom',
        inBathroom:true,
        busy:true,
        reply:`${npc.n} niega incómodo/a: «Ahora mismo estoy en el baño. Hablamos afuera cuando salga.»`
      };
    }
    if(sleeping&&intent!=='urgent'){
      return {
        ok:false,
        reason:'sleeping',
        inBathroom:false,
        busy:true,
        reply:`${npc.n} está descansando ahora mismo.`
      };
    }
    if(driving&&intent!=='urgent'){
      return {
        ok:false,
        reason:'driving',
        inBathroom:false,
        busy:true,
        reply:`${npc.n} está pendiente del volante ahora mismo.`
      };
    }
    if(raidShock&&(intent==='commercial'||intent==='training')){
      return {
        ok:false,
        reason:'raid_shock',
        inBathroom:false,
        busy:true,
        reply:`${npc.n} todavía está nervioso/a por el asalto y no está atendiendo ahora mismo.`
      };
    }
    if(opts.checkPerception&&typeof pl!=='undefined'&&pl){
      const curFloor=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)
        ||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'exterior';
      const npcFloor=String(npc.floorId||npc.interiorId||'exterior');
      if(npcFloor!==String(curFloor)){
        return {ok:false,reason:'different_floor',inBathroom:false,busy:false,reply:''};
      }
      const nx=npc.px!==undefined?npc.px:npc.x,nz=npc.pz!==undefined?npc.pz:npc.z;
      const dist=Math.hypot((Number(nx)||0)-(Number(pl.x)||0),(Number(nz)||0)-(Number(pl.z)||0));
      if(dist>(opts.maxDist||12)){
        return {ok:false,reason:'too_far',inBathroom:false,busy:false,reply:''};
      }
    }
    if(intent==='purchase'){
      const price=Math.max(0,Number(opts.price)||0);
      const money=npc.L&&typeof npc.L.m==='number'?npc.L.m:0;
      if(price>0&&money<price){
        return {ok:false,reason:'no_money',inBathroom:false,busy:false,reply:''};
      }
      if(opts.requireStock&&!(Number(opts.stock)>0)){
        return {ok:false,reason:'no_stock',inBathroom:false,busy:false,reply:''};
      }
    }
    return {ok:true,reason:'ok',inBathroom:false,busy:false,reply:''};
  },
  contextualTopics(npc){
    if(!npc||!npc.n)return [];
    const check=this.validateDialogueContext(npc,{intent:'casual'});
    if(!check.ok)return [];
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const profile=typeof LIFE!=='undefined'?LIFE.profile(npc.n):null;
    const role=mind&&mind.occupation||profile&&profile.job&&String(profile.job).toLowerCase();
    const rel=typeof LIFE!=='undefined'?LIFE.getRel(npc.n,'Jugador'):null;
    let trust=0,aff=0;
    if(rel){
      const side=rel.a===npc.n?rel.aToB:rel.bToA;
      trust=side&&side.trust||0;
      aff=side&&side.aff||0;
    }
    const needs=mind&&mind.needs||npc.L||{};
    const ctx=this.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}});
    const topics=[
      {id:'general',label:'Hablar de cómo va el día',category:'vida',priority:24,intention:'conocer',reason:'El NPC puede hablar de su situación inmediata.'},
      {id:'barrio',label:`Hablar de ${ctx.label}`,category:'lugar',priority:42,intention:'informarse',reason:'El tema está ligado al distrito actual del NPC.'},
      {id:'planes',label:'Hablar de planes futuros',category:'aspiraciones',priority:35,intention:'conocer',reason:'El NPC tiene una aspiración persistente registrada.'}
    ];
    if(needs.hambre<30||needs.h<30)topics.push({id:'comida',label:'Hablar de comida y provisiones',category:'necesidad',priority:85,intention:'ayudar',reason:'La necesidad de hambre del NPC está por debajo del umbral crítico.'});
    if(needs.sed<30||needs.thirst<30)topics.push({id:'objetos',label:'Hablar de agua y objetos útiles',category:'necesidad',priority:82,intention:'ayudar',reason:'La necesidad de agua del NPC está por debajo del umbral crítico.'});
    if(needs.salud<30||needs.hp<50)topics.push({id:'objetos',label:'Hablar de atención y servicios',category:'necesidad',priority:88,intention:'ayudar',reason:'La necesidad de salud o heridas están activas.'});
    if(ctx.concern==='el apagón')topics.push({id:'barrio',label:`Hablar del apagón en ${ctx.label}`,category:'servicios',priority:84,intention:'informarse',reason:`Hay un corte eléctrico activo afectando ${ctx.label}.`});
    if(ctx.concern==='la presión del agua')topics.push({id:'objetos',label:`Hablar del agua en ${ctx.label}`,category:'servicios',priority:81,intention:'informarse',reason:`La presión de agua en ${ctx.label} está por debajo de lo normal.`});
    if(ctx.infraAlerts&&ctx.infraAlerts.includes('red'))topics.push({id:'objetos',label:'Hablar de la caída de CERORED',category:'servicios',priority:76,intention:'informarse',reason:'Hay fallas activas en la red de comunicaciones CERORED.'});
    if(/comerciante|Rosa/i.test(role||npc.n))topics.push({id:'trabajo',label:'Preguntar por mercancía y ventas',category:'negocio',priority:78,intention:'informarse',reason:'El NPC administra o participa en un comercio real.'});
    if(/mecanic|Chino/i.test(role||npc.n))topics.push({id:'trabajo',label:'Preguntar por el taller y los repuestos',category:'negocio',priority:78,intention:'informarse',reason:'El NPC tiene un taller, empleados o una actividad mecánica registrada.'});
    if(/periodista|Sofía/i.test(role||npc.n))topics.push({id:'noticias',label:'Preguntar por investigaciones y pruebas',category:'informacion',priority:80,intention:'informarse',reason:'El oficio periodístico y las pruebas conocidas respaldan el tema.'});
    if(/sindical|Mateo/i.test(role||npc.n))topics.push({id:'trabajo',label:'Hablar de condiciones laborales',category:'contrato',priority:82,intention:'negociar',reason:'El NPC tiene actividad sindical y condiciones laborales existentes.'});
    if(/hotel|Camila/i.test(role||npc.n))topics.push({id:'trabajo',label:'Hablar de empleo y turnos del hotel',category:'empleo',priority:78,intention:'informarse',reason:'El NPC trabaja en turnos hoteleros reales.'});
    if(trust>=20)topics.push({id:'familia',label:'Hablar de familia y vida personal',category:'personal',priority:55,intention:'conocer',reason:`La relación tiene ${trust}% de confianza, suficiente para entrar en asuntos personales.`});
    if(ctx.timeOfDay==='noche'&&(aff>=10||(profile&&profile.traits&&profile.traits.humor>=55))){
      topics.push({id:'musica',label:'Hablar de música y el ambiente nocturno',category:'ocio',priority:52,intention:'conocer',reason:'Es de noche y el ambiente invita a conversar de música y descanso.'});
    }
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
    if(!text)return '';
    const speech=profile&&profile.speech||'amable y pausado';
    let out=String(text);
    if(speech==='formal y medido'){
      out=out.replace(/\b(?:qué lo qué|mano|tú sabes|jevi|pila|un chin)\b/gi,'').replace(/\s{2,}/g,' ').replace(/\s+([,.;!?])/g,'$1');
    }else if(speech==='cortante y reservado'){
      out=out.replace(/[¡!]/g,'').replace(/\b(?:muchacho|amigo|vecino\/a)\b,?\s*/gi,'').replace(/\s{2,}/g,' ').trim();
    }else if(speech==='expresivo y bromista'){
      out=out.replace(/\.»$/,'!»');
    }
    return out;
  },
  district(npc,mind){const pos=typeof pp==='function'?pp(npc):[npc.x||npc.px||0,npc.z||npc.pz||0];return typeof distAt==='function'?distAt(pos[0],pos[1]):mind.district||'barrio'},
  pick(mind,key,lines){if(!lines||!lines.length)return '';const hist=mind.dialogueHistory||(mind.dialogueHistory={});const used=hist[key]||[];const candidates=lines.map((_,i)=>i).filter(i=>!used.includes(i));const pool=candidates.length?candidates:lines.map((_,i)=>i);const index=pool[Math.floor(Math.random()*pool.length)];hist[key]=used.concat(index).slice(-Math.min(2,lines.length-1)||undefined);return lines[index]},
  situation(npc,mind){
    const d=this.district(npc,mind),label=typeof DINFO!=='undefined'&&DINFO[d]?DINFO[d].n:d;
    const ns=mind.needs||{};const low=Object.entries(ns).filter(([k,v])=>this.NEEDS[k]&&v<30).sort((a,b)=>a[1]-b[1])[0];
    let concern=low?low[0]:'los servicios',help='un mandado',task=(mind.lastDecision||'mi trabajo').replace(/_/g,' ');
    const sec=typeof S!=='undefined'&&S.sectors||{};const cut=Object.entries(sec).find(([k,v])=>v&&v.st!=='normal'&&(k===d||String(k).includes(d)));
    const infraAlerts=[];
    if(cut){concern='el apagón';infraAlerts.push('luz')}
    if(typeof INFRA!=='undefined'&&S.infra&&S.infra.water&&S.infra.water.reservoirs){const r=S.infra.water.reservoirs[d];if(r&&r.pressure<25){concern='la presión del agua';infraAlerts.push('agua')}}
    if(typeof S!=='undefined'&&S.infra&&S.infra.net&&S.infra.net.nodes){const off=Object.values(S.infra.net.nodes).some(n=>n&&n.status==='caido');if(off)infraAlerts.push('red')}
    if(typeof S!=='undefined'&&S.infra&&S.infra.port&&S.infra.port.delayedDays>0)infraAlerts.push('puerto');
    if(typeof S!=='undefined'&&S.ev==='huelga')concern='el transporte';
    if(typeof S!=='undefined'&&S.ev==='tormenta')concern='la tormenta';
    if(typeof S!=='undefined'&&S.ev==='alza')concern='los precios';
    if(cut)help='avisar a la cuadrilla';
    const minute=typeof S!=='undefined'&&typeof S.t==='number'?S.t:720;
    const hour=(minute/60)%24;
    const timeOfDay=hour<6?'madrugada':hour<12?'mañana':hour<19?'tarde':'noche';
    const actMap={work:'trabajando',eat:'comiendo algo',rest:'descansando',bank:'haciendo una diligencia en el banco',med:'atendiendo mi salud',shop:'haciendo compras',back:'volviendo a mi puesto'};
    const actCode=npc&&npc.L&&npc.L.gl&&npc.L.gl.act||'';
    const activity=actMap[actCode]||'';
    const playerState={
      dirty:typeof S!=='undefined'&&typeof S.y==='number'&&S.y<28,
      hurt:typeof S!=='undefined'&&typeof S.hp==='number'&&S.hp<45,
      tired:typeof S!=='undefined'&&typeof S.e==='number'&&S.e<22,
      hungry:typeof S!=='undefined'&&typeof S.h==='number'&&S.h<25,
      barrioRep:typeof S!=='undefined'&&S.hon&&typeof S.hon.g==='number'?S.hon.g:0,
      tradeRep:typeof S!=='undefined'&&S.hon&&typeof S.hon.m==='number'?S.hon.m:0,
      streetRep:typeof S!=='undefined'&&S.hon&&typeof S.hon.c==='number'?S.hon.c:0
    };
    return {d,label,low,concern,help,task,timeOfDay,activity,infraAlerts,playerState};
  },
  relTrust(npc){
    if(!npc||!npc.n||typeof LIFE==='undefined'||typeof LIFE.getRel!=='function')return 0;
    const rel=LIFE.getRel(npc.n,'Jugador');
    if(!rel)return 0;
    if(typeof rel.trust==='number')return rel.trust;
    const side=rel.a===npc.n?rel.aToB:rel.bToA;
    return side&&typeof side.trust==='number'?side.trust:0;
  },
  fillTemplate(tpl,ctx,profile,role){
    return String(tpl||'')
      .replaceAll('{place}',ctx.label)
      .replaceAll('{concern}',ctx.concern)
      .replaceAll('{help}',ctx.help)
      .replaceAll('{task}',ctx.task)
      .replaceAll('{job}',profile&&profile.job?profile.job.toLowerCase():role)
      .replaceAll('{food}',profile&&profile.tastes&&profile.tastes.food?profile.tastes.food.toLowerCase():'comida criolla')
      .replaceAll('{music}',profile&&profile.tastes&&profile.tastes.music?profile.tastes.music:'música')
      .replaceAll('{goal}',profile&&profile.aspiration?profile.aspiration.toLowerCase():'tener más estabilidad');
  },
  line(npc,topic){
    if(!npc||!npc.n)return '';
    const ctxCheck=this.validateDialogueContext(npc,{intent:topic==='trabajo'?'commercial':'casual'});
    if(!ctxCheck.ok)return ctxCheck.reply||'';
    const mind=NPC_MIND.getMind(npc.n,npc),ctx=this.situation(npc,mind),profile=typeof LIFE!=='undefined'?LIFE.profile(npc.n):null;
    const trust=this.relTrust(npc);
    const role=mind.occupation||'residente';
    const activeTopic=topic&&typeof topic==='string'?topic:'general';
    const entries=[];
    const awareness=NPC_MIND.getPlayerAwareness(npc.n,npc);
    const action=(awareness.events||[]).find(e=>e.actor==='Jugador'&&S.d-e.d<=7);
    const ev=this.EVENTS[S.ev];
    const recentNews=(S.life&&S.life.newsPortal||[]).filter(a=>a&&S.d-a.d<=3);
    const knownFact=(mind.knownFacts||[]).find(f=>f&&f.text&&!String(f.topic).includes('privado'));
    const knownRumors=(typeof LIFE!=='undefined'&&typeof LIFE.getKnownRumorsFor==='function')
      ?LIFE.getKnownRumorsFor(npc.n):[];

    if(activeTopic==='general'){
      const narCue=typeof NARRATIVE_DIRECTOR!=='undefined'&&typeof NARRATIVE_DIRECTOR.getSubtleCue==='function'?NARRATIVE_DIRECTOR.getSubtleCue(npc):'';
      if(narCue)entries.push(narCue);
      const dlCue=typeof DAILY_LIFE_DIRECTOR!=='undefined'&&typeof DAILY_LIFE_DIRECTOR.getConversationCallback==='function'?DAILY_LIFE_DIRECTOR.getConversationCallback(npc.n,'Jugador'):'';
      if(dlCue)entries.push(dlCue);
      if(knownRumors.length)entries.push(`Oí comentar por el barrio: ${knownRumors[0].currentText}`);
      if(action&&action.effect==='benefit')entries.push(`Todavía recuerdo que me ayudaste: ${action.detail} Me dio alivio.`);
      if(action&&(action.effect==='harm'||action.effect==='damage'))entries.push(`Sigo molesto por lo que hiciste: ${action.detail}`);
      if(ctx.low)entries.push(...this.NEEDS[ctx.low[0]]);
      if(ctx.concern==='el apagón')entries.push(`La luz falta en ${ctx.label}; me preocupa la comida que necesita frío.`);
      if(ctx.concern==='la presión del agua')entries.push(`El agua llega con poca presión a ${ctx.label}; estoy guardando lo que puedo.`);
      if(ev)entries.push(...ev.lines);
      const recentNat=recentNews.find(a=>a.cat==='nacional'&&S.d-a.d<=2);
      if(recentNat&&(!ev||!recentNat.title.includes(ev.title)))entries.push(`Leí en Diario Cero: ${recentNat.title}. Quiero saber cómo nos afecta aquí.`);
      if(knownFact)entries.push(`Me contaron que ${knownFact.text} Quiero comprobarlo.`);
      if(ctx.playerState&&ctx.playerState.hurt&&(trust>=10||(profile&&profile.traits&&profile.traits.warmth>=55))){
        entries.push('Te ves golpeado/a; si puedes pasa por la clínica o consigue un botiquín antes de seguir corriendo.');
      }
      if(ctx.playerState&&ctx.playerState.tired&&(trust>=10||(profile&&profile.traits&&profile.traits.warmth>=55))){
        entries.push('Se te nota el cansancio encima. En esta isla si no descansas un poco, el cuerpo te pasa factura.');
      }
      if(ctx.activity){
        entries.push(`Ando ${ctx.activity} por ${ctx.label}; hoy lo que más pesa es ${ctx.concern}. ¿Cómo va tu día?`);
      }
      if(ctx.timeOfDay==='noche'){
        entries.push(`A esta hora de la noche en ${ctx.label} uno baja el ritmo y repasa cómo salió el día. ¿Cómo te fue a ti?`);
      }else if(ctx.timeOfDay==='mañana'){
        entries.push(`Arrancando la mañana en ${ctx.label}. Si se resuelve ${ctx.concern}, puede ser un buen día. ¿Cómo empiezas tú?`);
      }
      if(ctx.playerState&&ctx.playerState.barrioRep>=15){
        entries.push(`Por ${ctx.label} hablan bien de ti; se nota cuando alguien suma al barrio en vez de complicarlo.`);
      }else if(ctx.playerState&&ctx.playerState.tradeRep>=15){
        entries.push('Los comerciantes comentan que eres gente seria con tus tratos. Aquí la palabra vale.');
      }
      const charProf=this.getCharacterProfile(npc.n);
      const effectiveRole=!charProf.suffersCero&&this.ROLE_LINES[charProf.tier]?charProf.tier:role;
      entries.push(...(this.ROLE_LINES[effectiveRole]||this.ROLE_LINES.residente));
    }else if(activeTopic==='barrio'){
      const charProf=this.getCharacterProfile(npc.n);
      if(!charProf.suffersCero){
        entries.push(...(this.ROLE_LINES[charProf.tier]||this.ROLE_LINES.elite_politica));
        if(S.ev)entries.push(this.eventReactionFor(npc.n,S.ev));
      }else{
        if(ctx.concern==='el apagón')entries.push(`En ${ctx.label} falta la luz y los vecinos están revisando sus neveras y plantas.`);
        if(ctx.concern==='la presión del agua')entries.push(`En ${ctx.label} el agua llega sin fuerza; varios vecinos estamos guardando reserva.`);
      }
      if(ev)entries.push(`Con lo de ${ctx.concern}, en ${ctx.label} todo el mundo anda ajustando sus horarios.`);
      if(action&&action.effect==='benefit')entries.push(`En ${ctx.label} se agradece la gente como tú; todavía recuerdo cuando me ayudaste (${action.detail}).`);
      const people=this.knownPeople(npc);
      if(people.length)entries.push(`En ${ctx.label} siempre me cruzo con ${people[0].n}; entre vecinos nos avisamos cuando pasa algo.`);
      const places=this.knownPlaces(npc);
      if(places.length)entries.push(`Por ${ctx.label} mucha gente pasa por ${places[0].n} para resolver y ponerse al día.`);
    }else if(activeTopic==='trabajo'){
      const charProf=this.getCharacterProfile(npc.n);
      const effectiveRole=!charProf.suffersCero&&this.ROLE_LINES[charProf.tier]?charProf.tier:role;
      entries.push(...(this.ROLE_LINES[effectiveRole]||this.ROLE_LINES.residente));
      if(charProf.suffersCero){
        if(S.ev==='huelga')entries.push(`Con la huelga de transporte, llegar a mi trabajo de ${profile&&profile.job?profile.job.toLowerCase():role} se volvió cuesta arriba.`);
        if(ctx.concern==='el apagón')entries.push(`Sin luz en ${ctx.label}, sacar adelante mi oficio de ${profile&&profile.job?profile.job.toLowerCase():role} cuesta el doble.`);
        if(S.ev==='alza')entries.push(`Subió todo y el salario en ${profile&&profile.job?profile.job.toLowerCase():role} rinde cada vez menos.`);
      }else if(S.ev){
        entries.push(this.eventReactionFor(npc.n,S.ev));
      }
      if(ctx.infraAlerts&&ctx.infraAlerts.includes('puerto'))entries.push('Los retrasos en el puerto se notan rápido: llegan menos insumos y todo se atrasa.');
    }else if(activeTopic==='comida'){
      if(ctx.low&&ctx.low[0]==='hambre')entries.push(...this.NEEDS.hambre);
      if(ctx.concern==='el apagón')entries.push(`La luz falta en ${ctx.label}; me preocupa que se dañe la comida que necesita frío.`);
      if(S.ev==='alza')entries.push(`Con esta alza de precios hay que comparar bien antes de comprar comida en ${ctx.label}.`);
      const foodPlace=typeof NPC_MIND.recommendPlace==='function'?NPC_MIND.recommendPlace(npc.n,'comida'):null;
      if(foodPlace&&foodPlace.ok)entries.push(`Cuando busco algo para comer cerca, suelo pasar por ${foodPlace.placeName}.`);
    }else if(activeTopic==='musica'){
      const music=profile&&profile.tastes&&profile.tastes.music?profile.tastes.music:'música';
      if(ctx.low&&ctx.low[0]==='sueno')entries.push(`Hoy estoy demasiado cansado para coro, pero un poco de ${music} suave sí me ayudaría.`);
      else if(ctx.timeOfDay==='noche')entries.push(`De noche en ${ctx.label} siempre provoca poner ${music} y soltar el estrés del día. ¿Qué te gusta escuchar a ti?`);
      else entries.push(`En ${ctx.label} la música levanta el ánimo; yo siempre vuelvo a ${music}.`);
    }else if(activeTopic==='familia'){
      if(trust>=25)entries.push(`Te tengo confianza para decírtelo: en casa hacemos malabares cuando aprieta ${ctx.concern}.`);
      else entries.push(`De la familia hablo poco con quien recién conozco, pero uno siempre busca proteger a los suyos.`);
    }else if(activeTopic==='planes'){
      if(trust>=25&&profile&&profile.aspiration)entries.push(`Te lo digo con confianza: quiero ${profile.aspiration.toLowerCase()}, aunque ${ctx.concern} nos frena a todos.`);
      else entries.push(`Prefiero ir paso a paso con mis planes mientras ${ctx.concern} siga complicando la semana.`);
    }else if(activeTopic==='noticias'){
      if(recentNews.length)entries.push(...recentNews.slice(0,3).map(a=>`Diario Cero publicó: ${a.title}. ${a.summary}`));
      if(ev)entries.push(...ev.lines);
      if(knownFact)entries.push(`Lo último que supe fue esto: ${knownFact.text}`);
      if(!entries.length)entries.push('Todavía no hay un boletín reciente; prefiero esperar información confirmada.');
    }else if(activeTopic==='objetos'){
      const needs=ctx.low&&ctx.low[0];
      const useful=needs&&typeof NPC_MIND.objectsForNeed==='function'?NPC_MIND.objectsForNeed(needs):[];
      const ids=useful.map(o=>o.id).filter(id=>this.OBJECTS[id]);
      const selected=ids.length?ids:Object.keys(this.OBJECTS).filter(id=>mind.knownPlaces&&mind.knownPlaces.length||id==='nevera');
      selected.slice(0,4).forEach(id=>entries.push(...this.OBJECTS[id]));
      const objectMem=(mind.memory||[]).find(m=>m&&m.meta&&m.meta.objId);
      if(objectMem)entries.push(`Todavía pienso en ${objectMem.detail}`);
      const place=typeof NPC_MIND.recommendPlace==='function'?NPC_MIND.recommendPlace(npc.n,needs==='salud'?'salud':'comida'):null;
      if(place&&place.ok)entries.push(`Si necesitas un lugar concreto, conozco ${place.placeName}.`);
    }

    const templates=this.TOPICS[activeTopic]||this.TOPICS.general;
    entries.push(...templates.map(s=>this.fillTemplate(s,ctx,profile,role)));
    const chosen=this.pick(mind,`world:${activeTopic}:${S.d}`,entries);
    mind.lastFeeling=action&&action.effect==='harm'?'molestia':ctx.low?'cansancio':ev?ev.feel:'calma';
    mind.lastThought=ctx.concern;
    return `${npc.n}: «${chosen}»`;
  },
  deepLine(npc,topic,depth,session){
    if(!npc||!npc.n)return '';
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}};
    const ctx=this.situation(npc,mind);
    const profile=typeof LIFE!=='undefined'?LIFE.profile(npc.n):null;
    const trust=this.relTrust(npc);
    const activeTopic=topic||'general';
    if(!depth)return this.line(npc,activeTopic);
    const people=this.knownPeople(npc);
    const places=this.knownPlaces(npc);
    const followUps=[];
    if(activeTopic==='trabajo'){
      if(depth>=2&&trust>=30&&profile&&profile.aspiration){
        followUps.push(`Entre nosotros: si logro estabilizar mi oficio de ${profile.job?profile.job.toLowerCase():'trabajo'}, quiero dar el salto para ${profile.aspiration.toLowerCase()}. ¿Tú cómo te ves en unos meses?`);
      }
      if(profile&&profile.econ)followUps.push(`Para serte franco, ${profile.econ}. Por eso cuido tanto cada turno.`);
      if(people.length)followUps.push(`En el trabajo siempre ayuda contar con alguien serio como ${people[0].n}; solo no se llega lejos.`);
      followUps.push(`Lo que más pesa en mi oficio ahora mismo es ${ctx.concern}; si eso mejora, todos respiramos. ¿Cómo lo llevas tú?`);
    }else if(activeTopic==='barrio'){
      if(depth>=2&&places.length){
        followUps.push(`Si te fijas bien en ${ctx.label}, lugares como ${places[0].n} son el pulso real de la zona. Cuando ahí hay movimiento, el barrio respira.`);
      }
      if(people.length)followUps.push(`Aquí en ${ctx.label} me suelo apoyar en gente como ${people[0].n} cuando toca resolver.`);
      followUps.push(`Si algo falla en ${ctx.label}, prefiero organizarme con los vecinos antes que esperar sentado. ¿Tú cómo lo ves?`);
    }else if(activeTopic==='comida'){
      const place=typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.recommendPlace==='function'?NPC_MIND.recommendPlace(npc.n,'comida'):null;
      if(place&&place.ok)followUps.push(`Cuando ando corto de tiempo voy a ${place.placeName}; al menos ahí sabes qué esperar.`);
      if(depth>=2&&profile&&profile.tastes&&profile.tastes.food){
        followUps.push(`Cuando puedo darme un gusto, nada le gana a ${profile.tastes.food.toLowerCase()}. Te devuelve el alma al cuerpo después del turno.`);
      }
      followUps.push(`Entre precios y servicios, comer bien sin pasarse del presupuesto es todo un reto. ¿Dónde sueles comprar tú?`);
    }else if(activeTopic==='noticias'){
      const known=(mind.knownFacts||[]).find(f=>f&&f.text);
      if(known)followUps.push(`Lo que más me dejó pensando fue esto: ${known.text}`);
      if(depth>=2&&S.ev&&this.EVENTS[S.ev]){
        const charProf=this.getCharacterProfile(npc.n);
        followUps.push(charProf.suffersCero
          ?`Lo de ${this.EVENTS[S.ev].title.toLowerCase()} no se queda en los titulares; aquí en ${ctx.label} lo sentimos directo en el bolsillo y la rutina.`
          :this.eventReactionFor(npc.n,S.ev));
      }
      followUps.push(`En República de Cero hay que distinguir entre lo que confirma Diario Cero y lo que solo corre de boca en boca. ¿Tú qué escuchaste?`);
    }else if(activeTopic==='planes'){
      if(depth>=2&&trust>=45&&profile&&profile.privateInfo&&profile.privateInfo.secret){
        followUps.push(`Te digo algo que casi no comento: ${profile.privateInfo.secret}. Por eso cuido tanto cada paso que doy.`);
      }
      if(trust>=25&&profile&&profile.aspiration)followUps.push(`Si logro ${profile.aspiration.toLowerCase()}, sentiría que valió la pena tanto esfuerzo. ¿Tú qué meta tienes en mente?`);
      else followUps.push(`Primero quiero estabilizar esta semana y ver cómo evoluciona ${ctx.concern}; después ya haré planes más grandes.`);
    }else if(activeTopic==='familia'){
      if(depth>=2&&trust>=35){
        followUps.push(`Cuando uno tiene a alguien que escucha de verdad, la carga de casa pesa menos. Me alegra poder hablar así contigo.`);
      }
      if(trust>=25)followUps.push(`Gracias por preguntar con respeto. Saber que alguien escucha sin juzgar ya alivia bastante.`);
      else followUps.push(`Poco a poco uno va viendo en quién puede confiar para hablar de casa.`);
    }else if(activeTopic==='musica'){
      const music=profile&&profile.tastes&&profile.tastes.music?profile.tastes.music:'música';
      const hobby=profile&&profile.tastes&&profile.tastes.hobby?profile.tastes.hobby.toLowerCase():'despejar la mente';
      followUps.push(`Entre ${music} y ${hobby}, uno encuentra un respiro cuando el día viene pesado. ¿Qué haces tú para desconectar?`);
    }else{
      if(places.length)followUps.push(`Si andas buscando moverte por la zona, yo ubico bien ${places[0].n}.`);
      if(people.length&&depth>=2)followUps.push(`Últimamente he hablado con ${people[0].n} sobre cómo aguantar el ritmo de esta semana en ${ctx.label}.`);
      followUps.push(`Al final, lo que más me tiene pendiente hoy es ${ctx.concern}. ¿Por tu lado está igual?`);
    }
    const chosen=this.pick(mind,`deep:${activeTopic}:${depth}:${S.d}`,followUps);
    return `${npc.n}: «${chosen}»`;
  },
  dialogueSignals(npc,text,topic,session){
    const raw=String(text||'');
    const mind=typeof NPC_MIND!=='undefined'&&npc&&npc.n?NPC_MIND.getMind(npc.n,npc):null;
    const ctx=npc&&npc.n?this.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}}):{low:null,concern:'el día a día',label:'el barrio'};
    const askedQuestion=/\?/.test(raw);
    let questionKind=null;
    if(askedQuestion){
      if(/cómo va tu día|cómo te fue|cómo empiezas|cómo lo llevas|por tu lado/i.test(raw))questionKind='how_are_you';
      else if(/cómo lo ves|qué opinas|qué escuchaste/i.test(raw))questionKind='opinion';
      else if(/meta tienes|cómo te ves|lograr a ti/i.test(raw))questionKind='goal';
      else if(/dónde sueles comprar|dónde compras/i.test(raw))questionKind='place';
      else if(/desconectar|escuchar a ti/i.test(raw))questionKind='leisure';
      else questionKind='general';
    }
    let mentionedNeed=null;
    const L=npc&&npc.L;
    if((L&&L.thirst<45)||(ctx.low&&ctx.low[0]==='sed')||/\bagua\b|sed\b|beber\b/i.test(raw))mentionedNeed='agua';
    else if((L&&L.h<45)||(ctx.low&&ctx.low[0]==='hambre')||/\bhambre\b|comer bien|no he comido/i.test(raw))mentionedNeed='comida';
    else if((L&&L.hp<55)||(ctx.low&&ctx.low[0]==='salud')||/\benferm|salud va primero|clínica|botiquín/i.test(raw))mentionedNeed='salud';
    else if((L&&L.e<35)||(ctx.low&&ctx.low[0]==='sueno')||/\bcansad|dormí poco|descansar/i.test(raw))mentionedNeed='descanso';

    const places=this.knownPlaces(npc);
    const mentionedPlace=places.find(p=>p&&p.n&&raw.includes(p.n))||places[0]||null;
    const people=this.knownPeople(npc);
    const mentionedPerson=people.find(p=>p&&p.n&&raw.includes(p.n))||people[0]||null;
    const canIntroduce=people.find(p=>{
      if(!p||!p.n||typeof LIFE==='undefined'||typeof LIFE.getKnowledge!=='function')return false;
      const kn=LIFE.getKnowledge(p.n);
      return !kn||kn.level<35;
    })||null;
    return {askedQuestion,questionKind,mentionedNeed,mentionedPlace,mentionedPerson,canIntroduce,ctx};
  },
  actionableTip(npc){
    if(!npc||!npc.n)return null;
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const ctx=this.situation(npc,mind||{needs:{},knownPlaces:[],knownFacts:[],memory:[],inventory:[],dialogueHistory:{}});
    if(S.ev==='huelga')return {kind:'event',text:'Con la huelga de transporte, moverse a pie o en bici por rutas cortas ahorra tiempo y las entregas locales se valoran más.'};
    if(S.ev==='alza')return {kind:'event',text:'Con el alza de precios, conviene comparar entre Barrio Sur y el muelle antes de comprar víveres o llevar comida para después.'};
    if(S.ev==='apagon'||ctx.concern==='el apagón')return {kind:'infra',text:`Como falta la luz en ${ctx.label}, los negocios con planta o respaldo siguen moviéndose, pero conviene cuidar la comida fresca.`};
    if(ctx.concern==='la presión del agua')return {kind:'infra',text:`En ${ctx.label} el agua está floja; si ves agua embotellada a buen precio, guárdate una reserva.`};
    if(S.ev==='redada')return {kind:'event',text:'Con los controles policiales en el centro, evita cargar problemas encima y mantén el perfil bajo en Distrito Central.'};
    if(S.ev==='tormenta')return {kind:'event',text:'Con esta tormenta, resuelve tus mandados cerca del barrio y no te arriesgues lejos sin energía.'};
    const places=this.knownPlaces(npc);
    if(places.length){
      const p0=places[0];
      const dist=typeof DINFO!=='undefined'&&DINFO[p0.district]?DINFO[p0.district].n:p0.district;
      if(this.isOwnPlace(npc,p0))return {kind:'place',text:`Si necesitas resolver rápido, pásate por mi local (${p0.n}${dist?` en ${dist}`:''}); yo mismo lo atiendo todos los días.`};
      return {kind:'place',text:`Si necesitas resolver rápido, pásate por ${p0.n}${dist?` en ${dist}`:''}; yo suelo ubicar buen movimiento ahí.`};
    }
    const rumor=(S.life&&S.life.rumors||[]).find(r=>r&&Array.isArray(r.knownBy)&&r.knownBy.includes(npc.n)&&r.currentText);
    if(rumor)return {kind:'rumor',text:`Te paso este dato que escuché por ahí: ${rumor.currentText}`};
    return {kind:'local',text:`En ${ctx.label} el truco es cuidar tu energía, saludar a los vecinos y cumplir cuando das tu palabra; así siempre te abren puertas.`};
  },
  shareableInfo(npc){
    if(!npc||!npc.n)return null;
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const knownTopics=new Set((mind&&mind.knownFacts||[]).map(f=>f&&f.topic));
    const articles=(S.life&&S.life.newsPortal||[]).filter(a=>a&&S.d-a.d<=4);
    const freshArticle=articles.find(a=>!knownTopics.has(`noticia:${a.id}`));
    if(freshArticle){
      return {kind:'news',topic:`noticia:${freshArticle.id}`,label:`Contarle sobre "${freshArticle.title.slice(0,28)}"`,text:`Diario Cero publicó: ${freshArticle.title}.`,detail:freshArticle.summary||freshArticle.title};
    }
    const ev=this.EVENTS[S.ev];
    if(ev&&!knownTopics.has(`evento:${S.ev}:${S.d}`)){
      return {kind:'event',topic:`evento:${S.ev}:${S.d}`,label:`Avisarle sobre ${S.ev}`,text:ev.title,detail:ev.detail};
    }
    const rumor=(S.life&&S.life.rumors||[]).find(r=>r&&r.currentText&&(!Array.isArray(r.knownBy)||!r.knownBy.includes(npc.n)));
    if(rumor){
      return {kind:'rumor',topic:`rumor:${rumor.id||rumor.currentText.slice(0,18)}`,label:'Compartir lo que se comenta',text:rumor.currentText,detail:rumor.currentText,rumor};
    }
    return null;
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
  isOwnPlace(npc,place){
    if(!npc||!npc.n||!place)return false;
    const pid=place.id||'',pname=String(place.n||'').toLowerCase(),nName=String(npc.n||'').toLowerCase();
    if(npc.workId===pid||npc.homeId===pid||npc.bizId===pid)return true;
    if(typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure){
      const ownBiz=Object.values(BIZ_ECO.ensure().businesses||{}).find(b=>b&&b.bId===pid&&(b.owner===npc.n||(Array.isArray(b.employees)&&b.employees.some(e=>e&&(e.name===npc.n||e.n===npc.n)))));
      if(ownBiz)return true;
    }
    const tokens=nName.replace(/doña|don|lic\.|dra\.|dr\.|sargento|mecánico|,|\./g,' ').trim().split(/\s+/).filter(w=>w.length>=4);
    if(tokens.some(t=>pname.includes(t)||pid===t))return true;
    return false;
  },
  askAboutPlace(npc,placeId){
    if(!npc||!npc.n||typeof NPC_MIND==='undefined')return '';
    const place=this.knownPlaces(npc).find(item=>item.id===placeId);
    if(!place)return `${npc.n}: «No conozco ese lugar; prefiero no inventarte una dirección.»`;
    const district=typeof DINFO!=='undefined'&&DINFO[place.district]?DINFO[place.district].n:place.district;
    if(this.isOwnPlace(npc,place)){
      return `${npc.n}: «¡Ese es mi local, ${place.n}${district?`, aquí en ${district}`:''}! Yo lo atiendo personalmente; cuando necesites algo pásate por aquí y te resuelvo.»`;
    }
    const purpose=Object.entries(NPC_MIND.PLACE_DIRECTORY||{})
      .filter(([,items])=>items.some(item=>item.id===place.id))
      .map(([category])=>category)[0];
    return `${npc.n}: «Conozco ${place.n}${district?`, por ${district}`:''}${purpose?`. Lo ubico como un lugar de ${purpose}`:''}. Es lo que sé de ahí.»`;
  },
  askForProduct(npc,productKey){
    const map={
      agua:{cat:'comida',fallback:'Colmado de Doña Rosa (Barrio Sur)',label:'agua potable'},
      comida:{cat:'comida',fallback:'Colmado de Doña Rosa o Comedor Popular',label:'comida y víveres'},
      medicina:{cat:'salud',fallback:'Botica Doña Milagros (Barrio Sur) o Clínica Consorcio',label:'medicinas o botiquín'},
      herramientas:{cat:'tecnico',fallback:'Ferretería o Taller de Chino',label:'herramientas y repuestos'},
      combustible:{cat:'tecnico',fallback:'Taller de Chino (surtidor en Barrio Sur)',label:'gasolina o aceite'}
    };
    const q=map[productKey]||map.comida;
    const known=this.knownPlaces(npc);
    const dir=(typeof NPC_MIND!=='undefined'&&NPC_MIND.PLACE_DIRECTORY&&NPC_MIND.PLACE_DIRECTORY[q.cat])||[];
    const match=known.find(p=>dir.some(d=>d.id===p.id));
    if(match){
      const dist=typeof DINFO!=='undefined'&&DINFO[match.district]?DINFO[match.district].n:match.district;
      if(this.isOwnPlace(npc,match)){
        return `${npc.n}: «Para ${q.label}, aquí mismo en mi local (${match.n}${dist?`, ${dist}`:''}) te resuelvo directo.»`;
      }
      return `${npc.n}: «Para ${q.label}, yo suelo ir a ${match.n}${dist?` (${dist})`:''}. Ahí casi siempre resuelves.»`;
    }
    return `${npc.n}: «No ubico un sitio fijo de ${q.label} por aquí, pero dicen que en ${q.fallback} suelen tener.»`;
  },
  askForService(npc,serviceKey){
    const labels={salud:'atención médica',tecnico:'taller o técnico',internet:'internet y recargas',higiene:'baño o aseo',lavanderia:'lavandería',comida:'comedor o cafetería'};
    const known=this.knownPlaces(npc);
    const dir=(typeof NPC_MIND!=='undefined'&&NPC_MIND.PLACE_DIRECTORY&&NPC_MIND.PLACE_DIRECTORY[serviceKey])||[];
    const matches=known.filter(p=>dir.some(d=>d.id===p.id)).slice(0,2);
    if(matches.length){
      const own=matches.find(p=>this.isOwnPlace(npc,p));
      if(own){
        const dist=(typeof DINFO!=='undefined'&&DINFO[own.district]?.n)||own.district;
        return `${npc.n}: «Si buscas ${labels[serviceKey]||serviceKey}, aquí mismo en mi local (${own.n}${dist?`, ${dist}`:''}) te atiendo yo.»`;
      }
      const list=matches.map(p=>`${p.n} (${(typeof DINFO!=='undefined'&&DINFO[p.district]?.n)||p.district})`).join(' o ');
      return `${npc.n}: «Si buscas ${labels[serviceKey]||serviceKey}, te recomiendo ${list}.»`;
    }
    return `${npc.n}: «De ${labels[serviceKey]||serviceKey} no conozco ningún local de primera mano; pregunta a otro vecino del sector.»`;
  },
  askForJobLeads(npc){
    const leads=[];
    const isChino=/chino/i.test(String(npc?.n||''));
    if(!S.job)leads.push(isChino?'Aquí mismo en mi taller (Barrio Sur — háblame para empezar turno)':'Taller de Chino (Barrio Sur — pide trabajo directo a Chino)');
    if(typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure){
      const open=Object.values(BIZ_ECO.ensure().businesses||{}).filter(b=>b&&b.status==='open'&&b.owner!=='Jugador'&&(b.cash||0)>=14).slice(0,3);
      open.forEach(b=>{
        const dist=(typeof DINFO!=='undefined'&&DINFO[b.dist]?.n)||b.dist;
        if(b.owner===npc?.n)leads.push(`Aquí en mi negocio (${b.name}, ${dist} — puedes cubrir turno conmigo)`);
        else leads.push(`${b.name} en ${dist} (habla con ${b.owner})`);
      });
    }
    if(!leads.length)return `${npc.n}: «Ahora mismo está flojo el empleo por aquí; revisa la Bolsa de Empleo en tu teléfono o pregunta en el Puerto.»`;
    return `${npc.n}: «Si buscas trabajo, prueba en: ${leads.slice(0,3).join(' · ')}. También puedes revisar cero.net/jobs en tu teléfono.»`;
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
    const extra=side.trust>=35?' Confío en su palabra cuando promete algo.'
      :side.rival>=20||side.resent>=20?' Prefiero mantener distancia para evitar problemas.'
      :side.aff>=12?' Nos tratamos con respeto por la zona.'
      :' No sé más que eso.';
    return `${npc.n}: «A ${person.n} ${closeness}.${extra}»`;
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
