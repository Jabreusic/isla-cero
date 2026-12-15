export function createProtagonistStudio(THREE,{renderer,gameScene,actor}){
  const scene=new THREE.Scene();
  scene.background=new THREE.Color('#c9c7c4');
  scene.add(new THREE.HemisphereLight('#ffffff','#a39b94',2.1));
  const key=new THREE.DirectionalLight('#fff4e5',2.35);
  key.position.set(-4,7,8);
  scene.add(key);
  const rim=new THREE.DirectionalLight('#d7e8ff',.9);
  rim.position.set(4,5,-6);
  scene.add(rim);
  const camera=new THREE.OrthographicCamera(-2,2,2,-2,.1,60);
  const silhouetteMaterial=new THREE.MeshBasicMaterial({color:'#151515',side:THREE.DoubleSide});

  const reference=document.createElement('div');
  Object.assign(reference.style,{position:'fixed',inset:'0',zIndex:'2',
    display:'none',overflow:'hidden',pointerEvents:'none',background:'#c9c7c4'});
  const image=document.createElement('img');
  image.alt='Referencia artística cargada para comparar con el protagonista 3D';
  Object.assign(image.style,{width:'100%',height:'100%',objectFit:'contain',
    transformOrigin:'center center'});
  reference.appendChild(image);
  document.body.appendChild(reference);

  let active=false,mode='model',pose='tpose',yaw=0,referenceUrl='';
  let opacity=.5;
  let imageScale=1,imageX=0,imageY=0;
  function refreshReference(){
    const show=active&&!!referenceUrl&&mode!=='model'&&mode!=='silhouette';
    reference.style.display=show?'block':'none';
    reference.style.width=mode==='side'?'50%':'100%';
    reference.style.opacity=mode==='overlay'?String(opacity):'1';
    image.style.objectPosition=mode==='side'?'center center':'center center';
    image.style.transform=`translate(${imageX}%,${imageY}%) scale(${imageScale})`;
  }
  function setReference(file){
    if(referenceUrl)URL.revokeObjectURL(referenceUrl);
    referenceUrl=file&&file.type.startsWith('image/')?URL.createObjectURL(file):'';
    image.src=referenceUrl;
    refreshReference();
  }
  function setActive(value){active=!!value;refreshReference()}
  function setMode(value){
    if(!['model','side','overlay','reference','silhouette'].includes(value))
      throw new RangeError(`Vista de estudio no admitida: ${value}`);
    mode=value;refreshReference();
  }
  function setYaw(value){yaw=Number(value)||0}
  function setPose(value){
    if(value!=='tpose'&&value!=='idle')throw new RangeError(`Pose de estudio no admitida: ${value}`);
    pose=value;
  }
  function setOpacity(value){opacity=Math.max(0,Math.min(1,Number(value)||0));refreshReference()}
  function setReferenceTransform(name,value){
    if(name==='scale')imageScale=Math.max(.5,Math.min(4,Number(value)||1));
    else if(name==='x')imageX=Math.max(-100,Math.min(100,Number(value)||0));
    else if(name==='y')imageY=Math.max(-100,Math.min(100,Number(value)||0));
    else throw new RangeError(`Ajuste de referencia no admitido: ${name}`);
    refreshReference();
  }
  function render(width,height,time){
    if(!active)return false;
    const halfHeight=Math.max(2.02,actor.getProportions().height*.595);
    const centerY=1.78*actor.root.scale.y;
    const aspect=Math.max(1,width)/Math.max(1,height);
    camera.left=-halfHeight*aspect;
    camera.right=halfHeight*aspect;
    camera.top=halfHeight;
    camera.bottom=-halfHeight;
    camera.updateProjectionMatrix();
    const offset=mode==='side'?-Math.min(halfHeight*aspect*.48,1.65):0;
    camera.position.set(Math.sin(yaw)*9+offset,centerY,Math.cos(yaw)*9);
    camera.lookAt(offset,centerY,0);
    const root=actor.root,parent=root.parent;
    const oldPosition=root.position.clone(),oldRotation=root.rotation.clone();
    const oldVisible=root.visible,oldAnimation=actor.animation;
    try{
      scene.add(root);
      root.visible=mode!=='reference'||!referenceUrl;
      actor.setAnimation(pose);
      actor.update({x:0,z:0},.1,time);
      root.rotation.set(0,0,0);
      scene.overrideMaterial=mode==='silhouette'?silhouetteMaterial:null;
      renderer.render(scene,camera);
    }finally{
      scene.overrideMaterial=null;
      (parent||gameScene).add(root);
      root.position.copy(oldPosition);
      root.rotation.copy(oldRotation);
      root.visible=oldVisible;
      actor.setAnimation(oldAnimation);
    }
    return true;
  }
  function capture(width,height,time){
    if(!active)throw new Error('Abre primero el estudio del protagonista.');
    render(width,height,time);
    return renderer.domElement.toDataURL('image/png');
  }
  function dispose(){
    setReference(null);
    reference.remove();
    silhouetteMaterial.dispose();
  }
  return{render,capture,setReference,setActive,setMode,setYaw,setPose,setOpacity,
    setReferenceTransform,dispose,
    get active(){return active},get hasReference(){return!!referenceUrl}};
}
