import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const source=readFileSync(new URL('../js/62-strategic-npc-director.js',import.meta.url),'utf8');
const missionSource=readFileSync(new URL('../js/09-missions.js',import.meta.url),'utf8');
const castSource=missionSource.slice(missionSource.indexOf('const CAST={'),missionSource.indexOf('function castDlg()'));

function createGame(options={}){
  const npc={n:'Chino, mecánico',L:{m:180},t:'person'};
  const workshop={
    id:'wb_taller',owner:'Chino, mecánico',status:'open',cash:options.cash??1000,
    type:'taller_mec',bId:'taller',spaceMax:30,spaceUsed:26,
    expansions:[],employees:[{name:'Chino, mecánico',role:'tecnico',morale:75}],
    register:{cashIn:0,cardIn:0,transferIn:0,expenses:0},
    stats:{totalSales:0}
  };
  const business=options.workshop===false?{}:{wb_taller:workshop};
  const S={
    d:1,m:300,inv:['agua'],life:{rels:{}},npcMind:{agents:{}},
    bizEco:{businesses:business,deceased:{}},infoGov:{npcRoles:{}},info:{},
    ...options.state
  };
  const companies={ceroenergia:{budget:48000}};
  let expansions=0,articles=0,workOrders=0;
  const relationships=[];
  const worldEvents=[];
  const context=createContext({
    S,NP:[npc],AM:[],B:[{int:{id:'taller'}}],
    BIZ_EXPANSIONS:{ampliar_local:{id:'ampliar_local',cost:420}},
    BIZ_CATALOG:{taller_mec:{rentDay:22,rolesNeeded:['tecnico','ayudante']}},
    BIZ_EMP_ROLES:{ayudante:{wage:14}},
    BIZ_ECO:{
      ensure(){return S.bizEco},
      hireEmployee(id,role,name){
        const person=context.NP.find(item=>item.n===name);
        const business=S.bizEco.businesses[id];
        if(!person||person.settlement?.work)return'El trabajador no está disponible.';
        business.employees.push({name,role,wage:14});
        return`👤 Contrataste a ${name}.`;
      },
      expandBusiness(id,expansion){
        const business=S.bizEco.businesses[id];
        if(!business||business.cash<420)return'Fondos insuficientes.';
        business.cash-=420;business.expansions.push(expansion);expansions++;
        return'🏗️ Expansión completada.';
      }
    },
    INFO_GOV:{
      ensure(){return S.infoGov},
      canAccess(actor,scope,org){
        const role=S.infoGov.npcRoles[actor];
        return{allowed:!!role&&role.org===org&&scope==='institucional'};
      },
      reportPublicFault(kind,district,reporter){
        workOrders++;
        return{ok:true,kind,district,reporter};
      }
    },
    LIFE:{
      publishArticle(){articles++},
      adjustRel(...args){relationships.push(args)}
    },
    URBAN:{publish(){}},
    MD:{onEvent(event,payload){worldEvents.push({event,payload})}},
    MI_CAMINO:{record(id,body,day){worldEvents.push({id,body,day})}},
    news(){},
    save(){},
    isEnemy(){return false},
    window:{},
    location:{search:options.debug?'?npc-debug=1':''}
  });
  runInContext(source,context);
  return{
    S,npc,workshop,context,
    get expansions(){return expansions},
    get articles(){return articles},
    get workOrders(){return workOrders},
    relationships,
    worldEvents,
    companies
  };
}

function simulateDays(game,days,{sales=true}={}){
  const firstDay=(game.S.strategicNPC&&game.S.strategicNPC.lastDailyD||0)+1;
  for(let day=firstDay;day<firstDay+days;day++){
    game.S.d=day;
    if(game.workshop&&sales){
      game.workshop.register.cashIn+=24;
      game.workshop.register.expenses+=5;
      game.workshop.stats.totalSales++;
    }
    runInContext('STRATEGIC_NPC.dailyTick()',game.context);
  }
}

