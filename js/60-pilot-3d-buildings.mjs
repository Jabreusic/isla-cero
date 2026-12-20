// ISLA CERO — 60-pilot-3d-buildings: Texturas arquitectónicas 3D tri-planares para edificios.
// Genera un pack RGBA 100% tileable de alta densidad (estuco/bloque, paneles urbanos/ladrillo,
// techos acanalados/tejas y madera/vidrio) e inyecta sombreado 3D en espacio de mundo sin
// estiramiento UV, compatible con el compilador estático de mallas (compileStaticMeshes).

export const BUILDING_SURFACES=['stucco','modern','industrial','roof','wood','glass'];

const SURFACE_CODE={
  stucco:0,
  modern:1,
  industrial:2,
  roof:3,
  wood:4,
  glass:5
};

const MODERN_BUILDING_KEYS=new Set([
  'ciudad','corporate-tower','residential-tower','bank','clinic','police',
  'tech-store','hotel','casino','city-hall','civic'
]);

const INDUSTRIAL_BUILDING_KEYS=new Set([
  'puerto','workshop','utility-plant','fuel-station','gas-plant','hardware-store'
]);

const GLASS_COLORS=new Set([
  '#385566','#315367','#345468','#537a84','#3c5663','#476476',
  '#64b5f6','#7dd3fc','#38bdf8','#0ea5e9','#93c5fd','#bae6fd'
]);

/**
 * Clasifica la superficie arquitectónica 3D de una pieza o edificio.
 */
export function classifyBuildingPartSurface(partId='',buildingKey='',color='',style=null){
  const id=String(partId||'').toLowerCase();
  const key=String(buildingKey||'').toLowerCase();
  const col=String(color||'').trim().toLowerCase();

  if(/window|glass|vidrio|screen|display|vitrin|mirror/.test(id)||GLASS_COLORS.has(col))return 'glass';
  if(/roof|techo|eave|canopy|parapet|awning|marquesina|ridge|toldo/.test(id))return 'roof';
  if(/door|puerta|porch|deck|shutter|louver|persiana|wood|madera|bar|counter|bench|plank/.test(id))return 'wood';
  if(/tank|rollup|garage|bay|container|crane|pipe|vent|metal|steel|grill/.test(id))return 'industrial';

  if(style&&style.central)return 'modern';
  if(style&&style.kind==='garage')return 'industrial';
  if(MODERN_BUILDING_KEYS.has(key))return 'modern';
  if(INDUSTRIAL_BUILDING_KEYS.has(key))return 'industrial';
  return 'stucco';
}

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
 * Genera el pack RGBA 100% tileable de texturas arquitectónicas 3D:
 * - R: Estuco tropical y bloque de hormigón (grano fino de llana, hiladas sutiles, desgaste)
 * - G: Paneles arquitectónicos modernos / revestimiento urbano (juntas limpias, grano cepillado)
 * - B: Techos acanalados / tejas e industrial (nervaduras rítmicas, traslapes, pátina)
 * - A: Madera arquitectónica y lamas (vetas direccionales, listones y micro-relieve)
 */
