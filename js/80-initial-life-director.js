// ISLA CERO — 80: INITIAL_LIFE_DIRECTOR («Destinos de Cero»)
// Director procedural de creación e inicialización de nuevas vidas coherentes,
// aparición física verificada, primer acontecimiento jugable, objetivos dinámicos
// y entrada multi-perspectiva a la trama del Consorcio Cero.

const INITIAL_LIFE_DIRECTOR=(()=>{
  const VERSION=1;

  // ==================== PRNG DETERMINISTA ====================
  function hashSeed(input){
    if(typeof input==='number'&&Number.isFinite(input))return (Math.abs(Math.floor(input))||1)>>>0;
    const str=String(input==null?'':input);
    let h=2166136261>>>0;
    for(let i=0;i<str.length;i++){
      h^=str.charCodeAt(i);
      h=Math.imul(h,16777619)>>>0;
    }
    return (h||1)>>>0;
  }

  function createRng(seedInput){
    let a=hashSeed(seedInput);
    return {
      seed:a,
      next(){
        a=(a+0x6D2B79F5)>>>0;
        let t=Math.imul(a^(a>>>15),1|a);
        t=(t+Math.imul(t^(t>>>7),61|t))^t;
        return ((t^(t>>>14))>>>0)/4294967296;
      },
      int(min,max){
        if(max<=min)return min;
        return min+Math.floor(this.next()*(max-min+1));
      },
      chance(p){return this.next()<p;},
      pick(arr){return arr&&arr.length?arr[Math.floor(this.next()*arr.length)]:null;},
      weighted(items){
        let total=0;
        for(const it of items)total+=Math.max(0,Number(it.w)||1);
        if(total<=0)return items[0]||null;
        let r=this.next()*total;
        for(const it of items){
          r-=Math.max(0,Number(it.w)||1);
          if(r<=0)return it;
        }
        return items[items.length-1]||null;
      }
    };
  }

  function randomSeed(){
    return ((Date.now()^Math.floor(Math.random()*0xFFFFFFFF))>>>0)||1337;
  }

  // ==================== MODOS DE INICIO ====================
  const START_MODES={
    custom:{
      id:'custom',icon:'🧭',name:'Origen personalizado',
      desc:'Eliges tu trayectoria y circunstancias principales; el director completa el resto con coherencia.'
    },
    random:{
      id:'random',icon:'🎲',name:'Destino aleatorio',
      desc:'El director genera una vida completa, un distrito y una situación inicial desconocida hasta comenzar.'
    },
    from_zero:{
      id:'from_zero',icon:'🌱',name:'Desde cero',
      desc:'Recursos mínimos, sin bienes ni red previa garantizada, pero con libertad total para abrirte paso.'
    }
  };

  // ==================== CATÁLOGO DE LUGARES DE APARICIÓN ====================
  // Cada punto está verificado respecto a coordenadas, distrito, interior y accesibilidad.
  const SPAWN_CATALOG={
    cuarto_p2:{
      id:'cuarto_p2',kind:'rented_home',label:'Cuarto alquilado · Casa de cuartos (Barrio Sur)',
      dist:'barrio',floorId:'cuarto_p2',ext:{x:-13,z:15.2},propId:'cuarto_p2',requires:'rent'
    },
    pension_palma_p2:{
      id:'pension_palma_p2',kind:'pension',label:'Pensión La Palma · 2.º Piso (Barrio Sur)',
      dist:'barrio',floorId:'pension_palma_p2',ext:{x:-26,z:37.6},propId:'pension_palma_p2',requires:'rent'
    },
    casa_barrio:{
      id:'casa_barrio',kind:'owned_home',label:'Casa propia · Barrio Sur',
      dist:'barrio',floorId:'casa_barrio',ext:{x:17,z:21.5},propId:'casa_barrio',requires:'ownBarrio'
    },
    apto_ciudad:{
      id:'apto_ciudad',kind:'owned_or_rented_home',label:'Residencial Mirador · Distrito Central',
      dist:'ciudad',floorId:'apto_ciudad',ext:{x:-28,z:-83.5},propId:'apto_ciudad',requires:'apto'
    },
    lomas_home:{
      id:'lomas_home',kind:'owned_or_rented_home',label:'Residencial Colina Verde · Lomas del Oeste',
      dist:'lomas_oeste',floorId:'lomas_home',ext:{x:-104,z:-7.5},propId:'lomas_home',requires:'lomas'
    },
    ensanche_apto:{
      id:'ensanche_apto',kind:'owned_or_rented_home',label:'Condominio Brisas del Sur · Ensanche Sur',
      dist:'ensanche_sur',floorId:'ensanche_apto',ext:{x:12,z:74.5},propId:'ensanche_apto',requires:'ensanche'
    },
    casa_carmen:{
      id:'casa_carmen',kind:'borrowed_home',label:'Casa de Doña Carmen · Barrio Sur (alojamiento prestado)',
      dist:'barrio',floorId:'casa_carmen',ext:{x:13,z:36.5},propId:'casa_carmen',requires:'borrowed_carmen'
    },
    hotel_playa:{
      id:'hotel_playa',kind:'hotel',label:'Hotel Sol Dorado · Costa Dorada',
      dist:'playa',floorId:'hotel_p2',ext:{x:60,z:-84.2},propId:null,requires:'hotel'
    },
    puerto_muelle:{
      id:'puerto_muelle',kind:'port',label:'Muelle Comercial · Zona Industrial',
      dist:'puerto',floorId:null,ext:{x:76,z:-4},propId:null,requires:'public'
    },
    terminal_norte:{
      id:'terminal_norte',kind:'station',label:'Terminal de Transporte · Parque Logístico Norte',
      dist:'centro_norte',floorId:null,ext:{x:0,z:-146},propId:null,requires:'public'
    },
    parada_barrio:{
      id:'parada_barrio',kind:'station',label:'Parada de Guaguas · Barrio Sur',
      dist:'barrio',floorId:null,ext:{x:7.5,z:11.0},propId:null,requires:'public'
    },
    plaza_ciudad:{
      id:'plaza_ciudad',kind:'workplace',label:'Avenida Central · Distrito Central',
      dist:'ciudad',floorId:null,ext:{x:0,z:-74},propId:null,requires:'public'
    },
    taller_barrio:{
      id:'taller_barrio',kind:'workplace',label:'Zona de Talleres · Barrio Sur',
      dist:'barrio',floorId:null,ext:{x:12,z:-6},propId:null,requires:'public'
    },
    taller_ind_sur:{
      id:'taller_ind_sur',kind:'workplace',label:'Talleres del Complejo Industrial Sur',
      dist:'parque_ind_sur',floorId:null,ext:{x:74,z:82},propId:null,requires:'public'
    },
    malecon_playa:{
      id:'malecon_playa',kind:'public',label:'Malecón de Costa Dorada',
      dist:'playa',floorId:null,ext:{x:74,z:-74},propId:null,requires:'public'
    },
    bahia_muelle:{
      id:'bahia_muelle',kind:'port',label:'Muelle Pesquero · Bahía Esmeralda',
      dist:'bahia_norte',floorId:null,ext:{x:74,z:-148},propId:null,requires:'public'
    },
    valle_plaza:{
      id:'valle_plaza',kind:'public',label:'Cooperativa Agrícola · Valle Verde',
      dist:'valle_verde',floorId:null,ext:{x:-86,z:-74},propId:null,requires:'public'
    }
  };

  // ==================== PERSPECTIVAS DE HISTORIA PRINCIPAL ====================
  // Desvincula el descubrimiento del Consorcio Cero de Chino/Mikey/Barrio Sur.
  const CAMPAIGN_PERSPECTIVES={
    worker:{
      id:'worker',label:'Perspectiva laboral',
      hook:'Desde tu jornada laboral notas cómo el Consorcio recorta turnos, retrasa pagos y controla contratas.',
      leadNpc:'Mateo, sindicalista',leadDist:'puerto',
      ch2MsgFrom:'Mateo, sindicalista',
      ch2Msg:'Tu nombre ya suena entre trabajadores de la isla. Si quieres ver cómo el Consorcio manipula sueldos y subcontratas, pásate por el Puerto.'
    },
    entrepreneur:{
      id:'entrepreneur',label:'Perspectiva empresarial',
      hook:'Al gestionar un negocio descubres tarifas eléctricas selectivas, trabas aduanales y presión comercial del Consorcio.',
      leadNpc:'Doña Rosa',leadDist:'barrio',
      ch2MsgFrom:'Doña Rosa',
      ch2Msg:'Quien tiene negocio en esta isla aprende rápido quién aprieta las tarifas. Cuando puedas, hablemos de los proveedores y del Consorcio.'
    },
    resident:{
      id:'resident',label:'Perspectiva de vecino afectado',
      hook:'Viviendo en tu barrio ves cortes de luz selectivos, escasez de agua y especulación con las viviendas.',
      leadNpc:'Sofía, periodista',leadDist:'ciudad',
      ch2MsgFrom:'Sofía, periodista',
      ch2Msg:'Estoy documentando cómo el Consorcio usa apagones y alquileres para presionar a los vecinos. Tu testimonio desde tu distrito vale oro.'
    },
    driver:{
      id:'driver',label:'Perspectiva de conductor',
      hook:'Recorriendo las rutas de la isla ves desvíos de carga, peajes informales y combustible controlado.',
      leadNpc:'Despachador Héctor',leadDist:'centro_norte',
      ch2MsgFrom:'Despachador Héctor',
      ch2Msg:'Los que conocemos las carreteras vemos lo que nadie publica: contenedores que salen sin sello hacia empresas del Consorcio.'
    },
    technician:{
      id:'technician',label:'Perspectiva técnica',
      hook:'Al revisar motores, redes o cajas eléctricas encuentras puentes irregulares y sabotajes silenciosos de Red Cero.',
      leadNpc:'Ing. Valdés',leadDist:'barrio',
      ch2MsgFrom:'Ing. Valdés',
      ch2Msg:'Alguien con tu ojo técnico debería revisar los esquemas de desvío de Red Cero. Hay fallas que no son accidentes.'
    },
    student:{
      id:'student',label:'Perspectiva estudiantil y digital',
      hook:'Entre CERO-NET, aulas y trabajos técnicos detectas registros manipulados y datos filtrados del Consorcio.',
      leadNpc:'Sofía, periodista',leadDist:'ciudad',
      ch2MsgFrom:'Sofía, periodista',
      ch2Msg:'Vi que manejas bien CERO-NET y equipos. Tengo archivos de facturas del Consorcio que necesitan alguien que sepa leerlos.'
    },
    merchant:{
      id:'merchant',label:'Perspectiva comercial',
      hook:'Comprando y vendiendo mercancía compruebas que mayoristas ligados al Consorcio inflan precios por distrito.',
      leadNpc:'El Capitán',leadDist:'puerto',
      ch2MsgFrom:'El Capitán',
      ch2Msg:'Si te mueves comprando y vendiendo en la isla, tarde o temprano chocas con los sellos del muelle. Pásate cuando quieras entender quién sube los precios.'
    }
  };

  // ==================== CATÁLOGO DE TRAYECTORIAS (12 ORÍGENES + ARQUETIPOS) ====================
  // Cada trayectoria admite múltiples variantes coherentes y nunca fuerza deuda a Mikey.
  const TRAJECTORIES=[
    {
      id:'mecanico',legacyId:'tec',icon:'🔧',name:'Mecánico',
      desc:'Dominas motores, diagnóstico y reparaciones; tu inicio puede ir de aprendiz a dueño de taller.',
      perspective:'technician',
      skills:{mec:32,elec:16,cond:10},apt:{coo:13,str:11},
      knowledge:['mecanica_veh'],
      aspirations:['profession.first_shift','business.open'],
      variants:[
        {
          id:'mec_independiente',w:3,label:'Mecánico independiente con moto y cuarto',
          cash:[55,110],bank:[40,140],housing:'rent_cuarto',vehicle:'moto',job:'none',biz:null,debt:'none',
          districts:['barrio','ensanche_sur','parque_ind_sur'],
          items:['llave_inglesa','destornillador','parche','agua'],
          contacts:[['Chino, mecánico',18],['Maestro Tito',14]],
          openingPool:['client_call_car_debt','neighbor_repair','moto_breakdown_rain']
        },
        {
          id:'mec_empleado',w:2.5,label:'Mecánico experimentado con empleo estable',
          cash:[45,95],bank:[70,200],housing:'rent_pension',vehicle:'moto',job:'taller',biz:null,debt:'none',
          districts:['barrio','parque_ind_sur'],
          items:['llave_inglesa','aceite','agua'],
          contacts:[['Chino, mecánico',28],['Ing. Valdés',12]],
          openingPool:['work_first_day_back','client_call_car_debt','cruces_hook']
        },
        {
          id:'mec_desempleado_tools',w:2,label:'Mecánico desempleado con herramientas propias',
          cash:[22,55],bank:[0,40],housing:'borrowed_carmen',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio','ensanche_sur'],
          items:['llave_inglesa','destornillador','cinta_aislante','agua'],
          contacts:[['Vecina Carmen',20],['Maestro Tito',10]],
          openingPool:['neighbor_repair','temp_job_offer','employer_call']
        },
        {
          id:'mec_taller_propio',w:1.5,label:'Propietario de un pequeño taller',
          cash:[80,160],bank:[120,300],housing:'rent_cuarto',vehicle:'moto',job:'self_biz',biz:{type:'taller_mec',name:'Taller Express'},debt:'legal_small',
          districts:['barrio','parque_ind_sur','puerto'],
          items:['llave_inglesa','destornillador','alicate','agua'],
          contacts:[['Don Ernesto',18],['Chino, mecánico',10]],
          openingPool:['biz_supplier_delay','client_call_car_debt','neighbor_repair']
        },
        {
          id:'mec_ayudante',w:2,label:'Ayudante buscando su primer empleo estable',
          cash:[20,45],bank:[0,25],housing:'none',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio','puerto','parque_ind_sur'],
          items:['destornillador','agua'],
          contacts:[['Chino, mecánico',12]],
          openingPool:['temp_job_offer','neighbor_repair','cruces_hook']
        }
      ]
    },
    {
      id:'recien_llegado',legacyId:'nuevo',icon:'🌴',name:'Recién llegado',
      desc:'Desembarcas en Isla Cero con tu mochila, tus ahorros y todo por descubrir.',
      perspective:'resident',
      skills:{com:12,seg:10},apt:{soc:12,end:11},
      knowledge:[],
      aspirations:['exploration.core_districts','housing.roof'],
      variants:[
        {
          id:'nuevo_puerto',w:3,label:'Llegada al puerto con mochila y ahorros modestos',
          cash:[35,85],bank:[20,90],housing:'none',vehicle:'none',job:'none',biz:null,debt:'none',
          spawnOverride:'puerto_muelle',districts:['puerto'],
          bag:'peq',items:['agua','empanada','linterna'],
          contacts:[['Mateo, sindicalista',8]],
          openingPool:['merchant_urgent_help','temp_job_offer','cruces_hook']
        },
        {
          id:'nuevo_terminal',w:2.5,label:'Llegada por la terminal norte con una noche de hotel',
          cash:[50,115],bank:[40,140],housing:'hotel',vehicle:'none',job:'none',biz:null,debt:'none',
          spawnOverride:'terminal_norte',districts:['centro_norte','playa'],
          bag:'peq',items:['agua','powerbank'],
          contacts:[['Despachador Héctor',10]],
          openingPool:['merchant_urgent_help','unexpected_news','cruces_hook']
        },
        {
          id:'nuevo_pension',w:2,label:'Alojado en pensión económica buscando rumbo',
          cash:[30,70],bank:[10,60],housing:'rent_pension',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio'],
          bag:'peq',items:['agua','funda_agua'],
          contacts:[['Doña Marisol, pensionera',14]],
          openingPool:['neighbor_help','quiet_morning','temp_job_offer']
        }
      ]
    },
    {
      id:'desempleado',legacyId:'obra',icon:'🏠',name:'Desempleado con techo',
      desc:'Conservas un lugar donde vivir, pero se terminaron los ingresos fijos y toca reinventarse.',
      perspective:'resident',
      skills:{const:18,plom:12,com:10},apt:{str:12,end:12},
      knowledge:['precios_isla'],
      aspirations:['independence.stable','economy.bank_reserve'],
      variants:[
        {
          id:'desemp_casa_propia',w:3,label:'Casa propia en el barrio, pero sin ingresos',
          cash:[15,45],bank:[0,35],housing:'own_barrio',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio'],
          items:['agua','destornillador','plato_criollo'],
          contacts:[['Doña Rosa',16],['Vecina Carmen',16]],
          openingPool:['temp_job_offer','neighbor_repair','quiet_morning']
        },
        {
          id:'desemp_lomas',w:2,label:'Vivienda en Lomas del Oeste tras cierre de fábrica',
          cash:[25,65],bank:[15,80],housing:'own_lomas',vehicle:'moto',job:'none',biz:null,debt:'none',
          districts:['lomas_oeste'],
          items:['agua','cafe_taza','llave_inglesa'],
          contacts:[['Don Ramiro, gerente',12],['Arq. Sofía Méndez',10]],
          openingPool:['temp_job_offer','friend_activity','unexpected_news']
        }
      ]
    },
    {
      id:'comerciante',legacyId:'comercio',icon:'🛒',name:'Comerciante',
      desc:'Sabes comprar barato, negociar márgenes y mover mercancía entre distritos.',
      perspective:'merchant',
      skills:{com:30,adm:18},apt:{soc:13,per:11},
      knowledge:['gestion_inv','precios_isla'],
      aspirations:['economy.bank_reserve','business.open'],
      variants:[
        {
          id:'com_ambulante_cap',w:3,label:'Mercancía en mochila y pequeño capital',
          cash:[75,150],bank:[60,180],housing:'rent_cuarto',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio','puerto','ciudad'],
          bag:'peq',items:['agua','coco','empanada','refresco','cafe_taza'],
          contacts:[['Doña Rosa',20],['Yeyo, ambulante',18]],
          openingPool:['client_bulk_buy','commercial_opportunity','cruces_hook']
        },
        {
          id:'com_puerto_rutas',w:2.5,label:'Revendedor inter-distrito con moto',
          cash:[90,170],bank:[90,240],housing:'rent_ensanche',vehicle:'moto',job:'none',biz:null,debt:'none',
          districts:['ensanche_sur','puerto','playa'],
          bag:'peq',items:['agua','powerbank','linterna','paraguas'],
          contacts:[['Don Cheo, colmadero',16],['El Capitán',12]],
          openingPool:['commercial_opportunity','client_bulk_buy','unexpected_news']
        }
      ]
    },
    {
      id:'chofer',legacyId:'chofer',icon:'🚗',name:'Chofer',
      desc:'Conoces cada avenida, atajo y terminal de Isla Cero al volante.',
      perspective:'driver',
      skills:{cond:32,mec:14},apt:{coo:13,per:12},
      knowledge:['rutas_isla'],
      aspirations:['exploration.core_districts','economy.bank_reserve'],
      variants:[
        {
          id:'chofer_prestado',w:3,label:'Conduces un vehículo prestado por comisión',
          cash:[40,90],bank:[20,90],housing:'rent_pension',vehicle:'car_borrowed',job:'none',biz:null,debt:'none',
          districts:['barrio','centro_norte','ciudad'],
          items:['agua','papeles','parche'],
          contacts:[['Despachador Héctor',20],['Chino, mecánico',14]],
          openingPool:['transport_request','moto_breakdown_rain','cruces_hook']
        },
        {
          id:'chofer_moto_propia',w:2.5,label:'Motoconcho independiente con vehículo propio',
          cash:[45,100],bank:[30,110],housing:'rent_cuarto',vehicle:'moto',job:'none',biz:null,debt:'none',
          districts:['barrio','ensanche_sur','puerto'],
          items:['agua','papeles','bidon'],
          contacts:[['Yeyo, ambulante',16],['Despachador Héctor',12]],
          openingPool:['transport_request','client_call_car_debt','neighbor_help']
        }
      ]
    },
    {
      id:'heredero',legacyId:'heredero',icon:'🏚️',name:'Heredero',
      desc:'Recibes un patrimonio familiar con historia… y problemas que nadie atendió a tiempo.',
      perspective:'resident',
      skills:{adm:16,const:12,com:12},apt:{soc:11,per:11},
      knowledge:['tramites_muni'],
      aspirations:['housing.roof','economy.bank_reserve'],
      variants:[
        {
          id:'heredero_casa_deteriorada',w:3,label:'Vivienda familiar deteriorada en Barrio Sur',
          cash:[45,110],bank:[50,180],housing:'own_barrio_worn',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio'],
          items:['agua','linterna','destornillador'],
          contacts:[['Vecina Carmen',22],['Doña Rosa',14]],
          openingPool:['inherited_repairs','unexpected_news','neighbor_help']
        },
        {
          id:'heredero_apto_hipoteca',w:2,label:'Apartamento heredado en Distrito Central con gastos pendientes',
          cash:[60,130],bank:[90,260],housing:'own_apto_worn',vehicle:'car',job:'none',biz:null,debt:'legal_medium',
          districts:['ciudad'],
          items:['agua','papeles','cafe_taza'],
          contacts:[['Lic. Vargas',10],['Secretaria Magaly',14]],
          openingPool:['inherited_repairs','debt_due_notice','unexpected_news']
        }
      ]
    },
    {
      id:'estudiante',legacyId:'estudiante',icon:'💻',name:'Estudiante técnico',
      desc:'Tienes formación informática, curiosidad analítica y ganas de abrirte camino con tecnología.',
      perspective:'student',
      skills:{inf:30,electro:18,adm:10},apt:{per:13,ctl:12},
      knowledge:['diag_elec'],
      edu:{lvl:1,basic:1,certs:{inf:1},courses:[{code:'IC-ORIG-EST-INF',id:'curso_inf_basico',subject:'inf',title:'Introducción a Informática y Cero-Net',inst:'Aula Comunitaria Cero-Net',grade:88,theory:45}]},
      aspirations:['education.first_course','profession.first_shift'],
      variants:[
        {
          id:'est_cuarto_laptop',w:3,label:'Alojamiento asegurado y portátil propio',
          cash:[30,75],bank:[35,120],housing:'rent_ensanche',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['ensanche_sur','ciudad','barrio'],
          bag:'peq',items:['laptop','agua','powerbank','destornillador'],
          contacts:[['Prof. Darío',22],['Sofía, periodista',12]],
          openingPool:['pc_repair_request','unexpected_news','quiet_morning']
        },
        {
          id:'est_becado_ciudad',w:2,label:'Estudiante en Distrito Central con trabajos remotos ocasionales',
          cash:[40,85],bank:[50,150],housing:'rent_apto',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['ciudad'],
          bag:'peq',items:['laptop','agua','cafe_expresso'],
          contacts:[['Sofía, periodista',16],['Elena, recepción',12]],
          openingPool:['pc_repair_request','event_invitation','cruces_hook']
        }
      ]
    },
    {
      id:'empleado',legacyId:'cocina',icon:'💼',name:'Empleado estable',
      desc:'Ya cuentas con puesto fijo, salario conocido y una rutina que puede cambiar en cualquier momento.',
      perspective:'worker',
      skills:{adm:18,com:18,coc:14},apt:{soc:12,ctl:12},
      knowledge:['tarifas_banco'],
      edu:{lvl:1,basic:1},
      aspirations:['economy.bank_reserve','independence.stable'],
      variants:[
        {
          id:'emp_vacaciones',w:3,label:'Regresas de vacaciones con empleo y apartamento alquilado',
          cash:[70,140],bank:[140,340],housing:'rent_apto',vehicle:'none',job:'taller',biz:null,debt:'none',
          districts:['ciudad','barrio','playa'],
          items:['agua','cafe_taza','powerbank'],
          contacts:[['Elena, recepción',18],['Chino, mecánico',18]],
          openingPool:['work_first_day_back','event_invitation','quiet_morning']
        },
        {
          id:'emp_industrial',w:2.5,label:'Operario con turno fijo y vivienda en Ensanche Sur',
          cash:[55,115],bank:[100,240],housing:'rent_ensanche',vehicle:'moto',job:'taller_sur',biz:null,debt:'none',
          districts:['ensanche_sur','parque_ind_sur'],
          items:['agua','plato_obrero','papeles'],
          contacts:[['Maestro Tito',22],['Jefa Mirella',14]],
          openingPool:['work_first_day_back','daily_emergency','neighbor_help']
        }
      ]
    },
    {
      id:'endeudado',legacyId:'endeudado',icon:'💳',name:'Endeudado',
      desc:'Empiezas con una presión financiera real — bancaria o de conocido — y debes decidir cómo salir a flote.',
      perspective:'worker',
      skills:{com:16,adm:14,seg:12},apt:{ctl:12,per:12},
      knowledge:['tarifas_banco'],
      aspirations:['economy.bank_reserve','independence.stable'],
      variants:[
        {
          id:'deuda_banco',w:3,label:'Préstamo bancario a punto de vencer',
          cash:[35,80],bank:[20,60],housing:'rent_cuarto',vehicle:'moto',job:'none',biz:null,debt:'legal_due',
          districts:['ciudad','barrio','lomas_oeste'],
          items:['agua','papeles'],
          contacts:[['Doña Rosa',12]],
          openingPool:['debt_due_notice','temp_job_offer','commercial_opportunity']
        },
        {
          id:'deuda_conocido_barrio',w:2,label:'Deuda de calle con Mikey en Barrio Sur',
          cash:[25,60],bank:[0,20],housing:'rent_pension',vehicle:'none',job:'none',biz:null,debt:'barrio_mikey',
          districts:['barrio'],
          items:['agua','empanada'],
          contacts:[['Mikey',6],['El Gato, empeñero',10]],
          openingPool:['debt_due_notice','incompatible_offers','cruces_hook']
        }
      ]
    },
    {
      id:'buscavidas',legacyId:'calle',icon:'🕶️',name:'Buscavidas',
      desc:'Sin empleo fijo, pero conoces a media isla y siempre te enteras primero de las movidas.',
      perspective:'merchant',
      skills:{seg:24,com:18,cond:14},apt:{per:13,soc:13,ctl:12},
      knowledge:['precios_isla','rutas_isla'],
      aspirations:['relationships.first_bond','exploration.core_districts'],
      variants:[
        {
          id:'busca_contactos',w:3,label:'Sin empleo estable, pero con agenda llena de contactos',
          cash:[45,105],bank:[10,70],housing:'rent_pension',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio','puerto','playa'],
          items:['agua','linterna','powerbank'],
          contacts:[['Yeyo, ambulante',28],['El Gato, empeñero',22],['Beto, bartender',18]],
          openingPool:['incompatible_offers','commercial_opportunity','cruces_hook']
        },
        {
          id:'busca_playa',w:2,label:'Conector nocturno de Costa Dorada',
          cash:[65,135],bank:[30,110],housing:'hotel',vehicle:'moto',job:'none',biz:null,debt:'none',
          districts:['playa','bahia_norte'],
          items:['agua','paraguas','papeles'],
          contacts:[['Camila, hotel',20],['Beto, bartender',24],['Turista Leo',14]],
          openingPool:['incompatible_offers','event_invitation','cruces_hook']
        }
      ]
    },
    {
      id:'emprendedor',legacyId:'emprendedor',icon:'🏪',name:'Emprendedor',
      desc:'Acabas de hacerte cargo de un pequeño negocio propio; el éxito depende de tus decisiones.',
      perspective:'entrepreneur',
      skills:{adm:26,com:26},apt:{soc:13,ctl:12},
      knowledge:['gestion_inv','precios_isla','tarifas_banco'],
      edu:{lvl:2,basic:1,certs:{adm:1}},
      aspirations:['business.open','economy.bank_reserve'],
      variants:[
        {
          id:'emp_colmado',w:3,label:'Nuevo dueño de un pequeño colmado',
          cash:[90,180],bank:[150,350],housing:'rent_cuarto',vehicle:'none',job:'self_biz',biz:{type:'colmado',name:'Colmado Horizonte'},debt:'legal_small',
          districts:['barrio','ensanche_sur','puerto'],
          items:['agua','cafe_taza','powerbank'],
          contacts:[['Doña Rosa',16],['Don Cheo, colmadero',18]],
          openingPool:['biz_supplier_delay','client_bulk_buy','daily_emergency']
        },
        {
          id:'emp_cafeteria',w:2,label:'Propietario de una cafetería recién abierta',
          cash:[100,190],bank:[180,380],housing:'rent_apto',vehicle:'none',job:'self_biz',biz:{type:'cafeteria',name:'Café Brisa Cero'},debt:'none',
          districts:['ciudad','playa','lomas_oeste'],
          items:['agua','cafe_especialidad'],
          contacts:[['Barista Dani',22],['Camila, hotel',14]],
          openingPool:['biz_supplier_delay','event_invitation','client_bulk_buy']
        }
      ]
    },
    {
      id:'deportista',legacyId:'salud',icon:'🥊',name:'Deportista',
      desc:'Tienes disciplina física, reflejos y aguante, pero poco dinero en el bolsillo.',
      perspective:'resident',
      skills:{seg:18,med:16,coc:10},apt:{str:15,end:15,coo:13},
      knowledge:[],
      upgrades:{cardio:1,resistencia:1},
      aspirations:['relationships.first_bond','survival.week'],
      variants:[
        {
          id:'dep_boxeo',w:3,label:'Atleta local con poca liquidez y buena forma',
          cash:[18,50],bank:[0,45],housing:'rent_cuarto',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['barrio','ensanche_sur','playa'],
          items:['agua','suero_oral','vendaje'],
          contacts:[['Instructor Leo',22],['Vecina Carmen',14]],
          openingPool:['friendly_boxing_invite','friend_activity','cruces_hook']
        },
        {
          id:'dep_costa',w:2,label:'Entrenador costero en Costa Dorada',
          cash:[30,70],bank:[25,90],housing:'hotel',vehicle:'none',job:'none',biz:null,debt:'none',
          districts:['playa','bahia_norte'],
          items:['agua','coco_fresco','suero_oral'],
          contacts:[['Instructor Leo',26],['Capitán Anselmo',14]],
          openingPool:['friendly_boxing_invite','event_invitation','quiet_morning']
        }
      ]
    }
  ];

  // ==================== CATÁLOGO DE PRIMEROS ACONTECIMIENTOS ====================
  // Cada acontecimiento ofrece decisiones reales: aceptar, negociar, investigar o ignorar.
  const OPENING_EVENTS={
    client_call_car_debt:{
      id:'client_call_car_debt',kind:'client_call',icon:'📞',
      title:'Llamada de un antiguo cliente averiado',
      sender:'Cliente Raymundo',
      summary:'Un antiguo cliente que todavía te debe $35 llama con el carro averiado a pocas cuadras.',
      detail:'Raymundo te llama nervioso: «Se me quedó el carro botado cerca de aquí. Sé que todavía te debo $35 del último trabajo, pero si me sacas de este apuro te pago todo junto.»',
      choices:[
        {id:'collect_first',label:'💵 Exigir primero los $35 que te debe antes de tocar el motor',effect:{m:35,hon:{m:4,c:2},bio:'Cobraste una deuda atrasada antes de aceptar una reparación de emergencia.'},reply:'Raymundo rezonga pero te transfiere $35 al instante. Luego decides si repararlo o seguir tu día.'},
        {id:'help_repair',label:'🔧 Ir a ayudarlo y cobrar reparación completa (+$60 · -10 energía)',effect:{m:60,e:-10,trade:['mec',6],hon:{g:6,m:5},bio:'Atendiste una llamada urgente y saldaste cuentas con un antiguo cliente.'},reply:'Llegas, calibras el encendido y resuelves el fallo. Raymundo te paga $60 y te recomienda en el barrio.'},
        {id:'negotiate_parts',label:'🤝 Negociar pago parcial + repuesto de valor (+$25 y kit)',effect:{m:25,item:'parche',hon:{m:6},bio:'Negociaste un arreglo práctico con un cliente moroso.'},reply:'Acuerdan $25 en mano y un kit de calibración nuevo que llevaba en el baúl.'},
        {id:'ignore',label:'📵 Ignorar la llamada y seguir con tu mañana',effect:{ignored:true},reply:'Dejas sonar el teléfono. Hoy decides tú qué merece tu tiempo.'}
      ]
    },
    neighbor_repair:{
      id:'neighbor_repair',kind:'neighbor_help',icon:'🛠️',
      title:'Un vecino necesita una reparación urgente',
      sender:'Vecino Don Pancho',
      summary:'Un vecino toca a tu puerta o te escribe: su inversor / motor falló justo antes de salir.',
      detail:'Don Pancho te pide ayuda con urgencia: «Me dijeron que tienes buena mano. Si me echas un ojo al arreglo te reconozco el tiempo o te debo una grande.»',
      choices:[
        {id:'fix_paid',label:'🔧 Hacer el arreglo cobrando tarifa justa (+$35 · +5 Barrio)',effect:{m:35,e:-8,trade:['mec',5],hon:{g:5,m:3},rel:['Don Pancho',12],bio:'Resolviste una reparación vecinal en tu primer día.'},reply:'En media hora todo vuelve a funcionar. Don Pancho te paga $35 agradecido.'},
        {id:'fix_favor',label:'🤝 Ayudarlo sin cobrar para ganar respaldo vecinal (+12 Barrio)',effect:{e:-8,trade:['elec',4],hon:{g:12},rel:['Don Pancho',20],bio:'Ayudaste gratis a un vecino y ganaste respaldo en el sector.'},reply:'Don Pancho corre la voz por toda la cuadra: «Esa persona resuelve de verdad.»'},
        {id:'investigate_cause',label:'🔎 Revisar si el fallo viene de la red del Consorcio (+pista)',effect:{e:-5,hon:{g:4},clue:'consorcio_grid',bio:'Detectaste fluctuaciones sospechosas de Red Cero durante un arreglo vecinal.'},reply:'Mides el voltaje y confirmas picos anómalos en la acometida del Consorcio Cero. Anotas la pista.'},
        {id:'ignore',label:'🤷 Decir que hoy estás ocupado',effect:{ignored:true},reply:'Te disculpas con calma y sigues tus propios planes.'}
      ]
    },
    merchant_urgent_help:{
      id:'merchant_urgent_help',kind:'commercial',icon:'📦',
      title:'Un comerciante busca ayuda urgente con una carga',
      sender:'Don Cheo, colmadero',
      summary:'Acaba de llegar un pedido de mercancía y falta manos para moverlo antes de que suba el calor.',
      detail:'Un comerciante cercano te hace señas: «Necesito mover unas cajas rápidas y verificar facturas. Pago al momento o te conecto con proveedores.»',
      choices:[
        {id:'help_cash',label:'💪 Ayudar con la descarga y cobrar en efectivo (+$40)',effect:{m:40,e:-12,trade:['com',4],hon:{m:5},rel:['Don Cheo, colmadero',12],bio:'Conseguiste tu primer ingreso rápido ayudando a un comerciante al llegar.'},reply:'Terminan a tiempo y cobras $40 limpios en efectivo.'},
        {id:'audit_invoices',label:'📋 Revisar facturas y detectar sobrecobro (+$25 + contacto)',effect:{m:25,trade:['adm',5],hon:{m:8},clue:'consorcio_prices',rel:['Don Cheo, colmadero',16],bio:'Detectaste sobrecobros mayoristas en tu primer trato comercial.'},reply:'Descubres un recargo escondido de un mayorista ligado al Consorcio. Don Cheo te lo agradece.'},
        {id:'ignore',label:'🚶 Seguir explorando por tu cuenta',effect:{ignored:true},reply:'Prefieres recorrer la zona sin atarte todavía a nadie.'}
      ]
    },
    temp_job_offer:{
      id:'temp_job_offer',kind:'employer_offer',icon:'💼',
      title:'Oferta de trabajo temporal para hoy',
      sender:'Bolsa Laboral Cero',
      summary:'Te llega una llamada ofreciendo un turno temporal bien pagado sin contrato atado.',
      detail:'Un encargado local busca relevo inmediato por ausencia de personal: «Es por hoy, pagamos $45 al terminar y si te interesa hablamos de algo fijo.»',
      choices:[
        {id:'accept_shift',label:'✅ Aceptar el relevo temporal (+$45 · +experiencia)',effect:{m:45,e:-15,shifts:1,hon:{m:4},bio:'Aceptaste un trabajo temporal para activar tus ingresos desde el primer día.'},reply:'Cumples el turno con solvencia, cobras $45 y dejas buena impresión laboral.'},
        {id:'negotiate_better',label:'🗣️ Negociar mejor paga y pago bancario (+$55)',effect:{m:55,e:-15,shifts:1,trade:['adm',3],hon:{m:5},bio:'Negociaste mejores condiciones en tu primer relevo laboral.'},reply:'Aceptan tu tarifa por la urgencia y te pagan $55 al cierre.'},
        {id:'ignore',label:'✋ Rechazar y buscar tus propias oportunidades',effect:{ignored:true},reply:'Declinas la oferta; prefieres elegir con calma tu próximo paso.'}
      ]
    },
    client_bulk_buy:{
      id:'client_bulk_buy',kind:'commercial',icon:'🛍️',
      title:'Un cliente quiere comprarte varios productos',
      sender:'Compradora Mireya',
      summary:'Alguien busca comprar un lote rápido para una reunión vecinal y paga en efectivo.',
      detail:'Una clienta te contacta: «Me dijeron que manejas buena mercancía. Necesito surtido para hoy mismo; si me haces buen precio, te compro fijo cada semana.»',
      choices:[
        {id:'sell_fair',label:'🤝 Vender a precio justo y fidelizar clienta (+$50 · +8 Comercio)',effect:{m:50,trade:['com',6],hon:{m:8,g:4},bio:'Cerraste tu primera venta grande y ganaste una clienta recurrente.'},reply:'Cierras la venta por $50 y aseguras una clienta habitual.'},
        {id:'sell_margin',label:'💰 Aprovechar la urgencia y cobrar margen alto (+$75)',effect:{m:75,trade:['com',4],hon:{m:-2,c:3},bio:'Priorizaste margen alto en tu primera gran venta.'},reply:'Cobra $75 al contado, aunque sabes que la clienta comparará precios la próxima vez.'},
        {id:'ignore',label:'📦 Guardar tu mercancía para mejor momento',effect:{ignored:true},reply:'Conservas tu inventario esperando mejores precios.'}
      ]
    },
    transport_request:{
      id:'transport_request',kind:'client_call',icon:'🚖',
      title:'Solicitud de transporte urgente entre distritos',
      sender:'Pasajero Ejecutivo',
      summary:'Solicitan un traslado rápido hacia otro distrito con propina si llegas a tiempo.',
      detail:'Te entra una solicitud directa: «Necesito cruzar hacia el centro sin esperar guagua. Pago $45 y buena propina si evitamos el tapón.»',
      choices:[
        {id:'take_ride',label:'🚗 Tomar la carrera (+$55 · +experiencia de manejo)',effect:{m:55,e:-10,trade:['cond',6],hon:{m:5},bio:'Arrancaste tu jornada con una carrera inter-distrito bien pagada.'},reply:'Conduces con soltura, llegas antes de lo previsto y recibes $55 con propina.'},
        {id:'listen_passenger',label:'👂 Aceptar y prestar atención a la conversación (+$45 + pista)',effect:{m:45,e:-10,trade:['cond',4],clue:'consorcio_routes',bio:'Escuchaste información clave sobre desvíos de carga durante una carrera.'},reply:'Durante el trayecto el pasajero menciona contratos reservados del Consorcio en el Puerto.'},
        {id:'ignore',label:'🛑 Dejar pasar la solicitud',effect:{ignored:true},reply:'Apagas el aviso y te tomas la mañana a tu ritmo.'}
      ]
    },
    inherited_repairs:{
      id:'inherited_repairs',kind:'breakdown',icon:'🏚️',
      title:'La vivienda heredada necesita reparaciones',
      sender:'Inspección del hogar',
      summary:'Al revisar la vivienda que heredaste descubres goteras, cableado viejo y una cerradura floja.',
      detail:'La casa es tuya, pero el tiempo no perdona: el tablero eléctrico chispea y la llave principal falla. Puedes repararlo tú, contratar ayuda o dejarlo para después.',
      choices:[
        {id:'diy_fix',label:'🔧 Repararlo con tus manos (-12 energía · +experiencia)',effect:{e:-12,trade:['const',6],fixHome:true,hon:{g:4},bio:'Reparaste personalmente las averías iniciales de tu vivienda heredada.'},reply:'Aseguras el cableado y ajustas la cerradura. La casa queda habitable y lista.'},
        {id:'hire_pro',label:'💵 Pagar $30 a un técnico local para dejarlo impecable',effect:{m:-30,fixHome:true,hon:{m:4},bio:'Invertiste en poner al día tu vivienda heredada desde el primer día.'},reply:'Un técnico del sector resuelve la instalación en poco tiempo.'},
        {id:'investigate_deed',label:'📄 Revisar papeles viejos de la casa (+pista sobre el Consorcio)',effect:{clue:'consorcio_housing',bio:'Encontraste cartas de presión inmobiliaria del Consorcio entre los papeles heredados.'},reply:'Entre los recibos viejos encuentras ofertas agresivas de compra firmadas por intermediarios del Consorcio.'},
        {id:'ignore',label:'⏳ Posponer los arreglos por ahora',effect:{ignored:true},reply:'Decides resolver las reparaciones cuando tengas más margen.'}
      ]
    },
    pc_repair_request:{
      id:'pc_repair_request',kind:'client_call',icon:'💻',
      title:'Una persona necesita reparar su computadora',
      sender:'Secretaria Magaly',
      summary:'Alguien del sector perdió acceso a su equipo de trabajo y busca quien lo repare hoy.',
      detail:'Te escriben por Cero-Chat: «Mi computadora no arranca y tengo informes del trabajo adentro. Si la recuperas hoy te pago $45.»',
      choices:[
        {id:'repair_pc',label:'💻 Diagnosticar y reparar el equipo (+$45 · +Informática)',effect:{m:45,e:-8,trade:['inf',6],hon:{m:6},rel:['Secretaria Magaly',12],bio:'Reparaste una computadora crítica en tus primeros minutos en la isla.'},reply:'Recuperas el sistema sin perder archivos. Cobras $45 y ganas prestigio técnico.'},
        {id:'inspect_files',label:'🔎 Reparar y notar irregularidades en los archivos (+$40 + pista)',effect:{m:40,e:-8,trade:['inf',5],clue:'consorcio_data',rel:['Sofía, periodista',8],bio:'Al reparar un equipo detectaste discrepancias en facturas del Consorcio.'},reply:'Al verificar los respaldos notas cifras duplicadas ligadas al Consorcio Cero.'},
        {id:'ignore',label:'💤 Dejar el encargo para otro día',effect:{ignored:true},reply:'Respondes que hoy no puedes atender equipos.'}
      ]
    },
    work_first_day_back:{
      id:'work_first_day_back',kind:'workplace',icon:'📋',
      title:'Tu primer día de vuelta tras las vacaciones',
      sender:'Encargado de Turno',
      summary:'Vuelves al trabajo y encuentras cambios en los horarios y una discusión por horas extras.',
      detail:'Al reincorporarte notas que cambiaron el turno sin avisar y varios compañeros están inconformes.',
      choices:[
        {id:'cover_shift',label:'💼 Cumplir el turno y cobrar bono de regreso (+$45)',effect:{m:45,e:-14,shifts:1,hon:{m:5},bio:'Retomaste tu empleo con firmeza tras las vacaciones.'},reply:'Sacas adelante el día y cobras $45 por tu turno.'},
        {id:'stand_with_team',label:'✊ Apoyar el reclamo de tus compañeros (+10 Barrio · +pista)',effect:{e:-8,hon:{g:10,k:-4},clue:'consorcio_labor',bio:'Respaldaste a tus compañeros ante recortes ligados al Consorcio.'},reply:'Tus compañeros te respetan y te cuentan que el recorte viene de una subcontrata del Consorcio.'},
        {id:'ignore',label:'☕ Tomarte el día con calma y observar',effect:{ignored:true},reply:'Observas el ambiente sin tomar partido todavía.'}
      ]
    },
    debt_due_notice:{
      id:'debt_due_notice',kind:'finance',icon:'⚠️',
      title:'Notificación de vencimiento de deuda',
      sender:'Aviso de Cobranza',
      summary:'Recibes un recordatorio formal: tu próximo pago vence pronto y puedes negociar, abonar o ignorar.',
      detail:'El mensaje detalla tu saldo pendiente y ofrece tres salidas: abonar una parte hoy, pedir prórroga negociada o buscar ingresos rápidos antes del vencimiento.',
      choices:[
        {id:'negotiate_ext',label:'🤝 Negociar prórroga de 5 días sin recargo',effect:{extendDebt:5,hon:{m:4},bio:'Negociaste plazo adicional para ordenar tus finanzas sin intereses extra.'},reply:'Consigues cinco días extra de respiro para organizar tus pagos.'},
        {id:'pay_partial',label:'💵 Abonar $20 ahora si tienes saldo para bajar presión',effect:{payDebt:20,hon:{m:5},bio:'Realizaste un abono temprano para reducir tu deuda inicial.'},reply:'Demuestras voluntad de pago y reduces tu saldo pendiente.'},
        {id:'ignore',label:'📁 Archivar el aviso y resolver a tu manera',effect:{ignored:true},reply:'Guardas la notificación. Buscarás capital primero.'}
      ]
    },
    incompatible_offers:{
      id:'incompatible_offers',kind:'social_dilemma',icon:'🔀',
      title:'Dos contactos te ofrecen oportunidades incompatibles',
      sender:'Yeyo y Doña Rosa',
      summary:'A la misma hora, un comerciante te ofrece trabajo legal y un contacto callejero un negocio rápido.',
      detail:'Yeyo te propone mover un lote «sin preguntas» por $75; al mismo tiempo, Doña Rosa necesita apoyo honesto con entregas por $40 y contactos serios.',
      choices:[
        {id:'pick_rosa',label:'🤝 Elegir el trato limpio con Doña Rosa (+$40 · +8 Barrio)',effect:{m:40,e:-10,hon:{g:8,m:6},rel:['Doña Rosa',14],bio:'Elegiste el camino comercial limpio frente a un atajo callejero.'},reply:'Cumples con Rosa, cobras $40 y fortaleces tu reputación en el sector.'},
        {id:'pick_yeyo',label:'🕶️ Elegir la movida rápida de Yeyo (+$75 · +6 Calle)',effect:{m:75,e:-10,hon:{c:6,p:-2},rel:['Yeyo, ambulante',14],bio:'Aceptaste una oportunidad callejera arriesgada en tu primer día.'},reply:'Cierras la vuelta sin incidentes y te embolsas $75 rápidos.'},
        {id:'broker_both',label:'🧠 Conectar a un tercero y cobrar comisión (+$35 · +Comercio)',effect:{m:35,trade:['com',5],hon:{m:5,c:3},bio:'Intermediaste entre dos contactos sin quemar puentes.'},reply:'Quedas bien con ambos y cobras $35 por coordinar.'},
        {id:'ignore',label:'🚶 No aceptar ninguna y mantener independencia',effect:{ignored:true},reply:'Dejas pasar ambas propuestas; prefieres elegir tus propias reglas.'}
      ]
    },
    biz_supplier_delay:{
      id:'biz_supplier_delay',kind:'business',icon:'🚚',
      title:'El proveedor no entrega la mercancía a tiempo',
      sender:'Proveedor Logístico',
      summary:'Tu negocio acaba de abrir y el camión del proveedor quedó retenido en la ruta.',
      detail:'Te avisan que el despacho llegará tarde por controles en el puerto. Tienes clientes esperando.',
      choices:[
        {id:'source_local',label:'🛒 Comprar reposición local rápida (-$20 · +10 Comercio)',effect:{m:-20,bizStock:15,hon:{m:10},bio:'Resolviste un retraso de proveedor comprando a comerciantes locales.'},reply:'Sostienes las ventas del día y los clientes valoran que no cerraste.'},
        {id:'investigate_port',label:'⚓ Investigar el retraso en el Puerto (+pista Consorcio)',effect:{clue:'consorcio_port',hon:{m:5},bio:'Investigaste por qué el Consorcio retiene mercancía de pequeños negocios.'},reply:'Confirmas que los contenedores de pequeños negocios esperan mientras pasan los del Consorcio.'},
        {id:'discount_day',label:'🏷️ Liquidar inventario actual con ofertas (+$45 caja)',effect:{m:45,trade:['com',4],hon:{m:4},bio:'Convertiste un retraso de proveedor en una jornada promocional rentable.'},reply:'Vendes lo disponible con ingenio y mantienes flujo de caja.'},
        {id:'ignore',label:'⏳ Esperar la entrega sin gastar extra',effect:{ignored:true},reply:'Mantienes calma y abres con el stock existente.'}
      ]
    },
    friendly_boxing_invite:{
      id:'friendly_boxing_invite',kind:'event_invite',icon:'🥊',
      title:'Invitación a un combate amistoso de boxeo',
      sender:'Instructor Leo',
      summary:'Organizan un combate de exhibición en la zona con bolsa para el ganador y buen ambiente.',
      detail:'Instructor Leo te escribe: «Falta un retador para el amistoso de hoy. Hay $50 en juego y mucha gente mirando, ¿te animas?»',
      choices:[
        {id:'fight_match',label:'🥊 Subir al ring y competir (+$50 · +Fuerza · -15 energía)',effect:{m:50,e:-15,apt:['str',2],hon:{g:8,c:4},rel:['Instructor Leo',15],bio:'Aceptaste un combate amistoso de boxeo en tu primer día en la isla.'},reply:'Das un gran espectáculo, ganas el aplauso del público y te llevas $50.'},
        {id:'coach_corner',label:'🩹 Asistir en la esquina y hacer contactos (+$25 · +Social)',effect:{m:25,apt:['soc',2],hon:{g:6},rel:['Instructor Leo',10],bio:'Participaste en un evento deportivo local fortaleciendo tu red social.'},reply:'Conoces gente de varios distritos y cobras $25 por apoyar la organización.'},
        {id:'ignore',label:'🏃 Entrenar por tu cuenta y pasar del combate',effect:{ignored:true},reply:'Agradeces la invitación pero sigues tu propio entrenamiento.'}
      ]
    },
    moto_breakdown_rain:{
      id:'moto_breakdown_rain',kind:'breakdown',icon:'🌧️',
      title:'Llovizna repentina y fallo en el vehículo',
      sender:'Alerta de Vehículo',
      summary:'Empieza a chispear y notas un tirón en el motor que conviene revisar antes de que empeore.',
      detail:'El encendido falla justo cuando caen las primeras gotas. Puedes ajustarlo tú mismo, buscar un taller cercano o arriesgarte a rodar así.',
      choices:[
        {id:'fix_self',label:'🔧 Ajustarlo en la acera (-8 energía · +Mecánica)',effect:{e:-8,trade:['mec',5],fixVeh:true,bio:'Solucionaste una avería bajo la lluvia sin depender de nadie.'},reply:'Limpias la bujía y ajustas los emisores; el vehículo responde al instante.'},
        {id:'call_mechanic',label:'🛠️ Pedir revisión rápida (-$15 · motor al 100%)',effect:{m:-15,fixVeh:true,rel:['Chino, mecánico',8],bio:'Dejaste tu vehículo a punto desde el inicio.'},reply:'Un mecánico cercano te resuelve el fallo en minutos.'},
        {id:'ignore',label:'🌧️ Seguir rodando con cuidado',effect:{ignored:true},reply:'Decides manejar suave y revisarlo más adelante.'}
      ]
    },
    commercial_opportunity:{
      id:'commercial_opportunity',kind:'commercial',icon:'💡',
      title:'Oportunidad comercial inesperada',
      sender:'Aviso de Mercado',
      summary:'Un lote de productos locales está a mitad de precio por cambio de turno en el muelle.',
      detail:'Si inviertes un pequeño capital ahora puedes revender con buen margen o intercambiarlo con vecinos.',
      choices:[
        {id:'flip_lot',label:'💵 Invertir $20 y revender rápido (+$45 neto)',effect:{m:45,trade:['com',5],hon:{m:6},bio:'Aprovechaste una oportunidad comercial relámpago al comenzar.'},reply:'Compras y colocas el lote en la misma mañana con +$45 de ganancia neta.'},
        {id:'share_deal',label:'🤝 Compartir el dato con comerciantes (+10 Comercio)',effect:{hon:{m:10,g:4},rel:['Doña Rosa',10],bio:'Compartiste una oportunidad de mercado y ganaste aliados comerciales.'},reply:'Los comerciantes recuerdan tu gesto cuando necesites proveedores.'},
        {id:'ignore',label:'👀 Dejar pasar la oferta',effect:{ignored:true},reply:'Prefieres conservar tu liquidez por ahora.'}
      ]
    },
    friend_activity:{
      id:'friend_activity',kind:'social',icon:'☕',
      title:'Un amigo propone ponerse al día con un café',
      sender:'Conocido del sector',
      summary:'Un viejo conocido te invita a conversar sobre cómo está cambiando la isla.',
      detail:'Te escriben temprano: «Ven a tomarte un café tranquilo, te cuento qué negocios están contratando y qué sectores se están moviendo.»',
      choices:[
        {id:'go_coffee',label:'☕ Aceptar el café y ponerte al día (+10 energía · +Social)',effect:{e:10,apt:['soc',1],hon:{g:5},bio:'Comenzaste tu etapa en la isla poniéndote al día con un contacto cercano.'},reply:'Pasas un rato ameno y te llevas buenos datos sobre oportunidades en la isla.'},
        {id:'ask_leads',label:'🔎 Preguntar por los movimientos del Consorcio (+pista)',effect:{e:5,clue:'consorcio_rumor',bio:'Recogiste tus primeras pistas sobre el Consorcio en una charla informal.'},reply:'Tu conocido baja la voz y te explica cómo el Consorcio presiona comercios y servicios.'},
        {id:'ignore',label:'👋 Agradecer y quedar para otro día',effect:{ignored:true},reply:'Le prometes pasar luego y sigues tu camino.'}
      ]
    },
    event_invitation:{
      id:'event_invitation',kind:'event_invite',icon:'🎉',
      title:'Invitación a una reunión local',
      sender:'Camila, hotel',
      summary:'Hay un encuentro de residentes, emprendedores y visitantes esta tarde.',
      detail:'Una invitación abierta llega a tu teléfono: buena ocasión para hacer contactos o descubrir nuevas oportunidades.',
      choices:[
        {id:'attend_network',label:'🤝 Asistir y ampliar tu red (+10 Comercio · +Social)',effect:{apt:['soc',2],hon:{m:8,g:4},rel:['Camila, hotel',10],bio:'Asististe a un encuentro local y abriste contactos en la isla.'},reply:'Sales del encuentro con varios contactos útiles y buena visibilidad.'},
        {id:'ignore',label:'🚶 Preferir un día tranquilo',effect:{ignored:true},reply:'Guardas la invitación sin compromiso.'}
      ]
    },
    unexpected_news:{
      id:'unexpected_news',kind:'news',icon:'📰',
      title:'Noticia inesperada en Diario Cero',
      sender:'Diario Cero',
      summary:'Un anuncio sobre tarifas y reordenamiento urbano sacude la conversación en tu distrito.',
      detail:'Diario Cero publica un boletín de última hora sobre ajustes del Consorcio Cero en servicios y alquileres. Los vecinos debaten qué hacer.',
      choices:[
        {id:'investigate_news',label:'🔎 Investigar cómo afecta a tu distrito (+pista)',effect:{clue:'consorcio_news',hon:{g:4},bio:'Seguiste de cerca una noticia clave sobre el Consorcio en tu primer día.'},reply:'Anotas detalles clave que te servirán si decides seguir la trama del Consorcio.'},
        {id:'discuss_neighbors',label:'💬 Conversar con la gente del sector (+6 Barrio)',effect:{hon:{g:6},apt:['soc',1],bio:'Te integraste al pulso vecinal comentando las noticias del día.'},reply:'Escuchas distintas posturas y te ubicas rápido en la dinámica del lugar.'},
        {id:'ignore',label:'📱 Cerrar la noticia y seguir lo tuyo',effect:{ignored:true},reply:'No dejas que los titulares dicten tu mañana.'}
      ]
    },
    daily_emergency:{
      id:'daily_emergency',kind:'emergency',icon:'⚡',
      title:'Emergencia cotidiana en el sector',
      sender:'Alerta Vecinal',
      summary:'Una fluctuación eléctrica o fuga menor complica la mañana en la cuadra.',
      detail:'Varios locales reportan un bajón de voltaje repentino. Puedes colaborar, aprovechar para ofrecer ayuda técnica o simplemente seguir tu ruta.',
      choices:[
        {id:'help_stabilize',label:'⚡ Ayudar a estabilizar la situación (+$30 · +8 Barrio)',effect:{m:30,e:-10,trade:['elec',4],hon:{g:8},bio:'Ayudaste a resolver una emergencia cotidiana al comenzar tu partida.'},reply:'Entre varios resuelven el percance y te agradecen con $30.'},
        {id:'ignore',label:'🚶 Dejar que las cuadrillas se encarguen',effect:{ignored:true},reply:'Sigues tu camino sin complicarte.'}
      ]
    },
    neighbor_help:{
      id:'neighbor_help',kind:'neighbor_help',icon:'🤝',
      title:'Una vecina te pide un favor rápido',
      sender:'Vecina del sector',
      summary:'Alguien necesita ayuda con un recado sencillo cerca de tu zona.',
      detail:'Una vecina carga bolsas pesadas y te pide si puedes echarle una mano hasta la esquina.',
      choices:[
        {id:'help_carry',label:'🤝 Ayudarla con gusto (+8 Barrio · +comida casera)',effect:{e:-5,item:'empanada_casera',hon:{g:8},bio:'Empezaste con buen pie ayudando a una vecina.'},reply:'Te agradece con una empanada casera recién hecha y una sonrisa.'},
        {id:'ignore',label:'👋 Seguir con tus pendientes',effect:{ignored:true},reply:'Sigues tu paso sin obligación alguna.'}
      ]
    },
    cruces_hook:{
      id:'cruces_hook',kind:'cruces',icon:'🧭',
      title:'Un encuentro inesperado de Cruces de Cero',
      sender:'Pulso de la Isla',
      summary:'A pocos metros notas un personaje singular de la isla en medio de una situación peculiar.',
      detail:'Algo fuera de lo común ocurre cerca de ti: un cruce espontáneo con uno de los habitantes más memorables de Isla Cero.',
      choices:[
        {id:'approach_cruce',label:'🧭 Acercarte a conversar y descubrir su historia (+Social)',effect:{apt:['soc',1],hon:{g:5},triggerCruce:true,bio:'Te topaste con una historia de Cruces de Cero en tus primeros minutos.'},reply:'Te acercas a conocer al personaje y abres un nuevo hilo en Cruces de Cero.'},
        {id:'ignore',label:'🚶 Observar de lejos y continuar',effect:{ignored:true},reply:'Tomas nota del lugar para pasar después si te provoca.'}
      ]
    },
    quiet_morning:{
      id:'quiet_morning',kind:'quiet',icon:'☀️',
      title:'Mañana tranquila sin obligaciones',
      sender:'Tu Diario',
      summary:'Despiertas a tu ritmo en Isla Cero. Nadie te persigue ni te exige nada hoy.',
      detail:'El sol entra suave, tienes el día entero por delante. Puedes preparar un café, recorrer el distrito, revisar oportunidades o improvisar tu propio camino.',
      choices:[
        {id:'enjoy_coffee',label:'☕ Empezar con calma (+10 energía)',effect:{e:10,bio:'Empezaste tu nueva vida en Isla Cero con serenidad y libertad.'},reply:'Te tomas unos minutos para respirar y planear tu día a tu manera.'},
        {id:'explore_out',label:'🗺️ Salir a reconocer el vecindario (+Social)',effect:{apt:['soc',1],bio:'Saliste a explorar tu distrito sin prisas ni obligaciones.'},reply:'Sales a caminar con total libertad para descubrir lo que ofrece tu zona.'},
        {id:'ignore',label:'✨ Cerrar y vivir el día libremente',effect:{ignored:true},reply:'La isla es tuya.'}
      ]
    }
  };

  // ==================== RESOLUCIÓN DE TRAYECTORIA ====================
  function findTrajectory(idOrLegacy){
    if(!idOrLegacy)return null;
    return TRAJECTORIES.find(t=>t.id===idOrLegacy||t.legacyId===idOrLegacy)||null;
  }

  function listTrajectories(){
    return TRAJECTORIES.map(t=>({
      id:t.id,legacyId:t.legacyId,icon:t.icon,name:t.name,desc:t.desc,
      perspective:t.perspective,variantCount:t.variants.length
    }));
  }

  // ==================== PLANIFICACIÓN COHERENTE (PURA, DETERMINISTA) ====================
  function generateLifePlan(options={}){
    const mode=START_MODES[options.mode]?options.mode:'random';
    const seed=hashSeed(options.seed!=null?options.seed:randomSeed());
    const rng=createRng(seed);

    let trajectory=null;
    if(mode==='from_zero'){
      trajectory=findTrajectory(options.trajectoryId)||rng.pick([
        findTrajectory('recien_llegado'),
        findTrajectory('mecanico'),
        findTrajectory('comerciante'),
        findTrajectory('deportista'),
        findTrajectory('buscavidas')
      ]);
    }else if(mode==='custom'&&options.trajectoryId){
      trajectory=findTrajectory(options.trajectoryId)||rng.pick(TRAJECTORIES);
    }else{
      trajectory=rng.pick(TRAJECTORIES);
    }

    const variant=options.variantId
      ?(trajectory.variants.find(v=>v.id===options.variantId)||rng.weighted(trajectory.variants))
      :rng.weighted(trajectory.variants);

    // Ajustes según modo y preferencias personalizadas
    let cash=rng.int(variant.cash[0],variant.cash[1]);
    let bankTotal=rng.int(variant.bank[0],variant.bank[1]);
    let housing=options.housing&&options.housing!=='auto'?options.housing:variant.housing;
    let vehicle=options.vehicle&&options.vehicle!=='auto'?options.vehicle:variant.vehicle;
    let job=options.job&&options.job!=='auto'?options.job:variant.job;
    let biz=variant.biz?Object.assign({},variant.biz):null;
    let debtKind=options.debt&&options.debt!=='auto'?options.debt:variant.debt;
    let district=options.district&&options.district!=='auto'?options.district:rng.pick(variant.districts||['barrio']);

    if(mode==='from_zero'){
      cash=rng.int(12,32);
      bankTotal=0;
      housing='none';
      vehicle='none';
      job='none';
      biz=null;
      debtKind='none';
      district=options.district&&options.district!=='auto'
        ?options.district
        :rng.pick(['puerto','barrio','centro_norte','ensanche_sur','playa','valle_verde']);
    }

    // Validación de coherencia: eliminar contradicciones imposibles
    // 1. Si no tiene negocio, job no puede ser 'self_biz'
    if(job==='self_biz'&&!biz){
      biz={type:'ventorrillo',name:'Puesto Local'};
    }
    if(biz&&job!=='self_biz'){
      job='self_biz';
    }
    // 2. Si tiene vivienda en un distrito específico, alinear distrito para coherencia física
    const housingDistrictMap={
      own_barrio:'barrio',own_barrio_worn:'barrio',rent_cuarto:'barrio',rent_pension:'barrio',borrowed_carmen:'barrio',
      own_apto:'ciudad',own_apto_worn:'ciudad',rent_apto:'ciudad',
      own_lomas:'lomas_oeste',rent_lomas:'lomas_oeste',
      own_ensanche:'ensanche_sur',rent_ensanche:'ensanche_sur',
      hotel:'playa'
    };
    if(housingDistrictMap[housing]&&!(options.district&&options.district!=='auto')){
      district=housingDistrictMap[housing];
    }
    // 3. Si el usuario eligió explícitamente un distrito incompatible con la vivienda heredada/alquilada del preset, adaptar vivienda al distrito elegido
    if(options.district&&options.district!=='auto'&&housingDistrictMap[housing]&&housingDistrictMap[housing]!==district){
      if(district==='ciudad')housing=housing.startsWith('own_')?'own_apto':'rent_apto';
      else if(district==='lomas_oeste')housing=housing.startsWith('own_')?'own_lomas':'rent_lomas';
      else if(district==='ensanche_sur')housing=housing.startsWith('own_')?'own_ensanche':'rent_ensanche';
      else if(district==='playa')housing='hotel';
      else if(district==='barrio')housing=housing.startsWith('own_')?'own_barrio':'rent_cuarto';
      else housing='none';
    }
    // 4. Si tiene cuenta bancaria o deuda bancaria, abrir cuenta y emitir cédula
    const hasBank=bankTotal>0||debtKind==='legal_small'||debtKind==='legal_medium'||debtKind==='legal_due';
    const bankChoice=rng.chance(0.55)?'cero':'coop';
    const banks={cero:0,coop:0};
    if(bankTotal>0)banks[bankChoice]=bankTotal;
    const bankAccounts={cero:hasBank&&bankChoice==='cero'?1:0,coop:hasBank&&bankChoice==='coop'?1:0};
    const idDoc=(hasBank||job!=='none'||!!biz||housing.startsWith('own_')||vehicle!=='none')?1:(rng.chance(0.45)?1:0);
    const lic=(vehicle==='moto'||vehicle==='car'||vehicle==='car_borrowed')?1:(trajectory.id==='chofer'?1:0);

    // 5. Deudas coherentes (NUNCA deuda automática a Mikey por defecto)
    let debtSpec={kind:'none',amount:0,lender:'',dueDay:0,offerId:''};
    if(debtKind==='barrio_mikey'){
      debtSpec={kind:'barrio_mikey',amount:rng.int(120,200),lender:'Mikey',dueDay:5,offerId:'barrio_mikey'};
    }else if(debtKind==='legal_small'){
      debtSpec={kind:'legal',amount:rng.int(160,260),lender:'Cooperativa del Sur',bank:'coop',dueDay:rng.int(8,12),offerId:'coop_micro'};
    }else if(debtKind==='legal_medium'||debtKind==='legal_due'){
      debtSpec={kind:'legal',amount:rng.int(320,520),lender:'Banco de Cero',bank:'cero',dueDay:debtKind==='legal_due'?rng.int(3,5):rng.int(10,14),offerId:'banco_personal'};
    }

    // 6. Elegir punto de aparición físico coherente
    let spawnId=variant.spawnOverride&&mode!=='from_zero'?variant.spawnOverride:null;
    if(!spawnId){
      if(housing==='own_barrio'||housing==='own_barrio_worn')spawnId='casa_barrio';
      else if(housing==='rent_cuarto')spawnId='cuarto_p2';
      else if(housing==='rent_pension')spawnId='pension_palma_p2';
      else if(housing==='borrowed_carmen')spawnId='casa_carmen';
      else if(housing==='own_apto'||housing==='own_apto_worn'||housing==='rent_apto')spawnId='apto_ciudad';
      else if(housing==='own_lomas'||housing==='rent_lomas')spawnId='lomas_home';
      else if(housing==='own_ensanche'||housing==='rent_ensanche')spawnId='ensanche_apto';
      else if(housing==='hotel')spawnId='hotel_playa';
      else{
        const distFallback={
          barrio:'parada_barrio',
          ciudad:'plaza_ciudad',
          puerto:'puerto_muelle',
          playa:'malecon_playa',
          centro_norte:'terminal_norte',
          bahia_norte:'bahia_muelle',
          valle_verde:'valle_plaza',
          parque_ind_sur:'taller_ind_sur',
          lomas_oeste:'lomas_home',
          ensanche_sur:'ensanche_apto'
        };
        spawnId=distFallback[district]||'puerto_muelle';
      }
    }
    const spawn=SPAWN_CATALOG[spawnId]||SPAWN_CATALOG.puerto_muelle;
    // Asegurar que el distrito del plan coincida con el spawn elegido
    district=spawn.dist;

    // 7. Elegir primer acontecimiento compatible con la vida generada
    const rawPool=mode==='from_zero'
      ?['merchant_urgent_help','temp_job_offer','neighbor_help','cruces_hook','unexpected_news']
      :(variant.openingPool&&variant.openingPool.length?variant.openingPool:['quiet_morning']);
    const compatiblePool=rawPool.filter(evId=>{
      if(evId==='debt_due_notice'&&debtSpec.kind==='none')return false;
      if(evId==='moto_breakdown_rain'&&vehicle==='none')return false;
      if(evId==='biz_supplier_delay'&&!biz)return false;
      if(evId==='inherited_repairs'&&!(housing==='own_barrio_worn'||housing==='own_apto_worn'))return false;
      if(evId==='work_first_day_back'&&job==='none')return false;
      return !!OPENING_EVENTS[evId];
    });
    const openingEventId=rng.pick(compatiblePool.length?compatiblePool:['quiet_morning','neighbor_help','unexpected_news']);

    // 8. Hora de inicio y estado de salud/necesidades coherente
    const startMinute=rng.int(420,570); // 07:00 - 09:30
    const health={
      h:rng.int(72,92),
      thirst:rng.int(78,98),
      e:rng.int(74,95),
      y:rng.int(74,96),
      hp:trajectory.id==='deportista'?100:rng.int(92,100)
    };

    // 9. Conocimiento previo de la isla (distritos explorados)
    const explored={[district]:1};
    if(trajectory.id==='chofer'||trajectory.id==='buscavidas'||trajectory.id==='comerciante'){
      explored.barrio=1;explored.ciudad=1;explored.puerto=1;
    }

    // 10. Habilidades con variación controlada por semilla
    const skills={};
    Object.entries(trajectory.skills||{}).forEach(([k,v])=>{
      const scale=mode==='from_zero'?0.55:1;
      skills[k]=Math.max(4,Math.round(v*scale)+rng.int(-3,5));
    });
    const apt={};
    Object.entries(trajectory.apt||{}).forEach(([k,v])=>{
      apt[k]=Math.max(10,v+(mode==='from_zero'?0:rng.int(0,2)));
    });

    const items=mode==='from_zero'
      ?['agua']
      :Array.from(new Set([...(variant.items||['agua'])]));

    const contacts=mode==='from_zero'
      ?[]
      :(variant.contacts||[]).map(([n,v])=>[n,v+rng.int(-2,4)]);

    const perspective=CAMPAIGN_PERSPECTIVES[trajectory.perspective]||CAMPAIGN_PERSPECTIVES.resident;

    return {
      version:VERSION,
      seed,
      mode,
      trajectoryId:trajectory.id,
      trajectoryName:trajectory.name,
      trajectoryIcon:trajectory.icon,
      variantId:variant.id,
      variantLabel:mode==='from_zero'?`Desde cero · ${trajectory.name}`:variant.label,
      district,
      spawnId:spawn.id,
      spawn,
      housing,
      vehicle,
      job,
      biz,
      cash,
      banks,
      bankAccounts,
      debt:debtSpec,
      idDoc,
      lic,
      bag:mode==='from_zero'?'':(variant.bag||''),
      items,
      skills,
      apt,
      upgrades:trajectory.upgrades||{},
      knowledge:mode==='from_zero'?[]:[...(trajectory.knowledge||[])],
      edu:mode==='from_zero'?null:(trajectory.edu||null),
      contacts,
      explored,
      health,
      startMinute,
      aspirations:[...(trajectory.aspirations||['survival.week'])],
      perspectiveId:perspective.id,
      perspective,
      openingEventId,
      openingEvent:OPENING_EVENTS[openingEventId]
    };
  }

  // ==================== VERIFICACIÓN ESPACIAL DE APARICIÓN ====================
  function isPointBlocked(x,z){
    if(typeof CO!=='undefined'&&Array.isArray(CO)){
      for(const c of CO){
        if(!c)continue;
        if(x>=c.x0-0.35&&x<=c.x1+0.35&&z>=c.z0-0.35&&z<=c.z1+0.35)return true;
      }
    }
    if(typeof B!=='undefined'&&Array.isArray(B)){
      for(const b of B){
        if(!b||b.openAir)continue;
        const hw=(b.w||4)/2+0.35,hd=(b.d||4)/2+0.35;
        if(Math.abs(x-b.x)<hw&&Math.abs(z-b.z)<hd)return true;
      }
    }
    return false;
  }

  function findAccessiblePoint(targetX,targetZ){
    if(!isPointBlocked(targetX,targetZ))return {x:targetX,z:targetZ,adjusted:false};
    const radii=[1.5,3,4.5,6,8,11];
    for(const r of radii){
      for(let a=0;a<12;a++){
        const ang=(a/12)*Math.PI*2;
        const nx=Math.round((targetX+Math.cos(ang)*r)*10)/10;
        const nz=Math.round((targetZ+Math.sin(ang)*r)*10)/10;
        if(!isPointBlocked(nx,nz))return {x:nx,z:nz,adjusted:true};
      }
    }
    return {x:targetX,z:targetZ,adjusted:false};
  }

  // ==================== APLICACIÓN AL ESTADO REAL DEL JUEGO ====================
  function applyHousing(plan){
    const h=plan.housing;
    S.rent=0;
    S.home={ownBarrio:0,ownApto:0,aptoRent:0};
    if(!S.worldExp)S.worldExp={inited:0,version:2,mapZoom:2,explored:{},homes:{lomasRent:0,lomasOwn:0,ensancheRent:0,ensancheOwn:0}};
    if(!S.worldExp.homes)S.worldExp.homes={lomasRent:0,lomasOwn:0,ensancheRent:0,ensancheOwn:0};
    S.worldExp.homes.lomasRent=0;S.worldExp.homes.lomasOwn=0;
    S.worldExp.homes.ensancheRent=0;S.worldExp.homes.ensancheOwn=0;

    if(h==='rent_cuarto'||h==='rent_pension'){
      S.rent=S.d+6;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='own_barrio'||h==='own_barrio_worn'){
      S.home.ownBarrio=1;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='own_apto'||h==='own_apto_worn'){
      S.home.ownApto=1;
      S.util.luz='legal';S.util.agua='legal';S.util.net='basico';
    }else if(h==='rent_apto'){
      S.home.aptoRent=S.d+6;
      S.util.luz='legal';S.util.agua='legal';S.util.net='basico';
    }else if(h==='own_lomas'){
      S.worldExp.homes.lomasOwn=1;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='rent_lomas'){
      S.worldExp.homes.lomasRent=S.d+6;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='own_ensanche'){
      S.worldExp.homes.ensancheOwn=1;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='rent_ensanche'){
      S.worldExp.homes.ensancheRent=S.d+6;
      S.util.luz='legal';S.util.agua='legal';
    }else if(h==='borrowed_carmen'){
      if(typeof addR==='function')addR('Vecina Carmen',18);
      else S.rel['Vecina Carmen']=Math.max(S.rel['Vecina Carmen']||0,18);
    }

    if(typeof HOME!=='undefined'&&typeof HOME.ensure==='function'){
      const hs=HOME.ensure();
      const setPropIssue=(propId)=>{
        const pr=hs&&hs.props&&hs.props[propId];
        if(!pr)return;
        pr.issues=pr.issues||[];
        if(!pr.issues.some(i=>i&&i.id==='inherited_wear')){
          pr.issues.push({id:'inherited_wear',n:'Cableado y cerradura deteriorados',sev:'media',cost:30});
        }
        pr.cleanliness=Math.min(pr.cleanliness??100,55);
      };
      if(h==='own_barrio_worn')setPropIssue('casa_barrio');
      if(h==='own_apto_worn')setPropIssue('apto_ciudad');
    }
  }

  function applyVehicle(plan,spawnExt){
    S.moto=0;S.fuel=0;S.car=0;S.fuel2=0;
    const vx=(spawnExt?spawnExt.x:0)+2.5;
    const vz=(spawnExt?spawnExt.z:6)+1.5;
    if(plan.vehicle==='moto'){
      S.moto=1;S.fuel=78;
      S.vs.moto=Object.assign({eng:82,tir:84,oil:78,col:'#2b2d42',turbo:0,alarm:0,glp:0,trunk:['parche'],glove:[]},S.vs.moto||{});
      if(typeof spawnMoto==='function')try{spawnMoto()}catch(e){}
      if(typeof VH!=='undefined'&&Array.isArray(VH)){
        const m=VH.find(v=>v&&v.t==='moto');
        if(m){m.x=vx;m.z=vz;}
      }
      S.vehPos=S.vehPos||{};S.vehPos.moto={x:vx,z:vz,ax:'x',dir:1};
    }else if(plan.vehicle==='car'||plan.vehicle==='car_borrowed'){
      S.car=1;S.fuel2=82;
      S.vs.car=Object.assign({eng:86,tir:86,oil:82,col:'#8ecae6',turbo:0,alarm:0,glp:0,trunk:['bidon','parche'],glove:['papeles']},S.vs.car||{});
      if(plan.vehicle==='car_borrowed')S.st.borrowedCar=1;
      if(typeof spawnCar==='function')try{spawnCar()}catch(e){}
      if(typeof VH!=='undefined'&&Array.isArray(VH)){
        const c=VH.find(v=>v&&v.t==='car');
        if(c){c.x=vx;c.z=vz;}
      }
      S.vehPos=S.vehPos||{};S.vehPos.car={x:vx,z:vz,ax:'x',dir:1};
    }
    if(typeof VEH_WORLD!=='undefined'&&typeof VEH_WORLD.ensure==='function'){
      try{
        const vw=VEH_WORLD.ensure();
        if(plan.vehicle==='moto'&&vw&&vw.units&&vw.units.player_moto){
          vw.units.player_moto.x=vx;vw.units.player_moto.z=vz;vw.units.player_moto.dist=plan.district;
        }
        if((plan.vehicle==='car'||plan.vehicle==='car_borrowed')&&vw&&vw.units&&vw.units.player_car){
          vw.units.player_car.x=vx;vw.units.player_car.z=vz;vw.units.player_car.dist=plan.district;
          if(plan.vehicle==='car_borrowed')vw.units.player_car.borrowed=true;
        }
      }catch(e){}
    }
  }

  function applyJobAndBusiness(plan){
    S.job=0;
    S.st=S.st||{};
    delete S.st.jobEmployer;
    delete S.st.jobRole;
    if(plan.job==='taller'){
      S.job=1;
      S.st.jobEmployer='wb_taller';
      S.st.jobRole='Mecánico / Operario';
      S.jobTrack=Object.assign({lastWorkDay:S.d,hiredDay:1,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});
    }else if(plan.job==='taller_sur'){
      S.job=1;
      S.st.jobEmployer='wb_taller_sur';
      S.st.jobRole='Técnico Industrial';
      S.jobTrack=Object.assign({lastWorkDay:S.d,hiredDay:1,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});
    }

    if(plan.biz){
      S.biz={type:plan.biz.type,stock:24,emp:0,cash:45,taxDue:0,protPaid:0,protRefused:0};
      if(typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.ensure==='function'){
        try{
          const be=BIZ_ECO.ensure();
          const bizId=`init_biz_${plan.seed}`;
          if(typeof BIZ_ECO.createBusinessRecord==='function'){
            const rec=BIZ_ECO.createBusinessRecord(bizId,plan.biz.type,plan.biz.name,'Jugador',plan.district,true);
            if(rec){
              rec.status='open';
              rec.cash=45;
              rec.invStored=24;
              rec.invDisplayed=12;
              be.businesses[bizId]=rec;
              S.st.initialBizId=bizId;
            }
          }else if(be&&be.businesses){
            be.businesses[bizId]={
              id:bizId,type:plan.biz.type,name:plan.biz.name,owner:'Jugador',
              dist:plan.district,status:'open',foundedD:1,cash:45,invStored:24,invDisplayed:12
            };
            S.st.initialBizId=bizId;
          }
        }catch(e){}
      }
    }
  }

  function applyDebt(plan){
    S.debt=0;
    if(S.phys&&Array.isArray(S.phys.loans))S.phys.loans=[];
    if(!plan.debt||plan.debt.kind==='none')return;
    if(plan.debt.kind==='barrio_mikey'){
      S.debt=plan.debt.amount;
    }else if(plan.debt.kind==='legal'){
      if(!S.phys)S.phys={loans:[],creditScore:620,nextSeq:1};
      if(!Array.isArray(S.phys.loans))S.phys.loans=[];
      S.phys.loans.push({
        id:`init_loan_${plan.seed}`,
        offerId:plan.debt.offerId||'banco_personal',
        kind:'legal',
        lender:plan.debt.lender||'Banco de Cero',
        bank:plan.debt.bank||'cero',
        principal:plan.debt.amount,
        totalDue:plan.debt.amount,
        remaining:plan.debt.amount,
        takenDay:1,
        dueDay:plan.debt.dueDay||10,
        status:'activo',
        lateDays:0
      });
    }
  }

  function applySpawn(plan){
    const sp=plan.spawn||SPAWN_CATALOG.puerto_muelle;
    const safeExt=findAccessiblePoint(sp.ext.x,sp.ext.z);
    let usedFloor=null;
    const canEnterFloor=sp.floorId
      &&typeof FLOORS!=='undefined'&&FLOORS[sp.floorId]
      &&typeof enterFloor==='function'
      &&(sp.kind!=='public'&&sp.kind!=='port'&&sp.kind!=='station'&&sp.kind!=='workplace');

    if(typeof pl!=='undefined'&&pl){
      pl.x=safeExt.x;
      pl.z=safeExt.z;
    }
    if(typeof inBld!=='undefined')inBld=null;
    if(typeof upFloor!=='undefined')upFloor=null;
    if(typeof retPos!=='undefined'&&retPos){retPos.x=safeExt.x;retPos.z=safeExt.z;}

    if(canEnterFloor){
      try{
        enterFloor(sp.floorId,true);
        usedFloor=sp.floorId;
      }catch(e){
        usedFloor=null;
      }
    }

    const activeDist=typeof distAt==='function'?distAt(safeExt.x,safeExt.z):sp.dist;
    if(typeof curDist!=='undefined')curDist=activeDist||sp.dist;
    S.playerPos={
      x:typeof pl!=='undefined'&&pl?pl.x:safeExt.x,
      z:typeof pl!=='undefined'&&pl?pl.z:safeExt.z,
      fx:1,fm:'f',facingYaw:0,spriteView:'f',
      dist:sp.dist,
      upFloorId:usedFloor||null,
      retPos:{x:safeExt.x,z:safeExt.z},
      ridingType:null,
      day:S.d||1,
      min:S.t||plan.startMinute
    };
    return {ext:safeExt,floorId:usedFloor,dist:sp.dist,accessible:true};
  }

  function applySystemsIntegration(plan,spawnResult){
    // 1. HUELLA
    if(typeof HUELLA!=='undefined'&&typeof HUELLA.ensure==='function'){
      const h=HUELLA.ensure();
      Object.keys(h.trades||{}).forEach(k=>{h.trades[k]=plan.skills[k]||0;});
      Object.keys(h.apt||{}).forEach(k=>{h.apt[k]=plan.apt[k]||10;});
      if(plan.upgrades&&h.upgrades){
        Object.entries(plan.upgrades).forEach(([k,v])=>{h.upgrades[k]=Math.max(h.upgrades[k]||0,v);});
      }
      if(!h.know)h.know={};
      (plan.knowledge||[]).forEach(k=>{
        if(typeof KNOW_INFO==='undefined'||KNOW_INFO[k]){
          h.know[k]=1;
          if(typeof HUELLA.record==='function')HUELLA.record(`Origen (${plan.trajectoryName}): ${typeof KNOW_INFO!=='undefined'&&KNOW_INFO[k]?KNOW_INFO[k]:k}`);
        }
      });
    }

    // 2. EDU
    if(typeof EDU!=='undefined'&&typeof EDU.ensure==='function'){
      const edu=EDU.ensure();
      Object.entries(plan.skills||{}).forEach(([tr,val])=>{
        if(val>=18)edu.workExp[tr]=Math.max(edu.workExp[tr]||0,Math.floor(val/6));
      });
      if(plan.edu){
        edu.lvl=Math.max(edu.lvl||0,plan.edu.lvl||0);
        if(plan.edu.basic)edu.basic=1;
        Object.entries(plan.edu.certs||{}).forEach(([c,t])=>{edu.certs[c]=Math.max(edu.certs[c]||0,t);});
        (plan.edu.courses||[]).forEach(course=>{
          edu.theory[course.subject]=Math.max(edu.theory[course.subject]||0,course.theory||35);
          if(!edu.transcript.some(r=>r.code===course.code)){
            edu.transcript.push({code:course.code,id:course.id,title:course.title,inst:course.inst,day:1,grade:course.grade,verified:true,origin:plan.trajectoryId});
          }
        });
      }
    }

    // 3. Contactos en LIFE y NPC_MIND
    (plan.contacts||[]).forEach(([npcName,aff])=>{
      if(typeof addR==='function')addR(npcName,aff);
      else S.rel[npcName]=(S.rel[npcName]||0)+aff;
      if(S.met)S.met[npcName]=1;
      if(aff>=22&&S.social&&Array.isArray(S.social.allies)&&!S.social.allies.includes(npcName)){
        S.social.allies.push(npcName);
      }
      if(typeof LIFE!=='undefined'&&typeof LIFE.addMemory==='function'){
        try{LIFE.addMemory('origin_bond',['Jugador',npcName],`Conocido previo (${plan.trajectoryName})`,0.6,'positivo',[npcName]);}catch(e){}
      }
      if(typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.getMind==='function'&&typeof NPC_MIND.remember==='function'){
        try{
          const mind=NPC_MIND.getMind(npcName);
          if(mind)NPC_MIND.remember(mind,'origin',`Conoce a ${S.playerName||'Jugador'} (${plan.trajectoryName})`,0.5,{day:1});
        }catch(e){}
      }
    });

    // 4. WORLD_EXP distritos explorados
    if(S.worldExp){
      S.worldExp.explored=Object.assign({},plan.explored||{[plan.district]:1});
    }

    // 5. MI_CAMINO aspiraciones y biografía
    if(typeof MI_CAMINO!=='undefined'&&typeof MI_CAMINO.ensure==='function'){
      try{
        const mc=MI_CAMINO.ensure();
        mc.aspirations=Array.from(new Set([...(plan.aspirations||[])]));
        if(typeof MI_CAMINO.record==='function'){
          MI_CAMINO.record(`origin_${plan.seed}`,`Inicio (${plan.trajectoryName}): ${plan.variantLabel} en ${districtLabel(plan.district)}.`,1);
        }
        if(typeof MI_CAMINO.refresh==='function')MI_CAMINO.refresh();
      }catch(e){}
    }

    // 6. WORLD_NEXUS señal de inicio
    if(typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.emit==='function'){
      try{
        WORLD_NEXUS.emit('initial_life_started',{
          seed:plan.seed,mode:plan.mode,trajectory:plan.trajectoryId,
          district:plan.district,openingEvent:plan.openingEventId
        });
      }catch(e){}
    }

    // 7. NARRATIVE_DIRECTOR registro de crónica
    if(typeof NARRATIVE_DIRECTOR!=='undefined'&&typeof NARRATIVE_DIRECTOR.ensure==='function'){
      try{
        const nd=NARRATIVE_DIRECTOR.ensure();
        if(nd&&Array.isArray(nd.chronicle)){
          nd.chronicle.unshift({
            id:`init_${plan.seed}`,day:1,kind:'origin',
            text:`${S.playerName||'Alex'} comenzó como ${plan.variantLabel} en ${districtLabel(plan.district)}.`
          });
        }
      }catch(e){}
    }

    // 8. DAILY_LIFE_DIRECTOR sincronización de semilla
    if(typeof DAILY_LIFE_DIRECTOR!=='undefined'&&typeof DAILY_LIFE_DIRECTOR.ensure==='function'){
      try{
        const dl=DAILY_LIFE_DIRECTOR.ensure();
        if(dl){dl.seed=plan.seed;dl.rngState=plan.seed;}
      }catch(e){}
    }

    // 9. CRUCES_DE_CERO si el evento inicial es de Cruces
    if(plan.openingEventId==='cruces_hook'&&typeof CERO_ENCOUNTER_DIRECTOR!=='undefined'){
      try{
        if(typeof CERO_ENCOUNTER_DIRECTOR.ensure==='function')CERO_ENCOUNTER_DIRECTOR.ensure();
        if(typeof CERO_ENCOUNTER_DIRECTOR.syncWorldActors==='function')CERO_ENCOUNTER_DIRECTOR.syncWorldActors();
      }catch(e){}
    }

    // 10. Mensaje inicial coherente (reemplaza el mensaje fijo de Carmen/Chino/Mikey)
    const ev=plan.openingEvent;
    if(ev&&typeof msg==='function'){
      msg(ev.sender,`${ev.title}: ${ev.summary}`);
    }
    if(typeof news==='function'){
      news(`Nuevo comienzo en ${districtLabel(plan.district)} (${plan.trajectoryName}).`);
    }

    // Guardar metadata persistente en S.initialLife
    S.initialLife={
      version:VERSION,
      seed:plan.seed,
      mode:plan.mode,
      trajectoryId:plan.trajectoryId,
      trajectoryName:plan.trajectoryName,
      trajectoryIcon:plan.trajectoryIcon,
      variantId:plan.variantId,
      variantLabel:plan.variantLabel,
      district:plan.district,
      spawnId:plan.spawnId,
      spawnLabel:plan.spawn.label,
      spawnFloorId:spawnResult.floorId,
      housing:plan.housing,
      vehicle:plan.vehicle,
      job:plan.job,
      hasBusiness:!!plan.biz,
      debtKind:plan.debt.kind,
      perspectiveId:plan.perspectiveId,
      openingEvent:{
        id:ev.id,
        kind:ev.kind,
        icon:ev.icon,
        title:ev.title,
        sender:ev.sender,
        summary:ev.summary,
        detail:ev.detail,
        status:'active',
        chosenId:null,
        outcome:''
      }
    };
  }

  function applyLifePlan(plan){
    S.m=plan.cash;
    S.banks={cero:plan.banks.cero||0,coop:plan.banks.coop||0};
    S.bankAccounts={cero:plan.bankAccounts.cero?1:0,coop:plan.bankAccounts.coop?1:0};
    S.cards={cero:plan.bankAccounts.cero?1:0,coop:plan.bankAccounts.coop?1:0};
    if(typeof syncBankTotal==='function')syncBankTotal();
    else S.bank=(S.banks.cero||0)+(S.banks.coop||0);
    if(typeof syncCashState==='function')syncCashState();

    S.idDoc=plan.idDoc?1:0;
    S.lic=plan.lic?1:0;
    S.bag=plan.bag||'';
    S.inv=[...(plan.items||['agua'])];
    S.t=plan.startMinute||420;
    S.h=plan.health.h;S.thirst=plan.health.thirst;S.e=plan.health.e;S.y=plan.health.y;S.hp=plan.health.hp;

    applyHousing(plan);
    const spawnResult=applySpawn(plan);
    applyVehicle(plan,spawnResult.ext);
    applyJobAndBusiness(plan);
    applyDebt(plan);
    applySystemsIntegration(plan,spawnResult);

    return {plan,spawn:spawnResult,state:S.initialLife};
  }

  // ==================== RESOLUCIÓN DEL PRIMER ACONTECIMIENTO ====================
  function resolveOpeningEvent(choiceId){
    const il=S.initialLife;
    if(!il||!il.openingEvent)return {ok:false,msg:'No hay acontecimiento inicial activo.'};
    const evDef=OPENING_EVENTS[il.openingEvent.id];
    if(!evDef)return {ok:false,msg:'Acontecimiento no encontrado.'};
    if(il.openingEvent.status!=='active'&&il.openingEvent.status!=='in_progress')return {ok:false,msg:'Este acontecimiento inicial ya fue resuelto.'};
    const ch=evDef.choices.find(c=>c.id===choiceId);
    if(!ch)return {ok:false,msg:'Opción no válida.'};

    const ef=ch.effect||{};
    if(ef.m){
      const delta=Number(ef.m)||0;
      if(delta<0&&S.m<Math.abs(delta)){
        return {ok:false,msg:`Necesitas ${typeof formatPCAmount==='function'?formatPCAmount(Math.abs(delta)):'$'+Math.abs(delta)} en efectivo.`};
      }
      S.m=Math.max(0,Math.round((S.m+delta)*100)/100);
    }
    if(ef.e)S.e=Math.max(0,Math.min(100,(S.e||80)+ef.e));
    if(ef.shifts)S.shifts=(S.shifts||0)+ef.shifts;
    if(ef.item&&Array.isArray(S.inv))S.inv.push(ef.item);
    if(ef.hon&&typeof H==='function'){
      Object.entries(ef.hon).forEach(([k,v])=>H(k,v));
    }
    if(ef.rel&&Array.isArray(ef.rel)){
      if(typeof addR==='function')addR(ef.rel[0],ef.rel[1]);
      else S.rel[ef.rel[0]]=(S.rel[ef.rel[0]]||0)+ef.rel[1];
    }
    if(ef.trade&&typeof HUELLA!=='undefined'&&typeof HUELLA.ensure==='function'){
      const h=HUELLA.ensure();
      const [tr,pts]=ef.trade;
      h.trades[tr]=Math.min(140,(h.trades[tr]||0)+pts);
    }
    if(ef.apt&&typeof HUELLA!=='undefined'&&typeof HUELLA.ensure==='function'){
      const h=HUELLA.ensure();
      const [ap,pts]=ef.apt;
      h.apt[ap]=Math.min(50,(h.apt[ap]||10)+pts);
    }
    if(ef.fixHome&&typeof HOME!=='undefined'&&typeof HOME.ensure==='function'){
      const hs=HOME.ensure();
      Object.values(hs.props||{}).forEach(pr=>{
        if(pr&&Array.isArray(pr.issues))pr.issues=pr.issues.filter(i=>i&&i.id!=='inherited_wear');
        if(pr)pr.cleanliness=Math.max(pr.cleanliness||0,90);
      });
    }
    if(ef.fixVeh&&S.vs){
      if(S.moto&&S.vs.moto){S.vs.moto.eng=100;S.vs.moto.tir=100;}
      if(S.car&&S.vs.car){S.vs.car.eng=100;S.vs.car.tir=100;}
    }
    if(ef.bizStock&&S.biz){
      S.biz.stock=(S.biz.stock||0)+ef.bizStock;
    }
    if(ef.extendDebt&&S.phys&&Array.isArray(S.phys.loans)){
      S.phys.loans.forEach(l=>{if(l&&l.status==='activo')l.dueDay=(l.dueDay||S.d)+ef.extendDebt;});
      if(S.debt>0)S.paidW=Math.max(S.paidW||0,20);
    }
    if(ef.payDebt){
      const amt=Math.min(S.m||0,ef.payDebt);
      if(amt>0){
        S.m=Math.max(0,Math.round((S.m-amt)*100)/100);
        if(S.debt>0){S.debt=Math.max(0,S.debt-amt);S.paidW=(S.paidW||0)+amt;}
        else if(S.phys&&Array.isArray(S.phys.loans)&&S.phys.loans[0]){
          S.phys.loans[0].remaining=Math.max(0,S.phys.loans[0].remaining-amt);
        }
      }
    }
    if(ef.clue&&S.camp){
      if(!Array.isArray(S.camp.clues))S.camp.clues=[];
      if(!S.camp.clues.includes(ef.clue))S.camp.clues.push(ef.clue);
      if(!S.camp.flags)S.camp.flags={};
      S.camp.flags[ef.clue]=1;
    }
    if(ef.bio&&typeof MI_CAMINO!=='undefined'&&typeof MI_CAMINO.record==='function'){
      MI_CAMINO.record(`opening_${il.seed}`,ef.bio,S.d||1);
    }

    il.openingEvent.status=ef.ignored?'ignored':'resolved';
    il.openingEvent.chosenId=ch.id;
    il.openingEvent.outcome=ch.reply;
    il.openingEvent.activity=null;

    if(typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.emit==='function'){
      try{WORLD_NEXUS.emit('opening_event_resolved',{eventId:evDef.id,choiceId:ch.id,ignored:!!ef.ignored});}catch(e){}
    }
    if(typeof save==='function')save();
    return {ok:true,ignored:!!ef.ignored,msg:ch.reply};
  }

  function isChoicePhysicalActivity(ch){
    if(!ch||!ch.effect)return false;
    const ef=ch.effect;
    if(ef.ignored)return false;
    return !!(ef.fixVeh||ef.fixHome||ef.trade||ef.shifts||(ef.m&&ef.m>0)||ef.bizStock||ef.clue);
  }

  function startOpeningActivity(choiceId){
    const il=S.initialLife;
    if(!il||!il.openingEvent)return {ok:false,msg:'No hay acontecimiento inicial activo.'};
    const evDef=OPENING_EVENTS[il.openingEvent.id];
    if(!evDef)return {ok:false,msg:'Acontecimiento no encontrado.'};
    if(il.openingEvent.status!=='active')return {ok:false,msg:'Este acontecimiento ya está en curso o resuelto.'};
    const ch=evDef.choices.find(c=>c.id===choiceId);
    if(!ch)return {ok:false,msg:'Opción no válida.'};
    if(!isChoicePhysicalActivity(ch)){
      return resolveOpeningEvent(choiceId);
    }
    const ef=ch.effect||{};
    if(ef.m&&ef.m<0&&S.m<Math.abs(ef.m)){
      return {ok:false,msg:`Necesitas ${typeof formatPCAmount==='function'?formatPCAmount(Math.abs(ef.m)):'$'+Math.abs(ef.m)} en efectivo.`};
    }
    const px=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x))?pl.x:0;
    const pz=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z))?pl.z:0;
    const rng=createRng(`${il.seed||'init'}_${evDef.id}_${ch.id}`);
    const ang=rng.next()*Math.PI*2;
    const dist=11+rng.next()*8;
    const pt=findAccessiblePoint(px+Math.cos(ang)*dist,pz+Math.sin(ang)*dist);
    const anim=(ef.fixVeh||ef.fixHome||ef.trade)?'wrench':(ef.clue?'talk':'work');
    const cleanLabel=String(ch.label||evDef.title).replace(/\s*\([^)]*\)\s*/g,' ').trim();
    const activity={
      choiceId:ch.id,
      title:evDef.title,
      label:cleanLabel,
      x:Math.round(pt.x*10)/10,
      z:Math.round(pt.z*10)/10,
      radius:4.2,
      anim,
      dwellSec:0,
      requiredDwellSec:1.1,
      arrivedNotified:false
    };
    il.openingEvent.status='in_progress';
    il.openingEvent.chosenId=ch.id;
    il.openingEvent.activity=activity;
    if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setGpsTarget==='function'){
      try{NAV_HUD.setGpsTarget({id:`init_${evDef.id}`,x:activity.x,z:activity.z,label:`${evDef.icon} ${evDef.title}`,kind:'dynamic_event',source:'activity',radius:activity.radius});}catch(_){}
    }
    if(typeof save==='function')save();
    return {
      ok:true,
      inProgress:true,
      activity,
      msg:`📍 Actividad iniciada: ve al punto marcado (${Math.round(Math.hypot(activity.x-px,activity.z-pz))}m) para completar "${cleanLabel}".`
    };
  }

  function completeOpeningActivity(opts){
    const o=opts||{};
    const il=S.initialLife;
    if(!il||!il.openingEvent||il.openingEvent.status!=='in_progress'||!il.openingEvent.activity){
      return {ok:false,msg:'No hay una actividad inicial en curso.'};
    }
    const act=il.openingEvent.activity;
    const px=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x))?pl.x:0;
    const pz=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z))?pl.z:0;
    const dist=Math.hypot(act.x-px,act.z-pz);
    if(!o.force&&dist>act.radius){
      return {
        ok:false,
        tooFar:true,
        distance:Math.round(dist),
        msg:`Aún estás a ${Math.round(dist)}m del lugar de la actividad. Acércate al punto marcado para completarla.`
      };
    }
    if(typeof anm==='function'&&typeof pl!=='undefined'&&pl){
      anm(pl,act.anim||'wrench',1.8);
    }
    if(typeof adv==='function'){
      try{adv(15,'work');}catch(_){}
    }
    if(typeof NAV_HUD!=='undefined'){
      try{
        if(typeof NAV_HUD.clearMissionRoute==='function')NAV_HUD.clearMissionRoute();
        else if(typeof NAV_HUD.clearGpsRoute==='function')NAV_HUD.clearGpsRoute();
      }catch(_){}
    }
    return resolveOpeningEvent(act.choiceId);
  }

  function cancelOpeningActivity(){
    const il=S.initialLife;
    if(!il||!il.openingEvent||il.openingEvent.status!=='in_progress'){
      return {ok:false,msg:'No hay actividad inicial en curso.'};
    }
    il.openingEvent.status='active';
    il.openingEvent.chosenId=null;
    il.openingEvent.activity=null;
    if(typeof NAV_HUD!=='undefined'){
      try{
        if(typeof NAV_HUD.clearMissionRoute==='function')NAV_HUD.clearMissionRoute();
        else if(typeof NAV_HUD.clearGpsRoute==='function')NAV_HUD.clearGpsRoute();
      }catch(_){}
    }
    if(typeof save==='function')save();
    return {ok:true,msg:'Actividad pospuesta. Puedes retomarla o elegir otra opción.'};
  }

  function tickOpeningActivity(dt){
    const il=S.initialLife;
    if(!il||!il.openingEvent||il.openingEvent.status!=='in_progress'||!il.openingEvent.activity)return;
    const act=il.openingEvent.activity;
    const px=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x))?pl.x:0;
    const pz=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z))?pl.z:0;
    const dist=Math.hypot(act.x-px,act.z-pz);
    if(dist<=act.radius){
      if(!act.arrivedNotified){
        act.arrivedNotified=true;
        if(typeof anm==='function'&&typeof pl!=='undefined'&&pl)anm(pl,act.anim||'wrench',1.4);
        if(typeof toast==='function')toast(`🛠️ Llegaste al lugar: realizando "${act.label}"...`);
      }
      act.dwellSec=(act.dwellSec||0)+(Number(dt)||0.016);
      if(act.dwellSec>=(act.requiredDwellSec||1.1)){
        const res=completeOpeningActivity();
        if(res&&res.ok&&typeof toast==='function')toast(`✅ ${res.msg}`);
      }
    }else{
      act.dwellSec=0;
    }
  }

  function openOpeningEventDlg(){
    const il=S.initialLife;
    if(!il||!il.openingEvent)return false;
    const evDef=OPENING_EVENTS[il.openingEvent.id];
    if(!evDef||typeof show!=='function')return false;
    const active=il.openingEvent.status==='active';
    const inProg=il.openingEvent.status==='in_progress'&&il.openingEvent.activity;
    let extra='';
    if(inProg){
      const px=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x))?pl.x:0;
      const pz=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z))?pl.z:0;
      const dist=Math.round(Math.hypot(inProg.x-px,inProg.z-pz));
      extra=`\n\n📍 Actividad en curso: ${inProg.label} (a ${dist}m del punto marcado).`;
    }else if(!active){
      extra=`\n\nResultado: ${il.openingEvent.outcome}`;
    }
    const body=`${evDef.icon} ${evDef.title}\n${evDef.detail}${extra}`;
    let opts;
    if(active){
      opts=evDef.choices.map(ch=>[ch.label,()=>{
        const res=isChoicePhysicalActivity(ch)?startOpeningActivity(ch.id):resolveOpeningEvent(ch.id);
        if(typeof toast==='function')toast(res.msg);
        if(typeof closeDlg==='function')closeDlg();
        return '';
      }]);
    }else if(inProg){
      opts=[
        ['🛠️ Completar actividad aquí',()=>{
          const res=completeOpeningActivity();
          if(typeof toast==='function')toast(res.msg);
          if(res.ok&&typeof closeDlg==='function')closeDlg();
          return '';
        }],
        ['↩️ Posponer actividad',()=>{
          const res=cancelOpeningActivity();
          if(typeof toast==='function')toast(res.msg);
          if(typeof closeDlg==='function')closeDlg();
          return '';
        }],
        ['Cerrar',()=>{if(typeof closeDlg==='function')closeDlg();return '';}]
      ];
    }else{
      opts=[['Cerrar',()=>{if(typeof closeDlg==='function')closeDlg();return '';}]];
    }
    show({n:`${evDef.icon} Primer acontecimiento · Destinos de Cero`,o:()=>opts},body);
    return true;
  }

  // ==================== OBJETIVOS DINÁMICOS (NO UNIVERSALES) ====================
  function hasHousing(){
    return !!(
      (S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d))||
      (S.rent>=S.d)||
      (S.worldExp&&S.worldExp.homes&&(S.worldExp.homes.lomasOwn||S.worldExp.homes.lomasRent>=S.d||S.worldExp.homes.ensancheOwn||S.worldExp.homes.ensancheRent>=S.d))||
      (S.initialLife&&S.initialLife.housing==='borrowed_carmen')||
      (S.initialLife&&S.initialLife.housing==='hotel')
    );
  }

  function hasPlayerBusiness(){
    if(S.biz&&S.biz.type)return true;
    return !!(S.bizEco&&S.bizEco.businesses&&Object.values(S.bizEco.businesses).some(b=>b&&b.owner==='Jugador'&&b.status==='open'));
  }

  function totalDebtAmount(){
    if(typeof PHYS!=='undefined'&&typeof PHYS.totalDebt==='function')return PHYS.totalDebt();
    const loans=(S.phys&&Array.isArray(S.phys.loans)?S.phys.loans:[]).reduce((a,l)=>a+(l&&l.status!=='pagado'?(Number(l.remaining)||0):0),0);
    return Math.round((Number(S.debt)||0)+loans);
  }

  function getDynamicGoals(){
    const goals=[];
    const il=S.initialLife;

    // 1. Acontecimiento inicial si sigue activo (opcional)
    if(il&&il.openingEvent&&il.openingEvent.status==='active'){
      goals.push(`✨ [Opcional] ${il.openingEvent.title}`);
    }

    // 2. Vivienda solo si realmente no tiene techo o heredó una deteriorada
    if(!hasHousing()){
      goals.push('⬜ Encontrar alojamiento (pensión, cuarto, apartamento o casa)');
    }else if(il&&(il.housing==='own_barrio_worn'||il.housing==='own_apto_worn')){
      const hasWear=!!(S.homeSys&&S.homeSys.props&&Object.values(S.homeSys.props).some(p=>p&&Array.isArray(p.issues)&&p.issues.some(i=>i&&i.id==='inherited_wear')));
      if(hasWear)goals.push('⬜ Reparar las averías iniciales de tu vivienda heredada');
    }

    // 3. Sustento coherente (negocio, empleo o búsqueda según situación real)
    if(hasPlayerBusiness()){
      goals.push(`${(S.biz&&S.biz.stock>=30)?'✅':'⬜'} Mantener surtido y clientes en tu negocio`);
    }else if(S.job){
      goals.push(`${(S.shifts||0)>=1?'✅':'⬜'} Cumplir tu jornada laboral (${S.st&&S.st.jobRole?S.st.jobRole:'empleo activo'})`);
    }else{
      goals.push(`${(S.shifts||0)>=1||(S.gigs||0)>=1?'✅':'⬜'} Generar tus primeros ingresos (empleo, encargo, comercio o ruta)`);
    }

    // 4. Deuda SOLO si existe deuda real (Mikey solo si S.debt > 0)
    const debt=totalDebtAmount();
    if(S.debt>0){
      goals.push(`${S.paidW>=20?'✅':'⬜'} Gestionar tu deuda de barrio ($${S.debt} pendiente)`);
    }else if(debt>0){
      goals.push(`⬜ Atender tu préstamo bancario ($${debt} pendiente)`);
    }

    // 5. Aspiración de trayectoria / exploración
    const exploredCount=S.worldExp&&S.worldExp.explored?Object.keys(S.worldExp.explored).length:1;
    if(il&&il.trajectoryId==='estudiante'){
      const courses=S.edu&&Array.isArray(S.edu.transcript)?S.edu.transcript.length:0;
      goals.push(`${courses>=2?'✅':'⬜'} Ampliar tu formación técnica o trabajos en CERO-NET`);
    }else if(il&&il.trajectoryId==='deportista'){
      goals.push('⬜ Entrenar tu condición física y participar en retos locales');
    }else{
      goals.push(`${exploredCount>=3?'✅':'⬜'} Explorar oportunidades en otros distritos (${exploredCount}/3)`);
    }

    return goals.slice(0,5);
  }

  function getHudHint(){
    const il=S.initialLife;
    if(il&&il.openingEvent&&il.openingEvent.status==='in_progress'&&il.openingEvent.activity){
      const act=il.openingEvent.activity;
      const px=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x))?pl.x:0;
      const pz=(typeof pl!=='undefined'&&pl&&Number.isFinite(pl.z))?pl.z:0;
      const dist=Math.round(Math.hypot(act.x-px,act.z-pz));
      return dist<=act.radius
        ?`🛠️ En el lugar: completando "${act.label}"...`
        :`📍 ${act.label} (${dist}m · sigue la ruta GPS)`;
    }
    if(il&&il.openingEvent&&il.openingEvent.status==='active'){
      return `${il.openingEvent.icon} ${il.openingEvent.title} (abre 📱 Diario)`;
    }
    return '';
  }

  function getCampaignEntry(){
    const il=S.initialLife;
    const perspId=il&&il.perspectiveId?il.perspectiveId:'resident';
    return CAMPAIGN_PERSPECTIVES[perspId]||CAMPAIGN_PERSPECTIVES.resident;
  }

  function districtLabel(d){
    if(typeof DINFO!=='undefined'&&DINFO[d]&&DINFO[d].n)return DINFO[d].n;
    const map={
      barrio:'Barrio Sur',ciudad:'Distrito Central',puerto:'Zona Industrial',playa:'Costa Dorada',
      lomas_oeste:'Lomas del Oeste',valle_verde:'Valle Verde',centro_norte:'Parque Logístico Norte',
      bahia_norte:'Bahía Esmeralda',ensanche_sur:'Ensanche Sur',parque_ind_sur:'Complejo Industrial Sur'
    };
    return map[d]||d||'Isla Cero';
  }

  function startNewLife(options={}){
    const plan=generateLifePlan(options);
    return applyLifePlan(plan);
  }

  return {
    VERSION,
    START_MODES,
    TRAJECTORIES,
    SPAWN_CATALOG,
    OPENING_EVENTS,
    CAMPAIGN_PERSPECTIVES,
    hashSeed,
    createRng,
    randomSeed,
    listTrajectories,
    findTrajectory,
    generateLifePlan,
    applyLifePlan,
    startNewLife,
    resolveOpeningEvent,
    isChoicePhysicalActivity,
    startOpeningActivity,
    completeOpeningActivity,
    cancelOpeningActivity,
    tickOpeningActivity,
    openOpeningEventDlg,
    getDynamicGoals,
    getHudHint,
    getCampaignEntry,
    hasHousing,
    hasPlayerBusiness,
    totalDebtAmount,
    districtLabel
  };
})();
if(typeof window!=='undefined')window.INITIAL_LIFE_DIRECTOR=INITIAL_LIFE_DIRECTOR;
