import * as THREE from '../vendor/three/package/build/three.module.js';

const signs=new Map(),posters=new Map();
function posterMaterial(kind){
  if(!posters.has(kind)){
    const [title,subtitle,color,paper]={
      cinema:['CINE','ESTRENO','#8e2530','#ffd578'],
      night:['BACHATA','EN VIVO','#45255d','#ffadbc'],
      campus:['TALLER','INSCRÍBETE','#134b68','#8ce3cd'],
      market:['OFERTA','HOY','#aa3527','#ffe9a3']
    }[kind];
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=384;
    const ctx=canvas.getContext('2d');
    const paperGrad=ctx.createLinearGradient(0,0,256,384);
    paperGrad.addColorStop(0,paper);paperGrad.addColorStop(1,'#e6d8b5');
    ctx.fillStyle=paperGrad;ctx.fillRect(0,0,256,384);
    const bodyGrad=ctx.createLinearGradient(0,10,0,374);
    bodyGrad.addColorStop(0,color);bodyGrad.addColorStop(1,'#1a1d24');
    ctx.fillStyle=bodyGrad;ctx.fillRect(10,10,236,364);
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=3;ctx.strokeRect(16,16,224,352);
    ctx.fillStyle=paper;ctx.font='900 44px Arial, sans-serif';ctx.textAlign='center';
    ctx.fillText(title,128,72,208);
    ctx.beginPath();ctx.arc(128,180,78,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=color;
    for(let i=0;i<7;i++)ctx.fillRect(46,178+i*12,164,3+i);
    ctx.fillStyle=paper;ctx.font='bold 30px Arial, sans-serif';ctx.fillText(subtitle,128,314,208);
    for(let i=0;i<8;i++)ctx.fillRect(24+i*27,340,19,36);
    for(let i=0;i<180;i++){
      ctx.fillStyle=i%2?'rgba(255,255,255,.045)':'rgba(0,0,0,.045)';
      ctx.fillRect((i*67)%256,(i*113)%384,3,3);
    }
    const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=4;
    posters.set(kind,new THREE.MeshLambertMaterial({map}));
  }
  return posters.get(kind);
}
const panel=new THREE.PlaneGeometry(1,1);
function signMaterial(label,background){
  const key=label+'|'+background;
  if(!signs.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=128;
    const ctx=canvas.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,0,128);
    bg.addColorStop(0,background);bg.addColorStop(.55,background);bg.addColorStop(1,'#111827');
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,128);
    // Brillo superior sutil + marco biselado arquitectónico
    ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(0,0,1024,34);
    ctx.strokeStyle='rgba(255,249,232,.48)';ctx.lineWidth=4;ctx.strokeRect(8,8,1008,112);
    for(const [rx,ry] of [[22,22],[1002,22],[22,106],[1002,106]]){
      ctx.fillStyle='rgba(255,249,232,.6)';ctx.beginPath();ctx.arc(rx,ry,4,0,Math.PI*2);ctx.fill();
    }
    ctx.font='900 78px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillText(label,516,70,940);
    ctx.fillStyle='#fff9e8';ctx.fillText(label,512,66,940);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.anisotropy=8;
    signs.set(key,new THREE.MeshBasicMaterial({map,toneMapped:false}));
  }
  return signs.get(key);
}

