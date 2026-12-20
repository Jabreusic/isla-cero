export const GTA_CAMERA_PRESETS=[
  {id:'close',label:'Cerca',distance:4.2,indoorDistance:3.2,pitch:.24,indoorPitch:.43,targetY:1.65,indoorTargetY:1.08,fov:58,indoorFov:62},
  {id:'medium',label:'Media',distance:6.2,indoorDistance:4.6,pitch:.34,indoorPitch:.57,targetY:1.6,indoorTargetY:1.08,fov:60,indoorFov:64},
  {id:'far',label:'Lejos',distance:9.2,indoorDistance:5.9,pitch:.46,indoorPitch:.65,targetY:1.5,indoorTargetY:1.08,fov:62,indoorFov:64}
];

export const CAMERA_LIMITS={
  minDistance:2.2,
  maxDistance:15.0,
  indoorMinDistance:1.6,
  indoorMaxDistance:7.5,
  minClearanceDistance:1.15,
  indoorMinClearanceDistance:.9,
  minPitch:-.22,
  maxPitch:.74,
  indoorMaxPitch:.68,
  groundClearance:.42,
  indoorGroundClearance:.38,
  indoorCeilingClearance:2.42,
  obstaclePad:.36,
  indoorWallPad:.28,
  ridingDistanceBonus:1.25
};

export function clamp(value,min,max){
  return Math.max(min,Math.min(max,value));
}

export function clampCameraPitch(value,insideRoom=false){
  const maxPitch=insideRoom?CAMERA_LIMITS.indoorMaxPitch:CAMERA_LIMITS.maxPitch;
  return clamp(Number(value)||0,CAMERA_LIMITS.minPitch,maxPitch);
}

export function createFrustumCuller(THREE){
  const frustum=new THREE.Frustum();
  const projectionView=new THREE.Matrix4();
  const sphere=new THREE.Sphere(new THREE.Vector3(),0);
  let focusX=0,focusZ=0,upperFloor=false;
  return{
    update(camera,focus=camera.position,upstairs=false){
      focusX=focus.x;
      focusZ=focus.z;
      upperFloor=upstairs;
      camera.updateMatrixWorld();
      projectionView.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projectionView);
    },
    inCharacterRange(x,z){
      const dx=x-focusX,dz=z-focusZ;
      return dx*dx+dz*dz<=35*35;
    },
    seesCharacter(x,z,terrainHeightAt){
      // Upstairs the room footprint, not the outdoor radius, limits NPCs.
      if(!upperFloor&&!this.inCharacterRange(x,z))return false;
      return this.intersectsSphere(x,terrainHeightAt(x,z)+1.5,z,3.2);
    },
    intersectsSphere(x,y,z,radius){
      sphere.center.set(x,y,z);
      sphere.radius=Math.max(0,Number(radius)||0);
      return frustum.intersectsSphere(sphere);
    }
  };
}

export function applyOrbitLookInput(yaw,pitch,input,delta,insideRoom=false){
  const dt=clamp(delta,0,.1);
  const x=clamp(Number(input.x)||0,-1,1);
  const y=clamp(Number(input.y)||0,-1,1);
  return{
    yaw:yaw-x*2.1*dt,
    pitch:clampCameraPitch(pitch+y*1.6*dt,insideRoom)
  };
}

export function normalizeAngle(angle){
  let a=angle;
  while(a>Math.PI)a-=Math.PI*2;
  while(a<-Math.PI)a+=Math.PI*2;
  return a;
}

export function lerpAngle(current,target,factor){
  return current+normalizeAngle(target-current)*clamp(factor,0,1);
}

export function getPreset(index){
  const list=GTA_CAMERA_PRESETS;
  const safe=((Number(index)||0)%list.length+list.length)%list.length;
  return list[safe];
}

/**
 * Intersect a 3D segment from `origin` to `end` against an oriented box (yaw around Y).
 * Box format: {x, z, w, d, y0, y1, rotationY?}
 * Returns hit fraction t in [0, 1] or null if no hit.
 */
