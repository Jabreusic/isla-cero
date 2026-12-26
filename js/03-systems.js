// ISLA CERO — 03: Salud, Policía, Empeño, Delitos, Red CERO, UBOX, Educación, Apuestas y Ayuntamiento
// ---------- Sistema Sanitario y Policial (Roleplay) ----------
function treatBotica(field,val,cost,txt){const c=p(cost);
  ensureMedical();
  if(field==='inj'&&val==='fractura')return 'Doña Milagros mira el brazo: «Una fractura necesita rayos X. Ve a Emergencias.»';
  if(field==='inj'&&!S.inj)return 'Doña Milagros te revisa: «No tienes lesiones que ella pueda tratar aquí.»';
  if(field==='ill'&&!S.ill)return 'Doña Milagros te toca la frente: «No tienes ningún padecimiento activo ahora.»';
  const trust=R('Doña Milagros')>=6||S.hon.g>=10;
  if(S.m>=c)S.m-=c;else if(!trust)return `Cuesta $${c}. Gánate la confianza del barrio o trae efectivo.`;
  else txt='No tienes efectivo, pero Doña Milagros te atiende igual: «Primero la salud, después cuadramos.» '+txt;
  if(field==='inj'){
    ['rasguno','hematoma','golpe'].forEach(k=>removeMedicalAilment(k));
    S.hp=Math.min(100,S.hp+30);
  }else{
    const targets={
      fiebre:['fiebre_tropical','gripe_tropical','tos_seca'],
      intox:['intoxicacion_alimentaria','intoxicacion_alcohol','deshidratacion'],
      ameba:['ameba','intoxicacion_alimentaria','deshidratacion']
    }[val]||[val];
    targets.forEach(k=>removeMedicalAilment(k));
    S.hp=Math.min(100,S.hp+22);S.e=Math.min(100,S.e+12);
  }
  S.medical.history.unshift({d:S.d||1,t:`Atendida en botica: ${val||field}`,source:'Doña Milagros'});
  S.medical.history=S.medical.history.slice(0,30);
  syncLegacyMedical();
  addR('Doña Milagros',3);H('g',1);adv(15);return txt}
function treatClinic(){const hasIns=S.ins>=S.d,base=hasIns?8:p(55+(BLK?15:0));
  ensureMedical();
  if(!Object.keys(S.medical.ailments).length&&S.hp>=95)return 'Dra. Salcedo: «Está sano. Pero igual le cobro $15 si quiere una constancia.»';
  if(typeof LIFE!=='undefined'){
    const slot=LIFE.reserveClinicSlot('Jugador','clinica',100-S.hp+(S.inj?25:0));
    if(!slot.ok)return `La clínica está llena. Tu turno figura en la cola (${slot.position}). Vuelve el próximo día.`;
  }
  if(S.medBill>=150&&S.m<base)return `Dra. Salcedo: «Tienes $${S.medBill} vencidos en Clínica Consorcio. Abona tu factura antes de abrir más crédito, o acude a la Botica de Doña Milagros.»`;
  let payNote='';if(S.m>=base){S.m-=base;payNote=`Pagaste $${base}.`}else{S.medBill+=base;payNote=`Sin efectivo: $${base} sumados a tu factura médica (total $${S.medBill}).`}
  const summary=medAilmentSummary();
  S.medical.ailments={};syncLegacyMedical();S.hp=100;S.e=Math.max(S.e,75);
  S.medical.history.unshift({d:S.d||1,t:`Tratamiento hospitalario: ${summary}`,source:'Clínica Consorcio Cero'});
  S.medical.history=S.medical.history.slice(0,30);
  adv(25);
  return `Clínica Consorcio Cero — Recibo:\n• Diagnóstico: ${summary}\n• Consulta + tratamiento certificado\n${BLK&&!hasIns?'• Recargo planta eléctrica de emergencia: +$15\n':''}${hasIns?'• Cobertura Seguro Médico Cero aplicada\n':''}${payNote}\nSales estabilizado al 100%.`}
function buyIns(){if(S.ins>=S.d)return `Tu Seguro Médico Cero ya cubre hasta el día ${S.ins}.`;if(S.m<45)return 'El Seguro Médico Cero semanal cuesta $45.';S.m-=45;S.ins=S.d+7;H('k',3);news('Contrataste Seguro Médico Consorcio Cero.');return `Seguro Médico activo hasta el día ${S.ins}. Emergencias y consultas a $8.`}
function payMedBill(){if(!S.medBill)return 'No debes nada a la Clínica.';const c=Math.min(S.m,S.medBill);if(c<=0)return 'No tienes efectivo para abonar.';S.m-=c;S.medBill-=c;H('k',2);return S.medBill?`Abonas $${c} a tu factura médica. Restan $${S.medBill}.`:'¡Factura médica saldada!'}
function buyLicense(k,cost,okTxt){if(S[k])return 'Ya tienes ese documento.';if(S.m<cost)return `Necesitas $${cost}.`;S.m-=cost;S[k]=1;H('p',3);H('m',2);news(`Tramitaste tu documentación oficial en Comisaría.`);return okTxt}
const DRV_Q=[
  {q:'1/3 · ¿Qué debes hacer ante un semáforo en rojo en Distrito Central o Costa Dorada?',opts:[['Detenerte antes del cruce (evitas fotomulta $30)',1],['Acelerar antes de que te vean',0],['Tocar bocina y cruzar',0]]},
  {q:'2/3 · ¿Cómo se determina el límite de velocidad?',opts:[['Según el tipo de vía y su señalización (por ejemplo, residencial o autopista)',1],['Es siempre 42 km/h en toda la isla',0],['No existe límite en Isla Cero',0]]},
  {q:'3/3 · ¿Qué documentos debes presentar en un retén AMET para pasar sin multa?',opts:[['Licencia de Conducir + papeles y seguro del vehículo',1],['Solo decir que conoces al Alcalde',0],['Un billete doblado siempre',0]]}
];
function drivingTestDlg(step,score){
  if(S.lic){show({n:'🚗 Dirección de Tránsito',o:()=>[]},'Ya posees tu Licencia de Conducir vigente (visible en la app Identidad).');return}
  if(step>=DRV_Q.length){
    if(score>=2){
      if(S.m<40){show({n:'🚗 Prueba Aprobada',o:()=>[]},`Aprobaste el examen de tránsito (${score}/3), pero necesitas $40 en efectivo para emitir la Licencia.`);return}
      const r=buyLicense('lic',40,`¡Aprobaste la prueba de conducción (${score}/3)! Licencia de Conducir emitida (-$40). Consúltala en tu app Identidad.`);
      show({n:'🚗 Licencia Emitida',o:()=>[]},r);return
    }
    show({n:'🚗 Prueba Reprobada',o:()=>[['Reintentar examen de tránsito',()=>{drivingTestDlg(0,0);return ''}]]},`Obtuviste ${score}/3. Necesitas al menos 2 respuestas correctas para aprobar la Licencia de Conducir.`);return
  }
  const it=DRV_Q[step];
  show({n:'🚗 Examen de Licencia · Tránsito',o:()=>it.opts.map(([lb,ok])=>[lb,()=>{drivingTestDlg(step+1,score+ok);return ''}])},`Costo de emisión al aprobar: $40 (tienes $${S.m}).\n\n${it.q}`)}
function sellLegal(id,price,place){const i=S.inv.indexOf(id);if(i<0)return 'No llevas esa mercancía.';S.inv.splice(i,1);S.m=Math.round(((Number(S.m)||0)+price)*100)/100;if(typeof syncCashState==='function')syncCashState();H('m',3);H('g',2);if(typeof save==='function')save();return `Vendiste ${ITEMS[id].n} legalmente en ${place} por +$${price}.`}
function sellInventoryItem(id,price,place,buyerNpc,isIllicit){
  const i=S.inv.indexOf(id);
  if(i<0)return 'Ya no llevas ese objeto en tu inventario.';
  const pay=Math.max(0,Math.round((Number(price)||0)*100)/100);
  if(pay<=0)return 'Precio inválido.';
  const it=ITEMS[id]||{n:id};
  S.inv.splice(i,1);
  if(S.weapon===id&&!S.inv.includes(id))S.weapon='';
  S.m=Math.round(((Number(S.m)||0)+pay)*100)/100;
  if(typeof syncCashState==='function')syncCashState();
  const illicitSale=!!(isIllicit||(it&&it.ill));
  if(illicitSale&&typeof markIllicitCash==='function')markIllicitCash(pay,`Venta ilícita de ${it.n} en ${place}`);
  if(buyerNpc&&typeof addR==='function')addR(buyerNpc,illicitSale?3:1);
  if(illicitSale)H('c',2);else H('m',1);
  if(typeof save==='function')save();
  return `💰 Vendiste ${it.n} en ${place} por +$${pay}${illicitSale?' (efectivo ilícito)':''}.`;
}
function shopAcceptsItem(shopKind,id,it){
  if(!it||it.ill||it.food||it.medicine||it.ing||it.vice||it.container)return false;
  if(shopKind==='reciclaje')return !!(it.part||it.tool||it.weap||id==='pilas'||id==='paraguas'||id==='ganzua'||id==='powerbank');
  if(shopKind==='ferreteria')return !!(it.part||it.tool||id==='candado'||id==='linterna'||id==='paraguas'||id==='cinta_aislante');
  if(shopKind==='tech')return ['laptop','powerbank','multimetro','soldador','usb','cable_cobre','bateria_celda','pilas','linterna'].includes(id);
  if(shopKind==='taller')return ['chatarra','tubo_metal','cable_cobre','bateria_celda','bidon','aceite','parche','llave_inglesa','destornillador','alicate'].includes(id);
  return false;
}
function shopSellOptions(shopKind,place,buyerNpc){
  const counts=new Map();
  (S.inv||[]).forEach(id=>{
    const it=ITEMS[id];
    if(shopAcceptsItem(shopKind,id,it))counts.set(id,(counts.get(id)||0)+1);
  });
  const basePct=shopKind==='reciclaje'?.8:.65;
  const permBonus=S.perm?.1:0;
  return Array.from(counts.entries()).map(([id,qty])=>{
    const it=ITEMS[id];
    const mult=shopKind==='reciclaje'&&!it.part?.55:basePct;
    const pr=Math.max(1,Math.round((it.val||it.c)*(mult+permBonus)));
    return [`💰 Vender ${it.n}${qty>1?` (x${qty})`:''} (+$${pr})`,()=>sellInventoryItem(id,pr,place,buyerNpc,false)];
  });
}
function turnInLoot(){const idx=S.inv.findIndex(id=>ITEMS[id]&&ITEMS[id].ill);if(idx<0)return 'No llevas objetos robados para entregar.';const id=S.inv.splice(idx,1)[0];S.m+=20;H('p',5);H('g',4);news('Un ciudadano devolvió un objeto robado en Comisaría.');return `Entregas ${ITEMS[id].n} a objetos perdidos. Recompensa cívica +$20 (+5 Policía, +4 Barrio).`}
function pawnTier(){return (S.hon.c>=25||R('El Gato, empeñero')>=22)?3:(S.hon.c>=10||R('El Gato, empeñero')>=10)?2:1}
function pawnDlg(){const t=pawnTier(),pct=[0,.55,.75,.95][t],tName=['','Novato (55%)','Conocido (75%)','Socio VIP (95%)'][t];
  const illItems=S.inv.map((id,i)=>({id,i,it:ITEMS[id]})).filter(x=>x.it&&x.it.ill);
  const legalCounts=new Map();
  S.inv.forEach(id=>{
    const it=ITEMS[id];
    if(it&&!it.ill&&!it.food&&!it.medicine&&!it.ing&&!it.vice&&!it.container)legalCounts.set(id,(legalCounts.get(id)||0)+1);
  });
  const o={n:'🐈 Empeño El Gato',o:()=>{const ops=[];
    illItems.forEach(({id,it})=>{const req=it.tier||1,pr=Math.round((it.val||it.c)*pct);
      if(t>=req)ops.push([`💰 Vender ${it.n} (+$${pr})`,()=>{const res=sellInventoryItem(id,pr,'Empeño El Gato','El Gato, empeñero',true);toast(res);pawnDlg();return ''}]);
      else ops.push([`🔒 ${it.n} (requiere Nivel ${req} en Empeño)`,()=>`El Gato niega: «Esa pieza es muy caliente (${it.n}). Sube tu reputación Calle a ${req===2?10:25} primero.»`])});
    legalCounts.forEach((qty,id)=>{
      const it=ITEMS[id],pr=Math.max(1,Math.round((it.val||it.c)*Math.min(.8,pct)));
      ops.push([`💰 Vender ${it.n}${qty>1?` (x${qty})`:''} (+$${pr})`,()=>{const res=sellInventoryItem(id,pr,'Empeño El Gato','El Gato, empeñero',false);toast(res);pawnDlg();return ''}]);
    });
    if(S.bag!=='peq'&&S.bag!=='grande')ops.push(['🎒 Comprar Mochila urbana $45 (8 esp / 14kg)',()=>{if(S.m<45)return 'No tienes $45.';S.m-=45;S.bag='peq';return 'Equipas la Mochila urbana (8 espacios / 14 kg).'}]);
    if(S.bag!=='grande')ops.push(['🎒 Comprar Mochila XL $110 (12 esp / 24kg)',()=>{if(S.m<110)return 'No tienes $110.';S.m-=110;S.bag='grande';return 'Equipas la Mochila de carga XL (12 espacios / 24 kg).'}]);
    if(ITEMS.chatarra)ops.push([`🔩 Comprar Chatarra metálica $${p(ITEMS.chatarra.c)}`,()=>buyItem('chatarra')]);
    if(ITEMS.cable_cobre)ops.push([`🔌 Comprar Cable de cobre $${p(ITEMS.cable_cobre.c)}`,()=>buyItem('cable_cobre')]);
    if(typeof marketSuppliesDlg==='function')ops.push(['🔩 Catálogo de Piezas de Crafteo y Chatarra',()=>{marketSuppliesDlg('parts');return ''}]);
    if(typeof dismantleDlg==='function')ops.push(['♻️ Desarmar objetos en chatarra / piezas',()=>{dismantleDlg(pawnDlg);return ''}]);
    ops.push([`🎭 Comprar Pañuelo / Pasamontañas $${p(20)}`,()=>buyItem('pasamontanas')]);
    ops.push([`🔧 Comprar Destornillador aislado $${p(18)}`,()=>buyItem('destornillador')]);
    ops.push([`⚡ Comprar Alicate electricista $${p(28)}`,()=>buyItem('alicate')]);
    ops.push([`🔋 Comprar Cargador portátil (Powerbank) $${p(38)}`,()=>buyItem('powerbank')]);
    if(t>=2)ops.push([`🔓 Comprar Ganzúa $${p(35)}`,()=>buyItem('ganzua')]);
    if(t>=3)ops.push([`💻 Comprar USB Hackeador Cero-OS $${p(65)}`,()=>buyItem('usb')]);
    return ops}};
  showStorefront('Casa de Empeño El Gato',`Nivel ${t} · ${Math.round(pct*100)}% del valor · Calle ${Math.round(S.hon.c)}. Compra equipo/chatarra y vende artículos legales o de calle.`,o.o())}
const CAM_IDS=['banco','consorcio','cafe','hotel','clinica','comisaria','gas2','casino','ayuntamiento'];
function camActive(bId){const ub=UBOX.find(u=>u.bId===bId),dynCam=!!(S.eco&&S.eco.bizSec&&S.eco.bizSec[bId]&&S.eco.bizSec[bId].cam),bizRec=S.bizEco&&S.bizEco.businesses?Object.values(S.bizEco.businesses).find(b=>b&&(b.bId===bId||b.id===bId)):null,bizCam=!!(bizRec&&((bizRec.equipment&&bizRec.equipment.camaras)||(Array.isArray(bizRec.expansions)&&bizRec.expansions.includes('sistema_seguridad')))),bizInv=!!(bizRec&&((bizRec.equipment&&bizRec.equipment.inversor_biz)||(Array.isArray(bizRec.expansions)&&bizRec.expansions.includes('respaldo_inversor'))));return (CAM_IDS.includes(bId)||dynCam||bizCam)&&(!BLK||bizInv)&&tm>=camOff&&!(ub&&ub.cutUntil>tm)}
function robberyWitnesses(incident){
  if(typeof AM==='undefined'||typeof NP==='undefined')return[];
  const now=(S.d||1)*1440+(S.t||0),until=now+90;
  const place=incident.placeName||'un cajero automático';
  const shoplifting=incident.theftKind==='sigilo';
  const witnesses=NP.concat(AM).filter(o=>o&&o.vis&&o.t!=='dog'&&o.L&&
    (!Array.isArray(incident.witnessNames)||incident.witnessNames.includes(o.n))&&
    Math.hypot(pp(o)[0]-incident.x,pp(o)[1]-incident.z)<=11);
  for(const o of witnesses){
    const staff=o.n===incident.sellerName;
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(o.n,o):null;
    if(mind){
      mind.crimeFear=Math.max(mind.crimeFear||0,staff?90:65);
      mind.crimeFearDay=S.d;
      mind.crimeFearUntil=until;
      mind.lastRobbery={day:S.d,masked:!!S.mask,placeId:incident.placeId||'',placeName:place,loot:incident.loot||0};
      NPC_MIND.recordPlayerAction(o.n,o,{action:shoplifting?'hurto_local':'asalto_local',effect:'damage',target:o.n,
        direct:staff,witnessed:true,cameraRelevant:incident.cameraOn,
        detail:`Presencié ${shoplifting?'el hurto en':'el asalto a'} ${place} y ${S.mask?'solo vi a alguien con el rostro cubierto':'vi al agresor'}.`,amount:incident.loot||0});
    }
    if(typeof LIFE!=='undefined'){
      LIFE.addMemory(shoplifting?'hurto_local':'asalto_local',S.mask?[o.n]:[o.n,'Jugador'],`${o.n} presenció ${shoplifting?'el hurto en':'el asalto a'} ${place}.`,5,-85,[o.n]);
      if(!S.mask&&typeof LIFE.adjustRel==='function')LIFE.adjustRel(o.n,'Jugador',{trust:staff?-25:-15,aff:-12});
    }
    o.crimeFearUntil=until;
    const p=pp(o),awayX=p[0]>=incident.x?1:-1,awayZ=p[1]>=incident.z?1:-1;
    o.crimeSafeX=Math.max(-100,Math.min(130,p[0]+awayX*8));
    o.crimeSafeZ=Math.max(-165,Math.min(125,p[1]+awayZ*9));
    o.sp=Math.max(o.sp||1.4,2.8);
    if(typeof goal==='function')goal(o,o.crimeSafeX,o.crimeSafeZ,'flee_robbery');
    if(typeof anm==='function')anm(o,'panic',4);
    if(typeof shout==='function')shout(o,shoplifting?`¡Están robando en ${place}! ¡Llamen a la policía!`:staff?`¡Atraco en ${place}! ¡Llamen a la policía!`:'¡Corran, están asaltando! ¡Policía!',3);
  }
  S.robberyIncidents=S.robberyIncidents||[];
  S.robberyIncidents.push({day:S.d,until,x:incident.x,z:incident.z,placeId:incident.placeId||'',placeName:place,
    masked:!!S.mask,witnesses:witnesses.map(o=>o.n),cameraOn:!!incident.cameraOn,loot:incident.loot||0});
  S.robberyIncidents=S.robberyIncidents.slice(-8);
  return witnesses;
}
function bankRobberyWitnesses(incident){return robberyWitnesses({...incident,placeId:'banco',placeName:'Banco de Cero',sellerName:'Rubén, cajero'})}
function bankWitnessTick(){
  if(typeof AM==='undefined'||typeof NP==='undefined')return;
  if(S.bankIncident){S.robberyIncidents=S.robberyIncidents||[];S.robberyIncidents.push({...S.bankIncident,x:15,z:-89});S.bankIncident=null}
  if(!S.robberyIncidents?.length)return;
  const now=(S.d||1)*1440+(S.t||0),people=NP.concat(AM);
  for(const incident of S.robberyIncidents){
    for(const name of incident.witnesses||[]){
      const o=people.find(n=>n.n===name);
      if(!o||!o.L)continue;
      const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(o.n,o):null;
      const until=Number(mind?.crimeFearUntil||mind?.bankFearUntil||o.crimeFearUntil||o.bankFearUntil||0);
      if(!until)continue;
      if(now>=until){
        o.crimeFearUntil=0;o.bankFearUntil=0;
        if(mind){mind.crimeFearUntil=0;mind.bankFearUntil=0;mind.crimeFear=Math.max(20,Math.round((mind.crimeFear||mind.bankFear||0)*.5))}
        if(['flee_robbery','flee_bank'].includes(o.L.gl?.act)&&typeof done==='function')done(o);
        o.sp=o.clerk?1.55:1.4;
        continue;
      }
      o.crimeFearUntil=until;
      if(o.vis&&!['flee_robbery','flee_bank'].includes(o.L.gl?.act)&&typeof goal==='function')
        goal(o,o.crimeSafeX||o.bankSafeX||(incident.x||15)+8,o.crimeSafeZ||o.bankSafeZ||(incident.z??-89)+9,'flee_robbery');
    }
  }
  S.robberyIncidents=S.robberyIncidents.filter(incident=>now<incident.until);
}
function bankFearDaily(){
  for(const mind of Object.values(S.npcMind?.agents||{})){
    if(!mind.crimeFear&&!mind.bankFear)continue;
    const elapsed=Math.max(0,(S.d||1)-(mind.crimeFearDay||mind.bankFearDay||mind.lastRobbery?.day||mind.bankRobberyDay||S.d));
    if(elapsed){mind.crimeFear=Math.max(0,(mind.crimeFear||mind.bankFear||0)-elapsed*8);mind.crimeFearDay=S.d}
  }
}
function pickpocket(n){if(S.e<10)return 'Estás demasiado cansado para meter la mano sin temblar.';
  if(!n.pkt||(n.pkt.cash<=0&&!n.pkt.items.length))return `Tanteas con disimulo: ${n.n} ya no lleva nada de valor en los bolsillos.`;
  S.e=Math.max(0,S.e-8);const d=distAt(pl.x,pl.z);
  const ch=clamp(.58+(S.mask?.08:0)+(S.hon.c>=15?.08:0)-(d==='ciudad'?.1:0),.25,.88);
  if(Math.random()<ch){
    if(n.pkt.items.length&&Math.random()<.65){const itId=n.pkt.items[0],err=addItem(itId);if(!err){n.pkt.items.shift();H('c',3);H('g',-2);if(typeof NPC_MIND!=='undefined')NPC_MIND.recordPlayerAction(n.n,n,{action:'bolsilleo',effect:'harm',witnessed:false,direct:false,cameraRelevant:false,detail:`No vi cómo me sacaron ${ITEMS[itId].n} del bolsillo.`});return `¡Limpieza total! Le sacaste ${ITEMS[itId].n} del bolsillo a ${n.n} sin que lo note.`}}
    if(n.pkt.cash>0){const got=Math.min(n.pkt.cash,Math.max(8,Math.round(n.pkt.cash*(.35+Math.random()*.45))));n.pkt.cash-=got;S.m+=got;if(typeof markIllicitCash==='function')markIllicitCash(got,`Bolsilleo a ${n.n}`);H('c',3);H('g',-2);if(typeof NPC_MIND!=='undefined')NPC_MIND.recordPlayerAction(n.n,n,{action:'bolsilleo',effect:'harm',witnessed:false,direct:false,cameraRelevant:false,detail:`Me sacaron $${got} del bolsillo sin que me diera cuenta.`});return `¡Mano de seda! Le sacaste $${got} del bolsillo a ${n.n} sin levantar sospechas.`}
    return 'Tienes los bolsillos o la mochila al tope: no pudiste llevarte el objeto.'}
  shout(n,'¡LADRÓN! ¡Me metió la mano al bolsillo!',3);anm(n,'argue',3);if(!S.mask)addR(n.n,-20);H('g',-6);H('c',1);
  if(typeof NPC_MIND!=='undefined')NPC_MIND.recordPlayerAction(n.n,n,{action:'bolsilleo',effect:'damage',witnessed:true,direct:true,cameraRelevant:false,detail:S.mask?'Me sorprendieron intentándome sacar el bolsillo, pero no vi bien el rostro.':'Me atraparon claramente intentando sacarme el bolsillo.',amount:1});
  if(!S.mask){addCrime(1,'Intento de bolsilleo',40,d!=='barrio');return `¡${n.n} te atrapó la mano! Grita a todo pulmón y te vio la cara.`}
  addCrime(1,'Sospechoso enmascarado',25,false,!!S.mask);return `¡${n.n} te descubrió y gritó, pero tu máscara ocultó tu rostro! Aléjate rápido.`}
