import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildingEntryWallSections,
  buildingShellWallSections,
  buildingLocalFootprint,
  insideGroundFloorStructure,
  storefrontGlassOpacity,
  shouldShowInteriorPerimeter,
  interiorWallSections,
  interiorWallOpacity,
  cameraFacingExteriorSide,
  exteriorWallMaterialIndex,
  exteriorFacadeOpacities,
  exteriorFacadeAttachmentSide,
  interiorObjectPose,
  interiorObjectVerticalLayout,
  interiorObjectPlacement,
  THREE_SPATIAL_UNITS,
  INTERIOR_OBJECT_DIMENSIONS,
  interiorObjectDimensions,
  auditThreeSpatialScale
} from '../js/60-pilot-3d-interior.mjs';

test('a building entry leaves a clear opening while keeping the facade header',()=>{
  const sections=buildingEntryWallSections({
    center:{x:0,y:1.8,z:0},size:{x:8,y:3.2,z:.2},openingWidth:1.6,openingHeight:2.2
  });
  assert.equal(sections.length,3);
  assert.deepEqual(sections.map(section=>section.w),[3.2,3.2,1.6]);
  assert.equal(sections[0].h,3.2);
  assert.equal(sections[2].h,1);
  assert.ok(Math.abs(sections[2].y-2.9)<1e-9);
});

test('an off-center business door opens at its actual facade position',()=>{
  const sections=buildingEntryWallSections({
    center:{x:0,y:1.6,z:3},size:{x:8,y:3.2,z:.2},
    openingWidth:1.6,openingHeight:2.2,openingCenterX:2.4
  });
  assert.equal(sections.length,3);
  const blocksDoor=sections.some(section=>section.y-section.h/2<1
    &&section.y+section.h/2>1&&2.4>section.x-section.w/2
    &&2.4<section.x+section.w/2);
  assert.equal(blocksDoor,false);
  assert.ok(sections.some(section=>section.x<0));
});

test('building shell keeps one hollow footprint and an opening only at the front',()=>{
  const sections=buildingShellWallSections({
    center:{x:12,y:1.6,z:20},size:{x:8,y:3.2,z:6},
    openingWidth:1.8,openingHeight:2.2,openingCenterX:12
  });
  assert.equal(sections.length,6);
  assert.deepEqual(sections.map(section=>section.side),
    ['north','north','north','south','west','east']);
  assert.equal(sections.some(s=>Math.abs(s.x-12)<s.w/2
    &&Math.abs(s.z-20)<s.d/2),false,'the center must stay hollow');
  assert.equal(sections.some(s=>s.z>22.8&&s.y-s.h/2<1
    &&s.y+s.h/2>1&&Math.abs(s.x-12)<s.w/2),false,
    'the doorway must not extend to the rear wall');
  assert.ok(sections.some(s=>s.z<17.2&&s.w>7.9),
    'the rear wall spans the building width');
});

test('quarter-turn buildings keep their world footprint dimensions',()=>{
  assert.deepEqual(buildingLocalFootprint(8,6,0),{w:8,d:6});
  assert.deepEqual(buildingLocalFootprint(8,6,Math.PI/2),{w:6,d:8});
  assert.deepEqual(buildingLocalFootprint(8,6,-Math.PI/2),{w:6,d:8});
  assert.deepEqual(buildingLocalFootprint(8,6,Math.PI),{w:8,d:6});
});

test('the exterior stays intact while the room is only previewed at its door',()=>{
  assert.equal(insideGroundFloorStructure({insideRoom:false,
    upperFloor:false,insideBuildingFootprint:false}),false);
  assert.equal(insideGroundFloorStructure({insideRoom:true,
    upperFloor:false,insideBuildingFootprint:false}),false);
  assert.equal(insideGroundFloorStructure({insideRoom:true,
    upperFloor:false,insideBuildingFootprint:true}),true);
  assert.equal(insideGroundFloorStructure({insideRoom:true,
    upperFloor:true,insideBuildingFootprint:false}),false);
});

