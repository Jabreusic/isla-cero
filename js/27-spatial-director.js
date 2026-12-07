// ISLA CERO — 27: WORLD SPATIAL DIRECTOR (WSD) — PLANIFICACIÓN URBANA, DISTRITOS, PARCELAS Y CONTROL ESPACIAL (Fases 1–7)
// Mapa maestro de los 4 distritos, parcelas urbanas, zonas protegidas (parques, canchas, playas, plazas),
// red vial protegida, validación obligatoria antes de construir, reservas simultáneas, ampliaciones,
// demolición, índice espacial por distrito, auditoría urbana completa y persistencia/migración en S.spatial.

const WSD={
  // FASE 2: Mapa Maestro de los 4 Distritos con límites geográficos exactos
  DISTRICTS:{
    barrio:{
      id:'barrio',name:'Barrio Sur',subtitle:'Residencial y Comercio Barrial',
      bounds:{x0:-38,x1:38,z0:-38,z1:38},ref:{x:0,z:0},
      area:76*76,connections:['ciudad','puerto'],
      zoningDefault:'residencial',allowedMixed:['comercial','institucional','recreativa']
    },
    ciudad:{
      id:'ciudad',name:'Distrito Central',subtitle:'Comercial, Financiero e Institucional',
      bounds:{x0:-38,x1:38,z0:-112,z1:-38},ref:{x:0,z:-76},
      area:76*74,connections:['barrio','playa'],
      zoningDefault:'comercial',allowedMixed:['residencial','institucional','recreativa']
    },
    puerto:{
      id:'puerto',name:'Zona Industrial',subtitle:'Puerto, Talleres y Logística',
      bounds:{x0:38,x1:104,z0:-38,z1:38},ref:{x:76,z:0},
      area:66*76,connections:['barrio','playa'],
      zoningDefault:'industrial',allowedMixed:['comercial','infraestructura']
    },
    playa:{
      id:'playa',name:'Costa Dorada',subtitle:'Turismo, Hoteles y Recreación',
      bounds:{x0:38,x1:104,z0:-112,z1:-38},ref:{x:76,z:-76},
      area:66*74,connections:['ciudad','puerto'],
      zoningDefault:'recreativa',allowedMixed:['comercial','residencial']
    }
  },

  // Espacios públicos y naturales PROTEGIDOS (nunca construibles)
  PROTECTED:[
    {id:'prot_cancha_sur',name:'Cancha Comunitaria Barrio Sur',district:'barrio',cat:'recreativa',x0:-31,x1:-21,z0:23.5,z1:30.0},
    {id:'prot_parque_sur',name:'Parque Comunitario Barrio Sur',district:'barrio',cat:'recreativa',x0:-32,x1:-20,z0:16.0,z1:22.2},
    {id:'prot_parque_civico',name:'Parque / Plaza Cívica Distrito Central',district:'ciudad',cat:'recreativa',x0:-33,x1:-19,z0:-71,z1:-57},
    {id:'prot_explanada_ayunt',name:'Explanada del Ayuntamiento',district:'ciudad',cat:'recreativa',x0:9,x1:27,z0:-44.8,z1:-41.0},
    {id:'prot_parque_costero',name:'Parque Paseo Costero',district:'playa',cat:'recreativa',x0:86,x1:89.5,z0:-86,z1:-70},
    {id:'prot_playa_malecon',name:'Malecón y Playa Costa Dorada',district:'playa',cat:'natural',x0:89.8,x1:112,z0:-112,z1:-38},
    {id:'prot_piscina_hotel',name:'Piscina Hotel Sol Dorado',district:'playa',cat:'recreativa',x0:48,x1:55,z0:-99,z1:-94},
    {id:'prot_patio_grua',name:'Patio de Carga y Grúas Puerto',district:'puerto',cat:'infraestructura',x0:94.6,x1:104,z0:-32,z1:20},
    {id:'prot_mar_caribe',name:'Mar Caribe',district:'puerto',cat:'natural',x0:103.5,x1:148,z0:-148,z1:76}
  ],

  // Red vial principal (calzadas asfaltadas protegidas — edificios pueden alinearse al borde de acera pero nunca invadir la calle)
  ROADS:[
    {id:'road_ns_west',name:'Avenida Oeste (N-S)',x0:-3.6,x1:3.6,z0:-148,z1:76},
    {id:'road_ns_east',name:'Avenida Este (N-S)',x0:72.4,x1:79.6,z0:-148,z1:76},
    {id:'road_ew_south',name:'Avenida Sur (E-O)',x0:-76,x1:105,z0:-3.6,z1:3.6},
    {id:'road_ew_north',name:'Avenida Norte (E-O)',x0:-76,x1:105,z0:-79.6,z1:-72.4}
  ],

  // Prioridades de ocupación espacial (impide conflictos antes de colocar entidades; nunca borra existentes)
  PRIORITY:{
    infraestructura_vial:1,
    servicios_esenciales:2,
    edificios_principales:3,
    viviendas_comercios:4,
    parques_publicos:5,
    decoracion_mobiliario:6
  },

  PARCEL_STATES:['disponible','libre','ocupada','protegida','reservada','en_construccion','bloqueada_temp'],

  // Estado en memoria + índice espacial por distrito
  entities:{},       // id -> SpatialEntity
  parcels:{},        // parcelId -> Parcel
  index:{barrio:[],ciudad:[],puerto:[],playa:[]},
  _inited:false,

  ensure(){
    if(!S.spatial||typeof S.spatial!=='object')S.spatial=defaultSpatial();
    const sp=S.spatial;
    if(!sp.customBuildings)sp.customBuildings={};
    if(!sp.reservations)sp.reservations={};
    if(!Array.isArray(sp.demolished))sp.demolished=[];
    if(!sp.expansions)sp.expansions={};
    if(!Array.isArray(sp.history))sp.history=[];
    if(!sp.nextSeq||sp.nextSeq<1)sp.nextSeq=1;
    if(!this._inited){
      this._inited=true;
      this.buildParcelGrid();
      this.syncExistingWorld();
      this.restoreCustomBuildings();
      if(this.GRID&&this.GRID.restoreSaved)this.GRID.restoreSaved();
    }
    return sp;
  },

  // --- Utilidades geométricas ---
  boxFromCenter(x,z,w,d,margin){
    const m=margin||0;
    return {x0:x-w/2-m,x1:x+w/2+m,z0:z-d/2-m,z1:z+d/2+m};
  },

  boxesOverlap(a,b,pad){
    const p=pad||0;
    return (a.x0<b.x1+p)&&(a.x1+p>b.x0)&&(a.z0<b.z1+p)&&(a.z1+p>b.z0);
  },

  districtForPoint(x,z){
    for(const d of Object.values(this.DISTRICTS)){
      const b=d.bounds;
      if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1)return d.id;
    }
    return null;
  },

  insideDistrict(box,distId){
    const d=this.DISTRICTS[distId];
    if(!d)return false;
    const b=d.bounds;
    return box.x0>=b.x0&&box.x1<=b.x1&&box.z0>=b.z0&&box.z1<=b.z1;
  },

  nearestRoadDist(x,z){
    let best=1e9;
    for(const r of this.ROADS){
      const dx=x<r.x0?r.x0-x:x>r.x1?x-r.x1:0;
      const dz=z<r.z0?r.z0-z:z>r.z1?z-r.z1:0;
      const d=Math.hypot(dx,dz);
      if(d<best)best=d;
    }
    return +best.toFixed(2);
  },

  inferCategory(b){
    const nm=(b.n||'').toLowerCase(),id=(b.int&&b.int.id)||'';
    if(/armer/.test(nm)||id==='armeria')return {cat:'comercial',sub:'armeria'};
    if(/casa|cuarto|residencial|torres|apto/.test(nm)||['casa_barrio','cuarto_p2','torres_sur'].includes(id))return {cat:'residencial',sub:'vivienda'};
    if(/comisar|clínica|clinica|instituto|ayuntamiento|dispensario/.test(nm)||['comisaria','clinica','academia'].includes(id))return {cat:'institucional',sub:'publico'};
    if(/taller|almac|planta|depósito|ferreter|puerto/.test(nm)||['taller','planta','almacen'].includes(id))return {cat:'industrial',sub:'taller_almacen'};
    if(/hotel|casino|playa|helader|club|drink/.test(nm))return {cat:'recreativa',sub:'turismo_ocio'};
    return {cat:'comercial',sub:'comercio'};
  },

  // --- FASE 3: Generación de cuadrícula de parcelas urbanas por distrito ---
  buildParcelGrid(){
    this.parcels={};
    const step=10;
    for(const d of Object.values(this.DISTRICTS)){
      const b=d.bounds;
      let idx=1;
      for(let x=b.x0+step/2;x<=b.x1-step/2;x+=step){
        for(let z=b.z0+step/2;z<=b.z1-step/2;z+=step){
          const box=this.boxFromCenter(x,z,step,step,0);
          const hitRoad=this.ROADS.some(r=>this.boxesOverlap(box,r,-0.2));
          const hitProt=this.PROTECTED.find(pr=>this.boxesOverlap(box,pr,-0.2));
          const pid=`${d.id}_p${String(idx++).padStart(3,'0')}`;
          this.parcels[pid]={
            id:pid,
            district:d.id,
            x,z,w:step,d:step,area:step*step,
            bounds:box,
            terrain:hitRoad?'vial':hitProt?hitProt.cat:'urbano',
            zoning:hitRoad?'infraestructura':hitProt?'recreativa':d.zoningDefault,
            status:hitRoad?'protegida':hitProt?'protegida':'disponible',
            restricted:!!(hitRoad||hitProt),
            buildingId:''
          };
        }
      }
    }
  },

  parcelAt(x,z){
    const did=this.districtForPoint(x,z);
    if(!did)return null;
    for(const p of Object.values(this.parcels)){
      if(p.district!==did)continue;
      if(x>=p.bounds.x0&&x<=p.bounds.x1&&z>=p.bounds.z0&&z<=p.bounds.z1)return p;
    }
    return null;
  },

  // --- FASE 1 & 6: Registro espacial de edificios existentes + migración + reparación ---
  registerEntity(b,opts){
    const sp=S.spatial||defaultSpatial();
    const o=opts||{};
    const id=o.id||b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:`bld_${sp.nextSeq++}`);
    b.wsdId=id;
    const dist=o.district||this.districtForPoint(b.x,b.z)||'barrio';
    const info=o.category?{cat:o.category,sub:o.subcategory||'general'}:this.inferCategory(b);
    const w=Number(b.w)||6,d=Number(b.d)||5,h=Number(b.h)||3.5;
    const box=this.boxFromCenter(b.x,b.z,w,d,0);
    const parcel=this.parcelAt(b.x,b.z);
    const ent={
      id,
      name:b.n||`Estructura ${id}`,
      category:info.cat,
      subcategory:info.sub,
      district:dist,
      parcelId:parcel?parcel.id:'',
      x:+b.x.toFixed(2),
      z:+b.z.toFixed(2),
      w:+w.toFixed(2),
      d:+d.toFixed(2),
      h:+h.toFixed(2),
      area:+(w*d).toFixed(1),
      rotation:0,
      bounds:box,
      footprint:{w,d,entryFront:1.4},
      status:o.status||'ocupada',
      owner:o.owner||(b.int&&b.int.ownerNpc)||(b.int&&b.int.id==='casa_barrio'&&S.home&&S.home.ownBarrio?S.playerName||'Alex':'Ciudad'),
      roadDist:this.nearestRoadDist(b.x,b.z),
      roadConnected:this.nearestRoadDist(b.x,b.z)<=34,
      createdDay:o.createdDay||1,
      ref:b
    };
    this.entities[id]=ent;
    if(this.index[dist]&&!this.index[dist].includes(id))this.index[dist].push(id);
    // Marcar todas las parcelas libres cubiertas por la huella real (soporte multi-parcela)
    for(const p of Object.values(this.parcels)){
      if(p.district!==dist||p.restricted)continue;
      if(this.boxesOverlap(box,p.bounds,-0.15)){
        p.status='ocupada';p.buildingId=id;
      }
    }
    if(parcel&&!parcel.restricted){parcel.status='ocupada';parcel.buildingId=id}
    return ent;
  },

  syncExistingWorld(){
    this.entities={};
    this.index={barrio:[],ciudad:[],puerto:[],playa:[]};
    if(typeof B==='undefined')return;
    const sp=S.spatial||defaultSpatial();
    const seenIds=new Set();
    // 1. Limpiar edificios demolidos previamente guardados en S.spatial.demolished
    for(let i=B.length-1;i>=0;i--){
      const b=B[i];
      const bid=b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:'');
      if(bid&&sp.demolished.includes(bid))B.splice(i,1);
    }
    // 2. Registrar todos los edificios dentro de los 4 distritos, evitando conflictos con parques/carreteras para relleno anónimo
    for(let i=B.length-1;i>=0;i--){
      const b=B[i];
      const dist=this.districtForPoint(b.x,b.z);
      const isFiller=!b.n&&!b.int;
      if(isFiller&&dist){
        const box=this.boxFromCenter(b.x,b.z,b.w||5,b.d||5,0.2);
        const bad=this.ROADS.some(r=>this.boxesOverlap(box,r))||this.PROTECTED.some(p=>this.boxesOverlap(box,p));
        if(bad){B.splice(i,1);continue}
      }
      if(!dist)continue; // Perímetro decorativo exterior fuera de los 4 distritos jugables
      let baseId=b.wsdId||(b.int&&b.int.id?`bld_${b.int.id}`:`bld_${sp.nextSeq++}`);
      while(seenIds.has(baseId))baseId=`${baseId}_${sp.nextSeq++}`;
      seenIds.add(baseId);
      // Aplicar ampliaciones persistidas
      const exp=sp.expansions&&sp.expansions[baseId];
      if(exp){b.w=exp.w;b.d=exp.d}
      this.registerEntity(b,{id:baseId,district:dist});
    }
  },

  // --- FASE 3 & 4: Motor de Validación Obligatoria Antes de Construir (14 pasos) ---
  validatePlacement(req){
    this.ensure();
    const r=req||{};
    const w=Number(r.w)||6,d=Number(r.d)||5,h=Number(r.h)||3.8;
    if(w<=0||d<=0)return {ok:false,code:'invalid_dimensions',reason:'Dimensiones inválidas (w/d deben ser > 0).'};
    const distId=r.district||this.districtForPoint(r.x,r.z);
    if(!distId||!this.DISTRICTS[distId]){
      return {ok:false,code:'out_of_bounds',reason:`Coordenadas (${r.x}, ${r.z}) fuera de los límites de los 4 distritos.`};
    }
    const box=this.boxFromCenter(r.x,r.z,w,d,0);
    // 1. Límites estrictos del distrito
    if(!this.insideDistrict(box,distId)){
      return {ok:false,code:'out_of_district',reason:`La huella (${w}×${d}m) excede los límites de ${this.DISTRICTS[distId].name}.`};
    }
    // 2. Carreteras y aceras protegidas
    const hitRoad=this.ROADS.find(rd=>this.boxesOverlap(box,rd,0.2));
    if(hitRoad){
      return {ok:false,code:'road_collision',reason:`Invade infraestructura vial protegida: ${hitRoad.name}.`};
    }
    // 3. Parques, canchas, plazas, playas y zonas protegidas
    const hitProt=this.PROTECTED.find(pr=>this.boxesOverlap(box,pr,0.35));
    if(hitProt){
      return {ok:false,code:'protected_zone',reason:`Prohibido construir sobre zona protegida: ${hitProt.name}.`};
    }
    // 3b. Hitos 3D y mobiliario urbano sólido (nunca sobrescribir fuentes, parques, canchas, silos o grúas)
    if(typeof LM!=='undefined'&&!r.ignoreLandmarks){
      const hitLm=LM.find(m=>m&&m.sol&&this.boxesOverlap(box,this.boxFromCenter(m.x,m.z,m.w||2,m.d||2,0.3),0.2));
      if(hitLm){
        return {ok:false,code:'landmark_collision',reason:`Colisión con hito urbano existente (${hitLm.t}).`};
      }
    }
    // 3c. Verificar estado de parcelas cubiertas (bloquea en_construccion o bloqueada_temp; colisión exacta edificio-edificio se valida en paso 4)
    const touchedParcels=Object.values(this.parcels).filter(p=>p.district===distId&&this.boxesOverlap(box,p.bounds,-0.15));
    const blockedParcel=touchedParcels.find(p=>p.status==='en_construccion'||p.status==='bloqueada_temp');
    if(blockedParcel){
      return {ok:false,code:'parcel_unavailable',parcelId:blockedParcel.id,reason:`Parcela ${blockedParcel.id} no disponible (${blockedParcel.status}).`};
    }
    // 4. Colisión con edificios existentes en el mismo distrito (consulta indexada)
    const entryBox={x0:box.x0,x1:box.x1,z0:box.z0,z1:box.z1+0.9}; // Espacio frontal de entrada
    const ids=this.index[distId]||[];
    for(const eid of ids){
      if(r.ignoreId&&eid===r.ignoreId)continue;
      const ent=this.entities[eid];
      if(!ent||ent.status==='demolicion')continue;
      if(this.boxesOverlap(entryBox,ent.bounds,0.35)){
        return {ok:false,code:'building_overlap',conflictId:eid,reason:`Solapamiento con edificio existente: ${ent.name} (${eid}).`};
      }
    }
    // 5. Colisión con reservas simultáneas activas (evita doble reserva)
    const resMap=(S.spatial&&S.spatial.reservations)||{};
    for(const [resId,res] of Object.entries(resMap)){
      if(r.reservationId&&resId===r.reservationId)continue;
      if(res.district!==distId)continue;
      if(this.boxesOverlap(entryBox,res.bounds,0.35)){
        return {ok:false,code:'parcel_reserved',conflictId:resId,reason:`Espacio ya reservado por otra construcción en curso (${resId}).`};
      }
    }
    // 6. Zonificación compatible
    const distCfg=this.DISTRICTS[distId];
    const cat=r.category||'comercial';
    if(cat==='industrial'&&distId==='playa'){
      return {ok:false,code:'zoning_mismatch',reason:'Uso industrial no permitido en zona turística Costa Dorada.'};
    }
    if(r.subcategory==='armeria'&&distId==='playa'){
      return {ok:false,code:'zoning_mismatch',reason:'Armerías no permitidas en zona recreativa/turística.'};
    }
    // 7. Conectividad vial mínima
    const rDist=this.nearestRoadDist(r.x,r.z);
    if(rDist>36){
      return {ok:false,code:'no_road_access',reason:`Sin acceso vial cercano (${rDist}m > 36m).`};
    }
    const parcel=this.parcelAt(r.x,r.z);
    return {ok:true,district:distId,parcelId:parcel?parcel.id:'',bounds:box,roadDist:rDist,zoning:distCfg.zoningDefault};
  },

  // Buscar parcela compatible libre dentro de un distrito cuando el punto ideal está ocupado
  findCompatibleSite(req){
    const r=req||{};
    const distId=r.district||'ciudad';
    const d=this.DISTRICTS[distId];
    if(!d)return null;
    const w=Number(r.w)||6,dp=Number(r.d)||5;
    const prefX=typeof r.x==='number'?r.x:d.ref.x;
    const prefZ=typeof r.z==='number'?r.z:d.ref.z;
    const candidates=[];
    for(let x=d.bounds.x0+Math.ceil(w/2)+2;x<=d.bounds.x1-Math.ceil(w/2)-2;x+=4){
      for(let z=d.bounds.z0+Math.ceil(dp/2)+2;z<=d.bounds.z1-Math.ceil(dp/2)-2;z+=4){
        candidates.push({x,z,dist:Math.hypot(x-prefX,z-prefZ)});
      }
    }
    candidates.sort((a,b)=>a.dist-b.dist);
    for(const c of candidates){
      const v=this.validatePlacement(Object.assign({},r,{x:c.x,z:c.z,district:distId}));
      if(v.ok)return {x:c.x,z:c.z,district:distId,validation:v};
    }
    return null;
  },

  // Reservar espacio para construcción simultánea / futura
  reserveSpace(req){
    const sp=this.ensure();
    const v=this.validatePlacement(req);
    if(!v.ok)return {ok:false,code:v.code,reason:v.reason};
    const resId=`res_${sp.nextSeq++}`;
    sp.reservations[resId]={
      id:resId,
      name:req.name||'Obra en curso',
      category:req.category||'comercial',
      district:v.district,
      parcelId:v.parcelId,
      x:req.x,z:req.z,w:req.w||6,d:req.d||5,
      bounds:v.bounds,
      status:'reservada',
      createdDay:S.d||1
    };
    if(v.parcelId&&this.parcels[v.parcelId])this.parcels[v.parcelId].status='reservada';
    return {ok:true,reservationId:resId,reservation:sp.reservations[resId]};
  },

  releaseReservation(resId){
    const sp=this.ensure();
    const res=sp.reservations[resId];
    if(!res)return false;
    if(res.parcelId&&this.parcels[res.parcelId]&&this.parcels[res.parcelId].status==='reservada'){
      this.parcels[res.parcelId].status='disponible';
    }
    delete sp.reservations[resId];
    return true;
  },

  // Solicitud oficial de construcción (TODOS los generadores deben pasar por aquí)
  requestBuild(req){
    const sp=this.ensure();
    const r=Object.assign({w:7,d:5.5,h:4.2,color:'#64748b',category:'comercial',subcategory:'comercio'},req||{});
    let val=this.validatePlacement(r);
    let fx=r.x,fz=r.z;
    if(!val.ok&&r.autoRelocate){
      const alt=this.findCompatibleSite(r);
      if(!alt)return {ok:false,code:'no_space',reason:`No se encontró espacio válido en ${r.district||'el distrito'}: ${val.reason}`};
      fx=alt.x;fz=alt.z;val=alt.validation;
    }else if(!val.ok){
      return {ok:false,code:val.code,reason:val.reason,conflictId:val.conflictId||''};
    }

    const bid=r.id||`wsd_${sp.nextSeq++}`;
    if(r.reservationId)this.releaseReservation(r.reservationId);
    const bObj={
      x:fx,z:fz,w:r.w,d:r.d,h:r.h,c:r.color,n:r.name||`Edificio ${bid}`,
      i:r.info||'Estructura registrada por el World Spatial Director.',
      o:r.o||null,int:r.int||null,sty:val.district,wsdId:bid
    };
    if(typeof B!=='undefined')B.push(bObj);
    const ent=this.registerEntity(bObj,{id:bid,district:val.district,category:r.category,subcategory:r.subcategory,owner:r.owner||'Ciudad',createdDay:S.d||1});
    sp.customBuildings[bid]={
      id:bid,name:bObj.n,info:bObj.i,color:bObj.c,x:fx,z:fz,w:r.w,d:r.d,h:r.h,
      district:val.district,category:r.category,subcategory:r.subcategory,owner:ent.owner,createdDay:S.d||1
    };
    sp.history.unshift({day:S.d||1,ev:'build',id:bid,name:bObj.n,district:val.district,x:fx,z:fz});
    if(sp.history.length>50)sp.history.length=50;
    return {ok:true,id:bid,entity:ent,building:bObj,relocated:(fx!==r.x||fz!==r.z)};
  },

  // Ampliación de edificio existente validando superficie adicional
  expandBuilding(id,addW,addD){
    const sp=this.ensure();
    const ent=this.entities[id];
    if(!ent)return {ok:false,reason:'Edificio no encontrado en el registro espacial.'};
    const newW=+(ent.w+(addW||0)).toFixed(2),newD=+(ent.d+(addD||0)).toFixed(2);
    const val=this.validatePlacement({
      x:ent.x,z:ent.z,w:newW,d:newD,district:ent.district,
      category:ent.category,subcategory:ent.subcategory,ignoreId:id
    });
    if(!val.ok)return {ok:false,code:val.code,reason:`Ampliación rechazada: ${val.reason}`};
    ent.w=newW;ent.d=newD;ent.area=+(newW*newD).toFixed(1);ent.bounds=val.bounds;
    if(ent.ref){ent.ref.w=newW;ent.ref.d=newD}
    sp.expansions[id]={w:newW,d:newD,day:S.d||1};
    if(sp.customBuildings[id]){sp.customBuildings[id].w=newW;sp.customBuildings[id].d=newD}
    sp.history.unshift({day:S.d||1,ev:'expand',id,w:newW,d:newD});
    return {ok:true,id,w:newW,d:newD,area:ent.area};
  },

  // Demolición de edificio y liberación de parcela
  demolishBuilding(id){
    const sp=this.ensure();
    const ent=this.entities[id];
    if(!ent)return {ok:false,reason:'Edificio no encontrado.'};
    if(ent.parcelId&&this.parcels[ent.parcelId]){
      this.parcels[ent.parcelId].status='disponible';
      this.parcels[ent.parcelId].buildingId='';
    }
    if(this.index[ent.district])this.index[ent.district]=this.index[ent.district].filter(x=>x!==id);
    if(typeof B!=='undefined'&&ent.ref){
      const idx=B.indexOf(ent.ref);
      if(idx>=0)B.splice(idx,1);
    }
    delete this.entities[id];
    delete sp.customBuildings[id];
    if(!sp.demolished.includes(id))sp.demolished.push(id);
    sp.history.unshift({day:S.d||1,ev:'demolish',id,name:ent.name});
    return {ok:true,id,freedParcel:ent.parcelId};
  },

  restoreCustomBuildings(){
    const sp=S.spatial;
    if(!sp||!sp.customBuildings)return;
    for(const cb of Object.values(sp.customBuildings)){
      if(this.entities[cb.id])continue;
      const bObj={x:cb.x,z:cb.z,w:cb.w,d:cb.d,h:cb.h,c:cb.color||'#64748b',n:cb.name,i:cb.info||'',sty:cb.district,wsdId:cb.id};
      if(typeof B!=='undefined')B.push(bObj);
      this.registerEntity(bObj,{id:cb.id,district:cb.district,category:cb.category,subcategory:cb.subcategory,owner:cb.owner,createdDay:cb.createdDay});
    }
  },

  // --- FASE 12: Auditoría Urbana Completa y Diagnóstico ---
  auditWorld(){
    this.ensure();
    const ents=Object.values(this.entities);
    const conflicts=[];
    const idCount={};
    for(const e of ents){
      idCount[e.id]=(idCount[e.id]||0)+1;
      if(!e.id||e.w<=0||e.d<=0)conflicts.push({type:'invalid_dims',id:e.id,name:e.name,district:e.district});
      if(!this.insideDistrict(e.bounds,e.district))conflicts.push({type:'out_of_bounds',id:e.id,name:e.name,district:e.district,x:e.x,z:e.z});
      for(const rd of this.ROADS){
        if(this.boxesOverlap(e.bounds,rd,-0.1))conflicts.push({type:'road_invasion',id:e.id,name:e.name,road:rd.name,district:e.district,x:e.x,z:e.z});
      }
      for(const pr of this.PROTECTED){
        if(this.boxesOverlap(e.bounds,pr,-0.1))conflicts.push({type:'park_or_protected',id:e.id,name:e.name,zone:pr.name,district:e.district,x:e.x,z:e.z});
      }
    }
    for(const [id,cnt] of Object.entries(idCount)){
      if(cnt>1)conflicts.push({type:'duplicate_id',id,count:cnt});
    }
    // Chequear solapamientos por distrito (optimizado)
    for(const [did,ids] of Object.entries(this.index)){
      for(let i=0;i<ids.length;i++){
        for(let j=i+1;j<ids.length;j++){
          const a=this.entities[ids[i]],b=this.entities[ids[j]];
          if(a&&b&&this.boxesOverlap(a.bounds,b.bounds,-0.05)){
            conflicts.push({type:'building_overlap',a:a.id,aName:a.name,b:b.id,bName:b.name,district:did});
          }
        }
      }
    }
    const summary={
      districts:Object.keys(this.DISTRICTS).length,
      totalEntities:ents.length,
      totalParcels:Object.keys(this.parcels).length,
      protectedZones:this.PROTECTED.length,
      conflictsCount:conflicts.length,
      conflicts
    };
    return summary;
  },

  districtStats(){
    this.ensure();
    const out={};
    for(const d of Object.values(this.DISTRICTS)){
      const ps=Object.values(this.parcels).filter(p=>p.district===d.id);
      out[d.id]={
        name:d.name,
        entities:(this.index[d.id]||[]).length,
        parcelsTotal:ps.length,
        available:ps.filter(p=>p.status==='disponible').length,
        occupied:ps.filter(p=>p.status==='ocupada').length,
        protected:ps.filter(p=>p.status==='protegida').length
      };
    }
    return out;
  },

  openAuditDlg(){
    const au=this.auditWorld();
    const iau=this.INT?this.INT.auditAllInteriors():{interiorsCount:0,objectsCount:0,conflictsCount:0};
    const st=this.districtStats();
    const rows=Object.values(st).map(d=>`<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(d.name)}</b></span><span>${d.entities} edif · ${d.available} libres · ${d.protected} prot.</span></div>`).join('');
    const html=`<div class="card"><h4><span>🗺️ World Spatial Director · Auditoría</span><span>${au.conflictsCount===0&&iau.conflictsCount===0?'✅ 0 Conflictos':'⚠️ '+(au.conflictsCount+iau.conflictsCount)+' Conflictos'}</span></h4>${rows}`
      +`<div style="margin-top:6px;font-size:11px;color:var(--mut)">Exterior: <b>${au.totalEntities}</b> edificios · <b>${au.totalParcels}</b> parcelas.<br>Interiores: <b>${iau.interiorsCount}</b> planos · <b>${iau.objectsCount}</b> objetos · <b>${iau.conflictsCount}</b> conflictos.</div></div>`;
    show({n:'🗺️ Planificación Urbana e Interiores',o:()=>[['← Cerrar',()=>{closeDlg();return ''}]]},'Registro espacial centralizado de los 4 distritos y todos los interiores.',html);
  },

  // =========================================================================
  // EXTENSIÓN: SISTEMA DE CELDAS, PARCELAS Y PLANIFICACIÓN ESPACIAL DE INTERIORES
  // =========================================================================
  INT:{
    interiors:{},
    _inited:false,

    ensure(){
      const sp=WSD.ensure();
      if(!sp.interiors||typeof sp.interiors!=='object')sp.interiors={};
      if(!this._inited){
        this._inited=true;
        this.syncExistingInteriors();
        this.restoreSavedInteriors();
      }
      return sp.interiors;
    },

    // Construye cuadrícula local de celdas (1m x 1m) para un interior
    buildCells(intRec){
      const cells={};
      const hw=intRec.w/2,hd=intRec.d/2;
      const cols=Math.max(1,Math.floor(intRec.w)),rows=Math.max(1,Math.floor(intRec.d));
      for(let ix=0;ix<cols;ix++){
        for(let iz=0;iz<rows;iz++){
          const lx=-hw+ix+0.5,lz=-hd+iz+0.5;
          const room=intRec.rooms.find(rm=>lx>=rm.x0&&lx<=rm.x1&&lz>=rm.z0&&lz<=rm.z1);
          const cid=`c_${ix}_${iz}`;
          cells[cid]={
            id:cid,cx:ix,cz:iz,x:+lx.toFixed(2),z:+lz.toFixed(2),w:1,d:1,
            roomId:room?room.id:'principal',
            surface:intRec.surface||'tile',
            status:'libre',
            objectIds:[]
          };
        }
      }
      intRec.cells=cells;
      this.refreshCellStates(intRec);
    },

    refreshCellStates(intRec){
      for(const c of Object.values(intRec.cells)){
        const cBox={x0:c.x-0.5,x1:c.x+0.5,z0:c.z-0.5,z1:c.z+0.5};
        c.objectIds=[];
        c.status='libre';
        // Paredes internas bloquean la celda
        if(intRec.walls.some(w=>WSD.boxesOverlap(cBox,w,-0.02))){c.status='bloqueada';continue}
        // Zona de puerta es transitable obligatoria (restringida para muebles)
        if(intRec.doors.some(dr=>WSD.boxesOverlap(cBox,dr.clearanceBox,-0.02))){c.status='transitable'}
      }
      for(const obj of Object.values(intRec.objects)){
        for(const c of Object.values(intRec.cells)){
          const cBox={x0:c.x-0.5,x1:c.x+0.5,z0:c.z-0.5,z1:c.z+0.5};
          if(WSD.boxesOverlap(cBox,obj.bounds,-0.05)){
            c.status='ocupada';
            c.objectIds.push(obj.id);
          }
        }
      }
    },

    makeInteractBox(x,z,w,d,rot,dist){
      const r=(((rot||0)%360)+360)%360;
      const idist=dist!==undefined?dist:0.75;
      if(idist<=0)return null;
      if(r===180)return {x0:x-w/2+0.1,x1:x+w/2-0.1,z0:z-d/2-idist,z1:z-d/2};
      if(r===90)return {x0:x+w/2,x1:x+w/2+idist,z0:z-d/2+0.1,z1:z+d/2-0.1};
      if(r===270)return {x0:x-w/2-idist,x1:x-w/2,z0:z-d/2+0.1,z1:z+d/2-0.1};
      return {x0:x-w/2+0.1,x1:x+w/2-0.1,z0:z+d/2,z1:z+d/2+idist}; // Frente (+Z)
    },

    registerInterior(cfg){
      const w=Number(cfg.w)||8,d=Number(cfg.d)||6,h=Number(cfg.h)||3.4;
      const hw=w/2,hd=d/2;
      const rooms=(cfg.rooms&&cfg.rooms.length)?cfg.rooms:[{id:'principal',name:'Espacio Principal',zone:cfg.zone||'general',x0:-hw,x1:hw,z0:-hd,z1:hd}];
      const doors=(cfg.doors&&cfg.doors.length)?cfg.doors:[{id:'door_main',x:0,z:hd,w:cfg.dw||1.8,clearanceBox:{x0:-(cfg.dw||1.8)/2-0.25,x1:(cfg.dw||1.8)/2+0.25,z0:hd-1.35,z1:hd+0.2}}];
      const rec={
        id:cfg.id,
        buildingId:cfg.buildingId||`bld_${cfg.id}`,
        name:cfg.name||cfg.id,
        category:cfg.category||'general',
        w:+w.toFixed(2),d:+d.toFixed(2),h:+h.toFixed(2),
        originX:cfg.originX||0,originZ:cfg.originZ||0,
        orientation:cfg.orientation||0,
        surface:cfg.surface||'tile',
        rooms,
        walls:(cfg.walls||[]).map(wl=>Array.isArray(wl)?{x0:wl[0],z0:wl[1],x1:wl[2],z1:wl[3]}:wl),
        doors,
        cells:{},
        objects:{},
        reservations:{}
      };
      this.interiors[rec.id]=rec;
      this.buildCells(rec);
      return rec;
    },

    syncExistingInteriors(){
      // 1. Edificios walk-in en B (coordenadas locales respecto a b.x, b.z)
      if(typeof B!=='undefined'){
        for(const b of B){
          if(!b||!b.int||!b.int.id)continue;
          const rec=this.registerInterior({
            id:`int_${b.int.id}`,
            buildingId:b.wsdId||`bld_${b.int.id}`,
            name:b.n||b.int.id,
            category:WSD.inferCategory(b).cat,
            w:b.w,d:b.d,h:b.h,originX:b.x,originZ:b.z,
            surface:b.int.fl||'tile',dw:b.int.dw||1.8
          });
          (b.int.st||[]).forEach((s,idx)=>{
            if(s.k==='door'||s.k==='stairs')return;
            const lx=+(s.x-b.x).toFixed(2),lz=+(s.z-b.z).toFixed(2);
            const ow=Math.max(0.4,Number(s.w)||1),od=Math.max(0.4,Number(s.d)||0.8),oh=Math.max(0.3,Number(s.h)||0.9);
            const oid=s.decorUid||`${rec.id}_obj_${idx+1}`;
            const bounds=WSD.boxFromCenter(lx,lz,ow,od,0);
            rec.objects[oid]={
              id:oid,name:s.n||s.k||'Objeto',category:s.k||'mueble',subcategory:s.k||'general',
              x:lx,z:lz,w:ow,d:od,h:oh,rotation:0,roomId:'principal',support:'piso',
              interactDist:0.6,interactBox:this.makeInteractBox(lx,lz,ow,od,0,0.6),
              bounds,functional:true,reservedBy:''
            };
          });
          this.refreshCellStates(rec);
        }
      }
      // 2. Plantas interiores en FLOORS
      if(typeof FLOORS!=='undefined'){
        for(const [fid,fl] of Object.entries(FLOORS)){
          const rooms=(fl.zones||[]).map((z,i)=>({id:`rm_${i+1}`,name:z.lb||`Zona ${i+1}`,zone:(z.lb||'general').toLowerCase(),x0:z.x,x1:z.x+z.w,z0:z.z,z1:z.z+z.d}));
          const rec=this.registerInterior({
            id:`fl_${fid}`,buildingId:`floor_${fid}`,name:fl.n||fid,category:'interior',
            w:fl.w,d:fl.d,h:fl.h,originX:0,originZ:0,rooms,walls:fl.walls||[],dw:1.8
          });
          (fl.st||[]).forEach((s,idx)=>{
            if(s.k==='door'||s.k==='stairs')return;
            const ow=Math.max(0.4,Number(s.w)||1),od=Math.max(0.4,Number(s.d)||0.8),oh=Math.max(0.3,Number(s.h)||0.9);
            const oid=`${rec.id}_obj_${idx+1}`;
            const bounds=WSD.boxFromCenter(s.x,s.z,ow,od,0);
            const rm=rec.rooms.find(r=>s.x>=r.x0&&s.x<=r.x1&&s.z>=r.z0&&s.z<=r.z1);
            rec.objects[oid]={
              id:oid,name:s.n||s.k||'Objeto',category:s.k||'mueble',subcategory:s.k||'general',
              x:+s.x.toFixed(2),z:+s.z.toFixed(2),w:ow,d:od,h:oh,rotation:0,
              roomId:rm?rm.id:'principal',support:'piso',interactDist:0.6,
              interactBox:this.makeInteractBox(s.x,s.z,ow,od,0,0.6),
              bounds,functional:true,reservedBy:''
            };
          });
          this.refreshCellStates(rec);
        }
      }
    },

    // --- Validación obligatoria de colocación interior (13 pasos) ---
    validateObjectPlacement(intId,req){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec)return {ok:false,code:'interior_not_found',reason:`Interior ${intId} no registrado.`};
      const r=req||{};
      const rot=(((r.rotation||0)%360)+360)%360;
      const swap=(rot===90||rot===270);
      const w=Number(swap?r.d:r.w)||1,d=Number(swap?r.w:r.d)||0.8,h=Number(r.h)||0.9;
      if(w<=0||d<=0||h<=0)return {ok:false,code:'invalid_dimensions',reason:'El objeto debe tener dimensiones válidas (>0).'};
      if(h>rec.h-0.1)return {ok:false,code:'exceeds_height',reason:`Altura (${h}m) excede el techo (${rec.h}m).`};

      const hw=rec.w/2-0.15,hd=rec.d/2-0.15;
      const bounds=WSD.boxFromCenter(r.x,r.z,w,d,0);
      // 1. Dentro de límites del interior
      if(bounds.x0<-hw||bounds.x1>hw||bounds.z0<-hd||bounds.z1>hd){
        return {ok:false,code:'out_of_interior',reason:'El objeto se sale de los muros exteriores del interior.'};
      }
      // 2. No atravesar paredes/divisiones internas
      for(const wl of rec.walls){
        if(WSD.boxesOverlap(bounds,wl,0.04)){
          return {ok:false,code:'wall_collision',reason:'El objeto atraviesa una pared o división interior.'};
        }
      }
      // 3. No bloquear puertas ni su espacio de apertura
      for(const dr of rec.doors){
        if(WSD.boxesOverlap(bounds,dr.clearanceBox,0.05)){
          return {ok:false,code:'door_blocked',reason:'El objeto bloquea una puerta o su zona de apertura.'};
        }
      }
      // 4. No colisionar con otros objetos
      for(const obj of Object.values(rec.objects)){
        if(r.ignoreId&&obj.id===r.ignoreId)continue;
        if(WSD.boxesOverlap(bounds,obj.bounds,0.05)){
          return {ok:false,code:'object_overlap',conflictId:obj.id,reason:`Colisiona con objeto existente: ${obj.name} (${obj.id}).`};
        }
      }
      // 5. Verificar espacio de interacción / apertura frontal (nevera, cama, estufa, cajones)
      const idist=r.interactDist!==undefined?r.interactDist:0.65;
      const ibox=this.makeInteractBox(r.x,r.z,w,d,rot,idist);
      if(ibox){
        if(ibox.x0<-rec.w/2||ibox.x1>rec.w/2||ibox.z0<-rec.d/2||ibox.z1>rec.d/2){
          return {ok:false,code:'no_interaction_space',reason:'No queda espacio frontal suficiente para abrir/usar el objeto.'};
        }
        if(rec.walls.some(wl=>WSD.boxesOverlap(ibox,wl,-0.02))){
          return {ok:false,code:'no_interaction_space',reason:'Una pared bloquea la zona de uso/apertura del objeto.'};
        }
        for(const obj of Object.values(rec.objects)){
          if(r.ignoreId&&obj.id===r.ignoreId)continue;
          if(WSD.boxesOverlap(ibox,obj.bounds,-0.04)){
            return {ok:false,code:'no_interaction_space',conflictId:obj.id,reason:`${obj.name} bloquea el acceso/apertura de este equipo.`};
          }
        }
      }
      // 6. Habitación compatible
      const room=rec.rooms.find(rm=>r.x>=rm.x0&&r.x<=rm.x1&&r.z>=rm.z0&&r.z<=rm.z1)||rec.rooms[0];
      if(r.allowedRooms&&room&&!r.allowedRooms.some(ar=>room.zone.includes(ar)||room.id===ar)){
        return {ok:false,code:'room_incompatible',reason:`Este objeto no es compatible con la habitación «${room.name}».`};
      }
      return {ok:true,bounds,interactBox:ibox,w,d,h,rotation:rot,roomId:room?room.id:'principal'};
    },

    placeObject(intId,req){
      const saved=this.ensure();
      const val=this.validateObjectPlacement(intId,req);
      if(!val.ok)return val;
      const rec=this.interiors[intId];
      const oid=req.id||`${intId}_obj_${S.spatial.nextSeq++}`;
      const obj={
        id:oid,name:req.name||'Mueble',category:req.category||'mueble',subcategory:req.subcategory||'general',
        x:+req.x.toFixed(2),z:+req.z.toFixed(2),w:+val.w.toFixed(2),d:+val.d.toFixed(2),h:+val.h.toFixed(2),
        rotation:val.rotation,roomId:val.roomId,support:req.support||'piso',
        interactDist:req.interactDist!==undefined?req.interactDist:0.65,
        interactBox:val.interactBox,bounds:val.bounds,functional:true,reservedBy:''
      };
      rec.objects[oid]=obj;
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,id:oid,object:obj};
    },

    moveObject(intId,objId,nx,nz,nRot){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,code:'not_found',reason:'Objeto no encontrado.'};
      const old=rec.objects[objId];
      const val=this.validateObjectPlacement(intId,{
        x:nx,z:nz,w:old.w,d:old.d,h:old.h,rotation:nRot!==undefined?nRot:old.rotation,
        interactDist:old.interactDist,ignoreId:objId
      });
      if(!val.ok)return val;
      old.x=+nx.toFixed(2);old.z=+nz.toFixed(2);old.w=+val.w.toFixed(2);old.d=+val.d.toFixed(2);
      old.rotation=val.rotation;old.roomId=val.roomId;old.bounds=val.bounds;old.interactBox=val.interactBox;
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,object:old};
    },

    removeObject(intId,objId){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,reason:'Objeto no encontrado.'};
      delete rec.objects[objId];
      this.refreshCellStates(rec);
      this.persistInterior(intId);
      return {ok:true,id:objId};
    },

    // --- Generador Inteligente de Interiores Diferenciados (plano -> habitaciones -> zonas -> muebles -> validación) ---
    generateInterior(spec){
      this.ensure();
      const s=spec||{};
      const kind=s.kind||'vivienda_pequena';
      const id=s.id||`gen_${kind}_${S.spatial.nextSeq++}`;
      const templates={
        vivienda_pequena:{
          w:8,d:6,h:3.2,surface:'wood',
          rooms:[{id:'sala',name:'Sala/Cocina',zone:'sala_cocina',x0:-4,x1:0,z0:-3,z1:3},{id:'dorm',name:'Dormitorio',zone:'dormitorio',x0:0,x1:4,z0:-3,z1:3}],
          walls:[{x0:-0.1,z0:-3,x1:0.1,z1:0.8}],
          items:[
            {name:'Estufa',category:'cocina',x:-2.8,z:-2.2,w:1.0,d:0.8,h:0.9,interactDist:0.7},
            {name:'Nevera',category:'cocina',x:-1.3,z:-2.2,w:0.9,d:0.8,h:1.8,interactDist:0.8},
            {name:'Cama',category:'dormitorio',x:2.2,z:-1.7,w:2.0,d:1.4,h:0.7,interactDist:0.7},
            {name:'Armario',category:'dormitorio',x:3.1,z:1.2,w:1.0,d:0.7,h:1.9,interactDist:0.7,rotation:270}
          ]
        },
        vivienda_grande:{
          w:14,d:10,h:3.5,surface:'wood',
          rooms:[
            {id:'cocina',name:'Cocina',zone:'cocina',x0:-7,x1:-2,z0:-5,z1:1},
            {id:'sala',name:'Sala Principal',zone:'sala',x0:-2,x1:3,z0:-5,z1:1},
            {id:'dorm',name:'Dormitorio Principal',zone:'dormitorio',x0:3,x1:7,z0:-5,z1:1},
            {id:'pasillo',name:'Pasillo',zone:'pasillo',x0:-7,x1:7,z0:1,z1:5}
          ],
          walls:[{x0:-2.1,z0:-5,x1:-1.9,z1:1},{x0:2.9,z0:-5,x1:3.1,z1:1}],
          items:[
            {name:'Estufa 4 Hornillas',category:'cocina',x:-5.6,z:-4.1,w:1.2,d:0.8,h:0.9,interactDist:0.8},
            {name:'Nevera Doble',category:'cocina',x:-3.5,z:-4.1,w:1.0,d:0.9,h:1.9,interactDist:0.85},
            {name:'Sofá Familiar',category:'sala',x:0.5,z:-3.8,w:2.4,d:1.0,h:0.75,interactDist:0.8},
            {name:'Smart TV',category:'sala',x:0.5,z:-1.0,w:1.4,d:0.4,h:1.1,interactDist:0.6,rotation:180},
            {name:'Cama King',category:'dormitorio',x:5.0,z:-3.4,w:2.2,d:1.6,h:0.7,interactDist:0.8},
            {name:'Escritorio',category:'dormitorio',x:5.2,z:-0.5,w:1.6,d:0.8,h:0.85,interactDist:0.7,rotation:180}
          ]
        },
        colmado:{
          w:10,d:7,h:3.6,surface:'tile',
          rooms:[{id:'tienda',name:'Área de Ventas',zone:'comercio',x0:-5,x1:5,z0:-3.5,z1:3.5}],
          walls:[],
          items:[
            {name:'Mostrador y Caja',category:'comercio',x:-2.2,z:-2.2,w:3.2,d:0.9,h:1.05,interactDist:0.8},
            {name:'Nevera Comercial',category:'comercio',x:3.4,z:-2.3,w:1.8,d:0.9,h:2.0,interactDist:0.85},
            {name:'Estantería Abarrotes 1',category:'comercio',x:-3.5,z:0.4,w:1.6,d:0.7,h:1.8,interactDist:0.7},
            {name:'Estantería Abarrotes 2',category:'comercio',x:3.2,z:0.4,w:1.6,d:0.7,h:1.8,interactDist:0.7}
          ]
        },
        taller:{
          w:12,d:8,h:4.2,surface:'cement',
          rooms:[{id:'bahia',name:'Bahía Mecánica',zone:'taller',x0:-6,x1:6,z0:-4,z1:4}],
          walls:[],
          items:[
            {name:'Elevador Hidráulico',category:'taller',x:0,z:-1.2,w:3.2,d:2.0,h:2.4,interactDist:1.0},
            {name:'Banco de Herramientas',category:'taller',x:-4.4,z:-2.8,w:2.2,d:0.9,h:1.0,interactDist:0.8},
            {name:'Compresor Industrial',category:'taller',x:4.6,z:-2.9,w:1.2,d:0.9,h:1.2,interactDist:0.7},
            {name:'Estante Repuestos',category:'taller',x:-4.6,z:0.8,w:1.4,d:0.8,h:1.9,interactDist:0.7}
          ]
        }
      };
      const tpl=templates[kind]||templates.vivienda_pequena;
      const rec=this.registerInterior({
        id,buildingId:s.buildingId||`bld_${id}`,name:s.name||`Interior ${kind}`,
        category:kind,w:s.w||tpl.w,d:s.d||tpl.d,h:s.h||tpl.h,
        surface:tpl.surface,rooms:tpl.rooms.map(r=>Object.assign({},r)),
        walls:tpl.walls.map(w=>Object.assign({},w))
      });
      const placed=[],rejected=[];
      for(const it of tpl.items){
        const r=this.placeObject(id,it);
        if(r.ok)placed.push(r.object);
        else rejected.push({item:it.name,reason:r.reason});
      }
      return {ok:rejected.length===0,id,interior:rec,placedCount:placed.length,rejected};
    },

    // --- Acceso y Reservas de Estación para NPCs ---
    canNpcAccess(intId,objId,npcName){
      this.ensure();
      const rec=this.interiors[intId];
      if(!rec||!rec.objects[objId])return {ok:false,reason:'Estación/objeto inexistente.'};
      const obj=rec.objects[objId];
      if(!obj.functional)return {ok:false,reason:'Equipo fuera de servicio.'};
      if(obj.reservedBy&&obj.reservedBy!==npcName)return {ok:false,reason:`En uso por ${obj.reservedBy}.`};
      if(obj.interactBox){
        for(const other of Object.values(rec.objects)){
          if(other.id===obj.id)continue;
          if(WSD.boxesOverlap(obj.interactBox,other.bounds,-0.04))return {ok:false,reason:`Acceso bloqueado por ${other.name}.`};
        }
      }
      return {ok:true,object:obj};
    },

    reserveObject(intId,objId,npcName){
      const chk=this.canNpcAccess(intId,objId,npcName);
      if(!chk.ok)return chk;
      chk.object.reservedBy=npcName||'NPC';
      return {ok:true,object:chk.object};
    },

    releaseObject(intId,objId,npcName){
      const rec=this.interiors[intId];
      if(rec&&rec.objects[objId]&&(!npcName||rec.objects[objId].reservedBy===npcName))rec.objects[objId].reservedBy='';
      return true;
    },

    // --- Persistencia y Migración de Interiores ---
    persistInterior(intId){
      const sp=S.spatial;
      if(!sp)return;
      sp.interiors=sp.interiors||{};
      const rec=this.interiors[intId];
      if(!rec)return;
      sp.interiors[intId]={
        id:rec.id,buildingId:rec.buildingId,name:rec.name,category:rec.category,
        w:rec.w,d:rec.d,h:rec.h,surface:rec.surface,
        rooms:rec.rooms,walls:rec.walls,doors:rec.doors,objects:rec.objects
      };
    },

    restoreSavedInteriors(){
      const saved=(S.spatial&&S.spatial.interiors)||{};
      for(const [id,data] of Object.entries(saved)){
        const rec=this.registerInterior(data);
        rec.objects=Object.assign({},data.objects||{});
        this.refreshCellStates(rec);
      }
    },

    // --- Auditoría de Todos los Interiores ---
    auditAllInteriors(){
      this.ensure();
      const conflicts=[];
      let objectsCount=0;
      for(const rec of Object.values(this.interiors)){
        const objs=Object.values(rec.objects);
        objectsCount+=objs.length;
        const seen=new Set();
        for(let i=0;i<objs.length;i++){
          const a=objs[i];
          if(!a.id||a.w<=0||a.d<=0)conflicts.push({type:'invalid_object',interiorId:rec.id,objId:a.id});
          if(seen.has(a.id))conflicts.push({type:'duplicate_obj_id',interiorId:rec.id,objId:a.id});
          seen.add(a.id);
          for(const wl of rec.walls){
            if(WSD.boxesOverlap(a.bounds,wl,-0.02))conflicts.push({type:'object_in_wall',interiorId:rec.id,objId:a.id,name:a.name});
          }
          for(let j=i+1;j<objs.length;j++){
            const b=objs[j];
            if(WSD.boxesOverlap(a.bounds,b.bounds,-0.05)){
              conflicts.push({type:'object_overlap',interiorId:rec.id,a:a.id,b:b.id});
            }
          }
        }
      }
      return {interiorsCount:Object.keys(this.interiors).length,objectsCount,conflictsCount:conflicts.length,conflicts};
    },

    // --- Auditoría de Plantas Superiores / Interiores Multi-Habitación (FLOORS) ---
    auditAllFloors(){
      const conflicts=[];
      let floorsCount=0,objectsCount=0;
      if(typeof FLOORS==='undefined')return {floorsCount:0,objectsCount:0,conflictsCount:0,conflicts};
      for(const fl of Object.values(FLOORS)){
        floorsCount++;
        const hw=fl.w/2,hd=fl.d/2;
        const st=fl.st||[];
        objectsCount+=st.length;
        const hasExit=st.some(s=>s.down||s.k==='door'||s.k==='stairs');
        if(!hasExit)conflicts.push({type:'floor_no_exit',floorId:fl.id});
        for(let i=0;i<st.length;i++){
          const a=st[i],ab=WSD.boxFromCenter(a.x,a.z,a.w||1,a.d||1,0);
          if(ab.x0<-hw-0.25||ab.x1>hw+0.25||ab.z0<-hd-0.25||ab.z1>hd+0.25){
            conflicts.push({type:'floor_out_of_bounds',floorId:fl.id,name:a.n});
          }
          for(let j=i+1;j<st.length;j++){
            const b=st[j],bb=WSD.boxFromCenter(b.x,b.z,b.w||1,b.d||1,0);
            if(WSD.boxesOverlap(ab,bb,-0.08)){
              conflicts.push({type:'floor_furniture_overlap',floorId:fl.id,a:a.n,b:b.n});
            }
          }
        }
      }
      return {floorsCount,objectsCount,conflictsCount:conflicts.length,conflicts};
    }
  },

  // =========================================================================
  // CUADRÍCULA MAESTRA, MANZANAS, PARCELAS VARIABLES, SNAP Y PROYECCIÓN MODE 7
  // Regla fundamental: el mundo lógico controla coordenadas; Mode 7 solo proyecta.
  // =========================================================================
  GRID:{
    cellSize:2, // 2m x 2m configurable (equilibrio entre precisión y rendimiento)
    subCellsPerSide:4,
    subCellsPerCell:16,
    blocks:{},
    debug:{enabled:false,grid:true,parcels:true,blocks:true,footprints:true,roads:true,protected:true,coords:true},
    manual:{active:false,name:'',category:'comercial',w:6,d:5,h:4,rotation:0,color:'#38bdf8',parcelId:''},

    setCellSize(sz){
      const v=clamp(Number(sz)||2,1,8);
      this.cellSize=v;
      if(S.spatial)S.spatial.gridCellSize=v;
      return v;
    },

    subCellSize(){
      return (this.cellSize||2)/this.subCellsPerSide;
    },

    // --- Conversión bidireccional exacta Mundo Lógico <-> Celdas <-> Pantalla Mode 7 ---
    worldToCell(x,z){
      const cs=this.cellSize||2;
      return {cx:Math.floor(x/cs),cz:Math.floor(z/cs),id:`g_${Math.floor(x/cs)}_${Math.floor(z/cs)}`};
    },

    cellToWorld(cx,cz){
      const cs=this.cellSize||2;
      return {x:+(cx*cs+cs/2).toFixed(2),z:+(cz*cs+cs/2).toFixed(2),x0:cx*cs,x1:(cx+1)*cs,z0:cz*cs,z1:(cz+1)*cs};
    },

    worldToSubCell(x,z){
      const ss=this.subCellSize();
      return {sx:Math.floor(x/ss),sz:Math.floor(z/ss),id:`s_${Math.floor(x/ss)}_${Math.floor(z/ss)}`};
    },

    // Proyección exacta Mundo (x,y,z) -> Pantalla Mode 7 (sx,sy,scale), independiente de datos lógicos
    worldToScreen(x,y,z){
      if(typeof CX!=='number'||typeof CZ0!=='number'||typeof F!=='number'||typeof SW!=='number')return null;
      const zd=CZ0-z;
      if(zd<=0.8||zd>=90)return null;
      const s=F/zd;
      return {sx:SW/2+(x-CX)*s,sy:hy+(CH-(y||0))*s,scale:s,zd};
    },

    // Inversa exacta Pantalla Mode 7 (sx,sy) -> Mundo Lógico (x,z) sobre plano del terreno y=0
    screenToWorld(sx,sy){
      if(typeof CX!=='number'||typeof CZ0!=='number'||typeof F!=='number'||typeof SW!=='number'||sy<=hy+0.5)return null;
      const zd=(CH*F)/(sy-hy);
      if(zd<=0.8||zd>=140)return null;
      const z=CZ0-zd;
      const x=CX+((sx-SW/2)*zd)/F;
      return {x:+x.toFixed(2),z:+z.toFixed(2),zd:+zd.toFixed(2)};
    },

    // --- Ajuste automático (Snap) y Rotación real (0 / 90 / 180 / 270) ---
    rotatedDims(w,d,rotation){
      const rot=(((rotation||0)%360)+360)%360;
      const swap=(rot===90||rot===270);
      return {w:+(swap?d:w).toFixed(2),d:+(swap?w:d).toFixed(2),rotation:rot};
    },

    snapToGrid(x,z,w,d,rotation){
      const cs=this.cellSize||2;
      const dims=this.rotatedDims(w||6,d||5,rotation||0);
      const sx=Math.round(x/cs)*cs;
      const sz=Math.round(z/cs)*cs;
      const bounds=WSD.boxFromCenter(sx,sz,dims.w,dims.d,0);
      const cells=[];
      const c0=this.worldToCell(bounds.x0+0.01,bounds.z0+0.01);
      const c1=this.worldToCell(bounds.x1-0.01,bounds.z1-0.01);
      for(let cx=c0.cx;cx<=c1.cx;cx++){
        for(let cz=c0.cz;cz<=c1.cz;cz++)cells.push(`g_${cx}_${cz}`);
      }
      return {x:+sx.toFixed(2),z:+sz.toFixed(2),w:dims.w,d:dims.d,rotation:dims.rotation,bounds,cells};
    },

    // --- Manzanas (Blocks) y Parcelas de tamaños/formas variadas ---
    createBlock(cfg){
      const sp=WSD.ensure();
      const id=cfg.id||`blk_${sp.nextSeq++}`;
      const dist=cfg.district||WSD.districtForPoint(cfg.x,cfg.z)||'barrio';
      const blk={
        id,district:dist,name:cfg.name||`Manzana ${id}`,
        x:+cfg.x.toFixed(2),z:+cfg.z.toFixed(2),w:+cfg.w.toFixed(2),d:+cfg.d.toFixed(2),
        bounds:WSD.boxFromCenter(cfg.x,cfg.z,cfg.w,cfg.d,0),
        parcelIds:[],adjacentRoads:cfg.adjacentRoads||[]
      };
      this.blocks[id]=blk;
      sp.blocks[id]=blk;
      return {ok:true,block:blk};
    },

    createParcel(cfg){
      const sp=WSD.ensure();
      const id=cfg.id||`prc_${sp.nextSeq++}`;
      const dist=cfg.district||WSD.districtForPoint(cfg.x,cfg.z)||'barrio';
      const w=Number(cfg.w)||8,d=Number(cfg.d)||6;
      const box=WSD.boxFromCenter(cfg.x,cfg.z,w,d,0);
      const hitRoad=WSD.ROADS.some(r=>WSD.boxesOverlap(box,r,-0.05));
      const hitProt=WSD.PROTECTED.some(pr=>WSD.boxesOverlap(box,pr,-0.05));
      if(hitRoad)return {ok:false,code:'road_collision',reason:'La parcela invade una carretera.'};
      if(hitProt)return {ok:false,code:'protected_zone',reason:'La parcela invade un parque o zona protegida.'};
      const prc={
        id,blockId:cfg.blockId||'',district:dist,
        x:+cfg.x.toFixed(2),z:+cfg.z.toFixed(2),w:+w.toFixed(2),d:+d.toFixed(2),
        area:+(w*d).toFixed(1),shape:cfg.shape||(w===d?'cuadrada':'rectangular'),
        orientation:cfg.orientation||0,bounds:box,
        terrain:cfg.terrain||'urbano',zoning:cfg.zoning||'mixto',
        roadAccess:WSD.nearestRoadDist(cfg.x,cfg.z)<=36,
        status:'disponible',restricted:false,buildingId:'',custom:true
      };
      WSD.parcels[id]=prc;
      sp.customParcels[id]=prc;
      if(prc.blockId&&this.blocks[prc.blockId]&&!this.blocks[prc.blockId].parcelIds.includes(id)){
        this.blocks[prc.blockId].parcelIds.push(id);
      }
      return {ok:true,parcel:prc};
    },

    // Colocar edificio dentro de una parcela específica con snap, rotación y verificación estricta de límites de parcela
    placeOnParcel(parcelId,req){
      WSD.ensure();
      const prc=WSD.parcels[parcelId];
      if(!prc)return {ok:false,code:'parcel_not_found',reason:`Parcela ${parcelId} no existe.`};
      if(prc.status==='ocupada'||prc.buildingId)return {ok:false,code:'parcel_occupied',reason:`Parcela ${parcelId} ya está ocupada (${prc.buildingId}).`};
      if(prc.restricted||prc.status==='protegida')return {ok:false,code:'parcel_protected',reason:`Parcela ${parcelId} es zona protegida.`};

      const dims=this.rotatedDims(req.w||6,req.d||5,req.rotation||0);
      // Un edificio NO puede quedar parcialmente fuera de su parcela
      if(dims.w>prc.w+0.01||dims.d>prc.d+0.01){
        return {ok:false,code:'exceeds_parcel',reason:`El edificio (${dims.w}×${dims.d}m) excede la parcela ${parcelId} (${prc.w}×${prc.d}m).`};
      }
      const res=WSD.requestBuild(Object.assign({},req,{
        x:prc.x,z:prc.z,w:dims.w,d:dims.d,district:prc.district,autoRelocate:false
      }));
      if(!res.ok)return res;
      res.entity.rotation=dims.rotation;
      res.entity.parcelId=parcelId;
      res.entity.elevation=req.elevation||0;
      if(S.spatial&&S.spatial.customBuildings[res.id]){
        S.spatial.customBuildings[res.id].rotation=dims.rotation;
        S.spatial.customBuildings[res.id].parcelId=parcelId;
        S.spatial.customBuildings[res.id].elevation=req.elevation||0;
      }
      prc.status='ocupada';
      prc.buildingId=res.id;
      return {ok:true,id:res.id,entity:res.entity,parcel:prc};
    },

    // Inspeccionar cualquier coordenada lógica del mundo (celda + parcela + edificio + distrito)
    inspectAt(x,z){
      WSD.ensure();
      const cell=this.worldToCell(x,z);
      const dist=WSD.districtForPoint(x,z)||'exterior';
      const prc=WSD.parcelAt(x,z);
      const ent=Object.values(WSD.entities).find(e=>x>=e.bounds.x0&&x<=e.bounds.x1&&z>=e.bounds.z0&&z<=e.bounds.z1)||null;
      const road=WSD.ROADS.find(r=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)||null;
      const prot=WSD.PROTECTED.find(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1)||null;
      return {
        x:+x.toFixed(2),z:+z.toFixed(2),cell,district:dist,
        parcel:prc?{id:prc.id,status:prc.status,zoning:prc.zoning,w:prc.w,d:prc.d,blockId:prc.blockId||''}:null,
        building:ent?{id:ent.id,name:ent.name,w:ent.w,d:ent.d,h:ent.h,rotation:ent.rotation||0}:null,
        road:road?road.name:'',protectedZone:prot?prot.name:''
      };
    },

    // --- Colocación Manual con Previsualización Mode 7 ---
    startManualPlace(cfg){
      const c=cfg||{};
      this.manual={active:true,name:c.name||'Edificio Nuevo',category:c.category||'comercial',w:c.w||6,d:c.d||5,h:c.h||4.2,rotation:c.rotation||0,color:c.color||'#38bdf8'};
      this.debug.enabled=true;
      return {ok:true};
    },

    rotateManualPreview(){
      if(!this.manual.active)return 0;
      this.manual.rotation=(this.manual.rotation+90)%360;
      return this.manual.rotation;
    },

    previewManualAt(x,z){
      const snap=this.snapToGrid(x,z,this.manual.w,this.manual.d,this.manual.rotation);
      const val=WSD.validatePlacement({x:snap.x,z:snap.z,w:snap.w,d:snap.d,category:this.manual.category});
      return Object.assign(snap,{valid:val.ok,reason:val.ok?'Válido para construir':val.reason});
    },

    confirmManualAt(x,z){
      if(!this.manual.active)return {ok:false,reason:'Modo manual inactivo.'};
      const pv=this.previewManualAt(x,z);
      if(!pv.valid)return {ok:false,reason:pv.reason};
      const res=WSD.requestBuild({name:this.manual.name,category:this.manual.category,x:pv.x,z:pv.z,w:pv.w,d:pv.d,h:this.manual.h,color:this.manual.color,autoRelocate:false});
      if(res.ok){
        res.entity.rotation=pv.rotation;
        this.manual.active=false;
      }
      return res;
    },

    toggleDebug(force){
      this.debug.enabled=force!==undefined?!!force:!this.debug.enabled;
      return this.debug.enabled;
    },

    restoreSaved(){
      const sp=S.spatial;
      if(!sp)return;
      if(sp.gridCellSize)this.cellSize=sp.gridCellSize;
      if(sp.blocks)this.blocks=Object.assign({},sp.blocks);
      if(sp.customParcels){
        for(const [id,prc] of Object.entries(sp.customParcels))WSD.parcels[id]=Object.assign({},prc);
      }
      if(sp.customBuildings){
        for(const [id,cb] of Object.entries(sp.customBuildings)){
          if(WSD.entities[id]){
            if(cb.rotation)WSD.entities[id].rotation=cb.rotation;
            if(cb.parcelId)WSD.entities[id].parcelId=cb.parcelId;
          }
        }
      }
    },

    // --- Renderizado Mode 7 real de la Cuadrícula de Depuración sobre el terreno ---
    drawQuadM7(ctx,box,stroke,fill,lw){
      const p0=this.worldToScreen(box.x0,0.03,box.z0),p1=this.worldToScreen(box.x1,0.03,box.z0),
            p2=this.worldToScreen(box.x1,0.03,box.z1),p3=this.worldToScreen(box.x0,0.03,box.z1);
      if(!p0||!p1||!p2||!p3)return;
      ctx.beginPath();ctx.moveTo(p0.sx,p0.sy);ctx.lineTo(p1.sx,p1.sy);ctx.lineTo(p2.sx,p2.sy);ctx.lineTo(p3.sx,p3.sy);ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1.2;ctx.stroke()}
    },

    drawDebugOverlay(ctx){
      if(!ctx||(!this.debug.enabled&&!this.manual.active)||typeof pl==='undefined'||typeof upFloor!=='undefined'&&upFloor)return;
      ctx.save();
      const rad=28,cs=this.cellSize||2;
      const xStart=Math.floor((pl.x-rad)/cs)*cs,xEnd=Math.ceil((pl.x+rad)/cs)*cs;
      const zStart=Math.floor((pl.z-rad)/cs)*cs,zEnd=Math.ceil((pl.z+rad)/cs)*cs;
      // 1. Cuadrícula lógica proyectada con Mode 7 real
      if(this.debug.grid){
        const ss=this.subCellSize();
        ctx.strokeStyle='rgba(56,189,248,0.12)';ctx.lineWidth=1;
        for(let gx=Math.floor((pl.x-rad)/ss)*ss;gx<=Math.ceil((pl.x+rad)/ss)*ss;gx+=ss){
          const a=this.worldToScreen(gx,0.018,zStart),b=this.worldToScreen(gx,0.018,zEnd);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        for(let gz=Math.floor((pl.z-rad)/ss)*ss;gz<=Math.ceil((pl.z+rad)/ss)*ss;gz+=ss){
          const a=this.worldToScreen(xStart,0.018,gz),b=this.worldToScreen(xEnd,0.018,gz);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        ctx.strokeStyle='rgba(56,189,248,0.32)';ctx.lineWidth=1.4;
        for(let gx=xStart;gx<=xEnd;gx+=cs){
          const a=this.worldToScreen(gx,0.02,zStart),b=this.worldToScreen(gx,0.02,zEnd);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
        for(let gz=zStart;gz<=zEnd;gz+=cs){
          const a=this.worldToScreen(xStart,0.02,gz),b=this.worldToScreen(xEnd,0.02,gz);
          if(a&&b){ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke()}
        }
      }
      // 2. Parcelas cercanas
      if(this.debug.parcels){
        for(const p of Object.values(WSD.parcels)){
          if(Math.abs(p.x-pl.x)>rad+12||Math.abs(p.z-pl.z)>rad+12)continue;
          const col=p.status==='ocupada'?'rgba(251,191,36,0.55)':p.status==='protegida'?'rgba(244,63,94,0.6)':p.status==='reservada'?'rgba(56,189,248,0.65)':'rgba(52,211,153,0.45)';
          this.drawQuadM7(ctx,p.bounds,col,null,1.5);
        }
      }
      // 3. Zonas protegidas y huellas de edificios
      if(this.debug.protected){
        for(const pr of WSD.PROTECTED){
          if(pr.x1<pl.x-rad-15||pr.x0>pl.x+rad+15||pr.z1<pl.z-rad-15||pr.z0>pl.z+rad+15)continue;
          this.drawQuadM7(ctx,pr,'#22c55e','rgba(34,197,94,0.16)',2);
        }
      }
      if(this.debug.footprints){
        for(const e of Object.values(WSD.entities)){
          if(Math.abs(e.x-pl.x)>rad+10||Math.abs(e.z-pl.z)>rad+10)continue;
          this.drawQuadM7(ctx,e.bounds,'#fbbf24','rgba(251,191,36,0.12)',2);
        }
      }
      // 4. Previsualización de colocación manual
      if(this.manual.active){
        const pv=this.previewManualAt(pl.x+(pl.fx||1)*5,pl.z-3);
        this.drawQuadM7(ctx,pv.bounds,pv.valid?'#34d399':'#f43f5e',pv.valid?'rgba(52,211,153,0.32)':'rgba(244,63,94,0.35)',2.5);
      }
      // 5. Panel compacto de inspección de celda actual del jugador
      if(this.debug.coords&&typeof SW==='number'){
        const info=this.inspectAt(pl.x,pl.z);
        const sub=this.worldToSubCell(pl.x,pl.z);
        const txt=`[F3 GRID] (${info.x}, ${info.z}) · ${info.cell.id} / ${sub.id} · 16 subceldas · ${info.district}${info.parcel?` · Parcela ${info.parcel.id} [${info.parcel.status}]`:''}${info.building?` · ${info.building.name}`:''}`;
        ctx.font='700 10.5px system-ui';ctx.textAlign='center';
        const tw=ctx.measureText(txt).width+16;
        ctx.fillStyle='rgba(15,23,42,0.86)';ctx.fillRect(SW/2-tw/2,10,tw,18);
        ctx.fillStyle='#38bdf8';ctx.fillText(txt,SW/2,23);
      }
      ctx.restore();
    }
  }
};

WSD.ensure();
WSD.INT.ensure();
