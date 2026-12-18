import {terrainHeightAt} from './60-pilot-3d-terrain.mjs';

export const SEA_LEVEL=.74;

export function landBounds(bounds,waterAreas=[]){
  const east=waterAreas.find(area=>area.x0>bounds.x0&&area.x1>=bounds.x1
    &&area.z0<=bounds.z0&&area.z1>=bounds.z1);
  return {...bounds,x1:east?east.x0:bounds.x1};
}

// The eastern beach is narrow enough to wade into. Other edges slope down
// outside the playable area, with a wider apron below the western hills.
function beachWidth(x,z,east){
  const wide=10+2.3*Math.sin(.083*x+.045*z)+1.7*Math.cos(.103*z-.06*x);
  const narrow=1.05+.22*Math.sin(z*.33)+.12*Math.cos(z*.65);
  return wide+(narrow-wide)*east;
}
export function beachHeight(x,z,bounds){
  const edge=terrainHeightAt(bounds.x1,z);
  const t=Math.max(0,(x-bounds.x1)/beachWidth(bounds.x1,z,1));
  return t<=1?edge+(SEA_LEVEL-edge)*t:SEA_LEVEL-Math.min(.85,(t-1)*.72);
}

export function createCoast(THREE,b){
  const positions=[],colors=[],indices=[],stones=[];
  const layers=[0,.38,.76,1,1.65];
  const sand=['#e6c992','#f1d799','#e6ca91','#bd9966','#866d50'];
  const bluff=['#758448','#8f9153','#b7aa73','#95805e','#574f45'];
  const color=new THREE.Color(),other=new THREE.Color();
  function section(x,z,nx,nz){
    const east=nx<1e-6?0:nx,width=beachWidth(x,z,east);
    const ground=terrainHeightAt(x,z)-.005;
    const base=positions.length/3;
    const ridge=(1-east)*(.8+.65*Math.sin(x*.23+z*.31));
    layers.forEach((t,i)=>{
      const y=t<=1?ground+(SEA_LEVEL-ground)*t+(i===1?ridge:0):SEA_LEVEL-.48;
      positions.push(x+nx*width*t,y,z+nz*width*t);
      color.set(bluff[i]).lerp(other.set(sand[i]),east);
      colors.push(color.r,color.g,color.b);
      if(base&&i){
        const k=base+i,a=k-layers.length;
        indices.push(a-1,k,a,k,a-1,k-1);
      }
    });
    if(!east&&Math.sin(x*13.7+z*17.31)>.26){
      const size=.45+1.25*Math.abs(Math.sin(x*.17-z*.31));
      stones.push([x+nx*1.1,ground+ridge*.22,z+nz*1.1,size]);
    }
  }
  const corners=[[b.x1,b.z0],[b.x1,b.z1],[b.x0,b.z1],[b.x0,b.z0]];
  corners.forEach(([x,z],i)=>{
    const [ex,ez]=corners[(i+1)%4],angle=i*Math.PI/2;
    const steps=Math.ceil(Math.hypot(ex-x,ez-z)/2);
    for(let j=0;j<=steps;j++)
      section(x+(ex-x)*j/steps,z+(ez-z)*j/steps,Math.cos(angle),Math.sin(angle));
    for(let j=1;j<12;j++){
      const a=angle+j*Math.PI/24;
      section(ex,ez,Math.cos(a),Math.sin(a));
    }
  });
  section(b.x1,b.z0,1,0);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const coast=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({vertexColors:true}));
  coast.name='coastal-slope';
  const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1),
    new THREE.MeshLambertMaterial({color:'#807966',flatShading:true}),stones.length);
  const pose=new THREE.Object3D();
  stones.forEach(([x,y,z,size],i)=>{
    pose.position.set(x,y,z);
    pose.scale.set(size*1.3,size*.82,size);
    pose.rotation.set(.17*Math.sin(z),i*2.4,.28*Math.cos(x));
    pose.updateMatrix();
    rocks.setMatrixAt(i,pose.matrix);
  });
  coast.add(rocks);
  return coast;
}

