// ISLA CERO — 14: Crafteo (Cocina, Herramientas, Mods Vehiculares, Armas CQC), Transporte Público y Vicios (Alcohol/Vape/Cigarrillos)
Object.assign(ITEMS,{
  // Ingredientes de cocina criolla
  platano:{n:'Plátanos verdes',c:4,w:.4,ing:1,d:'Ingrediente criollo para mangú o sancocho'},
  arroz:{n:'Arroz y habichuelas',c:5,w:.5,ing:1,d:'Base de la Bandera Dominicana'},
  pollo:{n:'Pollo fresco',c:8,w:.6,ing:1,d:'Proteína para cocinar platos calientes'},
  salami:{n:'Salami criollo',c:6,w:.3,ing:1,d:'Para mangú con los tres golpes'},
  huevo:{n:'Huevos frescos',c:5,w:.3,ing:1,d:'Para desayunos y mangú completo'},
  // Piezas de crafteo mecánico/eléctrico/armas
  chatarra:{n:'Chatarra metálica',c:6,w:.7,part:1,d:'Pieza para craftear herramientas, mods y armas'},
  cable_cobre:{n:'Cable de cobre',c:8,w:.3,part:1,d:'Para electrónica, alarmas y powerbanks'},
  bateria_celda:{n:'Celda de litio',c:12,w:.3,part:1,d:'Para craftear powerbank o alarma casera'},
  tubo_metal:{n:'Tubo metálico',c:14,w:1.2,part:1,d:'Para defensas vehiculares, turbo o armas básicas'},
  // Platos crafteados
  mangu_3golpes:{n:'Mangú con los 3 Golpes',c:18,w:.6,food:1,h:75,e:22,perish:1,d:'+75 hambre, +22 energía (casero)'},
  bandera_rd:{n:'La Bandera (Arroz/Pollo)',c:20,w:.7,food:1,h:80,e:18,perish:1,d:'+80 hambre, +18 energía (casero)'},
  sancocho:{n:'Sancocho Criollo',c:26,w:.8,food:1,h:95,e:30,perish:1,d:'+95 hambre, +30 energía (casero)'},
  // Armas básicas CQC
  tubo_arma:{n:'Tubo de hierro (CQC +6)',c:20,w:1.3,weap:1,dmg:6,d:'Arma contundente básica (+6 daño CQC)'},
  palo_clavos:{n:'Bate reforzado (CQC +8)',c:26,w:1.4,weap:1,dmg:8,d:'Arma casera fuerte (+8 daño CQC)'},
  navaja:{n:'Navaja improvisada (CQC +10)',c:30,w:.3,weap:1,dmg:10,ill:1,d:'+10 daño CQC (ilegal en retenes)'},
  // Alcohol, Cigarrillos y Vape
  cerveza:{n:'🍺 Cerveza Fría',c:8,w:.5,vice:'alc',drunk:28,dep:8,e:14,hp:0,d:'Sube ánimo (+14 energía), emborracha y genera hábito'},
  ron:{n:'🥃 Trago / Botella de Ron',c:14,w:.7,vice:'alc',drunk:48,dep:14,e:22,hp:-2,d:'Fuerte (+22 energía), alta borrachera y dependencia'},
  cigarrillo:{n:'🚬 Cajetilla Cigarrillos',c:11,w:.2,vice:'nic',drunk:0,dep:10,e:15,hp:-4,d:'Calma ansiedad (+15 energía), crea dependencia a nicotina'},
  vape:{n:'💨 Vape Desechable',c:18,w:.2,vice:'nic',drunk:0,dep:14,e:18,hp:-2,d:'Calma ansiedad (+18 energía), alta dependencia a nicotina'}
});

