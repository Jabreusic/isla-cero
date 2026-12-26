import {createCoast,createOcean} from './60-pilot-3d-ocean.mjs';
function clamp(v,min,max){return Math.max(min,Math.min(max,v))}
function smoothstep(edge0,edge1,x){
  const t=clamp((x-edge0)/(edge1-edge0),0,1);
  return t*t*(3-2*t);
}
function hexToRgb(hex){
  const n=parseInt(hex.slice(1),16);
  return[((n>>16)&255)/255,((n>>8)&255)/255,(n&255)/255];
}
function lerpRgb(a,b,t){
  const k=clamp(t,0,1);
  return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
}
function mixThree(nightHex,dayHex,twilightHex,daylight,twilight,twilightWeight){
  const base=lerpRgb(hexToRgb(nightHex),hexToRgb(dayHex),daylight);
  return lerpRgb(base,hexToRgb(twilightHex),clamp(twilight*twilightWeight,0,1));
}

export function computeStreetLampFlicker(damage,phase,seconds){
  const wear=clamp(Number(damage)||0,0,1);
  if(wear===0)return 1;
  const numericTime=Number(seconds);
  const time=Number.isFinite(numericTime)?numericTime:0;
  const offset=Number(phase)||0;
  const steady=1-wear*.18;
  const glow=.9+.1*(.5+.5*Math.sin(time*(7+wear*15)+offset));
  const stutter=Math.sin(time*(2.1+wear*3)+offset*2.7)>.9
    &&Math.sin(time*(17+wear*21)+offset*.7)>.15 ? .08 : 1;
  return clamp(steady*glow*stutter,.04,1);
}

export function computeWorldHorizon(bounds){
  const width=Math.max(1,bounds.x1-bounds.x0);
  const depth=Math.max(1,bounds.z1-bounds.z0);
  const radius=Math.hypot(width/2,depth/2);
  const fogFar=Math.max(180,radius*2+130);
  const cameraFar=fogFar+120;
  const shelfInner=radius+35;
  const shelfOuter=shelfInner+85;
  return{
    centerX:(bounds.x0+bounds.x1)/2,
    centerZ:(bounds.z0+bounds.z1)/2,
    radius,
    fogNear:Math.max(64,radius*.85),
    fogFar,
    cameraFar,
    shelfInner,
    shelfOuter,
    coastOuter:shelfOuter+12,
    seaRadius:radius+cameraFar+100
  };
}

/**
 * Pure lighting, sky, and horizon state calculation for the Barrio Sur 3D pilot.
 */