// +Z is always the street-facing wall in local coordinates.
export function addNativeFacade(shell,width,depth,height,door,style,open,box){
  const {trim,frame,kind,label}=style;
  const home=kind==='home',workshop=kind==='garage',market=kind==='market';
  const front=depth/2,span=(width-door)/2;
  const defaultWallSurface=style.central?'modern':workshop?'industrial':'stucco';
  function face(x,y,z,w,h,d,color,surface=defaultWallSurface){
    const m=box(shell,x,y,front+z,w,h,d,color,surface);
    m.userData.exteriorFacadeSide='north';
    return m;
  }
  for(const sign of [-1,1]){
    const x=sign*(door+span)/2;
    face(x,.31,.04,span,.62,.09,trim);
    face(sign*(door/2+.075),1.13,.085,.15,2.26,.17,frame);
    if(span>1.15){
      const w=span*.68,h=home?1.05:workshop?.7:1.24;
      const y=workshop?1.69:1.43;
      face(x,y,.05,w+.14,h+.14,.12,frame);
      face(x,y,.12,w,h,.05,home?'#385566':'#315367','glass');
      face(x,y-h/2-.08,.17,w+.26,.095,.34,frame);
      if(home||!kind){
        for(let j=-2;j<=2;j++)face(x,y+j*h/5,.18,w,.065,.085,frame,'wood').rotation.x=-.32;
        if(home)for(const edge of [-1,1])
          face(x+edge*(w/2+.14),y,.1,.18,h+.18,.12,trim,'wood');
      }else{
        face(x,y,.16,.055,h,.075,frame);
        face(x,y+h*.24,.16,w,.055,.075,frame);
        if(market)for(let row=0;row<2;row++){
          const shelf=y-.51+row*.35;
          face(x,shelf,.18,w,.04,.14,trim);
          for(let k=0;k<5;k++)face(x+(k-2)*w*.17,shelf+.095+.02*((row+k)%3),.19,
            w*.12,.15+.04*((row+k)%3),.09,['#f8b955','#e15b48','#a8d8bd'][(k+row)%3]);
        }
      }
    }
    if(home){
      const side=sign>0?'east':'west';
      for(const [offset,h,d,c,surf] of [[.04,1.27,1.52,frame,'wood'],[.09,1.12,1.36,'#476476','glass'],[.13,1.12,.07,frame,'wood']]){
        const window=box(shell,sign*(width/2+offset),1.48,0,.085,h,d,c,surf);
        window.userData.exteriorFacadeSide=side;
      }
    }
  }
  if(!open){
    face(0,1.1,.045,door,2.2,.11,home?trim:'#596774',home?'wood':'industrial');
    if(home)face(door*.34,1.04,.14,.09,.09,.1,'#e5b245','modern');
    else for(let i=1;i<12;i++)face(0,i*.18,.108,door,.025,.025,'#93a3ab','industrial');
  }
  if(workshop){
    face(0,2.34,.18,door+.4,.27,.4,'#394654');
    for(let i=-4;i<=4;i++)face(i*door/10,2.34,.39,.15,.24,.03,'#faba31').rotation.z=-.45;
  }else if(market){
    const stripes=15,step=(width-.32)/stripes;
    for(let i=0;i<stripes;i++){
      const x=(i-7)*step,c=i%2?frame:trim;
      face(x,2.39,.42,step,.085,.92,c).rotation.x=.21;
      face(x,2.23,.86,step,.14,.06,c);
    }
  }else{
    const w=home?door+.95:width-.24;
    face(0,2.36,.37,w,.16,.94,trim);
    face(0,2.46,.37,w+.05,.045,.98,frame);
  }
  if(label){
    const w=Math.min(width-.5,5.8),h=Math.min(.71,height-2.58,w/7);
    const y=2.53+h/2;
    face(0,y,.09,w+.12,h+.09,.19,frame);
    const sign=new THREE.Mesh(panel,signMaterial(label,trim));
    sign.position.set(0,y,front+.19);
    sign.scale.set(w,h,1);
    sign.userData.exteriorFacadeSide='north';
    shell.add(sign);
  }
  if(kind==='pharmacy'){
    face((door+span)/2,1.55,.2,.68,.19,.055,'#6ee7ae','emissive');
    face((door+span)/2,1.55,.205,.19,.68,.055,'#6ee7ae','emissive');
  }
  if(kind==='barber')for(const y of [.94,2.09])face(door/2+.19,y,.155,.22,.12,.38,trim);
  if(kind==='barber')for(let i=0;i<10;i++)
    face(door/2+.19,1.03+i*.108,.25,.17,.108,.17,['#d74743','#ffffff','#274368','#ffffff'][i%4]);
  if(style.central){
    const office=kind==='office';
    const rows=Math.max(1,Math.round((height-3.5)/2.75)),rise=(height-3.5)/rows;
    const cols=Math.max(2,Math.round(width/(office?1.55:2.35)));
    const step=(width-.8)/cols;
    for(let row=0;row<rows;row++){
      const y=3.42+rise*(row+.5),h=rise*(office?.8:.58);
      face(0,y-rise/2,.085,width+.12,.12,.22,frame);
      for(let i=0;i<cols;i++){
        const x=step*(i-(cols-1)/2),w=step*(office?.92:.68);
        face(x,y,.05,w+.11,h+.12,.125,trim,'modern');
        face(x,y,.11,w,h,.065,(row+i)%3?'#345468':'#537a84','glass');
        face(x,y,.155,.055,h,.075,frame,'modern');
        if(kind==='residence'){
          face(x,y-h/2,.29,w+.28,.11,.65,frame,'modern');
          face(x,y-h/2+.32,.57,w+.28,.58,.08,trim,'modern');
        }
      }
      for(const sign of [-1,1]){
        const count=Math.max(2,Math.floor(depth/2.2));
        for(let i=0;i<count;i++){
          const z=(i-(count-1)/2)*depth/count;
          const side=sign<0?'west':'east';
          box(shell,sign*(width/2+.045),y,z,.12,h+.14,1.5,frame,'modern').userData.exteriorFacadeSide=side;
          box(shell,sign*(width/2+.11),y,z,.065,h,1.35,'#3c5663','glass').userData.exteriorFacadeSide=side;
        }
      }
    }
    if(kind==='civic')for(const sign of [-1,1]){
      const x=sign*(width/2-.21);
      face(x,1.17,.17,.32,2.34,.39,frame);
      face(x,.16,.18,.42,.32,.44,trim);
    }
    if(kind==='cinema'||kind==='night')for(let i=-6;i<=6;i++)
      face(i*(width-.65)/13,2.36,.85,.11,.1,.08,kind==='cinema'?'#fff0a6':'#ff8bdb','emissive');
    const art=['cinema','night','campus','market'].includes(kind)?kind:'campus';
    const poster=new THREE.Mesh(panel,posterMaterial(art));
    poster.rotation.y=Math.PI/2;
    poster.position.set(width/2+.008,1.49,depth*.23);
    poster.scale.set(.84,1.26,1);
    poster.userData.exteriorFacadeSide='east';
    shell.add(poster);
  }
  if(height>3.65&&!style.central){
    const count=Math.max(2,Math.floor(width/1.2));
    for(let i=0;i<count;i++)
      face((i-(count-1)/2)*width/(count+1),height-.28,.04,.56,.14,.1,trim);
  }
  for(const side of [-1,1]){
    box(shell,0,height+.34,side*(depth/2-.05),width,.22,.14,frame,'roof').userData.exteriorRoof=true;
    box(shell,side*(width/2-.05),height+.34,0,.14,.22,depth,frame,'roof').userData.exteriorRoof=true;
  }
}
