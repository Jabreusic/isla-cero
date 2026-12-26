// ISLA CERO — 06: Tiempo/clima diario, diálogos, Teléfono CERO-TEL, controles, navegación y horarios
// ---------- Tiempo, eventos del barrio y simulación ----------
function ensureCeroBillLedger(){
  if(!Array.isArray(S.billItems))S.billItems=[];
  const due=Math.max(0,Number(S.bill)||0);
  let tracked=S.billItems.reduce((sum,item)=>sum+Math.max(0,Number(item.amount)||0),0);
  if(tracked<due){
    S.billItems.push({d:S.d||1,description:'Saldo anterior o cargos sin detalle',category:'ajuste',amount:due-tracked});
  }else if(tracked>due){
    let credit=tracked-due;
    for(const item of S.billItems){
      const applied=Math.min(credit,Math.max(0,Number(item.amount)||0));
      item.amount-=applied;credit-=applied;
      if(credit<=0)break;
    }
    S.billItems=S.billItems.filter(item=>item.amount>0);
  }
  return S.billItems;
}
function addCeroBillCharge(amount,description,category){
  const charge=Math.max(0,Math.round(Number(amount)||0));
  if(!charge)return 0;
  const items=ensureCeroBillLedger();
  items.push({d:S.d||1,description,category:category||'servicios',amount:charge});
  S.bill=(Number(S.bill)||0)+charge;
  return charge;
}
function settleCeroBill(amount,method){
  const items=ensureCeroBillLedger(),due=Math.max(0,Number(S.bill)||0);
  const paid=Math.min(due,Math.max(0,Math.round(Number(amount)||0)));
  let remaining=paid;
  for(const item of items){
    const applied=Math.min(remaining,Math.max(0,Number(item.amount)||0));
    item.amount-=applied;remaining-=applied;
    if(remaining<=0)break;
  }
  S.bill=due-paid;
  S.billItems=items.filter(item=>item.amount>0);
  if(paid&&method){
    if(!Array.isArray(S.billPayments))S.billPayments=[];
    S.billPayments.unshift({d:S.d||1,amount:paid,method});
    S.billPayments=S.billPayments.slice(0,10);
  }
  return paid;
}
function newDay(){const rows=[],dw=(S.d-1)%7;
if(typeof pruneStateHistory==='function')pruneStateHistory();
if(typeof WORLD_ITEMS!=='undefined'&&typeof WORLD_ITEMS.seedAbandoned==='function')WORLD_ITEMS.seedAbandoned();
if(typeof bankFearDaily==='function')bankFearDaily();
if(typeof ceroRevenueDaily==='function')ceroRevenueDaily();
if(dw===0){S.paidW=0;S.friDone=0}
if(S.d%7===0&&S.banks&&S.banks.cero>0){const mt=Math.min(S.banks.cero,BANKS.cero.maint);S.banks.cero-=mt;syncBankTotal();S.txLog.unshift({d:S.d,b:'cero',t:'Mantenimiento semanal',a:-mt});S.txLog=S.txLog.slice(0,20)}
if((S.sCash||0)>0&&S.rent>=S.d&&!S.home.ownBarrio&&!S.home.ownApto&&S.debt>100&&Math.random()<.12*(1-(typeof ANIMALIA!=='undefined'?ANIMALIA.homeGuardBonus():0))){const st=Math.min(S.sCash,Math.round(S.sCash*.25));S.sCash-=st;if((S.sIllicitCash||0)>S.sCash)S.sIllicitCash=S.sCash;news('Hubo un hurto menor en la Casa de cuartos.');msg('Casera',`Entraron a curiosear al pasillo y te faltaron $${st} de debajo del colchón. Usa un banco.`)}
if(S.phone&&S.phone.planExp>0&&S.d>S.phone.planExp){S.phone.plan='prepago';S.phone.planExp=0;msg('CERO-NET','Tu plan de datos móviles expiró. Compra una recarga en el colmado, banca o desde tu app Banco.')}
if(S.d%7===0&&S.debt>0){S.debt=Math.round(S.debt*1.1);rows.push(`La deuda sube por interés a $${S.debt}.`)}
if(S.rent>0&&S.rent===S.d+1){toast('🏠 Recordatorio personal: mañana vence tu alquiler semanal ($45).',{channel:'personal',priority:'personal',sev:'warn'})}
if(S.rent>0&&S.d>S.rent){S.rent=0;addR('Doña Lourdes, casera',-4);rows.push('Te desalojaron por no pagar el alquiler.');news('Te desalojaron.');msg('Casera','Se venció tu semana. Cambié el candado hasta que traigas $45.')}
if(S.home.aptoRent>0&&S.d>S.home.aptoRent&&!S.home.ownApto){S.home.aptoRent=0;msg('Residencial Mirador','Se venció tu semana VIP. Tu tarjeta de ascensor fue desactivada.')}
const regionalHomes=S.worldExp?.homes||{};
if(S.d%4===0&&(S.rent>=S.d||S.home.ownBarrio||
  regionalHomes.lomasOwn||regionalHomes.ensancheOwn||regionalHomes.lomasRent>=S.d||
  regionalHomes.ensancheRent>=S.d||Object.values(S.homeSys?.props||{}).some(pr=>
  pr.id!=='apto_ciudad'&&(pr.role==='owner'||pr.role==='tenant'&&pr.leaseEnd>=S.d)))){

  const services=[];if(S.util.luz==='legal')services.push([14,'Electricidad']);if(S.util.agua==='legal')services.push([10,'Agua']);if(S.util.net==='legal')services.push([16,'Red CERO']);
  const uSum=services.reduce((sum,[amount])=>sum+amount,0);
  services.forEach(([amount,name])=>addCeroBillCharge(amount,`Servicio de ${name}`,'servicios'));
  if(uSum>0){msg('Consorcio Cero',`Recibo CERO (Luz/Agua/Red): $${uSum}. Total pendiente: $${S.bill}. Paga desde tu teléfono.`)}
}else if(S.bill>0){addCeroBillCharge(4,'Recargo por saldo vencido','mora');H('k',-3);rows.push(`Recargo del Consorcio: debes $${S.bill} de servicios.`)}
if((S.util.luz==='ilegal'||S.util.agua==='ilegal'||S.util.net==='ilegal')&&Math.random()<.22){addCeroBillCharge(30,'Multa por conexión ilegal','multa');H('k',-6);msg('Inspección CERO','Detectamos una conexión ilegal en tu vivienda. Multa de $30 añadida a tu recibo.')}
if(!S.utilityDebt)S.utilityDebt={overdueDays:0,suspended:0,planUntil:0};
if(S.bill<=0){S.utilityDebt.overdueDays=0;S.utilityDebt.suspended=0;S.utilityDebt.planUntil=0}
else if(S.utilityDebt.planUntil<S.d&&S.bill>=80){
  S.utilityDebt.overdueDays++;
  if(S.utilityDebt.overdueDays>=4&&!S.utilityDebt.suspended){
    S.utilityDebt.suspended=1;
    msg('Consorcio Cero','Los servicios de red de tu vivienda fueron suspendidos por mora. Paga el recibo o negocia un plan.');
  }
}
if(S.grid.fairMode>0){S.grid.fairMode--;S.grid.eliteCut=0;S.grid.watCut=0;S.grid.netCut=0}
else{
  S.grid.eliteCut=Math.random()<.36?1:0;S.grid.watCut=Math.random()<.4?1:0;S.grid.netCut=Math.random()<.18?1:0;
  if(S.grid.eliteCut)rows.push('⚡ Élites desviaron energía de Barrio Sur hacia Casino Sol Dorado.');
  if(S.grid.watCut)rows.push('💧 Escasez de agua en Barrio Sur: presión desviada a Costa Dorada.');
}
if(S.fiado>0&&S.d-S.fiadoD>=3){addR('Doña Rosa',-4);msg('Doña Rosa',`Oye, llevas días con $${S.fiado} anotados en la libreta. Pasa a abonar cuando puedas.`)}
if(S.medBill>0&&S.d%5===0){const fee=Math.max(5,Math.round(S.medBill*.05));S.medBill+=fee;if(S.phys&&typeof S.phys.creditScore==='number')S.phys.creditScore=Math.max(300,S.phys.creditScore-10);H('k',-2);msg('Clínica Consorcio',`Recargo por mora médica (+$${fee}). Total pendiente: $${S.medBill}. Paga en Clínica Consorcio para mantener tu crédito.`)}
if(S.job===1&&S.st.jobEmployer!=='wb_taller_sur'){
  S.jobTrack=Object.assign({lastWorkDay:0,hiredDay:0,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});
  if(!S.jobTrack.hiredDay&&!S.jobTrack.lastWorkDay){S.jobTrack.hiredDay=S.d-1;S.jobTrack.lastWorkDay=S.d-1;}
  const yDay=S.d-1,yWasSunday=((yDay-1)%7)===6;
  if(!yWasSunday&&yDay>S.jobTrack.hiredDay&&S.jobTrack.lastWorkDay<yDay){
    S.jobTrack.missedDays++;
    if(S.jobTrack.missedDays===1){
      msg('Chino','No apareciste por el taller ayer. Hoy te espero antes de las 10:00.');
    }else if(S.jobTrack.missedDays===2){
      S.jobTrack.warnings++;addR('Chino, mecánico',-4);
      msg('Chino','Llevas 2 días faltando al taller. Una falta más y te busco reemplazo.');
      rows.push('Chino te advirtió por faltar al taller.');
    }else{
      S.job=0;S.jobTrack.firedCount++;S.jobTrack.firedDay=S.d;S.jobTrack.missedDays=0;
      addR('Chino, mecánico',-10);H('m',-2);
      news('Chino te despidió del taller por ausencias repetidas.');
      msg('Chino','Faltaste 3 días seguidos. Tu puesto ya lo cubrió otro; vuelve en unos días si quieres trabajar en serio.');
      rows.push('Te despidieron del Taller de Chino por ausencias.');
    }
  }
}
if(typeof NPC_SOCIAL!=='undefined'&&typeof NPC_SOCIAL.dailyLoanTick==='function')NPC_SOCIAL.dailyLoanTick();
if(dw===4&&S.debt>0&&S.paidW<20)msg('Mikey','Hoy es viernes. Pasa a abonar al menos $20 antes de las 15:00 o te busco por el barrio.');
if(S.bet){if(Math.random()<.05){S.prize=(S.prize||0)+S.bet*15;rows.push('¡Salió tu número! Cobra en la banca.');msg('Doña Mireya','¡Mi amor, salió tu número! Ven a cobrar a la banca.')}else rows.push('No salió tu número.');S.bet=0}
const r=Math.random();PM=1;BLK=false;S.ev='';
if(r<.2){BLK=true;PM=1.2;S.ev='apagon';rows.push('⚡ Apagón GENERAL en toda Isla Cero (Consorcio Cero). Los precios suben.');blkCd=5;if(typeof wit==='function')wit(['¡Ya se fue la maldita luz otra vez!','¡Coñaso, el Consorcio y sus apagones del diablo!','¡Diablo, sin luz y con este calorón!'],'apagon_calle')}
else if(r<.36){PM=1.3;S.ev='alza';rows.push('Alza de precios: «ajuste del Consorcio».')}
else if(r<.5){S.ev='huelga';rows.push('Huelga de transporte: las carreras y repartos pagan extra.')}
else if(r<.62){S.ev='tormenta';rainT=1;rows.push('Tormenta tropical sobre Isla Cero. Abrígate bajo techo.')}
else if(r<.72){S.ev='redada';rows.push('Redada policial en el norte. Cuidado con encargos turbios.')}
bizDailyTick();socialDailyTick();if(typeof groomDailyTick==='function')groomDailyTick();if(typeof EDU!=='undefined')EDU.dailyTick();if(typeof LIFE!=='undefined')LIFE.dailyTick();if(typeof BIZ_ECO!=='undefined')BIZ_ECO.dailyTick();if(typeof CRIM!=='undefined')CRIM.dailyTick();if(typeof HOME!=='undefined')HOME.dailyTick();if(typeof INTERIOR!=='undefined')INTERIOR.dailyTick();if(typeof VEH_WORLD!=='undefined')VEH_WORLD.dailyTick();if(typeof COMBAT!=='undefined')COMBAT.dailyTick();if(typeof PHYS!=='undefined')PHYS.dailyTick();if(typeof INFRA!=='undefined')INFRA.dailyTick();if(typeof INFO_GOV!=='undefined')INFO_GOV.dailyTick();if(typeof WORLD_EXP!=='undefined')WORLD_EXP.dailyTick();if(typeof NEIGHBOR_UTILS!=='undefined')NEIGHBOR_UTILS.dailyTick();if(typeof scheduledBlackoutCheck==='function'&&Math.random()<.55)scheduledBlackoutCheck();if(typeof STRATEGIC_NPC!=='undefined')STRATEGIC_NPC.dailyTick();if(typeof NARRATIVE_DIRECTOR!=='undefined')NARRATIVE_DIRECTOR.dailyTick();if(typeof CAST_SYS!=='undefined')CAST_SYS.dailyTick();if(typeof HUELLA!=='undefined')HUELLA.dailyOpportunity();if(typeof ECO!=='undefined')ECO.dailyTick();if(typeof URBAN!=='undefined')URBAN.dailyTick();if(typeof MD!=='undefined'&&MD.dynamicTick)MD.dynamicTick();if(typeof MI_CAMINO!=='undefined')MI_CAMINO.dailyTick();if(typeof ANIMALIA!=='undefined')ANIMALIA.dailyTick();if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.dailyTick();
if((S.moto||S.car)&&Math.random()<.12){const vk=S.car?'car':'moto';if(S.vs[vk].alarm)msg('Alarma Antirrobo',`🚨 Alguien intentó forzar tu ${vk==='car'?'carro':'moto'} de noche, pero la alarma lo ahuyentó.`);else{S.vs[vk].eng=Math.max(15,S.vs[vk].eng-12);msg('Barrio Sur',`⚠️ Alguien intentó abrir tu ${vk==='car'?'carro':'moto'} sin alarma (-12% motor). Instala una Alarma en Taller de Chino.`)}}
if(rows.length){news(rows[0]);toast(rows.join(' '))}}
function faint(){if(cur)closeDlg();if(riding){vel=0;riding=null}
  const hasIns=S.ins>=S.d,cost=hasIns?10:p(55+(BLK?15:0));
  if(!upFloor)spawnAmb(pl.x,pl.z,'¡Emergencia médica, abran paso!');
  let doneE=0;
  show({n:'🚑 Emergencia Médica — Ambulancia Consorcio',lock:()=>!doneE,o:()=>doneE?[]:[
    [`Subir a la Ambulancia ($${cost}${hasIns?' con Seguro':' · factura médica'})`,()=>{doneE=1;if(S.m>=cost)S.m-=cost;else S.medBill+=cost;S.hp=75;S.h=Math.max(S.h,40);S.e=55;ensureMedical();S.medical.ailments={};syncLegacyMedical();retPos={x:31,z:-63.2};upFloor=FLOORS.clinica_p2;pl.x=-5.2;pl.z=-1.6;draw.cx=pl.x;draw.cz=pl.z;fadeA=1;news('Una ambulancia del Consorcio trasladó a un herido a la Clínica.');return `Despiertas en una camilla de Emergencias.\nFactura: $${cost}${S.medBill?` (pendiente en cuenta: $${S.medBill})`:' pagados'}.`}],
    ['Negarte a subir (evitar factura · quedas herido)',()=>{doneE=1;S.hp=28;S.h=Math.max(S.h,30);S.e=30;addMedicalAilment('golpe',55,'rechazo de ambulancia');addMedicalAilment('hematoma',45,'rechazo de ambulancia');return 'Rechazas la ambulancia para no endeudarte con el Consorcio. Te levantas adolorido y cojeando — busca la Botica de Doña Milagros.'}]]},
    'Te desplomas sin fuerzas. En segundos llega una ambulancia privada del Consorcio Cero.\n\nEl paramédico prepara el datáfono antes que la camilla: «¿Aprobamos el traslado a Clínica Consorcio Cero?»')}
function tick(dm,md){S.t+=dm;
if(typeof TRAPICHEO!=='undefined')TRAPICHEO.tick();
if(S.boardCharge<100&&(typeof riding==='undefined'||riding?.t!=='bici'))S.boardCharge=Math.min(100,S.boardCharge+dm*.8);
if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.tick(dm,md);
if(S.t>=360&&S.t-dm<360&&!upFloor&&!inBld)toast('Un gallo canta. Amanece en Barrio Sur.',{channel:'ambient'});if(S.t>=1200&&S.t-dm<1200&&!upFloor&&!inBld)toast('Suena el reguetón en los colmados.',{channel:'ambient'});
const rainOut=(S.ev==='tormenta'||RAIN>.35)&&!inBld&&!upFloor&&!md&&!S.inv.includes('paraguas');
const bodyBonuses=typeof HUELLA!=='undefined'?HUELLA.bonuses():{fatigue:1,immunity:1,energyMax:100};
if(typeof viceTick==='function')viceTick(dm);
if(typeof medicalTick==='function')medicalTick(dm);
if(typeof envTick==='function')envTick(dm,md);
if(S.wardrobe&&(S.wardrobe.topOn||S.wardrobe.pantsOn)&&md!=='sleep'){S.wardrobe.dirty=Math.min(100,(S.wardrobe.dirty||0)+dm*(md==='work'?.18:rainOut?.14:.022))}
if(typeof LIFE!=='undefined')LIFE.hourlyTick();
S.h=Math.max(0,S.h-(md==='sleep'?.02:.06)*dm);
S.thirst=Math.max(0,(S.thirst===undefined?100:S.thirst)-(md==='sleep'?.025:.045)*dm);
S.e=Math.min(bodyBonuses.energyMax,S.e);
if(md==='sleep'&&S.h<=0){S.hp=Math.max(1,S.hp-.25*dm)}
if(md!=='sleep'&&md!=='work'){const er=((S.h<20?.08:.04)+(rainOut?.025:0)+(S.ill?.022:0))*bodyBonuses.fatigue;S.e=Math.max(0,S.e-er*dm);S.y=Math.max(0,S.y-(.014+(rainOut?.015:0))*dm);
  if(!S.ill&&tm>illCd&&((rainOut&&Math.random()<dm*.0025)||(S.y<18&&Math.random()<dm*.002))){
    if(Math.random()<bodyBonuses.immunity){
    const ill=rainOut&&Math.random()<.45?'gripe_tropical':'fiebre_tropical';
    addMedicalAilment(ill,MEDICAL_CONDITIONS[ill].severity,'clima/higiene');illCd=tm+90;
    toast(ill==='gripe_tropical'?'🤧 Comenzaste una gripe tropical.':'🤒 Subiste con fiebre tropical.');
    }
  }}
if(md!=='sleep'){if(S.h<=0||S.e<=0||S.thirst<=0)S.hp-=.15*dm;else if(S.h>40&&S.e>25&&S.thirst>20)S.hp=Math.min(100,S.hp+.02*dm)}
// Deterioro gradual e independiente de alimentos perecederos (inventario por unidad, nevera legada, baúles, suelo y mesas)
const frOn=homePower((upFloor&&upFloor.id)||'cuarto_p2');
const invPerishIds=new Set((S.inv||[]).filter(id=>ITEMS[id]&&ITEMS[id].food&&ITEMS[id].perish));
invPerishIds.forEach(id=>{
  if(typeof syncFoodUnits==='function'){
    const units=syncFoodUnits(id);
    for(let i=0;i<units.length;i++)units[i]=Math.max(0,units[i]-.05*dm);
    if(units.length)S.foodFresh[id]=units[0];
  }else{
    S.foodFresh[id]=Math.max(0,(S.foodFresh[id]!==undefined?S.foodFresh[id]:100)-.05*dm);
  }
});
const legFridgeOnly=new Set((S.fridge||[]).filter(id=>ITEMS[id]&&ITEMS[id].food&&ITEMS[id].perish&&!invPerishIds.has(id)));
legFridgeOnly.forEach(id=>{const rate=frOn?.012:.045;S.foodFresh[id]=Math.max(0,(S.foodFresh[id]!==undefined?S.foodFresh[id]:100)-rate*dm)});
if(Array.isArray(S.groundItems)){
  for(const gi of S.groundItems){
    const it=gi&&ITEMS[gi.itemId];
    if(!it||!it.food||!it.perish)continue;
    const rate=gi.room==='outside'?.055:.05;
    gi.fresh=Math.max(0,(Number.isFinite(gi.fresh)?gi.fresh:100)-rate*dm);
  }
}
if(S.surfaces&&typeof S.surfaces==='object'){
  for(const list of Object.values(S.surfaces)){
    if(!Array.isArray(list))continue;
    for(const entry of list){
      const it=entry&&entry.inventoryId&&ITEMS[entry.inventoryId];
      if(!it||!it.food||!it.perish)continue;
      entry.fresh=Math.max(0,(Number.isFinite(entry.fresh)?entry.fresh:100)-.05*dm);
    }
  }
}
if(S.stashes&&typeof S.stashes==='object'){
  for(const list of Object.values(S.stashes)){
    if(!Array.isArray(list))continue;
    for(const entry of list){
      const it=entry&&typeof entry==='object'&&ITEMS[entry.id];
      if(!it||!it.food||!it.perish)continue;
      entry.fresh=Math.max(0,(Number.isFinite(entry.fresh)?entry.fresh:100)-.045*dm);
    }
  }
}
// Consumo pasivo muy leve de batería del teléfono en standby
if(S.phone&&S.phone.bat>0)S.phone.bat=Math.max(0,S.phone.bat-(cur&&cur.phone?.03:.004)*dm);
while(S.t>=1440){S.t-=1440;S.d++;newDay()}if(cur&&cur.phone)updatePhoneStatusBar();if(S.hp<=0)faint()}
function advanceGameMinutes(m,md){const total=Math.max(0,Math.round(Number(m)||0));let left=total;while(left>0){const s=Math.min(left,10);tick(s,md);left-=s}}
function advanceToHour(hour,md){const target=((Math.max(0,Math.min(23.99,Number(hour)||0))*60)%1440);let m=((target-S.t)%1440+1440)%1440;if(m===0)m=1440;advanceGameMinutes(m,md||'sleep');return m}
function advanceGameDays(days,md){advanceGameMinutes(Math.max(0,Math.round(Number(days)||0))*1440,md||'sleep')}
function adv(m,md){advanceGameMinutes(m,md)}

// ---------- Diálogo y Teléfono ----------
let cur=null,phTab='hoy',phoneHistory=[],phoneRecentApps=[],phoneFlowDepth=0,phoneInternetCache=new Set();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function usePhoneContent(key,mb){if(phoneInternetCache.has(key))return true;if(!useData(mb))return false;phoneInternetCache.add(key);return true}
function capturePhoneView(){if(!cur||!cur.phone)return null;const dv=$('dv');return{o:cur,m:dlgLastMsg,html:dv&&!dv.hidden?dv.innerHTML:null,tab:phTab}}
function phoneWifiHomeId(){if(typeof upFloor==='undefined'||!upFloor)return '';
  const id=upFloor.id;
  if(id==='cuarto_p2')return S.rent>=S.d?id:'';
  if(id==='casa_bano'||id==='casa_extra')return S.home&&S.home.ownBarrio?'casa_barrio':'';
  if(id==='casa_barrio')return S.home&&S.home.ownBarrio?id:'';
  if(id==='apto_ciudad')return S.home&&(S.home.ownApto||S.home.aptoRent>=S.d)?id:'';
  const homes=S.worldExp&&S.worldExp.homes||{};
  if(id==='lomas_home')return homes.lomasOwn||homes.lomasRent>=S.d?id:'';
  if(id==='ensanche_apto')return homes.ensancheOwn||homes.ensancheRent>=S.d?id:'';
  return ''}
function phoneOnWifi(){const id=phoneWifiHomeId();return !!(id&&typeof homeNet==='function'&&typeof homePower==='function'&&homeNet(id)&&homePower(id))||(typeof NEIGHBOR_UTILS!=='undefined'&&NEIGHBOR_UTILS.phoneWifi())}
function updatePhoneStatusBar(){if(!cur||!cur.phone)return;const bt=Math.round((S.phone&&S.phone.bat)||0),dtM=Math.round((S.phone&&S.phone.data)||0),wifi=phoneOnWifi(),netOk=wifi||dtM>0,hh=Math.floor(S.t/60),mm=Math.floor(S.t%60),bIc=bt<=0?'🪫':bt<15?'🔴':bt<30?'🟠':'🔋';$('pnet').textContent=`${wifi?'🛜 Wi-Fi ·':!netOk?'📵':'📶'} ${dtM}MB`;$('pclk').textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')} · ${dayN()} · Día ${S.d} · ${bIc}${bt}%`}
function phoneBack(){if(!cur)return;if(phoneHistory.length){const prev=phoneHistory.pop();phTab=prev.tab;if(prev.o.phoneLauncher)return menu('home');if(prev.o.refreshPhone)return prev.o.refreshPhone();show(prev.o,prev.m,prev.html===null?undefined:prev.html);return}closeDlg()}
function showPhoneRecents(){const html=phoneRecentApps.length?`<div class="recent-apps">${phoneRecentApps.map(app=>`<button class="recent-app" onclick="openApp('${app.id}')"><i style="background:${esc(app.color)}">${phoneAppIcon(app.id,esc(app.icon))}</i><span>${esc(app.label)}</span></button>`).join('')}</div>`:'<div class="recent-empty"><span>▢</span><strong>No hay aplicaciones recientes</strong><small>Las apps que abras aparecerán aquí.</small></div>';show({n:'Aplicaciones recientes',phone:1,phoneRecent:1,o:()=>[]},'Aplicaciones abiertas recientemente',html)}
function openPhoneRecents(){if(!cur||!cur.phone||cur.phoneRecent)return;const prev=capturePhoneView();if(prev)phoneHistory.push(prev);showPhoneRecents()}
function setTheme(t){try{localStorage.setItem('islacero_theme',t)}catch(e){}if(document.documentElement)document.documentElement.setAttribute('data-theme',t)}
try{const th=localStorage.getItem('islacero_theme');if(th&&document.documentElement)document.documentElement.setAttribute('data-theme',th)}catch(e){}
let dlgCat=null,dlgObj=null,dlgLastMsg='',piePage=0,subTmr=null,lastPiePos=null,pieDialogueText='',pieDialogueLog=[];
function pushPieDialogueTurn(who,text,role){
  const clean=formatPCMoneyText(String(text||'').replace(/\s+\n/g,'\n').trim());
  if(!clean)return;
  const last=pieDialogueLog[pieDialogueLog.length-1];
  if(last&&last.role===role&&last.text===clean)return;
  pieDialogueLog.push({who:String(who||'').trim(),text:clean,role:role||'npc'});
  if(pieDialogueLog.length>4)pieDialogueLog.splice(0,pieDialogueLog.length-4);
}
function renderPieDialogue(el,o){
  if(!el)return;
  const turns=pieDialogueLog.length?pieDialogueLog:(pieDialogueText?[{who:o?.n||'Personaje',text:pieDialogueText,role:'npc'}]:[]);
  if(!turns.length){el.hidden=true;el.innerHTML='';return}
  el.hidden=false;
  const moodBadge=o&&o.deepConversation&&o.moodIcon&&o.emotion?` <span class="pie-mood">${esc(o.moodIcon+' '+o.emotion)}</span>`:'';
  el.innerHTML=turns.map((t,idx)=>{
    const latest=idx===turns.length-1?' pie-turn-latest':'';
    const cls=t.role==='you'?'pie-turn pie-turn-you':'pie-turn pie-turn-npc';
    const label=t.role==='you'?'Tú':esc(t.who||o?.n||'');
    const badge=(t.role!=='you'&&idx===turns.length-1)?moodBadge:'';
    return `<div class="${cls}${latest}"><span class="pie-speaker">${label}${badge}</span><div class="pie-text">${esc(t.text)}</div></div>`;
  }).join('');
  el.scrollTop=el.scrollHeight;
}
window.DEEP_CONVERSATION_CAMERA={
  state:null,
  start(npc){
    if(!npc||!draw)return;
    const position=typeof pp==='function'?pp(npc):[npc.px??npc.x??0,npc.pz??npc.z??0];
    this.state={
      npc,
      startedAt:typeof tm==='number'?tm:0,
      progress:0,
      restore:{cx:Number.isFinite(draw.cx)?draw.cx:pl.x,cz:Number.isFinite(draw.cz)?draw.cz:pl.z},
      player:{x:pl.x,z:pl.z},
      target:{x:position[0],z:position[1]}
    };
  },
  end(){
    if(!this.state)return;
    this.state=null;
  }
};
function showSub(who,txt,sec){const el=$('sub');if(!el)return;const clean=formatPCMoneyText(String(txt||'').replace(/\s+/g,' ').trim());if(!clean){el.hidden=true;return}el.textContent=clean.length>180?clean.slice(0,177).trim()+'…':clean;el.hidden=false;clearTimeout(subTmr);subTmr=setTimeout(()=>{if($('sub'))$('sub').hidden=true},(sec||4.2)*1000)}
let _dlgRenderSeq=0,_dlgActionBusy=false;
function closeDlg(){_dlgRenderSeq++;if(!cur&&!(!window.DEEP_CONVERSATION_CAMERA||!window.DEEP_CONVERSATION_CAMERA.state))return;const invPopup=$('invSelectedActions');if(invPopup)invPopup.remove();cur=null;phoneHistory=[];phoneInternetCache.clear();dlgCat=null;dlgObj=null;dlgLastMsg='';piePage=0;pieDialogueText='';pieDialogueLog=[];lastPiePos=null;if(typeof projectTargetScreen==='function')projectTargetScreen._anchor=null;if(window.DEEP_CONVERSATION_CAMERA)window.DEEP_CONVERSATION_CAMERA.end();const d=$('dlg'),p=$('pie'),pn=$('phone-nav');if(d){d.hidden=true;if(d.classList){d.classList.toggle('phone',false);d.classList.toggle('phone-launcher',false);d.classList.toggle('phone-recent',false);d.classList.toggle('live-dock',false)}}if(p)p.hidden=true;if(pn)pn.hidden=true;$('scrim').hidden=true;$('tabs').hidden=true;$('mm').hidden=true;$('dv').hidden=true;$('dm').hidden=false;if(document.body&&document.body.classList){document.body.classList.toggle('dlg-open',false);document.body.classList.toggle('dock-open',false);document.body.classList.toggle('deep-conversation',false)}save()}
$('dx').addEventListener('click',()=>{if(cur&&!(cur.lock&&cur.lock()))closeDlg()});
$('scrim').addEventListener('click',()=>{if(cur&&!(cur.lock&&cur.lock()))closeDlg()});
$('phone-back').addEventListener('click',phoneBack);
$('phone-home').addEventListener('click',()=>{if(cur&&cur.phone)menu('home')});
$('phone-recents').addEventListener('click',openPhoneRecents);
$('pclk').addEventListener('click',phoneCheatTap);
function sellerHere(name,sx,sz){const n=findNpc(name);if(!n||!n.vis)return false;const mind=S.npcMind?.agents?.[name];if((n.crimeFearUntil||mind?.crimeFearUntil||n.bankFearUntil||mind?.bankFearUntil||0)>(S.d||1)*1440+(S.t||0))return false;if(n.at>tm&&(n.aa==='down'||n.aa==='fall'))return false;const q=pp(n);return Math.hypot(q[0]-sx,q[1]-sz)<4.8}
function servingSeller(name,sx,sz){
  if(sellerHere(name,sx,sz))return name;
  const workers=typeof NP!=='undefined'&&typeof AM!=='undefined'?NP.concat(AM):[];
  const cover=workers.find(n=>{
    const g=n.L&&n.L.gl,tx=g&&g.tx;
    if(!n.vis||!g||g.act!=='work'||!g.workUntil||tm>=g.workUntil||!tx||tx.coverSeller!==name)return false;
    if(n.at>tm&&(n.aa==='down'||n.aa==='fall'))return false;
    if(Math.hypot(tx.counterX-sx,tx.counterZ-sz)>1)return false;
    const p=pp(n);return Math.hypot(p[0]-sx,p[1]-sz)<4.8;
  });
  return cover?cover.n:null;
}
function groupNpcOpts(raw){
  const g={urgent:[],story:[],work:[],talk:[],social:[],street:[]};
  const isActiveMissionAction=l=>/^(🎬|🔎|✅)\s*\[/i.test(l)
    ||(/^[^\w\s]*\s*\[(Llegada a Cero|Un favor pendiente|La cuenta de la luz|El precio del barrio|Gente de confianza|Cap\. 1 Final|Libreta de fiado)\]/i.test(l));
  const isMissionStart=l=>/\[Cap\.\s*\d|\[Secundaria\]/i.test(l);
  raw.forEach(opt=>{const l=String(opt[0]||'');
    if(/^(📦|🔧 Recoger|🔧 Entregar|🌿 Entregar|💼 Entregar|📞 Completar favor|✅ Cumplir promesa|🚨 Hablar del asalto|⚡ Asunto pendiente:|Ayudar: compartir|Ayudar: usar)/i.test(l)||isActiveMissionAction(l))g.urgent.push(opt);
    else if(isMissionStart(l)||/\[Personaje clave\]|\[Final|Exponer los archivos|pruebas de corrupción/i.test(l))g.story.push(opt);
    else if(/bolsillear|estafa|amenazar|^pelear$/i.test(l))g.street.push(opt);
    else if(/^saludar$|^hablar\b|^preguntar\b|^vender\b|^escuchar cómo se siente|^💬 Conversación profunda|^✨ /i.test(l))g.talk.push(opt);
    else if(/^ayudar|dar \$10|🎁 Regalar|🎁 Beneficios|👤 Ver perfil|💬 Escribir por Cero-Chat|🎤 Tirar freestyle|pana|pareja|cita romántica|salir a pasar|disculparte/i.test(l))g.social.push(opt);
    else g.work.push(opt);
  });
  // Prioridad dentro de urgentes: 🎬 escena de decisión > 🔎 pista > ✅ resolución > otros urgentes
  const urgentRank=label=>/^🎬/.test(label)?0:/^🔎/.test(label)?1:/^✅/.test(label)?2:/^[^\w\s]*\s*\[/.test(label)?3:4;
  g.urgent.sort((a,b)=>urgentRank(String(a[0]))-urgentRank(String(b[0])));
  // Prioridad dentro de historia: iniciar misión Cap. / Secundaria antes de [Personaje clave]
  const storyRank=label=>/\[Cap\.\s*\d/i.test(label)?0:/\[Secundaria\]/i.test(label)?1:/\[Personaje clave\]/i.test(label)?3:2;
  g.story.sort((a,b)=>storyRank(String(a[0]))-storyRank(String(b[0])));
  const talkRank=label=>/^hablar$/i.test(label)?0:/^💬 Conversación profunda/i.test(label)?1:/^✨ /i.test(label)?2:/^escuchar/i.test(label)?3:/^saludar$/i.test(label)?4:5;
  g.talk.sort((a,b)=>talkRank(String(a[0]))-talkRank(String(b[0])));
  return g}
const NPC_CATS=[['talk','💬 Conversar'],['social','🤝 Vínculos'],['story','📖 Historia y Misiones'],['work','💼 Trabajo y Servicios'],['street','🕶️ Calle y Conflicto']];
const SHOP_CATS=[['items','🛒 Productos y Compras'],['serv','🔧 Servicios, Trámites y Trabajo'],['crime','🕶️ Acciones Ilícitas']];
function collapseShopItems(raw,o){
  const takes=[],used=new Set();
  raw.forEach((opt,idx)=>{const m=String(opt[0]||'').match(/^🥡\s*(?:Para llevar:\s*|Llevar\s*)([^$(]+?)\s*\$/i);if(m)takes.push({idx,key:m[1].trim().toLowerCase(),opt})});
  if(!takes.length)return raw;
  const out=[];
  raw.forEach((opt,idx)=>{
    if(used.has(idx))return;
    const l=String(opt[0]||''),low=l.toLowerCase();
    if(takes.some(t=>t.idx===idx))return;
    const match=takes.find(t=>!used.has(t.idx)&&(low.startsWith(t.key)||low.includes(t.key)));
    if(match){
      used.add(match.idx);
      const cleanName=l.replace(/\s*\$.*$/,'').trim();
      out.push([`🍽️ ${l}`,()=>{
        show({n:`🍽️ ${cleanName}`,x:o.x,z:o.z,b:o.b,seller:o.seller,pieChip:o.n,o:()=>[
          [`🍽️ Comer aquí (${l})`,()=>opt[1](),'pri'],
          [`🥡 Para llevar (${match.opt[0].replace(/^🥡\s*/,'')})`,()=>match.opt[1]()],
          ['← Volver',()=>{o._pieNav=1;show(o);delete o._pieNav;return ''},'cls']
        ]});
        return ''},'cat']);
    }else out.push(opt);
  });
  takes.forEach(t=>{if(!used.has(t.idx))out.push(t.opt)});
  return out}
function groupShopOpts(raw){
  const g={items:[],serv:[],crime:[]};
  raw.forEach(opt=>{const l=String(opt[0]||'');
    if(/hurtar|asaltar|hackear|robar/i.test(l))g.crime.push(opt);
    else if(/^(🍽️|🛒|🔧 Destornillador|⚡ Alicate)|comprar |fritura|criolla|mangú|agua|refresco|café|pescado|coco|remedio|botiquín|papeles|mochila|pañuelo|ganzúa|usb|powerbank/i.test(l))g.items.push(opt);
    else g.serv.push(opt);
  });
  return g}
function npcGreetingBubble(actor){
  const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
  if(!actor||!actor.n)return pick(['¡Klk! ¿Dime to?','¡Buenas! ¿Qué tal?']);
  const charProf=typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.getCharacterProfile==='function'
    ?DIALOGUE_WORLD.getCharacterProfile(actor.n):null;
  const tier=charProf?charProf.tier:'pueblo_trabajador';
  if(typeof isEnemy==='function'&&isEnemy(actor.n)){
    if(tier==='elite_politica'||tier==='elite_corporativa')return pick(['No tengo nada que tratar con usted.','Retírese antes de que llame a seguridad.']);
    if(tier==='autoridad')return pick(['Circule. No me haga perder la paciencia.','Usted ya está fichado; mantenga distancia.']);
    return pick(['¿Y qué tú quieres ahora?','No me busques la lengua hoy.']);
  }
  const rv=typeof R==='function'?R(actor.n):0;
  if(tier==='elite_politica'){
    if(rv>=35)return pick(['Bienvenido, ciudadano. Me complace recibirle.','Adelante, siempre hay agenda para gente de confianza.']);
    return pick(['Buenas. Sea breve, tengo agenda oficial.','Dígame, ciudadano. ¿Tiene audiencia solicitada?','¿En qué le puede servir este despacho?']);
  }
  if(tier==='elite_corporativa'){
    if(rv>=35)return pick(['Buenos días. Siempre es productivo hablar con usted.','Adelante, hablemos de números.']);
    return pick(['Buenas. Si tiene una propuesta concreta, le escucho.','Tiempo es liquidez. ¿En qué puedo ayudarle?','Dígame, por favor sea directo.']);
  }
  if(tier==='autoridad'){
    if(rv>=35)return pick(['Buenas. Todo en orden por su sector.','Reportando novedad, ciudadano. ¿Qué necesita?']);
    return pick(['Buenas. Documentos al día y hable claro.','¿Alguna novedad que reportar?','Dígame rápido, estoy de servicio.']);
  }
  if(tier==='calle_poder'){
    if(rv>=35)return pick(['Habla claro, socio. ¿Cuál es la vuelta?','Dime, que contigo se puede hablar directo.']);
    return pick(['Habla claro y sin rodeos.','Dime a ver qué traes.','¿Qué vuelta hay? Habla rápido.']);
  }
  if(rv>=35)return pick(['¡Klk mi pana! Qué bueno verte.','¡Dime to, hermano! ¿Cómo anda la vuelta?','¡Ey, dime to! Siempre activo.']);
  if(actor.L){
    if(actor.L.hp<45)return 'No me siento muy bien hoy, coñaso...';
    if(actor.L.h<30)return 'Ando con un hambre del diablo...';
    if(actor.L.thirst<30)return '¡Qué calorón! Me hace falta agua fría.';
    if(actor.L.gl&&actor.L.gl.act==='work')return 'Dime rápido, klk, que ando en turno.';
  }
  if(actor.clerk)return pick(['¡A la orden! ¿Dime qué te despacho?','¡Klk, a la orden! ¿Qué necesitas hoy?']);
  const t=typeof S!=='undefined'&&typeof S.t==='number'?S.t:720;
  if(t<720)return pick(['¡Buen día! ¿Klk?','¡Buenos días! Dime to.']);
  if(t<1140)return pick(['¡Buenas tardes! ¿Klk?','¡Dime to! ¿Cómo va el día?']);
  return pick(['¡Buenas noches! ¿Klk?','¡Dime to! ¿Qué tal? Tranquilo por aquí.']);
}
function actionBlocked(text){
  if(typeof INTERACTION_ARCH!=='undefined'&&INTERACTION_ARCH.isFailureMessage)return INTERACTION_ARCH.isFailureMessage(text);
  return /^(?:❌|⚠️|🔒|🚫|No te alcanza|No tienes|No hay|Sin espacio|Sin saldo|Sin energ[ií]a|Sin electricidad|Sin agua|Sin gas|Sin \$|Receta inv[aá]lida|(?:Nevera|Congelador|Despensa|Mochila|Maletero|Guantera)\s+llen[ao]|(?:Art[ií]culo|Bebida|Negocio|Parada|Objeto|Transporte)\s+(?:no disponible|inv[aá]lid[oa])|No queda|Est[aá]s (?:demasiado |muy )?cansad[oa]|Est[aá]s agotad[oa]|Ya (?:est[aá]|tienes|jugaste|trabajas|ayudaste|te salud[oó]|vaciaste|decidiste|revisaste)|Demasiado peso|(?:Te\s+)?faltan?|A[uú]n no conoces|No puedes|No se puede|No se encontr[oó]|Necesitas|No llevas|No lo aceptan|No est[aá] en tu|Este personaje no est[aá]|El NPC no est[aá]|Acceso restringido|Debes estar f[ií]sicamente|Acude f[ií]sicamente|El tanque ya est[aá] lleno|El aceite est[aá] lleno|Los emisores ya est[aá]n calibrados)/i.test(String(text||'').trim())||/\b(?:se qued[oó] sin mercanc[ií]a|agot[oó] el agua potable|VENCIDO|fuera de servicio)\b/i.test(String(text||'').trim());
}
function extractBubbleLine(txt,label,actor){
  const lb=String(label||'');
  const s=String(txt||'').trim();
  const qm=s.match(/«([^»]{2,})»/)||s.match(/"([^"]{2,})"/);
  if(qm)return qm[1].trim();
  if(actionBlocked(s))return '';
  const actorTokens=actor&&actor.n?String(actor.n).split(/[,\s]+/).map(t=>t.trim()).filter(t=>t.length>=3):[];
  const startsWithActor=actorTokens.some(tok=>s.toLowerCase().startsWith(tok.toLowerCase()+' '))||(actor&&actor.n&&s.toLowerCase().startsWith(String(actor.n).toLowerCase()+' '));
  const isNarrator=startsWithActor||/^(Te |Hablas|Ayudas|Saludas|Pagas|Compras|Entregas|Trabajas|Reparas|Comiste|Bebiste|Tocas|Ajustas|Subes|Le das|Intentas|Pides|Recibes|Ganas|Pierdes|El |La |Los |Las |Un |Una |Promesa cumplida|Publican )/i.test(s)||/\+(Confianza|Pana|Barrio|Policía|Comercio|\$)/i.test(s);
  if(isNarrator||!s){
    const pickD=arr=>arr[Math.floor(Math.random()*arr.length)];
    if(!lb&&actor)return npcGreetingBubble(actor);
    if(/saludar/i.test(lb))return actor?npcGreetingBubble(actor):pickD(['¡Klk! ¿Dime to?','¡Buenas, manín!','¡Qué lo qué, jevi!']);
    if(/ayudar/i.test(lb))return pickD(['¡Gracias por la mano, manín!','¡Tú sí eres jevi, compadre!','¡Ta\' to\', te la luciste!']);
    if(/dar \$|pagar|abonar|comprar/i.test(lb))return pickD(['¡A la orden, mi hermano!','¡Ta\' to\', gracias mi pana!','¡Siempre a la orden, klk!']);
    if(/disculp/i.test(lb))return pickD(['Ta\' to\', sin rencores, bájale dos.','Manso, tranquilo, ya pasó.','No bulto, estamos bien.']);
    if(/amenazar|pelear|asaltar|hurtar|bolsillear/i.test(lb))return pickD(['¡Ey, bájale dos conmigo!','¡Tú ta\' loco o qué, coñaso?!','¡No me busques la lengua, manín!']);
    if(/entregar|recoger/i.test(lb))return pickD(['¡Nítido, recibido!','¡Ta\' to\', gracias compadre!','¡Eso ta\' pasao, gracias!']);
    if(/hablar|conversar|preguntar|chisme/i.test(lb))return pickD(['Aquí vamos, a millón luchando el moro.','Dime to, mi loco, el barrio anda encendido.','Klk, sobreviviendo a los apagones del Consorcio.','Manso, tranquilo, sin hacer bulto.']);
    return '';
  }
  let line=s.split(/\n+/).map(x=>x.trim()).filter(x=>x&&!/^(📍|⚡|💧|📡|💵|🔒|💀|🔍|Relación:|Estado:)/.test(x))[0]||'';
  line=line.replace(/^[A-Za-zÁÉÍÓÚÑáéíóúñ.,\s]{2,34}(?:\([^)]*\))?:\s*/,'').trim();
  return line;
}
function actionNotificationText(result,bubbles){
  let message=String(result||'').replace(/\s+/g,' ').trim();
  const lines=Array.isArray(bubbles)?bubbles:[bubbles];
  lines.filter(Boolean).forEach(line=>{
    const phrase=String(line).trim().replace(/[.…]+$/,'');
    if(phrase)message=message.replace(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),' ');
  });
  message=message.replace(/[«»"“”]/g,' ').replace(/\s+/g,' ').trim();
  if(lines.some(Boolean)){
    message=message.replace(/^[A-Za-zÁÉÍÓÚÑáéíóúñ ,.'-]{1,40}\s*\([^)]*\)\s*:\s*/i,'');
    message=message.replace(/^(?:(?:[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ ,.'-]{0,35}\s+)?(?:te\s+)?(?:salud(?:ó|aste)|agradeci(?:ó|ste)|ayud(?:aste|ó|aron)|hablaste|convers(?:aste|ó)|pregunt(?:aste|ó)|disculp(?:aste|ó))[^.!?]*[.!?]\s*)+/i,'');
    message=message.replace(/^[A-Za-zÁÉÍÓÚÑáéíóúñ ,.'-]{1,40}:\s*[,.!?…]*$/,'');
    message=message.replace(/^(?:[A-Za-zÁÉÍÓÚÑáéíóúñ ,.'-]{1,40}:\s*)?(?:te\s+(?:dice|dijo|responde|respondió|contesta|contestó|saluda|saludó)|[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ ,.'-]{0,35}\s+(?:dice|dijo|responde|respondió|contesta|contestó))\s*[:,—-]?\s*/i,'');
    message=message.replace(/^\([^)]*\)\s*:?\s*/,'');
  }
  return message.replace(/^[\s:;,.!?—–-]+/,'').replace(/[\s:;,.—–-]+$/,'').trim();
}
function findDialogActor(o){
  if(o?._animalia||o?.species||o?.animal||o?.t==='dog'||o?.actor?.species||o?.actor?.t==='dog')return null;
  if(!o)return null;
  if(o.actor&&(o.actor.px!==undefined||o.actor.pts||o.actor.hx!==undefined||o.actor.L))return o.actor;
  if(o.px!==undefined||o.pts||o.hx!==undefined||o.L)return o;
  if(o.seller&&typeof findNpc==='function'){const sn=findNpc(o.seller);if(sn&&sn.vis)return sn}
  return null;
}
function triggerActionVisuals(o,label,resTxt,actionMeta){
  if(typeof anm!=='function'||typeof pl==='undefined')return [];
  const bubbles=[];
  if(actionMeta&&actionMeta.ok===false)return bubbles;
  if(o&&o.selfActionMenu||label&&actionBlocked(resTxt))return bubbles;
  const actor=findDialogActor(o);
  const lb=String(label||'');
  if(actor){
    const ap=typeof pp==='function'?pp(actor):[actor.px!==undefined?actor.px:actor.x,actor.pz!==undefined?actor.pz:actor.z];
    if(ap&&ap[0]!==undefined){pl.fx=ap[0]>=pl.x?1:-1;actor.fx=-pl.fx;pl.fm='s';actor.fm='s'}
  }
  if(actionMeta&&actionMeta.animation){
    const am=actionMeta.animation;
    if(am.player)anm(pl,am.player,am.duration||2.0);
    if(actor&&am.actor)anm(actor,am.actor,am.actorDuration||am.duration||2.4);
    if(actionMeta.sound&&typeof AUDIO!=='undefined'&&AUDIO.play)AUDIO.play(actionMeta.sound);
    if(actionMeta.npcReaction&&actionMeta.npcReaction.bubble&&actor&&typeof shout==='function'){
      shout(actor,actionMeta.npcReaction.bubble,4.6,true);bubbles.push(actionMeta.npcReaction.bubble);
    }
    return bubbles;
  }
  if(!lb){
    if(actor){
      actor._speechQueue=[];
      anm(pl,'talk',2.4);anm(actor,'talk',3.0);
      const ln=extractBubbleLine(resTxt,'',actor);
      if(ln&&typeof shout==='function'){shout(actor,ln,4.4,true);bubbles.push(ln)}
    }
    return bubbles;
  }
  let pAnim='talk',pDur=2.0,aAnim=actor?'talk':'',aDur=3.0,pBub='';
  if(/cocin|estufa|microondas|cafetera|freír/i.test(lb)){pAnim='cook';pDur=2.5}
  else if(/inodoro|usar el baño|ir al baño/i.test(lb)){pAnim='toilet';pDur=3.0}
  else if(/empujar/i.test(lb)){pAnim='push';pDur=1.6}
  else if(/lavamanos|lavarse las manos|lavar ropa|jabón/i.test(lb)){pAnim='wash';pDur=2.2}
  else if(/duchar|bañar/i.test(lb)){pAnim='shower';pDur=2.6}
  else if(/dormir|siesta|descansar|acostar/i.test(lb)){pAnim='sleep';pDur=2.5}
  else if(/dominó|ficha|jugar mesa/i.test(lb)){pAnim='slam';pDur=1.8}
  else if(/basura|zafacón|reciclar|barrer|limpi/i.test(lb)){pAnim='sweep';pDur=2.5}
  else if(/tocar la puerta/i.test(lb)){pAnim='knock';pDur=1.8}
  else if(/pelear|amenazar|asaltar|hurtar|bolsillear|estafa|golpe/i.test(lb)){pAnim='punch';pDur=1.8;aAnim='argue';aDur=3.0}
  else if(/repar|arregl|instala|conect|sabote|breaker|forzar|ganzúa|constru|cortar|balancear|válvula/i.test(lb)){pAnim='wrench';pDur=2.4}
  else if(/trabaj|cargar|turno/i.test(lb)){pAnim='hammer';pDur=2.4}
  else if(/pensar|reflexionar|considerar/i.test(lb)){pAnim='think';pDur=2.8}
  else if(/dudar|no estoy seguro|decidir/i.test(lb)){pAnim='doubt';pDur=2.5}
  else if(/leer|consultar|revisar|ficha|ver |hack|computadora|router|terminal|atm|cajero|reiniciar nodo|planos|recetas/i.test(lb)){pAnim='phone';pDur=2.2}
  else if(/recibir|recoger|aceptar|cobrar/i.test(lb)){pAnim='receive';pDur=1.8;if(actor){aAnim='give';aDur=1.8}}
  else if(/comprar|pagar|abonar|alquilar|dar \$|entregar|pedir|para llevar/i.test(lb)){pAnim='give';pDur=2.1;if(actor){aAnim='receive';aDur=2.2}}
  else if(/comer|fritura|criolla|mangú|pescado|plato|arroz|empanada|almuerz|cenar|desayun/i.test(lb)){pAnim='eat';pDur=2.2;pBub='😋 ¡Buen provecho!'}
  else if(/beber|tomar|agua|refresco|café|jugo|coco|cerveza|ron|trago/i.test(lb)){pAnim='drink';pDur=2.2;pBub='🥤 ¡Qué bien cae!'}
  else if(/fumar|vapear|cigarr|tabaco/i.test(lb)){pAnim='smoke';pDur=2.5}
  else if(/sentarse|recostarse|agacharse|ponerse de pie/i.test(lb))return bubbles;
  else if(/saludar/i.test(lb)){pAnim='wave';pDur=2.0;if(actor){aAnim='wave';aDur=2.2}}
  else if(/ayudar/i.test(lb)){pAnim='handshake';pDur=2.2;if(actor){aAnim='talk';aDur=2.6}}
  else if(/celebrar|aplaudir|ganar/i.test(lb)){pAnim='cheer';pDur=2.2;if(actor){aAnim='cheer';aDur=2.2}}
  else if(/bailar/i.test(lb)){pAnim='dance';pDur=4}
  else if(/quitar|poner|ropa|camisa|pantal|zapato|recortar/i.test(lb)){pAnim='use';pDur=1.2}
  else if(/hablar|conversar|preguntar|chisme|historia|cap\.|misión|favor|disculp|cita|pana|pareja/i.test(lb)){pAnim='talk';pDur=2.6;if(actor){aAnim='talk';aDur=3.4}}
  else if(/usar|activar|interactuar|operar/i.test(lb)){pAnim='use';pDur=2.4;if(actor){aAnim='interact';aDur=2.4}}
  anm(pl,pAnim,pDur);
  if(pBub&&typeof shout==='function'){shout(pl,pBub,2.2);bubbles.push(pBub)}
  if(actor){
    if(aAnim)anm(actor,aAnim,aDur);
    const ln=extractBubbleLine(resTxt,lb,actor);
    if(ln&&typeof shout==='function'){shout(actor,ln,4.8,true);bubbles.push(ln)}
  }else if(resTxt&&!pBub&&typeof shout==='function'){
    const ln=extractBubbleLine(resTxt,lb,null);
    if(ln){shout(pl,ln,2.4);bubbles.push(ln)}
  }
  return bubbles;
}
function projectUiPoint(x,y,z,W,H){
  if(!Number.isFinite(x)||!Number.isFinite(z)||typeof PJ!=='function'||typeof SW!=='number'||typeof SH!=='number'||SW<=0||SH<=0)return null;
  const pt=PJ(x,y,z);
  return pt&&Number.isFinite(pt[0])&&Number.isFinite(pt[1])?[pt[0]/SW*W,pt[1]/SH*H]:null;
}
function projectTargetScreen(o){
  const W=typeof innerWidth==='number'?innerWidth:1280,H=typeof innerHeight==='number'?innerHeight:720;
  const mx=Math.min(165,W*.34),my=Math.min(138,H*.28);
  let sx=lastPiePos?lastPiePos[0]:W/2,sy=lastPiePos?lastPiePos[1]:H*.46;
  const actor=findDialogActor(o);
  const targetKey=actor&&actor.n?`npc:${actor.n}`:(o&&o.n?`obj:${o.n}`:'');
  const prevAnchor=projectTargetScreen._anchor||null;
  const sameTarget=!!(prevAnchor&&targetKey&&prevAnchor.key===targetKey&&prevAnchor.W===W&&prevAnchor.H===H);
  const tx=actor?(actor.px!==undefined?actor.px:actor.x):(o&&o.x!==undefined?o.x:null);
  const tz=actor?(actor.pz!==undefined?actor.pz:actor.z):(o&&o.z!==undefined?o.z:null);
  const target=projectUiPoint(tx,1.35,tz,W,H);
  if(target){sx=target[0];sy=target[1]}
  const isNpc=!!(o&&(o.L||o.pts||o.hx!==undefined||o.actor||o.deepConversation));
  let chosenSlot=null;
  if(isNpc&&actor&&typeof pl!=='undefined'){
    const player=projectUiPoint(pl.x,1.35,pl.z,W,H);
    const playerFeet=projectUiPoint(pl.x,0,pl.z,W,H);
    const npcFeet=projectUiPoint(tx,0,tz,W,H);
    if(player&&target&&playerFeet&&npcFeet){
      const midX=(player[0]+target[0])/2,midY=(player[1]+target[1])/2;
      const spread=Math.max(W>=700?245:195,Math.abs(player[0]-target[0])/2+(W>=700?215:175));
      const candidates=[
        [midX-spread,midY],[midX+spread,midY],
        [midX,Math.min(player[1],target[1])-155],
        [midX,Math.max(playerFeet[1],npcFeet[1])+145]
      ];
      const people=[{x:player[0],top:player[1]-42,bottom:playerFeet[1]+8},{x:target[0],top:target[1]-42,bottom:npcFeet[1]+8}];
      const evaluated=candidates.map(([cx,cy],index)=>{
        const x=clamp(cx,mx,W-mx),y=clamp(cy,my,H-my);
        const clampPenalty=(Math.abs(cx-x)+Math.abs(cy-y))*1.8;
        let score=clampPenalty+(W>=700&&index>=2?180:0);
        if(index===0)score+=midX<W*.5?24:0;
        if(index===1)score+=midX>=W*.5?24:0;
        let overlap=0;
        for(const person of people){
          const overlapX=Math.max(0,Math.min(x+150,person.x+38)-Math.max(x-150,person.x-38));
          const overlapY=Math.max(0,Math.min(y+112,person.bottom)-Math.max(y-112,person.top));
          overlap+=overlapX*overlapY;
        }
        score+=overlap;
        return {index,x,y,score,overlap};
      });
      let chosen=evaluated.reduce((best,item)=>item.score<best.score?item:best,evaluated[0]);
      if(sameTarget&&Number.isInteger(prevAnchor.slot)&&evaluated[prevAnchor.slot]){
        const current=evaluated[prevAnchor.slot];
        const severelyBlocked=current.overlap>2400&&chosen.overlap+1600<current.overlap;
        const massivelyBetter=chosen.score+1800<current.score;
        if(!severelyBlocked&&!massivelyBetter)chosen=current;
      }
      chosenSlot=chosen.index;
      sx=chosen.x;sy=chosen.y;
      if(sameTarget&&prevAnchor.slot===chosenSlot){
        const dist=Math.hypot(sx-prevAnchor.x,sy-prevAnchor.y);
        if(dist<4){sx=prevAnchor.x;sy=prevAnchor.y}
        else{sx=prevAnchor.x+(sx-prevAnchor.x)*.22;sy=prevAnchor.y+(sy-prevAnchor.y)*.22}
      }
    }
  }else if(sameTarget&&prevAnchor.slot===null){
    const dist=Math.hypot(sx-prevAnchor.x,sy-prevAnchor.y);
    if(dist<3){sx=prevAnchor.x;sy=prevAnchor.y}
    else{sx=prevAnchor.x+(sx-prevAnchor.x)*.35;sy=prevAnchor.y+(sy-prevAnchor.y)*.35}
  }
  const res=[clamp(Math.round(sx),mx,W-mx),clamp(Math.round(sy),my,H-my)];
  projectTargetScreen._anchor={key:targetKey,slot:chosenSlot,x:res[0],y:res[1],W,H};
  lastPiePos=res;return res;
}
function positionPiePetals(px,py){
  const ring=$('pieRing');if(!ring||!ring.querySelectorAll)return;
  const buttons=ring.querySelectorAll('button'),count=buttons.length||1;
  const W=typeof innerWidth==='number'?innerWidth:1280,H=typeof innerHeight==='number'?innerHeight:720;
  const rx=Math.min(128,Math.max(82,W*.29)),ry=Math.min(94,Math.max(72,H*.2));
  buttons.forEach((bt,idx)=>{
    const ang=-Math.PI/2+(idx/count)*Math.PI*2;
    const dx=Math.round(clamp(px+Math.cos(ang)*rx,86,W-86)-px);
    const dy=Math.round(clamp(py+Math.sin(ang)*ry,86,H-70)-py);
    bt.style.setProperty('--dx',dx+'px');bt.style.setProperty('--dy',dy+'px');
  });
}
function updatePiePos(o){
  const pie=$('pie');if(!pie||pie.hidden||!o)return;
  if(pie.dataset?.mode==='deep'||pie.dataset?.mode==='talk'||pie.dataset?.mode==='npc')return;
  const[px,py]=projectTargetScreen(o);
  if(pie.style&&pie.style.setProperty){pie.style.setProperty('--px',px+'px');pie.style.setProperty('--py',py+'px')}
  positionPiePetals(px,py);
  const dialogue=$('pieDialogue');if(dialogue&&!dialogue.hidden)dialogue.classList.toggle('bottom',py<(typeof innerHeight==='number'?innerHeight:720)*.4);
}
function pieChipText(o,msgTxt,noSeller,enemySeller){
  if(o&&o.pieChip)return o.pieChip;
  if(noSeller)return `🔒 ${o.seller} no está atendiendo`;
  if(enemySeller)return `💀 ${o.seller} · Enemistad (${R(o.seller)})`;
  if(o&&(o.px!==undefined||o.pts||o.hx!==undefined||o.L)&&typeof relTag==='function'&&o.n){
    const rv=R(o.n);
    const parts=[`${relTag(rv)} (${rv>=0?'+':''}${Math.round(rv)})`];
    if(typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.emotion==='function'){
      const mind=typeof NPC_MIND!=='undefined'&&typeof NPC_MIND.getMind==='function'?NPC_MIND.getMind(o.n,o):null;
      const mood=DIALOGUE_WORLD.emotion(o,mind);
      const meta=typeof DIALOGUE_WORLD.moodMeta==='function'?DIALOGUE_WORLD.moodMeta(mood):{icon:'💬',label:mood};
      parts.push(`${meta.icon} ${meta.label}`);
    }
    if(o.L){
      if(o.L.hp<45)parts.push('🩹 herido');
      else if(o.L.h<30)parts.push('🍽️ hambre');
      else if(o.L.thirst<30)parts.push('💧 sed');
      else if(o.L.gl&&o.L.gl.act==='work')parts.push('💼 turno');
    }
    return parts.join(' · ');
  }
  if(msgTxt){
    const fl=String(msgTxt).split('\n')[0].trim();
    if(fl&&fl!==o.n&&fl.length<=44)return fl;
  }
  return '';
}
function shortPieLabel(l){
  let s=String(l||'').replace(/\s+/g,' ').trim();
  if(s.length>76)s=s.replace(/\s*\((?!\$|\+\$|PC\$)[^)]{22,}\)/g,'').trim();
  return s;
}
function pieIconFor(o){
  const n=String((o&&o.n)||'');
  const em=n.match(/^([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]+)/u);
  if(em)return em[1];
  if(o&&(o.px!==undefined||o.pts||o.hx!==undefined||o.L))return '💬';
  if(o&&o.veh)return o.t==='moto'?'🏍️':o.t==='bici'?'🛴':'🚗';
  if(o&&o.b&&o.b.int)return '🏪';
  return '✨';
}
function showPie(o,opts,chipTxt){
  const pie=$('pie'),hub=$('pieHub'),ring=$('pieRing');
  if(!pie||!hub||!ring)return false;
  const d=$('dlg');if(d)d.hidden=true;
  $('scrim').hidden=true;
  if(document.body&&document.body.classList){document.body.classList.toggle('dlg-open',false);document.body.classList.toggle('dock-open',true)}
  pie.hidden=false;
  if(pie.dataset){
    pie.dataset.mode=o&&o.deepConversation?'deep':dlgCat==='talk'?'talk':(o&&(o.L||o.pts||o.hx!==undefined||o.actor))?'npc':'obj';
    pie.dataset.tone=(o&&o.moodTone)||'neutral';
  }
  const[px,py]=projectTargetScreen(o);
  if(pie.style&&pie.style.setProperty){pie.style.setProperty('--px',px+'px');pie.style.setProperty('--py',py+'px')}
  const category=dlgCat&&NPC_CATS.find(c=>c[0]===dlgCat);
  const displayChip=category?`${category[1]} · ${chipTxt||o.n||''}`:chipTxt;
  const chip=$('pieChip');if(chip){chip.textContent=displayChip||'';chip.hidden=!displayChip}
  const relCard=$('npcRelCard');
  if(relCard){
    const npcActor=o&&(o.actor||(o.L||o.pts||o.hx!==undefined?o:null));
    if(npcActor&&npcActor.n&&typeof R==='function'){
      const rv=Math.round(R(npcActor.n));
      const pct=Math.max(4,Math.min(100,Math.round(((rv+20)/75)*100)));
      const col=rv<=-20?'#f43f5e':rv<6?'#94a3b8':rv<20?'#38bdf8':rv<35?'#2dd4bf':rv<50?'#34d399':'#fbbf24';
      const look=(typeof LO!=='undefined'&&npcActor.k!==undefined&&LO[npcActor.k])||{};
      const av=$('npcRelAv');
      if(av&&av.style){
        av.style.setProperty('--npc-skin',look.sk||'#c68642');
        av.style.setProperty('--npc-hair',look.hc||'#1a1410');
        av.style.setProperty('--npc-col',npcActor.c||look.cc||'#3b82f6');
      }
      const initials=String(npcActor.n).split(/[\s,]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
      if($('npcRelInit'))$('npcRelInit').textContent=initials||'👤';
      if($('npcRelName'))$('npcRelName').textContent=npcActor.n;
      const badge=$('npcRelBadge');
      if(badge){badge.textContent=`${typeof relTag==='function'?relTag(rv):''} (${rv>=0?'+':''}${rv})`;badge.style.borderColor=col;badge.style.color=col}
      const fill=$('npcRelFill');
      if(fill&&fill.style){fill.style.width=`${pct}%`;fill.style.background=col}
      const nextEl=$('npcRelNext');
      if(nextEl){
        const perkHint=typeof nextKeyNpcBenefitHint==='function'?nextKeyNpcBenefitHint(npcActor.n,rv):'';
        const nextTier=rv<6?'Próximo: Conocido (6)':rv<20?'Próximo: Confianza (20)':rv<35?'Próximo: Pana (35)':rv<50?'Próximo: Muy Cercano (50)':'Vínculo máximo alcanzado';
        nextEl.textContent=perkHint||nextTier;
      }
      relCard.hidden=false;
    }else relCard.hidden=true;
  }
  const dialogue=$('pieDialogue');
  if(dialogue){
    const isNpcConv=!!(pie.dataset&&(pie.dataset.mode==='npc'||pie.dataset.mode==='talk'||pie.dataset.mode==='deep'));
    if(dialogue.dataset)dialogue.dataset.tone=(o&&o.moodTone)||'neutral';
    if(isNpcConv){
      renderPieDialogue(dialogue,o);
    }else{
      dialogue.hidden=true;
      dialogue.innerHTML='';
    }
    dialogue.classList.toggle('bottom',py<(typeof innerHeight==='number'?innerHeight:720)*.4);
  }
  const nm=String(o.n||'').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\s]+/u,'').split(/[·,(]/)[0].trim()||'Acción';
  if($('pieIc')){
    const icon=!dlgCat&&o&&!o.deepConversation&&typeof placeIcon==='function'
      ?placeIcon(o.b?.int?.id||(o.veh&&o.t==='car'?'vehicle_car':'')):'';
    if(icon)$('pieIc').innerHTML=icon;
    else $('pieIc').textContent=dlgCat?'↩️':(pie.dataset&&(pie.dataset.mode==='npc'||pie.dataset.mode==='talk'||pie.dataset.mode==='deep'))?'✕':pieIconFor(o);
  }
  if($('pieNm'))$('pieNm').textContent=dlgCat?'Volver':(pie.dataset&&(pie.dataset.mode==='npc'||pie.dataset.mode==='talk'||pie.dataset.mode==='deep'))?'Cerrar':nm;
  hub.setAttribute('aria-label',dlgCat?'Volver a las opciones de '+nm:'Cerrar conversación con '+nm);
  hub.onclick=()=>{if(typeof AUDIO!=='undefined')AUDIO.play('ui_click');if(dlgCat){dlgCat=null;piePage=0;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav}else closeDlg()};
  ring.innerHTML='';
  const cleanOpts=opts.filter(([l,f])=>!!f);
  const maxPerPage=cleanOpts.length>6?5:6;
  const totalPages=Math.max(1,Math.ceil(cleanOpts.length/maxPerPage));
  if(piePage>=totalPages)piePage=0;
  const pageItems=cleanOpts.slice(piePage*maxPerPage,(piePage+1)*maxPerPage);
  if(totalPages>1)pageItems.push([`Más ⋯ (${piePage+1}/${totalPages})`,()=>{piePage=(piePage+1)%totalPages;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav;return ''},'cat']);
  const count=pageItems.length||1;
  const W=typeof innerWidth==='number'?innerWidth:1280,H=typeof innerHeight==='number'?innerHeight:720;
  const compact=W<560;
  const shortLandscape=!compact&&H<=540&&W>H;
  const halfBtnW=compact?Math.min(86,Math.round(W*.24)):shortLandscape?Math.min(92,Math.round(W*.16)):104;
  const rx=compact?Math.min(108,Math.max(74,W*.26)):shortLandscape?Math.min(176,Math.max(118,W*.21)):Math.min(156,Math.max(106,W*.16));
  const ry=compact?Math.min(88,Math.max(66,H*.14)):shortLandscape?Math.min(84,Math.max(52,H*.22)):Math.min(112,Math.max(82,H*.17));
  const safeTop=shortLandscape?(o&&o.deepConversation?104:58):(o&&o.deepConversation?176:124);
  const safeBottom=H-(shortLandscape?36:compact?76:62);
  const clampedPx=clamp(px,halfBtnW+14,W-halfBtnW-14);
  const clampedPy=clamp(py,safeTop+(shortLandscape?32:42),safeBottom-(shortLandscape?32:42));
  if(pie.style&&pie.style.setProperty){pie.style.setProperty('--px',Math.round(clampedPx)+'px');pie.style.setProperty('--py',Math.round(clampedPy)+'px')}
  pageItems.forEach(([l,f,cls],idx)=>{
    const ang=-Math.PI/2+(idx/count)*Math.PI*2;
    const rawX=clampedPx+Math.cos(ang)*rx,rawY=clampedPy+Math.sin(ang)*ry;
    const dx=Math.round(clamp(rawX,halfBtnW+10,W-halfBtnW-10)-clampedPx),dy=Math.round(clamp(rawY,safeTop,safeBottom)-clampedPy);
    const bt=document.createElement('button');
    bt.type='button';
    bt.textContent=o.deepConversation||dlgCat==='talk'?formatPCMoneyText(l):shortPieLabel(formatPCMoneyText(l));
    bt.title=formatPCMoneyText(l);
    bt.setAttribute('aria-label',`${idx+1}. ${formatPCMoneyText(l)}`);
    bt.dataset.key=String(idx+1);
    let cName='petal';
    if(cls==='cat')cName+=' cat';
    else if(cls==='soc')cName+=' soc';
    else if(cls==='cls'||/^←|^👋/.test(l))cName+=' back';
    else if(cls==='pri'||/subir|trabajar|entregar|pagar|abonar|alquilar|dormir|duchar|llenar|comer|beber|reparar|hablar|saludar|conversación profunda|cumplir promesa/i.test(l))cName+=' pri';
    else if(cls==='dng'||/amenazar|pelear|negarte|borrar|cancelar|fuga|asaltar|hurtar|bolsillear|estafa|hackear|desacuerdo/i.test(l))cName+=' dng';
    bt.className=cName;
    if(bt.style&&bt.style.setProperty){bt.style.setProperty('--dx',dx+'px');bt.style.setProperty('--dy',dy+'px');bt.style.animationDelay=(idx*22)+'ms'}
    const _pieSeq=typeof _dlgRenderSeq==='number'?_dlgRenderSeq:0;
    bt.onclick=()=>{
      if((typeof _dlgActionBusy!=='undefined'&&_dlgActionBusy)||(typeof _dlgRenderSeq==='number'&&_pieSeq!==_dlgRenderSeq))return;
      if(typeof AUDIO!=='undefined')AUDIO.play('ui_click');
      const isNav=cls==='cat'||/^←|^Más ⋯/.test(l)||(cls==='cls'&&!(o&&o.deepConversation));
      const prevObj=cur;
      if(isNav)o._pieNav=1;
      let r;
      if(typeof _dlgActionBusy!=='undefined')_dlgActionBusy=true;
      try{r=f()}finally{if(typeof _dlgActionBusy!=='undefined')_dlgActionBusy=false}
      if(isNav){delete o._pieNav;return}
      if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.isActive==='function'&&CINEMATICS.isActive()){closeDlg();return}
      const norm=(typeof INTERACTION_ARCH!=='undefined'&&INTERACTION_ARCH.normalizeResult)?INTERACTION_ARCH.normalizeResult(r):null;
      const resStr=norm?norm.message:(r===undefined||r===null||r==='undefined'?'':String(r));
      if(cur!==prevObj&&cur!==null){if(resStr.trim())toast(resStr);return}
      const bubbles=triggerActionVisuals(o,l,resStr,norm);
      if(norm&&!norm.ok&&typeof AUDIO!=='undefined'&&AUDIO.play)AUDIO.play('ui_error');
      if(cur!==prevObj){
        if(resStr){
          const note=actionNotificationText(resStr,bubbles);
          if(note)showSub(o.n,note,4.5);
        }
        return;
      }
      const isNpcMode=!!(pie.dataset&&(pie.dataset.mode==='npc'||pie.dataset.mode==='talk'||pie.dataset.mode==='deep'));
      const exitAction=/despedir|salir|cerrar|pelear|golpear|asaltar|robar|hurtar|bolsillear|subir|abordar|dormir|duchar|viajar/i.test(String(l));
      const keepTalk=dlgCat==='talk'&&/^(?:saludar$|hablar\b|preguntar\b|escuchar cómo se siente|✨ )/i.test(String(l))&&r!==undefined&&r!==null;
      const keepNpcConv=isNpcMode&&!exitAction&&!!resStr.trim();
      const keepOpen=keepTalk||keepNpcConv||(typeof INTERACTION_ARCH!=='undefined'&&INTERACTION_ARCH.shouldKeepRadialOpen&&INTERACTION_ARCH.shouldKeepRadialOpen(o,l,norm||resStr));
      if(keepOpen&&r!==undefined&&r!==null){
        piePage=0;
        const cleanLabel=String(l||'').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u,'').trim();
        if(isNpcMode&&cleanLabel&&!/^más ⋯/i.test(cleanLabel))pushPieDialogueTurn('Tú',cleanLabel,'you');
        const full=String(resStr),quoted=full.match(/«([\s\S]*?)»/),discovery=full.match(/🔍[^\n]*/);
        if(full){
          pieDialogueText=(quoted?quoted[1]:full).trim()+(discovery&&!(quoted&&quoted[1].includes(discovery[0]))?`\n${discovery[0]}`:'');
          pushPieDialogueTurn(o.n,pieDialogueText,'npc');
        }
        show(o,resStr);
        return;
      }
      closeDlg();
      if(resStr){
        const note=actionNotificationText(resStr,bubbles);
        if(note)showSub(o.n,note,5.2);
      }
    };
    ring.appendChild(bt);
  });
  return true;
}
let phoneCheatTapCount=0,phoneCheatTapHour=null;
function isDevCheatAllowed(){
  if(typeof window!=='undefined'&&window.ISLA_DEV_MODE===false)return false;
  if(typeof window!=='undefined'&&window.ISLA_DEV_MODE===true)return true;
  try{if(typeof localStorage!=='undefined'&&localStorage.getItem('islacero_dev_mode')==='1')return true}catch{}
  if(typeof window!=='undefined'&&window.location){
    const h=String(window.location.hostname||''),s=String(window.location.search||'');
    if(/[?&](dev|debug|cheats|sandbox)=1\b/i.test(s))return true;
    if(h==='localhost'||h==='127.0.0.1'||h===''||window.location.protocol==='file:')return true;
    return false;
  }
  return true;
}
function markCheatedSession(){
  if(typeof S!=='undefined'&&S){S.cheated=true;S.cheatCount=(S.cheatCount||0)+1}
}
function cheatDebugUi(){
  if(window.ISLA_PILOT_3D?.debugUi)return window.ISLA_PILOT_3D.debugUi;
  try{return JSON.parse(localStorage.getItem('islacero_3d_debug_ui')||'{}')||{}}catch{return{}}
}
function cheatToggleDebugUi(key){
  const flags={...cheatDebugUi(),[key]:!cheatDebugUi()[key]};
  if(window.ISLA_PILOT_3D?.setDebugUi)window.ISLA_PILOT_3D.setDebugUi(key,flags[key]);
  else try{localStorage.setItem('islacero_3d_debug_ui',JSON.stringify(flags))}catch{}
  phoneCheatMenu();
  return '';
}
function cheatSetHour(hour){
  markCheatedSession();
  S.t=hour*60;
  save();
  return `Hora de prueba: ${String(hour).padStart(2,'0')}:00.`;
}
function cheatSpawnVehicle(type){
  const specs={car:{name:'Carro',len:3.8,wd:1.7,color:'#e63946'},
    moto:{name:'Motocicleta',len:1.9,wd:.65,color:'#facc15'},
    truck:{name:'Camión',len:6,wd:2.1,color:'#38bdf8'},
    bus:{name:'Autobús',len:7,wd:2.3,color:'#22c55e'}};
  const spec=specs[type];
  if(!spec||typeof TR==='undefined'||typeof pl==='undefined')return 'El mundo aún no está listo.';
  markCheatedSession();
  const nearby=TR.filter(v=>Math.hypot(v.x-pl.x,v.z-pl.z)<12).length;
  TR.push({ax:'x',dir:1,t:type,c:spec.color,x:pl.x+3.5+nearby*2,
    z:pl.z+1.5,len:spec.len,wd:spec.wd,v:0,sp:0,st:'parked',
    locked:false,keysInside:true,alarm:false,k:10000+Date.now()%1000000});
  return `${spec.name} de prueba apareció cerca de ti.`;
}
function phoneCheatMenu(){
  if(!isDevCheatAllowed())return;
  const o={n:'🔓 Trucos ocultos · CERO-TEL',phone:1,phoneCheatMenu:1,o:()=>[
    ['🕒 Elegir hora',()=>{show({n:'🕒 Hora de prueba',phone:1,phoneCheatMenu:1,o:()=>[
      ...[0,6,9,12,17,20,23].map(hour=>[`${String(hour).padStart(2,'0')}:00`,()=>cheatSetHour(hour)]),
      ['Volver a trucos',()=>{phoneCheatMenu();return ''}]
    ]},'Cambia la hora sin avanzar días ni misiones.');return ''},'pri'],
    ['🚘 Aparecer vehículo',()=>{show({n:'🚘 Vehículos de prueba',phone:1,phoneCheatMenu:1,o:()=>[
      ...['car','moto','truck','bus'].map((type,index)=>[['Carro','Motocicleta','Camión','Autobús'][index],()=>cheatSpawnVehicle(type)]),
      ['Volver a trucos',()=>{phoneCheatMenu();return ''}]
    ]},'El vehículo aparece estacionado cerca y sin seguro.');return ''},'pri'],
    [`🎥 Controles de cámara (Ajustes): ${cheatDebugUi().cameraControls?'ON':'OFF'}`,()=>cheatToggleDebugUi('cameraControls')],
    [`🕹️ Stick derecho: ${cheatDebugUi().lookStick?'ON':'OFF'}`,()=>cheatToggleDebugUi('lookStick')],
    [`🧪 Laboratorio de personaje (?dev=1): ${cheatDebugUi().protagonistLab?'ON':'OFF'}`,()=>cheatToggleDebugUi('protagonistLab')],
    ['💵 Recibir PC$10,000',()=>{markCheatedSession();S.m=(Number(S.m)||0)+100;save();return 'Recibiste PC$10,000 en efectivo.'}],
    ['❤️ Restaurar salud',()=>{markCheatedSession();S.hp=100;save();return 'Salud restaurada al 100%.'}],
    ['✨ Rellenar necesidades',()=>{markCheatedSession();S.h=100;S.thirst=100;S.e=100;S.y=100;save();return 'Hambre, sed, energía e higiene al máximo.'}],
    ['🚔 Limpiar búsqueda y multas',()=>{markCheatedSession();clearPolice();save();return 'Expediente policial limpio.'}],
    ['📱 Recargar batería y datos',()=>{markCheatedSession();S.phone.bat=100;S.phone.data=1000;save();return 'CERO-TEL recargado: 100% y 1,000 MB.'}]
  ]};
  show(o,'⚠️ Panel de desarrollador activado (usar trucos marca esta partida como partida de pruebas).');
}
function phoneCheatTap(){
  if(!isDevCheatAllowed())return;
  if(!cur||!cur.phone||cur.phoneCheatMenu)return;
  const hourKey=`${S.d||1}:${Math.floor((S.t||0)/60)}`;
  if(hourKey!==phoneCheatTapHour){phoneCheatTapHour=hourKey;phoneCheatTapCount=0}
  phoneCheatTapCount++;
  if(phoneCheatTapCount>=6){phoneCheatTapCount=0;phoneCheatMenu()}
}
function show(o,m,html){_dlgRenderSeq++;const attendant=o.seller?servingSeller(o.seller,o.x,o.z):null;if(!m&&!html&&o.b?.int?.id==='armeria'&&o.k==='counter'&&attendant&&!isEnemy(attendant)&&typeof COMBAT!=='undefined')return COMBAT.openArmoryDlg('',o);
if(!m&&!html&&!o._storeView&&typeof isStorefrontTarget==='function'&&isStorefrontTarget(o)&&(!o.seller||(attendant&&!isEnemy(attendant))))return openStorefront(o);if(phoneFlowDepth&&o.phone===undefined)o={...o,phone:1};const invPopup=$('invSelectedActions');if(invPopup)invPopup.remove();const prevDlgTitle=dlgObj&&dlgObj.n?String(dlgObj.n):'';
const sameDeepNpc=!!(o&&dlgObj&&o.deepConversation&&dlgObj.deepConversation&&o.n===dlgObj.n);const isNewObj=o!==dlgObj&&!sameDeepNpc;if(isNewObj){dlgObj=o;dlgCat=null;piePage=0;pieDialogueText='';pieDialogueLog=[]}else if(sameDeepNpc){dlgObj=o;piePage=0}
cur=o;const d=$('dlg'),lk=!!(o.lock&&o.lock());
const isModal=!!(o.phone||o.invModal||lk||typeof o.lock==='function'||o.modal||(o.n&&/Menú Principal|Crear personaje|Gráficos|Controles|CERO-TEL/i.test(o.n)));
const isLiveDock=!isModal;
const noSeller=o.seller&&!attendant;
const enemySeller=!noSeller&&attendant&&isEnemy(attendant);
let msgTxt=(m!==undefined&&m!==null&&m!=='undefined')?String(m):(o.i||(typeof o.d==='string'?o.d:`${o.n||'Isla Cero'}`));
if(!msgTxt||msgTxt==='undefined')msgTxt=o.n||'…';
if(o&&o.deepConversation){
  const quote=String(msgTxt).match(/«([\s\S]*?)»/);
  pieDialogueText=(quote?quote[1]:String(msgTxt)).replace(/^[^:]+:\s*/,'').trim();
  if(pieDialogueText)pushPieDialogueTurn(o.n,pieDialogueText,'npc');
}else if(isNewObj&&o&&(o.L||o.pts||o.hx!==undefined||o.actor)&&!o.phone&&!noSeller&&!enemySeller){
  const quote=String(msgTxt).match(/«([\s\S]*?)»/);
  const intro=quote?quote[1].trim():(msgTxt&&msgTxt!==o.n&&msgTxt!=='…'?String(msgTxt).trim():'');
  if(intro){pieDialogueText=intro;pushPieDialogueTurn(o.n,intro,'npc')}
  else{
    const fallback=o.sh&&o.sht>tm?String(o.sh).trim():'Te mira atento esperando qué le dices.';
    pieDialogueText=fallback;pushPieDialogueTurn(o.n,fallback,'npc');
  }
}
const canBreakInUnattended=!!(S.inv&&(S.inv.includes('ganzua')||S.inv.includes('usb')));
if(noSeller&&!m){const sn=findNpc(o.seller);const actN=sn&&sn.L&&sn.L.gl?({eat:'comer al colmado',bank:'hacer una diligencia al banco',med:'la botica',rest:'descansar un momento',back:'volver a su puesto'}[sn.L.gl.act]||'hacer una diligencia'):null;const why=!sn||!sn.vis?'fuera de horario laboral':actN?`salió a ${actN}`:'se alejó del mostrador';msgTxt=`🔒 Mostrador cerrado — Caja y vitrina aseguradas:\n${o.seller} no está atendiendo ahora (${why}).\n\nEl local permanece asegurado hasta que regrese.${canBreakInUnattended?'':' (Sin ganzúa ni USB no puedes forzarlo.)'}`}
if(enemySeller&&!m)msgTxt=`💀 Puerta cerrada — Enemistad:\n${o.seller} te niega el servicio por problemas pasados (Relación: ${R(o.seller)}). Disculpa el daño ($25) para volver a ser atendido.`;
if(!noSeller&&!enemySeller&&!m&&o.b&&o.b.int&&o.seller&&typeof ECO!=='undefined'){const vn=ECO.onVisitShop(o.b.int.id,o.seller);if(vn)msgTxt+='\n\n'+vn}
msgTxt=formatPCMoneyText(msgTxt);
dlgLastMsg=msgTxt;
const initialBubbles=isLiveDock&&!noSeller&&(isNewObj||(sameDeepNpc&&m))?triggerActionVisuals(o,'',msgTxt):[];
const rawOpts=[...(enemySeller?[['🕊️ Pedir disculpas a '+o.seller+' ($25)',()=>{if(S.m<25)return 'Necesitas $25.';S.m-=25;addR(o.seller,24);return `${o.seller} acepta tus disculpas. Ya puedes volver a comprar aquí.`}],...(o.theft&&canBreakInUnattended?o.theft():[])]:noSeller?(o.theft&&canBreakInUnattended?o.theft():[]):(o.o?o.o():[])),...(typeof NEIGHBOR_UTILS!=='undefined'&&((typeof NP!=='undefined'&&NP.includes(o))||(typeof AM!=='undefined'&&AM.includes(o)))?NEIGHBOR_UTILS.npcOptions(o):[]),...(typeof NARRATIVE_DIRECTOR!=='undefined'&&((typeof NP!=='undefined'&&NP.includes(o))||(typeof AM!=='undefined'&&AM.includes(o)))?NARRATIVE_DIRECTOR.npcOptions(o):[])].filter(opt=>!o.phone||!/^←\s/.test(String(opt[0]||'')));
const isNpcDlg=!o._animalia&&!o.animal&&!o.species&&o.t!=='dog'&&!o.phone&&!noSeller&&!enemySeller&&(o.pts||o.hx!==undefined||o.L)&&rawOpts.length>5;
const isShopDlg=!o.phone&&!noSeller&&!enemySeller&&!isNpcDlg&&!!(o.b&&o.b.int);
let opts=isShopDlg?collapseShopItems(rawOpts,o):rawOpts;
if(isNpcDlg){
  const g=groupNpcOpts(rawOpts);
  if(dlgCat&&(!g[dlgCat]||!g[dlgCat].length)){dlgCat=null}
  if(!dlgCat){
    const unmet=typeof S!=='undefined'&&S.met&&!S.met[o.n];
    const deepOpt=g.talk.find(x=>/^💬 Conversación profunda/i.test(String(x[0]||'')));
    const canDeep=!!(deepOpt&&typeof LIFE!=='undefined'&&typeof LIFE.conversationAvailability==='function'&&LIFE.conversationAvailability(o).ok);
    const quickTalk=unmet
      ?(g.talk.find(x=>/^saludar$/i.test(String(x[0]||'')))||g.talk.find(x=>/^hablar$/i.test(String(x[0]||''))))
      :(canDeep?deepOpt:(g.talk.find(x=>/^hablar$/i.test(String(x[0]||'')))||g.talk.find(x=>/^saludar$/i.test(String(x[0]||'')))));
    opts=g.urgent.length<=2
      ?g.urgent.map(u=>[u[0],u[1],'pri'])
      :[...g.urgent.slice(0,2).map(u=>[u[0],u[1],'pri']),[`⚡ Más de misión (${g.urgent.length})`,()=>{dlgCat='urgent';piePage=0;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav;return ''},'pri']];
    // Si el NPC tiene una misión disponible para iniciar, ponerla al primer clic (sin buscar en submenús)
    const missionStartOpt=g.story.find(x=>/\[Cap\.\s*\d|\[Secundaria\]/i.test(String(x[0]||'')));
    if(missionStartOpt&&!opts.some(x=>x[0]===missionStartOpt[0])){
      opts.push([missionStartOpt[0],missionStartOpt[1],'pri']);
    }
    if(quickTalk&&!opts.some(x=>x[0]===quickTalk[0]))opts.push([quickTalk[0],quickTalk[1],g.urgent.length||missionStartOpt?'soc':'pri']);
    if(opts.length<2){
      const smartAction=g.story[0]||g.social.find(x=>/^(🕊️|🤝 Hacerse Pana|❤️ Proponer)/i.test(String(x[0]||'')));
      if(smartAction&&!opts.some(x=>x[0]===smartAction[0]))opts.push([smartAction[0],smartAction[1],'soc']);
    }
    NPC_CATS.forEach(([k,lb])=>{if(g[k].length)opts.push([`${lb} (${g[k].length})`,()=>{dlgCat=k;piePage=0;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav;return ''},'cat'])});
  }else{
    opts=[...g[dlgCat]];
  }
}else if(isShopDlg&&opts.length>6){
  const g=groupShopOpts(opts);
  if(dlgCat&&(!g[dlgCat]||!g[dlgCat].length)){dlgCat=null}
  if(!dlgCat){
    opts=[];
    SHOP_CATS.forEach(([k,lb])=>{if(g[k].length)opts.push([`${lb.split(' ')[0]} ${lb.split(' ')[1]||''}`.trim()+` (${g[k].length})`,()=>{dlgCat=k;piePage=0;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav;return ''},'cat'])});
  }else{
    opts=[...g[dlgCat],['← Volver',()=>{dlgCat=null;piePage=0;o._pieNav=1;show(o,dlgLastMsg);delete o._pieNav;return ''},'cls']];
  }
}
const usePie=isLiveDock&&!html;
if(usePie){
  if(opts.some(x=>!!x[1])){
    if(showPie(o,opts,pieChipText(o,m,noSeller,enemySeller)))return;
  }else{
    closeDlg();
    const note=actionNotificationText(msgTxt,initialBubbles);
    if(note)showSub(o.n,note,5.0);
    return;
  }
}
if($('pie'))$('pie').hidden=true;
d.hidden=false;$('scrim').hidden=isLiveDock;
if(d.classList){d.classList.toggle('phone',!!o.phone);d.classList.toggle('phone-launcher',!!o.phoneLauncher);d.classList.toggle('phone-recent',!!o.phoneRecent);d.classList.toggle('phone-inline',!!o.phoneInline);d.classList.toggle('live-dock',isLiveDock)}
if(document.body&&document.body.classList){document.body.classList.toggle('dlg-open',!isLiveDock);document.body.classList.toggle('dock-open',isLiveDock)}
$('dx').hidden=lk||!!o.phone;$('tabs').hidden=true;$('mm').hidden=!(o.phone&&o.mapView);
const phoneNav=$('phone-nav');if(phoneNav)phoneNav.hidden=!o.phone;
$('phone-home').classList.toggle('on',!!o.phoneLauncher);$('phone-recents').classList.toggle('on',!!o.phoneRecent);
const catMeta=dlgCat===['urgent'][0]?['urgent','⚡ Urgentes y Misiones']:(dlgCat&&(NPC_CATS.find(c=>c[0]===dlgCat)||SHOP_CATS.find(c=>c[0]===dlgCat)));
$('dt').textContent=formatPCMoneyText(catMeta?`${o.n} · ${catMeta[1]}`:o.n);
if(o.phone)updatePhoneStatusBar();
const nextViewTitle=o&&o.n?String(o.n):'';
const preserveScroll=!!(prevDlgTitle&&nextViewTitle&&prevDlgTitle===nextViewTitle);
const prevDbScroll=preserveScroll&&$('dbody')?$('dbody').scrollTop:0;
const prevDoScroll=preserveScroll&&$('do')?$('do').scrollTop:0;
const prevListEl=preserveScroll&&typeof document!=='undefined'?document.querySelector('#dv .store-list'):null;
const prevListScroll=prevListEl?prevListEl.scrollTop:0;
const dm=$('dm');dm.textContent=msgTxt;
if(dm.classList){dm.classList.toggle('pop',false);if(m){void dm.offsetWidth;dm.classList.toggle('pop',true)}}
const db=$('dbody');if(db&&!preserveScroll)db.scrollTop=0;
const dv=$('dv');if(html&&!noSeller&&!enemySeller){dv.innerHTML=formatPCMoneyText(html);dv.hidden=false;dm.hidden=true}else{dv.innerHTML='';dv.hidden=true;dm.hidden=false}
const b=$('do');b.innerHTML='';if(!preserveScroll)b.scrollTop=0;
if(preserveScroll){
  const restore=()=>{
    if(db&&prevDbScroll>0)db.scrollTop=prevDbScroll;
    if(b&&prevDoScroll>0)b.scrollTop=prevDoScroll;
    const nl=typeof document!=='undefined'?document.querySelector('#dv .store-list'):null;
    if(nl&&prevListScroll>0)nl.scrollTop=prevListScroll;
  };
  restore();
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(restore);
}
if(typeof positionStoreItemCard==='function')requestAnimationFrame(positionStoreItemCard);
if(!lk&&!o.phone&&!o.hideCloseOption)opts.push(['Cerrar',null]);opts.forEach(([l,f,cls])=>{const x=document.createElement('button');
if(o.phone){
  const label=formatPCMoneyText(String(l)),emoji=/^(\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\uFE0E)?)*)\s+(.+)$/u.exec(label);
  const isBack=label.startsWith('←');
  const icon=emoji?emoji[1]:isBack?'↩':!f||cls==='cls'?'×':cls==='dng'?'!':cls==='cat'?'▦':cls==='pri'?'✦':'◉';
  const title=emoji?emoji[2]:isBack?label.slice(1).trim():label;
  const iconEl=document.createElement('span');iconEl.className='phone-action-icon';iconEl.setAttribute('aria-hidden','true');iconEl.textContent=icon;
  const labelEl=document.createElement('span');labelEl.className='phone-action-label';labelEl.textContent=title;
  x.classList.add('phone-action');x.setAttribute('aria-label',label);x.append(iconEl,labelEl);
  if(isBack)x.classList.add('phone-back');
}else x.textContent=formatPCMoneyText(l);
if(cls)x.className=cls;else if(!f)x.className='cls';else if(/amenazar|pelear|negarte|borrar|cancelar|fuga|asaltar|hurtar|bolsillear|estafa|hackear/i.test(l))x.className='dng';else if(/subir|trabajar|entregar|pagar|abonar|reiniciar|alquilar|dormir|duchar|llenar/i.test(l))x.className='pri';
if(o.phone){x.classList.add('phone-action');if(String(l).startsWith('←'))x.classList.add('phone-back')}
const _btnSeq=_dlgRenderSeq;
x.onclick=()=>{
  if(_dlgActionBusy||_btnSeq!==_dlgRenderSeq)return;
  if(typeof AUDIO!=='undefined')AUDIO.play('ui_click');
  if(!f){closeDlg();return}
  const isNav=cls==='cat'||/^←/.test(l),before=cur;
  const previous=before?.phone&&!isNav?capturePhoneView():null;
  let r;
  _dlgActionBusy=true;
  try{
    if(before?.phone){
      phoneFlowDepth++;
      try{r=f()}finally{phoneFlowDepth--}
    }else r=f();
  }finally{_dlgActionBusy=false}
  if(cur!==before){
    const last=phoneHistory.at(-1)?.o;
    if(isNav&&cur?.phone&&last?.n===cur.n)phoneHistory.pop();
    if(previous&&cur?.phone&&!cur.phoneLauncher&&cur.n!==before.n&&last!==before)phoneHistory.push(previous);
    if(typeof r==='string'&&r.trim()&&r!=='undefined')toast(r);
    return;
  }
  if(isLiveDock&&!isNav)triggerActionVisuals(o,l,r);
  if(r===''||r===undefined||r===null||r==='undefined')return;
  if(o.phoneInline||o.refreshPhone){
    if(o.refreshPhone)o.refreshPhone();
    toast(String(r));
    return;
  }
  show(o,String(r));
};
b.appendChild(x)})}
function phoneRunAction(index){const buttons=$('do').querySelectorAll('button');if(buttons[index])buttons[index].click()}
function drawMap(){if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.drawIslandMap){WORLD_EXP.drawIslandMap();return}const mc=$('mm'),g=mc.getContext('2d'),W=mc.width,H=mc.height;
const mx=x=>(x+52)/172*W,mz=z=>(z+126)/176*H;
g.fillStyle='#5c5f66';g.fillRect(0,0,W,H);
g.fillStyle='#2b7da3';g.fillRect(mx(106),0,W-mx(106),H);
g.fillStyle='#c9a66b';g.fillRect(mx(-38),mz(-38),mx(38)-mx(-38),mz(38)-mz(-38));
g.fillStyle='#9fb0c4';g.fillRect(mx(-38),mz(-112),mx(38)-mx(-38),mz(-38)-mz(-112));
g.fillStyle='#787d84';g.fillRect(mx(38),mz(-38),mx(106)-mx(38),mz(38)-mz(-38));
g.fillStyle='#e8d59a';g.fillRect(mx(38),mz(-112),mx(106)-mx(38),mz(-38)-mz(-112));
g.fillStyle='#f4d58d';g.fillRect(mx(92),mz(-112),mx(106)-mx(92),mz(-38)-mz(-112));
g.strokeStyle='#3d424d';g.lineWidth=6;
g.beginPath();g.moveTo(mx(0),mz(-112));g.lineTo(mx(0),mz(38));g.moveTo(mx(76),mz(-112));g.lineTo(mx(76),mz(38));g.moveTo(mx(-38),mz(0));g.lineTo(mx(106),mz(0));g.moveTo(mx(-38),mz(-76));g.lineTo(mx(106),mz(-76));g.stroke();
g.strokeStyle='#2b1d14';g.lineWidth=2;g.strokeRect(mx(-38),mz(-112),mx(106)-mx(-38),mz(38)-mz(-112));
g.font='800 10px system-ui';g.textAlign='center';g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2.5;
[['DISTRITO CENTRAL',0,-98],['COSTA DORADA',72,-98],['BARRIO SUR',0,28],['ZONA INDUSTRIAL',72,28],['MAR',113,-38]].forEach(([t,x,z])=>{g.strokeText(t,mx(x),mz(z));g.fillText(t,mx(x),mz(z))});
B.filter(b=>b.int).forEach(b=>{const id=b.int.id;g.fillStyle=id.startsWith('gas')?'#ef4444':id==='comisaria'?'#3b82f6':(id==='clinica'||id==='botica'||id==='coop')?'#10b981':id==='pawn'?'#a855f7':id==='casino'?'#ec4899':id==='planta'?'#06b6d4':id==='academia'?'#6366f1':id==='ayuntamiento'?'#f59e0b':'#ffb703';g.fillRect(mx(b.x)-3,mz(b.z)-3,6,6)});
const tp=taskPos();if(tp){g.fillStyle='#ffbe0b';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(mx(tp[0]),mz(tp[1]),6,0,7);g.fill();g.stroke()}
g.fillStyle='#3a86ff';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.arc(mx(pl.x),mz(pl.z),5.5,0,7);g.fill();g.stroke()}
function fridayDlg(){S.friDone=1;let doneF=0;const o={n:'Mikey — Día de cobro',lock:()=>!doneF,d:'Mikey te cierra el paso con calma fría: «Viernes, compadre. La isla no gira gratis. ¿Trajiste al menos $20 o vas a hacer un trabajito pa quedar a mano?»',o:()=>doneF?[]:[
[`Abonar $20 de la deuda (tienes $${S.m})`,()=>{if(S.m<20)return 'No tienes $20 encima.';doneF=1;return payDebt(20)}],
['Aceptar recado al callejón para cubrir la semana',()=>{doneF=1;return startDrop(true)}],
['Negarte a pagar',()=>{doneF=1;S.debt=Math.round(S.debt*1.15);H('c',-10);addR('Mikey',-15);anm(NP[2],'punch',2);anm(pl,'hit',2);S.hp=Math.max(10,S.hp-12);news('Mikey te apretó por atrasarte con la deuda.');return `Mikey te empuja contra la pared: «Sube a $${S.debt}. La próxima no vengo solo.»`}]]};show(o)}
const DATA_PACKS=[
  {id:'small',n:'Recarga pequeña',price:2,mb:80,days:3},
  {id:'daily',n:'Paquete diario',price:4,mb:200,days:1},
  {id:'weekly',n:'Paquete semanal',price:8,mb:700,days:7},
  {id:'monthly',n:'Plan mensual',price:15,mb:2500,days:30}
];
function phoneBatState(){const b=Math.round((S.phone&&S.phone.bat)||0);return b<=0?'agotada':b<15?'critica':b<30?'baja':b<=60?'media':'alta'}
function drainBat(n){if(!S.phone)S.phone={bat:88,data:120,plan:'prepago',planExp:0,sound:1};S.phone.bat=Math.max(0,+(S.phone.bat-(n||1)).toFixed(1));return S.phone.bat}
function chargePhone(cost,place){if(!S.phone)return '';
  if(cost===0&&!homePower(place||'cuarto_p2'))return '⚡ No hay electricidad en tu vivienda para cargar el teléfono. Instala un inversor o carga en un negocio ($2).';
  if(cost===0&&typeof consumeHomePower==='function'){
    const p=consumeHomePower(55,place||'cuarto_p2','cargar CERO-TEL');
    if(!p.ok)return p.reason;
  }
  if(cost>0){if(S.m<cost)return `Cargar el teléfono cuesta $${cost}.`;S.m-=cost}
  S.phone.bat=100;return `🔋 CERO-TEL cargado al 100%${cost?` (-$${cost} en ${place})`:' (gratis en casa)'}.`}
function buyDataPack(id,payMode){const pk=DATA_PACKS.find(x=>x.id===id);if(!pk)return 'Paquete inválido.';
  const err=payFunds(pk.price,payMode||'cash');if(err)return err;
  S.phone.data=Math.round((S.phone.data||0)+pk.mb);S.phone.plan=pk.n;S.phone.planExp=Math.max(S.phone.planExp||0,S.d)+pk.days;
  return `📡 Recarga aplicada: ${pk.n} (+${pk.mb} MB · vigente hasta día ${S.phone.planExp}). Saldo datos: ${S.phone.data} MB.`}
function useData(mb){if(!S.phone)return false;if(phoneOnWifi())return true;if((S.phone.data||0)<mb)return false;S.phone.data=Math.max(0,+(S.phone.data-mb).toFixed(1));return true}
function dataPackDlg(place,fromPhone,notice=''){
  const buildOps=()=>{const ops=[];
    DATA_PACKS.forEach(pk=>{
      ops.push([`💵 Comprar ${pk.n} (+${pk.mb}MB · $${pk.price} efectivo)`,()=>{const r=buyDataPack(pk.id,'cash');toast(r);dataPackDlg(place,fromPhone,r);return ''}]);
      if(S.cards.cero||S.cards.coop){const bk=S.cards.coop&&(S.banks.coop||0)>=pk.price?'coop':S.cards.cero?'cero':'coop';ops.push([`💳 Comprar ${pk.n} (+${pk.mb}MB · $${pk.price} tarjeta)`,()=>{const r=buyDataPack(pk.id,bk);toast(r);dataPackDlg(place,fromPhone,r);return ''}])}
    });
    if(fromPhone)ops.push(['← Volver al Inicio',()=>{menu('home');return ''}]);
    return ops};
  if(!fromPhone&&typeof showStorefront==='function'){
    showStorefront(`Recargas CERO-NET · ${place||'Tienda'}`,`Datos actuales: ${Math.round(S.phone.data||0)} MB · Plan: ${S.phone.plan||'prepago'}`,buildOps,'compras',notice);
    return;
  }
  const body=`Recargas Móviles CERO-NET (${place||'Tienda'})\nDatos actuales: ${Math.round(S.phone.data||0)} MB · Plan: ${S.phone.plan||'prepago'}\nEfectivo: $${S.m} · Banco: $${S.bank||0}`;
  const html=`<div class="card"><h4><span>📡 Paquetes de Datos Móviles</span><span>${Math.round(S.phone.data||0)} MB</span></h4>`
    +DATA_PACKS.map(pk=>`<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--bd)"><span><b>${pk.n}</b> · ${pk.mb} MB (${pk.days}d)</span><strong>$${pk.price}</strong></div>`).join('')+`</div>`;
  show({n:`📡 Datos Móviles · ${place||'CERO-NET'}`,phone:fromPhone?1:0,o:buildOps},body,html)}
function phoneDeadScreen(){
  const body='🪫 Batería del CERO-TEL agotada (0%).\nLas aplicaciones del móvil están bloqueadas hasta que recargues el dispositivo (puedes seguir accediendo a los Ajustes del juego).\n\nPuedes:\n• Recargarlo gratis en tu vivienda (si hay luz)\n• Cargar por $2 en Colmado de Rosa, Café Cristal o Hotel Sol Dorado\n• Usar un Cargador Portátil (Powerbank) desde tu inventario';
  const html=`<div class="card" style="text-align:center;border-color:var(--bad)"><div style="font-size:36px">🪫</div><h4 style="justify-content:center;color:var(--bad)">Batería Agotada (0%)</h4><p style="margin:4px 0;color:var(--mut)">Recarga tu CERO-TEL en casa, un local ($2) o con un Powerbank. Los ajustes generales del juego siguen disponibles.</p></div>`;
  const o={n:'🪫 CERO-TEL Descargado',phone:1,o:()=>[
    ...(S.inv.includes('powerbank')?[['🔋 Usar Cargador Portátil (Powerbank +65%)',()=>{const i=S.inv.indexOf('powerbank');if(i>=0){S.inv.splice(i,1);S.phone.bat=65;toast('🔋 CERO-TEL encendido (65%).');menu('home')}return ''}]]:[]),
    ['⚙️ Ajustes del juego (Gráficos, Audio, Controles)',()=>{appAjustes(true);return ''}]
  ]};
  show(o,body,html)}
function appIdentidad(){if(S.phone.bat<=0){phoneDeadScreen();return}
  const name=esc(S.playerName||'Alex'),lvN=typeof EDU!=='undefined'?EDU.lvlName():(['Sin título','Bachillerato','Técnico Universitario'][S.edu.lvl||0]);
  const docs=[
    ['🚗','Licencia de conducir',!!S.lic,'Comisaría Metropolitana · $40 y examen'],
    ['📜','Permiso de comercio',!!S.perm,'Comisaría Metropolitana · $85']
  ];
  const html=`<div class="id-heading"><span>MI DOCUMENTO</span><strong>${S.idDoc?'Identidad verificada':'Identidad pendiente'}</strong><small>${S.idDoc?'Tu cédula está disponible en el teléfono.':'Tramita tu cédula para identificarte en la isla.'}</small></div>`
    +`<div class="id-card ${S.idDoc?'':'id-card-pending'}"><div class="id-card-top"><span>REPÚBLICA DE CERO</span><span>REGISTRO CIVIL</span></div><div class="id-card-main"><div class="id-portrait" aria-hidden="true">${name.trim().charAt(0).toUpperCase()}</div><div><small>TITULAR</small><strong>${name}</strong><small>DOCUMENTO</small><b>Cédula insular</b></div></div><div class="id-card-bottom"><span>${S.idDoc?'● VIGENTE':'○ NO EMITIDA'}</span><span>${S.idDoc?'Identidad confirmada':'Sin número asignado'}</span></div></div>`
    +(!S.idDoc?`<div class="id-notice"><strong>Solicita tu cédula · $15</strong><span>Ayuntamiento (8:00–18:00) o Comisaría Metropolitana (24 h).</span></div>`:'')
    +`<div class="id-section-title">Otros documentos <span>${docs.filter(d=>d[2]).length} de ${docs.length}</span></div>`
    +docs.map(([icon,title,issued,where])=>`<div class="id-document"><span class="id-document-icon">${icon}</span><div><strong>${title}</strong><small>${issued?'Disponible en tu expediente':where}</small></div><span class="id-document-status ${issued?'issued':''}">${issued?'Vigente':'Pendiente'}</span></div>`).join('')
    +`<div class="id-section-title">Formación</div><div class="id-document"><span class="id-document-icon">🎓</span><div><strong>${esc(lvN)}</strong><small>Consulta tu CV y cursos en Educación.</small></div></div>`;
  show({n:'Identidad',phone:1,refreshPhone:appIdentidad,o:()=>[
    ['✏️ Cambiar mi nombre',()=>{const raw=typeof prompt==='function'?prompt('Escribe tu nombre personalizado:',S.playerName||'Alex'):'';const clean=String(raw||'').trim().slice(0,24);if(clean){S.playerName=clean;save();toast(`🏷️ Nombre actualizado a «${clean}».`);appIdentidad()}return ''}],
    ['🗺️ Ver oficinas en el mapa',()=>{menu('map');return ''}],
    ['🎓 Abrir CV y cursos',()=>{eduDlg(false);return ''}]
  ]},'Documentos del personaje',html)}
function npcPaymentRoster(){
  const people=typeof NP!=='undefined'&&typeof AM!=='undefined'?NP.concat(AM):[];
  const unique=new Map();
  people.forEach(n=>{if(n&&n.n&&n.t!=='dog'&&!unique.has(n.n))unique.set(n.n,n)});
  return Array.from(unique.values()).sort((a,b)=>{
    const rank=n=>n.n==='Mikey'?0:n.clerk?1:2;
    return rank(a)-rank(b)||a.n.localeCompare(b.n,'es')
  })
}
function npcPaymentsApp(page,name){
  const accounts=bankAccounts();
  const openBanks=['coop','cero'].filter(key=>accounts[key]);
  if(!openBanks.length){
    show({n:'💸 Pagos a NPC y comercios',phone:1,o:()=>[['← Volver al banco',()=>{appBanco();return ''}]]},
      'Aún no tienes ninguna cuenta bancaria abierta.\nVisita Banco de Cero o Cooperativa Popular del Sur para abrir una cuenta antes de enviar transferencias.');
    return;
  }
  const roster=npcPaymentRoster(),pageSize=8,maxPage=Math.max(0,Math.ceil(roster.length/pageSize)-1);
  page=Math.max(0,Math.min(maxPage,Math.floor(Number(page)||0)));
  const activeAccountSummary=openBanks.map(k=>`${k==='coop'?'Cooperativa Sur':'Banco de Cero'}: $${(S.banks&&S.banks[k])||0}`).join(' · ');
  if(name){
    const npc=roster.find(person=>person.n===name);
    if(!npc){show({n:'💸 Pagos NPC',phone:1,o:()=>[['← Volver al banco',()=>{appBanco();return ''}]]},'No se encontró a esa persona en la isla.');return}
    const pendingLoan=(S.npcSocial&&Array.isArray(S.npcSocial.requests))
      ?S.npcSocial.requests.find(r=>r&&r.npc===name&&r.status==='accepted'&&r.loanRemaining>0):null;
    const amounts=[10,20,50,100],options=[];
    const mikeyDue=name==='Mikey'?(typeof mikeyTotalDebt==='function'?mikeyTotalDebt():(S.debt||0)):0;
    const gatoDue=name==='El Gato, empeñero'&&typeof npcLoanTotalFor==='function'?npcLoanTotalFor('El Gato, empeñero'):0;
    if(name==='Mikey'&&mikeyDue>0){
      [20,50,mikeyDue].map(amount=>Math.min(amount,mikeyDue)).filter((amount,index,all)=>amount>0&&all.indexOf(amount)===index).forEach(amount=>{
        options.push([`🧾 Abonar $${amount} a tu deuda con Mikey`,()=>{
          const bk=npcTransferBank(amount);
          toast(bk?payMikeyDebtFromBank(bk,amount):'No tienes saldo suficiente en una cuenta bancaria abierta.');
          npcPaymentsApp(page,name);return ''
        }])
      });
    }
    if(name==='El Gato, empeñero'&&gatoDue>0){
      [50,gatoDue].map(amount=>Math.min(amount,gatoDue)).filter((amount,index,all)=>amount>0&&all.indexOf(amount)===index).forEach(amount=>{
        options.push([`🧾 Abonar $${amount} a tu préstamo con El Gato`,()=>{
          const bk=npcTransferBank(amount);
          if(!bk){toast('No tienes saldo suficiente en una cuenta bancaria abierta.');npcPaymentsApp(page,name);return ''}
          const res=npcBankTransfer('El Gato, empeñero','send',amount,bk);
          if(res.startsWith('Transferiste $')){
            const applied=typeof applyNpcLoanPayment==='function'?applyNpcLoanPayment('El Gato, empeñero',amount):0;
            const left=typeof npcLoanTotalFor==='function'?npcLoanTotalFor('El Gato, empeñero'):0;
            if(typeof addR==='function')addR('El Gato, empeñero',3);
            if(typeof save==='function')save();
            toast(left?`Abonaste $${applied} a tu préstamo con El Gato. Pendiente: $${left}.`:'¡Saldaste tu préstamo con El Gato desde el banco!');
          }else toast(res);
          npcPaymentsApp(page,name);return ''
        }])
      });
    }
    if(pendingLoan){
      options.push([`↙️ Cobrar préstamo pendiente ($${pendingLoan.loanRemaining}) a ${name}`,()=>{
        const bk=openBanks[0];
        const due=pendingLoan.loanRemaining;
        const result=npcBankTransfer(name,'receive',due,bk);
        if(result.startsWith('Recibiste $')){
          pendingLoan.loanRemaining=0;
          pendingLoan.loanStatus='repaid';
          pendingLoan.repaidDay=S.d||1;
          if(typeof addR==='function')addR(name,2);
          if(typeof save==='function')save();
        }
        toast(result);
        npcPaymentsApp(page,name);return ''
      }]);
    }
    amounts.forEach(amount=>{
      options.push([`↗️ Enviar $${amount} a ${name}`,()=>{
        const bk=npcTransferBank(amount);
        let result=bk?npcBankTransfer(name,'send',amount,bk):'No tienes saldo suficiente en una cuenta bancaria abierta.';
        if(result.startsWith('Transferiste $')){
          if(name==='Mikey'&&mikeyDue>0&&typeof recordMikeyDebtPayment==='function'){
            const applied=recordMikeyDebtPayment(amount,false);
            const left=typeof mikeyTotalDebt==='function'?mikeyTotalDebt():(S.debt||0);
            if(applied>0){
              H('c',2);addR('Mikey',4);checkCh();
              if(typeof save==='function')save();
              result=left?`${result} Aplicado $${applied} a tu deuda con Mikey (restante: $${left}).`:`${result} ¡Deuda y préstamos con Mikey saldados por completo!`;
            }
          }else if(name==='El Gato, empeñero'&&gatoDue>0&&typeof applyNpcLoanPayment==='function'){
            const applied=applyNpcLoanPayment('El Gato, empeñero',amount);
            const left=typeof npcLoanTotalFor==='function'?npcLoanTotalFor('El Gato, empeñero'):0;
            if(applied>0){
              if(typeof addR==='function')addR('El Gato, empeñero',3);
              if(typeof save==='function')save();
              result=left?`${result} Aplicado $${applied} a tu préstamo con El Gato (restante: $${left}).`:`${result} ¡Préstamo con El Gato saldado por completo!`;
            }
          }else{
            if(typeof addR==='function')addR(name,Math.min(8,Math.max(2,Math.round(amount/5))));
            if(typeof LIFE!=='undefined'&&LIFE.onPlayerAction)LIFE.onPlayerAction('gift',name,`Le transferiste $${amount} por banca móvil.`);
          }
        }
        toast(result);
        npcPaymentsApp(page,name);return ''
      }]);
    });
    options.push(['← Lista de personas',()=>{npcPaymentsApp(page);return ''}],['← Volver al banco',()=>{appBanco();return ''}]);
    const extra=name==='Mikey'&&mikeyDue?` · Tu deuda pendiente: $${mikeyDue}`:name==='El Gato, empeñero'&&gatoDue?` · Préstamo pendiente: $${gatoDue}`:(pendingLoan?` · Te debe un préstamo de $${pendingLoan.loanRemaining} (vence día ${pendingLoan.dueDay})`:'');
    show({n:`💸 Pagos · ${name}`,phone:1,o:()=>options},
      `${name}${extra}\nTus cuentas activas: ${activeAccountSummary}\nSolo puedes enviar transferencias desde tus cuentas abiertas o cobrar préstamos registrados.`);
    return
  }
  const visible=roster.slice(page*pageSize,(page+1)*pageSize),options=visible.map(n=>{
    const owes=(S.npcSocial&&Array.isArray(S.npcSocial.requests))&&S.npcSocial.requests.some(r=>r&&r.npc===n.n&&r.status==='accepted'&&r.loanRemaining>0);
    const mDue=n.n==='Mikey'?(typeof mikeyTotalDebt==='function'?mikeyTotalDebt():(S.debt||0)):0;
    const gDue=n.n==='El Gato, empeñero'&&typeof npcLoanTotalFor==='function'?npcLoanTotalFor('El Gato, empeñero'):0;
    const badge=mDue>0?` · Debes $${mDue}`:gDue>0?` · Debes $${gDue}`:owes?' · Te debe':'';
    return [`${n.clerk?'🏪':'👤'} ${n.n}${badge}`,()=>npcPaymentsApp(page,n.n)];
  });
  if(page>0)options.push(['← Personas anteriores',()=>npcPaymentsApp(page-1)]);
  if(page<maxPage)options.push(['Más personas →',()=>npcPaymentsApp(page+1)]);
  options.push(['← Volver al banco',()=>{appBanco();return ''}]);
  show({n:'💸 Pagos a NPC y comercios',phone:1,o:()=>options},
    `Cuentas activas: ${activeAccountSummary}\nElige un NPC o comerciante para enviar pagos o abonar deudas. · Página ${page+1}/${maxPage+1}`);
}
function appBanco(){if(S.phone.bat<=0){phoneDeadScreen();return}
  const netOk=usePhoneContent('bank',3);
  if(!netOk){
    show({n:'🏦 Banco Móvil · Sin Conexión',phone:1,o:()=>[['📡 Comprar paquete de datos',()=>{dataPackDlg('Recarga CERO-NET',true);return ''}],['← Pantalla de Inicio',()=>{menu('home');return ''}]]},
      '📵 Sin Wi-Fi ni datos móviles suficientes.\nNecesitas Wi-Fi o al menos 3 MB de datos para consultar tu banca móvil (o acude presencialmente a Banco de Cero o Cooperativa Popular del Sur).');
    return}
  syncBankTotal();
  const mb=typeof moneyBreakdown==='function'?moneyBreakdown():{cleanCash:S.m||0,bankTotal:S.bank||0,illicit:0};
  const accounts=bankAccounts();
  const openList=['cero','coop'].filter(k=>accounts[k]);
  const ceroOpen=!!accounts.cero,coopOpen=!!accounts.coop;
  const ceroStatus=ceroOpen?(S.cards&&S.cards.cero?'Cuenta abierta · Cero-Card ✅':'Cuenta abierta · Sin tarjeta'):'No abierta (apertura en sucursal)';
  const coopStatus=coopOpen?(S.cards&&S.cards.coop?'Cuenta abierta · Coop-Card ✅':'Cuenta abierta · Sin tarjeta'):'No abierta (apertura en sucursal)';
  const recent=S.txLog.slice(0,5);
  const openNames=openList.length?openList.map(k=>k==='cero'?'Banco de Cero':'Cooperativa Sur').join(', '):'Ninguna cuenta abierta todavía';
  const body=`BANCA MÓVIL · Cuentas activas: ${openNames} · En cuentas: $${mb.bankTotal} · Efectivo limpio: $${mb.cleanCash}${mb.illicit>0?` · Ilícito por blanquear: $${mb.illicit}`:''}\n• Banco de Cero: ${ceroOpen?`$${S.banks.cero||0} (${ceroStatus})`:ceroStatus}\n• Cooperativa Sur: ${coopOpen?`$${S.banks.coop||0} (${coopStatus})`:coopStatus}`;
  const html=`<div class="card"><h4><span>💰 Resumen de Dinero</span><span>Total $${Math.round((mb.bankTotal+mb.cleanCash+mb.illicit)*100)/100}</span></h4><div class="money-split"><span class="ms-cash">💵 Efectivo: $${mb.cleanCash}</span><span class="ms-bank">🏦 En cuentas: $${mb.bankTotal}</span><span class="ms-illicit">🕵️ Ilícito: $${mb.illicit}</span></div>${mb.illicit>0?'<small style="color:#fbbf24">El dinero ilícito debe blanquearse antes de depositarlo en cuentas bancarias.</small>':''}</div>`
    +`<div class="card"><h4><span>🏦 Tus Cuentas</span><span>Total $${mb.bankTotal}</span></h4><div class="kv">`
    +`<div class="kvi"><small>Banco de Cero</small><strong style="color:var(--ac2)">${ceroOpen?`$${S.banks.cero||0}`:'Sin abrir'}</strong><small>${ceroOpen?(S.cards&&S.cards.cero?'✅ Abierta · 💳 Cero-Card':'✅ Abierta · Sin tarjeta'):'🔒 Abrir en sucursal'}</small></div>`
    +`<div class="kvi"><small>Cooperativa Sur</small><strong style="color:var(--ac2)">${coopOpen?`$${S.banks.coop||0}`:'Sin abrir'}</strong><small>${coopOpen?(S.cards&&S.cards.coop?'✅ Abierta · 💳 Coop-Card':'✅ Abierta · Sin tarjeta'):'🔒 Abrir en sucursal'}</small></div>`
    +`</div></div>`
    +`<div class="card"><h4>Movimientos Recientes</h4>${recent.length?recent.map(x=>`<div style="display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px solid var(--bd)"><span>D${x.d} · ${x.b==='coop'?'Coop':'Cero'} · ${esc(x.t)}</span><b style="color:${x.a>=0?'var(--ok)':'var(--bad)'}">${x.a>=0?'+':''}$${x.a}</b></div>`).join(''):'<span style="color:var(--mut)">Sin movimientos registrados.</span>'}</div>`;
  const ops=[];
  if(openList.length)ops.push(['💸 Pagos a NPC y comercios',()=>{npcPaymentsApp(0);return ''}]);
  ops.push([`🏦 Banco de Cero${ceroOpen?` ($${S.banks.cero||0})`:' (Sin abrir)'}`,()=>{bankDlg('cero',true);return ''}]);
  ops.push([`🏛️ Cooperativa Sur${coopOpen?` ($${S.banks.coop||0})`:' (Sin abrir)'}`,()=>{bankDlg('coop',true);return ''}]);
  if((S.bill||0)>0)ops.push([`🏢 Pagar Recibo Consorcio ($${S.bill})`,()=>{openApp('consorcio');return ''}]);
  if(typeof PHYS!=='undefined'&&PHYS.totalDebt()>0)ops.push([`💳 Centro de Préstamos ($${PHYS.totalDebt()})`,()=>{openApp('loans');return ''}]);
  if(typeof PHYS!=='undefined'&&PHYS.openAgendaApp)ops.push(['📅 Ver Agenda de Pagos',()=>{openApp('agenda');return ''}]);
  ops.push(['📡 Recargar datos móviles',()=>{dataPackDlg('Banca Móvil',true);return ''}]);
  ops.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
  show({n:'Banco',phone:1,refreshPhone:appBanco,o:()=>ops},body,html)}
function appConsorcio(){
  if(!S.phone)S.phone={bat:88,data:120,plan:'prepago',planE:5};
  if(S.phone.bat<=0){phoneDeadScreen();return}
  if(!usePhoneContent('consorcio',3)){
    show({n:'🏢 Consorcio Cero · Sin Conexión',phone:1,o:()=>[['📡 Recargar datos móviles',()=>{dataPackDlg('CERO-NET',true);return ''}],['← Volver al inicio',()=>{menu('home');return ''}]]},
      '📵 Consultar el recibo requiere Wi-Fi o 3 MB de datos móviles.');
    return;
  }
  if(!S.util)S.util={luz:'legal',agua:'legal',net:'none'};
  const items=ensureCeroBillLedger(),due=Math.max(0,Math.round(Number(S.bill)||0));
  if(!Number.isFinite(S.bill)||S.bill<0)S.bill=due;
  const payments=Array.isArray(S.billPayments)?S.billPayments:[];
  const labels={servicios:'Servicios',consumo:'Consumo',mora:'Recargos',multa:'Multas',contribucion:'Contribuciones',ajuste:'Saldo anterior'};
  const svcLabel=v=>v==='legal'?'✅ Legal':v==='ilegal'?'⚠️ Irregular':v==='cortado'?'🔴 Cortado':'⚪ Sin contratar';
  const rows=items.slice().reverse().map(item=>`<div class="bill-row"><div><strong>${esc(item.description||'Cargo del Consorcio')}</strong><small>Día ${Math.max(1,Number(item.d)||1)} · ${esc(labels[item.category]||'Otros cargos')}</small></div><b>$${Math.max(0,Number(item.amount)||0)}</b></div>`).join('');
  const history=payments.slice(0,4).map(item=>`<div class="bill-row"><div><strong>${esc(item.method||'Pago')}</strong><small>Día ${Math.max(1,Number(item.d)||1)}</small></div><b>−$${Math.max(0,Number(item.amount)||0)}</b></div>`).join('');
  const ops=[];
  const addPayment=(label,amount,bk)=>{
    if(!(amount>=1))return;
    ops.push([label,()=>{
      const result=bk?payBillFromBank(bk,amount):payBillByCash(amount);
      toast(result);
      appConsorcio();
      return '';
    }]);
  };
  const cashAvail=Math.floor(Math.max(0,Number(S.m)||0));
  if(due>0){
    if(cashAvail>=due)addPayment(`💵 Pagar saldo completo en efectivo ($${due})`,due);
    else if(cashAvail>=1){const amount=Math.min(due,cashAvail);addPayment(`💵 Abonar $${amount} en efectivo`,amount)}
    if(typeof bankAccounts==='function'&&S.banks&&typeof S.banks==='object'){
      ['coop','cero'].forEach(bk=>{
        const balance=Math.floor(Math.max(0,Number(S.banks[bk])||0));
        if(!bankAccounts()[bk]||balance<1||!BANKS[bk])return;
        const amount=Math.min(due,balance);
        addPayment(`${amount===due?'🏦 Pagar saldo':'🏦 Abonar'} desde ${BANKS[bk].n} ($${amount})`,amount,bk);
      });
    }
    if(due>=80)ops.push([`📝 Negociar plan de pago (abono inicial $${Math.max(20,Math.ceil(due*.25))})`,()=>{toast(negotiateBill());appConsorcio();return ''}]);
  }
  const contractSvc=(key,name,fee)=>{
    ops.push([`✅ Contratar / regularizar ${name} legal ($${fee})`,()=>{
      if((S.m||0)<fee)return `Necesitas $${fee} en efectivo para activar ${name} legal.`;
      S.m=Math.round(((S.m||0)-fee)*100)/100;
      S.util[key]='legal';
      if(S.utilityDebt&&due===0)S.utilityDebt.suspended=0;
      if(typeof save==='function')save();
      toast(`✅ ${name} legal activado (-$${fee}).`);
      appConsorcio();
      return '';
    }]);
  };
  if(S.util.luz!=='legal')contractSvc('luz','Electricidad',14);
  if(S.util.agua!=='legal')contractSvc('agua','Agua potable',10);
  if(S.util.net!=='legal')contractSvc('net','Internet residencial',12);
  ops.push(['⚡ Consultar estado de la red en tu sector',()=>{
    const hasBlk=typeof BLK!=='undefined'&&BLK;
    const blkSt=typeof blackoutStatus==='function'&&typeof pl!=='undefined'?blackoutStatus(pl.x,pl.z):{scope:hasBlk?'island':'none',label:hasBlk?'Apagón general activo':'Red eléctrica estable'};
    toast(blkSt.scope==='none'?'⚡ Red eléctrica estable en tu sector.':`⚡ ${blkSt.label||'Avería reportada en la red.'}`);
    return '';
  }]);
  ops.push(['📡 Recargar datos CERO-NET',()=>{dataPackDlg('CERO-NET',true);return ''}]);
  ops.push(['← Volver al inicio',()=>{menu('home');return ''}]);
  const hasBlkNow=typeof BLK!=='undefined'&&BLK;
  const blkInfo=typeof blackoutStatus==='function'&&typeof pl!=='undefined'?blackoutStatus(pl.x,pl.z):{scope:hasBlkNow?'island':'none',shortLabel:''};
  const status=S.utilityDebt&&S.utilityDebt.suspended?'Servicios suspendidos por mora':S.utilityDebt&&S.utilityDebt.planUntil>=S.d?`Plan vigente hasta el día ${S.utilityDebt.planUntil}`:S.utilityDebt&&S.utilityDebt.overdueDays>0?`Vencido hace ${S.utilityDebt.overdueDays} día${S.utilityDebt.overdueDays===1?'':'s'}`:(blkInfo.scope!=='none'?'Apagón activo en la red':'Servicios activos');
  const html=`<div class="bill-hero"><small>RECIBO CERO · DÍA ${S.d||1}</small><strong>$${due}</strong><span>${due?'Saldo pendiente':'No tienes deuda pendiente'}</span><small>${esc(status)}</small></div>`
    +`<div class="app-stat-row"><span>⚡ Luz <b>${svcLabel(S.util.luz)}</b></span><span>💧 Agua <b>${svcLabel(S.util.agua)}</b></span><span>📡 Red <b>${svcLabel(S.util.net)}</b></span></div>`
    +`<div class="id-section-title">Detalle de cargos <span>${items.length}</span></div>${rows||'<div class="app-empty">Tu cuenta está al día. Cuando se emita un recibo, aquí verás cada servicio y su motivo.</div>'}`
    +`<div class="id-section-title">Pagos recientes</div>${history||'<div class="app-empty">Todavía no hay pagos registrados.</div>'}`
    +`<div class="id-section-title">Formas de pago</div><div class="bill-payment-note">Efectivo ($${cashAvail}) · Cooperativa Popular del Sur o Banco de Cero · acuerdo de pago con abono inicial.</div>`;
  show({n:'Consorcio Cero',phone:1,refreshPhone:appConsorcio,o:()=>ops},'Recibo de servicios, cargos y pagos del Consorcio Cero.',html);
}
function phoneNavigate(page){const prev=capturePhoneView();if(prev)phoneHistory.push(prev);appInternet(page)}
function phoneWebAction(kind,id){
  if(kind==='shop'||kind==='services')return openApp(kind==='shop'?'shop':'infra');
  if(kind==='map'&&!phoneMapPlace(id))return toast('Destino no disponible en el mapa.');
  const prev=capturePhoneView();if(prev)phoneHistory.push(prev);
  if(kind==='map'){phoneMapCategory='cerca';phoneMapSelect(id)}
  else if(kind==='social'&&typeof LIFE!=='undefined')LIFE.openSocialApp('feed');
  else if(kind==='news'&&typeof LIFE!=='undefined')LIFE.openNewsPortal('');
  else if(kind==='catalog')clothCatalogDlg(true);
}
function appInternet(sec){if(S.phone.bat<=0){phoneDeadScreen();return}
  const tab=['home','news','jobs','shop','serv','status'].includes(sec)?sec:'home';
  if(!usePhoneContent(`net:${tab}`,6)){
    const html=`<div class="web-empty"><span>📵</span><strong>Sin conexión</strong><p>Esta página necesita Wi-Fi o 6 MB de datos móviles. Las páginas cargadas antes siguen disponibles.</p><small>${Math.round(S.phone.data||0)} MB · ${esc(S.phone.plan||'prepago')}</small></div>`;
    show({n:'Internet',phone:1,o:()=>[['📡 Recargar datos',()=>{dataPackDlg('CERO-NET',true);return ''}]]},'Sin conexión',html);return}
  const links=[['home','Portada'],['news','Noticias'],['jobs','Empleo'],['shop','Precios'],['serv','Trámites'],['status','Red']];
  const titles={home:'Portal de Isla Cero',news:'Diario Cero',jobs:'Bolsa de empleo',shop:'Precios de hoy',serv:'Trámites',status:'Estado de la red'};
  let content='';
  if(tab==='home'){
    const latest=(S.life&&S.life.newsPortal&&S.life.newsPortal[0]&&S.life.newsPortal[0].title)||(S.news||[])[0]||(S.city&&S.city.paper||[])[0]||'La ciudad sigue su ritmo.';
    content=`<div class="web-hero"><small>BIENVENIDO A LA ISLA</small><strong>Todo Cero, en un lugar.</strong><span>Noticias, oportunidades y servicios para moverte por la ciudad.</span></div>`
      +`<div class="web-headline"><small>LO ÚLTIMO</small><strong>${esc(latest)}</strong><button type="button" onclick="phoneNavigate('news')">Leer noticias →</button></div>`
      +`<div class="web-grid">${[['📰','Diario Cero','Lo que pasa en la isla','news'],['💼','Empleo','Oficios y requisitos','jobs'],['🛒','Precios','Compra con información','shop'],['🏛️','Trámites','Documentos y oficinas','serv'],['📡','Estado de red','Servicios por sector','status']].map(([icon,title,desc,id])=>`<button type="button" onclick="phoneNavigate('${id}')"><span>${icon}</span><strong>${title}</strong><small>${desc}</small></button>`).join('')}</div>`
      +`<div class="web-section-title">También en CERO-NET</div><div class="web-links"><button type="button" onclick="phoneWebAction('social')">🌐 Abrir CeroRed <span>›</span></button><button type="button" onclick="phoneWebAction('shop')">📦 Abrir CeroShop <span>›</span></button></div>`;
  }else if(tab==='news'){
    if(typeof MD!=='undefined')MD.onEvent('phone_net','news');
    if(typeof LIFE!=='undefined')LIFE.syncWorldNews();
    const articles=(S.life&&S.life.newsPortal||[]).slice(0,8);
    const headlines=articles.length?articles.map(a=>`Día ${a.d} · ${a.title} — ${a.summary}`):[...(S.news||[]),...((S.city&&S.city.paper)||[])].slice(0,12);
    content=`<div class="web-page-title"><small>DIARIO CERO · DÍA ${S.d}</small><strong>Noticias de la isla</strong><span>Historias y avisos de la ciudad.</span></div>`
      +(headlines.length?headlines.map((n,i)=>`<article class="web-article"><small>${i===0?'PORTADA':'ISLA CERO'}</small><strong>${esc(n)}</strong></article>`).join(''):'<div class="web-empty"><strong>Aún no hay titulares</strong><p>Las noticias aparecerán cuando ocurran eventos en la isla.</p></div>')
      +`<button class="web-cta" type="button" onclick="phoneWebAction('news')">Abrir el periódico completo ›</button>`;
  }else if(tab==='jobs'){
    const jobs=[['🔧','Taller de Chino','$40+ por turno','Mecánica para mejorar el pago','taller'],['⚓','Almacén del Puerto','$56 por turno','Turno temprano · 5:00–17:00','puerto'],['🏦','Banco de Cero','$96+ por turno','Finanzas y cédula','banco'],['⚡','Planta CERO','$88+ por turno','Electricidad · 6:00–20:00','planta'],['🏛️','Ayuntamiento','$86–$118 por turno','Bachillerato y cédula','ayuntamiento']];
    content=`<div class="web-page-title"><small>TRABAJO EN LA ISLA</small><strong>Encuentra tu próximo turno</strong><span>Consulta requisitos aquí y preséntate en el lugar.</span></div>`
      +jobs.map(([icon,title,pay,req,id])=>`<div class="web-job"><span class="web-job-icon">${icon}</span><div><strong>${title}</strong><small>${req}</small><b>${pay}</b></div><button type="button" onclick="phoneWebAction('map','${id}')">Ver lugar</button></div>`).join('');
  }else if(tab==='shop'){
    if(typeof MD!=='undefined')MD.onEvent('phone_net','shop');if(typeof HUELLA!=='undefined')HUELLA.learn('precios_isla','CERO-NET');
    const goods=[['🍽️','Fritura',ITEMS.fritura.c,'rosa'],['🍲','Comida criolla',ITEMS.plato_criollo.c,'rosa'],['🔧','Destornillador',18,'taller'],['🛠️','Alicate',28,'taller'],['🔋','Powerbank',38,'pawn']];
    content=`<div class="web-page-title"><small>PRECIOS DEL DÍA · ×${PM.toFixed(2)}</small><strong>Compara antes de salir</strong><span>Precios orientativos en comercios de Isla Cero.</span></div>`
      +goods.map(([icon,title,base,id])=>`<div class="web-product"><span>${icon}</span><div><strong>${title}</strong><small>${esc(phoneMapPlace(id)?.n||'Comercio local')}</small></div><b>$${p(base)}</b><button type="button" onclick="phoneWebAction('map','${id}')">Ubicar</button></div>`).join('')
      +`<div class="web-links"><button type="button" onclick="phoneWebAction('catalog')">👕 Catálogo de ropa <span>›</span></button><button type="button" onclick="phoneWebAction('shop')">📦 Comprar en CeroShop <span>›</span></button></div>`;
  }else if(tab==='serv'){
    const services=[['🪪','Cédula insular',S.idDoc?'Emitida':'Pendiente','$15 · Ayuntamiento 8:00–18:00 o Comisaría 24 h','ayuntamiento'],['🚗','Licencia de conducir',S.lic?'Vigente':'Pendiente','$40 y prueba · Comisaría Metropolitana','comisaria'],['📜','Permiso de comercio',S.perm?'Activo':'Pendiente','$85 · Comisaría Metropolitana','comisaria'],['🏥','Seguro médico',S.ins>=S.d?'Activo':'Sin cobertura','$45 por 7 días · Clínica Consorcio Cero','clinica']];
    content=`<div class="web-page-title"><small>GUÍA CIUDADANA</small><strong>Trámites y documentos</strong><span>Consulta el estado de tus documentos y encuentra la oficina.</span></div>`
      +services.map(([icon,title,state,detail,id])=>`<div class="web-service"><span>${icon}</span><div><strong>${title}</strong><small>${detail}</small><em>${state}</em></div><button type="button" onclick="phoneWebAction('map','${id}')">Mapa</button></div>`).join('')
      +`<button class="web-cta" type="button" onclick="phoneWebAction('services')">Avisos y reportes de servicios públicos ›</button>`;
  }else{
    const sectors=Object.entries(S.sectors||{}),bad=sectors.filter(([,v])=>v.st!=='normal');
    const here=typeof sectorAt==='function'?sectorAt(pl.x,pl.z):'',local=S.sectors&&S.sectors[here];
    content=`<div class="web-page-title"><small>MONITOREO PÚBLICO</small><strong>Red de Isla Cero</strong><span>Estado de electricidad, agua y conectividad.</span></div>`
      +`<div class="web-status-hero"><strong>${sectors.length-bad.length}/${sectors.length} sectores con luz</strong><span>Tu sector: ${esc(here||'desconocido')} · ${esc(local?.st||'sin datos')}</span></div>`
      +`<div class="web-status-row"><span>💧 Agua</span><b>${S.grid.watCut&&!S.grid.fairMode?'Interrupción':'Servicio normal'}</b></div><div class="web-status-row"><span>📡 Red residencial</span><b>${S.grid.netCut&&!S.util.fibra?'Interrupción':'Disponible'}</b></div>`
      +(bad.length?`<div class="web-section-title">Incidencias eléctricas</div>${bad.map(([key,v])=>`<div class="web-status-row"><span>${esc(SEC_LABELS[key]||key)}</span><b>${esc(v.st)}</b></div>`).join('')}`:'<div class="web-empty"><strong>Sin averías registradas</strong><p>La red eléctrica opera con normalidad.</p></div>')
      +`<button class="web-cta" type="button" onclick="phoneWebAction('services')">Reportar una incidencia ›</button>`;
  }
  const nav=`<div class="web-chrome"><span>🔒</span><strong>cero.net/${tab==='home'?'inicio':tab}</strong><small>${Math.round(S.phone.data||0)} MB</small></div><div class="web-tabs">${links.map(([id,label])=>`<button type="button" class="${tab===id?'on':''}" onclick="phoneNavigate('${id}')">${label}</button>`).join('')}</div>`;
  show({n:'Internet',phone:1,o:()=>[]},titles[tab],nav+content)
}
function cameraSettingsDlg(fromStart,returnToSettings){
  const pilot=window.ISLA_PILOT_3D;
  const cam=pilot&&typeof pilot.getCameraSettings==='function'
    ?pilot.getCameraSettings()
    :{mode:'orbit',presetLabel:'Media',smartLock:true,lookStick:!!cheatDebugUi().lookStick,cameraControls:!!cheatDebugUi().cameraControls};
  const modeLb={orbit:'Libre GTA',classic:'Clásica',top:'Cenital'};
  const html=`<div class="card"><h4><span>🎥 Cámara 3D</span><span>${esc(modeLb[cam.mode]||cam.mode)}</span></h4><div class="kv">`
    +`<div class="kvi"><small>Modo de cámara</small><strong>${esc(modeLb[cam.mode]||cam.mode)}</strong></div>`
    +`<div class="kvi"><small>Distancia</small><strong>${esc(cam.presetLabel||'Media')}</strong></div>`
    +`<div class="kvi"><small>Bloqueo contra paredes</small><strong>${cam.smartLock?'Activo':'Desactivado'}</strong></div>`
    +`<div class="kvi"><small>Stick táctil derecho</small><strong>${cam.lookStick?'Visible':'Oculto'}</strong></div>`
    +`<div class="kvi"><small>Barra rápida en pantalla</small><strong>${cam.cameraControls?'Visible':'Oculta'}</strong></div></div></div>`;
  show({n:'🎥 Cámara 3D',phone:fromStart?0:1,o:()=>[
    [`🧭 Modo: ${modeLb[cam.mode]||cam.mode} (Cambiar)`,()=>{
      if(!pilot){toast('La vista 3D todavía se está cargando.');return ''}
      if(cam.mode==='orbit')pilot.setTopCamera?.(true);
      else if(cam.mode==='top'){pilot.setTopCamera?.(false);pilot.setOrbitCamera?.(false)}
      else{pilot.setTopCamera?.(false);pilot.setOrbitCamera?.(true)}
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    [`📏 Distancia de cámara: ${cam.presetLabel||'Media'} (Cambiar)`,()=>{
      if(pilot?.cycleCameraPreset)pilot.cycleCameraPreset();
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    [`🔒 Bloqueo inteligente contra paredes: ${cam.smartLock?'ON':'OFF'}`,()=>{
      if(pilot?.setSmartLock)pilot.setSmartLock(!cam.smartLock);
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    ['🎯 Centrar cámara detrás del personaje',()=>{
      if(pilot?.recenterCamera)pilot.recenterCamera();
      toast('🎯 Cámara centrada.');
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    [`🕹️ Stick táctil de cámara: ${cam.lookStick?'Visible':'Oculto'}`,()=>{
      const next=!cam.lookStick;
      if(pilot?.setDebugUi)pilot.setDebugUi('lookStick',next);
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    [`🎛️ Barra rápida de cámara en HUD: ${cam.cameraControls?'Visible':'Oculta'}`,()=>{
      const next=!cam.cameraControls;
      if(pilot?.setDebugUi)pilot.setDebugUi('cameraControls',next);
      cameraSettingsDlg(fromStart,returnToSettings);return '';
    }],
    ['← Volver a Gráficos y Ajustes',()=>{gfxDlg(fromStart,returnToSettings);return ''}]
  ]},'Configura el comportamiento de la cámara 3D sin llenar el HUD de botones experimentales.',html);
}
function gfxDlg(fromStart,returnToSettings){
  const g=typeof getGfxCfg==='function'?getGfxCfg():{quality:'media',display:'auto',fpsCap:0,lowFx:false,crowd:'normal',characterRenderer:'canvas'};
  const perf=typeof getPerfProfile==='function'?getPerfProfile(g):{fpsCap:0,lowFx:!!g.lowFx,crowd:g.crowd||'normal',ultraLow:g.quality==='ultrabaja'};
  const saveG=ng=>{try{localStorage.setItem('islacero_gfx',JSON.stringify(ng))}catch(e){}if(typeof rs==='function')rs();if(typeof syncPerfRuntime==='function')syncPerfRuntime()};
  const qList=['ultrabaja','baja','media','alta','ultra'];
  const qLb={ultrabaja:'Ultra Baja (Celular Viejo)',baja:'Baja (Celular Lento · Máx. FPS)',media:'Media (Estándar)',alta:'Alta (HD)',ultra:'Ultra (Full HD PC)'};
  const dList=['auto','pc','movil'],dLb={auto:'Automático',pc:'PC / Monitor (Oculta joystick táctil)',movil:'Móvil / Tablet (Controles táctiles)'};
  const fpsList=[0,24,30,45,60],fpsLb={0:perf.mobile?'Automático (móvil: '+perf.fpsCap+' FPS)':'Automático (hasta 60)',24:'24 FPS (Celular Viejo)',30:'30 FPS (Ahorro)',45:'45 FPS',60:'60 FPS'};
  const crList=['minima','reducida','normal'],crLb={minima:'Mínima (Más fluido)',reducida:'Reducida',normal:'Normal'};
  const fApi=typeof GAME_FILTERS!=='undefined'?GAME_FILTERS:null;
  const fList=fApi?fApi.MODES:['auto','normal','calor','frio','mojado','caribe','nocturno','off'];
  const fLb=fApi?fApi.LABELS:{auto:'🌦️ Automático (Clima real)',normal:'⚪ Normal',calor:'☀️ Calor (Sol caribeño)',frio:'❄️ Frío (Fresco / A/C)',mojado:'🌧️ Mojado (Lluvia / Húmedo)',caribe:'🌴 Caribe (Vibrante)',nocturno:'🌙 Nocturno (Neón)',off:'🚫 Desactivado'};
  const curFilter=fList.includes(g.visualFilter)?g.visualFilter:'auto';
  const activeFilterState=fApi?fApi.sync():null;
  const filterDisplay=curFilter==='auto'&&activeFilterState&&fApi
    ?`${fLb.auto} · ${fApi.SHORT_LABELS[activeFilterState.key]||activeFilterState.key}`
    :(fLb[curFilter]||curFilter);
  const globalCharacterRenderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
  const characterRendererEnabled=!!(globalCharacterRenderer&&globalCharacterRenderer.enabled);
  const characterRendererLabel=characterRendererEnabled?'Three.js global (experimental)':'Canvas clásico';
  const characterStats=characterRendererEnabled?globalCharacterRenderer.getStats():null;
  const isFs=typeof isFullscreenActive==='function'?isFullscreenActive():!!(typeof document!=='undefined'&&(document.fullscreenElement||document.webkitFullscreenElement));
  const autoFs=g.autoFullscreen!==false;
  const isPwaStandalone=!!(typeof window!=='undefined'&&((window.matchMedia&&(window.matchMedia('(display-mode: fullscreen)').matches||window.matchMedia('(display-mode: standalone)').matches))||window.navigator&&window.navigator.standalone));
  const canInstallPwa=!!(typeof window!=='undefined'&&window._pwaInstallPrompt&&!isPwaStandalone);
  const pilot=window.ISLA_PILOT_3D;
  const threeActive=!!(pilot?.active&&pilot.renderer);
  const estFps=threeActive?(Number.isFinite(pilot.measuredFps)?Math.round(pilot.measuredFps):'—'):(typeof _avgFrameMs==='number'&&_avgFrameMs>0?Math.min(60,Math.round(1000/_avgFrameMs)):60);
  const internalResolution=threeActive?`${pilot.canvas.width}×${pilot.canvas.height}`:`${SW}×${SH}`;
  const html=`<div class="card"><h4><span>🖥️ Gráficos y Rendimiento</span><span>${internalResolution} · ${estFps} FPS${threeActive?' 3D':''}</span></h4><div class="kv">`
    +`<div class="kvi"><small>Calidad Gráfica</small><strong>${esc(qLb[g.quality]||g.quality)}</strong></div>`
    +`<div class="kvi"><small>Límite FPS</small><strong>${esc(fpsLb[Number(g.fpsCap)||0]||`${perf.fpsCap} FPS`)}</strong></div>`
    +`<div class="kvi"><small>Efectos Visuales</small><strong>${perf.lowFx?'⚡ Reducidos (Rápido)':'✨ Completos'}</strong></div>`
    +`<div class="kvi"><small>Filtro de Juego</small><strong>${esc(filterDisplay)}</strong></div>`
    +`<div class="kvi"><small>NPCs / Objetos</small><strong>${esc(crLb[perf.crowd]||perf.crowd)}</strong></div>`
    +`<div class="kvi"><small>Motor de personajes 2D</small><strong>${esc(characterRendererLabel)}</strong></div>`
    +(characterStats?`<div class="kvi"><small>NPC cargados / visibles · FPS / ms · llamadas · texturas · RGBA est.</small><strong>${characterStats.populationTotal??'—'} / ${characterStats.visibleActors} · ${characterStats.fps.toFixed(1)} / ${characterStats.frameMs.toFixed(2)} · ${characterStats.drawCalls} · ${characterStats.textureUpdates} · ${(characterStats.estimatedTextureBytes/1048576).toFixed(1)} MB</strong></div>`:'')
    +`<div class="kvi"><small>Modo Dispositivo</small><strong>${esc(dLb[g.display]||g.display)}</strong></div></div>`
    +`<div style="margin-top:6px;font-size:11.5px;color:var(--mut)">Resolución interna: <b>${internalResolution} px</b>${perf.mobile?' · Perfil móvil activo (texturas y luces: reiniciar para aplicar cambios)':''} · Pantalla completa: <b>${isFs?'Activa':'Ventana'}</b>${isPwaStandalone?' · <b>📲 App PWA instalada</b>':''}${perf.ultraLow?' · <b>⚡ Perfil Celular Viejo activo</b>':''}</div></div>`;
  show({n:'🖥️ Gráficos y Rendimiento',phone:fromStart?0:1,o:()=>[
    ...(canInstallPwa?[['📲 Instalar Isla Cero como App (PWA · Más fluido y offline)',()=>{const pr=window._pwaInstallPrompt;if(pr&&pr.prompt){pr.prompt();pr.userChoice.then(ch=>{if(ch&&ch.outcome==='accepted'){window._pwaInstallPrompt=null;toast('📲 ¡Isla Cero instalada como App!')}}).catch(()=>{})}return ''}]] : []),
    [!perf.ultraLow?'⚡ Perfil Celular Viejo / Lento (Máximo Rendimiento)':'✨ Volver a Calidad Estándar (Media)',()=>{
      if(!perf.ultraLow){
        Object.assign(g,{quality:'ultrabaja',display:'movil',fpsCap:24,lowFx:true,crowd:'minima'});
        saveG(g);
        toast(`⚡ Perfil Celular Viejo activado (${SW}×${SH} · 24 FPS · Efectos y NPCs mínimos)`);
      }else{
        Object.assign(g,{quality:'media',display:'auto',fpsCap:0,lowFx:false,crowd:'normal'});
        saveG(g);
        toast(`✨ Calidad estándar restaurada (${SW}×${SH})`);
      }
      gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`🎨 Calidad Gráfica: ${qLb[g.quality]||g.quality} (Cambiar)`,()=>{
      g.quality=qList[(qList.indexOf(g.quality)+1)%qList.length];
      if(g.quality==='ultrabaja'){g.lowFx=true;g.crowd='minima';if(!g.fpsCap)g.fpsCap=24}
      else if(g.quality==='baja'){g.lowFx=true;if(g.crowd==='normal')g.crowd='reducida';if(!g.fpsCap)g.fpsCap=30}
      else if(g.quality==='media'||g.quality==='alta'||g.quality==='ultra'){g.lowFx=false;g.crowd='normal';g.fpsCap=0}
      saveG(g);toast(`🖥️ Calidad: ${qLb[g.quality]} (${SW}×${SH})`);gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`⏱️ Límite FPS: ${fpsLb[Number(g.fpsCap)||0]||'Auto'} (Cambiar)`,()=>{
      const curF=Number(g.fpsCap)||0;
      g.fpsCap=fpsList[(fpsList.indexOf(curF)+1)%fpsList.length];
      saveG(g);toast(`⏱️ Límite de FPS: ${fpsLb[g.fpsCap]}`);gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`✨ Efectos Visuales: ${perf.lowFx?'Reducidos (Rápido)':'Completos'} (Cambiar)`,()=>{
      g.lowFx=!perf.lowFx;
      saveG(g);toast(g.lowFx?'⚡ Efectos reducidos: sin brillo, niebla extra, cables ni blur':'✨ Efectos visuales completos activados');gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`🎞️ Filtro de Juego: ${filterDisplay} (Cambiar)`,()=>{
      g.visualFilter=fList[(fList.indexOf(curFilter)+1)%fList.length];
      saveG(g);
      toast(`🎞️ Filtro: ${fLb[g.visualFilter]||g.visualFilter}`);
      gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`👥 Densidad NPCs/Objetos: ${crLb[perf.crowd]||perf.crowd} (Cambiar)`,()=>{
      g.crowd=crList[(crList.indexOf(perf.crowd)+1)%crList.length];
      saveG(g);toast(`👥 Densidad de NPCs y objetos: ${crLb[g.crowd]}`);gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`🎭 Motor de personajes: ${characterRendererLabel} (Cambiar)`,()=>{
      const renderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
      const next=renderer&&renderer.enabled?'canvas':'three';
      if(next==='three'&&!renderer){toast('El motor Three.js global todavía no está disponible.');return ''}
      try{if(renderer)renderer.setEnabled(next==='three')}
      catch(error){console.error('Motor global de personajes:',error);toast('No se pudo activar Three.js. Se mantiene el renderizador Canvas.');return ''}
      g.characterRenderer=next;
      saveG(g);
      toast(next==='three'?'🎭 Three.js global activo (experimental). Canvas sigue disponible en este ajuste.':'🎭 Renderizador Canvas clásico activado');
      gfxDlg(fromStart,returnToSettings);return '';
    }],
    [`💻 Modo Pantalla: ${dLb[g.display]} (Cambiar)`,()=>{g.display=dList[(dList.indexOf(g.display)+1)%dList.length];saveG(g);toast(`💻 Modo: ${dLb[g.display]}`);gfxDlg(fromStart,returnToSettings);return ''}],
    [isFs?'🗗 Salir de Pantalla Completa':'⛶ Activar Pantalla Completa',()=>{if(isFs){if(typeof exitGameFullscreen==='function')exitGameFullscreen();else try{document.exitFullscreen()}catch(e){}}else{if(typeof requestGameFullscreen==='function')requestGameFullscreen();else try{if(document.documentElement&&document.documentElement.requestFullscreen)document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(e){}}setTimeout(()=>{if(typeof rs==='function')rs();gfxDlg(fromStart,returnToSettings)},240);return ''}],
    [`📱 Pantalla Completa Auto (Móvil): ${autoFs?'Activa':'Desactivada'}`,()=>{g.autoFullscreen=!autoFs;if(typeof _userExitedFullscreen!=='undefined')_userExitedFullscreen=!g.autoFullscreen;saveG(g);if(g.autoFullscreen&&typeof requestGameFullscreen==='function')requestGameFullscreen();toast(g.autoFullscreen?'📱 Pantalla completa automática activada en móvil (oculta barras del sistema)':'📱 Pantalla completa automática desactivada');gfxDlg(fromStart,returnToSettings);return ''}],
    [`👁️ HUD en Pantalla: ${(typeof PHYS!=='undefined'&&PHYS.hudState.mode==='always')?'Siempre Visible':'Inteligente (estilo RDR2)'}`,()=>{if(typeof PHYS!=='undefined'){const nm=PHYS.setHudMode(PHYS.hudState.mode==='always'?'smart':'always');toast(nm==='smart'?'👁️ HUD Inteligente (RDR2) activado · Pulsa Alt o I para consultar':'👁️ HUD Siempre Visible activado')}gfxDlg(fromStart,returnToSettings);return ''}],
    ['🎥 Cámara 3D (Modo, distancia, bloqueo y stick)',()=>{cameraSettingsDlg(fromStart,returnToSettings);return ''}],
    [`📊 Monitor de rendimiento: ${window.ISLA_PERFORMANCE&&window.ISLA_PERFORMANCE.isPanelVisible?.()?'Visible':window.ISLA_PERFORMANCE?'Disponible':'Inactivo (activación voluntaria)'}`,()=>{
      if(window.ISLA_PERFORMANCE&&typeof window.ISLA_PERFORMANCE.togglePanel==='function'){
        window.ISLA_PERFORMANCE.togglePanel();
        gfxDlg(fromStart,returnToSettings);
      }else{
        const url=new URL(location.href);
        url.searchParams.set('perf','1');
        location.href=url.toString();
      }
      return '';
    }],
    ['🔊 Activar y Probar Sonido (Audio 3D)',()=>{S.phone.sound=1;if(typeof AUDIO!=='undefined'){AUDIO.unlock();AUDIO.setVolume('master',Math.max(0.75,AUDIO.cfg().master||0.8));AUDIO.play('mission_done');AUDIO.playNpcVoice('Doña Rosa','greet')}toast('🔊 Sonido activado y probado.');gfxDlg(fromStart,returnToSettings);return ''}],
    ['← Volver a Ajustes',()=>{if(fromStart){if(returnToSettings)startSettings();else startScreen()}else appAjustes();return ''}]
  ]},'Configura calidad gráfica, modo celular viejo/lento, límite de FPS, efectos, densidad de NPCs y pantalla.',html)}
const PHONE_APP_STORE_CATALOG=[
  {id:'bank',icon:'🏦',name:'Banco Cero / Coop',color:'#059669',cat:'Finanzas',mb:8,desc:'Consulta saldos, tarjetas y transferencias bancarias.'},
  {id:'consorcio',icon:'🏢',name:'Consorcio Cero',color:'#0f766e',cat:'Servicios',mb:6,desc:'Facturas de luz, agua e internet y estado de red.'},
  {id:'net',icon:'🌐',name:'Cero-Net',color:'#0284c7',cat:'Internet',mb:12,desc:'Noticias, catálogo de ropa online y portal de la isla.'},
  {id:'eats',icon:'🛵',name:'CeroEats',color:'#e11d48',cat:'Comida',mb:14,desc:'Pide comida a domicilio desde restaurantes y colmados.'},
  {id:'shop',icon:'📦',name:'CeroShop',color:'#0284c7',cat:'Compras',mb:15,desc:'Compra electrodomésticos, herramientas y artículos online.'},
  {id:'recipes',icon:'📖',name:'Recetas',color:'#f59e0b',cat:'Hogar',mb:7,desc:'Planos de cocina criolla y fabricación doméstica.'},
  {id:'agenda',icon:'📅',name:'Agenda',color:'#0d9488',cat:'Productividad',mb:5,desc:'Turnos, vencimientos de alquiler y recordatorios.'},
  {id:'infra',icon:'🏛️',name:'Servicios',color:'#0284c7',cat:'Servicios',mb:9,desc:'Reportes ciudadanos, crisis de agua/luz y servicios.'},
  {id:'loans',icon:'💳',name:'Préstamos',color:'#b45309',cat:'Finanzas',mb:8,desc:'Créditos bancarios, historial y cuotas activas.'},
  {id:'miCamino',icon:'🌿',name:'Mi Camino',color:'#0d9488',cat:'Progreso',mb:10,desc:'Seguimiento de metas personales y estilo de vida.'},
  {id:'animalia',icon:'🐾',name:'Animalia',color:'#d97706',cat:'Mascotas',mb:11,desc:'Adopción, cuidado y seguimiento de mascotas.'},
  {id:'gente',icon:'🤝',name:'Facciones',color:'#db2777',cat:'Social',mb:9,desc:'Crea tu ganga, pinta fachadas y consulta tus relaciones y reputación.'},
  {id:'patrimonio',icon:'👑',name:'Legado',color:'#d97706',cat:'Comunidad',mb:8,desc:'Fiestas privadas, torneos patrocinados y obras comunitarias.'},
  {id:'familia',icon:'🏡',name:'Familia',color:'#ec4899',cat:'Hogar',mb:6,desc:'Zafacones, trastes, oficios del hogar y Modo Niños.'},
  {id:'radio',icon:'📻',name:'Radio FM',color:'#9333ea',cat:'Entretenimiento',mb:10,desc:'Emisoras caribeñas y música en streaming.'}
];
function ensureInstalledApps(){
  if(!S.phone)S.phone={bat:88,data:120,plan:'prepago',planExp:0,sound:1};
  const base=typeof DEFAULT_PHONE_APPS!=='undefined'?DEFAULT_PHONE_APPS:['id','msg','map','hoy','perfil','mp','appstore','cfg'];
  if(!Array.isArray(S.phone.installedApps)||!S.phone.installedApps.length)S.phone.installedApps=[...base];
  base.forEach(a=>{if(!S.phone.installedApps.includes(a))S.phone.installedApps.push(a)});
  return S.phone.installedApps;
}
function isAppInstalled(id){return ensureInstalledApps().includes(id)}
function installPhoneApp(id){
  if(S.phone.bat<=0)return '🪫 Batería agotada: recarga tu CERO-TEL para descargar aplicaciones.';
  const app=PHONE_APP_STORE_CATALOG.find(a=>a.id===id);
  if(!app)return 'Aplicación no encontrada en Cero App Store.';
  const installed=ensureInstalledApps();
  if(installed.includes(id))return `✅ ${app.name} ya está instalada.`;
  const wifi=phoneOnWifi();
  if(!wifi&&typeof useData==='function'&&!useData(app.mb))return `📵 Necesitas ${app.mb} MB de datos móviles (tienes ${Math.round(S.phone.data||0)} MB) o WiFi en casa para descargar ${app.name}.`;
  installed.push(id);
  save();
  return `✅ ${app.icon} ${app.name} descargada e instalada (${wifi?'WiFi gratis':app.mb+' MB'}).`;
}
function uninstallPhoneApp(id){
  const base=typeof DEFAULT_PHONE_APPS!=='undefined'?DEFAULT_PHONE_APPS:['id','msg','map','hoy','perfil','mp','appstore','cfg'];
  if(base.includes(id))return '🔒 Las aplicaciones básicas del sistema no se pueden desinstalar.';
  const installed=ensureInstalledApps(),idx=installed.indexOf(id);
  if(idx<0)return 'Esa aplicación no está instalada.';
  installed.splice(idx,1);
  phoneRecentApps=phoneRecentApps.filter(app=>app.id!==id);
  save();
  const app=PHONE_APP_STORE_CATALOG.find(a=>a.id===id);
  return `🗑️ Desinstalaste ${app?app.name:id}. Puedes volver a descargarla gratis desde Cero App Store.`;
}
function appStoreDlg(catFilter){
  if(S.phone.bat<=0){phoneDeadScreen();return}
  const cat=catFilter||'Todas',installed=ensureInstalledApps(),wifi=phoneOnWifi();
  const cats=['Todas',...new Set(PHONE_APP_STORE_CATALOG.map(a=>a.cat))];
  const visible=PHONE_APP_STORE_CATALOG.filter(a=>cat==='Todas'||a.cat===cat);
  const body=`🛍️ CERO APP STORE\nApps instaladas: ${installed.length}/${PHONE_APP_STORE_CATALOG.length+(typeof DEFAULT_PHONE_APPS!=='undefined'?DEFAULT_PHONE_APPS.length:7)} · Conexión: ${wifi?'WiFi Hogar (0 MB)':Math.round(S.phone.data||0)+' MB disponibles'}`;
  const html=`<div class="store-filters">${cats.map(c=>`<button aria-pressed="${c===cat}" onclick="appStoreDlg('${c}')">${esc(c)}</button>`).join('')}</div>`
    +visible.map(a=>{
      const has=installed.includes(a.id);
      return `<section class="phone-download"><strong>${a.icon} ${esc(a.name)}</strong>
        <small>${esc(a.desc)}</small><div>
        ${has?`<button onclick="openApp('${a.id}')">Abrir</button><button onclick="phoneStoreChange('${a.id}',true,'${cat}')" aria-label="Desinstalar ${esc(a.name)}">Desinstalar</button>`
        :`<button onclick="phoneStoreChange('${a.id}',false,'${cat}')">Descargar · ${wifi?'Wi-Fi':a.mb+' MB'}</button>`}
        </div></section>`;
    }).join('');
  show({n:'🛍️ Cero App Store',phone:1,phoneInline:1,refreshPhone:()=>appStoreDlg(cat),o:()=>[]},body,html);
}
function phoneStoreChange(id,remove,cat){
  const top=$('dbody').scrollTop;
  const result=remove?uninstallPhoneApp(id):installPhoneApp(id);
  appStoreDlg(cat);
  $('dbody').scrollTop=top;
  toast(result);
}
function appAjustes(allowDead){
  const isDead=S.phone.bat<=0;
  const isLight=document.documentElement&&document.documentElement.getAttribute('data-theme')==='light';
  const bSt=phoneBatState();
  const body=isDead
    ?`AJUSTES DEL JUEGO (Móvil descargado 0%)\n• Gráficos, audio, controles y tema siguen disponibles siempre.\n• Las opciones de red/datos del móvil se desbloquean al recargar el CERO-TEL.`
    :`CONFIGURACIÓN CERO-TEL\n• Batería: ${Math.round(S.phone.bat||0)}% (estado: ${bSt})\n• Datos móviles: ${Math.round(S.phone.data||0)} MB · Plan: ${S.phone.plan||'prepago'}\n• Sonidos: ${S.phone.sound?'Activados':'Silencio'}\n• Tema del juego: ${isLight?'Claro':'Oscuro'}`;
  const html=`<div class="card"><h4><span>⚙️ ${isDead?'Ajustes del Juego':'Dispositivo CERO-TEL'}</span><span>🔋 ${Math.round(S.phone.bat||0)}% (${bSt})</span></h4><div class="mbar"><span style="width:${clamp(S.phone.bat||0,2,100)}%;background:${S.phone.bat<15?'#f43f5e':S.phone.bat<30?'#f59e0b':'#34d399'}"></span></div><div style="margin-top:6px">${isDead?'🪫 Teléfono apagado · Ajustes generales activos':`📡 Datos: <b>${Math.round(S.phone.data||0)} MB</b> (${esc(S.phone.plan||'prepago')})`} · 🔊 Sonido: <b>${S.phone.sound?'ON':'OFF'}</b></div></div>`;
  show({n:isDead?'⚙️ Ajustes del Juego':'⚙️ Configuración · CERO-TEL',phone:1,o:()=>[
    ...(typeof AUDIO!=='undefined'?[['🎚️ Mezclador de Audio, Ambiente y Radio',()=>{AUDIO.openAudioCfgDlg();return ''}]]:[]),
    ['🖥️ Gráficos, Rendimiento y Modo Celular Viejo',()=>{gfxDlg(false);return ''}],
    ['🎥 Cámara 3D',()=>{cameraSettingsDlg(false);return ''}],
    [S.phone.sound?'🔇 Silenciar notificaciones':'🔊 Activar notificaciones',()=>{S.phone.sound=S.phone.sound?0:1;appAjustes(allowDead);return ''}],
    [isLight?'🌙 Tema del juego: oscuro':'☀️ Tema del juego: claro',()=>{setTheme(isLight?'dark':'light');appAjustes(allowDead);return ''}],
    ...(!isDead?[['📡 Comprar Paquete de Datos',()=>{dataPackDlg('CERO-TEL',true);return ''}]]:[]),
    ['❓ Ver controles y combate',()=>{show({n:'🎮 Controles · ISLA CERO',o:()=>[['← Volver a Ajustes',()=>{appAjustes(allowDead);return ''}]]},'A PIE:\n• WASD / Flechas / Joystick: Moverse\n• Shift / Correr: Correr más rápido\n• E / Enter / Botón Acción: Hablar, entrar, subir escaleras\n• F: Golpe rápido (combate) · G: Golpe fuerte · V: Bloqueo · C: Esquiva\n• M / 📱: Abrir o cerrar el Teléfono\n• Esc: Cerrar menú\n\nEN VEHÍCULO:\n• K / 🔑: Encender/apagar motor (en Neutro)\n• R / ▲ y Q / ▼: Subir/bajar marcha\n• W/S o Acelerar/Frenar · A/D o ◀ ▶ girar\n• E / Bajar: Bajarse (frena primero)');return ''}],
    ...(!(typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode())?[['Borrar partida y reiniciar',()=>{S=JSON.parse(JSON.stringify(D0));save();location.reload();return ''}]]:[]),
    [isDead?'← Volver (Batería 0%)':'← Pantalla de Inicio',()=>{if(isDead)phoneDeadScreen();else menu('home');return ''}]
  ]},body,html)}
function rememberPhoneApp(id){const tile=Array.from(document.querySelectorAll('.app-ic')).find(el=>el.dataset.app===id),old=phoneRecentApps.find(app=>app.id===id);const meta=PHONE_APP_STORE_CATALOG.find(a=>a.id===id);let app=old||(meta&&{id,icon:meta.icon,label:meta.name,color:meta.color});if(tile){const icon=tile.querySelector('i'),label=tile.querySelector('.app-label');app={id:id,icon:icon?icon.textContent:'◉',label:label?label.textContent:id,color:icon?icon.style.background:'#334155'}}if(app)phoneRecentApps=[app,...phoneRecentApps.filter(item=>item.id!==id)].slice(0,6)}
function openApp(id){if(id==='cfg'&&S.phone.bat<=0)return appAjustes(true);if(S.phone.bat<=0){phoneDeadScreen();return}
  const kidsSafeIds=['mp','familia','animalia','map','radio','eats','inv'];
  const inKids=typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode();
  if(id!=='vivienda'&&id!=='inv'&&id!=='appstore'&&!(inKids&&kidsSafeIds.includes(id))&&!isAppInstalled(id)){const meta=PHONE_APP_STORE_CATALOG.find(a=>a.id===id);toast(`🛍️ Descarga «${meta?meta.name:id}» primero en Cero App Store.`);return openApp('appstore')}
  if(id!=='cfg'&&drainBat(1)<=0){phoneDeadScreen();return}
  const previous=capturePhoneView(),fromPhone=!!(cur&&cur.phone);if(previous)phoneHistory.push(previous);rememberPhoneApp(id);if(fromPhone)phoneFlowDepth++;
  try{
    if(id==='cfg')return appAjustes(true);
    if(id==='appstore')return appStoreDlg();
    if(id==='mp')return typeof MP_LOCAL!=='undefined'?MP_LOCAL.openApp():menu('home');
    if(id==='id')return appIdentidad();
    if(id==='bank')return appBanco();
    if(id==='consorcio')return appConsorcio();
    if(id==='net')return appInternet('home');
    if(id==='msg')return menu('msg');
    if(id==='vivienda')return HOME.openMyHomeDlg();
    if(id==='map')return menu('map');
    if(id==='inv')return invDlg();
    if(id==='recipes')return craftDlg('cook','phone');
    if(id==='hoy')return menu('hoy');
    if(id==='gente')return menu('gente');
    if(id==='radio')return menu('radio');
    if(id==='perfil')return typeof appPerfil!=='undefined'?appPerfil('resumen'):menu('hoy');
    if(id==='eats')return typeof PHYS!=='undefined'?PHYS.openDeliveryApp():menu('home');
    if(id==='shop')return typeof PHYS!=='undefined'?PHYS.openOnlineShopApp():menu('home');
    if(id==='agenda')return typeof PHYS!=='undefined'?PHYS.openAgendaApp():menu('home');
    if(id==='miCamino')return typeof MI_CAMINO!=='undefined'?miCaminoApp():menu('home');
    if(id==='animalia')return typeof ANIMALIA!=='undefined'?ANIMALIA.openApp('pets'):menu('home');
    if(id==='patrimonio')return typeof PATRIMONIO!=='undefined'?PATRIMONIO.openApp('resumen'):menu('home');
    if(id==='familia')return typeof HOME_LIFE!=='undefined'?HOME_LIFE.openApp('oficios'):menu('home');
    if(id==='loans')return typeof PHYS!=='undefined'?PHYS.openLoansDlg():menu('home');
    if(id==='infra')return typeof INFO_GOV!=='undefined'?INFO_GOV.openCitizenServicesApp():typeof INFRA!=='undefined'?INFRA.openInfraApp('resumen'):menu('home');
    return menu('home')
  }finally{if(fromPhone)phoneFlowDepth--}}
const PHONE_MAP_PLACES=[
  {id:'comisaria',icon:'🚔',cat:'tramites',desc:'Cédula, licencia y seguridad · 24 h'},
  {id:'ayuntamiento',icon:'🏛️',cat:'tramites',desc:'Registro civil y trámites · 8:00–18:00'},
  {id:'academia',icon:'🎓',cat:'tramites',desc:'Cursos y formación técnica'},
  {id:'clinica',icon:'🏥',cat:'salud',desc:'Emergencias y seguro médico · 24 h'},
  {id:'botica',icon:'💊',cat:'salud',desc:'Medicinas y remedios'},
  {id:'rosa',icon:'🛒',cat:'compras',desc:'Comida y artículos del barrio'},
  {id:'pawn',icon:'📦',cat:'compras',desc:'Empeño, herramientas y artículos'},
  {id:'banco',icon:'🏦',cat:'dinero',desc:'Banco de Cero'},
  {id:'coop',icon:'🏦',cat:'dinero',desc:'Cooperativa Popular del Sur'},
  {id:'taller',icon:'🔧',cat:'trabajo',desc:'Taller mecánico'},
  {id:'puerto',icon:'⚓',cat:'trabajo',desc:'Almacén y zona portuaria'},
  {id:'planta',icon:'⚡',cat:'trabajo',desc:'Agua y electricidad'},
  {id:'gas1',icon:'⛽',cat:'transporte',desc:'Gasolinera exterior en el Puerto'},
  {id:'gas2',icon:'⛽',cat:'transporte',desc:'Gasolinera exterior en Distrito Central'},
  {id:'glp1',icon:'🔥',cat:'transporte',desc:'Planta de Gas GLP (tanques de estufa y autos GLP · Puerto)'},
  {id:'glp2',icon:'🔥',cat:'transporte',desc:'Envasadora Caribe-Gas GLP (Distrito Central)'}
];
let phoneMapCategory='cerca';
function phonePersonalPlaces(){
  const pins=[];
  function add(id,icon,n,desc,x,z){
    pins.push({id,icon,n,desc,x,z,cat:'mios',d:Math.round(Math.hypot(pl.x-x,pl.z-z))});
  }
  if(typeof B!=='undefined'&&typeof HOME!=='undefined'){
    const homes=Object.values(HOME.ensure().props);
    const regional=S.worldExp?.homes||{};
    for(const [key,id] of [['lomas','casa_lomas'],['ensanche','condo_ensanche']]){
      if((regional[key+'Own']||regional[key+'Rent']>=S.d)&&!homes.some(p=>p.id===id&&['owner','tenant'].includes(p.role))){
        homes.push({id,role:regional[key+'Own']?'owner':'tenant'});
      }
    }
    for(const p of homes){
      if(!['owner','tenant'].includes(p.role))continue;
      const b=B.find(q=>p.id==='apto_ciudad'?q.n==='Residencial Mirador':q.int?.id===(p.id==='cuarto_p2'?'cuarto':p.id));
      if(!b)continue;
      const side=b.int?.entrySide||'north';
      const dx=side==='east'?1:side==='west'?-1:0,dz=side==='north'?1:side==='south'?-1:0;
      add('home_'+p.id,'🏠',p.n||b.n,p.id==='cuarto_p2'?'Entra y sube las escaleras':p.id==='apto_ciudad'?'Interactúa con el residencial para subir':'Entrada · Cruza la puerta a pie',b.x+dx*(b.w/2+.7),b.z+dz*(b.d/2+.7));
    }
  }
  if(typeof VH!=='undefined')for(const t of ['car','moto']){
    const v=VH.find(q=>q.t===t);
    if(!v||!S[t]||S.impound?.[t])continue;
    const pos=typeof riding!=='undefined'&&v===riding?pl:v;
    add('vehicle_'+t,t==='car'?'🚗':'🛵',t==='car'?'Mi carro':'Mi moto',pos===pl?'En uso':'Ubicación del vehículo',pos.x,pos.z);
  }
  return pins;
}
function phoneMapPlace(id){
  if(typeof id==='string'&&/^(home_|vehicle_)/.test(id)){
    const personal=phonePersonalPlaces().find(p=>p.id===id);
    if(personal)return personal;
  }
  const info=PHONE_MAP_PLACES.find(p=>p.id===id)||{id,icon:'📍',cat:'otros',desc:'Lugar de Isla Cero'},b=typeof B!=='undefined'&&B.find(x=>x.int&&x.int.id===id);
  if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.resolve3DEntrance==='function'){
    const d3=NAV_HUD.resolve3DEntrance(id);
    if(d3&&Number.isFinite(d3.x)&&Number.isFinite(d3.z)){
      return {...info,n:(b&&b.n)||d3.n||id,x:d3.x,z:d3.z,d:Math.round(Math.hypot(pl.x-d3.x,pl.z-d3.z))};
    }
  }
  return b?{...info,n:b.n,x:b.x,z:b.z,d:Math.round(Math.hypot(pl.x-b.x,pl.z-b.z))}:null}
function phoneMapAllPlaces(){const ids=new Set(PHONE_MAP_PLACES.map(p=>p.id));if(typeof B!=='undefined')B.forEach(b=>{if(b.int&&b.int.id&&b.n&&!/(_back|_p2|trastienda|boveda|bóveda)/i.test(b.int.id))ids.add(b.int.id)});return [...ids].map(phoneMapPlace).filter(Boolean).sort((a,b)=>a.d-b.d)}
function phoneMapOpen(category){phoneMapCategory=category;menu('map')}
function phoneMapSelect(id){const place=phoneMapPlace(id);if(!place)return toast('Destino no disponible.');
  if(place.cat==='mios'&&typeof WORLD_EXP!=='undefined'&&S.worldExp){
    const span=WORLD_EXP.ZOOM_LEVELS[S.worldExp.mapZoom??1]?.span;
    if(Math.max(Math.abs(place.x-pl.x),Math.abs(place.z-pl.z))>span*.46)S.worldExp.mapZoom=0;
  }
  if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.setPersonalRoute==='function')NAV_HUD.setPersonalRoute(place);else{S.phone.route=id;S.phone.routeSource='personal';save()}menu('map');toast(`📍 ${place.n} · ${place.d} m · Ruta personal marcada`)}
function phoneMapClear(){if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.clearGpsRoute==='function')NAV_HUD.clearGpsRoute({silent:true});else{delete S.phone.route;delete S.phone.personalRoute;delete S.phone.routeSource}save();menu('map');toast('Ruta personal eliminada.')}
function phoneMapFocusMission(id){if(typeof MD==='undefined'||typeof MD.focusMissionBlip!=='function')return;MD.focusMissionBlip(id);menu('map')}
function phoneMapZoom(delta){if(typeof WORLD_EXP==='undefined')return;WORLD_EXP.setMapZoom(delta);menu('map')}
function phoneTuneRadio(index){if(typeof AUDIO==='undefined'||typeof RADIO_STATIONS==='undefined')return;toast(AUDIO.tuneRadio(index));menu('radio')}
function drawPhoneMapRoute(){
  const mc=$('mm');
  if(!mc)return;
  let span=330,cx=-10,cz=-36;
  if(typeof WORLD_EXP!=='undefined'){const idx=clamp(S.worldExp.mapZoom??1,0,WORLD_EXP.ZOOM_LEVELS.length-1);span=WORLD_EXP.ZOOM_LEVELS[idx].span;if(idx){cx=pl.x;cz=pl.z}}
  if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.drawMapPins)MP_LOCAL.drawMapPins(mc,cx,cz,span);
  const ctx=mc.getContext('2d');
  ctx.save();
  ctx.font='15px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  for(const pin of phonePersonalPlaces()){
    const x=(pin.x-cx)/span*mc.width+mc.width/2,z=(pin.z-cz)/span*mc.height+mc.height/2;
    if(x<0||z<0||x>mc.width||z>mc.height)continue;
    ctx.fillStyle=pin.id===S.phone.route?'#ffcc66':'#10263e';ctx.beginPath();ctx.arc(x,z,10,0,Math.PI*2);ctx.fill();ctx.fillText(pin.icon,x,z);
  }
  // Puntos de misión tipo GTA sobre el mapa CERO-TEL (C, R, CH, M, S, V, ?)
  if(typeof MD!=='undefined'&&typeof MD.getMapBlips==='function'){
    const blips=MD.getMapBlips();
    for(let i=blips.length-1;i>=0;i--){
      const b=blips[i];
      if(!b||!Number.isFinite(b.x)||!Number.isFinite(b.z))continue;
      const x=(b.x-cx)/span*mc.width+mc.width/2;
      const z=(b.z-cz)/span*mc.height+mc.height/2;
      if(x<-12||z<-12||x>mc.width+12||z>mc.height+12)continue;
      const r=b.tracked||b.status==='ready'?11.5:(b.type==='main'?10:8.5);
      if(b.tracked||b.status==='ready'||b.status==='active'){
        ctx.strokeStyle=b.color||'#facc15';
        ctx.lineWidth=2.5;
        ctx.beginPath();ctx.arc(x,z,r+3,0,Math.PI*2);ctx.stroke();
      }
      ctx.fillStyle=b.color||'#facc15';
      ctx.strokeStyle='#090d16';
      ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(x,z,r,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#090d16';
      ctx.font=`900 ${b.letter.length>1?8.5:10.5}px system-ui`;
      ctx.fillText(b.letter,x,z+0.5);
    }
  }
  ctx.restore();
  const place=phoneMapPlace(S.phone.route);if(!place||place.cat==='mios')return;
  const g=mc.getContext('2d');
  const x=(place.x-(cx-span/2))/span*mc.width,z=(place.z-(cz-span/2))/span*mc.height;if(x<0||x>mc.width||z<0||z>mc.height)return;g.fillStyle='#ffcc66';g.strokeStyle='#172234';g.lineWidth=2;g.beginPath();g.arc(x,z,7,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#172234';g.font='bold 10px system-ui';g.textAlign='center';g.fillText('✓',x,z+3)}
const CREATOR_NAMES_BY_GENDER={
  male:['Alex','Santi','Leo','Mateo','Cris','Dani','Marcos','Diego','Yandel','Carlos'],
  female:['Camila','Valeria','Sofía','Maya','Luna','Carla','Elena','Marisol','Nati','Kenia']
};
const CREATOR_NAMES=[...CREATOR_NAMES_BY_GENDER.male,...CREATOR_NAMES_BY_GENDER.female];
const CREATOR_GENDERS=[['male','♂️ Masculino'],['female','♀️ Femenino']];
const CREATOR_SKINS=[['#ffdbac','Muy claro'],['#f1c27d','Claro'],['#e0ac69','Trigueño'],['#c68642','Canela'],['#8d5524','Moreno'],['#5c3a1e','Oscuro']];
const CREATOR_PRESETS={
  male:[
    {id:'m_urbano',icon:'🎧',name:'Urbano Caribeño',desc:'Degradado limpio, estilo callejero y vibra relajada.',playerName:'Alex',outfit:0,look:{gender:'male',hairType:'liso',hs:'fade',hc:'#1a1410',bd:'stubble',sk:'#c68642',ac:'none',eye:'normal',nose:'normal',mouth:'smile'}},
    {id:'m_rizo',icon:'🌊',name:'Rizo Natural',desc:'Rizos marcados, camisa a rayas y actitud abierta.',playerName:'Santi',outfit:14,look:{gender:'male',hairType:'rizo',hs:'curly',hc:'#4a2c17',bd:'goatee',sk:'#e0ac69',ac:'none',eye:'wide',nose:'round',mouth:'smile'}},
    {id:'m_afro',icon:'🔥',name:'Afro Clásico',desc:'Afro caribeño definido con presencia de barrio.',playerName:'Yandel',outfit:1,look:{gender:'male',hairType:'crespo',hs:'afro',hc:'#1a1410',bd:'stubble',sk:'#5c3a1e',ac:'shades',eye:'normal',nose:'broad',mouth:'normal'}},
    {id:'m_ejecutivo',icon:'💼',name:'Ejecutivo Joven',desc:'Peinado lateral cuidado y look de lino elegante.',playerName:'Mateo',outfit:9,look:{gender:'male',hairType:'liso',hs:'sideswept',hc:'#1a1410',bd:'none',sk:'#f1c27d',ac:'glasses',eye:'narrow',nose:'sharp',mouth:'normal'}},
    {id:'m_costero',icon:'🌴',name:'Costero Relajado',desc:'Rastas largas y estilo playero del Caribe.',playerName:'Leo',outfit:3,look:{gender:'male',hairType:'crespo',hs:'dreads',hc:'#1a1410',bd:'full',sk:'#8d5524',ac:'shades',eye:'sleepy',nose:'broad',mouth:'smile'}}
  ],
  female:[
    {id:'f_urbana',icon:'✨',name:'Urbana Caribeña',desc:'Pelo largo ondulado, aros dorados y top urbano.',playerName:'Camila',outfit:21,look:{gender:'female',hairType:'rizo',hs:'long_wavy',hc:'#1a1410',bd:'none',sk:'#c68642',ac:'hoops',eye:'sparkle',nose:'small',mouth:'smile'}},
    {id:'f_rizos',icon:'🌺',name:'Rizos Tropicales',desc:'Rizos largos definidos y vestido lleno de color.',playerName:'Valeria',outfit:16,look:{gender:'female',hairType:'rizo',hs:'curly_long',hc:'#4a2c17',bd:'none',sk:'#e0ac69',ac:'studs',eye:'wide',nose:'small',mouth:'freckles'}},
    {id:'f_afro',icon:'👑',name:'Afro Corona',desc:'Doble moño afro con estilo caribeño moderno.',playerName:'Kenia',outfit:22,look:{gender:'female',hairType:'crespo',hs:'afro_puff',hc:'#1a1410',bd:'none',sk:'#5c3a1e',ac:'hoops',eye:'sparkle',nose:'round',mouth:'soft'}},
    {id:'f_ejecutiva',icon:'💼',name:'Ejecutiva Moderna',desc:'Corte bob impecable y conjunto sastre profesional.',playerName:'Elena',outfit:23,look:{gender:'female',hairType:'liso',hs:'bob',hc:'#9b2c1a',bd:'none',sk:'#f1c27d',ac:'glasses',eye:'normal',nose:'sharp',mouth:'soft'}},
    {id:'f_trenzas',icon:'💫',name:'Trenzas del Barrio',desc:'Trenzas largas, estilo denim y energía segura.',playerName:'Maya',outfit:6,look:{gender:'female',hairType:'crespo',hs:'braids',hc:'#1a1410',bd:'none',sk:'#8d5524',ac:'hoops',eye:'wide',nose:'normal',mouth:'smile'}}
  ]
};
let _creatorPreviewView='f';
function applyCreatorPreset(preset){
  if(!preset)return;
  S.look=Object.assign({hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',sk:'#c68642',gender:'male',hairType:'liso',eye:'normal',nose:'normal',mouth:'normal'},preset.look||{});
  if(preset.playerName)S.playerName=preset.playerName;
  if(Number.isInteger(preset.outfit)&&OUTFITS[preset.outfit])S.outfit=preset.outfit;
  if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(S.look);
  if(S.groom&&S.look.gender==='female'){S.groom.beardLen=0;S.groom.beardDays=0}
  if(typeof applyPlayerLook==='function')applyPlayerLook();
}
function setCreatorGender(gender){
  const g=gender==='female'?'female':'male';
  const presets=CREATOR_PRESETS[g]||CREATOR_PRESETS.male;
  applyCreatorPreset(presets[0]);
}
const CREATOR_BGS=[
  {id:'nuevo',icon:'🌴',name:'Recién llegado',desc:'Empiezas sin un oficio definido, pero sabes moverte y tratar con la gente.',skills:{com:10,seg:10},apt:{soc:11},cash:30,apply:()=>{}},
  {id:'tec',icon:'🔧',name:'Ayudante de taller',desc:'Aprendiste mantenimiento básico entre motores, herramientas y cables.',skills:{mec:20,elec:12},apt:{coo:12},cash:25,history:{experience:{mec:4,elec:2},knowledge:['mecanica_veh']},apply:()=>{S.m=25}},
  {id:'calle',icon:'🕶️',name:'Buscavidas del sur',desc:'Conoces las calles, detectas riesgos y sabes cuándo salir de un problema.',skills:{seg:20,cond:12},apt:{per:12,ctl:11},cash:50,history:{experience:{seg:4}},apply:()=>{S.m=50;H('c',5);H('p',-3)}},
  {id:'comercio',icon:'🛒',name:'Ayudante de colmado',desc:'Tienes práctica atendiendo clientes, calculando precios y ordenando mercancía.',skills:{com:20,adm:12},apt:{soc:12},cash:40,history:{experience:{com:4,adm:2},knowledge:['gestion_inv','precios_isla']},apply:()=>{S.m=40}},
  {id:'cocina',icon:'🍲',name:'Ayudante de cocina',desc:'Aprendiste a preparar comida criolla y a resolver con lo que hay en la despensa.',skills:{coc:20,com:10},apt:{coo:11},cash:35,history:{experience:{coc:4,com:1}},apply:()=>{S.m=35}},
  {id:'estudiante',icon:'💻',name:'Estudiante técnico',desc:'Tienes bases de informática y curiosidad por reparar aparatos.',skills:{inf:20,electro:10},apt:{per:12},cash:20,history:{experience:{inf:2,electro:2},courses:[{code:'IC-ORIG-ESTUDIANTE-INF',id:'curso_inf_basico',subject:'inf',title:'Introducción a Informática y Cero-Net',inst:'Aula Comunitaria Cero-Net',grade:86,theory:40}]},apply:()=>{S.m=20}},
  {id:'chofer',icon:'🛵',name:'Chofer de ruta',desc:'Conoces las rutas, conduces con cuidado y sabes hacer mantenimiento sencillo.',skills:{cond:20,mec:10},apt:{coo:12},cash:40,history:{experience:{cond:4,mec:1},knowledge:['rutas_isla']},apply:()=>{S.m=40}},
  {id:'obra',icon:'🧱',name:'Ayudante de construcción',desc:'Has cargado materiales y colaborado en reparaciones y tuberías.',skills:{const:20,plom:10},apt:{str:12,end:11},cash:25,history:{experience:{const:4,plom:2}},apply:()=>{S.m=25}},
  {id:'salud',icon:'🩹',name:'Voluntario comunitario',desc:'Has apoyado a vecinos con cuidados básicos y preparación de remedios.',skills:{med:20,coc:10},apt:{soc:12,ctl:11},cash:30,history:{experience:{med:3,coc:1},courses:[{code:'IC-ORIG-SALUD-MED',id:'curso_primeros_auxilios',subject:'med',title:'Primeros auxilios comunitarios',inst:'Brigada Comunitaria de Salud',grade:84,theory:35}]},apply:()=>{S.m=30}}
];
let _crBg=0;
let _crMode='custom';
let _crSeed=null;
let _crPrefs={housing:'auto',job:'auto',debt:'auto',district:'auto'};
let _pendingWorldCleanupIds=[];
let _suspendedSaveSnapshot=null;
let _pendingNewGameCreator=false;

const GAME_SESSION=(()=>{
  let _seq=0;
  let _currentId='';
  let _currentSeed=null;
  const _timers=new Set();
  let _baseNpcSnapshot=null;

  function snapshotBaseNpcs(){
    if(_baseNpcSnapshot||typeof NP==='undefined'||!Array.isArray(NP))return;
    _baseNpcSnapshot=NP.map(n=>n?({
      n:n.n,x:n.x,z:n.z,hx:n.hx,hz:n.hz,fx:n.fx,fz:n.fz,
      c:n.c,d:n.d,inB:n.inB,floorId:n.floorId,
      sp:n.sp,mv:0,pose:null,aa:'',at:0
    }):null);
  }

  function restoreBaseNpcs(){
    if(!_baseNpcSnapshot||typeof NP==='undefined'||!Array.isArray(NP))return;
    // Eliminar NPCs temporales agregados por encuentros/misiones si exceden el catálogo base
    if(NP.length>_baseNpcSnapshot.length){
      NP.splice(_baseNpcSnapshot.length);
    }
    for(let i=0;i<_baseNpcSnapshot.length&&i<NP.length;i++){
      const snap=_baseNpcSnapshot[i],npc=NP[i];
      if(!snap||!npc)continue;
      npc.x=Number.isFinite(snap.hx)?snap.hx:snap.x;
      npc.z=Number.isFinite(snap.hz)?snap.hz:snap.z;
      if(snap.hx!==undefined)npc.hx=snap.hx;
      if(snap.hz!==undefined)npc.hz=snap.hz;
      if(snap.fx!==undefined)npc.fx=snap.fx;
      if(snap.fz!==undefined)npc.fz=snap.fz;
      npc.mv=0;npc.pose=null;npc.aa='';npc.at=0;
      delete npc._hostile;delete npc._fleeing;delete npc._stunned;delete npc._ko;
      delete npc._questTemp;delete npc._crucesTemp;
    }
  }
  snapshotBaseNpcs();

  function nextSessionId(seed){
    _seq++;
    const rand=Math.random().toString(36).slice(2,7);
    const seedTag=seed!=null?String(seed).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,12):'rnd';
    _currentId=`sess_${Date.now().toString(36)}_${_seq}_${seedTag}_${rand}`;
    _currentSeed=seed!=null?seed:null;
    return _currentId;
  }

  function schedule(fn,ms){
    const sid=_currentId;
    const handle=setTimeout(()=>{
      _timers.delete(handle);
      if(sid!==_currentId)return;
      if(typeof fn==='function')fn();
    },Math.max(0,Number(ms)||0));
    _timers.add(handle);
    return handle;
  }

  function cancelAllTimers(){
    for(const h of _timers){
      try{clearTimeout(h)}catch(_){}
    }
    _timers.clear();
  }

  function cleanupWorldEntities(ids){
    const list=Array.from(new Set([...(Array.isArray(ids)?ids:[]),..._pendingWorldCleanupIds]));
    let removed=0;
    if(typeof WSD!=='undefined'&&typeof WSD.resetSession==='function'){
      const res=WSD.resetSession(list);
      if(res&&res.removed)removed+=res.removed;
    }else{
      if(typeof B!=='undefined'&&Array.isArray(B)&&list.length){
        const idSet=new Set(list);
        for(let i=B.length-1;i>=0;i--){
          const b=B[i];
          if(b&&(idSet.has(b.wsdId)||(b.int&&idSet.has(b.int.id)&&b.wsdId))){
            B.splice(i,1);removed++;
          }
        }
      }
      if(typeof UBOX!=='undefined'&&Array.isArray(UBOX)&&list.length){
        const idSet=new Set(list);
        for(let i=UBOX.length-1;i>=0;i--){
          if(UBOX[i]&&idSet.has(UBOX[i].spatialEntityId))UBOX.splice(i,1);
        }
      }
    }
    _pendingWorldCleanupIds=[];
    return {ok:true,removed,clearedIds:list};
  }

  function resetRuntimeState(){
    // 1. Cancelar temporizadores y operaciones asíncronas de la partida anterior
    cancelAllTimers();

    // 2. Vehículos y estado de conducción
    if(typeof riding!=='undefined')riding=null;
    if(typeof vel!=='undefined')vel=0;
    if(typeof ang!=='undefined')ang=0;
    if(typeof VH!=='undefined'&&Array.isArray(VH)){
      VH.length=0;
      if(typeof mkV==='function')mkV('bici','#e63946',-4,7);
    }

    // 3. Combate, persecuciones y peleas callejeras
    if(typeof STREET_FIGHT_ENGINE!=='undefined'){
      try{
        if(typeof STREET_FIGHT_ENGINE.isActive==='function'&&STREET_FIGHT_ENGINE.isActive()&&typeof STREET_FIGHT_ENGINE.endFight==='function'){
          STREET_FIGHT_ENGINE.endFight('session_reset','');
        }
      }catch(_){}
    }
    if(typeof CQC!=='undefined')CQC=null;
    if(typeof COMBAT!=='undefined'&&COMBAT.live){
      Object.assign(COMBAT.live,{
        active:false,target:null,aiming:false,aimDx:1,aimDz:0,aimSpread:0.18,
        recoilHeat:0,combo:0,comboUntil:0,plCd:0,blkUntil:0,dgUntil:0,
        stunUntil:0,counterUntil:0,muzzleT:0,lastShotT:0,lastActionMsg:'',
        lastActionT:0,tracers:[],npcAI:{},reactions:{}
      });
    }

    // 4. Interiores, diálogos, posición y animación del jugador
    if(typeof inBld!=='undefined')inBld=null;
    if(typeof upFloor!=='undefined')upFloor=null;
    if(typeof cur!=='undefined')cur=null;
    if(typeof phoneHistory!=='undefined'&&Array.isArray(phoneHistory))phoneHistory.length=0;
    if(typeof phoneInternetCache!=='undefined'&&phoneInternetCache.clear)phoneInternetCache.clear();
    if(typeof pl!=='undefined'&&pl){
      pl.x=0;pl.z=6;pl.vx=0;pl.vz=0;pl.mv=0;pl.pose=null;pl.aa='';pl.at=0;pl.bk=false;
    }

    // 5. Objetos en el suelo / mundo y escenas callejeras
    if(typeof WORLD_ITEMS!=='undefined'&&typeof WORLD_ITEMS.clearAll==='function'){
      try{WORLD_ITEMS.clearAll()}catch(_){}
    }
    if(typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.resetSession==='function'){
      try{DOMINICAN_LIFE.resetSession()}catch(_){}
    }

    // 6. Restaurar NPCs base a sus coordenadas y estados originales
    restoreBaseNpcs();

    // 7. Limpiar cachés de navegación GPS, cinemáticas y objetivos
    if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.reset==='function'){
      try{CINEMATICS.reset()}catch(_){}
    }
    if(typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.resetSession==='function'){
      try{NAV_HUD.resetSession()}catch(_){}
    }
    if(typeof OBJECTIVE_DIRECTOR!=='undefined'&&typeof OBJECTIVE_DIRECTOR.resetSession==='function'){
      try{OBJECTIVE_DIRECTOR.resetSession()}catch(_){}
    }

    // 8. Notificar al motor Three.js para reconstruir instancias y limpiar balizas
    if(typeof window!=='undefined'&&window.ISLA_PILOT_3D&&typeof window.ISLA_PILOT_3D.resetSession==='function'){
      try{window.ISLA_PILOT_3D.resetSession(_currentId)}catch(_){}
    }
  }

  function beginNewGame(opts){
    const o=opts||{};
    snapshotBaseNpcs();
    const prevS=typeof S!=='undefined'&&S?S:null;
    const savedIds=Object.keys((prevS&&prevS.spatial&&prevS.spatial.customBuildings)||{});
    const generatedIds=(prevS&&prevS.worldGen&&prevS.worldGen.buildingIds)||[];
    _pendingWorldCleanupIds=Array.from(new Set([..._pendingWorldCleanupIds,...savedIds,...generatedIds]));

    // Conservar únicamente preferencias globales (audio, modo de manejo; gráficos/tema viven en localStorage)
    const preservedAudio=prevS&&prevS.audioCfg?JSON.parse(JSON.stringify(prevS.audioCfg)):null;
    const preservedDrive=prevS&&prevS.driveMode?prevS.driveMode:null;

    // Limpiar mundo anterior antes de reiniciar S
    cleanupWorldEntities(_pendingWorldCleanupIds);

    // Nuevo estado limpio con ID de sesión y semilla únicos
    const sid=nextSessionId(o.seed);
    S=JSON.parse(JSON.stringify(D0));
    S.sessionId=sid;
    S.sessionSeed=o.seed!=null?o.seed:null;
    if(preservedAudio)S.audioCfg=preservedAudio;
    if(preservedDrive)S.driveMode=preservedDrive;

    resetRuntimeState();

    _crBg=0;
    _crMode=o.mode||'custom';
    _crSeed=o.seed!=null?o.seed:null;
    _crPrefs={housing:'auto',job:'auto',debt:'auto',district:'auto'};
    _suspendedSaveSnapshot=null;
    _pendingNewGameCreator=false;
    return {sessionId:sid,seed:S.sessionSeed};
  }

  return {
    get currentId(){return _currentId},
    get currentSeed(){return _currentSeed},
    get pendingTimers(){return _timers.size},
    snapshotBaseNpcs,
    restoreBaseNpcs,
    nextSessionId,
    schedule,
    cancelAllTimers,
    cleanupWorldEntities,
    resetRuntimeState,
    beginNewGame
  };
})();
if(typeof window!=='undefined')window.GAME_SESSION=GAME_SESSION;

function resetForNewGame(opts){
  return GAME_SESSION.beginNewGame(opts);
}
function startGeneratedWorld(){
  GAME_SESSION.cleanupWorldEntities(_pendingWorldCleanupIds);
  if(typeof WORLD_EXP!=='undefined'&&WORLD_EXP.registerAllIntoWSD)WORLD_EXP.registerAllIntoWSD();
  if(typeof WSD!=='undefined'&&WSD.ensure)WSD.ensure();
  if(typeof EXP_LIFE!=='undefined'&&EXP_LIFE.syncAllDistricts)EXP_LIFE.syncAllDistricts();
  if(typeof BIZ_ECO!=='undefined'){BIZ_ECO.ensure();BIZ_ECO.syncBusinessFixtures()}
  if(typeof NPC_SETTLEMENTS!=='undefined'&&NPC_SETTLEMENTS.sync)NPC_SETTLEMENTS.sync();
  if(typeof WORLD_NEXUS!=='undefined'&&WORLD_NEXUS.recomputeField)WORLD_NEXUS.recomputeField();
  if(typeof WSD!=='undefined'&&typeof WSD.clearNavigationCaches==='function')WSD.clearNavigationCaches();
  if(typeof rebakeGround==='function')rebakeGround();
  if(typeof window!=='undefined'&&window.ISLA_PILOT_3D&&typeof window.ISLA_PILOT_3D.rebuildWorld==='function'){
    try{window.ISLA_PILOT_3D.rebuildWorld()}catch(_){}
  }
  const distCount=typeof WSD!=='undefined'&&WSD.DISTRICTS?Object.keys(WSD.DISTRICTS).length:10;
  return{ok:true,sessionId:S.sessionId||GAME_SESSION.currentId,message:`Los ${distCount} distritos artesanales de Isla Cero están activos y conectados.`};
}
function applyCreatorOrigin(bg,opts){
  if(typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&typeof INITIAL_LIFE_DIRECTOR.startNewLife==='function'){
    const o=opts||{};
    const mode=o.mode||_crMode||'custom';
    const trajId=o.trajectoryId||(bg&&(bg.trajectoryId||bg.id))||null;
    return INITIAL_LIFE_DIRECTOR.startNewLife({
      mode,
      seed:o.seed!=null?o.seed:(_crSeed!=null?_crSeed:undefined),
      trajectoryId:mode==='custom'?trajId:o.trajectoryId,
      housing:o.housing||_crPrefs.housing||'auto',
      job:o.job||_crPrefs.job||'auto',
      debt:o.debt||_crPrefs.debt||'auto',
      district:o.district||_crPrefs.district||'auto'
    });
  }
  if(bg&&typeof bg.apply==='function')bg.apply();
  const history=(bg&&bg.history)||{};
  if(typeof HUELLA!=='undefined'){
    const h=HUELLA.ensure();
    Object.keys(h.trades).forEach(trade=>{h.trades[trade]=(bg&&bg.skills&&bg.skills[trade])||0});
    Object.keys(h.apt).forEach(apt=>{h.apt[apt]=(bg&&bg.apt&&bg.apt[apt])||10});
    if(!h.know)h.know={};
    (history.knowledge||[]).forEach(know=>{
      if(KNOW_INFO[know]&&!h.know[know]){
        h.know[know]=1;
        HUELLA.record(`Conocimiento: ${KNOW_INFO[know]} (Origen: ${bg.name})`);
      }
    });
  }
  if(typeof EDU==='undefined')return null;
  const edu=EDU.ensure();
  Object.entries(history.experience||{}).forEach(([trade,shifts])=>{
    edu.workExp[trade]=Math.max(edu.workExp[trade]||0,shifts);
  });
  (history.courses||[]).forEach(course=>{
    edu.theory[course.subject]=Math.max(edu.theory[course.subject]||0,course.theory);
    if(!edu.transcript.some(record=>record.code===course.code)){
      edu.transcript.push({code:course.code,id:course.id,title:course.title,inst:course.inst,day:1,grade:course.grade,verified:true,origin:bg.id});
    }
  });
  return null;
}
function creatorBackgroundHistory(bg){
  const history=bg.history||{};
  const entries=(history.courses||[]).map(course=>`<div>📘 Curso completado: ${esc(course.title)} (${course.grade}/100)</div>`);
  Object.entries(history.experience||{}).forEach(([trade,shifts])=>{
    const name=typeof TRADES!=='undefined'&&TRADES[trade]?TRADES[trade].n:trade;
    entries.push(`<div>🧰 ${esc(name)}: ${shifts} turnos de experiencia previa</div>`);
  });
  (history.knowledge||[]).forEach(know=>{
    if(typeof KNOW_INFO!=='undefined'&&KNOW_INFO[know])entries.push(`<div>🧠 Conocimiento: ${esc(KNOW_INFO[know])}</div>`);
  });
  return `<div style="margin-top:7px;padding-top:6px;border-top:1px solid var(--bd);font-size:10px;color:var(--mut)"><b style="color:var(--tx)">Trayectoria previa</b>${entries.length?entries.join(''):'<div>Sin cursos ni experiencia laboral registrada.</div>'}</div>`;
}
function drawCreatorAvatar(look){
  const canvas=$('creatorAvatar');
  if(!canvas)return;
  const width=canvas.clientWidth,height=canvas.clientHeight,ratio=Math.min(window.devicePixelRatio||1,2);
  if(!width||!height)return;
  canvas.width=Math.round(width*ratio);
  canvas.height=Math.round(height*ratio);
  const context=canvas.getContext('2d');
  context.setTransform(ratio,0,0,ratio,0,0);
  const bgGrad=context.createRadialGradient(width*.5,height*.36,8,width*.5,height*.45,Math.max(width,height)*.72);
  bgGrad.addColorStop(0,'#172b45');
  bgGrad.addColorStop(1,'#091321');
  context.fillStyle=bgGrad;
  context.fillRect(0,0,width,height);
  // Subtle studio floor shadow ellipse
  context.fillStyle='rgba(0,0,0,.38)';
  context.beginPath();
  context.ellipse(width*.5,height*.87,width*.26,height*.045,0,0,Math.PI*2);
  context.fill();
  // Draw into an isolated buffer without loading a second game in an iframe.
  const source=document.createElement('canvas');
  source.width=320;
  source.height=260;
  const sourceContext=source.getContext('2d');
  const outfit=OUTFITS[S.outfit||0]||OUTFITS[0];
  const characterLook={
    hs:look.hs||'short',hc:look.hc||'#1a1410',bd:look.bd||'none',
    sk:look.sk||'#c68642',ac:look.ac||'none',cc:look.cc||'#e63946',
    gender:look.gender==='female'?'female':'male',
    hairType:typeof resolveHairType==='function'?resolveHairType(look):(look.hairType||'liso'),
    eye:look.eye||'normal',nose:look.nose||'normal',mouth:look.mouth||'normal',
    pe:0,ot:outfit.ot,pt:outfit.pt,sh:outfit.sh||'#f8fafc',pants:outfit.pants||'regular',shoes:outfit.shoes||'sneakers'
  };
  const gameData=window.ISLA_MODEL_DATA||(window.ISLA_MODEL_DATA={version:1,models:{}});
  if(!gameData.characters)gameData.characters={};
  const hadAppearance=Object.prototype.hasOwnProperty.call(gameData.characters,'9');
  const previousAppearance=gameData.characters['9'];
  gameData.characters['9']={shirt:outfit.c,look:characterLook,body:{width:1,height:1}};
  sourceContext.clearRect(0,0,source.width,source.height);
  const unit=Math.max(20,Math.min(62,source.height*.16));
  const baseline=source.height*.77;
  const pv=_creatorPreviewView||'f';
  try{
    sprite(outfit.c,source.width/2,baseline,unit,9,0,1,0,false,'idle',pv==='b',pv,false,false,null,sourceContext,true);
  }finally{
    if(hadAppearance)gameData.characters['9']=previousAppearance;
    else delete gameData.characters['9'];
  }
  const cropWidth=unit*3.2,cropHeight=unit*3.65;
  const destHeight=Math.min(height*.84,width*.92),destWidth=destHeight*cropWidth/cropHeight;
  context.drawImage(
    source,
    source.width/2-cropWidth/2,baseline-cropHeight+unit*.2,cropWidth,cropHeight,
    (width-destWidth)/2,height*.06,destWidth,destHeight
  );
}
let _crOutfitFilter='recommended';
let _crActivePreset='';
function randomizeCreatorLook(){
  const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
  const g=S.look&&S.look.gender==='female'?'female':'male';
  const hairTypes=typeof HAIR_TYPES!=='undefined'?HAIR_TYPES:[['liso','Liso'],['rizo','Rizo / Ondulado'],['crespo','Crespo / Afro']];
  const ht=pick(hairTypes)[0];
  const matchingHair=typeof HAIR_STYLE_META!=='undefined'
    ?HAIR_STYLES.filter(([id])=>HAIR_STYLE_META[id]&&HAIR_STYLE_META[id].type===ht)
    :HAIR_STYLES;
  const hs=pick(matchingHair.length?matchingHair:HAIR_STYLES)[0];
  const matchingOutfits=OUTFITS.map((o,i)=>({o,i})).filter(({o})=>!o.gender||o.gender===g);
  const chosenOutfit=pick(matchingOutfits.length?matchingOutfits:OUTFITS.map((o,i)=>({o,i})));
  S.look=Object.assign({},S.look||{},{
    gender:g,
    sk:pick(CREATOR_SKINS)[0],
    hairType:ht,
    hs,
    hc:pick(HAIR_COLS)[0],
    eye:pick(EYE_STYLES)[0],
    nose:pick(NOSE_STYLES)[0],
    mouth:pick(MOUTH_STYLES)[0],
    bd:g==='male'?pick(BEARDS)[0]:'none',
    ac:Math.random()<.45?pick(ACCS)[0]:'none'
  });
  S.outfit=chosenOutfit.i;
  _crActivePreset='';
  if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(S.look);
  if(typeof applyPlayerLook==='function')applyPlayerLook();
}
function creatorSkillSummary(bg){
  const skills=Object.entries(bg.skills).map(([trade,value])=>{
    const name=typeof TRADES!=='undefined'&&TRADES[trade]?TRADES[trade].n:trade;
    const grade=typeof HUELLA!=='undefined'?HUELLA.gradeName(value):'Inicial';
    return `<span class="creator-skill">${esc(name)} <b>${grade}</b></span>`;
  });
  const aptitudes=Object.entries(bg.apt).map(([apt,value])=>{
    const name=typeof APT_INFO!=='undefined'&&APT_INFO[apt]?APT_INFO[apt].n:apt;
    return `<span class="creator-skill">${esc(name)} <b>${value}/50</b></span>`;
  });
  return skills.concat(aptitudes).join('');
}
function charCreatorDlg(view,keepScroll){
  const tabMap={home:'identity',presets:'identity',identity:'identity',appearance:'face',face:'face',style:'style',origin:'origin'};
  const tab=tabMap[view]||'identity';
  const prevPanel=keepScroll&&typeof document!=='undefined'?document.querySelector('#dv .cr-panel'):null;
  const savedScroll=prevPanel?prevPanel.scrollTop:0;
  S.look=S.look||{hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',sk:'#c68642',gender:'male',hairType:'liso'};
  if(S.look.gender!=='female'&&S.look.gender!=='male')S.look.gender='male';
  if(!S.look.hairType&&typeof resolveHairType==='function')S.look.hairType=resolveHairType(S.look);
  const bgPool=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&INITIAL_LIFE_DIRECTOR.TRAJECTORIES&&INITIAL_LIFE_DIRECTOR.TRAJECTORIES.length
    ?INITIAL_LIFE_DIRECTOR.TRAJECTORIES
    :CREATOR_BGS;
  const lk=S.look,g=lk.gender,nm=S.playerName||(g==='female'?'Camila':'Alex'),bg=bgPool[_crBg%bgPool.length]||bgPool[0];
  const modeInfo=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&INITIAL_LIFE_DIRECTOR.START_MODES[_crMode]
    ?INITIAL_LIFE_DIRECTOR.START_MODES[_crMode]
    :{id:_crMode,icon:'🧭',name:'Origen personalizado',desc:'Elige cómo quieres comenzar tu vida en Isla Cero.'};
  const gN=g==='female'?'Femenino':'Masculino';
  const htVal=typeof resolveHairType==='function'?resolveHairType(lk):(lk.hairType||'liso');
  const hairTypes=typeof HAIR_TYPES!=='undefined'?HAIR_TYPES:[['liso','Liso'],['rizo','Rizo / Ondulado'],['crespo','Crespo / Afro']];
  const hsN=(HAIR_STYLES.find(x=>x[0]===lk.hs)||['','Corto'])[1];
  const hcN=(HAIR_COLS.find(x=>x[0]===lk.hc)||['','Negro'])[1];
  const bdN=(BEARDS.find(x=>x[0]===lk.bd)||['','Sin barba'])[1];
  const acN=(ACCS.find(x=>x[0]===lk.ac)||['','Ninguno'])[1];
  const skN=(CREATOR_SKINS.find(x=>x[0]===lk.sk)||['','Canela'])[1];
  const outfitObj=OUTFITS[S.outfit||0]||OUTFITS[0];
  const pv=_creatorPreviewView||'f';
  const namePool=CREATOR_NAMES_BY_GENDER[g]||CREATOR_NAMES;
  const presets=CREATOR_PRESETS[g]||CREATOR_PRESETS.male;
  const distLabels={auto:'Automático',barrio:'Barrio Sur',ciudad:'Distrito Central',puerto:'Zona Industrial',playa:'Costa Dorada',lomas_oeste:'Lomas del Oeste',ensanche_sur:'Ensanche Sur',centro_norte:'Parque Logístico Norte',parque_ind_sur:'Complejo Industrial Sur'};
  const houseLabels={auto:'Automático',none:'Sin vivienda',rent_cuarto:'Cuarto alquilado',rent_pension:'Pensión',own_barrio:'Casa propia',rent_apto:'Apto alquilado',own_apto:'Apto propio',hotel:'Hotel'};
  const debtLabels={auto:'Automático',none:'Sin deuda',legal_small:'Préstamo cooperativo',legal_due:'Préstamo bancario',barrio_mikey:'Deuda de calle'};

  const stageHtml=`<aside class="cr-stage">
    <div class="cr-avatar-wrap"><canvas id="creatorAvatar" class="creator-avatar" aria-label="Vista previa fiel del personaje"></canvas></div>
    <div class="cr-cam-bar" role="group" aria-label="Ángulo de cámara">
      <button type="button" class="cr-cam-btn${pv==='f'?' on':''}" data-cr-view="f" aria-pressed="${pv==='f'}">Frente</button>
      <button type="button" class="cr-cam-btn${pv==='s'?' on':''}" data-cr-view="s" aria-pressed="${pv==='s'}">Perfil</button>
      <button type="button" class="cr-cam-btn${pv==='b'?' on':''}" data-cr-view="b" aria-pressed="${pv==='b'}">Espalda</button>
      <button type="button" class="cr-cam-btn rand" data-cr-random="1" title="Aspecto aleatorio" aria-label="Aspecto aleatorio">🎲</button>
    </div>
    <div class="cr-identity-card">
      <div class="cr-identity-name" id="crStageName">${esc(nm)}</div>
      <div class="cr-identity-meta">
        <span class="cr-badge">${g==='female'?'♀️':'♂️'} ${esc(gN)}</span>
        <span class="cr-badge accent">${modeInfo.icon} ${esc(_crMode==='random'?'Destino aleatorio':bg.name)}</span>
      </div>
      <div class="creator-skills">${_crMode==='random'?'<span class="creator-skill">Circunstancias aleatorias coherentes</span>':creatorSkillSummary(bg)}</div>
    </div>
  </aside>`;

  let panelHtml='';
  if(tab==='identity'){
    panelHtml=`<section class="cr-section">
        <div class="cr-section-head"><h4>Nombre del personaje</h4><span>Máx. 24 caracteres</span></div>
        <div class="cr-name-row">
          <input id="crNameInput" class="cr-input" type="text" maxlength="24" value="${esc(nm)}" placeholder="Escribe tu nombre..." aria-label="Nombre del personaje">
          <button type="button" class="cr-mini-btn" data-cr-suggest-name="1">🎲 Sugerir</button>
        </div>
      </section>
      <section class="cr-section">
        <div class="cr-section-head"><h4>Género</h4><span>${esc(gN)}</span></div>
        <div class="cr-gender-row">
          <button type="button" class="cr-gender-btn${g==='male'?' on':''}" data-cr-gender="male" aria-pressed="${g==='male'}">♂️ Masculino</button>
          <button type="button" class="cr-gender-btn${g==='female'?' on':''}" data-cr-gender="female" aria-pressed="${g==='female'}">♀️ Femenino</button>
        </div>
      </section>
      <section class="cr-section">
        <div class="cr-section-head"><h4>Presets listos · ${esc(gN)}</h4><span>Aplicación instantánea</span></div>
        <div class="cr-presets-grid">${presets.map(pr=>`<button type="button" class="cr-preset-card${_crActivePreset===pr.id?' on':''}" data-cr-preset="${pr.id}"><strong>${pr.icon} ${esc(pr.name)}</strong><small>${esc(pr.desc)}</small></button>`).join('')}</div>
      </section>`;
  }else if(tab==='face'){
    panelHtml=`<section class="cr-section">
        <div class="cr-section-head"><h4>Tono de piel</h4><span>${esc(skN)}</span></div>
        <div class="cr-swatches">${CREATOR_SKINS.map(([hex,label])=>`<button type="button" class="cr-swatch${lk.sk===hex?' on':''}" data-cr-sk="${hex}" style="background:${hex}" title="${esc(label)}" aria-label="Piel ${esc(label)}" aria-pressed="${lk.sk===hex}"></button>`).join('')}</div>
      </section>
      <section class="cr-section">
        <div class="cr-section-head"><h4>Cabello y textura</h4><span>${esc(hsN)} · ${esc(hcN)}</span></div>
        <div class="cr-chips">${hairTypes.map(([id,label])=>`<button type="button" class="cr-chip${htVal===id?' on':''}" data-cr-ht="${id}" aria-pressed="${htVal===id}">${esc(label)}</button>`).join('')}</div>
        <div class="cr-swatches">${HAIR_COLS.map(([hex,label])=>`<button type="button" class="cr-swatch${lk.hc===hex?' on':''}" data-cr-hc="${hex}" style="background:${hex}" title="${esc(label)}" aria-label="Color de pelo ${esc(label)}" aria-pressed="${lk.hc===hex}"></button>`).join('')}</div>
        <div class="cr-chips">${HAIR_STYLES.map(([id,label])=>`<button type="button" class="cr-chip${lk.hs===id?' on':''}" data-cr-hs="${id}" aria-pressed="${lk.hs===id}">${esc(label)}</button>`).join('')}</div>
      </section>
      <section class="cr-section">
        <div class="cr-section-head"><h4>Rasgos faciales</h4><span>Ojos · Nariz · Boca</span></div>
        <div class="cr-chips">${EYE_STYLES.map(([id,label])=>`<button type="button" class="cr-chip${(lk.eye||'normal')===id?' on':''}" data-cr-eye="${id}">${esc(label)}</button>`).join('')}</div>
        <div class="cr-chips">${NOSE_STYLES.map(([id,label])=>`<button type="button" class="cr-chip${(lk.nose||'normal')===id?' on':''}" data-cr-nose="${id}">${esc(label)}</button>`).join('')}</div>
        <div class="cr-chips">${MOUTH_STYLES.map(([id,label])=>`<button type="button" class="cr-chip${(lk.mouth||'normal')===id?' on':''}" data-cr-mouth="${id}">${esc(label)}</button>`).join('')}</div>
      </section>
      ${g==='male'?`<section class="cr-section">
        <div class="cr-section-head"><h4>Barba</h4><span>${esc(bdN)}</span></div>
        <div class="cr-chips">${BEARDS.map(([id,label])=>`<button type="button" class="cr-chip${(lk.bd||'none')===id?' on':''}" data-cr-bd="${id}">${esc(label)}</button>`).join('')}</div>
      </section>`:''}`;
  }else if(tab==='style'){
    const indexedOutfits=OUTFITS.map((o,i)=>({o,i}));
    const shownOutfits=_crOutfitFilter==='all'?indexedOutfits:indexedOutfits.filter(({o})=>!o.gender||o.gender===g);
    panelHtml=`<section class="cr-section">
        <div class="cr-section-head"><h4>Accesorios</h4><span>${esc(acN)}</span></div>
        <div class="cr-chips">${ACCS.map(([id,label])=>`<button type="button" class="cr-chip${(lk.ac||'none')===id?' on':''}" data-cr-ac="${id}">${esc(label)}</button>`).join('')}</div>
      </section>
      <section class="cr-section">
        <div class="cr-section-head"><h4>Ropa inicial · ${esc(outfitObj.n)}</h4><span>${shownOutfits.length} conjuntos</span></div>
        <div class="cr-chips">
          <button type="button" class="cr-chip${_crOutfitFilter==='recommended'?' on':''}" data-cr-of="recommended">Recomendados (${esc(gN)})</button>
          <button type="button" class="cr-chip${_crOutfitFilter==='all'?' on':''}" data-cr-of="all">Todos (${OUTFITS.length})</button>
        </div>
        <div class="cr-outfits-grid">${shownOutfits.map(({o,i})=>`<button type="button" class="cr-outfit-card${(S.outfit||0)===i?' on':''}" data-cr-outfit="${i}"><span class="cr-outfit-dots"><i style="background:${o.c}"></i><i style="background:${o.pt||'#334155'}"></i></span><span>${esc(o.n)}</span></button>`).join('')}</div>
      </section>`;
  }else{
    const modes=[
      ['custom','🧭','Personalizado','Elige trayectoria, distrito y vivienda.'],
      ['random','🎲','Destino aleatorio','Vida y punto de inicio sorpresa.'],
      ['from_zero','🌱','Desde cero','Empieza humilde y forja todo tú.']
    ];
    panelHtml=`<section class="cr-section">
        <div class="cr-section-head"><h4>Modalidad de inicio</h4><span>${esc(modeInfo.name)}</span></div>
        <div class="cr-modes-grid">${modes.map(([id,ic,title,desc])=>`<button type="button" class="cr-mode-card${_crMode===id?' on':''}" data-cr-mode="${id}"><strong>${ic} ${esc(title)}</strong><small>${esc(desc)}</small></button>`).join('')}</div>
      </section>
      ${_crMode==='custom'?`<section class="cr-section">
        <div class="cr-section-head"><h4>Circunstancias y semilla</h4><span>Opcional</span></div>
        <div class="cr-select-grid">
          <div class="cr-field"><label for="crDistSel">Distrito inicial</label><select id="crDistSel" class="cr-select">${Object.entries(distLabels).map(([k,v])=>`<option value="${k}"${_crPrefs.district===k?' selected':''}>${esc(v)}</option>`).join('')}</select></div>
          <div class="cr-field"><label for="crHouseSel">Vivienda inicial</label><select id="crHouseSel" class="cr-select">${Object.entries(houseLabels).map(([k,v])=>`<option value="${k}"${_crPrefs.housing===k?' selected':''}>${esc(v)}</option>`).join('')}</select></div>
          <div class="cr-field"><label for="crDebtSel">Deuda inicial</label><select id="crDebtSel" class="cr-select">${Object.entries(debtLabels).map(([k,v])=>`<option value="${k}"${_crPrefs.debt===k?' selected':''}>${esc(v)}</option>`).join('')}</select></div>
          <div class="cr-field"><label for="crSeedInput">Semilla reproducible</label><input id="crSeedInput" class="cr-input" style="height:34px;font-size:12px" type="text" maxlength="24" value="${_crSeed!=null?esc(String(_crSeed)):''}" placeholder="Aleatoria"></div>
        </div>
      </section>`:`<section class="cr-section">
        <div class="cr-section-head"><h4>Semilla reproducible</h4><span>Opcional</span></div>
        <input id="crSeedInput" class="cr-input" style="height:34px;font-size:12px" type="text" maxlength="24" value="${_crSeed!=null?esc(String(_crSeed)):''}" placeholder="Deja vacío para semilla aleatoria">
      </section>`}
      ${_crMode!=='random'?`<section class="cr-section">
        <div class="cr-section-head"><h4>Trayectoria previa</h4><span>${esc(bg.name)}</span></div>
        <div class="cr-origin-grid">${bgPool.map((origin,index)=>`<button type="button" class="cr-origin-card${index===_crBg?' on':''}" data-cr-bg="${index}"><strong>${origin.icon} ${esc(origin.name)}</strong><small>${esc(origin.desc)}</small><div class="creator-skills">${creatorSkillSummary(origin)}</div></button>`).join('')}</div>
      </section>`:''}`;
  }

  const tabsHtml=`<div class="cr-tabs" role="tablist" aria-label="Secciones del creador">
    <button type="button" class="cr-tab${tab==='identity'?' on':''}" role="tab" aria-selected="${tab==='identity'}" data-cr-tab="identity">🎭 Identidad</button>
    <button type="button" class="cr-tab${tab==='face'?' on':''}" role="tab" aria-selected="${tab==='face'}" data-cr-tab="face">🧍 Rostro y Pelo</button>
    <button type="button" class="cr-tab${tab==='style'?' on':''}" role="tab" aria-selected="${tab==='style'}" data-cr-tab="style">👕 Estilo</button>
    <button type="button" class="cr-tab${tab==='origin'?' on':''}" role="tab" aria-selected="${tab==='origin'}" data-cr-tab="origin">🧭 Origen</button>
  </div>`;

  const html=`<div class="creator-studio">
    <div class="creator-studio-main">
      ${stageHtml}
      <div class="cr-inspector">
        ${tabsHtml}
        <div class="cr-panel">${panelHtml}</div>
      </div>
    </div>
    <div class="cr-footer">
      <button type="button" class="cr-btn-back" data-cr-back="1">← Menú</button>
      <button type="button" class="cr-btn-start" data-cr-start="1">🌴 Comenzar nueva vida</button>
    </div>
  </div>`;

  const start=()=>{
    const chosenName=(S.playerName||'').trim()||(g==='female'?'Camila':'Alex');
    S.playerName=chosenName;
    const chosenLook=S.look?JSON.parse(JSON.stringify(S.look)):null;
    const chosenOutfit=S.outfit||0;
    const chosenMode=_crMode;
    const chosenSeed=_crSeed;
    const chosenBg=_crBg;
    const chosenPrefs=Object.assign({},_crPrefs);
    if(_pendingNewGameCreator){
      if(_suspendedSaveSnapshot){S=_suspendedSaveSnapshot;_suspendedSaveSnapshot=null;}
      resetForNewGame({mode:chosenMode,seed:chosenSeed});
      _crBg=chosenBg;_crMode=chosenMode;_crSeed=chosenSeed;_crPrefs=chosenPrefs;
      S.playerName=chosenName;
      if(chosenLook)S.look=chosenLook;
      S.outfit=chosenOutfit;
    }
    const generated=startGeneratedWorld();
    if(!generated)return '';
    const life=applyCreatorOrigin(bg,{mode:_crMode,seed:_crSeed});
    if(life&&life.state&&life.state.seed!=null)S.sessionSeed=life.state.seed;
    if(!S.ownedOutfits.includes(S.outfit||0))S.ownedOutfits.push(S.outfit||0);
    if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(S.look);
    S.intro=1;
    applyPlayerLook();
    window.ISLA_TITLE?.enter();
    save();
    closeDlg();
    const welcome=S.look&&S.look.gender==='female'?'Bienvenida':'Bienvenido';
    const place=life&&life.state&&typeof INITIAL_LIFE_DIRECTOR!=='undefined'?INITIAL_LIFE_DIRECTOR.districtLabel(life.state.district):'Isla Cero';
    const role=life&&life.state?` · ${life.state.variantLabel}`:'';
    toast(`🌴 ¡${welcome} a ${place}, ${S.playerName}${role}!`);
    const runOpening=()=>{
      if(life&&life.state&&life.state.openingEvent&&typeof INITIAL_LIFE_DIRECTOR!=='undefined'){
        GAME_SESSION.schedule(()=>{if(!cur)INITIAL_LIFE_DIRECTOR.openOpeningEventDlg()},350);
      }
    };
    if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.playOnce==='function'){
      GAME_SESSION.schedule(()=>{
        if(!CINEMATICS.playOnce('prologue_arrival',{onDone:runOpening}))runOpening();
      },420);
    }else runOpening();
    return '';
  };

  show({n:'🧑‍🎨 Estudio de Personaje · ISLA CERO',modal:1,lock:()=>true,o:()=>[]},'',html);

  const root=typeof document!=='undefined'?document.querySelector('#dv .creator-studio'):null;
  if(root){
    const panel=root.querySelector('.cr-panel');
    if(panel&&savedScroll>0)panel.scrollTop=savedScroll;
    const nameIn=root.querySelector('#crNameInput');
    if(nameIn){
      nameIn.addEventListener('input',()=>{
        const clean=nameIn.value.slice(0,24);
        S.playerName=clean.trim()||(g==='female'?'Camila':'Alex');
        const stName=root.querySelector('#crStageName');
        if(stName)stName.textContent=S.playerName;
      });
    }
    const seedIn=root.querySelector('#crSeedInput');
    if(seedIn){
      seedIn.addEventListener('input',()=>{
        const clean=seedIn.value.trim();
        _crSeed=clean||null;
      });
    }
    const distSel=root.querySelector('#crDistSel');
    if(distSel)distSel.addEventListener('change',()=>{_crPrefs.district=distSel.value});
    const houseSel=root.querySelector('#crHouseSel');
    if(houseSel)houseSel.addEventListener('change',()=>{_crPrefs.housing=houseSel.value});
    const debtSel=root.querySelector('#crDebtSel');
    if(debtSel)debtSel.addEventListener('change',()=>{_crPrefs.debt=debtSel.value});

    root.addEventListener('click',ev=>{
      const btn=ev.target.closest('button');
      if(!btn)return;
      if(btn.dataset.crTab){charCreatorDlg(btn.dataset.crTab,false);return}
      if(btn.dataset.crView){
        _creatorPreviewView=btn.dataset.crView;
        root.querySelectorAll('[data-cr-view]').forEach(b=>{
          const on=b.dataset.crView===_creatorPreviewView;
          b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));
        });
        drawCreatorAvatar(S.look);return;
      }
      if(btn.dataset.crRandom){randomizeCreatorLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crSuggestName){
        const idx=namePool.indexOf(S.playerName);
        S.playerName=namePool[(idx+1)%namePool.length];
        charCreatorDlg(tab,true);return;
      }
      if(btn.dataset.crGender){setCreatorGender(btn.dataset.crGender);_crActivePreset=(CREATOR_PRESETS[btn.dataset.crGender]||[])[0]?.id||'';charCreatorDlg(tab,true);return}
      if(btn.dataset.crPreset){
        const pr=presets.find(p=>p.id===btn.dataset.crPreset);
        if(pr){applyCreatorPreset(pr);_crActivePreset=pr.id;charCreatorDlg(tab,true)}
        return;
      }
      if(btn.dataset.crSk){lk.sk=btn.dataset.crSk;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crHc){lk.hc=btn.dataset.crHc;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crHt){lk.hairType=btn.dataset.crHt;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crHs){
        lk.hs=btn.dataset.crHs;_crActivePreset='';
        if(typeof HAIR_STYLE_META!=='undefined'&&HAIR_STYLE_META[lk.hs]&&HAIR_STYLE_META[lk.hs].type)lk.hairType=HAIR_STYLE_META[lk.hs].type;
        if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(lk);
        applyPlayerLook();charCreatorDlg(tab,true);return;
      }
      if(btn.dataset.crEye){lk.eye=btn.dataset.crEye;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crNose){lk.nose=btn.dataset.crNose;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crMouth){lk.mouth=btn.dataset.crMouth;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crBd){lk.bd=btn.dataset.crBd;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crAc){lk.ac=btn.dataset.crAc;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crOf){_crOutfitFilter=btn.dataset.crOf;charCreatorDlg(tab,true);return}
      if(btn.dataset.crOutfit!==undefined){S.outfit=Number(btn.dataset.crOutfit)||0;_crActivePreset='';applyPlayerLook();charCreatorDlg(tab,true);return}
      if(btn.dataset.crMode){_crMode=btn.dataset.crMode;charCreatorDlg(tab,true);return}
      if(btn.dataset.crBg!==undefined){_crBg=Number(btn.dataset.crBg)||0;charCreatorDlg(tab,true);return}
      if(btn.dataset.crStart){start();return}
      if(btn.dataset.crBack){
        if(_pendingNewGameCreator&&_suspendedSaveSnapshot){S=_suspendedSaveSnapshot;_suspendedSaveSnapshot=null;}
        _pendingNewGameCreator=false;
        startScreen();return;
      }
    });
  }
  requestAnimationFrame(()=>drawCreatorAvatar(lk));
}
function startQuickGame(opts){
  resetForNewGame();
  const generated=startGeneratedWorld();
  if(!generated)return null;
  const o=opts||{};
  const mode=o.mode||'random';
  const life=typeof INITIAL_LIFE_DIRECTOR!=='undefined'
    ?INITIAL_LIFE_DIRECTOR.startNewLife({mode,seed:o.seed,trajectoryId:o.trajectoryId})
    :applyCreatorOrigin(CREATOR_BGS[0]);
  S.intro=1;
  applyPlayerLook();
  window.ISLA_TITLE?.enter();
  save();
  closeDlg();
  const place=life&&life.state&&typeof INITIAL_LIFE_DIRECTOR!=='undefined'?INITIAL_LIFE_DIRECTOR.districtLabel(life.state.district):'Isla Cero';
  const role=life&&life.state?` · ${life.state.variantLabel}`:'';
  toast(`🌴 ¡Bienvenido a ${place}, ${S.playerName||'Alex'}${role}!`);
  if(typeof CINEMATICS!=='undefined'&&typeof CINEMATICS.playOnce==='function'&&typeof GAME_SESSION!=='undefined'){
    GAME_SESSION.schedule(()=>{CINEMATICS.playOnce('prologue_arrival')},450);
  }
  return life;
}
function startSettings(){
  const isLight=!!(document.documentElement&&document.documentElement.getAttribute&&document.documentElement.getAttribute('data-theme')==='light');
  show({n:'⚙️ Ajustes · ISLA CERO',modal:1,o:()=>[
    ['🖥️ Gráficos y rendimiento',()=>{gfxDlg(true,true);return ''}],
    [isLight?'🌙 Tema claro · Cambiar a oscuro':'☀️ Tema oscuro · Cambiar a claro',()=>{setTheme(isLight?'dark':'light');startSettings();return ''}],
    ['🎮 Controles y ayuda',()=>{show({n:'🎮 Controles · ISLA CERO',o:()=>[['← Volver a Ajustes',()=>{startSettings();return ''}]]},'A PIE:\n• Joystick / WASD: Moverse · Correr / Shift: Correr\n• Botón Acción / E: Hablar, entrar, interactuar\n• 📱 / M: Abrir CERO-TEL · 🎒 / I: Mochila\n• En combate: botones 👊💥🛡️💨 o F/G/V/C\n\nEN VEHÍCULO:\n• Modo Simple (Carriles): W/S Acelera/Frena · A/D Indica giro en próxima intersección\n• K / 🔑: Encender motor · E / Bajar: Bajarse');return ''}],
    ['← Volver al Menú Principal',()=>{startScreen();return ''}]
  ]},'Configura gráficos, pantalla, tema y controles.',`<div class="ph-home"><div style="font-size:20px;font-weight:900">⚙️ Ajustes</div><div style="font-size:12px;color:var(--mut)">Personaliza el juego antes de empezar o desde una partida.</div></div>`)}
function startScreen(){
  location.reload();
}
function openCustomOrigin(){
  if(S.intro)_suspendedSaveSnapshot=JSON.parse(JSON.stringify(S));
  _pendingNewGameCreator=true;
  const draft=JSON.parse(JSON.stringify(D0));
  if(S.audioCfg)draft.audioCfg=JSON.parse(JSON.stringify(S.audioCfg));
  if(S.driveMode)draft.driveMode=S.driveMode;
  S=draft;
  _crBg=0;_crMode='custom';_crSeed=null;
  _crPrefs={housing:'auto',job:'auto',debt:'auto',district:'auto'};
  charCreatorDlg();
}
function menu(tab){if(S.phone&&S.phone.bat<=0&&tab!=='force'){phoneDeadScreen();return}
  if(!tab||tab==='home'){
    phTab='home';phoneHistory=[];phoneInternetCache.clear();if(!cur||!cur.phone){if(drainBat(.5)<=0){phoneDeadScreen();return}}
    const unr=Math.max(S.msgs.filter(m=>m.u).length,typeof LIFE!=='undefined'&&typeof LIFE.unreadTotal==='function'?LIFE.unreadTotal():0);
    const badSec=Object.values(S.sectors||{}).filter(s=>s.st!=='normal').length;
    const installed=ensureInstalledApps();
    const availStore=PHONE_APP_STORE_CATALOG.filter(a=>!installed.includes(a.id)).length;
    const allApps=[
      ['id','🪪','Identidad','#2563eb',(!S.idDoc||!S.lic)?'!':''],
      ['msg','💬','Mensajes','#7c3aed',unr?String(unr):''],
      ['map','🗺️','Mapa','#d97706',S.phone.route?'↗':''],
      ['hoy','📋','Diario','#475569',S.wanted?'🚨':S.fines>0?'!':''],
      ['perfil','🧬','Mi Perfil','#0d9488',''],
      ['mp','👥','Multijugador','#0284c7',typeof MP_LOCAL!=='undefined'?MP_LOCAL.badgeCount():''],
      ['appstore','🛍️','App Store','#0ea5e9',availStore?String(availStore):''],
      ['bank','🏦','Banco','#059669',''],
      ['consorcio','🏢','Consorcio','#0f766e',S.bill>0?'!':''],
      ['net','🌐','Internet','#0284c7',badSec?String(badSec):''],
      ['eats','🛵','CeroEats','#e11d48',''],
      ['shop','📦','CeroShop','#0284c7',''],
      ['recipes','📖','Recetas','#f59e0b',typeof knownCraftRecipes==='function'&&knownCraftRecipes().length?String(knownCraftRecipes().length):''],
      ['agenda','📅','Agenda','#0d9488',typeof PHYS!=='undefined'&&PHYS.getAgenda().length?String(PHYS.getAgenda().length):''],
      ['infra','🏛️','Servicios','#0284c7',typeof INFRA!=='undefined'&&INFRA.ensure().crises.some(c=>c.active)?'!':''],
      ['loans','💳','Préstamos','#b45309',typeof PHYS!=='undefined'&&PHYS.totalDebt()>0?'!':''],
      ['miCamino','🌿','Mi Camino','#0d9488',''],
      ['animalia','🐾','Animalia','#d97706',typeof ANIMALIA!=='undefined'?ANIMALIA.badgeCount():''],
      ['gente','🤝','Facciones','#db2777',''],
      ['patrimonio','👑','Legado','#d97706',''],
      ['familia','🏡','Familia','#ec4899',''],
      ['radio','📻','Radio','#9333ea',''],
      ['cfg','⚙️','Ajustes','#334155',S.phone.bat<20?'!':'']
    ];
    const inKidsMode=typeof HOME_LIFE!=='undefined'&&HOME_LIFE.isKidsMode();
    const kidsAllowed=new Set(['mp','familia','animalia','map','radio','eats']);
    const apps=inKidsMode
      ? allApps.filter(([id])=>kidsAllowed.has(id))
      : allApps.filter(([id])=>installed.includes(id));
    const hour=Math.floor(S.t/60),minute=Math.floor(S.t%60);
    if(!inKidsMode&&typeof HOME!=='undefined'&&Object.values(HOME.ensure().props).some(p=>['owner','tenant'].includes(p.role)))
      apps.splice(2,0,['vivienda','🏠','Mi vivienda','#087d68','']);
    const html=`<div class="ph-home"><div class="ph-wallpaper"><div class="ph-greeting">ISLA CERO <span>· CERO-TEL</span></div><div class="ph-time">${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}</div><div class="ph-date">${dayN()} · Día ${S.d}</div><div class="ph-widget"><span>✦ Tu día en la isla</span><strong>${S.task?esc(S.task.t):unr?`${unr} mensaje${unr===1?'':'s'} sin leer`:'Explora la ciudad a tu ritmo'}</strong><small>${S.task?'Encargo activo':unr?'Abre Mensajes para leerlos':`${Math.round(S.phone.bat)}% batería · ${Math.round(S.phone.data)} MB disponibles`}</small></div></div><div class="ph-apps-title">Aplicaciones</div><div class="app-grid">`
      +apps.map(([id,ic,lb,col,bdg])=>`<button class="app-ic" type="button" data-app="${id}" onclick="openApp('${id}')" aria-label="${esc(lb)}"><span class="app-icon"><i style="background:${col}">${phoneAppIcon(id,ic)}</i>${bdg?`<span class="app-bdg">${esc(bdg)}</span>`:''}</span><span class="app-label">${esc(lb)}</span></button>`).join('')
      +`</div></div>`;
    const body=`CERO-TEL · Pantalla de Inicio\n🔋 Batería: ${Math.round(S.phone.bat)}% (${phoneBatState()}) · 📡 Datos: ${Math.round(S.phone.data)} MB\nToca un icono para abrir una aplicación.`;
    show({n:'📱 CERO-TEL',phone:1,phoneLauncher:1,o:()=>[]},body,html);
    $('tabs').hidden=true;return}
  phTab=tab;if(phTab==='msg')S.msgs.forEach(m=>m.u=0);
const tb=$('tabs');tb.innerHTML='';[['hoy','📋 Hoy'],['msg','💬 Msg'],['map','🗺️ Mapa'],['gente','🤝 Gente'],['radio','📻 Radio']].forEach(([k,lb])=>{const bt=document.createElement('button');bt.textContent=lb+(k==='msg'&&S.msgs.some(m=>m.u)?' •':'');if(k===phTab)bt.className='on';bt.onclick=()=>menu(k);tb.appendChild(bt)});
const f=v=>(v>0?'+':'')+Math.round(v),evName={apagon:'Apagón eléctrico',alza:'Alza del Consorcio',huelga:'Huelga de transporte (x2 carreras)',tormenta:'Tormenta tropical',redada:'Redada policial'}[S.ev]||'Día normal en la isla';
const dn=DINFO[distAt(pl.x,pl.z)];
let body='',html='',opts=[];
if(phTab==='hoy'){
  const chT=['','Cap. 1 · Nadie te conoce','Cap. 2 · La deuda','Cap. 3 · La reputación','Cap. 4 · República de Cero'][S.ch]||'Cap. 1';
  const trackedMission=typeof MD!=='undefined'&&MD.ensure().tracked?MISSIONS[MD.ensure().tracked]:null;
  const trackedState=trackedMission&&MD.ensure().active[trackedMission.id]?MD.ensure().active[trackedMission.id]:null;
  const trackedProgress=trackedMission&&trackedState?`${trackedState.clues.length}/${trackedMission.minClues||1} pistas`:'';
  const trackedObjective=trackedMission?MD.objective(trackedMission.id):'';
  const goals=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&typeof INITIAL_LIFE_DIRECTOR.getDynamicGoals==='function'
    ?INITIAL_LIFE_DIRECTOR.getDynamicGoals()
    :[
      ...(S.job?[]:['⬜ Generar ingresos o conseguir empleo en la isla']),
      ...(S.rent>=S.d||(S.home&&(S.home.ownBarrio||S.home.ownApto||S.home.aptoRent>=S.d))?[]:['⬜ Encontrar alojamiento']),
      ...(S.debt>0?[`${S.paidW>=20?'✅':'⬜'} Gestionar tu deuda pendiente ($${S.debt})`]:[])
    ];
  const vehSt=(S.moto?`\nMoto: ⛽${Math.round(S.fuel)}% · Motor ${Math.round(S.vs.moto.eng)}% · Emisores ${Math.round(S.vs.moto.tir)}% · Aceite ${Math.round(S.vs.moto.oil)}%`:'')+(S.car?`\nCarro: ⛽${Math.round(S.fuel2)}% · Motor ${Math.round(S.vs.car.eng)}% · Emisores ${Math.round(S.vs.car.tir)}% · Aceite ${Math.round(S.vs.car.oil)}%`:'');
  const bagTxt=S.inv.length?S.inv.map(id=>(ITEMS[id]||{n:id}).n).join(', '):'vacío';
  const medTxt=(typeof medAilmentSummary==='function'?medAilmentSummary():((S.inj?`Lesión: ${S.inj}`:'Sin lesiones')+' · '+(S.ill?`Enfermedad: ${S.ill}`:'Sin padecimientos')))+(S.ins>=S.d?` · Seguro hasta día ${S.ins}`:' · Sin seguro')+(S.medBill?` · Factura clínica $${S.medBill}`:'');
  const polTxt=(S.wanted?`BUSCADO Nv.${S.wanted}`:S.fines?'Multas pendientes':'Limpio')+(S.fines?` · Multas $${S.fines}`:'')+(S.charges.length?` · Cargos: ${S.charges.join(', ')}`:'')+((S.impound.moto||S.impound.car)?' · Vehículo incautado':'');
  const secNow=sectorAt(pl.x,pl.z),scNow=S.sectors[secNow]||{st:'normal'};
  const gridTxt=`⚡ Sector ${secNow}: ${scNow.st} · 💧 ${S.grid.watCut&&!S.grid.fairMode?'Escasez Sur':'Normal'} · 📡 ${Math.round(S.phone.data)}MB`;
  const homeTxt=S.home.ownApto?'Apto VIP Propio':S.home.aptoRent>=S.d?`Apto VIP (día ${S.home.aptoRent})`:S.home.ownBarrio?'Casa Propia Sur':S.rent>=S.d?`Cuarto (día ${S.rent})`:'Sin vivienda';
  const accts=typeof bankAccounts==='function'?bankAccounts():{cero:false,coop:false};
  const openBanksTxt=[accts.cero?`Banco de Cero $${S.banks?.cero||0}`:'',accts.coop?`Coop. Sur $${S.banks?.coop||0}`:''].filter(Boolean).join(' · ')||'Sin cuenta bancaria abierta';
  const totalLoans=typeof PHYS!=='undefined'&&typeof PHYS.totalDebt==='function'?PHYS.totalDebt():(S.debt||0);
  const npcLoansOwed=(S.npcSocial&&Array.isArray(S.npcSocial.requests)?S.npcSocial.requests.filter(r=>r&&r.status==='accepted'&&r.loanRemaining>0):[]);
  const socialPromises=[];
  if(S.life&&S.life.knowledge){
    Object.entries(S.life.knowledge).forEach(([npcName,kn])=>{
      const list=kn&&kn.conversation&&Array.isArray(kn.conversation.commitments)?kn.conversation.commitments:[];
      list.filter(c=>c&&c.status==='pendiente').forEach(c=>socialPromises.push({npc:npcName,concern:c.concern||c.topic||'ayuda',day:c.day||S.d}));
    });
  }
  const agendaCount=typeof PHYS!=='undefined'&&typeof PHYS.getAgenda==='function'?PHYS.getAgenda().length:0;
  const mbHoy=typeof moneyBreakdown==='function'?moneyBreakdown():{cleanCash:S.m||0,bankTotal:S.bank||0,illicit:0};
  const blkSt=typeof blackoutStatus==='function'?blackoutStatus():{scope:BLK?'island':'none',label:BLK?'Apagón general (toda la isla)':'',shortLabel:BLK?'Apagón general (isla)':''};
  const blkTag=blkSt.scope!=='none'?` · ⚡ ${blkSt.shortLabel}`:'';
  body=`${chT} · ${upFloor?upFloor.n:dn.n} · Día ${S.d} (${dayN()})\nClima/Evento: ${evName}${RAIN>.25?' · 🌧️ Lloviendo':''}${blkTag}\nRED CERO: ${gridTxt}\n\n${trackedMission?'🎯 MISIÓN SEGUIDA:\n'+trackedMission.title+' ('+trackedProgress+')\n'+trackedObjective+'\n\n':''}${S.task?'🎯 ENCARGO ACTIVO:\n'+S.task.t+' — '+S.task.d+'\n\n':''}OBJETIVOS:\n${goals.join('\n')}\n\nSALUD: ${medTxt}\nPOLICÍA: ${polTxt}\n\nCUENTAS:\nEfectivo limpio: $${mbHoy.cleanCash} · Bancos (${openBanksTxt}) · Ilícito por blanquear: $${mbHoy.illicit}${S.sCash?` · Cuarto: $${S.sCash}`:''}${S.gCash?` · Guantera: $${S.gCash}`:''}\nDeuda Mikey: $${S.debt} · Deuda total préstamos: $${totalLoans} · Fiado Rosa: $${S.fiado}\nVivienda: ${homeTxt} · Consorcio: $${S.bill}${vehSt}${socialPromises.length?`\n\nCOMPROMISOS SOCIALES:\n${socialPromises.map(p=>`• ${p.npc}: ${p.concern} (Día ${p.day})`).join('\n')}`:''}${npcLoansOwed.length?`\n\nPRÉSTAMOS POR COBRAR:\n${npcLoansOwed.map(r=>`• ${r.npc} te debe $${r.loanRemaining} (vence día ${r.dueDay})`).join('\n')}`:''}\n\nBOLSILLO (${S.inv.length}/${invCap()} · ${invW().toFixed(1)}/${maxW()}kg): ${bagTxt}`;
  const vCard=(nm,fl,st)=>`<div class="card"><h4><span>${nm}</span><span>⛽ ${Math.round(fl)}%</span></h4><div class="kv"><div class="kvi"><small>Motor</small><strong>${Math.round(st.eng)}%</strong><div class="mbar"><span style="width:${st.eng}%;background:${st.eng<25?'#f43f5e':'#34d399'}"></span></div></div><div class="kvi"><small>Emisores</small><strong>${Math.round(st.tir)}%</strong><div class="mbar"><span style="width:${st.tir}%;background:${st.tir<25?'#f43f5e':'#38bdf8'}"></span></div></div><div class="kvi"><small>Aceite</small><strong>${Math.round(st.oil)}%</strong><div class="mbar"><span style="width:${st.oil}%;background:${st.oil<20?'#f43f5e':'#facc15'}"></span></div></div><div class="kvi"><small>Maletero</small><strong>${st.trunk.length} obj.</strong></div></div></div>`;
  html=`<div class="card"><h4><span>${esc(chT)}</span><span>Día ${S.d} (${dayN()})</span></h4><div>📍 <b>${esc(upFloor?upFloor.n:dn.n)}</b> · ${esc(evName)}${RAIN>.25?' · 🌧️':''}${blkSt.scope!=='none'?` · <span style="color:#f59e0b;font-weight:700">⚡ ${esc(blkSt.shortLabel)}</span>`:''}</div><div style="margin-top:4px;font-size:11.5px;color:var(--mut)">${esc(gridTxt)}</div></div>`
    +(trackedMission?`<div class="card" style="border-left:4px solid var(--ac)"><h4><span>🎯 Misión seguida</span><span>${esc(trackedProgress)}</span></h4><b>${esc(trackedMission.title)}</b><div style="color:var(--mut);font-size:11.5px;margin-top:3px"><b>Siguiente paso:</b> ${esc(trackedObjective)}</div></div>`:'')
    +(S.task?`<div class="card" style="border-left:4px solid var(--ac)"><h4><span>🎯 Encargo activo</span><span>+$${S.task.pay}</span></h4><b>${esc(S.task.t)}</b><div style="color:var(--mut);margin-top:2px">${esc(S.task.d)}</div></div>`:'')
    +`<div class="card" style="${S.wanted?'border-left:4px solid var(--bad)':''}"><h4><span>🚔 Expediente Policial</span><span>${S.wanted?'🚨 Nv.'+S.wanted:S.fines?'⚠️ Multas':'✅ Limpio'}</span></h4><div>${esc(polTxt)}</div></div>`
    +`<div class="card" style="${S.inj||S.ill?'border-left:4px solid #f59e0b':''}"><h4><span>🏥 Estado Sanitario</span><span>${S.ins>=S.d?'🛡️ Seguro':'Sin seguro'}</span></h4><div>${esc(medTxt)}</div></div>`
    +`<div class="card"><h4>Objetivos</h4>${goals.map(g=>`<div style="margin:2px 0">${esc(g)}</div>`).join('')}</div>`
    +`<div class="card"><h4>Cuentas y Finanzas</h4><div class="money-split"><span class="ms-cash">💵 Efectivo limpio: $${mbHoy.cleanCash}</span><span class="ms-bank">🏦 En cuentas: $${mbHoy.bankTotal}</span><span class="ms-illicit">🕵️ Ilícito por blanquear: $${mbHoy.illicit}</span></div><div class="kv"><div class="kvi"><small>Cuentas bancarias</small><strong style="color:var(--ac2)">${esc(openBanksTxt)}</strong></div><div class="kvi"><small>Deudas / Préstamos</small><strong style="color:${totalLoans?'var(--bad)':'var(--ok)'}">$${totalLoans}${S.fiado?` · Fiado $${S.fiado}`:''}</strong></div><div class="kvi"><small>Vivienda / Recibo</small><strong>${esc(homeTxt)}${S.bill?' · ⚡$'+S.bill:''}</strong></div></div></div>`
    +(socialPromises.length||npcLoansOwed.length?`<div class="card"><h4>🤝 Compromisos y Cobros</h4>${socialPromises.map(p=>`<div style="margin:2px 0">🤝 Promesa con <b>${esc(p.npc)}</b>: ${esc(p.concern)} (Día ${p.day})</div>`).join('')}${npcLoansOwed.map(r=>`<div style="margin:2px 0">💵 <b>${esc(r.npc)}</b> te debe $${r.loanRemaining} (vence día ${r.dueDay})</div>`).join('')}</div>`:'')
    +(S.moto?vCard('🛵 Tu Moto',S.fuel,S.vs.moto):'')+(S.car?vCard('🚘 Tu Carro',S.fuel2,S.vs.car):'')
    +`<div class="card"><h4><span>🎒 ${S.bag==='grande'?'Mochila XL':S.bag==='peq'?'Mochila':'Bolsillo'}</span><span>${S.inv.length}/${invCap()} · ${invW().toFixed(1)}/${maxW()}kg</span></h4><div>${S.inv.length?S.inv.map(id=>`<span class="pill">${esc((ITEMS[id]||{n:id}).n)}</span>`).join(''):'<span style="color:var(--mut)">Vacío</span>'}</div></div>`;
  if(typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&S.initialLife&&S.initialLife.openingEvent&&S.initialLife.openingEvent.status==='active'){
    opts.push([`${S.initialLife.openingEvent.icon||'✨'} Atender acontecimiento inicial: ${S.initialLife.openingEvent.title}`,()=>{INITIAL_LIFE_DIRECTOR.openOpeningEventDlg();return ''}]);
  }
  if(typeof PLAYER_LIFE!=='undefined')opts.push(['💬 Necesidades e imagen pública',()=>openApp('perfil')]);
  const destination=phoneMapPlace(S.phone.route);
  html=`<div class="card"><h4>${S.mask?'🎭 Rostro cubierto':'👤 Rostro visible'} · ${S.wanted?'🚔 Alerta '+S.wanted:'Sin persecución'}</h4>
    ${S.charges?.length?esc(S.charges.join(' · ')):'Sin cargos registrados'}</div>`+html;
  if(destination)opts.push([`📍 Ver ruta a ${destination.n} · ${destination.d} m`,()=>openApp('map')]);
  if(typeof PHYS!=='undefined'&&PHYS.openAgendaApp)opts.push([`📅 Abrir Agenda (${agendaCount} pendiente${agendaCount===1?'':'s'})`,()=>{openApp('agenda');return ''}]);
  opts.push(['🏦 Abrir Banco Móvil',()=>{openApp('bank');return ''}]);
  if(S.bill>0)opts.push([`🏢 Abrir Recibo Consorcio ($${S.bill})`,()=>{openApp('consorcio');return ''}]);
  if(typeof PHYS!=='undefined'&&totalLoans>0)opts.push([`💳 Centro de Préstamos ($${totalLoans})`,()=>{openApp('loans');return ''}]);
  opts.push(['📖 Diario de Campaña, Misiones y Decisiones',()=>{if(typeof journalDlg!=='undefined')journalDlg();return ''}]);
  if(typeof CERO_ENCOUNTER_DIRECTOR!=='undefined'){const cs=CERO_ENCOUNTER_DIRECTOR.getSummaryStats();opts.push([`🧭 Cruces de Cero (${cs.discovered}/${cs.total}${cs.active?` · ${cs.active} act.`:''})`,()=>{CERO_ENCOUNTER_DIRECTOR.openCrucesDlg('activos');return ''}]);}
  opts.push(['🎒 Inventario, Comida, Ropa y Licencias',()=>{invDlg();return ''}]);
  opts.push(['🏪 Mis negocios y expansiones',()=>{if(typeof BIZ_ECO!=='undefined')BIZ_ECO.openManagerDlg('mis_negocios');else bizDlg();return ''}]);
  opts.push(['🎓 CV, Estudios, Cursos y Carrera Laboral',()=>{eduDlg(false);return ''}]);
  if(typeof openPoliceRecordDlg==='function')opts.push([`🚔 Multas y Expediente Policial${S.wanted?` (🚨 Nv.${S.wanted})`:S.fines>0?` ($${S.fines})`:''}`,()=>{openPoliceRecordDlg();return ''}]);
  if(typeof CRIM!=='undefined')opts.push(['⚖️ Seguridad, Investigaciones y Reinserción',()=>{CRIM.openCrimDlg();return ''}]);
  if(typeof HOME!=='undefined')opts.push(['🏠 Mi Vivienda (Muebles, Electrodomésticos, Expansiones y Directorio)',()=>{HOME.openMyHomeDlg();return ''}]);
  if(typeof INTERIOR_EDITOR!=='undefined'&&(upFloor||inBld&&inBld.int))
    opts.push(['🗺️ Consultar plano del interior',()=>{INTERIOR_EDITOR.open(upFloor?upFloor.id:inBld.int.id);return ''}]);
  if(typeof VEH_WORLD!=='undefined')opts.push(['🚘 Vehículos, Red Vial y Logística',()=>{VEH_WORLD.openVehWorldDlg();return ''}]);
  if(S.inv.includes('agua'))opts.push(['💧 Tomar Agua fría (+10 hambre, +8 energía)',()=>{toast(eatFood('agua',S.inv));menu('hoy');return ''}]);
  if(S.inv.includes('botiquin'))opts.push(['🩹 Usar Botiquín (+45 salud, lesiones menores)',()=>{const i=S.inv.indexOf('botiquin');if(i>=0){S.inv.splice(i,1);S.hp=Math.min(100,S.hp+45);ensureMedical();['rasguno','hematoma','golpe'].forEach(k=>removeMedicalAilment(k));syncLegacyMedical()}menu('hoy');return ''}]);
  if(S.bill>=80)opts.push([`Negociar recibo Consorcio Cero ($${S.bill})`,negotiateBill]);
  if(S.medBill>0)opts.push([`Pagar factura Clínica Consorcio ($${S.medBill})`,payMedBill]);
  if(S.task&&!S.task.forced)opts.push(['Cancelar encargo activo',()=>{S.task=null;menu('hoy');return ''}]);
  opts.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
}else if(phTab==='msg'){
  if(typeof LIFE!=='undefined'){LIFE.openChatApp();return}
  body=S.msgs.length?S.msgs.map(m=>`[Día ${m.d} ${m.dw}] ${m.from}:\n«${m.text}»`).join('\n\n'):'Bandeja vacía. Habla con los vecinos y trabaja para empezar a recibir mensajes.';
  html=S.msgs.length?S.msgs.map(m=>`<div class="chat"><b><span>${esc(m.from)}</span><small>Día ${m.d} · ${m.dw}</small></b><p>«${esc(m.text)}»</p></div>`).join(''):`<div class="card" style="color:var(--mut)">Bandeja vacía. Habla con los vecinos y trabaja para recibir mensajes.</div>`;
  opts.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
}else if(phTab==='msg_legacy'){
  body=S.msgs.length?S.msgs.map(m=>`[Día ${m.d} ${m.dw}] ${m.from}:\n«${m.text}»`).join('\n\n'):'Bandeja vacía.';
  html=S.msgs.length?S.msgs.map(m=>`<div class="chat"><b><span>${esc(m.from)}</span><small>Día ${m.d} · ${m.dw}</small></b><p>«${esc(m.text)}»</p></div>`).join(''):`<div class="card" style="color:var(--mut)">Bandeja vacía.</div>`;
  opts.push(['💬 Volver a Cero-Chat',()=>{if(typeof LIFE!=='undefined')LIFE.openChatApp();return ''}]);
  opts.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
}else if(phTab==='map'){
  drawMap();drawPhoneMapRoute();if(typeof HUELLA!=='undefined')HUELLA.learn('rutas_isla','Mapa CERO-TEL');
  const personal=phonePersonalPlaces();
  const all=phoneMapAllPlaces();
  const visible=phoneMapCategory==='mios'?personal:phoneMapCategory==='cerca'?[...personal,...all.slice(0,6)]:phoneMapCategory==='todos'?[...personal,...all]:all.filter(p=>p.cat===phoneMapCategory);
  const personalId=(S.phone&&S.phone.personalRoute&&(S.phone.personalRoute.placeId||S.phone.personalRoute.id))||(S.phone&&S.phone.routeSource!=='mission'?S.phone.route:null);
  const route=personalId?phoneMapPlace(personalId):null;
  const activeObj=typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.getPrimaryObjective==='function'?NAV_HUD.getPrimaryObjective():null;
  const routeInfo=(route&&typeof NAV_HUD!=='undefined'&&typeof NAV_HUD.computeRoute==='function'&&typeof pl!=='undefined'&&pl)
    ?NAV_HUD.computeRoute({x:pl.x,z:pl.z},{x:route.x,z:route.z}):null;
  const routeDistLabel=route?(routeInfo&&routeInfo.ok?`${routeInfo.distance} m por red vial`:`${route.d} m`):'';
  const missionBlips=typeof MD!=='undefined'&&typeof MD.getMapBlips==='function'?MD.getMapBlips():[];
  const categories=[['misiones',`🎯 Misiones (${missionBlips.length})`],['cerca','Cerca'],['mios','Casa y vehículos'],['tramites','Trámites'],['salud','Salud'],['compras','Compras'],['dinero','Dinero'],['trabajo','Trabajo'],['transporte','Transporte'],['todos','Todos']];
  const activeBlip=activeObj&&activeObj.missionId?missionBlips.find(b=>b.missionId===activeObj.missionId):null;
  const activeProgHtml=activeBlip
    ?`<div class="mbar" style="margin:5px 0 3px"><span style="width:${activeBlip.status==='available'?15:Math.max(12,activeBlip.pct)}%;background:${esc(activeBlip.color||'#facc15')}"></span></div><small style="color:var(--mut)">${activeBlip.status==='ready'?'✅ Lista para resolver':activeBlip.status==='active'?`Progreso: ${activeBlip.progress}/${activeBlip.total} pistas (${activeBlip.pct}%)`:`Misión por iniciar · Cap. ${activeBlip.chapter}`} · ${esc(activeBlip.instruction)}</small>`
    :`<span>${esc(activeObj?(activeObj.nextAction||activeObj.description||''):'')}</span>`;
  const missionListHtml=missionBlips.length
    ?missionBlips.map(b=>{
      const stTxt=b.status==='ready'?'✅ Lista para decidir':b.status==='active'?`En curso · ${b.progress}/${b.total} (${b.pct}%)`:`${b.type==='main'?`Historia Cap. ${b.chapter}`:'Secundaria'} · Iniciar`;
      return `<button class="map-place" type="button" onclick="phoneMapFocusMission('${esc(b.missionId)}')" style="${b.tracked?'border-left:3px solid #facc15':''}">
        <span class="map-place-icon" style="background:${esc(b.color)};color:#090d16;border-radius:999px;font-weight:900;font-size:12px;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:2px solid #090d16">${esc(b.letter)}</span>
        <span class="map-place-copy">
          <strong>${b.tracked?'🎯 ':''}${esc(b.title)} <small style="color:var(--ac)">${esc(stTxt)}</small></strong>
          <small>${esc(b.instruction)}</small>
          ${b.status!=='available'?`<div class="mbar" style="margin-top:4px"><span style="width:${Math.max(10,b.pct)}%;background:${esc(b.color)}"></span></div>`:''}
        </span>
        <b>${b.dist} m</b>
      </button>`;
    }).join('')
    :'<div class="card" style="color:var(--mut)">No hay misiones pendientes en este capítulo.</div>';
  body=`Mapa de Isla Cero · Estás en ${dn.n}. ${route?`Destino personal: ${route.n} (${routeDistLabel}).`:activeObj?`Objetivo activo: ${activeObj.title}.`:'Elige un destino o punto de misión.'}`;
  html=`<div class="map-location"><span>📍 Tu ubicación</span><strong>${esc(dn.n)}</strong><small>${esc(dn.sub)} · Punto azul en el mapa · Letras = misiones tipo GTA</small></div>`
    +(route?`<div class="map-route"><div><small>🔵 RUTA GPS PERSONAL</small><strong>${esc(route.n)}</strong><span>${esc(routeDistLabel)}</span></div><button type="button" onclick="phoneMapClear()" aria-label="Quitar destino personal">✕</button></div>`:'')
    +(activeObj?`<div class="map-route" style="border-left:4px solid ${esc(activeObj.color||'#facc15')}"><div><small>${esc(activeObj.icon||'🎯')} ${activeObj.blipLetter?`[${esc(activeObj.blipLetter)}] `:''}OBJETIVO ACTIVO</small><strong>${esc(activeObj.title)}</strong>${activeProgHtml}</div></div>`:'')
    +`<div class="map-zoom"><button type="button" onclick="phoneMapZoom(-1)" aria-label="Alejar mapa">−</button><span>${typeof WORLD_EXP!=='undefined'?esc(WORLD_EXP.ZOOM_LEVELS[clamp(S.worldExp.mapZoom||0,0,WORLD_EXP.ZOOM_LEVELS.length-1)].label):'Mapa'}</span><button type="button" onclick="phoneMapZoom(1)" aria-label="Acercar mapa">+</button></div>`
    +`<div class="map-categories">${categories.map(([id,label])=>`<button type="button" class="${id===phoneMapCategory?'on':''}" onclick="phoneMapOpen('${id}')">${label}</button>`).join('')}</div>`
    +(phoneMapCategory==='misiones'
      ?`<div class="id-section-title">Puntos de Misión (tipo GTA) <span>${missionBlips.length} puntos</span></div>`+missionListHtml
      :`<div class="id-section-title">${phoneMapCategory==='cerca'?'Cerca de ti':categories.find(c=>c[0]===phoneMapCategory)?.[1]||'Lugares'} <span>${visible.length} lugares</span></div>`
        +visible.map(place=>`<button class="map-place" type="button" onclick="phoneMapSelect('${place.id}')"><span class="map-place-icon">${placeIcon(place.id)||place.icon}</span><span class="map-place-copy"><strong>${esc(place.n)}</strong><small>${esc(place.desc)}</small></span><b>${place.d} m</b></button>`).join(''));
}else if(phTab==='gente'){
  opts.push(['🎨 Gangas y territorio',()=>GANGAS.open()],['🌙 Trapicheo · Niebla',()=>TRAPICHEO.open()]);
  const ppl=['Doña Rosa','Chino, mecánico','Mikey','Yeyo, ambulante','Vecina Carmen','Doña Milagros','Sofía, periodista','Lic. Vargas','Mateo, sindicalista','El Capitán','Camila, hotel'];
  const socTxt=`❤️ Pareja: ${(S.social&&S.social.partner)||'Soltero/a'} · 🤝 Panas: ${(S.social&&S.social.allies.length)?S.social.allies.join(', '):'ninguno'} · 💀 Enemigos: ${(S.social&&S.social.enemies.length)?S.social.enemies.join(', '):'ninguno'}`;
  body=`${socTxt}\n\nCONFIANZA EN LA ISLA:\n${ppl.map(n=>`• ${n}: ${relTag(R(n))} (${f(R(n))})`).join('\n')}\n\nFACCIONES DE ISLA CERO:\n• Barrio Sur: ${f(S.hon.g)}\n• Comerciantes: ${f(S.hon.m)}\n• Calle / Pandillas: ${f(S.hon.c)}\n• Policía Metropolitana: ${f(S.hon.p)}\n• Consorcio Cero: ${f(S.hon.k)}`;
  const facs=[['Barrio Sur',S.hon.g,'#f4a261'],['Comerciantes',S.hon.m,'#34d399'],['Calle / Pandillas',S.hon.c,'#a855f7'],['Policía Metro.',S.hon.p,'#38bdf8'],['Consorcio Cero',S.hon.k,'#f43f5e']];
  html=`<div class="card"><h4>❤️ Círculo Social</h4><div><b>Pareja:</b> ${esc((S.social&&S.social.partner)||'Soltero/a')}</div><div><b>Panas/Aliados:</b> ${esc((S.social&&S.social.allies.length)?S.social.allies.join(', '):'Ninguno (sube confianza a 35+)')}</div><div><b>Enemigos:</b> ${esc((S.social&&S.social.enemies.length)?S.social.enemies.join(', '):'Ninguno')}</div></div>`
    +`<div class="card"><h4>Facciones de Isla Cero</h4>${facs.map(([nm,v,col])=>`<div class="fbar"><span>${nm}</span><div class="mbar"><span style="width:${clamp((v+100)/2,4,100)}%;background:${col}"></span></div><span style="text-align:right">${f(v)}</span></div>`).join('')}</div>`
    +`<div class="card"><h4>Contactos y Confianza (toca 💬 para chatear)</h4>${ppl.map(n=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--bd)"><span>${esc(n)}</span><span style="display:inline-flex;align-items:center;gap:6px"><b>${relTag(R(n))} (${f(R(n))})</b>${typeof LIFE!=='undefined'?`<button type="button" class="pill" style="cursor:pointer;background:#075e54;color:#fff;border:none" onclick="LIFE.startDirectChat('${esc(n)}')">💬</button>`:''}</span></div>`).join('')}</div>`;
  if(typeof LIFE!=='undefined')opts.push(['💬 Abrir Cero-Chat (WhatsApp)',()=>{LIFE.openChatApp();return ''},'pri']);
  opts.push(['← Pantalla de Inicio',()=>{menu('home');return ''}]);
}else{
  const stations=typeof RADIO_STATIONS!=='undefined'?RADIO_STATIONS:[];
  const selected=typeof AUDIO!=='undefined'?AUDIO.cfg().radioStation%Math.max(1,stations.length):0;
  const radioCfg=typeof AUDIO!=='undefined'?AUDIO.cfg():{radioOn:0};
  const selectedStation=stations[selected];
  const radioTrack=typeof AUDIO!=='undefined'?AUDIO.currentTrack('radio'):'';
  const radioError=typeof AUDIO!=='undefined'&&AUDIO.musicPlayers.radio.error;
  const radioStatus=radioCfg.radioOn
    ?radioError?`Error de reproducción: ${radioError}`
      :selectedStation&&selectedStation.id==='cero_info'
      ?'Boletín local disponible en pantalla; falta la cortina instrumental.'
      :selectedStation&&selectedStation.tracks&&selectedStation.tracks.length
      ?`Al aire${radioTrack?` · ${radioTrack}`:''}`
      :'No hay canciones cargadas para esta emisora todavía.'
    :'Radio personal apagada.';
  if(typeof AUDIO!=='undefined')opts.push([radioCfg.radioOn?'🔇 Apagar radio personal':'📻 Encender radio personal',()=>{toast(AUDIO.toggleRadio());menu('radio');return ''}]);
  body=`Radio de Isla Cero · ${stations[selected]?.n||'98.5 FM'}. ${S.news[0]||evName}`;
  html=`<div class="radio-hero"><small>${radioCfg.radioOn?'EN EL AIRE':'RADIO PERSONAL'} · ISLA CERO</small><strong>${esc(stations[selected]?.n||'Radio Isla 98.5 FM')}</strong><span>${esc(stations[selected]?.genre||'Noticias y música local')}</span></div>`
    +`<div class="app-empty">${esc(radioStatus)}</div>`
    +`<div class="id-section-title">Emisoras</div>`
    +stations.map((st,i)=>`<button class="radio-station ${selected===i?'on':''}" type="button" onclick="phoneTuneRadio(${i})"><span>📻</span><div><strong>${esc(st.n)}</strong><small>${esc(st.genre)}</small></div><b>${selected===i?(radioCfg.radioOn?'Al aire':'Sintonizada'):st.id==='cero_info'?'Boletín':st.tracks&&st.tracks.length?'Escuchar':'Sin canciones'}</b></button>`).join('')
    +`<div class="id-section-title">Boletín local</div><div class="app-empty">${esc(S.news[0]||evName)}</div>`;
}
show({n:{hoy:'Diario',msg:'Mensajes',map:'Mapa',gente:'Facciones',radio:'Radio'}[phTab]||'Teléfono',phone:1,mapView:tab==='map',refreshPhone:()=>menu(tab),o:()=>opts},body,html);
$('tabs').hidden=true}

// ---------- Controles ----------
let jv={x:0,y:0},jid=null,run=false;const K={},js=$('js'),kn=$('kn');
let gpMove={x:0,y:0},gpDrive={steer:0,gas:0,brake:0},gpButtons=[],gpGuardHeld=false;
function releaseGamepadGuard(){
  if(!gpGuardHeld)return;
  gpGuardHeld=false;
  if(typeof COMBAT!=='undefined'&&typeof COMBAT.block==='function')COMBAT.block(false);
}
function triggerGamepadInteraction(slot){
  const rt=typeof window!=='undefined'?window.ISLA_CONTEXTUAL_RUNTIME:null;
  const reg=typeof window!=='undefined'?window.ISLA_CONTEXTUAL_INTERACTIONS:null;
  const selected=rt?rt.getSelected():(reg?reg.selected:null);
  if(slot==='primary'){
    if(selected&&selected.primaryAvailable){
      if(rt&&typeof rt.execute==='function')rt.execute('primary');
      else if(reg&&typeof reg.execute==='function')reg.execute('primary');
      return true;
    }
    if(typeof act==='function')act();
    return true;
  }
  if(slot==='secondary'){
    if(selected&&selected.secondaryAvailable){
      if(rt&&typeof rt.execute==='function')rt.execute('secondary');
      else if(reg&&typeof reg.execute==='function')reg.execute('secondary');
      return true;
    }
    return false;
  }
  return false;
}
function pollGamepad(){
  const pads=typeof navigator!=='undefined'&&navigator.getGamepads?navigator.getGamepads():[],pad=Array.from(pads||[]).find(p=>p&&p.mapping==='standard');
  const pilot3d=window.ISLA_PILOT_3D;
  if(!pad){
    releaseGamepadGuard();
    gpMove={x:0,y:0};gpDrive={steer:0,gas:0,brake:0};gpButtons=[];
    if(pilot3d){pilot3d.gamepadConnected=false;pilot3d.gamepadLook.x=0;pilot3d.gamepadLook.y=0}
    document.body.classList.remove('gamepad-mode');
    if(typeof GAMEPAD_UI!=='undefined')GAMEPAD_UI.disconnect();
    return;
  }
  document.body.classList.add('gamepad-mode');
  const axis=v=>Math.abs(v||0)>.18?Math.sign(v)*(Math.abs(v)-.18)/.82:0;
  gpMove={x:axis(pad.axes[0]),y:axis(pad.axes[1])};
  if(pilot3d){pilot3d.gamepadConnected=true;pilot3d.gamepadLook.x=cur?0:axis(pad.axes[2]);pilot3d.gamepadLook.y=cur?0:axis(pad.axes[3])}
  const pressed=i=>!!(pad.buttons[i]&&pad.buttons[i].pressed),edge=i=>pressed(i)&&!gpButtons[i];
  const triggerVal=i=>Number(pad.buttons[i]?.value||0);
  gpDrive={steer:gpMove.x,gas:triggerVal(7),brake:triggerVal(6)};
  const inFight=typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()&&!riding;
  if(typeof MINIGAME_ENGINE!=='undefined'&&MINIGAME_ENGINE.active){
    gpMove={x:0,y:0};
    if(pilot3d)pilot3d.gamepadLook.x=pilot3d.gamepadLook.y=0;
    MINIGAME_ENGINE.pad(edge);
  }else if(cur){
    releaseGamepadGuard();
    if(typeof GAMEPAD_UI!=='undefined')GAMEPAD_UI.update(pad,edge);
  }else{
    if(typeof GAMEPAD_UI!=='undefined')GAMEPAD_UI.update(pad,edge);
    if(inFight){
      if(edge(2))COMBAT.attack('light');
      if(edge(3))COMBAT.attack('heavy');
      if(edge(1))COMBAT.dodge();
      if(edge(5))COMBAT.attack('shove');
      if(edge(0))COMBAT.attack('feint');
      const guardDown=pressed(6)||triggerVal(6)>.25||pressed(4);
      if(guardDown&&!gpGuardHeld){gpGuardHeld=true;COMBAT.block(true)}
      else if(!guardDown&&gpGuardHeld){releaseGamepadGuard()}
    }else{
      releaseGamepadGuard();
      if(riding){
        if(edge(0))triggerGamepadInteraction('primary');
        if(edge(1))dismount2();
        if(edge(3)&&typeof toggleDriveMode==='function')toggleDriveMode();
        const dMode=typeof getDriveMode==='function'?getDriveMode():'arcade';
        if(dMode==='rotary'){
          if(edge(4))shift(-1);
          if(edge(5))shift(1);
        }
        if(edge(8))toggleEng();
      }else{
        if(edge(0))triggerGamepadInteraction('primary');
        if(edge(2))triggerGamepadInteraction('secondary');
        if(edge(1)){
          if(typeof COMBAT!=='undefined'&&COMBAT.live&&COMBAT.live.active)COMBAT.dodge();
          else if(typeof cancelStationaryAnim==='function'&&typeof pl!=='undefined')cancelStationaryAnim(pl);
        }
        if(edge(3))invDlg();
        if((edge(4)||edge(5))&&window.ISLA_CONTEXTUAL_RUNTIME&&window.ISLA_CONTEXTUAL_RUNTIME.getCandidates().length>1){
          window.ISLA_CONTEXTUAL_RUNTIME.cycle();
        }
        if(edge(8))openApp('map');
      }
    }
    if(edge(17))openApp('map');
    if(edge(9))menu();
  }
  gpButtons=pad.buttons.map(b=>!!b.pressed);
}
function mv(e){const r=js.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width/2),dy=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}jv={x:dx,y:dy};kn.style.transform=`translate(${dx*35}px,${dy*35}px)`}
js.addEventListener('pointerdown',e=>{jid=e.pointerId;js.setPointerCapture(jid);mv(e)});js.addEventListener('pointermove',e=>{if(e.pointerId===jid)mv(e)});
const up=e=>{if(e.pointerId===jid){jid=null;jv={x:0,y:0};kn.style.transform=''}};js.addEventListener('pointerup',up);js.addEventListener('pointercancel',up);
$('bR').addEventListener('pointerdown',()=>run=true);$('bR').addEventListener('pointerup',()=>run=false);$('bR').addEventListener('pointercancel',()=>run=false);
const BIZ_HOURS={rosa:[6,22],nuevo:[6,22],botica:[7,22],cafe:[7,22],cantina:[10,26],oasis:[8,26],heladeria:[8,22],comedor:[7,21],boutique:[8,21],barber:[8,21],mybiz:[7,22],casino:[12,28],drink_sur:[18,28],club_vip:[19,28],puesto_empanadas:[18,26],puesto_hotdogs:[18,26],puesto_chimi:[18,26],taller:[6,19],ferreteria:[6,19],puerto:[5,19],planta:[6,20],banco:[7.5,18.5],coop:[7.5,18.5],ayuntamiento:[8,18],consorcio:[7,19],pawn:[8,21],academia:[7,21],galeria:[8,20]};
function sellerStation(b,s){
  // Door orientation can change independently of the furniture.
  const alongX=s.w>=s.d,axis=alongX?'z':'x';
  const sign=s[axis]<b[axis]?-1:s[axis]>b[axis]?1:
    (['south','west'].includes(b.int.entrySide)?1:-1);
  const point={x:s.x,z:s.z};
  point[axis]+=sign*((alongX?s.d:s.w)/2+.49);
  return point;
}
function shopkeeperCounterPosition(o){
  if(!o||!o.n)return null;
  const p=pp(o);let best=null,bestD=Infinity;
  for(const b of B){
    if(!b.int||!Array.isArray(b.int.st))continue;
    for(const s of b.int.st){
      if(s.seller!==o.n)continue;
      const {x,z}=sellerStation(b,s);
      if(x<=b.x-b.w/2+.1||x>=b.x+b.w/2-.1||z<=b.z-b.d/2+.1||z>=b.z+b.d/2-.1)continue;
      const d=Math.hypot(p[0]-s.x,p[1]-s.z);
      if(d<bestD){bestD=d;best={x,z}}
    }
  }
  return best;
}
function isShopOwner(o,b){if(!o||!b||!b.int)return false;if(b.int.st&&b.int.st.some(s=>s.seller===o.n))return true;return !!(o.clerk&&o.hx!==undefined&&bldAt(o.hx,o.hz,.6)===b)}
function buildingOwnerName(b){
  if(!b||!b.int)return '';
  if(b.businessId&&S.bizEco?.businesses?.[b.businessId]?.owner)return S.bizEco.businesses[b.businessId].owner;
  if(typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure){
    const bz=Object.values(BIZ_ECO.ensure().businesses||{}).find(x=>x&&x.bId===b.int.id);
    if(bz&&bz.owner)return bz.owner;
  }
  if(b.int.ownerNpc)return b.int.ownerNpc;
  const stSeller=(b.int.st||[]).find(s=>s&&s.seller);
  return stSeller?stSeller.seller:'';
}
function bldClosed(b){if(!b||!b.int)return false;if(b.int.id==='casa_barrio')return !(S.home&&S.home.ownBarrio)&&!(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.remoteHomeOwner('casa_barrio'));if(b.businessId&&S.bizEco?.businesses?.[b.businessId]?.status==='closed')return true;if(b.owner==='Jugador'||(b.businessId&&S.bizEco?.businesses?.[b.businessId]?.owner==='Jugador'))return false;if(b._closedAfterRaidDay===(S.d||1))return true;if(typeof NPC_STREET_FOOD!=='undefined'&&NPC_STREET_FOOD.isStall(b.int.id))return !NPC_STREET_FOOD.isOpen(b.int.id);const nowMin=(S.d||1)*1440+(S.t||0);if((b.forcedUntil&&b.forcedUntil>tm)||(b.ownerPass&&b.ownerPass>tm)||(S.st?.forcedDoors?.[b.int.id]>nowMin)||(S.st?.doorPasses?.[b.int.id]>nowMin))return false;const hr=b.int.schedule||BIZ_HOURS[b.int.id];if(!hr)return false;const h=S.t/60;if(hr[1]>24)return !(h>=hr[0]||h<(hr[1]-24));return h<hr[0]||h>=hr[1]}
function closedDoorDlg(b){
  if(b&&b._closedAfterRaidDay===(S.d||1)&&b.owner!=='Jugador'){
    show({n:`🔒 ${b.n}`,x:b.x,z:b.z+b.d/2,pieChip:'🔒 Cerrado por incidente',o:()=>[['🚪 Volver a la calle',()=>{closeDlg();return ''}]]},`La santamaría de ${b.n} está bajada antes de hora. Un letrero improvisado avisa que cerraron temprano tras un asalto ocurrido hoy.`);
    return;
  }
  if(b?.businessId&&S.bizEco?.businesses?.[b.businessId]?.owner==='Jugador'&&S.bizEco.businesses[b.businessId].status==='closed'){
    show({n:`🔒 ${b.n}`,o:()=>[['🔑 Reabrir mi negocio',()=>{const result=BIZ_ECO.reopenBusiness(b.businessId);toast(result);return ''}],['📊 Ver gestión y deudas',()=>{BIZ_ECO.openManagerDlg('mis_negocios',b.businessId);return ''}]]},'El local cerró por pérdidas. Puedes recapitalizarlo y volver a abastecerlo.');
    return;
  }
  if(b&&b.int&&b.int.id==='casa_barrio'&&!(S.home&&S.home.ownBarrio)){
    show({n:'🏡 Casa en Venta',x:b.x,z:b.z+b.d/2,pieChip:'🏡 Barrio Sur · $1,600',o:()=>[
      ['💵 Comprar en efectivo ($1600)',()=>{const r=typeof HOME!=='undefined'?HOME.buyProperty('casa_barrio','cash'):'Compra no disponible.';if(typeof PHYS!=='undefined')PHYS.syncHomeBuilding();return r},'pri'],
      ['🏦 Comprar con banco ($1600)',()=>{const r=typeof HOME!=='undefined'?HOME.buyProperty('casa_barrio','bank'):'Compra no disponible.';if(typeof PHYS!=='undefined')PHYS.syncHomeBuilding();return r}]
    ]});
    return;
  }
  const hr=b.int.schedule||BIZ_HOURS[b.int.id]||[7,20],hStr=`${String(Math.floor(hr[0])).padStart(2,'0')}:${hr[0]%1?'30':'00'}–${String(Math.floor(hr[1]%24)).padStart(2,'0')}:${hr[1]%1?'30':'00'}`;
  const ownerName=buildingOwnerName(b);
  const insideNow=pl.x>b.x-b.w/2&&pl.x<b.x+b.w/2&&pl.z<b.z+b.d/2;
  const hasPick=S.inv.includes('ganzua'),hasTool=hasPick||S.inv.includes('destornillador');
  show({n:`🔒 ${b.n}`,x:b.x,z:b.z+b.d/2,pieChip:`🔒 Cerrado · ${hStr}${ownerName?` · ${ownerName}`:''}`,o:()=>[
    ...(insideNow?[['🚪 Salir a la calle',()=>{pl.x=b.x;pl.z=b.z+b.d/2+1.2;closeDlg();toast(`Saliste de ${b.n}.`);return ''},'pri']]:[]),
    ['🚪 Tocar la puerta',()=>`Tocas la santamaría metálica de ${b.n}. Nadie abre; el cartel indica horario ${hStr}${ownerName?` (Propietario/a: ${ownerName})`:''}.`],
    ...(ownerName&&ownerName!=='Jugador'?[[`📱 Contactar a ${ownerName}`,()=>{
      if(S.phone&&S.phone.bat<=0)return 'Tu teléfono está sin batería. Recárgalo para contactar al propietario.';
      if(typeof isEnemy==='function'&&isEnemy(ownerName))return `${ownerName} rechaza tu llamada: «No pienso abrirte ni hacer tratos contigo.»`;
      const isBankrupt=b.businessId&&S.bizEco?.businesses?.[b.businessId]?.status==='closed';
      if(isBankrupt)return `${ownerName}: «El local está cerrado temporalmente por problemas financieros. Aviso cuando logre reabrir.»`;
      const rel=typeof R==='function'?R(ownerName):0;
      if(rel>=28){
        const nowMin=(S.d||1)*1440+(S.t||0);
        b.ownerPass=tm+120;S.st=S.st||{};S.st.doorPasses=S.st.doorPasses||{};S.st.doorPasses[b.int.id]=nowMin+30;
        if(typeof save==='function')save();
        closeDlg();toast(`🔓 ${ownerName} te abre ${b.n} por cortesía (30 min).`);
        return '';
      }
      if(typeof msg==='function')msg(ownerName,`Estoy fuera de horario en ${b.n}. Abrimos de ${hStr}; pásate cuando abra.`);
      return `${ownerName} responde tu mensaje: «Ahora mismo estamos cerrados. Abrimos de ${hStr}; vuelve a esa hora.» (Con confianza ≥ 28 podría abrirte por cortesía).`;
    }]]:[]),
    [`🔓 Forzar cerradura`,()=>{
      if(!hasTool)return 'Necesitas una Ganzúa (Empeño El Gato) o un Destornillador aislado (Taller / Ferretería) para forzar cerraduras.';
      if(S.e<10)return 'Estás muy cansado para forzar una cerradura.';
      S.e=Math.max(0,S.e-8);
      const nearWit=NP.concat(AM).some(o=>o.vis&&o.t!=='dog'&&Math.hypot(pp(o)[0]-pl.x,pp(o)[1]-pl.z)<11);
      const prob=hasPick?.8:.48;
      if(Math.random()<prob){
        const nowMin=(S.d||1)*1440+(S.t||0);
        b.forcedUntil=tm+120;S.st=S.st||{};S.st.forcedDoors=S.st.forcedDoors||{};S.st.forcedDoors[b.int.id]=nowMin+120;
        H('c',3);if(typeof ECO!=='undefined')ECO.addHeat(distAt(b.x,b.z),6);
        if(typeof save==='function')save();
        if(nearWit&&!S.mask){addCrime(2,`Allanamiento en ${b.n}`,60,true);toast(`🚨 ¡Un testigo te vio forzar ${b.n}!`)}
        else toast(`🔓 Cerradura forzada: ${b.n} abierto durante 2 horas de juego.`);
        closeDlg();return ''
      }
      if(nearWit){addCrime(1,`Intento de robo en ${b.n}`,40,true);return '¡Clack! Se trabó el candado y un testigo dio aviso a la policía.'}
      return 'El candado se resistió con un ruido metálico. Intenta de nuevo o consigue una Ganzúa.'},'dng']
  ]})}
let tgt=null;function act(){if(cur)return;if(typeof CARIB!=='undefined'&&CARIB.SANDBOX&&CARIB.SANDBOX.active){CARIB.SANDBOX.openTools();return}if(typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active){toast(PHYS.confirmDecorPlace().msg);return}if(typeof CARIB!=='undefined'&&CARIB.isRidingTransit()){CARIB.exitTransit();return}if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.isPassenger()){MP_LOCAL.leavePassenger();return}if(riding){dismount2();return}if(!tgt)return;if(tgt.groundItemId){toast(WORLD_ITEMS.pick(tgt.groundItemId));return}if(tgt.closedBld){closedDoorDlg(tgt.closedBld);return}if(tgt.vehicleRef){vehDlg(tgt.vehicleRef,tgt.vehiclePart);return}if(tgt.veh){vehDlg(tgt,tgt.vehiclePart);return}if(tgt.parkedTr){if(typeof CARIB!=='undefined'&&CARIB.npcVehDlg)CARIB.npcVehDlg(tgt.parkedTr,tgt.vehiclePart);else ECO.inspectParkedTrunk(tgt.parkedTr);return}if(tgt.ubox){uboxDlg(tgt);return}show(tgt)}
function emoteDlg(){
  const poseName={sit:'Sentado en silla 🪑',sit_chair:'Sentado en silla 🪑',sit_floor:'Sentado en el suelo 🧘',lie:'Recostado 🛋️',crouch:'Agachado / Sigilo 🧎'}[pl.pose||'']||'De pie 🧍';
  const body=`Postura actual: ${poseName}\n• Sentarse o recostarse recupera energía suavemente.\n• Agacharse activa paso sigiloso.\n• Siesta rápida disponible con energía menor a 40%.`;
  const homeId=(typeof activeHomeLocationId==='function'?activeHomeLocationId():((upFloor&&['cuarto_p2','pension_palma_p2','casa_barrio','apto_ciudad'].includes(upFloor.id))?upFloor.id:(inBld&&inBld.int&&inBld.int.id==='casa_barrio')?'casa_barrio':''));
  const openPoses=()=>{
    show({n:'🧘 Posturas y Descanso',x:pl.x,z:pl.z,selfActionMenu:1,pieChip:`Postura: ${poseName} · Energía ${Math.round(S.e)}%`,o:()=>[
      [pl.pose==='sit'||pl.pose==='sit_chair'?'🧍 Ponerse de pie':'🪑 Sentarse en silla',()=>{pl.pose=(pl.pose==='sit'||pl.pose==='sit_chair')?'':'sit_chair';pl.bedSleep=null;if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);toast(pl.pose?'🪑 Te sientas en la silla.':'Te pones de pie.');return ''}],
      [pl.pose==='sit_floor'?'🧍 Ponerse de pie':'🧘 Sentarse en el suelo',()=>{pl.pose=pl.pose==='sit_floor'?'':'sit_floor';pl.bedSleep=null;if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);toast(pl.pose?'🧘 Te sientas en el suelo.':'Te pones de pie.');return ''}],
      [pl.pose==='lie'?'🧍 Ponerse de pie':'🛋️ Recostarse',()=>{
        if(pl.pose==='lie'){pl.pose='';pl.bedSleep=null;toast('Te levantas.');return ''}
        const nearBed=typeof findNearbyBed==='function'?findNearbyBed():null;
        if(nearBed&&typeof startBedSleep==='function'){pl.pose='';startBedSleep(nearBed,5);toast('🛏️ Te recuestas en la cama.');return ''}
        pl.pose='lie';if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);toast('🛋️ Te recuestas un momento.');return ''
      }],
      [pl.pose==='crouch'?'🧍 Postura normal':'🧎 Agacharse (Sigilo)',()=>{pl.pose=pl.pose==='crouch'?'':'crouch';pl.bedSleep=null;if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);toast(pl.pose?'🧎 Modo sigilo activado.':'Postura normal.');return ''}],
      ...(S.e<40?[['😴 Siesta rápida (1h)',()=>{
        const nearBed=typeof findNearbyBed==='function'?findNearbyBed():null;
        if(nearBed&&typeof startBedSleep==='function'){pl.pose='';startBedSleep(nearBed,2.6)}
        else{pl.pose='lie';if(typeof anm==='function')anm(pl,'sleep',2.6)}
        adv(60,'sleep');
        const beforeRecovery=S.e;
        S.e=Math.min(100,S.e+18);
        return `😴 Echaste una siesta rápida. Recuperaste +${Math.round(S.e-beforeRecovery)} de energía.`;
      },'pri']]:[]),
      ['← Volver',()=>{emoteDlg();return ''},'cls']
    ]});
    return '';
  };
  const openGestures=()=>{
    const gestures=[
      ['👋 Saludar','wave',2.2],['💃 Bailar','dance',4],['🎉 Celebrar','cheer',2.5],
      ['💪 Empujar','push',1.8],['😮‍💨 Respirar profundo','breathe',3.4],['👀 Mirar a los lados','look_around',3.0],
      ['👃 Olerse los sobacos','sniff_armpit',2.6],['🥵 Calor','hot',3.2],['🥶 Frío','cold',3.2],
      ['🤢 Mal olor','bad_smell',3.0],['💭 Pensar','think',3],['🤔 Dudar','doubt',2.8],['🗣️ Llamar','talk',2.6]
    ];
    show({n:'🎭 Gestos',x:pl.x,z:pl.z,selfActionMenu:1,o:()=>[
      ...gestures.map(([label,anim,duration])=>[label,()=>{pl.pose='';pl.bedSleep=null;anm(pl,anim,duration);toast(label);return ''}]),
      ['← Volver',()=>{emoteDlg();return ''},'cls']
    ]});
    return '';
  };
  const openGarments=()=>{
    const wd=S.wardrobe||{topOn:1,pantsOn:1,shoesOn:1,dirty:0,daysSame:0},gr=S.groom||{hairLen:2,beardLen:0};
    const isFem=!!(S.look&&S.look.gender==='female');
    const hasWasher=!!(inBld&&inBld.int&&inBld.int.st&&inBld.int.st.some(item=>item&&item.k==='washer'));
    const canToilet=!!(homeId||(inBld&&inBld.int&&inBld.int.id==='ducha'));
    show({n:'👕 Prendas y Aseo',x:pl.x,z:pl.z,selfActionMenu:1,pieChip:`Suciedad ${Math.round(wd.dirty||0)}% · Pelo ${gr.hairLen||0}/4${isFem?'':' · Barba '+(gr.beardLen||0)+'/4'}`,o:()=>[
      [wd.topOn?(isFem?'👙 Quitar blusa':'🏖️ Quitar camisa'):(isFem?'👚 Poner blusa':'👕 Poner camisa'),()=>{const msg=toggleGarment('top');anm(pl,'use',1.1);toast(msg);openGarments();return ''},'cat'],
      [wd.pantsOn?'🩲 Quitar pantalón':'👖 Poner pantalón',()=>{const msg=toggleGarment('pants');anm(pl,'use',1.1);toast(msg);openGarments();return ''},'cat'],
      [wd.shoesOn?'🦶 Quitar zapatos':'👟 Poner zapatos',()=>{const msg=toggleGarment('shoes');anm(pl,'use',1.1);toast(msg);openGarments();return ''},'cat'],
      ...(homeId||hasWasher?[['🧼 Lavar ropa',()=>{anm(pl,'wash',2.2);return hasWasher?PERSONAL_CARE.openLaundry(5):washClothes()},'pri']]:[]),
      ...(canToilet?[['🚻 Ir al baño',useToilet,'pri']]:[]),
      ...(homeId&&(gr.hairLen||0)>0?[['✂️ Recortar pelo (Nv.'+((gr.hairLen||0)-1)+')',()=>{const msg=trimGroom('hair',(gr.hairLen||0)-1);anm(pl,'use',1.2);toast(msg);openGarments();return ''},'cat']]:[]),
      ...(homeId&&(gr.beardLen||0)>0?[['🪒 Recortar barba (Nv.'+((gr.beardLen||0)-1)+')',()=>{const msg=trimGroom('beard',(gr.beardLen||0)-1);anm(pl,'use',1.2);toast(msg);openGarments();return ''},'cat']]:[]),
      ['← Volver',()=>{emoteDlg();return ''},'cls']
    ]});
    return '';
  };
  const openConsumables=(items)=>{
    show({n:'🍽️ Consumir',x:pl.x,z:pl.z,selfActionMenu:1,pieChip:`Hambre ${Math.round(S.h)}% · Sed ${Math.round(S.thirst)}%`,o:()=>[
      ...items,
      ['← Volver',()=>{emoteDlg();return ''},'cls']
    ]});
    return '';
  };
  show({n:'🧍 Yo',x:pl.x,z:pl.z,selfActionMenu:1,pieChip:`${poseName} · Energía ${Math.round(S.e)}%`,o:()=>{
    const foodId=S.inv.find(id=>ITEMS[id]&&ITEMS[id].food&&!/agua|refresco|coco|cafe|jugo|leche|te|batida/i.test(id));
    const drinkId=S.inv.find(id=>ITEMS[id]&&((ITEMS[id].food&&/agua|refresco|coco|cafe|jugo|leche|te|batida/i.test(id))||ITEMS[id].vice==='alc'));
    const smokeId=S.inv.find(id=>ITEMS[id]&&ITEMS[id].vice==='nic');
    const consumables=[
      ...(foodId?[[`🍽️ Comer ${ITEMS[foodId].n}`,()=>{anm(pl,'eat',2.2);return eatFood(foodId,S.inv)},'pri']]:[]),
      ...(drinkId?[[`🥤 Beber ${ITEMS[drinkId].n}`,()=>{anm(pl,'drink',2.2);return ITEMS[drinkId].vice?useVice(drinkId):eatFood(drinkId,S.inv)},'pri']]:[]),
      ...(smokeId?[[`🚬 Fumar ${ITEMS[smokeId].n}`,()=>{anm(pl,'smoke',2.6);return useVice(smokeId)}]]:[])
    ];
    const bot=S.water&&S.water.containers&&S.water.containers.botellon;
    const botHere=!!(homeId&&bot&&bot.placedAt===homeId);
    const canPlaceBot=!!(homeId&&S.inv.includes('botellon_agua'));
    return [
      ...(homeId&&typeof HOME!=='undefined'&&['owner','tenant'].includes(HOME.ensure().props[homeId]?.role)
        ?[['🏠 Mi vivienda',()=>{HOME.openMyHomeDlg(homeId);return ''},'pri']]:[]),
      ['🧘 Posturas y Descanso',openPoses,'cat'],
      ['🎭 Gestos',openGestures,'cat'],
      ['👕 Prendas y Aseo',openGarments,'cat'],
      ...(canPlaceBot?[['💧 Colocar Botellón de Agua aquí',()=>placeBotellonAtHome(homeId),'pri']]:[]),
      ...(botHere?[[`💧 Beber del Botellón (${(bot.level||0).toFixed(1)}/${bot.capacity||18.9} L)`,()=>drinkHomeBotellon(homeId),'pri']]:[]),
      ...(consumables.length===1?consumables:consumables.length>1?[['🍽️ Consumir',()=>openConsumables(consumables),'cat']]:[]),
      ...(homeId&&typeof PHYS!=='undefined'?[['🎨 Decorar Hogar 3D',()=>{PHYS.openHomeDesignDlg(homeId);return ''},'pri']]:[]),
      ['🥊 Gimnasio El Ring de Cero',()=>{if(typeof COMBAT!=='undefined')COMBAT.openGymDlg();return ''}],
      ['🎒 Arsenal Táctico',()=>{if(typeof COMBAT!=='undefined')COMBAT.openArsenalDlg();return ''}]
    ];
  }},body)}
$('bA').addEventListener('click',act);$('bM').addEventListener('click',()=>{if(!cur)menu()});if($('bI'))$('bI').addEventListener('click',()=>{if(!cur)invDlg();else if(cur.invModal)closeDlg()});if($('bP'))$('bP').addEventListener('click',()=>{if(cur&&cur.selfActionMenu){closeDlg();return}if(!cur&&!riding)emoteDlg()});if($('bDriveMode'))$('bDriveMode').addEventListener('click',()=>{if(riding&&typeof toggleDriveMode==='function')toggleDriveMode()});
// Controles táctiles optimizados para Pelea Callejera (2 puños con carga, guardia mantenida, esquiva contextual)
(() => {
  const bindPunch=(id,hand)=>{
    const el=$(id);if(!el)return;
    let downAt=null, pointer=null;
    const start=ev=>{if(pointer!==null)return;ev.preventDefault();pointer=ev.pointerId;downAt=performance.now();el.setPointerCapture?.(pointer)};
    const end=ev=>{
      if(downAt===null||ev.pointerId!==pointer)return;
      ev.preventDefault();
      const chargeSec=(performance.now()-downAt)/1000;
      downAt=null;pointer=null;
      if(typeof COMBAT!=='undefined'){
        const r=COMBAT.attack(hand==='left'?'light':'heavy',{chargeSec});
        if(r&&r.msg)toast(r.msg);
      }
    };
    el.addEventListener('pointerdown',start);
    el.addEventListener('pointerup',end);
    const cancel=ev=>{if(ev.pointerId===pointer){downAt=null;pointer=null}};
    el.addEventListener('pointercancel',cancel);
    el.addEventListener('lostpointercapture',cancel);
  };
  bindPunch('cqcJ','left');
  bindPunch('cqcH','right');
  const guardEl=$('cqcB');
  if(guardEl){
    guardEl.addEventListener('pointerdown',ev=>{ev.preventDefault();guardEl.setPointerCapture?.(ev.pointerId);if(typeof COMBAT!=='undefined')COMBAT.block(true)});
    const releaseGuard=()=>{if(typeof COMBAT!=='undefined')COMBAT.block(false)};
    guardEl.addEventListener('pointerup',releaseGuard);
    guardEl.addEventListener('pointercancel',releaseGuard);
    guardEl.addEventListener('lostpointercapture',releaseGuard);
  }
  const dodgeEl=$('cqcD');
  if(dodgeEl)dodgeEl.addEventListener('click',()=>{if(typeof COMBAT!=='undefined'){const r=COMBAT.dodge();if(r&&r.msg)toast(r.msg)}});
})();
if($('cqcAim'))$('cqcAim').addEventListener('click',()=>{if(typeof COMBAT!=='undefined')toast(COMBAT.toggleAim().msg||'')});
if($('cqcFire'))$('cqcFire').addEventListener('click',()=>{if(typeof COMBAT!=='undefined')toast(COMBAT.fire().msg||'')});
const _sfKeyHold={leftAt:0,rightAt:0};
addEventListener('keydown',e=>{if(e.target?.id==='gangName'&&e.key!=='Escape')return;const k=e.key.toLowerCase();K[k]=1;if(k==='f4'){e.preventDefault();if(typeof toggleWorld3D==='function'){const on=toggleWorld3D();toast(on?'🧱 Mundo 3D por coordenadas activado · Mode 7 desactivado':'🌍 Terreno Mode 7 restaurado')}return}if(k==='f3'){e.preventDefault();if(typeof WSD!=='undefined'&&WSD.GRID){const on=WSD.GRID.toggleDebug();toast(on?'📐 Celdas 4×4 activadas (16 subceldas)':'📐 Cuadrícula desactivada')}return}if(k==='f9'){e.preventDefault();if(typeof CARIB!=='undefined'&&CARIB.SANDBOX)CARIB.SANDBOX.active?CARIB.SANDBOX.openTools():CARIB.SANDBOX.openPrompt();return}if(k==='alt'){if(typeof PHYS!=='undefined')PHYS.wakeHud(5.5)}if(k==='escape'&&typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active){PHYS.cancelDecorPlace();return}if(k==='r'&&typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active){PHYS.rotateDecor();return}if(k==='escape'&&cur&&!(cur.lock&&cur.lock())){closeDlg();return}if(k==='escape'&&!cur&&typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()){toast(STREET_FIGHT_ENGINE.playerEscape().msg||'');return}if(k==='i'&&(!cur||cur.invModal)){if(typeof PHYS!=='undefined')PHYS.wakeHud(5.5);cur?closeDlg():invDlg();return}if(k==='m'&&(!cur||cur.phone)){cur?closeDlg():menu();return}if(cur&&$('pie')&&!$('pie').hidden&&k>='1'&&k<='6'){const btns=$('pieRing')&&$('pieRing').querySelectorAll?$('pieRing').querySelectorAll('button'):[];const bt=btns[Number(k)-1];if(bt){e.preventDefault();bt.click();return}}if(cur&&$('dlg')&&$('dlg').classList&&$('dlg').classList.contains&&$('dlg').classList.contains('live-dock')&&k>='1'&&k<='6'){const btns=$('do')&&$('do').querySelectorAll?$('do').querySelectorAll('button'):[];const bt=btns[Number(k)-1];if(bt){e.preventDefault();bt.click();return}}if(k==='x'&&(!cur||cur.selfActionMenu)&&!riding){cur&&cur.selfActionMenu?closeDlg():emoteDlg();return}if(k==='e'||k==='enter'){if(e.repeat)return;if(typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active){toast(PHYS.confirmDecorPlace().msg);return}act()}if(!cur&&!riding&&!upFloor&&typeof COMBAT!=='undefined'){if((k==='f'||k==='j')&&!e.repeat){_sfKeyHold.leftAt=performance.now()}else if((k==='g'||k==='k')&&!e.repeat){_sfKeyHold.rightAt=performance.now()}else if(k==='q'&&!e.repeat){toast(COMBAT.attack('shove').msg)}else if(k==='u'&&!e.repeat){toast(COMBAT.attack('feint').msg)}else if((k==='v'||k==='l')&&!e.repeat){COMBAT.block(true)}else if(k==='c'&&!e.repeat){const r=COMBAT.dodge();if(r&&r.msg)toast(r.msg)}else if(k==='tab'){e.preventDefault();const t=COMBAT.lockTarget(true);toast(t?`🎯 Objetivo fijado: ${t.n}`:'Sin objetivos cercanos.')}else if(k==='t'){const r=COMBAT.toggleAim();if(r.msg)toast(r.msg)}else if(k===' '&&COMBAT.equippedWeapon()){e.preventDefault();toast(COMBAT.fire().msg)}else if(k==='r'&&COMBAT.equippedWeapon()){toast(COMBAT.reloadWeapon().msg)}else if(k==='h'&&COMBAT.equippedWeapon()){toast(COMBAT.toggleHolster().msg)}}if(riding){if(k===' ')e.preventDefault();if(k==='v'&&typeof cycleDriveMode==='function')cycleDriveMode();else if(k==='v'&&typeof toggleDriveMode==='function')toggleDriveMode();if(k==='k')toggleEng();if(k==='r')shift(1);if(k==='q')shift(-1);if(k==='h')honkHorn()}});addEventListener('keyup',e=>{const k=e.key.toLowerCase();K[k]=0;if(!cur&&!riding&&!upFloor&&typeof COMBAT!=='undefined'){if((k==='f'||k==='j')&&_sfKeyHold.leftAt){const chargeSec=(performance.now()-_sfKeyHold.leftAt)/1000;_sfKeyHold.leftAt=0;const r=COMBAT.attack('light',{chargeSec});if(r&&r.msg)toast(r.msg)}else if((k==='g'||k==='k')&&_sfKeyHold.rightAt){const chargeSec=(performance.now()-_sfKeyHold.rightAt)/1000;_sfKeyHold.rightAt=0;const r=COMBAT.attack('heavy',{chargeSec});if(r&&r.msg)toast(r.msg)}else if(k==='v'||k==='l'){COMBAT.block(false)}}});
function near(){
  const selected=window.ISLA_CONTEXTUAL_INTERACTIONS&&window.ISLA_CONTEXTUAL_INTERACTIONS.selected;
  return selected?selected.entity.target:null;
}
const contextualIdentity=new WeakMap(),contextualVehicleTargets=new WeakMap(),contextualDoorTargets=new WeakMap();
let contextualIdentityNext=0;
function contextualId(object,kind){
  if(!object||typeof object!=='object')return`${kind}:${String(object)}`;
  const identity=object._animalia||object._mpRemote||object;
  if(identity.id!==undefined&&identity.id!==null)return`${kind}:${String(identity.id)}`;
  let id=contextualIdentity.get(identity);
  if(!id){id=++contextualIdentityNext;contextualIdentity.set(identity,id)}
  return`${kind}:${id}`;
}
function contextualVehicleTarget(vehicle,part,parked){
  let parts=contextualVehicleTargets.get(vehicle);
  if(!parts){parts=new Map();contextualVehicleTargets.set(vehicle,parts)}
  const key=`${parked?'parked':'moving'}:${part}`;
  let target=parts.get(key);
  if(!target){target={};parts.set(key,target)}
  Object.assign(target,parked?{parkedTr:vehicle,vehiclePart:part,
    n:vehicle.t==='moto'?'🏍️ Moto estacionada':vehicle.t==='truck'?'🚚 Camión estacionado':
      vehicle.t==='bus'?'🚌 Autobús estacionado':'🚗 Carro estacionado'}
    :{vehicleRef:vehicle,vehiclePart:part,n:vehicle.n});
  return target;
}
function contextualWorldTargets(){
  if(cur||typeof riding!=='undefined'&&riding)return[];
  const result=[],floorId=upFloor&&upFloor.id||inBld&&inBld.int&&inBld.int.id||'exterior';
  const interiorId=upFloor&&upFloor.id||inBld&&inBld.int&&inBld.int.id||'';
  const addNearbyPlayers=()=>{
    if(typeof MP_LOCAL==='undefined')return;
    const player=MP_LOCAL.nearPlayer();
    if(player)add(player,'player',player.x,player.z,{radius:2.2});
  };
  const addNearbyDailySituations=()=>{
    if(typeof DAILY_LIFE_DIRECTOR==='undefined'||typeof DAILY_LIFE_DIRECTOR.getNearbyActionable!=='function')return;
    const sits=DAILY_LIFE_DIRECTOR.getNearbyActionable(pl.x,pl.z,7.5,floorId);
    for(const sit of sits){
      if(!sit||!sit.id)continue;
      const sitTarget={
        id:`daily_sit:${sit.id}`,
        n:`⚡ ${sit.title||'Situación cercana'}`,
        x:sit.x,z:sit.z,floorId:String(sit.floorId||floorId),interiorId:sit.floorId&&sit.floorId!=='exterior'?String(sit.floorId):'',
        o:()=>[
          ['🤝 Intervenir / Ayudar',()=>{const r=DAILY_LIFE_DIRECTOR.intervene(sit.id,'ayudar',{maxDist:8.5});return r.ok?`Interviniste en: ${sit.title}.`:(r.message||'No pudiste intervenir.')}],
          ['👀 Solo observar',()=>'Decides observar sin involucrarte.']
        ]
      };
      add(sitTarget,'world-action',sit.x,sit.z,{
        id:`daily_sit:${sit.id}`,name:sitTarget.n,label:'Intervenir',radius:2.6,priority:.34,
        floorId:String(sit.floorId||floorId),interiorId:sitTarget.interiorId
      });
    }
  };
  const addNearbyAnimals=()=>{
    if(typeof ANIMALIA==='undefined')return;
    const animal=ANIMALIA.nearAnimal();
    if(animal)add(animal,'animal',animal.x,animal.z,{radius:2.1});
  };
  const add=(target,kind,x,z,options={})=>{
    if(!target||!Number.isFinite(Number(x))||!Number.isFinite(Number(z)))return;
    if(target.t==='dog'||target.species||target._animalia)kind='animal';
    const point=options.point||target.interactionPoint||target.accessPoint||{x:Number(x),y:options.y||.8,z:Number(z)};
    const deepConversationAvailable=(kind==='npc'||kind==='resident')
      &&typeof LIFE!=='undefined'&&typeof LIFE.conversationAvailability==='function'
      &&typeof LIFE.openDeepConversation==='function';
    const secondary=options.secondary||target.contextualActions&&target.contextualActions.secondary
      ||target.contextualSecondaryAction||target.secondaryAction
      ||(deepConversationAvailable?{
        label:'Conversación profunda',buttonLabel:'Conversar',
        available:()=>LIFE.conversationAvailability(target).ok,
        run:()=>{LIFE.openDeepConversation(target);return true}
      }:null);
    const secondaryAction=typeof secondary==='function'
      ?{label:target.secondaryActionLabel||'Más acciones',run:()=>secondary(target)}
      :secondary;
    const targetFloor=options.floorId!==undefined?options.floorId:
      target.floorId!==undefined?target.floorId:floorId;
    const targetInterior=options.interiorId!==undefined?options.interiorId:
      target.interiorId!==undefined?target.interiorId:interiorId;
    result.push({
      id:options.id||contextualId(target,kind),name:options.name||target.n||target.name||kind,
      target,position:{x:Number(x),y:Number(point.y)||.8,z:Number(z)},interactionPoint:point,
      radius:options.radius===undefined?1.8:options.radius,priority:options.priority||0,floorId:targetFloor,
      interiorId:targetInterior,
      territoryId:typeof WSD!=='undefined'&&typeof WSD.districtForPoint==='function'
        ?WSD.districtForPoint(Number(x),Number(z)):undefined,
      revalidate:context=>{
        const current=contextualWorldTargets().find(candidate=>candidate.id===options.id||candidate.id===contextualId(target,kind));
        return current||null;
      },
      state:target.state,available:target.available,condition:target.interactionCondition,
      animation:target.interactionAnimation||target.animation,
      visible:()=>target.vis!==false&&target.visible!==false&&!target.gone,
      actions:{
        primary:{label:options.label||target.contextualActionLabel||target.primaryActionLabel
          ||(kind==='npc'||kind==='resident'?'Hablar':kind==='vehicle'||kind==='parked-vehicle'
            ?'Revisar':kind==='furniture'||kind==='object'?'Usar':
              kind==='establishment'?'Comerciar':kind==='building'?'Entrar':'Interactuar'),
          available:()=>!cur,
          run:()=>{tgt=target;act();return true}},
        ...(secondaryAction?{secondary:secondaryAction}:{})
      }
    });
  };
  const addFurniture=(object,kind)=>{
    const x=Number(object.x),z=Number(object.z);
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    const w=Math.max(.2,Number(object.w)||.8),d=Math.max(.2,Number(object.d)||.8);
    if(object.seller){
      if(typeof SURFACE_SYS!=='undefined'&&SURFACE_SYS.supports(object)&&
         SURFACE_SYS.getMounted(object).some(m=>m.inventoryId||!m.free)){
        const surface={n:object.n,o:()=>[['Objetos sobre el mostrador',()=>{SURFACE_SYS.openSurfaceDlg(object);return ''}]]};
        add(surface,kind,x,z,{id:'surface:'+SURFACE_SYS.surfaceId(object),label:'Objetos',radius:1.95,
          point:{x:clamp(pl.x,x-w/2,x+w/2),y:.7,z:clamp(pl.z,z-d/2,z+d/2)}});
      }
      const point={x:clamp(pl.x,x-w/2,x+w/2),y:.65,z:clamp(pl.z,z-d/2,z+d/2)};
      const attendant=servingSeller(object.seller,x,z);
      add(object,kind,x,z,{point,radius:1.95,priority:attendant ? .62 : .12,
        name:attendant||object.n,label:attendant?(object.b?.int?.id==='armeria'?'Catálogo':'Atención'):'Consultar',
        secondary:attendant?{label:'Hablar',run:()=>{
          const seller=findNpc(servingSeller(object.seller,x,z));
          if(!seller||cur)return false;
          tgt=seller;act();return true;
        }}:null});
      return;
    }
    const access=object.interactBox||object.accessBox;
    const accessValid=access&&[access.x0,access.x1,access.z0,access.z1].every(Number.isFinite);
    const authoredPoint=object.interactionPoint||object.accessPoint;
    const point=authoredPoint&&Number.isFinite(authoredPoint.x)
      &&Number.isFinite(authoredPoint.z)
      ?{x:authoredPoint.x,y:Number.isFinite(authoredPoint.y)?authoredPoint.y:.7,z:authoredPoint.z}
      :accessValid
        ?{x:clamp(pl.x,Math.min(access.x0,access.x1),Math.max(access.x0,access.x1)),
          y:.7,z:clamp(pl.z,Math.min(access.z0,access.z1),Math.max(access.z0,access.z1))}
        :{x:clamp(pl.x,x-w/2,x+w/2),y:.7,z:clamp(pl.z,z-d/2,z+d/2)};
    add(object,kind,x,z,{point,radius:accessValid?Math.max(.45,Number(object.interactDist)||.6)+.18
      :1.35,
      priority:object.outdoor ? .05 : 0});
  };
  if(typeof WORLD_ITEMS!=='undefined')for(const item of WORLD_ITEMS.nearby(2)){
    add({groundItemId:item.id,id:item.id,n:ITEMS[item.itemId].n},'object',item.x,item.z,
      {id:item.id,label:'Recoger',priority:.45,radius:1.65,y:.15});
  }
  if(upFloor){
    const furniture=(upFloor.st||[]).concat(typeof HOME!=='undefined'?HOME.floorObjects(upFloor.id):[]);
    furniture.forEach(item=>{if(typeof SURFACE_SYS!=='undefined')SURFACE_SYS.ensureSurface(item,floorId);if(item&&item.o)addFurniture(item,'furniture')});
    (Array.isArray(upFloor.npcs)?upFloor.npcs:[]).forEach(npc=>
      add(npc,'npc',Number(npc.px!==undefined?npc.px:npc.x),Number(npc.pz!==undefined?npc.pz:npc.z),
        {radius:2.1,priority:.1}));
    addNearbyPlayers();
    addNearbyAnimals();
    addNearbyDailySituations();
    return result;
  }
  if(inBld&&inBld.int){
    (inBld.int.st||[]).forEach(item=>{if(typeof SURFACE_SYS!=='undefined')SURFACE_SYS.ensureSurface(item,floorId);if(item&&item.o)addFurniture(item,'furniture')});
    const people=new Set(inBld.int.npcs||[]);
    for(const group of [typeof NP==='undefined'?[]:NP,typeof AM==='undefined'?[]:AM,typeof PD==='undefined'?[]:PD]){
      for(const npc of group){
        if(!npc||npc.gone||npc.vis===0||npc.vis===false)continue;
        const explicitInside=(npc.interiorId&&npc.interiorId===inBld.int.id)||(npc.floorId&&npc.floorId===inBld.int.id)||(npc._shopRaidBId&&npc._shopRaidBId===inBld.int.id);
        const insideBounds=Math.abs((npc.px??npc.x)-inBld.x)<inBld.w/2&&Math.abs((npc.pz??npc.z)-inBld.z)<inBld.d/2;
        if(!explicitInside&&!insideBounds)continue;
        people.add(npc);
      }
    }
    for(const npc of people){
      if(npc.vis===0||npc.gone)continue;
      const x=npc.px??npc.x,z=npc.pz??npc.z;
      const desk=inBld.int.st?.find(s=>s.seller===npc.n&&Math.hypot(x-s.x,z-s.z)<2.6);
      const isRaider=!!npc._shopRaidBId;
      add(npc,'npc',x,z,{
        radius:isRaider?3.2:(desk?3.35:2.1),
        priority:isRaider?.85:.1,
        label:isRaider?'Detener':undefined
      });
    }
    addNearbyPlayers();
    addNearbyAnimals();
    addNearbyDailySituations();
    return result;
  }
  for(const shop of typeof ST!=='undefined'?ST:[]){
    if(!(shop.outdoor||shop.b&&shop.b.open>=.2))continue;
    const point={x:clamp(pl.x,shop.x-(shop.w||.8)/2,shop.x+(shop.w||.8)/2),y:.8,
      z:clamp(pl.z,shop.z-(shop.d||.8)/2,shop.z+(shop.d||.8)/2)};
    add(shop,'establishment',shop.x,shop.z,{point,radius:shop.outdoor?2.1:1.6,priority:.15});
  }
  for(const fixture of typeof UBOX!=='undefined'?UBOX:[]){
    if(inBld||buildingOccludesSegment(pl.x,pl.z,fixture.x,fixture.z))continue;
    add(fixture,'infrastructure',fixture.x,fixture.z,{radius:1.75,priority:.05});
  }
  for(const npc of typeof NP!=='undefined'?NP:[]){
    if(!npc.vis||buildingOccludesSegment(pl.x,pl.z,npc.px,npc.pz))continue;
    const building=bldAt(npc.px,npc.pz);
    if(building&&building.open<.2)continue;
    add(npc,'npc',npc.px,npc.pz,{radius:2.4,priority:.1});
  }
  for(const resident of typeof AM!=='undefined'?AM:[]){
    if(!resident.vis||buildingOccludesSegment(pl.x,pl.z,resident.x,resident.z))continue;
    const building=bldAt(resident.x,resident.z);
    if(building&&building.open<.2)continue;
    add(resident,'resident',resident.x,resident.z,{radius:2.2,priority:.05});
  }
  for(const object of typeof PD!=='undefined'?PD:[]){
    if(object.o&& !buildingOccludesSegment(pl.x,pl.z,object.x,object.z))
      addFurniture(object,'object');
  }
  addNearbyPlayers();
  addNearbyAnimals();
  addNearbyDailySituations();
  if(typeof CARIB!=='undefined'){const extra=CARIB.nearExtra();if(extra)add(extra,'world-action',extra.x,extra.z,{radius:2.4})}
  const addVehicles=(vehicles,parked)=>{
    for(const vehicle of vehicles||[]){
      if(parked?vehicle.st!=='parked':vehicle===riding)continue;
      for(const zone of vehicleSections(vehicle)){
        const target=contextualVehicleTarget(vehicle,zone.id,parked);
        const position={x:zone.x,y:zone.y||.7,z:zone.z};
        add(target,parked?'parked-vehicle':'vehicle',zone.x,zone.z,{
          id:`vehicle:${contextualId(vehicle,'source')}:${parked?'parked':'moving'}:${zone.id}`,
          name:`${target.n||'Vehículo'} · ${zone.label||zone.id}`,point:position,
          radius:1.65,priority:.05
        });
      }
    }
  };
  addVehicles(typeof VH!=='undefined'?VH:[],false);
  addVehicles(typeof TR!=='undefined'?TR:[],true);
  for(const building of typeof B!=='undefined'?B:[]){
    if(building.int){
      const side=building.int.entrySide||'north';
      const x=building.x+(side==='east'?building.w/2+.52:side==='west'?-building.w/2-.52:0);
      const z=building.z+(side==='north'?building.d/2+.52:side==='south'?-building.d/2-.52:0);
      if(bldClosed(building)){
        const doorKey=`door:${contextualId(building,'building')}`;
        let wrapper=contextualDoorTargets.get(building);
        if(!wrapper){wrapper={closedBld:building,n:`🔒 ${building.n} (Cerrado)`};contextualDoorTargets.set(building,wrapper)}
        add(wrapper,'door',x,z,{id:doorKey,name:wrapper.n,radius:2.3,priority:.12,
          point:{x,y:.8,z},interiorId:''});
      }else if(building.o){
        add(building,'building',x,z,{point:{x,y:.8,z},radius:2.2,priority:.05,
          interiorId:''});
      }
    }else if(building.o){
      const point={x:clamp(pl.x,building.x-building.w/2,building.x+building.w/2),
        y:.8,z:clamp(pl.z,building.z-building.d/2,building.z+building.d/2)};
      add(building,'building',building.x,building.z,{point,radius:2.2,priority:-.1,interiorId:''});
    }
  }
  const special=typeof CARIB!=='undefined'&&CARIB.SANDBOX&&CARIB.SANDBOX.active
    ||typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active
    ||typeof CARIB!=='undefined'&&CARIB.isRidingTransit()
    ||typeof MP_LOCAL!=='undefined'&&MP_LOCAL.isPassenger();
  if(special){
    const playerTarget={n:'Acción disponible'};
    add(playerTarget,'player-action',pl.x,pl.z,{id:'player:context-action',
      name:playerTarget.n,radius:2,priority:100,point:{x:pl.x,y:.6,z:pl.z}});
  }
  return result;
}
function contextualPlayerState(){
  const heading=Number.isFinite(pl.facingYaw)?pl.facingYaw:pl.fm==='b'?Math.PI:pl.fm==='s'?(pl.fx<0?-Math.PI/2:Math.PI/2):0;
  const modalOpen=!!(cur||document.body.classList.contains('dlg-open')
    ||document.body.classList.contains('deep-conversation'));
  return{player:{x:pl.x,y:0,z:pl.z,heading},queryRadius:7,
    interactionEnabled:!modalOpen&&!riding,
    floorId:upFloor&&upFloor.id||inBld&&inBld.int&&inBld.int.id||'exterior',
    interiorId:upFloor&&upFloor.id||inBld&&inBld.int&&inBld.int.id||'',
    territoryId:typeof WSD!=='undefined'&&typeof WSD.districtForPoint==='function'
      ?WSD.districtForPoint(pl.x,pl.z):undefined};
}
window.ISLA_LEGACY_INTERACTION={getCandidates:contextualWorldTargets,
  getContext:contextualPlayerState,
  isBlocked:(player,point)=>{
    if(upFloor){
      for(const wall of upFloor.walls||[]){
        const x0=Array.isArray(wall)?Math.min(wall[0],wall[2]):Math.min(wall.x0,wall.x1);
        const z0=Array.isArray(wall)?Math.min(wall[1],wall[3]):Math.min(wall.z0,wall.z1);
        const x1=Array.isArray(wall)?Math.max(wall[0],wall[2]):Math.max(wall.x0,wall.x1);
        const z1=Array.isArray(wall)?Math.max(wall[1],wall[3]):Math.max(wall.z0,wall.z1);
        const dx=point.x-player.x,dz=point.z-player.z;
        let enter=0,exit=1;
        for(const [origin,delta,min,max] of [[player.x,dx,x0,x1],[player.z,dz,z0,z1]]){
          if(Math.abs(delta)<1e-8){if(origin<min||origin>max){enter=2;break}}
          else{
            const a=(min-origin)/delta,b=(max-origin)/delta;
            enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
          }
        }
        if(enter<=exit&&exit>=.025&&enter<=.975)return true;
      }
      return false;
    }
    return buildingOccludesSegment(player.x,player.z,point.x,point.z);
  }};
const DOOR_OCC={},NAV_LOG=[];
function navPoints(b){if(!b||!b.int)return null;const side=b.int.entrySide||'north',x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;
  if(side==='south')return{approach:[b.x,z0-2.35],entry:[b.x,z0-.52],interior:[b.x,z0+1.15],exit:[b.x,z0-.58],street:[b.x,z0-2.25]};
  if(side==='east')return{approach:[x1+2.35,b.z],entry:[x1+.52,b.z],interior:[x1-1.15,b.z],exit:[x1+.58,b.z],street:[x1+2.25,b.z]};
  if(side==='west')return{approach:[x0-2.35,b.z],entry:[x0-.52,b.z],interior:[x0+1.15,b.z],exit:[x0-.58,b.z],street:[x0-2.25,b.z]};
  return{approach:[b.x,z1+2.35],entry:[b.x,z1+.52],interior:[b.x,z1-1.15],exit:[b.x,z1+.58],street:[b.x,z1+2.25]}}
function doorQueuePoint(b,o,inside){const pts=navPoints(b);if(inside)return pts.interior;const side=b.int.entrySide||'north',key=String(o.k||o.n||''),parity=key.split('').reduce((sum,char)=>sum+char.charCodeAt(0),0)%2,offset=(b.int.dw||1.8)/2+.7,sign=parity?1:-1;
  return side==='north'||side==='south'?[b.x+sign*offset,pts.approach[1]]:[pts.approach[0],b.z+sign*offset]}
function doorClaim(bId,o){const curO=DOOR_OCC[bId];if(curO&&curO.o!==o&&curO.until>tm)return false;DOOR_OCC[bId]={o,until:tm+1.6};return true}
function doorRelease(bId,o){const curO=DOOR_OCC[bId];if(curO&&curO.o===o)delete DOOR_OCC[bId]}
function logNav(o,reason,gx,gz){const p0=pp(o);NAV_LOG.unshift({t:+tm.toFixed(1),npc:o.n||'NPC',reason,x:+p0[0].toFixed(1),z:+p0[1].toFixed(1),dest:[+gx.toFixed(1),+gz.toFixed(1)]});if(NAV_LOG.length>50)NAV_LOG.length=50}
function abandonGoal(o,reason){if(!o||!o.L)return;const L=o.L,p0=pp(o);
  if(L.gl)logNav(o,reason||'abandon',L.gl.x,L.gl.z);
  const bIn=bldAt(p0[0],p0[1],.1);
  if(o.clerk){L.gl={x:o.hx,z:o.hz,act:'back'};if(o._nav){o._nav.navState='to_bld';o._nav.stuckT=0;o._nav.path=[]}return}
  if(bIn){const pts=navPoints(bIn);L.gl={x:pts.street[0],z:pts.street[1],act:'back'}}
  else{L.gl={x:clamp(o.hx+(Math.random()-.5)*4,-35,102),z:clamp(o.hz+(Math.random()-.5)*4,-108,35),act:'back'}}
  if(o._nav){o._nav.stuckT=0;o._nav.path=[];o._nav.planAt=NaN;o._nav.moveState='moving'}}
function vehBoxAt(x,z,pad){const ppad=pad||.35;
  for(const v of VH){if(v===riding||v.down)continue;const b=vehicleFootprint(v,v.x,v.z,ppad);if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return[b.x0,b.z0,b.x1,b.z1]}
  for(const v of TR){if(v.st!=='parked'&&v.v>.6)continue;const b=vehicleFootprint(v,v.x,v.z,ppad);if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return[b.x0,b.z0,b.x1,b.z1]}
  return null}
function segHit(x1,z1,x2,z2,ign,owner){const crowd=owner?NP.concat(AM,PD).filter(a=>a!==owner&&a.vis!==false&&!a.sleepTask&&!a.gone).map(a=>pp(a)):[],d=Math.hypot(x2-x1,z2-z1),n=Math.max(2,Math.min(12,Math.ceil(d/1.6)));
  for(let i=1;i<n;i++){const t=i/n,mx=x1+(x2-x1)*t,mz=z1+(z2-z1)*t;
    const h=FP.find(c=>c!==ign&&mx>c[0]-.42&&mx<c[2]+.42&&mz>c[1]-.42&&mz<c[3]+.42);if(h)return h;
    const vh=vehBoxAt(mx,mz,.2);if(vh)return vh;
    const agent=crowd.find(([ax,az])=>Math.abs(mx-ax)<.72&&Math.abs(mz-az)<.72);if(agent)return[agent[0]-.3,agent[1]-.3,agent[0]+.3,agent[1]+.3]}
  return null}
function ensureNav(o){if(!o._nav)o._nav={dest:[0,0],path:[],moveState:'idle',navState:'idle',goalAct:'',hist:[],lastHistT:0,stuckT:0,maxStuck:6,recovers:0};const nv=o._nav;if(!Number.isFinite(nv.maxStuck)||nv.maxStuck<5||nv.maxStuck>7)nv.maxStuck=6;return nv}
function npcYieldTarget(o,px,pz,gx,gz){
  const dx=gx-px,dz=gz-pz,len=Math.hypot(dx,dz);
  if(len<.5)return null;
  for(const other of NP.concat(AM)){
    if(other===o||other.vis===false||other.gone||other.sleepTask||(other.k||0)>=(o.k||0))continue;
    const [ox,oz]=pp(other),dist=Math.hypot(ox-px,oz-pz);
    if(dist<.35||dist>1.55)continue;
    if(((ox-px)*dx+(oz-pz)*dz)/len<.35)continue;
    const dest=other._nav&&other._nav.dest;
    if(!dest||((px-ox)*(dest[0]-ox)+(pz-oz)*(dest[1]-oz))<.2)continue;
    return [px-dz/len*1.1,pz+dx/len*1.1];
  }
  return null;
}
// Local routes use the same clearance as the walking collision solver.
function counterWaypoint(o,b,x,z,gx,gz){
  const nav=ensureNav(o),step=.24;
  const clear=(x,z)=>{
    if(Math.abs(x-b.x)>b.w/2-.36||Math.abs(z-b.z)>b.d/2-.36)return false;
    const q={x,z};
    col(q,.36,true);
    return Math.hypot(q.x-x,q.z-z)<.001;
  };
  let plan=nav.counterRoute;
  if(!plan||plan.gx!==gx||plan.gz!==gz||plan.until<tm){
    const queue=[{x,z,i:0,j:0}],visited=new Set(['0,0']);
    let end=null;
    for(let k=0;k<queue.length&&k<2500;k++){
      const p=queue[k];
      if(Math.hypot(p.x-gx,p.z-gz)<.24){end=p;break}
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const i=p.i+di,j=p.j+dj,key=i+','+j;
        if(visited.has(key))continue;
        visited.add(key);
        const a=x+i*step,c=z+j*step;
        if(clear(a,c))queue.push({x:a,z:c,i,j,prev:p});
      }
    }
    const path=[];
    for(let p=end;p?.prev;p=p.prev)path.push([p.x,p.z]);
    plan=nav.counterRoute={gx,gz,until:tm+(end?8:1),path};
  }
  // Skip intermediate cells only when the whole segment is clear.
  for(let i=0;i<plan.path.length;i++){
    const [a,c]=plan.path[i],n=Math.ceil(Math.hypot(a-x,c-z)/.12);
    if(n<=2)continue;
    let visible=true;
    for(let j=1;j<=n;j++)if(!clear(x+(a-x)*j/n,z+(c-z)*j/n)){visible=false;break}
    if(visible){plan.path.length=i+1;return [a,c]}
  }
  return [gx,gz];
}
function navStep(o,gx,gz,sp,dt){const p0=pp(o),px=p0[0],pz=p0[1],nv=ensureNav(o);
  if(!Number.isFinite(gx)||!Number.isFinite(gz)||!Number.isFinite(sp)||!Number.isFinite(dt)||dt<=0){o.mv=0;return}
  if(o.transitTrip&&o.transitTrip.phase==='waiting'&&Math.hypot(gx-px,gz-pz)<2.2){
    o.mv=0;o.bk=false;o.fm='f';nv.moveState='idle';nv.navState='idle';nv.stuckT=0;return;
  }
  if(!nv.dest||nv.dest[0]!==gx||nv.dest[1]!==gz||!Number.isFinite(nv.bestGoalDistance)||!Number.isFinite(nv.noProgressSince)){nv.dest=[gx,gz];nv.bestGoalDistance=Math.hypot(gx-px,gz-pz);nv.noProgressSince=tm}nv.goalAct=(o.L&&o.L.gl&&o.L.gl.act)||'';
  const bIn=bldAt(px,pz,.08),bGo=bldAt(gx,gz,-.05);
  const sameBldBorder=bIn&&!bGo&&(Math.hypot(gx-px,gz-pz)<=.4||bldAt(gx,gz,.08)===bIn);
  const effectiveBGo=sameBldBorder?bIn:bGo;
  const doorGoalId=bIn&&bIn!==effectiveBGo&&bIn.int?bIn.int.id:effectiveBGo&&bIn!==effectiveBGo&&effectiveBGo.int?effectiveBGo.int.id:null;
  if(nv.doorWaitFor&&nv.doorWaitFor!==doorGoalId){nv.doorWaitFor=null;nv.doorWaitInside=false}
  // 1. Puntos semánticos de establecimiento (aproximación, entrada, interior, salida, calle) + cola de puerta
  let tx=gx,tz=gz;
  if(bIn&&bIn!==effectiveBGo){
    const pts=navPoints(bIn),dw=bIn.int.dw||1.8,side=bIn.int.entrySide||'north';
    const aligned=side==='north'||side==='south'
      ?Math.abs(px-bIn.x)<Math.max(.42,dw/2-.5)
      :Math.abs(pz-bIn.z)<Math.max(.42,dw/2-.5);
    if(nv.doorWaitFor===bIn.int.id&&nv.doorWaitInside){
      if(doorClaim(bIn.int.id,o)){nv.doorWaitFor=null;nv.doorWaitInside=false;tx=pts.street[0];tz=pts.street[1];nv.navState='exiting'}
      else{const wait=doorQueuePoint(bIn,o,true);tx=wait[0];tz=wait[1];nv.navState='waiting_door'}
    }else if(!aligned){
      tx=pts.interior[0];tz=pts.interior[1];nv.navState='preparing_exit';
      if((nv.stuckT>1.5||(nv.recovers||0)>=3)&&typeof counterWaypoint==='function'){
        [tx,tz]=counterWaypoint(o,bIn,px,pz,pts.interior[0],pts.interior[1]);
      }
      if(nv.stuckT>3.2||(nv.recovers||0)>=8){
        tx=pts.street[0];tz=pts.street[1];nv.navState='exiting';nv.stuckT=0;nv.recovers=0;
      }
    }
    else if(!doorClaim(bIn.int.id,o)){nv.doorWaitFor=bIn.int.id;nv.doorWaitInside=true;const wait=doorQueuePoint(bIn,o,true);tx=wait[0];tz=wait[1];nv.navState='waiting_door'}
    else{tx=pts.street[0];tz=pts.street[1];nv.navState='exiting'}
  }else if(effectiveBGo&&bIn!==effectiveBGo){
    const bGo=effectiveBGo;
    const pts=navPoints(bGo),dw=bGo.int.dw||1.8,side=bGo.int.entrySide||'north',x1=bGo.x+bGo.w/2,z0=bGo.z-bGo.d/2,z1=bGo.z+bGo.d/2;
    if(bldClosed(bGo)){
      if(isShopOwner(o,bGo)){
        bGo.ownerPass=tm+5;
        if(!(o.sht>tm))shout(o,'Abriendo con llave...',1.8);
      }else{
        if(!(o.sht>tm))shout(o,'Está cerrado, vuelvo mañana.',2.2);
        if(o.L&&o.L.gl){abandonGoal(o,'closed');return}
        if(o.errand&&o.v){o.tg={x:o.v.x,z:o.v.z};o.cb=()=>{o.gone=1;o.v.out=0;departPk(o.v)};return}
        o.mv=0;o.fm='f';nv.moveState='idle';return
      }
    }
    const nearApp=Math.hypot(px-pts.approach[0],pz-pts.approach[1])<1.25;
    const lateralAligned=side==='north'||side==='south'
      ?Math.abs(px-bGo.x)<Math.max(.52,dw/2-.48)
      :Math.abs(pz-bGo.z)<Math.max(.52,dw/2-.48);
    const onApproach=side==='south'?pz<z0+.2&&pz>pts.approach[1]-.65
      :side==='east'?px>x1-.2&&px<pts.approach[0]+.65
      :side==='west'?px<bGo.x-bGo.w/2+.2&&px>pts.approach[0]-.65
      :pz>z1-.2&&pz<pts.approach[1]+.65;
    const aligned=lateralAligned&&onApproach;
    if(nv.doorWaitFor===bGo.int.id&&!nv.doorWaitInside){
      if(doorClaim(bGo.int.id,o)){
        nv.doorWaitFor=null;nv.doorWaitInside=false;
        if(aligned){tx=pts.interior[0];tz=pts.interior[1];nv.navState='entering'}
        else{tx=pts.entry[0];tz=pts.entry[1];nv.navState='to_bld'}
      }else{const wait=doorQueuePoint(bGo,o,false);tx=wait[0];tz=wait[1];nv.navState='waiting_door'}
    }else if(aligned){
      if(!doorClaim(bGo.int.id,o)){nv.doorWaitFor=bGo.int.id;nv.doorWaitInside=false;const wait=doorQueuePoint(bGo,o,false);tx=wait[0];tz=wait[1];nv.navState='waiting_door'}
      else{tx=pts.interior[0];tz=pts.interior[1];nv.navState='entering'}
    }else if(nearApp){tx=pts.entry[0];tz=pts.entry[1];nv.navState='to_bld'}
    else{tx=pts.approach[0];tz=pts.approach[1];nv.navState='to_bld'}
  }else if(bIn&&bIn===effectiveBGo){nv.navState='inside';doorRelease(bIn.int.id,o);
    if((o.clerk||o.L?.gl?.tx?.coverSeller)&&Math.hypot(gx-px,gz-pz)>.3){
      [tx,tz]=counterWaypoint(o,bIn,px,pz,gx,gz);
    }
  }
  else{nv.navState=Math.hypot(gx-px,gz-pz)>.4?'street':'idle'}
  // 2. Planificación de desvío alrededor de edificios y vehículos estacionados
  if(!bIn){
    const bInId=bIn&&bIn.int&&bIn.int.id||'',bGoId=bGo&&bGo.int&&bGo.int.id||'';
    const routeInterval=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.routeInterval(o):.18;
    const hasCommittedDetour=Number.isFinite(nv.planTargetX)&&Number.isFinite(nv.planTargetZ)
      &&Math.hypot(nv.planTargetX-tx,nv.planTargetZ-tz)>.45
      &&Math.hypot(nv.planTargetX-px,nv.planTargetZ-pz)>.55
      &&Math.abs(gx-nv.planGoalX)<=.35&&Math.abs(gz-nv.planGoalZ)<=.35
      &&nv.planBuildingIn===bInId&&nv.planBuildingGoal===bGoId&&nv.planNavState===nv.navState
      &&(nv.stuckT||0)<.8&&Number.isFinite(nv.planAt)&&(tm-nv.planAt)<2.5
      &&!segHit(px,pz,nv.planTargetX,nv.planTargetZ,null,o);
    const refreshPlan=!hasCommittedDetour&&(!Number.isFinite(nv.planAt)||tm-nv.planAt>=routeInterval||
      !Number.isFinite(nv.planInputX)||Math.abs(tx-nv.planInputX)>.35||Math.abs(tz-nv.planInputZ)>.35||
      Math.abs(gx-nv.planGoalX)>.35||Math.abs(gz-nv.planGoalZ)>.35||
      nv.planBuildingIn!==bInId||nv.planBuildingGoal!==bGoId||nv.planNavState!==nv.navState);
    if(refreshPlan){
      const inputX=tx,inputZ=tz;
      const targetInside=bGo&&tx>bGo.x-bGo.w/2&&tx<bGo.x+bGo.w/2&&tz>bGo.z-bGo.d/2&&tz<bGo.z+bGo.d/2;
      const ign=targetInside?FP.find(c=>c[0]===bGo.x-bGo.w/2&&c[1]===bGo.z-bGo.d/2):null;
      const hit=Math.hypot(tx-px,tz-pz)>1.1?segHit(px,pz,tx,tz,ign,o):null;
      if(hit){
        const inCrosswalk=typeof WSD!=='undefined'&&typeof WSD.roadAt==='function'&&WSD.roadAt(px,pz)
          &&typeof NPC_SPATIAL_MOBILITY!=='undefined'&&NPC_SPATIAL_MOBILITY.isInCrosswalk(px,pz);
        if(!inCrosswalk){
          const cands=[[hit[0]-1.3,hit[1]-1.3],[hit[2]+1.3,hit[1]-1.3],[hit[0]-1.3,hit[3]+1.4],[hit[2]+1.3,hit[3]+1.4],[px,hit[3]+1.45],[px,hit[1]-1.35],[hit[0]-1.35,pz],[hit[2]+1.35,pz]];
          const sideBias=(o.k||0)%2?1:-1;
          const prevDirX=Number.isFinite(nv.planTargetX)?nv.planTargetX-px:0;
          const prevDirZ=Number.isFinite(nv.planTargetZ)?nv.planTargetZ-pz:0;
          const prevLen=Math.hypot(prevDirX,prevDirZ);
          const avoidRoad=typeof WSD!=='undefined'&&typeof WSD.roadAt==='function'&&typeof NPC_SPATIAL_MOBILITY!=='undefined'
            &&!(o.drivingTrip&&o.drivingTrip.phase==='driving')&&!o.publicServiceAssignment;
          const onBadRoad=(wx,wz)=>avoidRoad&&WSD.roadAt(wx,wz)&&!NPC_SPATIAL_MOBILITY.isInCrosswalk(wx,wz);
          const ok=cands.filter(([wx,wz])=>Math.hypot(wx-px,wz-pz)>.7&&!onBadRoad(wx,wz)&&!FP.some(c=>wx>c[0]-.45&&wx<c[2]+.45&&wz>c[1]-.45&&wz<c[3]+.45)&&!vehBoxAt(wx,wz,.25)&&!segHit(px,pz,wx,wz,null,o))
            .map(([wx,wz])=>{
              let consistency=0;
              if(prevLen>.3){
                const cdx=wx-px,cdz=wz-pz,cl=Math.hypot(cdx,cdz)||1;
                const dot=(cdx*prevDirX+cdz*prevDirZ)/(cl*prevLen);
                if(dot>.35)consistency=-1.8;
                else if(dot<-.35)consistency=1.8;
              }
              return{wx,wz,sc:Math.hypot(wx-px,wz-pz)+Math.hypot(tx-wx,tz-wz)+(segHit(wx,wz,tx,tz,ign,o)?12:0)+consistency+(Math.sign(wx-(hit[0]+hit[2])/2)===sideBias?0:.25)};
            });
          if(ok.length){ok.sort((a,b)=>a.sc-b.sc);tx=ok[0].wx;tz=ok[0].wz;nv.path=[[tx,tz],[gx,gz]]}
        }else nv.path=[[tx,tz]];
      }else nv.path=[[tx,tz]];
      nv.planAt=tm;nv.planInputX=inputX;nv.planInputZ=inputZ;nv.planGoalX=gx;nv.planGoalZ=gz;
      nv.planBuildingIn=bInId;nv.planBuildingGoal=bGoId;nv.planNavState=nv.navState;
      nv.planTargetX=tx;nv.planTargetZ=tz;
    }else{tx=nv.planTargetX;tz=nv.planTargetZ}
  }
  if(!(nv.yieldUntil>tm)){
    const yieldPoint=npcYieldTarget(o,px,pz,gx,gz);
    if(yieldPoint){nv.yieldTarget=yieldPoint;nv.yieldUntil=tm+1.2;nv.planAt=NaN}
  }
  if(o._playerYieldUntil>tm&&o._playerYieldTarget){tx=o._playerYieldTarget[0];tz=o._playerYieldTarget[1];nv.navState='yielding'}
  else if(nv.yieldUntil>tm&&nv.yieldTarget){tx=nv.yieldTarget[0];tz=nv.yieldTarget[1];nv.navState='yielding'}
  const dx=tx-px,dz=tz-pz,d=Math.hypot(dx,dz);
  if(d>.22){
    const step=Math.min(d,sp*dt);let ux=dx/d,uz=dz/d;
    if(o._stT>tm){const sg=o._sid||1;ux=-uz*sg*.85+ux*.45;uz=(dx/d)*sg*.85+uz*.45;const rl=Math.hypot(ux,uz)||1;ux/=rl;uz/=rl;nv.moveState='recovering'}
    else nv.moveState='moving';
    const avoidRoadStep=typeof WSD!=='undefined'&&typeof WSD.roadAt==='function'&&typeof NPC_SPATIAL_MOBILITY!=='undefined'
      &&!(o.drivingTrip&&o.drivingTrip.phase==='driving')&&!o.publicServiceAssignment
      &&!(WSD.roadAt(px,pz)&&!NPC_SPATIAL_MOBILITY.isInCrosswalk(px,pz));
    const stepHitsRoad=pt=>avoidRoadStep&&WSD.roadAt(pt.x,pt.z)&&!NPC_SPATIAL_MOBILITY.isInCrosswalk(pt.x,pt.z);
    const q={x:px+ux*step,z:pz+uz*step};col(q,.36);
    const moved=stepHitsRoad(q)?0:Math.hypot(q.x-px,q.z-pz);
    if(moved<step*.32){
      if(stepHitsRoad(q)){q.x=px;q.z=pz}
      nv.moveState='blocked';
      const sg=o._stT>tm?(o._sid||1):((Math.abs(px-(bGo?bGo.x:gx))>.1&&px>(bGo?bGo.x:gx))?-1:1);
      const sx=-dz/d*sg,sz=dx/d*sg,q2={x:px+sx*step,z:pz+sz*step};col(q2,.36);
      const m2=stepHitsRoad(q2)?0:Math.hypot(q2.x-px,q2.z-pz);
      if(m2>moved){q.x=q2.x;q.z=q2.z;o._sid=sg;o._stT=tm+.8}
      else{const q3={x:px-sx*step,z:pz-sz*step};col(q3,.36);const m3=stepHitsRoad(q3)?0:Math.hypot(q3.x-px,q3.z-pz);if(m3>moved){q.x=q3.x;q.z=q3.z;o._sid=-sg;o._stT=tm+.8}
        else{const q4={x:px-ux*step*.8,z:pz-uz*step*.8};col(q4,.36);const m4=stepHitsRoad(q4)?0:Math.hypot(q4.x-px,q4.z-pz);if(m4>moved){q.x=q4.x;q.z=q4.z;o._sid=-sg;o._stT=tm+.9}}}
    }
    if(o.px!==undefined){o.px=q.x;o.pz=q.z}else{o.x=q.x;o.z=q.z}
    const vx=q.x-px,vz=q.z-pz;
    if(Math.abs(vx)>.005)o.fx=vx>0?1:-1;
    o.bk=vz<-.005&&Math.abs(vz)>Math.abs(vx)*.65;o.fm=o.bk?'b':(vz>.005&&Math.abs(vz)>Math.abs(vx)*.65)?'f':'s';o.mv=Math.hypot(vx,vz)>.005?1:0;if(!o.mv)nv.moveState='blocked';
    // 3. Historial de posiciones y detección real de bloqueo/estancamiento
    if(tm-nv.lastHistT>=.4){nv.lastHistT=tm;nv.hist.push([q.x,q.z]);if(nv.hist.length>6)nv.hist.shift()}
    const oldP=nv.hist.length>=3?nv.hist[0]:null;
    const prog=oldP?Math.hypot(q.x-oldP[0],q.z-oldP[1]):moved;
    const goalDistance=Math.hypot(gx-q.x,gz-q.z);
    if(goalDistance<nv.bestGoalDistance-.3){nv.bestGoalDistance=goalDistance;nv.noProgressSince=tm}
    const noGoalProgress=d>.5&&tm-nv.noProgressSince>8;
    if(moved<step*.25||(oldP&&prog<.22&&d>.5)||noGoalProgress){
      nv.stuckT+=dt;
      if(nv.stuckT>.9&&nv.stuckT<1.05){o._sid=(o._sid||1)*-1;o._stT=tm+.9;nv.planAt=NaN;nv.path.length=0;nv.recovers++}
      else if(nv.stuckT>=nv.maxStuck){
        logNav(o,'stuck_replan',gx,gz);
        nv.stuckT=0;nv.hist.length=0;nv.planAt=NaN;nv.path.length=0;
        nv.maxStuck=6;nv.recovers++;
        o._sid=(o._sid||1)*-1;o._stT=tm+1.2;
      }
    }else{nv.stuckT=Math.max(0,nv.stuckT-dt*1.5)}
  }else{
    o.mv=0;o.bk=false;o.fm='f';
    if(bIn&&(o.clerk||o.L?.gl?.tx?.coverSeller)){
      const desk=bIn.int.st?.find(s=>s.seller===(o.L?.gl?.tx?.coverSeller||o.n));
      if(desk){
        const dx=desk.x-px,dz=desk.z-pz;
        o.bk=dz<0&&Math.abs(dz)>=Math.abs(dx);
        o.fm=Math.abs(dx)>Math.abs(dz)?'s':o.bk?'b':'f';
        if(o.fm==='s')o.fx=Math.sign(dx);
      }
    }
    nv.moveState='idle';nv.stuckT=0;nv.bestGoalDistance=Math.hypot(gx-px,gz-pz);nv.noProgressSince=tm;if(bIn)doorRelease(bIn.int.id,o)}}
function schedNP(n,h){if(typeof CAST_SYS!=='undefined'&&!CAST_SYS.isAvailable(n.n))return{vis:0};if(typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.isRelieved(n.n))return{vis:0};if(typeof NPC_STREET_FOOD!=='undefined'){const shift=NPC_STREET_FOOD.schedule(n,h);if(shift)return shift}const ph=Math.floor(S.t/90)%2,i=n.idx;
if(i===0){if(h<6||h>=22)return{vis:0};if(h>=19.5)return{vis:1,x:-12.2,z:-5.8};return{vis:1,x:n.hx,z:n.hz,act:'counter'}}
if(i===1){
  if(h<6||h>=22)return{vis:0};
  if(h>=19)return{vis:1,x:-5.1,z:-14.6};
  return{vis:1,x:n.hx,z:n.hz,act:'hammer'};
}
if(i===2){if(h<10||h>=23.5)return{vis:0};if((S.d-1)%7===4&&h>=15&&S.debt>0&&S.paidW<20&&!S.friDone)return{vis:1,x:pl.x,z:pl.z,chase:1};if(h>=15&&h<16.2)return{vis:1,x:-13.2,z:-8.8,prot:1};if(h>=16.2&&h<17.4)return{vis:1,x:13,z:-22.8};return{vis:1,x:ph?11.5:7.8,z:-29.2}}
if(i===3){if(h<6||h>=21.5)return{vis:0};if(h<11)return{vis:1,x:4.5,z:6.4};if(h<16)return{vis:1,x:-6.8,z:-5.2};return{vis:1,x:7.2,z:-16.2}}
if(i===4){if(h<6||h>=21.5)return{vis:0};if(h<10.5)return{vis:1,x:-11.2,z:7.2,act:'laundry'};if(h<12.3)return{vis:1,x:-11.6,z:-9.1};if(h<17)return{vis:1,x:-13.2,z:15.2};return{vis:1,x:4.2,z:7.8}}
if(i===5){if(h<7||h>=22)return{vis:0};return{vis:1,x:h<13?-14.5:-8,z:h<13?-62:-81}}
if(i===6){if(h<8||h>=20)return{vis:0};return{vis:1,x:h<14?12:8,z:h<14?-82:-66}}
if(i===7){if(h<5.5||h>=21)return{vis:0};return{vis:1,x:h<13?85:62,z:h<13?-10:-9}}
if(i===8){if(h<9||h>=23)return{vis:0};return{vis:1,x:97,z:ph?-6:8}}
if(i===9){if(h<7||h>=22)return{vis:0};return{vis:1,x:h<17?60:68,z:h<17?-91.8:-79}}
if(i===10){if(h<8||h>=23)return{vis:0};return{vis:1,x:95.5,z:ph?-64:-82}}
return{vis:1,x:n.px,z:n.pz}}
function schedAM(a,h,i){
if(typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.isRelieved(a.n))return{vis:0};
if(a.L?.gl?.act==='service_garbage_ride')return{vis:0};
if(a.publicServiceTask?.type==='garbage')return{vis:1};
if(a.t==='dog')return{vis:1};if(typeof NPC_STREET_FOOD!=='undefined'){const shift=NPC_STREET_FOOD.schedule(a,h);if(shift)return shift}
if(a.bizEmp){a.say=S.biz&&S.biz.type&&S.biz.emp?'¡Aquí cuidando tu negocio, jefe!':'¿Quieres abrir tu propio negocio? ¡Aquí se alquila!';return{vis:h>=a.h0&&h<a.h1,x:a.hx,z:a.hz}}
if(a.clerk){const ok=a.h1>24?(h>=a.h0||h<(a.h1-24)):(h>=a.h0&&h<a.h1);return{vis:ok,x:a.hx,z:a.hz}}
if(i===0||i===1){if(h<6.5||h>=23)return{vis:0};if(h<10.5)return{vis:1,x:i===0?-12.2:-10.8,z:-6.1,sit:0};return{vis:1,x:a.hx,z:a.hz,sit:1}}
if(i===2||i===3){if(h<7||h>=21.5)return{vis:0};if(h>=8&&h<10.5)return{vis:1,x:i===2?-12.8:-12.2,z:i===2?-8.9:-21.1,sit:0};return{vis:1,x:a.hx,z:a.hz,sit:1}}
if(i===4){if(h<6||h>=20.5)return{vis:0};if(h>=12&&h<16)return{vis:1,x:-8.8,z:14.8};return{vis:1,x:a.hx,z:a.hz}}
if(i===7){return{vis:h>=8&&h<20,x:a.hx,z:a.hz}}
if(i===8||i===9){return{vis:h>=11.5||h<1,x:a.hx,z:a.hz}}
if(i===10){return{vis:h>=7.5&&h<22.5,x:a.hx,z:a.hz,sit:1}}
return{vis:h>=6&&h<21.5}}
function modelStaticCollisionRects(owner){if(!owner||typeof window.ISLA_MODEL_COLLISION_RECTS!=='function')return null;let key,bounds;if(owner.k){key=`furniture:${owner.k}`;bounds={x:owner.w,y:owner.h,z:owner.d}}else if(typeof owner.t==='number'){key=`prop:${owner.t}`;const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key];if(!model)return null;bounds=model.bounds}else if(owner.t){key=`landmark:${owner.t}`;const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[key];if(!model)return null;bounds=model.bounds}else{if(owner.int||owner.bg)return null;key=`building:${owner.sty}`;bounds={x:owner.w,y:owner.h,z:owner.d}}return window.ISLA_MODEL_COLLISION_RECTS(key,{x:owner.x,z:owner.z},bounds,{ax:'z',dir:1})}
function pushCircleOutOfRect(q,R,box){const nx=clamp(q.x,box.x0,box.x1),nz=clamp(q.z,box.z0,box.z1),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz);if(l<R){if(l>1e-4){q.x+=dx/l*(R-l);q.z+=dz/l*(R-l)}else{const dl=q.x-box.x0,dr=box.x1-q.x,dt=q.z-box.z0,db=box.z1-q.z,m=Math.min(dl,dr,dt,db);if(m===dl)q.x=box.x0-R;else if(m===dr)q.x=box.x1+R;else if(m===dt)q.z=box.z0-R;else q.z=box.z1+R}}}
function playerNpcCollision(q,R,prevX,prevZ){
  if(q!==pl||!Number.isFinite(prevX)||!Number.isFinite(prevZ))return;
  const dx=q.x-prevX,dz=q.z-prevZ,lenSq=dx*dx+dz*dz,len=Math.sqrt(lenSq);
  if(lenSq<1e-8)return;
  const minDistance=R+.36;
  for(const actor of NP.concat(AM)){
    if(!actor||actor.vis===false||actor.sleepTask||actor.gone)continue;
    const [ax,az]=pp(actor);
    if(!Number.isFinite(ax)||!Number.isFinite(az))continue;
    const t=((ax-prevX)*dx+(az-prevZ)*dz)/lenSq;
    const closestT=clamp(t,0,1),nearX=prevX+dx*closestT,nearZ=prevZ+dz*closestT;
    const nearDistance=Math.hypot(ax-nearX,az-nearZ);
    const startDistance=Math.hypot(ax-prevX,az-prevZ),endDistance=Math.hypot(ax-q.x,az-q.z);
    if(t>0&&t<1.15&&nearDistance<minDistance+.4&&endDistance<startDistance&&
      !(actor._playerYieldUntil>tm&&actor._playerYieldTarget)){
      const cross=dx*(az-prevZ)-dz*(ax-prevX);
      const side=cross>0?1:cross<0?-1:((actor.k||0)%2?1:-1);
      actor._playerYieldTarget=[ax-dz/len*side*1.1,az+dx/len*side*1.1];
      actor._playerYieldUntil=tm+1.25;
      if(actor._nav)actor._nav.planAt=NaN;
    }
    let awayX=q.x-ax,awayZ=q.z-az,distance=Math.hypot(awayX,awayZ);
    if(distance>=minDistance)continue;
    if(distance<1e-4){q.x-=dx/len*minDistance;q.z-=dz/len*minDistance;continue}
    const push=(minDistance-distance)/distance;
    q.x+=awayX*push;q.z+=awayZ*push;
  }
}
function getStaticCollisionGrid(){
  function unchanged(cache,record){
    const values=cache.snapshot;
    let i=0;
    function check(value){
      if(record){values[i++]=value;return true}
      return values[i++]===value;
    }
    for(const rect of CO){
      if(!check(rect[0])||!check(rect[1])||!check(rect[2])||!check(rect[3])||!check(rect.modelOwner))return false;
    }
    for(const list of [MOBJ,B,PR])for(const o of list){
      if(!check(o.x)||!check(o.z)||!check(o.w)||!check(o.d)||!check(o.h)||!check(o.rot)||
         !check(o.k)||!check(o.t)||!check(o.sty)||!check(o._collisionRect)||!check(o.int)||!check(o.bg))return false;
    }
    return true;
  }
  const models=window.ISLA_MODEL_DATA?.models;
  const time=typeof tm==='number'?tm:undefined;
  const palmList=typeof PALM!=='undefined'&&Array.isArray(PALM)?PALM:[];
  const poleList=typeof PO!=='undefined'&&Array.isArray(PO)?PO:[];
  const ambientSource=typeof window!=='undefined'?window.ISLA_AMBIENT_COLLIDERS:null;
  const ambientVersion=ambientSource&&typeof ambientSource.getVersion==='function'?ambientSource.getVersion():0;
  let grid=col.grid;
  if(!grid||time===undefined||grid.models!==models||
     grid.co!==CO||grid.count!==CO.length||grid.props!==PR.length||
     grid.objects!==MOBJ.length||grid.buildings!==B.length||
     grid.palms!==palmList.length||grid.poles!==poleList.length||
     grid.ambientVersion!==ambientVersion||(grid.time!==time&&!unchanged(grid,false))){
    grid=col.grid={time,models,co:CO,count:CO.length,props:PR.length,
      objects:MOBJ.length,buildings:B.length,palms:palmList.length,poles:poleList.length,
      ambientVersion,cells:new Map(),all:[],snapshot:[]};
    unchanged(grid,true);
    const add=box=>{
      const {x0,z0,x1,z1}=box;
      if(![x0,z0,x1,z1].every(Number.isFinite))return;
      const index=grid.all.push(box)-1;
      // Expand by one metre for the usual walking and bicycle radii.
      for(let x=Math.floor((x0-1)/8);x<=Math.floor((x1+1)/8);x++)
        for(let z=Math.floor((z0-1)/8);z<=Math.floor((z1+1)/8);z++){
          const key=x*65536+z;
          let cell=grid.cells.get(key);
          if(!cell)grid.cells.set(key,cell=[]);
          cell.push(index);
        }
    };
    const keys=Object.keys(models||{});
    const hasStatic=keys.some(key=>/^(building|furniture|landmark):/i.test(key));
    for(const rect of CO){
      const stair=rect.modelOwner;
      if(stair?.k==='stairs'&&!stair.rot){
        // Keep the last riser solid so walking up leads to the floor action.
        const back=stair.z>=(stair.b?.z??0)?rect[3]:rect[1];
        add({x0:rect[0],z0:back-.04,x1:rect[2],z1:back+.04});
        continue;
      }
      if(hasStatic&&rect.modelOwner&&modelStaticCollisionRects(rect.modelOwner))continue;
      add({x0:rect[0],z0:rect[1],x1:rect[2],z1:rect[3]});
    }
    if(hasStatic)for(const owner of MOBJ.concat(B)){
      if(owner.k==='stairs'&&!owner.rot)continue;
      if(owner._collisionRect)for(const box of modelStaticCollisionRects(owner)||[])add(box);
    }
    const hasPropModels=keys.some(key=>key.startsWith('prop:'));
    for(const owner of PR){
      const modelBoxes=hasPropModels?modelStaticCollisionRects(owner):null;
      if(modelBoxes&&modelBoxes.length){
        for(const box of modelBoxes)add(box);
      }else if(Number.isFinite(owner?.x)&&Number.isFinite(owner?.z)){
        const r=owner.t===6?.65:.34;
        add({x0:owner.x-r,z0:owner.z-r,x1:owner.x+r,z1:owner.z+r,kind:'prop'});
      }
    }
    for(let i=0;i<palmList.length;i++){
      const p=palmList[i];
      if(!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;
      add({x0:p[0]-.32,z0:p[1]-.32,x1:p[0]+.32,z1:p[1]+.32,kind:'palm'});
    }
    for(let i=0;i<poleList.length;i++){
      const p=poleList[i];
      if(!Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1]))continue;
      add({x0:p[0]-.22,z0:p[1]-.22,x1:p[0]+.22,z1:p[1]+.22,kind:'pole'});
    }
    if(ambientSource&&typeof ambientSource.getColliders==='function'){
      const ambientBoxes=ambientSource.getColliders();
      for(let i=0;i<ambientBoxes.length;i++)add(ambientBoxes[i]);
    }
  }
  grid.time=time;
  return grid;
}

function pushOBBOutOfRect(q,halfLen,halfWid,fx,fz,box){
  const rx=fz,rz=-fx;
  const extX=Math.abs(fx)*halfLen+Math.abs(rx)*halfWid;
  const extZ=Math.abs(fz)*halfLen+Math.abs(rz)*halfWid;
  if(q.x+extX<=box.x0||q.x-extX>=box.x1||q.z+extZ<=box.z0||q.z-extZ>=box.z1)return false;
  const bx=(box.x0+box.x1)*.5,bz=(box.z0+box.z1)*.5;
  const bhx=(box.x1-box.x0)*.5,bhz=(box.z1-box.z0)*.5;
  const dx=q.x-bx,dz=q.z-bz;
  let bestOverlap=Infinity,bestAx=0,bestAz=0,bestDist=0;
  // 1. Eje X del mundo
  let ov=extX+bhx-Math.abs(dx);
  if(ov<=0)return false;
  if(ov<bestOverlap){bestOverlap=ov;bestAx=1;bestAz=0;bestDist=dx}
  // 2. Eje Z del mundo
  ov=extZ+bhz-Math.abs(dz);
  if(ov<=0)return false;
  if(ov<bestOverlap){bestOverlap=ov;bestAx=0;bestAz=1;bestDist=dz}
  // 3. Eje frontal del vehículo (fx, fz)
  const dF=dx*fx+dz*fz;
  ov=halfLen+(Math.abs(fx)*bhx+Math.abs(fz)*bhz)-Math.abs(dF);
  if(ov<=0)return false;
  if(ov<bestOverlap){bestOverlap=ov;bestAx=fx;bestAz=fz;bestDist=dF}
  // 4. Eje lateral del vehículo (rx, rz)
  const dR=dx*rx+dz*rz;
  ov=halfWid+(Math.abs(rx)*bhx+Math.abs(rz)*bhz)-Math.abs(dR);
  if(ov<=0)return false;
  if(ov<bestOverlap){bestOverlap=ov;bestAx=rx;bestAz=rz;bestDist=dR}
  const sign=bestDist<0?-1:1;
  q.x+=bestAx*sign*bestOverlap;
  q.z+=bestAz*sign*bestOverlap;
  return true;
}

function colVehicleOBB(q,halfLen=.95,halfWid=.85,angle=0,skipVeh=false){
  const fx=Math.sin(angle),fz=Math.cos(angle);
  const rx=fz,rz=-fx;
  const extX=Math.abs(fx)*halfLen+Math.abs(rx)*halfWid;
  const extZ=Math.abs(fz)*halfLen+Math.abs(rz)*halfWid;
  const grid=getStaticCollisionGrid();
  const tested=new Set();
  for(let pass=0;pass<2;pass++){
    tested.clear();
    let moved=false;
    const cx0=Math.floor((q.x-extX-1)/8),cx1=Math.floor((q.x+extX+1)/8);
    const cz0=Math.floor((q.z-extZ-1)/8),cz1=Math.floor((q.z+extZ+1)/8);
    for(let cx=cx0;cx<=cx1;cx++){
      for(let cz=cz0;cz<=cz1;cz++){
        const cell=grid.cells.get(cx*65536+cz);
        if(!cell)continue;
        for(let k=0;k<cell.length;k++){
          const idx=cell[k];
          if(tested.has(idx))continue;
          tested.add(idx);
          if(pushOBBOutOfRect(q,halfLen,halfWid,fx,fz,grid.all[idx]))moved=true;
        }
      }
    }
    if(q===pl&&riding&&riding.t!=='bici'&&typeof PEDESTRIAN_ZONES!=='undefined'){
      const pad=riding.t==='car'?1.1:.7;
      for(const zone of PEDESTRIAN_ZONES){
        if(pushOBBOutOfRect(q,halfLen+pad,halfWid+pad,fx,fz,zone))moved=true;
      }
    }
    if(!skipVeh&&!q.veh){
      for(const v of VH){if(v===riding||v.down)continue;if(pushOBBOutOfRect(q,halfLen,halfWid,fx,fz,vehicleFootprint(v)))moved=true}
      for(const v of TR){if(pushOBBOutOfRect(q,halfLen,halfWid,fx,fz,vehicleFootprint(v)))moved=true}
      if(typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.getRdScenes==='function'){
        const rdList=DOMINICAN_LIFE.getRdScenes();
        for(let i=0;i<rdList.length;i++){
          const sc=rdList[i];
          if(sc.kind!=='platanera'&&sc.kind!=='broken_concho')continue;
          const hw=sc.ax==='x'?(sc.kind==='platanera'?2.25:1.9):(sc.kind==='platanera'?.95:.85);
          const hd=sc.ax==='x'?(sc.kind==='platanera'?.95:.85):(sc.kind==='platanera'?2.25:1.9);
          if(pushOBBOutOfRect(q,halfLen,halfWid,fx,fz,{x0:sc.x-hw,x1:sc.x+hw,z0:sc.z-hd,z1:sc.z+hd}))moved=true;
        }
      }
    }
    if(!moved)break;
  }
  playerNpcCollision(q,Math.max(halfWid,.5));
  const _pb=(typeof WORLD_EXP!=='undefined'&&WORLD_EXP&&WORLD_EXP.getPlayableBounds)?WORLD_EXP.getPlayableBounds():{x0:-136,x1:105.5,z0:-196,z1:124};
  q.x=clamp(q.x,_pb.x0+extX,_pb.x1-extX);
  q.z=clamp(q.z,_pb.z0+extZ,_pb.z1-extZ);
}

function col(q,R=.5,skipVeh,prevX,prevZ,bypassObstacles){if(!bypassObstacles){
  const grid=getStaticCollisionGrid();
  const key=Math.floor(q.x/8)*65536+Math.floor(q.z/8);
  const nearby=R<=1?grid.cells.get(key):null;
  let resume=R>1?0:grid.all.length;
  if(nearby)for(const i of nearby){
    const box=grid.all[i];
    if(q.x+R<=box.x0||q.x-R>=box.x1||q.z+R<=box.z0||q.z-R>=box.z1)continue;
    pushCircleOutOfRect(q,R,box);
    // A large correction can move us to another cell. Preserve collision order.
    if(Math.floor(q.x/8)*65536+Math.floor(q.z/8)!==key){resume=i+1;break}
  }
  for(let i=resume;i<grid.all.length;i++)pushCircleOutOfRect(q,R,grid.all[i]);
if(q===pl&&riding&&riding.t!=='bici'&&typeof PEDESTRIAN_ZONES!=='undefined'){
  const clearance=R+(riding.t==='car'?1.9:1.2);
  for(const zone of PEDESTRIAN_ZONES)pushCircleOutOfRect(q,clearance,zone);
}
if(!skipVeh&&!q.veh){
  for(const v of VH){if(v===riding||v.down)continue;const box=vehicleFootprint(v);
    if(q.x+R<=box.x0||q.x-R>=box.x1||q.z+R<=box.z0||q.z-R>=box.z1)continue;
    const nx=clamp(q.x,box.x0,box.x1),nz=clamp(q.z,box.z0,box.z1),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz);if(l<R){if(l>1e-4){q.x+=dx/l*(R-l);q.z+=dz/l*(R-l)}else q.z=box.z1+R}}
  for(const v of TR){const box=vehicleFootprint(v);
    if(q.x+R<=box.x0||q.x-R>=box.x1||q.z+R<=box.z0||q.z-R>=box.z1)continue;
    const nx=clamp(q.x,box.x0,box.x1),nz=clamp(q.z,box.z0,box.z1),dx=q.x-nx,dz=q.z-nz,l=Math.hypot(dx,dz);if(l<R){if(l>1e-4){q.x+=dx/l*(R-l);q.z+=dz/l*(R-l)}else q.z=box.z1+R}}
  if(typeof NOISE_EV!=='undefined'&&NOISE_EV&&NOISE_EV.car){
    const box=vehicleFootprint(NOISE_EV.car);
    if(!(q.x+R<=box.x0||q.x-R>=box.x1||q.z+R<=box.z0||q.z-R>=box.z1))pushCircleOutOfRect(q,R,box);
  }
  if(typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.getRdScenes==='function'){
    const rdList=DOMINICAN_LIFE.getRdScenes();
    for(let i=0;i<rdList.length;i++){
      const sc=rdList[i];
      if(sc.kind!=='platanera'&&sc.kind!=='broken_concho')continue;
      const hw=sc.ax==='x'?(sc.kind==='platanera'?2.25:1.9):(sc.kind==='platanera'?.95:.85);
      const hd=sc.ax==='x'?(sc.kind==='platanera'?.95:.85):(sc.kind==='platanera'?2.25:1.9);
      const box={x0:sc.x-hw,x1:sc.x+hw,z0:sc.z-hd,z1:sc.z+hd};
      if(q.x+R<=box.x0||q.x-R>=box.x1||q.z+R<=box.z0||q.z-R>=box.z1)continue;
      pushCircleOutOfRect(q,R,box);
    }
  }
}}
if(q===pl){for(const b of B){
  if(!b.int||!bldClosed(b))continue;
  const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;
  const dw=b.int.dw||1.9,side=b.int.entrySide||'north';
  let door;
  if(side==='south'){
    door={x0:b.x-dw/2,x1:b.x+dw/2,z0:z0-.22,z1:z0+.32};
  }else if(side==='east'){
    door={x0:x1-.32,x1:x1+.22,z0:b.z-dw/2,z1:b.z+dw/2};
  }else if(side==='west'){
    door={x0:x0-.22,x1:x0+.32,z0:b.z-dw/2,z1:b.z+dw/2};
  }else{
    door={x0:b.x-dw/2,x1:b.x+dw/2,z0:z1-.32,z1:z1+.22};
  }
  const fromX=Number.isFinite(prevX)?prevX:q.x,fromZ=Number.isFinite(prevZ)?prevZ:q.z;
  const entering=side==='south'?fromZ<z0+.12&&q.z>z0+.12
    :side==='east'?fromX>x1-.12&&q.x<x1-.12
    :side==='west'?fromX<x0+.12&&q.x>x0+.12
    :fromZ>z1-.12&&q.z<z1-.12;
  if(!entering)continue;
  const across=side==='south'||side==='north'?q.x:q.z,lo=side==='south'||side==='north'?door.x0:door.z0,hi=side==='south'||side==='north'?door.x1:door.z1;
  if(across>=lo-R&&across<=hi+R){if(side==='south')q.z=Math.min(q.z,z0-R);else if(side==='east')q.x=Math.max(q.x,x1+R);else if(side==='west')q.x=Math.min(q.x,x0-R);else q.z=Math.max(q.z,z1+R)}
}}
playerNpcCollision(q,R,prevX,prevZ);
const _pb=(typeof WORLD_EXP!=='undefined'&&WORLD_EXP&&WORLD_EXP.getPlayableBounds)?WORLD_EXP.getPlayableBounds():{x0:-136,x1:105.5,z0:-196,z1:124};
q.x=clamp(q.x,_pb.x0,_pb.x1);q.z=clamp(q.z,_pb.z0,_pb.z1)}

// En un submenú radial, Escape retrocede un nivel antes de cerrar la interacción.
addEventListener('keydown',e=>{
  if((e.key==='Escape'||e.key==='Backspace')&&cur&&dlgCat&&$('pie')&&!$('pie').hidden){
    e.preventDefault();e.stopImmediatePropagation();$('pieHub').click();
  }
},true);

