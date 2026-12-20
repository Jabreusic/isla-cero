export function interiorWallSections(floor){
  const cx=floor.cx||0,cz=floor.cz||0,hw=floor.w/2,hd=floor.d/2;
  const side=floor.entrySide||'north';
  const doorway=Math.min(Math.max(.8,floor.dw||1.8),
    (side==='north'||side==='south'?floor.w:floor.d)-.4);
  const walls=[];
  for(const [edge,at] of [
    ['north',cz+hd],['south',cz-hd],['east',cx+hw],['west',cx-hw]
  ]){
    const horizontal=edge==='north'||edge==='south';
    const span=horizontal?floor.w:floor.d;
    if(edge!==side){
      walls.push(horizontal
        ?{side:edge,x:cx,y:1.3,z:at,w:span,h:2.6,d:.13}
        :{side:edge,x:at,y:1.3,z:cz,w:.13,h:2.6,d:span});
      continue;
    }
    const segment=(span-doorway)/2;
    for(const sign of [-1,1])walls.push(horizontal
      ?{side:edge,x:cx+sign*(doorway+segment)/2,y:1.3,z:at,w:segment,h:2.6,d:.13}
      :{side:edge,x:at,y:1.3,z:cz+sign*(doorway+segment)/2,w:.13,h:2.6,d:segment});
    walls.push(horizontal
      ?{side:edge,x:cx,y:2.38,z:at,w:doorway,h:.44,d:.13}
      :{side:edge,x:at,y:2.38,z:cz,w:.13,h:.44,d:doorway});
  }
  return walls;
}

export function interiorWallOpacity(side,camera,room,minimumOpacity=.16){
  const dx=Number(camera.x)-Number(room.cx||0);
  const dz=Number(camera.z)-Number(room.cz||0);
  const length=Math.hypot(dx,dz);
  if(length<1e-6)return 1;
  const projection=side==='north'?dz/length
    :side==='south'?-dz/length
      :side==='east'?dx/length
        :side==='west'?-dx/length:0;
  if(projection<=.2)return 1;
  const t=Math.max(0,Math.min(1,(projection-.2)/.5));
  const eased=t*t*(3-2*t);
  return 1-(1-minimumOpacity)*eased;
}

export function cameraFacingExteriorSide(camera,center,rotationY=0){
  const dx=Number(camera.x)-Number(center.x);
  const dz=Number(camera.z)-Number(center.z);
  if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Number.isFinite(rotationY))
    throw new TypeError('La cámara, el edificio y su rotación deben ser válidos.');
  if(Math.hypot(dx,dz)<1e-6)return null;
  const cosine=Math.cos(rotationY),sine=Math.sin(rotationY);
  const localX=dx*cosine-dz*sine;
  const localZ=dx*sine+dz*cosine;
  return Math.abs(localX)>Math.abs(localZ)
    ?localX>0?'east':'west'
    :localZ>0?'north':'south';
}

export function exteriorWallMaterialIndex(side){
  return({east:0,west:1,north:4,south:5})[side]??-1;
}

export function exteriorFacadeOpacities(camera,center,rotationY=0){
  const dx=Number(camera.x)-Number(center.x),dz=Number(camera.z)-Number(center.z);
  if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Number.isFinite(rotationY))
    throw new TypeError('La cámara, el edificio y su rotación deben ser válidos.');
  const cosine=Math.cos(rotationY),sine=Math.sin(rotationY);
  const localCamera={x:dx*cosine-dz*sine,z:dx*sine+dz*cosine};
  const origin={cx:0,cz:0};
  return Object.fromEntries(['north','south','east','west'].map(side=>
    [side,interiorWallOpacity(side,localCamera,origin,.02)]));
}

export function exteriorFacadeAttachmentSide(position,size,bounds){
  const candidates=[];
  if(size.z<bounds.z*.24){
    candidates.push(['north',Math.abs(position.z-bounds.z/2)/bounds.z]);
    candidates.push(['south',Math.abs(position.z+bounds.z/2)/bounds.z]);
  }
  if(size.x<bounds.x*.24){
    candidates.push(['east',Math.abs(position.x-bounds.x/2)/bounds.x]);
    candidates.push(['west',Math.abs(position.x+bounds.x/2)/bounds.x]);
  }
  candidates.sort((a,b)=>a[1]-b[1]);
  return candidates[0]&&candidates[0][1]<.18?candidates[0][0]:null;
}