function scamNpc(n){if(S.e<12)return 'Necesitas energía para montar el cuento.';
  if(n._scamD===S.d)return `${n.n} ya desconfía de ti hoy.`;
  const npcCash=Math.max(0,Math.floor(Number(n.pkt&&n.pkt.cash)||0));
  if(npcCash<=0)return `${n.n} se revisa los bolsillos vacíos: no lleva efectivo encima para estafarle.`;
  n._scamD=S.d;S.e=Math.max(0,S.e-10);adv(15);const d=distAt(pl.x,pl.z);
  const ch=clamp(.52+(S.outfit===2?.15:0)+(S.hon.c>=12?.08:0)-(S.y<30?.2:0),.2,.88);
  if(Math.random()<ch){const target=Math.round(28+Math.random()*35);const got=Math.min(npcCash,Math.max(1,target));if(n.pkt)n.pkt.cash=Math.max(0,npcCash-got);S.m=Math.round(((Number(S.m)||0)+got)*100)/100;if(typeof markIllicitCash==='function')markIllicitCash(got,`Estafa a ${n.n}`);H('c',4);H('g',-3);if(!S.mask)addR(n.n,-10);news(`Circula una nueva estafa callejera en ${DINFO[d].n}.`);return `¡Cayó redondo! Le vendiste un «pase VIP del Consorcio» falso a ${n.n} por +$${got}${S.outfit===2?' (tu ropa elegante ayudó)':''}.`}
  shout(n,'¡Eso es una estafa! ¡Llamen a la policía!',3);anm(n,'argue',3);if(!S.mask)addR(n.n,-18);H('g',-5);
  addCrime(1,'Estafa callejera',50,d!=='barrio',!!S.mask);return `${n.n} olió la mentira al instante y armó escándalo.`}
function stealShop(bId,itemId,nm){if(S.e<10)return 'Estás agotado para hurtar en sigilo.';
  const liveBiz=typeof BIZ_ECO!=='undefined'&&typeof CRIM!=='undefined'?Object.values(BIZ_ECO.ensure().businesses).find(b=>b.bId===bId):null;
  if(liveBiz)return CRIM.playerBusinessTheft(liveBiz.id,'vitrina','sigilo').msg;
  const it=ITEMS[itemId];if(!it)return 'Objeto inválido.';
  if(S.inv.length>=invCap())return `Sin espacio en bolsillos/mochila (${S.inv.length}/${invCap()}).`;
  if(invW()+it.w>maxW()+1e-6)return `Demasiado peso (${invW().toFixed(1)}/${maxW()}kg). Consigue una mochila más grande.`;
  S.e=Math.max(0,S.e-10);const cam=camActive(bId),hasG=S.inv.includes('ganzua');
  const ch=clamp((cam?(S.mask?.58:.22):.74)+(hasG?.15:0),.15,.92);
  if(Math.random()<ch){addItem(itemId);H('c',4);H('m',-4);
    if(typeof ECO!=='undefined')ECO.onShopCrime(bId,nm,'steal',cam,false);
    if(cam&&!S.mask){addCrime(1,`Hurto captado por cámara en ${nm}`,55,true);return `Te llevaste ${it.n}, pero la cámara de ${nm} grabó tu cara. ¡Cambia de ropa o escóndete!`}
    return `¡Hurto limpio en ${nm}! Guardaste ${it.n} (${cam?'tu máscara tapó tu cara en cámara':BLK?'apagón a favor':tm<camOff?'cámaras hackeadas':'sin cámaras'}).`}
  if(typeof ECO!=='undefined')ECO.onShopCrime(bId,nm,'steal',cam,true);
  H('m',-8);H('g',-4);addCrime(2,`Hurto frustrado en ${nm}`,65,!S.mask||cam,!!S.mask);
  return `¡Te cacharon metiendo ${it.n} en la bolsa en ${nm}! ${cam&&!S.mask?'Las cámaras te grabaron de frente.':S.mask?'Al menos llevabas el rostro cubierto.':'Sal rápido antes de que llegue la patrulla.'}`}
function robShop(bId,nm,maxC){if(S.e<18)return 'Estás demasiado cansado para un asalto.';
  const liveBiz=typeof BIZ_ECO!=='undefined'&&typeof CRIM!=='undefined'?Object.values(BIZ_ECO.ensure().businesses).find(b=>b.bId===bId):null;
  if(liveBiz)return CRIM.playerBusinessTheft(liveBiz.id,'mostrador','asalto').msg;
  if(S.st['rob_'+bId]===S.d)return `Ya golpeaste ${nm} hoy. La caja está vacía y la zona caliente.`;
  if(bId==='banco'&&!S.inv.includes('ganzua')&&!S.inv.includes('usb'))return 'El Banco de Cero tiene bóveda blindada: necesitas una Ganzúa o un USB Hackeador Cero-OS (Empeño El Gato).';
  S.st['rob_'+bId]=S.d;S.e=Math.max(0,S.e-18);adv(15);
  const cam=camActive(bId),bs=typeof ECO!=='undefined'?ECO.biz(bId):null,capM=bs?bs.cashCap:1,loot=Math.round(maxC*capM*(.65+Math.random()*.35));
  S.m+=loot;if(typeof markIllicitCash==='function')markIllicitCash(loot,`Asalto a ${nm}`);H('c',8);H('g',-8);H('m',-10);
  if(typeof ECO!=='undefined')ECO.onShopCrime(bId,nm,'rob',cam,true);
  const lvl=bId==='banco'?3:2,fine=(bId==='banco'?180:85)-(cam?0:25)+(bs&&bs.alarm?20:0);
  addCrime(lvl,`Asalto a ${nm}`,Math.max(40,fine),true,!!S.mask);
  const target=typeof B!=='undefined'?B.find(b=>b.int?.id===bId):null;
  const sellerName=target?.int?.st?.find(st=>st.seller)?.seller||'';
  robberyWitnesses({x:pl.x,z:pl.z,loot,cameraOn:cam,placeId:bId,placeName:nm,sellerName});
  let extra='';if(bId==='banco'&&!addItem('joya'))extra=' Además te llevas una 💎 Joya de caja fuerte.';
  news(`¡ASALTO! Robaron ${nm} en ${DINFO[distAt(pl.x,pl.z)].n}.`);
  return `¡Asalto ejecutado en ${nm}! Botín: +$${loot}.${extra}\n${cam&&!S.mask?'⚠️ La cámara de seguridad grabó tu rostro completo.':S.mask?'🎭 Tu máscara impide identificación directa, pero las patrullas cercan la zona.':'⚡ Cámaras inactivas: menos cargos, ¡pero huye ya!'}`}
function hackTarget(kind,bId){if(!S.inv.includes('usb'))return 'Necesitas un 💻 USB Hackeador Cero-OS (desbloquéalo en Empeño El Gato Nv.3 VIP).';
  if(S.e<14)return 'Demasiado cansado para concentrarte en el código.';
  S.e=Math.max(0,S.e-12);adv(15);
  if(kind==='cams'){camOff=tm+180;H('c',5);H('k',-6);toast('💻 Cámaras de seguridad apagadas por 3 minutos.');news('Un ciberataque dejó ciegas las cámaras del Consorcio Cero.');return 'Conectas el USB Cero-OS a la consola. ¡Red de cámaras de toda Isla Cero desconectada durante 3 minutos!'}
  if(S.st.hackAtm===S.d)return 'El cajero del Banco ya bloqueó el puerto USB por hoy.';
  S.st.hackAtm=S.d;const ch=clamp(.68+(BLK?.12:0)+(tm<camOff?.15:0),.4,.95);
  if(Math.random()<ch){const got=Math.round(95+Math.random()*60);S.m+=got;if(typeof markIllicitCash==='function')markIllicitCash(got,'Hackeo bancario');H('c',7);H('k',-8);news('Detectan retiro fantasma en un cajero del Banco de Cero.');return `¡Bypass Cero-OS exitoso! El cajero escupe +$${got} en billetes rastreables.`}
  addCrime(2,'Hackeo bancario Cero-OS',110,true);return '¡Saltó el cortafuegos del Consorcio! El cajero dispara la alarma policial.'}
// ---------- Sistema CERO de Servicios (Luz, Agua, Internet) y Conexiones ----------
const BIZ_UTIL={
  rosa:{luz:'legal',agua:'legal',net:'none',gen:0},nuevo:{luz:'ilegal',agua:'ilegal',net:'none',gen:0},
  banca:{luz:'ilegal',agua:'none',net:'legal',gen:0},taller:{luz:'legal',agua:'legal',net:'none',gen:0},
  cuarto:{luz:'legal',agua:'legal',net:'none',gen:0},ducha:{luz:'legal',agua:'legal',net:'none',gen:0},
  botica:{luz:'legal',agua:'legal',net:'none',gen:0},pawn:{luz:'ilegal',agua:'none',net:'ilegal',gen:0},
  coop:{luz:'legal',agua:'legal',net:'legal',gen:0},mybiz:{luz:'legal',agua:'legal',net:'none',gen:0},barber:{luz:'legal',agua:'legal',net:'none',gen:0},
  consorcio:{luz:'legal',agua:'legal',net:'legal',gen:1},banco:{luz:'legal',agua:'legal',net:'legal',gen:1},
  cafe:{luz:'legal',agua:'legal',net:'legal',gen:1},comisaria:{luz:'legal',agua:'legal',net:'legal',gen:1},
  clinica:{luz:'legal',agua:'legal',net:'legal',gen:1},puerto:{luz:'legal',agua:'legal',net:'legal',gen:0},
  cantina:{luz:'legal',agua:'legal',net:'none',gen:0},hotel:{luz:'legal',agua:'legal',net:'legal',gen:1},
  oasis:{luz:'legal',agua:'legal',net:'legal',gen:1},casino:{luz:'legal',agua:'legal',net:'legal',gen:1},
  planta:{luz:'legal',agua:'legal',net:'legal',gen:1},academia:{luz:'legal',agua:'legal',net:'legal',gen:1},ayuntamiento:{luz:'legal',agua:'legal',net:'legal',gen:1},gas1:{luz:'legal',agua:'legal',net:'none',gen:1},gas2:{luz:'legal',agua:'legal',net:'legal',gen:1}
};
if(S.st.rosaInv)BIZ_UTIL.rosa.gen=1;
// ---------- Red Eléctrica Sectorizada (4 Distritos × 4 Bloques = 16 Sectores Independientes) ----------
const SEC_LABELS={
  barrio_1:'Barrio Sur · B1 (NO)',barrio_2:'Barrio Sur · B2 (NE)',barrio_3:'Barrio Sur · B3 (SO)',barrio_4:'Barrio Sur · B4 (SE)',
  ciudad_1:'Distrito Central · B1 (NO)',ciudad_2:'Distrito Central · B2 (NE)',ciudad_3:'Distrito Central · B3 (SO)',ciudad_4:'Distrito Central · B4 (SE)',
  puerto_1:'Zona Industrial · B1 (NO)',puerto_2:'Zona Industrial · B2 (NE)',puerto_3:'Zona Industrial · B3 (SO)',puerto_4:'Zona Industrial · B4 (SE)',
  playa_1:'Costa Dorada · B1 (NO)',playa_2:'Costa Dorada · B2 (NE)',playa_3:'Costa Dorada · B3 (SO)',playa_4:'Costa Dorada · B4 (SE)'
};
const SEC_STAGES=['detectado','reportado','cuadrilla_asignada','en_camino','inspeccion','reparando','comprobando','restablecido'];
const SEC_CAUSES=['Sobrecarga','Avería de transformador','Fallo de cableado','Daño por clima','Falta de mantenimiento','Intervención externa'];
function sectorAt(x,z){const d=distAt(x,z);
  const mx=d==='barrio'||d==='ciudad'?0:72,mz=d==='barrio'||d==='puerto'?0:-76;
  const idx=(z<mz?0:2)+(x<mx?1:2);return `${d}_${idx}`}
function sectorOfBld(bId){
  if(bId==='cuarto_p2')bId='cuarto';
  if(bId==='casa_barrio')return sectorAt(28,11);
  if(bId==='apto_ciudad')return sectorAt(-28,-88);
  const b=B.find(x=>x.int&&x.int.id===bId);
  return b?sectorAt(b.x,b.z):'barrio_1'}
function sectorPower(secId){const sc=S.sectors&&S.sectors[secId];if(!sc)return true;return !['outage','scheduled','repairing'].includes(sc.st)}
function triggerSectorFault(secId,cause,st){
  if(!S.sectors)S.sectors=defaultSectors();
  const sc=S.sectors[secId];if(!sc)return false;
  const sev=st==='scheduled'?1:st==='partial'?1:2;
  sc.st=st||'outage';sc.cause=cause||SEC_CAUSES[Math.random()*SEC_CAUSES.length|0];
  sc.stage='detectado';sc.stageT=tm+4;sc.sev=sev;sc.eta=Math.round(35+sev*22+Math.random()*25);
  news(`⚡ Sector ${SEC_LABELS[secId]||secId}: ${sc.st==='scheduled'?'corte programado':'avería eléctrica'} (${sc.cause}).`);
  toast(`⚡ Corte eléctrico en ${SEC_LABELS[secId]||secId} (${sc.cause}).`);
  return true}
function sectorTick(dt){if(!S.sectors)return;
  const activeCrews=Object.values(S.sectors).filter(s=>['cuadrilla_asignada','en_camino','inspeccion','reparando','comprobando'].includes(s.stage)).length;
  let crews=activeCrews;
  Object.entries(S.sectors).forEach(([id,sc])=>{
    if(sc.st==='normal'||sc.st==='restored'){if(sc.st==='restored'&&tm>(sc.restoredAt||0)+18)sc.st='normal';return}
    // Pérdidas económicas de negocios afectados
    if(!sectorPower(id))sc.bizLoss=+(sc.bizLoss+dt*.35).toFixed(1);
    if(sc.eta>0)sc.eta=Math.max(0,sc.eta-dt);
    if(tm<(sc.stageT||0))return;
    const slowK=id.startsWith('barrio')?2.4:id.startsWith('puerto')?1.8:1.0;
    if(sc.stage==='detectado'){sc.stage='reportado';sc.stageT=tm+Math.round(9*slowK)}
    else if(sc.stage==='reportado'){if(crews<2){crews++;sc.stage='cuadrilla_asignada';sc.stageT=tm+Math.round(12*slowK)}else sc.stageT=tm+10}
    else if(sc.stage==='cuadrilla_asignada'){sc.stage='en_camino';sc.stageT=tm+Math.round((18+(sc.sev||1)*7)*slowK)}
    else if(sc.stage==='en_camino'){sc.stage='inspeccion';sc.stageT=tm+Math.round(12*slowK);sc.st='repairing'}
    else if(sc.stage==='inspeccion'){sc.stage='reparando';sc.stageT=tm+Math.round((18+(sc.sev||1)*9)*slowK)}
    else if(sc.stage==='reparando'){sc.stage='comprobando';sc.stageT=tm+Math.round(8*slowK)}
    else if(sc.stage==='comprobando'){sc.stage='idle';sc.st='restored';sc.cause='';sc.eta=0;sc.restoredAt=tm;toast(`💡 Electricidad restablecida en ${SEC_LABELS[id]||id}.`);news(`Cuadrilla restableció el sector ${SEC_LABELS[id]||id}.`)}
  })}
function scheduledBlackoutCheck(){
  if(S.grid&&S.grid.fairMode>0)return;
  const pool=['barrio_1','barrio_2','barrio_3','barrio_4','puerto_1','puerto_2'];
  const pick=pool[(S.d*3+(Math.random()*pool.length|0))%pool.length];
  if(sectorPower(pick)){
    triggerSectorFault(pick,'Tanda programada EDE-CERO (ajuste de carga)','scheduled');
    msg('EDE-CERO Oficial',`Aviso ciudadano: apagón SECTORIAL programado solo en ${SEC_LABELS[pick]} por «modernización». El resto de la isla mantiene servicio.`);
  }
}
function blackoutStatus(x,z){
  const px=Number.isFinite(x)?x:(typeof pl!=='undefined'&&pl?pl.x:0);
  const pz=Number.isFinite(z)?z:(typeof pl!=='undefined'&&pl?pl.z:0);
  const hereSec=typeof sectorAt==='function'?sectorAt(px,pz):'barrio_1';
  const hereDist=typeof distAt==='function'?distAt(px,pz):'barrio';
  if(typeof BLK!=='undefined'&&BLK){
    return{scope:'island',label:'Apagón general (toda la isla)',shortLabel:'Apagón general (isla)',affectedSectors:['Toda la isla'],hereNoPower:true};
  }
  const affectedIds=[];
  if(S.sectors){
    Object.entries(S.sectors).forEach(([id,sc])=>{
      if(sc&&(sc.st==='outage'||sc.st==='repairing'))affectedIds.push(id);
    });
  }
  const eliteBarrio=!!(S.grid&&S.grid.eliteCut&&!S.grid.fairMode);
  const labels=affectedIds.map(id=>(typeof SEC_LABELS!=='undefined'&&SEC_LABELS[id])||id);
  if(eliteBarrio&&!labels.some(l=>/Barrio Sur/i.test(l)))labels.push('Barrio Sur (desvío eléctrico)');
  if(labels.length){
    const hereNoPower=affectedIds.includes(hereSec)||(eliteBarrio&&hereDist==='barrio');
    const shortLabel=labels.length===1?`Apagón sectorial (${labels[0]})`:`Apagón sectorial (${labels[0]} +${labels.length-1})`;
    return{scope:'sector',label:`Apagón sectorial: ${labels.join(', ')}`,shortLabel,affectedSectors:labels,hereNoPower};
  }
  return{scope:'none',label:'Red eléctrica normal',shortLabel:'',affectedSectors:[],hereNoPower:false};
}
const UBOX=[];
function ensureElectricalTopologyState(){
  if(!S.electricalTopology||typeof S.electricalTopology!=='object')
    S.electricalTopology={inited:0,version:1,connections:{},transitions:{},mutations:[],lastMutationD:0};
  if(!S.electricalTopology.connections)S.electricalTopology.connections={};
  S.electricalTopology.inited=1;
  S.electricalTopology.version=Math.max(1,Number(S.electricalTopology.version)||1);
  return S.electricalTopology;
}
function setUboxPhysicalConnection(id,physicalState,reason=''){
  const topology=ensureElectricalTopologyState();
  const ub=UBOX.find(box=>box.bId===id||box.id===id);
  if(ub)ub.physicalState=physicalState;
  topology.connections[id]={...(topology.connections[id]||{}),
    id,physicalState,reason,updatedDay:typeof S!=='undefined'?S.d:1,
    mode:ub&&ub.sty==='ciudad'?'underground':'aerial'};
  topology.lastMutationD=typeof S!=='undefined'?S.d:1;
  if(Array.isArray(topology.mutations)){
    topology.mutations.push({id,physicalState,reason,day:topology.lastMutationD});
    if(topology.mutations.length>100)topology.mutations.splice(0,topology.mutations.length-100);
  }
  if(typeof save==='function')save();
  return topology.connections[id];
}
function buildUBoxes(){for(const b of B){if(b.bg)continue;const id=b.int?b.int.id:(b.n==='Casa en Venta · Barrio Sur'?'casa_barrio':b.n==='Residencial Mirador'?'apto_ciudad':null);if(!id)continue;
  const topology=ensureElectricalTopologyState();
  const persisted=topology.connections[id];
  UBOX.push({ubox:1,bId:id,b,sty:b.sty,sec:sectorAt(b.x,b.z),n:`🔌 Caja de Conexiones · ${b.n}`,x:b.x+b.w/2+.22,z:b.z+b.d/2-.25,cutUntil:0,
    physicalState:persisted&&persisted.physicalState==='disconnected'?'disconnected':'connected',
    infrastructure:persisted&&persisted.mode==='underground'||b.sty==='ciudad'?'underground':'aerial'})}}
