// ISLA CERO — 60-pilot-3d-ground: Sistema de texturas y materiales 3D del terreno.
// Genera mapas procedurales tileables de alta densidad (césped, asfalto, hormigón/losetas,
// arena/tierra), un mapa de pesos por bioma con transiciones orgánicas entre los 12 distritos
// y un shader 3D con relieve normalizado por superficie, pendiente topográfica y respuesta especular.

export const DISTRICT_TRANSITION_BAND=8.5;

// Perfiles de superficie base (R: césped, G: asfalto, B: hormigón/loseta, A: arena/tierra)
// organizados en la cuadrícula geográfica 3 columnas (Oeste, Centro, Este) × 4 filas (Norte a Sur).
export const DISTRICT_SURFACE_GRID=[
  // Fila 0: z < -112 (Isla Mágica, Parque Logístico Norte, Bahía Esmeralda)
  [
    {id:'parque_magico',grass:.66,asphalt:.02,concrete:.26,sand:.06},
    {id:'centro_norte',grass:.06,asphalt:.18,concrete:.70,sand:.06},
    {id:'bahia_norte',grass:.06,asphalt:.02,concrete:.14,sand:.78}
  ],
  // Fila 1: -112 <= z < -38 (Valle Verde, Distrito Central 2041, Costa Dorada)
  [
    {id:'valle_verde',grass:.88,asphalt:.00,concrete:.02,sand:.10},
    {id:'ciudad',grass:.04,asphalt:.08,concrete:.88,sand:.00},
    {id:'playa',grass:.06,asphalt:.02,concrete:.20,sand:.72}
  ],
  // Fila 2: -38 <= z < 38 (Lomas del Oeste, Barrio Sur, Zona Industrial)
  [
    {id:'lomas_oeste',grass:.72,asphalt:.02,concrete:.06,sand:.20},
    {id:'barrio',grass:.10,asphalt:.04,concrete:.24,sand:.62},
    {id:'puerto',grass:.02,asphalt:.26,concrete:.68,sand:.04}
  ],
  // Fila 3: z >= 38 (Mirador del Oeste, Ensanche Sur, Complejo Industrial Sur)
  [
    {id:'mirador_oeste',grass:.68,asphalt:.02,concrete:.08,sand:.22},
    {id:'ensanche_sur',grass:.16,asphalt:.04,concrete:.20,sand:.60},
    {id:'parque_ind_sur',grass:.03,asphalt:.28,concrete:.64,sand:.05}
  ]
];

function smoothstep(edge0,edge1,value){
  const t=Math.max(0,Math.min(1,(value-edge0)/(edge1-edge0)));
  return t*t*(3-2*t);
}

// Ruido determinístico suave en coordenadas del mundo para romper líneas rectas entre distritos.
export function organicWorldNoise(x,z){
  const n1=Math.sin(x*.09+z*.07)*Math.cos(z*.08-x*.06);
  const n2=Math.sin(x*.17-z*.15+1.4)*.45;
  const n3=Math.cos(x*.27+z*.23-2.1)*.20;
  return (n1+n2+n3)/1.65;
}

function signedBoxDistance(box,x,z){
  const dx=Math.max(box.x0-x,0,x-box.x1);
  const dz=Math.max(box.z0-z,0,z-box.z1);
  if(dx>0||dz>0)return Math.hypot(dx,dz);
  return -Math.min(x-box.x0,box.x1-x,z-box.z0,box.z1-z);
}

function blendWeights(base,target,amount){
  const t=Math.max(0,Math.min(1,amount));
  const inv=1-t;
  return{
    grass:base.grass*inv+target.grass*t,
    asphalt:base.asphalt*inv+target.asphalt*t,
    concrete:base.concrete*inv+target.concrete*t,
    sand:base.sand*inv+target.sand*t
  };
}

function normalizeWeights(w){
  const sum=w.grass+w.asphalt+w.concrete+w.sand;
  if(sum<=1e-6)return{grass:.25,asphalt:.25,concrete:.25,sand:.25};
  return{grass:w.grass/sum,asphalt:w.asphalt/sum,concrete:w.concrete/sum,sand:w.sand/sum};
}

