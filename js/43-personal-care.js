// ISLA CERO — 43: BAÑOS, LAVANDERÍAS Y CUIDADO PERSONAL
const PERSONAL_CARE={
  _inited:false,

  toiletOption(){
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
      const units=/^npc_home_/.test(floor.id)?[-5,1,7]:[floor.w>12?floor.w/2-2:1.2];
      units.forEach((x,index)=>{
        const unit=units.length>1?` · Apto ${101+index}`:'';
        const toilet={
          k:'toilet',n:`Inodoro${unit}`,i:'Baño funcional disponible para residentes.',
          x,z:floor.id==='cuarto_p2'||floor.id==='apto_ciudad'?.35:floor.d/2-2.0,
          w:.85,d:1.05,h:.82,c:'#f8fafc',sol:1,
          o:()=>[this.toiletOption()]
        };
        floor.st.push(toilet);
      });
    });
  },

  createLocalBusiness(id,name,district,x,z,color,fixture,options){
    if(B.some(building=>building&&building.int&&building.int.id===id))return;
    const config=options||{},w=config.w||7,d=config.d||5.5,h=config.h||3.8;
    const item=Object.assign({},fixture,{x,z});
    const result=WSD.requestBuild({
      id,name,info:'Servicio local abierto al público.',x,z,district,w,d,h,color,category:'comercial',
      subcategory:'servicios_personales',parcelId:config.parcelId,autoRelocate:false,
      int:{id,fl:'tile',wc:'#f8fafc',dw:1.9,st:[item]}
    });
    if(!result.ok){
      console.warn(`[CONSTRUCCIÓN RECHAZADA] ${name}: ${result.reason}`,result.diagnostic);
      return;
    }
    const building=result.building;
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
      trimGroom('hair',2);
      S.y=Math.min(100,S.y+12);
      return'✂️ Lavado, corte y peinado listos. Cabello corto clásico y aspecto fresco.';
    }
    S.y=Math.min(100,S.y+20);
    return'💆 Tratamiento facial completado: recuperas 20 puntos de higiene.';
  },

  init(){
    if(this._inited)return;
    const restroom=B.find(building=>building&&building.int&&building.int.id==='ducha');
    this.installToilet(restroom);
    this.installHomeToilets();

    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='ducha'),15,11.8);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='clinica'),27.5,-63.5);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='dispensario'),85,13);
    this.installLaundryFixture(B.find(building=>building&&building.int&&building.int.id==='hotel'),57.5,-87.5);
    const laundry=this.laundryFixture(43,-184);
    this.createLocalBusiness('lavanderia_bahia_norte','Lavandería Bahía Esmeralda','bahia_norte',43,-184,'#38bdf8',laundry,
      {w:6,d:4,h:3.2,parcelId:'bahia_norte_p002'});
    const industrialLaundry=this.laundryFixture(43,48);
    this.createLocalBusiness('lavanderia_parque_ind_sur','Lavandería Parque Industrial Sur','parque_ind_sur',43,48,'#0ea5e9',industrialLaundry,
      {w:6,d:4,h:3.2,parcelId:'parque_ind_sur_p002'});

    const salonFixture={
      k:'desk',n:'Estación de Belleza',i:'Cuidado facial, lavado, corte y peinado.',
      w:2.2,d:1,h:1,c:'#db2777',sol:1,
      o:()=>[
        ['💇 Lavado, corte y peinado ($18)',()=>this.beautyService('hair')],
        ['💆 Tratamiento facial ($14)',()=>this.beautyService('face')],
        ['🎨 Peinados, tintes y accesorios',()=>{barberDlg();return''}]
      ]
    };
    this.createLocalBusiness('salon_belleza_central','Salón de Belleza Central','ciudad',34,-62,'#db2777',salonFixture);

    const barber=B.find(building=>building&&building.int&&building.int.id==='barber');
    if(barber&&barber.int){
      const chair=barber.int.st.find(item=>item&&item.k==='desk');
      if(chair&&chair.o){
        const oldOptions=chair.o;
        chair.o=()=>oldOptions().concat([
          ['💆 Servicios de belleza facial',()=>{show({n:'🌺 Corte Cero · Belleza',o:()=>[
            ['Tratamiento facial ($14)',()=>{toast(PERSONAL_CARE.beautyService('face'));return''}],
            ['Lavado, corte y peinado ($18)',()=>{toast(PERSONAL_CARE.beautyService('hair'));return''}]
          ]});return''}]
        ]);
      }
    }
    this._inited=true;
  }
};

PERSONAL_CARE.init();
