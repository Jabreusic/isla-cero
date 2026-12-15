const assetCache=new WeakMap();

function assetsFor(THREE){
  let assets=assetCache.get(THREE);
  if(assets)return assets;
  const materials=new Map();
  assets={
    sphere:new THREE.SphereGeometry(1,10,8),
    limb:new THREE.CylinderGeometry(1,1,1,7),
    box:new THREE.BoxGeometry(1,1,1),
    helmet:new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI*.58),
    materials
  };
  assetCache.set(THREE,assets);
  return assets;
}

export function createVehicleRider(THREE,vehicle,playerDriven=false){
  if(!THREE||!THREE.Group||!THREE.Mesh)
    throw new TypeError('Se requiere Three.js para crear el conductor.');
  const assets=assetsFor(THREE);
  const material=color=>{
    if(!assets.materials.has(color))
      assets.materials.set(color,new THREE.MeshPhongMaterial({
        color,specular:'#202020',shininess:12
      }));
    return assets.materials.get(color);
  };
  const root=new THREE.Group();
  root.name=`${vehicle.t}-rider`;
  const palette=['#2b2d42','#e63946','#ffbe0b','#06d6a0'];
  const index=Math.floor(Math.abs(Number(vehicle.k)||0))%palette.length;
  const shirt=playerDriven?'#3a86ff':palette[index];
  const addSphere=(name,color,x,y,z,sx,sy,sz)=>{
    const mesh=new THREE.Mesh(assets.sphere,material(color));
    mesh.name=name;
    mesh.position.set(x,y,z);
    mesh.scale.set(sx,sy,sz);
    root.add(mesh);
    return mesh;
  };
  const up=new THREE.Vector3(0,1,0);
  const direction=new THREE.Vector3();
  const addLimb=(name,from,to,radius,color)=>{
    const mesh=new THREE.Mesh(assets.limb,material(color));
    mesh.name=name;
    direction.subVectors(to,from);
    mesh.position.copy(from).add(to).multiplyScalar(.5);
    mesh.scale.set(radius,direction.length(),radius);
    mesh.quaternion.setFromUnitVectors(up,direction.normalize());
    root.add(mesh);
    return mesh;
  };
  const torso=addSphere('rider-torso',shirt,0,1.48,-.03,.25,.34,.19);
  torso.rotation.x=-.22;
  addSphere('rider-head','#c77b3f',0,1.92,.035,.16,.19,.16);
  for(const side of [-1,1]){
    addLimb(`rider-arm-upper-${side}`,new THREE.Vector3(side*.19,1.69,-.04),
      new THREE.Vector3(side*.27,1.46,.27),.075,shirt);
    addLimb(`rider-arm-lower-${side}`,new THREE.Vector3(side*.27,1.46,.27),
      new THREE.Vector3(side*.34,1.23,.56),.052,'#c77b3f');
    addSphere(`rider-hand-${side}`,'#c77b3f',side*.34,1.22,.57,.07,.07,.07);
    addLimb(`rider-leg-upper-${side}`,new THREE.Vector3(side*.12,1.18,-.08),
      new THREE.Vector3(side*.25,.82,.15),.085,'#172033');
    addLimb(`rider-leg-lower-${side}`,new THREE.Vector3(side*.25,.82,.15),
      new THREE.Vector3(side*.19,.5,.35),.065,'#172033');
    const shoe=new THREE.Mesh(assets.box,material('#111111'));
    shoe.name=`rider-shoe-${side}`;
    shoe.position.set(side*.19,.48,.38);
    shoe.scale.set(.16,.09,.26);
    root.add(shoe);
  }
  if(vehicle.t==='moto'){
    const helmetColor=playerDriven?'#e63946':
      ['#e63946','#222222','#ffffff','#3a86ff'][index];
    const helmet=new THREE.Mesh(assets.helmet,material(helmetColor));
    helmet.name='rider-helmet';
    helmet.position.set(0,2.03,.035);
    helmet.scale.set(.19,.17,.19);
    root.add(helmet);
    const visor=new THREE.Mesh(assets.box,material('#1e293b'));
    visor.name='rider-visor';
    visor.position.set(0,1.99,.18);
    visor.scale.set(.25,.09,.05);
    root.add(visor);
  }
  return root;
}