function hasPower(bId,dist){const ub=UBOX.find(u=>u.bId===bId);if(ub&&ub.cutUntil>tm)return false;if(bId==='mybiz'&&S.biz?.type&&S.biz.inverter)return true;const bizRec=S.bizEco&&S.bizEco.businesses?Object.values(S.bizEco.businesses).find(b=>b&&(b.bId===bId||b.id===bId)):null;if(bizRec&&((bizRec.equipment&&bizRec.equipment.inversor_biz)||(Array.isArray(bizRec.expansions)&&bizRec.expansions.includes('respaldo_inversor'))))return true;if(typeof INFRA!=='undefined'&&INFRA._inited){const st=INFRA.getBuildingPowerState(bId,dist||'barrio');if(!st.hasPower)return false;if(st.mode==='generador'||st.mode==='bateria')return true}const u=BIZ_UTIL[bId];if(u&&u.gen)return true;if(BLK)return false;const sec=ub?ub.sec:sectorOfBld(bId);if(!sectorPower(sec))return false;if(S.grid.eliteCut&&!S.grid.fairMode&&dist==='barrio')return false;return !(u&&u.luz==='none')}
const INVERTER_TIERS=[
  {level:1,n:'Inversor Básico (2.5 kWh)',wh:2500,chargeRate:18,cost:140},
  {level:2,n:'Banco Doble (5.0 kWh)',wh:5000,chargeRate:24,cost:160},
  {level:3,n:'Inversor Industrial Solar (10.0 kWh)',wh:10000,chargeRate:34,cost:320}
];
function getInverterTier(level){
  return INVERTER_TIERS.find(t=>t.level===Number(level))||INVERTER_TIERS[0];
}
function ensureHomeUtilityBackup(){
  if(!S.util)S.util={luz:'none',agua:'legal',net:'none',inv:0,tinaco:0,cama:0,fibra:0};
  if(S.util.inv){
    S.util.invLevel=Math.max(1,Math.min(INVERTER_TIERS.length,Number(S.util.invLevel)||1));
    if(typeof S.util.invCharge!=='number'||!Number.isFinite(S.util.invCharge))S.util.invCharge=100;
  }else{
    S.util.invLevel=0;
    S.util.invCharge=Math.max(0,Number(S.util.invCharge)||0);
  }
  const tier=S.util.inv?getInverterTier(S.util.invLevel):INVERTER_TIERS[0];
  S.util.invWhMax=tier.wh;
  S.util.invCap=100;
  S.util.kwhUsed=Math.max(0,Number(S.util.kwhUsed)||0);
  if(typeof ensureWaterState==='function')ensureWaterState();
  return S.util;
}
function getInverterStatus(flId){
  ensureHomeUtilityBackup();
  const fid=flId||(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||'casa_barrio';
  const installed=!!S.util.inv;
  const level=installed?(S.util.invLevel||1):0;
  const tier=installed?getInverterTier(level):null;
  const nextTier=installed?INVERTER_TIERS.find(t=>t.level===level+1)||null:INVERTER_TIERS[0];
  const pct=installed?Math.max(0,Math.min(100,Number(S.util.invCharge)||0)):0;
  const whMax=tier?tier.wh:0;
  const whNow=Math.round((pct/100)*whMax);
  const gridUp=typeof homeGridPowerAvailable==='function'?homeGridPowerAvailable(fid):false;
  const passiveW=110;
  const hoursLeft=installed&&whNow>0?+(whNow/passiveW).toFixed(1):0;
  return{installed,level,name:tier?tier.n:'Sin inversor',pct:Math.round(pct),whNow,whMax,nextTier,gridUp,passiveW,hoursLeft};
}
function upgradeInverter(){
  ensureHomeUtilityBackup();
  const st=getInverterStatus();
  if(!st.installed){
    const t1=INVERTER_TIERS[0];
    if(S.m<t1.cost)return{ok:false,msg:`Necesitas $${t1.cost} para instalar el ${t1.n}.`};
    S.m-=t1.cost;S.util.inv=1;S.util.invLevel=1;S.util.invCharge=100;S.util.invWhMax=t1.wh;
    if(typeof save==='function')save();
    return{ok:true,msg:`🔋 ${t1.n} instalado al 100% (${t1.wh} Wh).`};
  }
  if(!st.nextTier)return{ok:false,msg:'🔋 Tu inversor ya está al nivel máximo (10.0 kWh).'};
  if(S.m<st.nextTier.cost)return{ok:false,msg:`Necesitas $${st.nextTier.cost} para mejorar a ${st.nextTier.n}.`};
  S.m-=st.nextTier.cost;
  S.util.invLevel=st.nextTier.level;
  S.util.invWhMax=st.nextTier.wh;
  S.util.invCharge=Math.min(100,Math.max(50,Math.round((S.util.invCharge||0)*0.75+35)));
  if(typeof save==='function')save();
  return{ok:true,msg:`🔋 ¡Inversor mejorado a ${st.nextTier.n}! Capacidad: ${st.nextTier.wh} Wh (${Math.round(S.util.invCharge)}% cargado).`};
}
function openInverterDlg(flId,notice=''){
  const fid=flId||(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||'casa_barrio';
  const st=getInverterStatus(fid);
  const stateLabel=!st.installed?'Sin instalar':st.gridUp?(st.pct<100?'⚡ Cargando desde la red':'🟢 En espera (100%)'):(st.pct>0?'🔋 Sosteniendo la vivienda':'🪫 Descargado');
  const actions=[];
  if(!st.installed){
    actions.push({ic:'🔋',lb:`Instalar ${INVERTER_TIERS[0].n}`,sub:'Respaldo automático en apagones (2,500 Wh)',price:`$${INVERTER_TIERS[0].cost}`,fn:()=>upgradeInverter().msg});
  }else if(st.nextTier){
    actions.push({ic:'⬆️',lb:`Mejorar a ${st.nextTier.n}`,sub:`Sube capacidad de ${st.whMax} Wh a ${st.nextTier.wh} Wh y recarga más rápido (${st.nextTier.chargeRate}%/h)`,price:`$${st.nextTier.cost}`,fn:()=>upgradeInverter().msg});
  }
  if(typeof utilDlg==='function')actions.push({ic:'🔌',lb:'Abrir panel UBOX de la vivienda',sub:'Ver luz, agua, tinaco, cisterna y red',price:'UBOX',nav:1,fn:()=>{utilDlg(fid);return ''}});
  const html=`<div class="storefront"><div class="store-hero"><small>INVERSOR RESIDENCIAL · ${esc(stateLabel)}</small><strong>${esc(st.name)}</strong><span>${st.installed?`Energía disponible: ${st.whNow} / ${st.whMax} Wh (~${st.hoursLeft}h de respaldo básico en apagón).`:'Instala un inversor para mantener tu vivienda con electricidad durante apagones.'}</span><div class="store-balances"><b>🔋 Carga: ${st.pct}%</b><b>⚡ ${st.whNow}/${st.whMax} Wh</b><b>Nivel: ${st.level}/${INVERTER_TIERS.length}</b><b>${st.gridUp?'🟢 Red activa':'🔴 Apagón'}</b></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div>`
    +`<div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-inv-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div></div>`;
  show({n:'🔋 Inversor Residencial',modal:1,o:()=>[]},`${st.name}: ${st.pct}% (${st.whNow}/${st.whMax} Wh).`,html);
  if(typeof document!=='undefined')document.querySelectorAll('#dv [data-inv-act]').forEach(btn=>btn.addEventListener('click',()=>{
    const act=actions[Number(btn.dataset.invAct)];if(!act)return;
    const msg=act.fn();if(act.nav)return;
    if(msg&&typeof toast==='function')toast(msg);
    openInverterDlg(fid,msg||'');
  }));
}
function homeGridPowerAvailable(flId){
  if(typeof NEIGHBOR_UTILS!=='undefined'&&NEIGHBOR_UTILS.homePower())return true;
  if(S.utilityDebt?.suspended)return false;
  if(flId==='apto_ciudad')return true;
  if(S.util.luz==='none')return false;
  if(typeof INFRA!=='undefined'&&INFRA._inited){
    const d=flId==='lomas_home'?'lomas_oeste':flId==='ensanche_apto'?'ensanche_sur':'barrio';
    if(!INFRA.getBuildingPowerState(flId||'cuarto',d).hasPower)return false;
  }
  const sec=sectorOfBld(flId||'cuarto_p2');
  if(!sectorPower(sec))return false;
  return !BLK&&!(S.grid.eliteCut&&!S.grid.fairMode);
}
function homeGridWaterAvailable(flId){
  const isVip=flId==='apto_ciudad';
  if(isVip)return true;
  if(S.utilityDebt?.suspended||S.util.agua==='none')return false;
  const dist=flId==='lomas_home'?'lomas_oeste':flId==='ensanche_apto'?'ensanche_sur':'barrio';
  if(typeof INFRA!=='undefined'&&INFRA._inited){
    const r=INFRA.ensure().water.reservoirs[dist]||INFRA.ensure().water.reservoirs.barrio;
    if(!r||r.pressure<20||r.contaminated)return false;
  }
  return !(S.grid.watCut&&!S.grid.fairMode&&(dist==='barrio'||dist==='puerto'));
}
function consumeHomePower(wh,flId,label='equipo'){
  ensureHomeUtilityBackup();
  const watts=Math.max(0,Number(wh)||0);
  if(watts<=0)return{ok:true,source:'none',invCharge:S.util.invCharge};
  const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  const gridUp=homeGridPowerAvailable(fid);
  if(gridUp){
    S.util.kwhUsed=+(S.util.kwhUsed+watts/1000).toFixed(3);
    return{ok:true,source:'red',kwh:watts/1000,invCharge:S.util.invCharge};
  }
  if(S.util.inv&&S.util.invCharge>0){
    const whCap=Math.max(2500,Number(S.util.invWhMax)||2500);
    const pctDrain=+((watts/whCap)*100).toFixed(2);
    S.util.invCharge=Math.max(0,+(S.util.invCharge-pctDrain).toFixed(2));
    S.util.kwhUsed=+(S.util.kwhUsed+watts/1000).toFixed(3);
    if(S.util.invCharge<=0&&typeof toast==='function'){
      toast(`🪫 ¡El inversor se descargó usando ${label}! Espera a que vuelva la luz.`);
    }else if(S.util.invCharge<=20&&typeof toast==='function'){
      toast(`🔋 Batería del inversor baja (${Math.round(S.util.invCharge)}%) tras usar ${label}.`);
    }
    return{ok:true,source:'inversor',drainedPct:pctDrain,invCharge:S.util.invCharge};
  }
  return{ok:false,source:'sin_luz',invCharge:S.util.invCharge,reason:'⚡ Sin electricidad ni carga en el inversor.'};
}
function pumpCisternaToTinaco(liters,flId){
  ensureHomeUtilityBackup();
  const ws=S.water&&S.water.storage;
  if(!ws||!ws.cisterna||ws.cisternaLevel<=0)return{ok:false,moved:0,reason:'🚰 La cisterna está vacía.'};
  const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  if(!homePower(fid))return{ok:false,moved:0,reason:'⚡ La bomba de la cisterna necesita luz o carga en el inversor para subir agua.'};
  const room=ws.tinaco?Math.max(0,(ws.tinacoCapacity||450)-(ws.tinacoLevel||0)):liters;
  const move=Math.min(liters||120,ws.cisternaLevel,ws.tinaco?room:liters||120);
  if(move<=0)return{ok:false,moved:0,reason:'🛢️ El tinaco ya está lleno.'};
  const pumpWh=Math.max(35,move*1.4);
  const pwr=consumeHomePower(pumpWh,fid,'bomba de cisterna');
  if(!pwr.ok)return{ok:false,moved:0,reason:pwr.reason};
  ws.cisternaLevel=Math.max(0,+(ws.cisternaLevel-move).toFixed(1));
  if(ws.tinaco)ws.tinacoLevel=Math.min(ws.tinacoCapacity||450,+((ws.tinacoLevel||0)+move).toFixed(1));
  return{ok:true,moved:+move.toFixed(1),powerSource:pwr.source,invCharge:S.util.invCharge};
}
function consumeHomeWater(liters,flId){
  ensureHomeUtilityBackup();
  const need=Math.max(0,Number(liters)||0);
  if(need<=0)return{ok:true,source:'none'};
  const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  const ws=S.water&&S.water.storage;
  const gridUp=homeGridWaterAvailable(fid);
  // Si hay tinaco instalado y tiene agua, descuenta del tinaco (y si hay presión de red, la red repone parte)
  if(ws&&ws.tinaco&&ws.tinacoLevel>0){
    const fromTinaco=Math.min(ws.tinacoLevel,need);
    ws.tinacoLevel=Math.max(0,+(ws.tinacoLevel-fromTinaco).toFixed(1));
    const rem=need-fromTinaco;
    if(rem<=0.05)return{ok:true,source:'tinaco',tinacoLevel:ws.tinacoLevel};
    if(gridUp)return{ok:true,source:'tinaco+red',tinacoLevel:ws.tinacoLevel};
    if(ws.cisterna&&ws.cisternaLevel>0){
      const pumped=pumpCisternaToTinaco(Math.max(rem,40),fid);
      if(!pumped.ok)return{ok:false,reason:pumped.reason};
      ws.tinacoLevel=Math.max(0,+(ws.tinacoLevel-rem).toFixed(1));
      return{ok:true,source:'cisterna_bomba',tinacoLevel:ws.tinacoLevel,cisternaLevel:ws.cisternaLevel,powerSource:pumped.powerSource};
    }
    return{ok:false,reason:'🛢️ Se agotó el agua del tinaco.'};
  }
  // Si no hay tinaco con agua pero hay cisterna, la bomba eléctrica sube el agua (descontando luz/inversor)
  if(ws&&ws.cisterna&&ws.cisternaLevel>0){
    if(!homePower(fid))return{ok:false,reason:'⚡ Tienes agua en la cisterna, pero sin luz ni inversor la bomba no enciende.'};
    const take=Math.min(ws.cisternaLevel,need);
    const pwr=consumeHomePower(Math.max(25,take*2.2),fid,'bomba de cisterna');
    if(!pwr.ok)return{ok:false,reason:pwr.reason};
    ws.cisternaLevel=Math.max(0,+(ws.cisternaLevel-take).toFixed(1));
    return{ok:true,source:'cisterna_bomba',cisternaLevel:ws.cisternaLevel,powerSource:pwr.source};
  }
  if(gridUp)return{ok:true,source:'red'};
  return{ok:false,reason:'🚰 No hay agua en la red ni reserva en tinaco/cisterna.'};
}
function tickHomeUtilities(hoursDt){
  if(!hoursDt||hoursDt<=0)return;
  ensureHomeUtilityBackup();
  const fid=(upFloor&&upFloor.id)||'casa_barrio';
  const gridPwr=homeGridPowerAvailable(fid);
  if(S.util.inv){
    if(gridPwr){
      if(S.util.invCharge<100){
        const tier=getInverterTier(S.util.invLevel||1);
        const gain=Math.min(100-S.util.invCharge,(tier.chargeRate||18)*hoursDt);
        S.util.invCharge=Math.min(100,+(S.util.invCharge+gain).toFixed(2));
        S.util.kwhUsed=+(S.util.kwhUsed+gain*((tier.wh||2500)/100000)).toFixed(3);
      }
    }else if(S.util.invCharge>0){
      // Consumo pasivo de luces/nevera/equipos en hogar cuando se sostiene con el inversor
      let activeW=110;
      if(typeof OBJ3D!=='undefined'&&OBJ3D.ensure){
        const insts=Object.values(OBJ3D.ensure().instances||{});
        for(const it of insts){
          if(it&&it.on&&!it.broken&&['casa_barrio','cuarto_p2','casa_bano','lomas_home','ensanche_apto'].includes(it.locId)){
            const sp=OBJ3D.CATALOG&&OBJ3D.CATALOG[it.kind];
            if(sp&&sp.powerW)activeW+=sp.powerW*0.35;
          }
        }
      }
      consumeHomePower(activeW*hoursDt,fid,'respaldo doméstico');
    }
  }
  // Relleno lento de tinaco cuando hay presión de red
  const ws=S.water&&S.water.storage;
  if(ws&&ws.tinaco&&ws.tinacoLevel<(ws.tinacoCapacity||450)&&homeGridWaterAvailable(fid)){
    ws.tinacoLevel=Math.min(ws.tinacoCapacity||450,+(ws.tinacoLevel+18*hoursDt).toFixed(1));
  }
}
function hasWater(dist,isHome){
  if(typeof ensureHomeUtilityBackup==='function')ensureHomeUtilityBackup();
  const ws=S.water&&S.water.storage;
  const hasTinacoWater=!!(ws&&ws.tinaco&&ws.tinacoLevel>0);
  const hasCisternaPump=!!(ws&&ws.cisterna&&ws.cisternaLevel>0&&homePower((typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||'casa_barrio'));
  if(isHome&&S.utilityDebt?.suspended){
    if(hasTinacoWater||hasCisternaPump)return true;
    return false;
  }
  if(typeof INFRA!=='undefined'&&INFRA._inited){
    const infWs=INFRA.getBuildingWaterState(dist||'barrio',isHome);
    if(!infWs.hasWater){
      if(isHome&&(hasTinacoWater||hasCisternaPump))return true;
      return false;
    }
  }
  if(isHome){
    const fid=typeof upFloor!=='undefined'&&upFloor&&upFloor.id;
    if(fid==='apto_ciudad')return true;
    if(S.util.agua==='none'&&!hasTinacoWater&&!hasCisternaPump)return false;
    if(hasTinacoWater||hasCisternaPump)return true;
    if(S.grid.watCut&&!S.grid.fairMode&&(dist==='barrio'||dist==='puerto'))return false;
    return true;
  }
  return !(S.grid.watCut&&!S.grid.fairMode&&(dist==='barrio'||dist==='puerto'));
}
function homePower(flId){
  if(typeof ensureHomeUtilityBackup==='function')ensureHomeUtilityBackup();
  const gridUp=typeof homeGridPowerAvailable==='function'
    ?homeGridPowerAvailable(flId)
    :(()=>{
      if(typeof NEIGHBOR_UTILS!=='undefined'&&NEIGHBOR_UTILS.homePower())return true;
      if(S.utilityDebt?.suspended)return false;
      if(flId==='apto_ciudad')return true;
      if(S.util.luz==='none')return false;
      if(typeof INFRA!=='undefined'&&INFRA._inited){
        const d=flId==='lomas_home'?'lomas_oeste':flId==='ensanche_apto'?'ensanche_sur':'barrio';
        if(!INFRA.getBuildingPowerState(flId||'cuarto',d).hasPower)return false;
      }
      const sec=typeof sectorOfBld==='function'?sectorOfBld(flId||'cuarto_p2'):'barrio';
      if(typeof sectorPower==='function'&&!sectorPower(sec))return false;
      return !(typeof BLK!=='undefined'&&BLK)&&!(S.grid.eliteCut&&!S.grid.fairMode);
    })();
  if(gridUp)return true;
  if(S.util.inv&&(S.util.invCharge===undefined||S.util.invCharge>0))return true;
  return false;
}
function homeNet(flId){if(typeof NEIGHBOR_UTILS!=='undefined'&&NEIGHBOR_UTILS.homeNet())return true;if(S.utilityDebt?.suspended)return false;if(typeof INFRA!=='undefined'&&INFRA._inited){const d=flId==='apto_ciudad'?'ciudad':flId==='lomas_home'?'lomas_oeste':flId==='ensanche_apto'?'ensanche_sur':'barrio';if(INFRA.getDistrictNetState(d).status==='caido')return false}if(flId==='apto_ciudad')return !S.grid.netCut||true;return S.util.net!=='none'&&(!S.grid.netCut||!!S.util.fibra)}
function hasElecTool(){return S.inv.includes('alicate')||S.inv.includes('destornillador')||!!S.edu.courses.elec}
function uboxReact(ub){
  let witnesses=0,ownerAngry=false;
  const nearNpcs=NP.concat(AM).filter(o=>o.vis&&o.t!=='dog'&&Math.hypot(pp(o)[0]-ub.x,pp(o)[1]-ub.z)<16);
  for(const o of nearNpcs){
    const d=Math.hypot(pp(o)[0]-ub.x,pp(o)[1]-ub.z),rel=R(o.n);
    const isOwner=o.clerk&&Math.hypot(o.hx-ub.b.x,o.hz-ub.b.z)<8;
    if(isOwner){ownerAngry=true;witnesses++;shout(o,'¡Oye! ¡Suelta esa caja eléctrica ahora mismo!',3.5);anm(o,'argue',3);if(!S.mask)addR(o.n,-18);H('m',-6)}
    else if(d<11&&rel<25){witnesses++;shout(o,ub.sty==='ciudad'||ub.sty==='playa'?'¡Seguridad! ¡Están saboteando la luz!':'¡Ey! ¿Qué haces tocando los fusibles?',2.8);if(!S.mask)addR(o.n,-8)}
  }
  const hiSec=ub.sty==='ciudad'||ub.sty==='playa'||['banco','comisaria','clinica','consorcio','casino','ayuntamiento'].includes(ub.bId);
  if(witnesses>0||hiSec)addCrime(hiSec?2:1,`Manipulación de caja eléctrica en ${ub.b.n}`,hiSec?65:40,!S.mask,!!S.mask);
  return{witnesses,ownerAngry}}
function bizUtilInfo(bId,nm){const u=BIZ_UTIL[bId]||{luz:'legal',agua:'legal',net:'none',gen:0},b=B.find(x=>x.int&&x.int.id===bId),d=b?b.sty:'barrio',ub=UBOX.find(x=>x.bId===bId),sec=ub?ub.sec:sectorOfBld(bId),sc=S.sectors[sec]||{st:'normal'};
  const pw=hasPower(bId,d),wa=u.agua!=='none'&&hasWater(d,false),nt=u.net!=='none'&&(!S.grid.netCut||u.gen);
  const tag=v=>v==='legal'?'Legal (CERO)':v==='ilegal'?'⚠️ Ilegal (enganchada)':'Sin servicio';
  return `Caja de Conexiones exterior de ${nm} (${SEC_LABELS[sec]||DINFO[d].n}):\n• ⚡ Luz: ${tag(u.luz)}${u.gen?' + Planta/Inversor':''}${ub&&ub.cutUntil>tm?' · ⚠️ BREAKER CORTADO':''} → ${pw?'CON LUZ':'❌ SIN LUZ'} (Sector: ${sc.st})\n• 💧 Agua: ${tag(u.agua)} → ${wa?'CON PRESIÓN':'❌ SIN AGUA'}\n• 📡 Internet: ${tag(u.net)} → ${nt?'EN LÍNEA':'❌ SIN SEÑAL'}`}
function uboxDlg(ub,notice='',recordVisit=true){const id=ub.bId;
  if(recordVisit&&typeof MD!=='undefined')MD.onEvent('ubox_inspect',id);
  if(recordVisit&&typeof HUELLA!=='undefined'&&hasElecTool()){HUELLA.practice('elec','inspect_'+id,{diff:2,tool:1});HUELLA.learn('diag_elec','Caja exterior UBOX')}
  const mappedHomeId=({casa_lomas:'lomas_home',condo_ensanche:'ensanche_apto',pension_palma:'cuarto_p2',cuarto:'cuarto_p2'})[id]||id;
  const isResId=['casa_lomas','condo_ensanche','pension_palma','cuarto','cuarto_p2','casa_barrio','apto_ciudad'].includes(id)||!!S.homeSys?.props?.[id];
  if(isResId){
    const pr=S.homeSys?.props?.[mappedHomeId];
    const hasHomeAccess=!S.homeSys
      ||(pr&&['owner','tenant'].includes(pr.role))
      ||(mappedHomeId==='cuarto_p2'&&(S.rent||0)>=(S.d||1))
      ||(mappedHomeId==='casa_barrio'&&S.home?.ownBarrio)
      ||(mappedHomeId==='apto_ciudad'&&(S.home?.ownApto||(S.home?.aptoRent||0)>=(S.d||1)))
      ||(mappedHomeId==='lomas_home'&&(S.worldExp?.homes?.lomasOwn||(S.worldExp?.homes?.lomasRent||0)>=(S.d||1)))
      ||(mappedHomeId==='ensanche_apto'&&(S.worldExp?.homes?.ensancheOwn||(S.worldExp?.homes?.ensancheRent||0)>=(S.d||1)));
    if(hasHomeAccess){utilDlg(mappedHomeId);return;}
  }
  const u=BIZ_UTIL[id]||{luz:'legal',agua:'legal',net:'none',gen:0},pw=hasPower(id,ub.sty),wa=u.agua!=='none'&&hasWater(ub.sty,false),nt=u.net!=='none'&&(!S.grid.netCut||u.gen),sc=S.sectors[ub.sec]||{st:'normal'};
  const toolOk=hasElecTool();
  const body=bizUtilInfo(id,ub.b.n)+(toolOk?'':'\n\n🔒 Requiere Alicate o Destornillador aislado (Taller de Chino / Empeño El Gato) o Curso de Electricidad para abrir el tablero.');
  const html=`<div class="card"><h4><span>🔌 Caja Exterior · ${esc(ub.b.n)}</span><span>${pw?'🟢 Con luz':'🔴 Sin luz'}</span></h4><div class="kv">`
    +`<div class="kvi"><small>⚡ Sector ${esc(ub.sec)}</small><strong>${esc(sc.st)}${u.gen?' +🔋':''}</strong></div>`
    +`<div class="kvi"><small>💧 Llave Agua</small><strong>${u.agua==='none'?'❌ Sin toma':wa?'🟢 Con presión':'🔴 Sin agua'}</strong></div>`
    +`<div class="kvi"><small>📡 Caja Red</small><strong>${u.net==='none'?'⚪ Sin red':nt?'🟢 Cero-Net':'🔴 Cortada'}</strong></div>`
    +`<div class="kvi"><small>Acceso</small><strong>${toolOk?'🔧 Herramienta OK':'🔒 Sin herramienta'}</strong></div></div></div>`;
  const o={n:ub.n,x:ub.x,z:ub.z,pieChip:`⚡${pw?'OK':'OFF'} · 💧${wa?'OK':'OFF'} · 📡${nt?'OK':'OFF'}`,o:()=>{const ops=[];
    const reconnectJob=typeof NEIGHBOR_UTILS!=='undefined'&&NEIGHBOR_UTILS.hasReconnectJob(ub);
    if(id==='rosa'&&!S.st.rosaInv)ops.push([`🔋 Instalar inversor ($${S.edu.courses.elec?25:45})`,()=>{const c=S.edu.courses.elec?25:45;if(S.m<c)return `Necesitas $${c}.`;S.m-=c;S.st.rosaInv=1;BIZ_UTIL.rosa.gen=1;addR('Doña Rosa',12);H('g',8);news('Instalaron un inversor en la caja eléctrica del Colmado de Rosa.');return '¡Inversor conectado en la caja exterior de Rosa! Ya no se apaga en los cortes.'}]);
    if(S.edu.courses.elec&&S.st['fixu_'+id]!==S.d&&!reconnectJob)ops.push(['⚡ Balancear caja (+$32)',()=>{if(S.e<12)return 'Estás cansado.';if(typeof ECO!=='undefined'){const fx=ECO.onUboxFix(ub);if(fx.blocked)return fx.msg}S.st['fixu_'+id]=S.d;ub.cutUntil=0;setUboxPhysicalConnection(id,'connected','reparacion_balanceada');if(typeof NEIGHBOR_UTILS!=='undefined')NEIGHBOR_UTILS.clearCut(ub);S.e=Math.max(0,S.e-10);S.m+=32;H('m',2);H('g',1);adv(30,'work');return `Ajustas el medidor y los fusibles de ${ub.b.n}. El dueño te paga +$32 por el servicio técnico.`}]);
    if(ub.cutUntil>tm){
      if(reconnectJob)ops.push(['🔧 Reconectar por encargo',()=>NEIGHBOR_UTILS.completeReconnect(ub)]);
      else ops.push(['🔧 Reconectar luz',()=>{if(!hasElecTool())return '🔒 Necesitas un Alicate o Destornillador aislado para abrir la caja.';ub.cutUntil=0;setUboxPhysicalConnection(id,'connected','reparacion_manual');if(typeof NEIGHBOR_UTILS!=='undefined')NEIGHBOR_UTILS.clearCut(ub);if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:ub.sty||'barrio',sourceId:id,playerInvolved:true,summary:`Reconexión eléctrica en ${ub.b.n}`,data:{kind:'power'},cooldown:6});H('g',1);return `Subes el disyuntor de ${ub.b.n}. La luz y las cámaras vuelven a encenderse.`}]);
    }else if(!reconnectJob)ops.push(['✂️ Cortar breaker',()=>{
      const bs=typeof ECO!=='undefined'?ECO.biz(id):null;
      if(bs&&bs.lockBox&&!S.inv.includes('ganzua')&&!S.inv.includes('alicate'))return '🔒 Esta caja tiene candado de seguridad: necesitas Ganzúa o Alicate electricista.';
      if(!hasElecTool())return '🔒 Caja sellada: necesitas un Alicate electricista o Destornillador aislado (Taller de Chino / Empeño El Gato) o autorización técnica.';
      if(S.e<10)return 'Estás muy cansado.';
      S.e=Math.max(0,S.e-8);ub.cutUntil=tm+120;setUboxPhysicalConnection(id,'disconnected','breaker_fisico_cortado');H('c',3);
      const rx=uboxReact(ub);
      const neighborMsg=typeof NEIGHBOR_UTILS!=='undefined'?NEIGHBOR_UTILS.onCut(ub):'';
      const trapMsg=typeof ECO!=='undefined'?ECO.onUboxCut(ub,rx.witnesses):'';
      const sabMsg=typeof INFRA!=='undefined'?INFRA.onUboxSabotage(id,ub.sty):'';
      if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('power_cut',{district:ub.sty||'barrio',sourceId:id,playerInvolved:true,summary:`Corte de breaker en ${ub.b.n}`,data:{bId:id,witnesses:rx.witnesses,durationMin:120},cooldown:6});
      toast(`⚡ Cortaste el breaker de ${ub.b.n}${rx.witnesses?` (${rx.witnesses} testigo/s)`:''}.`);
      return `¡Chas! Abriste la caja con tu herramienta y bajaste el breaker de ${ub.b.n}. Sus luces, cámaras y máquinas quedan apagadas por 2 minutos.${sabMsg?'\n'+sabMsg:''}${trapMsg?'\n'+trapMsg:''}${rx.ownerAngry?'\n⚠️ El encargado salió protestando y reportó el sabotaje.':rx.witnesses?`\n⚠️ ${rx.witnesses} vecino(s) te vieron manipular el tablero.`:''}${neighborMsg}`},'dng']);
    if(typeof INFRA!=='undefined'){
      const gen=INFRA.ensure().power.generators[id];
      if(gen){
        ops.push([`🔋 Generador: ${gen.on?'Apagar':'Encender'}`,()=>INFRA.toggleGenerator(id)]);
        ops.push([`⛽ Repostar (${Math.round(gen.fuel)}L)`,()=>INFRA.refuelGenerator(id)]);
      }
      ops.push(['💧 Reparar válvula',()=>INFRA.playerRepairFault('water',ub.sty)]);
      ops.push(['📡 Reiniciar nodo',()=>INFRA.playerRepairFault('net',ub.sty)]);
      ops.push(['📊 Ver tablero',()=>{show({n:ub.n,o:()=>[['← Volver',()=>{uboxDlg(ub);return ''},'cls']]},body,html);return ''}]);
    }
    if(typeof NEIGHBOR_UTILS!=='undefined')ops.push(...NEIGHBOR_UTILS.boxOptions(ub));
    const ownedBiz=typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure?Object.values(BIZ_ECO.ensure().businesses||{}).find(b=>b&&b.owner==='Jugador'&&b.bId===id):null;
    if(ownedBiz)ops.push([`🏪 Gestionar negocio (${ownedBiz.name})`,()=>{BIZ_ECO.openManagerDlg('mis_negocios',ownedBiz.id);return ''}]);
    return ops}};
  const ops=o.o();
  const badge=label=>{const m=String(label).match(/(\+?\$[\d,]+)/);if(m)return m[1];if(/cortar breaker/i.test(label))return toolOk?'⚠️ Riesgo':'🔒 Herramienta';if(/reconectar/i.test(label))return toolOk?'🔧 Reconectar':'🔒 Herramienta';if(/tablero/i.test(label))return 'Inspeccionar';return 'Operar'};
  const actionHtml=`<div class="storefront"><div class="store-hero"><small>UBOX · SERVICIOS DEL EDIFICIO</small><strong>${esc(ub.b.n)}</strong><span>Caja física exterior de conexiones eléctricas, agua y red.</span><div class="store-balances"><b>${pw?'🟢':'🔴'} Electricidad: ${pw?'Activa':'Cortada'}</b><b>${wa?'💧 Agua: Activa':'💧 Agua: Sin presión'}</b><b>${nt?'📡 Red: En línea':'📡 Red: Desconectada'}</b><b>🔧 ${toolOk?'Herramienta aislada OK':'Sin herramienta'}</b></div></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}<div class="store-list">${ops.map(([label],index)=>{const danger=/cortar breaker/i.test(label),icon=/reconectar|breaker|balancear/i.test(label)?'⚡':/generador|repostar/i.test(label)?'🔋':/válvula|agua/i.test(label)?'💧':/nodo|red/i.test(label)?'📡':/tablero/i.test(label)?'📊':'🔧',detail=danger?'Interrumpe físicamente la electricidad del local; puede generar testigos y consecuencias.':/reconectar/i.test(label)?'Sube el disyuntor físico y restaura el suministro eléctrico.':/balancear/i.test(label)?'Ajuste técnico de medidor y fusibles (requiere curso eléctrico).':/generador|repostar/i.test(label)?'Control físico de respaldo eléctrico y combustible.':/válvula/i.test(label)?'Intervención directa sobre la llave y tubería del sector.':/nodo/i.test(label)?'Reinicio físico de la caja de red del sector.':'Gestiona las conexiones físicas de este edificio.';return `<div class="store-entry"><button type="button" class="store-product${danger?' store-danger':''}" data-ubox-action="${index}"><span class="store-icon" aria-hidden="true">${icon}</span><span class="store-copy"><strong>${esc(label)}</strong><small>${detail}</small></span><span class="store-price">${esc(badge(label))}</span></button></div>`}).join('')}</div></div>`;
  show({...o,modal:1,o:()=>[]},body,actionHtml);
  if(typeof document!=='undefined')document.querySelectorAll('#dv [data-ubox-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=ops[Number(button.dataset.uboxAction)];if(!action)return;
    const before=cur,result=action[1]();if(cur!==before)return;
    uboxDlg(ub,result===undefined||result===null?'':String(result),false);
  }));
}
// ---------- Sistema de Turnos y Trabajos con Barra de Progreso en Vivo ----------
function timedJob(title,gameMinutes,onComplete,npcRelieved=''){
  return WORK_SHIFT.start({title,gameMinutes,onComplete,npcRelieved,timed:true,
    durationSec:Math.max(4,gameMinutes/18)});
}
const WORK_SHIFT={
  isActive(){return !!this.active},
  active:null,
  isRelieved(npcName){
    return !!(this.active&&this.active.npcRelieved&&this.active.npcRelieved===npcName);
  },
  _hud(){
    if(typeof document==='undefined')return null;
    return document.getElementById('workShiftHud');
  },
  _render(){
    const el=this._hud();if(!el)return;
    const a=this.active;
    if(!a){el.hidden=true;el.classList.remove('paused');return;}
    el.hidden=false;
    el.classList.toggle('paused',!!a.paused);
    const pct=Math.min(100,Math.max(0,Math.round((a.elapsedSec/Math.max(0.1,a.durationSec))*100)));
    const tEl=document.getElementById('workShiftTitle');
    const pEl=document.getElementById('workShiftPct');
    const fEl=document.getElementById('workShiftFill');
    const sEl=document.getElementById('workShiftSub');
    if(tEl)tEl.textContent=a.title||'💼 Trabajando';
    if(pEl)pEl.textContent=`${pct}%`;
    if(fEl)fEl.style.width=`${pct}%`;
    if(sEl)sEl.textContent=a.paused?'⚠️ ¡Regresa al puesto de trabajo para continuar el turno!':(a.subtitle||'En progreso...');
  },
  start(cfg){
    if(this.active)return '⏳ Ya tienes un turno en curso. Termínalo o cancélalo antes de empezar otro.';
    if(!cfg.timed&&!cfg.npcRelieved&&typeof ACTIVITIES!=='undefined')return ACTIVITIES.shift(cfg);
    const hud=this._hud();
    // En entornos de prueba sin DOM de juego, resuelve síncronamente para mantener compatibilidad
    if(!hud){
      if(cfg.gameMinutes&&typeof adv==='function')adv(cfg.gameMinutes,'work');
      const res=typeof cfg.onComplete==='function'?cfg.onComplete():'';
      return res||'';
    }
    this.active={
      title:cfg.title||'💼 Turno laboral',
      subtitle:cfg.subtitle||'Trabajando en tu turno...',
      durationSec:Math.max(2,Number(cfg.durationSec)||6.5),
      elapsedSec:0,
      gameMinutes:cfg.gameMinutes===undefined?180:Math.max(0,Number(cfg.gameMinutes)||0),
      advancedMin:0,
      anim:cfg.anim||'use',
      stayPos:cfg.stayPos||(typeof pl!=='undefined'?{x:pl.x,z:pl.z}:null),
      maxRadius:Number(cfg.maxRadius)||8,
      npcRelieved:cfg.npcRelieved||'',
      onComplete:cfg.onComplete||null,
      onCancel:cfg.onCancel||null,
      paused:false,
      animCd:0
    };
    if(typeof cfg.onStart==='function')cfg.onStart();
    if(typeof closeDlg==='function')closeDlg();
    if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,this.active.anim,2.4);
    this._render();
    if(typeof toast==='function')toast(`⏳ ${this.active.title} iniciado.`);
    return '';
  },
  tick(dt){
    const a=this.active;if(!a||!(dt>0))return;
    if(a.stayPos&&typeof pl!=='undefined'){
      const dist=Math.hypot((pl.x||0)-a.stayPos.x,(pl.z||0)-a.stayPos.z);
      a.paused=dist>a.maxRadius;
    }else{
      a.paused=false;
    }
    if(a.paused){this._render();return;}
    a.elapsedSec=Math.min(a.durationSec,a.elapsedSec+dt);
    a.animCd-=dt;
    if(a.animCd<=0&&typeof anm==='function'&&typeof pl!=='undefined'){
      a.animCd=2.1;
      anm(pl,a.anim,2.2);
    }
    const targetMin=Math.floor((a.elapsedSec/a.durationSec)*a.gameMinutes);
    const stepMin=targetMin-a.advancedMin;
    if(stepMin>=5&&typeof adv==='function'){
      a.advancedMin+=stepMin;
      adv(stepMin,'work');
    }
    this._render();
    if(a.elapsedSec>=a.durationSec){
      const rem=a.gameMinutes-a.advancedMin;
      if(rem>0&&typeof adv==='function')adv(rem,'work');
      const doneCb=a.onComplete;
      this.active=null;
      this._render();
      const msg=typeof doneCb==='function'?doneCb():'';
      if(msg&&typeof toast==='function')toast(msg);
    }
  },
  cancel(){
    const a=this.active;if(!a)return;
    const cancelCb=a.onCancel;
    this.active=null;
    this._render();
    if(typeof cancelCb==='function')cancelCb();
    if(typeof toast==='function')toast('❌ Turno cancelado antes de completarlo (sin pago).');
  }
};
// ---------- Sistema de Educación, Cursos Técnicos y Carrera Laboral (delegado al motor EDU en 16-education.js) ----------
function eduMult(trade){if(typeof EDU!=='undefined')return EDU.salaryMult(trade);return S.edu.lvl>=2?1.3:S.edu.lvl===1?1.15:1}
function eduDlg(online){if(typeof EDU!=='undefined'){EDU.openMenu(!!online,'resumen');return}show({n:'🎓 Instituto Técnico Cero',o:()=>[]},'Sistema educativo cargando...')}
function workBank(){const h=S.t/60;if(h<7.5||h>18)return 'El Banco atiende turnos de 7:30 a 18:00.';
  const acc=typeof EDU!=='undefined'?EDU.checkJobAccess('adm',3,60,false):{ok:!!S.edu.courses.fin,payFactor:1,reason:'Requisito: certificación Contabilidad y Finanzas.'};
  if(!acc.ok)return `Requisito: ${acc.reason}`;
  if(!S.idDoc||S.wanted||S.charges.length)return 'El Banco exige Cédula Insular y expediente policial limpio.';
  if(S.y<55)return 'Higiene mínima 55% para atención bancaria.';if(S.e<26)return 'Estás agotado.';
  const pay=Math.round(24*eduMult('adm')*acc.payFactor)+3;
  return WORK_SHIFT.start({title:'📊 Turno Analista Bancario',subtitle:'Atendiendo cuentas y reportes en el Banco de Cero',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:()=>{
    S.m+=pay;S.e=Math.max(0,S.e-22);S.y=Math.max(0,S.y-6);S.shifts++;H('m',4);H('k',2);
    if(typeof HUELLA!=='undefined')HUELLA.practice('adm','work_bank',{diff:3,tool:1});
    if(typeof EDU!=='undefined')EDU.recordWorkExp('adm',1);
    checkCh();
    return `📊 Turno de Analista Bancario (${acc.mode==='empirical'?'experiencia práctica':'certificado'}) completado: +$${pay}.`;
  }});}
