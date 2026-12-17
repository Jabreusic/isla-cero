// Conexiones entre inmuebles, consumo compartido y disputas vecinales.
const NEIGHBOR_UTILS={
  state(){
    if(!S.neighborUtils)S.neighborUtils={wifi:null,power:null,intrusions:{wifi:null,power:null},targets:{},cases:[],lastBillDay:0,lastNpcDay:0};
    const st=S.neighborUtils;
    st.intrusions=st.intrusions||{wifi:null,power:null};st.targets=st.targets||{};st.cases=st.cases||[];
    return st;
  },
  ensureBoxes(){
    if(typeof B==='undefined')return;
    const known=new Set(UBOX.map(u=>u.bId));
    for(const b of B){
      const id=b&&b.int&&b.int.id;
      if(!id||b.bg||known.has(id))continue;
      known.add(id);
      UBOX.push({ubox:1,bId:id,b,sty:b.sty,sec:typeof sectorAt==='function'?sectorAt(b.x,b.z):'barrio',n:`🔌 Caja de Conexiones · ${b.n}`,x:b.x+b.w/2+.22,z:b.z+b.d/2-.25,cutUntil:0});
    }
  },
  homeId(){
    const id=typeof upFloor!=='undefined'&&upFloor&&upFloor.id;
    if(id==='cuarto_p2')return S.rent>=S.d?id:'';
    if(id==='casa_bano'||id==='casa_extra')return 'casa_barrio';
    if(id==='casa_barrio')return S.home&&S.home.ownBarrio?id:'';
    if(id==='apto_ciudad')return S.home&&(S.home.ownApto||S.home.aptoRent>=S.d)?id:'';
    const homes=S.worldExp&&S.worldExp.homes||{};
    if(id==='lomas_home')return homes.lomasOwn||homes.lomasRent>=S.d?id:'';
    if(id==='ensanche_apto')return homes.ensancheOwn||homes.ensancheRent>=S.d?id:'';
    return '';
  },
  homeBoxes(){
    const ids=[];
    if(S.rent>=S.d)ids.push('cuarto');
    if(S.home&&S.home.ownBarrio)ids.push('casa_barrio');
    if(S.home&&(S.home.ownApto||S.home.aptoRent>=S.d))ids.push('apto_ciudad');
    const homes=S.worldExp&&S.worldExp.homes||{};
    if(homes.lomasOwn||homes.lomasRent>=S.d)ids.push('casa_lomas');
    if(homes.ensancheOwn||homes.ensancheRent>=S.d)ids.push('condo_ensanche');
    return UBOX.filter(u=>ids.includes(u.bId));
  },
  currentHomeBox(){const id=this.homeId(),boxId=id==='cuarto_p2'?'cuarto':id==='lomas_home'?'casa_lomas':id==='ensanche_apto'?'condo_ensanche':id;return UBOX.find(u=>u.bId===boxId)||null},
  target(id){return this.state().targets[id]||(this.state().targets[id]={cuts:0,suspicion:0,extraBill:0,lastCutDay:0,lastOfferDay:0,ownerNotified:0})},
  reconnectJob(ub){return ub?this.target(ub.bId).reconnect||null:null},
  hasReconnectJob(ub){const job=this.reconnectJob(ub);return !!(job&&job.status==='accepted')},
  owner(ub){
    if(!ub)return '';
    const npcs=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).filter(n=>n&&n.n&&n.t!=='dog');
    const sellers=ub.b&&ub.b.int&&ub.b.int.st||[];
    const seller=sellers.find(s=>s.seller&&npcs.some(n=>n.n===s.seller));
    if(seller)return seller.seller;
    const near=npcs.map(n=>({n,d:Math.hypot((n.hx??n.x)-ub.b.x,(n.hz??n.z)-ub.b.z)})).sort((a,b)=>a.d-b.d)[0];
    return near&&near.d<18?near.n:ub.b.n;
  },
  sourceOnline(id){
    const ub=UBOX.find(u=>u.bId===id),util=BIZ_UTIL[id];
    return !!(ub&&util&&util.net!=='none'&&(!S.grid.netCut||util.gen)&&hasPower(id,ub.sty));
  },
  sourcePower(id){const ub=UBOX.find(u=>u.bId===id);return !!(ub&&hasPower(id,ub.sty))},
  canReachHome(ub){return !!(ub&&this.homeBoxes().some(home=>home.bId!==ub.bId&&Math.hypot(home.b.x-ub.b.x,home.b.z-ub.b.z)<=45))},
  linkReachesCurrentHome(ub){const home=this.currentHomeBox();return !!(home&&ub&&home.bId!==ub.bId&&Math.hypot(home.b.x-ub.b.x,home.b.z-ub.b.z)<=45)},
  homeNet(){const link=this.state().wifi;return !!(link&&link.active&&this.linkReachesCurrentHome(UBOX.find(u=>u.bId===link.sourceId))&&this.sourceOnline(link.sourceId))},
  homePower(){const link=this.state().power;return !!(link&&link.active&&this.linkReachesCurrentHome(UBOX.find(u=>u.bId===link.sourceId))&&this.sourcePower(link.sourceId))},
  phoneWifi(){
    const link=this.state().wifi;if(!link||!link.active||!this.sourceOnline(link.sourceId))return false;
    if(this.homeId()&&this.linkReachesCurrentHome(UBOX.find(u=>u.bId===link.sourceId)))return homePower(this.homeId());
    const ub=UBOX.find(u=>u.bId===link.sourceId);
    if(typeof upFloor!=='undefined'&&upFloor&&upFloor.id===link.sourceId)return true;
    return !!(ub&&typeof pl!=='undefined'&&Math.hypot(pl.x-ub.x,pl.z-ub.z)<8);
  },
  access(ub,kind,mode){
    if(!ub||!BIZ_UTIL[ub.bId])return 'No hay acometida accesible en este edificio.';
    if(this.homeBoxes().includes(ub))return 'Esta es la caja de tu propia vivienda.';
    if(kind==='wifi'&&!this.sourceOnline(ub.bId))return 'El edificio no tiene Wi-Fi activo ahora mismo.';
    if(kind==='power'&&!this.sourcePower(ub.bId))return 'El edificio no tiene luz para alimentar el enganche.';
    if(!this.canReachHome(ub)&&mode!=='hack')return 'Tu vivienda debe estar a menos de 45 metros para tender esa conexión.';
    if(kind==='wifi'&&mode==='hack'&&!S.inv.includes('usb'))return 'Necesitas el USB Hackeador Cero-OS.';
    if(kind==='wifi'&&mode==='wired'&&!hasElecTool())return 'Necesitas herramientas eléctricas para pinchar el cable de Internet.';
    if(kind==='power'&&!hasElecTool())return 'Necesitas alicate, destornillador o formación eléctrica.';
    if(kind==='power'&&S.m<12)return 'Necesitas $12 para el cable y materiales.';
    if(kind==='power')S.m-=12;
    const owner=this.owner(ub),t=this.target(ub.bId);
    this.state()[kind]={sourceId:ub.bId,owner,mode,active:1,sinceDay:S.d};
    if(mode!=='shared'){t.suspicion+=mode==='wired'?12:8;if(typeof H==='function')H('c',2)}
    return `${kind==='power'?'⚡ Enganche eléctrico':'📡 Conexión Wi-Fi'} ${mode==='shared'?'autorizada':'clandestina'} de ${ub.b.n} activa${kind==='power'?' en tu vivienda':''}. ${mode==='shared'?`${owner} compartió la clave.`:'El consumo y las facturas pueden delatarte.'}`;
  },
  askPassword(ub,npc){
    if(!ub||this.owner(ub)!==npc.n)return `${npc.n} no administra esa red.`;
    if(!this.canReachHome(ub))return 'Tu vivienda queda demasiado lejos para usar esa señal.';
    if(!this.sourceOnline(ub.bId))return 'Su conexión no está funcionando ahora.';
    const t=this.target(ub.bId),rel=typeof R==='function'?R(npc.n):0;
    if(rel<20||t.suspicion>=35){t.suspicion+=3;return `${npc.n} rechaza darte la clave. Necesitas más confianza y un historial limpio.`}
    if(S.m<5)return `${npc.n} acepta compartir la clave si aportas $5 al recibo.`;
    S.m-=5;const reply=this.access(ub,'wifi','shared');
    if(typeof addR==='function')addR(npc.n,2);
    return reply;
  },
  npcOptions(npc){
    if(!npc||!npc.n)return [];
    const owned=UBOX.filter(u=>u.bId!=='cuarto'&&u.bId!=='casa_barrio'&&u.bId!=='apto_ciudad'&&this.owner(u)===npc.n&&this.canReachHome(u));
    const ops=owned.filter(u=>BIZ_UTIL[u.bId]&&BIZ_UTIL[u.bId].net!=='none').slice(0,1).map(u=>[`📡 Pedir clave Wi-Fi de ${u.b.n}`,()=>this.askPassword(u,npc)]);
    const managedBuildings=UBOX.filter(u=>this.owner(u)===npc.n&&BIZ_UTIL[u.bId]);
    const managed=managedBuildings.find(u=>this.reconnectJob(u)&&['accepted','repaired'].includes(this.reconnectJob(u).status))
      ||managedBuildings.find(u=>u.cutUntil>tm)||managedBuildings[0];
    if(managed){
      const job=this.reconnectJob(managed);
      if(job&&job.status==='accepted')ops.push([managed.cutUntil>tm?'🧰 Revisar encargo de reconexión':'🧰 El encargo de reconexión venció',()=>{
        if(managed.cutUntil<=tm){job.status='expired';return `${npc.n}: «La luz ya volvió; el encargo de reconexión quedó cancelado.»`}
        return `${npc.n}: «La reconexión sigue pendiente. Sube el breaker en la caja de conexiones y vuelve para cobrar.»`;
      }]);
      else if(job&&job.status==='repaired')ops.push([`💵 Cobrar reconexión ($${job.pay})`,()=>this.claimReconnect(managed,npc)]);
      else if(managed.cutUntil>tm)ops.push([`⚡ Ofrecer reconectar ${managed.b.n} por $18`,()=>this.requestReconnect(managed,npc)]);
    }
    const intr=Object.entries(this.state().intrusions).find(([,v])=>v&&v.active&&v.npc===npc.n);
    if(intr)ops.push([`⚠️ Reclamar por el ${intr[0]==='wifi'?'Wi-Fi':'enganche de luz'}`,()=>this.confront(intr[0])]);
    return ops;
  },
  onCut(ub){
    if(!ub||!BIZ_UTIL[ub.bId])return '';
    const t=this.target(ub.bId);t.cuts++;t.lastCutDay=S.d;t.cutUntilReal=Date.now()+120000;t.suspicion+=t.cuts>=2?18:8;
    if(t.cuts>=2&&typeof msg==='function')msg(this.owner(ub),`Ya van ${t.cuts} cortes en ${ub.b.n}. Estoy revisando quién manipula la caja.`);
    return t.cuts>=2?' El dueño empieza a investigar los cortes repetidos.':'';
  },
  clearCut(ub){if(ub){this.target(ub.bId).cutUntilReal=0;if(typeof setUboxPhysicalConnection==='function')setUboxPhysicalConnection(ub.bId,'connected','reparacion_vecinal')}},
  restoreCuts(){
    const targets=this.state().targets;
    for(const ub of UBOX){
      const t=targets[ub.bId];if(!t||!t.cutUntilReal)continue;
      const remaining=Math.ceil((t.cutUntilReal-Date.now())/1000);
      if(remaining>0){ub.cutUntil=tm+remaining;if(typeof setUboxPhysicalConnection==='function')setUboxPhysicalConnection(ub.bId,'disconnected','corte_persistido')}
      else{t.cutUntilReal=0;if(t.reconnect&&t.reconnect.status==='accepted')t.reconnect.status='expired';if(typeof setUboxPhysicalConnection==='function')setUboxPhysicalConnection(ub.bId,'connected','corte_expirado')}
    }
  },
  requestReconnect(ub,npc){
    if(!ub||!npc||!npc.n||this.owner(ub)!==npc.n)return 'Debes ofrecer el servicio al encargado del edificio.';
    if(ub.cutUntil<=tm)return `${npc.n}: «La luz ya volvió; no hace falta una reconexión.»`;
    if(!hasElecTool())return 'Necesitas herramienta eléctrica para ofrecerte a reconectar.';
    const t=this.target(ub.bId),job=this.reconnectJob(ub);
    if(job&&job.status==='accepted')return `${npc.n} ya aceptó el encargo. Reconecta la luz en la caja y vuelve a cobrar.`;
    if(job&&job.status==='repaired')return `${npc.n} todavía tiene pendiente pagarte el encargo anterior.`;
    if(t.lastOfferDay===S.d)return `${npc.n} ya recibió una oferta de reconexión hoy.`;
    t.lastOfferDay=S.d;
    const rel=typeof R==='function'?R(npc.n):0;
    if(t.cuts>=3||t.suspicion>=50){
      t.suspicion+=20;this.reportPlayer(ub,'Cortes reiterados y cobros por reconexión');
      return `${npc.n} sospecha del patrón, rechaza el encargo y presenta una denuncia.`;
    }
    if(rel< -10){
      t.suspicion+=5;
      return `${npc.n}: «No confío en ti para tocar la caja. No acepto el encargo.»`;
    }
    t.reconnect={owner:npc.n,targetId:ub.bId,status:'accepted',pay:18,acceptedDay:S.d};
    t.suspicion+=t.cuts>=2?8:2;
    if(typeof addR==='function')addR(npc.n,t.cuts>=2?-1:1);
    return `${npc.n}: «Acepto. Reconecta la luz en la caja de conexiones y vuelve aquí; te pagaré $18 cuando quede lista.»`;
  },
  completeReconnect(ub){
    if(!ub)return 'No hay caja de conexiones para este encargo.';
    const job=this.reconnectJob(ub);
    if(!job||job.status!=='accepted')return 'No tienes un encargo aceptado para esta caja.';
    if(ub.cutUntil<=tm){job.status='expired';return 'La luz ya volvió antes de que reconectaras; el encargo quedó cancelado.'}
    if(!hasElecTool())return 'Necesitas Alicate, Destornillador aislado o formación eléctrica para abrir la caja.';
    ub.cutUntil=0;this.clearCut(ub);job.status='repaired';job.repairedDay=S.d;
    H('g',1);
    return `Reconectaste la luz de ${ub.b.n} por encargo. Vuelve con ${job.owner} para cobrar los $${job.pay}.`;
  },
  claimReconnect(ub,npc){
    if(!ub||!npc||!npc.n)return 'No se encontró al encargado del encargo.';
    const job=this.reconnectJob(ub);
    if(!job||job.owner!==npc.n)return `${npc.n} no es quien encargó esta reconexión.`;
    if(job.status==='paid')return `${npc.n} ya te pagó este servicio.`;
    if(job.status!=='repaired')return `${npc.n}: «Primero reconecta la luz en la caja; luego cuadramos el pago.»`;
    job.status='paid';job.paidDay=S.d;S.m+=job.pay;
    this.target(ub.bId).extraBill+=3;
    if(typeof addR==='function')addR(npc.n,2);
    return `${npc.n} te paga $${job.pay} por la reconexión.`;
  },
  reportPlayer(ub,reason){
    const t=this.target(ub.bId);if(t.reported)return;
    t.reported=1;
    this.state().cases.push({kind:'contra_jugador',targetId:ub.bId,owner:this.owner(ub),reason,day:S.d,evidence:t.suspicion,status:'abierto'});
    if(typeof msg==='function')msg(this.owner(ub),`Presenté un reclamo por ${reason.toLowerCase()} en ${ub.b.n}.`);
    if(typeof addCrime==='function')addCrime(1,`Fraude de servicios en ${ub.b.n}`,55,true);
  },
  contestClaim(index){
    const claim=this.state().cases[index];
    if(!claim||claim.kind!=='contra_jugador'||claim.status!=='abierto')return 'No hay una denuncia abierta para impugnar.';
    claim.status='resuelto';
    if(claim.evidence>=70)return `Servicios CERO confirma el fraude en ${claim.owner}. La multa se mantiene por las facturas y los cortes registrados.`;
    S.fines=Math.max(0,(S.fines||0)-55);
    if(Array.isArray(S.charges))S.charges=S.charges.filter(c=>c!==`Fraude de servicios en ${UBOX.find(u=>u.bId===claim.targetId)?.b.n}`);
    if(S.wanted===1&&(!S.charges||!S.charges.length))S.wanted=0;
    return `La denuncia de ${claim.owner} queda sin sanción por falta de pruebas suficientes. Se retira la multa de $55.`;
  },
  confront(kind){
    const intr=this.state().intrusions[kind];if(!intr||!intr.active)return 'No hay una conexión ajena activa que reclamar.';
    intr.discovered=1;
    if(typeof addR==='function')addR(intr.npc,-12);
    return `${intr.npc} niega el ${kind==='wifi'?'uso de tu Wi-Fi':'enganche a tu luz'}. El medidor y los registros quedan como pruebas. Puedes desconectarlo o llevar el caso a Servicios CERO.`;
  },
  disconnect(kind){
    const intr=this.state().intrusions[kind];if(!intr||!intr.active)return 'No hay intrusión activa.';
    intr.active=0;intr.discovered=1;
    return `Desconectaste a ${intr.npc} de ${kind==='wifi'?'tu Wi-Fi':'tu línea eléctrica'}. Los cargos anteriores siguen en tu recibo.`;
  },
  fileClaim(kind){
    const intr=this.state().intrusions[kind];if(!intr||!intr.discovered)return 'Primero debes investigar la anomalía del recibo.';
    if(intr.claimed)return 'Ya presentaste este reclamo.';
    intr.claimed=1;intr.active=0;
    const compensation=Math.min(S.bill||0,intr.charges);
    if(compensation)settleCeroBill(compensation);
    this.state().cases.push({kind:'a_favor',npc:intr.npc,service:kind,day:S.d,evidence:intr.charges,status:'resuelto',compensation});
    if(typeof msg==='function')msg('Servicios CERO',`Reclamo resuelto: ${intr.npc} usó tu ${kind==='wifi'?'Wi-Fi':'luz'}.${compensation?` Crédito de $${compensation} aplicado al recibo.`:' Conexión ajena cortada.'}`);
    return `El reclamo prospera: se corta la conexión de ${intr.npc}${compensation?` y recibes $${compensation} de crédito en la factura`:'. No había cargos pendientes que devolver'}.`;
  },
  inspect(){
    const st=this.state(),entries=Object.entries(st.intrusions).filter(([,v])=>v&&v.active);
    if(!entries.length)return 'El medidor no muestra consumos ajenos activos.';
    for(const [kind,v] of entries)v.discovered=1;
    return entries.map(([kind,v])=>`${kind==='wifi'?'Wi-Fi':'Luz'}: consumo ajeno de ${v.npc} · $${v.charges} cargados · ${v.sinceDay} día(s) de actividad.`).join('\n');
  },
  openHome(){
    const st=this.state(),wifi=st.wifi,power=st.power;
    const body=`Conexiones de tu vivienda\nWi-Fi: ${wifi&&wifi.active?`${wifi.owner} (${wifi.mode})`:'propio o sin enlace ajeno'}\nLuz: ${power&&power.active?`${power.owner} (enganche)`:'propia o sin enlace ajeno'}\nRecibo pendiente: $${S.bill||0}`;
    const ops=[['🔎 Revisar medidor y dispositivos',()=>this.inspect()]];
    for(const kind of ['wifi','power']){
      const intr=st.intrusions[kind];
      if(intr&&intr.active)ops.push([`🔌 Desconectar ${kind==='wifi'?'Wi-Fi':'luz'} ajena`,()=>this.disconnect(kind)]);
      if(intr&&!intr.claimed)ops.push([`⚖️ Reclamar ${kind==='wifi'?'Wi-Fi':'luz'} en Servicios CERO`,()=>this.fileClaim(kind)]);
      const link=st[kind];if(link&&link.active)ops.push([`✂️ Quitar ${kind==='wifi'?'conexión Wi-Fi':'enganche de luz'} de ${link.owner}`,()=>{link.active=0;return 'Conexión retirada.'}]);
    }
    const open=st.cases.filter(c=>c.status==='abierto');
    if(open.length){ops.push(['⚖️ Revisar denuncias vecinales',()=>open.map(c=>`${c.owner}: ${c.reason} (evidencia ${c.evidence})`).join('\n')]);
      st.cases.forEach((c,i)=>{if(c.kind==='contra_jugador'&&c.status==='abierto')ops.push([`⚖️ Impugnar denuncia de ${c.owner}`,()=>this.contestClaim(i)])})}
    show({n:'📡 Red y medidores vecinales',o:()=>ops},body);
  },
  boxOptions(ub){
    if(!ub||!BIZ_UTIL[ub.bId]||['cuarto','casa_barrio','apto_ciudad'].includes(ub.bId)||this.homeBoxes().includes(ub))return [];
    const ops=[];
    if(BIZ_UTIL[ub.bId].net!=='none'){
      ops.push(['💻 Hackear Wi-Fi de este edificio (USB)',()=>this.access(ub,'wifi','hack'),'dng']);
      ops.push(['🔌 Pinchar cable de Internet hacia tu vivienda',()=>this.access(ub,'wifi','wired'),'dng']);
    }
    if(this.canReachHome(ub))ops.push(['⚡ Enganchar luz de este edificio ($12)',()=>this.access(ub,'power','wired'),'dng']);
    const t=this.target(ub.bId);
    if(t.extraBill||t.cuts)ops.push(['📄 Revisar historial del medidor',()=>`Recargos: $${t.extraBill} · Cortes: ${t.cuts} · Sospecha del dueño: ${t.suspicion}/100.`]);
    return ops;
  },
  dailyTick(){
    this.ensureBoxes();const st=this.state();if(st.lastNpcDay===S.d)return;st.lastNpcDay=S.d;
    const home=this.homeBoxes().find(u=>u.bId==='casa_barrio')||this.homeBoxes().find(u=>u.bId==='apto_ciudad')||this.homeBoxes()[0];
    if(home){
      const nearby=(typeof AM!=='undefined'?AM:[]).filter(n=>n.n&&n.t!=='dog'&&Math.hypot((n.hx??n.x)-home.b.x,(n.hz??n.z)-home.b.z)<26);
      if(nearby.length){
        for(const kind of ['wifi','power']){
          const intr=st.intrusions[kind],available=kind==='wifi'?S.util.net!=='none'||home.bId==='apto_ciudad':S.util.luz!=='none'||home.bId==='apto_ciudad';
          if(!available||intr&&intr.active||Math.random()>.07)continue;
          const npc=nearby[Math.floor(Math.random()*nearby.length)];
          st.intrusions[kind]={npc:npc.n,active:1,discovered:0,claimed:0,charges:0,sinceDay:S.d};
          if(typeof msg==='function')msg('Servicios CERO',`Tu ${kind==='wifi'?'red Wi-Fi':'medidor eléctrico'} registra un consumo nuevo. Revisa el panel de conexiones de la vivienda.`);
        }
      }
    }
    if(S.d%4!==0||st.lastBillDay===S.d)return;
    st.lastBillDay=S.d;
    for(const kind of ['wifi','power']){
      const intr=st.intrusions[kind];
      if(intr&&intr.active){const amount=kind==='wifi'?6:22;intr.charges+=amount;addCeroBillCharge(amount,`Consumo ajeno de ${kind==='wifi'?'Wi-Fi':'electricidad'}`,'consumo');msg('Consorcio Cero',`Consumo anómalo de ${kind==='wifi'?'Wi-Fi':'luz'}: +$${amount} en tu recibo. Puedes investigar el medidor.`)}
      const link=st[kind];if(link&&link.active&&link.mode!=='shared'&&(kind==='wifi'?this.sourceOnline(link.sourceId):this.sourcePower(link.sourceId))){
        const target=this.target(link.sourceId),amount=kind==='wifi'?6:22;
        target.extraBill+=amount;target.suspicion+=kind==='wifi'?9:14;
        if(target.suspicion>=20&&!target.ownerNotified){target.ownerNotified=1;const ub=UBOX.find(u=>u.bId===link.sourceId);if(ub&&typeof msg==='function')msg(this.owner(ub),`Mi factura en ${ub.b.n} subió $${target.extraBill}. Voy a revisar el medidor y las conexiones.`)}
        if(target.suspicion>=50){const ub=UBOX.find(u=>u.bId===link.sourceId);if(ub){link.active=0;this.reportPlayer(ub,'Consumo ilegal detectado en la factura')}}
      }
    }
  }
};
NEIGHBOR_UTILS.ensureBoxes();
NEIGHBOR_UTILS.restoreCuts();
