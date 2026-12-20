// ISLA CERO — 78a: Catálogo Narrativo de CRUCES DE CERO (64 Personajes)
// Cada personaje conserva su ID original para migración de partidas, pero posee
// identidad humana completa, condiciones individuales de aparición, objetivo real
// ligado a sistemas existentes, presupuesto verificable, desenlaces múltiples y memoria.
var CRUCES_DE_CERO_CATALOG = (function () {
  'use strict';

  const CATEGORIES = {
    historia_humana: 'Historias humanas',
    misterio: 'Misterios',
    reto_competencia: 'Retos y competencias',
    recado: 'Recados',
    oportunidad_comercial: 'Oportunidades comerciales',
    estafa: 'Estafas',
    solidaridad: 'Solidaridad',
    humor: 'Humor',
    problema_personal: 'Problemas personales',
    encuentro_recurrente: 'Encuentros recurrentes',
    historia_capitulos: 'Historias por capítulos',
    acontecimiento_ambiental: 'Acontecimientos ambientales'
  };

  const DISTRICT_NAMES = {
    barrio: 'Barrio Sur',
    ciudad: 'Distrito Central',
    puerto: 'Zona Industrial',
    playa: 'Costa Dorada',
    ensanche_sur: 'Ensanche Sur',
    valle_verde: 'Valle Verde',
    lomas_oeste: 'Lomas del Oeste',
    centro_norte: 'Parque Logístico Norte',
    bahia_norte: 'Bahía Esmeralda',
    mirador_oeste: 'Mirador del Oeste',
    parque_ind_sur: 'Complejo Industrial Sur',
    parque_magico: 'Isla Mágica'
  };

  // Helper para normalizar cada ficha de personaje con todos los campos exigidos
  function char(def) {
    const dist = def.dist || 'barrio';
    const dName = DISTRICT_NAMES[dist] || dist;
    const app = def.appearance || {};
    const idn = def.identity || {};
    const obj = def.objective || {};
    const nar = def.narrative || {};
    const rew = def.rewards || {};
    const res = def.resources || {};
    return {
      id: def.id,
      name: def.name,
      realName: def.realName || def.name,
      nickname: def.nickname || def.name,
      category: def.category,
      categoryLabel: CATEGORIES[def.category] || def.category,
      dist: dist,
      districtName: dName,
      color: def.color || '#38bdf8',
      // Posición principal y lugares válidos (verificados por safe placement en runtime)
      x: def.x,
      z: def.z,
      validPlaces: Array.isArray(def.validPlaces) && def.validPlaces.length
        ? def.validPlaces
        : [{ label: def.placeLabel || `Acera de ${dName}`, x: def.x, z: def.z }],
      // Condiciones individuales de aparición
      appearance: {
        district: dist,
        hours: app.hours || [8, 20],
        days: app.days || null, // null = todos los días; array 0..6 = días específicos
        weather: app.weather || 'any', // any | clear | rain | storm | no_storm
        economicState: app.economicState || null, // { minCash?, maxCash?, requiresDebt?, requiresJob?, requiresBiz? }
        recentEvents: app.recentEvents || null, // { anyOf?: [...], avoid?: [...], requiresBlackout?: bool }
        personalNeeds: app.personalNeeds || null, // { maxEnergy?, maxHunger?, minDrunk?, lowHygiene? }
        reputation: app.reputation || null, // { key:'g'|'m'|'c'|'p', min?, max? }
        priorEncounters: app.priorEncounters || [],
        availability: app.availability || null, // { requiresItem?, requiresVehicle?, requiresAnimal?, requiresNpc? }
        baseProbability: typeof app.baseProbability === 'number' ? app.baseProbability : 0.72,
        cooldownDays: app.cooldownDays || 2,
        cooldownHours: app.cooldownHours || 18,
        reasonToBeThere: app.reasonToBeThere || `Cumple su rutina habitual en ${dName}.`
      },
      // Identidad individual completa
      identity: {
        personality: idn.personality || 'Reservado y observador',
        history: idn.history || '',
        occupation: idn.occupation || 'Trabajador independiente',
        motivation: idn.motivation || '',
        problemOrDesire: idn.problemOrDesire || '',
        weaknesses: idn.weaknesses || '',
        routine: idn.routine || '',
        relationships: Array.isArray(idn.relationships) ? idn.relationships : [],
        speechStyle: idn.speechStyle || 'Directo, coloquial y pausado',
        postMeetingBehavior: idn.postMeetingBehavior || 'Recuerda cómo lo trataste y ajusta su confianza al verte.'
      },
      // Recursos verificables del personaje (fondos propios, objetos, servicios, contactos)
      resources: {
        funds: typeof res.funds === 'number' ? res.funds : 0,
        items: Array.isArray(res.items) ? res.items : [],
        services: Array.isArray(res.services) ? res.services : [],
        contacts: Array.isArray(res.contacts) ? res.contacts : [],
        discountPct: res.discountPct || 0
      },
      // Objetivo real conectado a sistemas existentes de Isla Cero
      objective: Object.assign({
        type: 'investigation_clues',
        summary: '',
        requiresAction: true,
        negotiable: true,
        partialAllowed: true
      }, obj),
      // Estructura narrativa completa
      narrative: {
        rumor: nar.rumor || `Dicen que por ${dName} anda ${def.name} con un asunto pendiente.`,
        discoverySources: nar.discoverySources || ['exploracion', 'rumor', 'conversacion'],
        appearanceText: nar.appearanceText || `${def.name} observa el movimiento de la calle.`,
        presentation: nar.presentation || '',
        trigger: nar.trigger || '',
        investigateText: nar.investigateText || '',
        negotiateText: nar.negotiateText || '',
        partialText: nar.partialText || '',
        rejectText: nar.rejectText || 'Entiende tu decisión y sigue en lo suyo.',
        postponeText: nar.postponeText || 'Dice que lo encontrarás por aquí cuando tengas tiempo.',
        abandonText: nar.abandonText || 'Queda decepcionado al ver que dejaste el asunto a medias.',
        outcomes: nar.outcomes || {
          exito: 'El asunto se resolvió con claridad y dejó una marca positiva.',
          parcial: 'No fue la solución ideal, pero ayudaste a sobrellevar el momento.',
          fallo: 'Las cosas no salieron según lo previsto y ambos aprendieron de ello.'
        },
        reencounterHook: nar.reencounterHook || 'Cuando vuelvas a cruzarlo, recordará exactamente lo ocurrido.',
        chapters: nar.chapters || null
      },
      // Recompensas y consecuencias reales (sin dinero inventado ni explotación repetible)
      rewards: {
        moneyMax: rew.moneyMax || 0,
        items: Array.isArray(rew.items) ? rew.items : [],
        rep: rew.rep || null, // { g?, m?, c?, p? }
        trustDelta: typeof rew.trustDelta === 'number' ? rew.trustDelta : 14,
        info: rew.info || '',
        contactUnlock: rew.contactUnlock || '',
        service: rew.service || '',
        discount: rew.discount || '',
        nextEncounterHint: rew.nextEncounterHint || '',
        negativeConsequence: rew.negativeConsequence || ''
      },
      // Sistemas reales de Isla Cero que usa este encuentro
      systemsUsed: Array.isArray(def.systemsUsed) ? def.systemsUsed : ['NPC_MIND', 'LIFE']
    };
  }

  const CHARACTERS = [
    // =========================================================================
    // 1. HISTORIAS HUMANAS (6)
    // =========================================================================
    char({
      id: 'abuelo_radio', name: 'Don Cholo', realName: 'Rodolfo "Don Cholo" Méndez', nickname: 'Don Cholo AM',
      category: 'historia_humana', dist: 'barrio', x: -12, z: 28, color: '#78716c',
      placeLabel: 'Esquina del Colmadón y portal de vecinos',
      appearance: {
        hours: [7, 13], weather: 'no_storm', baseProbability: 0.85, cooldownDays: 2,
        reasonToBeThere: 'Sale temprano a tomar aire en la esquina con su radio AM portátil buscando señal de noticias.'
      },
      identity: {
        personality: 'Sereno, memorioso y orgulloso de su oficio antiguo.',
        history: 'Trabajó 34 años como técnico de transmisiones radiales antes de que el Consorcio privatizara las antenas.',
        occupation: 'Jubilado, ex técnico de radio AM',
        motivation: 'Mantener viva la memoria de cómo funcionaba la isla antes del monopolio eléctrico.',
        problemOrDesire: 'Su radio AM vieja se quedó sin pilas buenas y no puede grabar el boletín comunitario.',
        weaknesses: 'Le cuesta pedir ayuda para no parecer una carga para sus vecinos.',
        routine: 'Desayuna a las 6:30, baja a la esquina de Barrio Sur hasta mediodía y descansa en la tarde.',
        relationships: ['Doña Rosa', 'Vecina Carmen', 'Sofía, periodista'],
        speechStyle: 'Pausado, con refranes criollos y referencias a los años 2010–2030.',
        postMeetingBehavior: 'Te saluda por tu nombre, comparte datos históricos de apagones y te recomienda con Sofía.'
      },
      resources: { funds: 12, items: ['cafe_taza'], contacts: ['Sofía, periodista'], services: ['memoria_historica'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle un paquete de pilas AA (pilas) reales a Don Cholo para revivir su radio AM.',
        requiredItem: 'pilas',
        recipientSelf: true
      },
      narrative: {
        rumor: 'Vecina Carmen comentó que Don Cholo pasa las mañanas en Barrio Sur tratando de encender su vieja radio AM.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Un hombre mayor ajusta con paciencia la antena metálica de una radio portátil en la acera.',
        presentation: '«Buenos días, joven. Soy Rodolfo, aquí todos me dicen Don Cholo. Esta radio vio caer tres huracanes y todavía aguanta.»',
        trigger: 'La radio chisporrotea y se apaga: las pilas que tenía ya se sulfataron y hoy transmiten un reporte antiguo sobre los sectores eléctricos.',
        investigateText: 'Al revisar la tapa trasera confirmas que no está rota la placa: solo necesita un paquete real de pilas AA (disponible en ferretería/colmado).',
        negotiateText: 'Don Cholo admite que su pensión es corta: puede darte $8 de su retiro o mejor pasarte el contacto de Sofía y una historia útil del barrio.',
        partialText: 'Si le prestas una linterna o compartes un café, agradece el gesto y guarda la radio para mañana.',
        rejectText: '«No te preocupes, muchacho. Ya me sentaré a escuchar a los vecinos, que también informan.»',
        postponeText: '«Aquí estoy casi todas las mañanas antes de la una, sin apuro.»',
        abandonText: '«Entiendo, la calle anda rápida hoy. No pasa nada, ya resolveré.»',
        outcomes: {
          exito: 'La radio cobra vida con estática cálida. Don Cholo te comparte una grabación histórica sobre el origen del Consorcio y te recomienda ante Sofía.',
          parcial: 'Compartieron un rato de conversación y café; la radio sigue apagada, pero ganaste su aprecio.',
          fallo: 'El boletín pasó sin grabarse; Don Cholo guarda su radio con tristeza serena.'
        },
        reencounterHook: 'Si le trajiste las pilas, en futuros encuentros te alerta antes de apagones sectoriales.'
      },
      rewards: {
        moneyMax: 8, rep: { g: 4 }, trustDelta: 18,
        info: 'Dato real: los sectores con cableado aéreo fallan primero cuando sube la demanda nocturna.',
        contactUnlock: 'Sofía, periodista', nextEncounterHint: 'conspiranoico_isla'
      },
      systemsUsed: ['ITEMS', 'NPC_MIND', 'LIFE', 'S.news']
    }),

    char({
      id: 'cantora_iglesia', name: 'Doña Aleluya', realName: 'Altagracia Peña', nickname: 'Doña Aleluya',
      category: 'historia_humana', dist: 'ensanche_sur', x: -32, z: 54, color: '#a855f7',
      placeLabel: 'Acera comunitaria de Ensanche Sur',
      appearance: {
        hours: [8, 18], days: [0, 2, 4, 6], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Reparte caldos y acompaña a familias de Ensanche Sur cuando termina el ensayo del coro.'
      },
      identity: {
        personality: 'Firme pero afectuosa, directa y cero hipócrita.',
        history: 'Perdió a un hermano por alcoholismo en los años duros y desde entonces organiza cenas comunitarias.',
        occupation: 'Líder comunitaria y directora de coro vecinal',
        motivation: 'Evitar que los jóvenes del sur se destruyan con alcohol barato y soledad.',
        problemOrDesire: 'Necesita entregar una funda de agua potable y comida caliente a un vecino convaleciente cerca del Ensanche.',
        weaknesses: 'A veces sermonea demasiado rápido antes de escuchar la versión del otro.',
        routine: 'Ensaya temprano, recorre Ensanche Sur al mediodía y visita enfermos en la tarde.',
        relationships: ['Doña Rosa', 'Tío Grabul', 'Doña Mela'],
        speechStyle: 'Cálida, musical, mezcla consejos serios con humor maternal.',
        postMeetingBehavior: 'Si bebes mucho te regaña con cariño; si ayudas, te ofrece té o calma el antojo de alcohol.'
      },
      resources: { funds: 10, items: ['agua', 'plato_criollo'], services: ['apoyo_sobriedad'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevar agua potable o comida (botella_agua o plato_criollo) al punto de apoyo vecinal en Ensanche Sur.',
        requiredItem: 'botella_agua',
        deliveryPoint: { label: 'Portal vecinal de Ensanche Sur', x: -16, z: 62 }
      },
      narrative: {
        rumor: 'En Ensanche Sur hablan de Altagracia, que organiza ayudas discretas para vecinos sin luz ni agua.',
        discoverySources: ['exploracion', 'rumor', 'conversacion'],
        appearanceText: 'Una mujer con una canasta de tela acomoda botellones mientras tararea un himno suave.',
        presentation: '«Dios te bendiga, muchacho. Soy Altagracia. Si andas oliendo a Ron Grabul no me digas mentiras, que yo huelo eso a media cuadra.»',
        trigger: 'Tiene las manos llenas y un vecino mayor del Ensanche lleva desde ayer sin agua potable por el corte del sector.',
        investigateText: 'Al preguntar detalles ves su cuaderno con nombres y direcciones reales del bloque: no pide dinero, solo que llegue el agua potable.',
        negotiateText: 'No tiene dinero para pagar mandados, pero puede prepararte una infusión que corta la resaca y hablar bien de ti en el barrio.',
        partialText: 'Puedes donarle agua de tu mochila aunque no hagas el recorrido completo.',
        rejectText: '«Está bien, hijo. Cada quien carga su propio día. Cuídate mucho.»',
        postponeText: '«Si pasas más tarde por Ensanche Sur y te queda tiempo, pregúntame.»',
        abandonText: '«Me dijiste que llevabas el agua y me dejaste esperando. Otro vecino tuvo que salir corriendo.»',
        outcomes: {
          exito: 'El vecino recibe el agua a tiempo. Altagracia te agradece con un plato caliente y reduce tu antojo de alcohol si tenías.',
          parcial: 'Aportaste agua para la canasta; Altagracia valora el gesto sincero.',
          fallo: 'El reparto se retrasó y Altagracia tuvo que resolver sola.'
        },
        reencounterHook: 'Si la ayudaste, te recibe con consejo honesto y reduce resaca cuando pasas por Ensanche Sur.'
      },
      rewards: {
        moneyMax: 0, items: ['plato_criollo'], rep: { g: 5 }, trustDelta: 20,
        service: 'infusion_sobriedad', nextEncounterHint: 'borracho_poeta'
      },
      systemsUsed: ['ITEMS', 'S.vices', 'NPC_MIND', 'LIFE', 'WORLD_NEXUS']
    }),

    char({
      id: 'pescador_tiburon', name: 'Capitán Marea', realName: 'Braulio "Capitán Marea" Rosario', nickname: 'Capitán Marea',
      category: 'historia_humana', dist: 'bahia_norte', x: 74, z: -144, color: '#0d9488',
      placeLabel: 'Muelle artesanal de Bahía Esmeralda',
      appearance: {
        hours: [6, 14], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Regresa al amanecer de revisar sus nasas en Bahía Esmeralda y repara redes antes del calor fuerte.'
      },
      identity: {
        personality: 'Nostálgico, exagerado al contar anécdotas pero honesto en el trato.',
        history: 'Fue pescador de altura durante 25 años hasta que las barcazas del Consorcio contaminaron la costa sur.',
        occupation: 'Pescador artesanal',
        motivation: 'Demostrar que todavía queda vida marina en el norte si se cuida la bahía.',
        problemOrDesire: 'Una mancha de residuos flotantes cerca del malecón norte está ahuyentando los peces y quiere verificar si viene del puerto.',
        weaknesses: 'Nadie le cree cuando exagera con «tiburones del tamaño de una guagua».',
        routine: 'Sale antes del alba, amarra en Bahía Norte a las 6:30 y vende pescado fresco hasta mediodía.',
        relationships: ['Mateo, sindicalista', 'Brocha Caribeña'],
        speechStyle: 'Marinero caribeño, metáforas de mareas y viento.',
        postMeetingBehavior: 'Te vende o regala pescado fresco según tu vínculo y te cuenta cómo cambia el clima.'
      },
      resources: { funds: 18, items: ['pescado'], services: ['pronostico_mar'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Inspeccionar dos puntos costeros (Muelle de Bahía Norte y borde portuario) para verificar el origen del vertido.',
        clues: [
          { id: 'bahia_orilla', label: 'Revisar espuma en la orilla de Bahía Norte', x: 84, z: -148 },
          { id: 'puerto_descarga', label: 'Verificar desagüe en el borde del Puerto', x: 70, z: -18 }
        ]
      },
      narrative: {
        rumor: 'Un pescador veterano en Bahía Esmeralda asegura haber visto vertidos raros moviéndose desde el sur.',
        discoverySources: ['exploracion', 'noticias', 'rumor'],
        appearanceText: 'Un pescador curtido por el salitre desenreda una red azul junto al muelle norte.',
        presentation: '«¡Eh, camarada! Soy Braulio, me dicen Capitán Marea. La gente se ríe de mis cuentos del tiburón, pero el mar no miente.»',
        trigger: 'Hoy sacó las redes manchadas de aceite sintético; necesita que alguien con piernas jóvenes verifique la orilla norte y el borde del puerto.',
        investigateText: 'Al oler la red confirmas olor real a lubricante industrial, no a algas. Su preocupación es genuina.',
        negotiateText: 'Braulio no nada en billetes, pero si confirmas de dónde sale el vertido te da pescado recién sacado y avisa al sindicato.',
        partialText: 'Puedes revisar al menos la orilla cercana de Bahía Norte para darle una primera pista.',
        rejectText: '«Está bien, la marea no espera a nadie. Ya me tocará caminar hasta el puerto.»',
        postponeText: '«Búscame antes de las dos de la tarde aquí en Bahía Esmeralda.»',
        abandonText: '«Me dejaste con la red manchada y sin respuesta. Así se pierden las costas.»',
        outcomes: {
          exito: 'Confirmas el rastro del puerto; Braulio alerta a Mateo el sindicalista y te comparte pescado fresco de su captura.',
          parcial: 'Con la muestra de Bahía Norte ya tiene prueba para advertir a otros pescadores.',
          fallo: 'La marea borró el rastro antes de poder documentarlo.'
        },
        reencounterHook: 'Recuerda tu ayuda en el muelle y te guarda pescado a precio justo o gratis en días de buena pesca.'
      },
      rewards: {
        moneyMax: 10, items: ['pescado'], rep: { g: 4, m: 2 }, trustDelta: 18,
        info: 'Confirmado: los barcos logísticos descargan restos cuando hay poca vigilancia en Zona Industrial.',
        contactUnlock: 'Mateo, sindicalista'
      },
      systemsUsed: ['ITEMS', 'WORLD_NEXUS', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'abuela_remedios', name: 'Doña Milagros Té', realName: 'Milagros "Doña Té" Santana', nickname: 'Doña Té de Limoncillo',
      category: 'historia_humana', dist: 'mirador_oeste', x: -78, z: 72, color: '#10b981',
      placeLabel: 'Huerto de Mirador del Oeste',
      appearance: {
        hours: [7, 17], weather: 'any', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Recoge hojas de limoncillo y jengibre en las laderas de Mirador del Oeste para preparar infusiones.'
      },
      identity: {
        personality: 'Tranquila, práctica, observadora de la salud ajena.',
        history: 'Enfermera comunitaria retirada que aprendió herbolaria de su abuela cuando faltaban medicinas en el oeste.',
        occupation: 'Herbolaria y enfermera retirada',
        motivation: 'Ayudar a que los vecinos del oeste no caigan en la clínica carísima del Consorcio por gripes evitables.',
        problemOrDesire: 'Se quedó sin agua potable limpia para hervir un lote de infusiones para niños con tos en el sector.',
        weaknesses: 'Desconfía demasiado de los médicos jóvenes incluso cuando sí hacen falta antibióticos.',
        routine: 'Corta hierbas temprano, hierve té al mediodía y atiende vecinos en la tarde.',
        relationships: ['Doña Rosa', 'El Aguacatero'],
        speechStyle: 'Suave, atenta, siempre nota si estás cansado o enfermo.',
        postMeetingBehavior: 'Prepara infusiones reales cuando tienes gripe o poca energía.'
      },
      resources: { funds: 8, items: ['suero_oral', 'jarabe_tos'], services: ['remedio_natural'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevar agua potable (botella_agua o galon_agua) a Doña Milagros en Mirador del Oeste.',
        requiredItem: 'botella_agua',
        recipientSelf: true
      },
      narrative: {
        rumor: 'Dicen en Lomas y Mirador del Oeste que Doña Milagros prepara un té de limoncillo que levanta a cualquiera.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Una señora mayor selecciona manojos de limoncillo fresco sobre una mesita de madera.',
        presentation: '«Acércate, hijo. Soy Milagros. A ti se te nota en la cara cuando te falta descanso o te mojó el sereno.»',
        trigger: 'Hoy el agua del oeste vino turbia y no puede hervir sus tés medicinales sin agua potable sellada.',
        investigateText: 'Miras el jarro de agua del grifo: efectivamente trae sedimento; necesita agua potable de verdad.',
        negotiateText: 'Te explica que no cobra consultas: a cambio del agua potable te prepara su remedio y te entrega un suero oral.',
        partialText: 'Si llevas una funda de agua, alcanza al menos para dos tazas urgentes.',
        rejectText: '«No hay problema, mi niño. Cuando pases por el colmado recuerda tomar agua limpia.»',
        postponeText: '«Aquí sigo en el mirador hasta que baje el sol.»',
        abandonText: '«Me quedé con la olla lista esperando el agua, muchacho.»',
        outcomes: {
          exito: 'Prepara el té de limoncillo para el vecindario y te da una taza caliente (+salud/energía) y un suero oral.',
          parcial: 'Agradece la funda de agua y te ofrece un poco de té caliente.',
          fallo: 'Tuvo que cerrar la mesa temprano sin poder atender a los vecinos.'
        },
        reencounterHook: 'Si la ayudaste, en futuros encuentros te prepara infusiones curativas al costo real.'
      },
      rewards: {
        moneyMax: 0, items: ['suero_oral'], rep: { g: 4 }, trustDelta: 18,
        service: 'te_limoncillo'
      },
      systemsUsed: ['ITEMS', 'S.medical', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'camionero_cuentero', name: 'Wilber el Camionero', realName: 'Wilber Guzmán', nickname: 'Wilber el Filósofo',
      category: 'historia_humana', dist: 'parque_ind_sur', x: 82, z: 62, color: '#475569',
      placeLabel: 'Bahía de carga del Complejo Industrial Sur',
      appearance: {
        hours: [6, 16], weather: 'any', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Espera turno de descarga de bloques en el Complejo Industrial Sur revisando la presión de su camión.'
      },
      identity: {
        personality: 'Bromeador de carretera, trabajador incansable, leal con quien le ayuda.',
        history: 'Lleva 18 años manejando carga pesada por toda la isla para pagar la universidad de su hija.',
        occupation: 'Chofer de camión de materiales',
        motivation: 'Entregar a tiempo sin fundir el motor viejo que su patrón se niega a cambiar.',
        problemOrDesire: 'El motor de su camión está bajo de aceite y perdió presión antes de subir la pendiente hacia Ensanche Sur.',
        weaknesses: 'Se confía demasiado en su experiencia y maneja muchas horas sin dormir.',
        routine: 'Carga a las 6:00 en Parque Industrial Sur, reparte hasta las 16:00.',
        relationships: ['Chino, mecánico', 'Mateo, sindicalista'],
        speechStyle: 'Voz grave, refranes de carretera y respeto por el oficio.',
        postMeetingBehavior: 'Te da datos reales de rutas despejadas y te avisa cuando hay trabajo en el sur.'
      },
      resources: { funds: 24, items: ['cafe_camionero'], contacts: ['Chino, mecánico'] },
      objective: {
        type: 'vehicle_repair',
        summary: 'Llevar un cuarto de aceite (aceite) o llave inglesa (llave_inglesa) y revisar el motor del camión en Parque Industrial Sur.',
        requiredItemsAny: ['aceite', 'llave_inglesa'],
        vehicleLabel: 'Camión de bloques de Wilber',
        fault: 'Nivel crítico de aceite y correa floja'
      },
      narrative: {
        rumor: 'En la zona industrial comentan que Wilber quedó varado con un camión lleno de bloques antes de entregar.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Un camionero con franela manchada de grasa mira con preocupación bajo la cabina levantada.',
        presentation: '«¡Qué lo qué! Soy Wilber. Treinta viajes sin fallo y hoy justo con carga completa se me queja el motor.»',
        trigger: 'Tiene el aceite por el suelo y sin herramienta ni cuarto de aceite no puede salir del parque industrial sin fundirlo.',
        investigateText: 'Al revisar la varilla confirmas que el aceite está casi seco y la abrazadera floja: si arranca así, se funde.',
        negotiateText: 'Wilber saca $18 de su viático real de viaje: «Si me traes el aceite o me ayudas con llave inglesa, te pago de mi viático y te invito un café.»',
        partialText: 'Puedes ayudarle a asegurar la carga mientras espera a Chino, aunque el motor siga parado.',
        rejectText: '«Tranquilo, hermano. Me tocará esperar a que Chino mande grúa.»',
        postponeText: '«Si pasas por la ferretería o la bomba, yo no me muevo de aquí hasta que esto prenda.»',
        abandonText: '«Me dejaste enganchado aquí con los bloques. Ya veré cómo salgo.»',
        outcomes: {
          exito: 'El motor vuelve a sonar parejo. Wilber te paga de su viático ($18), te da un café camionero y te recomienda con Chino.',
          parcial: 'Aseguraste la carga para evitar accidentes; Wilber te agradece con café camionero.',
          fallo: 'El motor recalentó y Wilber perdió el flete del día.'
        },
        reencounterHook: 'Cuando lo cruces de nuevo te saluda desde la cabina y te comparte oportunidades de carga.'
      },
      rewards: {
        moneyMax: 18, items: ['cafe_camionero'], rep: { g: 3, m: 3 }, trustDelta: 18,
        contactUnlock: 'Chino, mecánico'
      },
      systemsUsed: ['ITEMS', 'VH', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'viejo_del_colmadon', name: 'Don Colmadón', realName: 'Eugenio "Don Colmadón" Alcántara', nickname: 'Don Colmadón',
      category: 'historia_humana', dist: 'barrio', x: -16, z: -24, color: '#16a34a',
      placeLabel: 'Esquina tradicional frente al Colmadón',
      appearance: {
        hours: [16, 23], weather: 'no_storm', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Se sienta en su silla plástica al caer la tarde donde fundó el primer colmado de Barrio Sur.'
      },
      identity: {
        personality: 'Sabio de barrio, hospitalario, conoce a todo el mundo.',
        history: 'Fundó el primer colmadón del sector hace cuarenta años y se lo dejó a sus sobrinos al retirarse.',
        occupation: 'Comerciante retirado y cronista informal del barrio',
        motivation: 'Ver que la juventud del barrio se respete y no deje morir la comunidad.',
        problemOrDesire: 'Quiere saber si Doña Rosa recibió el último pedido o si los precios del Consorcio volvieron a subirle el hielo.',
        weaknesses: 'Se aferra demasiado a cómo eran las cosas antes.',
        routine: 'Sale de 16:00 a 23:00 a conversar con vecinos y vigilar la esquina.',
        relationships: ['Doña Rosa', 'Don Cholo', 'Papo Tranca-Doble'],
        speechStyle: 'Pausado, cálido, habla como anfitrión de toda la cuadra.',
        postMeetingBehavior: 'Te presenta a otros personajes del barrio y te comparte rumores orgánicos.'
      },
      resources: { funds: 15, items: ['cerveza_gobernador', 'agua'], contacts: ['Doña Rosa', 'Papo Tranca-Doble'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Hablar o pasar por el Colmado de Doña Rosa y revisar el precio/estado del suministro para contarle a Don Colmadón.',
        clues: [
          { id: 'colmado_rosa_check', label: 'Verificar movimiento frente al Colmado de Doña Rosa', x: -16, z: -12 }
        ]
      },
      narrative: {
        rumor: 'Todo el que llega a Barrio Sur termina escuchando hablar de Don Colmadón en la esquina al caer la tarde.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Un anciano con guayabera limpia observa el tráfico vespertino desde la acera del colmadón.',
        presentation: '«Siéntate un segundo, muchacho. Aquí se bebe Gobernador desde que el agua llegaba en cubeta. Soy Eugenio.»',
        trigger: 'Con la rodilla mala hoy no pudo caminar hasta donde Doña Rosa para confirmar si le cortaron la luz o le subieron el despacho.',
        investigateText: 'Al conversar notas que realmente se preocupa por Doña Rosa y lleva décadas cuidando el equilibrio comercial del bloque.',
        negotiateText: '«No hace falta pagarte por caminar dos cuadras, pero si vas y me cuentas cómo anda Rosa te brindo lo que quieras: agua fría o Gobernador, y te digo quién anda buscando ayuda por aquí.»',
        partialText: 'Puedes contarle lo que ya viste en el barrio hoy sin hacer el recorrido extra.',
        rejectText: '«Tranquilo, ya pasará algún muchacho que me cuente.»',
        postponeText: '«Aquí estoy todas las tardes, sin mudarme.»',
        abandonText: '«Te fuiste y ni me dijiste cómo estaba Rosa.»',
        outcomes: {
          exito: 'Le llevas el reporte real del Colmado; Don Colmadón te agradece, te ofrece bebida y te revela pistas de otros vecinos de Barrio Sur.',
          parcial: 'Agradece tu comentario y te desea buena tarde.',
          fallo: 'Se enteró tarde por otro vecino y se preocupa más.'
        },
        reencounterHook: 'Cada vez que vuelvas a verlo te suelta rumores orgánicos sobre otros Cruces de Cero.'
      },
      rewards: {
        moneyMax: 0, items: ['agua'], rep: { g: 4 }, trustDelta: 16,
        info: 'Don Colmadón te da pistas de vecinos que necesitan ayuda en Barrio Sur.',
        nextEncounterHint: 'campeon_domino'
      },
      systemsUsed: ['B', 'NPC_MIND', 'LIFE', 'WORLD_NEXUS']
    }),

    // =========================================================================
    // 2. MISTERIOS (5)
    // =========================================================================
    char({
      id: 'ex_consorcio', name: 'El Técnico Fugitivo', realName: 'Ing. Darío Salcedo', nickname: 'El Técnico Fugitivo',
      category: 'misterio', dist: 'ciudad', x: 18, z: -94, color: '#475569',
      placeLabel: 'Callejón lateral cerca de Subestación Central',
      appearance: {
        hours: [19, 4], weather: 'any', baseProbability: 0.72, cooldownDays: 3,
        recentEvents: { anyOf: ['apagon', 'alza', 'blackout'] },
        reasonToBeThere: 'Aprovecha la oscuridad y los apagones para revisar logs de la subestación sin ser grabado.'
      },
      identity: {
        personality: 'Paranoico con motivo, analítico, habla en voz baja.',
        history: 'Ingeniero de distribución despedido del Consorcio Cero tras descubrir cortes programados artificialmente para inflar tarifas.',
        occupation: 'Ex ingeniero de red eléctrica',
        motivation: 'Reunir pruebas técnicas verificables sin que la seguridad privada lo atrape.',
        problemOrDesire: 'Necesita confirmar lecturas de dos cajas de conexión (UBOX) durante un apagón o jornada nocturna.',
        weaknesses: 'Desconfía de cualquiera que trabaje con el Consorcio o tenga fama de soplón.',
        routine: 'Solo aparece de noche o durante apagones en el Distrito Central.',
        relationships: ['Sofía, periodista', 'Profeta del Megáfono'],
        speechStyle: 'Técnico, entrecortado, mira siempre a los lados.',
        postMeetingBehavior: 'Te envía pistas cifradas por CERO-TEL y recuerda si entregaste sus pruebas a Sofía.'
      },
      resources: { funds: 25, items: ['cinta_aislante'], contacts: ['Sofía, periodista'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Inspeccionar dos puntos de la red eléctrica en Distrito Central (Subestación y Caja Central) y volver con Darío.',
        clues: [
          { id: 'subestacion_central', label: 'Revisar panel externo de Subestación Cero-Luz', x: 6, z: -96 },
          { id: 'cruce_central_red', label: 'Verificar tablero de distribución en Parque Cívico', x: -16, z: -66 }
        ]
      },
      narrative: {
        rumor: 'En Cero-Net circula el rumor de un ex ingeniero del Consorcio que aparece de noche cerca de la subestación cuando falla la luz.',
        discoverySources: ['noticias', 'cerotel', 'evento_observado', 'exploracion'],
        appearanceText: 'Un hombre con capucha gris revisa un multímetro a la sombra de un poste en Distrito Central.',
        presentation: '«Baja la voz. Soy Darío. Trabajé seis años en la sala de control del Consorcio hasta que vi las órdenes de corte manual.»',
        trigger: 'Si se acerca a los paneles lo reconocen las cámaras; necesita que alguien verifique dos nodos eléctricos y confirme si el corte es artificial.',
        investigateText: 'Te enseña una credencial revocada del Consorcio y un registro de voltajes con fecha real de hoy.',
        negotiateText: 'Te ofrece $20 de sus ahorros o compartirte los datos para que Sofía los publique y suba tu prestigio ciudadano.',
        partialText: 'Con que revises al menos un nodo ya puede descartar si la falla fue por sobrecarga.',
        rejectText: '«Mejor así. Cuanta menos gente sepa que sigo aquí, menos peligro corro.»',
        postponeText: '«Si vuelves de noche o en otro apagón, búscame cerca de la subestación.»',
        abandonText: '«Si me vas a dejar tirado en medio de esto, mejor no me mires si nos cruzamos.»',
        outcomes: {
          exito: 'Las lecturas confirman manipulación remota. Darío te paga $20 o envía el expediente a Sofía y se dispara noticia en Isla Cero.',
          parcial: 'Con un solo nodo no basta para prensa, pero Darío confirma su sospecha y te lo agradece.',
          fallo: 'La vigilancia obligó a Darío a esconderse sin pruebas.'
        },
        reencounterHook: 'Si lo ayudaste, puede contactarte por CERO-TEL cuando haya un nuevo apagón.'
      },
      rewards: {
        moneyMax: 20, rep: { g: 6, m: -2 }, trustDelta: 22,
        info: 'Pruebas técnicas de cortes inducidos en la red del Consorcio Cero.',
        contactUnlock: 'Sofía, periodista', nextEncounterHint: 'conspiranoico_isla'
      },
      systemsUsed: ['UBOX', 'WORLD_NEXUS', 'S.news', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'conspiranoico_isla', name: 'El Radioaficionado', realName: 'Héctor "Onda Corta" Peguero', nickname: 'El Radioaficionado',
      category: 'misterio', dist: 'mirador_oeste', x: -96, z: 88, color: '#6366f1',
      placeLabel: 'Alto de antenas en Mirador del Oeste',
      appearance: {
        hours: [18, 3], weather: 'any', baseProbability: 0.7, cooldownDays: 3,
        reasonToBeThere: 'De noche hay menos interferencia electromagnética para captar señales marítimas desde Mirador del Oeste.'
      },
      identity: {
        personality: 'Intenso, curioso, mezcla verdades comprobables con teorías exageradas.',
        history: 'Ex operador de telecomunicaciones que montó una estación casera tras notar barcos sin transpondedor frente a la isla.',
        occupation: 'Operador de radio aficionado',
        motivation: 'Descubrir qué barcos apagan su radar frente a Costa Dorada y Puerto.',
        problemOrDesire: 'Una frecuencia marítima extraña aparece cerca del puerto y necesita que alguien confirme si hay movimiento real en el muelle.',
        weaknesses: 'A veces conecta hechos sin relación y espanta a la gente seria.',
        routine: 'Escucha bandas cortas de 18:00 a 03:00 en Mirador del Oeste.',
        relationships: ['Don Cholo', 'El Técnico Fugitivo'],
        speechStyle: 'Rápido, lleno de frecuencias, siglas y preguntas retóricas.',
        postMeetingBehavior: 'Te avisa sobre eventos especiales, tormentas o redadas captadas en radio.'
      },
      resources: { funds: 12, items: ['pilas'], services: ['alerta_radio'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Confirmar actividad en el muelle de Zona Industrial y en el borde de Costa Dorada para contrastar las señales de Héctor.',
        clues: [
          { id: 'muelle_transpondedor', label: 'Observar zona de carga del Puerto', x: 64, z: 14 },
          { id: 'costa_horizonte', label: 'Verificar señal desde el Malecón de Costa Dorada', x: 88, z: -64 }
        ]
      },
      narrative: {
        rumor: 'Dicen que en lo alto de Mirador del Oeste hay alguien escuchando frecuencias del Consorcio toda la noche.',
        discoverySources: ['rumor', 'recomendacion', 'exploracion'],
        appearanceText: 'Un hombre con audífonos grandes anota números en una libreta junto a una antena plegable.',
        presentation: '«¡Shh! Escucha esa portadora en 148 MHz. Soy Héctor. No estoy loco: hay barcos entrando al puerto con el transpondedor apagado.»',
        trigger: 'Necesita verificación visual en el puerto y el malecón para saber si es contrabando de repuestos o un simple fallo de baliza.',
        investigateText: 'Al escuchar el audio notas que la transmisión codificada es real, aunque su teoría de «borrar la isla del mapa» es exagerada.',
        negotiateText: 'Te ofrece $12 o un paquete de pilas y avisarte antes de redadas o tormentas si confirmas lo que pasa en el muelle.',
        partialText: 'Si solo revisas el malecón o el puerto, ya reduce sus sospechas a la mitad.',
        rejectText: '«Todos dicen lo mismo hasta que les apagan la señal.»',
        postponeText: '«Vuelve de noche por el Mirador cuando despeje la banda.»',
        abandonText: '«Me dejaste esperando la confirmación en frecuencia abierta.»',
        outcomes: {
          exito: 'Confirmas actividad nocturna no declarada en el puerto; Héctor te entrega pilas y te da acceso a alertas tempranas.',
          parcial: 'Con un punto verificado descarta la teoría más loca y se queda con el dato real.',
          fallo: 'Se perdió la ventana de transmisión y no hubo pruebas.'
        },
        reencounterHook: 'Si lo ayudaste, te saluda con respeto y comparte alertas de clima y redadas.'
      },
      rewards: {
        moneyMax: 12, items: ['pilas'], rep: { g: 3 }, trustDelta: 16,
        info: 'Frecuencia marítima verificada: hay descargas nocturnas fuera de registro en el puerto.'
      },
      systemsUsed: ['WORLD_NEXUS', 'S.news', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'dona_chisme_5g', name: 'Doña Norma 5G', realName: 'Norma "Doña Chisme" Castillo', nickname: 'Doña Chisme 5G',
      category: 'misterio', dist: 'barrio', x: -22, z: 16, color: '#ec4899',
      placeLabel: 'Esquina residencial de Barrio Sur',
      appearance: {
        hours: [9, 20], weather: 'no_storm', baseProbability: 0.85, cooldownDays: 1,
        reasonToBeThere: 'Controla el movimiento de la cuadra mientras barre el frente y revisa grupos vecinales en su CERO-TEL.'
      },
      identity: {
        personality: 'Perspicaz, lenguaraz, sorprendentemente precisa cuando quiere ayudar.',
        history: 'Fue recepcionista en oficinas públicas durante 20 años; conoce quién le debe a quién en toda la isla.',
        occupation: 'Administradora informal de edificios y red vecinal',
        motivation: 'Saber primero todo lo que afecta la seguridad y los precios de Barrio Sur.',
        problemOrDesire: 'Alguien dejó una nota sin firma amenazando a un comerciante del barrio y quiere contrastar quién la vio.',
        weaknesses: 'No siempre guarda secretos si siente que la traicionaste.',
        routine: 'Está en su esquina de Barrio Sur de 9:00 a 20:00, salvo en aguaceros fuertes.',
        relationships: ['Doña Rosa', 'Vecina Carmen', 'Mikey'],
        speechStyle: 'Rápida, expresiva, mezcla humor dominicano con intuición de detective.',
        postMeetingBehavior: 'Es tu mejor fuente orgánica de rumores sobre otros Cruces de Cero.'
      },
      resources: { funds: 10, items: ['cafe_taza'], services: ['red_rumores'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle un café cargado (cafe_taza) o investigar el movimiento cerca de la esquina de Mikey/Colmado y contrastar el chisme.',
        requiredItem: 'cafe_taza',
        recipientSelf: true
      },
      narrative: {
        rumor: 'Si quieres saber qué está pasando de verdad en Barrio Sur, pregunta por Doña Norma en la esquina.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Una mujer atenta teclea rápido en su teléfono mientras observa quién entra y sale del bloque.',
        presentation: '«¡Ay mi hijo, ven acá! Me dicen Doña Chisme 5G pero yo lo que manejo es inteligencia comunitaria.»',
        trigger: 'Tiene tres pistas sobre personas pasando apuros en la isla y un dato del Consorcio, pero lleva toda la mañana sin probar café.',
        investigateText: 'Al hacerle preguntas concretas notas que separa muy bien el rumor barato de los hechos comprobados.',
        negotiateText: 'No te pide dinero: si le traes un café cargado real de verdad, te suelta información verificada de dos encuentros cercanos.',
        partialText: 'Puedes intercambiar una noticia que hayas visto tú mismo para que te dé una pista corta.',
        rejectText: '«Está bien, mi amor, pero después no digas que no te avisé.»',
        postponeText: '«Aquí sigo en mi puesto hasta las ocho.»',
        abandonText: '«Tanto prometer el cafecito y te perdiste.»',
        outcomes: {
          exito: 'Disfruta el café y te comparte rumores orgánicos verificados que descubren pistas en tu diario de Cruces de Cero.',
          parcial: 'Intercambiaron un dato rápido; queda abierta la puerta para conversar luego.',
          fallo: 'Perdió el hilo del chisme y te responde seca.'
        },
        reencounterHook: 'Al volver a hablar con ella te revela nuevos rumores orgánicos de personajes aún no descubiertos.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 3 }, trustDelta: 15,
        info: 'Red de rumores desbloqueada: Doña Norma te revela ubicaciones aproximadas y rutinas de otros vecinos.',
        nextEncounterHint: 'ex_consorcio'
      },
      systemsUsed: ['ITEMS', 'NPC_MIND', 'LIFE', 'DIALOGUE_WORLD']
    }),

    char({
      id: 'loco_megafono', name: 'Tobías del Megáfono', realName: 'Tobías Alcántara', nickname: 'Profeta del Megáfono',
      category: 'misterio', dist: 'ciudad', x: -14, z: -56, color: '#7c3aed',
      placeLabel: 'Borde de la Plaza Cívica del Distrito Central',
      appearance: {
        hours: [10, 21], weather: 'no_storm', baseProbability: 0.74, cooldownDays: 2,
        recentEvents: { anyOf: ['apagon', 'alza', 'huelga', 'blackout'] },
        reasonToBeThere: 'Protesta en la Plaza Cívica cuando el Consorcio sube tarifas o corta la luz.'
      },
      identity: {
        personality: 'Apasionado, teatral, más informado de lo que parece a primera vista.',
        history: 'Perdió su pequeña imprenta por una deuda eléctrica abusiva y desde entonces imprime volantes de denuncia.',
        occupation: 'Activista cívico e impresor',
        motivation: 'Despertar a los ciudadanos antes de que el Consorcio controle también el agua.',
        problemOrDesire: 'Necesita entregar un paquete de volantes/informe ciudadano cerca del Ayuntamiento y de la Plaza sin que seguridad lo confisque.',
        weaknesses: 'Grita tanto por el megáfono que muchos lo confunden con un charlatán.',
        routine: 'Sale cuando hay apagones, alzas o huelgas en Distrito Central.',
        relationships: ['Sofía, periodista', 'El Técnico Fugitivo', 'Lic. Vargas'],
        speechStyle: 'Oratoria teatral mezclada con cifras reales de tarifas.',
        postMeetingBehavior: 'Si lo escuchaste y verificaste sus cifras, baja el tono contigo y te trata como aliado.'
      },
      resources: { funds: 0, items: [], contacts: ['Sofía, periodista', 'Lic. Vargas'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Contrastar sus denuncias revisando el tablero del Ayuntamiento y la Plaza Cívica antes de respaldar o cuestionar sus volantes.',
        clues: [
          { id: 'ayunt_tarifas', label: 'Verificar aviso público frente al Ayuntamiento', x: 14, z: -64 },
          { id: 'plaza_reaccion', label: 'Escuchar reacción vecinal en la Plaza Cívica', x: -20, z: -64 }
        ]
      },
      narrative: {
        rumor: 'Cuando sube la luz o hay apagón, un hombre con megáfono reúne gente en la Plaza Cívica con denuncias del Consorcio.',
        discoverySources: ['evento_observado', 'noticias', 'exploracion'],
        appearanceText: 'Un activista sostiene un megáfono desgastado y una pila de volantes frente a la Plaza Cívica.',
        presentation: '«¡Escuchen bien! Soy Tobías. Me dicen loco porque hablo duro, pero aquí están las facturas que el Consorcio esconde.»',
        trigger: 'Te reta a no creerle a ciegas: ve al Ayuntamiento y a la Plaza, comprueba si el recargo es real y decide si apoyas su denuncia.',
        investigateText: 'Al mirar sus volantes ves copias reales de recibos inflados, aunque su tono apocalíptico espanta a los comerciantes.',
        negotiateText: 'Si verificas los datos y le sugieres un tono más serio, acepta corregir el discurso y te da crédito frente al barrio.',
        partialText: 'Puedes revisar solo el aviso del Ayuntamiento para darle una opinión informada.',
        rejectText: '«Sigue de largo entonces, pero revisa tu próximo recibo.»',
        postponeText: '«Mientras siga el abuso, aquí me verás en la plaza.»',
        abandonText: '«Otro más que promete mirar y mira para otro lado.»',
        outcomes: {
          exito: 'Verificas los avisos y ayudas a encauzar una denuncia seria; sube tu reputación cívica y se publica nota local.',
          parcial: 'Le diste retroalimentación honesta; Tobías modera su discurso.',
          fallo: 'Seguridad dispersó la protesta antes de comprobar nada.'
        },
        reencounterHook: 'Recuerda si verificaste sus datos o si lo trataste como a un loco.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 5, m: -1 }, trustDelta: 16,
        info: 'Confirmado: los recargos por reconexión suben tras cada apagón prolongado.',
        contactUnlock: 'Lic. Vargas'
      },
      systemsUsed: ['S.bill', 'S.news', 'WORLD_NEXUS', 'NPC_MIND']
    }),

    char({
      id: 'guardia_dormido', name: 'Cabo Ramírez', realName: 'Cabo Luis Ramírez', nickname: 'Cabo Pestaña',
      category: 'misterio', dist: 'puerto', x: 80, z: -24, color: '#334155',
      placeLabel: 'Garita exterior de Zona Industrial',
      appearance: {
        hours: [22, 6], weather: 'any', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Hace turnos dobles nocturnos vigilando contenedores en el puerto sin relevo.'
      },
      identity: {
        personality: 'Agotado, honesto en el fondo, avergonzado de quedarse dormido de pie.',
        history: 'Aceptó turnos dobles para pagar una deuda médica familiar y lleva tres noches durmiendo cuatro horas.',
        occupation: 'Vigilante de seguridad portuaria',
        motivation: 'No perder su empleo ni permitir que roben un contenedor bajo su guardia.',
        problemOrDesire: 'Está cabeceando de cansancio y sospecha que alguien forzó un candado en el patio de carga mientras parpadeó.',
        weaknesses: 'El sueño extremo lo vuelve vulnerable a distracciones.',
        routine: 'Cubre el turno nocturno de 22:00 a 06:00 en la garita del puerto.',
        relationships: ['Mateo, sindicalista', 'Don Termo 24h'],
        speechStyle: 'Entrecortado, sobresaltado, agradecido cuando alguien lo trata con respeto.',
        postMeetingBehavior: 'Si lo ayudas a mantenerse despierto y revisar el patio, te respeta y te avisa de redadas.'
      },
      resources: { funds: 14, items: ['cafe_taza'], services: ['aviso_seguridad'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Llevarle café o agua si puedes y revisar dos puntos del patio portuario para confirmar que no haya intrusos.',
        clues: [
          { id: 'patio_contenedor', label: 'Inspeccionar fila de contenedores del Puerto', x: 66, z: -8 },
          { id: 'garita_lateral', label: 'Revisar acceso lateral de la Zona Industrial', x: 54, z: -26 }
        ]
      },
      narrative: {
        rumor: 'En el puerto dicen que el vigilante nocturno lleva turnos dobles sin relevo y teme un robo en su guardia.',
        discoverySources: ['exploracion', 'rumor', 'conversacion'],
        appearanceText: 'Un vigilante con uniforme azul se frota los ojos con fuerza apoyado junto a la garita.',
        presentation: '«¡Eh! ¡Despierto estoy! Perdona... soy Ramírez. Llevo dieciséis horas seguidas porque el relevo no apareció.»',
        trigger: 'Escuchó un golpe metálico detrás de los contenedores hace diez minutos, pero si deja la garita sola lo sancionan.',
        investigateText: 'Sus ojeras y la planilla de turnos confirman que lleva doble jornada real; el ruido metálico pudo ser un intruso o el viento.',
        negotiateText: 'Si le haces la ronda rápida por los contenedores y vuelves a avisarle, te paga $14 de su bono nocturno y te brinda café.',
        partialText: 'Si le das un café o agua fría aunque no hagas la ronda, recupera fuerzas para vigilar.',
        rejectText: '«Entiendo, es tarde. Ya me echaré agua en la cara y aguantaré.»',
        postponeText: '«Aquí sigo hasta las seis de la mañana si cambias de idea.»',
        abandonText: '«Me dejaste esperando el aviso... por suerte no pasó nada grave, pero qué susto.»',
        outcomes: {
          exito: 'Haces la ronda, encuentras un candado flojo a tiempo y se lo reportas. Ramírez evita el despido y te paga $14 de su bono.',
          parcial: 'Le llevaste ánimo/café para aguantar el turno; queda agradecido.',
          fallo: 'Un hurto menor ocurrió en el patio y Ramírez recibió amonestación.'
        },
        reencounterHook: 'Si lo ayudaste, te saluda con respeto en el puerto y te avisa de operativos policiales.'
      },
      rewards: {
        moneyMax: 14, items: ['cafe_taza'], rep: { p: 4, g: 2 }, trustDelta: 18,
        info: 'Ramírez te advierte cuándo refuerzan vigilancia en Zona Industrial.'
      },
      systemsUsed: ['WORLD_NEXUS', 'NPC_MIND', 'LIFE']
    }),

    // =========================================================================
    // 3. RETOS Y COMPETENCIAS (6)
    // =========================================================================
    char({
      id: 'campeon_domino', name: 'Papo Tranca-Doble', realName: 'Rafael "Papo" Domínguez', nickname: 'Papo Tranca-Doble',
      category: 'reto_competencia', dist: 'barrio', x: 11, z: -30, color: '#10b981',
      placeLabel: 'Mesa de dominó de Barrio Sur',
      appearance: {
        hours: [15, 23], weather: 'no_storm', baseProbability: 0.84, cooldownDays: 1,
        reasonToBeThere: 'Monta la mesa de dominó todas las tardes cuando baja el sol en Barrio Sur.'
      },
      identity: {
        personality: 'Competitivo, elegante al jugar, respeta a quien piensa las jugadas.',
        history: 'Tornero mecánico de día y leyenda invicta de dominó callejero durante catorce años.',
        occupation: 'Tornero y jugador veterano de dominó',
        motivation: 'Encontrar un rival que juegue con cabeza y no a lo loco.',
        problemOrDesire: 'Busca una partida seria de dominó (con o sin apuesta moderada) donde haya que leer las fichas.',
        weaknesses: 'Le duele el orgullo cuando alguien le tranca la mano.',
        routine: 'Trabaja hasta las 14:30 y arma mesa de dominó en Barrio Sur hasta las 23:00.',
        relationships: ['Don Colmadón', 'El Tiguerón del Grabul'],
        speechStyle: 'Seguro, lleno de jerga de dominó (capicúa, tranca, doble seis).',
        postMeetingBehavior: 'Si le ganas limpiamente, te respeta ante todo el barrio y te invita a revanchas sin estafas.'
      },
      resources: { funds: 40, items: [], services: ['mesa_domino'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'domino',
        summary: 'Jugar una mano táctica de dominó contra Papo eligiendo la jugada correcta según las fichas en mesa.',
        stake: 15,
        energyCost: 8
      },
      narrative: {
        rumor: 'En Barrio Sur dicen que nadie ha podido trancarle una mano de dominó a Papo en catorce años.',
        discoverySources: ['exploracion', 'recomendacion', 'rumor'],
        appearanceText: 'Un hombre baraja fichas de dominó con un sonido seco y rítmico sobre una mesa de esquina.',
        presentation: '«¡Qué lo qué! Soy Papo. Aquí no se juega adivinando: se cuentan las fichas y se lee la mesa.»',
        trigger: 'Te reta a una mano real de lectura táctica: puedes jugar amistoso por respeto o apostar $15 de su bolsillo real.',
        investigateText: 'Al observar su juego previo notas que Papo siempre guarda los seises para el cierre y evita abrir blancas.',
        negotiateText: 'Acepta bajar la apuesta a amistoso ($0, solo reputación) o subir a $15 si tienes el efectivo.',
        partialText: 'Puedes jugar una mano amistosa sin dinero para medir tu nivel.',
        rejectText: '«Cuando te atrevas a contar fichas, la mesa siempre está abierta.»',
        postponeText: '«Nos vemos más tarde aquí en la mesa, manín.»',
        abandonText: '«Levantarse de la mesa a mitad de mano es derrota automática aquí.»',
        outcomes: {
          exito: '¡Leíste su cierre y le trancaste la mano! Papo aplaude serio, paga de su bolsillo y sube tu respeto en Barrio Sur.',
          parcial: 'Empataron en mano amistosa; Papo reconoce que sabes jugar.',
          fallo: 'Papo te dio capicúa con el doble seis; pierdes la apuesta pero aprendes su estilo.'
        },
        reencounterHook: 'Recuerda el marcador entre ambos y ajusta su actitud cuando vuelves a la mesa.'
      },
      rewards: {
        moneyMax: 15, rep: { g: 5 }, trustDelta: 14,
        negativeConsequence: 'Si apuestas y pierdes, pierdes los $15 de forma real.'
      },
      systemsUsed: ['S.m', 'S.e', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'patinador_loco', name: 'Yoni Turbo', realName: 'Jonathan "Yoni" Reyes', nickname: 'Yoni Turbo',
      category: 'reto_competencia', dist: 'ciudad', x: 8, z: -48, color: '#38bdf8',
      placeLabel: 'Avenida Central junto al Parque Cívico',
      appearance: {
        hours: [14, 22], weather: 'clear', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Entrena rutas urbanas cronometradas por el Distrito Central cuando el asfalto está seco.'
      },
      identity: {
        personality: 'Enérgico, impaciente, fanático de la velocidad urbana.',
        history: 'Mensajero exprés en patineta eléctrica que conoce cada atajo peatonal del Distrito Central.',
        occupation: 'Mensajero urbano de alta velocidad',
        motivation: 'Batir su propio récord de recorrido urbano sin chocar con nadie.',
        problemOrDesire: 'Quiere medir tiempos contra alguien en un circuito real por 3 puntos del Distrito Central.',
        weaknesses: 'Subestima el tráfico en hora pico.',
        routine: 'Hace entregas de mañana y entrena recorridos por Distrito Central de 14:00 a 22:00 en clima seco.',
        relationships: ['Flash de Barrio Sur', 'Chicho'],
        speechStyle: 'Veloz, lleno de términos de cronómetro y velocidad.',
        postMeetingBehavior: 'Si completas el recorrido en tiempo, te pasa un atajo y te recomienda para entregas.'
      },
      resources: { funds: 25, items: ['agua'], services: ['entrenamiento_ruta'] },
      objective: {
        type: 'race_route',
        summary: 'Completar un circuito real por 3 puntos de control del Distrito Central antes de 75 segundos.',
        timeLimitSec: 75,
        stake: 12,
        checkpoints: [
          { label: 'Esquina Norte del Parque Cívico', x: -20, z: -64, radius: 6 },
          { label: 'Frente a Mini Market Central', x: -12, z: -90, radius: 6 },
          { label: 'Meta: Explanada Central', x: 10, z: -56, radius: 6 }
        ]
      },
      narrative: {
        rumor: 'Por el Distrito Central anda un patinador retando a cualquiera a un recorrido cronometrado entre plazas.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Un joven con casco deportivo ajusta los rodamientos de su patineta eléctrica en la acera.',
        presentation: '«¡Epa! Soy Yoni Turbo. Si crees que conoces el Centro, vamos a ver cuánto haces del Parque al Mini Market y vuelta.»',
        trigger: 'Propone un circuito real con 3 puntos de control y cronómetro: nada de hablar, hay que correr o rodar el trayecto.',
        investigateText: 'Te muestra el mapa del circuito en su reloj: tres puntos reales con tráfico real y aceras despejadas.',
        negotiateText: 'Puedes correr sin apuesta solo por prestigio o apostar $12 de su bolsa de premios.',
        partialText: 'Acepta hacer una vuelta de reconocimiento sin apuesta.',
        rejectText: '«Cuando tengas buenas piernas, nos medimos.»',
        postponeText: '«Si no llueve, aquí estoy toda la tarde.»',
        abandonText: '«¡Abandonaste la ruta a mitad de circuito! Eso cuenta como derrota.»',
        outcomes: {
          exito: '¡Cruzaste los 3 puntos de control antes del límite! Yoni te paga $12 de su fondo y reconoce tu velocidad.',
          parcial: 'Completaste la ruta fuera de tiempo; Yoni valora que no te rindieras.',
          fallo: 'El reloj se agotó antes de llegar a la meta.'
        },
        reencounterHook: 'Te reta a mejorar tu propio récord cuando vuelves con vehículo o mejor condición física.'
      },
      rewards: {
        moneyMax: 12, rep: { g: 4 }, trustDelta: 15,
        info: 'Yoni te enseña a cortar tráfico por las aceras laterales del Distrito Central.'
      },
      systemsUsed: ['VH', 'pl', 'S.e', 'NPC_MIND']
    }),

    char({
      id: 'boxeador_retirado', name: 'Tyson del Muelle', realName: 'Héctor "Tyson" Valerio', nickname: 'Tyson del Muelle',
      category: 'reto_competencia', dist: 'puerto', x: 58, z: 28, color: '#991b1b',
      placeLabel: 'Patio de sombra junto al muelle',
      appearance: {
        hours: [6, 12], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Hace sombra y salto de cuerda temprano junto al muelle antes de que arranque el movimiento fuerte.'
      },
      identity: {
        personality: 'Disciplinado, exigente, mentor nato.',
        history: 'Fue campeón amateur de peso welter en los años 2020 y hoy trabaja cargando suministros en el puerto.',
        occupation: 'Estibador y entrenador amateur de boxeo',
        motivation: 'Enseñar disciplina física y defensa propia real a los jóvenes del barrio y el puerto.',
        problemOrDesire: 'Quiere poner a prueba tu resistencia y reflejos en una sesión real de entrenamiento físico.',
        weaknesses: 'Exige demasiado esfuerzo físico sin preguntar primero si desayunaste.',
        routine: 'Entrena de 6:00 a 12:00 junto al muelle y luego entra a turno.',
        relationships: ['Mateo, sindicalista', 'Músculo Costero'],
        speechStyle: 'Corto, rítmico, como entrenador desde la esquina del ring.',
        postMeetingBehavior: 'Te saluda con respeto y te ofrece sesiones de entrenamiento que mejoran tu condición.'
      },
      resources: { funds: 0, items: ['agua'], services: ['entrenamiento_boxeo'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'sparring',
        summary: 'Completar una sesión de 3 asaltos de defensa y reflejos con Tyson (requiere energía >= 25).',
        energyCost: 18,
        minEnergy: 25
      },
      narrative: {
        rumor: 'Los estibadores comentan que un ex boxeador entrena todas las mañanas en el muelle y enseña defensa gratis a quien aguante.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Un hombre corpulento con vendas en las manos lanza combinaciones al aire con precisión.',
        presentation: '«¡Ey! Soy Valerio, aquí me dicen Tyson del Muelle. En la calle no gana el más guapo, gana el que guarda el aire.»',
        trigger: 'Te propone una sesión real de 3 asaltos de guardia y reflejos; no regala nada, hay que aguantar el ritmo físico.',
        investigateText: 'Sus nudillos y postura muestran técnica real de gimnasio, no pleito callejero.',
        negotiateText: 'Si tienes poca energía, acepta hacer solo técnica ligera sin desgaste fuerte.',
        partialText: 'Entrenamiento ligero de guardia (+algo de reputación, menor consumo de energía).',
        rejectText: '«Está bien. Cuando quieras aprender a no bajar la guardia, aquí entreno en la mañana.»',
        postponeText: '«Descansa, come bien y vuelve mañana temprano.»',
        abandonText: '«Tiraste la toalla en el primer asalto. Así no se aguanta la calle.»',
        outcomes: {
          exito: 'Aguantaste los 3 asaltos con buena guardia. Tyson te entrega agua fría y sube tu reputación física en la isla.',
          parcial: 'Practicaron guardia básica; Tyson te aconseja mejorar tu resistencia.',
          fallo: 'Te quedaste sin aire a mitad del entrenamiento; necesitas recuperar energía.'
        },
        reencounterHook: 'Te reconoce como alumno y te da consejos para defensa personal.'
      },
      rewards: {
        moneyMax: 0, items: ['agua'], rep: { g: 5, c: 2 }, trustDelta: 18,
        service: 'tecnica_defensa'
      },
      systemsUsed: ['S.e', 'S.hp', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'entrenador_playa', name: 'Músculo Costero', realName: 'Kelvin "Músculo" Soriano', nickname: 'Músculo Costero',
      category: 'reto_competencia', dist: 'playa', x: 92, z: -74, color: '#f97316',
      placeLabel: 'Arena del Paseo Costero (Costa Dorada)',
      appearance: {
        hours: [6, 11], weather: 'clear', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Da clases matutinas de calistenia en la arena de Costa Dorada aprovechando el sol suave.'
      },
      identity: {
        personality: 'Entusiasta, disciplinado, motivador sin ser pesado.',
        history: 'Preparador físico que perdió el contrato en un gimnasio privado y montó sesiones abiertas en la playa.',
        occupation: 'Entrenador de calistenia playera',
        motivation: 'Reunir clientes fijos para abrir un espacio de entrenamiento comunitario.',
        problemOrDesire: 'Organiza un circuito de arena + carrera corta por la orilla para promocionar su clase.',
        weaknesses: 'Gasta casi todo lo que gana en suplementos y agua para sus alumnos.',
        routine: 'Está en la playa de Costa Dorada de 6:00 a 11:00 cuando no llueve.',
        relationships: ['Tyson del Muelle', 'Camila, hotel'],
        speechStyle: 'Motivador, enérgico, habla de respiración y postura.',
        postMeetingBehavior: 'Te saluda en la playa y te ofrece hidratación y rutinas.'
      },
      resources: { funds: 15, items: ['coco_fresco'], services: ['circuito_playa'] },
      objective: {
        type: 'race_route',
        summary: 'Completar el sprint de calentamiento por la arena de Costa Dorada (2 puntos en la orilla) en menos de 45 segundos.',
        timeLimitSec: 45,
        energyCost: 14,
        checkpoints: [
          { label: 'Poste Sur de la Arena', x: 94, z: -56, radius: 6 },
          { label: 'Regreso al Punto de Calistenia', x: 92, z: -74, radius: 6 }
        ]
      },
      narrative: {
        rumor: 'Todas las mañanas soleadas en Costa Dorada un entrenador arma un reto físico abierto en la arena.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un entrenador marca conos improvisados sobre la arena húmeda mirando su cronómetro.',
        presentation: '«¡Buenos días! Soy Kelvin. Si haces mi circuito de ida y vuelta por la orilla antes de 45 segundos, te invito el coco y te pago $12 por el reto promocional.»',
        trigger: 'El reto exige correr de verdad hasta el extremo sur de la playa y volver con energía suficiente.',
        investigateText: 'Ves que realmente tiene alumnos mirando y el fondo de $12 sale de la colecta de la clase.',
        negotiateText: 'Puedes hacerlo gratis solo para entrenar y ganar energía/ánimo sin apuesta.',
        partialText: 'Haces el estiramiento con el grupo (+ocio/salud leve).',
        rejectText: '«¡No pasa nada! Camina la arena que eso también hace bien.»',
        postponeText: '«Todas las mañanas claras estoy aquí antes de las once.»',
        abandonText: '«¡Ey, te saliste del circuito antes de terminar!»',
        outcomes: {
          exito: 'Completaste el sprint playero en tiempo. Kelvin cumple su palabra: $12 del reto, agua de coco y aplauso del grupo.',
          parcial: 'Terminaste fuera de tiempo pero con buena actitud; te invita un trago de agua.',
          fallo: 'El cansancio te frenó a mitad de la arena.'
        },
        reencounterHook: 'Recuerda tu tiempo en la playa y te invita a entrenar de nuevo.'
      },
      rewards: {
        moneyMax: 12, items: ['coco_fresco'], rep: { g: 3 }, trustDelta: 15
      },
      systemsUsed: ['pl', 'S.e', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'el_tigueron_grabul', name: 'El Tiguerón del Grabul', realName: 'Júnior "El Tiguerón" Feliz', nickname: 'El Tiguerón del Grabul',
      category: 'reto_competencia', dist: 'barrio', x: -18, z: -14, color: '#dc2626',
      placeLabel: 'Esquina del Colmadón (Barrio Sur)',
      appearance: {
        hours: [18, 2], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Sale al caer la noche al coro del Colmadón a presumir su aguante con el Ron Grabul.'
      },
      identity: {
        personality: 'Fanfarrón, fiestero, pero con código de palabra si se le enfrenta sereno.',
        history: 'Vendedor ambulante de día que por las noches busca validación apostando tragos en la esquina.',
        occupation: 'Vendedor de repuestos menores',
        motivation: 'Sentirse respetado por el coro del barrio aunque sea a punta de bravatas.',
        problemOrDesire: 'Reta a recién llegados a una ronda de aguante con Ron Grabul, pero en realidad también busca compañía.',
        weaknesses: 'No sabe parar cuando ya ha bebido demasiado.',
        routine: 'Aparece en Barrio Sur de 18:00 a 02:00 junto al ambiente del colmadón.',
        relationships: ['Don Colmadón', 'Tío Grabul'],
        speechStyle: 'Jocoso, provocador, jerga callejera dominicana.',
        postMeetingBehavior: 'Si lo vences o lo convences de tomar agua en vez de pasarse, te respeta mucho más.'
      },
      resources: { funds: 20, items: ['trago_grabul'], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'grabul_duel',
        summary: 'Enfrentar el reto de Ron Grabul (afecta alcoholismo real en S.vices) o cambiar el reto por una prueba de pulso sereno.',
        stake: 15
      },
      narrative: {
        rumor: 'De noche cerca del Colmadón de Barrio Sur siempre hay un tipo retando gente a tragos de Ron Grabul.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Un joven con gorra ladeada agita una botella de Ron Grabul frente a la acera nocturna.',
        presentation: '«¡Klk! Soy El Tiguerón. Todo el mundo dice que aguanta, pero al primer trago seco de Grabul ponen cara de limón.»',
        trigger: 'Te reta por $15 reales de su bolsillo a aguantar la prueba de pulso tras un trago, aunque puedes proponerle bajarle al alcohol.',
        investigateText: 'Notas que ya lleva varios tragos encima y le tiembla un poco el pulso: si aceptas el trago subirá tu embriaguez real.',
        negotiateText: 'Puedes negociar bajar la apuesta a $10 o cambiar el reto a pulso limpio sin beber de más.',
        partialText: 'Aceptas brindar solo un sorbo simbólico sin apostar dinero.',
        rejectText: '«Está bien, mi loco, cada quien cuida su hígado.»',
        postponeText: '«De noche siempre ando por el colmadón si te animas.»',
        abandonText: '«Te rajaste después de poner la mano en la mesa.»',
        outcomes: {
          exito: 'Ganaste el reto con temple (o lo convenciste de bajarle al romo con respeto). Cumple su apuesta de $15 y ganas respeto.',
          parcial: 'Compartieron el momento sin apuesta; el ambiente queda tranquilo.',
          fallo: 'El Ron Grabul te golpeó duro (+alcohol real) y perdiste la apuesta.'
        },
        reencounterHook: 'Si lo frenaste a tiempo, la próxima vez te agradece que no lo dejaras amanecer tirado.'
      },
      rewards: {
        moneyMax: 15, rep: { g: 3, c: 1 }, trustDelta: 12,
        negativeConsequence: 'Sube embriaguez y dependencia alcohólica real en S.vices si bebes.'
      },
      systemsUsed: ['S.vices', 'S.m', 'NPC_MIND', 'DOMINICAN_LIFE']
    }),

    char({
      id: 'motoconcho_loco', name: 'Chicho el Motoconcho', realName: 'Narciso "Chicho" Polanco', nickname: 'Chicho "No Es Loco"',
      category: 'reto_competencia', dist: 'barrio', x: 6, z: -10, color: '#f59e0b',
      placeLabel: 'Parada de motoconchos de Barrio Sur',
      appearance: {
        hours: [7, 21], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Espera pasajeros en la esquina principal de Barrio Sur revisando su moto.'
      },
      identity: {
        personality: 'Temerario al hablar, solidario con otros motoristas, orgulloso de sus atajos.',
        history: 'Lleva diez años haciendo motoconcho entre Barrio Sur y el Distrito Central para sostener a su madre.',
        occupation: 'Motoconchista independiente',
        motivation: 'Demostrar que conoce la ruta más rápida entre Barrio Sur y el Centro sin chocar.',
        problemOrDesire: 'Te reta a una carrera real de velocidad/ruta hasta la entrada del Distrito Central (requiere vehículo o ir rápido).',
        weaknesses: 'Confía demasiado en que «el otro conductor no es loco pa\' chocarlo».',
        routine: 'Trabaja en la parada de Barrio Sur de 7:00 a 21:00.',
        relationships: ['Chino, mecánico', 'Yoni Turbo'],
        speechStyle: 'Rápido, bromista, siempre repite «¡Él no es loco!».',
        postMeetingBehavior: 'Te avisa de calles congestionadas y te ofrece rebaja si necesitas mecánica básica.'
      },
      resources: { funds: 18, items: [], contacts: ['Chino, mecánico'] },
      objective: {
        type: 'race_route',
        summary: 'Llegar desde Barrio Sur hasta la entrada del Parque Cívico (Distrito Central) y volver en menos de 95 segundos.',
        timeLimitSec: 95,
        stake: 12,
        checkpoints: [
          { label: 'Cruce Avenida Central', x: 4, z: -42, radius: 7 },
          { label: 'Regreso a Parada Barrio Sur', x: 6, z: -10, radius: 7 }
        ]
      },
      narrative: {
        rumor: 'En la parada de Barrio Sur hay un motoconchista que apuesta que nadie le gana el recorrido hacia el Centro.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un motoconchista con chaleco amarillo acelera en vacío mirando hacia la avenida norte.',
        presentation: '«¡Él no es loco pa\' chocarme! Soy Chicho. Si tienes piernas o motor, vamos a probar quién baja y sube del Centro más rápido.»',
        trigger: 'Marca una prueba real de ruta hasta el cruce de Distrito Central y vuelta contra reloj.',
        investigateText: 'Al mirar su moto ves que tiene el freno trasero gastado; le adviertes que vaya con cuidado en el cruce.',
        negotiateText: 'Acepta correr sin apuesta solo por orgullo o por $12 de su caja diaria.',
        partialText: 'Te da un consejo sobre semáforos y cruces si no quieres correr hoy.',
        rejectText: '«Está bien, hermano, mejor llegar vivo que rápido.»',
        postponeText: '«Cuando consigas buena moto o ganas de correr, aquí paro todos los días.»',
        abandonText: '«Te saliste de la ruta, manín. Me debes la revancha.»',
        outcomes: {
          exito: '¡Hiciste el recorrido en tiempo récord! Chicho te paga $12 de su caja y te respeta como piloto del barrio.',
          parcial: 'Terminaste el trayecto pero fuera de tiempo; Chicho te reconoce el esfuerzo.',
          fallo: 'El tráfico te retrasó y perdiste la marca.'
        },
        reencounterHook: 'Te saluda cuando pasas en moto o carro y recuerda quién ganó la carrera.'
      },
      rewards: {
        moneyMax: 12, rep: { g: 4 }, trustDelta: 15,
        contactUnlock: 'Chino, mecánico'
      },
      systemsUsed: ['VH', 'TR', 'pl', 'NPC_MIND']
    }),

    // =========================================================================
    // 4. RECADOS (6)
    // =========================================================================
    char({
      id: 'repartidor_sin_frenos', name: 'Flash de Barrio Sur', realName: 'Brayan "Flash" Mateo', nickname: 'Flash de Barrio Sur',
      category: 'recado', dist: 'barrio', x: -4, z: -22, color: '#ef4444',
      placeLabel: 'Esquina de entregas de Barrio Sur',
      appearance: {
        hours: [11, 21], weather: 'any', baseProbability: 0.82, cooldownDays: 1,
        reasonToBeThere: 'Se le rompió el cable de freno de su bicicleta justo con un pedido caliente en la mochila.'
      },
      identity: {
        personality: 'Nervioso, responsable con sus entregas, agradecido.',
        history: 'Repartidor de CeroEats que trabaja turnos largos para pagar un curso técnico.',
        occupation: 'Repartidor de comida a domicilio',
        motivation: 'No perder su calificación ni el pago del día por una avería mecánica.',
        problemOrDesire: 'Necesita que entregues un pedido real (empanada) en Distrito Central mientras él arregla la cadena/freno.',
        weaknesses: 'Acepta demasiados pedidos a la vez y vive estresado.',
        routine: 'Reparte entre Barrio Sur y Centro de 11:00 a 21:00.',
        relationships: ['Doña Rosa', 'Yoni Turbo'],
        speechStyle: 'Acelerado, siempre mirando la hora.',
        postMeetingBehavior: 'Te avisa cuando hay alta demanda de encargos y te saluda con cariño.'
      },
      resources: { funds: 16, items: ['empanada'], services: [] },
      objective: {
        type: 'item_delivery',
        summary: 'Recibir la empanada caliente de Brayan y entregarla al cliente frente al Mini Market Central.',
        providedItem: 'empanada',
        requiredItem: 'empanada',
        deliveryPoint: { label: 'Entrada Mini Market Central', x: -12, z: -90 }
      },
      narrative: {
        rumor: 'A veces los repartidores de Barrio Sur buscan ayuda urgente cuando se les daña la bici en hora pico.',
        discoverySources: ['exploracion', 'evento_observado', 'cerotel'],
        appearanceText: 'Un repartidor con mochila térmica revisa frenéticamente la rueda trasera de su bicicleta.',
        presentation: '«¡Hermano, menos mal! Soy Brayan, me dicen Flash. Se me partió el freno y tengo este pedido que se enfría.»',
        trigger: 'Te entrega el paquete real (una empanada) para llevarlo al cliente en Distrito Central; si te lo comes o no llegas, le descuentan el turno.',
        investigateText: 'Confirmas que el cable del freno está realmente suelto y el pedido en su teléfono marca entrega urgente en Distrito Central.',
        negotiateText: 'Te ofrece $14 de su comisión real si lo entregas intacto; si pides demasiado, no le alcanza.',
        partialText: 'Puedes ayudarle a cuadrar la caja en la acera para que siga despacio (+pequeño agradecimiento).',
        rejectText: '«Entiendo, hermano, voy a tener que llevarlo caminando rápido.»',
        postponeText: '«Si tardas mucho el cliente cancela, ¡avísame si te animas!»',
        abandonText: '«¡Me cancelaron el pedido y me lo descontaron del sueldo!»',
        outcomes: {
          exito: 'Entregaste el pedido real en Distrito Central. Brayan te paga $14 de su comisión y te agradece de corazón.',
          parcial: 'Le ayudaste a estabilizar la bici; perdió la propina pero salvó el turno.',
          fallo: 'El pedido no llegó (o te lo comiste); Brayan pierde confianza en ti.'
        },
        reencounterHook: 'Recuerda si entregaste el pedido o si lo dejaste colgado.'
      },
      rewards: {
        moneyMax: 14, rep: { g: 3, m: 2 }, trustDelta: 18,
        negativeConsequence: 'Si te comes el pedido o abandonas, pierdes confianza con Brayan y reputación comercial.'
      },
      systemsUsed: ['ITEMS', 'S.inv', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'caza_gallos', name: 'Compai Espuela', realName: 'Fermín "Compai Espuela" Díaz', nickname: 'Compai Espuela',
      category: 'recado', dist: 'valle_verde', x: -82, z: -72, color: '#dc2626',
      placeLabel: 'Camino rural de Valle Verde',
      appearance: {
        hours: [7, 17], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Busca un ave/animal de patio que se escapó de su parcela en Valle Verde.'
      },
      identity: {
        personality: 'Campesino noble, bromista, muy apegado a sus animales de patio.',
        history: 'Pequeño productor avícola y de víveres en Valle Verde que cuida sus gallinas y mascotas de patio.',
        occupation: 'Criador rural en Valle Verde',
        motivation: 'Recuperar su animal escapado antes de que se meta a la carretera periférica.',
        problemOrDesire: 'Su animal consentido se soltó hacia los árboles de Valle Verde y necesita que alguien lo localice y calme.',
        weaknesses: 'Corre detrás del animal gritando y lo asusta más.',
        routine: 'Atiende su parcela de 7:00 a 17:00 en Valle Verde.',
        relationships: ['El Aguacatero', 'El Pastor Urbano'],
        speechStyle: 'Campesino cibaeño/sureño, expresivo y agradecido.',
        postMeetingBehavior: 'Te vende víveres más baratos y te recibe como amigo en Valle Verde.'
      },
      resources: { funds: 18, items: ['mangu'], services: [] },
      objective: {
        type: 'animal_search',
        summary: 'Localizar y calmar al animal real escapado de Fermín en Valle Verde (registrado en ANIMALIA) y regresar con él.',
        animalSpec: { species: 'perro', name: 'Espuelita', color: '#b45309', x: -70, z: -60, district: 'valle_verde' }
      },
      narrative: {
        rumor: 'En Valle Verde escucharon a Fermín buscando un animal escapado de su patio cerca de los árboles.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Un campesino con sombrero de cana mira entre los arbustos llamando a silbidos.',
        presentation: '«¡Compai, échame una mano! Soy Fermín. Se me soltó Espuelita por dejar el portón mal cerrado.»',
        trigger: 'El animal está suelto de verdad por Valle Verde (puedes verlo e interactuar con él en el mundo). Si lo encuentras y lo calmas, vuelve sano.',
        investigateText: 'Ves las huellas frescas hacia el este de Valle Verde, lejos de la carretera por ahora.',
        negotiateText: 'Fermín saca $16 de su venta de huevos y víveres: «Si me lo traes sano te doy esto y comida fresca.»',
        partialText: 'Si al menos le avisas en qué dirección lo viste, puede acercarse él mismo.',
        rejectText: '«Está bien, compai, déjame seguir silbando despacio.»',
        postponeText: '«Si lo ves por Valle Verde hoy, acércatele suave y avísame.»',
        abandonText: '«Me dejaste buscando solo entre las matas.»',
        outcomes: {
          exito: 'Encontraste y calmaste al animal real en Valle Verde. Fermín te paga $16 de su bolsillo y te regala víveres.',
          parcial: 'Le diste la ubicación aproximada; tardó más pero logró recuperarlo.',
          fallo: 'El animal se alejó demasiado antes de encontrarlo.'
        },
        reencounterHook: 'Cuando vuelvas por Valle Verde verás al animal tranquilo junto a Fermín.'
      },
      rewards: {
        moneyMax: 16, items: ['mangu'], rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['ANIMALIA', 'ITEMS', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'turista_perdido', name: 'Mike el Visitante', realName: 'Michael "Mike" Dawson', nickname: 'Mike el Perdido',
      category: 'recado', dist: 'playa', x: 62, z: -82, color: '#06b6d4',
      placeLabel: 'Cruce comercial de Costa Dorada',
      appearance: {
        hours: [9, 19], weather: 'no_storm', baseProbability: 0.75, cooldownDays: 3,
        reasonToBeThere: 'Se desorientó buscando el Hotel Sol Dorado tras quedarse sin datos móviles en Costa Dorada.'
      },
      identity: {
        personality: 'Educado, despistado, respetuoso con la cultura local.',
        history: 'Fotógrafo de viajes independiente que vino a documentar la arquitectura caribeña de Isla Cero.',
        occupation: 'Visitante / fotógrafo de viajes',
        motivation: 'Llegar al Hotel Sol Dorado sin ser estafado y probar comida auténtica local.',
        problemOrDesire: 'Se le murió el roaming y necesita que lo guíes físicamente hasta la entrada del Hotel Sol Dorado o le consigas agua.',
        weaknesses: 'Confía demasiado rápido y puede ser blanco de estafadores.',
        routine: 'Recorre Costa Dorada de día tomando fotos.',
        relationships: ['Camila, hotel', 'Click del Caribe'],
        speechStyle: 'Mezcla de español cortés con inglés ocasional.',
        postMeetingBehavior: 'Te recomienda con Camila en el hotel y comparte buenas reseñas de la isla.'
      },
      resources: { funds: 25, items: ['agua'], contacts: ['Camila, hotel'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Confirmar la ruta despejada hasta la entrada del Hotel Sol Dorado y volver con Mike (o llevarle agua fría si está deshidratado).',
        clues: [
          { id: 'hotel_sol_dorado', label: 'Verificar acceso al Hotel Sol Dorado', x: 56, z: -90 }
        ]
      },
      narrative: {
        rumor: 'Cerca de Costa Dorada anda un visitante extranjero mirando un mapa viejo sin señal en el teléfono.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un turista con cámara colgada gira un mapa de papel buscando señales de calle.',
        presentation: '«Excuse me, amigo... soy Mike. Me quedé sin señal y no encuentro la entrada del Hotel Sol Dorado.»',
        trigger: 'Tiene calor y no quiere meterse por una calle equivocada; te pide verificar el acceso al hotel o conseguirle agua fría.',
        investigateText: 'Al mirar su reserva en pantalla confirmas que sí tiene habitación en Hotel Sol Dorado y solo está a unas cuadras.',
        negotiateText: 'Te ofrece $18 de su presupuesto de viaje por orientarlo bien y evitar que lo engañen.',
        partialText: 'Le señalas la dirección general hacia el norte de Costa Dorada sin acompañarlo.',
        rejectText: '«No problem, amigo. Preguntaré en la próxima esquina.»',
        postponeText: '«Me quedaré en esta sombra un rato si vuelves.»',
        abandonText: '«Esperé un rato pero tuve que caminar solo.»',
        outcomes: {
          exito: 'Lo guiaste con precisión al Hotel Sol Dorado. Mike te agradece con $18 de su presupuesto y te recomienda con Camila.',
          parcial: 'Le diste una orientación básica; te agradece con cortesía.',
          fallo: 'Un buscón lo desvió y terminó pagando de más.'
        },
        reencounterHook: 'Si lo ayudaste, al verlo en la playa te saluda como amigo y te cuenta qué fotografió.'
      },
      rewards: {
        moneyMax: 18, rep: { g: 3, m: 3 }, trustDelta: 16,
        contactUnlock: 'Camila, hotel'
      },
      systemsUsed: ['B', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'gato_loco_lady', name: 'Doña Michi', realName: 'Marisol "Doña Michi" Ureña', nickname: 'Doña Michi',
      category: 'recado', dist: 'barrio', x: -30, z: 8, color: '#fb923c',
      placeLabel: 'Borde del Parque Comunitario Barrio Sur',
      appearance: {
        hours: [8, 19], weather: 'no_storm', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Alimenta a los gatos callejeros del Parque Comunitario de Barrio Sur.'
      },
      identity: {
        personality: 'Tierna, protectora con los animales, firme con quien los maltrata.',
        history: 'Costurera retirada que empezó a cuidar una gata herida y terminó manteniendo un pequeño refugio callejero.',
        occupation: 'Rescatista vecinal de gatos',
        motivation: 'Asegurarse de que ningún gato del parque pase hambre ni se pierda en la avenida.',
        problemOrDesire: 'Uno de sus gatos rescatados («Tigre») se asustó con un motor y se escondió cerca de la cancha; necesita encontrarlo y darle comida.',
        weaknesses: 'Gasta casi toda su pensión en croquetas y a veces se queda corta.',
        routine: 'Recorre el parque de Barrio Sur en la mañana y al caer la tarde.',
        relationships: ['Vecina Carmen', 'Doña Rosa'],
        speechStyle: 'Cariñosa, habla de sus gatos como si fueran sobrinos.',
        postMeetingBehavior: 'Te regala consejos de cuidado animal y mejora tu vínculo con animales en ANIMALIA.'
      },
      resources: { funds: 12, items: ['golosina_mascota'], services: ['cuidado_felino'] },
      objective: {
        type: 'animal_search',
        summary: 'Encontrar al gato real «Tigre» (en ANIMALIA) escondido cerca de la Cancha de Barrio Sur, acariciarlo o alimentarlo y avisar a Doña Michi.',
        animalSpec: { species: 'gato', name: 'Tigre', color: '#f97316', x: -24, z: -18, district: 'barrio' }
      },
      narrative: {
        rumor: 'Cerca del parque de Barrio Sur, Doña Marisol está buscando a uno de sus gatos que se asustó con el ruido de una moto.',
        discoverySources: ['exploracion', 'rumor', 'conversacion'],
        appearanceText: 'Una mujer con una bolsita de croquetas llama suavemente «¡Tigre, ven mi niño!» junto al parque.',
        presentation: '«¡Ay, qué bueno ver una cara amable! Soy Marisol, todos me dicen Doña Michi. Se me asustó Tigre y salió corriendo.»',
        trigger: 'Tigre existe de verdad en el vecindario (sistema ANIMALIA). Si lo encuentras, lo calmas y vuelves a avisarle, le quitas un peso enorme.',
        investigateText: 'Al mirar hacia la cancha ves huellas pequeñas junto a la pared: el gato está asustado pero no herido.',
        negotiateText: 'Te explica que no tiene mucho efectivo ($10), pero te entrega galletas para mascota y su agradecimiento eterno.',
        partialText: 'Puedes donarle comida_mascota si llevas en la mochila.',
        rejectText: '«No te preocupes, ya saldrá cuando baje la bulla.»',
        postponeText: '«Si ves un gato naranja por la cancha, acércatele despacio y ven a decirme.»',
        abandonText: '«Pensé que me ibas a ayudar a buscar a Tigre...»',
        outcomes: {
          exito: 'Encontraste y calmaste a Tigre en ANIMALIA. Doña Michi te entrega $10 de su ahorro y premios para mascotas.',
          parcial: 'Aportaste comida para sus callejeros; Doña Michi te lo agradece muchísimo.',
          fallo: 'Tigre pasó la noche escondido; Doña Michi queda preocupada.'
        },
        reencounterHook: 'Si ayudaste con Tigre, los animales de Barrio Sur te reciben mejor y Doña Michi te saluda con alegría.'
      },
      rewards: {
        moneyMax: 10, items: ['golosina_mascota'], rep: { g: 4 }, trustDelta: 20
      },
      systemsUsed: ['ANIMALIA', 'ITEMS', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'paseador_chivos', name: 'El Pastor Urbano', realName: 'Silvio "El Pastor" Batista', nickname: 'El Pastor Urbano',
      category: 'recado', dist: 'lomas_oeste', x: -62, z: -16, color: '#84cc16',
      placeLabel: 'Ladera verde de Lomas del Oeste',
      appearance: {
        hours: [7, 16], weather: 'no_storm', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Saca a pastar animales en los solares verdes de Lomas del Oeste evitando la carretera.'
      },
      identity: {
        personality: 'Tranquilo, humor seco, conoce cada solar baldío del oeste.',
        history: 'Conservó la costumbre rural de su familia cuando la ciudad creció alrededor de Lomas del Oeste.',
        occupation: 'Cuidador de solar y pequeño ganadero',
        motivation: 'Evitar que los inspectores lo multen si sus animales cruzan hacia la avenida.',
        problemOrDesire: 'Se le separó un perrito pastor que cuida el rebaño y necesita ubicarlo en el solar oeste antes de que baje a la pista.',
        weaknesses: 'Le cuesta adaptarse a las ordenanzas urbanas nuevas.',
        routine: 'Está en Lomas del Oeste desde las 7:00 hasta las 16:00.',
        relationships: ['Compai Espuela', 'El Aguacatero'],
        speechStyle: 'Pausado, irónico sobre la vida de ciudad.',
        postMeetingBehavior: 'Te comparte atajos entre Lomas y Valle Verde.'
      },
      resources: { funds: 12, items: ['agua'], services: [] },
      objective: {
        type: 'animal_search',
        summary: 'Encontrar y calmar al perro pastor «Canelo» (en ANIMALIA) en Lomas del Oeste y regresar con Silvio.',
        animalSpec: { species: 'perro', name: 'Canelo', color: '#a16207', x: -74, z: -4, district: 'lomas_oeste' }
      },
      narrative: {
        rumor: 'Por Lomas del Oeste dicen que a Silvio se le perdió el perro que mantiene ordenados a sus chivos.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre con vara de madera vigila la ladera mirando hacia las calles del oeste.',
        presentation: '«¡Dime to! Soy Silvio. Mis animales son más educados que medio barrio, pero Canelo salió detrás de un gato.»',
        trigger: 'Sin Canelo no puede mover el lote de regreso al corral sin que se le crucen a la calle.',
        investigateText: 'Confirmas que los chivos están inquietos mirando hacia el oeste; encontrar a Canelo resuelve el problema real.',
        negotiateText: 'Te ofrece $12 de su venta de leche o víveres frescos si le traes a Canelo.',
        partialText: 'Puedes quedarte un minuto vigilando el borde de la calle mientras él silba.',
        rejectText: '«Está bien, hermano, ya Canelo sabe volver cuando le da hambre.»',
        postponeText: '«Si bajas por Lomas antes de las cuatro, échale un ojo.»',
        abandonText: '«Me dejaste con el rebaño alborotado.»',
        outcomes: {
          exito: 'Encontraste a Canelo y lo devolviste al cuidado de Silvio. Te paga $12 y te enseña pasos cortos del oeste.',
          parcial: 'Ayudaste a mantener la calma en la acera; Silvio te agradece.',
          fallo: 'Tuvo que encerrar los animales tarde y recibió una advertencia.'
        },
        reencounterHook: 'Te saluda desde la ladera y Canelo mueve la cola al verte.'
      },
      rewards: {
        moneyMax: 12, items: ['agua'], rep: { g: 3 }, trustDelta: 16
      },
      systemsUsed: ['ANIMALIA', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'fotografo_turistas', name: 'Click del Caribe', realName: 'Lázaro "Click" Medrano', nickname: 'Click del Caribe',
      category: 'recado', dist: 'bahia_norte', x: 48, z: -132, color: '#0284c7',
      placeLabel: 'Mirador fotográfico de Bahía Esmeralda',
      appearance: {
        hours: [8, 18], weather: 'clear', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Aprovecha la luz despejada de Bahía Esmeralda para fotografiar postales turísticas.'
      },
      identity: {
        personality: 'Creativo, detallista, obsesionado con la buena luz.',
        history: 'Fotógrafo independiente que vende álbumes digitales y postales a hoteles del norte.',
        occupation: 'Fotógrafo editorial y turístico',
        motivation: 'Entregar una serie de fotos auténticas de la isla, no solo hoteles vacíos.',
        problemOrDesire: 'Necesita que alguien revise dos encuadres reales en Bahía Norte y Costa Dorada (o pose con buena presentación/higiene).',
        weaknesses: 'Se frustra rápido cuando se nubla o llueve.',
        routine: 'Trabaja en Bahía Norte de 8:00 a 18:00 en días despejados.',
        relationships: ['Mike el Perdido', 'Brocha Caribeña', 'Camila, hotel'],
        speechStyle: 'Habla de luz, encuadres y ángulos naturales.',
        postMeetingBehavior: 'Te saluda como colaborador y sube tu imagen pública si trabajaste bien con él.'
      },
      resources: { funds: 18, items: [], contacts: ['Camila, hotel'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'photo_session',
        summary: 'Comprobar que tienes buena presentación (higiene >= 55) y visitar el punto de encuadre en Bahía Esmeralda para la sesión.',
        minHygiene: 55,
        spot: { label: 'Borde panorámico de Bahía Esmeralda', x: 64, z: -148 }
      },
      narrative: {
        rumor: 'Un fotógrafo en Bahía Esmeralda está pagando a locales bien presentados por ayudarle con una serie de postales.',
        discoverySources: ['exploracion', 'rumor', 'noticias'],
        appearanceText: 'Un fotógrafo con trípode ligero mide la luz del mar en Bahía Esmeralda.',
        presentation: '«¡Perfecto! Soy Lázaro. Estoy armando una serie real sobre la gente de Isla Cero para el folleto del norte.»',
        trigger: 'Necesita una toma real en el borde panorámico con buena higiene/presencia; no paga por una foto descuidada.',
        investigateText: 'Te muestra las pruebas en su cámara: trabajo serio para hoteles locales, pago real de $14 de su presupuesto.',
        negotiateText: 'Si tienes alta reputación en el barrio o comercio, acepta pagar $16 por los derechos.',
        partialText: 'Puedes ayudarle a cargar el trípode un minuto aunque no poses.',
        rejectText: '«Tranquilo, buscaré otra luz más tarde.»',
        postponeText: '«Si te aseas y vuelves con sol, hacemos la toma.»',
        abandonText: '«Perdimos la mejor luz del día esperando.»',
        outcomes: {
          exito: 'La toma en Bahía Esmeralda salió nítida. Lázaro te paga $14 de su presupuesto y mejora tu imagen pública.',
          parcial: 'Le echaste una mano con el equipo; te da las gracias y te recuerda.',
          fallo: 'La toma no sirvió por mala presentación o falta de tiempo.'
        },
        reencounterHook: 'Te enseña la postal impresa cuando vuelves a cruzarlo en el norte.'
      },
      rewards: {
        moneyMax: 16, rep: { m: 3, g: 2 }, trustDelta: 15
      },
      systemsUsed: ['S.y', 'pl', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    // =========================================================================
    // 5. OPORTUNIDADES COMERCIALES (6)
    // =========================================================================
    char({
      id: 'coleccionista_botellas', name: 'Tío Botella', realName: 'Ramón "Tío Botella" Cabrera', nickname: 'Tío Botella',
      category: 'oportunidad_comercial', dist: 'puerto', x: 52, z: 14, color: '#16a34a',
      placeLabel: 'Acopio de reciclaje cerca del Puerto',
      appearance: {
        hours: [7, 19], weather: 'any', baseProbability: 0.88, cooldownDays: 1,
        reasonToBeThere: 'Compra vidrio reciclable y botellas vacías de Gobernador y Grabul para llevarlas al centro de acopio.'
      },
      identity: {
        personality: 'Práctico, ecologista a su manera, buen negociante.',
        history: 'Empezó recogiendo botellas tras fiestas del malecón y hoy sostiene un pequeño centro de reciclaje.',
        occupation: 'Comprador de vidrio y reciclaje',
        motivation: 'Limpiar las calles de vidrio roto y ganar margen honesto en el acopio.',
        problemOrDesire: 'Necesita al menos 3 botellas vacías recogidas de la calle (sistema real de botellas de Isla Cero) para completar su caja.',
        weaknesses: 'Nunca paga por adelantado y revisa cada botella.',
        routine: 'Está junto al acceso del Puerto de 7:00 a 19:00.',
        relationships: ['El Tigre del Especial', 'Don Colmadón'],
        speechStyle: 'Directo, práctico, habla de precios por unidad.',
        postMeetingBehavior: 'Siempre compra botellas reales que hayas recogido en la calle (sin explotación).'
      },
      resources: { funds: 60, items: [], services: ['compra_botellas'] },
      objective: {
        type: 'collection_task',
        collectionKind: 'bottles',
        summary: 'Recoger al menos 3 botellas vacías reales tiradas por los coros/calles de Isla Cero y entregárselas a Tío Botella.',
        requiredCount: 3,
        unitPrice: 4
      },
      narrative: {
        rumor: 'En el Puerto hay un reciclador que paga mejor que nadie por botellas vacías de Gobernador y Grabul.',
        discoverySources: ['exploracion', 'rumor', 'recomendacion'],
        appearanceText: 'Un hombre ordena cajas plásticas llenas de botellas verdes y ámbar junto a una carretilla.',
        presentation: '«¡Coñaso, no pises ese vidrio! Soy Ramón, Tío Botella. Si recoges botellas tiradas en la calle, yo te las compro a $4 cada una.»',
        trigger: 'Tiene un lote casi listo y necesita 3 botellas vacías reales recogidas del suelo para cerrar su entrega.',
        investigateText: 'Sus cajas y balanza son reales: paga de su caja de acopio únicamente por botellas efectivamente recolectadas.',
        negotiateText: 'Si traes 5 o más botellas de una vez, sube el pago a $5 por botella (tope de caja diario).',
        partialText: 'Puedes venderle incluso 1 o 2 botellas si ya las recogiste.',
        rejectText: '«Cuando limpies la esquina de los coros, ya sabes dónde estoy.»',
        postponeText: '«Aquí compro todos los días hasta las siete.»',
        abandonText: '«Bueno, las botellas en la calle no se van solas.»',
        outcomes: {
          exito: 'Entregaste el lote de botellas reales; recibes pago proporcional desde su fondo y limpiaste la isla.',
          parcial: 'Vendiste unas pocas botellas; queda relación comercial activa.',
          fallo: 'No lograste juntar botellas antes del cierre.'
        },
        reencounterHook: 'Funciona como comprador recurrente legítimo cada vez que recoges botellas reales en la calle.'
      },
      rewards: {
        moneyMax: 25, rep: { g: 3, m: 2 }, trustDelta: 14,
        service: 'acopio_vidrio'
      },
      systemsUsed: ['DOMINICAN_LIFE', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'cazador_ofertas', name: 'El Tigre del Especial', realName: 'Orlando "El Especial" Núñez', nickname: 'El Tigre del Especial',
      category: 'oportunidad_comercial', dist: 'centro_norte', x: 14, z: -148, color: '#eab308',
      placeLabel: 'Zona de almacenes de Parque Logístico Norte',
      appearance: {
        hours: [9, 18], weather: 'any', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Compara listas de precios mayoristas en Parque Logístico Norte buscando márgenes legales.'
      },
      identity: {
        personality: 'Astuto, calculador, siempre lleva libreta de precios.',
        history: 'Ex encargado de compras de un supermercado que ahora intermedia lotes pequeños entre distritos.',
        occupation: 'Corredor de ofertas y precios',
        motivation: 'Hacer arbitraje comercial inteligente sin depender del Consorcio.',
        problemOrDesire: 'Busca café artesanal (cafe_grano) o artesanía (artesania) para cerrar una reventa en el norte.',
        weaknesses: 'A veces regatea hasta el último peso.',
        routine: 'Recorre Parque Logístico Norte en horario laboral.',
        relationships: ['Tío Botella', 'El Gato, empeñero'],
        speechStyle: 'Habla en porcentajes, márgenes y oportunidades.',
        postMeetingBehavior: 'Te pasa datos reales de dónde comprar más barato y revender mejor.'
      },
      resources: { funds: 45, items: [], services: ['dato_precios'] },
      objective: {
        type: 'item_delivery',
        summary: 'Conseguir y entregar 1 unidad de Café artesanal (cafe_grano) o Artesanía caribeña (artesania) a Orlando en Parque Logístico Norte.',
        requiredItemsAny: ['cafe_grano', 'artesania'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En Parque Logístico Norte hay un comprador buscando lotes de café artesanal y artesanía a buen precio.',
        discoverySources: ['rumor', 'cerotel', 'exploracion'],
        appearanceText: 'Un hombre con carpeta y calculadora compara boletas frente a los almacenes del norte.',
        presentation: '«¡Klk! Soy Orlando. Si sabes mover mercancía legal entre distritos, aquí hay margen limpio.»',
        trigger: 'Tiene un comprador esperando hoy mismo por café artesanal o artesanía y paga por encima del costo base si se lo traes.',
        investigateText: 'Al revisar su boleta ves que paga $34 reales por café artesanal o $28 por artesanía, todo legal.',
        negotiateText: 'Con buena reputación comercial (m >= 10) te suma $4 extra al margen.',
        partialText: 'Puedes intercambiar información de precios de Barrio Sur por un consejo comercial.',
        rejectText: '«El tren del margen pasa una sola vez, socio.»',
        postponeText: '«Si consigues el lote antes de las seis, pasa por aquí.»',
        abandonText: '«Tuve que cancelar al comprador por esperar tu mercancía.»',
        outcomes: {
          exito: 'Entregaste mercancía legal real y cobraste ganancia justa desde el capital de Orlando.',
          parcial: 'Intercambiaron datos de precios útiles para tu economía.',
          fallo: 'Se perdió la ventana de venta del día.'
        },
        reencounterHook: 'Te avisa cuando aparecen nuevos márgenes entre distritos.'
      },
      rewards: {
        moneyMax: 38, rep: { m: 5 }, trustDelta: 15,
        info: 'Dato comercial: café artesanal y artesanía rinden mejor en Distrito Central y Costa Dorada.'
      },
      systemsUsed: ['ITEMS', 'S.m', 'BIZ_ECO', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_pilas', name: 'Don Inversor', realName: 'Gregorio "Don Inversor" Paredes', nickname: 'Don Inversor',
      category: 'oportunidad_comercial', dist: 'lomas_oeste', x: -86, z: 12, color: '#0284c7',
      placeLabel: 'Esquina técnica de Lomas del Oeste',
      appearance: {
        hours: [10, 21], weather: 'any', baseProbability: 0.8, cooldownDays: 2,
        recentEvents: { anyOf: ['apagon', 'alza', 'blackout', 'tormenta'] },
        reasonToBeThere: 'Ofrece pilas, linternas y consejos de respaldo eléctrico cuando fallan los sectores.'
      },
      identity: {
        personality: 'Ingenioso, práctico, obsesionado con la independencia energética.',
        history: 'Electricista retirado que arma bancos de baterías recicladas para casas humildes en Lomas del Oeste.',
        occupation: 'Técnico de respaldo eléctrico y vendedor de insumos',
        motivation: 'Que las familias no pierdan su comida ni queden a oscuras en los apagones.',
        problemOrDesire: 'Vende pilas/cinta aislante a buen precio y busca cinta aislante o pilas cuando escasean para ayudar a un vecino.',
        weaknesses: 'A veces vende componentes de segunda mano sin garantía larga.',
        routine: 'Aparece en Lomas del Oeste especialmente cuando hay apagones o tormentas.',
        relationships: ['Chispazo', 'El Técnico Fugitivo'],
        speechStyle: 'Habla de amperios, voltios y ahorro doméstico.',
        postMeetingBehavior: 'Te da consejos de ahorro para tu inversor doméstico y descuentos en insumos eléctricos.'
      },
      resources: { funds: 30, items: ['pilas', 'cinta_aislante', 'linterna'], services: ['asesoria_inversor'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Comprar insumos eléctricos reales (pilas $6, cinta aislante $10) o ayudarle a revisar el estado eléctrico de Lomas del Oeste.',
        stock: [
          { itemId: 'pilas', price: 6 },
          { itemId: 'cinta_aislante', price: 10 },
          { itemId: 'linterna', price: 18 }
        ],
        storyTrigger: 'blackout_or_second_visit'
      },
      narrative: {
        rumor: 'Cuando se va la luz en el oeste, todo el mundo busca a Gregorio por pilas y arreglos de inversor.',
        discoverySources: ['evento_observado', 'rumor', 'exploracion'],
        appearanceText: 'Un técnico con caja de herramientas portátil prueba baterías con un voltímetro en la acera.',
        presentation: '«¡Ya se fue la maldita luz otra vez! Soy Gregorio, aquí me dicen Don Inversor. Si necesitas pilas o cinta, tengo a precio justo.»',
        trigger: 'Opera como vendedor real de insumos eléctricos, y si conversas durante un apagón te comparte cómo optimizar el inversor de tu casa.',
        investigateText: 'Al probar una de sus pilas con el medidor confirmas que tienen carga nueva y precio por debajo del comercio central.',
        negotiateText: 'Si ya lo conoces o tienes buena reputación vecinal, te rebaja $2 en insumos.',
        partialText: 'Puedes solo pedirle consejo energético sin comprar nada.',
        rejectText: '«Ojalá no te coja el próximo apagón sin linterna.»',
        postponeText: '«Cuando haga falta luz, ya sabes en qué esquina del oeste estoy.»',
        abandonText: '«Tranquilo, sigue tu camino.»',
        outcomes: {
          exito: 'Adquiriste insumos reales o aprendiste a optimizar tu respaldo doméstico.',
          parcial: 'Te llevaste información útil sobre consumo de inversor.',
          fallo: 'No había efectivo suficiente para los insumos.'
        },
        reencounterHook: 'En apagones futuros te guarda existencias con descuento.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2, m: 2 }, trustDelta: 14,
        info: 'Consejo técnico: mejorar tu inversor residencial multiplica las horas de respaldo durante apagones.',
        discount: '15% en insumos eléctricos con Gregorio'
      },
      systemsUsed: ['ITEMS', 'S.util', 'INFRA', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_sombrillas', name: 'Don Paraguas', realName: 'Anselmo "Don Paraguas" Vargas', nickname: 'Don Paraguas',
      category: 'oportunidad_comercial', dist: 'centro_norte', x: -10, z: -162, color: '#0ea5e9',
      placeLabel: 'Parada peatonal de Parque Logístico Norte',
      appearance: {
        hours: [8, 20], weather: 'rain', baseProbability: 0.92, cooldownDays: 1,
        recentEvents: { anyOf: ['tormenta'] },
        reasonToBeThere: 'Solo despliega su mercancía de paraguas cuando llueve o se anuncia tormenta tropical.'
      },
      identity: {
        personality: 'Oportunista honesto, simpático, excelente leyendo el cielo.',
        history: 'Aprendió meteorología práctica en el campo y ahora vive de anticipar aguaceros en zonas de alto tránsito.',
        occupation: 'Vendedor estacional de paraguas',
        motivation: 'Aprovechar cada aguacero para pagar la renta sin endeudarse.',
        problemOrDesire: 'Vende paraguas reales (paraguas) durante la lluvia y comparte alertas reales de clima.',
        weaknesses: 'En semanas secas pasa apuros económicos.',
        routine: 'Solo aparece cuando llueve o hay tormenta en Isla Cero.',
        relationships: ['El Aguacatero', 'Don Inversor'],
        speechStyle: 'Alegre bajo la lluvia, habla de nubes y viento.',
        postMeetingBehavior: 'Si le compras o le ayudas en tormenta, te avisa de futuras lluvias y te hace descuento.'
      },
      resources: { funds: 20, items: ['paraguas'], services: ['pronostico_lluvia'], discountPct: 20 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Comprar un paraguas real ($14, más barato que tienda) o ayudarle a resguardar su mercancía del viento.',
        stock: [{ itemId: 'paraguas', price: 14 }],
        storyTrigger: 'rain'
      },
      narrative: {
        rumor: 'Cuando caen aguaceros en el norte, Anselmo aparece de inmediato vendiendo paraguas más baratos que en tienda.',
        discoverySources: ['evento_observado', 'exploracion', 'rumor'],
        appearanceText: 'Un vendedor con impermeable amarillo sostiene varios paraguas abiertos bajo la lluvia.',
        presentation: '«¡Cuando cae el aguacero todo el mundo se acuerda de mí! Soy Anselmo. Paraguas plegable real a $14 antes de que cojas gripe.»',
        trigger: 'Vende paraguas reales funcionales en 3D que evitan fiebre y desgaste; si ya tienes uno, puedes ayudarle a sujetar la lona.',
        investigateText: 'Las varillas son de aluminio firme y el precio ($14) es genuinamente menor al de tienda ($18).',
        negotiateText: 'Si tienes poca plata y está lloviendo duro, te lo deja en $12.',
        partialText: 'Le ayudas a asegurar su caja contra el viento (+reputación y agradecimiento).',
        rejectText: '«¡Corre entonces antes de que te mojes completo!»',
        postponeText: '«Mientras siga lloviendo no me muevo de aquí.»',
        abandonText: '«Cuídate de la gripe con este aguacero.»',
        outcomes: {
          exito: 'Conseguiste un paraguas real a buen precio o lo ayudaste a proteger su puesto en la tormenta.',
          parcial: 'Intercambiaron consejos de clima y refugio.',
          fallo: 'Te mojaste sin paraguas.'
        },
        reencounterHook: 'Te reconoce en futuras lluvias y te saluda con descuento.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2, m: 2 }, trustDelta: 14,
        info: 'Dato médico: caminar bajo lluvia sin paraguas aumenta riesgo de gripe y baja energía.'
      },
      systemsUsed: ['ITEMS', 'RAIN', 'S.medical', 'NPC_MIND']
    }),

    char({
      id: 'vendedora_flores', name: 'Rosa Cayena', realName: 'Claribel "Rosa Cayena" Mota', nickname: 'Rosa Cayena',
      category: 'oportunidad_comercial', dist: 'ciudad', x: -18, z: -72, color: '#f43f5e',
      placeLabel: 'Esquina del Parque Cívico (Distrito Central)',
      appearance: {
        hours: [8, 18], weather: 'no_storm', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Vende ramos frescos traídos cada mañana desde Valle Verde en el borde del Parque Cívico.'
      },
      identity: {
        personality: 'Amable, detallista, orgullosa del cultivo de su familia.',
        history: 'Trae cayenas y flores tropicales desde el vivero familiar en Valle Verde hasta el Distrito Central.',
        occupation: 'Florista independiente',
        motivation: 'Mantener el negocio familiar vivo frente a los altos costos de transporte.',
        problemOrDesire: 'Necesita llevar un encargo floral urgente a Camila en el Hotel Sol Dorado o vender sus últimos ramos antes del calor.',
        weaknesses: 'Si hace demasiado calor pierde la mitad del lote.',
        routine: 'Está junto al Parque Cívico de 8:00 a 18:00.',
        relationships: ['Camila, hotel', 'El Aguacatero'],
        speechStyle: 'Dulce, respetuosa, buena conversadora.',
        postMeetingBehavior: 'Te ofrece descuentos en detalles sociales y habla bien de ti con Camila.'
      },
      resources: { funds: 16, items: ['artesania'], contacts: ['Camila, hotel'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevar el arreglo artesanal de Claribel desde Parque Cívico hasta la entrada del Hotel Sol Dorado en Costa Dorada.',
        providedItem: 'artesania',
        requiredItem: 'artesania',
        deliveryPoint: { label: 'Entrada Hotel Sol Dorado', x: 56, z: -90 }
      },
      narrative: {
        rumor: 'Claribel, la florista del Parque Cívico, suele buscar mensajeros de confianza para entregas al Hotel Sol Dorado.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Una joven rocía con agua fresca cubetas de flores rojas y amarillas en la acera.',
        presentation: '«¡Buenos días! Soy Claribel. Traigo estas flores desde Valle Verde todas las mañanas.»',
        trigger: 'Tiene un arreglo listo para el Hotel Sol Dorado, pero si cierra el puesto pierde la venta del mediodía.',
        investigateText: 'Al ver la orden confirmas el nombre de Camila del Hotel Sol Dorado y el pago acordado de $15 por entrega.',
        negotiateText: 'Te ofrece $15 de la factura del hotel y mejorar tu reputación con Camila.',
        partialText: 'Puedes comprarle un detalle ($6) para subir tu ánimo social sin hacer la entrega.',
        rejectText: '«No te preocupes, veré si mi primo puede venir más tarde.»',
        postponeText: '«El hotel lo necesita antes de las seis, por si vuelves.»',
        abandonText: '«Se marchitó el pedido y quedé mal con el hotel...»',
        outcomes: {
          exito: 'Entregaste el arreglo a tiempo en Costa Dorada. Claribel te paga $15 y Camila mejora su opinión de ti.',
          parcial: 'Apoyaste su puesto comprando un detalle; te lo agradece.',
          fallo: 'El encargo no llegó y Claribel perdió la venta del día.'
        },
        reencounterHook: 'Recuerda tu puntualidad y te ofrece nuevos encargos comerciales legítimos.'
      },
      rewards: {
        moneyMax: 15, rep: { m: 4, g: 2 }, trustDelta: 18,
        contactUnlock: 'Camila, hotel'
      },
      systemsUsed: ['ITEMS', 'B', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'mecanico_volador', name: 'Ingeñero Tuerca', realName: 'Esteban "Tuerca" Peralta', nickname: 'Ingeñero Tuerca',
      category: 'oportunidad_comercial', dist: 'puerto', x: 64, z: -12, color: '#ea580c',
      placeLabel: 'Callejón de talleres de Zona Industrial',
      appearance: {
        hours: [9, 19], weather: 'any', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Recicla bobinas de emisores de levitación en la Zona Industrial buscando piezas compatibles.'
      },
      identity: {
        personality: 'Inventivo, excéntrico solo en sus prototipos, técnicamente brillante.',
        history: 'Ex técnico de mantenimiento de vehículos hover que experimenta con reparaciones económicas de emisores.',
        occupation: 'Técnico de emisores de levitación',
        motivation: 'Crear calibradores baratos para que los choferes humildes no paguen precios abusivos.',
        problemOrDesire: 'Necesita 1 unidad de chatarra o cinta aislante para terminar un kit de calibración de emisores (parche) real.',
        weaknesses: 'Sus prototipos a veces echan chispas antes de quedar estables.',
        routine: 'Trabaja en Zona Industrial de 9:00 a 19:00.',
        relationships: ['Chino, mecánico', 'Chispazo'],
        speechStyle: 'Entusiasta, mezcla jerga dominicana con física de levitación.',
        postMeetingBehavior: 'Te calibra emisores más barato o te entrega un kit de calibración si le traes piezas.'
      },
      resources: { funds: 12, items: ['parche'], services: ['calibracion_hover'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle cinta aislante (cinta_aislante) o cable/chatarra a Esteban para que arme un Kit de calibración de emisores (parche).',
        requiredItemsAny: ['cinta_aislante', 'chatarra', 'cable_cobre'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En los talleres del Puerto hablan de un técnico que fabrica calibradores de levitación con piezas recicladas.',
        discoverySources: ['exploracion', 'rumor', 'recomendacion'],
        appearanceText: 'Un técnico con gafas de soldar ajusta un pequeño emisor zumbante sobre una mesa metálica.',
        presentation: '«¡Coñaso, cuidado con el campo magnético! Soy Esteban. Estoy calibrando un emisor económico con bobinas recicladas.»',
        trigger: 'Le falta cinta aislante o chatarra metálica para cerrar la carcasa; si se la traes, te entrega el primer kit funcional.',
        investigateText: 'Ves que no es humo: el emisor levita una tuerca de hierro de forma estable.',
        negotiateText: 'Si tienes vehículo propio, además del kit te revisa los emisores directamente.',
        partialText: 'Puedes solo observar y aprender un truco técnico de mantenimiento.',
        rejectText: '«Está bien, cuando se te desgasten los emisores te acordarás de mí.»',
        postponeText: '«Aquí estoy en el taller del puerto casi todo el día.»',
        abandonText: '«Me quedé con la bobina abierta esperando las piezas.»',
        outcomes: {
          exito: 'Armó el kit con tus piezas y te entrega un Kit de calibración de emisores (parche) real para tu mochila.',
          parcial: 'Te llevaste un consejo técnico útil sobre desgaste de levitación.',
          fallo: 'El prototipo hizo corto sin las piezas adecuadas.'
        },
        reencounterHook: 'Si le ayudaste, te saluda como socio técnico y te orienta con mejoras hover.'
      },
      rewards: {
        moneyMax: 0, items: ['parche'], rep: { m: 3, g: 2 }, trustDelta: 18,
        service: 'calibracion_hover'
      },
      systemsUsed: ['ITEMS', 'S.vs', 'NPC_MIND']
    }),

    // =========================================================================
    // 6. ESTAFAS (5)
    // =========================================================================
    char({
      id: 'cadenas_24k', name: 'El Rey del Oro 24K', realName: 'Kelvin "24K" Soriano', nickname: 'El Rey del Oro 24K',
      category: 'estafa', dist: 'barrio', x: 14, z: 18, color: '#eab308',
      placeLabel: 'Esquina comercial de Barrio Sur',
      appearance: {
        hours: [12, 21], weather: 'no_storm', baseProbability: 0.72, cooldownDays: 3,
        economicState: { minCash: 18 },
        reasonToBeThere: 'Busca compradores con efectivo en mano en las esquinas más transitadas de Barrio Sur.'
      },
      identity: {
        personality: 'Labioso, encantador al principio, evasivo si le haces preguntas técnicas.',
        history: 'Compra bisutería bañada en latón en el puerto y la revende como «oro 24K» a incautos.',
        occupation: 'Vendedor callejero de bisutería fraudulenta',
        motivation: 'Sacar dinero rápido sin trabajar horario fijo.',
        problemOrDesire: 'Quiere venderte una supuesta cadena de oro en $18 (que en realidad vale $2 de latón).',
        weaknesses: 'Si inspeccionas el cierre o tienes imán/multímetro, se delata inmediatamente.',
        routine: 'Cambia de esquina en Barrio Sur entre mediodía y la noche.',
        relationships: ['El Gato, empeñero'],
        speechStyle: 'Meloso, apura la decisión («solo hoy, hermano»).',
        postMeetingBehavior: 'Si lo desenmascaras, baja la cabeza y evita engañarte; si caíste, intenta esquivarte.'
      },
      resources: { funds: 12, items: [], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'scam_inspect',
        summary: 'Inspeccionar la cadena antes de pagar $18 para descubrir si es oro real o latón barato, y decidir cómo responder.',
        scamCost: 18,
        exposeRep: 4
      },
      narrative: {
        rumor: 'El Gato en la Casa de Empeño avisó que alguien anda vendiendo cadenas falsas bañadas en latón por Barrio Sur.',
        discoverySources: ['rumor', 'conversacion', 'exploracion'],
        appearanceText: 'Un vendedor bien vestido abre un paño negro lleno de cadenas brillantes mirando alrededor.',
        presentation: '«¡Dime to, patrón! Cadena de oro 24K fina, liquidación de emergencia, solo $18 hoy mismo.»',
        trigger: 'Te presiona para que pagues sin mirar de cerca. Puedes investigar la pieza, negociar, rechazar o caer en la compra.',
        investigateText: 'Al revisar el broche notas que no tiene sello de quilates y ya se ve color cobrizo bajo el baño: ¡es una estafa clara!',
        negotiateText: 'Si le ofreces $4 sabiendo que es fantasía, se ríe nervioso y admite que es bisutería.',
        partialText: 'Adviertes a un transeúnte cercano sin meterte en pelea.',
        rejectText: '«Tú te lo pierdes, socio... otro se la lleva.»',
        postponeText: '«Si vuelves ahorita ya no va a quedar nada.»',
        abandonText: 'Cierra el paño rápido y se aleja.',
        outcomes: {
          exito: '¡Desenmascaraste la estafa! Ahorraste tus $18, evitaste el engaño y ganaste reputación de calle.',
          parcial: 'Le compraste la cadena a precio real de bisutería ($4) sin dejarte estafar.',
          fallo: 'Pagaste $18 por latón que se mancha al sudar. Pérdida real de dinero.'
        },
        reencounterHook: 'Si lo descubriste, ya no intenta estafarte y hasta te avisa de otros timadores.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4, c: 2 }, trustDelta: -5,
        negativeConsequence: 'Si aceptas sin investigar, pierdes $18 reales en una cadena falsa.'
      },
      systemsUsed: ['S.m', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'estafador_cripto', name: 'CeroCoin Bro', realName: 'Kevin "CeroCoin" Lluberes', nickname: 'CeroCoin Bro',
      category: 'estafa', dist: 'ciudad', x: -6, z: -96, color: '#06b6d4',
      placeLabel: 'Frente a oficinas financieras del Distrito Central',
      appearance: {
        hours: [10, 20], weather: 'no_storm', baseProbability: 0.7, cooldownDays: 3,
        economicState: { minCash: 25 },
        reasonToBeThere: 'Aborda a trabajadores frente a los bancos del Distrito Central prometiendo duplicar dinero en 24 horas.'
      },
      identity: {
        personality: 'Arrogante, verborreico, lleno de palabras en inglés financiero.',
        history: 'Hijo de un ex corredor que montó un esquema piramidal falso llamado «CeroCoin».',
        occupation: 'Promotor de esquema piramidal',
        motivation: 'Captar $25 por víctima para pagar su estilo de vida aparentado.',
        problemOrDesire: 'Intenta convencerte de invertir $25 en una supuesta moneda digital sin respaldo.',
        weaknesses: 'No tiene registro en el Banco de Cero ni contrato verificable.',
        routine: 'Merodea la zona bancaria del Distrito Central de 10:00 a 20:00.',
        relationships: ['Lic. Vargas'],
        speechStyle: 'Anglicismos vacíos («mindset», «cripto-flujo», «duplicamos mañana»).',
        postMeetingBehavior: 'Si lo denuncias o expones, desaparece unos días; si caíste, se hace el loco.'
      },
      resources: { funds: 10, items: [], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'scam_inspect',
        summary: 'Auditar la supuesta inversión CeroCoin (puedes pedir registro bancario o investigar) antes de arriesgar $25.',
        scamCost: 25,
        exposeRep: 5
      },
      narrative: {
        rumor: 'En el Banco de Cero advirtieron sobre un promotor callejero vendiendo una criptomoneda falsa llamada CeroCoin.',
        discoverySources: ['noticias', 'cerotel', 'rumor', 'exploracion'],
        appearanceText: 'Un joven con lentes espejo enseña gráficos verdes en su teléfono frente a las oficinas centrales.',
        presentation: '«¡Bro, mentalidad de tiburón! Mete $25 en CeroCoin ahora y mañana te ríes del Consorcio.»',
        trigger: 'Te exige transferencia o efectivo inmediato sin recibo. Investigar revela la pirámide; aceptar a ciegas te hace perder dinero real.',
        investigateText: 'Al pedirle el código de registro en Banco de Cero ves que su «gráfico» es una imagen fija en la galería de fotos.',
        negotiateText: 'Le exiges contrato firmado ante Lic. Vargas; se pone pálido y se retracta.',
        partialText: 'Le tomas nota del esquema para avisar a otros ciudadanos.',
        rejectText: '«Quédate pobre entonces, bro.»',
        postponeText: '«Esta oportunidad cierra hoy, tú sabrás.»',
        abandonText: 'Guarda el teléfono molesto.',
        outcomes: {
          exito: 'Expusiste el gráfico falso delante de transeúntes. Protegiste tu dinero y subió tu reputación ciudadana.',
          parcial: 'Rechazaste la trampa con calma sin perder un peso.',
          fallo: 'Caíste en CeroCoin y perdiste $25 reales; al día siguiente el enlace ni abre.'
        },
        reencounterHook: 'Si caíste, puedes confrontarlo en un reencuentro para recuperar parte del dinero.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4, m: 3 }, trustDelta: -10,
        negativeConsequence: 'Si inviertes sin verificar, pierdes $25 reales.'
      },
      systemsUsed: ['S.m', 'S.news', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_perfume', name: 'Aroma Pirata', realName: 'Jairo "Aroma" Batista', nickname: 'Aroma Pirata',
      category: 'estafa', dist: 'centro_norte', x: -18, z: -134, color: '#8b5cf6',
      placeLabel: 'Salida comercial de Parque Logístico Norte',
      appearance: {
        hours: [11, 20], weather: 'no_storm', baseProbability: 0.72, cooldownDays: 2,
        reasonToBeThere: 'Ofrece frascos rellenados con alcohol perfumado como si fueran importados de París.'
      },
      identity: {
        personality: 'Simpático, ocurrente, medio pícaro pero no violento.',
        history: 'Mezcla esencias baratas en frascos reciclados y los vende a $9.',
        occupation: 'Vendedor de imitaciones',
        motivation: 'Sacarse el día vendiendo fragancias caseras como lujo.',
        problemOrDesire: 'Quiere venderte un «perfume de París» por $9 que apenas dura diez minutos y puede irritar.',
        weaknesses: 'Admite la verdad si lo enfrentas con humor.',
        routine: 'Está en Parque Logístico Norte de 11:00 a 20:00.',
        relationships: ['Tío Botella'],
        speechStyle: 'Exagerado, usa nombres franceses mal pronunciados.',
        postMeetingBehavior: 'Si lo descubres con buen humor, te vende jabón real a precio honesto.'
      },
      resources: { funds: 9, items: ['jabon'], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'scam_inspect',
        summary: 'Probar y revisar el frasco antes de pagar $9; puedes desenmascarar la imitación o negociar un jabón real.',
        scamCost: 9,
        exposeRep: 2
      },
      narrative: {
        rumor: 'Por Parque Logístico Norte venden «perfumes franceses» que huelen a alcohol con limón a los cinco minutos.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un vendedor agita frascos de vidrio reciclado dentro de un maletín abierto.',
        presentation: '«¡Oye, fragancia original de París recién bajada del contenedor! Solo $9 para ti.»',
        trigger: 'Te rocía un cartón rápido para que no huelas el alcohol puro. Puedes revisar la etiqueta, negociar o comprar.',
        investigateText: 'La etiqueta dice «París» mal escrito y el sello está pegado con cola blanca: es agua con alcohol.',
        negotiateText: 'Al reírte y señalarle la etiqueta, se ríe contigo y te ofrece un jabón de baño real por $4.',
        partialText: 'Le compras el jabón real ($4) en vez del perfume falso.',
        rejectText: '«Bueno, sigue oliendo a brisa del puerto entonces.»',
        postponeText: '«Aquí tengo más frascos por si cambias de opinión.»',
        abandonText: 'Cierra el maletín encogiéndose de hombros.',
        outcomes: {
          exito: 'Detectaste la imitación y conseguiste que admitiera el truco (o compraste jabón real a $4).',
          parcial: 'Evitaste el gasto inútil con buen humor.',
          fallo: 'Pagaste $9 por alcohol diluido que te deja el olor raro.'
        },
        reencounterHook: 'Si lo trataste con humor tras descubrirlo, ya no te intenta colar imitaciones.'
      },
      rewards: {
        moneyMax: 0, items: [], rep: { g: 2 }, trustDelta: 5,
        negativeConsequence: 'Pagar $9 por perfume falso desperdicia dinero sin beneficio duradero.'
      },
      systemsUsed: ['ITEMS', 'S.m', 'S.y', 'NPC_MIND']
    }),

    char({
      id: 'loco_loteria', name: 'Soñador del 47', realName: 'Lino "El 47" Perdomo', nickname: 'Soñador del 47',
      category: 'estafa', dist: 'barrio', x: 14, z: -22, color: '#facc15',
      placeLabel: 'Esquina de bancas en Barrio Sur',
      appearance: {
        hours: [9, 19], weather: 'any', baseProbability: 0.74, cooldownDays: 2,
        reasonToBeThere: 'Ronda las esquinas de Barrio Sur vendiendo «números soñados seguros» a $10.'
      },
      identity: {
        personality: 'Supersticioso, elocuente, vive convencido de sus propios cuentos.',
        history: 'Pegó un premio pequeño hace diez años y desde entonces vive de vender «palés infalibles» a vecinos.',
        occupation: 'Vendedor de números y supersticiones',
        motivation: 'Pagar su comida diaria vendiendo esperanza en papelitos.',
        problemOrDesire: 'Te ofrece un «número seguro» (el 47) por $10 garantizando que sale hoy.',
        weaknesses: 'Nunca juega su propio dinero en los números que vende.',
        routine: 'Está cerca de las esquinas de Barrio Sur de 9:00 a 19:00.',
        relationships: ['El Banquero Ambulante'],
        speechStyle: 'Místico callejero, interpreta sueños con animales.',
        postMeetingBehavior: 'Si lo cuestionas con calma, admite que no tiene certeza alguna.'
      },
      resources: { funds: 10, items: [], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'scam_inspect',
        summary: 'Cuestionar el «número seguro» de $10 antes de soltar tu dinero.',
        scamCost: 10,
        exposeRep: 2
      },
      narrative: {
        rumor: 'En Barrio Sur anda Lino cobrando $10 por números «seguros» que nunca aciertan.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre anota números en papelitos amarillos murmurando sobre sueños de culebras.',
        presentation: '«¡Klk! Soñé con una culebra en un poste: hoy sale el 47 seguro. Dame $10 y te anoto el palé ganador.»',
        trigger: 'Te cobra $10 solo por el dato del número, sin boleto oficial ni garantía real.',
        investigateText: 'Al preguntarle por qué no lo juega él mismo, admite entre risas que «hoy amaneció sin menudo».',
        negotiateText: 'Le invitas a no engañar gente con necesidad; se queda pensativo.',
        partialText: 'Escuchas su historia sin pagarle los $10.',
        rejectText: '«Cuando salga el 47 esta noche te vas a acordar de mí.»',
        postponeText: '«El sorteo es en la noche, todavía tienes chance.»',
        abandonText: 'Dobla su papelito y busca a otro curioso.',
        outcomes: {
          exito: 'Evitaste caer en la venta de números falsos y mantuviste tu bolsillo intacto.',
          parcial: 'Le escuchaste el cuento sin perder dinero.',
          fallo: 'Soltaste $10 por un papelito sin valor real.'
        },
        reencounterHook: 'Al día siguiente, el 47 nunca salió y te pone una excusa nueva.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 0,
        negativeConsequence: 'Pagar $10 resulta en pérdida real de dinero.'
      },
      systemsUsed: ['S.m', 'NPC_MIND']
    }),

    char({
      id: 'corredor_apuestas', name: 'El Banquero Ambulante', realName: 'Moisés "Moneda" Tapia', nickname: 'El Banquero Ambulante',
      category: 'estafa', dist: 'puerto', x: 46, z: -6, color: '#059669',
      placeLabel: 'Esquina de estibadores del Puerto',
      appearance: {
        hours: [13, 22], weather: 'no_storm', baseProbability: 0.72, cooldownDays: 2,
        economicState: { minCash: 20 },
        reasonToBeThere: 'Monta apuestas rápidas de moneda en los descansos del puerto usando una moneda trucada.'
      },
      identity: {
        personality: 'Frío, rápido de manos, siempre sonríe cuando gana.',
        history: 'Tahúr de muelle que usa una moneda con peso desequilibrado para inclinar las probabilidades.',
        occupation: 'Corredor de apuestas clandestinas',
        motivation: 'Sacarle parte del jornal a trabajadores distraídos.',
        problemOrDesire: 'Propone cara o cruz por $20, pero su moneda está cargada a su favor.',
        weaknesses: 'Si pides examinar la moneda antes de tirar, queda descubierto.',
        routine: 'Aparece en Zona Industrial en las tardes y noches.',
        relationships: ['Soñador del 47', 'El Gato, empeñero'],
        speechStyle: 'Suave, retador, apura la apuesta.',
        postMeetingBehavior: 'Si descubres su moneda trucada, te respeta y acepta jugar limpio solo una vez o se retira.'
      },
      resources: { funds: 20, items: [], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'scam_inspect',
        summary: 'Revisar la moneda antes de apostar $20; si la inspeccionas descubres el truco y evitas el robo.',
        scamCost: 20,
        exposeRep: 4
      },
      narrative: {
        rumor: 'Varios estibadores perdieron el jornal con un corredor de apuestas del puerto que nunca falla cara o cruz.',
        discoverySources: ['rumor', 'conversacion', 'exploracion'],
        appearanceText: 'Un hombre hace girar una moneda plateada entre los dedos junto a la pared del puerto.',
        presentation: '«¡Klk! Cara o cruz limpio por $20, sin Consorcio ni impuestos. ¿Le entras?»',
        trigger: 'Te apura a poner $20 en la mano antes de ver la moneda.',
        investigateText: 'Al pedir ver la moneda notas un reborde limado y peso irregular: cae casi siempre del lado que él elige.',
        negotiateText: 'Si exiges usar tu propia moneda, se echa para atrás y admite que «hoy no tiene cambio».',
        partialText: 'Adviertes a los trabajadores cercanos sobre la moneda cargada.',
        rejectText: '«El que no arriesga no gana, socio.»',
        postponeText: '«Aquí ando hasta la noche si te decides.»',
        abandonText: 'Guarda la moneda rápido al notar que observas demasiado.',
        outcomes: {
          exito: '¡Descubriste la moneda trucada! Evitaste perder $20 y los estibadores te agradecen el aviso.',
          parcial: 'Te retiraste a tiempo sin apostar.',
          fallo: 'Apostaste sin revisar y perdiste $20 reales contra la moneda cargada.'
        },
        reencounterHook: 'Si lo expusiste, te evita en el puerto con respeto tenso.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4, c: 2 }, trustDelta: -8,
        negativeConsequence: 'Apostar a ciegas cuesta $20 reales.'
      },
      systemsUsed: ['S.m', 'NPC_MIND', 'LIFE']
    }),

    // =========================================================================
    // 7. SOLIDARIDAD (5)
    // =========================================================================
    char({
      id: 'predicador_malecon', name: 'Hermano Brisa', realName: 'Mateo "Hermano Brisa" Solís', nickname: 'Hermano Brisa',
      category: 'solidaridad', dist: 'playa', x: 88, z: -68, color: '#38bdf8',
      placeLabel: 'Paseo del Malecón (Costa Dorada)',
      appearance: {
        hours: [7, 19], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        personalNeeds: { maxEnergy: 65 },
        reasonToBeThere: 'Camina por el malecón repartiendo agua fría y escucha a quien atraviesa un mal día.'
      },
      identity: {
        personality: 'Sereno, compasivo, sin fanatismo ni cobros ocultos.',
        history: 'Ex marino mercante que tras sobrevivir un naufragio decidió dedicar sus días a apoyar gente en crisis.',
        occupation: 'Voluntario comunitario del malecón',
        motivation: 'Recordarle a la gente agotada que no está sola en la isla.',
        problemOrDesire: 'Está juntando agua o comida ligera para un trabajador sin techo cerca de la playa.',
        weaknesses: 'A veces da lo último que tiene y se queda sin almorzar.',
        routine: 'Recorre el malecón de Costa Dorada de día.',
        relationships: ['Doña Aleluya', 'Capitán Marea'],
        speechStyle: 'Calmado, cálido, habla del mar como refugio.',
        postMeetingBehavior: 'Si estás agotado o sediento, comparte agua sin pedir nada a cambio.'
      },
      resources: { funds: 0, items: ['agua'], services: ['apoyo_moral'] },
      objective: {
        type: 'item_delivery',
        summary: 'Compartir una comida ligera (empanada, mangu o agua) con la canasta solidaria de Hermano Brisa o acompañarlo a conversar.',
        requiredItemsAny: ['agua', 'botella_agua', 'empanada', 'fritura'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En el malecón de Costa Dorada hay un voluntario tranquilo que reparte agua fresca a quien va agotado.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre de camisa blanca mira el horizonte del Caribe junto a una neverita pequeña.',
        presentation: '«Paz para tu camino, amigo. Soy Mateo, aquí me dicen Hermano Brisa. Si traes sed o cansancio, siéntate un momento.»',
        trigger: 'Hoy la neverita se le vació rápido con el calor y está reuniendo algo de agua o merienda para los limpiadores de playa.',
        investigateText: 'Ves que realmente reparte sin pedir dinero ni donaciones en efectivo.',
        negotiateText: 'Si hoy tú eres quien necesita ayuda, él mismo te ofrece agua fría y descanso sin cobrarte nada.',
        partialText: 'Conversan unos minutos frente al mar (+ocio y calma).',
        rejectText: '«Que la brisa te alivie el paso, hermano.»',
        postponeText: '«Aquí camino el malecón casi todos los días.»',
        abandonText: '«No pasa nada, cada uno da cuando puede.»',
        outcomes: {
          exito: 'Aportaste a la canasta solidaria; sube tu reputación comunitaria y tu bienestar emocional.',
          parcial: 'Compartieron una charla serena y agua fresca frente al mar.',
          fallo: 'Seguiste de largo con prisa.'
        },
        reencounterHook: 'Te recibe siempre con una palabra serena y te ayuda si llegas agotado.'
      },
      rewards: {
        moneyMax: 0, items: ['agua'], rep: { g: 5 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'S.e', 'PLAYER_LIFE', 'WORLD_NEXUS']
    }),

    char({
      id: 'senora_empanadas', name: 'Doña Mela', realName: 'Carmela "Doña Mela" Jiménez', nickname: 'Doña Mela Secreta',
      category: 'solidaridad', dist: 'ensanche_sur', x: -16, z: 62, color: '#d97706',
      placeLabel: 'Esquina de fritura en Ensanche Sur',
      appearance: {
        hours: [7, 15], weather: 'no_storm', baseProbability: 0.85, cooldownDays: 1,
        reasonToBeThere: 'Fríe empanadas recién hechas cada mañana para los obreros y escolares de Ensanche Sur.'
      },
      identity: {
        personality: 'Madrugadora, generosa, guerrera silenciosa.',
        history: 'Madre soltera que levantó su puesto de empanadas para pagar los estudios de sus dos hijos.',
        occupation: 'Vendedora de empanadas caseras',
        motivation: 'Mantener su puesto sin caer en manos de prestamistas abusivos.',
        problemOrDesire: 'Se le está agotando el gas/aceite para terminar la tanda del mediodía y le faltan $14 verificables para la recarga.',
        weaknesses: 'Fía demasiado a vecinos que luego tardan en pagarle.',
        routine: 'Está en Ensanche Sur de 7:00 a 15:00.',
        relationships: ['Doña Rosa', 'Doña Aleluya'],
        speechStyle: 'Cariñosa, rápida, huele a masa recién frita.',
        postMeetingBehavior: 'Te vende empanadas caseras a precio solidario y recuerda si la ayudaste con el gas.'
      },
      resources: { funds: 8, items: ['empanada_casera', 'empanada'], services: ['empanadas_solidarias'], discountPct: 25 },
      objective: {
        type: 'financial_verify',
        summary: 'Verificar la factura de gas de Doña Mela ($22 total, ella tiene $8, déficit real $14) y decidir si aportas total, parcial o compras empanadas.',
        needLabel: 'Recarga de cilindro GLP para el puesto',
        billTotal: 22,
        alreadyHas: 8,
        deficit: 14,
        recipientInstitution: 'Envasadora Caribe-Gas GLP'
      },
      narrative: {
        rumor: 'Dicen que Doña Mela en Ensanche Sur hace las mejores empanadas de queso, pero esta semana anda justa con el gas.',
        discoverySources: ['exploracion', 'rumor', 'conversacion'],
        appearanceText: 'Una mujer con delantal limpio envuelve empanadas calientes mirando preocupada su cilindro de gas.',
        presentation: '«¡Buenos días, mi amor! Soy Carmela, Doña Mela. Hoy las empanadas salieron buenísimas, pero la llama ya está bajita.»',
        trigger: 'Tiene $8 en la lata y la recarga del tanque cuesta $22; le faltan $14 reales para no cerrar el resto de la semana.',
        investigateText: 'Al revisar el manómetro y su ticket anterior de Caribe-Gas confirmas que el cilindro está casi vacío y la recarga vale $22.',
        negotiateText: 'Si la ayudas con los $14, te entrega empanadas caseras recién salidas hoy y descuento permanente en su puesto.',
        partialText: 'Puedes aportar $6 o simplemente comprarle empanadas ($5) para ayudarla a juntar el dinero.',
        rejectText: '«No te preocupes, hijo, con que me compres cuando tengas hambre ya me ayudas.»',
        postponeText: '«Aquí estoy hasta las tres si pasas otra vez.»',
        abandonText: '«Tranquilo, Dios provee.»',
        outcomes: {
          exito: 'Cubriste el déficit real del gas. Doña Mela salva su semana, te da empanadas caseras y te guarda descuento permanente.',
          parcial: 'Le ayudaste con parte del gasto; logra terminar la tanda de hoy y te queda agradecida.',
          fallo: 'Tuvo que apagar el caldero temprano.'
        },
        reencounterHook: 'Si la ayudaste, te saluda con alegría y te vende empanadas con descuento.'
      },
      rewards: {
        moneyMax: 0, items: ['empanada_casera', 'empanada'], rep: { g: 6 }, trustDelta: 22,
        discount: '25% en empanadas con Doña Mela'
      },
      systemsUsed: ['ITEMS', 'S.m', 'S.gas', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'barbero_callejero', name: 'Tijera Express', realName: 'Wilkin "Tijera" Alcántara', nickname: 'Tijera Express',
      category: 'solidaridad', dist: 'barrio', x: -28, z: 22, color: '#0284c7',
      placeLabel: 'Sombra de la acera de Barrio Sur',
      appearance: {
        hours: [9, 19], weather: 'no_storm', baseProbability: 0.82, cooldownDays: 1,
        reasonToBeThere: 'Corta pelo y hace cerquillos en una silla plegable para vecinos que no pueden pagar barbería cara.'
      },
      identity: {
        personality: 'Sociable, habilidoso con la navaja, gran oyente.',
        history: 'Aprendió barbería de su tío y mientras ahorra para alquilar local trabaja bajo la sombra de Barrio Sur.',
        occupation: 'Barbero ambulante',
        motivation: 'Ahorrar para su propia barbería sin dejar de atender barato a la gente del barrio.',
        problemOrDesire: 'Se le rompió el cargador de su máquina y necesita pilas AA o una mano mientras junta clientes.',
        weaknesses: 'Habla tanto con los clientes que a veces tarda más de la cuenta.',
        routine: 'Atiende en Barrio Sur de 9:00 a 19:00 en días sin tormenta.',
        relationships: ['Brillo Express', 'Doña Rosa'],
        speechStyle: 'Chistoso, amable, conoce la vida de todo el bloque.',
        postMeetingBehavior: 'Te hace cerquillo/aseo real (+higiene) a precio justo o gratis si le trajiste pilas.'
      },
      resources: { funds: 10, items: [], services: ['corte_cerquillo'], discountPct: 30 },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle un paquete de pilas (pilas) para su recortadora portátil, o contratar un servicio real de aseo ($6).',
        requiredItem: 'pilas',
        recipientSelf: true
      },
      narrative: {
        rumor: 'En Barrio Sur, Wilkin hace cerquillos nítidos en la acera por $6 para ayudar a la gente del bloque.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un joven limpia sus tijeras y peines junto a una silla plegable bajo la sombra.',
        presentation: '«¡Dime to! Soy Wilkin, Tijera Express. Aquí dejamos a la gente nítida pa\' entrevista de trabajo sin arrancarle la cabeza.»',
        trigger: 'Su máquina inalámbrica se quedó sin pilas justo antes de atender a dos muchachos que van a entrevista.',
        investigateText: 'Ves que realmente tiene la recortadora apagada y un espejo portátil listo para trabajar.',
        negotiateText: 'Si le traes pilas reales, te regala el cerquillo/aseo hoy y te deja precio solidario siempre.',
        partialText: 'Puedes pagarle $6 por un aseo rápido (+28 higiene) para ayudarlo a comprar las pilas.',
        rejectText: '«Cuando necesites presencia pa\' una vuelta importante, pasa por aquí.»',
        postponeText: '«Aquí sigo hasta las siete de la tarde.»',
        abandonText: '«Tuve que terminar todo a tijera pura.»',
        outcomes: {
          exito: 'Le trajiste las pilas reales; atendió a los jóvenes y te dejó nítido (+30 higiene) gratis.',
          parcial: 'Pagaste tu servicio ($6) y subiste tu higiene real (+28).',
          fallo: 'Se quedó sin poder terminar los cortes del día.'
        },
        reencounterHook: 'Funciona como barbero solidario recurrente y te avisa de chismes positivos del barrio.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4 }, trustDelta: 16,
        service: 'aseo_cerquillo', discount: 'Cerquillo solidario con Wilkin'
      },
      systemsUsed: ['ITEMS', 'S.y', 'NPC_MIND']
    }),

    char({
      id: 'limpiabotas_vip', name: 'Brillo Express', realName: 'Manuel "Brillo" Peña', nickname: 'Brillo Express',
      category: 'solidaridad', dist: 'ciudad', x: -10, z: -82, color: '#92400e',
      placeLabel: 'Esquina del Parque Cívico (Distrito Central)',
      appearance: {
        hours: [8, 17], weather: 'no_storm', baseProbability: 0.84, cooldownDays: 1,
        reasonToBeThere: 'Lustra zapatos a oficinistas y transeúntes del Distrito Central desde temprano.'
      },
      identity: {
        personality: 'Orgulloso de su trabajo, observador, respetuoso.',
        history: 'Lleva quince años en la misma esquina del Centro; conoce los hábitos de casi todos los ejecutivos y policías.',
        occupation: 'Limpiabotas profesional',
        motivation: 'Pagar la escuela técnica de su hijo con trabajo honesto.',
        problemOrDesire: 'Necesita ayuda para cubrir $10 verificables de útiles escolares o simplemente clientes honestos hoy.',
        weaknesses: 'No le gusta recibir limosna: siempre quiere darte servicio o dato útil a cambio.',
        routine: 'Está en Distrito Central de 8:00 a 17:00.',
        relationships: ['Tijera Express', 'Lic. Vargas'],
        speechStyle: 'Educado, agudo, siempre mira primero el calzado.',
        postMeetingBehavior: 'Te limpia el calzado (+higiene) y te comparte datos útiles de Distrito Central.'
      },
      resources: { funds: 6, items: [], services: ['lustre_calzado'] },
      objective: {
        type: 'financial_verify',
        summary: 'Verificar la lista escolar de su hijo ($16 total, tiene $6, déficit $10) o pagar su servicio honesto de limpieza ($5).',
        needLabel: 'Cuadernos y útiles escolares',
        billTotal: 16,
        alreadyHas: 6,
        deficit: 10,
        recipientInstitution: 'Papelería del Distrito Central'
      },
      narrative: {
        rumor: 'Junto al Parque Cívico trabaja Manuel, un limpiabotas que conoce mejor que nadie quién entra y sale del Centro.',
        discoverySources: ['exploracion', 'conversacion'],
        appearanceText: 'Un hombre con caja de madera lustrada ordena cepillos y betún en la esquina.',
        presentation: '«Buenos días, jefe. Soy Manuel. Un brillo rápido por $5 y sales como nuevo pa\' cualquier oficina.»',
        trigger: 'Si conversas con él notas que hoy anda preocupado porque le faltan $10 para completar los cuadernos de su hijo, pero no pide limosna.',
        investigateText: 'Te muestra la lista escrita a mano de la escuela: cuadernos y lápices por $16, y solo lleva $6 hechos hoy.',
        negotiateText: 'Si cubres los $10 o pagas el servicio, él insiste en dejarte los zapatos impecables (+28 higiene) y darte un dato útil del Ayuntamiento.',
        partialText: 'Pagas el servicio de $5 (+25 higiene) ayudándolo con trabajo digno.',
        rejectText: '«Gracias por el respeto, que tenga buen día.»',
        postponeText: '«Aquí estoy hasta las cinco en punto.»',
        abandonText: '«No pasa nada, Dios aprieta pero no ahoga.»',
        outcomes: {
          exito: 'Ayudaste con dignidad (servicio + aporte verificado). Manuel te deja impecable (+28 higiene) y comparte un dato útil de trámites.',
          parcial: 'Pagaste el lustre ($5) y mejoraste tu higiene.',
          fallo: 'Tuvo que quedarse horas extra bajo el sol.'
        },
        reencounterHook: 'Te saluda siempre por tu nombre y te mantiene al tanto de lo que pasa en el Centro.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4, m: 2 }, trustDelta: 18,
        info: 'Dato de trámites: Lic. Vargas atiende mejor si llegas limpio y con buena reputación.',
        service: 'lustre_calzado'
      },
      systemsUsed: ['S.m', 'S.y', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'electricista_loco', name: 'Técnico Chispazo', realName: 'Félix "Chispazo" Terrero', nickname: 'Chispazo',
      category: 'solidaridad', dist: 'parque_ind_sur', x: 66, z: 78, color: '#facc15',
      placeLabel: 'Esquina de transformadores (Complejo Industrial Sur)',
      appearance: {
        hours: [8, 20], weather: 'any', baseProbability: 0.78, cooldownDays: 2,
        recentEvents: { anyOf: ['apagon', 'blackout', 'tormenta'] },
        reasonToBeThere: 'Revisa fusibles y cajas eléctricas en el sur cuando los apagones dejan talleres parados.'
      },
      identity: {
        personality: 'Valiente hasta la imprudencia, generoso con talleres pequeños.',
        history: 'Electricista autodidacta que sobrevivió dos descargas y aprendió a trabajar siempre con herramientas aisladas.',
        occupation: 'Electricista comunitario',
        motivation: 'Evitar que los pequeños talleres del sur pierdan equipos por picos de voltaje.',
        problemOrDesire: 'Necesita cinta aislante (cinta_aislante) o alicate (alicate) para reparar una caja floja sin riesgo.',
        weaknesses: 'A veces se confía y trabaja demasiado rápido.',
        routine: 'Recorre Complejo Industrial Sur especialmente tras apagones o lluvias.',
        relationships: ['Don Inversor', 'Ingeñero Tuerca'],
        speechStyle: 'Chispeante, hace bromas sobre el voltaje pero sabe su oficio.',
        postMeetingBehavior: 'Te avisa sobre averías eléctricas y te enseña a manipular cajas con seguridad.'
      },
      resources: { funds: 15, items: [], services: ['consejo_electrico'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle cinta aislante (cinta_aislante) o prestarle alicate/destornillador (alicate/destornillador) para asegurar la caja.',
        requiredItemsAny: ['cinta_aislante', 'alicate', 'destornillador'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En el Complejo Industrial Sur dicen que Félix anda reparando cajas eléctricas para que no se quemen los motores de los talleres.',
        discoverySources: ['evento_observado', 'rumor', 'exploracion'],
        appearanceText: 'Un electricista con botas de goma observa una caja de distribución chispeando suavemente.',
        presentation: '«¡Coñaso, no toques eso mojado! Soy Félix, me dicen Chispazo. Esta caja está haciendo falso contacto y va a quemar dos talleres.»',
        trigger: 'Necesita cinta aislante o herramienta aislada real para fijar el empalme de forma segura.',
        investigateText: 'Al mirar el cableado ves el aislamiento pelado; trabajar sin cinta ni alicate sería peligroso.',
        negotiateText: 'Los talleres le juntaron $15 de cuota: si le traes cinta aislante o le prestas tu alicate, comparte $12 contigo.',
        partialText: 'Le haces de vigía mientras avisa a los talleres cercanos para que bajen sus breakers.',
        rejectText: '«Está bien, buscaré cinta en la ferretería antes de meter mano.»',
        postponeText: '«Si consigues cinta aislante, aquí estoy vigilando la caja.»',
        abandonText: '«Tuve que bajar la cuchilla completa del bloque.»',
        outcomes: {
          exito: 'Aseguró la caja con herramienta real. Los talleres no perdieron equipo y Félix te da $12 de la colecta.',
          parcial: 'Avisaste a los vecinos para bajar breakers; evitaste daños mayores.',
          fallo: 'Un pico de voltaje afectó el bloque.'
        },
        reencounterHook: 'Te respeta como alguien que cuida la infraestructura del barrio.'
      },
      rewards: {
        moneyMax: 12, rep: { g: 4, m: 3 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'UBOX', 'INFRA', 'WORLD_NEXUS', 'NPC_MIND']
    }),

    // =========================================================================
    // 8. HUMOR (5)
    // =========================================================================
    char({
      id: 'mimo_parque', name: 'El Mimo del Centro', realName: 'Andrés "Silencio" Lora', nickname: 'El Mimo del Centro',
      category: 'humor', dist: 'ciudad', x: -26, z: -64, color: '#1e293b',
      placeLabel: 'Parque Cívico (Distrito Central)',
      appearance: {
        hours: [10, 19], weather: 'clear', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Actúa en el Parque Cívico cuando hace buen tiempo para pagar sus clases de teatro.'
      },
      identity: {
        personality: 'Observador, bromista mudo, muy expresivo.',
        history: 'Estudiante de artes escénicas que encontró en la pantomima una forma de aliviar el estrés del Centro.',
        occupation: 'Artista callejero / mimo',
        motivation: 'Hacer reír a oficinistas estresados y reunir para su matrícula teatral.',
        problemOrDesire: 'Te involucra en una escena cómica de mímica donde debes adivinar qué imita para divertir al público.',
        weaknesses: 'Rompe el silencio solo si alguien lo hace reír de verdad.',
        routine: 'Está en el Parque Cívico de 10:00 a 19:00 en días claros.',
        relationships: ['Verso del Cruce', 'Chispita de Isla Mágica'],
        speechStyle: 'Gestos expresivos; solo habla fuera de personaje si ganas su confianza.',
        postMeetingBehavior: 'Te saluda con reverencia teatral y levanta tu estado de ocio.'
      },
      resources: { funds: 0, items: [], services: ['espectaculo_callejero'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'mime_game',
        summary: 'Seguirle el juego en una escena de pantomima en el Parque Cívico y decidir si le dejas propina voluntaria ($5).',
        optionalTip: 5
      },
      narrative: {
        rumor: 'En el Parque Cívico hay un mimo que imita a los choferes de concho y a los cobradores del Consorcio.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un mimo con camisa de rayas finge empujar un muro invisible frente a una banca del parque.',
        presentation: '*(Te señala los zapatos fingiendo susto, luego imita a alguien esquivando un carro concho sin frenos y te invita a participar)*',
        trigger: 'El público alrededor sonríe esperando ver si le sigues la improvisación o te enfadas.',
        investigateText: 'Al mirar su sombrero ves un carné real de estudiante de teatro: trabaja honestamente a la gorra.',
        negotiateText: 'No exige dinero; puedes participar solo por diversión o dejar $5 voluntariamente si te hizo reír.',
        partialText: 'Le aplaudes desde lejos y sigues con mejor ánimo.',
        rejectText: '*(Hace una reverencia exagerada y finge llorar de mentira mientras te deja pasar)*',
        postponeText: '*(Señala su reloj imaginario indicando que sigue ahí toda la tarde)*',
        abandonText: '*(Finge quedarse atrapado en una caja mientras te alejas)*',
        outcomes: {
          exito: 'Improvisaste con él y la plaza rompió en risas (+ocio, +social, +reputación positiva).',
          parcial: 'Le dejaste un gesto amable y seguiste más relajado.',
          fallo: 'Te pusiste serio y el chiste se enfrió.'
        },
        reencounterHook: 'Te reconoce en el parque e inventa un saludo cómico exclusivo para ti.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 3 }, trustDelta: 15
      },
      systemsUsed: ['PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'payaso_parque', name: 'Chispita de Isla Mágica', realName: 'Damián "Chispita" Castro', nickname: 'Chispita de Isla Mágica',
      category: 'humor', dist: 'parque_magico', x: -86, z: -148, color: '#f43f5e',
      placeLabel: 'Explanada principal de Isla Mágica',
      appearance: {
        hours: [10, 19], days: [0, 5, 6], weather: 'no_storm', baseProbability: 0.85, cooldownDays: 2,
        reasonToBeThere: 'Anima a familias y niños los fines de semana en la entrada de Isla Mágica.'
      },
      identity: {
        personality: 'Alegre, empático, agotado por dentro pero siempre profesional.',
        history: 'Actor infantil que lleva ocho años alegrando a familias en Isla Mágica.',
        occupation: 'Animador de parque',
        motivation: 'Que los niños de barrios humildes también puedan reír en Isla Mágica.',
        problemOrDesire: 'Se le rompió el inflador y se quedó sin agua fría tras tres horas bajo el sol animando.',
        weaknesses: 'Nunca se queja delante de los niños aunque esté deshidratado.',
        routine: 'Trabaja viernes, sábados y domingos en Isla Mágica.',
        relationships: ['El Mimo del Centro', 'Gafas 3000'],
        speechStyle: 'Chistes sanos, tono entusiasta y agradecido cuando baja el telón.',
        postMeetingBehavior: 'Te saluda con alegría y levanta mucho tu ánimo y el de tu familia.'
      },
      resources: { funds: 0, items: ['helado_tropical'], services: ['animacion'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle agua fría (agua o botella_agua) a Damián en Isla Mágica y participar en un chiste rápido para el público.',
        requiredItemsAny: ['agua', 'botella_agua', 'funda_agua'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'Los fines de semana en Isla Mágica trabaja Chispita, un animador querido por todas las familias.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un animador con chaleco colorido reparte globos mientras se seca el sudor a escondidas.',
        presentation: '«¡Hola campeón! Soy Chispita. Hoy el sol está fuerte, pero aquí nadie se va sin reír.»',
        trigger: 'Detrás de la sonrisa notas que tiene la garganta seca y no puede dejar la fila de niños para comprar agua.',
        investigateText: 'Al hablarle aparte te confiesa que lleva tres horas sin tomar agua porque el quiosco cercano se quedó sin hielo.',
        negotiateText: 'No te pide dinero: si le acercas agua, te regala un helado tropical que le dio el parque y te sube el ánimo.',
        partialText: 'Te quedas un minuto ayudándolo a animar la fila (+ocio/social).',
        rejectText: '«¡No pasa nada! Sigue disfrutando Isla Mágica.»',
        postponeText: '«Aquí estoy todo el fin de semana.»',
        abandonText: '«Bueno, a seguir con la sonrisa puesta.»',
        outcomes: {
          exito: 'Le trajiste agua fría real; Damián recupera la voz, te regala un helado tropical y mejora tu reputación.',
          parcial: 'Animaste un momento con él (+ocio y +social).',
          fallo: 'Tuvo que cortar su función antes de tiempo por el calor.'
        },
        reencounterHook: 'Te recibe siempre con cariño en Isla Mágica.'
      },
      rewards: {
        moneyMax: 0, items: ['helado_tropical'], rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'dj_sin_bocina', name: 'MC A Capella', realName: 'Jordy "A Capella" Santana', nickname: 'MC A Capella',
      category: 'humor', dist: 'ensanche_sur', x: 14, z: 58, color: '#a855f7',
      placeLabel: 'Esquina cultural de Ensanche Sur',
      appearance: {
        hours: [16, 23], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Improvisa rimas y beatbox en la esquina de Ensanche Sur cuando se va la luz o se daña su planta.'
      },
      identity: {
        personality: 'Creativo, optimista, convierte cualquier problema en verso.',
        history: 'Músico urbano al que un pico de voltaje del Consorcio le quemó el amplificador.',
        occupation: 'Rapero y beatboxer callejero',
        motivation: 'Mantener el ánimo del barrio arriba aunque no haya electricidad.',
        problemOrDesire: 'Quiere armar una ronda de improvisación contigo (reto creativo) para grabar un clip corto.',
        weaknesses: 'No tiene paciencia para trámites ni ahorros.',
        routine: 'Improvisa en Ensanche Sur de 16:00 a 23:00.',
        relationships: ['DJ Bajo-Roto', 'El Vloguero Cero'],
        speechStyle: 'Rimas espontáneas, energía contagiosa.',
        postMeetingBehavior: 'Incluye tu nombre en sus versos cuando pasas por Ensanche Sur.'
      },
      resources: { funds: 0, items: [], contacts: ['El Vloguero Cero'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'freestyle',
        summary: 'Completar 2 versos de improvisación con Jordy en Ensanche Sur eligiendo rimas coherentes con Isla Cero.',
        energyCost: 6
      },
      narrative: {
        rumor: 'En Ensanche Sur hay un muchacho que hace dembow y rap a pura boca cada vez que se quema un transformador.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Un joven marca el ritmo con palmas y beatbox mientras dos vecinos se ríen en la acera.',
        presentation: '«¡Klk! Soy Jordy, MC A Capella. Me quemaron la planta, pero el ritmo no depende del Consorcio.»',
        trigger: 'Te invita a tirar dos líneas reales en su ronda de improvisación para levantar el ambiente.',
        investigateText: 'Al mirar su bocina dañada ves el fusible quemado de verdad; su humor es su forma de no amargarse.',
        negotiateText: 'Es gratis y divertido; si rimas bien, te menciona ante El Vloguero Cero.',
        partialText: 'Solo haces palmas y ríes con el coro (+ocio).',
        rejectText: '«Está bien, no todo el mundo tiene flow a las cinco de la tarde.»',
        postponeText: '«Cuando quieras tirar un verso, aquí sigo en el Ensanche.»',
        abandonText: '«¡Me dejaste el beat colgando!»',
        outcomes: {
          exito: '¡Metiste dos versos redondos! El bloque aplaude, sube tu ocio, reputación de barrio y Jordy te conecta con El Vloguero.',
          parcial: 'Acompañaste el ritmo con buen humor (+ocio).',
          fallo: 'Te trabaste en la rima, pero todos se rieron sin maldad.'
        },
        reencounterHook: 'Te improvisa un saludo personalizado cuando pasas por Ensanche Sur.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4 }, trustDelta: 16,
        nextEncounterHint: 'influencer_barrio'
      },
      systemsUsed: ['PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'buscon_parqueo', name: 'El Parqueador Fantasma', realName: 'Cholo "Dale-Dale" Ramírez', nickname: 'El Parqueador Fantasma',
      category: 'humor', dist: 'ciudad', x: 26, z: -74, color: '#f97316',
      placeLabel: 'Bahía de parqueo del Distrito Central',
      appearance: {
        hours: [9, 20], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Hace señas dramáticas a carros que ya están estacionados esperando propina.'
      },
      identity: {
        personality: 'Teatral, picaresco, inofensivo si le hablas claro.',
        history: 'Ex acomodador de parqueo que se quedó sin plaza cuando automatizaron las barreras.',
        occupation: 'Cuidador informal de parqueos',
        motivation: 'Ganarse unos pesos cuidando espejos y avisando de grúas o multas AMET.',
        problemOrDesire: 'Te pide $5 por «cuidarte el parqueo» incluso si llegas a pie; si tienes humor o vehículo, realmente vigila tu nave.',
        weaknesses: 'Exagera su trabajo cuando no hay carros.',
        routine: 'Está junto a los parqueos del Distrito Central de 9:00 a 20:00.',
        relationships: ['Chicho'],
        speechStyle: 'Grita «¡Dale, dale, ahí!» incluso cuando estás quieto.',
        postMeetingBehavior: 'Si lo trataste bien, te avisa si ronda la grúa o policía en el Centro.'
      },
      resources: { funds: 0, items: [], services: ['vigilancia_parqueo'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'banter_deal',
        summary: 'Responder con ingenio a su «cuidado de parqueo» (negociar precio justo si tienes vehículo o reírte con él si vas a pie).',
        optionalTip: 5
      },
      narrative: {
        rumor: 'Frente a los parqueos del Centro hay un tipo que te dirige el parqueo aunque vengas caminando.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre con paño rojo agita las manos gritando «¡Dale, dale, suavito ahí!» hacia la acera.',
        presentation: '«¡Ahí quedaste nítido! Soy El Parqueador. Te cuido el vehículo, la sombra y hasta el buen humor por $5.»',
        trigger: 'Te cobra $5 con cara seria aunque vengas a pie o en bici. Puedes seguirle la broma, negociar vigilancia real si tienes carro/moto o rechazar.',
        investigateText: 'Al conversar notas que realmente conoce los horarios en que pasan las patrullas multando carros mal parqueados.',
        negotiateText: 'Si tienes moto o carro, acuerdas $3 reales por vigilarlo y avisarte de multas.',
        partialText: 'Te ríes con él y sigues sin soltar dinero.',
        rejectText: '«Está bien, patrón, ¡pero si viene la grúa yo no vi nada!»',
        postponeText: '«Cuando traigas nave, aquí te guardo el hueco.»',
        abandonText: 'Se queda dirigiendo al siguiente peatón.',
        outcomes: {
          exito: 'Armaste un trato sensato con humor; te avisa de zonas seguras de parqueo en el Centro.',
          parcial: 'Buena risa en el Centro (+ocio) sin gastar dinero.',
          fallo: 'Pagaste $5 de más sin tener vehículo cerca.'
        },
        reencounterHook: 'Te saluda haciendo señas de parqueo cada vez que cruzas el Centro.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 12,
        info: 'Dato vial: estacionar en las bahías marcadas evita multas de tránsito.'
      },
      systemsUsed: ['VH', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'fanatico_beisbol', name: 'El Pelotero', realName: 'Sandy "Jonrón" Almonte', nickname: 'El Pelotero',
      category: 'humor', dist: 'ensanche_sur', x: 28, z: 76, color: '#dc2626',
      placeLabel: 'Esquina deportiva de Ensanche Sur',
      appearance: {
        hours: [15, 22], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Escucha y narra partidos de pelota en voz alta con gorra y guante viejo en Ensanche Sur.'
      },
      identity: {
        personality: 'Apasionado, chistoso, enciclopedia viviente de béisbol.',
        history: 'Jugó liga juvenil hasta una lesión de hombro y ahora entrena niños los sábados en la cancha.',
        occupation: 'Entrenador voluntario de béisbol',
        motivation: 'Mantener a los muchachos del Ensanche jugando pelota en vez de perder el tiempo.',
        problemOrDesire: 'Te reta a una trivia rápida de pelota/vida isleña o a compartir un rato hablando deportes.',
        weaknesses: 'Discute diez minutos por una jugada de hace veinte años.',
        routine: 'Está en Ensanche Sur las tardes y noches despejadas.',
        relationships: ['Papo Tranca-Doble', 'Don Colmadón'],
        speechStyle: 'Narrador deportivo entusiasta.',
        postMeetingBehavior: 'Te saluda como «cuarto bate» y mejora tu estado de ánimo.'
      },
      resources: { funds: 0, items: ['agua'], services: [] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'trivia',
        summary: 'Responder correctamente el reto deportivo/cultural de Sandy en Ensanche Sur.',
        energyCost: 4
      },
      narrative: {
        rumor: 'En Ensanche Sur hay un ex pelotero que narra partidos imaginarios y reta a cualquiera a probar si sabe de pelota.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre con gorra roja y guante de cuero hace gestos de bateo frente a la esquina.',
        presentation: '«¡Se fue por encima de la Torre Consorcio! ¡Klk, soy Sandy! ¿Tú sí sabes de pelota o solo ves el marcador?»',
        trigger: 'Te lanza una pregunta rápida de cultura deportiva e historia de Isla Cero antes de invitarte al coro deportivo.',
        investigateText: 'Al hablarle notas que realmente entrena niños del bloque los fines de semana.',
        negotiateText: 'No hay dinero en juego: es pura charla, ingenio y camaradería.',
        partialText: 'Escuchas su anécdota del jonrón del 2032 (+ocio).',
        rejectText: '«¡Está bien, te ponchaste mirando!»',
        postponeText: '«Vuelve en la próxima entrada.»',
        abandonText: '«Te saliste del estadio antes del noveno inning.»',
        outcomes: {
          exito: 'Acertaste su reto deportivo. Sandy celebra, te brinda agua fría y sube tu ocio y respeto en el Ensanche.',
          parcial: 'Pasaron un rato divertido hablando de pelota (+ocio).',
          fallo: 'Fallaste la pregunta y Sandy se ríe con cariño.'
        },
        reencounterHook: 'Te recibe siempre con una nueva anécdota deportiva.'
      },
      rewards: {
        moneyMax: 0, items: ['agua'], rep: { g: 3 }, trustDelta: 14
      },
      systemsUsed: ['PLAYER_LIFE', 'NPC_MIND']
    }),

    // =========================================================================
    // 9. PROBLEMAS PERSONALES (5)
    // =========================================================================
    char({
      id: 'borracho_poeta', name: 'Ernesto "Tío Grabul"', realName: 'Ernesto "Tío Grabul" Paredes', nickname: 'Tío Grabul',
      category: 'problema_personal', dist: 'barrio', x: 24, z: 24, color: '#9a3412',
      placeLabel: 'Esquina cercana a La Esquina Caliente',
      appearance: {
        hours: [17, 2], weather: 'any', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Ronda cerca del coro de Barrio Sur escribiendo versos en servilletas mientras lucha contra la bebida.'
      },
      identity: {
        personality: 'Sensible, culto, atrapado entre la nostalgia y el alcohol.',
        history: 'Fue profesor de literatura en el liceo hasta que una ruptura familiar lo empujó al alcoholismo.',
        occupation: 'Ex profesor de literatura',
        motivation: 'Recuperar la lucidez suficiente para volver a dar clases particulares.',
        problemOrDesire: 'Está a punto de abrir otra botella de Ron Grabul; si le traes café cargado o agua y lo escuchas, puede frenar hoy.',
        weaknesses: 'Si alguien le sigue el trago, recae fuerte.',
        routine: 'Aparece al caer la tarde y de noche en Barrio Sur.',
        relationships: ['Doña Aleluya', 'Don Cholo'],
        speechStyle: 'Poético, melancólico, lúcido cuando está sobrio.',
        postMeetingBehavior: 'Si lo ayudaste a bajar la bebida, en el reencuentro está más sobrio y agradecido.'
      },
      resources: { funds: 0, items: ['trago_grabul'], services: ['poesia'] },
      objective: {
        type: 'item_delivery',
        summary: 'Decidir cómo ayudar a Ernesto: llevarle café cargado (cafe_taza) o agua potable (botella_agua) para ayudarle a sobrellevar la noche sin beber.',
        requiredItemsAny: ['cafe_taza', 'botella_agua', 'agua'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'Doña Aleluya comentó con preocupación que el ex profesor Ernesto volvió a sentarse cerca del drink con una botella.',
        discoverySources: ['recomendacion', 'rumor', 'exploracion'],
        appearanceText: 'Un hombre de camisa arrugada escribe versos en una servilleta con una botella a su lado.',
        presentation: '«Buenas noches... soy Ernesto. Antes enseñaba poesía; ahora dicen que solo enseño a beber Grabul.»',
        trigger: 'Te ofrece un trago para no beber solo, pero en su mirada ves que en realidad quiere alguien que lo escuche sin juzgarlo.',
        investigateText: 'Sus manos tiemblan por deshidratación y cansancio; darle café o agua fría le hará mucho más bien que seguirle el trago.',
        negotiateText: 'Le propones cambiar la botella por un café cargado y una conversación honesta.',
        partialText: 'Te quedas conversando un rato sin beber con él.',
        rejectText: '«Lo entiendo... nadie quiere cargar con penas ajenas.»',
        postponeText: '«Aquí estaré un rato más si vuelves con un café.»',
        abandonText: 'Se queda mirando la botella en silencio.',
        outcomes: {
          exito: 'Aceptó el café y cerró la botella por esta noche. Te regala un poema y promete hablar con Doña Aleluya.',
          parcial: 'Lo escuchaste con respeto; al menos hoy no bebió solo.',
          fallo: 'Si le seguiste la bebida, ambos terminaron mareados (+alcohol) y Ernesto amaneció peor.'
        },
        reencounterHook: 'Si lo ayudaste con café/agua, en el reencuentro lo verás más sereno y limpio.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 5 }, trustDelta: 22,
        info: 'Ernesto te comparte historia literaria de la isla y mejora tu relación con Doña Aleluya.'
      },
      systemsUsed: ['ITEMS', 'S.vices', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'cantante_bachata', name: 'Kelvin "El Amargue"', realName: 'Kelvin "El Amargue" Batista', nickname: 'El Amargue',
      category: 'problema_personal', dist: 'barrio', x: 18, z: -6, color: '#be123c',
      placeLabel: 'Esquina nocturna de Barrio Sur',
      appearance: {
        hours: [18, 2], weather: 'no_storm', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Toca su guitarra acústica de noche en Barrio Sur intentando superar un desamor y pagar su cuarto.'
      },
      identity: {
        personality: 'Romántico, dramático pero sincero, talentoso con la guitarra.',
        history: 'Guitarrista de bachata al que su pareja dejó tras meses sin trabajo estable.',
        occupation: 'Músico de bachata',
        motivation: 'Conseguir un toque real en Costa Dorada o el Club Neón en vez de quedarse lamentándose.',
        problemOrDesire: 'Necesita llevar su propuesta musical (o confirmar horario) frente al Hotel Sol Dorado o el Club Neón.',
        weaknesses: 'Se hunde en el desamor y pierde oportunidades.',
        routine: 'Toca de noche en Barrio Sur de 18:00 a 02:00.',
        relationships: ['Camila, hotel', 'DJ Merengue'],
        speechStyle: 'Sentimental, mete frases de bachata en medio de la charla.',
        postMeetingBehavior: 'Si lo ayudas a conseguir la audición, toca canciones alegres al volver a verlo.'
      },
      resources: { funds: 10, items: [], services: ['serenata'] },
      objective: {
        type: 'investigation_clues',
        summary: 'Preguntar/verificar disponibilidad de música en vivo en Club Nocturno Neón Cero (Distrito Central) o Hotel Sol Dorado y volver con Kelvin.',
        clues: [
          { id: 'club_neon_puerta', label: 'Verificar cartelera nocturna en Club Nocturno Neón Cero', x: -15, z: -98 }
        ]
      },
      narrative: {
        rumor: 'De noche en Barrio Sur se oye una guitarra de bachata buenísima: es Kelvin, que perdió su último contrato.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un guitarrista sentado en un escalón afina cuerdas viejas cantando bajito.',
        presentation: '«Ella me dejó por uno con inversor y planta... Soy Kelvin. No es solo el desamor, es que no consigo un toque fijo.»',
        trigger: 'Le da vergüenza presentarse en el Club Neón sin saber si buscan músico en vivo; te pide verificar la cartelera por él.',
        investigateText: 'Al escucharlo tocar veinte segundos confirmas que tiene talento real de escenario.',
        negotiateText: 'Si le traes el dato real del Club Neón, te paga $10 de su primer toque o te dedica una canción que levanta tu ánimo.',
        partialText: 'Lo animas a seguir practicando (+ánimo y confianza).',
        rejectText: '«Está bien, hermano, seguiré tocándole a la luna.»',
        postponeText: '«Todas las noches ando por esta esquina con la guitarra.»',
        abandonText: '«Me ilusioné esperando saber del club...»',
        outcomes: {
          exito: 'Confirmaste horario de audición en Club Neón. Kelvin deja el amargue, prepara su repertorio y te agradece de corazón.',
          parcial: 'Le diste aliento sincero; decide buscar audición mañana.',
          fallo: 'Se cerró la convocatoria de la semana.'
        },
        reencounterHook: 'Si lo ayudaste, en el reencuentro te cuenta cómo le fue en su primer toque.'
      },
      rewards: {
        moneyMax: 10, rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['B', 'PLAYER_LIFE', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'chipeador_clandestino', name: 'DJ Bajo-Roto', realName: 'Héctor "Bajo-Roto" Nova', nickname: 'DJ Bajo-Roto',
      category: 'problema_personal', dist: 'barrio', x: 22, z: 26, color: '#9333ea',
      placeLabel: 'Esquina de sonido de Barrio Sur',
      appearance: {
        hours: [17, 1], weather: 'no_storm', baseProbability: 0.75, cooldownDays: 2,
        reasonToBeThere: 'Prueba un equipo de sonido modificado que tiene a los vecinos divididos por el volumen.'
      },
      identity: {
        personality: 'Apasionado del sonido, terco, pero escucha si le hablan con respeto.',
        history: 'Técnico de audio que armó su propio cajón de bajos pero recibió dos quejas vecinales por el ruido nocturno.',
        occupation: 'Técnico de sonido urbano',
        motivation: 'Sonar limpio sin que la policía le decomise los parlantes.',
        problemOrDesire: 'Necesita ayuda técnica (destornillador o cinta aislante) o mediación honesta para regular los bajos antes de que llamen a la patrulla.',
        weaknesses: 'Confunde volumen alto con calidad de sonido.',
        routine: 'Prueba equipos al caer la tarde en Barrio Sur.',
        relationships: ['MC A Capella', 'Vecina Carmen'],
        speechStyle: 'Habla alto, usa jerga de audio y chipeo.',
        postMeetingBehavior: 'Si lo ayudas a calibrar el volumen, los vecinos dejan de quejarse y él te respeta.'
      },
      resources: { funds: 12, items: [], services: ['ajuste_sonido'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle cinta aislante o destornillador (cinta_aislante / destornillador) para ajustar el crossover y evitar que distorsione.',
        requiredItemsAny: ['cinta_aislante', 'destornillador', 'multimetro'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'Los vecinos de Barrio Sur se quejan del bajo distorsionado de Héctor todas las tardes.',
        discoverySources: ['evento_observado', 'rumor', 'exploracion'],
        appearanceText: 'Un joven agachado junto a un cajón de parlantes golpea un cable que produce zumbido.',
        presentation: '«¡Klk! Soy DJ Bajo-Roto. El filtro está metiendo ruido y los vecinos ya me tienen amenazado con la policía.»',
        trigger: 'Si no aísla el cable y regula la ganancia hoy, le van a multar y quitar la planta.',
        investigateText: 'Al mirar la conexión ves el cable haciendo masa: el ruido molesto es distorsión técnica, no música.',
        negotiateText: 'Si le traes cinta aislante o herramienta, te da $10 de su ahorro y baja el volumen nocturno.',
        partialText: 'Lo convences de bajar el volumen por hoy mientras consigue cinta.',
        rejectText: '«Bueno, si viene la patrulla correré con el cajón.»',
        postponeText: '«Aquí sigo probando hasta la medianoche.»',
        abandonText: '«Terminaron poniéndome multa por la bulla.»',
        outcomes: {
          exito: 'Ajustaste el filtro; el sonido quedó limpio, los vecinos agradecen la paz y Héctor te paga $10.',
          parcial: 'Lograste que bajara el volumen esta noche (+reputación vecinal).',
          fallo: 'La patrulla intervino y hubo tensión en la cuadra.'
        },
        reencounterHook: 'Recuerda tu consejo técnico y ya no molesta a los vecinos de madrugada.'
      },
      rewards: {
        moneyMax: 10, rep: { g: 4 }, trustDelta: 16
      },
      systemsUsed: ['ITEMS', 'WORLD_NEXUS', 'NPC_MIND']
    }),

    char({
      id: 'brujo_patio', name: 'Papá Candelo', realName: 'Cándido "Papá Candelo" Mejía', nickname: 'Papá Candelo',
      category: 'problema_personal', dist: 'valle_verde', x: -66, z: -54, color: '#b45309',
      placeLabel: 'Patio de árboles en Valle Verde',
      appearance: {
        hours: [14, 22], weather: 'any', baseProbability: 0.72, cooldownDays: 3,
        reasonToBeThere: 'Atiende consultas tradicionales en su patio de Valle Verde entre hierbas y velones.'
      },
      identity: {
        personality: 'Enigmático, buen psicólogo intuitivo, respetuoso de las tradiciones.',
        history: 'Curandero tradicional que en realidad escucha los problemas de la gente y les ayuda a ordenar sus miedos.',
        occupation: 'Curandero y consejero tradicional',
        motivation: 'Ayudar a quien carga estrés sin estafar a nadie.',
        problemOrDesire: 'Necesita conseguir agua fresca y velones/pilas porque el apagón dejó su patio a oscuras para una reunión vecinal.',
        weaknesses: 'A veces la gente espera milagros en vez de hacerse responsable de sus actos.',
        routine: 'Está en su patio de Valle Verde en la tarde y primeras horas de la noche.',
        relationships: ['Doña Milagros Té', 'Compai Espuela'],
        speechStyle: 'Pausado, lleno de metáforas sobre la luz y el camino.',
        postMeetingBehavior: 'Te ofrece consejo lúcido y calma moral cuando pasas por momentos difíciles.'
      },
      resources: { funds: 0, items: ['posima_energia'], services: ['despojo_animo'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle agua potable (botella_agua) o pilas (pilas) a Cándido en Valle Verde para su reunión nocturna.',
        requiredItemsAny: ['botella_agua', 'pilas', 'agua'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En Valle Verde muchos visitan a Cándido cuando sienten que todo les sale mal en la isla.',
        discoverySources: ['rumor', 'exploracion'],
        appearanceText: 'Un hombre mayor organiza hojas aromáticas y un farol apagado bajo un árbol de Valle Verde.',
        presentation: '«Pasa sin miedo. Soy Cándido. La gente viene pidiendo despojos, pero la verdadera salación es andar sin cabeza fría.»',
        trigger: 'Su farol se quedó sin pilas y no tiene agua limpia para recibir a dos vecinos angustiados esta noche.',
        investigateText: 'Al hablarle descubres que no cobra tarifas abusivas ni promete magia falsa: solo escucha y aconseja.',
        negotiateText: 'Si le traes agua o pilas, te prepara una infusión vigorizante y levanta tu ánimo.',
        partialText: 'Te quedas conversando sobre tus metas en la isla (+ocio/ánimo).',
        rejectText: '«Camina derecho y la suerte te alcanza sola.»',
        postponeText: '«Mi patio está abierto todas las tardes.»',
        abandonText: '«Cada quien elige cuándo regresar.»',
        outcomes: {
          exito: 'Le trajiste lo necesario; Cándido agradece con una pócima de energía/ánimo y consejos lúcidos.',
          parcial: 'Tuvieron una charla honesta que despejó tu mente.',
          fallo: 'Tuvo que suspender la visita vecinal a oscuras.'
        },
        reencounterHook: 'Recuerda qué te preocupaba la primera vez y te pregunta cómo avanzaste.'
      },
      rewards: {
        moneyMax: 0, items: ['agua'], rep: { g: 3 }, trustDelta: 16
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'bailador_247', name: 'Sandy el Bailador', realName: 'Alexander "Sandy" Lora', nickname: 'El Dembowsero Eterno',
      category: 'problema_personal', dist: 'playa', x: 76, z: -54, color: '#e11d48',
      placeLabel: 'Paseo de Costa Dorada',
      appearance: {
        hours: [16, 2], weather: 'no_storm', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Baila sin parar frente al malecón intentando olvidar que perdió su trabajo en el hotel.'
      },
      identity: {
        personality: 'Alegre por fuera, agotado por dentro, muy buen bailarín.',
        history: 'Era animador turístico en Costa Dorada hasta que recortaron personal; usa el baile para no deprimirse.',
        occupation: 'Ex animador turístico y bailarín',
        motivation: 'Mantenerse en pie y volver a conseguir trabajo digno en la costa.',
        problemOrDesire: 'Lleva horas bailando sin hidratarse ni comer; necesita agua fría o comida ligera y alguien que le recuerde parar.',
        weaknesses: 'Evita hablar de sus problemas reales escondiéndose detrás de la fiesta.',
        routine: 'Baila en Costa Dorada desde la tarde hasta la madrugada.',
        relationships: ['Camila, hotel', 'DJ Merengue'],
        speechStyle: 'Rítmico, siempre bromeando hasta que baja la guardia.',
        postMeetingBehavior: 'Si lo ayudaste a descansar e hidratarse, busca trabajo en serio y te agradece.'
      },
      resources: { funds: 0, items: [], services: ['baile_ocio'] },
      objective: {
        type: 'item_delivery',
        summary: 'Llevarle agua fría (agua o coco) a Sandy para que descanse un minuto y conversar sobre volver a postularse en la costa.',
        requiredItemsAny: ['agua', 'botella_agua', 'coco', 'coco_fresco'],
        recipientSelf: true
      },
      narrative: {
        rumor: 'En el malecón de Costa Dorada hay un muchacho que lleva horas bailando sin parar bajo el calor.',
        discoverySources: ['evento_observado', 'exploracion', 'rumor'],
        appearanceText: 'Un joven suda a mares bailando junto a una bocina pequeña con paso cansado.',
        presentation: '«¡Dime to! Soy Sandy. Si paro de bailar me pongo a pensar en el alquiler, así que mejor sigo el ritmo.»',
        trigger: 'Está visiblemente deshidratado tras horas en la costa; necesita agua fría y un respiro real.',
        investigateText: 'Al parar la música un segundo te confiesa que lo despidieron del resort y le da pena volver a tocar puertas.',
        negotiateText: 'Le ofreces agua y le sugieres hablar con Camila en el Hotel Sol Dorado; te agradece de verdad.',
        partialText: 'Bailas dos minutos con él para subir el ánimo (+ocio/social).',
        rejectText: '«¡Dale, disfruta la playa por mí!»',
        postponeText: '«Aquí sigo moviendo los pies un rato más.»',
        abandonText: 'Se sienta agotado en el muro del malecón.',
        outcomes: {
          exito: 'Se hidrató, descansó y decidió retomar su búsqueda laboral. Ganas su amistad sincera y +ocio.',
          parcial: 'Compartieron un baile breve (+ocio y +social).',
          fallo: 'Siguió hasta marearse del agotamiento.'
        },
        reencounterHook: 'Si lo ayudaste, la próxima vez lo ves más descansado y enfocado.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND', 'LIFE']
    }),

    // =========================================================================
    // 10. ENCUENTROS RECURRENTES — Comerciantes con historia orgánica (6)
    // =========================================================================
    char({
      id: 'tigre_frio_frio', name: 'El Rey del Frío-Frío', realName: 'Marcos "Frío-Frío" Tejeda', nickname: 'El Rey del Frío-Frío',
      category: 'encuentro_recurrente', dist: 'ciudad', x: -24, z: -66, color: '#0ea5e9',
      placeLabel: 'Esquina soleada del Parque Cívico',
      appearance: {
        hours: [10, 18], weather: 'clear', baseProbability: 0.88, cooldownDays: 1,
        reasonToBeThere: 'Empuja su carrito de frío-frío por el Parque Cívico durante las horas de más sol.'
      },
      identity: {
        personality: 'Alegre, trabajador, orgullo por sus jarabes naturales de chinola y tamarindo.',
        history: 'Heredó el carrito de su padre y prepara sus propios siropes naturales cada mañana.',
        occupation: 'Vendedor ambulante de frío-frío',
        motivation: 'Mantener la tradición y ahorrar para un congelador propio en casa.',
        problemOrDesire: 'Vende frío-frío refrescante ($4) de forma habitual; cuando lo visitas varias veces te cuenta que los apagones le derriten el hielo.',
        weaknesses: 'En días de lluvia no vende nada.',
        routine: 'Está en Parque Cívico de 10:00 a 18:00 en días despejados.',
        relationships: ['El Mimo del Centro', 'Rosa Cayena'],
        speechStyle: 'Pregón clásico dominicano, amable y cercano.',
        postMeetingBehavior: 'Recuerda tus compras previas y te ofrece sabor especial con descuento.'
      },
      resources: { funds: 25, items: ['agua', 'refresco'], services: ['venta_frio_frio'], discountPct: 20 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Funciona como comerciante recurrente real (frío-frío/refresco $4) y desbloquea su historia personal al tratarlo en varios encuentros.',
        stock: [
          { itemId: 'agua', price: 2 },
          { itemId: 'refresco', price: 4 }
        ],
        storyTrigger: 'second_visit_or_blackout'
      },
      narrative: {
        rumor: 'Cuando aprieta el calor en Distrito Central, el carrito de Marcos en el Parque Cívico salva a cualquiera.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un vendedor raspa hielo con maestría detrás de un carrito azul brillante.',
        presentation: '«¡Frío-frío de chinola, frambuesa y limón! Soy Marcos. Pasa por tu vaso bien frío.»',
        trigger: 'No necesita inventarte una misión: vende bebida fría real, y cuando ganan confianza te cuenta cómo lidia con los apagones.',
        investigateText: 'Sus jarabes son artesanales y su precio ($4) refresca de verdad (+hambre/energía).',
        negotiateText: 'Si ya eres cliente habitual, te rebaja $1 o te da yapa.',
        partialText: 'Puedes solo saludarlo y preguntar por el clima del Centro.',
        rejectText: '«¡Cuando te dé el calorón, aquí está el hielo!»',
        postponeText: '«Hasta las seis estoy en la esquina del parque.»',
        abandonText: '«¡Cuídate del sol!»',
        outcomes: {
          exito: 'Transacción comercial real y vínculo vecinal creciente con Marcos.',
          parcial: 'Buena conversación cotidiana.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Recuerda que eres cliente frecuente y en días de apagón te cuenta sus apuros con la fábrica de hielo.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10,
        discount: 'Cliente frecuente de Marcos'
      },
      systemsUsed: ['ITEMS', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_aguacates', name: 'El Aguacatero', realName: 'Néstor "Aguacate" Frías', nickname: 'El Aguacatero',
      category: 'encuentro_recurrente', dist: 'lomas_oeste', x: -72, z: 16, color: '#65a30d',
      placeLabel: 'Esquina de Lomas del Oeste',
      appearance: {
        hours: [7, 15], weather: 'no_storm', baseProbability: 0.86, cooldownDays: 1,
        reasonToBeThere: 'Baja desde Valle Verde con sacos de aguacates y víveres frescos para vender en Lomas del Oeste.'
      },
      identity: {
        personality: 'Campechano, honesto con la madurez del producto, muy madrugador.',
        history: 'Agricultor pequeño que prefiere vender directo a los vecinos antes que regalar su cosecha a intermediarios.',
        occupation: 'Vendedor de víveres y aguacates',
        motivation: 'Vender su cosecha fresca el mismo día sin perder producto.',
        problemOrDesire: 'Vende víveres/mangú reales ($4-$5) habitualmente; en su segunda visita te cuenta los problemas de transporte desde Valle Verde.',
        weaknesses: 'No sabe usar aplicaciones bancarias y solo maneja efectivo.',
        routine: 'Está en Lomas del Oeste de 7:00 a 15:00.',
        relationships: ['Compai Espuela', 'Doña Milagros Té'],
        speechStyle: 'Pregón tradicional, siempre te elige el aguacate «pa\' hoy mismo».',
        postMeetingBehavior: 'Te aparta los mejores víveres cuando ya te conoce.'
      },
      resources: { funds: 20, items: ['mangu', 'coco'], services: ['venta_viveres'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Comerciante recurrente de víveres criollos reales ($4-$5) cuya historia de agricultor se abre al conocerlo.',
        stock: [
          { itemId: 'mangu', price: 4 },
          { itemId: 'coco', price: 5 }
        ],
        storyTrigger: 'second_visit'
      },
      narrative: {
        rumor: 'Por las mañanas en Lomas del Oeste baja Néstor con aguacates y víveres recién cortados de Valle Verde.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un vendedor organiza pilas de aguacates verdes y plátanos sobre un cajón de madera.',
        presentation: '«¡Aguacate mantequilla, maduro pa\' hoy mismo! Soy Néstor, recién bajado de Valle Verde.»',
        trigger: 'Ofrece víveres reales más frescos y económicos que en el centro; si conversas, te cuenta cómo las lluvias afectan los caminos.',
        investigateText: 'Los productos están frescos y el precio es justo directo del productor.',
        negotiateText: 'Si compras con frecuencia, te hace rebaja vecinal.',
        partialText: 'Conversan sobre precios del campo.',
        rejectText: '«¡A la orden mañana temprano!»',
        postponeText: '«Antes de las tres ya me voy recogiendo.»',
        abandonText: '«Buen día, vecino.»',
        outcomes: {
          exito: 'Compraste víveres reales directo al productor y fortaleciste tu red en el oeste.',
          parcial: 'Buen intercambio cotidiano.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te guarda mercancía fresca y te recomienda con otros vecinos de Valle Verde.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10
      },
      systemsUsed: ['ITEMS', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_agua_coco', name: 'El Machetero Feliz', realName: 'Braulio "Coco" Paredes', nickname: 'El Machetero Feliz',
      category: 'encuentro_recurrente', dist: 'playa', x: 84, z: -88, color: '#16a34a',
      placeLabel: 'Esquina de palmeras de Costa Dorada',
      appearance: {
        hours: [8, 18], weather: 'no_storm', baseProbability: 0.88, cooldownDays: 1,
        reasonToBeThere: 'Corta cocos fríos en su carretilla junto a la playa de Costa Dorada.'
      },
      identity: {
        personality: 'Sonriente, hábil con el machete, gran conocedor de la costa.',
        history: 'Lleva doce años vendiendo agua de coco fría en Costa Dorada y conoce a todos los hoteleros y pescadores.',
        occupation: 'Coquero ambulante',
        motivation: 'Mantener su puesto limpio y ahorrar para mejorar su vivienda.',
        problemOrDesire: 'Comerciante recurrente de coco frío real ($4-$5); tras ganar confianza te cuenta sobre los precios abusivos de los permisos costeros.',
        weaknesses: 'A veces trabaja bajo el sol extremo sin descanso.',
        routine: 'Está en Costa Dorada de 8:00 a 18:00.',
        relationships: ['Maestro Harina', 'Músculo Costero'],
        speechStyle: 'Alegre, cortés, pregona con ritmo.',
        postMeetingBehavior: 'Te prepara el coco con masa tierna y te pasa rumores de la costa.'
      },
      resources: { funds: 22, items: ['coco_fresco', 'coco'], services: ['venta_coco'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Vendedor recurrente de agua de coco real ($4-$5) con historia progresiva sobre la vida costera.',
        stock: [
          { itemId: 'coco_fresco', price: 4 },
          { itemId: 'coco', price: 6 }
        ],
        storyTrigger: 'second_visit'
      },
      narrative: {
        rumor: 'Junto a las palmeras de Costa Dorada hay un coquero que vende agua de coco helada más barata que el resort.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un coquero pela un coco verde en tres cortes precisos sobre su carretilla.',
        presentation: '«¡Agua de coco fría que revive al más cansado! Soy Braulio, a la orden en la costa.»',
        trigger: 'Vende agua de coco real que recupera hambre y energía; cuando vuelves varias veces te confía cómo se organizan los vendedores de playa.',
        investigateText: 'Los cocos están en hielo limpio y el precio es menor al de los locales turísticos.',
        negotiateText: 'A clientes fieles les deja el coco fresco en $3.',
        partialText: 'Charlan sobre el movimiento turístico del día.',
        rejectText: '«¡Cuando te apriete la sed en la playa, aquí estoy!»',
        postponeText: '«Hasta que caiga la tarde me encuentras aquí.»',
        abandonText: '«¡Disfruta la brisa!»',
        outcomes: {
          exito: 'Compraste coco real refrescante y ganaste un amigo en Costa Dorada.',
          parcial: 'Charla cordial en la playa.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te comparte rumores de Costa Dorada y te guarda cocos helados.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10
      },
      systemsUsed: ['ITEMS', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'maestro_sancocho', name: 'Chef Caldo', realName: 'Modesto "Chef Caldo" Guzmán', nickname: 'Chef Caldo',
      category: 'encuentro_recurrente', dist: 'ensanche_sur', x: -24, z: 84, color: '#ea580c',
      placeLabel: 'Fogón callejero de Ensanche Sur',
      appearance: {
        hours: [11, 16], weather: 'any', baseProbability: 0.85, cooldownDays: 1,
        reasonToBeThere: 'Sirve sancocho y comida criolla caliente al mediodía para trabajadores del sur, incluso bajo lluvia.'
      },
      identity: {
        personality: 'Cálido, orgulloso de su sazón, estricto con la higiene de su caldero.',
        history: 'Ex cocinero de comedor obrero que montó su propio caldero comunitario en Ensanche Sur.',
        occupation: 'Cocinero de comida criolla',
        motivation: 'Servir comida de verdad que rinda a los trabajadores por precio justo.',
        problemOrDesire: 'Vende plato criollo/obrero real ($6-$8); en días de lluvia o tras varias visitas te comparte recetas y datos del sur.',
        weaknesses: 'No perdona a quien critica el sancocho con calor.',
        routine: 'Sirve almuerzos en Ensanche Sur de 11:00 a 16:00.',
        relationships: ['Doña Mela', 'Doña Aleluya'],
        speechStyle: 'Enérgico, habla con orgullo culinario.',
        postMeetingBehavior: 'Te sirve porción generosa y te reconoce como comensal de confianza.'
      },
      resources: { funds: 25, items: ['plato_criollo', 'plato_obrero_sur'], services: ['venta_almuerzo'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Comedor callejero recurrente de platos criollos reales ($6-$8) con historia que crece con las visitas.',
        stock: [
          { itemId: 'plato_criollo', price: 6 },
          { itemId: 'plato_obrero_sur', price: 8 }
        ],
        storyTrigger: 'rain_or_second_visit'
      },
      narrative: {
        rumor: 'Al mediodía en Ensanche Sur el olor a sancocho de Modesto reúne a todos los obreros del sector.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un cocinero remueve un caldero humeante bajo una carpa pequeña en Ensanche Sur.',
        presentation: '«¡Un sancocho a 35 grados es lo que da fuerza de verdad! Soy Modesto, pasa por tu plato caliente.»',
        trigger: 'Funciona como cocinero real con platos nutritivos; si vuelves en lluvia te cuenta cómo empezó el fogón.',
        investigateText: 'Todo está limpio, humeante y a precio obrero real.',
        negotiateText: 'Si andas corto de dinero pero tienes buena fama en el sur, te ajusta el plato a $5.',
        partialText: 'Conversan sobre cocina criolla.',
        rejectText: '«¡Cuando te suene la barriga al mediodía, ya sabes!»',
        postponeText: '«Sirvo hasta las cuatro o hasta que raspe el caldero.»',
        abandonText: '«¡Buen provecho cuando comas!»',
        outcomes: {
          exito: 'Comida criolla real adquirida y relación establecida en Ensanche Sur.',
          parcial: 'Buena charla culinaria.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te guarda porción buena incluso cuando queda poco en el caldero.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10
      },
      systemsUsed: ['ITEMS', 'S.h', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_yaniqueque', name: 'Maestro Harina', realName: 'Julio "Harina" Rosario', nickname: 'Maestro Harina',
      category: 'encuentro_recurrente', dist: 'playa', x: 90, z: -52, color: '#f59e0b',
      placeLabel: 'Puesto playero de Costa Dorada',
      appearance: {
        hours: [12, 21], weather: 'no_storm', baseProbability: 0.86, cooldownDays: 1,
        reasonToBeThere: 'Estira masa y fríe yaniqueques crujientes junto a la playa de Costa Dorada.'
      },
      identity: {
        personality: 'Tranquilo, bromista, manos rápidas con el rodillo.',
        history: 'Aprendió el oficio de su madre en Boca Chica y trajo la receta a Costa Dorada.',
        occupation: 'Vendedor de yaniqueques',
        motivation: 'Sostener a su familia con meriendas económicas en la playa.',
        problemOrDesire: 'Vende frituras/yaniqueques reales ($3-$4) de forma recurrente; tras conocerte te cuenta historias viejas de la costa.',
        weaknesses: 'A veces se le acaba la harina temprano los fines de semana.',
        routine: 'Está en Costa Dorada de 12:00 a 21:00.',
        relationships: ['El Machetero Feliz', 'DJ Merengue'],
        speechStyle: 'Alegre, costero, siempre ofrece sal y limón.',
        postMeetingBehavior: 'Te recibe con yaniqueque recién sacado y charla de playa.'
      },
      resources: { funds: 18, items: ['fritura', 'empanada'], services: ['venta_yaniqueque'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Vendedor playero recurrente de frituras/yaniqueques reales ($3-$4).',
        stock: [
          { itemId: 'fritura', price: 3 },
          { itemId: 'empanada', price: 4 }
        ],
        storyTrigger: 'second_visit'
      },
      narrative: {
        rumor: 'Al borde de la playa en Costa Dorada, Julio hace yaniqueques crujientes más grandes que un plato.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un vendedor estira discos finos de masa sobre una mesa enharinada junto al paseo costero.',
        presentation: '«¡Yaniqueque crujiente recién salido del aceite! Soy Julio, Maestro Harina.»',
        trigger: 'Vende merienda costera real; sin misiones artificiales, solo comercio vivo y conversación que evoluciona.',
        investigateText: 'Aceite limpio y masa fresca hecha al momento.',
        negotiateText: 'A clientes conocidos les añade un extra.',
        partialText: 'Conversan mirando las olas.',
        rejectText: '«¡A la orden cuando te dé hambre de playa!»',
        postponeText: '«Hasta las nueve estoy friendo.»',
        abandonText: '«¡Pasa buena tarde!»',
        outcomes: {
          exito: 'Merienda real adquirida y trato cercano con Julio.',
          parcial: 'Buen saludo en la playa.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te saluda como cliente de la casa.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10
      },
      systemsUsed: ['ITEMS', 'S.h', 'S.m', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_chicharron', name: 'Chicharrón Caliente', realName: 'Félix "Chicharrón" Morillo', nickname: 'Chicharrón Caliente',
      category: 'encuentro_recurrente', dist: 'lomas_oeste', x: -108, z: 22, color: '#b45309',
      placeLabel: 'Esquina de Lomas del Oeste',
      appearance: {
        hours: [12, 20], weather: 'no_storm', baseProbability: 0.84, cooldownDays: 1,
        reasonToBeThere: 'Monta su paila de chicharrón con yuca y limón en Lomas del Oeste desde el mediodía.'
      },
      identity: {
        personality: 'Ruidoso de buena manera, generoso con la prueba, orgulloso de su sazón.',
        history: 'Dejó una fábrica del sur para trabajar por su cuenta vendiendo comida tradicional en el oeste.',
        occupation: 'Vendedor de chicharrón y yuca',
        motivation: 'Hacer famoso su puesto sin perder la calidad.',
        problemOrDesire: 'Vende comida criolla/fritura real ($5-$7) de forma recurrente; con confianza te cuenta por qué dejó la fábrica.',
        weaknesses: 'Trabaja demasiado cerca del humo sin descansar.',
        routine: 'Está en Lomas del Oeste de 12:00 a 20:00.',
        relationships: ['El Aguacatero', 'El Pastor Urbano'],
        speechStyle: 'Fuerte, cordial, siempre ofrece un trocito de prueba.',
        postMeetingBehavior: 'Te saluda como compadre y te da buena porción.'
      },
      resources: { funds: 24, items: ['fritura', 'chimi'], services: ['venta_chicharron'], discountPct: 15 },
      objective: {
        type: 'recurring_merchant',
        summary: 'Vendedor recurrente de chicharrón y frituras reales ($5-$7) en Lomas del Oeste.',
        stock: [
          { itemId: 'fritura', price: 5 },
          { itemId: 'chimi', price: 7 }
        ],
        storyTrigger: 'second_visit'
      },
      narrative: {
        rumor: 'En la salida de Lomas del Oeste huele a chicharrón crujiente con limón todas las tardes.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un vendedor pica chicharrón crujiente sobre un tronco de madera con limones partidos.',
        presentation: '«¡Chicharrón crujiente con yuca y limón! Soy Félix, ven que esto acaba de salir.»',
        trigger: 'Ofrece comida real contundente; si vuelves y conversas te comparte su historia dejando la zona industrial.',
        investigateText: 'Porción abundante y buen precio en el oeste.',
        negotiateText: 'Con confianza te rebaja $1 en el combo.',
        partialText: 'Charlan sobre la vida en Lomas del Oeste.',
        rejectText: '«¡Cuando te entre el hambre seria, aquí te espero!»',
        postponeText: '«Hasta las ocho estoy aquí con la paila.»',
        abandonText: '«¡Cuídate en el camino!»',
        outcomes: {
          exito: 'Compraste comida real y estableciste relación con Félix.',
          parcial: 'Charla cordial en el oeste.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te reconoce y te cuenta novedades del oeste.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 10
      },
      systemsUsed: ['ITEMS', 'S.h', 'S.m', 'NPC_MIND']
    }),

    // =========================================================================
    // 11. HISTORIAS POR CAPÍTULOS (5)
    // =========================================================================
    char({
      id: 'filosofo_esquina', name: 'Don Ramón, el Filósofo', realName: 'Ramón "El Filósofo" Ventura', nickname: 'El Filósofo de la Esquina',
      category: 'historia_capitulos', dist: 'barrio', x: -8, z: 12, color: '#0284c7',
      placeLabel: 'Esquina tranquila de Barrio Sur',
      appearance: {
        hours: [14, 22], weather: 'no_storm', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Observa el paso del barrio sentado con su cuaderno de ensayos sobre la vida cotidiana.'
      },
      identity: {
        personality: 'Lúcido, irónico, profundo sin ser pretencioso.',
        history: 'Ex bibliotecario que escribe crónicas sobre cómo sobreviven los barrios de Isla Cero.',
        occupation: 'Escritor de crónicas urbanas',
        motivation: 'Terminar un libro honesto sobre la gente común de Isla Cero.',
        problemOrDesire: 'Historia en 2 capítulos: Cap. 1 necesita recopilar una observación real de otro distrito; Cap. 2 busca entregar su manuscrito a Sofía.',
        weaknesses: 'Duda de que alguien quiera leer historias sobre gente normal.',
        routine: 'Está en Barrio Sur de 14:00 a 22:00.',
        relationships: ['Sofía, periodista', 'Don Cholo', 'Doña Rosa'],
        speechStyle: 'Aforismos claros mezclados con lenguaje dominicano.',
        postMeetingBehavior: 'Recuerda tus reflexiones y avanza al Capítulo 2 en el siguiente encuentro.'
      },
      resources: { funds: 10, items: [], contacts: ['Sofía, periodista'] },
      objective: {
        type: 'chapter_arc',
        summary: 'Cap. 1: Observar la vida del Puerto o Distrito Central y traerle un testimonio real. Cap. 2: Llevarle un café y validar la publicación con Sofía.',
        clues: [
          { id: 'observacion_centro', label: 'Observar el pulso laboral en Distrito Central', x: -16, z: -66 }
        ],
        chapter2Item: 'cafe_taza'
      },
      narrative: {
        rumor: 'En Barrio Sur dicen que Don Ramón escribe un cuaderno sobre las historias reales de la isla.',
        discoverySources: ['exploracion', 'conversacion', 'rumor'],
        appearanceText: 'Un hombre con lentes finos escribe en un cuaderno gastado mirando pasar a los vecinos.',
        presentation: '«¡Dime to! Soy Ramón. La vida en la isla es como una Gobernador: si la dejas calentarse en el olvido, pierde el sentido.»',
        trigger: 'Está cerrando el primer capítulo de sus crónicas y quiere un testimonio directo de cómo se vive hoy en el Distrito Central.',
        investigateText: 'Al hojear su cuaderno ves retratos hermosos y reales de obreros, vendedores y vecinos.',
        negotiateText: 'No paga grandes sumas, pero promete incluir tu visión y presentarte ante Sofía cuando publiquen.',
        partialText: 'Le compartes una reflexión propia sobre tu llegada a Isla Cero.',
        rejectText: '«Cada quien camina su propio capítulo.»',
        postponeText: '«Vuelve cuando hayas caminado un poco más la ciudad.»',
        abandonText: '«Las historias a medias se pierden rápido.»',
        outcomes: {
          exito: 'Capítulo completado: tu observación enriqueció la crónica de Don Ramón y abre el siguiente capítulo en el reencuentro.',
          parcial: 'Le diste una buena idea para sus notas.',
          fallo: 'El capítulo quedó inconcluso.'
        },
        reencounterHook: 'Al volver a verlo desbloquea el Capítulo 2: preparar la publicación con Sofía.',
        chapters: [
          { num: 1, title: 'Cap. 1: El pulso de la calle', goal: 'Observar Distrito Central y traer testimonio real.' },
          { num: 2, title: 'Cap. 2: Tinta y café', goal: 'Compartir un café cargado y cerrar la edición para Sofía.' }
        ]
      },
      rewards: {
        moneyMax: 0, rep: { g: 5, m: 2 }, trustDelta: 20,
        contactUnlock: 'Sofía, periodista'
      },
      systemsUsed: ['ITEMS', 'S.news', 'NPC_MIND', 'LIFE']
    }),

    char({
      id: 'poeta_semaforo', name: 'Lucía "Verso del Cruce"', realName: 'Lucía "Verso" Morales', nickname: 'Verso del Cruce',
      category: 'historia_capitulos', dist: 'ciudad', x: 4, z: -74, color: '#f43f5e',
      placeLabel: 'Esquina peatonal del semáforo central',
      appearance: {
        hours: [11, 19], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Recita poesía urbana en las pausas del semáforo central y reparte fanzines hechos a mano.'
      },
      identity: {
        personality: 'Sensible, valiente, decidida a abrir un espacio cultural.',
        history: 'Maestra joven que perdió horas de clase por recortes y recita en los cruces para financiar un taller juvenil.',
        occupation: 'Poeta urbana y docente',
        motivation: 'Montar una lectura abierta en el Parque Cívico sin que la desalojen.',
        problemOrDesire: 'Cap. 1: Verificar el permiso o ambiente en la Plaza Cívica. Cap. 2: Reunir apoyo vecinal para su recital.',
        weaknesses: 'Se desanima cuando los conductores le tocan bocina sin escuchar.',
        routine: 'Recita en el cruce central de 11:00 a 19:00 en días secos.',
        relationships: ['El Mimo del Centro', 'Don Ramón, el Filósofo'],
        speechStyle: 'Cadenciosa, clara, apasionada.',
        postMeetingBehavior: 'Recuerda tu apoyo y en el Capítulo 2 te invita a su recital comunitario.'
      },
      resources: { funds: 0, items: [], services: ['fanzine_cultural'] },
      objective: {
        type: 'chapter_arc',
        summary: 'Cap. 1: Revisar el espacio del Parque Cívico para su lectura abierta. Cap. 2: Llevarle agua fría antes del recital.',
        clues: [
          { id: 'espacio_recital', label: 'Verificar espacio despejado en el Parque Cívico', x: -20, z: -64 }
        ],
        chapter2Item: 'agua'
      },
      narrative: {
        rumor: 'En el semáforo del Distrito Central una joven recita versos dominicanos mientras esperan la luz verde.',
        discoverySources: ['exploracion', 'rumor', 'evento_observado'],
        appearanceText: 'Una joven con libreta roja recita con voz firme desde la acera junto al cruce.',
        presentation: '«¡Él no es loco pa\' cruzarse en rojo mientras digo mi verso! Soy Lucía. Estoy preparando una lectura abierta en el parque.»',
        trigger: 'Quiere saber si el Parque Cívico está tranquilo hoy para montar su primera lectura sin ser molestada.',
        investigateText: 'Sus fanzines están cosidos a mano con poemas sobre la vida en Isla Cero: un proyecto cultural genuino.',
        negotiateText: 'No pide dinero; solo que le confirmes el espacio y, si te gusta, apoyar su lectura.',
        partialText: 'Te quedas escuchando un poema completo (+ocio y confianza).',
        rejectText: '«Gracias por al menos frenar un segundo.»',
        postponeText: '«Aquí recito hasta que baje el sol.»',
        abandonText: '«Tendré que ir a mirar el parque yo misma.»',
        outcomes: {
          exito: 'Confirmaste el lugar para su recital; Lucía prepara el Capítulo 2 y sube tu prestigio cultural.',
          parcial: 'Escuchaste su verso y le diste ánimo (+ocio).',
          fallo: 'El horario pasó sin poder organizar la lectura.'
        },
        reencounterHook: 'Al volver a verla ya está preparando el recital del Capítulo 2.',
        chapters: [
          { num: 1, title: 'Cap. 1: Versos en la esquina', goal: 'Verificar espacio tranquilo en el Parque Cívico.' },
          { num: 2, title: 'Cap. 2: Micrófono abierto', goal: 'Llevar agua fresca y apoyar el recital comunitario.' }
        ]
      },
      rewards: {
        moneyMax: 0, rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'influencer_barrio', name: 'El Vloguero Cero', realName: 'Dante "Vlog" Figueroa', nickname: 'El Vloguero Cero',
      category: 'historia_capitulos', dist: 'ciudad', x: 12, z: -62, color: '#ec4899',
      placeLabel: 'Esquina céntrica del Distrito Central',
      appearance: {
        hours: [12, 21], weather: 'no_storm', baseProbability: 0.76, cooldownDays: 2,
        reasonToBeThere: 'Graba entrevistas callejeras sobre la vida real en Isla Cero con su estabilizador de teléfono.'
      },
      identity: {
        personality: 'Carismático, curioso, al principio superficial pero capaz de crecer.',
        history: 'Empezó haciendo videos de bromas, pero sus seguidores ahora le piden reportajes reales de los barrios.',
        occupation: 'Creador de contenido urbano',
        motivation: 'Hacer un mini documental honesto que le dé voz a la gente trabajadora.',
        problemOrDesire: 'Cap. 1: Entrevista y recorrido real por una zona viva. Cap. 2: Grabar un segundo segmento tras ver tu progreso en la isla.',
        weaknesses: 'A veces busca clics fáciles antes que profundidad.',
        routine: 'Graba en Distrito Central de 12:00 a 21:00.',
        relationships: ['MC A Capella', 'Sofía, periodista'],
        speechStyle: 'Dinámico, habla como si siempre hubiera cámara encendida.',
        postMeetingBehavior: 'Publica tu entrevista en Cero-Net y vuelve a buscarte para el Capítulo 2.'
      },
      resources: { funds: 12, items: [], contacts: ['Sofía, periodista'] },
      objective: {
        type: 'chapter_arc',
        summary: 'Cap. 1: Acompañarlo a documentar la Plaza Cívica y dar una entrevista honesta. Cap. 2: Mostrarle un avance real (negocio, empleo o reputación).',
        clues: [
          { id: 'toma_plaza_vlog', label: 'Grabar toma documental frente a la Plaza Cívica', x: -16, z: -64 }
        ],
        chapter2Item: 'cafe_taza'
      },
      narrative: {
        rumor: 'En Cero-Net están buscando vecinos reales para salir en el canal callejero de Dante.',
        discoverySources: ['cerotel', 'noticias', 'recomendacion', 'exploracion'],
        appearanceText: 'Un joven con micrófono de solapa y teléfono en trípode busca a quién entrevistar.',
        presentation: '«¡Klk mi gente! Soy Dante, El Vloguero Cero. Estoy cansado de videos falsos: quiero grabar a alguien que de verdad se la busca aquí.»',
        trigger: 'Te pide ir hasta la Plaza Cívica para una toma documental real y responder con honestidad cómo se vive en la isla.',
        investigateText: 'Al ver su canal notas que tiene audiencia real en Isla Cero: lo que digas influirá en tu reputación.',
        negotiateText: 'Si la entrevista es seria y constructiva, te acredita en pantalla y sube tu fama vecinal y comercial.',
        partialText: 'Le das una frase corta de paso sin hacer el recorrido.',
        rejectText: '«Todo bien, respeto a quien prefiere perfil bajo.»',
        postponeText: '«Cuando quieras salir en cámara, me encuentras por el Centro.»',
        abandonText: '«Me dejaste con la cámara encendida hablando solo.»',
        outcomes: {
          exito: 'El clip se volvió popular en Cero-Net (+reputación real y noticia). Abre Capítulo 2 en el reencuentro.',
          parcial: 'Saliste brevemente en su transmisión (+algo de visibilidad).',
          fallo: 'La toma quedó vacía y sin impacto.'
        },
        reencounterHook: 'Vuelve a buscarte para grabar la segunda parte viendo cómo cambió tu vida.',
        chapters: [
          { num: 1, title: 'Cap. 1: La voz de la calle', goal: 'Grabar entrevista documental en la Plaza Cívica.' },
          { num: 2, title: 'Cap. 2: ¿Cómo sigue la historia?', goal: 'Compartir un café y actualizar el documental.' }
        ]
      },
      rewards: {
        moneyMax: 0, rep: { g: 4, m: 3 }, trustDelta: 16
      },
      systemsUsed: ['S.news', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'pintor_malecon', name: 'Brocha Caribeña', realName: 'Mateo "Brocha" Almonte', nickname: 'Brocha Caribeña',
      category: 'historia_capitulos', dist: 'bahia_norte', x: 58, z: -158, color: '#ec4899',
      placeLabel: 'Paseo de Bahía Esmeralda',
      appearance: {
        hours: [9, 18], weather: 'clear', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Pinta acuarelas del mar y retratos rápidos en Bahía Esmeralda aprovechando la luz limpia.'
      },
      identity: {
        personality: 'Apacible, observador, perfeccionista con los colores.',
        history: 'Pintor autodidacta que prepara una pequeña exposición al aire libre sobre los 12 distritos.',
        occupation: 'Pintor callejero',
        motivation: 'Completar su serie de paisajes y ganar reconocimiento sin venderse barato.',
        problemOrDesire: 'Cap. 1: Observar el encuadre del muelle norte para su lienzo. Cap. 2: Conseguir agua limpia para sus acuarelas.',
        weaknesses: 'Se olvida de comer cuando está pintando.',
        routine: 'Pinta en Bahía Esmeralda de 9:00 a 18:00 en días despejados.',
        relationships: ['Capitán Marea', 'Click del Caribe'],
        speechStyle: 'Suave, describe personas usando colores y luces.',
        postMeetingBehavior: 'Te retrata gratis si lo ayudaste y avanza al Capítulo 2 de su exposición.'
      },
      resources: { funds: 10, items: ['artesania'], services: ['retrato'] },
      objective: {
        type: 'chapter_arc',
        summary: 'Cap. 1: Confirmar la vista del muelle de Bahía Norte para su serie. Cap. 2: Llevarle agua potable (botella_agua) para sus acuarelas.',
        clues: [
          { id: 'vista_bahia_pintor', label: 'Observar reflejo del mar en el muelle norte', x: 74, z: -144 }
        ],
        chapter2Item: 'botella_agua'
      },
      narrative: {
        rumor: 'En Bahía Esmeralda hay un pintor preparando una serie de cuadros sobre el Caribe y la vida isleña.',
        discoverySources: ['exploracion', 'rumor', 'recomendacion'],
        appearanceText: 'Un pintor con delantal manchado de azul turquesa trabaja frente a un caballete de madera.',
        presentation: '«¡Buenos días! Soy Mateo, Brocha Caribeña. Estoy pintando la luz de Bahía Esmeralda antes de que cambie la temporada.»',
        trigger: 'Quiere comprobar cómo cae la luz junto al muelle de los pescadores antes de mover su caballete pesado.',
        investigateText: 'Sus cuadros son genuinamente hermosos; trabaja con materiales modestos pero gran oficio.',
        negotiateText: 'Si lo ayudas con la serie, te regala una pieza artesanal o te hace un retrato que levanta tu ánimo.',
        partialText: 'Le compras un boceto rápido ($8) para apoyar su arte.',
        rejectText: '«No pasa nada, el mar siempre espera.»',
        postponeText: '«Mientras haya sol claro, aquí pinto en la bahía.»',
        abandonText: '«Bueno, tocará cargar el caballete yo solo.»',
        outcomes: {
          exito: 'Ayudaste a definir su serie en Bahía Esmeralda; Mateo te regala una artesanía real y prepara el Capítulo 2.',
          parcial: 'Apoyaste su trabajo artístico (+ocio y confianza).',
          fallo: 'Cambió la luz antes de poder pintar.'
        },
        reencounterHook: 'En el Capítulo 2 te muestra el cuadro avanzado y te pide agua limpia para terminar las acuarelas.',
        chapters: [
          { num: 1, title: 'Cap. 1: La luz del muelle', goal: 'Revisar el ángulo del muelle norte.' },
          { num: 2, title: 'Cap. 2: Acuarelas limpias', goal: 'Llevar agua potable para cerrar la exposición.' }
        ]
      },
      rewards: {
        moneyMax: 0, items: ['artesania'], rep: { g: 3, m: 2 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'coleccionista_vinilos', name: 'DJ Merengue', realName: 'Rafa "Vinilo" Cedeño', nickname: 'DJ Merengue',
      category: 'historia_capitulos', dist: 'playa', x: 68, z: -96, color: '#d946ef',
      placeLabel: 'Terraza abierta de Costa Dorada',
      appearance: {
        hours: [16, 23], weather: 'no_storm', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Pone discos de merengue clásico en vinilo al atardecer frente al mar.'
      },
      identity: {
        personality: 'Melómano, caballeroso, defensor de la música clásica caribeña.',
        history: 'Conservó más de 400 vinilos de merengue y son en cajas herméticas tras el huracán del 2034.',
        occupation: 'Coleccionista y selector musical',
        motivation: 'Que las nuevas generaciones no olviden el merengue clásico de orquesta.',
        problemOrDesire: 'Cap. 1: Buscar referencia de un viejo disco cerca del Hotel/Malecón. Cap. 2: Traer pilas para su preamplificador portátil.',
        weaknesses: 'No presta sus vinilos ni a su sombra.',
        routine: 'Pone música al caer la tarde en Costa Dorada.',
        relationships: ['El Amargue', 'Sandy el Bailador'],
        speechStyle: 'Elegante, nostálgico, siempre marca el compás con la mano.',
        postMeetingBehavior: 'Recuerda tu gusto musical y avanza al Capítulo 2 en el reencuentro.'
      },
      resources: { funds: 0, items: [], services: ['sesion_merengue'] },
      objective: {
        type: 'chapter_arc',
        summary: 'Cap. 1: Verificar el ambiente del Paseo Costero para una noche de vinilos. Cap. 2: Traer pilas AA (pilas) para su consola portátil.',
        clues: [
          { id: 'paseo_merengue', label: 'Revisar espacio del Paseo Costero para la sesión', x: 88, z: -68 }
        ],
        chapter2Item: 'pilas'
      },
      narrative: {
        rumor: 'Al atardecer en Costa Dorada se escucha merengue clásico en vinilo de verdad: es Rafa Cedeño.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre limpia suavemente un disco de vinilo negro junto a un tocadiscos portátil.',
        presentation: '«¡Qué clase de brisa! Soy Rafa, DJ Merengue. Nada como un merengue clásico bien sonado frente al Caribe.»',
        trigger: 'Quiere armar una sesión abierta en el Paseo Costero pero primero necesita saber si el paseo está despejado hoy.',
        investigateText: 'Al mirar su caja de discos ves ediciones reales de colección cuidadas como tesoro.',
        negotiateText: 'Te invita a disfrutar la sesión gratis (+ocio/energía) si le ayudas a preparar el espacio.',
        partialText: 'Te quedas escuchando un tema clásico (+ocio).',
        rejectText: '«Cuando quieras escuchar música con alma, ya sabes dónde sueno.»',
        postponeText: '«Todos los atardeceres despejados pongo discos aquí.»',
        abandonText: '«Bueno, seguiré sonando para las palmeras.»',
        outcomes: {
          exito: 'La sesión en Costa Dorada fue un éxito (+ocio, +social, +reputación). Abre Capítulo 2 en el reencuentro.',
          parcial: 'Disfrutaste un tema clásico frente al mar (+ocio).',
          fallo: 'La noche cayó sin armar la sesión.'
        },
        reencounterHook: 'En el Capítulo 2 te pide pilas para su preamplificador y armar la noche grande.',
        chapters: [
          { num: 1, title: 'Cap. 1: Aguja y brisa', goal: 'Revisar el Paseo Costero para la sesión.' },
          { num: 2, title: 'Cap. 2: Noche de orquesta', goal: 'Llevar pilas AA para el preamplificador.' }
        ]
      },
      rewards: {
        moneyMax: 0, rep: { g: 4 }, trustDelta: 18
      },
      systemsUsed: ['ITEMS', 'PLAYER_LIFE', 'NPC_MIND']
    }),

    // =========================================================================
    // 12. ACONTECIMIENTOS AMBIENTALES (4)
    // =========================================================================
    char({
      id: 'vendedor_habichuelas', name: 'El Dulcero', realName: 'Pedro "Dulce" Almonte', nickname: 'El Dulcero',
      category: 'acontecimiento_ambiental', dist: 'barrio', x: -24, z: -26, color: '#b45309',
      placeLabel: 'Esquina tradicional de Barrio Sur',
      appearance: {
        hours: [14, 20], days: [0, 3, 5, 6], weather: 'no_storm', baseProbability: 0.8, cooldownDays: 2,
        reasonToBeThere: 'Sale ciertas tardes de la semana con su olla tradicional de habichuelas con dulce y galleticas.'
      },
      identity: {
        personality: 'Amable, tradicional, conversador pausado.',
        history: 'Mantiene la receta familiar de habichuelas con dulce que su abuela repartía en el barrio.',
        occupation: 'Dulcero tradicional',
        motivation: 'Compartir tradición gastronómica accesible en Barrio Sur.',
        problemOrDesire: 'Acontecimiento estacional de barrio: vende vasitos de habichuelas con dulce ($5) y reparte una muestra si estás cansado.',
        weaknesses: 'Solo prepara una olla y cuando se acaba recoge.',
        routine: 'Sale tardes selectas (miércoles, viernes, sábado, domingo) en Barrio Sur.',
        relationships: ['Doña Rosa', 'Don Colmadón'],
        speechStyle: 'Dulce, orgulloso de la canela y la batata.',
        postMeetingBehavior: 'Te saluda con cariño y te aparta galleticas extra.'
      },
      resources: { funds: 14, items: ['mangu'], services: ['postre_tradicional'] },
      objective: {
        type: 'recurring_merchant',
        summary: 'Encuentro ambiental tradicional: comprar postre criollo real ($5) o compartir conversación vecinal.',
        stock: [{ itemId: 'mangu', price: 5 }],
        storyTrigger: 'ambient'
      },
      narrative: {
        rumor: 'Algunas tardes en Barrio Sur pasa Pedro vendiendo habichuelas con dulce recién hechas con galleticas.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un dulcero destapa una olla tibia con olor a canela y clavo dulce en la acera.',
        presentation: '«¡Habichuelas con dulce con galleticas de leche! Soy Pedro, hoy salieron en su punto.»',
        trigger: 'Acontecimiento vivo del barrio: puedes comprar un vaso real ($5) para recuperar hambre y energía o charlar un rato.',
        investigateText: 'Olor auténtico a canela, batata y coco; precio justo.',
        negotiateText: 'Si tienes poca hambre o poco dinero, te ofrece una probadita cordial.',
        partialText: 'Disfrutas el aroma y conversas con los vecinos alrededor.',
        rejectText: '«¡Pa\' la próxima olla, vecino!»',
        postponeText: '«Hasta las ocho o hasta que se acabe la olla.»',
        abandonText: '«¡Buena tarde!»',
        outcomes: {
          exito: 'Disfrutaste el dulce tradicional (+hambre, +energía, +ocio).',
          parcial: 'Compartiste un buen momento ambiental en el barrio.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te reconoce en futuras tardes dulces en Barrio Sur.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 12
      },
      systemsUsed: ['ITEMS', 'S.h', 'S.e', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_mabi', name: 'El Rey del Mabí', realName: 'Isidro "Mabí" Cuevas', nickname: 'El Rey del Mabí',
      category: 'acontecimiento_ambiental', dist: 'valle_verde', x: -98, z: -86, color: '#92400e',
      placeLabel: 'Sombra de árboles de Valle Verde',
      appearance: {
        hours: [10, 17], weather: 'clear', baseProbability: 0.82, cooldownDays: 2,
        reasonToBeThere: 'Fermenta mabí artesanal de bejuco indio y lo sirve helado en los días calurosos de Valle Verde.'
      },
      identity: {
        personality: 'Tranquilo, conocedor de hierbas y raíces, hospitalario.',
        history: 'Heredó la técnica de fermentación artesanal de mabí de su familia en el sur.',
        occupation: 'Elaborador artesanal de mabí',
        motivation: 'Preservar una bebida criolla refrescante frente a los refrescos industriales.',
        problemOrDesire: 'Sirve mabí helado ($4) en días soleados y comparte conocimientos sobre plantas locales.',
        weaknesses: 'Si hace mal tiempo la fermentación se retrasa.',
        routine: 'Está en Valle Verde de 10:00 a 17:00 en días despejados.',
        relationships: ['Doña Milagros Té', 'Compai Espuela'],
        speechStyle: 'Pausado, didáctico, amable.',
        postMeetingBehavior: 'Te recibe siempre con vaso frío y conversación sosegada.'
      },
      resources: { funds: 12, items: ['refresco', 'agua'], services: ['bebida_mabi'] },
      objective: {
        type: 'recurring_merchant',
        summary: 'Encuentro ambiental en Valle Verde: comprar mabí artesanal ($4) o aprender sobre el bejuco indio.',
        stock: [{ itemId: 'refresco', price: 4 }],
        storyTrigger: 'ambient'
      },
      narrative: {
        rumor: 'Cuando calienta el sol en Valle Verde, Isidro sirve el mejor mabí de bejuco indio de la isla.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un hombre sirve espuma dorada desde un garrafón de vidrio frío bajo la sombra.',
        presentation: '«¡Mabí de bejuco indio bien frío pa\' quitar el calor! Soy Isidro.»',
        trigger: 'Acontecimiento ambiental refrescante en Valle Verde: bebida real ($4) y sabiduría botánica.',
        investigateText: 'Bebida fermentada natural en envase limpio, muy refrescante.',
        negotiateText: 'Si vienes de ayudar en Valle Verde, te rebaja $1.',
        partialText: 'Escuchas cómo se prepara el bejuco indio.',
        rejectText: '«¡Sombra y agua en el camino, amigo!»',
        postponeText: '«Mientras caliente el sol aquí sigo.»',
        abandonText: '«¡Cuídate!»',
        outcomes: {
          exito: 'Te refrescaste con mabí artesanal (+energía/hambre) y conociste a Isidro.',
          parcial: 'Aprendiste de la tradición local.',
          fallo: 'Sin efectivo suficiente.'
        },
        reencounterHook: 'Te guarda vaso bien frío cuando vuelves por Valle Verde.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 12
      },
      systemsUsed: ['ITEMS', 'S.e', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_lentes', name: 'Gafas 3000', realName: 'Leo "Gafas" Méndez', nickname: 'Gafas 3000',
      category: 'acontecimiento_ambiental', dist: 'parque_magico', x: -72, z: -162, color: '#1e293b',
      placeLabel: 'Paseo de acceso a Isla Mágica',
      appearance: {
        hours: [10, 18], weather: 'clear', baseProbability: 0.78, cooldownDays: 2,
        reasonToBeThere: 'Monta su exhibidor de gafas oscuras frente a Isla Mágica en días de sol intenso.'
      },
      identity: {
        personality: 'Estiloso, bromista, gran observador de tendencias.',
        history: 'Ex diseñador gráfico que vende accesorios urbanos para financiar su estudio independiente.',
        occupation: 'Vendedor de accesorios y gafas',
        motivation: 'Darle estilo accesible a los visitantes del norte.',
        problemOrDesire: 'Encuentro ambiental en días soleados: vende accesorios/gafas ($8) o comenta sobre el ambiente de Isla Mágica.',
        weaknesses: 'A veces exagera el marketing («anti-cámaras del Consorcio»).',
        routine: 'Está frente a Isla Mágica en días soleados de 10:00 a 18:00.',
        relationships: ['Chispita de Isla Mágica', 'El Vloguero Cero'],
        speechStyle: 'Moderno, chispeante, medio irónico.',
        postMeetingBehavior: 'Te saluda con estilo y te pasa datos de eventos en el norte.'
      },
      resources: { funds: 15, items: ['agua'], services: ['estilo_urbano'] },
      objective: {
        type: 'skill_challenge',
        challengeKind: 'style_chat',
        summary: 'Conversar con Leo sobre el ambiente del norte o adquirir un accesorio/refresco ($6) para subir tu presencia social.',
        optionalTip: 6
      },
      narrative: {
        rumor: 'En días de sol fuerte frente a Isla Mágica se instala Leo con su puesto de gafas oscuras.',
        discoverySources: ['exploracion', 'rumor'],
        appearanceText: 'Un joven limpia lentes espejados sobre un exhibidor giratorio bajo el sol del norte.',
        presentation: '«¡Lentes oscuros pa\' que el sol no te ciegue! Soy Leo. Lo del Consorcio es relajo, pero el estilo es en serio.»',
        trigger: 'Acontecimiento ambiental soleado: puedes charlar, probar estilo (+social/reputación) o seguir explorando.',
        investigateText: 'Al menos es honesto cuando le preguntas: te dice claro que son gafas urbanas, no tecnología espía.',
        negotiateText: 'Si solo quieres conversar, te cuenta qué está moviendo gente hoy en Isla Mágica.',
        partialText: 'Charla breve y buen ambiente.',
        rejectText: '«¡No te quemes la vista con ese sol!»',
        postponeText: '«Aquí estoy mientras brille el sol.»',
        abandonText: '«¡Sigue con estilo!»',
        outcomes: {
          exito: 'Buen trato y presencia renovada en Isla Mágica (+social y reputación).',
          parcial: 'Te llevaste información del ambiente del norte.',
          fallo: 'Seguiste de largo.'
        },
        reencounterHook: 'Te reconoce al volver por Isla Mágica.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2, m: 2 }, trustDelta: 12
      },
      systemsUsed: ['PLAYER_LIFE', 'NPC_MIND']
    }),

    char({
      id: 'vendedor_cafe_termo', name: 'Don Termo 24h', realName: 'Serafín "Termo" Altagracia', nickname: 'Don Termo 24h',
      category: 'acontecimiento_ambiental', dist: 'centro_norte', x: 26, z: -132, color: '#78350f',
      placeLabel: 'Esquina nocturna de Parque Logístico Norte',
      appearance: {
        hours: [21, 6], weather: 'any', baseProbability: 0.88, cooldownDays: 1,
        reasonToBeThere: 'Recorre Parque Logístico Norte toda la madrugada sirviendo café negro caliente a guardias, choferes y trasnochados.'
      },
      identity: {
        personality: 'Madrugador incansable, discreto, salvavidas de quienes trabajan de noche.',
        history: 'Lleva veinte años colando café en termos gigantes para los turnos de madrugada del norte.',
        occupation: 'Vendedor nocturno de café',
        motivation: 'Mantener despiertos a quienes sostienen la ciudad mientras los demás duermen.',
        problemOrDesire: 'Encuentro ambiental nocturno: sirve café colado real ($3) que baja la borrachera y sube energía de verdad.',
        weaknesses: 'Duerme poco de día y le duelen los pies.',
        routine: 'Solo aparece de noche y madrugada (21:00 a 06:00) en Parque Logístico Norte.',
        relationships: ['Cabo Ramírez', 'Wilber el Camionero'],
        speechStyle: 'Suave, cómplice de la madrugada, voz baja.',
        postMeetingBehavior: 'Te reconoce de madrugada y te sirve el café bien cargado con rebaja si eres habitual.'
      },
      resources: { funds: 18, items: ['cafe_taza', 'termo_cafe'], services: ['cafe_sobriedad'] },
      objective: {
        type: 'recurring_merchant',
        summary: 'Encuentro ambiental nocturno: comprar café negro real ($3) que reduce borrachera (-40%) y recarga energía (+25).',
        stock: [
          { itemId: 'cafe_taza', price: 3 },
          { itemId: 'termo_cafe', price: 8 }
        ],
        storyTrigger: 'night_or_drunk'
      },
      narrative: {
        rumor: 'De madrugada en Parque Logístico Norte siempre pasa Don Serafín con café colado bien negro para quitar el sueño o la resaca.',
        discoverySources: ['exploracion', 'rumor', 'recomendacion'],
        appearanceText: 'Un hombre mayor con dos termos grandes sirve vapor de café en vasos pequeños bajo una farola nocturna.',
        presentation: '«Buenas madrugadas, caminante. Soy Serafín, Don Termo. Café colado bien negro a $3 pa\' aclarar la cabeza.»',
        trigger: 'Acontecimiento nocturno real: un café cargado aquí baja de verdad el alcohol en sangre y levanta la energía.',
        investigateText: 'Café recién colado de verdad, nada aguado.',
        negotiateText: 'Si vienes muy borracho o cansado y no tienes efectivo, te brinda un sorbo para que llegues sano a casa.',
        partialText: 'Conversan un minuto en el silencio de la madrugada.',
        rejectText: '«Cuídate en lo oscuro, muchacho.»',
        postponeText: '«Hasta que aclare el día ando por aquí.»',
        abandonText: '«Que llegues bien a tu cama.»',
        outcomes: {
          exito: 'El café negro de Don Serafín te despejó por completo (-alcohol, +energía) y fortaleciste tu amistad nocturna.',
          parcial: 'Buena compañía en la madrugada.',
          fallo: 'Seguiste cansado por la calle.'
        },
        reencounterHook: 'Te saluda como viejo conocido de los turnos nocturnos.'
      },
      rewards: {
        moneyMax: 0, rep: { g: 2 }, trustDelta: 14,
        service: 'cafe_sobriedad'
      },
      systemsUsed: ['ITEMS', 'S.vices', 'S.e', 'NPC_MIND']
    })
  ];

  return {
    CATEGORIES: CATEGORIES,
    DISTRICT_NAMES: DISTRICT_NAMES,
    CHARACTERS: CHARACTERS
  };
})();
