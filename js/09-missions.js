// ISLA CERO — 09: Director de Misiones modular, Capítulo 1 completo (6 misiones) + Secundaria y Diario CERO-TEL
const MISSIONS={
  ch1_llegada:{
    id:'ch1_llegada',title:'Llegada a Cero',type:'main',district:'barrio',chapter:1,
    giver:'Vecina Carmen',
    summary:'Acabas de llegar a Barrio Sur sin contactos ni techo seguro. Explora el barrio, habla con la casera o Doña Rosa y decide cómo pasar tu primera etapa en la isla.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:1,
    clues:{
      casera:'Doña Lourdes alquila cuartos por $45 la semana en Casa de cuartos, pero no perdona retrasos.',
      rosa:'Doña Rosa te explicó cómo sobrevive Barrio Sur entre apagones, fiado y cuotas.',
      rented:'Ya conseguiste techo alquilando tu propio cuarto en Barrio Sur.'
    },
    resolutions:{
      rent_room:{lb:'🏠 Establecerte con techo seguro en Casa de cuartos',
        effects:{hon:{g:6,m:4},rel:{'Vecina Carmen':6,'Doña Lourdes, casera':6},flags:['ch1_techo_legal'],doc:'Recibo de Cuarto Barrio Sur',pending:'Paga tu alquiler semanal a tiempo para evitar desalojos.',news:'Un nuevo inquilino se instaló en Barrio Sur.'},
        msg:'Carmen asiente satisfecha: «Tener techo aquí es medio camino ganado. Ahora cuida cada peso.» (+6 Barrio, +6 Carmen).'},
      ask_shelter:{lb:'🤝 Aceptar apoyo vecinal de Carmen (+$15)',
        effects:{money:15,hon:{g:8},rel:{'Vecina Carmen':10},flags:['ch1_apoyo_barrio'],pending:'Los vecinos de Barrio Sur te tendieron la mano al llegar.'},
        msg:'Carmen te pasa $15 y un café tibio: «Aquí nos cuidamos entre todos, porque el Consorcio no mira hacia el sur.» (+$15, +8 Barrio).'},
      street_tough:{lb:'🌙 Arreglártelas solo por la calle (+4 Calle)',
        effects:{hon:{c:4},flags:['ch1_callejero'],pending:'Elegiste abrirte paso sin depender de nadie.'},
        msg:'Decides no deberle favores a nadie desde el día uno. La calle respeta a quien aguanta solo (+4 Calle).'}
    }
  },
  ch1_favor:{
    id:'ch1_favor',title:'Un favor pendiente',type:'main',district:'barrio',chapter:1,
    giver:'Chino, mecánico',
    summary:'Un cliente contratista quedó debiendo un trabajo del taller y da largas para pagar. Investiga en el barrio o haz un turno y decide cómo resolver el cobro.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:1,
    clues:{
      shift:'Trabajando en la isla confirmaste que varios contratistas atrasan pagos a propósito.',
      yeyo:'Yeyo te contó que el contratista moroso trabaja para subcontratas ligadas a Ciudad Central.'
    },
    resolutions:{
      demand_pay:{lb:'💪 Cobrar el trabajo con firmeza (+$45 · +6 Chino)',
        effects:{money:45,hon:{g:6,c:2},rel:{'Chino, mecánico':8},flags:['favor_cobrado'],news:'En Barrio Sur obligaron a un contratista a pagar una deuda laboral atrasada.'},
        msg:'Acorralas al contratista con las cuentas claras y paga en efectivo. Chino te da $45 por el respaldo (+8 Chino).'},
      negotiate_terms:{lb:'🤝 Negociar mitad ahora y un contacto en Ciudad Central (+$25)',
        effects:{money:25,hon:{m:6},rel:{'Chino, mecánico':4,'Lic. Vargas':6},flags:['favor_negociado'],doc:'Tarjeta de Subcontratista Central',pending:'Cap. 2: Tienes un contacto dentro de las subcontratas de Distrito Central.'},
        msg:'Llegas a un acuerdo civilizado: cobras $25 y consigues el contacto directo de los contratos en Distrito Central.'},
      walk_away:{lb:'🤷 Dejarlo pasar y seguir con tus asuntos',
        effects:{rel:{'Chino, mecánico':2},flags:['favor_dejado']},
        msg:'Decides no desgastarte cobrando deudas ajenas. Aprendiste rápido cómo funcionan los pagos en Isla Cero.'}
    }
  },
  ch1_cuenta_luz:{
    id:'ch1_cuenta_luz',title:'La cuenta de la luz',type:'main',district:'barrio',chapter:1,
    giver:'Doña Rosa',
    summary:'Varios vecinos de Barrio Sur llevan días sufriendo cortes eléctricos selectivos. Investiga por tu cuenta (vecinos, caja UBOX, CERO-NET o información paga) y decide qué hacer.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:2,
    clues:{
      carmen:'Vecina Carmen vio a alguien manipulando la caja exterior de Barrio Sur antes del corte.',
      ubox:'Inspeccionaste la caja UBOX del Colmado de Rosa: hay un puente de desvío hacia la línea del norte.',
      net:'El registro en CERO-NET confirma desvíos programados del bloque barrio_1 hacia Costa Dorada.',
      info:'Un contacto técnico confirmó que el Consorcio retrasa cuadrillas en Barrio Sur a propósito.'
    },
    resolutions:{
      expose:{lb:'⚖️ Exponer el desvío en Barrio Sur y ayudar a Rosa',
        effects:{hon:{g:10,k:-6,m:4},rel:{'Doña Rosa':10,'Vecina Carmen':6},flags:['luz_expuesta'],doc:'Informe de Desvío Eléctrico B1',pending:'Cap. 2: El Consorcio sabe que investigas los apagones selectivos.',news:'Vecinos de Barrio Sur denuncian desvíos eléctricos tras investigación local.'},
        msg:'Entregas tus hallazgos a Doña Rosa y los vecinos. El barrio se organiza y tu nombre empieza a respetarse (+10 Barrio, +10 Rosa).'},
      repair:{lb:'🔧 Estabilizar la caja eléctrica tú mismo (req. herramienta o Electricidad)',reqTool:1,
        effects:{money:45,hon:{g:6,m:8},rel:{'Doña Rosa':8},flags:['luz_reparada'],restoreSec:'barrio_1',doc:'Esquema de Puente CERO B1',pending:'Cap. 2: Los comerciantes te recomiendan como técnico de confianza.',news:'Alguien estabilizó el circuito eléctrico del bloque 1 en Barrio Sur.'},
        msg:'Desconectas el puente irregular y estabilizas el circuito del bloque barrio_1. Rosa y los vecinos reúnen $45 por el trabajo (+8 Comerciantes, +6 Barrio).'},
      sell_corp:{lb:'💼 Vender el informe al Consorcio / Lic. Vargas (+$85)',
        effects:{money:85,hon:{k:8,g:-8},rel:{'Lic. Vargas':10,'Doña Rosa':-6},flags:['luz_negociada'],pending:'Cap. 2: Lic. Vargas tiene tu número guardado para futuros «arreglos».',news:'Un reporte sobre fallos eléctricos en Barrio Sur fue archivado sin explicación.'},
        msg:'Vargas recibe tus fotos con una sonrisa fría y te transfiere $85: «Así se progresa en esta isla.» (+8 Consorcio, -8 Barrio).'},
      ignore:{lb:'🤷 Ignorar el problema y seguir con tu vida',
        effects:{rel:{'Doña Rosa':-6},flags:['luz_ignorada'],pending:'Los cortes en Barrio Sur continúan afectando a los pequeños comercios.'},
        msg:'Decides no meterte en líos eléctricos. La isla sigue girando, pero Rosa nota que miraste hacia otro lado.'}
    }
  },
  ch1_precio_barrio:{
    id:'ch1_precio_barrio',title:'El precio del barrio',type:'main',district:'barrio',chapter:1,
    giver:'Mikey',
    summary:'Mikey controla las cuotas de protección de los comercios en Barrio Sur. Investiga cómo funciona el cobro (trastienda de Rosa, Doña Mireya o el propio Mikey) y elige tu postura.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:2,
    clues:{
      libreta:'Revisaste la libreta en la trastienda de Rosa: paga $65/semana a Mikey y $95 al Consorcio.',
      mireya:'Doña Mireya confirma que parte de la cuota de la calle termina pagando «silencio» en la Comisaría.',
      mikey:'Mikey admite que sin su control llegarían bandas peores... y que alguien arriba cobra su tajada.'
    },
    resolutions:{
      pay_protect:{lb:'🕶️ Colaborar con el sistema de Mikey (+$50 · +8 Calle)',
        effects:{money:50,hon:{c:8,g:-5},rel:{Mikey:10,'Doña Rosa':-4},flags:['mikey_aliado'],pending:'Cap. 2: Mikey te considera parte de su círculo de confianza.'},
        msg:'Ayudas a ordenar los cobros sin violencia y Mikey te paga $50: «Entendiste cómo respira el barrio.» (+8 Calle, +10 Mikey).'},
      expose_quota:{lb:'📰 Documentar las cuotas para Sofía, periodista (+10 Barrio)',
        effects:{hon:{g:10,k:-4},rel:{'Sofía, periodista':10,Mikey:-12,'Doña Rosa':8},flags:['mikey_expuesto'],doc:'Lista de Cuotas Barrio Sur',pending:'Cap. 2: Sofía investiga quién cobra arriba de Mikey.',news:'Filtran cómo operan las cuotas de protección y su vínculo con la inacción oficial.'},
        msg:'Entregas el registro documentado a Sofía. El barrio te respeta, aunque Mikey no olvidará tu nombre (+10 Barrio, +10 Sofía).'},
      split_deal:{lb:'🤝 Negociar rebaja de cuota para Doña Rosa (+8 Rosa, +6 Barrio)',
        effects:{hon:{g:6,m:6,c:2},rel:{'Doña Rosa':10,Mikey:4},flags:['mikey_negociado'],pending:'Cap. 2: Tanto Rosa como Mikey respetan tu capacidad de mediar.'},
        msg:'Convences a Mikey de bajar la cuota del colmado a cambio de estabilidad en la cuadra. Rosa respira aliviada (+10 Rosa).'},
      stay_out:{lb:'🤷 Mantenerte al margen de las cuotas',
        effects:{flags:['mikey_neutral']},
        msg:'Te lavas las manos del sistema de protección. Ni enemigo ni cómplice.'}
    }
  },
  ch1_confianza:{
    id:'ch1_confianza',title:'Gente de confianza',type:'main',district:'barrio',chapter:1,
    giver:'Doña Rosa',
    summary:'Los proveedores del colmado subieron precios y retienen mercancía en el Puerto. Investiga el origen del bloqueo (Mateo, El Capitán o precios en CERO-NET) y resuélvelo a tu manera.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:1,
    clues:{
      mateo:'Mateo en el Puerto confirma que el Consorcio cobra peajes aduanales extra a pequeños comerciantes.',
      capitan:'El Capitán sabe qué contenedor tiene la mercancía de Barrio Sur retenida por «falta de sello».',
      net_shop:'Los precios en CERO-NET demuestran que los mayoristas ligados al Consorcio inflan el margen en Barrio Sur.'
    },
    resolutions:{
      direct_supply:{lb:'🚢 Conectar a Rosa directo con el sindicato del Puerto (+$60)',
        effects:{money:60,hon:{m:8,g:6},rel:{'Doña Rosa':10,'Mateo, sindicalista':10},flags:['proveedor_directo'],doc:'Guía de Suministro Directo',news:'Comerciantes de Barrio Sur rompen intermediarios con apoyo portuario.'},
        msg:'Mateo abre una ruta directa sin intermediarios. Rosa recibe mercancía fresca y te paga $60 (+10 Rosa, +10 Mateo).'},
      bribe_customs:{lb:'💵 Agilizar la carga con $25 bajo la mesa (neto +$45)',cost:25,
        effects:{money:45,hon:{c:6,m:4},rel:{'Doña Rosa':6,'El Capitán':8},flags:['proveedor_soborno']},
        msg:'Sueltas $25 en el muelle y la carga sale en diez minutos. Rosa te recompensa con $70 (+$45 neto).'},
      local_network:{lb:'🌿 Armar red de compra comunitaria en Barrio Sur (+$40 · +12 Barrio)',
        effects:{money:40,hon:{g:12,m:6},rel:{'Doña Rosa':8,'Doña Milagros':8},flags:['proveedor_comunitario'],news:'Comerciantes de Barrio Sur se unen en compra colectiva contra el alza de precios.'},
        msg:'Juntas a Doña Rosa y Doña Milagros para comprar en bloque. Los precios bajan en la cuadra (+12 Barrio, +$40).'}
    }
  },
  ch1_oportunidades:{
    id:'ch1_oportunidades',title:'Una isla de oportunidades',type:'main',district:'barrio',chapter:1,
    giver:'Vecina Carmen',
    summary:'Para dar el salto en Isla Cero necesitas una base económica estable (trabajo, negocio propio, ahorro en banco o formación técnica). Demuestra tu estabilidad y define tu rumbo hacia el Capítulo 2.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:1,
    clues:{
      stable:'Conseguiste una base económica real (empleo, emprendimiento, ahorro bancario o estudios técnicos).'
    },
    resolutions:{
      path_community:{lb:'🏘️ Consolidarte junto a Barrio Sur y los comercios (→ Cap. 2)',advanceCh:2,
        effects:{money:75,hon:{g:10,m:8},rel:{'Vecina Carmen':10,'Doña Rosa':8},flags:['ch1_fin_barrio'],pending:'Capítulo 2 (La deuda): Sofía y los comerciantes sospechan que el Consorcio usa las deudas para controlar la isla.',news:'Tu nombre ya suena en Barrio Sur como alguien que sabe resolver.'},
        msg:'¡Capítulo 1 completado! Ya no eres un desconocido en Barrio Sur (+$75, +10 Barrio). Empieza el Capítulo 2: «La deuda».'},
      path_business:{lb:'💼 Apuntar al mundo formal, bancos y empresas (→ Cap. 2)',advanceCh:2,
        effects:{money:95,hon:{m:10,k:5},rel:{'Lic. Vargas':6},flags:['ch1_fin_empresa'],pending:'Capítulo 2 (La deuda): Distrito Central abre sus puertas, pero cada contrato tiene letra pequeña.',news:'Un nuevo emprendedor de Barrio Sur empieza a moverse en Distrito Central.'},
        msg:'¡Capítulo 1 completado! Tu disciplina económica llama la atención en el centro (+$95, +10 Comerciantes). Empieza el Capítulo 2: «La deuda».'},
      path_street:{lb:'🕶️ Crecer por la vía informal y contactos de calle (→ Cap. 2)',advanceCh:2,
        effects:{money:90,hon:{c:10},rel:{Mikey:8,'El Gato, empeñero':6},flags:['ch1_fin_calle'],pending:'Capítulo 2 (La deuda): Conoces las reglas ocultas de la calle, pero las deudas de la isla son más grandes de lo que parecen.'},
        msg:'¡Capítulo 1 completado! La calle te respeta y sabes moverte sin pedir permiso (+$90, +10 Calle). Empieza el Capítulo 2: «La deuda».'}
    }
  },
  side_barrio_fiado:{
    id:'side_barrio_fiado',title:'La libreta de fiado',type:'side',district:'barrio',chapter:1,
    giver:'Doña Rosa',
    summary:'Doña Rosa tiene una lista de vecinos atrasados: Don Pancho realmente no puede pagar, pero Pelao mueve mercancía robada mientras se hace el loco.',
    requirements:{minChapter:1,flags:[],notFlags:[]},
    minClues:1,
    clues:{
      pancho:'Don Pancho apenas cubre sus medicinas; su deuda de $20 es por necesidad real.',
      pelao:'Pelao presume dinero y mercancía robada en el callejón mientras le debe $45 a Rosa.'
    },
    resolutions:{
      pay_pancho:{lb:'🤝 Pagar tú los $20 de Don Pancho (-$20 · +10 Barrio, +12 Rosa)',cost:20,
        effects:{money:-20,hon:{g:10,m:5},rel:{'Doña Rosa':12,'Don Pancho':15},flags:['fiado_solidario'],news:'Un vecino pagó de su bolsillo la libreta de fiado de Don Pancho.'},
        msg:'Saldas los $20 de Don Pancho en la libreta. Rosa se emociona y todo Barrio Sur comenta tu gesto.'},
      confront_pelao:{lb:'💪 Cobrarle a Pelao en el callejón (+$55 · +10 Rosa)',
        effects:{money:55,hon:{m:6,c:3},rel:{'Doña Rosa':10,'Pelao':-15},flags:['fiado_recuperado'],news:'Recuperaron a la fuerza una deuda vieja de la libreta del Colmado de Rosa.'},
        msg:'Aprietas a Pelao con las pruebas de su mercancía; paga lo que debía y Rosa te da $55 de agradecimiento.'},
      ignore_fiado:{lb:'🤷 Dejar que Rosa lo resuelva sola',
        effects:{flags:['fiado_ignorado']},
        msg:'Decides no involucrarte en deudas ajenas. Tienes libertad para concentrarte en tus propios asuntos.'}
    }
  }
};
const MD={
  STATES:{
    AVAILABLE:'available',
    ACCEPTED:'accepted',
    IN_PROGRESS:'in_progress',
    BLOCKED:'blocked',
    READY:'ready_to_turn_in',
    COMPLETED:'completed',
    FAILED:'failed',
    ABANDONED:'abandoned'
  },
  ensure(){
    if(!S.camp)S.camp={active:{},done:{},failed:{},abandoned:{},flags:{},decisions:[],clues:[],docs:[],pending:[],tracked:null,emergent:[]};
    else{
      if(!S.camp.active)S.camp.active={};
      if(!S.camp.done)S.camp.done={};
      if(!S.camp.failed)S.camp.failed={};
      if(!S.camp.abandoned)S.camp.abandoned={};
      if(!S.camp.flags)S.camp.flags={};
      if(!Array.isArray(S.camp.decisions))S.camp.decisions=[];
      if(!Array.isArray(S.camp.clues))S.camp.clues=[];
      if(!Array.isArray(S.camp.docs))S.camp.docs=[];
      if(!Array.isArray(S.camp.pending))S.camp.pending=[];
      if(!Object.prototype.hasOwnProperty.call(S.camp,'tracked'))S.camp.tracked=null;
      if(!Array.isArray(S.camp.emergent))S.camp.emergent=[];
      if(!S.camp.completedEmergent||typeof S.camp.completedEmergent!=='object')S.camp.completedEmergent={};
    }
    return S.camp;
  },
  getState(id){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m)return null;
    if(c.done[id])return this.STATES.COMPLETED;
    if(c.failed&&c.failed[id])return this.STATES.FAILED;
    if(c.active[id]){
      if(this.ready(id))return this.STATES.READY;
      const st=c.active[id];
      if(st.blocked)return this.STATES.BLOCKED;
      return (st.clues&&st.clues.length>0)?this.STATES.IN_PROGRESS:this.STATES.ACCEPTED;
    }
    if(c.abandoned&&c.abandoned[id])return this.STATES.ABANDONED;
    return this.canStart(id)?this.STATES.AVAILABLE:this.STATES.BLOCKED;
  },
  stateLabel(state){
    return({
      available:'Disponible',
      accepted:'Aceptada',
      in_progress:'En progreso',
      blocked:'Bloqueada',
      ready_to_turn_in:'Lista para entregar',
      completed:'Completada',
      failed:'Fracasada',
      abandoned:'Abandonada'
    })[state]||String(state||'Desconocido');
  },
  originPerspective(){
    if(typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&typeof INITIAL_LIFE_DIRECTOR.getCampaignEntry==='function'){
      return INITIAL_LIFE_DIRECTOR.getCampaignEntry();
    }
    return {id:'resident',label:'Perspectiva de vecino',hook:'Descubres al Consorcio Cero desde la vida cotidiana en tu distrito.',leadNpc:'Sofía, periodista',leadDist:'ciudad'};
  },
  districtLabel(d){
    if(typeof DINFO!=='undefined'&&DINFO[d]&&DINFO[d].n)return DINFO[d].n;
    const names={barrio:'Barrio Sur',ciudad:'Distrito Central',puerto:'El Puerto',playa:'Costa Dorada',lomas_oeste:'Lomas del Oeste',valle_verde:'Valle Verde',centro_norte:'Parque Norte',bahia_norte:'Bahía Esmeralda',ensanche_sur:'Ensanche Sur',parque_ind_sur:'Industrial Sur'};
    return names[d]||d||'Isla Cero';
  },
  mapTarget(giver){
    const map={
      'Doña Rosa':'rosa','Vecina Carmen':'casa_carmen','Doña Lourdes, casera':'cuarto','Doña Mireya':'banca','Don Pancho':'rosa','Pelao':'rosa','Doña Milagros':'botica','Doña Elsa, cajera':'coop',
      'Chino, mecánico':'taller','Ing. Valdés':'planta','Yeyo, ambulante':'taller','El Gato, empeñero':'pawn',
      'Mikey':'rosa','Sofía, periodista':'ayuntamiento','Lic. Vargas':'consorcio','Secretaria Magaly':'ayuntamiento',
      'Alcalde Don Aurelio':'ayuntamiento','Elena, recepción':'consorcio','Sargento Ortiz':'comisaria',
      'Mateo, sindicalista':'puerto','El Capitán':'puerto','Don Ernesto':'ferreteria','Doña Clara':'cantina',
      'Camila, hotel':'hotel','Turista Leo':'hotel','Crupier Renata':'casino','Farmacéutica Irene':'farmacia_playa','Beto, bartender':'oasis',
      'Don Ramiro, gerente':'super_lomas','Dra. Beatriz':'clinica_lomas','Arq. Sofía Méndez':'casa_lomas','Barista Dani':'cafe_lomas',
      'Don Tobías, agricultor':'finca_valle','Doña Maritza':'coop_valle','Guía Mateo Forestal':'cabana_valle',
      'Despachador Héctor':'terminal_norte','Sup. Alejandro':'cerologistica','Bombero Kelvin':'gas_norte',
      'Gerente Valentina':'resort_bahia','Capitán Anselmo':'chiringuito_bahia','Instructor Leo':'surf_bahia',
      'Prof. Darío':'centro_ensanche','Panadero Ramón':'panaderia_ensanche',
      'Jefa Mirella':'fabrica_sur','Maestro Tito':'taller_sur','Don Chucho, reciclador':'reciclaje_sur'
    };
    if(map[giver])return map[giver];
    if(typeof B!=='undefined'&&Array.isArray(B)){
      const found=B.find(b=>b&&b.int&&(b.int.ownerNpc===giver||(Array.isArray(b.int.st)&&b.int.st.some(s=>s&&s.seller===giver))));
      if(found&&found.int&&found.int.id)return found.int.id;
    }
    return null;
  },
  nextClueHint(id){
    const c=this.ensure(),m=MISSIONS[id],st=c.active[id];
    if(!m||!st||!m.clues)return '';
    const nextKey=Object.keys(m.clues).find(k=>!st.clues.includes(k));
    if(!nextKey)return '';
    const hintMap={
      casera:'habla con Doña Lourdes en Casa de cuartos',
      rosa:'habla con Doña Rosa en el Colmado',
      rented:'alquila tu cuarto en Casa de cuartos',
      shift:'completa un turno de trabajo en la isla',
      yeyo:'pregunta a Yeyo en la calle',
      carmen:'habla con Vecina Carmen sobre los apagones',
      ubox:'inspecciona la caja UBOX del Colmado de Rosa con herramienta',
      net:'consulta las noticias en CERO-NET',
      info:'pregunta a Chino o Ing. Valdés sobre las cuadrillas',
      libreta:'revisa la libreta en la trastienda de Rosa',
      mireya:'habla con Doña Mireya en la Banca',
      mikey:'habla directamente con Mikey',
      mateo:'habla con Mateo en El Puerto',
      capitan:'habla con El Capitán en el muelle',
      net_shop:'revisa precios en CERO-NET',
      stable:'consigue empleo, negocio, $100 en banco o un curso técnico',
      pancho:'habla con Don Pancho en Barrio Sur',
      pelao:'investiga a Pelao en el callejón',
      origen:'ve a El Puerto y verifica los números de serie con El Capitán o Mateo',
      registro:'confirma el corte en Distrito Central con Elena (Torre Consorcio) o Sofía',
      manifiesto:'pregunta a El Capitán en el muelle por los contenedores nocturnos',
      chofer:'pregunta a Chino, mecánico por la deuda de la guagua',
      titulo:'verifica el título original con Sofía o Secretaria Magaly',
      nota:'pregunta a Beto en Bar Playa Oasis o a Camila en el Hotel',
      bitacora:'revisa la bitácora del muelle con El Capitán',
      sello:'comprueba el sello aduanal en Distrito Central con Magaly o Sofía',
      filtro:'confirma el reporte de filtros con Doña Milagros o Ing. Valdés'
    };
    return hintMap[nextKey]||`investiga con ${m.giver} en ${this.districtLabel(m.district)}`;
  },
  objective(id){
    const c=this.ensure(),m=MISSIONS[id];if(!m)return 'Sin misión';
    if(!c.active[id])return `Habla con ${m.giver} (${this.districtLabel(m.district)}) para iniciar la misión.`;
    const st=c.active[id],min=m.minClues||1;
    if(this.ready(id))return `Pruebas reunidas (${st.clues.length}/${min}): vuelve con ${m.giver} para decidir cómo cerrar «${m.title}».`;
    const rem=min-st.clues.length,hint=this.nextClueHint(id);
    return `Consigue ${rem} pista${rem===1?'':'s'}${hint?` (${hint})`:` investigando con ${m.giver}`}.`;
  },
  resolveEntityCoords(npcName,placeId){
    if(npcName){
      const pools=[];
      if(typeof NP!=='undefined'&&Array.isArray(NP))pools.push(NP);
      if(typeof AM!=='undefined'&&Array.isArray(AM))pools.push(AM);
      for(const pool of pools){
        const npc=pool.find(n=>n&&n.n===npcName);
        if(!npc)continue;
        let nx=Number.isFinite(npc.px)?npc.px:npc.x;
        let nz=Number.isFinite(npc.pz)?npc.pz:npc.z;
        if(typeof pp==='function'){try{const p=pp(npc);if(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])){nx=p[0];nz=p[1]}}catch(_){}}
        if(Number.isFinite(nx)&&Number.isFinite(nz)){
          let inferredInB=npc.inB&&typeof npc.inB==='object'?(npc.inB.int&&npc.inB.int.id):npc.inB;
          if(!inferredInB&&typeof B!=='undefined'&&Array.isArray(B)){
            const bHit=B.find(b=>b&&b.int&&b.int.id&&Math.abs(nx-b.x)<=((b.w||6)/2+0.45)&&Math.abs(nz-b.z)<=((b.d||6)/2+0.45));
            if(bHit)inferredInB=bHit.int.id;
          }
          return {
            x:nx,z:nz,
            entity:npc.n,
            placeId:placeId||this.mapTarget(npc.n)||null,
            interiorId:inferredInB||null,
            floorId:npc.floorId||null,
            dynamic:true
          };
        }
      }
    }
    const pid=placeId||(npcName?this.mapTarget(npcName):null);
    if(pid&&typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.resolve3DEntrance==='function'){
      const door3d=NAV_HUD.resolve3DEntrance(pid);
      if(door3d&&Number.isFinite(door3d.x)&&Number.isFinite(door3d.z)){
        return {x:door3d.x,z:door3d.z,entity:npcName||door3d.n,placeId:pid,interiorId:null,floorId:null,dynamic:false};
      }
    }
    if(pid&&typeof phoneMapPlace==='function'){
      const plInfo=phoneMapPlace(pid);
      if(plInfo&&Number.isFinite(plInfo.x)&&Number.isFinite(plInfo.z)){
        return {x:plInfo.x,z:plInfo.z,entity:npcName||plInfo.n,placeId:pid,interiorId:null,floorId:null,dynamic:false};
      }
    }
    if(pid&&typeof B!=='undefined'&&Array.isArray(B)){
      const b=B.find(x=>x&&x.int&&x.int.id===pid);
      if(b&&Number.isFinite(b.x)&&Number.isFinite(b.z)){
        return {x:b.x,z:b.z,entity:npcName||b.n,placeId:pid,interiorId:null,floorId:null,dynamic:false};
      }
    }
    return pid?{x:null,z:null,entity:npcName||pid,placeId:pid,interiorId:null,floorId:null,dynamic:false}:null;
  },
  getNextTarget(id){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m)return null;
    const st=c.active[id];
    if(!st){
      const loc=this.resolveEntityCoords(m.giver,this.mapTarget(m.giver));
      return {
        missionId:id,
        title:m.title,
        kind:m.type==='main'?'main_mission':'side_mission',
        step:'start',
        description:`Habla con ${m.giver} para iniciar «${m.title}»`,
        nextAction:`Hablar con ${m.giver}`,
        npc:m.giver,
        district:m.district||'barrio',
        placeId:loc?loc.placeId:this.mapTarget(m.giver),
        x:loc?loc.x:null,
        z:loc?loc.z:null,
        interiorId:loc?loc.interiorId:null,
        floorId:loc?loc.floorId:null,
        dynamic:!!(loc&&loc.dynamic)
      };
    }
    if(this.ready(id)){
      const loc=this.resolveEntityCoords(m.giver,this.mapTarget(m.giver));
      return {
        missionId:id,
        title:m.title,
        kind:m.type==='main'?'main_mission':'side_mission',
        step:'turn_in',
        description:`Vuelve con ${m.giver} para resolver «${m.title}»`,
        nextAction:`Entregar a ${m.giver}`,
        npc:m.giver,
        district:m.district||'barrio',
        placeId:loc?loc.placeId:this.mapTarget(m.giver),
        x:loc?loc.x:null,
        z:loc?loc.z:null,
        interiorId:loc?loc.interiorId:null,
        floorId:loc?loc.floorId:null,
        dynamic:!!(loc&&loc.dynamic)
      };
    }
    const nextKey=Object.keys(m.clues||{}).find(k=>!st.clues.includes(k));
    const clueTargets={
      casera:{npc:'Doña Lourdes, casera',placeId:'cuarto',action:'Hablar con Doña Lourdes'},
      rosa:{npc:'Doña Rosa',placeId:'rosa',action:'Hablar con Doña Rosa'},
      rented:{npc:'Doña Lourdes, casera',placeId:'cuarto',action:'Alquilar cuarto en Casa de cuartos'},
      shift:{npc:'Chino, mecánico',placeId:'taller',action:'Completar turno de trabajo'},
      yeyo:{npc:'Yeyo, ambulante',placeId:'taller',action:'Preguntar a Yeyo'},
      carmen:{npc:'Vecina Carmen',placeId:'rosa',action:'Hablar con Vecina Carmen'},
      ubox:{npc:null,placeId:'rosa',uboxId:'rosa',action:'Inspeccionar caja UBOX del Colmado de Rosa'},
      net:{npc:null,placeId:null,phoneApp:'net',action:'Consultar noticias en CERO-NET'},
      info:{npc:'Chino, mecánico',placeId:'taller',action:'Preguntar a Chino o Ing. Valdés'},
      libreta:{npc:'Doña Rosa',placeId:'rosa',action:'Revisar la libreta en la trastienda de Rosa'},
      mireya:{npc:'Doña Mireya',placeId:'banca',action:'Hablar con Doña Mireya en la Banca'},
      mikey:{npc:'Mikey',placeId:'rosa',action:'Hablar con Mikey'},
      mateo:{npc:'Mateo, sindicalista',placeId:'puerto',action:'Hablar con Mateo en El Puerto'},
      capitan:{npc:'El Capitán',placeId:'puerto',action:'Hablar con El Capitán en el muelle'},
      net_shop:{npc:null,placeId:null,phoneApp:'net',action:'Revisar precios en CERO-NET'},
      stable:{npc:m.giver,placeId:'taller',action:'Conseguir empleo, negocio, ahorro o curso técnico'},
      pancho:{npc:'Don Pancho',placeId:'rosa',action:'Hablar con Don Pancho'},
      pelao:{npc:'Pelao',placeId:'rosa',action:'Investigar a Pelao en el callejón'},
      origen:{npc:'El Capitán',placeId:'puerto',action:'Verificar piezas en El Puerto con El Capitán'},
      registro:{npc:'Elena, recepción',placeId:'consorcio',action:'Confirmar registro en Torre Consorcio'},
      manifiesto:{npc:'El Capitán',placeId:'puerto',action:'Revisar manifiesto nocturno con El Capitán'},
      chofer:{npc:'Chino, mecánico',placeId:'taller',action:'Consultar a Chino por la deuda de la guagua'},
      titulo:{npc:'Sofía, periodista',placeId:'ayuntamiento',action:'Verificar título original con Sofía o Magaly'},
      nota:{npc:'Beto, bartender',placeId:'oasis',action:'Buscar la nota en Bar Playa Oasis'},
      bitacora:{npc:'El Capitán',placeId:'puerto',action:'Revisar bitácora del muelle con El Capitán'},
      sello:{npc:'Secretaria Magaly',placeId:'ayuntamiento',action:'Comprobar sello aduanal con Magaly'},
      filtro:{npc:'Doña Milagros',placeId:'botica',action:'Confirmar reporte de filtros con Doña Milagros'}
    };
    const spec=nextKey?clueTargets[nextKey]:null;
    let loc=null;
    if(spec&&spec.uboxId&&typeof UBOX!=='undefined'&&Array.isArray(UBOX)){
      const box=UBOX.find(u=>u&&(u.id===spec.uboxId||u.bldId===spec.uboxId));
      if(box&&Number.isFinite(box.x)&&Number.isFinite(box.z)){
        loc={x:box.x,z:box.z,entity:'Caja UBOX · Colmado de Rosa',placeId:'rosa',interiorId:null,floorId:null,dynamic:false};
      }
    }
    if(!loc&&spec&&(spec.npc||spec.placeId)){
      loc=this.resolveEntityCoords(spec.npc,spec.placeId);
    }
    if(!loc&&!(spec&&spec.phoneApp)){
      loc=this.resolveEntityCoords(m.giver,this.mapTarget(m.giver));
    }
    return {
      missionId:id,
      title:m.title,
      kind:m.type==='main'?'main_mission':'side_mission',
      step:nextKey||'investigate',
      description:this.objective(id),
      nextAction:(spec&&spec.action)||this.nextClueHint(id)||`Investigar con ${m.giver}`,
      npc:(spec&&Object.prototype.hasOwnProperty.call(spec,'npc'))?spec.npc:m.giver,
      district:m.district||'barrio',
      placeId:loc?loc.placeId:(spec?spec.placeId:this.mapTarget(m.giver)),
      x:loc?loc.x:null,
      z:loc?loc.z:null,
      interiorId:loc?loc.interiorId:null,
      floorId:loc?loc.floorId:null,
      phoneApp:spec&&spec.phoneApp?spec.phoneApp:null,
      dynamic:!!(loc&&loc.dynamic)
    };
  },
  BLIP_CONTACTS:{
    'Vecina Carmen':{letter:'C',color:'#facc15'},
    'Doña Rosa':{letter:'R',color:'#34d399'},
    'Chino, mecánico':{letter:'CH',color:'#fb923c'},
    'Mikey':{letter:'M',color:'#f87171'},
    'Sofía, periodista':{letter:'S',color:'#818cf8'},
    'Lic. Vargas':{letter:'V',color:'#38bdf8'},
    'Secretaria Magaly':{letter:'MG',color:'#c084fc'},
    'Mateo, sindicalista':{letter:'MT',color:'#f59e0b'},
    'El Capitán':{letter:'CP',color:'#0ea5e9'},
    'Camila, hotel':{letter:'CM',color:'#22d3ee'},
    'Doña Lourdes, casera':{letter:'L',color:'#f472b6'},
    'Doña Milagros':{letter:'ML',color:'#4ade80'},
    'Doña Elsa, cajera':{letter:'E',color:'#60a5fa'},
    'Ing. Valdés':{letter:'IV',color:'#2dd4bf'},
    'Yeyo, ambulante':{letter:'Y',color:'#fbbf24'}
  },
  getBlipMeta(m){
    if(!m)return {letter:'?',color:'#a855f7'};
    if(m.type!=='main')return {letter:'?',color:'#a855f7'};
    const c=this.BLIP_CONTACTS[m.giver];
    if(c)return c;
    const ch=String(m.giver||'M').trim().charAt(0).toUpperCase()||'M';
    return {letter:ch,color:'#facc15'};
  },
  getMapBlips(){
    const c=this.ensure();
    const blips=[];
    const px=typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x)?pl.x:0;
    const pz=typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z)?pl.z:0;
    Object.values(MISSIONS).forEach(m=>{
      if(!m)return;
      const isActive=!!c.active[m.id];
      const isAvail=!isActive&&this.canStart(m.id);
      if(!isActive&&!isAvail)return;
      const target=this.getNextTarget(m.id);
      let bx=target&&Number.isFinite(target.x)?target.x:null;
      let bz=target&&Number.isFinite(target.z)?target.z:null;
      if(!Number.isFinite(bx)||!Number.isFinite(bz)){
        const fallback=this.resolveEntityCoords(m.giver,this.mapTarget(m.giver));
        if(fallback&&Number.isFinite(fallback.x)&&Number.isFinite(fallback.z)){bx=fallback.x;bz=fallback.z}
      }
      if(!Number.isFinite(bx)||!Number.isFinite(bz))return;
      const meta=this.getBlipMeta(m);
      const st=c.active[m.id];
      const need=m.minClues||1;
      const got=st?Math.min(need,(st.clues||[]).length):0;
      const isReady=isActive&&this.ready(m.id);
      const status=isReady?'ready':isActive?'active':'available';
      const pct=isActive?Math.min(100,Math.round((got/need)*100)):0;
      blips.push({
        id:m.id,
        missionId:m.id,
        title:m.title,
        summary:m.summary||'',
        type:m.type==='main'?'main':'side',
        chapter:m.chapter||1,
        district:m.district||'barrio',
        districtLabel:this.districtLabel(m.district),
        giver:m.giver,
        npc:(target&&target.npc)||m.giver,
        letter:meta.letter,
        color:status==='ready'?'#22c55e':status==='active'?'#facc15':meta.color,
        status,
        tracked:c.tracked===m.id,
        progress:got,
        total:need,
        pct,
        instruction:this.objective(m.id),
        nextAction:(target&&target.nextAction)||`Hablar con ${m.giver}`,
        x:bx,
        z:bz,
        placeId:(target&&target.placeId)||this.mapTarget(m.giver)||null,
        dist:Math.round(Math.hypot(bx-px,bz-pz))
      });
    });
    // Orden: activa seguida > otras activas > principales disponibles > secundarias disponibles > distancia
    const rank=b=>(b.tracked?0:b.status==='ready'?1:b.status==='active'?2:b.type==='main'?3:4);
    blips.sort((a,b)=>(rank(a)-rank(b))||(a.chapter-b.chapter)||(a.dist-b.dist));
    return blips;
  },
  focusMissionBlip(id){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m)return false;
    if(c.active[id]){
      this.track(id);
      return true;
    }
    if(!this.canStart(id))return false;
    const t=this.getNextTarget(id);
    if(!t)return false;
    const meta=this.getBlipMeta(m);
    const label=`[${meta.letter}] ${m.title} · Hablar con ${m.giver}`;
    if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setPersonalRoute==='function'&&Number.isFinite(t.x)&&Number.isFinite(t.z)){
      NAV_HUD.setPersonalRoute({id:t.placeId||`mission_start_${id}`,placeId:t.placeId,x:t.x,z:t.z,label,entity:m.giver,kind:m.type==='main'?'main_mission':'side_mission'});
    }else if(S.phone&&t.placeId){
      S.phone.route=t.placeId;S.phone.routeSource='personal';
    }
    this._notifyNavHud();
    if(typeof toast==='function')toast(`📍 [${meta.letter}] ${m.title}: ve con ${m.giver} (${this.districtLabel(m.district)})`);
    save();
    return true;
  },
  _notifyNavHud(){
    if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.invalidateSharedGps==='function'){
      try{NAV_HUD.invalidateSharedGps();}catch(_){}
    }
  },
  getNextStoryMission(){
    const c=this.ensure();
    const curCh=(typeof S!=='undefined'&&Number.isFinite(S.ch))?S.ch:1;
    const chapterFinals=new Set(['ch1_oportunidades','ch2_cooperativa','ch3_llaves']);
    const availMain=Object.values(MISSIONS).filter(m=>m&&m.type==='main'&&m.chapter===curCh&&this.canStart(m.id));
    if(!availMain.length)return null;
    // Priorizar misiones de desarrollo antes del cierre del capítulo
    const nonFinal=availMain.find(m=>!chapterFinals.has(m.id));
    return nonFinal||availMain[0];
  },
  _syncMissionRoute(id){
    if(typeof S==='undefined'||!S||!S.phone)return;
    const target=id?this.getNextTarget(id):null;
    if(target&&target.placeId){
      S.phone.missionRoute={
        id:target.placeId,
        missionId:id,
        label:`${target.title}: ${target.nextAction}`,
        x:target.x,
        z:target.z,
        npc:target.npc,
        interiorId:target.interiorId,
        floorId:target.floorId,
        kind:target.kind
      };
      // Retrocompatibilidad: mantener S.phone.route solo si no hay ruta personal activa
      if(!S.phone.personalRoute){
        S.phone.route=target.placeId;
        S.phone.routeSource='mission';
      }
    }else if(target&&Number.isFinite(target.x)&&Number.isFinite(target.z)){
      S.phone.missionRoute={
        id:`mission_${id}`,
        missionId:id,
        label:`${target.title}: ${target.nextAction}`,
        x:target.x,
        z:target.z,
        npc:target.npc,
        interiorId:target.interiorId,
        floorId:target.floorId,
        kind:target.kind
      };
    }else{
      delete S.phone.missionRoute;
      if(S.phone.routeSource==='mission'&&!S.phone.personalRoute){
        delete S.phone.route;
        delete S.phone.routeSource;
      }
    }
    this._notifyNavHud();
  },
  hudObjective(){
    const c=this.ensure();
    const formatMission=id=>{
      const m=MISSIONS[id],st=c.active[id];
      if(!m||!st)return '';
      const need=m.minClues||1,got=Math.min(need,st.clues.length);
      const badge=this.ready(id)?'✅ Lista':`${got}/${need}`;
      let distTag='';
      if(typeof pl!=='undefined'&&pl&&!(typeof upFloor!=='undefined'&&upFloor)){
        const next=this.getNextTarget(id);
        if(next&&Number.isFinite(next.x)&&Number.isFinite(next.z)){
          distTag=` · ${Math.round(Math.hypot(next.x-pl.x,next.z-pl.z))} m`;
        }
      }
      return `🎯 ${m.title} (${badge}${distTag}): ${this.objective(id)}`;
    };
    if(c.tracked&&c.active[c.tracked]&&MISSIONS[c.tracked]){
      return formatMission(c.tracked);
    }
    if(!c.trackPaused){
      const firstAct=Object.keys(c.active||{}).find(id=>MISSIONS[id]);
      if(firstAct)return formatMission(firstAct);
    }
    const activeEm=(c.emergent||[]).find(e=>e.status==='active');
    if(activeEm)return `🚨 Contrato (${this.districtLabel(activeEm.district)}): ${activeEm.title} (+$${activeEm.pay})`;
    return '';
  },
  districtAnchor(dist){
    const anchors={
      barrio:'rosa',ciudad:'ayuntamiento',puerto:'puerto',playa:'hotel',
      lomas_oeste:'super_lomas',valle_verde:'finca_valle',centro_norte:'terminal_norte',
      bahia_norte:'resort_bahia',ensanche_sur:'centro_ensanche',parque_ind_sur:'fabrica_sur'
    };
    const pid=anchors[dist]||'rosa';
    const loc=this.resolveEntityCoords(null,pid);
    return {placeId:pid,x:loc&&Number.isFinite(loc.x)?loc.x:null,z:loc&&Number.isFinite(loc.z)?loc.z:null};
  },
  syncEmergentContracts(){
    const c=this.ensure();
    if(typeof WORLD_NEXUS==='undefined'||!WORLD_NEXUS.ensure)return c.emergent;
    const nx=WORLD_NEXUS.ensure();
    const today=S.d||1;
    c.emergent=c.emergent.filter(e=>e.status==='active'||(e.day>=today-1&&e.status==='open'));
    if(c.emergent.length>=3)return c.emergent;
    const templates=[
      {field:'powerStress',min:35,kind:'power',title:'Estabilizar falla eléctrica',desc:'Un sector sufre cortes prolongados. Apoya la reparación técnica local.',pay:55,energy:16,mins:40,repG:6},
      {field:'sanitationStress',min:35,kind:'sanitation',title:'Jornada de saneamiento urgente',desc:'La acumulación de basura amenaza la salud del vecindario.',pay:42,energy:14,mins:35,repG:7},
      {field:'scarcityStress',min:35,kind:'supply',title:'Entrega de abasto de emergencia',desc:'Los comercios del distrito necesitan reposición rápida de mercancía.',pay:58,energy:15,mins:45,repM:7},
      {field:'securityStress',min:35,kind:'civic',title:'Apoyo vecinal de vigilancia',desc:'La tensión callejera preocupa a residentes y comerciantes.',pay:48,energy:14,mins:35,repG:5,repP:4}
    ];
    for(const [dist,f] of Object.entries(nx.field||{})){
      if(c.emergent.length>=3)break;
      for(const tpl of templates){
        if(c.emergent.length>=3)break;
        if((f[tpl.field]||0)<tpl.min)continue;
        const cid=`em_${dist}_${tpl.kind}_${today}`;
        if(c.completedEmergent&&c.completedEmergent[cid])continue;
        if(c.emergent.some(e=>e.id===cid||(e.district===dist&&e.kind===tpl.kind&&e.status!=='done')))continue;
        const anchor=this.districtAnchor(dist);
        c.emergent.push({
          id:cid,district:dist,kind:tpl.kind,title:`${tpl.title} · ${this.districtLabel(dist)}`,
          desc:tpl.desc,pay:tpl.pay,energy:tpl.energy,mins:tpl.mins,
          repG:tpl.repG||0,repM:tpl.repM||0,repP:tpl.repP||0,day:today,status:'open',
          placeId:anchor.placeId,x:anchor.x,z:anchor.z,radius:22
        });
      }
    }
    return c.emergent;
  },
  acceptEmergent(cid){
    const c=this.ensure(),em=(c.emergent||[]).find(e=>e.id===cid);
    if(!em||em.status!=='open')return 'Ese contrato ya no está disponible.';
    em.status='active';
    em.acceptedDay=S.d||1;
    if(!em.placeId){
      const anchor=this.districtAnchor(em.district);
      em.placeId=anchor.placeId;em.x=anchor.x;em.z=anchor.z;em.radius=em.radius||22;
    }
    if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setGpsTarget==='function'&&Number.isFinite(em.x)&&Number.isFinite(em.z)){
      try{NAV_HUD.setGpsTarget({id:em.id,placeId:em.placeId,x:em.x,z:em.z,label:`🚨 ${em.title}`,kind:'job',source:'mission'});}catch(_){}
    }
    toast(`🚨 Contrato aceptado: ${em.title}`);
    save();
    return `Aceptaste el contrato urgente «${em.title}» (+$${em.pay}). Ve a ${this.districtLabel(em.district)} para ejecutarlo.`;
  },
  isAtEmergentLocation(em){
    if(!em)return false;
    // En entornos headless/test sin jugador físico instanciado, permitir validación lógica
    if(typeof pl==='undefined'||!pl||!Number.isFinite(pl.x)||!Number.isFinite(pl.z))return true;
    if(typeof distAt==='function'&&distAt(pl.x,pl.z)===em.district)return true;
    if(Number.isFinite(em.x)&&Number.isFinite(em.z)){
      return Math.hypot(em.x-pl.x,em.z-pl.z)<=(em.radius||22);
    }
    return true;
  },
  completeEmergent(cid,opts){
    const o=opts||{};
    const c=this.ensure(),idx=(c.emergent||[]).findIndex(e=>e.id===cid);
    if(idx<0)return 'Contrato no encontrado.';
    const em=c.emergent[idx];
    if(c.completedEmergent&&c.completedEmergent[cid])return 'Este contrato ya fue cobrado.';
    if(em.status!=='active')return 'Debes aceptar este contrato antes de poder completarlo.';
    if(!o.force&&!this.isAtEmergentLocation(em)){
      if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setGpsTarget==='function'&&Number.isFinite(em.x)&&Number.isFinite(em.z)){
        try{NAV_HUD.setGpsTarget({id:em.id,placeId:em.placeId,x:em.x,z:em.z,label:`🚨 ${em.title}`,kind:'job',source:'mission'});}catch(_){}
      }
      return `Debes acudir físicamente a ${this.districtLabel(em.district)} para completar «${em.title}». Ruta marcada en el GPS.`;
    }
    if((S.e||0)<em.energy)return `Necesitas al menos ${em.energy} de energía para completar este contrato.`;
    S.e=Math.max(0,(S.e||0)-em.energy);
    S.m=(S.m||0)+em.pay;
    if(em.repG)H('g',em.repG);
    if(em.repM)H('m',em.repM);
    if(em.repP)H('p',em.repP);
    if(typeof adv==='function')adv(em.mins,'work');
    em.status='completed';
    c.completedEmergent=c.completedEmergent||{};
    c.completedEmergent[cid]=S.d||1;
    c.emergent.splice(idx,1);
    c.decisions.unshift({d:S.d||1,m:em.title,r:`Contrato completado (+$${em.pay})`});
    c.decisions=c.decisions.slice(0,15);
    if(typeof WORLD_NEXUS!=='undefined'){
      const sig=em.kind==='supply'?'stock_replenished':'relief_event';
      WORLD_NEXUS.emit(sig,{district:em.district,sourceId:em.id,playerInvolved:true,summary:`Contrato completado: ${em.title}`,data:{kind:em.kind},cooldown:15});
    }
    news(`Contrato comunitario resuelto en ${this.districtLabel(em.district)}: ${em.title}.`);
    toast(`✅ Contrato completado: ${em.title} (+$${em.pay})`);
    save();
    return `✅ Completaste «${em.title}» (+$${em.pay}). La presión en ${this.districtLabel(em.district)} disminuye.`;
  },
  track(id){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m||!c.active[id])return false;
    c.tracked=id;
    c.trackPaused=false;
    this._syncMissionRoute(id);
    save();
    toast(`🎯 Siguiendo: ${m.title}`);
    return true
  },
  untrack(){
    const c=this.ensure();
    c.tracked=null;
    c.trackPaused=true;
    if(S.phone){
      delete S.phone.missionRoute;
      // Nunca borrar la ruta GPS personal del jugador al pausar una misión
      if(!S.phone.personalRoute&&S.phone.routeSource!=='personal'){
        delete S.phone.route;
        delete S.phone.routeSource;
      }
    }
    save()
  },
  abandon(id,reason){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m||!c.active[id])return false;
    delete c.active[id];
    c.abandoned[id]={d:S.d||1,reason:reason||'Abandonada por el jugador'};
    if(c.tracked===id){
      c.tracked=null;
      if(S.phone){
        delete S.phone.missionRoute;
        if(!S.phone.personalRoute&&S.phone.routeSource!=='personal'){
          delete S.phone.route;
          delete S.phone.routeSource;
        }
      }
    }
    toast(`⏹️ Misión abandonada: ${m.title}`);
    save();
    return true;
  },
  fail(id,reason){
    const c=this.ensure(),m=MISSIONS[id];
    if(!m||!c.active[id])return false;
    delete c.active[id];
    c.failed[id]={d:S.d||1,reason:reason||'Condición de fracaso alcanzada'};
    if(c.tracked===id){
      c.tracked=null;
      if(S.phone){
        delete S.phone.missionRoute;
        if(!S.phone.personalRoute&&S.phone.routeSource!=='personal'){
          delete S.phone.route;
          delete S.phone.routeSource;
        }
      }
    }
    c.decisions.unshift({d:S.d||1,m:m.title,r:`Fracasada: ${reason||'objetivo no cumplido'}`});
    c.decisions=c.decisions.slice(0,15);
    toast(`❌ Misión fracasada: ${m.title}`);
    save();
    return true;
  },
  timeSlot(){const h=S.t/60;return h>=6&&h<12?'morning':h>=12&&h<19?'afternoon':'night'},
  hasStability(){return !!(S.job||S.shifts>=2||(S.biz&&S.biz.type)||(S.bank||0)>=100||(S.edu&&((S.edu.lvl||0)>=1||Object.keys(S.edu.courses||{}).length>0)))},
  canStart(id){const c=this.ensure(),m=MISSIONS[id];if(!m||c.active[id]||c.done[id]||(c.failed&&c.failed[id]))return false;
    const rq=m.requirements||{};
    if(rq.minChapter&&(S.ch||1)<rq.minChapter)return false;
    if(rq.flags&&rq.flags.some(f=>!c.flags[f]))return false;
    if(rq.notFlags&&rq.notFlags.some(f=>c.flags[f]))return false;
    if(rq.time&&!rq.time.includes(this.timeSlot()))return false;
    return true},
  start(id){if(!this.canStart(id))return '';const c=this.ensure(),m=MISSIONS[id];
    if(c.abandoned&&c.abandoned[id])delete c.abandoned[id];
    c.active[id]={startedD:S.d,clues:[],state:this.STATES.ACCEPTED};
    if(id==='ch1_cuenta_luz'&&sectorPower('barrio_1'))triggerSectorFault('barrio_1','Intervención externa','partial');
    if(id==='ch1_llegada'&&S.rent>=S.d)this.clue('ch1_llegada','rented');
    if(id==='ch1_favor'&&S.shifts>=1)this.clue('ch1_favor','shift');
    if(id==='ch1_precio_barrio'&&S.st.sawProt)this.clue('ch1_precio_barrio','libreta');
    if(id==='ch1_oportunidades'&&this.hasStability())this.clue('ch1_oportunidades','stable');
    if(!c.tracked){
      c.tracked=id;c.trackPaused=false;
      this._syncMissionRoute(id);
    }
    toast(`📖 Nueva misión (${m.type==='main'?'Cap. '+m.chapter:'Secundaria'}): ${m.title} · Seguimiento activo en HUD`);save();
    return `📖 Misión iniciada: «${m.title}».\n${m.summary}\n\nYa quedó fijada en tu HUD y GPS automáticamente (no necesitas entrar al Diario a seguirla).`},
  startWithScene(id){
    const msgOut=this.start(id);
    if(msgOut&&typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.playMissionIntro==='function'){
      CINEMATICS.playMissionIntro(id);
      return '';
    }
    return msgOut;
  },
  clue(id,key){const c=this.ensure(),m=MISSIONS[id],st=c.active[id];if(!m||!st)return false;
    // Validar estrictamente que la pista exista en la definición de la misión
    if(!m.clues||!Object.prototype.hasOwnProperty.call(m.clues,key))return false;
    if(st.clues.includes(key))return false;
    st.clues.push(key);
    st.state=this.ready(id)?this.STATES.READY:this.STATES.IN_PROGRESS;
    const txt=m.clues[key];
    if(!c.clues.includes(txt))c.clues.unshift(txt);c.clues=c.clues.slice(0,20);
    if(st.clues.length>=(m.minClues||1)){
      if(c.tracked===id)this._syncMissionRoute(id);
      toast(`✅ ¡Misión lista! Vuelve con ${m.giver} para resolver «${m.title}».`);
    }else{
      if(c.tracked===id)this._syncMissionRoute(id);
      toast(`🔎 Pista (${m.title}): ${st.clues.length}/${m.minClues}`);
    }
    save();return true},
  ready(id){const c=this.ensure(),m=MISSIONS[id],st=c.active[id];
    if(id==='ch1_llegada'&&st&&S.rent>=S.d)this.clue('ch1_llegada','rented');
    if(id==='ch1_favor'&&st&&S.shifts>=1)this.clue('ch1_favor','shift');
    if(id==='ch1_precio_barrio'&&st&&S.st.sawProt)this.clue('ch1_precio_barrio','libreta');
    if(id==='ch1_oportunidades'&&st&&this.hasStability())this.clue('ch1_oportunidades','stable');
    return !!(m&&st&&st.clues.length>=(m.minClues||1))},
  resolve(id,resId){const c=this.ensure(),m=MISSIONS[id],st=c.active[id];
    if(c.done[id])return 'Esta misión ya fue completada.';
    if(!m||!st)return 'Misión no activa.';
    const res=m.resolutions[resId];if(!res)return 'Resolución inválida.';
    // Impedir resolver misiones sin completar sus objetivos/pistas requeridas
    if(!this.ready(id))return `Aún no cumples los objetivos de «${m.title}» (${st.clues.length}/${m.minClues||1} pistas).`;
    if(res.cost&&S.m<res.cost)return `Necesitas $${res.cost} en efectivo.`;
    if(res.reqTool&&!hasElecTool())return 'Necesitas un Alicate/Destornillador aislado o curso de Electricidad.';
    const ef=res.effects||{};
    if(ef.money)S.m=Math.max(0,S.m+ef.money);
    if(ef.hon)Object.entries(ef.hon).forEach(([k,v])=>H(k,v));
    if(ef.rel)Object.entries(ef.rel).forEach(([k,v])=>addR(k,v));
    if(ef.flags)ef.flags.forEach(f=>{c.flags[f]=1});
    if(ef.doc&&!c.docs.includes(ef.doc))c.docs.unshift(ef.doc);
    if(ef.pending&&!c.pending.includes(ef.pending))c.pending.unshift(ef.pending);
    if(ef.restoreSec&&S.sectors&&S.sectors[ef.restoreSec]){S.sectors[ef.restoreSec].st='normal';S.sectors[ef.restoreSec].cause='';S.sectors[ef.restoreSec].stage='idle'}
    if(res.advanceCh&&S.ch<res.advanceCh){
      S.ch=res.advanceCh;
      msg('Sofía, periodista','Ya escuché tu nombre por todo Barrio Sur. Cuando quieras entender quién gana dinero con las deudas de la isla, pásate por Distrito Central.');
      if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.playOnce==='function'){
        const chScene=S.ch===2?'ch2_intro':S.ch===3?'ch3_intro':S.ch===4?'ch4_intro':null;
        if(chScene)CINEMATICS.playOnce(chScene);
      }
    }
    if(ef.news)news(ef.news);
    delete c.active[id];c.done[id]={res:resId,d:S.d,state:this.STATES.COMPLETED};
    if(typeof WORLD_NEXUS!=='undefined'){
      const dist=m.district||'barrio';
      const honG=(ef.hon&&ef.hon.g)||0,honM=(ef.hon&&ef.hon.m)||0;
      if(ef.restoreSec||honG>0||honM>0){
        WORLD_NEXUS.emit('relief_event',{district:dist,sourceId:id,playerInvolved:true,summary:`Misión resuelta: ${m.title}`,data:{kind:ef.restoreSec?'power':'civic',resolution:resId},cooldown:15});
      }else if(honG<0){
        WORLD_NEXUS.emit('security_drop',{district:dist,sourceId:id,playerInvolved:true,summary:`Tensión tras decisión en ${m.title}`,data:{resolution:resId},cooldown:15});
      }
    }
    if(typeof MI_CAMINO!=='undefined')MI_CAMINO.onEvent('mission_completed',{id,title:m.title,resolution:res.lb,day:S.d});
    if(c.tracked===id){
      c.tracked=null;
      if(S.phone){
        delete S.phone.missionRoute;
        if(!S.phone.personalRoute&&S.phone.routeSource!=='personal'){
          delete S.phone.route;
          delete S.phone.routeSource;
        }
      }
      const nextAct=Object.keys(c.active).find(k=>MISSIONS[k]);
      if(nextAct&&!c.trackPaused){
        c.tracked=nextAct;
        this._syncMissionRoute(nextAct);
      }else{
        this._notifyNavHud();
      }
    }
    c.decisions.unshift({d:S.d,m:m.title,r:res.lb});c.decisions=c.decisions.slice(0,15);
    toast(`✅ Misión completada: ${m.title}`);save();return res.msg},
  onEvent(ev,payload){const c=this.ensure();
    if(ev==='ubox_inspect'&&c.active.ch1_cuenta_luz&&payload==='rosa'&&hasElecTool())this.clue('ch1_cuenta_luz','ubox');
    if(ev==='phone_net'){
      if(c.active.ch1_cuenta_luz&&payload==='news')this.clue('ch1_cuenta_luz','net');
      if(c.active.ch1_confianza&&payload==='shop')this.clue('ch1_confianza','net_shop');
    }
    if(typeof MI_CAMINO!=='undefined')MI_CAMINO.onEvent(ev,payload)},
  npcOpts(n){const c=this.ensure(),ops=[];
    // 1. Llegada a Cero + Una isla de oportunidades (Vecina Carmen)
    if(n.n==='Vecina Carmen'){
      if(this.canStart('ch1_llegada'))ops.push(['🏠 [Cap. 1] «Llegada a Cero» — Empezar en Barrio Sur',()=>this.startWithScene('ch1_llegada')]);
      if(c.active.ch1_llegada&&this.ready('ch1_llegada')){
        if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [Llegada a Cero] Tomar decisión (escena)',()=>{CINEMATICS.playMissionDecision('ch1_llegada');return ''}]);
        ops.push(['🏠 [Llegada a Cero] Establecerte con cuarto seguro',()=>this.resolve('ch1_llegada','rent_room')]);
        ops.push(['🤝 [Llegada a Cero] Aceptar ayuda vecinal (+$15)',()=>this.resolve('ch1_llegada','ask_shelter')]);
        ops.push(['🌙 [Llegada a Cero] Arreglártelas solo por la calle',()=>this.resolve('ch1_llegada','street_tough')]);
      }
      if(this.canStart('ch1_oportunidades'))ops.push(['🌟 [Cap. 1 Final] «Una isla de oportunidades» — Definir tu rumbo',()=>this.startWithScene('ch1_oportunidades')]);
      if(c.active.ch1_oportunidades&&this.ready('ch1_oportunidades')){
        if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [Cap. 1 Final] Definir tu rumbo hacia Cap. 2 (escena)',()=>{CINEMATICS.playMissionDecision('ch1_oportunidades');return ''}]);
        ops.push(['🏘️ [Cap. 1 Final] Consolidarte con Barrio Sur (→ Cap. 2)',()=>this.resolve('ch1_oportunidades','path_community')]);
        ops.push(['💼 [Cap. 1 Final] Crecer en empresas y bancos (→ Cap. 2)',()=>this.resolve('ch1_oportunidades','path_business')]);
        ops.push(['🕶️ [Cap. 1 Final] Crecer por la vía callejera (→ Cap. 2)',()=>this.resolve('ch1_oportunidades','path_street')]);
      }
      if(c.active.ch1_cuenta_luz&&!c.active.ch1_cuenta_luz.clues.includes('carmen')){
        ops.push(['🔎 [La cuenta de la luz] Preguntar qué vio en los apagones',()=>{this.clue('ch1_cuenta_luz','carmen');addR('Vecina Carmen',4);return 'Carmen baja la voz: «Vi a un tipo con chaleco manipulando la caja del colmado de Rosa antes de que se fuera la luz. Revisa esa caja con herramienta o busca en CERO-NET.»'}]);
      }
    }
    if(n.n==='Doña Lourdes, casera'&&c.active.ch1_llegada&&!c.active.ch1_llegada.clues.includes('casera')){
      ops.push(['🔎 [Llegada a Cero] Preguntar por condiciones de alquiler',()=>{this.clue('ch1_llegada','casera');return 'Doña Lourdes ajusta sus lentes: «Son $45 la semana puntual. Si te atrasas cambio el candado, así funciona Barrio Sur.»'}]);
    }
    // 2. Un favor pendiente (Chino + Yeyo)
    if(n.n==='Chino, mecánico'){
      if(this.canStart('ch1_favor'))ops.push(['🔧 [Cap. 1] «Un favor pendiente» — Cobrar trabajo atrasado',()=>this.startWithScene('ch1_favor')]);
      if(c.active.ch1_favor&&this.ready('ch1_favor')){
        if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [Un favor pendiente] Tomar decisión (escena)',()=>{CINEMATICS.playMissionDecision('ch1_favor');return ''}]);
        ops.push(['💪 [Un favor pendiente] Cobrar con firmeza (+$45)',()=>this.resolve('ch1_favor','demand_pay')]);
        ops.push(['🤝 [Un favor pendiente] Negociar $25 y contacto en Centro',()=>this.resolve('ch1_favor','negotiate_terms')]);
        ops.push(['🤷 [Un favor pendiente] Dejarlo pasar',()=>this.resolve('ch1_favor','walk_away')]);
      }
    }
    if(n.n==='Yeyo, ambulante'&&c.active.ch1_favor&&!c.active.ch1_favor.clues.includes('yeyo')){
      ops.push(['🔎 [Un favor pendiente] Preguntar por el contratista moroso',()=>{this.clue('ch1_favor','yeyo');return 'Yeyo se ríe: «Ese tipo trabaja para subcontratas de Distrito Central. Siempre paga tarde a los del barrio si no lo aprietas.»'}]);
    }
    // 3. La cuenta de la luz + 5. Gente de confianza + Secundaria Libreta de fiado (Doña Rosa)
    if(n.n==='Doña Rosa'){
      if(c.active.ch1_llegada&&!c.active.ch1_llegada.clues.includes('rosa')){
        ops.push(['🔎 [Llegada a Cero] Pedir consejo para empezar en el barrio',()=>{this.clue('ch1_llegada','rosa');addR('Doña Rosa',4);return 'Doña Rosa sirve café: «Empieza en el taller de Chino o con encargos, junta para un cuarto y cuida tu nombre en la calle.»'}]);
      }
      if(this.canStart('ch1_cuenta_luz'))ops.push(['⚡ [Cap. 1] «La cuenta de la luz» — Investigar los apagones',()=>this.startWithScene('ch1_cuenta_luz')]);
      if(c.active.ch1_cuenta_luz){
        if(this.ready('ch1_cuenta_luz')){
          if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [La cuenta de la luz] Tomar decisión (escena)',()=>{CINEMATICS.playMissionDecision('ch1_cuenta_luz');return ''}]);
          ops.push(['⚖️ [La cuenta de la luz] Exponer el desvío ante los vecinos',()=>this.resolve('ch1_cuenta_luz','expose')]);
          ops.push(['🔧 [La cuenta de la luz] Reparar la caja eléctrica tú mismo',()=>this.resolve('ch1_cuenta_luz','repair')]);
        }
        ops.push(['🤷 [La cuenta de la luz] Decirle que no puedes meterte en eso',()=>this.resolve('ch1_cuenta_luz','ignore')]);
      }
      if(this.canStart('ch1_confianza'))ops.push(['📦 [Cap. 1] «Gente de confianza» — Problema con proveedores',()=>this.startWithScene('ch1_confianza')]);
      if(c.active.ch1_confianza&&this.ready('ch1_confianza')){
        if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [Gente de confianza] Tomar decisión (escena)',()=>{CINEMATICS.playMissionDecision('ch1_confianza');return ''}]);
        ops.push(['🚢 [Gente de confianza] Conectar con suministro directo (+$60)',()=>this.resolve('ch1_confianza','direct_supply')]);
        ops.push(['💵 [Gente de confianza] Agilizar carga en muelle (-$25 / +$70)',()=>this.resolve('ch1_confianza','bribe_customs')]);
        ops.push(['🌿 [Gente de confianza] Armar compra comunitaria (+$40 · +12 Barrio)',()=>this.resolve('ch1_confianza','local_network')]);
      }
      if(this.canStart('side_barrio_fiado'))ops.push(['📒 [Secundaria] «La libreta de fiado» — Ayudar a Doña Rosa',()=>this.startWithScene('side_barrio_fiado')]);
      if(c.active.side_barrio_fiado&&this.ready('side_barrio_fiado')){
        ops.push(['🤝 [Libreta de fiado] Pagar los $20 de Don Pancho',()=>this.resolve('side_barrio_fiado','pay_pancho')]);
        ops.push(['🤷 [Libreta de fiado] No involucrarte en deudas ajenas',()=>this.resolve('side_barrio_fiado','ignore_fiado')]);
      }
    }
    // 4. El precio del barrio (Mikey, Doña Mireya, Sofía)
    if(n.n==='Mikey'){
      if(this.canStart('ch1_precio_barrio'))ops.push(['🕶️ [Cap. 1] «El precio del barrio» — Cuotas de protección',()=>this.startWithScene('ch1_precio_barrio')]);
      if(c.active.ch1_precio_barrio&&!c.active.ch1_precio_barrio.clues.includes('mikey')){
        ops.push(['🔎 [El precio del barrio] Preguntar quién cobra arriba de él',()=>{this.clue('ch1_precio_barrio','mikey');return 'Mikey entrecierra los ojos: «¿Tú crees que yo me quedo con todo? El orden en esta isla se paga hasta en las oficinas de cristal.»'}]);
      }
      if(c.active.ch1_precio_barrio&&this.ready('ch1_precio_barrio')){
        if(typeof CINEMATICS!=='undefined')ops.push(['🎬 [El precio del barrio] Decidir frente a Mikey (escena)',()=>{CINEMATICS.playMissionDecision('ch1_precio_barrio');return ''}]);
        ops.push(['🕶️ [El precio del barrio] Colaborar con el sistema (+$50)',()=>this.resolve('ch1_precio_barrio','pay_protect')]);
        ops.push(['🤝 [El precio del barrio] Negociar rebaja para Rosa',()=>this.resolve('ch1_precio_barrio','split_deal')]);
        ops.push(['🤷 [El precio del barrio] Mantenerte al margen',()=>this.resolve('ch1_precio_barrio','stay_out')]);
      }
    }
    if(n.n==='Doña Mireya'&&c.active.ch1_precio_barrio&&!c.active.ch1_precio_barrio.clues.includes('mireya')){
      ops.push(['🔎 [El precio del barrio] Preguntar por las cuotas de la calle',()=>{this.clue('ch1_precio_barrio','mireya');return 'Doña Mireya suspira tras la reja: «Todos pagamos aquí, mi amor. Y cuando alguien no paga, misteriosamente ninguna patrulla pasa por esta esquina.»'}]);
    }
    if(n.n==='Sofía, periodista'&&c.active.ch1_precio_barrio&&this.ready('ch1_precio_barrio')){
      ops.push(['📰 [El precio del barrio] Entregar pruebas de cuotas a Sofía',()=>this.resolve('ch1_precio_barrio','expose_quota')]);
    }
    if(n.n==='Mateo, sindicalista'&&c.active.ch1_confianza&&!c.active.ch1_confianza.clues.includes('mateo')){
      ops.push(['🔎 [Gente de confianza] Preguntar por la carga retenida de Barrio Sur',()=>{this.clue('ch1_confianza','mateo');return 'Mateo señala los contenedores: «El Consorcio inventa tarifas portuarias para asfixiar a los colmados independientes. Si quieres, te conecto directo.»'}]);
    }
    if(n.n==='El Capitán'&&c.active.ch1_confianza&&!c.active.ch1_confianza.clues.includes('capitan')){
      ops.push(['🔎 [Gente de confianza] Ubicar el contenedor de Barrio Sur',()=>{this.clue('ch1_confianza','capitan');return 'El Capitán sonríe: «Sé exactamente qué contenedor es. Con $25 de sello rápido sale hoy mismo.»'}]);
    }
    if((n.n==='Chino, mecánico'||n.n==='Ing. Valdés')&&c.active.ch1_cuenta_luz&&!c.active.ch1_cuenta_luz.clues.includes('info')){
      ops.push(['💵 [La cuenta de la luz] Pagar $15 por datos de las cuadrillas',()=>{if(S.m<15)return 'Necesitas $15.';S.m-=15;this.clue('ch1_cuenta_luz','info');return '«Las cuadrillas del Consorcio tienen orden de atender primero Costa Dorada y dejar Barrio Sur para último.» Pista guardada en tu Diario.'}]);
    }
    if(n.n==='Lic. Vargas'&&c.active.ch1_cuenta_luz&&this.ready('ch1_cuenta_luz')){
      ops.push(['💼 [La cuenta de la luz] Vender informe de desvíos a Vargas (+$85)',()=>this.resolve('ch1_cuenta_luz','sell_corp')]);
    }
    if(n.n==='Don Pancho'&&c.active.side_barrio_fiado&&!c.active.side_barrio_fiado.clues.includes('pancho')){
      ops.push(['🔎 [Libreta de fiado] Hablar con Don Pancho sobre su deuda',()=>{this.clue('side_barrio_fiado','pancho');return 'Don Pancho suspira apenado: «No me niego a pagarle a Rosa, hijo, es que la medicina se llevó todo. En cambio Pelao anda con billete en el callejón...»'}]);
    }
    if(n.n==='Pelao'&&c.active.side_barrio_fiado){
      if(!c.active.side_barrio_fiado.clues.includes('pelao'))ops.push(['🔎 [Libreta de fiado] Investigar la mercancía de Pelao',()=>{this.clue('side_barrio_fiado','pelao');return 'Notas cajas sin factura detrás de Pelao. Tiene dinero de sobra para pagarle a Doña Rosa.'}]);
      else ops.push(['💪 [Libreta de fiado] Cobrarle la deuda de Doña Rosa (+$55)',()=>this.resolve('side_barrio_fiado','confront_pelao')]);
    }
    if(CAST[n.n]){
      ops.push(['💬 [Personaje clave] Opinión, vínculos y confidencia',()=>CAST_SYS.talk(n.n)]);
    }
    return ops}
};
// ---------- Fase 3: 10 Personajes Recurrentes (vínculos, opiniones, confidencias, estados y desenlaces) ----------
const CAST={
  'Doña Rosa':{role:'Comerciante de Barrio Sur',dist:'barrio',ties:['Vecina Carmen (amiga)','Mikey (cuota)','Doña Milagros (aliada)'],
    intel:{minR:12,key:'cast_rosa',txt:'Rosa confiesa: «El Consorcio compra las deudas de los colmados quebrados para quedarse con los locales de la avenida.»'}},
  'Chino, mecánico':{role:'Mecánico del barrio',dist:'barrio',ties:['Yeyo, ambulante (piezas)','Mateo, sindicalista (puerto)'],
    intel:{minR:12,key:'cast_chino',txt:'Chino susurra: «Las piezas nuevas entran por el puerto sin pagar impuestos... pero solo para las flotas del Consorcio.»'}},
  'Vecina Carmen':{role:'Representante barrial',dist:'barrio',ties:['Doña Rosa (íntima)','Sofía, periodista (fuente)'],
    intel:{minR:12,key:'cast_carmen',txt:'Carmen señala hacia el norte: «Cada vez que suben el recibo en Barrio Sur, inauguran una fuente nueva en Distrito Central.»'}},
  'Mikey':{role:'Poder informal y protección',dist:'barrio',ties:['Doña Rosa (cuota)','Sargento Ortiz (acuerdo)','El Flaco (callejón)'],
    intel:{minR:15,key:'cast_mikey',txt:'Mikey baja la voz: «Yo solo administro la esquina. Los que de verdad cobran peaje usan corbata en el Ayuntamiento.»'}},
  'Sofía, periodista':{role:'Periodista clandestina',dist:'ciudad',ties:['Vecina Carmen (fuente)','Lic. Vargas (rival)','Secretaria Magaly (datos)'],
    intel:{minR:12,key:'cast_sofia',txt:'Sofía te enseña un borrador: «Tengo pruebas de que las empresas fantasma del Ayuntamiento pertenecen a directivos de Consorcio Cero.»'}},
  'Lic. Vargas':{role:'Contacto legal / corporativo',dist:'ciudad',ties:['Alcalde Don Aurelio (socio)','Sofía, periodista (enemiga)'],
    intel:{minR:12,key:'cast_vargas',txt:'Vargas sonríe: «En República de Cero la ley no prohíbe nada; solo fija el precio de la licencia.»'}},
  'Secretaria Magaly':{role:'Funcionaria municipal',dist:'ciudad',ties:['Alcalde Don Aurelio (jefe)','Sofía, periodista (filtración)'],
    intel:{minR:10,key:'cast_magaly',txt:'Magaly mira a ambos lados: «Las actas de obras fantasma se guardan en el archivo del segundo piso. Nadie revisa las firmas.»'}},
  'Sargento Ortiz':{role:'Contacto policial',dist:'ciudad',ties:['Mikey (tregua)','Lic. Vargas (llamadas)'],
    intel:{minR:10,key:'cast_ortiz',txt:'Ortiz ajusta su gorra: «Tenemos orden de priorizar retenes en Ciudad y Playa; en Barrio Sur solo entramos cuando hay redada.»'}},
  'Mateo, sindicalista':{role:'Representante sindical portuario',dist:'puerto',ties:['Doña Rosa (suministro)','El Capitán (tensión)'],
    intel:{minR:12,key:'cast_mateo',txt:'Mateo aprieta el puño: «Si el puerto para tres días, Costa Dorada se queda sin hielo ni champán. Por eso nos temen.»'}},
  'Camila, hotel':{role:'Sector turístico · Costa Dorada',dist:'playa',ties:['Turista Leo (huéspedes)','Crupier Renata (resort)'],
    intel:{minR:12,key:'cast_camila',txt:'Camila suspira: «Desvían el agua de Barrio Sur para llenar la piscina del hotel... y a nosotras nos descuentan el uniforme.»'}}
};
const CAST_SYS={
  ensure(){const c=MD.ensure();if(!c.cast)c.cast={};Object.keys(CAST).forEach(k=>{if(!c.cast[k])c.cast[k]={st:'activo',unavailUntil:0,told:0}});return c.cast},
  isAvailable(name){const st=this.ensure()[name];return !(st&&st.unavailUntil>=S.d)},
  statusLabel(st){return({activo:'🟢 Activo',prospero:'🌟 Próspero',presionada:'⚠️ Presionada',oculto_redada:'🕵️ Escondido (redada)',escondida:'🕵️ En clandestinidad',en_huelga:'✊ En huelga',aliado:'🤝 Aliado clave',hostil:'💀 Hostil',trasladada:'🏛️ Trasladada',gerente:'🌴 Ascendida',debilitado:'📉 Influencia en retroceso',publicada:'📰 Investigación publicada'})[st]||'🟢 Activo'},
  opinion(name){const r=R(name),f=MD.ensure().flags||{};
    if(isEnemy(name))return 'Te considera un enemigo por conflictos pasados.';
    if(S.social&&S.social.partner===name)return 'Es tu pareja ❤️ y confía plenamente en ti.';
    if(isAlly(name))return 'Te ve como un pana de confianza en quien apoyarse.';
    if(name==='Doña Rosa'&&(f.luz_expuesta||f.luz_reparada||f.proveedor_directo))return 'Agradece profundamente cómo defendiste el colmado.';
    if(name==='Mikey'&&f.mikey_expuesto)return 'Sospecha que filtraste sus cuotas y te vigila de cerca.';
    if(name==='Mikey'&&f.mikey_aliado)return 'Te respeta como alguien que entiende las reglas de la calle.';
    if(name==='Sofía, periodista'&&(f.mikey_expuesto||S.docs===1))return 'Confía en ti como fuente clave contra el Consorcio.';
    if(name==='Lic. Vargas'&&(f.luz_negociada||f.favor_negociado))return 'Te considera un contacto útil y pragmático.';
    return r>=25?'Habla muy bien de ti en su distrito.':r>=8?'Te ubica como alguien serio en la isla.':'Aún te está midiendo; no te conoce bien.'},
  talk(name){const info=CAST[name],st=this.ensure()[name];if(!info)return '';
    const op=this.opinion(name);
    let extra='';
    if(!st.told&&(R(name)>=info.intel.minR||isAlly(name))){
      st.told=1;const c=MD.ensure();if(!c.clues.includes(info.intel.txt))c.clues.unshift(info.intel.txt);
      addR(name,3);extra=`\n\n🔎 Confidencia revelada:\n${info.intel.txt}`;save();
    }else if(!st.told){extra=`\n\n(Sube tu confianza a ${info.intel.minR}+ para que te revele información confidencial.)`}
    return `${name} — ${info.role}\nEstado: ${this.statusLabel(st.st)}\nVínculos: ${info.ties.join(' · ')}\nOpinión sobre ti: ${op}${extra}`},
  dailyTick(){const cs=this.ensure(),f=MD.ensure().flags||{},derived=name=>typeof STRATEGIC_NPC!=='undefined'?STRATEGIC_NPC.narrativeStatus(name):'activo';
    // Reacciones dinámicas y desenlaces parciales según decisiones y eventos del mundo
    cs['Doña Rosa'].st=derived('Doña Rosa');
    if(f.mikey_expuesto&&S.ev==='redada'&&cs['Mikey'].unavailUntil<S.d){cs['Mikey'].st='oculto_redada';cs['Mikey'].unavailUntil=S.d+1;news('Mikey desapareció de la esquina temporalmente tras la redada policial.')}
    else if(cs['Mikey'].unavailUntil<S.d)cs['Mikey'].st=derived('Mikey');
    if(S.docs===2&&derived('Sofía, periodista')==='publicada'
      &&typeof STRATEGIC_NPC!=='undefined'&&STRATEGIC_NPC.isVerifiedThreatened('Sofía, periodista')
      &&cs['Sofía, periodista'].st!=='escondida'){
      cs['Sofía, periodista'].st='escondida';cs['Sofía, periodista'].unavailUntil=S.d+2;
      news('Sofía, periodista pasó a la clandestinidad tras una amenaza verificada contra su investigación.');
    }else if(cs['Sofía, periodista'].unavailUntil<S.d)cs['Sofía, periodista'].st=derived('Sofía, periodista');
    cs['Mateo, sindicalista'].st=derived('Mateo, sindicalista');
    cs['Camila, hotel'].st=derived('Camila, hotel');
    if(S.st&&S.st.muniSold===2)cs['Secretaria Magaly'].st='trasladada'}
};
function castDlg(){const cs=CAST_SYS.ensure();
  const body=Object.keys(CAST).map(k=>`• ${k} (${CAST[k].role}) — ${CAST_SYS.statusLabel(cs[k].st)} · ${CAST_SYS.opinion(k)}`).join('\n');
  const html=`<div class="card"><h4><span>👥 10 Personajes Recurrentes</span><span>Isla Cero</span></h4>`
    +Object.keys(CAST).map(k=>`<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${esc(k)}</b> <small style="color:var(--mut)">(${esc(CAST[k].role)})</small> · <span>${CAST_SYS.statusLabel(cs[k].st)}</span><div style="font-size:11px;color:var(--mut)">${esc(CAST_SYS.opinion(k))}</div></div>`).join('')+`</div>`;
  show({n:'👥 Personajes Clave · CERO-TEL',phone:1,o:()=>[['← Volver al Diario de Campaña',()=>{journalDlg();return ''}],['← Pantalla de Inicio',()=>{menu('home');return ''}]]},body,html)}
