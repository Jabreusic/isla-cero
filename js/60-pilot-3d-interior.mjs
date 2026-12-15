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
      walls.push(horizontal?{x:cx,y:1.3,z:at,w:span,h:2.6,d:.13}
        :{x:at,y:1.3,z:cz,w:.13,h:2.6,d:span});
      continue;
    }
    const segment=(span-doorway)/2;
    for(const sign of [-1,1])walls.push(horizontal
      ?{x:cx+sign*(doorway+segment)/2,y:1.3,z:at,w:segment,h:2.6,d:.13}
      :{x:at,y:1.3,z:cz+sign*(doorway+segment)/2,w:.13,h:2.6,d:segment});
    walls.push(horizontal?{x:cx,y:2.38,z:at,w:doorway,h:.44,d:.13}
      :{x:at,y:2.38,z:cz,w:.13,h:.44,d:doorway});
  }
  return walls;
}

export function buildingEntryWallSections({center,size,openingWidth,openingHeight}){
  const width=Math.min(Math.max(.8,openingWidth),size.x-.2);
  const bottom=center.y-size.y/2,top=center.y+size.y/2;
  const openingTop=Math.min(top,bottom+openingHeight);
  const sideWidth=(size.x-width)/2;
  const sections=[
    {x:center.x-sideWidth/2,y:center.y,z:center.z,w:sideWidth,h:size.y,d:size.z},
    {x:center.x+sideWidth/2,y:center.y,z:center.z,w:sideWidth,h:size.y,d:size.z}
  ];
  if(top>openingTop)sections.push({
    x:center.x,y:(top+openingTop)/2,z:center.z,
    w:width,h:top-openingTop,d:size.z
  });
  return sections;
}

export function interiorObjectPose(object){
  const turns=((Math.round((object.rot||0)/90)%4)+4)%4;
  const width=Math.max(.1,Number(object.w)||.7),depth=Math.max(.1,Number(object.d)||.7);
  return {rotationY:turns*Math.PI/2,
    bounds:{x:turns%2?depth:width,
      y:Math.max(.1,Number(object.h)||1),z:turns%2?width:depth}};
}