export function buildingEntryWallSections({center,size,openingWidth,openingHeight,openingCenterX=center.x}){
  const width=Math.min(Math.max(.8,openingWidth),size.x-.2);
  const bottom=center.y-size.y/2,top=center.y+size.y/2;
  const openingTop=Math.min(top,bottom+openingHeight);
  const openingX=Math.max(center.x-size.x/2+width/2,
    Math.min(center.x+size.x/2-width/2,openingCenterX));
  const leftWidth=openingX-width/2-(center.x-size.x/2);
  const rightWidth=center.x+size.x/2-(openingX+width/2);
  const sections=[
    {x:center.x-size.x/2+leftWidth/2,y:center.y,z:center.z,w:leftWidth,h:size.y,d:size.z},
    {x:openingX+width/2+rightWidth/2,y:center.y,z:center.z,w:rightWidth,h:size.y,d:size.z}
  ].filter(section=>section.w>.001);
  if(top>openingTop)sections.push({
    x:openingX,y:(top+openingTop)/2,z:center.z,
    w:width,h:top-openingTop,d:size.z
  });
  return sections;
}

export function buildingLocalFootprint(width,depth,rotationY=0){
  return Math.abs(Math.sin(rotationY))>Math.abs(Math.cos(rotationY))
    ?{w:depth,d:width}:{w:width,d:depth};
}

export function insideGroundFloorStructure(frame){
  return !!(frame.insideRoom&&!frame.upperFloor&&frame.insideBuildingFootprint);
}

export function storefrontGlassOpacity(nearEntrance,insideStructure){
  return insideStructure?.08:nearEntrance?.2:.94;
}

export function shouldShowInteriorPerimeter(frame,visibleBuilding){
  return !!frame.upperFloor||insideGroundFloorStructure(frame)||!visibleBuilding;
}

export function buildingShellWallSections({center,size,openingWidth=0,openingHeight=0,
  openingCenterX=center.x,thickness=.14}){
  const t=Math.min(thickness,size.x/4,size.z/4);
  const front={x:center.x,y:center.y,z:center.z+size.z/2-t/2,
    w:size.x,h:size.y,d:t,side:'north'};
  const sections=openingWidth>0
    ?buildingEntryWallSections({center:front,
      size:{x:front.w,y:front.h,z:front.d},openingWidth,
      openingHeight,openingCenterX}).map(section=>({...section,side:'north'}))
    :[front];
  return sections.concat([
    {side:'south',x:center.x,y:center.y,z:center.z-size.z/2+t/2,w:size.x,h:size.y,d:t},
    {side:'west',x:center.x-size.x/2+t/2,y:center.y,z:center.z,w:t,h:size.y,d:size.z-2*t},
    {side:'east',x:center.x+size.x/2-t/2,y:center.y,z:center.z,w:t,h:size.y,d:size.z-2*t}
  ]);
}

export const THREE_SPATIAL_UNITS=Object.freeze({
  metersPerWorldUnit:1,
  playerHeight:1.70,
  doorHeight:2.10,
  wallHeight:2.60,
  ceilingHeight:2.55,
  counterHeight:.92,
  tableHeight:.75,
  bedHeight:.55,
  fridgeHeight:1.72,
  freezerHeight:.95,
  stoveHeight:.92,
  toiletHeight:.82,
  sofaHeight:.72
});

export const INTERIOR_OBJECT_DIMENSIONS=Object.freeze({
  door:{width:.95,height:THREE_SPATIAL_UNITS.doorHeight,depth:.12},
  stairs:{width:.18,height:THREE_SPATIAL_UNITS.wallHeight,depth:.18},
  fridge:{width:.9,height:THREE_SPATIAL_UNITS.fridgeHeight,depth:.8},
  stove:{width:.9,height:THREE_SPATIAL_UNITS.stoveHeight,depth:.75},
  counter:{width:1.2,height:THREE_SPATIAL_UNITS.counterHeight,depth:.8},
  kitchenSink:{width:1.2,height:THREE_SPATIAL_UNITS.counterHeight,depth:.65},
  sink:{width:.55,height:.82,depth:.45},
  table:{width:1.2,height:THREE_SPATIAL_UNITS.tableHeight,depth:.75},
  desk:{width:1.25,height:.75,depth:.65},
  bed:{width:.9,height:THREE_SPATIAL_UNITS.bedHeight,depth:1.9},
  sofa:{width:2.2,height:THREE_SPATIAL_UNITS.sofaHeight,depth:.95},
  toilet:{width:.42,height:THREE_SPATIAL_UNITS.toiletHeight,depth:.62},
  shower:{width:.9,height:THREE_SPATIAL_UNITS.doorHeight,depth:.9},
  wardrobe:{width:1.2,height:1.95,depth:.58},
  chair:{width:.48,height:.82,depth:.48},
  tv:{width:1.1,height:.62,depth:.12},
  lamp:{width:.35,height:.55,depth:.35},
  ceilingLight:{width:.35,height:.12,depth:.35}
});

