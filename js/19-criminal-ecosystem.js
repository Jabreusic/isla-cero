// ISLA CERO — 19: CRIMINAL ECOSYSTEM — Delitos Emergentes, Seguridad Dinámica, Golpes Multi-etapa,
// Investigación Policial Basada en Evidencias, Procedencia de Objetos Robados, Cárcel y Reinserción

const CRIM_CATS={
  menor:{id:'menor',n:'Robos Menores',diff:1,minExp:0,baseReward:[12,45],heat:6,sentenceDays:1},
  establecimiento:{id:'establecimiento',n:'Robos a Establecimientos',diff:2,minExp:12,baseReward:[45,160],heat:14,sentenceDays:3},
  propiedad:{id:'propiedad',n:'Delitos contra Propiedades',diff:2,minExp:15,baseReward:[50,180],heat:16,sentenceDays:3},
  economico:{id:'economico',n:'Delitos Económicos y Fraude',diff:3,minExp:22,baseReward:[90,280],heat:12,sentenceDays:4},
  golpe:{id:'golpe',n:'Golpes Organizados',diff:4,minExp:30,baseReward:[220,680],heat:28,sentenceDays:7}
};

const CRIM_HEIST_PHASES=['oportunidad','informacion','equipo','preparacion','objetivo','ejecucion','resolucion','reparto','consecuencias'];

