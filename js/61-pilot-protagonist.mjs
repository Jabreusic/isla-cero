const DEFAULT_COLORS={
  skin:'#c77b3f',
  hair:'#111111',
  shirt:'#176fc0',
  pants:'#172033',
  shoes:'#111111',
  white:'#fff8eb',
  blush:'#d58561',
  outline:'#11100f'
};

const EXPRESSIONS=['neutral','happy','annoyed','sad','surprised','scared','tired','talking'];
const ANIMATIONS=['idle','walk','run','turn','sit','jump','talk','wave','tpose'];
const HAIR_STYLES=['short','afro','long','bun'];
const EYE_STYLES=['round','wide','narrow'];
const NOSE_STYLES=['small','round','broad'];
const BROW_STYLES=['natural','thick','angled'];
const BEARD_STYLES=['none','stubble','mustache','goatee','full'];
const ACCESSORY_STYLES=['none','glasses','shades','headband'];
const ACTION_ANIMATIONS={
  idle:'idle',walk:'walk',run:'run',turn:'turn',sit:'sit',sit_chair:'sit',sit_floor:'sit',toilet:'sit',sleep:'sit',lie:'sit',
  crouch:'sit',tired:'idle',jump:'jump',talk:'talk',talking:'talk',phone:'talk',interact:'talk',
  wave:'wave',cheer:'wave',dance:'wave',give:'wave',receive:'wave',
  handshake:'wave',pay:'wave',eat:'talk',drink:'talk',think:'talk',doubt:'talk',
  aim:'idle',block:'idle',punch:'wave',hit:'wave',push:'wave',dodge:'turn',panic:'wave',
  breathe:'idle',look_around:'idle',sniff_armpit:'wave',hot:'wave',cold:'idle',bad_smell:'wave',
  argue:'talk',fall:'sit',down:'sit',dazed:'sit',ride:'sit',drive:'sit',
  work:'wave',wrench:'wave',hammer:'wave',sweep:'walk',laundry:'wave',
  wash:'wave',cook:'wave',shower:'idle',swim:'walk',smoke:'talk',carry:'walk',
  counter:'idle',knock:'wave',slam:'wave',use:'wave',
  sf_stance:'idle',sf_jab_l:'wave',sf_cross_r:'wave',sf_body_l:'wave',sf_body_r:'wave',
  sf_hook_l:'wave',sf_hook_r:'wave',sf_uppercut:'wave',sf_charge_l:'wave',sf_charge_r:'wave',
  sf_shove:'wave',sf_feint:'wave',sf_guard_hi:'idle',sf_guard_lo:'sit',
  sf_dodge_l:'turn',sf_dodge_r:'turn',sf_lean_back:'turn',sf_step_back:'turn',
  sf_hit_hi:'wave',sf_hit_lo:'sit',sf_stunned:'turn',sf_fatigued:'idle',
  sf_knockdown:'sit',sf_surrender:'wave',sf_counter:'wave'
};
export const PROTAGONIST_ART_CONTROLS=[
  {group:'Cabeza y rostro',key:'headWidth',label:'Anchura cabeza',min:.7,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'headHeight',label:'Altura cabeza',min:.75,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'headDepth',label:'Profundidad cabeza',min:.75,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'headLift',label:'Altura de cabeza',min:-.25,max:.25,step:.005,value:0},
  {group:'Cabeza y rostro',key:'hairVolume',label:'Volumen de cabello',min:.7,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'hairDepth',label:'Profundidad cabello',min:.7,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'fringeY',label:'Altura del flequillo',min:-.14,max:.14,step:.005,value:0},
  {group:'Cabeza y rostro',key:'fringeWidth',label:'Anchura flequillo',min:.7,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'sideburnLength',label:'Largo de patillas',min:.6,max:1.5,step:.01,value:1},
  {group:'Cabeza y rostro',key:'eyeSpacing',label:'Separación de ojos',min:.15,max:.32,step:.005,value:.225},
  {group:'Cabeza y rostro',key:'eyeY',label:'Altura de ojos',min:-.1,max:.1,step:.005,value:0},
  {group:'Cabeza y rostro',key:'eyeSize',label:'Tamaño de ojos',min:.65,max:1.3,step:.01,value:1},
  {group:'Cabeza y rostro',key:'browY',label:'Altura de cejas',min:-.1,max:.1,step:.005,value:0},
  {group:'Cabeza y rostro',key:'browWidth',label:'Ancho de cejas',min:.6,max:1.5,step:.01,value:1},
  {group:'Orejas',key:'leftEarX',label:'Oreja izquierda X',min:-1,max:-.35,step:.005,value:-.635},
  {group:'Orejas',key:'leftEarY',label:'Oreja izquierda Y',min:-.4,max:.4,step:.005,value:-.015},
  {group:'Orejas',key:'leftEarZ',label:'Oreja izquierda Z',min:-.35,max:.45,step:.005,value:.025},
  {group:'Orejas',key:'rightEarX',label:'Oreja derecha X',min:.35,max:1,step:.005,value:.635},
  {group:'Orejas',key:'rightEarY',label:'Oreja derecha Y',min:-.4,max:.4,step:.005,value:-.015},
  {group:'Orejas',key:'rightEarZ',label:'Oreja derecha Z',min:-.35,max:.45,step:.005,value:.025},
  {group:'Orejas',key:'earSize',label:'Tamaño orejas (0 oculta)',min:0,max:1.8,step:.01,value:1},
  {group:'Cabeza y rostro',key:'mouthY',label:'Altura de boca',min:-.1,max:.1,step:.005,value:0},
  {group:'Cabeza y rostro',key:'mouthWidth',label:'Anchura de boca',min:.65,max:1.4,step:.01,value:1},
  {group:'Cuerpo base',key:'overallScale',label:'Escala total',min:.7,max:1.4,step:.01,value:1},
  {group:'Cuerpo base',key:'baseTorsoWidth',label:'Anchura torso base',min:.55,max:1.35,step:.01,value:1},
  {group:'Cuerpo base',key:'baseTorsoHeight',label:'Altura torso base',min:.6,max:1.35,step:.01,value:1},
  {group:'Cuerpo base',key:'baseTorsoDepth',label:'Profundidad torso base',min:.55,max:1.35,step:.01,value:1},
  {group:'Cuerpo base',key:'waistWidth',label:'Anchura cintura',min:.55,max:1.3,step:.01,value:1},
  {group:'Cuerpo base',key:'neckLength',label:'Largo de cuello',min:0,max:.3,step:.005,value:.12},
  {group:'Cuerpo base',key:'neckWidth',label:'Grosor de cuello',min:.65,max:1.5,step:.01,value:1},
  {group:'Cuerpo base',key:'chestWidth',label:'Anchura de pecho',min:.55,max:1.4,step:.01,value:1},
  {group:'Cuerpo base',key:'hipCurve',label:'Curva de cadera',min:.7,max:1.4,step:.01,value:1},
  {group:'Sudadera',key:'torsoWidth',label:'Anchura de sudadera',min:.75,max:1.3,step:.01,value:1},
  {group:'Sudadera',key:'torsoLength',label:'Largo de sudadera',min:.8,max:1.25,step:.01,value:1},
  {group:'Sudadera',key:'torsoDepth',label:'Grosor de sudadera',min:.75,max:1.3,step:.01,value:1},
  {group:'Brazos y manos',key:'shoulderWidth',label:'Anchura de hombros',min:.6,max:1.3,step:.01,value:1},
  {group:'Brazos y manos',key:'shoulderHeight',label:'Altura de hombros',min:-.15,max:.15,step:.005,value:0},
  {group:'Brazos y manos',key:'armLength',label:'Largo de brazos',min:.8,max:1.3,step:.01,value:1},
  {group:'Brazos y manos',key:'upperArmWidth',label:'Grosor brazo superior',min:.65,max:1.45,step:.01,value:1},
  {group:'Brazos y manos',key:'forearmWidth',label:'Grosor antebrazo',min:.65,max:1.45,step:.01,value:1},
  {group:'Brazos y manos',key:'handSize',label:'Tamaño de manos',min:.7,max:1.35,step:.01,value:1},
  {group:'Brazos y manos',key:'sleeveWidth',label:'Anchura de mangas',min:.7,max:1.3,step:.01,value:1},
  {group:'Brazos y manos',key:'tposeAngle',label:'Ángulo de brazos',min:.6,max:1.7,step:.01,value:1.1},
  {group:'Piernas',key:'legLength',label:'Largo de piernas',min:.65,max:1.2,step:.01,value:1},
  {group:'Piernas',key:'thighLength',label:'Largo de muslos',min:.75,max:1.3,step:.01,value:1},
  {group:'Piernas',key:'shinLength',label:'Largo de pantorrillas',min:.75,max:1.3,step:.01,value:1},
  {group:'Piernas',key:'legSpacing',label:'Separación de piernas',min:.12,max:.3,step:.005,value:.17},
  {group:'Piernas',key:'thighWidth',label:'Grosor de muslos',min:.7,max:1.4,step:.01,value:1},
  {group:'Piernas',key:'shinWidth',label:'Grosor de pantorrillas',min:.7,max:1.4,step:.01,value:1},
  {group:'Piernas',key:'pantsWidth',label:'Anchura del pantalón',min:.75,max:1.3,step:.01,value:1},
  {group:'Prendas',key:'pocketWidth',label:'Anchura del bolsillo',min:.7,max:1.6,step:.01,value:1},
  {group:'Prendas',key:'pocketHeight',label:'Altura del bolsillo',min:.7,max:1.7,step:.01,value:1},
  {group:'Prendas',key:'pocketY',label:'Altura del bolsillo',min:-.16,max:.16,step:.005,value:0},
  {group:'Prendas',key:'cordLength',label:'Largo de cordones',min:.7,max:1.4,step:.01,value:1},
  {group:'Prendas',key:'hoodDepth',label:'Volumen de capucha',min:.7,max:1.4,step:.01,value:1},
  {group:'Prendas',key:'shoeWidth',label:'Anchura zapatillas',min:.75,max:1.3,step:.01,value:1},
  {group:'Prendas',key:'shoeLength',label:'Largo zapatillas',min:.75,max:1.3,step:.01,value:1}
];
const SHARED_USER_PRESET={
  params:{
    headWidth:.87,headHeight:.93,headDepth:1.06,headLift:0,
    hairVolume:1.08,hairDepth:1.03,fringeY:-.115,fringeWidth:.83,
    sideburnLength:.63,eyeSpacing:.24,eyeY:.08,eyeSize:1.05,
    browY:.045,browWidth:1.18,
    leftEarX:-.7,leftEarY:-.115,leftEarZ:.035,
    rightEarX:.685,rightEarY:-.135,rightEarZ:-.18,earSize:1.37,
    mouthY:-.015,mouthWidth:1.17,overallScale:.97,
    baseTorsoWidth:.55,baseTorsoHeight:.85,baseTorsoDepth:.7,
    waistWidth:.66,neckLength:.085,neckWidth:1.19,chestWidth:1.1,hipCurve:.85,
    torsoWidth:.75,torsoLength:.85,torsoDepth:1.05,
    shoulderWidth:1.01,shoulderHeight:-.065,armLength:1.04,
    upperArmWidth:.78,forearmWidth:.88,handSize:1.26,sleeveWidth:1.12,
    tposeAngle:1.54,legLength:.89,thighLength:1.07,shinLength:1.04,
    legSpacing:.15,thighWidth:1.11,shinWidth:1,pantsWidth:.92,
    pocketWidth:1.3,pocketHeight:1.36,pocketY:.04,cordLength:1.12,
    hoodDepth:.8,shoeWidth:.96,shoeLength:.99
  },
  colors:{skin:'#c77b3f',hair:'#262626',shirt:'#176fc0',pants:'#172033',
    shoes:'#111111',white:'#fff8eb',blush:'#d58561',outline:'#11100f'},
  visiblePieces:{hair:true,hoodie:true,pants:true,shoes:true},
  faceControls:{eye:.86,pupil:-.02,lids:0,brows:.1,mouth:.36},
  expression:'neutral',outlineWidth:.025,toon:true
};
const MATERIAL_CACHE=new WeakMap();
const GRADIENT_CACHE=new WeakMap();
const GEOMETRY_CACHE=new WeakMap();

function shared(cache,engine,key,create){
  let values=cache.get(engine);
  if(!values){values=new Map();cache.set(engine,values)}
  if(!values.has(key))values.set(key,create());
  return values.get(key);
}