export function computeAtmosphereState(hour,{insideRoom=false,blackout=false}={}){
  const solarHour=((Number(hour)%24)+24)%24;
  const sunAngle=(solarHour-6)/12*Math.PI;
  const rawSunSin=Math.sin(sunAngle);
  const daylight=clamp(rawSunSin,0,1);
  const dawn=Math.exp(-Math.pow((solarHour-6.1)/1.45,2));
  const dusk=Math.exp(-Math.pow((solarHour-18.1)/1.45,2));
  const twilight=clamp(dawn+dusk,0,1);
  const night=1-smoothstep(.02,.38,daylight);

  // Sun & moon directions on sky sphere
  const azimuth=(solarHour-6)/24*Math.PI*2;
  const sunElev=clamp(rawSunSin,-.35,1);
  const sunHoriz=Math.sqrt(Math.max(.04,1-sunElev*sunElev));
  const sunDir=[Math.cos(azimuth)*sunHoriz,sunElev,Math.sin(azimuth)*sunHoriz];
  const moonElev=clamp(-rawSunSin*.85+.18,.16,.92);
  const moonHoriz=Math.sqrt(Math.max(.04,1-moonElev*moonElev));
  const moonDir=[-Math.cos(azimuth)*moonHoriz,moonElev,-Math.sin(azimuth)*moonHoriz];

  // Key directional light switches smoothly from sun (day/twilight) to moonlight (night)
  const useMoon=daylight<.04;
  const keyDir=useMoon?moonDir:sunDir;
  const keyColor=useMoon
    ?hexToRgb('#8db2e8')
    :mixThree('#9bb8ff','#fff4db','#ff9857',daylight,twilight,.86);
  const keyIntensity=insideRoom
    ?(blackout?.22:.58)
    :(useMoon?.82+night*.3:.34+daylight*2.05+twilight*.35);

  // Secondary soft fill/bounce light opposite the key light for readable 3D shading
  const fillDir=[-keyDir[0],Math.max(.35,keyDir[1]*.6+.25),-keyDir[2]];
  const fillColor=insideRoom
    ?(blackout?hexToRgb('#475569'):hexToRgb('#ffe5c2'))
    :mixThree('#7085a8','#9ec9e6','#d98d73',daylight,twilight,.55);
  const fillIntensity=insideRoom
    ?(blackout?.28:.72)
    :(.68+daylight*.28+twilight*.14);

  // Hemisphere ambient light
  const hemiSky=insideRoom
    ?(blackout?hexToRgb('#334155'):hexToRgb('#fff1d6'))
    :mixThree('#6b83a7','#b9dcf2','#f0aa82',daylight,twilight,.62);
  const hemiGround=insideRoom
    ?(blackout?hexToRgb('#1e293b'):hexToRgb('#8c7056'))
    :mixThree('#57687e','#6c7a62','#6e564a',daylight,twilight,.48);
  const hemiIntensity=insideRoom
    ?(blackout?.45:1.15)
    :(1.08+daylight*.66+twilight*.1);

  // Sky dome 3-stop gradient (zenith -> mid -> horizon)
  const zenithColor=mixThree('#071022','#2f78b8','#2e3c6b',daylight,twilight,.68);
  const midSkyColor=mixThree('#10203a','#6eb2d4','#a86970',daylight,twilight,.76);
  const horizonColor=mixThree('#172940','#b7d9da','#f2a36b',daylight,twilight,.88);

  // Clouds & stars
  const cloudColor=mixThree('#283a57','#d9e6e5','#d6a88e',daylight,twilight,.85);
  const starOpacity=smoothstep(.45,.92,night);

  // Distant backdrop tints (hills, sea, distant skyline)
  const hillNearColor=mixThree('#152436','#4c7258','#5c5258',daylight,twilight,.62);
  const hillFarColor=mixThree('#122033','#5e8382','#7a6269',daylight,twilight,.66);
  const seaColor=mixThree('#0c1e33','#2d7894','#5c5a6e',daylight,twilight,.55);
  const skylineColor=mixThree('#162235','#6f8794','#74616d',daylight,twilight,.6);

  // Artificial lights respond to night + blackout
  const cityLightsFactor=night*(blackout?.14:1);

  // Fog matches horizon seamlessly so Barrio Sur fades naturally into the distant backdrop
  const fogNear=insideRoom?18:(44+daylight*18-twilight*6);
  const fogFar=insideRoom?55:(148+daylight*58-twilight*14);
  const exposure=insideRoom?(blackout?.88:1.06):(1.32-daylight*.04+twilight*.02);

  return{
    solarHour,daylight,twilight,night,blackout:!!blackout,insideRoom:!!insideRoom,
    sunDir,moonDir,keyDir,keyColor,keyIntensity,
    fillDir,fillColor,fillIntensity,
    hemiSky,hemiGround,hemiIntensity,
    zenithColor,midSkyColor,horizonColor,cloudColor,starOpacity,
    hillNearColor,hillFarColor,seaColor,skylineColor,
    cityLightsFactor,fogNear,fogFar,exposure
  };
}

/**
 * Create a lightweight procedural sky dome (gradient + sun/moon + drifting clouds + stars).
 */