test('el taller solo se amplía con capital empresarial, demanda, plantilla y local existentes',()=>{
  const game=createGame();
  const namesBefore=[...runInContext('NP.map(person=>person.n)',game.context)];
  simulateDays(game,7);

  assert.equal(game.expansions,0);
  assert.equal(game.workshop.cash,1000);
  assert.equal(game.S.strategicNPC.projects[0].status,'in_progress');
  assert.equal(game.S.strategicNPC.projects[0].stageIndex,1);
  assert.equal(game.S.strategicNPC.projects[0].dueDay,14);
  assert.equal(game.S.strategicNPC.projects[0].stages[0].completedDay,7);
  simulateDays(game,7);
  assert.equal(game.expansions,1);
  assert.equal(game.workshop.cash,580);
  assert.equal(game.npc.L.m,180);
  assert.equal(game.S.m,300);
  assert.deepEqual([...game.S.inv],['agua']);
  assert.deepEqual([...runInContext('NP.map(person=>person.n)',game.context)],namesBefore);
  assert.equal(game.S.bizEco.businesses.wb_taller.expansions[0],'ampliar_local');
  const expansion=game.S.strategicNPC.decisionLog.find(item=>
    item.actor==='Chino, mecánico'&&item.action==='completar_proyecto');
  assert.ok(expansion);
  assert.match(expansion.reason,/revalidaron caja/);
  assert.equal(game.S.strategicNPC.projects[0].status,'completed');
  assert.equal(game.S.strategicNPC.projects[0].completedDay,14);
  assert.equal(game.S.strategicNPC.projects[0].stages[0].completedDay,7);
});

test('la falta de una condición bloquea la obra y conserva la caja',()=>{
  const cases=[
    {cash:500},
    {state:{},sales:false},
    {state:{},workshop:false}
  ];
  for(const options of cases){
    const game=createGame(options);
    if(options.cash===500)game.workshop.cash=500;
    simulateDays(game,30,{sales:options.sales!==false});
    assert.equal(game.expansions,0);
    if(game.workshop)assert.equal(game.workshop.cash,options.cash===500?500:1000);
  }
  const noSpace=createGame();
  noSpace.workshop.spaceMax=28;
  simulateDays(noSpace,30);
  assert.equal(noSpace.expansions,0);
  assert.equal(noSpace.workshop.cash,1000);
});

test('un proyecto en curso se pausa si pierde capital y no gasta recursos inexistentes',()=>{
  const game=createGame();
  simulateDays(game,7);
  assert.equal(game.S.strategicNPC.projects[0].status,'in_progress');
  game.workshop.cash=200;
  simulateDays(game,7);
  const project=game.S.strategicNPC.projects[0];
  assert.equal(project.status,'paused');
  assert.ok(project.obstacles.includes('capital'));
  assert.equal(project.dueDay,21);
  assert.equal(game.expansions,0);
  assert.equal(game.workshop.cash,200);
  assert.equal(game.npc.L.m,180);
  assert.equal(game.S.m,300);
});

test('la planificación autónoma avanza a 7, 30, 90, 180 y 365 días sin intervención',()=>{
  for(const days of [7,30,90,180,365]){
    const game=createGame();
    simulateDays(game,days);
    assert.equal(game.S.strategicNPC.lastDailyD,days);
    assert.equal(game.expansions,days>=14?1:0);
    assert.equal(game.workshop.cash,days>=14?580:1000);
    assert.equal(game.npc.L.m,180);
    assert.equal(game.S.m,300);
    assert.ok(game.S.strategicNPC.lastPlanD<=days);
    assert.equal(game.S.strategicNPC.actors['Chino, mecánico'].goals
      .find(goal=>goal.horizon==='medium').status,days>=14?'done':'active');
    const saved=JSON.parse(JSON.stringify(game.S.strategicNPC));
    game.S.strategicNPC=saved;
    assert.equal(runInContext("STRATEGIC_NPC.ensure().actors['Chino, mecánico'].goals.length",game.context),3);
  }
});

