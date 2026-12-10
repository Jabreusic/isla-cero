import * as THREE from '../vendor/three/package/build/three.module.js';

const source=window.ISLA_PILOT_SOURCE;
if(!source)throw new Error('Falta el puente territorial del piloto 3D.');

const canvas=document.createElement('canvas');
canvas.id='pilot3dCanvas';
canvas.setAttribute('aria-label','Vista tridimensional piloto de Barrio Sur');
Object.assign(canvas.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'1',
  pointerEvents:'none',display:'none'});
document.body.appendChild(canvas);

const state={active:false,top:false,renderer:null,scene:null,camera:null,world:null,
  buildingGroups:new Map(),characterCards:new Map(),lastSync:0,lastRender:0,
  playerCard:null,vehicles:null};
window.ISLA_PILOT_3D=state;

const boxGeometry=new THREE.BoxGeometry(1,1,1);
const materials=new Map();
function material(color){
  const key=typeof color==='string'&&/^#[0-9a-f]{3,8}$/i.test(color)?color:'#b8a987';
  if(!materials.has(key))materials.set(key,new THREE.MeshLambertMaterial({color:key}));
  return materials.get(key);
}
function box(parent,x,y,z,w,h,d,color){
  const mesh=new THREE.Mesh(boxGeometry,material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
function addSurface(parent,bounds,height,color,y){
  const b=state.world.bounds;
  const x0=Math.max(bounds.x0,b.x0),x1=Math.min(bounds.x1,b.x1);
  const z0=Math.max(bounds.z0,b.z0),z1=Math.min(bounds.z1,b.z1);
  if(x1<=x0||z1<=z0)return;
  box(parent,(x0+x1)/2,y,(z0+z1)/2,x1-x0,height,z1-z0,color);
}
function makeBuilding(entity){
  const group=new THREE.Group();
  const h=Math.max(1,Number(entity.h)||3),w=Math.max(1,Number(entity.w)||4),d=Math.max(1,Number(entity.d)||4);
  const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
  const base=Number(entity.elevation)||0;
  box(group,0,base+h/2,0,w,h,d,color);
  box(group,0,base+h+.15,0,w+.35,.3,d+.35,'#624f46');
  const side=entity.sitePlan&&entity.sitePlan.entrySide||entity.ref&&entity.ref.int&&entity.ref.int.entrySide||'south';
  const door=box(group,0,base+.95,0,.95,1.9,.1,'#483c35');
  if(side==='north')door.position.z=d/2+.06;
  else if(side==='south')door.position.z=-d/2-.06;
  else{
    door.position.x=(side==='east'?1:-1)*(w/2+.06);
    door.rotation.y=Math.PI/2;
  }
  group.position.set(entity.x,0,entity.z);
  group.userData.signature=[entity.x,entity.z,w,d,h,base,color,side].join('|');
  return group;
}
function syncBuildings(){
  const seen=new Set();
  for(const entity of source.buildings()){
    seen.add(entity.id);
    const current=state.buildingGroups.get(entity.id);
    const color=entity.ref&&(entity.ref.col||entity.ref.c)||'#c9a66b';
    const side=entity.sitePlan&&entity.sitePlan.entrySide||entity.ref&&entity.ref.int&&entity.ref.int.entrySide||'south';
    const signature=[entity.x,entity.z,Math.max(1,Number(entity.w)||4),Math.max(1,Number(entity.d)||4),
      Math.max(1,Number(entity.h)||3),Number(entity.elevation)||0,color,side].join('|');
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
}
function resize(){
  if(!state.renderer)return;
  const width=Math.max(1,innerWidth),height=Math.max(1,innerHeight);
  state.renderer.setSize(width,height,false);
  state.camera.aspect=width/height;
  state.camera.updateProjectionMatrix();
}
function initialize(){
  if(state.renderer)return true;
  try{
    const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
    renderer.setClearColor('#8fb9bd');
    state.renderer=renderer;
    state.scene=new THREE.Scene();
    state.scene.fog=new THREE.Fog('#8fb9bd',45,105);
    state.camera=new THREE.PerspectiveCamera(62,innerWidth/Math.max(1,innerHeight),.1,140);
    state.world=source.staticWorld();
    const sun=new THREE.DirectionalLight('#fff4d8',2.2);
    sun.position.set(-20,45,-25);
    state.scene.add(sun);
    state.sun=sun;
    const ambient=new THREE.AmbientLight('#d2e5ff',1.5);
    state.scene.add(ambient);
    state.ambient=ambient;
    const b=state.world.bounds;
    box(state.scene,(b.x0+b.x1)/2,-.14,(b.z0+b.z1)/2,b.x1-b.x0,.25,b.z1-b.z0,'#8a9a75');
    for(const road of state.world.roads)addSurface(state.scene,road,.08,'#4c5355',.03);
    for(const side of state.world.sidewalks)addSurface(state.scene,side,.08,'#c9baa0',.09);
    for(const area of state.world.protectedAreas){
      const color=area.cat==='recreativa'?'#6a9b60':'#b7a887';
      addSurface(state.scene,area,.07,color,.12);
    }
    state.playerCard=createCharacterCard();
    state.scene.add(state.playerCard.sprite);
    state.vehicles=new THREE.InstancedMesh(boxGeometry,material('#468a9d'),80);
    state.vehicles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    state.scene.add(state.vehicles);
    syncBuildings();
    resize();
    canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();toggle(false)});
    return true;
  }catch(error){
    console.error('Vista 3D no disponible:',error);
    return false;
  }
}
const matrix=new THREE.Matrix4();
const position=new THREE.Vector3();
const scale=new THREE.Vector3();
const rotation=new THREE.Quaternion();
function fillInstances(mesh,items,kind){
  let count=0;
  for(const item of items){
    const x=Number(kind==='npc'?(item.px??item.x):item.x);
    const z=Number(kind==='npc'?(item.pz??item.z):item.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||x<-38||x>=38||z<-38||z>=38)continue;
    if(count>=mesh.instanceMatrix.count)break;
    const w=Math.max(.5,Number(item.wd)||1.5);
    const h=1.2;
    const d=Math.max(.8,Number(item.len)||2.6);
    position.set(x,h/2,z);
    scale.set(w,h,d);
    matrix.compose(position,rotation,scale);
    mesh.setMatrixAt(count++,matrix);
  }
  mesh.count=count;
  mesh.instanceMatrix.needsUpdate=true;
}
function createCharacterCard(){
  const surface=document.createElement('canvas');
  surface.width=128;
  surface.height=160;
  const texture=new THREE.CanvasTexture(surface);
  texture.colorSpace=THREE.SRGBColorSpace;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,
    alphaTest:.04,depthWrite:false}));
  sprite.scale.set(2.3,3.1,1);
  return{surface,texture,sprite,lastPaint:0};
}
function updateCharacters(frame,now){
  const player=state.playerCard;
  player.sprite.visible=!frame.riding;
  player.sprite.position.set(frame.player.x,1.55,frame.player.z);
  if(!frame.riding&&now-player.lastPaint>120){
    source.renderCharacterCard(frame.player,player.surface,true);
    player.texture.needsUpdate=true;
    player.lastPaint=now;
  }
  const seen=new Set();
  for(const npc of frame.npcs){
    const x=Number(npc.px??npc.x),z=Number(npc.pz??npc.z);
    if(!Number.isFinite(x)||!Number.isFinite(z)||x<-38||x>=38||z<-38||z>=38||
       Math.hypot(x-frame.player.x,z-frame.player.z)>35||
       (!state.top&&z>frame.player.z+9))continue;
    seen.add(npc);
    let card=state.characterCards.get(npc);
    if(!card){
      card=createCharacterCard();
      state.characterCards.set(npc,card);
      state.scene.add(card.sprite);
    }
    card.sprite.position.set(x,1.55,z);
    if(now-card.lastPaint>(npc.mv?220:1200)){
      source.renderCharacterCard(npc,card.surface);
      card.texture.needsUpdate=true;
      card.lastPaint=now;
    }
  }
  for(const [npc,card] of state.characterCards){
    if(seen.has(npc))continue;
    state.scene.remove(card.sprite);
    card.sprite.material.dispose();
    card.texture.dispose();
    state.characterCards.delete(npc);
  }
}
function updateCamera(player){
  const {x,z}=player;
  if(state.top){
    state.camera.position.set(x,55,z+1);
    state.camera.up.set(0,0,-1);
  }else{
    state.camera.position.set(x,8,z+9);
    state.camera.up.set(0,1,0);
  }
  state.camera.lookAt(x,1,state.top?z:z-14);
}
function toggle(force){
  const on=force===undefined?!state.active:!!force;
  if(on){
    const frame=source.frame();
    if(frame.district!=='barrio'||frame.inside)return false;
    if(!initialize())return false;
  }
  state.active=on;
  canvas.style.display=on?'block':'none';
  return on;
}
state.toggle=toggle;
addEventListener('keydown',event=>{
  if(event.key==='F5'){event.preventDefault();toggle()}
  if(event.key==='F6'&&state.active){event.preventDefault();state.top=!state.top}
});
addEventListener('resize',resize);
function animate(now){
  requestAnimationFrame(animate);
  if(!state.active||now-state.lastRender<1000/30)return;
  state.lastRender=now;
  const frame=source.frame();
  if(frame.district!=='barrio'||frame.inside){toggle(false);return}
  if(now-state.lastSync>1000){syncBuildings();state.lastSync=now}
  const daylight=Math.max(.08,Math.sin((frame.hour-6)/12*Math.PI));
  state.sun.intensity=.15+daylight*2.05;
  state.ambient.intensity=.5+daylight;
  state.renderer.setClearColor(daylight>.25?'#8fb9bd':'#172739');
  updateCharacters(frame,now);
  fillInstances(state.vehicles,frame.vehicles,'vehicle');
  updateCamera(frame.player);
  state.renderer.render(state.scene,state.camera);
}
requestAnimationFrame(animate);
if(new URLSearchParams(location.search).get('pilot3d')==='1'){
  state.top=new URLSearchParams(location.search).get('camera')==='top';
  toggle(true);
}
