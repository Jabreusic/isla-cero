import {screenFrame,SCREEN_ATLAS_URL,SCREEN_FRAME_MS} from './60-screen-media.mjs';
import {surfaceColor} from './60-pilot-materials.mjs';
import {addNativeFacade} from './60-pilot-facades.mjs?v=4';
import {createUmbrella,positionUmbrella} from './60-pilot-umbrella.mjs';
import {createFauna} from './60-pilot-fauna.mjs';
import {SEA_LEVEL,landBounds,beachHeight} from './60-pilot-3d-ocean.mjs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {floorSurface,fitHomeExterior} from './72-interior-surfaces.mjs?v=3';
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
  resolveCombatCamera,
  resolveSmartCamera,
  resolveTerrainCameraPosition
} from './60-pilot-3d-camera.mjs?v=6';
import {
  computeWorldHorizon,
  computeAtmosphereState,
  computeStreetLampFlicker,
  createDistantBackdrop,
  createSkyDome
} from './60-pilot-3d-atmosphere.mjs?v=3';
import {createTerrainTileGeometry,terrainTilesNear,terrainHeightAt,terrainFootprintRange,terrainVehiclePose,planBuildingSteps,entryHeightAt} from './60-pilot-3d-terrain.mjs?v=2';
import {createSidewalkRelief} from './60-pilot-3d-sidewalks.mjs?v=1';
import {advanceStreetWater,createStreetWater} from './60-street-water.mjs';
import {createGroundMaterialPack,createGroundSplatTexture,applyGround3DShader} from './60-pilot-3d-ground.mjs?v=2';
import {classifyBuildingPartSurface,createBuildingTexturePack,applyBuilding3DShader} from './60-pilot-3d-buildings.mjs?v=1';
import {PROP_SURFACE_SPEC,classifyVehiclePartSurface,classifyObjectPartSurface,createPropTexturePack,applyProp3DShader} from './60-pilot-3d-props.mjs?v=1';
import {computeLedPulse,createLedHaloTexture,createMicroLed,updateMicroLeds} from './60-pilot-3d-lighting.mjs?v=1';
import {vehicleRiderPose} from './60-pilot-3d-vehicles.mjs?v=3';
import {
  buildingShellWallSections,
  buildingLocalFootprint,
  insideGroundFloorStructure,
  storefrontGlassOpacity,
  shouldShowInteriorPerimeter,
  interiorWallSections,
  interiorWallOpacity,
  exteriorFacadeOpacities,
  exteriorFacadeAttachmentSide,
  exteriorWallMaterialIndex,
  interiorObjectPose,
  interiorObjectVerticalLayout,
  THREE_SPATIAL_UNITS,
  interiorObjectPlacement,
  classifyInteriorDecorProfile
} from './60-pilot-3d-interior.mjs?v=9';
import {createAmbientDetails} from './60-pilot-3d-details.mjs?v=8';
import {
  compileStaticMeshes,
  getModelCompilerStats,
  releaseCompiledMeshes
} from './60-pilot-3d-model-compiler.mjs?v=4';
import {
  scheduleCharacterPaints,
  characterRepaintInterval,
  interpolateCharacterPosition,
  shouldRepaintCharacter
} from './60-pilot-3d-character-visuals.mjs?v=2';
import {activeSpeech,vehicleSpeech,wrapSpeechLines} from './60-pilot-3d-dialogue.mjs?v=2';
import {measureBuildingFootprint} from './60-pilot-footprint.mjs?v=1';

const source=window.ISLA_PILOT_SOURCE;
if(!source)throw new Error('Falta el puente territorial del piloto 3D.');
const isDevToolsEnabled=()=>{
  if(window.ISLA_DEV_TOOLS===true||window.ISLA_DEV_MODE===true)return true;
  if(window.ISLA_DEV_TOOLS===false)return false;
  try{return new URLSearchParams(location.search).get('dev')==='1'}catch{return false}
};
const debugUiKey='islacero_3d_debug_ui';
let savedDebugUi={};
try{savedDebugUi=JSON.parse(localStorage.getItem(debugUiKey)||'{}')||{}}catch{}

const touchScreen=navigator.maxTouchPoints>0&&matchMedia('(pointer: coarse)').matches;
const canvas=document.createElement('canvas');
canvas.id='pilot3dCanvas';
canvas.setAttribute('aria-label','Vista tridimensional piloto de Isla Cero');
Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'1',
  pointerEvents:'none',touchAction:'none',display:'none'});
document.body.appendChild(canvas);
const reticle=document.createElement('div');
reticle.id='pilotAim';
reticle.hidden=true;
reticle.setAttribute('aria-hidden','true');
document.body.appendChild(reticle);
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
  cameraPresetIndex:1,cameraBlocked:false,renderer:null,scene:null,camera:null,canvas,world:null,
  worldHorizon:null,
  buildingGroups:new Map(),objectGroups:new Map(),vehicleGroups:new Map(),characterCards:new Map(),animalCards:new Map(),dialogueCards:new Map(),dialogueCardPool:[],characterCardPool:[],poopObjects:new Map(),nestObjects:new Map(),bottleObjects:new Map(),rdSceneObjects:new Map(),pendingStaticCompiles:[],lastSync:0,lastRender:0,lastCharacterUpdate:0,lastDaylight:1,lastFpsConfigCheck:-Infinity,targetFps:60,renderInterval:1000/60,mobileBudget:null,measuredFps:null,
  buildingColliders:[],interiorWallColliders:[],openAirPads:[],
  interiorWallGroups:new Map(),interiorWallMaterials:new Map(),
  playerCard:null,protagonist3d:null,protagonistLab:null,protagonistStudio:null,
  protagonist3dEnabled:false,protagonistFlat2d:false,
  previousGlobalCharacterRendererEnabled:null,
  debugUi:{cameraControls:!!savedDebugUi.cameraControls,
    lookStick:!!savedDebugUi.lookStick,protagonistLab:isDevToolsEnabled()&&!!savedDebugUi.protagonistLab},
  devToolsEnabled:isDevToolsEnabled(),
  protagonistDevPromise:null,
  protagonistAnimationOverride:null,protagonistLightingOverride:'live',
  protagonistCopies:[],protagonistLastPosition:null,
  vehicles:null,worldGroup:null,houseExterior:null,interiorGroup:null,
  groundCanvas:null,groundTexture:null,groundDetailTexture:null,groundMaterialPack:null,groundSplatTexture:null,buildingTexturePack:null,propTexturePack:null,groundMaterial:null,groundShader:null,groundRevision:-1,missingModelWarnings:new Set(),
  terrainTiles:new Map(),pendingTerrainTiles:[],streamPending:false,sceneryGroups:[],ambientDetails:null,streamRadius:155,detailRange:100,trafficRange:100,lastTerrainX:Infinity,lastTerrainZ:Infinity,
  roomId:'',roomFloorInfo:null,roomSignature:'',cameraRoom:'',exploreTargetId:'',explorePlaces:[],exploreMarker:null,gpsRouteLine:null,gpsRouteSig:'',gpsEdge3d:null,lastExploreHud:0,trafficHeads:[],streetLamps:[],
  roomGroundY:0,visibleInteriorId:'',visibleInteriorBuilding:null,facadeCutawayGroup:null,
  uboxLights:[],parkLights:[],stationLights:[],ledLights:[],outdoorLeds:[],interiorLeds:[],localLights:[],fillLight:null,skyDome:null,backdrop:null,
  buildingWindowMesh:null,litBuildingWindowMesh:null,buildingWindowSources:[],buildingWindowSignature:'',
  windowCutawayBuildingId:'',contextualIndicator:null};