test('cada decisión queda en el registro de desarrollador, no en la interfaz normal',()=>{
  const normal=createGame();
  assert.equal(runInContext("typeof window.STRATEGIC_NPC_DEV",normal.context),'undefined');
  const debug=createGame({debug:true});
  simulateDays(debug,14);
  const decision=runInContext("window.STRATEGIC_NPC_DEV.decisions().find(item=>item.actor==='Chino, mecánico'&&item.action==='completar_proyecto')",debug.context);
  const inspected=runInContext("window.STRATEGIC_NPC_DEV.inspect('Chino, mecánico')",debug.context);
  assert.ok(decision);
  assert.equal(decision.action,'completar_proyecto');
  assert.match(inspected.decisions.find(item=>item.action==='completar_proyecto').reason,/revalidaron caja/);
  assert.equal(decision.system,'BIZ_ECO.expandBusiness');
  assert.equal(decision.spent,420);
  assert.ok(decision.alternatives.length>=2);
  assert.ok(debug.worldEvents.some(event=>event.payload&&event.payload.causalId===decision.causalId));
  assert.equal(runInContext(`window.STRATEGIC_NPC_DEV.trace('${decision.causalId}').length`,debug.context),1);
  assert.equal(inspected.experiences[0].causalId,decision.causalId);
});

test('cada personaje estratégico registra una evaluación aunque decida esperar',()=>{
  const game=createGame();
  game.workshop.status='closed';
  simulateDays(game,7);
  for(const name of runInContext('STRATEGIC_NPC.CAST_NAMES',game.context)){
    const decision=game.S.strategicNPC.decisionLog.find(item=>item.actor===name&&item.day===7);
    assert.ok(decision,`${name} debe dejar rastro de su evaluación`);
    assert.ok(decision.reason);
    assert.ok(decision.alternatives.length);
    assert.equal(decision.system,'STRATEGIC_NPC.planActor');
  }
  const chino=game.S.strategicNPC.decisionLog.find(item=>
    item.actor==='Chino, mecánico'&&item.day===7);
  assert.match(chino.reason,/amenaza|taller/i);
});

test('la evaluación de cierre separa acciones aplicadas, postergadas y desconectadas',()=>{
  const game=createGame();
  const attempted=[];
  game.context.BIZ_ECO.preventClosure=()=>({
    health:{risk:'insolvente',diasSupervivenciaEstimada:0},
    alternatives:['modificar_precio','suspender_temporalmente','negociar_proveedor','modificar_horarios'],
    executableAlternatives:['modificar_precio','suspender_temporalmente'],
    negotiationRequired:['negociar_proveedor'],
    blockedAlternatives:['modificar_horarios']
  });
  game.context.BIZ_ECO.executePreventiveAction=(bizId,action)=>{
    attempted.push(action);
    return{ok:true,action};
  };
  assert.equal(runInContext(
    'STRATEGIC_NPC.evaluateBusinessBeforeClosure(S.bizEco.businesses.wb_taller)',
    game.context),true);
  assert.deepEqual(attempted,['modificar_precio']);
  const decision=game.S.strategicNPC.decisionLog[0];
  assert.match(decision.result,/modificar_precio: aplicada/);
  assert.match(decision.result,/no seleccionadas.*suspender_temporalmente/);
  assert.match(decision.result,/negociar_proveedor: falta un iniciador NPC/);
  assert.match(decision.result,/modificar_horarios: no tiene ejecutor conectado/);
});