function workSysCorp(){const h=S.t/60;if(h<7||h>19)return 'Turnos de Sistemas de 7:00 a 19:00.';
  const acc=typeof EDU!=='undefined'?EDU.checkJobAccess('inf',3,55,true):{ok:!!(S.edu.courses.prog&&(S.edu.lvl||0)>=1),payFactor:1,reason:'Requisito: Informática + Bachillerato.'};
  if(!acc.ok)return `Requisito: ${acc.reason}`;
  if(S.y<50)return 'Higiene mínima 50%.';if(S.e<26)return 'Estás agotado.';
  const pay=Math.round(26*eduMult('inf')*acc.payFactor)+(S.idDoc&&!S.wanted?3:0);
  return WORK_SHIFT.start({title:'💻 Turno Analista de Sistemas',subtitle:'Manteniendo servidores en Torre Consorcio',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:()=>{
    S.m+=pay;S.e=Math.max(0,S.e-22);S.y=Math.max(0,S.y-6);S.shifts++;H('k',4);H('m',3);
    if(typeof HUELLA!=='undefined')HUELLA.practice('inf','work_syscorp',{diff:3,tool:1});
    if(typeof EDU!=='undefined')EDU.recordWorkExp('inf',1);
    checkCh();
    return `💻 Turno Analista de Sistemas en Torre Consorcio (${acc.mode==='empirical'?'por experiencia':'certificado'}): +$${pay}.`;
  }});}
function workTechGrid(){const h=S.t/60;if(h<6||h>20)return 'Turnos técnicos de 6:00 a 20:00.';
  const acc=typeof EDU!=='undefined'?EDU.checkJobAccess('elec',3,45,false):{ok:!!S.edu.courses.elec,payFactor:1,reason:'Requisito: Electricidad y Redes.'};
  if(!acc.ok)return `Requisito: ${acc.reason}`;
  if(S.e<26)return 'Estás agotado.';
  const pay=Math.round(22*eduMult('elec')*acc.payFactor)+(S.idDoc&&!S.wanted?3:0);
  return WORK_SHIFT.start({title:'⚡ Turno Técnico Planta CERO',subtitle:'Calibrando circuitos y presión en Planta Cero-Agua y Luz',durationSec:6.5,gameMinutes:240,anim:'hammer',onComplete:()=>{
    S.m+=pay;S.e=Math.max(0,S.e-24);S.y=Math.max(0,S.y-12);S.shifts++;H('g',3);H('k',2);
    if(typeof HUELLA!=='undefined')HUELLA.practice('elec','work_grid',{diff:3,tool:1});
    if(typeof EDU!=='undefined')EDU.recordWorkExp('elec',1);
    if(typeof INFO_GOV!=='undefined'){INFO_GOV.grantRole('Jugador','ceroenergia','tecnico');INFO_GOV.grantRole('Jugador','ceroagua','tecnico')}
    checkCh();
    return `⚡ Turno Técnico en Planta Cero-Agua y Luz (${acc.mode==='empirical'?'práctico':'certificado'}): +$${pay}.`;
  }});}
function workCasino(){const h=S.t/60;if(h<10||h>23.5)return 'El Casino opera turnos de 10:00 a 23:30.';
  const acc=typeof EDU!=='undefined'?EDU.checkJobAccess('hosp',3,45,false):{ok:!!S.edu.courses.hosp,payFactor:1,reason:'Requisito: Hotelería e Idiomas.'};
  if(!acc.ok)return `Requisito: ${acc.reason}`;
  if(S.y<50&&S.outfit!==2)return 'Código VIP: higiene ≥ 50% o ropa Ejecutivo Negro.';if(S.e<24)return 'Estás agotado.';
  const tip=Math.round(1+Math.random()*2),pay=Math.round(24*eduMult('hosp')*acc.payFactor)+tip;
  return WORK_SHIFT.start({title:'🃏 Turno Casino Sol Dorado',subtitle:'Atendiendo mesas VIP y repartiendo fichas',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:()=>{
    S.m+=pay;S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-8);S.shifts++;H('m',3);
    if(typeof HUELLA!=='undefined')HUELLA.practice('com','work_casino',{diff:3});
    if(typeof EDU!=='undefined')EDU.recordWorkExp('hosp',1);
    checkCh();
    return `🃏 Turno Crupier / Host VIP en Casino Sol Dorado: +$${pay} (incluye $${tip} en fichas de propina).`;
  }});}
function muniAid(){if(S.st.aidD&&S.d-S.st.aidD<3)return `Ya cobraste ayuda social recientemente. Vuelve el día ${S.st.aidD+3}.`;
  if(!S.idDoc)return 'Secretaria Magaly: «Sin Cédula Insular no existe usted en el padrón municipal.»';
  if(S.m>120&&S.hon.g<12)return 'Magaly revisa tu cartera: «El programa es solo para residentes con menos de $120 o carta de Barrio Sur (Honor ≥12).»';
  S.st.aidD=S.d;S.m+=35;H('g',2);return 'Tras dos horas de fila y cuatro sellos recibes el bono municipal comunitario (+$35).'}
function workMuni(corrupt){const h=S.t/60;if(h<8||h>18)return 'El Ayuntamiento atiende turnos de 8:00 a 18:00.';
  if((S.edu.lvl||0)<1||!S.idDoc)return 'Requisito: Bachillerato (Instituto Técnico Cero) y Cédula Insular.';
  if(S.y<45)return 'Higiene mínima 45% para representar al Ayuntamiento.';if(S.e<25)return 'Estás agotado.';
  const pay=Math.round((corrupt?30:22)*eduMult());
  return WORK_SHIFT.start({title:'🏛️ Turno Inspector Municipal',subtitle:corrupt?'Recorriendo comercios en inspección «flexible»':'Inspeccionando comercios con rigor municipal',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:()=>{
    S.m+=pay;S.e=Math.max(0,S.e-22);S.y=Math.max(0,S.y-8);S.shifts++;if(typeof INFO_GOV!=='undefined')INFO_GOV.grantRole('Jugador','municipio','inspector');checkCh();
    if(corrupt){H('g',-6);H('k',4);H('c',3);news('Comerciantes denuncian cobros irregulares de inspectores municipales.');return `💰 Turno de Inspector «flexible»: cobraste peajes en comercios (+$${pay}, -6 Barrio).`}
    H('g',5);H('m',3);return `🏛️ Turno de Inspector Municipal honesto completado: +$${pay} (+5 Barrio, +3 Comerciantes).`
  }});}
function mayorDeal(kind){
  if(kind==='clean'){if(S.m<120)return 'El Alcalde sonríe: «Un aporte de campaña digno empieza en $120.»';S.m-=120;clearPolice();H('k',12);H('p',10);H('g',-8);news('Un contribuyente del Alcalde Aurelio vio su expediente desaparecer misteriosamente.');return 'Don Aurelio estrecha tu mano para la foto: «Aquí nadie vio nada, amigo.» Expediente policial y multas borrados.'}
  if(kind==='obra'){if(S.hon.g<20&&S.docs!==1)return 'El Alcalde ni te escucha: «Vuelve cuando muevas votos en Barrio Sur (Honor ≥20) o salgas en prensa.»';if(S.st.obraD===S.d)return 'Ya presionaste hoy al Ayuntamiento.';S.st.obraD=S.d;S.grid.fairMode=3;S.grid.eliteCut=0;S.grid.watCut=0;BLK=false;H('g',14);H('k',-6);news('¡Presión vecinal obliga al Alcalde Aurelio a devolver agua y luz a Barrio Sur por 3 días!');return 'Ante la presión de Barrio Sur, Aurelio firma la orden de emergencia: 3 días de luz y agua justa para Barrio Sur (+14 Barrio).'}
  if(kind==='kickback'){if((S.edu.lvl||0)<1&&S.hon.c<15)return 'El Contratista Tapia te mide: «Necesitamos alguien con título o fama en la calle (Calle ≥15) para firmar esto.»';if(S.st.kickD===S.d)return 'Ya firmaste una licitación fantasma hoy.';S.st.kickD=S.d;S.m+=140;H('g',-12);H('k',8);H('c',4);news('El Ayuntamiento aprobó otra obra fantasma millonaria en Barrio Sur.');return 'Firmas la recepción de un «parque ecológico» inexistente. Recibes +$140 de comisión bajo la mesa (-12 Barrio).'}
  if(kind==='sell'){if(!S.st.muniDocs||S.st.muniSold)return 'No tienes expediente municipal nuevo que negociar.';S.st.muniSold=1;S.m+=220;H('k',10);H('g',-15);news('Una investigación sobre desvíos del Ayuntamiento fue archivada súbitamente.');return 'Don Aurelio quema tus fotos en el cenicero y te pasa $220 en efectivo: «Sabía que eras inteligente.»'}
  return ''}
function utilDlg(flId,notice=''){const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2',isVip=fid==='apto_ciudad',pw=homePower(fid),wa=hasWater(isVip?'ciudad':'barrio',true);
  ensureWaterState();
  const lb=v=>v==='legal'?'✅ Legal (CERO)':v==='ilegal'?'⚠️ Ilegal (riesgo multa)':'❌ Desconectado';
  const ws=S.water.storage,nt=homeNet(fid);
  const residence=S.homeSys?.props?.[fid]?.n||({lomas_home:'Residencial Colina Verde',
    ensanche_apto:'Condominio Brisas del Sur',apto_ciudad:'Apartamento VIP',
    casa_barrio:'Casa Propia · Barrio Sur'})[fid]||'Cuarto alquilado · Barrio Sur';
  const invSt=typeof getInverterStatus==='function'?getInverterStatus(fid):{installed:!!S.util.inv,level:S.util.inv?1:0,pct:Math.round(S.util.invCharge||0),whNow:0,whMax:2500,nextTier:null};
  const body=`Servicios de tu vivienda (${residence}):\n• ⚡ Luz: ${isVip?'VIP 24/7':lb(S.util.luz)} ${S.util.inv?`+ 🔋 Inversor Nv.${invSt.level} (${invSt.pct}% · ${invSt.whNow}/${invSt.whMax} Wh)`:''} → ${pw?'Activa':'SIN LUZ'} · Consumo: ${(S.util.kwhUsed||0).toFixed(2)} kWh\n• 💧 Agua: ${isVip?'VIP 24/7':lb(S.util.agua)} ${S.util.tinaco?'+ 🛢️ Tinaco 450L':''} → ${wa?'Activa':'SIN AGUA'}\n• 💧 Almacenamiento: Tinaco ${ws.tinacoLevel||0}/${ws.tinacoCapacity||450}L · Cisterna ${ws.cisternaLevel||0}/${ws.cisternaCapacity||1000}L · Agua potable ${ws.potable||0}L\n• 📡 Wi-Fi de vivienda: ${isVip?'Fibra VIP':lb(S.util.net)} ${S.util.fibra?'+ 🚀 Fibra':''} → ${nt?'En línea':'Sin red'}`;
  const o={n:'🔌 Servicios CERO y Mejoras',o:()=>{const ops=[];
    if(!isVip){
      if(S.util.luz!=='legal')ops.push(['⚡ Contratar Cero-Luz Legal ($20 + recibo)',()=>{if(S.util.luz==='legal')return 'Contrato vigente.';if(S.m<20)return 'Necesitas $20.';S.m-=20;S.util.luz='legal';H('k',2);if(typeof save==='function')save();utilDlg(fid,'Contrato Cero-Luz activo. Pagaste $20. Recibo de $14 cada 4 días.');return ''}]);
      if(S.util.luz!=='ilegal')ops.push(['⚡ Enganchar luz ilegal del poste ($15 · $0/mes, riesgo)',()=>{if(S.m<15)return 'Necesitas $15 para cables.';S.m-=15;S.util.luz='ilegal';H('c',2);H('k',-3);utilDlg(fid);return ''}]);
      if(S.util.agua!=='legal')ops.push(['💧 Contratar Cero-Agua Legal ($18 + recibo)',()=>{if(S.m<18)return 'Necesitas $18.';S.m-=18;S.util.agua='legal';H('k',2);utilDlg(fid);return ''}]);
      if(S.util.agua!=='ilegal')ops.push(['💧 Toma ilegal de tubo madre ($20 · $0/mes, riesgo)',()=>{if(S.m<20)return 'Necesitas $20.';S.m-=20;S.util.agua='ilegal';H('c',2);utilDlg(fid);return ''}]);
      if(S.util.net!=='legal')ops.push(['📡 Contratar Internet Cero-Net ($25 · trabajo remoto)',()=>{if(S.m<25)return 'Necesitas $25.';S.m-=25;S.util.net='legal';H('k',2);utilDlg(fid);return ''}]);
      if(typeof NEIGHBOR_UTILS!=='undefined')ops.push(['📡 Ver redes vecinas y medidor',()=>{NEIGHBOR_UTILS.openHome();return ''}]);
      if(!S.util.inv)ops.push(['🔋 Instalar Inversor con Baterías ($140 · inmune a apagones)',()=>{if(S.m<140)return 'Necesitas $140.';S.m-=140;S.util.inv=1;S.util.invLevel=1;S.util.invCharge=100;S.util.invWhMax=2500;toast('🔋 Inversor instalado al 100%: respalda tu vivienda durante apagones.');utilDlg(fid);return ''}]);
      else{
        ops.push([`🔋 Ver estado del Inversor (${invSt.pct}% · ${invSt.whNow}/${invSt.whMax} Wh)`,()=>{if(typeof openInverterDlg==='function')openInverterDlg(fid);return ''}]);
        if(invSt.nextTier)ops.push([`⬆️ Mejorar Inversor a ${invSt.nextTier.n} ($${invSt.nextTier.cost})`,()=>{const r=upgradeInverter();if(r.ok&&typeof toast==='function')toast(r.msg);return r.msg}]);
      }
      if(!S.util.tinaco)ops.push(['🛢️ Instalar Tinaco de 450L ($180 · reserva doméstica)',()=>{ensureWaterState();if(S.m<180)return 'Necesitas $180.';S.m-=180;S.util.tinaco=1;S.water.storage.tinaco=1;S.water.storage.tinacoLevel=450;S.util.agua='legal';toast('🛢️ Tinaco instalado y lleno: reserva para 450 litros.');utilDlg(fid);return ''}]);
      if(!S.water.storage.cisterna)ops.push(['🚰 Instalar Cisterna de 1000L ($500 · alta reserva)',()=>{ensureWaterState();if(S.m<500)return 'Necesitas $500.';S.m-=500;S.water.storage.cisterna=1;S.water.storage.cisternaLevel=1000;S.util.agua='legal';toast('🚰 Cisterna instalada y llena: reserva para 1000 litros.');utilDlg(fid);return ''}]);
      if(S.util.tinaco&&S.water.storage.cisterna&&S.water.storage.cisternaLevel>0&&S.water.storage.tinacoLevel<S.water.storage.tinacoCapacity)ops.push(['⚙️ Bombear agua de Cisterna → Tinaco (consume luz/inversor)',()=>{const r=pumpCisternaToTinaco(150,fid);return r.ok?`⚙️ Bomba activada: subieron ${r.moved}L al tinaco (energía: ${r.powerSource}${r.powerSource==='inversor'?` · batería ${Math.round(r.invCharge)}%`:''}).`:r.reason}]);
      if(S.util.tinaco&&S.water.storage.tinacoLevel<S.water.storage.tinacoCapacity)ops.push(['💧 Llenar Tinaco desde la red ($8)',()=>{ensureWaterState();if(!hasWater(fid==='apto_ciudad'?'ciudad':'barrio',true))return 'No hay presión disponible para llenar el tinaco.';if(S.m<8)return 'Necesitas $8.';S.m-=8;S.water.storage.tinacoLevel=S.water.storage.tinacoCapacity;S.water.storage.potable=Math.max(S.water.storage.potable||0,S.water.storage.tinacoLevel);toast('💧 Tinaco llenado con agua de red.');utilDlg(fid);return ''}]);
      if(!S.util.fibra)ops.push(['🚀 Mejorar a Fibra Óptica ($60 · +$12 remoto + estable)',()=>{if(S.m<60)return 'Necesitas $60.';S.m-=60;S.util.fibra=1;S.util.net='legal';toast('🚀 Fibra óptica instalada.');utilDlg(fid);return ''}]);
    }
    if(isVip&&typeof NEIGHBOR_UTILS!=='undefined')ops.push(['📡 Ver redes vecinas y medidor',()=>{NEIGHBOR_UTILS.openHome();return ''}]);
    const atThisHome=typeof HOME!=='undefined'&&HOME.isAtProperty?HOME.isAtProperty(fid):false;
    if(atThisHome&&typeof HOME!=='undefined'&&HOME.openMyHomeDlg)ops.push(['🏠 Gestionar Vivienda y Muebles',()=>{HOME.openMyHomeDlg(fid,'',{returnTo:'ubox'});return ''}]);
    return ops}};
  const ops=o.o(),improvements=[S.util.inv?`Inversor Nv.${invSt.level} ${invSt.pct}%`:'',S.util.tinaco?`Tinaco ${Math.round(ws.tinacoLevel||0)}/${ws.tinacoCapacity||450}L`:'',ws.cisterna?`Cisterna ${Math.round(ws.cisternaLevel||0)}/${ws.cisternaCapacity||1000}L`:'',S.util.fibra?'Fibra óptica':''].filter(Boolean);
  const icon=label=>/luz|inversor/i.test(label)?'⚡':/agua|tinaco|cisterna/i.test(label)?'💧':/internet|red|fibra/i.test(label)?'📡':/vivienda/i.test(label)?'🏠':'🔌';
  const badge=label=>{const m=String(label).match(/(\$[\d,]+)/);if(m)return m[1];if(/vivienda/i.test(label))return 'Abrir';return 'Configurar'};
  const actionHtml=`<div class="storefront"><div class="store-hero"><small>UBOX · SERVICIOS DEL HOGAR</small><strong>${esc(residence)}</strong><span>Caja física de acometidas eléctricas, agua, reservas y red.</span><div class="store-balances"><b>${pw?'🟢':'🔴'} Electricidad: ${pw?'Activa':'Cortada'}</b><b>${wa?'💧 Agua: Activa':'💧 Agua: Sin presión'}</b><b>${nt?'📡 Red: En línea':'📡 Red: Desconectada'}</b><b>🔧 Infraestructura: ${improvements.length?improvements.map(esc).join(' · '):'Básica'}</b></div></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}<div class="store-list">${ops.map(([label],index)=>{const danger=/ilegal|enganchar|toma ilegal/i.test(label);return `<div class="store-entry"><button type="button" class="store-product${danger?' store-danger':''}" data-home-utility-action="${index}"><span class="store-icon" aria-hidden="true">${icon(label)}</span><span class="store-copy"><strong>${esc(label)}</strong><small>${danger?'Conexión clandestina: sin factura mensual, pero expone a multas y corte.':/tinaco|cisterna|inversor|fibra/i.test(label)?'Instalación física permanente en la acometida de tu vivienda.':/vivienda/i.test(label)?'Abre la gestión de muebles, electrodomésticos y ampliaciones.':'Servicio residencial regulado en el medidor de tu vivienda.'}</small></span><span class="store-price">${esc(badge(label))}</span></button></div>`}).join('')}</div></div>`;
  show({...o,modal:1,o:()=>[]},body,actionHtml);
  if(typeof document!=='undefined')document.querySelectorAll('#dv [data-home-utility-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=ops[Number(button.dataset.homeUtilityAction)];if(!action)return;
    const before=cur,result=action[1]();if(cur!==before)return;
    utilDlg(fid,result===undefined||result===null?'':String(result));
  }));
}
function remoteWork(flId,mounted=false){const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  if(fid==='cuarto_p2'&&S.rent<S.d)return '🔒 Primero debes alquilar el cuarto ($45 / 7 días) en la recepción de Casa de Cuartos para usar el escritorio.';
  const hasLaptop=mounted||S.inv.includes('laptop')||(S.appliances&&S.appliances.laptop)||(fid==='apto_ciudad');
  if(!hasLaptop)return '💻 Necesitas comprar un Portátil CeroBook ($165 en CeroShop online o Empeño El Gato) para hacer trabajo remoto.';
  if(!homePower(fid))return '⚡ No hay luz en tu vivienda para encender la computadora.';
  if(!homeNet(fid))return '📡 No tienes Internet activo. Contrata Cero-Net (o piratea Wi-Fi) en el Panel de Servicios.';
  if(S.e<22)return 'Estás demasiado cansado para trabajar en pantalla.';
  if(WORK_SHIFT.isActive())return 'Ya tienes un turno en curso.';
  const pwrUse=consumeHomePower(220,fid,'trabajo remoto PC');
  if(!pwrUse.ok)return pwrUse.reason;
  const base=fid==='apto_ciudad'?75:fid==='casa_barrio'?58:45;
  const bon=(S.idDoc&&!S.wanted&&!S.charges.length?10:0)+(S.util.fibra||fid==='apto_ciudad'?12:0)+(S.edu.courses.prog?28:0);
  const total=base+bon;
  return timedJob('Trabajo remoto',180,()=>{
  const bankReady=typeof bankAccounts!=='function'||bankAccounts().cero;
  if(typeof PHYS!=='undefined'){
    PHYS.payToBank({bank:'cero',amount:total,employer:'Clientes Remotos Cero-Net',concept:`Trabajo remoto freelance (${fid})`});
  }else if(bankReady){S.banks=S.banks||{cero:0,coop:0};S.banks.cero=(S.banks.cero||0)+total;syncBankTotal()}else S.m+=total;
  S.e=Math.max(0,S.e-20);S.shifts++;H('m',2);checkCh();
  return `💻 Turno freelance remoto completado (3h): +$${total} ${bankReady?'depositados en Banco de Cero':'pagados en efectivo; abre una cuenta para recibir depósitos'}${bon?' (incluye bonos Cédula/Fibra/Informática)':''}.`})}