const CRAFT_RECIPES=[
  // Cocina
  {id:'c_mangu',cat:'cook',n:'🍳 Mangú con los 3 Golpes',req:['platano','salami','huevo'],out:'mangu_3golpes',trade:'coc',learnAt:1,d:'Cocina un desayuno dominicano completo (+75 hambre, +22 energía).'},
  {id:'c_bandera',cat:'cook',n:'🍛 La Bandera Dominicana',req:['arroz','pollo'],out:'bandera_rd',trade:'coc',learnAt:10,d:'Arroz, habichuela y pollo guisado (+80 hambre, +18 energía).'},
  {id:'c_sancocho',cat:'cook',n:'🍲 Sancocho Criollo',req:['platano','pollo','arroz'],out:'sancocho',trade:'coc',learnAt:20,d:'Restaura casi toda el hambre y energía (+95 hambre, +30 energía).'},
  // Herramientas
  {id:'t_dest',cat:'tool',n:'🔧 Destornillador artesanal',req:['chatarra','cable_cobre'],out:'destornillador',trade:'elec',learnAt:10,d:'Herramienta aislada para cajas eléctricas y cerraduras.'},
  {id:'t_ganz',cat:'tool',n:'🗝️ Ganzúa artesanal',req:['chatarra','chatarra'],out:'ganzua',trade:'mec',learnAt:10,d:'Para forzar cerraduras nocturnas y hurtos en sigilo.'},
  {id:'t_pbank',cat:'tool',n:'🔋 Powerbank casero',req:['bateria_celda','cable_cobre'],out:'powerbank',trade:'elec',learnAt:20,d:'Recarga +65% de batería a tu CERO-TEL.'},
  {id:'t_emisores',cat:'tool',n:'⚡ Kit de calibración de emisores',req:['bateria_celda','cable_cobre','chatarra'],out:'parche',trade:'elec',learnAt:20,d:'Restaura 50% del sistema de levitación de una moto o carro.'},
  // Mods de vehículos
  {id:'v_turbo',cat:'veh',n:'🔥 Turbo Artesanal (+25% vel.)',req:['tubo_metal','chatarra','cable_cobre'],vehMod:'turbo',trade:'mec',learnAt:20,d:'Instala turbo casero en tu moto o carro.'},
  {id:'v_alarm',cat:'veh',n:'🚨 Alarma Antirrobo Casera',req:['bateria_celda','cable_cobre'],vehMod:'alarm',trade:'elec',learnAt:35,d:'Protege tu vehículo de robos nocturnos.'},
  {id:'v_armor',cat:'veh',n:'🛡️ Defensa Reforzada (-35% daño)',req:['tubo_metal','chatarra'],vehMod:'armor',trade:'mec',learnAt:35,d:'Refuerza el motor/chasis contra choques.'},
  {id:'v_hovercore',cat:'veh',n:'⚡ Núcleo de levitación reforzado',req:['bateria_celda','cable_cobre','tubo_metal'],vehMod:'hoverCore',trade:'elec',learnAt:45,d:'Reduce 35% el desgaste de los emisores.'},
  // Armas básicas CQC
  {id:'w_tubo',cat:'weap',n:'🏏 Tubo de hierro (CQC +6)',req:['tubo_metal','cinta_aislante'],out:'tubo_arma',trade:'mec',learnAt:20,d:'Arma básica cuerpo a cuerpo (+6 daño).'},
  {id:'w_palo',cat:'weap',n:'🏏 Bate reforzado (CQC +8)',req:['chatarra','tubo_metal'],out:'palo_clavos',trade:'mec',learnAt:35,d:'Arma contundente de alto impacto (+8 daño).'},
  {id:'w_navaja',cat:'weap',n:'🔪 Navaja improvisada (CQC +10)',req:['chatarra','cinta_aislante'],out:'navaja',trade:'mec',learnAt:50,d:'Arma ocultable (+10 daño · ilegal ante policía).'}
];

