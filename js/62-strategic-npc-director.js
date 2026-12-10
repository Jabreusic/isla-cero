// ISLA CERO — 62: planificación estratégica sobre personajes y sistemas existentes.
var STRATEGIC_NPC={
  VERSION:2,
  REVIEW_INTERVAL:7,
  CAST_NAMES:[
    'Doña Rosa','Chino, mecánico','Vecina Carmen','Mikey','Sofía, periodista',
    'Lic. Vargas','Secretaria Magaly','Sargento Ortiz','Mateo, sindicalista','Camila, hotel'
  ],
  GOALS:{
    'Doña Rosa':[
      ['short','Mantener abierto y abastecido el colmado'],
      ['medium','Sostener beneficios sin comprometer la caja del negocio'],
      ['long','Reducir la dependencia de protección informal']
    ],
    'Chino, mecánico':[
      ['short','Conservar el taller operativo y atender la demanda'],
      ['medium','Ampliar el taller solo con capital, demanda y espacio comprobables'],
      ['long','Sostener un taller solvente con personal calificado']
    ],
    'Vecina Carmen':[
      ['short','Detectar necesidades comunitarias verificables'],
      ['medium','Coordinar apoyos con organizaciones existentes'],
      ['long','Fortalecer la red comunitaria sin duplicar servicios']
    ],
    Mikey:[
      ['short','Mantener sus ingresos y contactos existentes'],
      ['medium','Responder a pérdidas de recursos o influencia'],
      ['long','Conservar poder informal frente a cambios económicos']
    ],
    'Sofía, periodista':[
      ['short','Contrastar información de fuentes conocidas'],
      ['medium','Publicar investigaciones solo con evidencia verificable'],
      ['long','Mantener una red de fuentes sin exponerlas innecesariamente']
    ],
    'Lic. Vargas':[
      ['short','Proteger sus intereses profesionales y clientes existentes'],
      ['medium','Negociar acuerdos dentro de su autoridad legal'],
      ['long','Mantener su posición corporativa sin controlar recursos ajenos']
    ],
    'Secretaria Magaly':[
      ['short','Gestionar los expedientes municipales bajo su acceso'],
      ['medium','Completar trámites autorizados y documentados'],
      ['long','Conservar continuidad administrativa ante cambios de personal']
    ],
    'Sargento Ortiz':[
      ['short','Atender incidentes dentro de la jurisdicción policial'],
      ['medium','Coordinar investigaciones y órdenes autorizadas'],
      ['long','Preservar la seguridad sin alterar decisiones judiciales']
    ],
    'Mateo, sindicalista':[
      ['short','Observar condiciones laborales reales del puerto'],
      ['medium','Negociar mejoras cuando existan agravios comprobables'],
      ['long','Sostener acuerdos laborales con empleadores existentes']
    ],
    'Camila, hotel':[
      ['short','Cumplir sus turnos y responsabilidades hoteleras'],
      ['medium','Optar a una vacante real cuando sus méritos la respalden'],
      ['long','Avanzar profesionalmente sin crear puestos ficticios']
    ]
  },

  ensure(){
    if(!S.strategicNPC||typeof S.strategicNPC!=='object'){
      S.strategicNPC={version:this.VERSION,lastDailyD:0,lastPlanD:0,actors:{},decisionLog:[],publishedEvidence:{}};
    }
    const state=S.strategicNPC;
    state.version=this.VERSION;
    state.actors=state.actors||{};
    state.publishedEvidence=state.publishedEvidence||{};
    if(!Array.isArray(state.projects))state.projects=[];
    if(!Array.isArray(state.decisionLog))state.decisionLog=[];
    if(!Number.isInteger(state.nextCausalSeq)||state.nextCausalSeq<1)state.nextCausalSeq=1;
    this.CAST_NAMES.forEach(name=>{
      if(!state.actors[name]){
        state.actors[name]={
          goals:this.GOALS[name].map(([horizon,text])=>({horizon,text,status:'active',createdDay:S.d||1})),
          metrics:{},delegations:[],experiences:[]
        };
      }
      if(!Array.isArray(state.actors[name].goals))state.actors[name].goals=[];
      if(!state.actors[name].metrics)state.actors[name].metrics={};
      if(!Array.isArray(state.actors[name].delegations))state.actors[name].delegations=[];
      if(!Array.isArray(state.actors[name].experiences))state.actors[name].experiences=[];
    });
    return state;
  },

  people(){
    return (typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
  },

  person(name){
    return this.people().find(person=>person&&person.n===name&&person.t!=='dog'&&!person.dead)||null;
  },

  knownInformation(name){
    const mind=S.npcMind&&S.npcMind.agents&&S.npcMind.agents[name];
    if(!mind)return[];
    return (mind.knownFacts||[]).concat(mind.memory||[])
      .filter(item=>item&&typeof item.text==='string')
      .slice(0,20)
      .map(item=>({text:item.text,topic:item.topic||item.type||'',day:item.d||item.day||0}));
  },

  authority(name){
    const roles=S.infoGov&&S.infoGov.npcRoles||{};
    const role=roles[name]||null;
    if(!role)return{role:null,organization:null,allowed:[]};
    const allowed=typeof INFO_GOV!=='undefined'&&INFO_GOV.canAccess
      ?INFO_GOV.canAccess(name,'institucional',role.org)
      :{allowed:false};
    return{role:role.role,organization:role.org,allowed:allowed.allowed?[role.org]:[]};
  },

  requestRepair(actor,kind,district){
    const org={electricidad:'ceroenergia',agua:'ceroagua',internet:'cerored'}[kind];
    const access=this.authority(actor);
    if(!org||access.organization!==org||!access.allowed.includes(org)){
      return{ok:false,msg:'El cargo no autoriza esta solicitud institucional.'};
    }
    if(typeof INFO_GOV==='undefined'||!INFO_GOV.reportPublicFault){
      return{ok:false,msg:'El sistema institucional de reportes no está disponible.'};
    }
    const result=INFO_GOV.reportPublicFault(kind,district,actor);
    this.recordDecision(actor,'solicitar_reparacion',
      `El cargo autoriza reportar ${kind} en ${district} a ${org}; la orden queda sujeta a verificación y al sistema propietario.`,
      result.msg,{system:'INFO_GOV.reportPublicFault',negotiatedWith:org,
        affected:[district],alternatives:['no reportar','solicitar verificación']});
    return result;
  },

  delegate(actor,businessId,employeeName,task){
    const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses[businessId];
    const employee=business&&(business.employees||[]).find(item=>item.name===employeeName);
    if(!business||business.owner!==actor||!employee||typeof task!=='string'||!task.trim()){
      return{ok:false,msg:'Solo se puede delegar una tarea a personal existente de un negocio propio.'};
    }
    const record=this.ensure().actors[actor];
    record.delegations=record.delegations.filter(item=>item.employee!==employeeName);
    record.delegations.push({businessId,employee:employeeName,task:task.trim(),day:S.d||1});
    record.delegations=record.delegations.slice(-20);
    this.recordDecision(actor,'delegar_responsabilidad',
      `La tarea se asignó a ${employeeName}, integrante real de ${business.name}.`,
      task.trim(),{system:'STRATEGIC_NPC.delegate',negotiatedWith:employeeName,
        affected:[businessId,employeeName],alternatives:['realizar la tarea personalmente','posponer']});
    if(typeof save==='function')save();
    return{ok:true,msg:`Responsabilidad delegada a ${employeeName}.`};
  },

  hireEmployee(actor,businessId,role,employeeName){
    const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses[businessId];
    const catalog=business&&typeof BIZ_CATALOG!=='undefined'?BIZ_CATALOG[business.type]:null;
    const position=typeof BIZ_EMP_ROLES!=='undefined'?BIZ_EMP_ROLES[role]:null;
    if(!business||business.owner!==actor||!catalog||!position
      ||!catalog.rolesNeeded.includes(role)
      ||(business.employees||[]).some(employee=>employee.role===role)){
      return{ok:false,msg:'El negocio no tiene una vacante autorizada para ese puesto.'};
    }
    if(!employeeName||typeof BIZ_ECO==='undefined'||!BIZ_ECO.hireEmployee){
      return{ok:false,msg:'La contratación requiere una persona existente y el sistema laboral.'};
    }
    const reserve=position.wage*14;
    if((business.cash||0)<reserve){
      return{ok:false,msg:`La caja del negocio no cubre dos semanas de salario ($${reserve}).`};
    }
    const result=BIZ_ECO.hireEmployee(businessId,role,employeeName);
    if(!result.startsWith('👤 Contrataste')){
      this.recordDecision(actor,'aplazar_contratacion',
        `La vacante ${role} existe, pero ${employeeName} o el negocio no cumplen las condiciones laborales.`,
        result,{system:'BIZ_ECO.hireEmployee',negotiatedWith:employeeName,
          alternatives:['contratar ahora','posponer','buscar otra persona']});
      return{ok:false,msg:result};
    }
    this.recordDecision(actor,'contratar_personal',
      `${employeeName} es una persona existente; hay una vacante y caja para catorce días de salario.`,
      result,{system:'BIZ_ECO.hireEmployee',negotiatedWith:employeeName,
        spent:reserve,affected:[businessId,employeeName],
        alternatives:['contratar ahora','posponer','buscar otra persona']});
    return{ok:true,msg:result};
  },

  observe(name){
    const person=this.person(name);
    const ownedBusinesses=typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure
      ?Object.values(BIZ_ECO.ensure().businesses).filter(business=>business.owner===name)
      :[];
    return{
      name,knownInformation:this.knownInformation(name),
      personalCash:person&&person.L&&Number.isFinite(person.L.m)?person.L.m:null,
      businesses:ownedBusinesses.map(business=>({
        id:business.id,status:business.status,cash:business.cash,
        customers:business.stats&&business.stats.totalSales||0,
        employees:(business.employees||[]).map(employee=>employee.name)
      })),
      authority:this.authority(name)
    };
  },

  recordDecision(name,action,reason,result,details={}){
    const state=this.ensure();
    const day=S.d||1,causalId=details.causalId||`npc_${day}_${state.nextCausalSeq++}`;
    const decision={
      id:`decision_${causalId}`,causalId,day,actor:name,action,reason,
      alternatives:Array.isArray(details.alternatives)?details.alternatives.slice(0,8):[],
      spent:Number.isFinite(details.spent)?Math.max(0,details.spent):0,
      negotiatedWith:details.negotiatedWith||null,
      system:details.system||'STRATEGIC_NPC',
      affected:Array.isArray(details.affected)?details.affected.slice(0,12):[],
      result:result||'sin cambio',
      nextAction:details.nextAction||'reevaluar en la próxima revisión estratégica'
    };
    state.decisionLog.unshift(decision);
    state.decisionLog=state.decisionLog.slice(0,120);
    const actor=state.actors[name];
    if(actor){
      actor.experiences.unshift({
        causalId,day,action,result:decision.result,
        successful:details.successful===true,
        lesson:details.lesson||reason
      });
      actor.experiences=actor.experiences.slice(0,20);
    }
    return decision;
  },

  recordNews(category,title,body,id){
    if(typeof LIFE!=='undefined'&&LIFE.publishArticle){
      LIFE.publishArticle(category,title,body,id);
    }else if(typeof news==='function'){
      news(title);
    }
  },

  noteMaterialEvent(name,title,body,category,id){
    const causalId=id||`npc_${S.d||1}_${this.ensure().nextCausalSeq}`;
    if(typeof news==='function')news(title);
    this.recordNews(category||'empresas',title,body,id);
    if(typeof URBAN!=='undefined'&&URBAN.publish)URBAN.publish(body);
    if(typeof MD!=='undefined'&&MD.onEvent)MD.onEvent('npc_world_event',{actor:name,title,day:S.d||1,causalId});
    if(typeof MI_CAMINO!=='undefined'&&MI_CAMINO.record)MI_CAMINO.record(
      `npc:${causalId}`,body,S.d||1);
    return causalId;
  },

  dailyMetrics(){
    const state=this.ensure();
    const day=S.d||1;
    Object.values((S.bizEco&&S.bizEco.businesses)||{}).forEach(business=>{
      if(!['wb_rosa','wb_taller'].includes(business.id))return;
      const owner=business.owner,record=state.actors[owner];
      if(!record)return;
      const metrics=record.metrics,businessLedger=business.register||{};
      const sales=Number(businessLedger.cashIn||0)+Number(businessLedger.cardIn||0)
        +Number(businessLedger.transferIn||0);
      const expenses=Number(businessLedger.expenses||0);
      const previous=metrics.businessDay;
      if(previous&&previous.day===day)return;
      if(previous){
        const profitable=sales-previous.sales-(expenses-previous.expenses)>0;
        metrics.profitDays=profitable?(metrics.profitDays||0)+1:0;
        const demand=(business.stats&&business.stats.totalSales||0)-previous.totalSales>0;
        metrics.demandDays=demand?(metrics.demandDays||0)+1:0;
        const lostStaff=(business.stats&&business.stats.lostStaff||0)-previous.lostStaff>0;
        metrics.staffLossDays=lostStaff?(metrics.staffLossDays||0)+1:0;
      }
      metrics.businessDay={
        day,sales,expenses,totalSales:business.stats&&business.stats.totalSales||0,
        lostStaff:business.stats&&business.stats.lostStaff||0
      };
    });
    const mateo=this.ensure().actors['Mateo, sindicalista'].metrics;
    const portEmployees=Object.values((S.bizEco&&S.bizEco.businesses)||{})
      .filter(business=>business.dist==='puerto'&&business.status==='open')
      .flatMap(business=>business.employees||[]);
    const strained=portEmployees.filter(employee=>
      Number.isFinite(employee.morale)&&employee.morale<35).length;
    mateo.strainedLaborDays=portEmployees.length>=3&&strained>=Math.ceil(portEmployees.length*.4)
      ?(mateo.strainedLaborDays||0)+1:0;
  },

  expansionOpportunity(){
    if(typeof BIZ_ECO==='undefined'||!BIZ_ECO.ensure||!BIZ_ECO.expandBusiness)return null;
    const business=BIZ_ECO.ensure().businesses.wb_taller;
    if(!business||business.owner!=='Chino, mecánico'||business.status!=='open')return null;
    const expansion=typeof BIZ_EXPANSIONS!=='undefined'?BIZ_EXPANSIONS.ampliar_local:null;
    const catalog=typeof BIZ_CATALOG!=='undefined'?BIZ_CATALOG[business.type]:null;
    if(!expansion||!catalog||(business.expansions||[]).includes(expansion.id))return null;
    const building=typeof B!=='undefined'&&B.find(item=>item.int&&item.int.id===business.bId);
    const metrics=this.ensure().actors['Chino, mecánico'].metrics;
    const reserve=catalog.rentDay*7;
    const requirements={
      capital:business.cash>=expansion.cost+reserve,
      demand:(metrics.demandDays||0)>=5,
      staff:(business.employees||[]).some(employee=>employee.name==='Chino, mecánico'),
      physicalSpace:!!building&&(business.spaceMax-business.spaceUsed)>=3
    };
    return{business,expansion,requirements,ready:Object.values(requirements).every(Boolean)};
  },

  startExpansionProject(opportunity){
    const state=this.ensure(),business=opportunity&&opportunity.business;
    const expansion=opportunity&&opportunity.expansion;
    if(!business||!expansion||!opportunity.ready)return null;
    const id=`npc_project_${business.id}_${expansion.id}`;
    let project=state.projects.find(item=>item.id===id);
    if(project&&['in_progress','paused'].includes(project.status)){
      if(project.status==='paused'){
        project.status='in_progress';
        project.dueDay=(S.d||1)+7;
        project.obstacles=[];
        this.recordDecision(business.owner,'reanudar_proyecto',
          'Las condiciones de caja, demanda, plantilla y espacio vuelven a ser suficientes.',
          'se reanuda el proyecto sin reservar ni crear dinero',
          {system:'STRATEGIC_NPC.startExpansionProject',affected:[business.id,business.bId],
            alternatives:['reanudar','mantener pausado'],nextAction:`revisar avance el día ${project.dueDay}`});
      }
      return project;
    }
    if(project&&project.status==='completed')return project;
    project={
      id,causalId:`npc_project_${business.id}_${S.d||1}`,
      actor:business.owner,type:'business_expansion',businessId:business.id,
      expansionId:expansion.id,status:'in_progress',stageIndex:1,
      stages:[
        {name:'Preparar obra',status:'completed',completedDay:S.d||1},
        {name:'Ejecutar ampliación con BIZ_ECO',status:'in_progress'}
      ],
      cost:expansion.cost,resourceSource:`business:${business.id}`,
      participants:[business.owner].concat((business.employees||[]).map(item=>item.name)),
      dependencies:['negocio abierto','demanda sostenida','plantilla existente','espacio físico'],
      obstacles:[],startedDay:S.d||1,dueDay:(S.d||1)+7
    };
    state.projects.push(project);
    this.recordDecision(business.owner,'iniciar_proyecto',
      'La ampliación tiene caja, demanda, personal y espacio suficientes; el costo sigue en la caja del negocio hasta que BIZ_ECO ejecute la obra.',
      `proyecto ${id} planificado para el día ${project.dueDay}`,
      {system:'STRATEGIC_NPC.startExpansionProject',spent:0,
        affected:[business.id,business.bId],alternatives:['iniciar proyecto','posponer'],
        nextAction:`revalidar recursos y ejecutar mediante BIZ_ECO el día ${project.dueDay}`});
    return project;
  },

  tickProjects(){
    const state=this.ensure(),day=S.d||1;
    for(const project of state.projects){
      if(!['in_progress','paused'].includes(project.status)||project.dueDay>day)continue;
      const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses[project.businessId];
      if(!business||business.owner!==project.actor){
        project.status='abandoned';
        project.obstacles=['el responsable o el negocio ya no existe bajo la propiedad prevista'];
        project.completedDay=day;
        this.recordDecision(project.actor,'abandonar_proyecto',
          'La organización o su propietario cambiaron; el proyecto no se transfiere automáticamente a otra persona.',
          'proyecto abandonado sin gasto ni activos creados',
          {system:'STRATEGIC_NPC.tickProjects',affected:[project.businessId],
            alternatives:['transferir con autoridad explícita','abandonar'],
            nextAction:'crear un nuevo plan si un responsable autorizado lo solicita'});
        continue;
      }
      const opportunity=this.expansionOpportunity();
      if(!opportunity||!opportunity.ready){
        project.status='paused';
        project.stageIndex=1;
        project.obstacles=opportunity
          ?Object.keys(opportunity.requirements).filter(key=>!opportunity.requirements[key])
          :['negocio cerrado o expansión ya no disponible'];
        project.dueDay=day+7;
        this.recordDecision(project.actor,'pausar_proyecto',
          `No se cumplen las dependencias actuales: ${project.obstacles.join(', ')}.`,
          'no se gastó la caja empresarial; el proyecto se revisará en siete días',
          {system:'STRATEGIC_NPC.tickProjects',affected:[project.businessId],
            alternatives:['pausar','abandonar'],nextAction:`revalidar el día ${project.dueDay}`});
        continue;
      }
      const result=BIZ_ECO.expandBusiness(project.businessId,project.expansionId);
      if(!result.startsWith('🏗️')){
        project.status='paused';
        project.obstacles=[result];
        project.dueDay=day+7;
        this.recordDecision(project.actor,'aplazar_proyecto',
          `BIZ_ECO rechazó la obra: ${result}`,
          'el sistema propietario conservó sus validaciones y no se reportó la obra como completada',
          {system:'BIZ_ECO.expandBusiness',affected:[project.businessId],
            alternatives:['corregir la condición','posponer','abandonar'],
            nextAction:`reevaluar el día ${project.dueDay}`});
        continue;
      }
      project.status='completed';
      project.stageIndex=project.stages.length;
      project.completedDay=day;
      project.stages.forEach(stage=>{
        stage.status='completed';
        if(!stage.completedDay)stage.completedDay=day;
      });
      project.obstacles=[];
      const goal=state.actors[project.actor].goals.find(item=>item.horizon==='medium');
      if(goal)goal.status='done';
      const decision=this.recordDecision(project.actor,'completar_proyecto',
        'Al vencer el plazo se revalidaron caja, demanda, personal y espacio; BIZ_ECO autorizó y cobró la inversión de la caja real.',
        result,{system:'BIZ_ECO.expandBusiness',causalId:project.causalId,
          spent:project.cost,affected:[project.businessId,business.bId],
          alternatives:['completar con condiciones verificadas','posponer','abandonar'],
          nextAction:'medir ventas, costos y capacidad antes de proponer otra obra',successful:true});
      this.noteMaterialEvent(project.actor,'Chino amplió el taller con recursos del negocio',
        'El Taller de Chino amplió su capacidad tras registrar demanda sostenida y financiar la obra con su propia caja.',
        'empresas',decision.causalId);
      if(typeof LIFE!=='undefined'&&LIFE.adjustRel){
        LIFE.adjustRel('Chino, mecánico','Mateo, sindicalista',{know:1,aff:2,trust:2});
        LIFE.adjustRel('Mateo, sindicalista','Chino, mecánico',{know:1,aff:2,trust:2});
      }
    }
  },

  verifiedResearch(){
    const mind=S.npcMind&&S.npcMind.agents&&S.npcMind.agents['Sofía, periodista'];
    if(!mind)return[];
    return(mind.knownFacts||[]).filter(fact=>fact&&fact.verified===true
      &&typeof fact.text==='string'&&fact.text.trim()
      &&typeof fact.source==='string'&&fact.source.trim()
      &&typeof fact.sourceId==='string'&&fact.sourceId.trim()
      &&!/misiones?|campaña/i.test(fact.source));
  },

  publishVerifiedResearch(){
    const state=this.ensure(),published=state.publishedEvidence;
    const evidence=this.verifiedResearch();
    if(!evidence.length)return false;
    const fact=evidence.find(item=>!published[item.sourceId]);
    if(!fact)return false;
    published[fact.sourceId]=S.d||1;
    if(typeof LIFE!=='undefined'&&LIFE.adjustRel){
      LIFE.adjustRel('Sofía, periodista','Lic. Vargas',{know:2,aff:-5,rival:8,resent:5});
      LIFE.adjustRel('Lic. Vargas','Sofía, periodista',{know:2,aff:-2,rival:4,resent:2});
    }
    const decision=this.recordDecision('Sofía, periodista','publicar_investigacion',
      `La fuente ${fact.source} aportó evidencia verificada: ${fact.text}`,
      'publicación registrada sin alterar la fuente original',
      {system:'LIFE.publishArticle',affected:['Sofía, periodista','Lic. Vargas'],
        alternatives:['publicar evidencia verificada','seguir contrastando','no publicar'],
        nextAction:'buscar fuentes adicionales y observar la respuesta pública',successful:true});
    this.noteMaterialEvent('Sofía, periodista',
      'Sofía publicó una investigación con evidencia verificada',
      `Sofía, periodista publicó una investigación respaldada por ${fact.source}. La fuente y el documento quedaron registrados.`,
      'politica',decision.causalId);
    return true;
  },

  evaluate(name){
    const observed=this.observe(name);
    const opportunities=[],threats=[];
    if(name==='Chino, mecánico'){
      const opportunity=this.expansionOpportunity();
      if(opportunity)opportunities.push({
        id:'expandir_taller',ready:opportunity.ready,requirements:opportunity.requirements,
        reason:'La expansión depende de caja del taller, demanda reciente, personal y local existente.'
      });
    }
    if(name==='Sofía, periodista'){
      if(this.verifiedResearch().length)opportunities.push({
        id:'publicar_investigacion',ready:true,reason:'Hay evidencia verificada de una fuente identificada.'
      });
    }
    if(name==='Mateo, sindicalista'
      &&(this.ensure().actors[name].metrics.strainedLaborDays||0)>=3){
      threats.push({id:'agravio_laboral',reason:'La moral baja persiste entre trabajadores reales del puerto.'});
    }
    if(name==='Chino, mecánico'){
      const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses.wb_taller;
      if(business&&business.status!=='open'){
        threats.push({id:'taller_cerrado',reason:`El taller está ${business.status}; no se autoriza invertir hasta verificar una reapertura viable.`});
      }
    }
    if(name==='Doña Rosa'){
      const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses.wb_rosa;
      if(business&&typeof BIZ_ECO!=='undefined'&&BIZ_ECO.executePreventiveAction){
        const health=BIZ_ECO.healthIndicators?BIZ_ECO.healthIndicators(business.id):null;
        if((business.consecutiveLossDays||0)>=2&&business.pendingOrders?.length){
          BIZ_ECO.executePreventiveAction(business.id,'reducir_compras');
        }
        if(health&&(health.riesgo==='alto'||health.riesgo==='moderado')
          &&(business.basePriceMult||business.priceMult||1)>.75){
          BIZ_ECO.executePreventiveAction(business.id,'modificar_precio');
        }
      }
    }
    if(name==='Doña Rosa'){
      const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses.wb_rosa;
      if(business&&(business.status==='closed'||(business.consecutiveLossDays||0)>=3)){
        threats.push({id:'riesgo_colmado',reason:'El negocio existente está cerrado o acumula pérdidas.'});
      }
    }
    return{observed,opportunities,threats};
  },

  evaluateBusinessBeforeClosure(business){
    if(!business)return false;
    const assessment=typeof BIZ_ECO!=='undefined'&&BIZ_ECO.preventClosure
      ?BIZ_ECO.preventClosure(business.id):{health:null,alternatives:[]};
    const actor=business.owner;
    if(!actor||!this.ensure().actors[actor])return false;
    const attempted=[];
    if(typeof BIZ_ECO!=='undefined'&&BIZ_ECO.executePreventiveAction){
      if(business.pendingOrders?.length){
        attempted.push(BIZ_ECO.executePreventiveAction(business.id,'reducir_compras'));
      }
      if((business.basePriceMult||business.priceMult||1)>.75){
        attempted.push(BIZ_ECO.executePreventiveAction(business.id,'modificar_precio'));
      }
    }
    const results=attempted.length
      ?attempted.map(item=>`${item.action}: ${item.ok?'aplicada':item.msg}`).join('; ')
      :'no se ejecutó una alternativa preventiva';
    const notSelected=(assessment.executableAlternatives||[])
      .filter(action=>!attempted.some(item=>item.action===action));
    const deferred=notSelected.length
      ?` Opciones ejecutables no seleccionadas por la política actual: ${notSelected.join(', ')}.`
      :'';
    const unavailableActions=[
      ...(assessment.negotiationRequired||[]).map(action=>`${action}: falta un iniciador NPC conectado al protocolo contractual`),
      ...(assessment.blockedAlternatives||[]).map(action=>
        `${action}: ${action==='promocionar'||action==='buscar_clientes'
          ?'requiere una campaña del propietario'
          :'no tiene ejecutor conectado'}`)
    ];
    const unavailable=unavailableActions.length
      ?` No ejecutables: ${unavailableActions.join('; ')}.`
      :'';
    this.recordDecision(actor,'evaluar_cierre_preventivo',
      'Se evaluaron caja, deuda, inventario, demanda y supervivencia del establecimiento antes de cerrar.',
      `${results}.${deferred} salud=${assessment.health?.risk||'desconocida'}, supervivencia=${assessment.health?.diasSupervivenciaEstimada??'desconocida'} días.${unavailable}`,
      {system:'STRATEGIC_NPC.evaluateBusinessBeforeClosure',negotiatedWith:'BIZ_ECO',
        affected:[business.id],
        alternatives:assessment.executableAlternatives||['mantener abierto','cerrar']});
    return true;
  },

  planActor(name){
    const assessment=this.evaluate(name);
    if(name==='Chino, mecánico'){
      const opportunity=assessment.opportunities.find(item=>item.id==='expandir_taller');
      if(opportunity&&opportunity.ready){
        this.startExpansionProject(this.expansionOpportunity());
      }else if(opportunity){
        const missing=Object.keys(opportunity.requirements)
          .filter(key=>!opportunity.requirements[key]).join(', ');
        this.recordDecision(name,'posponer_expansion',
          `Aún no se cumplen las condiciones reales: ${missing}.`,
          'mantener la caja y reevaluar en la siguiente revisión',
          {system:'STRATEGIC_NPC.expansionOpportunity',
            alternatives:['posponer','buscar financiación','reducir el alcance'],
            nextAction:`reevaluar cuando se resuelva: ${missing}`});
      }
    }
    if(name==='Sofía, periodista')this.publishVerifiedResearch();
    if(name==='Mateo, sindicalista'){
      const strainedDays=this.ensure().actors[name].metrics.strainedLaborDays||0;
      if(strainedDays>=3){
        this.recordDecision(name,'organizar_reclamo',
          `Las condiciones laborales portuarias adversas persistieron ${strainedDays} días.`,
          'conflicto laboral derivado de moral observada; sin fondos o trabajadores nuevos',
          {system:'STRATEGIC_NPC.evaluate',affected:['empleo_portuario'],
            alternatives:['negociar condiciones','organizar reclamo','esperar nuevos datos'],
            nextAction:'reevaluar si la moral y la plantilla cambian'});
      }
    }
    if(!this.ensure().decisionLog.some(item=>item.actor===name&&item.day===(S.d||1))){
      const reason=assessment.threats.length
        ?`Se mantiene el plan mientras se evalúa esta amenaza: ${assessment.threats.map(item=>item.reason).join(' ')}`
        :assessment.opportunities.length
          ?`La oportunidad requiere condiciones adicionales: ${assessment.opportunities.map(item=>item.reason).join(' ')}`
          :'Los datos conocidos y recursos actuales no justifican alterar el plan ni ejecutar una acción irreversible.';
      const alternatives=assessment.opportunities.map(item=>item.id);
      alternatives.push('mantener la estrategia y reevaluar');
      this.recordDecision(name,'mantener_estrategia',reason,
        'sin cambio de patrimonio, cargo, propiedad o inventario',
        {system:'STRATEGIC_NPC.planActor',alternatives,
          nextAction:'reevaluar información, necesidades y recursos en la próxima revisión'});
    }
    return assessment;
  },

  staffOpportunity(){
    const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses.wb_taller;
    const metrics=this.ensure().actors['Chino, mecánico'].metrics;
    if(!business||!business.stats||(metrics.staffLossDays||0)<1
      ||typeof BIZ_CATALOG==='undefined'||typeof BIZ_EMP_ROLES==='undefined'
      ||typeof BIZ_ECO==='undefined'||!BIZ_ECO.allRealNpcs)return false;
    const catalog=BIZ_CATALOG[business.type];
    const vacancy=catalog&&catalog.rolesNeeded.find(role=>
      !(business.employees||[]).some(employee=>employee.role===role));
    const position=vacancy&&BIZ_EMP_ROLES[vacancy];
    if(!position||(business.cash||0)<position.wage*14)return false;
    const candidate=BIZ_ECO.allRealNpcs().find(person=>
      person&&person.L&&person.n!=='Chino, mecánico'
      &&!person.clerk&&!person.dead
      &&!(person.settlement&&person.settlement.work)
      &&!(S.bizEco.deceased&&S.bizEco.deceased[person.n])
      &&(typeof distAt!=='function'||distAt(person.x??person.px??0,person.z??person.pz??0)===business.dist)
      &&!Object.values(S.bizEco.businesses).some(item=>
        (item.employees||[]).some(employee=>employee.name===person.n))
      &&!(business.employees||[]).some(employee=>employee.name===person.n));
    if(!candidate)return false;
    const result=this.hireEmployee('Chino, mecánico',business.id,vacancy,candidate.n);
    if(!result.ok)return false;
    metrics.staffLossDays=0;
    this.delegate('Chino, mecánico',business.id,candidate.n,
      'Atender la vacante y ayudar a recuperar los servicios perdidos por falta de personal.');
    this.noteMaterialEvent('Chino, mecánico','El Taller de Chino contrató personal para atender la demanda',
      `${candidate.n} se incorporó al taller mediante una vacante real y con fondos reservados para su salario.`,
      'empresas',`npc_hire_${business.id}_${candidate.n}_${S.d}`);
    return true;
  },

  reviewStableBusinessAlliances(){
    const metrics=this.ensure().actors['Doña Rosa'].metrics;
    if((metrics.profitDays||0)<14||metrics.carmenAllianceDay)return false;
    if(typeof LIFE==='undefined'||!LIFE.adjustRel)return false;
    LIFE.adjustRel('Doña Rosa','Vecina Carmen',{know:1,aff:2,trust:2});
    LIFE.adjustRel('Vecina Carmen','Doña Rosa',{know:1,aff:2,trust:2});
    metrics.carmenAllianceDay=S.d||1;
    this.recordDecision('Doña Rosa','fortalecer_alianza_barrial',
      'El colmado sostuvo beneficios durante catorce días y Carmen ya es una aliada existente.',
      'se fortaleció la relación social existente sin transferir dinero',
      {system:'LIFE.adjustRel',negotiatedWith:'Vecina Carmen',
        affected:['Doña Rosa','Vecina Carmen'],alternatives:['fortalecer alianza','no intervenir'],
        successful:true});
    return true;
  },

  narrativeStatus(name){
    const state=this.ensure(),actor=state.actors[name],metrics=actor&&actor.metrics||{};
    if(name==='Doña Rosa'){
      const business=S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses.wb_rosa;
      if(!business)return'activo';
      if(business.status==='closed'||(business.consecutiveLossDays||0)>=3)return'presionada';
      return business.status==='open'&&(metrics.profitDays||0)>=14?'prospero':'activo';
    }
    if(name==='Mikey'){
      const person=this.person(name);
      const relations=Object.values((S.life&&S.life.rels)||{}).filter(relation=>
        relation&&(relation.a==='Mikey'||relation.b==='Mikey')
        &&relation.a!=='Jugador'&&relation.b!=='Jugador');
      const hasBusiness=Object.values((S.bizEco&&S.bizEco.businesses)||{})
        .some(business=>business.owner==='Mikey'&&business.status==='open');
      const declining=person&&person.L&&person.L.m<30&&relations.length<2&&!hasBusiness;
      if(metrics.influenceLossDay!==(S.d||1)){
        metrics.influenceLossDays=declining?(metrics.influenceLossDays||0)+1:0;
        metrics.influenceLossDay=S.d||1;
      }
      return metrics.influenceLossDays>=14?'debilitado'
        :typeof isEnemy==='function'&&isEnemy('Mikey')?'hostil':'activo';
    }
    if(name==='Sofía, periodista'){
      const hasPublished=Object.keys(state.publishedEvidence).length>0;
      return hasPublished?'publicada':'activo';
    }
    if(name==='Mateo, sindicalista'){
      return(metrics.strainedLaborDays||0)>=3?'en_huelga':'activo';
    }
    if(name==='Camila, hotel'){
      const business=Object.values((S.bizEco&&S.bizEco.businesses)||{})
        .find(item=>item.bId==='hotel'&&item.status==='open');
      const vacancy=business&&(business.vacancies||[]).find(item=>
        item&&['gerente','administrador'].includes(item.role)&&item.open===true);
      const labor=S.bizEco&&S.bizEco.labor&&S.bizEco.labor[name];
      return vacancy&&labor&&(labor.experience||0)>=45&&labor.qualified
        ?'gerente':'activo';
    }
    return'activo';
  },

  isVerifiedThreatened(name){
    const mind=S.npcMind&&S.npcMind.agents&&S.npcMind.agents[name];
    return!!(mind&&(mind.memory||[]).some(item=>
      item&&item.type==='amenaza'&&item.verified===true));
  },

  reviewInstitutionalSuccession(){
    if(typeof INFO_GOV==='undefined'||!INFO_GOV.ensure)return[];
    const roles=INFO_GOV.ensure().npcRoles;
    const deceased=S.bizEco&&S.bizEco.deceased||{};
    const replacements=[];
    Object.keys(roles).forEach(former=>{
      const vacancy=roles[former];
      const crimeRecord=S.crim&&S.crim.npcRecords&&S.crim.npcRecords[former]||{};
      const explicitDeparture=vacancy&&['resigned','retired','dismissed','incarcerated','bankrupt','abandoned']
        .includes(vacancy.status);
      const incarcerated=Number(crimeRecord.incarceratedUntil||crimeRecord.inPrisonUntil)>(S.d||1);
      const departed=!!deceased[former]||explicitDeparture||incarcerated
        ||!!(vacancy&&vacancy.departureReason);
      if(!vacancy||!departed||vacancy.successionPending===false)return;
      const candidate=Object.keys(roles).filter(name=>name!==former
        &&roles[name]&&roles[name].org===vacancy.org&&!deceased[name]
        &&!['vacant','resigned','retired','dismissed','incarcerated','bankrupt','abandoned'].includes(roles[name].status))
        .map(name=>({name,person:this.person(name),role:roles[name]}))
        .filter(item=>item.person&&!item.person.dead)
        .sort((a,b)=>(b.role.seniority||0)-(a.role.seniority||0))[0];
      if(!candidate){
        vacancy.departureReason=vacancy.departureReason||(deceased[former]?'deceased':vacancy.status);
        vacancy.status='vacant';
        vacancy.successionPending=true;
        return;
      }
      const previousRole=candidate.role.role;
      roles[candidate.name]=Object.assign({},vacancy,{sinceDay:S.d||1,status:'active'});
      roles[former]=Object.assign({},vacancy,{
        status:'vacant',departureReason:vacancy.departureReason||'deceased',
        vacantSince:S.d||1,successionPending:false
      });
      const decision=this.recordDecision(candidate.name,'sucesion_institucional',
        `${former} dejó el cargo; ${candidate.name} ya pertenecía a ${vacancy.org}.`,
        `asumió el cargo desde ${previousRole} sin crear otra institución`,
        {system:'INFO_GOV.npcRoles',negotiatedWith:former,
          affected:[former,candidate.name,vacancy.org],
          alternatives:['promover funcionario existente','dejar vacante'],
          nextAction:'continuar las operaciones y preservar el presupuesto institucional',successful:true});
      this.noteMaterialEvent(candidate.name,'Un funcionario existente asumió un cargo institucional',
        `${candidate.name} asumió un cargo vacante en ${vacancy.org}; la institución conserva su personal y presupuesto.`,
        'politica',decision.causalId);
      replacements.push({former,successor:candidate.name,organization:vacancy.org});
    });
    return replacements;
  },

  departInstitutionalRole(actor,reason){
    const permitted=['resigned','retired','dismissed','incarcerated','bankrupt','abandoned'];
    const roles=typeof INFO_GOV!=='undefined'&&INFO_GOV.ensure?INFO_GOV.ensure().npcRoles:{};
    const role=roles[actor];
    if(!role||!permitted.includes(reason)){
      return{ok:false,msg:'Se requiere un cargo institucional existente y una causa de sucesión válida.'};
    }
    role.status=reason;
    role.departureReason=reason;
    role.departureDay=S.d||1;
    const replacements=this.reviewInstitutionalSuccession();
    if(typeof save==='function')save();
    return{ok:true,replacements,msg:replacements.length
      ?`${replacements[0].successor} asumió el cargo vacante.`
      :'El cargo quedó vacante hasta que exista un funcionario elegible.'};
  },

  institutionalCoverage(){
    const orgs=typeof INFO_GOV!=='undefined'&&INFO_GOV.ORGS?INFO_GOV.ORGS:{};
    const companies=S.infra&&S.infra.companies||{};
    const domains={
      consorcio:Object.keys(companies).some(id=>/cero/.test(id)),
      gobierno:!!orgs.municipio,
      banca:typeof BANKS!=='undefined'&&Object.keys(BANKS).length>0,
      energia:!!orgs.ceroenergia,
      salud:!!orgs.salud,
      logistica:!!orgs.puerto||!!companies.cerologistica,
      construccion:!!companies.constructora_sur,
      educacion:typeof EDU!=='undefined'
    };
    return Object.keys(domains).map(domain=>({domain,covered:domains[domain]}));
  },

  dailyTick(){
    const state=this.ensure(),day=S.d||1;
    if(state.lastDailyD===day)return;
    state.lastDailyD=day;
    this.dailyMetrics();
    this.reviewInstitutionalSuccession();
    this.tickProjects();
    this.staffOpportunity();
    if(day-state.lastPlanD<this.REVIEW_INTERVAL)return;
    state.lastPlanD=day;
    this.CAST_NAMES.forEach(name=>this.planActor(name));
    this.reviewStableBusinessAlliances();
  },

  developerTool:{
    decisions(){return STRATEGIC_NPC.ensure().decisionLog.slice()},
    inspect(name){
      if(!STRATEGIC_NPC.CAST_NAMES.includes(name))return null;
      const actor=STRATEGIC_NPC.ensure().actors[name];
      return Object.assign(STRATEGIC_NPC.evaluate(name),{
        goals:actor.goals.slice(),
        decisions:STRATEGIC_NPC.ensure().decisionLog.filter(item=>item.actor===name),
        experiences:actor.experiences.slice(),
        alternatives:STRATEGIC_NPC.evaluate(name).opportunities,
        projects:STRATEGIC_NPC.ensure().projects.filter(item=>item.actor===name)
      });
    },
    trace(causalId){
      if(typeof causalId!=='string'||!causalId)return[];
      return STRATEGIC_NPC.ensure().decisionLog.filter(item=>item.causalId===causalId);
    },
    projects(actor){
      return STRATEGIC_NPC.ensure().projects.filter(item=>!actor||item.actor===actor);
    },
    institutionalCoverage(){return STRATEGIC_NPC.institutionalCoverage()},
    runDay(){STRATEGIC_NPC.dailyTick();return STRATEGIC_NPC.ensure().lastDailyD}
  }
};
if(typeof window!=='undefined'&&typeof location!=='undefined'
  &&/[?&]npc-debug=1(?:&|$)/.test(location.search)){
  window.STRATEGIC_NPC_DEV=STRATEGIC_NPC.developerTool;
}
