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

  createLocalBusiness(id,name,district,x,z,color,fixture){
    if(B.some(building=>building&&building.int&&building.int.id===id))return;
    const w=7,d=5.5,h=3.8;
    const site=WSD.findCompatibleSite({
      id,x,z,district,w,d,h,category:'comercial',subcategory:'servicios_personales'
    });
    if(!site)throw new Error(`PERSONAL_CARE: no hay parcela válida para ${name} en ${district}.`);
    const item=Object.assign({},fixture,{x:site.x,z:site.z-0.5});
    const building=bld(site.x,site.z,w,d,h,color,name,
      'Servicio local abierto al público.',null,
      {id,fl:'tile',wc:'#f8fafc',dw:1.9,st:[item]},district);
    building.wsdId=id;
    WSD.registerEntity(building,{
      id,category:'comercial',subcategory:'servicios_personales',district,owner:'Ciudad'
    });
  },

  openLaundry(cost){
    if(S.m<cost)return`Necesitas $${cost} para iniciar la lavadora.`;
    S.m-=cost;
    advanceGameMinutes(35,'wash');
    const result=washClothes();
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

    const laundryFixture={
      k:'chest',n:'Lavadora autoservicio',i:'Ciclo de lavado y centrifugado; agua, jabón y electricidad incluidos.',
      w:1.6,d:1.1,h:1.2,c:'#38bdf8',sol:1,
      o:()=>[['🧺 Lavar ropa actual ($5 · 35 min)',()=>this.openLaundry(5)]]
    };
    this.createLocalBusiness('lavanderia_barrio','Lavandería Autoservicio Barrio Sur','barrio',18,11,'#38bdf8',laundryFixture);
    this.createLocalBusiness('lavanderia_ciudad','Lavandería Autoservicio Central','ciudad',34,-48,'#0ea5e9',laundryFixture);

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
