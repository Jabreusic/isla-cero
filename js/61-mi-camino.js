// ISLA CERO — Mi Camino: objetivos opcionales, aspiraciones y trayectoria factual
const MI_CAMINO_CATEGORIES=[
  {id:'supervivencia',label:'Supervivencia',audit:'verificable'},
  {id:'independencia',label:'Independencia',audit:'parcial'},
  {id:'vivienda',label:'Vivienda',audit:'verificable'},
  {id:'profesion',label:'Profesión',audit:'verificable'},
  {id:'educacion',label:'Educación',audit:'verificable'},
  {id:'economia',label:'Economía',audit:'verificable'},
  {id:'empresas',label:'Empresas',audit:'verificable'},
  {id:'relaciones',label:'Relaciones sociales',audit:'verificable'},
  {id:'familia',label:'Familia',audit:'pendiente'},
  {id:'criminalidad',label:'Criminalidad',audit:'verificable'},
  {id:'exploracion',label:'Exploración',audit:'verificable'},
  {id:'investigacion',label:'Investigación',audit:'parcial'},
  {id:'infraestructura',label:'Infraestructura',audit:'verificable'},
  {id:'comunidad',label:'Desarrollo comunitario',audit:'pendiente'}
];
const MI_CAMINO_AUDIT={
  familia:'No hay un registro de familia o crianza que permita verificar estos objetivos.',
  comunidad:'Hay sistemas de barrio e infraestructura, pero no un registro atribuible de participación colectiva del jugador.',
  independencia:'Empleo, vivienda e ingresos existen por separado; todavía no hay una métrica única de independencia.',
  investigacion:'Las pistas y confidencias de campaña son verificables; no existe un registro general de investigación fuera de ellas.'
};
const MI_CAMINO_GOALS=[
  {
    id:'survival.week',name:'Atravesar tu primera semana',description:'Vivir siete días en la isla, a tu manera.',
    category:'supervivencia',type:'permanente',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>Number(S.d)>=8,progress:()=>({current:Math.min(7,Math.max(0,Number(S.d)-1)),target:7,label:'días vividos'}),
    systems:['S.d'],dependencies:[],consequences:'La partida continúa sin cambios ni recompensas artificiales.',failureWhen:null
  },
  {
    id:'housing.roof',name:'Encontrar un lugar propio',description:'Alquilar una habitación o acceder a una vivienda.',
    category:'vivienda',type:'contextual',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>!!(S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d)||S.rent>=S.d),
    progress:()=>({current:!!(S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d)||S.rent>=S.d)?1:0,target:1,label:'vivienda asegurada'}),
    systems:['S.rent','S.home'],dependencies:[],consequences:'La vivienda y sus gastos siguen bajo el control del sistema de propiedades.',failureWhen:null
  },
  {
    id:'independence.stable',name:'Construir una base independiente',description:'Combinar una fuente de trabajo con un lugar donde vivir.',
    category:'independencia',type:'aspiracional',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>!!(S.job&&(S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d)||S.rent>=S.d)),
    progress:()=>({current:(S.job?1:0)+((S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d)||S.rent>=S.d)?1:0),target:2,label:'trabajo y vivienda'}),
    systems:['S.job','S.rent','S.home'],dependencies:[],consequences:'El empleo y la vivienda conservan sus costes, requisitos y consecuencias normales.',failureWhen:null
  },
  {
    id:'profession.first_shift',name:'Completar un turno de trabajo',description:'Tu primer turno queda registrado sin importar cuándo consultes Mi Camino.',
    category:'profesion',type:'permanente',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>Number(S.shifts)>0,progress:()=>({current:Math.max(0,Number(S.shifts)||0),target:1,label:'turnos realizados'}),
    systems:['S.shifts','S.job'],dependencies:[],consequences:'La paga y la experiencia pertenecen a los sistemas laborales existentes.',failureWhen:null
  },
  {
    id:'profession.consider_offer',name:'Decidir sobre una oferta laboral',description:'Una oferta concreta de otro taller tiene una fecha de vencimiento real.',
    category:'profesion',type:'dinámico',    discoverWhen:()=>!!(S.bizEco&&S.bizEco.playerCareer&&S.bizEco.playerCareer.offer),
    availableWhen:state=>{const o=S.bizEco&&S.bizEco.playerCareer&&S.bizEco.playerCareer.offer;const b=o&&S.bizEco.businesses&&S.bizEco.businesses[o.bizId];return !!(o&&state.context&&o.bizId===state.context.bizId&&S.d<=o.expiresD&&b&&b.status==='open')},
    completeWhen:state=>!!(state.context&&S.st&&S.st.jobEmployer===state.context.bizId),
    progress:state=>({current:state.context&&S.st&&S.st.jobEmployer===state.context.bizId?1:0,target:1,label:'decisión tomada'}),
    systems:['S.bizEco.playerCareer.offer','S.st.jobEmployer'],dependencies:[],
    consequences:'Aceptar o dejar vencer la oferta solo afecta al sistema laboral existente.',
    failureWhen:state=>{
      const context=state.context,o=S.bizEco&&S.bizEco.playerCareer&&S.bizEco.playerCareer.offer;
      const b=context&&S.bizEco&&S.bizEco.businesses&&S.bizEco.businesses[context.bizId];
      return !!(context&&(S.d>context.expiresD||!b||b.status!=='open'||o&&o.bizId!==context.bizId));
    }
  },
  {
    id:'education.first_course',name:'Completar una formación',description:'Terminar un curso verificado en una institución de la isla.',
    category:'educacion',type:'contextual',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>!!(S.edu&&Array.isArray(S.edu.transcript)&&S.edu.transcript.some(x=>x.verified)),
    progress:()=>({current:S.edu&&Array.isArray(S.edu.transcript)?S.edu.transcript.filter(x=>x.verified).length:0,target:1,label:'cursos verificados'}),
    systems:['S.edu.transcript','EDU'],dependencies:[],consequences:'Los cursos conservan sus requisitos y efectos educativos normales.',failureWhen:null
  },
  {
    id:'economy.bank_reserve',name:'Guardar un primer fondo',description:'Mantener al menos $100 en tus cuentas bancarias.',
    category:'economia',type:'permanente',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>Number(S.bank||0)>=100,progress:()=>({current:Math.max(0,Number(S.bank)||0),target:100,label:'saldo bancario'}),
    systems:['S.bank','S.banks'],dependencies:[],consequences:'No se mueve dinero; los saldos y comisiones siguen en manos de la banca.',failureWhen:null
  },
  {
    id:'business.open',name:'Abrir un negocio',description:'Ser propietario de un negocio que figure abierto en la isla.',
    category:'empresas',type:'aspiracional',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>!!(S.bizEco&&Object.values(S.bizEco.businesses||{}).some(b=>b.owner==='Jugador'&&b.status==='open')),
    progress:()=>({current:S.bizEco?Object.values(S.bizEco.businesses||{}).filter(b=>b.owner==='Jugador'&&b.status==='open').length:0,target:1,label:'negocios abiertos'}),
    systems:['S.bizEco.businesses','BIZ_ECO'],dependencies:[],consequences:'Capital, inventario, plantilla y riesgos siguen bajo el sistema de empresas.',failureWhen:null
  },
  {
    id:'relationships.first_bond',name:'Crear un vínculo cercano',description:'Construir una amistad o una relación de pareja.',
    category:'relaciones',type:'permanente',discoverWhen:()=>true,availableWhen:()=>true,
    completeWhen:()=>!!(S.social&&(S.social.partner||Array.isArray(S.social.allies)&&S.social.allies.length)),
    progress:()=>({current:S.social?((S.social.partner?1:0)+(Array.isArray(S.social.allies)?S.social.allies.length:0)):0,target:1,label:'vínculos cercanos'}),
    systems:['S.social','LIFE'],dependencies:[],consequences:'Los vínculos y sus cambios pertenecen al sistema social existente.',failureWhen:null
  },
  {
    id:'criminality.reintegration',name:'Reconstruir tu vida tras una condena',description:'Alcanzar la reinserción después de haber cumplido una condena.',
    category:'criminalidad',type:'contextual',discoverWhen:()=>{const p=S.crim&&S.crim.playerRecord;return !!(p&&(p.daysServed>0||p.convictions>0))},
    availableWhen:()=>true,completeWhen:()=>{const p=S.crim&&S.crim.playerRecord;return !!(p&&p.daysServed>0&&p.convictions===0&&p.reinsertionPts>=50)},
    progress:()=>{const p=S.crim&&S.crim.playerRecord;return{current:Math.max(0,p&&p.reinsertionPts||0),target:50,label:'puntos de reinserción'}},
    systems:['S.crim.playerRecord','CRIM'],dependencies:[],consequences:'La condena y la reinserción se resuelven exclusivamente en el sistema legal.',failureWhen:null
  },
  {
    id:'exploration.core_districts',name:'Conocer los cuatro distritos principales',description:'Explorar Barrio Sur, Distrito Central, Zona Industrial y Costa Dorada.',
    category:'exploracion',type:'permanente',discoverWhen:()=>!!(S.worldExp&&S.worldExp.explored),availableWhen:()=>true,
    completeWhen:()=>['barrio','ciudad','puerto','playa'].every(id=>S.worldExp&&S.worldExp.explored&&S.worldExp.explored[id]),
    progress:()=>({current:['barrio','ciudad','puerto','playa'].filter(id=>S.worldExp&&S.worldExp.explored&&S.worldExp.explored[id]).length,target:4,label:'distritos visitados'}),
    systems:['S.worldExp.explored','WORLD_EXP'],dependencies:[],consequences:'La exploración usa las marcas de visita existentes; el mundo no se modifica.',failureWhen:null
  },
  {
    id:'research.first_clue',name:'Descubrir una pista por tu cuenta',description:'Registrar una pista o confidencia real de la isla, sin aceptar una misión.',
    category:'investigacion',type:'oculto',discoverWhen:()=>!!(S.camp&&Array.isArray(S.camp.clues)&&S.camp.clues.length),
    availableWhen:()=>true,completeWhen:()=>!!(S.camp&&Array.isArray(S.camp.clues)&&S.camp.clues.length),
    progress:()=>({current:S.camp&&Array.isArray(S.camp.clues)?S.camp.clues.length:0,target:1,label:'pistas conocidas'}),
    systems:['S.camp.clues','MD'],dependencies:[],consequences:'El registro solo lee pistas que el personaje ya conoce.',failureWhen:null
  },
  {
    id:'infrastructure.player_service',name:'Apoyar un servicio con infraestructura propia',description:'Instalar un generador, una cisterna o asumir un contrato de servicio.',
    category:'infraestructura',type:'colectivo',discoverWhen:()=>!!S.infra,availableWhen:()=>true,
    completeWhen:()=>{const p=S.infra&&S.infra.playerOps;return !!(p&&(p.hasGen||p.hasCisterna||Array.isArray(p.contracts)&&p.contracts.length))},
    progress:()=>{const p=S.infra&&S.infra.playerOps;return{current:p?((p.hasGen?1:0)+(p.hasCisterna?1:0)+(Array.isArray(p.contracts)?p.contracts.length:0)):0,target:1,label:'apoyos de infraestructura'}},
    systems:['S.infra.playerOps','INFRA'],dependencies:[],consequences:'Costes, combustible, agua e ingresos pertenecen al sistema de infraestructura.',failureWhen:null
  },
  {
    id:'housing.utilities',name:'Mantener los servicios de tu vivienda al día',description:'Objetivo recurrente: saldar el recibo cuando haya un saldo pendiente.',
    category:'vivienda',type:'recurrente',discoverWhen:()=>!!(S.home&&(S.home.ownBarrio||S.home.ownApto)),
    availableWhen:()=>!!(S.home&&(S.home.ownBarrio||S.home.ownApto)),completeWhen:()=>Number(S.bill||0)===0,
    progress:()=>({current:Number(S.bill||0)===0?1:0,target:1,label:'recibo al día'}),
    systems:['S.home','S.bill','S.utilityDebt'],dependencies:[],
    consequences:'Los cargos, cortes y pagos los determina el sistema de servicios existente.',failureWhen:null
  }
];
const MI_CAMINO_ASPIRATIONS=[
  {id:'quiet_life',label:'Llevar una vida tranquila'},
  {id:'own_home',label:'Construir un hogar propio'},
  {id:'steady_work',label:'Encontrar un oficio estable'},
  {id:'learn',label:'Seguir aprendiendo'},
  {id:'entrepreneur',label:'Emprender a mi manera'},
  {id:'relationships',label:'Cuidar mis relaciones'},
  {id:'explore',label:'Conocer la isla'},
  {id:'research',label:'Entender cómo funciona la isla'},
  {id:'infrastructure',label:'Mejorar servicios e infraestructura'},
  {id:'open_path',label:'Dejar abiertas todas las posibilidades'}
];
const MI_CAMINO={
  ensure(){
    if(!S.miCamino||typeof S.miCamino!=='object'||Array.isArray(S.miCamino))S.miCamino={version:1,goals:{},tracked:null,aspirations:[],biography:[],bioKeys:[],suggestionsSeen:{}};
    const c=S.miCamino;
    c.version=1;c.goals=c.goals&&typeof c.goals==='object'&&!Array.isArray(c.goals)?c.goals:{};
    c.tracked=typeof c.tracked==='string'?c.tracked:null;
    c.aspirations=Array.isArray(c.aspirations)?c.aspirations.filter(id=>MI_CAMINO_ASPIRATIONS.some(a=>a.id===id)):[];
    c.personalProject=typeof c.personalProject==='string'?c.personalProject.slice(0,120):'';
    c.biography=Array.isArray(c.biography)?c.biography:[];
    c.bioKeys=Array.isArray(c.bioKeys)?c.bioKeys:[];
    c.suggestionsSeen=c.suggestionsSeen&&typeof c.suggestionsSeen==='object'&&!Array.isArray(c.suggestionsSeen)?c.suggestionsSeen:{};
    return c
  },
  entry(def){
    const c=this.ensure();
    if(!c.goals[def.id]||typeof c.goals[def.id]!=='object'||Array.isArray(c.goals[def.id]))c.goals[def.id]={status:'available',hidden:false,discoveredAt:0,startedAt:0,completedAt:0,failedAt:0,progress:null,context:null,completionHistory:[]};
    const s=c.goals[def.id];
    if(!['available','active','completed','abandoned','failed'].includes(s.status))s.status='available';
    s.hidden=!!s.hidden;s.completionHistory=Array.isArray(s.completionHistory)?s.completionHistory:[];
    return s
  },
  definition(id){return MI_CAMINO_GOALS.find(g=>g.id===id)||null},
  record(id,text,day){
    const c=this.ensure();if(c.bioKeys.includes(id))return false;
    c.bioKeys.push(id);c.biography.unshift({id,d:Math.max(1,Number(day)||Number(S.d)||1),text:String(text)});
    c.biography=c.biography.slice(0,100);c.bioKeys=c.bioKeys.slice(-200);
    if(typeof save==='function')save();
    return true
  },
  refresh(){
    const c=this.ensure();let changed=false;
    MI_CAMINO_GOALS.forEach(def=>{
      let state=this.entry(def);
      if(!def.discoverWhen(state))return;
      if(!state.discoveredAt){state.discoveredAt=Number(S.d)||1;changed=true}
      const progress=def.progress(state);
      if(JSON.stringify(state.progress)!==JSON.stringify(progress)){state.progress=progress;changed=true}
      if(def.id==='profession.consider_offer'){
        const o=S.bizEco&&S.bizEco.playerCareer&&S.bizEco.playerCareer.offer;
        if(o&&state.status!=='active'&&(!state.context||state.context.bizId!==o.bizId||state.context.expiresD!==o.expiresD)){
          state.context={bizId:o.bizId,expiresD:o.expiresD};
          if(state.status==='failed')state.status='available';
        }
      }
      if(def.completeWhen(state)){
        if(state.status!=='completed'){
          if(def.type==='recurrente'&&state.completedAt)state.completionHistory.unshift(state.completedAt);
          state.status='completed';state.completedAt=Number(S.d)||1;state.failedAt=0;changed=true;
          this.record(`goal:${def.id}`,`Hito confirmado: ${def.name}.`,S.d);
        }
      }else if(def.failureWhen&&def.failureWhen(state)){
        if(state.status!=='failed'){state.status='failed';state.failedAt=Number(S.d)||1;changed=true}
      }else if(def.type==='recurrente'&&state.status==='completed'){
        state.status=state.startedAt?'active':'available';state.completionHistory.unshift(state.completedAt);
        state.completedAt=0;changed=true;
      }else if(state.status==='failed'&&def.availableWhen(state)){
        state.status=state.startedAt?'active':'available';state.failedAt=0;changed=true;
      }
      if(state.status==='completed'&&c.tracked===def.id)c.tracked=null;
      if(state.status==='available'&&c.tracked===def.id){state.status='active';state.startedAt=Number(S.d)||1;changed=true}
    });
    if(c.tracked&&!MI_CAMINO_GOALS.some(g=>g.id===c.tracked)){c.tracked=null;changed=true}
    if(changed&&typeof save==='function')save();
    return c
  },
  list(){const c=this.refresh();return MI_CAMINO_GOALS.filter(def=>c.goals[def.id]&&c.goals[def.id].discoveredAt).map(def=>({definition:def,state:c.goals[def.id]}))},
  available(def,state){return !!(def&&state&&state.discoveredAt&&def.availableWhen(state)&&state.status!=='completed'&&state.status!=='failed')},
  track(id){
    const def=this.definition(id),c=this.refresh();if(!def)return false;
    const state=c.goals[id];if(!state||!this.available(def,state))return false;
    if(state.status==='abandoned')state.status='available';
    state.status='active';state.startedAt=state.startedAt||Number(S.d)||1;c.tracked=id;
    if(typeof save==='function')save();return true
  },
  untrack(){const c=this.ensure();const state=c.tracked&&c.goals[c.tracked];if(state&&state.status==='active')state.status='available';c.tracked=null;if(typeof save==='function')save()},
  abandon(id){
    const def=this.definition(id),c=this.ensure(),state=def&&this.entry(def);
    if(!state||state.status==='completed'||state.status==='failed')return false;
    state.status='abandoned';state.abandonedAt=Number(S.d)||1;if(c.tracked===id)c.tracked=null;
    if(typeof save==='function')save();return true
  },
  recover(id){
    const def=this.definition(id),c=this.ensure(),state=def&&this.entry(def);
    if(!state||state.status!=='abandoned')return false;
    state.status='available';delete state.abandonedAt;
    if(typeof save==='function')save();return true
  },
  hide(id){
    const def=this.definition(id),state=def&&this.entry(def);if(!state)return false;
    state.hidden=true;if(typeof save==='function')save();return true
  },
  restore(id){
    const def=this.definition(id),state=def&&this.entry(def);if(!state)return false;
    state.hidden=false;if(typeof save==='function')save();return true
  },
  toggleAspiration(id){
    const aspiration=MI_CAMINO_ASPIRATIONS.find(a=>a.id===id);if(!aspiration)return false;
    const c=this.ensure(),i=c.aspirations.indexOf(id);
    if(i<0)c.aspirations.push(id);else c.aspirations.splice(i,1);
    if(typeof save==='function')save();return i<0
  },
  setProject(value){
    const c=this.ensure();c.personalProject=String(value||'').trim().slice(0,120);
    if(typeof save==='function')save();return c.personalProject
  },
  suggestions(){
    const c=this.refresh(),out=[],day=Number(S.d)||1;let changed=false;
    const candidates=[];
    const add=(id,text,goalId,priority)=>{
      const last=Number(c.suggestionsSeen[id]);
      if(Number.isFinite(last)&&day!==last&&day-last<3)return;
      candidates.push({id,text,goalId,priority})
    };
    const home=!!(S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=day)||S.rent>=day);
    if(!home)add('housing-search','No tienes una vivienda vigente registrada. Puedes explorar las opciones de alquiler de la isla.','housing.roof',90);
    if(home&&Number(S.bill)>0)add('home-bill',`Tu vivienda tiene un recibo pendiente de $${S.bill}. Puedes revisar las opciones de pago disponibles.`, 'housing.utilities',100);
    if(!S.job&&Number(S.shifts||0)===0)add('job-search','Aún no tienes un empleo registrado. Consulta los lugares de trabajo y sus requisitos.','profession.first_shift',75);
    if(S.job&&Number(S.shifts||0)===0)add('first-shift','Ya tienes un empleo. Cuando quieras, puedes realizar tu primer turno; quedará registrado automáticamente.','profession.first_shift',65);
    const offer=S.bizEco&&S.bizEco.playerCareer&&S.bizEco.playerCareer.offer,biz=offer&&S.bizEco.businesses&&S.bizEco.businesses[offer.bizId];
    const careerGoal=c.goals['profession.consider_offer'];
    if(offer&&biz&&biz.status==='open'&&day<=offer.expiresD&&(!careerGoal||careerGoal.status!=='completed'))add('career-offer',`Tienes una oferta laboral vigente en ${biz.name}; vence el día ${offer.expiresD}.`, 'profession.consider_offer',120+(offer.expiresD-day<2?20:0));
    const unexplored=['barrio','ciudad','puerto','playa'].find(id=>!(S.worldExp&&S.worldExp.explored&&S.worldExp.explored[id]));
    if(unexplored){
      const districts={barrio:'Barrio Sur',ciudad:'Distrito Central',puerto:'Zona Industrial',playa:'Costa Dorada'};
      add(`explore-${unexplored}`,`Aún no has visitado ${districts[unexplored]}. Puedes descubrirlo cuando te apetezca.`, 'exploration.core_districts',25);
    }
    candidates.sort((a,b)=>b.priority-a.priority);
    candidates.slice(0,2).forEach(item=>{
      if(Number(c.suggestionsSeen[item.id])!==day){c.suggestionsSeen[item.id]=day;changed=true}
      out.push(item)
    });
    if(changed&&typeof save==='function')save();
    return out
  },
  onEvent(event,payload){
    if(event==='mission_completed'&&payload&&payload.id){
      this.record(`mission:${payload.id}`,`Decidiste «${payload.resolution}» en «${payload.title}».`,payload.day);
    }
  },
  dailyTick(){this.refresh()},
  audit(){return MI_CAMINO_CATEGORIES.map(c=>({id:c.id,label:c.label,status:c.audit,detail:MI_CAMINO_AUDIT[c.id]||'Hay condiciones del juego que pueden comprobarse sin modificar el sistema de origen.'}))}
};