/**
 * Clasifica los pesos de material 3D en cualquier punto (x, z) del mundo
 * con transiciones suaves y orgánicas entre distritos adyacentes.
 */
export function classifyGroundSurface(x,z,roads=[],sidewalks=[],band=DISTRICT_TRANSITION_BAND){
  const warpX=organicWorldNoise(x,z)*band*.34;
  const warpZ=organicWorldNoise(x+73.1,z-41.7)*band*.34;
  const px=x+warpX;
  const pz=z+warpZ;

  const tx0=smoothstep(-38-band,-38+band,px);
  const tx1=smoothstep(38-band,38+band,px);
  const wx=[1-tx0,tx0*(1-tx1),tx1];

  const tz0=smoothstep(-112-band,-112+band,pz);
  const tz1=smoothstep(-38-band,-38+band,pz);
  const tz2=smoothstep(38-band,38+band,pz);
  const wz=[1-tz0,tz0*(1-tz1),tz1*(1-tz2),tz2];

  let weights={grass:0,asphalt:0,concrete:0,sand:0};
  for(let r=0;r<4;r++){
    const rw=wz[r];
    if(rw<=0)continue;
    for(let c=0;c<3;c++){
      const w=rw*wx[c];
      if(w<=0)continue;
      const cell=DISTRICT_SURFACE_GRID[r][c];
      weights.grass+=cell.grass*w;
      weights.asphalt+=cell.asphalt*w;
      weights.concrete+=cell.concrete*w;
      weights.sand+=cell.sand*w;
    }
  }

  // Zonas características dentro de los distritos (playa dorada, parques verdes, explanadas)
  if(z<-38&&z>-198&&x>82){
    const beachMix=smoothstep(84,92,x+warpX*.35);
    weights=blendWeights(weights,{grass:0,asphalt:0,concrete:.02,sand:.98},beachMix);
  }
  // Explanada festiva de Isla Mágica
  const magicDist=signedBoxDistance({x0:-132,x1:-44,z0:-190,z1:-118},x,z);
  if(magicDist<4){
    weights=blendWeights(weights,{grass:.18,asphalt:.02,concrete:.66,sand:.14},1-smoothstep(-2,4,magicDist));
  }
  // Parques urbanos protegidos con transición suave al entorno
  const greenZones=[
    {x0:-32,x1:-20,z0:16,z1:22.2},
    {x0:-33,x1:-19,z0:-71,z1:-57},
    {x0:86,x1:89.5,z0:-86,z1:-70}
  ];
  for(const zone of greenZones){
    const d=signedBoxDistance(zone,x,z);
    if(d<2.4){
      weights=blendWeights(weights,{grass:.92,asphalt:0,concrete:.04,sand:.04},1-smoothstep(-.6,2.4,d));
    }
  }

  // Aceras y calzadas reales con borde suave para evitar dientes de sierra
  let walkBlend=0;
  for(let i=0;i<sidewalks.length;i++){
    const d=signedBoxDistance(sidewalks[i],x,z);
    if(d<.9){
      const b=1-smoothstep(-.35,.9,d);
      if(b>walkBlend)walkBlend=b;
      if(walkBlend>=.99)break;
    }
  }
  if(walkBlend>0){
    weights=blendWeights(weights,{grass:.02,asphalt:.06,concrete:.88,sand:.04},walkBlend*.92);
  }

  let roadBlend=0;
  for(let i=0;i<roads.length;i++){
    const d=signedBoxDistance(roads[i],x,z);
    if(d<.65){
      const b=1-smoothstep(-.25,.65,d);
      if(b>roadBlend)roadBlend=b;
      if(roadBlend>=.99)break;
    }
  }
  if(roadBlend>0){
    weights=blendWeights(weights,{grass:0,asphalt:.96,concrete:.04,sand:0},roadBlend);
  }

  return normalizeWeights(weights);
}

