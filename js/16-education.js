// ISLA CERO — 16: Sistema Integral de Educación, Certificaciones Técnicas, Calendario Académico y Carrera Laboral
const EDU_MODALITIES={
  diurno:{id:'diurno',n:'Diurno (Lun/Mié/Vie · 8:00–13:00)',days:[0,2,4],start:8,end:13,lateAfter:11.5,short:'Lun/Mié/Vie 8–13h'},
  nocturno:{id:'nocturno',n:'Nocturno (Lun/Mié/Vie · 18:00–21:30)',days:[0,2,4],start:18,end:21.5,lateAfter:20.25,short:'Lun/Mié/Vie 18–21:30h'},
  finde:{id:'finde',n:'Fin de Semana (Sáb/Dom · 9:00–16:00)',days:[5,6],start:9,end:16,lateAfter:14.5,short:'Sáb/Dom 9–16h'}
};

const ACAD_PROGRAMS={
  acad_basica:{id:'acad_basica',n:'Educación Básica Acelerada',lvlTarget:0,setsBasic:1,inst:'Instituto Técnico Cero',classes:6,tuition:10,materials:5,minAtt:65,minTheory:45,req:null,onlineOk:1,multDesc:'Base escolar obligatoria para Bachillerato',desc:'Lectura técnica, aritmética aplicada y formación ciudadana (6 sesiones · ~2 semanas).'},
  acad_bach:{id:'acad_bach',n:'Bachillerato General',lvlTarget:1,inst:'Instituto Técnico Cero',classes:10,tuition:25,materials:8,minAtt:70,minTheory:55,req:'basic',onlineOk:1,multDesc:'+15% salario formal y acceso a estudios superiores',desc:'Ciencias, economía insular, redacción y preparación técnica (10 sesiones · ~3 semanas).'},
  acad_tec:{id:'acad_tec',n:'Formación Técnica Superior',lvlTarget:2,inst:'Instituto Técnico Cero',classes:12,tuition:55,materials:15,minAtt:70,minTheory:60,req:'lvl1',onlineOk:0,multDesc:'+30% salario formal y puestos de supervisión',desc:'Gestión operativa, calidad técnica y supervisión de proyectos (12 sesiones · ~4 semanas).'},
  acad_uni:{id:'acad_uni',n:'Carrera Universitaria (Lic./Ing.)',lvlTarget:3,inst:'Facultad Universitaria Cero',classes:18,tuition:140,materials:35,minAtt:72,minTheory:65,req:'lvl1_id',onlineOk:0,multDesc:'+48% salario profesional, dirección y licencias',desc:'Formación universitaria completa con parciales y tesis práctica (18 sesiones · ~6 semanas).'},
  acad_esp:{id:'acad_esp',n:'Especialización Profesional',lvlTarget:4,inst:'Facultad Universitaria Cero',classes:8,tuition:110,materials:30,minAtt:75,minTheory:72,req:'lvl3',onlineOk:1,multDesc:'+62% salario y acceso a consultoría especializada',desc:'Profundización sectorial en gestión pública, energía o negocios (8 sesiones · ~2.5 semanas).'},
  acad_maestria:{id:'acad_maestria',n:'Maestría en Gestión e Infraestructura',lvlTarget:5,inst:'Facultad Universitaria Cero',classes:12,tuition:200,materials:50,minAtt:75,minTheory:78,req:'lvl3',onlineOk:0,multDesc:'+80% salario, máxima reputación institucional',desc:'Posgrado superior en liderazgo, economía insular y proyectos (12 sesiones · ~4 semanas).'}
};

const CERT_TRADES={
  mec:{id:'mec',n:'Mecánica Automotriz',ic:'🔧',huella:'mec',legacy:'mec',onlineOk:0,desc:'Motores, frenos, diagnóstico y preparación vehicular'},
  elec:{id:'elec',n:'Electricidad y Redes',ic:'⚡',huella:'elec',legacy:'elec',onlineOk:0,desc:'Circuitos, inversores, cajas UBOX y red eléctrica CERO'},
  plom:{id:'plom',n:'Fontanería y Presión',ic:'🚰',huella:'plom',legacy:'plom',onlineOk:0,desc:'Tuberías, bombas, tinacos y redes de agua'},
  const:{id:'const',n:'Construcción Civil',ic:'🏗️',huella:'const',legacy:'const',onlineOk:0,desc:'Albañilería, planos, obras y rehabilitación urbana'},
  inf:{id:'inf',n:'Informática y Sistemas',ic:'💻',huella:'inf',legacy:'prog',onlineOk:1,desc:'Redes Cero-Net, soporte, programación y seguridad digital'},
  adm:{id:'adm',n:'Administración y Finanzas',ic:'📊',huella:'adm',legacy:'fin',onlineOk:1,desc:'Contabilidad, banca, impuestos y dirección comercial'},
  coc:{id:'coc',n:'Cocina y Gastronomía',ic:'🍳',huella:'coc',legacy:'coc',onlineOk:0,desc:'Cocina criolla, higiene alimentaria y servicio'},
  seg:{id:'seg',n:'Seguridad y Protección',ic:'🛡️',huella:'seg',legacy:'seg',onlineOk:0,desc:'Vigilancia, control de riesgos y protocolos de emergencia'},
  electro:{id:'electro',n:'Reparación de Electrodomésticos',ic:'🔌',huella:'electro',legacy:'electro',onlineOk:0,desc:'Abanicos, neveras, inversores y aires Inverter'},
  hosp:{id:'hosp',n:'Hotelería e Idiomas',ic:'🌴',huella:'com',legacy:'hosp',onlineOk:1,desc:'Atención turística, concierge y protocolo de casino'},
  med:{id:'med',n:'Primeros Auxilios y Paramédico',ic:'🩺',huella:'med',legacy:'med',onlineOk:0,desc:'Emergencias clínicas, triaje y atención prehospitalaria'}
};

const CERT_TIERS=[
  null,
  {tier:1,n:'Principiante',classes:2,tuition:10,materials:5,minPrac:5,minTheory:35,reqBach:0,desc:'Fundamentos teóricos y prácticas iniciales guiadas'},
  {tier:2,n:'Auxiliar',classes:3,tuition:20,materials:8,minPrac:18,minTheory:50,reqBach:0,desc:'Mantenimiento sencillo y asistencia técnica supervisada'},
  {tier:3,n:'Técnico',classes:4,tuition:35,materials:10,minPrac:35,minTheory:62,reqBach:0,desc:'Reparaciones generales y habilitación laboral oficial'},
  {tier:4,n:'Profesional Certificado',classes:5,tuition:55,materials:15,minPrac:58,minTheory:74,reqBach:1,desc:'Reparaciones especializadas, contratos y salario superior'},
  {tier:5,n:'Especialista',classes:6,tuition:80,materials:20,minPrac:85,minTheory:85,reqBach:1,desc:'Diagnóstico avanzado, docencia y trabajos complejos'}
];

