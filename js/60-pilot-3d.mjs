import * as THREE from '../vendor/three/package/build/three.module.js';
import {
  CAMERA_LIMITS,
  clamp,
  clampCameraPitch,
  applyOrbitLookInput,
  createFrustumCuller,
  getPreset,
  inferWorldFacing,
  lerpAngle,
  resolveCardView,
  resolveSmartCamera,
  resolveTerrainCameraPosition
} from './60-pilot-3d-camera.mjs';
import {
  computeWorldHorizon,
  computeAtmosphereState,
  createDistantBackdrop,
  createSkyDome
} from './60-pilot-3d-atmosphere.mjs';
import {createTerrainTileGeometry,terrainTilesNear,terrainHeightAt,terrainFootprintRange,terrainVehiclePose,planBuildingSteps} from './60-pilot-3d-terrain.mjs';
import {createVehicleRider} from './60-pilot-3d-vehicles.mjs';
import {buildingEntryWallSections,interiorWallSections,interiorObjectPose} from './60-pilot-3d-interior.mjs';
import {createAmbientDetails} from './60-pilot-3d-details.mjs?v=2';
import {
  createCartoonProtagonist,
  createProtagonistLab
} from './61-pilot-protagonist.mjs';
import {createProtagonistStudio} from './61-pilot-protagonist-studio.mjs';

const source=window.ISLA_PILOT_SOURCE;
if(!source)throw new Error('Falta el puente territorial del piloto 3D.');

const canvas=document.createElement('canvas');
canvas.id='pilot3dCanvas';
canvas.setAttribute('aria-label','Vista tridimensional piloto de Isla Cero');
Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'1',
  pointerEvents:'none',display:'none'});
document.body.appendChild(canvas);
const cameraHelp=document.createElement('div');
Object.assign(cameraHelp.style,{position:'fixed',left:'50%',bottom:'calc(env(safe-area-inset-bottom, 0px) + 12px)',
  transform:'translateX(-50%)',zIndex:'4',display:'none',alignItems:'center',justifyContent:'center',
  flexWrap:'wrap',gap:'6px',padding:'6px 10px',borderRadius:'12px',
  background:'rgba(12,19,32,.88)',border:'1px solid rgba(125,211,252,.45)',color:'#f8fafc',
  font:'700 11px system-ui',textAlign:'center',pointerEvents:'auto',maxWidth:'calc(100vw - 24px)',
  backdropFilter:'blur(8px)'});
const makeCamButton=(label,title)=>{
  const button=document.createElement('button');
  button.type='button';
  button.textContent=label;
  button.title=title;
  Object.assign(button.style,{border:'1px solid rgba(148,163,184,.45)',borderRadius:'8px',
    background:'rgba(30,41,59,.9)',color:'#f8fafc',padding:'4px 8px',font:'700 11px system-ui',
    cursor:'pointer',lineHeight:'1.2'});
  return button;
};
const camPresetButton=makeCamButton('🎥 GTA: Media','Cambiar distancia de cámara (F8)');
const camLockButton=makeCamButton('🔒 Bloqueo: ON','Activar o desactivar bloqueo inteligente contra paredes y auto-alineación');
const camRecenterButton=makeCamButton('🎯 Centrar','Centrar cámara detrás del personaje (doble clic)');
const camModeButton=makeCamButton('Libre','Alternar cámara libre tipo GTA (F7)');
const camHintText=document.createElement('span');
camHintText.style.opacity='.82';
camHintText.textContent='Stick derecho / arrastra · Rueda zoom · F6 cenital · F8 distancia';
cameraHelp.append(camPresetButton,camLockButton,camRecenterButton,camModeButton,camHintText);
document.body.appendChild(cameraHelp);
const exploreHud=document.createElement('div');
Object.assign(exploreHud.style,{position:'fixed',right:'12px',top:'calc(env(safe-area-inset-top, 0px) + 124px)',
  zIndex:'4',display:'none',width:'min(230px, calc(100vw - 24px))',padding:'9px',
  borderRadius:'12px',background:'rgba(12,19,32,.86)',border:'1px solid rgba(125,211,252,.35)',
  color:'#f8fafc',font:'12px system-ui',backdropFilter:'blur(8px)',pointerEvents:'auto'});
const exploreTitle=document.createElement('strong');
exploreTitle.textContent='Isla Cero · Explorar';
const exploreSelect=document.createElement('select');
exploreSelect.setAttribute('aria-label','Destino libre de exploración');
Object.assign(exploreSelect.style,{display:'block',width:'100%',marginTop:'6px',padding:'5px',
  borderRadius:'7px',background:'#213951',border:'1px solid #64748b',color:'#fff',font:'inherit'});
const exploreDirection=document.createElement('div');
Object.assign(exploreDirection.style,{display:'flex',alignItems:'center',gap:'8px',marginTop:'6px'});
const exploreArrow=document.createElement('span');
Object.assign(exploreArrow.style,{display:'inline-block',width:'20px',textAlign:'center',
  font:'700 21px system-ui',color:'#7dd3fc'});
exploreArrow.textContent='↑';
const exploreText=document.createElement('span');
exploreDirection.append(exploreArrow,exploreText);
exploreHud.append(exploreTitle,exploreSelect,exploreDirection);
document.body.appendChild(exploreHud);

const state={active:false,legacyInterior:false,top:false,orbitCamera:false,orbitFromTop:false,smartLock:true,
  cameraPresetIndex:1,cameraBlocked:false,renderer:null,scene:null,camera:null,world:null,
  worldHorizon:null,
  buildingGroups:new Map(),objectGroups:new Map(),vehicleGroups:new Map(),characterCards:new Map(),animalCards:new Map(),poopObjects:new Map(),lastSync:0,lastRender:0,
  buildingColliders:[],interiorWallColliders:[],
  playerCard:null,protagonist3d:null,protagonistLab:null,protagonistStudio:null,
  protagonist3dEnabled:false,
  protagonistAnimationOverride:null,protagonistLightingOverride:'live',
  protagonistCopies:[],protagonistLastPosition:null,
  vehicles:null,worldGroup:null,houseExterior:null,interiorGroup:null,
  groundCanvas:null,groundTexture:null,groundDetailTexture:null,groundMaterial:null,groundShader:null,groundRevision:-1,missingModelWarnings:new Set(),
  terrainTiles:new Map(),sceneryGroups:[],ambientDetails:null,streamRadius:155,lastTerrainX:Infinity,lastTerrainZ:Infinity,
  roomId:'',roomFloorInfo:null,roomSignature:'',cameraRoom:'',exploreTargetId:'',explorePlaces:[],exploreMarker:null,lastExploreHud:0,trafficHeads:[],streetLamps:[],
  localLights:[],fillLight:null,skyDome:null,backdrop:null,lampHaloMaterial:null,
  buildingWindowMesh:null,litBuildingWindowMesh:null,buildingWindowSources:[],buildingWindowSignature:''};
window.ISLA_PILOT_3D=state;

const cameraStick=document.createElement('div');
cameraStick.id='pilot3dLookStick';
cameraStick.setAttribute('role','group');
cameraStick.setAttribute('aria-label','Joystick derecho para girar la cámara');
const cameraStickKnob=document.createElement('div');
cameraStickKnob.className='pilot3d-look-knob';
cameraStick.appendChild(cameraStickKnob);
document.body.appendChild(cameraStick);
state.cameraStick={x:0,y:0};
state.gamepadConnected=false;
state.gamepadLook={x:0,y:0};
const hasTouchInput=()=>('ontouchstart'in window)
  ||(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0);
let cameraStickPointer=null;
function resetCameraStick(){
  cameraStickPointer=null;
  state.cameraStick.x=0;
  state.cameraStick.y=0;
  cameraStickKnob.style.left='50%';
  cameraStickKnob.style.top='50%';
}
function updateCameraStick(event){
  const bounds=cameraStick.getBoundingClientRect();
  const radius=(Math.min(bounds.width,bounds.height)-cameraStickKnob.offsetWidth)/2;
  if(radius<=0)return;
  let x=(event.clientX-(bounds.left+bounds.width/2))/radius;
  let y=(event.clientY-(bounds.top+bounds.height/2))/radius;
  const length=Math.hypot(x,y);
  if(length>1){x/=length;y/=length}
  state.cameraStick.x=x;
  state.cameraStick.y=y;
  cameraStickKnob.style.left=`${50+x*radius/bounds.width*100}%`;
  cameraStickKnob.style.top=`${50+y*radius/bounds.height*100}%`;
}
cameraStick.addEventListener('pointerdown',event=>{
  if(!state.active||!state.orbitCamera||state.legacyInterior)return;
  cameraStickPointer=event.pointerId;
  cameraStick.setPointerCapture(event.pointerId);
  updateCameraStick(event);
  recenterTargetYaw=null;
  lastManualOrbitAt=performance.now();
  event.preventDefault();
});
cameraStick.addEventListener('pointermove',event=>{
  if(event.pointerId!==cameraStickPointer)return;
  updateCameraStick(event);
  event.preventDefault();
});
const endCameraStick=event=>{
  if(event.pointerId!==cameraStickPointer)return;
  resetCameraStick();
};
cameraStick.addEventListener('pointerup',endCameraStick);
cameraStick.addEventListener('pointercancel',endCameraStick);
cameraStick.addEventListener('lostpointercapture',endCameraStick);

const boxGeometry=new THREE.BoxGeometry(1,1,1);
const poopGeometry=new THREE.SphereGeometry(1,8,6);
const windowGeometry=new THREE.BoxGeometry(1,1,.04);
const materials=new Map();
const cylinders=new Map();
const wedges=new Map();
const lampHaloCanvas=document.createElement('canvas');
lampHaloCanvas.width=lampHaloCanvas.height=64;
const lampHaloCtx=lampHaloCanvas.getContext('2d');
const lampHaloGrad=lampHaloCtx.createRadialGradient(32,32,2,32,32,32);
lampHaloGrad.addColorStop(0,'rgba(255,226,168,.9)');
lampHaloGrad.addColorStop(.35,'rgba(255,180,92,.42)');
lampHaloGrad.addColorStop(1,'rgba(255,150,60,0)');
lampHaloCtx.fillStyle=lampHaloGrad;
lampHaloCtx.fillRect(0,0,64,64);
const lampHaloTexture=new THREE.CanvasTexture(lampHaloCanvas);
lampHaloTexture.colorSpace=THREE.SRGBColorSpace;
const lampHaloMaterial=new THREE.SpriteMaterial({
  map:lampHaloTexture,transparent:true,opacity:0,depthWrite:false,
  blending:THREE.AdditiveBlending,toneMapped:false
});
const vehicleHeadlampGeometry=new THREE.SphereGeometry(.09,8,6);
const vehicleHeadlampMaterial=new THREE.MeshBasicMaterial({
  color:'#fff2c2',transparent:true,opacity:0,toneMapped:false
});
const vehicleTaillampGeometry=new THREE.SphereGeometry(.07,8,6);
const vehicleTaillampMaterial=new THREE.MeshBasicMaterial({
  color:'#ff3b45',transparent:true,opacity:0,toneMapped:false
});
const groundShaderLampLimit=16;
const buildingWindowDarkMaterial=new THREE.MeshPhongMaterial({
  color:'#24394b',specular:'#334a59',shininess:18
});
const buildingWindowLitMaterial=new THREE.MeshPhongMaterial({
  color:'#24394b',specular:'#51412f',shininess:18,emissive:'#ffb866',emissiveIntensity:0
});
const streetLampBulbMaterial=new THREE.MeshPhongMaterial({
  color:'#fff2d6',specular:'#ffffff',shininess:36,emissive:'#ffb45c',emissiveIntensity:0
});
const trafficSignalMaterials={
  r:new THREE.MeshPhongMaterial({color:'#342121',emissive:'#ef4444',emissiveIntensity:1.2}),
  y:new THREE.MeshPhongMaterial({color:'#38321d',emissive:'#facc15',emissiveIntensity:1.2}),
  g:new THREE.MeshPhongMaterial({color:'#183026',emissive:'#22c55e',emissiveIntensity:1.2})
};
const windowMatrix=new THREE.Matrix4();
const windowPosition=new THREE.Vector3();
const windowScale=new THREE.Vector3();
const windowQuaternion=new THREE.Quaternion();
const windowUp=new THREE.Vector3(0,1,0);
const cameraFrustum=createFrustumCuller(THREE);
let cameraFrustumReady=false;
state.terrainHeightAt=terrainHeightAt;
state.isPointInCameraRange=(x,z)=>{
  if(!cameraFrustumReady||state.legacyInterior)return null;
  return cameraFrustum.intersectsSphere(x,terrainHeightAt(x,z)+1.5,z,3.2);
};

