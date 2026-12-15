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