// Generador determinístico rápido para texturas procedurales 100% tileables.
function tileHash(ix,iy,period,seed){
  const wx=((ix%period)+period)%period;
  const wy=((iy%period)+period)%period;
  let h=(Math.imul(wx,374761393)^Math.imul(wy,668265263)^Math.imul(seed,1442695041))|0;
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}

function periodicValueNoise(u,v,freq,seed){
  const fx=u*freq,fy=v*freq;
  const x0=Math.floor(fx),y0=Math.floor(fy);
  const tx=fx-x0,ty=fy-y0;
  const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty);
  const n00=tileHash(x0,y0,freq,seed);
  const n10=tileHash(x0+1,y0,freq,seed);
  const n01=tileHash(x0,y0+1,freq,seed);
  const n11=tileHash(x0+1,y0+1,freq,seed);
  const nx0=n00+(n10-n00)*sx;
  const nx1=n01+(n11-n01)*sx;
  return nx0+(nx1-nx0)*sy;
}

function periodicFbm(u,v,baseFreq,octaves,seed){
  let sum=0,amp=.5,norm=0,freq=baseFreq;
  for(let o=0;o<octaves;o++){
    sum+=periodicValueNoise(u,v,freq,seed+o*31)*amp;
    norm+=amp;
    amp*=.5;
    freq*=2;
  }
  return sum/norm;
}

/**
 * Genera una textura RGBA 100% tileable de 512x512 donde cada canal contiene
 * el micro-relieve y detalle de alta frecuencia de una superficie 3D:
 * - R: Césped tropical y suelo orgánico (briznas, matas, micro-sombras)
 * - G: Asfalto y agregado mineral (gravilla fina, micro-fisuras, rodadura)
 * - B: Hormigón, aceras y losetas urbanas (juntas de dilatación, poro mineral)
 * - A: Arena costera y tierra compactada (ondulaciones de viento, piedrillas)
 */