export function createOcean(THREE,b,radius){
  const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;
  // Concentrate vertices near the beach. Only the outermost row extends to the horizon.
  const w=b.x1-b.x0+96,d=b.z1-b.z0+96;
  const geometry=new THREE.PlaneGeometry(w,d,Math.ceil(w/3),Math.ceil(d/3));
  geometry.rotateX(-Math.PI/2);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    if(Math.abs(x)>=w/2-.001)p.setX(i,Math.sign(x)*radius);
    if(Math.abs(z)>=d/2-.001)p.setZ(i,Math.sign(z)*radius);
  }
  // Mipmapped noise keeps the small ripples from shimmering at grazing angles.
  const pixels=new Uint8Array(128*128*4);
  let seed=8731;
  for(let i=0;i<pixels.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    pixels[i]=seed>>>24;
  }
  const noise=new THREE.DataTexture(pixels,128,128);
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
  noise.generateMipmaps=true;
  noise.minFilter=THREE.LinearMipmapLinearFilter;
  noise.magFilter=THREE.LinearFilter;
  noise.needsUpdate=true;
  const uniforms={
    uRipple:{value:noise},
    uSeaTime:{value:0},uSeaDay:{value:1},uSeaSun:{value:new THREE.Vector3(0,1,0)},
    uSeaSky:{value:new THREE.Color('#acd9ee')},
    uLand:{value:new THREE.Vector4(b.x0,b.z0,b.x1,b.z1)}
  };
  const material=new THREE.MeshBasicMaterial({color:'#126888',toneMapped:false});
  material.addEventListener('dispose',()=>noise.dispose());
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='uniform float uSeaTime; varying vec3 vSea;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      vec2 seaXZ=(modelMatrix*vec4(position,1.)).xz;
      transformed.y+=.075*sin(dot(seaXZ,vec2(.59,.18))+uSeaTime*1.48)
                   +.045*sin(dot(seaXZ,vec2(.29,-.63))+uSeaTime*1.12);
      vSea=(modelMatrix*vec4(transformed,1.)).xyz;`);
    shader.fragmentShader=`
      uniform float uSeaTime,uSeaDay;
      uniform sampler2D uRipple;
      uniform vec3 uSeaSky,uSeaSun;
      uniform vec4 uLand;
      varying vec3 vSea;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=vSea.xz, edge=clamp(q,uLand.xy,uLand.zw);
      vec2 delta=q-edge;
      float dist=length(delta);
      float east=max(0.,delta.x/max(.001,dist));
      float width=mix(10.+2.3*sin(.083*edge.x+.045*edge.y)+1.7*cos(.103*edge.y-.06*edge.x),
        1.05+.22*sin(edge.y*.33)+.12*cos(edge.y*.65),east);
      float t=uSeaTime;
      vec3 drift=texture2D(uRipple,(q*vec2(.58,.37)+vec2(t*.45,t*.17))/128.).rgb-.5;
      vec3 ripple=texture2D(uRipple,(q*vec2(3.7,1.65)+vec2(t*1.8,-t*.65)+drift.xy)/128.).rgb-.5;
      float swell=sin(dot(q,vec2(.59,.18))+t*1.48+drift.z*3.);
      float chop=drift.x*2.+ripple.y;
      float fine=ripple.x*2.+drift.y;
      float shore=dist-width+.19*chop+.28*swell;
      float light=.085+.915*uSeaDay;
      vec3 viewDir=normalize(cameraPosition-vSea);
      float detail=1.-smoothstep(16.,75.,distance(cameraPosition,vSea));
      vec3 n=normalize(vec3(.055*swell+.13*chop,1.,.18*fine));
      float fresnel=pow(1.-clamp(dot(viewDir,n),0.,1.),4.);
      vec3 deep=diffuseColor.rgb*vec3(.42,.78,.96);
      vec3 water=mix(vec3(.026,.59,.49)*light,deep,smoothstep(0.,24.,shore));
      water*=1.+.035*swell+.13*chop*detail;
      water=mix(water,uSeaSky,.08+.54*fresnel);
      float shine=pow(max(0.,dot(reflect(-viewDir,n),uSeaSun)),125.);
      water+=vec3(1.,.91,.71)*shine*uSeaDay;
      float breaker=abs(shore-.55-.52*sin(t*1.4+.31*edge.y+.27*edge.x));
      float foam=(1.-smoothstep(.07,.58,breaker+.38*ripple.z))*
        smoothstep(-.65,.28,ripple.y+drift.z+.24);
      diffuseColor.rgb=mix(water,vec3(.88,.99,1.)*light,foam);
    `);
  };
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='caribbean-sea';
  mesh.position.set(cx,SEA_LEVEL,cz);
  return {mesh,uniforms};
}