test('las partidas antiguas migran el estado estratégico y lo conservan al serializar',()=>{
  const game=createGame();
  game.S.strategicNPC={
    version:0,lastDailyD:3,lastPlanD:0,actors:{'Doña Rosa':{goals:[],metrics:{profitDays:2},delegations:[]}},
    decisionLog:[{day:3,actor:'Doña Rosa',action:'legacy'}],publishedEvidence:{}
  };
  const moneyBefore=game.S.m,inventoryBefore=[...game.S.inv];
  const businessBefore=game.workshop.cash;
  runInContext('STRATEGIC_NPC.ensure()',game.context);
  assert.equal(game.S.strategicNPC.version,2);
  assert.equal(game.S.strategicNPC.lastDailyD,3);
  assert.equal(game.S.strategicNPC.actors['Doña Rosa'].metrics.profitDays,2);
  assert.equal(game.S.strategicNPC.actors['Doña Rosa'].experiences.length,0);
  assert.equal(Object.keys(game.S.strategicNPC.actors).length,10);
  assert.equal(game.S.strategicNPC.nextCausalSeq,1);

  const loaded=JSON.parse(JSON.stringify(game.S));
  game.S.strategicNPC=loaded.strategicNPC;
  runInContext('STRATEGIC_NPC.ensure()',game.context);
  assert.equal(game.S.strategicNPC.decisionLog[0].action,'legacy');
  assert.equal(game.S.m,moneyBefore);
  assert.deepEqual([...game.S.inv],inventoryBefore);
  assert.equal(game.workshop.cash,businessBefore);
});

test('los cargos solo solicitan trabajos de su institución y el presupuesto institucional queda separado',()=>{
  const game=createGame({state:{
    infoGov:{npcRoles:{
      'Ing. Valdés':{org:'ceroenergia',role:'tecnico'},
      'Sargento Ortiz':{org:'policia',role:'oficial'}
    }}
  }});
  const valid=runInContext("STRATEGIC_NPC.requestRepair('Ing. Valdés','electricidad','barrio')",game.context);
  const invalid=runInContext("STRATEGIC_NPC.requestRepair('Sargento Ortiz','electricidad','barrio')",game.context);
  assert.equal(valid.ok,true);
  assert.equal(invalid.ok,false);
  assert.equal(game.workOrders,1);
  assert.equal(game.companies.ceroenergia.budget,48000);
});

test('la dirección contrata solo vacantes autorizadas y delega tareas a empleados reales',()=>{
  const game=createGame();
  const candidate={n:'Vecina Carmen',L:{m:70}};
  game.context.NP.push(candidate);
  const hired=runInContext("STRATEGIC_NPC.hireEmployee('Chino, mecánico','wb_taller','ayudante','Vecina Carmen')",game.context);
  const blocked=runInContext("STRATEGIC_NPC.hireEmployee('Doña Rosa','wb_taller','ayudante','Vecina Carmen')",game.context);
  const delegated=runInContext("STRATEGIC_NPC.delegate('Chino, mecánico','wb_taller','Vecina Carmen','Revisar pedidos de repuestos')",game.context);
  const denied=runInContext("STRATEGIC_NPC.delegate('Doña Rosa','wb_taller','Vecina Carmen','Otra tarea')",game.context);
  assert.equal(hired.ok,true);
  assert.equal(blocked.ok,false);
  assert.equal(delegated.ok,true);
  assert.equal(denied.ok,false);
  assert.equal(candidate.L.m,70);
  assert.equal(game.workshop.cash,1000);
  assert.equal(game.S.bizEco.businesses.wb_taller.employees.length,2);
  assert.equal(game.S.strategicNPC.actors['Chino, mecánico'].delegations[0].employee,'Vecina Carmen');
});

test('una vacante institucional se cubre con un funcionario existente y solo una vez',()=>{
  const game=createGame({state:{
    infoGov:{npcRoles:{
      'Sargento Ortiz':{org:'policia',role:'sargento',seniority:10},
      'Agente AMET Cruz':{org:'policia',role:'oficial',seniority:5}
    }},
    bizEco:{businesses:{},deceased:{'Sargento Ortiz':{day:4}}}
  }});
  game.npc.n='Agente AMET Cruz';
  game.S.d=8;
  const first=runInContext('STRATEGIC_NPC.reviewInstitutionalSuccession()',game.context);
  const second=runInContext('STRATEGIC_NPC.reviewInstitutionalSuccession()',game.context);
  assert.equal(first.length,1);
  assert.equal(second.length,0);
  assert.equal(game.S.infoGov.npcRoles['Agente AMET Cruz'].role,'sargento');
  assert.equal(game.S.infoGov.npcRoles['Sargento Ortiz'].status,'vacant');
  assert.equal(Object.keys(game.S.infoGov.npcRoles).length,2);
});