export function createGroundMaterialPack(THREE,size=512,anisotropy=8){
  const data=new Uint8Array(size*size*4);
  const twoPi=Math.PI*2;
  for(let y=0;y<size;y++){
    const v=y/size;
    for(let x=0;x<size;x++){
      const u=x/size;
      const idx=(y*size+x)*4;

      // R: Césped tropical — mezcla de matas orgánicas + briznas direccionales finas
      const grassMacro=periodicFbm(u,v,6,3,11);
      const grassBlades=periodicValueNoise(u+Math.sin(v*twoPi*4)*.018,v,32,29)*.6
        +periodicValueNoise(u,v+Math.cos(u*twoPi*3)*.015,64,43)*.4;
      const grassClump=Math.sin((u*18+grassMacro*2.4)*twoPi)*.08;
      const grassVal=Math.max(0,Math.min(1,grassMacro*.48+grassBlades*.44+grassClump+.06));

      // G: Asfalto — agregado mineral fino + poro grueso + micro-fisura sutil
      const aspMacro=periodicFbm(u,v,8,3,71);
      const aspGrit=periodicValueNoise(u,v,48,89)*.55+periodicValueNoise(u,v,96,103)*.45;
      const crackWave=Math.abs(periodicFbm(u,v,5,2,131)-.5);
      const crackDip=crackWave<.022?(1-crackWave/.022)*.26:0;
      const aspVal=Math.max(0,Math.min(1,aspMacro*.35+aspGrit*.65-crackDip));

      // B: Hormigón / losetas — cuadrícula de losas 4x4 con bisel y grano de cemento
      const slabU=(u*4)%1,slabV=(v*4)%1;
      const edgeU=Math.min(slabU,1-slabU),edgeV=Math.min(slabV,1-slabV);
      const joint=Math.min(edgeU,edgeV);
      const jointMask=joint<.028?joint/.028:1;
      const bevel=joint>=.028&&joint<.065?.05*(1-(joint-.028)/.037):0;
      const slabTint=(tileHash(Math.floor(u*4),Math.floor(v*4),4,157)-.5)*.10;
      const concGrain=periodicFbm(u,v,12,3,173)*.55+periodicValueNoise(u,v,64,191)*.45;
      const concVal=Math.max(0,Math.min(1,(concGrain*.78+slabTint+bevel+.14)*(.42+.58*jointMask)));

      // A: Arena / tierra cálida — ondulaciones eólicas suaves + piedrecillas minerales
      const rippleWarp=periodicFbm(u,v,4,2,211)*1.35;
      const ripple=.5+.5*Math.sin((u*6+v*2+rippleWarp)*twoPi);
      const sandFine=periodicValueNoise(u,v,48,227)*.55+periodicValueNoise(u,v,96,241)*.45;
      const pebble=periodicValueNoise(u,v,24,263)>.86?.18:0;
      const sandVal=Math.max(0,Math.min(1,ripple*.42+sandFine*.46+pebble+.06));

      data[idx]=Math.round(grassVal*255);
      data[idx+1]=Math.round(aspVal*255);
      data[idx+2]=Math.round(concVal*255);
      data[idx+3]=Math.round(sandVal*255);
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

/**
 * Genera el mapa RGBA world-space de pesos por superficie (splatmap)
 * que cubre exactamente world.bounds con transiciones orgánicas entre distritos.
 */
export function createGroundSplatTexture(THREE,bounds,roads=[],sidewalks=[],resolution=256){
  const data=new Uint8Array(resolution*resolution*4);
  const width=bounds.x1-bounds.x0;
  const depth=bounds.z1-bounds.z0;
  for(let iy=0;iy<resolution;iy++){
    // DataTexture row 0 corresponds to UV v=0 (world z1 in PlaneGeometry with flipY=false),
    // mientras CanvasTexture usa flipY=true por defecto (v=1 en top = z0).
    // Mantenemos el mismo mapeo que state.groundTexture (v=1 -> z0, v=0 -> z1).
    const v=(iy+.5)/resolution;
    const worldZ=bounds.z1-v*depth;
    for(let ix=0;ix<resolution;ix++){
      const u=(ix+.5)/resolution;
      const worldX=bounds.x0+u*width;
      const w=classifyGroundSurface(worldX,worldZ,roads,sidewalks);
      const idx=(iy*resolution+ix)*4;
      data[idx]=Math.round(w.grass*255);
      data[idx+1]=Math.round(w.asphalt*255);
      data[idx+2]=Math.round(w.concrete*255);
      data[idx+3]=Math.round(w.sand*255);
    }
  }
  const texture=new THREE.DataTexture(data,resolution,resolution,THREE.RGBAFormat);
  texture.wrapS=texture.wrapT=THREE.ClampToEdgeWrapping;
  texture.minFilter=THREE.LinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=false;
  texture.needsUpdate=true;
  return texture;
}

/**
 * Inyecta el sombreado 3D multi-superficie, transiciones orgánicas de distrito,
 * relieve normalizado y respuesta especular en el MeshPhongMaterial del terreno.
 */
export function applyGround3DShader(shader,uniforms){
  Object.assign(shader.uniforms,uniforms);

  shader.vertexShader=shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vGroundWorldPos;
varying vec3 vGroundWorldNormal;`
  );
  shader.vertexShader=shader.vertexShader.replace(
    '#include <worldpos_vertex>',
    `#include <worldpos_vertex>
vec4 gWorldPos = modelMatrix * vec4( transformed, 1.0 );
vGroundWorldPos = gWorldPos.xyz;
vGroundWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vGroundWorldPos;
varying vec3 vGroundWorldNormal;
uniform float uPilotDaylight;
uniform float uPilotNight;
uniform vec2 uPilotLampPositions[16];
uniform int uPilotLampCount;
uniform sampler2D uGroundDetail;
uniform vec2 uDetailRepeat;
uniform sampler2D uGroundMaterials;
uniform sampler2D uGroundSplat;
uniform float uRoadWet;
uniform float uRainTime;

float groundHash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float groundNoise2D(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(groundHash21(i), groundHash21(i + vec2(1.0, 0.0)), u.x),
    mix(groundHash21(i + vec2(0.0, 1.0)), groundHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <map_fragment>',
    `#include <map_fragment>
     float gCamDist = length(vViewPosition);
     float gDetailFade = 1.0 - smoothstep(26.0, 118.0, gCamDist);
     float gMacroNoise = groundNoise2D(vGroundWorldPos.xz * 0.095) * 0.65
       + groundNoise2D(vGroundWorldPos.xz * 0.24 + vec2(11.3, 7.1)) * 0.35;

     // Muestreo de splatmap con ligera perturbación orgánica en bordes de distrito
     vec4 gSplatRaw = texture2D(uGroundSplat, vMapUv);
     float gRoadMask = smoothstep(0.68, 0.92, gSplatRaw.g);
     vec2 gEdgeWarp = (vec2(gMacroNoise, groundNoise2D(vGroundWorldPos.xz * 0.14 + vec2(3.7, 19.2))) - 0.5)
       * 0.011 * (1.0 - gRoadMask);
     vec4 gSplat = texture2D(uGroundSplat, clamp(vMapUv + gEdgeWarp, vec2(0.002), vec2(0.998)));
     float gSplatSum = max(0.0001, gSplat.r + gSplat.g + gSplat.b + gSplat.a);
     gSplat /= gSplatSum;

     // Micro-texturas 3D de alta densidad (~2.85 m/mosaico = ~180 px/m) + octava macro anti-repetición
     vec2 gFineUv = vGroundWorldPos.xz * 0.35;
     vec2 gMidUv = vGroundWorldPos.xz * 0.085 + vec2(0.31, 0.17);
     vec4 gMatFine = texture2D(uGroundMaterials, gFineUv);
     vec4 gMatMid = texture2D(uGroundMaterials, gMidUv);
     vec4 gMatMix = mix(gMatMid, gMatFine, 0.72);
     float gGroundMicroHeight = dot(gMatFine, gSplat);

     // Contraste y matiz cromático específico por material
     vec3 gGrassTint = mix(vec3(0.84, 0.90, 0.78), vec3(1.13, 1.16, 0.96), gMatMix.r);
     vec3 gAsphaltTint = mix(vec3(0.82, 0.84, 0.87), vec3(1.16, 1.17, 1.18), gMatMix.g);
     vec3 gConcreteTint = mix(vec3(0.86, 0.87, 0.89), vec3(1.12, 1.12, 1.10), gMatMix.b);
     vec3 gSandTint = mix(vec3(0.87, 0.83, 0.76), vec3(1.13, 1.10, 1.03), gMatMix.a);
     vec3 gSurfaceMod = gGrassTint * gSplat.r + gAsphaltTint * gSplat.g
       + gConcreteTint * gSplat.b + gSandTint * gSplat.a;

     // Variación orgánica en zonas de transición entre distritos (donde no domina un solo bioma)
     float gMaxWeight = max(max(gSplat.r, gSplat.g), max(gSplat.b, gSplat.a));
     float gTransitionZone = smoothstep(0.92, 0.50, gMaxWeight) * (1.0 - gRoadMask);
     float gTransitionPatch = smoothstep(0.32, 0.72, gMacroNoise);
     gSurfaceMod *= mix(1.0, mix(0.91, 1.07, gTransitionPatch), gTransitionZone * 0.75);

     // Relieve por pendiente 3D en colinas (Lomas del Oeste, Valle Verde, taludes)
     float gSlope = smoothstep(0.06, 0.28, 1.0 - clamp(vGroundWorldNormal.y, 0.0, 1.0));
     float gRockGrain = gMatFine.b * 0.6 + gMatMid.a * 0.4;
     vec3 gSlopeColor = mix(vec3(0.45, 0.41, 0.34), vec3(0.62, 0.56, 0.45), gRockGrain);
     diffuseColor.rgb = mix(diffuseColor.rgb, gSlopeColor, gSlope * 0.42 * (1.0 - gRoadMask));

     // Orilla húmeda cerca del litoral este (x > 99.5)
     float gWetCoast = smoothstep(99.5, 104.2, vGroundWorldPos.x) * gSplat.a;
     diffuseColor.rgb *= mix(1.0, 0.82, gWetCoast);

     // Micro-grano complementario y fusión suave por distancia
     float groundGrain = texture2D(uGroundDetail, vMapUv * uDetailRepeat).r;
     diffuseColor.rgb *= mix(vec3(1.0), gSurfaceMod, 0.35 + 0.65 * gDetailFade);
     diffuseColor.rgb *= 1.0 + (groundGrain - 0.5) * (0.09 * gDetailFade);

     // Especularidad diferenciada por superficie (asfalto, Distrito Central 2041 y orilla húmeda)
     float gCentralDistrict = step(-38.0, vGroundWorldPos.x) * step(vGroundWorldPos.x, 38.0)
       * step(-112.0, vGroundWorldPos.z) * step(vGroundWorldPos.z, -38.0);
     float gSurfaceSpec = gSplat.g * 0.72 + gSplat.b * (0.35 + 0.45 * gCentralDistrict)
       + gSplat.a * 0.14 + gSplat.r * 0.08 + gWetCoast * 0.85;

     if (uRoadWet > 0.001 && gRoadMask > 0.01) {
       vec2 p = vGroundWorldPos.xz;
       float wet = uRoadWet * gRoadMask;
       float low = groundNoise2D(p * 0.88) * 0.68 + gMacroNoise * 0.32;
       float puddle = smoothstep(0.78 - wet * 0.25, 0.85 - wet * 0.25, low) * wet;
       float ripple = sin(p.x * 24.0 + p.y * 9.0 + uRainTime * 4.0 + groundGrain * 2.0);
       float sky = 0.24 + 0.56 * pow(1.0 - abs(normalize(vViewPosition).z), 2.0);
       diffuseColor.rgb *= 1.0 - wet * 0.30;
       diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36,0.51,0.64) * (sky + ripple * 0.045), puddle * 0.76);
       gSurfaceSpec += 0.4 * wet + 0.8 * puddle;
     }

     float pilotDayMix = smoothstep(0.04, 0.5, uPilotDaylight);
     diffuseColor.rgb *= mix(vec3(0.84, 0.89, 0.98), vec3(1.0), pilotDayMix);
     for (int i = 0; i < 16; i++) {
       if (i >= uPilotLampCount) break;
       float lampDistance = distance(vMapUv, uPilotLampPositions[i]);
       float lampGlow = 1.0 - smoothstep(0.0, 0.065, lampDistance);
       float reliefBoost = 0.88 + 0.24 * gGroundMicroHeight;
       diffuseColor.rgb += vec3(1.0, 0.55, 0.28) * lampGlow * uPilotNight * 0.32 * reliefBoost;
     }`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <specularmap_fragment>',
    `#include <specularmap_fragment>
     specularStrength *= clamp(gSurfaceSpec, 0.05, 1.5);`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',
    `#include <normal_fragment_maps>
     if (gDetailFade > 0.01) {
       float gStep = 0.0045;
       float gHx = dot(texture2D(uGroundMaterials, gFineUv + vec2(gStep, 0.0)), gSplat);
       float gHz = dot(texture2D(uGroundMaterials, gFineUv + vec2(0.0, gStep)), gSplat);
       float gReliefScale = (gSplat.r * 1.15 + gSplat.g * 0.85 + gSplat.b * 1.05 + gSplat.a * 0.95) * gDetailFade;
       vec3 gWorldPerturb = vec3((gGroundMicroHeight - gHx) * 2.1, 0.0, (gGroundMicroHeight - gHz) * 2.1) * gReliefScale;
       vec3 gViewPerturb = (viewMatrix * vec4(gWorldPerturb, 0.0)).xyz;
       normal = normalize(normal + gViewPerturb);
     }`
  );
}
