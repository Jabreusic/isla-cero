// ISLA CERO — 43: BAÑOS, LAVANDERÍAS Y CUIDADO PERSONAL
const PERSONAL_CARE={
  _inited:false,

  toiletOption(){
    if(typeof PLAYER_LIFE!=='undefined')return[`🚻 Ir al baño · ${Math.round(PLAYER_LIFE.bathroom())}% → 100% · 5 min`,useToilet];
    const remaining=Math.max(0,(S.toiletDueDay||S.d+3)-S.d);
    return[`🚻 Ir al baño (gratis · necesidad cada 3 días)${remaining?` · próxima en ${remaining}d`:''}`,useToilet];
  },

  installToilet(building){
    if(!building||!building.int||!Array.isArray(building.int.st)
      ||building.int.st.some(item=>item&&item.k==='toilet'))return;
    const toilet={
      k:'toilet',n:'Inodoro',i:'Baño privado con descarga y lavamanos cercano.',
      x:building.x,z:building.z,w:.85,d:1.05,h:.82,c:'#f8fafc',sol:1,
      o:()=>[this.toiletOption()]
    };
    toilet.b=building;
    const r=[toilet.x-toilet.w/2,toilet.z-toilet.d/2,toilet.x+toilet.w/2,toilet.z+toilet.d/2];
    r.modelOwner=toilet;
    toilet._collisionRect=r;
    building.int.st.push(toilet);
    if(typeof CO!=='undefined')CO.push(r);
    if(typeof MOBJ!=='undefined')MOBJ.push(toilet);
    if(typeof ST!=='undefined')ST.push(toilet);
  },

  laundryFixture(x,z){
    return{
      k:'washer',n:'Lavadora autoservicio',i:'Cada ciclo requiere un Jabón; agua y electricidad incluidas.',
      x,z,w:1.6,d:1.1,h:1.2,c:'#38bdf8',sol:1,
      o:()=>[
        ['🧺 Lavar ropa actual ($5 + 1 jabón · 35 min)',()=>this.openLaundry(5)],
        [`🧼 Comprar Jabón ($${p(ITEMS.jabon.c)})`,()=>buyItem('jabon')]
      ]
    };
  },

  installLaundryFixture(building,x,z){
    if(!building||!building.int||!Array.isArray(building.int.st)
      ||building.int.st.some(item=>item&&item.k==='washer'))return;
    const washer=this.laundryFixture(x,z);
    washer.b=building;
    const rect=[x-washer.w/2,z-washer.d/2,x+washer.w/2,z+washer.d/2];
    rect.modelOwner=washer;
    washer._collisionRect=rect;
    building.int.st.push(washer);
    if(typeof CO!=='undefined')CO.push(rect);
    if(typeof MOBJ!=='undefined')MOBJ.push(washer);
    if(typeof ST!=='undefined')ST.push(washer);
  },

  installHomeToilets(){
    if(typeof FLOORS==='undefined')return;
    const npcHomes=new Set(typeof NPC_SETTLEMENTS!=='undefined'
      ?NPC_SETTLEMENTS.liveNpcs().map(n=>n.homeInteriorId||n.settlement&&n.settlement.home&&n.settlement.home.floorId).filter(Boolean)
      :[]);
    Object.values(FLOORS).forEach(floor=>{
      if(!floor||!Array.isArray(floor.st))return;
      const residential=npcHomes.has(floor.id)||/^npc_home_/.test(floor.id)
        ||/cuarto|casa|apto|residencia|residential|suite|baño/i.test(`${floor.id} ${floor.n}`);
      if(!residential&&!floor.st.some(item=>item&&item.k==='shower'))return;
      if(floor.st.some(item=>item&&item.k==='toilet'))return;
      const overlaps=(tx,tz)=>floor.st.some(item=>{
        if(!item||!Number.isFinite(item.x)||!Number.isFinite(item.z))return false;
        const iw=(item.w||1)/2,id=(item.d||1)/2;
        return Math.abs(tx-item.x)<iw+.55&&Math.abs(tz-item.z)<id+.65;
      })||(Array.isArray(floor.walls)&&floor.walls.some(w=>{
        if(!Array.isArray(w)||w.length<4)return false;
        return tx+.48>w[0]&&tx-.48<w[2]&&tz+.58>w[1]&&tz-.58<w[3];
      }));
      const bathZone=Array.isArray(floor.zones)?floor.zones.find(zone=>zone&&/baño|bano|bath|ducha/i.test(String(zone.lb||''))):null;
      const shower=floor.st.find(item=>item&&item.k==='shower');
      // Regla de coherencia: nunca inyectar un inodoro en cocinas, salas, pasillos o estudios sin zona de baño ni ducha.
      if(!bathZone&&!shower)return;
      const candidates=[];
      if(bathZone){
        const bx0=bathZone.x+.7,bx1=bathZone.x+bathZone.w-.7,bz0=bathZone.z+.8,bz1=bathZone.z+bathZone.d-.8;
        candidates.push([bx0,bz1],[bx1,bz0],[bx0,bz0],[bx1,(bz0+bz1)/2],[bx0,(bz0+bz1)/2],[(bx0+bx1)/2,bz1]);
      }
      if(shower){
        candidates.push([shower.x+(shower.w||1.6)/2+.9,shower.z],[shower.x-(shower.w||1.6)/2-.9,shower.z],[shower.x,shower.z+(shower.d||1.2)/2+1.0]);
      }
      const hw=(floor.w||10)/2-.6,hd=(floor.d||8)/2-.6;
      const spot=candidates.find(([cx,cz])=>cx>=-hw&&cx<=hw&&cz>=-hd&&cz<=hd&&!overlaps(cx,cz));
      if(!spot)return;
      floor.st.push({
        k:'toilet',n:'Inodoro',i:'Baño funcional disponible para residentes.',
        x:Number(spot[0].toFixed(2)),z:Number(spot[1].toFixed(2)),
        w:.85,d:1.05,h:.82,c:'#f8fafc',sol:1,
        o:()=>[this.toiletOption()]
      });
    });
  },

  createLocalBusiness(id,name,district,x,z,color,fixture,options){
    if(B.some(building=>building&&building.int&&building.int.id===id))return;
    const config=options||{},w=config.w||4,d=config.d||4,h=config.h||3.8;
    const item=Object.assign({},fixture,{x,z});
    const result=WSD.requestBuild({
      id,name,info:'Servicio local abierto al público.',x,z,district,w,d,h,color,category:'comercial',
      subcategory:'servicios_personales',parcelId:config.parcelId,autoRelocate:config.autoRelocate!==false,
      persist:false,origin:'base',
      int:{id,fl:'tile',wc:'#f8fafc',dw:1.9,st:[item]}
    });
    if(!result.ok){
      console.warn(`[CONSTRUCCIÓN RECHAZADA] ${name}: ${result.reason}`,result.diagnostic);
      return;
    }
    const building=result.building;
    if(result.relocated&&building){
      item.x=building.x;
      item.z=building.z;
      if(item._collisionRect){
        item._collisionRect[0]=item.x-(item.w||1)/2;
        item._collisionRect[1]=item.z-(item.d||1)/2;
        item._collisionRect[2]=item.x+(item.w||1)/2;
        item._collisionRect[3]=item.z+(item.d||1)/2;
      }
    }
    paintBldToGround(building);
    rebakeGround();
  },

  openLaundry(cost){
    if(S.m<cost)return`Necesitas $${cost} para iniciar la lavadora.`;
    if(!S.inv.includes('jabon'))return'Necesitas un Jabón para lavar la ropa. Compra uno en la lavadora autoservicio.';
    S.m-=cost;
    const result=washClothes(35);
    return`${result} Ciclo autoservicio completado por $${cost}.`;
  },

  beautyService(kind){
    const price=kind==='hair'?18:14;
    if(S.m<price)return`Necesitas $${price} para este servicio.`;
    S.m-=price;
    advanceGameMinutes(25,'work');
    if(kind==='hair'){
      const trimMsg=trimGroom('hair',2);
      S.y=Math.min(100,S.y+12);
      return`✂️ Lavado, corte y peinado listos. ${trimMsg}`;
    }
    S.y=Math.min(100,S.y+20);
    return'💆 Tratamiento facial completado: recuperas 20 puntos de higiene.';
  },

  init(){
    if(this._inited)return;
    const restroom=B.find(building=>building&&building.int&&building.int.id==='ducha');
    this.installToilet(restroom);
    this.installHomeToilets();

    if(restroom)this.installLaundryFixture(restroom,restroom.x+1.82,restroom.z-1.45);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='clinica'),27.25,-63.65);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='dispensario'),85,14.3);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='hotel'),57.5,-87.5);
    const laundry=this.laundryFixture(43,-184);
    this.createLocalBusiness('lavanderia_bahia_norte','Lavandería Bahía Esmeralda','bahia_norte',44,-184,'#38bdf8',laundry,
      {w:4,d:4,h:3.2});
    const industrialLaundry=this.laundryFixture(43,48);
    this.createLocalBusiness('lavanderia_parque_ind_sur','Lavandería Parque Industrial Sur','parque_ind_sur',44,48,'#0ea5e9',industrialLaundry,
      {w:4,d:4,h:3.2});
    for(const lid of ['lavanderia_bahia_norte','lavanderia_parque_ind_sur']){
      const lb=B.find(b=>b&&b.int&&b.int.id===lid);
      if(!lb||!Array.isArray(lb.int.st))continue;
      const mainWasher=lb.int.st.find(s=>s&&s.k==='washer');
      if(mainWasher){
        mainWasher.x=+(lb.x-1.22).toFixed(2);mainWasher.z=+(lb.z-1.1).toFixed(2);
        mainWasher.w=1.1;mainWasher.d=.85;
        if(mainWasher._collisionRect){
          mainWasher._collisionRect[0]=mainWasher.x-mainWasher.w/2;
          mainWasher._collisionRect[1]=mainWasher.z-mainWasher.d/2;
          mainWasher._collisionRect[2]=mainWasher.x+mainWasher.w/2;
          mainWasher._collisionRect[3]=mainWasher.z+mainWasher.d/2;
        }
      }
      const extras=[
        {k:'washer',n:'Secadora industrial',i:'Secado rápido de ropa para residentes y negocios.',x:+(lb.x).toFixed(2),z:+(lb.z-1.1).toFixed(2),w:1.1,d:.85,h:1.35,c:'#e2e8f0',sol:1},
        {k:'table',n:'Mesa de doblado',i:'Superficie amplia para doblar ropa y cestas.',x:+(lb.x+1.22).toFixed(2),z:+(lb.z-1.1).toFixed(2),w:1.05,d:.75,h:.85,c:'#cbd5e1',sol:1}
      ];
      for(const ex of extras){
        if(lb.int.st.some(s=>s&&Math.abs(s.x-ex.x)<(s.w+ex.w)/2+.04&&Math.abs(s.z-ex.z)<(s.d+ex.d)/2+.04))continue;
        ex.b=lb;
        const rect=[ex.x-ex.w/2,ex.z-ex.d/2,ex.x+ex.w/2,ex.z+ex.d/2];
        rect.modelOwner=ex;ex._collisionRect=rect;
        lb.int.st.push(ex);
        if(typeof CO!=='undefined')CO.push(rect);
        if(typeof MOBJ!=='undefined')MOBJ.push(ex);
      }
    }

    const salonFixture={
      k:'desk',n:'Estación de Belleza',i:'Cuidado facial, lavado, corte y peinado.',
      w:2.2,d:1,h:1,c:'#db2777',sol:1,
      o:()=>[
        ['💇 Lavado, corte y peinado ($18)',()=>this.beautyService('hair')],
        ['💆 Tratamiento facial ($14)',()=>this.beautyService('face')],
        ['🎨 Peinados, tintes y accesorios',()=>{barberDlg();return''}]
      ]
    };
    this.createLocalBusiness('salon_belleza_central','Salón de Belleza Central','ciudad',34,-62,'#db2777',salonFixture,{w:4,d:4,h:3.8});

    const barber=B.find(building=>building&&building.int&&building.int.id==='barber');
    if(barber&&barber.int){
      const chair=barber.int.st.find(item=>item&&item.k==='desk');
      if(chair&&chair.o){
        const oldOptions=chair.o;
        chair.o=()=>[
          ['💈 Lo de siempre: Corte + Barba ($12)',()=>applyUsualCut(12),'pri'],
          ...oldOptions(),
          ['💆 Tratamiento facial ($14 · +20 higiene)',()=>PERSONAL_CARE.beautyService('face')]
        ];
      }
    }
    this._inited=true;
  }
};

PERSONAL_CARE.init();