export function createBuildingTexturePack(THREE,size=512,anisotropy=8){
  const data=new Uint8Array(size*size*4);
  const twoPi=Math.PI*2;
  for(let y=0;y<size;y++){
    const v=y/size;
    for(let x=0;x<size;x++){
      const u=x/size;
      const idx=(y*size+x)*4;

      // R: Estuco caribeño + sutil huella de bloque revocado
      const stuccoMacro=periodicFbm(u,v,6,3,19);
      const stuccoFine=periodicNoise(u,v,48,41)*.58+periodicNoise(u,v,96,67)*.42;
      const courseV=(v*6)%1;
      const blockSeam=courseV<.035?.11*(1-courseV/.035):0;
      const stuccoVal=Math.max(0,Math.min(1,stuccoMacro*.42+stuccoFine*.52+.08-blockSeam));

      // G: Paneles arquitectónicos / fachadas modernas (cuadrícula 2x3 + cepillado vertical)
      const panU=(u*2)%1,panV=(v*3)%1;
      const edgeU=Math.min(panU,1-panU),edgeV=Math.min(panV,1-panV);
      const seam=Math.min(edgeU,edgeV);
      const seamMask=seam<.022?seam/.022:1;
      const bevel=seam>=.022&&seam<.05?.06*(1-(seam-.022)/.028):0;
      const panelVar=(tileHash(Math.floor(u*2),Math.floor(v*3),6,107)-.5)*.08;
      const brushed=periodicNoise(u,v*.25,32,127)*.45+periodicNoise(u,v,64,149)*.35;
      const modernVal=Math.max(0,Math.min(1,(.48+brushed*.32+panelVar+bevel)*(.34+.66*seamMask)));

      // B: Techo acanalado / zinc y teja + traslape horizontal
      const flute=.5+.5*Math.sin(u*14*twoPi);
      const sharpFlute=Math.pow(flute,.75);
      const lapV=(v*3)%1;
      const lapShadow=lapV<.045?(1-lapV/.045)*.28:0;
      const roofPatina=periodicFbm(u,v,8,3,181);
      const roofVal=Math.max(0,Math.min(1,sharpFlute*.58+roofPatina*.34+.08-lapShadow));

      // A: Madera arquitectónica (tablas horizontales con veta orgánica)
      const plankRow=Math.floor(v*6);
      const plankV=(v*6)%1;
      const plankGroove=plankV<.045?plankV/.045:1;
      const plankShift=tileHash(plankRow,3,6,223);
      const grain=periodicNoise(u+plankShift,v*6,16,239)*.55
        +.5*Math.sin((v*42+periodicFbm(u,v,4,2,251)*2.2)*twoPi)*.22+.22;
      const woodVal=Math.max(0,Math.min(1,(.28+grain*.62)*(.42+.58*plankGroove)));

      data[idx]=Math.round(stuccoVal*255);
      data[idx+1]=Math.round(modernVal*255);
      data[idx+2]=Math.round(roofVal*255);
      data[idx+3]=Math.round(woodVal*255);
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
 * Inyecta texturizado 3D tri-planar, relieve normalizado y respuesta especular
 * en un MeshPhongMaterial de edificio (individual o compilado con vertexColors).
 */
export function applyBuilding3DShader(shader,texturePack,surfaceKind='stucco'){
  const code=SURFACE_CODE[surfaceKind]??0;
  shader.uniforms.uBuildingPack={value:texturePack};
  shader.uniforms.uBuildingSurface={value:code};

  shader.vertexShader=shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vBldWorldPos;
varying vec3 vBldWorldNormal;`
  );
  shader.vertexShader=shader.vertexShader.replace(
    '#include <worldpos_vertex>',
    `#include <worldpos_vertex>
vec4 bWorldPos = modelMatrix * vec4( transformed, 1.0 );
vBldWorldPos = bWorldPos.xyz;
vBldWorldNormal = normalize( mat3( modelMatrix ) * objectNormal );`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vBldWorldPos;
varying vec3 vBldWorldNormal;
uniform sampler2D uBuildingPack;
uniform float uBuildingSurface;

vec4 sampleBuildingTriplanar(vec3 wp, vec3 wn, float scale){
  vec3 blend = abs(wn);
  blend = max(blend - 0.15, vec3(0.001));
  blend /= (blend.x + blend.y + blend.z);
  vec4 sx = texture2D(uBuildingPack, wp.zy * scale);
  vec4 sy = texture2D(uBuildingPack, wp.xz * scale);
  vec4 sz = texture2D(uBuildingPack, wp.xy * scale);
  return sx * blend.x + sy * blend.y + sz * blend.z;
}

float pickBuildingChannel(vec4 sample4, float surf){
  if (surf < 0.5) return sample4.r;      // stucco
  if (surf < 1.5) return sample4.g;      // modern
  if (surf < 2.5) return mix(sample4.b, sample4.g, 0.42); // industrial
  if (surf < 3.5) return sample4.b;      // roof
  if (surf < 4.5) return sample4.a;      // wood
  return sample4.g;                      // glass
}`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#include <color_fragment>
     float bCamDist = length(vViewPosition);
     float bDetailFade = 1.0 - smoothstep(36.0, 128.0, bCamDist);
     vec3 bN = normalize(vBldWorldNormal);
     float bScale = (uBuildingSurface > 2.5 && uBuildingSurface < 3.5) ? 0.55
       : (uBuildingSurface > 3.5 && uBuildingSurface < 4.5) ? 0.65
       : (uBuildingSurface > 0.5 && uBuildingSurface < 1.5) ? 0.28 : 0.42;
     vec4 bTexFine = sampleBuildingTriplanar(vBldWorldPos, bN, bScale);
     vec4 bTexMacro = sampleBuildingTriplanar(vBldWorldPos + vec3(13.7, 5.1, 9.3), bN, bScale * 0.22);
     float bMicro = pickBuildingChannel(bTexFine, uBuildingSurface);
     float bMacro = pickBuildingChannel(bTexMacro, uBuildingSurface);
     float bSpecMod = 0.28;

     if (uBuildingSurface < 0.5) {
       // Estuco tropical / bloque: textura cálida + ligera pátina en la base y bajo aleros
       float bShade = mix(0.84, 1.12, bMicro * 0.72 + bMacro * 0.28);
       float bBaseDamp = 1.0 - 0.11 * (1.0 - smoothstep(0.0, 1.35, fract(vBldWorldPos.y * 0.18) * 5.5)) * (1.0 - abs(bN.y));
       diffuseColor.rgb *= mix(1.0, bShade * bBaseDamp, 0.38 + 0.62 * bDetailFade);
       bSpecMod = 0.16;
     } else if (uBuildingSurface < 1.5) {
       // Fachada moderna / 2041: paneles limpios con juntas arquitectónicas y brillo satinado
       float bShade = mix(0.82, 1.13, bMicro * 0.78 + bMacro * 0.22);
       diffuseColor.rgb *= mix(1.0, bShade, 0.42 + 0.58 * bDetailFade);
       bSpecMod = 0.78;
     } else if (uBuildingSurface < 2.5) {
       // Industrial / taller / puerto: chapa acanalada y hormigón crudo con desgaste
       float bShade = mix(0.76, 1.14, bMicro * 0.75 + bMacro * 0.25);
       diffuseColor.rgb *= mix(1.0, bShade, 0.45 + 0.55 * bDetailFade);
       bSpecMod = 0.55;
     } else if (uBuildingSurface < 3.5) {
       // Techos y aleros: acanalado/teja con relieve marcado y leve decoloración solar
       float bShade = mix(0.75, 1.17, bMicro * 0.76 + bMacro * 0.24);
       diffuseColor.rgb *= mix(1.0, bShade, 0.45 + 0.55 * bDetailFade);
       bSpecMod = 0.34;
     } else if (uBuildingSurface < 4.5) {
       // Madera, puertas y persianas: veta cálida y brillo satinado
       float bShade = mix(0.80, 1.15, bMicro * 0.8 + bMacro * 0.2);
       diffuseColor.rgb *= mix(1.0, bShade, 0.42 + 0.58 * bDetailFade);
       bSpecMod = 0.42;
     } else {
       // Vidrio arquitectónico: reflejo de cielo + profundidad interior + líneas sutiles
       vec3 bViewDir = normalize(vViewPosition);
       float bFresnel = pow(1.0 - clamp(abs(dot(normalize(vNormal), bViewDir)), 0.0, 1.0), 2.4);
       float bHorizon = smoothstep(-0.2, 0.85, sin(vBldWorldPos.y * 0.75 + vBldWorldPos.x * 0.18 + vBldWorldPos.z * 0.18));
       vec3 bSkyTint = mix(vec3(0.46, 0.68, 0.84), vec3(0.86, 0.94, 1.0), bHorizon);
       diffuseColor.rgb = mix(diffuseColor.rgb * (0.86 + 0.22 * bMicro), bSkyTint, 0.22 + 0.42 * bFresnel);
       bSpecMod = 1.65;
     }`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <specularmap_fragment>',
    `#include <specularmap_fragment>
     specularStrength *= bSpecMod;`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',
    `#include <normal_fragment_maps>
     if (bDetailFade > 0.01 && uBuildingSurface < 4.5) {
       float bEps = 0.045;
       float bHx = pickBuildingChannel(sampleBuildingTriplanar(vBldWorldPos + vec3(bEps, 0.0, 0.0), bN, bScale), uBuildingSurface);
       float bHy = pickBuildingChannel(sampleBuildingTriplanar(vBldWorldPos + vec3(0.0, bEps, 0.0), bN, bScale), uBuildingSurface);
       float bHz = pickBuildingChannel(sampleBuildingTriplanar(vBldWorldPos + vec3(0.0, 0.0, bEps), bN, bScale), uBuildingSurface);
       float bStrength = (uBuildingSurface > 2.5 && uBuildingSurface < 3.5) ? 1.55
         : (uBuildingSurface > 1.5 && uBuildingSurface < 2.5) ? 1.35 : 1.05;
       vec3 bGrad = vec3(bMicro - bHx, bMicro - bHy, bMicro - bHz) * (bStrength * bDetailFade);
       bGrad -= bN * dot(bGrad, bN);
       vec3 bViewPerturb = (viewMatrix * vec4(bGrad, 0.0)).xyz;
       normal = normalize(normal + bViewPerturb);
     }`
  );
}
