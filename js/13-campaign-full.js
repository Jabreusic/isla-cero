// ISLA CERO — 13: Campaña Completa (13 Secundarias + Capítulos 2, 3 y 4 + 4 Epílogos Jugables + Eventos Dinámicos)
Object.assign(MISSIONS,{
  // ==================== FASE 4: SECUNDARIAS BARRIO SUR (3 nuevas + fiado = 4) ====================
  side_barrio_vecino:{
    id:'side_barrio_vecino',title:'El vecino de arriba',type:'side',district:'barrio',chapter:1,giver:'Doña Lourdes, casera',
    summary:'Un inquilino arma escándalo cada noche en Casa de cuartos, pero detrás del ruido hay deudas y un despido injusto.',
    requirements:{minChapter:1},minClues:1,clues:{hablar:'Confirmaste que el vecino perdió su empleo en el puerto y no puede pagar el alquiler.'},
    resolutions:{
      mediar:{lb:'🤝 Mediar con la casera y conseguirle plazo (+8 Barrio)',effects:{hon:{g:8},rel:{'Doña Lourdes, casera':6},flags:['vecino_mediado'],news:'Una mediación evitó un desalojo en Casa de cuartos.'},msg:'Convences a Doña Lourdes de darle una semana extra. El edificio recupera la paz (+8 Barrio).'},
      enfrentar:{lb:'💪 Enfrentarlo y exigir silencio (+$25 de la casera)',effects:{money:25,hon:{c:3,g:-2},rel:{'Doña Lourdes, casera':8},flags:['vecino_enfrentado']},msg:'Le pones freno en seco. La casera te agradece con $25.'},
      ignorar:{lb:'🤷 No meterte en pleitos de pasillo',effects:{flags:['vecino_ignorado']},msg:'Decides mantenerte fuera del conflicto vecinal.'}
    }
  },
  side_barrio_planta:{
    id:'side_barrio_planta',title:'La planta del callejón',type:'side',district:'barrio',chapter:1,giver:'Vecina Carmen',
    summary:'Un transformador del callejón falla cada noche. Los vecinos sospechan sabotaje o negligencia.',
    requirements:{minChapter:1},minClues:1,clues:{rev:'Revisaste el callejón: alguien colgó tres negocios clandestinos del mismo poste.'},
    resolutions:{
      arreglar:{lb:'⚡ Rebalancear la carga eléctrica (+$50 · req. herramienta)',reqTool:1,effects:{money:50,hon:{g:8,m:4},flags:['planta_arreglada'],restoreSec:'barrio_3'},msg:'Balanceas el tablero del callejón y restableces barrio_3 (+$50, +8 Barrio).'},
      denunciar:{lb:'🚔 Reportar el enganche ilegal (+$30 · +6 Policía)',effects:{money:30,hon:{p:6,g:-3},flags:['planta_denunciada']},msg:'La inspección retira los cables ilegales y recibes $30 de gratificación.'}
    }
  },
  side_barrio_guagua:{
    id:'side_barrio_guagua',title:'La última guagua',type:'side',district:'barrio',chapter:1,giver:'Yeyo, ambulante',
    summary:'Un chofer del barrio está a punto de perder su ruta por una deuda de mecánica y combustible.',
    requirements:{minChapter:1},minClues:1,clues:{chofer:'El chofer necesita $30 o una recomendación técnica para no perder su vehículo.'},
    resolutions:{
      ayudar:{lb:'🚐 Prestar $30 para salvar su ruta (-$30 · +12 Barrio)',cost:30,effects:{money:-30,hon:{g:12,m:4},rel:{'Yeyo, ambulante':10},flags:['guagua_salvada'],news:'Vecinos salvaron la última guagua comunitaria de Barrio Sur.'},msg:'El chofer salva su vehículo y todo Barrio Sur recuerda tu apoyo (+12 Barrio).'},
      competir:{lb:'🛵 Aprovechar el hueco y tomar sus carreras (+$65 · -6 Barrio)',effects:{money:65,hon:{g:-6,c:4},flags:['guagua_competida']},msg:'Te quedas con sus clientes de la parada y cobras $65 rápido.'}
    }
  },
  // ==================== FASE 5: SECUNDARIAS CIUDAD, PLAYA Y PUERTO (10 historias) ====================
  side_ciudad_firma:{
    id:'side_ciudad_firma',title:'Una firma nada más',type:'side',district:'ciudad',chapter:1,giver:'Secretaria Magaly',
    summary:'Un expediente municipal requiere una firma de rutina, pero las cifras no coinciden con las obras reales.',
    requirements:{minChapter:1},minClues:1,clues:{rev:'Detectaste dos partidas duplicadas por $400,000 en el expediente.'},
    resolutions:{
      entregar:{lb:'📄 Cumplir el trámite sin preguntas (+$45)',effects:{money:45,hon:{k:4},rel:{'Secretaria Magaly':6},flags:['firma_cumplida']},msg:'Entregas el sobre sellado y cobras $45 de gestión.'},
      investigar:{lb:'🔎 Guardar copia para Sofía (+$55 · +8 Barrio)',effects:{money:55,hon:{g:8,k:-6},rel:{'Sofía, periodista':8},flags:['firma_expuesta'],doc:'Acta Municipal Duplicada'},msg:'Fotografías el fraude antes de entregarlo. Sofía te agradece la prueba.'}
    }
  },
  side_ciudad_apto:{
    id:'side_ciudad_apto',title:'El apartamento vacío',type:'side',district:'ciudad',chapter:2,giver:'Lic. Vargas',
    summary:'Un apartamento lleva meses vacío por una disputa legal mientras familias de Barrio Sur buscan vivienda.',
    requirements:{minChapter:2},minClues:1,clues:{titulo:'El título original pertenece a una familia desplazada hace 5 años.'},
    resolutions:{
      devolver:{lb:'⚖️ Apoyar a la familia desplazada (+12 Barrio, -6 Consorcio)',effects:{hon:{g:12,k:-6},rel:{'Sofía, periodista':6},flags:['apto_devuelto'],news:'Un fallo vecinal frena un desalojo especulativo en Distrito Central.'},msg:'Expones el título original y la familia recupera su derecho (+12 Barrio).'},
      vender_info:{lb:'💼 Entregar el fallo a Vargas (+$95 · +8 Consorcio)',effects:{money:95,hon:{k:8,g:-6},rel:{'Lic. Vargas':10},flags:['apto_vendido']},msg:'Vargas cierra el expediente a favor de la inmobiliaria y te paga $95.'}
    }
  },
  side_ciudad_mes:{
    id:'side_ciudad_mes',title:'El empleado del mes',type:'side',district:'ciudad',chapter:2,giver:'Elena, recepción',
    summary:'Torre Consorcio obliga a sus empleados a competir por bonos recortando descansos.',
    requirements:{minChapter:2},minClues:1,clues:{plan:'Los trabajadores quieren presentar un reclamo conjunto sin ser despedidos.'},
    resolutions:{
      organizar:{lb:'✊ Ayudar a organizar a los empleados (+10 Barrio, +6 Comerciantes)',effects:{hon:{g:10,m:6,k:-8},flags:['emp_organizados'],news:'Empleados de Torre Consorcio logran frenar el recorte de descansos.'},msg:'El reclamo colectivo obliga a Recursos Humanos a ceder (+10 Barrio).'},
      ascender:{lb:'💼 Aprovechar la vacante y cobrar bono (+$85)',effects:{money:85,hon:{k:8,g:-5},flags:['emp_aprovechado']},msg:'Aceptas el bono corporativo mientras otros renuncian (+$85).'}
    }
  },
  side_playa_paraiso:{
    id:'side_playa_paraiso',title:'Paraíso de alquiler',type:'side',district:'playa',chapter:2,giver:'Camila, hotel',
    summary:'Un resort de Costa Dorada quiere expulsar a los pescadores locales para ampliar su playa privada.',
    requirements:{minChapter:2},minClues:1,clues:{plano:'El permiso de ampliación no cuenta con consulta comunitaria.'},
    resolutions:{
      defender:{lb:'🌊 Defender a los pescadores (+12 Barrio, +10 Camila)',effects:{hon:{g:12},rel:{'Camila, hotel':10},flags:['playa_defendida'],news:'Pescadores de Costa Dorada frenan el cierre de acceso a la playa.'},msg:'Logras paralizar el desalojo con el apoyo de Camila y la prensa.'},
      compensar:{lb:'🤝 Negociar indemnización justa (+$70 · +8 Comerciantes)',effects:{money:70,hon:{m:8,g:4},rel:{'Camila, hotel':6},flags:['playa_negociada']},msg:'Pactas una compensación digna para los residentes y cobras $70 de mediación.'}
    }
  },
  side_playa_204:{
    id:'side_playa_204',title:'La habitación 204',type:'side',district:'playa',chapter:2,giver:'Turista Leo',
    summary:'Un turista desapareció tras discutir con un empleado del hotel; detrás hay una red de extorsión VIP.',
    requirements:{minChapter:2},minClues:1,clues:{nota:'Una nota en el bar revela que lo extorsionaban con fotos falsas.'},
    resolutions:{
      rescatar:{lb:'🕵️ Desarmar la extorsión y avisar a Policía (+$90 · +8 Policía)',effects:{money:90,hon:{p:8,m:6},rel:{'Turista Leo':12},flags:['hab204_resuelta']},msg:'El turista aparece a salvo y te recompensa con $90 (+8 Policía).'},
      chantajear:{lb:'🕶️ Quedarte con el pago de silencio (+$120 · +6 Calle)',effects:{money:120,hon:{c:6,p:-6},flags:['hab204_silencio']},msg:'Cobras $120 por cerrar el asunto discretamente.'}
    }
  },
  side_playa_apariencias:{
    id:'side_playa_apariencias',title:'El negocio de las apariencias',type:'side',district:'playa',chapter:2,giver:'Beto, bartender',
    summary:'Un promotor turístico cobra comisiones por promocionar locales que estafan a visitantes y trabajadores.',
    requirements:{minChapter:2},minClues:1,clues:{facturas:'Confirmaste precios inflados 300% y salarios impagos.'},
    resolutions:{
      desenmascarar:{lb:'📱 Publicar las pruebas en CERO-NET (+$55 · +10 Comerciantes)',effects:{money:55,hon:{m:10,g:6},flags:['apariencias_expuestas'],news:'Desenmascaran red de locales fantasma en Costa Dorada.'},msg:'Los locales honestos celebran la caída del fraude (+$55).'},
      colaborar:{lb:'💸 Cobrar comisión por promoción (+$90 · -6 Comerciantes)',effects:{money:90,hon:{m:-6,c:4},flags:['apariencias_socio']},msg:'Te llevas $90 de comisión sin mirar a quién perjudica.'}
    }
  },
  side_puerto_madrugada:{
    id:'side_puerto_madrugada',title:'Turno de madrugada',type:'side',district:'puerto',chapter:2,giver:'Mateo, sindicalista',
    summary:'Un obrero desapareció tras denunciar fallas de seguridad en una fábrica del puerto.',
    requirements:{minChapter:2},minClues:1,clues:{bitacora:'La bitácora del muelle muestra que lo trasladaron a un almacén cerrado.'},
    resolutions:{
      exponer:{lb:'✊ Rescatar al testigo y publicar denuncia (+$75 · +12 Barrio)',effects:{money:75,hon:{g:12,k:-8},rel:{'Mateo, sindicalista':12},flags:['madrugada_resuelta'],doc:'Bitácora Turno Madrugada'},msg:'Encuentras al trabajador a salvo y el sindicato te respalda (+$75, +12 Barrio).'},
      callar:{lb:'💼 Aceptar acuerdo confidencial de la fábrica (+$110)',effects:{money:110,hon:{k:6,g:-8},flags:['madrugada_callada']},msg:'La empresa paga $110 para archivar el incidente.'}
    }
  },
  side_puerto_carga:{
    id:'side_puerto_carga',title:'Mercancía perdida',type:'side',district:'puerto',chapter:2,giver:'El Capitán',
    summary:'Un cargamento desapareció en el muelle y culpan injustamente a los estibadores.',
    requirements:{minChapter:2},minClues:1,clues:{sello:'El sello aduanal fue falsificado desde una oficina de Distrito Central.'},
    resolutions:{
      limpiar:{lb:'🛡️ Limpiar el nombre de los estibadores (+$70 · +10 Mateo)',effects:{money:70,hon:{g:8,m:6},rel:{'Mateo, sindicalista':10},flags:['carga_limpia']},msg:'Pruebas que el robo vino de arriba; los obreros mantienen su trabajo (+$70).'},
      repartir:{lb:'📦 Quedarte con parte de la carga (+$115 · +8 Calle)',effects:{money:115,hon:{c:8,p:-6},rel:{'El Capitán':10},flags:['carga_repartida']},msg:'El Capitán reparte contigo $115 en efectivo.'}
    }
  },
  side_puerto_humo:{
    id:'side_puerto_humo',title:'El humo',type:'side',district:'puerto',chapter:2,giver:'Doña Clara',
    summary:'Una chimenea industrial enferma a los vecinos cercanos mientras intentan comprar su silencio.',
    requirements:{minChapter:2},minClues:1,clues:{filtro:'Los filtros de la planta llevan dos años apagados para ahorrar costos.'},
    resolutions:{
      denunciar:{lb:'🌿 Exigir filtros junto a Doña Milagros (+$60 · +12 Barrio)',effects:{money:60,hon:{g:12,k:-6},rel:{'Doña Milagros':10},flags:['humo_frenado'],news:'Obligan a reactivar filtros industriales en Zona Industrial.'},msg:'La presión pública obliga a encender los filtros (+12 Barrio).'},
      soborno:{lb:'💵 Cobrar el sobre de «compensación» (+$105 · -8 Barrio)',effects:{money:105,hon:{k:6,g:-8},flags:['humo_silenciado']},msg:'Guardas $105 mientras el humo sigue cubriendo el puerto.'}
    }
  },
  side_puerto_repuestos:{
    id:'side_puerto_repuestos',title:'Repuestos de segunda',type:'side',district:'puerto',chapter:1,giver:'Chino, mecánico',
    summary:'Chino compró un lote de piezas baratas sin saber que venían de vehículos desmantelados en el puerto.',
    requirements:{minChapter:1},minClues:1,clues:{origen:'Las piezas tienen números de serie borrados del depósito del muelle.'},
    resolutions:{
      avisar:{lb:'🔧 Devolver el lote y salvar el taller de Chino (+$55 · +10 Chino)',effects:{money:55,hon:{m:8,p:4},rel:{'Chino, mecánico':10},flags:['repuestos_devueltos']},msg:'Chino evita una redada policial en su taller y te recompensa con $55.'},
      vender:{lb:'🕶️ Mover las piezas en Empeño El Gato (+$95 · +6 Calle)',effects:{money:95,hon:{c:6,p:-4},rel:{'El Gato, empeñero':8},flags:['repuestos_vendidos']},msg:'El Gato paga $95 sin hacer preguntas.'}
    }
  },
  // ==================== FASE 6: CAPÍTULO 2 — LA DEUDA (6 misiones) ====================
  ch2_proveedor:{
    id:'ch2_proveedor',title:'El proveedor',type:'main',district:'barrio',chapter:2,giver:'Doña Rosa',
    summary:'Varios comercios reciben mercancía a precios abusivos impuestos por un único distribuidor ligado al Consorcio.',
    requirements:{minChapter:2},minClues:1,clues:{lista:'Confirmaste que todas las facturas provienen de una filial de Consorcio Cero.'},
    resolutions:{
      romper:{lb:'🤝 Crear alianza de compra independiente (+$80 · +10 Comerciantes)',effects:{money:80,hon:{m:10,g:6,k:-6},flags:['ch2_proveedor_roto'],doc:'Facturas de Monopolio Cero'},msg:'Los comerciantes se unen para comprar fuera del monopolio (+$80).'},
      intermediar:{lb:'💼 Negociar comisión como distribuidor (+$120 · +6 Consorcio)',effects:{money:120,hon:{k:6,m:4},flags:['ch2_proveedor_socio']},msg:'Te conviertes en intermediario autorizado y cobras $120.'}
    }
  },
  ch2_factura:{
    id:'ch2_factura',title:'Factura pendiente',type:'main',district:'barrio',chapter:2,giver:'Doña Milagros',
    summary:'Un pequeño negocio del barrio está al borde del cierre por intereses acumulados del Consorcio.',
    requirements:{minChapter:2},minClues:1,clues:{recibo:'Los recargos incluyen tarifas de apagones que nunca ocurrieron.'},
    resolutions:{
      impugnar:{lb:'⚖️ Impugnar la factura abusiva (+$70 · +10 Barrio)',effects:{money:70,hon:{g:10,m:6,k:-6},flags:['ch2_factura_anulada']},msg:'Anulan el recargo fraudulento y el negocio sigue abierto (+$70).'},
      refinanciar:{lb:'🏦 Refinanciar vía Cooperativa Popular del Sur (+$85)',effects:{money:85,hon:{m:8,g:6},flags:['ch2_factura_coop']},msg:'Doña Elsa reestructura la deuda con intereses justos (+$85).'}
    }
  },
  ch2_apagon:{
    id:'ch2_apagon',title:'El apagón equivocado',type:'main',district:'puerto',chapter:2,giver:'Ing. Valdés',
    summary:'Un corte eléctrico afectó a un bloque entero justo cuando se vencían contratos de refrigeración.',
    requirements:{minChapter:2},minClues:1,clues:{registro:'El corte fue disparado manualmente desde Torre Consorcio P18.'},
    resolutions:{
      exponer:{lb:'⚡ Entregar registro del sabotaje a Sofía (+$90 · +10 Barrio)',effects:{money:90,hon:{g:10,k:-8},flags:['ch2_apagon_expuesto'],doc:'Registro Apagón Provocado'},msg:'Demuestras que el apagón no fue accidental sino presión económica (+$90).'},
      cubrir:{lb:'💼 Entregar el registro a Consorcio (+$130 · +8 Consorcio)',effects:{money:130,hon:{k:8,g:-6},flags:['ch2_apagon_cubierto']},msg:'El Consorcio agradece tu discreción con $130.'}
    }
  },
  ch2_cobrador:{
    id:'ch2_cobrador',title:'El cobrador',type:'main',district:'barrio',chapter:2,giver:'Mikey',
    summary:'Estalla un conflicto entre un prestamista informal y un comerciante que ya pagó el doble del capital.',
    requirements:{minChapter:2},minClues:1,clues:{cuentas:'El comerciante pagó $320 por un préstamo de $150.'},
    resolutions:{
      mediar:{lb:'🤝 Cerrar la deuda con acuerdo justo (+$75 · +8 Barrio, +4 Mikey)',effects:{money:75,hon:{g:8,m:6},rel:{Mikey:4},flags:['ch2_cobrador_mediado']},msg:'Pactas el cierre definitivo de la deuda sin violencia (+$75).'},
      presionar:{lb:'💪 Cobrar el saldo completo para Mikey (+$110 · +8 Calle)',effects:{money:110,hon:{c:8,g:-6},rel:{Mikey:10},flags:['ch2_cobrador_calle']},msg:'Mikey te paga $110 por resolver el cobro rápido.'}
    }
  },
  ch2_puerto:{
    id:'ch2_puerto',title:'Puerto cerrado',type:'main',district:'puerto',chapter:2,giver:'Mateo, sindicalista',
    summary:'Contenedores sin manifiesto salen de noche mientras bloquean insumos básicos de la isla.',
    requirements:{minChapter:2},minClues:1,clues:{manifiesto:'Los contenedores nocturnos van directo a empresas del Ayuntamiento y Costa Dorada.'},
    resolutions:{
      filtrar:{lb:'📰 Filtrar manifiestos portuarios (+$95 · +10 Barrio)',effects:{money:95,hon:{g:10,k:-8},flags:['ch2_puerto_filtrado'],doc:'Manifiestos Portuarios 2041'},msg:'Revelas el desvío portuario y obtienes pruebas clave (+$95).'},
      negociar:{lb:'🚢 Pactar paso libre para Barrio Sur (+$105 · +8 Comerciantes)',effects:{money:105,hon:{m:8,c:4},flags:['ch2_puerto_pactado']},msg:'Consigues que liberen insumos básicos sin ruido (+$105).'}
    }
  },
  ch2_cooperativa:{
    id:'ch2_cooperativa',title:'La cooperativa',type:'main',district:'barrio',chapter:2,giver:'Doña Elsa, cajera',
    summary:'La Cooperativa Popular del Sur resiste presiones regulatorias de Banco de Cero. Cierre del Capítulo 2.',
    requirements:{minChapter:2},minClues:1,clues:{auditoria:'Descubriste que Consorcio Cero usa concesiones y deudas bancarias para absorber cooperativas.'},
    resolutions:{
      respaldar:{lb:'🏛️ Respaldar la Cooperativa y pasar al Capítulo 3 (→ Cap. 3)',advanceCh:3,effects:{money:110,hon:{g:12,m:10,k:-6},flags:['ch2_fin_coop'],news:'¡Capítulo 2 completado! Tu reputación ya trasciende Barrio Sur.'},msg:'¡Capítulo 2 completado! La Cooperativa sobrevive y entras al Capítulo 3: «La reputación».'},
      alianza_banco:{lb:'🏦 Negociar fusión regulada con Distrito Central (→ Cap. 3)',advanceCh:3,effects:{money:140,hon:{m:8,k:8},flags:['ch2_fin_banco'],news:'¡Capítulo 2 completado! Acuerdos financieros sacuden Isla Cero.'},msg:'¡Capítulo 2 completado! Ganas peso en Distrito Central. Empieza el Capítulo 3: «La reputación».'}
    }
  },
  // ==================== FASE 6: CAPÍTULO 3 — LA REPUTACIÓN (6 misiones) ====================
  ch3_nombre:{
    id:'ch3_nombre',title:'Nombre conocido',type:'main',district:'ciudad',chapter:3,giver:'Sofía, periodista',
    summary:'Un conflicto de tarifas eléctricas y transporte enfrenta a Barrio Sur con Distrito Central; todos buscan tu postura.',
    requirements:{minChapter:3},minClues:1,clues:{mesa:'Comerciantes y vecinos piden una voz con credibilidad en ambos distritos.'},
    resolutions:{
      pueblo:{lb:'⚖️ Defender tarifas justas para Barrio Sur (+$100 · +12 Barrio)',effects:{money:100,hon:{g:12,k:-8},flags:['ch3_nombre_pueblo']},msg:'Tu postura consolida tu liderazgo comunitario (+$100).'},
      equilibrio:{lb:'🤝 Proponer tregua tarifaria (+$120 · +10 Comerciantes)',effects:{money:120,hon:{m:10,g:4,k:4},flags:['ch3_nombre_centro']},msg:'Logras una tregua temporal reconocida en toda la isla (+$120).'}
    }
  },
  ch3_mesa:{
    id:'ch3_mesa',title:'La mesa de negociación',type:'main',district:'barrio',chapter:3,giver:'Vecina Carmen',
    summary:'Reúne a comerciantes, obreros del puerto y vecinos para frenar el control absoluto del Consorcio.',
    requirements:{minChapter:3},minClues:1,clues:{pacto:'Rosa, Mateo y Carmen acuerdan un frente común si tú coordinas.'},
    resolutions:{
      unir:{lb:'🤝 Sellar el pacto vecinal y obrero (+$110 · +14 Barrio)',effects:{money:110,hon:{g:14,m:10},flags:['ch3_mesa_unida'],news:'Barrio Sur y el Puerto firman pacto de apoyo mutuo.'},msg:'La alianza comunitaria nace con fuerza histórica (+$110, +14 Barrio).'},
      condicionar:{lb:'💼 Pedir concesiones económicas antes de firmar (+$145)',effects:{money:145,hon:{m:8,c:4},flags:['ch3_mesa_condicionada']},msg:'Aseguras beneficios comerciales concretos antes de sellar el acuerdo.'}
    }
  },
  ch3_contrato:{
    id:'ch3_contrato',title:'El contrato',type:'main',district:'ciudad',chapter:3,giver:'Secretaria Magaly',
    summary:'Una concesión millonaria de agua y energía en Distrito Central esconde cláusulas secretas del Ayuntamiento.',
    requirements:{minChapter:3},minClues:1,clues:{clausula:'El contrato garantiza ganancias fijas al Consorcio aunque Barrio Sur quede a oscuras.'},
    resolutions:{
      copiar:{lb:'📄 Obtener copia certificada del contrato (+$115 · Doc clave)',effects:{money:115,hon:{g:10,k:-8},flags:['ch3_contrato_copiado'],doc:'Concesión Secreta Consorcio-Ayuntamiento'},msg:'Tienes en tus manos el contrato que une al Alcalde y al Consorcio.'},
      negociar_vargas:{lb:'💼 Negociar acceso ejecutivo con Lic. Vargas (+$155)',effects:{money:155,hon:{k:10,g:-6},flags:['ch3_contrato_vargas']},msg:'Vargas te abre las puertas de las altas esferas por tu silencio (+$155).'}
    }
  },
  ch3_costa:{
    id:'ch3_costa',title:'La costa de los olvidados',type:'main',district:'playa',chapter:3,giver:'Camila, hotel',
    summary:'Investiga cómo la expansión turística en Costa Dorada desplaza familias y desvía agua y luz.',
    requirements:{minChapter:3},minClues:1,clues:{desvio:'Confirmaste la conexión directa entre los hoteles VIP y los cortes de agua en Barrio Sur.'},
    resolutions:{
      documentar:{lb:'📸 Documentar el desplazamiento (+$105 · +10 Barrio)',effects:{money:105,hon:{g:10},rel:{'Camila, hotel':10},flags:['ch3_costa_doc'],doc:'Informe Desplazamiento Costa Dorada'},msg:'El informe demuestra el costo humano del paraíso turístico (+$105).'},
      invertir:{lb:'🌴 Aprovechar la información en bienes raíces (+$150)',effects:{money:150,hon:{m:8,k:6},flags:['ch3_costa_inv']},msg:'Capitalizas la expansión inmobiliaria de Costa Dorada (+$150).'}
    }
  },
  ch3_puerto_red:{
    id:'ch3_puerto_red',title:'Lo que sale del puerto',type:'main',district:'puerto',chapter:3,giver:'Mateo, sindicalista',
    summary:'Una red de mercancía ilegal cruza el puerto bajo protección de funcionarios corruptos.',
    requirements:{minChapter:3},minClues:1,clues:{ruta:'Identificaste las cuentas que lavan el contrabando portuario.'},
    resolutions:{
      desmantelar:{lb:'🚔 Exponer la red portuaria (+$120 · +10 Policía, +8 Barrio)',effects:{money:120,hon:{p:10,g:8,c:-6},flags:['ch3_red_caida']},msg:'Desarticulas el contrabando protegido desde arriba (+$120).'},
      tajada:{lb:'🕶️ Cobrar peaje por mirar a otro lado (+$170 · +10 Calle)',effects:{money:170,hon:{c:10,p:-8},flags:['ch3_red_tajada']},msg:'Te llevas $170 y peso absoluto en el bajo mundo del puerto.'}
    }
  },
  ch3_llaves:{
    id:'ch3_llaves',title:'Los que tienen las llaves',type:'main',district:'ciudad',chapter:3,giver:'Sofía, periodista',
    summary:'Reúne acceso municipal y empresarial para conseguir el Expediente Maestro de República de Cero. Cierre del Capítulo 3.',
    requirements:{minChapter:3},minClues:1,clues:{llave:'Tienes acceso al archivo definitivo que compromete al Consorcio y al Ayuntamiento.'},
    resolutions:{
      obtener:{lb:'🗝️ Asegurar el Expediente Maestro (→ Capítulo 4: República de Cero)',advanceCh:4,effects:{money:140,hon:{g:8,m:8},flags:['ch3_llaves_ok'],doc:'Expediente Maestro · República de Cero',news:'¡Capítulo 4 desbloqueado! La verdad sobre República de Cero está en tus manos.'},msg:'¡Capítulo 3 completado! Ahora posees el Expediente Maestro. Habla con Sofía o Lic. Vargas para decidir el destino de República de Cero (Capítulo 4).'}
    }
  },
  // ==================== FASE 7: CAPÍTULO 4 — REPÚBLICA DE CERO + 4 EPÍLOGOS JUGABLES ====================
  ch4_verdad:{
    id:'ch4_verdad',title:'República de Cero — La Verdad',type:'main',district:'ciudad',chapter:4,giver:'Sofía, periodista',
    summary:'El Expediente Maestro compromete al Consorcio Cero y al Ayuntamiento. Tu decisión transformará políticamente la isla y abrirá un epílogo jugable permanente.',
    requirements:{minChapter:4},minClues:1,clues:{expediente:'Verificaste cada firma: el control de luz, agua, deudas y contratos está en un solo archivo.'},
    resolutions:{
      expose:{lb:'📰 FINAL 1 · EXPONER EL SISTEMA (cambios políticos, luz/agua justa, represalias)',epilogue:'expose',
        effects:{money:200,hon:{g:35,m:15,k:-45},rel:{'Sofía, periodista':30,'Doña Rosa':20},flags:['final_exponer'],news:'¡ESCÁNDALO HISTÓRICO! Exponen al Consorcio Cero y al Ayuntamiento. Protestas y reformas sacuden la isla.'},
        msg:'EPÍLOGO JUGABLE — «LA VERDAD EN LA CALLE»: Publicas el expediente completo. Barrio Sur recupera luz y agua justa, el Ayuntamiento enfrenta investigación y el Consorcio jura represalias. La isla sigue viva bajo tu nuevo orden.'},
      negotiate:{lb:'⚖️ FINAL 2 · NEGOCIAR CON EL CONSORCIO (concesiones y nuevo pacto de poder)',epilogue:'negotiate',
        effects:{money:380,hon:{m:25,k:20,g:-10},rel:{'Lic. Vargas':20},flags:['final_negociar'],news:'Acuerdo histórico en República de Cero: nuevas concesiones redefinen el poder económico.'},
        msg:'EPÍLOGO JUGABLE — «LA MESA DE PODER»: Negocias concesiones reales: sube el valor inmobiliario, tus negocios reciben trato preferencial y entras en el círculo de decisiones de Isla Cero.'},
      sell:{lb:'💰 FINAL 3 · VENDER LOS DOCUMENTOS (+$750, lujo, nuevos enemigos y persecución)',epilogue:'sell',
        effects:{money:750,hon:{k:35,p:10,g:-35},rel:{'Lic. Vargas':25,'Sofía, periodista':-35,'Doña Rosa':-20},flags:['final_vender'],news:'El escándalo fue enterrado en silencio. Alguien se volvió rico de la noche a la mañana.'},
        msg:'EPÍLOGO JUGABLE — «EL PRECIO DEL SILENCIO»: Cobras $750 limpios. Puedes vivir en el lujo de Costa Dorada, pero Barrio Sur y Sofía no te perdonan y los rumores te persiguen.'},
      destroy:{lb:'🔥 FINAL 4 · DESTRUIR LOS DOCUMENTOS (la verdad desaparece, libertad total)',epilogue:'destroy',
        effects:{money:150,hon:{c:15},flags:['final_destruir'],news:'Los archivos desaparecieron sin dejar rastro. Isla Cero sigue girando igual de impredecible.'},
        msg:'EPÍLOGO JUGABLE — «CENIZAS EN EL CARIBE»: Quemas el expediente. Ningún bando te controla ni te persigue; los conflictos de la isla continúan y eres 100% libre de escribir tu propio camino.'}
    }
  }
});
// Extender MD con soporte genérico para todas las misiones (Caps. 2-4, 14 secundarias, 4 epílogos jugables y Fase 8 eventos dinámicos)
const _origResolve=MD.resolve.bind(MD);
MD.resolve=function(id,resId){
  const m=MISSIONS[id],res=m&&m.resolutions&&m.resolutions[resId];
  const out=_origResolve(id,resId);
  if(res&&res.epilogue&&S.camp&&S.camp.done[id]){
    S.camp.epilogue=res.epilogue;S.docs=res.epilogue==='expose'?1:res.epilogue==='sell'?2:3;
    if(res.epilogue==='expose'){S.grid.fairMode=10;S.grid.eliteCut=0;S.grid.watCut=0;if(typeof URBAN!=='undefined')URBAN.publish('EPÍLOGO: Barrio Sur celebra luz y agua justa tras caída de contratos secretos.')}
    else if(res.epilogue==='negotiate'){if(typeof URBAN!=='undefined'){URBAN.ensure().distVal.ciudad=1.35;URBAN.ensure().distVal.barrio=1.2;URBAN.publish('EPÍLOGO: Pacto de poder dispara inversiones y alquileres en Isla Cero.')}}
    else if(res.epilogue==='sell'){if(typeof ECO!=='undefined')ECO.addRumor('Todos comentan quién vendió a Barrio Sur para hacerse rico.');if(typeof URBAN!=='undefined')URBAN.publish('EPÍLOGO: El silencio comprado mantiene el control de Costa Dorada.')}
    else if(res.epilogue==='destroy'){if(typeof URBAN!=='undefined')URBAN.publish('EPÍLOGO: Sin pruebas sobre la mesa, la isla sigue su curso caótico y libre.')}
    if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.playEpilogue==='function'){
      CINEMATICS.playEpilogue(res.epilogue);
    }
    save();
  }
  return out;
};
// Pistas que requieren desplazarse a otro personaje/zona real (evita resolver todo hablando solo con el mismo NPC)
const CROSS_CLUE_NPCS={
  side_barrio_guagua:{key:'chofer',npcs:['Chino, mecánico'],label:'🔎 [La última guagua] Confirmar con Chino la deuda de mecánica del chofer'},
  side_ciudad_apto:{key:'titulo',npcs:['Sofía, periodista','Secretaria Magaly'],label:'🔎 [El apartamento vacío] Verificar el título original en Distrito Central'},
  side_playa_204:{key:'nota',npcs:['Beto, bartender','Camila, hotel'],label:'🔎 [La habitación 204] Revisar la nota de extorsión en el bar/hotel'},
  side_puerto_madrugada:{key:'bitacora',npcs:['El Capitán'],label:'🔎 [Turno de madrugada] Revisar la bitácora del muelle con El Capitán'},
  side_puerto_carga:{key:'sello',npcs:['Secretaria Magaly','Sofía, periodista'],label:'🔎 [Mercancía perdida] Comprobar el sello aduanal en Distrito Central'},
  side_puerto_humo:{key:'filtro',npcs:['Doña Milagros','Ing. Valdés'],label:'🔎 [El humo] Confirmar el reporte de salud/filtros apagados'},
  side_puerto_repuestos:{key:'origen',npcs:['El Capitán','Mateo, sindicalista'],label:'🔎 [Repuestos de segunda] Verificar números de serie en el muelle'},
  ch2_apagon:{key:'registro',npcs:['Elena, recepción','Sofía, periodista'],label:'🔎 [El apagón equivocado] Confirmar orden de corte desde Torre Consorcio'},
  ch2_puerto:{key:'manifiesto',npcs:['El Capitán'],label:'🔎 [Puerto cerrado] Revisar manifiesto de contenedores nocturnos'}
};
const _origNpcOpts=MD.npcOpts.bind(MD);
MD.npcOpts=function(n){
  const ops=_origNpcOpts(n),c=this.ensure();
  Object.entries(CROSS_CLUE_NPCS).forEach(([mid,spec])=>{
    const m=MISSIONS[mid],st=c.active[mid];
    if(!m||!st||st.clues.includes(spec.key))return;
    if(spec.npcs.includes(n.n)){
      ops.push([spec.label,()=>{this.clue(mid,spec.key);return `${n.n} revisa sus registros y te habla en voz baja:\n«Confirmado sobre «${m.title}»: ${m.clues[spec.key]}»\n\nYa tienes la prueba. Vuelve con ${m.giver} para decidir cómo cerrarlo.`}]);
    }
  });
  Object.values(MISSIONS).forEach(m=>{
    if(['ch1_llegada','ch1_favor','ch1_cuenta_luz','ch1_precio_barrio','ch1_confianza','ch1_oportunidades','side_barrio_fiado'].includes(m.id))return;
    if(m.giver!==n.n)return;
    if(this.canStart(m.id))ops.push([`${m.type==='main'?`📖 [Cap. ${m.chapter}]`:'📌 [Secundaria]'} «${m.title}»`,()=>typeof this.startWithScene==='function'?this.startWithScene(m.id):this.start(m.id)]);
    else if(c.active[m.id]){
      const st=c.active[m.id],clueKeys=Object.keys(m.clues||{});
      const crossSpec=CROSS_CLUE_NPCS[m.id];
      const nextClue=clueKeys.find(k=>!st.clues.includes(k)&&(!crossSpec||crossSpec.key!==k));
      if(nextClue)ops.push([`🔎 [${m.title}] Investigar pista`,()=>{this.clue(m.id,nextClue);return `${m.giver} te habla en voz baja:\n«Escucha bien lo que encontré sobre «${m.title}»: ${m.clues[nextClue]}»\n\n(Pista guardada en tu Diario. Ya puedes tomar tu decisión.)`}]);
      if(this.ready(m.id)){
        if(typeof CINEMATICS!=='undefined')ops.push([`🎬 [${m.title}] Tomar decisión (escena)`,()=>{CINEMATICS.playMissionDecision(m.id);return ''}]);
        Object.entries(m.resolutions).forEach(([rk,rv])=>ops.push([`✅ [${m.title}] ${rv.lb}`,()=>this.resolve(m.id,rk)]));
      }
    }
  });
  return ops;
};
MD.dynamicTick=function(){const c=this.ensure();
  if(typeof this.syncEmergentContracts==='function')this.syncEmergentContracts();
  if(S.d%3!==0)return;
  if(c.epilogue==='expose')msg('Sofía, periodista','📰 El nuevo comité vecinal te manda saludos: Barrio Sur no olvida quién sacó la verdad a la luz.');
  else if(c.epilogue==='negotiate')msg('Lic. Vargas','💼 Gracias al acuerdo, tus negocios y propiedades mantienen ventaja regulatoria esta semana.');
  else if(c.epilogue==='sell')msg('Anónimo','⚠️ En Barrio Sur todavía preguntan cómo conseguiste tanto dinero de golpe.');
  else if(S.biz&&S.biz.type&&Math.random()<.4)msg('Cámara de Comercio','📈 Hay alta demanda esta semana: mantén stock lleno en tu negocio propio.');
};