function knownCraftRecipes(){
  const trades=S.huella&&S.huella.trades||{};
  return CRAFT_RECIPES.filter(rec=>(trades[rec.trade]||0)>=rec.learnAt);
}
function notifyCraftRecipesLearned(trade,previous,current){
  const learned=CRAFT_RECIPES.filter(rec=>rec.trade===trade&&rec.learnAt>previous&&rec.learnAt<=current);
  if(!learned.length)return;
  const names=learned.map(rec=>rec.n).join(', ');
  if(typeof HUELLA!=='undefined')HUELLA.record(`Aprendiste recetas: ${names}`);
  toast(`📖 Nueva receta aprendida: ${names}`);
  save();
}
function hasReqs(req){const cnt={};req.forEach(r=>cnt[r]=(cnt[r]||0)+1);return Object.entries(cnt).every(([k,n])=>S.inv.filter(x=>x===k).length>=n)}
function consumeReqs(req){req.forEach(r=>{const i=S.inv.indexOf(r);if(i>=0)S.inv.splice(i,1)})}
function craftItem(id,stationType){
  const rec=CRAFT_RECIPES.find(r=>r.id===id);if(!rec)return 'Receta inválida.';
  if(!knownCraftRecipes().some(known=>known.id===id))return 'Aún no conoces esta receta. Practica el oficio relacionado para aprenderla.';
  const stInfo=typeof PHYS!=='undefined'?PHYS.recipeStationInfo(rec):{station:'mesa_trabajo',label:'Mesa de Trabajo',where:'tu vivienda o taller'};
  const stOk=typeof PHYS!=='undefined'?PHYS.stationSupports(stationType,stInfo.station):!!stationType&&stationType!=='phone';
  if(!stOk){
    return `🔒 No puedes fabricar ni cocinar desde el teléfono o en medio de la calle. Esta receta requiere: ${stInfo.label} (encuéntrala en ${stInfo.where}).`;
  }
  if(rec.cat==='cook'){
    const hasExpired=rec.req.some(r=>S.foodFresh&&S.foodFresh[r]===0);
    if(hasExpired)return '⚠️ Uno de los ingredientes está VENCIDO y no sirve para cocinar una receta fresca.';
  }
  if(!hasReqs(rec.req))return 'Te faltan ingredientes/piezas: '+rec.req.map(r=>(ITEMS[r]||{n:r}).n).join(' + ')+'.';
  if(rec.vehMod){
    const vk=S.car?'car':S.moto?'moto':null;
    if(!vk)return 'Necesitas tener una moto o carro propio para instalar esta modificación.';
    if(S.vs[vk][rec.vehMod])return `Tu ${vk==='car'?'carro':'moto'} ya tiene esa modificación instalada.`;
    consumeReqs(rec.req);S.vs[vk][rec.vehMod]=1;S.e=Math.max(0,S.e-10);
    if(typeof HUELLA!=='undefined')HUELLA.practice(rec.trade,'craft_'+rec.id,{diff:2,tool:1});
    if(typeof anm==='function')anm(pl,'hammer',2.0);
    adv(25,'work');return `🚗 ¡Modificación instalada en taller: ${rec.n} en tu ${vk==='car'?'carro':'moto'}!`;
  }
  consumeReqs(rec.req);S.inv.push(rec.out);if(ITEMS[rec.out]&&ITEMS[rec.out].perish)S.foodFresh[rec.out]=100;
  S.e=Math.max(0,S.e-6);if(typeof HUELLA!=='undefined')HUELLA.practice(rec.trade,'craft_'+rec.id,{diff:2,tool:1});
  if(typeof anm==='function')anm(pl,rec.cat==='cook'?'wave':'hammer',1.6);
  adv(15,'work');return rec.cat==='cook'?`🍳 ¡Cocinaste ${ITEMS[rec.out].n} en la estufa!`:`🛠️ ¡Fabricaste ${ITEMS[rec.out].n} en la estación física!`;
}
function phoneRecipeCategory(cat){const prev=typeof capturePhoneView==='function'?capturePhoneView():null;if(prev)phoneHistory.push(prev);craftDlg(cat,'phone')}
function craftDlg(cat,stationType){
  const c=cat||'cook',st=stationType||'phone',readOnly=(st==='phone');
  const tabs=[['cook','🍳 Cocina'],['tool','🔧 Herramientas'],['veh','🚗 Mods Vehículo'],['weap','🏏 Armas CQC']];
  const known=knownCraftRecipes();
  const recipeInfo=rec=>typeof PHYS!=='undefined'?PHYS.recipeStationInfo(rec):{station:'mesa_trabajo',label:'Mesa de Trabajo'};
  const stationRecipes=readOnly?known:known.filter(rec=>typeof PHYS==='undefined'||PHYS.stationSupports(st,recipeInfo(rec).station));
  const recs=stationRecipes.filter(r=>r.cat===c);
  const availableTabs=tabs.filter(([key])=>stationRecipes.some(rec=>rec.cat===key));
  const stLabel={phone:'📱 Consulta de Planos (solo lectura)',cocina:'🍳 Estufa / Cocina Física',mesa_trabajo:'🛠️ Mesa de Trabajo',taller_mecanico:'🔧 Taller Mecánico',banco_reparacion:'🔨 Banco de Reparación'}[st]||st;
  const categoryLabel=(tabs.find(t=>t[0]===c)||['','Recetario'])[1];
  const learnTip=c==='cook'?'Practica cocinando en casa o trabajando en una panadería para aprender nuevas recetas.':'Gana experiencia en Mecánica o Electricidad trabajando y usando sus estaciones.';
  const emptyText=readOnly
    ?(known.length?'Aún no has aprendido recetas de esta categoría.':'Aún no conoces recetas. Aprende jugando al practicar Cocina, Mecánica o Electricidad.')
    :`Todavía no conoces recetas para esta estación. ${learnTip}`;
  const body=readOnly
    ?`RECETARIO CERO-TEL · ${known.length}/${CRAFT_RECIPES.length} recetas aprendidas\n${recs.length?recs.map(r=>`${r.n}\n  Requiere: ${r.req.map(x=>(ITEMS[x]||{n:x}).n).join(' + ')}`).join('\n\n'):emptyText}`
    :`${stLabel} · ${categoryLabel}\n${recs.length?recs.map(r=>`${hasReqs(r.req)?'✅':'⬜'} ${r.n}\n  Requiere: ${r.req.map(x=>(ITEMS[x]||{n:x}).n).join(' + ')}`).join('\n\n'):emptyText}`;
  const recipeRows=recs.map(r=>{
    const info=recipeInfo(r);
    return `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${readOnly?'📖':hasReqs(r.req)?'✅':'⬜'} ${esc(r.n)}</b><div style="font-size:11px;color:var(--mut)">${esc(r.d)}<br>Piezas: ${esc(r.req.map(x=>(ITEMS[x]||{n:x}).n).join(' + '))} · Estación: <b>${esc(info.label)}</b></div></div>`;
  }).join('');
  const html=(readOnly?`<div class="recipe-hero"><small>RECETARIO PERSONAL</small><strong>${known.length} recetas aprendidas</strong><span>Ingredientes y estaciones para crear en persona.</span></div><div class="recipe-tabs">${tabs.map(([key,label])=>`<button type="button" class="${key===c?'on':''}" onclick="phoneRecipeCategory('${key}')">${label}</button>`).join('')}</div>`:'')
    +`<div class="card"><h4><span>${readOnly?esc(categoryLabel):esc(stLabel)}</span><span>${readOnly?`${recs.length} recetas`:`${S.inv.length}/${invCap()} esp`}</span></h4>`
    +(readOnly?`<div style="font-size:11px;color:var(--mut);margin-bottom:6px">Las recetas se desbloquean con experiencia real; aquí consultas ingredientes y estación, pero solo fabricas en persona.</div>`:'')
    +(recs.length?recipeRows:`<div style="font-size:11.5px;color:var(--mut)">${esc(emptyText)}${readOnly?`<br><b>${esc(learnTip)}</b>`:''}</div>`)
    +`</div>`;
  show({n:readOnly?'Recetas':'🛠️ Estación Física de Fabricación',phone:readOnly?1:0,o:()=>[
    ...(!readOnly?recs.map(r=>[`${hasReqs(r.req)?'🛠️ Fabricar aquí: ':'🔒 Faltan piezas: '}${r.n}`,()=>{toast(craftItem(r.id,st));craftDlg(c,st);return ''}]):[]),
    ...(!readOnly&&st!=='cocina'?[['♻️ Desarmar objetos en chatarra / piezas',()=>{dismantleDlg(()=>craftDlg(c,st));return ''}]]:[]),
    ...(!readOnly?availableTabs.filter(t=>t[0]!==c).map(t=>[`Cambiar a ${t[1]}`,()=>{craftDlg(t[0],st);return ''},'cat']):[]),
    ...(!readOnly?[['← Salir de la estación',()=>{closeDlg();return ''},'cls']]:[])
  ]},body,html);
}