function gridPanelDlg(src){const eSt=BLK?'⚠️ Apagón general':S.grid.eliteCut&&!S.grid.fairMode?'🔴 Desviada a Costa Dorada (Barrio Sur a oscuras)':'🟢 Estable';
  const wSt=S.grid.watCut&&!S.grid.fairMode?'🔴 Escasez en Barrio Sur (desviada a Hotel/Casino)':'🟢 Presión normal';
  const nSt=S.grid.netCut?'🔴 Restringida por Consorcio':'🟢 Cero-Net activa';
  const body=`RED CENTRAL CERO (${src==='planta'?'Planta Cero-Agua y Luz · Zona Industrial':'Torre Consorcio Cero · Piso 18'}):\n• ⚡ Cero-Luz: ${eSt}\n• 💧 Cero-Agua (Acueducto): ${wSt}\n• 📡 Cero-Net (Internet): ${nSt}\n• Prioridad actual: ${S.grid.fairMode?'⚖️ Distribución justa (Barrio Sur incluido)':'👑 VIP Élites (Costa Dorada y Distrito Central primero)'}`;
  const html=`<div class="card"><h4><span>🌐 Red Central CERO</span><span>${S.grid.fairMode?'⚖️ Justa':'👑 Élite VIP'}</span></h4><div class="kv">`
    +`<div class="kvi"><small>⚡ Cero-Luz</small><strong>${BLK||S.grid.eliteCut?'🔴 Corte Barrio':'🟢 Estable'}</strong></div>`
    +`<div class="kvi"><small>💧 Cero-Agua</small><strong>${S.grid.watCut?'🔴 Escasez Sur':'🟢 Normal'}</strong></div>`
    +`<div class="kvi"><small>📡 Cero-Net</small><strong>${S.grid.netCut?'🔴 Restringida':'🟢 4G/Fibra'}</strong></div>`
    +`<div class="kvi"><small>Origen</small><strong>Planta Puerto + Torre P18</strong></div></div></div>`;
  const hasGridSkill=!!(S.edu.courses.elec||S.edu.courses.inf||(S.huella&&((S.huella.trades.elec||0)>=15||(S.huella.trades.inf||0)>=15))||S.inv.includes('usb'));
  const guardOn=src==='planta'&&!(S.st&&S.st.plantaBribe>=S.d);
  const o={n:'🌐 Control Red CERO (Luz / Agua / Internet)',o:()=>[
    ...(guardOn?[['💵 Distraer / Sobornar al Guardia de Planta ($45 · paso libre hoy)',()=>{if(S.m<45)return 'Necesitas $45 para distraer al guardia.';S.m-=45;S.st.plantaBribe=S.d;return 'El guardia mira hacia el muelle mientras guarda los $45: «Tienes 5 minutos, yo no vi nada.»'}]]:[]),
    ...(BLK||S.grid.eliteCut||S.grid.watCut||S.grid.netCut||!S.grid.fairMode?[[`⚖️ Redirigir Luz, Agua y Red a Barrio Sur (${hasGridSkill?'✅ Capacitado':'🔒 req. curso Elec/Inf, Oficio o USB'})`,()=>{
      if(!hasGridSkill)return '🔒 Panel encriptado y válvulas de alta presión: necesitas el curso de Electricidad/Informática, experiencia técnica (HUELLA) o un USB Cero-OS para operarlo sin reventar la tubería.';
      if(guardOn&&!S.inv.includes('usb')){
        const gNpc=findNpc('Guardia Planta CERO');if(gNpc)shout(gNpc,'¡Sabotaje en la planta! ¡Alto ahí!',3.2);
        addCrime(2,'Sabotaje e intrusión en Planta CERO',75,true);
        return '🚨 ¡El Guardia de Planta CERO te sorprendió tocando las válvulas! Sonó la alarma y viene la policía (soborna al guardia o usa USB Cero-OS en sigilo).';
      }
      BLK=false;if(BLK_EV){BLK_EV.peds.forEach(p2=>p2.gone=1);BLK_EV=null}S.grid.eliteCut=0;S.grid.watCut=0;S.grid.netCut=0;S.grid.fairMode=2;H('g',10);H('k',-8);
      if(typeof HUELLA!=='undefined')HUELLA.practice('elec','grid_redirect',{diff:3,tool:1});
      news('¡Alguien abrió las válvulas de Cero-Agua y redirigió la luz hacia Barrio Sur!');
      if(!S.inv.includes('usb'))addCrime(1,'Manipulación de red CERO',55,false);
      return `¡Válvulas y disyuntores equilibrados! Barrio Sur recupera agua, luz e internet${S.inv.includes('usb')?' (tu USB Cero-OS borró el rastro)':''}.`}]]:[]),
    ['💻 Hackear cámaras de seguridad (USB Cero-OS · 3m)',()=>hackTarget('cams',src)],
    ['📊 Ver informe de desvío hacia Costa Dorada',()=>'INFORME INTERNO CERO-GRID:\n• 62% del caudal del Acueducto se reserva para piscinas del Hotel Sol Dorado y fuentes de Distrito Central.\n• Cuando el Casino Sol Dorado entra en pico nocturno, se apaga el circuito de Barrio Sur.\n• Solución oficial sugerida al ciudadano: «Compre un apartamento en Residencial Mirador.»']]};
  show(o,body,html)}
// ---------- Minijuegos de Apuestas (Calle, Tragamonedas, Blackjack, Ruleta) ----------
const DICE_IC=['','⚀','⚁','⚂','⚃','⚄','⚅'];
function diceDlg(host,last){const res=last||null;
  const html=res?`<div class="card"><h4><span>🎲 Dados Callejeros · ${esc(host)}</span><span>${res.win?'🏆 GANASTE':'💸 PERDISTE'}</span></h4><div class="reels"><div class="reel">${DICE_IC[res.a]}</div><div class="reel">${DICE_IC[res.b]}</div></div><div style="text-align:center;font-weight:800">Suma: ${res.a+res.b} — ${esc(res.msg)}</div></div>`
    :`<div class="card"><h4><span>🎲 Dados Callejeros (7-11)</span><span>${esc(host)}</span></h4><div>Saca <b>7 u 11</b> (x2) o <b>Dobles</b> (x2.5). Si sacas <b>2, 3 o 12</b> pierdes; otro número te devuelve la mitad.</div></div>`;
  const roll=bet2=>{if(S.m<bet2)return `No tienes $${bet2} para apostar.`;S.m-=bet2;const a=1+(Math.random()*6|0),b=1+(Math.random()*6|0),sm=a+b;let gain=0,msg2='';
    if(sm===7||sm===11){gain=bet2*2;msg2=`¡Natural ${sm}! Cobras +$${gain}.`}
    else if(a===b){gain=Math.round(bet2*2.5);msg2=`¡Dobles ${a}-${b}! Cobras +$${gain}.`}
    else if(sm===2||sm===3||sm===12){msg2=`Craps (${sm}). La calle se queda tus $${bet2}.`}
    else{gain=Math.round(bet2*.5);msg2=`Punto ${sm}: recuperas $${gain}.`}
    S.m+=gain;if(gain>bet2)H('c',1);if(S.ev==='redada'&&Math.random()<.28)addCrime(1,'Apuestas callejeras ilegales',35,true);
    diceDlg(host,{a,b,win:gain>=bet2,msg:msg2});return ''};
  show({n:`🎲 Dados Callejeros · ${host}`,o:()=>[[`🎲 Tirar por $5 (tienes $${S.m})`,()=>roll(5)],[`🎲 Tirar por $15`,()=>roll(15)],[`🎲 Tirar por $30`,()=>roll(30)]]},res?res.msg:'Apuesta callejera de dados 7-11.',html)}
function cupsDlg(){
  show({n:'🥤 Tres vasitos',o:()=>[10,25].map(bet=>['Seguir la bolita · PC$ '+bet,()=>ACTIVITIES.cups(bet)])},
    'Mira dónde se esconde la bolita y sigue los intercambios. Acierta y cobras ×2.5.');
}
function slotMultiplier([a,b,c]){
  if(a===b&&b===c)return [5,5,5,12,20,25][a];
  return a===b||a===c||b===c?1.4:0;
}
const SL_SYM=['🍒','🍋','🥥','🔔','💎','7️⃣'];
function slotDlg(bId,place,vip,last){const b=B.find(x=>x.int&&x.int.id===bId),d=b?b.sty:'barrio';
  if(!hasPower(bId,d)){show({n:`🎰 Tragamonedas · ${place}`,o:()=>[]},`⚡ La máquina tragamonedas de ${place} está apagada: no hay luz en este local ahora mismo.`);return}
  const bets=vip?[50,150]:[5,15,30],r=last||{s:['🍒','💎','7️⃣'],msg:'Par ×1.4 · Fruta ×5 · 🔔 ×12 · 💎 ×20 · 7️⃣ ×25',win:false};
  const html=`<div class="card"><h4><span>🎰 ${esc(place)}</span><span>💵 $${S.m}</span></h4><div class="reels">${r.s.map(x=>`<div class="reel">${x}</div>`).join('')}</div><div style="text-align:center;font-weight:800;color:${r.win?'var(--ok)':'var(--tx)'}">${esc(r.msg)}</div></div>`;
  const spin=bet=>MINIGAME_ENGINE.start({id:'slots',title:'Tragamonedas',bet,energy:1,minutes:2,
    check:()=>hasPower(bId,d)?'':'Máquina sin luz.',
    settle(win,{gain=0},interrupted){if(!interrupted)S.m+=gain}
  },g=>{
    const draw=()=>{const x=Math.random();return x<.28?0:x<.52?1:x<.72?2:x<.86?3:x<.95?4:5};
    const roll=[draw(),draw(),draw()],gain=Math.round(bet*slotMultiplier(roll));
    const reels='<div class="reels mg-spin">'+roll.map(i=>'<div class="reel">'+SL_SYM[i]+'</div>').join('')+'</div>';
    g.draw(reels,[],'Girando…');
    let time=0;
    g.animate(dt=>{
      if((time+=dt)>1.3)g.finish(gain>0,roll.map(i=>SL_SYM[i]).join(' ')+' · Cobras PC$ '+gain,{gain});
    });
  });
  const hackSlot=()=>{if(!S.inv.includes('usb'))return 'Necesitas el USB Hackeador Cero-OS.';if(S.st['hsl_'+bId]===S.d)return 'Esta máquina ya bloqueó el puerto hoy.';
    S.st['hsl_'+bId]=S.d;const cam=camActive(bId),ok=Math.random()<(cam&&!S.mask?.35:.75);
    if(ok){const g=vip?220:65;S.m+=g;H('c',5);slotDlg(bId,place,vip,{s:['7️⃣','7️⃣','7️⃣'],win:true,msg:`💻 ¡Jackpot forzado con USB Cero-OS! +$${g}`});return ''}
    addCrime(2,`Hackeo de tragamonedas en ${place}`,85,true);return '¡Saltó la alarma de la máquina! Seguridad avisó a la Policía.'};
  show({n:`🎰 Tragamonedas · ${place}`,o:()=>bets.map(bt=>[`🎰 Girar por $${bt}`,()=>spin(bt)]).concat(S.inv.includes('usb')?[['💻 Hackear tragamonedas (USB Cero-OS)',hackSlot]]:[])},r.msg,html)}