test('storefront glass obscures unloaded rooms and clears as the interior appears',()=>{
  assert.ok(storefrontGlassOpacity(false,false)>.9);
  assert.ok(storefrontGlassOpacity(true,false)<.25);
  assert.ok(storefrontGlassOpacity(true,true)<.1);
});

test('ground-floor buildings use the exterior facade as their only perimeter',()=>{
  const building={int:{id:'rosa'}};
  assert.equal(shouldShowInteriorPerimeter({upperFloor:false},building),false);
  assert.equal(shouldShowInteriorPerimeter({upperFloor:true},null),true);
  assert.equal(shouldShowInteriorPerimeter({upperFloor:false},null),true);
});

test('the orbital room opens only the wall facing its registered entrance',()=>{
  const centers={north:[20,33],south:[20,27],east:[24,30],west:[16,30]};
  for(const side of Object.keys(centers)){
    const sections=interiorWallSections({cx:20,cz:30,w:8,d:6,entrySide:side,dw:2});
    assert.ok(sections.filter(wall=>wall.side===side).length>0);
    const blocks=([x,z])=>sections.some(w=>w.y-w.h/2<1&&w.y+w.h/2>1
      &&Math.abs(x-w.x)<w.w/2+.01&&Math.abs(z-w.z)<w.d/2+.01);
    assert.equal(sections.length,6);
    assert.equal(blocks(centers[side]),false,`${side} door should be open`);
    for(const other of Object.keys(centers)){
      if(other!==side)assert.equal(blocks(centers[other]),true,`${other} wall should stay closed`);
    }
  }
});

test('camera-facing walls fade while the opposite background wall stays opaque',()=>{
  const room={cx:0,cz:0};
  const camera={x:0,z:6};
  assert.ok(interiorWallOpacity('north',camera,room)<.2);
  assert.equal(interiorWallOpacity('south',camera,room),1);
  assert.equal(interiorWallOpacity('north',{x:0,z:0},room),1);

  const diagonal={x:5,z:5};
  assert.ok(interiorWallOpacity('north',diagonal,room)<.2);
  assert.ok(interiorWallOpacity('east',diagonal,room)<.2);
  assert.equal(interiorWallOpacity('south',diagonal,room),1);
});

test('exterior cutaway selects the camera-facing facade after building rotation',()=>{
  const center={x:0,z:0};
  assert.equal(cameraFacingExteriorSide({x:0,z:5},center), 'north');
  assert.equal(cameraFacingExteriorSide({x:0,z:-5},center), 'south');
  assert.equal(cameraFacingExteriorSide({x:5,z:0},center), 'east');
  assert.equal(cameraFacingExteriorSide({x:-5,z:0},center), 'west');
  assert.equal(cameraFacingExteriorSide({x:5,z:0},center,Math.PI/2), 'north');
  assert.equal(exteriorWallMaterialIndex('east'),0);
  assert.equal(exteriorWallMaterialIndex('west'),1);
  assert.equal(exteriorWallMaterialIndex('north'),4);
  assert.equal(exteriorWallMaterialIndex('south'),5);
  assert.equal(exteriorWallMaterialIndex('unknown'),-1);
});

test('facade opacity blends around corners and follows building rotation',()=>{
  const center={x:0,z:0};
  const north=exteriorFacadeOpacities({x:0,z:8},center);
  assert.ok(north.north<.03);
  assert.equal(north.south,1);
  assert.equal(north.east,1);
  const corner=exteriorFacadeOpacities({x:8,z:8},center);
  assert.ok(corner.north<.03);
  assert.ok(corner.east<.03);
  assert.equal(corner.south,1);
  assert.equal(corner.west,1);
  const rotated=exteriorFacadeOpacities({x:8,z:0},center,Math.PI/2);
  assert.ok(rotated.north<.03);
  assert.equal(rotated.south,1);
});

test('only thin attachments on a facade follow its opacity',()=>{
  const bounds={x:8,z:6};
  assert.equal(exteriorFacadeAttachmentSide({x:0,z:3.05},{x:1.5,z:.08},bounds),'north');
  assert.equal(exteriorFacadeAttachmentSide({x:-2.15,z:2.28},{x:1.3,z:.07},
    {x:8,z:6.4}),'north');
  assert.equal(exteriorFacadeAttachmentSide({x:-4.03,z:0},{x:.08,z:1.2},bounds),'west');
  assert.equal(exteriorFacadeAttachmentSide({x:0,z:0},{x:8,z:6},bounds),null);
  assert.equal(exteriorFacadeAttachmentSide({x:0,z:-1},{x:1.5,z:.08},bounds),null);
});