export function intersectSegmentOBB(origin,end,box,pad=0){
  const rot=Number(box.rotationY)||0;
  const cos=Math.cos(-rot),sin=Math.sin(-rot);
  const ox=origin.x-box.x,oz=origin.z-box.z;
  const ex=end.x-box.x,ez=end.z-box.z;
  const loX=ox*cos-oz*sin,loZ=ox*sin+oz*cos;
  const leX=ex*cos-ez*sin,leZ=ex*sin+ez*cos;
  const loY=origin.y,leY=end.y;

  const hx=Math.max(.05,(Number(box.w)||0)/2)+pad;
  const hz=Math.max(.05,(Number(box.d)||0)/2)+pad;
  const y0=(Number(box.y0)||0)-pad*.25;
  const y1=(Number(box.y1)||0)+pad*.5;

  // Ignore boxes that already enclose the camera pivot (e.g. doorway or current building)
  if(Math.abs(loX)<=hx&&Math.abs(loZ)<=hz&&loY>=y0&&loY<=y1)return null;

  const dx=leX-loX,dy=leY-loY,dz=leZ-loZ;
  let tMin=0,tMax=1;

  const axes=[
    [loX,dx,-hx,hx],
    [loY,dy,y0,y1],
    [loZ,dz,-hz,hz]
  ];
  for(const [start,dir,minB,maxB] of axes){
    if(Math.abs(dir)<1e-8){
      if(start<minB||start>maxB)return null;
      continue;
    }
    let t1=(minB-start)/dir;
    let t2=(maxB-start)/dir;
    if(t1>t2){const tmp=t1;t1=t2;t2=tmp}
    tMin=Math.max(tMin,t1);
    tMax=Math.min(tMax,t2);
    if(tMin>tMax)return null;
  }
  return tMin>=0&&tMin<=1?tMin:null;
}

/**
 * Clamp a ray from `origin` to `end` so it stays inside an axis-aligned interior room box.
 * Room format: {cx, cz, w, d, ceilingY?}
 * Returns fraction t in [0, 1] where the ray exits the padded interior volume.
 */
export function clampSegmentToRoom(origin,end,room,pad=CAMERA_LIMITS.indoorWallPad){
  if(!room)return 1;
  const hx=Math.max(.6,(Number(room.w)||4)/2-pad);
  const hz=Math.max(.6,(Number(room.d)||4)/2-pad);
  const minX=(Number(room.cx)||0)-hx,maxX=(Number(room.cx)||0)+hx;
  const minZ=(Number(room.cz)||0)-hz,maxZ=(Number(room.cz)||0)+hz;
  const minY=(room.groundY||0)+CAMERA_LIMITS.indoorGroundClearance;
  const maxY=Number(room.ceilingY)||CAMERA_LIMITS.indoorCeilingClearance;

  const dx=end.x-origin.x,dy=end.y-origin.y,dz=end.z-origin.z;
  let tLimit=1;
  const check=(start,dir,minB,maxB)=>{
    if(dir>1e-8&&start<maxB)tLimit=Math.min(tLimit,(maxB-start)/dir);
    else if(dir<-1e-8&&start>minB)tLimit=Math.min(tLimit,(minB-start)/dir);
  };
  check(origin.x,dx,minX,maxX);
  check(origin.y,dy,minY,maxY);
  check(origin.z,dz,minZ,maxZ);
  return clamp(tLimit,0,1);
}

/**
 * Compute smart-blocked camera position and effective distance from pivot, yaw, pitch, and desired distance.
 */
