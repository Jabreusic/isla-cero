// Lightweight illustrated details streamed with the terrain tiles.
import {batchStaticMeshes as batchStaticGroupMeshes} from './60-pilot-3d-batching.mjs';

export function createAmbientDetails(THREE,world,heightAt,buildings=[]){
  const root=new THREE.Group();
  const tiles=new Map();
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
  addMat('banner',c=>{
    c.fillStyle='#f1cc4f';c.fillRect(5,12,118,82);
    c.fillStyle='#1e5471';c.fillRect(5,12,118,15);c.fillRect(5,78,118,16);
    c.fillStyle='#192e3c';c.font='bold 22px sans-serif';c.textAlign='center';
    c.fillText('BARRIO VIVO',64,58);
    c.fillStyle='#f1cc4f';c.fillRect(4,4,3,112);c.fillRect(121,4,3,112);
  });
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
  function makeTile(key,tile){
    const group=new THREE.Group();
    const [ix,iz]=key.split(':').map(Number);
    const centerX=(tile.x0+tile.x1)/2,centerZ=(tile.z0+tile.z1)/2;
    const nearbyBuildings=buildings.filter(b=>b.x+(Number(b.w)||4)/2+2>=tile.x0
      &&b.x-(Number(b.w)||4)/2-2<=tile.x1
      &&b.z+(Number(b.d)||4)/2+2>=tile.z0
      &&b.z-(Number(b.d)||4)/2-2<=tile.z1);
    // Fixed counts keep the scene predictable and avoid dense prop clusters.
    for(let i=0;i<13;i++){
      const x=tile.x0+2+hash(ix,iz,i*2)*(tile.x1-tile.x0-4);
      const z=tile.z0+2+hash(ix,iz,i*2+1)*(tile.z1-tile.z0-4);
      if(!inWorld(x,z)||blocked(nearbyBuildings,x,z))continue;
      const road=onRoad(x,z),walk=onWalk(x,z);
      const pick=hash(ix,iz,i+61);
      if(i<3){
        if(road||walk)continue;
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
    // Street banners are sparse and sit near walkways, away from building walls.
    if(hash(ix,iz,201)<.18){
      const walk=world.sidewalks.find(b=>inside(tile,(b.x0+b.x1)/2,(b.z0+b.z1)/2)&&
        Math.hypot(b.x1-b.x0,b.z1-b.z0)>5);
      if(walk){
        const x=Math.max(tile.x0+2,Math.min(tile.x1-2,(walk.x0+walk.x1)/2));
        const z=Math.max(tile.z0+2,Math.min(tile.z1-2,(walk.z0+walk.z1)/2));
        if(inWorld(x,z)&&!blocked(nearbyBuildings,x,z,1.5)){
          const banner=plane(group,'banner',x,z,3.2,1.35,
            walk.x1-walk.x0>walk.z1-walk.z0?0:Math.PI/2,true);
          banner.position.y=heightAt(x,z)+3.1;
        }
      }
    }
    group.userData.cullBounds={x:centerX,y:heightAt(centerX,centerZ)+2,z:centerZ,radius:27};
    batchStaticMeshes(group);
    root.add(group);tiles.set(key,group);
  }
  return{
    root,tiles,
    sync(near){
      const wanted=new Set();
      for(const {key,bounds:tile} of near){wanted.add(key);if(!tiles.has(key))makeTile(key,tile)}
      for(const [key,group] of tiles)if(!wanted.has(key)){
        group.traverse(o=>{if(o.userData.phase!==undefined)moving.delete(o)});
        root.remove(group);tiles.delete(key);
      }
    },
    update(time){
      for(const mesh of moving){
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
      flat.dispose();upright.dispose();tiles.clear();moving.clear();root.clear()}
  };
}