export function createSkyDome(THREE){
  const uniforms={
    uZenith:{value:new THREE.Color('#2f78b8')},
    uMidSky:{value:new THREE.Color('#6eb2d4')},
    uHorizon:{value:new THREE.Color('#b7d9da')},
    uSunDir:{value:new THREE.Vector3(0,.6,-1)},
    uMoonDir:{value:new THREE.Vector3(0,-.6,1)},
    uSunColor:{value:new THREE.Color('#fff4db')},
    uCloudColor:{value:new THREE.Color('#d9e6e5')},
    uDaylight:{value:1},
    uTwilight:{value:0},
    uStarOpacity:{value:0},
    uRain:{value:0},
    uTime:{value:0}
  };

  const material=new THREE.ShaderMaterial({
    uniforms,
    side:THREE.BackSide,
    depthWrite:false,
    fog:false,
    toneMapped:false,
    vertexShader:`
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader:`
      uniform vec3 uZenith;
      uniform vec3 uMidSky;
      uniform vec3 uHorizon;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      uniform vec3 uSunColor;
      uniform vec3 uCloudColor;
      uniform float uDaylight;
      uniform float uTwilight;
      uniform float uStarOpacity;
      uniform float uRain;
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 3; i++) {
          v += a * noise2(p);
          p = p * 2.04 + vec2(11.3, 7.1);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 sky = mix(uHorizon, uMidSky, smoothstep(0.0, 0.34, h));
        sky = mix(sky, uZenith, smoothstep(0.28, 0.88, h));

        // Two irregular atmospheric ridges keep the skyline from becoming a flat line.
        float azimuth = atan(dir.z, dir.x);
        float ridgeFar = 0.027 + 0.012 * sin(azimuth * 5.0 + 0.7)
          + 0.007 * sin(azimuth * 11.0 - 1.8)
          + 0.004 * sin(azimuth * 23.0);
        float ridgeNear = 0.012 + 0.008 * sin(azimuth * 7.0 - 0.4)
          + 0.005 * sin(azimuth * 17.0 + 1.2);
        float farMask = 1.0 - smoothstep(ridgeFar - 0.005, ridgeFar + 0.004, dir.y);
        float nearMask = 1.0 - smoothstep(ridgeNear - 0.003, ridgeNear + 0.003, dir.y);
        vec3 farRidge = mix(uHorizon, uMidSky, 0.22) * (0.80 + uDaylight * 0.07);
        sky = mix(sky, farRidge, farMask * 0.38);
        sky = mix(sky, uHorizon * (0.72 + uDaylight * 0.05), nearMask * 0.27);

        // Subtle warm horizon band near the sun during dawn/dusk
        vec3 sunD = normalize(uSunDir);
        float sunDot = max(dot(dir, sunD), 0.0);
        float horizonGlow = pow(1.0 - h, 4.0) * pow(sunDot, 2.2) * (0.22 + uTwilight * 0.65);
        sky += uSunColor * horizonGlow * (0.25 + uDaylight * 0.75 + uTwilight * 0.5);

        // Solar disc & soft corona (hidden under rain clouds)
        float sunVis = smoothstep(-0.08, 0.08, sunD.y) * (1.0 - clamp(uRain, 0.0, 1.0) * 0.92);
        float sunGlow = pow(sunDot, 24.0) * 0.35 + smoothstep(0.9978, 0.9993, sunDot) * 1.45;
        sky += uSunColor * sunGlow * sunVis;

        // Moon disc & soft halo at night
        vec3 moonD = normalize(uMoonDir);
        float moonDot = max(dot(dir, moonD), 0.0);
        float moonVis = smoothstep(0.02, 0.14, moonD.y) * uStarOpacity;
        float moonGlow = pow(moonDot, 42.0) * 0.25 + smoothstep(0.9985, 0.9994, moonDot) * 0.95;
        sky += vec3(0.84, 0.91, 1.0) * moonGlow * moonVis;

        // Procedural stars at night
        if (uStarOpacity > 0.02 && dir.y > 0.08) {
          vec2 starUv = floor(dir.xz / (dir.y + 0.35) * 92.0);
          float s = hash21(starUv);
          if (s > 0.992) {
            float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + s * 120.0);
            sky += vec3(0.88, 0.93, 1.0) * uStarOpacity * smoothstep(0.08, 0.36, dir.y) * twinkle * 0.85;
          }
        }

        // Drifting Caribbean clouds + dense storm overcast when raining (uRain > 0)
        if (dir.y > 0.02) {
          float rainAmt = clamp(uRain, 0.0, 1.0);
          vec2 cloudUv = dir.xz / (dir.y + 0.22) * mix(1.35, 1.05, rainAmt) + vec2(uTime * mix(0.008, 0.022, rainAmt), uTime * mix(0.004, 0.012, rainAmt));
          float c = fbm(cloudUv);
          float cLow = mix(0.53, 0.22, rainAmt);
          float cHigh = mix(0.78, 0.56, rainAmt);
          float cloudMask = smoothstep(cLow, cHigh, c) * smoothstep(0.02, 0.18, dir.y) * (1.0 - smoothstep(0.76, 0.99, dir.y) * mix(0.35, 0.06, rainAmt));
          float cloudStrength = mix(mix(0.22, 0.62, uDaylight) + uTwilight * 0.16, 0.94, rainAmt);
          vec3 stormCol = mix(vec3(0.14, 0.18, 0.24), vec3(0.36, 0.42, 0.49), uDaylight);
          vec3 col = mix(uCloudColor, stormCol, rainAmt * 0.88);
          float cloudLight = mix(0.72 + 0.24 * smoothstep(0.55, 0.78, c), 0.56 + 0.28 * (1.0 - smoothstep(0.30, 0.65, c)), rainAmt);
          sky = mix(sky, col * cloudLight, clamp(cloudMask * cloudStrength + rainAmt * 0.32 * smoothstep(0.02, 0.25, dir.y), 0.0, 0.96));
        }

        gl_FragColor = vec4(sky, 1.0);
        #include <colorspace_fragment>
      }
    `
  });

  const mesh=new THREE.Mesh(new THREE.SphereGeometry(310,24,16),material);
  mesh.frustumCulled=false;
  mesh.renderOrder=-10;
  return{mesh,uniforms};
}

/**
 * Create scenic terrain beyond the complete pilot area, scaled to its world bounds.
 */
export function createDistantBackdrop(THREE,bounds={x0:-38,x1:38,z0:-38,z1:38},land=bounds){
  const group=new THREE.Group();
  const horizon=computeWorldHorizon(bounds);
  const {centerX:cx,centerZ:cz}=horizon;

  const ocean=createOcean(THREE,land,horizon.seaRadius);
  const coast=createCoast(THREE,land);
  group.add(ocean.mesh,coast);

  // Layered distant Caribbean hills (primarily west / north-west / south-west)
  // These silhouettes sit beyond the local fog limit. Their palette already
  // carries atmospheric haze, so scene fog must not wash them to white.
  const hillNearMaterial=new THREE.MeshBasicMaterial({
    color:'#4c7258',fog:false,toneMapped:false
  });
  const hillFarMaterial=new THREE.MeshBasicMaterial({
    color:'#5e8382',fog:false,toneMapped:false
  });
  const hillSpecs=[
    {x:bounds.x0-92,z:cz-52,r:46,h:24,far:false},
    {x:bounds.x0-95,z:cz+38,r:42,h:20,far:false},
    {x:bounds.x0-155,z:cz-62,r:64,h:38,far:true},
    {x:bounds.x0-150,z:cz+72,r:58,h:34,far:true},
    {x:cx-42,z:bounds.z1+92,r:44,h:18,far:false},
    {x:cx+10,z:bounds.z1+150,r:52,h:21,far:true},
    {x:cx+72,z:bounds.z1+146,r:46,h:15,far:true},
    {x:cx-50,z:bounds.z0-145,r:50,h:27,far:true}
  ];
  const coneGeo=new THREE.ConeGeometry(1,1,7);
  const nearHills=hillSpecs.filter(h=>!h.far);
  const farHills=hillSpecs.filter(h=>h.far);
  const dummy=new THREE.Object3D();
  const buildHillInst=(specs,mat)=>{
    const inst=new THREE.InstancedMesh(coneGeo,mat,specs.length);
    specs.forEach((h,i)=>{
      dummy.position.set(h.x,h.h*.44-.4,h.z);
      dummy.scale.set(h.r,h.h,h.r*.88);
      dummy.rotation.set(0,(h.x+h.z)*.03,0);
      dummy.updateMatrix();
      inst.setMatrixAt(i,dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate=true;
    return inst;
  };
  if(nearHills.length)group.add(buildHillInst(nearHills,hillNearMaterial));
  if(farHills.length)group.add(buildHillInst(farHills,hillFarMaterial));

  // Distant city and port silhouettes sit beyond the northern edge.
  const skylineMaterial=new THREE.MeshBasicMaterial({
    color:'#6f8794',fog:false,toneMapped:false
  });
  const silhouetteGeo=new THREE.BoxGeometry(1,1,1);
  const skylineSpecs=[
    {x:cx-34,z:bounds.z0-108,w:10,h:22,d:10},
    {x:cx-18,z:bounds.z0-116,w:12,h:32,d:12},
    {x:cx-2,z:bounds.z0-112,w:11,h:28,d:11},
    {x:cx+14,z:bounds.z0-120,w:13,h:36,d:12},
    {x:cx+30,z:bounds.z0-110,w:10,h:24,d:10},
    {x:cx-52,z:bounds.z0-104,w:9,h:16,d:9},
    {x:cx+46,z:bounds.z0-106,w:11,h:19,d:10},
    {x:cx+64,z:bounds.z0-98,w:12,h:17,d:9},
  ];
  const beaconPositions=[];
  const skylineInst=new THREE.InstancedMesh(silhouetteGeo,skylineMaterial,skylineSpecs.length);
  skylineSpecs.forEach((b,i)=>{
    dummy.position.set(b.x,b.h/2-.3,b.z);
    dummy.scale.set(b.w,b.h,b.d);
    dummy.rotation.set(0,0,0);
    dummy.updateMatrix();
    skylineInst.setMatrixAt(i,dummy.matrix);
    if(b.h>=18){
      beaconPositions.push([b.x,b.h*.72,b.z+b.d*.52]);
      beaconPositions.push([b.x-b.w*.25,b.h*.5,b.z+b.d*.52]);
    }
  });
  skylineInst.instanceMatrix.needsUpdate=true;
  group.add(skylineInst);

  // Tiny warm city lights on the distant skyline at night
  const beaconMaterial=new THREE.MeshBasicMaterial({
    color:'#ffcf87',transparent:true,opacity:0,depthWrite:false,fog:true,toneMapped:false
  });
  const beaconGeo=new THREE.BoxGeometry(1.1,1.1,1.1);
  const beacons=new THREE.InstancedMesh(beaconGeo,beaconMaterial,beaconPositions.length);
  const m=new THREE.Matrix4();
  beaconPositions.forEach(([x,y,z],i)=>{
    m.makeTranslation(x,y,z);
    beacons.setMatrixAt(i,m);
  });
  beacons.instanceMatrix.needsUpdate=true;
  group.add(beacons);

  return{
    group,
    ocean:ocean.uniforms,
    materials:{
      sea:ocean.mesh.material,
      coast:coast.material,
      hillNear:hillNearMaterial,
      hillFar:hillFarMaterial,
      skyline:skylineMaterial,
      beacon:beaconMaterial
    }
  };
}
