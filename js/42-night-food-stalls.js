// ISLA CERO — 42: PUESTOS DE COMIDA NOCTURNOS Y TURNOS ROTATIVOS
const NPC_STREET_FOOD_STALLS=[
  {id:'puesto_empanadas',n:'Puesto Las Empanadas',district:'barrio',productId:'empanada',variant:'cart',cost:1.5,x:7.5,z:28,color:'#f97316',counterName:'Mostrador de Empanadas'},
  {id:'puesto_hotdogs',n:'Puesto Hot Dogs',district:'barrio',productId:'hotdog',variant:'cart',cost:2,x:7.5,z:33,color:'#eab308',counterName:'Mostrador de Hot Dogs'},
  {id:'puesto_chimi',n:'Puesto El Chimi',district:'barrio',productId:'chimi',variant:'grill',cost:3,x:7.5,z:38,color:'#dc2626',counterName:'Mostrador de Chimi'},
  {id:'puesto_cafe_centro',n:'Puesto Café Nocturno Central',district:'ciudad',productId:'empanada',variant:'cart',cost:2.5,x:6.5,z:-56,color:'#0284c7',counterName:'Mostrador Nocturno Central'},
  {id:'puesto_frituras_puerto',n:'Puesto Frituras del Muelle',district:'puerto',productId:'chimi',variant:'grill',cost:2.5,x:56,z:-20,color:'#b45309',counterName:'Mostrador de Frituras'},
  {id:'puesto_yaniqueques_playa',n:'Puesto Yaniqueques del Malecón',district:'playa',productId:'empanada',variant:'cart',cost:3,x:68,z:-56,color:'#06b6d4',counterName:'Mostrador del Malecón'},
  {id:'puesto_empanadas_lomas',n:'Puesto Empanadas de Lomas',district:'lomas_oeste',productId:'empanada',variant:'cart',cost:2,x:-56,z:8,color:'#16a34a',counterName:'Mostrador Lomas'},
  {id:'puesto_chimi_ensanche',n:'Puesto Chimi El Ensanche',district:'ensanche_sur',productId:'chimi',variant:'grill',cost:2.5,x:-6,z:76,color:'#e11d48',counterName:'Mostrador El Ensanche'},
  {id:'puesto_pescado_bahia',n:'Puesto Fritura Bahía Esmeralda',district:'bahia_norte',productId:'hotdog',variant:'grill',cost:3,x:50,z:-138,color:'#0891b2',counterName:'Mostrador Bahía'}
];