const CRIM={
  ensure(){
    if(!S.crim)S.crim=defaultCrim();
    const c=S.crim;
    if(!Array.isArray(c.cases))c.cases=[];
    if(!Array.isArray(c.stolenItems))c.stolenItems=[];
    if(!Array.isArray(c.heists))c.heists=[];
    if(!c.npcRecords)c.npcRecords={};
    if(!c.playerRecord)c.playerRecord=defaultCrim().playerRecord;
    if(!Array.isArray(c.victimLog))c.victimLog=[];
    c.inited=1;
    return c;
  },

  contestFalseAccusation(){
    const c=this.ensure();
    const cs=c.cases.find(x=>x.realCulprit!=='Jugador'&&x.suspects?.includes('Jugador')&&
      (x.status==='solved'||x.status==='investigating')&&
      x.evidence.filter(ev=>ev.pointsTo==='Jugador').every(ev=>ev.strength<=25));
    if(!cs)return'No hay una acusación visual débil que puedas impugnar.';
    const wasSolved=cs.status==='solved';
    cs.status='appealed';cs.suspects=cs.suspects.filter(n=>n!=='Jugador');cs.resolvedD=S.d;
    if(wasSolved){
      S.charges=S.charges.filter(title=>title!==cs.title);
      S.fines=Math.max(0,(S.fines||0)-Math.max(40,Math.round(cs.lossValue*.8)));
      c.playerRecord.convictions=Math.max(0,(c.playerRecord.convictions||0)-1);
      c.playerRecord.status=c.playerRecord.convictions?'antecedentes':'respetado';
    }
    if(typeof LIFE!=='undefined')LIFE.publishArticle('seguridad',`Impugnada acusación por ${cs.title}`,
      'La identificación visual no bastó para atribuir el delito. La investigación sigue abierta.',`appeal_${cs.id}`);
    save();
    return`Impugnaste ${cs.title}: retiraron la identificación insuficiente y corrigieron tu expediente.`;
  },

  // ---------- Seguridad Dinámica de un Establecimiento (conectada a BIZ_ECO + ECO) ----------
  securityPowered(biz){
    if(typeof hasPower==='function')return hasPower(biz.bId||biz.id,biz.dist);
    if(biz.equipment?.inversor_biz||biz.expansions?.includes('respaldo_inversor'))return true;
    return typeof INFRA!=='undefined'&&INFRA._inited?INFRA.getBuildingPowerState(biz.bId||biz.id,biz.dist).hasPower:typeof BLK==='undefined'||!BLK;
  },

  securityRating(biz){
    if(!biz)return{score:15,camWorking:false,alarmWorking:false,hasSafe:false,staffActive:0};
    const eq=biz.equipment||{};
    const powered=this.securityPowered(biz);
    // Los sistemas pueden fallar si su durabilidad baja o por fallo aleatorio leve (~10%)
    const camWorking=!!(powered&&eq.camaras&&eq.camaras.durability>20&&Math.random()>.10);
    const alarmWorking=!!(powered&&eq.alarma&&eq.alarma.durability>20&&Math.random()>.08);
    const hasSafe=!!eq.caja_fuerte;
    const staffActive=(biz.employees||[]).filter(e=>!e.absentToday).length;
    const ecoSec=(typeof ECO!=='undefined'&&biz.bId)?ECO.biz(biz.bId):null;
    const ecoBonus=ecoSec?(ecoSec.cam?14:0)+(ecoSec.guard?20:0)+(ecoSec.bars?10:0):0;
    const score=clamp(12+(camWorking?22:0)+(alarmWorking?18:0)+(hasSafe?12:0)+staffActive*9+ecoBonus,5,96);
    return{score,camWorking,alarmWorking,hasSafe,staffActive};
  },

  theftRisk(biz){
    const rating=this.securityRating(biz);
    const heat=(S.eco?.heat?.[biz.dist]||0);
    const night=(S.t||0)<360||(S.t||0)>=1080;
    const powerDown=!this.securityPowered(biz);
    return Math.min(.9,Math.max(.02,(.28-rating.score*.002)*(1+heat/100)*(night?1.25:1)*(powerDown?1.45:1)));
  },

  // Punto de entrada interactivo para robos a comercios (minijuego de ganzúa/sigilo o turno en navegador)
  attemptBusinessTheft(bizId,part,approach){
    const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[bizId]:null;
    if(!biz||biz.owner==='Jugador')return{ok:false,msg:'No hay un negocio ajeno disponible.'};
    const mode=approach||'sigilo',area=part||'mostrador';
    const liveBrowser=typeof document!=='undefined'&&document.body;
    if(liveBrowser&&mode!=='asalto'&&typeof ACTIVITIES!=='undefined'&&ACTIVITIES.run){
      if(area==='caja_fuerte'&&!biz.equipment?.caja_fuerte)return{ok:false,msg:'Este local no tiene caja fuerte.'};
      if(area==='caja_fuerte'&&!S.inv?.some(id=>['ganzua','destornillador'].includes(id)))return{ok:false,msg:'La caja fuerte requiere ganzúa o destornillador.'};
      if(S.e<10)return{ok:false,msg:'Estás demasiado cansado.'};
      const key=`business_theft_${biz.id}_${area}`;
      if(S.st?.[key]===S.d)return{ok:false,msg:'Ya vaciaste este lugar hoy.'};
      const err=ACTIVITIES.run('lockpick',{
        title:area==='caja_fuerte'?`🔓 Forzar caja fuerte · ${biz.name}`:`🕶️ Sigilo en ${biz.name}`,
        energy:0,minutes:0,
        settle:win=>{
          if(!win){
            S.e=Math.max(0,(S.e||0)-5);
            if(typeof ECO!=='undefined')ECO.addHeat(biz.dist,4);
            return `Fallaste el intento en ${biz.name}. El ruido atrajo atención en la zona.`;
          }
          return this.playerBusinessTheft(bizId,area,mode).msg;
        }
      });
      return{ok:!err,msg:err||''};
    }
    if(liveBrowser&&mode==='asalto'&&typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.start&&document.getElementById('workShiftHud')){
      const err=WORK_SHIFT.start({
        title:`⚠️ Asalto en ${biz.name}`,subtitle:'Vaciando el mostrador...',timed:true,durationSec:3.5,gameMinutes:10,anim:'work',maxRadius:4,
        onComplete:()=>this.playerBusinessTheft(bizId,area,mode).msg
      });
      return{ok:!err,msg:err||''};
    }
    return this.playerBusinessTheft(bizId,area,mode);
  },

  // La denuncia describe el faltante; la identidad solo procede de observación real.
  playerBusinessTheft(bizId,part,approach){
    const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[bizId]:null;
    if(!biz||biz.owner==='Jugador')return{ok:false,msg:'No hay un negocio ajeno disponible.'};
    const building=typeof B!=='undefined'?B.find(b=>b.int?.id===biz.bId):null;
    const mode=approach||'sigilo',area=part||'mostrador';
    const closed=building&&typeof bldClosed==='function'?bldClosed(building):false;
    const entered=building&&typeof inBld!=='undefined'&&inBld===building;
    if(mode==='asalto'&&closed)return{ok:false,msg:'No hay personal a quien asaltar. Entra para robar en sigilo.'};
    const inStorage=area==='trastienda'&&biz.storageFloorId&&typeof upFloor!=='undefined'&&upFloor?.id===biz.storageFloorId;
    if(area==='trastienda'&&biz.storageFloorId&&!inStorage)return{ok:false,msg:'Debes entrar a la trastienda o subir al almacén para alcanzar la mercancía.'};
    if(mode!=='asalto'&&building&&!entered&&!inStorage)return{ok:false,msg:'Debes entrar al local para alcanzar ese objeto.'};
    if(area==='caja_fuerte'&&!biz.equipment?.caja_fuerte)return{ok:false,msg:'Este local no tiene caja fuerte.'};
    if(area==='caja_fuerte'&&typeof S!=='undefined'&&!S.inv?.some(id=>['ganzua','destornillador'].includes(id)))return{ok:false,msg:'La caja fuerte requiere ganzúa o destornillador.'};
    if(S.e<(mode==='asalto'?18:10))return{ok:false,msg:'Estás demasiado cansado.'};
    const key=`business_theft_${biz.id}_${area}`;
    const legacyKey=area==='mostrador'&&biz.bId?`rob_${biz.bId}`:'';
    if(S.st?.[key]===S.d||(legacyKey&&S.st?.[legacyKey]===S.d))return{ok:false,msg:'Ya vaciaste este lugar hoy.'};
    const nearby=inStorage&&typeof upFloor!=='undefined'&&typeof pl!=='undefined'
      ?(upFloor.npcs||[]).filter(n=>!n.dead&&Math.hypot(n.x-pl.x,n.z-pl.z)<5).map(n=>n.n)
      :typeof NP!=='undefined'&&typeof AM!=='undefined'&&typeof pl!=='undefined'
      ?NP.concat(AM).filter(n=>n.vis&&!n.dead&&n.t!=='dog'&&
        (!building||typeof bldAt!=='function'||bldAt((typeof pp==='function'?pp(n)[0]:n.x),(typeof pp==='function'?pp(n)[1]:n.z))===building)&&
        Math.hypot((typeof pp==='function'?pp(n)[0]:n.x)-pl.x,(typeof pp==='function'?pp(n)[1]:n.z)-pl.z)<(mode==='asalto'?9:5)).map(n=>n.n):[];
    const workers=nearby;
    if(mode==='asalto'&&!workers.length)return{ok:false,msg:'No hay nadie presente. Puedes entrar y robar sin confrontación.'};
    const powered=this.securityPowered(biz);
    const camera=!!(powered&&typeof tm!=='undefined'&&typeof camOff!=='undefined'&&tm>=camOff&&biz.equipment?.camaras?.durability>20);
    const alarm=!!(powered&&biz.equipment?.alarma?.durability>20);
    let cash=0,units=0;
    if(area==='caja_fuerte'){cash=Math.min(biz.safeCash||0,Math.max(25,Math.round((biz.safeCash||0)*.6)));biz.safeCash-=cash}
    else if(area==='trastienda'){units=Math.min(biz.invStored||0,4);biz.invStored-=units}
    else if(area==='vitrina'){units=Math.min(biz.invDisplayed||0,3);biz.invDisplayed-=units}
    else{cash=Math.min(biz.cash||0,Math.max(20,Math.round((biz.cash||0)*.4)));biz.cash-=cash}
    if(!cash&&!units)return{ok:false,msg:'No queda botín en este lugar.'};
    const value=cash+units*(BIZ_CATALOG[biz.type]?.basePrice||12);
    S.st=S.st||{};S.st[key]=S.d;if(legacyKey)S.st[legacyKey]=S.d;S.e=Math.max(0,S.e-(mode==='asalto'?18:10));
    if(cash){S.m+=cash;if(typeof markIllicitCash==='function')markIllicitCash(cash,`Robo en ${biz.name}`)}
    if(units)this.registerStolenItem(`Mercancía de ${biz.name} (${units} uds)`,biz.id,biz.owner,value,false);
    const evidence=[];
    if(camera&&!S.mask)evidence.push({desc:`Cámara de ${biz.name}`,pointsTo:'Jugador',strength:48});
    if(workers.length&&!S.mask)evidence.push({desc:`Identificación de ${workers[0]}`,pointsTo:'Jugador',strength:45});
    const immediate=mode==='asalto'||workers.length>0||alarm;
    const incident={d:S.d,bizId:biz.id,owner:biz.owner,realCulprit:'Jugador',loss:value,witnesses:workers,evidence,immediate,discovered:immediate};
    const c=this.ensure();c.pendingBusinessThefts=c.pendingBusinessThefts||[];c.pendingBusinessThefts.push(incident);
    biz.invDamaged=(biz.invDamaged||0)+units;
    if(immediate)this.discoverBusinessTheft(incident);
    if(workers.length&&typeof robberyWitnesses==='function'&&typeof pl!=='undefined'){
      robberyWitnesses({x:pl.x,z:pl.z,loot:value,cameraOn:camera,placeId:biz.bId,
        placeName:biz.name,sellerName:biz.owner,witnessNames:workers,theftKind:mode});
      if(typeof addCrime==='function')addCrime(2,`${mode==='asalto'?'Asalto':'Hurto de mercancía'} en ${biz.name}`,
        Math.max(55,Math.round(value*.8)),true,!!S.mask);
    }
    if(typeof ECO!=='undefined'){
      if(ECO.onShopCrime&&biz.bId)ECO.onShopCrime(biz.bId,biz.name,mode==='asalto'?'rob':'steal',camera,workers.length>0);
      ECO.addHeat(biz.dist,immediate?8:2);
    }
    if(typeof H==='function')H('c',mode==='asalto'?8:4);
    save();
    const identified=evidence.some(e=>e.pointsTo==='Jugador');
    const detection=workers.length?'El personal llamó a la policía.':alarm?'Se activó la alarma.':immediate?'El robo quedó reportado.':'Nadie lo ha denunciado aún.';
    const identity=identified?(camera?'La cámara grabó tu rostro.':'El personal vio tu cara.'):
      S.mask&&(camera||workers.length)?'🎭 Rostro cubierto. No pudieron identificarte.':'Sin identificación.';
    return{ok:true,cash,units,detected:immediate,identified,msg:`Te llevaste ${cash?'$'+cash:units+' unidades de mercancía'} de ${biz.name}. ${detection} ${identity}`};
  },

  discoverBusinessTheft(incident){
    if(incident.reported)return;
    incident.discovered=true;incident.reported=true;
    const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[incident.bizId]:null;
    if(!biz)return;
    this.openCase({cat:'establecimiento',title:`Robo en ${biz.name}`,victim:biz.owner,bizId:biz.id,
      realCulprit:incident.realCulprit||'',reportedBy:incident.witnesses[0]||biz.owner,witnesses:incident.witnesses,
      evidence:incident.evidence,suspects:incident.evidence.filter(e=>e.pointsTo).map(e=>e.pointsTo),lossValue:incident.loss});
    if(typeof LIFE!=='undefined'){
      LIFE.createPost(biz.owner,'estado',`Descubrí un robo en ${biz.name}. Faltan bienes por $${incident.loss}.`,'#dc2626','#SeguridadCero');
      LIFE.addMemory('robo',[biz.owner],`Robo de $${incident.loss} en ${biz.name}.`,4,-70,[biz.owner,...incident.witnesses]);
    }
    biz.rep=Math.max(15,biz.rep-3);
  },

  // ---------- Procedencia y Trazabilidad de Objetos Robados ----------
  registerStolenItem(name,originBizId,ownerName,value,reported){
    const c=this.ensure();
    const item={
      id:`stl_${S.d}_${c.stolenItems.length}_${Math.floor(Math.random()*999)}`,
      name,originBizId:originBizId||'',owner:ownerName||'Desconocido',
      value:Math.max(5,Math.round(value||20)),
      stolenD:S.d,reported:!!reported,recovered:false,
      hotLevel:reported?80:35,sold:false
    };
    c.stolenItems.unshift(item);
    c.stolenItems=c.stolenItems.slice(0,60);
    return item;
  },

  // Vender objeto robado con control anti-dinero-infinito según procedencia y denuncias
  fenceStolenItem(itemId){
    const c=this.ensure();
    const it=c.stolenItems.find(x=>x.id===itemId&&!x.sold&&!x.recovered);
    if(!it)return{ok:false,msg:'Objeto no disponible.'};
    const factor=it.reported?0.32:0.58;
    const pay=Math.max(4,Math.round(it.value*factor));
    it.sold=true;
    S.m+=pay;
    if(typeof markIllicitCash==='function')markIllicitCash(pay,`Venta de ${it.name} robado`);
    if(it.reported&&Math.random()<.35){
      this.addEvidenceToOrigin(it.originBizId,`Venta de mercancía denunciada (${it.name}) rastreada en empeño`,'Jugador',35);
    }
    save();
    return{ok:true,pay,msg:`Vendiste ${it.name} (${it.reported?'denunciado · bajo pago':'sin denuncia'}) por +$${pay}.`};
  },

  // ---------- Sistema de Investigación Policial (Cero conocimiento mágico!) ----------
  openCase(opts){
    const c=this.ensure();
    const o=opts||{};
    const evs=Array.isArray(o.evidence)?o.evidence:[];
    const wits=Array.isArray(o.witnesses)?o.witnesses:[];
    const suspects=Array.isArray(o.suspects)?o.suspects:[];
    const cs={
      id:`case_${S.d}_${c.cases.length}_${Math.floor(Math.random()*999)}`,
      d:S.d,cat:o.cat||'establecimiento',
      title:o.title||'Denuncia por robo',
      victim:o.victim||'Comerciante',
      bizId:o.bizId||'',
      realCulprit:o.realCulprit||'', // Oculto a la policía: solo se descubre si hay evidencia real!
      reportedBy:o.reportedBy||o.victim||'Testigo',
      witnesses:wits,
      evidence:evs, // [{desc, pointsTo, strength}]
      suspects,
      progress:0,
      status:evs.length||wits.length?'investigating':'open',
      daysActive:0,
      resolvedD:0,
      lossValue:o.lossValue||0
    };
    c.cases.unshift(cs);
    c.cases=c.cases.slice(0,40);

    // Marcar objetos robados de ese comercio como denunciados
    if(cs.bizId){
      c.stolenItems.filter(x=>x.originBizId===cs.bizId&&!x.reported).forEach(x=>{x.reported=true;x.hotLevel=85});
    }

    // Noticia en Diario Cero (sin revelar al culpable si no hay pruebas públicas!)
    if(typeof LIFE!=='undefined'){
      LIFE.publishArticle('seguridad',`Denuncia policial: ${cs.title}`,`${cs.victim} reportó pérdidas estimadas en $${cs.lossValue}. La Policía Metropolitana abrió el expediente ${cs.id}.`,`crim_${cs.id}`);
    }
    save();
    return cs;
  },

  addEvidenceToOrigin(bizId,desc,pointsTo,strength){
    const c=this.ensure();
    const cs=c.cases.find(x=>x.bizId===bizId&&(x.status==='open'||x.status==='investigating'));
    if(!cs)return;
    cs.evidence.push({desc,pointsTo:pointsTo||'',strength:strength||25});
    if(pointsTo&&!cs.suspects.includes(pointsTo))cs.suspects.push(pointsTo);
    cs.status='investigating';
  },

  advanceInvestigations(){
    const c=this.ensure();
    c.cases.forEach(cs=>{
      if(cs.status!=='open'&&cs.status!=='investigating')return;
      cs.daysActive++;
      const totalEv=cs.evidence.reduce((s,e)=>s+(e.strength||15),0)+cs.witnesses.length*18;

      // Si no hay testigos ni evidencias reales, el caso queda SIN RESOLVER tras 3 días!
      if(totalEv<=0){
        if(cs.daysActive>=3){
          cs.status='unsolved';
          cs.resolvedD=S.d;
          if(typeof LIFE!=='undefined'){
            LIFE.publishArticle('seguridad',`Caso archivado sin resolver: ${cs.title}`,`Por falta de testigos y evidencias verificables, la Policía archivó el expediente ${cs.id}.`,`unsolved_${cs.id}`);
          }
        }
        return;
      }

      cs.status='investigating';
      cs.progress=Math.min(100,cs.progress+Math.round(12+totalEv*.38));

      // Identificar sospechoso únicamente desde evidencias que apunten a alguien
      const pointed=cs.evidence.find(e=>e.pointsTo);
      if(pointed&&!cs.suspects.includes(pointed.pointsTo))cs.suspects.push(pointed.pointsTo);

      if(cs.progress>=100){
        if(cs.suspects.length){
          cs.status='solved';
          cs.resolvedD=S.d;
          const acc=cs.suspects[0];
          this.recordOffense(acc,cs.cat,cs.title);
          if(acc==='Jugador'){
            S.fines=(S.fines||0)+Math.max(40,Math.round(cs.lossValue*.8));
            if(!S.charges.includes(cs.title))S.charges.push(cs.title);
            c.playerRecord.status='investigado';
            msg('Policía Metropolitana',`🚔 Expediente ${cs.id} cerrado con evidencias en tu contra (${cs.title}). Tienes citación/multa pendiente.`);
          }else{
            if(typeof LIFE!=='undefined'){
              LIFE.publishArticle('seguridad',`Policía identifica a ${acc} en investigación por ${cs.title}`,`Tras ${cs.daysActive} días de pesquisas y testimonios, las autoridades emitieron orden contra ${acc}.`,`solved_${cs.id}`);
            }
          }
        }else{
          cs.status='unsolved';
          cs.resolvedD=S.d;
        }
      }
    });
  },

  recordOffense(name,cat,desc){
    const c=this.ensure();
    if(name==='Jugador'){
      c.playerRecord.convictions++;
      c.playerRecord.status='antecedentes';
      return;
    }
    if(!c.npcRecords[name])c.npcRecords[name]={offenses:[],status:'respetado',inJailUntil:0};
    c.npcRecords[name].offenses.push({d:S.d,cat,desc});
    c.npcRecords[name].status=c.npcRecords[name].offenses.length>=2?'delincuente':'sospechoso';
  },

  // ---------- Robo Emergente de un NPC a un Comercio (con consecuencias económicas y de seguridad) ----------
  simulateNpcBusinessTheft(thiefName,bizId,opts){
    const c=this.ensure(),o=opts||{};
    const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[bizId]:null;
    if(!biz||biz.status!=='open')return{ok:false,reason:'negocio_no_disponible'};

    const sec=this.securityRating(biz);
    const hasStock=(biz.invDisplayed+biz.invStored)>0;
    const stealUnits=hasStock?Math.min(biz.invDisplayed+biz.invStored,Math.max(2,Math.min(8,Math.floor((biz.invDisplayed+biz.invStored)*.25)))):0;
    const stealCash=Math.min(Math.max(0,biz.cash),sec.hasSafe?15:45);
    if(stealUnits<=0&&stealCash<=0)return{ok:false,reason:'sin_botin'};

    // Aplicar pérdidas económicas reales al negocio
    let rem=stealUnits;
    const fromDisp=Math.min(biz.invDisplayed,rem);biz.invDisplayed-=fromDisp;rem-=fromDisp;
    const fromStor=Math.min(biz.invStored,rem);biz.invStored-=fromStor;
    biz.cash-=stealCash;
    const unitVal=Math.round((BIZ_CATALOG[biz.type]?.basePrice||12));
    const totalLoss=stealUnits*unitVal+stealCash;
    if(typeof ECO!=='undefined')ECO.addHeat(biz.dist,sec.camWorking?5:10);

    // Registrar procedencia de mercancía robada
    const stolenItem=this.registerStolenItem(`Mercancía de ${biz.name} (${stealUnits} uds)`,biz.id,biz.owner,totalLoss,false);

    // Evaluar testigos y evidencias reales (sin omnisciencia!)
    const witnesses=Array.isArray(o.witnesses)?o.witnesses:[];
    const evidence=[];
    if(o.forceNoEvidence){
      // Delito limpio sin testigos ni cámaras -> quedará sin resolver
    }else{
      if(sec.camWorking&&!o.masked)evidence.push({desc:`Grabación CCTV de ${biz.name}`,pointsTo:thiefName,strength:42});
      if(witnesses.length)evidence.push({desc:`Testimonio de ${witnesses.join(', ')}`,pointsTo:'',strength:18});
      if(typeof NPC_MIND!=='undefined'){
        for(const witnessName of witnesses){
          const witness=(typeof AM!=='undefined'?AM.find(n=>n.n===witnessName):null)||(typeof NP!=='undefined'?NP.find(n=>n.n===witnessName):null);
          if(witness){
            const suspect=thiefName==='Jugador'?(typeof pl!=='undefined'?pl:null):
              (typeof NP!=='undefined'?NP.find(n=>n.n===thiefName):null)||(typeof AM!=='undefined'?AM.find(n=>n.n===thiefName):null);
            const report=NPC_MIND.getPoliceReport(witnessName,witness,thiefName,suspect);
            if(report.certainty>=35) evidence.push({desc:`Identificación visual: ${report.desc}`,pointsTo:report.identity==='persona no identificada'?'':report.identity,strength:Math.min(55,Math.round(report.certainty*.55))});
          }
        }
      }
    }

    // Descubrimiento del faltante por el comerciante + mejora posterior de seguridad
    const discoveredMissing=stealUnits>0||stealCash>0;
    const noticedNow=witnesses.length>0||sec.camWorking||sec.alarmWorking;
    let securityUpgraded=false;
    if(discoveredMissing&&noticedNow){
      biz.invDamaged=(biz.invDamaged||0)+1;
      // El negocio refuerza seguridad si tiene fondos y le faltan cámaras o alarma
      if(!biz.equipment.camaras&&biz.cash>=150){
        biz.cash-=150;
        biz.equipment.camaras={id:'camaras',durability:100,installedD:S.d};
        securityUpgraded=true;
      }else if(!biz.equipment.alarma&&biz.cash>=130){
        biz.cash-=130;
        biz.equipment.alarma={id:'alarma',durability:100,installedD:S.d};
        securityUpgraded=true;
      }else{
        biz.priceMult=+(Math.min(1.45,biz.priceMult+0.05)).toFixed(2);
      }
    }

    // Abrir investigación si fue denunciado por dueño o testigo
    const reported=o.report!==false&&noticedNow;
    let policeCase=null;
    if(reported){
      policeCase=this.openCase({
        cat:'establecimiento',
        title:`Robo en ${biz.name}`,
        victim:biz.owner,
        bizId:biz.id,
        realCulprit:thiefName,
        reportedBy:witnesses[0]||biz.owner,
        witnesses,
        evidence,
        suspects:evidence.filter(e=>e.pointsTo).map(e=>e.pointsTo),
        lossValue:totalLoss
      });
    }

    // Consecuencias sociales y digitales (sin filtrar al culpable si no hay pruebas!)
    if(typeof LIFE!=='undefined'&&noticedNow){
      const pubText=witnesses.length
        ?`⚠️ ¡Robaron en ${biz.name}! ${witnesses[0]} vio el movimiento y ya se puso la denuncia.`
        :`⚠️ Hoy descubrimos faltantes de inventario en ${biz.name} (-$${totalLoss}). ¡Hay que reforzar seguridad!`;
      LIFE.createPost(biz.owner==='Jugador'?'Vecina Carmen':biz.owner,'estado',pubText,'#dc2626','#SeguridadCero');
      LIFE.addMemory('robo',[biz.owner,thiefName],`Robo de $${totalLoss} en ${biz.name}.`,4,-70,[biz.owner,...witnesses]);
    }
    if(!noticedNow&&o.report!==false){
      c.pendingBusinessThefts=c.pendingBusinessThefts||[];
      c.pendingBusinessThefts.push({d:S.d,bizId:biz.id,owner:biz.owner,realCulprit:thiefName,
        loss:totalLoss,witnesses:[],evidence:[],discovered:false,reported:false});
    }
    save();
    return{ok:true,stealUnits,stealCash,totalLoss,discoveredMissing,securityUpgraded,stolenItem,policeCase};
  },

  simulateNpcPersonTheft(thiefName,victimName,opts){
    const people=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]);
    const thief=people.find(n=>n.n===thiefName&&n.L&&!n.dead);
    const victim=people.find(n=>n.n===victimName&&n.L&&!n.dead);
    if(!thief||!victim||thief===victim||victim.L.m<=0)return{ok:false,reason:'personas_no_disponibles'};
    const o=opts||{},witnesses=Array.isArray(o.witnesses)?o.witnesses:[];
    const loss=Math.min(victim.L.m,Math.max(5,Math.round(victim.L.m*.2)));
    victim.L.m-=loss;
    thief.L.m=(thief.L.m||0)+loss;
    const district=typeof distAt==='function'?distAt(victim.x||0,victim.z||0):'barrio';
    if(typeof ECO!=='undefined')ECO.addHeat(district,8);
    const cs=this.openCase({cat:'menor',title:`Robo a ${victimName}`,victim:victimName,
      realCulprit:thiefName,reportedBy:victimName,witnesses,
      evidence:witnesses.length?[{desc:`Testimonio de ${witnesses[0]}`,pointsTo:thiefName,strength:40}]:[],
      suspects:witnesses.length?[thiefName]:[],lossValue:loss});
    if(typeof LIFE!=='undefined'){
      LIFE.addMemory('robo',[thiefName,victimName],`${victimName} perdió $${loss} en un robo.`,4,-65,[thiefName,victimName,...witnesses]);
      LIFE.startRumor(victimName,thiefName,`${victimName} denunció un robo en ${district}`, -1,'seguridad',[victimName,...witnesses]);
    }
    return{ok:true,loss,caseId:cs.id};
  },

  // ---------- Jugador como Víctima de Delito ----------
  victimizePlayer(thiefName,kind){
    const c=this.ensure();
    const attacker=thiefName||'El Flaco';
    const loss=Math.min(S.m,Math.max(10,Math.round(S.m*.22)));
    S.m=Math.max(0,S.m-loss);
    const ev={d:S.d,kind:kind||'robo_callejero',by:attacker,loss};
    c.victimLog.unshift(ev);
    c.victimLog=c.victimLog.slice(0,20);
    const cs=this.openCase({
      cat:'menor',
      title:`Robo sufrido por ${S.playerName||'Alex'}`,
      victim:'Jugador',
      realCulprit:attacker,
      reportedBy:'Jugador',
      witnesses:['Jugador'],
      evidence:[{desc:'Descripción de la víctima',pointsTo:attacker,strength:38}],
      suspects:[attacker],
      lossValue:loss
    });
    if(typeof LIFE!=='undefined'){
      LIFE.onPlayerAction('argue',attacker,`${attacker} te robó $${loss}.`);
      LIFE.createPost('Jugador','estado',`Me acaban de robar $${loss} en la calle. ¡Ojo en la zona!`,'#dc2626','#AlertaVecinal');
    }
    msg('Seguridad Barrio',`🚨 Fuiste víctima de un robo (-$${loss}). Se abrió denuncia policial (${cs.id}).`);
    save();
    return{ok:true,loss,caseId:cs.id};
  },

  // ---------- Golpes Organizados Multi-etapa (9 fases + reparto y posibles disputas/traición) ----------
  planHeist(opts){
    const c=this.ensure(),o=opts||{};
    const crew=(o.crew||[]).map(m=>({
      name:m.name,
      trust:clamp(m.trust??50,0,100),
      exp:clamp(m.exp??30,0,100),
      skill:clamp(m.skill??40,0,100),
      loyalty:clamp(m.loyalty??55,0,100),
      nerves:clamp(m.nerves??35,0,100),
      ambition:clamp(m.ambition??50,0,100),
      cutPct:m.cutPct||Math.floor(100/Math.max(1,(o.crew||[]).length))
    }));
    const h={
      id:`hst_${S.d}_${c.heists.length}_${Math.floor(Math.random()*999)}`,
      name:o.name||'Golpe al Almacén Comercial',
      targetBizId:o.targetBizId||'',
      leader:o.leader||(crew[0]&&crew[0].name)||'Jugador',
      phaseIdx:0,
      phase:CRIM_HEIST_PHASES[0],
      intel:0,
      resources:o.resources||0,
      crew,
      loot:0,
      outcome:'',
      dispute:false,
      betrayal:false,
      log:[`Día ${S.d}: Oportunidad detectada (${o.name||'Golpe'}).`]
    };
    c.heists.unshift(h);
    c.heists=c.heists.slice(0,20);
    save();
    return h;
  },

  advanceHeist(heistId,forceDispute){
    const c=this.ensure(),h=c.heists.find(x=>x.id===heistId);
    if(!h||h.outcome)return{ok:false,msg:'Golpe no activo.'};
    if(h.phaseIdx<CRIM_HEIST_PHASES.length-1)h.phaseIdx++;
    h.phase=CRIM_HEIST_PHASES[h.phaseIdx];

    if(h.phase==='informacion'){h.intel=Math.min(100,h.intel+45);h.log.push('Información de horarios y cámaras recopilada.')}
    else if(h.phase==='preparacion'){h.resources+=1;h.log.push('Herramientas y ruta de escape preparadas.')}
    else if(h.phase==='ejecucion'){
      const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[h.targetBizId]:null;
      const secScore=biz?this.securityRating(biz).score:45;
      const crewSkill=h.crew.reduce((s,m)=>s+m.skill+m.exp*.5-m.nerves*.3,0)/Math.max(1,h.crew.length);
      const successScore=crewSkill+h.intel*.4+h.resources*15-secScore*.65;
      if(successScore>=15){
        h.loot=Math.round(240+Math.max(0,successScore)*4);
        if(biz){biz.cash=Math.max(0,biz.cash-Math.round(h.loot*.5));biz.invStored=Math.max(0,biz.invStored-6)}
        h.log.push(`Operación ejecutada con éxito parcial/total: botín estimado $${h.loot}.`);
      }else{
        h.loot=0;
        h.outcome='failed';
        h.log.push('La operación falló: la seguridad y los nervios del equipo frustraron el golpe.');
      }
    }else if(h.phase==='reparto'&&h.loot>0){
      // Evaluar disputas por el reparto según ambición vs lealtad
      const greedy=h.crew.find(m=>m.ambition>=70&&m.loyalty<60);
      if(forceDispute||greedy){
        h.dispute=true;
        const who=(greedy&&greedy.name)||(h.crew[1]&&h.crew[1].name)||h.crew[0].name;
        h.log.push(`⚠️ Disputa en el reparto: ${who} exige una tajada mayor y discute fuerte con el grupo.`);
        if(typeof LIFE!=='undefined'&&h.crew.length>=2){
          const a=h.crew[0].name,b=who===a?h.crew[1].name:who;
          LIFE.adjustRel(a,b,{aff:-30,trust:-35,rival:30,resent:28});
          LIFE.adjustRel(b,a,{aff:-30,trust:-35,rival:30,resent:28});
          LIFE.addMemory('discusion_reparto',[a,b],`Discutieron por el reparto del golpe (${h.name}).`,4,-75,[a,b]);
        }
        if(greedy&&greedy.loyalty<35){
          h.betrayal=true;
          h.log.push(`🐍 Traición: ${who} se escapó con parte del botín.`);
        }
      }else{
        h.log.push(`Botín de $${h.loot} repartido según lo acordado.`);
      }
    }else if(h.phase==='consecuencias'){
      if(!h.outcome)h.outcome=h.loot>0?'success':'failed';
      if(h.targetBizId){
        const biz=typeof BIZ_ECO!=='undefined'?BIZ_ECO.ensure().businesses[h.targetBizId]:null;
        if(biz){
          this.openCase({
            cat:'golpe',
            title:`Golpe organizado en ${biz.name}`,
            victim:biz.owner,
            bizId:biz.id,
            realCulprit:h.leader,
            reportedBy:biz.owner,
            witnesses:[],
            evidence:h.betrayal?[{desc:'Filtración interna tras traición en el reparto',pointsTo:h.leader,strength:55}]:[{desc:'Rastro de intrusión organizada',pointsTo:'',strength:20}],
            lossValue:h.loot
          });
        }
      }
    }
    save();
    return{ok:true,phase:h.phase,loot:h.loot,dispute:h.dispute,betrayal:h.betrayal,outcome:h.outcome};
  },

  // ---------- Cárcel, Condena Integrada al Calendario y Reinserción Social ----------
  serveSentence(days,reason){
    const c=this.ensure(),dCount=Math.max(1,days||2);
    c.playerRecord.convictions++;
    c.playerRecord.daysServed+=dCount;
    c.playerRecord.status='antecedentes';
    c.playerRecord.inPrisonUntil=S.d+dCount;
    advanceGameDays(dCount,'sleep');
    S.t=480;
    S.wanted=0;S.charges=[];
    S.e=80;S.h=75;
    // Deterioro laboral/social leve al ingresar, más posible visita de un aliado
    if(typeof EDU!=='undefined')S.edu.laborRep=Math.max(0,(S.edu.laborRep||0)-10);
    if(typeof LIFE!=='undefined'){
      LIFE.addRep('barrio',-6);
      const ally=(S.social&&S.social.allies&&S.social.allies[0])||'Doña Rosa';
      c.playerRecord.visits.push({d:S.d-1,who:ally});
      LIFE.addMemory('carcel',['Jugador',ally],`Cumpliste ${dCount} día(s) de condena (${reason||'sentencia'}). ${ally} te visitó.`,4,-35,['Jugador',ally]);
    }
    save();
    return`🔒 Cumpliste ${dCount} día(s) de condena en la prisión de Isla Cero (hoy es Día ${S.d}). Ahora puedes participar en actividades de reinserción para recuperar tu reputación.`;
  },

  reinsertionActivity(kind){
    const c=this.ensure();
    const acts={
      comunidad:{n:'Servicio comunitario en Barrio Sur',pts:20,rep:8,cost:0,energy:14,mins:90,dur:4.5},
      taller:{n:'Taller de reinserción laboral',pts:25,rep:10,cost:15,energy:12,mins:75,dur:4.5},
      restitucion:{n:'Restitución económica a comercios afectados',pts:35,rep:14,cost:40,energy:6,mins:45,dur:3.5}
    };
    const act=acts[kind]||acts.comunidad;
    if(c.playerRecord.lastReinsertionD===S.d)return 'Ya realizaste una actividad de reinserción hoy. Vuelve mañana para continuar.';
    if(S.m<act.cost)return`Necesitas $${act.cost} para ${act.n}.`;
    if((S.e||0)<act.energy)return`Necesitas al menos ${act.energy}% de energía para ${act.n}.`;
    const complete=()=>{
      if(c.playerRecord.lastReinsertionD===S.d)return 'Ya completaste tu actividad de reinserción de hoy.';
      if(S.m<act.cost)return`Necesitas $${act.cost} para ${act.n}.`;
      S.m-=act.cost;
      S.e=Math.max(0,(S.e||0)-act.energy);
      c.playerRecord.lastReinsertionD=S.d;
      c.playerRecord.reinsertionPts+=act.pts;
      if(typeof LIFE!=='undefined'){
        LIFE.addRep('barrio',act.rep);
        LIFE.addRep('trabajo',Math.round(act.rep*.8));
      }
      if(typeof EDU!=='undefined')S.edu.laborRep=Math.min(100,(S.edu.laborRep||0)+act.rep);
      H('g',4);H('m',3);
      if(c.playerRecord.reinsertionPts>=50){
        c.playerRecord.status='respetado';
        news(`${S.playerName||'Alex'} completó su programa de reinserción y recuperó la confianza comunitaria.`);
      }
      save();
      return`🌱 ${act.n} completado (+${act.pts} pts reinserción · estado actual: ${c.playerRecord.status}).`;
    };
    if(typeof WORK_SHIFT!=='undefined'&&WORK_SHIFT.start){
      return WORK_SHIFT.start({title:`🌱 ${act.n}`,subtitle:`Jornada de reinserción · −${act.energy}% energía`,timed:true,durationSec:act.dur,gameMinutes:act.mins,anim:'work',maxRadius:4,onComplete:complete});
    }
    if(typeof adv==='function')adv(act.mins,'work');
    return complete();
  },

  // ---------- Ciclo Diario Autónomo de Criminalidad e Investigaciones ----------
  dailyTick(){
    const c=this.ensure();
    if(c.lastDailyD===S.d)return;
    c.lastDailyD=S.d;

    (c.pendingBusinessThefts||[]).forEach(incident=>{
      if(!incident.discovered&&incident.d<S.d)this.discoverBusinessTheft(incident);
    });

    // 1. Avanzar investigaciones policiales abiertas con base en evidencias reales
    this.advanceInvestigations();

    // 2. Ocasional delito emergente de NPC con perfil impulsivo/desesperado (no convierte a todos en delincuentes!)
    if(typeof BIZ_ECO!=='undefined'&&Math.random()<.35){
      const bizList=Object.values(BIZ_ECO.ensure().businesses).filter(b=>b.status==='open'&&(b.invDisplayed+b.invStored)>=6);
      const suspects=['El Flaco','Pelao','Brayan','Yeyo, ambulante'];
      const thief=suspects[Math.floor(Math.random()*suspects.length)];
      if(bizList.length){
        const target=bizList[Math.floor(Math.random()*bizList.length)];
        const witnesses=Math.random()<.5?['Vecina Carmen']:[];
        if(Math.random()<this.theftRisk(target))this.simulateNpcBusinessTheft(thief,target.id,{witnesses});
      }
    }
    if(Math.random()<.08){
      const people=(typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[]).filter(n=>n.L&&!n.dead&&n.t!=='dog');
      const thief=people.find(n=>['El Flaco','Pelao','Brayan'].includes(n.n)&&n.L.m<35);
      const victim=people.find(n=>n!==thief&&n.L.m>35);
      if(thief&&victim)this.simulateNpcPersonTheft(thief.n,victim.n,{});
    }
    save();
  },

  // ---------- UI del Ecosistema Criminal, Expedientes y Reinserción ----------
  openCrimDlg(){
    const c=this.ensure();
    const openCases=c.cases.filter(x=>x.status==='open'||x.status==='investigating');
    const html=`<div class="card"><h4><span>⚖️ Expediente y Ecosistema Criminal</span><span>${esc(c.playerRecord.status)}</span></h4>`
      +`<div class="kv"><div class="kvi"><small>Condenas / Días</small><strong>${c.playerRecord.convictions} / ${c.playerRecord.daysServed}d</strong></div><div class="kvi"><small>Reinserción</small><strong>${c.playerRecord.reinsertionPts}/50</strong></div></div></div>`
      +`<div class="card"><h4>🔎 Investigaciones Policiales Activas (${openCases.length})</h4>`
      +(openCases.length?openCases.slice(0,5).map(cs=>`<div style="padding:3px 0;border-bottom:1px solid var(--bd);font-size:11.5px"><b>${esc(cs.title)}</b> · ${cs.progress}% · Evidencias: ${cs.evidence.length} · Testigos: ${cs.witnesses.length}</div>`).join(''):'<span style="color:var(--mut)">Sin investigaciones activas hoy.</span>')+`</div>`
      +`<div class="card"><h4>📦 Objetos Robados con Procedencia (${c.stolenItems.filter(x=>!x.sold&&!x.recovered).length})</h4>`
      +(c.stolenItems.filter(x=>!x.sold&&!x.recovered).slice(0,4).map(it=>`<div style="font-size:11.5px">• ${esc(it.name)} ($${it.value}) — ${it.reported?'🚨 Denunciado':'Sin denuncia'}</div>`).join('')||'<span style="color:var(--mut)">Sin mercancía robada rastreada.</span>')+`</div>`;
    const ops=[
      ...(typeof openPoliceRecordDlg==='function'?[[`🚔 Ver Multas y Expediente Policial${S.wanted?` (Nv.${S.wanted})`:S.fines>0?` ($${S.fines})`:''}`,()=>{openPoliceRecordDlg();return ''}]]:[]),
      ['🌱 Servicio comunitario de reinserción (+20 pts · gratis)',()=>{toast(this.reinsertionActivity('comunidad'));this.openCrimDlg();return ''}],
      ['🛠️ Taller de reinserción laboral ($15 · +25 pts)',()=>{toast(this.reinsertionActivity('taller'));this.openCrimDlg();return ''}],
      ['← Volver',()=>{menu('hoy');return ''}]
    ];
    show({n:'⚖️ Seguridad, Investigaciones y Reinserción',phone:1,o:()=>ops},'Estado de investigaciones policiales, procedencia de objetos y reinserción social.',html);
  }
};
