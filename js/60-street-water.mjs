// Metros sobre el pavimento. El bordillo tiene una altura de 14 cm.
export function advanceStreetWater(water,rain,dt){
  const intensity=Math.max(0,Math.min(1,Number(rain)||0));
  const target=Math.min(1,intensity*1.9);
  water.wet+=(target-water.wet)*(1-Math.exp(-dt*(target>water.wet ? .95 : .065)));
  const accumulation=Math.max(0,intensity-.7)*.115;
  water.depth=Math.max(0,Math.min(.205,water.depth+dt*(accumulation||-.009)));
  water.wet=Math.max(water.wet,Math.min(1,water.depth*12));
}

export function createStreetWater(THREE,world,bounds){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  const sx=canvas.width/(bounds.x1-bounds.x0),sz=canvas.height/(bounds.z1-bounds.z0);
  ctx.setTransform(sx,0,0,sz,-bounds.x0*sx,-bounds.z0*sz);
  function paint(rects,color){
    ctx.fillStyle=color;
    for(const r of rects||[])ctx.fillRect(r.x0,r.z0,r.x1-r.x0,r.z1-r.z0);
  }
  paint(world.sidewalks,'#00ff00');
  paint(world.roads,'#ff0000');
  const mask=new THREE.CanvasTexture(canvas);
  mask.generateMipmaps=false;
  mask.minFilter=THREE.LinearFilter;
  return new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{mask:{value:mask},depth:{value:0},seconds:{value:0},day:{value:1}},
    vertexShader:`
      uniform float depth;
      varying vec2 surfaceUv;
      varying vec3 worldPoint;
      void main(){
        surfaceUv=uv;
        vec4 p=modelMatrix*vec4(position,1.);
        p.y+=depth;
        worldPoint=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D mask;
      uniform float depth,seconds,day;
      varying vec2 surfaceUv;
      varying vec3 worldPoint;
      void main(){
        vec2 street=texture2D(mask,surfaceUv).rg;
        float water=street.r*smoothstep(.005,.065,depth)+street.g*smoothstep(.14,.19,depth);
        if(water<.05)discard;
        vec2 p=worldPoint.xz;
        float chop=sin(p.x*12.+sin(p.y*5.+seconds)+seconds*2.5)*sin(p.y*22.-seconds*3.);
        vec2 cell=floor(p*1.7);
        float phase=fract(seconds*1.8+fract(sin(dot(cell,vec2(17.3,91.7)))*413.7));
        float ring=(1.-phase)*(1.-smoothstep(.01,.045,abs(length(fract(p*1.7)-.5)-phase*.47)));
        float glint=pow(1.-abs(normalize(cameraPosition-worldPoint).y),3.);
        vec3 col=mix(vec3(.055,.12,.15),vec3(.34,.51,.61),glint);
        col+=(.035*chop+.13*ring);
        gl_FragColor=vec4(col*mix(.23,1.,day),water*(.39+.27*glint));
        #include <colorspace_fragment>
      }`
  });
}