export function interiorObjectDimensions(object){
  const kind=String(object&&object.k||'');
  const catalogKey=kind==='kitchen-sink'?'kitchenSink':kind==='ceiling-light'
    ?'ceilingLight':kind;
  const reference=INTERIOR_OBJECT_DIMENSIONS[catalogKey];
  const authoredWidth=Math.max(.1,Number(object&&object.w)||reference&&reference.width||.7);
  const authoredDepth=Math.max(.1,Number(object&&object.d)||reference&&reference.depth||.7);
  const authoredHeight=Math.max(.1,Number(object&&object.h)||0);
  const name=String(object&&object.n||'');
  const isFreezer=kind==='fridge'&&(object?.homeItemId==='congelador'||object?.fixtureEqId==='congelador'||(/congelador/i.test(name)&&!/nevera/i.test(name)));
  const minimumKindHeight=isFreezer?THREE_SPATIAL_UNITS.freezerHeight
    :kind==='fridge'?THREE_SPATIAL_UNITS.fridgeHeight
      :kind==='sofa'?THREE_SPATIAL_UNITS.sofaHeight
        :kind==='door'?THREE_SPATIAL_UNITS.doorHeight
          :kind==='stairs'?THREE_SPATIAL_UNITS.wallHeight
            :kind==='toilet'?THREE_SPATIAL_UNITS.toiletHeight
              :reference&&reference.height||1;
  return{
    width:authoredWidth,
    height:Math.max(minimumKindHeight,authoredHeight||minimumKindHeight),
    depth:authoredDepth
  };
}

export function auditThreeSpatialScale(objects){
  const violations=[];
  const items=Array.isArray(objects)?objects:[];
  for(const object of items){
    if(!object||typeof object.k!=='string')continue;
    const dimensions=interiorObjectDimensions(object);
    if(!Number.isFinite(dimensions.width)||!Number.isFinite(dimensions.height)
      ||!Number.isFinite(dimensions.depth)||dimensions.width<=0
      ||dimensions.height<=0||dimensions.depth<=0){
      violations.push({rule:'INVALID_3D_DIMENSIONS',item:object.n||object.k,
        detail:'Las dimensiones Three.js deben ser finitas y mayores que cero.'});
      continue;
    }
    if(object.legacyScale2D||object.mode7Scale||object.cameraScaled){
      violations.push({rule:'LEGACY_2D_SCALE',item:object.n||object.k,
        detail:'El objeto declara una escala heredada del motor 2D o dependiente de cámara.'});
    }
  }
  return {ok:violations.length===0,violations};
}

export function interiorObjectPose(object){
  const turns=((Math.round((object.rot||0)/90)%4)+4)%4;
  const dimensions=interiorObjectDimensions(object);
  const width=dimensions.width,depth=dimensions.depth,height=dimensions.height;
  return {rotationY:turns*Math.PI/2,
    bounds:{x:turns%2?depth:width,y:height,z:turns%2?width:depth},
    footprint:{x:width,z:depth}};
}

export function interiorObjectPlacement(object,floor,pose=interiorObjectPose(object)){
  const inset=.14;
  const halfX=Math.max(0,floor.w/2-pose.footprint.x/2-inset);
  const halfZ=Math.max(0,floor.d/2-pose.footprint.z/2-inset);
  return{
    x:Math.max(floor.cx-halfX,Math.min(floor.cx+halfX,object.x)),
    z:Math.max(floor.cz-halfZ,Math.min(floor.cz+halfZ,object.z))
  };
}