const SCRAP_YIELDS={
  destornillador:['chatarra'],
  alicate:['chatarra'],
  llave_inglesa:['chatarra','chatarra'],
  sierra:['chatarra','chatarra'],
  candado:['chatarra'],
  ganzua:['chatarra'],
  parche:['chatarra','cable_cobre'],
  linterna:['chatarra','bateria_celda'],
  powerbank:['bateria_celda','cable_cobre'],
  multimetro:['cable_cobre','bateria_celda'],
  soldador:['chatarra','cable_cobre'],
  taladro:['chatarra','bateria_celda'],
  laptop:['bateria_celda','cable_cobre','chatarra'],
  celular:['bateria_celda','cable_cobre'],
  tablet:['bateria_celda','cable_cobre','chatarra'],
  reloj:['chatarra'],
  tubo_arma:['tubo_metal'],
  palo_clavos:['tubo_metal','chatarra'],
  navaja:['chatarra'],
  pilas:['bateria_celda'],
  paraguas:['chatarra']
};
function scrapYieldForItem(id){
  if(SCRAP_YIELDS[id])return [...SCRAP_YIELDS[id]];
  const it=ITEMS[id];
  if(!it||it.part||it.food||it.medicine||it.container||it.vice||it.ing)return [];
  if(it.tool||it.weap)return ['chatarra'];
  return [];
}
function dismantleItemToScrap(invIndex){
  const id=S.inv[invIndex];
  if(!id||!ITEMS[id])return 'No se encontró ese objeto en tu inventario.';
  const yields=scrapYieldForItem(id);
  if(!yields.length)return `${ITEMS[id].n} no se puede desarmar en piezas útiles.`;
  const extraSlots=Math.max(0,yields.length-1);
  if(typeof invCap==='function'&&S.inv.length+extraSlots>invCap())return `Necesitas ${extraSlots} espacio(s) libre(s) en la mochila para desarmar ${ITEMS[id].n}.`;
  const removed=S.inv.splice(invIndex,1)[0];
  if(S.weapon===removed&&!S.inv.includes(removed))S.weapon='';
  const gained=[];
  yields.forEach(partId=>{
    if(ITEMS[partId]){S.inv.push(partId);gained.push(ITEMS[partId].n)}
  });
  if(typeof HUELLA!=='undefined')HUELLA.practice('mec','desarmar_chatarra',{diff:1});
  if(typeof save==='function')save();
  return `♻️ Desarmaste ${ITEMS[removed].n} y obtuviste: ${gained.join(' + ')}.`;
}
function dismantleDlg(backFn,notice=''){
  const buildOps=()=>{
    const items=S.inv.map((id,idx)=>({id,idx,it:ITEMS[id],yields:scrapYieldForItem(id)})).filter(x=>x.it&&x.yields.length);
    const ops=items.map(x=>[`♻️ Desarmar ${x.it.n} → ${x.yields.map(y=>(ITEMS[y]||{n:y}).n).join(' + ')}`,()=>{const res=dismantleItemToScrap(x.idx);toast(res);dismantleDlg(backFn,res);return ''}]);
    if(typeof backFn==='function')ops.push(['← Volver',()=>{backFn();return ''},'cls']);
    return ops;
  };
  if(typeof showStorefront==='function'){
    const ops=buildOps();
    const emptyNote=ops.length<=1?'<div class="card" style="color:var(--mut);font-size:12px">No tienes herramientas, electrónica ni piezas metálicas desarmables en tu mochila.</div>':'';
    showStorefront('Desarmar en Chatarra y Piezas','Convierte herramientas, electrónica o piezas metálicas en chatarra, cobre o celdas.',buildOps,'servicios',notice,null,'',emptyNote);
    return;
  }
  const items=S.inv.map((id,idx)=>({id,idx,it:ITEMS[id],yields:scrapYieldForItem(id)})).filter(x=>x.it&&x.yields.length);
  const body=items.length
    ?`DESARME Y CHATARRA\nElige un objeto de tu mochila para convertirlo en chatarra y piezas de crafteo.`
    :'No tienes herramientas, electrónica ni piezas metálicas desarmables en tu mochila.';
  const html=`<div class="card"><h4><span>♻️ Desarmar en Chatarra y Piezas</span><span>${S.inv.length}/${invCap()} esp</span></h4>`
    +(items.length
      ?items.map(x=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd)"><b>${esc(x.it.n)}</b> → <span style="color:var(--ok)">${esc(x.yields.map(y=>(ITEMS[y]||{n:y}).n).join(' + '))}</span></div>`).join('')
      :'<span style="color:var(--mut)">Lleva herramientas, electrónica o piezas metálicas para recuperar chatarra, cobre o celdas.</span>')
    +`</div>`;
  show({n:'♻️ Desarmar en Chatarra',o:buildOps},body,html);
}
function scavengeScrap(placeKey,placeName){
  const key='scrap_'+placeKey;
  if(S.st[key]===S.d)return `Ya revisaste los restos metálicos de ${placeName} hoy. Vuelve mañana.`;
  if((S.e||0)<10)return 'Estás demasiado cansado para buscar chatarra.';
  const partId=(S.huella&&S.huella.trades&&(S.huella.trades.elec||0)>=15&&Math.random()<.35)?'cable_cobre':'chatarra';
  const err=typeof addItem==='function'?addItem(partId):'';
  if(err)return err;
  S.st[key]=S.d;
  S.e=Math.max(0,(S.e||0)-8);
  if(typeof adv==='function')adv(20,'work');
  if(typeof HUELLA!=='undefined')HUELLA.practice('mec','buscar_chatarra',{diff:1});
  if(typeof save==='function')save();
  return `🔩 Recuperaste ${ITEMS[partId].n} entre los restos de ${placeName}.`;
}

