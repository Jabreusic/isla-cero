// ISLA CERO — 51: Sistema geometrico obligatorio de parcelacion y propiedades
(function(){
  'use strict';
  const canvas=document.getElementById('world');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  const status=document.getElementById('status');

  const GRID=Object.freeze({
    master:2,
    sub:0.5,
    lot:10,
    road:10,
    sidewalk:2,
    buildingMargin:2,
    entrance:2,
    utility:1,
    clearance:2
  });

  const WORLD={x0:-160,x1:224,z0:-220,z1:164};
  let scale=7.2,cam={x:0,z:106.5},drag=null;
  let showGrid=true,showSubcells=false,showParcels=true,showRoads=true,showInfrastructure=true;
  const keys={};

  const roads=[
    {id:'avenida_central',name:'Avenida Central',x0:-60,x1:60,z0:95,z1:105},
    {id:'calle_norte',name:'Calle Norte',x0:-50,x1:50,z0:124,z1:132},
    {id:'calle_sur',name:'Calle Sur',x0:-50,x1:50,z0:68,z1:76},
    {id:'calle_oeste',name:'Calle Oeste',x0:-50,x1:-42,z0:68,z1:132},
    {id:'calle_este',name:'Calle Este',x0:42,x1:50,z0:68,z1:132}
  ];

  const protectedAreas=[
    {id:'cancha-sur',name:'Cancha Sur',x:-31,z:24,w:10,d:8,type:'public'},
    {id:'parque-sur',name:'Parque Sur',x:-26,z:18,w:12,d:6,type:'public'},
    {id:'plaza-civica',name:'Plaza Civica',x:-26,z:-64,w:14,d:14,type:'public'},
    {id:'explanada',name:'Explanada',x:18,z:-43,w:18,d:4,type:'public'},
    {id:'parque-costero',name:'Parque Costero',x:88,z:-78,w:4,d:16,type:'public'},
    {id:'piscina-hotel',name:'Piscina Hotel',x:52,z:-96,w:7,d:5,type:'public'},
    {id:'malecon',name:'Malecon',x:96,z:-76,w:2,d:72,type:'public'},
    {id:'patio-grua',name:'Patio Grua',x:98,z:-6,w:12,d:52,type:'industrial'}
  ];

  function alignedToSubgrid(value){
    return Math.abs(value/GRID.sub-Math.round(value/GRID.sub))<1e-8;
  }
  function alignedToMaster(value){
    return Math.abs(value/GRID.master-Math.round(value/GRID.master))<1e-8;
  }
  function boxFromCenter(item){
    return{x0:item.x-item.w/2,x1:item.x+item.w/2,z0:item.z-item.d/2,z1:item.z+item.d/2};
  }
  function boxFromLot(lot){return boxFromCenter(lot)}
  function overlap(a,b){
    return a.x0<b.x1&&a.x1>b.x0&&a.z0<b.z1&&a.z1>b.z0;
  }
  function expanded(box,amount){
    return{x0:box.x0-amount,x1:box.x1+amount,z0:box.z0-amount,z1:box.z1+amount};
  }
  function sidewalkNetwork(){
    const result=[];
    for(const road of roads){
      const horizontal=(road.x1-road.x0)>(road.z1-road.z0);
      if(horizontal){
        result.push(
          {id:`${road.id}_side_n`,roadId:road.id,side:'south',x0:road.x0,x1:road.x1,z0:road.z1,z1:road.z1+GRID.sidewalk},
          {id:`${road.id}_side_s`,roadId:road.id,side:'north',x0:road.x0,x1:road.x1,z0:road.z0-GRID.sidewalk,z1:road.z0}
        );
      }else{
        result.push(
          {id:`${road.id}_side_e`,roadId:road.id,side:'west',x0:road.x1,x1:road.x1+GRID.sidewalk,z0:road.z0,z1:road.z1},
          {id:`${road.id}_side_w`,roadId:road.id,side:'east',x0:road.x0-GRID.sidewalk,x1:road.x0,z0:road.z0,z1:road.z1}
        );
      }
    }
    return result;
  }
  function protectedBox(item){
    return{x0:item.x-item.w/2,x1:item.x+item.w/2,z0:item.z-item.d/2,z1:item.z+item.d/2};
  }
  function routeFor(building,sidewalk,side){
    const buildingBox=boxFromCenter(building);
    if(side==='south')return{x0:building.x-GRID.entrance/2,x1:building.x+GRID.entrance/2,z0:sidewalk.z1,z1:buildingBox.z0};
    if(side==='north')return{x0:building.x-GRID.entrance/2,x1:building.x+GRID.entrance/2,z0:buildingBox.z1,z1:sidewalk.z0};
    if(side==='west')return{x0:sidewalk.x1,x1:buildingBox.x0,z0:building.z-GRID.entrance/2,z1:building.z+GRID.entrance/2};
    return{x0:buildingBox.x1,x1:sidewalk.x0,z0:building.z-GRID.entrance/2,z1:building.z+GRID.entrance/2};
  }
  function entranceFor(lot,building){
    const lotBox=boxFromLot(lot),buildingBox=boxFromCenter(building);
    const candidates=[];
    for(const sidewalk of sidewalkNetwork()){
      const side=sidewalk.side;
      const horizontal=side==='north'||side==='south';
      const span=horizontal
        ?Math.min(lotBox.x1,sidewalk.x1)-Math.max(lotBox.x0,sidewalk.x0)
        :Math.min(lotBox.z1,sidewalk.z1)-Math.max(lotBox.z0,sidewalk.z0);
      if(span<GRID.entrance)continue;
      let gap;
      if(side==='south')gap=buildingBox.z0-sidewalk.z1;
      else if(side==='north')gap=sidewalk.z0-buildingBox.z1;
      else if(side==='west')gap=buildingBox.x0-sidewalk.x1;
      else gap=sidewalk.x0-buildingBox.x1;
      if(gap<GRID.buildingMargin-1e-8||gap>8)continue;
      const access=routeFor(building,sidewalk,side);
      if(access.x0<lotBox.x0-1e-8||access.x1>lotBox.x1+1e-8||
         access.z0<lotBox.z0-1e-8||access.z1>lotBox.z1+1e-8)continue;
      const pathHitsRoad=roads.some(road=>overlap(access,road));
      if(pathHitsRoad)continue;
      candidates.push({sidewalk,side,gap,access});
    }
    candidates.sort((a,b)=>a.gap-b.gap||a.sidewalk.id.localeCompare(b.sidewalk.id));
    if(!candidates.length)return null;
    const chosen=candidates[0],side=chosen.side;
    const x=side==='east'?buildingBox.x1:side==='west'?buildingBox.x0:building.x;
    const z=side==='south'?buildingBox.z0:side==='north'?buildingBox.z1:building.z;
    return{
      side,w:GRID.entrance,d:0.5,x,z,
      frontageId:chosen.sidewalk.id,
      access:chosen.access
    };
  }
  function utilityFor(building,entrySide,lot){
    const b=boxFromCenter(building),lotBox=boxFromLot(lot);
    const sides=entrySide==='north'||entrySide==='south'?['west','east']:['north','south'];
    for(const side of sides){
      let bounds,clearanceBounds;
      if(side==='west'){
        bounds={x0:b.x0-GRID.utility,x1:b.x0,z0:building.z-GRID.utility/2,z1:building.z+GRID.utility/2};
        clearanceBounds={x0:bounds.x0-GRID.clearance,x1:bounds.x0,z0:building.z-GRID.utility/2,z1:building.z+GRID.utility/2};
      }else if(side==='east'){
        bounds={x0:b.x1,x1:b.x1+GRID.utility,z0:building.z-GRID.utility/2,z1:building.z+GRID.utility/2};
        clearanceBounds={x0:bounds.x1,x1:bounds.x1+GRID.clearance,z0:building.z-GRID.utility/2,z1:building.z+GRID.utility/2};
      }else if(side==='south'){
        bounds={x0:building.x-GRID.utility/2,x1:building.x+GRID.utility/2,z0:b.z0-GRID.utility,z1:b.z0};
        clearanceBounds={x0:building.x-GRID.utility/2,x1:building.x+GRID.utility/2,z0:bounds.z0-GRID.clearance,z1:bounds.z0};
      }else{
        bounds={x0:building.x-GRID.utility/2,x1:building.x+GRID.utility/2,z0:b.z1,z1:b.z1+GRID.utility};
        clearanceBounds={x0:building.x-GRID.utility/2,x1:building.x+GRID.utility/2,z0:bounds.z1,z1:bounds.z1+GRID.clearance};
      }
      if(bounds.x0>=lotBox.x0&&bounds.x1<=lotBox.x1&&bounds.z0>=lotBox.z0&&bounds.z1<=lotBox.z1&&
         clearanceBounds.x0>=lotBox.x0&&clearanceBounds.x1<=lotBox.x1&&
         clearanceBounds.z0>=lotBox.z0&&clearanceBounds.z1<=lotBox.z1){
        return{
          x:(bounds.x0+bounds.x1)/2,z:(bounds.z0+bounds.z1)/2,
          w:GRID.utility,d:GRID.utility,side,bounds,clearanceBounds
        };
      }
    }
    return null;
  }
  function cellsForBounds(bounds){
    const cells=[];
    const size=GRID.sub;
    const ix0=Math.floor(bounds.x0/size),ix1=Math.ceil(bounds.x1/size-1e-8);
    const iz0=Math.floor(bounds.z0/size),iz1=Math.ceil(bounds.z1/size-1e-8);
    for(let ix=ix0;ix<ix1;ix++){
      for(let iz=iz0;iz<iz1;iz++)cells.push(`sub_${ix}_${iz}`);
    }
    return cells;
  }
  function featureBoxes(property){
    const boxes=[{kind:'building',bounds:boxFromCenter(property.building)}];
    if(property.access)boxes.push({kind:'access',bounds:property.access.bounds});
    if(property.utility){
      boxes.push({kind:'utility',bounds:property.utility.bounds});
      boxes.push({kind:'utility_clearance',bounds:property.utility.clearanceBounds});
    }
    return boxes;
  }
  function validateProperty(property){
    const failures=[];
    const lotBox=boxFromLot(property.lot);
    const buildingBox=boxFromCenter(property.building);
    const lotValues=[lotBox.x0,lotBox.x1,lotBox.z0,lotBox.z1];
    const buildingValues=[buildingBox.x0,buildingBox.x1,buildingBox.z0,buildingBox.z1];
    const dimensions=[property.lot.w,property.lot.d,property.building.w,property.building.d];
    if([...lotValues,...buildingValues,...dimensions].some(value=>!Number.isFinite(value))||
       dimensions.some(value=>value<=0))failures.push('Coordenadas o dimensiones no validas');
    if(lotValues.some(value=>!alignedToSubgrid(value)))failures.push('Limites de parcela fuera de la subcuadricula de 0.5 m');
    if(buildingValues.some(value=>!alignedToSubgrid(value)))failures.push('Huella del edificio fuera de la subcuadricula de 0.5 m');
    if(!alignedToSubgrid(property.lot.x)||!alignedToSubgrid(property.lot.z)||
       !alignedToSubgrid(property.building.x)||!alignedToSubgrid(property.building.z))failures.push('Anclaje fuera de la subcuadricula de 0.5 m');
    if(!alignedToSubgrid(property.lot.w)||!alignedToSubgrid(property.lot.d)||
       !alignedToSubgrid(property.building.w)||!alignedToSubgrid(property.building.d)||
       !alignedToMaster(property.building.w)||
       !alignedToMaster(property.building.d))failures.push('Dimensiones incompatibles con la cuadrilla maestra/subcuadricula');
    if(buildingBox.x0<lotBox.x0||buildingBox.x1>lotBox.x1||buildingBox.z0<lotBox.z0||buildingBox.z1>lotBox.z1)failures.push('Huella invade limites del lote');
    if(buildingBox.x0-lotBox.x0<GRID.buildingMargin-1e-8||
       lotBox.x1-buildingBox.x1<GRID.buildingMargin-1e-8||
       buildingBox.z0-lotBox.z0<GRID.buildingMargin-1e-8||
       lotBox.z1-buildingBox.z1<GRID.buildingMargin-1e-8)failures.push('Edificio sin margen minimo de 2 m');
    if(roads.some(road=>overlap(lotBox,road)))failures.push('Parcela invade calzada');
    if(sidewalkNetwork().some(sidewalk=>overlap(lotBox,sidewalk)))failures.push('Parcela invade acera');
    if(protectedAreas.some(area=>overlap(lotBox,protectedBox(area))))failures.push('Parcela invade suelo protegido');
    if(roads.some(road=>overlap(buildingBox,road)))failures.push('Edificio invade calzada');
    if(sidewalkNetwork().some(sidewalk=>overlap(buildingBox,sidewalk)))failures.push('Edificio invade acera');
    if(protectedAreas.some(area=>overlap(buildingBox,protectedBox(area))))failures.push('Edificio invade espacio protegido');
    if(!property.entrance)failures.push('No existe una fachada orientada hacia una acera alcanzable');
    if(property.entrance){
      const edge=property.entrance.side==='north'?buildingBox.z1
        :property.entrance.side==='south'?buildingBox.z0
        :property.entrance.side==='east'?buildingBox.x1:buildingBox.x0;
      const doorEdge=property.entrance.side==='north'||property.entrance.side==='south'
        ?property.entrance.z:property.entrance.x;
      if(Math.abs(edge-doorEdge)>1e-8)failures.push('La puerta no esta anclada a la fachada');
      if(Math.abs(property.entrance.w-GRID.entrance)>1e-8)failures.push('Ancho de entrada incompatible con la cuadrilla');
      if(!property.access)failures.push('No existe ruta peatonal desde la puerta');
    }
    if(property.access){
      const path=property.access.bounds;
      if(path.x0<lotBox.x0-1e-8||path.x1>lotBox.x1+1e-8||
         path.z0<lotBox.z0-1e-8||path.z1>lotBox.z1+1e-8)failures.push('La ruta sale de su parcela antes de llegar a la acera');
      if(roads.some(road=>overlap(path,road)))failures.push('La ruta peatonal cruza una calzada');
      if(protectedAreas.some(area=>overlap(path,protectedBox(area))))failures.push('La ruta peatonal atraviesa espacio protegido');
      const sidewalk=sidewalkNetwork().find(item=>item.id===property.entrance.frontageId);
      const side=property.entrance.side,door=property.entrance;
      const connected=sidewalk&&(
        side==='south'&&Math.abs(path.z0-sidewalk.z1)<1e-8&&Math.abs(path.z1-buildingBox.z0)<1e-8&&
          Math.abs(path.x0-(door.x-GRID.entrance/2))<1e-8&&Math.abs(path.x1-(door.x+GRID.entrance/2))<1e-8&&
          path.x0>=sidewalk.x0&&path.x1<=sidewalk.x1||
        side==='north'&&Math.abs(path.z1-sidewalk.z0)<1e-8&&Math.abs(path.z0-buildingBox.z1)<1e-8&&
          Math.abs(path.x0-(door.x-GRID.entrance/2))<1e-8&&Math.abs(path.x1-(door.x+GRID.entrance/2))<1e-8&&
          path.x0>=sidewalk.x0&&path.x1<=sidewalk.x1||
        side==='west'&&Math.abs(path.x0-sidewalk.x1)<1e-8&&Math.abs(path.x1-buildingBox.x0)<1e-8&&
          Math.abs(path.z0-(door.z-GRID.entrance/2))<1e-8&&Math.abs(path.z1-(door.z+GRID.entrance/2))<1e-8&&
          path.z0>=sidewalk.z0&&path.z1<=sidewalk.z1||
        side==='east'&&Math.abs(path.x1-sidewalk.x0)<1e-8&&Math.abs(path.x0-buildingBox.x1)<1e-8&&
          Math.abs(path.z0-(door.z-GRID.entrance/2))<1e-8&&Math.abs(path.z1-(door.z+GRID.entrance/2))<1e-8&&
          path.z0>=sidewalk.z0&&path.z1<=sidewalk.z1
      );
      if(!connected)failures.push('La ruta no conecta continuamente la puerta con la acera asignada');
    }
    if(!property.utility)failures.push('No cabe contador exterior anclado y espacio de mantenimiento');
    if(property.utility){
      const utility=property.utility.bounds,clearance=property.utility.clearanceBounds;
      const utilityEdges=[utility.x0,utility.x1,utility.z0,utility.z1,
        clearance.x0,clearance.x1,clearance.z0,clearance.z1];
      if(utilityEdges.some(value=>!alignedToSubgrid(value)))failures.push('Contador o mantenimiento fuera de la subcuadricula de 0.5 m');
      const wallAttached=property.utility.side==='west'&&Math.abs(utility.x1-buildingBox.x0)<1e-8||
        property.utility.side==='east'&&Math.abs(utility.x0-buildingBox.x1)<1e-8||
        property.utility.side==='south'&&Math.abs(utility.z1-buildingBox.z0)<1e-8||
        property.utility.side==='north'&&Math.abs(utility.z0-buildingBox.z1)<1e-8;
      const utilitySize=Math.abs(utility.x1-utility.x0-GRID.utility)<1e-8&&
        Math.abs(utility.z1-utility.z0-GRID.utility)<1e-8;
      const clearanceConnected=property.utility.side==='west'&&Math.abs(clearance.x1-utility.x0)<1e-8||
        property.utility.side==='east'&&Math.abs(clearance.x0-utility.x1)<1e-8||
        property.utility.side==='south'&&Math.abs(clearance.z1-utility.z0)<1e-8||
        property.utility.side==='north'&&Math.abs(clearance.z0-utility.z1)<1e-8;
      if(!utilitySize)failures.push('El contador no ocupa exactamente 1 x 1 m');
      if(!wallAttached||overlap(utility,buildingBox))failures.push('El contador no esta unido a una pared exterior');
      if(!clearanceConnected)failures.push('El espacio de mantenimiento no esta unido al contador');
      for(const bounds of[utility,clearance]){
        if(bounds.x0<lotBox.x0-1e-8||bounds.x1>lotBox.x1+1e-8||
           bounds.z0<lotBox.z0-1e-8||bounds.z1>lotBox.z1+1e-8)failures.push('Contador o mantenimiento sale de su parcela');
        if(roads.some(road=>overlap(bounds,road))||sidewalkNetwork().some(sidewalk=>overlap(bounds,sidewalk)))failures.push('Contador o mantenimiento invade espacio publico');
        if(property.access&&overlap(bounds,property.access.bounds))failures.push('Contador o mantenimiento bloquea la entrada');
      }
    }
    for(const other of properties){
      const otherLot=boxFromLot(other.lot);
      if(overlap(lotBox,otherLot))failures.push(`Solapa la parcela ${other.lot.id}`);
      for(const own of featureBoxes(property)){
        for(const theirs of featureBoxes(other)){
          if(overlap(own.bounds,theirs.bounds))failures.push(`${own.kind} invade ${theirs.kind} de ${other.id}`);
        }
      }
    }
    const occupied=featureBoxes(property);
    for(const own of occupied){
      own.occupiedCells=cellsForBounds(own.bounds);
    }
    const cells=occupied.flatMap(item=>item.occupiedCells);
    if(new Set(cells).size!==cells.length)failures.push('Dos elementos de la misma propiedad reservan la misma subcelda');
    property.occupiedCells=cells;
    return{valid:failures.length===0,failures};
  }

  const properties=[];
  const attemptedProperties=[];
  function createProperty(config){
    const lot={
      id:config.lotId||`lot-${attemptedProperties.length+1}`,
      x:config.lotX,z:config.lotZ,w:config.lotW||10,d:config.lotD||10,
      category:config.category
    };
    const building={
      x:lot.x+(config.offsetX||0),z:lot.z+(config.offsetZ||0),
      w:config.buildingW||lot.w-GRID.buildingMargin*2,
      d:config.buildingD||lot.d-GRID.buildingMargin*2,
      category:config.category,name:config.name,color:config.color
    };
    const entrance=entranceFor(lot,building);
    if(entrance){
      entrance.access={
        bounds:entrance.access,
        x:(entrance.access.x0+entrance.access.x1)/2,
        z:(entrance.access.z0+entrance.access.z1)/2,
        w:entrance.access.x1-entrance.access.x0,
        d:entrance.access.z1-entrance.access.z0,
        sidewalkId:entrance.frontageId
      };
    }
    const utility=entrance?utilityFor(building,entrance.side,lot):null;
    const property={
      id:config.id,name:config.name,lot,building,
      entrance:entrance?Object.assign({},entrance,{access:undefined}):null,
      utility,
      access:entrance?entrance.access:null
    };
    const result=validateProperty(property);
    attemptedProperties.push(property);
    if(!result.valid){
      property.placementErrors=result.failures;
      return property;
    }
    properties.push(property);
    return property;
  }

  function buildTestZone(){
    let home=1,business=1;
    for(const x of[-35,-25,-15,-5,5,15,25,35]){
      createProperty({
        id:`house-${String(home).padStart(2,'0')}`,
        name:`Vivienda ${home++}`,
        lotId:`LOT-H-${x}`,lotX:x,lotZ:112,lotW:10,lotD:10,
        buildingW:4,buildingD:4,offsetX:x===-35?-1:x===35?1:0,
        category:'house',color:'#4fb8a8'
      });
    }
    for(const x of[-32,-17,17,32]){
      createProperty({
        id:`business-${String(business).padStart(2,'0')}`,
        name:`Negocio ${business++}`,
        lotId:`LOT-B-${x}`,lotX:x,lotZ:88,lotW:14,lotD:10,
        buildingW:8,buildingD:4,category:'business',color:'#e0a23a'
      });
    }
    createProperty({
      id:'public-01',name:'Edificio Publico',
      lotId:'LOT-P-0',lotX:0,lotZ:87,lotW:20,lotD:12,
      buildingW:8,buildingD:8,category:'public',color:'#64748b'
    });
  }

  buildTestZone();

  function audit(){
    const invalid=attemptedProperties.filter(p=>p.placementErrors&&p.placementErrors.length);
    const houses=attemptedProperties.filter(p=>p.lot.category==='house'&&!p.placementErrors).length;
    const businesses=attemptedProperties.filter(p=>p.lot.category==='business'&&!p.placementErrors).length;
    const publicCount=attemptedProperties.filter(p=>p.lot.category==='public'&&!p.placementErrors).length;
    return{
      valid:invalid.length===0&&houses===8&&businesses===4&&publicCount===1,
      invalid:invalid.length,
      houses,businesses,publicCount,total:attemptedProperties.length,
      details:invalid.map(p=>({
        id:p.id,parcelId:p.lot.id,
        parcel:{x:p.lot.x,z:p.lot.z,w:p.lot.w,d:p.lot.d},
        footprint:{x:p.building.x,z:p.building.z,w:p.building.w,d:p.building.d},
        cells:p.occupiedCells||[],errors:p.placementErrors
      })),
      properties:properties.map(p=>({
        id:p.id,parcelId:p.lot.id,entrySide:p.entrance.side,
        sidewalkId:p.entrance.frontageId,utilityWall:p.utility.side,
        occupiedSubcells:p.occupiedCells.length
      }))
    };
  }

  function worldToScreen(x,z){return{x:innerWidth/2+(x-cam.x)*scale,y:innerHeight/2+(cam.z-z)*scale}}

  function draw(){
    ctx.fillStyle='#eadbb6';ctx.fillRect(0,0,innerWidth,innerHeight);

    if(showRoads){
      for(const sidewalk of sidewalkNetwork()){
        const a=worldToScreen(sidewalk.x0,sidewalk.z1),c=worldToScreen(sidewalk.x1,sidewalk.z0);
        ctx.fillStyle='#b9b09b';
        ctx.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);
      }
      for(const r of roads){
        const a=worldToScreen(r.x0,r.z1),b=worldToScreen(r.x1,r.z1),c=worldToScreen(r.x1,r.z0);
        ctx.fillStyle='#34404a';
        ctx.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);
      }
    }

    if(showParcels){
      for(const p of properties){
        const bounds=boxFromLot(p.lot),a=worldToScreen(bounds.x0,bounds.z1),c=worldToScreen(bounds.x1,bounds.z0);
        const fill=p.lot.category==='house'?'rgba(79,184,168,.17)'
          :p.lot.category==='business'?'rgba(224,162,58,.17)':'rgba(100,116,139,.2)';
        ctx.fillStyle=fill;ctx.fillRect(a.x,a.y,c.x-a.x,c.y-a.y);
        ctx.strokeStyle='#475569';ctx.lineWidth=Math.max(1,scale*.06);
        ctx.strokeRect(a.x,a.y,c.x-a.x,c.y-a.y);
      }
      ctx.strokeStyle='rgba(78,92,74,.26)';
      ctx.lineWidth=Math.max(.5,scale*.08);
      for(let x=-44;x<=44;x+=10){
        const a=worldToScreen(x,64),b=worldToScreen(x,136);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=64;z<=136;z+=10){
        const a=worldToScreen(-44,z),b=worldToScreen(44,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    if(showGrid){
      ctx.strokeStyle='rgba(70,84,68,.22)';
      ctx.lineWidth=Math.max(.35,scale*.04);
      for(let x=-44;x<=44;x+=GRID.master){
        const a=worldToScreen(x,64),b=worldToScreen(x,136);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=64;z<=136;z+=GRID.master){
        const a=worldToScreen(-44,z),b=worldToScreen(44,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    if(showSubcells){
      ctx.strokeStyle='rgba(70,84,68,.12)';
      ctx.lineWidth=.5;
      for(let x=-44;x<=44;x+=GRID.sub){
        const a=worldToScreen(x,64),b=worldToScreen(x,136);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      for(let z=64;z<=136;z+=GRID.sub){
        const a=worldToScreen(-44,z),b=worldToScreen(44,z);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
    }

    for(const p of properties){
      const access=p.access.bounds;
      const pathA=worldToScreen(access.x0,access.z1),pathC=worldToScreen(access.x1,access.z0);
      ctx.fillStyle='rgba(255,247,196,.42)';
      ctx.fillRect(pathA.x,pathA.y,pathC.x-pathA.x,pathC.y-pathA.y);
      ctx.strokeStyle='rgba(120,98,54,.85)';
      ctx.lineWidth=Math.max(1,scale*.06);
      ctx.strokeRect(pathA.x,pathA.y,pathC.x-pathA.x,pathC.y-pathA.y);

      const a=worldToScreen(p.building.x-p.building.w/2,p.building.z+p.building.d/2);
      const c=worldToScreen(p.building.x+p.building.w/2,p.building.z-p.building.d/2);
      ctx.fillStyle=p.building.color;ctx.fillRect(a.x,c.y,c.x-a.x,a.y-c.y);
      ctx.strokeStyle='#172033';ctx.lineWidth=Math.max(1,scale*.08);
      ctx.strokeRect(a.x,c.y,c.x-a.x,a.y-c.y);

      const entrance=p.entrance;
      if(entrance&&showInfrastructure){
        const eastWest=entrance.side==='east'||entrance.side==='west';
        const ea=worldToScreen(eastWest?entrance.x-.25:entrance.x-entrance.w/2,
          eastWest?entrance.z+entrance.w/2:entrance.z+.25);
        const ec=worldToScreen(eastWest?entrance.x+.25:entrance.x+entrance.w/2,
          eastWest?entrance.z-entrance.w/2:entrance.z-.25);
        ctx.fillStyle='#fff4bd';ctx.fillRect(ea.x,ec.y,ec.x-ea.x,ea.y-ec.y);
        ctx.strokeStyle='#5d4a32';ctx.strokeRect(ea.x,ec.y,ec.x-ea.x,ea.y-ec.y);

        const utility=p.utility.bounds;
        const ua=worldToScreen(utility.x0,utility.z1),uc=worldToScreen(utility.x1,utility.z0);
        ctx.fillStyle='#159aa8';
        ctx.fillRect(ua.x,uc.y,uc.x-ua.x,ua.y-uc.y);
        ctx.strokeStyle='#083b43';ctx.strokeRect(ua.x,uc.y,uc.x-ua.x,ua.y-uc.y);
        const clearance=p.utility.clearanceBounds,ca=worldToScreen(clearance.x0,clearance.z1),cc=worldToScreen(clearance.x1,clearance.z0);
        ctx.strokeStyle='rgba(8,59,67,.7)';ctx.setLineDash([Math.max(2,scale*.15),Math.max(2,scale*.15)]);
        ctx.strokeRect(ca.x,cc.y,cc.x-ca.x,ca.y-cc.y);ctx.setLineDash([]);
      }
    }

    const a=audit();
    status.textContent=`Viviendas ${a.houses}/8 · Negocios ${a.businesses}/4 · Publicos ${a.publicCount}/1 · ${a.valid?'VALIDADO':'FALLOS '+a.invalid}`;
  }

  function resize(){
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.floor(innerWidth*dpr);canvas.height=Math.floor(innerHeight*dpr);
    canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  addEventListener('resize',()=>{resize();draw()});
  canvas.addEventListener('mousedown',e=>{drag={x:e.clientX,y:e.clientY,cx:cam.x,cz:cam.z}});
  addEventListener('mousemove',e=>{if(!drag)return;cam.x=drag.cx-(e.clientX-drag.x)/scale;cam.z=drag.cz+(e.clientY-drag.y)/scale});
  addEventListener('mouseup',()=>{drag=null});
  canvas.addEventListener('wheel',e=>{e.preventDefault();scale=Math.max(.5,Math.min(7,scale*(e.deltaY<0?1.12:.89)))},{passive:false});
  addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
  addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

  document.getElementById('grid').onclick=e=>{showGrid=!showGrid;e.currentTarget.classList.toggle('active',showGrid)};
  document.getElementById('subcells').onclick=e=>{showSubcells=!showSubcells;e.currentTarget.classList.toggle('active',showSubcells)};
  document.getElementById('parcels').onclick=e=>{showParcels=!showParcels;e.currentTarget.classList.toggle('active',showParcels)};
  document.getElementById('roads').onclick=e=>{showRoads=!showRoads;e.currentTarget.classList.toggle('active',showRoads)};
  document.getElementById('infrastructure').onclick=e=>{showInfrastructure=!showInfrastructure;e.currentTarget.classList.toggle('active',showInfrastructure)};
  document.getElementById('center').onclick=()=>{cam={x:0,z:106.5};scale=7.2};
  document.getElementById('audit').onclick=()=>{
    const report=audit();
    const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download='isla-cero-grid-audit.json';a.click();
    URL.revokeObjectURL(url);
  };

  function loop(){
    let dx=0,dz=0;
    if(keys.w||keys.arrowup)dz+=1;if(keys.s||keys.arrowdown)dz-=1;
    if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;
    if(dx||dz){cam.x+=dx*.6/scale;cam.z+=dz*.6/scale}
    draw();requestAnimationFrame(loop);
  }
  window.propertyGridSystem={
    GRID,audit,createProperty,validateProperty,properties,attemptedProperties,
    getProtected:()=>protectedAreas,getRoads:()=>roads,getSidewalks:sidewalkNetwork
  };
  resize();draw();requestAnimationFrame(loop);
})();