const EDU_QUESTIONS={
  acad:[
    {q:'¿Qué institución regula la red eléctrica y de agua en Isla Cero?',opts:['Consorcio Cero','Banco Cooperativo','Club Sol Dorado'],ok:0},
    {q:'Si un negocio factura $200 con 18% de ITBIS, ¿cuál es el impuesto aproximado?',opts:['$18','$36','$54'],ok:1},
    {q:'¿Qué documento garantiza identidad legal para empleos formales y banca?',opts:['Recibo del colmado','Cédula Insular','Boleto de guagua'],ok:1},
    {q:'¿Cuál es la ventaja de un presupuesto con fondo de emergencia?',opts:['Evitar endeudarse con prestamistas ante imprevistos','Gastar todo el mismo día','Eliminar impuestos'],ok:0}
  ],
  mec:[
    {q:'Si el motor pierde presión de aceite mientras conduces, ¿qué ocurre primero?',opts:['Aumenta la gasolina','Recalentamiento y riesgo de fundir el motor','Mejora el frenado'],ok:1},
    {q:'¿Qué síntoma indica desgaste severo en los emisores de un vehículo levitante?',opts:['Campo inestable, vibración y mayor distancia de frenado','Mejor sonido en el capó','Más carga en batería'],ok:0},
    {q:'Antes de cambiar bujías o correas en un carro caliente, ¿qué debes hacer?',opts:['Acelerar a fondo','Apagar y dejar enfriar el motor con seguridad','Echar agua fría al bloque'],ok:1}
  ],
  elec:[
    {q:'Antes de manipular fusibles en una caja exterior UBOX, ¿cuál es el primer paso?',opts:['Cortar el breaker principal y usar herramienta aislada','Tocar los cables mojados','Subir el voltaje'],ok:0},
    {q:'¿Qué función cumple un Inversor con baterías durante un apagón?',opts:['Convierte corriente continua (DC) en alterna (AC) para el hogar','Aumenta la presión del agua','Bloquea el WiFi'],ok:0},
    {q:'Un cable con aislante derretido en un breaker indica:',opts:['Sobrecarga o falso contacto peligroso','Funcionamiento óptimo','Falta de pintura'],ok:0}
  ],
  plom:[
    {q:'¿Por qué se instala una válvula check (antirretorno) junto a un tinaco o bomba?',opts:['Para evitar que el agua regrese a la tubería de la calle','Para calentar el agua','Para medir voltaje'],ok:0},
    {q:'Al sellar una junta roscada de tubería de agua, ¿qué material evita fugas?',opts:['Cinta de teflón bien aplicada','Papel periódico','Aceite de motor'],ok:0}
  ],
  const:[
    {q:'¿Qué paso asegura que una pared de bloques no se agriete por asentamiento?',opts:['Base firme, nivelación y mortero bien proporcionado','Mojar el cemento después de secar','Apilar sin mezcla'],ok:0},
    {q:'En una obra comunitaria, ¿qué fase va antes del acabado y pintura?',opts:['Estructura, techo e instalaciones eléctricas/agua','Decoración de fachada','Inauguración'],ok:0}
  ],
  inf:[
    {q:'¿Qué buena práctica protege una cuenta en Cero-Net contra accesos no autorizados?',opts:['Contraseña robusta y verificación de sesiones','Compartir la clave en la calle','Desactivar el firewall'],ok:0},
    {q:'Si una red local pierde salida a Internet pero responde en LAN, ¿qué revisas primero?',opts:['El router/gateway y la conexión del proveedor','El color del monitor','El aire acondicionado'],ok:0}
  ],
  adm:[
    {q:'En contabilidad comercial, el margen neto resulta de:',opts:['Ingresos menos costos, gastos e impuestos','Solo el efectivo en caja','Total de deudas'],ok:0},
    {q:'¿Por qué conviene llevar inventario diario en un colmado o taller?',opts:['Detecta mermas, robo y necesidad de reposición a tiempo','Sube el precio automáticamente','Evita abrir el negocio'],ok:0}
  ],
  coc:[
    {q:'¿Por qué los alimentos perecederos duran más en nevera con electricidad estable?',opts:['El frío frena la proliferación bacteriana','El frío agrega sal','Cambia el peso'],ok:0},
    {q:'¿Qué regla básica evita contaminación cruzada en cocina?',opts:['Separar tablas/utensilios de alimentos crudos y cocidos','Usar el mismo aceite por un mes','No lavar verduras'],ok:0}
  ],
  seg:[
    {q:'Ante una situación de riesgo en un local, ¿cuál es la prioridad de seguridad?',opts:['Evaluar amenazas, proteger personas y controlar accesos','Dejar las puertas abiertas','Ignorar cámaras'],ok:0},
    {q:'¿Qué ventaja tiene vigilar puntos ciegos y accesos eléctricos exteriores?',opts:['Previene sabotajes a cámaras e intrusiones','Aumenta el ruido','Reduce la iluminación'],ok:0}
  ],
  electro:[
    {q:'Si un aire acondicionado Inverter enfría poco y consume mucho, ¿qué revisas primero?',opts:['Filtros obstruidos, ventilador y voltaje de entrada','Cambiar las cortinas','Pintar la carcasa'],ok:0},
    {q:'Al reparar un abanico que zumba pero no gira, ¿qué suele estar dañado?',opts:['Capacitor de arranque o bujes trabados','El enchufe de la nevera','La pintura de las aspas'],ok:0}
  ],
  hosp:[
    {q:'¿Qué distingue un servicio hotelero profesional ante una queja de huésped?',opts:['Escucha activa, cortesía y solución concreta rápida','Discutir en recepción','Ignorar al cliente'],ok:0}
  ],
  med:[
    {q:'Ante un golpe fuerte con mareo o herida, ¿cuál es el primer paso de primeros auxilios?',opts:['Evaluar conciencia, controlar sangrado y estabilizar','Correr inmediatamente','Dar alcohol'],ok:0}
  ]
};

const EDU_CLASSMATES=[
  {n:'Estudiante Karla',role:'Estudiante de Administración',trade:'adm'},
  {n:'Estudiante Mateo',role:'Aprendiz de Mecánica',trade:'mec'},
  {n:'Estudiante Raysa',role:'Técnica en Electricidad',trade:'elec'},
  {n:'Prof. Morales',role:'Profesor de Oficios Técnicos',trade:'const'},
  {n:'Decano Vargas',role:'Decano Facultad Cero',trade:'inf'}
];