window.ISLA_PILOT_3D=state;
state.modelCompiler={getStats:getModelCompilerStats};
state.getPerformanceRoots=()=>{
  const roots=[];
  const add=(category,id,root,label,extraRoots=[],metrics)=>{
    if(root)roots.push({category,id:String(id),root,label,extraRoots,metrics});
  };
  for(const [id,group] of state.buildingGroups)
    add('buildings',id,group,group.userData.performanceLabel||id);
  for(const [id,group] of state.objectGroups)
    add(group.userData.performanceCategory||'urban-objects',id,group,
      group.userData.performanceLabel||id);
  for(const [vehicle,group] of state.vehicleGroups)
    add('vehicles',group.userData.performanceId||vehicle.id||vehicle.n||group.uuid,
      group,`${group.userData.performanceLabel||vehicle.t} · ${
        group.userData.performanceId||vehicle.id||group.uuid}`);
  for(const [npc,card] of state.characterCards)
    add('characters',npc.id||npc.n||card.sprite.uuid,card.sprite,
      npc.n||npc.name||'NPC',[card.shadow],card.performance);
  if(state.playerCard)
    add('characters','player',state.playerCard.sprite,'player',
      [state.playerCard.shadow],state.playerCard.performance);
  if(state.protagonist3d)
    add('characters','protagonist-3d',state.protagonist3d.root,'protagonist 3D');
  for(const [animal,card] of state.animalCards)
    add('animals',animal.id||animal.name||card.sprite.uuid,card.sprite,
      animal.name||animal.species||'animal',[card.shadow],card.performance);
  for(const [entity,card] of state.dialogueCards)
    add('characters',entity.id||entity.n||card.group.uuid,card.group,
      `speech:${entity.n||entity.name||entity.id||''}`,[],card.performance);
  for(const [id,group] of state.poopObjects)
    add('environment-effects',id,group,id);
  add('interiors',state.visibleInteriorId||state.roomId||'interior',
    state.interiorGroup,state.visibleInteriorId||state.roomId||'interior');
  if(state.ambientDetails)
    add('vegetation', 'ambient-details', state.ambientDetails.root, 'vegetation/ambient');
  if(state.worldGroup){
    const ambientRoot=state.ambientDetails&&state.ambientDetails.root;
    for(const child of state.worldGroup.children){
      if(child===ambientRoot)continue;
      add(child.userData.performanceCategory||'infrastructure',
        child.userData.performanceId||child.name||child.uuid,child,
        child.userData.performanceLabel||child.name||'world component');
    }
  }
  if(state.vehicles)
    add('vehicles','instanced-traffic',state.vehicles,'instanced traffic');
  return roots;
};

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
const trashBagGeometry=new THREE.SphereGeometry(.5,8,6);
const trashFlyGeometry=new THREE.SphereGeometry(1,6,4);
const windowGeometry=new THREE.BoxGeometry(1,1,.04);
const storefrontGlassGeometry=new THREE.PlaneGeometry(1,1);
const storefrontGlassCanvas=document.createElement('canvas');
storefrontGlassCanvas.width=256;
storefrontGlassCanvas.height=512;
const storefrontGlassContext=storefrontGlassCanvas.getContext('2d');
const glassBg=storefrontGlassContext.createLinearGradient(0,0,0,512);
glassBg.addColorStop(0,'#9ec6d4');
glassBg.addColorStop(.42,'#7aa8b5');
glassBg.addColorStop(1,'#4d6b75');
storefrontGlassContext.fillStyle=glassBg;
storefrontGlassContext.fillRect(0,0,256,512);
storefrontGlassContext.filter='blur(18px)';
for(const [x,y,w,h,color] of [
  [22,126,90,260,'#4c625e'],[148,185,84,220,'#b58b5c'],
  [44,44,168,80,'#fce3b0'],[96,320,120,130,'#3e555e']
]){
  storefrontGlassContext.fillStyle=color;
  storefrontGlassContext.fillRect(x,y,w,h);
}
storefrontGlassContext.filter='none';
// Reflejo diagonal del cielo + marco de aluminio y travesaño
storefrontGlassContext.fillStyle='rgba(255,255,255,.16)';
storefrontGlassContext.beginPath();
storefrontGlassContext.moveTo(0,80);storefrontGlassContext.lineTo(256,0);
storefrontGlassContext.lineTo(256,110);storefrontGlassContext.lineTo(0,210);
storefrontGlassContext.closePath();storefrontGlassContext.fill();
storefrontGlassContext.fillStyle='rgba(255,255,255,.09)';
storefrontGlassContext.beginPath();
storefrontGlassContext.moveTo(0,260);storefrontGlassContext.lineTo(256,170);
storefrontGlassContext.lineTo(256,215);storefrontGlassContext.lineTo(0,305);
storefrontGlassContext.closePath();storefrontGlassContext.fill();
storefrontGlassContext.strokeStyle='rgba(226,232,240,.55)';
storefrontGlassContext.lineWidth=8;
storefrontGlassContext.strokeRect(4,4,248,504);
storefrontGlassContext.fillStyle='rgba(203,213,225,.42)';
storefrontGlassContext.fillRect(8,124,240,7);
const storefrontGlassTexture=new THREE.CanvasTexture(storefrontGlassCanvas);
storefrontGlassTexture.colorSpace=THREE.SRGBColorSpace;
storefrontGlassTexture.anisotropy=4;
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
const ledHaloTexture=createLedHaloTexture(THREE);
const lampHaloMaterial=new THREE.SpriteMaterial({
  map:lampHaloTexture,transparent:true,opacity:0,depthWrite:false,
  blending:THREE.AdditiveBlending,toneMapped:false
});
const vehicleHeadlampGeometry=new THREE.SphereGeometry(.09,8,6);
const vehicleHeadlampMaterial=new THREE.MeshBasicMaterial({
  color:'#fff2c2',transparent:true,opacity:0,depthWrite:false,toneMapped:false
});
const vehicleTaillampGeometry=new THREE.SphereGeometry(.07,8,6);
const vehicleTaillampMaterial=new THREE.MeshBasicMaterial({
  color:'#ff3b45',transparent:true,opacity:0,depthWrite:false,toneMapped:false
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
const ledDiffuserMaterial=new THREE.MeshPhongMaterial({
  color:'#fff7df',specular:'#ffffff',shininess:45,emissive:'#fff1bd',emissiveIntensity:.25,
  side:THREE.DoubleSide
});
const trafficSignalMaterials={
  r:new THREE.MeshPhongMaterial({color:'#342121',emissive:'#ef4444',emissiveIntensity:1.2}),
  y:new THREE.MeshPhongMaterial({color:'#38321d',emissive:'#facc15',emissiveIntensity:1.2}),
  g:new THREE.MeshPhongMaterial({color:'#183026',emissive:'#22c55e',emissiveIntensity:1.2})
};
const uboxIndicatorGeometry=new THREE.SphereGeometry(.055,8,6);
const uboxIndicatorMaterials={
  red:new THREE.MeshBasicMaterial({color:'#ef4444',toneMapped:false}),
  yellow:new THREE.MeshBasicMaterial({color:'#facc15',toneMapped:false}),
  green:new THREE.MeshBasicMaterial({color:'#22c55e',toneMapped:false}),
  off:new THREE.MeshBasicMaterial({color:'#17202a',toneMapped:false})
};
const uboxIndicatorColors={red:'#ef4444',yellow:'#facc15',green:'#22c55e'};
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
  return cameraFrustum.seesCharacter(x,z,terrainHeightAt);
};

function setCullBounds(object,x,y,z,radius){
  object.userData.cullBounds={x,y,z,radius};
}

function cameraSees(object,range=Infinity){
  const bounds=object.userData.cullBounds;
  if(!bounds)return true;
  if(range!==Infinity){
    const dx=object.position.x+bounds.x-state.camera.position.x;
    const dz=object.position.z+bounds.z-state.camera.position.z;
    if(dx*dx+dz*dz>(range+bounds.radius)**2)return false;
  }
  return cameraFrustum.intersectsSphere(
    object.position.x+bounds.x,object.position.y+bounds.y,
    object.position.z+bounds.z,bounds.radius
  );
}

function applyCameraCulling(frame){
  const outside=frame.upperFloor;
  const detailRange=state.top?Infinity:state.detailRange;
  const occupied=insideGroundFloorStructure(frame)?frame.activeBuildingId:null;
  const blocksRoom=group=>{
    if(!occupied)return false;
    const bounds=group.userData.cullBounds;
    if(!bounds)return false;
    const dx=state.camera.position.x-frame.player.x,dz=state.camera.position.z-frame.player.z;
    const x=group.position.x+bounds.x-frame.player.x,z=group.position.z+bounds.z-frame.player.z;
    const f=clamp((x*dx+z*dz)/Math.max(.01,dx*dx+dz*dz),0,1);
    return Math.hypot(x-f*dx,z-f*dz)<bounds.radius+.6;
  };
  const showBuildings=!window.ISLA_PERFORMANCE
    ||window.ISLA_PERFORMANCE.isEnabled('buildings');
  if(state.buildingWindowMesh)state.buildingWindowMesh.visible=showBuildings&&!outside;
  if(state.litBuildingWindowMesh)state.litBuildingWindowMesh.visible=showBuildings&&!outside;
  for(const group of state.buildingGroups.values())
    group.visible=showBuildings&&!outside&&group.userData.interiorId!==occupied&&cameraSees(group);
  if(state.houseExterior)
    state.houseExterior.visible=showBuildings&&!outside&&state.houseExterior.userData.interiorId!==occupied&&cameraSees(state.houseExterior);
  if(state.interiorGroup)
    state.interiorGroup.visible=(!!window.ISLA_PERFORMANCE
      ?window.ISLA_PERFORMANCE.isEnabled('interiors'):true)
      &&!!state.visibleInteriorId;
  for(const group of state.objectGroups.values())
    group.visible=!outside&&cameraSees(group,detailRange)&&!blocksRoom(group);
  const showTraffic=!window.ISLA_PERFORMANCE
    ||window.ISLA_PERFORMANCE.isEnabled('traffic');
  for(const group of state.vehicleGroups.values())
    group.visible=showTraffic&&!outside&&cameraSees(group,state.top?Infinity:state.trafficRange);
  const showEffects=!window.ISLA_PERFORMANCE
    ||window.ISLA_PERFORMANCE.isEnabled('effects');
  for(const group of state.poopObjects.values())
    group.visible=showEffects&&!outside&&cameraSees(group);
  for(const group of state.nestObjects.values())
    group.visible=showEffects&&!outside&&cameraSees(group);
  for(const group of state.bottleObjects.values())
    group.visible=showEffects&&!outside&&cameraSees(group);
  for(const group of state.rdSceneObjects.values())
    group.visible=showEffects&&!outside&&cameraSees(group);
  const showVegetation=!window.ISLA_PERFORMANCE
    ||window.ISLA_PERFORMANCE.isEnabled('vegetation');
  for(const group of state.sceneryGroups)
    group.visible=group.userData.performanceLabel==='traffic light'
      ?!outside&&cameraSees(group,Math.max(55,detailRange))
      :showVegetation&&!outside&&cameraSees(group,detailRange)&&!blocksRoom(group);
  const ambientRange=Math.min(detailRange,56);
  if(state.ambientDetails)for(const group of state.ambientDetails.tiles.values())
    group.visible=showVegetation&&!outside&&!occupied&&cameraSees(group,ambientRange);
  if(state.vehicles)state.vehicles.visible=showTraffic&&!outside;
  const playerShowering=!!(frame.player&&frame.player.showeringUntil>frame.worldTime);
  const playerBedSleeping=!!(frame.player&&frame.player.bedSleep&&frame.player.bedSleep.until>frame.worldTime);
  if(state.playerCard){
    state.playerCard.sprite.visible=!frame.riding&&!playerShowering&&!state.protagonist3dEnabled
      &&cameraSees(state.playerCard.sprite);
    state.playerCard.shadow.visible=!frame.riding&&!playerShowering&&!playerBedSleeping&&cameraSees(state.playerCard.shadow);
  }
  if(state.protagonist3d)
    state.protagonist3d.root.visible=!frame.riding&&!playerShowering&&state.protagonist3dEnabled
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

function restoreExteriorCutaway(group){
  if(!group)return;
  group.traverse(object=>{
    const cutaway=object.userData&&object.userData.exteriorCutaway;
    if(!cutaway)return;
    object.material=cutaway.original;
    for(const face of cutaway.faces)face.material.dispose();
    delete object.userData.exteriorCutaway;
  });
}

function setExteriorFaceOpacity(face,opacity){
  const material=face.material;
  const faded=opacity<.999;
  const transparent=faded||face.baseTransparent;
  const depthWrite=faded?false:face.baseDepthWrite;
  material.opacity=face.baseOpacity*opacity;
  if(material.transparent!==transparent||material.depthWrite!==depthWrite){
    material.transparent=transparent;
    material.depthWrite=depthWrite;
    material.needsUpdate=true;
  }
}

function updateExteriorCutaway(frame){
  let target=null;
  const activeBuildingId=state.visibleInteriorBuilding?.int?.id;
  if(!frame.upperFloor&&!frame.insideBuildingFootprint&&frame.insideRoom&&activeBuildingId){
    if(state.houseExterior&&state.houseExterior.userData.interiorId===activeBuildingId)
      target=state.houseExterior;
    else for(const group of state.buildingGroups.values()){
      if(group.userData.interiorId===activeBuildingId){target=group;break}
    }
  }
  if(state.facadeCutawayGroup!==target){
    restoreExteriorCutaway(state.facadeCutawayGroup);
    state.facadeCutawayGroup=target;
    if(target)target.traverse(object=>{
      if(!object.isMesh)return;
      const original=object.material;
      const next=Array.isArray(original)?original.slice():[original];
      const faces=[];
      const addFace=(index,side)=>{
        if(!next[index])return;
        const base=next[index],material=base.clone();
        next[index]=material;
        faces.push({side,material,baseOpacity:base.opacity,
          baseTransparent:base.transparent,baseDepthWrite:base.depthWrite});
      };
      if(object.userData.exteriorShellSide){
        for(let index=0;index<next.length;index++)
          addFace(index,object.userData.exteriorShellSide);
      }else if(object.userData.exteriorRoof){
        for(let index=0;index<next.length;index++)addFace(index,'roof');
      }else if(object.userData.exteriorFacadeSide){
        for(let index=0;index<next.length;index++)
          addFace(index,object.userData.exteriorFacadeSide);
      }else if(object.userData.exteriorWall&&Array.isArray(original)&&original.length>=6){
        for(const side of ['north','south','east','west'])
          addFace(exteriorWallMaterialIndex(side),side);
        addFace(2,'roof');
      }
      if(!faces.length)return;
      object.material=Array.isArray(original)?next:next[0];
      object.userData.exteriorCutaway={original,faces};
    });
  }
  if(!target)return;
  const opacities=exteriorFacadeOpacities(state.camera.position,
    target.userData.facadeCenter,target.userData.facadeRotationY);
  opacities.roof=.12;
  target.traverse(object=>{
    for(const face of object.userData.exteriorCutaway?.faces||[])
      setExteriorFaceOpacity(face,opacities[face.side]);
  });
}

function updateStorefrontGlass(frame,delta){
  const visibleId=state.visibleInteriorBuilding?.int?.id;
  const inside=insideGroundFloorStructure(frame);
  const blend=1-Math.exp(-9*delta);
  for(const group of state.buildingGroups.values()){
    const glass=group.userData.storefrontGlass;
    if(!glass)continue;
    const near=!!visibleId&&group.userData.interiorId===visibleId;
    const targetOpacity=storefrontGlassOpacity(near,near&&inside);
    const diff=targetOpacity-glass.material.opacity;
    if(Math.abs(diff)>.001)glass.material.opacity+=diff*blend;
    else if(glass.material.opacity!==targetOpacity)glass.material.opacity=targetOpacity;
  }
}

function disposeStorefrontGlass(group){
  group?.userData.storefrontGlass?.material.dispose();
}

function updateTerrainTiles(x,z,maxNewTiles=Infinity){
  const bounds=state.world.bounds;
  const initialLoad=!state.terrainTiles.size;
  if(Math.hypot(x-state.lastTerrainX,z-state.lastTerrainZ)>=8){
    state.lastTerrainX=x;
    state.lastTerrainZ=z;
    const wanted=new Set();
    const near=terrainTilesNear(state.land,x,z,state.streamRadius,32);
    const distance=tile=>(tile.bounds.x0+tile.bounds.x1-2*x)**2+(tile.bounds.z0+tile.bounds.z1-2*z)**2;
    const sorted=near.slice().sort((a,b)=>distance(a)-distance(b));
    const ambientMaxD2=(Math.min(state.detailRange,64)*2)**2;
    const ambientTiles=sorted.filter(tile=>distance(tile)<=ambientMaxD2);
    state.ambientDetails?.sync(ambientTiles,true);
    state.pendingTerrainTiles.length=0;
    for(const entry of sorted){
      wanted.add(entry.key);
      if(!state.terrainTiles.has(entry.key))state.pendingTerrainTiles.push(entry);
    }
    for(const [key,mesh] of state.terrainTiles){
      if(wanted.has(key))continue;
      state.worldGroup.remove(mesh);
      mesh.geometry.dispose();
      state.terrainTiles.delete(key);
    }
  }
  const limit=initialLoad?Infinity:maxNewTiles;
  let created=0;
  while(state.pendingTerrainTiles.length&&created<limit){
    const {key,bounds:tile}=state.pendingTerrainTiles.shift();
    if(state.terrainTiles.has(key))continue;
    const mesh=new THREE.Mesh(createTerrainTileGeometry(THREE,tile,bounds,2),state.groundMaterial);
    mesh.userData.performanceCategory='terrain-roads';
    mesh.userData.performanceId=key;
    mesh.userData.performanceLabel=`sector ${key}`;
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set((tile.x0+tile.x1)/2,-.005,(tile.z0+tile.z1)/2);
    state.worldGroup.add(mesh);
    state.terrainTiles.set(key,mesh);
    created++;
  }
}

const buildingShaderHooks=new Map();
const BUILDING_SURFACE_SPEC={
  stucco:{specular:'#2d2b28',shininess:12},
  modern:{specular:'#8093a6',shininess:38},
  industrial:{specular:'#5a6470',shininess:24},
  roof:{specular:'#423e3a',shininess:16},
  wood:{specular:'#4c3c2e',shininess:22},
  glass:{specular:'#d9f6ff',shininess:96}
};
function getBuildingTexturePack(){
  if(!state.buildingTexturePack){
    const perf=typeof window.getPerfProfile==='function'?window.getPerfProfile():{low:false,ultraLow:false};
    const size=state.mobileBudget?.materialPackSize??((perf.low||perf.ultraLow)?256:512);
    const anisotropy=Math.min(state.mobileBudget?.anisotropy??16,state.renderer?.capabilities?.getMaxAnisotropy?.()||4);
    state.buildingTexturePack=createBuildingTexturePack(THREE,size,anisotropy);
  }
  return state.buildingTexturePack;
}
function getPropTexturePack(){
  if(!state.propTexturePack){
    const perf=typeof window.getPerfProfile==='function'?window.getPerfProfile():{low:false,ultraLow:false};
    const size=state.mobileBudget?.materialPackSize??((perf.low||perf.ultraLow)?256:512);
    const anisotropy=Math.min(state.mobileBudget?.anisotropy??16,state.renderer?.capabilities?.getMaxAnisotropy?.()||4);
    state.propTexturePack=createPropTexturePack(THREE,size,anisotropy);
  }
  return state.propTexturePack;
}
function getBuildingShaderHook(surfaceKind){
  if(!buildingShaderHooks.has(surfaceKind)){
    if(Object.prototype.hasOwnProperty.call(PROP_SURFACE_SPEC,surfaceKind)){
      const pack=getPropTexturePack();
      buildingShaderHooks.set(surfaceKind,shader=>applyProp3DShader(shader,pack,surfaceKind));
    }else{
      const pack=getBuildingTexturePack();
      buildingShaderHooks.set(surfaceKind,shader=>applyBuilding3DShader(shader,pack,surfaceKind));
    }
  }
  return buildingShaderHooks.get(surfaceKind);
}
function material(color,buildingSurface=''){
  const key=buildingSurface?`${color}|bld:${buildingSurface}`:color;
  if(!materials.has(key)){
    const surface=surfaceColor(color),glass=surface.opacity<1;
    const spec=buildingSurface&&!glass?(PROP_SURFACE_SPEC[buildingSurface]||BUILDING_SURFACE_SPEC[buildingSurface]||BUILDING_SURFACE_SPEC.stucco):null;
    const mat=new THREE.MeshPhongMaterial({
      ...surface,transparent:glass,depthWrite:!glass,
      specular:glass?'#d9f6ff':(spec?spec.specular:'#202020'),
      shininess:glass?84:(spec?spec.shininess:14)
    });
    if(buildingSurface&&!glass){
      const hook=getBuildingShaderHook(buildingSurface);
      mat.userData.buildingSurface=buildingSurface;
      mat.userData.applyBuildingShader=hook;
      mat.onBeforeCompile=hook;
      mat.customProgramCacheKey=()=>`isla-surface-3d-${buildingSurface}-v1`;
    }
    materials.set(key,mat);
  }
  return materials.get(key);
}
function box(parent,x,y,z,w,h,d,color,buildingSurface=''){
  const mesh=new THREE.Mesh(boxGeometry,material(color,buildingSurface));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
function storefrontGlass(parent,x,y,z,width,height){
  const mesh=new THREE.Mesh(storefrontGlassGeometry,
    new THREE.MeshBasicMaterial({map:storefrontGlassTexture,transparent:true,
      opacity:.94,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
  mesh.position.set(x,y,z);
  mesh.scale.set(width,height,1);
  parent.add(mesh);
  return mesh;
}
function interiorWallBox(side,x,y,z,w,h,d,color,surfaceKind=''){
  let group=state.interiorWallGroups.get(side);
  if(!group){
    group=new THREE.Group();
    group.name=`interior-wall-${side}`;
    state.interiorGroup.add(group);
    state.interiorWallGroups.set(side,group);
  }
  const mesh=box(group,x,y,z,w,h,d,color,surfaceKind);
  let palette=state.interiorWallMaterials.get(side);
  if(!palette){
    palette=new Map();
    state.interiorWallMaterials.set(side,palette);
  }
  const paletteKey=surfaceKind?`${color}|${surfaceKind}`:color;
  let wallMaterial=palette.get(paletteKey);
  if(!wallMaterial){
    wallMaterial=mesh.material.clone();
    if(mesh.material.onBeforeCompile){
      wallMaterial.onBeforeCompile=mesh.material.onBeforeCompile;
      wallMaterial.customProgramCacheKey=mesh.material.customProgramCacheKey;
      wallMaterial.userData.buildingSurface=mesh.material.userData.buildingSurface;
      wallMaterial.userData.applyBuildingShader=mesh.material.userData.applyBuildingShader;
    }
    palette.set(paletteKey,wallMaterial);
  }
  mesh.material=wallMaterial;
  return mesh;
}
function disposeInteriorWallMaterials(){
  for(const palette of state.interiorWallMaterials.values())
    for(const wallMaterial of palette.values())wallMaterial.dispose();
  state.interiorWallMaterials.clear();
  state.interiorWallGroups.clear();
}
function updateInteriorWallTransparency(camera){
  if(!state.roomFloorInfo)return;
  for(const [side,palette] of state.interiorWallMaterials){
    const opacity=interiorWallOpacity(side,camera,state.roomFloorInfo);
    const transparent=opacity<.999;
    for(const wallMaterial of palette.values()){
      if(Math.abs(wallMaterial.opacity-opacity)<.005)continue;
      wallMaterial.opacity=opacity;
      if(wallMaterial.transparent!==transparent||wallMaterial.depthWrite===transparent){
        wallMaterial.transparent=transparent;
        wallMaterial.depthWrite=!transparent;
        wallMaterial.needsUpdate=true;
      }
    }
  }
}
const _scratchColor=new THREE.Color();
function modelColor(color,body){
  if(color==='@body')return body;
  if(color==='@body-dark')return `#${_scratchColor.set(body).multiplyScalar(.72).getHexString()}`;
  if(color==='@body-light')return `#${_scratchColor.set(body).multiplyScalar(1.16).getHexString()}`;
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
function modelParts(parent,model,center,bounds,body,rotationY=0,entryOpening=null,buildingKey=''){
  if(!model||!Array.isArray(model.parts)||!model.bounds)return false;
  const group=new THREE.Group();
  group.position.set(center.x,center.y||0,center.z);
  group.rotation.y=rotationY;
  let sx=bounds.x/model.bounds.x,sy=bounds.y/model.bounds.y,sz=bounds.z/model.bounds.z;
  if(model.keepProportions){const factor=Math.min(sx,sy,sz);sx=sy=sz=factor}
  const isVehicle=Boolean(model.hoverHeight)||String(buildingKey||'').startsWith('vehicle:');
  const isProp=!isVehicle&&String(buildingKey||'').includes(':');
  for(const part of model.parts){
    if(!part||!part.position||!part.size)continue;
    if(entryOpening&&entryOpening.doorParts.includes(part.id))continue;
    const faces=part.faces||{};
    const colors=[faces.right,faces.left,faces.top,faces.bottom,faces.front,faces.back]
      .map(color=>{
        const resolved=modelColor(color,body);
        const surf=isVehicle?classifyVehiclePartSurface(part.id,resolved)
          :isProp?classifyObjectPartSurface(part.id,buildingKey,resolved)
          :(buildingKey?classifyBuildingPartSurface(part.id,buildingKey,resolved):'');
        return material(resolved,surf);
      });
    const segments=Math.max(6,part.segments||8);
    if(/^(walls|stucco-walls)$/.test(part.id)){
      const partY=part.groundFloor?1:sy;
      const partCenter={x:part.position.x*sx,y:part.position.y*partY,z:part.position.z*sz};
      const partSize={x:part.size.x*sx,y:part.size.y*partY,z:part.size.z*sz};
      if(part.size.x/model.bounds.x>.94&&part.size.z/model.bounds.z>.94
        &&Math.abs(part.position.x)<model.bounds.x*.05
        &&Math.abs(part.position.z)<model.bounds.z*.05){
        partCenter.x=0;
        partCenter.z=0;
        partSize.x=bounds.x;
        partSize.z=bounds.z;
      }
      // Retain the actual wall envelope for the instanced night windows.
      parent.userData.windowShell={center:partCenter,size:partSize};
      const doorway=entryOpening&&part.id===entryOpening.wallPart;
      for(const section of buildingShellWallSections({
        center:partCenter,size:partSize,
        openingWidth:doorway?entryOpening.width*sx:0,
        openingHeight:doorway?entryOpening.height*sy:0,
        openingCenterX:doorway?(entryOpening.centerX||0)*sx:partCenter.x
      })){
        const wall=new THREE.Mesh(boxGeometry,colors);
        wall.position.set(section.x,section.y,section.z);
        wall.scale.set(section.w,section.h,section.d);
        wall.userData.exteriorWall=true;
        wall.userData.exteriorShellSide=section.side;
        group.add(wall);
      }
      continue;
    }
    if(part.shape==='cylinder'&&!cylinders.has(segments))
      cylinders.set(segments,new THREE.CylinderGeometry(.5,.5,1,segments));
    const coneKey=part.shape==='cone'?`cone:${segments}:${Number.isFinite(part.topRadius)?part.topRadius:.18}`:'';
    if(coneKey&&!cylinders.has(coneKey))
      cylinders.set(coneKey,new THREE.CylinderGeometry(Number.isFinite(part.topRadius)?part.topRadius:.18,.5,1,segments));
    const isRound=part.shape==='cylinder'||part.shape==='cone';
    const shape=part.shape==='cylinder'?cylinders.get(segments)
      :part.shape==='cone'?cylinders.get(coneKey)
      :part.shape==='wedge'?wedgeGeometry(part.slope):boxGeometry;
    const mesh=new THREE.Mesh(shape,isRound
      ?[colors[4],colors[2],colors[3]]:colors);
    mesh.name=part.id||'';
    if(model.hoverHeight&&colors.some(face=>face.transparent)){
      mesh.material=colors[4];
      mesh.userData.vehicleGlass=true;
      mesh.renderOrder=2;
    }
    if(/-led-diffuser-/.test(part.id))mesh.material=ledDiffuserMaterial;
    const partY=part.groundFloor?1:sy;
    mesh.position.set(part.position.x*sx,part.position.y*partY,part.position.z*sz);
    mesh.scale.set(part.size.x*sx,part.size.y*partY,part.size.z*sz);
    mesh.rotation.x=Number(part.tiltX)||0;
    mesh.userData.exteriorWall=/wall|fachada|pared/i.test(part.id||'');
    mesh.userData.exteriorRoof=/roof|techo|eave|canopy|cornice|parapet/i.test(part.id||'');
    mesh.userData.exteriorFacadeSide=exteriorFacadeAttachmentSide(
      part.position,part.size,model.bounds);
    group.add(mesh);
  }
  if(entryOpening){
    const wall=model.parts.find(part=>part&&part.id===entryOpening.wallPart);
    if(wall){
      const sxDoor=entryOpening.width*sx,syDoor=entryOpening.height*sy;
      const doorX=(entryOpening.centerX||0)*sx;
      const wallY=wall.groundFloor?1:sy;
      const wallCenterY=wall.position.y*wallY,wallHeight=wall.size.y*wallY;
      const wallZ=wall.position.z*sz+wall.size.z*sz/2;
      const wallBottom=wallCenterY-wallHeight/2;
      const jambColor=entryOpening.trim||'#5b2d0b';
      const front=wallZ+.045;
      const facadeBox=(x,y,z,w,h,d,color,surf='wood')=>{
        const mesh=box(group,x,y,z,w,h,d,color,buildingKey?surf:'');
        mesh.userData.exteriorFacadeSide='north';
        return mesh;
      };
      facadeBox(doorX-sxDoor/2-.055,wallBottom+syDoor/2,front,.11,syDoor,.12,jambColor);
      facadeBox(doorX+sxDoor/2+.055,wallBottom+syDoor/2,front,.11,syDoor,.12,jambColor);
      facadeBox(doorX,wallBottom+syDoor,front,sxDoor+.22,.12,.12,jambColor);
      box(group,doorX,wallBottom+.025,front,sxDoor,.05,.22,'#b89b72',buildingKey?'stucco':'');
      if(entryOpening.showDoor!==false){
        const hinge=new THREE.Group();
        hinge.position.set(doorX-sxDoor/2,wallBottom+syDoor/2,front+.035);
        hinge.rotation.y=-Math.PI*.42;
        group.add(hinge);
        const door=box(hinge,sxDoor/2,0,0,sxDoor,syDoor,.055,
          entryOpening.doorColor||'#78350f',buildingKey?'wood':'');
        door.userData.exteriorFacadeSide='north';
      }else{
        parent.userData.storefrontGlass=storefrontGlass(group,doorX,
          wallBottom+syDoor/2,front+.055,sxDoor-.08,syDoor-.08);
      }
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
function openBusinessEntryOpening(model,building){
  if(!model?.parts||!source.buildingIsOpen(building))return null;
  const wall=model.parts.find(part=>/^(walls|stucco-walls)$/.test(part.id));
  if(!wall)return null;
  const front=wall.position.z+wall.size.z/2;
  const candidates=model.parts.filter(part=>
    /door|entry-glass|garage-bay|lobby-glass/.test(part.id)
    &&part.position.z>front-.55&&part.position.y-part.size.y/2<.7);
  candidates.sort((a,b)=>{
    const rank=part=>/door|garage-bay/.test(part.id)?1:0;
    return rank(b)-rank(a)||b.size.x-a.size.x;
  });
  const door=candidates[0];
  const width=door?.size.x||Math.max(1.3,(building.int?.dw||1.8)*model.bounds.x/building.w);
  const centerX=door?.position.x||0;
  const height=door?.size.y||2.2*model.bounds.y/buildingHeight(building,source.buildingKey(building));
  const doorParts=model.parts.filter(part=>
    /door|entry|garage|frame|glass/.test(part.id)
    &&part.position.z>front-.55&&part.position.y-part.size.y/2<.7
    &&Math.abs(part.position.x-centerX)<(part.size.x+width)/2-.05)
    .map(part=>part.id);
  return{wallPart:wall.id,doorParts,width,height,centerX,
    showDoor:false,trim:'#8c7159'};
}
function buildingExpansions(entity){
  const ref=entity&&entity.ref||entity||{};
  const list=[];
  if(typeof S!=='undefined'&&S){
    if(ref.businessId&&S.bizEco?.businesses?.[ref.businessId]?.expansions){
      for(const id of S.bizEco.businesses[ref.businessId].expansions)list.push(id);
    }
    const intId=ref.int&&ref.int.id||'';
    const homePropId=({casa_lomas:'lomas_home',condo_ensanche:'ensanche_apto'})[intId]||intId;
    if(homePropId&&S.homeSys?.props?.[homePropId]?.expansions){
      for(const id of S.homeSys.props[homePropId].expansions)list.push(id);
    }
    if(intId==='casa_barrio'&&list.length===0&&typeof PHYS!=='undefined'&&PHYS.hasHomeExpansion?.('casa_barrio')){
      list.push('cuarto_extra');
    }
  }
  return list;
}
function addBuildingExpansionVisuals(parent,x,z,w,d,h,rotationY,base,expansions){
  if(!expansions||!expansions.length)return;
  const g=new THREE.Group();
  g.position.set(x,base,z);
  g.rotation.y=rotationY;
  const has=id=>expansions.includes(id);
  // Paneles solares / respaldo inversor en el techo
  if(has('respaldo_inversor')||has('energia_solar')){
    for(let i=-1;i<=1;i++){
      const panel=box(g,i*Math.min(1.3,w*.24),h+.42,-d*.15,Math.min(1.05,w*.2),.06,1.25,'#1e3a8a');
      panel.rotation.x=.22;
      panel.userData.exteriorRoof=true;
    }
  }
  // Aire acondicionado / extractor / cuarto frío / ampliación técnica en techo
  if(has('ampliar_local')||has('cocina_grande')||has('cuarto_frio')||has('oficina_adm')||has('cocina_moderna')||has('bano_extra')||has('ampliar_cocina')||has('nuevo_bano')||has('lavanderia')||has('oficina_casa')||has('sala_entretenimiento')){
    const unit=box(g,w*.24,h+.52,-d*.22,1.15,.68,.88,'#cbd5e1');
    unit.userData.exteriorRoof=true;
    const grill=box(g,w*.24,h+.52,-d*.22+.45,.72,.44,.04,'#334155');
    grill.userData.exteriorRoof=true;
  }
  // Terraza / toldo frontal de clientes o patio de vivienda
  if(has('terraza_clientes')||has('terraza_patio')||has('jardin')||has('terraza')||has('patio_jardin')||has('balcon')||has('galeria_ext')||has('cocina_exterior')){
    const awW=Math.min(w*.86,6.4);
    const awning=box(g,0,Math.min(2.65,h-.45),d/2+.72,awW,.12,1.35,'#0ea5e9');
    awning.rotation.x=.14;
    awning.userData.exteriorFacadeSide='north';
    for(const sx of [-awW/2+.15,awW/2-.15]){
      const post=box(g,sx,Math.min(1.3,h*.4),d/2+1.28,.09,Math.min(2.5,h-.55),.09,'#e2e8f0');
      post.userData.exteriorFacadeSide='north';
    }
  }
  // Anexo lateral visible (cuarto extra / garaje propio / área de carga)
  if(has('cuarto_extra')||has('garaje_propio')||has('area_carga')||has('estacionamiento')||has('marquesina_garaje')||has('nueva_habitacion')||has('almacen_hogar')||has('ampliar_sala')){
    const sideX=w/2+1.05;
    const isGarage=has('garaje_propio')||has('estacionamiento')||has('area_carga')||has('marquesina_garaje');
    const roofY=isGarage?2.55:Math.min(2.8,h-.2);
    const annexRoof=box(g,sideX,roofY,0,2.1,.14,Math.min(d*.82,4.2),'#64748b');
    annexRoof.userData.exteriorRoof=true;
    if(isGarage){
      for(const sz of [-Math.min(d*.35,1.8),Math.min(d*.35,1.8)]){
        const post=box(g,w/2+1.98,roofY/2,sz,.12,roofY,.12,'#cbd5e1');
        post.userData.exteriorFacadeSide='east';
      }
    }else{
      const annex=box(g,sideX,roofY/2,0,2.0,roofY,Math.min(d*.76,3.8),'#e2d4be');
      annex.userData.exteriorFacadeSide='east';
    }
  }
  // Segundo nivel / baranda superior
  if(has('segundo_nivel')||has('segundo_nivel_casa')){
    const rail=box(g,0,h+.35,d/2-.06,w*.88,.48,.08,'#e2e8f0');
    rail.userData.exteriorFacadeSide='north';
  }
  // Cámaras de seguridad en fachada
  if(has('sistema_seguridad')){
    for(const sx of [-w/2+.35,w/2-.35]){
      const cam=box(g,sx,Math.min(2.9,h-.35),d/2+.14,.2,.14,.28,'#1e293b');
      cam.userData.exteriorFacadeSide='north';
      const led=box(g,sx,Math.min(2.9,h-.35),d/2+.29,.06,.06,.03,'#ef4444');
      led.userData.exteriorFacadeSide='north';
    }
  }
  parent.add(g);
}
function buildingHeight(entity,key){
  if(entity.ref?._lot)return entity.ref.h;
  const height=Math.max(1,Number(entity.h)||3);
  const exps=buildingExpansions(entity);
  const twoFloor=key==='home-2f'||key==='home-2f-patio'||exps.includes('segundo_nivel_casa')||exps.includes('segundo_nivel');
  return twoFloor?Math.max(height,5.8):height;
}
const groundByBuilding=new WeakMap();
function buildingGround(entity,rotationY){
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const owner=entity.ref||entity,previous=groundByBuilding.get(owner);
  const {x,z,elevation}=entity;
  if(previous&&previous.x===x&&previous.z===z&&previous.w===w&&previous.d===d&&
     previous.rotationY===rotationY&&previous.elevation===elevation)return previous.result;
  const local=buildingLocalFootprint(w,d,rotationY);
  const range=terrainFootprintRange(x,z,local.w,local.d,rotationY);
  const result={base:range.max+(Number(elevation)||0),low:range.min};
  groundByBuilding.set(owner,{x,z,w,d,rotationY,elevation,result});
  return result;
}
function addBuildingFoundation(parent,x,z,w,d,rotationY,base,low){
  const bottom=low-.12;
  if(base-bottom<.22)return;
  const local=buildingLocalFootprint(w,d,rotationY);
  const foundation=box(parent,x,(base+bottom)/2,z,local.w,base-bottom,local.d,'#817c70','industrial');
  foundation.rotation.y=rotationY;
}
function addBuildingSteps(parent,entity,rotationY,base,originX=0,originZ=0,originY=0){
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const local=buildingLocalFootprint(w,d,rotationY);
  const plan=planBuildingSteps(entity.x,entity.z,local.w,local.d,rotationY,base);
  if(!plan)return;
  const stairs=new THREE.Group();
  stairs.userData.spatialRole='entry_access';
  stairs.position.set(originX,-originY,originZ);
  stairs.rotation.y=rotationY;
  parent.add(stairs);
  const landingDistance=local.d/2+plan.landing/2;
  parent.userData.access={cx:entity.x,cz:entity.z,c:Math.cos(rotationY),
    s:Math.sin(rotationY),front:local.d/2,plan,base};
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
function addInteriorWallDecor(floor,roomBuilding,room,x0,x1,z0,z1,entry){
  const cx=floor.cx||0,cz=floor.cz||0,w=floor.w||6,d=floor.d||5;
  if(w<2.2||d<2.2)return;
  const profile=classifyInteriorDecorProfile(room,roomBuilding?.n,roomBuilding?.sty);
  const {theme,tier,variant,palette}=profile;
  const backSide=entry==='north'?'south':entry==='south'?'north':entry==='east'?'west':'east';
  const sideA=entry==='north'||entry==='south'?'west':'south';
  const sideB=entry==='north'||entry==='south'?'east':'north';

  // Helper: coloca una pieza plana sobre la cara interior de la pared indicada (geometría agrupada en batch)
  const onWall=(side,along,y,out,tw,th,td,color,surf='plastic')=>{
    if(side==='south')return interiorWallBox(side,cx+along,y,z0+.06+out,tw,th,td,color,surf);
    if(side==='north')return interiorWallBox(side,cx+along,y,z1-.06-out,tw,th,td,color,surf);
    if(side==='west')return interiorWallBox(side,x0+.06+out,y,cz+along,td,th,tw,color,surf);
    return interiorWallBox(side,x1-.06-out,y,cz+along,td,th,tw,color,surf);
  };
  const addWallFan=(side,along,y=2.05)=>{
    onWall(side,along,y,.02,.16,.24,.04,'#475569','metal');
    onWall(side,along,y+.02,.08,.44,.44,.06,'#cbd5e1','metal');
    onWall(side,along,y+.02,.11,.14,.14,.03,'#0284c7','plastic');
  };
  const addDominicanCalendar=(side,along,y=1.64)=>{
    onWall(side,along,y,.015,.52,.72,.02,'#f8fafc','plastic');
    onWall(side,along,y+.22,.025,.48,.22,.015,palette.accent,'fabric');
    for(let r=0;r<3;r++)onWall(side,along,y-.04-r*.1,.025,.42,.04,.012,r===0?'#dc2626':'#334155','plastic');
  };

  if(theme==='home'){
    if(tier==='popular'){
      // Retratos familiares agrupados en pared trasera
      [-.55,0,.55].forEach((ox,i)=>{
        onWall(backSide,ox,1.62+(i===1?.08:0),.015,.4,.48,.03,palette.frame,'propwood');
        onWall(backSide,ox,1.62+(i===1?.08:0),.03,.32,.38,.018,['#fef3c7','#dbeafe','#fce7f3'][(i+variant)%3],'fabric');
      });
      // Zócalo desgastado sutil en viviendas populares
      onWall(backSide,0,.18,.01,Math.min(w-.6,5.4),.26,.02,palette.wear,'propstone');
      addWallFan(sideB,0,2.05);
    }else{
      // Cuadro caribeño moderno + repisa
      const artW=Math.min(1.5,w*.32);
      onWall(backSide,0,1.62,.015,artW+.12,.92,.04,palette.frame,'propwood');
      onWall(backSide,0,1.76,.035,artW,.42,.02,'#38bdf8','fabric');
      onWall(backSide,0,1.42,.035,artW,.34,.02,'#0284c7','fabric');
      onWall(backSide,artW*.22,1.82,.045,.18,.18,.02,'#facc15','fabric');
      if(w>=4.5){
        const sx=Math.min(w*.3,1.8);
        onWall(backSide,-sx,1.45,.08,.85,.05,.18,'#92400e','propwood');
        onWall(backSide,-sx-.18,1.59,.08,.12,.22,.12,'#ef4444','fabric');
        onWall(backSide,-sx-.04,1.61,.08,.12,.26,.12,'#3b82f6','fabric');
        onWall(backSide,-sx+.16,1.58,.08,.16,.2,.14,'#22c55e','propstone');
      }
      // Reloj de pared en pared lateral B
      onWall(sideB,0,1.82,.02,.38,.38,.04,'#334155','metal');
      onWall(sideB,0,1.82,.038,.3,.3,.02,'#f8fafc','plastic');
      onWall(sideB,0,1.86,.05,.03,.11,.015,'#0f172a','metal');
      onWall(sideB,.05,1.82,.05,.1,.03,.015,'#ef4444','metal');
    }
    // Ventana interior con cortinas diferenciadas por nivel económico y vivienda
    if(d>=3.2){
      onWall(sideA,0,1.62,.015,1.25,.95,.04,'#f8fafc','propwood');
      onWall(sideA,0,1.62,.03,1.08,.8,.02,'#bae6fd','glass');
      onWall(sideA,-.66,1.58,.045,.24,1.15,.04,palette.curtain,'fabric');
      onWall(sideA,.66,1.58,.045,.24,1.15,.04,palette.curtain,'fabric');
    }
  }else{
    // Negocios diferenciados por establecimiento
    const boardW=Math.min(2.2,w*.42);
    const accent=palette.accent;
    onWall(backSide,0,1.72,.018,boardW+.12,1.05,.04,'#475569','metal');
    onWall(backSide,0,1.72,.035,boardW,.92,.02,theme==='medical'||theme==='laundry'?'#f8fafc':'#0f172a','plastic');
    onWall(backSide,0,2.08,.048,boardW*.88,.14,.02,accent,theme==='nightlife'||theme==='cinema'?'emissive':'plastic');
    if(theme==='medical'){
      onWall(backSide,0,1.66,.05,.44,.14,.02,'#ef4444','emissive');
      onWall(backSide,0,1.66,.05,.14,.44,.02,'#ef4444','emissive');
    }else if(theme==='barber'){
      // Franja tricolor de barbería sobre pared trasera
      [-.32,0,.32].forEach((ox,i)=>onWall(backSide,ox,1.64,.048,.24,.56,.018,['#dc2626','#f8fafc','#2563eb'][i],'plastic'));
    }else{
      for(let i=0;i<3;i++){
        onWall(backSide,0,1.84-i*.2,.048,boardW*.74,.055,.015,i%2?'#94a3b8':'#f8fafc','plastic');
      }
    }
    if(theme==='nightlife'||theme==='cinema'||tier==='moderno'){
      onWall(backSide,0,2.34,.025,Math.min(w*.7,3.4),.07,.03,accent,'emissive');
    }
    // Pared lateral A según tipo de negocio
    if(theme==='barber'){
      onWall(sideA,0,1.52,.018,1.5,1.15,.04,'#334155','metal');
      onWall(sideA,0,1.52,.035,1.34,1.0,.02,'#bae6fd','glass');
    }else if(theme==='workshop'){
      onWall(sideA,0,1.58,.02,1.6,.95,.03,'#334155','metal');
      for(let i=-2;i<=2;i++)onWall(sideA,i*.26,1.58,.045,.07,.45,.03,i%2?'#cbd5e1':'#f97316','metal');
      onWall(backSide,0,.22,.012,Math.min(w-.8,4.6),.14,.02,'#eab308','plastic');
    }else if(theme==='cinema'){
      [-.65,.65].forEach((ox,i)=>{
        onWall(sideA,ox,1.62,.02,.85,1.2,.035,'#1e1b4b','metal');
        onWall(sideA,ox,1.62,.038,.72,1.02,.02,i?'#f59e0b':'#a855f7','emissive');
      });
    }else{
      const shelfColors=theme==='medical'
        ?['#f8fafc','#dcfce7','#dbeafe','#f8fafc','#a7f3d0']
        :theme==='laundry'
          ?['#38bdf8','#facc15','#f8fafc','#0ea5e9','#fb7185']
          :['#ef4444','#facc15','#22c55e','#38bdf8','#f97316'];
      for(let row=0;row<2;row++){
        const sy=1.32+row*.46;
        onWall(sideA,0,sy,.09,Math.min(1.8,d*.36),.05,.18,theme==='medical'?'#e2e8f0':'#92400e',theme==='medical'?'metal':'propwood');
        for(let p=-2;p<=2;p++){
          onWall(sideA,p*.28,sy+.14,.09,.16,.22,.12,shelfColors[(p+4+row+variant)%5],'plastic');
        }
      }
    }
    // Pared lateral B: calendario de colmado/taller + abanico de pared o cartel promocional
    if(theme==='colmado'||theme==='workshop'){
      addDominicanCalendar(sideB,-.35,1.64);
      addWallFan(sideB,.45,2.05);
    }else{
      onWall(sideB,0,1.64,.018,.95,1.15,.035,'#1e293b','metal');
      onWall(sideB,0,1.68,.032,.82,.92,.02,accent,'fabric');
      onWall(sideB,0,1.52,.044,.62,.22,.018,'#f8fafc','plastic');
    }
  }
}
const ELECTRICAL_INTERIOR_RE=/(tv|tele|fridge|nevera|freezer|micro|stove|estufa|oven|desk|pc|laptop|comp|fan|abanic|ac|aire|wash|lavador|coffee|cafet|lamp|lampar|consol|speaker|bocin|juke|arcade|register|caja|pos|atm|cajero|vend|heat|calent|cooler|vitrin|print|router|modem|server|monitor|screen)/i;
function addInteriorOutletsAndCables(g,floor,x0,x1,z0,z1,entry,doorWidth,devices){
  const cx=floor.cx||0,cz=floor.cz||0,w=floor.w||6,d=floor.d||5;
  if(w<2||d<2)return;
  const outlets=[];
  const nearDoor=(side,along)=>side===entry&&Math.abs(along)<doorWidth/2+.45;
  const wallCoords=(side,along,out)=>{
    if(side==='south')return{x:cx+along,z:z0+.06+out};
    if(side==='north')return{x:cx+along,z:z1-.06-out};
    if(side==='west')return{x:x0+.06+out,z:cz+along};
    return{x:x1-.06-out,z:cz+along};
  };
  const placeOutlet=(side,along,plugged)=>{
    const maxAlong=(side==='south'||side==='north'?w:d)/2-.35;
    if(maxAlong<=.1)return null;
    let clamped=clamp(along,-maxAlong,maxAlong);
    if(nearDoor(side,clamped)){
      const alt=clamped>=0?doorWidth/2+.55:-(doorWidth/2+.55);
      if(Math.abs(alt)<=maxAlong)clamped=alt;
      else return null;
    }
    const existing=outlets.find(o=>o.side===side&&Math.abs(o.along-clamped)<.55);
    if(existing){
      if(plugged&&!existing.plugged){
        existing.plugged=true;
        const p=wallCoords(side,existing.along,.042);
        const horiz=side==='south'||side==='north';
        interiorWallBox(side,p.x,.36,p.z,horiz?.048:.055,.048,horiz?.055:.048,'#18181b');
      }
      return existing;
    }
    const horiz=side==='south'||side==='north';
    const plate=wallCoords(side,clamped,.014);
    const slot=wallCoords(side,clamped,.025);
    // Placa blanca del tomacorriente + doble enchufe oscuro
    interiorWallBox(side,plate.x,.36,plate.z,horiz?.115:.018,.165,horiz?.018:.115,'#f1f5f9');
    interiorWallBox(side,slot.x,.395,slot.z,horiz?.055:.014,.036,horiz?.014:.055,'#1e293b');
    interiorWallBox(side,slot.x,.325,slot.z,horiz?.055:.014,.036,horiz?.014:.055,'#1e293b');
    if(plugged){
      const p=wallCoords(side,clamped,.042);
      interiorWallBox(side,p.x,.36,p.z,horiz?.048:.055,.048,horiz?.055:.048,'#18181b');
    }
    const pt=wallCoords(side,clamped,.058);
    const rec={side,along:clamped,x:pt.x,y:.36,z:pt.z,plugged:!!plugged};
    outlets.push(rec);
    return rec;
  };
  // Tomacorrientes base en paredes de la habitación
  const backSide=entry==='north'?'south':entry==='south'?'north':entry==='east'?'west':'east';
  const sideA=entry==='north'||entry==='south'?'west':'south';
  const sideB=entry==='north'||entry==='south'?'east':'north';
  placeOutlet(backSide,-Math.min(1.4,w*.26),false);
  placeOutlet(backSide,Math.min(1.4,w*.26),false);
  placeOutlet(sideA,0,false);
  placeOutlet(sideB,0,false);
  // Conectar cada dispositivo eléctrico al tomacorriente más cercano en pared con cable 3D
  const cordMat=material('#18181b');
  for(const dev of devices){
    const candidates=[
      {side:'south',dist:Math.abs(dev.z-z0),along:dev.x-cx},
      {side:'north',dist:Math.abs(z1-dev.z),along:dev.x-cx},
      {side:'west',dist:Math.abs(dev.x-x0),along:dev.z-cz},
      {side:'east',dist:Math.abs(x1-dev.x),along:dev.z-cz}
    ].sort((a,b)=>a.dist-b.dist);
    const best=candidates.find(c=>c.dist<=3.2&&!nearDoor(c.side,c.along))||candidates[0];
    if(!best||best.dist>3.5)continue;
    const outlet=placeOutlet(best.side,best.along,true);
    if(!outlet)continue;
    const startX=dev.x+(outlet.x-dev.x)*.28;
    const startZ=dev.z+(outlet.z-dev.z)*.28;
    const startY=clamp(dev.y,.18,.88);
    const mid1X=startX+(outlet.x-startX)*.38;
    const mid1Z=startZ+(outlet.z-startZ)*.38;
    const mid2X=startX+(outlet.x-startX)*.82;
    const mid2Z=startZ+(outlet.z-startZ)*.82;
    const curve=new THREE.CatmullRomCurve3([
      new THREE.Vector3(startX,startY,startZ),
      new THREE.Vector3(mid1X,.045,mid1Z),
      new THREE.Vector3(mid2X,.045,mid2Z),
      new THREE.Vector3(outlet.x,outlet.y,outlet.z)
    ]);
    const cord=new THREE.Mesh(new THREE.TubeGeometry(curve,10,.014,5,false),cordMat);
    cord.userData.interiorCable=true;
    g.add(cord);
  }
}
let screenAtlasMaterial=null;
const inactiveScreenMaterial=new THREE.MeshBasicMaterial({color:'#111622'});
function getScreenAtlasMaterial(){
  if(screenAtlasMaterial)return screenAtlasMaterial;
  const texture=new THREE.TextureLoader().load(SCREEN_ATLAS_URL);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.generateMipmaps=false;
  texture.minFilter=THREE.LinearFilter;
  screenAtlasMaterial=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
  return screenAtlasMaterial;
}
function mountInteriorScreen(group,object,fitted,dims,baseY,yaw){
  const cinema=object.screenMedia==='cinema';
  const width=Math.min(dims.x*(cinema?.96:.94),dims.y*(cinema?.94:.90)*16/9);
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,width*9/16),inactiveScreenMaterial);
  const front=dims.z/2+.012;
  mesh.position.set(fitted.x+Math.sin(yaw)*front,baseY+dims.y/2,fitted.z+Math.cos(yaw)*front);
  mesh.rotation.y=yaw;
  mesh.userData.screenMedia=true;
  group.add(mesh);
  state.interiorScreens.push({mesh,object,tile:-1});
}
function updateInteriorScreens(now,active){
  if(!active||!state.interiorScreens?.length||now<(state.nextScreenFrame??0))return;
  state.nextScreenFrame=now+SCREEN_FRAME_MS;
  for(const screen of state.interiorScreens){
    const {mesh,object}=screen;
    const clip=source.screenMediaClip(object);
    if(clip===null){mesh.material=inactiveScreenMaterial;continue}
    const activeMaterial=getScreenAtlasMaterial();
    mesh.material=activeMaterial.map.image?activeMaterial:inactiveScreenMaterial;
    const {tile,u0,u1,v0,v1}=screenFrame(now/1000,clip);
    if(tile===screen.tile)continue;
    const uv=mesh.geometry.attributes.uv;
    uv.setXY(0,u0,v1);uv.setXY(1,u1,v1);uv.setXY(2,u0,v0);uv.setXY(3,u1,v0);
    uv.needsUpdate=true;
    screen.tile=tile;
  }
}
function syncInterior(room='casa_barrio_ground',building=null){
  const house=source.house();
  if(!state.interiorGroup){
    state.interiorGroup=new THREE.Group();
    state.scene.add(state.interiorGroup);
  }
  if(house){
    const key=source.buildingKey(house),exps=buildingExpansions(house),height=buildingHeight(house,key);
    const rotationY=source.buildingRotation(house);
    const signature=[house.x,house.z,house.w,house.d,height,house.elevation,
      house.col,key,rotationY,exps.join(',')].join('|');
    if(!state.houseExterior||state.houseExterior.userData.signature!==signature){
      if(state.houseExterior){
        if(state.facadeCutawayGroup===state.houseExterior){
          restoreExteriorCutaway(state.houseExterior);
          state.facadeCutawayGroup=null;
        }
        releaseCompiledMeshes(state.houseExterior);
        state.scene.remove(state.houseExterior);
      }
      state.houseExterior=new THREE.Group();
      const ground=buildingGround(house,rotationY);
      state.houseExterior.position.y=ground.base;
      state.houseExterior.userData.interiorId=house.int&&house.int.id||'';
      state.houseExterior.userData.facadeCenter={x:house.x,z:house.z};
      state.houseExterior.userData.facadeRotationY=rotationY;
      state.houseExterior.userData.signature=signature;
      setCullBounds(state.houseExterior,house.x,height/2,house.z,
        Math.hypot(house.w/2,height/2,house.d/2)+.35);
      state.scene.add(state.houseExterior);
      const model=fitHomeExterior(source.model(`building:${key}`));
      const local=buildingLocalFootprint(house.w,house.d,rotationY);
      const entry=homeEntryOpening(key);
      const opening=entry&&model?{...entry,width:(house.int.dw||1.8)*model.bounds.x/local.w,
        height:2.16*model.bounds.y/height}:entry;
      addBuildingFoundation(state.houseExterior,house.x,house.z,house.w,house.d,rotationY,0,ground.low-ground.base);
      addBuildingSteps(state.houseExterior,house,rotationY,ground.base,house.x,house.z,ground.base);
      if(!modelParts(state.houseExterior,model,{x:house.x,z:house.z},
        {x:local.w,y:height,z:local.d},house.col,rotationY,opening,key)){
        const shell=new THREE.Group();
        shell.position.set(house.x,0,house.z);
        shell.rotation.y=rotationY;
        state.houseExterior.add(shell);
        for(const section of buildingShellWallSections({
          center:{x:0,y:height/2,z:0},size:{x:local.w,y:height,z:local.d}
        })){
          const wall=box(shell,section.x,section.y,section.z,
            section.w,section.h,section.d,house.col,'stucco');
          wall.material=Array(6).fill(wall.material);
          wall.userData.exteriorWall=true;
          wall.userData.exteriorShellSide=section.side;
        }
      }
      addBuildingExpansionVisuals(state.houseExterior,house.x,house.z,local.w,local.d,height,rotationY,0,exps);
      compileStaticMeshes(state.houseExterior,mesh=>{
        const data=mesh.userData;
        if(data.exteriorWall&&!data.exteriorShellSide&&!data.exteriorFacadeSide)return true;
        return Object.keys(data).some(k=>!['exteriorWall','exteriorRoof','exteriorFacadeSide','exteriorShellSide'].includes(k));
      },true);
    }
  }
  const roomBuilding=building||(room==='casa_barrio_ground'?house:null);
  state.roomGroundY=roomBuilding
    ?buildingGround(roomBuilding,source.buildingRotation(roomBuilding)).base:0;
  state.interiorGroup.position.y=state.roomGroundY;
  const floor=source.interiorFloor(room,building);
  state.roomBuilding=building;
  if(!floor)return;
  state.roomFloorInfo={cx:floor.cx||0,cz:floor.cz||0,w:floor.w,d:floor.d,
    groundY:state.roomGroundY,ceilingY:state.roomGroundY+2.6};
  const signature=JSON.stringify({room,cx:floor.cx,cz:floor.cz,w:floor.w,d:floor.d,wc:floor.wc,fl:floor.fl,
    entrySide:floor.entrySide,dw:floor.dw,zones:floor.zones,walls:floor.walls,
    objects:floor.objects.map(o=>[o.k,o.x,o.z,o.w,o.d,o.h,o.rot,o.c,o.placedUid,source.mountedItems(o)])});
  if(signature===state.roomSignature)return;
  state.roomId=room;
  state.roomSignature=signature;
  disposeInteriorWallMaterials();
  state.interiorWallColliders=[];
  state.flights=[];
  releaseCompiledMeshes(state.interiorGroup);
  state.interiorGroup.clear();
  state.interiorLeds=[];
  for(const screen of state.interiorScreens||[])screen.mesh.geometry.dispose();
  state.interiorScreens=[];
  state.nextScreenFrame=0;
  const g=state.interiorGroup;
  box(g,floor.cx,-.04,floor.cz,floor.w,.08,floor.d,'#8c6b4e','propstone');
  state.floorSurface?.geometry.dispose();
  state.floorSurface?.material.dispose();
  state.floorSurface=floorSurface(floor);
  g.add(state.floorSurface);
  const wallColor=floor.wc||'#fef3c7';
  for(const wall of interiorWallSections(floor))
    interiorWallBox(wall.side,wall.x,wall.y,wall.z,
      wall.w,wall.h,wall.d,wallColor,'stucco');
  const trim=`#${new THREE.Color(wallColor).multiplyScalar(.62).getHexString()}`;
  const x0=floor.cx-floor.w/2,x1=floor.cx+floor.w/2;
  const z0=floor.cz-floor.d/2,z1=floor.cz+floor.d/2;
  for(const [side,z] of [['south',z0],['north',z1]]){
    interiorWallBox(side,floor.cx,2.54,z,floor.w,.12,.09,trim,'propwood');
  }
  for(const [side,x] of [['west',x0],['east',x1]]){
    interiorWallBox(side,x,2.54,floor.cz,.09,.12,floor.d,trim,'propwood');
  }
  for(const wall of interiorWallSections(floor)){
    if(wall.y<2)interiorWallBox(wall.side,wall.x,.115,wall.z,
      wall.w+.025,.2,wall.d+.025,trim,'propwood');
  }
  const entry=floor.entrySide||'north',doorWidth=Math.max(.8,floor.dw||1.8);
  const horizontal=entry==='north'||entry==='south';
  const doorX=entry==='east'?x1:entry==='west'?x0:floor.cx;
  const doorZ=entry==='north'?z1:entry==='south'?z0:floor.cz;
  for(const sign of [-1,1])interiorWallBox(entry,
    doorX+(horizontal?sign*doorWidth/2:0),1.12,
    doorZ+(horizontal?0:sign*doorWidth/2),
    horizontal?.09:.14,2.24,horizontal?.14:.09,trim,'propwood');
  interiorWallBox(entry,doorX,2.25,doorZ,
    horizontal?doorWidth:.14,.12,horizontal?.14:doorWidth,trim,'propwood');
  box(g,doorX,.018,doorZ,horizontal?doorWidth:.55,.035,horizontal?.55:doorWidth,'#b89b72','propwood');
  addInteriorWallDecor(floor,roomBuilding,room,x0,x1,z0,z1,entry);
  state.roomFixtures=[];
  const cols=floor.w<6?1:floor.w<13?2:3,rows=floor.d<8?1:2;
  for(let i=0;i<cols*rows;i++){
    const x=floor.cx+floor.w*((i%cols+.5)/cols-.5);
    const z=floor.cz+floor.d*((Math.floor(i/cols)+.5)/rows-.5);
    state.roomFixtures.push({x,z});
    const width=Math.min(1.25,floor.w*.18);
    box(g,x,2.54,z,width+.12,.035,.44,'#64748b','metal');
    box(g,x,2.515,z,width,.012,.35,'#fff7df').material=ledDiffuserMaterial;
  }
  for(const wall of floor.walls){
    const wx=(wall[0]+wall[2])/2,wz=(wall[1]+wall[3])/2;
    const ww=Math.max(.08,wall[2]-wall[0]),wd=Math.max(.08,wall[3]-wall[1]),wh=wall[4]||2.4;
    box(g,wx,wh/2,wz,ww,wh,wd,wall[5]||wallColor,'stucco');
    state.interiorWallColliders.push({x:wx,z:wz,w:ww,d:wd,y0:0,y1:wh,rotationY:0});
  }
  const electricalDevices=[];
  for(const o of floor.objects){
    if(!Number.isFinite(o.x)||!Number.isFinite(o.z))continue;
    const pose=interiorObjectPose(o),dims=pose.bounds;
    if(o.k==='stairs'){
      const steps=new THREE.Group();steps.position.set(o.x,0,o.z);
      const yaw=pose.rotationY+(o.rot||o.z>=floor.cz?0:Math.PI);
      steps.rotation.y=yaw;g.add(steps);
      const count=Math.max(3,Math.round(dims.z/.27));
      state.flights.push({x:o.x,z:o.z,c:Math.cos(yaw),s:Math.sin(yaw),
        width:dims.x,depth:dims.z,count});
      for(let i=0;i<count;i++)box(steps,0,(i+1)*.09,
        -dims.z/2+(i+.5)*dims.z/count,dims.x,(i+1)*.18,dims.z/count,'#8b775c','propwood');
      continue;
    }
    if(o.k==='door'){
      const frame=new THREE.Group();frame.position.set(o.x,0,o.z);
      frame.rotation.y=pose.rotationY;g.add(frame);
      for(const sign of [-1,1])box(frame,sign*dims.x/2,dims.y/2,0,.07,dims.y,Math.max(.1,dims.z),o.c||trim,'propwood');
      box(frame,0,dims.y-.06,0,dims.x,.12,Math.max(.1,dims.z),o.c||trim);
      continue;
    }
    const fitted=interiorObjectPlacement(o,floor,pose);
    const modelKey=source.furnitureKey(o),model=source.model(`furniture:${modelKey}`);
    const vertical=interiorObjectVerticalLayout(o,modelKey,model,floor.objects,pose);
    dims.y=vertical.height;
    if(vertical.stand){
      box(g,fitted.x,.38,fitted.z,pose.footprint.x+.08,.76,pose.footprint.z+.08,'#64748b');
      box(g,fitted.x,.775,fitted.z,pose.footprint.x+.14,.035,pose.footprint.z+.14,'#d1d5db');
    }
    const mounted=source.mountedItems(o);
    if(mounted.length){
      const top=new THREE.Group();
      top.position.set(fitted.x,vertical.baseY+dims.y+.005,fitted.z);
      top.rotation.y=pose.rotationY;
      g.add(top);
      for(const item of mounted){
        const cell=dims.x/item.slots;
        const x=(item.slot+.5)*cell-dims.x/2;
        const scale=Math.min(1,cell*.92/item.w,dims.z*.92/item.d);
        const size={x:item.w*scale,y:item.h*scale,z:item.d*scale};
        if(!item.model||!modelParts(top,source.model(`furniture:${item.model}`),{x,y:0,z:0},size,item.c,0,null,`furniture:${item.model}`)){
          box(top,x,size.y/2,0,size.x,size.y,size.z,item.c,'plastic');
          box(top,x,size.y*.6,size.z/2,size.x*.7,size.y*.26,.008,item.accent,'metal');
        }
      }
    }
    if(o.screenMedia==='cinema'){
      box(g,fitted.x,vertical.baseY+dims.y/2,fitted.z,dims.x,dims.y,dims.z,'#141827');
    }else if(!modelParts(g,model,
      {x:fitted.x,y:vertical.baseY,z:fitted.z},dims,o.c||'#64748b',pose.rotationY,null,`furniture:${modelKey||o.k||'prop'}`)){
      const fallback=new THREE.Group();fallback.position.set(fitted.x,vertical.baseY,fitted.z);
      fallback.rotation.y=pose.rotationY;g.add(fallback);
      box(fallback,0,dims.y/2,0,dims.x,dims.y,dims.z,o.c||'#64748b','propwood');
    }
    if(o.screenMedia==='cinema'||(o.homeItemId==='tv_smart'||o.homeItemId==='smart_tv'))
      mountInteriorScreen(g,o,fitted,dims,vertical.baseY,pose.rotationY);
    if(mounted.length||ELECTRICAL_INTERIOR_RE.test(o.k||'')||ELECTRICAL_INTERIOR_RE.test(modelKey||'')||ELECTRICAL_INTERIOR_RE.test(o.n||'')){
      electricalDevices.push({x:fitted.x,y:vertical.baseY+dims.y*.42,z:fitted.z});
    }
  }
  addInteriorOutletsAndCables(g,floor,x0,x1,z0,z1,entry,doorWidth,electricalDevices);
  const deviceLedPalette=['#34d399','#38bdf8','#fbbf24','#ef4444'];
  const deviceLedPatterns=['activity','heartbeat','blink','steady'];
  for(let i=0;i<electricalDevices.length;i++){
    const dev=electricalDevices[i];
    const led=createMicroLed(THREE,ledHaloTexture,{
      x:dev.x,y:dev.y+.06,z:dev.z,
      color:deviceLedPalette[i%deviceLedPalette.length],
      radius:.018,haloScale:.17,
      pattern:deviceLedPatterns[i%deviceLedPatterns.length],
      phase:i*1.37,baseOpacity:.72,nightOnly:false
    });
    g.add(led.group);
    state.interiorLeds.push(led);
  }
  compileStaticMeshes(g,mesh=>{
    if(mesh.userData.screenMedia||mesh===state.floorSurface||mesh.material===ledDiffuserMaterial)return true;
    for(let parent=mesh.parent;parent&&parent!==g;parent=parent.parent){
      if(parent.name&&(parent.name.startsWith('interior-wall-')||parent.name==='micro-led'))return true;
    }
    return false;
  });
}
function refreshGroundTexture(force=false){
  const data=source.groundTexture(),bounds=state.world.bounds;
  if(!data||!data.canvas)throw new Error('Falta la textura base del terreno para la vista 3D.');
  const topology=source.pedestrianAccess();
  if(!force&&state.groundRevision===data.revision&&state.groundTopology===topology)return;
  state.groundTopology=topology;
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
  context.save();
  context.scale(state.groundCanvas.width/(bounds.x1-bounds.x0),
    state.groundCanvas.height/(bounds.z1-bounds.z0));
  context.translate(-bounds.x0,-bounds.z0);
  context.lineJoin='round';
  for(const entry of Object.values(topology.entrances)){
    if(!entry.path?.length)continue;
    context.beginPath();
    context.moveTo(entry.path[0].x,entry.path[0].z);
    for(const p of entry.path.slice(1))context.lineTo(p.x,p.z);
    context.strokeStyle='rgba(96,83,63,.55)';
    context.lineWidth=1.16;
    context.stroke();
    context.strokeStyle='#dfd2b5';
    context.lineWidth=1;
    context.stroke();
  }
  context.fillStyle='rgba(250,248,228,.78)';
  for(const {geometry:g} of Object.values(topology.crosswalks)){
    const w=g.x1-g.x0,d=g.z1-g.z0;
    for(let offset=.25;offset<Math.max(w,d)-.35;offset+=.65){
      if(w>d)context.fillRect(g.x0+offset,g.z0,.32,d);
      else context.fillRect(g.x0,g.z0+offset,w,.32);
    }
  }
  context.restore();
  state.groundRevision=data.revision;
  state.groundTexture.needsUpdate=true;
  if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.recordTextureUpdate();
}
function makeGroundDetailTexture(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const context=canvas.getContext('2d');
  const image=context.createImageData(256,256);
  let seed=137;
  for(let i=0;i<image.data.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=88+(seed>>>24)*.34;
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
  const width=b.x1-b.x0,depth=b.z1-b.z0;
  const deviceTextureLimit=state.renderer.capabilities.getMaxTextureSize?.()||2048;
  const maxTextureSize=Math.max(1,Math.min(state.mobileBudget?.groundTextureLimit??4096,deviceTextureLimit));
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
  const anisotropy=Math.min(state.mobileBudget?.anisotropy??16,state.renderer.capabilities.getMaxAnisotropy());
  state.groundTexture.anisotropy=anisotropy;
  state.groundDetailTexture.anisotropy=anisotropy;
  state.groundDetailTexture.repeat.set(width/4,depth/4);
  const perfProfile=typeof window.getPerfProfile==='function'?window.getPerfProfile():{low:false,ultraLow:false};
  const matPackSize=state.mobileBudget?.materialPackSize??((perfProfile.low||perfProfile.ultraLow)?256:512);
  state.groundMaterialPack=createGroundMaterialPack(THREE,matPackSize,anisotropy);
  state.groundSplatTexture=createGroundSplatTexture(THREE,b,state.world.roads||[],state.world.sidewalks||[],256);
  const lamps=state.world.poles.filter(([, ,variant])=>variant<.5)
    .slice(0,groundShaderLampLimit)
    .map(([x,z])=>new THREE.Vector2((x-b.x0)/width,1-(z-b.z0)/depth));
  const lampCount=lamps.length;
  while(lamps.length<groundShaderLampLimit)lamps.push(new THREE.Vector2());
  state.groundMaterial=new THREE.MeshPhongMaterial({
    map:state.groundTexture,bumpMap:state.groundDetailTexture,bumpScale:.024,
    toneMapped:false,specular:'#3a424d',shininess:22
  });
  state.groundMaterial.onBeforeCompile=shader=>{
    applyGround3DShader(shader,{
      uPilotDaylight:{value:1},
      uPilotNight:{value:0},
      uPilotLampPositions:{value:lamps},
      uPilotLampCount:{value:lampCount},
      uGroundDetail:{value:state.groundDetailTexture},
      uDetailRepeat:{value:new THREE.Vector2(width/4,depth/4)},
      uGroundMaterials:{value:state.groundMaterialPack},
      uGroundSplat:{value:state.groundSplatTexture},
      uRoadWet:{value:0},uRainTime:{value:0}
    });
    state.groundShader=shader;
  };
  state.groundMaterial.customProgramCacheKey=()=> 'isla-ground-3d-splat-v7';
  refreshGroundTexture(true);
  // Keep distant land under the streamed tiles, including in aerial views.
  const land=state.land;
  const distant=new THREE.Mesh(createTerrainTileGeometry(THREE,land,b,6),
    new THREE.MeshBasicMaterial({map:state.groundTexture,toneMapped:false}));
  distant.name='distant-terrain';
  distant.rotation.x=-Math.PI/2;
  distant.position.set((land.x0+land.x1)/2,-.09,(land.z0+land.z1)/2);
  state.worldGroup.add(distant);
}
function addExploreMarker(){
  const marker=new THREE.Group();
  marker.name='gps-navigation-beacon';
  const ringMat=new THREE.MeshBasicMaterial({color:'#38bdf8',transparent:true,opacity:.88,
    depthWrite:false,side:THREE.DoubleSide});
  const ring=new THREE.Mesh(new THREE.RingGeometry(.62,.95,32),ringMat);
  ring.rotation.x=-Math.PI/2;
  ring.position.y=.06;

  const areaMat=new THREE.MeshBasicMaterial({color:'#38bdf8',transparent:true,opacity:.18,
    depthWrite:false,side:THREE.DoubleSide});
  const area=new THREE.Mesh(new THREE.CircleGeometry(.62,24),areaMat);
  area.rotation.x=-Math.PI/2;
  area.position.y=.045;

  const beamMat=new THREE.MeshBasicMaterial({color:'#38bdf8',transparent:true,opacity:.26,
    depthWrite:false,side:THREE.DoubleSide});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.14,.32,7.5,14,1,true),beamMat);
  beam.position.y=3.8;

  const diamondMat=new THREE.MeshBasicMaterial({color:'#7dd3fc',transparent:true,opacity:.95,depthWrite:false});
  const diamond=new THREE.Mesh(new THREE.OctahedronGeometry(.36),diamondMat);
  diamond.position.y=2.6;

  marker.add(area,ring,beam,diamond);
  marker.userData={ring,ringMat,area,areaMat,beam,beamMat,diamond,diamondMat,lastColor:''};
  marker.visible=false;
  state.worldGroup.add(marker);
  state.exploreMarker=marker;

  // Trazado 3D opcional de la ruta WSD sobre calles y aceras
  const routeGeo=new THREE.BufferGeometry();
  const routeMat=new THREE.LineBasicMaterial({color:'#38bdf8',transparent:true,opacity:.85,depthWrite:false});
  const routeLine=new THREE.Line(routeGeo,routeMat);
  routeLine.name='gps-route-line';
  routeLine.frustumCulled=false;
  routeLine.visible=false;
  state.worldGroup.add(routeLine);
  state.gpsRouteLine=routeLine;

  if(!state.gpsEdge3d&&typeof document!=='undefined'&&document.body){
    const el=document.createElement('div');
    el.id='gpsEdge3d';
    el.setAttribute('aria-live','polite');
    el.style.cssText='position:fixed;z-index:26;pointer-events:none;display:none;padding:4px 10px;border-radius:999px;background:rgba(11,18,30,.9);color:#f8fafc;font:800 11px/1.25 system-ui,sans-serif;border:2px solid #38bdf8;box-shadow:0 6px 18px rgba(0,0,0,.45);white-space:nowrap;transform:translate(-50%,-50%)';
    document.body.appendChild(el);
    state.gpsEdge3d=el;
  }
}
const palmTrunkGeometry=new THREE.CylinderGeometry(.11,.19,3.4,7);
const lampBulbGeometry=new THREE.SphereGeometry(.11,8,6);
const trafficBulbGeometry=new THREE.SphereGeometry(.17,8,6);
const overheadWireMaterial=new THREE.MeshBasicMaterial({color:'#1a1410',toneMapped:false});
const overheadFlagMaterial=new THREE.MeshBasicMaterial({
  vertexColors:true,side:THREE.DoubleSide,toneMapped:false
});

function mergeSimpleGeometries(geometries,withColors=false){
  let totalVertices=0,totalIndices=0;
  for(const g of geometries){
    const pos=g.getAttribute('position');
    if(!pos)continue;
    totalVertices+=pos.count;
    totalIndices+=g.index?g.index.count:pos.count;
  }
  if(!totalVertices)return null;
  const positions=new Float32Array(totalVertices*3);
  const colors=withColors?new Float32Array(totalVertices*3):null;
  const indices=new Uint32Array(totalIndices);
  let vOffset=0,iOffset=0;
  for(const g of geometries){
    const pos=g.getAttribute('position');
    if(!pos)continue;
    positions.set(pos.array,vOffset*3);
    if(colors){
      const col=g.getAttribute('color');
      if(col)colors.set(col.array,vOffset*3);
    }
    if(g.index){
      const src=g.index.array;
      for(let i=0;i<src.length;i++)indices[iOffset+i]=src[i]+vOffset;
      iOffset+=src.length;
    }else{
      for(let i=0;i<pos.count;i++)indices[iOffset+i]=vOffset+i;
      iOffset+=pos.count;
    }
    vOffset+=pos.count;
    g.dispose();
  }
  const merged=new THREE.BufferGeometry();
  merged.setAttribute('position',new THREE.BufferAttribute(positions,3));
  if(colors)merged.setAttribute('color',new THREE.BufferAttribute(colors,3));
  merged.setIndex(new THREE.BufferAttribute(indices,1));
  merged.computeBoundingSphere();
  return merged;
}

function addStreetScenery(){
  const world=state.world,group=state.worldGroup;
  for(const [x,z] of world.palms){
    const palm=new THREE.Group();
    palm.userData.performanceCategory='vegetation';
    palm.userData.performanceId=`palm:${x}:${z}`;
    palm.userData.performanceLabel='palm';
    palm.position.set(x,terrainHeightAt(x,z),z);
    const trunk=new THREE.Mesh(palmTrunkGeometry,material('#a47148'));
    trunk.position.y=1.7;
    palm.add(trunk);
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3;
      const leaf=box(palm,Math.sin(angle)*.8,3.3,Math.cos(angle)*.8,.48,.08,2.05,
        i%2?'#38b000':'#40916c');
      leaf.rotation.y=angle;
      leaf.rotation.x=-.28;
    }
    compileStaticMeshes(palm);
    setCullBounds(palm,0,2,0,4);
    group.add(palm);
    state.sceneryGroups.push(palm);
  }
  for(const [x,z,variant] of world.poles){
    const pole=new THREE.Group();
    pole.userData.performanceCategory='infrastructure';
    pole.userData.performanceId=`pole:${x}:${z}`;
    pole.userData.performanceLabel=variant<.5?'street lamp':'utility pole';
    const groundY=terrainHeightAt(x,z)+(state.sidewalkRelief?.elevationAt?.(x,z)||0);
    pole.position.set(x,groundY,z);
    box(pole,0,3,0,.23,6,.23,'#6b4a2e');
    box(pole,0,5.86,0,1.8,.17,.19,'#6b4a2e');
    let bulb=null,halo=null;
    if(variant<.5){
      box(pole,.32,5.95,0,.5,.11,.24,'#ddd6b5');
      const lampSeed=windowHash(`${x.toFixed(2)}:${z.toFixed(2)}`);
      const wear=lampSeed%100<24 ? .25+((lampSeed>>>8)%55)/100 : 0;
      const shared=wear===0;
      bulb=new THREE.Mesh(lampBulbGeometry,shared?streetLampBulbMaterial:streetLampBulbMaterial.clone());
      bulb.position.set(.32,5.82,.08);
      pole.add(bulb);
      halo=new THREE.Sprite(shared?lampHaloMaterial:lampHaloMaterial.clone());
      halo.position.set(.32,5.82,.08);
      halo.scale.set(4,4,1);
      halo.visible=false;
      pole.add(halo);
      state.streetLamps.push({
        x:x+.32,y:groundY+5.82,z:z+.08,color:'#ffc987',intensity:8,distance:20.5,
        bulb,halo,wear,shared,phase:(lampSeed>>>16)/0xffff*Math.PI*2,flicker:1
      });
    }
    if(variant>.55)box(pole,.43,5.2,0,.5,.7,.3,'#8d99ae');
    compileStaticMeshes(pole,mesh=>mesh===bulb||mesh===halo);
    setCullBounds(pole,0,3,0,4);
    group.add(pole);
    state.sceneryGroups.push(pole);
  }
  for(const light of world.trafficLights){
    const signal=new THREE.Group();
    signal.userData.performanceCategory='infrastructure';
    signal.userData.performanceId=`traffic-light:${light.x}:${light.z}`;
    signal.userData.performanceLabel='traffic light';
    const groundY=terrainHeightAt(light.x,light.z);
    signal.position.set(light.x,groundY,light.z);
    const direction=-1,dir=light.dir||1;
    signal.rotation.y=light.ax==='z'?(dir>0?Math.PI:0):-dir*Math.PI/2;
    box(signal,0,2.3,0,.2,4.6,.2,'#334155');
    box(signal,direction*1.4,4.5,0,2.8,.16,.2,'#334155');
    box(signal,direction*2.55,3.84,0,.64,1.32,.38,'#0f172a');
    const bulbs={},bulbMeshes=new Set();
    for(const [phase,y,color] of [['r',4.2,'#ef4444'],['y',3.84,'#facc15'],['g',3.48,'#22c55e']]){
      const bulb=new THREE.Mesh(trafficBulbGeometry,material('#1e293b'));
      bulb.position.set(direction*2.55,y,.23);
      signal.add(bulb);
      bulbMeshes.add(bulb);
      bulbs[phase]={mesh:bulb,color,
        x:light.x+(light.ax==='z'?2.55:-.23)*dir,y:groundY+y,
        z:light.z+(light.ax==='x'?-2.55:-.23)*dir};
    }
    compileStaticMeshes(signal,mesh=>bulbMeshes.has(mesh));
    group.add(signal);
    setCullBounds(signal,0,2.5,0,4);
    state.sceneryGroups.push(signal);
    state.trafficHeads.push({light,bulbs});
  }
  updateTrafficLights();
}
function isWorldPointPowered(x,z,globalBlackout){
  if(globalBlackout)return false;
  if(typeof sectorOf==='function'&&typeof sectorPower==='function'&&Number.isFinite(x)&&Number.isFinite(z)){
    return !!sectorPower(sectorOf(x,z));
  }
  return true;
}
function updateTrafficLights(){
  const globalBlk=typeof BLK!=='undefined'&&!!BLK;
  const blinkAmber=Math.floor(Date.now()/700)%2===0;
  for(const {light,bulbs} of state.trafficHeads){
    const powered=isWorldPointPowered(light.x,light.z,globalBlk);
    const phase=powered?source.trafficPhase(light):(blinkAmber?'yellow':'off');
    for(const [key,bulb] of Object.entries(bulbs))
      bulb.mesh.material=phase===key?trafficSignalMaterials[key]:material('#1e293b');
  }
}
function createLocalLightPool(){
  const perf=typeof window.getPerfProfile==='function'?window.getPerfProfile():{low:false,ultraLow:false};
  const poolSize=state.mobileBudget?.localLightPool??((perf.low||perf.ultraLow)?4:6);
  for(let i=0;i<poolSize;i++){
    const light=new THREE.PointLight('#ffc987',0,16,2);
    state.localLights.push(light);
    state.scene.add(light);
  }
}
function addElectricalServiceDrops(){
  const chunks=new Map();
  for(const drop of state.world.serviceDrops||[]){
    const start=new THREE.Vector3(drop.pole.x,drop.pole.y,drop.pole.z);
    const end=new THREE.Vector3(drop.ubox.x,drop.ubox.y,drop.ubox.z);
    start.y+=terrainHeightAt(start.x,start.z);
    end.y+=terrainHeightAt(end.x,end.z);
    const length=Math.hypot(end.x-start.x,end.z-start.z);
    if(length<.1)continue;
    const mx=(start.x+end.x)/2,mz=(start.z+end.z)/2;
    const control=new THREE.Vector3(mx,Math.max(start.y,end.y)-length*.16,mz);
    const curve=new THREE.QuadraticBezierCurve3(start,control,end);
    const geometry=new THREE.TubeGeometry(curve,Math.max(8,Math.ceil(length*1.5)),.014,4,false);
    const key=`${Math.floor(mx/48)}:${Math.floor(mz/48)}`;
    let bucket=chunks.get(key);
    if(!bucket){bucket=[];chunks.set(key,bucket)}
    bucket.push(geometry);
  }
  for(const [key,geometries] of chunks){
    const merged=mergeSimpleGeometries(geometries,false);
    if(!merged)continue;
    const cable=new THREE.Mesh(merged,overheadWireMaterial);
    cable.name=`service-drops-${key}`;
    cable.userData.performanceCategory='infrastructure';
    cable.userData.performanceId=`service-drops:${key}`;
    cable.userData.performanceLabel='individual electrical service drop';
    const sphere=merged.boundingSphere;
    setCullBounds(cable,sphere.center.x,sphere.center.y,sphere.center.z,sphere.radius+1);
    state.worldGroup.add(cable);
    state.sceneryGroups.push(cable);
  }
}
function addOverheadWires(){
  const pennantColors=['#ff006e','#f8fafc','#ffbe0b'].map(hex=>new THREE.Color(hex));
  const wireChunks=new Map();
  const flagChunks=new Map();
  for(const wire of state.world.wires){
    const start=new THREE.Vector3(wire[0],wire[1],wire[2]);
    const end=new THREE.Vector3(wire[3],wire[4],wire[5]);
    start.y+=terrainHeightAt(start.x,start.z);
    end.y+=terrainHeightAt(end.x,end.z);
    const length=Math.hypot(end.x-start.x,end.z-start.z);
    if(length<.1)continue;
    const mx=(start.x+end.x)/2,mz=(start.z+end.z)/2;
    const control=new THREE.Vector3(mx,
      (start.y+end.y)/2-(Math.max(0,Number(wire[6])||0)*length*.24),mz);
    const curve=new THREE.QuadraticBezierCurve3(start,control,end);
    const key=`${Math.floor(mx/48)}:${Math.floor(mz/48)}`;
    let wireBucket=wireChunks.get(key);
    if(!wireBucket){wireBucket=[];wireChunks.set(key,wireBucket)}
    wireBucket.push(new THREE.TubeGeometry(curve,
      Math.max(6,Math.min(20,Math.ceil(length*1.4))),.018,3,false));
    if(!wire[7])continue;
    let flagBucket=flagChunks.get(key);
    if(!flagBucket){flagBucket={positions:[],colors:[]};flagChunks.set(key,flagBucket)}
    const dx=end.x-start.x,dz=end.z-start.z;
    const halfWidth=.11;
    for(let i=0;i<3;i++){
      const point=curve.getPoint((i+1)/4);
      const px=-dz/length*halfWidth,pz=dx/length*halfWidth;
      flagBucket.positions.push(point.x-px,point.y,point.z-pz,
        point.x+px,point.y,point.z+pz,point.x,point.y-.32,point.z);
      const color=pennantColors[i];
      for(let j=0;j<3;j++)flagBucket.colors.push(color.r,color.g,color.b);
    }
  }
  for(const [key,geometries] of wireChunks){
    const merged=mergeSimpleGeometries(geometries,false);
    if(!merged)continue;
    const cable=new THREE.Mesh(merged,overheadWireMaterial);
    cable.userData.performanceCategory='infrastructure';
    cable.userData.performanceId=`wires:${key}`;
    cable.userData.performanceLabel='overhead cables';
    const sphere=merged.boundingSphere;
    setCullBounds(cable,sphere.center.x,sphere.center.y,sphere.center.z,sphere.radius+1);
    state.worldGroup.add(cable);
    state.sceneryGroups.push(cable);
  }
  for(const [key,bucket] of flagChunks){
    if(!bucket.positions.length)continue;
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(bucket.positions,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(bucket.colors,3));
    geometry.computeBoundingSphere();
    const flags=new THREE.Mesh(geometry,overheadFlagMaterial);
    flags.userData.performanceCategory='signage';
    flags.userData.performanceId=`flags:${key}`;
    flags.userData.performanceLabel='overhead flags';
    const sphere=geometry.boundingSphere;
    setCullBounds(flags,sphere.center.x,sphere.center.y,sphere.center.z,sphere.radius+1);
    state.worldGroup.add(flags);
    state.sceneryGroups.push(flags);
  }
}
function makeLotSite(group,lot,w,d,h,base,rotationY){
  const site=new THREE.Group(),phase=lot.workPhase;
  group.add(site);
  site.position.y=base;
  site.rotation.y=rotationY;
  const beam=(x,y,z,width,height,depth,color)=>box(site,x,y,z,width,height,depth,color);
  beam(0,.09,0,w,.18,d,phase>=2?'#929494':'#997452');
  if(!phase)return;
  const safety=lot.lotState==='halted'?'#dc3838':'#ffb719';
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      beam(side*(w/2-.2),.48,end*(d/2-.2),.14,.96,.14,safety);
      if(phase>=2)beam(side*(w/2-.42),h/2,end*(d/2-.42),.29,h,.29,'#a7a9ad');
    }
    beam(0,.65,side*(d/2-.2),w,.13,.1,safety);
    if(phase>=3){
      beam(0,h-.14,side*(d/2-.42),w-.55,.28,.29,'#85898c');
      beam(side*(w/2-.42),h-.14,0,.29,.28,d-.55,'#85898c');
    }
    if(phase>=4){
      const wall=phase===7?'#edce96':'#b9694b';
      beam(side*(w/2-.42),h/2,0,.22,h-.25,d-.6,wall);
      beam(side*(w/4+.35),h/2,d/2-.4,w/2-1.25,h-.25,.22,wall);
      if(phase>=6)beam(side*1.02,h/2,d/2-.22,.1,h,.1,'#38bdf8');
      if(phase===7)beam(side*w*.3,2,d/2-.23,1.1,1.3,.12,'#264860');
    }
  }
  if(phase>=4)beam(0,h/2,-d/2+.4,w-.6,h-.25,.22,'#bb7550');
  if(phase>=5)beam(0,h,0,w,.23,d,'#939ca2');
}

function makeBuilding(entity,preserveEntryAccess=false){
  const buildStarted=performance.now();
  const group=new THREE.Group();
  const w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
  const key=source.buildingKey(entity);
  const h=buildingHeight(entity,key),rotationY=source.buildingRotation(entity);
  const local=buildingLocalFootprint(w,d,rotationY);
  const {base,low}=buildingGround(entity,rotationY);
  const facade=(entity.ref||entity).int?.nativeFacade;
  const model=facade?null:source.model(`building:${key}`);
  const entry=openBusinessEntryOpening(model,entity.ref||entity);
  const lot=entity.ref;
  if(lot?._lot&&(lot.workPhase||['vacant','demolished'].includes(lot.lotState))){
    makeLotSite(group,lot,local.w,local.d,h,base,rotationY);
  }else if(!modelParts(group,model,{x:0,y:base,z:0},
    {x:local.w,y:h,z:local.d},color,rotationY,entry,key)){
    const shell=new THREE.Group();
    shell.position.y=base;
    shell.rotation.y=rotationY;
    group.userData.windowShell={center:{x:0,y:h/2,z:0},size:{x:local.w,y:h,z:local.d}};
    const open=source.buildingIsOpen(entity.ref||entity);
    const entryWidth=entity.ref?.int?.dw||entity.int?.dw||1.8;
    const wallSurface=classifyBuildingPartSurface('walls',key,color,facade);
    for(const section of buildingShellWallSections({
      center:{x:0,y:h/2,z:0},size:{x:local.w,y:h,z:local.d},
      openingWidth:open?entryWidth:0,
      openingHeight:2.2
    })){
      const wall=box(shell,section.x,section.y,section.z,
        section.w,section.h,section.d,color,wallSurface);
      wall.material=Array(6).fill(wall.material);
      wall.userData.exteriorWall=true;
      wall.userData.exteriorShellSide=section.side;
    }
    box(shell,0,h+.15,0,local.w+.35,.3,local.d+.35,'#624f46','roof')
      .userData.exteriorRoof=true;
    if(facade)addNativeFacade(shell,local.w,local.d,h,entryWidth,facade,open,box);
    if(!open&&!facade)box(shell,0,.95,local.d/2+.06,.95,1.9,.1,'#483c35','wood')
      .userData.exteriorFacadeSide='north';
    else if(open&&facade?.kind!=='garage'&&facade?.kind!=='home')group.userData.storefrontGlass=storefrontGlass(shell,0,1.1,
      local.d/2+.08,entryWidth-.08,2.12);
    group.add(shell);
  }
  addBuildingFoundation(group,0,0,w,d,rotationY,base,low);
  addBuildingSteps(group,entity,rotationY,base);
  const exps=buildingExpansions(entity);
  addBuildingExpansionVisuals(group,0,0,local.w,local.d,h,rotationY,base,exps);
  group.position.set(entity.x,0,entity.z);
  compileStaticMeshes(group,mesh=>{
    if(preserveEntryAccess){
      for(let parent=mesh.parent;parent&&parent!==group;parent=parent.parent)
        if(parent.userData.spatialRole==='entry_access')return true;
      if(mesh.userData.exteriorRoof||mesh.userData.exteriorFacadeSide)return true;
    }
    const data=mesh.userData;
    if(data.exteriorWall&&!data.exteriorShellSide&&!data.exteriorFacadeSide)return true;
    return Object.keys(data).some(key=>!['exteriorWall','exteriorRoof','exteriorFacadeSide','exteriorShellSide'].includes(key));
  },true);
  setCullBounds(group,0,base+h/2,0,Math.hypot(w/2,h/2,d/2)+.35);
  group.userData.interiorId=entity.ref&&entity.ref.int&&entity.ref.int.id
    ||entity.int&&entity.int.id||'';
  group.userData.facadeCenter={x:entity.x,z:entity.z};
  group.userData.facadeRotationY=rotationY;
  group.userData.signature=[entity.x,entity.z,w,d,h,base,color,key,rotationY,entity.ref?._lot&&entity.ref.n,
    source.buildingIsOpen(entity.ref||entity),exps.join(',')].join('|');
  group.userData.performance={
    category:'buildings',id:String(entity.id),buildMs:performance.now()-buildStarted,
    updateMs:0,rebuilds:1,updates:0,rebuildTimes:[performance.now()]
  };
  group.userData.performanceLabel=entity.n||entity.name||key;
  return group;
}
state.measureBuildingGeometry=entity=>{
  const group=makeBuilding(entity,true);
  try{return measureBuildingFootprint(THREE,group)}
  finally{releaseCompiledMeshes(group)}
};
function addFamilyMotion(group,object){
  const {motion,x,z}=object;
  if(motion==='rueda_fortuna'){
    const wheel=new THREE.Group();
    wheel.position.set(x,2.45,z+.12);
    wheel.add(new THREE.Mesh(new THREE.TorusGeometry(1.7,.055,7,28),material('#f472b6')));
    const colors=['#facc15','#38bdf8','#34d399','#a855f7','#fb923c','#f472b6','#22d3ee','#ef4444'];
    const cabins=[];
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const spoke=box(wheel,0,0,0,3.3,.045,.055,colors[i]);
      spoke.rotation.z=angle;
      const cabin=new THREE.Group();
      cabin.position.set(Math.sin(angle)*1.7,Math.cos(angle)*1.7,0);
      box(cabin,0,-.15,0,.34,.3,.3,colors[i]);
      box(cabin,0,.02,.02,.3,.07,.32,'#fef08a');
      wheel.add(cabin);
      cabins.push(cabin);
    }
    group.add(wheel);
    group.userData.familyMotion={kind:'wheel',wheel,cabins};
  }else if(motion==='carrusel'){
    const carousel=new THREE.Group(),horses=[];
    carousel.position.set(x,0,z);
    const colors=['#f472b6','#38bdf8','#a78bfa','#fb923c'];
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2,horse=new THREE.Group();
      horse.position.set(Math.sin(angle)*1.3,.72,Math.cos(angle)*1.3);
      box(horse,0,0,0,.46,.24,.68,colors[i]);
      box(horse,.04,.2,.2,.18,.38,.2,'#fef08a');
      box(horse,.05,.38,.3,.3,.25,.24,colors[i]);
      for(const side of [-1,1])for(const front of [-1,1])
        box(horse,side*.14,-.2,front*.22,.07,.35,.07,'#f8fafc');
      carousel.add(horse);
      horses.push(horse);
    }
    group.add(carousel);
    group.userData.familyMotion={kind:'carousel',carousel,horses};
  }else if(motion==='tren_magico'){
    const train=new THREE.Group();
    train.position.set(x,0,z);
    box(train,-.12,.62,0,1.35,.72,.72,'#dc2626');
    box(train,.43,1.08,0,.64,.55,.72,'#38bdf8');
    box(train,-.48,1.05,0,.25,.48,.27,'#0f172a');
    box(train,-.48,1.38,0,.14,.22,.14,'#334155');
    for(const wx of [-.52,.38])for(const wz of [-.38,.38])
      box(train,wx,.17,wz,.26,.26,.12,'#111827');
    group.add(train);
    group.userData.familyMotion={kind:'train',train,x};
  }else if(motion==='montana_rusa'){
    const coaster=new THREE.Group(),cars=[];
    for(let i=0;i<3;i++){
      const car=new THREE.Group();
      box(car,0,0,0,.72,.42,.62,['#facc15','#38bdf8','#a855f7'][i]);
      box(car,0,.26,-.04,.42,.22,.4,'#0f172a');
      for(const side of [-1,1])box(car,side*.25,-.25,0,.16,.12,.16,'#111827');
      coaster.add(car);
      cars.push(car);
    }
    group.add(coaster);
    group.userData.familyMotion={kind:'coaster',coaster,cars,x,z};
  }else if(motion==='parque_acuatico'){
    const jets=[];
    for(let i=0;i<3;i++){
      const jet=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,1,7),
        material('#7dd3fc'));
      jet.position.set(x+.8+i*.35,.7,z+.72);
      group.add(jet);
      jets.push(jet);
    }
    group.userData.familyMotion={kind:'jets',jets};
  }else if(motion==='castillo_inflable'){
    group.userData.familyMotion={kind:'bounce',x,z};
  }else if(motion==='carritos_chocones'){
    const cars=[];
    const colors=['#f43f5e','#22c55e','#facc15'];
    for(let i=0;i<3;i++){
      const car=new THREE.Group();
      box(car,0,.22,0,.72,.3,.52,colors[i]);
      box(car,0,.43,-.04,.38,.18,.36,'#bae6fd');
      for(const side of [-1,1])box(car,side*.27,.08,0,.16,.12,.16,'#0f172a');
      group.add(car);
      cars.push({car,phase:i*Math.PI*2/3});
    }
    group.userData.familyMotion={kind:'bumper',cars,x,z};
  }else if(motion==='souvenir-shop'){
    const balloons=[],colors=['#f43f5e','#38bdf8','#facc15'];
    for(let i=0;i<3;i++){
      const balloon=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),material(colors[i]));
      balloon.position.set(x+(i-1)*.52,2.7,z+.95);
      group.add(balloon);
      box(group,balloon.position.x,2.43,balloon.position.z,.018,.42,.018,'#f8fafc');
      balloons.push({balloon,baseY:2.7,phase:i});
    }
    group.userData.familyMotion={kind:'balloons',balloons};
  }
}
const stallWheel=new THREE.CylinderGeometry(.27,.27,.12,12);
function makeFoodStall(group,object){
  const {x,z,color}=object,grill=object.key==='food:grill',open=object.indicator==='open';
  const part=(dx,y,dz,w,h,d,c,surf='metal')=>box(group,x+dx,y,z+dz,w,h,d,c,surf);
  part(0,.61,.45,2.72,.76,.68,color,'carpaint');
  part(0,1.04,.45,2.88,.09,.8,'#bdc8cc','metal');
  for(const sign of [-1,1]){
    part(sign*1.31,1.72,.35,.065,1.48,.065,'#414854','metal');
    const wheel=new THREE.Mesh(stallWheel,material('#242635','rubber'));
    wheel.rotation.x=Math.PI/2;wheel.position.set(x+sign*.99,.28,z+.81);
    group.add(wheel);
    part(sign*.99,.28,.89,.16,.16,.04,'#adb5bd','metal');
  }
  for(let i=0;i<10;i++){
    const stripe=i%2?'#fff0cd':color;
    part((i-4.5)*.34,2.48,0,.34,.11,2.14,stripe,'fabric').rotation.x=.08;
    part((i-4.5)*.34,2.28,1.02,.34,.22,.07,stripe,'fabric');
  }
  if(!open){part(0,1.57,.45,2.53,.97,.55,'#67727c','metal');return}
  part(0,2.34,.18,1.3,.045,.1,'#fff9cd','emissive');
  const stallLed=createMicroLed(THREE,ledHaloTexture,{
    x,y:2.30,z:z+.18,
    color:'#ffe3a3',radius:.04,haloScale:.75,
    pattern:'fluorescent',phase:windowHash(object.id||`${x}:${z}`)%628/100,
    baseOpacity:.78,nightOnly:true,withBead:false,
    lightIntensity:2.3,lightDistance:8.5,dayFactor:0
  });
  group.add(stallLed.group);
  group.userData.microLeds=group.userData.microLeds||[];
  group.userData.microLeds.push(stallLed);
  part(-.45,1.16,.45,1.45,.14,.62,grill?'#303540':'#f0cc87',grill?'metal':'propwood');
  for(let i=0;i<5;i++){
    part(-1+i*.27,1.26,.44,.18,.08,.38,grill?'#a8532b':'#e3a238','plastic');
  }
  for(const [i,c] of ['#cf3522','#ffbc28','#f4ede2'].entries()){
    part(.65+.17*i,1.24,.48,.12,.3,.12,c,'plastic');
    part(.65+.17*i,1.43,.48,.05,.09,.05,'#f8fafc','plastic');
  }
  if(grill)part(-1.06,1.8,-.42,.23,1.55,.23,'#454955','metal');
}