function setCullBounds(object,x,y,z,radius){
  object.userData.cullBounds={x,y,z,radius};
}

function cameraSees(object){
  const bounds=object.userData.cullBounds;
  if(!bounds)return true;
  return cameraFrustum.intersectsSphere(
    object.position.x+bounds.x,object.position.y+bounds.y,
    object.position.z+bounds.z,bounds.radius
  );
}

function applyCameraCulling(frame){
  const outside=frame.insideRoom;
  for(const group of state.buildingGroups.values())
    group.visible=!outside&&cameraSees(group);
  if(state.houseExterior)
    state.houseExterior.visible=!outside&&cameraSees(state.houseExterior);
  if(state.interiorGroup)
    state.interiorGroup.visible=frame.insideRoom
      ||(state.roomId==='casa_barrio_ground'&&!!state.houseExterior&&state.houseExterior.visible);
  for(const group of state.objectGroups.values())
    group.visible=!outside&&cameraSees(group);
  for(const group of state.vehicleGroups.values())
    group.visible=!outside&&cameraSees(group);
  for(const group of state.poopObjects.values())
    group.visible=!outside&&cameraSees(group);
  for(const group of state.sceneryGroups)
    group.visible=!outside&&cameraSees(group);
  if(state.ambientDetails)for(const group of state.ambientDetails.tiles.values())
    group.visible=!outside&&cameraSees(group);
  if(state.vehicles)state.vehicles.visible=!outside;
  if(state.playerCard){
    state.playerCard.sprite.visible=!frame.riding&&!state.protagonist3dEnabled
      &&cameraSees(state.playerCard.sprite);
    state.playerCard.shadow.visible=!frame.riding&&cameraSees(state.playerCard.shadow);
  }
  if(state.protagonist3d)
    state.protagonist3d.root.visible=!frame.riding&&state.protagonist3dEnabled
      &&cameraSees(state.protagonist3d.root);
  for(const card of state.characterCards.values()){
    card.sprite.visible=cameraSees(card.sprite);
    card.shadow.visible=cameraSees(card.shadow);
  }
  for(const card of state.animalCards.values()){
    card.sprite.visible=cameraSees(card.sprite);
    card.shadow.visible=cameraSees(card.shadow);
  }
}

function updateTerrainTiles(x,z){
  if(Math.hypot(x-state.lastTerrainX,z-state.lastTerrainZ)<8)return;
  state.lastTerrainX=x;
  state.lastTerrainZ=z;
  const wanted=new Set();
  const bounds=state.world.bounds;
  const near=terrainTilesNear(bounds,x,z,state.streamRadius,32);
  state.ambientDetails?.sync(near);
  for(const {key,bounds:tile} of near){
    wanted.add(key);
    if(state.terrainTiles.has(key))continue;
    const mesh=new THREE.Mesh(createTerrainTileGeometry(THREE,tile,bounds,2),state.groundMaterial);
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set((tile.x0+tile.x1)/2,-.005,(tile.z0+tile.z1)/2);
    state.worldGroup.add(mesh);
    state.terrainTiles.set(key,mesh);
  }
  for(const [key,mesh] of state.terrainTiles){
    if(wanted.has(key))continue;
    state.worldGroup.remove(mesh);
    mesh.geometry.dispose();
    state.terrainTiles.delete(key);
  }
}

