// ISLA CERO — 33: ARQUITECTURA DE INFORMACIÓN, INSTITUCIONES Y ACCESO A DATOS (INFO_GOV · v3.6)
// Separa: Estado Real del Motor | Conocimiento NPC | Institucional | Pública | Privada | Confidencial.
// El teléfono del jugador (CERO-TEL) muestra solo información ciudadana pública y accesos autorizados.

var INFO_GOV={
  _inited:false,

  // 6 niveles de acceso formales
  LAYERS:['estado_real','conocimiento_npc','institucional','publica','privada','confidencial'],

  // 9 instituciones y dominios organizacionales (reutilizan INFRA, URBAN, S.charges y B sin duplicar datos)
  ORGS:{
    ceroenergia:{id:'ceroenergia',n:'CEROENERGÍA',kind:'mixta',scope:'institucional',hq:'planta',desc:'Generación eléctrica, subestaciones, consumo, facturación y cuadrillas.'},
    aseo_urbano:{id:'aseo_urbano',n:'Aseo Urbano',kind:'publica',scope:'institucional',hq:'ayuntamiento',desc:'Recolección de residuos, rutas, camiones y personal de saneamiento.'},
    ceroagua:{id:'ceroagua',n:'CEROAGUA',kind:'publica',scope:'institucional',hq:'planta',desc:'Captación, tratamiento, depósitos, bombeo, presión y fugas.'},
    cerored:{id:'cerored',n:'CERORED',kind:'privada',scope:'institucional',hq:'consorcio',desc:'Centro de datos, fibra óptica, antenas, cobertura y nodos.'},
    municipio:{id:'municipio',n:'Gobierno Municipal',kind:'publica',scope:'institucional',hq:'ayuntamiento',desc:'Permisos, construcciones, impuestos, obras públicas y denuncias administrativas.'},
    policia:{id:'policia',n:'Policía Metropolitana',kind:'publica',scope:'confidencial',hq:'comisaria',desc:'Denuncias, incidentes, investigaciones, patrullas y expedientes restringidos.'},
    salud:{id:'salud',n:'Sistema de Salud',kind:'mixta',scope:'institucional',hq:'clinica',desc:'Hospitales, clínicas, farmacias, personal e inventarios médicos.'},
    puerto:{id:'puerto',n:'Puerto y Aduanas',kind:'mixta',scope:'institucional',hq:'puerto',desc:'Contenedores, importaciones, exportaciones, proveedores e inspecciones.'},
    empresas_privadas:{id:'empresas_privadas',n:'Empresas Privadas',kind:'privada',scope:'privada',hq:'super_lomas',desc:'Inventarios privados, proveedores, pedidos, empleados y finanzas internas.'},
    comunitario:{id:'comunitario',n:'Organizaciones Comunitarias',kind:'comunitaria',scope:'institucional',hq:'centro_ensanche',desc:'Ayudas, donaciones, voluntarios, programas sociales y necesidades del barrio.'}
  },

  // Propietarios y personal autorizado por defecto (reutilizando NPCs existentes del mundo)
  DEFAULT_OWNERS:{
    rosa:'Doña Rosa',
    nuevo:'Tito, colmadero',
    super_lomas:'Don Ramiro, gerente',
    finca_valle:'Don Tobías, agricultor',
    mercado_valle:'Doña Carmen Rural',
    chiringuito_bahia:'Capitán Anselmo',
    colmado_ensanche:'Don Julio',
    comedor:'Chef Marcos',
    comedor_sur:'Doña Nidia',
    oasis:'Beto, bartender',
    cafe:'Nico, barista',
    cantina:'Doña Clara'
  },

  DEFAULT_NPC_ROLES:{
    'Ing. Valdés':{org:'ceroenergia',role:'tecnico',districts:['barrio','ciudad','puerto','playa']},
    'Guardia Planta CERO':{org:'ceroenergia',role:'operador',districts:['puerto']},
    'Sargento Ortiz':{org:'policia',role:'oficial',districts:['ciudad','barrio']},
    'Agente AMET Cruz':{org:'policia',role:'oficial',districts:['centro_norte']},
    'Secretaria Magaly':{org:'municipio',role:'funcionario',districts:['ciudad']},
    'Dra. Salcedo':{org:'salud',role:'medico',districts:['ciudad']},
    'Dra. Beatriz':{org:'salud',role:'medico',districts:['lomas_oeste']},
    'Farmacéutica Irene':{org:'salud',role:'farmaceutico',districts:['playa']},
    'Capataz Ramón':{org:'puerto',role:'encargado',districts:['puerto']},
    'Inspector Aduana':{org:'puerto',role:'inspector',districts:['puerto']},
    'Sup. Alejandro':{org:'puerto',role:'logistica',districts:['centro_norte','puerto']},
    'Prof. Darío':{org:'comunitario',role:'coordinador',districts:['ensanche_sur']},
    'Doña Maritza':{org:'comunitario',role:'coordinador',districts:['valle_verde']}
  },

  ensure(){
    if(!S.infoGov||typeof S.infoGov!=='object')S.infoGov=typeof defaultInfoGov==='function'?defaultInfoGov():{inited:0,playerRoles:{},npcRoles:{},workOrders:[],reports:[],feed:[],npcHeard:{},nextSeq:1};
    const ig=S.infoGov;
    if(!ig.playerRoles)ig.playerRoles={};
    if(!ig.npcRoles||!Object.keys(ig.npcRoles).length)ig.npcRoles=JSON.parse(JSON.stringify(this.DEFAULT_NPC_ROLES));
    if(!Array.isArray(ig.workOrders))ig.workOrders=[];
    if(!Array.isArray(ig.reports))ig.reports=[];
    if(!Array.isArray(ig.feed))ig.feed=[];
    if(!ig.npcHeard)ig.npcHeard={};
    if(!ig.nextSeq)ig.nextSeq=1;
    if(!ig.inited){
      ig.inited=1;
      // Crear órdenes de trabajo iniciales para técnicos si hay averías o mantenimiento preventivo
      if(!ig.workOrders.length){
        ig.workOrders.push({
          id:`wo_${ig.nextSeq++}`,org:'ceroenergia',assignedTo:'Ing. Valdés',district:'barrio',
          title:'Inspección preventiva de transformador · Barrio Sur',status:'asignada',day:S.d||1
        });
      }
      if(!ig.feed.length){
        this.publishItem('confirmada','servicios','CEROENERGÍA y CEROAGUA operan en los 10 distritos. Reporta averías desde Servicios Públicos.','barrio');
      }
    }
    return ig;
  },

  // --- Gestión de Empleos y Autorizaciones ---
  grantRole(actor,orgId,role,extra){
    const ig=this.ensure();
    if(!this.ORGS[orgId])return {ok:false,msg:'Organización desconocida.'};
    const rec=Object.assign({org:orgId,role:role||'empleado',sinceDay:S.d||1},extra||{});
    if(actor==='Jugador'){
      ig.playerRoles[orgId]=rec;
      if(typeof news==='function')news(`Fuiste acreditado como ${rec.role} en ${this.ORGS[orgId].n}.`);
    }else{
      ig.npcRoles[actor]=rec;
    }
    return {ok:true,role:rec,msg:`✅ Autorización concedida: ${actor} ahora tiene acceso como ${rec.role} en ${this.ORGS[orgId].n}.`};
  },

  revokeRole(actor,orgId){
    const ig=this.ensure();
    if(actor==='Jugador')delete ig.playerRoles[orgId];
    else if(ig.npcRoles[actor]&&ig.npcRoles[actor].org===orgId)delete ig.npcRoles[actor];
  },

  // --- Motor Estricto de Control de Acceso ---
  canAccess(actor,scope,targetId){
    const ig=this.ensure();
    if(scope==='publica')return {allowed:true,reason:'Información pública ciudadana.'};
    if(scope==='estado_real')return {allowed:false,reason:'Estado interno del motor no expuesto directamente.'};

    // Acceso a inventarios/finanzas PRIVADAS de un comercio específico
    if(scope==='privada'){
      if(targetId==='mybiz'&&actor==='Jugador'&&S.biz&&S.biz.type)return {allowed:true,reason:'Propietario del negocio.'};
      const owner=this.DEFAULT_OWNERS[targetId];
      if(owner&&actor===owner)return {allowed:true,reason:`Propietario de ${targetId}.`};
      const pRole=actor==='Jugador'?ig.playerRoles.empresas_privadas:ig.npcRoles[actor];
      if(pRole&&pRole.shopId===targetId)return {allowed:true,reason:`Personal autorizado en ${targetId}.`};
      return {allowed:false,reason:`🔒 Acceso denegado: el inventario y las cuentas de ${targetId} son privados (solo propietario o personal autorizado).`};
    }

    // Acceso INSTITUCIONAL o CONFIDENCIAL a una organización
    if(scope==='institucional'||scope==='confidencial'){
      if(actor==='Jugador'){
        const pr=ig.playerRoles[targetId];
        if(pr&&(scope==='institucional'||pr.role==='oficial'||pr.role==='inspector'||pr.role==='director')){
          return {allowed:true,reason:`Acceso autorizado (${pr.role} en ${this.ORGS[targetId]?.n||targetId}).`};
        }
        return {allowed:false,reason:`🔒 Acceso restringido: necesitas empleo o autorización oficial en ${this.ORGS[targetId]?.n||targetId} para consultar esta terminal.`};
      }
      const nr=ig.npcRoles[actor];
      if(nr&&nr.org===targetId)return {allowed:true,reason:`Empleado autorizado (${nr.role}).`};
      return {allowed:false,reason:`🔒 ${actor} no tiene autorización en ${targetId}.`};
    }
    return {allowed:false,reason:'Nivel de acceso inválido.'};
  },

  // --- Consultas Reales Protegidas por Acceso (conectadas a INFRA, URBAN y S) ---
  queryShopInventory(actor,shopId){
    const chk=this.canAccess(actor,'privada',shopId);
    if(!chk.allowed)return {ok:false,denied:true,msg:chk.reason};
    if(shopId==='mybiz'){
      return {ok:true,shopId:'mybiz',name:'Tu Negocio',stock:S.biz.stock||0,cash:S.biz.cash||0,providers:['CEROLOGÍSTICA','Cooperativa Valle Verde']};
    }
    const sh=typeof INFRA!=='undefined'?INFRA.ensure().shops[shopId]:null;
    if(!sh)return {ok:false,msg:'Establecimiento sin sistema de inventario registrado.'};
    return {
      ok:true,shopId:sh.id,name:sh.n,district:sh.district,
      stock:Object.assign({},sh.stock),fridgeTemp:sh.fridgeTemp,spoiledTotal:sh.spoiledTotal,
      providers:['CEROLOGÍSTICA',sh.district==='valle_verde'?'Cooperativa Valle Verde':'Puerto de Isla Cero'],
      pendingOrders:typeof VEH_WORLD!=='undefined'?(S.vehWorld&&S.vehWorld.logistics||[]).filter(l=>l.bizId===shopId):[]
    };
  },

  queryAssignedFaults(actor){
    const ig=this.ensure();
    const isPlayer=actor==='Jugador';
    const role=isPlayer?(ig.playerRoles.ceroenergia||ig.playerRoles.ceroagua||ig.playerRoles.cerored):ig.npcRoles[actor];
    if(!role||!['ceroenergia','ceroagua','cerored'].includes(role.org)){
      return {ok:false,denied:true,msg:'🔒 Solo técnicos u operadores acreditados en CEROENERGÍA, CEROAGUA o CERORED pueden consultar órdenes de avería.'};
    }
    const assigned=ig.workOrders.filter(w=>w.assignedTo===actor||w.org===role.org);
    const liveFaults=[];
    if(typeof INFRA!=='undefined'){
      const inf=INFRA.ensure();
      if(role.org==='ceroenergia'){
        Object.values(inf.power.substations).filter(s=>s.status!=='ok').forEach(s=>liveFaults.push({org:'ceroenergia',district:s.district,detail:`Subestación ${s.district}: ${s.status}`}));
      }else if(role.org==='ceroagua'){
        Object.values(inf.water.reservoirs).filter(r=>r.leak||r.pressure<30).forEach(r=>liveFaults.push({org:'ceroagua',district:r.district,detail:`Depósito ${r.district}: presión ${r.pressure}%${r.leak?' (fuga)':''}`}));
      }else if(role.org==='cerored'){
        Object.values(inf.net.nodes).filter(n=>n.status!=='activo').forEach(n=>liveFaults.push({org:'cerored',district:n.district,detail:`Nodo ${n.district}: ${n.status}`}));
      }
    }
    return {ok:true,org:role.org,workOrders:assigned,liveFaults};
  },

  queryPortManifest(actor){
    const chk=this.canAccess(actor,'institucional','puerto');
    if(!chk.allowed)return {ok:false,denied:true,msg:chk.reason};
    const port=typeof INFRA!=='undefined'?INFRA.ensure().port:null;
    if(!port)return {ok:false,msg:'Sistema portuario no disponible.'};
    return {
      ok:true,congestion:port.congestion,delayedDays:port.delayedDays,tariffRate:port.tariffRate,
      containersInSea:port.imports.length,imports:port.imports.slice(),exports:port.exports.slice()
    };
  },

  queryOrgTerminal(actor,orgId){
    const org=this.ORGS[orgId];
    if(!org)return {ok:false,msg:'Organización inválida.'};
    const chk=this.canAccess(actor,org.scope,orgId);
    if(!chk.allowed)return {ok:false,denied:true,msg:chk.reason};
    const inf=typeof INFRA!=='undefined'?INFRA.ensure():null;
    if(orgId==='ceroenergia'&&inf)return {ok:true,org:org.n,data:{genKw:inf.power.totalGenKw,demKw:inf.power.totalDemandKw,reservePct:inf.power.reservePct,thermoFault:inf.power.thermo.fault}};
    if(orgId==='ceroagua'&&inf)return {ok:true,org:org.n,data:{plantPowered:inf.water.plant.powered,plantFault:inf.water.plant.fault,wellsLpm:inf.water.wells.prodLpm}};
    if(orgId==='cerored'&&inf)return {ok:true,org:org.n,data:{dataCenterOnline:inf.net.dataCenter.online&&!inf.net.dataCenter.fault,nodes:Object.values(inf.net.nodes).map(n=>`${n.district}:${n.status}`)}};
    if(orgId==='puerto')return this.queryPortManifest(actor);
    if(orgId==='municipio')return {ok:true,org:org.n,data:{lots:S.city&&S.city.lots?Object.keys(S.city.lots).length:0,reports:this.ensure().reports.length}};
    if(orgId==='policia')return {ok:true,org:org.n,data:{wanted:S.wanted||0,charges:(S.charges||[]).length,fines:S.fines||0}};
    if(orgId==='salud')return {ok:true,org:org.n,data:{medStock:inf?inf.resources.medicamentos.stock:0,clinics:['Clínica Consorcio Cero','Clínica Comunitaria Lomas','Farmacia del Malecón','Botica Doña Milagros']}};
    if(orgId==='comunitario')return {ok:true,org:org.n,data:{activeProblems:typeof EXP_LIFE!=='undefined'?EXP_LIFE.getActiveProblems().length:0,reports:this.ensure().reports.length}};
    return {ok:true,org:org.n,data:{}};
  },

  // --- Circulación Social de Información (Confirmada / Rumor / Opinión / Noticia Falsa) ---
  publishItem(kind,topic,text,district){
    const ig=this.ensure();
    const item={
      id:`inf_${ig.nextSeq++}`,
      kind:kind||'confirmada', // confirmada | rumor | opinion | noticia_falsa
      topic:topic||'general',
      text,district:district||'barrio',day:S.d||1
    };
    ig.feed.unshift(item);
    ig.feed=ig.feed.slice(0,30);
    return item;
  },

  spreadToNpc(itemId,npcName){
    const ig=this.ensure();
    const item=ig.feed.find(i=>i.id===itemId);
    if(!item)return false;
    ig.npcHeard[npcName]=ig.npcHeard[npcName]||[];
    if(!ig.npcHeard[npcName].includes(itemId)){
      ig.npcHeard[npcName].push(itemId);
      if(typeof NPC_MIND!=='undefined'){
        const m=NPC_MIND.getMind(npcName);
        NPC_MIND.learnFact(m,item.topic,`[${item.kind}] ${item.text}`,{itemId});
      }
    }
    return true;
  },

  npcKnowsItem(npcName,itemId){
    const ig=this.ensure();
    return Array.isArray(ig.npcHeard[npcName])&&ig.npcHeard[npcName].includes(itemId);
  },

  // --- Vista Pública Ciudadana (SIN datos internos del motor ni inventarios privados!) ---
  getPublicCitizenFeed(){
    const ig=this.ensure();
    const advisories=[];
    if(typeof INFRA!=='undefined'){
      const inf=INFRA.ensure();
      // Solo avisos públicos generales por zona — nunca kW internos, saldos de empresas ni stocks privados!
      for(const d of INFRA.DIST_IDS){
        const dn=(typeof DINFO!=='undefined'&&DINFO[d]&&DINFO[d].n)||d;
        const sub=inf.power.substations[d];
        if(sub&&sub.status!=='ok')advisories.push({kind:'confirmada',cat:'electricidad',text:`⚡ Aviso público CEROENERGÍA: interrupción del servicio eléctrico reportada en ${dn}.`});
        const wat=inf.water.reservoirs[d];
        if(wat&&wat.pressure<30)advisories.push({kind:'confirmada',cat:'agua',text:`💧 Comunicado CEROAGUA: baja presión o corte temporal de agua en ${dn}.`});
        const net=inf.net.nodes[d];
        if(net&&net.status==='caido')advisories.push({kind:'confirmada',cat:'internet',text:`📡 Aviso CERORED: fallas de conectividad en ${dn}.`});
      }
      if(inf.port.delayedDays>0){
        advisories.push({kind:'confirmada',cat:'puerto',text:'🚢 Comunicado Portuario: se registran demoras en la llegada de embarques esta semana.'});
      }
    }
    return {
      advisories,
      publicFeed:ig.feed.slice(0,10),
      authorizedOrgs:Object.keys(ig.playerRoles)
    };
  },

  faultPresent(kind,district){
    if(typeof INFRA==='undefined')return false;
    const inf=INFRA.ensure();
    if(kind==='electricidad'){
      const sub=inf.power?.substations?.[district];
      return !!(inf.power?.thermo?.fault||sub&&(sub.status!=='ok'||sub.health<40));
    }
    if(kind==='agua'){
      const r=inf.water?.reservoirs?.[district];
      return !!(inf.water?.plant?.fault||r&&(r.leak||r.contaminated||r.pressure<30));
    }
    if(kind==='internet'){
      const node=inf.net?.nodes?.[district];
      return !!(inf.net?.dataCenter?.fault||node&&(node.status!=='activo'||node.health<40));
    }
    return false;
  },

  reportPublicFault(kind,distId,reporter='Jugador'){
    const ig=this.ensure();
    const org={electricidad:'ceroenergia',agua:'ceroagua',internet:'cerored'}[kind];
    if(!org)return {ok:false,msg:'Tipo de avería desconocido.'};
    const district=distId||'barrio';
    const active=ig.reports.find(r=>r.kind===kind&&r.district===district&&r.reporter===reporter&&r.status==='recibido');
    if(active)return {ok:true,duplicate:true,report:active,msg:`Tu aviso #${active.id} ya está en revisión; no se abrió otra orden.`};
    const rep={id:`rep_${ig.nextSeq++}`,kind,org,district,reporter,day:S.d||1,status:'recibido'};
    ig.reports.unshift(rep);
    const pending=ig.workOrders.find(w=>w.org===org&&w.kind===kind&&w.district===district&&w.status==='pendiente');
    if(!pending)ig.workOrders.unshift({
      id:`wo_${ig.nextSeq++}`,org,kind,assignedTo:org==='ceroenergia'?'Ing. Valdés':'Técnico de Turno',
      district,title:`Verificar aviso ciudadano (${kind}) en ${DINFO[district]?.n||district}`,status:'pendiente',day:S.d||1
    });
    return {ok:true,report:rep,msg:`📞 Aviso #${rep.id} recibido por ${this.ORGS[org].n}. La cuadrilla verificará la avería.`};
  },

  dailyTick(){
    const ig=this.ensure();
    if(typeof INFRA==='undefined')return;
    const inf=INFRA.ensure();
    const groups={};
    ig.reports.filter(r=>r.status==='recibido'&&(S.d||1)>r.day).forEach(r=>{
      const key=`${r.kind}:${r.district}`;
      (groups[key]||(groups[key]=[])).push(r);
    });
    Object.values(groups).forEach(group=>{
      const {org,district}=group[0];
      const orders=ig.workOrders.filter(w=>w.org===org&&w.kind===group[0].kind&&w.district===district&&w.status==='pendiente');
      if(!this.faultPresent(group[0].kind,district)){
        group.forEach(r=>r.status='no_confirmado');
        orders.forEach(w=>w.status='cancelada');
        return;
      }
      const globalFault=org==='ceroenergia'&&inf.power.thermo.fault&&inf.power.substations[district]?.status==='ok'
        ||org==='ceroagua'&&inf.water.plant.fault&&!inf.water.reservoirs[district]?.leak
        ||org==='cerored'&&inf.net.dataCenter.fault&&inf.net.nodes[district]?.status==='activo';
      if(globalFault){
        group.forEach(r=>r.status='escalado');
        orders.forEach(w=>w.status='derivada');
        return;
      }
      const company=inf.companies[org];
      if(group.length>=3&&company&&company.budget>=120){company.budget-=120;company.employees+=1;}
      if(org==='ceroenergia'){
        const sub=inf.power.substations[district];
        if(sub){sub.status='ok';sub.health=Math.max(75,sub.health);sub.outageReason='';}
      }else if(org==='ceroagua'){
        const reservoir=inf.water.reservoirs[district];
        if(reservoir){reservoir.leak=0;reservoir.pressure=Math.max(55,reservoir.pressure);}
      }else if(org==='cerored'){
        const node=inf.net.nodes[district];
        if(node){node.health=Math.max(80,node.health);node.status='activo';}
      }
      group.forEach(r=>r.status='resuelto');
      orders.forEach(w=>w.status='completada');
      this.publishItem('confirmada','servicios',`${this.ORGS[org]?.n||org} respondió a ${group.length} reportes y reforzó el servicio en ${district}.`,district);
    });
    const people=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .filter(n=>n&&n.n&&n.t!=='dog'&&!n.dead);
    ig.feed.filter(item=>item.day<=(S.d||1)&&(S.d||1)-item.day<=7&&item.lastBroadcastDay!==(S.d||1))
      .slice(0,3).forEach(item=>{
        const local=people.filter(n=>typeof distAt!=='function'||distAt(n.x||0,n.z||0)===item.district);
        const pool=local.length?local:people;
        const target=pool.find(n=>!this.npcKnowsItem(n.n,item.id));
        if(target)this.spreadToNpc(item.id,target.n);
        item.lastBroadcastDay=S.d||1;
      });
  },

  // --- Interfaz Ciudadana del Teléfono CERO-TEL (reemplaza el panel administrativo omnisciente) ---
  openCitizenServicesApp(){
    const ig=this.ensure();
    if(cur&&cur.phone&&!usePhoneContent('services:public',6)){
      show({n:'🏛️ Servicios Públicos · Sin Conexión',phone:1,o:()=>[['← Pantalla de Inicio',()=>{menu('home');return ''}]]},'📵 Consultar avisos y cobertura pública requiere 6 MB y conexión.');
      return;
    }
    const pub=this.getPublicCitizenFeed();
    const curD=typeof pl!=='undefined'&&typeof distAt==='function'?distAt(pl.x,pl.z):'barrio';
    const dn=(typeof DINFO!=='undefined'&&DINFO[curD]&&DINFO[curD].n)||curD;
    const serviceStatus=typeof NPC_SERVICES!=='undefined'?NPC_SERVICES.publicStatus():null;
    const electricianAccess=typeof NPC_SERVICES!=='undefined'?NPC_SERVICES.playerEligibility():{ok:false,reason:'Formación técnica no disponible.'};
    const hasElectricianRole=!!ig.playerRoles.ceroenergia;
    const html=`<div class="card"><h4><span>🏛️ Servicios Ciudadanos · ${esc(dn)}</span><span>Público</span></h4>`
      +(pub.advisories.length
        ?pub.advisories.map(a=>`<div style="font-size:11px;padding:3px 0;border-bottom:1px solid var(--bd)">${esc(a.text)}</div>`).join('')
        :'<div style="font-size:11.5px;color:var(--mut)">🟢 Sin avisos públicos de interrupción en este momento.</div>')
      +`</div><div class="card"><h4><span>📰 Boletines y Rumores Públicos</span><span>${pub.publicFeed.length}</span></h4>`
      +pub.publicFeed.slice(0,5).map(f=>`<div style="font-size:11px;padding:2px 0;border-bottom:1px solid var(--bd)"><b>[${esc(f.kind.toUpperCase())}]</b> ${esc(f.text)}</div>`).join('')
      +`</div>`
      +(serviceStatus?`<div class="card"><h4>👷 Cobertura y Turnos de Servicios</h4><div style="font-size:11.5px">🚛 Aseo Urbano: ${esc(serviceStatus.garbage)}<br>⚡ CEROENERGÍA: ${esc(serviceStatus.electrical)}</div><div style="font-size:10.5px;color:var(--mut);margin-top:4px">${hasElectricianRole?'Tienes acreditación de técnico de campo.':electricianAccess.ok?'Tu perfil ya cumple los requisitos para postular a la cuadrilla eléctrica.':'Estudia Electricidad y Redes o demuestra práctica HUELLA para calificar a trabajos técnicos.'}</div></div>`:'');
    const ops=[
      [`⚡ Reportar avería eléctrica en ${dn}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se envió el reporte.';toast(this.reportPublicFault('electricidad',curD).msg);this.openCitizenServicesApp();return ''}],
      [`💧 Reportar fuga / falta de agua en ${dn}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se envió el reporte.';toast(this.reportPublicFault('agua',curD).msg);this.openCitizenServicesApp();return ''}],
      [`📡 Reportar falla de internet en ${dn}`,()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se envió el reporte.';toast(this.reportPublicFault('internet',curD).msg);this.openCitizenServicesApp();return ''}]
    ];
    if(!hasElectricianRole&&electricianAccess.ok){
      ops.push(['⚡ Postular a técnico de campo CEROENERGÍA',()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se envió la postulación.';toast(NPC_SERVICES.applyPlayerElectricianRole());this.openCitizenServicesApp();return ''}]);
    }
    // Si el jugador tiene empleo o autorización en alguna institución, puede abrir SU terminal autorizada
    Object.keys(ig.playerRoles).forEach(orgId=>{
      const org=this.ORGS[orgId];
      if(org)ops.push([`🔐 Terminal Autorizada: ${org.n} (${ig.playerRoles[orgId].role})`,()=>{if(cur&&cur.phone&&!usePhoneContent(`services:terminal:${orgId}`,6))return '📵 Sin datos o conexión (se requieren 6 MB): no se abrió la terminal.';this.openTerminalDlg(orgId);return ''}]);
    });
    if(S.biz&&S.biz.type){
      ops.push(['🏪 Consultar Inventario Privado de Tu Negocio',()=>{if(cur&&cur.phone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se consultó el inventario.';const r=this.queryShopInventory('Jugador','mybiz');toast(`Tu negocio: stock ${r.stock}, caja $${r.cash}`);return ''}]);
    }
    const actions=`<div class="id-section-title">Reportar un problema</div><div class="service-report-actions">${ops.slice(0,3).map((op,i)=>`<button type="button" onclick="phoneRunAction(${i})">${esc(op[0])}</button>`).join('')}</div>`
      +(ops.length>3?`<div class="id-section-title">Tus accesos</div><div class="web-links">${ops.slice(3).map((op,i)=>`<button type="button" onclick="phoneRunAction(${i+3})">${esc(op[0])}<span>›</span></button>`).join('')}</div>`:'');
    show({n:'Servicios',phone:1,phoneInline:1,o:()=>ops},'Avisos y reportes ciudadanos.',html+actions);
  },

  openTerminalDlg(orgId){
    const res=this.queryOrgTerminal('Jugador',orgId);
    if(!res.ok){
      show({n:`🔒 Terminal ${this.ORGS[orgId]?.n||orgId}`,o:()=>[['← Cerrar',()=>{closeDlg();return ''}]]},res.msg);
      return;
    }
    const body=`TERMINAL INSTITUCIONAL AUTORIZADA · ${res.org}\nDatos operativos reales:\n${JSON.stringify(res.data,null,2)}`;
    const ops=[
      ...(typeof INFRA!=='undefined'&&['ceroenergia','ceroagua','cerored','puerto'].includes(orgId)?[['🌐 Abrir Consola Operativa Completa',()=>{INFRA.openInfraApp(orgId==='puerto'?'puerto':'resumen');return ''}]]:[]),
      ['← Cerrar Terminal',()=>{closeDlg();return ''},'cls']
    ];
    show({n:`💻 Terminal · ${res.org}`,o:()=>ops},body);
  },

  init(){
    if(this._inited)return;
    this._inited=true;
    this.ensure();
  }
};

INFO_GOV.init();