function miCaminoApp(){
  const c=MI_CAMINO.refresh(),all=MI_CAMINO.list(),suggestions=MI_CAMINO.suggestions();
  const statusLabel={available:'A tu ritmo',active:'En marcha',completed:'Completado',abandoned:'En pausa',failed:'Oportunidad vencida'};
  const categoryLabel=Object.fromEntries(MI_CAMINO_CATEGORIES.map(category=>[category.id,category.label]));
  const goals=all.filter(x=>!x.state.hidden);
  const visibleGoals=goals.filter(({state})=>state.status!=='completed');
  const completedGoals=goals.filter(({state})=>state.status==='completed');
  const sortedGoals=visibleGoals.sort((a,b)=>{
    const rank=({active:0,available:1,abandoned:2,failed:3});
    const trackedA=c.tracked===a.definition.id?0:1,trackedB=c.tracked===b.definition.id?0:1;
    return trackedA-trackedB||(rank[a.state.status]??4)-(rank[b.state.status]??4)||
      Number(b.state.progress&&b.state.progress.current||0)-Number(a.state.progress&&a.state.progress.current||0);
  });
  const renderGoal=({definition:g,state:s})=>{
    const p=s.progress||g.progress(s),ready=MI_CAMINO.available(g,s),tracked=c.tracked===g.id;
    const current=Math.max(0,Number(p.current)||0),target=Math.max(0,Number(p.target)||0);
    const amount=target?Math.min(current,target):current;
    const progress=target?`${amount}/${target} ${p.label}`:p.label;
    const percent=target?Math.max(0,Math.min(100,Math.round(amount/target*100))):0;
    return `<article class="mi-goal${tracked?' is-tracked':''}${s.status==='completed'?' is-complete':''}"><div class="mi-goal-top"><span class="mi-tag">${esc(categoryLabel[g.category]||g.category)}</span><span class="mi-status ${s.status}">${esc(statusLabel[s.status]||s.status)}</span></div><h3>${esc(g.name)}</h3><p>${esc(g.description)}</p><div class="mi-progress-label"><span>${esc(progress)}</span>${target?`<b>${percent}%</b>`:''}</div>${target?`<div class="mi-progress" role="progressbar" aria-label="${esc(g.name)}" aria-valuenow="${percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${percent}%"></i></div>`:''}`
      +(s.status==='completed'?`<small class="mi-muted">Hito registrado el día ${s.completedAt}.</small>`:'')
      +(s.status==='failed'?`<small class="mi-muted">La oportunidad venció el día ${s.failedAt}; el mundo no fue alterado.</small>`:'')
      +`<div class="mi-actions">${ready?`<button class="${tracked?'mi-button quiet':'mi-button primary'}" type="button" data-mi-action="${tracked?'untrack':'track'}" data-mi-id="${g.id}">${tracked?'Dejar de seguir':'Seguir'}</button>`:''}`
      +`${s.status==='abandoned'?`<button class="mi-button quiet" type="button" data-mi-action="recover" data-mi-id="${g.id}">Retomar</button>`:s.status!=='completed'&&s.status!=='failed'?`<button class="mi-button quiet" type="button" data-mi-action="abandon" data-mi-id="${g.id}">Pausar</button>`:''}`
      +`<button class="mi-button quiet" type="button" data-mi-action="${s.hidden?'restore':'hide'}" data-mi-id="${g.id}">${s.hidden?'Mostrar':'Ocultar'}</button></div></article>`;
  };
  const goalHtml=sortedGoals.map(renderGoal).join('');
  const hidden=all.filter(x=>x.state.hidden);
  const aspirationHtml=MI_CAMINO_ASPIRATIONS.map(a=>`<button class="mi-choice${c.aspirations.includes(a.id)?' selected':''}" type="button" data-mi-aspiration="${a.id}" aria-pressed="${c.aspirations.includes(a.id)}">${c.aspirations.includes(a.id)?'✓ ':''}${esc(a.label)}</button>`).join('');
  const biography=c.biography.map(e=>`<article class="mi-story-item"><span>Día ${e.d}</span><p>${esc(e.text)}</p></article>`).join('')||'<p class="mi-muted">Los momentos importantes aparecerán aquí cuando ocurran en tu partida.</p>';
  const suggestHtml=suggestions.map(s=>`<article class="mi-opportunity"><span>PARA TI AHORA</span><p>${esc(s.text)}</p><button class="mi-button primary" type="button" data-mi-action="track" data-mi-id="${s.goalId}">Añadir a mi camino</button></article>`).join('')||'<p class="mi-muted mi-empty">Sin sugerencias por ahora. Las oportunidades aparecerán cuando una situación real lo amerite.</p>';
  const completedHtml=completedGoals.map(renderGoal).join('');
  const completionCount=all.filter(x=>x.state.status==='completed').length;
  const html=`<div class="mi-camino"><section class="mi-hero"><span class="mi-eyebrow">TU ISLA · TU RITMO</span><h2>Mi Camino</h2><p>No hay una ruta correcta. Elige algo que te inspire o simplemente vive tu día.</p><div class="mi-summary"><span><b>Día ${Math.max(1,Number(S.d)||1)}</b><small>de tu historia</small></span><span><b>${completionCount}</b><small>hitos confirmados</small></span><span><b>${c.aspirations.length}</b><small>aspiraciones elegidas</small></span></div></section>`
    +`<section class="mi-section"><div class="mi-section-heading"><div><span class="mi-eyebrow">IDEAS, NO REGLAS</span><h3>Lo que te mueve</h3></div></div><p class="mi-intro">Puedes cambiar de idea, escribir tu propio proyecto o dejarlo en blanco. Nada limita lo que puedes hacer.</p><label class="mi-label" for="miCaminoProject">Mi proyecto personal <span>opcional</span></label><div class="mi-project-row"><input id="miCaminoProject" type="text" maxlength="120" data-mi-project value="${esc(c.personalProject)}" placeholder="¿Qué te gustaría construir para ti?"><button class="mi-button primary" type="button" data-mi-save-project>Guardar</button></div><div class="mi-choices">${aspirationHtml}</div></section>`
    +`<section class="mi-section"><div class="mi-section-heading"><div><span class="mi-eyebrow">LECTURA DE TU MOMENTO</span><h3>Una oportunidad para ti</h3></div><span class="mi-live">● EN VIVO</span></div>${suggestHtml}</section>`
    +`<section class="mi-section"><div class="mi-section-heading"><div><span class="mi-eyebrow">SIN PRISA NI ORDEN</span><h3>Tu camino</h3></div><span class="mi-count">${visibleGoals.length} visibles</span></div><p class="mi-intro">Seguimos solo hechos comprobables de la partida. Puedes hacerlo, dejarlo para luego u ocultarlo.</p><div class="mi-goals">${goalHtml||'<p class="mi-muted mi-empty">No hay objetivos visibles ahora. Puedes recuperar alguno desde Objetivos ocultos.</p>'}</div></section>`
    +(completedGoals.length?`<details class="mi-fold"><summary>Hitos completados <b>${completedGoals.length}</b></summary><div class="mi-goals">${completedHtml}</div></details>`:'')
    +(hidden.length?`<details class="mi-fold"><summary>Objetivos ocultos <b>${hidden.length}</b></summary><div class="mi-hidden-list">${hidden.map(({definition:g})=>`<div><span>${esc(g.name)}</span><button class="mi-button quiet" type="button" data-mi-action="restore" data-mi-id="${g.id}">Mostrar</button></div>`).join('')}</div></details>`:'')
    +(typeof NARRATIVE_DIRECTOR!=='undefined'&&typeof NARRATIVE_DIRECTOR.renderChronicleHtml==='function'?NARRATIVE_DIRECTOR.renderChronicleHtml():'')
    +`<section class="mi-section"><div class="mi-section-heading"><div><span class="mi-eyebrow">RECUERDOS REALES</span><h3>Tu historia</h3></div></div><div class="mi-story">${biography}</div></section>`
    +`<p class="mi-footnote">Mi Camino es opcional: no cambia el mundo, no reparte recompensas y no hace falta completarlo.</p></div>`;
  show({n:'🌿 Mi Camino · CERO-TEL',phone:1,o:()=>[['← Pantalla de Inicio',()=>{menu('home');return ''}]]},
    'Objetivos voluntarios, aspiraciones personales y hechos reales de tu trayectoria.',html);
  $('dv').querySelectorAll('[data-mi-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=button.dataset.miAction,id=button.dataset.miId;
    if(action==='track')MI_CAMINO.track(id);
    else if(action==='untrack')MI_CAMINO.untrack();
    else if(action==='abandon')MI_CAMINO.abandon(id);
    else if(action==='recover')MI_CAMINO.recover(id);
    else if(action==='hide')MI_CAMINO.hide(id);
    else if(action==='restore')MI_CAMINO.restore(id);
    miCaminoApp();
  }));
  $('dv').querySelectorAll('[data-mi-aspiration]').forEach(button=>button.addEventListener('click',()=>{
    MI_CAMINO.toggleAspiration(button.dataset.miAspiration);miCaminoApp();
  }));
  $('dv').querySelector('[data-mi-save-project]').addEventListener('click',()=>{
    MI_CAMINO.setProject($('dv').querySelector('[data-mi-project]').value);miCaminoApp();
  });
}
