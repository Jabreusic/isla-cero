import * as THREE from '../vendor/three/package/build/three.module.js';

const signs=new Map();
const panel=new THREE.PlaneGeometry(1,1);
function signMaterial(label,background){
  const key=label+'|'+background;
  if(!signs.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;ctx.fillRect(0,0,768,96);
    ctx.fillStyle='#fff9e8';ctx.font='900 65px Arial, sans-serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(label,384,51,726);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    signs.set(key,new THREE.MeshBasicMaterial({map,toneMapped:false}));
  }
  return signs.get(key);
}

// +Z is always the street-facing wall in local coordinates.
export function addNativeFacade(shell,width,depth,height,door,style,open,box){
  const {trim,frame,kind,label}=style;
  const home=kind==='home',workshop=kind==='garage',market=kind==='market';
  const front=depth/2,span=(width-door)/2;
  function face(x,y,z,w,h,d,color){
    const m=box(shell,x,y,front+z,w,h,d,color);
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
      face(x,y,.055,w+.14,h+.14,.105,frame);
      face(x,y,.12,w,h,.05,home?'#385566':'#315367');
      face(x,y-h/2-.08,.17,w+.26,.095,.34,frame);
      if(home||!kind){
        for(let j=-2;j<=2;j++)face(x,y+j*h/5,.18,w,.065,.085,frame).rotation.x=-.32;
        if(home)for(const edge of [-1,1])
          face(x+edge*(w/2+.14),y,.1,.18,h+.18,.12,trim);
      }else{
        face(x,y,.16,.055,h,.075,frame);
        face(x,y+h*.24,.16,w,.055,.075,frame);
        if(market)for(let row=0;row<2;row++){
          const shelf=y-.51+row*.35;
          face(x,shelf,.18,w,.04,.14,trim);
          for(let k=0;k<5;k++)face(x+(k-2)*w*.17,shelf+.12,.17,
            w*.12,.15+.04*((row+k)%3),.09,['#f8b955','#e15b48','#a8d8bd'][(k+row)%3]);
        }
      }
    }
    if(home){
      const side=sign>0?'east':'west';
      for(const [offset,h,d,c] of [[.04,1.27,1.52,frame],[.09,1.12,1.36,'#476476'],[.13,1.12,.07,frame]]){
        const window=box(shell,sign*(width/2+offset),1.48,0,.085,h,d,c);
        window.userData.exteriorFacadeSide=side;
      }
    }
  }
  if(!open){
    face(0,1.1,.045,door,2.2,.11,home?trim:'#596774');
    if(home)face(door*.34,1.04,.14,.09,.09,.1,'#e5b245');
    else for(let i=1;i<12;i++)face(0,i*.18,.108,door,.025,.025,'#93a3ab');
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
    face((door+span)/2,1.55,.2,.68,.19,.055,'#6ee7ae');
    face((door+span)/2,1.55,.205,.19,.68,.055,'#6ee7ae');
  }
  if(kind==='barber')for(let i=0;i<10;i++)
    face(door/2+.19,1.03+i*.108,.25,.17,.108,.17,['#d74743','#ffffff','#274368','#ffffff'][i%4]);
  if(height>3.65){
    const count=Math.max(2,Math.floor(width/1.2));
    for(let i=0;i<count;i++)
      face((i-(count-1)/2)*width/(count+1),height-.28,.04,.56,.14,.1,trim);
  }
  for(const side of [-1,1]){
    box(shell,0,height+.34,side*(depth/2-.05),width,.22,.14,frame).userData.exteriorRoof=true;
    box(shell,side*(width/2-.05),height+.34,0,.14,.22,depth,frame).userData.exteriorRoof=true;
  }
}
