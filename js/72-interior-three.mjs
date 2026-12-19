import {surfaceColor} from './60-pilot-materials.mjs';
import * as THREE from '../vendor/three/package/build/three.module.js';
import {interiorWallSections,interiorObjectPose,interiorObjectPlacement,interiorObjectVerticalLayout} from './60-pilot-3d-interior.mjs?v=9';
import {floorSurface} from './72-interior-surfaces.mjs';

export function createInteriorView(editor){
  const canvas=editor.canvas,fl=editor.floor;
  const floor={...fl,cx:fl.cx||0,cz:fl.cz||0};
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
  renderer.setClearColor(0x101d2c);
  const scene=new THREE.Scene(),room=new THREE.Group();
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,500);
  const sun=new THREE.DirectionalLight(0xfff4dd,2.05);
  sun.position.set(-6,11,5);
  scene.add(room,sun,new THREE.HemisphereLight(0xffffff,0xa5bfd8,1.9));
  const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
  const shapes=new Map(),materials=new Map();
  const targets=[];
  let surface,finish='',yaw=.56,pitch=.89,zoom=1,raf=0;
  function shape(part){
    const key=part?.shape+':'+(part?.segments||part?.slope||0);
    if(!shapes.has(key)){
      const geometry=part?.shape==='cylinder'?new THREE.CylinderGeometry(.5,.5,1,part.segments||10):new THREE.BoxGeometry();
      if(part?.shape==='wedge'){
        const a=geometry.attributes.position;
        for(let i=0;i<a.count;i++)if(a.getY(i)>0&&a.getZ(i)>0)a.setY(i,.5-(part.slope||0));
        geometry.computeVertexNormals();
      }
      shapes.set(key,geometry);
    }
    return shapes.get(key);
  }
  function material(color,opacity=1){
    const surface=surfaceColor(color);
    color=surface.color;opacity*=surface.opacity;
    const key=color+':'+opacity;
    if(!materials.has(key))materials.set(key,new THREE.MeshLambertMaterial({
      color,opacity,transparent:opacity<1,depthWrite:opacity===1
    }));
    return materials.get(key);
  }
  function mesh(parent,x,y,z,w,h,d,mat,part){
    const object=new THREE.Mesh(shape(part),mat);
    object.position.set(x,y,z);object.scale.set(w,h,d);parent.add(object);
    return object;
  }
  function box(x,y,z,w,h,d,color,alpha){
    return mesh(room,x,y,z,w,h,d,material(color,alpha));
  }
  function furniture(entry,objects){
    const o=entry.obj,pose=interiorObjectPose(o),dims=pose.bounds;
    const key=editor.modelKey(o),model=window.ISLA_MODEL_DATA?.models['furniture:'+key];
    const layout=interiorObjectVerticalLayout(o,key,model,objects,pose);
    const pos=interiorObjectPlacement(o,floor,pose);
    const group=new THREE.Group();
    group.position.set(pos.x,layout.baseY,pos.z);
    group.rotation.y=pose.rotationY;room.add(group);
    if(layout.stand)box(pos.x,.4,pos.z,pose.footprint.x+.1,.8,pose.footprint.z+.1,'#798897');
    const body=o.c||'#8295a4';
    if(model?.parts?.length){
      group.scale.set(dims.x/model.bounds.x,layout.height/model.bounds.y,dims.z/model.bounds.z);
      if(model.keepProportions)group.scale.setScalar(Math.min(...group.scale.toArray()));
      for(const p of model.parts){
        const a=p.position,s=p.size;
        const mats=['right','left','top','bottom','front','back'].map(side=>{
          let color=p.faces?.[side]||body;
          if(color.startsWith('@'))color='#'+new THREE.Color(body).multiplyScalar(
            color==='@body-dark'?.72:color==='@body-light'?1.16:1).getHexString();
          return material(color);
        });
        const item=mesh(group,a.x,a.y,a.z,s.x,s.y,s.z,p.shape==='cylinder'?[mats[4],mats[2],mats[3]]:mats,p);
        item.rotation.x=p.tiltX||0;
      }
    }else mesh(group,0,layout.height/2,0,dims.x,layout.height,dims.z,material(body));
    if(entry.source)for(const child of group.children){child.userData.entry=entry;targets.push(child)}
  }
  function render(){
    raf=0;
    const {w,d,cx,cz}=floor;
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    renderer.setSize(width,height,false);
    const aspect=width/height,dx=Math.sin(yaw),dz=Math.cos(yaw);
    const span=Math.max((w*Math.abs(dz)+d*Math.abs(dx))/aspect,
      (d*Math.abs(dz)+w*Math.abs(dx))*Math.sin(pitch)+2.8*Math.cos(pitch))*.57/zoom;
    camera.left=-span*aspect;camera.right=span*aspect;camera.top=span;camera.bottom=-span;
    camera.position.set(cx+dx*60*Math.cos(pitch),1.1+60*Math.sin(pitch),cz+dz*60*Math.cos(pitch));
    camera.lookAt(cx,1.1,cz);camera.updateProjectionMatrix();
    targets.length=0;room.clear();
    const signature=JSON.stringify([fl.fl,fl.zones]);
    if(signature!==finish){
      surface?.geometry.dispose();surface?.material.dispose();
      surface=floorSurface(fl);finish=signature;
    }
    room.add(surface);
    box(cx,-.105,cz,w,.21,d,'#485366');
    const step=editor.cellSize();
    for(let i=0;i<=w/step;i++)box(cx-w/2+i*step,.019,cz,.009,.004,d,'#faf5dd',.32);
    for(let i=0;i<=d/step;i++)box(cx,.019,cz-d/2+i*step,w,.004,.009,'#faf5dd',.32);
    const zone=fl.zones[editor.zone];
    if(zone)box(zone.x+zone.w/2,.024,zone.z+zone.d/2,zone.w,.004,zone.d,'#72edf1',.09);
    for(const wall of interiorWallSections(floor)){
      const near={north:dz,south:-dz,east:dx,west:-dx}[wall.side]>.01;
      if(near&&wall.y>2)continue;
      const h=near?.14:wall.h;
      box(wall.x,near?h/2:wall.y,wall.z,wall.w,h,wall.d,fl.wc||'#fef3c7');
      if(!near&&wall.y<2)box(wall.x,.09,wall.z,wall.w+.045,.17,wall.d+.045,'#735c49');
    }
    fl.walls.forEach(([a,b,c,d,h,color],i)=>{
      const wall=box((a+c)/2,(h||2.4)/2,(b+d)/2,Math.max(.08,c-a),h||2.4,Math.max(.08,d-b),
        editor.wall===i?'#fbbf24':color||fl.wc,.55);
      wall.userData.wall=i;targets.push(wall);
    });
    const entries=editor.items();
    const objects=entries.map(e=>e.obj);
    for(const entry of entries){
      const selected=editor.selected?.source===entry.source&&editor.selected.id===entry.id;
      if(selected&&editor.dragGhost)continue;
      furniture(entry,objects);
    }
    for(const o of fl.st){
      if(o.k==='door'||o.k==='stairs')box(o.x,.032,o.z,o.w||1,.04,o.d||1,'#f4b753');
    }
    const ghost=editor.pending||editor.dragGhost;
    const focus=ghost||editor.selected?.obj;
    if(ghost)furniture({obj:ghost},objects);
    if(focus){
      const err=ghost&&editor.valid(focus,editor.selected);
      const color=err?'#ff4343':ghost?'#24e697':'#ffbd35';
      const b=editor.cellBounds(focus);
      box((b.x0+b.x1)/2,.044,(b.z0+b.z1)/2,b.x1-b.x0+.08,.045,b.z1-b.z0+.08,color,.78);
      if(ghost)editor.root.querySelector('[data-ie-status]').textContent=err||'Ubicación válida';
    }
    renderer.render(scene,camera);
  }
  function draw(){if(!raf)raf=requestAnimationFrame(render)}
  function cast(e){
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    return ray;
  }
  function control(action){
    if(action==='reset'){yaw=.56;pitch=.89;zoom=1}
    if(action==='top')pitch=pitch>1.5?.89:1.569;
    if(action==='left'||action==='right')yaw+=(action==='left'?-1:1)*Math.PI/4;
    if(action==='in'||action==='out')zoom=THREE.MathUtils.clamp(zoom*(action==='in'?1.16:1/1.16),.65,3);
    draw();
  }
  canvas.addEventListener('wheel',e=>{e.preventDefault();control(e.deltaY<0?'in':'out')},{passive:false});
  const observer=new ResizeObserver(draw);observer.observe(canvas);
  render();
  return {draw,control,
    point:e=>cast(e).ray.intersectPlane(plane,new THREE.Vector3()),
    pick:e=>cast(e).intersectObjects(targets,false)[0]?.object.userData,
    dispose(){
      observer.disconnect();cancelAnimationFrame(raf);
      surface?.geometry.dispose();surface?.material.dispose();
      shapes.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
      renderer.dispose();renderer.forceContextLoss();
    }
  };
}