const counterApplianceModels=new Set([
  'microwave','air-fryer','coffeemaker','toaster','blender'
]);
export function interiorObjectVerticalLayout(object,modelKey,model,objects,pose){
  if(modelKey==='ceiling-light'||modelKey==='ceiling-fan')
    return{height:pose.bounds.y,baseY:Math.max(0,2.55-pose.bounds.y),stand:false};
  if(!counterApplianceModels.has(modelKey)||!model?.bounds?.y)
    return{height:pose.bounds.y,baseY:0,stand:false};
  const surface=objects.find(item=>item!==object&&
    ['table','counter','mesa_hogar','desk','bench'].includes(item.k)&&
    Math.abs(item.x-object.x)<Math.max(.05,(item.w-object.w)/2+.08)&&
    Math.abs(item.z-object.z)<Math.max(.05,(item.d-object.d)/2+.08));
  return{height:model.bounds.y,baseY:surface?Math.max(.65,Number(surface.h)||.8):.78,
    stand:!surface};
}

export function classifyInteriorDecorProfile(room,buildingName,district){
  const label=`${room||''} ${buildingName||''}`.toLowerCase();
  const dist=String(district||'barrio').toLowerCase();
  let hash=0;
  for(let i=0;i<label.length;i++)hash=((hash*31)+label.charCodeAt(i))|0;
  const variant=Math.abs(hash)%4;

  const tier=/ciudad|playa|bahia_norte|centro_norte/.test(dist)?'moderno'
    :/lomas_oeste|mirador/.test(dist)?'medio':'popular';

  const isHome=/^(casa_|cuarto_|apto_|lomas_home|ensanche_apto|pension_|npc_home_)/.test(room||'')
    ||/casa|cuarto|apto|vivienda|hogar|pensi[oó]n|residenc|caba[ñn]a|villa|posada/.test(label);
  const theme=isHome?'home'
    :/barber|peluquer|sal[oó]n|est[eé]tica/.test(label)?'barber'
    :/botica|cl[ií]nica|farmac|dispensario|salud/.test(label)?'medical'
    :/taller|mec[aá]nic|ferreter|repuesto|planta|metales|qu[ií]mica|f[aá]brica/.test(label)?'workshop'
    :/lavander/.test(label)?'laundry'
    :/cine|teatro/.test(label)?'cinema'
    :/club|drink|(?:^|[^a-z])bar(?:$|[^a-z])|cantina|casino|discoteca/.test(label)?'nightlife'
    :/colmado|ventorrillo|market|bodega|panader|empanada|pica pollo|restaurante|comedor|caf[eé]/.test(label)?'colmado'
    :'office';

  const curtainColors=tier==='popular'
    ?['#f59e0b','#38bdf8','#34d399','#fb7185']
    :tier==='medio'
      ?['#cbd5e1','#93c5fd','#fde68a','#a7f3d0']
      :['#f8fafc','#e2e8f0','#bfdbfe','#fef3c7'];
  const accentColors={
    home:curtainColors[variant],
    colmado:['#ef4444','#f59e0b','#16a34a','#0284c7'][variant],
    barber:'#38bdf8',
    medical:'#ef4444',
    workshop:'#f97316',
    laundry:'#0ea5e9',
    cinema:'#a855f7',
    nightlife:'#e879f9',
    office:'#3b82f6'
  };
  const features={
    home:tier==='popular'
      ?['family_photos','wall_fan','curtains','weathered_baseboard']
      :['caribbean_art','bookshelf','curtains','wall_clock'],
    colmado:['price_board','colmado_calendar','goods_shelves','wall_fan'],
    barber:['barber_mirror','barber_pole_stripe','style_posters'],
    medical:['medical_cross','medicine_shelves','sanitary_sign'],
    workshop:['tool_pegboard','workshop_calendar','hazard_stripe'],
    laundry:['laundry_rates','detergent_shelf'],
    cinema:['movie_posters','neon_trim'],
    nightlife:['neon_trim','bottle_shelves','promo_poster'],
    office:['corporate_board','clock','framed_poster']
  }[theme];

  return{
    theme,tier,variant,
    palette:{
      accent:accentColors[theme],
      curtain:curtainColors[variant],
      frame:tier==='popular'?'#78350f':'#334155',
      wear:tier==='popular'?'#a8a29e':null
    },
    features
  };
}