let BJ=null;
function bjVal(hand){let s=0,a=0;for(const c of hand){if(c.r==='A'){s+=11;a++}else if(['K','Q','J'].includes(c.r))s+=10;else s+=Number(c.r)}while(s>21&&a>0){s-=10;a--}return s}
function bjDeck(){
  return MINIGAME_ENGINE.shuffle(['♠','♥','♦','♣'].flatMap(s=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'].map(r=>({r,s}))));
}
function bjDraw(){return BJ.deck.pop()}
function bjCardsHtml(arr,hide2){return arr.map((c,i)=>hide2&&i===1?'<span class="pcard">🂠</span>':`<span class="pcard${c.s==='♥'||c.s==='♦'?' red':''}">${c.r}${c.s}</span>`).join('')}
function bjDlg(note){if(S.y<40&&S.outfit!==2){show({n:'🃏 Blackjack 21 · Casino Sol Dorado',o:()=>[]},'El portero del Casino te mira de arriba abajo: «Código de vestimenta VIP: higiene mínima 40% o ropa Ejecutivo Negro.»');return}
  if(BJ&&BJ.owner!==S)BJ=null;
  const st=BJ;
  const html=st?`<div class="card mg-blackjack"><h4><span>🃏 Blackjack 21 · Apuesta $${st.bet}</span><span>💵 $${S.m}</span></h4><div><small style="color:var(--mut)">Crupier (${st.over?bjVal(st.d):'?'})</small><div>${bjCardsHtml(st.d,!st.over)}</div></div><div style="margin-top:6px"><small style="color:var(--mut)">Tu mano (${bjVal(st.p)})</small><div>${bjCardsHtml(st.p,false)}</div></div>${note?`<div style="margin-top:6px;font-weight:800;color:var(--ac)">${esc(note)}</div>`:''}</div>`
    :`<div class="card"><h4><span>🃏 Blackjack 21 · Sol Dorado</span><span>💵 $${S.m}</span></h4><div>Acércate a <b>21</b> sin pasarte. Blackjack natural paga <b>2.5x</b>.</div></div>`;
  const start=bt=>{if(S.m<bt)return `No tienes $${bt}.`;if(BJ&&!BJ.over)return '';
    if(S.e<1)return 'Te falta energía.';
    S.e--;S.m-=bt;adv(5);BJ={bet:bt,p:[],d:[],over:0,deck:bjDeck(),owner:S};
    BJ.p.push(bjDraw(),bjDraw());BJ.d.push(bjDraw(),bjDraw());
    if(bjVal(BJ.d)===21){BJ.over=1;const tie=bjVal(BJ.p)===21;if(tie)S.m+=bt;bjDlg(tie?'Empate natural.':'Blackjack del crupier.');return ''}
    if(bjVal(BJ.p)===21){BJ.over=1;const g=Math.round(bt*2.5);S.m+=g;anm(pl,'cheer',2.5);bjDlg(`🎉 ¡BLACKJACK NATURAL! Cobras +$${g}.`);return ''}
    bjDlg('Tu turno: ¿Pides carta o te plantas?');return ''};
  const hit=()=>{if(BJ!==st||BJ.over)return '';BJ.p.push(bjDraw());const v=bjVal(BJ.p);if(v>21){BJ.over=1;bjDlg(`💥 Te pasaste (${v}). Pierdes $${BJ.bet}.`);return ''}if(v===21)return stand();bjDlg(`Tienes ${v}. ¿Otra carta?`);return ''};
  const stand=()=>{if(BJ!==st||BJ.over)return '';while(bjVal(BJ.d)<17)BJ.d.push(bjDraw());BJ.over=1;const vp=bjVal(BJ.p),vd=bjVal(BJ.d);
    if(vd>21||vp>vd){const g=BJ.bet*2;S.m+=g;anm(pl,'cheer',2);bjDlg(`🏆 ¡Ganaste (${vp} vs ${vd})! Cobras +$${g}.`);return ''}
    if(vp===vd){S.m+=BJ.bet;bjDlg(`🤝 Empate (${vp}). Recuperas tus $${BJ.bet}.`);return ''}
    bjDlg(`Crupier gana (${vd} vs ${vp}). Pierdes $${BJ.bet}.`);return ''};
  const dbl=()=>{if(BJ!==st||BJ.over||BJ.p.length!==2)return '';if(S.m<BJ.bet)return 'No tienes saldo para doblar.';S.m-=BJ.bet;BJ.bet*=2;BJ.p.push(bjDraw());if(bjVal(BJ.p)>21){BJ.over=1;bjDlg(`💥 Te pasaste al doblar (${bjVal(BJ.p)}). Pierdes $${BJ.bet}.`);return ''}return stand()};
  const ops=st&&!st.over?[['🃏 Pedir carta (Hit)',hit],['✋ Plantarse (Stand)',stand],...(st.p.length===2&&S.m>=st.bet?[['💰 Doblar apuesta (Double)',dbl]]:[])]:[['🃏 Apostar $25',()=>start(25)],['🃏 Apostar $75',()=>start(75)],['🃏 Apostar $200',()=>start(200)]];
  show({n:'🃏 Blackjack 21 · Sol Dorado',o:()=>ops},note||'Mesa de Blackjack 21 en Casino Sol Dorado.',html)}
function roulDlg(){
  if(S.y<40&&S.outfit!==2){
    show({n:'🎡 Ruleta Sol Dorado',o:()=>[]},'Código VIP del Casino: necesitas higiene ≥ 40% o ropa Ejecutivo Negro.');
    return;
  }
  show({n:'🎡 Ruleta Sol Dorado',o:()=>[25,75,150].map(bet=>['Comprar ficha · PC$ '+bet,()=>ACTIVITIES.roulette(bet)])},
    'La ficha se descuenta al entrar. Elige número, color, paridad o docena. Si abandonas, pierdes la ficha.');
}
function workMedic(){const h=S.t/60;if(h<7||h>19)return 'Turnos de emergencias de 7:00 a 19:00.';if(S.y<45)return 'Dra. Salcedo: «Higiene mínima 45% para tocar camillas.»';if(S.e<25)return 'Estás agotado para turno médico.';const cert=!!S.edu.courses.med,base=Math.round((cert?92:62)*eduMult()),bon=(S.idDoc&&!S.wanted&&!S.charges.length)?10:0;
  return WORK_SHIFT.start({title:`🏥 Turno ${cert?'Paramédico':'Camillero'}`,subtitle:'Atendiendo pacientes en Emergencias',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:()=>{
    S.m+=base+bon;S.e=Math.max(0,S.e-24);S.y=Math.max(0,S.y-10);S.shifts++;H('g',3);H('k',2);checkCh();
    return `Turno de ${cert?'Paramédico Certificado':'camillero'} en Emergencias completado: +$${base+bon}${bon?' (incluye bono Cédula)':''}.`;
  }});}
function startMedRun(){if(S.task)return 'Ya tienes un encargo activo. Revisa 📱.';const pool=[AM[2],AM[3],AM[10],NP[4]].filter(o=>o&&o.vis);if(!pool.length)return 'Los vecinos están durmiendo.';const dest=pool[Math.random()*pool.length|0],pay=Math.round(26*(S.ev==='huelga'?1.4:1));S.task={k:'med',t:`Medicina a ${dest.n}`,to:dest.n,from:'Doña Milagros',pay,d:`Lleva el remedio natural de Doña Milagros a ${dest.n}. Paga $${pay}.`};toast(`🌿 Lleva remedio a ${dest.n}`);return `Doña Milagros te pasa un frasco tibio: «Llévale esto a ${dest.n}. Te doy $${pay}.»`}
function clearPolice(){S.wanted=0;S.wantedReason='';S.fines=0;S.charges=[];S.fineLog=[];S.jail=0;COPS.forEach(c=>{c.gone=1});COPS=[]}
function addCrime(lvl,charge,fine,force,anonymous=false){const d=distAt(pl.x,pl.z),copNear=TR.some(v=>v.cop&&Math.hypot(v.x-pl.x,v.z-pl.z)<24)||COPS.length>0;
  if(!force&&d==='barrio'&&S.ev!=='redada'&&S.wanted<2&&!copNear)return false;
  if(!force&&d==='puerto'&&!copNear&&Math.random()>.75)return false;
  S.wanted=Math.max(S.wanted,clamp(lvl,1,3));
  if(charge)S.wantedReason=charge;
  S.fineLog=Array.isArray(S.fineLog)?S.fineLog:[];
  if(anonymous){
    S.fineLog.unshift({d:S.d||1,charge:charge||'Búsqueda policial (rostro cubierto)',fine:0,anon:true});
    S.fineLog=S.fineLog.slice(0,10);
    evadeT=22;
    toast(`🚨 Búsqueda en la zona (${charge||'sin identificar'})`);
    news(`La policía busca a una persona sin identificar por ${charge}.`);
    return true;
  }
  S.fines=(S.fines||0)+(fine||0);
  S.fineLog.unshift({d:S.d||1,charge:charge||'Infracción registrada',fine:fine||0,anon:false});
  S.fineLog=S.fineLog.slice(0,10);
  if(charge&&!S.charges.includes(charge)){S.charges.push(charge);S.charges=S.charges.slice(-6)}
  H('p',-4);evadeT=22;toast(`🚨 Expediente Policial Nv.${S.wanted}: ${charge}`);news(`Policía Metropolitana abrió cargo: ${charge}.`);return true}
function openPoliceRecordDlg(){
  const wanted=S.wanted||0,fines=S.fines||0,charges=Array.isArray(S.charges)?S.charges:[];
  const log=Array.isArray(S.fineLog)?S.fineLog:[];
  const reason=wanted>0?(S.wantedReason||charges[charges.length-1]||'Alerta policial activa en la zona'):(charges.length?charges[charges.length-1]:'Sin persecución activa');
  const impounded=[S.impound?.moto?'Moto':'',S.impound?.car?'Carro':''].filter(Boolean);
  const actions=[];
  if(typeof NAV_HUD!=='undefined'&&NAV_HUD.setGpsRoute){
    actions.push({ic:'📍',lb:'Marcar ruta a la Comisaría Metropolitana',sub:'Acude a recepción para pagar multas y limpiar tu expediente',price:'GPS',fn:()=>{NAV_HUD.setGpsRoute({id:'comisaria',n:'Comisaría Metropolitana',x:15,z:-64});closeDlg();toast('📍 Ruta marcada a la Comisaría Metropolitana.');return ''}});
  }
  if(typeof CRIM!=='undefined'&&CRIM.openCrimDlg){
    actions.push({ic:'⚖️',lb:'Ver investigaciones y reinserción (CRIM)',sub:'Casos policiales abiertos y actividades de reinserción',price:'Abrir',fn:()=>{CRIM.openCrimDlg();return ''}});
  }
  const logHtml=log.length
    ?log.map(it=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:12px"><b>Día ${it.d}:</b> ${esc(it.charge)} ${it.anon?'<span style="color:#f59e0b">(rostro cubierto · sin multa directa)</span>':it.fine?`<span style="color:var(--bad)">· $${it.fine}</span>`:''}</div>`).join('')
    :(charges.length?charges.map(c=>`<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:12px">• ${esc(c)}</div>`).join(''):'<div style="font-size:12px;color:var(--mut)">No tienes cargos ni multas registradas.</div>');
  const html=`<div class="storefront"><div class="store-hero"><small>EXPEDIENTE POLICIAL Y MULTAS · ${wanted?'🚨 PERSECUCIÓN ACTIVA':fines?'⚠️ MULTAS PENDIENTES':'✅ LIMPIO'}</small><strong>${wanted?`Buscado Nivel ${wanted}`:fines?`Multas por $${fines}`:'Expediente Limpio'}</strong><span><b>Motivo actual:</b> ${esc(reason)}</span><div class="store-balances"><b>🚨 Alerta: Nv.${wanted}</b><b>💵 Multas: $${fines}</b><b>📋 Cargos: ${charges.length}</b>${impounded.length?`<b>🚗 Incautado: ${esc(impounded.join(', '))}</b>`:''}</div></div><div class="card"><h4>📋 Historial de Cargos y Multas</h4>${logHtml}</div><div class="store-list">${actions.map((a,i)=>`<div class="store-entry"><button type="button" class="store-product" data-pol-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div><button type="button" class="store-back" data-pol-back>← Volver</button></div>`;
  show({n:'🚔 Multas y Expediente Policial',phone:1,o:()=>[]},`Alerta Nv.${wanted} · Multas $${fines} · Motivo: ${reason}`,html);
  if(typeof document!=='undefined'){
    document.querySelectorAll('#dv [data-pol-act]').forEach(btn=>btn.addEventListener('click',()=>{
      const act=actions[Number(btn.dataset.polAct)];if(act)act.fn();
    }));
    const back=document.querySelector('#dv [data-pol-back]');
    if(back)back.addEventListener('click',()=>typeof menu==='function'?menu('hoy'):closeDlg());
  }
}
function payFines(){const c=Math.max(35,S.fines||0);if(S.m<c)return `Necesitas $${c} para pagar multas/fianza.`;S.m-=c;clearPolice();H('p',4);return `Pagaste $${c}. Tu expediente queda limpio${upFloor&&upFloor.id==='comisaria_p2'?' y ya puedes salir de las celdas':''}.`}
function bribeStation(){
  const c=Math.round(Math.max(25,(S.fines||40)*.6));
  if(S.m<c)return `La «tarifa oficial» son $${c}.`;
  const officers=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
    .filter(n=>n&&/sargento|polic[ií]a|agente/i.test(n.n||''));
  const officer=officers.length?officers[(S.d||1)%officers.length]:{n:'Sargento Ortiz'};
  const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(officer.n,officer):null;
  const disposition=mind?.personality||'practico';
  const accepts=disposition==='ahorrador'||disposition==='emprendedor'||disposition==='practico';
  if(!accepts){
    S.fines=(S.fines||0)+10;
    news(`${officer.n} rechazó un intento de soborno en la comisaría.`);
    return `${officer.n} rechaza el soborno y añade $10 de multa por el intento.`;
  }
  S.m-=c;clearPolice();H('g',-3);H('p',2);
  news(`${officer.n} arregló un expediente bajo la mesa en Comisaría.`);
  return `${officer.n} rompe la hoja por $${c}: «Aquí no pasó nada, ciudadano.»`;
}
function bailContact(who){if(S.jail<=0&&!S.wanted)return 'No necesitas fianza ahora mismo.';
  if(who==='vargas'){const c=R('Lic. Vargas')>=15?20:35;if(S.m<c)return `Lic. Vargas cobra $${c} por la llamada de urgencia.`;S.m-=c;clearPolice();addR('Lic. Vargas',4);return `Lic. Vargas hace dos llamadas y te sueltan al instante (-$${c}).`}
  if(who==='mikey'){S.debt+=70;clearPolice();addR('Mikey',5);H('c',4);news('Mikey sacó a alguien bajo fianza en Comisaría.');return 'Mikey manda a pagar tu fianza. Quedas libre, pero tu deuda con él sube +$70.'}
  if(who==='barrio'){if(S.hon.g<18)return 'Necesitas al menos +18 de Honor en Barrio Sur para que hagan colecta por ti.';H('g',-5);clearPolice();news('Vecinos de Barrio Sur hicieron colecta para pagar una fianza.');return 'Doña Rosa y Carmen reúnen la fianza del barrio y te sacan sin cobrarte un peso.'}
  return ''}
function jailWork(){if(S.jail<=0)return 'Ya cumpliste tu condena. Puedes salir.';return timedJob('Trabajo penitenciario',120,()=>{S.jail=Math.max(0,S.jail-2);S.m+=8;S.e=Math.max(0,S.e-14);
  if(S.jail<=0){clearPolice();return 'Terminaste tu turno penitenciario (+$8) y cumpliste tu condena. ¡Eres libre!'}
  return `Armas regletas para el Consorcio (+$8). Restan ${S.jail}h de custodia.`})}
function unimpound(k){if(!S.impound[k])return 'Ese vehículo no está en el depósito.';const c=k==='car'?75:45;if(S.m<c)return `Sacar el vehículo del depósito cuesta $${c} (grúa + multa).`;S.m-=c;delete S.impound[k];
  const v=k==='car'?mkV('car','#8ecae6',15,-70.4):mkV('moto','#2b2d42',15,-70.4);if(k==='car')Object.assign(v,{len:3.8,wd:1.7,ax:'x',wait:0,hold:0,k:90});
  return `Pagaste $${c}. Tu ${k==='car'?'carro':'moto'} ya está estacionado frente a la Comisaría.`}
function arrestPlayer(){closeDlg();
  if(riding&&riding.t!=='bici'){const k=riding.t,hasP=(k==='car'&&S.vs.car.glove.includes('papeles'))||S.inv.includes('papeles');if(!hasP||S.wanted>=2){S.impound[k]=1;const idx=VH.indexOf(riding);if(idx>=0)VH.splice(idx,1);toast(`🚔 Tu ${riding.n} fue incautado al depósito policial.`)}}
  const seizedW=typeof COMBAT!=='undefined'?COMBAT.confiscateCarriedWeapons('Arresto policial'):[];
  riding=null;vel=0;S.jail=clamp((S.wanted||1)*3,2,10);S.fines=Math.max(S.fines||0,(S.wanted||1)*40)+(seizedW.length*65);
  COPS.forEach(c=>{c.gone=1});COPS=[];
  retPos={x:15,z:-63.2};upFloor=FLOORS.comisaria_p2;pl.x=-5.4;pl.z=-1.2;draw.cx=pl.x;draw.cz=pl.z;fadeA=1;
  news('La Policía Metropolitana te detuvo y llevó a los calabozos.');
  show({n:'🚔 Detenido — Comisaría Metropolitana',o:()=>[]},`Te esposan y te meten en la Celda A (${S.jail}h de custodia).\nCargos: ${S.charges.join(', ')||'Disturbio público'}${seizedW.length?`\n🔫 Armas incautadas (${seizedW.length}): ${seizedW.map(w=>w.name).join(', ')}`:''}\nMulta/Fianza: $${S.fines}\n\nDesde aquí puedes hablar con tu compañero de celda, trabajar para reducir condena o acercarte a la reja para pagar fianza / llamar a un contacto.`)}
function spawnAmb(tx,tz,reason){if(AMB_EV)return;
  const pk=typeof PHYS!=='undefined'?PHYS.findBestParking('ambulancia',tx,tz):null;
  const ax=pk?pk.ax:'x',x0=pk?pk.x:clamp(tx+(tx>0?-3.2:3.2),-35,101),z0=pk?pk.z:clamp(tz+2.6,-108,35);
  if(pk&&typeof PHYS!=='undefined')PHYS.claimParking(pk.id,'amb',18);
  const truck={x:x0,z:z0,ax,dir:1,len:5.2,wd:2,c:'#f8fafc',t:'truck',k:221,amb:1,v:0,wait:0,hold:0};
  const p1={x:x0-.9,z:z0+1.1,k:217,c:'#f8fafc',mv:0,fx:1,tg:{x:tx-.9,z:tz+.8},sp:2.6,n:'Paramédico'};
  const p2={x:x0+.9,z:z0+1.1,k:218,c:'#f8fafc',mv:0,fx:-1,tg:{x:tx+.9,z:tz+.8},sp:2.6,n:'Paramédico'};
  PD.push(p1,p2);shout(p1,reason||'¡Abran paso, Ambulancia Consorcio!',3);
  AMB_EV={truck,peds:[p1,p2],end:tm+14}}
function ambTick(){if(!AMB_EV)return;if(tm>AMB_EV.end){AMB_EV.peds.forEach(p2=>{p2.gone=1});AMB_EV=null}}
function consDocs(){if(S.docs)return 'Ya decidiste el destino de los archivos del Consorcio Cero.';if(S.ch<2&&R('Sofía, periodista')<12)return 'Acceso restringido. Necesitas más reputación en la isla (Cap. 2+) o confianza con Sofía la periodista.';S.ch=4;return 'Encuentras carpetas con contratos falsificados y tarifas pactadas del Consorcio Cero. Habla con Sofía (exponerlos) o Lic. Vargas (negociarlos/venderlos) en Distrito Central.'}
function fridgeDlg(flId){if(typeof PHYS!=='undefined'){PHYS.openStorageDlg(flId,'fridge');return}const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2',pwr=homePower(fid),cap=fid==='apto_ciudad'?16:fid==='casa_barrio'?12:8;
  const body=`Nevera y Congelador (${S.fridge.length}/${cap}) · Refrigeración: ${pwr?'❄️ Activa (4× más duración)':'⚠️ SIN LUZ (comida se daña rápido)'}\nGuardado: ${S.fridge.length?S.fridge.map(id=>(ITEMS[id]||{n:id}).n).join(', '):'vacía'}`;
  const html=`<div class="card"><h4><span>🧊 Nevera y Congelador</span><span>${pwr?'❄️ Fría':'🔴 Sin luz'} · ${S.fridge.length}/${cap}</span></h4><div>${S.fridge.length?S.fridge.map(id=>{const it=ITEMS[id]||{n:id};const fr=it.perish?` ${Math.round(S.foodFresh[id]!==undefined?S.foodFresh[id]:100)}%`:'';return `<span class="pill">${esc(it.n)}${fr}</span>`}).join(''):'<span style="color:var(--mut)">Nevera vacía</span>'}</div></div>`;
  const o={n:'🧊 Nevera y Congelador',o:()=>{const ops=[];
    S.fridge.forEach(id=>{const it=ITEMS[id]||{n:id};ops.push([`🍽️ Comer ahora: ${it.n}`,()=>{toast(eatFood(id,S.fridge));fridgeDlg(fid);return ''}]);ops.push([`🎒 Sacar al inventario: ${it.n}`,()=>{const idx=S.fridge.indexOf(id);if(idx<0)return 'Ese alimento ya no está en la nevera.';const err=addItem(id);if(err)return err;S.fridge.splice(idx,1);fridgeDlg(fid);return ''}])});
    if(S.fridge.length<cap)S.inv.forEach(id=>{const it=ITEMS[id];if(it&&it.food)ops.push([`❄️ Guardar en nevera: ${it.n}`,()=>{if(S.fridge.length>=cap)return 'Nevera llena.';const idx=S.inv.indexOf(id);if(idx<0)return 'Ya no llevas ese alimento.';S.inv.splice(idx,1);S.fridge.push(id);fridgeDlg(fid);return ''}])});
    return ops}};
  show(o,body,html)}
function pantryDlg(flId){if(typeof PHYS!=='undefined'){PHYS.openPantryDlg(flId);return}fridgeDlg(flId)}
function closetDlg(cat='all',notice=''){
  const owned=Array.isArray(S.ownedOutfits)&&S.ownedOutfits.length?S.ownedOutfits:[0];
  S.savedOutfits=Array.isArray(S.savedOutfits)?S.savedOutfits:[];
  const curIdx=S.outfit||0,curOf=OUTFITS[curIdx]||OUTFITS[0];
  const outfitCat=of=>{
    const nm=String(of?.n||'').toLowerCase();
    if(/traje|ejecutiv|formal|gala|camisa/.test(nm))return 'formal';
    if(/taller|mec[aá]n|uniforme|obrero|chaleco|seguridad|trabajo/.test(nm))return 'uniform';
    return 'casual';
  };
  const outfitTag=of=>{
    const c=outfitCat(of);
    return c==='formal'?'👔 Buena impresión comercial':c==='uniform'?'🦺 Apto para trabajo técnico':'👕 Estilo diario de barrio';
  };
  const tabs=[['all','👕 Todas'],['casual','👟 Diario'],['formal','👔 Formal'],['uniform','🦺 Uniformes'],['saved',`⭐ Conjuntos (${S.savedOutfits.length})`]];
  const list=cat==='saved'
    ?S.savedOutfits.filter(idx=>owned.includes(idx)&&OUTFITS[idx])
    :owned.filter(idx=>OUTFITS[idx]&&(cat==='all'||outfitCat(OUTFITS[idx])===cat));
  const cleanState=(S.y||0)>=55?['ok','✨ Ropa limpia']:(S.y||0)>=30?['warn','🧺 Algo usada']:['bad','🧼 Necesita lavado/ducha'];
  const isSaved=S.savedOutfits.includes(curIdx);
  const worn=equippedOutfit();
  const pieces=[['bottomIndex','Pantalones','bottom'],['footwearIndex','Calzado','footwear']];
  const selectors=pieces.map(([key,label,name])=>{
    const selected=S.wardrobe?.[key]??curIdx;
    return '<label>'+label+' <select style="padding:6px;border-radius:6px;max-width:100%" data-piece="'+key+'">'+owned.filter(i=>OUTFITS[i]).map(i=>
      '<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(OUTFITS[i][name]||OUTFITS[i].n)+'</option>').join('')+'</select></label>';
  }).join(' ');
  const body=`Armario de Ropa — Prendas en propiedad: ${owned.length}/${OUTFITS.length}\nEquipada: ${curOf.n}`;
  const html=`<div class="storefront"><div class="store-hero"><small>MI ARMARIO · ${owned.length}/${OUTFITS.length} PRENDAS</small><strong>Vestimenta actual</strong><div class="wardrobe-preview"><div class="wardrobe-avatar" style="--outfit-col:${esc(curOf.c||'#3b82f6')}"><span class="wardrobe-head"></span><span class="wardrobe-torso"></span><span class="wardrobe-legs" style="background:${worn.pt};border-bottom:4px solid ${worn.sh||'#f8fafc'}"></span></div><div class="wardrobe-meta"><strong>${esc(curOf.n)}</strong><span>${outfitTag(curOf)}</span><span class="xfer-state ${cleanState[0]}">${cleanState[1]}</span><button type="button" class="wardrobe-save-btn" data-wardrobe-save="${curIdx}">${isSaved?'★ Quitar de conjuntos':'☆ Guardar como conjunto'}</button></div></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}</div><div class="store-tabs">${tabs.map(([k,lb])=>`<button type="button" class="${k===cat?'on':''}" data-wardrobe-tab="${k}">${lb}</button>`).join('')}</div><div style="display:flex;flex-wrap:wrap;gap:10px;padding:10px 0">${selectors}</div><div class="wardrobe-grid">${list.length?list.map(idx=>{const of=OUTFITS[idx],eq=curIdx===idx;return `<button type="button" class="wardrobe-card${eq?' on':''}" data-wardrobe-equip="${idx}"><span class="wardrobe-swatch" style="background:${esc(of.c||'#3b82f6')}"></span><span class="wardrobe-card-copy"><strong>${esc(of.n)}</strong><small>${outfitTag(of)}</small></span><span class="wardrobe-badge">${eq?'✓ Puesta':'Equipar'}</span></button>`}).join(''):'<div class="xfer-empty">No tienes prendas en esta categoría.</div>'}</div><button type="button" class="store-back" data-wardrobe-shop>🛍️ Ver Catálogo de Ropa</button></div>`;
  show({n:'👕 Armario de Tu Vivienda',modal:1,o:()=>[]},body,html);
  if(typeof document==='undefined')return;
  document.querySelectorAll('#dv [data-piece]').forEach(select=>select.addEventListener('change',()=>{
    const idx=Number(select.value),key=select.dataset.piece;
    if(!owned.includes(idx)||!pieces.some(([k])=>k===key))return;
    const w=S.wardrobe||(S.wardrobe=defaultWardrobe());
    w[key]=idx;
    w[key==='bottomIndex'?'pantsOn':'shoesOn']=1;
    applyPlayerLook();save();
    closetDlg(cat,'Combinación actualizada.');
  }));
  document.querySelectorAll('#dv [data-wardrobe-tab]').forEach(btn=>btn.addEventListener('click',()=>closetDlg(btn.dataset.wardrobeTab)));
  document.querySelectorAll('#dv [data-wardrobe-equip]').forEach(btn=>btn.addEventListener('click',()=>{
    const idx=Number(btn.dataset.wardrobeEquip);
    if(idx===curIdx&&S.wardrobe?.bottomIndex==null&&S.wardrobe?.footwearIndex==null)return;
    const msg=changeOutfit(idx);
    toast(msg);
    closetDlg(cat,msg);
  }));
  const saveBtn=document.querySelector('#dv [data-wardrobe-save]');
  if(saveBtn)saveBtn.addEventListener('click',()=>{
    const idx=Number(saveBtn.dataset.wardrobeSave);
    const pos=S.savedOutfits.indexOf(idx);
    let msg='';
    if(pos>=0){S.savedOutfits.splice(pos,1);msg='Conjunto quitado de favoritos.';}
    else{S.savedOutfits.push(idx);msg=`⭐ Guardaste «${(OUTFITS[idx]||curOf).n}» en tus conjuntos.`;}
    if(typeof save==='function')save();
    closetDlg(cat,msg);
  });
  const shopBtn=document.querySelector('#dv [data-wardrobe-shop]');
  if(shopBtn)shopBtn.addEventListener('click',()=>clothCatalogDlg(false));
}
// ---------- Negocios Propios (Emprendimiento), Barbería, Pintura/Mejoras Vehiculares y Relaciones Profundas ----------
const BIZ_TYPES={
  chimi:{n:'🍔 Puesto de Frituras / Chimi',cost:450,maxStock:20,minInc:55,maxInc:85,empWage:18,tax:12,prot:25,needWater:0},
  colmado:{n:'🛒 Colmado Propio «Mi Colmado Cero»',cost:1400,maxStock:40,minInc:115,maxInc:175,empWage:28,tax:22,prot:40,needWater:0},
  lavadero:{n:'🚿 Lavadero y Taller Exprés',cost:2600,maxStock:50,minInc:195,maxInc:280,empWage:40,tax:32,prot:55,needWater:1}
};
function buyBiz(type,payMode){const bt=BIZ_TYPES[type];if(!bt)return 'Negocio inválido.';
  if(S.biz.type===type)return `Ya tienes abierto tu ${bt.n}.`;
  const err=payFunds(bt.cost,payMode||'cash');if(err)return err;
  S.biz.type=type;S.biz.stock=Math.max(S.biz.stock||0,12);S.biz.protRefused=0;
  H('m',8);H('g',5);news(`¡Emprendimiento! Abriste ${bt.n} en Barrio Sur.`);
  return `🎉 ¡Felicidades! Abriste ${bt.n} con 12 unidades de stock inicial. Contrata a Júnior como empleado o atiende tú mismo y cobra tu caja cada día.`}
function upgradeNeighborhoodShop(key){
  const b=S.biz,upgrade={inverter:[240,'Inversor'],tank:[120,'Depósito de agua'],shelves:[70,'Estanterías']}[key];
  if(!b?.type||!upgrade)return 'Negocio o mejora no disponible.';
  if(b[key])return 'Ya está instalado.';
  const [cost,name]=upgrade;
  if(S.m<cost)return `Necesitas $${cost} para instalar el equipo.`;
  S.m-=cost;b[key]=true;
  if(key==='tank')b.water=12;
  save();return `✅ ${name} instalado (-$${cost}).`;
}
function bizDailyTick(){if(!S.biz||!S.biz.type)return '';const bt=BIZ_TYPES[S.biz.type];if(!bt)return '';
  const pwr=S.biz.inverter||hasPower('mybiz','barrio'),network=hasWater('barrio',false),wat=!bt.needWater||network||S.biz.water>0;
  if(network&&S.biz.tank)S.biz.water=12;
  if(S.d%4===0)S.biz.taxDue=(S.biz.taxDue||0)+bt.tax;
  let note='';
  if(S.d%7===0){S.biz.protPaid=0;if(S.biz.protRefused&&S.hon.g<25&&!(S.social&&S.social.allies.length>=2)){const dmg=Math.min(S.biz.stock,6);S.biz.stock=Math.max(0,S.biz.stock-dmg);S.biz.cash=Math.max(0,S.biz.cash-25);note=' ⚠️ Los muchachos de Mikey pasaron a intimidar tu local (-stock/-$25).';news('Mikey apretó un negocio nuevo por negarse a pagar protección.')}}
  if(!pwr){msg('Tu Negocio',`⚡ ${bt.n} estuvo sin luz hoy (sector ${sectorOfBld('mybiz')}) y perdió ventas.`);return 'Tu negocio perdió ventas por falta de luz.'}
  if(!wat){msg('Tu Negocio',`💧 ${bt.n} no tuvo agua hoy: no pudo operar lavados.`);return 'Tu lavadero no tuvo agua hoy.'}
  if((S.biz.stock||0)<=0){msg('Tu Negocio',`📦 ${bt.n} se quedó sin inventario. Repón stock para seguir facturando.`);return ''}
  if(bt.needWater&&!network)S.biz.water--;
  const used=Math.min(S.biz.stock,S.biz.emp?6:3);S.biz.stock-=used;
  const comB=typeof HUELLA!=='undefined'?1+HUELLA.gradeIdx((S.huella&&S.huella.trades.com)||0)*.08:1;
  const gross=Math.round(((bt.minInc+Math.random()*(bt.maxInc-bt.minInc))*(S.biz.emp?1.35:.78)+(S.biz.type==='lavadero'&&S.edu.courses.mec?25:0))*comB);
  const wage=S.biz.emp?bt.empWage:0,net=Math.max(0,gross-wage);
  S.biz.cash=(S.biz.cash||0)+net;
  if(typeof HUELLA!=='undefined'){HUELLA.practice('com','biz_day_'+S.biz.type,{diff:2,solo:!S.biz.emp});HUELLA.practice('adm','biz_adm',{diff:2});HUELLA.learn('gestion_inv',bt.n)}
  msg('Tu Negocio',`🏪 ${bt.n}: ventas $${gross}${wage?` - empleado $${wage}`:''} = +$${net} a caja (acumulado: $${S.biz.cash}). Stock: ${S.biz.stock}/${bt.maxStock+(S.biz.shelves?25:0)}.${note}`);
  return ''}
function bizDlg(notice=''){const b=S.biz,base=b.type?BIZ_TYPES[b.type]:null,bt=base&&{...base,maxStock:base.maxStock+(b.shelves?25:0)},pwr=b.inverter||hasPower('mybiz','barrio'),wat=!bt?.needWater||hasWater('barrio',false)||b.water>0;
  const body=bt?`${bt.n}\n• Caja acumulada: $${b.cash||0} · Stock: ${b.stock||0}/${bt.maxStock}\n• Empleado NPC (Júnior): ${b.emp?`✅ Contratado ($${bt.empWage}/día · +35% ventas)`:'⬜ Sin empleado'}\n• Servicios: ⚡ ${pwr?'Con luz':'SIN LUZ'} · 💧 ${wat?'Con agua':'SIN AGUA'}\n• Arbitrio municipal pendiente: $${b.taxDue||0} · Protección Mikey ($${bt.prot}/sem): ${b.protPaid?'✅ Pagada':b.protRefused?'⚔️ Rechazada':'Pendiente'}`
    :'Aún no tienes negocio propio.\nElige un emprendimiento en Barrio Sur para generar ingresos pasivos diarios, contratar empleado NPC y gestionar stock, luz/agua, arbitrios y protección:';
  const o={n:bt?bt.n:'🏪 Abrir Tu Negocio Propio',o:()=>{const ops=[];
    if(!bt){
      if(typeof BIZ_ECO!=='undefined')ops.push(['🏢 Ecosistema Empresarial Completo (Categorías A–F, Equipamiento y Mercado)',()=>{BIZ_ECO.openManagerDlg('mis_negocios');return ''}]);
      Object.entries(BIZ_TYPES).forEach(([k,t])=>{
        ops.push([`💵 Abrir ${t.n} ($${t.cost} efectivo)`,()=>{toast(buyBiz(k,'cash'));return ''}]);
        if(S.cards.cero||S.cards.coop){const bk=S.cards.coop&&(S.banks.coop||0)>=t.cost?'coop':S.cards.cero?'cero':'coop';ops.push([`💳 Abrir ${t.n} ($${t.cost} tarjeta)`,()=>{toast(buyBiz(k,bk));return ''}])}
      });
      return ops
    }
    if((b.cash||0)>0)ops.push([`💰 Retirar ganancias de caja (+$${b.cash})`,()=>{const g=b.cash;S.m+=g;b.cash=0;H('m',2);toast(`Retiraste $${g} de tu negocio.`);return ''}]);
    if((b.stock||0)<bt.maxStock)ops.push([`📦 Reponer +10 stock ($20 · tienes ${b.stock}/${bt.maxStock})`,()=>{if(S.m<20)return 'Necesitas $20.';S.m-=20;b.stock=Math.min(bt.maxStock,(b.stock||0)+10);bizDlg();return ''}]);
    if(['chimi','colmado'].includes(b.type))ops.push(['Atender pedido · 1 de stock',()=>ACTIVITIES.business(b)]);
    if(!b.inverter)ops.push(['🔋 Instalar inversor comercial ($240)',()=>upgradeNeighborhoodShop('inverter')]);
    if(bt.needWater&&!b.tank)ops.push(['💧 Instalar depósito de agua ($120 · 12 días de reserva)',()=>upgradeNeighborhoodShop('tank')]);
    if(!b.shelves)ops.push(['📦 Instalar estanterías ($70 · +25 de stock)',()=>upgradeNeighborhoodShop('shelves')]);
    ops.push([b.emp?'👤 Despedir a Júnior (ahorrar salario diario)':`👤 Contratar a Júnior ($${bt.empWage}/día · atiende local +35% ventas)`,()=>{b.emp=b.emp?0:1;toast(b.emp?'Júnior contratado en tu negocio.':'Despediste a Júnior.');return ''}]);
    if((b.taxDue||0)>0)ops.push([`🏛️ Pagar arbitrio municipal ($${b.taxDue} · +4 Comerciantes)`,()=>{if(S.m<b.taxDue)return `Necesitas $${b.taxDue}.`;S.m-=b.taxDue;b.taxDue=0;H('m',4);H('p',2);return ''}]);
    if(!b.protPaid)ops.push([`🤝 Pagar cuota de protección a Mikey ($${bt.prot}/sem)`,()=>{if(S.m<bt.prot)return `Necesitas $${bt.prot}.`;S.m-=bt.prot;b.protPaid=1;b.protRefused=0;addR('Mikey',4);H('c',2);return ''}]);
    if(!b.protPaid&&!b.protRefused)ops.push(['⚔️ Negarte a pagar protección a Mikey (arriesgado · +6 Barrio)',()=>{b.protRefused=1;H('g',6);addR('Mikey',-12);return ''}]);
    Object.entries(BIZ_TYPES).forEach(([k,t])=>{if(t.cost>bt.cost)ops.push([`⬆️ Expandir a ${t.n} ($${t.cost})`,()=>{toast(buyBiz(k,'cash'));return ''}])});
    if(typeof BIZ_ECO!=='undefined')ops.push(['🏢 Ecosistema Empresarial (Sucursales, Equipamiento y Competencia)',()=>{BIZ_ECO.openManagerDlg('mis_negocios');return ''}]);
    return ops}};
  const ops=o.o(),icon=label=>/caja|retirar|ganancias/i.test(label)?'💰':/stock|reponer/i.test(label)?'📦':/emplead|júnior/i.test(label)?'👤':/expandi|emprendimiento|abrir/i.test(label)?'🏗️':/arbitrio|impuesto/i.test(label)?'🏛️':/protección|negarte/i.test(label)?'🤝':'🏪';
  const actionHtml=`<div class="storefront"><div class="store-hero"><small>NEGOCIO DE BARRIO · ${bt?(pwr&&wat?'OPERATIVO':'REVISAR SERVICIOS'):'EMPRENDIMIENTO'}</small><strong>${esc(bt?.n||'Tu próximo negocio')}</strong><span>${bt?`Ventas estimadas $${bt.minInc}–$${bt.maxInc}/día · ${b.emp?'Júnior aumenta las ventas 35%':'Atención sin empleado'}`:'Elige un emprendimiento y gestiona su operación desde este panel.'}</span><div class="store-balances"><b>💵 Efectivo: $${S.m}</b>${bt?`<b>📦 Stock: ${b.stock||0}/${bt.maxStock}</b><b>⚡ ${b.inverter?'Inversor instalado':pwr?'Red activa':'Sin luz'}</b>${bt.needWater?`<b>💧 ${b.tank?(b.water||0)+'/12 días de reserva':wat?'Red activa':'Sin agua'}</b>`:''}<b>💰 Caja: $${b.cash||0}</b><b>👤 ${b.emp?'Júnior contratado':'Sin empleado'}</b><b>🏛️ Arbitrio: $${b.taxDue||0}</b>`:`<b>🏦 Banco: $${S.bank||0}</b>`}</div></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}<div class="store-list">${ops.map(([label],index)=>{const danger=/negarte|arriesgad/i.test(label);return `<div class="store-entry"><button type="button" class="store-product${danger?' store-danger':''}" data-legacy-biz-action="${index}"><span class="store-icon" aria-hidden="true">${icon(label)}</span><span class="store-copy"><strong>${esc(label)}</strong><small>${danger?'Puede causar represalias contra el negocio.':'Gestiona directamente esta opción del negocio.'}</small></span><span class="store-price">Ejecutar</span></button></div>`}).join('')}</div></div>`;
  show({...o,modal:1,o:()=>[]},body,actionHtml);
  if(typeof document!=='undefined')document.querySelectorAll('#dv [data-legacy-biz-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=ops[Number(button.dataset.legacyBizAction)];if(!action)return;
    const before=cur,result=action[1]();if(cur!==before)return;
    bizDlg(result===undefined||result===null?'':String(result));
  }));
}
const HAIR_STYLES=[
  ['short','Corto clásico'],['fade','Degradado / Fade'],['undercut','Undercut moderno'],['sideswept','Flequillo lateral'],
  ['pixie','Pixie'],['bob','Bob clásico'],['med','Media melena'],['long','Pelo largo liso'],
  ['waves','Ondas cortas'],['curly','Rizos cortos'],['curly_med','Melena rizada'],['curly_long','Rizos largos'],['long_wavy','Largo ondulado'],
  ['buzz_coily','Crespo bajo'],['afro_short','Afro corto'],['afro','Afro caribeño'],['afro_big','Afro voluminoso'],['afro_puff','Doble moño afro'],
  ['twists','Twists definidos'],['cornrows','Trenzas pegadas'],['braids','Trenzas largas'],['dreads','Rastas / Dreads'],
  ['bun','Moño alto'],['ponytail','Cola de caballo'],['twintails','Coletas dobles'],['mullet','Mullet urbano'],
  ['mohawk','Mohawk'],['cap','Gorra urbana'],['bald','Rapado / Calvo']
];
const HAIR_COLS=[['#1a1410','Negro azabache'],['#4a2c17','Castaño'],['#c9a227','Rubio dorado'],['#9b2c1a','Cobrizo'],['#bdbdbd','Platinado'],['#e11d48','Rojo urbano'],['#8338ec','Morado neón'],['#2ec4b6','Turquesa']];
const BEARDS=[['none','Sin barba'],['stubble','Sombra 3 días'],['full','Barba completa'],['long','Barba larga'],['goatee','Candado'],['mustache','Bigote']];
const ACCS=[['none','Sin accesorios'],['glasses','Lentes clásicos'],['shades','Lentes de sol VIP'],['hoops','Aros dorados'],['roundglasses','Lentes redondos'],['visor','Visor deportivo'],['studs','Aretes pequeños'],['bandana','Pañuelo'],['headband','Diadema']];
const EYE_STYLES=[['normal','Ojos clásicos'],['wide','Ojos grandes'],['narrow','Ojos finos'],['sleepy','Mirada relajada'],['sparkle','Ojos brillantes']];
const NOSE_STYLES=[['normal','Nariz clásica'],['small','Nariz pequeña'],['round','Nariz redonda'],['broad','Nariz ancha'],['sharp','Nariz fina']];
const MOUTH_STYLES=[['normal','Boca clásica'],['smile','Sonrisa'],['soft','Labios suaves'],['wide','Boca ancha'],['freckles','Sonrisa con hoyuelos']];
function applyPlayerLook(){if(typeof LO==='undefined'||!LO[9])return;const lk=S.look||{hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',sk:'#c68642',gender:'male',hairType:'liso'};
  LO[9].hs=lk.hs||'short';LO[9].hc=lk.hc||'#1a1410';LO[9].bd=lk.bd||'none';LO[9].ac=lk.ac==='none'?undefined:lk.ac;LO[9].cc=lk.cc||'#e63946';LO[9].eye=lk.eye||'normal';LO[9].nose=lk.nose||'normal';LO[9].mouth=lk.mouth||'normal';LO[9].gender=lk.gender==='female'?'female':'male';LO[9].hairType=typeof resolveHairType==='function'?resolveHairType(lk):(lk.hairType||'liso');if(lk.sk)LO[9].sk=lk.sk;
  const of=equippedOutfit();LO[9].ot=of.ot;LO[9].pt=of.pt;LO[9].sh=of.sh||'#f8fafc';LO[9].pants=of.pants||'regular';LO[9].shoes=of.shoes||'sneakers';if(typeof LK!=='undefined')delete LK[9]}
function setLook(field,val,cost){if(S.m<cost)return `Necesitas $${cost}.`;S.m-=cost;S.look=S.look||{hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',gender:'male',hairType:'liso'};if(!S.groom&&typeof defaultGroom==='function')S.groom=defaultGroom();S.look[field]=val;if(field==='hs'){if(typeof HAIR_STYLE_META!=='undefined'&&HAIR_STYLE_META[val]&&HAIR_STYLE_META[val].type)S.look.hairType=HAIR_STYLE_META[val].type;if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(S.look);if(S.groom){S.groom.savedHs=val;S.groom.savedHairLen=S.groom.hairLen;S.groom.savedHairType=S.look.hairType;S.groom.hairDays=0}}else if(field==='hairType'){if(S.groom){S.groom.hairDays=0;S.groom.savedHairType=val}}else if(field==='bd'){if(S.groom){const bIdx=typeof BEARD_GROWTH_STAGES!=='undefined'?BEARD_GROWTH_STAGES.indexOf(val):-1;if(bIdx>=0)S.groom.beardLen=bIdx;S.groom.beardDays=0;S.groom.savedBd=val;S.groom.savedBeardLen=S.groom.beardLen}}applyPlayerLook();H('m',1);return `💈 Estilo actualizado (-$${cost}). ¡Te ves nítido!`}
function applyUsualCut(cost){
  const price=Number.isFinite(cost)?cost:12;
  if(S.m<price)return `Necesitas $${price} para «Lo de siempre».`;
  S.m-=price;
  S.look=S.look||{hs:'short',hc:'#1a1410',bd:'none',ac:'none',cc:'#e63946',gender:'male',hairType:'liso'};
  if(!S.groom&&typeof defaultGroom==='function')S.groom=defaultGroom();
  const g=S.groom||{};
  const targetHs=g.savedHs||S.look.hs||'short';
  const targetHt=g.savedHairType||S.look.hairType||'liso';
  const isFem=S.look.gender==='female';
  const targetBd=isFem?'none':(g.savedBd!==null&&g.savedBd!==undefined?g.savedBd:(S.look.bd||'none'));
  S.look.hs=targetHs;
  S.look.hairType=targetHt;
  S.look.bd=targetBd;
  if(S.groom){
    S.groom.hairDays=0;
    S.groom.beardDays=0;
    if(Number.isFinite(g.savedHairLen))S.groom.hairLen=g.savedHairLen;
    else if(typeof syncHairGroomFromLook==='function')syncHairGroomFromLook(S.look);
    if(Number.isFinite(g.savedBeardLen))S.groom.beardLen=g.savedBeardLen;
    else if(typeof BEARD_GROWTH_STAGES!=='undefined'){const bi=BEARD_GROWTH_STAGES.indexOf(targetBd);if(bi>=0)S.groom.beardLen=bi}
    S.groom.savedHs=targetHs;S.groom.savedHairType=targetHt;S.groom.savedBd=targetBd;
  }
  S.y=Math.min(100,(S.y||0)+8);
  applyPlayerLook();H('m',1);
  const hsLbl=(HAIR_STYLES.find(x=>x[0]===targetHs)||['',targetHs])[1];
  const bdLbl=(BEARDS.find(x=>x[0]===targetBd)||['',targetBd])[1];
  return `💈 ¡Lo de siempre listo! ${hsLbl}${isFem?'':` + ${bdLbl}`} tal como lo llevabas (-$${price}, +8 higiene).`;
}
function barberDlg(sub){const lk=S.look||{hs:'short',hc:'#1a1410',bd:'none',ac:'none',gender:'male',hairType:'liso'},tab=sub||'menu';
  const g=S.groom||{};
  const isFem=lk.gender==='female';
  const hsLabel=(HAIR_STYLES.find(x=>x[0]===lk.hs)||['',lk.hs])[1];
  const bdLabel=(BEARDS.find(x=>x[0]===lk.bd)||['',lk.bd])[1];
  const usualHs=g.savedHs||lk.hs||'short';
  const usualBd=isFem?'none':(g.savedBd!==null&&g.savedBd!==undefined?g.savedBd:(lk.bd||'none'));
  const usualHsLabel=(HAIR_STYLES.find(x=>x[0]===usualHs)||['',usualHs])[1];
  const usualBdLabel=(BEARDS.find(x=>x[0]===usualBd)||['',usualBd])[1];
  const htVal=typeof resolveHairType==='function'?resolveHairType(lk):(lk.hairType||'liso');
  const htLabel=(typeof HAIR_TYPES!=='undefined'?(HAIR_TYPES.find(x=>x[0]===htVal)||['',htVal])[1]:htVal);
  const tabBar=`<div class="inv-tabs">`
    +`<button type="button" class="inv-tab${tab==='menu'?' on':''}" onclick="barberDlg('menu')">⚡ Rápido</button>`
    +`<button type="button" class="inv-tab${tab==='hs'?' on':''}" onclick="barberDlg('hs')">✂️ Peinados</button>`
    +(!isFem?`<button type="button" class="inv-tab${tab==='bd'?' on':''}" onclick="barberDlg('bd')">🧔 Barba</button>`:'')
    +`<button type="button" class="inv-tab${tab==='more'?' on':''}" onclick="barberDlg('more')">🎨 Tinte y Más</button>`
    +`</div>`;
  const grewNote=(g.savedHs&&g.savedHs!==lk.hs)||(!isFem&&g.savedBd!==null&&g.savedBd!==undefined&&g.savedBd!==lk.bd);
  const body=`Barbería «Corte Cero» · Peinado: ${hsLabel}${isFem?'':` · Barba: ${bdLabel}`} · Efectivo: $${S.m}`;
  const html=tabBar+`<div class="card"><h4><span>💈 Corte Cero · Tu Estilo</span><span>💵 $${S.m}</span></h4><div class="kv">`
    +`<div class="kvi"><small>Peinado actual</small><strong>${esc(hsLabel)}</strong></div>`
    +(!isFem?`<div class="kvi"><small>Barba actual</small><strong>${esc(bdLabel)}</strong></div>`:`<div class="kvi"><small>Textura</small><strong>${esc(htLabel)}</strong></div>`)
    +`<div class="kvi"><small>Tu estilo habitual</small><strong>${esc(usualHsLabel)}${isFem?'':` · ${esc(usualBdLabel)}`}</strong></div>`
    +`<div class="kvi"><small>Color / Acc.</small><strong><span style="color:${lk.hc}">●</span> ${esc(lk.ac&&lk.ac!=='none'?lk.ac:'ninguno')}</strong></div></div>`
    +(grewNote?'<div style="margin-top:6px;font-size:11.5px;color:var(--ac)">✨ Tu cabello/barba creció: usa <b>«Lo de siempre»</b> para volver a tu estilo en un toque.</div>':'')
    +`</div>`;
  const o={n:'💈 Barbería Corte Cero',o:()=>{
    if(tab==='hs')return HAIR_STYLES.map(([id,lb])=>[`✂️ ${lb}${id===lk.hs?' (actual)':''} ($12)`,()=>{toast(setLook('hs',id,12));barberDlg('menu');return ''},id===usualHs?'pri':'']).concat([['← Volver',()=>{barberDlg('menu');return ''}]]);
    if(tab==='bd')return BEARDS.map(([id,lb])=>[`🧔 ${lb}${id===lk.bd?' (actual)':''} ($8)`,()=>{toast(setLook('bd',id,8));barberDlg('menu');return ''},id===usualBd?'pri':'']).concat([['← Volver',()=>{barberDlg('menu');return ''}]]);
    if(tab==='ht')return (typeof HAIR_TYPES!=='undefined'?HAIR_TYPES:[['liso','Liso'],['rizo','Rizo / Ondulado'],['crespo','Crespo / Afro']]).map(([id,lb])=>[`🌀 Textura ${lb} ($6)`,()=>{toast(setLook('hairType',id,6));barberDlg('more');return ''}]).concat([['← Volver',()=>{barberDlg('more');return ''}]]);
    if(tab==='hc')return HAIR_COLS.map(([col,lb])=>[`🎨 Tinte ${lb} ($10)`,()=>{toast(setLook('hc',col,10));barberDlg('more');return ''}]).concat([['← Volver',()=>{barberDlg('more');return ''}]]);
    if(tab==='ac')return ACCS.map(([id,lb])=>[`🕶️ ${lb} ($15)`,()=>{toast(setLook('ac',id,15));barberDlg('more');return ''}]).concat([['← Volver',()=>{barberDlg('more');return ''}]]);
    if(tab==='more')return [
      [`🌀 Textura de Cabello: ${htLabel} ($6)`,()=>{barberDlg('ht');return ''}],
      ['🎨 Cambiar Color de Pelo ($10)',()=>{barberDlg('hc');return ''}],
      ['🕶️ Lentes y Accesorios ($15)',()=>{barberDlg('ac');return ''}],
      ['← Volver a Rápido',()=>{barberDlg('menu');return ''}]
    ];
    const quick=[
      [`💈 Lo de siempre: ${usualHsLabel}${isFem?'':` + ${usualBdLabel}`} ($12)`,()=>{toast(applyUsualCut(12));barberDlg('menu');return ''},'pri'],
      ['✂️ Solo recortar cabello ($8)',()=>{if(S.m<8){toast('Necesitas $8.');return ''}S.m-=8;const lv=Number.isFinite(g.savedHairLen)?g.savedHairLen:Math.max(0,(g.hairLen||2)-1);toast(trimGroom('hair',lv));barberDlg('menu');return ''}]
    ];
    if(!isFem)quick.push(['🪒 Solo perfilar / afeitar barba ($6)',()=>{if(S.m<6){toast('Necesitas $6.');return ''}S.m-=6;const lv=Number.isFinite(g.savedBeardLen)?g.savedBeardLen:0;toast(trimGroom('beard',lv));barberDlg('menu');return ''}]);
    quick.push(['💈 Practicar corte con un vecino',()=>ACTIVITIES.run('barber')]);
    quick.push(['✂️ Cambiar de peinado ($12)',()=>{barberDlg('hs');return ''}]);
    if(!isFem)quick.push(['🧔 Cambiar estilo de barba ($8)',()=>{barberDlg('bd');return ''}]);
    quick.push(['🎨 Tinte, textura y accesorios',()=>{barberDlg('more');return ''}]);
    return quick;
  }};
  show(o,body,html)}
const VEH_PAINTS=[['#e63946','Rojo Fuego'],['#3a86ff','Azul Eléctrico'],['#facc15','Amarillo Taxi'],['#10b981','Verde Esmeralda'],['#1e293b','Negro Mate'],['#f8fafc','Blanco Perla'],['#f97316','Naranja Caribe'],['#9333ea','Morado Neón']];
function modVeh(k,kind,val,cost){if(!S[k])return `No tienes ${k==='car'?'carro':'moto'} propio.`;
  const st=S.vs[k];if(kind==='turbo'&&st.turbo)return 'Ya tiene Motor Turbo instalado.';if(kind==='alarm'&&st.alarm)return 'Ya tiene Alarma Antirrobo instalada.';if(kind==='hoverCore'&&st.hoverCore)return 'Ya tiene núcleo de levitación reforzado.';
  if(S.m<cost)return `Necesitas $${cost}.`;
  S.m-=cost;if(kind==='col'){st.col=val;const v=VH.find(x=>x.t===k);if(v)v.c=val;return `🎨 Pintura aplicada a tu ${k==='car'?'carro':'moto'} (-$${cost}).`}
  if(kind==='turbo'){st.turbo=1;return `🔥 ¡Motor Turbo instalado en tu ${k==='car'?'carro':'moto'}! +25% velocidad y aceleración (-$${cost}).`}
  if(kind==='alarm'){st.alarm=1;return `🚨 Alarma Antirrobo instalada en tu ${k==='car'?'carro':'moto'} (-$${cost}). Protegido contra robos nocturnos.`}
  if(kind==='hoverCore'){st.hoverCore=1;return `⚡ Núcleo de levitación reforzado en tu ${k==='car'?'carro':'moto'} (-$${cost}). Los emisores se desgastan 35% más lento.`}
  return ''}
function vehModDlg(kSel){const k=kSel||ownKey()||(S.car?'car':S.moto?'moto':null);
  if(!k){show({n:'🎨 Taller de Pintura y Mejoras',o:()=>[]},'Necesitas comprar una moto o un carro primero para personalizarlo.');return}
  const st=S.vs[k],pCost=k==='car'?75:40,tCost=k==='car'?290:180,aCost=k==='car'?140:95,hCost=k==='car'?180:120;
  const body=`Taller de Pintura y Mejoras · ${k==='car'?'Sedán':'Moto'}\nColor actual: ${st.col||'#2b2d42'} · Motor Turbo: ${st.turbo?'✅ Instalado (+25% vel)':'⬜ No'} · Alarma Antirrobo: ${st.alarm?'✅ Activa':'⬜ No'} · Núcleo de levitación: ${st.hoverCore?'✅ Reforzado':'⬜ Estándar'}`;
  const html=`<div class="card"><h4><span>🎨 Personalización · ${k==='car'?'Tu Carro':'Tu Moto'}</span><span>💵 $${S.m}</span></h4><div class="kv">`
    +`<div class="kvi"><small>Color</small><strong><span style="color:${st.col||'#2b2d42'}">■</span> ${esc(st.col||'#2b2d42')}</strong></div>`
    +`<div class="kvi"><small>🔥 Turbo</small><strong>${st.turbo?'✅ +25% Vel':'$'+tCost}</strong></div>`
    +`<div class="kvi"><small>🚨 Alarma</small><strong>${st.alarm?'✅ Activa':'$'+aCost}</strong></div>`
    +`<div class="kvi"><small>⚡ Levitación</small><strong>${st.hoverCore?'✅ Reforzada':'$'+hCost}</strong></div>`
    +`<div class="kvi"><small>Pintura</small><strong>$${pCost}</strong></div></div></div>`;
  const o={n:`🎨 Pintura y Mejoras · ${k==='car'?'Carro':'Moto'}`,o:()=>{const ops=[];
    if(S.moto&&S.car)ops.push([`Cambiar a ${k==='car'?'Moto':'Carro'}`,()=>{vehModDlg(k==='car'?'moto':'car');return ''}]);
    if(!st.turbo)ops.push([`🔥 Instalar Motor Turbo ($${tCost} · +25% velocidad)`,()=>{toast(modVeh(k,'turbo',1,tCost));vehModDlg(k);return ''}]);
    if(!st.alarm)ops.push([`🚨 Instalar Alarma Antirrobo ($${aCost} · protege tu vehículo)`,()=>{toast(modVeh(k,'alarm',1,aCost));vehModDlg(k);return ''}]);
    if(!st.hoverCore)ops.push([`⚡ Núcleo de levitación reforzado ($${hCost} · -35% desgaste)`,()=>{toast(modVeh(k,'hoverCore',1,hCost));vehModDlg(k);return ''}]);
    if(typeof soundModDlg==='function')ops.push([`🔊 Equipo de Sonido / Chipeo (${typeof SOUND_LVLS!=='undefined'?SOUND_LVLS[st.sound||0].n:'Nivel '+(st.sound||0)})`,()=>{soundModDlg(k);return ''}]);
    VEH_PAINTS.forEach(([hex,nm])=>ops.push([`🎨 Pintar ${nm} ($${pCost})`,()=>{toast(modVeh(k,'col',hex,pCost));vehModDlg(k);return ''}]));
    return ops}};
  show(o,body,html)}
function makeAlly(n){if(isAlly(n.n))return `${n.n} ya es tu pana/aliado.`;
  if(R(n.n)<35)return `Necesitas al menos 35 de confianza con ${n.n} (actual: ${R(n.n)}) para hacerte pana oficial.`;
  if(typeof LIFE!=='undefined'){const side=LIFE.relSide(n.n,'Jugador');if(side.aff<25||side.trust<20||side.resent>=25)return `${n.n} todavía no confía lo suficiente en ti para hacerse aliado.`}
  S.social.allies.push(n.n);H('g',3);news(`${n.n} y tú ya son panas de confianza en Isla Cero.`);
  return `🤝 ¡${n.n} ahora es tu Pana / Aliado! Te dará 15% de descuento, te avisará de redadas policiales y te respaldará en peleas.`}
function proposePartner(n){if(S.social.partner===n.n)return `${n.n} ya es tu pareja ❤️.`;
  if(R(n.n)<50)return `Necesitas al menos 50 de confianza con ${n.n} (actual: ${R(n.n)}) para proponerle ser pareja.`;
  if(typeof LIFE!=='undefined'){const side=LIFE.relSide(n.n,'Jugador');if(side.aff<45||side.trust<35||side.resent>=20)return `${n.n} agradece que se lo digas, pero no siente la misma confianza para empezar una relación.`}
  S.social.partner=n.n;if(!S.social.allies.includes(n.n))S.social.allies.push(n.n);H('g',5);
  msg(n.n,'Me hace muy feliz caminar esta isla contigo ❤️. Cuando quieras salimos a tomar algo.');
  return `❤️ ¡${n.n} aceptó ser tu pareja! Ahora pueden salir en citas y cuentas con su apoyo incondicional.`}
function dateNpc(n,planChoice){if(S.m<15)return 'Una salida/cita cuesta $15 (café o cena frente al mar).';
  if(S.e<12)return 'Estás agotado para salir ahora.';
  if(typeof LIFE!=='undefined'){const side=LIFE.relSide(n.n,'Jugador');if(side.aff<15||side.resent>=25)return `${n.n} prefiere no salir contigo por ahora.`}
  const pr=typeof LIFE!=='undefined'&&typeof LIFE.profile==='function'?LIFE.profile(n.n):null;
  const tastes=pr&&pr.tastes?pr.tastes:null;
  let tasteBonus=0,tasteNote='';
  if(planChoice&&tastes){
    const ch=String(planChoice).toLowerCase();
    const matchFood=ch==='food'||(tastes.food&&ch.includes(tastes.food.toLowerCase()));
    const matchMusic=ch==='music'||(tastes.music&&ch.includes(tastes.music.toLowerCase()));
    const matchPlace=ch==='place'||(tastes.place&&ch.includes(tastes.place.toLowerCase()));
    if(matchFood||matchMusic||matchPlace){
      tasteBonus=4;
      const fav=matchFood?tastes.food:matchMusic?tastes.music:tastes.place;
      tasteNote=` Le encantó el plan (${fav}: +${tasteBonus} confianza extra).`;
    }
  }
  S.m-=15;S.e=Math.min(100,S.e+25);S.hp=Math.min(100,S.hp+15);addR(n.n,8+tasteBonus);
  if(typeof LIFE!=='undefined'){
    if(tasteBonus)LIFE.adjustRel(n.n,'Jugador',{trust:3,know:4});
    LIFE.onPlayerAction('date',n.n,`Saliste a compartir con ${n.n}.${tasteNote}`);
  }
  adv(60,'sleep');
  return (S.social.partner===n.n?`❤️ Cita romántica con ${n.n} mirando el Caribe: +25 energía, +15 salud y +${8+tasteBonus} confianza.`:`🍻 Saliste a pasar el rato con ${n.n}: +25 energía, +15 salud y +${8+tasteBonus} confianza.`)+tasteNote}
function openDatePlanner(n){
  if(!n||!n.n||typeof show!=='function')return dateNpc(n);
  if(S.m<15)return 'Una salida/cita cuesta $15 (café o cena frente al mar).';
  if(S.e<12)return 'Estás agotado para salir ahora.';
  const pr=typeof LIFE!=='undefined'&&typeof LIFE.profile==='function'?LIFE.profile(n.n):null;
  const kn=typeof LIFE!=='undefined'&&typeof LIFE.getKnowledge==='function'?LIFE.getKnowledge(n.n):null;
  const knownTastes=kn&&Array.isArray(kn.revealed)?kn.revealed:[];
  const favFood=pr&&pr.tastes&&pr.tastes.food||'Comida criolla';
  const favMusic=pr&&pr.tastes&&pr.tastes.music||'Música local';
  const favPlace=pr&&pr.tastes&&pr.tastes.place||'el malecón';
  const hint=knownTastes.length?`Sabes que le gusta: ${knownTastes.slice(0,2).join(', ')}.`:'Elige un plan que conecte con sus gustos.';
  show({n:`🍻 Planear salida con ${n.n}`,o:()=>[
    [`🍽️ Invitarle a comer (${favFood}) · $15`,()=>dateNpc(n,'food'),'pri'],
    [`🎵 Ir a escuchar música (${favMusic}) · $15`,()=>dateNpc(n,'music'),'soc'],
    [`🌅 Caminar por ${favPlace} · $15`,()=>dateNpc(n,'place'),'soc'],
    ['← Cancelar',()=>{closeDlg();return ''},'cls']
  ]},`¿Qué plan le propones a ${n.n}? ${hint}`);
  return '';
}
function completeFavor(n){const fv=S.social&&S.social.favor;if(!fv||fv.who!==n.n)return 'No tienes ningún favor pendiente con esta persona.';
  if(S.e<10)return 'Estás muy cansado para ayudar ahora.';
  S.e=Math.max(0,S.e-10);S.m+=fv.pay;addR(n.n,12);H('g',3);S.social.favor=null;
  return `🤝 Completaste el favor personal de ${n.n} (+$${fv.pay}, +12 confianza). «Sabía que podía contar contigo.»`}
function socialDailyTick(){if(!S.social)return;
  if(S.ev==='redada'&&S.social.allies.length){const al=S.social.allies[0];msg(al,`🚨 Oye pana, la Policía Metropolitana montó redada hoy en el norte. ¡Anda limpio y cuídate!`)}
  if(S.social.enemies.length&&Math.random()<.35){const en=S.social.enemies[Math.random()*S.social.enemies.length|0];msg(en,`💀 No se me olvida lo que me hiciste. Si te veo por mi zona vamos a ajustar cuentas.`)}
  if(S.d>(S.social.lastCallD||0)+1&&!S.social.favor){
    const friends=Object.keys(S.rel).filter(k=>S.rel[k]>=22&&!isEnemy(k));
    if(friends.length&&Math.random()<.45){const fr=friends[Math.random()*friends.length|0];S.social.lastCallD=S.d;S.social.favor={who:fr,pay:24};msg(fr,`📞 ¡Ey! ¿Qué haces? Pásate a verme cuando puedas: te invito a salir o échame una mano con un favorcito (+$24).`)}}}
function resolveStashHomeId(propId){
  let raw=propId||'';
  if(!raw&&typeof upFloor!=='undefined'&&upFloor&&upFloor.id)raw=upFloor.id;
  if(!raw&&typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)raw=inBld.int.id;
  if(!raw)raw='cuarto_p2';
  if(raw==='casa_bano'||raw==='casa_extra')return 'casa_barrio';
  const m=String(raw).match(/^exp_(.+?)_[a-z0-9]+$/i);
  if(m&&m[1])return m[1];
  return String(raw);
}
function ensureHomeStash(propId){
  const hid=resolveStashHomeId(propId);
  if(!S.stashes||typeof S.stashes!=='object'){
    S.stashes={};
    if(Array.isArray(S.stash)&&S.stash.length){
      const legacyHome=S.home&&S.home.ownApto?'apto_ciudad':S.home&&S.home.ownBarrio?'casa_barrio':'cuarto_p2';
      S.stashes[legacyHome]=S.stash.map(entry=>typeof entry==='string'?{id:entry}:entry).filter(e=>e&&e.id);
      S.stash=[];
    }
  }
  if(!Array.isArray(S.stashes[hid]))S.stashes[hid]=[];
  for(let i=0;i<S.stashes[hid].length;i++){
    if(typeof S.stashes[hid][i]==='string')S.stashes[hid][i]={id:S.stashes[hid][i]};
  }
  return {homeId:hid,list:S.stashes[hid]};
}
function stashDlg(capIn,propId){
  const {homeId,list}=ensureHomeStash(propId);
  const cap=capIn||(homeId==='apto_ciudad'?20:homeId==='casa_barrio'?14:8);
  const o={n:`🧰 Baúl de Tu Vivienda (${homeId})`,o:()=>{const ops=[];
  list.forEach((entry,entryIdx)=>{const id=entry.id,it=ITEMS[id]||{n:id};const frTxt=it.food&&it.perish&&Number.isFinite(entry.fresh)?` (${Math.round(entry.fresh)}% fresco)`:'';ops.push([`Sacar al bolsillo: ${it.n}${frTxt}`,()=>{const idx=list.indexOf(entry);if(idx<0)return 'Ese objeto ya no está en el baúl.';const err=addItem(id,Number.isFinite(entry.fresh)?{fresh:entry.fresh}:undefined);if(err)return err;list.splice(idx,1);if(typeof save==='function')save();return `Sacaste ${it.n} del baúl.`}])});
  if(list.length<cap)S.inv.forEach(id=>{const it=ITEMS[id]||{n:id};ops.push([`Guardar en baúl: ${it.n}`,()=>{if(list.length>=cap)return `El baúl está lleno (${cap}/${cap}).`;const idx=S.inv.indexOf(id);if(idx<0)return 'Ya no llevas ese objeto.';const fresh=it.food&&it.perish?(typeof takeFoodUnit==='function'?takeFoodUnit(id):(S.foodFresh&&Number.isFinite(S.foodFresh[id])?S.foodFresh[id]:100)):undefined;S.inv.splice(idx,1);list.push(Number.isFinite(fresh)?{id,fresh}:{id});if(typeof save==='function')save();return `Guardaste ${it.n} en tu baúl.`}])});
  ops.push([`Esconder $25 bajo el colchón (hay $${S.sCash||0})`,()=>{if(S.m<25)return 'No tienes $25.';if(typeof depositCashToStash==='function'){const r=depositCashToStash('sCash','sIllicitCash',25);if(!r.ok)return 'No tienes $25.';}else{S.m-=25;S.sCash=(S.sCash||0)+25;}return `Dinero escondido en tu casa: $${S.sCash}.`}]);
  if((S.sCash||0)>0)ops.push([`Sacar todo el dinero escondido ($${S.sCash})`,()=>{if(typeof withdrawCashFromStash==='function'){const r=withdrawCashFromStash('sCash','sIllicitCash');if(!r.ok)return 'No hay dinero escondido.';return `Sacaste $${r.moved} de debajo del colchón.`}const g=S.sCash;S.m+=g;S.sCash=0;return `Sacaste $${g} de debajo del colchón.`}]);
  return ops}};
  show(o,`Vivienda: ${homeId} · Espacio usado: ${list.length}/${cap}\n${list.length?'Guardado: '+list.map(e=>(ITEMS[e.id]||{n:e.id}).n).join(', '):'Baúl vacío.'}\nDinero escondido bajo el colchón: $${S.sCash||0} (riesgo de hurto si te atrasas con deudas en cuartos sin seguridad).`)}

// ---------- Sistema de Beneficios por Relación con Personajes Claves ----------
const KEY_NPC_BENEFITS={
  'Mikey':[
    {id:'fake_id',minRel:15,cost:20,n:'🪪 Cédula Insular Falsa',d:'Emite cédula alternativa sin pasar por el Ayuntamiento ($20).',run:()=>{
      if(S.idDoc)return 'Ya cuentas con una cédula activa.';
      if((S.m||0)<20)return 'Mikey pide $20 en efectivo por los papeles.';
      S.m=Math.max(0,Math.round((S.m-20)*100)/100);
      S.idDoc=1;S.fakeDocs=S.fakeDocs||{};S.fakeDocs.idDoc=1;
      H('c',3);if(typeof save==='function')save();
      return '🪪 Mikey te consigue una Cédula Insular falsa (-$20). Ya puedes abrir cuentas y trámites.';
    }},
    {id:'fake_lic',minRel:20,cost:25,n:'🚗 Licencia de Conducir Falsa',d:'Licencia lista sin examen de tránsito ($25 · evita multas al volante).',run:()=>{
      if(S.lic)return 'Ya tienes licencia de conducir activa.';
      if((S.m||0)<25)return 'Mikey pide $25 en efectivo por la licencia falsa.';
      S.m=Math.max(0,Math.round((S.m-25)*100)/100);
      S.lic=1;S.fakeDocs=S.fakeDocs||{};S.fakeDocs.lic=1;
      H('c',4);if(typeof save==='function')save();
      return '🚗 Mikey te entrega una Licencia de Conducir falsa (-$25). Evita multas por conducir sin licencia.';
    }},
    {id:'debt_grace',minRel:35,cost:0,cooldown:'week',n:'🤝 Prórroga semanal de deuda',d:'Cubre tu cuota semanal sin cobrarte intereses esta semana (1/sem).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      const wk=Math.floor(((S.d||1)-1)/7);
      if(cd.mikey_grace===wk)return 'Ya usaste la prórroga con Mikey esta semana.';
      cd.mikey_grace=wk;S.paidW=Math.max(Number(S.paidW)||0,20);
      if(typeof save==='function')save();
      return '🤝 Mikey asiente: «Por esta semana quedas tranquilo, pana.» Cuota semanal cubierta.';
    }}
  ],
  'El Gato, empeñero':[
    {id:'gato_scrap',minRel:15,cost:0,cooldown:'day',n:'🔩 Chatarra de cortesía',d:'El Gato te regala 1× Chatarra metálica para crafteo (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.gato_scrap===S.d)return 'El Gato ya te regaló chatarra hoy.';
      if(!ITEMS.chatarra)return 'No hay chatarra disponible.';
      const err=addItem('chatarra');if(err)return err;
      cd.gato_scrap=S.d;if(typeof save==='function')save();
      return '🔩 El Gato saca una bolsa de debajo del mostrador: +1 Chatarra metálica.';
    }},
    {id:'gato_launder',minRel:30,cost:0,n:'🧼 Blanquear efectivo ilícito (15% com.)',d:'Limpia tu dinero ilícito para poder depositarlo o abrir cuenta bancaria.',run:()=>{
      const f=typeof fiscalState==='function'?fiscalState():(S.fiscal||{illicitCash:0});
      const dirty=Math.min(Math.max(0,Number(S.m)||0),Math.max(0,Math.round((Number(f.illicitCash)||0)*100)/100));
      if(!(dirty>0))return 'No tienes dinero ilícito pendiente de blanquear.';
      const fee=Math.max(1,Math.round(dirty*.15*100)/100);
      const cleanOut=Math.max(0,Math.round((dirty-fee)*100)/100);
      S.m=Math.max(0,Math.round(((Number(S.m)||0)-fee)*100)/100);
      f.illicitCash=0;
      if(typeof syncCashState==='function')syncCashState();
      H('c',2);if(typeof save==='function')save();
      return `🧼 El Gato blanqueó $${dirty} (comisión $${fee}). Ahora tienes $${cleanOut} en efectivo limpio listo para el banco.`;
    }}
  ],
  'Doña Rosa':[
    {id:'rosa_meal',minRel:15,cost:0,cooldown:'day',n:'🍲 Plato criollo de cortesía',d:'Comida caliente gratis (+55 hambre, +15 energía · 1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.rosa_meal===S.d)return 'Ya comiste el plato de cortesía de Doña Rosa hoy.';
      cd.rosa_meal=S.d;S.h=Math.min(100,(S.h||0)+55);S.e=Math.min(100,(S.e||0)+15);
      if(typeof save==='function')save();
      return '🍲 Doña Rosa te sirve un plato caliente: «Come bien, muchacho.» (+55 hambre, +15 energía).';
    }},
    {id:'rosa_fiado_bonus',minRel:28,cost:0,cooldown:'day',n:'💧 Agua potable de cortesía',d:'Te regala una Botella de agua potable para tu mochila (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.rosa_water===S.d)return 'Ya recibiste agua de cortesía hoy.';
      const err=addItem('botella_agua');if(err)return err;
      cd.rosa_water=S.d;if(typeof save==='function')save();
      return '💧 Doña Rosa te guarda una Botella de agua potable gratis.';
    }}
  ],
  'Chino, mecánico':[
    {id:'chino_tune',minRel:15,cost:0,cooldown:'day',n:'🔧 Ajuste rápido gratis',d:'Recupera +35% motor, aceite y emisores de tu vehículo (1/día).',run:()=>{
      const k=typeof ownKey==='function'?ownKey():(S.car?'car':S.moto?'moto':null);
      if(!k)return 'Primero consigue una moto o carro para que Chino lo ajuste.';
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.chino_tune===S.d)return 'Chino ya ajustó tu vehículo hoy.';
      const st=S.vs[k];st.eng=Math.min(100,st.eng+35);st.tir=Math.min(100,st.tir+35);st.oil=Math.min(100,st.oil+35);
      cd.chino_tune=S.d;if(typeof save==='function')save();
      return '🔧 Chino calibra tu vehículo de cortesía (+35% motor, aceite y emisores).';
    }},
    {id:'chino_scrap',minRel:28,cost:0,cooldown:'day',n:'🔩 Repuestos sobrantes del taller',d:'Te regala 1× Chatarra metálica o Cable de cobre (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.chino_scrap===S.d)return 'Ya recogiste repuestos sobrantes hoy.';
      const id=ITEMS.cable_cobre&&Math.random()<.45?'cable_cobre':'chatarra';
      const err=addItem(id);if(err)return err;
      cd.chino_scrap=S.d;if(typeof save==='function')save();
      return `🔩 Chino te pasa piezas del taller: +1 ${ITEMS[id].n}.`;
    }}
  ],
  'Lic. Vargas':[
    {id:'vargas_perm',minRel:20,cost:45,n:'📜 Permiso de Comercio exprés ($45)',d:'Trámite preferencial casi a mitad de precio (normal $85).',run:()=>{
      if(S.perm)return 'Ya tienes Permiso de Comercio Legal activo.';
      if((S.m||0)<45)return 'Necesitas $45 para la gestión preferencial.';
      S.m=Math.max(0,Math.round((S.m-45)*100)/100);S.perm=1;
      if(typeof save==='function')save();
      return '📜 Lic. Vargas mueve sus contactos: Permiso de Comercio Legal emitido (-$45).';
    }},
    {id:'vargas_clear',minRel:35,cost:0,cooldown:'day',n:'⚖️ Gestión legal en multas (-50%)',d:'Reduce a la mitad tus multas pendientes y baja 1 nivel de búsqueda (1/día).',run:()=>{
      if(!(S.fines>0)&&!(S.wanted>0))return 'Tu expediente policial ya está limpio.';
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.vargas_clear===S.d)return 'Lic. Vargas ya intervino en tu expediente hoy.';
      S.fines=Math.floor((S.fines||0)*.5);
      S.wanted=Math.max(0,(S.wanted||0)-1);
      cd.vargas_clear=S.d;if(typeof save==='function')save();
      return `⚖️ Lic. Vargas redujo tus multas a $${S.fines} y bajó tu alerta policial.`;
    }}
  ],
  'Sofía, periodista':[
    {id:'sofia_boost',minRel:15,cost:0,cooldown:'day',n:'📰 Mención positiva en prensa',d:'Sube +5 Barrio y +4 Comerciantes con una nota favorable (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.sofia_boost===S.d)return 'Sofía ya publicó una nota sobre ti hoy.';
      H('g',5);H('m',4);cd.sofia_boost=S.d;
      if(typeof news==='function')news('Sofía destacó tu aporte comunitario en Radio y Portal Cero.');
      if(typeof save==='function')save();
      return '📰 Sofía publica una nota positiva sobre ti (+5 Barrio, +4 Comerciantes).';
    }}
  ],
  'Vecina Carmen':[
    {id:'carmen_coffee',minRel:12,cost:0,cooldown:'day',n:'☕ Café colado y ánimo vecinal',d:'Recupera +30 energía y acceso a su casa (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.carmen_coffee===S.d)return 'Ya tomaste café con Doña Carmen hoy.';
      cd.carmen_coffee=S.d;S.e=Math.min(100,(S.e||0)+30);
      if(typeof save==='function')save();
      return '☕ Doña Carmen te brinda café recién colado (+30 energía).';
    }}
  ],
  'Camila, hotel':[
    {id:'camila_rest',minRel:18,cost:0,cooldown:'day',n:'✨ Descanso cortesía de staff',d:'Recupera +45 energía gratis en el área de descanso del hotel (1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.camila_rest===S.d)return 'Ya usaste el descanso de cortesía hoy.';
      cd.camila_rest=S.d;S.e=Math.min(100,(S.e||0)+45);
      if(typeof save==='function')save();
      return '✨ Camila te deja descansar un rato en el lounge de personal (+45 energía).';
    }}
  ],
  'Mateo, sindicalista':[
    {id:'mateo_bonus',minRel:18,cost:0,cooldown:'day',n:'📦 Bono sindical del puerto',d:'Te consigue una asignación rápida en el muelle (+$20 · 1/día).',run:()=>{
      const cd=S.st.benefitCd||(S.st.benefitCd={});
      if(cd.mateo_bonus===S.d)return 'Ya cobraste el bono sindical del muelle hoy.';
      cd.mateo_bonus=S.d;S.m=Math.round(((Number(S.m)||0)+20)*100)/100;
      if(typeof syncCashState==='function')syncCashState();
      if(typeof save==='function')save();
      return '📦 Mateo te apunta en la descarga prioritaria (+$20).';
    }}
  ]
};
function keyNpcBenefitsFor(name){return KEY_NPC_BENEFITS[name]||[]}
function nextKeyNpcBenefitHint(name,relVal){
  const list=keyNpcBenefitsFor(name);
  if(!list.length)return '';
  const rv=Number.isFinite(relVal)?relVal:(typeof R==='function'?R(name):0);
  const nextLocked=list.find(b=>rv<b.minRel);
  if(nextLocked)return `🔒 A ${nextLocked.minRel}: ${nextLocked.n}`;
  const unlocked=list.length;
  return `✅ ${unlocked} beneficio${unlocked===1?'':'s'} clave disponible${unlocked===1?'':'s'}`;
}
function claimNpcBenefit(name,benefitId){
  const list=keyNpcBenefitsFor(name);
  const b=list.find(x=>x.id===benefitId);
  if(!b)return 'Beneficio no disponible.';
  const rv=typeof R==='function'?R(name):0;
  if(rv<b.minRel)return `Requiere confianza ≥ ${b.minRel} con ${name} (actual: ${Math.round(rv)}).`;
  return b.run();
}
function npcBenefitsDlg(npc,notice=''){
  const name=typeof npc==='string'?npc:(npc&&npc.n)||'';
  const list=keyNpcBenefitsFor(name);
  const rv=Math.round(typeof R==='function'?R(name):0);
  const buildOps=()=>list.map(b=>{
    const unlocked=rv>=b.minRel;
    const label=unlocked?`${b.n}${b.cost?` ($${b.cost})`:' (Gratis)'}`:`🔒 ${b.n} (req. confianza ${b.minRel})`;
    return [label,()=>{const r=claimNpcBenefit(name,b.id);toast(r);npcBenefitsDlg(npc,r);return ''}];
  });
  const extra=`<div class="card"><h4><span>🤝 Vínculo con ${esc(name)}</span><span>${esc(typeof relTag==='function'?relTag(rv):'')} (${rv>=0?'+':''}${rv})</span></h4><div style="font-size:11.5px;color:var(--mut)">Sube tu confianza conversando, ayudando o cumpliendo favores para desbloquear todos sus beneficios.</div></div>`;
  if(typeof showStorefront==='function'){
    showStorefront(`Beneficios · ${name}`,`Ventajas exclusivas de confianza con ${name}.`,buildOps,'servicios',notice,null,'',extra);
    return;
  }
  show({n:`🎁 Beneficios · ${name}`,o:buildOps},`Confianza actual: ${rv}`,extra);
}
