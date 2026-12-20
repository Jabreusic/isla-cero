// Utilidad liviana para medir la huella real de edificios compilados en Three.js
// sin cargar el módulo completo de inspección territorial en partidas normales.
export function measureBuildingFootprint(THREE,root){
  root.updateMatrixWorld(true);
  const bounds={structure:new THREE.Box3(),roof:new THREE.Box3(),
    facade:new THREE.Box3(),access:new THREE.Box3()};
  root.traverse(object=>{
    if(!object.isMesh||!object.geometry)return;
    let node=object,isAccess=false,visible=true;
    for(let ancestor=object;ancestor;ancestor=ancestor.parent)
      if(!ancestor.visible){visible=false;break}
    if(!visible)return;
    while(node&&node!==root){
      if(node.userData.spatialRole==='entry_access'){isAccess=true;break}
      node=node.parent;
    }
    const role=isAccess?'access':object.userData.exteriorRoof?'roof'
      :object.userData.exteriorFacadeSide?'facade':'structure';
    const position=object.geometry.getAttribute('position');
    if(!position)return;
    const worldBounds=bounds[role],point=new THREE.Vector3();
    for(let i=0;i<position.count;i++)
      worldBounds.expandByPoint(point.fromBufferAttribute(position,i).applyMatrix4(object.matrixWorld));
  });
  const serialize=box=>box.isEmpty()?null:{
    x0:box.min.x,x1:box.max.x,y0:box.min.y,y1:box.max.y,
    z0:box.min.z,z1:box.max.z
  };
  return Object.fromEntries(Object.entries(bounds)
    .map(([role,box])=>[role,serialize(box)]));
}