test('rotated furniture matches its world collision footprint and fits inside the room',()=>{
  const pose=interiorObjectPose({w:2.4,d:.8,h:1.1,rot:90});
  assert.deepEqual(pose.bounds,{x:.8,y:1.1,z:2.4});
  assert.deepEqual(pose.footprint,{x:2.4,z:.8});
  assert.equal(pose.rotationY,Math.PI/2);
  const fitted=interiorObjectPlacement({x:3.9,z:2.8},
    {cx:0,cz:0,w:8,d:6},pose);
  assert.ok(fitted.x+pose.footprint.x/2<4);
  assert.ok(fitted.z+pose.footprint.z/2<3);
  assert.deepEqual(interiorObjectPlacement({x:0,z:0},
    {cx:0,cz:0,w:8,d:6},pose),{x:0,z:0});
});

test('sofas and refrigerators retain usable real-world heights in 3D',()=>{
  assert.equal(interiorObjectPose({k:'sofa',w:2.2,d:1,h:.5}).bounds.y,.72);
  assert.equal(interiorObjectPose({k:'fridge',w:.9,d:.8,h:1.65}).bounds.y,1.72);
  assert.equal(interiorObjectPose({k:'stove',w:.9,d:.75,h:.92}).bounds.y,.92);
});

test('small appliances use model height and ceiling fixtures meet the ceiling',()=>{
  const microwave={k:'stove',x:1,z:2,w:.62,d:.48,h:.82};
  const pose=interiorObjectPose(microwave);
  const free=interiorObjectVerticalLayout(microwave,'microwave',
    {bounds:{y:.38}},[microwave],pose);
  assert.deepEqual(free,{height:.38,baseY:.78,stand:true});
  const counter={k:'counter',x:1,z:2,w:1.2,d:.8,h:.92};
  const supported=interiorObjectVerticalLayout(microwave,'microwave',
    {bounds:{y:.38}},[microwave,counter],pose);
  assert.deepEqual(supported,{height:.38,baseY:.92,stand:false});
  const lamp=interiorObjectVerticalLayout({k:'lamp'},'ceiling-light',
    {bounds:{y:1.85}},[],interiorObjectPose({k:'lamp',h:1.85}));
  assert.equal(lamp.baseY+lamp.height,2.55);
});

test('Three.js spatial units provide anthropometric canonical references',()=>{
  assert.equal(THREE_SPATIAL_UNITS.metersPerWorldUnit,1);
  assert.equal(THREE_SPATIAL_UNITS.playerHeight,1.70);
  assert.equal(THREE_SPATIAL_UNITS.doorHeight,2.10);
  assert.equal(THREE_SPATIAL_UNITS.wallHeight,2.60);
  assert.equal(INTERIOR_OBJECT_DIMENSIONS.fridge.height,1.72);
  assert.equal(INTERIOR_OBJECT_DIMENSIONS.toilet.height,.82);
  assert.deepEqual(interiorObjectDimensions({k:'fridge',w:.9,d:.8,h:1.65}),
    {width:.9,height:1.72,depth:.8});
});

test('3D scale audit rejects inherited camera or Mode 7 scale flags',()=>{
  const clean=auditThreeSpatialScale([
    {k:'fridge',n:'Nevera',w:.9,d:.8,h:1.72},
    {k:'table',n:'Mesa',w:1.2,d:.75,h:.75}
  ]);
  assert.equal(clean.ok,true);
  const legacy=auditThreeSpatialScale([
    {k:'fridge',n:'Nevera heredada',w:.9,d:.8,h:1.72,
      legacyScale2D:true,mode7Scale:.5,cameraScaled:true}
  ]);
  assert.equal(legacy.ok,false);
  assert.ok(legacy.violations.every(v=>v.rule==='LEGACY_2D_SCALE'));
});