export function resolveSmartCamera({
  pivot,
  yaw,
  pitch,
  desiredDistance,
  currentDistance,
  delta=1/60,
  insideRoom=false,
  room=null,
  obstacles=[],
  smartBlock=true
}){
  const minClearance=insideRoom
    ?CAMERA_LIMITS.indoorMinClearanceDistance
    :CAMERA_LIMITS.minClearanceDistance;
  const groundY=insideRoom
    ?(room?.groundY||0)+CAMERA_LIMITS.indoorGroundClearance
    :CAMERA_LIMITS.groundClearance;

  const horizontal=desiredDistance*Math.cos(pitch);
  const desiredEnd={
    x:pivot.x+Math.sin(yaw)*horizontal,
    y:pivot.y+desiredDistance*Math.sin(pitch),
    z:pivot.z+Math.cos(yaw)*horizontal
  };

  let blockedFraction=1;
  let blocked=false;

  if(smartBlock){
    if(insideRoom&&room){
      const roomFraction=clampSegmentToRoom(pivot,desiredEnd,room,CAMERA_LIMITS.indoorWallPad);
      if(roomFraction<blockedFraction){
        blockedFraction=roomFraction;
        blocked=true;
      }
    }
    const pad=insideRoom?CAMERA_LIMITS.indoorWallPad:CAMERA_LIMITS.obstaclePad;
    const minX=Math.min(pivot.x,desiredEnd.x),maxX=Math.max(pivot.x,desiredEnd.x);
    const minZ=Math.min(pivot.z,desiredEnd.z),maxZ=Math.max(pivot.z,desiredEnd.z);
    for(const box of obstacles){
      // Sum of padded half-extents bounds either axis at every rotation.
      const reach=Math.max(.05,(Number(box.w)||0)/2)
        +Math.max(.05,(Number(box.d)||0)/2)+2*pad;
      if(box.x<minX-reach||box.x>maxX+reach||box.z<minZ-reach||box.z>maxZ+reach)continue;
      const hit=intersectSegmentOBB(pivot,desiredEnd,box,pad);
      if(hit!==null&&hit<blockedFraction){
        blockedFraction=hit;
        blocked=true;
      }
    }
  }

  const targetDistance=blocked
    ?Math.max(minClearance,desiredDistance*blockedFraction)
    :desiredDistance;

  const prevDist=Number.isFinite(currentDistance)?currentDistance:targetDistance;
  const safeDelta=Math.max(0,Math.min(.1,Number(delta)||0));
  const rate=targetDistance<prevDist?24:5.5;
  const smoothedDistance=safeDelta>0
    ?prevDist+(targetDistance-prevDist)*(1-Math.exp(-rate*safeDelta))
    :targetDistance;

  const effHorizontal=smoothedDistance*Math.cos(pitch);
  const rawY=pivot.y+smoothedDistance*Math.sin(pitch);
  const clampedY=smartBlock?Math.max(groundY,rawY):rawY;
  const groundClamped=smartBlock&&rawY<groundY;

  const position={
    x:pivot.x+Math.sin(yaw)*effHorizontal,
    y:clampedY,
    z:pivot.z+Math.cos(yaw)*effHorizontal
  };

  // When looking upward from near the ground (GTA low-angle look), tilt look-at slightly upward
  const lookAt={
    x:pivot.x,
    y:pivot.y+(groundClamped?(groundY-rawY)*.55:0),
    z:pivot.z
  };

  return{
    position,
    lookAt,
    effectiveDistance:smoothedDistance,
    targetDistance,
    blocked,
    groundClamped
  };
}

export function resolveTerrainCameraPosition(position,target,terrainHeightAt,
  clearance=CAMERA_LIMITS.groundClearance){
  if(!position||!target||typeof terrainHeightAt!=='function'
    ||![position.x,position.y,position.z,target.x,target.y,target.z,clearance]
      .every(Number.isFinite)||clearance<0)
    throw new TypeError('La posición, el objetivo y el terreno de cámara deben ser válidos.');

  const horizontalDistance=Math.hypot(position.x-target.x,position.z-target.z);
  const samples=Math.max(1,Math.ceil(horizontalDistance*2));
  let requiredY=position.y;
  for(let i=1;i<=samples;i++){
    const t=i/samples;
    const x=target.x+(position.x-target.x)*t;
    const z=target.z+(position.z-target.z)*t;
    const groundY=terrainHeightAt(x,z)+clearance;
    const rayY=target.y+(position.y-target.y)*t;
    if(rayY<groundY)
      requiredY=Math.max(requiredY,target.y+(groundY-target.y)/t);
  }
  return{x:position.x,y:requiredY,z:position.z};
}

/**
 * Infer a character/animal world facing angle (radians, 0 = +Z south, PI = -Z north, +PI/2 = +X east)
 * from recent movement delta or fallback 2D sprite fields.
 */
export function inferWorldFacing(entity,prevPos,fallbackYaw=null){
  const x=Number(entity&&(entity.px??entity.x));
  const z=Number(entity&&(entity.pz??entity.z));
  if(prevPos&&Number.isFinite(x)&&Number.isFinite(z)){
    const dx=x-prevPos.x,dz=z-prevPos.z;
    if(Math.hypot(dx,dz)>.008)return Math.atan2(dx,dz);
  }
  if(entity){
    if(entity.bk||entity.fm==='b')return Math.PI;
    if(entity.fm==='s')return (entity.fx??1)>=0?Math.PI/2:-Math.PI/2;
    if(entity.fm==='f')return 0;
    if(Number.isFinite(entity.fx)&&entity.fx!==0)return entity.fx>0?Math.PI/2:-Math.PI/2;
  }
  return Number.isFinite(fallbackYaw)?fallbackYaw:0;
}

