import * as THREE from '../vendor/three/package/build/three.module.js';

export const INTERIOR_FLOOR_KINDS={
  grout:0,
  wood:1,
  marble:2,
  ceramic:3,
  terracotta:4,
  concrete:5
};

let _cachedFloorPack=null;

function tileHash(ix,iy,period,seed){
  const wx=((ix%period)+period)%period;
  const wy=((iy%period)+period)%period;
  let h=(Math.imul(wx,374761393)^Math.imul(wy,668265263)^Math.imul(seed,1442695041))|0;
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}

function periodicNoise(u,v,freq,seed){
  const fx=u*freq,fy=v*freq;
  const x0=Math.floor(fx),y0=Math.floor(fy);
  const tx=fx-x0,ty=fy-y0;
  const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const n00=tileHash(x0,y0,freq,seed);
  const n10=tileHash(x0+1,y0,freq,seed);
  const n01=tileHash(x0,y0+1,freq,seed);
  const n11=tileHash(x0+1,y0+1,freq,seed);
  return (n00+(n10-n00)*sx)*(1-sy)+(n01+(n11-n01)*sx)*sy;
}

function periodicFbm(u,v,baseFreq,octaves,seed){
  let sum=0,amp=.5,norm=0,freq=baseFreq;
  for(let o=0;o<octaves;o++){
    sum+=periodicNoise(u,v,freq,seed+o*37)*amp;
    norm+=amp;
    amp*=.5;
    freq*=2;
  }
  return sum/norm;
}

/**
 * Genera el pack RGBA 100% tileable para pisos interiores 3D:
 * - R: Madera noble / parquet (vetas longitudinales orgánicas y poros finos)
 * - G: Mármol pulido (vetas minerales fluidas y micro-brillo)
 * - B: Cerámica / porcelanato / terracota (moteado mineral y esmalte)
 * - A: Hormigón pulido y juntas de mortero (grano de llana y agregado fino)
 */
export function createInteriorFloorTexturePack(size=512,anisotropy=8){
  const data=new Uint8Array(size*size*4);
  const twoPi=Math.PI*2;
  for(let y=0;y<size;y++){
    const v=y/size;
    for(let x=0;x<size;x++){
      const u=x/size;
      const idx=(y*size+x)*4;

      // R: Veta de madera de piso (orientada a lo largo de X con anillos suaves)
      const woodWarp=periodicFbm(u,v,4,3,13)*1.9;
      const rings=.5+.5*Math.sin((v*14+woodWarp)*twoPi);
      const fiber=periodicNoise(u*.22,v,64,29)*.48+periodicNoise(u,v,96,47)*.22;
      const woodVal=Math.max(0,Math.min(1,rings*.46+fiber*.44+.10));

      // G: Veteado orgánico de mármol pulido
      const veinWarp=periodicFbm(u,v,4,4,73)*3.1;
      const veinRaw=Math.abs(Math.sin((u*2.5+v*1.5+veinWarp)*Math.PI));
      const vein=Math.pow(veinRaw,.32);
      const marbleCloud=periodicFbm(u,v,6,3,109);
      const marbleVal=Math.max(0,Math.min(1,vein*.62+marbleCloud*.32+.06));

      // B: Cerámica esmaltada / terracota (moteado mineral fino y textura de arcilla)
      const tileMacro=periodicFbm(u,v,6,3,139);
      const tileSpeck=periodicNoise(u,v,48,163)*.55+periodicNoise(u,v,96,191)*.45;
      const ceramicVal=Math.max(0,Math.min(1,tileMacro*.52+tileSpeck*.42+.06));

      // A: Hormigón pulido y junta de cemento
      const concMacro=periodicFbm(u,v,8,3,223);
      const concGrit=periodicNoise(u,v,64,251)*.58+periodicNoise(u,v,128,277)*.42;
      const concVal=Math.max(0,Math.min(1,concMacro*.42+concGrit*.54+.04));

      data[idx]=Math.round(woodVal*255);
      data[idx+1]=Math.round(marbleVal*255);
      data[idx+2]=Math.round(ceramicVal*255);
      data[idx+3]=Math.round(concVal*255);
    }
  }
  const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=true;
  texture.anisotropy=anisotropy;
  texture.needsUpdate=true;
  return texture;
}

function getSharedFloorPack(){
  if(!_cachedFloorPack){
    const perf=typeof window!=='undefined'&&typeof window.getPerfProfile==='function'
      ?window.getPerfProfile():{low:false,ultraLow:false};
    _cachedFloorPack=createInteriorFloorTexturePack(perf.mobile3D?.materialPackSize??((perf.low||perf.ultraLow)?256:512),perf.mobile3D?.anisotropy??8);
  }
  return _cachedFloorPack;
}

export function classifyInteriorFloorKind(type){
  if(type==='wood')return INTERIOR_FLOOR_KINDS.wood;
  if(type==='marble')return INTERIOR_FLOOR_KINDS.marble;
  if(type==='terracotta')return INTERIOR_FLOOR_KINDS.terracotta;
  if(type==='concrete'||type==='cement')return INTERIOR_FLOOR_KINDS.concrete;
  return INTERIOR_FLOOR_KINDS.ceramic;
}