const NPC_STREET_FOOD={
  _ready:false,

  ensure(){
    if(this._ready)return;
    NPC_STREET_FOOD_STALLS.forEach(stall=>{
      let building=B.find(item=>item.streetFoodId===stall.id);
      if(!building){
        if(typeof bld!=='function')throw new Error(`NPC_STREET_FOOD: no se pudo construir ${stall.n}.`);
        building=bld(stall.x,stall.z,3.8,2.4,2.8,stall.color,stall.n,
          `${stall.n}: ${ITEMS[stall.productId].n}. Abierto de 18:00 a 02:00 únicamente con vendedor de turno.`,
          null,{id:stall.id,openAir:1,fl:'tile',wc:'#fef3c7',category:'comercial',dw:1.8,entrySide:'west',st:[]},stall.district||'barrio');
      }
      if(!building.int||building.int.id!==stall.id)throw new Error(`NPC_STREET_FOOD: edificio inválido para ${stall.id}.`);
      building.streetFoodId=stall.id;
      building.streetFoodVariant=stall.variant;
      building.int.st=building.int.st||[];
      let counter=building.int.st.find(item=>item&&item.k==='counter');
      if(!counter){
        counter={k:'counter',n:stall.counterName,seller:'',i:`Venta de ${ITEMS[stall.productId].n} preparada al momento.`,x:stall.x,z:stall.z+.45,w:2.8,d:.7,h:1.05,c:'#92400e',sol:1};
        building.int.st.push(counter);
        counter.b=building;
        const rect=[counter.x-counter.w/2,counter.z-counter.d/2,counter.x+counter.w/2,counter.z+counter.d/2];
        rect.modelOwner=counter;
        counter._collisionRect=rect;
        CO.push(rect);
        MOBJ.push(counter);
        ST.push(counter);
      }
      counter.seller='';
      counter.o=()=>this.playerOptions(stall);
      stall.building=building;
      stall.counter=counter;

      const shops=INFRA.ensure().shops;
      const dist=stall.district||'barrio';
      let shop=shops[stall.id];
      if(!shop){
        shop=shops[stall.id]={
          id:stall.id,n:stall.n,district:dist,hasColdChain:0,
          stock:{alimentos:24,bebidas:0,perecederos:16,limpieza:0},
          cap:40,fridgeTemp:20,spoiledTotal:0,priceMult:1,lastRestockDay:S.d||1
        };
      }else{
        shop.n=stall.n;
        shop.district=dist;
        shop.hasColdChain=0;
        shop.stock=shop.stock||{};
        if(!Number.isFinite(shop.stock.alimentos))shop.stock.alimentos=24;
        if(!Number.isFinite(shop.stock.bebidas))shop.stock.bebidas=0;
        if(!Number.isFinite(shop.stock.perecederos))shop.stock.perecederos=16;
        if(!Number.isFinite(shop.stock.limpieza))shop.stock.limpieza=0;
        shop.cap=Math.max(shop.cap||0,40);
      }
      if(typeof NPC_MIND!=='undefined'&&NPC_MIND.PLACE_DIRECTORY&&Array.isArray(NPC_MIND.PLACE_DIRECTORY.comida)){
        if(!NPC_MIND.PLACE_DIRECTORY.comida.some(p=>p.id===stall.id)){
          NPC_MIND.PLACE_DIRECTORY.comida.push({id:stall.id,n:stall.n,district:dist,cost:stall.cost,shopId:stall.id,cat:'alimentos',productId:stall.productId});
        }
      }
    });
    this._ready=true;
    if(typeof save==='function')save();
  },

  playerOptions(stall){
    const item=ITEMS[stall.productId];
    return[[`🥡 Comprar ${item.n} $${p(item.c)} (al inventario)`,()=>this.playerPurchase(stall)]];
  },

  playerPurchase(stall){
    this.ensure();
    const shop=INFRA.ensure().shops[stall.id];
    if(!shop||shop.stock.alimentos<1)return'No queda comida en este puesto; espera el próximo abastecimiento.';
    const itemCount=S.inv.filter(id=>id===stall.productId).length;
    const money=S.m;
    const result=buyItem(stall.productId);
    if(S.inv.filter(id=>id===stall.productId).length===itemCount)return result;
    const stock=INFRA.consumeShopStock(stall.id,'alimentos',1);
    if(!stock.ok){
      S.inv.splice(S.inv.lastIndexOf(stall.productId),1);
      S.m=money;
      return stock.msg;
    }
    this.recordSale(stall.id,ITEMS[stall.productId].c);
    return result;
  },

  currentHour(){
    return S.t/60;
  },

  isNightHour(hour){
    const h=Number.isFinite(hour)?hour:this.currentHour();
    return h>=18&&h<26||h<2;
  },

  currentRoster(){
    return S.nightFoodRoster||null;
  },

  staffEntry(shopId){
    const roster=this.currentRoster();
    if(!roster||roster.paid||!this.isNightHour())return null;
    return roster.staff.find(entry=>entry.shopId===shopId)||null;
  },

  actor(name){
    if(typeof NPC_SETTLEMENTS!=='undefined')return NPC_SETTLEMENTS.liveNpcs().find(npc=>npc.n===name)||null;
    return null;
  },

  workPoint(stall){
    return{x:stall.x,z:stall.z-.35};
  },

  isStall(id){
    return NPC_STREET_FOOD_STALLS.some(stall=>stall.id===id);
  },

  isOpen(id){
    this.ensure();
    if(!this.isNightHour())return false;
    const entry=this.staffEntry(id),stall=NPC_STREET_FOOD_STALLS.find(item=>item.id===id);
    if(!entry||!stall)return false;
    const npc=this.actor(entry.name);
    if(!npc||!npc.L||!npc.vis)return false;
    const point=typeof pp==='function'?pp(npc):[npc.px||npc.x||0,npc.pz||npc.z||0];
    const work=this.workPoint(stall);
    return Math.hypot(point[0]-work.x,point[1]-work.z)<2.2;
  },

  schedule(npc,hour){
    this.ensure();
    if(!npc||!npc.n||!this.isNightHour(hour))return null;
    const entry=this.staffEntryForNpc(npc.n);
    if(!entry)return null;
    const stall=NPC_STREET_FOOD_STALLS.find(item=>item.id===entry.shopId);
    if(!stall)return null;
    const point=this.workPoint(stall);
    return{vis:1,x:point.x,z:point.z,act:'counter'};
  },

  staffEntryForNpc(name){
    const roster=this.currentRoster();
    if(!roster||roster.paid||!this.isNightHour())return null;
    return roster.staff.find(entry=>entry.name===name)||null;
  },

  eligibleCandidates(){
    if(typeof NPC_SETTLEMENTS==='undefined'||typeof LIFE==='undefined')return[];
    return NPC_SETTLEMENTS.liveNpcs().filter(npc=>{
      if(!npc||!npc.n||!npc.L||npc.t==='dog'||npc.t==='kid')return false;
      if(typeof NPC_SETTLEMENT_VISITOR_RE!=='undefined'&&NPC_SETTLEMENT_VISITOR_RE.test(npc.n))return false;
      if(typeof CAST_SYS!=='undefined'&&!CAST_SYS.isAvailable(npc.n))return false;
      if(npc.clerk||npc.bizEmp||npc.transportAssignment||npc.publicServiceAssignment||npc.publicServiceTask||npc.ridingCollector||npc.sleepTask)return false;
      if(npc.L.gl&&npc.L.gl.act!=='back')return false;
      if(npc.L.ill||npc.L.inj||npc.L.hp<35||npc.L.e<14)return false;
      if(typeof LIFE.economicWorkAllowed==='function'&&!LIFE.economicWorkAllowed(npc.n))return false;
      const economy=LIFE.economicStatus(npc.n,npc);
      return economy.motivation>=42;
    }).map(npc=>({npc,motivation:LIFE.economicStatus(npc.n,npc).motivation}))
      .sort((a,b)=>b.motivation-a.motivation||a.npc.n.localeCompare(b.npc.n));
  },

  startRoster(day){
    const roster={day,paid:0,staff:[]};
    const candidates=this.eligibleCandidates();
    if(candidates.length){
      const start=((Math.max(1,day)-1)*NPC_STREET_FOOD_STALLS.length)%candidates.length;
      const ordered=candidates.slice(start).concat(candidates.slice(0,start));
      NPC_STREET_FOOD_STALLS.forEach(stall=>{
        const selected=ordered.find(candidate=>!roster.staff.some(entry=>entry.name===candidate.npc.n)&&LIFE.beginEconomicShift(candidate.npc.n));
        if(!selected)return;
        roster.staff.push({shopId:stall.id,name:selected.npc.n,sales:0,attendance:0});
        selected.npc.nightFoodShift=stall.id;
      });
    }
    S.nightFoodRoster=roster;
    if(typeof save==='function')save();
    return roster;
  },

  ensureRoster(){
    const hour=this.currentHour(),day=S.d||1;
    let roster=this.currentRoster();
    if(hour>=18&&hour<24&&(!roster||roster.day!==day||roster.paid)){
      if(roster&&!roster.paid)this.finishRoster(roster);
      roster=this.startRoster(day);
    }else if(roster&&hour>=2&&hour<18&&!roster.paid){
      this.finishRoster(roster);
      roster=null;
    }
    return roster;
  },

  finishRoster(roster){
    if(!roster||roster.paid)return;
    roster.staff.forEach(entry=>{
      const npc=this.actor(entry.name);
      if(npc)npc.nightFoodShift=null;
      if(entry.attendance<2||typeof LIFE==='undefined'||typeof LIFE.finishEconomicShift!=='function')return;
      const wage=Math.round(30*Math.min(1,entry.attendance/20))+Math.min(18,Math.round(entry.sales*.12));
      LIFE.finishEconomicShift(entry.name,wage);
      entry.earnings=wage;
    });
    NPC_STREET_FOOD_STALLS.forEach(stall=>{stall.counter.seller=''});
    roster.paid=1;
    if(typeof save==='function')save();
  },

  recordSale(shopId,amount){
    const entry=this.staffEntry(shopId);
    if(!entry||!Number.isFinite(amount))return;
    entry.sales+=Math.max(0,amount);
    if(typeof save==='function')save();
  },

  tick(dt){
    this.ensure();
    const roster=this.ensureRoster();
    if(!roster||roster.paid||!this.isNightHour())return;
    roster.staff.forEach(entry=>{
      const npc=this.actor(entry.name),stall=NPC_STREET_FOOD_STALLS.find(item=>item.id===entry.shopId);
      if(!npc||!stall)return;
      const point=typeof pp==='function'?pp(npc):[npc.px||npc.x||0,npc.pz||npc.z||0],work=this.workPoint(stall);
      if(npc.vis&&!npc.L.gl&&Math.hypot(point[0]-work.x,point[1]-work.z)<2.2){
        entry.attendance+=Math.max(0,Math.min(Number(dt)||0,1));
      }
    });
    NPC_STREET_FOOD_STALLS.forEach(stall=>{
      const entry=this.staffEntry(stall.id);
      stall.counter.seller=entry?entry.name:'';
    });
  }
};

NPC_STREET_FOOD.ensure();