/**
 * Resolve which 2D sprite view (front/back/left-side/right-side) should be drawn
 * for a character at (x, z) facing `worldYaw` when viewed from camera (camX, camZ).
 */
export function resolveCardView({x,z,worldYaw,camX,camZ,eightWay=false}){
  const vxRaw=camX-x,vzRaw=camZ-z;
  const dist=Math.hypot(vxRaw,vzRaw);
  const vx=dist>1e-6?vxRaw/dist:0;
  const vz=dist>1e-6?vzRaw/dist:1;
  const fxWorld=Math.sin(worldYaw),fzWorld=Math.cos(worldYaw);
  const facingCamera=fxWorld*vx+fzWorld*vz;
  const facingRight=fxWorld*vz-fzWorld*vx;
  const fx=facingRight>=0?1:-1;
  if(eightWay){
    const octant=Math.abs(Math.round(Math.atan2(facingRight,facingCamera)*4/Math.PI));
    const fm=['f','df','s','db','b'][octant];
    const direction=octant===0||octant===4?1:fx;
    return {fm,bk:octant>=3,fx:direction,key:`${fm}:${direction}`,billboardYaw:Math.atan2(vx,vz)};
  }
  if(Math.abs(facingCamera)>=Math.abs(facingRight)){
    if(facingCamera>=0)return{bk:false,fm:'f',fx,key:`f:${fx}`,billboardYaw:Math.atan2(vx,vz)};
    return{bk:true,fm:'b',fx,key:`b:${fx}`,billboardYaw:Math.atan2(vx,vz)};
  }
  return{bk:false,fm:'s',fx,key:`${fx>0?'sr':'sl'}:${fx}`,billboardYaw:Math.atan2(vx,vz)};
}

/**
 * Resolve close over-the-shoulder 3D combat camera behind the protagonist,
 * slightly offset laterally so the opponent is clearly framed head-on,
 * respecting real Three.js scene obstacles (walls, vehicles, furniture).
 */
export function resolveCombatCamera({
  playerPos,
  enemyPos,
  groundY=0,
  side=1,
  currentDistance=2.85,
  delta=1/60,
  insideRoom=false,
  room=null,
  obstacles=[],
  smartBlock=true
}){
  const dx=(enemyPos?.x||0)-(playerPos?.x||0);
  const dz=(enemyPos?.z||0)-(playerPos?.z||0);
  const dist=Math.hypot(dx,dz)||1;
  const fx=dx/dist,fz=dz/dist;
  // Lateral right vector relative to player->enemy line
  const rx=-fz,rz=fx;
  const shoulderOffset=(side>=0?1:-1)*0.62;
  const desiredDistance=insideRoom?2.35:2.85;
  const pitch=insideRoom?0.20:0.16;

  // Pivot slightly behind/beside protagonist shoulder, looking toward opponent's upper torso
  const pivot={
    x:(playerPos?.x||0)+rx*shoulderOffset+fx*0.25,
    y:groundY+1.48,
    z:(playerPos?.z||0)+rz*shoulderOffset+fz*0.25
  };
  // Camera yaw points behind the player (opposite of player->enemy direction)
  const yaw=Math.atan2(-fx,-fz);

  const resolved=resolveSmartCamera({
    pivot,
    yaw,
    pitch,
    desiredDistance,
    currentDistance,
    delta,
    insideRoom,
    room,
    obstacles,
    smartBlock
  });

  // Look directly at the midpoint skewed toward the opponent's head/chest
  const lookAt={
    x:(playerPos?.x||0)*0.22+(enemyPos?.x||0)*0.78,
    y:groundY+1.36,
    z:(playerPos?.z||0)*0.22+(enemyPos?.z||0)*0.78
  };

  return{
    position:resolved.position,
    lookAt,
    fov:insideRoom?54:50,
    yaw,
    pitch,
    effectiveDistance:resolved.effectiveDistance,
    blocked:resolved.blocked
  };
}

