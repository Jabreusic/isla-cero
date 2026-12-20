// ISLA CERO — 10: HUELLA — Sistema de Desarrollo Personal (Oficios, Aptitudes, Conocimientos, Mentores y Mi Perfil)
const TRADES={
  mec:{n:'Mecánica',specs:['Mecánica general','Diagnóstico','Electricidad automotriz','Preparación de vehículos'],desc:['Necesitas ayuda en el taller','Haces cambios simples de aceite y calibración de emisores','Resuelves averías comunes sin ayuda','Diagnosticas fallos complejos','Reparas y preparas cualquier vehículo']},
  elec:{n:'Electricidad',specs:['Instalaciones domésticas','Redes comerciales','Diagnóstico de averías','Mantenimiento industrial'],desc:['Solo identificas cables básicos','Cambias fusibles y revisas breakers','Inspeccionas y estabilizas circuitos','Diagnosticas sectores y fallos complejos','Dominas la red CERO y enseñas a otros']},
  com:{n:'Comercio',specs:['Administración','Compras y proveedores','Atención al cliente','Gestión de inventario'],desc:['Compras y vendes al tanteo','Reconoces márgenes básicos','Negocias bien con clientes y proveedores','Gestionas negocios con alta rentabilidad','Referente comercial en toda la isla']},
  coc:{n:'Cocina',specs:['Fritura caribeña','Comida criolla','Conservación de alimentos','Servicio gastronómico'],desc:['Apenas calientas comida','Preparas platos sencillos','Organizas despensa y frescura','Elaboras comida con alto rendimiento','Maestro de sabor caribeño']},
  cond:{n:'Conducción',specs:['Tránsito urbano','Transporte exprés','Conducción defensiva','Rutas inter-distrito'],desc:['Manejas con precaución básica','Dominas giros y frenado urbano','Cuidas emisores y motor al conducir','Maniobras precisas bajo lluvia o tráfico','Conductor experto de toda Isla Cero']},
  const:{n:'Construcción',specs:['Mantenimiento hogar','Albañilería','Obras comunitarias','Instalaciones'],desc:['Tareas básicas de carga','Pequeñas reparaciones domésticas','Trabajas con ritmo sólido','Coordinas mejoras de vivienda','Especialista en infraestructura local']},
  seg:{n:'Seguridad',specs:['Defensa personal','Vigilancia','Control de riesgo','Combate callejero'],desc:['Reaccionas por instinto','Mantienes la guardia en peleas','Lees golpes y esquivas con calma','Dominas bloqueos y contraataques','Veterano respetado en conflictos']},
  adm:{n:'Administración',specs:['Finanzas personales','Gestión municipal','Contabilidad','Dirección comercial'],desc:['Llevas cuentas de cabeza','Controlas facturas y bancos','Organizas negocios e impuestos','Optimizas contratos y márgenes','Estratega financiero de la isla']},
  med:{n:'Primeros auxilios',specs:['Curación básica','Emergencias','Remedios locales','Atención paramédica'],desc:['Sabes usar una venda','Aplicas botiquines con eficacia','Estabilizas golpes y fiebre','Apoyas emergencias clínicas','Referente sanitario comunitario']},
  inf:{n:'Informática',specs:['Ofimática','Redes Cero-Net','Seguridad digital','Análisis de sistemas'],desc:['Navegas lo básico','Manejas correo y trámites online','Trabajas remoto con solvencia','Auditas sistemas y cámaras','Especialista en infraestructura digital']},
  plom:{n:'Fontanería',specs:['Tuberías domésticas','Bombas y tinacos','Redes de presión','Saneamiento urbano'],desc:['Apenas ajustas una llave','Sellas fugas sencillas y empaques','Instalas tinacos y válvulas check','Resuelves redes de presión complejas','Maestro fontanero de Isla Cero']},
  electro:{n:'Electrodomésticos',specs:['Abanicos y motores','Neveras y compresores','Inversores domésticos','Aires Inverter'],desc:['Solo cambias enchufes','Reparas abanicos y cables simples','Diagnosticas neveras y microondas','Reparas tarjetas e inversores','Especialista técnico en electrodomésticos']}
};
const APT_INFO={
  str:{n:'Fuerza',desc:'Aumenta peso máximo de carga y potencia física'},
  end:{n:'Resistencia',desc:'Reduce fatiga al correr y trabajar'},
  coo:{n:'Coordinación',desc:'Mejora esquiva, conducción y trabajos de precisión'},
  per:{n:'Percepción',desc:'Detecta detalles, trampas y pistas ocultas'},
  ctl:{n:'Autocontrol',desc:'Menos errores y menor aturdimiento bajo presión'},
  soc:{n:'Capacidad social',desc:'Mejora confianza y opciones de negociación'}
};
const KNOW_INFO={
  tarifas_banco:'Tarifas y comisiones bancarias',
  diag_elec:'Diagnóstico de averías eléctricas',
  mecanica_veh:'Funcionamiento de vehículos',
  rutas_isla:'Rutas y horarios de transporte',
  gestion_inv:'Administración de inventarios',
  docs_falsos:'Reconocer documentos falsificados',
  tramites_muni:'Procedimientos municipales',
  precios_isla:'Precios habituales de comercios'
};
const MENTORS={
  'Chino, mecánico':{trade:'mec',know:'mecanica_veh',spec:'Diagnóstico',minR:20,cost:18,lb:'🔧 Aprender mecánica práctica con Chino ($18)'},
  'Doña Rosa':{trade:'com',know:'gestion_inv',spec:'Gestión de inventario',minR:20,cost:12,lb:'🛒 Aprender gestión de inventario con Rosa ($12)'},
  'Ing. Valdés':{trade:'elec',know:'diag_elec',spec:'Diagnóstico de averías',minR:18,cost:22,lb:'⚡ Aprender diagnóstico eléctrico con Valdés ($22)'},
  'Doña Milagros':{trade:'med',know:'precios_isla',spec:'Remedios locales',minR:18,cost:10,lb:'🌿 Aprender primeros auxilios con Doña Milagros ($10)'},
  'Sofía, periodista':{trade:'adm',know:'docs_falsos',spec:'Contabilidad',minR:20,cost:15,lb:'📰 Aprender a detectar documentos falsos con Sofía ($15)'},
  'Camila, hotel':{trade:'com',know:'rutas_isla',spec:'Atención al cliente',minR:20,cost:15,lb:'🌴 Aprender atención profesional con Camila ($15)'}
};
const UPGRADES={
  cardio:{n:'Cardio y resistencia',desc:'+8 energía máxima, menos cansancio al correr y trabajar',cost:75,max:5,apt:'end',gain:1.8},
  recuperacion:{n:'Recuperación física',desc:'Duermes mejor y pierdes menos salud al descansar mal',cost:55,max:5,apt:'str',gain:1.4},
  inmunidad:{n:'Sistema inmunológico',desc:'Menor probabilidad de gripe, fiebre y neumonía',cost:65,max:5,apt:'end',gain:1.6},
  resistencia:{n:'Resistencia al daño',desc:'Menor severidad de golpes, caídas y fracturas',cost:70,max:5,apt:'str',gain:1.5},
  nutricion:{n:'Nutrición consciente',desc:'Comida y bebidas recuperan mejor hambre y sed',cost:45,max:5,apt:'ctl',gain:1.2}
};
const HUELLA={
  ensure(){if(!S.huella)S.huella=defaultHuella();const dh=defaultHuella();S.huella.upgrades=Object.assign(dh.upgrades,S.huella.upgrades||{});S.huella.boosts=Object.assign(dh.boosts,S.huella.boosts||{});S.huella.apt=Object.assign(dh.apt,S.huella.apt||{});return S.huella},
  gradeIdx(v){return v>=110?4:v>=75?3:v>=45?2:v>=20?1:0},
  gradeName(v){return['Novato','Aprendiz','Competente','Experimentado','Especialista'][this.gradeIdx(v)]},
  aptLabel(v){return v>=42?'Sobresaliente':v>=30?'Alta':v>=20?'Buena':v>=10?'Normal':'Baja'},
  repLabel(v){return v>=35?'Excelente':v>=15?'Muy buena':v>=4?'Buena':v>-8?'Neutral':v>-22?'Mala':'Hostil'},
  // Aprendizaje por Experiencia Real (contextual + rendimientos decrecientes + tope diario + techo por dificultad)
  practice(trade,actionKey,opts){
    const h=this.ensure();if(!TRADES[trade])return 0;
    if(!h.dailyCap)h.dailyCap={};
    const o=opts||{},diff=clamp(o.diff||1,1,4),key=`${trade}:${actionKey}`;
    const curV=h.trades[trade]||0;
    // Techo natural según dificultad: tareas triviales (diff 1) no llevan a Especialista
    const diffCeil=[0,26,56,88,140][diff]||140;
    if(curV>=diffCeil)return 0;
    // Tope diario por oficio (evita farmeo infinito en un solo día)
    const dKey=`${trade}_${S.d}`;
    const usedToday=h.dailyCap[dKey]||0;
    const maxDaily=10;
    if(usedToday>=maxDaily)return 0;
    const prev=h.repLog[key]||0;h.repLog[key]=prev+1;
    const isNew=prev===0,diminish=1/(1+prev*.65);
    const mult=(isNew?1.25:1)*(o.tool?1.15:1)*(o.solo?1.1:1)*(o.fail?.4:1);
    const rawGain=Math.max(.15,+(diff*2.6*diminish*mult).toFixed(2));
    const gain=+Math.min(rawGain,maxDaily-usedToday,diffCeil-curV).toFixed(2);
    if(gain<=0)return 0;
    h.dailyCap[dKey]=+(usedToday+gain).toFixed(2);
    const oldG=this.gradeIdx(curV);
    h.trades[trade]=Math.min(140,+(curV+gain).toFixed(1));
    const newG=this.gradeIdx(h.trades[trade]);
    if(newG>oldG){
      const gn=this.gradeName(h.trades[trade]);
      this.record(`Alcanzaste grado ${gn} en ${TRADES[trade].n}`);
      toast(`🧬 HUELLA · ${TRADES[trade].n}: ahora eres ${gn}`);
      if(newG>=2&&!h.specs[trade]){const sp=o.spec||TRADES[trade].specs[0];h.specs[trade]=sp;this.record(`Especialización natural: ${sp} (${TRADES[trade].n})`)}
    }
    if(typeof notifyCraftRecipesLearned==='function')notifyCraftRecipesLearned(trade,curV,h.trades[trade]);
    return gain},
  trainApt(k,amt){const h=this.ensure();if(!APT_INFO[k])return 0;
    const oldL=this.aptLabel(h.apt[k]||10);
    h.apt[k]=Math.min(50,+((h.apt[k]||10)+(amt||1)).toFixed(1));
    const newL=this.aptLabel(h.apt[k]);
    if(newL!==oldL){this.record(`Aptitud ${APT_INFO[k].n}: ahora ${newL}`);toast(`🧬 HUELLA · ${APT_INFO[k].n}: ${newL}`)}
    return h.apt[k]},
  bonuses(){
    const h=this.ensure();
    const u=h.upgrades||{},b=h.boosts||{},e=h.apt&&h.apt.end||10,str=h.apt&&h.apt.str||10;
    const active=key=>b[key]&&b[key]>=S.d;
    return {
      energyMax:100+(u.cardio||0)*8+(active('energia')?20:0),
      fatigue:Math.max(.72,1-Math.min(.28,(e-10)*.008+(u.cardio||0)*.035))*(active('resistencia')?.75:1),
      immunity:1-Math.min(.55,(e-10)*.012+(u.inmunidad||0)*.08+(active('inmunidad')?.25:0)),
      damage:1-Math.min(.38,(str-10)*.006+(u.resistencia||0)*.07),
      recovery:1+Math.min(.5,(u.recuperacion||0)*.12+(e-10)*.006),
      nutrition:1+Math.min(.35,(u.nutricion||0)*.12+(active('nutricion')?.2:0))
    };
  },
  buyUpgrade(id){
    const def=UPGRADES[id];if(!def)return 'Mejora no disponible.';
    const h=this.ensure();h.upgrades=h.upgrades||{};h.boosts=h.boosts||{};
    const level=h.upgrades[id]||0;
    if(level>=def.max)return `Ya alcanzaste el nivel máximo de ${def.n}.`;
    const cost=def.cost+(level*25);
    if(S.m<cost)return `Necesitas $${cost} para mejorar ${def.n}.`;
    if(S.e<18)return 'Estás demasiado cansado para entrenar esta mejora.';
    S.m-=cost;S.e=Math.max(0,S.e-18);h.upgrades[id]=level+1;
    this.trainApt(def.apt,def.gain);h.trainDay=S.d;
    adv(75,'work');
    this.record(`Mejora permanente ${def.n}: nivel ${level+1}/${def.max}`);
    toast(`💪 ${def.n}: nivel ${level+1}`);
    return `${def.n} subió al nivel ${level+1}/${def.max}. ${def.desc}.`;
  },
  learn(knowId,src){const h=this.ensure();if(!KNOW_INFO[knowId]||h.know[knowId])return false;
    h.know[knowId]=1;this.record(`Conocimiento: ${KNOW_INFO[knowId]}${src?` (${src})`:''}`);
    toast(`📘 Aprendido: ${KNOW_INFO[knowId]}`);save();return true},
  record(txt){const h=this.ensure();h.log.unshift(`Día ${S.d}: ${txt}`);h.log=h.log.slice(0,25)},
  mentorLearn(name){const mt=MENTORS[name];if(!mt)return 'No ofrece mentoría.';
    if(R(name)<mt.minR)return `${name} aún no confía lo suficiente en ti (requiere ${mt.minR}+ de confianza).`;
    const h=this.ensure();if(h.mentors[name]===S.d)return `Ya entrenaste hoy con ${name}. Vuelve mañana.`;
    if(S.m<mt.cost)return `Necesitas $${mt.cost}.`;if(S.e<15)return 'Estás demasiado cansado para aprender.';
    S.m-=mt.cost;S.e=Math.max(0,S.e-14);h.mentors[name]=S.d;adv(60,'work');
    this.practice(mt.trade,'mentor_'+name,{diff:3,solo:0,spec:mt.spec});
    this.trainApt('soc',1.2);
    const learned=this.learn(mt.know,name);
    addR(name,4);
    return `🎓 Sesión con mentor ${name} (-$${mt.cost}): mejoras en ${TRADES[mt.trade].n}${learned?` y aprendes «${KNOW_INFO[mt.know]}»`:''}.`},
  mentorOpts(n){const mt=MENTORS[n.n];if(!mt)return[];return[[mt.lb,()=>this.mentorLearn(n.n)]]},
  // Estilo de vida emergente según la historia real del jugador
  archetype(){const h=this.ensure(),t=h.trades;
    if((S.biz&&S.biz.type)||t.com>=35||t.adm>=35)return 'Emprendedor / Comerciante de Isla Cero';
    if(t.elec>=35||t.inf>=35||(S.edu&&S.edu.lvl>=1))return 'Técnico / Profesional de la Isla';
    if(t.cond>=35||t.mec>=35||S.hon.c>=20)return 'Superviviente / Conocedor de la Calle';
    return 'Recién llegado buscando su lugar en Cero'},
  // Oportunidades dinámicas basadas en tu perfil HUELLA
  dailyOpportunity(){const h=this.ensure();if(Math.random()>.4)return;
    if(h.trades.elec>=25&&!S.task){msg('Ing. Valdés','⚡ Oye, sé que dominas electricidad. Hay una caja dando fallos raros en Barrio Sur; revísala si quieres ganarte un extra.')}
    else if(h.trades.com>=25&&!S.task){msg('Doña Rosa','🛒 Como ya manejas bien el comercio, llegó café artesanal barato al colmado. Aprovecha el margen en el centro.')}
    else if(h.trades.cond>=25&&!S.task){msg('Vecina Carmen','🛵 Dicen que manejas de maravilla. En la parada de bus buscan chofer rápido para un encargo bien pagado.')}}
};
function appPerfil(sub){if(S.phone&&S.phone.bat<=0){phoneDeadScreen();return}
  const h=HUELLA.ensure(),tab=sub||'resumen';
  const knownCnt=Object.keys(S.met||{}).length,trustCnt=Object.keys(S.rel||{}).filter(k=>S.rel[k]>=20).length,confCnt=(S.social&&S.social.enemies.length)||0;
  const kKeys=Object.keys(KNOW_INFO),kDone=kKeys.filter(k=>h.know[k]).length;
  const topTrades=Object.keys(TRADES).sort((a,b)=>(h.trades[b]||0)-(h.trades[a]||0));
  const idTxt=S.idDoc?'Ciudadano registrado':'Sin cédula oficial';
  let body='',html='';
  if(tab==='resumen'){
    body=`PERFIL PERSONAL (HUELLA) — REPÚBLICA DE CERO\nIdentidad: ${idTxt} · Perfil: ${HUELLA.archetype()}\n\nOFICIOS:\n${topTrades.slice(0,5).map(k=>`• ${TRADES[k].n}: ${HUELLA.gradeName(h.trades[k]||0)}${h.specs[k]?` (${h.specs[k]})`:''}`).join('\n')}\n\nAPTITUDES:\n${Object.keys(APT_INFO).map(k=>`• ${APT_INFO[k].n}: ${HUELLA.aptLabel(h.apt[k]||10)}`).join('\n')}\n\nCONOCIMIENTOS (${kDone}/${kKeys.length}):\n${kKeys.map(k=>`${h.know[k]?'[✓]':'[ ]'} ${KNOW_INFO[k]}`).join('\n')}\n\nREPUTACIÓN:\n• Vecinal: ${HUELLA.repLabel(S.hon.g)} · Comercial: ${HUELLA.repLabel(S.hon.m)} · Laboral: ${HUELLA.repLabel(S.shifts*5)} · Institucional: ${HUELLA.repLabel(Math.round((S.hon.p+S.hon.k)/2))} · Criminal: ${S.hon.c>5?HUELLA.repLabel(S.hon.c):'Desconocida'}\n\nCONTACTOS: ${knownCnt} conocidos · ${trustCnt} confianza · ${confCnt} conflictivas`;
    html=`<div class="card"><h4><span>🧬 HUELLA · Perfil Personal</span><span>${esc(idTxt)}</span></h4><div style="font-size:12px;font-weight:800;color:var(--ac)">${esc(HUELLA.archetype())}</div><div style="font-size:11px;color:var(--mut);margin-top:2px">Sin nivel global: te defines por tus oficios, conocimientos y contactos.</div></div>`
      +`<div class="card"><h4>🔧 Oficios y Especializaciones</h4>${topTrades.slice(0,6).map(k=>{const v=h.trades[k]||0,gi=HUELLA.gradeIdx(v);return `<div style="display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px solid var(--bd)"><span><b>${TRADES[k].n}</b>${h.specs[k]?` <small style="color:var(--ac)">· ${esc(h.specs[k])}</small>`:''}</span><b>${HUELLA.gradeName(v)}</b></div>`}).join('')}</div>`
      +`<div class="card"><h4>💪 Aptitudes</h4><div class="kv">${Object.keys(APT_INFO).map(k=>`<div class="kvi"><small>${APT_INFO[k].n}</small><strong>${HUELLA.aptLabel(h.apt[k]||10)}</strong></div>`).join('')}</div></div>`
      +`<div class="card"><h4><span>⚡ Condición Física Permanente</span><span>${HUELLA.bonuses().energyMax}% energía máx.</span></h4>${Object.keys(UPGRADES).map(k=>{const d=UPGRADES[k],lv=(h.upgrades&&h.upgrades[k])||0;return `<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${d.n}</b> · Nivel ${lv}/${d.max}<div style="color:var(--mut)">${esc(d.desc)}</div></div>`}).join('')}</div>`
      +`<div class="card"><h4>🧪 Pócimas Activas</h4><div style="font-size:11.5px">${['energia','inmunidad','nutricion','resistencia'].map(k=>h.boosts&&h.boosts[k]>=S.d?`✅ ${k==='energia'?'Energía':k==='inmunidad'?'Inmunidad':k==='nutricion'?'Nutrición':'Resistencia'} hasta día ${h.boosts[k]}`:'').filter(Boolean).join('<br>')||'Ninguna poción activa'}</div></div>`
      +`<div class="card"><h4><span>📘 Conocimientos</span><span>${kDone}/${kKeys.length}</span></h4>${kKeys.map(k=>`<div style="font-size:11.5px;padding:1px 0">${h.know[k]?'✅':'⬜'} ${esc(KNOW_INFO[k])}</div>`).join('')}</div>`
      +`<div class="card"><h4>🤝 Reputación y Contactos</h4><div style="font-size:11.5px">Vecinal: <b>${HUELLA.repLabel(S.hon.g)}</b> · Comercial: <b>${HUELLA.repLabel(S.hon.m)}</b> · Laboral: <b>${HUELLA.repLabel(S.shifts*5)}</b> · Institucional: <b>${HUELLA.repLabel(Math.round((S.hon.p+S.hon.k)/2))}</b> · Criminal: <b>${S.hon.c>5?HUELLA.repLabel(S.hon.c):'Desconocida'}</b></div><div style="margin-top:4px;font-size:11px;color:var(--mut)">${knownCnt} conocidos · ${trustCnt} de confianza · ${confCnt} conflictos · ${Math.round(h.km||0)} km conducidos</div></div>`;
  }else if(tab==='oficios'){
    body=topTrades.map(k=>{const v=h.trades[k]||0,gi=HUELLA.gradeIdx(v);return `${TRADES[k].n}: ${HUELLA.gradeName(v)} — ${TRADES[k].desc[gi]}`}).join('\n');
    html=`<div class="card"><h4>🔧 Todos los Oficios (${topTrades.length})</h4>${topTrades.map(k=>{const v=h.trades[k]||0,gi=HUELLA.gradeIdx(v);return `<div style="padding:4px 0;border-bottom:1px solid var(--bd)"><b>${TRADES[k].n}</b> — <span style="color:var(--ac)">${HUELLA.gradeName(v)}</span>${h.specs[k]?` (${esc(h.specs[k])})`:''}<div style="font-size:11px;color:var(--mut)">${esc(TRADES[k].desc[gi])}</div></div>`}).join('')}</div>`;
  }else{
    body=h.log.length?h.log.join('\n'):'Aún no hay aprendizajes registrados. Trabaja, investiga, entrena o busca un mentor.';
    html=`<div class="card"><h4>📓 Historial de Aprendizajes</h4>${h.log.length?h.log.map(x=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px">• ${esc(x)}</div>`).join(''):'<span style="color:var(--mut)">Aún sin hitos de aprendizaje registrados.</span>'}</div>`;
  }
  if(tab==='resumen'&&typeof PLAYER_LIFE!=='undefined')html=PLAYER_LIFE.panel()+html;
  html=`<div class="profile-head"><small>HUELLA PERSONAL</small><strong>${esc(HUELLA.archetype())}</strong><span>${esc(S.playerName||'Alex')} · ${esc(idTxt)}</span></div>`
    +`<div class="profile-tabs"><button type="button" class="${tab==='resumen'?'on':''}" onclick="phoneRunAction(0)">Resumen</button><button type="button" class="${tab==='oficios'?'on':''}" onclick="phoneRunAction(1)">Oficios</button><button type="button" class="${tab==='log'?'on':''}" onclick="phoneRunAction(2)">Historial</button></div>`
    +html+`<button class="profile-train" type="button" onclick="phoneRunAction(3)">🏃 Entrenar hoy <span>${h.trainDay===S.d?'Completado':'−12 energía'}</span></button>`;
  show({n:'Mi Perfil',phone:1,phoneInline:1,o:()=>[
    ['📋 Resumen del Perfil',()=>{appPerfil('resumen');return ''}],
    ['🔧 Ver los 12 Oficios en detalle',()=>{appPerfil('oficios');return ''}],
    ['📓 Registro de Aprendizajes',()=>{appPerfil('log');return ''}],
    ['🏃 Entrenamiento físico diario (-12 energía · +Fuerza/Resistencia)',()=>{if(h.trainDay===S.d)return 'Ya entrenaste hoy. El cuerpo necesita descanso para progresar — vuelve mañana.';if(S.e<15)return 'Estás agotado para entrenar.';h.trainDay=S.d;S.e=Math.max(0,S.e-12);S.y=Math.max(0,S.y-6);adv(45,'work');HUELLA.trainApt('str',1.4);HUELLA.trainApt('end',1.5);HUELLA.trainApt('coo',0.8);toast('🏃 Entrenamiento completado: mejoras Fuerza, Resistencia y Coordinación.');appPerfil('resumen');return ''}],
    ...Object.keys(UPGRADES).filter(k=>(h.upgrades&&h.upgrades[k]||0)<UPGRADES[k].max).map(k=>{
      const d=UPGRADES[k],lv=(h.upgrades&&h.upgrades[k])||0,cost=d.cost+(lv*25);
      return [`⬆️ ${d.n} Nv.${lv+1} ($${cost})`,()=>{toast(HUELLA.buyUpgrade(k));appPerfil('resumen');return ''}];
    }),
    ['← Pantalla de Inicio',()=>{menu('home');return ''}]
  ]},body,html)}
if(typeof window!=='undefined')window.HUELLA=HUELLA;
