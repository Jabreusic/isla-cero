function smoothstep(edge0,edge1,value){
  const t=Math.max(0,Math.min(1,(value-edge0)/(edge1-edge0)));
  return t*t*(3-2*t);
}

function hill(x,z,centerX,centerZ,radiusX,radiusZ){
  const dx=(x-centerX)/radiusX,dz=(z-centerZ)/radiusZ;
  return Math.exp(-(dx*dx+dz*dz));
}

export function terrainHeightAt(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))
    throw new TypeError('Las coordenadas del terreno deben ser números finitos.');
  const westBase=1.2+1.2*(1-smoothstep(-38,104,x));
  const rolling=.24*Math.sin(x/38)*Math.sin(z/47);
  return Math.max(.25,westBase
    +9.5*hill(x,z,-105,-68,48,74)
    +5.5*hill(x,z,-92,-157,45,43)
    +2.5*hill(x,z,-80,10,42,38)
    +2.1*hill(x,z,4,-83,42,38)
    +.8*hill(x,z,-12,80,40,48)
    +rolling);
}

export function terrainFootprintRange(x,z,width,depth,yaw=0,heightAt=terrainHeightAt){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  let min=Infinity,max=-Infinity;
  for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
    const lx=u*width,lz=v*depth;
    const h=heightAt(x+lx*c+lz*s,z-lx*s+lz*c);
    min=Math.min(min,h);max=Math.max(max,h);
  }
  return{min,max};
}

export function terrainVehiclePose(x,z,width,length,yaw,heightAt=terrainHeightAt){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const sample=(lx,lz)=>heightAt(x+lx*c+lz*s,z-lx*s+lz*c);
  const halfW=Math.max(.2,width*.42),halfL=Math.max(.3,length*.42);
  const forward=Math.max(-.2,Math.min(.2,(sample(0,halfL)-sample(0,-halfL))/(2*halfL)));
  const sideways=Math.max(-.2,Math.min(.2,(sample(halfW,0)-sample(-halfW,0))/(2*halfW)));
  let support=sample(0,0);
  for(const lx of [-halfW,halfW])for(const lz of [-halfL,halfL])
    support=Math.max(support,sample(lx,lz)-lx*sideways-lz*forward);
  return{height:support+.04,pitch:-Math.atan(forward),roll:Math.atan(sideways)};
}

export function planBuildingSteps(x,z,width,depth,yaw,base,heightAt=terrainHeightAt){
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const groundAt=distance=>heightAt(x+s*distance,z+c*distance);
  const front=depth/2,landing=.65,run=.36;
  let count=0;
  for(let i=0;i<4;i++){
    const ground=groundAt(front+landing+Math.max(1,count)*run);
    count=Math.min(32,Math.ceil(Math.max(0,base-ground-.08)/.23));
  }
  if(count<1)return null;
  const endGround=groundAt(front+landing+count*run);
  const rise=Math.max(.01,(base-endGround)/count);
  const steps=[];
  for(let i=0;i<count;i++){
    const distance=front+landing+(i+.5)*run;
    steps.push({distance,top:base-(i+1)*rise,ground:groundAt(distance)});
  }
  return{width:Math.min(2.2,Math.max(1.1,width*.38)),landing,run,steps};
}

// Use the same oriented footprint and tread tops as the exterior meshes.
export function entryHeightAt(access,x,z){
  if(!access)return null;
  const {cx,cz,c,s,front,plan,base}=access;
  const dx=x-cx,dz=z-cz;
  if(Math.abs(dx*c-dz*s)>plan.width/2)return null;
  const distance=dx*s+dz*c-front;
  if(distance<-.12)return null;
  if(distance<plan.landing)return base+.04;
  const step=plan.steps[Math.floor((distance-plan.landing)/plan.run)];
  return step&&step.top>step.ground-.04?step.top+.04:null;
}

export function createTerrainGeometry(THREE,bounds,spacing=2){
  if(!THREE||!THREE.PlaneGeometry)
    throw new TypeError('Se requiere Three.js para crear el terreno.');
  if(!bounds||![bounds.x0,bounds.x1,bounds.z0,bounds.z1].every(Number.isFinite)
    ||bounds.x1<=bounds.x0||bounds.z1<=bounds.z0
    ||!Number.isFinite(spacing)||spacing<=0)
    throw new RangeError('Los límites y la resolución del terreno no son válidos.');

  const width=bounds.x1-bounds.x0,depth=bounds.z1-bounds.z0;
  const centerX=(bounds.x0+bounds.x1)/2,centerZ=(bounds.z0+bounds.z1)/2;
  const geometry=new THREE.PlaneGeometry(width,depth,
    Math.max(1,Math.ceil(width/spacing)),Math.max(1,Math.ceil(depth/spacing)));
  const positions=geometry.getAttribute('position');
  for(let i=0;i<positions.count;i++){
    const worldX=centerX+positions.getX(i);
    const worldZ=centerZ-positions.getY(i);
    positions.setZ(i,terrainHeightAt(worldX,worldZ));
  }
  positions.needsUpdate=true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

// Keep the texture coordinates continuous when the island is split into meshes.
export function createTerrainTileGeometry(THREE,tile,world,spacing=2){
  const geometry=createTerrainGeometry(THREE,tile,spacing);
  const uv=geometry.getAttribute('uv');
  const width=world.x1-world.x0,depth=world.z1-world.z0;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(tile.x0-world.x0+uv.getX(i)*(tile.x1-tile.x0))/width,
      1-(tile.z0-world.z0+(1-uv.getY(i))*(tile.z1-tile.z0))/depth);
  }
  uv.needsUpdate=true;
  return geometry;
}

export function terrainTilesNear(bounds,x,z,radius,tileSize=32){
  const result=[];
  const nx=Math.ceil((bounds.x1-bounds.x0)/tileSize);
  const nz=Math.ceil((bounds.z1-bounds.z0)/tileSize);
  const minX=Math.max(0,Math.floor((x-radius-bounds.x0)/tileSize));
  const maxX=Math.min(nx-1,Math.floor((x+radius-bounds.x0)/tileSize));
  const minZ=Math.max(0,Math.floor((z-radius-bounds.z0)/tileSize));
  const maxZ=Math.min(nz-1,Math.floor((z+radius-bounds.z0)/tileSize));
  for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){
    const tile={x0:bounds.x0+ix*tileSize,x1:Math.min(bounds.x1,bounds.x0+(ix+1)*tileSize),
      z0:bounds.z0+iz*tileSize,z1:Math.min(bounds.z1,bounds.z0+(iz+1)*tileSize)};
    const dx=Math.max(tile.x0-x,0,x-tile.x1),dz=Math.max(tile.z0-z,0,z-tile.z1);
    if(dx*dx+dz*dz<=radius*radius)result.push({key:`${ix}:${iz}`,bounds:tile});
  }
  return result;
}