// ---------- Transporte Público (Guagua, Concho y Motoconcho) ----------
const TRANSIT_STOPS=[
  {id:'barrio',n:'Barrio Sur (Parada Principal)',x:6,z:7.5},
  {id:'ciudad',n:'Distrito Central (Cero-Metro)',x:-5.5,z:-66},
  {id:'puerto',n:'Zona Industrial (Muelle)',x:68,z:-5.5},
  {id:'playa',n:'Costa Dorada (Malecón)',x:84,z:-56},
  {id:'lomas_oeste',n:'Lomas del Oeste (Supermercado)',x:-72,z:-6.2},
  {id:'valle_verde',n:'Valle Verde (Finca Don Tobías)',x:-72,z:-60.5},
  {id:'centro_norte',n:'Parque Logístico Norte (Terminal)',x:-12,z:-136.5},
  {id:'bahia_norte',n:'Bahía Esmeralda (Eco-Resort)',x:64,z:-136.5},
  {id:'ensanche_sur',n:'Ensanche Sur (Plaza Central)',x:-12,z:76},
  {id:'parque_ind_sur',n:'Complejo Industrial Sur (CeroTex)',x:64,z:76}
];
function takeTransit(destId,mode){
  const st=TRANSIT_STOPS.find(s=>s.id===destId);if(!st)return 'Parada inválida.';
  const cfg={guagua:{cost:.5,mins:20,lb:'🚌 Guagua Pública'},concho:{cost:1,mins:12,lb:'🚗 Carro Público (Concho)'},moto:{cost:1.5,mins:7,lb:'🛵 Motoconcho'}}[mode];
  if(!cfg)return 'Transporte inválido.';
  const isExp=!['barrio','ciudad','puerto','playa'].includes(destId);
  const cost=cfg.cost+(isExp ? .5 : 0);
  const mins=cfg.mins+(isExp?6:0);
  if(S.m<cost)return `Necesitas $${cost} para tomar ${cfg.lb}.`;
  S.m-=cost;adv(mins);if(upFloor){upFloor=null;retPos=null}
  pl.x=st.x;pl.z=st.z;draw.cx=pl.x;draw.cz=pl.z;fadeA=1;curDist=destId;
  if(typeof WORLD_EXP!=='undefined')WORLD_EXP.streamRegions(pl.x,pl.z);
  closeDlg();toast(`${cfg.lb}: llegaste a ${st.n} (-$${cost}).`);return '';
}
function transitDlg(mode){
  const curD=distAt(pl.x,pl.z);
  const m=mode||'guagua';
  const cfg={guagua:{cost:.5,mins:20,lb:'🚌 Guagua'},concho:{cost:1,mins:12,lb:'🚗 Concho'},moto:{cost:1.5,mins:7,lb:'🛵 Motoconcho'}}[m];
  const dests=TRANSIT_STOPS.filter(s=>s.id!==curD);
  const body=`🚌 TRANSPORTE PÚBLICO REGIONAL DE ISLA CERO\nEstás en: ${(DINFO[curD]&&DINFO[curD].n)||curD} · Efectivo: $${S.m}\nModo actual: ${cfg.lb} ($${cfg.cost} núcleo / $${cfg.cost+.5} expansión)`;
  const html=`<div class="card"><h4><span>🚌 Red de Transporte Insular (10 Distritos)</span><span>💵 $${S.m}</span></h4><div style="font-size:11.5px;color:var(--mut)">Viaja entre el núcleo urbano y las 6 zonas de expansión en Guagua, Concho o Motoconcho.</div></div>`;
  show({n:'🚌 Transporte Público · Isla Cero',o:()=>[
    ...[['guagua','🚌 Modo Guagua ($0.50–$1)'],['concho','🚗 Modo Concho ($1–$1.50)'],['moto','🛵 Modo Motoconcho ($1.50–$2)']].filter(t=>t[0]!==m).map(t=>[t[1],()=>{transitDlg(t[0]);return ''},'cat']),
    ...dests.map(d=>{const isExp=!['barrio','ciudad','puerto','playa'].includes(d.id);return [`${cfg.lb} → ${d.n} ($${(cfg.cost+(isExp ? .5 : 0)).toFixed(2).replace(/0$/,'')} · ${cfg.mins+(isExp?6:0)}m)`,()=>takeTransit(d.id,m)]})
  ]},body,html);
}