const EDU={
  ensure(){
    if(!S.edu)S.edu=defaultEdu();
    if(!S.edu.courses)S.edu.courses={};
    if(!S.edu.enrollments)S.edu.enrollments={};
    if(!S.edu.certs)S.edu.certs=defaultEdu().certs;
    if(!S.edu.theory)S.edu.theory={};
    if(!S.edu.workExp)S.edu.workExp={};
    if(!S.edu.instRep)S.edu.instRep=defaultEdu().instRep;
    if(!Array.isArray(S.edu.transcript))S.edu.transcript=[];
    if(!Array.isArray(S.edu.dropped))S.edu.dropped=[];
    if(!Array.isArray(S.edu.classmates))S.edu.classmates=[];
    if(!Array.isArray(S.edu.events))S.edu.events=[];
    if(typeof S.edu.laborRep!=='number')S.edu.laborRep=0;
    this.migrateLegacy();
    return S.edu;
  },

  // Compatibilidad con partidas anteriores: conserva títulos y cursos ya obtenidos
  migrateLegacy(){
    const e=S.edu;
    if(e.lvl>=1&&!e.basic)e.basic=1;
    if(e.lvl>=1&&!e.transcript.some(t=>t.id==='acad_bach')){
      e.transcript.push({code:`IC-LEG-BACH`,id:'acad_bach',title:'Bachillerato General (Validado)',inst:'Instituto Técnico Cero',day:1,grade:85,verified:true,legacy:1});
    }
    if(e.lvl>=2&&!e.transcript.some(t=>t.id==='acad_tec')){
      e.transcript.push({code:`IC-LEG-TEC`,id:'acad_tec',title:'Formación Técnica Superior (Validado)',inst:'Instituto Técnico Cero',day:1,grade:88,verified:true,legacy:1});
    }
    const legMap={mec:'mec',elec:'elec',hosp:'hosp',med:'med',fin:'adm',prog:'inf'};
    Object.entries(legMap).forEach(([oldK,newK])=>{
      if(e.courses[oldK]&&(e.certs[newK]||0)<3){
        e.certs[newK]=3;
        e.theory[newK]=Math.max(e.theory[newK]||0,65);
        if(!e.transcript.some(t=>t.id===`cert_${newK}_3`)){
          e.transcript.push({code:`IC-LEG-${newK.toUpperCase()}3`,id:`cert_${newK}_3`,title:`${CERT_TRADES[newK].n} · Técnico (Validado)`,inst:'Instituto Técnico Cero',day:1,grade:85,verified:true,legacy:1});
        }
      }
    });
  },

  lvlName(lvl){
    const e=this.ensure();
    const l=lvl!==undefined?lvl:(e.lvl||0);
    if(l===0)return e.basic?'Educación Básica':'Sin título académico';
    return['Sin título','Bachillerato','Técnico Superior','Universitario (Lic./Ing.)','Especialización','Maestría / Posgrado'][Math.min(5,l)]||'Maestría';
  },

  certTierName(tier){return tier<=0?'Sin certificación':(CERT_TIERS[Math.min(5,tier)]?.n||'Especialista')},

  // Multiplicador salarial coherente que combina título oficial + experiencia laboral
  salaryMult(trade){
    const e=this.ensure();
    const lvlM=[1,1.15,1.30,1.48,1.62,1.80][Math.min(5,e.lvl||0)]||1;
    const cTier=trade?(e.certs[trade]||0):0;
    const certB=[0,.04,.09,.15,.22,.30][Math.min(5,cTier)]||0;
    const pracV=(trade&&S.huella&&S.huella.trades[CERT_TRADES[trade]?.huella||trade])||0;
    const pracB=Math.min(.18,pracV*.0015);
    const repB=Math.min(.12,Math.max(0,(e.laborRep||0)*.0015));
    return +(lvlM+certB+pracB+repB).toFixed(2);
  },

  // Evalúa si el jugador califica por título oficial O por experiencia práctica demostrada
  checkJobAccess(trade,minCertTier,minHuellaAlt,reqBach){
    const e=this.ensure();
    const cert=e.certs[trade]||0;
    const hKey=(CERT_TRADES[trade]&&CERT_TRADES[trade].huella)||trade;
    const prac=(S.huella&&S.huella.trades[hKey])||0;
    const hasLegacy=!!(CERT_TRADES[trade]&&e.courses[CERT_TRADES[trade].legacy]);
    if(reqBach&&(e.lvl||0)<1)return{ok:false,mode:'none',reason:'Requiere Bachillerato (Instituto Técnico Cero).'};
    if(cert>=minCertTier||hasLegacy)return{ok:true,mode:'certified',payFactor:1.0};
    if(minHuellaAlt&&prac>=minHuellaAlt)return{ok:true,mode:'empirical',payFactor:0.86};
    return{ok:false,mode:'none',reason:`Requiere certificación ${CERT_TRADES[trade].n} (${this.certTierName(minCertTier)})${minHuellaAlt?` o práctica demostrada (${minHuellaAlt}+ en HUELLA)`:''}.`};
  },

  recordWorkExp(trade,shiftsAdd){
    const e=this.ensure();
    if(trade)e.workExp[trade]=(e.workExp[trade]||0)+(shiftsAdd||1);
    e.laborRep=Math.min(100,(e.laborRep||0)+1.5);
  },

  activeEnrollments(){
    const e=this.ensure();
    return Object.values(e.enrollments).filter(x=>x.status==='active'||x.status==='retake');
  },

  canEnrollAcad(progId){
    const e=this.ensure(),pr=ACAD_PROGRAMS[progId];
    if(!pr)return{ok:false,msg:'Programa no encontrado.'};
    if(pr.setsBasic&&e.basic)return{ok:false,msg:'Ya completaste Educación Básica.'};
    if(!pr.setsBasic&&(e.lvl||0)>=pr.lvlTarget)return{ok:false,msg:`Ya cuentas con ${pr.n} o nivel superior.`};
    if(e.enrollments[progId]&&(e.enrollments[progId].status==='active'||e.enrollments[progId].status==='retake'))return{ok:false,msg:'Ya estás inscrito en este programa.'};
    if(this.activeEnrollments().length>=2)return{ok:false,msg:'Solo puedes cursar un máximo de 2 programas activos a la vez.'};
    if(pr.req==='basic'&&!e.basic)return{ok:false,msg:'Requisito: completar Educación Básica primero.'};
    if(pr.req==='lvl1'&&(e.lvl||0)<1)return{ok:false,msg:'Requisito: título de Bachillerato.'};
    if(pr.req==='lvl1_id'&&((e.lvl||0)<1||!S.idDoc))return{ok:false,msg:'Requisito: Bachillerato y Cédula Insular.'};
    if(pr.req==='lvl3'&&(e.lvl||0)<3)return{ok:false,msg:'Requisito: Carrera Universitaria completada.'};
    const kidScholarship=progId==='acad_basica'&&((typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode&&HOME_LIFE.isKidsMode())||(typeof FAMILY_WORLD!=='undefined'&&FAMILY_WORLD.ensure&&FAMILY_WORLD.ensure().schoolDiploma));
    const total=kidScholarship?0:(pr.tuition+pr.materials);
    if(S.m<total)return{ok:false,msg:`Necesitas $${total} ($${pr.tuition} matrícula + $${pr.materials} materiales).`};
    return{ok:true,cost:total,scholarship:!!kidScholarship};
  },

  enrollAcad(progId,modId){
    const chk=this.canEnrollAcad(progId);
    if(!chk.ok)return chk.msg;
    const e=this.ensure(),pr=ACAD_PROGRAMS[progId],mod=EDU_MODALITIES[modId||'nocturno']||EDU_MODALITIES.nocturno;
    S.m-=chk.cost;
    e.enrollments[progId]={
      id:progId,kind:'acad',title:pr.n,inst:pr.inst,modality:mod.id,
      enrolledDay:S.d,term:Math.ceil(S.d/14),classesDone:0,classesReq:pr.classes,
      absences:0,lates:0,evalScores:[],midtermPassed:0,finalAttempts:0,
      status:'active',lastClassDay:0,tuitionPaid:pr.tuition,materialsPaid:pr.materials,
      theoryPts:e.theory[progId]||0
    };
    e.instRep.instituto=Math.min(100,(e.instRep.instituto||65)+1);
    news(`Te inscribiste en ${pr.n} (${mod.short}).`);
    save();
    return `📝 ¡Matrícula confirmada en ${pr.n}!\nModalidad: ${mod.n}\nPagado: $${chk.cost} (matrícula + materiales).\nAsiste a clases en tus días programados (máx. 1 clase por día).`;
  },

  canEnrollCert(tradeId,tier){
    const e=this.ensure(),tr=CERT_TRADES[tradeId],ti=CERT_TIERS[tier];
    if(!tr||!ti)return{ok:false,msg:'Certificación no válida.'};
    if((e.certs[tradeId]||0)>=tier)return{ok:false,msg:`Ya tienes ${tr.n} · ${ti.n} o superior.`};
    if(tier>1&&(e.certs[tradeId]||0)<tier-1)return{ok:false,msg:`Debes certificar primero el nivel ${tier-1} (${CERT_TIERS[tier-1].n}) en ${tr.n}.`};
    if(ti.reqBach&&(e.lvl||0)<1)return{ok:false,msg:`El nivel ${ti.n} requiere título de Bachillerato.`};
    const pid=`cert_${tradeId}_${tier}`;
    if(e.enrollments[pid]&&(e.enrollments[pid].status==='active'||e.enrollments[pid].status==='retake'))return{ok:false,msg:'Ya estás inscrito en esta certificación.'};
    if(this.activeEnrollments().length>=2)return{ok:false,msg:'Máximo 2 programas activos a la vez.'};
    const total=ti.tuition+ti.materials;
    if(S.m<total)return{ok:false,msg:`Necesitas $${total} ($${ti.tuition} matrícula + $${ti.materials} materiales).`};
    return{ok:true,cost:total,pid};
  },

  enrollCert(tradeId,tier,modId){
    const chk=this.canEnrollCert(tradeId,tier);
    if(!chk.ok)return chk.msg;
    const e=this.ensure(),tr=CERT_TRADES[tradeId],ti=CERT_TIERS[tier],mod=EDU_MODALITIES[modId||'nocturno']||EDU_MODALITIES.nocturno;
    S.m-=chk.cost;
    e.enrollments[chk.pid]={
      id:chk.pid,kind:'cert',trade:tradeId,tier,title:`${tr.n} · Nivel ${tier} (${ti.n})`,
      inst:'Instituto Técnico Cero',modality:mod.id,enrolledDay:S.d,term:Math.ceil(S.d/14),
      classesDone:0,classesReq:ti.classes,absences:0,lates:0,evalScores:[],
      midtermPassed:0,finalAttempts:0,status:'active',lastClassDay:0,
      tuitionPaid:ti.tuition,materialsPaid:ti.materials,theoryPts:e.theory[tradeId]||0
    };
    news(`Inscripción técnica: ${tr.n} — ${ti.n} (${mod.short}).`);
    save();
    return `🛠️ ¡Inscrito en ${tr.n} · ${ti.n}!\nModalidad: ${mod.n} · Pagado: $${chk.cost}.\nRequisito de graduación: ${ti.classes} clases + práctica real (${ti.minPrac}+ HUELLA) + examen teórico-práctico.`;
  },

  isClassWindow(enr){
    const mod=EDU_MODALITIES[enr.modality]||EDU_MODALITIES.nocturno;
    const dw=(S.d-1)%7,h=S.t/60;
    const dayOk=mod.days.includes(dw);
    const timeOk=h>=mod.start&&h<=mod.end;
    const late=timeOk&&h>=mod.lateAfter;
    return{dayOk,timeOk,late,mod};
  },

  attendClass(enrId,online){
    const e=this.ensure(),enr=e.enrollments[enrId];
    if(!enr||enr.status!=='active')return 'No tienes una matrícula activa en este programa.';
    if(enr.classesDone>=enr.classesReq)return 'Ya completaste las clases requeridas. Presenta tu examen final.';
    if(enr.lastClassDay===S.d)return '⛔ Ya asististe a tu sesión de hoy en este programa. El aprendizaje requiere constancia diaria — vuelve el próximo día de clase.';
    const pr=enr.kind==='acad'?ACAD_PROGRAMS[enr.id]:CERT_TRADES[enr.trade];
    if(online){
      if(!homeNet((upFloor&&upFloor.id)||'cuarto_p2'))return 'Necesitas Internet Cero-Net activo para aula virtual.';
      if(!pr||!pr.onlineOk)return 'Esta formación exige práctica presencial en el Instituto Técnico Cero (no disponible online).';
    }
    const win=this.isClassWindow(enr);
    const flexibleKidClass=enr.id==='acad_basica'&&typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode&&HOME_LIFE.isKidsMode();
    if(!flexibleKidClass&&!win.dayOk)return `📅 Hoy (${dayN()}) no hay clase para tu horario ${win.mod.short}. Aprovecha para trabajar, practicar tu oficio o descansar.`;
    if(!flexibleKidClass&&!win.timeOk)return `⏰ Fuera de horario. Tu clase ${win.mod.short} abre de ${win.mod.start}:00 a ${Math.floor(win.mod.end)}:${win.mod.end%1?'30':'00'}.`;
    if(S.e<16)return 'Estás demasiado agotado para aprovechar la clase (mínimo 16% energía).';

    // Registro de asistencia y tardanza
    enr.lastClassDay=S.d;
    enr.classesDone++;
    if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'wave',1.8);
    if(typeof AUDIO!=='undefined')AUDIO.play('ui_click');
    const latePen=win.late?0.65:1;
    if(win.late)enr.lates++;
    S.e=Math.max(0,S.e-15);
    S.y=Math.max(0,S.y-4);
    adv(120,'work');

    // Ganancia teórica (separada de habilidad práctica HUELLA)
    const subjKey=enr.kind==='acad'?enr.id:enr.trade;
    const thGain=Math.round((10+Math.random()*5)*latePen*(online?.88:1));
    e.theory[subjKey]=Math.min(100,(e.theory[subjKey]||0)+thGain);
    enr.theoryPts=e.theory[subjKey];

    // Práctica guiada leve en taller/clase (no sustituye experiencia real en calle/trabajo)
    if(enr.kind==='cert'&&typeof HUELLA!=='undefined'){
      const hKey=CERT_TRADES[enr.trade].huella;
      HUELLA.practice(hKey,`clase_${enr.trade}_t${enr.tier}`,{diff:Math.min(3,enr.tier),tool:1});
    }

    // Compañeros y vida en el campus
    let socialNote='';
    if(!online&&Math.random()<.42){
      const cm=EDU_CLASSMATES[Math.floor(Math.random()*EDU_CLASSMATES.length)];
      if(!e.classmates.includes(cm.n))e.classmates.push(cm.n);
      S.met[cm.n]=1;addR(cm.n,3);
      socialNote=`\n🤝 Hiciste grupo de estudio con ${cm.n} (${cm.role}, +3 confianza).`;
    }

    // Evaluación parcial automática al llegar al 50%
    const half=Math.max(1,Math.floor(enr.classesReq/2));
    let evalNote='';
    if(enr.classesDone===half&&!enr.midtermPassed){
      const score=Math.min(100,Math.round(50+(enr.theoryPts*.4)-(enr.absences*6)-(enr.lates*3)));
      enr.evalScores.push({type:'Parcial',day:S.d,score});
      enr.midtermPassed=score>=55?1:0;
      evalNote=score>=55?`\n📝 Evaluación parcial aprobada (${score}/100).`:`\n⚠️ Evaluación parcial baja (${score}/100): refuerza tu teoría antes del examen final.`;
    }

    e.laborRep=Math.min(100,(e.laborRep||0)+0.8);
    if(flexibleKidClass&&typeof HOME_LIFE!=='undefined'&&HOME_LIFE.ensure)HOME_LIFE.ensure().stars+=2;
    save();
    const ready=enr.classesDone>=enr.classesReq?'\n🎓 ¡Clases completadas! Ya puedes presentar el Examen Final en el Instituto.':'';
    return `📚 Clase ${enr.classesDone}/${enr.classesReq} de ${enr.title}${win.late?' (⚠️ Llegaste tarde · menor rendimiento)':''}.\n📘 Teoría: ${enr.theoryPts}/100 (+${thGain})${socialNote}${evalNote}${ready}`;
  },

  studyTheory(enrId){
    const e=this.ensure(),enr=e.enrollments[enrId];
    if(!enr||(enr.status!=='active'&&enr.status!=='retake'))return 'No tienes matrícula activa en ese programa.';
    if(enr.lastStudyDay===S.d)return 'Ya estudiaste apuntes hoy para este programa. Descansa para asimilar lo aprendido.';
    if(S.e<12)return 'Estás demasiado cansado para estudiar teoría.';
    enr.lastStudyDay=S.d;
    S.e=Math.max(0,S.e-10);
    adv(60,'work');
    const subjKey=enr.kind==='acad'?enr.id:enr.trade;
    const gain=Math.round(7+Math.random()*4);
    e.theory[subjKey]=Math.min(100,(e.theory[subjKey]||0)+gain);
    enr.theoryPts=e.theory[subjKey];
    save();
    return `📖 Repaso teórico completado (${enr.title}): Teoría ${enr.theoryPts}/100 (+${gain}).`;
  },

  attendanceRate(enr){
    const tot=enr.classesDone+(enr.absences||0);
    if(tot<=0)return 100;
    return Math.round((enr.classesDone/tot)*100);
  },

  // Verifica requisitos antes del examen final
  canTakeFinal(enrId,online){
    const e=this.ensure(),enr=e.enrollments[enrId];
    if(!enr)return{ok:false,msg:'Matrícula no encontrada.'};
    if(enr.status==='graduated')return{ok:false,msg:'Ya te graduaste de este programa.'};
    if(enr.status==='dropped')return{ok:false,msg:'Abandonaste este programa.'};
    if(enr.status==='failed')return{ok:false,msg:'Reprobaste definitivamente. Debes reinscribirte en un nuevo período.'};
    if(enr.classesDone<enr.classesReq)return{ok:false,msg:`Te faltan clases (${enr.classesDone}/${enr.classesReq}) antes del examen final.`};
    if(online&&enr.kind==='cert'&&!CERT_TRADES[enr.trade].onlineOk)return{ok:false,msg:'El examen práctico técnico debe presentarse presencialmente en el Instituto Técnico Cero.'};
    if(enr.status==='retake'&&!enr.retakePaid)return{ok:false,msg:'Debes inscribirte en Recuperación antes de repetir el examen.'};
    if(enr.kind==='cert'){
      const ti=CERT_TIERS[enr.tier],tr=CERT_TRADES[enr.trade];
      const prac=(S.huella&&S.huella.trades[tr.huella])||0;
      if(prac<ti.minPrac)return{ok:false,msg:`Te falta experiencia práctica real en ${tr.n}: tienes ${Math.round(prac)}/${ti.minPrac} en HUELLA. Trabaja o practica el oficio antes de examinarte.`};
    }
    return{ok:true,enr};
  },

  // Evaluar examen final con respuesta elegida por el jugador (answerIdx === q.ok)
  submitFinalExam(enrId,qIndex,answerIdx,online){
    const chk=this.canTakeFinal(enrId,online);
    if(!chk.ok)return{ok:false,passed:false,msg:chk.msg};
    const e=this.ensure(),enr=chk.enr;
    const pool=enr.kind==='acad'?EDU_QUESTIONS.acad:(EDU_QUESTIONS[enr.trade]||EDU_QUESTIONS.acad);
    const q=pool[qIndex%pool.length];
    const correct=answerIdx===q.ok;
    const att=this.attendanceRate(enr);
    const subjKey=enr.kind==='acad'?enr.id:enr.trade;
    const th=e.theory[subjKey]||enr.theoryPts||0;

    const minAtt=enr.kind==='acad'?ACAD_PROGRAMS[enr.id].minAtt:65;
    const minTh=enr.kind==='acad'?ACAD_PROGRAMS[enr.id].minTheory:CERT_TIERS[enr.tier].minTheory;
    const pracScore=enr.kind==='cert'?Math.min(100,((S.huella&&S.huella.trades[CERT_TRADES[enr.trade].huella])||0)*1.3):th;

    // Nota ponderada: 40% examen, 30% teoría, 20% asistencia, 10% práctica/tardanzas
    const examPart=correct?95:32;
    const latePenalty=Math.min(18,(enr.lates||0)*4);
    const grade=Math.max(0,Math.min(100,Math.round(examPart*.40+th*.30+att*.20+pracScore*.10-latePenalty)));
    enr.finalAttempts=(enr.finalAttempts||0)+1;
    enr.evalScores.push({type:`Examen Final #${enr.finalAttempts}`,day:S.d,score:grade,correct});
    S.e=Math.max(0,S.e-16);
    adv(90,'work');

    const attFail=att<minAtt;
    const thFail=th<minTh;
    const passed=correct&&!attFail&&!thFail&&grade>=65;

    if(passed){
      enr.status='graduated';
      enr.gradDay=S.d;
      enr.finalGrade=grade;
      const folio=`IC-2041-${String(S.d).padStart(2,'0')}${Math.floor(1000+Math.random()*9000)}`;
      e.transcript.push({code:folio,id:enr.id,title:enr.title,inst:enr.inst,day:S.d,grade,att,verified:true});
      e.laborRep=Math.min(100,(e.laborRep||0)+6);
      H('m',5);H('g',3);
      if(typeof LIFE!=='undefined'){LIFE.addRep('trabajo',6);LIFE.syncWorldNews()}
      if(enr.kind==='acad'){
        const pr=ACAD_PROGRAMS[enr.id];
        if(pr.setsBasic)e.basic=1;
        else if(pr.lvlTarget>(e.lvl||0))e.lvl=pr.lvlTarget;
        news(`¡Graduación oficial! Completaste ${pr.n} (Nota: ${grade}/100 · Folio ${folio}).`);
      }else{
        const tr=CERT_TRADES[enr.trade];
        e.certs[enr.trade]=Math.max(e.certs[enr.trade]||0,enr.tier);
        if(enr.tier>=3&&tr.legacy)e.courses[tr.legacy]=1;
        news(`¡Certificación verificada! ${enr.title} (Folio ${folio}).`);
      }
      save();
      return{ok:true,passed:true,grade,folio,msg:`🎓 ¡APROBADO CON ${grade}/100!\nCertificado verificable emitido: ${folio}\n${enr.title} — ${enr.inst}.`};
    }

    // Reprobado: pasa a recuperación o reprobación definitiva al 2do fallo
    enr.retakePaid=0;
    const reasons=[];
    if(!correct)reasons.push('respuesta incorrecta en evaluación');
    if(attFail)reasons.push(`asistencia insuficiente (${att}% < ${minAtt}%)`);
    if(thFail)reasons.push(`teoría insuficiente (${th} < ${minTh})`);
    if(enr.finalAttempts>=2){
      enr.status='failed';
      e.laborRep=Math.max(0,(e.laborRep||0)-3);
      save();
      return{ok:true,passed:false,grade,msg:`❌ Reprobaste el examen (${grade}/100) por segunda vez (${reasons.join(', ')}). Deberás reinscribirte en un próximo período.`};
    }
    enr.status='retake';
    save();
    return{ok:true,passed:false,grade,msg:`⚠️ Reprobaste el Examen Final (${grade}/100 · ${reasons.join(', ')}).\nTienes derecho a una Recuperación (tutoría + nuevo examen) antes de perder el período.`};
  },

  payRetake(enrId){
    const e=this.ensure(),enr=e.enrollments[enrId];
    if(!enr||enr.status!=='retake')return 'Este programa no requiere recuperación.';
    const fee=Math.max(25,Math.round((enr.tuitionPaid||60)*.35));
    if(S.m<fee)return `La recuperación y tutoría intensiva cuesta $${fee}.`;
    S.m-=fee;
    enr.retakePaid=1;
    enr.absences=Math.max(0,(enr.absences||0)-2);
    const subjKey=enr.kind==='acad'?enr.id:enr.trade;
    e.theory[subjKey]=Math.min(100,(e.theory[subjKey]||0)+14);
    enr.theoryPts=e.theory[subjKey];
    adv(90,'work');
    save();
    return `📘 Recuperación completada (-$${fee}): refuerzas teoría a ${enr.theoryPts}/100 y se justifica parte de tus ausencias. Ya puedes repetir el Examen Final.`;
  },

  dropEnrollment(enrId,reason){
    const e=this.ensure(),enr=e.enrollments[enrId];
    if(!enr||(enr.status!=='active'&&enr.status!=='retake'))return 'No tienes una matrícula activa que abandonar.';
    enr.status='dropped';
    enr.dropDay=S.d;
    e.dropped.push({id:enr.id,title:enr.title,day:S.d,classesDone:enr.classesDone,reason:reason||'Retiro voluntario'});
    e.laborRep=Math.max(0,(e.laborRep||0)-2);
    news(`Abandonaste ${enr.title} tras ${enr.classesDone} clases. Conservas tus conocimientos previos.`);
    save();
    return `🚪 Te retiraste de ${enr.title}. La matrícula no es reembolsable, pero conservas toda la teoría (${enr.theoryPts}/100) y práctica aprendida.`;
  },

  // Tracking diario de inasistencias + eventos académicos vivos
  dailyTick(){
    const e=this.ensure();
    if(e.lastDailyCheck===S.d)return;
    const prevDay=S.d-1;
    e.lastDailyCheck=S.d;
    if(prevDay>=1){
      const prevDw=(prevDay-1)%7;
      this.activeEnrollments().forEach(enr=>{
        if(enr.status!=='active'||enr.enrolledDay>=S.d||enr.classesDone>=enr.classesReq)return;
        const mod=EDU_MODALITIES[enr.modality]||EDU_MODALITIES.nocturno;
        if(mod.days.includes(prevDw)&&enr.lastClassDay!==prevDay){
          enr.absences=(enr.absences||0)+1;
          const maxAbs=Math.max(2,Math.ceil(enr.classesReq*.35));
          if(enr.absences>maxAbs){
            enr.status='retake';
            msg('Prof. Elena Ríos',`⚠️ Acumulaste ${enr.absences} inasistencias en ${enr.title}. Pasaste a estado de Recuperación.`);
          }else{
            msg('Prof. Elena Ríos',`📋 Falta registrada ayer en ${enr.title} (${enr.absences} ausencias). Cuida tu asistencia para no reprobar.`);
          }
        }
      });
    }
    // Evento académico semanal vivo
    if(S.d%7===2){
      const evs=[
        'Feria Técnica de Oficios en Instituto Cero: conoce instructores y empresas.',
        'Jornada de Puertas Abiertas en Facultad Universitaria Cero.',
        'Taller gratuito de orientación laboral y CV verificado con Prof. Elena Ríos.'
      ];
      const txt=evs[Math.floor(S.d/7)%evs.length];
      e.events.unshift(`Día ${S.d}: ${txt}`);
      e.events=e.events.slice(0,8);
      msg('Instituto Técnico Cero',`🎓 Agenda Académica: ${txt}`);
    }
  },

  // Oferta destacada semanal rotativa
  weeklyOffer(){
    const keys=Object.keys(CERT_TRADES);
    const idx=Math.floor((S.d-1)/7)%keys.length;
    return CERT_TRADES[keys[idx]];
  },

  // Menú interactivo simplificado del campus / aula virtual / CV
  openMenu(online,tab){
    const e=this.ensure(),curTab=tab||'resumen';
    const act=this.activeEnrollments();
    const offer=this.weeklyOffer();
    const nextAcad=Object.values(ACAD_PROGRAMS).find(p=>(p.setsBasic?!e.basic:(e.lvl||0)<p.lvlTarget));
    const tabBar=`<div class="inv-tabs">`
      +`<button type="button" class="inv-tab${curTab==='resumen'?' on':''}" onclick="EDU.openMenu(${online?1:0},'resumen')">🎓 Mis Cursos (${act.length})</button>`
      +`<button type="button" class="inv-tab${curTab==='acad'?' on':''}" onclick="EDU.openMenu(${online?1:0},'acad')">🏛️ Académico</button>`
      +`<button type="button" class="inv-tab${curTab==='cert'?' on':''}" onclick="EDU.openMenu(${online?1:0},'cert')">🛠️ Oficios</button>`
      +`<button type="button" class="inv-tab${curTab==='transcript'?' on':''}" onclick="EDU.openMenu(${online?1:0},'transcript')">📜 Títulos (${e.transcript.length})</button>`
      +`</div>`;

    if(curTab==='resumen'){
      const certList=Object.keys(CERT_TRADES).filter(k=>(e.certs[k]||0)>0).map(k=>`${CERT_TRADES[k].ic} ${CERT_TRADES[k].n} Nv.${e.certs[k]}`);
      const body=`${online?'Aula Virtual Cero-Net':'Instituto Técnico Cero'} · Nivel: ${this.lvlName()} (x${this.salaryMult()}) · Matrículas activas: ${act.length}/2`;
      const enrCards=act.length?act.map(x=>{
        const pct=Math.min(100,Math.round((x.classesDone/Math.max(1,x.classesReq))*100));
        const modShort=EDU_MODALITIES[x.modality]?.short||'Diurno';
        const statusTag=x.status==='retake'?'<span style="color:#f43f5e;font-weight:800">RECUPERACIÓN</span>':x.classesDone>=x.classesReq?'<span style="color:#34d399;font-weight:800">LISTO PARA EXAMEN</span>':`${x.classesDone}/${x.classesReq} clases`;
        return `<div class="card" style="border-left:4px solid ${x.status==='retake'?'#f43f5e':x.classesDone>=x.classesReq?'#34d399':'var(--ac)'}">`
          +`<h4><span>${esc(x.title)}</span><span>${statusTag}</span></h4>`
          +`<div style="font-size:11.5px;color:var(--mut)">Horario: ${esc(modShort)} · Teoría: ${x.theoryPts||0}/100 · Asistencia: ${this.attendanceRate(x)}%</div>`
          +`<div class="mbar" style="margin-top:5px"><span style="width:${pct}%;background:${x.classesDone>=x.classesReq?'#34d399':'#38bdf8'}"></span></div></div>`;
      }).join(''):`<div class="card"><div style="font-size:12px;color:var(--mut)">No tienes cursos activos. Elige <b>Académico</b> u <b>Oficios</b> arriba para inscribirte.</div></div>`;
      const html=tabBar
        +`<div class="card"><div class="kv"><div class="kvi"><small>Nivel Oficial</small><strong>${esc(this.lvlName())} (x${this.salaryMult()})</strong></div><div class="kvi"><small>Rep. Laboral</small><strong>${Math.round(e.laborRep||0)}/100</strong></div></div>`
        +(certList.length?`<div style="margin-top:6px">${certList.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>`:'')
        +`</div>`
        +enrCards
        +`<div class="card" style="font-size:11.5px"><b>⭐ Recomendado esta semana:</b> ${offer.ic} ${esc(offer.n)}</div>`;

      const ops=[];
      act.forEach(enr=>{
        if(enr.status==='active'&&enr.classesDone<enr.classesReq){
          ops.push([`📚 Ir a clase: ${enr.title} (${enr.classesDone}/${enr.classesReq})`,()=>{
            if(typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.start&&typeof document!=='undefined'&&document.getElementById('workShiftHud')){
              const win=this.isClassWindow(enr);
              const flexibleKidClass=enr.id==='acad_basica'&&typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode&&HOME_LIFE.isKidsMode();
              if(enr.lastClassDay===S.d||(!flexibleKidClass&&(!win.dayOk||!win.timeOk))||S.e<16){
                toast(this.attendClass(enr.id,online));this.openMenu(online,'resumen');return '';
              }
              WORK_SHIFT.start({title:`📚 Clase: ${enr.title}`,subtitle:online?'Aula Virtual Cero-Net':'Instituto Técnico Cero',timed:true,durationSec:4.5,gameMinutes:0,anim:'use',maxRadius:4,onComplete:()=>this.attendClass(enr.id,online)});
              return '';
            }
            const r=this.attendClass(enr.id,online);toast(r);this.openMenu(online,'resumen');return '';
          },'pri']);
          if((enr.theoryPts||0)<80)ops.push([`📖 Estudiar apuntes: ${enr.title} (${enr.theoryPts||0}/100)`,()=>{
            if(typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.start&&typeof document!=='undefined'&&document.getElementById('workShiftHud')){
              if(enr.lastStudyDay===S.d||S.e<12){toast(this.studyTheory(enr.id));this.openMenu(online,'resumen');return ''}
              WORK_SHIFT.start({title:`📖 Estudiando: ${enr.title}`,subtitle:'Repaso de apuntes teóricos',timed:true,durationSec:3.5,gameMinutes:0,anim:'use',maxRadius:4,onComplete:()=>this.studyTheory(enr.id)});
              return '';
            }
            const r=this.studyTheory(enr.id);toast(r);this.openMenu(online,'resumen');return '';
          }]);
        }else if(enr.status==='active'&&enr.classesDone>=enr.classesReq){
          ops.push([`📝 Presentar Examen Final: ${enr.title}`,()=>{this.openExamDlg(enr.id,online);return ''},'pri']);
        }else if(enr.status==='retake'){
          if(!enr.retakePaid)ops.push([`🔁 Pagar Recuperación: ${enr.title}`,()=>{const r=this.payRetake(enr.id);toast(r);this.openMenu(online,'resumen');return ''},'pri']);
          else ops.push([`📝 Repetir Examen Final: ${enr.title}`,()=>{this.openExamDlg(enr.id,online);return ''},'pri']);
        }
      });
      if(act.length<2){
        if(nextAcad)ops.push([`🏛️ Inscribirse en ${nextAcad.n} ($${nextAcad.tuition+nextAcad.materials})`,()=>{this.openModalityDlg('acad',nextAcad.id,null,online);return ''},act.length?'':'pri']);
        ops.push(['🛠️ Explorar Certificaciones de Oficios',()=>{this.openMenu(online,'cert');return ''}]);
      }
      if(act.length){
        ops.push(['⚙️ Gestionar / Abandonar matrícula',()=>{this.openMenu(online,'manage');return ''}]);
      }
      show({n:online?'💻 Aula Virtual Cero-Net':'🎓 Instituto Técnico Cero',o:()=>ops},body,html);
      return;
    }

    if(curTab==='manage'){
      const html=tabBar+`<div class="card"><h4>⚙️ Gestionar Matrículas Activas</h4><div style="font-size:11.5px;color:var(--mut)">Solo abandona un curso si necesitas liberar cupo (máximo 2 activos).</div></div>`;
      const ops=act.map(enr=>[`🚪 Abandonar: ${enr.title} (${enr.classesDone}/${enr.classesReq})`,()=>{const r=this.dropEnrollment(enr.id,'Retiro del estudiante');toast(r);this.openMenu(online,'resumen');return ''},'dng']);
      ops.push(['← Volver a Mis Cursos',()=>{this.openMenu(online,'resumen');return ''}]);
      show({n:'⚙️ Gestionar Matrículas',o:()=>ops},'Elige una matrícula solo si deseas retirarte.',html);
      return;
    }

    if(curTab==='acad'){
      const html=tabBar+`<div class="card"><h4>🏛️ Niveles Académicos</h4>${Object.values(ACAD_PROGRAMS).map(p=>{
        const done=p.setsBasic?!!e.basic:(e.lvl||0)>=p.lvlTarget;
        const isNext=nextAcad&&nextAcad.id===p.id;
        return `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${esc(p.n)}</b> ${done?'<span style="color:#34d399">✅ Completado</span>':isNext?`<span style="color:var(--ac);font-weight:800">➡ Disponible · $${p.tuition+p.materials} (${p.classes} clases)</span>`:`<span style="color:var(--mut)">🔒 $${p.tuition+p.materials} · ${p.classes} clases</span>`}<div style="font-size:11px;color:var(--mut)">${esc(p.desc)}</div></div>`;
      }).join('')}</div>`;
      const ops=[];
      if(nextAcad){
        ops.push([`📝 Inscribirse en ${nextAcad.n} ($${nextAcad.tuition+nextAcad.materials} · ${nextAcad.classes} clases)`,()=>{this.openModalityDlg('acad',nextAcad.id,null,online);return ''},'pri']);
      }
      ops.push(['← Volver a Mis Cursos',()=>{this.openMenu(online,'resumen');return ''}]);
      show({n:'🏛️ Educación Académica',o:()=>ops},nextAcad?`Tu siguiente grado disponible es ${nextAcad.n}.`:'¡Ya completaste todos los grados académicos!',html);
      return;
    }

    if(curTab==='cert'){
      const readyOps=[],lockedOps=[];
      const rows=Object.values(CERT_TRADES).map(tr=>{
        const cur=e.certs[tr.id]||0,nextTier=cur+1,prac=Math.round((S.huella&&S.huella.trades[tr.huella])||0);
        const ti=nextTier<=5?CERT_TIERS[nextTier]:null;
        const canPrac=!ti||prac>=ti.minPrac;
        if(ti){
          const label=`${tr.ic} ${tr.n} Nv.${nextTier} · $${ti.tuition+ti.materials} (${ti.classes}cl)${canPrac?'':' · 🔒 Prác.'+prac+'/'+ti.minPrac}`;
          (canPrac?readyOps:lockedOps).push([label,()=>{this.openModalityDlg('cert',tr.id,nextTier,online);return ''}]);
        }
        return `<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px;display:flex;justify-content:space-between;gap:8px"><span><b>${tr.ic} ${esc(tr.n)}</b> · ${this.certTierName(cur)}</span><span style="color:${canPrac?'#34d399':'var(--mut)'}">Prác. ${prac}${ti?'/'+ti.minPrac:''}</span></div>`;
      }).join('');
      const html=tabBar+`<div class="card"><h4>🛠️ Certificaciones de Oficios</h4><div style="font-size:11px;color:var(--mut);margin-bottom:5px">Los oficios listos para inscribir aparecen primero.</div>${rows}</div>`;
      const ops=readyOps.concat(lockedOps);
      ops.push(['← Volver a Mis Cursos',()=>{this.openMenu(online,'resumen');return ''}]);
      show({n:'🛠️ Certificaciones Técnicas',o:()=>ops},'Elige un oficio para seleccionar horario.',html);
      return;
    }

    // Tab: transcript
    const thRows=Object.entries(e.theory).map(([k,v])=>`• ${CERT_TRADES[k]?.n||ACAD_PROGRAMS[k]?.n||k}: Teoría ${v}/100`).join('\n');
    const expRows=Object.entries(e.workExp).map(([k,v])=>`• ${CERT_TRADES[k]?.n||k}: ${v} turnos verificados`).join('\n');
    const html=tabBar+`<div class="card"><h4>📜 Títulos Verificables (${e.transcript.length})</h4>${e.transcript.length?e.transcript.map(t=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${esc(t.title)}</b><br><span style="color:var(--mut)">Folio: <code>${esc(t.code)}</code> · Nota: ${t.grade}/100 · Día ${t.day} · ${esc(t.inst)}</span></div>`).join(''):'<span style="color:var(--mut)">Aún no tienes títulos oficiales emitidos.</span>'}</div>`
      +`<div class="card"><h4>📘 Teoría y Experiencia</h4><div style="font-size:11.5px;white-space:pre-line">${esc(thRows||'Sin materias teóricas cursadas aún.')}\n\n${esc(expRows||'Sin historial de turnos especializados aún.')}</div></div>`
      +`<div class="card"><h4>🤝 Compañeros de Clase</h4><div style="font-size:11.5px">${e.classmates.length?e.classmates.map(n=>`<span class="pill">${esc(n)}</span>`).join(''):'<span style="color:var(--mut)">Asiste a clases presenciales para conocer compañeros.</span>'}</div></div>`;
    show({n:'📜 Títulos Verificables y Kárdex',o:()=>[['← Volver a Mis Cursos',()=>{this.openMenu(online,'resumen');return ''}]]},'Registro oficial verificable de República de Cero.',html);
  },

  openModalityDlg(kind,id,tier,online){
    const label=kind==='acad'?ACAD_PROGRAMS[id].n:`${CERT_TRADES[id].n} · Nv.${tier} ${CERT_TIERS[tier].n}`;
    const cost=kind==='acad'?(ACAD_PROGRAMS[id].tuition+ACAD_PROGRAMS[id].materials):(CERT_TIERS[tier].tuition+CERT_TIERS[tier].materials);
    const classes=kind==='acad'?ACAD_PROGRAMS[id].classes:CERT_TIERS[tier].classes;
    const ops=Object.values(EDU_MODALITIES).map(m=>[
      `📅 ${m.n} — Inscribirse ($${cost})`,
      ()=>{
        const r=kind==='acad'?this.enrollAcad(id,m.id):this.enrollCert(id,tier,m.id);
        toast(r);this.openMenu(online,'resumen');return '';
      },
      m.id==='nocturno'?'pri':''
    ]);
    ops.push(['← Volver',()=>{this.openMenu(online,kind);return ''}]);
    show({n:`📅 Horario · ${label}`,o:()=>ops},`Costo total: $${cost} · ${classes} clases.\nElige el horario que mejor encaje con tu trabajo (puedes estudiar de noche o fines de semana).`);
  },

  openExamDlg(enrId,online,step=0,score=0,deck=null){
    const chk=this.canTakeFinal(enrId,online);
    if(!chk.ok){toast(chk.msg);this.openMenu(online,'resumen');return}
    const enr=chk.enr;
    const basePool=enr.kind==='acad'?EDU_QUESTIONS.acad:(EDU_QUESTIONS[enr.trade]||EDU_QUESTIONS.acad);
    const questions=deck||(()=>{
      const combined=[...basePool];
      if(combined.length<3)combined.push(...EDU_QUESTIONS.acad);
      const start=(S.d+enr.classesDone+enr.finalAttempts)%basePool.length;
      const picked=[];
      for(let i=0;i<Math.min(3,combined.length);i++){
        const q=combined[(start+i)%combined.length];
        if(!picked.includes(q))picked.push(q);
      }
      return picked;
    })();
    const q=questions[step];
    const total=questions.length;
    const ops=q.opts.map((opt,idx)=>[
      `${String.fromCharCode(65+idx)}) ${opt}`,
      ()=>{
        const nextScore=score+(idx===q.ok?1:0);
        if(step+1<total){
          this.openExamDlg(enrId,online,step+1,nextScore,questions);
          return '';
        }
        const passedQuiz=nextScore>=Math.ceil(total*0.66);
        const qi=basePool.indexOf(questions[0])>=0?basePool.indexOf(questions[0]):0;
        const synthAnswer=passedQuiz?basePool[qi].ok:((basePool[qi].ok+1)%basePool[qi].opts.length);
        const res=this.submitFinalExam(enrId,qi,synthAnswer,online);
        toast(`Evaluación (${nextScore}/${total} aciertos) · ${res.msg}`);
        this.openMenu(online,'resumen');return '';
      }
    ]);
    ops.push(['← Posponer examen',()=>{this.openMenu(online,'resumen');return ''}]);
    show({n:`📝 Examen Final (${step+1}/${total}) · ${enr.title}`,o:()=>ops},`Evaluación oficial (${enr.inst}) · Pregunta ${step+1} de ${total}:\n\n❓ ${q.q}\n\n(Apruebas con al menos ${Math.ceil(total*0.66)}/${total} + Teoría ${enr.theoryPts}/100 + Asistencia ${this.attendanceRate(enr)}%).`);
  }
};