function syncOutdoorObjects(player,budgetMs=Infinity){
  const seen=new Set();
  const uboxLights=[];
  const parkLights=[];
  const ledLights=[];
  const outdoorLeds=[];
  const incremental=Number.isFinite(budgetMs)&&state.objectGroups.size>0;
  const deadline=incremental?performance.now()+budgetMs:Infinity;
  let built=0,deferred=false;
  const maxBuilds=incremental?4:Infinity;
  const rangeLimit=state.streamRadius+16;
  const rangeLimitSq=rangeLimit*rangeLimit;
  const objects=source.outdoorObjects();
  for(const object of objects){
    const dx=object.x-player.x,dz=object.z-player.z;
    if(dx*dx+dz*dz>rangeLimitSq)continue;
    seen.add(object.id);
    const updateStarted=performance.now();
    const signature=[object.key,object.x,object.z,object.bounds.x,
      object.bounds.y,object.bounds.z,object.color,object.rotation,object.indicator,
      object.fillTier,object.lightColor,object.motion].join('|');
    const current=state.objectGroups.get(object.id);
    if(current&&current.userData.signature===signature){
      const metrics=current.userData.performance;
      if(metrics){
        metrics.updates++;
        metrics.updateMs+=performance.now()-updateStarted;
      }
      if(current.userData.uboxLight)uboxLights.push(current.userData.uboxLight);
      if(current.userData.parkLight)parkLights.push(current.userData.parkLight);
      if(current.userData.microLeds){
        for(const led of current.userData.microLeds){
          outdoorLeds.push(led);
          if(led.lightSource)ledLights.push(led.lightSource);
        }
      }
      continue;
    }
    if(incremental&&(built>=maxBuilds||(built>0&&performance.now()>=deadline))){
      deferred=true;
      if(current?.userData.uboxLight)uboxLights.push(current.userData.uboxLight);
      if(current?.userData.parkLight)parkLights.push(current.userData.parkLight);
      if(current?.userData.microLeds){
        for(const led of current.userData.microLeds){
          outdoorLeds.push(led);
          if(led.lightSource)ledLights.push(led.lightSource);
        }
      }
      continue;
    }
    built++;
    const previousMetrics=current&&current.userData.performance;
    if(current){
      releaseCompiledMeshes(current);
      state.scene.remove(current);
    }
    const buildStarted=performance.now();
    const group=new THREE.Group();
    if(object.key.startsWith('food:'))makeFoodStall(group,object);
    else if(!modelParts(group,source.model(object.key),{x:object.x,z:object.z},
      object.bounds,object.color,(Number(object.rotation)||0)*Math.PI/180,null,`object:${object.key}`)){
      if(!state.missingModelWarnings.has(object.key)){
        console.warn(`Modelo 3D ausente para ${object.key}; se muestra un volumen provisional.`);
        state.missingModelWarnings.add(object.key);
      }
      const {x:width,y:height,z:depth}=object.bounds;
      const fallback=box(group,object.x,height/2,object.z,width,height,depth,object.color||'#64748b');
      fallback.rotation.y=(Number(object.rotation)||0)*Math.PI/180;
    }
    if(object.key==='furniture:ubox'&&object.infrastructure==='underground'){
      group.traverse(child=>{
        if(child.isMesh&&/^(service-tube|service-head|service-anchor)$/.test(child.name)){
          child.visible=false;
        }
      });
    }
    if(object.motion)addFamilyMotion(group,object);
    if(object.key==='sanitation:street-bin'){
      const tier=Number(object.fillTier)||0;
      if(tier>=1){
        const bag=new THREE.Mesh(trashBagGeometry,material('#1e293b'));
        bag.position.set(object.x+.32,.78,object.z+.2);
        bag.scale.set(.34,.25,.31);
        group.add(bag);
      }
      if(tier>=2){
        const secondBag=new THREE.Mesh(trashBagGeometry,material('#0f172a'));
        secondBag.position.set(object.x-.32,.82,object.z+.18);
        secondBag.scale.set(.29,.23,.27);
        group.add(secondBag);
        group.userData.trashFlyCenter={x:object.x,z:object.z};
        group.userData.trashFlies=Array.from({length:3},(_,index)=>{
          const fly=new THREE.Mesh(trashFlyGeometry,material('#111827'));
          fly.scale.setScalar(.035);
          group.add(fly);
          return{mesh:fly,phase:index*2.1};
        });
      }
    }
    const {x:width,y:height,z:depth}=object.bounds;
    if(object.key==='furniture:ubox'){
      const indicator=object.indicator||'off';
      const led=new THREE.Mesh(uboxIndicatorGeometry,
        uboxIndicatorMaterials[indicator]||uboxIndicatorMaterials.off);
      led.name='ubox-status-indicator';
      led.position.set(object.x+.24,1.45,object.z+.23);
      group.add(led);
      if(uboxIndicatorColors[indicator]){
        const uboxLed=createMicroLed(THREE,ledHaloTexture,{
          x:object.x+.24,y:1.45,z:object.z+.23,
          color:uboxIndicatorColors[indicator],haloScale:.36,
          pattern:indicator==='warn'||indicator==='fault'?'blink':'activity',
          phase:windowHash(object.id)%628/100,
          baseOpacity:.72,nightOnly:false,withBead:false
        });
        group.add(uboxLed.group);
        group.userData.microLeds=group.userData.microLeds||[];
        group.userData.microLeds.push(uboxLed);
        group.userData.uboxLight={
          x:object.x+.24,y:terrainHeightAt(object.x,object.z)+1.45,z:object.z+.23,
          color:uboxIndicatorColors[indicator],intensity:.85,distance:3.8
        };
        uboxLights.push(group.userData.uboxLight);
      }
    }
    if(object.lightColor){
      const parkPhase=windowHash(object.id)%628/100;
      const parkLed=createMicroLed(THREE,ledHaloTexture,{
        x:object.x,y:height*.68,z:object.z,
        color:object.lightColor,haloScale:.95,
        pattern:'heartbeat',phase:parkPhase,
        baseOpacity:.76,nightOnly:true,withBead:false
      });
      group.add(parkLed.group);
      group.userData.microLeds=group.userData.microLeds||[];
      group.userData.microLeds.push(parkLed);
      group.userData.parkLight={
        x:object.x,y:terrainHeightAt(object.x,object.z)+height*.68,z:object.z,
        color:object.lightColor,intensity:2.1,distance:13,phase:parkPhase
      };
      parkLights.push(group.userData.parkLight);
    }
    setCullBounds(group,object.x,height/2,object.z,
      Math.hypot(width/2,height/2,depth/2)+.2);
    if(object.key==='landmark:ship'||object.key==='landmark:yacht'){
      group.userData.draft=object.key==='landmark:ship' ? .72 : .45;
      group.position.y=SEA_LEVEL-group.userData.draft;
    }else{
      const baseGround=terrainHeightAt(object.x,object.z);
      const padY=openAirPadHeightAt(object.x,object.z);
      group.position.y=padY!==null?Math.max(baseGround,padY):baseGround;
    }
    if(group.userData.microLeds){
      for(const led of group.userData.microLeds){
        if(led.lightSource){
          led.lightSource.y=group.position.y+led.group.position.y;
          ledLights.push(led.lightSource);
        }
        outdoorLeds.push(led);
      }
    }
    group.userData.signature=signature;
    const objectCategory=object.key.startsWith('furniture:')?'furniture'
      :object.key.startsWith('building:')?'buildings':'urban-objects';
    group.userData.performanceCategory=objectCategory;
    group.userData.performanceLabel=object.key;
    if(!object.motion&&!group.userData.trashFlyCenter)
      state.pendingStaticCompiles.push({
        ownerMap:state.objectGroups,id:object.id,root:group,
        exclude:mesh=>mesh.name==='ubox-status-indicator'||mesh.name==='micro-led-bead'||mesh.name==='micro-led-halo'
      });
    group.userData.performance={
      category:objectCategory,id:String(object.id),
      buildMs:performance.now()-buildStarted,
      updateMs:previousMetrics?previousMetrics.updateMs+performance.now()-updateStarted:0,
      rebuilds:previousMetrics?previousMetrics.rebuilds+1:1,
      updates:previousMetrics?previousMetrics.updates+1:0,
      rebuildTimes:previousMetrics
        ?[...(previousMetrics.rebuildTimes||[]).filter(timestamp=>performance.now()-timestamp<60000),
          performance.now()]
        :[performance.now()]
    };
    state.scene.add(group);
    state.objectGroups.set(object.id,group);
  }
  state.uboxLights=uboxLights;
  state.parkLights=parkLights;
  state.ledLights=ledLights;
  state.outdoorLeds=outdoorLeds;
  for(const [id,group] of state.objectGroups){
    if(seen.has(id))continue;
    releaseCompiledMeshes(group);
    state.scene.remove(group);
    state.objectGroups.delete(id);
  }
  return deferred;
}
function processPendingStaticCompiles(limit=6,budgetMs=1.8){
  if(!state.pendingStaticCompiles.length)return 0;
  const deadline=performance.now()+budgetMs;
  let processed=0;
  while(state.pendingStaticCompiles.length&&processed<limit&&(!processed||performance.now()<deadline)){
    const job=state.pendingStaticCompiles.shift();
    if(job.ownerMap.get(job.id)!==job.root||!job.root.parent)continue;
    const started=performance.now();
    const compile=()=>compileStaticMeshes(job.root,job.exclude);
    const result=window.ISLA_PERFORMANCE
      ?window.ISLA_PERFORMANCE.measure('pilot.model-compile',compile):compile();
    const duration=performance.now()-started;
    const metrics=job.root.userData.performance;
    if(metrics){
      metrics.buildMs+=duration;
      metrics.compiledMeshes=result.sourceMeshCount;
      metrics.compiledBatches=result.batchCount;
    }
    processed++;
  }
  return processed;
}
function recordGroupUpdate(group,started){
  if(!started||!group.userData.performance)return;
  group.userData.performance.updateMs+=performance.now()-started;
  group.userData.performance.updates++;
}
function updateOutdoorAnimations(now){
  const seconds=now*.001;
  state.backdrop.ocean.uSeaTime.value=seconds;
  for(const group of state.objectGroups.values()){
    if(group.userData.draft){
      const draft=group.userData.draft;
      group.position.y=SEA_LEVEL-draft+.055*Math.sin(seconds*1.12+draft*9);
      continue;
    }
    const motion=group.userData.familyMotion;
    if(!group.visible||(!motion&&!group.userData.trashFlyCenter))continue;
    const updateStarted=motion||group.userData.trashFlyCenter?performance.now():0;
    if(motion){
      if(motion.kind==='wheel')motion.wheel.rotation.z=seconds*.32;
      if(motion.kind==='carousel'){
        motion.carousel.rotation.y=seconds*.62;
        motion.horses.forEach((horse,index)=>{
          horse.position.y=.72+Math.sin(seconds*2.8+index*Math.PI/2)*.12;
        });
      }
      if(motion.kind==='train')
        motion.train.position.x=motion.x+Math.sin(seconds*.82)*1.35;
      if(motion.kind==='coaster'){
        const x=Math.sin(seconds*1.35)*2.1;
        motion.coaster.position.set(motion.x+x,1.7+Math.sin(x*.48)*.35,motion.z);
        motion.cars.forEach((car,index)=>car.position.x=-index*.56);
      }
      if(motion.kind==='jets')motion.jets.forEach((jet,index)=>{
        const height=.65+Math.max(0,Math.sin(seconds*4+index*1.8))*.85;
        jet.scale.y=height;
        jet.position.y=.25+height/2;
      });
      if(motion.kind==='bounce')
        group.position.y=terrainHeightAt(motion.x,motion.z)+Math.sin(seconds*4)*.035;
      if(motion.kind==='bumper')motion.cars.forEach(({car,phase})=>{
        const angle=seconds*.9+phase;
        car.position.set(motion.x+Math.cos(angle)*1.35,.34,motion.z+Math.sin(angle)*.85);
      });
      if(motion.kind==='balloons')motion.balloons.forEach(({balloon,baseY,phase})=>{
        balloon.position.y=baseY+Math.sin(seconds*2.5+phase)*.16;
      });
    }
    const center=group.userData.trashFlyCenter;
    const flies=group.userData.trashFlies;
    if(!center||!flies){recordGroupUpdate(group,updateStarted);continue}
    for(const {mesh,phase} of flies){
      const angle=seconds*6+phase;
      mesh.position.set(center.x+Math.cos(angle)*.42,
        1.28+Math.sin(angle*1.4)*.16,
        center.z+Math.sin(angle)*.42);
    }
    recordGroupUpdate(group,updateStarted);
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
  const signature=JSON.stringify([state.windowCutawayBuildingId,buildings.map(entity=>[
    entity.id,entity.x,entity.z,entity.w,entity.d,
    buildingHeight(entity,source.buildingKey(entity)),
    entity.elevation,source.buildingRotation(entity)
  ])]);
  if(signature===state.buildingWindowSignature)return;
  state.buildingWindowSignature=signature;
  for(const mesh of [state.buildingWindowMesh,state.litBuildingWindowMesh]){
    if(!mesh)continue;
    state.worldGroup.remove(mesh);
    mesh.dispose();
  }
  const windows=[];
  for(const entity of buildings){
    if((entity.ref?.int?.id||entity.int?.id)===state.windowCutawayBuildingId)continue;
    const shell=state.buildingGroups.get(entity.id)?.userData.windowShell;
    const facade=(entity.ref||entity).int?.nativeFacade;
    if(!shell||facade?.central||(entity.ref||entity).openAir)continue;
    const {center,size}=shell;
    const width=size.x,depth=size.z,height=size.y;
    if(height<1.5||width<1.4||depth<1.4)continue;
    const rotationY=source.buildingRotation(entity);
    const {base}=buildingGround(entity,rotationY);
    const c=Math.cos(rotationY),s=Math.sin(rotationY);
    const panelWidth=Math.min(.82,width*.3,depth*.3);
    const panelHeight=Math.min(.55,Math.max(.32,height*.17));
    const y=base+center.y+height*.14;
    const faces=[
      {x:0,z:-depth/2-.014,yaw:0,width:Math.min(.82,width*.3)},
      {x:-width/2-.014,z:0,yaw:Math.PI/2,width:Math.min(.82,depth*.3)},
      {x:width/2+.014,z:0,yaw:Math.PI/2,width:Math.min(.82,depth*.3)}
    ];
    faces.forEach((face,index)=>{
      if(index>0&&facade?.kind==='home')return;
      const lit=windowHash(`${entity.id||entity.x}:${index}`)%100<34;
      windows.push({
        x:entity.x+(center.x+face.x)*c+(center.z+face.z)*s,
        y,
        z:entity.z-(center.x+face.x)*s+(center.z+face.z)*c,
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
function syncGangPaint(group,entity,base){
  const mark=!entity||typeof GANGAS==='undefined'?null:GANGAS.mark(entity.id);
  const previous=group.userData.gangPaint;
  if(!previous&&!mark)return;
  const art=mark&&GANGAS.wallArt?.();
  const key=JSON.stringify(mark)+(art?'#art':'');
  if(previous?.key===key)return;
  if(previous){
    const mesh=previous.mesh;
    group.remove(mesh);
    mesh.geometry.dispose();
    mesh.material.map.dispose();
    mesh.material.dispose();
    delete group.userData.gangPaint;
  }
  if(!mark)return;
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d');
  if(art){
    const i=mark.emblem;
    ctx.drawImage(art,(i%8)*96,Math.floor(i/8)*96,96,96,0,13,230,230);
    ctx.translate(178,22);
    ctx.scale(.65,.82);
  }
  ctx.translate(256,130);
  ctx.rotate(-.095);
  ctx.transform(1,0,-.17,1,0,0);
  ctx.fillStyle=mark.color;
  for(let i=0;i<110;i++){
    const x=Math.sin(i*72)*210,y=Math.cos(i*37)*70;
    ctx.fillRect(x,y,3+i%6,3+i%5);
    if(i%11===0)ctx.fillRect(x,28,4,40+i%32);
  }
  ctx.font='italic 1000 144px Impact, Arial Black, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.strokeStyle='#151323';ctx.lineWidth=24;
  ctx.strokeText(mark.tag,0,0,404);
  ctx.strokeStyle='#fff9df';ctx.lineWidth=6;
  ctx.strokeText(mark.tag,0,0,404);
  ctx.fillText(mark.tag,0,0,404);
  ctx.fillRect(-195,70,375,9);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2.12,1.06),
    new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  const alongX=mark.side==='z',half=(alongX?entity.d:entity.w)/2;
  const normal=new THREE.Vector3(alongX?0:mark.sign,0,alongX?mark.sign:0);
  const origin=new THREE.Vector3(alongX?mark.offset:0,base+1.52,alongX?0:mark.offset);
  // Medir la pared real del modelo, que puede estar retranqueada respecto al solar.
  group.updateWorldMatrix(true,true);
  const ray=new THREE.Raycaster(group.localToWorld(origin.clone().addScaledVector(normal,half+1.5)),normal.clone().negate(),0,half+1.5);
  const hit=ray.intersectObject(group,true).find(h=>h.face&&Math.abs(h.face.normal.y)<.4);
  mesh.position.copy(origin).addScaledVector(normal,half+.025+(hit?1.5-hit.distance:0));
  mesh.rotation.y=Math.atan2(normal.x,normal.z);
  mesh.name='Grafiti territorial';
  group.add(mesh);
  group.userData.gangPaint={mesh,key};
}
function syncBuildings(frame=source.frame(),budgetMs=Infinity){
  const seen=new Set();
  const house=source.house();
  const player=frame.player;
  const entities=source.buildings(player.x,player.z,state.streamRadius+64);
  const nearby=entities.filter(entity=>Math.hypot(entity.x-player.x,entity.z-player.z)
    <=state.streamRadius+Math.max(Number(entity.w)||0,Number(entity.d)||0)+16);
  const incremental=Number.isFinite(budgetMs)&&state.buildingGroups.size>0;
  if(incremental){
    nearby.sort((a,b)=>((a.x-player.x)**2+(a.z-player.z)**2)-((b.x-player.x)**2+(b.z-player.z)**2));
  }
  const deadline=incremental?performance.now()+budgetMs:Infinity;
  let built=0,deferred=false;
  const maxBuilds=incremental?(frame.riding?2:3):Infinity;
  for(const entity of nearby){
    const updateStarted=performance.now();
    if(house&&Math.abs(entity.x-house.x)<.01&&Math.abs(entity.z-house.z)<.01)continue;
    seen.add(entity.id);
    const current=state.buildingGroups.get(entity.id);
    const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
    const key=source.buildingKey(entity);
    const rotationY=source.buildingRotation(entity),height=buildingHeight(entity,key);
    const base=buildingGround(entity,rotationY).base;
    const signature=[entity.x,entity.z,Math.max(1,Number(entity.w)||4),Math.max(1,Number(entity.d)||4),
      height,base,color,key,rotationY,entity.ref?._lot&&entity.ref.n,source.buildingIsOpen(entity.ref||entity),buildingExpansions(entity).join(',')].join('|');
    if(current&&current.userData.signature===signature){
      syncGangPaint(current,entity,base);
      const metrics=current.userData.performance;
      if(metrics){
        metrics.updates++;
        metrics.updateMs+=performance.now()-updateStarted;
      }
      continue;
    }
    if(incremental&&(built>=maxBuilds||(built>0&&performance.now()>=deadline))){
      deferred=true;
      continue;
    }
    built++;
    const previousMetrics=current&&current.userData.performance;
    if(current){
      if(state.facadeCutawayGroup===current){
        restoreExteriorCutaway(current);
        state.facadeCutawayGroup=null;
      }
      syncGangPaint(current,null);
      disposeStorefrontGlass(current);
      releaseCompiledMeshes(current);
      state.scene.remove(current);
    }
    const group=makeBuilding(entity);
    syncGangPaint(group,entity,base);
    if(previousMetrics){
      group.userData.performance.rebuilds=previousMetrics.rebuilds+1;
      group.userData.performance.updates=previousMetrics.updates+1;
      group.userData.performance.updateMs=previousMetrics.updateMs
        +performance.now()-updateStarted;
      group.userData.performance.rebuildTimes=[
        ...(previousMetrics.rebuildTimes||[]).filter(timestamp=>performance.now()-timestamp<60000),
        performance.now()
      ];
    }
    state.scene.add(group);
    state.buildingGroups.set(entity.id,group);
  }
  for(const [id,group] of state.buildingGroups){
    if(seen.has(id))continue;
    if(state.facadeCutawayGroup===group){
      restoreExteriorCutaway(group);
      state.facadeCutawayGroup=null;
    }
    syncGangPaint(group,null);
    disposeStorefrontGlass(group);
    releaseCompiledMeshes(group);
    state.scene.remove(group);
    state.buildingGroups.delete(id);
  }
  state.entries=[...state.buildingGroups.values()].map(g=>g.userData.access).filter(Boolean);
  state.stationLights=nearby.filter(entity=>{
    const key=source.buildingKey(entity);
    return key==='fuel-station'||key==='gas-plant';
  }).flatMap(entity=>{
    const rotation=source.buildingRotation(entity);
    const base=buildingGround(entity,rotation).base;
    const width=Math.max(1,Number(entity.w)||9);
    const height=buildingHeight(entity,source.buildingKey(entity));
    return [-.25,.25].map(offset=>({
      x:entity.x+Math.cos(rotation)*width*offset,
      y:base+height*.78,
      z:entity.z-Math.sin(rotation)*width*offset,
      color:'#fff0c5',intensity:3.2,distance:15,dayFactor:.18
    }));
  });
  const colliderList=[];
  const pushCollider=entity=>{
    if(!entity||!Number.isFinite(entity.x)||!Number.isFinite(entity.z))return;
    const rotationY=source.buildingRotation(entity);
    const base=buildingGround(entity,rotationY).base;
    const key=source.buildingKey(entity);
    const h=buildingHeight(entity,key);
    const local=buildingLocalFootprint(Math.max(1,Number(entity.w)||4),
      Math.max(1,Number(entity.d)||4),rotationY);
    colliderList.push({
      x:entity.x,z:entity.z,
      w:local.w,d:local.d,
      y0:base,y1:base+h+.25,
      rotationY
    });
  };
  for(const entity of entities)pushCollider(entity);
  if(house&&!entities.some(entity=>Math.abs(entity.x-house.x)<.01&&Math.abs(entity.z-house.z)<.01))
    pushCollider(house);
  state.buildingColliders=colliderList;
  const openAirPads=[];
  for(const entity of nearby){
    const ref=entity.ref||entity;
    const key=source.buildingKey(entity);
    if(!ref.openAir&&key!=='fuel-station'&&key!=='gas-plant')continue;
    const rotationY=source.buildingRotation(entity);
    const base=buildingGround(entity,rotationY).base;
    const local=buildingLocalFootprint(Math.max(1,Number(entity.w)||4),
      Math.max(1,Number(entity.d)||4),rotationY);
    const padThickness=(key==='fuel-station'||key==='gas-plant')?.18:.02;
    openAirPads.push({
      x:entity.x,z:entity.z,w:local.w,d:local.d,
      c:Math.cos(rotationY),s:Math.sin(rotationY),
      topY:base+padThickness
    });
  }
  state.openAirPads=openAirPads;
  const objectBudget=incremental?Math.max(1,deadline-performance.now()):Infinity;
  const objectsDeferred=syncOutdoorObjects(player,objectBudget);
  state.streamPending=deferred||objectsDeferred;
  syncBuildingWindows(nearby,house&&Math.hypot(house.x-player.x,house.z-player.z)<state.streamRadius+16?house:null);
  if(!state.houseExterior||state.visibleInteriorId||frame.roomId){
    syncInterior(state.visibleInteriorId||frame.roomId||'casa_barrio_ground',
      state.visibleInteriorBuilding||frame.interiorBuilding);
  }
}
function resize(){
  if(!state.renderer)return;
  const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
  state.renderer.setSize(width,height,false);
  state.camera.aspect=width/height;
  state.camera.updateProjectionMatrix();
  state.protagonist3d?.setViewport(width,height);
  if(state.spatialInspector?.active)state.spatialInspector.update(performance.now());
}
function initialize(){
  if(state.renderer)return true;
  try{
    const profile=typeof getPerfProfile==='function'?getPerfProfile():null;
    state.startError='';
    // Set the mobile budget BEFORE terrain, textures, scenery and buildings are generated.
    state.mobileBudget=profile?.mobile3D||null;
    if(state.mobileBudget){
      state.streamRadius=state.mobileBudget.streamRadius;
      state.detailRange=state.mobileBudget.detailRange;
      state.trafficRange=state.mobileBudget.trafficRange;
      state.targetFps=Math.min(60,profile.fpsCap||30);
      state.renderInterval=1000/state.targetFps;
    }
    const mobile=!!state.mobileBudget||touchScreen;
    const options={antialias:!mobile&&!profile?.low,powerPreference:mobile?'default':'high-performance'};
    const context=canvas.getContext('webgl2',options)||
      canvas.getContext('webgl2',{antialias:false,powerPreference:'low-power'});
    if(!context)throw new Error('WebGL 2 no está disponible. Cierra otras apps y vuelve a abrir Isla Cero.');
    const renderer=new THREE.WebGLRenderer({canvas,context,...options});
    const maxPixelRatio=state.mobileBudget?.pixelRatioCap??(profile?.ultraLow ? .75 : (profile?.low||touchScreen) ? 1 : 1.5);
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,maxPixelRatio));
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    renderer.setClearColor('#b7d9da');
    state.renderer=renderer;
    state.scene=new THREE.Scene();
    state.worldGroup=new THREE.Group();
    state.scene.add(state.worldGroup);
    state.contextualIndicator=new THREE.Group();
    const indicatorMaterial=new THREE.MeshBasicMaterial({
      color:'#7dd3fc',transparent:true,opacity:.72,depthWrite:false
    });
    const indicatorRing=new THREE.Mesh(
      new THREE.TorusGeometry(.56,.018,6,40),indicatorMaterial
    );
    indicatorRing.rotation.x=Math.PI/2;
    state.contextualIndicator.add(indicatorRing);
    state.scene.add(state.contextualIndicator);
    state.world=source.staticWorld();
    state.land=landBounds(state.world.bounds,state.world.waterAreas);
    if(isDevToolsEnabled()){
      import('./60-pilot-spatial-inspector.mjs?v=15').then(({installSpatialInspector})=>{
        if(!state.scene||state.spatialInspector)return;
        state.spatialInspector=installSpatialInspector({THREE,state,source});
        if(state.spatialInspector?.button)
          state.spatialInspector.button.style.display=state.active?'inline-block':'none';
      }).catch(error=>console.error('Inspector espacial:',error));
    }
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
    state.skyDome=createSkyDome(THREE);
    state.scene.add(state.skyDome.mesh);
    state.backdrop=createDistantBackdrop(THREE,state.world.bounds,state.land);
      state.backdrop.group.userData.performanceCategory='environment';
      state.backdrop.group.userData.performanceId='distant-backdrop';
      state.backdrop.group.userData.performanceLabel='distant backdrop';
    state.worldGroup.add(state.backdrop.group);
    createLocalLightPool();
    const b=state.world.bounds;
    addGroundSurface();
    state.sidewalkRelief=createSidewalkRelief(THREE,state.world,terrainHeightAt,{
      mobile:!!state.mobileBudget,
      textureSize:state.mobileBudget?.materialPackSize??512,
      anisotropy:Math.min(state.mobileBudget?.anisotropy??8,state.renderer?.capabilities?.getMaxAnisotropy?.()||4)
    });
    state.sidewalkRelief.root.userData.performanceCategory='environment';
    state.sidewalkRelief.root.userData.performanceId='sidewalk-relief';
    state.sidewalkRelief.root.userData.performanceLabel='raised sidewalks and curbs';
    state.worldGroup.add(state.sidewalkRelief.root);
    state.ambientDetails=createAmbientDetails(THREE,state.world,terrainHeightAt,source.buildings());
    state.worldGroup.add(state.ambientDetails.root);
    window.ISLA_AMBIENT_COLLIDERS={
      getColliders:()=>state.ambientDetails?.getColliders?.()||[],
      getVersion:()=>state.ambientDetails?.getColliderVersion?.()||0
    };
    const initial=source.frame().player;
    updateTerrainTiles(initial.x,initial.z);
    addExploreMarker();
    addStreetScenery();
    addOverheadWires();
    addElectricalServiceDrops();
    state.playerCard=createCharacterCard();
    state.scene.add(state.playerCard.sprite);
    state.scene.add(state.playerCard.shadow);
    const look=source.protagonistAppearance();
    state.protagonist3dEnabled=false;
    state.shirt=look.shirt;
    if(isDevToolsEnabled()&&(state.debugUi.protagonistLab||/[?&](lab|debug3d)=1\b/i.test(location.search))){
      ensureProtagonistDevTools();
    }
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
    state.startError=error.message||String(error);
    console.error('Vista 3D no disponible:',error);
    for(const groups of [state.buildingGroups,state.objectGroups,state.vehicleGroups])
      for(const group of groups.values())releaseCompiledMeshes(group);
    if(state.houseExterior)releaseCompiledMeshes(state.houseExterior);
    if(state.interiorGroup)releaseCompiledMeshes(state.interiorGroup);
    for(const card of state.animalCards.values())releaseCompiledMeshes(card.sprite);
    if(state.renderer){state.renderer.dispose();state.renderer=null}
    if(state.contextualIndicator){
      state.scene?.remove(state.contextualIndicator);
      state.contextualIndicator.traverse(object=>{
        object.geometry?.dispose();
        if(object.material)object.material.dispose();
      });
      state.contextualIndicator=null;
    }
    disposeInteriorWallMaterials();
    state.buildingGroups.clear();
    state.objectGroups.clear();
    for(const group of state.vehicleGroups.values())releaseRider(group);
    state.vehicleGroups.clear();
    state.pendingStaticCompiles.length=0;
    state.floorSurface?.geometry.dispose();
    state.floorSurface?.material.dispose();
    state.floorSurface=null;
    state.interiorGroup=null;
    state.houseExterior=null;
    state.trafficHeads=[];
    state.streetWater?.material?.uniforms.mask.value.dispose();
    state.streetWater?.material?.dispose();
    state.streetWater=null;
    state.streetLamps=[];
    state.uboxLights=[];
    state.parkLights=[];
    state.localLights=[];
    if(state.rain){
      state.rain.geometry.dispose();
      state.rain.material.dispose();
      state.rain=null;
    }
    state.playerCard=null;
    state.protagonist3d=null;
    state.protagonistLab=null;
    state.protagonistStudio=null;
    state.roomSignature='';
    state.groundRevision=-1;
    return false;
  }
}
function updateContextualIndicator(frame,now){
  const selected=window.ISLA_CONTEXTUAL_INTERACTIONS?.selected;
  const indicator=state.contextualIndicator;
  if(!indicator)return;
  if(!state.active||frame.riding||!selected){
    indicator.visible=false;
    return;
  }
  const point=selected.entity.interactionPoint||selected.entity.position;
  if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z)){
    indicator.visible=false;
    return;
  }
  const y=frame.upperFloor?state.roomGroundY:terrainHeightAt(point.x,point.z);
  indicator.position.set(point.x,y+.045,point.z);
  indicator.rotation.y=now*.00035;
  indicator.visible=true;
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
      ?vehicleHeading:Number.isFinite(item.trafficYaw)?item.trafficYaw:(item.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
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
const hoverGroundRotation=new THREE.Euler();
const hoverGroundQuaternion=new THREE.Quaternion();
const flatShadowRotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0));
function releaseRider(group){
  const card=group.userData.rider;
  if(!card)return;
  group.remove(card.sprite);
  card.sprite.name='';
  card.sprite.rotation.set(0,0,0);
  card.sprite.scale.set(1.65,2.16,1);
  releaseCharacterCard(card);
  group.userData.rider=null;
  group.userData.driver=null;
}
function syncRider(group,v,player,w,l,angle){
  const pose=vehicleRiderPose(v,!!player,w,l,tm);
  if(!pose){releaseRider(group);return}
  if(!player&&!cameraSees(group,state.top?Infinity:state.trafficRange))return;
  const data=group.userData;
  if(!data.rider){
    data.rider=acquireCharacterCard();
    data.rider.sprite.name='vehicle-rider-card';
    group.add(data.rider.sprite);
  }
  const card=data.rider;
  if(!player&&(!data.driver||data.driverName!==v.driverNpc)){
    data.driver=source.vehicleDriver(v);
    data.driverName=v.driverNpc;
  }
  const actor=player||data.driver;
  const view=resolveCardView({x:v.x,z:v.z,eightWay:true,worldYaw:angle,
    camX:state.camera.position.x,camZ:state.camera.position.z});
  card.sprite.position.set(pose.x,pose.y,pose.z);
  card.sprite.scale.set(pose.height*1.65/2.16,pose.height,1);
  card.sprite.rotation.y=view.billboardYaw-angle;
  const key=player?'player|'+characterCardStateKey(actor,true):actor.k+'|'+actor.c;
  if(card.lastStateKey!==key||card.lastViewKey!==view.key){
    recordCharacterPaint(card,()=>source.renderCharacterCard(actor,card.surface,!!player,
      {...view,vehiclePose:pose.pose}));
    card.texture.needsUpdate=true;
    card.lastViewKey=view.key;
    card.lastStateKey=key;
  }
}
const _seenVehicles=new Set();
const _fallbackVehicles=[];
function syncVehicleModels(vehicles,ridingVehicle=null,vehicleHeading=null,player=null){
  _seenVehicles.clear();
  _fallbackVehicles.length=0;
  const maxActiveRange=state.top?Infinity:(state.trafficRange||100)+20;
  const maxActiveRangeSq=maxActiveRange*maxActiveRange;
  const camX=state.camera?state.camera.position.x:(player?player.x:0);
  const camZ=state.camera?state.camera.position.z:(player?player.z:0);
  let builtVehiclesThisFrame=0;
  for(const vehicle of vehicles){
    const x=Number(vehicle.x),z=Number(vehicle.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||!source.isPilotPoint(x,z))continue;
    const vdx=x-camX,vdz=z-camZ;
    if(vehicle!==ridingVehicle&&vdx*vdx+vdz*vdz>maxActiveRangeSq)continue;
    const updateStarted=performance.now();
    const model=source.model(`vehicle:${vehicle.bodyModel||vehicle.t}`);
    if(!model){_fallbackVehicles.push(vehicle);continue}
    const width=Math.max(.1,Number(vehicle.wd)||model.bounds.x);
    const length=Math.max(.1,Number(vehicle.len)||model.bounds.z);
    const signature=[vehicle.bodyModel||vehicle.t,width,length,vehicle.c].join('|');
    let group=state.vehicleGroups.get(vehicle);
    if(!group||group.userData.signature!==signature){
      if(vehicle!==ridingVehicle&&builtVehiclesThisFrame>=1)continue;
      builtVehiclesThisFrame++;
    }
    _seenVehicles.add(vehicle);
    if(!group||group.userData.signature!==signature){
      const previousMetrics=group&&group.userData.performance;
      if(group){
        releaseRider(group);
        releaseCompiledMeshes(group);
        state.scene.remove(group);
      }
      const buildStarted=performance.now();
      group=new THREE.Group();
      modelParts(group,model,{x:0,z:0},
        {x:width,y:model.bounds.y,z:length},vehicle.c||'#64748b',0,null,`vehicle:${vehicle.bodyModel||vehicle.t}`);
      const shade=new THREE.Mesh(shadowGeometry,shadowMaterial);
      shade.name='hover-shadow';
      group.userData.hoverShadow=shade;
      group.add(shade);
      const lampY=Math.min(1.05,Math.max(.7,model.bounds.y*.48));
      if(vehicle.t!=='moto'&&vehicle.t!=='bici')for(const side of [-1,1]){
        const headlamp=new THREE.Mesh(vehicleHeadlampGeometry,vehicleHeadlampMaterial);
        headlamp.name=`vehicle-headlamp-${side}`;
        headlamp.position.set(side*width*.32,lampY,length/2+.09);
        group.add(headlamp);
        const taillamp=new THREE.Mesh(vehicleTaillampGeometry,vehicleTaillampMaterial);
        taillamp.name=`vehicle-taillamp-${side}`;
        taillamp.position.set(side*width*.32,lampY,-length/2-.08);
        group.add(taillamp);
      }
      state.pendingStaticCompiles.unshift({
        ownerMap:state.vehicleGroups,id:vehicle,root:group,
        exclude:mesh=>mesh.name==='hover-shadow'||mesh.userData.vehicleGlass||mesh.name==='vehicle-rider-card'||mesh.name.startsWith('vehicle-headlamp-')
          ||mesh.name.startsWith('vehicle-taillamp-')
      });
      const scaleY=model.keepProportions?Math.min(width/model.bounds.x,length/model.bounds.z,1):1;
      group.userData.restOffset=Math.min(...model.parts.map(part=>
        (part.position.y-part.size.y/2)*scaleY));
      setCullBounds(group,0,model.bounds.y/2-group.userData.restOffset,0,
        Math.hypot(width/2,model.bounds.y/2,length/2)+1.4);
      group.userData.signature=signature;
      group.userData.performanceId=String(vehicle.id
        ||`${vehicle.t}:${x.toFixed(1)}:${z.toFixed(1)}`);
      group.userData.performanceLabel=vehicle.n||vehicle.t;
      group.userData.performance={
        category:'vehicles',id:group.userData.performanceId,
        buildMs:performance.now()-buildStarted,
        updateMs:previousMetrics?previousMetrics.updateMs:0,
        rebuilds:previousMetrics?previousMetrics.rebuilds+1:1,
        updates:previousMetrics?previousMetrics.updates:0,
        rebuildTimes:previousMetrics
          ?[...(previousMetrics.rebuildTimes||[]).filter(timestamp=>performance.now()-timestamp<60000),
            performance.now()]
          :[performance.now()]
      };
      state.scene.add(group);
      state.vehicleGroups.set(vehicle,group);
    }
    const dxCam=x-camX,dzCam=z-camZ;
    if(vehicle!==ridingVehicle&&dxCam*dxCam+dzCam*dzCam>maxActiveRangeSq){
      group.position.set(x,group.position.y,z);
      continue;
    }
    const direction=vehicle.dir<0?-1:1;
    const angle=vehicle===ridingVehicle&&Number.isFinite(vehicleHeading)
      ?vehicleHeading
      :Number.isFinite(vehicle.trafficYaw)?vehicle.trafficYaw:(vehicle.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
    const pose=terrainVehiclePose(x,z,width,length,angle);
    const padY=openAirPadHeightAt(x,z);
    if(padY!==null&&padY+.04>pose.height)pose.height=padY+.04;
    const motion=vehicleHoverMotion(vehicle);
    const offset=motion.bob-group.userData.restOffset*(1-motion.lift);
    group.position.set(x,pose.height+offset,z);
    group.rotation.set(pose.pitch+motion.pitch,angle,pose.roll+motion.roll,'YXZ');
    // La sombra sigue la pendiente, sin copiar la inclinación de la carrocería.
    const shade=group.userData.hoverShadow;
    shade.quaternion.copy(group.quaternion).invert();
    shade.position.set(0,.025-offset,0).applyQuaternion(shade.quaternion);
    hoverGroundRotation.set(pose.pitch,angle,pose.roll,'YXZ');
    shade.quaternion.multiply(hoverGroundQuaternion.setFromEuler(hoverGroundRotation)).multiply(flatShadowRotation);
    const spread=1.38+motion.lift*.25+motion.bob*.55;
    shade.scale.set(width*spread,length*spread,1);
    syncRider(group,vehicle,vehicle===ridingVehicle?player:null,width,length,angle);
    if(group.userData.performance){
      group.userData.performance.updates++;
      group.userData.performance.updateMs+=performance.now()-updateStarted;
    }
  }
  for(const [vehicle,group] of state.vehicleGroups){
    if(_seenVehicles.has(vehicle))continue;
    releaseRider(group);
    releaseCompiledMeshes(group);
    state.scene.remove(group);
    state.vehicleGroups.delete(vehicle);
  }
  fillInstances(state.vehicles,_fallbackVehicles,'vehicle',ridingVehicle,vehicleHeading);
}
function createCharacterCard(){
  const buildStarted=performance.now();
  const surface=document.createElement('canvas');
  surface.width=224;
  surface.height=184;
  const texture=new THREE.CanvasTexture(surface);
  texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Mesh(characterCardGeometry,new THREE.MeshBasicMaterial({
    map:texture,transparent:false,alphaTest:.45,depthWrite:true
  }));
  sprite.scale.set(2.268,2.484,1);
  setCullBounds(sprite,0,0,0,2.3);
  return{surface,texture,sprite,shadow:createCharacterShadow(),lastPaint:0,
    lastViewKey:null,lastStateKey:null,lastWorldPosition:null,renderPosition:null,
    wasVisible:false,performance:{buildMs:performance.now()-buildStarted,
      updateMs:0,rebuilds:1,updates:0,rebuildTimes:[performance.now()]}};
}
function acquireCharacterCard(){
  const pooled=state.characterCardPool.pop();
  const buildStarted=performance.now();
  const card=pooled||createCharacterCard();
  card.performance={
    buildMs:pooled?0:performance.now()-buildStarted,
    updateMs:0,rebuilds:1,updates:0,rebuildTimes:[performance.now()]
  };
  card.lastPaint=0;
  card.lastViewKey=null;
  card.lastStateKey=null;
  card.lastWorldPosition=null;
  card.movingUntil=0;
  card.renderPosition=null;
  card.wasVisible=false;
  card.sprite.visible=true;
  card.shadow.visible=true;
  card.shadow.material.opacity=1;
  card.shadow.scale.set(1.45,.62,1);
  return card;
}
function recordCharacterPaint(card,paint){
  const started=performance.now();
  paint();
  if(card.performance){
    card.performance.updateMs+=performance.now()-started;
    card.performance.updates++;
  }
}
function releaseCharacterCard(card){
  state.scene.remove(card.sprite);
  state.scene.remove(card.shadow);
  card.sprite.visible=false;
  card.shadow.visible=false;
  if(state.characterCardPool.length<150){
    state.characterCardPool.push(card);
    return;
  }
  card.sprite.material.dispose();
  card.texture.dispose();
  if(card.shadow.material!==shadowMaterial&&card.shadow.material!==animalShadowMaterial)
    card.shadow.material.dispose();
}
function characterCardStateKey(character,player=false){
  const look=character.L||{};
  const wardrobe=player&&typeof S!=='undefined'&&S.wardrobe||{};
  const socialMood=typeof S!=='undefined'&&S.hon?S.hon.g:'';
  const aiming=player&&typeof COMBAT!=='undefined'&&COMBAT.live
    ?COMBAT.live.aiming:'';
  return[
    character.remotePlayer?JSON.stringify([character.shirt,character.an,character.look]):'',
    character.aa,character.at,character.pose,character.sAct,character.mv,
    character.rushing,character.fx,character.bk,character.fm,character.c,character.k,
    look.hs,look.hc,look.bd,look.sk,look.pe,look.ot,look.ac,look.pt,look.sh,
    look.nose,look.eye,look.gender,look.cc,look.pants,look.shoes,
    look.clothesDirty,look.dirty,
    wardrobe.topOn,wardrobe.pantsOn,wardrobe.shoesOn,wardrobe.top,
    wardrobe.pants,wardrobe.shoes,wardrobe.topColor,wardrobe.pantsColor,
    wardrobe.braCol,wardrobe.underwearCol,socialMood,aiming,
    player&&typeof S!=='undefined'?(S.e<20?1:0):'',player&&typeof S!=='undefined'?S.inj:'',
    player&&typeof S!=='undefined'?(S.h<20?1:0):''
  ].join('|');
}
function refreshRenderProfile(now){
  if(now-state.lastFpsConfigCheck<1000)return;
  const profile=typeof getPerfProfile==='function'?getPerfProfile():null;
  state.targetFps=profile&&Number(profile.fpsCap)>0
    ?Math.min(60,Number(profile.fpsCap)):60;
  state.renderInterval=1000/state.targetFps;
  state.mobileBudget=profile?.mobile3D||null;
  const streamRadius=state.mobileBudget?.streamRadius??(profile&&Number.isFinite(profile.maxDrawDist)
    ?profile.maxDrawDist:100);
  if(state.streamRadius!==streamRadius){
    state.streamRadius=streamRadius;
    state.lastTerrainX=Infinity;
    state.lastTerrainZ=Infinity;
    state.lastSync=0;
  }
  const maxPixelRatio=state.mobileBudget?.pixelRatioCap??(profile?.ultraLow ? .75 : (profile?.low||touchScreen) ? 1 : 1.5);
  const elapsed=now-state.lastFpsConfigCheck;
  // Ignore loading, tab switches and editor pauses. Recover more slowly than
  // we downshift so the drawing buffer isn't reallocated every second.
  const fps=(state.drawnFrames||0)*1000/elapsed;
  state.drawnFrames=0;
  if(elapsed>0&&elapsed<1600&&Number.isFinite(fps))state.measuredFps=fps;
  else state.measuredFps=null;
  if(elapsed<1600&&fps>0&&!state.pendingStaticCompiles.length){
    const slow=fps<(state.mobileBudget?state.targetFps*.88:Math.min(30,state.targetFps*.83));
    const fast=fps>=(state.mobileBudget?state.targetFps*.96:Math.min(47,state.targetFps*.94));
    state.slowWindows=slow?(state.slowWindows||0)+1:0;
    state.fastWindows=fast?(state.fastWindows||0)+1:0;
    if(state.slowWindows>=4||state.fastWindows>=10){
      state.detailStep=clamp((state.detailStep||0)+(slow?1:-1),0,2);
      state.slowWindows=state.fastWindows=0;
    }
  }else state.slowWindows=state.fastWindows=0;
  const step=state.detailStep||0;
  state.detailRange=Math.min(state.mobileBudget?.detailRange??(profile?.propDrawDist||streamRadius),[Infinity,61,44][step]);
  state.trafficRange=Math.min(state.mobileBudget?.trafficRange??(profile?.trfDrawDist||streamRadius),[Infinity,75,58][step]);
  const pixelRatio=Math.min(devicePixelRatio||1,maxPixelRatio)*[1,.88,.76][step];
  if(state.renderer&&Math.abs(state.renderer.getPixelRatio()-pixelRatio)>.01){
    state.renderer.setPixelRatio(pixelRatio);
    resize();
  }
  state.lastFpsConfigCheck=now;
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
// Ampliar solo el margen transparente sin estirar la figura ni los pasajeros.
const characterCardGeometry=new THREE.PlaneGeometry(224/176,1);
const shadowGeometry=new THREE.PlaneGeometry(1,1);
const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,
  depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
const animalShadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,
  opacity:.65,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
function createSpeechCard(){
  const canvas=document.createElement('canvas');
  canvas.width=320;
  canvas.height=128;
  const context=canvas.getContext('2d');
  if(!context)throw new Error('No se pudo crear el contexto del globo 3D.');
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.SpriteMaterial({map:texture,transparent:true,
    depthWrite:false,toneMapped:false});
  const sprite=new THREE.Sprite(material);
  // Render above all translucent world layers (shadows, glass, faded walls, halos).
  sprite.renderOrder=20;
  // Anchor the painted tail (160,121) as the camera tilts.
  sprite.center.set(.5,1-121/canvas.height);
  sprite.scale.set(2.45,.98,1);
  setCullBounds(sprite,0,0,0,1.8);
  return{group:sprite,canvas,context,texture,material,text:''};
}
function acquireSpeechCard(){
  const card=state.dialogueCardPool.pop()||createSpeechCard();
  card.text='';
  card.group.visible=true;
  return card;
}
function releaseSpeechCard(card){
  state.scene.remove(card.group);
  card.group.visible=false;
  if(state.dialogueCardPool.length<32){
    state.dialogueCardPool.push(card);
    return;
  }
  card.material.dispose();
  card.texture.dispose();
}
function paintSpeechCard(card,text){
  if(card.text===text)return;
  const context=card.context;
  context.clearRect(0,0,card.canvas.width,card.canvas.height);
  context.beginPath();
  context.moveTo(24,7);
  context.lineTo(296,7);
  context.quadraticCurveTo(313,7,313,24);
  context.lineTo(313,84);
  context.quadraticCurveTo(313,101,296,101);
  context.lineTo(177,101);
  context.lineTo(160,121);
  context.lineTo(143,101);
  context.lineTo(24,101);
  context.quadraticCurveTo(7,101,7,84);
  context.lineTo(7,24);
  context.quadraticCurveTo(7,7,24,7);
  context.closePath();
  context.fillStyle='#fff7dc';
  context.strokeStyle='rgba(24,35,49,.82)';
  context.lineWidth=4;
  context.fill();
  context.stroke();
  context.font='700 25px system-ui, sans-serif';
  context.fillStyle='#182331';
  context.textAlign='center';
  context.textBaseline='middle';
  const lines=wrapSpeechLines(text,context,280,3);
  const lineHeight=29;
  const startY=53-(lines.length-1)*lineHeight/2;
  lines.forEach((line,index)=>{
    context.fillText(line,card.canvas.width/2,startY+index*lineHeight,280);
  });
  card.texture.needsUpdate=true;
  if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.recordTextureUpdate();
  card.text=text;
}
function createCharacterShadow(mat=shadowMaterial){
  const shadow=new THREE.Mesh(shadowGeometry,mat);
  shadow.rotation.x=-Math.PI/2;
  shadow.position.y=.035;
  shadow.scale.set(1.45,.62,1);
  shadow.renderOrder=1;
  setCullBounds(shadow,0,0,0,.9);
  return shadow;
}
function openAirPadHeightAt(x,z){
  const pads=state.openAirPads;
  if(!pads||!pads.length)return null;
  let best=null;
  for(let i=0;i<pads.length;i++){
    const pad=pads[i];
    const dx=x-pad.x,dz=z-pad.z;
    const lx=dx*pad.c-dz*pad.s;
    const lz=dx*pad.s+dz*pad.c;
    if(Math.abs(lx)<=pad.w/2&&Math.abs(lz)<=pad.d/2){
      if(best===null||pad.topY>best)best=pad.topY;
    }
  }
  return best;
}
function groundYForPosition(frame,x,z){
  if(frame.insideRoom){
    for(const flight of state.flights||[]){
      const dx=x-flight.x,dz=z-flight.z;
      const along=dx*flight.s+dz*flight.c+flight.depth/2;
      if(Math.abs(dx*flight.c-dz*flight.s)<=flight.width/2&&along>=0&&along<flight.depth)
        return state.roomGroundY+.18*(1+Math.floor(along/flight.depth*flight.count));
    }
  }
  if(frame.upperFloor)return 0;
  let height=entryHeightAt(state.houseExterior?.userData.access,x,z);
  if(height!==null)return height;
  for(const entry of state.entries||[]){
    height=entryHeightAt(entry,x,z);
    if(height!==null)return height;
  }
  const padHeight=openAirPadHeightAt(x,z);
  if(padHeight!==null)return Math.max(terrainHeightAt(x,z),padHeight);
  const building=frame.interiorBuilding||state.visibleInteriorBuilding;
  if((frame.insideRoom||state.visibleInteriorId)&&building&&Number.isFinite(building.w)&&Number.isFinite(building.d)
    &&Math.abs(x-building.x)<=building.w/2+.45&&Math.abs(z-building.z)<=building.d/2+.45)
    return state.roomGroundY;
  if(x>state.land.x1)return beachHeight(x,z,state.land);
  return terrainHeightAt(x,z)+(state.sidewalkRelief?.elevationAt?.(x,z)||0);
}
function isPointShelteredFromRain(x,z,frame){
  if(frame&&(frame.upperFloor||frame.insideRoom))return true;
  if(typeof bldAt==='function'&&bldAt(x,z,.2))return true;
  return false;
}
function applyCharacterWetness(card,actor,x,z,frame,delta,baseLight){
  const rainAmt=typeof RAIN==='number'?Math.max(0,Math.min(1,RAIN)):0;
  const hasUmbrella=!!(actor&&(actor.umbrella||actor.hasUmbrella||(typeof S!=='undefined'&&actor===frame?.player&&S.umbrellaOn)));
  const sheltered=isPointShelteredFromRain(x,z,frame)||hasUmbrella;
  const prevWet=Number(card.wetness)||0;
  const nextWet=(rainAmt>.12&&!sheltered)
    ?Math.min(1,prevWet+(delta||.016)*.22*rainAmt)
    :Math.max(0,prevWet-(delta||.016)*.14);
  card.wetness=nextWet;
  if(nextWet>.03){
    // Efecto visual de ropa/piel mojada y empapada (tono más oscuro y frío bajo lluvia)
    card.sprite.material.color.setRGB(
      baseLight*(1-nextWet*.26),
      baseLight*(1-nextWet*.20),
      baseLight*(1-nextWet*.07)
    );
  }else{
    card.sprite.material.color.setScalar(baseLight);
  }
  return nextWet;
}
function drawWetDropletsOverlay(surface,wetness){
  if(!surface||wetness<.22)return;
  const ctx=surface.getContext&&surface.getContext('2d');
  if(!ctx)return;
  const w=surface.width||256,h=surface.height||256;
  ctx.save();
  ctx.globalAlpha=Math.min(.55,wetness*.55);
  ctx.fillStyle='rgba(147,197,253,0.72)';
  const count=Math.round(6+wetness*12);
  for(let i=0;i<count;i++){
    const dx=w*(.28+((i*37)%44)/100);
    const dy=h*(.18+((i*53)%62)/100);
    ctx.beginPath();
    ctx.ellipse(dx,dy,1.4,3.4,0,0,Math.PI*2);
    ctx.fill();
  }
  ctx.restore();
}
function updateCharacters(frame,now,daylight,delta){
  const player=state.playerCard;
  const playerPosition=interpolateCharacterPosition(player,frame.player.x,frame.player.z,delta);
  const bed=frame.player.bedSleep&&frame.player.bedSleep.until>frame.worldTime?frame.player.bedSleep:null;
  const showering=!!(frame.player.showeringUntil>frame.worldTime);
  const px=bed?bed.x:playerPosition.x,pz=bed?bed.z:playerPosition.z;
  const playerGround=groundYForPosition(frame,px,pz);
  const bedLift=bed?Math.max(.42,(Number(bed.h)||.65)*.82):0;
  const characterLight=.5+.5*Math.max(daylight,state.indoorLight||0);
  player.shadow.visible=!frame.riding&&!showering&&!bed;
  player.sprite.position.set(px,playerGround+bedLift+1.04,pz);
  player.shadow.position.y=playerGround+.035;
  player.shadow.position.x=px;
  player.shadow.position.z=pz;
  applyCharacterWetness(player,frame.player,px,pz,frame,delta,characterLight);
  updateShowerFoam(frame,now,showering,playerGround);
  const protagonist=state.protagonist3d;
  if(protagonist&&state.protagonist3dEnabled){
    const shirt=source.protagonistAppearance().shirt;
    if(shirt!==state.shirt&&/^#[a-f0-9]{6}$/i.test(shirt)){
      protagonist.setColor('shirt',shirt);
      state.shirt=shirt;
    }
    protagonist.root.visible=!frame.riding&&!showering&&state.protagonist3dEnabled;
    const previous=state.protagonistLastPosition;
    const dx=previous?frame.player.x-previous.x:0,dz=previous?frame.player.z-previous.z:0;
    const heading=Math.hypot(dx,dz)>.001?Math.atan2(dx,dz):undefined;
    const cameraYaw=Math.atan2(
      state.camera.position.x-frame.player.x,state.camera.position.z-frame.player.z
    )-protagonist.worldYaw;
    if(state.protagonistAnimationOverride===null)
      protagonist.setAction(frame.playerActivity||'idle');
    protagonist.update({...frame.player,umbrella:frame.umbrella,x:px,z:pz,heading,cameraYaw},delta,now*.001);
    protagonist.root.position.y+=playerGround+bedLift;
    protagonist.root.scale.multiplyScalar(state.actorScale);
    state.protagonistLastPosition={x:frame.player.x,z:frame.player.z};
  }
  const playerView=resolveCardView({
    x:px,z:pz,
    worldYaw:frame.player.facingYaw??inferWorldFacing(frame.player,player.lastWorldPosition),
    eightWay:true,
    camX:state.camera.position.x,camZ:state.camera.position.z
  });
  player.sprite.rotation.y=playerView.billboardYaw;
  if(frame.umbrella){
    if(!state.umbrella){
      state.umbrella=createUmbrella();
      state.scene.add(state.umbrella);
    }
    positionUmbrella(state.umbrella,playerPosition,playerGround,playerView.billboardYaw,
      state.protagonist3dEnabled?protagonist:null);
  }
  if(state.umbrella)state.umbrella.visible=!!frame.umbrella&&!showering;
  const playerVisible=!frame.riding&&!showering&&!state.protagonist3dEnabled
    &&cameraSees(player.sprite);
  const playerBecameVisible=playerVisible&&!player.wasVisible;
  player.sprite.visible=playerVisible;
  player.wasVisible=playerVisible;
  const playerStateKey=characterCardStateKey(frame.player,true);
  const playerActive=!!(frame.player.mv||Number(frame.player.at)>tm||frame.player.talking||frame.riding);
  const playerInterval=characterRepaintInterval(0,playerActive,state.renderInterval);
  if(shouldRepaintCharacter({
    visible:playerVisible,becameVisible:playerBecameVisible,
    viewChanged:playerView.key!==player.lastViewKey,
    stateChanged:playerStateKey!==player.lastStateKey,
    lastPaint:player.lastPaint,now,interval:playerInterval
  })){
    recordCharacterPaint(player,()=>source.renderCharacterCard(
      frame.player,player.surface,true,playerView));
    player.texture.needsUpdate=true;
    if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.recordTextureUpdate();
    player.lastPaint=now;
    player.lastViewKey=playerView.key;
    player.lastStateKey=playerStateKey;
  }
  player.lastWorldPosition={x:frame.player.x,z:frame.player.z};
  _seenCharacters.clear();
  const paintQueue=[];
  const processCharacter=(npc,peer)=>{
    if(peer)npc.remotePlayer=true;
    if(npc.gone||npc.dead||npc.vis===0||npc.vis===false)return;
    if(npc.t==='dog'||npc.species)return;
    const x=Number(npc.px??npc.x),z=Number(npc.pz??npc.z);
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    if(frame.upperFloor){
      const room=state.roomFloorInfo;
      if(!room||Math.abs(x-room.cx)>room.w/2||Math.abs(z-room.cz)>room.d/2)return;
    }else{
      if(!cameraFrustum.inCharacterRange(x,z))return;
      const atSea=npc.t==='swim'&&state.world.waterAreas.some(a=>
        x>=a.x0&&x<=a.x1&&z>=a.z0&&z<=a.z1);
      if(!atSea&&!source.isPilotPoint(x,z))return;
    }
    _seenCharacters.add(npc);
    let card=state.characterCards.get(npc);
    if(!card){
      card=acquireCharacterCard();
      state.characterCards.set(npc,card);
      state.scene.add(card.sprite);
      state.scene.add(card.shadow);
    }
    const position=interpolateCharacterPosition(card,x,z,delta);
    const scale=peer&&npc.kidsMode ? .72 : 1;
    card.sprite.scale.set(2.268*scale,2.484*scale,1);
    card.sprite.position.set(position.x,1.04*scale,position.z);
    const swimming=!frame.upperFloor&&npc.t==='swim'&&position.x>state.land.x1;
    const groundY=swimming?SEA_LEVEL-.83+.055*Math.sin(now*.00148+position.z)
      :groundYForPosition(frame,position.x,position.z);
    const npcLift=Math.max(0,Number(npc.yOff)||0);
    card.sprite.position.y+=groundY+npcLift;
    card.shadow.position.y=groundY+.035;
    card.shadow.position.x=position.x;
    card.shadow.position.z=position.z;
    applyCharacterWetness(card,npc,position.x,position.z,frame,delta,characterLight);
    // Simulation can skip a tick while the camera still renders.
    const last=card.lastWorldPosition;
    const moved=last?Math.hypot(x-last.x,z-last.z):0;
    if(moved>.006&&moved<3)card.movingUntil=now+150;
    if(!last||moved>.006||(!npc.mv&&now>=card.movingUntil))
      card.travelYaw=inferWorldFacing(npc,last);
    card.lastWorldPosition={x,z};
    const visible=cameraSees(card.sprite);
    const becameVisible=visible&&!card.wasVisible;
    card.sprite.visible=visible;
    card.shadow.visible=visible&&npcLift<.5;
    card.wasVisible=visible;
    if(!visible)return;
    const distanceToPlayer=Math.hypot(x-frame.player.x,z-frame.player.z);
    const inferredWalk=!npc.mv&&now<card.movingUntil&&!npc.pose&&!npc.sleepTask&&!npc.drivingTrip?.veh;
    const active=inferredWalk||!!npc.mv||Number(npc.at)>tm
      ||!!(npc.sAct&&!['idle','stand','rest'].includes(npc.sAct));
    const repaintInterval=characterRepaintInterval(
      distanceToPlayer,active,state.renderInterval);

    if(!becameVisible&&!active&&distanceToPlayer>28&&card.lastPaint&&(now-card.lastPaint)<repaintInterval){
      card.sprite.rotation.y=Math.atan2(state.camera.position.x-x,state.camera.position.z-z);
      return;
    }
    const view=resolveCardView({
      x,z,eightWay:true,worldYaw:card.travelYaw,
      camX:state.camera.position.x,camZ:state.camera.position.z
    });
    card.sprite.rotation.y=view.billboardYaw;
    const stateKey=characterCardStateKey(npc)+(inferredWalk?'|moving':'');
    if(shouldRepaintCharacter({
      visible,becameVisible,viewChanged:view.key!==card.lastViewKey,
      stateChanged:stateKey!==card.lastStateKey,
      lastPaint:card.lastPaint,now,interval:repaintInterval
    })){
      paintQueue.push({npc,card,view,stateKey,active,becameVisible,inferredWalk,distance:distanceToPlayer});
    }
  };
  for(let i=0;i<frame.npcs.length;i++)processCharacter(frame.npcs[i],false);
  if(frame.peers&&frame.peers.length)
    for(let i=0;i<frame.peers.length;i++)processCharacter(frame.peers[i],true);
  const limit=scheduleCharacterPaints(paintQueue,now,!!state.mobileBudget);
  for(let i=0;i<paintQueue.length;i++){
    const {npc,card,view,stateKey,inferredWalk}=paintQueue[i];
    if(i>=limit&&card.lastPaint)continue;
    const actor=inferredWalk?Object.assign(Object.create(npc),{mv:1}):npc;
    recordCharacterPaint(card,()=>{source.renderCharacterCard(actor,card.surface,false,view);drawWetDropletsOverlay(card.surface,card.wetness||0)});
    card.texture.needsUpdate=true;
    if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.recordTextureUpdate();
    card.lastPaint=now;
    card.lastViewKey=view.key;
    card.lastStateKey=stateKey;
  }
  for(const [npc,card] of state.characterCards){
    if(_seenCharacters.has(npc))continue;
    releaseCharacterCard(card);
    state.characterCards.delete(npc);
  }
}
const _seenCharacters=new Set();
const _seenAnimals=new Set();
function updateShowerFoam(frame,now,active,groundY){
  if(!active){
    if(state.showerFoam)state.showerFoam.visible=false;
    return;
  }
  if(!state.showerFoam){
    const g=state.showerFoam=new THREE.Group();
    const foamMat=new THREE.MeshBasicMaterial({color:'#e0f7ff',transparent:true,opacity:.86,depthWrite:false});
    const steamMat=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false});
    state.showerBubbles=Array.from({length:12},(_,i)=>{
      const b=new THREE.Mesh(poopGeometry,i<7?foamMat:steamMat);
      g.add(b);
      return{mesh:b,phase:i*.55,steam:i>=7};
    });
    state.scene.add(g);
  }
  const target=frame.player.showerTarget||frame.player;
  const g=state.showerFoam;
  g.visible=true;
  g.position.set(target.x,groundY,target.z);
  const t=now*.001;
  for(let i=0;i<state.showerBubbles.length;i++){
    const b=state.showerBubbles[i];
    if(b.steam){
      const p=(t*.75+b.phase)%1;
      b.mesh.position.set(Math.sin(t*2+b.phase)*.36,.85+p*1.25,Math.cos(t*1.7+b.phase)*.36);
      b.mesh.scale.setScalar(.18+.16*Math.sin(Math.PI*p));
    }else{
      const ang=t*1.6+b.phase*2.1;
      const rad=.14+(i%3)*.16;
      b.mesh.position.set(Math.cos(ang)*rad,.12+Math.abs(Math.sin(t*3+b.phase))*.18,Math.sin(ang)*rad);
      b.mesh.scale.setScalar(.13+.05*Math.sin(t*4+b.phase));
    }
  }
}
function updateAnimals(frame,now){
  const focusX=state.orbitCamera?state.camera.position.x:frame.player.x;
  const focusZ=state.orbitCamera?state.camera.position.z:frame.player.z;
  _seenAnimals.clear();
  const processAnimal=animal=>{
    const x=Number(animal.x),z=Number(animal.z);
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    if(frame.upperFloor){
      const floor=animal.inFloor==='casa_barrio'?'casa_barrio_ground':animal.inFloor;
      if(floor!==frame.roomId||Math.hypot(x-focusX,z-focusZ)>22)return;
    }else if((animal.inFloor&&(!frame.insideRoom
      ||(animal.inFloor==='casa_barrio'?'casa_barrio_ground':animal.inFloor)!==frame.roomId))
      ||!source.isPilotPoint(x,z)||
      !cameraFrustum.inCharacterRange(x,z))return;
    _seenAnimals.add(animal);
    let card=state.animalCards.get(animal);
    if(!card){
      const model=createFauna(animal,material);
      const isBird=animal.species==='ave';
      const shadowMat=isBird?animalShadowMaterial.clone():animalShadowMaterial;
      card={sprite:model.root,shadow:createCharacterShadow(shadowMat),update:model.update,isBird};
      setCullBounds(card.sprite,0,.45,0,1.25);
      state.animalCards.set(animal,card);
      state.scene.add(card.sprite,card.shadow);
    }
    const flight=card.isBird?Math.max(0,Number(animal.yOff)||0):0;
    const ground=groundYForPosition(frame,x,z);
    card.sprite.position.set(x,ground+flight,z);
    card.shadow.position.set(x,ground+.035,z);
    if(!cameraSees(card.sprite))return;
    const animalDist=Math.hypot(x-focusX,z-focusZ);
    const animalStepMs=animalDist>38?240:animalDist>22?120:0;
    if(!animalStepMs||!card.lastAnimAt||(now-card.lastAnimAt)>=animalStepMs){
      card.lastAnimAt=now;
      card.update(now,flight);
      card.shadow.rotation.z=card.sprite.rotation.y;
      if(card.isBird)card.shadow.material.opacity=.65/(1+flight);
      card.shadow.scale.set(1.25*(animal.size||1),.61*(animal.size||1),1);
    }
  };
  for(let i=0;i<frame.animals.length;i++)processAnimal(frame.animals[i]);
  for(let i=0;i<frame.npcs.length;i++){
    const n=frame.npcs[i];
    if(n.t==='dog'&&n.vis!==0&&!n.gone)processAnimal(n);
  }
  for(const [animal,card] of state.animalCards){
    if(_seenAnimals.has(animal))continue;
    releaseCompiledMeshes(card.sprite);
    state.scene.remove(card.sprite,card.shadow);
    if(card.shadow.material!==animalShadowMaterial&&card.shadow.material!==shadowMaterial)
      card.shadow.material.dispose();
    state.animalCards.delete(animal);
  }
}
function updateSpeechCards(frame){
  const worldTime=Number(frame.worldTime);
  const seen=new Set();
  const focus=state.orbitCamera?state.camera.position:frame.player;
  const fx=Number(focus?.x)||0,fz=Number(focus?.z)||0;
  const pieEl=typeof document!=='undefined'?document.getElementById('pie'):null;
  const pieConvOpen=!!(pieEl&&!pieEl.hidden&&/^(npc|talk|deep)$/.test(pieEl.dataset?.mode||''));
  const activeConvNpc=pieConvOpen&&typeof window!=='undefined'&&window.cur?(window.cur.actor||window.cur):null;
  const candidates=[];
  function pushCandidate(entity,text,position,offset,anchorKind,priority){
    if(!text||!position)return;
    candidates.push({entity,text,position,offset,anchorKind,priority});
  }
  if(!pieConvOpen&&frame.player?.sh){
    const text=activeSpeech({speechText:frame.player.sh,speechExpiresAt:frame.player.sht},worldTime);
    if(text&&state.playerCard?.sprite?.position){
      pushCandidate(frame.player,text,state.playerCard.sprite.position,1.55,'player',100);
    }
  }
  for(const [npc,card] of state.characterCards){
    if(pieConvOpen&&(npc===activeConvNpc||(activeConvNpc?.n&&npc?.n===activeConvNpc.n)))continue;
    const pos=card?.sprite?.position;
    if(!pos)continue;
    const dist=Math.hypot(pos.x-fx,pos.z-fz);
    if(npc.remotePlayer){
      const name=String(npc.name||'Jugador').slice(0,28);
      const text=npc.say&&npc.sayUntil>worldTime?name+' · '+npc.say:name;
      pushCandidate(npc,text,pos,1.4,'character',90-Math.min(20,dist*.4));
    }else if(npc.sh&&dist<=22){
      const text=activeSpeech({speechText:npc.sh,speechExpiresAt:npc.sht},worldTime);
      if(text)pushCandidate(npc,text,pos,1.55,'character',60-dist);
    }
  }
  for(const vehicle of frame.vehicles){
    const speech=vehicleSpeech(vehicle,worldTime);
    if(!speech)continue;
    const x=Number(vehicle.x),z=Number(vehicle.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||frame.upperFloor
      ||!source.isPilotPoint(x,z))continue;
    const dist=Math.hypot(x-fx,z-fz);
    if(dist>22)continue;
    const group=state.vehicleGroups?.get(vehicle);
    const position=group?group.position:{x,y:groundYForPosition(frame,x,z),z};
    pushCandidate(vehicle,speech.text,position,2.46,'vehicle',32-dist);
  }
  candidates.sort((a,b)=>b.priority-a.priority);
  const MAX_SPEECH_CARDS=5;
  const MAX_VEHICLE_CARDS=2;
  const accepted=[];
  let vehicleCards=0;
  for(const c of candidates){
    if(accepted.length>=MAX_SPEECH_CARDS&&c.priority<85)break;
    if(c.anchorKind==='vehicle'){
      if(vehicleCards>=MAX_VEHICLE_CARDS)continue;
    }
    if(c.priority<85&&accepted.some(a=>Math.hypot(a.position.x-c.position.x,a.position.z-c.position.z)<2.8)){
      continue;
    }
    accepted.push(c);
    if(c.anchorKind==='vehicle')vehicleCards++;
  }
  for(const c of accepted){
    const {entity,text,position,offset,anchorKind}=c;
    seen.add(entity);
    let card=state.dialogueCards.get(entity);
    if(!card){
      card=acquireSpeechCard();
      state.dialogueCards.set(entity,card);
      state.scene.add(card.group);
    }
    card.anchorKind=anchorKind;
    card.anchorOffset=offset;
    card.group.position.set(position.x,position.y+offset,position.z);
    paintSpeechCard(card,text);
    card.group.visible=cameraSees(card.group);
  }
  for(const [entity,card] of state.dialogueCards){
    if(seen.has(entity))continue;
    releaseSpeechCard(card);
    state.dialogueCards.delete(entity);
  }
}
function syncSpeechCardPositions(frame){
  if(!state.dialogueCards.size)return;
  for(const [entity,card] of state.dialogueCards){
    const offset=Number.isFinite(card.anchorOffset)?card.anchorOffset:1.55;
    if(card.anchorKind==='player'||entity===frame.player){
      const pos=state.playerCard?.sprite?.position;
      if(!pos){card.group.visible=false;continue}
      card.group.position.set(pos.x,pos.y+offset,pos.z);
    }else if(card.anchorKind==='character'){
      const charCard=state.characterCards.get(entity);
      if(!charCard){card.group.visible=false;continue}
      const pos=charCard.sprite.position;
      card.group.position.set(pos.x,pos.y+offset,pos.z);
    }else if(card.anchorKind==='vehicle'){
      const group=state.vehicleGroups?.get(entity);
      if(group){
        card.group.position.set(group.position.x,group.position.y+offset,group.position.z);
      }else{
        const x=Number(entity.x),z=Number(entity.z);
        if(!Number.isFinite(x)||!Number.isFinite(z)){card.group.visible=false;continue}
        card.group.position.set(x,groundYForPosition(frame,x,z)+offset,z);
      }
    }
    card.group.visible=cameraSees(card.group);
  }
}
function updateDecorPreview(frame){
  const p=frame.decorPreview;
  if(!p){
    if(state.decorGhost)state.decorGhost.visible=false;
    return;
  }
  if(!state.decorGhost){
    state.decorGhost=new THREE.Group();
    state.scene.add(state.decorGhost);
    state.ghostMaterial=new THREE.MeshBasicMaterial({
      transparent:true,opacity:.47,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    });
  }
  const ghost=state.decorGhost;
  ghost.visible=true;
  ghost.position.set(p.x,state.roomGroundY+.025,p.z);
  const key=[p.itemId,p.k,p.w,p.h,p.d,p.rot].join('|');
  if(ghost.userData.key!==key){
    ghost.clear();
    ghost.userData.key=key;
    const pose=interiorObjectPose(p),model=source.model('furniture:'+source.furnitureKey(p));
    const dims=pose.bounds;
    if(!modelParts(ghost,model,{x:0,y:0,z:0},dims,p.color,pose.rotationY))
      box(ghost,0,dims.y/2,0,p.w,dims.y,p.d,p.color);
    box(ghost,0,.014,0,p.w,.028,p.d,p.color);
    ghost.traverse(child=>{if(child.isMesh)child.material=state.ghostMaterial});
  }
  state.ghostMaterial.color.set(p.valid?'#39ed97':'#ff4154');
}

const droppedMeshes=new Map();
const droppedCylGeometry=new THREE.CylinderGeometry(.5,.5,1,10);
function droppedCyl(parent,x,y,z,rx,h,rz,color){
  const mesh=new THREE.Mesh(droppedCylGeometry,material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(rx,h,rz);
  parent.add(mesh);
  return mesh;
}
function buildDroppedItemMesh(group,itemId){
  const id=String(itemId||'').toLowerCase();
  if(id==='laptop'&&modelParts(group,source.model('furniture:laptop'),
    {x:0,y:0,z:0},{x:.43,y:.25,z:.31},'#334155')){
    group.userData.visualKind='laptop';
    return;
  }
  if(/empanada|fritura|chimi|pastel|pan|snack|tostone|dulce|galleta/.test(id)){
    group.userData.visualKind='pastry';
    box(group,0,.015,0,.32,.025,.24,'#f8fafc');
    droppedCyl(group,0,.065,0,.22,.075,.15,'#d97706');
    box(group,0,.075,0,.18,.045,.11,'#f59e0b');
    return;
  }
  if(/plato|mangu|arroz|pollo|pescado|salami|huevo|ensalada|comida|cena|almuerzo/.test(id)){
    group.userData.visualKind='meal';
    droppedCyl(group,0,.02,0,.34,.03,.34,'#f8fafc');
    droppedCyl(group,-.05,.055,-.02,.13,.045,.13,'#f59e0b');
    droppedCyl(group,.06,.055,.03,.12,.045,.11,'#b45309');
    droppedCyl(group,.01,.055,-.07,.09,.035,.09,'#22c55e');
    return;
  }
  if(/cafe|café|te_|taza/.test(id)){
    group.userData.visualKind='coffee';
    droppedCyl(group,0,.08,0,.14,.16,.14,'#f8fafc');
    droppedCyl(group,0,.155,0,.115,.015,.115,'#3f2305');
    box(group,.085,.085,0,.05,.08,.025,'#e2e8f0');
    return;
  }
  if(/botellon|galon|cubeta/.test(id)){
    group.userData.visualKind='water_jug';
    droppedCyl(group,0,.2,0,.3,.38,.3,'#38bdf8');
    droppedCyl(group,0,.42,0,.11,.08,.11,'#0284c7');
    box(group,.16,.24,0,.05,.16,.05,'#0ea5e9');
    return;
  }
  if(/tanque_gas|bidon/.test(id)){
    group.userData.visualKind='gas_tank';
    const bodyCol=id==='bidon'?'#dc2626':'#ea580c';
    droppedCyl(group,0,.18,0,.26,.34,.26,bodyCol);
    droppedCyl(group,0,.37,0,.14,.06,.14,'#475569');
    return;
  }
  if(/agua|refresco|jugo|cerveza|ron|coco|leche|batida|vino|soda|bebida/.test(id)){
    group.userData.visualKind='drink';
    if(/coco/.test(id)){
      droppedCyl(group,0,.11,0,.2,.22,.2,'#16a34a');
      droppedCyl(group,.03,.24,0,.025,.1,.025,'#f8fafc');
      return;
    }
    const bodyCol=/refresco|soda/.test(id)?'#dc2626':/cerveza|ron|vino/.test(id)?'#b45309':/jugo/.test(id)?'#f59e0b':/leche/.test(id)?'#f8fafc':'#38bdf8';
    droppedCyl(group,0,.11,0,.12,.22,.12,bodyCol);
    droppedCyl(group,0,.25,0,.055,.07,.055,bodyCol);
    droppedCyl(group,0,.295,0,.06,.025,.06,'#1e293b');
    return;
  }
  if(/botiquin|med|pastill|suero|venda|jarabe|analges|antibio/.test(id)){
    group.userData.visualKind='medkit';
    box(group,0,.09,0,.34,.16,.24,'#f8fafc');
    box(group,0,.175,0,.12,.012,.038,'#ef4444');
    box(group,0,.175,0,.038,.012,.12,'#ef4444');
    box(group,0,.175,-.125,.1,.035,.03,'#cbd5e1');
    return;
  }
  if(/rueda_repuesto/.test(id)){
    group.userData.visualKind='tire';
    droppedCyl(group,0,.09,0,.48,.18,.48,'#1e293b');
    droppedCyl(group,0,.095,0,.22,.19,.22,'#cbd5e1');
    return;
  }
  if(/pintura|olla|sarten/.test(id)){
    group.userData.visualKind='bucket_pot';
    const col=/pintura/.test(id)?'#2563eb':'#64748b';
    droppedCyl(group,0,.11,0,.28,.2,.28,col);
    droppedCyl(group,0,.215,0,.29,.025,.29,'#e2e8f0');
    return;
  }
  if(/escoba|suape|recogedor/.test(id)){
    group.userData.visualKind='cleaning';
    box(group,0,.035,0,.78,.035,.035,'#a16207');
    box(group,.36,.055,0,.18,.08,.18,/suape/.test(id)?'#e2e8f0':'#ca8a04');
    return;
  }
  if(/powerbank|linterna|pilas|usb|chip|radio|cargador|multimetro|tel|cel|audifonos|bateria_auto/.test(id)){
    group.userData.visualKind='electronics';
    box(group,0,.045,0,.24,.07,.16,'#1e293b');
    box(group,.06,.082,0,.06,.01,.09,'#38bdf8');
    box(group,-.07,.082,0,.03,.01,.03,'#22c55e');
    return;
  }
  if(/taladro|llave|martillo|destorn|alicate|parche|candado|herram|chatarra|repuesto|aceite|ganzua|gato_hidraulico|cables_arranque|clavos|tornillos|fontaneria/.test(id)){
    group.userData.visualKind='tool';
    box(group,-.06,.05,0,.22,.05,.07,'#64748b');
    box(group,.1,.05,0,.14,.065,.08,'#ea580c');
    box(group,-.16,.05,0,.06,.09,.09,'#334155');
    return;
  }
  if(/bate|tubo|cuchillo|machete|navaja|palo|cadena|arma/.test(id)){
    group.userData.visualKind='weapon';
    const bladeCol=/bate|palo/.test(id)?'#92400e':'#94a3b8';
    box(group,0,.04,0,.56,.05,.06,bladeCol);
    box(group,-.22,.04,0,.14,.06,.07,'#1e293b');
    return;
  }
  if(/cig|vape|tabaco|puro/.test(id)){
    group.userData.visualKind='vice';
    box(group,0,.06,0,.12,.12,.07,'#f8fafc');
    box(group,0,.095,0,.124,.05,.074,'#dc2626');
    return;
  }
  if(/joya|reloj|oro|anillo|diamante/.test(id)){
    group.userData.visualKind='valuables';
    box(group,0,.05,0,.18,.09,.18,'#1e1b4b');
    box(group,0,.11,0,.07,.05,.07,'#38bdf8');
    return;
  }
  group.userData.visualKind='parcel';
  box(group,0,.11,0,.36,.22,.28,'#b97842');
  box(group,0,.112,0,.07,.23,.285,'#ffe6af');
  box(group,.1,.222,0,.09,.005,.13,'#f8fafc');
}
const nieblaMeshes=new Map();
function createNieblaPlant(){
  const pot=new THREE.Group(),plant=new THREE.Group();
  function part(parent,geometry,color,y){
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.84}));
    mesh.position.y=y;
    parent.add(mesh);
    return mesh;
  }
  part(pot,new THREE.CylinderGeometry(.27,.19,.33,10),0xb45a40,.17);
  part(pot,new THREE.CylinderGeometry(.29,.29,.065,10),0xe29860,.32);
  part(pot,new THREE.CylinderGeometry(.25,.25,.02,10),0x382837,.356);
  plant.position.y=.366;
  pot.add(plant);
  part(plant,new THREE.CylinderGeometry(.014,.035,.82,6),0x357257,.41);
  for(let i=0;i<10;i++){
    const angle=i*2.4,r=.16-i*.008;
    const leaf=part(plant,new THREE.OctahedronGeometry(1),i%2?0x36a895:0x96d981,.18+i*.06);
    leaf.scale.set(.095,r*1.8,.042);
    leaf.rotation.order='YXZ';
    leaf.rotation.set(.95-i*.045,angle,0);
    leaf.position.x=Math.sin(angle)*r;
    leaf.position.z=Math.cos(angle)*r;
  }
  const flower=part(plant,new THREE.IcosahedronGeometry(.135),0xde8dff,.86);
  flower.material.emissive.setHex(0x8125aa);
  return {pot,plant,flower};
}
function syncNieblaPlants(frame){
  const plots=typeof TRAPICHEO==='undefined'?[]:TRAPICHEO.plots();
  for(const [id,{pot}] of nieblaMeshes){
    if(plots.some(p=>p.id===id))continue;
    pot.removeFromParent();
    pot.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
    nieblaMeshes.delete(id);
  }
  for(const p of plots){
    if(!nieblaMeshes.has(p.id))nieblaMeshes.set(p.id,createNieblaPlant());
    const {pot,plant,flower}=nieblaMeshes.get(p.id);
    if(pot.parent!==state.scene)state.scene.add(pot);
    pot.visible=!frame.insideRoom&&!frame.upperFloor&&Math.hypot(frame.player.x-p.x,frame.player.z-p.z)<70;
    if(!pot.visible)continue;
    pot.position.set(p.x,groundYForPosition(frame,p.x,p.z),p.z);
    plant.scale.setScalar(.22+.78*p.growth);
    flower.visible=p.growth>=1;
  }
}
function updateGroundItems(frame){
  if(!frame.groundItems.length&&!droppedMeshes.size)return;
  for(const item of frame.groundItems){
    let group=droppedMeshes.get(item);
    if(!group){
      group=new THREE.Group();
      buildDroppedItemMesh(group,item.itemId);
      state.scene.add(group);droppedMeshes.set(item,group);
    }
    group.position.set(item.x,groundYForPosition(frame,item.x,item.z)+.01,item.z);
    group.userData.lastFrame=frame.groundItems;
  }
  for(const [item,group] of droppedMeshes)if(group.userData.lastFrame!==frame.groundItems){
    state.scene.remove(group);droppedMeshes.delete(item);
  }
}