test('Sofía solo publica evidencia verificada y conocida por ella, no documentos de misión sin verificar',()=>{
  const game=createGame({state:{
    npcMind:{agents:{'Sofía, periodista':{knownFacts:[
      {text:'Dato de misión sin corroborar.',source:'misión',sourceId:'mission-1',verified:false},
      {text:'Registro confirmado.',source:'Registro público',sourceId:'public-7',verified:true}
    ]}}}
  }});
  runInContext("STRATEGIC_NPC.planActor('Sofía, periodista')",game.context);
  runInContext("STRATEGIC_NPC.planActor('Sofía, periodista')",game.context);
  assert.equal(game.articles,1);
  assert.equal(game.S.strategicNPC.publishedEvidence['public-7'],1);
  assert.equal(game.S.strategicNPC.publishedEvidence['mission-1'],undefined);
  assert.ok(game.S.strategicNPC.decisionLog.some(item=>item.action==='publicar_investigacion'));
  assert.ok(game.relationships.some(([from,to,change])=>
    from==='Sofía, periodista'&&to==='Lic. Vargas'&&change.rival>0));
});

test('los estados de Rosa y Mateo dependen de condiciones simuladas, no solo de banderas de misión',()=>{
  const game=createGame({state:{
    bizEco:{businesses:{
      wb_taller:gameBusiness(),
      wb_rosa:{
        id:'wb_rosa',owner:'Doña Rosa',status:'open',consecutiveLossDays:0,
        register:{cashIn:0,expenses:0},stats:{totalSales:0},employees:[]
      },
      port:{id:'port',owner:'Otro',dist:'puerto',status:'open',employees:[
        {name:'Trabajador 1',morale:20},{name:'Trabajador 2',morale:20},
        {name:'Trabajador 3',morale:20}
      ]}
    }}
  }});
  const campaign={flags:{proveedor_directo:true,luz_reparada:true}};
  const castContext=createContext({
    S:game.S,window:game.context.window,location:game.context.location,
    MD:{ensure(){return campaign}},
    LIFE:{adjustRel(...args){game.relationships.push(args)}},
    R(){return 50},isEnemy(){return false},isAlly(){return false},
    news(){},addR(){},save(){}
  });
  runInContext(source,castContext);
  runInContext(castSource,castContext);
  for(let day=1;day<=21;day++){
    game.S.d=day;
    const rosa=game.S.bizEco.businesses.wb_rosa;
    rosa.register.cashIn+=20;rosa.register.expenses+=5;
    rosa.stats.totalSales++;
    runInContext('STRATEGIC_NPC.dailyTick()',castContext);
    runInContext('CAST_SYS.dailyTick()',castContext);
  }
  assert.equal(runInContext("CAST_SYS.ensure()['Doña Rosa'].st",castContext),'prospero');
  assert.equal(runInContext("CAST_SYS.ensure()['Mateo, sindicalista'].st",castContext),'en_huelga');
  assert.ok(game.relationships.some(([from,to])=>
    from==='Doña Rosa'&&to==='Vecina Carmen'));
});

function gameBusiness(){
  return{
    id:'wb_taller',owner:'Chino, mecánico',status:'open',cash:1000,type:'taller_mec',bId:'taller',
    spaceMax:30,spaceUsed:26,expansions:[],employees:[{name:'Chino, mecánico'}],
    register:{cashIn:0,cardIn:0,transferIn:0,expenses:0},stats:{totalSales:0}
  };
}