// ---------- Sistema de Alcohol, Vape, Cigarrillos y Necesidad/Dependencia ----------
function useVice(id){
  const it=ITEMS[id];if(!it||!it.vice)return 'Objeto inválido.';
  const idx=S.inv.indexOf(id);if(idx<0)return `No tienes ${it.n} en tu inventario.`;
  S.inv.splice(idx,1);
  S.vices=S.vices||{drunk:0,nic:0,alc:0,craving:0};
  S.e=Math.min(100,S.e+(it.e||12));
  if(it.hp)S.hp=Math.max(10,S.hp+it.hp);
  S.vices.craving=0;
  if(it.vice==='alc'){
    S.vices.drunk=Math.min(100,(S.vices.drunk||0)+(it.drunk||25));
    S.vices.alc=Math.min(100,(S.vices.alc||0)+(it.dep||8));
    if(S.vices.drunk>=55&&typeof addMedicalAilment==='function'&&(!S.medical||!S.medical.ailments||!S.medical.ailments.intoxicacion_alcohol))addMedicalAilment('intoxicacion_alcohol',Math.min(85,S.vices.drunk),'consumo de alcohol');
    anm(pl,'drink',2.8);
    return `${it.n} consumido (+${it.e} energía). Nivel de alcohol: ${Math.round(S.vices.drunk)}%${S.vices.drunk>=40?' ⚠️ (no conduzcas borracho)':''}.`;
  }
  S.vices.nic=Math.min(100,(S.vices.nic||0)+(it.dep||10));
  anm(pl,'smoke',3.5);
  return `Usas ${it.n} (+${it.e} energía, calma el estrés). Dependencia nicotina: ${Math.round(S.vices.nic)}%.`;
}
let _viceMsgCd=0;
function viceTick(dm){
  if(!S.vices)S.vices={drunk:0,nic:0,alc:0,craving:0};
  const v=S.vices;
  if(v.drunk>0)v.drunk=Math.max(0,v.drunk-dm*.28);
  if(v.drunk>=70&&typeof addMedicalAilment==='function'&&(!S.medical||!S.medical.ailments||!S.medical.ailments.intoxicacion_alcohol))addMedicalAilment('intoxicacion_alcohol',Math.round(v.drunk),'ebriedad prolongada');
  const dep=Math.max(v.nic||0,v.alc||0);
  if(dep>=22){
    v.craving=Math.min(100,(v.craving||0)+dm*(dep/100)*.22);
    if(v.craving>=60){
      S.e=Math.max(0,S.e-dm*.025);
      if(tm>_viceMsgCd){_viceMsgCd=tm+22;shout(pl,v.nic>=v.alc?'Me hace falta un cigarrillo o vape...':'Qué ganas de tomarme una fría...',2.6)}
    }
  }else if(v.craving>0)v.craving=Math.max(0,v.craving-dm*.15);
}
function equipWeapon(id){
  if(id&&!S.inv.includes(id))return 'No tienes esa arma en el inventario.';
  S.weapon=id||'';
  return id?`🏏 Equipaste ${ITEMS[id].n} (+${ITEMS[id].dmg} daño CQC).`:'Guardaste tu arma (combate a puño limpio).';
}
function marketSuppliesDlg(kind){
  const list=kind==='food'?['platano','arroz','pollo','salami','huevo','cerveza','ron','cigarrillo','vape']:['chatarra','cable_cobre','bateria_celda','tubo_metal','cinta_aislante'];
  const title=kind==='food'?'🛒 Ingredientes, Bebidas y Tabaco/Vape':'🔩 Piezas de Crafteo y Materiales';
  showStorefront(title,`Productos para ${kind==='food'?'cocinar y consumir':'fabricar herramientas y mejoras'}. Las compras van a tu mochila.`,list.map(id=>[`Comprar ${ITEMS[id].n} — $${p(ITEMS[id].c)}`,()=>buyItem(id)]));
}
