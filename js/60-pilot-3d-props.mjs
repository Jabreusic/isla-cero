// ISLA CERO — 60-pilot-3d-props: Texturas 3D locales (sin deslizamiento) para vehículos y objetos.
// Genera un pack RGBA 100% tileable (pintura metálica/metal cepillado, polímero/goma,
// tela/cuero/lona y madera/piedra) con proyección tri-planar en espacio métrico local,
// relieve normalizado, reflejo clearcoat Fresnel en carrocerías y emisividad en faros/pantallas.

export const PROP_SURFACES=[
  'carpaint',
  'metal',
  'rubber',
  'plastic',
  'fabric',
  'propwood',
  'propstone',
  'emissive'
];

const PROP_SURFACE_CODE={
  carpaint:0,
  metal:1,
  rubber:2,
  plastic:3,
  fabric:4,
  propwood:5,
  propstone:6,
  emissive:7
};

export const PROP_SURFACE_SPEC={
  carpaint:{specular:'#e2edf7',shininess:96},
  metal:{specular:'#cbd5e1',shininess:68},
  rubber:{specular:'#333a44',shininess:18},
  plastic:{specular:'#8d99a6',shininess:38},
  fabric:{specular:'#2e2a26',shininess:12},
  propwood:{specular:'#4f3e2e',shininess:24},
  propstone:{specular:'#3c3c3a',shininess:14},
  emissive:{specular:'#ffffff',shininess:80}
};

/**
 * Clasifica la superficie 3D de una pieza de vehículo (carrocería, cromo, goma, tapicería, faros).
 */
export function classifyVehiclePartSurface(partId='',color=''){
  const id=String(partId||'').toLowerCase();
  const col=String(color||'').trim().toLowerCase();

  if(/headlamp|taillamp|emitter|instrument|beacon|siren|neon|led|brake|signal/.test(id))return 'emissive';
  if(/seat|cushion|headrest|armrest|upholstery|sofa|bed|canvas|tarp|awning|cover/.test(id))return 'fabric';
  if(/pod|skirt|tire|wheel|carpet|steering$|mudflap|rubber|grip|mat|pedal/.test(id))return 'rubber';
  if(/grille|bumper|chassis|handle|trim|mirror|exhaust|fork|column|frame|rail|bar|rack|pipe|chain|engine|motor|dash|console|license|plate|hinge/.test(id))return 'metal';
  if(/wood|crate|plank|bed-wood|cargo-wood|bench/.test(id))return 'propwood';
  if(col==='#fff4b1'||col==='#5be7ef'||col==='#b4fbff'||col==='#ef555e')return 'emissive';
  return 'carpaint';
}

/**
 * Clasifica la superficie 3D de una pieza de objeto urbano, puesto o mobiliario.
 */
export function classifyObjectPartSurface(partId='',modelKey='',color=''){
  const id=String(partId||'').toLowerCase();
  const key=String(modelKey||'').toLowerCase();

  if(/screen|monitor|tv|lamp|bulb|neon|led|glow|light|beacon|flame|ember|sign-glow/.test(id))return 'emissive';
  if(/awning|canopy|umbrella|tarp|cloth|fabric|pillow|mattress|sheet|sofa|couch|cushion|rug|carpet|curtain|bed|flag|banner|chair-seat/.test(id))return 'fabric';
  if(/tire|wheel|rubber|hose|cable|bin|trash|garbage|bag/.test(id))return 'rubber';
  if(/wood|plank|table|desk|shelf|cabinet|crate|bench|chair|counter|barrel-wood|trunk|log|fence|stool|wardrobe|dresser|frame-wood|handle/.test(id)
    ||/bench|table|chair|crate|desk|bed|wardrobe|cabinet|shelf/.test(key)&&!/metal|steel|iron|glass/.test(id))return 'propwood';
  if(/stone|rock|concrete|planter|fountain|statue|pillar|base|curb|pot|brick|pottery|ceramic|sink|toilet|tile/.test(id)
    ||/fountain|monument|planter|barrier|rock|stone/.test(key))return 'propstone';
  if(/metal|steel|iron|chrome|pipe|pole|post|grill|stove|fridge|oven|hydrant|tank|machine|engine|pump|ac|fan|vent|gate|rail|lamp-post|generator|panel|box|ubox/.test(id)
    ||/hydrant|pole|lamp|fridge|stove|grill|ubox|generator|atm|vending|trash|dumpster|cart/.test(key))return 'metal';
  return 'plastic';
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
    sum+=periodicNoise(u,v,freq,seed+o*41)*amp;
    norm+=amp;
    amp*=.5;
    freq*=2;
  }
  return sum/norm;
}

/**
 * Genera el pack RGBA 100% tileable de texturas 3D para vehículos y objetos:
 * - R: Pintura metálica / metal cepillado (micro-escama fina + líneas de cepillado)
 * - G: Goma / polímero moldeado (grano antideslizante + micro-estriado)
 * - B: Tela tejida / cuero / lona de toldos (trama cruzada + suavidad textil)
 * - A: Madera / piedra orgánica (veta direccional + poro natural)
 */