function journalDlg(tab='activas'){const c=MD.ensure();
  MD.syncEmergentContracts();
  const allIds=Object.keys(MISSIONS),actIds=Object.keys(c.active),doneIds=Object.keys(c.done),avail=allIds.filter(id=>MD.canStart(id));
  const emergent=c.emergent||[];
  const ch1Main=['ch1_llegada','ch1_favor','ch1_cuenta_luz','ch1_precio_barrio','ch1_confianza','ch1_oportunidades'];
  const ch1Done=ch1Main.filter(id=>c.done[id]).length;
  const mainIds=allIds.filter(id=>MISSIONS[id].type==='main'),mainDone=mainIds.filter(id=>c.done[id]).length;
  const epNames={expose:'📢 Final: Exponer la verdad (reforma popular)',negotiate:'⚖️ Final: Negociar poder compartido',sell:'💼 Final: Vender el archivo al Consorcio',destroy:'🔥 Final: Destruir los documentos (silencio tenso)'};
  const epTxt=c.epilogue?(epNames[c.epilogue]||c.epilogue):'';
  const typeTag=m=>m.id.startsWith('reg_')?'Regional':m.type==='main'?`Principal · Cap. ${m.chapter}`:'Secundaria';
  const body=`DIARIO NARRATIVO · CAPÍTULO ${S.ch} (Cap. 1: ${ch1Done}/${ch1Main.length} · Principales: ${mainDone}/${mainIds.length} · Total: ${doneIds.length}/${allIds.length})${epTxt?'\n🏁 '+epTxt:''}\n• Activas: ${actIds.length} · Disponibles: ${avail.length} · Contratos emergentes: ${emergent.length} · Completadas: ${doneIds.length}`;
  const cineState=typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.getState==='function'?CINEMATICS.getState():null;
  const cineScenes=typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.listScenes==='function'?CINEMATICS.listScenes():[];
  const cineSeenCount=cineScenes.filter(s=>s.seen).length;
  const tabBar=`<div class="inv-tabs">${[
    ['activas',`📖 Activas (${actIds.length})`],
    ['disponibles',`🗺️ Disponibles (${avail.length})`],
    ['emergentes',`🚨 Emergentes (${emergent.length})`],
    ['historial',`⚖️ Historial (${doneIds.length})`],
    ...(cineState?[['escenas',`🎬 Escenas (${cineSeenCount}/${cineScenes.length})`]]:[])
  ].map(([k,lb])=>`<button type="button" class="inv-tab${tab===k?' on':''}" onclick="journalDlg('${k}')">${lb}</button>`).join('')}</div>`;
  let sectionHtml='';
  if(tab==='activas'){
    sectionHtml=`<div class="card"><h4><span>📖 Misiones Activas</span><span>Cap. 1: ${ch1Done}/${ch1Main.length} · Total ${doneIds.length}/${allIds.length}</span></h4>`
      +(actIds.length?actIds.map(id=>{const m=MISSIONS[id],st=c.active[id],pct=Math.min(100,Math.round(st.clues.length/(m.minClues||1)*100));const tracked=c.tracked===id;const mState=MD.stateLabel(MD.getState(id));const next=MD.getNextTarget(id);const dStr=(next&&typeof pl!=='undefined'&&pl&&Number.isFinite(next.x)&&Number.isFinite(next.z))?` · ${Math.round(Math.hypot(next.x-pl.x,next.z-pl.z))} m`:'';return `<div style="padding:7px 0;border-bottom:1px solid var(--bd);${tracked?'border-left:3px solid var(--ac);padding-left:8px':''}"><b>${tracked?'🎯 ':''}${esc(m.title)}</b> <span class="pill">${esc(typeTag(m))}</span> <span class="pill">${esc(mState)}</span> <span class="pill">📍 ${esc(MD.districtLabel(m.district))}${dStr}</span><div class="mbar" style="margin:5px 0"><span style="width:${pct}%;background:${MD.ready(id)?'#34d399':'#38bdf8'}"></span></div><div><b>Pistas:</b> ${st.clues.length}/${m.minClues||1} · <b>${esc(m.giver)}</b></div><div style="color:var(--mut);font-size:11.5px;margin-top:3px"><b>Siguiente paso:</b> ${esc(MD.objective(id))}</div></div>`}).join(''):'<div style="color:var(--mut)">Sin misiones activas. Explora la isla o revisa la pestaña Disponibles / Emergentes.</div>')+`</div>`;
  }else if(tab==='disponibles'){
    sectionHtml=`<div class="card"><h4><span>🗺️ Disponibles en los 10 Distritos</span><span>${avail.length}</span></h4>`
      +(avail.length?avail.map(id=>{const m=MISSIONS[id],t=MD.getNextTarget(id),dStr=(t&&typeof pl!=='undefined'&&pl&&Number.isFinite(t.x)&&Number.isFinite(t.z))?` · ${Math.round(Math.hypot(t.x-pl.x,t.z-pl.z))} m`:'';return `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${esc(m.title)}</b> <span class="pill">${esc(typeTag(m))}</span> <span class="pill">📍 ${esc(MD.districtLabel(m.district))}${dStr}</span><div style="font-size:11.5px;color:var(--mut)">Contacto: <b>${esc(m.giver)}</b> — ${esc(m.summary.slice(0,110))}${m.summary.length>110?'…':''}</div></div>`}).join(''):'<span style="color:var(--mut)">Todas las misiones actuales ya fueron iniciadas o completadas.</span>')+`</div>`;
  }else if(tab==='emergentes'){
    sectionHtml=`<div class="card"><h4><span>🚨 Contratos Emergentes (WORLD_NEXUS)</span><span>${emergent.length}</span></h4>`
      +(emergent.length?emergent.map(e=>{const here=MD.isAtEmergentLocation(e);return `<div style="padding:6px 0;border-bottom:1px solid var(--bd)"><b>${e.status==='active'?'🎯 ':''}${esc(e.title)}</b> <span class="pill">+$${e.pay}</span>${e.status==='active'?` <span class="pill">${here?'✅ En la zona':'📍 Requiere acudir'}</span>`:''}<div style="font-size:11.5px;color:var(--mut)">${esc(e.desc)} · Energía: -${e.energy} · ${e.mins} min</div></div>`}).join(''):'<div style="color:var(--mut)">Todos los distritos están estables ahora mismo. Cuando haya apagones, escasez o tensión, aparecerán contratos urgentes aquí.</div>')+`</div>`;
  }else if(tab==='escenas'&&cineState){
    const mems=cineState.memories||[];
    const hist=cineState.history||[];
    sectionHtml=`<div class="card"><h4><span>🎬 Escenas de Historia</span><span>${cineSeenCount}/${cineScenes.length} vistas</span></h4>`
      +cineScenes.map(sc=>`<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${sc.seen?'🎬':'🔒'} ${esc(sc.title)}</b> <span class="pill">${esc(sc.badge)}</span> ${sc.seen?`<span class="pill">Día ${sc.seenDay||1}</span>`:'<span class="pill">Pendiente</span>'}</div>`).join('')
      +`</div>`
      +`<div class="card"><h4><span>🧠 Memoria de Personajes</span><span>${mems.length}</span></h4>`
      +(mems.length?mems.slice(0,8).map(x=>`<div style="font-size:11.5px;padding:3px 0">Día ${x.day} · <b>${esc(x.npc)}</b>: ${esc(x.text)}</div>`).join(''):'<div style="color:var(--mut)">Aún no hay recuerdos grabados. Toma decisiones en escenas clave.</div>')
      +`</div>`
      +`<div class="card"><h4><span>⚖️ Registro de Decisiones Cinematográficas</span><span>${hist.length}</span></h4>`
      +(hist.length?hist.slice(0,8).map(x=>`<div style="font-size:11.5px;padding:3px 0">Día ${x.day} · <b>${esc(x.title)}</b> → ${esc(x.choiceLabel)}${x.impacts&&x.impacts.length?` <span style="color:var(--ac)">(${esc(x.impacts.slice(0,3).join(' · '))})</span>`:''}</div>`).join(''):'<div style="color:var(--mut)">Tus elecciones dramáticas aparecerán aquí.</div>')
      +`</div>`;
  }else{
    sectionHtml=`<div class="card"><h4><span>🔎 Pistas y Documentos</span><span>${c.docs.length} docs</span></h4>`
      +(c.docs.length?c.docs.map(d=>`<span class="pill">📄 ${esc(d)}</span>`).join(''):'')
      +(c.clues.length?c.clues.slice(0,6).map(cl=>`<div style="margin-top:3px;font-size:11.5px">• ${esc(cl)}</div>`).join(''):'<div style="color:var(--mut)">Sin pistas registradas aún.</div>')+`</div>`
      +`<div class="card"><h4>⚖️ Decisiones y Consecuencias (${doneIds.length} completadas)</h4>`
      +(c.decisions.length?c.decisions.slice(0,8).map(x=>`<div style="font-size:11.5px">Día ${x.d} · <b>${esc(x.m)}</b>: ${esc(x.r)}</div>`).join(''):'<div style="color:var(--mut)">Aún no has tomado decisiones de campaña.</div>')
      +(c.pending.length?`<div style="margin-top:5px;color:var(--ac);font-size:11.5px"><b>Pendiente:</b> ${esc(c.pending[0])}</div>`:'')+`</div>`;
  }
  const html=(epTxt?`<div class="card" style="border-left:4px solid var(--ac)"><h4><span>🏁 Epílogo Jugable Activo</span><span>Cap. 4</span></h4><div><b>${esc(epTxt)}</b> — El mundo sigue vivo y reacciona a tu decisión.</div></div>`:'')+tabBar+sectionHtml;
  const actionOps=tab==='activas'
    ?[
      ...actIds.map(id=>[c.tracked===id?`⏹️ Pausar seguimiento: ${MISSIONS[id].title}`:`🎯 Fijar en HUD y GPS: ${MISSIONS[id].title}`,()=>{if(c.tracked===id){MD.untrack();journalDlg('activas');return ''}MD.track(id);journalDlg('activas');return ''},c.tracked===id?'':'pri']),
      ...actIds.map(id=>[`🗑️ Abandonar misión: ${MISSIONS[id].title}`,()=>{MD.abandon(id);journalDlg('activas');return ''}]),
      ...(c.tracked&&typeof menu!=='undefined'?[['🗺️ Ver destino en el Mapa',()=>{menu('map');return ''}]]:[])
    ]
    :tab==='disponibles'
      ?avail.slice(0,6).map(id=>[`📍 Marcar ruta a ${MISSIONS[id].giver} (${MD.districtLabel(MISSIONS[id].district)}): ${MISSIONS[id].title}`,()=>{const target=MD.mapTarget(MISSIONS[id].giver);if(target){if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setPersonalRoute==='function')NAV_HUD.setPersonalRoute(target);else if(S.phone){S.phone.route=target;S.phone.routeSource='personal'}}toast(`📍 Ruta marcada hacia ${MISSIONS[id].giver} para iniciar «${MISSIONS[id].title}».`);if(typeof menu!=='undefined')menu('map');return ''}])
      :tab==='emergentes'
        ?emergent.map(e=>[e.status==='active'?(MD.isAtEmergentLocation(e)?`✅ Completar contrato aquí: ${e.title} (+$${e.pay})`:`📍 Marcar GPS a ${MD.districtLabel(e.district)}: ${e.title}`):`🚨 Aceptar contrato: ${e.title} (+$${e.pay})`,()=>e.status==='active'?MD.completeEmergent(e.id):MD.acceptEmergent(e.id),'pri'])
        :tab==='escenas'&&cineState
          ?[
            [`🗣️ Voz hablada en escenas: ${cineState.voiceEnabled?'ACTIVADA':'DESACTIVADA'}`,()=>{CINEMATICS.toggleVoice();journalDlg('escenas');return ''}],
            [`⏱️ Temporizador en decisiones tensas: ${cineState.timerEnabled?'ACTIVADO':'DESACTIVADO'}`,()=>{CINEMATICS.toggleDecisionTimer();journalDlg('escenas');return ''}],
            ...cineScenes.filter(sc=>sc.seen||sc.id==='prologue_arrival').map(sc=>[`🎬 Ver escena: ${sc.title}`,()=>{CINEMATICS.play(sc.id,{replay:sc.seen});return ''},'pri'])
          ]
          :[];
  const o={n:'📖 Diario de Campaña · CERO-TEL',phone:1,o:()=>[
    ...actionOps,
    ...(typeof CERO_ENCOUNTER_DIRECTOR!=='undefined'?[[(()=>{const st=CERO_ENCOUNTER_DIRECTOR.getSummaryStats();return `🧭 Cruces de Cero (${st.discovered}/${st.total}${st.active?` · ${st.active} act.`:''})`})(),()=>{CERO_ENCOUNTER_DIRECTOR.openCrucesDlg('activos');return ''}]]:[]),
    ['👥 Personajes Clave (opiniones)',()=>{castDlg();return ''}],
    ['← Volver al Diario',()=>{menu('hoy');return ''}],
    ['← Pantalla de Inicio',()=>{menu('home');return ''}]
  ]};
  show(o,body,html)}