function toonGradient(THREE){
  return shared(GRADIENT_CACHE,THREE,'three-stop',()=>{
    const data=new Uint8Array([145,205,255]);
    const texture=new THREE.DataTexture(data,3,1,THREE.RedFormat);
    texture.minFilter=THREE.NearestFilter;
    texture.magFilter=THREE.NearestFilter;
    texture.generateMipmaps=false;
    texture.needsUpdate=true;
    return texture;
  });
}

function makeMaterial(THREE,color,kind='toon'){
  const key=`${kind}:${color}`;
  return shared(MATERIAL_CACHE,THREE,key,()=>{
    if(kind==='outline')return new THREE.MeshBasicMaterial({color,side:THREE.BackSide});
    if(kind==='flat')return new THREE.MeshBasicMaterial({color});
    return new THREE.MeshToonMaterial({color,gradientMap:toonGradient(THREE)});
  });
}

function createScreenOutlineMaterial(THREE,color){
  return new THREE.ShaderMaterial({
    uniforms:{
      uColor:{value:new THREE.Color(color)},
      uWidth:{value:4},
      uViewport:{value:new THREE.Vector2(1280,720)}
    },
    vertexShader:`
      uniform float uWidth;
      uniform vec2 uViewport;
      void main(){
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        vec3 viewNormal=normalize(normalMatrix*normal);
        vec2 direction=(projectionMatrix*vec4(viewNormal,0.0)).xy;
        float magnitude=length(direction);
        if(magnitude>0.00001)
          clip.xy+=(direction/magnitude)*(2.0*uWidth/uViewport)*clip.w;
        gl_Position=clip;
      }
    `,
    fragmentShader:`
      uniform vec3 uColor;
      void main(){gl_FragColor=vec4(uColor,1.0);}
    `,
    side:THREE.BackSide,
    depthWrite:false
  });
}

function darkenHex(color,factor=.78){
  const channels=color.slice(1).match(/../g);
  return '#'+channels.map(channel=>Math.round(parseInt(channel,16)*factor)
    .toString(16).padStart(2,'0')).join('');
}

function geometry(THREE,key,create){
  return shared(GEOMETRY_CACHE,THREE,key,create);
}

function sphereGeometry(THREE,width=32,height=24){
  return geometry(THREE,`sphere:${width}:${height}`,()=>new THREE.SphereGeometry(1,width,height));
}

function roundedPanelGeometry(THREE,width,height,radius,depth){
  const key=`panel:${width}:${height}:${radius}:${depth}`;
  return geometry(THREE,key,()=>{
    const shape=new THREE.Shape();
    const x=-width/2,y=-height/2,r=radius;
    shape.moveTo(x+r,y);
    shape.lineTo(x+width-r,y);
    shape.quadraticCurveTo(x+width,y,x+width,y+r);
    shape.lineTo(x+width,y+height-r);
    shape.quadraticCurveTo(x+width,y+height,x+width-r,y+height);
    shape.lineTo(x+r,y+height);
    shape.quadraticCurveTo(x,y+height,x,y+height-r);
    shape.lineTo(x,y+r);
    shape.quadraticCurveTo(x,y,x+r,y);
    const result=new THREE.ExtrudeGeometry(shape,{
      depth,bevelEnabled:true,bevelSegments:2,steps:1,
      bevelSize:.018,bevelThickness:Math.min(.018,depth/2),curveSegments:8
    });
    result.translate(0,0,-depth/2);
    result.computeVertexNormals();
    return result;
  });
}

function hoodFlapGeometry(THREE){
  return geometry(THREE,'hood-flap',()=>{
    const shape=new THREE.Shape();
    shape.moveTo(-.36,.1);
    shape.quadraticCurveTo(0,.19,.36,.1);
    shape.quadraticCurveTo(.32,-.08,.22,-.16);
    shape.quadraticCurveTo(0,-.34,-.22,-.16);
    shape.quadraticCurveTo(-.32,-.08,-.36,.1);
    return new THREE.ExtrudeGeometry(shape,{
      depth:.035,bevelEnabled:true,bevelSegments:2,
      bevelSize:.012,bevelThickness:.012,curveSegments:8
    });
  });
}

// A continuous shell gives the haircut its recognizable dark silhouette in
// profile and from behind. The opening is cut from the front of the sphere;
// the hairline rises toward the cheeks instead of ending at the equator.
function hairShellGeometry(THREE){
  return geometry(THREE,'hair-shell-v3',()=>{
    const rings=48,sides=64,vertices=[],indices=[];
    const blend=(top,bottom,y)=>{
      const t=Math.max(0,Math.min(1,(top-y)/(top-bottom)));
      return t*t*(3-2*t);
    };
    for(let ring=0;ring<=rings;ring++){
      const theta=Math.PI*ring/rings;
      const y=Math.cos(theta),radius=Math.sin(theta);
      const opening=y>=.24?0:y>=-.2?.94*blend(.24,-.2,y)
        :y>=-.62?.94+.57*blend(-.2,-.62,y)
          :1.51+.16*blend(-.62,-1,y);
      for(let side=0;side<=sides;side++){
        const angle=opening+(Math.PI*2-2*opening)*side/sides;
        vertices.push(radius*Math.sin(angle),y,radius*Math.cos(angle));
      }
    }
    for(let ring=0;ring<rings;ring++)for(let side=0;side<sides;side++){
      const a=ring*(sides+1)+side,b=a+sides+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
    const shell=new THREE.BufferGeometry();
    shell.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    shell.setIndex(indices);
    shell.computeVertexNormals();
    return shell;
  });
}

function hoodieBodyGeometry(THREE){
  return geometry(THREE,'hoodie-tailored-v1',()=>{
    const profile=[
      [-1,.91,.85],[-.86,1,.96],[-.42,.98,1],
      [0,.95,1],[.53,.94,.92],[.82,.78,.76],[1,.55,.6]
    ];
    const rings=32,sides=64,vertices=[],indices=[];
    for(let ring=0;ring<=rings;ring++){
      const y=-1+2*ring/rings;
      let segment=0;
      while(segment<profile.length-2&&y>profile[segment+1][0])segment++;
      const a=profile[segment],b=profile[segment+1];
      const t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
      const smooth=t*t*(3-2*t);
      const width=a[1]+(b[1]-a[1])*smooth;
      const depth=a[2]+(b[2]-a[2])*smooth;
      for(let side=0;side<=sides;side++){
        const angle=side*Math.PI*2/sides;
        const sin=Math.sin(angle),cos=Math.cos(angle);
        vertices.push(width*Math.sign(sin)*Math.abs(sin)**.82,y,
          depth*Math.sign(cos)*Math.abs(cos)**.82);
      }
    }
    for(let ring=0;ring<rings;ring++)for(let side=0;side<sides;side++){
      const a=ring*(sides+1)+side,b=a+sides+1;
      indices.push(a,a+1,b,a+1,b+1,b);
    }
    const bottom=vertices.length/3;
    vertices.push(0,-1,0);
    const top=vertices.length/3;
    vertices.push(0,1,0);
    const last=rings*(sides+1);
    for(let side=0;side<sides;side++){
      indices.push(bottom,side+1,side);
      indices.push(top,last+side,last+side+1);
    }
    const mesh=new THREE.BufferGeometry();
    mesh.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    mesh.setIndex(indices);
    mesh.computeVertexNormals();
    return mesh;
  });
}

function pocketGeometry(THREE){
  return geometry(THREE,'curved-trapezoid-pocket-v2',()=>{
    const shape=new THREE.Shape();
    shape.moveTo(-.17,.115);
    shape.lineTo(.17,.115);
    shape.quadraticCurveTo(.195,.115,.2,.085);
    shape.lineTo(.235,-.085);
    shape.quadraticCurveTo(.24,-.12,.2,-.12);
    shape.lineTo(-.2,-.12);
    shape.quadraticCurveTo(-.24,-.12,-.235,-.085);
    shape.lineTo(-.2,.085);
    shape.quadraticCurveTo(-.195,.115,-.17,.115);
    const panel=new THREE.ExtrudeGeometry(shape,{depth:.008,steps:1,
      bevelEnabled:true,bevelSegments:2,bevelThickness:.005,
      bevelSize:.006,curveSegments:12});
    panel.translate(0,0,-.004);
    const positions=panel.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i);
      positions.setZ(i,positions.getZ(i)+.1*y-.04*(x/.215)**2);
    }
    positions.needsUpdate=true;
    panel.computeVertexNormals();
    return panel;
  });
}

function pocketBorderGeometry(THREE){
  return geometry(THREE,'hoodie-pocket-border-v2',()=>{
    const edge=[[-.17,.115],[.17,.115],[.2,.08],[.235,-.085],
      [.2,-.12],[-.2,-.12],[-.235,-.085],[-.2,.08]];
    const points=edge.map(([x,y])=>new THREE.Vector3(x,y,
      .013+.1*y-.04*(x/.215)**2));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),48,.012,6,true);
  });
}

function blushTexture(THREE){
  return shared(GRADIENT_CACHE,THREE,'soft-blush-v1',()=>{
    const size=64,data=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const dx=(x+.5-size/2)/(size*.44),dy=(y+.5-size/2)/(size*.44);
      const distance=Math.hypot(dx,dy);
      const alpha=Math.max(0,1-distance*distance);
      const offset=(y*size+x)*4;
      data[offset]=235;data[offset+1]=103;data[offset+2]=86;
      data[offset+3]=Math.round(alpha*142);
    }
    const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
    texture.magFilter=THREE.LinearFilter;
    texture.minFilter=THREE.LinearFilter;
    texture.generateMipmaps=false;
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.needsUpdate=true;
    return texture;
  });
}

function blushGeometry(THREE,side){
  return geometry(THREE,`face-blush-${side}-v1`,()=>{
    const patch=new THREE.PlaneGeometry(.23,.14,16,10);
    const positions=patch.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      const x=side*.39+positions.getX(i),y=-.16+positions.getY(i);
      const cheek=Math.max(0,1-Math.abs(y/.7)*1.5);
      const radiusX=.67*(1+.045*cheek);
      const surface=.58*Math.sqrt(Math.max(.001,1-(x/radiusX)**2-(y/.7)**2));
      positions.setXYZ(i,x,y,surface+.007);
    }
    positions.needsUpdate=true;
    patch.computeVertexNormals();
    return patch;
  });
}

function capsuleGeometry(THREE,radius,length){
  return geometry(THREE,`capsule:${radius}:${length}`,()=>{
    return new THREE.CapsuleGeometry(radius,length,4,10);
  });
}

function createMesh(THREE,records,geometryValue,color,category,options={}){
  const group=new THREE.Group();
  const hull=options.outline===false?null:new THREE.Mesh(
    geometryValue,records.outlineMaterial
  );
  const mesh=new THREE.Mesh(
    geometryValue,makeMaterial(THREE,records.colors[category]||color,
      category==='outline'||!records.toon?'flat':'toon')
  );
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  mesh.userData.colorCategory=category;
  if(hull){
    hull.scale.setScalar(1);
    hull.userData.isOutline=true;
    hull.renderOrder=-1;
    group.add(hull);
    records.outlines.push(hull);
  }
  group.add(mesh);
  records.meshes.push(mesh);
  records.categoryMeshes.get(category).push(mesh);
  group.userData.mainMesh=mesh;
  return group;
}

function attachPart(THREE,records,parent,geometryValue,category,position,scale,options={}){
  const part=createMesh(THREE,records,geometryValue,
    records.colors[category]||DEFAULT_COLORS[category],category,options);
  part.position.set(position[0],position[1],position[2]);
  part.scale.set(scale[0],scale[1],scale[2]);
  parent.add(part);
  return part;
}

function tubeGeometry(THREE,key,points,radius){
  return geometry(THREE,key,()=>{
    const curve=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
    return new THREE.TubeGeometry(curve,16,radius,8,false);
  });
}

function ellipticalSeamGeometry(THREE,key,radiusX,radiusZ,y,tubeRadius){
  return geometry(THREE,key,()=>{
    const points=[];
    for(let i=0;i<32;i++){
      const angle=i*Math.PI*2/32;
      points.push(new THREE.Vector3(Math.sin(angle)*radiusX,y,
        Math.cos(angle)*radiusZ));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points,true),64,
      tubeRadius,6,true);
  });
}

function makeMouth(THREE,records,head,name,points,radius=.022){
  const mouth=createMesh(THREE,records,tubeGeometry(THREE,`mouth:${name}`,points,radius),
    records.colors.outline,'outline',{outline:false});
  mouth.userData.colorCategory='outline';
  head.add(mouth);
  return mouth;
}

function roundedCapsule(THREE,radius,length){
  return capsuleGeometry(THREE,radius,length);
}