export function applyInteriorFloorShader(shader,texturePack){
  shader.uniforms.uInteriorFloorPack={value:texturePack};

  shader.vertexShader=shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
attribute float aFloorKind;
varying vec3 vFloorLocalPos;
varying float vFloorKind;`
  );
  shader.vertexShader=shader.vertexShader.replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
vFloorLocalPos = position;
vFloorKind = aFloorKind;`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vFloorLocalPos;
varying float vFloorKind;
uniform sampler2D uInteriorFloorPack;

float sampleInteriorFloorChannel(vec2 xz, float kind){
  if (kind < 0.5) return texture2D(uInteriorFloorPack, xz * 1.45).a;      // grout
  if (kind < 1.5) return texture2D(uInteriorFloorPack, xz * vec2(0.52, 1.35)).r; // wood
  if (kind < 2.5) return texture2D(uInteriorFloorPack, xz * 0.42).g;      // marble
  if (kind < 3.5) return texture2D(uInteriorFloorPack, xz * 0.95).b;      // ceramic
  if (kind < 4.5) return texture2D(uInteriorFloorPack, xz * 1.25).b;      // terracotta
  return texture2D(uInteriorFloorPack, xz * 0.68).a;                      // concrete
}`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#include <color_fragment>
     float fMicro = sampleInteriorFloorChannel(vFloorLocalPos.xz, vFloorKind);
     float fMacro = sampleInteriorFloorChannel(vFloorLocalPos.xz * 0.27 + vec2(3.1, 7.4), vFloorKind);
     float fSpec = 0.25;

     if (vFloorKind < 0.5) {
       // Juntas de mortero / base
       diffuseColor.rgb *= mix(0.80, 1.06, fMicro);
       fSpec = 0.08;
     } else if (vFloorKind < 1.5) {
       // Madera noble / parquet con barniz satinado
       diffuseColor.rgb *= mix(0.80, 1.15, fMicro * 0.78 + fMacro * 0.22);
       fSpec = 0.58;
     } else if (vFloorKind < 2.5) {
       // Mármol pulido con vetas sutiles y brillo alto
       vec3 veinTint = mix(vec3(0.84, 0.86, 0.90), vec3(1.06, 1.06, 1.05), fMicro);
       diffuseColor.rgb *= mix(vec3(1.0), veinTint, 0.85);
       fSpec = 1.45;
     } else if (vFloorKind < 3.5) {
       // Cerámica / loseta esmaltada
       diffuseColor.rgb *= mix(0.90, 1.09, fMicro * 0.75 + fMacro * 0.25);
       fSpec = 0.95;
     } else if (vFloorKind < 4.5) {
       // Terracota rústica mate
       diffuseColor.rgb *= mix(0.82, 1.14, fMicro * 0.72 + fMacro * 0.28);
       fSpec = 0.22;
     } else {
       // Hormigón / cemento pulido
       diffuseColor.rgb *= mix(0.84, 1.13, fMicro * 0.75 + fMacro * 0.25);
       fSpec = 0.42;
     }`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <specularmap_fragment>',
    `#include <specularmap_fragment>
     specularStrength *= fSpec;`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',
    `#include <normal_fragment_maps>
     float fEps = 0.018;
     float fHx = sampleInteriorFloorChannel(vFloorLocalPos.xz + vec2(fEps, 0.0), vFloorKind);
     float fHz = sampleInteriorFloorChannel(vFloorLocalPos.xz + vec2(0.0, fEps), vFloorKind);
     float fRelief = (vFloorKind > 1.5 && vFloorKind < 2.5) ? 0.35
       : (vFloorKind > 2.5 && vFloorKind < 3.5) ? 0.52 : 0.95;
     vec3 fWorldPerturb = vec3((fMicro - fHx) * fRelief, 0.0, (fMicro - fHz) * fRelief);
     vec3 fViewPerturb = (viewMatrix * vec4(fWorldPerturb, 0.0)).xyz;
     normal = normalize(normal + fViewPerturb);`
  );
}

// El suelo se agrupa en una sola malla, con juntas calculadas en metros y relieve 3D por zona.
export function floorSurface(floor){
  const vertices=[],colors=[],kinds=[];
  const x0=(floor.cx||0)-floor.w/2,z0=(floor.cz||0)-floor.d/2;
  const x1=x0+floor.w,z1=z0+floor.d;
  function rect(a,b,c,d,y,tint,kind){
    if(c<=a||d<=b)return;
    vertices.push(a,y,b,a,y,d,c,y,d,a,y,b,c,y,d,c,y,b);
    for(let i=0;i<6;i++){
      colors.push(tint.r,tint.g,tint.b);
      kinds.push(kind);
    }
  }
  rect(x0,z0,x1,z1,.008,new THREE.Color('#776959'),INTERIOR_FLOOR_KINDS.grout);
  for(const zone of floor.zones||[]){
    const type=zone.floorType||floor.fl||'tile';
    const kind=classifyInteriorFloorKind(type);
    const color=new THREE.Color(zone.floorCol||zone.c||'#c4ad91');
    const wood=type==='wood',marble=type==='marble',clay=type==='terracotta';
    if(clay&&!zone.floorCol)color.set('#c97550');
    if(marble&&!zone.floorCol)color.set('#e0e4e9');
    if(type==='concrete'||type==='cement'){
      if(!zone.floorCol)color.set('#a1a8aa');
      rect(Math.max(x0,zone.x),Math.max(z0,zone.z),Math.min(x1,zone.x+zone.w),Math.min(z1,zone.z+zone.d),.014,color,kind);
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
          .014,color.clone().multiplyScalar(shade),kind);
      }
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('aFloorKind',new THREE.Float32BufferAttribute(kinds,1));
  geometry.computeVertexNormals();
  const pack=getSharedFloorPack();
  const mat=new THREE.MeshPhongMaterial({
    vertexColors:true,
    specular:'#d5dde6',
    shininess:46
  });
  mat.onBeforeCompile=shader=>applyInteriorFloorShader(shader,pack);
  mat.customProgramCacheKey=()=>'isla-interior-floor-3d-v1';
  const mesh=new THREE.Mesh(geometry,mat);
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