export function createPropTexturePack(THREE,size=512,anisotropy=8){
  const data=new Uint8Array(size*size*4);
  const twoPi=Math.PI*2;
  for(let y=0;y<size;y++){
    const v=y/size;
    for(let x=0;x<size;x++){
      const u=x/size;
      const idx=(y*size+x)*4;

      // R: Metal cepillado + micro-escama metálica para carrocería y cromo
      const brushed=periodicNoise(u,v*.18,48,17)*.52+periodicNoise(u,v,96,31)*.30;
      const flake=periodicNoise(u,v,128,53);
      const metalVal=Math.max(0,Math.min(1,.22+brushed*.56+flake*.22));

      // G: Goma y polímero con micro-grano y estriado sutil
      const rubberGrain=periodicNoise(u,v,64,79)*.55+periodicNoise(u,v,128,97)*.30;
      const rib=.5+.5*Math.sin((u*20+v*4)*twoPi);
      const rubberVal=Math.max(0,Math.min(1,rubberGrain*.74+rib*.22+.04));

      // B: Trama textil / cuero / lona (tejido fino + ligero grano)
      const warp=.5+.5*Math.sin(u*48*twoPi);
      const weft=.5+.5*Math.sin(v*48*twoPi);
      const weave=(warp*.5+weft*.5);
      const clothSoft=periodicFbm(u,v,8,3,137);
      const fabricVal=Math.max(0,Math.min(1,weave*.44+clothSoft*.46+.10));

      // A: Madera fina y poro mineral para muebles, bancos y jardineras
      const woodWarp=periodicFbm(u,v,4,2,173)*1.8;
      const rings=.5+.5*Math.sin((v*18+woodWarp)*twoPi);
      const grainFine=periodicNoise(u*.35,v,48,199)*.48+periodicNoise(u,v,96,227)*.24;
      const woodVal=Math.max(0,Math.min(1,rings*.46+grainFine*.46+.08));

      data[idx]=Math.round(metalVal*255);
      data[idx+1]=Math.round(rubberVal*255);
      data[idx+2]=Math.round(fabricVal*255);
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
 * Inyecta texturizado 3D tri-planar en espacio métrico local (sin deslizamiento al moverse),
 * reflejo clearcoat Fresnel en carrocerías, relieve normalizado y emisividad en faros/pantallas.
 */
export function applyProp3DShader(shader,texturePack,surfaceKind='plastic'){
  const code=PROP_SURFACE_CODE[surfaceKind]??3;
  shader.uniforms.uPropPack={value:texturePack};
  shader.uniforms.uPropSurface={value:code};

  shader.vertexShader=shader.vertexShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vPropLocalPos;
varying vec3 vPropLocalNormal;`
  );
  shader.vertexShader=shader.vertexShader.replace(
    '#include <worldpos_vertex>',
    `#include <worldpos_vertex>
vec3 pCol0 = vec3( modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2] );
vec3 pCol1 = vec3( modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2] );
vec3 pCol2 = vec3( modelMatrix[2][0], modelMatrix[2][1], modelMatrix[2][2] );
vec3 pScale = vec3( length( pCol0 ), length( pCol1 ), length( pCol2 ) );
vPropLocalPos = transformed * pScale;
vPropLocalNormal = normalize( objectNormal );`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <common>',
    `#include <common>
varying vec3 vPropLocalPos;
varying vec3 vPropLocalNormal;
uniform sampler2D uPropPack;
uniform float uPropSurface;

vec4 samplePropTriplanar(vec3 lp, vec3 ln, float scale){
  vec3 blend = abs(ln);
  blend = max(blend - 0.15, vec3(0.001));
  blend /= (blend.x + blend.y + blend.z);
  vec4 sx = texture2D(uPropPack, lp.zy * scale);
  vec4 sy = texture2D(uPropPack, lp.xz * scale);
  vec4 sz = texture2D(uPropPack, lp.xy * scale);
  return sx * blend.x + sy * blend.y + sz * blend.z;
}

float pickPropChannel(vec4 s, float surf){
  if (surf < 1.5) return s.r;      // carpaint / metal
  if (surf < 3.5) return s.g;      // rubber / plastic
  if (surf < 4.5) return s.b;      // fabric
  if (surf < 6.5) return s.a;      // propwood / propstone
  return s.r;                      // emissive
}`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#include <color_fragment>
     float pCamDist = length(vViewPosition);
     float pDetailFade = 1.0 - smoothstep(24.0, 92.0, pCamDist);
     vec3 pN = normalize(vPropLocalNormal);
     float pScale = (uPropSurface < 0.5) ? 1.45
       : (uPropSurface < 1.5) ? 1.15
       : (uPropSurface < 2.5) ? 1.85
       : (uPropSurface < 4.5) ? 2.15 : 1.05;
     vec4 pTex = samplePropTriplanar(vPropLocalPos, pN, pScale);
     float pMicro = pickPropChannel(pTex, uPropSurface);
     float pSpecMod = 0.5;
     vec3 pEmissiveBoost = vec3(0.0);

     if (uPropSurface < 0.5) {
       // Carrocería automotriz: pintura metálica con micro-escama y clearcoat Fresnel
       vec3 pViewDir = normalize(vViewPosition);
       float pFresnel = pow(1.0 - clamp(abs(dot(normalize(vNormal), pViewDir)), 0.0, 1.0), 2.8);
       float pFlake = mix(0.92, 1.10, pMicro);
       vec3 pSkyReflect = mix(vec3(0.75, 0.85, 0.96), vec3(1.0, 0.99, 0.96), clamp(pN.y * 0.5 + 0.5, 0.0, 1.0));
       diffuseColor.rgb = mix(diffuseColor.rgb * mix(1.0, pFlake, pDetailFade), pSkyReflect, 0.08 + 0.28 * pFresnel);
       pSpecMod = 1.35 + 0.45 * pFresnel;
     } else if (uPropSurface < 1.5) {
       // Metal / cromo / acero cepillado
       float pShade = mix(0.82, 1.18, pMicro);
       diffuseColor.rgb *= mix(1.0, pShade, 0.45 + 0.55 * pDetailFade);
       pSpecMod = 1.15;
     } else if (uPropSurface < 2.5) {
       // Goma / hover-pods / polímero oscuro
       float pShade = mix(0.78, 1.14, pMicro);
       diffuseColor.rgb *= mix(1.0, pShade, 0.45 + 0.55 * pDetailFade);
       pSpecMod = 0.22;
     } else if (uPropSurface < 3.5) {
       // Plástico satinado y equipamiento urbano
       float pShade = mix(0.90, 1.09, pMicro);
       diffuseColor.rgb *= mix(1.0, pShade, 0.35 + 0.65 * pDetailFade);
       pSpecMod = 0.58;
     } else if (uPropSurface < 4.5) {
       // Tela, cuero, tapicería y lonas de puestos
       float pShade = mix(0.82, 1.14, pMicro);
       diffuseColor.rgb *= mix(1.0, pShade, 0.45 + 0.55 * pDetailFade);
       pSpecMod = 0.14;
     } else if (uPropSurface < 5.5) {
       // Madera de muebles, bancos y puestos
       float pShade = mix(0.80, 1.16, pMicro);
       diffuseColor.rgb *= mix(1.0, pShade, 0.45 + 0.55 * pDetailFade);
       pSpecMod = 0.38;
     } else if (uPropSurface < 6.5) {
       // Piedra / hormigón de mobiliario urbano y jardineras
       float pShade = mix(0.79, 1.15, pMicro * 0.7 + pTex.g * 0.3);
       diffuseColor.rgb *= mix(1.0, pShade, 0.45 + 0.55 * pDetailFade);
       pSpecMod = 0.18;
     } else {
       // Faros, luces traseras, emisores hover y pantallas
       float pLens = 0.88 + 0.24 * pMicro;
       diffuseColor.rgb *= pLens;
       pEmissiveBoost = diffuseColor.rgb * 0.62;
       pSpecMod = 1.4;
     }`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <emissivemap_fragment>',
    `#include <emissivemap_fragment>
     totalEmissiveRadiance += pEmissiveBoost;`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <specularmap_fragment>',
    `#include <specularmap_fragment>
     specularStrength *= pSpecMod;`
  );

  shader.fragmentShader=shader.fragmentShader.replace(
    '#include <normal_fragment_maps>',
    `#include <normal_fragment_maps>
     if (pDetailFade > 0.01 && uPropSurface > 0.5 && uPropSurface < 6.5) {
       float pEps = 0.025;
       float pHx = pickPropChannel(samplePropTriplanar(vPropLocalPos + vec3(pEps, 0.0, 0.0), pN, pScale), uPropSurface);
       float pHy = pickPropChannel(samplePropTriplanar(vPropLocalPos + vec3(0.0, pEps, 0.0), pN, pScale), uPropSurface);
       float pHz = pickPropChannel(samplePropTriplanar(vPropLocalPos + vec3(0.0, 0.0, pEps), pN, pScale), uPropSurface);
       float pStrength = (uPropSurface > 3.5 && uPropSurface < 6.5) ? 1.15 : 0.85;
       vec3 pGrad = vec3(pMicro - pHx, pMicro - pHy, pMicro - pHz) * (pStrength * pDetailFade);
       pGrad -= pN * dot(pGrad, pN);
       vec3 pViewPerturb = (viewMatrix * vec4(pGrad, 0.0)).xyz;
       normal = normalize(normal + pViewPerturb);
     }`
  );
}
