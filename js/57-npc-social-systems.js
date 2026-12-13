// ISLA CERO — 57: solicitudes, ofertas y trueques entre residentes.
var NPC_SOCIAL={
  _requestTimer:0,
  _barterTimer:0,
  _repaymentTimer:0,

  ensure(){
    if(!S.npcSocial||typeof S.npcSocial!=='object'){
      S.npcSocial={lastRequestDay:0,lastRequestAt:0,requestCooldown:{},requests:[],playerLoans:[],lastBarterAt:0,barters:[]};
    }
    const state=S.npcSocial;
    state.requestCooldown=state.requestCooldown||{};
    state.requests=Array.isArray(state.requests)?state.requests:[];
    state.playerLoans=Array.isArray(state.playerLoans)?state.playerLoans:[];
    state.barters=Array.isArray(state.barters)?state.barters:[];
    return state;
  },

  activeLoanWith(npcName){
    const state=this.ensure();
    return state.playerLoans.find(l=>l&&l.npc===npcName&&(l.status==='active'||l.status==='overdue')&&(l.remaining||0)>0)||null;
  },

  requestLoanFromNpc(npc,requestedAmount){
    if(!npc||!npc.L||npc.t==='dog'||npc.t==='kid')return 'No puedes pedirle dinero prestado.';
    if(typeof isEnemy==='function'&&isEnemy(npc.n))return `${npc.n} no te prestará dinero mientras estén enemistados.`;
    const rel=typeof R==='function'?R(npc.n):0;
    if(rel<18)return `${npc.n}: «Aún no tenemos suficiente confianza para prestarte dinero (necesitas relación ≥ 18).»`;
    const state=this.ensure();
    const existing=this.activeLoanWith(npc.n);
    if(existing)return `${npc.n}: «Todavía me debes $${existing.remaining} del préstamo anterior (vence día ${existing.dueDay}).»`;
    const overdueOther=state.playerLoans.find(l=>l&&l.status==='overdue'&&(l.remaining||0)>0);
    if(overdueOther)return `${npc.n}: «Me enteré que aún le debes a ${overdueOther.npc}. Págale primero y luego hablamos.»`;
    const available=Math.max(0,Math.floor((Number(npc.L.m)||0)-10));
    const maxByRel=rel>=45?60:rel>=30?35:20;
    const cap=Math.min(maxByRel,available);
    const amount=requestedAmount?Math.min(Math.floor(requestedAmount),cap):cap;
    if(amount<5)return `${npc.n}: «Me gustaría ayudarte, pero ahora mismo apenas tengo para mis propios gastos.»`;
    npc.L.m=Math.max(0,(Number(npc.L.m)||0)-amount);
    S.m=(Number(S.m)||0)+amount;
    const dueDay=(S.d||1)+4;
    state.playerLoans.unshift({npc:npc.n,amount,remaining:amount,day:S.d||1,dueDay,status:'active',warnedDay:0});
    state.playerLoans=state.playerLoans.slice(0,30);
    if(typeof LIFE!=='undefined'&&LIFE.onPlayerAction)LIFE.onPlayerAction('loan_from_npc',npc.n,`Le pediste $${amount} prestados a ${npc.n}.`);
    if(typeof save==='function')save();
    return `${npc.n} te presta $${amount} sin intereses: «Devuélvemelo antes del día ${dueDay}, mano.»`;
  },

  repayNpcLoan(npc){
    if(!npc||!npc.n)return 'No se encontró al vecino.';
    const loan=this.activeLoanWith(npc.n);
    if(!loan)return `No tienes ningún préstamo pendiente con ${npc.n}.`;
    const pay=Math.min(Math.floor(Number(S.m)||0),loan.remaining);
    if(pay<=0)return `No tienes efectivo para abonar a ${npc.n} (debes $${loan.remaining}).`;
    S.m=Math.max(0,(Number(S.m)||0)-pay);
    if(npc.L)npc.L.m=(Number(npc.L.m)||0)+pay;
    loan.remaining=Math.max(0,loan.remaining-pay);
    if(loan.remaining<=0){
      const onTime=(S.d||1)<=loan.dueDay;
      loan.status='repaid';
      loan.repaidDay=S.d||1;
      if(typeof addR==='function')addR(npc.n,onTime?6:2);
      if(typeof H==='function')H('g',onTime?2:1);
      if(typeof save==='function')save();
      return onTime?`¡Préstamo saldado! ${npc.n} sonríe: «Así da gusto prestar, gracias por cumplir a tiempo.» (+Confianza)`:`Saldaste tu deuda de $${pay} con ${npc.n}. «Más vale tarde que nunca.»`;
    }
    if(typeof save==='function')save();
    return `Abonaste $${pay} a ${npc.n}. Te quedan $${loan.remaining} pendientes (vence día ${loan.dueDay}).`;
  },

  dailyLoanTick(){
    const state=this.ensure(),today=S.d||1;
    for(const loan of state.playerLoans){
      if(!loan||(loan.status!=='active'&&loan.status!=='overdue')||(loan.remaining||0)<=0)continue;
      if(today>loan.dueDay&&loan.warnedDay!==today){
        loan.status='overdue';
        loan.warnedDay=today;
        if(typeof addR==='function')addR(loan.npc,-5);
        if(typeof H==='function')H('g',-1);
        if(typeof msg==='function')msg(loan.npc,`Oye, quedamos en que me devolvías los $${loan.remaining} el día ${loan.dueDay}. Pasa a pagarme cuando puedas.`);
      }
    }
  },

  people(){
    return (typeof NP!=='undefined'?NP:[]).concat(typeof AM!=='undefined'?AM:[])
      .filter(n=>n&&n.n&&n.L&&n.t!=='dog'&&n.t!=='kid'&&!n.sleepTask&&!n.gone);
  },

  position(npc){
    return typeof pp==='function'?pp(npc):[npc.px??npc.x??0,npc.pz??npc.z??0];
  },

  needFor(npc){
    const L=npc&&npc.L;if(!L)return null;
    const candidates=[];
    if(L.hp<38)candidates.push({type:'health',score:38-L.hp,itemId:'botiquin',label:'un botiquín'});
    if(L.thirst<28)candidates.push({type:'water',score:28-L.thirst,itemId:'agua',label:'agua'});
    if(L.h<24)candidates.push({type:'food',score:24-L.h,itemId:'',label:'algo de comer'});
    candidates.sort((a,b)=>b.score-a.score);
    for(const request of candidates){
      if(request.type==='food'){
        const itemId=(S.inv||[]).find(id=>typeof ITEMS!=='undefined'&&ITEMS[id]&&(ITEMS[id].food||ITEMS[id].h>0)&&!ITEMS[id].drink);
        if(itemId)return Object.assign(request,{itemId,label:ITEMS[itemId].n||itemId});
      }else if((S.inv||[]).includes(request.itemId))return request;
    }
    if(L.h<24&&L.m<8&&S.m>=8)return{type:'cash',score:24-L.h,itemId:'',amount:8,label:'$8 para comprar comida'};
    return null;
  },

  requestLabel(request){
    if(typeof request.label==='string'&&request.label.trim())return request.label;
    const item=typeof ITEMS!=='undefined'&&request.itemId?ITEMS[request.itemId]:null;
    if(request.type==='cash'&&Number.isFinite(request.amount)&&request.amount>0)
      return`$${request.amount} para comprar comida`;
    return item&&item.n||request.itemId||'ayuda';
  },

  tickRequests(dt){
    this._requestTimer+=dt;
    if(this._requestTimer<2)return;
    this._requestTimer=0;
    if(cur||typeof show!=='function'||typeof pl==='undefined')return;
    const state=this.ensure(),now=(S.d||1)*1440+(S.t||0);
    if(state.lastRequestDay===S.d||now-state.lastRequestAt<35)return;
    const candidates=this.people().map(npc=>{
      if(!npc.vis)return null;
      const [x,z]=this.position(npc),distance=Math.hypot(x-pl.x,z-pl.z);
      if(distance>5.2||!Number.isFinite(distance))return null;
      const cooldown=state.requestCooldown[npc.n]||0;
      if((S.d||1)<cooldown)return null;
      const request=this.needFor(npc);
      if(request&&request.type==='cash'&&state.requests.some(record=>
        record.npc===npc.n&&record.status==='accepted'&&record.loanRemaining>0))return null;
      return request?{npc,request,distance}:null;
    }).filter(Boolean).sort((a,b)=>b.request.score-a.request.score||a.distance-b.distance);
    if(!candidates.length)return;
    const {npc,request}=candidates[0];
    state.lastRequestDay=S.d;
    state.lastRequestAt=now;
    state.requestCooldown[npc.n]=(S.d||1)+2;
    const pending={npc:npc.n,type:request.type,itemId:request.itemId,amount:request.amount||0,label:request.label,day:S.d};
    state.requests.unshift(Object.assign({status:'pending'},pending));
    state.requests=state.requests.slice(0,40);
    this.openRequest(npc,pending);
  },

  openRequest(npc,request){
    const label=this.requestLabel(request);
    const detail=request.type==='cash'
      ?`¿Me prestas ${label}? Hoy no me alcanza para comer. Te lo devuelvo en 2 días.`
      :`¿Me ayudas con ${label}? Lo necesito ahora.`;
    if(typeof anm==='function')anm(npc,'talk',3.2);
    if(typeof shout==='function')shout(npc,detail,3.2,true);
    const option=[
      ['✅ Aceptar la petición',()=>{const result=this.resolveRequest(npc,request,true);closeDlg();toast(result);return ''}],
      ['❌ Rechazar',()=>{const result=this.resolveRequest(npc,request,false);closeDlg();toast(result);return ''}]
    ];
    show({n:`📣 ${npc.n} te pide ayuda`,modal:1,o:()=>option},detail);
  },

  resolveRequest(npc,request,accept){
    const state=this.ensure(),record=state.requests.find(r=>r.status==='pending'&&r.npc===npc.n&&r.day===request.day);
    if(!record)return'La petición ya fue resuelta.';
    const label=this.requestLabel(request);
    if(!accept){record.status='declined';if(typeof save==='function')save();return`${npc.n}: «Entiendo. Gracias por escucharme.»`}
    const L=npc.L;
    if(request.type==='cash'){
      if(!Number.isFinite(request.amount)||request.amount<=0){
        record.status='unavailable';if(typeof save==='function')save();
        return'No se pudo registrar el monto del préstamo.';
      }
      if(S.m<request.amount){record.status='unavailable';if(typeof save==='function')save();return'Ya no tienes efectivo suficiente para ayudar.'}
      record.status='accepted';
      record.loanRemaining=request.amount;
      record.dueDay=(S.d||1)+2;
    }else{
      const index=(S.inv||[]).indexOf(request.itemId);
      if(index<0){record.status='unavailable';if(typeof save==='function')save();return`Ya no tienes ${label} para ayudar.`}
      S.inv.splice(index,1);
      record.status='accepted';
      if(request.type==='water')L.thirst=Math.min(100,L.thirst+42);
      if(request.type==='food')L.h=Math.min(100,L.h+38);
      if(request.type==='health')L.hp=Math.min(100,L.hp+30);
    }
    if(request.type==='cash'){S.m-=request.amount;L.m=(Number(L.m)||0)+request.amount}
    if(typeof addR==='function')addR(npc.n,5);
    if(typeof LIFE!=='undefined'&&LIFE.onPlayerAction)LIFE.onPlayerAction('help',npc.n,`Aceptaste la petición de ${npc.n}: ${label}.`);
    if(typeof WORLD_NEXUS!=='undefined'){
      const d=npc.expDistrict||npc.district||(typeof distAt==='function'?distAt(npc.px??npc.x??0,npc.pz??npc.z??0):'barrio');
      WORLD_NEXUS.emit('relief_event',{district:d||'barrio',sourceId:'social_'+npc.n,playerInvolved:true,summary:`Ayuda vecinal a ${npc.n} (${label})`,data:{kind:'civic',npc:npc.n},cooldown:20});
    }
    if(typeof save==='function')save();
    return`${npc.n}: «Gracias, me hacía falta.»`;
  },

  tickRepayments(dt){
    this._repaymentTimer+=dt;
    if(this._repaymentTimer<8)return;
    this._repaymentTimer=0;
    const state=this.ensure(),people=this.people();
    for(const record of state.requests){
      if(record.status!=='accepted'||record.loanRemaining<=0||record.dueDay>(S.d||1))continue;
      const npc=people.find(person=>person.n===record.npc);
      if(!npc||!npc.L)continue;
      const available=typeof npcBankAvailable==='function'
        ?npcBankAvailable(npc):Math.max(0,(Number(npc.L.m)||0)-10);
      if(available<record.loanRemaining){
        record.dueDay=(S.d||1)+1;
        continue;
      }
      const paid=record.loanRemaining;
      npc.L.m=Math.max(0,(Number(npc.L.m)||0)-paid);
      S.m=(Number(S.m)||0)+paid;
      record.loanRemaining=0;
      record.loanStatus='repaid';
      record.repaidDay=S.d||1;
      if(typeof addR==='function')addR(npc.n,3);
      if(typeof msg==='function')msg(npc.n,`Te devolví los $${paid} que me prestaste. Gracias por ayudarme.`);
      if(typeof save==='function')save();
    }
  },

  offerCategory(itemId,item){
    if(itemId==='agua'||item.water||item.thirst||item.drink)return{key:'sed',directory:'higiene',need:'thirst'};
    if(item.food||item.h>0)return{key:'hambre',directory:'comida',need:'hunger'};
    if(item.hp>0||item.heal>0||itemId==='botiquin')return{key:'salud',directory:'salud',need:'health'};
    return null;
  },

  evaluateOffer(npc,itemId,price){
    const item=typeof ITEMS!=='undefined'?ITEMS[itemId]:null;
    const amount=Number(price),base=Math.max(1,Number(item&&item.c)||1);
    if(!npc||!npc.L||!item||!Number.isFinite(amount)||amount<1||Math.floor(amount)!==amount)return{accepted:false,reason:'El precio debe ser un monto entero mayor que cero.'};
    if(isEnemy(npc.n))return{accepted:false,reason:`${npc.n} no acepta ofertas mientras siga enemistado contigo.`};
    const available=typeof npcBankAvailable==='function'
      ?npcBankAvailable(npc):Math.max(0,Number(npc.L.m)||0);
    if(!Number.isFinite(available)||available<amount)return{accepted:false,reason:`${npc.n} no puede pagar $${amount}; solo tiene $${Math.max(0,Math.floor(available||0))} disponibles.`};
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    const inventory=mind&&Array.isArray(mind.inventory)?mind.inventory:[];
    if(inventory.length>=16)return{accepted:false,reason:`${npc.n} no tiene espacio para guardar más artículos.`};
    const category=this.offerCategory(itemId,item),L=npc.L;
    let need=0;
    if(category){
      const value=category.need==='hunger'?L.h:category.need==='thirst'?L.thirst:L.hp;
      need=Math.max(0,Math.min(100,100-value));
    }
    const duplicate=inventory.includes(itemId);
    const reseller=!!(npc.clerk||mind&&(mind.occupation==='comerciante'||mind.personality==='emprendedor'));
    let market=null;
    if(category&&mind&&typeof NPC_MIND!=='undefined'){
      const places=NPC_MIND.PLACE_DIRECTORY[category.directory]||[];
      market=places.filter(p=>(mind.knownPlaces||[]).includes(p.id)||p.district===mind.district)
        .filter(p=>p.cost>0).sort((a,b)=>a.cost-b.cost)[0]||null;
    }
    if(need<25){
      if(duplicate)return{accepted:false,reason:`${npc.n}: «No me interesa ${item.n}; ya tengo uno y no lo necesito ahora.»`};
      if(!reseller){
        const alternative=market&&amount>market.cost?` Además, en ${market.n} consigue algo similar por $${market.cost}.`:'';
        return{accepted:false,reason:`${npc.n}: «No me interesa ${item.n} ahora mismo; no lo necesito.»${alternative}`};
      }
      const resaleLimit=Math.floor(base*.55),counterPrice=market?Math.min(resaleLimit,market.cost):resaleLimit;
      if(amount>counterPrice){
        const alternative=market?` En ${market.n} consigue algo similar por $${market.cost}.`:'';
        return{accepted:false,reason:`${npc.n}: «No lo necesito ahora, pero podría comprarlo para revenderlo por $${counterPrice}.${alternative} Si lo bajas a $${counterPrice}, te lo compro.»`};
      }
      return{accepted:true,price:amount,reason:`${npc.n} acepta comprarlo barato para revenderlo.`};
    }
    const maxPrice=Math.floor(base*(.7+need/70)+(need>=70?2:0));
    if(market&&amount>market.cost&&need<82){
      const counterPrice=Math.min(maxPrice,market.cost);
      return{accepted:false,reason:`${npc.n}: «Sí me interesa, pero en ${market.n} consigo algo similar por $${market.cost}. Si lo dejas en $${counterPrice}, te lo compro.»`};
    }
    if(amount>maxPrice)return{accepted:false,reason:`${npc.n}: «Sí necesito ${item.n}, pero $${amount} está muy caro. Puedo pagar hasta $${maxPrice}; si lo bajas a ese precio, te lo compro.»`};
    return{accepted:true,price:amount,reason:`${npc.n} acepta: necesita ${item.n} y considera justo el precio.`};
  },

  seedInventory(npc,mind){
    if(mind.tradeSeeded)return;
    mind.tradeSeeded=1;
    mind.inventory=Array.isArray(mind.inventory)?mind.inventory:[];
    const options=['agua','empanada','botiquin'];
    const seed=options[(Array.from(npc.n).reduce((sum,c)=>sum+c.charCodeAt(0),0))%options.length];
    if(typeof ITEMS!=='undefined'&&ITEMS[seed])mind.inventory.push(seed);
  },

  wantsNpcItem(npc,itemId){
    const item=typeof ITEMS!=='undefined'?ITEMS[itemId]:null;
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(npc.n,npc):null;
    if(!item||!mind)return false;
    const category=this.offerCategory(itemId,item),L=npc.L;
    if(category){
      const value=category.need==='hunger'?L.h:category.need==='thirst'?L.thirst:L.hp;
      return value<55&&!(mind.inventory||[]).includes(itemId);
    }
    return !!(npc.clerk||mind.occupation==='comerciante'||mind.personality==='emprendedor')
      &&!(mind.inventory||[]).includes(itemId);
  },

  tickBarter(dt){
    this._barterTimer+=dt;
    if(this._barterTimer<18)return;
    this._barterTimer=0;
    const state=this.ensure(),now=(S.d||1)*1440+(S.t||0);
    if(now-state.lastBarterAt<90)return;
    const people=this.people().filter(n=>n.vis!==false);
    for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){
      const a=people[i],b=people[j],pa=this.position(a),pb=this.position(b);
      if(Math.hypot(pa[0]-pb[0],pa[1]-pb[1])>4.5)continue;
      const pair=[a.n,b.n].sort().join('|');
      const last=state.barters.find(x=>x.pair===pair);
      if(last&&(S.d||1)-last.day<2)continue;
      const ma=NPC_MIND.getMind(a.n,a),mb=NPC_MIND.getMind(b.n,b);
      this.seedInventory(a,ma);this.seedInventory(b,mb);
      let deal=null;
      for(const itemA of ma.inventory){
        if(!this.wantsNpcItem(b,itemA))continue;
        const priceA=Math.max(1,Math.floor((Number(ITEMS[itemA].c)||1)*.65));
        const offerB=this.evaluateOffer(b,itemA,priceA);
        if(!offerB.accepted)continue;
        for(const itemB of mb.inventory){
          if(!this.wantsNpcItem(a,itemB))continue;
          const priceB=Math.max(1,Math.floor((Number(ITEMS[itemB].c)||1)*.65));
          const offerA=this.evaluateOffer(a,itemB,priceB);
          if(!offerA.accepted)continue;
          deal={itemA,itemB,priceA,priceB};break;
        }
        if(deal)break;
      }
      if(!deal)continue;
      const indexA=ma.inventory.indexOf(deal.itemA),indexB=mb.inventory.indexOf(deal.itemB);
      if(indexA<0||indexB<0||a.L.m<deal.priceB||b.L.m<deal.priceA)continue;
      ma.inventory.splice(indexA,1);mb.inventory.splice(indexB,1);
      ma.inventory.push(deal.itemB);mb.inventory.push(deal.itemA);
      a.L.m+=deal.priceA-deal.priceB;b.L.m+=deal.priceB-deal.priceA;
      if(typeof LIFE!=='undefined'&&LIFE.adjustRel){
        LIFE.adjustRel(a.n,b.n,{know:1,aff:1,trust:1});
        LIFE.adjustRel(b.n,a.n,{know:1,aff:1,trust:1});
      }
      state.lastBarterAt=now;
      state.barters.unshift({pair,day:S.d,itemA:deal.itemA,itemB:deal.itemB,priceA:deal.priceA,priceB:deal.priceB});
      state.barters=state.barters.slice(0,40);
      if(typeof anm==='function'){anm(a,'give',1.2);anm(b,'receive',1.2)}
      if(typeof shout==='function'){
        shout(a,`Intercambié ${ITEMS[deal.itemA].n} con ${b.n}.`,2.1);
        shout(b,`Intercambié ${ITEMS[deal.itemB].n} con ${a.n}.`,2.1);
      }
      if(typeof WORLD_NEXUS!=='undefined'){
        const d=a.expDistrict||a.district||(typeof distAt==='function'?distAt(a.px??a.x??0,a.pz??a.z??0):'barrio');
        WORLD_NEXUS.emit('barter_surge',{district:d||'barrio',sourceId:pair,summary:`Trueque vecinal entre ${a.n} y ${b.n}`,data:{itemA:deal.itemA,itemB:deal.itemB},cooldown:25});
      }
      if(typeof save==='function')save();
      return;
    }
  },

  tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    this.tickRequests(dt);
    this.tickRepayments(dt);
    this.tickBarter(dt);
  }
};
