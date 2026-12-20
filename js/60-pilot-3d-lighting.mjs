// ISLA CERO — 60-pilot-3d-lighting: Sistema de micro-luces LED, halos suaves y parpadeos realistas.
// Proporciona ondas determinísticas de parpadeo/pulso (LED de estado, actividad de datos,
// tubos fluorescentes, neón urbano, marquesinas) y sprites aditivos ligeros para dar vida
// a objetos electrónicos, puestos callejeros, cámaras, cajas eléctricas e interiores.

export const LED_PATTERNS=[
  'steady',
  'heartbeat',
  'blink',
  'activity',
  'fluorescent',
  'neon',
  'marquee'
];

function fract(v){
  return v-Math.floor(v);
}

function hash1(n){
  return fract(Math.sin(n*127.1+311.7)*43758.5453123);
}

/**
 * Calcula la intensidad instantánea [0..1.15] de un LED o luminaria según su patrón.
 */
export function computeLedPulse(pattern='steady',phase=0,timeSeconds=0){
  const t=timeSeconds+phase;
  switch(pattern){
    case 'heartbeat':{
      const wave=.5+.5*Math.sin(t*2.4);
      return .28+.72*Math.pow(wave,1.8);
    }
    case 'blink':{
      const cycle=fract(t*.85);
      return cycle<.28?1:.08;
    }
    case 'activity':{
      const slot=Math.floor(t*11);
      const burst=hash1(slot+phase*17.3);
      return burst>.58?1:burst>.32?.42:.12;
    }
    case 'fluorescent':{
      const hum=.96+.04*Math.sin(t*29.5);
      const cell=Math.floor(t*1.6);
      const glitchSeed=hash1(cell+phase*13.7);
      if(glitchSeed>.91){
        const sub=fract(t*1.6);
        if(sub<.09||(sub>.14&&sub<.20))return .34;
      }
      return hum;
    }
    case 'neon':{
      const buzz=.93+.07*Math.sin(t*22+phase*3);
      const cell=Math.floor(t*2.2);
      if(hash1(cell+phase*9.1)>.93&&fract(t*2.2)<.14)return .46;
      return buzz;
    }
    case 'marquee':{
      const wave=.5+.5*Math.sin(t*5.5+phase*4.2);
      return .22+.88*Math.pow(wave,2.2);
    }
    case 'steady':
    default:
      return .97+.03*Math.sin(t*6.2);
  }
}

/**
 * Genera una textura radial suave 64x64 para halos LED (tintable por color).
 */
export function createLedHaloTexture(THREE){
  const size=64;
  const data=new Uint8Array(size*size*4);
  const half=(size-1)/2;
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const dx=(x-half)/half;
      const dy=(y-half)/half;
      const r=Math.hypot(dx,dy);
      const core=Math.max(0,1-r/.36);
      const aura=Math.max(0,1-r);
      const alpha=Math.min(1,core*core*.75+aura*aura*aura*.55);
      const idx=(y*size+x)*4;
      data[idx]=255;
      data[idx+1]=255;
      data[idx+2]=255;
      data[idx+3]=Math.round(alpha*255);
    }
  }
  const texture=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
  texture.minFilter=THREE.LinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.generateMipmaps=false;
  texture.needsUpdate=true;
  return texture;
}

/**
 * Crea una micro-luz LED (diodo + halo aditivo opcional) lista para animarse por cuadro.
 */
export function createMicroLed(THREE,haloTexture,options={}){
  const {
    x=0,y=0,z=0,
    color='#38bdf8',
    radius=.032,
    haloScale=.32,
    pattern='heartbeat',
    phase=0,
    baseOpacity=.85,
    nightOnly=false,
    withBead=true,
    lightIntensity=0,
    lightDistance=0,
    dayFactor=.25
  }=options;

  const group=new THREE.Group();
  group.name='micro-led';
  group.position.set(x,y,z);

  let bead=null;
  if(withBead){
    const beadMat=new THREE.MeshBasicMaterial({color,toneMapped:false});
    bead=new THREE.Mesh(new THREE.SphereGeometry(radius,6,5),beadMat);
    bead.name='micro-led-bead';
    group.add(bead);
  }

  let halo=null;
  if(haloTexture&&haloScale>0){
    const haloMat=new THREE.SpriteMaterial({
      map:haloTexture,
      color,
      transparent:true,
      opacity:baseOpacity,
      depthWrite:false,
      blending:THREE.AdditiveBlending,
      toneMapped:false
    });
    halo=new THREE.Sprite(haloMat);
    halo.name='micro-led-halo';
    halo.scale.setScalar(haloScale);
    group.add(halo);
  }

  const lightSource=lightIntensity>0&&lightDistance>0
    ?{x,y,z,color,baseIntensity:lightIntensity,intensity:lightIntensity,distance:lightDistance,dayFactor}
    :null;

  return{
    group,
    bead,
    halo,
    baseColor:new THREE.Color(color),
    haloScale,
    pattern,
    phase,
    baseOpacity,
    nightOnly,
    lightSource
  };
}

/**
 * Actualiza un conjunto de micro-LEDs y sus fuentes de luz dinámicas en cada cuadro.
 */
export function updateMicroLeds(leds,timeSeconds,lightsOn=1,blackout=false,powerFactor=1){
  if(!leds||!leds.length)return;
  for(let i=0;i<leds.length;i++){
    const led=leds[i];
    const pulse=computeLedPulse(led.pattern,led.phase,timeSeconds);
    const envFactor=led.nightOnly?lightsOn:(.32+.68*lightsOn);
    const power=blackout?(led.pattern==='blink'?.45:.08):powerFactor;
    const strength=Math.max(0,Math.min(1.25,pulse*envFactor*power));

    if(led.bead){
      led.bead.visible=strength>.03;
      if(led.bead.visible){
        led.bead.material.color.copy(led.baseColor).multiplyScalar(.45+.75*strength);
      }
    }
    if(led.halo){
      const op=led.baseOpacity*strength;
      led.halo.visible=op>.015;
      if(led.halo.visible){
        led.halo.material.opacity=Math.min(1,op);
        const s=led.haloScale*(.86+.22*pulse);
        led.halo.scale.set(s,s,1);
      }
    }
    if(led.lightSource){
      led.lightSource.intensity=led.lightSource.baseIntensity*pulse*power;
    }
  }
}
