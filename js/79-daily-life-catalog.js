/* ============================================================================
 * 79-daily-life-catalog.js — Catálogo de 105 Situaciones Cotidianas
 * República de Cero · DAILY_LIFE_DIRECTOR
 *
 * 15 categorías × 7 situaciones = 105 situaciones emergentes con:
 * - Condiciones de activación verificables (ligadas a estados reales de S/pl/NP/AM)
 * - Variantes de inicio, reacciones físicas y verbales por postura
 * - Actores elegibles, desarrollos dinámicos y desenlaces alternativos (3–5)
 * - Consecuencias reales, duración máxima, enfriamiento y reglas de persistencia
 * ============================================================================ */
(function (global) {
  'use strict';

  const DAILY_LIFE_CATEGORIES = [
    { id: 'higiene_fisiologia', label: 'Higiene y necesidades fisiológicas' },
    { id: 'trabajo_educacion', label: 'Trabajo y educación' },
    { id: 'colmados_comercio', label: 'Colmados y establecimientos comerciales' },
    { id: 'vivienda_vecindad', label: 'Viviendas y convivencia vecinal' },
    { id: 'transporte_transito', label: 'Transporte público y privado' },
    { id: 'animales', label: 'Animales' },
    { id: 'salud', label: 'Salud' },
    { id: 'amistades_social', label: 'Amistades y relaciones sociales' },
    { id: 'dinero_deudas_reputacion', label: 'Dinero, deudas y reputación' },
    { id: 'vida_nocturna', label: 'Vida nocturna' },
    { id: 'servicios_publicos', label: 'Servicios públicos' },
    { id: 'comportamientos_extranos', label: 'Comportamientos extraños' },
    { id: 'accidentes_domesticos', label: 'Accidentes domésticos' },
    { id: 'situaciones_comicas', label: 'Situaciones cómicas' },
    { id: 'solidaridad_comunitaria', label: 'Solidaridad comunitaria' }
  ];

  const STANCES = [
    'ignorar', 'observar', 'bromear', 'ayudar', 'protestar',
    'preocuparse', 'retirarse', 'investigar', 'informar', 'intervenir', 'pedir_ayuda'
  ];

  const DEFAULT_REACTION_TEMPLATES = {
    ignorar: { anim: 'idle', move: 'continue', lines: [] },
    observar: { anim: 'doubt', move: 'face', lines: ['Mmm… ¿y eso qué fue?', 'Mira tú esa vaina…', 'Déjame ver qué pasa ahí.'] },
    bromear: { anim: 'cheer', move: 'face', lines: ['¡Jajaja, eso solo pasa aquí en el barrio!', '¡Ay mi madre, te luciste hoy!', '¡Con calma, que no estamos en vivo!'] },
    ayudar: { anim: 'give', move: 'approach', lines: ['Ven, déjame darte una mano con eso.', 'Aguanta ahí, que entre dos se resuelve.', 'Tranquilo, yo te ayudo ahora mismo.'] },
    protestar: { anim: 'argue', move: 'face', lines: ['¡Pero bueno, así no se puede!', '¡Oye, ten un chin de consideración!', '¡Qué lío arman aquí a cada rato!'] },
    preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Estás bien? ¿Necesitas algo?', 'Oye, ten cuidado con eso.', '¿Te sientes bien o llamo a alguien?'] },
    retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor me muevo de aquí.', 'Yo no me meto en eso, sigo mi camino.', 'Con permiso, que voy de prisa.'] },
    investigar: { anim: 'think', move: 'approach', lines: ['Espérate, déjame revisar qué pasó.', '¿De dónde salió eso?', 'Vamos a chequear esto bien.'] },
    informar: { anim: 'talk', move: 'approach', lines: ['Oye, te aviso para que lo sepas.', 'Deja decírselo al encargado ahora mismo.', 'Avisa ahí por si alguien pregunta.'] },
    intervenir: { anim: 'use', move: 'approach', lines: ['Quítense un chin que yo resuelvo esto.', 'Vamos a bajarle dos rayitas a esto.', 'Déjame hacerme cargo antes de que empeore.'] },
    pedir_ayuda: { anim: 'wave', move: 'stay', lines: ['¡Epa! ¿Alguien puede echar una mano aquí?', '¡Vecino, ven un segundo por favor!', '¡Necesitamos ayuda por este lado!'] }
  };

  function mergeReactions(custom) {
    const out = {};
    for (const s of STANCES) {
      const base = DEFAULT_REACTION_TEMPLATES[s];
      const ov = custom && custom[s];
      out[s] = ov ? {
        anim: ov.anim || base.anim,
        move: ov.move || base.move,
        lines: Array.isArray(ov.lines) ? ov.lines : base.lines
      } : base;
    }
    return out;
  }

  function def(spec) {
    const outcomes = (spec.outcomes || []).map((o, idx) => ({
      id: o.id || `outcome_${idx + 1}`,
      label: o.label,
      when: o.when || 'default',
      speech: o.speech || '',
      anim: o.anim || 'idle',
      effects: o.effects || {}
    }));
    return {
      id: spec.id,
      category: spec.category,
      title: spec.title,
      severity: spec.severity ?? 2,
      sensory: spec.sensory || 'sight',
      attribution: spec.attribution || 'direct',
      range: spec.range ?? 13,
      allowsNpcOnly: spec.allowsNpcOnly !== false,
      requiresPlayer: !!spec.requiresPlayer,
      cooldownMin: spec.cooldownMin ?? 120,
      maxDurationSec: spec.maxDurationSec ?? 28,
      persistence: spec.persistence || 'short',
      triggerEvents: spec.triggerEvents || ['world_scan'],
      condition: spec.condition || { check: 'always_npc' },
      startVariants: spec.startVariants || [
        { id: 'std', text: spec.title, anim: 'idle', bubble: '' }
      ],
      eligibleActors: Object.assign({
        maxReactors: 4,
        minReactors: 1,
        roles: null,
        includeAnimals: false,
        excludeBusyEssential: true
      }, spec.eligibleActors || {}),
      reactions: mergeReactions(spec.reactions),
      developments: spec.developments || [
        { id: 'dev_1', text: 'La situación llama la atención de quienes pasan cerca.', anim: 'talk' },
        { id: 'dev_2', text: 'Alguien intenta poner orden antes de que pase a mayores.', anim: 'interact' }
      ],
      outcomes: outcomes.length ? outcomes : [
        { id: 'resuelto', label: 'Se resuelve de forma tranquila', when: 'default', effects: {} }
      ],
      memory: Object.assign({
        tag: spec.id,
        importance: spec.severity >= 3 ? 2 : 1,
        emotion: 'neutral',
        callbackLines: [`¿Te acuerdas de lo que pasó con ${spec.title.toLowerCase()}?`]
      }, spec.memory || {})
    };
  }

  const DAILY_LIFE_CATALOG = [
    // =========================================================================
    // 1. HIGIENE Y NECESIDADES FISIOLÓGICAS (7)
    // =========================================================================
    def({
      id: 'higiene_bano_publico_olor',
      category: 'higiene_fisiologia',
      title: 'Mal olor tras usar el baño público',
      severity: 2,
      sensory: 'smell',
      attribution: 'ambiguous',
      range: 14,
      allowsNpcOnly: true,
      cooldownMin: 90,
      maxDurationSec: 32,
      persistence: 'medium',
      triggerEvents: ['use_toilet', 'npc_toilet'],
      condition: { check: 'toilet_used', publicOrDirty: true },
      startVariants: [
        { id: 'salida_rapida', text: 'Se abre la puerta del baño y sale un olor pesado temporal.', anim: 'walk', bubble: '' },
        { id: 'sin_agua', text: 'El inodoro apenas bajó y un tufo recorre el pasillo.', anim: 'doubt', bubble: '' },
        { id: 'ventilacion_mala', text: 'Sin extractor encendido, el olor se queda flotando afuera.', anim: 'idle', bubble: '' }
      ],
      eligibleActors: { maxReactors: 5, roles: ['clerk', 'customer', 'neighbor', 'friend'] },
      reactions: {
        protestar: { anim: 'argue', move: 'retreat', lines: ['¡Fo! ¿Quién dejó ese baño así?', '¡Abran la puerta, que aquí no se puede respirar!', '¡Diablo, qué bajo salió de ahí!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Compai, ahí adentro cayó una bomba o qué!', '¡Jajaja, hay que cobrar peaje con mascarilla!', '¡Loco, avisa antes de salir de ahí!'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor me voy pa’ afuera un rato…', 'Yo espero en la acera, gracias.'] },
        intervenir: { anim: 'sweep', move: 'approach', lines: ['Déjame pasarle cloro y agua ahora mismo.', 'Un momentico, voy a limpiar ese baño.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['¿Y de dónde salió ese olor?'] }
      },
      developments: [
        { id: 'cliente_protesta', text: 'Un cliente protesta porque necesita usar el baño con urgencia.', anim: 'argue', bubble: '¡Oye, necesito entrar al baño y eso está imposible!' },
        { id: 'encargado_limpia', text: 'El encargado entra con cubeta y cloro para ventilar y limpiar.', anim: 'sweep', bubble: 'Dame dos minutos que le echo pino y cloro.' }
      ],
      outcomes: [
        { id: 'limpiado_encargado', label: 'El encargado limpia el baño y todo vuelve a la normalidad', when: 'has_cleaner_or_clerk', speech: 'Listo, ya quedó limpio y con olor a pino.', anim: 'sweep', effects: { cleanToilet: true, relDelta: 0 } },
        { id: 'clientes_se_van', label: 'Varios clientes se retiran molestos esperando ventilación', when: 'high_crowding_no_cleaner', speech: 'Mejor paso luego, eso está muy fuerte.', anim: 'walk', effects: { cleanToilet: false, repDelta: -1 } },
        { id: 'broma_entre_amigos', label: 'Un amigo se da cuenta y lo convierte en relajo sano', when: 'friend_witnessed', speech: '¡No te escondas, que te vi saliendo derechito de ahí!', anim: 'cheer', effects: { cleanToilet: true, relDelta: 1, memoryTag: 'broma_bano' } },
        { id: 'jugador_limpia', label: 'El protagonista ayuda a ventilar y limpiar', when: 'player_intervened', speech: 'Gracias por echar agua ahí, así sí se resuelve.', anim: 'handshake', effects: { cleanToilet: true, relDelta: 2, repDelta: 1 } }
      ],
      memory: {
        tag: 'bano_publico_olor',
        importance: 1,
        emotion: 'amused',
        callbackLines: [
          '¡Jajaja! Todavía me acuerdo del día del baño público, no me digas que no fuiste tú.',
          'Oye, ¿ya puedes entrar a un baño sin evacuar la cuadra entera?'
        ]
      }
    }),

    def({
      id: 'higiene_bano_sin_agua',
      category: 'higiene_fisiologia',
      title: 'Baño sin agua en momento inoportuno',
      severity: 2,
      sensory: 'smell',
      attribution: 'ambiguous',
      range: 12,
      triggerEvents: ['use_toilet', 'water_cut'],
      condition: { check: 'no_water_toilet' },
      startVariants: [
        { id: 'llave_seca', text: 'La llave del inodoro solo suelta un silbido de aire.', anim: 'doubt' },
        { id: 'cubeta_vacia', text: 'Alguien busca cubeta de agua junto al baño y está vacía.', anim: 'think' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Otra vez sin agua justo ahora!', '¡Así no hay quien aguante en este local!'] },
        ayudar: { anim: 'carry', move: 'approach', lines: ['Toma de mi galón, que guardé agua esta mañana.', 'Espérate, te paso una cubeta del tinaco.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['El agua se fue desde temprano en esta cuadra.'] }
      },
      developments: [
        { id: 'buscar_galon', text: 'Alguien busca un botellón o cubeta para resolver.', anim: 'carry' },
        { id: 'espera_tensa', text: 'Quien espera afuera golpea la puerta impaciente.', anim: 'knock', bubble: '¿Falta mucho ahí adentro?' }
      ],
      outcomes: [
        { id: 'vecino_presta_agua', label: 'Un vecino o encargado trae una cubeta y resuelve', when: 'has_helper', speech: 'Échale esta cubeta y queda nítido.', anim: 'give', effects: { cleanToilet: true, relDelta: 2 } },
        { id: 'queda_sucio', label: 'Nadie tiene agua y el baño queda clausurado un rato', when: 'default', speech: 'Hasta que no vuelva el agua, ese baño se cierra.', anim: 'argue', effects: { dirtyToilet: 1, hygieneDelta: -4 } },
        { id: 'jugador_trae_agua', label: 'El jugador aporta agua de su inventario', when: 'player_has_water', speech: '¡Salvaste la tanda con esa agua!', anim: 'cheer', effects: { cleanToilet: true, relDelta: 3, repDelta: 1 } }
      ],
      memory: { tag: 'bano_sin_agua', importance: 1, emotion: 'annoyed', callbackLines: ['El agua aquí siempre se va en el peor momento, ¿verdad?'] }
    }),

    def({
      id: 'higiene_ropa_sucia_colmado',
      category: 'higiene_fisiologia',
      title: 'Ropa muy sucia o mal olor en espacio cerrado',
      severity: 2,
      sensory: 'smell',
      attribution: 'direct',
      range: 10,
      triggerEvents: ['world_scan', 'enter_building'],
      condition: { check: 'low_hygiene_or_dirty_clothes', threshold: 28 },
      startVariants: [
        { id: 'fila_colmado', text: 'Al acercarse al mostrador, el olor a sudor y ropa sucia se nota enseguida.', anim: 'idle' },
        { id: 'mancha_visible', text: 'La ropa tiene manchas visibles de grasa y polvo de días.', anim: 'idle' }
      ],
      reactions: {
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Con permiso, voy a esperar un chin más atrás.', 'Mmm… déjame coger un poco de aire.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Manín, esa camisa ya camina sola!', '¡Hoy el jabón estaba de huelga o qué!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Todo bien? Si no tienes agua en casa, pasa por el patio.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['Oye, date un bañito antes de pegarte tanto en la fila.'] }
      },
      developments: [
        { id: 'distancia_fila', text: 'La gente de la fila se abre un paso hacia los lados.', anim: 'walk' },
        { id: 'oferta_jabon', text: 'El colmadero señala el jabón de cuaba en el estante.', anim: 'talk', bubble: 'Tengo jabón de cuaba barato hoy, por si acaso.' }
      ],
      outcomes: [
        { id: 'compra_jabon', label: 'El afectado compra jabón o decide ir a bañarse', when: 'has_money', speech: 'Tienes razón, voy a resolver eso ahora.', anim: 'pay', effects: { relDelta: 0 } },
        { id: 'incomodidad_breve', label: 'La fila se dispersa con comentarios en voz baja', when: 'default', speech: 'Cada quien con su lucha…', anim: 'walk', effects: { repDelta: -1, relDelta: -1 } },
        { id: 'amigo_aconseja', label: 'Un amigo se lo dice en confianza para evitar pena', when: 'friend_witnessed', speech: 'Te lo digo porque te aprecio: date una ducha, mi hermano.', anim: 'talk', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'ropa_sucia', importance: 1, emotion: 'embarrassed', callbackLines: ['Te ves mucho más fresco hoy, ¡así sí!'] }
    }),

    def({
      id: 'higiene_descalzo_acera_caliente',
      category: 'higiene_fisiologia',
      title: 'Caminar descalzo sobre el pavimento caliente',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      triggerEvents: ['toggle_garment', 'world_scan'],
      condition: { check: 'barefoot_outside' },
      startVariants: [
        { id: 'paso_rapido', text: 'Pisa el asfalto caliente descalzo dando brinquitos.', anim: 'walk' },
        { id: 'polvo_pies', text: 'Camina sin zapatos entre la acera polvorienta y el sol.', anim: 'walk' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Brinca, que ese asfalto fríe un huevo!', '¿Y las chancletas las dejaste empeñadas?'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Cuidado con un vidrio ahí en el contén!', 'Te vas a quemar las plantas así.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Andar descalzo con este sol… fuerte eso.'] }
      },
      developments: [
        { id: 'busca_sombra', text: 'Busca rápido un tramo de sombra bajo un toldo.', anim: 'run' },
        { id: 'aviso_vidrio', text: 'Un peatón señala un pedazo de botella cerca del contén.', anim: 'talk', bubble: '¡Ojo, que por ahí rompieron un frasco!' }
      ],
      outcomes: [
        { id: 'se_resguarda', label: 'Se refugia en la sombra sin lastimarse', when: 'default', speech: 'Uff, el cemento está que quema.', anim: 'tired', effects: { energyDelta: -2 } },
        { id: 'vecino_presta_chancletas', label: 'Un conocido le presta unas chancletas viejas', when: 'friend_witnessed', speech: 'Ponte estas chancletas mientras llegas a tu casa.', anim: 'give', effects: { relDelta: 2 } },
        { id: 'raspon_leve', label: 'Se raspa el pie con una piedrita', when: 'high_temp', speech: '¡Ay! Una piedra caliente.', anim: 'hit', effects: { hpDelta: -3 } }
      ],
      memory: { tag: 'descalzo_calle', importance: 1, emotion: 'amused', callbackLines: ['¿Hoy sí saliste con zapatos o andas probando el asfalto?'] }
    }),

    def({
      id: 'higiene_urgencia_bano',
      category: 'higiene_fisiologia',
      title: 'Urgencia fisiológica en plena calle',
      severity: 3,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      triggerEvents: ['bathroom_urgent', 'world_scan'],
      condition: { check: 'bathroom_critical', threshold: 15 },
      startVariants: [
        { id: 'paso_apretado', text: 'Camina apurado agarrándose el abdomen buscando un baño.', anim: 'run' },
        { id: 'pregunta_bano', text: 'Pregunta nervioso dónde hay un baño disponible.', anim: 'panic', bubble: '¿Aquí prestan el baño rápido?' }
      ],
      reactions: {
        ayudar: { anim: 'wave', move: 'approach', lines: ['¡Pasa rápido pa’ atrás, a mano derecha!', 'Corre, que el baño público está doblando la esquina.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Aprieta el paso, que no llegas!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['El baño es solo para clientes, hermano.'] }
      },
      developments: [
        { id: 'negociacion_puerta', text: 'El encargado duda si dejar pasar sin consumir.', anim: 'think' },
        { id: 'carrera_final', text: 'Se abre paso entre la gente hacia la puerta del baño.', anim: 'run' }
      ],
      outcomes: [
        { id: 'llega_a_tiempo', label: 'Logra llegar al baño a tiempo gracias a un local', when: 'has_helper', speech: '¡Gracias a Dios, me salvaste la vida!', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'paga_consumo', label: 'Compra un agua rápida para poder usar el baño', when: 'has_money', speech: 'Cóbrame esa botellita y déjame entrar ya.', anim: 'pay', effects: { cashDelta: -5 } },
        { id: 'bochorno_menor', label: 'Pasa un mal rato buscando baño cerrado', when: 'default', speech: 'Qué momento tan incómodo…', anim: 'tired', effects: { hygieneDelta: -8, repDelta: -1 } }
      ],
      memory: { tag: 'urgencia_bano', importance: 1, emotion: 'embarrassed', callbackLines: ['Aquella carrera buscando baño fue olímpica, jaja.'] }
    }),

    def({
      id: 'higiene_sudor_caloron',
      category: 'higiene_fisiologia',
      title: 'Sofoco y sudoración por el calor tropical',
      severity: 1,
      sensory: 'sight',
      attribution: 'environmental',
      range: 11,
      triggerEvents: ['world_scan'],
      condition: { check: 'hot_and_tired', tempMin: 30 },
      startVariants: [
        { id: 'abanicandose', text: 'Se seca la frente con la manga bajo el sol fuerte.', anim: 'tired' },
        { id: 'buscando_brisa', text: 'Se detiene jadeando bajo el alero de un colmado.', anim: 'tired' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Este calor está asesino hoy, tómate un agua fría.', 'Métete a la sombra un rato que el sol está picando duro.'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma un vaso de agua fría, no te deshidrates.'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'sombra_compartida', text: 'Dos vecinos se agrupan bajo el mismo toldo buscando brisa.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'agua_fria', label: 'Recibe agua fría y recupera el aliento', when: 'has_helper', speech: 'Esa agua me devolvió el alma al cuerpo.', anim: 'drink', effects: { thirstDelta: 15, energyDelta: 5, relDelta: 1 } },
        { id: 'descanso_sombra', label: 'Descansa unos minutos en la sombra', when: 'default', speech: 'Cinco minutos aquí y sigo.', anim: 'idle', effects: { energyDelta: 4 } },
        { id: 'agotamiento_calor', label: 'Sigue caminando sin hidratarse y pierde energía', when: 'low_thirst', speech: 'Uf, me dio un mareíto por el sol.', anim: 'dazed', effects: { energyDelta: -6 } }
      ],
      memory: { tag: 'caloron_barrio', importance: 1, emotion: 'grateful', callbackLines: ['El calor de aquel día no era normal.'] }
    }),

    def({
      id: 'higiene_lavado_rapido_llave',
      category: 'higiene_fisiologia',
      title: 'Lavarse la cara en llave pública salpicando a otro',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 10,
      triggerEvents: ['wash_public', 'world_scan'],
      condition: { check: 'near_water_point' },
      startVariants: [
        { id: 'salpicadura', text: 'Al abrir la llave con presión, el chorro salpica al que pasa.', anim: 'wash' },
        { id: 'espuma_acera', text: 'El jabón corre por el contén mientras se enjuaga rápido.', anim: 'wash' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'retreat', lines: ['¡Epa, me mojaste el pantalón!', '¡Bájale a la llave, compai!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Gracias por el bautizo gratis!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'disculpa_rapida', text: 'Cierra un poco la llave y sacude las manos.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'disculpa_aceptada', label: 'Se disculpa y ambos se ríen del susto', when: 'default', speech: 'Mala mía, esa llave tiene demasiada presión.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'molestia_leve', label: 'El salpicado se va refunfuñando', when: 'irritable_reactor', speech: 'Qué falta de cuidado…', anim: 'walk', effects: { relDelta: -2 } },
        { id: 'seca_con_panuelo', label: 'Le pasa una servilleta y quedan en paz', when: 'has_helper', speech: 'Toma, sécate ahí, fue sin querer.', anim: 'give', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'salpicadura_llave', importance: 1, emotion: 'amused', callbackLines: ['¡Ojo con las llaves de agua cuando pases por aquí!'] }
    }),

    // =========================================================================
    // 2. TRABAJO Y EDUCACIÓN (7)
    // =========================================================================
    def({
      id: 'trabajo_llegada_tarde',
      category: 'trabajo_educacion',
      title: 'Trabajador llega tarde a su turno',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['work_shift', 'world_scan'],
      condition: { check: 'work_hours_morning' },
      startVariants: [
        { id: 'corriendo_turno', text: 'Un empleado llega corriendo y sudado minutos después de abrir.', anim: 'run', bubble: '¡Disculpe jefe, el tránsito estaba trancado!' },
        { id: 'persiana_tarde', text: 'El compañero espera en la puerta mirando el reloj.', anim: 'doubt', bubble: 'Otra vez llegando tarde…' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Siempre el mismo cuento con la guagua!', 'Aquí se abre a la hora, no cuando tú quieras.'] },
        ayudar: { anim: 'talk', move: 'approach', lines: ['Entra rápido, yo ya adelanté la limpieza por ti.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Llegaste justo pa’ la hora del almuerzo!'] }
      },
      developments: [
        { id: 'explicacion_jefe', text: 'El encargado decide si anotar la tardanza o dejarla pasar.', anim: 'think' },
        { id: 'cliente_impaciente', text: 'Un cliente en la puerta pregunta si ya están atendiendo.', anim: 'talk', bubble: '¿Ya abrieron o vuelvo después?' }
      ],
      outcomes: [
        { id: 'advertencia_formal', label: 'El jefe le pone una advertencia verbal', when: 'strict_boss', speech: 'Esta pasa, pero la próxima te la descuento.', anim: 'argue', effects: { relDelta: -2 } },
        { id: 'companero_cubre', label: 'Un compañero lo cubre y arrancan el turno', when: 'has_helper', speech: 'Ponte el delantal que ya hay gente esperando.', anim: 'work', effects: { relDelta: 2 } },
        { id: 'turno_recuperado', label: 'Se disculpa y compensa trabajando más rápido', when: 'default', speech: 'Hoy me quedo media hora extra para reponer.', anim: 'use', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'llegada_tarde', importance: 1, emotion: 'tense', callbackLines: ['Hoy sí llegaste a tiempo, ¿eh?'] }
    }),

    def({
      id: 'trabajo_turno_sin_relevo',
      category: 'trabajo_educacion',
      title: 'Relevo de turno que no aparece',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'shift_change_hour' },
      startVariants: [
        { id: 'mirando_reloj', text: 'El empleado de turno mira la calle esperando a su relevo.', anim: 'tired', bubble: 'Son las cinco y este tipo no aparece…' },
        { id: 'llamada_relevo', text: 'Llama por celular al relevo sin respuesta.', anim: 'phone', bubble: '¡Coge el teléfono, que ya terminé mi turno!' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Te dejaron plantado otra vez en el mostrador?'] },
        ayudar: { anim: 'talk', move: 'approach', lines: ['Si quieres ve al baño cinco minutos, yo te echo un ojo.'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'cansancio_acumulado', text: 'El trabajador bosteza mientras atiende como puede.', anim: 'tired' }
      ],
      outcomes: [
        { id: 'relevo_llega_tarde', label: 'El relevo aparece apurado media hora después', when: 'default', speech: '¡Mala mía, se pinchó la guagua!', anim: 'run', effects: { relDelta: -1 } },
        { id: 'cubre_companero', label: 'Otro empleado o el jugador ayuda a cubrir el hueco', when: 'has_helper', speech: 'Te debo una grande por cubrirme hoy.', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'cierre_temprano', label: 'El encargado decide cerrar media hora antes', when: 'low_energy', speech: 'No doy más, cerramos por hoy.', anim: 'tired', effects: { energyDelta: 5 } }
      ],
      memory: { tag: 'turno_sin_relevo', importance: 1, emotion: 'grateful', callbackLines: ['No se me olvida cuando me cubriste el turno.'] }
    }),

    def({
      id: 'trabajo_herramienta_extraviada',
      category: 'trabajo_educacion',
      title: 'Herramienta prestada que no aparece en el taller',
      severity: 2,
      sensory: 'sound',
      attribution: 'ambiguous',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'work_shift'],
      condition: { check: 'near_workplace' },
      startVariants: [
        { id: 'llave_10', text: 'En el taller falta la llave número 10 justo con un carro abierto.', anim: 'think', bubble: '¿Quién cogió la llave 10 de aquí?' },
        { id: 'caja_revuelta', text: 'Revuelven la caja de herramientas buscando un destornillador.', anim: 'use' }
      ],
      reactions: {
        investigar: { anim: 'think', move: 'approach', lines: ['Déjame revisar debajo del banco, a veces rueda pa’ allá.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Aquí nadie devuelve lo que coge prestado!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['La llave 10 siempre tiene patas, compai.'] }
      },
      developments: [
        { id: 'busqueda_grupal', text: 'Dos personas miran debajo de la mesa y en el motor.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'aparece_en_bolsillo', label: 'Aparece en el bolsillo del mismo que la buscaba', when: 'default', speech: '¡Jajaja, la tenía yo en el bolsillo trasero!', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'vecino_presta', label: 'Un vecino o colega presta la suya', when: 'has_helper', speech: 'Usa la mía mientras tanto, pero devuélvela.', anim: 'give', effects: { relDelta: 2 } },
        { id: 'retraso_trabajo', label: 'Se atrasa la reparación y el cliente se impacienta', when: 'irritable_reactor', speech: 'Así no terminamos hoy…', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'llave_perdida', importance: 1, emotion: 'amused', callbackLines: ['¿Apareció la famosa llave 10 o sigue fugada?'] }
    }),

    def({
      id: 'educacion_tarea_olvidada',
      category: 'trabajo_educacion',
      title: 'Estudiante descubre que olvidó su cuaderno o trabajo',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'education_action'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'mochila_vacia', text: 'Revisa su mochila desesperado en la acera.', anim: 'panic', bubble: '¡Ay no, dejé la carpeta en la casa!' },
        { id: 'apuntes_regados', text: 'Se le caen las hojas de estudio y el viento las mueve.', anim: 'crouch' }
      ],
      reactions: {
        ayudar: { anim: 'crouch', move: 'approach', lines: ['Aguanta, yo te recojo esas hojas antes de que vuelen.', 'Toma un lapicero y hojas limpias si te resuelven.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Te da tiempo a volver a buscarlo?'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Clásico de lunes, mi hermano!'] }
      },
      developments: [
        { id: 'hojas_al_viento', text: 'Una hoja rueda hacia el contén y alguien la pisa para frenarla.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'recupera_apuntes', label: 'Entre varios recogen y ordenan todo', when: 'has_helper', speech: '¡Uf, mil gracias! Sin esto me quemaban hoy.', anim: 'cheer', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'vuelve_corriendo', label: 'Sale corriendo de vuelta hacia su casa', when: 'default', speech: 'Voy volando y vuelvo en cinco minutos.', anim: 'run', effects: { energyDelta: -4 } },
        { id: 'profesor_comprensivo', label: 'Un conocido le presta copia para salir del paso', when: 'friend_witnessed', speech: 'Cópialo del mío rápido antes de entrar.', anim: 'give', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'apuntes_calle', importance: 1, emotion: 'grateful', callbackLines: ['Gracias otra vez por ayudarme con aquellas hojas.'] }
    }),

    def({
      id: 'trabajo_cliente_exigente',
      category: 'trabajo_educacion',
      title: 'Cliente protesta por demora en un servicio',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'biz_service'],
      condition: { check: 'business_open' },
      startVariants: [
        { id: 'reclamo_mostrador', text: 'Un cliente levanta la voz reclamando por el tiempo de espera.', anim: 'argue', bubble: '¡Llevo veinte minutos esperando aquí!' },
        { id: 'servicio_incompleto', text: 'Un cliente revisa su pedido y nota que falta algo.', anim: 'doubt', bubble: 'Oye, esto no fue lo que yo pedí.' }
      ],
      reactions: {
        intervenir: { anim: 'talk', move: 'approach', lines: ['Tranquilo, vamos a revisar su orden ahora mismo.', 'Bájele dos, que el muchacho está solo atendiendo.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Tiene razón, hoy están demasiado lentos!'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Uy, se prendió el mostrador…'] }
      },
      developments: [
        { id: 'fila_opina', text: 'Otros clientes en la fila opinan a favor o en contra.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'disculpa_descuento', label: 'El local corrige el pedido y ofrece una cortesía', when: 'has_cleaner_or_clerk', speech: 'Mala nuestra, llévese este jugo por la casa.', anim: 'give', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'cliente_se_va', label: 'El cliente se marcha molesto prometiendo no volver', when: 'irritable_reactor', speech: 'Mejor me voy al otro colmado.', anim: 'walk', effects: { relDelta: -2, repDelta: -1 } },
        { id: 'vecino_calma', label: 'Un vecino media y baja la tensión', when: 'has_helper', speech: 'Todos tenemos un mal día, ya salió tu pedido.', anim: 'handshake', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'reclamo_cliente', importance: 1, emotion: 'tense', callbackLines: ['Qué boche se armó aquel día en el mostrador.'] }
    }),

    def({
      id: 'trabajo_aprendiz_error',
      category: 'trabajo_educacion',
      title: 'Aprendiz comete un error visible en su primer día',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'business_open' },
      startVariants: [
        { id: 'cajas_caidas', text: 'Al apilar mercancía, se le cae una torre de cajas vacías.', anim: 'panic', bubble: '¡Ay, perdón, se me resbaló!' },
        { id: 'cuenta_mal', text: 'Se confunde dando la devuelta y se pone nervioso.', anim: 'doubt' }
      ],
      reactions: {
        ayudar: { anim: 'crouch', move: 'approach', lines: ['No te apures, a todos nos pasó el primer día. Ven, te ayudo.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Que no se rompa la fría, lo demás se recoge!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Muchacho, pon atención a lo que haces!'] }
      },
      developments: [
        { id: 'recogida_rapida', text: 'El aprendiz recoge rápido mientras el dueño observa.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'dueno_ensena', label: 'El dueño le enseña con paciencia cómo hacerlo bien', when: 'has_helper', speech: 'Mira, pon las pesadas abajo. Así aprendes.', anim: 'talk', effects: { relDelta: 2 } },
        { id: 'regano_publico', label: 'Recibe un regaño frente a todos', when: 'irritable_reactor', speech: 'La próxima vez te lo descuento del día.', anim: 'argue', effects: { relDelta: -2 } },
        { id: 'risas_sin_dano', label: 'No se rompió nada y queda como anécdota', when: 'default', speech: 'Por suerte eran cajas vacías, jaja.', anim: 'cheer', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'error_aprendiz', importance: 1, emotion: 'empathic', callbackLines: ['El muchacho nuevo ya le cogió el truco al trabajo.'] }
    }),

    def({
      id: 'educacion_elogio_publico',
      category: 'trabajo_educacion',
      title: 'Reconocimiento espontáneo por un trabajo bien hecho',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['work_shift', 'education_action'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'cliente_feliz', text: 'Un cliente revisa el trabajo terminado y sonríe satisfecho.', anim: 'cheer', bubble: '¡Eso quedó de fábrica, maestro!' },
        { id: 'nota_alta', text: 'Alguien celebra haber pasado una evaluación difícil.', anim: 'cheer', bubble: '¡Pasé la prueba, por fin!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ah, entonces hoy invitas el café!'] },
        ayudar: { anim: 'handshake', move: 'approach', lines: ['Te lo mereces, le metiste mano de verdad.'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Así da gusto ver a la gente progresar.'] }
      },
      developments: [
        { id: 'recomendacion', text: 'Un vecino comenta que lo va a recomendar a sus conocidos.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'propina_o_bono', label: 'Recibe una propina o recomendación real', when: 'has_helper', speech: 'Toma este extra, bien ganado.', anim: 'pay', effects: { cashDelta: 15, repDelta: 2, relDelta: 2 } },
        { id: 'orgullo_barrio', label: 'Mejora su reputación en la cuadra', when: 'default', speech: 'Seguimos pa’ lante, gracias.', anim: 'handshake', effects: { repDelta: 1, relDelta: 1 } },
        { id: 'invitacion_cafe', label: 'Celebran con un cafecito rápido en la esquina', when: 'friend_witnessed', speech: 'Ven, yo brindo el café hoy.', anim: 'drink', effects: { relDelta: 2, energyDelta: 5 } }
      ],
      memory: { tag: 'trabajo_bien_hecho', importance: 2, emotion: 'proud', callbackLines: ['Todo el mundo habla bien de cómo trabajaste aquella vez.'] }
    }),

    // =========================================================================
    // 3. COLMADOS Y ESTABLECIMIENTOS COMERCIALES (7)
    // =========================================================================
    def({
      id: 'colmado_sin_hielo',
      category: 'colmados_comercio',
      title: 'El colmado se queda sin hielo ni bebidas frías',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'power_cut', 'world_scan'],
      condition: { check: 'near_shop_or_blackout' },
      startVariants: [
        { id: 'freezer_tibio', text: 'El colmadero abre el freezer y toca las botellas tibias.', anim: 'doubt', bubble: '¡Se fue el frío, ya no queda ni una fría!' },
        { id: 'hielo_agotado', text: 'Un cliente pide funda de hielo y le dicen que se acabó.', anim: 'talk', bubble: 'Se acabó el hielo hace diez minutos.' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Cómo va a ser que no haya fría con este calor!', '¡El Consorcio nos tiene locos con la luz!'] },
        informar: { anim: 'talk', move: 'approach', lines: ['En el colmado de la otra esquina todavía tienen planta prendida.'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Bueno, paso más tarde cuando enfríe.'] }
      },
      developments: [
        { id: 'camion_hielo', text: 'El dueño llama al suplidor de hielo para pedir reposición urgente.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'llega_hielo', label: 'Un vecino o repartidor trae hielo y salva la tarde', when: 'has_helper', speech: '¡Llegó el hielo, pongan a enfriar rápido!', anim: 'carry', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'venta_tibia', label: 'Los clientes compran al tiempo resignados', when: 'default', speech: 'Dame esa aunque sea al tiempo, qué remedio.', anim: 'pay', effects: { relDelta: 0 } },
        { id: 'clientes_migran', label: 'Varios clientes se van a la competencia', when: 'irritable_reactor', speech: 'Nos vemos allá abajo donde sí hay planta.', anim: 'walk', effects: { repDelta: -1 } }
      ],
      memory: { tag: 'colmado_sin_hielo', importance: 1, emotion: 'annoyed', callbackLines: ['Ojalá hoy sí tengan el agua bien fría.'] }
    }),

    def({
      id: 'colmado_falta_menudo',
      category: 'colmados_comercio',
      title: 'Falta de menudo para dar devuelta en caja',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'near_shop' },
      startVariants: [
        { id: 'billete_grande', text: 'Pagan una compra pequeña con un billete grande y no hay cambio.', anim: 'pay', bubble: '¿No tienes más chiquito? No tengo menudo.' },
        { id: 'caja_vacia_monedas', text: 'El cajero revisa la gaveta y solo ve billetes grandes.', anim: 'think' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Yo tengo menudo aquí, dame ese billete que te lo cambio.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Cóbrale un dulce de menta por la devuelta, clásico!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['Siempre me dejan los dos pesos en mentas…'] }
      },
      developments: [
        { id: 'consulta_fila', text: 'El cajero pregunta a la fila si alguien puede cambiar.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'vecino_cambia', label: 'Alguien en la fila cambia el billete', when: 'has_helper', speech: 'Toma, aquí tienes los menudos exactos.', anim: 'give', effects: { relDelta: 2 } },
        { id: 'devuelta_en_dulces', label: 'Resuelven completando la devuelta con mentas', when: 'default', speech: 'Toma dos mentas y quedamos a mano, jaja.', anim: 'give', effects: { relDelta: 1 } },
        { id: 'anotado_fiado', label: 'Le dejan el cambio anotado para la próxima', when: 'friend_witnessed', speech: 'Te lo dejo a favor en la libreta.', anim: 'talk', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'falta_menudo', importance: 1, emotion: 'amused', callbackLines: ['¿Hoy trajiste menudo o seguimos con las mentas?'] }
    }),

    def({
      id: 'colmado_mercancia_agotada',
      category: 'colmados_comercio',
      title: 'Comerciante descubre que se quedó sin mercancía clave',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['stock_depleted', 'world_scan'],
      condition: { check: 'shop_low_stock_or_open' },
      startVariants: [
        { id: 'estante_vacio', text: 'El comerciante revisa el estante y nota que se acabó el arroz y el aceite.', anim: 'doubt', bubble: '¡Se vació el tramo y el camión no ha pasado!' },
        { id: 'ultimo_paquete', text: 'Dos clientes buscan el último paquete en el mostrador.', anim: 'talk' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Y ahora dónde consigo eso antes del mediodía?'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Vi el camión suplidor doblando por la avenida hace un ratico.'] },
        ayudar: { anim: 'talk', move: 'approach', lines: ['Si quieres te ayudo a bajar las cajas cuando llegue.'] }
      },
      developments: [
        { id: 'pedido_urgente', text: 'El comerciante llama al distribuidor buscando reposición rápida.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'reposicion_rapida', label: 'Llega un suplidor local y repone el estante', when: 'has_helper', speech: '¡Justo a tiempo! Bajen esas cajas aquí.', anim: 'carry', effects: { restockShop: true, relDelta: 2 } },
        { id: 'trueque_vecinal', label: 'Otro negocio cercano le presta mercancía hasta mañana', when: 'high_cohesion', speech: 'Llévate dos sacos del mío y mañana me los repones.', anim: 'handshake', effects: { restockShop: true, relDelta: 3 } },
        { id: 'venta_perdida', label: 'Varios clientes se marchan con las manos vacías', when: 'default', speech: 'Mañana temprano seguro ya entró mercancía.', anim: 'walk', effects: { repDelta: -1 } }
      ],
      memory: { tag: 'mercancia_agotada', importance: 2, emotion: 'concerned', callbackLines: ['Qué apuro pasó el colmado cuando se quedó sin mercancía.'] }
    }),

    def({
      id: 'colmado_fiado_atrasado',
      category: 'colmados_comercio',
      title: 'Recordatorio incómodo de fiado atrasado',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'has_fiado_or_debt' },
      startVariants: [
        { id: 'libreta_abierta', text: 'El colmadero abre la libreta antes de despachar.', anim: 'think', bubble: 'Oye, tienes una cuentica vieja aquí anotada…' },
        { id: 'susurro_mostrador', text: 'Hablan bajito en la esquina del mostrador sobre el pago.', anim: 'talk' }
      ],
      reactions: {
        observar: { anim: 'doubt', move: 'face', lines: ['Mmm… mejor miro pa’ otro lado.'] },
        intervenir: { anim: 'give', move: 'approach', lines: ['Déjame abonarle algo yo, que cobra el viernes.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['El negocio también tiene que pagar sus suplidores.'] }
      },
      developments: [
        { id: 'acuerdo_pago', text: 'Negocian si abonar hoy una parte o esperar a la quincena.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'abono_parcial', label: 'Abona una parte y mantiene el crédito abierto', when: 'has_money', speech: 'Toma este abono, el viernes saldo lo que falta.', anim: 'pay', effects: { cashDelta: -15, relDelta: 2 } },
        { id: 'amigo_respalda', label: 'Un amigo sale de garante y evita el corte del fiado', when: 'friend_witnessed', speech: 'Fíale tranquilo que yo respondo por él.', anim: 'handshake', effects: { relDelta: 3 } },
        { id: 'fiado_congelado', label: 'El colmadero congela el fiado hasta que pague', when: 'default', speech: 'Hoy solo en efectivo, hasta que pongamos esto al día.', anim: 'argue', effects: { relDelta: -2 } }
      ],
      memory: { tag: 'fiado_atrasado', importance: 2, emotion: 'tense', callbackLines: ['Lo importante con la libreta del colmado es dar la cara.'] }
    }),

    def({
      id: 'colmado_cola_verifone',
      category: 'colmados_comercio',
      title: 'Se cae el verifone o internet en plena cola',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['net_cut', 'buy_item', 'world_scan'],
      condition: { check: 'net_issue_or_shop' },
      startVariants: [
        { id: 'verifone_colgado', text: 'El verifone se queda «Conectando…» mientras la fila crece.', anim: 'use', bubble: 'Se cayó la señal del verifone, ¡un segundito!' },
        { id: 'sin_efectivo', text: 'El cliente solo tiene tarjeta y el lector no responde.', anim: 'doubt' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Esta señal de Cero-Tel nunca sirve cuando uno tiene prisa!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Sácalo por la ventana a ver si coge una rayita!'] },
        ayudar: { anim: 'phone', move: 'approach', lines: ['Prueba con mi hotspot un segundo a ver si pasa.'] }
      },
      developments: [
        { id: 'reinicio_aparato', text: 'Reinician el aparato y prueban pasar la tarjeta de nuevo.', anim: 'use' }
      ],
      outcomes: [
        { id: 'pasa_con_hotspot', label: 'Logran pasar la compra compartiendo datos', when: 'has_helper', speech: '¡Aprobada! Gracias por la señal, vecino.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'paga_efectivo', label: 'Resuelve pagando en efectivo y agiliza la cola', when: 'has_money', speech: 'Deja eso, te pago en efectivo mejor.', anim: 'pay', effects: { relDelta: 1 } },
        { id: 'deja_compra', label: 'Tiene que dejar parte de la compra por no poder cobrar', when: 'default', speech: 'Vuelvo cuando regrese la señal.', anim: 'walk', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'verifone_caido', importance: 1, emotion: 'annoyed', callbackLines: ['Siempre hay que andar con alguito en efectivo por si se cae el verifone.'] }
    }),

    def({
      id: 'colmado_producto_vencido',
      category: 'colmados_comercio',
      title: 'Cliente nota un producto vencido o abollado',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 11,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'near_shop' },
      startVariants: [
        { id: 'fecha_pasada', text: 'Mira la etiqueta de un jugo y frunce el ceño.', anim: 'doubt', bubble: 'Oye, esto se venció la semana pasada.' },
        { id: 'empaque_roto', text: 'Una funda de arroz tiene un huequito y bota granos.', anim: 'doubt' }
      ],
      reactions: {
        intervenir: { anim: 'give', move: 'approach', lines: ['¡Uy, perdona! Déjame cambiártelo por uno fresco ahora mismo.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['Hay que chequear esas fechas, que uno paga su cuarto.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Revisa la fila de atrás también, por si acaso.'] }
      },
      developments: [
        { id: 'revision_tramo', text: 'El encargado revisa rápido el resto del estante.', anim: 'think' }
      ],
      outcomes: [
        { id: 'cambio_amable', label: 'Lo cambian de inmediato y agradecen el aviso', when: 'has_cleaner_or_clerk', speech: 'Gracias por avisarme, toma este recién llegado.', anim: 'give', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'discusion_seca', label: 'El vendedor se pone a la defensiva', when: 'irritable_reactor', speech: 'Eso estaba bueno ayer todavía…', anim: 'argue', effects: { relDelta: -2, repDelta: -1 } },
        { id: 'descuento_empaque', label: 'Acepta llevárselo a mitad de precio por el empaque', when: 'default', speech: 'Bueno, por el empaque te lo dejo más barato.', anim: 'pay', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'producto_vencido', importance: 1, emotion: 'alert', callbackLines: ['Desde aquel día siempre reviso la fecha antes de pagar.'] }
    }),

    def({
      id: 'colmado_regateo_ventanilla',
      category: 'colmados_comercio',
      title: 'Regateo animado en puesto o ventanilla',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'rebaja_platanos', text: 'Negocian el precio de un racimo entre risas y gestos.', anim: 'talk', bubble: '¡Déjamelos más baratos, que yo compro aquí diario!' },
        { id: 'alza_precios', text: 'Reaccionan sorprendidos al precio nuevo del día.', anim: 'doubt', bubble: '¡Ay, pero eso subió ayer mismo!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡No le bajes tanto que lo dejas sin cenar!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Todo sube menos el sueldo!'] },
        observar: { anim: 'idle', move: 'face', lines: ['A ver quién gana ese pulso…'] }
      },
      developments: [
        { id: 'contraoferta', text: 'El vendedor ofrece añadir una ñapa en lugar de bajar el precio.', anim: 'give', bubble: 'El precio es ese, pero te echo dos de ñapa.' }
      ],
      outcomes: [
        { id: 'trato_con_napa', label: 'Cierran el trato con ñapa y buen humor', when: 'default', speech: 'Así sí me gusta hacer negocios.', anim: 'handshake', effects: { relDelta: 2 } },
        { id: 'sin_acuerdo', label: 'No llegan a acuerdo y el comprador sigue caminando', when: 'irritable_reactor', speech: 'Voy a preguntar en la otra esquina.', anim: 'walk', effects: { relDelta: -1 } },
        { id: 'descuento_fiel', label: 'Por ser cliente conocido le hacen rebaja real', when: 'friend_witnessed', speech: 'Porque eres tú, te lo dejo en precio viejo.', anim: 'give', effects: { cashDelta: 5, relDelta: 2 } }
      ],
      memory: { tag: 'regateo_colmado', importance: 1, emotion: 'amused', callbackLines: ['Tú sí sabes sacar una buena ñapa cuando compras.'] }
    }),

    // =========================================================================
    // 4. VIVIENDAS Y CONVIVENCIA VECINAL (7)
    // =========================================================================
    def({
      id: 'vecindad_musica_alta',
      category: 'vivienda_vecindad',
      title: 'Música demasiado alta a deshora',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 18,
      allowsNpcOnly: true,
      triggerEvents: ['night_noise', 'world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'bajo_retumbando', text: 'Un bajo retumba desde una galería haciendo vibrar las ventanas.', anim: 'dance', bubble: '¡Súbele a ese dembow!' },
        { id: 'vecino_asomado', text: 'Un vecino se asoma en pijama mirando hacia la bocina.', anim: 'argue', bubble: '¡Oye, mañana se trabaja temprano!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'approach', lines: ['¡Bájale a ese escándalo, que hay niños durmiendo!', '¡Son las once de la noche, por favor!'] },
        bromear: { anim: 'dance', move: 'face', lines: ['¡Pon una bachata ahora, que esa ya sonó tres veces!'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Muchachos, bájenle un chin pa’ que nadie llame a la patrulla.'] }
      },
      developments: [
        { id: 'negociacion_volumen', text: 'Discuten si bajar el volumen o seguir media hora más.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'bajan_volumen', label: 'Bajan el volumen respetuosamente y paz en la cuadra', when: 'has_helper', speech: 'Mala mía vecino, ya le bajé.', anim: 'wave', effects: { relDelta: 2 } },
        { id: 'discusion_vecinal', label: 'Se arma una discusión breve antes de apagar la bocina', when: 'irritable_reactor', speech: 'Uno no puede ni disfrutar el fin de semana…', anim: 'argue', effects: { relDelta: -3 } },
        { id: 'vecino_se_une', label: 'El vecino termina bajando a compartir un rato', when: 'friend_witnessed', speech: 'Bueno, una sola canción más y nos acostamos.', anim: 'cheer', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'musica_alta', importance: 1, emotion: 'annoyed', callbackLines: ['Anoche sí se pudo dormir tranquilo en la cuadra.'] }
    }),

    def({
      id: 'vecindad_tendedero_goteando',
      category: 'vivienda_vecindad',
      title: 'Ropa recién tendida goteando sobre el vecino de abajo',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['wash_clothes', 'world_scan'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'gotas_balcon', text: 'Unas gotas de agua jabonosa caen desde un tendedero alto.', anim: 'doubt', bubble: '¡Epa! ¿Está lloviendo o tendieron sin exprimir?' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Expriman esa ropa, que me mojaron la camisa limpia!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Aprovecha el suavizante gratis!'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['Ya voy, deja torcer esa sábana mejor.'] }
      },
      developments: [
        { id: 'recogen_sabana', text: 'Alguien sale al balcón a exprimir y correr el cordel.', anim: 'laundry' }
      ],
      outcomes: [
        { id: 'disculpa_vecina', label: 'La vecina se disculpa y mueve el tendedero', when: 'default', speech: '¡Ay perdón, vecino! Ya la exprimo bien.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'roce_vecinal', label: 'Queda un pequeño roce entre pisos', when: 'irritable_reactor', speech: 'Todos los martes es lo mismo…', anim: 'argue', effects: { relDelta: -2 } },
        { id: 'cafe_de_paz', label: 'Le baja un cafecito para compensar el susto', when: 'friend_witnessed', speech: 'Toma este café colado por las goticas.', anim: 'give', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'tendedero_goteo', importance: 1, emotion: 'amused', callbackLines: ['Ya aprendimos a no caminar pegados debajo del tendedero.'] }
    }),

    def({
      id: 'vecindad_basura_puerta_ajena',
      category: 'vivienda_vecindad',
      title: 'Funda de basura dejada frente a la puerta equivocada',
      severity: 2,
      sensory: 'smell',
      attribution: 'ambiguous',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['trash_overflow', 'world_scan'],
      condition: { check: 'sanitation_or_residential' },
      startVariants: [
        { id: 'funda_rota', text: 'Una funda de basura mal cerrada aparece frente a un portal.', anim: 'doubt', bubble: '¿Quién dejó esta basura frente a mi puerta?' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Cada quien ponga su basura en su esquina!', '¡Después vienen los perros y la riegan entera!'] },
        investigar: { anim: 'think', move: 'approach', lines: ['Déjame ver si el camión pasó hoy por aquí.'] },
        intervenir: { anim: 'carry', move: 'approach', lines: ['Déjame moverla al zafacón grande antes de que la rompan.'] }
      },
      developments: [
        { id: 'perro_olfatea', text: 'Un perro curioso se acerca a olfatear la funda.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'movida_zafacon', label: 'La mueven al zafacón y evitan reguero', when: 'has_helper', speech: 'Listo, así no la riegan en la acera.', anim: 'carry', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'reguero_acera', label: 'Se rompe la funda y hay que barrer', when: 'default', speech: '¡Ay no, ahora toca buscar la escoba!', anim: 'sweep', effects: { relDelta: -1 } },
        { id: 'dueno_aparece', label: 'El vecino responsable sale apenado a recogerla', when: 'high_cohesion', speech: 'Perdón, la puse ahí mientras sacaba la otra.', anim: 'wave', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'basura_puerta', importance: 1, emotion: 'annoyed', callbackLines: ['Qué bueno cuando la cuadra se mantiene limpia.'] }
    }),

    def({
      id: 'vecindad_prestamo_sal_azucar',
      category: 'vivienda_vecindad',
      title: 'Vecino toca la puerta pidiendo sal, azúcar o café',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 11,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'tacita_azucar', text: 'Un vecino se acerca con una tacita vacía sonriendo apenado.', anim: 'knock', bubble: 'Vecino, ¿me prestas un chin de azúcar que me quedé a mitad del café?' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['¡Claro que sí! Lleva de más, que entre vecinos no se niega.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Pero me guardas una tacita de ese café!'] },
        retirarse: { anim: 'talk', move: 'stay', lines: ['Ahorita mismo estoy seco también, perdona.'] }
      },
      developments: [
        { id: 'conversacion_puerta', text: 'Aprovechan para intercambiar un par de noticias del barrio.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'comparte_y_gana_confianza', label: 'Comparte con gusto y refuerza la amistad vecinal', when: 'has_helper', speech: 'Mil gracias, ahorita te paso un poquito de lo que cocine.', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'sin_existencia', label: 'No tiene en ese momento y le indica el colmado', when: 'default', speech: 'No tengo ni un grano, voy yo mismo al colmado ahora.', anim: 'talk', effects: { relDelta: 0 } },
        { id: 'devuelve_comida', label: 'Más tarde devuelve el favor con un plato caliente', when: 'friend_witnessed', speech: 'Toma, que hice moro de más hoy.', anim: 'give', effects: { hungerDelta: 15, relDelta: 3 } }
      ],
      memory: { tag: 'prestamo_vecinal', importance: 1, emotion: 'warm', callbackLines: ['Un vecino que te presta azúcar vale oro.'] }
    }),

    def({
      id: 'vecindad_parqueo_marquesina',
      category: 'vivienda_vecindad',
      title: 'Vehículo estacionado bloqueando una marquesina',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['vehicle_park', 'world_scan'],
      condition: { check: 'near_vehicle_or_home' },
      startVariants: [
        { id: 'bocina_marquesina', text: 'Alguien toca la bocina esperando que muevan un carro mal parqueado.', anim: 'argue', bubble: '¡De quién es ese carro que tapó la salida!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'approach', lines: ['¡No ven el letrero de no estacionar!'] },
        informar: { anim: 'talk', move: 'approach', lines: ['El dueño entró a la barbería hace cinco minutos.'] },
        intervenir: { anim: 'wave', move: 'approach', lines: ['Déjame ir a llamarlo ahora mismo.'] }
      },
      developments: [
        { id: 'buscan_dueno', text: 'Tocan en los locales cercanos buscando al conductor.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'mueve_rapido', label: 'El conductor sale corriendo, se disculpa y lo mueve', when: 'default', speech: '¡Perdón, era solo un minutico! Ya lo muevo.', anim: 'run', effects: { relDelta: 0 } },
        { id: 'discusion_callejera', label: 'Se intercambian palabras fuertes antes de despejar', when: 'irritable_reactor', speech: '¡La calle no es tu parqueo privado!', anim: 'argue', effects: { relDelta: -3 } },
        { id: 'vecino_guia', label: 'Un vecino ayuda a maniobrar y despeja en segundos', when: 'has_helper', speech: 'Dale para atrás suave… ¡listo, pasaste!', anim: 'wave', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'parqueo_marquesina', importance: 1, emotion: 'annoyed', callbackLines: ['Por aquí hay que parquear con lupa para no trancar a nadie.'] }
    }),

    def({
      id: 'vecindad_gotera_tuberia',
      category: 'vivienda_vecindad',
      title: 'Tubería goteando en el pasillo o pared compartida',
      severity: 2,
      sensory: 'sight',
      attribution: 'environmental',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'home_issue'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'charco_pasillo', text: 'Un hilito de agua corre desde una junta floja formando un charco.', anim: 'doubt', bubble: 'Mira esa tubería botando agua otra vez.' }
      ],
      reactions: {
        investigar: { anim: 'crouch', move: 'approach', lines: ['Parece que solo necesita teflón y apretar la rosca.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Si no cierran la llave de paso se va a llenar el pasillo.'] },
        ayudar: { anim: 'wrench', move: 'approach', lines: ['Déjame traer la llave inglesa y la apretamos ahora.'] }
      },
      developments: [
        { id: 'cubeta_emergencia', text: 'Colocan una cubeta debajo mientras buscan herramienta.', anim: 'use' }
      ],
      outcomes: [
        { id: 'reparada_en_sitio', label: 'Logran apretar la junta y detener la fuga', when: 'has_helper', speech: '¡Seco! Ya no bota ni una gota.', anim: 'wrench', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'cubeta_temporal', label: 'Queda con una cubeta hasta que venga el plomero', when: 'default', speech: 'Mañana temprano llamamos al plomero.', anim: 'talk', effects: { relDelta: 0 } },
        { id: 'charco_resbalon', label: 'Alguien pisa el charco y casi resbala', when: 'irritable_reactor', speech: '¡Epa, pongan un trapo que casi me caigo!', anim: 'dodge', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'gotera_vecinal', importance: 1, emotion: 'helpful', callbackLines: ['Aquella tubería no volvió a molestar desde que la apretaron.'] }
    }),

    def({
      id: 'vecindad_humo_parrilla',
      category: 'vivienda_vecindad',
      title: 'Humo sabroso de fogón o parrilla entra por las ventanas',
      severity: 1,
      sensory: 'smell',
      attribution: 'environmental',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'eat_food'],
      condition: { check: 'meal_hours' },
      startVariants: [
        { id: 'aroma_asado', text: 'Una nube de humo con olor a carne asada y orégano cruza la cuadra.', anim: 'cook' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Ese olor está ilegal sin invitar!', '¡Ya voy buscando mi plato hondo!'] },
        protestar: { anim: 'argue', move: 'retreat', lines: ['¡Ay, me van a ahumar la ropa tendida!'] },
        observar: { anim: 'talk', move: 'face', lines: ['¡Qué rico huele esa cocina hoy!'] }
      },
      developments: [
        { id: 'vecinos_se_acercan', text: 'Varios vecinos se asoman siguiendo el aroma.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'comparten_bocado', label: 'El cocinero brinda probaditas y se arma un coro sabroso', when: 'has_helper', speech: '¡Prueben un chin que quedó en su punto!', anim: 'give', effects: { hungerDelta: 12, relDelta: 2 } },
        { id: 'recogen_ropa', label: 'La vecina corre a recoger la ropa antes de que coja humo', when: 'irritable_reactor', speech: 'Avisa cuando prendas carbón, por Dios.', anim: 'laundry', effects: { relDelta: -1 } },
        { id: 'antojo_general', label: 'Todos quedan con hambre y buen humor', when: 'default', speech: 'Me abrieron el apetito de golpe.', anim: 'cheer', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'humo_parrilla', importance: 1, emotion: 'warm', callbackLines: ['Todavía sueño con aquel olor a parrilla en la tarde.'] }
    }),

    // =========================================================================
    // 5. TRANSPORTE PÚBLICO Y PRIVADO (7)
    // =========================================================================
    def({
      id: 'transporte_sin_gasolina',
      category: 'transporte_transito',
      title: 'Vehículo se queda sin gasolina en plena vía',
      severity: 3,
      sensory: 'sound',
      attribution: 'direct',
      range: 18,
      allowsNpcOnly: true,
      cooldownMin: 120,
      maxDurationSec: 36,
      persistence: 'medium',
      triggerEvents: ['vehicle_fuel_empty', 'world_scan'],
      condition: { check: 'vehicle_out_of_fuel' },
      startVariants: [
        { id: 'motor_tose', text: 'El motor tose dos veces y se apaga en medio del carril.', anim: 'panic', bubble: '¡Se me secó el tanque justo aquí!' },
        { id: 'empujando_orilla', text: 'El conductor baja mirando el tanque vacío con las luces de emergencia.', anim: 'doubt', bubble: '¡Maldita sea, me quedé sin gasolina!' }
      ],
      eligibleActors: { maxReactors: 5, roles: ['mechanic', 'neighbor', 'driver', 'friend'] },
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Tranquilo vecino, tengo un galoncito de reserva en el patio.', 'Ven, ayúdame a orillarlo primero y resolvemos.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Muévelo pa’ la orilla que estás haciendo tapón!', '¡Cómo salen sin chequear la gasolina!'] },
        intervenir: { anim: 'wrench', move: 'approach', lines: ['Déjame ver, yo soy mecánico; oríllalo y te consigo combustible.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡A empujar se ha dicho, ejercicio gratis!'] }
      },
      developments: [
        { id: 'bocinas_atras', text: 'Los carros que vienen detrás reducen velocidad y tocan bocina.', anim: 'argue', bubble: '¡Oríllenlo, por favor!' },
        { id: 'buscando_ayuda', text: 'El conductor decide si esperar ayuda, empujar o ir a pie por gasolina.', anim: 'think' }
      ],
      outcomes: [
        { id: 'vecino_ayuda', label: 'Un vecino le presta gasolina o ayuda a empujarlo', when: 'has_neighbor_helper', speech: 'Toma este poquito que te da pa’ llegar a la bomba.', anim: 'give', effects: { fuelDelta: 22, relDelta: 3, repDelta: 1 } },
        { id: 'abandona_temporalmente', label: 'El conductor deja el vehículo orillado y sale a pie a buscar combustible', when: 'no_helper_leaves', speech: 'Lo dejo bien pegado al contén y vuelvo con un galón.', anim: 'walk', effects: { vehicleParked: true, energyDelta: -5 } },
        { id: 'conductores_protestan', label: 'Otros conductores protestan por la obstrucción del carril', when: 'traffic_protest', speech: '¡Qué tapón armaste en hora pico!', anim: 'argue', effects: { repDelta: -2, relDelta: -1 } },
        { id: 'mecanico_interviene', label: 'Un mecánico conocido interviene y resuelve rápido', when: 'has_mechanic', speech: 'Ven, que yo siempre ando con reserva en el taller.', anim: 'wrench', effects: { fuelDelta: 35, engineDelta: 5, relDelta: 3 } },
        { id: 'transito_esquiva', label: 'El tránsito esquiva el vehículo y nadie se detiene a ayudar', when: 'default', speech: 'Nadie se para… tocará resolver solo.', anim: 'tired', effects: { energyDelta: -4 } }
      ],
      memory: {
        tag: 'sin_gasolina',
        importance: 2,
        emotion: 'memorable',
        callbackLines: [
          'Oye, ¿ya llenaste el tanque o te vuelvo a buscar un galón?',
          'Qué lío aquel día sin gasolina en plena calle.'
        ]
      }
    }),

    def({
      id: 'transporte_averia_esquina',
      category: 'transporte_transito',
      title: 'Un conductor ayuda a otro con una avería',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['vehicle_breakdown', 'world_scan'],
      condition: { check: 'near_road_or_vehicle' },
      startVariants: [
        { id: 'bonete_abierto', text: 'Un vehículo se detiene con el bonete abierto echando un poco de vapor.', anim: 'doubt', bubble: 'Se calentó esto de golpe…' },
        { id: 'llanta_baja', text: 'Un conductor mira una goma desinflada buscando el gato.', anim: 'crouch' }
      ],
      reactions: {
        ayudar: { anim: 'wrench', move: 'approach', lines: ['Espera que se enfríe un chin, yo tengo agua y cables aquí.', 'Saca la de repuesto que entre dos la cambiamos en cinco minutos.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Uf, parece radiador o batería.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Pongan el triángulo que casi los choco!'] }
      },
      developments: [
        { id: 'revision_motor', text: 'Dos conductores revisan el motor y prueban encender.', anim: 'wrench' }
      ],
      outcomes: [
        { id: 'arranca_con_ayuda', label: 'Logran arrancarlo gracias a la ayuda de otro conductor', when: 'has_helper', speech: '¡Prendió! Dios te bendiga, hermano.', anim: 'cheer', effects: { engineDelta: 12, relDelta: 3, repDelta: 1 } },
        { id: 'espera_mecanico', label: 'Llamaron al Taller de Chino para remolque', when: 'has_mechanic', speech: 'Chino ya viene en camino con la herramienta.', anim: 'phone', effects: { relDelta: 1 } },
        { id: 'orillado_solo', label: 'Queda orillado esperando enfriar el motor', when: 'default', speech: 'Le voy a dar diez minutos a ver si baja la temperatura.', anim: 'tired', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'averia_calle', importance: 2, emotion: 'grateful', callbackLines: ['En la calle uno nunca sabe cuándo le toca recibir una mano.'] }
    }),

    def({
      id: 'transporte_bocinazo_tapon',
      category: 'transporte_transito',
      title: 'Concierto de bocinas en pequeño tapón',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 18,
      allowsNpcOnly: true,
      triggerEvents: ['traffic_jam', 'world_scan'],
      condition: { check: 'near_road' },
      startVariants: [
        { id: 'tapón_esquina', text: 'Dos carros trancan la intersección y arrancan las bocinas.', anim: 'argue', bubble: '¡Avanza, que ya cambió a verde!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Tocar bocina no hace volar el carro de alante!', '¡Qué ruido infernal a esta hora!'] },
        intervenir: { anim: 'wave', move: 'approach', lines: ['¡Dale suave tú primero, que el otro te da paso!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Orquesta sinfónica de la hora pico!'] }
      },
      developments: [
        { id: 'peaton_dirige', text: 'Un peatón hace señas con las manos para destrabar el cruce.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'cruce_destrabado', label: 'Un vecino organiza el paso y fluye el tránsito', when: 'has_helper', speech: '¡Así era, gracias mi hermano!', anim: 'wave', effects: { relDelta: 1, repDelta: 1 } },
        { id: 'tension_breve', label: 'Se lanzan un par de gritos y siguen su camino', when: 'default', speech: '¡Aprende a manejar primero!', anim: 'argue', effects: { relDelta: -1 } },
        { id: 'saludo_inesperado', label: 'Se reconocen como conocidos y terminan saludándose', when: 'friend_witnessed', speech: '¡Ay, eras tú! ¡Pasa tranquilo, compai!', anim: 'cheer', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'tapon_bocinas', importance: 1, emotion: 'annoyed', callbackLines: ['Ese cruce a las cinco siempre es un rompecabezas.'] }
    }),

    def({
      id: 'transporte_pasajero_sin_menudo',
      category: 'transporte_transito',
      title: 'Pasajero sin menudo al pagar la guagua o motoconcho',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['transit_board', 'world_scan'],
      condition: { check: 'near_road' },
      startVariants: [
        { id: 'pasaje_grande', text: 'Un pasajero saca un billete grande al bajarse y el chofer niega con la cabeza.', anim: 'pay', bubble: 'Chofer, solo tengo este grande.' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡A esta hora nadie tiene cambio de eso, avisen al subir!'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Cobra el de él también, yo te doy menudo aquí.'] },
        observar: { anim: 'idle', move: 'face', lines: ['Siempre el mismo tema con el pasaje.'] }
      },
      developments: [
        { id: 'cambio_en_colmado', text: 'Cruzan un segundo al colmado de la esquina a cambiar.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'otro_pasajero_cubre', label: 'Otro pasajero cubre el pasaje y queda agradecido', when: 'has_helper', speech: 'Mil gracias, te lo devuelvo cuando nos veamos.', anim: 'handshake', effects: { relDelta: 2 } },
        { id: 'cambia_esquina', label: 'Cambia en el colmado y paga completo', when: 'default', speech: 'Toma tu pasaje exacto, disculpa la demora.', anim: 'pay', effects: { relDelta: 0 } },
        { id: 'chofer_perdona', label: 'El chofer lo conoce y se lo deja para mañana', when: 'friend_witnessed', speech: 'Mañana me lo das, sube tranquilo.', anim: 'wave', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'pasaje_menudo', importance: 1, emotion: 'grateful', callbackLines: ['Siempre guardo monedas pa’ la guagua desde aquel día.'] }
    }),

    def({
      id: 'transporte_roce_retrovisor',
      category: 'transporte_transito',
      title: 'Roce leve entre vehículos sin heridos',
      severity: 3,
      sensory: 'sound',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['vehicle_accident', 'world_scan'],
      condition: { check: 'near_road' },
      startVariants: [
        { id: 'frenazo_roce', text: 'Se oye un frenazo seco y un roce leve en el guardalodos.', anim: 'panic', bubble: '¡Epa! ¡Me rayaste el espejo!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'approach', lines: ['¡Te metiste sin poner direccional!'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Cálmense, que eso no fue nada grave, solo un rayoncito.'] },
        investigar: { anim: 'crouch', move: 'approach', lines: ['Déjame ver… eso sale con un poquito de pasta de pulir.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['¡Uh, se dieron un besito en la esquina!'] }
      },
      developments: [
        { id: 'inspeccion_dano', text: 'Ambos conductores bajan y revisan el raspón con cara seria.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'arreglo_amistoso', label: 'Acuerdan un arreglo amistoso rápido y siguen', when: 'has_helper', speech: 'No vale la pena perder el día por un rayón, sigue tranquilo.', anim: 'handshake', effects: { relDelta: 1 } },
        { id: 'pago_danos', label: 'El responsable paga una pequeña compensación en el acto', when: 'has_money', speech: 'Toma pa’ la pintura y quedamos en paz.', anim: 'pay', effects: { cashDelta: -25, relDelta: 1 } },
        { id: 'discusion_caliente', label: 'Se van molestos echándose la culpa mutuamente', when: 'default', speech: '¡La próxima vez maneja con los ojos abiertos!', anim: 'argue', effects: { relDelta: -3 } }
      ],
      memory: { tag: 'roce_vehicular', importance: 2, emotion: 'tense', callbackLines: ['Por suerte aquel roce en la esquina no pasó a mayores.'] }
    }),

    def({
      id: 'transporte_charco_salpicado',
      category: 'transporte_transito',
      title: 'Vehículo pasa rápido por un charco y salpica a un peatón',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'rain_or_wet_road' },
      startVariants: [
        { id: 'ola_charco', text: 'Un carro cruza un charco rápido y levanta un abanico de agua hacia la acera.', anim: 'dodge', bubble: '¡Ay, me bañó entero!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Animal, reduce cuando hay charco!', '¡Me dañaste la ropa limpia!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Te mojó mucho? Toma esta servilleta.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ducha gratis del municipio!'] }
      },
      developments: [
        { id: 'sacudiendo_ropa', text: 'El peatón se sacude los pantalones bajo un alero.', anim: 'tired' }
      ],
      outcomes: [
        { id: 'conductor_se_disculpa', label: 'El conductor frena y se disculpa por la ventana', when: 'has_helper', speech: '¡Perdón, no vi el hoyo con agua!', anim: 'wave', effects: { hygieneDelta: -6, relDelta: 0 } },
        { id: 'sigue_de_largo', label: 'El carro sigue de largo dejando al peatón empapado', when: 'default', speech: 'Ni frenó el sinvergüenza…', anim: 'argue', effects: { hygieneDelta: -10, dirtyClothesDelta: 15 } },
        { id: 'vecino_ayuda_secar', label: 'Un comerciante le presta una toalla para secarse', when: 'has_cleaner_or_clerk', speech: 'Pasa por aquí y sécate un poco.', anim: 'give', effects: { hygieneDelta: -3, relDelta: 2 } }
      ],
      memory: { tag: 'charco_salpicado', importance: 1, emotion: 'annoyed', callbackLines: ['Cuando llueve me alejo dos metros del contén, ya aprendí.'] }
    }),

    def({
      id: 'transporte_moto_no_enciende',
      category: 'transporte_transito',
      title: 'Motor o pasola que se niega a encender',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'vehicle_breakdown'],
      condition: { check: 'near_road_or_vehicle' },
      startVariants: [
        { id: 'patada_moto', text: 'Le da tres patadas al arranque y el motor solo tose.', anim: 'use', bubble: '¡Hoy amaneciste mañoso!' }
      ],
      reactions: {
        ayudar: { anim: 'wrench', move: 'approach', lines: ['Cierra el ahogador y dale suave, a ver si prende.', 'Empújalo en segunda que yo te doy impulso.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Habla con él bonito, que está celoso!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'prueba_bujia', text: 'Revisa el cable de la bujía y vuelve a intentar.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'prende_al_empujar', label: 'Arranca al empujón con ayuda de un vecino', when: 'has_helper', speech: '¡Ahí rugió! Gracias, compai.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'prende_solo', label: 'Al cuarto intento enciende echando humo', when: 'default', speech: 'Por fin prendió esta bendita pasola.', anim: 'ride', effects: { relDelta: 0 } },
        { id: 'toca_taller', label: 'Tiene que llevarla empujando al Taller de Chino', when: 'has_mechanic', speech: 'Esto es bujía sucia, vamos pa’ donde Chino.', anim: 'walk', effects: { energyDelta: -4 } }
      ],
      memory: { tag: 'moto_manosa', importance: 1, emotion: 'amused', callbackLines: ['¿Ya te prende el motor a la primera o sigue haciendo berrinche?'] }
    }),

    // =========================================================================
    // 6. ANIMALES (7)
    // =========================================================================
    def({
      id: 'animal_perro_hambriento',
      category: 'animales',
      title: 'Una persona alimenta a un perro callejero',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['animal_feed', 'world_scan'],
      condition: { check: 'has_stray_animal' },
      eligibleActors: { includeAnimals: true, maxReactors: 4 },
      startVariants: [
        { id: 'perro_mirando', text: 'Un perro viralata se sienta moviendo la cola frente a quien come.', anim: 'sit' },
        { id: 'compartiendo_comida', text: 'Alguien parte un pedazo de pan y se agacha a dárselo a un perro callejero.', anim: 'crouch', bubble: 'Toma muchacho, come tranquilo.' }
      ],
      reactions: {
        preocuparse: { anim: 'cheer', move: 'approach', lines: ['¡Qué lindo gesto! Ese perrito siempre anda por aquí.', 'Pobrecito, tenía cara de hambre.'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Déjame ponerle también un platito con agua fresca.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['No le des justo en la puerta del negocio que luego no se va.'] }
      },
      developments: [
        { id: 'perro_agradece', text: 'El perro come rápido y sigue moviendo la cola feliz.', anim: 'eat' }
      ],
      outcomes: [
        { id: 'perro_satisfecho', label: 'El perro come y recibe agua fresca de los vecinos', when: 'has_helper', speech: 'Qué buen corazón tienes con los animales.', anim: 'cheer', effects: { feedAnimal: true, relDelta: 2, repDelta: 1 } },
        { id: 'perro_acompanante', label: 'El perro lo sigue agradecido media cuadra', when: 'default', speech: 'Mira, ya te ganaste un guardaespaldas.', anim: 'walk', effects: { feedAnimal: true, relDelta: 1 } },
        { id: 'mueven_esquina', label: 'Le ponen la comida en la sombra de la esquina para no estorbar', when: 'irritable_reactor', speech: 'Ven, ponle el plato aquí bajo el árbol.', anim: 'crouch', effects: { feedAnimal: true } }
      ],
      memory: { tag: 'alimentar_perro', importance: 1, emotion: 'warm', callbackLines: ['Ese perrito te mueve la cola desde que te ve venir.'] }
    }),

    def({
      id: 'animal_gato_mostrador',
      category: 'animales',
      title: 'Gato curioso se sube a un techo o mostrador',
      severity: 1,
      sensory: 'sight',
      attribution: 'environmental',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'has_any_animal' },
      eligibleActors: { includeAnimals: true, maxReactors: 4 },
      startVariants: [
        { id: 'gato_siesta', text: 'Un gato se acomoda tranquilamente sobre unas cajas en la entrada.', anim: 'sit' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ese es el verdadero gerente del local!'] },
        intervenir: { anim: 'wave', move: 'approach', lines: ['¡Sape, michi! Bájate de ahí antes de que tumbes algo.'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Mira qué fresco duerme ese gato.'] }
      },
      developments: [
        { id: 'gato_ignora', text: 'El gato parpadea lento sin hacer caso al primer llamado.', anim: 'idle' }
      ],
      outcomes: [
        { id: 'gato_baja_suave', label: 'Lo bajan con cariño y le rascan la cabeza', when: 'has_helper', speech: 'Venga michi, al suelo.', anim: 'crouch', effects: { relDelta: 1 } },
        { id: 'gato_se_queda', label: 'El dueño se ríe y lo deja dormir en su esquina', when: 'default', speech: 'Déjalo ahí, que espanta los ratones.', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'tumba_lata', label: 'Al saltar tumba una lata vacía haciendo ruido', when: 'irritable_reactor', speech: '¡Ay, el susto que me dio ese gato!', anim: 'dodge', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'gato_mostrador', importance: 1, emotion: 'amused', callbackLines: ['El gato del barrio hace lo que le da la gana, jaja.'] }
    }),

    def({
      id: 'animal_perro_ladra_desconocido',
      category: 'animales',
      title: 'Perro ladra insistentemente a un desconocido o sospechoso',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'has_any_animal' },
      eligibleActors: { includeAnimals: true, maxReactors: 4 },
      startVariants: [
        { id: 'ladrido_alerta', text: 'Un perro comienza a ladrar fuerte bloqueando el paso en la acera.', anim: 'panic' }
      ],
      reactions: {
        intervenir: { anim: 'wave', move: 'approach', lines: ['¡Quietecito, ven acá! No muerde, es pura bulla.'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor cruzo por la otra acera…'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ese perro tiene mejor alarma que el Consorcio!'] }
      },
      developments: [
        { id: 'dueno_calma', text: 'Un vecino silba para calmar al perro.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'perro_se_calma', label: 'El dueño lo llama y el perro se calma enseguida', when: 'has_helper', speech: 'Disculpa el susto, es muy celoso con su puerta.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'cruce_acera', label: 'El peatón rodea por la otra acera sin problema', when: 'default', speech: 'Más vale prevenir…', anim: 'walk', effects: { relDelta: 0 } },
        { id: 'se_hacen_amigos', label: 'Le extiende la mano suave y el perro deja de ladrar', when: 'friend_witnessed', speech: 'Mira, ya te cogió confianza.', anim: 'crouch', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'perro_ladra', importance: 1, emotion: 'alert', callbackLines: ['A ese perro de la esquina ya le caíste bien.'] }
    }),

    def({
      id: 'animal_mascota_perdida',
      category: 'animales',
      title: 'Vecino busca a su mascota que se escapó por la puerta',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'has_any_animal' },
      eligibleActors: { includeAnimals: true, maxReactors: 5 },
      startVariants: [
        { id: 'llamando_mascota', text: 'Un vecino camina apurado llamando a su mascota por nombre.', anim: 'wave', bubble: '¡Toby! ¿Alguien vio un perrito con collar azul?' }
      ],
      reactions: {
        ayudar: { anim: 'walk', move: 'approach', lines: ['¡Yo lo vi doblando hacia el colmado hace un minutico!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Vamos a buscarlo rápido antes de que cruce la avenida.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Si lo veo por aquí te aviso enseguida.'] }
      },
      developments: [
        { id: 'busqueda_cuadra', text: 'Dos vecinos miran detrás de los carros estacionados.', anim: 'think' }
      ],
      outcomes: [
        { id: 'mascota_encontrada', label: 'Encuentran a la mascota jugando en la esquina y la devuelven', when: 'has_helper', speech: '¡Aquí está! ¡Mil gracias por ayudarme!', anim: 'cheer', effects: { relDelta: 3, repDelta: 2 } },
        { id: 'regresa_sola', label: 'La mascota vuelve sola moviendo la cola', when: 'default', speech: '¡Bandido, el susto que me hiciste pasar!', anim: 'crouch', effects: { relDelta: 1 } },
        { id: 'sigue_buscando', label: 'Prometen avisar por el chat del barrio si aparece', when: 'irritable_reactor', speech: 'Avisa en el grupo de vecinos para estar pendientes.', anim: 'phone', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'mascota_perdida', importance: 2, emotion: 'grateful', callbackLines: ['No sabes el alivio cuando encontramos al perrito aquel día.'] }
    }),

    def({
      id: 'animal_caca_acera',
      category: 'animales',
      title: 'Excremento de perro en mitad de la acera',
      severity: 2,
      sensory: 'smell',
      attribution: 'ambiguous',
      range: 11,
      allowsNpcOnly: true,
      triggerEvents: ['animal_poop', 'world_scan'],
      condition: { check: 'has_poop_or_animal' },
      startVariants: [
        { id: 'casi_pisa', text: 'Un peatón frena en seco a un centímetro de pisar un regalo en la acera.', anim: 'dodge', bubble: '¡Uy, por un pelo la piso!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Recojan lo de sus perros, por favor!', '¡Así no se puede caminar mirando el celular!'] },
        intervenir: { anim: 'sweep', move: 'approach', lines: ['Déjame recoger eso con una fundita antes de que alguien caiga.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Dicen que pisar eso trae suerte, pero mejor no probar!'] }
      },
      developments: [
        { id: 'aviso_peatones', text: 'Alguien advierte a los que vienen caminando detrás.', anim: 'wave', bubble: '¡Cuidado ahí en el medio!' }
      ],
      outcomes: [
        { id: 'recogido_limpio', label: 'Alguien lo recoge con funda y limpia la acera', when: 'has_helper', speech: 'Listo, acera despejada.', anim: 'sweep', effects: { cleanPoop: true, repDelta: 2, relDelta: 1 } },
        { id: 'alguien_pisa', label: 'Un distraído lo pisa y reniega limpiándose en el contén', when: 'default', speech: '¡Maldita sea, justo hoy con zapatos limpios!', anim: 'argue', effects: { hygieneDelta: -4 } },
        { id: 'esquivado_todos', label: 'Todos lo rodean hasta que pasa la brigada de limpieza', when: 'irritable_reactor', speech: 'Ojalá pase el camión pronto.', anim: 'walk', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'acera_sucia', importance: 1, emotion: 'annoyed', callbackLines: ['Ahora siempre miro el suelo al doblar esa esquina.'] }
    }),

    def({
      id: 'animal_gallo_alboroto',
      category: 'animales',
      title: 'Gallo o aves alborotan la mañana en el patio',
      severity: 1,
      sensory: 'sound',
      attribution: 'environmental',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'morning_hours' },
      startVariants: [
        { id: 'canto_insistente', text: 'Un gallo canta tres veces seguidas despertando a media cuadra.', anim: 'idle' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ese despertador no necesita luz ni batería!'] },
        protestar: { anim: 'tired', move: 'face', lines: ['¡Hoy es mi día libre y ese gallo no perdona!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'vecino_bosteza', text: 'Dos vecinos coinciden bostezando en la acera.', anim: 'tired' }
      ],
      outcomes: [
        { id: 'risas_matutinas', label: 'Se ríen del «despertador criollo» y arrancan el día', when: 'default', speech: 'Bueno, ya estamos arriba, a producir.', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'cafe_temprano', label: 'Aprovechan para colar café temprano entre vecinos', when: 'has_helper', speech: 'Ya que nos levantó, vamos por un cafecito.', anim: 'drink', effects: { energyDelta: 6, relDelta: 2 } },
        { id: 'queja_sueno', label: 'Un trasnochado protesta desde su ventana', when: 'irritable_reactor', speech: '¡Que alguien le dé maíz a ese gallo!', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'gallo_manana', importance: 1, emotion: 'amused', callbackLines: ['El gallo del barrio no falla ni un solo día.'] }
    }),

    def({
      id: 'animal_mascota_sedienta',
      category: 'animales',
      title: 'Animal callejero jadeando por calor recibe agua',
      severity: 1,
      sensory: 'sight',
      attribution: 'environmental',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'has_stray_animal' },
      eligibleActors: { includeAnimals: true, maxReactors: 4 },
      startVariants: [
        { id: 'sombra_jadeo', text: 'Un perro echado a la sombra jadea con fuerza por el calor.', anim: 'tired' }
      ],
      reactions: {
        ayudar: { anim: 'crouch', move: 'approach', lines: ['Pobrecito, déjame buscarle un recipiente con agua fresca.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Este calor los mata en la calle.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'bebe_agua', text: 'El animal bebe con ansias del envase improvisado.', anim: 'drink' }
      ],
      outcomes: [
        { id: 'hidratado', label: 'El animal se refresca y los vecinos aplauden el detalle', when: 'has_helper', speech: 'Un vasito de agua no cuesta nada y les salva el día.', anim: 'cheer', effects: { feedAnimal: true, repDelta: 1, relDelta: 2 } },
        { id: 'busca_sombra', label: 'Se mueve a un portal más fresco', when: 'default', speech: 'Al menos ahí le da brisa.', anim: 'walk', effects: { relDelta: 0 } },
        { id: 'adoptado_por_cuadra', label: 'El colmado decide dejarle un envase fijo afuera', when: 'high_cohesion', speech: 'Le vamos a dejar su vasija fija en la esquina.', anim: 'give', effects: { feedAnimal: true, repDelta: 2 } }
      ],
      memory: { tag: 'agua_perrito', importance: 1, emotion: 'warm', callbackLines: ['Qué bien quedó esa vasija de agua en la esquina.'] }
    }),

    // =========================================================================
    // 7. SALUD (7)
    // =========================================================================
    def({
      id: 'salud_mareo_calle',
      category: 'salud',
      title: 'Mareo repentino por hambre o calor en la vía',
      severity: 3,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['low_vitals', 'world_scan'],
      condition: { check: 'low_hunger_or_energy', threshold: 22 },
      startVariants: [
        { id: 'apoyo_pared', text: 'Se detiene sujetándose de una pared con la vista nublada.', anim: 'dazed', bubble: 'Uf… me dio un bajón de presión.' },
        { id: 'sentado_conten', text: 'Se sienta de golpe en el contén respirando hondo.', anim: 'sit' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Oye! ¿Estás bien? Siéntate aquí a la sombra.', 'Te ves pálido, ¿comiste algo hoy?'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma este poquito de agua con azúcar, bébelo despacio.'] },
        pedir_ayuda: { anim: 'wave', move: 'stay', lines: ['¡Vecino, trae una silla y agua fría rápido!'] }
      },
      developments: [
        { id: 'reanimacion_suave', text: 'Lo abanican un poco mientras recupera el color.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'recupera_con_ayuda', label: 'Vecinos le dan agua y un bocado y se recupera', when: 'has_helper', speech: 'Ya me siento mejor, mil gracias de verdad.', anim: 'drink', effects: { hungerDelta: 12, thirstDelta: 15, energyDelta: 10, relDelta: 3 } },
        { id: 'acompanado_botica', label: 'Alguien lo acompaña hasta la Botica de Doña Milagros', when: 'friend_witnessed', speech: 'Ven, camina apoyado en mí hasta la botica.', anim: 'walk', effects: { hpDelta: 8, relDelta: 3 } },
        { id: 'sigue_debil', label: 'Descansa solo unos minutos y sigue despacio', when: 'default', speech: 'Tengo que comer algo cuanto antes…', anim: 'tired', effects: { energyDelta: 4 } }
      ],
      memory: { tag: 'mareo_calle', importance: 2, emotion: 'grateful', callbackLines: ['¿Cómo seguiste después de aquel bajón? Cuídate mucho.'] }
    }),

    def({
      id: 'salud_tos_espacio_cerrado',
      category: 'salud',
      title: 'Acceso de tos fuerte dentro de un local',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'enter_building'],
      condition: { check: 'is_ill_or_rain' },
      startVariants: [
        { id: 'tos_seca', text: 'Tose varias veces tapándose con el codo mientras compra.', anim: 'hit', bubble: '*cof, cof* Esta gripe no me suelta…' }
      ],
      reactions: {
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Salud… deja darme dos pasos pa’ atrás por si acaso.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Esa tos suena fea! Hazte un té de jengibre con limón.'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma una menta para la garganta, mi hermano.'] }
      },
      developments: [
        { id: 'consejos_caseros', text: 'Dos vecinos recomiendan distintos remedios caseros a la vez.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'remedio_casero', label: 'Recibe una menta y consejo para pasar por la botica', when: 'has_helper', speech: 'Gracias, ahora mismo paso por donde Doña Milagros.', anim: 'talk', effects: { hpDelta: 4, relDelta: 2 } },
        { id: 'distancia_prudente', label: 'La gente mantiene distancia amable mientras termina', when: 'default', speech: 'Perdonen, ya salgo rápido.', anim: 'walk', effects: { relDelta: 0 } },
        { id: 'queja_sin_cuidado', label: 'Alguien protesta por andar enfermo sin cuidarse', when: 'irritable_reactor', speech: 'Tápate bien que nos vas a pegar esa gripe.', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'gripe_local', importance: 1, emotion: 'concerned', callbackLines: ['¿Ya se te quitó aquella tos fuerte?'] }
    }),

    def({
      id: 'salud_visita_vecino_enfermo',
      category: 'salud',
      title: 'Un vecino visita a otro que está enfermo',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'npc_ill_or_residential' },
      startVariants: [
        { id: 'sopa_caliente', text: 'Un vecino toca la puerta llevando una cantina de sopa caliente.', anim: 'carry', bubble: 'Te traje un caldito de pollo, ¿cómo amaneciste?' }
      ],
      reactions: {
        preocuparse: { anim: 'talk', move: 'approach', lines: ['Dile que se mejore pronto, cualquier mandado que necesite me avisan.'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Si hace falta algo de la botica yo voy ahorita.'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Así es que deben ser los vecinos de verdad.'] }
      },
      developments: [
        { id: 'charla_puerta', text: 'Conversan brevemente en la puerta sobre cómo va la fiebre.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'alivio_solidario', label: 'El enfermo recibe comida y ánimo y mejora más rápido', when: 'has_helper', speech: 'Dios te pague, ese caldito me cae de maravilla.', anim: 'handshake', effects: { hpDelta: 10, relDelta: 3, repDelta: 1 } },
        { id: 'encargo_botica', label: 'Le hacen el mandado de las medicinas en la botica', when: 'friend_witnessed', speech: 'No salgas con sereno, yo te traigo las pastillas.', anim: 'walk', effects: { hpDelta: 12, relDelta: 3 } },
        { id: 'visita_corta', label: 'Saluda breve para dejarlo descansar', when: 'default', speech: 'Descansa mucho, paso mañana a ver cómo sigues.', anim: 'wave', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'visita_enfermo', importance: 2, emotion: 'warm', callbackLines: ['Nunca olvido cuando trajiste ese caldo en mi enfermedad.'] }
    }),

    def({
      id: 'salud_raspon_acera',
      category: 'salud',
      title: 'Pequeño corte o raspón al tropezar en la acera',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['player_injured', 'world_scan'],
      condition: { check: 'is_injured_or_outdoor' },
      startVariants: [
        { id: 'rodilla_raspada', text: 'Se sacude la rodilla tras rozar un borde roto de la acera.', anim: 'hit', bubble: '¡Ay! Me raspé con ese cemento roto.' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Cuidado! ¿Te cortaste profundo?'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Ven, tengo alcohol y gasa aquí mismo en el mostrador.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Ese hoyo lleva meses así y nadie lo arregla!'] }
      },
      developments: [
        { id: 'curacion_rapida', text: 'Limpian el raspón con agua limpia y alcohol.', anim: 'use' }
      ],
      outcomes: [
        { id: 'curado_en_local', label: 'Lo curan en un local cercano y sigue tranquilo', when: 'has_helper', speech: 'Arde un chin pero ya quedó limpio, gracias.', anim: 'handshake', effects: { hpDelta: 8, relDelta: 2 } },
        { id: 'solo_susto', label: 'Se limpia solo y sigue cojeando un poquito', when: 'default', speech: 'No fue nada, solo el susto.', anim: 'walk', effects: { hpDelta: -2 } },
        { id: 'senalan_hoyo', label: 'Ponen una caja o rama señalando el borde roto', when: 'high_cohesion', speech: 'Pongamos esta señal pa’ que no se caiga otro.', anim: 'use', effects: { repDelta: 1 } }
      ],
      memory: { tag: 'raspon_acera', importance: 1, emotion: 'grateful', callbackLines: ['Por suerte aquella caída solo fue un raspón.'] }
    }),

    def({
      id: 'salud_resaca_matutina',
      category: 'salud',
      title: 'Resaca evidente en la mañana tras noche larga',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'morning_drunk_or_tired' },
      startVariants: [
        { id: 'ojos_entrecerrados', text: 'Camina lento tapándose los ojos del sol mañanero.', anim: 'tired', bubble: 'Ay mi cabeza… hoy el sol suena demasiado duro.' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Anoche estabas cantando y hoy no aguantas la luz!', '¡Jajaja, a pagar la factura del coro!'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Tómate un agua de coco bien fría o un caldo, eso te levanta.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'buscando_cafe', text: 'Pide un café negro bien cargado sin hablar mucho.', anim: 'drink' }
      ],
      outcomes: [
        { id: 'cafe_salvador', label: 'Un café y agua fría lo devuelven a la vida', when: 'has_helper', speech: 'Uf, esto sí me está reviviendo.', anim: 'drink', effects: { energyDelta: 10, thirstDelta: 10, relDelta: 1 } },
        { id: 'broma_amistosa', label: 'Los amigos lo relajan un rato antes de seguir', when: 'friend_witnessed', speech: 'Ya, ya, no hablen tan duro, jaja.', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'vuelve_a_dormir', label: 'Decide tomarse la mañana suave', when: 'default', speech: 'Hoy voy a media máquina.', anim: 'tired', effects: { energyDelta: -3 } }
      ],
      memory: { tag: 'resaca_manana', importance: 1, emotion: 'amused', callbackLines: ['Aquella mañana no podías ni ver el sol, jaja.'] }
    }),

    def({
      id: 'salud_cola_botica',
      category: 'salud',
      title: 'Fila animada en la botica compartiendo síntomas',
      severity: 1,
      sensory: 'sound',
      attribution: 'environmental',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'consulta_botica', text: 'Dos vecinos comparan remedios esperando turno frente a la botica.', anim: 'talk', bubble: '¿A ti también te dio ese dolor de espalda?' }
      ],
      reactions: {
        informar: { anim: 'talk', move: 'approach', lines: ['Doña Milagros prepara una pomada buenísima para eso.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Si tienes fiebre alta no te confíes, chequéate bien.'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['Pasa tú primero si te sientes muy mal, yo no tengo prisa.'] }
      },
      developments: [
        { id: 'turno_cedido', text: 'Un vecino cede su turno a quien se ve más delicado.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'atencion_rapida', label: 'Le ceden el turno y consigue su medicina rápido', when: 'has_helper', speech: 'Qué amable eres, gracias de corazón.', anim: 'handshake', effects: { hpDelta: 6, relDelta: 2, repDelta: 1 } },
        { id: 'espera_amena', label: 'La espera se hace ligera entre consejos', when: 'default', speech: 'Hablando se pasa rápido la fila.', anim: 'talk', effects: { relDelta: 1 } },
        { id: 'sin_stock_medicina', label: 'Falta un medicamento y recomiendan alternativa', when: 'scarcity', speech: 'Lleva esta otra que hace el mismo efecto.', anim: 'give', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'cola_botica', importance: 1, emotion: 'warm', callbackLines: ['Gracias por cederme el turno en la botica.'] }
    }),

    def({
      id: 'salud_insolacion_sin_agua',
      category: 'salud',
      title: 'Sed extrema tras horas sin beber agua',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['low_vitals', 'world_scan'],
      condition: { check: 'low_thirst', threshold: 25 },
      startVariants: [
        { id: 'boca_seca', text: 'Se detiene buscando dónde comprar agua con la garganta seca.', anim: 'tired', bubble: 'Necesito agua urgente…' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma de mi botella, está limpiecita y fría.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['En el puesto de al lado venden agua fría a buen precio.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'trago_largo', text: 'Bebe varios tragos seguidos agradecido.', anim: 'drink' }
      ],
      outcomes: [
        { id: 'agua_regalada', label: 'Alguien le regala agua fría sin cobrarle', when: 'has_helper', speech: 'Un vaso de agua no se le niega a nadie.', anim: 'give', effects: { thirstDelta: 25, relDelta: 2 } },
        { id: 'compra_agua', label: 'Compra agua en el puesto cercano', when: 'has_money', speech: 'Dame la más fría que tengas.', anim: 'pay', effects: { thirstDelta: 30, cashDelta: -5 } },
        { id: 'sigue_sediento', label: 'Sigue buscando un negocio abierto', when: 'default', speech: 'A ver si el próximo colmado está abierto.', anim: 'walk', effects: { energyDelta: -3 } }
      ],
      memory: { tag: 'sed_calle', importance: 1, emotion: 'grateful', callbackLines: ['Aquel vaso de agua fría me cayó del cielo.'] }
    }),

    // =========================================================================
    // 8. AMISTADES Y RELACIONES SOCIALES (7)
    // =========================================================================
    def({
      id: 'social_reencuentro_amigos',
      category: 'amistades_social',
      title: 'Encuentro inesperado de dos conocidos en la acera',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'player_talk'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'abrazo_esquina', text: 'Dos conocidos se cruzan y se detienen sorprendidos a saludarse.', anim: 'wave', bubble: '¡Epa! ¡Dichosos los ojos que te ven!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Te perdiste del mapa, compai!', '¡Pensé que te habías mudado pa’ la capital!'] },
        ayudar: { anim: 'handshake', move: 'approach', lines: ['Vamos a ponernos al día un minutico aquí.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'charla_animada', text: 'Intercambian noticias recientes del barrio y del trabajo.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'amistad_reforzada', label: 'Se ponen al día y quedan en verse pronto', when: 'default', speech: '¡No te pierdas tanto, pásate por el colmado!', anim: 'handshake', effects: { relDelta: 3, socialDelta: 10 } },
        { id: 'comparten_chisme', label: 'Se intercambian un dato útil del barrio', when: 'has_helper', speech: 'Oye, te paso un dato bueno antes de irme.', anim: 'talk', effects: { relDelta: 2, shareFact: true } },
        { id: 'saludo_rapido', label: 'Van apurados pero se despiden con cariño', when: 'irritable_reactor', speech: 'Voy volando al trabajo, ¡te escribo luego!', anim: 'wave', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'reencuentro_calle', importance: 1, emotion: 'happy', callbackLines: ['Qué bueno fue cruzarte el otro día.'] }
    }),

    def({
      id: 'social_chisme_esquina',
      category: 'amistades_social',
      title: 'Conversación de esquina comentando algo que pasó',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'cuchicheo', text: 'Dos vecinos hablan en voz baja mirando hacia la calle.', anim: 'talk', bubble: '¿Tú supiste lo que pasó ayer por aquí?' }
      ],
      reactions: {
        investigar: { anim: 'think', move: 'approach', lines: ['Cuenta bien, pero sin inventar detalles.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Llegó el noticiero de la esquina!'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Yo en chismes ajenos no me meto.'] }
      },
      developments: [
        { id: 'version_corregida', text: 'Alguien aclara cómo pasaron realmente las cosas.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'rumor_propagado', label: 'El comentario corre entre quienes estaban presentes', when: 'default', speech: 'Bueno, así mismo me lo contaron.', anim: 'talk', effects: { propagateMemory: true, relDelta: 1 } },
        { id: 'desmentido', label: 'Un testigo real desmiente la exageración', when: 'has_helper', speech: 'No fue así, yo estaba ahí y fue una tontería.', anim: 'wave', effects: { repDelta: 1, relDelta: 1 } },
        { id: 'cambio_tema', label: 'Se dan cuenta de que los oyen y cambian de tema', when: 'irritable_reactor', speech: 'Ejem… qué calor hace hoy, ¿verdad?', anim: 'idle', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'chisme_esquina', importance: 1, emotion: 'curious', callbackLines: ['En este barrio las noticias vuelan más rápido que el internet.'] }
    }),

    def({
      id: 'social_invitacion_domino',
      category: 'amistades_social',
      title: 'Invitación espontánea a una mano de dominó o café',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'afternoon_or_evening' },
      startVariants: [
        { id: 'falta_cuarto', text: 'En la mesa de dominó falta el cuarto jugador y llaman a quien pasa.', anim: 'wave', bubble: '¡Ven acá, nos falta una pata para el dominó!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Cuidado que yo doy capicúa sin aviso!'] },
        ayudar: { anim: 'sit', move: 'approach', lines: ['Una manito rápida y sigo mi camino.'] },
        retirarse: { anim: 'wave', move: 'continue', lines: ['Ahorita vuelvo, voy a hacer un mandado primero.'] }
      },
      developments: [
        { id: 'ficha_golpeada', text: 'Suena una ficha golpeando fuerte la mesa entre risas.', anim: 'cheer' }
      ],
      outcomes: [
        { id: 'partida_alegre', label: 'Se echan una mano rápida y suben el ánimo', when: 'has_helper', speech: '¡Trancado! Buena esa partida.', anim: 'cheer', effects: { funDelta: 15, socialDelta: 12, relDelta: 2 } },
        { id: 'promesa_luego', label: 'Declina con amabilidad pero queda invitado para otra tarde', when: 'default', speech: 'Guárdame el puesto para mañana.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'pique_sano', label: 'Terminan con pique sano por una jugada dudosa', when: 'friend_witnessed', speech: '¡Me robaste esa vuelta, revancha mañana!', anim: 'cheer', effects: { funDelta: 10, relDelta: 2 } }
      ],
      memory: { tag: 'mano_domino', importance: 1, emotion: 'happy', callbackLines: ['Todavía me debes la revancha en el dominó.'] }
    }),

    def({
      id: 'social_broma_incomoda',
      category: 'amistades_social',
      title: 'Broma pesada que cae mal y genera incomodidad',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'chiste_pasado', text: 'Alguien suelta una broma demasiado personal y el ambiente se enfría.', anim: 'cheer', bubble: 'Era relajando, no te pongas así…' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['Ese relajo no tiene gracia, respeta.'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Ya, déjenlo ahí, se le fue la mano con el chiste.'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor seguimos hablando otro día.'] }
      },
      developments: [
        { id: 'silencio_tenso', text: 'Hay un silencio incómodo mientras decide si disculparse.', anim: 'doubt' }
      ],
      outcomes: [
        { id: 'disculpa_sincera', label: 'Se disculpa de corazón y liman asperezas', when: 'has_helper', speech: 'Mala mía de verdad, me pasé.', anim: 'handshake', effects: { relDelta: 1 } },
        { id: 'se_va_molesto', label: 'El ofendido se retira serio', when: 'irritable_reactor', speech: 'Cuando aprendas a medirte hablamos.', anim: 'walk', effects: { relDelta: -3 } },
        { id: 'mediacion_amigo', label: 'Un amigo cambia de tema y destensa el momento', when: 'friend_witnessed', speech: 'Vengan, vamos por un jugo frío y olviden eso.', anim: 'talk', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'broma_pesada', importance: 2, emotion: 'tense', callbackLines: ['Hay bromas que mejor dejarlas guardadas.'] }
    }),

    def({
      id: 'social_promesa_olvidada',
      category: 'amistades_social',
      title: 'Reclamo cariñoso por una visita o promesa olvidada',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['player_talk', 'world_scan'],
      condition: { check: 'has_known_npc' },
      startVariants: [
        { id: 'quedaste_pasar', text: 'Un conocido lo detiene señalándolo con una sonrisa seria.', anim: 'talk', bubble: 'Dijiste que ibas a pasar y ni un mensajito mandaste.' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Te agarraron en falta!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Pensé que te había pasado algo porque no apareciste.'] },
        ayudar: { anim: 'talk', move: 'approach', lines: ['Bueno, ya que están aquí, pónganse al día ahora.'] }
      },
      developments: [
        { id: 'excusa_real', text: 'Explica que estuvo liado con el trabajo y los mandados.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'perdonado_cafe', label: 'Lo perdona y acuerdan verse sin falta', when: 'default', speech: 'Está bien, te perdono pero no te pierdas.', anim: 'handshake', effects: { relDelta: 2 } },
        { id: 'resuelve_ahora', label: 'Se quedan conversando unos minutos y saldan la deuda social', when: 'has_helper', speech: 'Ahora sí me pusiste al día, gracias.', anim: 'cheer', effects: { relDelta: 3, socialDelta: 10 } },
        { id: 'resentimiento_leve', label: 'Queda un poquito sentido por el desplante', when: 'irritable_reactor', speech: 'A ver si esta vez sí cumples…', anim: 'walk', effects: { relDelta: -2 } }
      ],
      memory: { tag: 'promesa_visita', importance: 1, emotion: 'warm', callbackLines: ['Al fin cumpliste con la visita.'] }
    }),

    def({
      id: 'social_malentendido_pareja',
      category: 'amistades_social',
      title: 'Pequeño malentendido entre amigos o pareja en público',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'mensaje_visto', text: 'Discuten en voz media por un mensaje mal interpretado.', anim: 'argue', bubble: '¡Yo no quise decir eso, leíste rápido!' }
      ],
      reactions: {
        retirarse: { anim: 'walk', move: 'retreat', lines: ['En pleito de dos yo no meto cuchara.'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Escúchense un segundo sin interrumpirse, seguro fue un malentendido.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['El celular trae más líos que soluciones…'] }
      },
      developments: [
        { id: 'muestra_telefono', text: 'Le muestra la pantalla para aclarar lo que escribió.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'aclarado', label: 'Aclaran el malentendido y se ríen de lo tonto que fue', when: 'default', speech: '¡Ay, fue el autocorrector! Perdóname.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'pausa_fria', label: 'Deciden hablarlo más tarde en privado', when: 'irritable_reactor', speech: 'Hablamos en casa, aquí no.', anim: 'walk', effects: { relDelta: -1 } },
        { id: 'amigo_ayuda', label: 'Un amigo media con tacto y los hace sonreír', when: 'has_helper', speech: 'Ya ven, por texto todo suena más duro.', anim: 'handshake', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'malentendido_chat', importance: 1, emotion: 'relieved', callbackLines: ['Mejor hablar en persona que pelear por mensajes.'] }
    }),

    def({
      id: 'social_reconciliacion_casual',
      category: 'amistades_social',
      title: 'Dos conocidos distanciados rompen el hielo',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'saludo_timido', text: 'Dos personas que llevaban días sin hablarse coinciden en la misma sombra.', anim: 'idle', bubble: 'Oye… ¿cómo has estado?' }
      ],
      reactions: {
        ayudar: { anim: 'talk', move: 'approach', lines: ['Qué bueno verlos hablando otra vez.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'hielo_roto', text: 'Empiezan hablando del clima y terminan sonriendo.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'paces_hechas', label: 'Hacen las paces con un apretón de manos', when: 'default', speech: 'Dejemos esa tontería atrás, ¿sí?', anim: 'handshake', effects: { relDelta: 4 } },
        { id: 'cortesia_seca', label: 'Se saludan con respeto aunque aún falta tiempo', when: 'irritable_reactor', speech: 'Todo bien, cuídate.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'cafe_juntos', label: 'Se sientan a tomar un café para cerrar el tema', when: 'has_helper', speech: 'Vamos a brindar un café y empezar de cero.', anim: 'drink', effects: { relDelta: 5 } }
      ],
      memory: { tag: 'reconciliacion', importance: 2, emotion: 'warm', callbackLines: ['Qué paz da cuando la gente vuelve a hablarse bien.'] }
    }),

    // =========================================================================
    // 9. DINERO, DEUDAS Y REPUTACIÓN (7)
    // =========================================================================
    def({
      id: 'dinero_discusion_deuda_vecinos',
      category: 'dinero_deudas_reputacion',
      title: 'Dos vecinos discuten porque uno debe dinero',
      severity: 3,
      sensory: 'sound',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'debt_due'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'cobro_esquina', text: 'Un vecino frena a otro en la acera reclamándole un dinero prestado.', anim: 'argue', bubble: '¡Me dijiste que el lunes me pagabas y ya estamos a viernes!' }
      ],
      reactions: {
        intervenir: { anim: 'talk', move: 'approach', lines: ['Bájenle el tono, que todo el barrio los está oyendo.', 'Pongan una fecha clara y sin gritos.'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Prestar dinero a conocidos siempre es delicado…'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor sigo de largo, eso es cosa de ellos.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Ojalá no terminen peleados por unos pesos.'] }
      },
      developments: [
        { id: 'explicacion_deudor', text: 'El deudor asegura que no le han pagado su quincena todavía.', anim: 'talk', bubble: '¡No me he escondido, es que todavía no me depositan!' }
      ],
      outcomes: [
        { id: 'acuerdo_cuotas', label: 'Acuerdan pagar en dos cuotas y bajan la tensión', when: 'has_helper', speech: 'Dame la mitad hoy y el resto la otra semana, pero cumple.', anim: 'handshake', effects: { relDelta: -1 } },
        { id: 'abono_inmediato', label: 'Le entrega lo que carga encima para calmar el reclamo', when: 'has_money', speech: 'Toma esto de adelanto para que veas que no te fallo.', anim: 'pay', effects: { cashDelta: -20, relDelta: 1 } },
        { id: 'ruptura_amistad', label: 'Se separan furiosos y se daña su relación', when: 'irritable_reactor', speech: '¡No vuelvas a contar conmigo para nada!', anim: 'argue', effects: { relDelta: -5 } },
        { id: 'tercero_presta', label: 'Un tercero o el jugador interviene ayudando a destrabar el pago', when: 'player_intervened', speech: 'Gracias por mediar, así sí nos entendemos.', anim: 'handshake', effects: { relDelta: 2, repDelta: 2 } }
      ],
      memory: { tag: 'discusion_deuda', importance: 2, emotion: 'tense', callbackLines: ['Las cuentas claras conservan las amistades, ya lo vimos.'] }
    }),

    def({
      id: 'dinero_billete_caido',
      category: 'dinero_deudas_reputacion',
      title: 'Billete caído en la acera frente a varios testigos',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'billete_viento', text: 'Al sacar algo del bolsillo, un billete cae al suelo sin que el dueño lo note.', anim: 'walk' }
      ],
      reactions: {
        ayudar: { anim: 'wave', move: 'approach', lines: ['¡Oye, se te cayó un billete ahí atrás!', '¡Vecino, mire su dinero en el suelo!'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Mira, a ver si se lo devuelven…'] },
        investigar: { anim: 'crouch', move: 'approach', lines: ['¿De quién era este billete?'] }
      },
      developments: [
        { id: 'carrera_breve', text: 'Quien lo recogió apura el paso para alcanzar al dueño.', anim: 'run' }
      ],
      outcomes: [
        { id: 'devuelto_honestamente', label: 'Se lo devuelven al dueño y gana respeto en la cuadra', when: 'has_helper', speech: '¡Ay Dios, era el dinero de la compra! ¡Mil gracias!', anim: 'handshake', effects: { relDelta: 4, repDelta: 2 } },
        { id: 'dueno_vuelve', label: 'El dueño se da cuenta a tiempo y lo recoge', when: 'default', speech: 'Uf, qué susto, casi lo pierdo.', anim: 'crouch', effects: { relDelta: 0 } },
        { id: 'recompensa_pequena', label: 'El dueño agradecido le invita un jugo por la honestidad', when: 'friend_witnessed', speech: 'Toma pa’ un jugo, gente honesta así hace falta.', anim: 'pay', effects: { cashDelta: 10, relDelta: 3, repDelta: 2 } }
      ],
      memory: { tag: 'billete_devuelto', importance: 2, emotion: 'proud', callbackLines: ['Aquí todos saben que eres gente seria y honesta.'] }
    }),

    def({
      id: 'dinero_tarjeta_rechazada',
      category: 'dinero_deudas_reputacion',
      title: 'Tarjeta rechazada por fondos insuficientes en caja',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 11,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'low_cash_or_shop' },
      startVariants: [
        { id: 'pitido_rechazo', text: 'El verifone pita rojo dos veces y el cliente se sonroja.', anim: 'doubt', bubble: 'Raro… déjame probar otra vez.' }
      ],
      reactions: {
        ayudar: { anim: 'pay', move: 'approach', lines: ['Tranquilo, yo te completo lo que falta y luego me lo pasas.'] },
        preocuparse: { anim: 'talk', move: 'approach', lines: ['A veces el banco bloquea sin avisar, no te apures.'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'quita_articulo', text: 'Empieza a apartar un artículo para ajustar la cuenta.', anim: 'think' }
      ],
      outcomes: [
        { id: 'vecino_completa', label: 'Un conocido completa la diferencia con discreción', when: 'has_helper', speech: 'Ni te preocupes, hoy por ti, mañana por mí.', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'ajusta_compra', label: 'Deja un artículo y paga lo esencial', when: 'default', speech: 'Déjame solo lo básico hoy, gracias.', anim: 'pay', effects: { relDelta: 0 } },
        { id: 'fiado_confianza', label: 'El comerciante le fía la diferencia por buena reputación', when: 'high_rep', speech: 'Llévalo todo, tú siempre cumples.', anim: 'give', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'tarjeta_rechazada', importance: 1, emotion: 'grateful', callbackLines: ['No olvido cuando me sacaste de aquel apuro en la caja.'] }
    }),

    def({
      id: 'dinero_propina_generosa',
      category: 'dinero_deudas_reputacion',
      title: 'Propina generosa que alegra el turno',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'has_good_cash' },
      startVariants: [
        { id: 'quedate_cambio', text: 'Deja el cambio completo diciendo que es para el café.', anim: 'pay', bubble: 'Quédate con la devuelta, buena atención hoy.' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Así sí da gusto atender clientes!'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Mira qué detalle tan bacano.'] }
      },
      developments: [
        { id: 'sonrisa_empleado', text: 'El empleado agradece efusivamente y mejora el ambiente.', anim: 'cheer' }
      ],
      outcomes: [
        { id: 'trato_preferencial', label: 'El trabajador recuerda el gesto y mejora su confianza', when: 'default', speech: '¡Mil gracias, aquí siempre eres bienvenido!', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'comparte_companero', label: 'El empleado reparte la propina con su compañero', when: 'has_helper', speech: 'Mira, nos tocó pa’ empanadas hoy.', anim: 'give', effects: { relDelta: 2, repDelta: 2 } },
        { id: 'rumor_generoso', label: 'Corre la voz de que es buena paga', when: 'high_cohesion', speech: 'Gente agradecida así da gusto verla.', anim: 'talk', effects: { repDelta: 2 } }
      ],
      memory: { tag: 'propina_generosa', importance: 1, emotion: 'happy', callbackLines: ['Aquí siempre se te atiende con cariño, tú eres de la casa.'] }
    }),

    def({
      id: 'dinero_rumor_mala_fama',
      category: 'dinero_deudas_reputacion',
      title: 'Comentario incómodo por reputación o deuda conocida',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: false,
      requiresPlayer: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'low_rep_or_wanted' },
      startVariants: [
        { id: 'mirada_desconfiada', text: 'Al pasar frente a un negocio, el encargado observa con cautela.', anim: 'doubt', bubble: 'Ojo con ese, que anda en líos últimamente.' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['Por aquí queremos tranquilidad, nada de problemas.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Endereza el paso, que la gente ya está hablando.'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor me meto adentro un rato.'] }
      },
      developments: [
        { id: 'defensa_o_silencio', text: 'Un conocido decide si salir en su defensa o callar.', anim: 'think' }
      ],
      outcomes: [
        { id: 'amigo_defiende', label: 'Un amigo sale en su defensa y calma la desconfianza', when: 'friend_witnessed', speech: 'Tranquilo, yo lo conozco y no vino a buscar problemas.', anim: 'talk', effects: { repDelta: 1, relDelta: 2 } },
        { id: 'trato_frio', label: 'Lo atienden de forma seca y distante', when: 'default', speech: 'Lo que necesites rápido y con pago al contado.', anim: 'idle', effects: { relDelta: -1 } },
        { id: 'demuestra_respeto', label: 'Responde con respeto y desarma el prejuicio', when: 'player_intervened', speech: 'Bueno, me alegra verte tranquilo hoy.', anim: 'wave', effects: { repDelta: 1 } }
      ],
      memory: { tag: 'mirada_reputacion', importance: 2, emotion: 'tense', callbackLines: ['La reputación en el barrio cuesta mucho ganarla y nada perderla.'] }
    }),

    def({
      id: 'dinero_prestamo_solidario',
      category: 'dinero_deudas_reputacion',
      title: 'Préstamo rápido de confianza entre conocidos',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'pedido_discreto', text: 'Un conocido pide prestado para el pasaje o una receta urgente.', anim: 'talk', bubble: '¿Me resuelves con cincuenta pesos hasta el sábado?' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma, sin apuro, me lo das cuando cobres.'] },
        retirarse: { anim: 'talk', move: 'stay', lines: ['Ahora mismo estoy pelado también, perdona.'] }
      },
      developments: [
        { id: 'agradecimiento', text: 'Promete devolverlo sin falta apenas cobre.', anim: 'handshake' }
      ],
      outcomes: [
        { id: 'prestamo_hecho', label: 'Se concreta el préstamo y fortalece la confianza mutua', when: 'has_helper', speech: 'Tú nunca me fallas, mil gracias.', anim: 'handshake', effects: { relDelta: 3 } },
        { id: 'no_puede_ahora', label: 'No tiene efectivo pero ofrece ayudar de otra forma', when: 'default', speech: 'Efectivo no tengo, pero te doy bola si vas pa’ allá.', anim: 'talk', effects: { relDelta: 1 } },
        { id: 'rechazo_frio', label: 'Recuerda una deuda vieja y prefiere no prestar', when: 'irritable_reactor', speech: 'Primero cuadramos lo de la otra vez.', anim: 'argue', effects: { relDelta: -2 } }
      ],
      memory: { tag: 'prestamo_confianza', importance: 2, emotion: 'grateful', callbackLines: ['Uno siempre recuerda quién le tendió la mano en un apuro.'] }
    }),

    def({
      id: 'dinero_cobrador_cruce',
      category: 'dinero_deudas_reputacion',
      title: 'Acreedor se cruza inesperadamente con su deudor',
      severity: 3,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['debt_due', 'world_scan'],
      condition: { check: 'has_fiado_or_debt' },
      startVariants: [
        { id: 'cruce_incomodo', text: 'Al doblar la esquina se topa de frente con alguien a quien le debe.', anim: 'doubt', bubble: '¡Mira a quién me encontré por aquí!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'approach', lines: ['Llevo días buscándote, ¿qué pasó con lo nuestro?'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Hablen suave, que se puede llegar a un acuerdo.'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Yo mejor paso por la otra acera…'] }
      },
      developments: [
        { id: 'negociacion_calle', text: 'Negocian en la acera una fecha concreta de pago.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'pago_parcial', label: 'Entrega un abono y evita que escale', when: 'has_money', speech: 'Toma esto hoy y el resto la semana que viene.', anim: 'pay', effects: { cashDelta: -20, relDelta: 1 } },
        { id: 'plazo_extendido', label: 'Consigue unos días más dando su palabra', when: 'default', speech: 'Te doy hasta el lunes, no me falles.', anim: 'talk', effects: { relDelta: -1 } },
        { id: 'tension_publica', label: 'El acreedor levanta la voz y todos se enteran', when: 'irritable_reactor', speech: '¡Que sepa todo el barrio que no pagas!', anim: 'argue', effects: { repDelta: -2, relDelta: -3 } }
      ],
      memory: { tag: 'cruce_acreedor', importance: 2, emotion: 'tense', callbackLines: ['Qué momento tenso aquel cruce en la esquina.'] }
    }),

    // =========================================================================
    // 10. VIDA NOCTURNA (7)
    // =========================================================================
    def({
      id: 'noche_ebrio_tambaleando',
      category: 'vida_nocturna',
      title: 'Persona ebria tambaleándose cerca del colmadón',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan', 'alcohol_drink'],
      condition: { check: 'night_or_drunk' },
      startVariants: [
        { id: 'paso_zigzag', text: 'Camina en zigzag hablando solo con una sonrisa perdida.', anim: 'dazed', bubble: '¡Yo estoy nítido, es la acera que se mueve!' }
      ],
      reactions: {
        ayudar: { anim: 'talk', move: 'approach', lines: ['Ven compai, siéntate un chin y tómate un agua, que ya fue suficiente.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Agárrenlo que está bailando sin música!'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Mejor le dejo espacio al borracho.'] }
      },
      developments: [
        { id: 'insiste_bien', text: 'Insiste en que puede llegar solo a su casa.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'amigo_lo_lleva', label: 'Un amigo lo acompaña seguro hasta su puerta', when: 'has_helper', speech: 'Ven, yo te acompaño pa’ que no te caigas.', anim: 'walk', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'descansa_banco', label: 'Se sienta a tomar agua y bajar la nota', when: 'default', speech: 'Un vasito de agua y se me pasa…', anim: 'sit', effects: { energyDelta: -3 } },
        { id: 'tropiezo_leve', label: 'Se tropieza con el contén sin herirse grave', when: 'irritable_reactor', speech: '¡Uy, quién puso ese contén ahí!', anim: 'fall', effects: { hpDelta: -3 } }
      ],
      memory: { tag: 'noche_tragos', importance: 1, emotion: 'amused', callbackLines: ['Aquella noche dijiste que la acera se movía sola, jaja.'] }
    }),

    def({
      id: 'noche_baile_improvisado',
      category: 'vida_nocturna',
      title: 'Baile improvisado en la esquina con música del colmadón',
      severity: 1,
      sensory: 'sound',
      attribution: 'environmental',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'bachata_esquina', text: 'Suena una bachata clásica y dos vecinos sacan pasos en la acera.', anim: 'dance', bubble: '¡Esa sí es música buena, dale!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Aplausos, que se soltaron los bailarines!'] },
        ayudar: { anim: 'dance', move: 'approach', lines: ['¡Échate pa’ acá que esa no se baila solo!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡No trancan la acera, que uno va pasando!'] }
      },
      developments: [
        { id: 'coro_alegre', text: 'Varios curiosos marcan el ritmo con las palmas.', anim: 'cheer' }
      ],
      outcomes: [
        { id: 'ambiente_alegre', label: 'El coro anima la cuadra y todos quedan de buen humor', when: 'default', speech: '¡Así es que se disfruta la noche en Isla Cero!', anim: 'cheer', effects: { funDelta: 15, socialDelta: 10, relDelta: 2 } },
        { id: 'bajan_musica', label: 'Al terminar la canción bajan un poco el volumen', when: 'irritable_reactor', speech: 'Ya, una sola y seguimos tranquilos.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'ronda_refrescos', label: 'Alguien invita refrescos fríos al grupo', when: 'has_helper', speech: '¡Brindemos por la buena vibra!', anim: 'drink', effects: { funDelta: 18, relDelta: 3 } }
      ],
      memory: { tag: 'baile_esquina', importance: 1, emotion: 'happy', callbackLines: ['Qué buenos pasos tiraron aquella noche en la esquina.'] }
    }),

    def({
      id: 'noche_discusion_cancion',
      category: 'vida_nocturna',
      title: 'Discusión ligera por el turno de la música',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'cambio_pista', text: 'Alguien cambia la canción a mitad y el grupo protesta.', anim: 'argue', bubble: '¡Oye, esa era mi canción, no la quites!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Que la pongan por votación democrática!'] },
        intervenir: { anim: 'talk', move: 'approach', lines: ['Una bachata y un merengue, turnados y nadie pelea.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Llevas media hora poniendo lo mismo!'] }
      },
      developments: [
        { id: 'lista_turnos', text: 'Acuerdan turnarse una canción cada uno.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'turnos_acordados', label: 'Se turnan la música y sigue la fiesta en paz', when: 'default', speech: 'Trato hecho, después de esta va la tuya.', anim: 'cheer', effects: { funDelta: 8, relDelta: 1 } },
        { id: 'clasico_unificador', label: 'Ponen un clásico que les gusta a todos', when: 'has_helper', speech: '¡Con esa nadie discute!', anim: 'dance', effects: { funDelta: 12, relDelta: 2 } },
        { id: 'uno_se_retira', label: 'Uno se molesta un poco y se va a otra mesa', when: 'irritable_reactor', speech: 'Quédense con su bocina entonces.', anim: 'walk', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'turno_musica', importance: 1, emotion: 'amused', callbackLines: ['Siempre hay pleito por quién controla la música en el colmadón.'] }
    }),

    def({
      id: 'noche_botella_rota',
      category: 'vida_nocturna',
      title: 'Botella de vidrio rota en la acera nocturna',
      severity: 2,
      sensory: 'sound',
      attribution: 'ambiguous',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'vidrio_suelo', text: 'Se escucha el estallido de una botella cayendo contra el cemento.', anim: 'dodge', bubble: '¡Cuidado con esos vidrios!' }
      ],
      reactions: {
        intervenir: { anim: 'sweep', move: 'approach', lines: ['¡No pisen! Déjame buscar la escoba y la pala ahora mismo.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Tengan cuidado con las botellas, que aquí pasa gente en chancletas!'] },
        informar: { anim: 'wave', move: 'stay', lines: ['¡Ojo los que vienen ahí, vidrio roto en el suelo!'] }
      },
      developments: [
        { id: 'alumbrando_celular', text: 'Alguien alumbra con la linterna del celular para no dejar astillas.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'barrido_rapido', label: 'Barren los vidrios enseguida con ayuda del colmado', when: 'has_helper', speech: 'Listo, ya se puede pasar tranquilo.', anim: 'sweep', effects: { repDelta: 1, relDelta: 2 } },
        { id: 'aviso_peatones', label: 'Dejan el área rodeada hasta que la recojan', when: 'default', speech: 'Pasen por el bordecito por ahora.', anim: 'wave', effects: { relDelta: 0 } },
        { id: 'discusion_pago', label: 'El dueño cobra el envase roto al responsable', when: 'irritable_reactor', speech: 'El envase hay que reponerlo, mi hermano.', anim: 'pay', effects: { cashDelta: -5, relDelta: -1 } }
      ],
      memory: { tag: 'botella_rota', importance: 1, emotion: 'alert', callbackLines: ['Qué bueno que barrieron rápido aquellos vidrios.'] }
    }),

    def({
      id: 'noche_cierre_tardio',
      category: 'vida_nocturna',
      title: 'Colmado intenta cerrar y los últimos clientes no se van',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'late_night' },
      startVariants: [
        { id: 'bajando_persiana', text: 'El colmadero baja la persiana a la mitad dando indirectas.', anim: 'tired', bubble: 'Muchachos, ya son las doce, mañana abro a las seis.' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡La última y nos vamos, palabra de honor!'] },
        ayudar: { anim: 'carry', move: 'approach', lines: ['Vamos a ayudarle a entrar las sillas plásticas.'] },
        retirarse: { anim: 'wave', move: 'retreat', lines: ['Tienes razón, a descansar que mañana se trabaja.'] }
      },
      developments: [
        { id: 'recogiendo_sillas', text: 'Apilan las sillas plásticas blancas junto a la puerta.', anim: 'carry' }
      ],
      outcomes: [
        { id: 'ayudan_a_cerrar', label: 'Ayudan a recoger las sillas y se despiden con buena onda', when: 'has_helper', speech: '¡Gracias muchachos, descansen!', anim: 'wave', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'cierre_tranquilo', label: 'Todos se despiden sin problemas', when: 'default', speech: 'Hasta mañana si Dios quiere.', anim: 'walk', effects: { relDelta: 1 } },
        { id: 'rezagado_insiste', label: 'Un rezagado insiste en comprar algo más antes de bajar el candado', when: 'irritable_reactor', speech: 'Un pan rápido y ya me voy, no me cierres.', anim: 'pay', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'cierre_colmado', importance: 1, emotion: 'warm', callbackLines: ['Gracias por ayudar a recoger las sillas aquella noche.'] }
    }),

    def({
      id: 'noche_brindis_espontaneo',
      category: 'vida_nocturna',
      title: 'Ronda de brindis espontáneo por una buena noticia',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'salud_grupo', text: 'Un grupo levanta los vasos celebrando un logro personal.', anim: 'cheer', bubble: '¡Salud por la salud y el trabajo!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Brindamos aunque sea con refresco rojo!'] },
        ayudar: { anim: 'drink', move: 'approach', lines: ['¡Que sigan llegando cosas buenas!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'choque_vasos', text: 'Chocan los vasos entre risas y buenos deseos.', anim: 'cheer' }
      ],
      outcomes: [
        { id: 'union_barrio', label: 'El brindis suma a vecinos cercanos y mejora el ánimo', when: 'default', speech: '¡Por la gente buena del barrio!', anim: 'cheer', effects: { socialDelta: 10, funDelta: 10, relDelta: 2 } },
        { id: 'invitacion_mesa', label: 'Invitan al jugador o a un vecino a sentarse un rato', when: 'has_helper', speech: 'Ven, jala una silla con nosotros.', anim: 'wave', effects: { socialDelta: 15, relDelta: 2 } },
        { id: 'cierre_sano', label: 'Brindan rápido y cada quien sigue su noche', when: 'irritable_reactor', speech: 'Salud y con medida.', anim: 'drink', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'brindis_noche', importance: 1, emotion: 'happy', callbackLines: ['Qué buen rato pasamos en aquel brindis.'] }
    }),

    def({
      id: 'noche_acompanamiento_seguro',
      category: 'vida_nocturna',
      title: 'Vecino acompaña a otro en calle poco iluminada',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['power_cut', 'world_scan'],
      condition: { check: 'night_or_blackout' },
      startVariants: [
        { id: 'calle_oscura', text: 'Alguien mira con recelo una cuadra sin alumbrado antes de cruzar.', anim: 'doubt', bubble: 'Qué oscura está esta calle hoy…' }
      ],
      reactions: {
        ayudar: { anim: 'walk', move: 'approach', lines: ['Voy por ahí mismo, camina conmigo que llevo linterna.'] },
        preocuparse: { anim: 'talk', move: 'approach', lines: ['No cruces solo por ahí si se fue la luz.'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'caminata_juntos', text: 'Caminan juntos alumbrando el paso con el celular.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'llega_seguro', label: 'Llegan sin contratiempos y agradecen el respaldo', when: 'has_helper', speech: 'Gracias por acompañarme, así uno camina tranquilo.', anim: 'handshake', effects: { relDelta: 3, repDelta: 2 } },
        { id: 'toma_ruta_iluminada', label: 'Decide rodear por la avenida principal iluminada', when: 'default', speech: 'Mejor doy la vuelta por donde hay luz.', anim: 'walk', effects: { energyDelta: -2 } },
        { id: 'vecino_prende_bombillo', label: 'Un vecino enciende la luz de su galería para alumbrar la acera', when: 'high_cohesion', speech: 'Ahí les prendí el bombillo de afuera, pasen tranquilos.', anim: 'wave', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'acompanar_noche', importance: 2, emotion: 'grateful', callbackLines: ['En una noche oscura se agradece mucho un buen vecino.'] }
    }),

    // =========================================================================
    // 11. SERVICIOS PÚBLICOS (7)
    // =========================================================================
    def({
      id: 'servicio_apagon_repentino',
      category: 'servicios_publicos',
      title: 'Apagón repentino corta la actividad cotidiana',
      severity: 3,
      sensory: 'sight',
      attribution: 'environmental',
      range: 20,
      allowsNpcOnly: true,
      triggerEvents: ['power_cut', 'world_scan'],
      condition: { check: 'blackout_active' },
      startVariants: [
        { id: 'se_fue_la_luz', text: 'Las luces y abanicos se apagan de golpe en toda la cuadra.', anim: 'panic', bubble: '¡Uuuuh! ¡Se fue la luz otra vez!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Maldito Consorcio, justo cuando me iba a bañar!', '¡Cobran puntual pero la luz nunca aguanta!'] },
        ayudar: { anim: 'phone', move: 'approach', lines: ['Espérense, que prendo el inversor ahora mismo.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡A sacar el cartón pa’ darse fresco!'] }
      },
      developments: [
        { id: 'salen_a_acera', text: 'Varios vecinos salen a la acera buscando brisa.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'inversor_resuelve', label: 'Alguien enciende planta o inversor y comparte enchufe', when: 'has_helper', speech: 'Si necesitan cargar el celular, pasen por aquí.', anim: 'wave', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'coro_acera', label: 'Los vecinos conversan afuera esperando que vuelva', when: 'default', speech: 'Al menos afuera corre un chin de brisa.', anim: 'talk', effects: { socialDelta: 8 } },
        { id: 'reportan_averia', label: 'Reportan la falla a la brigada eléctrica', when: 'has_cleaner_or_clerk', speech: 'Ya llamé a reportar el transformador.', anim: 'phone', effects: { repDelta: 1 } }
      ],
      memory: { tag: 'apagon_cuadra', importance: 1, emotion: 'annoyed', callbackLines: ['Cuando el Consorcio apaga la luz, el barrio entero sale a la acera.'] }
    }),

    def({
      id: 'servicio_vuelta_luz',
      category: 'servicios_publicos',
      title: 'Regresa la luz y la cuadra celebra en coro',
      severity: 1,
      sensory: 'sound',
      attribution: 'environmental',
      range: 20,
      allowsNpcOnly: true,
      triggerEvents: ['power_restored', 'world_scan'],
      condition: { check: 'power_ok' },
      startVariants: [
        { id: 'grito_llego_luz', text: 'Vuelven a encenderse los bombillos y abanicos al mismo tiempo.', anim: 'cheer', bubble: '¡Eeeeh, llegó la luz!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Pongan a cargar todo rápido antes de que se vaya otra vez!'] },
        ayudar: { anim: 'use', move: 'approach', lines: ['¡Apaguen la planta pa’ ahorrar gasolina!'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'actividad_retoma', text: 'Los negocios reactivan música, abanicos y neveras.', anim: 'use' }
      ],
      outcomes: [
        { id: 'alegria_general', label: 'El humor del barrio sube enseguida', when: 'default', speech: '¡Bendito abanico, al fin!', anim: 'cheer', effects: { relDelta: 1, funDelta: 5 } },
        { id: 'carga_celulares', label: 'Aprovechan para cargar teléfonos y equipos', when: 'has_helper', speech: 'Ahora sí a poner el celular en 100%.', anim: 'phone', effects: { relDelta: 1 } },
        { id: 'dura_poco_temor', label: 'Algunos revisan protectores de voltaje por precaución', when: 'irritable_reactor', speech: 'Espera dos minutos antes de conectar la nevera.', anim: 'think', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'vuelta_luz', importance: 1, emotion: 'happy', callbackLines: ['No hay coro más unido que el grito cuando llega la luz.'] }
    }),

    def({
      id: 'servicio_corte_agua_cubetas',
      category: 'servicios_publicos',
      title: 'Corte de agua reúne a vecinos con cubetas',
      severity: 2,
      sensory: 'sight',
      attribution: 'environmental',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['water_cut', 'world_scan'],
      condition: { check: 'water_cut_active' },
      startVariants: [
        { id: 'fila_cubetas', text: 'Dos vecinos salen con cubetas vacías preguntando quién tiene cisterna.', anim: 'carry', bubble: '¿Llegó el agua por tu lado o seguimos secos?' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Vengan, que mi tinaco todavía tiene, llenen dos cubetas cada uno.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Tres días sin una gota en la tubería!'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Dijeron que el camión cisterna pasa por la tarde.'] }
      },
      developments: [
        { id: 'reparto_ordenado', text: 'Se turnan ordenadamente llenando galones.', anim: 'carry' }
      ],
      outcomes: [
        { id: 'solidaridad_agua', label: 'Un vecino con tinaco comparte agua con la cuadra', when: 'has_helper', speech: 'Entre todos aguantamos hasta que la manden.', anim: 'handshake', effects: { relDelta: 3, repDelta: 2 } },
        { id: 'compran_botellones', label: 'Terminan comprando botellones en el colmado', when: 'has_money', speech: 'Toca resolver con botellón hoy.', anim: 'pay', effects: { cashDelta: -10 } },
        { id: 'espera_camion', label: 'Se organizan para avisarse cuando llegue el camión', when: 'default', speech: 'Avisa por el grupo en cuanto lo veas doblar.', anim: 'phone', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'corte_agua', importance: 2, emotion: 'grateful', callbackLines: ['Qué bien nos portamos compartiendo agua cuando se secó la tubería.'] }
    }),

    def({
      id: 'servicio_caida_internet',
      category: 'servicios_publicos',
      title: 'Caída de internet interrumpe trabajo o comunicación',
      severity: 2,
      sensory: 'sound',
      attribution: 'environmental',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['net_cut', 'world_scan'],
      condition: { check: 'net_cut_active' },
      startVariants: [
        { id: 'buscando_senal', text: 'Levanta el teléfono buscando señal frente a la puerta.', anim: 'phone', bubble: '¡Se murió el internet justo enviando el archivo!' }
      ],
      reactions: {
        ayudar: { anim: 'phone', move: 'approach', lines: ['Conéctate a mi Wi-Fi un ratico si es urgente.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Cero-Tel siempre falla cuando más uno lo necesita!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Toca conversar en persona como antes!'] }
      },
      developments: [
        { id: 'reinicio_router', text: 'Prueban desconectar y reconectar el módem.', anim: 'use' }
      ],
      outcomes: [
        { id: 'wifi_prestado', label: 'Un vecino comparte contraseña temporal y resuelve', when: 'has_helper', speech: '¡Enviado! Me salvaste el trabajo hoy.', anim: 'cheer', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'espera_restablecimiento', label: 'Toca esperar a que vuelva el servicio', when: 'default', speech: 'Bueno, aprovecho para hacer otro mandado.', anim: 'walk', effects: { relDelta: 0 } },
        { id: 'cambio_plan', label: 'Decide ir a un local con fibra activa', when: 'has_money', speech: 'Voy al café de la avenida que tiene fibra.', anim: 'walk', effects: { energyDelta: -2 } }
      ],
      memory: { tag: 'caida_internet', importance: 1, emotion: 'grateful', callbackLines: ['Gracias por prestarme señal aquel día del apagón de red.'] }
    }),

    def({
      id: 'servicio_camion_basura_retraso',
      category: 'servicios_publicos',
      title: 'Acumulación de fundas esperando el camión de basura',
      severity: 2,
      sensory: 'smell',
      attribution: 'environmental',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['trash_overflow', 'world_scan'],
      condition: { check: 'sanitation_or_residential' },
      startVariants: [
        { id: 'esquina_llena', text: 'La esquina del zafacón está desbordada y empieza a oler mal.', anim: 'doubt', bubble: 'El camión de la basura hoy se atrasó feo.' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Con este calor esa basura no aguanta hasta mañana!'] },
        intervenir: { anim: 'sweep', move: 'approach', lines: ['Vamos a amarrar bien las fundas para que no se rieguen.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Lo escuché tocando bocina dos cuadras arriba, ya viene bajando.'] }
      },
      developments: [
        { id: 'ordenando_fundas', text: 'Acomodan las fundas pegadas al contén.', anim: 'carry' }
      ],
      outcomes: [
        { id: 'pasa_brigada', label: 'Llega la brigada y despeja la esquina', when: 'has_helper', speech: '¡Al fin pasaron! Quedó limpiecito.', anim: 'cheer', effects: { repDelta: 1 } },
        { id: 'cuadra_organizada', label: 'Los vecinos amarran y recogen lo regado', when: 'high_cohesion', speech: 'Así al menos no se riega con la brisa.', anim: 'sweep', effects: { relDelta: 2, repDelta: 1 } },
        { id: 'olor_persiste', label: 'La gente cruza por la otra acera evitando el olor', when: 'default', speech: 'Ojalá pasen temprano mañana.', anim: 'walk', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'retraso_basura', importance: 1, emotion: 'annoyed', callbackLines: ['Qué diferencia cuando el camión pasa a tiempo.'] }
    }),

    def({
      id: 'servicio_poste_chispeando',
      category: 'servicios_publicos',
      title: 'Poste eléctrico haciendo ruido o chispazos leves',
      severity: 3,
      sensory: 'sound',
      attribution: 'environmental',
      range: 18,
      allowsNpcOnly: true,
      triggerEvents: ['power_cut', 'world_scan'],
      condition: { check: 'near_road' },
      startVariants: [
        { id: 'zumbido_poste', text: 'Un poste cercano suelta un zumbido fuerte y parpadea la farola.', anim: 'panic', bubble: '¡Aléjense de ese poste que está chispeando!' }
      ],
      reactions: {
        retirarse: { anim: 'run', move: 'retreat', lines: ['¡Quítense de abajo de esos cables!'] },
        informar: { anim: 'phone', move: 'stay', lines: ['Déjame reportar este poste antes de que se queme el transformador.'] },
        preocuparse: { anim: 'doubt', move: 'retreat', lines: ['Ojalá no nos deje sin luz toda la semana.'] }
      },
      developments: [
        { id: 'desvian_peatones', text: 'Piden a los peatones cruzar por la acera de enfrente.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'brigada_atiende', label: 'Reportan a tiempo y llega técnico a revisar', when: 'has_helper', speech: 'Buen aviso, ya desconectamos la línea floja.', anim: 'wrench', effects: { repDelta: 2, relDelta: 1 } },
        { id: 'se_estabiliza', label: 'El parpadeo cesa solo tras unos segundos', when: 'default', speech: 'Parece que ya paró, pero mejor no confiarse.', anim: 'doubt', effects: { relDelta: 0 } },
        { id: 'corte_breve', label: 'Se dispara el breaker de la esquina brevemente', when: 'irritable_reactor', speech: '¡Ay, se bajó el breaker de la cuadra!', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'poste_chispa', importance: 2, emotion: 'alert', callbackLines: ['Qué susto dio aquel poste chispeando.'] }
    }),

    def({
      id: 'servicio_vecino_comparte_planta',
      category: 'servicios_publicos',
      title: 'Vecino ofrece cargar celulares durante un apagón',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['power_cut', 'world_scan'],
      condition: { check: 'blackout_active' },
      startVariants: [
        { id: 'regleta_galeria', text: 'Saca una regleta a la galería conectada a su inversor.', anim: 'use', bubble: 'Vecinos, el que tenga el celular muerto puede cargarlo aquí.' }
      ],
      reactions: {
        ayudar: { anim: 'phone', move: 'approach', lines: ['¡Bendición, estaba en 3% esperando una llamada!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Estación de carga comunitaria del barrio!'] }
      },
      developments: [
        { id: 'charla_carga', text: 'Tres vecinos conversan mientras cargan sus teléfonos.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'gratitud_vecinal', label: 'Varios vecinos cargan sus celulares y fortalecen lazos', when: 'default', speech: 'Con vecinos así los apagones se llevan mejor.', anim: 'handshake', effects: { phoneBatDelta: 30, relDelta: 3, repDelta: 2 } },
        { id: 'aportan_cafe', label: 'En agradecimiento otro vecino trae café para todos', when: 'has_helper', speech: 'Traje cafecito pa’ acompañar la carga.', anim: 'give', effects: { phoneBatDelta: 35, energyDelta: 8, relDelta: 3 } },
        { id: 'bateria_inversor_baja', label: 'Cargan lo justo para no descargar el inversor', when: 'irritable_reactor', speech: 'Con 40% ya resuelvo, gracias mil.', anim: 'wave', effects: { phoneBatDelta: 20, relDelta: 2 } }
      ],
      memory: { tag: 'carga_inversor', importance: 2, emotion: 'grateful', callbackLines: ['Aquella regleta en el apagón nos salvó a media cuadra.'] }
    }),

    // =========================================================================
    // 12. COMPORTAMIENTOS EXTRAÑOS (7)
    // =========================================================================
    def({
      id: 'extrano_ropa_interior_calle',
      category: 'comportamientos_extranos',
      title: 'Caminar en ropa interior o sin camisa en plena calle',
      severity: 3,
      sensory: 'sight',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: false,
      requiresPlayer: true,
      triggerEvents: ['toggle_garment', 'world_scan'],
      condition: { check: 'inappropriate_clothing' },
      startVariants: [
        { id: 'en_paños_menores', text: 'Sale a la vía pública sin terminar de vestirse y todos voltean.', anim: 'idle' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Oye, vístete que aquí pasan niños!', '¡Pero qué falta de respeto es esa!'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Compai, se te olvidó el pantalón en la casa!', '¡El calor está fuerte pero no pa’ tanto!'] },
        retirarse: { anim: 'walk', move: 'retreat', lines: ['Ave María purísima, mejor miro pa’ otro lado.'] },
        informar: { anim: 'phone', move: 'stay', lines: ['Alguien debería avisarle antes de que pase una patrulla.'] }
      },
      developments: [
        { id: 'murmullo_calle', text: 'Varias personas comentan sorprendidas señalando discretamente.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'se_viste_rapido', label: 'Se da cuenta o le avisan y se viste enseguida', when: 'player_intervened', speech: 'Mejor así, ya me puse la ropa.', anim: 'wave', effects: { relDelta: 0 } },
        { id: 'amigo_lo_tapa', label: 'Un amigo lo mete aparte y le advierte', when: 'friend_witnessed', speech: 'Loco, ponte la ropa que te van a multar.', anim: 'talk', effects: { relDelta: 1 } },
        { id: 'escandalo_menor', label: 'Pierde reputación pública por el espectáculo', when: 'default', speech: 'La gente no deja de mirar…', anim: 'doubt', effects: { repDelta: -2, relDelta: -2 } }
      ],
      memory: { tag: 'salio_sin_ropa', importance: 2, emotion: 'shocked', callbackLines: ['Todavía nadie entiende por qué saliste así a la calle aquel día.'] }
    }),

    def({
      id: 'extrano_mascara_pleno_dia',
      category: 'comportamientos_extranos',
      title: 'Andar encapuchado o con máscara en pleno día',
      severity: 3,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: false,
      requiresPlayer: true,
      triggerEvents: ['world_scan', 'enter_building'],
      condition: { check: 'wearing_mask_public' },
      startVariants: [
        { id: 'capucha_sol', text: 'Entra a la zona comercial con el rostro cubierto a pleno sol.', anim: 'idle' }
      ],
      reactions: {
        preocuparse: { anim: 'panic', move: 'retreat', lines: ['¿Y ese con máscara a esta hora? Ojo ahí…'] },
        protestar: { anim: 'argue', move: 'face', lines: ['Aquí no se entra con la cara tapada, quítatela por favor.'] },
        investigar: { anim: 'doubt', move: 'face', lines: ['Qué raro se ve eso por aquí…'] },
        informar: { anim: 'talk', move: 'retreat', lines: ['Avisa al seguridad por si acaso.'] }
      },
      developments: [
        { id: 'tension_local', text: 'El comerciante deja lo que hacía para no perderlo de vista.', anim: 'doubt' }
      ],
      outcomes: [
        { id: 'se_quita_mascara', label: 'Se quita la máscara y baja la alarma', when: 'player_intervened', speech: 'Ah, eras tú, qué susto me diste.', anim: 'wave', effects: { relDelta: 0 } },
        { id: 'sospecha_alta', label: 'Los presentes se alejan desconfiados', when: 'default', speech: 'No me da buena espina…', anim: 'walk', effects: { repDelta: -2 } },
        { id: 'piden_salir', label: 'El encargado le pide esperar afuera si no se descubre', when: 'has_cleaner_or_clerk', speech: 'Sin quitarte eso no te puedo atender.', anim: 'argue', effects: { relDelta: -2 } }
      ],
      memory: { tag: 'mascara_dia', importance: 2, emotion: 'suspicious', callbackLines: ['El otro día andaba alguien encapuchado por aquí, puso nerviosa a la cuadra.'] }
    }),

    def({
      id: 'extrano_hablando_solo',
      category: 'comportamientos_extranos',
      title: 'Alguien hablando solo con gestos dramáticos',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'monologo_calle', text: 'Gesticula discutiendo acaloradamente sin nadie enfrente.', anim: 'argue', bubble: '¡Y yo le dije que no, que eso no va así!' }
      ],
      reactions: {
        observar: { anim: 'doubt', move: 'face', lines: ['¿Está practicando o tendrá audífonos?'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Al menos está ganando la discusión!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Todo bien por aquí, vecino?'] }
      },
      developments: [
        { id: 'muestra_audifono', text: 'Se señala un audífono diminuto en la oreja riéndose.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'era_llamada', label: 'Resulta que hablaba por manos libres y todos se ríen', when: 'default', speech: '¡Jajaja, perdón, es que tengo audífono!', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'ensayo_entrevista', label: 'Confiesa que practicaba para pedir un empleo', when: 'has_helper', speech: 'Estoy ensayando para una entrevista, deséame suerte.', anim: 'talk', effects: { relDelta: 2 } },
        { id: 'sigue_en_lo_suyo', label: 'Sigue caminando metido en su mundo', when: 'irritable_reactor', speech: 'Cada loco con su tema…', anim: 'walk', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'hablando_solo', importance: 1, emotion: 'amused', callbackLines: ['Con esos audífonos pequeños ya no se sabe quién habla solo.'] }
    }),

    def({
      id: 'extrano_mirando_vitrina',
      category: 'comportamientos_extranos',
      title: 'Persona mirando fijamente una casa o vitrina demasiado rato',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'near_shop' },
      startVariants: [
        { id: 'mirada_fija', text: 'Se queda inmóvil varios minutos observando el interior de un local.', anim: 'think' }
      ],
      reactions: {
        investigar: { anim: 'doubt', move: 'approach', lines: ['Buenas, ¿busca algo en especial?'] },
        preocuparse: { anim: 'doubt', move: 'face', lines: ['Lleva rato mirando las cerraduras…'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'pregunta_amable', text: 'El encargado sale a la puerta a preguntar si necesita ayuda.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'admirando_producto', label: 'Solo estaba haciendo cuentas para comprar algo que le gustó', when: 'default', speech: 'Estoy viendo si me alcanza la quincena para eso.', anim: 'cheer', effects: { relDelta: 1 } },
        { id: 'se_aleja_rapido', label: 'Se nota observado y se marcha deprisa', when: 'irritable_reactor', speech: 'Nada, solo estaba mirando.', anim: 'walk', effects: { relDelta: -1 } },
        { id: 'oferta_vendedor', label: 'El vendedor le ofrece precio especial y conversan', when: 'has_cleaner_or_clerk', speech: 'Entra sin compromiso y te muestro.', anim: 'wave', effects: { relDelta: 2 } }
      ],
      memory: { tag: 'mirando_vitrina', importance: 1, emotion: 'curious', callbackLines: ['Al final compraste lo que tanto mirabas en la vitrina?'] }
    }),

    def({
      id: 'extrano_revisando_zafacon',
      category: 'comportamientos_extranos',
      title: 'Alguien revisando un zafacón a plena luz del día',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'buscando_zafacon', text: 'Mete las manos en el zafacón buscando algo con insistencia.', anim: 'crouch', bubble: '¡Tiene que estar aquí, se me cayó con la funda!' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Se te perdió algo ahí o necesitas ayuda?'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Usa este palito para que no te cortes con nada.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡No dejes la basura regada afuera después!'] }
      },
      developments: [
        { id: 'explica_llaves', text: 'Explica que botó por error sus llaves o un recibo importante.', anim: 'talk' }
      ],
      outcomes: [
        { id: 'encuentra_objeto', label: 'Encuentra lo perdido y deja el zafacón cerrado', when: 'has_helper', speech: '¡Aquí estaban las llaves! Qué alivio.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'reciclaje_botellas', label: 'Solo recogía botellas plásticas y deja todo ordenado', when: 'default', speech: 'Solo recojo envases, dejo todo limpio.', anim: 'carry', effects: { relDelta: 1 } },
        { id: 'reguero_discusion', label: 'Deja algo tirado y un vecino le reclama', when: 'irritable_reactor', speech: 'Recoge lo que sacaste, por favor.', anim: 'argue', effects: { relDelta: -2 } }
      ],
      memory: { tag: 'busqueda_zafacon', importance: 1, emotion: 'relieved', callbackLines: ['Por suerte aparecieron aquellas llaves antes de que pasara el camión.'] }
    }),

    def({
      id: 'extrano_formal_bajo_tormenta',
      category: 'comportamientos_extranos',
      title: 'Caminar impecable bajo aguacero sin paraguas',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'rain_no_umbrella' },
      startVariants: [
        { id: 'empapado_tranquilo', text: 'Camina sin prisa bajo la lluvia fuerte como si hiciera sol.', anim: 'walk' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ese sí está en una película dramática!'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['¡Métete bajo el techo que te vas a resfriar!'] },
        observar: { anim: 'doubt', move: 'face', lines: ['Bueno, ya más mojado no se puede poner…'] }
      },
      developments: [
        { id: 'refugio_ofrecido', text: 'Desde un colmado le hacen señas para que espere a que escampe.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'acepta_techo', label: 'Acepta escampar y conversa con los presentes', when: 'has_helper', speech: 'Gracias, se soltó el cielo de golpe.', anim: 'talk', effects: { relDelta: 2 } },
        { id: 'sigue_bajo_lluvia', label: 'Sigue caminando tranquilo bajo el aguacero', when: 'default', speech: 'El agua tibia no hace daño.', anim: 'walk', effects: { hygieneDelta: 2 } },
        { id: 'estornudo', label: 'Suelta un estornudo fuerte al llegar a la esquina', when: 'irritable_reactor', speech: '¡Achú! Creo que sí debí traer paraguas.', anim: 'hit', effects: { energyDelta: -3 } }
      ],
      memory: { tag: 'caminata_lluvia', importance: 1, emotion: 'amused', callbackLines: ['Aquel día parecías protagonista de novela bajo la lluvia.'] }
    }),

    def({
      id: 'extrano_parado_en_via',
      category: 'comportamientos_extranos',
      title: 'Peatón distraído mirando el celular en medio del paso',
      severity: 2,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'near_road' },
      startVariants: [
        { id: 'zombie_celular', text: 'Se queda plantado mirando la pantalla justo al bajar del contén.', anim: 'phone' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Quítate de la calle, suelta ese teléfono!'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['¡Cuidado, viene un motor! Sube a la acera.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ese chisme tiene que estar buenísimo!'] }
      },
      developments: [
        { id: 'susto_bocina', text: 'Un bocinazo suave lo hace reaccionar de golpe.', anim: 'dodge' }
      ],
      outcomes: [
        { id: 'sube_acera', label: 'Sube apenado a la acera agradeciendo el aviso', when: 'has_helper', speech: '¡Uy, gracias! Me distraje leyendo.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'susto_sin_dano', label: 'Da un salto atrás y guarda el celular', when: 'default', speech: 'Casi me llevan por estar en el celular.', anim: 'dodge', effects: { relDelta: 0 } },
        { id: 'regano_chofer', label: 'Un chofer le suelta un regaño al pasar', when: 'irritable_reactor', speech: '¡Mira pa’ la calle cuando cruces!', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'distraido_celular', importance: 1, emotion: 'alert', callbackLines: ['Ojo con cruzar mirando el celular, que un día nos das un susto.'] }
    }),

    // =========================================================================
    // 13. ACCIDENTES DOMÉSTICOS (7)
    // =========================================================================
    def({
      id: 'domestico_comida_quemada',
      category: 'accidentes_domesticos',
      title: 'Se quema la comida y sale humo por la ventana',
      severity: 2,
      sensory: 'smell',
      attribution: 'environmental',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['cook_food', 'world_scan'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'olor_quemado', text: 'Un humo blanco con olor a arroz pegado sale de una cocina.', anim: 'panic', bubble: '¡Ay, el concón se me pasó de punto!' }
      ],
      reactions: {
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Vecino! ¿Todo bien ahí adentro? ¿Es fuego o comida?'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Hoy toca comer concón con carbón!'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['Abre las ventanas y apaga la estufa, tranquilo.'] }
      },
      developments: [
        { id: 'abanico_ventana', text: 'Sacuden un paño en la ventana para despejar el humo.', anim: 'wave' }
      ],
      outcomes: [
        { id: 'solo_susto_olla', label: 'Confirma que solo se quemó la olla y todos respiran', when: 'default', speech: 'Falsa alarma, solo se quemó el arroz, jaja.', anim: 'wave', effects: { relDelta: 1 } },
        { id: 'vecino_comparte_plato', label: 'Un vecino le pasa un plato de comida caliente', when: 'has_helper', speech: 'No te quedes sin cenar, toma de lo que hice.', anim: 'give', effects: { hungerDelta: 18, relDelta: 3 } },
        { id: 'tocara_colmado', label: 'Le toca bajar al colmado a comprar pan', when: 'irritable_reactor', speech: 'Bueno, hoy se cena pan con queso.', anim: 'walk', effects: { cashDelta: -8 } }
      ],
      memory: { tag: 'comida_quemada', importance: 1, emotion: 'amused', callbackLines: ['¿Hoy sí vigilaste la estufa o volvió a oler a quemado?'] }
    }),

    def({
      id: 'domestico_cubeta_derramada',
      category: 'accidentes_domesticos',
      title: 'Se vuelca una cubeta de agua jabonosa en el pasillo',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['wash_clothes', 'world_scan'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'splash_pasillo', text: 'La cubeta se engancha con un pie y riega agua por toda la entrada.', anim: 'panic', bubble: '¡Ay no, justo cuando acababa de trapear!' }
      ],
      reactions: {
        ayudar: { anim: 'sweep', move: 'approach', lines: ['Trae el suape que entre dos lo secamos en un minuto.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Pista de patinaje gratis en el pasillo!'] },
        protestar: { anim: 'dodge', move: 'retreat', lines: ['¡Cuidado que casi me resbalo!'] }
      },
      developments: [
        { id: 'trapeando_juntos', text: 'Recogen el agua rápido con suape y recogedor.', anim: 'sweep' }
      ],
      outcomes: [
        { id: 'limpio_brillante', label: 'Queda el piso más limpio que antes entre risas', when: 'has_helper', speech: 'Bueno, al menos quedó brillando el piso.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'trabajo_doble', label: 'Le toca trapear todo de nuevo solo', when: 'default', speech: 'Qué tarde me espera…', anim: 'sweep', effects: { energyDelta: -4 } },
        { id: 'resbalon_leve', label: 'Alguien resbala ligeramente sin lastimarse', when: 'irritable_reactor', speech: '¡Uy, agarré equilibrio de milagro!', anim: 'dodge', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'cubeta_regada', importance: 1, emotion: 'amused', callbackLines: ['Aquel pasillo quedó como un espejo después de la cubeta.'] }
    }),

    def({
      id: 'domestico_bombillo_fundido',
      category: 'accidentes_domesticos',
      title: 'Se funde un bombillo con un chasquido repentino',
      severity: 1,
      sensory: 'sound',
      attribution: 'environmental',
      range: 11,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'evening_or_night' },
      startVariants: [
        { id: 'pop_bombillo', text: 'El bombillo de la entrada hace «¡pop!» y deja el portal a oscuras.', anim: 'dodge', bubble: '¡Se quemó el bombillo con ese bajón de voltaje!' }
      ],
      reactions: {
        ayudar: { anim: 'give', move: 'approach', lines: ['Tengo un bombillo LED de repuesto, te lo presto hasta que compres.'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Esos subones de luz queman todo en la casa!'] },
        ignorar: { anim: 'idle', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'busca_silla', text: 'Busca una silla firme para cambiar el bombillo.', anim: 'use' }
      ],
      outcomes: [
        { id: 'cambiado_rapido', label: 'Cambian el bombillo con ayuda de un vecino', when: 'has_helper', speech: '¡Luz otra vez! Gracias por aguantar la silla.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'compra_manana', label: 'Lo deja para comprarlo mañana en la ferretería', when: 'default', speech: 'Mañana paso a comprar uno nuevo.', anim: 'talk', effects: { relDelta: 0 } },
        { id: 'calambre_susto', label: 'Toca el interruptor mojado y se lleva un susto leve', when: 'irritable_reactor', speech: '¡Primero bajar el breaker, claro!', anim: 'dodge', effects: { hpDelta: -2 } }
      ],
      memory: { tag: 'bombillo_fundido', importance: 1, emotion: 'helpful', callbackLines: ['Ese bombillo LED que pusieron alumbra buenísimo.'] }
    }),

    def({
      id: 'domestico_llave_trancada',
      category: 'accidentes_domesticos',
      title: 'Cerradura trancada o llaves dejadas adentro',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'residential_day' },
      startVariants: [
        { id: 'puerta_cerrada', text: 'Forcejea suavemente con la llave frente a su puerta sin poder abrir.', anim: 'use', bubble: '¡No puede ser, se trancó el llavín!' }
      ],
      reactions: {
        ayudar: { anim: 'wrench', move: 'approach', lines: ['Échale un chin de aceite o grafito y muévela suave hacia arriba.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Dejaste las llaves adentro o está duro el pestillo?'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Hoy te toca dormir en la galería!'] }
      },
      developments: [
        { id: 'intento_suave', text: 'Prueban empujar la hoja mientras giran la llave.', anim: 'use' }
      ],
      outcomes: [
        { id: 'abre_con_truco', label: 'Un vecino le enseña el truco y la puerta cede', when: 'has_helper', speech: '¡Abrió! Tú sí tienes maña para esto.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'llama_cerrajero', label: 'Toca llamar al cerrajero o esperar al familiar con copia', when: 'default', speech: 'Voy a esperar a que llegue mi primo con la copia.', anim: 'phone', effects: { energyDelta: -3 } },
        { id: 'invitado_esperar', label: 'Un vecino lo invita a esperar en su galería con agua fría', when: 'friend_witnessed', speech: 'Siéntate aquí mientras te traen la copia.', anim: 'give', effects: { relDelta: 3 } }
      ],
      memory: { tag: 'puerta_trancada', importance: 1, emotion: 'relieved', callbackLines: ['Ya le pusiste aceite a esa cerradura, ¿verdad?'] }
    }),

    def({
      id: 'domestico_nevera_descompuesta',
      category: 'accidentes_domesticos',
      title: 'Comida de la nevera se daña tras largo apagón',
      severity: 2,
      sensory: 'smell',
      attribution: 'environmental',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['power_cut', 'world_scan'],
      condition: { check: 'blackout_or_spoiled_food' },
      startVariants: [
        { id: 'nevera_caliente', text: 'Abre la nevera y hace mala cara al notar la comida dañada.', anim: 'doubt', bubble: '¡Se me dañó la leche por el apagón de anoche!' }
      ],
      reactions: {
        protestar: { anim: 'argue', move: 'face', lines: ['¡Quién responde por la compra cuando quitan la luz diez horas!'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Si te queda algo congelado todavía, guárdalo en mi freezer que tengo planta.'] }
      },
      developments: [
        { id: 'revisando_nevera', text: 'Revisa qué se salvó y qué toca botar.', anim: 'think' }
      ],
      outcomes: [
        { id: 'salvan_parte', label: 'Un vecino con inversor le guarda lo que aún sirve', when: 'has_helper', speech: '¡Me salvaste la carne de la semana!', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'cocina_rapido', label: 'Decide cocinar todo lo que queda antes de que se pierda', when: 'default', speech: 'Hoy se cocina grande pa’ no botar nada.', anim: 'cook', effects: { hungerDelta: 15 } },
        { id: 'perdida_compra', label: 'Tiene que botar la comida dañada con molestia', when: 'irritable_reactor', speech: 'Qué rabia perder el dinero así.', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'nevera_apagon', importance: 2, emotion: 'annoyed', callbackLines: ['Qué coraje da cuando un apagón daña la compra.'] }
    }),

    def({
      id: 'domestico_fundas_caidas',
      category: 'accidentes_domesticos',
      title: 'Se rompe la funda de compras y ruedan los víveres',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['buy_item', 'world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'naranjas_rodando', text: 'Se rompe una funda plástica y ruedan frutas y latas por la acera.', anim: 'panic', bubble: '¡Ay, las naranjas!' }
      ],
      reactions: {
        ayudar: { anim: 'crouch', move: 'approach', lines: ['¡Aguanta que yo atajo esas dos que van pa’ la calle!', 'Toma esta funda doble que tengo aquí.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Atrapen el plátano fugitivo!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'recogida_colectiva', text: 'Dos peatones se agachan a recoger los víveres.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'todo_rescatado', label: 'Entre varios recogen todo y le dan una funda resistente', when: 'has_helper', speech: '¡Dios les pague, no se perdió ni una!', anim: 'cheer', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'recoge_solo', label: 'Recoge todo apurado haciendo malabares', when: 'default', speech: 'Estas fundas finitas no aguantan nada.', anim: 'carry', effects: { energyDelta: -2 } },
        { id: 'regala_fruta', label: 'En agradecimiento le regala una fruta a quien ayudó', when: 'friend_witnessed', speech: 'Toma esta china bien dulce por ayudarme.', anim: 'give', effects: { hungerDelta: 8, relDelta: 3 } }
      ],
      memory: { tag: 'fundas_rotas', importance: 1, emotion: 'grateful', callbackLines: ['Desde aquel día siempre pido funda doble en el colmado.'] }
    }),

    def({
      id: 'domestico_gas_acabado',
      category: 'accidentes_domesticos',
      title: 'Se acaba el cilindro de gas a mitad de cocinar',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['cook_food', 'world_scan'],
      condition: { check: 'meal_hours' },
      startVariants: [
        { id: 'llama_muere', text: 'La hornilla se apaga con el caldero a mitad de cocción.', anim: 'doubt', bubble: '¡Se fue el gas justo con las habichuelas a medio ablandar!' }
      ],
      reactions: {
        ayudar: { anim: 'talk', move: 'approach', lines: ['Trae el caldero pa’ mi estufa y termínalo aquí, no dejes que se dañe.'] },
        bromear: { anim: 'cheer', move: 'face', lines: ['¡El gas siempre se acaba un domingo al mediodía!'] }
      },
      developments: [
        { id: 'mueve_tanque', text: 'Sacude el cilindro a ver si queda un último soplo.', anim: 'use' }
      ],
      outcomes: [
        { id: 'vecino_presta_estufa', label: 'Termina de cocinar en la estufa de un vecino', when: 'has_helper', speech: 'Me salvaste el almuerzo, vecina.', anim: 'handshake', effects: { hungerDelta: 15, relDelta: 3 } },
        { id: 'pide_recarga', label: 'Sale a llenar el cilindro enseguida', when: 'has_money', speech: 'Voy volando a echarle gas.', anim: 'carry', effects: { cashDelta: -20 } },
        { id: 'comida_fria', label: 'Resuelve con algo frío mientras llena el tanque', when: 'default', speech: 'Hoy toca sándwich hasta la tarde.', anim: 'eat', effects: { hungerDelta: 8 } }
      ],
      memory: { tag: 'sin_gas', importance: 1, emotion: 'grateful', callbackLines: ['El gas tiene radar para acabarse a mitad del almuerzo.'] }
    }),

    // =========================================================================
    // 14. SITUACIONES CÓMICAS (7)
    // =========================================================================
    def({
      id: 'comica_tropiezo_aparatoso',
      category: 'situaciones_comicas',
      title: 'Tropiezo aparatoso intentando disimular',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'casi_cae', text: 'Tropieza con una baldosa floja, da dos pasitos rápidos y finge que iba trotando.', anim: 'dodge', bubble: '¡Todo controlado, era calentamiento!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡10 puntos por el estilo al disimular!', '¡Tranquilo, que nadie vio… excepto toda la esquina!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Cuidado! ¿No te doblaste el tobillo?'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'mira_baldosa', text: 'Mira hacia atrás culpando seriamente a la baldosa.', anim: 'doubt' }
      ],
      outcomes: [
        { id: 'risa_compartida', label: 'Se ríe de sí mismo y contagia buen humor', when: 'default', speech: 'Esa acera me puso el pie, jajaja.', anim: 'cheer', effects: { funDelta: 8, relDelta: 1 } },
        { id: 'chequeo_amable', label: 'Alguien lo sostiene del brazo y evita la caída', when: 'has_helper', speech: '¡Qué reflejos tienes, gracias!', anim: 'handshake', effects: { relDelta: 2 } },
        { id: 'paso_rapido_pena', label: 'Apura el paso colorado de la pena', when: 'irritable_reactor', speech: 'Aquí no ha pasado nada…', anim: 'run', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'tropiezo_comico', importance: 1, emotion: 'amused', callbackLines: ['Todavía me río de aquel pasito de baile que tiraste al tropezar.'] }
    }),

    def({
      id: 'comica_confusion_persona',
      category: 'situaciones_comicas',
      title: 'Saludar efusivamente a la persona equivocada por la espalda',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'two_npcs_near' },
      startVariants: [
        { id: 'palmada_equivocada', text: 'Le da una palmada amistosa a alguien que al voltearse es un total desconocido.', anim: 'wave', bubble: '¡Qué lo qué, manín! …Ay, perdón, te confundí.' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Jajaja, casi le cobras una deuda al que no era!', 'No te apures, todos tenemos un gemelo en el barrio.'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Qué cara pusieron los dos, jaja.'] }
      },
      developments: [
        { id: 'risas_pena', text: 'Ambos se ríen del momento incómodo.', anim: 'cheer' }
      ],
      outcomes: [
        { id: 'nuevo_conocido', label: 'Terminan presentándose y quedando en buena onda', when: 'default', speech: 'Bueno, ya nos conocemos ahora, mucho gusto.', anim: 'handshake', effects: { relDelta: 2, funDelta: 6 } },
        { id: 'disculpa_rapida', label: 'Se disculpa apenado y sigue su camino', when: 'irritable_reactor', speech: 'Mil disculpas, de espalda eres igualito a un primo.', anim: 'wave', effects: { relDelta: 0 } },
        { id: 'broma_grupo', label: 'Los presentes no paran de reír con la confusión', when: 'friend_witnessed', speech: 'Te faltan lentes ya, compai.', anim: 'cheer', effects: { funDelta: 10, relDelta: 1 } }
      ],
      memory: { tag: 'confusion_saludo', importance: 1, emotion: 'amused', callbackLines: ['Hoy sí estoy seguro de que eres tú antes de saludarte, jaja.'] }
    }),

    def({
      id: 'comica_silla_plastica',
      category: 'situaciones_comicas',
      title: 'Silla plástica que se dobla al sentarse',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'near_shop' },
      startVariants: [
        { id: 'pata_abierta', text: 'Al recostarse en una silla plástica vieja, una pata se abre despacio.', anim: 'fall', bubble: '¡Epa, que me voy pa’ atrás!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Esa silla pidió jubilación hace tres años!', '¡Menos mal que caíste en cámara lenta!'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Agárrate, levántate tranquilo. ¿Te golpeaste?'] }
      },
      developments: [
        { id: 'reemplazo_silla', text: 'El colmadero trae otra silla más firme riéndose.', anim: 'carry' }
      ],
      outcomes: [
        { id: 'risa_general', label: 'No se golpea y todos se ríen del susto', when: 'default', speech: 'Esa silla me tenía envidia, jaja.', anim: 'cheer', effects: { funDelta: 10, relDelta: 1 } },
        { id: 'silla_nueva', label: 'Le cambian la silla y le brindan un traguito de agua', when: 'has_helper', speech: 'Toma esta doble que sí aguanta.', anim: 'give', effects: { relDelta: 2 } },
        { id: 'orgullo_herido', label: 'Se levanta rápido asegurando que no fue nada', when: 'irritable_reactor', speech: 'Pongan sillas buenas ahí, por favor.', anim: 'argue', effects: { relDelta: -1 } }
      ],
      memory: { tag: 'silla_plastica', importance: 1, emotion: 'amused', callbackLines: ['Primero prueba la silla antes de recostarte, jaja.'] }
    }),

    def({
      id: 'comica_paraguas_volteado',
      category: 'situaciones_comicas',
      title: 'Ráfaga de brisa voltea un paraguas al revés',
      severity: 1,
      sensory: 'sight',
      attribution: 'environmental',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'rain_or_storm' },
      startVariants: [
        { id: 'paraguas_antena', text: 'Una ráfaga de viento voltea el paraguas como una antena parabólica.', anim: 'panic', bubble: '¡Ay, se me viró el paraguas!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ya cogiste señal de satélite con eso!'] },
        ayudar: { anim: 'wave', move: 'approach', lines: ['Métete aquí bajo el alero que yo te ayudo a enderezarlo.'] }
      },
      developments: [
        { id: 'lucha_viento', text: 'Forcejea dos segundos con las varillas bajo la lluvia.', anim: 'use' }
      ],
      outcomes: [
        { id: 'paraguas_salvado', label: 'Logran enderezarlo entre risas', when: 'has_helper', speech: '¡Sobrevivió una tormenta más!', anim: 'cheer', effects: { relDelta: 2, funDelta: 6 } },
        { id: 'paraguas_perdido', label: 'Lo cierra resignado y corre al techo cercano', when: 'default', speech: 'Hasta aquí llegó este paraguas.', anim: 'run', effects: { energyDelta: -2 } },
        { id: 'comparte_paraguas', label: 'Alguien comparte el suyo hasta la esquina', when: 'friend_witnessed', speech: 'Pégate aquí debajo del mío.', anim: 'walk', effects: { relDelta: 3 } }
      ],
      memory: { tag: 'paraguas_volteado', importance: 1, emotion: 'amused', callbackLines: ['La brisa de aquel aguacero no respetó ni los paraguas.'] }
    }),

    def({
      id: 'comica_paloma_regalo',
      category: 'situaciones_comicas',
      title: 'Ave suelta un «regalo» sobre el hombro de alguien',
      severity: 1,
      sensory: 'sight',
      attribution: 'environmental',
      range: 12,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'regalo_cielo', text: 'Al pasar bajo un cable, cae una mancha blanca justo en el hombro.', anim: 'dodge', bubble: '¡No me digas que me cayó encima…!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Corre a jugar la lotería, que eso es suerte segura!'] },
        ayudar: { anim: 'give', move: 'approach', lines: ['Toma una servilleta húmeda, no te lo riegues.'] }
      },
      developments: [
        { id: 'limpieza_hombro', text: 'Se limpia el hombro mirando hacia arriba resignado.', anim: 'wash' }
      ],
      outcomes: [
        { id: 'limpiado_risas', label: 'Se limpia con ayuda y se lo toma con humor', when: 'has_helper', speech: 'Bueno, voy a jugar mi número hoy por si acaso.', anim: 'cheer', effects: { dirtyClothesDelta: 6, relDelta: 1, funDelta: 5 } },
        { id: 'molestia_ropa', label: 'Se molesta porque acababa de estrenar camisa', when: 'default', speech: '¡Justo hoy que me puse camisa limpia!', anim: 'argue', effects: { dirtyClothesDelta: 12, hygieneDelta: -4 } },
        { id: 'broma_cuadra', label: 'Queda como el chiste de la tarde en la esquina', when: 'friend_witnessed', speech: 'Puntería olímpica tuvo esa paloma.', anim: 'cheer', effects: { funDelta: 8, relDelta: 1 } }
      ],
      memory: { tag: 'paloma_suerte', importance: 1, emotion: 'amused', callbackLines: ['¿Ganaste la lotería después del regalo de la paloma?'] }
    }),

    def({
      id: 'comica_celular_volumen',
      category: 'situaciones_comicas',
      title: 'Celular reproduce un audio a todo volumen en momento serio',
      severity: 1,
      sensory: 'sound',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'audio_alto', text: 'Abre una nota de voz sin bajar el volumen y resuena en toda la sala.', anim: 'phone', bubble: '¡Ay, perdón, pensé que tenía volumen bajo!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Ponlo en altavoz para enterarnos todos bien!'] },
        protestar: { anim: 'argue', move: 'face', lines: ['¡Bájale a eso, por favor!'] },
        observar: { anim: 'cheer', move: 'face', lines: ['Siempre pasa cuando uno menos quiere.'] }
      },
      developments: [
        { id: 'baja_volumen', text: 'Aprieta todos los botones nervioso hasta silenciarlo.', anim: 'phone' }
      ],
      outcomes: [
        { id: 'risas_relajadas', label: 'Rompe la seriedad y todos sueltan una carcajada', when: 'default', speech: 'Qué tierra trágame, jajaja.', anim: 'cheer', effects: { funDelta: 6, relDelta: 1 } },
        { id: 'disculpa_rapida', label: 'Guarda el celular colorado y sigue en silencio', when: 'irritable_reactor', speech: 'Ya lo puse en vibrador, disculpen.', anim: 'wave', effects: { relDelta: 0 } },
        { id: 'consejo_audifonos', label: 'Alguien le recomienda audífonos entre risas', when: 'has_helper', speech: 'Pa’ la próxima primero el oído, luego play.', anim: 'talk', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'audio_volumen', importance: 1, emotion: 'amused', callbackLines: ['¿Ya bajaste el volumen del celular antes de abrir notas de voz?'] }
    }),

    def({
      id: 'comica_presumir_bici',
      category: 'situaciones_comicas',
      title: 'Intento fallido de lucirse en bicicleta o patineta',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'caballito_fallido', text: 'Intenta levantar la rueda delantera para lucirse y frena de golpe.', anim: 'dodge', bubble: '¡Ups, me pasé un chin!' }
      ],
      reactions: {
        bromear: { anim: 'cheer', move: 'face', lines: ['¡Casi te graduabas de acróbata hoy!'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¡Oye, te vas a partir un diente haciendo eso!'] },
        ignorar: { anim: 'walk', move: 'continue', lines: [] }
      },
      developments: [
        { id: 'acomoda_manubrio', text: 'Acomoda el manubrio mirando si alguien lo grabó.', anim: 'use' }
      ],
      outcomes: [
        { id: 'aplauso_burlon', label: 'Recibe aplausos en broma y se ríe', when: 'default', speech: 'La próxima sí me sale limpia, ya verán.', anim: 'cheer', effects: { funDelta: 8, relDelta: 1 } },
        { id: 'consejo_prudente', label: 'Un mayor le aconseja andar tranquilo', when: 'has_helper', speech: 'Anda con las dos ruedas en el suelo, muchacho.', anim: 'talk', effects: { relDelta: 1 } },
        { id: 'cadena_salida', label: 'Se le sale la cadena y toca acomodarla', when: 'irritable_reactor', speech: 'Bueno, ahora me ensucié las manos.', anim: 'crouch', effects: { hygieneDelta: -4 } }
      ],
      memory: { tag: 'truco_fallido', importance: 1, emotion: 'amused', callbackLines: ['¿Ya dominaste el truco o seguimos con las dos ruedas abajo?'] }
    }),

    // =========================================================================
    // 15. SOLIDARIDAD COMUNITARIA (7)
    // =========================================================================
    def({
      id: 'solidaridad_objeto_perdido',
      category: 'solidaridad_comunitaria',
      title: 'Alguien encuentra un objeto perdido y busca a su dueño',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'cartera_encontrada', text: 'Alguien levanta unas llaves o una cartera del banco y pregunta a los presentes.', anim: 'wave', bubble: '¿A alguien se le quedaron estas llaves aquí?' }
      ],
      reactions: {
        ayudar: { anim: 'talk', move: 'approach', lines: ['Déjame preguntar en el colmado, seguro es de un vecino de aquí.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Creo que eran del señor que salió hace dos minutos hacia la esquina.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['Qué bueno que la encontraste tú y no se perdió.'] }
      },
      developments: [
        { id: 'buscando_dueno', text: 'Preguntan en los portales cercanos hasta dar con el dueño.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'entregado_al_dueno', label: 'Encuentran al dueño y se lo devuelven intacto', when: 'has_helper', speech: '¡Ay bendito, tenía todos mis documentos ahí! ¡Gracias!', anim: 'handshake', effects: { relDelta: 4, repDelta: 2 } },
        { id: 'guardado_en_colmado', label: 'Lo dejan encargado en el colmado conocido de la esquina', when: 'default', speech: 'Lo dejo aquí en caja, si preguntan ya saben.', anim: 'give', effects: { repDelta: 1, relDelta: 1 } },
        { id: 'agradecimiento_publico', label: 'El dueño agradece frente a todos el gesto honesto', when: 'friend_witnessed', speech: 'En este barrio todavía queda mucha gente buena.', anim: 'cheer', effects: { relDelta: 4, repDelta: 3 } }
      ],
      memory: { tag: 'objeto_devuelto', importance: 2, emotion: 'proud', callbackLines: ['La gente del barrio confía mucho en ti desde que devolviste aquello.'] }
    }),

    def({
      id: 'solidaridad_empujar_carro',
      category: 'solidaridad_comunitaria',
      title: 'Vecinos se unen para empujar un carro apagado',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 16,
      allowsNpcOnly: true,
      triggerEvents: ['vehicle_breakdown', 'world_scan'],
      condition: { check: 'near_road_or_vehicle' },
      startVariants: [
        { id: 'pide_empujon', text: 'Un conductor saca la cabeza pidiendo un empujón para prender en segunda.', anim: 'wave', bubble: '¡Muchachos, denme un empujoncito aquí por favor!' }
      ],
      reactions: {
        ayudar: { anim: 'use', move: 'approach', lines: ['¡Dale, ponlo en segunda que a la de tres empujamos!'] },
        pedir_ayuda: { anim: 'wave', move: 'stay', lines: ['¡Ven tú también, que entre tres arranca volando!'] },
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Hoy nos ahorramos el gimnasio!'] }
      },
      developments: [
        { id: 'empujon_coordinado', text: 'Cuentan hasta tres y empujan juntos por el carril.', anim: 'run' }
      ],
      outcomes: [
        { id: 'arranca_aplausos', label: 'El carro prende y el chofer toca bocina agradecido', when: 'has_helper', speech: '¡Prendió! ¡Mil gracias a todos!', anim: 'cheer', effects: { engineDelta: 10, relDelta: 3, repDelta: 2, energyDelta: -3 } },
        { id: 'orillado_seguro', label: 'No enciende pero logran orillarlo sin peligro', when: 'default', speech: 'Al menos ya salió del medio, gracias de verdad.', anim: 'handshake', effects: { relDelta: 2, energyDelta: -3 } },
        { id: 'invita_refresco', label: 'El dueño les deja para unos refrescos fríos', when: 'has_money', speech: 'Tomen pa’ un frío por la fuerza.', anim: 'pay', effects: { cashDelta: 10, relDelta: 3, repDelta: 2 } }
      ],
      memory: { tag: 'empujar_carro', importance: 2, emotion: 'warm', callbackLines: ['Entre todos movemos hasta un camión si hace falta.'] }
    }),

    def({
      id: 'solidaridad_compartir_sombrilla',
      category: 'solidaridad_comunitaria',
      title: 'Compartir paraguas bajo un aguacero repentino',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 13,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'rain_or_storm' },
      startVariants: [
        { id: 'atrapado_lluvia', text: 'Alguien queda atrapado bajo un alero estrecho mientras llueve fuerte.', anim: 'tired', bubble: 'Y yo que dejé el paraguas en casa…' }
      ],
      reactions: {
        ayudar: { anim: 'wave', move: 'approach', lines: ['Ven, métete debajo del mío hasta la esquina.'] },
        preocuparse: { anim: 'talk', move: 'approach', lines: ['Espera cinco minutos que estos aguaceros pasan rápido.'] }
      },
      developments: [
        { id: 'caminando_juntos', text: 'Cruzan la calle juntos bajo la misma sombrilla.', anim: 'walk' }
      ],
      outcomes: [
        { id: 'cruce_seco', label: 'Llegan secos a destino y nace una buena amistad', when: 'has_helper', speech: '¡Gracias de corazón, me salvaste de empaparme!', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'escampa_pronto', label: 'Conversan bajo el alero hasta que escampa', when: 'default', speech: 'Mira, ya salió el sol otra vez.', anim: 'cheer', effects: { relDelta: 2 } },
        { id: 'carrera_lluvia', label: 'Decide correr hasta la esquina riéndose', when: 'irritable_reactor', speech: '¡A correr que es agua limpia!', anim: 'run', effects: { energyDelta: -2 } }
      ],
      memory: { tag: 'compartir_paraguas', importance: 1, emotion: 'warm', callbackLines: ['Gracias por compartir tu sombrilla aquel día de lluvia.'] }
    }),

    def({
      id: 'solidaridad_fundas_pesadas',
      category: 'solidaridad_comunitaria',
      title: 'Ayudar a un vecino mayor con fundas pesadas',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 14,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'outdoor_day' },
      startVariants: [
        { id: 'descanso_fundas', text: 'Un vecino baja dos fundas grandes en la acera para descansar los brazos.', anim: 'tired', bubble: 'Uf, hoy sí pesó esta compra…' }
      ],
      reactions: {
        ayudar: { anim: 'carry', move: 'approach', lines: ['Déjeme llevarle esas fundas hasta su puerta, no haga fuerza.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Le falta mucho para llegar?'] }
      },
      developments: [
        { id: 'acompanan_puerta', text: 'Caminan despacio conversando hasta el portal.', anim: 'carry' }
      ],
      outcomes: [
        { id: 'entrega_puerta', label: 'Le llevan la compra hasta la puerta y reciben bendiciones', when: 'has_helper', speech: '¡Dios te bendiga, hijo! Gracias por esa mano.', anim: 'handshake', effects: { relDelta: 4, repDelta: 2 } },
        { id: 'descansa_sigue', label: 'Descansa un minuto y continúa con calma', when: 'default', speech: 'Ya recuperé el aire, gracias igual.', anim: 'walk', effects: { relDelta: 1 } },
        { id: 'brinda_jugo', label: 'El vecino le brinda un vaso de jugo frío al llegar', when: 'friend_witnessed', speech: 'Espera que te saco un jugo de chinola frío.', anim: 'drink', effects: { thirstDelta: 15, relDelta: 4, repDelta: 2 } }
      ],
      memory: { tag: 'ayuda_fundas', importance: 2, emotion: 'grateful', callbackLines: ['Qué bien criado eres, siempre dispuesto a ayudar a los mayores.'] }
    }),

    def({
      id: 'solidaridad_agua_ola_calor',
      category: 'solidaridad_comunitaria',
      title: 'Repartir agua fría a trabajadores bajo el sol',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'hot_weather' },
      startVariants: [
        { id: 'jarra_fria', text: 'Un vecino sale con una jarra fría y vasos para quienes trabajan afuera.', anim: 'give', bubble: '¡Vengan por agua fría, que este sol está fuerte!' }
      ],
      reactions: {
        ayudar: { anim: 'drink', move: 'approach', lines: ['¡Qué bendición, justo tenía la garganta seca!'] },
        bromear: { anim: 'cheer', move: 'approach', lines: ['¡Eso sabe mejor que cualquier lujo!'] }
      },
      developments: [
        { id: 'pausa_fresca', text: 'Se toman dos minutos a la sombra agradeciendo el gesto.', anim: 'drink' }
      ],
      outcomes: [
        { id: 'animo_arriba', label: 'Todos se hidratan y sube la cohesión del barrio', when: 'default', speech: 'Detalles así hacen grande a esta comunidad.', anim: 'cheer', effects: { thirstDelta: 20, energyDelta: 6, relDelta: 3, repDelta: 2 } },
        { id: 'devuelven_favor', label: 'Los trabajadores se ofrecen a ayudarle si necesita algo', when: 'has_helper', speech: 'Cualquier trabajito que necesites, cuenta con nosotros.', anim: 'handshake', effects: { relDelta: 4, repDelta: 2 } },
        { id: 'se_suma_colmado', label: 'El colmado aporta hielo extra para la jarra', when: 'has_cleaner_or_clerk', speech: 'Échale esta funda de hielo pa’ que dure fría.', anim: 'give', effects: { relDelta: 3, repDelta: 2 } }
      ],
      memory: { tag: 'agua_calor', importance: 2, emotion: 'warm', callbackLines: ['Aquel gesto de sacar agua fría en el calorón no se olvida.'] }
    }),

    def({
      id: 'solidaridad_aviso_llanta',
      category: 'solidaridad_comunitaria',
      title: 'Avisar a un conductor de una goma bajita o puerta mal cerrada',
      severity: 1,
      sensory: 'sight',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'near_road_or_vehicle' },
      startVariants: [
        { id: 'sena_conductor', text: 'Un peatón hace señas a un carro que arranca con la goma trasera bajita.', anim: 'wave', bubble: '¡Oye! ¡La goma de atrás está casi en el suelo!' }
      ],
      reactions: {
        ayudar: { anim: 'wave', move: 'approach', lines: ['¡Párate en la esquina, que a media cuadra hay aire!'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Qué bueno que le avisaste antes de dañar el aro.'] }
      },
      developments: [
        { id: 'chofer_revisa', text: 'El conductor frena, baja y confirma la goma baja.', anim: 'crouch' }
      ],
      outcomes: [
        { id: 'evita_dano', label: 'Frena a tiempo y agradece haberse ahorrado una goma nueva', when: 'default', speech: '¡Uf, me ahorraste un dineral! Gracias, hermano.', anim: 'handshake', effects: { relDelta: 3, repDelta: 1 } },
        { id: 'acompanan_gomero', label: 'Le indican el camino corto hasta el taller', when: 'has_mechanic', speech: 'Ahí mismito en Taller de Chino te la parchean.', anim: 'wave', effects: { relDelta: 2 } },
        { id: 'no_escucha', label: 'El carro ya había acelerado y no alcanzó a oír', when: 'irritable_reactor', speech: 'Ojalá se dé cuenta en el semáforo.', anim: 'doubt', effects: { relDelta: 0 } }
      ],
      memory: { tag: 'aviso_goma', importance: 1, emotion: 'grateful', callbackLines: ['Gracias por avisarme de aquella goma, casi daño el aro.'] }
    }),

    def({
      id: 'solidaridad_colecta_rapida',
      category: 'solidaridad_comunitaria',
      title: 'Colecta rápida entre vecinos para ayudar a una familia',
      severity: 2,
      sensory: 'sound',
      attribution: 'direct',
      range: 15,
      allowsNpcOnly: true,
      triggerEvents: ['world_scan'],
      condition: { check: 'daytime_hours' },
      startVariants: [
        { id: 'recolecta_receta', text: 'Un vecino explica que están juntando un poquito para una receta médica.', anim: 'talk', bubble: 'Estamos reuniendo lo que se pueda para ayudar a la señora del fondo.' }
      ],
      reactions: {
        ayudar: { anim: 'pay', move: 'approach', lines: ['Cuenta conmigo, toma esto de corazón.', 'Poquito a poquito se completa la receta.'] },
        preocuparse: { anim: 'doubt', move: 'approach', lines: ['¿Cómo está ella? Mándale saludos de mi parte.'] },
        informar: { anim: 'talk', move: 'approach', lines: ['Pregunta en el colmado también, ellos siempre aportan.'] }
      },
      developments: [
        { id: 'sumando_aportes', text: 'Varios vecinos se acercan y suman lo que pueden.', anim: 'give' }
      ],
      outcomes: [
        { id: 'meta_completada', label: 'Completan el monto entre todos con gran alegría', when: 'has_helper', speech: '¡Se completó! Gracias a todos por su corazón.', anim: 'cheer', effects: { relDelta: 4, repDelta: 3 } },
        { id: 'aporte_jugador', label: 'El jugador aporta y refuerza su reputación comunitaria', when: 'player_intervened', speech: 'Con tu aporte ya resolvemos hoy mismo.', anim: 'handshake', effects: { cashDelta: -15, relDelta: 4, repDelta: 3 } },
        { id: 'siguen_reuniendo', label: 'Juntan una buena parte y siguen pasando por la cuadra', when: 'default', speech: 'Ya falta menos, gracias igual.', anim: 'wave', effects: { relDelta: 1 } }
      ],
      memory: { tag: 'colecta_barrio', importance: 2, emotion: 'warm', callbackLines: ['En este barrio cuando hace falta, la gente siempre responde.'] }
    })
  ];

  // Indexado rápido por id y categoría
  const DAILY_LIFE_BY_ID = Object.create(null);
  const DAILY_LIFE_BY_CATEGORY = Object.create(null);
  for (const cat of DAILY_LIFE_CATEGORIES) DAILY_LIFE_BY_CATEGORY[cat.id] = [];
  for (const sit of DAILY_LIFE_CATALOG) {
    DAILY_LIFE_BY_ID[sit.id] = sit;
    if (DAILY_LIFE_BY_CATEGORY[sit.category]) DAILY_LIFE_BY_CATEGORY[sit.category].push(sit);
  }

  const exportsObj = {
    DAILY_LIFE_CATEGORIES,
    DAILY_LIFE_STANCES: STANCES,
    DAILY_LIFE_CATALOG,
    DAILY_LIFE_BY_ID,
    DAILY_LIFE_BY_CATEGORY
  };

  if (typeof global !== 'undefined') {
    global.DAILY_LIFE_CATEGORIES = DAILY_LIFE_CATEGORIES;
    global.DAILY_LIFE_STANCES = STANCES;
    global.DAILY_LIFE_CATALOG = DAILY_LIFE_CATALOG;
    global.DAILY_LIFE_BY_ID = DAILY_LIFE_BY_ID;
    global.DAILY_LIFE_BY_CATEGORY = DAILY_LIFE_BY_CATEGORY;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportsObj;
  }
})(typeof window !== 'undefined' ? window : globalThis);