function material(color){
  const key=typeof color==='string'&&/^#[0-9a-f]{3,8}$/i.test(color)?color:'#b8a987';
  if(!materials.has(key))materials.set(key,new THREE.MeshPhongMaterial({
    color:key,specular:'#202020',shininess:14
  }));
  return materials.get(key);
}
function box(parent,x,y,z,w,h,d,color){
  const mesh=new THREE.Mesh(boxGeometry,material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
function modelColor(color,body){
  if(color==='@body')return body;
  if(color==='@body-dark')return `#${new THREE.Color(body).multiplyScalar(.72).getHexString()}`;
  if(color==='@body-light')return `#${new THREE.Color(body).multiplyScalar(1.16).getHexString()}`;
  return color||body;
}
function wedgeGeometry(slope){
  const amount=Math.max(0,Math.min(1,Number(slope)||0));
  if(!wedges.has(amount)){
    const geometry=boxGeometry.clone(),positions=geometry.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      if(positions.getY(i)>0&&positions.getZ(i)>0)positions.setY(i,.5-amount);
    }
    positions.needsUpdate=true;
    geometry.computeVertexNormals();
    wedges.set(amount,geometry);
  }
  return wedges.get(amount);
}
function modelParts(parent,model,center,bounds,body,rotationY=0,entryOpening=null){
  if(!model||!Array.isArray(model.parts)||!model.bounds)return false;
  const group=new THREE.Group();
  group.position.set(center.x,center.y||0,center.z);
  group.rotation.y=rotationY;
  let sx=bounds.x/model.bounds.x,sy=bounds.y/model.bounds.y,sz=bounds.z/model.bounds.z;
  if(model.keepProportions){const factor=Math.min(sx,sy,sz);sx=sy=sz=factor}
  for(const part of model.parts){
    if(!part||!part.position||!part.size)continue;
    if(entryOpening&&entryOpening.doorParts.includes(part.id))continue;
    const faces=part.faces||{};
    const colors=[faces.right,faces.left,faces.top,faces.bottom,faces.front,faces.back]
      .map(color=>material(modelColor(color,body)));
    const segments=Math.max(6,part.segments||8);
    if(entryOpening&&part.id===entryOpening.wallPart){
      const partY=part.groundFloor?1:sy;
      const partCenter={x:part.position.x*sx,y:part.position.y*partY,z:part.position.z*sz};
      const partSize={x:part.size.x*sx,y:part.size.y*partY,z:part.size.z*sz};
      for(const section of buildingEntryWallSections({
        center:partCenter,size:partSize,
        openingWidth:entryOpening.width*sx,openingHeight:entryOpening.height*sy
      })){
        const wall=new THREE.Mesh(boxGeometry,colors);
        wall.position.set(section.x,section.y,section.z);
        wall.scale.set(section.w,section.h,section.d);
        group.add(wall);
      }
      continue;
    }
    if(part.shape==='cylinder'&&!cylinders.has(segments))
      cylinders.set(segments,new THREE.CylinderGeometry(.5,.5,1,segments));
    const shape=part.shape==='cylinder'?cylinders.get(segments)
      :part.shape==='wedge'?wedgeGeometry(part.slope):boxGeometry;
    const mesh=new THREE.Mesh(shape,part.shape==='cylinder'
      ?[colors[4],colors[2],colors[3]]:colors);
    const partY=part.groundFloor?1:sy;
    mesh.position.set(part.position.x*sx,part.position.y*partY,part.position.z*sz);
    mesh.scale.set(part.size.x*sx,part.size.y*partY,part.size.z*sz);
    mesh.rotation.x=Number(part.tiltX)||0;
    group.add(mesh);
  }
  if(entryOpening){
    const wall=model.parts.find(part=>part&&part.id===entryOpening.wallPart);
    if(wall){
      const sxDoor=entryOpening.width*sx,syDoor=entryOpening.height*sy;
      const wallY=wall.groundFloor?1:sy;
      const wallCenterY=wall.position.y*wallY,wallHeight=wall.size.y*wallY;
      const wallZ=wall.position.z*sz+wall.size.z*sz/2;
      const wallBottom=wallCenterY-wallHeight/2;
      const jambColor=entryOpening.trim||'#5b2d0b';
      const front=wallZ+.045;
      box(group,-sxDoor/2-.055,wallBottom+syDoor/2,front,.11,syDoor,.12,jambColor);
      box(group,sxDoor/2+.055,wallBottom+syDoor/2,front,.11,syDoor,.12,jambColor);
      box(group,0,wallBottom+syDoor,front,sxDoor+.22,.12,.12,jambColor);
      box(group,0,wallBottom+.025,front,sxDoor,.05,.22,'#b89b72');
      const hinge=new THREE.Group();
      hinge.position.set(-sxDoor/2,wallBottom+syDoor/2,front+.035);
      hinge.rotation.y=-Math.PI*.42;
      group.add(hinge);
      box(hinge,sxDoor/2,0,0,sxDoor,syDoor,.055,entryOpening.doorColor||'#78350f');
    }
  }
  parent.add(group);
  return true;
}
const HOME_ENTRY_OPENING={
  wallPart:'walls',doorParts:['front-door'],width:1.5,height:2,trim:'#5b2d0b'
};
const TWO_FLOOR_HOME_ENTRY_OPENING={
  ...HOME_ENTRY_OPENING,doorParts:['door-1f'],width:1.8
};
function homeEntryOpening(key){
  if(key==='home-2f'||key==='home-2f-patio')return TWO_FLOOR_HOME_ENTRY_OPENING;
  return key==='home'||key==='home-patio'||key==='home-balcony'
    ?HOME_ENTRY_OPENING:null;
}
function buildingHeight(entity,key){
  const height=Math.max(1,Number(entity.h)||3);
  return key==='home-2f'||key==='home-2f-patio'?Math.max(height,5.8):height;
}
function buildingGround(entity,rotationY){
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const range=terrainFootprintRange(entity.x,entity.z,w,d,rotationY);
  return{base:range.max+(Number(entity.elevation)||0),low:range.min};
}
function addBuildingFoundation(parent,x,z,w,d,rotationY,base,low){
  const bottom=low-.12;
  if(base-bottom<.22)return;
  const foundation=box(parent,x,(base+bottom)/2,z,w,base-bottom,d,'#817c70');
  foundation.rotation.y=rotationY;
}
function addBuildingSteps(parent,entity,rotationY,base,originX=0,originZ=0,originY=0){
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const plan=planBuildingSteps(entity.x,entity.z,w,d,rotationY,base);
  if(!plan)return;
  const stairs=new THREE.Group();
  stairs.position.set(originX,-originY,originZ);
  stairs.rotation.y=rotationY;
  parent.add(stairs);
  const landingDistance=d/2+plan.landing/2;
  const landingGround=terrainHeightAt(entity.x+Math.sin(rotationY)*landingDistance,
    entity.z+Math.cos(rotationY)*landingDistance);
  if(base>landingGround+.04)
    box(stairs,0,(base+landingGround)/2,landingDistance,plan.width,
      base-landingGround+.08,plan.landing,'#aaa79e');
  for(const step of plan.steps){
    const height=step.top-step.ground+.08;
    if(height<=.04)continue;
    box(stairs,0,(step.top+step.ground)/2,step.distance,plan.width,
      height,plan.run+.012,'#aaa79e');
  }
}
function syncInterior(room='casa_barrio_ground'){
  const house=source.house();
  if(!state.interiorGroup){
    state.interiorGroup=new THREE.Group();
    state.scene.add(state.interiorGroup);
  }
  if(house){
    const key=source.buildingKey(house),height=buildingHeight(house,key);
    const rotationY=source.buildingRotation(house);
    const signature=[house.x,house.z,house.w,house.d,height,house.elevation,
      house.col,key,rotationY].join('|');
    if(!state.houseExterior||state.houseExterior.userData.signature!==signature){
      if(state.houseExterior)state.scene.remove(state.houseExterior);
      state.houseExterior=new THREE.Group();
      const ground=buildingGround(house,rotationY);
      state.houseExterior.position.y=ground.base;
      state.houseExterior.userData.signature=signature;
      setCullBounds(state.houseExterior,house.x,height/2,house.z,
        Math.hypot(house.w/2,height/2,house.d/2)+.35);
      state.scene.add(state.houseExterior);
      const model=source.model(`building:${key}`);
      addBuildingFoundation(state.houseExterior,house.x,house.z,house.w,house.d,rotationY,0,ground.low-ground.base);
      addBuildingSteps(state.houseExterior,house,rotationY,ground.base,house.x,house.z,ground.base);
      if(!modelParts(state.houseExterior,model,{x:house.x,z:house.z},
        {x:house.w,y:height,z:house.d},house.col,rotationY,homeEntryOpening(key))){
        box(state.houseExterior,house.x,height/2,house.z,house.w,height,house.d,house.col);
      }
    }
  }
  const floor=source.interiorFloor(room);
  if(!floor)return;
  state.roomFloorInfo={cx:floor.cx||0,cz:floor.cz||0,w:floor.w,d:floor.d};
  const signature=JSON.stringify({room,entrySide:floor.entrySide,dw:floor.dw,zones:floor.zones,walls:floor.walls,
    objects:floor.objects.map(o=>[o.k,o.x,o.z,o.w,o.d,o.h,o.rot,o.c,o.placedUid])});
  if(signature===state.roomSignature)return;
  state.roomId=room;
  state.roomSignature=signature;
  state.interiorWallColliders=[];
  state.interiorGroup.clear();
  const g=state.interiorGroup;
  box(g,floor.cx,-.04,floor.cz,floor.w,.08,floor.d,'#8c6b4e');
  for(const zone of floor.zones){
    box(g,zone.x+zone.w/2,.012,zone.z+zone.d/2,zone.w,.025,zone.d,
      zone.floorCol||zone.c||'#c28b5b');
  }
  const wallColor=floor.wc||'#fef3c7';
  for(const wall of interiorWallSections(floor))
    box(g,wall.x,wall.y,wall.z,wall.w,wall.h,wall.d,wallColor);
  const trim=`#${new THREE.Color(wallColor).multiplyScalar(.62).getHexString()}`;
  const x0=floor.cx-floor.w/2,x1=floor.cx+floor.w/2;
  const z0=floor.cz-floor.d/2,z1=floor.cz+floor.d/2;
  for(const z of [z0,z1]){
    box(g,floor.cx,.14,z,floor.w,.22,.075,trim);
    box(g,floor.cx,2.54,z,floor.w,.12,.09,trim);
  }
  for(const x of [x0,x1]){
    box(g,x,.14,floor.cz,.075,.22,floor.d,trim);
    box(g,x,2.54,floor.cz,.09,.12,floor.d,trim);
  }
  const entry=floor.entrySide||'north',doorWidth=Math.max(.8,floor.dw||1.8);
  const horizontal=entry==='north'||entry==='south';
  const doorX=entry==='east'?x1:entry==='west'?x0:floor.cx;
  const doorZ=entry==='north'?z1:entry==='south'?z0:floor.cz;
  for(const sign of [-1,1])box(g,
    doorX+(horizontal?sign*doorWidth/2:0),1.12,
    doorZ+(horizontal?0:sign*doorWidth/2),
    horizontal?.09:.14,2.24,horizontal?.14:.09,trim);
  box(g,doorX,2.25,doorZ,horizontal?doorWidth:.14,.12,horizontal?.14:doorWidth,trim);
  box(g,doorX,.018,doorZ,horizontal?doorWidth:.55,.035,horizontal?.55:doorWidth,'#b89b72');
  const lightColor='#fff2c2';
  for(const x of [floor.cx-floor.w*.25,floor.cx+floor.w*.25]){
    if(floor.w<6&&x!==floor.cx-floor.w*.25)continue;
    box(g,x,2.5,floor.cz,Math.min(1.25,floor.w*.18),.06,.32,lightColor);
    box(g,x,2.43,floor.cz,Math.min(.85,floor.w*.13),.035,.2,'#fff9e8');
  }
  for(const wall of floor.walls){
    const wx=(wall[0]+wall[2])/2,wz=(wall[1]+wall[3])/2;
    const ww=Math.max(.08,wall[2]-wall[0]),wd=Math.max(.08,wall[3]-wall[1]),wh=wall[4]||2.4;
    box(g,wx,wh/2,wz,ww,wh,wd,wall[5]||wallColor);
    state.interiorWallColliders.push({x:wx,z:wz,w:ww,d:wd,y0:0,y1:wh,rotationY:0});
  }
  for(const o of floor.objects){
    if(!Number.isFinite(o.x)||!Number.isFinite(o.z))continue;
    const pose=interiorObjectPose(o),dims=pose.bounds;
    if(o.k==='stairs'){
      const steps=new THREE.Group();steps.position.set(o.x,0,o.z);
      steps.rotation.y=pose.rotationY;g.add(steps);
      for(let i=0;i<4;i++)box(steps,0,(i+1)*dims.y/8,
        -dims.z/2+(i+.5)*dims.z/4,dims.x,(i+1)*dims.y/4,dims.z/4,'#8b775c');
      continue;
    }
    if(o.k==='door'){
      const frame=new THREE.Group();frame.position.set(o.x,0,o.z);
      frame.rotation.y=pose.rotationY;g.add(frame);
      for(const sign of [-1,1])box(frame,sign*dims.x/2,dims.y/2,0,.07,dims.y,Math.max(.1,dims.z),o.c||trim);
      box(frame,0,dims.y-.06,0,dims.x,.12,Math.max(.1,dims.z),o.c||trim);
      continue;
    }
    if(!modelParts(g,source.model(`furniture:${source.furnitureKey(o)}`),
      {x:o.x,z:o.z},dims,o.c||'#64748b',pose.rotationY)){
      const fallback=new THREE.Group();fallback.position.set(o.x,0,o.z);
      fallback.rotation.y=pose.rotationY;g.add(fallback);
      box(fallback,0,dims.y/2,0,dims.x,dims.y,dims.z,o.c||'#64748b');
    }
  }
}
function refreshGroundTexture(force=false){
  const data=source.groundTexture(),bounds=state.world.bounds;
  if(!data||!data.canvas)throw new Error('Falta la textura base del terreno para la vista 3D.');
  if(!force&&state.groundRevision===data.revision)return;
  const x=(bounds.x0-data.x0)*data.pixelsPerUnit;
  const z=(bounds.z0-data.z0)*data.pixelsPerUnit;
  const width=(bounds.x1-bounds.x0)*data.pixelsPerUnit;
  const depth=(bounds.z1-bounds.z0)*data.pixelsPerUnit;
  if(![x,z,width,depth].every(Number.isFinite)||x<0||z<0||width<=0||depth<=0||
     x+width>data.canvas.width||z+depth>data.canvas.height)
    throw new Error('Los límites de la textura no cubren el área 3D habilitada.');
  const context=state.groundCanvas.getContext('2d');
  context.clearRect(0,0,state.groundCanvas.width,state.groundCanvas.height);
  context.drawImage(data.canvas,x,z,width,depth,0,0,
    state.groundCanvas.width,state.groundCanvas.height);
  state.groundRevision=data.revision;
  state.groundTexture.needsUpdate=true;
}
function makeGroundDetailTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const context=canvas.getContext('2d');
  const image=context.createImageData(128,128);
  let seed=137;
  for(let i=0;i<image.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=92+(seed>>>24)*.28;
    image.data[i]=image.data[i+1]=image.data[i+2]=grain;
    image.data[i+3]=255;
  }
  context.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=true;
  return texture;
}
function addGroundSurface(){
  const b=state.world.bounds;
  const width=b.x1-b.x0,depth=b.z1-b.z0,maxTextureSize=1024;
  const aspect=width/depth;
  state.groundCanvas=document.createElement('canvas');
  state.groundCanvas.width=Math.max(1,Math.round(maxTextureSize*Math.min(1,aspect)));
  state.groundCanvas.height=Math.max(1,Math.round(maxTextureSize*Math.min(1,1/aspect)));
  state.groundTexture=new THREE.CanvasTexture(state.groundCanvas);
  state.groundTexture.colorSpace=THREE.SRGBColorSpace;
  state.groundTexture.minFilter=THREE.LinearMipmapLinearFilter;
  state.groundTexture.magFilter=THREE.LinearFilter;
  state.groundTexture.generateMipmaps=true;
  state.groundDetailTexture=makeGroundDetailTexture();
  const anisotropy=Math.min(8,state.renderer.capabilities.getMaxAnisotropy());
  state.groundTexture.anisotropy=anisotropy;
  state.groundDetailTexture.anisotropy=anisotropy;
  state.groundDetailTexture.repeat.set(width/4,depth/4);
  const lamps=state.world.poles.filter(([, ,variant])=>variant<.5)
    .slice(0,groundShaderLampLimit)
    .map(([x,z])=>new THREE.Vector2((x-b.x0)/width,1-(z-b.z0)/depth));
  const lampCount=lamps.length;
  while(lamps.length<groundShaderLampLimit)lamps.push(new THREE.Vector2());
  state.groundMaterial=new THREE.MeshPhongMaterial({
    map:state.groundTexture,bumpMap:state.groundDetailTexture,bumpScale:.018,
    toneMapped:false,specular:'#202020',shininess:8
  });
  state.groundMaterial.onBeforeCompile=shader=>{
    shader.uniforms.uPilotDaylight={value:1};
    shader.uniforms.uPilotNight={value:0};
    shader.uniforms.uPilotLampPositions={value:lamps};
    shader.uniforms.uPilotLampCount={value:lampCount};
    shader.uniforms.uGroundDetail={value:state.groundDetailTexture};
    shader.uniforms.uDetailRepeat={value:new THREE.Vector2(width/4,depth/4)};
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <common>',
      '#include <common>\nuniform float uPilotDaylight;\nuniform float uPilotNight;\nuniform vec2 uPilotLampPositions[16];\nuniform int uPilotLampCount;\nuniform sampler2D uGroundDetail;\nuniform vec2 uDetailRepeat;');
    shader.fragmentShader=shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
       float groundGrain = texture2D(uGroundDetail, vMapUv * uDetailRepeat).r;
       diffuseColor.rgb *= 1.0 + (groundGrain - 0.5) * 0.18;
       float pilotDayMix = smoothstep(0.04, 0.5, uPilotDaylight);
       diffuseColor.rgb *= mix(vec3(0.58, 0.68, 0.86), vec3(1.0), pilotDayMix);
       for (int i = 0; i < 16; i++) {
         if (i >= uPilotLampCount) break;
         float lampDistance = distance(vMapUv, uPilotLampPositions[i]);
         float lampGlow = 1.0 - smoothstep(0.0, 0.065, lampDistance);
         diffuseColor.rgb += vec3(1.0, 0.52, 0.24) * lampGlow * uPilotNight * 0.24;
       }`);
    state.groundShader=shader;
  };
  state.groundMaterial.customProgramCacheKey=()=> 'isla-ground-dynamic-light-v3';
  refreshGroundTexture(true);
}
function addExploreMarker(){
  const marker=new THREE.Group();
  const ring=new THREE.Mesh(new THREE.RingGeometry(.5,.7,28),
    new THREE.MeshBasicMaterial({color:'#38bdf8',transparent:true,opacity:.85,
      depthWrite:false,side:THREE.DoubleSide}));
  ring.rotation.x=-Math.PI/2;
  ring.position.y=.035;
  const diamond=new THREE.Mesh(new THREE.OctahedronGeometry(.28),
    new THREE.MeshBasicMaterial({color:'#7dd3fc',transparent:true,opacity:.9,depthWrite:false}));
  diamond.position.y=2.2;
  marker.add(ring,diamond);
  marker.visible=false;
  state.worldGroup.add(marker);
  state.exploreMarker=marker;
}
function addStreetScenery(){
  const world=state.world,group=state.worldGroup;
  for(const [x,z] of world.palms){
    const palm=new THREE.Group();
    palm.position.set(x,terrainHeightAt(x,z),z);
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.11,.19,3.4,7),material('#a47148'));
    trunk.position.y=1.7;
    palm.add(trunk);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3;
      const leaf=box(palm,Math.sin(angle)*.8,3.3,Math.cos(angle)*.8,.48,.08,2.05,
        i%2?'#38b000':'#40916c');
      leaf.rotation.y=angle;
      leaf.rotation.x=-.28;
    }
    setCullBounds(palm,0,2,0,4);
    group.add(palm);
    state.sceneryGroups.push(palm);
  }
  const lampBulbGeometry=new THREE.SphereGeometry(.11,8,6);
  for(const [x,z,variant] of world.poles){
    const pole=new THREE.Group();
    const groundY=terrainHeightAt(x,z);
    pole.position.set(x,groundY,z);
    box(pole,0,3,0,.23,6,.23,'#6b4a2e');
    box(pole,0,5.86,0,1.8,.17,.19,'#6b4a2e');
    if(variant<.5){
      box(pole,.32,5.95,0,.5,.11,.24,'#ddd6b5');
      const bulb=new THREE.Mesh(lampBulbGeometry,streetLampBulbMaterial);
      bulb.position.set(.32,5.82,.08);
      pole.add(bulb);
      const halo=new THREE.Sprite(lampHaloMaterial);
      halo.position.set(.32,5.82,.08);
      halo.scale.set(3.1,3.1,1);
      pole.add(halo);
      state.streetLamps.push({
        x:x+.32,y:groundY+5.82,z:z+.08,color:'#ffc987',intensity:5.2,distance:15.5
      });
    }
    if(variant>.55)box(pole,.43,5.2,0,.5,.7,.3,'#8d99ae');
    setCullBounds(pole,0,3,0,4);
    group.add(pole);
    state.sceneryGroups.push(pole);
  }
  const bulbGeometry=new THREE.SphereGeometry(.14,8,6);
  for(const light of world.trafficLights){
    const signal=new THREE.Group();
    const groundY=terrainHeightAt(light.x,light.z);
    signal.position.set(light.x,groundY,light.z);
    const direction=light.ax==='z'?1:-1;
    box(signal,0,2.3,0,.2,4.6,.2,'#334155');
    box(signal,direction*.62,4.5,0,1.25,.16,.2,'#334155');
    box(signal,direction*.85,3.84,0,.52,1.22,.35,'#0f172a');
    const bulbs={};
    for(const [phase,y,color] of [['r',4.2,'#ef4444'],['y',3.84,'#facc15'],['g',3.48,'#22c55e']]){
      const bulb=new THREE.Mesh(bulbGeometry,material('#1e293b'));
      bulb.position.set(direction*.85,y,.2);
      signal.add(bulb);
      bulbs[phase]={mesh:bulb,color,
        x:light.x+direction*.85,y:groundY+y,z:light.z+.2};
    }
    group.add(signal);
    setCullBounds(signal,0,2.5,0,4);
    state.sceneryGroups.push(signal);
    state.trafficHeads.push({light,bulbs});
  }
  updateTrafficLights();
}
function updateTrafficLights(){
  for(const {light,bulbs} of state.trafficHeads){
    const phase=source.trafficPhase(light);
    for(const [key,bulb] of Object.entries(bulbs))
      bulb.mesh.material=phase===key?trafficSignalMaterials[key]:material('#1e293b');
  }
}
function createLocalLightPool(){
  for(let i=0;i<12;i++){
    const light=new THREE.PointLight('#ffc987',0,16,2);
    state.localLights.push(light);
    state.scene.add(light);
  }
}
function addOverheadWires(){
  const wireMaterial=new THREE.MeshBasicMaterial({color:'#1a1410',toneMapped:false});
  const pennantColors=['#ff006e','#f8fafc','#ffbe0b'];
  for(const wire of state.world.wires){
    const start=new THREE.Vector3(wire[0],wire[1],wire[2]);
    const end=new THREE.Vector3(wire[3],wire[4],wire[5]);
    start.y+=terrainHeightAt(start.x,start.z);
    end.y+=terrainHeightAt(end.x,end.z);
    const length=Math.hypot(end.x-start.x,end.z-start.z);
    if(length<.1)continue;
    const control=new THREE.Vector3((start.x+end.x)/2,
      (start.y+end.y)/2-(Math.max(0,Number(wire[6])||0)*length*.24),
      (start.z+end.z)/2);
    const curve=new THREE.QuadraticBezierCurve3(start,control,end);
    const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,
      Math.max(8,Math.min(32,Math.ceil(length*2))),.018,3,false),wireMaterial);
    setCullBounds(cable,(start.x+end.x)/2,(start.y+end.y)/2,(start.z+end.z)/2,length*.65+2);
    state.worldGroup.add(cable);
    state.sceneryGroups.push(cable);
    if(!wire[7])continue;
    const positions=[],colors=[];
    const dx=end.x-start.x,dz=end.z-start.z;
    const halfWidth=.11;
    for(let i=0;i<3;i++){
      const point=curve.getPoint((i+1)/4);
      const px=-dz/length*halfWidth,pz=dx/length*halfWidth;
      positions.push(point.x-px,point.y,point.z-pz,
        point.x+px,point.y,point.z+pz,point.x,point.y-.32,point.z);
      const color=new THREE.Color(pennantColors[i]);
      for(let j=0;j<3;j++)colors.push(color.r,color.g,color.b);
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const flags=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({
      vertexColors:true,side:THREE.DoubleSide,toneMapped:false
    }));
    state.worldGroup.add(flags);
    setCullBounds(flags,(start.x+end.x)/2,(start.y+end.y)/2,(start.z+end.z)/2,length*.65+2);
    state.sceneryGroups.push(flags);
  }
}
function makeBuilding(entity){
  const group=new THREE.Group();
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
  const key=entity.ref?source.buildingKey(entity.ref):entity.category||'barrio';
  const h=buildingHeight(entity,key),rotationY=source.buildingRotation(entity);
  const {base,low}=buildingGround(entity,rotationY);
  if(!modelParts(group,source.model(`building:${key}`),{x:0,y:base,z:0},
    {x:w,y:h,z:d},color,rotationY)){
    const shell=new THREE.Group();
    shell.position.y=base;
    shell.rotation.y=rotationY;
    box(shell,0,h/2,0,w,h,d,color);
    box(shell,0,h+.15,0,w+.35,.3,d+.35,'#624f46');
    box(shell,0,.95,d/2+.06,.95,1.9,.1,'#483c35');
    group.add(shell);
  }
  addBuildingFoundation(group,0,0,w,d,rotationY,base,low);
  addBuildingSteps(group,entity,rotationY,base);
  group.position.set(entity.x,0,entity.z);
  setCullBounds(group,0,base+h/2,0,Math.hypot(w/2,h/2,d/2)+.35);
  group.userData.signature=[entity.x,entity.z,w,d,h,base,color,key,rotationY].join('|');
  return group;
}
function syncOutdoorObjects(){
  const seen=new Set();
  const player=source.frame().player;
  for(const object of source.outdoorObjects()){
    if(Math.hypot(object.x-player.x,object.z-player.z)>state.streamRadius+16)continue;
    seen.add(object.id);
    const signature=[object.key,object.x,object.z,object.bounds.x,
      object.bounds.y,object.bounds.z,object.color,object.rotation].join('|');
    const current=state.objectGroups.get(object.id);
    if(current&&current.userData.signature===signature)continue;
    if(current)state.scene.remove(current);
    const group=new THREE.Group();
    if(!modelParts(group,source.model(object.key),{x:object.x,z:object.z},
      object.bounds,object.color,(Number(object.rotation)||0)*Math.PI/180)){
      if(!state.missingModelWarnings.has(object.key)){
        console.warn(`Modelo 3D ausente para ${object.key}; se muestra un volumen provisional.`);
        state.missingModelWarnings.add(object.key);
      }
      const {x:width,y:height,z:depth}=object.bounds;
      const fallback=box(group,object.x,height/2,object.z,width,height,depth,object.color||'#64748b');
      fallback.rotation.y=(Number(object.rotation)||0)*Math.PI/180;
    }
    const {x:width,y:height,z:depth}=object.bounds;
    setCullBounds(group,object.x,height/2,object.z,
      Math.hypot(width/2,height/2,depth/2)+.2);
    group.position.y=terrainHeightAt(object.x,object.z);
    group.userData.signature=signature;
    state.scene.add(group);
    state.objectGroups.set(object.id,group);
  }
  for(const [id,group] of state.objectGroups){
    if(seen.has(id))continue;
    state.scene.remove(group);
    state.objectGroups.delete(id);
  }
}
function windowHash(value){
  let hash=2166136261;
  for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619);
  return hash>>>0;
}
function syncBuildingWindows(entities,house){
  const buildings=house&&!entities.some(entity=>entity.id===house.id)
    ?entities.concat(house):entities;
  const signature=JSON.stringify(buildings.map(entity=>[
    entity.id,entity.x,entity.z,entity.w,entity.d,
    buildingHeight(entity,entity.ref?source.buildingKey(entity.ref):entity.category||'barrio'),
    entity.elevation,source.buildingRotation(entity)
  ]));
  if(signature===state.buildingWindowSignature)return;
  state.buildingWindowSignature=signature;
  if(state.buildingWindowMesh)state.worldGroup.remove(state.buildingWindowMesh);
  if(state.litBuildingWindowMesh)state.worldGroup.remove(state.litBuildingWindowMesh);
  const windows=[];
  for(const entity of buildings){
    const width=Math.max(1,Number(entity.w)||4);
    const depth=Math.max(1,Number(entity.d)||4);
    const key=entity.ref?source.buildingKey(entity.ref):entity.category||'barrio';
    const height=buildingHeight(entity,key);
    const rotationY=source.buildingRotation(entity);
    const {base}=buildingGround(entity,rotationY);
    const c=Math.cos(rotationY),s=Math.sin(rotationY);
    const panelWidth=Math.min(.82,width*.3,depth*.3);
    const panelHeight=Math.min(.55,Math.max(.32,height*.17));
    const y=base+Math.max(.7,Math.min(height-.4,height*.64));
    const faces=[
      {x:0,z:-depth/2-.025,yaw:0,width:Math.min(.82,width*.3)},
      {x:0,z:depth/2+.025,yaw:0,width:Math.min(.82,width*.3)},
      {x:-width/2-.025,z:0,yaw:Math.PI/2,width:Math.min(.82,depth*.3)},
      {x:width/2+.025,z:0,yaw:Math.PI/2,width:Math.min(.82,depth*.3)}
    ];
    faces.forEach((face,index)=>{
      const lit=windowHash(`${entity.id||entity.x}:${index}`)%100<34;
      windows.push({
        x:entity.x+face.x*c+face.z*s,
        y,
        z:entity.z-face.x*s+face.z*c,
        rotation:rotationY+face.yaw,
        width:face.width||panelWidth,
        height:panelHeight,
        lit
      });
    });
  }
  const createMesh=(entries,material)=>{
    if(!entries.length)return null;
    const mesh=new THREE.InstancedMesh(windowGeometry,material,entries.length);
    entries.forEach((entry,index)=>{
      windowPosition.set(entry.x,entry.y,entry.z);
      windowScale.set(entry.width,entry.height,1);
      windowQuaternion.setFromAxisAngle(windowUp,entry.rotation);
      windowMatrix.compose(windowPosition,windowQuaternion,windowScale);
      mesh.setMatrixAt(index,windowMatrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
    state.worldGroup.add(mesh);
    return mesh;
  };
  state.buildingWindowMesh=createMesh(windows.filter(window=>!window.lit),buildingWindowDarkMaterial);
  const litWindows=windows.filter(window=>window.lit);
  state.litBuildingWindowMesh=createMesh(litWindows,buildingWindowLitMaterial);
  state.buildingWindowSources=litWindows.map(window=>({
    x:window.x,y:window.y,z:window.z,color:'#ffb866',intensity:1.6,distance:7
  }));
}
function syncBuildings(){
  const seen=new Set();
  const house=source.house();
  const entities=source.buildings();
  const player=source.frame().player;
  const nearby=entities.filter(entity=>Math.hypot(entity.x-player.x,entity.z-player.z)
    <=state.streamRadius+Math.max(Number(entity.w)||0,Number(entity.d)||0)+16);
  for(const entity of nearby){
    if(house&&Math.abs(entity.x-house.x)<.01&&Math.abs(entity.z-house.z)<.01)continue;
    seen.add(entity.id);
    const current=state.buildingGroups.get(entity.id);
    const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
    const key=entity.ref?source.buildingKey(entity.ref):entity.category||'barrio';
    const rotationY=source.buildingRotation(entity),height=buildingHeight(entity,key);
    const signature=[entity.x,entity.z,Math.max(1,Number(entity.w)||4),Math.max(1,Number(entity.d)||4),
      height,Number(entity.elevation)||0,color,key,rotationY].join('|');
    if(current&&current.userData.signature===signature)continue;
    if(current)state.scene.remove(current);
    const group=makeBuilding(entity);
    state.scene.add(group);
    state.buildingGroups.set(entity.id,group);
  }
  for(const [id,group] of state.buildingGroups){
    if(seen.has(id))continue;
    state.scene.remove(group);
    state.buildingGroups.delete(id);
  }
  const colliderList=[];
  const pushCollider=entity=>{
    if(!entity||!Number.isFinite(entity.x)||!Number.isFinite(entity.z))return;
    const base=buildingGround(entity,source.buildingRotation(entity)).base;
    const key=entity.ref?source.buildingKey(entity.ref):entity.category||'barrio';
    const h=buildingHeight(entity,key);
    colliderList.push({
      x:entity.x,z:entity.z,
      w:Math.max(1,Number(entity.w)||4),
      d:Math.max(1,Number(entity.d)||4),
      y0:base,y1:base+h+.25,
      rotationY:source.buildingRotation(entity)
    });
  };
  for(const entity of entities)pushCollider(entity);
  if(house&&!entities.some(entity=>Math.abs(entity.x-house.x)<.01&&Math.abs(entity.z-house.z)<.01))
    pushCollider(house);
  state.buildingColliders=colliderList;
  syncOutdoorObjects();
  syncBuildingWindows(nearby,house&&Math.hypot(house.x-player.x,house.z-player.z)<state.streamRadius+16?house:null);
  syncInterior(source.frame().roomId||'casa_barrio_ground');
}
function resize(){
  if(!state.renderer)return;
  const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
  state.renderer.setSize(width,height,false);
  state.camera.aspect=width/height;
  state.camera.updateProjectionMatrix();
  state.protagonist3d?.setViewport(width,height);
}
function initialize(){
  if(state.renderer)return true;
  try{
    const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    renderer.setClearColor('#b7d9da');
    state.renderer=renderer;
    state.scene=new THREE.Scene();
    state.worldGroup=new THREE.Group();
    state.scene.add(state.worldGroup);
    state.world=source.staticWorld();
    state.worldHorizon=computeWorldHorizon(state.world.bounds);
    state.scene.fog=new THREE.Fog(
      '#b7d9da',state.worldHorizon.fogNear,state.worldHorizon.fogFar
    );
    state.camera=new THREE.PerspectiveCamera(60,innerWidth/Math.max(1,innerHeight),
      .1,state.worldHorizon.cameraFar);
    const sun=new THREE.DirectionalLight('#fff4db',2.35);
    sun.position.set(-20,45,-25);
    state.scene.add(sun);
    state.sun=sun;
    const fillLight=new THREE.DirectionalLight('#9ec9e6',.58);
    fillLight.position.set(24,28,26);
    state.scene.add(fillLight);
    state.fillLight=fillLight;
    const ambient=new THREE.HemisphereLight('#b9dcf2','#6c7a62',1.25);
    state.scene.add(ambient);
    state.ambient=ambient;
    state.lampHaloMaterial=lampHaloMaterial;
    state.skyDome=createSkyDome(THREE);
    state.scene.add(state.skyDome.mesh);
    state.backdrop=createDistantBackdrop(THREE,state.world.bounds);
    state.worldGroup.add(state.backdrop.group);
    createLocalLightPool();
    const b=state.world.bounds;
    addGroundSurface();
    state.ambientDetails=createAmbientDetails(THREE,state.world,terrainHeightAt,source.buildings());
    state.worldGroup.add(state.ambientDetails.root);
    const initial=source.frame().player;
    updateTerrainTiles(initial.x,initial.z);
    addExploreMarker();
    addStreetScenery();
    addOverheadWires();
    state.playerCard=createCharacterCard();
    state.scene.add(state.playerCard.sprite);
    state.scene.add(state.playerCard.shadow);
    state.protagonist3d=createCartoonProtagonist(THREE);
    state.protagonist3d.root.visible=false;
    setCullBounds(state.protagonist3d.root,0,1.7,0,2.4);
    state.scene.add(state.protagonist3d.root);
    state.protagonistStudio=createProtagonistStudio(THREE,{
      renderer:state.renderer,gameScene:state.scene,actor:state.protagonist3d
    });
    state.protagonistLab=createProtagonistLab({
      actor:state.protagonist3d,
      studio:state.protagonistStudio,
      onToggle:()=>setProtagonist3D(!state.protagonist3dEnabled),
      onOrbit:()=>setOrbitCamera(!state.orbitCamera),
      onZoom:value=>{
        if(!state.orbitCamera)setOrbitCamera(true);
        orbitDistance=value;
        lastManualOrbitAt=performance.now();
      },
      onLighting:value=>{state.protagonistLightingOverride=value},
      onAnimation:value=>{
        state.protagonistAnimationOverride=value==='auto'?null:value;
        if(value!=='auto')state.protagonist3d.setAnimation(value);
      },
      onBenchmark:benchmarkProtagonist
    });
    state.vehicles=new THREE.InstancedMesh(boxGeometry,material('#468a9d'),80);
    state.vehicles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    state.scene.add(state.vehicles);
    syncBuildings();
    resize();
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      toggle(false);
      window.ISLA_THREE?.disableAuto?.();
    });
    return true;
  }catch(error){
    console.error('Vista 3D no disponible:',error);
    if(state.renderer){state.renderer.dispose();state.renderer=null}
    state.buildingGroups.clear();
    state.objectGroups.clear();
    state.vehicleGroups.clear();
    state.interiorGroup=null;
    state.houseExterior=null;
    state.trafficHeads=[];
    state.streetLamps=[];
    state.localLights=[];
    state.playerCard=null;
    state.protagonist3d=null;
    state.protagonistLab=null;
    state.protagonistStudio=null;
    state.roomSignature='';
    state.groundRevision=-1;
    return false;
  }
}
const matrix=new THREE.Matrix4();
const position=new THREE.Vector3();
const scale=new THREE.Vector3();
const rotation=new THREE.Quaternion();
const vehicleEuler=new THREE.Euler(0,0,0,'YXZ');
function fillInstances(mesh,items,kind,ridingVehicle=null,vehicleHeading=null){
  let count=0;
  for(const item of items){
    const x=Number(kind==='npc'?(item.px??item.x):item.x);
    const z=Number(kind==='npc'?(item.pz??item.z):item.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||!source.isPilotPoint(x,z))continue;
    if(count>=mesh.instanceMatrix.count)break;
    const w=Math.max(.5,Number(item.wd)||1.5);
    const h=1.2;
    const d=Math.max(.8,Number(item.len)||2.6);
    const direction=item.dir<0?-1:1;
    const angle=item===ridingVehicle&&Number.isFinite(vehicleHeading)
      ?vehicleHeading:(item.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
    const pose=terrainVehiclePose(x,z,w,d,angle);
    const groundY=pose.height;
    if(kind==='vehicle'&&!cameraFrustum.intersectsSphere(
      x,groundY+h/2,z,Math.hypot(w/2,h/2,d/2)
    ))continue;
    position.set(x,groundY+h/2,z);
    scale.set(w,h,d);
    if(kind==='vehicle'){
      vehicleEuler.set(pose.pitch,angle,pose.roll);
      rotation.setFromEuler(vehicleEuler);
    }else rotation.identity();
    matrix.compose(position,rotation,scale);
    mesh.setMatrixAt(count++,matrix);
  }
  mesh.count=count;
  mesh.instanceMatrix.needsUpdate=true;
}
function syncVehicleModels(vehicles,ridingVehicle=null,vehicleHeading=null){
  const seen=new Set(),fallback=[];
  for(const vehicle of vehicles){
    const x=Number(vehicle.x),z=Number(vehicle.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||!source.isPilotPoint(x,z))continue;
    const model=source.model(`vehicle:${vehicle.t}`);
    if(!model){fallback.push(vehicle);continue}
    seen.add(vehicle);
    const width=Math.max(.1,Number(vehicle.wd)||model.bounds.x);
    const length=Math.max(.1,Number(vehicle.len)||model.bounds.z);
    const signature=[vehicle.t,width,length,vehicle.c].join('|');
    let group=state.vehicleGroups.get(vehicle);
    if(!group||group.userData.signature!==signature){
      if(group)state.scene.remove(group);
      group=new THREE.Group();
      modelParts(group,model,{x:0,z:0},
        {x:width,y:model.bounds.y,z:length},vehicle.c||'#64748b');
      const lampY=Math.min(1.05,Math.max(.7,model.bounds.y*.48));
      for(const side of [-1,1]){
        const headlamp=new THREE.Mesh(vehicleHeadlampGeometry,vehicleHeadlampMaterial);
        headlamp.name=`vehicle-headlamp-${side}`;
        headlamp.position.set(side*width*.32,lampY,length/2+.09);
        group.add(headlamp);
        const taillamp=new THREE.Mesh(vehicleTaillampGeometry,vehicleTaillampMaterial);
        taillamp.name=`vehicle-taillamp-${side}`;
        taillamp.position.set(side*width*.32,lampY,-length/2-.08);
        group.add(taillamp);
      }
      const scaleY=model.keepProportions?Math.min(width/model.bounds.x,length/model.bounds.z,1):1;
      group.userData.restOffset=Math.min(...model.parts.map(part=>
        (part.position.y-part.size.y/2)*scaleY));
      setCullBounds(group,0,model.bounds.y/2-group.userData.restOffset,0,
        Math.hypot(width/2,model.bounds.y/2,length/2)+1.4);
      group.userData.signature=signature;
      state.scene.add(group);
      state.vehicleGroups.set(vehicle,group);
    }
    const showRider=!vehicle.down&&!vehicle.out&&
      (vehicle===ridingVehicle||vehicle.t==='moto'||(vehicle.t==='bici'&&vehicle.st==='drive'));
    if(showRider&&!group.userData.rider){
      group.userData.rider=createVehicleRider(THREE,vehicle,vehicle===ridingVehicle);
      group.add(group.userData.rider);
    }else if(!showRider&&group.userData.rider){
      group.remove(group.userData.rider);
      group.userData.rider=null;
    }
    if(group.userData.rider)
      group.userData.rider.rotation.z=Math.max(-.16,Math.min(.16,-(Number(vehicle.lean)||0)*.22));
    const direction=vehicle.dir<0?-1:1;
    const angle=vehicle===ridingVehicle&&Number.isFinite(vehicleHeading)
      ?vehicleHeading
      :(vehicle.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
    const pose=terrainVehiclePose(x,z,width,length,angle);
    group.position.set(x,pose.height
      -group.userData.restOffset*(1-(Number(vehicle.hoverLift)||0)),z);
    group.rotation.order='YXZ';
    group.rotation.set(pose.pitch,angle,pose.roll);
  }
  for(const [vehicle,group] of state.vehicleGroups){
    if(seen.has(vehicle))continue;
    state.scene.remove(group);
    state.vehicleGroups.delete(vehicle);
  }
  fillInstances(state.vehicles,fallback,'vehicle',ridingVehicle,vehicleHeading);
}
function createCharacterCard(){
  const surface=document.createElement('canvas');
  surface.width=128;
  surface.height=160;
  const texture=new THREE.CanvasTexture(surface);
  texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Mesh(characterCardGeometry,new THREE.MeshBasicMaterial({
    map:texture,transparent:true,alphaTest:.005,depthWrite:false
  }));
  sprite.scale.set(2.3,3.1,1);
  setCullBounds(sprite,0,0,0,2);
  return{surface,texture,sprite,shadow:createCharacterShadow(),lastPaint:0,
    lastViewKey:null,lastWorldPosition:null};
}
const shadowCanvas=document.createElement('canvas');
shadowCanvas.width=shadowCanvas.height=64;
const shadowContext=shadowCanvas.getContext('2d');
const shadowGradient=shadowContext.createRadialGradient(32,32,1,32,32,32);
shadowGradient.addColorStop(0,'rgba(0,0,0,.32)');
shadowGradient.addColorStop(.45,'rgba(0,0,0,.16)');
shadowGradient.addColorStop(1,'rgba(0,0,0,0)');
shadowContext.fillStyle=shadowGradient;
shadowContext.fillRect(0,0,64,64);
const shadowTexture=new THREE.CanvasTexture(shadowCanvas);
shadowTexture.colorSpace=THREE.SRGBColorSpace;
const characterCardGeometry=new THREE.PlaneGeometry(1,1);
const shadowGeometry=new THREE.PlaneGeometry(1,1);
const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,
  depthWrite:false,toneMapped:false});
function createCharacterShadow(){
  const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial.clone());
  shadow.rotation.x=-Math.PI/2;
  shadow.position.y=.17;
  shadow.scale.set(1.45,.62,1);
  shadow.renderOrder=1;
  setCullBounds(shadow,0,0,0,.9);
  return shadow;
}
function updateCharacters(frame,now,daylight,delta){
  const player=state.playerCard;
  const focusX=state.orbitCamera?state.camera.position.x:frame.player.x;
  const focusZ=state.orbitCamera?state.camera.position.z:frame.player.z;
  const playerGround=frame.insideRoom?0:terrainHeightAt(frame.player.x,frame.player.z);
  const characterLight=.5+Math.max(0,Math.min(1,daylight))*.5;
  player.sprite.visible=!frame.riding&&!state.protagonist3dEnabled;
  player.shadow.visible=!frame.riding;
  player.sprite.position.set(frame.player.x,playerGround+1.55,frame.player.z);
  player.shadow.position.y=playerGround+.17;
  player.shadow.position.x=frame.player.x;
  player.shadow.position.z=frame.player.z;
  player.sprite.material.color.setScalar(characterLight);
  const protagonist=state.protagonist3d;
  if(protagonist){
    protagonist.root.visible=!frame.riding&&state.protagonist3dEnabled;
    const previous=state.protagonistLastPosition;
    const dx=previous?frame.player.x-previous.x:0,dz=previous?frame.player.z-previous.z:0;
    const heading=Math.hypot(dx,dz)>.001?Math.atan2(dx,dz):undefined;
    const cameraYaw=Math.atan2(
      state.camera.position.x-frame.player.x,state.camera.position.z-frame.player.z
    )-protagonist.root.rotation.y;
    if(state.protagonistAnimationOverride===null)
      protagonist.setAnimation(frame.player.mv||Math.hypot(dx,dz)>.001?'walk':'idle');
    protagonist.update({...frame.player,heading,cameraYaw},delta,now*.001);
    protagonist.root.position.y+=playerGround;
    state.protagonistLastPosition={x:frame.player.x,z:frame.player.z};
  }
  const playerView=resolveCardView({
    x:frame.player.x,z:frame.player.z,
    worldYaw:inferWorldFacing(frame.player,player.lastWorldPosition),
    camX:state.camera.position.x,camZ:state.camera.position.z
  });
  player.sprite.rotation.y=playerView.billboardYaw;
  if(!frame.riding&&!state.protagonist3dEnabled&&
      (playerView.key!==player.lastViewKey||now-player.lastPaint>120)){
    source.renderCharacterCard(frame.player,player.surface,true,playerView);
    player.texture.needsUpdate=true;
    player.lastPaint=now;
    player.lastViewKey=playerView.key;
  }
  player.lastWorldPosition={x:frame.player.x,z:frame.player.z};
  const seen=new Set();
  for(const npc of frame.npcs){
    const x=Number(npc.px??npc.x),z=Number(npc.pz??npc.z);
    if(!Number.isFinite(x)||!Number.isFinite(z))continue;
    if(frame.insideRoom){
      const room=state.roomFloorInfo;
      if(!room||Math.abs(x-room.cx)>room.w/2||Math.abs(z-room.cz)>room.d/2)continue;
    }else if(!source.isPilotPoint(x,z)||
      Math.hypot(x-focusX,z-focusZ)>35||
      (!state.top&&!state.orbitCamera&&z>frame.player.z+9))continue;
    seen.add(npc);
    let card=state.characterCards.get(npc);
    if(!card){
      card=createCharacterCard();
      state.characterCards.set(npc,card);
      state.scene.add(card.sprite);
      state.scene.add(card.shadow);
    }
    card.sprite.position.set(x,1.55,z);
    const groundY=frame.insideRoom?0:terrainHeightAt(x,z);
    card.sprite.position.y+=groundY;
    card.shadow.position.y=groundY+.17;
    card.shadow.position.x=x;
    card.shadow.position.z=z;
    card.sprite.material.color.setScalar(characterLight);
    const view=resolveCardView({
      x,z,worldYaw:inferWorldFacing(npc,card.lastWorldPosition),
      camX:state.camera.position.x,camZ:state.camera.position.z
    });
    card.sprite.rotation.y=view.billboardYaw;
    if(view.key!==card.lastViewKey||now-card.lastPaint>(npc.mv?220:1200)){
      source.renderCharacterCard(npc,card.surface,false,view);
      card.texture.needsUpdate=true;
      card.lastPaint=now;
      card.lastViewKey=view.key;
    }
    card.lastWorldPosition={x,z};
  }
  for(const [npc,card] of state.characterCards){
    if(seen.has(npc))continue;
    state.scene.remove(card.sprite);
    state.scene.remove(card.shadow);
    card.sprite.material.dispose();
    card.texture.dispose();
    card.shadow.material.dispose();
    state.characterCards.delete(npc);
  }
}
function updateAnimals(frame,now,daylight){
  const focusX=state.orbitCamera?state.camera.position.x:frame.player.x;
  const focusZ=state.orbitCamera?state.camera.position.z:frame.player.z;
  const characterLight=.5+Math.max(0,Math.min(1,daylight))*.5;
  const seen=new Set();
  for(const animal of frame.animals){
    const x=Number(animal.x),z=Number(animal.z);
    if(!Number.isFinite(x)||!Number.isFinite(z))continue;
    if(frame.insideRoom){
      const floor=animal.inFloor==='casa_barrio'?'casa_barrio_ground':animal.inFloor;
      if(floor!==frame.roomId||Math.hypot(x-focusX,z-focusZ)>22)continue;
    }else if(animal.inFloor||!source.isPilotPoint(x,z)||
      Math.hypot(x-focusX,z-focusZ)>35||
      (!state.top&&!state.orbitCamera&&z>frame.player.z+9))continue;
    seen.add(animal);
    let card=state.animalCards.get(animal);
    if(!card){
      card=createCharacterCard();
      state.animalCards.set(animal,card);
      state.scene.add(card.sprite);
      state.scene.add(card.shadow);
    }
    const flight=Math.max(0,Number(animal.yOff)||0);
    const groundY=frame.insideRoom?0:terrainHeightAt(x,z);
    card.sprite.position.set(x,groundY+1.55+flight,z);
    card.shadow.position.y=groundY+.17;
    card.shadow.position.x=x;
    card.shadow.position.z=z;
    card.shadow.material.opacity=Math.max(.18,.8-flight*.3);
    card.shadow.scale.set(1.45+flight*.15,.62+flight*.12,1);
    card.sprite.material.color.setScalar(characterLight);
    const view=resolveCardView({
      x,z,worldYaw:inferWorldFacing(animal,card.lastWorldPosition),
      camX:state.camera.position.x,camZ:state.camera.position.z
    });
    card.sprite.rotation.y=view.billboardYaw;
    const repaintAfter=flight>.4||animal.state==='fly'?120:animal.mv?220:850;
    if(!card.lastPaint||view.key!==card.lastViewKey||now-card.lastPaint>repaintAfter){
      source.renderAnimalCard(animal,card.surface,view);
      card.texture.needsUpdate=true;
      card.lastPaint=now;
      card.lastViewKey=view.key;
    }
    card.lastWorldPosition={x,z};
  }
  for(const [animal,card] of state.animalCards){
    if(seen.has(animal))continue;
    state.scene.remove(card.sprite);
    state.scene.remove(card.shadow);
    card.sprite.material.dispose();
    card.texture.dispose();
    card.shadow.material.dispose();
    state.animalCards.delete(animal);
  }
}
function updatePoops(frame){
  const seen=new Set();
  for(const poop of frame.poops){
    const x=Number(poop.x),z=Number(poop.z);
    if(!poop.id||!Number.isFinite(x)||!Number.isFinite(z)||
       !source.isPilotPoint(x,z)||Math.hypot(x-frame.player.x,z-frame.player.z)>35)continue;
    seen.add(poop.id);
    let group=state.poopObjects.get(poop.id);
    if(!group){
      group=new THREE.Group();
      for(const piece of [
        {x:0,y:.09,z:0,sx:.25,sy:.12,sz:.19,color:'#76502e'},
        {x:-.04,y:.18,z:0,sx:.17,sy:.1,sz:.15,color:'#8b5e34'},
        {x:.035,y:.25,z:.015,sx:.105,sy:.085,sz:.1,color:'#a87945'}
      ]){
        const mesh=new THREE.Mesh(poopGeometry,material(piece.color));
        mesh.position.set(piece.x,piece.y,piece.z);
        mesh.scale.set(piece.sx,piece.sy,piece.sz);
        group.add(mesh);
      }
      setCullBounds(group,0,.3,0,.4);
      state.poopObjects.set(poop.id,group);
      state.worldGroup.add(group);
    }
    group.position.set(x,terrainHeightAt(x,z),z);
  }
  for(const [id,group] of state.poopObjects){
    if(seen.has(id))continue;
    state.worldGroup.remove(group);
    state.poopObjects.delete(id);
  }
}
function setRgb(color,rgb){color.setRGB(rgb[0],rgb[1],rgb[2],THREE.SRGBColorSpace)}
function updateLighting(frame,now){
  const lightingFrame=state.protagonistLightingOverride==='live'?frame:{
    ...frame,hour:state.protagonistLightingOverride==='day'?12:0
  };
  const atmo=computeAtmosphereState(lightingFrame.hour,{
    insideRoom:!!lightingFrame.insideRoom,
    blackout:!!lightingFrame.blackout
  });
  state.sun.position.set(atmo.keyDir[0]*56,atmo.keyDir[1]*56,atmo.keyDir[2]*56);
  state.sun.intensity=atmo.keyIntensity;
  setRgb(state.sun.color,atmo.keyColor);
  if(state.fillLight){
    state.fillLight.position.set(atmo.fillDir[0]*44,atmo.fillDir[1]*44,atmo.fillDir[2]*44);
    state.fillLight.intensity=atmo.fillIntensity;
    setRgb(state.fillLight.color,atmo.fillColor);
  }
  setRgb(state.ambient.color,atmo.hemiSky);
  setRgb(state.ambient.groundColor,atmo.hemiGround);
  state.ambient.intensity=atmo.hemiIntensity;
  state.renderer.toneMappingExposure=atmo.exposure;

  const lightsOn=atmo.cityLightsFactor;
  streetLampBulbMaterial.emissiveIntensity=lightsOn*2.6;
  if(state.lampHaloMaterial)state.lampHaloMaterial.opacity=lightsOn*.9;
  buildingWindowLitMaterial.emissiveIntensity=lightsOn*1.65;
  vehicleHeadlampMaterial.opacity=atmo.night*.92;
  vehicleTaillampMaterial.opacity=atmo.night*.72;
  for(const mat of Object.values(trafficSignalMaterials))
    mat.emissiveIntensity=atmo.blackout?.22:1+atmo.night*.55;

  setRgb(state.scene.fog.color,atmo.horizonColor);
  state.scene.fog.near=frame.insideRoom?atmo.fogNear:Math.max(65,atmo.fogNear);
  state.scene.fog.far=frame.insideRoom?atmo.fogFar:Math.min(atmo.fogFar,142+atmo.daylight*13);
  state.renderer.setClearColor(state.scene.fog.color);

  if(state.skyDome){
    const u=state.skyDome.uniforms;
    state.skyDome.mesh.visible=!frame.insideRoom;
    setRgb(u.uZenith.value,atmo.zenithColor);
    setRgb(u.uMidSky.value,atmo.midSkyColor);
    setRgb(u.uHorizon.value,atmo.horizonColor);
    setRgb(u.uSunColor.value,atmo.keyColor);
    setRgb(u.uCloudColor.value,atmo.cloudColor);
    u.uSunDir.value.set(atmo.sunDir[0],atmo.sunDir[1],atmo.sunDir[2]);
    u.uMoonDir.value.set(atmo.moonDir[0],atmo.moonDir[1],atmo.moonDir[2]);
    u.uDaylight.value=atmo.daylight;
    u.uTwilight.value=atmo.twilight;
    u.uStarOpacity.value=atmo.starOpacity;
    u.uTime.value=now*.001;
  }
  if(state.backdrop){
    const bm=state.backdrop.materials;
    setRgb(bm.sea.color,atmo.seaColor);
    setRgb(bm.hillNear.color,atmo.hillNearColor);
    setRgb(bm.hillFar.color,atmo.hillFarColor);
    setRgb(bm.skyline.color,atmo.skylineColor);
    setRgb(bm.shelf.color,atmo.hemiGround);
    bm.beacon.opacity=lightsOn*.82;
  }
  if(state.groundShader){
    state.groundShader.uniforms.uPilotDaylight.value=atmo.daylight;
    state.groundShader.uniforms.uPilotNight.value=lightsOn;
  }
  return atmo;
}
function updateLocalLights(frame,atmo){
  const lightsOn=atmo.cityLightsFactor;
  if(frame.insideRoom){
    const roomLight=state.localLights[0];
    if(roomLight){
      roomLight.position.set(frame.player.x,2.35,frame.player.z);
      roomLight.color.set(atmo.blackout?'#94a3b8':'#ffdfad');
      roomLight.distance=9;
      roomLight.intensity=atmo.blackout?.55:2.1;
    }
    for(let i=1;i<state.localLights.length;i++)state.localLights[i].intensity=0;
    return;
  }
  const sources=[];
  const addSource=source=>{
    if(lightsOn<.02&&source.dayFactor===0)return;
    const dx=source.x-frame.player.x,dz=source.z-frame.player.z;
    const distanceSquared=dx*dx+dz*dz;
    if(distanceSquared>source.distance*source.distance)return;
    sources.push({...source,distanceSquared});
  };
  for(const lamp of state.streetLamps)addSource({...lamp,dayFactor:0});
  if(!atmo.blackout){
    for(const head of state.trafficHeads){
      const phase=source.trafficPhase(head.light),bulb=head.bulbs[phase];
      if(bulb)addSource({x:bulb.x,y:bulb.y,z:bulb.z,color:bulb.color,
        intensity:1.9,distance:7.5,dayFactor:.28});
    }
  }
  for(const window of state.buildingWindowSources)addSource({...window,dayFactor:0});
  if(atmo.night>.08){
    for(const vehicle of frame.vehicles){
      if(vehicle.down||vehicle.out)continue;
      const x=Number(vehicle.x),z=Number(vehicle.z);
      if(!Number.isFinite(x)||!Number.isFinite(z))continue;
      const width=Math.max(.1,Number(vehicle.wd)||1.7);
      const length=Math.max(.1,Number(vehicle.len)||3.8);
      const direction=vehicle.dir<0?-1:1;
      const angle=vehicle===frame.ridingVehicle&&Number.isFinite(frame.vehicleHeading)
        ?frame.vehicleHeading
        :(vehicle.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
      const front=length/2+.35;
      for(const side of [-1,1]){
        const offset=side*width*.32;
        addSource({
          x:x+Math.cos(angle)*offset+Math.sin(angle)*front,
          y:terrainHeightAt(x,z)+.85,
          z:z-Math.sin(angle)*offset+Math.cos(angle)*front,
          color:'#fff0bd',intensity:2.6,distance:17,
          dayFactor:atmo.blackout?.7:0
        });
      }
    }
  }
  sources.sort((a,b)=>a.distanceSquared-b.distanceSquared);
  for(let i=0;i<state.localLights.length;i++){
    const light=state.localLights[i],source=sources[i];
    if(!source){
      light.intensity=0;
      continue;
    }
    light.position.set(source.x,source.y,source.z);
    light.color.set(source.color);
    light.distance=source.distance;
    light.intensity=source.intensity*(source.dayFactor+(1-source.dayFactor)*lightsOn);
  }
}
let terrainCameraLift=0;
function positionCameraAboveTerrain(position,target,delta){
  const safe=resolveTerrainCameraPosition(position,target,terrainHeightAt);
  const requiredLift=safe.y-position.y;
  terrainCameraLift=Math.max(requiredLift,
    terrainCameraLift*Math.exp(-8*Math.max(0,Math.min(.1,delta||0))));
  return{x:position.x,y:position.y+terrainCameraLift,z:position.z};
}
function updateCamera(player,delta){
  const {x,z}=player;
  const groundY=terrainHeightAt(x,z);
  if(state.top){
    terrainCameraLift=0;
    state.camera.position.set(x,groundY+55,z+1);
    state.camera.up.set(0,0,-1);
    state.camera.lookAt(x,groundY+1,z);
    return;
  }
  const position={x,y:terrainHeightAt(x,z+5.8)+4.8,z:z+5.8};
  const target={x,y:terrainHeightAt(x,z-8)+1.35,z:z-8};
  const safe=positionCameraAboveTerrain(position,target,delta);
  state.camera.position.set(safe.x,safe.y,safe.z);
  state.camera.up.set(0,1,0);
  state.camera.lookAt(target.x,target.y,target.z);
}
const cameraTarget=new THREE.Vector3();
const orbitTarget=new THREE.Vector3();
const orbitDestination=new THREE.Vector3();
function updateInteriorCamera(player,room){
  const floor=state.roomFloorInfo;
  if(!floor)return;
  const camera=state.camera;
  const cx=floor.cx||0,cz=floor.cz||0;
  if(state.top){
    camera.position.set(cx,Math.max(12,floor.w*1.35),cz+1);
    camera.up.set(0,0,-1);
    camera.lookAt(cx,0,cz);
  }else{
    cameraTarget.set(player.x,2.65,player.z+3.4);
    if(state.cameraRoom!==room)camera.position.copy(cameraTarget);
    else camera.position.lerp(cameraTarget,.22);
    camera.up.set(0,1,0);
    camera.lookAt(player.x,1.2,player.z-1.1);
  }
  state.cameraRoom=room;
}
let orbitYaw=0,orbitPitch=.34,orbitDistance=6.2,effectiveOrbitDistance=6.2;
let lastManualOrbitAt=0,travelHeadingYaw=0,recenterTargetYaw=null;
let lastPlayerPos=null,lastInsideRoom=false;
const activePointers=new Map();
let orbitDrag=null,pinchDistance=0;
state.getOrbitYaw=()=>state.active&&state.orbitCamera&&!state.legacyInterior?orbitYaw:null;

function refreshExplorePlaces(){
  state.explorePlaces=source.explorationPlaces();
  exploreSelect.replaceChildren();
  const empty=document.createElement('option');
  empty.value='';empty.textContent='Caminar sin destino';
  exploreSelect.appendChild(empty);
  for(const place of state.explorePlaces){
    const option=document.createElement('option');
    option.value=place.id;option.textContent=place.label;
    exploreSelect.appendChild(option);
  }
  if(!state.explorePlaces.some(place=>place.id===state.exploreTargetId))state.exploreTargetId='';
  exploreSelect.value=state.exploreTargetId;
}
exploreSelect.addEventListener('change',()=>{state.exploreTargetId=exploreSelect.value;state.lastExploreHud=0});
function updateExploreHud(frame,now){
  exploreHud.style.display=state.active&&!frame.insideRoom?'block':'none';
  if(state.exploreMarker)state.exploreMarker.visible=!!state.exploreTargetId&&!frame.insideRoom;
  if(frame.insideRoom||now-state.lastExploreHud<250)return;
  state.lastExploreHud=now;
  const places=state.explorePlaces;
  const target=places.find(place=>place.id===state.exploreTargetId)||places.reduce((nearest,place)=>{
    const distance=Math.hypot(place.x-frame.player.x,place.z-frame.player.z);
    return !nearest||distance<nearest.distance?{...place,distance}:nearest;
  },null);
  if(!target){exploreText.textContent='Recorre el barrio libremente';exploreArrow.style.display='none';return}
  if(state.exploreMarker&&state.exploreTargetId){
    state.exploreMarker.position.set(target.x,terrainHeightAt(target.x,target.z),target.z);
    state.exploreMarker.children[1].position.y=2.2+Math.sin(now*.003)*.18;
  }
  exploreArrow.style.display='inline-block';
  const dx=target.x-frame.player.x,dz=target.z-frame.player.z;
  const distance=Math.hypot(dx,dz);
  const viewHeading=state.orbitCamera?orbitYaw+Math.PI:Math.PI;
  const angle=Math.atan2(dx,dz)-viewHeading;
  exploreArrow.style.transform=`rotate(${-Math.atan2(Math.sin(angle),Math.cos(angle))}rad)`;
  exploreText.textContent=`${state.exploreTargetId?'Destino':'Cerca'}: ${target.label} · ${distance<3?'aquí':`${Math.round(distance)} m`}`;
}

function updateCameraBar(){
  if(!state.active){
    cameraHelp.style.display='none';
    cameraStick.style.display='none';
    resetCameraStick();
    return;
  }
  cameraHelp.style.display='flex';
  const showCameraStick=state.orbitCamera&&!state.legacyInterior&&hasTouchInput();
  cameraStick.style.display=showCameraStick?'flex':'none';
  if(!showCameraStick)resetCameraStick();
  const preset=getPreset(state.cameraPresetIndex);
  camPresetButton.textContent=`🎥 GTA: ${preset.label}`;
  camPresetButton.style.display=state.orbitCamera?'inline-block':'none';
  camLockButton.textContent=state.smartLock?'🔒 Bloqueo: ON':'🔓 Bloqueo: OFF';
  camLockButton.style.borderColor=state.smartLock?'rgba(52,211,153,.7)':'rgba(251,191,36,.65)';
  camLockButton.style.display=state.orbitCamera?'inline-block':'none';
  camRecenterButton.style.display=state.orbitCamera?'inline-block':'none';
  camModeButton.textContent=state.top?'Cenital (F6)':state.orbitCamera?'Libre GTA (F7)':'Clásica (F7)';
  if(state.protagonistLab)state.protagonistLab.setOrbit(state.orbitCamera);
  camHintText.textContent=state.orbitCamera
    ?'Arrastra · Rueda/Pellizco zoom · Doble clic centrar'
    :'F7 activar cámara libre tipo GTA · F6 cenital';
}

function applyCameraPreset(index,insideRoom=lastInsideRoom){
  const count=3;
  state.cameraPresetIndex=((Number(index)||0)%count+count)%count;
  const preset=getPreset(state.cameraPresetIndex);
  orbitDistance=insideRoom?preset.indoorDistance:preset.distance;
  orbitPitch=insideRoom?preset.indoorPitch:preset.pitch;
  updateCameraBar();
  return preset;
}

function cycleCameraPreset(){
  return applyCameraPreset(state.cameraPresetIndex+1,lastInsideRoom);
}

function setSmartLock(enabled){
  state.smartLock=enabled===undefined?!state.smartLock:!!enabled;
  updateCameraBar();
  return state.smartLock;
}

function recenterCamera(){
  if(!state.orbitCamera)return;
  recenterTargetYaw=travelHeadingYaw;
  const preset=getPreset(state.cameraPresetIndex);
  orbitPitch=lastInsideRoom?preset.indoorPitch:preset.pitch;
}

function setOrbitCamera(enabled,player=source.frame().player,insideRoom=false){
  if(!state.active)return false;
  const on=!!enabled;
  if(state.orbitCamera===on){
    updateCameraBar();
    return on;
  }
  if(on){
    state.orbitFromTop=state.top;
    state.top=false;
    const preset=getPreset(state.cameraPresetIndex);
    const targetY=insideRoom?preset.indoorTargetY
      :terrainHeightAt(player.x,player.z)+preset.targetY;
    orbitTarget.set(player.x,targetY,player.z);
    orbitDistance=insideRoom?preset.indoorDistance:preset.distance;
    orbitPitch=insideRoom?preset.indoorPitch:preset.pitch;
    effectiveOrbitDistance=orbitDistance;
    recenterTargetYaw=null;
    lastInsideRoom=!!insideRoom;
  }else{
    state.top=state.orbitFromTop;
    orbitDrag=null;
    activePointers.clear();
    pinchDistance=0;
  }
  state.orbitCamera=on;
  canvas.style.pointerEvents=on?'auto':'none';
  canvas.style.cursor=on?'grab':'auto';
  updateCameraBar();
  return on;
}

state.setOrbitCamera=setOrbitCamera;
state.cycleCameraPreset=cycleCameraPreset;
state.setSmartLock=setSmartLock;
state.recenterCamera=recenterCamera;

function updateOrbitCamera(frame,delta,now){
  const camera=state.camera,player=frame.player,insideRoom=!!frame.insideRoom;
  const preset=getPreset(state.cameraPresetIndex);

  if(insideRoom!==lastInsideRoom){
    lastInsideRoom=insideRoom;
    orbitDistance=insideRoom
      ?clamp(preset.indoorDistance,CAMERA_LIMITS.indoorMinDistance,CAMERA_LIMITS.indoorMaxDistance)
      :clamp(preset.distance,CAMERA_LIMITS.minDistance,CAMERA_LIMITS.maxDistance);
    orbitPitch=clampCameraPitch(insideRoom?preset.indoorPitch:preset.pitch,insideRoom);
  }

  const lookInput=state.gamepadConnected?state.gamepadLook:state.cameraStick;
  if(lookInput.x||lookInput.y){
    const rotated=applyOrbitLookInput(
      orbitYaw,orbitPitch,lookInput,delta,insideRoom
    );
    orbitYaw=rotated.yaw;
    orbitPitch=rotated.pitch;
    recenterTargetYaw=null;
    lastManualOrbitAt=now;
  }

  if(lastPlayerPos){
    const moveX=player.x-lastPlayerPos.x,moveZ=player.z-lastPlayerPos.z;
    const moved=Math.hypot(moveX,moveZ);
    if(frame.riding&&Number.isFinite(frame.vehicleHeading)){
      travelHeadingYaw=frame.vehicleHeading+Math.PI;
    }else if(moved>.015&&moved<4){
      travelHeadingYaw=Math.atan2(-moveX,-moveZ);
    }
    if(state.smartLock&&frame.riding&&!orbitDrag&&now-lastManualOrbitAt>1400){
      orbitYaw=lerpAngle(orbitYaw,travelHeadingYaw,1-Math.exp(-2.4*delta));
    }
  }
  lastPlayerPos={x:player.x,z:player.z};

  if(recenterTargetYaw!==null){
    orbitYaw=lerpAngle(orbitYaw,recenterTargetYaw,1-Math.exp(-10*delta));
    if(Math.abs(Math.atan2(Math.sin(recenterTargetYaw-orbitYaw),Math.cos(recenterTargetYaw-orbitYaw)))<.02){
      orbitYaw=recenterTargetYaw;
      recenterTargetYaw=null;
    }
  }

  const targetY=insideRoom?preset.indoorTargetY
    :terrainHeightAt(player.x,player.z)+preset.targetY;
  orbitDestination.set(player.x,targetY,player.z);
  const followRate=insideRoom?12:10;
  if(state.cameraRoom!==frame.roomId){
    orbitTarget.copy(orbitDestination);
    effectiveOrbitDistance=orbitDistance;
    state.cameraRoom=frame.roomId;
  }else{
    orbitTarget.lerp(orbitDestination,1-Math.exp(-followRate*delta));
  }

  const desiredFov=insideRoom?preset.indoorFov:preset.fov+(frame.riding?3:0);
  if(Math.abs(camera.fov-desiredFov)>.05){
    camera.fov+=(desiredFov-camera.fov)*(1-Math.exp(-6*delta));
    camera.updateProjectionMatrix();
  }

  const desiredDistance=clamp(
    orbitDistance+(frame.riding&&!insideRoom?CAMERA_LIMITS.ridingDistanceBonus:0),
    insideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance,
    insideRoom?CAMERA_LIMITS.indoorMaxDistance:CAMERA_LIMITS.maxDistance
  );

  const resolved=resolveSmartCamera({
    pivot:orbitTarget,
    yaw:orbitYaw,
    pitch:orbitPitch,
    desiredDistance,
    currentDistance:effectiveOrbitDistance,
    delta,
    insideRoom,
    room:insideRoom?state.roomFloorInfo:null,
    obstacles:insideRoom?state.interiorWallColliders:state.buildingColliders,
    smartBlock:state.smartLock
  });

  effectiveOrbitDistance=resolved.effectiveDistance;
  state.cameraBlocked=resolved.blocked;
  const cameraPosition=insideRoom?resolved.position
    :positionCameraAboveTerrain(resolved.position,resolved.lookAt,delta);
  camera.position.set(cameraPosition.x,cameraPosition.y,cameraPosition.z);
  camera.up.set(0,1,0);
  camera.lookAt(resolved.lookAt.x,resolved.lookAt.y,resolved.lookAt.z);
}

function setProtagonist3D(enabled){
  state.protagonist3dEnabled=!!enabled;
  if(state.protagonistLab)state.protagonistLab.setMode(state.protagonist3dEnabled);
  if(state.protagonist3d)
    state.protagonist3d.root.visible=state.active&&state.protagonist3dEnabled;
  if(state.playerCard)
    state.playerCard.sprite.visible=state.active&&!state.protagonist3dEnabled;
  return state.protagonist3dEnabled;
}

function measurePrototypeFrames(frameCount=3){
  state.renderer.render(state.scene,state.camera);
  const gl=state.renderer.getContext();
  const startedAt=performance.now();
  for(let i=0;i<frameCount;i++){
    state.renderer.render(state.scene,state.camera);
    gl.finish();
  }
  const elapsed=performance.now()-startedAt;
  const render=state.renderer.info.render;
  return{
    fps:frameCount*1000/elapsed,
    msPerFrame:elapsed/frameCount,
    calls:render.calls,
    triangles:render.triangles,
    geometries:state.renderer.info.memory.geometries,
    textures:state.renderer.info.memory.textures
  };
}

function benchmarkProtagonist(count){
  if(!state.active||!state.protagonist3d||!state.renderer)
    throw new Error('Activa primero el motor piloto 3D.');
  const total=Math.max(1,Math.min(150,Math.floor(count)));
  const previousMode=state.protagonist3dEnabled;
  const copies=[];
  const flatCopies=[];
  const player=state.playerCard;
  const frame=source.frame();
  const columns=Math.ceil(Math.sqrt(total));
  const positionFor=slot=>({
    x:frame.player.x+((slot%columns)-(columns-1)/2)*1.45,
    z:frame.player.z-3-Math.floor(slot/columns)*1.45
  });
  try{
    setProtagonist3D(false);
    for(let i=1;i<total;i++){
      const position=positionFor(i);
      const sprite=player.sprite.clone();
      const groundY=terrainHeightAt(position.x,position.z);
      sprite.position.set(position.x,groundY+1.55,position.z);
      state.scene.add(sprite);
      const shadow=player.shadow.clone();
      shadow.position.set(position.x,groundY+.17,position.z);
      state.scene.add(shadow);
      flatCopies.push({sprite,shadow});
    }
    const base=measurePrototypeFrames();
    for(const copy of flatCopies){
      state.scene.remove(copy.sprite);
      state.scene.remove(copy.shadow);
    }
    flatCopies.length=0;
    setProtagonist3D(true);
    state.protagonist3d.setAnimation('idle');
    for(let i=1;i<total;i++){
      const copy=state.protagonist3d.root.clone(true);
      const position=positionFor(i);
      copy.position.set(position.x,terrainHeightAt(position.x,position.z),position.z);
      state.scene.add(copy);
      copies.push(copy);
    }
    state.protagonistCopies=copies;
    const result=measurePrototypeFrames();
    const rate=value=>Number.isFinite(value)?value.toFixed(1):'0.0';
    return`${total} personaje(s) · 2D ${rate(base.fps)} FPS (${rate(base.msPerFrame)} ms) / `
      +`${base.calls} llamadas / ${base.triangles} triángulos; `
      +`3D ${rate(result.fps)} FPS (${rate(result.msPerFrame)} ms) / ${result.calls} llamadas / `
      +`${result.triangles} triángulos · ${base.geometries}→${result.geometries} geometrías / `
      +`${base.textures}→${result.textures} texturas. `
      +'Memoria GPU en MB no expuesta por WebGL.';
  }finally{
    for(const copy of flatCopies){
      state.scene.remove(copy.sprite);
      state.scene.remove(copy.shadow);
    }
    for(const copy of copies)state.scene.remove(copy);
    state.protagonistCopies=[];
    setProtagonist3D(previousMode);
    state.protagonist3d.setAnimation(state.protagonistAnimationOverride||'idle');
  }
}

state.setProtagonist3D=setProtagonist3D;
state.benchmarkProtagonist=benchmarkProtagonist;

function toggle(force){
  const on=force===undefined?!state.active:!!force;
  let frame=null;
  if(on){
    frame=source.frame();
    if(!source.isPilotDistrict(frame.district)||(frame.inside&&!frame.insideRoom))return false;
    if(!initialize())return false;
  }else if(state.orbitCamera){
    setOrbitCamera(false);
  }
  state.active=on;
  state.legacyInterior=false;
  canvas.style.display=on?'block':'none';
  if(on)refreshExplorePlaces();
  else exploreHud.style.display='none';
  if(state.protagonistLab){
    state.protagonistLab.setActive(on);
    const params=new URLSearchParams(location.search);
    if(on&&(params.get('lab')==='1'||params.get('debug3d')==='1'))
      state.protagonistLab.setOpen(true);
    if(!on)state.protagonist3d.root.visible=false;
  }
  if(!on&&state.protagonistStudio)state.protagonistStudio.setActive(false);
  if(on&&!state.top){
    setOrbitCamera(true,frame.player,frame.insideRoom);
  }else{
    updateCameraBar();
  }
  if(window.ISLA_THREE&&window.ISLA_THREE.sync)window.ISLA_THREE.sync();
  return on;
}
state.toggle=toggle;

camPresetButton.addEventListener('click',event=>{event.stopPropagation();cycleCameraPreset()});
camLockButton.addEventListener('click',event=>{event.stopPropagation();setSmartLock()});
camRecenterButton.addEventListener('click',event=>{event.stopPropagation();recenterCamera()});
camModeButton.addEventListener('click',event=>{
  event.stopPropagation();
  if(state.top){state.top=false;setOrbitCamera(true);return}
  setOrbitCamera(!state.orbitCamera);
});

document.addEventListener('keydown',event=>{
  if(!state.active)return;
  if(event.key==='F7'){
    event.preventDefault();
    event.stopImmediatePropagation();
    setOrbitCamera(!state.orbitCamera);
    return;
  }
  if(event.key==='F8'){
    event.preventDefault();
    event.stopImmediatePropagation();
    if(!state.orbitCamera)setOrbitCamera(true);
    else cycleCameraPreset();
    return;
  }
  if(event.key==='F6'){
    event.preventDefault();
    event.stopImmediatePropagation();
    if(state.orbitCamera)setOrbitCamera(false);
    state.top=!state.top;
    updateCameraBar();
    return;
  }
  if((event.key==='l'||event.key==='L')&&state.orbitCamera&&
     !event.ctrlKey&&!event.metaKey&&!event.altKey&&
     !/INPUT|TEXTAREA|SELECT/.test((document.activeElement&&document.activeElement.tagName)||'')){
    event.preventDefault();
    setSmartLock();
  }
},true);

canvas.addEventListener('pointerdown',event=>{
  if(!state.active||!state.orbitCamera)return;
  if(event.pointerType==='mouse'&&event.button===1){
    event.preventDefault();
    recenterCamera();
    return;
  }
  if(event.pointerType==='mouse'&&event.button!==0&&event.button!==2)return;
  activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(activePointers.size===1){
    orbitDrag={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.style.cursor='grabbing';
  }else if(activePointers.size===2){
    const pts=Array.from(activePointers.values());
    pinchDistance=Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y);
    orbitDrag=null;
  }
  recenterTargetYaw=null;
  lastManualOrbitAt=performance.now();
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});
canvas.addEventListener('pointermove',event=>{
  if(!state.orbitCamera||!activePointers.has(event.pointerId))return;
  activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(activePointers.size===2){
    const pts=Array.from(activePointers.values());
    const nextPinch=Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y);
    if(pinchDistance>0){
      const minD=lastInsideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance;
      const maxD=lastInsideRoom?CAMERA_LIMITS.indoorMaxDistance:CAMERA_LIMITS.maxDistance;
      orbitDistance=clamp(orbitDistance-(nextPinch-pinchDistance)*.025,minD,maxD);
    }
    pinchDistance=nextPinch;
    lastManualOrbitAt=performance.now();
    event.preventDefault();
    return;
  }
  if(!orbitDrag||orbitDrag.id!==event.pointerId)return;
  orbitYaw-=(event.clientX-orbitDrag.x)*.0048;
  orbitPitch=clampCameraPitch(
    orbitPitch-(event.clientY-orbitDrag.y)*.0042,lastInsideRoom
  );
  orbitDrag.x=event.clientX;
  orbitDrag.y=event.clientY;
  lastManualOrbitAt=performance.now();
  event.preventDefault();
});
const endOrbitDrag=event=>{
  activePointers.delete(event.pointerId);
  if(activePointers.size<2)pinchDistance=0;
  if(orbitDrag&&orbitDrag.id===event.pointerId){
    orbitDrag=null;
    canvas.style.cursor=state.orbitCamera?'grab':'auto';
  }
};
canvas.addEventListener('pointerup',endOrbitDrag);
canvas.addEventListener('pointercancel',endOrbitDrag);
canvas.addEventListener('dblclick',event=>{
  if(!state.active||!state.orbitCamera)return;
  event.preventDefault();
  recenterCamera();
});
canvas.addEventListener('contextmenu',event=>{if(state.orbitCamera)event.preventDefault()});
canvas.addEventListener('wheel',event=>{
  if(!state.active||!state.orbitCamera)return;
  event.preventDefault();
  const minD=lastInsideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance;
  const maxD=lastInsideRoom?CAMERA_LIMITS.indoorMaxDistance:CAMERA_LIMITS.maxDistance;
  orbitDistance=clamp(orbitDistance+event.deltaY*.009,minD,maxD);
  lastManualOrbitAt=performance.now();
},{passive:false});
addEventListener('blur',()=>{orbitDrag=null;activePointers.clear();pinchDistance=0});
addEventListener('resize',resize);
function animate(now){
  requestAnimationFrame(animate);
  if(!state.active||now-state.lastRender<1000/30)return;
  const delta=state.lastRender?Math.min(.1,(now-state.lastRender)/1000):0;
  state.lastRender=now;
  const frame=source.frame();
  if(!source.isPilotDistrict(frame.district)||(frame.inside&&!frame.insideRoom)){toggle(false);return}
  if(frame.roomId&&state.roomId!==frame.roomId)syncInterior(frame.roomId);
  if(now-state.lastSync>1000){syncBuildings();updateTrafficLights();refreshGroundTexture();state.lastSync=now}
  updateTerrainTiles(frame.player.x,frame.player.z);
  state.ambientDetails?.update(now);
  state.worldGroup.visible=!frame.insideRoom;
  if(state.houseExterior)state.houseExterior.visible=!frame.insideRoom;
  if(state.interiorGroup)state.interiorGroup.visible=frame.insideRoom;
  const atmo=updateLighting(frame,now);
  updateLocalLights(frame,atmo);
  if(state.orbitCamera)updateOrbitCamera(frame,delta,now);
  else if(frame.insideRoom)updateInteriorCamera(frame.player,frame.roomId);
  else{state.cameraRoom='';updateCamera(frame.player,delta)}
  cameraFrustum.update(state.camera);
  cameraFrustumReady=true;
  updateCharacters(frame,now,atmo.daylight,delta);
  updateAnimals(frame,now,atmo.daylight);
  updatePoops(frame);
  syncVehicleModels(frame.vehicles,frame.ridingVehicle,frame.vehicleHeading);
  applyCameraCulling(frame);
  updateExploreHud(frame,now);
  if(state.skyDome&&!frame.insideRoom)state.skyDome.mesh.position.copy(state.camera.position);
  if(!state.protagonistStudio?.render(innerWidth,innerHeight,now*.001))
    state.renderer.render(state.scene,state.camera);
}
requestAnimationFrame(animate);