function updateTransformer(frame,now){
  const fault=frame.damagedTransformer;
  if(!fault||frame.upperFloor){
    if(state.faultGroup)state.faultGroup.visible=false;
    return;
  }
  if(!state.faultGroup){
    const g=state.faultGroup=new THREE.Group();
    state.worldGroup.add(g);
    box(g,0,2.95,0,.24,5.9,.24,'#49362d');
    box(g,.52,4.6,0,1.38,.12,.82,'#322c29');
    box(g,.59,5.13,0,.96,1,.79,'#282927').rotation.z=-.14;
    box(g,.74,5.73,0,1.08,.12,.87,'#17191a').rotation.z=.38;
    for(const side of [-1,1]){
      box(g,.58,5.18,.41*side,.63,.19,.04,'#dc6630').rotation.z=.26;
      box(g,1.15,4.2,.24*side,.045,1.66,.045,'#1c1917').rotation.z=.24;
    }
    state.faultSmoke=Array.from({length:6},()=>{
      const puff=new THREE.Mesh(poopGeometry,material('#4b4846'));
      g.add(puff);return puff;
    });
    state.faultArc=new THREE.Mesh(boxGeometry,new THREE.MeshBasicMaterial({color:'#ffcf54'}));
    g.add(state.faultArc);
  }
  const g=state.faultGroup;
  g.visible=true;
  g.position.set(fault.x,terrainHeightAt(fault.x,fault.z),fault.z);
  state.faultSmoke.forEach((puff,i)=>{
    const t=(now/2900+i/6)%1;
    puff.position.set(.65+t*t,5.62+2.25*t,.12*Math.sin(i+t*4));
    puff.scale.setScalar(.31*Math.sin(Math.PI*t));
  });
  const arc=state.faultArc;
  arc.visible=now%1350<185;
  arc.position.set(1.32,3.37,0);
  arc.scale.set(.06,.44,.08);arc.rotation.z=Math.sin(now*.08);
}
function updatePoops(frame){
  const seen=new Set();
  for(const poop of frame.upperFloor?[]:frame.poops){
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
    group.position.set(x,groundYForPosition(frame,x,z)+.016,z);
    const flat=poop.steppedPlayer||poop.steppedNpcs?.length;
    group.scale.set(flat?1.85:1,flat?.14:1,flat?1.47:1);
  }
  for(const [id,group] of state.poopObjects){
    if(seen.has(id))continue;
    state.worldGroup.remove(group);
    state.poopObjects.delete(id);
  }
}
const nestRingGeometry=new THREE.CylinderGeometry(.32,.22,.16,9);
function updateBirdNests(frame){
  const seen=new Set();
  for(const nest of frame.upperFloor?[]:(frame.nests||[])){
    const x=Number(nest.x),z=Number(nest.z),yOff=Number(nest.yOff)||5.8;
    if(!nest.id||!Number.isFinite(x)||!Number.isFinite(z)||
       !source.isPilotPoint(x,z)||Math.hypot(x-frame.player.x,z-frame.player.z)>72)continue;
    seen.add(nest.id);
    let group=state.nestObjects.get(nest.id);
    if(!group){
      group=new THREE.Group();
      const bowl=new THREE.Mesh(nestRingGeometry,material('#7c5233'));
      group.add(bowl);
      const rim=new THREE.Mesh(nestRingGeometry,material('#5c3a21'));
      rim.scale.set(1.12,.55,1.12);
      rim.position.y=.05;
      group.add(rim);
      const eggCount=Math.min(3,Math.max(1,Number(nest.eggs)||2));
      for(let i=0;i<eggCount;i++){
        const angle=i*Math.PI*2/eggCount;
        const egg=new THREE.Mesh(poopGeometry,material('#e0f2fe'));
        egg.scale.set(.055,.075,.055);
        egg.position.set(Math.cos(angle)*.09,.07,Math.sin(angle)*.09);
        group.add(egg);
      }
      compileStaticMeshes(group);
      setCullBounds(group,0,0,0,.5);
      state.nestObjects.set(nest.id,group);
      state.worldGroup.add(group);
    }
    group.position.set(x,terrainHeightAt(x,z)+yOff,z);
  }
  for(const [id,group] of state.nestObjects){
    if(seen.has(id))continue;
    releaseCompiledMeshes(group);
    state.worldGroup.remove(group);
    state.nestObjects.delete(id);
  }
}
const bottleBodyGeometry=new THREE.CylinderGeometry(.038,.042,.24,7);
const bottleNeckGeometry=new THREE.CylinderGeometry(.016,.028,.1,7);
function updateStreetBottles(frame){
  const seen=new Set();
  for(const bottle of frame.upperFloor?[]:(frame.bottles||[])){
    const x=Number(bottle.x),z=Number(bottle.z);
    if(!bottle.id||!Number.isFinite(x)||!Number.isFinite(z)||
       !source.isPilotPoint(x,z)||Math.hypot(x-frame.player.x,z-frame.player.z)>45)continue;
    seen.add(bottle.id);
    let group=state.bottleObjects.get(bottle.id);
    if(!group){
      group=new THREE.Group();
      const glassColor=bottle.brand==='grabul'?'#b45309':'#15803d';
      const labelColor=bottle.brand==='grabul'?'#fef3c7':'#facc15';
      const body=new THREE.Mesh(bottleBodyGeometry,material(glassColor));
      body.position.y=.12;
      const neck=new THREE.Mesh(bottleNeckGeometry,material(glassColor));
      neck.position.y=.27;
      const lbl=box(group,0,.12,0,.088,.08,.088,labelColor);
      group.add(body,neck,lbl);
      compileStaticMeshes(group);
      if(bottle.lying){group.rotation.z=Math.PI/2;group.rotation.y=Number(bottle.rot)||0}
      setCullBounds(group,0,.15,0,.35);
      state.bottleObjects.set(bottle.id,group);
      state.worldGroup.add(group);
    }
    group.position.set(x,groundYForPosition(frame,x,z)+(bottle.lying?.045:.01),z);
  }
  for(const [id,group] of state.bottleObjects){
    if(seen.has(id))continue;
    releaseCompiledMeshes(group);
    state.worldGroup.remove(group);
    state.bottleObjects.delete(id);
  }
}
const rdSparkMaterial=new THREE.MeshBasicMaterial({color:'#fde047'});
const rdJarMaterial=new THREE.MeshBasicMaterial({color:'#67e8f9',transparent:true,opacity:.45,depthWrite:false});
function buildRdSceneGroup(sc){
  const root=new THREE.Group();
  const stat=new THREE.Group();
  root.add(stat);
  const anim={};
  if(sc.kind==='pole_climber'){
    // Palo de luz + cruceta + escalera de madera + chispa animada
    box(stat,0,3.1,0,.22,6.2,.22,'#5c4033');
    box(stat,0,5.7,0,1.45,.12,.14,'#4a3525');
    box(stat,-.55,5.84,0,.09,.16,.09,'#cbd5e1');
    box(stat,.55,5.84,0,.09,.16,.09,'#cbd5e1');
    // Escalera recostada
    const lad=new THREE.Group();
    box(lad,-.18,2.2,0,.06,4.4,.08,'#a16207');
    box(lad,.18,2.2,0,.06,4.4,.08,'#a16207');
    for(let r=0;r<9;r++)box(lad,0,.45+r*.45,0,.36,.05,.06,'#ca8a04');
    lad.position.set(.58,0,0);
    lad.rotation.z=.22;
    stat.add(lad);
    const spark=new THREE.Mesh(boxGeometry,rdSparkMaterial);
    spark.position.set(-.35,5.4,0);
    spark.scale.set(.12,.22,.12);
    root.add(spark);
    anim.spark=spark;
    setCullBounds(root,0,3.2,0,4.2);
  }else if(sc.kind==='kites'){
    // Carrete en el suelo + chichigua animada con cola e hilo
    box(stat,.35,.12,.2,.22,.22,.22,'#e2e8f0');
    const kite=new THREE.Group();
    const body=box(kite,0,0,0,.78,.78,.04,'#ef4444');
    body.rotation.z=Math.PI/4;
    const stripe=box(kite,0,0,.025,.55,.16,.02,'#facc15');
    stripe.rotation.z=Math.PI/4;
    const tail1=box(kite,0,-.72,0,.08,.48,.02,'#38bdf8');
    const tail2=box(kite,.08,-1.18,0,.08,.42,.02,'#f472b6');
    const str=box(kite,0,-3.2,0,.02,6.2,.02,'#f8fafc');
    kite.position.set(1.2,7.2,-1.1);
    root.add(kite);
    anim.kite=kite;
    anim.tail1=tail1;
    anim.tail2=tail2;
    setCullBounds(root,.6,4.2,-.6,6.5);
  }else if(sc.kind==='platanera'){
    // Guagua platanera con modelo dedicado vehicle:platanera (cabina abierta, cama con víveres, bocina y levitación)
    const platModel=source.model('vehicle:platanera')||source.model('vehicle:truck');
    const vw=1.9,vl=4.5,vy=platModel?platModel.bounds.y:2.86;
    if(platModel){
      modelParts(stat,platModel,{x:0,z:0},{x:vw,y:vy,z:vl},sc.color||'#16a34a');
      const sy=platModel.keepProportions?Math.min(vw/platModel.bounds.x,vl/platModel.bounds.z,1):1;
      root.userData.restOffset=Math.min(...platModel.parts.map(p=>(p.position.y-p.size.y/2)*sy));
    }else{
      box(stat,0,.75,0,vw,1.1,vl,sc.color||'#16a34a');
    }
    const shade=new THREE.Mesh(shadowGeometry,shadowMaterial);
    shade.name='hover-shadow';
    root.userData.hoverShadow=shade;
    root.add(shade);
    const lampY=Math.min(1.05,Math.max(.7,vy*.42));
    for(const side of [-1,1]){
      const headlamp=new THREE.Mesh(vehicleHeadlampGeometry,vehicleHeadlampMaterial);
      headlamp.name=`vehicle-headlamp-${side}`;
      headlamp.position.set(side*vw*.32,lampY,vl/2+.09);
      root.add(headlamp);
      const taillamp=new THREE.Mesh(vehicleTaillampGeometry,vehicleTaillampMaterial);
      taillamp.name=`vehicle-taillamp-${side}`;
      taillamp.position.set(side*vw*.32,lampY,-vl/2-.08);
      root.add(taillamp);
    }
    root.userData.vehicleDims={w:vw,l:vl,t:'platanera'};
    root.userData.hoverVehicle={
      t:'platanera',k:240+(sc.id==='platanera_2'?1:0),
      x:Number(sc.x)||0,z:Number(sc.z)||0,v:Number(sc.v)||0,
      trafficYaw:Number.isFinite(sc.yaw)?sc.yaw:0,st:'drive',on:true
    };
    setCullBounds(root,0,vy/2-(root.userData.restOffset||0),0,Math.hypot(vw/2,vy/2,vl/2)+1.4);
  }else if(sc.kind==='broken_concho'){
    // Carro concho basado en el modelo real vehicle:car del juego + letrero concho y humo si está dañado
    const carModel=source.model('vehicle:car');
    const vw=1.7,vl=3.8,vy=carModel?carModel.bounds.y:1.92;
    if(carModel){
      modelParts(stat,carModel,{x:0,z:0},{x:vw,y:vy,z:vl},sc.color||'#eab308');
      const sy=carModel.keepProportions?Math.min(vw/carModel.bounds.x,vl/carModel.bounds.z,1):1;
      root.userData.restOffset=Math.min(...carModel.parts.map(p=>(p.position.y-p.size.y/2)*sy));
    }else{
      box(stat,0,.7,0,vw,1.1,vl,sc.color||'#eab308');
    }
    // Letrero de ruta concho en el techo
    box(stat,0,vy-.08,.1,.54,.16,.22,'#facc15');
    box(stat,0,vy-.08,.22,.42,.08,.02,'#0f172a');
    const puffs=[];
    for(let i=0;i<4;i++){
      const p=new THREE.Mesh(poopGeometry,material('#94a3b8'));
      root.add(p);
      puffs.push(p);
    }
    anim.puffs=puffs;
    setCullBounds(root,0,1.0,0,2.8);
  }else if(sc.kind==='beta_fight'){
    // Mesita de esquina con 2 frascos de vidrio y peces beta rojo/azul
    box(stat,0,.74,0,1.15,.08,.75,'#78350f');
    for(const lx of [-.48,.48])for(const lz of [-.3,.3])box(stat,lx,.36,lz,.07,.72,.07,'#451a03');
    const j1=new THREE.Mesh(bottleBodyGeometry,rdJarMaterial);
    j1.scale.set(2.4,1.1,2.4);j1.position.set(-.24,.9,0);
    const j2=new THREE.Mesh(bottleBodyGeometry,rdJarMaterial);
    j2.scale.set(2.4,1.1,2.4);j2.position.set(.24,.9,0);
    root.add(j1,j2);
    const f1=box(root,-.24,.9,0,.09,.06,.04,'#ef4444');
    const f2=box(root,.24,.9,0,.09,.06,.04,'#2563eb');
    anim.fish=[f1,f2];
    setCullBounds(root,0,.7,0,1.4);
  }else if(sc.kind==='beach_coro'){
    // Neverita roja/blanca + sombrilla playera + bocina
    box(stat,-.55,.24,0,.72,.44,.46,'#dc2626');
    box(stat,-.55,.48,0,.75,.07,.49,'#f8fafc');
    box(stat,.65,.36,.25,.44,.72,.38,'#1e293b');
    box(stat,.65,.42,.45,.28,.28,.04,'#38bdf8');
    // Sombrilla de playa
    box(stat,0,1.25,-.2,.07,2.5,.07,'#e2e8f0');
    box(stat,0,2.42,-.2,2.1,.14,2.1,'#0284c7');
    box(stat,0,2.5,-.2,1.2,.08,1.2,'#facc15');
    setCullBounds(root,0,1.3,0,2.4);
  }else if(sc.kind==='domino'){
    // Mesa de dominó con fichas blancas y 4 banquitos
    box(stat,0,.74,0,1.05,.08,1.05,'#92400e');
    for(const lx of [-.44,.44])for(const lz of [-.44,.44])box(stat,lx,.36,lz,.07,.72,.07,'#451a03');
    const idle=new THREE.Group();
    root.add(idle);
    root.userData.idleTiles=idle;
    for(let i=0;i<6;i++)box(idle,-.28+i*.11,.8,(i%2-.5)*.18,.08,.025,.14,'#f8fafc');
    for(const [sx,sz] of [[0,-.82],[0,.82],[-.82,0],[.82,0]])box(stat,sx,.26,sz,.36,.52,.36,'#1d4ed8');
    setCullBounds(root,0,.6,0,1.6);
  }else if(sc.kind==='carwash'){
    // Cubeta azul con espuma y esponja
    box(stat,0,.22,0,.42,.44,.42,'#2563eb');
    box(stat,0,.45,0,.38,.08,.38,'#e0f2fe');
    box(stat,.42,.1,.15,.22,.12,.14,'#facc15');
    setCullBounds(root,0,.3,0,1.1);
  }else{
    setCullBounds(root,0,.5,0,1.2);
  }
  if(stat.children.length)compileStaticMeshes(stat,mesh=>!!mesh.userData.vehicleGlass);
  root.userData.anim=anim;
  root.userData.kind=sc.kind;
  return root;
}
// Mirror the live chain on either table without rebuilding geometry every frame.
function updateDominoTable(frame,now){
  const board=typeof MINIGAME_ENGINE==='undefined'?null:MINIGAME_ENGINE.active?.board;
  const idle=state.rdSceneObjects.get('domino_capicua')?.userData.idleTiles;
  if(idle)idle.visible=board?.x!==10;
  if(!board||board.invited){
    if(state.dominoTiles)state.dominoTiles.visible=false;
    return;
  }
  if(!state.dominoTiles){
    const group=state.dominoTiles=new THREE.Group();
    // 28 fichas y, como máximo, 12 puntos y una raya por ficha.
    const backs=new THREE.InstancedMesh(boxGeometry,material('#fff4cf'),28);
    const marks=new THREE.InstancedMesh(boxGeometry,material('#15242b'),28*13);
    backs.frustumCulled=marks.frustumCulled=false;
    group.add(backs,marks);
    group.userData.transform=new THREE.Matrix4();
    state.worldGroup.add(group);
  }
  const tiles=state.dominoTiles;
  tiles.visible=true;
  tiles.position.set(board.x,groundYForPosition(frame,board.x,board.z)+.805,board.z);
  if(tiles.userData.board!==board){
    tiles.userData.board=board;
    tiles.userData.start=now;
  }else if(tiles.userData.settled)return;
  const lift=Math.max(0,1-(now-tiles.userData.start)/430);
  tiles.userData.settled=lift===0;
  const [backs,marks]=tiles.children,matrix=tiles.userData.transform;
  backs.count=board.chain.length;
  marks.count=0;
  board.chain.forEach((tile,i)=>{
    const x=(i%7-3)*.135,z=(Math.floor(i/7)-1.5)*.09;
    const y=tile===board.last?lift*lift*.22:0;
    backs.setMatrixAt(i,matrix.makeScale(.125,.023,.066).setPosition(x,y,z));
    marks.setMatrixAt(marks.count++,matrix.makeScale(.002,.002,.06).setPosition(x,y+.012,z));
    tile.forEach((value,half)=>{
      for(const dot of DOMINO.dots[value]){
        const dx=(half-.5)*.062+((dot-1)%3-1)*.016;
        const dz=(Math.floor((dot-1)/3)-1)*.016;
        marks.setMatrixAt(marks.count++,matrix.makeScale(.009,.002,.009).setPosition(x+dx,y+.012,z+dz));
      }
    });
  });
  backs.instanceMatrix.needsUpdate=marks.instanceMatrix.needsUpdate=true;
}
function updateRdScenes(frame,now){
  const seen=new Set();
  const t=now*.001;
  for(const sc of frame.upperFloor?[]:(frame.rdScenes||[])){
    const x=Number(sc.x),z=Number(sc.z);
    if(!sc.id||!Number.isFinite(x)||!Number.isFinite(z)||
       !source.isPilotPoint(x,z)||Math.hypot(x-frame.player.x,z-frame.player.z)>65)continue;
    seen.add(sc.id);
    let group=state.rdSceneObjects.get(sc.id);
    if(!group){
      group=buildRdSceneGroup(sc);
      state.rdSceneObjects.set(sc.id,group);
      state.worldGroup.add(group);
    }
    const hv=group.userData.hoverVehicle;
    if(hv){
      const dims=group.userData.vehicleDims||{w:1.9,l:4.5};
      const angle=Number.isFinite(sc.yaw)?sc.yaw:0;
      hv.x=x;hv.z=z;hv.v=Number(sc.v)||0;hv.trafficYaw=angle;
      hv.st='drive';hv.on=true;
      const pose=terrainVehiclePose(x,z,dims.w,dims.l,angle);
      const padY=openAirPadHeightAt(x,z);
      if(padY!==null&&padY+.04>pose.height)pose.height=padY+.04;
      const motion=vehicleHoverMotion(hv);
      const offset=motion.bob-(group.userData.restOffset||0)*(1-motion.lift);
      group.position.set(x,pose.height+offset,z);
      group.rotation.set(pose.pitch+motion.pitch,angle,pose.roll+motion.roll,'YXZ');
      const shade=group.userData.hoverShadow;
      if(shade){
        shade.quaternion.copy(group.quaternion).invert();
        shade.position.set(0,.025-offset,0).applyQuaternion(shade.quaternion);
        hoverGroundRotation.set(pose.pitch,angle,pose.roll,'YXZ');
        shade.quaternion.multiply(hoverGroundQuaternion.setFromEuler(hoverGroundRotation)).multiply(flatShadowRotation);
        const spread=1.38+motion.lift*.25+motion.bob*.55;
        shade.scale.set(dims.w*spread,dims.l*spread,1);
      }
    }else{
      group.position.set(x,groundYForPosition(frame,x,z)-(group.userData.restOffset||0),z);
      if(Number.isFinite(sc.yaw))group.rotation.y=sc.yaw;
    }
    const a=group.userData.anim;
    if(a){
      if(a.spark){
        a.spark.visible=((now+sc.x*17)%1600)<220;
        a.spark.rotation.z=Math.sin(t*18)*.6;
      }
      if(a.kite){
        a.kite.position.x=1.15+Math.sin(t*1.6+x)*.45;
        a.kite.position.y=7.2+Math.sin(t*2.3+z)*.35;
        a.kite.rotation.z=Math.sin(t*1.9)*.18;
        a.tail1.rotation.z=Math.sin(t*5.5)*.32;
        a.tail2.rotation.z=Math.cos(t*6.2)*.38;
      }
      if(a.puffs){
        const smoking=!sc.repaired;
        for(let i=0;i<a.puffs.length;i++){
          a.puffs[i].visible=smoking;
          if(!smoking)continue;
          const p=(t*.55+i/a.puffs.length)%1;
          a.puffs[i].position.set(Math.sin(t*2+i)*.14,1.05+p*1.45,1.35+Math.cos(t*1.7+i)*.12);
          a.puffs[i].scale.setScalar(.22*Math.sin(Math.PI*p)+.04);
        }
      }
      if(a.fish){
        a.fish[0].position.x=-.24+Math.sin(t*4)*.04;
        a.fish[1].position.x=.24-Math.sin(t*4)*.04;
      }
    }
  }
  for(const [id,group] of state.rdSceneObjects){
    if(seen.has(id))continue;
    releaseCompiledMeshes(group);
    state.worldGroup.remove(group);
    state.rdSceneObjects.delete(id);
  }
}
function setRgb(color,rgb){color.setRGB(rgb[0],rgb[1],rgb[2],THREE.SRGBColorSpace)}
function updateStreetWater(frame,now,delta){
  const water=state.streetWater??={wet:0,depth:0};
  advanceStreetWater(water,frame.rain,delta);
  if(state.groundShader){
    state.groundShader.uniforms.uRoadWet.value=water.wet;
    state.groundShader.uniforms.uRainTime.value=now*.001;
  }
  if(water.depth>.005&&!water.material){
    water.material=createStreetWater(THREE,state.world,state.world.bounds);
  }
  if(!water.material)return;
  const mat=water.material;
  mat.uniforms.depth.value=water.depth;
  mat.uniforms.seconds.value=now*.001;
  mat.uniforms.day.value=state.groundShader?.uniforms.uPilotDaylight.value??1;
  for(const tile of state.terrainTiles.values()){
    const show=!frame.insideRoom&&water.depth>.005&&Math.hypot(tile.position.x-frame.player.x,tile.position.z-frame.player.z)<72;
    if(show&&!tile.streetWater){
      tile.streetWater=new THREE.Mesh(tile.geometry,mat);
      tile.streetWater.name='street-water';
      tile.add(tile.streetWater);
    }
    if(tile.streetWater)tile.streetWater.visible=show;
  }
}
function updateRain(frame,now){
  const intensity=frame.insideRoom?0:frame.rain;
  if(!(intensity>.005)){if(state.rain)state.rain.visible=false;return}
  if(!state.rain){
    const geometry=new THREE.BufferGeometry();
    const positions=new Float32Array(900*6);
    for(let i=0;i<positions.length;i+=6){
      const x=Math.random()*34-17,z=Math.random()*34-17,y=Math.random()*15;
      positions.set([x,y,z,x+.07,y-.64,z+.03],i);
    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
    const rainMaterial=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{seconds:{value:0}},
      vertexShader:`uniform float seconds;
        void main(){
          vec3 p=position;
          float tail=mod(float(gl_VertexID),2.0);
          p.y=mod(p.y+tail*.64-seconds*13.,15.)-tail*.64-2.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:'void main(){gl_FragColor=vec4(.68,.82,.96,.46);}'
    });
    state.rain=new THREE.LineSegments(geometry,rainMaterial);
    state.rain.frustumCulled=false;
    state.worldGroup.add(state.rain);
  }
  const rain=state.rain;
  rain.visible=true;
  rain.position.set(frame.player.x,terrainHeightAt(frame.player.x,frame.player.z),frame.player.z);
  rain.material.uniforms.seconds.value=now*.001;
  rain.geometry.setDrawRange(0,2*Math.ceil((state.mobileBudget?.rainDropLimit??900)*intensity));
}

function updateLighting(frame,now){
  const lightingFrame=state.protagonistLightingOverride==='live'?frame:{
    ...frame,hour:state.protagonistLightingOverride==='day'?12:0
  };
  const target=computeAtmosphereState(lightingFrame.hour,{
    insideRoom:!!lightingFrame.upperFloor||insideGroundFloorStructure(lightingFrame),
    blackout:!!lightingFrame.blackout
  });
  if(!target.insideRoom){
    target.fogFar=Math.min(target.fogFar,142+target.daylight*13,state.top?Infinity:(state.trafficRange??155)+14);
    target.fogNear=Math.min(Math.max(65,target.fogNear),target.fogFar*.52);
  }
  const dt=Math.min(.1,Math.max(0,(now-(state.lastLightTime??now))/1000));
  state.lastLightTime=now;
  const alpha=1-Math.exp(-4*dt),prev=state.lightState||target;
  const atmo={...target};
  for(const key of ['keyIntensity','fillIntensity','hemiIntensity','exposure','cityLightsFactor','fogNear','fogFar'])
    atmo[key]=prev[key]+(target[key]-prev[key])*alpha;
  for(const key of ['keyColor','fillColor','hemiSky','hemiGround'])
    atmo[key]=target[key].map((value,i)=>prev[key][i]+(value-prev[key][i])*alpha);
  state.lightState=atmo;
  const powered=frame.roomPowered?1:0;
  state.fixturePower=(state.fixturePower??powered)*(1-alpha)+powered*alpha;
  state.indoorLight=(state.indoorLight||0)*(1-alpha)+(target.insideRoom?powered:0)*alpha;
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
  if(state.skyDome&&state.skyDome.material&&state.skyDome.material.uniforms&&state.skyDome.material.uniforms.uRain){
    state.skyDome.material.uniforms.uRain.value=typeof RAIN==='number'?Math.max(0,Math.min(1,RAIN)):0;
  }
  const lampSectorPowered=lamp=>{
    if(atmo.blackout)return false;
    if(typeof sectorOf==='function'&&typeof sectorPower==='function'){
      const lx=lamp.x??(lamp.halo?.position?.x);
      const lz=lamp.z??(lamp.halo?.position?.z);
      if(Number.isFinite(lx)&&Number.isFinite(lz)){
        if(!lamp._sectorId)lamp._sectorId=sectorOf(lx,lz);
        return !!sectorPower(lamp._sectorId);
      }
    }
    return true;
  };
  if(state.streetLamps.length){
    const lampsActive=lightsOn>.005;
    if(typeof streetLampBulbMaterial!=='undefined'){
      streetLampBulbMaterial.emissiveIntensity=lightsOn*3.8;
      lampHaloMaterial.opacity=lightsOn*1.15;
    }
    if(lampsActive){
      const seconds=now*.001;
      for(let i=0;i<state.streetLamps.length;i++){
        const lamp=state.streetLamps[i];
        const powered=lampSectorPowered(lamp);
        lamp._powered=powered;
        if(!powered){
          lamp.flicker=0;
          lamp.halo.visible=false;
          if(lamp.bulb)lamp.bulb.visible=false;
          if(!lamp.shared){
            lamp.bulb.material.emissiveIntensity=0;
            lamp.halo.material.opacity=0;
          }
          continue;
        }
        if(lamp.bulb)lamp.bulb.visible=true;
        if(lamp.shared){
          lamp.flicker=1;
          lamp.halo.visible=true;
        }else{
          lamp.flicker=computeStreetLampFlicker(lamp.wear,lamp.phase,seconds);
          lamp.bulb.material.emissiveIntensity=lightsOn*3.8*lamp.flicker;
          lamp.halo.material.opacity=lightsOn*1.15*lamp.flicker;
          lamp.halo.visible=lamp.halo.material.opacity>.005;
        }
      }
      state.streetLampsLit=true;
    }else if(state.streetLampsLit!==false){
      for(let i=0;i<state.streetLamps.length;i++){
        const lamp=state.streetLamps[i];
        lamp._powered=false;
        lamp.flicker=1;
        lamp.halo.visible=false;
        if(lamp.bulb)lamp.bulb.visible=true;
        if(!lamp.shared){
          lamp.bulb.material.emissiveIntensity=0;
          lamp.halo.material.opacity=0;
        }
      }
      state.streetLampsLit=false;
    }
  }
  const seconds=now*.001;
  const fixtureFlicker=computeLedPulse('fluorescent',.4,seconds);
  buildingWindowLitMaterial.emissiveIntensity=lightsOn*2.2;
  ledDiffuserMaterial.emissiveIntensity=(.04+1.66*state.fixturePower)*fixtureFlicker;
  const rainAmt=typeof RAIN==='number'?Math.max(0,Math.min(1,RAIN)):0;
  const headGlow=Math.max(atmo.night,rainAmt*.72);
  vehicleHeadlampMaterial.opacity=headGlow*.92;
  vehicleTaillampMaterial.opacity=headGlow*.72;
  vehicleHeadlampMaterial.visible=vehicleTaillampMaterial.visible=headGlow>.005;
  for(const mat of Object.values(trafficSignalMaterials))
    mat.emissiveIntensity=atmo.blackout?.22:1+atmo.night*.55;
  updateMicroLeds(state.outdoorLeds,seconds,lightsOn,atmo.blackout,1);
  updateMicroLeds(state.interiorLeds,seconds,lightsOn,atmo.blackout,state.fixturePower);

  setRgb(state.scene.fog.color,atmo.horizonColor);
  state.scene.fog.far=atmo.fogFar;
  state.scene.fog.near=atmo.fogNear;
  state.renderer.setClearColor(state.scene.fog.color);

  if(state.skyDome){
    const u=state.skyDome.uniforms;
    state.skyDome.mesh.visible=!frame.upperFloor;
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
    const ocean=state.backdrop.ocean;
    ocean.uSeaDay.value=atmo.daylight;
    ocean.uSeaSun.value.fromArray(atmo.sunDir).normalize();
    ocean.uSeaSky.value.copy(state.scene.fog.color);
    bm.beacon.opacity=lightsOn*.82;
  }
  if(state.groundShader){
    state.groundShader.uniforms.uPilotDaylight.value=atmo.daylight;
    state.groundShader.uniforms.uPilotNight.value=lightsOn;
  }
  return atmo;
}
function updatePlayerFlashlight(frame,atmo){
  const gS=typeof window!=='undefined'?window.S:null;
  const active=!!(gS&&gS.flashlightOn&&Array.isArray(gS.inv)&&gS.inv.includes('linterna')&&(gS.flashlightBat===undefined||gS.flashlightBat>0));
  if(!state.flashlightSpot&&active&&state.scene){
    const spot=new THREE.SpotLight('#fff8e7',0,22,Math.PI/4.2,0.48,1.25);
    const target=new THREE.Object3D();
    const fill=new THREE.PointLight('#fff4d6',0,6.5,1.6);
    state.scene.add(spot);
    state.scene.add(target);
    state.scene.add(fill);
    spot.target=target;
    state.flashlightSpot=spot;
    state.flashlightTarget=target;
    state.flashlightFill=fill;
  }
  if(!state.flashlightSpot)return;
  if(!active){
    state.flashlightSpot.intensity=0;
    state.flashlightFill.intensity=0;
    return;
  }
  const px=Number(frame?.player?.x)||0,pz=Number(frame?.player?.z)||0;
  const indoor=!!(frame.upperFloor||insideGroundFloorStructure(frame));
  const baseY=indoor?(state.roomGroundY||0):(typeof groundHeightAt==='function'?groundHeightAt(px,pz):0);
  const plObj=typeof window!=='undefined'?window.pl:null;
  let dirX=0,dirZ=1;
  if(Number.isFinite(frame?.player?.angle)){
    dirX=Math.sin(frame.player.angle);dirZ=Math.cos(frame.player.angle);
  }else if(plObj){
    const fm=plObj.fm||'s';
    if(fm==='n'){dirX=0;dirZ=-1;}
    else if(fm==='s'){dirX=0;dirZ=1;}
    else{dirX=plObj.fx<0?-1:1;dirZ=0;}
  }
  state.flashlightSpot.position.set(px+dirX*0.25,baseY+1.38,pz+dirZ*0.25);
  state.flashlightTarget.position.set(px+dirX*9.5,baseY+0.45,pz+dirZ*9.5);
  state.flashlightTarget.updateMatrixWorld();
  state.flashlightFill.position.set(px+dirX*0.8,baseY+1.3,pz+dirZ*0.8);
  const darkBoost=indoor?(state.fixturePower<.05?1.25:0.45):(atmo.blackout?1.35:Math.max(0.35,atmo.night*1.25));
  state.flashlightSpot.intensity=13.5*darkBoost;
  state.flashlightFill.intensity=2.4*darkBoost;
}
function updateLocalLights(frame,atmo,now){
  updatePlayerFlashlight(frame,atmo);
  const lightsOn=atmo.cityLightsFactor;
  if(frame.upperFloor||insideGroundFloorStructure(frame)){
    const commercial=frame.interiorBuilding?.int?.category==='comercial';
    for(const [i,light] of state.localLights.entries()){
      const fixture=state.roomFixtures?.[i];
      if(!fixture||state.fixturePower<.001){light.intensity=0;continue}
      light.position.set(fixture.x,state.roomGroundY+2.38,fixture.z);
      light.color.set(commercial?'#fff5e8':'#ffdfb4');
      light.distance=8;
      light.intensity=(commercial?5.8:4.5)*state.fixturePower;
    }
    return;
  }
  const topCount=state.localLights.length;
  const topDist=state._localLightDist||(state._localLightDist=new Float64Array(topCount));
  const topSlots=state._localLightSlots||(state._localLightSlots=Array.from({length:topCount},()=>({
    x:0,y:0,z:0,color:'#ffc987',intensity:0,distance:0,dayFactor:0
  })));
  let found=0;
  const px=frame.player.x,pz=frame.player.z;
  const consider=(x,y,z,color,intensity,distance,dayFactor)=>{
    if(lightsOn<.02&&dayFactor===0)return;
    const dx=x-px,dz=z-pz;
    const d2=dx*dx+dz*dz;
    if(d2>distance*distance)return;
    let insertAt=found;
    if(found<topCount){
      found++;
    }else if(d2>=topDist[topCount-1]){
      return;
    }else{
      insertAt=topCount-1;
    }
    while(insertAt>0&&d2<topDist[insertAt-1]){
      topDist[insertAt]=topDist[insertAt-1];
      const dst=topSlots[insertAt],src=topSlots[insertAt-1];
      dst.x=src.x;dst.y=src.y;dst.z=src.z;dst.color=src.color;
      dst.intensity=src.intensity;dst.distance=src.distance;dst.dayFactor=src.dayFactor;
      insertAt--;
    }
    topDist[insertAt]=d2;
    const slot=topSlots[insertAt];
    slot.x=x;slot.y=y;slot.z=z;slot.color=color;
    slot.intensity=intensity;slot.distance=distance;slot.dayFactor=dayFactor;
  };
  if(state.visibleInteriorBuilding){
    const building=state.visibleInteriorBuilding;
    consider(building.x,state.roomGroundY+2.4,building.z,
      atmo.blackout?'#94a3b8':'#ffdfad',atmo.blackout?.55:2.1,13,1);
  }
  if(lightsOn>=.02)for(let i=0;i<state.streetLamps.length;i++){
    const lamp=state.streetLamps[i];
    if(lamp._powered===false)continue;
    consider(lamp.x,lamp.y,lamp.z,lamp.color,lamp.intensity*lamp.flicker,lamp.distance,0);
  }
  for(let i=0;i<state.uboxLights.length;i++){
    const l=state.uboxLights[i];
    consider(l.x,l.y,l.z,l.color,l.intensity,l.distance,.35);
  }
  if(lightsOn>=.02)for(let i=0;i<state.parkLights.length;i++){
    const l=state.parkLights[i];
    if(!isWorldPointPowered(l.x,l.z,atmo.blackout))continue;
    consider(l.x,l.y,l.z,l.color,l.intensity*(.9+.1*Math.sin(now*.0018+l.phase)),l.distance,0);
  }
  if(state.ledLights)for(let i=0;i<state.ledLights.length;i++){
    const l=state.ledLights[i];
    if(l.intensity>.02)consider(l.x,l.y,l.z,l.color,l.intensity,l.distance,l.dayFactor||0);
  }
  if(!atmo.blackout)for(let i=0;i<state.stationLights.length;i++){
    const l=state.stationLights[i];
    if(!isWorldPointPowered(l.x,l.z,atmo.blackout))continue;
    consider(l.x,l.y,l.z,l.color,l.intensity,l.distance,l.dayFactor||0);
  }
  if(!atmo.blackout){
    for(let i=0;i<state.trafficHeads.length;i++){
      const head=state.trafficHeads[i];
      if(!isWorldPointPowered(head.light.x,head.light.z,atmo.blackout))continue;
      const phase=source.trafficPhase(head.light),bulb=head.bulbs[phase];
      if(bulb)consider(bulb.x,bulb.y,bulb.z,bulb.color,1.9,7.5,.28);
    }
  }
  if(lightsOn>=.02)for(let i=0;i<state.buildingWindowSources.length;i++){
    const bw=state.buildingWindowSources[i];
    if(bw&&!isWorldPointPowered(bw.x,bw.z,atmo.blackout))continue;
    const w=state.buildingWindowSources[i];
    consider(w.x,w.y,w.z,w.color,2.2,10,0);
  }
  if(atmo.night>.08){
    const dayFactor=atmo.blackout?.7:0;
    for(let i=0;i<frame.vehicles.length;i++){
      const vehicle=frame.vehicles[i];
      if(vehicle.down||vehicle.out)continue;
      const x=Number(vehicle.x),z=Number(vehicle.z);
      if(!Number.isFinite(x)||!Number.isFinite(z))continue;
      const dx=x-px,dz=z-pz;
      if(dx*dx+dz*dz>484)continue;
      const width=Math.max(.1,Number(vehicle.wd)||1.7);
      const length=Math.max(.1,Number(vehicle.len)||3.8);
      const direction=vehicle.dir<0?-1:1;
      const angle=vehicle===frame.ridingVehicle&&Number.isFinite(frame.vehicleHeading)
        ?frame.vehicleHeading
        :Number.isFinite(vehicle.trafficYaw)?vehicle.trafficYaw:(vehicle.ax||'x')==='x'?direction*Math.PI/2:direction<0?Math.PI:0;
      const board=vehicle.t==='moto'||vehicle.t==='bici';
      const front=board?.55:length/2+.35;
      const groundY=terrainHeightAt(x,z)+(board?1.49:.85);
      const cosA=Math.cos(angle),sinA=Math.sin(angle);
      if(board){
        consider(x+sinA*front,groundY,z+cosA*front,'#fff0bd',2.6,17,dayFactor);
      }else{
        const halfW=width*.32;
        consider(x-cosA*halfW+sinA*front,groundY,z+sinA*halfW+cosA*front,'#fff0bd',2.6,17,dayFactor);
        consider(x+cosA*halfW+sinA*front,groundY,z-sinA*halfW+cosA*front,'#fff0bd',2.6,17,dayFactor);
      }
    }
  }
  for(let i=0;i<topCount;i++){
    const light=state.localLights[i];
    if(i>=found){
      light.intensity=0;
      continue;
    }
    const s=topSlots[i];
    light.position.set(s.x,s.y,s.z);
    light.color.set(s.color);
    light.distance=s.distance;
    light.intensity=s.intensity*(s.dayFactor+(1-s.dayFactor)*lightsOn);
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
let combatCamDistance=2.85;
function applyCombatCameraIfActive(frame,delta){
  const sf=typeof window!=='undefined'&&window.STREET_FIGHT_ENGINE;
  if(!sf||!sf.isActive||!sf.isActive())return false;
  const ctx=sf.getCameraContext&&sf.getCameraContext();
  if(!ctx||!ctx.playerPos||!ctx.enemyPos)return false;
  const camera=state.camera;
  const insideRoom=!!frame.upperFloor||insideGroundFloorStructure(frame);
  const groundY=insideRoom?state.roomGroundY:groundYForPosition(frame,ctx.playerPos.x,ctx.playerPos.z);
  const resolved=resolveCombatCamera({
    playerPos:ctx.playerPos,
    enemyPos:ctx.enemyPos,
    groundY,
    side:ctx.side||1,
    currentDistance:combatCamDistance,
    delta,
    insideRoom,
    room:frame.upperFloor?state.roomFloorInfo:null,
    obstacles:insideRoom?state.interiorWallColliders:state.buildingColliders,
    smartBlock:state.smartLock
  });
  combatCamDistance=resolved.effectiveDistance;
  state.cameraBlocked=resolved.blocked;
  const safePos=insideRoom?resolved.position:positionCameraAboveTerrain(resolved.position,resolved.lookAt,delta);
  const blend=1-Math.exp(-8*Math.max(0.001,Math.min(0.1,delta||0.016)));
  camera.position.lerp(new THREE.Vector3(safePos.x,safePos.y,safePos.z),blend);
  if(Math.abs(camera.fov-resolved.fov)>.05){
    camera.fov+=(resolved.fov-camera.fov)*blend;
    camera.updateProjectionMatrix();
  }
  camera.up.set(0,1,0);
  camera.lookAt(resolved.lookAt.x,resolved.lookAt.y,resolved.lookAt.z);
  return true;
}

function applyCinematicCameraIfActive(frame,delta){
  const cine=typeof window!=='undefined'?window.CINEMATICS:null;
  if(!cine||!cine.isActive||!cine.isActive())return false;
  const active=cine.getActive&&cine.getActive();
  const elapsed=active?(Date.now()-active.beatStartedAt)/1000:0;
  const pose=cine.getCameraPose&&cine.getCameraPose(elapsed);
  if(!pose||!pose.position||!pose.lookAt)return false;
  const camera=state.camera;
  const insideRoom=!!frame.upperFloor||insideGroundFloorStructure(frame);
  const groundY=insideRoom?state.roomGroundY:groundYForPosition(frame,pose.lookAt.x,pose.lookAt.z);
  const lookAt={x:pose.lookAt.x,y:groundY+pose.lookAt.y,z:pose.lookAt.z};
  let desired={x:pose.position.x,y:groundY+pose.position.y,z:pose.position.z};
  if(insideRoom){
    // En interiores, acercar la cámara y limitar al recinto para no atravesar paredes ni techos
    const dx=desired.x-lookAt.x,dy=desired.y-lookAt.y,dz=desired.z-lookAt.z;
    const dist=Math.hypot(dx,dy,dz)||1;
    const maxIndoor=2.9;
    if(dist>maxIndoor){
      const k=maxIndoor/dist;
      desired={x:lookAt.x+dx*k,y:Math.min(groundY+2.3,lookAt.y+dy*k),z:lookAt.z+dz*k};
    }
    const roomBox=frame.upperFloor?state.roomFloorInfo:(frame.interiorBuilding?{cx:frame.interiorBuilding.x,cz:frame.interiorBuilding.z,w:frame.interiorBuilding.w,d:frame.interiorBuilding.d,groundY,ceilingY:groundY+2.45}:null);
    if(roomBox&&typeof clampSegmentToRoom==='function'){
      const tLim=clampSegmentToRoom(lookAt,desired,roomBox,0.35);
      desired={x:lookAt.x+(desired.x-lookAt.x)*tLim,y:lookAt.y+(desired.y-lookAt.y)*tLim,z:lookAt.z+(desired.z-lookAt.z)*tLim};
    }
  }
  const safePos=insideRoom?desired:positionCameraAboveTerrain(desired,lookAt,delta);
  const blend=1-Math.exp(-4.5*Math.max(0.001,Math.min(0.1,delta||0.016)));
  camera.position.lerp(new THREE.Vector3(safePos.x,safePos.y,safePos.z),blend);
  if(Number.isFinite(pose.fov)&&Math.abs(camera.fov-pose.fov)>.05){
    camera.fov+=(pose.fov-camera.fov)*blend;
    camera.updateProjectionMatrix();
  }
  camera.up.set(0,1,0);
  camera.lookAt(lookAt.x,lookAt.y,lookAt.z);
  return true;
}

function updateCamera(player,delta,frame){
  if(applyCombatCameraIfActive(frame,delta))return;
  const {x,z}=player;
  const groundY=groundYForPosition(frame,x,z);
  if(state.top){
    terrainCameraLift=0;
    state.camera.position.set(x,groundY+55,z+1);
    state.camera.up.set(0,0,-1);
    state.camera.lookAt(x,groundY+1,z);
    return;
  }
  const groundOffset=groundY-terrainHeightAt(x,z);
  const position={x,y:terrainHeightAt(x,z+5.8)+4.8+groundOffset,z:z+5.8};
  const target={x,y:terrainHeightAt(x,z-8)+1.35+groundOffset,z:z-8};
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
const _gpsProjVec=new THREE.Vector3();
function updateExploreHud(frame,now){
  exploreHud.style.display='none';
  const navHud=typeof window!=='undefined'?window.NAV_HUD:null;
  const target=state.active&&navHud
    ?(typeof navHud.getSharedGpsState==='function'
      ?navHud.getSharedGpsState({noAutoClear:true,now})
      :typeof navHud.resolveGpsTarget==='function'?navHud.resolveGpsTarget({noAutoClear:true}):null)
    :null;

  const cineOn=!!(typeof window!=='undefined'&&window.CINEMATICS&&window.CINEMATICS.isActive&&window.CINEMATICS.isActive());
  const uiTalking=!!(typeof document!=='undefined'&&document.body&&(document.body.classList.contains('dock-open')||document.body.classList.contains('dlg-open')));
  if(!target||!state.active||cineOn||uiTalking){
    if(state.exploreMarker)state.exploreMarker.visible=false;
    if(state.gpsRouteLine)state.gpsRouteLine.visible=false;
    if(state.gpsEdge3d)state.gpsEdge3d.style.display='none';
    return;
  }

  const tx=Number.isFinite(target.navX)?target.navX:target.x;
  const tz=Number.isFinite(target.navZ)?target.navZ:target.z;
  const col=target.color||'#38bdf8';
  const tSec=(now||0)*.001;
  const insideRoom=!!frame?.upperFloor;
  const baseY=insideRoom?state.roomGroundY:groundYForPosition(frame,tx,tz);

  // 1. Baliza tridimensional visible y sincronizada con NAV_HUD
  if(state.exploreMarker){
    const m=state.exploreMarker;
    const ud=m.userData||{};
    m.visible=true;
    m.position.set(tx,baseY,tz);
    if(ud.lastColor!==col){
      ud.lastColor=col;
      if(ud.ringMat)ud.ringMat.color.set(col);
      if(ud.areaMat)ud.areaMat.color.set(col);
      if(ud.beamMat)ud.beamMat.color.set(col);
      if(ud.diamondMat)ud.diamondMat.color.set(col);
    }
    const pulse=1+.18*Math.sin(tSec*5.2);
    if(ud.ring)ud.ring.scale.set(pulse,pulse,1);
    if(ud.area)ud.area.scale.set(pulse,pulse,1);
    if(ud.diamond){
      ud.diamond.position.y=2.55+.28*Math.sin(tSec*4.2);
      ud.diamond.rotation.y=tSec*1.9;
    }
    if(ud.beam)ud.beam.visible=!insideRoom;
  }

  // 2. Trazado 3D de ruta sobre calles y aceras (WSD waypoints)
  if(state.gpsRouteLine){
    const wps=Array.isArray(target.waypoints)?target.waypoints:[];
    if(!insideRoom&&wps.length>=2){
      const sig=`${col}:${wps.length}:${Math.round(wps[0].x)},${Math.round(wps[0].z)}:${Math.round(wps[wps.length-1].x)},${Math.round(wps[wps.length-1].z)}`;
      if(state.gpsRouteSig!==sig){
        state.gpsRouteSig=sig;
        const pts=new Float32Array(wps.length*3);
        for(let i=0;i<wps.length;i++){
          const wy=groundYForPosition(frame,wps[i].x,wps[i].z)+.16;
          pts[i*3]=wps[i].x;pts[i*3+1]=wy;pts[i*3+2]=wps[i].z;
        }
        state.gpsRouteLine.geometry.setAttribute('position',new THREE.BufferAttribute(pts,3));
        state.gpsRouteLine.geometry.computeBoundingSphere();
        state.gpsRouteLine.material.color.set(col);
      }
      state.gpsRouteLine.visible=true;
    }else{
      state.gpsRouteLine.visible=false;
    }
  }

  // 3. Etiqueta flotante o flecha direccional fuera del campo visual
  if(state.gpsEdge3d&&state.camera){
    const el=state.gpsEdge3d;
    _gpsProjVec.set(tx,baseY+3.3,tz).project(state.camera);
    const w=window.innerWidth||800,h=window.innerHeight||600;
    const behind=_gpsProjVec.z>1;
    let sx=(_gpsProjVec.x*.5+.5)*w;
    let sy=(-_gpsProjVec.y*.5+.5)*h;
    if(behind){sx=w-sx;sy=h-sy}
    const onScreen=!behind&&sx>=36&&sx<=w-36&&sy>=68&&sy<=h-76;
    const dist=Number.isFinite(target.routeDist)?target.routeDist:Math.round(Math.hypot(tx-(frame?.player?.x||0),tz-(frame?.player?.z||0)));
    const floorTag=target.floorRelation==='up'?' ↑':(target.floorRelation==='down'?' ↓':(target.floorRelation==='enter'?' 🚪':''));
    const blipTag=target.blipLetter?`[${target.blipLetter}] `:'';
    const progTag=(Number.isFinite(target.total)&&target.total>1)?` (${Math.min(target.total,target.progress||0)}/${target.total})`:'';
    const shortLabel=String(target.nextAction||target.label||'Destino').slice(0,26);
    if(onScreen){
      el.style.left=`${Math.round(sx)}px`;
      el.style.top=`${Math.round(sy)}px`;
      el.textContent=`${target.icon||'📍'} ${blipTag}${shortLabel}${progTag} · ${dist}m${floorTag}`;
    }else{
      const dx=sx-w/2,dy=sy-h/2;
      const ang=Math.atan2(dy,dx);
      const padX=76,padTop=82,padBot=94;
      const cos=Math.cos(ang),sin=Math.sin(ang);
      const tX=Math.abs(cos)>1e-4?(w/2-padX)/Math.abs(cos):1e9;
      const tY=sin<-1e-4?(h/2-padTop)/Math.abs(sin):(sin>1e-4?(h/2-padBot)/Math.abs(sin):1e9);
      const tEdge=Math.min(tX,tY);
      const ex=Math.max(padX,Math.min(w-padX,w/2+cos*tEdge));
      const ey=Math.max(padTop,Math.min(h-padBot,h/2+sin*tEdge));
      const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
      const arrow=arrows[(Math.round(ang/(Math.PI/4))+8)%8];
      el.style.left=`${Math.round(ex)}px`;
      el.style.top=`${Math.round(ey)}px`;
      el.textContent=`${arrow} ${target.icon||'📍'} ${blipTag}${shortLabel}${progTag} · ${dist}m${floorTag}`;
    }
    el.style.borderColor=col;
    el.style.display='block';
  }
}

state.resetSession=()=>{
  state.exploreTargetId='';
  state.gpsRouteSig='';
  if(state.exploreMarker)state.exploreMarker.visible=false;
  if(state.gpsRouteLine)state.gpsRouteLine.visible=false;
  if(state.gpsEdge3d)state.gpsEdge3d.style.display='none';
  state.lastSync=0;
  state.groundRevision=-1;
};
state.rebuildWorld=()=>{
  state.gpsRouteSig='';
  state.lastSync=0;
  state.groundRevision=-1;
};

function updateCameraBar(){
  if(!state.active){
    cameraHelp.style.display='none';
    cameraStick.style.display='none';
    resetCameraStick();
    return;
  }
  cameraHelp.style.display=state.debugUi.cameraControls?'flex':'none';
  const showCameraStick=state.debugUi.lookStick&&state.orbitCamera&&!state.legacyInterior&&hasTouchInput();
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
    ?'Arrastra · Zoom máximo para primera persona · Clic, toque o E para usar'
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

function setOrbitCamera(enabled,player=null,insideRoom=null){
  if(!state.active)return false;
  const frame=source.frame();
  player=player||frame.player;
  insideRoom=insideRoom===null?!!frame.upperFloor:!!insideRoom;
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
      :groundYForPosition(frame,player.x,player.z)+preset.targetY;
    orbitTarget.set(player.x,targetY,player.z);
    orbitDistance=insideRoom?preset.indoorDistance:preset.distance;
    orbitPitch=insideRoom?preset.indoorPitch:preset.pitch;
    effectiveOrbitDistance=orbitDistance;
    recenterTargetYaw=null;
    lastInsideRoom=!!insideRoom;
  }else{
    state.top=state.orbitFromTop;
    state.firstPerson=false;
    syncAim();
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
state.setTopCamera=enabled=>{
  const on=!!enabled;
  state.top=on;
  if(on&&state.orbitCamera)setOrbitCamera(false);
  updateCameraBar();
  return state.top;
};
state.getCameraSettings=()=>({
  mode:state.top?'top':state.orbitCamera?'orbit':'classic',
  presetIndex:state.cameraPresetIndex,
  presetLabel:getPreset(state.cameraPresetIndex).label,
  smartLock:!!state.smartLock,
  lookStick:!!state.debugUi.lookStick,
  cameraControls:!!state.debugUi.cameraControls
});

function aimScore(entity){
  if(entity.id==='player:context-action')return -1;
  const point=entity.interactionPoint||entity.position||entity;
  const dx=point.x-state.camera.position.x,dz=point.z-state.camera.position.z;
  const depth=-dx*Math.sin(orbitYaw)-dz*Math.cos(orbitYaw);
  if(depth<=0)return Infinity;
  const lateral=Math.abs(dx*Math.cos(orbitYaw)-dz*Math.sin(orbitYaw));
  const height=1.55-depth*Math.tan(orbitPitch);
  const low=entity.target?.groundItemId||point.y<.35;
  const vertical=Math.abs(height-(point.y??.8));
  // Most legacy interaction points represent a whole standing object or person.
  if(lateral>.28+depth*.07||vertical>(low ? .27 : .83))return Infinity;
  return lateral/depth+vertical*.12+depth*.04;
}

function syncAim(){
  const registry=window.ISLA_CONTEXTUAL_INTERACTIONS;
  if(reticle.hidden===!!state.firstPerson)reticle.hidden=!state.firstPerson;
  if(state.firstPerson){
    registry?.setAim(aimScore);
    reticle.classList.toggle('ready',!!registry?.selected?.primaryAvailable);
  }else if(registry?.aimScore)registry.setAim(null);
}

let walkingOrbit=null;
function updateOrbitCamera(frame,delta,now){
  const wasFirstPerson=state.firstPerson;
  state.firstPerson=false;
  if(typeof applyCombatCameraIfActive==='function'&&applyCombatCameraIfActive(frame,delta))return;
  const camera=state.camera,player=frame.player,insideRoom=!!frame.upperFloor||insideGroundFloorStructure(frame);
  const preset=getPreset(state.cameraPresetIndex);

  if(insideRoom!==lastInsideRoom){
    lastInsideRoom=insideRoom;
    if(wasFirstPerson){
      orbitDistance=insideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance;
    }else{
      orbitDistance=insideRoom
        ?clamp(preset.indoorDistance,CAMERA_LIMITS.indoorMinDistance,CAMERA_LIMITS.indoorMaxDistance)
        :clamp(preset.distance,CAMERA_LIMITS.minDistance,CAMERA_LIMITS.maxDistance);
      orbitPitch=clampCameraPitch(insideRoom?preset.indoorPitch:preset.pitch,insideRoom);
    }
  }

  const driving=frame.riding&&!insideRoom&&Number.isFinite(frame.vehicleHeading);
  state.firstPerson=!!state.orbitCamera&&!frame.riding&&
    orbitDistance<=(insideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance);
  if(state.firstPerson&&!wasFirstPerson)orbitPitch=.12;
  if(!state.firstPerson&&wasFirstPerson)orbitPitch=clampCameraPitch(orbitPitch,insideRoom);
  if(driving&&!walkingOrbit){
    walkingOrbit={pitch:orbitPitch,yaw:orbitYaw};
    orbitYaw=frame.vehicleHeading+Math.PI;
    orbitPitch=.2;
    terrainCameraLift=0;
    recenterTargetYaw=null;
    state.cameraRoom=null;
  }else if(!driving&&walkingOrbit){
    if(!insideRoom){
      orbitPitch=walkingOrbit.pitch;
      orbitYaw=walkingOrbit.yaw;
    }
    walkingOrbit=null;
    recenterTargetYaw=null;
    state.cameraRoom=null;
  }
  const lookInput=state.gamepadConnected?state.gamepadLook:state.cameraStick;
  if(lookInput.x||lookInput.y){
    const rotated=applyOrbitLookInput(
      orbitYaw,orbitPitch,lookInput,delta,insideRoom
    );
    orbitYaw=rotated.yaw;
    orbitPitch=state.firstPerson
      ?clamp(orbitPitch+lookInput.y*1.6*delta,-1.4,1.5):rotated.pitch;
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
    if(state.smartLock&&driving&&!orbitDrag&&now-lastManualOrbitAt>1400){
      const blend=1-Math.exp(-5*delta);
      orbitYaw=lerpAngle(orbitYaw,travelHeadingYaw,blend);
      orbitPitch+=(.2-orbitPitch)*blend;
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

  const targetY=insideRoom?state.roomGroundY+preset.indoorTargetY
    :groundYForPosition(frame,player.x,player.z)+preset.targetY;
  if(state.firstPerson){
    const eyeY=targetY-(insideRoom?preset.indoorTargetY:preset.targetY)+1.55;
    camera.position.set(player.x,eyeY,player.z);
    camera.up.set(0,1,0);
    camera.lookAt(player.x-Math.sin(orbitYaw),eyeY-Math.tan(orbitPitch),player.z-Math.cos(orbitYaw));
    state.cameraRoom=null;
    state.cameraBlocked=false;
    return;
  }
  const ahead=driving?1.15:0;
  orbitDestination.set(player.x-Math.sin(orbitYaw)*ahead,targetY+(driving?.32:0),
    player.z-Math.cos(orbitYaw)*ahead);
  const followRate=insideRoom?12:10;
  const cameraRoom=insideRoom?frame.roomId:'';
  if(state.cameraRoom!==cameraRoom){
    orbitTarget.copy(orbitDestination);
    effectiveOrbitDistance=orbitDistance;
    state.cameraRoom=cameraRoom;
  }else{
    orbitTarget.lerp(orbitDestination,1-Math.exp(-followRate*delta));
  }

  const desiredFov=insideRoom?preset.indoorFov:preset.fov+(frame.riding?3:0);
  if(Math.abs(camera.fov-desiredFov)>.05){
    camera.fov+=(desiredFov-camera.fov)*(1-Math.exp(-6*delta));
    camera.updateProjectionMatrix();
  }

  const desiredDistance=clamp(
    orbitDistance+(driving?CAMERA_LIMITS.ridingDistanceBonus+1:0),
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
    // Ground floors use a cutaway shell. Let the camera pass the faded facade.
    room:frame.upperFloor?state.roomFloorInfo:null,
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

async function ensureProtagonistDevTools(){
  if(!isDevToolsEnabled()||!state.scene||!state.renderer)return null;
  if(state.protagonist3d&&state.protagonistStudio&&state.protagonistLab)return state.protagonistLab;
  if(state.protagonistDevPromise)return state.protagonistDevPromise;
  state.protagonistDevPromise=(async()=>{
    const [{createCartoonProtagonist,createProtagonistLab},{createProtagonistStudio}]=await Promise.all([
      import('./61-pilot-protagonist.mjs?v=5'),
      import('./61-pilot-protagonist-studio.mjs?v=3')
    ]);
    if(!state.scene||!state.renderer)return null;
    state.protagonist3d=createCartoonProtagonist(THREE);
    state.actorScale=THREE_SPATIAL_UNITS.playerHeight/state.protagonist3d.getProportions().height;
    const look=source.protagonistAppearance();
    for(const key of ['shirt','skin','hair']){
      if(/^#[a-f0-9]{6}$/i.test(look[key]))state.protagonist3d.setColor(key,look[key]);
    }
    state.shirt=look.shirt;
    state.protagonist3d.root.visible=false;
    setCullBounds(state.protagonist3d.root,0,1.7,0,2.4);
    state.scene.add(state.protagonist3d.root);
    state.protagonistStudio=createProtagonistStudio(THREE,{
      renderer:state.renderer,gameScene:state.scene,actor:state.protagonist3d
    });
    state.protagonistLab=createProtagonistLab({
      actor:state.protagonist3d,
      studio:state.protagonistStudio,
      onToggle:()=>{
        if(state.protagonistFlat2d)setProtagonistFlat2D(false);
        else setProtagonist3D(!state.protagonist3dEnabled);
      },
      onFlatMode:setProtagonistFlat2D,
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
    state.protagonistLab.setMode(state.protagonist3dEnabled);
    state.protagonistLab.setActive(state.active&&state.debugUi.protagonistLab);
    const params=new URLSearchParams(location.search);
    if(state.active&&(params.get('lab')==='1'||params.get('debug3d')==='1'))
      state.protagonistLab.setOpen(true);
    return state.protagonistLab;
  })().finally(()=>{state.protagonistDevPromise=null});
  return state.protagonistDevPromise;
}

function setProtagonist3D(enabled){
  if(enabled&&!state.protagonist3d){
    if(isDevToolsEnabled())ensureProtagonistDevTools();
    return false;
  }
  state.protagonist3dEnabled=!!enabled;
  if(!state.protagonist3dEnabled&&state.protagonistFlat2d){
    state.protagonistFlat2d=false;
    state.protagonist3d?.setFlat2DMode(false);
    state.protagonistLab?.setFlatMode(false);
  }
  if(state.protagonistLab)state.protagonistLab.setMode(state.protagonist3dEnabled);
  if(state.protagonist3d)
    state.protagonist3d.root.visible=state.active&&state.protagonist3dEnabled;
  if(state.playerCard)
    state.playerCard.sprite.visible=state.active&&!state.protagonist3dEnabled;
  return state.protagonist3dEnabled;
}

function setProtagonistFlat2D(enabled){
  state.protagonistFlat2d=!!enabled;
  state.protagonist3d?.setFlat2DMode(state.protagonistFlat2d);
  state.protagonistLab?.setFlatMode(state.protagonistFlat2d);
  if(state.protagonistFlat2d)setProtagonist3D(true);
  else if(state.protagonist3dEnabled)setProtagonist3D(false);
  return state.protagonistFlat2d;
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
  if(!isDevToolsEnabled())
    throw new Error('El benchmark de personajes solo está disponible en modo diagnóstico (?dev=1).');
  if(!state.active||!state.protagonist3d||!state.renderer)
    throw new Error('Activa primero el motor piloto 3D y el laboratorio (?dev=1).');
  const total=Math.max(1,Math.min(150,Math.floor(count)));
  const previousMode=state.protagonist3dEnabled;
  const previousFlatMode=state.protagonistFlat2d;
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
      shadow.position.set(position.x,groundY+.035,position.z);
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
    if(previousFlatMode)setProtagonistFlat2D(true);
    state.protagonist3d.setAnimation(state.protagonistAnimationOverride||'idle');
  }
}

state.setProtagonist3D=setProtagonist3D;
state.setProtagonistFlat2D=setProtagonistFlat2D;
state.benchmarkProtagonist=benchmarkProtagonist;

function toggle(force){
  const on=force===undefined?!state.active:!!force;
  let frame=null;
  if(on){
    frame=source.frame();
    if(!frame.canRender3D)return false;
    if(!initialize())return false;
    const characterRenderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
    if(state.previousGlobalCharacterRendererEnabled===null)
      state.previousGlobalCharacterRendererEnabled=!!(characterRenderer&&characterRenderer.enabled);
  }else if(state.orbitCamera){
    setOrbitCamera(false);
  }
  if(!on)state.spatialInspector?.setActive(false);
  state.active=on;
  if(state.spatialInspector)state.spatialInspector.button.style.display=on?'inline-block':'none';
  const characterRenderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
  if(on&&characterRenderer&&characterRenderer.enabled){
    characterRenderer.setEnabled(false);
    if(typeof characterRenderer.releaseRenderer==='function')characterRenderer.releaseRenderer();
  }else if(!on){
    const restore=state.previousGlobalCharacterRendererEnabled;
    state.previousGlobalCharacterRendererEnabled=null;
    if(restore&&characterRenderer&&!characterRenderer.enabled)characterRenderer.setEnabled(true);
  }
  if(on)scheduleAnimationFrame();
  else stopAnimationFrame();
  state.legacyInterior=false;
  canvas.style.display=on?'block':'none';
  if(typeof GAME_FILTERS!=='undefined')GAME_FILTERS.sync(true);
  if(on)refreshExplorePlaces();
  else exploreHud.style.display='none';
  if(isDevToolsEnabled()&&state.debugUi.protagonistLab&&!state.protagonistLab&&on){
    ensureProtagonistDevTools();
  }
  if(state.protagonistLab){
    state.protagonistLab.setActive(on&&isDevToolsEnabled()&&state.debugUi.protagonistLab);
    const params=new URLSearchParams(location.search);
    if(on&&isDevToolsEnabled()&&(params.get('lab')==='1'||params.get('debug3d')==='1'))
      state.protagonistLab.setOpen(true);
    if(!on&&state.protagonist3d)state.protagonist3d.root.visible=false;
  }
  if(!on&&state.protagonistStudio)state.protagonistStudio.setActive(false);
  if(on&&!state.top){
    setOrbitCamera(true,frame.player,frame.upperFloor);
  }else{
    updateCameraBar();
  }
  if(window.ISLA_THREE&&window.ISLA_THREE.sync)window.ISLA_THREE.sync();
  return on;
}
state.toggle=toggle;
state.setDebugUi=(key,value)=>{
  if(!Object.hasOwn(state.debugUi,key))return false;
  if(key==='protagonistLab'&&value&&!isDevToolsEnabled())return false;
  state.debugUi[key]=!!value;
  try{localStorage.setItem(debugUiKey,JSON.stringify(state.debugUi))}catch{}
  if(key==='protagonistLab'&&state.debugUi.protagonistLab&&!state.protagonistLab){
    ensureProtagonistDevTools();
  }else if(state.protagonistLab){
    state.protagonistLab.setActive(state.active&&isDevToolsEnabled()&&state.debugUi.protagonistLab);
  }
  updateCameraBar();
  return true;
};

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
  if(state.spatialInspector?.active){
    if(event.key==='Escape'){
      event.preventDefault();
      event.stopImmediatePropagation();
      state.spatialInspector.setActive(false);
    }else if(!/INPUT|TEXTAREA|SELECT/.test((document.activeElement&&document.activeElement.tagName)||'')){
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    return;
  }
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
  if(state.spatialInspector?.active)return;
  if(!state.active||!state.orbitCamera)return;
  if(event.pointerType==='mouse'&&event.button===1){
    event.preventDefault();
    recenterCamera();
    return;
  }
  if(event.pointerType==='mouse'&&event.button!==0&&event.button!==2)return;
  activePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(activePointers.size===1){
    orbitDrag={id:event.pointerId,x:event.clientX,y:event.clientY,
      startX:event.clientX,startY:event.clientY,tap:state.firstPerson&&event.button===0};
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
  if(state.spatialInspector?.active)return;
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
  if(Math.hypot(event.clientX-orbitDrag.startX,event.clientY-orbitDrag.startY)>5)orbitDrag.tap=false;
  const pitch=orbitPitch+(event.clientY-orbitDrag.y)*.0042;
  orbitPitch=state.firstPerson?clamp(pitch,-1.4,1.5):clampCameraPitch(pitch,lastInsideRoom);
  orbitDrag.x=event.clientX;
  orbitDrag.y=event.clientY;
  lastManualOrbitAt=performance.now();
  event.preventDefault();
});
const endOrbitDrag=event=>{
  if(state.spatialInspector?.active)return;
  activePointers.delete(event.pointerId);
  if(activePointers.size<2)pinchDistance=0;
  if(orbitDrag&&orbitDrag.id===event.pointerId){
    const use=event.type==='pointerup'&&orbitDrag.tap&&state.firstPerson&&
      Math.hypot(event.clientX-orbitDrag.startX,event.clientY-orbitDrag.startY)<=5;
    orbitDrag=null;
    canvas.style.cursor=state.orbitCamera?'grab':'auto';
    if(use&&window.ISLA_CONTEXTUAL_INTERACTIONS?.selected?.primaryAvailable)
      window.ISLA_CONTEXTUAL_RUNTIME?.execute('primary');
  }
};
canvas.addEventListener('pointerup',endOrbitDrag);
canvas.addEventListener('pointercancel',endOrbitDrag);
canvas.addEventListener('dblclick',event=>{
  if(state.firstPerson)return;
  if(state.spatialInspector?.active)return;
  if(!state.active||!state.orbitCamera)return;
  event.preventDefault();
  recenterCamera();
});
canvas.addEventListener('contextmenu',event=>{
  if(state.spatialInspector?.active)return;
  if(state.orbitCamera)event.preventDefault();
});
canvas.addEventListener('wheel',event=>{
  if(state.spatialInspector?.active)return;
  if(!state.active||!state.orbitCamera)return;
  event.preventDefault();
  const minD=lastInsideRoom?CAMERA_LIMITS.indoorMinDistance:CAMERA_LIMITS.minDistance;
  const maxD=lastInsideRoom?CAMERA_LIMITS.indoorMaxDistance:CAMERA_LIMITS.maxDistance;
  orbitDistance=clamp(orbitDistance+event.deltaY*.009,minD,maxD);
  lastManualOrbitAt=performance.now();
},{passive:false});
addEventListener('blur',()=>{orbitDrag=null;activePointers.clear();pinchDistance=0});
addEventListener('resize',resize);
let animationFrameId=null;
function scheduleAnimationFrame(){
  if(animationFrameId===null&&state.active&&!document.hidden){
    if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.setLoop('pilot-three',true);
    animationFrameId=requestAnimationFrame(animate);
  }
}
function stopAnimationFrame(){
  if(animationFrameId!==null){
    cancelAnimationFrame(animationFrameId);
    animationFrameId=null;
  }
  if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.setLoop('pilot-three',false);
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)stopAnimationFrame();
  else scheduleAnimationFrame();
});
let _drsAvgMs=16.6,_drsScale=1,_drsLastAdjust=0;
function updateMobileDynamicResolution(now,deltaSec){
  if(!state.renderer||!state.mobile)return;
  const ms=Math.min(120,Math.max(4,(deltaSec||0.016)*1000));
  _drsAvgMs=_drsAvgMs*.88+ms*.12;
  if(now-_drsLastAdjust<1600)return;
  const profile=typeof getPerfProfile==='function'?getPerfProfile():null;
  const cap=(profile&&profile.mobile3D&&profile.mobile3D.pixelRatioCap)||.85;
  const minRatio=(profile&&profile.mobile3D&&profile.mobile3D.minDynamicPixelRatio)||.55;
  const baseRatio=Math.min(devicePixelRatio||1,cap);
  let changed=false;
  if(_drsAvgMs>42&&_drsScale>.65){
    _drsScale=Math.max(minRatio/Math.max(.1,baseRatio),_drsScale-.1);
    changed=true;
  }else if(_drsAvgMs<24&&_drsScale<1){
    _drsScale=Math.min(1,_drsScale+.05);
    changed=true;
  }
  if(changed){
    _drsLastAdjust=now;
    state.renderer.setPixelRatio(Math.max(minRatio,Math.min(baseRatio,baseRatio*_drsScale)));
  }
}

function animate(now){
  animationFrameId=null;
  if(!state.active||document.hidden)return;
  scheduleAnimationFrame();
  if(state.spatialInspector?.update(now))return;
  const performanceLab=window.ISLA_PERFORMANCE;
  refreshRenderProfile(now);
  // En móvil, cuando el CERO-TEL o un modal cubre la pantalla, bajar a ~10 FPS para ahorrar GPU/batería
  const dlgEl=typeof document!=='undefined'?document.getElementById('dlg'):null;
  const mobileModalOpen=!!(state.mobile&&dlgEl&&!dlgEl.hidden&&!(typeof cur!=='undefined'&&cur&&cur.liveDock));
  const effInterval=mobileModalOpen?Math.max(state.renderInterval||33,100):(state.renderInterval||16.6);
  // RAF timestamps round to tenths of a millisecond. Keep the deadline across
  // refreshes so 16.6 ms is not mistaken for a frame that should be skipped.
  if(now+.5<state.nextRender)return;
  state.nextRender=(now-(state.nextRender||0)>=effInterval?now:state.nextRender||now)+effInterval;
  const delta=state.lastRender?Math.min(.1,(now-state.lastRender)/1000):0;
  state.lastRender=now;
  if(!mobileModalOpen)updateMobileDynamicResolution(now,delta);
  const frame=performanceLab
    ?performanceLab.measure('pilot.frame-state',()=>source.frame()):source.frame();
  if(!frame.canRender3D){toggle(false);return}
  const preview=!frame.insideRoom&&!frame.upperFloor
    ?source.nearbyOpenInterior(frame.player):null;
  state.visibleInteriorId=frame.roomId||preview?.roomId||'';
  state.visibleInteriorBuilding=frame.interiorBuilding||preview?.building||null;
  if(state.visibleInteriorId&&(state.surfaceRevision!==frame.surfaceRevision||state.roomId!==state.visibleInteriorId||state.roomBuilding!==state.visibleInteriorBuilding||state.wasDecorating&&!frame.decorPreview))
    syncInterior(state.visibleInteriorId,state.visibleInteriorBuilding);
  state.wasDecorating=!!frame.decorPreview;
  state.surfaceRevision=frame.surfaceRevision;
  updateGroundItems(frame);
  updateDecorPreview(frame);
  updateTransformer(frame,now);
  const cutawayBuildingId=insideGroundFloorStructure(frame)
    ?state.visibleInteriorBuilding?.int?.id||'':'';
  if(state.windowCutawayBuildingId!==cutawayBuildingId){
    state.windowCutawayBuildingId=cutawayBuildingId;
    syncBuildings(frame);
    state.lastSync=now;
  }
  if(!state.lastSignalSync||now-state.lastSignalSync>=80){
    updateTrafficLights();
    state.lastSignalSync=now;
  }
  if(!state.lastPlantSync||now-state.lastPlantSync>=500){
    syncNieblaPlants(frame);
    state.lastPlantSync=now;
  }
  const syncInterval=frame.riding?450:1000;
  let didStreamWork=false;
  if(state.streamPending||now-state.lastSync>syncInterval){
    const streamBudget=frame.riding?1.8:2.2;
    if(performanceLab)performanceLab.measure('pilot.building-stream',()=>syncBuildings(frame,streamBudget));
    else syncBuildings(frame,streamBudget);
    didStreamWork=true;
    if(now-state.lastSync>1000){
      // Actualizar el terreno sin condicionar la señalización a la carga de edificios.
      refreshGroundTexture();
      state.lastSync=now;
    }else if(!state.streamPending){
      state.lastSync=now;
    }
  }
  if(!didStreamWork&&state.pendingStaticCompiles.length){
    if(processPendingStaticCompiles(6,1.8)>0)didStreamWork=true;
  }
  const terrainLimit=didStreamWork?0:(frame.riding?1:1);
  if(terrainLimit>0){
    if(performanceLab)performanceLab.measure('pilot.terrain-stream',()=>updateTerrainTiles(frame.player.x,frame.player.z,terrainLimit));
    else updateTerrainTiles(frame.player.x,frame.player.z,terrainLimit);
  }
  if(!performanceLab||performanceLab.isEnabled('vegetation'))
    state.ambientDetails?.update(now,frame.player.x,frame.player.z,didStreamWork);
  else if(state.ambientDetails)
    for(const tile of state.ambientDetails.tiles.values())tile.visible=false;
  for(const group of state.sceneryGroups)
    if(performanceLab&&!performanceLab.isEnabled('vegetation'))group.visible=false;
  updateOutdoorAnimations(now);
  updateStreetWater(frame,now,delta);
  updateRain(frame,now);
  state.worldGroup.visible=!frame.upperFloor;
  if(state.houseExterior)state.houseExterior.visible=!frame.upperFloor;
  if(state.interiorGroup)state.interiorGroup.visible=!!state.visibleInteriorId;
  updateInteriorScreens(now,state.interiorGroup?.visible&&state.visibleInteriorId===frame.roomId&&!!frame.roomId);
  const showLighting=!performanceLab||performanceLab.isEnabled('lighting');
  const atmo=showLighting
    ?(performanceLab?performanceLab.measure('pilot.lighting',()=>updateLighting(frame,now)):updateLighting(frame,now))
    :{daylight:1,night:0};
  if(showLighting){
    // Fade the existing light pool out before moving it to the other side.
    const dt=Math.min(.1,Math.max(0,(now-(state.lastPoolTime??now))/1000));
    state.lastPoolTime=now;
    state.lightSide??=atmo.insideRoom;
    state.poolBrightness??=1;
    const switching=state.lightSide!==atmo.insideRoom;
    state.poolBrightness=THREE.MathUtils.clamp(state.poolBrightness+(switching?-1:1)*dt/.18,0,1);
    if(!state.poolBrightness)state.lightSide=atmo.insideRoom;
    if(state.lightSide===atmo.insideRoom){
      updateLocalLights(frame,atmo,now);
      for(const light of state.localLights)light.userData.basePower=light.intensity;
    }
    for(const light of state.localLights)
      light.intensity=(light.userData.basePower||0)*state.poolBrightness;
  }
  if(applyCinematicCameraIfActive(frame,delta)){}
  else if(state.orbitCamera||(!state.top&&(frame.riding||walkingOrbit)))updateOrbitCamera(frame,delta,now);
  else if(frame.upperFloor)updateInteriorCamera(frame.player,frame.roomId);
  else{state.cameraRoom='';updateCamera(frame.player,delta,frame)}
  syncAim();
  if(!performanceLab||performanceLab.isEnabled('effects'))
    updateContextualIndicator(frame,now);
  else if(state.contextualIndicator)
    state.contextualIndicator.visible=false;
  updateExteriorCutaway(frame);
  updateStorefrontGlass(frame,delta);
  if(state.visibleInteriorId){
    const showInteriorPerimeter=shouldShowInteriorPerimeter(
      frame,state.visibleInteriorBuilding);
    for(const group of state.interiorWallGroups.values())
      group.visible=showInteriorPerimeter;
    if(showInteriorPerimeter)updateInteriorWallTransparency(state.camera.position);
  }
  cameraFrustum.update(state.camera,state.orbitCamera?state.camera.position:frame.player,frame.upperFloor);
  cameraFrustumReady=true;
  const characterDelta=state.lastCharacterUpdate
    ?Math.min(.1,(now-state.lastCharacterUpdate)/1000):delta;
  if(!performanceLab||performanceLab.isEnabled('characters')){
    if(performanceLab)performanceLab.measure('pilot.characters',()=>updateCharacters(frame,now,atmo.daylight,characterDelta));
    else updateCharacters(frame,now,atmo.daylight,characterDelta);
    updateAnimals(frame,now);
    if(!state.lastSpeechSync||(now-state.lastSpeechSync)>=90){
      state.lastSpeechSync=now;
      updateSpeechCards(frame);
    }
  }else hidePilotCharacters();
  updateDominoTable(frame,now);
  state.lastCharacterUpdate=now;
  state.lastDaylight=atmo.daylight;
  if(!performanceLab||performanceLab.isEnabled('effects')){
    if(!state.lastAmbientPropSync||(now-state.lastAmbientPropSync)>=180){
      state.lastAmbientPropSync=now;
      updatePoops(frame);updateBirdNests(frame);updateStreetBottles(frame);updateRdScenes(frame,now);
    }
  }
  else{
    for(const group of state.poopObjects.values())group.visible=false;
    for(const group of state.nestObjects.values())group.visible=false;
    for(const group of state.bottleObjects.values())group.visible=false;
    for(const group of state.rdSceneObjects.values())group.visible=false;
  }
  if(!performanceLab||performanceLab.isEnabled('traffic'))
    syncVehicleModels(frame.vehicles,frame.ridingVehicle,frame.vehicleHeading,frame.player);
  else{
    if(state.vehicles)state.vehicles.visible=false;
    for(const group of state.vehicleGroups.values())group.visible=false;
  }
  if(!performanceLab||performanceLab.isEnabled('characters'))
    syncSpeechCardPositions(frame);
  applyCameraCulling(frame);
  if(state.firstPerson){
    if(state.playerCard){
      state.playerCard.sprite.visible=false;
      state.playerCard.shadow.visible=false;
    }
    if(state.protagonist3d)state.protagonist3d.root.visible=false;
  }
  updateExploreHud(frame,now);
  if(state.skyDome&&!frame.upperFloor)state.skyDome.mesh.position.copy(state.camera.position);
  if(!state.protagonistStudio?.render(innerWidth,innerHeight,now*.001)
    &&(!performanceLab||performanceLab.isEnabled('rendering'))){
    const timer=performanceLab&&performanceLab.beginGpuTimer(state.renderer.getContext(),'three-render');
    if(performanceLab)performanceLab.measure('pilot.render.cpu',()=>state.renderer.render(state.scene,state.camera));
    else state.renderer.render(state.scene,state.camera);
    state.drawnFrames=(state.drawnFrames||0)+1;
    if(performanceLab){performanceLab.endGpuTimer(timer);performanceLab.recordFrame('three')}
  }
  function hidePilotCharacters(){
    if(state.umbrella)state.umbrella.visible=false;
    if(state.protagonist3d)state.protagonist3d.root.visible=false;
    if(state.playerCard)state.playerCard.sprite.visible=state.playerCard.shadow.visible=false;
    for(const card of state.characterCards.values())card.sprite.visible=card.shadow.visible=false;
    for(const card of state.animalCards.values())card.sprite.visible=card.shadow.visible=false;
    for(const card of state.dialogueCards.values())card.group.visible=false;
  }
}
