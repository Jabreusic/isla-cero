// ISLA CERO — 11: ECO — Sistema de Consecuencias, Memoria del Mundo, Seguridad Dinámica, Maleteros Contextuales y Mundo Autónomo
const TRUNK_PROFILES={
  motoconcho:{lb:'Motoconcho',items:['parche','aceite','agua','destornillador'],cash:[6,22]},
  familiar:{lb:'Vehículo familiar',items:['agua','fritura','refresco','botiquin'],cash:[8,25]},
  comercial:{lb:'Vehículo comercial',items:['cafe_grano','artesania','licor','mangu'],cash:[18,55]},
  mecanico:{lb:'Vehículo de mecánico',items:['aceite','parche','alicate','destornillador','bidon'],cash:[12,35]},
  sospechoso:{lb:'Vehículo sospechoso',items:['ganzua','reloj','cadena','tablet'],cash:[35,95],secretDoc:1},
  abandonado:{lb:'Vehículo abandonado',items:['parche','agua','destornillador'],cash:[0,8]}
};
const ECO={
  ensure(){if(!S.eco)S.eco=defaultEco();return S.eco},
  addHeat(dist,amount){const e=this.ensure(),key=dist||'barrio',value=Math.max(0,Number(amount)||0);e.heat[key]=Math.min(100,(e.heat[key]||0)+value);return e.heat[key]},
  biz(bId){const e=this.ensure();if(!e.bizSec[bId])e.bizSec[bId]={incidents:0,lastDay:0,budget:120,cam:0,alarm:0,bars:0,guard:0,lockBox:0,cashCap:1,suspicion:0,recognized:0,cutCount:0,fixCount:0,refusePay:0,trap:0,alertMode:0};return e.bizSec[bId]},
  npcMem(name){const e=this.ensure();if(!e.npcMem[name])e.npcMem[name]={events:[],suspicion:0,recognized:0,grudge:0};return e.npcMem[name]},
  logEvent(kind,bId,dist,details){const e=this.ensure();e.events.unshift({d:S.d,kind,bId:bId||'',dist:dist||'barrio',masked:details.masked!==undefined?!!details.masked:!!S.mask,wit:details.wit||0,cam:!!details.cam,recognized:!!details.recognized});e.events=e.events.slice(0,40)},
  addRumor(txt){const e=this.ensure();if(!e.rumors.includes(txt))e.rumors.unshift(`Día ${S.d}: ${txt}`);e.rumors=e.rumors.slice(0,18)},
  scheduleDelayed(delayDays,kind,data){const e=this.ensure();e.delayed.push({dueD:S.d+delayDays,kind,data})},
  // Escenario B: Robo o hurto en comercio -> memoria, sospecha vs reconocimiento (sin omnisciencia!)
  onShopCrime(bId,nm,kind,camOn,witnessed){
    const e=this.ensure(),bs=this.biz(bId),b=B.find(x=>x.int&&x.int.id===bId),d=b?b.sty:'barrio';
    const recognized=!!((camOn||witnessed)&&!S.mask);
    bs.incidents++;bs.lastDay=S.d;bs.cashCap=Math.max(.45,+(bs.cashCap-.2).toFixed(2));
    if(recognized){bs.recognized=1;bs.suspicion=100}
    else{bs.suspicion=Math.min(75,bs.suspicion+(kind==='rob'?28:18))}
    e.heat[d]=Math.min(100,(e.heat[d]||0)+(kind==='rob'?18:10));
    this.logEvent(kind,bId,d,{wit:witnessed?1:0,cam:camOn,recognized});
    // Transmitir rumor diferido a vecinos y posible investigación policial
    this.scheduleDelayed(2,'shop_rumor',{bId,nm,dist:d,recognized});
    if(recognized||bs.incidents>=2){this.scheduleDelayed(4,'police_lead',{bId,nm,dist:d,recognized})}
    save();return{recognized,suspicion:bs.suspicion}},
  onShopIncident(bId,kind,details={}){
    const e=this.ensure(),bs=this.biz(bId),b=B.find(x=>x.int&&x.int.id===bId),d=b?b.sty:'barrio',nm=b?b.n:bId;
    bs.incidents++;bs.lastDay=S.d;
    const cashLoss=Math.max(0,Number(details.cashLoss)||0);
    const stockLoss=Math.max(0,Number(details.stockLoss)||0);
    if(cashLoss>0){
      bs.budget=Math.max(0,(bs.budget||0)-Math.round(cashLoss*0.5));
      bs.cashCap=Math.max(.45,+((bs.cashCap||1)-.12).toFixed(2));
    }
    // Consecuencia en BIZ_ECO si aún no se aplicó directamente
    if((cashLoss>0||stockLoss>0)&&!details.bizApplied&&typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.ensure==='function'){
      const bz=Object.values(BIZ_ECO.ensure().businesses||{}).find(x=>x&&x.bId===bId);
      if(bz){
        const takenCash=Math.min(Math.max(0,bz.cash||0),cashLoss);
        if(takenCash>0){
          bz.cash=Math.max(0,Math.round((bz.cash-takenCash)*100)/100);
          if(bz.register){
            bz.register.discrepancy=(bz.register.discrepancy||0)+takenCash;
            bz.register.expenses=(bz.register.expenses||0)+takenCash;
            if(Array.isArray(bz.register.ledger))bz.register.ledger.unshift({d:S.d||1,t:'loss_robbery',a:-takenCash,note:'Pérdida por asalto'});
          }
          if(bz.stats)bz.stats.lostCash=(bz.stats.lostCash||0)+takenCash;
        }
        if(stockLoss>0){
          const fromDisp=Math.min(bz.invDisplayed||0,stockLoss);
          bz.invDisplayed=Math.max(0,(bz.invDisplayed||0)-fromDisp);
          const rem=stockLoss-fromDisp;
          if(rem>0)bz.invStored=Math.max(0,(bz.invStored||0)-Math.min(bz.invStored||0,rem));
          if(bz.stats)bz.stats.lostStock=(bz.stats.lostStock||0)+stockLoss;
        }
        if(details.closeEarly){
          bz.closedEarlyDay=S.d||1;
        }
      }
    }
    // Inversión posterior en seguridad tras sufrir pérdidas
    if(bs.incidents>=2&&!bs.alarm&&bs.budget>=40){
      bs.alarm=1;bs.budget-=40;
      this.addRumor(`${nm} instaló una alarma sonora tras sufrir robos.`);
    }else if(bs.incidents>=1&&!bs.cam&&bs.budget>=55){
      bs.cam=1;bs.budget-=55;
      this.addRumor(`${nm} reforzó su seguridad con una cámara en el mostrador.`);
    }
    e.heat[d]=Math.min(100,(e.heat[d]||0)+(kind==='theft'?8:12));
    this.logEvent(kind,bId,d,{wit:details.witnessed?1:0,cam:!!details.cam,recognized:false,masked:!!details.mask,cashLoss,stockLoss});
    this.addRumor(`Vecinos comentan que asaltaron ${nm}${cashLoss?` y se llevaron $${cashLoss}`:''}.`);
    this.scheduleDelayed(1,'shop_rumor',{bId,nm,dist:d,recognized:false});
    if(details.witnessed||bs.incidents>=1)this.scheduleDelayed(2,'police_lead',{bId,nm,dist:d,recognized:false});
    save();return{recognized:false,suspicion:bs.suspicion,cashLoss,stockLoss,cam:bs.cam,alarm:bs.alarm}
  },
  // Al regresar a un comercio tras incidentes (Día 2 / Día 6 de la Prueba de los 7 Días)
  onVisitShop(bId,sellerName){const bs=this.biz(bId);
    if(!bs.incidents)return '';
    if(bs.recognized&&!S.mask){
      bs.alertMode=1;
      return `⚠️ ${sellerName||'El encargado'} te reconoce del incidente anterior y mantiene la mano cerca del botón de alarma.`
    }
    if(S.mask)return '🎭 El encargado ve tu rostro cubierto. No puede reconocerte.';
    if(S.d>bs.lastDay&&bs.suspicion>=25){
      if(bs.suspicion>=55)bs.alertMode=1;
      return bs.alertMode?`👀 Notas que ${sellerName||'el encargado'} te observa en silencio y cambió la disposición del mostrador.`:`👀 ${sellerName||'El encargado'} anda nervioso desde el último incidente.`
    }
    return ''},
  // Escenario A: Anti-explotación eléctrica (cortar UBOX y cobrar reconexión)
  onUboxCut(ub,witnesses){const bs=this.biz(ub.bId),e=this.ensure();
    const camOn=camActive(ub.bId),recognized=!!((camOn||witnesses>0)&&!S.mask);
    bs.cutCount++;bs.lastDay=S.d;bs.incidents++;
    if(recognized){bs.recognized=1;bs.suspicion=100;bs.refusePay=1}
    else{bs.suspicion=Math.min(90,bs.suspicion+22)}
    if(bs.cutCount>=2&&!bs.lockBox){bs.lockBox=1;this.addRumor(`Tras cortes repetidos, ${ub.b.n} colocó candado en su caja eléctrica.`)}
    if(bs.cutCount>=2&&bs.budget>=50&&!bs.cam){bs.cam=1;bs.budget-=50;this.addRumor(`${ub.b.n} instaló una cámara apuntando al contador eléctrico.`)}
    e.heat[ub.sty]=Math.min(100,(e.heat[ub.sty]||0)+8);
    this.logEvent('ubox_cut',ub.bId,ub.sty,{wit:witnesses,cam:camOn,recognized});
    if(bs.trap&&S.mask){addCrime(2,'Sabotaje del contador',75,true,true);save();return '🚨 El dueño grabó el corte, pero no vio tu rostro.'}
    if(bs.trap&&!recognized){bs.recognized=1;bs.refusePay=1;addCrime(2,`Atrapado en trampa eléctrica en ${ub.b.n}`,75,true);return '🚨 ¡ERA UNA TRAMPA! El dueño vigilaba el contador y te grabó cortando el breaker.'}
    save();return ''},
  onUboxFix(ub){const bs=this.biz(ub.bId);
    if(bs.refusePay)return{blocked:1,msg:`🚫 El dueño de ${ub.b.n} niega el pago: «Sospecho que tú mismo provocas estos cortes. Ya contraté otro técnico.»`};
    bs.fixCount++;
    if(bs.cutCount>=1){
      bs.suspicion=Math.min(100,bs.suspicion+35);
      if(bs.fixCount>=2&&bs.cutCount>=2){bs.refusePay=1;bs.trap=1;this.addRumor(`Vecinos comentan que las averías en ${ub.b.n} siempre ocurren justo antes de tus visitas.`)}
    }
    save();return{blocked:0,msg:''}},
  // Escenario C: Maleteros contextuales de vehículos aparcados
  trunkProfileFor(v){const d=distAt(v.x,v.z);
    if(v.t==='moto')return 'motoconcho';
    if(v.t==='truck')return d==='puerto'||d==='barrio'?'comercial':'mecanico';
    if(v.pk&&v.pk.bId==='taller')return 'mecanico';
    if(d==='ciudad'||d==='playa')return (v.k%3===0)?'sospechoso':'familiar';
    return (v.k%4===0)?'abandonado':'familiar'},
  inspectParkedTrunk(v){
    if(!v._trunk){
      const pk=this.trunkProfileFor(v),pr=TRUNK_PROFILES[pk];
      const item=pr.items[Math.floor((v.k*17+S.d*7)%pr.items.length)];
      const cash=pr.cash[0]+Math.floor(Math.random()*(pr.cash[1]-pr.cash[0]+1));
      v._trunk={prof:pk,lb:pr.lb,items:[item],cash,secretDoc:!!pr.secretDoc,opened:0};
    }
    const tr=v._trunk;tr.opened=1;
    // Evaluar testigos diferenciados al abrir un maletero ajeno
    const dNow=distAt(v.x,v.z);
    const nearW=NP.concat(AM).filter(o=>o.vis&&o.t!=='dog'&&Math.hypot(pp(o)[0]-v.x,pp(o)[1]-v.z)<11);
    let witNote='Nadie parece haberte visto abrir el maletero.';
    if(nearW.length){
      const w=nearW[0],rel=R(w.n);
      if(!S.mask&&isAlly(w.n)){witNote=`🤝 ${w.n} te vio, pero como es tu pana mira para otro lado.`}
      else if(rel<0||dNow==='ciudad'||dNow==='playa'){
        const rec=!S.mask;
        shout(w,'¡Oye! ¡Ese vehículo no es tuyo! ¡Policía!',3);
        addCrime(1,'Intento de robo en vehículo aparcado',45,rec,!rec);
        this.logEvent('trunk_raid','',dNow,{wit:nearW.length,cam:false,recognized:rec});
        witNote=`🚨 ${w.n} te sorprendió revisando el maletero y dio aviso a la policía${rec?' (vio tu rostro)':''}.`
      }else{
        shout(w,'¿Ey, qué estás buscando en ese carro?',2.5);
        witNote=`👀 ${w.n} te preguntó qué haces abriendo ese vehículo.`
      }
    }
    const body=`Maletero · ${tr.lb} (${DINFO[dNow].n})\n${witNote}\n\nContenido encontrado:\n• Efectivo: $${tr.cash}\n• Objetos: ${tr.items.length?tr.items.map(id=>(ITEMS[id]||{n:id}).n).join(', '):'vacío'}${tr.secretDoc?'\n• 📄 Sobre confidencial sin remitente':''}`;
    const o={n:`🚘 Maletero · ${tr.lb}`,o:()=>{const ops=[];
      if(tr.cash>0)ops.push([`💵 Tomar $${tr.cash}`,()=>{S.m+=tr.cash;tr.cash=0;H('c',2);toast('Tomaste efectivo del maletero.');this.inspectParkedTrunk(v);return ''}]);
      tr.items.forEach((id,i)=>{const it=ITEMS[id]||{n:id};ops.push([`🎒 Tomar ${it.n}`,()=>{const err=addItem(id);if(err)return err;tr.items.splice(i,1);H('c',2);this.inspectParkedTrunk(v);return ''}])});
      if(tr.secretDoc)ops.push(['📄 Tomar sobre confidencial (riesgo desconocido)',()=>{tr.secretDoc=0;const c=MD.ensure();if(!c.docs.includes('Documentos de Vehículo Sospechoso'))c.docs.unshift('Documentos de Vehículo Sospechoso');this.scheduleDelayed(1,'secret_doc_hunt',{dist:dNow});toast('📄 Guardaste documentos comprometedores.');this.inspectParkedTrunk(v);return ''}]);
      return ops}};
    show(o,body)},
  // Evolución diaria: seguridad dinámica de comercios, rumores, investigaciones y mundo autónomo
  dailyTick(){const e=this.ensure();
    // 1. Adaptación progresiva de comercios con incidentes (Prueba de los 7 Días)
    Object.entries(e.bizSec).forEach(([bId,bs])=>{
      if(!bs.incidents)return;
      const daysSince=S.d-(bs.lastDay||0);
      const b=B.find(x=>x.int&&x.int.id===bId),nm=b?b.n:bId;
      if(daysSince>=2&&!bs.cam&&bs.budget>=50){bs.cam=1;bs.budget-=50;this.addRumor(`${nm} instaló una cámara de seguridad tras los incidentes recientes.`);news(`${nm} reforzó su seguridad con cámara.`)}
      if(daysSince>=3&&!bs.alarm&&bs.budget>=35){bs.alarm=1;bs.budget-=35}
      if(bs.incidents>=2&&daysSince>=4&&!bs.guard&&bs.budget>=30){bs.guard=1;bs.budget-=30;bs.alertMode=1;this.addRumor(`${nm} cambió su rutina y ahora vigila de cerca a cada cliente.`)}
      if(bs.incidents>=2&&!bs.bars)bs.bars=1;
    });
    // 2. Consecuencias diferidas programadas
    const still=[];
    for(const dl of e.delayed){
      if(S.d<dl.dueD){still.push(dl);continue}
      if(dl.kind==='shop_rumor'){
        this.addRumor(`Vecinos en ${DINFO[dl.data.dist].n} comentan el incidente en ${dl.data.nm}.`);
      }else if(dl.kind==='police_lead'){
        const inv={d:S.d,bId:dl.data.bId,nm:dl.data.nm,suspectKnown:!!dl.data.recognized};
        e.investigations.unshift(inv);e.investigations=e.investigations.slice(0,10);
        if(dl.data.recognized){
          addCrime(1,`Investigación policial por ${dl.data.nm}`,50,true);
          news(`La Policía Metropolitana identificó al sospechoso del incidente en ${dl.data.nm}.`);
        }else{
          news(`La Policía Metropolitana abrió investigación por el incidente en ${dl.data.nm} (sin sospechoso identificado).`);
        }
      }else if(dl.kind==='secret_doc_hunt'){
        msg('Desconocido','⚠️ Alguien anda preguntando en Barrio Sur por unos documentos que desaparecieron de un carro. Cuida tu espalda.');
        this.addRumor('Unos tipos en traje preguntan por unos documentos perdidos.');
      }
    }
    e.delayed=still;
    // 3. Presión social por distrito (heat) y mundo autónomo sin el jugador
    Object.keys(e.heat).forEach(d=>{
      if(e.heat[d]>=30&&!e.rumors.some(r=>r.includes(DINFO[d].n)&&r.includes('vigilancia'))){
        this.addRumor(`Comerciantes de ${DINFO[d].n} se organizan y piden más vigilancia por la ola de robos.`);
      }
      e.heat[d]=Math.max(0,e.heat[d]-3);
    });
    this.autonomousTick()},
  autonomousTick(){const e=this.ensure();
    // Decisiones autónomas basadas en estado económico real de NPCs (no ruido aleatorio vacío)
    const richNpc=AM.find(a=>a.L&&!a.clerk&&a.L.m>115&&!a._autoAct);
    if(richNpc){richNpc._autoAct=1;richNpc.L.m-=60;const act=`${richNpc.n} ahorró suficiente y compró mejoras/transporte por su cuenta.`;e.autoLog.unshift(`Día ${S.d}: ${act}`);this.addRumor(act)}
    const debtNpc=AM.find(a=>a.L&&!a.clerk&&a.L.d>140&&!a._autoDebt);
    if(debtNpc){debtNpc._autoDebt=1;const act=`${debtNpc.n} se endeudó fuerte y busca trabajo extra en otro distrito.`;e.autoLog.unshift(`Día ${S.d}: ${act}`);this.addRumor(act)}
    e.autoLog=e.autoLog.slice(0,15)}
};