export function createCartoonProtagonist(THREE){
  if(!THREE||!THREE.Group||!THREE.MeshToonMaterial)
    throw new TypeError('Se requiere Three.js con MeshToonMaterial.');

  const colors={...DEFAULT_COLORS};
  const records={
    colors,toon:true,outlineScale:1.025,meshes:[],outlines:[],
    categoryMeshes:new Map(),face:{eye:1,pupil:0,lids:0,brows:0,mouth:0},
    expression:'neutral',animation:'idle',action:'idle',fixedRotation:null,
    worldYaw:0,flat2D:false,forcedOrientation:'auto',orientation:'front',
    styles:{hair:'short',eyes:'round',nose:'small',brows:'natural',
      beard:'none',accessory:'none'},
    blinkPhase:0,nextBlink:2.1,disposed:false
  };
  records.outlineMaterial=createScreenOutlineMaterial(THREE,colors.outline);
  for(const key of Object.keys(colors))records.categoryMeshes.set(key,[]);

  const root=new THREE.Group();
  root.name='isla-cero-protagonist-3d';
  root.userData.prototypeOnly=true;
  root.userData.rendererMode='volumetric';
  const pieces={hair:[],hoodie:[],pants:[],shoes:[]};
  const addPiece=(name,part)=>{pieces[name].push(part);return part};
  const baseShorts=[],baseUpperArms=[],baseShoulders=[],baseLegs=[],baseFeet=[];

  const body=new THREE.Group();
  body.position.y=1.7;
  root.add(body);
  const baseTorsoGeometry=sphereGeometry(THREE).clone();
  const baseTorsoPositions=baseTorsoGeometry.getAttribute('position');
  const baseTorsoOriginal=new Float32Array(baseTorsoPositions.array);
  const baseTorso=attachPart(THREE,records,body,baseTorsoGeometry,'skin',
    [0,0,0],[.43,.59,.285]);
  baseTorso.name='base-skin-torso';
  const neck=attachPart(THREE,records,body,roundedCapsule(THREE,.105,.22),'skin',
    [0,.61,0],[1,.88,1]);
  neck.name='base-neck';
  const torsoGeo=hoodieBodyGeometry(THREE);
  const torso=addPiece('hoodie',attachPart(THREE,records,body,torsoGeo,'shirt',
    [0,0,0],[.5,.65,.34]));
  torso.name='rounded-blue-hoodie';
  const hem=addPiece('hoodie',attachPart(THREE,records,body,
    ellipticalSeamGeometry(THREE,'hoodie-hem-v4',.46,.3,-.62,.018),
    'outline',[0,0,0],[1,1,1],{outline:false}));
  hem.name='hoodie-hem-seam';

  const hood=addPiece('hoodie',attachPart(THREE,records,body,sphereGeometry(THREE),'shirt',
    [0,.48,-.28],[.39,.31,.2]));
  hood.name='hood-volume';
  const hoodSeam=addPiece('hoodie',attachPart(THREE,records,body,hoodFlapGeometry(THREE),'shirt',
    [0,.5,-.45],[1,1,1],{outline:false}));
  hoodSeam.rotation.y=Math.PI;
  hoodSeam.name='hood-back-fold';
  hoodSeam.userData.mainMesh.userData.colorOverride=darkenHex(colors.shirt);
  hoodSeam.userData.mainMesh.material=makeMaterial(THREE,
    hoodSeam.userData.mainMesh.userData.colorOverride,records.toon?'toon':'flat');
  addPiece('hoodie',attachPart(THREE,records,body,
    tubeGeometry(THREE,'hoodie-v-neckline',[
      [-.27,.49,.245],[-.18,.45,.28],[0,.34,.34],
      [.18,.45,.28],[.27,.49,.245]
    ],.018),'outline',[0,0,0],[1,1,1],{outline:false})).name='hoodie-front-collar';

  const pocket=addPiece('hoodie',attachPart(THREE,records,body,pocketGeometry(THREE),'shirt',
    [0,-.3,.338],[1,1,1],{outline:false}));
  pocket.name='kangaroo-pocket';
  const pocketOutline=addPiece('hoodie',attachPart(THREE,records,body,
    pocketBorderGeometry(THREE),'outline',
    [0,-.3,.338],[1,1,1],{outline:false}));
  pocketOutline.name='kangaroo-pocket-outline';

  const cordGeometry=roundedCapsule(THREE,.022,.28);
  const cords=[];
  for(const x of [-.11,.11]){
    const cord=addPiece('hoodie',attachPart(THREE,records,body,cordGeometry,'white',
      [x,.16,.346],[1,1,1],{outline:false}));
    cord.name='hood-drawstring';
    cords.push(cord);
  }

  const armParts=[],sleeves=[],forearms=[],hands=[],thumbs=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group();
    arm.position.set(side*.44,.39,0);
    body.add(arm);
    const shoulder=attachPart(THREE,records,arm,sphereGeometry(THREE),'skin',
      [0,-.035,0],[.145,.15,.13]);
    shoulder.name='base-shoulder';
    baseShoulders.push(shoulder);
    const upperArm=attachPart(THREE,records,arm,roundedCapsule(THREE,.08,.24),'skin',
      [side*.025,-.14,0],[1,1,1]);
    upperArm.name='base-upper-arm';
    baseUpperArms.push(upperArm);
    sleeves.push(addPiece('hoodie',attachPart(THREE,records,arm,
      roundedCapsule(THREE,.105,.2),'shirt',
      [side*.015,-.17,0],[1.14,1.08,1.05])));
    const forearm=attachPart(THREE,records,arm,roundedCapsule(THREE,.083,.41),'skin',
      [side*.035,-.525,.015],[1,1,1]);
    forearms.push(forearm);
    const hand=attachPart(THREE,records,arm,sphereGeometry(THREE),'skin',
      [side*.04,-.8,.045],[.105,.115,.1]);
    hand.name='small-rounded-hand';
    hands.push(hand);
    const thumb=attachPart(THREE,records,arm,sphereGeometry(THREE),'skin',
      [-side*.025,-.77,.115],[.047,.06,.052],{outline:false});
    thumb.name='base-thumb';
    thumbs.push(thumb);
    armParts.push(arm);
  }

  const shortsWaist=attachPart(THREE,records,body,sphereGeometry(THREE),'pants',
    [0,-.52,0],[.35,.14,.275]);
  shortsWaist.name='base-shorts-waist';
  baseShorts.push(shortsWaist);
  const legParts=[];
  for(const side of [-1,1]){
    const hip=new THREE.Group();
    hip.position.set(side*.17,-.53,0);
    body.add(hip);
    const shortLeg=attachPart(THREE,records,hip,roundedCapsule(THREE,.115,.13),'pants',
      [0,-.1,0],[1,1,1]);
    shortLeg.name='base-shorts-leg';
    baseShorts.push(shortLeg);
    const upperLeg=attachPart(THREE,records,hip,roundedCapsule(THREE,.088,.41),'skin',
      [0,-.29,0],[1,1,1]);
    upperLeg.name='base-upper-leg';
    baseLegs.push(upperLeg);
    const pantUpper=addPiece('pants',attachPart(THREE,records,hip,
      roundedCapsule(THREE,.13,.37),'pants',[0,-.25,0],[1.1,1.02,1.05]));
    pantUpper.name='pant-upper';
    const knee=new THREE.Group();
    knee.position.y=-.5;
    hip.add(knee);
    const lowerLeg=attachPart(THREE,records,knee,roundedCapsule(THREE,.085,.43),'skin',
      [0,-.24,0],[1,1,1]);
    lowerLeg.name='base-lower-leg';
    baseLegs.push(lowerLeg);
    const pantLower=addPiece('pants',attachPart(THREE,records,knee,
      roundedCapsule(THREE,.115,.39),'pants',[0,-.24,0],[1,1,1]));
    pantLower.name='pant-lower';
    const footPivot=new THREE.Group();
    footPivot.position.y=-.51;
    knee.add(footPivot);
    const foot=attachPart(THREE,records,footPivot,sphereGeometry(THREE),'skin',
      [0,0,.095],[.11,.065,.2]);
    foot.name='base-foot';
    baseFeet.push(foot);
    const sole=addPiece('shoes',attachPart(THREE,records,footPivot,sphereGeometry(THREE),'white',
      [0,0,.1],[.17,.085,.29]));
    sole.name='white-sneaker-sole';
    const shoe=addPiece('shoes',attachPart(THREE,records,footPivot,sphereGeometry(THREE),'shoes',
      [0,.04,.105],[.155,.13,.27]));
    shoe.name='rounded-black-sneaker';
    const toe=addPiece('shoes',attachPart(THREE,records,footPivot,sphereGeometry(THREE),'white',
      [0,.06,.31],[.105,.07,.07],{outline:false}));
    toe.name='white-sneaker-toe';
    for(const [index,y,z] of [[0,.15,.19],[1,.11,.24]]){
      const lace=addPiece('shoes',attachPart(THREE,records,footPivot,
        roundedCapsule(THREE,.012,.11),'white',[0,y,z],[1,1,1],{outline:false}));
      lace.rotation.z=Math.PI/2;
      lace.name=`white-sneaker-lace-${index}`;
    }
    legParts.push({hip,knee,upperLeg,lowerLeg,pantUpper,pantLower,footPivot});
  }

  const headPivot=new THREE.Group();
  headPivot.position.set(0,2.14,0);
  headPivot.scale.set(.96,.94,.96);
  root.add(headPivot);
  const head=new THREE.Group();
  head.position.y=.68;
  headPivot.add(head);
  const headGeo=geometry(THREE,'soft-head',()=>{
    const result=new THREE.SphereGeometry(1,64,48);
    const positions=result.getAttribute('position');
    for(let i=0;i<positions.count;i++){
      const y=positions.getY(i);
      const cheek=Math.max(0,1-Math.abs(y)*1.5);
      positions.setX(i,positions.getX(i)*(1+.045*cheek));
    }
    positions.needsUpdate=true;
    result.computeVertexNormals();
    return result;
  });
  attachPart(THREE,records,head,headGeo,'skin',[0,0,0],[.67,.7,.58]).name='warm-brown-face';

  const faceFeatures=new THREE.Group();
  faceFeatures.name='independent-face-features';
  head.add(faceFeatures);
  const ears=[];
  for(const side of [-1,1]){
    const ear=attachPart(THREE,records,head,sphereGeometry(THREE),'skin',
      [side*.635,-.015,.025],[.105,.125,.095]);
    ear.name=side<0?'left-ear':'right-ear';
    ears.push(ear);
    const cheek=new THREE.Mesh(blushGeometry(THREE,side),new THREE.MeshBasicMaterial({
      map:blushTexture(THREE),transparent:true,depthWrite:false,
      side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1
    }));
    cheek.name='subtle-blush';
    faceFeatures.add(cheek);
  }

  const eyeParts=[];
  const browParts=[];
  for(const side of [-1,1]){
    const eye=new THREE.Group();
    eye.name=side<0?'eye-left':'eye-right';
    eye.position.set(side*.225,-.035,.535);
    eye.rotation.y=side*.28;
    faceFeatures.add(eye);
    attachPart(THREE,records,eye,sphereGeometry(THREE),'outline',
      [0,0,0],[.14,.18,.015],{outline:false});
    attachPart(THREE,records,eye,sphereGeometry(THREE),'white',
      [0,0,.012],[.104,.145,.009],{outline:false});
    const pupil=new THREE.Group();
    pupil.position.set(0,-.012,.024);
    eye.add(pupil);
    pupil.name='independent-pupil';
    attachPart(THREE,records,pupil,sphereGeometry(THREE),'outline',
      [0,0,0],[.052,.078,.008],{outline:false});
    attachPart(THREE,records,pupil,sphereGeometry(THREE),'white',
      [-.018,.039,.008],[.021,.028,.004],{outline:false}).name='pupil-highlight-main';
    attachPart(THREE,records,pupil,sphereGeometry(THREE),'white',
      [.024,-.013,.009],[.008,.011,.003],{outline:false}).name='pupil-highlight-small';
    const lid=attachPart(THREE,records,eye,sphereGeometry(THREE),'skin',
      [0,.098,.023],[.108,.008,.009],{outline:false});
    lid.name='blink-eyelid';
    eyeParts.push({eye,pupil,lid,side});
    const brow=attachPart(THREE,records,faceFeatures,roundedCapsule(THREE,.034,.15),'outline',
      [side*.225,.18,.54],[1,.65,1]);
    brow.name='independent-eyebrow';
    brow.rotation.z=Math.PI/2;
    browParts.push(brow);
  }

  const nose=makeMouth(THREE,records,faceFeatures,'nose',[
    [-.005,-.11,.556],[.008,-.17,.57],[.04,-.185,.558]
  ],.014);
  nose.name='minimal-nose';

  const mouthForms={
    neutral:makeMouth(THREE,records,faceFeatures,'neutral',[
      [-.12,-.325,.527],[-.04,-.325,.549],[.04,-.325,.549],[.12,-.325,.527]
    ],.025),
    happy:makeMouth(THREE,records,faceFeatures,'happy',[
      [-.14,-.305,.51],[-.08,-.355,.533],[0,-.374,.542],[.08,-.355,.533],[.14,-.305,.51]
    ],.025),
    annoyed:makeMouth(THREE,records,faceFeatures,'annoyed',[
      [-.12,-.33,.53],[-.04,-.35,.548],[.04,-.35,.548],[.12,-.33,.53]
    ],.024),
    sad:makeMouth(THREE,records,faceFeatures,'sad',[
      [-.13,-.35,.52],[-.06,-.315,.542],[.06,-.315,.542],[.13,-.35,.52]
    ],.024),
    surprised:attachPart(THREE,records,faceFeatures,sphereGeometry(THREE),'outline',
      [0,-.325,.533],[.075,.1,.036],{outline:false}),
    scared:attachPart(THREE,records,faceFeatures,sphereGeometry(THREE),'outline',
      [0,-.325,.533],[.083,.12,.04],{outline:false}),
    tired:makeMouth(THREE,records,faceFeatures,'tired',[
      [-.11,-.33,.535],[0,-.345,.55],[.11,-.33,.535]
    ],.022),
    talking:attachPart(THREE,records,faceFeatures,sphereGeometry(THREE),'outline',
      [0,-.33,.535],[.085,.11,.04],{outline:false})
  };
  for(const [name,form] of Object.entries(mouthForms)){
    form.name=`mouth-${name}`;
    form.position.z=-.04;
    form.visible=name==='neutral';
  }
  const mouthBaseScales=Object.fromEntries(Object.entries(mouthForms)
    .map(([name,form])=>[name,form.scale.y]));
  const mouthBaseWidths=Object.fromEntries(Object.entries(mouthForms)
    .map(([name,form])=>[name,form.scale.x]));
  const mouthPupils=eyeParts.map(part=>part.pupil);
  const beardStyleParts={stubble:[],mustache:[],goatee:[],full:[]};
  const addBeardPart=(style,name,width,height,x,y)=>{
    const part=attachPart(THREE,records,faceFeatures,
      roundedPanelGeometry(THREE,width,height,Math.min(width,height)*.32,.008),
      'hair',[x,y,.565],[1,1,1],{outline:false});
    part.name=`beard-${style}-${name}`;
    part.visible=false;
    beardStyleParts[style].push(part);
  };
  addBeardPart('stubble','jaw',.48,.22,0,-.36);
  addBeardPart('mustache','left',.17,.07,-.09,-.2);
  addBeardPart('mustache','right',.17,.07,.09,-.2);
  addBeardPart('goatee','chin',.2,.22,0,-.405);
  addBeardPart('full','jaw',.52,.38,0,-.365);

  const accessoryStyleParts={glasses:[],shades:[],headband:[]};
  const addAccessoryPart=(style,name,width,height,x,y,color='outline')=>{
    const part=attachPart(THREE,records,faceFeatures,
      roundedPanelGeometry(THREE,width,height,Math.min(width,height)*.18,.012),
      color,[x,y,.59],[1,1,1],{outline:false});
    part.name=`accessory-${style}-${name}`;
    part.visible=false;
    accessoryStyleParts[style].push(part);
  };
  for(const side of [-1,1]){
    addAccessoryPart('glasses',`lens-${side}`,.23,.17,side*.225,.015);
    addAccessoryPart('shades',`lens-${side}`,.23,.17,side*.225,.015,'shoes');
  }
  addAccessoryPart('glasses','bridge',.1,.035,0,.015);
  addAccessoryPart('shades','bridge',.1,.035,0,.015,'shoes');
  addAccessoryPart('headband','band',.95,.105,0,.355,'shirt');

  const cap=addPiece('hair',attachPart(THREE,records,head,hairShellGeometry(THREE),'hair',
    [0,.02,-.025],[.71,.72,.61]));
  cap.name='voluminous-independent-hair';
  const fringe=addPiece('hair',attachPart(THREE,records,head,
    roundedPanelGeometry(THREE,1.17,.15,.055,.06),'hair',
    [0,.265,.545],[1,1,1],{outline:false}));
  fringe.name='straight-rounded-fringe';
  const sideburns=[];
  for(const side of [-1,1]){
    const sideburn=addPiece('hair',attachPart(THREE,records,head,
      sphereGeometry(THREE),'hair',
      [side*.585,-.08,.245],[.095,.24,.14]));
    sideburn.name='hair-sideburn';
    sideburns.push(sideburn);
  }
  const hairStyleParts={
    short:[cap,fringe,...sideburns],
    afro:[],
    long:[cap,fringe,...sideburns],
    bun:[cap,fringe,...sideburns]
  };
  const addHairStylePart=(style,name,position,scale)=>{
    const part=addPiece('hair',attachPart(THREE,records,head,sphereGeometry(THREE),
      'hair',position,scale));
    part.name=`hair-${style}-${name}`;
    part.visible=false;
    hairStyleParts[style].push(part);
  };
  for(const [index,[x,y,z]] of [
    [-.44,.32,.04],[-.25,.42,.02],[0,.46,0],[.25,.42,.02],[.44,.32,.04],
    [-.35,.17,.03],[.35,.17,.03]
  ].entries())addHairStylePart('afro',`curl-${index}`,[x,y,z],
    [.22,.22,.2]);
  for(const side of [-1,1])
    addHairStylePart('long',`fall-${side}`,[side*.49,-.39,-.06],
      [.22,.7,.13]);
  addHairStylePart('bun','knot',[0,.46,-.22],[.23,.22,.2]);

  const shoeBaseSizes=pieces.shoes.map(part=>({x:part.scale.x,z:part.scale.z}));

  const pieceState={hair:true,hoodie:true,pants:true,shoes:true};
  const anchors={
    head,body,arms:armParts,legs:legParts,hands,
    feet:legParts.map(part=>part.footPivot),
    objects:{leftHand:hands[0],rightHand:hands[1],back:body}
  };
  function applyHairStyle(){
    const active=new Set(hairStyleParts[records.styles.hair]);
    for(const part of pieces.hair)
      part.visible=pieceState.hair&&active.has(part);
  }
  function applyBeardStyle(){
    for(const [style,parts] of Object.entries(beardStyleParts))
      for(const part of parts)part.visible=records.styles.beard===style;
  }
  function applyAccessoryStyle(){
    for(const [style,parts] of Object.entries(accessoryStyleParts))
      for(const part of parts)part.visible=records.styles.accessory===style;
  }
  function setPieceVisible(name,visible){
    if(!Object.prototype.hasOwnProperty.call(pieces,name))
      throw new RangeError(`Pieza no admitida: ${name}`);
    const enabled=!!visible;
    pieceState[name]=enabled;
    for(const part of pieces[name])part.visible=enabled;
    if(name==='hair')applyHairStyle();
    if(name==='hoodie'){
      baseTorso.visible=!enabled;
      for(const part of baseUpperArms)part.visible=!enabled;
      for(const part of baseShoulders)part.visible=!enabled;
    }
    if(name==='pants')for(const part of baseShorts)part.visible=!enabled;
    if(name==='pants')for(const part of baseLegs)part.visible=!enabled;
    if(name==='shoes')for(const part of baseFeet)part.visible=!enabled;
  }
  setPieceVisible('hair',true);
  setPieceVisible('hoodie',true);
  setPieceVisible('pants',true);
  setPieceVisible('shoes',true);
  applyBeardStyle();
  applyAccessoryStyle();

  const artValues=Object.fromEntries(PROTAGONIST_ART_CONTROLS.map(item=>[item.key,item.value]));
  const legFactors=()=>({upper:artValues.legLength*artValues.thighLength,
    lower:artValues.legLength*artValues.shinLength});
  const legLift=()=>{const {upper,lower}=legFactors();
    return .5*(upper-1)+.51*(lower-1)};
  function applyArt(){
    const a=artValues,{upper,lower}=legFactors(),lift=legLift();
    root.scale.set(a.overallScale,a.overallScale,
      a.overallScale*(records.flat2D ? .025 : 1));
    baseTorso.scale.set(.43*a.baseTorsoWidth,.59*a.baseTorsoHeight,
      .285*a.baseTorsoDepth);
    for(let i=0;i<baseTorsoPositions.count;i++){
      const y=baseTorsoOriginal[i*3+1];
      const chest=Math.exp(-(((y-.35)/.38)**2));
      const hip=Math.exp(-(((y+.64)/.34)**2));
      const curve=1+(.22+.28*(a.chestWidth-1))*chest+
        (-.08+.28*(a.hipCurve-1))*hip;
      baseTorsoPositions.setXYZ(i,baseTorsoOriginal[i*3]*curve,y,
        baseTorsoOriginal[i*3+2]*(1+.08*chest));
    }
    baseTorsoPositions.needsUpdate=true;
    baseTorsoGeometry.computeVertexNormals();
    baseTorsoGeometry.computeBoundingBox();
    baseTorsoGeometry.computeBoundingSphere();
    neck.visible=a.neckLength>0;
    neck.position.y=.55+a.neckLength*.5;
    neck.scale.set(a.neckWidth,(.18+a.neckLength)/.34,a.neckWidth);
    shortsWaist.scale.set(.35*a.waistWidth,.14,.275*a.waistWidth);
    headPivot.position.y=2.14+lift+a.headLift+a.neckLength;
    headPivot.scale.set(.96*a.headWidth,.94*a.headHeight,.96*a.headDepth);
    cap.scale.set(.71*a.hairVolume,.72*a.hairVolume,
      .61*a.hairVolume*a.hairDepth);
    fringe.position.y=.265+a.fringeY;
    fringe.scale.x=a.fringeWidth;
    for(const sideburn of sideburns)sideburn.scale.y=.24*a.sideburnLength;
    for(const {eye,side} of eyeParts){
      eye.position.x=side*a.eyeSpacing;
      eye.position.y=-.035+a.eyeY;
    }
    for(let i=0;i<browParts.length;i++)browParts[i].position.x=(i===0?-1:1)*a.eyeSpacing;
    ears[0].position.set(a.leftEarX,a.leftEarY,a.leftEarZ);
    ears[1].position.set(a.rightEarX,a.rightEarY,a.rightEarZ);
    for(const ear of ears){
      ear.visible=a.earSize>0;
      ear.scale.set(.105*a.earSize,.125*a.earSize,.095*a.earSize);
    }
    for(const [name,form] of Object.entries(mouthForms)){
      form.position.y=a.mouthY;
      form.scale.x=mouthBaseWidths[name]*a.mouthWidth;
    }
    torso.scale.set(.5*a.torsoWidth,.65*a.torsoLength,.34*a.torsoDepth);
    hem.scale.set(a.torsoWidth,a.torsoLength,a.torsoDepth);
    hood.scale.z=.2*a.hoodDepth;
    for(let i=0;i<armParts.length;i++){
      const side=i===0?-1:1;
      armParts[i].position.x=side*.44*a.shoulderWidth;
      armParts[i].position.y=.39+a.shoulderHeight;
      armParts[i].scale.y=a.armLength;
      baseUpperArms[i].scale.set(a.upperArmWidth,1,a.upperArmWidth);
      baseShoulders[i].scale.set(.145*a.upperArmWidth,.15,.13*a.upperArmWidth);
      forearms[i].scale.set(a.forearmWidth,1,a.forearmWidth);
      hands[i].scale.set(.105*a.handSize,.115*a.handSize,.1*a.handSize);
      thumbs[i].scale.set(.047*a.handSize,.06*a.handSize,.052*a.handSize);
      sleeves[i].scale.x=1.14*a.sleeveWidth;
    }
    for(let i=0;i<legParts.length;i++){
      const side=i===0?-1:1;
      const {hip,knee,upperLeg,lowerLeg,pantUpper,pantLower,footPivot}=legParts[i];
      hip.position.x=side*a.legSpacing;
      knee.position.y=-.5*upper;
      upperLeg.position.y=-.29*upper;
      upperLeg.scale.set(a.thighWidth,upper,a.thighWidth);
      pantUpper.position.y=-.25*upper;
      pantUpper.scale.set(1.1*a.pantsWidth*a.thighWidth,1.02*upper,1.05);
      lowerLeg.position.y=-.24*lower;
      lowerLeg.scale.set(a.shinWidth,lower,a.shinWidth);
      pantLower.position.y=-.24*lower;
      pantLower.scale.set(a.pantsWidth*a.shinWidth,lower,1);
      footPivot.position.y=-.51*lower;
    }
    for(let i=0;i<pieces.shoes.length;i++){
      pieces.shoes[i].scale.x=shoeBaseSizes[i].x*a.shoeWidth;
      pieces.shoes[i].scale.z=shoeBaseSizes[i].z*a.shoeLength;
    }
    for(const part of [pocket,pocketOutline]){
      part.position.y=-.3*a.torsoLength+a.pocketY;
      part.scale.set(a.pocketWidth,a.pocketHeight,1);
    }
    for(const cord of cords)cord.scale.y=a.cordLength;
    body.position.y=1.7+lift;
    applyFace();
  }
  function setArtParameter(name,value){
    const spec=PROTAGONIST_ART_CONTROLS.find(item=>item.key===name);
    if(!spec||!Number.isFinite(Number(value)))
      throw new RangeError(`Parámetro artístico no admitido: ${name}`);
    const bounded=Math.max(spec.min,Math.min(spec.max,Number(value)));
    artValues[name]=Math.round(bounded*10000)/10000;
    applyArt();
    return artValues[name];
  }
  function exportArtData(){
    return{
      version:1,params:{...artValues},colors:{...colors},
      visiblePieces:{...pieceState},faceControls:{...records.face},
      styles:{...records.styles},
      expression:records.expression,outlineWidth:records.outlineScale-1,
      toon:records.toon
    };
  }
  function importArtData(source){
    const data=typeof source==='string'?JSON.parse(source):source;
    if(!data||data.version!==1||typeof data.params!=='object'
        ||typeof data.colors!=='object'||typeof data.visiblePieces!=='object'
        ||typeof data.faceControls!=='object'||!EXPRESSIONS.includes(data.expression)
        ||typeof data.toon!=='boolean'||!Number.isFinite(data.outlineWidth)
        ||data.outlineWidth<0||data.outlineWidth>.09)
      throw new TypeError('Archivo artístico inválido o de otra versión.');
    for(const spec of PROTAGONIST_ART_CONTROLS){
      const value=data.params[spec.key];
      if(value!==undefined&&(!Number.isFinite(value)||value<spec.min||value>spec.max))
        throw new RangeError(`Valor fuera de rango: ${spec.key}`);
    }
    for(const name of Object.keys(DEFAULT_COLORS))
      if(!/^#[0-9a-f]{6}$/i.test(data.colors[name]))
        throw new TypeError(`Color inválido: ${name}`);
    for(const name of Object.keys(pieceState))
      if(typeof data.visiblePieces[name]!=='boolean')
        throw new TypeError(`Pieza inválida: ${name}`);
    const styleOptions={
      hair:HAIR_STYLES,eyes:EYE_STYLES,nose:NOSE_STYLES,brows:BROW_STYLES,
      beard:BEARD_STYLES,accessory:ACCESSORY_STYLES
    };
    if(data.styles!==undefined&&(!data.styles||typeof data.styles!=='object'
        ||Array.isArray(data.styles)))
      throw new TypeError('Estilos del personaje inválidos.');
    for(const name of Object.keys(data.styles||{}))
      if(!Object.prototype.hasOwnProperty.call(styleOptions,name))
        throw new TypeError(`Estilo desconocido: ${name}`);
    const styles={hair:'short',eyes:'round',nose:'small',brows:'natural',
      beard:'none',accessory:'none',...(data.styles||{})};
    for(const [name,value] of Object.entries(styles))
      if(!styleOptions[name].includes(value))
        throw new RangeError(`Valor de estilo inválido: ${name}`);
    const faceLimits={eye:[.35,1.45],pupil:[-1,1],lids:[0,1],brows:[-1,1],mouth:[-1,1]};
    for(const [name,[min,max]] of Object.entries(faceLimits))
      if(!Number.isFinite(data.faceControls[name])
          ||data.faceControls[name]<min||data.faceControls[name]>max)
        throw new RangeError(`Rostro fuera de rango: ${name}`);
    for(const spec of PROTAGONIST_ART_CONTROLS)
      artValues[spec.key]=data.params[spec.key]??spec.value;
    applyArt();
    for(const name of Object.keys(DEFAULT_COLORS))setColor(name,data.colors[name]);
    for(const [name,value] of Object.entries(styles))setStyle(name,value);
    for(const name of Object.keys(pieceState))setPieceVisible(name,data.visiblePieces[name]);
    for(const [name,value] of Object.entries(data.faceControls))setFaceControl(name,value);
    setExpression(data.expression);
    setOutlineWidth(data.outlineWidth);
    setToonEnabled(data.toon);
    return exportArtData();
  }
  function resetArtData(){
    return importArtData({version:1,
      params:Object.fromEntries(PROTAGONIST_ART_CONTROLS.map(item=>[item.key,item.value])),
      colors:{...DEFAULT_COLORS},visiblePieces:{hair:true,hoodie:true,pants:true,shoes:true},
      styles:{hair:'short',eyes:'round',nose:'small',brows:'natural',
        beard:'none',accessory:'none'},
      faceControls:{eye:1,pupil:0,lids:0,brows:0,mouth:0},
      expression:'neutral',outlineWidth:.025,toon:true});
  }

  function getProportions(){
    const position=root.position.clone(),rotation=root.rotation.clone();
    const bodyRotation=body.rotation.clone(),headRotation=headPivot.rotation.clone();
    const armRotations=armParts.map(arm=>arm.rotation.clone());
    const legRotations=legParts.map(({hip,knee})=>[hip.rotation.clone(),knee.rotation.clone()]);
    const bodyScaleY=body.scale.y;
    try{
      root.position.set(0,0,0);root.rotation.set(0,0,0);
      body.rotation.set(0,0,0);body.scale.y=1;
      headPivot.rotation.set(0,0,0);
      armParts.forEach((arm,index)=>arm.rotation.set(0,0,
        (index===0?-1:1)*artValues.tposeAngle));
      legParts.forEach(({hip,knee})=>{hip.rotation.set(0,0,0);knee.rotation.set(0,0,0)});
      root.updateMatrixWorld(true);
      const total=new THREE.Box3().setFromObject(root);
      const headBox=new THREE.Box3().setFromObject(headPivot);
      const torsoBox=new THREE.Box3().setFromObject(torso);
      const totalSize=total.getSize(new THREE.Vector3());
      const headSize=headBox.getSize(new THREE.Vector3());
      const torsoSize=torsoBox.getSize(new THREE.Vector3());
      const percent=value=>Math.round(value/totalSize.y*1000)/10;
      return{height:Math.round(totalSize.y*1000)/1000,
        headHeightPercent:percent(headSize.y),headWidthPercent:percent(headSize.x),
        torsoWidthPercent:percent(torsoSize.x),
        legHeightPercent:percent(torsoBox.min.y-total.min.y),
        armSpanPercent:percent(totalSize.x)};
    }finally{
      root.position.copy(position);root.rotation.copy(rotation);
      body.rotation.copy(bodyRotation);body.scale.y=bodyScaleY;
      headPivot.rotation.copy(headRotation);
      armParts.forEach((arm,index)=>arm.rotation.copy(armRotations[index]));
      legParts.forEach(({hip,knee},index)=>{
        hip.rotation.copy(legRotations[index][0]);knee.rotation.copy(legRotations[index][1])});
      root.updateMatrixWorld(true);
    }
  }

  const locomotion={body,headPivot,armParts,legParts,eyeParts,browParts,mouthForms,
    mouthPupils,cords,torso};
  const smooth=(current,target,rate,delta)=>current+(target-current)*(1-Math.exp(-rate*delta));
  function applyFace(){
    const face=records.face,expression=records.expression;
    const eyeStyles={round:{width:1,height:1},wide:{width:1.04,height:1.16},
      narrow:{width:1.04,height:.72}};
    const eyeStyle=eyeStyles[records.styles.eyes];
    const noseStyles={small:[.8,.8,.8],round:[1.15,1.15,1],
      broad:[1.45,.9,1.1]};
    const browStyles={natural:{width:1,tilt:0},thick:{width:1.45,tilt:0},
      angled:{width:1.12,tilt:.16}};
    const presets={
      neutral:{eye:1,brow:0,mouth:0,pupil:0},
      happy:{eye:.9,brow:-.08,mouth:1,pupil:0},
      annoyed:{eye:.9,brow:1,mouth:-.25,pupil:0},
      sad:{eye:.84,brow:.62,mouth:-.7,pupil:0},
      surprised:{eye:1.16,brow:-.58,mouth:1,pupil:0},
      scared:{eye:1.2,brow:-.72,mouth:.75,pupil:0},
      tired:{eye:.56,brow:.24,mouth:-.16,pupil:0},
      talking:{eye:.95,brow:0,mouth:.6,pupil:0}
    };
    const preset=presets[expression]||presets.neutral;
    for(let i=0;i<eyeParts.length;i++){
      const {eye,pupil,lid}=eyeParts[i];
      eye.scale.x=artValues.eyeSize*eyeStyle.width;
      eye.scale.y=artValues.eyeSize*eyeStyle.height*face.eye*preset.eye;
      pupil.position.x=face.pupil*.045;
      pupil.position.y=-.012+face.pupil*.018;
      lid.scale.y=.008+face.lids*.13;
      lid.position.y=.128-face.lids*.018;
    }
    nose.scale.set(...noseStyles[records.styles.nose]);
    browParts.forEach((brow,i)=>{
      const side=i===0?-1:1;
      const tilt=(face.brows+preset.brow)*side*.28
        +browStyles[records.styles.brows].tilt*side;
      brow.rotation.z=Math.PI/2+tilt;
      brow.scale.y=.65*artValues.browWidth*browStyles[records.styles.brows].width;
      brow.position.y=.18+artValues.browY+(face.brows+preset.brow)*.02;
    });
    const animatedTalk=expression==='neutral'
      &&['talk','talking','phone','interact','argue'].includes(records.action);
    const visibleExpression=animatedTalk?'talking':expression;
    Object.entries(mouthForms).forEach(([name,form])=>{
      form.visible=name===visibleExpression
    });
    for(const [name,form] of Object.entries(mouthForms))
      form.scale.y=mouthBaseScales[name]*(1+face.mouth*.35);
    const talk=mouthForms.talking;
    if(expression==='talking'||animatedTalk)talk.scale.y=mouthBaseScales.talking
      *(.75+Math.abs(Math.sin(records.blinkPhase*8))*.5);
  }

  function setExpression(name){
    if(!EXPRESSIONS.includes(name))throw new RangeError(`Expresión no admitida: ${name}`);
    records.expression=name;
    applyFace();
  }

  function setFaceControl(name,value){
    if(!Object.prototype.hasOwnProperty.call(records.face,name))
      throw new RangeError(`Control facial no admitido: ${name}`);
    const limits={eye:[.35,1.45],pupil:[-1,1],lids:[0,1],brows:[-1,1],mouth:[-1,1]};
    const [min,max]=limits[name];
    records.face[name]=Math.max(min,Math.min(max,Number(value)||0));
    applyFace();
  }

  function setColor(name,value){
    if(!Object.prototype.hasOwnProperty.call(colors,name)||!/^#[0-9a-f]{6}$/i.test(value))
      throw new TypeError(`Color de prototipo inválido: ${name}`);
    colors[name]=value;
    const kind=activeMaterialKind();
    for(const mesh of records.categoryMeshes.get(name))
      if(!mesh.userData.colorOverride)
        mesh.material=makeMaterial(THREE,value,name==='outline'?'flat':kind);
    if(name==='outline')records.outlineMaterial.uniforms.uColor.value.set(value);
    if(name==='shirt'){
      const mesh=hoodSeam.userData.mainMesh;
      mesh.userData.colorOverride=darkenHex(value);
      mesh.material=makeMaterial(THREE,mesh.userData.colorOverride,kind);
    }
  }

  function setToonEnabled(enabled){
    records.toon=!!enabled;
    for(const mesh of records.meshes){
      const category=mesh.userData.colorCategory;
      if(category==='outline')continue;
      mesh.material=makeMaterial(THREE,mesh.userData.colorOverride
        ||colors[category]||DEFAULT_COLORS[category]||'#111111',
        activeMaterialKind());
    }
    applyFace();
  }

  function setOutlineWidth(value){
    records.outlineScale=1+Math.max(0,Math.min(.09,Number(value)||0));
    records.outlineMaterial.uniforms.uWidth.value=(records.outlineScale-1)*160;
  }

  function setViewport(width,height){
    records.outlineMaterial.uniforms.uViewport.value.set(
      Math.max(1,Number(width)||1),Math.max(1,Number(height)||1));
  }

  function setAnimation(name){
    if(!ANIMATIONS.includes(name))throw new RangeError(`Animación no admitida: ${name}`);
    records.animation=name;
    records.action=name;
    applyFace();
  }

  function setAction(name){
    if(typeof name!=='string')throw new TypeError('La acción debe ser texto.');
    const action=name.trim().toLowerCase()||'idle';
    const animation=ACTION_ANIMATIONS[action];
    if(!animation)throw new RangeError(`Acción no admitida: ${name}`);
    if(records.action===action)return animation;
    records.action=action;
    records.animation=animation;
    applyFace();
    return animation;
  }

  function setStyle(name,value){
    if(!Object.prototype.hasOwnProperty.call(records.styles,name))
      throw new RangeError(`Estilo no admitido: ${name}`);
    const values={
      hair:HAIR_STYLES,eyes:EYE_STYLES,nose:NOSE_STYLES,brows:BROW_STYLES,
      beard:BEARD_STYLES,accessory:ACCESSORY_STYLES
    }[name];
    if(!values.includes(value))
      throw new RangeError(`Estilo no admitido para ${name}: ${value}`);
    records.styles[name]=value;
    if(name==='hair')applyHairStyle();
    else if(name==='beard')applyBeardStyle();
    else if(name==='accessory')applyAccessoryStyle();
    else applyFace();
    return value;
  }

  function activeMaterialKind(){
    return records.flat2D?'flat':records.toon?'toon':'flat';
  }

  function setFlat2DMode(enabled){
    records.flat2D=!!enabled;
    root.userData.rendererMode=records.flat2D?'native-2d':'volumetric';
    applyArt();
    const kind=activeMaterialKind();
    for(const mesh of records.meshes){
      const category=mesh.userData.colorCategory;
      if(category==='outline')continue;
      mesh.material=makeMaterial(THREE,mesh.userData.colorOverride
        ||colors[category]||DEFAULT_COLORS[category]||'#111111',kind);
    }
    return records.flat2D;
  }

  function setViewOrientation(name){
    if(!['auto','front','side','back'].includes(name))
      throw new RangeError(`Orientación no admitida: ${name}`);
    records.forcedOrientation=name;
    return name;
  }

  function update(player,delta=1/30,time=0){
    if(records.disposed)return;
    const dt=Math.max(0,Math.min(.1,Number(delta)||0));
    const animation=records.animation;
    const action=records.action;
    const moving=animation==='walk'||animation==='run';
    const speed=animation==='run'?11:animation==='walk'?7:0;
    const phase=time*speed;
    root.position.set(Number(player.x)||0,0,Number(player.z)||0);
    if(records.fixedRotation===null&&moving&&Number.isFinite(player.heading))
      records.worldYaw=smooth(records.worldYaw,player.heading,9,dt);
    else if(records.fixedRotation===null&&animation==='turn')
      records.worldYaw=time*2.2;
    else if(records.fixedRotation!==null)records.worldYaw=records.fixedRotation;
    root.rotation.y=records.worldYaw;
    const breath=animation==='tpose'?0
      :action==='breathe'?Math.sin(time*1.65)*.048
      :action==='sleep'?Math.sin(time*1.5)*.024
      :Math.sin(time*2.1)*.012;
    body.scale.y=1+breath;
    const seatDrop=action==='sit_floor'?-.46:action==='toilet'?-.26:(action==='sit'||action==='sit_chair')?-.22:0;
    const shiverX=action==='cold'?Math.sin(time*36)*.035:action==='toilet'&&Math.sin(time*2.4)>.45?Math.sin(time*28)*.02:0;
    body.position.x=shiverX;
    body.position.y=1.7+legLift()+breath*.18+seatDrop
      +(animation==='jump'?Math.abs(Math.sin(time*5.2))*.18:0)
      +(action==='dance'?Math.abs(Math.sin(time*7.2))*.09:0);
    const relativeYaw=Number.isFinite(player.cameraYaw)?player.cameraYaw:0;
    const absoluteYaw=Math.atan2(Math.sin(relativeYaw),Math.cos(relativeYaw));
    const autoOrientation=Math.abs(absoluteYaw)<.78?'front'
      :Math.abs(absoluteYaw)>2.35?'back':'side';
    records.orientation=records.forcedOrientation==='auto'
      ?autoOrientation:records.forcedOrientation;
    const back=records.orientation==='back';
    const side=records.orientation==='side';
    const idleCycle=action==='idle'&&time>0?time%14:0;
    const idleLookYaw=idleCycle>7.8&&idleCycle<10.2?Math.sin((idleCycle-7.8)*2.6)*.42:0;
    const idleSniff=idleCycle>11.9&&idleCycle<13.5?Math.sin((idleCycle-11.9)/1.6*Math.PI):0;
    if(records.flat2D){
      root.rotation.y=records.worldYaw+relativeYaw;
      root.scale.x=artValues.overallScale*(side?.52:1);
      root.scale.y=artValues.overallScale;
      root.scale.z=artValues.overallScale*.025;
      const nearSide=absoluteYaw>=0?1:-1;
      for(const {eye,side:eyeSide} of eyeParts)
        eye.visible=!side||eyeSide===nearSide;
      browParts.forEach((brow,index)=>{
        brow.visible=!side||(index===0?-1:1)===nearSide;
      });
      body.rotation.y=back?Math.PI:side?nearSide*Math.PI/2:0;
      headPivot.rotation.y=back?Math.PI:side?nearSide*Math.PI/2:0;
    }else{
      root.scale.set(artValues.overallScale,artValues.overallScale,artValues.overallScale);
      root.rotation.y=records.worldYaw;
      body.rotation.y=action==='dance'?Math.sin(time*7.2)*.18:0;
      const headYaw=animation==='tpose'?0
        :action==='look_around'?Math.sin(time*2.2)*.55
        :action==='sniff_armpit'?.42
        :action==='bad_smell'?-.28
        :idleSniff>.05?idleSniff*.38
        :idleLookYaw||Math.sin(time*.7)*.07;
      headPivot.rotation.y=smooth(headPivot.rotation.y,headYaw,10,dt);
      eyeParts.forEach(({eye})=>{eye.visible=true});
      browParts.forEach(brow=>{brow.visible=true});
    }
    headPivot.rotation.z=animation==='tpose'?0
      :action==='dance'?Math.sin(time*7.2)*.14
      :action==='sniff_armpit'?.24
      :Math.sin(time*1.35)*.025;
    eyeParts.forEach(({eye,side})=>{
      let target=side*.28;
      if(Number.isFinite(player.cameraYaw)&&Math.abs(player.cameraYaw)<1.45
          &&player.cameraYaw*side>.1)
        target=Math.max(-.65,Math.min(.65,player.cameraYaw));
      eye.rotation.y=smooth(eye.rotation.y,target,9,dt);
    });
    armParts.forEach((arm,index)=>{
      const side=index===0?-1:1;
      let swing=moving?Math.sin(phase+index*Math.PI)*.34:0;
      let spreadZ=animation==='wave'&&index===1?-.35*side:0;
      if(animation==='wave'&&index===1)swing=-.9+Math.sin(time*6)*.16;
      if(action==='wave'&&index===1){swing=-2.2+Math.sin(time*10)*.24;spreadZ=.35*side}
      if(action==='dance'){swing=-1.2+Math.sin(time*7.2+index*Math.PI)*.55;spreadZ=.28*side}
      if(action==='eat'&&index===1){const cyc=(time*1.9)%1,b=cyc<.45?Math.sin(cyc/.45*Math.PI):0;swing=-.95-b*.75;spreadZ=-.32*side}
      if(action==='drink'&&index===1){swing=-1.75;spreadZ=-.28*side}
      if(action==='interact'||action==='use'){swing=index===1?-.95+Math.sin(time*6)*.22:-.38;spreadZ=-.12*side}
      if(action==='push'){swing=-1.45+Math.sin(time*5.8)*.16;spreadZ=.08*side}
      if(action==='toilet'){swing=-.82;spreadZ=-.22*side}
      if(action==='sit_floor'){swing=index===0?-.32:.38;spreadZ=.18*side}
      if(action==='breathe'){const inh=Math.sin(time*1.65)*.5+.5;swing=-.12-inh*.16;spreadZ=inh*.14*side}
      if(action==='sniff_armpit'&&index===1){swing=-2.15;spreadZ=.52*side}
      if(action==='idle'&&idleSniff>.05&&index===1){swing=-idleSniff*1.95;spreadZ=idleSniff*.45*side}
      if(action==='hot'&&index===1){swing=-1.65+Math.sin(time*12)*.26;spreadZ=-.22*side}
      if(action==='cold'){swing=-1.08;spreadZ=-.46*side}
      if(action==='bad_smell'){swing=index===0?-1.62:-1.22+Math.sin(time*11)*.38;spreadZ=index===0?-.36*side:.18*side}
      if(action==='fall'){swing=-2.35+Math.sin(time*14+index*2)*.35;spreadZ=.48*side}
      if(animation==='talk'||animation==='talking')
        swing=index===1?-.38+Math.sin(time*5.5)*.22:-.18+Math.sin(time*3.8+1)*.12;
      if(['hammer','wrench','work','laundry','wash','cook'].includes(action)
          &&index===1)swing=-.55+Math.sin(time*7)*.2;
      if(['aim','block'].includes(action))swing=-.48;
      if(['ride','drive'].includes(action))swing=-.62;
      if(['punch','hit','argue','panic'].includes(action)&&index===1)
        swing=-.75+Math.sin(time*10)*.22;
      // Animaciones articuladas individuales de STREET_FIGHT_ENGINE en 3D
      if(action==='sf_stance'){swing=-.95+Math.sin(time*7+index)*.08;spreadZ=-.22*side}
      else if(action==='sf_jab_l'){swing=index===0?-1.55+Math.sin(time*14)*.25:-.95;spreadZ=index===0?-.10*side:-.25*side}
      else if(action==='sf_cross_r'){swing=index===1?-1.68+Math.sin(time*12)*.28:-.92;spreadZ=index===1?-.12*side:-.25*side}
      else if(action==='sf_body_l'||action==='sf_body_r'){const activeArm=(action==='sf_body_l'?0:1)===index;swing=activeArm?-1.18+Math.sin(time*13)*.22:-.88;spreadZ=-.20*side}
      else if(action==='sf_hook_l'||action==='sf_hook_r'){const activeArm=(action==='sf_hook_l'?0:1)===index;swing=activeArm?-1.42:-.90;spreadZ=activeArm?(.58*side+Math.sin(time*12)*.35):-.24*side}
      else if(action==='sf_uppercut'){swing=index===1?-1.95+Math.sin(time*11)*.30:-.85;spreadZ=-.16*side}
      else if(action==='sf_charge_l'||action==='sf_charge_r'){const activeArm=(action==='sf_charge_l'?0:1)===index;swing=activeArm?-1.78+Math.sin(time*9)*.42:-.95;spreadZ=activeArm?.45*side:-.22*side}
      else if(action==='sf_shove'){swing=-1.48;spreadZ=.18*side}
      else if(action==='sf_feint'){swing=index===0?-1.18+Math.sin(time*16)*.20:-.92;spreadZ=-.18*side}
      else if(action==='sf_guard_hi'){swing=-1.35;spreadZ=-.42*side}
      else if(action==='sf_guard_lo'){swing=-.95;spreadZ=-.38*side}
      else if(action==='sf_dodge_l'||action==='sf_dodge_r'||action==='sf_lean_back'||action==='sf_step_back'){swing=-1.10;spreadZ=-.28*side}
      else if(action==='sf_hit_hi'||action==='sf_stunned'){swing=-.45+Math.sin(time*12+index)*.25;spreadZ=.35*side}
      else if(action==='sf_hit_lo'||action==='sf_fatigued'){swing=-.32;spreadZ=-.14*side}
      else if(action==='sf_surrender'){swing=-2.45;spreadZ=.25*side}
      if(player.umbrella&&index===1)swing=-1.34;
      arm.rotation.x=animation==='tpose'?0:smooth(arm.rotation.x,swing,15,dt);
      arm.rotation.z=animation==='tpose'?side*artValues.tposeAngle:smooth(arm.rotation.z,spreadZ,15,dt);
    });
    // Torso y cabeza en combate y acciones expresivas 3D
    let combatBodyX=0,combatBodyZ=0,combatHeadX=0;
    if(action==='sf_dodge_l')combatBodyZ=.32;
    else if(action==='sf_dodge_r')combatBodyZ=-.32;
    else if(action==='sf_lean_back'||action==='sf_hit_hi'||action==='bad_smell')combatBodyX=-.24;
    else if(action==='sf_body_l'||action==='sf_body_r'||action==='sf_guard_lo'||action==='sf_hit_lo'||action==='sf_fatigued'||action==='push')combatBodyX=.24;
    else if(action==='toilet'){const sq=Math.max(0,Math.sin(time*2.4));combatBodyX=.22+sq*.12;combatHeadX=.2+sq*.1}
    else if(action==='sniff_armpit'){combatBodyX=.1;combatHeadX=.28}
    else if(action==='idle'&&idleSniff>.05){combatHeadX=idleSniff*.22}
    else if(action==='breathe'){combatHeadX=-Math.sin(time*1.65)*.1}
    else if(action==='sleep'||action==='lie'||action==='down'||action==='sf_knockdown'){combatBodyX=-1.15}
    else if(action==='fall'){combatBodyX=-.55;combatBodyZ=Math.sin(time*14)*.24}
    else if(action==='sf_stunned'){combatBodyZ=Math.sin(time*8)*.20;combatHeadX=-.18}
    body.rotation.z=smooth(body.rotation.z,combatBodyZ,12,dt);
    headPivot.rotation.x=smooth(headPivot.rotation.x,combatHeadX,12,dt);
    legParts.forEach(({hip,knee},index)=>{
      const swing=moving?Math.sin(phase+index*Math.PI)*(animation==='run'?.55:.32)
        :action==='push'?(index===0?-.42:.38)
        :action==='dance'?Math.sin(time*7.2+index*Math.PI)*.25:0;
      hip.rotation.x=smooth(hip.rotation.x,swing,12,dt);
      knee.rotation.x=smooth(knee.rotation.x,
        moving&&animation==='run'?Math.max(0,-Math.sin(phase+index*Math.PI))*.65
        :action==='push'?.35:0,12,dt);
    });
    if(animation==='sit'&&!action.startsWith('sf_')&&!['sleep','lie','down','fall'].includes(action)){
      const hipAng=action==='sit_floor'?-1.28:action==='toilet'?-.95:-.72;
      const kneeAng=action==='sit_floor'?.52:action==='toilet'?1.35:1.15;
      legParts.forEach(({hip,knee})=>{
        hip.rotation.x=smooth(hip.rotation.x,hipAng,7,dt);
        knee.rotation.x=smooth(knee.rotation.x,kneeAng,7,dt);
      });
      body.rotation.x=smooth(body.rotation.x,action==='toilet'?combatBodyX:action==='sit_floor'?.08:-.12,7,dt);
    }else body.rotation.x=smooth(body.rotation.x,combatBodyX,10,dt);
    records.blinkPhase=time;
    if(animation!=='tpose'&&time>=records.nextBlink){
      records.blinkPhase=time;
      const phaseBlink=(time-records.nextBlink)/.16;
      const amount=phaseBlink>=0&&phaseBlink<=1?Math.sin(Math.PI*phaseBlink):0;
      for(const {eye} of eyeParts)eye.scale.y=(records.face.eye||1)*(1-amount*.94);
      if(phaseBlink>1)records.nextBlink=time+2.6+(Math.sin(time*1.73)+1)*.9;
    }else applyFace();
    if(animation==='jump')root.position.y+=Math.abs(Math.sin(time*5.2))*.18;
  }

  function setRotation(yaw){
    records.fixedRotation=Number.isFinite(yaw)?yaw:null;
    if(records.fixedRotation!==null){
      records.worldYaw=records.fixedRotation;
      root.rotation.y=records.fixedRotation;
    }
  }

  function dispose(){
    records.disposed=true;
    root.parent?.remove(root);
    records.outlineMaterial.dispose();
    baseTorsoGeometry.dispose();
  }

  applyArt();

  return{
    root,anchors,update,setAnimation,setAction,setExpression,setFaceControl,setColor,
    setPieceVisible,setStyle,setFlat2DMode,setViewOrientation,
    setViewport,setArtParameter,exportArtData,importArtData,resetArtData,getProportions,
    setToonEnabled,setOutlineWidth,setRotation,dispose,
    get expression(){return records.expression},
    get animation(){return records.animation},
    get action(){return records.action},
    get flat2D(){return records.flat2D},
    get orientation(){return records.orientation},
    get worldYaw(){return records.worldYaw},
    get colors(){return{...colors}},
    get visiblePieces(){return{...pieceState}},
    get faceControls(){return{...records.face}},
    get styles(){return{...records.styles}},
    get outlineWidth(){return records.outlineScale-1}
  };
}

function styleControl(element){
  Object.assign(element.style,{width:'100%',accentColor:'#38bdf8'});
  return element;
}

function selectControl(options){
  const select=document.createElement('select');
  for(const [value,label] of options){
    const option=document.createElement('option');
    option.value=value;option.textContent=label;select.appendChild(option);
  }
  Object.assign(select.style,{width:'100%',padding:'5px',borderRadius:'7px',
    border:'1px solid #475569',background:'#0f172a',color:'#f8fafc'});
  return select;
}

export function createProtagonistLab({
  actor,studio,onToggle,onFlatMode,onOrbit,onZoom,onLighting,onAnimation,onBenchmark
}){
  const button=document.createElement('button');
  button.type='button';
  button.textContent='🧪 Protagonista';
  button.title='Abrir laboratorio del protagonista (F9)';
  Object.assign(button.style,{position:'fixed',right:'12px',bottom:'12px',zIndex:'6',
    display:'none',padding:'8px 11px',borderRadius:'10px',border:'1px solid #38bdf8',
    background:'rgba(12,19,32,.92)',color:'#f8fafc',font:'700 12px system-ui',
    cursor:'pointer',pointerEvents:'auto'});

  const panel=document.createElement('section');
  panel.setAttribute('aria-label','Laboratorio del protagonista 3D');
  panel.hidden=true;
  Object.assign(panel.style,{position:'fixed',right:'12px',bottom:'58px',zIndex:'6',
    width:'min(440px, calc(100vw - 24px))',maxHeight:'min(90vh,900px)',overflowY:'auto',
    boxSizing:'border-box',padding:'14px',borderRadius:'14px',
    border:'1px solid rgba(125,211,252,.55)',background:'rgba(9,15,28,.96)',
    color:'#f8fafc',font:'12px/1.35 system-ui',boxShadow:'0 16px 48px #0009',
    backdropFilter:'blur(12px)',pointerEvents:'auto'});
  const heading=document.createElement('div');
  heading.textContent='Laboratorio experimental · Protagonista';
  Object.assign(heading.style,{fontWeight:'800',fontSize:'14px',marginBottom:'4px'});
  const subheading=document.createElement('div');
  subheading.textContent='Los NPC y la simulación siguen en 2D.';
  subheading.style.cssText='color:#94a3b8;margin-bottom:12px';
  panel.append(heading,subheading);

  const grid=document.createElement('div');
  Object.assign(grid.style,{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'8px'});
  panel.appendChild(grid);
  document.body.append(button,panel);

  const addLabel=(text,control,wide=false)=>{
    const wrap=document.createElement('label');
    wrap.textContent=text;
    Object.assign(wrap.style,{display:'flex',flexDirection:'column',gap:'4px',
      color:'#cbd5e1',gridColumn:wide?'1 / -1':'auto'});
    wrap.appendChild(control);
    grid.appendChild(wrap);
    return control;
  };
  const makeButton=(label,action)=>{
    const element=document.createElement('button');
    element.type='button';element.textContent=label;element.onclick=action;
    Object.assign(element.style,{padding:'7px 8px',borderRadius:'8px',
      border:'1px solid #475569',background:'#1e293b',color:'#f8fafc',
      font:'700 11px system-ui',cursor:'pointer'});
    return element;
  };
  const modeButton=makeButton('Usar protagonista 3D',onToggle);
  grid.appendChild(modeButton);
  let modeEnabled=false;
  let flatMode=false;
  const updateModeButton=enabled=>{
    modeEnabled=!!enabled;
    modeButton.textContent=modeEnabled
      ?flatMode?'Volver al sprite 2D original':'Usar protagonista 2D'
      :'Usar protagonista 3D';
  };
  const flatModeButton=makeButton('Probar geometría nativa 2D',()=>{
    flatMode=!flatMode;
    if(typeof onFlatMode==='function')onFlatMode(flatMode);
    flatModeButton.textContent=flatMode
      ?'Volver al sprite 2D original':'Probar geometría nativa 2D';
  });
  grid.appendChild(flatModeButton);
  const editButton=makeButton('Editar geometría',()=>{panel.scrollTop=editorSection.offsetTop});
  grid.appendChild(editButton);
  const orbitButton=makeButton('Cámara orbital: OFF',()=>{
    orbitButton.textContent=onOrbit()?'Cámara orbital: ON':'Cámara orbital: OFF';
  });
  grid.appendChild(orbitButton);
  const animation=addLabel('Animación',selectControl([
    ['auto','Seguir el juego'],['idle','Reposo / respiración'],['walk','Caminar'],['run','Correr'],
    ['turn','Giro'],['sit','Sentarse'],['jump','Salto'],
    ['talk','Hablar'],['wave','Saludar']
  ]));
  animation.value='auto';
  animation.onchange=()=>onAnimation(animation.value);
  const expression=addLabel('Expresión',selectControl(EXPRESSIONS.map(value=>[
    value,{neutral:'Neutral',happy:'Feliz',annoyed:'Molesto',sad:'Triste',
      surprised:'Sorprendido',scared:'Asustado',tired:'Cansado',talking:'Hablando'}[value]
  ])));
  expression.onchange=()=>actor.setExpression(expression.value);
  const orientation=addLabel('Orientación del actor',selectControl([
    ['auto','Según cámara y movimiento'],['front','Frontal'],
    ['side','Lateral'],['back','Trasera']
  ]));
  orientation.onchange=()=>actor.setViewOrientation(orientation.value);
  for(const [name,label,options] of [
    ['hair','Cabello',[['short','Corto'],['afro','Afro'],['long','Largo'],['bun','Moño']]],
    ['eyes','Ojos',[['round','Redondos'],['wide','Abiertos'],['narrow','Estrechos']]],
    ['nose','Nariz',[['small','Pequeña'],['round','Redondeada'],['broad','Ancha']]],
    ['brows','Cejas',[['natural','Natural'],['thick','Gruesas'],['angled','Anguladas']]],
    ['beard','Barba',[['none','Sin barba'],['stubble','Sombra'],['mustache','Bigote'],
      ['goatee','Candado'],['full','Completa']]],
    ['accessory','Accesorio',[['none','Ninguno'],['glasses','Gafas'],
      ['shades','Lentes oscuros'],['headband','Cinta']]]
  ]){
    const control=addLabel(`Estilo: ${label}`,selectControl(options));
    control.onchange=()=>actor.setStyle(name,control.value);
  }
  const slider=(title,min,max,step,value,wide,change)=>{
    const input=styleControl(document.createElement('input'));
    input.type='range';input.min=String(min);input.max=String(max);
    input.step=String(step);input.value=String(value);
    const control=addLabel(title,input,wide);
    control.oninput=()=>change(Number(control.value));
    return control;
  };
  slider('Rotación 360°',-3.14,3.14,.01,0,true,value=>actor.setRotation(value));
  slider('Zoom',2.2,15,.1,6.2,true,value=>onZoom(value));
  const outlineInput=slider('Grosor del contorno',0,.09,.005,.025,true,
    value=>actor.setOutlineWidth(value));
  const toon=document.createElement('input');
  toon.type='checkbox';toon.checked=true;
  addLabel('Cel shading',toon);
  toon.onchange=()=>actor.setToonEnabled(toon.checked);
  const lighting=addLabel('Iluminación',selectControl([
    ['live','Escena actual'],['day','Día'],['night','Noche']
  ]));
  lighting.onchange=()=>onLighting(lighting.value);
  const colors=actor.colors;
  const colorInputs=new Map();
  for(const name of ['skin','hair','shirt','pants','shoes']){
    const input=document.createElement('input');
    input.type='color';input.value=colors[name];
    addLabel({skin:'Piel',hair:'Cabello',shirt:'Sudadera',pants:'Pantalón',
      shoes:'Calzado'}[name],input);
    input.oninput=()=>actor.setColor(name,input.value);
    colorInputs.set(name,input);
  }
  const piecesHeading=document.createElement('div');
  piecesHeading.textContent='Piezas intercambiables';
  Object.assign(piecesHeading.style,{gridColumn:'1 / -1',fontWeight:'700',
    marginTop:'6px',borderTop:'1px solid #475569',paddingTop:'9px'});
  grid.appendChild(piecesHeading);
  const pieceInputs=new Map();
  for(const [name,label] of [
    ['hair','Cabello'],['hoodie','Sudadera'],['pants','Pantalón'],['shoes','Zapatillas']
  ]){
    const input=document.createElement('input');
    input.type='checkbox';input.checked=true;
    addLabel(label,input);
    input.onchange=()=>actor.setPieceVisible(name,input.checked);
    pieceInputs.set(name,input);
  }
  const studioHeading=document.createElement('div');
  studioHeading.textContent='Comparador artístico';
  Object.assign(studioHeading.style,{gridColumn:'1 / -1',fontWeight:'700',
    marginTop:'6px',borderTop:'1px solid #475569',paddingTop:'9px'});
  grid.appendChild(studioHeading);
  const studioButton=makeButton('Abrir estudio ortográfico',()=>{
    studio.setActive(!studio.active);
    studioButton.textContent=studio.active?'Volver al juego':'Abrir estudio ortográfico';
  });
  studioButton.style.gridColumn='1 / -1';
  grid.appendChild(studioButton);
  const referenceInput=document.createElement('input');
  referenceInput.type='file';referenceInput.accept='image/*';
  referenceInput.style.width='100%';
  addLabel('Imagen de referencia',referenceInput,true);
  referenceInput.onchange=()=>studio.setReference(referenceInput.files?.[0]||null);
  const studioView=addLabel('Comparación',selectControl([
    ['model','Solo modelo'],['side','Lado a lado'],['overlay','Superposición'],
    ['reference','Solo referencia'],['silhouette','Silueta del modelo']
  ]),true);
  studioView.onchange=()=>studio.setMode(studioView.value);
  const studioPose=addLabel('Pose de estudio',selectControl([
    ['tpose','T-pose / brazos abiertos'],['idle','Pose normal']
  ]));
  studioPose.onchange=()=>studio.setPose(studioPose.value);
  const studioAngle=addLabel('Ángulo',selectControl([
    ['0','Frente'],['0.785398','Tres cuartos'],['1.570796','Lateral'],
    ['3.141593','Espalda']
  ]));
  studioAngle.onchange=()=>studio.setYaw(Number(studioAngle.value));
  slider('Opacidad de superposición',0,1,.01,.5,true,value=>studio.setOpacity(value));
  slider('Escala de referencia',.5,4,.05,1,true,
    value=>studio.setReferenceTransform('scale',value));
  slider('Referencia horizontal',-100,100,1,0,true,
    value=>studio.setReferenceTransform('x',value));
  slider('Referencia vertical',-100,100,1,0,true,
    value=>studio.setReferenceTransform('y',value));
  const captureButton=makeButton('Guardar captura real del motor',()=>{
    if(!studio.active){studio.setActive(true);studioButton.textContent='Volver al juego'}
    const link=document.createElement('a');
    link.href=studio.capture(innerWidth,innerHeight,performance.now()*.001);
    link.download=`isla-cero-${studioPose.value}-${studioAngle.options[studioAngle.selectedIndex].textContent.toLowerCase().replace(/\s+/g,'-')}.png`;
    link.click();
  });
  captureButton.style.gridColumn='1 / -1';
  grid.appendChild(captureButton);
  const faceNames={eye:'Apertura de ojos',pupil:'Dirección pupilas',
    lids:'Párpados',brows:'Cejas',mouth:'Boca'};
  const faceInputs=new Map();
  for(const [name,label] of Object.entries(faceNames)){
    const limits=name==='eye'?[.35,1.45,1]:name==='lids'?[0,1,0]:[-1,1,0];
    faceInputs.set(name,slider(label,limits[0],limits[1],.01,limits[2],true,
      value=>actor.setFaceControl(name,value)));
  }
  const editorSection=document.createElement('section');
  Object.assign(editorSection.style,{gridColumn:'1 / -1',borderTop:'1px solid #475569',
    paddingTop:'10px',marginTop:'8px'});
  const editorTitle=document.createElement('div');
  editorTitle.textContent='Editor de geometría · cambios en vivo';
  editorTitle.style.cssText='font-weight:800;font-size:14px;margin-bottom:8px';
  editorSection.appendChild(editorTitle);
  const proportions=document.createElement('div');
  proportions.setAttribute('aria-live','polite');
  proportions.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));'+
    'gap:5px;margin-bottom:9px;padding:8px;border-radius:7px;background:#0f172a;'+
    'font-size:11px;line-height:1.4';
  editorSection.appendChild(proportions);
  function syncProportions(){
    const p=actor.getProportions();
    proportions.textContent=`Altura: ${p.height} u · Cabeza: ${p.headHeightPercent}% de altura · `+
      `Ancho cabeza: ${p.headWidthPercent}% · Ancho torso: ${p.torsoWidthPercent}% · `+
      `Piernas: ${p.legHeightPercent}% · Envergadura: ${p.armSpanPercent}% `+
      '(porcentajes respecto a la altura total en T-pose)';
  }
  const artInputs=new Map();
  const groups=[...new Set(PROTAGONIST_ART_CONTROLS.map(item=>item.group))];
  for(const groupName of groups){
    const details=document.createElement('details');
    details.open=groupName==='Cabeza y rostro'||groupName==='Cuerpo base';
    Object.assign(details.style,{border:'1px solid #475569',borderRadius:'8px',
      padding:'7px 9px',marginBottom:'7px',background:'#152238'});
    const summary=document.createElement('summary');
    summary.textContent=groupName;
    summary.style.cssText='cursor:pointer;font-weight:700;margin-bottom:5px';
    details.appendChild(summary);
    for(const spec of PROTAGONIST_ART_CONTROLS.filter(item=>item.group===groupName)){
      const row=document.createElement('label');
      Object.assign(row.style,{display:'grid',gridTemplateColumns:'125px 1fr 66px',
        gap:'6px',alignItems:'center',margin:'6px 0'});
      const title=document.createElement('span');
      title.textContent=spec.label;
      const range=document.createElement('input');
      range.type='range';range.min=String(spec.min);range.max=String(spec.max);
      range.step=String(spec.step);range.value=String(spec.value);
      range.style.width='100%';range.style.accentColor='#38bdf8';
      const number=document.createElement('input');
      number.type='number';number.min=range.min;number.max=range.max;
      number.step=range.step;number.value=range.value;
      Object.assign(number.style,{width:'100%',boxSizing:'border-box',padding:'3px',
        background:'#0f172a',border:'1px solid #475569',borderRadius:'5px',color:'#fff'});
      range.oninput=()=>{
        number.value=String(actor.setArtParameter(spec.key,range.value));syncProportions()};
      number.onchange=()=>{
        const value=actor.setArtParameter(spec.key,number.value);
        number.value=range.value=String(value);syncProportions();
      };
      row.append(title,range,number);
      details.appendChild(row);
      artInputs.set(spec.key,{range,number});
    }
    editorSection.appendChild(details);
  }
  const jsonBox=document.createElement('textarea');
  jsonBox.rows=8;
  jsonBox.setAttribute('aria-label','Datos JSON del protagonista');
  Object.assign(jsonBox.style,{width:'100%',boxSizing:'border-box',resize:'vertical',
    background:'#0f172a',color:'#dbeafe',border:'1px solid #475569',
    borderRadius:'7px',padding:'7px',font:'11px/1.35 monospace'});
  editorSection.appendChild(jsonBox);
  const editorButtons=document.createElement('div');
  Object.assign(editorButtons.style,{display:'grid',gridTemplateColumns:'1fr 1fr',
    gap:'6px',marginTop:'7px'});
  editorSection.appendChild(editorButtons);
  function syncEditor(){
    const data=actor.exportArtData();
    syncProportions();
    for(const [name,{range,number}] of artInputs){
      range.value=number.value=String(data.params[name]);
    }
    for(const [name,input] of colorInputs)input.value=data.colors[name];
    for(const [name,input] of pieceInputs)input.checked=data.visiblePieces[name];
    for(const [name,input] of faceInputs)input.value=String(data.faceControls[name]);
    expression.value=data.expression;
    toon.checked=data.toon;
    outlineInput.value=String(data.outlineWidth);
    jsonBox.value=JSON.stringify(data,null,2);
  }
  const showJson=()=>{syncEditor();status.textContent='JSON actualizado: cópialo o descárgalo.'};
  editorButtons.appendChild(makeButton('Mostrar JSON',showJson));
  editorButtons.appendChild(makeButton('Copiar JSON',()=>{
    syncEditor();jsonBox.select();
    if(navigator.clipboard?.writeText)
      navigator.clipboard.writeText(jsonBox.value).then(()=>{
        status.textContent='JSON copiado al portapapeles.';
      }).catch(()=>{status.textContent='JSON seleccionado; usa Ctrl+C.'});
    else status.textContent='JSON seleccionado; usa Ctrl+C.';
  }));
  editorButtons.appendChild(makeButton('Descargar JSON',()=>{
    syncEditor();
    const url=URL.createObjectURL(new Blob([jsonBox.value],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download='isla-cero-protagonista-art-v1.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent='Archivo JSON descargado.';
  }));
  editorButtons.appendChild(makeButton('Aplicar JSON',()=>{
    try{
      actor.importArtData(jsonBox.value);syncEditor();
      status.textContent='Datos aplicados al protagonista.';
    }catch(error){status.textContent=`JSON inválido: ${error.message}`}
  }));
  editorButtons.appendChild(makeButton('Guardar aquí',()=>{
    localStorage.setItem('isla-cero-protagonista-art-v1',
      JSON.stringify(actor.exportArtData()));
    status.textContent='Diseño guardado en este navegador.';
  }));
  editorButtons.appendChild(makeButton('Recuperar guardado',()=>{
    try{
      const saved=localStorage.getItem('isla-cero-protagonista-art-v1');
      if(!saved)throw new Error('No hay diseño guardado.');
      actor.importArtData(saved);syncEditor();
      status.textContent='Diseño recuperado.';
    }catch(error){status.textContent=error.message}
  }));
  editorButtons.appendChild(makeButton('Restablecer base',()=>{
    actor.resetArtData();syncEditor();
    status.textContent='Proporciones y colores restablecidos.';
  }));
  editorButtons.appendChild(makeButton('Cargar tu propuesta',()=>{
    actor.importArtData({version:1,...SHARED_USER_PRESET});syncEditor();
    status.textContent='Tu configuración compartida se cargó en el editor.';
  }));
  const jsonFile=document.createElement('input');
  jsonFile.type='file';jsonFile.accept='.json,application/json';
  jsonFile.style.cssText='width:100%;margin-top:8px';
  jsonFile.onchange=async()=>{
    try{
      const file=jsonFile.files?.[0];
      if(!file)return;
      actor.importArtData(await file.text());syncEditor();
      status.textContent='Archivo JSON cargado.';
    }catch(error){status.textContent=`Archivo inválido: ${error.message}`}
  };
  editorSection.appendChild(jsonFile);
  grid.appendChild(editorSection);
  const benchmarkCount=addLabel('Copias temporales',selectControl([
    ['1','1 · Individual'],['10','10 · Grupo'],['25','25 · Calle'],
    ['50','50 · Multitud'],['100','100 · Estrés'],['150','150 · Población']
  ]),true);
  const benchmark=makeButton('Medir 2D vs 3D',()=>{
    benchmark.disabled=true;
    status.textContent='Midiendo…';
    Promise.resolve(onBenchmark(Number(benchmarkCount.value))).then(result=>{
      status.textContent=result;
    }).catch(error=>{
      status.textContent=`Error: ${error.message}`;
    }).finally(()=>{benchmark.disabled=false});
  });
  grid.appendChild(benchmark);
  const status=document.createElement('output');
  status.textContent='F5 alterna el motor; F7 activa la cámara libre.';
  Object.assign(status.style,{gridColumn:'1 / -1',color:'#94a3b8',whiteSpace:'pre-wrap',
    fontSize:'11px',marginTop:'3px'});
  grid.appendChild(status);
  syncEditor();

  let active=false,open=false;
  const setOpen=value=>{
    open=!!value&&active;
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
  };
  const setActive=value=>{
    active=!!value;
    button.style.display=active?'block':'none';
    if(!active){
      setOpen(false);
      studio.setActive(false);
      studioButton.textContent='Abrir estudio ortográfico';
    }
  };
  button.addEventListener('click',()=>setOpen(!open));
  document.addEventListener('keydown',event=>{
    if(event.key==='F9'&&active){
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(!open);
    }
  },true);

  return{
    setActive,setOpen,
    setMode:updateModeButton,
    setFlatMode(enabled){
      flatMode=!!enabled;
      flatModeButton.textContent=flatMode
        ?'Volver al sprite 2D original':'Probar geometría nativa 2D';
      updateModeButton(modeEnabled);
    },
    setOrbit(enabled){orbitButton.textContent=`Cámara orbital: ${enabled?'ON':'OFF'}`},
    get isOpen(){return open},button,panel
  };
}
