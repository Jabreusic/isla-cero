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
    const st=this.districtStats();
    const rows=Object.values(st).map(d=>`<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid var(--bd)"><span><b>${esc(d.name)}</b></span><span>${d.entities} edif · ${d.available} libres · ${d.protected} prot.</span></div>`).join('');
    const html=`<div class="card"><h4><span>🗺️ World Spatial Director · Auditoría</span><span>${au.conflictsCount===0?'✅ 0 Conflictos':'⚠️ '+au.conflictsCount+' Conflictos'}</span></h4>${rows}`
      +`<div style="margin-top:6px;font-size:11px;color:var(--mut)">Total registrados: <b>${au.totalEntities}</b> edificios · <b>${au.totalParcels}</b> parcelas · <b>${au.protectedZones}</b> zonas protegidas.</div></div>`;
    show({n:'🗺️ Planificación Urbana · Isla Cero',o:()=>[['← Cerrar',()=>{closeDlg();return ''}]]},'Registro espacial centralizado de los 4 distritos, parcelas, parques y red vial.',html);
  }
};

WSD.ensure();
