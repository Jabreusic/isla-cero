import * as THREE from '../vendor/three/package/build/three.module.js';

// El suelo se agrupa en una sola malla, con juntas calculadas en metros.
export function floorSurface(floor){
  const vertices=[],colors=[];
  const x0=(floor.cx||0)-floor.w/2,z0=(floor.cz||0)-floor.d/2;
  const x1=x0+floor.w,z1=z0+floor.d;
  function rect(a,b,c,d,y,tint){
    if(c<=a||d<=b)return;
    vertices.push(a,y,b,a,y,d,c,y,d,a,y,b,c,y,d,c,y,b);
    for(let i=0;i<6;i++)colors.push(tint.r,tint.g,tint.b);
  }
  rect(x0,z0,x1,z1,.008,new THREE.Color('#776959'));
  for(const zone of floor.zones||[]){
    const type=zone.floorType||floor.fl||'tile';
    const color=new THREE.Color(zone.floorCol||zone.c||'#c4ad91');
    const wood=type==='wood',marble=type==='marble',clay=type==='terracotta';
    if(clay&&!zone.floorCol)color.set('#c97550');
    if(marble&&!zone.floorCol)color.set('#e0e4e9');
    if(type==='concrete'||type==='cement'){
      if(!zone.floorCol)color.set('#a1a8aa');
      rect(Math.max(x0,zone.x),Math.max(z0,zone.z),Math.min(x1,zone.x+zone.w),Math.min(z1,zone.z+zone.d),.014,color);
      continue;
    }
    const w=wood?1.45:marble?.92:clay?.38:.55,d=wood?.22:w;
    const left=Math.max(x0,zone.x),back=Math.max(z0,zone.z);
    const right=Math.min(x1,zone.x+zone.w),front=Math.min(z1,zone.z+zone.d);
    for(let row=0;back+row*d<front;row++){
      const start=left-(wood&&row%2?w*.5:0);
      for(let col=0;start+col*w<right;col++){
        const a=start+col*w,b=back+row*d;
        const shade=type==='check'?((col+row)%2?.24:1.3)
          :1+(((row*7+col*3)%11)-5)*(wood?.035:.012);
        rect(Math.max(left,a)+.006,b+.006,Math.min(right,a+w)-.006,Math.min(front,b+d)-.006,
          .014,color.clone().multiplyScalar(shade));
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true}));
  mesh.receiveShadow=true;
  return mesh;
}

// El terreno ya reserva el rectángulo completo. La galería queda delante de él.
export function fitHomeExterior(model){
  if(!model)return model;
  const wall=model.parts.find(p=>p.id==='walls');
  if(!wall)return model;
  const {x:w,z:d}=model.bounds;
  const delta=d/2-wall.position.z-wall.size.z/2;
  return {...model,parts:model.parts.map(part=>{
    const {id}=part,position={...part.position},size={...part.size};
    if(part===wall){
      position.x=position.z=0;
      size.x=w;size.z=d;
      const bottom=position.y-size.y/2;
      position.y-=bottom/2;size.y+=bottom;
    }else if(id==='porch-deck'||id==='plinth'){
      position.y=-size.y/2;
      if(id==='porch-deck'){position.z=.57;size.z=d+1.14}
    }else if(id==='roof-eave'&&delta>.2){
      size.z=d+1.36;position.z=.5;
    }else if(/^side-win/.test(id)){
      position.x=Math.sign(position.x)*(w/2+.025);
    }else if(position.z>2 && !/^roof-|^patio-/.test(id)){
      position.z+=delta;
    }
    return {...part,position,size};
  })};
}
