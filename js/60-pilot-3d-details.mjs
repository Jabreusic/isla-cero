// Lightweight illustrated details streamed with the terrain tiles.
import {batchStaticMeshes as batchStaticGroupMeshes} from './60-pilot-3d-batching.mjs';

export function createAmbientDetails(THREE,world,heightAt,buildings=[]){
  const root=new THREE.Group();
  const tiles=new Map();
  const tileColliders=new Map();
  let colliderVersion=0;
  let cachedCollidersVersion=-1;
  let cachedColliders=[];
  const moving=new Set();
  const flat=new THREE.PlaneGeometry(1,1);
  const upright=new THREE.PlaneGeometry(1,1);
  const bounds=world.bounds;
  const hash=(x,z,s=0)=>{
    let n=(Math.imul(x+311,73856093)^Math.imul(z-127,19349663)^Math.imul(s+17,83492791))|0;
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  const inside=(box,x,z,pad=0)=>x>=box.x0-pad&&x<=box.x1+pad&&z>=box.z0-pad&&z<=box.z1+pad;
  const onRoad=(x,z)=>world.roads.some(box=>inside(box,x,z));
  const onWalk=(x,z)=>world.sidewalks.some(box=>inside(box,x,z));
  const inWater=(x,z)=>(world.waterAreas||[]).some(area=>inside(area,x,z,3));
  const blocked=(near,x,z,pad=.7)=>near.some(b=>Math.abs(b.x-x)<(Number(b.w)||4)/2+pad&&Math.abs(b.z-z)<(Number(b.d)||4)/2+pad);
  const inWorld=(x,z)=>inside(bounds,x,z,1)&&!inWater(x,z);

  function texture(draw){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=128;
    const ctx=canvas.getContext('2d');
    draw(ctx);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    return map;
  }
  const materials={};
  const addMat=(name,draw,extra={})=>{
    // Cutout cards participate in the depth buffer, so a character in front
    // stays visible while foliage behind the character is correctly hidden.
    materials[name]=new THREE.MeshLambertMaterial({map:texture(draw),side:THREE.DoubleSide,
      alphaTest:.18,depthWrite:true,...extra});
  };
  const leaf=(ctx,kind)=>{
    const colors=kind==='tree'?['#285a37','#357c40','#4e984a','#1e4931']:['#2e6a35','#478348','#6a984a'];
    if(kind==='tree'){
      ctx.fillStyle='#765335';ctx.beginPath();ctx.moveTo(58,125);ctx.lineTo(66,125);
      ctx.lineTo(71,53);ctx.lineTo(57,53);ctx.fill();
      ctx.strokeStyle='#765335';ctx.lineWidth=5;
      for(const [x,y] of [[29,57],[101,53],[43,33],[89,29]]){
        ctx.beginPath();ctx.moveTo(64,89);ctx.lineTo(x,y);ctx.stroke();
      }
    }
    for(let i=0;i<(kind==='tree'?26:16);i++){
      const a=i*2.399, r=Math.sqrt(i/(kind==='tree'?26:16));
      const cx=64+Math.cos(a)*r*(kind==='tree'?43:48);
      const cy=(kind==='tree'?46:84)+Math.sin(a)*r*(kind==='tree'?35:23);
      ctx.fillStyle=colors[i%colors.length];ctx.beginPath();
      ctx.ellipse(cx,cy,kind==='tree'?19:17,kind==='tree'?15:13,a,0,Math.PI*2);ctx.fill();
    }
  };
  addMat('tree',c=>leaf(c,'tree'));
  addMat('bush',c=>leaf(c,'bush'));
  addMat('flyer',c=>{
    c.fillStyle='#efe8cc';c.fillRect(22,6,84,116);
    c.fillStyle='#d4563f';c.fillRect(22,6,84,27);
    c.fillStyle='#fff7de';c.font='bold 15px sans-serif';c.textAlign='center';c.fillText('SE BUSCA',64,25);
    c.fillStyle='#384c52';for(let i=0;i<5;i++)c.fillRect(32,47+i*12,64-i%2*12,3);
  });
  addMat('paper',c=>{
    c.fillStyle='#d7d3be';c.beginPath();c.moveTo(15,12);c.lineTo(116,5);c.lineTo(111,111);c.lineTo(20,120);c.closePath();c.fill();
    c.fillStyle='#4b5b5b';c.fillRect(27,23,69,14);
    for(let i=0;i<5;i++)c.fillRect(27,47+i*12,75-i%3*13,3);
    c.fillStyle='#a35d3b';c.fillRect(70,70,27,25);
  });
  addMat('trash',c=>{
    c.fillStyle='#718486';c.beginPath();c.moveTo(20,18);c.lineTo(101,11);c.lineTo(116,70);c.lineTo(85,112);c.lineTo(26,103);c.closePath();c.fill();
    c.fillStyle='#b1aa86';c.fillRect(37,36,47,22);c.fillStyle='#495c54';c.fillRect(64,70,31,25);
  });
  addMat('puddle',c=>{
    const g=c.createRadialGradient(64,64,3,64,64,59);
    g.addColorStop(0,'rgba(103,145,161,.85)');g.addColorStop(.55,'rgba(48,89,104,.75)');g.addColorStop(1,'rgba(33,57,66,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(64,66,59,37,-.15,0,Math.PI*2);c.fill();
    c.strokeStyle='rgba(209,230,222,.6)';c.lineWidth=3;c.beginPath();c.ellipse(63,64,37,21,-.15,.2,2.1);c.stroke();
  },{transparent:true,alphaTest:0,depthWrite:false,opacity:.78});
  addMat('crack',c=>{
    c.strokeStyle='#34332d';c.lineWidth=4;c.lineCap='round';c.beginPath();
    c.moveTo(6,88);c.lineTo(34,69);c.lineTo(57,74);c.lineTo(83,44);c.lineTo(122,30);c.stroke();
    c.lineWidth=2;c.beginPath();c.moveTo(57,74);c.lineTo(61,103);c.lineTo(78,119);c.moveTo(83,44);c.lineTo(67,18);c.stroke();
  });
  addMat('stain',c=>{
    const g=c.createRadialGradient(64,64,6,64,64,55);
    g.addColorStop(0,'rgba(48,42,31,.55)');g.addColorStop(1,'rgba(48,42,31,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(64,64,58,39,.5,0,Math.PI*2);c.fill();
  },{transparent:true,alphaTest:0,depthWrite:false});
  addMat('roach',c=>{
    c.strokeStyle='#221c17';c.lineWidth=4;
    for(let i=0;i<3;i++){const y=49+i*17;c.beginPath();c.moveTo(51,y);c.lineTo(20,y-17);c.moveTo(77,y);c.lineTo(109,y-17);c.stroke()}
    c.fillStyle='#302018';c.beginPath();c.ellipse(64,67,20,38,0,0,Math.PI*2);c.fill();
    c.strokeStyle='#6c482c';c.lineWidth=3;c.beginPath();c.moveTo(64,35);c.lineTo(64,96);c.stroke();
  });
  addMat('ant',c=>{
    c.fillStyle='#271c18';for(const [x,y,r] of [[64,40,10],[64,63,8],[64,88,14]]){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
    c.strokeStyle='#271c18';c.lineWidth=3;
    for(let i=0;i<3;i++){const y=47+i*19;c.beginPath();c.moveTo(58,y);c.lineTo(28,y-16);c.moveTo(70,y);c.lineTo(100,y-16);c.stroke()}
  });
  addMat('hibiscus',c=>{
    c.fillStyle='#993d2d';c.fillRect(40,89,48,37);
    c.fillStyle='#ed8952';c.fillRect(34,83,60,12);c.fillRect(43,96,10,28);
    for(let i=0;i<11;i++){
      const a=i*2.4,x=64+Math.sin(a)*36,y=50+Math.cos(a)*24;
      c.fillStyle=i%2?'#267149':'#52993d';
      c.beginPath();c.ellipse(x,y,13,25,a,0,7);c.fill();
      if(i%3)continue;
      for(let j=0;j<5;j++){
        c.fillStyle='#fb4753';c.beginPath();c.arc(x+8*Math.sin(j*1.257),y+8*Math.cos(j*1.257),7,0,7);c.fill();
      }
      c.fillStyle='#ffdc67';c.beginPath();c.arc(x,y,4,0,7);c.fill();
    }
  });
  addMat('fruitCrate',c=>{
    c.fillStyle='#58341e';c.fillRect(6,50,116,76);
    for(let i=0;i<12;i++){
      c.fillStyle=['#f4ab33','#9bbf38','#e46a25'][i%3];
      c.beginPath();c.arc(19+i%4*29,34+Math.floor(i/4)*18+Math.sin(i)*7,14,0,7);c.fill();
    }
    for(let y=64;y<124;y+=22){
      c.fillStyle='#c98348';c.fillRect(2,y,124,17);
      c.fillStyle='#f6bd74';c.fillRect(2,y,124,3);
      c.fillStyle='#4e3827';for(const x of [9,115])c.fillRect(x,y+6,4,4);
    }
  });
  addMat('drain',c=>{
    c.fillStyle='#55616a';c.fillRect(4,10,120,108);
    c.fillStyle='#242b34';for(let x=12;x<119;x+=14)c.fillRect(x,17,8,94);
    c.fillStyle='#778087';c.fillRect(5,60,118,7);
  });
  addMat('rat',c=>{
    c.strokeStyle='#956f66';c.lineWidth=6;c.beginPath();c.moveTo(91,85);c.bezierCurveTo(115,67,121,36,103,22);c.stroke();
    c.fillStyle='#665854';c.beginPath();c.ellipse(62,75,43,24,-.25,0,Math.PI*2);c.fill();
    c.beginPath();c.arc(32,49,12,0,Math.PI*2);c.fill();
    c.fillStyle='#d8bf9d';c.beginPath();c.arc(29,67,3,0,Math.PI*2);c.fill();
  });
  addMat('weeds',c=>{
    const blades=['#38763d','#4f9347','#6ea64d','#2e6234'];
    for(let i=0;i<14;i++){
      const x=18+i*7,lean=(i-6.5)*2.8,h=44+(i%4)*16;
      c.strokeStyle=blades[i%blades.length];c.lineWidth=6;c.lineCap='round';
      c.beginPath();c.moveTo(x,122);c.quadraticCurveTo(x+lean*.4,122-h*.6,x+lean,122-h);c.stroke();
    }
  });
  addMat('flower',c=>{
    const greens=['#2c6b3f','#438b47'];
    for(let i=0;i<10;i++){
      const a=i*2.4,x=64+Math.sin(a)*34,y=74+Math.cos(a)*22;
      c.fillStyle=greens[i%2];c.beginPath();c.ellipse(x,y,14,22,a,0,7);c.fill();
    }
    const petals=['#f43f5e','#fb923c','#facc15','#e879f9'];
    for(let i=0;i<7;i++){
      const x=26+i*12,y=36+(i%3)*16;
      c.fillStyle=petals[i%petals.length];c.beginPath();c.arc(x,y,11,0,7);c.fill();
      c.fillStyle='#fef08a';c.beginPath();c.arc(x,y,4,0,7);c.fill();
    }
  });

  function plane(group,kind,x,z,w,d,angle=0,vertical=false){
    const mesh=new THREE.Mesh(vertical?upright:flat,materials[kind]);
    mesh.position.set(x,heightAt(x,z)+(vertical?d/2:.035),z);
    mesh.scale.set(w,d,1);
    if(vertical)mesh.rotation.y=angle;
    else mesh.rotation.set(-Math.PI/2,0,angle);
    // Soft ground overlays draw before the transparent character sprites.
    // The remaining cards use the normal depth test and opaque render order.
    mesh.renderOrder=(kind==='puddle'||kind==='stain')?-1:0;
    group.add(mesh);
    return mesh;
  }
  function batchStaticMeshes(group){
    batchStaticGroupMeshes(group,mesh=>moving.has(mesh));
  }
  const trunk=new THREE.CylinderGeometry(.065,.13,1,7);
  const crown=new THREE.IcosahedronGeometry(1,1);
  const boxGeo=new THREE.BoxGeometry(1,1,1);
  const barrelGeo=new THREE.CylinderGeometry(.30,.30,1,12);
  const barrelRibGeo=new THREE.CylinderGeometry(.325,.325,1,12);
  const barrelLidGeo=new THREE.CylinderGeometry(.315,.315,1,12);
  const coneGeo=new THREE.CylinderGeometry(.055,.175,1,12);
  const coneStripeLowGeo=new THREE.CylinderGeometry(.098,.125,1,12);
  const coneStripeHighGeo=new THREE.CylinderGeometry(.068,.086,1,12);
  const potGeo=new THREE.CylinderGeometry(.42,.30,1,10);
  const potRimGeo=new THREE.CylinderGeometry(.46,.43,1,10);
  const bollardGeo=new THREE.CylinderGeometry(.14,.16,1,10);
  const bollardRingGeo=new THREE.CylinderGeometry(.152,.158,1,10);
  const umbrellaGeo=new THREE.ConeGeometry(1.15,.44,10);
  const umbrellaTopGeo=new THREE.ConeGeometry(.58,.24,10);
  const rockGeo=new THREE.DodecahedronGeometry(1,0);
  const bark=new THREE.MeshLambertMaterial({color:'#76533b'});
  const foliage=['#276140','#498247','#689444'].map(color=>new THREE.MeshLambertMaterial({color}));
  const plastic=new THREE.MeshPhongMaterial({color:'#343b42',shininess:18});
  const crateMat=new THREE.MeshLambertMaterial({color:'#b47a44'});
  const crateDarkMat=new THREE.MeshLambertMaterial({color:'#7c4a21'});
  const crateLightMat=new THREE.MeshLambertMaterial({color:'#d49a5a'});
  const crateLabelMat=new THREE.MeshLambertMaterial({color:'#f5ebd6'});
  const barrelBlue=new THREE.MeshPhongMaterial({color:'#1d6fa5',shininess:22});
  const barrelBlueDark=new THREE.MeshPhongMaterial({color:'#144c73',shininess:18});
  const barrelRust=new THREE.MeshPhongMaterial({color:'#9a4d2e',shininess:14});
  const barrelRustDark=new THREE.MeshPhongMaterial({color:'#6e321a',shininess:12});
  const metalRimMat=new THREE.MeshPhongMaterial({color:'#cbd5e1',shininess:36});
  const coneOrange=new THREE.MeshLambertMaterial({color:'#f97316'});
  const coneBaseMat=new THREE.MeshLambertMaterial({color:'#1f2937'});
  const coneWhiteMat=new THREE.MeshLambertMaterial({color:'#f8fafc'});
  const concreteMat=new THREE.MeshLambertMaterial({color:'#94a3b8'});
  const concreteDarkMat=new THREE.MeshLambertMaterial({color:'#64748b'});
  const hazardYellowMat=new THREE.MeshLambertMaterial({color:'#facc15'});
  const terracottaMat=new THREE.MeshLambertMaterial({color:'#b95835'});
  const terracottaLightMat=new THREE.MeshLambertMaterial({color:'#d4754e'});
  const soilMat=new THREE.MeshLambertMaterial({color:'#4a3222'});
  const rockMat=new THREE.MeshLambertMaterial({color:'#7c8078'});
  const rockDarkMat=new THREE.MeshLambertMaterial({color:'#5e625c'});
  const rockLightMat=new THREE.MeshLambertMaterial({color:'#979b92'});
  const umbrellaMats=['#ef4444','#0ea5e9','#f59e0b','#10b981'].map(color=>new THREE.MeshLambertMaterial({color}));
  const poleWhite=new THREE.MeshLambertMaterial({color:'#e2e8f0'});
  function solid(group,geometry,material,x,y,z,w,h,d,rotY=0){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);
    if(rotY)mesh.rotation.y=rotY;
    group.add(mesh);
  }
  function addCollider(list,x,z,hx,hz,kind){
    list.push({x0:x-hx,z0:z-hz,x1:x+hx,z1:z+hz,kind});
  }
  function addBoxCollider(list,x,z,w,d,rot,kind){
    const c=Math.abs(Math.cos(rot)),s=Math.abs(Math.sin(rot));
    addCollider(list,x,z,c*(w/2)+s*(d/2),s*(w/2)+c*(d/2),kind);
  }
  function localSolid(group,geometry,material,cx,cy,cz,lx,ly,lz,w,h,d,rotY=0){
    const cos=Math.cos(rotY),sin=Math.sin(rotY);
    const wx=cx+lx*cos+lz*sin;
    const wz=cz-lx*sin+lz*cos;
    solid(group,geometry,material,wx,cy+ly,wz,w,h,d,rotY);
  }
  function addCone(group,colliders,x,y,z,scale=1){
    const h=.62*scale;
    solid(group,boxGeo,coneBaseMat,x,y+.025*scale,z,.38*scale,.05*scale,.38*scale);
    solid(group,boxGeo,coneOrange,x,y+.06*scale,z,.32*scale,.03*scale,.32*scale);
    solid(group,coneGeo,coneOrange,x,y+.05*scale+h/2,z,scale,h,scale);
    solid(group,coneStripeLowGeo,coneWhiteMat,x,y+.05*scale+h*.40,z,scale*1.02,h*.18,scale*1.02);
    solid(group,coneStripeHighGeo,coneWhiteMat,x,y+.05*scale+h*.70,z,scale*1.02,h*.14,scale*1.02);
    addCollider(colliders,x,z,.22*scale,.22*scale,'cone');
  }
  function addCrate(group,colliders,x,y,z,s,rot){
    const inset=s*.88;
    const rimH=s*.12;
    const post=s*.12;
    const edge=s/2-post/2;
    // Recessed plank core + framing rims + 4 corner posts + mid slat + shipping label
    solid(group,boxGeo,crateMat,x,y+s/2,z,inset,s*.86,inset,rot);
    solid(group,boxGeo,crateDarkMat,x,y+rimH/2,z,s,rimH,s,rot);
    solid(group,boxGeo,crateDarkMat,x,y+s-rimH/2,z,s,rimH,s,rot);
    for(const sx of [-1,1])for(const sz of [-1,1])
      localSolid(group,boxGeo,crateDarkMat,x,y,z,sx*edge,s/2,sz*edge,post,s*.78,post,rot);
    localSolid(group,boxGeo,crateLightMat,x,y,z,0,s*.5,s/2-.01,s*.78,s*.14,.04,rot);
    localSolid(group,boxGeo,crateLightMat,x,y,z,0,s*.5,-(s/2-.01),s*.78,s*.14,.04,rot);
    localSolid(group,boxGeo,crateLabelMat,x,y,z,s*.14,s*.64,s/2+.006,s*.28,s*.18,.015,rot);
    addBoxCollider(colliders,x,z,s,s,rot,'crate');
  }
  function addBarrel(group,colliders,x,y,z,rust=false){
    const bodyMat=rust?barrelRust:barrelBlue;
    const ribMat=rust?barrelRustDark:barrelBlueDark;
    solid(group,barrelGeo,bodyMat,x,y+.45,z,1,.90,1);
    solid(group,barrelRibGeo,ribMat,x,y+.28,z,1,.055,1);
    solid(group,barrelRibGeo,ribMat,x,y+.62,z,1,.055,1);
    solid(group,barrelLidGeo,metalRimMat,x,y+.90,z,1,.045,1);
    solid(group,boxGeo,coneBaseMat,x+.12,y+.93,z+.06,.07,.035,.07);
    addCollider(colliders,x,z,.34,.34,'barrel');
  }
  function addBarrier(group,colliders,x,y,z,rot){
    // Jersey concrete barrier: wide heavy foot, tapered upper wall, hazard top strip
    solid(group,boxGeo,concreteDarkMat,x,y+.09,z,1.24,.18,.48,rot);
    solid(group,boxGeo,concreteMat,x,y+.34,z,1.20,.34,.26,rot);
    localSolid(group,boxGeo,hazardYellowMat,x,y,z,0,.525,0,1.16,.05,.24,rot);
    localSolid(group,boxGeo,coneBaseMat,x,y,z,-.32,.53,0,.22,.055,.25,rot);
    localSolid(group,boxGeo,coneBaseMat,x,y,z,.32,.53,0,.22,.055,.25,rot);
    addBoxCollider(colliders,x,z,1.24,.48,rot,'barrier');
  }
  function addRock(group,colliders,x,y,z,rs,rot,mossy=false){
    const mainW=rs*1.25,mainH=rs*.72,mainD=rs*1.05;
    solid(group,rockGeo,rockMat,x,y+mainH*.46,z,mainW,mainH,mainD,rot);
    const sideOff=rs*.55;
    localSolid(group,rockGeo,rockDarkMat,x,y,z,sideOff,rs*.24,rs*.18,rs*.68,rs*.48,rs*.62,rot+1.1);
    localSolid(group,rockGeo,rockLightMat,x,y,z,-rs*.48,rs*.16,-rs*.22,rs*.46,rs*.32,rs*.42,rot+2.4);
    if(mossy)localSolid(group,crown,foliage[0],x,y,z,rs*.12,mainH*.78,rs*.08,rs*.42,rs*.18,rs*.38,rot);
    addCollider(colliders,x,z,Math.max(.34,rs*1.05),Math.max(.34,rs*.95),'rock');
  }
  function addPlanter(group,colliders,x,y,z,foliageIdx=0){
    solid(group,potGeo,terracottaMat,x,y+.24,z,1,.48,1);
    solid(group,potRimGeo,terracottaLightMat,x,y+.48,z,1,.09,1);
    solid(group,potGeo,soilMat,x,y+.49,z,.88,.04,.88);
    solid(group,crown,foliage[foliageIdx%foliage.length],x,y+.74,z,.46,.42,.46);
    solid(group,crown,foliage[(foliageIdx+1)%foliage.length],x+.18,y+.68,z-.12,.30,.28,.30);
    solid(group,crown,foliage[(foliageIdx+2)%foliage.length],x-.16,y+.66,z+.14,.26,.24,.26);
    addCollider(colliders,x,z,.44,.44,'planter');
  }
  function addBollard(group,colliders,x,y,z){
    solid(group,bollardRingGeo,concreteDarkMat,x,y+.06,z,1.25,.12,1.25);
    solid(group,bollardGeo,concreteMat,x,y+.40,z,1,.72,1);
    solid(group,bollardRingGeo,hazardYellowMat,x,y+.62,z,1.02,.10,1.02);
    solid(group,crown,concreteDarkMat,x,y+.76,z,.14,.09,.14);
    addCollider(colliders,x,z,.22,.22,'bollard');
  }
  function addBeachUmbrella(group,colliders,x,y,z,colorIdx){
    solid(group,bollardRingGeo,concreteDarkMat,x,y+.04,z,1.5,.08,1.5);
    solid(group,trunk,poleWhite,x,y+1.05,z,.65,2.1,.65);
    solid(group,umbrellaGeo,umbrellaMats[colorIdx%umbrellaMats.length],x,y+2.10,z,1,1,1);
    solid(group,umbrellaTopGeo,poleWhite,x,y+2.24,z,1,1,1);
    addCollider(colliders,x,z,.20,.20,'umbrella');
  }
  function districtZone(x,z){
    if(x>=38&&z>=-38)return 'puerto'; // Puerto + Parque Industrial Sur
    if(x>=38&&z<-38)return 'playa';   // Costa Dorada + Bahía Norte
    if(x<=-38&&z<-112)return 'parque'; // Isla Mágica
    if(x<=-38&&z>=-112&&z<-38)return 'valle'; // Valle Verde
    if(x<=-38)return 'lomas';         // Lomas del Oeste + Mirador del Oeste
    if(z>=-112&&z<-38)return 'centro'; // Distrito Central
    if(z>=-38&&z<=38)return 'barrio';  // Barrio Sur
    return 'urbano';                   // Centro Norte + Ensanche Sur
  }
  function addTree(group,colliders,x,y,z,pick,lush=false){
    const height=(lush?2.8:2.4)+pick*(lush?1.8:1.3);
    solid(group,trunk,bark,x,y+height/2-.04,z,1,height+.12,1);
    solid(group,crown,foliage[0],x,y+height,z,lush?1.35:1.16,lush?1.2:1.07,lush?1.32:1.13);
    solid(group,crown,foliage[1],x+.32,y+height+.48,z-.14,lush?1.12:.96,lush?.94:.84,lush?1.08:.94);
    if(lush)solid(group,crown,foliage[2],x-.28,y+height+.32,z+.24,.88,.76,.85);
    addCollider(colliders,x,z,.24,.24,'tree');
  }
  function addBush(group,colliders,x,z,pick){
    for(let j=-1;j<=1;j++){
      const px=x+j*.36,pz=z+j*.21;
      solid(group,crown,foliage[j+1],px,heightAt(px,pz)+.21,pz,.4,.37+pick*.18,.38);
    }
    addCollider(colliders,x,z,.52,.42,'bush');
  }
  function streetDetails(group,colliders,tile,near,ix,iz){
    const tileCenterZone=districtZone((tile.x0+tile.x1)/2,(tile.z0+tile.z1)/2);
    const count=tileCenterZone==='valle'||tileCenterZone==='lomas'?36:30;
    for(let i=0;i<count;i++){
      const seed=400+4*i;
      const x=tile.x0+hash(ix,iz,seed)*(tile.x1-tile.x0);
      const z=tile.z0+hash(ix,iz,seed+1)*(tile.z1-tile.z0);
      const zone=districtZone(x,z);
      if(!inWorld(x,z)||onRoad(x,z)||blocked(near,x,z,.55))continue;
      const pick=hash(ix,iz,seed+2),y=heightAt(x,z);
      const rot=hash(ix,iz,seed+3)*Math.PI*2;
      if(i%5===0){
        const decal=zone==='valle'||zone==='lomas'?(pick<.65?'weeds':'flower')
          :zone==='playa'?(pick<.5?'weeds':'paper')
          :['trash','paper','flyer'][i%3];
        plane(group,decal,x,z,decal==='weeds'?.82:.44,decal==='weeds'?.68:.55,pick*6,decal==='weeds'||decal==='flower');
        continue;
      }
      const wantTree=(zone==='valle'||zone==='lomas')?(i%3===1):(i%4===1);
      const margin=wantTree?1.18:.95;
      if(world.roads.some(b=>inside(b,x,z,margin))||world.sidewalks.some(b=>inside(b,x,z,margin))
         ||blocked(near,x,z,wantTree?1.65:1.1))continue;
      const access=near.some(b=>{
        const side=b.ref?.int?.entrySide||b.int?.entrySide;
        if(!side)return false;
        const horizontal=side==='east'||side==='west';
        const along=horizontal?x-b.x:z-b.z,lateral=horizontal?z-b.z:x-b.x;
        const distance=along*(side==='west'||side==='south'?-1:1)-(horizontal?b.w:b.d)/2;
        return distance>=0&&distance<4&&Math.abs(lateral)<(b.ref?.int?.dw||2)/2+margin;
      });
      if(access)continue;

      if(wantTree){
        addTree(group,colliders,x,y,z,pick,zone==='valle'||zone==='lomas');
        continue;
      }

      if(zone==='puerto'){
        if(pick<.34){
          const s=.68+pick*.45;
          addCrate(group,colliders,x,y,z,s,rot);
        }else if(pick<.68){
          addBarrel(group,colliders,x,y,z,pick>=.5);
        }else if(pick<.86){
          addCone(group,colliders,x,y,z,1);
        }else{
          addBarrier(group,colliders,x,y,z,rot);
        }
      }else if(zone==='playa'){
        if(x>82&&pick<.46){
          addBeachUmbrella(group,colliders,x,y,z,i);
        }else if(pick<.72){
          const rs=.35+pick*.45;
          addRock(group,colliders,x,y,z,rs,rot,false);
        }else{
          plane(group,pick<.86?'hibiscus':'flower',x,z,1.05,1.05,pick*Math.PI,true);
        }
      }else if(zone==='valle'||zone==='lomas'){
        if(pick<.45){
          addBush(group,colliders,x,z,pick);
        }else if(pick<.72){
          const rs=.4+pick*.55;
          addRock(group,colliders,x,y,z,rs,rot,true);
        }else if(pick<.88){
          plane(group,'flower',x,z,.95,.95,pick*Math.PI,true);
        }else{
          addCrate(group,colliders,x,y,z,.72,rot);
        }
      }else if(zone==='parque'){
        if(pick<.42){
          addPlanter(group,colliders,x,y,z,i);
        }else if(pick<.72){
          plane(group,'flower',x,z,1.05,1.05,pick*Math.PI,true);
        }else{
          addBush(group,colliders,x,z,pick);
        }
      }else if(zone==='centro'){
        if(i%4===2){
          addBush(group,colliders,x,z,pick);
        }else if(pick<.38){
          addPlanter(group,colliders,x,y,z,1);
        }else if(pick<.68){
          addBollard(group,colliders,x,y,z);
        }else{
          plane(group,'hibiscus',x,z,1.1,1.1,pick*Math.PI,true);
        }
      }else{
        // Barrio Sur, Centro Norte, Ensanche Sur
        if(i%4===2){
          addBush(group,colliders,x,z,pick);
        }else if(pick<.28){
          solid(group,crown,plastic,x,y+.22,z,.26,.27,.25);
          solid(group,crown,plastic,x,y+.49,z,.095,.07,.09);
          plane(group,'paper',x+.31,z+.18,.28,.34,1.2);
          addCollider(colliders,x,z,.26,.26,'trashbag');
        }else if(pick<.56){
          addPlanter(group,colliders,x,y,z,0);
        }else if(pick<.74){
          addCone(group,colliders,x,y,z,.95);
        }else{
          plane(group,pick<.88?'hibiscus':'fruitCrate',x,z,1.0,1.0,pick*Math.PI,true);
        }
      }
    }
  }
  function makeTile(key,tile){
    const group=new THREE.Group();
    const colliders=[];
    const [ix,iz]=key.split(':').map(Number);
    const centerX=(tile.x0+tile.x1)/2,centerZ=(tile.z0+tile.z1)/2;
    const nearbyBuildings=buildings.filter(b=>b.x+(Number(b.w)||4)/2+4>=tile.x0
      &&b.x-(Number(b.w)||4)/2-4<=tile.x1
      &&b.z+(Number(b.d)||4)/2+4>=tile.z0
      &&b.z-(Number(b.d)||4)/2-4<=tile.z1);
    // Fixed counts keep the scene predictable and avoid dense prop clusters.
    for(let i=0;i<13;i++){
      const x=tile.x0+2+hash(ix,iz,i*2)*(tile.x1-tile.x0-4);
      const z=tile.z0+2+hash(ix,iz,i*2+1)*(tile.z1-tile.z0-4);
      if(!inWorld(x,z)||blocked(nearbyBuildings,x,z))continue;
      const road=onRoad(x,z),walk=onWalk(x,z);
      const pick=hash(ix,iz,i+61);
      if(i<3){
        if(road||walk||blocked(nearbyBuildings,x,z,2.3))continue;
        const tree=pick<.44;
        const size=tree?3.4+pick*2:1.05+pick;
        const mesh=plane(group,tree?'tree':'bush',x,z,size,size,hash(ix,iz,i+90)*Math.PI,true);
        mesh.position.y=heightAt(x,z)+size*.48;
        // Crossed cards give foliage volume from both street directions.
        const other=plane(group,tree?'tree':'bush',x,z,size,size,mesh.rotation.y+Math.PI/2,true);
        other.position.y=mesh.position.y;
      }else if(i<6){
        if(walk&&i===3){
          plane(group,'drain',x,z,.75,.54);
          continue;
        }
        if(!road&&!walk&&i===4&&blocked(nearbyBuildings,x,z,2)){
          const size=pick<.5 ? .94 : .67;
          plane(group,pick<.5?'hibiscus':'fruitCrate',x,z,size,size,hash(ix,iz,44)*Math.PI,true);
          continue;
        }
        const kind=pick<.25?'puddle':pick<.6?'crack':'stain';
        plane(group,kind,x,z,kind==='crack'?2:1.4,kind==='crack'?1.1:.9,pick*6);
      }else if(i<10){
        if(pick<.48){
          const mesh=plane(group,pick<.2?'trash':'paper',x,z,.55+pick*.5,.42+pick*.3,pick*8);
          if(i===8){mesh.userData.flutter=true;mesh.userData.baseY=mesh.position.y;
            mesh.userData.phase=pick*20;moving.add(mesh)}
        }else if(walk||!road)plane(group,'flyer',x,z,.42,.52,pick*6);
      }else{
        const kind=pick<.38?'ant':pick<.75?'roach':'rat';
        if(kind==='rat'&&road)continue;
        const mesh=plane(group,kind,x,z,kind==='rat'?.42:.19,kind==='rat'?.32:.25,pick*6);
        mesh.userData.baseX=x;mesh.userData.baseZ=z;mesh.userData.phase=pick*30+i;
        mesh.userData.radius=kind==='rat'?.65:.2;
        moving.add(mesh);
      }
    }
    streetDetails(group,colliders,tile,nearbyBuildings,ix,iz);
    group.userData.cullBounds={x:centerX,y:heightAt(centerX,centerZ)+2,z:centerZ,radius:27};
    batchStaticMeshes(group);
    root.add(group);tiles.set(key,group);tileColliders.set(key,colliders);colliderVersion++;
  }
  const pending=[];
  return{
    root,tiles,
    getColliderVersion(){return colliderVersion},
    getColliders(){
      if(cachedCollidersVersion!==colliderVersion){
        const all=[];
        for(const list of tileColliders.values())for(let i=0;i<list.length;i++)all.push(list[i]);
        cachedColliders=all;
        cachedCollidersVersion=colliderVersion;
      }
      return cachedColliders;
    },
    sync(near,defer=false){
      pending.length=0;
      const wanted=new Set();
      for(const {key,bounds:tile} of near){wanted.add(key);if(!tiles.has(key)){if(defer)pending.push({key,tile});else makeTile(key,tile)}}
      for(const [key,group] of tiles)if(!wanted.has(key)){
        group.traverse(o=>{if(o.userData.phase!==undefined)moving.delete(o);if(o.isInstancedMesh)o.dispose()});
        root.remove(group);tiles.delete(key);tileColliders.delete(key);colliderVersion++;
      }
    },
    update(time,focusX=NaN,focusZ=NaN,skipBuild=false){
      if(!skipBuild&&pending.length){
        const {key,tile}=pending.shift();
        makeTile(key,tile);
      }
      const hasFocus=Number.isFinite(focusX)&&Number.isFinite(focusZ);
      for(const mesh of moving){
        if(!mesh.parent||!mesh.parent.visible)continue;
        if(hasFocus){
          const mx=mesh.userData.baseX??mesh.position.x;
          const mz=mesh.userData.baseZ??mesh.position.z;
          const dx=mx-focusX,dz=mz-focusZ;
          if(dx*dx+dz*dz>576){
            if(mesh.visible)mesh.visible=false;
            continue;
          }
          if(!mesh.visible)mesh.visible=true;
        }
        const t=time*.001+mesh.userData.phase;
        if(mesh.userData.flutter){
          mesh.position.y=mesh.userData.baseY+.1+.12*Math.sin(t*2);
          mesh.rotation.z+=.006;
        }else{
          const r=mesh.userData.radius;
          mesh.position.x=mesh.userData.baseX+Math.sin(t*.8)*r;
          mesh.position.z=mesh.userData.baseZ+Math.cos(t*.8)*r;
          mesh.position.y=heightAt(mesh.position.x,mesh.position.z)+.05;
          mesh.rotation.z=t*.8;
        }
      }
    },
    dispose(){for(const m of Object.values(materials)){m.map.dispose();m.dispose()}
      root.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
      for(const resource of [trunk,crown,boxGeo,barrelGeo,barrelRibGeo,barrelLidGeo,
        coneGeo,coneStripeLowGeo,coneStripeHighGeo,potGeo,potRimGeo,bollardGeo,bollardRingGeo,
        umbrellaGeo,umbrellaTopGeo,rockGeo,bark,plastic,crateMat,crateDarkMat,crateLightMat,
        crateLabelMat,barrelBlue,barrelBlueDark,barrelRust,barrelRustDark,metalRimMat,
        coneOrange,coneBaseMat,coneWhiteMat,concreteMat,concreteDarkMat,hazardYellowMat,
        terracottaMat,terracottaLightMat,soilMat,rockMat,rockDarkMat,rockLightMat,
        poleWhite,...foliage,...umbrellaMats])resource.dispose();
      flat.dispose();upright.dispose();tiles.clear();tileColliders.clear();
      cachedColliders=[];colliderVersion++;moving.clear();root.clear()}
  };
}
