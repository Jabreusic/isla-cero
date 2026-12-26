// ISLA CERO — 08: Modelos 3D, interiores, muebles, drawFloor, draw principal y game loop
// ---------- Modelos 3D de cartón (perspectiva real) ----------
function PJ(X,Y,Z){const zd=CZ0-Z;if(zd<.6)return null;const k=F/zd;return[SW/2+(X-CX)*k,hy+(CH-Y)*k]}
function quad(a,b,c,d,col){if(!a||!b||!c||!d)return;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.stroke()}
function sh(c,k){if(!c||c[0]!=='#')return c;const h=c.length===4?c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c.slice(1),n=parseInt(h,16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
const locationBlurCanvas=document.createElement('canvas'),locationBlurCtx=locationBlurCanvas.getContext('2d');
let BOX3_FACE_QUEUE=null,BOX3_FACE_LAYER=0,BOX3_FACE_ORDER=0;
function box3(X,Z,w,d,Y0,h,cf,ct,cs){const x0=X-w/2,x1=X+w/2,z0=Z-d/2,z1=Z+d/2,Y1=Y0+h;
  if(CZ0-z1<.62)return;
  const f0=PJ(x0,Y0,z1),f1=PJ(x1,Y0,z1),f2=PJ(x1,Y1,z1),f3=PJ(x0,Y1,z1),b2=PJ(x1,Y1,z0),b3=PJ(x0,Y1,z0),b0=PJ(x0,Y0,z0),b1=PJ(x1,Y0,z0);
  const face=(pts,col,depth)=>{if(BOX3_FACE_QUEUE)BOX3_FACE_QUEUE.push({pts,col,depth,layer:BOX3_FACE_LAYER,order:BOX3_FACE_ORDER++});else quad(pts[0],pts[1],pts[2],pts[3],col)};
  if(CX>x1)face([f1,b1,b2,f2],cs,(z0+z1)/2);else if(CX<x0)face([f0,b0,b3,f3],cs,(z0+z1)/2);
  face([f0,f1,f2,f3],cf,z1);
  if(Y1<CH)face([f3,f2,b2,b3],ct,(z0+z1)/2)}
function bxl(m,u0,u1,w0,w1,y0,y1,c,g){const a=m.ax==='x'?[m.wx+Math.min(u0*m.dir,u1*m.dir),m.wx+Math.max(u0*m.dir,u1*m.dir),m.wz+w0,m.wz+w1]:[m.wx+w0,m.wx+w1,m.wz+Math.min(u0*m.dir,u1*m.dir),m.wz+Math.max(u0*m.dir,u1*m.dir)];box3((a[0]+a[1])/2,(a[2]+a[3])/2,a[1]-a[0],a[3]-a[2],y0,y1-y0,g?'#9fd4ee':c,sh(c,1.18),g?'#7fb7d3':sh(c,.78))}
function T3(m,u,y,w){const lx=(m.lx||0)*y,lz=(m.lz||0)*y;return m.ax==='x'?PJ(m.wx+u*m.dir+lx,y,m.wz+w+lz):PJ(m.wx+w+lx,y,m.wz+u*m.dir+lz)}
function whl(m,u,w,r,k){const p=T3(m,u,r,w);if(!p)return;ctx.fillStyle='#2a2a2a';ctx.beginPath();if(m.ax==='x')ctx.arc(p[0],p[1],r*k,0,7);else ctx.ellipse(p[0],p[1],.11*k,r*k,0,0,7);ctx.fill();ctx.stroke();if(m.ax==='x'){ctx.fillStyle='#bbbbbb';ctx.beginPath();ctx.arc(p[0],p[1],r*k*.4,0,7);ctx.fill()}}
function vehicleSections(v){
  const ax=v.ax==='z'?'z':'x',dir=v.dir<0?-1:1,L=v.len||(v.t==='moto'?2.2:v.t==='bici'?1.8:v.t==='truck'?6:v.t==='bus'?7:3.8),W=v.wd||(v.t==='moto'?1:v.t==='bici'?.8:v.t==='truck'?2.1:v.t==='bus'?2.3:1.7),driverSide=ax==='x'?dir:-dir;
  const point=(u,w,y,id,label)=>({id,label,y,x:v.x+(ax==='x'?u*dir:w),z:v.z+(ax==='z'?u*dir:w)});
  if(v.t==='bici')return[
    point(L*.38,0,.7,'front','Frente / manubrio'),
    point(0,0,.9,'driver','Plataforma / conductor'),
    point(-L*.38,0,.65,'rear','Emisor trasero / batería')
  ];
  if(v.t==='moto')return[
    point(L*.38,0,.78,'front','Frente / faro'),
    point(0,driverSide*(W*.5+.3),.48,'motor','Motor / lado mecánico'),
    point(-L*.1,0,.9,'driver','Piloto / conductor'),
    point(-L*.36,0,.42,'rear','Plataforma trasera')
  ];
  return[
    point(L*.38,0,.86,'hood','Capó / motor'),
    point(0,driverSide*(W*.5+.3),1,'driver','Lado del chofer'),
    point(0,-driverSide*(W*.5+.3),1,'passenger','Lado de pasajeros'),
    point(-L*.4,0,.72,'rear',v.t==='truck'||v.t==='bus'?'Carga / parte trasera':'Maletero')
  ];
}
function vehicleSectionAt(v,x,z){
  const ax=v.ax==='z'?'z':'x',dir=v.dir<0?-1:1,L=v.len||(v.t==='moto'?2.2:v.t==='bici'?1.8:v.t==='truck'?6:v.t==='bus'?7:3.8),W=v.wd||(v.t==='moto'?1:v.t==='bici'?.8:v.t==='truck'?2.1:v.t==='bus'?2.3:1.7),dx=x-v.x,dz=z-v.z,forward=(ax==='x'?dx:dz)*dir,lateral=ax==='x'?dz:dx,driverSide=ax==='x'?dir:-dir;
  if(v.t==='bici')return forward>L*.24?'front':forward<-L*.24?'rear':'driver';
  if(v.t==='moto'){
    if(forward>L*.24)return'front';
    if(forward<-L*.25)return'motor';
    if(Math.abs(lateral)>W*.42)return'motor';
    return'driver';
  }
  if(forward>L*.28)return'hood';
  if(forward<-L*.32)return'rear';
  if(lateral*driverSide>W*.18)return'driver';
  if(lateral*driverSide<-W*.18)return'passenger';
  return'cabin';
}
function vehicleSectionLabel(v,id){const section=vehicleSections(v).find(p=>p.id===id);return section?section.label:(id==='cabin'?'Cabina':'Vehículo')}
function vehicleSectionDescription(v,id){
  if((v.t==='truck'||v.t==='bus')&&(id==='hood'||id==='motor'))return'Frente mecánico del camión: capó, parrilla y cabina del conductor.';
  if(id==='hood'||id==='motor'){
    const type=v.t==='moto'?'moto':'car',st=S.vs&&S.vs[type];
    return st?`Zona del motor: ${Math.round(st.eng)}% de estado, aceite ${Math.round(st.oil)}%.`:'Zona mecánica del vehículo. Revisa motor, aceite y combustible.';
  }
  if(id==='driver')return'Acceso del conductor. Desde este lado puedes revisar o conducir el vehículo.';
  if(id==='passenger')return'Acceso del pasajero. La puerta y el seguro pertenecen a este lateral.';
  if(v.t==='bici'||v.t==='moto'){
    if(id==='rear')return v.t==='bici'?'Batería al '+Math.round(S.boardCharge??100)+'%. Se recarga al estacionar.':'Emisor trasero y luz de freno.';
    if(id==='front')return'Manillar, faro y emisor delantero.';
  }
  if(id==='front')return'Frente de la moto: faro, soporte y emisor delantero.';
  if(id==='rear')return v.t==='truck'||v.t==='bus'?'Zona posterior de carga del vehículo.':'Zona del maletero o almacenamiento trasero.';
  return'Zona central de la cabina y los asientos.';
}
function vehicleBodyPanels(m,v,L,W,bus,tk,c){
  const hw=W/2,nearSide=m.ax==='x'?hw:(CX>=m.wx?hw:-hw),w0=nearSide-.025,w1=nearSide+.025;
  if(bus){
    const panels=[];
    for(let i=0;i<5;i++){const u0=-L*.38+i*L*.15;panels.push([u0,u0+L*.1,w0,w1,1.55,2.35,'#1e293b',1])}
    panels.push([-L*.12,L*.04,w0,w1,.48,1.35,'#facc15']);
    return panels;
  }
  if(tk)return[
    [L/2-1.58,L/2-.62,w0,w1,1.46,2.02,'#1e293b',1],
    [L/2-1.62,L/2-.18,w0,w1,.72,1.34,sh(c,.82)],
    [L/2-.58,L/2-.05,-hw*.72,hw*.72,.62,.92,sh(c,1.12)],
    [-L/2+.24,L/2-1.94,w0,w1,1.02,1.14,v.amb?'#ef4444':sh(c,1.22)]
  ];
  return[
    [L*.22,L*.46,-hw*.78,hw*.78,.84,.91,sh(c,1.12)],
    [-L*.23,L*.025,w0,w1,.34,.78,sh(c,.82)],
    [L*.035,L*.25,w0,w1,.34,.78,sh(c,.86)],
    [-L*.22,-L*.04,w0,w1,.96,1.27,'#1e293b',1],
    [L*.055,L*.22,w0,w1,.96,1.27,'#1e293b',1]
  ];
}
function vehicleHoverTarget(v){
  if(v.down||v.dn>tm)return false;
  const playerVehicle=!!v.veh||v===riding;
  const condition=playerVehicle&&S.vs&&S.vs[v.t];
  if(condition&&(condition.eng<=5||condition.tir<=5))return false;
  if(v.t==='bici')return v===riding||!playerVehicle&&v.st==='drive';
  return playerVehicle?!!v.on:v.on!==false&&(v.st==='drive'||v.on===true||Math.abs(v.v||0)>.1);
}
function vehicleHoverLevel(v){
  const target=vehicleHoverTarget(v)?1:0;
  if(!Number.isFinite(v.hoverLift))v.hoverLift=target;
  const elapsed=Number.isFinite(v.hoverTick)?Math.max(0,Math.min(.25,tm-v.hoverTick)):0;
  v.hoverLift+=Math.max(-elapsed*2,Math.min(elapsed*2,target-v.hoverLift));
  v.hoverTick=tm;
  return v.hoverLift;
}
// Solo cambia la presentación. La huella de colisión sigue sobre la vía.
const hoverMotions=new WeakMap();
function vehicleHoverMotion(v){
  const lift=vehicleHoverLevel(v);
  const speed=v===riding?vel:(v.v||0);
  const yaw=v===riding?ang:(v.trafficYaw||0);
  let m=hoverMotions.get(v);
  if(!m){
    const phase=((v.k||0)*2.4+(v.x||0)*.73+(v.z||0)*.37)%6.283;
    m={phase,speed,yaw,time:tm,bank:0,tilt:0};
    hoverMotions.set(v,m);
  }
  const dt=tm-m.time;
  if(dt>0&&dt<.35){
    const ease=1-Math.exp(-5*dt);
    const accel=Math.max(-1,Math.min(1,(speed-m.speed)/(dt*9)));
    const turn=Math.max(-1,Math.min(1,Math.sin(yaw-m.yaw)/dt));
    m.tilt+=(-accel-m.tilt)*ease;
    m.bank+=(turn*Math.min(1,Math.abs(speed)/5)-m.bank)*ease;
  }else if(dt!==0)m.bank=m.tilt=0;
  m.time=tm;m.speed=speed;m.yaw=yaw;m.lift=lift;
  const heavy=v.t==='truck'||v.t==='bus'||v.t==='platanera',board=v.t==='moto'||v.t==='bici';
  const cycle=tm*(heavy?2.1:board?3.25:2.65)+m.phase;
  const wave=Math.sin(cycle)+.2*Math.sin(cycle*1.73);
  m.bob=lift*(.08+(heavy?.054:board?.085:.073)*wave+.055*Math.min(1,Math.abs(speed)/12));
  m.pitch=lift*((heavy?.022:.047)*m.tilt+.009*Math.cos(cycle));
  m.roll=lift*((board?.115:heavy?.028:.058)*m.bank+.013*Math.sin(cycle*.78));
  return m;
}
function vehicleHoverDrop(v){
  const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`vehicle:${v.bodyModel||v.t}`];
  if(!model||!model.hoverHeight)return 0;
  const base=Math.min(...model.parts.map(part=>part.position.y-part.size.y/2));
  return base*(1-(Number.isFinite(v.hoverLift)?v.hoverLift:0))-(hoverMotions.get(v)?.bob||0);
}
function drawM(t,c,wx,wz,ax,dir,motion=1){const hoverLevel=typeof motion==='number'?motion:motion.lift,bob=motion.bob||0;const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`vehicle:${t}`];if(model&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`vehicle:${t}`,{x:wx,z:wz},{x:model.bounds.x,y:model.bounds.y,z:model.bounds.z},{ax,dir,bob},c,hoverLevel))return;const m={wx,wz,ax,dir},g=PJ(wx,0,wz);if(!g)return;const w=t==='moto'?.31:.18,h=.31+.42*hoverLevel+bob;
bxl(m,-.86,.86,-w,w,h-.13,h,c);
bxl(m,.4,.53,-.05,.05,h,h+.75,'#39434d');
bxl(m,.4,.53,-.38,.38,h+.72,h+.81,'#1e293b')}
function smokeFx(x,y,s){for(let i=0;i<3;i++){const ph=(tm*1.3+i*.33)%1;ctx.fillStyle=`rgba(75,80,90,${(.62*(1-ph)).toFixed(2)})`;ctx.beginPath();ctx.arc(x+Math.sin(tm*3.2+i*2.1)*s*.22,y-s*(.25+ph*1.35),Math.max(2,s*(.18+ph*.24)),0,7);ctx.fill()}}
function dTR3(v,x,y,s){const L=v.len,W=v.wd,hw=W/2,m={wx:v.x,wz:v.z,ax:v.ax,dir:v.dir};
const customModel=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`vehicle:${v.bodyModel||v.t}`];
if(v.t==='moto'&&v.dn>tm){lying(v);if(!v.out)sprite(['#2b2d42','#e63946','#ffbe0b','#06d6a0'][v.k%4],x+s*.9,y,s*.8,v.k,0,1,0,false,'down',false,'f',false,false,v);return}if(v.t==='moto'||v.t==='bici'){drawM(v.t,v.c,v.x,v.z,v.ax,v.dir,vehicleHoverMotion(v));if(!v.out&&v.st!=='parked')rider({wx:v.x,wz:v.z,ax:v.ax,dir:v.dir,yOffset:-vehicleHoverDrop(v),actor:v},v.t,v.k,['#2b2d42','#e63946','#ffbe0b','#06d6a0'][v.k%4],v.v,['#e63946','#222222','#ffffff','#3a86ff'][v.k%4]);if(v.smoke>tm)smokeFx(x,y-.8*s,s);return}
const bus=v.t==='bus',tk=v.t==='truck',c=v.c,gp=PJ(v.x,0,v.z);if(!gp)return;
const motion=vehicleHoverMotion(v);
const renderedModel=customModel&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`vehicle:${v.bodyModel||v.t}`,{x:v.x,z:v.z},{x:W,y:customModel.bounds.y,z:L},{ax:v.ax,dir:v.dir,bob:motion.bob},c,motion.lift);
if(!renderedModel){
ctx.lineWidth=Math.max(1,s*.05);ctx.strokeStyle=OL;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(gp[0],gp[1],(v.ax==='x'?L:W)/2*s*1.05,(v.ax==='x'?W:L)/2*CH*s*s/F,0,0,7);ctx.fill();
const ef=[[L/2-.1,L/2+.08,-hw,hw,.28,.5,'#444444'],[L/2-.02,L/2+.05,-hw+.42,hw-.42,.38,.62,'#1e293b'],[L/2-.02,L/2+.04,-hw+.1,-hw+.45,.5,.7,'#fff6b0'],[L/2-.02,L/2+.04,hw-.45,hw-.1,.5,.7,'#fff6b0']],er=[[-L/2-.08,-L/2+.1,-hw,hw,.28,.5,'#444444'],[-L/2-.04,-L/2+.02,-hw+.1,-hw+.45,.5,.7,'#e63946'],[-L/2-.04,-L/2+.02,hw-.45,hw-.1,.5,.7,'#e63946']],cg=v.amb?'#ffffff':v.util?'#f8fafc':['#e9e5d6','#9aa5a8','#c68642'][v.k%3];
const mid=bus?[[-L/2,L/2,-hw,hw,.4,2.9,c],[-L/2+.15,L/2-.15,-hw-.02,hw+.02,1.4,2.45,c,1],[-1.5,1.5,-.6,.6,2.9,3.1,'#bbbbbb'],[L/2-.05,L/2+.03,-.8,.8,2.5,2.85,'#222222']]:tk?[[-L/2,L/2,-hw+.1,hw-.1,.3,.6,'#333333'],[-L/2,L/2-1.85,-hw,hw,.6,2.9,cg],[L/2-1.7,L/2,-hw,hw,.6,2.2,v.amb?'#ef4444':c,1],[L/2-.32,L/2-.05,-hw*.72,hw*.72,1.4,2.05,v.amb?'#ef4444':c,1]]:[[-L/2,L/2,-hw,hw,.28,.85,v.cop?'#1e3a8a':c],[-L*.3,L*.12,-hw+.12,hw-.12,.85,1.38,c,1],[L*.1,L*.18,-hw-.14,-hw,.78,.92,'#1e293b'],[L*.1,L*.18,hw,hw+.14,.78,.92,'#1e293b']];
const r=bus?.45:tk?.4:.34,nearWheelSide=v.ax==='x'?hw:(CX>v.x?hw:-hw),drawWheels=side=>[-1,1].forEach(a=>whl(m,a*(L/2-.85),side,r,s));
drawWheels(-nearWheelSide);
const parts=[...er,...mid,...ef,...vehicleBodyPanels(m,v,L,W,bus,tk,c)],faceQueue=BOX3_FACE_QUEUE,faces=[];
BOX3_FACE_QUEUE=faces;BOX3_FACE_ORDER=0;
parts.forEach(p=>{BOX3_FACE_LAYER=p[4]>=.8?1:0;bxl(m,...p)});
BOX3_FACE_QUEUE=faceQueue;
faces.sort((a,b)=>a.depth-b.depth||a.layer-b.layer||a.order-b.order).forEach(f=>quad(f.pts[0],f.pts[1],f.pts[2],f.pts[3],f.col));
drawWheels(nearWheelSide);
}
if((NT||BLK||v===riding)&&v.st!=='parked'){const hl1=T3(m,L/2+.1,.58,-hw+.25),hl2=T3(m,L/2+.1,.58,hw-.25);if(hl1)GL.push([hl1[0],hl1[1],s*2.6,'rgba(255,246,190,.42)']);if(hl2)GL.push([hl2[0],hl2[1],s*2.6,'rgba(255,246,190,.42)'])}
if((v===riding&&(IN.b||K.s||K.arrowdown))||(v.st==='drive'&&v.v<.4)){const bl1=T3(m,-L/2-.06,.58,-hw+.25),bl2=T3(m,-L/2-.06,.58,hw-.25);if(bl1)GL.push([bl1[0],bl1[1],s*1.5,'rgba(239,68,68,.55)']);if(bl2)GL.push([bl2[0],bl2[1],s*1.5,'rgba(239,68,68,.55)'])}
if(v===riding&&S.vs&&S.vs[v.t]&&S.vs[v.t].turbo&&Math.abs(vel)>6){const exP=T3(m,-L/2-.18,.34,0);if(exP)GL.push([exP[0],exP[1],s*1.6,'rgba(56,189,248,.75)'])}
const sndLv=v.chipeo?4:(v.veh&&S.vs&&S.vs[v.t]?S.vs[v.t].sound||0:0),sndOn=v.chipeo||(v.veh&&S.vs&&S.vs[v.t]&&S.vs[v.t].musicOn);
if(!bus&&!tk&&sndLv>=2){
  // Cajón de bocinas / chipeo 3D montado sobre el capó del carro
  bxl(m,L*.16,L*.44,-hw*.68,hw*.68,.84,1.16,'#0f172a');
  const pu=sndOn?(1+Math.sin(tm*18)*.16):1;
  [-hw*.36,0,hw*.36].forEach((wy,wi)=>{if(sndLv<3&&wi===1)return;const spP=T3(m,L*.45,1.0,wy);if(spP){ctx.fillStyle='#1e293b';ctx.beginPath();ctx.arc(spP[0],spP[1],Math.max(2,.14*s*pu),0,7);ctx.fill();ctx.stroke();ctx.fillStyle=sndLv>=4?'#a855f7':'#facc15';ctx.beginPath();ctx.arc(spP[0],spP[1],Math.max(1,.06*s*pu),0,7);ctx.fill()}});
  if(sndOn){const wp=T3(m,L*.3,1.28,0);if(wp){const rW=(.35+((tm*2.8)%1)*(.35+sndLv*.25))*s;ctx.strokeStyle=sndLv>=4?'rgba(168,85,247,.75)':'rgba(56,189,248,.65)';ctx.lineWidth=Math.max(1.2,s*.05);ctx.beginPath();ctx.arc(wp[0],wp[1],rW,Math.PI*1.15,Math.PI*1.85);ctx.stroke();GL.push([wp[0],wp[1],s*(1.4+sndLv*.45),sndLv>=4?'rgba(168,85,247,.5)':'rgba(56,189,248,.38)'])}}
}
if(v.cop){const bl=T3(m,-.1,1.48,0);if(bl){const al=S.wanted>0||S.ev==='redada'||v.wait>2,on=Math.sin(tm*18)>0;ctx.fillStyle=on?'#ef4444':'#3b82f6';ctx.fillRect(bl[0]-.28*s,bl[1]-.1*s,.56*s,.18*s);ctx.strokeRect(bl[0]-.28*s,bl[1]-.1*s,.56*s,.18*s);if(al)GL.push([bl[0],bl[1],s*2.8,on?'rgba(239,68,68,.55)':'rgba(59,130,246,.55)'])}}
if(v.amb){const cr=T3(m,-.8,1.9,hw+.04);if(cr){ctx.fillStyle='#ef4444';ctx.fillRect(cr[0]-.08*s,cr[1]-.24*s,.16*s,.48*s);ctx.fillRect(cr[0]-.24*s,cr[1]-.08*s,.48*s,.16*s)}const bl=T3(m,L/2-.85,2.4,0);if(bl){const on=Math.sin(tm*16)>0;ctx.fillStyle=on?'#ef4444':'#ffffff';ctx.beginPath();ctx.arc(bl[0],bl[1],.22*s,0,7);ctx.fill();ctx.stroke();GL.push([bl[0],bl[1],s*2.8,on?'rgba(239,68,68,.55)':'rgba(255,255,255,.45)'])}}
if(v.util){const bl=T3(m,L/2-.85,2.38,0);if(bl){const on=Math.sin(tm*16)>0;ctx.fillStyle=on?'#ffbe0b':'#f97316';ctx.beginPath();ctx.arc(bl[0],bl[1],.22*s,0,7);ctx.fill();ctx.stroke();if(on)GL.push([bl[0],bl[1],s*2.6,'rgba(255,190,11,.55)'])}}
if(v.garbage){const bl=T3(m,L/2-.85,2.38,0);if(bl){const on=Math.sin(tm*10)>0;ctx.fillStyle=on?'#22c55e':'#14532d';ctx.beginPath();ctx.arc(bl[0],bl[1],.2*s,0,7);ctx.fill();ctx.stroke()}}
if((v.concho||v.guagua)&&typeof CARIB!=='undefined'&&CARIB.UNIONS[v.union]){const stC=CARIB.UNIONS[v.union].col,rf=T3(m,0,v.guagua?3.02:1.46,0);if(rf){ctx.fillStyle=stC;ctx.fillRect(rf[0]-.42*s,rf[1]-.09*s,.84*s,.18*s);ctx.strokeRect(rf[0]-.42*s,rf[1]-.09*s,.84*s,.18*s)}}
if(v.smoke>tm)smokeFx(x,y-(bus?2.2:tk?1.9:1.15)*s,s);
if(v.spark>tm){ctx.strokeStyle='#fde047';ctx.lineWidth=Math.max(1.5,s*.07);for(let i=0;i<5;i++){const a2=tm*22+i*1.3;ctx.beginPath();ctx.moveTo(x,y-.9*s);ctx.lineTo(x+Math.cos(a2)*.65*s,y-.9*s+Math.sin(a2)*.45*s);ctx.stroke()}}
if(v.alarmOn>tm){const on=Math.sin(tm*20)>0,al=T3(m,0,1.5,0);if(al&&on){GL.push([al[0],al[1],s*2.8,'rgba(239,68,68,.65)']);ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(al[0],al[1],Math.max(2,.12*s),0,7);ctx.fill()}if(s>10&&Math.sin(tm*5)>0)bub('🚨 ¡BEEP-BEEP!',x,y-2.4*s,s)}
if(v.wait>(typeof trafficDriverProfile==='function'?trafficDriverProfile(v).hornThreshold:1.8)&&s>10)bub(v.hold>0?v.say:['¡PIIIII!','¡Muévete, mano!','¡Otro tapón!'][v.k%3],x,y-(bus?3.5:tk?3.3:2.3)*s,s)}
function vehDoorPt(v){const zx=v.ax==='z',off=((v.wd||1.7)/2+.85)*(v.pk?-Math.sign((zx?v.x:v.z)-v.laneC):1);return zx?[v.x+off,v.z]:[v.x,v.z+off]}
function vehicleHitsBuilding(pose,x,z,pad=.2){
  if(typeof B==='undefined'||!Array.isArray(B))return false;
  const box=vehicleFootprint(pose,x,z,pad);
  for(let i=0;i<B.length;i++){
    const b=B[i];
    if(!b||b.openAir)continue;
    const hw=(b.w||0)/2,hd=(b.d||0)/2;
    if(hw<=0||hd<=0)continue;
    if(box.x1>b.x-hw&&box.x0<b.x+hw&&box.z1>b.z-hd&&box.z0<b.z+hd)return true;
  }
  return false;
}
function trafficPoseClear(v,pose,vehicles,people,pad=.25){
  const {x,z}=pose;
  if(typeof vehicleHitsBuilding==='function'&&vehicleHitsBuilding(pose,x,z,Math.max(.18,pad)))return false;
  if(vehicles.some(q=>q!==v&&!q.down&&Math.abs((q===riding?pl.x:q.x)-x)<12&&Math.abs((q===riding?pl.z:q.z)-z)<12&&
    vehiclesOverlapAt(pose,x,z,q,q===riding?pl.x:q.x,q===riding?pl.z:q.z,pad)))return false;
  const box=vehicleFootprint(pose,x,z,.55);
  return !people.some(p=>p&&p!==v.out&&!p.gone&&p.x>box.x0&&p.x<box.x1&&p.z>box.z0&&p.z<box.z1);
}
function trafficBayPathClear(v,end,vehicles,people){
  const pad=.35+(typeof trafficDriverProfile==='function'?trafficDriverProfile(v).baySpacePad:0);
  const steps=Math.ceil(Math.hypot(end.x-v.x,end.z-v.z)/.5);
  for(let i=1;i<=steps;i++){
    const x=v.x+(end.x-v.x)*i/steps,z=v.z+(end.z-v.z)*i/steps;
    if(!trafficPoseClear(v,{...v,x,z},vehicles,people,pad))return false;
  }
  return true;
}
function trafficMergeClear(v,pk,vehicles,people){
  const ax=pk.ax,side=ax==='x'?'z':'x',off=pk.lane.c+trafficLaneOffset(v,pk.dir,ax);
  const probe={...v,[side]:off};
  if(!trafficBayPathClear(v,probe,vehicles,people))return false;
  return !vehicles.some(q=>{
    if(q===v||q.down||q.ax!==ax)return false;
    const at=q===riding?pl:q;
    if(Math.abs(at[side]-off)>(v.wd+(q.wd||1.8))/2+.4)return false;
    const rear=(pk[ax]-at[ax])*pk.dir;
    return Math.abs(rear)<(v.len+(q.len||3.8))/2+2+(rear>0?Math.abs(q===riding?vel:q.v||0)*1.25:0);
  });
}
// Desplazar el vehículo gradualmente entre la bahía y su propio carril.
function trafficBayStep(v,pk,leaving,vehicles,people,dt){
  const side=v.ax==='z'?'x':'z';
  const end=leaving?pk.lane.c+trafficLaneOffset(v):pk[side];
  const delta=end-v[side],step=Math.sign(delta)*Math.min(Math.abs(delta),dt*2.4);
  const probe={...v,[side]:v[side]+step};
  if(!leaving&&delta)probe[v.ax]+=(pk[v.ax]-v.pos)*step/delta;
  if(!trafficPoseClear(v,probe,vehicles,people))return;
  v.off=v[side]=probe[side];v.pos=v[v.ax]=probe[v.ax];v.v=0;
  if(Math.abs(v.off-end)>.001||(!leaving&&Math.abs(v.pos-pk[v.ax])>.001))return;
  v.bayMove=null;
  if(!leaving)parkVeh(v,pk);
  else{pk.occ=null;v.lastPk=pk;v.pk=null;v.parkCd=tm+22+Math.random()*14;v.pkGoal=pickPk(v)}
}
function departPk(v,vehicles,people){
  const pk=v.pk;
  if(!pk||!trafficMergeClear(v,pk,vehicles,people)){v.parkEnd=tm+1;return}
  if(v.out){v.out.gone=1;v.out=0}
  v.st='drive';v.bayMove={pk,leaving:true};
}
var TRAFFIC_DRIVER_PROFILES={
  prudente:{speedMult:.88,accelMult:.82,brakeMult:1.08,gapMult:1.45,turnSpeedMult:.85,baySpacePad:.3,reactionDelay:.05,hornThreshold:3.4,overtakeWill:.15,yieldBias:1.4,rainCaution:1.35},
  impaciente:{speedMult:1.08,accelMult:1.18,brakeMult:1.05,gapMult:.72,turnSpeedMult:1.08,baySpacePad:.15,reactionDelay:0,hornThreshold:.85,overtakeWill:.92,yieldBias:.55,rainCaution:.85},
  rapido:{speedMult:1.24,accelMult:1.38,brakeMult:1.12,gapMult:.85,turnSpeedMult:1.15,baySpacePad:.15,reactionDelay:0,hornThreshold:1.4,overtakeWill:.8,yieldBias:.65,rainCaution:.75},
  distraido:{speedMult:.94,accelMult:.88,brakeMult:.85,gapMult:1.1,turnSpeedMult:.9,baySpacePad:.35,reactionDelay:.55,hornThreshold:2.8,overtakeWill:.2,yieldBias:.95,rainCaution:1},
  experimentado:{speedMult:1.05,accelMult:1.1,brakeMult:1.15,gapMult:.95,turnSpeedMult:1.18,baySpacePad:.08,reactionDelay:0,hornThreshold:2.2,overtakeWill:.65,yieldBias:1.05,rainCaution:1.05},
  novato:{speedMult:.84,accelMult:.78,brakeMult:.92,gapMult:1.35,turnSpeedMult:.72,baySpacePad:.65,reactionDelay:.22,hornThreshold:3.6,overtakeWill:.08,yieldBias:1.35,rainCaution:1.25}
};
var TRAFFIC_DRIVER_STYLE_LIST=['prudente','impaciente','rapido','distraido','experimentado','novato'];
function trafficDriverRole(v){
  if(!v)return 'particular';
  if(v.amb||v.cop)return 'emergencia';
  if(v.t==='moto'||v.t==='bici')return 'motorista';
  if(v.t==='truck'||v.supplier||v.garbage)return 'camionero';
  if(v.concho)return 'chofer_concho';
  if(v.guagua||v.t==='bus')return 'chofer_guagua';
  return 'particular';
}
function trafficDriverStyle(v){
  if(!v)return 'prudente';
  if(v.driverStyle&&TRAFFIC_DRIVER_PROFILES[v.driverStyle])return v.driverStyle;
  if(v.vehicleId&&typeof S!=='undefined'&&S.vehWorld&&S.vehWorld.units&&S.vehWorld.units[v.vehicleId]){
    const st=S.vehWorld.units[v.vehicleId].driverStyle;
    if(st&&TRAFFIC_DRIVER_PROFILES[st]){v.driverStyle=st;return st}
  }
  if(v.amb||v.cop){v.driverStyle='experimentado';return v.driverStyle}
  if(v.loco){v.driverStyle=(v.k||0)%2===0?'rapido':'impaciente';return v.driverStyle}
  if(v.concho){v.driverStyle='impaciente';return v.driverStyle}
  const idx=Math.abs(Math.floor(v.k||0))%TRAFFIC_DRIVER_STYLE_LIST.length;
  v.driverStyle=TRAFFIC_DRIVER_STYLE_LIST[idx];
  return v.driverStyle;
}
function trafficDriverProfile(v){
  const style=trafficDriverStyle(v);
  const role=trafficDriverRole(v);
  const base=TRAFFIC_DRIVER_PROFILES[style]||TRAFFIC_DRIVER_PROFILES.prudente;
  const p={...base,style,role};
  if(role==='motorista'){
    p.accelMult*=1.18;p.turnSpeedMult*=1.15;p.gapMult*=.82;p.overtakeWill=Math.min(1,p.overtakeWill+.25);
  }else if(role==='camionero'){
    p.accelMult*=.72;p.brakeMult*=.82;p.turnSpeedMult*=.76;p.gapMult*=1.28;p.overtakeWill*=.35;
  }else if(role==='chofer_concho'){
    p.accelMult*=1.12;p.speedMult*=1.06;p.hornThreshold*=.75;p.overtakeWill=Math.min(1,p.overtakeWill+.2);
  }else if(role==='chofer_guagua'){
    p.accelMult*=.76;p.turnSpeedMult*=.78;p.gapMult*=1.22;p.overtakeWill*=.3;
  }else if(role==='emergencia'){
    p.speedMult*=1.22;p.accelMult*=1.25;p.yieldBias=.1;p.overtakeWill=Math.min(1,p.overtakeWill+.3);
  }
  return p;
}
function trafficOvertakeClear(v,leader,passOff,vehicles,people){
  const zx=v.ax==='z',dir=v.dir<0?-1:1;
  const vAlong=zx?v.z:v.x,lAlong=zx?leader.z:leader.x;
  const passDist=Math.max(12,(lAlong-vAlong)*dir+v.len+(leader.len||3.8)+8);
  for(const q of vehicles){
    if(q===v||q===leader||q.down)continue;
    const qx=q===riding?pl.x:q.x,qz=q===riding?pl.z:q.z;
    const qAcross=zx?qx:qz,qAlong=zx?qz:qx;
    if(Math.abs(qAcross-passOff)>(v.wd+(q.wd||1.7))/2+.55)continue;
    const ahead=(qAlong-vAlong)*dir;
    const oncoming=q.ax===v.ax&&q.dir!==v.dir;
    const safetyWindow=oncoming?passDist+Math.max(4,q.v||6)*2.2:passDist;
    if(ahead>-(v.len+(q.len||3.8))/2-1.5&&ahead<safetyWindow)return false;
  }
  const midAlong=vAlong+dir*Math.min(passDist*.5,10);
  const probe=zx?{...v,x:passOff,z:midAlong,off:passOff}:{...v,x:midAlong,z:passOff,off:passOff};
  return trafficPoseClear(v,probe,vehicles,people,.25);
}
function trafficBackOut(v,vehicles,people,dt){
  const ot=v.overtake;
  if(!ot)return false;
  ot.blocked=v.v<.2?(ot.blocked||0)+dt:0;
  if(!ot.reversing&&ot.blocked<1.6)return false;
  ot.phase='shift_back';
  const zx=v.ax==='z';
  const pose=(off,pos)=>({...v,off,pos,x:zx?off:pos,z:zx?pos:off});
  // Mantenerse parado mientras vuelve al carril si ya hay espacio lateral.
  v.v=0;
  const distance=ot.homeOff-v.off;
  const steps=Math.max(1,Math.ceil(Math.abs(distance)/.45));
  let clear=true;
  for(let i=1;i<=steps;i++){
    if(!trafficPoseClear(v,pose(v.off+distance*i/steps,v.pos),vehicles,people,.08)){clear=false;break}
  }
  if(clear){ot.reversing=false;return true}
  ot.reversing=true;
  const pos=v.pos-v.dir*Math.min(.35,dt*1.65);
  if(pos<v.mn||pos>v.mx||!trafficPoseClear(v,pose(v.off,pos),vehicles,people,.08))return false;
  v.pos=v[v.ax]=pos;
  v.stallTime=0;
  return true;
}
function trafficOvertakeStep(v,curRoad,clearance,vehicles,people,dt,profile){
  const zx=v.ax==='z',dir=v.dir<0?-1:1;
  const homeOff=v.laneC+trafficRoadLaneOffset(v,curRoad,v.dir,v.ax);
  if(v.overtake){
    const ot=v.overtake;
    ot.elapsed=(ot.elapsed||0)+dt;
    const l=ot.leader;
    const lAlong=l?(zx?l.z:l.x):v.pos-dir*20;
    const aheadOfLeader=l?((v.pos-lAlong)*dir>(v.len+(l.len||3.8))/2+1.8):true;
    if(ot.phase==='shift_out'){
      const safeNow=l&&!l.towed&&trafficOvertakeClear(v,l,ot.passOff,vehicles,people);
      if(!safeNow&&Math.abs(v.off-homeOff)<.8){ot.phase='shift_back'}
      else{
        const delta=ot.passOff-v.off;
        const step=Math.sign(delta)*Math.min(Math.abs(delta),dt*2.4*profile.turnSpeedMult);
        const nextOff=v.off+step;
        const probe=zx?{...v,off:nextOff,x:nextOff,z:v.pos}:{...v,off:nextOff,x:v.pos,z:nextOff};
        if(trafficPoseClear(v,probe,vehicles,people,.32)){
          v.off=nextOff;if(zx)v.x=nextOff;else v.z=nextOff;
        }
        if(Math.abs(v.off-ot.passOff)<.08)ot.phase='passing';
      }
    }else if(ot.phase==='passing'){
      if(aheadOfLeader||ot.elapsed>8||!l||l.towed)ot.phase='shift_back';
    }else if(ot.phase==='shift_back'){
      const delta=homeOff-v.off;
      const step=Math.sign(delta)*Math.min(Math.abs(delta),dt*2.4*profile.turnSpeedMult);
      const nextOff=v.off+step;
      const probe=zx?{...v,off:nextOff,x:nextOff,z:v.pos}:{...v,off:nextOff,x:v.pos,z:nextOff};
      if(trafficPoseClear(v,probe,vehicles,people,.32)){
        v.off=nextOff;if(zx)v.x=nextOff;else v.z=nextOff;
      }
      if(Math.abs(v.off-homeOff)<.06){
        v.off=homeOff;if(zx)v.x=homeOff;else v.z=homeOff;
        v.overtake=null;v.passCooldown=5;
      }
    }
    return !!v.overtake;
  }
  if(v.turn||v.bayMove||v.yieldingToEmergency)return false;
  if(v.passCooldown>0){v.passCooldown=Math.max(0,v.passCooldown-dt);return false}
  if(curRoad&&curRoad.lanes<=1)return false;
  if(trafficInIntersection(v,15))return false;
  const leader=clearance&&clearance.leader;
  if(!leader||leader.st==='drive'&&leader.dir!==v.dir)return false;
  if(trafficInIntersection(leader,14))return false;
  if(clearance.gap>9.5||clearance.gap<1.1)return false;
  const slowLeader=(leader.hold>0||leader.st==='parked'||(leader.v||0)<(v.sp||7)*.62);
  if(!slowLeader)return false;
  const willing=profile.overtakeWill>=.45||(leader.hold>0||leader.st==='parked')&&profile.overtakeWill>=.15;
  if(!willing)return false;
  if((v.dir>0?v.mx-v.pos:v.pos-v.mn)<18)return false;
  const oppOff=v.laneC+trafficRoadLaneOffset(v,curRoad,-v.dir,v.ax);
  if(Math.abs(oppOff-homeOff)<.5)return false;
  if(!trafficOvertakeClear(v,leader,oppOff,vehicles,people))return false;
  v.overtake={phase:'shift_out',leader,passOff:oppOff,homeOff,elapsed:0};
  return true;
}
function trafficEmergencyYield(v,curRoad,vehicles,people,dt){
  if(v.amb||v.cop){v.yieldingToEmergency=0;return false}
  const zx=v.ax==='z';
  let activeEm=null;
  for(const e of vehicles){
    if(e===v||(!e.amb&&!e.cop)||e.st==='parked'||e.down||e.towed)continue;
    if(e.ax!==v.ax||e.dir!==v.dir)continue;
    const along=((zx?v.z-e.z:v.x-e.x)*e.dir);
    if(along>-2&&along<26&&Math.abs((zx?v.x-e.x:v.z-e.z))<4.5){activeEm=e;break}
  }
  if(!activeEm){v.yieldingToEmergency=0;return false}
  v.yieldingToEmergency=activeEm.k||1;
  const laneOff=trafficRoadLaneOffset(v,curRoad,v.dir,v.ax);
  const side=Math.sign(laneOff)||(zx?-v.dir:v.dir);
  const pullTarget=v.laneC+side*Math.min(3.1-v.wd/2,Math.abs(laneOff)+.95);
  const delta=pullTarget-v.off;
  if(Math.abs(delta)>.02){
    const nextOff=v.off+Math.sign(delta)*Math.min(Math.abs(delta),dt*1.8);
    const probe=zx?{...v,off:nextOff,x:nextOff,z:v.pos}:{...v,off:nextOff,x:v.pos,z:nextOff};
    if(trafficPoseClear(v,probe,vehicles,people,.06)){
      v.off=nextOff;if(zx)v.x=nextOff;else v.z=nextOff;
    }
  }
  return true;
}
function trafficYieldCheck(v,curRoad,vehicles,profile){
  const zx=v.ax==='z',dir=v.dir<0?-1:1;
  // 1. Calle estrecha de 1 carril: ceder paso ante vehículo contrario
  if(curRoad&&curRoad.lanes<=1){
    for(const q of vehicles){
      if(q===v||q.down||q.st==='parked'||q.ax!==v.ax||q.dir===v.dir)continue;
      const along=((zx?q.z-v.z:q.x-v.x)*dir);
      if(along>0&&along<14&&Math.abs((zx?q.x-v.x:q.z-v.z))<2.8){
        const qProf=trafficDriverProfile(q);
        const qPriority=!!(q.amb||q.cop)||(qProf.yieldBias<profile.yieldBias)||(qProf.yieldBias===profile.yieldBias&&(q.k||0)<(v.k||0));
        if(qPriority)return Math.max(0,along-(v.len+(q.len||3.8))/2-2.2);
      }
    }
  }
  return Infinity;
}
function trafficWsdRoads(){
  if(typeof WSD==='undefined'||typeof WSD.roadNetwork!=='function')return [];
  const sig=WSD.topology&&WSD.topology._roadSignature||'';
  if(trafficWsdRoads._sig===sig&&Array.isArray(trafficWsdRoads._cache))return trafficWsdRoads._cache;
  const raw=WSD.roadNetwork()||[];
  const list=raw.filter(r=>r&&r.lanes!==0&&r.type!=='peatonal').map(r=>{
    const dx=r.x1-r.x0,dz=r.z1-r.z0,ax=dx>=dz?'x':'z';
    return{
      id:r.id,name:r.name||r.id,ax,
      laneC:ax==='x'?(r.z0+r.z1)/2:(r.x0+r.x1)/2,
      mn:ax==='x'?r.x0:r.z0,mx:ax==='x'?r.x1:r.z1,
      x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,
      lanes:Number.isFinite(r.lanes)?r.lanes:2,
      width:ax==='x'?dz:dx,
      direction:r.direction||'bidireccional',
      speedLimit:r.speedLimit||50
    };
  });
  trafficWsdRoads._sig=sig;trafficWsdRoads._cache=list;trafficWsdRoads._crossings=new Map();
  return list;
}
function trafficRoadIsClosed(roadId){
  return !!(roadId&&typeof WSD!=='undefined'&&typeof WSD.isRoadClosed==='function'&&WSD.isRoadClosed(roadId));
}
function trafficRoadById(roadId){
  if(!roadId)return null;
  return trafficWsdRoads().find(r=>r.id===roadId)||null;
}
function trafficRoadAt(x,z,preferredAx){
  const roads=trafficWsdRoads();
  if(!roads.length)return null;
  let fallback=null;
  for(const r of roads){
    if(x>=r.x0-.75&&x<=r.x1+.75&&z>=r.z0-.75&&z<=r.z1+.75){
      if(!preferredAx||r.ax===preferredAx)return r;
      if(!fallback)fallback=r;
    }
  }
  return fallback;
}
function trafficRoadLaneOffset(v,road,dir=v.dir,ax=v.ax){
  if(road&&road.lanes<=1)return 0;
  return trafficLaneOffset(v,dir,ax);
}
function trafficCrossingsForRoad(road){
  if(!road)return [];
  const cache=trafficWsdRoads._crossings||(trafficWsdRoads._crossings=new Map());
  if(cache.has(road.id))return cache.get(road.id);
  const roads=trafficWsdRoads(),out=[];
  for(const c of roads){
    if(c.ax===road.ax)continue;
    if(road.ax==='z'){
      if(c.x0<=road.laneC+1.2&&c.x1>=road.laneC-1.2&&c.laneC>=road.mn+2.5&&c.laneC<=road.mx-2.5){
        out.push({ic:c.laneC,road:c});
      }
    }else{
      if(c.z0<=road.laneC+1.2&&c.z1>=road.laneC-1.2&&c.laneC>=road.mn+2.5&&c.laneC<=road.mx-2.5){
        out.push({ic:c.laneC,road:c});
      }
    }
  }
  out.sort((a,b)=>a.ic-b.ic);
  cache.set(road.id,out);
  return out;
}
var TRAFFIC_TRANSIT_ROUTES={
  ruta_sur:['barrio','ciudad','lomas_oeste','valle_verde','ensanche_sur'],
  fenatracero:['barrio','ciudad','centro_norte','bahia_norte','playa'],
  puerto_union:['puerto','playa','parque_ind_sur','ensanche_sur','barrio']
};
function trafficPickDestination(v){
  if(v.autonomousTrip&&v.autonomousTrip.dest)return v.autonomousTrip.dest;
  if((v.guagua||v.concho)&&typeof TRANSIT_STOPS!=='undefined'&&Array.isArray(TRANSIT_STOPS)&&TRANSIT_STOPS.length){
    const seq=TRAFFIC_TRANSIT_ROUTES[v.union]||TRAFFIC_TRANSIT_ROUTES.ruta_sur;
    if(!Number.isInteger(v.transitStopIdx))v.transitStopIdx=0;
    const stopId=seq[v.transitStopIdx%seq.length];
    const stop=TRANSIT_STOPS.find(s=>s.id===stopId)||TRANSIT_STOPS[0];
    if(stop)return{x:stop.x,z:stop.z,stopId:stop.id};
  }
  if(v.pkGoal)return{x:v.pkGoal.x,z:v.pkGoal.z};
  const roads=trafficWsdRoads().filter(r=>!trafficRoadIsClosed(r.id));
  if(!roads.length)return null;
  const pick=roads[(Math.abs(Math.floor((v.k||1)*13+(tm||0)*3+Math.random()*roads.length)))%roads.length];
  const frac=.2+Math.random()*.6;
  const along=pick.mn+(pick.mx-pick.mn)*frac;
  return pick.ax==='x'?{x:along,z:pick.laneC,roadId:pick.id}:{x:pick.laneC,z:along,roadId:pick.id};
}
function trafficPlanWsdRoute(v,dest){
  if(!dest||typeof WSD==='undefined'||typeof WSD.findRoute!=='function')return null;
  const route=WSD.findRoute({x:v.x,z:v.z},{x:dest.x,z:dest.z},'vehicle');
  if(!route||!route.ok||!Array.isArray(route.path)||route.path.length<2)return null;
  const waypoints=[];
  for(let i=0;i<route.path.length;i++){
    const pt=route.path[i];
    if(!waypoints.length||Math.hypot(pt.x-waypoints[waypoints.length-1].x,pt.z-waypoints[waypoints.length-1].z)>2){
      waypoints.push({x:pt.x,z:pt.z});
    }
  }
  // La ruta comienza en un nodo de la vía que puede quedar detrás del vehículo.
  const [a,b]=waypoints;
  if(b){
    const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
    const along=((v.x-a.x)*dx+(v.z-a.z)*dz)/length;
    const lateral=Math.abs((v.x-a.x)*dz-(v.z-a.z)*dx)/length;
    if(lateral<4&&along>0&&along<length)waypoints.shift();
  }
  return{
    dest:{x:dest.x,z:dest.z,stopId:dest.stopId||''},
    waypoints,index:0,
    roadIds:Array.isArray(route.roadIds)?route.roadIds.slice():[],
    revision:(WSD.topology&&WSD.topology._revision)||0
  };
}
var _trafficRoutesPlannedFrame=0;
function trafficEnsureRoute(v){
  if(typeof WSD==='undefined'||typeof WSD.findRoute!=='function')return null;
  const rev=(WSD.topology&&WSD.topology._revision)||0;
  const route=v.wsdRoute;
  const invalid=!route||route.revision!==rev||route.index>=route.waypoints.length
    ||(Array.isArray(route.roadIds)&&route.roadIds.some(id=>trafficRoadIsClosed(id)));
  if(!invalid){
    while(route.index<route.waypoints.length-1&&Math.hypot(route.waypoints[route.index].x-v.x,route.waypoints[route.index].z-v.z)<6.5){
      route.index++;
    }
    return route;
  }
  if(v._routeRetryAt&&typeof tm==='number'&&tm<v._routeRetryAt)return null;
  if(_trafficRoutesPlannedFrame>=2)return null;
  _trafficRoutesPlannedFrame++;
  const dest=trafficPickDestination(v);
  if(!dest){v.wsdRoute=null;v._routeRetryAt=(typeof tm==='number'?tm:0)+2.5;return null}
  v.wsdRoute=trafficPlanWsdRoute(v,dest);
  if(!v.wsdRoute)v._routeRetryAt=(typeof tm==='number'?tm:0)+2.5;
  else v._routeRetryAt=0;
  return v.wsdRoute;
}
function trafficTurnPlan(v,ic,crossRoad){
  const ax=v.ax==='z'?'x':'z',g=v.pkGoal;
  if(crossRoad){
    if(trafficRoadIsClosed(crossRoad.id))return null;
    const route=v.wsdRoute;
    const wp=route&&route.waypoints&&route.waypoints[Math.min(route.index,route.waypoints.length-1)];
    const curRoad=trafficRoadById(v.roadId)||trafficRoadAt(v.x,v.z,v.ax);
    const curClosed=curRoad&&trafficRoadIsClosed(curRoad.id);
    const nearDeadEnd=(v.dir>0?v.mx-ic:ic-v.mn)<12;
    let wantTurn=false,dir=0;
    if(wp){
      const dCross=Math.abs((ax==='x'?wp.z:wp.x)-ic);
      const alongDelta=(ax==='x'?wp.x:wp.z)-v.laneC;
      if(dCross<8&&Math.abs(alongDelta)>3.5){wantTurn=true;dir=alongDelta>=0?1:-1}
      else if(route.waypoints.length>route.index+1){
        const nxt=route.waypoints[route.index+1];
        const dNxt=Math.abs((ax==='x'?nxt.z:nxt.x)-ic);
        const nxtDelta=(ax==='x'?nxt.x:nxt.z)-v.laneC;
        if(dNxt<8&&Math.abs(nxtDelta)>3.5){wantTurn=true;dir=nxtDelta>=0?1:-1}
      }
    }
    if(!wantTurn&&(curClosed||nearDeadEnd)){
      wantTurn=true;
      const roomPos=crossRoad.mx-v.laneC,roomNeg=v.laneC-crossRoad.mn;
      dir=roomPos>=roomNeg?1:-1;
    }
    if(!wantTurn&&!v.autonomousTrip&&!v.guagua&&!v.concho){
      const direct=g&&g.ax===ax&&Math.abs(g.lane.c-ic)<2;
      const connector=g&&g.ax===v.ax&&Math.abs(g.lane.c-v.laneC)>2;
      if(direct||connector){wantTurn=true;dir=(g[ax]>=v.laneC?1:-1)}
      else if(!route&&Math.random()<.28){wantTurn=true;dir=Math.random()<.5?1:-1}
    }
    if(!wantTurn)return null;
    const margin=Math.max(2,v.len/2+.5);
    const mn=crossRoad.mn+margin,mx=crossRoad.mx-margin;
    let pos=v.laneC+dir*4.6;
    if(pos<mn||pos>mx){
      dir=-dir;pos=v.laneC+dir*4.6;
      if(pos<mn||pos>mx)return null;
    }
    const off=ic+trafficRoadLaneOffset(v,crossRoad,dir,ax);
    const end={ax,dir,laneC:ic,off,pos,mn,mx,roadId:crossRoad.id,x:ax==='x'?pos:off,z:ax==='z'?pos:off};
    return {start:{x:v.x,z:v.z},control:{x:ax==='x'?v.x:off,z:ax==='z'?v.z:off},end,t:0};
  }
  const direct=g&&g.ax===ax&&g.lane.c===ic;
  const connector=g&&g.ax===v.ax&&g.lane.c!==v.laneC;
  if(!direct&&!connector&&Math.random()>(g ? .12 : .32))return null;
  const dir=direct||connector?(g[ax]>=v.laneC?1:-1):(Math.random()<.5?1:-1);
  const off=ic+trafficLaneOffset(v,dir,ax);
  const mn=v.reg?(ax==='z'?-186:-132):(ax==='z'?-110:-36);
  const mx=ax==='z'?(v.reg?114:36):ic===-152?83:ic===-76?85:v.reg?96:100;
  const pos=v.laneC+dir*4.6;
  if(pos<mn||pos>mx)return null;
  const end={ax,dir,laneC:ic,off,pos,mn,mx,x:ax==='x'?pos:off,z:ax==='z'?pos:off};
  return {start:{x:v.x,z:v.z},control:{x:ax==='x'?v.x:off,z:ax==='z'?v.z:off},end,t:0};
}
function trafficUTurnPlan(v,nextDir,nextOff,road){
  const zx=v.ax==='z';
  const pull=Math.min(2.2,Math.max(1.2,(v.mx-v.mn)*.12));
  const apex=nextDir<0?Math.min(v.mx-.2,v.pos+pull):Math.max(v.mn+.2,v.pos-pull);
  const endPos=nextDir<0?Math.max(v.mn+.5,Math.min(v.pos,apex-pull)):Math.min(v.mx-.5,Math.max(v.pos,apex+pull));
  const midOff=Math.abs(nextOff-v.off)<.25?(v.off+(nextDir>0?.85:-.85)):nextOff;
  const start={x:v.x,z:v.z};
  const c1=zx?{x:v.off,z:apex}:{x:apex,z:v.off};
  const c2=zx?{x:midOff,z:apex}:{x:apex,z:midOff};
  const end={
    ax:v.ax,dir:nextDir,laneC:v.laneC,off:nextOff,pos:endPos,
    mn:v.mn,mx:v.mx,roadId:road?road.id:v.roadId||'',
    x:zx?nextOff:endPos,z:zx?endPos:nextOff
  };
  return{start,c1,c2,end,t:0,isUTurn:true};
}
function trafficTurnClear(v,plan,vehicles,people){
  const exit={...v,...plan.end};
  const extraPad=typeof trafficDriverProfile==='function'?trafficDriverProfile(v).baySpacePad*.5:0;
  if(!plan.isUTurn&&trafficClearance(exit,vehicles.filter(q=>q!==v)).gap<2+extraPad)return false;
  // Ceder el paso al tráfico que viene de frente hacia la curva antes de iniciar el giro.
  if(!plan.isUTurn){
    const mid=trafficCurvePose(v,plan,.5);
    for(const q of vehicles){
      if(q===v||q.down||q.st!=='drive'||q.turn)continue;
      const qx=q===riding?pl.x:q.x,qz=q===riding?pl.z:q.z;
      const qzx=q.ax==='z',qdir=q.dir<0?-1:1;
      const along=(qzx?mid.z-qz:mid.x-qx)*qdir;
      const lateral=Math.abs(qzx?mid.x-qx:mid.z-qz);
      if(lateral<2.8&&along>0&&along<14&&((q.v||0)>.5||along<8))return false;
    }
  }
  // Antes de comprometerse, revisar toda la curva y la salida.
  for(let i=1;i<=10;i++){
    const t=i/10,pose=trafficCurvePose(v,plan,t);
    if(!trafficPoseClear(v,pose,vehicles,people,(plan.isUTurn?.18:.35)+extraPad))return false;
  }
  return true;
}
function trafficCurvePose(v,a,b,c,t){
  if(a&&typeof a==='object'&&a.start&&a.end){
    const plan=a,u=b;
    if(plan.c1&&plan.c2){
      const mt=1-u;
      const pt=k=>mt*mt*mt*plan.start[k]+3*mt*mt*u*plan.c1[k]+3*mt*u*u*plan.c2[k]+u*u*u*plan.end[k];
      const tan=k=>3*mt*mt*(plan.c1[k]-plan.start[k])+6*mt*u*(plan.c2[k]-plan.c1[k])+3*u*u*(plan.end[k]-plan.c2[k]);
      const tx=tan('x'),tz=tan('z');
      const trafficYaw=(tx*tx+tz*tz>1e-6)?Math.atan2(tx,tz):(v.trafficYaw||0);
      return{...v,x:pt('x'),z:pt('z'),trafficYaw};
    }
    return trafficCurvePose(v,plan.start,plan.control,plan.end,u);
  }
  const point=k=>(1-t)**2*a[k]+2*t*(1-t)*b[k]+t*t*c[k];
  const trafficYaw=Math.atan2((1-t)*(b.x-a.x)+t*(c.x-b.x),(1-t)*(b.z-a.z)+t*(c.z-b.z));
  return {...v,x:point('x'),z:point('z'),trafficYaw};
}
function trafficTurnStep(v,vehicles,people,dt){
  const turn=v.turn;
  const prof=typeof trafficDriverProfile==='function'?trafficDriverProfile(v):{turnSpeedMult:1,accelMult:1};
  const maxTurnSpd=(turn.isUTurn?2.4:4)*prof.turnSpeedMult;
  const speed=Math.min(maxTurnSpd,(v.v||0)+3*prof.accelMult*dt);
  let tanX=0,tanZ=0;
  if(turn.c1&&turn.c2){
    const u=turn.t,mt=1-u;
    tanX=3*mt*mt*(turn.c1.x-turn.start.x)+6*mt*u*(turn.c2.x-turn.c1.x)+3*u*u*(turn.end.x-turn.c2.x);
    tanZ=3*mt*mt*(turn.c1.z-turn.start.z)+6*mt*u*(turn.c2.z-turn.c1.z)+3*u*u*(turn.end.z-turn.c2.z);
  }else{
    const {start:a,control:b,end:c}=turn;
    tanX=2*((1-turn.t)*(b.x-a.x)+turn.t*(c.x-b.x));
    tanZ=2*((1-turn.t)*(b.z-a.z)+turn.t*(c.z-b.z));
  }
  const t=Math.min(1,turn.t+speed*dt/Math.max(1,Math.hypot(tanX,tanZ)));
  const probe=trafficCurvePose(v,turn,t);
  if(!trafficPoseClear(v,probe,vehicles,people,.14)){
    v.v=0;
    if(turn.t===0){v.turn=null;v.trafficYaw=null;return}
    // Si lleva >=6s atascado al principio del giro, abortar el giro si el carril recto original está despejado.
    if(turn.t<.45&&(v.stallTime||0)>=6){
      const straightProbe={...v,turn:null,trafficYaw:null,x:v.ax==='z'?v.off:v.x,z:v.ax==='z'?v.z:v.off};
      if(trafficPoseClear(v,straightProbe,vehicles,people,.08)){
        v.turn=null;v.trafficYaw=null;v.x=straightProbe.x;v.z=straightProbe.z;
        v.pos=v.ax==='z'?v.z:v.x;v.stallTime=0;v.wait=0;return;
      }
    }
    trafficRecovery(v,dt,false,null);
    return
  }
  turn.t=t;v.x=probe.x;v.z=probe.z;v.trafficYaw=probe.trafficYaw;v.v=speed;v.stallTime=0;
  if(t===1)Object.assign(v,turn.end,{turn:null,trafficYaw:null,wait:0,shoulderPeer:null});
}
function parkVeh(v,pk){
const pb=B.find(b=>b.int&&b.int.id===pk.bId);
pk.occ=v;v.pk=pk;v.st='parked';v.v=0;v.wait=0;v.ax=pk.ax;v.dir=pk.dir;v.x=pk.x;v.z=pk.z;v.parkEnd=tm+48;
const dNow=distAt(v.x,v.z);
v.locked=Math.random()<(dNow==='barrio'?.52:.72);
v.alarm=v.t==='car'&&Math.random()<(dNow==='ciudad'||dNow==='playa'?.5:.18);
v.keysInside=!v.locked&&Math.random()<.3;
v.stolen=0;v.alarmOn=0;v.trunkLooted=0;
const dp0=vehDoorPt(v),p=mkPed(v);p.x=dp0[0];p.z=dp0[1];v.out=p;p.n='Conductor';p.errand=1;
if(v.locked&&Math.hypot(p.x-pl.x,p.z-pl.z)<9)anm(p,'wave',.7);
const errandMap={
  rosa:['Dame un agua y dos plátanos, Rosa.','pay','bag'],
  nuevo:['Vengo por unas compras rápidas.','pay','bag'],
  cafe:['Un café negro para llevar, por favor.','pay','drink'],
  banco:['Necesito retirar efectivo en caja.','phone','bag'],
  botica:['Busco pastillas para el dolor de cabeza.','pay','bag'],
  cantina:['Sirve una fría bien rápida.','drink','drink'],
  pawn:['Vine a revisar una herramienta.','talk','bag'],
  banca:['Apúntame el 27 y el 04, mi amor.','pay','bag']
};
const em=errandMap[pk.bId]||[`Vine a hacer una compra en ${pk.n.split(' ')[0]}.`,'talk','bag'];
const counterPos=pb&&pb.int?[pb.x,pb.z-.45]:pk.door;
p.tg={x:counterPos[0],z:counterPos[1]};
p.cb=()=>{
  anm(p,'talk',3.5);
  if(Math.hypot(p.x-pl.x,p.z-pl.z)<11)shout(p,em[0],2.8);
  const clerk=pb&&pb.int?AM.concat(NP).find(n=>n.vis&&Math.hypot(pp(n)[0]-pb.x,pp(n)[1]-pb.z)<4.5):null;
  if(clerk){anm(clerk,'talk',3.2);if(Math.hypot(p.x-pl.x,p.z-pl.z)<11)shout(clerk,'¡A la orden! Aquí tiene.',2.4)}
  if(pk.bId&&typeof INFRA!=='undefined'&&INFRA.ensure().shops[pk.bId]&&INFRA.ensure().shops[pk.bId].stock){
    const stObj=INFRA.ensure().shops[pk.bId].stock,ks=Object.keys(stObj).filter(k=>stObj[k]>0);
    if(ks.length)stObj[ks[v.k%ks.length]]--;
  }
  p.waitUntil=tm+4.0;
  p.cb=()=>{
    anm(p,em[1],2.6);
    if(clerk)anm(clerk,'handshake',2.2);
    p.waitUntil=tm+2.8;
    p.cb=()=>{
      anm(p,em[2]==='drink'?'drink':'carry',12);
      const retDoor=vehDoorPt(v);
      p.tg={x:retDoor[0],z:retDoor[1]};
      p.cb=()=>{
        if(v.stolen){shout(p,'¡ME ROBARON EL CARRO! ¡POLICÍA!',3.5);addCrime(2,'Robo de vehículo denunciado',90,true);p.waitUntil=tm+3;p.cb=()=>{p.gone=1};return}
        v.locked=false;anm(p,'wave',1.0);
        p.waitUntil=tm+1.1;
        p.cb=()=>{p.gone=1;v.out=0;if(v.pk===pk)v.parkEnd=tm};
      };
    };
  };
}}
function vehicleCollisionBoxes(v,x=v.x,z=v.z,pad=0){const L=v.len||(v.t==='moto'?1.9:v.t==='bici'?1.8:v.t==='truck'?6:v.t==='bus'?7:3.8),W=v.wd||(v.t==='moto'?.6:v.t==='bici'?.8:v.t==='truck'?2.1:v.t==='bus'?2.3:1.7),model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`vehicle:${v.bodyModel||v.t}`],custom=model&&typeof window.ISLA_MODEL_COLLISION_RECTS==='function'?window.ISLA_MODEL_COLLISION_RECTS(`vehicle:${v.bodyModel||v.t}`,{x,z},{x:W,y:model.bounds.y,z:L},{ax:v.ax,dir:v.dir}):null;if(Number.isFinite(v.trafficYaw)){
  const a=Math.abs(Math.sin(v.trafficYaw)),b=Math.abs(Math.cos(v.trafficYaw));
  const hx=(a*L+b*W)/2+pad,hz=(b*L+a*W)/2+pad;
  return [{x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz}]
}
if(custom)return custom.map(box=>({x0:box.x0-pad,z0:box.z0-pad,x1:box.x1+pad,z1:box.z1+pad}));const zx=v.ax==='z',hx=(zx?W:L)/2+pad,hz=(zx?L:W)/2+pad;return[{x0:x-hx,z0:z-hz,x1:x+hx,z1:z+hz}]}
// The same vehicle is queried by traffic and many pedestrians in one tick.
function vehicleFootprint(v,x=v.x,z=v.z,pad=0){
  const cache=vehicleFootprint.cache||(vehicleFootprint.cache=new WeakMap());
  const model=window.ISLA_MODEL_DATA?.models?.[`vehicle:${v.bodyModel||v.t}`];
  let entry=cache.get(v);
  const time=typeof tm==='number'?tm:undefined;
  if(!entry||entry.time!==time||entry.model!==model||entry.type!==v.t||
      entry.ax!==v.ax||entry.dir!==v.dir||entry.yaw!==v.trafficYaw||entry.len!==v.len||entry.wd!==v.wd||
      entry.x!==x||entry.z!==z){
    const boxes=vehicleCollisionBoxes(v,x,z,0);
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
    for(const b of boxes){
      x0=Math.min(x0,b.x0);z0=Math.min(z0,b.z0);
      x1=Math.max(x1,b.x1);z1=Math.max(z1,b.z1);
    }
    entry={time,model,type:v.t,ax:v.ax,dir:v.dir,yaw:v.trafficYaw,len:v.len,wd:v.wd,x,z,
      box:{x0,z0,x1,z1,hx:(x1-x0)/2,hz:(z1-z0)/2}};
    cache.set(v,entry);
  }
  const b=entry.box;
  if(!pad)return b;
  return {x0:b.x0-pad,z0:b.z0-pad,x1:b.x1+pad,z1:b.z1+pad,hx:b.hx+pad,hz:b.hz+pad};
}
function vehiclesOverlapAt(a,ax,az,b,bx=b.x,bz=b.z,pad=.08){const A=vehicleCollisionBoxes(a,ax,az,pad/2),B=vehicleCollisionBoxes(b,bx,bz,pad/2);return A.some(aa=>B.some(bb=>aa.x0<bb.x1&&aa.x1>bb.x0&&aa.z0<bb.z1&&aa.z1>bb.z0))}
function vehicleObbLaneGap(v,q,qx,qz,pad=.15){
  const A=vehicleFootprint(v),zx=v.ax==='z',dir=v.dir<0?-1:1;
  const vHalfAlong=zx?A.hz:A.hx,vHalfAcross=(zx?A.hx:A.hz)+pad;
  const L=q.len||(q.t==='moto'?1.9:q.t==='bici'?1.8:q.t==='truck'?6:q.t==='bus'?7:3.8);
  const W=q.wd||(q.t==='moto'?.6:q.t==='bici'?.8:q.t==='truck'?2.1:q.t==='bus'?2.3:1.7);
  const hL=L/2,hW=W/2,yaw=q.trafficYaw;
  const fx=Math.sin(yaw),fz=Math.cos(yaw),rx=fz,rz=-fx;
  let poly=[
    [qx+fx*hL+rx*hW,qz+fz*hL+rz*hW],
    [qx+fx*hL-rx*hW,qz+fz*hL-rz*hW],
    [qx-fx*hL-rx*hW,qz-fz*hL-rz*hW],
    [qx-fx*hL+rx*hW,qz-fz*hL+rz*hW]
  ].map(([px,pz])=>[(zx?pz-v.z:px-v.x)*dir,zx?px-v.x:pz-v.z]);
  const clip=(pts,keep,limit)=>{
    if(!pts.length)return pts;
    const out=[];
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length],ia=keep(a[1]),ib=keep(b[1]);
      if(ia)out.push(a);
      if(ia!==ib){
        const t=(limit-a[1])/((b[1]-a[1])||1e-9);
        out.push([a[0]+(b[0]-a[0])*t,limit]);
      }
    }
    return out;
  };
  poly=clip(poly,c=>c>=-vHalfAcross,-vHalfAcross);
  poly=clip(poly,c=>c<=vHalfAcross,vHalfAcross);
  if(!poly.length)return null;
  let minAlong=Infinity,maxAlong=-Infinity;
  for(const [al] of poly){if(al<minAlong)minAlong=al;if(al>maxAlong)maxAlong=al}
  if(maxAlong<-vHalfAlong)return null;
  if(minAlong<vHalfAlong&&maxAlong<=vHalfAlong)return null;
  return Math.max(0,minAlong-vHalfAlong);
}
function vehicleBlocksAhead(v,q,lookAhead,qx=q.x,qz=q.z){
  if(Number.isFinite(q.trafficYaw)){
    const gap=vehicleObbLaneGap(v,q,qx,qz,.12);
    return gap!==null&&gap<lookAhead;
  }
  const A=vehicleFootprint(v),B=vehicleFootprint(q,qx,qz),zx=v.ax==='z',dir=v.dir<0?-1:1,along=(zx?qz-v.z:qx-v.x)*dir,lateral=Math.abs(zx?qx-v.x:qz-v.z),vAlong=zx?A.hz:A.hx,vAcross=zx?A.hx:A.hz,qAlong=zx?B.hz:B.hx,qAcross=zx?B.hx:B.hz;return lateral<vAcross+qAcross+.12&&along>-(vAlong+qAlong)&&along<vAlong+qAlong+lookAhead
}
function trafficClearance(v,vehicles){let best=Infinity,leader=null;const A=vehicleFootprint(v),zx=v.ax==='z',dir=v.dir<0?-1:1;
  for(const q of vehicles){if(q===v||q.down)continue;const qx=q===riding?pl.x:q.x,qz=q===riding?pl.z:q.z;
    if(Math.abs(qx-v.x)>32||Math.abs(qz-v.z)>32)continue;
    if(Number.isFinite(q.trafficYaw)){
      const gap=vehicleObbLaneGap(v,q,qx,qz,.15);
      if(gap!==null&&gap<best){best=gap;leader=q}
      continue;
    }
    const B=vehicleFootprint(q,qx,qz),lateral=Math.abs(zx?qx-v.x:qz-v.z),width=(zx?A.hx+B.hx:A.hz+B.hz)+.15;
    const merging=q.bayMove?.leaving&&q.ax===v.ax&&q.dir===v.dir&&q.laneC===v.laneC;
    if(!merging&&lateral>=width)continue;const along=(zx?qz-v.z:qx-v.x)*dir;
    if(along<0)continue;const gap=along-(zx?A.hz+B.hz:A.hx+B.hx);
    if(gap<best){best=gap;leader=q}
  }
  return{gap:best,leader};
}
function trafficSignalStopGap(v,intersection){return(intersection-v.pos)*v.dir-v.len/2-4.55}
function trafficShoulderStep(v,vehicles,people,dt){
  const zx=v.ax==='z',peer=v.shoulderPeer;
  if(peer===v&&!(v.hold>0))v.shoulderPeer=null;
  if(peer){const ahead=((zx?peer.z-v.z:peer.x-v.x)*v.dir);if(peer.towed||(peer.st==='parked'&&ahead<-(v.len+peer.len)/2-1)||ahead<-(v.len+peer.len)/2-2)v.shoulderPeer=null}
  if(!v.shoulderPeer){
    if(v.hold>0){v.shoulderPeer=v}
    else if(v.wait>1.2){
      const near=trafficClearance(v,vehicles);
      if(near.leader&&near.gap<8){
        const isBigOpposite=near.leader.ax===v.ax&&near.leader.st==='drive'&&near.leader.dir!==v.dir&&near.gap<7;
        const isStalledObstacle=near.leader.hold>0||near.leader.st==='parked'||(near.leader.stallTime||0)>3||(near.leader.v||0)<.15&&v.wait>3.2;
        if(isBigOpposite||isStalledObstacle)v.shoulderPeer=near.leader;
      }
    }
  }
  const laneOff=typeof trafficRoadLaneOffset==='function'&&typeof trafficRoadById==='function'
    ?trafficRoadLaneOffset(v,trafficRoadById(v.roadId)):trafficLaneOffset(v);
  const baseOff=Math.abs(laneOff);
  const side=Math.sign(laneOff)||(zx?-v.dir:v.dir);
  const passOff=v.shoulderPeer?(baseOff>0?Math.min(3.05-v.wd/2,baseOff+.85):Math.min(1.35,v.wd/2+.2)):baseOff;
  const bias=v.shoulderPeer||!v.k||baseOff===0?0:Math.min(.16,Math.max(0,baseOff-v.wd/2-.25))*Math.sin(v.pos*.095+v.k*2.4);
  // Si ambos vienen de frente por el mismo lado, cada uno toma su derecha.
  const other=v.shoulderPeer;
  const sameSideHeadOn=other&&other.ax===v.ax&&other.dir!==v.dir&&
    (other.off-v.laneC)*(v.off-v.laneC)>=0;
  const shoulder=other&&!sameSideHeadOn&&v.off!==v.laneC?Math.sign(v.off-v.laneC):side;
  const target=v.laneC+shoulder*(passOff+bias);
  if(Math.abs(target-v.off)<.01)return;
  const next=v.off+Math.sign(target-v.off)*Math.min(Math.abs(target-v.off),dt*.9);
  const x=zx?next:v.pos,z=zx?v.pos:next,probe={...v,off:next,x,z};
  if(typeof pedestrianZoneAt==='function'&&pedestrianZoneAt(x,z))return;
  if(typeof vehicleHitsBuilding==='function'&&vehicleHitsBuilding(probe,x,z,.22))return;
  if(vehicles.some(q=>q!==v&&!q.down&&vehiclesOverlapAt(probe,x,z,q,q===riding?pl.x:q.x,q===riding?pl.z:q.z,.05)))return;
  const box=vehicleFootprint(probe,x,z,.35);
  if(people.some(q=>q&&!q.gone&&q!==v&&q.x>box.x0&&q.x<box.x1&&q.z>box.z0&&q.z<box.z1))return;
  v.off=next;if(zx)v.x=next;else v.z=next;
}
function recoverVehicleOverlap(v,q,qx=q.x,qz=q.z){if(!vehiclesOverlapAt(v,v.x,v.z,q,qx,qz,.04))return false;const zx=v.ax==='z',dir=v.dir<0?-1:1,A=vehicleFootprint(v),B=vehicleFootprint(q,qx,qz),vPos=zx?v.z:v.x,qPos=zx?qz:qx,half=(zx?A.hz:A.hx)+(zx?B.hz:B.hx)+.08,along=(qPos-vPos)*dir;v.pos=along>=0?qPos-dir*half:qPos+dir*half;if(zx){v.z=v.pos;v.x=v.off}else{v.x=v.pos;v.z=v.off}v.v=0;return true}
function resolveVehicleOverlaps(v,vehicles){for(let pass=0;pass<3;pass++){let moved=false;for(const q of vehicles){if(q===v||q.down)continue;const qx=q===riding?pl.x:q.x,qz=q===riding?pl.z:q.z;if(recoverVehicleOverlap(v,q,qx,qz)){moved=true;break}}if(!moved)break}}
function trafficRecovery(v,dt,stoppedAtSignal,leader){
  if(stoppedAtSignal||v.v>.25){v.stallTime=0;return false}
  v.stallTime=(v.stallTime||0)+dt;
  // Una cola normal espera al vehículo de delante; una cola inmóvil también
  // necesita recuperarse si su primer vehículo no consigue avanzar.
  const stallLimit=v.turn?12:18;
  if(leader&&!leader.towed&&leader.st!=='parked'&&(leader.stallTime||0)<stallLimit)return false;
  if(v.stallTime<stallLimit)return false;
  if(v.persistent||v.driverNpc||v.guagua||v.concho||v.autonomousTrip){
    v.stallTime=0;v.wait=0;v.hold=0;v.wsdRoute=null;v.shoulderPeer=null;
    if(v.turn){v.turn=null;v.trafficYaw=null}
    return false;
  }
  v.towed=1;
  news(`Una grúa municipal retiró un ${v.t==='bus'?'autobús':v.t==='truck'?'camión':'vehículo'} inmóvil para despejar el tránsito.`);
  return true;
}
let _slowTickAcc=0;
const _slowSlotAcc=[0,0,0,0];
let _slowSlotNext=0;
function trafficInIntersection(v,pad=10.5){
  if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.z))return false;
  const half=Math.max(2,(v.len||3.8)/2)+pad*.55;
  if(typeof ICS!=='undefined'&&Array.isArray(ICS)){
    for(const q of ICS){
      if(Math.abs(v.x-q[0])<half&&Math.abs(v.z-q[1])<half)return true;
    }
  }
  const curRoad=typeof trafficRoadById==='function'?(trafficRoadById(v.roadId)||trafficRoadAt(v.x,v.z,v.ax)):null;
  if(curRoad&&typeof trafficCrossingsForRoad==='function'){
    const zx=v.ax==='z';
    const pos=zx?v.z:v.x;
    for(const c of trafficCrossingsForRoad(curRoad)){
      if(Math.abs(pos-c.ic)<half)return true;
    }
  }
  return false;
}
function trf(dt){evn(dt);life(dt);cqcTick(dt);if(typeof PHYS!=='undefined')PHYS.tick(dt);if(typeof DOMINICAN_LIFE!=='undefined')DOMINICAN_LIFE.tick(dt);if(typeof CARIB!=='undefined')CARIB.tick(dt);if(typeof NPC_TRANSIT!=='undefined')NPC_TRANSIT.tick(dt);if(typeof ANIMALIA!=='undefined')ANIMALIA.tick(dt);if(typeof MP_LOCAL!=='undefined')MP_LOCAL.tick(dt);if(typeof HOME_LIFE!=='undefined')HOME_LIFE.tick(dt);
for(let i=0;i<4;i++)_slowSlotAcc[i]+=dt;
_slowTickAcc+=dt;
if(_slowTickAcc>=.0625){
  _slowTickAcc=0;
  const slot=_slowSlotNext;
  _slowSlotNext=(_slowSlotNext+1)&3;
  if(_slowSlotAcc[slot]>=.25){
    const sdt=_slowSlotAcc[slot];
    _slowSlotAcc[slot]=0;
    if(slot===0){
      if(typeof EXP_LIFE!=='undefined')EXP_LIFE.tick(sdt);
      if(typeof INFRA!=='undefined')INFRA.tick(sdt);
      if(typeof OBJ3D!=='undefined')OBJ3D.tick(sdt);
    }else if(slot===1){
      if(typeof NPC_MIND!=='undefined')NPC_MIND.tick(sdt);
      if(typeof NPC_SPATIAL_MOBILITY!=='undefined')NPC_SPATIAL_MOBILITY.tick(sdt);
      if(typeof NPC_SOCIAL!=='undefined')NPC_SOCIAL.tick(sdt);
    }else if(slot===2){
      if(typeof NPC_SERVICES!=='undefined')NPC_SERVICES.tick(sdt);
      if(typeof NPC_STREET_FOOD!=='undefined')NPC_STREET_FOOD.tick(sdt);
      if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.tick(sdt);
    }else{
      if(typeof NARRATIVE_DIRECTOR!=='undefined')NARRATIVE_DIRECTOR.tick(sdt);
      if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.tick(sdt);
      if(typeof PATRIMONIO!=='undefined')PATRIMONIO.tick(sdt);
      HMN=HUM();
    }
  }
}else if(!HMN.length){HMN=HUM()}
tev-=dt;pedTick(dt);if(tev<0){tev=75+Math.random()*65;const c=TR.filter(v=>v.t!=='moto'&&v.t!=='bici'&&v.st==='drive'&&!v.turn&&!v.hold&&!trafficInIntersection(v,12)&&!TR.some(q=>q!==v&&q.hold>0&&Math.hypot(q.x-v.x,q.z-v.z)<28)&&(typeof WORLD_ACTIVITY==='undefined'||WORLD_ACTIVITY.tierFor(v)==='full')),v=c[Math.random()*c.length|0];if(v){v.hold=6+Math.random()*6;v.say='¡Se dañó el carro!'}}
if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.measure('simulation.traffic',()=>advanceCityTraffic(dt));else advanceCityTraffic(dt)}
function trafficSimTier(v){
  if(typeof pl==='undefined'||!pl)return 'full';
  const dx=Math.abs(v.x-pl.x),dz=Math.abs(v.z-pl.z);
  const d=Math.max(dx,dz);
  if(d<=55)return 'full';
  if(d<=120)return 'medium';
  return 'far';
}
function trafficAlignToWsdRoad(v,road,dirHint){
  if(!road)return;
  v.roadId=road.id;v.ax=road.ax;v.laneC=road.laneC;
  const margin=Math.max(2,(v.len||3.8)/2+.5);
  v.mn=road.mn+margin;v.mx=road.mx-margin;
  if(dirHint===1||dirHint===-1)v.dir=dirHint;
  const off=road.laneC+trafficRoadLaneOffset(v,road,v.dir,v.ax);
  v.off=off;
  if(road.ax==='z'){v.x=off;v.pos=clamp(v.z,v.mn,v.mx);v.z=v.pos}
  else{v.z=off;v.pos=clamp(v.x,v.mn,v.mx);v.x=v.pos}
}
function trafficAdvanceMacro(v,stepDt){
  // Simulación simplificada P2 para vehículos lejanos (>120m): avanza sobre ruta WSD
  // preservando destinos, tiempos de viaje, paradas de guagua y viajes autónomos sin O(N^2).
  if(v.transitStopHold>0){
    v.transitStopHold=Math.max(0,v.transitStopHold-stepDt);
    v.v=0;v.stallTime=0;
    if(v.transitStopHold<=0){
      v.atStopId='';
      v.transitStopIdx=((v.transitStopIdx||0)+1);
      v.wsdRoute=null;
    }
    return;
  }
  if(v.hold>0){v.hold=Math.max(0,v.hold-stepDt);v.v=0;return}
  v.turn=null;v.trafficYaw=null;v.overtake=null;v.motoManeuver=null;
  const route=trafficEnsureRoute(v);
  const profile=trafficDriverProfile(v);
  const rainFactor=Math.max(0,Math.min(1,typeof RAIN==='number'?RAIN:0));
  const macroSpeed=Math.min(6.2,(v.sp||7)*profile.speedMult*(1-rainFactor*.22*profile.rainCaution)*.78);
  v.v=macroSpeed;
  if(route&&Array.isArray(route.waypoints)&&route.waypoints.length){
    let remain=Math.min(1.25,macroSpeed*stepDt);
    while(remain>0.01&&route.index<route.waypoints.length){
      const wp=route.waypoints[route.index];
      // Los nodos WSD describen el eje de la calle. Seguir el carril derecho.
      const road=trafficRoadById(v.roadId)||trafficRoadAt(v.x,v.z,v.ax);
      let tx=wp.x,tz=wp.z;
      if(road&&road.ax===v.ax&&Math.abs((v.ax==='z'?tx:tz)-road.laneC)<.5){
        const dir=wp[v.ax]>=v[v.ax]?1:-1;
        const off=road.laneC+trafficRoadLaneOffset(v,road,dir,v.ax);
        if(v.ax==='z')tx=off;else tz=off;
      }
      const dx=tx-v.x,dz=tz-v.z,dist=Math.hypot(dx,dz);
      if(dist<=remain){
        v.x=tx;v.z=tz;remain-=dist;route.index++;
      }else{
        const ratio=remain/dist;
        v.x+=dx*ratio;v.z+=dz*ratio;
        const ax=Math.abs(dx)>=Math.abs(dz)?'x':'z';
        v.ax=ax;v.dir=(ax==='x'?dx:dz)>=0?1:-1;
        remain=0;
      }
    }
    const rd=trafficRoadAt(v.x,v.z,v.ax);
    if(rd){
      v.roadId=rd.id;v.ax=rd.ax;v.laneC=rd.laneC;
      const margin=Math.max(2,(v.len||3.8)/2+.5);
      v.mn=rd.mn+margin;v.mx=rd.mx-margin;
    }
    v.pos=v.ax==='z'?v.z:v.x;v.off=v.ax==='z'?v.x:v.z;
    if((v.guagua||v.concho)&&route.dest&&route.dest.stopId){
      if(Math.hypot(v.x-route.dest.x,v.z-route.dest.z)<=10.5){
        v.atStopId=route.dest.stopId;v.transitStopHold=3.0;v.v=0;return;
      }
    }
    if(route.index>=route.waypoints.length&&!v.autonomousTrip){
      v.wsdRoute=null;
    }
    return;
  }
  // Respaldo simple sobre el corredor actual si no hay ruta WSD (sin salto lateral)
  const step=Math.min(1.25,macroSpeed*stepDt);
  const nextPos=v.pos+v.dir*step;
  if(nextPos>=v.mx){v.pos=v.mx;v.dir=-1}
  else if(nextPos<=v.mn){v.pos=v.mn;v.dir=1}
  else v.pos=nextPos;
  const targetOff=v.laneC+trafficLaneOffset(v,v.dir,v.ax);
  if(Math.abs(targetOff-v.off)>.02){
    v.off+=Math.sign(targetOff-v.off)*Math.min(Math.abs(targetOff-v.off),Math.min(.6,stepDt*2.4));
  }
  if(v.ax==='z'){v.x=v.off;v.z=v.pos}else{v.z=v.off;v.x=v.pos}
}
function trafficMotoRdStep(v,curRoad,clearance,vehicles,people,dt,profile){
  // Conducción dominicana de motores (RD):
  // 1) Filtrado por cualquier hueco entre carriles o por el borde en tapones/tráfico lento.
  // 2) Subida breve al contén/acera para motoristas impacientes/rápidos/locos cuando la calle
  //    está trancada y la acera está libre de edificios y peatones (nunca prudentes/novatos).
  if(v.overtake||v.t!=='moto'&&v.t!=='bici')return false;
  if(v.turn||v.bayMove||v.yieldingToEmergency)return false;
  const zx=v.ax==='z',dir=v.dir<0?-1:1;
  const homeOff=v.laneC+trafficRoadLaneOffset(v,curRoad,v.dir,v.ax);
  const side=Math.sign(homeOff-v.laneC)||(zx?-dir:dir);
  const roadHalf=curRoad?curRoad.width/2:3.6;

  if(v.motoManeuver){
    const m=v.motoManeuver;
    m.elapsed=(m.elapsed||0)+dt;
    const l=m.leader;
    const lAlong=l?(zx?l.z:l.x):v.pos-dir*15;
    const clearedLeader=!l||l.towed||((v.pos-lAlong)*dir>(v.len+(l.len||3.8))/2+1.2);
    // Si hay un peatón delante en la acera durante sidewalk_bypass, abortar de inmediato a la calle
    let pedHazard=false;
    if(m.kind==='sidewalk_bypass'){
      for(const p of people){
        if(!p||p.gone||p===v)continue;
        const along=(zx?p.z-v.z:p.x-v.x)*dir;
        const lat=Math.abs(zx?p.x-v.x:p.z-v.z);
        if(along>-1&&along<7&&lat<1.5){pedHazard=true;break}
      }
      if(pedHazard&&!m.warned&&typeof shout==='function'&&Math.hypot(v.x-pl.x,v.z-pl.z)<14){
        m.warned=true;shout(v,'¡Permiso, permiso, que hay tapón!',1.8);
      }
    }
    if(m.phase==='enter'){
      if(pedHazard||clearedLeader){m.phase='return'}
      else{
        const delta=m.targetOff-v.off;
        const step=Math.sign(delta)*Math.min(Math.abs(delta),dt*3.4);
        const nextOff=v.off+step;
        const probe=zx?{...v,off:nextOff,x:nextOff,z:v.pos}:{...v,off:nextOff,x:v.pos,z:nextOff};
        const hitBld=vehicleHitsBuilding(probe,probe.x,probe.z,.25);
        if(!hitBld&&trafficPoseClear(v,probe,vehicles,people,.08)){
          v.off=nextOff;if(zx)v.x=nextOff;else v.z=nextOff;
        }else{
          m.phase='return';
        }
        if(Math.abs(v.off-m.targetOff)<.08)m.phase='filter';
      }
    }else if(m.phase==='filter'){
      let bldAhead=false;
      for(const dAhead of [1.2,3.2,5.5]){
        const axPos=v.pos+dir*dAhead;
        const px=zx?v.off:axPos,pz=zx?axPos:v.off;
        if(vehicleHitsBuilding({...v,x:px,z:pz},px,pz,.28)){bldAhead=true;break}
      }
      if(clearedLeader||pedHazard||bldAhead||m.elapsed>5.5)m.phase='return';
    }else if(m.phase==='return'){
      const delta=homeOff-v.off;
      const step=Math.sign(delta)*Math.min(Math.abs(delta),dt*3.2);
      const nextOff=v.off+step;
      const probe=zx?{...v,off:nextOff,x:nextOff,z:v.pos}:{...v,off:nextOff,x:v.pos,z:nextOff};
      if(trafficPoseClear(v,probe,vehicles,people,.05)){
        v.off=nextOff;if(zx)v.x=nextOff;else v.z=nextOff;
      }
      if(Math.abs(v.off-homeOff)<.06){
        v.off=homeOff;if(zx)v.x=homeOff;else v.z=homeOff;
        v.motoManeuver=null;
      }
    }
    return !!v.motoManeuver;
  }

  const leader=clearance&&clearance.leader;
  if(!leader||clearance.gap>6.5)return false;
  const slowOrStopped=leader.hold>0||leader.st==='parked'||(leader.v||0)<2.2||v.wait>.45;
  if(!slowOrStopped)return false;

  // Candidatos de huecos RD:
  // 1) Filtrado central entre los dos carriles (laneC + side*0.35)
  // 2) Filtrado pegado al borde derecho del carril (laneC + side*(roadHalf - 0.55))
  // 3) Subida a la acera/contén (laneC + side*(roadHalf + 0.95)) solo para impaciente/rapido/loco
  const canUseSidewalk=!!(v.loco||profile.style==='impaciente'||profile.style==='rapido')&&v.t==='moto';
  const candidates=[
    {kind:'lane_split',off:v.laneC+side*.35},
    {kind:'curb_gap',off:v.laneC+side*Math.max(1.2,roadHalf-.5)}
  ];
  if(canUseSidewalk&&(v.wait>.7||leader.v<.5||leader.hold>0)){
    candidates.push({kind:'sidewalk_bypass',off:v.laneC+side*(roadHalf+.95)});
  }
  for(const cand of candidates){
    if(Math.abs(cand.off-v.off)<.35)continue;
    let clear=true;
    for(const alongDelta of [0,2.5,5.5]){
      const testAlong=v.pos+dir*alongDelta;
      const px=zx?cand.off:testAlong,pz=zx?testAlong:cand.off;
      const probe={...v,off:cand.off,x:px,z:pz};
      if(vehicleHitsBuilding(probe,px,pz,.32)){clear=false;break}
      if(!trafficPoseClear(v,probe,vehicles,people,cand.kind==='sidewalk_bypass'?.45:.08)){clear=false;break}
    }
    if(clear){
      v.motoManeuver={kind:cand.kind,phase:'enter',leader,targetOff:cand.off,homeOff,elapsed:0,warned:false};
      return true;
    }
  }
  return false;
}
function trafficMotoCanRunRed(v,ix,iz,vehicles,roadUsers,profile){
  // Quien ya invadió el carril contrario debe despejarlo si el cruce está libre.
  const opposite=v.overtake&&(v.off-v.laneC)*(v.overtake.homeOff-v.laneC)<0;
  if(!opposite&&(v.t!=='moto'||!v.loco&&profile.style!=='impaciente'&&profile.style!=='rapido'))return false;
  // Si hay una patrulla cerca, respetan el semáforo
  if(!opposite&&vehicles.some(q=>q&&q.cop&&Math.hypot(q.x-ix,q.z-iz)<26))return false;
  // Solo si el cruce está completamente libre de vehículos transversales y peatones
  if(vehicles.some(q=>q!==v&&!q.down&&q.st!=='parked'&&q.ax!==v.ax&&Math.hypot(q.x-ix,q.z-iz)<14))return false;
  if(roadUsers.some(p=>p&&!p.gone&&Math.hypot(p.x-ix,p.z-iz)<7))return false;
  return true;
}
// Comprobar el avance lejano antes de confirmar la posición y el índice de ruta.
function trafficSafeMacro(v,dt,vehicles){
  if(v.turn||v.bayMove||v.overtake||v.motoManeuver||v.macroBlocked>0){
    v.macroBlocked=Math.max(0,(v.macroBlocked||0)-dt);
    return false;
  }
  const probe={...v,wsdRoute:v.wsdRoute&&{...v.wsdRoute}};
  trafficAdvanceMacro(probe,dt);
  const near=vehicles.filter(q=>q!==v&&!q.down&&!q.towed&&Math.abs((q===riding?pl.x:q.x)-v.x)<14&&Math.abs((q===riding?pl.z:q.z)-v.z)<14);
  const steps=near.length?Math.max(1,Math.ceil(Math.hypot(probe.x-v.x,probe.z-v.z)/.4)):0;
  for(let i=1;i<=steps;i++){
    const pose={...probe,x:v.x+(probe.x-v.x)*i/steps,z:v.z+(probe.z-v.z)*i/steps};
    if(!trafficPoseClear(v,pose,near,[],.28)){
      v.macroBlocked=2;
      return false;
    }
  }
  Object.assign(v,probe);
  return true;
}
function trafficCrossBusy(v,ix,iz,gap,vehicles){
  return vehicles.some(q=>{
    if(q===v||q.towed||q.down||q.st==='parked'||(q.ax===v.ax&&!q.turn))return false;
    const dx=ix-q.x,dz=iz-q.z;
    if(Math.abs(dx)>17||Math.abs(dz)>17)return false;
    const along=q.ax==='z'?dz:dx,side=q.ax==='z'?dx:dz;
    if(Math.abs(side)>4.55+(q.wd||2)/2)return false;
    const otherGap=Math.abs(along)-(q.len||3.8)/2-4.55;
    // Una vez dentro, conservar el paso hasta que salga la cola.
    if(otherGap<0||q.turn&&Math.abs(along)<6)return true;
    if(along*q.dir<=0||otherGap>3||gap>3||!(q.v>.3))return false;
    return otherGap<gap-.1||(Math.abs(otherGap-gap)<=.1&&q.ax==='z');
  });
}
function advanceCityTraffic(dt){
_trafficRoutesPlannedFrame=0;
const rdObstacles=typeof DOMINICAN_LIFE!=='undefined'&&typeof DOMINICAN_LIFE.getTrafficObstacles==='function'?DOMINICAN_LIFE.getTrafficObstacles():[];
const trafficVehicles=TR.concat(VH,rdObstacles);
const roadUsers=(upFloor||riding?[]:[pl]).concat(HMN,PD);
const lodStats={full:0,medium:0,far:0,total:TR.length};
for(const v of TR){
  if(v.garbageState){v.v=0;continue}
  if(v.st==='parked'){v.v=0;if(tm>v.parkEnd)departPk(v,trafficVehicles,roadUsers);continue}
  const simTier=trafficSimTier(v);
  lodStats[simTier]++;
  v.simTier=simTier;
  v.driveElapsed=(v.driveElapsed||0)+dt;
  if(simTier==='far'){
    if(v.driveElapsed<.2)continue;
    const macroDt=Math.min(v.driveElapsed,.22);
    if(trafficSafeMacro(v,macroDt,trafficVehicles)){
      v.driveElapsed=Math.max(0,v.driveElapsed-macroDt);
      continue;
    }
  }
  if(simTier==='medium'&&v.driveElapsed<.1)continue;
  const stepDt=Math.min(v.driveElapsed,simTier==='far'?.2:simTier==='medium'?.15:.1);
  v.driveElapsed=Math.max(0,v.driveElapsed-stepDt);
  const nearRoadUsers=simTier==='full'?roadUsers:[];
  if(v.bayMove){trafficBayStep(v,v.bayMove.pk,v.bayMove.leaving,trafficVehicles,roadUsers,stepDt);continue}
  if(v.turn){trafficTurnStep(v,trafficVehicles,roadUsers,stepDt);continue}
  const curRoad=trafficRoadById(v.roadId)||trafficRoadAt(v.x,v.z,v.ax);
  if(curRoad){
    v.roadId=curRoad.id;
    const roadMargin=Math.max(2,v.len/2+.5);
    if(curRoad.ax===v.ax){
      v.mn=Math.max(curRoad.mn+roadMargin,Math.min(v.mn,curRoad.mn+roadMargin));
      v.mx=Math.min(curRoad.mx-roadMargin,Math.max(v.mx,curRoad.mx-roadMargin));
    }
  }
  if(v.transitStopHold>0){
    v.transitStopHold=Math.max(0,v.transitStopHold-stepDt);
    v.v=0;v.stallTime=0;
    if(v.transitStopHold<=0){
      v.atStopId='';
      v.transitStopIdx=((v.transitStopIdx||0)+1);
      v.wsdRoute=null;
    }
    continue;
  }
  trafficEnsureRoute(v);
  if((v.guagua||v.concho)&&v.wsdRoute&&v.wsdRoute.dest&&v.wsdRoute.dest.stopId){
    const sd=Math.hypot(v.x-v.wsdRoute.dest.x,v.z-v.wsdRoute.dest.z);
    if(sd<=10.5){
      v.atStopId=v.wsdRoute.dest.stopId;
      v.transitStopHold=3.0;
      v.v=0;v.stallTime=0;
      continue;
    }
  }
  if(!v.autonomousTrip&&!v.guagua&&!v.concho&&(v.pkGoal?.occ||(!v.pkGoal&&v.parkCd&&tm>v.parkCd)))v.pkGoal=pickPk(v);
  const zx=v.ax==='z',lat=v.wd/2+.25;
  const profile=trafficDriverProfile(v);
  const yieldingEmergency=trafficEmergencyYield(v,curRoad,trafficVehicles,nearRoadUsers,stepDt);
  let clearance=trafficClearance(v,trafficVehicles);
  const motoRdActive=trafficMotoRdStep(v,curRoad,clearance,trafficVehicles,nearRoadUsers,stepDt,profile);
  const overtaking=!motoRdActive&&trafficOvertakeStep(v,curRoad,clearance,trafficVehicles,nearRoadUsers,stepDt,profile);
  if(overtaking){
    if(trafficBackOut(v,trafficVehicles,roadUsers,stepDt))continue;
    clearance=trafficClearance(v,trafficVehicles);
  }
  if(!yieldingEmergency&&!overtaking&&!motoRdActive)trafficShoulderStep(v,trafficVehicles,nearRoadUsers,stepDt);
  let blk=v.hold>0||!!v.overtake?.reversing,atRed=false,signalGap=Infinity;if(blk)v.hold=Math.max(0,v.hold-stepDt);
  if(yieldingEmergency||overtaking||motoRdActive||v.shoulderPeer)clearance=trafficClearance(v,trafficVehicles);
  const curRoadClosed=!!(curRoad&&trafficRoadIsClosed(curRoad.id));
  if(curRoadClosed){v.wsdRoute=null}
  if(!blk){
    // Respetar la huella completa de cada vehículo, incluidos los estacionados.
    if(!overtaking&&!motoRdActive&&clearance.gap<1.2*Math.max(.85,Math.min(1.25,profile.gapMult)))blk=true;
    // Prioridad / ceder el paso en calles estrechas
    const narrowYieldGap=trafficYieldCheck(v,curRoad,trafficVehicles,profile);
    if(narrowYieldGap<signalGap)signalGap=narrowYieldGap;
    // Los peatones siguen usando una separación de seguridad ligera.
    for(const q of nearRoadUsers){
      if(!q||q.gone||q===v)continue;
      const dx=q.x-v.x,dz=q.z-v.z,along=(zx?dz:dx)*v.dir;
      if(along>0&&Math.abs(zx?dx:dz)<lat+.4){
        const gap=along-v.len/2-(q.len||0)/2;
        if(gap<1.2+v.v*.55+v.v*v.v/20){blk=true;signalGap=Math.min(signalGap,gap-.75)}
      }
    }
    const wsdCrossings=curRoad?trafficCrossingsForRoad(curRoad):[];
    const crossings=wsdCrossings.length?wsdCrossings.map(c=>c.ic):(zx?[-152,-76,0,84]:[-88,0,76]);
    for(const ic of crossings){
      const gap=trafficSignalStopGap(v,ic);
      if(gap<0||gap>12)continue;
      const ix=zx?v.laneC:ic,iz=zx?ic:v.laneC;
      const hasSignal=ICS.some(q=>q[0]===ix&&q[1]===iz);
      const ph=hasSignal?tlPhase(ix,iz,v.ax):'off';
      let red=ph==='r'||ph==='y'&&gap>v.v*v.v/20;
      if(red&&trafficMotoCanRunRed(v,ix,iz,trafficVehicles,roadUsers,profile))red=false;
      const occupied=trafficCrossBusy(v,ix,iz,gap,TR);
      if(red||occupied||(!motoRdActive&&clearance.leader&&clearance.leader.v<.25&&clearance.gap<gap+v.len+7.4)){
        signalGap=Math.min(signalGap,gap);atRed=red;
      }
    }
  }
  const rainFactor=Math.max(0,Math.min(1,typeof RAIN==='number'?RAIN:0));
  const roadSpeedCap=curRoad&&curRoad.speedLimit?(curRoad.speedLimit/6.5):Infinity;
  const baseSp=((zx&&(Math.abs(v.pos-14)<2.5||Math.abs(v.pos+14)<2.5))?2.8:Math.min(v.sp,roadSpeedCap))*profile.speedMult;
  let maxSp=baseSp*(1-rainFactor*.24*profile.rainCaution)*(overtaking?1.15:1);
  if(v.motoManeuver&&v.motoManeuver.kind==='sidewalk_bypass')maxSp=Math.min(maxSp,4.2);
  const leaderSpeed=clearance.leader&&clearance.leader.ax===v.ax&&clearance.leader.dir===v.dir?(clearance.leader.v||0):0;
  const desiredGap=(1.7+v.v*(.95+rainFactor*.85*profile.rainCaution)+Math.max(0,v.v*v.v-leaderSpeed*leaderSpeed)/20)*profile.gapMult;
  const followSpeed=(overtaking||motoRdActive)?Infinity:Math.max(0,leaderSpeed+(clearance.gap-desiredGap)*.95);
  const goal=v.pkGoal;
  const toBay=!v.autonomousTrip&&goal&&goal.ax===v.ax&&goal.lane.c===v.laneC&&goal.dir===v.dir&&!(v.parkCd>tm)?(goal[v.ax]-v.pos)*v.dir:Infinity;
  const cruise=maxSp*(.89+.11*Math.sin((v.k||0)*23+v.pos*.037));
  let target=blk?0:Math.min(cruise,followSpeed,Math.sqrt(14*Math.max(0,signalGap-.25)),toBay>0?Math.max(1,toBay*.86):Infinity);
  if(yieldingEmergency)target=Math.min(target,1.2);
  // Retraso de reacción realista para conductores distraídos/novatos al arrancar
  if(profile.reactionDelay>0&&v.v<.2&&target>.6&&!blk){
    v.reactTimer=(v.reactTimer||0)+stepDt;
    if(v.reactTimer<profile.reactionDelay)target=0;
  }else if(v.v>=.2||blk){
    v.reactTimer=0;
  }
  const brakeRate=11*profile.brakeMult*(1-rainFactor*.28);
  const accelRate=3.6*profile.accelMult*(1-rainFactor*.15);
  v.v+=clamp(target-v.v,-brakeRate*stepDt,accelRate*stepDt);
  v.v=Math.min(v.v,Math.max(0,(Math.min(clearance.gap-.85,signalGap-.2))/Math.max(stepDt,.001)));
  const roadEnd=v.dir>0?v.mx:v.mn;
  v.v=Math.min(v.v,Math.max(0,(roadEnd-v.pos)*v.dir/Math.max(stepDt,.001)));
  let nextPos=v.pos+v.dir*v.v*stepDt,nextX=zx?v.off:nextPos,nextZ=zx?nextPos:v.off;
  if(curRoadClosed){
    const aheadRoad=trafficRoadAt(nextX,nextZ,v.ax);
    if(aheadRoad&&aheadRoad.id===curRoad.id&&trafficRoadIsClosed(aheadRoad.id)){
      // Si la vía actual fue cerrada, buscar un giro a vía abierta o dar vuelta en U suave para salir.
      const exitCross=trafficCrossingsForRoad(curRoad).find(c=>!trafficRoadIsClosed(c.road.id)&&Math.abs(c.ic-v.pos)<7);
      if(exitCross){
        const plan=trafficTurnPlan(v,exitCross.ic,exitCross.road);
        if(plan&&trafficTurnClear(v,plan,trafficVehicles,roadUsers)){v.turn=plan;v.v=0;continue}
      }
      const nextDir=-v.dir,nextOff=v.laneC+trafficRoadLaneOffset(v,curRoad,nextDir,v.ax);
      const uplan=trafficUTurnPlan(v,nextDir,nextOff,curRoad);
      if(trafficTurnClear(v,uplan,trafficVehicles,roadUsers)){v.turn=uplan;v.v=0;continue}
      nextPos=v.pos;v.v=0;blk=true;
    }
  }
  if(vehicleHitsBuilding({...v,x:nextX,z:nextZ},nextX,nextZ,.15)){nextPos=v.pos;v.v=0;blk=true;if(v.motoManeuver)v.motoManeuver.phase='return';if(v.overtake)v.overtake.phase='shift_back'}
  if(trafficVehicles.some(q=>q!==v&&!q.down&&Math.abs((q===riding?pl.x:q.x)-nextX)<10&&Math.abs((q===riding?pl.z:q.z)-nextZ)<10&&vehiclesOverlapAt(v,nextX,nextZ,q,q===riding?pl.x:q.x,q===riding?pl.z:q.z,.25))){nextPos=v.pos;v.v=0;blk=true}
  v.wait=blk&&!atRed&&v.v<.2?v.wait+stepDt:0;v.pos=nextPos;
  if(trafficRecovery(v,stepDt,atRed,clearance.gap<8?clearance.leader:null))continue;
  v[v.ax]=v.pos;
  if(!v.overtake&&!v.motoManeuver){
    const wsdTurnCrossings=curRoad?trafficCrossingsForRoad(curRoad):[];
    if(wsdTurnCrossings.length){
      for(const {ic,road:crossRoad} of wsdTurnCrossings){
        const d=(ic-v.pos)*v.dir;
        if(d>4.8||d+v.v*stepDt<=4.2)continue;
        const plan=trafficTurnPlan(v,ic,crossRoad);
        v.turn=plan&&trafficTurnClear(v,plan,trafficVehicles,roadUsers)?plan:null;
        if(v.turn)break;
      }
    }else{
      for(const ic of (zx?[-152,-76,0,84]:[-88,0,76])){
        const d=(ic-v.pos)*v.dir;
        if(d>4.6||d+v.v*stepDt<=4.6||!v.reg&&(zx?![0,-76].includes(ic):![0,76].includes(ic)))continue;
        const plan=trafficTurnPlan(v,ic);
        v.turn=plan&&trafficTurnClear(v,plan,trafficVehicles,roadUsers)?plan:null;
        if(v.turn)break;
      }
    }
  }
  if(!v.turn&&((v.dir>0&&v.pos>=v.mx-2.2)||(v.dir<0&&v.pos<=v.mn+2.2))){
    const nextDir=v.dir>0?-1:1;
    const nextOff=v.laneC+trafficRoadLaneOffset(v,curRoad,nextDir,v.ax);
    const uplan=trafficUTurnPlan(v,nextDir,nextOff,curRoad);
    if(trafficTurnClear(v,uplan,trafficVehicles,roadUsers)){
      v.turn=uplan;v.v=Math.min(v.v,1.8);v.shoulderPeer=null;
    }
  }
  if(v.ax==='z'){v.x=v.off;v.z=v.pos}else{v.z=v.off;v.x=v.pos}
  // Estacionar en la bahía destino libre al llegar
  if(!v.turn&&toBay>=0&&toBay<3.1&&!v.hold&&!goal.occ){
    const pb=B.find(b=>b.int&&b.int.id===goal.bId);
    if(pb&&bldClosed(pb)||!trafficBayPathClear(v,goal,trafficVehicles,roadUsers)){
      v.parkCd=tm+14;v.pkGoal=pickPk(v);
    }else{
      goal.occ=v;v.bayMove={pk:goal,leaving:false};v.v=0;v.shoulderPeer=null;
    }
  }
  if(!riding&&!upFloor){const box=vehicleFootprint(v,v.x,v.z,.4);if(pl.x>box.x0&&pl.x<box.x1&&pl.z>box.z0&&pl.z<box.z1){const dx=Math.min(pl.x-box.x0,box.x1-pl.x),dz=Math.min(pl.z-box.z0,box.z1-pl.z);if(dx<dz)pl.x=pl.x-v.x<0?box.x0:box.x1;else pl.z=pl.z-v.z<0?box.z0:box.z1}}}
for(let i=TR.length-1;i>=0;i--)if(TR[i].towed)TR.splice(i,1);
advanceCityTraffic.stats=lodStats;}
function bub(t,x,by,s){const fs=Math.max(8.5,Math.min(12.5,s*.34));ctx.save();ctx.font=`700 ${fs}px system-ui`;
  const words=String(t||'').trim().split(/\s+/),lines=[];let curL='';
  for(const w of words){const nxt=curL?curL+' '+w:w;if(nxt.length>24&&curL){lines.push(curL);curL=w;if(lines.length>=2){curL='';break}}else curL=nxt}
  if(curL&&lines.length<2)lines.push(curL);
  if(lines.length===2&&words.join(' ').length>lines.join(' ').length+2){lines[1]=lines[1].slice(0,22).trim()+'…'}
  if(!lines.length){ctx.restore();return}
  const lh=fs*1.32,padX=9,padY=6;
  const tw=Math.min(SW-16,Math.max(...lines.map(l=>ctx.measureText(l).width))+padX*2),th=lines.length*lh+padY*2;
  const bx=clamp(x-tw/2,8,SW-tw-8),top=clamp(by-th-6,8,SH-th-14),tx=clamp(x,bx+12,bx+tw-12);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(255,255,255,.97)';ctx.strokeStyle=OL;ctx.lineWidth=1.5;
  ctx.beginPath();if(ctx.roundRect)ctx.roundRect(bx,top,tw,th,8);else ctx.rect(bx,top,tw,th);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(tx-5,top+th-1);ctx.lineTo(tx,top+th+6);ctx.lineTo(tx+5,top+th-1);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#0f172a';lines.forEach((l,i)=>ctx.fillText(l,bx+tw/2,top+padY+lh*(i+.5)));ctx.restore()}
// ---------- Render de interiores 3D (diorama de cartón sin cortes) ----------
function room(b,f,night){const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=Math.min(b.z+b.d/2,CZ0-.75),h=b.h,wc=(b.int&&typeof b.int.wc==='string'&&b.int.wc)?b.int.wc:'#efe3ce';
const b0=PJ(x0,0,z0),b1=PJ(x1,0,z0),b2=PJ(x1,h,z0),b3=PJ(x0,h,z0);if(!b0||!b1||!b2||!b3)return;
const f0=PJ(x0,0,z1),f1=PJ(x1,0,z1),f2=PJ(x1,h,z1),f3=PJ(x0,h,z1),s0=F/(CZ0-z0);
ctx.save();ctx.globalAlpha=clamp(b.open*1.35,0,1);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,s0*.06);
const flType=b.int.fl||'';
if(flType==='tile'||flType==='marble'||flType==='check'||flType==='bath'||flType==='terracotta'||flType==='concrete'||flType==='cement'||flType==='banca'||flType==='wood'){
  const tile=flType==='wood'?0.65:flType==='marble'?0.95:flType==='cement'?1.1:0.75;
  const pal={
    tile:['#dce5eb','#f8fafc','rgba(100,116,139,.45)'],
    marble:['#e2e8f0','#f8fafc','rgba(148,163,184,.35)'],
    check:['#1e293b','#f1f5f9','rgba(71,85,105,.55)'],
    bath:['#bae6fd','#e0f2fe','rgba(56,189,248,.45)'],
    banca:['#f3e3b8','#faf0d1','rgba(161,98,7,.35)'],
    terracotta:['#d97757','#e89878','rgba(154,52,18,.42)'],
    concrete:['#94a3b8','#a8b3c2','rgba(71,85,105,.38)'],
    cement:['#7c838d','#8b929d','rgba(51,65,85,.42)'],
    wood:['#b8824d','#c9935c','rgba(120,53,15,.42)']
  }[flType];
  for(let tx=x0;tx<x1-.01;tx+=tile)for(let tz=z0;tz<z1-.01;tz+=tile){
    const tx1=Math.min(tx+tile,x1),tz1=Math.min(tz+tile,z1),a=PJ(tx,.025,tz),c=PJ(tx1,.025,tz),d=PJ(tx1,.025,tz1),e=PJ(tx,.025,tz1);
    if(!a||!c||!d||!e)continue;
    ctx.fillStyle=(flType==='wood'?(Math.round(tz/tile)%2):(Math.round(tx/tile)+Math.round(tz/tile))%2)?pal[0]:pal[1];
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.lineTo(e[0],e[1]);ctx.closePath();ctx.fill();
    ctx.strokeStyle=pal[2];ctx.lineWidth=Math.max(.6,s0*.018);ctx.stroke();
  }
  ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,s0*.06);
}
if(b.int&&Array.isArray(b.int.editorZones))for(const zn of b.int.editorZones){
  const xa=zn.x,xb=zn.x+zn.w,za=zn.z,zb=Math.min(zn.z+zn.d,z1);
  if(zb<=za)continue;
  const floorColors={wood:'#b8824d',tile:'#dbe5ec',marble:'#e2e8f0',terracotta:'#d98664',concrete:'#94a3b8',check:'#cbd5e1'};
  quad(PJ(xa,.03,za),PJ(xb,.03,za),PJ(xb,.03,zb),PJ(xa,.03,zb),zn.floorCol||floorColors[zn.floorType]||zn.c);
  const step=zn.floorType==='wood'?.58:zn.floorType==='marble'?1.15:.75;
  ctx.strokeStyle='rgba(51,65,85,.2)';ctx.lineWidth=Math.max(.5,s0*.015);
  for(let zz=za+step;zz<zb;zz+=step){const a=PJ(xa,.04,zz),c=PJ(xb,.04,zz);if(a&&c){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(c[0],c[1]);ctx.stroke()}}
}
const trimCol=sh(wc,.72),crownCol=sh(wc,.80);
quad(b0,b1,b2,b3,wc);
quad(b0,b1,PJ(x1,.26,z0),PJ(x0,.26,z0),trimCol);
quad(PJ(x0,h-.14,z0),PJ(x1,h-.14,z0),b2,b3,crownCol);
if(z1>z0+.1){
  if(f0&&f3){
    quad(b0,f0,f3,b3,sh(wc,.86));
    quad(b0,f0,PJ(x0,.26,z1),PJ(x0,.26,z0),sh(trimCol,.9));
    quad(PJ(x0,h-.14,z0),PJ(x0,h-.14,z1),f3,b3,sh(crownCol,.92));
  }
  if(f1&&f2){
    quad(b1,f1,f2,b2,sh(wc,.78));
    quad(b1,f1,PJ(x1,.26,z1),PJ(x1,.26,z0),sh(trimCol,.82));
    quad(PJ(x1,h-.14,z0),PJ(x1,h-.14,z1),f2,b2,sh(crownCol,.85));
  }
  if(f2&&f3)quad(b3,b2,f2,f3,sh(wc,.64));
}
// Sombra sutil de contacto pared-suelo para mayor volumen interior
quad(b0,b1,PJ(x1,.02,z0+.38),PJ(x0,.02,z0+.38),'rgba(15,23,42,.13)');
const wr=(xa,ya,wb,hb,col)=>{const p0=PJ(xa,ya,z0),p1=PJ(xa+wb,ya,z0),p2=PJ(xa+wb,ya+hb,z0),p3=PJ(xa,ya+hb,z0);quad(p0,p1,p2,p3,col)};
const id=b.int.id;
if(id==='rosa'||id==='nuevo'){for(let sy=1.35;sy<=2.25;sy+=.85){wr(x0+.45,sy,b.w-.9,.12,'#8d5524');for(let ix=x0+.65;ix<x1-.75;ix+=.55)wr(ix,sy+.12,.34,.42,['#e63946','#ffb703','#2a9d8f','#3a86ff','#fb5607'][Math.abs(ix*10|0)%5])}wr(b.x-.9,h-.95,1.8,.6,'#264653')}
else if(id==='taller'){wr(b.x-2.4,1.3,4.8,1.5,'#64748b');for(let ix=-2;ix<=2;ix+=.75)wr(b.x+ix-.08,1.55,.16,.9,'#cbd5e1');const tp=PJ(x0+1.4,2.1,z0);if(tp){ctx.fillStyle='#0f172a';ctx.fillRect(tp[0]-.52*s0,tp[1]-.52*s0,1.04*s0,1.04*s0);ctx.strokeStyle='#5be7ef';ctx.strokeRect(tp[0]-.52*s0,tp[1]-.52*s0,1.04*s0,1.04*s0);ctx.fillStyle='#5be7ef';ctx.font='900 '+Math.max(8,.58*s0)+'px system-ui';ctx.textAlign='center';ctx.fillText('⚡',tp[0],tp[1]+.2*s0)}wr(x1-2.5,1.6,1.6,1.1,'#ffd166')}
else if(id==='cuarto'){wr(b.x-.8,1.5,1.6,1.2,night?'#1d2d44':'#8fd3ff');wr(b.x-.05,1.5,.1,1.2,'#8d5524');wr(b.x-.8,2.05,1.6,.1,'#8d5524');wr(x0+.7,1.7,1.2,1.3,'#e76f51');wr(x1-2,1.6,1.1,.9,'#fff3dc')}
else if(id==='banca'){wr(b.x-1.6,1.35,3.2,1.25,'#1b4332');const tp=PJ(b.x,2,z0);if(tp&&s0>6){ctx.font=`800 ${Math.max(7,s0*.36)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#ffd166';ctx.fillText('27 · 04 · 81',tp[0],tp[1])}}
else if(id==='ducha'){for(let iy=.4;iy<h-.2;iy+=.65){const l0=PJ(x0,iy,z0),l1=PJ(x1,iy,z0);if(l0&&l1){ctx.strokeStyle='rgba(72,202,228,.35)';ctx.beginPath();ctx.moveTo(l0[0],l0[1]);ctx.lineTo(l1[0],l1[1]);ctx.stroke()}}ctx.strokeStyle=OL;for(const sx of[b.x-1.4,b.x+1.4]){wr(sx-.06,1.1,.12,1.4,'#94a3b8');wr(sx-.25,2.35,.5,.16,'#cbd5e1')}}
else if(id==='mybiz'||id==='barber'||id==='boutique'||id==='galeria'){wr(b.x-2.4,2,4.8,.85,id==='barber'||id==='boutique'?'#be185d':id==='galeria'?'#4338ca':'#c2410c');for(let ix=x0+.6;ix<x1-.7;ix+=1.2)wr(ix,1.1,.5,.7,id==='barber'?'#bae6fd':id==='boutique'?'#fbcfe8':'#fde68a')}
else if(id==='comedor'||id==='heladeria'||id==='ferreteria'||id==='dispensario'){wr(b.x-2.2,2.1,4.4,.75,id==='dispensario'?'#0f766e':id==='ferreteria'?'#a16207':id==='heladeria'?'#0891b2':'#0369a1');for(let ix=x0+.6;ix<x1-.7;ix+=1.1)wr(ix,1.15,.45,.55,id==='ferreteria'?'#fbbf24':'#bae6fd')}
else if(id==='drink_sur'||id==='club_vip'){wr(b.x-2.8,2.2,5.6,.85,id==='club_vip'?'#be185d':'#7e22ce');for(let ix=x0+.6;ix<x1-.7;ix+=1.2)wr(ix,1.2,.45,.65,((ix*10|0)%2)?'#38bdf8':'#f472b6')}
else if(id==='consorcio'||id==='banco'||id==='cafe'||id==='coop'){wr(x0+.6,1.4,b.w-1.2,Math.min(h-2,3.4),night?'#0f172a':'#bae6fd');wr(b.x-2.2,Math.min(h-.9,3.2),4.4,.75,id==='consorcio'?'#0284c7':id==='coop'?'#0f766e':'#1e293b')}
else if(id==='puerto'||id==='cantina'){wr(x0+.5,1.2,b.w-1,1.6,'#78716c');wr(b.x-1.8,2.9,3.6,.6,'#f4c430')}
else if(id==='hotel'||id==='oasis'){wr(x0+.7,1.4,b.w-1.4,2.2,night?'#164e63':'#38bdf8');wr(b.x-1.8,Math.min(h-1,3.2),3.6,.7,'#f59e0b')}
else if(id==='gas1'||id==='gas2'){wr(b.x-2.4,2.1,4.8,.95,'#0f172a');const tp2=PJ(b.x,2.6,z0);if(tp2&&s0>5){ctx.font=`800 ${Math.max(6,s0*.28)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#facc15';ctx.fillText(`REG $${p(10)} · PREM $${p(16)}`,tp2[0],tp2[1])}for(let ix=x0+.6;ix<x0+2.4;ix+=.45)wr(ix,1.2,.3,.45,['#f59e0b','#2563eb','#dc2626','#10b981'][Math.abs(ix*7|0)%4]);wr(x1-2.2,1.1,1.5,.9,'#94a3b8')}
else if(id==='comisaria'){wr(b.x-2.6,2.2,5.2,.85,'#1e3a8a');wr(x0+.5,1.2,1.6,1.4,'#334155');wr(x1-2.1,1.2,1.6,1.4,'#334155')}
else if(id==='armeria'){wr(x0+.6,1.45,b.w-1.2,1.75,'#334155');for(let ix=x0+.65;ix<x1-.7;ix+=.72)wr(ix,1.9,.28,.95,['#1e293b','#475569','#64748b','#0f172a'][Math.abs(ix*7|0)%4]);wr(b.x-1.7,Math.min(h-.65,3.15),3.4,.48,'#0f172a')}
else if(id==='clinica'){wr(x0+.6,1.4,b.w-1.2,2.2,'#ccfbf1');wr(b.x-.22,1.8,.44,1.2,'#ef4444');wr(b.x-.6,2.18,1.2,.44,'#ef4444')}
else if(id==='botica'){for(let sy=1.35;sy<=2.15;sy+=.75){wr(x0+.5,sy,b.w-1,.1,'#065f46');for(let ix=x0+.7;ix<x1-.8;ix+=.55)wr(ix,sy+.1,.3,.38,['#10b981','#f59e0b','#38bdf8','#f43f5e'][Math.abs(ix*9|0)%4])}}
else if(id==='pawn'){wr(b.x-2,2.1,4,.75,'#4c1d95');for(let ix=x0+.6;ix<x1-.8;ix+=.65)wr(ix,1.25,.42,.5,['#facc15','#38bdf8','#f43f5e','#a855f7'][Math.abs(ix*7|0)%4])}
else if(id==='casino'){wr(b.x-3.2,2.3,6.4,.9,'#9d174d');const tp3=PJ(b.x,2.75,z0);if(tp3&&s0>5){ctx.font=`900 ${Math.max(7,s0*.36)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fde047';ctx.fillText('SOL DORADO CASINO',tp3[0],tp3[1])}for(let ix=x0+.8;ix<x1-.8;ix+=1.4)wr(ix,1.2,.45,.6,'#facc15')}
else if(id==='planta'){wr(x0+.5,2.2,b.w-1,.8,'#0369a1');for(let ix=x0+.7;ix<x1-.7;ix+=1.3)wr(ix,.9,.28,1.2,'#38bdf8')}
else if(id==='academia'){wr(b.x-2.6,1.3,5.2,1.5,'#14532d');const tp4=PJ(b.x,2.05,z0);if(tp4&&s0>5){ctx.font=`800 ${Math.max(6,s0*.28)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#f8fafc';ctx.fillText('INSTITUTO CERO',tp4[0],tp4[1])}}
else if(id==='ayuntamiento'){wr(b.x-3.4,2.4,6.8,.95,'#7f1d1d');const tp5=PJ(b.x,2.85,z0);if(tp5&&s0>5){ctx.font=`900 ${Math.max(6,s0*.3)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fde047';ctx.fillText('AYUNTAMIENTO · CERO',tp5[0],tp5[1])}wr(x0+.6,1.2,1.1,1.8,'#1d4ed8');wr(x1-1.7,1.2,1.1,1.8,'#dc2626')}
else if(b.int&&b.int.category){
  const pCat=(b.int&&b.int.category)||b.category||'comercial';
  const pad=Math.min(.55,b.w*.12);
  if(pCat==='residencial'){
    const ww=Math.min(1.8,b.w*.38);
    wr(b.x-ww/2,1.35,ww,1.15,night?'#1d2d44':'#93c5fd');
    wr(b.x-.04,1.35,.08,1.15,'#8d5524');wr(b.x-ww/2,1.9,ww,.08,'#8d5524');
    if(b.w>=5.5){wr(x0+pad,1.55,.95,.8,'#e76f51');wr(x1-pad-.95,1.55,.95,.75,'#fff3dc')}
  }else if(pCat==='comercial'){
    for(let sy=1.25;sy<=2.05;sy+=.75){
      wr(x0+pad,sy,Math.max(1,b.w-pad*2),.1,'#8d5524');
      for(let ix=x0+pad+.18;ix<x1-pad-.42;ix+=.52)wr(ix,sy+.1,.3,.36,['#e63946','#ffb703','#2a9d8f','#3a86ff','#fb5607'][Math.abs(ix*10|0)%5]);
    }
    const bw=Math.min(b.w-pad*2,2.8);wr(b.x-bw/2,Math.max(2.25,h-.78),bw,.48,'#1e3a5f');
  }else if(pCat==='institucional'){
    const bw=Math.min(b.w-pad*2,3.4);wr(b.x-bw/2,Math.max(2.25,h-.85),bw,.58,'#1e3a8a');
    wr(x0+pad,1.2,Math.min(1.3,b.w*.25),1.15,'#dbeafe');
    wr(x1-pad-Math.min(1.3,b.w*.25),1.2,Math.min(1.3,b.w*.25),1.15,'#f1f5f9');
  }else if(pCat==='industrial'){
    wr(x0+pad,.32,Math.max(1,b.w-pad*2),.22,'#eab308');
    wr(x0+pad,1.25,Math.max(1,b.w-pad*2),1.2,'#475569');
    for(let ix=x0+pad+.3;ix<x1-pad-.4;ix+=.65)wr(ix,1.45,.14,.75,'#cbd5e1');
  }else if(pCat==='recreativa'){
    const bw=Math.min(b.w-pad*2,3.6);wr(b.x-bw/2,Math.max(2.15,h-.82),bw,.55,'#9d174d');
    for(let ix=x0+pad+.2;ix<x1-pad-.45;ix+=.75)wr(ix,1.2,.4,.62,((ix*10|0)%2)?'#38bdf8':'#f472b6');
  }
}
if(CAM_IDS.includes(id)||(S.eco&&S.eco.bizSec&&S.eco.bizSec[id]&&S.eco.bizSec[id].cam)){const cp=PJ(x1-.55,h-.45,z0+.18);if(cp){const on=camActive(id),bl2=on&&Math.sin(tm*6)>0;ctx.fillStyle='#1e293b';ctx.fillRect(cp[0]-.26*s0,cp[1]-.14*s0,.52*s0,.28*s0);ctx.strokeRect(cp[0]-.26*s0,cp[1]-.14*s0,.52*s0,.28*s0);ctx.fillStyle=bl2?'#ef4444':on?'#7f1d1d':'#475569';ctx.beginPath();ctx.arc(cp[0]-.12*s0,cp[1],Math.max(1.8,.07*s0),0,7);ctx.fill();if(bl2)GL.push([cp[0],cp[1],s0*1.3,'rgba(239,68,68,.45)'])}}
const bl=PJ(b.x,h-.45,b.z),bt=PJ(b.x,h,b.z);if(bl&&bt){const ls=F/Math.max(1,CZ0-b.z);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,ls*.04);ctx.beginPath();ctx.moveTo(bt[0],bt[1]);ctx.lineTo(bl[0],bl[1]);ctx.stroke();const cool=['consorcio','banco','cafe','gas2','comisaria','clinica','planta'].includes(id),pwr=hasPower(id,b.sty),lit=pwr||Math.sin(tm*18)>.82;ctx.fillStyle='#334155';ctx.beginPath();ctx.ellipse(bt[0],bt[1],Math.max(2,ls*.16),Math.max(1,ls*.05),0,0,7);ctx.fill();ctx.fillStyle=cool?'#475569':'#78350f';ctx.beginPath();ctx.moveTo(bl[0]-ls*.28,bl[1]+ls*.04);ctx.lineTo(bl[0]+ls*.28,bl[1]+ls*.04);ctx.lineTo(bl[0]+ls*.12,bl[1]-ls*.16);ctx.lineTo(bl[0]-ls*.12,bl[1]-ls*.16);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=lit?(id==='casino'?'#f472b6':cool?'#e0f7ff':'#ffe680'):'#475569';ctx.beginPath();ctx.arc(bl[0],bl[1]+ls*.06,Math.max(2.2,ls*.13),0,7);ctx.fill();ctx.stroke();if(lit)GL.push([bl[0],bl[1]+ls*.06,ls*(f<.55?5.2:3.2),!pwr?'rgba(255,200,110,.22)':id==='casino'?'rgba(244,114,182,.42)':cool?`rgba(180,235,255,${f<.55?.38:.18})`:`rgba(255,222,140,${f<.55?.45:.2})`])}
ctx.restore()}
function drawUBox(u){const g=PJ(u.x,0,u.z);if(!g)return;const s=F/(CZ0-u.z);if(s<2.2)return;
  const biz=BIZ_UTIL[u.bId]||{luz:'legal',agua:'legal',net:'none'},pw=u.bId==='cuarto'||u.bId==='casa_barrio'||u.bId==='apto_ciudad'?homePower(u.bId==='cuarto'?'cuarto_p2':u.bId):hasPower(u.bId,u.sty);
  const uOrient=u.face==='east'?{ax:'x',dir:1}:u.face==='west'?{ax:'x',dir:-1}:u.face==='north'?{ax:'z',dir:-1}:{ax:'z',dir:1};
  const modelDrawn=typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER('furniture:ubox',{x:u.x,z:u.z},{x:Math.max(.55,u.w||.68),y:1.75,z:Math.max(.45,u.d||.52)},uOrient);
  ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,s*.05);
  if(!modelDrawn){
    box3(u.x,u.z,u.w||.36,u.d||.52,.95,.75,'#475569','#64748b','#334155');
    const pipeX=u.x+(u.face==='east' ? -.38 : u.face==='west' ? .38 : 0);
    const pipeZ=u.z+(u.face==='north' ? -.38 : u.face==='south' ? .38 : u.face ? 0 : .18);
    box3(pipeX,pipeZ,.12,.12,0,1.05,'#0284c7','#38bdf8','#0369a1');
  }
  const led=PJ(u.x+.2,1.52,u.z+.18);if(led){ctx.fillStyle=u.cutUntil>tm?'#ef4444':pw?(biz.luz==='ilegal'?'#facc15':'#22c55e'):'#1e293b';ctx.beginPath();ctx.arc(led[0],led[1],Math.max(2,s*.08),0,7);ctx.fill();ctx.stroke()}
  if(tgt===u){const mk=PJ(u.x,2.05+Math.sin(tm*6)*.08,u.z);if(mk){ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.moveTo(mk[0],mk[1]+.2*s);ctx.lineTo(mk[0]-.2*s,mk[1]-.15*s);ctx.lineTo(mk[0]+.2*s,mk[1]-.15*s);ctx.closePath();ctx.fill();ctx.stroke()}}
  ctx.restore()}
function drawOpenAirCanopy(b,f,night){
  const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,h=b.h||3.9,isGlp=!!(b.int&&b.int.isGasPlant);
  ctx.save();ctx.strokeStyle=OL;
  // Losa de concreto exterior de la estación
  quad(PJ(x0,0,z0),PJ(x1,0,z0),PJ(x1,0,z1),PJ(x0,0,z1),night?'#475569':'#cbd5e1');
  // Isla central elevada donde van los surtidores
  quad(PJ(b.x-b.w*.36,.04,b.z-.7),PJ(b.x+b.w*.36,.04,b.z-.7),PJ(b.x+b.w*.36,.04,b.z+.7),PJ(b.x-b.w*.36,.04,b.z+.7),isGlp?'#fed7aa':'#fef08a');
  // 4 columnas metálicas abiertas en las esquinas
  for(const [px,pz] of [[x0+.45,z0+.45],[x1-.45,z0+.45],[x0+.45,z1-.45],[x1-.45,z1-.45]]){
    box3(px,pz,.28,.28,0,h-.45,'#e2e8f0','#f8fafc','#94a3b8');
  }
  // Techo/canopy flotante con cenefa de marca
  box3(b.x,b.z,b.w+.4,b.d+.3,h-.48,.52,b.col,sh(b.col,1.18),sh(b.col,.78));
  const frontTop=PJ(b.x,h-.16,z1+.18),s0=F/Math.max(1.2,CZ0-z1);
  if(frontTop&&s0>3.5){
    ctx.font=`900 ${Math.max(7,s0*.36)}px system-ui`;ctx.textAlign='center';
    ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=2.5;
    const label=isGlp?`🔥 ${b.n} · GLP $${p(6)}/$${p(9)} · CIL $${p(12)}`:`⛽ ${b.n} · REG $${p(10)} · PREM $${p(16)}`;
    ctx.strokeText(label,frontTop[0],frontTop[1]);ctx.fillText(label,frontTop[0],frontTop[1]);
  }
  // Luz nocturna bajo el techo de la estación
  const lamp=PJ(b.x,h-.55,b.z);
  if(lamp&&s0>2)GL.push([lamp[0],lamp[1],s0*(f<.55?5.8:2.8),isGlp?'rgba(251,146,60,.34)':'rgba(224,242,254,.36)']);
  ctx.restore();
}
const OBJ3D_MODEL_KIND={laptop_obj:'laptop',caja_reg:'register',tinaco:'tank',papelera:'bin',
  silla:'chair',espejo:'mirror',banera:'bathtub',microondas:'microwave',cafetera:'coffeemaker',
  impresora:'printer',camara_seg:'cctv',luminaria:'streetlamp',
  cama:'home-bed',sofa:'home-sofa',mesa:'dining-table',armario:'wardrobe',
  nevera:'home-fridge',congelador:'domestic-freezer',estufa:'range-oven',
  licuadora:'blender',lavadora:'home-washer',secadora:'clothes-dryer',
  calentador:'water-heater',radio:'caribbean-radio',
  botellon_3d:'water_jug',tanque_gas_3d:'gas_cylinder',
  inodoro:'home-toilet',lavamanos:'home-basin',ducha:'home-shower',
  cisterna:'cistern',bomba_agua:'water-pump',
  computadora:'desktop-pc',router:'fiber-router',consola:'game-console',pos:'card-terminal',
  nevera_exh:'display-fridge',congelador_hor:'chest-freezer',vitrina_ref:'refrigerated-case',
  maquina_hielo:'ice-maker',dispensador_ref:'soda-dispenser',freidora:'commercial-fryer',
  expendedora:'cola-vending',generador:'diesel-generator',transformador:'sector-transformer',
  panel_solar:'solar-array',bateria_inv:'battery-inverter',panel_elec:'breaker-panel',
  compresor:'air-compressor',soldadora:'arc-welder',banco_trabajo:'heavy-workbench',
  elevador_hid:'hydraulic-lift',montacargas:'warehouse-forklift',
  estanteria:'storage-shelf'};
const FURN_MODEL_ALIAS={bed:'home-bed',sofa:'home-sofa',table:'dining-table',
  vitrine:'vitrina',safe:'safe',
  mesa_hogar:'dining-table',mesa_negocio:'prep-table',fridge:'home-fridge',stove:'range-oven',
  washer:'home-washer',toilet:'home-toilet',sink:'home-basin',shower:'home-shower',
  carlift:'hydraulic-lift',vending:'cola-vending',generator:'diesel-generator',
  solar_panel:'solar-array',compressor:'air-compressor',forklift:'warehouse-forklift',
  router:'fiber-router',pos:'card-terminal',boiler:'water-heater',
  inverter:'battery-inverter',camera:'security-camera',fusebox:'breaker-panel',
  rack:'storage-shelf',files:'filing-cabinet'};
const HOME_ITEM_MODEL={nevera:'home-fridge',congelador:'domestic-freezer',estufa:'range-oven',
  microondas:'microwave',cafetera:'coffeemaker',licuadora:'blender',lavadora:'home-washer',
  secadora:'clothes-dryer',consola:'game-console',espejo_bano:'bathroom-mirror-cabinet',
  cama_basica:'home-bed',cama_ortopedica:'vip-bed',sofa:'home-sofa',
  mesa_comedor:'dining-table',mesa_hogar:'dining-table',armario:'wardrobe',
  escritorio:'desk',estanteria:'storage-shelf',calentador_agua:'water-heater',
  freidora_aire:'air-fryer',tostadora:'toaster',extractor:'extractor-hood',
  plancha:'steam-iron',purificador:'water-purifier',aspiradora:'vacuum-cleaner',
  inversor_hogar:'battery-inverter',abanico_pedestal:'fan',
  abanico_techo:'ceiling-fan',abanico_pared:'wall-fan',
  camara_hogar:'security-camera',detector_humo:'smoke-detector',
  cerradura_ref:'security-lock',tv_smart:'tv',
  equipo_sonido:'hi-fi-system',bocinas_bt:'bluetooth-speaker',
  lampara_pie:'lamp',lampara_techo:'ceiling-light',lampara_luna:'moon-lamp',
  zafacon_hogar:'lidded-bin',fregadero_trastes:'kitchen-sink',
  cama_infantil:'kids-bed',mesa_dibujo_kids:'drawing-table',
  estante_peluches:'toy-shelf',alfombra_arcoiris:'rainbow-rug',
  casita_juegos:'play-tent'};
const BIZ_FIXTURE_MODEL={nevera_exh:'display-fridge',congelador:'chest-freezer',
  cuarto_frio:'walkin-cooler',vitrinas:'vitrina',cocina:'commercial-stove',
  inversor_biz:'battery-inverter',camaras:'security-camera',abanico:'fan',
  puerta_seguridad:'security-lock',
  campana:'extractor-hood',
  balanza:'scale',soldadura:'arc-welder',iluminacion_led:'ceiling-light',
  estacion_limpieza:'cleaning_station',servidores:'server',
  almacen_basico:'warehouse-pallet',estanterias:'storage-shelf',
  estanterias_pesadas:'storage-shelf',
  freidora_ind:'commercial-fryer',mesa_prep:'prep-table',herramientas_pro:'heavy-workbench',
  diag_auto:'desktop-pc',diag_tech:'desktop-pc',mesa_negocio:'prep-table'};
const HOME_FLOOR_IDS=new Set(['cuarto_p2','casa_barrio','casa_bano','casa_extra',
  'apto_ciudad','pension_palma_p2','torres_sur','casa_carmen','lomas_home','ensanche_apto']);
function resolveFurnitureModelKey(it){
  if(it.k==='carlift'&&it.b&&it.b.int&&it.b.int.id==='taller'){
    const repair=S.st||{};
    const step=Number.isInteger(repair.chinoCarStep)?repair.chinoCarStep:Math.floor((repair.chinoCarProg||0)*6/100);
    return `chino-repair-${Math.max(0,Math.min(5,step))}`;
  }
  const kind=it.obj3dId&&typeof OBJ3D!=='undefined'&&OBJ3D.ensure().instances[it.obj3dId]?.kind;
  if(kind&&OBJ3D_MODEL_KIND[kind])return OBJ3D_MODEL_KIND[kind];
  if(it.homeItemId&&HOME_ITEM_MODEL[it.homeItemId])return HOME_ITEM_MODEL[it.homeItemId];
  if(it.itemId&&HOME_ITEM_MODEL[it.itemId])return HOME_ITEM_MODEL[it.itemId];
  if(it.fixtureEqId&&BIZ_FIXTURE_MODEL[it.fixtureEqId])return BIZ_FIXTURE_MODEL[it.fixtureEqId];
  const name=String(it.n||'');
  const bName=String(it.b&&it.b.n||'');
  const bId=String(it.b&&it.b.int&&it.b.int.id||'');
  const isHome=!!(it.homeFixture||it.homeItemId||it.surfaceVariant==='hogar'
    ||(typeof upFloor!=='undefined'&&upFloor&&HOME_FLOOR_IDS.has(upFloor.id))
    ||(bId&&(HOME_FLOOR_IDS.has(bId)||/^casa_|^apto_|^npc_home_|^lomas_home|^ensanche_apto|^torres_sur|^pension_palma/i.test(bId)))
    ||(it.b&&(it.b.sty==='home'||/\bcasa\b|vivienda|hogar|residenc|pensi[oó]n|torres del sur|apartamento|caba[ñn]a/i.test(bName)))
    ||/dom[eé]stic|hogar|tu casa|tu cama|privad|familiar|cuarto/i.test(name));
  const k=it.k;
  if(k==='washer'){
    if(/secadora|dryer/i.test(name))return 'laundry-dryer';
    return isHome&&!/autoservicio|lavander|industrial|comercial/i.test(name)?'home-washer':'commercial-washer';
  }
  if(k==='chair'&&/pl[aá]stic|colmado|espera/i.test(name))return 'plastic-chair';
  if(k==='fridge'){
    if(/hierba|botica/i.test(name))return 'herb-shelf';
    if(/archivo/i.test(name))return 'filing-cabinet';
    if(/cuarto fr[ií]o/i.test(name))return 'walkin-cooler';
    if(/congelador/i.test(name)&&!/nevera/i.test(name))return isHome?'domestic-freezer':'chest-freezer';
    return isHome?'home-fridge':'display-fridge';
  }
  if(k==='stove'){
    if(/freidora de aire/i.test(name))return 'air-fryer';
    if(/freidora/i.test(name))return 'commercial-fryer';
    if(/microondas/i.test(name))return 'microwave';
    if(/cafetera/i.test(name))return 'coffeemaker';
    if(/tostadora/i.test(name))return 'toaster';
    return isHome?'range-oven':'commercial-stove';
  }
  if(k==='ac_unit'&&/extractor/i.test(name))return 'extractor-hood';
  if(k==='table'&&/plancha a vapor/i.test(name))return 'steam-iron';
  if(k==='water_jug'&&/purificador/i.test(name))return 'water-purifier';
  if(k==='fan'&&/techo/i.test(name))return 'ceiling-fan';
  if(k==='fan'&&/pared/i.test(name))return 'wall-fan';
  if(k==='bed'){
    if(/camilla/i.test(name))return 'clinic-gurney';
    if(/camastro|celda/i.test(name))return 'prison-cot';
    if(/vip|presidencial|king|ortop/i.test(name))return 'vip-bed';
    return 'home-bed';
  }
  if(k==='counter'){
    if(/vitrina|helader|espiga|costa fresca/i.test(name))return 'refrigerated-case';
    if(/barra|\bbar\b|cantina|ne[oó]n|oasis|cristal|esquina caliente/i.test(name))return 'bar-counter';
    return 'counter';
  }
  if(k==='desk'){
    if(/barber|sill[oó]n/i.test(name))return 'barber-chair';
    if(/pupitre|aula|estudio/i.test(name))return 'school-desk';
    if(/monitor m[eé]dic|signos vitales/i.test(name))return 'medical-monitor';
    if(/ruleta/i.test(name))return 'roulette-table';
    if(/recepci|admisi|ventanilla|facturaci|dep[oó]sito|enfermer|inscripci/i.test(name))return 'reception-desk';
    if(/\bpc\b|terminal|fibra/i.test(name))return 'desktop-pc';
    return 'desk';
  }
  if(k==='table'||k==='mesa_negocio'||k==='mesa_hogar'){
    if(/blackjack/i.test(name))return 'blackjack-table';
    if(/caf[eé]|mesita/i.test(name))return 'cafe-table';
    if(k==='mesa_negocio'||it.surfaceVariant==='negocio'||/prep|lavander/i.test(name)||(!isHome&&it.businessFixture))return 'prep-table';
    return 'dining-table';
  }
  if(k==='chest'){
    if(/perchero/i.test(name))return 'clothing-rack';
    if(/archivo|licitaci/i.test(name))return 'filing-cabinet';
    return 'chest';
  }
  if(k==='speaker')return /\bdj\b|cabina/i.test(name)?'dj-booth':'speaker';
  if(k==='bench')return isHome?'bench':'heavy-workbench';
  if(k==='sofa')return (isHome&&!/vip|panor[aá]m/i.test(name))?'home-sofa':'lounge-sofa';
  return FURN_MODEL_ALIAS[k]||k;
}
if(typeof window!=='undefined')window.resolveFurnitureModelKey=resolveFurnitureModelKey;
function furn(it){const p=PJ(it.x,0,it.z);if(!p)return;const s=F/(CZ0-it.z);const modelKey=resolveFurnitureModelKey(it);const repairColor=['#b91c1c','#1d4ed8','#047857','#d97706'][(S.st&&S.st.chinoCarN||0)%4];const rot=((it.rot||0)%360+360)%360,side=rot===90||rot===270,orient={rot};const modelDrawn=typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`furniture:${modelKey}`,{x:it.x,z:it.z},{x:side?it.d:it.w,y:it.h,z:side?it.w:it.d},orient,modelKey.startsWith('chino-repair-')?repairColor:it.c);ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,s*.055);
if(!modelDrawn&&!['carlift','stairs','door','water_jug','gas_cylinder','glp_tank','inverter','camera','alarm','cleaning_station','lamp','extinguisher'].includes(it.k))box3(it.x,it.z,it.w,it.d,0,it.h,it.c,sh(it.c,1.18),sh(it.c,.78));
if(it.k==='inverter'){
  if(!modelDrawn){
    box3(it.x,it.z,.68,.48,0,.46,'#1e293b','#334155','#0f172a');
    box3(it.x,it.z,.56,.40,.46,.56,'#0f766e','#14b8a6','#115e59');
  }
  const zf=it.z+it.d/2+.02,led=PJ(it.x+.12,it.h*.72,zf);
  if(led){ctx.fillStyle=BLK?'#facc15':'#22c55e';ctx.beginPath();ctx.arc(led[0],led[1],Math.max(2.2,s*.07),0,7);ctx.fill()}
  const lbl=PJ(it.x,it.h+.22,it.z);if(lbl&&s>7){ctx.font=`800 ${Math.max(7,s*.22)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#5eead4';ctx.fillText('⚡ INV',lbl[0],lbl[1])}
}
else if(it.k==='camera'){
  if(!modelDrawn){
    box3(it.x,it.z,.10,.10,0,it.h-.35,'#475569','#64748b','#334155');
    box3(it.x,it.z,.36,.28,it.h-.38,.26,'#1e293b','#334155','#0f172a');
    const zf=it.z+.16,lens=PJ(it.x,it.h-.25,zf);
    if(lens){ctx.fillStyle='#020617';ctx.beginPath();ctx.arc(lens[0],lens[1],Math.max(2.5,s*.09),0,7);ctx.fill();ctx.strokeStyle='#38bdf8';ctx.stroke()}
  }
  const zf=it.z+it.d/2+.02,rec=PJ(it.x+.11,it.h-.18,zf);
  if(rec&&Math.floor(tm*2)%2===0){ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(rec[0],rec[1],Math.max(1.8,s*.05),0,7);ctx.fill()}
}
else if(it.k==='alarm'){
  if(!modelDrawn){
    box3(it.x,it.z,.38,.22,.75,.62,'#e2e8f0','#f8fafc','#cbd5e1');
    box3(it.x,it.z,.22,.22,1.38,.20,'#dc2626','#ef4444','#991b1b');
    const zf=it.z+.13,ld=PJ(it.x,1.12,zf);
    if(ld){ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(ld[0],ld[1],Math.max(2,s*.06),0,7);ctx.fill()}
  }
}
else if(it.k==='cleaning_station'){
  if(!modelDrawn){
    box3(it.x-.12,it.z,.38,.36,0,.46,'#0284c7','#38bdf8','#0369a1');
    box3(it.x+.16,it.z,.08,.08,0,1.22,'#d97706','#f59e0b','#b45309');
    box3(it.x+.16,it.z,.24,.24,0,.16,'#e2e8f0','#f8fafc','#cbd5e1');
  }
  if(modelKey==='cleaning_station'){const lbl=PJ(it.x,it.h+.14,it.z);if(lbl&&s>7){ctx.font=`800 ${Math.max(7,s*.2)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#7dd3fc';ctx.fillText('🧹',lbl[0],lbl[1])}}
}
else if(it.k==='lamp'){
  if(!modelDrawn){
    box3(it.x,it.z,.34,.34,0,.08,'#334155','#475569','#1e293b');
    box3(it.x,it.z,.08,.08,.08,1.25,'#64748b','#94a3b8','#475569');
    box3(it.x,it.z,.42,.42,1.30,.34,BLK?'#475569':'#fef08a',BLK?'#64748b':'#fef9c3',BLK?'#334155':'#eab308');
  }
}
else if(it.k==='extinguisher'){
  if(!modelDrawn){
    box3(it.x,it.z,.28,.28,0,.78,'#dc2626','#ef4444','#991b1b');
    box3(it.x,it.z,.16,.16,.78,.14,'#1e293b','#334155','#0f172a');
  }
}
else if(it.k==='water_jug'){
  const lvl=typeof S!=='undefined'&&S.water&&S.water.containers&&S.water.containers.botellon?clamp((S.water.containers.botellon.level||0)/(S.water.containers.botellon.capacity||18.9),0,1):0.85;
  if(!modelDrawn){
    box3(it.x,it.z,.48,.48,0,.58,'#f1f5f9','#ffffff','#cbd5e1');
    box3(it.x,it.z+.24,.10,.08,.44,.08,'#0284c7','#38bdf8','#0369a1');
    box3(it.x,it.z,.42,.42,.58,.62,'rgba(186,230,253,0.58)','rgba(224,242,254,0.72)','rgba(125,211,252,0.52)');
    if(lvl>0.03)box3(it.x,it.z,.36,.36,.60,Math.max(.06,.56*lvl),'#0ea5e9','#38bdf8','#0284c7');
    box3(it.x,it.z,.18,.18,1.20,.14,'#0284c7','#38bdf8','#0369a1');
  }
  if(modelKey==='water_jug'){const lbl=PJ(it.x,it.h+.16,it.z);if(lbl&&s>8){ctx.font=`800 ${Math.max(7,s*.24)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#38bdf8';ctx.fillText(`💧 ${Math.round(lvl*100)}%`,lbl[0],lbl[1])}}
}
else if(it.k==='gas_cylinder'){
  const lvl=typeof S!=='undefined'&&S.gas&&S.gas.tank?clamp((S.gas.tank.level||0)/(S.gas.tank.capacity||100),0,1):0.9;
  if(!modelDrawn){
    box3(it.x,it.z,.44,.44,0,.08,'#475569','#64748b','#334155');
    box3(it.x,it.z,.46,.46,.08,.76,'#ea580c','#fb923c','#c2410c');
    box3(it.x,it.z,.48,.48,.42,.12,'#f8fafc','#ffffff','#cbd5e1');
    box3(it.x,it.z,.28,.28,.84,.14,'#ea580c','#fb923c','#9a3412');
    box3(it.x,it.z,.10,.10,.94,.12,'#eab308','#facc15','#a16207');
  }
  const lbl=PJ(it.x,it.h+.16,it.z);if(lbl&&s>8){ctx.font=`800 ${Math.max(7,s*.24)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fb923c';ctx.fillText(`🔥 ${Math.round(lvl*100)}%`,lbl[0],lbl[1])}
}
else if(it.k==='glp_tank'){
  if(!modelDrawn){
    box3(it.x-it.w*.34,it.z,.28,it.d*.7,0,.45,'#475569','#64748b','#334155');
    box3(it.x+it.w*.34,it.z,.28,it.d*.7,0,.45,'#475569','#64748b','#334155');
    box3(it.x,it.z,it.w,it.d,.42,it.h-.42,'#f8fafc','#ffffff','#cbd5e1');
    box3(it.x,it.z,it.w+.04,it.d+.04,.82,.26,'#ea580c','#fb923c','#c2410c');
  }
  const lbl=PJ(it.x,it.h*.62,it.z+it.d/2+.05);if(lbl&&s>5){ctx.font=`900 ${Math.max(7,s*.28)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('GLP · GAS',lbl[0],lbl[1])}
}
else if(it.k==='hover_parts'){
  if(!modelDrawn)box3(it.x,it.z,it.w*.85,it.d*.8,it.h*.34,.14,'#334155','#64748b','#1e293b');
  for(const sx of[-.25,.25]){
    if(!modelDrawn)box3(it.x+sx*it.w,it.z,it.w*.22,it.d*.48,it.h*.5,.22,'#1e293b','#475569','#0f172a');
    const light=PJ(it.x+sx*it.w,it.h*.72,it.z+it.d*.27);
    if(light){ctx.fillStyle='#5be7ef';ctx.beginPath();ctx.ellipse(light[0],light[1],Math.max(2,s*.11),Math.max(1,s*.045),0,0,7);ctx.fill()}
  }
}
else if(it.k==='carlift'&&!modelDrawn)box3(it.x,it.z,it.w,it.d,0,it.h,it.c,sh(it.c,1.18),sh(it.c,.78));
else if(it.k==='shower'){
  if(!modelDrawn){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.42,.15,zf),PJ(it.x+it.w*.42,.15,zf),PJ(it.x+it.w*.42,it.h-.2,zf),PJ(it.x-it.w*.42,it.h-.2,zf),'rgba(255,255,255,.82)')}
  if(pl.showeringUntil>tm){ctx.strokeStyle='rgba(56,189,248,.8)';ctx.lineWidth=2;for(let i=0;i<5;i++){const a=PJ(it.x+(i-2)*it.w*.16,it.h-.2,it.z),b=PJ(it.x+(i-2)*it.w*.16,.3,it.z);if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}}
}
else if(it.k==='server'){const zf=it.z+it.d/2+.02;for(let r=0;r<5;r++){const yy=.32+r*.36;if(!modelDrawn)quad(PJ(it.x-it.w*.38,yy,zf),PJ(it.x+it.w*.38,yy,zf),PJ(it.x+it.w*.38,yy+.2,zf),PJ(it.x-it.w*.38,yy+.2,zf),'#1e293b');const led=PJ(it.x+it.w*.22,yy+.1,zf);if(led){ctx.fillStyle=BLK?'#ef4444':((Math.floor(tm*4+r)%2)?'#38bdf8':'#22c55e');ctx.beginPath();ctx.arc(led[0],led[1],Math.max(1.5,s*.055),0,7);ctx.fill()}}}
else if(it.k==='slot'&&!modelDrawn){const zf=it.z+it.d/2+.02,on=!it.b||hasPower(it.b.int.id,it.b.sty);quad(PJ(it.x-it.w*.38,.78,zf),PJ(it.x+it.w*.38,.78,zf),PJ(it.x+it.w*.38,it.h-.22,zf),PJ(it.x-it.w*.38,it.h-.22,zf),on?'#fef08a':'#1e293b');if(on){const cols=['#ef4444','#22c55e','#38bdf8'];for(let i=0;i<3;i++){const rx=it.x-it.w*.22+i*it.w*.22;quad(PJ(rx-.07,.86,zf),PJ(rx+.07,.86,zf),PJ(rx+.07,1.2,zf),PJ(rx-.07,1.2,zf),cols[(i+Math.floor(tm*3))%3])}}const armP=PJ(it.x+it.w*.58,1.15,it.z);if(armP){ctx.fillStyle='#ef4444';ctx.beginPath();ctx.arc(armP[0],armP[1],Math.max(2.2,.09*s),0,7);ctx.fill();ctx.stroke()}}
else if(it.k==='tv'){const zf=it.z+it.d/2+.02,on=!it.obj3dId||(typeof OBJ3D!=='undefined'&&OBJ3D.ensure().instances[it.obj3dId]&&OBJ3D.ensure().instances[it.obj3dId].on);quad(PJ(it.x-it.w*.42,.15,zf),PJ(it.x+it.w*.42,.15,zf),PJ(it.x+it.w*.42,it.h-.1,zf),PJ(it.x-it.w*.42,it.h-.1,zf),on?'#38bdf8':'#0f172a')}
else if(it.k==='vitrina'&&!modelDrawn){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.44,.38,zf),PJ(it.x+it.w*.44,.38,zf),PJ(it.x+it.w*.44,it.h-.08,zf),PJ(it.x-it.w*.44,it.h-.08,zf),'rgba(186,230,253,.72)');['#ef4444','#facc15','#22c55e','#fb923c'].forEach((cc,i)=>{const px=it.x-it.w*.3+i*it.w*.2;quad(PJ(px-.08,.5,zf),PJ(px+.08,.5,zf),PJ(px+.08,.78,zf),PJ(px-.08,.78,zf),cc)})}
else if(it.k==='vault'&&!modelDrawn){const zf=it.z+it.d/2+.03,dl=PJ(it.x,it.h*.52,zf);if(dl){ctx.fillStyle='#94a3b8';ctx.beginPath();ctx.arc(dl[0],dl[1],Math.max(3,.24*s),0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(dl[0],dl[1],Math.max(1.5,.09*s),0,7);ctx.fill()}}
else if(it.k==='betta_tank'){const zf=it.z+it.d/2+.02;if(!modelDrawn)quad(PJ(it.x-it.w*.44,.35,zf),PJ(it.x+it.w*.44,.35,zf),PJ(it.x+it.w*.44,it.h-.08,zf),PJ(it.x-it.w*.44,it.h-.08,zf),'rgba(56,189,248,.82)');['#ef4444','#6366f1','#f59e0b'].forEach((fc,i)=>{const fx=it.x+Math.sin(tm*2.2+i*2.1)*it.w*.26,fy=.65+i*.14,fp=PJ(fx,fy,zf);if(fp){ctx.fillStyle=fc;ctx.beginPath();ctx.ellipse(fp[0],fp[1],Math.max(2,.09*s),Math.max(1.5,.055*s),0,0,7);ctx.fill()}})}
else if(!modelDrawn){
  if(it.k==='glp_pump'){
    const zf=it.z+it.d/2+.02;
    quad(PJ(it.x-.32,1.15,zf),PJ(it.x+.32,1.15,zf),PJ(it.x+.32,1.58,zf),PJ(it.x-.32,1.58,zf),'#0f172a');
    const sc2=PJ(it.x,1.38,zf+.02);if(sc2&&s>5){ctx.font=`800 ${Math.max(6,s*.2)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#4ade80';ctx.fillText('GLP',sc2[0],sc2[1])}
  }
  else if(it.k==='counter'){box3(it.x-it.w*.22,it.z,it.w*.38,it.d*.65,it.h,.42,'#bfe7f5','#e0f4fc','#9fd4ee');const g=PJ(it.x-it.w*.22,it.h+.16,it.z);if(g){ctx.fillStyle='#f4a261';for(let i=-1;i<=1;i++){ctx.beginPath();ctx.arc(g[0]+i*.16*s,g[1],.09*s,0,7);ctx.fill()}}}
  else if(it.k==='fridge'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.38,.3,zf),PJ(it.x+it.w*.38,.3,zf),PJ(it.x+it.w*.38,it.h-.15,zf),PJ(it.x-it.w*.38,it.h-.15,zf),'#9ad8f0');for(let r=0;r<3;r++){const y0=.55+r*.48;['#e63946','#2a9d8f','#ffb703','#3a86ff'].forEach((c,i)=>{const bx=it.x-it.w*.28+i*it.w*.18;quad(PJ(bx-.05,y0,zf),PJ(bx+.05,y0,zf),PJ(bx+.05,y0+.22,zf),PJ(bx-.05,y0+.22,zf),c)})}}
  else if(it.k==='speaker'){const zf=it.z+it.d/2+.02,pu=1+Math.sin(tm*11)*.08;for(const yy of[.45,.98]){const c=PJ(it.x,yy,zf);if(c){ctx.fillStyle='#111';ctx.beginPath();ctx.arc(c[0],c[1],.22*s*pu,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#555';ctx.beginPath();ctx.arc(c[0],c[1],.08*s*pu,0,7);ctx.fill()}}}
  else if(it.k==='bench'){box3(it.x-it.w*.28,it.z,.5,.4,it.h,.28,'#94a3b8','#cbd5e1','#64748b');box3(it.x+it.w*.25,it.z,.65,.45,it.h,.2,'#e63946','#ff6b6b','#b91c1c')}
  else if(it.k==='pump'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-.32,1.15,zf),PJ(it.x+.32,1.15,zf),PJ(it.x+.32,1.58,zf),PJ(it.x-.32,1.58,zf),'#fff3dc')}
  else if(it.k==='tires'){box3(it.x+.35,it.z+.15,.45,.45,it.h,.42,'#d00000','#ef233c','#9d0208')}
  else if(it.k==='bed'){box3(it.x-it.w*.28,it.z,it.w*.34,it.d*.82,it.h,.18,'#ffffff','#ffffff','#e5e5e5');box3(it.x+it.w*.12,it.z,it.w*.68,it.d*.94,it.h,.1,'#e63946','#ff6b6b','#c1121f')}
  else if(it.k==='desk'){box3(it.x-.25,it.z,.55,.45,it.h,.12,'#fff3dc','#ffffff','#d9c9a3');box3(it.x+.45,it.z,.42,.35,it.h,.22,'#2a9d8f','#52b788','#1d7066')}
  else if(it.k==='nightstand'){box3(it.x,it.z,.22,.22,it.h,.32,'#ffd166','#ffe89e','#e0a800')}
  else if(it.k==='grille'){const zf=it.z+it.d/2;for(let ix=-it.w*.45;ix<=it.w*.45;ix+=.35){const a=PJ(it.x+ix,it.h,zf),b2=PJ(it.x+ix,it.h+1.15,zf);if(a&&b2){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.stroke()}}const t0=PJ(it.x-it.w/2,it.h+1.15,zf),t1=PJ(it.x+it.w/2,it.h+1.15,zf);if(t0&&t1){ctx.beginPath();ctx.moveTo(t0[0],t0[1]);ctx.lineTo(t1[0],t1[1]);ctx.stroke()}}
  else if(it.k==='stairs'){
    const steps=6, tread=it.d/steps, rise=it.h/steps, near=it.z+it.d/2;
    box3(it.x,it.z,it.w*.96,it.d,0,.13,sh(it.c,.62),sh(it.c,.82),sh(it.c,.48));
    for(let i=0;i<steps;i++){
      const z=near-(i+.5)*tread;
      box3(it.x,z,it.w*.78,tread+.012,0,(i+1)*rise,sh(it.c,.83),sh(it.c,1.15),sh(it.c,.68));
      box3(it.x,z+tread*.38,it.w*.81,tread*.09,(i+1)*rise-.045,.045,sh(it.c,.52),sh(it.c,.82),sh(it.c,.43));
    }
    for(const side of[-1,1]){
      box3(it.x+side*it.w*.44,it.z,it.w*.09,it.d,0,.3,sh(it.c,.55),sh(it.c,.78),sh(it.c,.43));
      for(const zz of[-.34,.34])box3(it.x+side*it.w*.44,it.z+zz*it.d,it.w*.055,it.d*.055,.25,it.h*.82,'#475569','#94a3b8','#334155');
      const xa=it.x+side*it.w*.44,za=it.z-it.d*.34,zb=it.z+it.d*.34;
      const a=PJ(xa,it.h*.88,za),b=PJ(xa,.52,zb);
      if(a&&b){ctx.strokeStyle='#94a3b8';ctx.lineWidth=Math.max(1.2,s*.07);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
    }
    const mk2=PJ(it.x,it.h+.35,it.z);if(mk2&&s>6){ctx.font=`800 ${Math.max(8,s*.38)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fde047';ctx.strokeText(it.down?'▼':'▲',mk2[0],mk2[1]);ctx.fillText(it.down?'▼':'▲',mk2[0],mk2[1])}
  }
  else if(it.k==='door'){
    const frame=sh(it.c,.55),leaf=sh(it.c,1.1),zf=it.z+it.d/2+.025;
    box3(it.x,it.z,it.w,it.d,0,.09,frame,sh(it.c,.83),frame);
    for(const side of[-1,1])box3(it.x+side*it.w*.46,it.z,it.w*.09,it.d,0,it.h,frame,sh(it.c,.75),frame);
    box3(it.x,it.z,it.w,it.d,it.h-.13,.13,frame,sh(it.c,.82),frame);
    box3(it.x,it.z,it.w*.82,it.d*.55,.09,it.h-.22,leaf,sh(it.c,1.23),sh(it.c,.78));
    for(const yy of[.35,it.h*.55])box3(it.x,it.z+it.d*.3,it.w*.68,.025,yy,.055,sh(it.c,.64),sh(it.c,.9),sh(it.c,.55));
    const kn=PJ(it.x+it.w*.27,.94,zf);if(kn){ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(kn[0],kn[1],Math.max(2,s*.07),0,7);ctx.fill()}
  }
  else if(it.k==='table'){box3(it.x,it.z,it.w*1.06,it.d*1.06,it.h-.1,.12,sh(it.c,1.15),sh(it.c,1.25),sh(it.c,.85));for(const sx of[-.42,.42])box3(it.x+sx*it.w,it.z+it.d*.65,.34,.34,0,.42,'#475569','#64748b','#334155')}
  else if(it.k==='chest'){box3(it.x,it.z,it.w*.96,it.d*.92,it.h-.14,.18,sh(it.c,1.18),sh(it.c,1.3),sh(it.c,.8));const lk=PJ(it.x,it.h-.08,it.z+it.d/2+.03);if(lk){ctx.fillStyle='#ffd166';ctx.fillRect(lk[0]-.1*s,lk[1]-.08*s,.2*s,.16*s)}}
  else if(it.k==='sofa'){box3(it.x,it.z-it.d*.32,it.w,it.d*.32,it.h,.52,sh(it.c,.88),sh(it.c,1.08),sh(it.c,.72));box3(it.x-it.w*.42,it.z,it.w*.16,it.d,it.h,.28,sh(it.c,.92),sh(it.c,1.1),sh(it.c,.75));box3(it.x+it.w*.42,it.z,it.w*.16,it.d,it.h,.28,sh(it.c,.92),sh(it.c,1.1),sh(it.c,.75))}
  else if(it.k==='atm'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.36,1.02,zf),PJ(it.x+it.w*.36,1.02,zf),PJ(it.x+it.w*.36,1.58,zf),PJ(it.x-it.w*.36,1.58,zf),'#38bdf8');quad(PJ(it.x-it.w*.28,.65,zf),PJ(it.x+it.w*.28,.65,zf),PJ(it.x+it.w*.28,.94,zf),PJ(it.x-it.w*.28,.94,zf),'#94a3b8');const tp=PJ(it.x,1.76,zf);if(tp&&s>6){ctx.font=`900 ${Math.max(6,s*.24)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fef08a';ctx.fillText('ATM',tp[0],tp[1])}}
  else if(it.k==='bench_park'){box3(it.x,it.z-.22,it.w,.14,it.h,it.h*.55,'#78350f','#92400e','#451a03')}
  else if(it.k==='stove'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.34,.18,zf),PJ(it.x+it.w*.34,.18,zf),PJ(it.x+it.w*.34,it.h-.18,zf),PJ(it.x-it.w*.34,it.h-.18,zf),'#1e293b');for(const sx of[-.22,.22])box3(it.x+sx*it.w,it.z,.22,.22,it.h,.05,'#0f172a','#334155','#020617')}
  else if(it.k==='washer'){const zf=it.z+it.d/2+.02,c=PJ(it.x,it.h*.48,zf);if(c){ctx.fillStyle='#38bdf8';ctx.beginPath();ctx.arc(c[0],c[1],Math.max(2.5,.24*s),0,7);ctx.fill();ctx.stroke()}}
  else if(it.k==='ac_unit'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.4,it.h*.25,zf),PJ(it.x+it.w*.4,it.h*.25,zf),PJ(it.x+it.w*.4,it.h*.55,zf),PJ(it.x-it.w*.4,it.h*.55,zf),'#94a3b8')}
  else if(it.k==='fan'){const c=PJ(it.x,it.h-.25,it.z);if(c){ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.arc(c[0],c[1],Math.max(3,.28*s),0,7);ctx.fill();ctx.stroke()}}
  else if(it.k==='toilet'){box3(it.x,it.z-it.d*.26,it.w*.85,it.d*.36,it.h*.45,it.h*.55,'#f8fafc','#ffffff','#cbd5e1')}
  else if(it.k==='sink'){const zf=it.z+it.d/2+.02;box3(it.x,it.z-it.d*.2,.1,.1,it.h,.22,'#94a3b8','#cbd5e1','#64748b');quad(PJ(it.x-it.w*.35,it.h-.12,zf),PJ(it.x+it.w*.35,it.h-.12,zf),PJ(it.x+it.w*.35,it.h,zf),PJ(it.x-it.w*.35,it.h,zf),'#e0f2fe')}
  else if(it.k==='router'||it.k==='pos'){const zf=it.z+it.d/2+.02,ld=PJ(it.x,it.h*.65,zf);if(ld){ctx.fillStyle=BLK?'#ef4444':'#22c55e';ctx.beginPath();ctx.arc(ld[0],ld[1],Math.max(2,.07*s),0,7);ctx.fill()}}
  else if(it.k==='vending'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.35,.45,zf),PJ(it.x+it.w*.35,.45,zf),PJ(it.x+it.w*.35,it.h-.2,zf),PJ(it.x-it.w*.35,it.h-.2,zf),'#fef08a');quad(PJ(it.x-it.w*.28,.12,zf),PJ(it.x+it.w*.28,.12,zf),PJ(it.x+it.w*.28,.34,zf),PJ(it.x-it.w*.28,.34,zf),'#1e293b')}
  else if(it.k==='hydrant'){box3(it.x,it.z,it.w*.65,it.d*.65,it.h,.18,'#dc2626','#ef4444','#991b1b')}
  else if(it.k==='register'){const zf=it.z+it.d/2+.02;box3(it.x,it.z,it.w*.85,it.d*.75,it.h,.22,'#1e293b','#334155','#0f172a');quad(PJ(it.x-it.w*.28,it.h+.04,zf),PJ(it.x+it.w*.28,it.h+.04,zf),PJ(it.x+it.w*.28,it.h+.18,zf),PJ(it.x-it.w*.28,it.h+.18,zf),'#22c55e')}
  else if(it.k==='fusebox'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.35,.22,zf),PJ(it.x+it.w*.35,.22,zf),PJ(it.x+it.w*.35,it.h-.15,zf),PJ(it.x-it.w*.35,it.h-.15,zf),'#facc15')}
  else if(it.k==='generator'||it.k==='compressor'||it.k==='boiler'||it.k==='solar_panel'||it.k==='forklift'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.32,.25,zf),PJ(it.x+it.w*.32,.25,zf),PJ(it.x+it.w*.32,it.h-.2,zf),PJ(it.x-it.w*.32,it.h-.2,zf),'#1e293b')}
  else if(it.k==='wardrobe'||it.k==='shelf'||it.k==='rack'||it.k==='chair'||it.k==='files'||it.k==='plant'||it.k==='machine'||it.k==='box'||it.k==='bench'){const zf=it.z+it.d/2+.02;quad(PJ(it.x-it.w*.42,.22,zf),PJ(it.x+it.w*.42,.22,zf),PJ(it.x+it.w*.42,it.h-.12,zf),PJ(it.x-it.w*.42,it.h-.12,zf),sh(it.c,1.12));if(it.k==='plant'){const tp=PJ(it.x,it.h,zf);if(tp){ctx.fillStyle='#22c55e';ctx.beginPath();ctx.arc(tp[0],tp[1],Math.max(3,s*.14),0,7);ctx.fill()}}else if(it.k==='rack'||it.k==='shelf'||it.k==='files'){for(let yy=.35;yy<it.h-.15;yy+=.38){const l=PJ(it.x-it.w*.38,yy,zf),r=PJ(it.x+it.w*.38,yy,zf);if(l&&r){ctx.beginPath();ctx.moveTo(l[0],l[1]);ctx.lineTo(r[0],r[1]);ctx.stroke()}}}}
}
if(typeof SURFACE_SYS!=='undefined'&&SURFACE_SYS.supports(it))SURFACE_SYS.drawMounted(it,box3,quad,PJ,ctx,s,sh,tm,BLK);
if(tgt===it){const mk=PJ(it.x,it.h+.65+Math.sin(tm*6)*.08,it.z);if(mk){ctx.fillStyle='#ffb703';ctx.beginPath();ctx.moveTo(mk[0],mk[1]+.2*s);ctx.lineTo(mk[0]-.2*s,mk[1]-.15*s);ctx.lineTo(mk[0]+.2*s,mk[1]-.15*s);ctx.closePath();ctx.fill();ctx.stroke()}}
ctx.restore()}
function applyDeepConversationCamera(cx,cz0){
  const camera=window.DEEP_CONVERSATION_CAMERA&&window.DEEP_CONVERSATION_CAMERA.state;
  if(!camera)return[cx,cz0];
  if(!Number.isFinite(camera.baseCx))camera.baseCx=cx;
  if(!Number.isFinite(camera.baseCz0))camera.baseCz0=cz0;
  const elapsed=Math.max(0,tm-camera.startedAt);
  const t=clamp(elapsed/.65,0,1);
  const ease=t*t*(3-2*t);
  const np=camera.npc&&typeof pp==='function'?pp(camera.npc):[camera.target.x,camera.target.z];
  const nx=Number.isFinite(np[0])?np[0]:camera.target.x;
  const nz=Number.isFinite(np[1])?np[1]:camera.target.z;
  const px=pl.x,pz=pl.z;
  // Encuadre cinematográfico anclado directamente al NPC con el que conversas
  const isLand=(typeof SW==='number'?SW:1280)>=(typeof SH==='number'?SH:720);
  const zoomDist=isLand?3.5:4.4;
  const focusX=nx*.85+px*.15;
  // Anclar la profundidad al NPC (con margen mínimo de plano cercano respecto al jugador)
  const focusZ=Math.max(nz+zoomDist,pz+1.45);
  const npcDist=Math.max(2.0,focusZ-nz);
  if(typeof D==='number'&&typeof CH==='number'&&typeof hy==='number'&&typeof F==='number'&&typeof SH==='number'){
    if(!Number.isFinite(camera.baseD))camera.baseD=D;
    if(!Number.isFinite(camera.baseCH))camera.baseCH=CH;
    const footRatio=isLand?.82:.78;
    const targetCH=(SH*footRatio-hy)*npcDist/F;
    D=camera.baseD+(npcDist-camera.baseD)*ease;
    CH=camera.baseCH+(targetCH-camera.baseCH)*ease;
  }
  pl.fx=nx>=px?1:-1;
  if(camera.npc){
    camera.npc.fx=-pl.fx;
    camera.npc.bk=false;
    camera.npc.fm='f';
  }
  if(typeof anm==='function'){
    anm(pl,'talk',.8);
    if(camera.npc)anm(camera.npc,'talk',1.0);
  }
  return[camera.baseCx+(focusX-camera.baseCx)*ease,camera.baseCz0+(focusZ-camera.baseCz0)*ease];
}
function applyStreetFightCamera(cx,cz0){
  if(typeof STREET_FIGHT_ENGINE==='undefined'||!STREET_FIGHT_ENGINE.isActive())return[cx,cz0];
  const cam=STREET_FIGHT_ENGINE.getCameraContext&&STREET_FIGHT_ENGINE.getCameraContext();
  if(!cam||!cam.playerPos||!cam.enemyPos)return[cx,cz0];
  const blend=clamp(cam.blend||0,0,1);
  const ease=blend*blend*(3-2*blend);
  const midX=(cam.playerPos.x+cam.enemyPos.x)*0.5;
  const midZ=(cam.playerPos.z+cam.enemyPos.z)*0.5;
  const sep=Math.hypot(cam.enemyPos.x-cam.playerPos.x,cam.enemyPos.z-cam.playerPos.z);
  const targetCz0=Math.max(midZ+Math.max(3.6,sep*1.25+2.6),cam.playerPos.z+2.2);
  return[cx+(midX-cx)*ease,cz0+(targetCz0-cz0)*ease];
}
function drawFloorDivider(w){
  const [x0,z0,x1,z1,h,color]=w,ww=x1-x0,dd=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
  const alongZ=dd>=ww,trim=sh(color,.62),highlight=sh(color,1.18);
  ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=1.1;
  box3(x,z,ww,dd,0,h,color,highlight,sh(color,.8));
  box3(x,z,ww+.06,dd+.06,0,.17,trim,sh(color,.9),sh(color,.52));
  box3(x,z,ww+.08,dd+.08,h-.1,.1,trim,highlight,sh(color,.58));
  for(const end of[-1,1]){
    const px=alongZ?x:x+end*ww*.48,pz=alongZ?z+end*dd*.48:z;
    box3(px,pz,alongZ?ww+.1:.1,alongZ?.1:dd+.1,0,h,sh(color,.88),highlight,trim);
  }
  ctx.restore();
}
function drawFloor(f,night){const fl=upFloor,hw=fl.w/2,hd=fl.d/2,h=fl.h;
if(draw.cx===undefined){draw.cx=pl.x;draw.cz=pl.z}draw.cx+=(pl.x-draw.cx)*.14;draw.cz+=(pl.z-draw.cz)*.14;
let cx=draw.cx,cz0=draw.cz+D;
const conversationCamera=applyDeepConversationCamera(cx,cz0);cx=conversationCamera[0];cz0=conversationCamera[1];const sfCamera=applyStreetFightCamera(cx,cz0);cx=sfCamera[0];cz0=sfCamera[1];if(typeof CINEMATICS!=='undefined'&&CINEMATICS.isActive()){const cineCam=CINEMATICS.get2DCamera(cx,cz0);cx=cineCam[0];cz0=cineCam[1]}CX=cx;CZ0=cz0;
const bg=ctx.createLinearGradient(0,0,0,SH);bg.addColorStop(0,'#171b26');bg.addColorStop(1,'#0b0e16');ctx.fillStyle=bg;ctx.fillRect(0,0,SW,SH);
ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=1.5;
// Piso 3D por cuarto / zona con patrón de losetas o tablones de madera en perspectiva
const flFloorTint={wood:'#b8824d',tile:'#dbe5ec',marble:'#e2e8f0',check:'#cbd5e1',terracotta:'#d98664',concrete:'#94a3b8'}[fl.fl||''];
for(const zn of fl.zones){const x0=zn.x,x1=zn.x+zn.w,z0=zn.z,z1=zn.z+zn.d;
  const lb=String(zn.lb||'');
  const isBath=/ba[nñ]o|spa|cl[ií]nic|emergencia|celda|servid/i.test(lb);
  const zoneFloorTint={wood:'#b8824d',tile:'#dbe5ec',marble:'#e2e8f0',check:'#cbd5e1',terracotta:'#d98664',concrete:'#94a3b8'}[zn.floorType||''];
  const zCol=zn.floorCol||zoneFloorTint||((flFloorTint&&!isBath)?flFloorTint:zn.c);
  quad(PJ(x0,0,z1),PJ(x1,0,z1),PJ(x1,0,z0),PJ(x0,0,z0),zCol);
  ctx.save();
  ctx.strokeStyle=isBath?'rgba(51,65,85,.18)':'rgba(69,26,3,.16)';
  ctx.lineWidth=.85;
  const stepZ=zn.floorType==='wood'?.58:zn.floorType==='marble'?1.15:isBath?.95:.72;
  for(let gz=z0+stepZ;gz<z1-.05;gz+=stepZ){
    const l0=PJ(x0,.01,gz),l1=PJ(x1,.01,gz);
    if(l0&&l1){ctx.beginPath();ctx.moveTo(l0[0],l0[1]);ctx.lineTo(l1[0],l1[1]);ctx.stroke()}
  }
  const stepX=zn.floorType==='wood'?1.8:zn.floorType==='marble'?1.15:isBath?.95:1.65;
  for(let gx=x0+stepX;gx<x1-.05;gx+=stepX){
    const l0=PJ(gx,.01,z0),l1=PJ(gx,.01,z1);
    if(l0&&l1){ctx.beginPath();ctx.moveTo(l0[0],l0[1]);ctx.lineTo(l1[0],l1[1]);ctx.stroke()}
  }
  ctx.restore();
  const cp=PJ(x0+zn.w/2,.05,z1-.55);if(cp){ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillText(zn.lb,cp[0],cp[1])}}
// Paredes exteriores del diorama (fondo + laterales + cielo raso + zócalos y cornisas)
const z0=-hd,z1=Math.min(hd,CZ0-.75),b0=PJ(-hw,0,z0),b1=PJ(hw,0,z0),b2=PJ(hw,h,z0),b3=PJ(-hw,h,z0);
const f0=PJ(-hw,0,z1),f1=PJ(hw,0,z1),f2=PJ(hw,h,z1),f3=PJ(-hw,h,z1),s0=F/(CZ0-z0);
const flWc=(fl&&typeof fl.wc==='string'&&fl.wc)?fl.wc:'#efe3ce';
const flTrim=sh(flWc,.72),flCrown=sh(flWc,.80);
if(b0&&b1&&b2&&b3){
  quad(b0,b1,b2,b3,flWc);
  quad(b0,b1,PJ(hw,.24,z0),PJ(-hw,.24,z0),flTrim);
  quad(PJ(-hw,h-.14,z0),PJ(hw,h-.14,z0),b2,b3,flCrown);
  quad(b0,b1,PJ(hw,.02,z0+.42),PJ(-hw,.02,z0+.42),'rgba(15,23,42,.13)');
}
if(b0&&f0&&f3&&b3){
  quad(b0,f0,f3,b3,sh(flWc,.86));
  quad(b0,f0,PJ(-hw,.24,z1),PJ(-hw,.24,z0),sh(flTrim,.9));
  quad(PJ(-hw,h-.14,z0),PJ(-hw,h-.14,z1),f3,b3,sh(flCrown,.92));
}
if(b1&&f1&&f2&&b2){
  quad(b1,f1,f2,b2,sh(flWc,.78));
  quad(b1,f1,PJ(hw,.24,z1),PJ(hw,.24,z0),sh(flTrim,.82));
  quad(PJ(hw,h-.14,z0),PJ(hw,h-.14,z1),f2,b2,sh(flCrown,.85));
}
if(b2&&b3&&f2&&f3)quad(b3,b2,f2,f3,sh(flWc,.64));
// Ventanas traseras con cristal luminoso, reflejo diagonal, cielo/mar/lluvia exterior y marco 3D
const wCol=flash>.15?'#e0f2fe':night?'#132238':(fl.id==='hotel_p2'?'#22d3ee':fl.win);
for(const wx of[-hw*.58,0,hw*.58]){
  const p0=PJ(wx-1.3,1.3,z0),p1=PJ(wx+1.3,1.3,z0),p2=PJ(wx+1.3,2.6,z0),p3=PJ(wx-1.3,2.6,z0);
  quad(p0,p1,p2,p3,wCol);
  if(p0&&p1&&p2&&p3){
    // Reflejo diagonal sutil en el cristal (sin ctx.filter blur que oscurecía y frenaba)
    const g0=[p3[0]+(p2[0]-p3[0])*.12,p3[1]],g1=[p3[0]+(p2[0]-p3[0])*.36,p3[1]];
    const g2=[p0[0]+(p1[0]-p0[0])*.20,p0[1]],g3=[p0[0]+(p1[0]-p0[0])*.02,p0[1]];
    ctx.fillStyle=night?'rgba(148,163,184,.14)':'rgba(255,255,255,.32)';
    ctx.beginPath();ctx.moveTo(g0[0],g0[1]);ctx.lineTo(g1[0],g1[1]);ctx.lineTo(g2[0],g2[1]);ctx.lineTo(g3[0],g3[1]);ctx.closePath();ctx.fill();
    if(RAIN>.15){ctx.strokeStyle='rgba(200,235,255,.62)';ctx.lineWidth=1;for(let k=0;k<3;k++){const t2=((tm*2.4+k*.33)%1),rx=p3[0]+(p2[0]-p3[0])*(.2+k*.3),ry=p3[1]+(p0[1]-p3[1])*t2;ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-3,Math.min(p0[1],ry+7));ctx.stroke()}ctx.strokeStyle=OL;ctx.lineWidth=1.5}
    if((f>.15&&RAIN<.6)||flash>.15){const s0p=PJ(wx-1.5,.04,z0+2.4),s1p=PJ(wx+1.5,.04,z0+2.4);if(s0p&&s1p){ctx.fillStyle=flash>.15?`rgba(220,245,255,${(flash*.26).toFixed(2)})`:`rgba(255,244,205,${(.16*f*(1-RAIN*.5)).toFixed(2)})`;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p1[0],p1[1]);ctx.lineTo(s1p[0],s1p[1]);ctx.lineTo(s0p[0],s0p[1]);ctx.closePath();ctx.fill()}}
    const frame=fl.id==='apto_ciudad'||fl.id==='consorcio_p2'?'#64748b':'#8d6e53';
    box3(wx,z0+.055,2.76,.11,1.27,.1,frame,sh(frame,1.22),sh(frame,.75));
    box3(wx,z0+.055,2.76,.11,2.56,.1,frame,sh(frame,1.22),sh(frame,.75));
    for(const sx of[-1,0,1])box3(wx+sx*1.33,z0+.055,.08,.11,1.3,1.3,frame,sh(frame,1.22),sh(frame,.75));
  }
}
// Lámparas colgantes de techo por cuarto/zona (reflejan cortes eléctricos reales de tu vivienda)
const coolFl=fl.id==='consorcio_p2'||fl.id==='taller_back'||fl.id==='clinica_p2'||fl.id==='comisaria_p2'||fl.id==='apto_ciudad';
const isHomeFl=fl.id==='cuarto_p2'||fl.id==='casa_barrio'||fl.id==='apto_ciudad';
const flHasPwr=isHomeFl?homePower(fl.id):!BLK;
const flLights=[];
for(const zn of fl.zones){if(zn.d<3.6&&fl.zones.length>2)continue;const lx=zn.x+zn.w/2,lz=zn.z+zn.d*.45,lp=PJ(lx,h-.42,lz),lt=PJ(lx,h,lz);
  if(lp&&lt){const ls=F/(CZ0-lz);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,ls*.04);ctx.beginPath();ctx.moveTo(lt[0],lt[1]);ctx.lineTo(lp[0],lp[1]);ctx.stroke();const lit=flHasPwr;ctx.fillStyle='#334155';ctx.beginPath();ctx.ellipse(lt[0],lt[1],Math.max(2,ls*.16),Math.max(1,ls*.05),0,0,7);ctx.fill();ctx.fillStyle=coolFl?'#475569':'#78350f';ctx.beginPath();ctx.moveTo(lp[0]-ls*.28,lp[1]+ls*.04);ctx.lineTo(lp[0]+ls*.28,lp[1]+ls*.04);ctx.lineTo(lp[0]+ls*.12,lp[1]-ls*.16);ctx.lineTo(lp[0]-ls*.12,lp[1]-ls*.16);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=lit?(coolFl?'#e0f7ff':'#ffe680'):'#475569';ctx.beginPath();ctx.arc(lp[0],lp[1]+ls*.06,Math.max(2.4,ls*.13),0,7);ctx.fill();ctx.stroke();if(lit)flLights.push([lp[0],lp[1]+ls*.06,ls*4.8,coolFl?'rgba(175,232,255,.32)':'rgba(255,222,145,.36)'])}}
ctx.restore();
// Z-sort de tabiques, muebles, NPCs y jugador
const L=[],P=(x,z)=>{const zd=CZ0-z;return zd>.6&&zd<50?[SW/2+(x-cx)*F/zd,hy+CH*F/zd,F/zd]:null};
for(const w of fl.walls)L.push([w[3],()=>drawFloorDivider(w)]);
if(fl.id==='comisaria_p2'&&S.jail>0){L.push([1.75,()=>{ctx.save();ctx.strokeStyle='#0f172a';ctx.lineWidth=2.5;for(let bx=-8.6;bx<=0;bx+=.65){const b0=PJ(bx,0,1.7),b1=PJ(bx,3.05,1.7);if(b0&&b1){ctx.beginPath();ctx.moveTo(b0[0],b0[1]);ctx.lineTo(b1[0],b1[1]);ctx.stroke()}}const h0=PJ(-8.8,2.95,1.7),h1=PJ(.1,2.95,1.7);if(h0&&h1){ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(h0[0],h0[1]);ctx.lineTo(h1[0],h1[1]);ctx.stroke()}ctx.restore()}])}
for(const it of fl.st.concat(typeof HOME!=='undefined'?HOME.floorObjects(fl.id):[])){if(CZ0-(it.z-it.d/2)<=.6)continue;L.push([it.z+it.d/2,()=>furn(it)])}
for(const n of fl.npcs)L.push([n.z,()=>{const a=P(n.x,n.z);if(a){const sc=a[2]*.82,talking=isTalkingToPlayer(n),nAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(n,{locId:fl.id,hygiene:n.L&&n.L.y,dirty:n.L&&n.L.clothesDirty}):'',nAnim=typeof resolveEntityAnim==='function'?resolveEntityAnim(n,{mv:0,talking,ambient:nAmb}):(n.at>tm?n.aa:undefined);sprite(n.c,a[0],a[1],sc,n.k,0,n.fx||1,0,talking,nAnim,false,'f',false,undefined,{actor:n,spatial:{buildingId:inBld&&inBld.id||null,floorId:upFloor&&(upFloor.id||upFloor.floorId)||null}});if(a[2]>10){ctx.font=`700 ${Math.max(8,sc*.45)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=3;ctx.strokeText(n.n,a[0],a[1]-sc*2.5);ctx.fillText(n.n,a[0],a[1]-sc*2.5)}}}]);
if(typeof WORLD_ITEMS!=='undefined')WORLD_ITEMS.draw(L,P);
if(typeof ANIMALIA!=='undefined')ANIMALIA.drawFloorExtras(L,P,fl.id);
if(typeof MP_LOCAL!=='undefined')MP_LOCAL.drawFloorPlayers(L,P,fl.id);
const bedSlp=pl.bedSleep&&pl.bedSleep.until>tm?pl.bedSleep:null;
if(!bedSlp&&pl.bedSleep)pl.bedSleep=null;
L.push([bedSlp?(bedSlp.z+bedSlp.d/2+.08):pl.z,()=>{const rx=bedSlp?bedSlp.x:pl.x,rz=bedSlp?bedSlp.z:pl.z,a=P(rx,rz);if(a&&!(pl.showeringUntil>tm)){const sc=a[2]*.82*(typeof HOME_LIFE!=='undefined'?HOME_LIFE.spriteScale():1),py=bedSlp?(a[1]-bedSlp.h*a[2]*1.05):a[1],talking=!!(cur&&cur.k!==undefined),sprinting=(run||K.shift||gpButtons[6]||gpButtons[7])&&!S.inj,aiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming),pAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(pl,{locId:fl.id,hygiene:S.y,dirty:S.wardrobe&&S.wardrobe.dirty}):'',pAnim=bedSlp?'sleep':(typeof resolveEntityAnim==='function'?resolveEntityAnim(pl,{mv:pl.mv,talking,tired:S.e<20||!!S.inj,sprinting,aiming,ambient:pAmb}):(pl.at>tm?pl.aa:pl.pose?pl.pose:(S.e<20||S.inj)?'tired':pl.mv?(sprinting?'run':'walk'):undefined));sprite(plColor(),a[0],py,sc,9,bedSlp?0:pl.mv,bedSlp?1:(pl.fx>=0?1:-1),!bedSlp&&pl.mv?Math.abs(Math.sin(tm*10))*.12:0,talking,pAnim,bedSlp?false:pl.bk,bedSlp?'s':(pl.pose?pl.fm:pl.spriteView||pl.fm),false,undefined,{actor:pl,id:'player',role:'player',appearanceVersion:JSON.stringify(S.wardrobe),spatial:{buildingId:inBld&&inBld.id||null,floorId:upFloor&&(upFloor.id||upFloor.floorId)||null}})}}]);
L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());
if(typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active){const pv=PHYS.previewDecorPos(),g0=PJ(pv.x,0,pv.z);if(g0){ctx.save();ctx.strokeStyle=pv.valid?'#34d399':'#f43f5e';ctx.fillStyle=pv.valid?'rgba(52,211,153,.28)':'rgba(244,63,94,.28)';ctx.lineWidth=2;const s0=F/(CZ0-pv.z);ctx.fillRect(g0[0]-PHYS.decorMode.w*s0/2,g0[1]-PHYS.decorMode.h*s0,PHYS.decorMode.w*s0,PHYS.decorMode.h*s0);ctx.strokeRect(g0[0]-PHYS.decorMode.w*s0/2,g0[1]-PHYS.decorMode.h*s0,PHYS.decorMode.w*s0,PHYS.decorMode.h*s0);ctx.restore()}}
// Iluminación real interior: penumbra en apagón/corte + linterna del teléfono o halos cálidos de lámparas
const dk=!flHasPwr?.48:(night?.14:0);if(dk>0){ctx.fillStyle=`rgba(10,16,38,${dk})`;ctx.fillRect(0,0,SW,SH)}
ctx.globalCompositeOperation='lighter';
if(flHasPwr){for(const g of flLights){const g2=ctx.createRadialGradient(g[0],g[1],0,g[0],g[1],g[2]);g2.addColorStop(0,g[3]);g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(g[0]-g[2],g[1]-g[2],g[2]*2,g[2]*2)}}
else{const pa=P(pl.x,pl.z);if(pa){const flOn=!!(S.flashlightOn&&S.inv.includes('linterna')&&(S.flashlightBat===undefined||S.flashlightBat>0));const rL=pa[2]*(flOn?7.2:3.8),g2=ctx.createRadialGradient(pa[0],pa[1]-pa[2]*.9,0,pa[0],pa[1]-pa[2]*.9,rL);g2.addColorStop(0,flOn?'rgba(255,250,220,.72)':'rgba(255,236,185,.45)');g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(pa[0]-rL,pa[1]-pa[2]*.9-rL,rL*2,rL*2)}}
ctx.globalCompositeOperation='source-over';
// Rótulo superior de la planta
if(b0&&b1){const tp=PJ(0,h+.35,z0);if(tp){ctx.font=`800 ${Math.max(9,s0*.42)}px system-ui`;ctx.textAlign='center';const tw=ctx.measureText(fl.n).width+12;ctx.fillStyle='#fff3dc';ctx.strokeStyle=OL;ctx.lineWidth=1.5;ctx.fillRect(tp[0]-tw/2,tp[1]-11,tw,18);ctx.strokeRect(tp[0]-tw/2,tp[1]-11,tw,18);ctx.fillStyle=OL;ctx.fillText(fl.n,tp[0],tp[1]+2)}}
if(fadeA>.02){ctx.fillStyle=`rgba(10,14,22,${fadeA.toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
GL.length=0}

let WORLD3D_MODE=false;
let WORLD3D_GRID_VISIBLE=true;
try{WORLD3D_MODE=localStorage.getItem('islacero_world3d')==='1'}catch(e){}
function setWorld3DMode(enabled,persist){
  WORLD3D_MODE=!!enabled;
  if(persist!==false)try{localStorage.setItem('islacero_world3d',WORLD3D_MODE?'1':'0')}catch(e){}
  if(typeof rebakeGround==='function')rebakeGround();
  return WORLD3D_MODE;
}
function isWorld3DMode(){return WORLD3D_MODE}
function toggleWorld3D(){return setWorld3DMode(!WORLD3D_MODE)}
function setWorld3DGridVisible(visible){WORLD3D_GRID_VISIBLE=!!visible;return WORLD3D_GRID_VISIBLE}
function isWorld3DGridVisible(){return WORLD3D_GRID_VISIBLE}
function drawWorld3DCells(cx,cz0){
  const halfX=86,halfZ=90;
  const x0=cx-halfX,x1=cx+halfX,z0=cz0-halfZ,z1=cz0+halfZ;
  ctx.save();
  ctx.lineWidth=1;
  ctx.strokeStyle='rgba(15,23,42,.28)';

  // Superficie física 3D por coordenadas reales: sin textura ni suelo Mode 7.
  ctx.beginPath();
  ctx.rect(0,hy,SW,SH-hy);
  ctx.clip();
  ctx.fillStyle='#7d8c66';
  ctx.fillRect(0,hy,SW,SH-hy);

  if(typeof WSD!=='undefined'){
    WSD.ensure();
    const parcels=Object.values(WSD.parcels||{});
    for(const p of parcels){
      if(p.bounds.x1<x0||p.bounds.x0>x1||p.bounds.z1<z0||p.bounds.z0>z1)continue;
      const fill=p.terrain==='vial'?'#4f5968':p.restricted?'rgba(34,197,94,.38)':p.status==='ocupada'?'rgba(251,191,36,.30)':p.status==='reservada'?'rgba(56,189,248,.26)':'rgba(148,163,184,.18)';
      const aa=PJ(p.bounds.x0,0,p.bounds.z0),ab=PJ(p.bounds.x1,0,p.bounds.z0),ac=PJ(p.bounds.x1,0,p.bounds.z1),ad=PJ(p.bounds.x0,0,p.bounds.z1);
      if(!aa||!ab||!ac||!ad)continue;
      ctx.beginPath();ctx.moveTo(aa[0],aa[1]);ctx.lineTo(ab[0],ab[1]);ctx.lineTo(ac[0],ac[1]);ctx.lineTo(ad[0],ad[1]);ctx.closePath();
      ctx.fillStyle=fill;ctx.fill();
      ctx.strokeStyle=p.restricted?'rgba(34,197,94,.55)':'rgba(71,85,105,.42)';
      ctx.stroke();
    }
  }

  if(!WORLD3D_GRID_VISIBLE){ctx.restore();return}
  const grid=(typeof WSD!=='undefined'&&WSD.GRID)?WSD.GRID:null;
  const cs=(grid&&grid.cellSize)||2;
  const ss=(grid&&grid.subCellSize)?grid.subCellSize():cs/4;
  const gx0=Math.floor(x0/ss)*ss,gx1=Math.ceil(x1/ss)*ss,gz0=Math.floor(z0/ss)*ss,gz1=Math.ceil(z1/ss)*ss;
  ctx.strokeStyle='rgba(30,41,59,.16)';
  ctx.lineWidth=1;
  for(let gx=gx0;gx<=gx1;gx+=ss){
    const a=PJ(gx,0,gz0),b=PJ(gx,0,gz1);
    if(!a||!b)continue;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  }
  for(let gz=gz0;gz<=gz1;gz+=ss){
    const a=PJ(x0,0,gz),b=PJ(x1,0,gz);
    if(!a||!b)continue;
    ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
  }
  const mx0=Math.floor(x0/cs)*cs,mx1=Math.ceil(x1/cs)*cs,mz0=Math.floor(z0/cs)*cs,mz1=Math.ceil(z1/cs)*cs;
  ctx.strokeStyle='rgba(15,23,42,.48)';
  ctx.lineWidth=1.8;
  for(let gx=mx0;gx<=mx1;gx+=cs){const a=PJ(gx,0,mz0),b=PJ(gx,0,mz1);if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
  for(let gz=mz0;gz<=mz1;gz+=cs){const a=PJ(mx0,0,gz),b=PJ(mx1,0,gz);if(a&&b){ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}}
  ctx.restore();
}
function interiorFocusStrength(b,x,z){if(!b||!b.int)return 0;const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2;if(x<=x0||x>=x1||z<=z0||z>=z1)return 0;const side=b.int.entrySide||'north',depth=side==='south'?z-z0:side==='east'?x1-x:side==='west'?x-x0:z1-z;return clamp(depth/1.4,0,1)*clamp(b.open||0,0,1)}
function playerViewBlocked(cx,cz,px,pz,objects){
  const dx=px-cx,dz=pz-cz;
  for(const o of objects){
    if(!o||!o.w||!o.d||!o.h||o.open>.65)continue;
    const x0=o.x-o.w/2,x1=o.x+o.w/2,z0=o.z-o.d/2,z1=o.z+o.d/2;
    if(cx>x0&&cx<x1&&cz>z0&&cz<z1)continue;
    if(px>x0&&px<x1&&pz>z0&&pz<z1&&o.open>.15)continue;
    let enter=0,leave=1;
    for(const [start,delta,min,max] of [[cx,dx,x0,x1],[cz,dz,z0,z1]]){
      if(Math.abs(delta)<1e-6){if(start<min||start>max){enter=2;break}continue}
      const a=(min-start)/delta,b=(max-start)/delta;
      enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));
    }
    if(enter>=leave||enter>=.98||leave<=.02)continue;
    // La cámara está a CH metros: un obstáculo bajo no tapa el torso.
    if(o.h<CH+(1.1-CH)*Math.min(leave,.98))continue;
    return true;
  }
  return false;
}
let playerOcclusionFade=0;
function drawPlayerOcclusionCue(x,y,s,alpha,ridingNow){
  const u=clamp(s,4,42);ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha;
  ctx.strokeStyle='#b8f3ff';ctx.fillStyle='rgba(47,166,204,.18)';ctx.lineWidth=Math.max(1.5,u*.055);
  ctx.beginPath();ctx.ellipse(0,0,u*.58,u*.18,0,0,7);ctx.fill();ctx.stroke();
  if(ridingNow){ctx.beginPath();ctx.arc(0,-u*.7,u*.44,0,7);ctx.fill();ctx.stroke()}
  else{ctx.beginPath();ctx.arc(0,-u*2.35,u*.34,0,7);ctx.moveTo(-u*.36,-u*1.83);ctx.lineTo(u*.36,-u*1.83);ctx.lineTo(u*.29,-u*.86);ctx.lineTo(-u*.29,-u*.86);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-u*.18,-u*.86);ctx.lineTo(-u*.25,-u*.15);ctx.moveTo(u*.18,-u*.86);ctx.lineTo(u*.25,-u*.15);ctx.stroke()}
  ctx.restore();
}
const AERIAL_CAM={x:0,z:0,ppm:16,rot:0,lookX:0,lookZ:0,init:false,lastT:0};
function resetAerialCam(x,z,a){
  const basePpm=Math.min(SW,SH)/(SW>=SH?23:20);
  AERIAL_CAM.x=x;AERIAL_CAM.z=z;AERIAL_CAM.ppm=basePpm;
  AERIAL_CAM.rot=typeof getDriveMode==='function'&&getDriveMode()==='rotary'?(a-Math.PI):0;
  AERIAL_CAM.lookX=0;AERIAL_CAM.lookZ=0;AERIAL_CAM.init=true;AERIAL_CAM.lastT=tm;
}
function drawTopDownVehicle(x,z,rot,t,col,len,wd,opts){
  const o=opts||{};
  const isCar=t==='car'||t==='truck'||t==='bus';
  const L=len||(t==='bus'?7:t==='truck'?6:t==='car'?3.8:t==='moto'?2.1:1.75);
  const W=wd||(t==='bus'?2.3:t==='truck'?2.1:t==='car'?1.72:t==='moto'?.82:.62);
  const c=col||'#3b82f6';
  ctx.save();
  ctx.translate(x,z);
  ctx.rotate(rot);
  // Sombra y halo de levitación
  if(o.hover){
    const pulse=.23+.065*Math.sin(tm*2.8+(o.phase||0));
    ctx.fillStyle=`rgba(56,189,248,${pulse.toFixed(2)})`;
    ctx.beginPath();ctx.ellipse(0,0,W*.68,L*.58,0,0,7);ctx.fill();
  }
  ctx.fillStyle='rgba(8,12,20,.34)';
  const gap=o.hover?.12+.055*Math.sin(tm*2.8+(o.phase||0)):0;
  ctx.beginPath();ctx.ellipse(.1+gap,.12+gap,W*(.52+gap*.3),L*.52,0,0,7);ctx.fill();
  // Cono de faros delanteros (nariz apunta hacia -Y)
  if(o.headlights){
    const grd=ctx.createLinearGradient(0,-L*.48,0,-L*.48-7.5);
    grd.addColorStop(0,'rgba(255,248,196,.42)');
    grd.addColorStop(1,'rgba(255,248,196,0)');
    ctx.fillStyle=grd;
    ctx.beginPath();
    ctx.moveTo(-W*.34,-L*.46);ctx.lineTo(W*.34,-L*.46);
    ctx.lineTo(W*1.65,-L*.46-7.5);ctx.lineTo(-W*1.65,-L*.46-7.5);
    ctx.closePath();ctx.fill();
  }
  ctx.lineWidth=.11;ctx.strokeStyle=OL;
  if(isCar){
    const r=Math.min(.32,W*.22);
    const rrPath=(x0,y0,w0,h0,rad)=>{
      ctx.beginPath();ctx.moveTo(x0+rad,y0);ctx.lineTo(x0+w0-rad,y0);ctx.quadraticCurveTo(x0+w0,y0,x0+w0,y0+rad);
      ctx.lineTo(x0+w0,y0+h0-rad);ctx.quadraticCurveTo(x0+w0,y0+h0,x0+w0-rad,y0+h0);
      ctx.lineTo(x0+rad,y0+h0);ctx.quadraticCurveTo(x0,y0+h0,x0,y0+h0-rad);
      ctx.lineTo(x0,y0+rad);ctx.quadraticCurveTo(x0,y0,x0+rad,y0);ctx.closePath();
    };
    ctx.fillStyle=c;rrPath(-W/2,-L/2,W,L,r);ctx.fill();ctx.stroke();
    // Parabrisas y techo
    if(t==='bus'){
      ctx.fillStyle='#1e293b';ctx.fillRect(-W*.42,-L*.46,W*.84,L*.13);
      ctx.fillStyle=sh(c,1.14);ctx.fillRect(-W*.42,-L*.3,W*.84,L*.74);
      ctx.fillStyle='#e2e8f0';ctx.fillRect(-W*.24,-L*.18,W*.48,L*.14);ctx.fillRect(-W*.24,L*.12,W*.48,L*.14);
    }else if(t==='truck'){
      ctx.fillStyle='#1e293b';ctx.fillRect(-W*.4,-L*.44,W*.8,L*.14);
      ctx.fillStyle=sh(c,.88);ctx.fillRect(-W*.46,-L*.14,W*.92,L*.6);ctx.strokeRect(-W*.46,-L*.14,W*.92,L*.6);
      if(o.amb){ctx.fillStyle='#ef4444';ctx.fillRect(-W*.1,L*.08,W*.2,L*.24);ctx.fillRect(-W*.24,L*.16,W*.48,L*.08)}
    }else{
      // Parabrisas delantero y trasero
      ctx.fillStyle='#1e293b';
      ctx.fillRect(-W*.39,-L*.28,W*.78,L*.19);
      ctx.fillRect(-W*.36,L*.16,W*.72,L*.14);
      // Techo
      ctx.fillStyle=sh(c,1.16);
      ctx.fillRect(-W*.38,-L*.09,W*.76,L*.25);
      ctx.strokeRect(-W*.38,-L*.09,W*.76,L*.25);
    }
    // Faros y luces de freno
    ctx.fillStyle='#fef08a';
    ctx.fillRect(-W*.4,-L*.5,W*.22,.14);ctx.fillRect(W*.18,-L*.5,W*.22,.14);
    ctx.fillStyle=o.braking?'#ff2e4c':'#991b1b';
    ctx.fillRect(-W*.4,L*.5-.14,W*.24,.14);ctx.fillRect(W*.16,L*.5-.14,W*.24,.14);
    if(o.cop){
      const flashBlue=Math.floor(tm*9)%2===0;
      ctx.fillStyle=flashBlue?'#38bdf8':'#ef4444';ctx.fillRect(-W*.32,-L*.02,W*.3,.18);
      ctx.fillStyle=flashBlue?'#ef4444':'#38bdf8';ctx.fillRect(W*.02,-L*.02,W*.3,.18);
    }
  }else{
    // Plataforma y bandas luminosas
    const deck=W*(t==='moto'?.9:.55);
    ctx.fillStyle=c;ctx.fillRect(-deck/2,-L*.44,deck,L*.88);
    ctx.fillStyle='#334155';ctx.fillRect(-deck*.38,-L*.28,deck*.76,L*.66);
    ctx.fillStyle='#5be7ef';ctx.fillRect(-deck/2,L*.31,deck,.06);
    if(t==='moto'){
      ctx.fillStyle='#1e293b';ctx.fillRect(-.33,L*.24,.66,.52);
      ctx.fillStyle='#94a3b8';
      for(let i=0;i<4;i++)ctx.fillRect(-.29,L*.26+i*.08,.58,.035);
      ctx.fillStyle='#ff922b';
      for(const side of [-1,1])ctx.fillRect(side*.31-.065,L*.46,.13,.12);
    }
    // Manubrio
    ctx.strokeStyle='#1e293b';ctx.lineWidth=.14;
    ctx.beginPath();ctx.moveTo(-W*.55,-L*.26);ctx.lineTo(W*.55,-L*.26);ctx.stroke();
    if(o.rider){
      ctx.strokeStyle=o.riderColor||'#3a86ff';ctx.lineWidth=.16;
      for(const side of [-1,1]){
        ctx.beginPath();ctx.moveTo(side*W*.32,.05);ctx.lineTo(side*W*.42,-L*.26);ctx.stroke();
      }
      ctx.strokeStyle='#1e293b';ctx.lineWidth=.055;
      ctx.fillStyle=o.riderColor||'#3a86ff';
      ctx.beginPath();ctx.ellipse(0,.05,W*.48,.34,0,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#1a1410';
      ctx.beginPath();ctx.arc(0,-.08,.28,0,7);ctx.fill();ctx.stroke();
    }
    ctx.fillStyle='#fef08a';ctx.beginPath();ctx.arc(0,-L*.46,.12,0,7);ctx.fill();
    if(o.braking){ctx.fillStyle='#ff2e4c';ctx.beginPath();ctx.arc(0,L*.46,.13,0,7);ctx.fill()}
  }
  ctx.restore();
}
function drawAerialDrive(f,du,da){
  const dtCam=clamp(tm-(AERIAL_CAM.lastT||tm),.001,.1);AERIAL_CAM.lastT=tm;
  if(!AERIAL_CAM.init)resetAerialCam(pl.x,pl.z,ang);
  const mode=typeof getDriveMode==='function'?getDriveMode():'arcade';
  const basePpm=Math.min(SW,SH)/(SW>=SH?23:20);
  const spdRatio=clamp(Math.abs(vel)/14,0,1);
  const targetPpm=basePpm*(1-spdRatio*.30);
  const fx=Math.sin(ang),fz=Math.cos(ang);
  const leadDist=clamp(vel*.42,-2.5,5.8);
  AERIAL_CAM.lookX+=(fx*leadDist-AERIAL_CAM.lookX)*Math.min(1,dtCam*4.5);
  AERIAL_CAM.lookZ+=(fz*leadDist-AERIAL_CAM.lookZ)*Math.min(1,dtCam*4.5);
  const targetX=pl.x+AERIAL_CAM.lookX,targetZ=pl.z+AERIAL_CAM.lookZ;
  AERIAL_CAM.x+=(targetX-AERIAL_CAM.x)*Math.min(1,dtCam*7.5);
  AERIAL_CAM.z+=(targetZ-AERIAL_CAM.z)*Math.min(1,dtCam*7.5);
  if(typeof draw==='function'){draw.cx=pl.x;draw.cz=pl.z}
  AERIAL_CAM.ppm+=(targetPpm-AERIAL_CAM.ppm)*Math.min(1,dtCam*4.5);
  const targetRot=mode==='rotary'?(ang-Math.PI):0;
  AERIAL_CAM.rot+=wrapAng(targetRot-AERIAL_CAM.rot)*Math.min(1,dtCam*7.5);

  const cx=AERIAL_CAM.x,cz=AERIAL_CAM.z,ppm=AERIAL_CAM.ppm,camRot=AERIAL_CAM.rot;
  const visR=Math.hypot(SW,SH)/(2*ppm)+16;
  const visA=(x,z)=>Math.abs(x-cx)<visR&&Math.abs(z-cz)<visR;
  const nightLights=f<.48||RAIN>.35;

  // Fondo mar/isla fuera de límites
  ctx.fillStyle='#2b7da3';ctx.fillRect(0,0,SW,SH);

  ctx.save();
  ctx.translate(SW/2,SH/2);
  ctx.rotate(camRot);
  ctx.scale(ppm,ppm);
  ctx.translate(-cx,-cz);

  // 1. Mapa base del terreno ya horneado (calles, aceras, parqueos, playa, parques)
  ctx.drawImage(tc,WX0,WZ0,WSIZE,WSIZE);

  // 2. Estelas de derrape / levitación
  if(typeof DRIVE_TRAIL!=='undefined'&&DRIVE_TRAIL.length){
    for(const tr of DRIVE_TRAIL){
      const age=clamp(1-(tm-tr.t)/2.4,0,1);
      ctx.save();ctx.translate(tr.x,tr.z);ctx.rotate(Math.PI-tr.a);
      ctx.fillStyle=`rgba(15,23,42,${(age*.34).toFixed(2)})`;
      if(tr.car){ctx.fillRect(-.56,-.22,.22,.44);ctx.fillRect(.34,-.22,.22,.44)}
      else{ctx.fillRect(-.12,-.24,.24,.48)}
      ctx.restore();
    }
  }

  // 3. Semáforos visibles en intersecciones
  for(const t of TL){
    if(!visA(t.x,t.z))continue;
    const ph=tlPhase(t.ix,t.iz,t.ax);
    const col=ph==='g'?'#22c55e':ph==='y'?'#facc15':ph==='r'?'#ef4444':'#475569';
    ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(t.x,t.z,.52,0,7);ctx.fill();
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(t.x,t.z,.34,0,7);ctx.fill();
    if(ph!=='off'){
      ctx.fillStyle=ph==='g'?'rgba(34,197,94,.22)':ph==='y'?'rgba(250,204,21,.24)':'rgba(239,68,68,.26)';
      ctx.beginPath();ctx.arc(t.x,t.z,1.05,0,7);ctx.fill();
    }
  }

  // 4. Peatones, NPCs y ambiente
  const drawPerson=(x,z,c)=>{
    ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(x+.08,z+.1,.34,.28,0,0,7);ctx.fill();
    ctx.fillStyle=c||'#e2e8f0';ctx.strokeStyle=OL;ctx.lineWidth=.08;
    ctx.beginPath();ctx.ellipse(x,z,.32,.24,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#1f2937';ctx.beginPath();ctx.arc(x,z,.16,0,7);ctx.fill();
  };
  for(const q of PD)if(visA(q.x,q.z))drawPerson(q.x,q.z,q.c);
  for(const n of NP)if(n.vis&&visA(n.px,n.pz))drawPerson(n.px,n.pz,n.c);
  for(const a of AM)if(a.vis&&visA(a.x,a.z))drawPerson(a.x,a.z,a.c);

  // 5. Tráfico y vehículos estacionados
  const axRot=(ax,dir)=>{const a=ax==='z'?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2);return Math.PI-a};
  for(const v of TR){
    if(v===riding||!visA(v.x,v.z))continue;
    drawTopDownVehicle(v.x,v.z,Number.isFinite(v.trafficYaw)?Math.PI-v.trafficYaw:axRot(v.ax,v.dir),v.t,v.c,v.len,v.wd,{
      hover:v.st!=='parked'&&!v.down&&!(v.dn>tm),phase:v.k,headlights:nightLights&&v.st!=='parked',cop:!!v.cop,amb:!!v.amb,rider:!v.out&&!v.down&&!(v.dn>tm)&&v.st!=='parked'&&(v.t==='moto'||v.t==='bici'),riderColor:v.driverColor||['#2b2d42','#e63946','#ffbe0b','#06d6a0'][(v.k||0)%4]
    });
  }
  for(const v of VH){
    if(v===riding||!visA(v.x,v.z))continue;
    drawTopDownVehicle(v.x,v.z,axRot(v.ax||'x',v.dir||1),v.t,v.c,v.len,v.wd,{hover:false,headlights:false});
  }
  if(BLK_EV&&BLK_EV.truck&&visA(BLK_EV.truck.x,BLK_EV.truck.z))drawTopDownVehicle(BLK_EV.truck.x,BLK_EV.truck.z,axRot(BLK_EV.truck.ax,BLK_EV.truck.dir),'truck',BLK_EV.truck.c,6,2.1,{hover:true,headlights:nightLights});
  if(AMB_EV&&AMB_EV.truck&&visA(AMB_EV.truck.x,AMB_EV.truck.z))drawTopDownVehicle(AMB_EV.truck.x,AMB_EV.truck.z,axRot(AMB_EV.truck.ax,AMB_EV.truck.dir),'truck',AMB_EV.truck.c,6,2.1,{hover:true,headlights:nightLights,amb:true});

  // 6. Vehículo del jugador (rotación fluida 360°)
  if(riding){
    const rv=riding,rCol=rv.t!=='bici'&&S.vs&&S.vs[rv.t]&&S.vs[rv.t].col?S.vs[rv.t].col:rv.c;
    drawTopDownVehicle(pl.x,pl.z,Math.PI-ang,rv.t,rCol,rv.len,rv.wd,{
      hover:rv.t==='bici'?true:!!rv.on,
      headlights:rv.t==='bici'?nightLights:(rv.on&&(nightLights||true)),
      braking:!!rv.braking,
      rider:rv.t==='moto'||rv.t==='bici',
      riderColor:typeof plColor==='function'?plColor():'#3a86ff'
    });
    if(rv.t!=='bici'&&S.vs[rv.t]&&S.vs[rv.t].eng<25){
      const puff=(tm*2.2)%1;
      ctx.fillStyle=`rgba(71,85,105,${(.55*(1-puff)).toFixed(2)})`;
      ctx.beginPath();ctx.arc(pl.x-fx*(.8+puff*1.4),pl.z-fz*(.8+puff*1.4),.35+puff*.65,0,7);ctx.fill();
    }
  }

  // 7. Edificios en 2.5D top-down (sombra + ligero paralaje sin tapar la calle)
  const labels=[];
  for(const b of B){
    if(!visA(b.x,b.z))continue;
    const x0=b.x-b.w/2,z0=b.z-b.d/2,h=b.h||4.5;
    const ox=clamp((b.x-cx)*.045,-.95,.95)*(h/4.5),oz=clamp((b.z-cz)*.045,-.95,.95)*(h/4.5);
    // Sombra
    ctx.fillStyle='rgba(10,15,26,.28)';
    ctx.fillRect(x0+.45,z0+.55,b.w,b.d);
    // Base / paredes laterales visibles por paralaje
    ctx.fillStyle=sh(b.c||'#cbd5e1',.74);
    ctx.strokeStyle=OL;ctx.lineWidth=.12;
    ctx.fillRect(x0,z0,b.w,b.d);ctx.strokeRect(x0,z0,b.w,b.d);
    // Techo desplazado sutilmente
    const rx=x0+ox,rz=z0+oz;
    ctx.fillStyle=sh(b.c||'#cbd5e1',1.08);
    ctx.fillRect(rx,rz,b.w,b.d);ctx.strokeRect(rx,rz,b.w,b.d);
    // Detalle interior de azotea
    ctx.fillStyle=sh(b.c||'#cbd5e1',.92);
    ctx.fillRect(rx+.45,rz+.45,Math.max(.5,b.w-.9),Math.max(.5,b.d-.9));
    if(b.n&&b.int&&Math.hypot(b.x-cx,b.z-cz)<28)labels.push({x:b.x+ox,z:b.z+oz,t:b.n.split('·')[0].trim()});
  }
  for(const m of LM){
    if(!visA(m.x,m.z))continue;
    ctx.fillStyle='rgba(10,15,26,.25)';ctx.fillRect(m.x-m.w/2+.3,m.z-m.d/2+.35,m.w,m.d);
    ctx.fillStyle=m.c||'#94a3b8';ctx.strokeStyle=OL;ctx.lineWidth=.1;
    ctx.fillRect(m.x-m.w/2,m.z-m.d/2,m.w,m.d);ctx.strokeRect(m.x-m.w/2,m.z-m.d/2,m.w,m.d);
  }

  // 8. Palmeras top-down
  for(const q of PALM){
    if(!visA(q[0],q[1]))continue;
    ctx.fillStyle='rgba(8,15,20,.22)';ctx.beginPath();ctx.arc(q[0]+.4,q[1]+.45,1.25,0,7);ctx.fill();
    ctx.fillStyle='#2d6a4f';
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3+Math.sin(tm*1.4+q[0])*.08;
      ctx.beginPath();ctx.ellipse(q[0]+Math.cos(a)*.8,q[1]+Math.sin(a)*.8,.85,.3,a,0,7);ctx.fill();
    }
    ctx.fillStyle='#40916c';ctx.beginPath();ctx.arc(q[0],q[1],.38,0,7);ctx.fill();
  }

  // 9. Marcador de destino en el mapa (GPS o encargo)
  const gpsTarget=typeof NAV_HUD!=='undefined'?(typeof NAV_HUD.getSharedGpsState==='function'?NAV_HUD.getSharedGpsState():NAV_HUD.resolveGpsTarget()):null;
  const tp=gpsTarget?[gpsTarget.x,gpsTarget.z]:taskPos();
  if(tp&&visA(tp[0],tp[1])){
    const pulse=1.15+.38*Math.sin(tm*5),mCol=gpsTarget?gpsTarget.color:'#ffb703';
    ctx.strokeStyle=mCol;ctx.fillStyle=mCol+'33';ctx.lineWidth=.24;
    ctx.beginPath();ctx.arc(tp[0],tp[1],pulse,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle=mCol;ctx.beginPath();ctx.arc(tp[0],tp[1],.35,0,7);ctx.fill();
  }

  // 10. Etiquetas de locales legibles (siempre horizontales en pantalla)
  if(labels.length&&ppm>8){
    ctx.font=`800 ${(10/ppm).toFixed(3)}px system-ui`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    for(const lb of labels){
      ctx.save();ctx.translate(lb.x,lb.z);ctx.rotate(-camRot);
      ctx.lineWidth=2.6/ppm;ctx.strokeStyle='rgba(15,23,42,.85)';ctx.fillStyle='#f8fafc';
      ctx.strokeText(lb.t,0,0);ctx.fillText(lb.t,0,0);
      ctx.restore();
    }
  }
  ctx.restore();

  // Tinte nocturno, atardecer, lluvia y relámpagos en pantalla
  const darkA=.34*(1-f)+(BLK?.14:0)+RAIN*.10;
  if(darkA>.01){ctx.fillStyle=`rgba(12,24,64,${darkA.toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
  if(du>0||da>0){ctx.fillStyle=`rgba(255,148,76,${(Math.max(du,da)*.10).toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
  if(RAIN>.1){
    const nDrop=Math.round(42*RAIN);ctx.strokeStyle=`rgba(205,232,255,${(.36*RAIN).toFixed(2)})`;ctx.lineWidth=1;
    for(let i=0;i<nDrop;i++){const rx=((i*73+tm*(145+RAIN*60))%SW),ry=((i*97+tm*(320+RAIN*95))%SH);ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-3,ry+10+RAIN*3.5);ctx.stroke()}
  }
  if(flash>.02){ctx.fillStyle=`rgba(235,248,255,${(flash*.52).toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}

  // Flecha GPS e indicadores multijugador en borde de pantalla (conducción aérea)
  if(typeof NAV_HUD!=='undefined'){
    if(gpsTarget)NAV_HUD.drawGpsEdgePointer(ctx,gpsTarget,null,pl,SW,SH,0,{cx,cz,camRot,ppm});
    if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.getRemotes)NAV_HUD.drawMultiplayerIndicators(ctx,MP_LOCAL.getRemotes(),null,pl,SW,SH,0,'',{cx,cz,camRot,ppm});
  }

  // Brújula Norte compacta en modo rotatorio
  if(mode==='rotary'){
    const bx=SW-28,by=66;
    ctx.save();ctx.translate(bx,by);
    ctx.fillStyle='rgba(15,23,42,.72)';ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.2;
    ctx.beginPath();ctx.arc(0,0,15,0,7);ctx.fill();ctx.stroke();
    ctx.rotate(camRot);
    ctx.fillStyle='#ef4444';ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(-4,2);ctx.lineTo(4,2);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e2e8f0';ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(-4,2);ctx.lineTo(4,2);ctx.closePath();ctx.fill();
    ctx.rotate(-camRot);
    ctx.font='900 8px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('N',0,-18);
    ctx.restore();
  }

  ctx.globalAlpha=.04;ctx.fillStyle=grain;ctx.fillRect(0,0,SW,SH);ctx.globalAlpha=1;
  GL.length=0;
}
function draw(){if(window.ISLA_PILOT_3D&&window.ISLA_PILOT_3D.active&&!window.ISLA_PILOT_3D.legacyInterior)return;const h=S.t/60,f=clamp(Math.sin((h-6)/12*Math.PI),0,1),du=clamp(h>17&&h<20?1-Math.abs(h-18.5)/1.5:0,0,1),da=clamp(h>5&&h<7.5?1-Math.abs(h-6.25)/1.25:0,0,1),twi=Math.max(du,da);
NT=f<.22;if(upFloor){drawFloor(f,NT);return}
if(riding){drawAerialDrive(f,du,da);return}
const baseTop=lerpc(lerpc([10,18,38],[46,134,218],f),[96,74,118],twi*.55);
const baseHor=lerpc(lerpc([24,36,64],[164,224,252],f),[255,168,108],twi*.75);
const skTop=RAIN>.05?lerpc(baseTop,[64,78,96],RAIN*.65):baseTop;
const sk=RAIN>.05?lerpc(baseHor,[128,144,162],RAIN*.6):baseHor,pz=pl.z;
if(draw.cx===undefined){draw.cx=pl.x;draw.cz=pz}draw.cx+=(pl.x-draw.cx)*.12;draw.cz+=(pz-draw.cz)*.12;let cx=draw.cx,cz0=draw.cz+D;
const conversationCamera=applyDeepConversationCamera(cx,cz0);cx=conversationCamera[0];cz0=conversationCamera[1];const sfCamera=applyStreetFightCamera(cx,cz0);cx=sfCamera[0];cz0=sfCamera[1];if(typeof CINEMATICS!=='undefined'&&CINEMATICS.isActive()){const cineCam=CINEMATICS.get2DCamera(cx,cz0);cx=cineCam[0];cz0=cineCam[1]}CX=cx;CZ0=cz0;
// Cielo caribeño con gradiente de 3 paradas
const gr=ctx.createLinearGradient(0,0,0,hy+4);
gr.addColorStop(0,rgb(skTop));gr.addColorStop(.62,rgb(lerpc(skTop,sk,.55)));gr.addColorStop(1,rgb(sk));
ctx.fillStyle=gr;ctx.fillRect(0,0,SW,SH);
// Estrellas sutiles de noche (desaparecen con lluvia o día)
if(f<.18&&RAIN<.4){
  const stA=clamp((.18-f)/.18,0,1)*(1-RAIN*2);
  ctx.fillStyle=`rgba(241,245,249,${(stA*.75).toFixed(2)})`;
  for(let i=0;i<26;i++){
    const sx=((i*97+19)%Math.max(1,SW)),sy=((i*53+11)%Math.max(1,Math.floor(hy*.72)));
    const tw=.5+.5*Math.sin(tm*2.2+i*1.7);
    ctx.fillRect(sx,sy,tw>.7?1.8:1.2,tw>.7?1.8:1.2);
  }
}
// Sol con halo atmosférico o Luna creciente con brillo suave
if(f>.04){
  const sx=SW*(.08+.84*(h-6)/12),sy=hy-6-Math.sin((h-6)/12*Math.PI)*(hy*.74);
  const sunA=clamp((1-RAIN*.75)*Math.min(1,f*3),0,1);
  if(sunA>.05){
    const sg=ctx.createRadialGradient(sx,sy,4,sx,sy,46);
    sg.addColorStop(0,`rgba(255,248,200,${(sunA*.95).toFixed(2)})`);
    sg.addColorStop(.32,`rgba(255,210,95,${(sunA*.45).toFixed(2)})`);
    sg.addColorStop(1,'rgba(255,210,95,0)');
    ctx.fillStyle=sg;ctx.beginPath();ctx.arc(sx,sy,46,0,7);ctx.fill();
    ctx.fillStyle=`rgba(255,246,196,${sunA.toFixed(2)})`;ctx.beginPath();ctx.arc(sx,sy,11.5,0,7);ctx.fill();
  }
}else{
  const mx=SW*.78,my=hy*.3,mA=clamp((1-RAIN*.8),0,1);
  const mg=ctx.createRadialGradient(mx,my,4,mx,my,32);
  mg.addColorStop(0,`rgba(241,245,249,${(mA*.42).toFixed(2)})`);mg.addColorStop(1,'rgba(241,245,249,0)');
  ctx.fillStyle=mg;ctx.beginPath();ctx.arc(mx,my,32,0,7);ctx.fill();
  ctx.fillStyle=`rgba(248,244,218,${(mA*.92).toFixed(2)})`;ctx.beginPath();ctx.arc(mx,my,9.5,0,7);ctx.fill();
  ctx.fillStyle=rgb(lerpc(skTop,sk,.25));ctx.beginPath();ctx.arc(mx+3.6,my-2.2,8.5,0,7);ctx.fill();
}
// Nubes suaves multicapa sin bordes negros (tintadas por hora y clima)
const clCol=RAIN>.2?lerpc([170,182,196],[88,98,112],RAIN):twi>.2?lerpc([255,244,232],[255,196,158],twi):f<.2?[72,88,118]:[250,252,255];
const clAlpha=f<.2?.26:RAIN>.2?.62:.78;
ctx.fillStyle=`rgba(${clCol[0]|0},${clCol[1]|0},${clCol[2]|0},${clAlpha.toFixed(2)})`;
for(let i=0;i<5;i++){
  const spC=3.2+(i%3)*1.4,par=(1.1+(i%2)*.7),wrap=SW+140;
  const x=((i*135+tm*spC-cx*par)%wrap+wrap)%wrap-70,y=hy*(.16+(i%3)*.17);
  const w0=22+(i%3)*9,h0=7+(i%2)*3;
  ctx.beginPath();
  ctx.ellipse(x,y,w0,h0,0,0,7);
  ctx.ellipse(x-w0*.48,y+2,w0*.62,h0*.78,0,0,7);
  ctx.ellipse(x+w0*.48,y+1.5,w0*.68,h0*.82,0,0,7);
  ctx.ellipse(x+w0*.08,y-h0*.55,w0*.55,h0*.85,0,0,7);
  ctx.fill();
}
// Montañas y horizontes lejanos con perspectiva atmosférica (sin trazo negro grueso)
const dNow=distAt(pl.x,pl.z);
const farPal={
  barrio:[[98,108,136],[112,118,128],[74,112,82]],
  ciudad:[[66,94,132],[76,104,136],[84,112,138]],
  puerto:[[86,102,122],[96,108,118],[76,94,104]],
  playa:[[72,136,164],[58,158,176],[64,142,88]],
  lomas_oeste:[[78,112,92],[74,122,76],[82,134,68]],
  valle_verde:[[62,108,84],[54,124,78],[64,144,74]],
  centro_norte:[[78,96,120],[88,104,124],[94,110,126]],
  bahia_norte:[[64,126,158],[58,148,168],[56,144,106]],
  ensanche_sur:[[96,106,120],[108,112,114],[82,124,78]],
  parque_ind_sur:[[76,88,104],[88,96,108],[94,102,110]]
}[dNow]||[[98,108,136],[112,118,128],[74,112,82]];
farPal.forEach((baseC,k)=>{
  const atm=lerpc(baseC,sk,.52-k*.16);
  const litC=lerpc(atm.map(v=>v*.36|0),atm,clamp(f+.22,0,1));
  if(dNow==='ciudad'){
    // Horizonte 2041 exclusivo de Distrito Central: megatorres escalonadas, agujas, puentes aéreos y neón
    const step=22,par=cx*(.38+k*.42),colFill=rgb(litC);
    ctx.fillStyle=colFill;
    let prevTop=hy-12;
    for(let x=-step;x<=SW+step;x+=step){
      const id=Math.floor((x+par)/step),hSeed=Math.abs(Math.sin(id*12.9898+k*78.233)*43758.5453)%1;
      const bw=step*.76,bx=x-((par%step)+step)%step,bh=12+(2-k)*10+hSeed*(k===0?24:15);
      const topY=hy-bh;
      ctx.fillStyle=colFill;
      ctx.fillRect(bx,topY,bw,bh+3);
      // Corona escalonada + aguja futurista en torres de la élite
      if(hSeed>.42){
        ctx.fillRect(bx+bw*.2,topY-4,bw*.6,4);
        if(hSeed>.68){
          ctx.fillRect(bx+bw*.47,topY-11,Math.max(1,bw*.08),8);
          if(!BLK&&(f<.45||Math.sin(tm*4+id)>0)){
            ctx.fillStyle=id%2?'rgba(56,189,248,.85)':'rgba(244,63,94,.85)';
            ctx.fillRect(bx+bw*.45,topY-12,2,2);
          }
        }
      }
      // Puente aéreo entre megatorres adyacentes
      if(k===1&&id%4===0&&Math.abs(topY-prevTop)<10){
        ctx.fillStyle=colFill;ctx.fillRect(bx-step*.3,Math.max(topY,prevTop)+5,step*.5,2.2);
      }
      // Franjas luminosas en ventanas del skyline de noche o atardecer
      if(!BLK&&f<.55&&k>0&&hSeed>.28){
        const wA=clamp((.55-f)/.55,0,1)*.65;
        ctx.fillStyle=id%3===0?`rgba(168,85,247,${wA.toFixed(2)})`:`rgba(56,189,248,${wA.toFixed(2)})`;
        for(let wy=topY+4;wy<hy-3;wy+=5)ctx.fillRect(bx+2,wy,bw-4,1.2);
      }
      prevTop=topY;
    }
  }else{
    ctx.fillStyle=rgb(litC);
    ctx.beginPath();ctx.moveTo(0,hy+2);
    const step=10;
    for(let x=0;x<=SW+step;x+=step){
      const wx=x+cx*(.45+k*.55);
      const bh=6+(2-k)*7*(1+Math.sin(wx*.024+k*2.1)*.52+Math.cos(wx*.057+k)*.24);
      ctx.lineTo(x,hy-bh);
    }
    ctx.lineTo(SW,hy+2);ctx.closePath();ctx.fill();
  }
});
// Haces de luz nocturnos y tráfico aéreo autónomo sutil solo sobre Distrito Central (2041)
const _pDraw=_perfProf||(typeof getPerfProfile==='function'?getPerfProfile():{lowFx:false,ultraLow:false,crowd:'normal',maxDrawDist:82,maxDrawSide:66,npcDrawDist:82,trfDrawDist:82,propDrawDist:82});
const _lowFx=!!(_pDraw.lowFx||_perfLow);
if(dNow==='ciudad'&&!BLK&&!_lowFx){
  if(f<.35&&RAIN<.5){
    const beamA=clamp((.35-f)/.35,0,1)*(1-RAIN)*.14;
    for(let i=0;i<3;i++){
      const bx=((SW*(.22+i*.28)-cx*.3)%SW+SW)%SW,tilt=Math.sin(tm*.45+i*2.1)*18;
      ctx.fillStyle=i===1?`rgba(168,85,247,${beamA.toFixed(2)})`:`rgba(56,189,248,${beamA.toFixed(2)})`;
      ctx.beginPath();ctx.moveTo(bx-3,hy);ctx.lineTo(bx+3,hy);ctx.lineTo(bx+tilt+14,Math.max(0,hy-58));ctx.lineTo(bx+tilt-14,Math.max(0,hy-58));ctx.closePath();ctx.fill();
    }
  }
  if(RAIN<.65){
    for(let i=0;i<3;i++){
      const dir=i%2?1:-1,spd=14+i*7,wrap=SW+60;
      const ax=((tm*spd*dir+i*140)%wrap+wrap)%wrap-30,ay=hy-26-i*11+Math.sin(tm*1.8+i)*2.5;
      ctx.fillStyle=f<.35?'#e0f2fe':'#1e293b';ctx.fillRect(ax-3,ay-.9,6,1.8);
      ctx.fillStyle=i===1?'#f472b6':'#38bdf8';ctx.fillRect(ax-dir*4,ay-.7,2.4,1.4);
    }
  }
}
const duskW=f>.18&&f<.68?Math.sin(((f-.18)/.5)*Math.PI):0;
const hazeBase=f<.25?lerpc(sk,[18,30,54],.35):duskW>.05?lerpc(sk,[236,164,118],duskW*.28):lerpc(sk,[206,226,242],.22);
const fogC=RAIN>.12?lerpc(hazeBase,[148,164,180],Math.min(.62,RAIN*.52)):hazeBase;
const fogH=Math.round(SH*(RAIN>.25?.29:.21));
if(WORLD3D_MODE){drawWorld3DCells(cx,cz0)}else{ground(cx,cz0);ctx.drawImage(gc,0,hy+1)}
if(typeof WSD!=='undefined'&&WSD.GRID)WSD.GRID.drawDebugOverlay(ctx);
const fg=ctx.createLinearGradient(0,hy-3,0,hy+fogH);
fg.addColorStop(0,rgb(fogC));
fg.addColorStop(.18,`rgba(${fogC},${(.78+RAIN*.12).toFixed(2)})`);
fg.addColorStop(.42,`rgba(${fogC},${(.44+RAIN*.18).toFixed(2)})`);
fg.addColorStop(.72,`rgba(${fogC},${(.16+RAIN*.10).toFixed(2)})`);
fg.addColorStop(1,`rgba(${fogC},0)`);
ctx.fillStyle=fg;ctx.fillRect(0,hy-3,SW,fogH+3);
const _maxD=_pDraw.maxDrawDist||82,_maxS=_pDraw.maxDrawSide||66,_npcD=_pDraw.npcDrawDist||_maxD,_trfD=_pDraw.trfDrawDist||_maxD,_propD=_pDraw.propDrawDist||_maxD,_popSpan=_pDraw.popFadeSpan||18;
const _frustumK=(SW*.54)/Math.max(1,F);
const L=[],P=(x,z)=>{const zd=cz0-z;return zd>.8&&zd<_maxD?[SW/2+(x-cx)*F/zd,hy+CH*F/zd,F/zd]:null};
const vis=(x,z,pad=2.5,zRad=1.2)=>{const zd=cz0-z;if(zd+zRad<=.65||zd-zRad>=_maxD)return false;const maxX=Math.min(_maxS,Math.max(pad,Math.max(.65,zd)*_frustumK+pad));return Math.abs(x-cx)<maxX};
if(typeof setActiveOcclusionWindow==='function')setActiveOcclusionWindow(pl.x,pl.z);
const blocked=(x,z)=>buildingOccludesSegment(pl.x,pl.z,x,z);
for(let pi=0;pi<PALM.length;pi++){if(_pDraw.crowd==='minima'&&(pi&1))continue;const q=PALM[pi];if(vis(q[0],q[1],2.2,1.2)&&(!_pDraw.ultraLow||cz0-q[1]<34)&&!blocked(q[0],q[1]))L.push([q[1],()=>{const a=P(q[0],q[1]);if(a)palm(a[0],a[1],a[2]*.9)}]);}
for(const m of LM)if(vis(m.x,m.z,Math.max(3,(m.w||4)*.6),Math.max(2,(m.d||4)*.6))&&!blocked(m.x,m.z))L.push([m.z+m.d/2,()=>drawLM(m)]);
for(const u of UBOX)if(!inBld&&vis(u.x,u.z,1.2,.8)&&!blocked(u.x,u.z))L.push([u.z+(u.d||.52)/2,()=>drawUBox(u)]);
for(const b of B){if(!vis(b.x,b.z,b.w*.6+1.2,b.d*.55))continue;if(b.openAir){if(b.streetFoodVariant)L.push([b.z+b.d/2,()=>{const a=P(b.x,b.z+b.d/2);if(a&&a[2]>1.2&&a[0]>-b.w*a[2]&&a[0]<SW+b.w*a[2])house(b,a[0],a[1],a[2],f,f<.25)}]);else L.push([b.z-b.d/2-.05,()=>drawOpenAirCanopy(b,f,f<.25)]);if(b.int&&b.int.st)for(const it of b.int.st)if(!it.o&&vis(it.x,it.z,it.w*.7+1,it.d*.6))L.push([it.z+it.d/2,()=>furn(it)]);continue}if(b.int&&b.open>.02){L.push([b.z-b.d/2-.05,()=>room(b,f,f<.25)]);if(b.int.st)for(const it of b.int.st)if(vis(it.x,it.z,it.w*.7+1,it.d*.6))L.push([it.z+it.d/2,()=>furn(it)])}if((b.open||0)<=.92&&!(typeof hasBuildingModel==='function'&&hasBuildingModel(b))){const x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,sideX=CX>b.x?x1:x0,rearZ=CZ0>b.z?z0:z1;L.push([rearZ,()=>houseWall(b,'rear',x0,rearZ,x1,rearZ)]);L.push([(z0+z1)/2,()=>houseWall(b,'side',sideX,z0,sideX,z1)]);L.push([b.z+b.d/2-.01,()=>houseRoof(b)])}L.push([b.z+b.d/2,()=>{const a=P(b.x,b.z+b.d/2);if(a&&a[2]>1.2&&a[0]>-b.w*a[2]&&a[0]<SW+b.w*a[2])house(b,a[0],a[1],a[2],f,f<.25)}])}
const hid=o=>{const q=pp(o),ib=bldAt(q[0],q[1],-.25);return !!(ib&&!ib.openAir&&ib.open<.15)||blocked(q[0],q[1])};
const camK=inBld?clamp(D/9,.75,1):1;
const inS=(x,z)=>{const ib=bldAt(x,z,.7);if(!ib||ib.open<=.02)return 1;const dep=clamp((ib.z+ib.d/2+.7-z)/1.5,0,1);return 1-(1-camK)*ib.open*dep};
for(const n of NP)if(n.vis&&vis(n.px,n.pz)&&!hid(n))L.push([n.pz,()=>{const a=P(n.px,n.pz);if(a){const talking=isTalkingToPlayer(n),sc=a[2]*inS(n.px,n.pz),nAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(n,{hygiene:n.L&&n.L.y,dirty:n.L&&n.L.clothesDirty}):'',nAnim=typeof resolveEntityAnim==='function'?resolveEntityAnim(n,{mv:n.mv,talking,rushing:n.rushing,schedAct:!n.mv&&!talking?n.sAct:'',ambient:nAmb}):(n.at>tm?n.aa:n.rushing&&n.mv?'run':(!n.mv&&!talking?n.sAct:undefined));sprite(n.c,a[0],a[1],sc,n.k,n.mv,n.fx,n.mv?Math.abs(Math.sin(tm*8))*.1:0,talking,nAnim,n.bk,n.fm,RAIN>.25&&!bldAt(n.px,n.pz,.15)&&(n.k%3===0),undefined,n);if(a[2]>14){ctx.font=`700 ${Math.max(8,sc*.45)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=3;ctx.strokeText(n.n,a[0],a[1]-sc*2.5);ctx.fillText(n.n,a[0],a[1]-sc*2.5)}}}]);
PO.forEach((q,i)=>{if(vis(q[0],q[1])&&!blocked(q[0],q[1]))L.push([q[1],()=>{const a=P(q[0],q[1]);if(a&&a[2]>2)pole(a[0],a[1],a[2],q[2],!!(BLK_EV&&BLK_EV.pi===i),q[0]>-38&&q[0]<38&&q[1]<-38&&q[1]>-112)}])});
for(const t of TL)if(vis(t.x,t.z)&&!blocked(t.x,t.z))L.push([t.z,()=>drawTL(t)]);
const vehZ=v=>{const zx=v.ax==='z',hz=(zx?(v.len||(v.t==='car'?3.8:1.9)):(v.wd||(v.t==='car'?1.7:.6)))/2;return v.z+hz};
if(BLK_EV&&BLK_EV.truck&&vis(BLK_EV.truck.x,BLK_EV.truck.z)&&!blocked(BLK_EV.truck.x,BLK_EV.truck.z))L.push([vehZ(BLK_EV.truck),()=>{const tv=BLK_EV.truck,a=P(tv.x,tv.z);if(a&&a[2]>2)dTR3(tv,a[0],a[1],a[2])}]);
if(AMB_EV&&AMB_EV.truck&&vis(AMB_EV.truck.x,AMB_EV.truck.z)&&!blocked(AMB_EV.truck.x,AMB_EV.truck.z))L.push([vehZ(AMB_EV.truck),()=>{const tv=AMB_EV.truck,a=P(tv.x,tv.z);if(a&&a[2]>2)dTR3(tv,a[0],a[1],a[2])}]);
if(typeof NOISE_EV!=='undefined'&&NOISE_EV&&NOISE_EV.car&&vis(NOISE_EV.car.x,NOISE_EV.car.z)&&!blocked(NOISE_EV.car.x,NOISE_EV.car.z))L.push([vehZ(NOISE_EV.car),()=>{const tv=NOISE_EV.car,a=P(tv.x,tv.z);if(a&&a[2]>2)dTR3(tv,a[0],a[1],a[2])}]);
if(!_lowFx)for(const w of WR)if(vis((w[0]+w[3])/2,(w[2]+w[5])/2))L.push([(w[2]+w[5])/2,()=>wire(w,P)]);
const BUBS=[];
for(const q of PD)showNextNpcSpeech(q);
for(const q of NP)showNextNpcSpeech(q);
for(const q of AM)showNextNpcSpeech(q);
for(const q of TR)showNextNpcSpeech(q);
showNextNpcSpeech(pl);
for(let pdi=0;pdi<PD.length;pdi++){if(_pDraw.crowd==='minima'&&(pdi&1))continue;const q=PD[pdi];if(vis(q.x,q.z)&&cz0-q.z<_npcD&&!hid(q)){L.push([q.z,()=>{const a=P(q.x,q.z);if(a){const qAnim=typeof resolveEntityAnim==='function'?resolveEntityAnim(q,{mv:q.mv,talking:q.sht>tm}):(q.at>tm?q.aa:undefined);sprite(q.c,a[0],a[1],a[2]*inS(q.x,q.z),q.k,q.mv,q.fx,0,q.sht>tm,qAnim,q.bk,q.fm,false,undefined,q)}}]);const dq=Math.hypot(q.x-pl.x,q.z-pl.z);if(q.sht>tm&&dq<10)BUBS.push({d:dq,p:cur===q?3:1,fn:()=>{const a=P(q.x,q.z);if(a)bub(q.sh,a[0],a[1]-2.95*a[2]*inS(q.x,q.z),a[2])}})}}
for(const v of TR)if(vis(v.x,v.z,3.6,3.6)&&cz0-v.z<_trfD&&!blocked(v.x,v.z))L.push([vehZ(v),()=>{const a=P(v.x,v.z);if(a&&a[2]>2&&a[0]>-80&&a[0]<SW+80)dTR3(v,a[0],a[1],a[2])}]);
const _pushNpcBub=n=>{if(n.vis&&n.sht>tm&&vis(pp(n)[0],pp(n)[1])&&!hid(n)){const q=pp(n),dn=Math.hypot(q[0]-pl.x,q[1]-pl.z);if(dn<10||cur===n)BUBS.push({d:dn,p:cur===n?4:2,fn:()=>{const a=P(q[0],q[1]);if(a)bub(n.sh,a[0],a[1]-2.95*a[2]*inS(q[0],q[1]),a[2])}})}};
for(const n of NP)_pushNpcBub(n);
for(const n of AM)_pushNpcBub(n);
for(const v of TR)if(v.sht>tm&&vis(v.x,v.z)&&cz0-v.z<_trfD&&!blocked(v.x,v.z)){const dv=Math.hypot(v.x-pl.x,v.z-pl.z);if(dv<11)BUBS.push({d:dv,p:v.concho||v.guagua?2:0,fn:()=>{const a=P(v.x,v.z);if(a)bub(v.sh,a[0],a[1]-3.4*a[2],a[2])}})}if(pl.sht>tm)BUBS.push({d:0,p:5,fn:()=>{const a=P(pl.x,pl.z);if(a)bub(pl.sh,a[0],a[1]-2.95*a[2]*inS(pl.x,pl.z),a[2])}});
for(let pri=0;pri<PR.length;pri++){if(_pDraw.crowd==='minima'&&(pri&1))continue;const q=PR[pri];if(vis(q.x,q.z)&&cz0-q.z<_propD&&!blocked(q.x,q.z))L.push([q.z,()=>{const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`prop:${q.t}`];if(model&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`prop:${q.t}`,{x:q.x,z:q.z},model.bounds,{ax:'z',dir:1}))return;const a=P(q.x,q.z);if(a&&a[2]>3&&a[0]>-50&&a[0]<SW+50)prop(q.t,a[0],a[1],a[2],q.r)}]);}
for(const it of ST)if(it.outdoor&&vis(it.x,it.z)&&!blocked(it.x,it.z))L.push([it.z+it.d/2,()=>furn(it)]);
if(typeof CARIB!=='undefined')CARIB.drawWorldExtras(L,P,vis,blocked);
if(typeof WORLD_ITEMS!=='undefined')WORLD_ITEMS.draw(L,P);
if(typeof ANIMALIA!=='undefined')ANIMALIA.drawWorldExtras(L,P,vis,blocked);
if(typeof FAMILY_WORLD!=='undefined')FAMILY_WORLD.drawWorldExtras(L,P,vis,blocked);
if(typeof MP_LOCAL!=='undefined')MP_LOCAL.drawWorldPlayers(L,P,vis,blocked);
for(const a of AM)if(a.vis&&vis(a.x,a.z)&&cz0-a.z<_npcD&&!hid(a))L.push([a.z,()=>{const b=P(a.x,a.z);if(b)dAM(a,b[0],b[1],b[2]*inS(a.x,a.z))}]);
for(const v of VH)if(v!==riding&&!blocked(v.x,v.z))L.push([vehZ(v),()=>{const a=P(v.x,v.z);v.down?lying(v):v.t==='car'?(a&&dTR3(v,a[0],a[1],a[2])):drawM(v.t,v.c,v.x,v.z,v.ax||'x',v.dir,vehicleHoverMotion(v));if(a&&v.t!=='bici'&&S.vs[v.t]&&S.vs[v.t].eng<25)smokeFx(a[0],a[1]-a[2]*(v.t==='car'?1.1:.8),a[2])}]);
const bedSlpOut=!riding&&pl.bedSleep&&pl.bedSleep.until>tm?pl.bedSleep:null;
if(!bedSlpOut&&pl.bedSleep)pl.bedSleep=null;
L.push([riding?vehZ({ax:Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z',z:pz,t:riding.t,len:riding.len,wd:riding.wd}):(bedSlpOut?bedSlpOut.z+bedSlpOut.d/2+.08:pz),()=>{const rx=bedSlpOut?bedSlpOut.x:pl.x,rz=bedSlpOut?bedSlpOut.z:pl.z,a=P(rx,rz);if(!a)return;const kidK=(!riding&&typeof HOME_LIFE!=='undefined')?HOME_LIFE.spriteScale():1,sc=a[2]*(riding?1:camK)*kidK,py=bedSlpOut?(a[1]-bedSlpOut.h*a[2]*1.05):a[1];if(riding){const ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z';const dr=(ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1,rv=riding;if(rv.t==='car'){Object.assign(rv,{x:pl.x,z:pl.z,ax,dir:dr});dTR3(rv,a[0],a[1],a[2]);driver(rv,a[2])}else{drawM(rv.t,rv.c,pl.x,pl.z,ax,dr,vehicleHoverMotion(rv));rider({wx:pl.x,wz:pl.z,ax,dir:dr,lx:-Math.cos(ang)*(rv.lean||0)*.4,lz:Math.sin(ang)*(rv.lean||0)*.4,yOffset:-vehicleHoverDrop(rv)},rv.t,9,plColor(),vel,rv.t==='moto'?'#e63946':null)}if(rv.t!=='bici'&&S.vs[rv.t]&&S.vs[rv.t].eng<25)smokeFx(a[0],a[1]-a[2]*(rv.t==='car'?1.1:.8),a[2])}if(!riding&&!(typeof CARIB!=='undefined'&&(CARIB.isRidingTransit()||(CARIB.SANDBOX&&CARIB.SANDBOX.active)))){const plTalking=!!(cur&&cur.k!==undefined),plSprint=(run||K.shift||gpButtons[6]||gpButtons[7])&&!S.inj,plAiming=typeof COMBAT!=='undefined'&&!!(COMBAT.live&&COMBAT.live.aiming),plAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(pl,{hygiene:S.y,dirty:S.wardrobe&&S.wardrobe.dirty}):'',plAnim=bedSlpOut?'sleep':(typeof resolveEntityAnim==='function'?resolveEntityAnim(pl,{mv:pl.mv,talking:plTalking,riding:!!riding,tired:S.e<20||!!S.inj,sprinting:plSprint,aiming:plAiming,ambient:plAmb}):(pl.at>tm?pl.aa:riding?'ride':pl.pose?pl.pose:(S.e<20||S.inj)?'tired':pl.mv?(plSprint?'run':'walk'):undefined));sprite(plColor(),a[0],py,sc,9,bedSlpOut?0:pl.mv,bedSlpOut?1:(pl.fx>=0?1:-1),!bedSlpOut&&pl.mv&&!riding?Math.abs(Math.sin(tm*10))*.12:0,plTalking,plAnim,bedSlpOut?false:pl.bk,bedSlpOut?'s':(pl.pose?pl.fm:pl.spriteView||pl.fm),RAIN>.1&&!inBld&&!upFloor&&!riding&&S.inv.includes('paraguas'))}if(S.y<25){ctx.fillStyle='rgba(120,210,70,.75)';for(let i=0;i<3;i++){const ph=(tm*1.4+i*.33)%1;ctx.beginPath();ctx.arc(a[0]+Math.sin(tm*4+i*2)*sc*.35,py-sc*(2.2+ph*1.1),Math.max(1.5,sc*.08*(1-ph*.5)),0,7);ctx.fill()}}}]);
const gpsTarget=typeof NAV_HUD!=='undefined'?(typeof NAV_HUD.getSharedGpsState==='function'?NAV_HUD.getSharedGpsState():NAV_HUD.resolveGpsTarget()):null;const tp=gpsTarget?[gpsTarget.x,gpsTarget.z]:taskPos();if(gpsTarget&&typeof NAV_HUD!=='undefined')L.push([gpsTarget.z+.02,()=>NAV_HUD.drawGpsWorldMarker(ctx,gpsTarget,PJ,P,pl,tm,F,CZ0)]);else if(tp)L.push([tp[1]+.02,()=>{const g=PJ(tp[0],0,tp[1]),t2=PJ(tp[0],3.2+Math.sin(tm*5)*.25,tp[1]);if(g&&t2){const s=F/(CZ0-tp[1]);ctx.save();ctx.strokeStyle='#ffb703';ctx.fillStyle='rgba(255,183,3,.22)';ctx.lineWidth=Math.max(1.5,s*.07);ctx.beginPath();ctx.ellipse(g[0],g[1],.7*s,.22*s,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#ffb703';ctx.strokeStyle=OL;ctx.beginPath();ctx.moveTo(t2[0],t2[1]+.32*s);ctx.lineTo(t2[0]-.28*s,t2[1]-.18*s);ctx.lineTo(t2[0]+.28*s,t2[1]-.18*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}}]);
const fogVeil=(zDist,al,hK)=>{const y0=Math.max(0,hy-SH*.18),y1=hy+SH*hK,gF=ctx.createLinearGradient(0,y0,0,y1);gF.addColorStop(0,`rgba(${fogC},0)`);gF.addColorStop(.26,`rgba(${fogC},${(al*.85).toFixed(2)})`);gF.addColorStop(.54,`rgba(${fogC},${al.toFixed(2)})`);gF.addColorStop(.82,`rgba(${fogC},${(al*.45).toFixed(2)})`);gF.addColorStop(1,`rgba(${fogC},0)`);ctx.fillStyle=gF;ctx.fillRect(0,y0,SW,y1-y0)};
if(!_lowFx){
  L.push([cz0-_maxD*.76,()=>fogVeil(_maxD*.76,.36+RAIN*.20,.34),1]);
  L.push([cz0-_maxD*.54,()=>fogVeil(_maxD*.54,.20+RAIN*.16,.28),1]);
  L.push([cz0-_maxD*.36,()=>fogVeil(_maxD*.36,.09+RAIN*.10,.22),1]);
}else{
  L.push([cz0-_maxD*.72,()=>fogVeil(_maxD*.72,.28+RAIN*.18,.28),1]);
}
const fogS=RAIN>.25?Math.max(18,_maxD*.30):Math.max(24,_maxD*.44);
const popStart=Math.max(fogS,_maxD-_popSpan);
if(typeof window!=='undefined')window._signQueue=[];
L.sort((a,b)=>a[0]-b[0]).forEach(l=>{
  const zd=cz0-l[0];
  if(l[2]){l[1]();return}
  if(zd>=_maxD)return;
  if(zd>fogS){
    let al=1;
    if(!_lowFx){
      const tFog=clamp((zd-fogS)/Math.max(1,_maxD-fogS),0,1);
      al=1-tFog*tFog*(3-2*tFog)*.65;
    }
    if(zd>popStart){
      const tPop=clamp((zd-popStart)/Math.max(1,_maxD-popStart),0,1);
      const popAl=1-tPop*tPop*(3-2*tPop);
      al*=popAl;
    }
    if(al<=.015)return;
    ctx.save();ctx.globalAlpha=al;l[1]();ctx.restore();
  }else l[1]();
});
// Pasada anti-solapamiento de letreros integrados en fachada (ocultos dentro de edificios y lejos)
if(typeof window!=='undefined'&&window._signQueue&&window._signQueue.length){
  if(!inBld||inBld.open<=.2){
    const placed=[];
    window._signQueue.sort((a,b)=>b.z-a.z);
    for(const it of window._signQueue){
      const pad=5,x0=it.sx-it.tw/2-pad,x1=it.sx+it.tw/2+pad,y0=it.sy-it.bh/2-pad,y1=it.sy+it.bh/2+pad;
      if(x1<0||x0>SW||y1<0||y0>SH)continue;
      if(placed.some(r=>x0<r[2]&&x1>r[0]&&y0<r[3]&&y1>r[1]))continue;
      placed.push([x0,y0,x1,y1]);
      ctx.save();
      ctx.globalAlpha=it.alpha;
      ctx.font=`800 ${it.fontSize}px system-ui`;
      ctx.textAlign='center';
      ctx.lineWidth=1.2;
      const rx=it.sx-it.tw/2,ry=it.sy-it.bh/2;
      if(it.isCity){
        ctx.fillStyle='rgba(15,23,42,.88)';
        ctx.strokeStyle=BLK?'#475569':'#38bdf8';
        ctx.fillRect(rx,ry,it.tw,it.bh);ctx.strokeRect(rx,ry,it.tw,it.bh);
        ctx.fillStyle=BLK?'#94a3b8':'#e0f2fe';
      }else{
        ctx.fillStyle='#fff3dc';
        ctx.strokeStyle=OL;
        ctx.fillRect(rx,ry,it.tw,it.bh);ctx.strokeRect(rx,ry,it.tw,it.bh);
        ctx.fillStyle=OL;
      }
      ctx.fillText(it.text,it.sx,ry+it.bh*.72,it.tw-8);
      ctx.restore();
    }
  }
  window._signQueue.length=0;
}
// Polígono del local abierto para excluir lluvia y tinte exterior del interior bajo techo
let rPoly=null;
if(inBld&&inBld.open>.15){const b=inBld,x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=Math.min(b.z+b.d/2,CZ0-.75),
  pts=[PJ(x0,b.h,z1)||PJ(x0,b.h,z0),PJ(x0,b.h,z0),PJ(x1,b.h,z0),PJ(x1,b.h,z1)||PJ(x1,b.h,z0),PJ(x1,0,z1),PJ(x0,0,z1)].filter(Boolean);
  if(pts.length>=4)rPoly=pts}
const traceR=()=>{ctx.moveTo(rPoly[0][0],rPoly[0][1]);for(let i=1;i<rPoly.length;i++)ctx.lineTo(rPoly[i][0],rPoly[i][1]);ctx.closePath()};
// 1. Exterior (tinte nocturno, atardecer, lluvia, salpicaduras y relámpagos SOLO fuera del techo interior)
ctx.save();
if(rPoly&&ctx.clip){ctx.beginPath();ctx.rect(0,0,SW,SH);traceR();ctx.clip('evenodd')}
const localBlk=BLK||(typeof sectorAt==='function'&&typeof sectorPower==='function'&&!sectorPower(sectorAt(pl.x,pl.z)));
ctx.fillStyle=`rgba(12,24,64,${(.38*(1-f)+(localBlk?.16:0)+RAIN*.11).toFixed(2)})`;ctx.fillRect(0,0,SW,SH);if(du>0||da>0){ctx.fillStyle=`rgba(255,148,76,${(Math.max(du,da)*.12).toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
if(RAIN>.1){const nDrop=Math.round((_lowFx?14:46)*RAIN);ctx.strokeStyle=`rgba(205,232,255,${(.38*RAIN).toFixed(2)})`;ctx.lineWidth=1;for(let i=0;i<nDrop;i++){const rx=((i*73+tm*(145+RAIN*60))%SW),ry=((i*97+tm*(320+RAIN*95))%SH);ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-3,ry+10+RAIN*3.5);ctx.stroke()}
if(!_lowFx){ctx.strokeStyle=`rgba(210,238,255,${(.28*RAIN).toFixed(2)})`;for(let i=0;i<Math.round(10*RAIN);i++){const ph=(tm*2.6+i*.37)%1,sx=((i*89+Math.floor(tm*2.6+i*.37)*47)%SW),sy=hy+14+((i*53)%(SH-hy-24));ctx.beginPath();ctx.ellipse(sx,sy,2+ph*6,1+ph*2,0,0,7);ctx.stroke()}}}
if(flash>.02){ctx.fillStyle=`rgba(235,248,255,${(flash*.55).toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
const extFlashOn=!!(S.flashlightOn&&S.inv.includes('linterna')&&(S.flashlightBat===undefined||S.flashlightBat>0));
if(extFlashOn&&(f<.7||localBlk)){const pa=P(pl.x,pl.z);if(pa){ctx.globalCompositeOperation='lighter';const rL=pa[2]*7.5,ox=(pl.fx>=0?1:-1)*pa[2]*1.8,g2=ctx.createRadialGradient(pa[0]+ox,pa[1]-pa[2]*.8,0,pa[0]+ox,pa[1]-pa[2]*.8,rL);g2.addColorStop(0,'rgba(255,250,220,.65)');g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(pa[0]+ox-rL,pa[1]-pa[2]*.8-rL,rL*2,rL*2);ctx.globalCompositeOperation='source-over'}}
ctx.restore();
// 2. Interior bajo techo (iluminación propia cálida/LED o penumbra + linterna en apagón)
if(rPoly){ctx.save();if(ctx.clip){ctx.beginPath();traceR();ctx.clip()}
  const cool=['consorcio','banco','cafe','gas2','comisaria','clinica','planta'].includes(inBld.int.id),inPwr=hasPower(inBld.int.id,inBld.sty);
  if(!inPwr){ctx.fillStyle='rgba(10,15,36,.48)';ctx.fillRect(0,0,SW,SH);const pa=P(pl.x,pl.z);if(pa){ctx.globalCompositeOperation='lighter';const flOn=!!(S.flashlightOn&&S.inv.includes('linterna')&&(S.flashlightBat===undefined||S.flashlightBat>0));const rL=pa[2]*(flOn?7.4:3.4),g2=ctx.createRadialGradient(pa[0],pa[1]-pa[2]*.9,0,pa[0],pa[1]-pa[2]*.9,rL);g2.addColorStop(0,flOn?'rgba(255,250,220,.72)':'rgba(255,235,180,.42)');g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(pa[0]-rL,pa[1]-pa[2]*.9-rL,rL*2,rL*2);ctx.globalCompositeOperation='source-over'}}
  else{const warmA=(.06+(1-f)*.12)*inBld.open;ctx.fillStyle=inBld.int.id==='casino'?`rgba(244,114,182,${warmA.toFixed(2)})`:cool?`rgba(185,230,255,${warmA.toFixed(2)})`:`rgba(255,220,145,${warmA.toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
  if(flash>.05){ctx.fillStyle=`rgba(225,245,255,${(flash*.14).toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}
  ctx.restore()}
if(typeof NAV_HUD!=='undefined'){if(gpsTarget)NAV_HUD.drawGpsEdgePointer(ctx,gpsTarget,P(gpsTarget.x,gpsTarget.z),pl,SW,SH,hy);if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.getRemotes)NAV_HUD.drawMultiplayerIndicators(ctx,MP_LOCAL.getRemotes(),P,pl,SW,SH,hy,upFloor?upFloor.id:'')}
if(GL.length&&(f<.55||inBld)&&!_pDraw.ultraLow&&!_pDraw.lowFx){const maxGl=_perfLow?6:22;ctx.globalCompositeOperation='lighter';let glDrawn=0;for(let i=0;i<GL.length&&glDrawn<maxGl;i++){const g=GL[i];if(g[0]+g[2]<0||g[0]-g[2]>SW||g[1]+g[2]<0||g[1]-g[2]>SH)continue;const g2=ctx.createRadialGradient(g[0],g[1],0,g[0],g[1],g[2]);g2.addColorStop(0,g[3]);g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(g[0]-g[2],g[1]-g[2],g[2]*2,g[2]*2);glDrawn++}ctx.globalCompositeOperation='source-over'}GL.length=0;
 if(!_lowFx){ctx.globalAlpha=.045;ctx.fillStyle=grain;ctx.fillRect(0,0,SW,SH);ctx.globalAlpha=1}if(typeof COMBAT!=='undefined')COMBAT.drawOverlay(ctx);if(typeof PHYS!=='undefined')PHYS.drawWorldOverlay(ctx);
 if(!draw._occList||draw._occLen!==B.length+LM.length+ST.length){draw._occList=B.concat(LM,ST.filter(it=>it.outdoor));draw._occLen=B.length+LM.length+ST.length}
 const playerHidden=playerViewBlocked(cx,cz0,pl.x,pl.z,draw._occList);
 playerOcclusionFade+=(Number(playerHidden)-playerOcclusionFade)*(playerHidden?.2:.14);
 if(playerOcclusionFade>.02){const a=P(pl.x,pl.z);if(a&&a[0]>-40&&a[0]<SW+40&&a[1]>hy&&a[1]<SH+50)drawPlayerOcclusionCue(a[0],a[1],a[2],playerOcclusionFade*.62,!!riding)}
 BUBS.sort((a,b)=>(b.p-a.p)||(a.d-b.d)).slice(0,2).forEach(b=>b.fn());
const focus=rPoly?interiorFocusStrength(inBld,pl.x,pl.z):0;
if(focus>.01){
  if(_lowFx){
    ctx.save();ctx.beginPath();ctx.rect(0,0,SW,SH);traceR();ctx.clip('evenodd');
    ctx.fillStyle=`rgba(5,8,16,${(.72*focus).toFixed(3)})`;ctx.fillRect(0,0,SW,SH);ctx.restore();
  }else{
    const bw=Math.max(80,SW>>2),bh=Math.max(60,SH>>2);
    if(locationBlurCanvas.width!==bw||locationBlurCanvas.height!==bh){locationBlurCanvas.width=bw;locationBlurCanvas.height=bh}
    locationBlurCtx.imageSmoothingEnabled=true;
    locationBlurCtx.drawImage(cv,0,0,bw,bh);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,SW,SH);traceR();ctx.clip('evenodd');
    ctx.imageSmoothingEnabled=true;
    ctx.globalAlpha=focus;
    ctx.drawImage(locationBlurCanvas,0,0,bw,bh,0,0,SW,SH);
    ctx.globalAlpha=1;
    ctx.fillStyle=`rgba(5,8,16,${(.66*focus).toFixed(3)})`;
    ctx.fillRect(0,0,SW,SH);
    ctx.restore();
  }
}
if(fadeA>.02){ctx.fillStyle=`rgba(10,14,22,${fadeA.toFixed(2)})`;ctx.fillRect(0,0,SW,SH)}}

const drawWithoutGlobalCharacters=draw;
draw=function(){
  const renderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
  if(!renderer||!renderer.enabled)return drawWithoutGlobalCharacters();
  let population=1;
  for(const list of [typeof NP==='undefined'?null:NP,typeof PD==='undefined'?null:PD,typeof AM==='undefined'?null:AM]){
    if(Array.isArray(list))population+=list.length;
  }
  if(typeof upFloor!=='undefined'&&upFloor&&Array.isArray(upFloor.npcs))population+=upFloor.npcs.length;
  if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.getState)population+=Number(MP_LOCAL.getState().count)||0;
  renderer.setPopulationCount(population);
  renderer.beginFrame(SW,SH);
  try{return drawWithoutGlobalCharacters()}
  finally{renderer.endFrame()}
};

const modelCatalogMode=new URLSearchParams(location.search).has('model-catalog');
const hudTrendState={h:{value:S.h,direction:'·',changedAt:0},thirst:{value:S.thirst,direction:'·',changedAt:0}};
function hudTrend(key,value){
  const state=hudTrendState[key],now=performance.now(),delta=value-state.value;
  if(Math.abs(delta)>.000001){state.value=value;state.direction=delta>0?'↑':'↓';state.changedAt=now}
  return now-state.changedAt<1400?state.direction:'·';
}
const _hudTextCache={};
function setHudText(el,key,val){if(el&&_hudTextCache[key]!==val){_hudTextCache[key]=val;el.textContent=val}}
var _perfProf=typeof getPerfProfile==='function'?getPerfProfile():{low:false,lowFx:false,ultraLow:false,frameMs:0,hudInterval:90,simSkip:1};
var _perfLow=!!_perfProf.low;
var _avgFrameMs=16.7;let _simTickIdx=0,_amAccDt=0;
let last=performance.now(),lastDraw=last,lastHudUpdate=0,lastDiagnostics=0,drawFrameMs=_perfProf.frameMs||(_perfLow?1000/30:0);
function syncPerfRuntime(){
  _perfProf=typeof getPerfProfile==='function'?getPerfProfile():_perfProf;
  _perfLow=!!_perfProf.low;
  drawFrameMs=_perfProf.frameMs||(_perfLow?1000/30:0);
  if(typeof document!=='undefined'&&document.body){
    document.body.classList.toggle('mobile-perf',!!_perfProf.mobile);
    document.body.classList.toggle('mobile-low-fx',!!(_perfProf.mobile&&_perfProf.lowFx));
  }
  const characterRenderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
  if(characterRenderer&&typeof getGfxCfg==='function')characterRenderer.setFrameRate(Number(getGfxCfg().fpsCap)||0);
  if(typeof GAME_FILTERS!=='undefined')GAME_FILTERS.sync(true);
}
let _lastSimLoopMs=0;
function loop(now){requestAnimationFrame(loop);if(modelCatalogMode)return;if(typeof document!=='undefined'&&document.hidden){last=now;return}const simStepMs=_perfProf&&_perfProf.simStepMs?Number(_perfProf.simStepMs):0;if(simStepMs>0&&now-_lastSimLoopMs<simStepMs)return;_lastSimLoopMs=now;const rawMs=Math.min(100,Math.max(4,now-last)),dt=rawMs/1000;last=now;tm+=dt;fadeA=Math.max(0,fadeA-dt*4.5);_avgFrameMs=_avgFrameMs*.92+rawMs*.08;if(!_perfLow&&_avgFrameMs>32)_perfLow=true;else if(_perfLow&&_avgFrameMs<19&&!(_perfProf&&_perfProf.low))_perfLow=false;if(typeof pollGamepad==='function')pollGamepad();
if(now-lastDiagnostics>=1000&&window.ISLA_PERFORMANCE){lastDiagnostics=now;const pilot=window.ISLA_PILOT_3D;window.ISLA_PERFORMANCE.setCounts({territorialEntities:typeof WSD!=='undefined'?Object.keys(WSD.entities||{}).length:null,simulatedActors:(typeof NP!=='undefined'?NP.length:0)+(typeof PD!=='undefined'?PD.length:0)+(typeof AM!=='undefined'?AM.length:0),trafficVehicles:typeof TR!=='undefined'?TR.length:0,animals:typeof ANIMALIA!=='undefined'&&typeof ANIMALIA.getAnimals==='function'?ANIMALIA.getAnimals().length:null,loadedBuildings:pilot&&pilot.buildingGroups?pilot.buildingGroups.size:0,loadedObjects:pilot&&pilot.objectGroups?pilot.objectGroups.size:0,loadedVehicles:pilot&&pilot.vehicleGroups?pilot.vehicleGroups.size:0,visibleBuildings:pilot&&pilot.buildingGroups?Array.from(pilot.buildingGroups.values()).filter(group=>group.visible).length:0,visibleObjects:pilot&&pilot.objectGroups?Array.from(pilot.objectGroups.values()).filter(group=>group.visible).length:0,visibleCharacters:pilot&&pilot.characterCards?Array.from(pilot.characterCards.values()).filter(card=>card.sprite.visible).length:0})}
const inSb=typeof CARIB!=='undefined'&&CARIB.SANDBOX&&CARIB.SANDBOX.active;
if(!cur&&!(typeof MINIGAME_ENGINE!=='undefined'&&MINIGAME_ENGINE.active)&&!(typeof CINEMATICS!=='undefined'&&CINEMATICS.isActive())){if(!inSb){if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.measure('simulation.tick',()=>tick(dt));else tick(dt)}else S.t+=dt*1.2;if(typeof AUDIO!=='undefined')AUDIO.update(dt);const h=S.t/60;let x=jv.x+gpMove.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),z=jv.y+gpMove.y+(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);const cameraYaw=typeof window!=='undefined'&&window.ISLA_PILOT_3D&&typeof window.ISLA_PILOT_3D.getOrbitYaw==='function'?window.ISLA_PILOT_3D.getOrbitYaw():null;if(cameraYaw!==null&&!riding){const inputX=x,inputZ=z,cos=Math.cos(cameraYaw),sin=Math.sin(cameraYaw);x=inputX*cos+inputZ*sin;z=-inputX*sin+inputZ*cos}const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
const inStreetFight=typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive();
if(inStreetFight){
  const rawX=jv.x+gpMove.x+(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0);
  const rawY=jv.y+gpMove.y+(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);
  STREET_FIGHT_ENGINE.holdState.dirX=rawX;
  STREET_FIGHT_ENGINE.holdState.dirY=rawY;
  STREET_FIGHT_ENGINE.playerFootwork(-rawY,rawX,dt);
  pl.mv=Math.hypot(rawX,rawY)>0.15?1:0;
}else if(inSb){if(l>.08){pl.x=clamp(pl.x+x*15*dt,-136,105);pl.z=clamp(pl.z+z*15*dt,-196,124)}}else if(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.isPassenger()){pl.mv=0}else if(riding&&!upFloor){pl.pose='';pl.bedSleep=null;if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);ride2(dt)}else if(l>.08&&!(pl.stun>tm)){if(typeof HOME_LIFE!=='undefined'&&HOME_LIFE.releaseFollow)HOME_LIFE.releaseFollow();if(pl.pose==='sit'||pl.pose==='lie')pl.pose='';pl.bedSleep=null;if(typeof cancelStationaryAnim==='function')cancelStationaryAnim(pl);const tired=S.e<20,injK=S.inj==='fractura'?.58:S.inj?.72:1,crK=pl.pose==='crouch'?.65:1,sp=((!tired&&!S.inj&&pl.pose!=='crouch'&&(run||K.shift||gpButtons[7]))?7:tired?2.7:4)*injK*crK*(upFloor?.85:inBld?.82:1),prevX=pl.x,prevZ=pl.z;pl.x+=x*sp*dt;pl.z+=z*sp*dt;pl.facingYaw=Math.atan2(x,z);
const octant=Math.abs(Math.round(pl.facingYaw*4/Math.PI));
if(octant!==0&&octant!==4)pl.fx=x;
pl.bk=octant>=3;
pl.fm=pl.bk?'b':octant===2?'s':'f';
pl.spriteView=octant===1?'df':octant===3?'db':pl.fm;
pl.mv=1;upFloor?colFloor(pl,.38):col(pl,inBld?.36:.5,false,prevX,prevZ)}else{pl.mv=0;if(pl.pose==='sit'||pl.pose==='lie')S.e=Math.min(100,S.e+dt*2.2)}
if(typeof AUDIO!=='undefined')AUDIO.updateFootsteps(dt);
if(tm>hngCd){if(S.ill){hngCd=tm+16;shout(pl,'¡Cof, cof! Tengo fiebre...',2.4)}else if(S.inj){hngCd=tm+16;shout(pl,'¡Ay, cómo me duele la pierna!',2.4)}else if(S.h<20){hngCd=tm+14;shout(pl,'Me ruge la barriga...',2.5)}}
if(!upFloor&&S.task&&S.task.k==='guide'&&Math.hypot(pl.x-S.task.x,pl.z-S.task.z)<3.2){toast(`📍 Llegaste: ${S.task.t}`);S.task=null}
if(!upFloor&&typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&typeof INITIAL_LIFE_DIRECTOR.tickOpeningActivity==='function')INITIAL_LIFE_DIRECTOR.tickOpeningActivity(dt);
if(!upFloor&&S.task&&S.task.k==='taxi'&&Math.hypot(pl.x-S.task.x,pl.z-S.task.z)<2.5){const tk=S.task;S.m+=tk.pay;S.e=Math.max(0,S.e-5);S.gigs++;H('g',2);H('m',2);S.task=null;anm(pl,'cheer',1.4);news(`Completaste una carrera hasta ${tk.destN}.`);toast(`🛵 ¡Entrega completada en ${tk.destN}! +$${tk.pay}`);checkCh()}
if(!upFloor){const previousBld=inBld;inBld=null;for(const b of B){if(!b.int)continue;if(b.openAir){b.open=1;continue}if(Math.abs(b.x-pl.x)>36||Math.abs(b.z-pl.z)>36){if(b.open)b.open=0;continue}if(!Number.isFinite(b.open))b.open=0;const dw=b.int.dw||1.8,side=b.int.entrySide||'north',x0=b.x-b.w/2,x1=b.x+b.w/2,z0=b.z-b.d/2,z1=b.z+b.d/2,cls=bldClosed(b),margin=previousBld===b?.18:.04,alreadyIn=pl.x>x0-margin&&pl.x<x1+margin&&pl.z>z0-margin&&pl.z<z1+margin;
const atDoor=side==='south'?Math.abs(pl.x-b.x)<dw/2+.55&&pl.z<=z0&&pl.z>z0-.85
  :side==='east'?Math.abs(pl.z-b.z)<dw/2+.55&&pl.x>=x1&&pl.x<x1+.85
  :side==='west'?Math.abs(pl.z-b.z)<dw/2+.55&&pl.x<=x0&&pl.x>x0-.85
  :Math.abs(pl.x-b.x)<dw/2+.55&&pl.z>=z1&&pl.z<z1+.85;
const ins=(alreadyIn&&(!cls||previousBld===b))||(!cls&&atDoor);if(ins)inBld=b;b.open+=((ins?1:0)-b.open)*Math.min(1,dt*8);if(b.open<.005)b.open=0;else if(b.open>.995)b.open=1}
if(!riding&&typeof HOME!=='undefined'&&tm>(typeof homeExitCooldown==='number'?homeExitCooldown:0)){
  if(HOME.canEnter('apto_ciudad').ok&&Math.abs(pl.x-(-28))<1.3&&pl.z>=-85.4&&pl.z<=-83.8){HOME.enterProperty('apto_ciudad');if(upFloor&&upFloor.id==='apto_ciudad')retPos={x:-28,z:-83.2}}
  else if(inBld&&inBld.int&&inBld.int.id==='casa_barrio'&&((S.home&&S.home.ownBarrio)||(typeof MP_LOCAL!=='undefined'&&MP_LOCAL.remoteHomeOwner('casa_barrio')))){
    if(pl.x<=24.55&&pl.z>=11.2&&pl.z<=12.8){homeExitCooldown=tm+1.1;enterFloor('casa_bano');if(upFloor&&upFloor.id==='casa_bano')retPos={x:25.4,z:12.0}}
    else if(pl.x>=31.45&&pl.z>=11.2&&pl.z<=12.8){
      const exps=typeof HOME!=='undefined'&&HOME.syncExpansionFloors?HOME.syncExpansionFloors('casa_barrio'):[];
      if(exps.length){homeExitCooldown=tm+1.1;const targetFl=exps[exps.length-1].flId;enterFloor(targetFl);if(upFloor&&upFloor.id===targetFl)retPos={x:30.6,z:12.0}}
      else if(typeof PHYS!=='undefined'&&PHYS.hasHomeExpansion('casa_barrio')){homeExitCooldown=tm+1.1;enterFloor('casa_extra');if(upFloor&&upFloor.id==='casa_extra')retPos={x:30.6,z:12.0}}
      else{homeExitCooldown=tm+2.5;toast('🏗️ Construye una ampliación en Mi Vivienda para abrir esta puerta.')}
    }
  }
}
const nd=distAt(pl.x,pl.z);if(nd!==curDist){curDist=nd;if(typeof WORLD_EXP!=='undefined')WORLD_EXP.streamRegions(pl.x,pl.z);toast(`📍 ${(DINFO[nd]&&DINFO[nd].n)||nd} — ${(DINFO[nd]&&DINFO[nd].sub)||'Isla Cero'}`)}}
else if((upFloor.id==='casa_bano'||upFloor.id==='casa_extra'||String(upFloor.id||'').startsWith('exp_'))&&tm>(typeof homeExitCooldown==='number'?homeExitCooldown:0)&&Math.abs(pl.x)<1.25&&pl.z>=(upFloor.d/2-.95)){homeExitCooldown=tm+1.2;exitFloor()}
const isLand=SW>=SH,spdZoom=riding?Math.min(2.2,Math.abs(vel)*.18):0;
const tD=isLand?(upFloor?5.3:inBld?5.6:riding?7.2+spdZoom:6.2):(upFloor?6.4:inBld?6.75:9);
// PJ sitúa los pies en hy + CH * F / D. Mantenerlos dentro del encuadre horizontal.
const tCH=isLand?(SH*(riding?.82:.79)-hy)*tD/F:(upFloor?5.6:inBld?6.0:8);
D+=(tD-D)*Math.min(1,dt*5);CH+=(tCH-CH)*Math.min(1,dt*5);
for(const n of NP){if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()&&STREET_FIGHT_ENGINE.session.enemy.actor===n){n.vis=1;n.mv=0;continue}if(n.sleepTask){n.vis=0;continue}if(typeof NPC_TRANSIT!=='undefined'&&NPC_TRANSIT.isRiding(n)){n.vis=0;n.mv=0;continue}const sc=schedNP(n,h);const wantVis=!!sc.vis;if(!wantVis&&n.vis&&!(n.L&&n.L.gl)&&Math.hypot(n.px-pl.x,n.pz-pl.z)<28&&Math.hypot(n.px-(n.hx||n.px),n.pz-(n.hz||n.pz))>1.8){const navDt=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.navigationDt(n,dt):dt;if(navDt>0)navStep(n,n.hx||n.px,n.hz||n.pz,1.9,navDt);continue}n.vis=wantVis;n.sAct=sc.act;if(!n.vis&&!(n.L&&n.L.gl))continue;const workGoal=sc.act==='work'||!!(n.L&&n.L.gl&&n.L.gl.act==='work'),workStart=Number.isFinite(n.h0)?n.h0:8,nDistance=n.L&&n.L.gl?Math.hypot(n.L.gl.x-n.px,n.L.gl.z-n.pz):0;n.rushing=!!(workGoal&&h>workStart+.25&&nDistance>1.35);const q=(n.L&&n.L.gl&&!sc.chase)?[n.L.gl.x,n.L.gl.z]:[sc.x,sc.z];
if(!(n.at>tm&&(n.aa==='down'||n.aa==='fall'))){const navDt=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.navigationDt(n,dt):dt;if(navDt>0){navStep(n,q[0],q[1],sc.chase?2.8:n.rushing?3.1:1.8,navDt);if(n.mv&&typeof cancelStationaryAnim==='function')cancelStationaryAnim(n)}}
if(sc.prot&&Math.hypot(n.px-(-13.2),n.pz-(-8.8))<1.8&&tm>protCd){protCd=tm+22;S.st.sawProt=1;if(Math.hypot(pl.x-n.px,pl.z-n.pz)<10){shout(n,'Rosa, la cuota de protección no espera.',3);shout(NP[0],'El Consorcio me ahorca y tú también, Mikey.',3);checkCh()}}
if(sc.chase&&Math.hypot(n.px-pl.x,n.pz-pl.z)<2.3&&!cur){shout(n,'¡Ey! Hoy es viernes, hablemos.',2);fridayDlg()}}
_simTickIdx++;_amAccDt+=dt;
const _runAm=!_perfProf||_perfProf.simSkip<=1||(_simTickIdx%_perfProf.simSkip===0);
if(_runAm){const amDt=_amAccDt;_amAccDt=0;AM.forEach((a,i)=>{if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()&&STREET_FIGHT_ENGINE.session.enemy.actor===a){a.vis=1;a.mv=0;return}if(a.L?.gl?.act==='service_garbage_ride'){a.vis=0;a.mv=0;return}if(a.sleepTask){a.vis=0;return}if(typeof NPC_TRANSIT!=='undefined'&&NPC_TRANSIT.isRiding(a)){a.vis=0;a.mv=0;return}const sc=schedAM(a,h,i);const wantVis=!!sc.vis;if(!wantVis&&a.vis&&!(a.L&&a.L.gl)&&Math.hypot(a.x-pl.x,a.z-pl.z)<28&&Math.hypot(a.x-(a.hx||a.x),a.z-(a.hz||a.z))>1.8){const navDt=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.navigationDt(a,amDt):amDt;if(navDt>0)navStep(a,a.hx||a.x,a.hz||a.z,1.7,navDt);return}a.vis=wantVis;if(!a.vis&&!(a.L&&a.L.gl))return;if(sc.sit!==undefined&&!(a.L&&a.L.gl))a.t=sc.sit?'sit':'stand';const workGoal=sc.act==='work'||!!(a.L&&a.L.gl&&a.L.gl.act==='work'),workStart=Number.isFinite(a.h0)?a.h0:8,nDistance=a.L&&a.L.gl?Math.hypot(a.L.gl.x-a.x,a.L.gl.z-a.z):0;a.rushing=!!(workGoal&&h>workStart+.25&&nDistance>1.35);const q=(a.L&&a.L.gl)?[a.L.gl.x,a.L.gl.z]:(sc.x!==undefined?[sc.x,sc.z]:(a.pts?a.pts[Math.floor(S.t/(a.int||60))%a.pts.length]:[a.x,a.z]));
if(!(a.at>tm&&(a.aa==='down'||a.aa==='fall'))){const navDt=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.navigationDt(a,amDt):amDt;if(navDt>0){navStep(a,q[0],q[1],a.rushing?2.6:a.sp||1.4,navDt);if(typeof NPC_COH!=='undefined')NPC_COH.updateNpcState(a)}}});}if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.measure('simulation.world',()=>trf(dt));else trf(dt)}
if(typeof WORK_SHIFT!=='undefined')WORK_SHIFT.tick(dt);
const inTrans=typeof CARIB!=='undefined'&&CARIB.isRidingTransit();
const inDecor=typeof PHYS!=='undefined'&&PHYS.decorMode&&PHYS.decorMode.active;
const hudInterval=(_perfProf&&_perfProf.hudInterval)||(_perfLow?160:90);
const effectiveHudInterval=riding?Math.min(hudInterval,33):hudInterval;
const hudNow=now-lastHudUpdate>=effectiveHudInterval;
if(hudNow){lastHudUpdate=now;tgt=cur||riding||inTrans||inDecor||inSb?null:near();setHudText($('bA'),'bA',inSb?'🧪 Sandbox':inDecor?'📐 Colocar':inTrans?'¡Parada!':riding?'Bajar':tgt?(tgt.veh?(tgt.down?'Levantar: ':tgt.t==='bici'?'Subir: ':'Vehículo: '):'')+tgt.n.split(',')[0]:'Acción');$('bA').style.opacity=(tgt||riding||inTrans||inDecor||inSb)?1:.55;if($('bA').classList)$('bA').classList.toggle('hot',!!((tgt&&!riding)||inTrans||inDecor||inSb));document.body.classList.toggle('riding',!!riding);const dMode=typeof getDriveMode==='function'?getDriveMode():'steer_north';document.body.classList.toggle('drive-rotary',!!riding&&dMode==='rotary');document.body.classList.toggle('drive-steer-north',!!riding&&dMode==='steer_north');document.body.classList.toggle('drive-arcade',!!riding&&dMode==='arcade');setHudText($('kh'),'kh',document.body.classList.contains('gamepad-mode')?(riding?(dMode==='arcade'?'Mando: stick mover · LB drift · Y modo aéreo · A/B bajar':'Mando: stick girar · RT acelerar · LT frenar · Y modo aéreo · A/B bajar'):'Mando: stick mover · RT correr · A acción · X mochila · Start teléfono'):riding?(dMode==='arcade'?'WASD Mover · Espacio Freno/Drift · V Modo · H Bocina · E Bajar':'W/S Acel/Reversa · A/D Girar · Espacio Freno · V Modo · H Bocina · E Bajar'):'WASD Mover · E Acción · I Mochila · M Teléfono · Shift Correr');{const g=$('gp');g.hidden=!riding;if(riding)setHudText(g,'gp',gpText());const dmBtn=$('bDriveMode');if(dmBtn){dmBtn.hidden=!riding;if(riding)setHudText(dmBtn,'dmBtn',typeof driveModeLabel==='function'?driveModeLabel(dMode):dMode)}const dh=$('driveHud');if(dh){dh.hidden=!riding||!!cur;if(!dh.hidden){const v=riding,st=v.t!=='bici'?S.vs[v.t]:null,kmh=Math.round(Math.abs(vel)*3.6),pctSpd=Math.min(100,Math.round(kmh/(v.speedLimit||55)*100)),nl=typeof nextLight==='function'?nextLight():null;setHudText($('dhVeh'),'dhVeh',`${v.t==='car'?'🚘':v.t==='moto'?'🛵':'🛴'} ${v.n}`);const signalEl=$('dhLight');
if(signalEl){
  const notice=nl&&nl.gap>=0?({g:'🟢 PASO',y:'🟡 PRECAUCIÓN',r:'🔴 ALTO',off:'⚫ SIN LUZ'}[nl.ph]+' · '+Math.ceil(nl.gap)+' m'):'';
  setHudText(signalEl,'dhLight',notice);
  if(notice&&nl.ph==='r'&&v.signalApproach?.head===nl.head)v.signalApproach.displayed=true;
}
const engBtn=$('dhEng');if(engBtn){engBtn.hidden=v.t==='bici';if(!engBtn.hidden){setHudText(engBtn,'dhEng',v.on?'🔑 ON':'🔑 OFF');engBtn.classList.toggle('on',!!v.on);engBtn.classList.toggle('off',!v.on)}}setHudText($('dhMode'),'dhMode',typeof driveModeLabel==='function'?driveModeLabel(dMode):dMode);setHudText($('dhGear'),'dhGear',String(v.g||'1'));setHudText($('dhSpeed'),'dhSpeed',String(kmh));
const sign=$('dhLimit'),limit=v.speedLimit;
if(sign){
  const active=S.driveAssist!==false,actual=Math.abs(vel)*3.6;
  setHudText(sign,'dhLimit',limit?('Máx. '+limit+(active?' · AUTO':' · LIBRE')):'Sin calzada');
  sign.setAttribute('aria-pressed',String(active));
  sign.dataset.level=!limit?'off':actual>limit+.001?'over':actual>=limit*.9?'near':'ok';
}
const sBar=$('dhSpeedBar');if(sBar)sBar.style.width=`${pctSpd}%`;const fEl=$('dhFuel'),eEl=$('dhEngPct'),hEl=$('dhHoverPct');if(v.t==='bici'){setHudText(fEl,'dhFuel',`⚡ ${Math.round(S.boardCharge??100)}%`);if(fEl)fEl.classList.toggle('low',S.boardCharge<20);if(eEl)eEl.hidden=true;if(hEl)hEl.hidden=true}else{const fl=Math.round(S[FK(v)]||0),en=Math.round(st.eng||0),hv=Math.round(st.tir||0);setHudText(fEl,'dhFuel',`⛽ ${fl}%`);if(fEl)fEl.classList.toggle('low',fl<25);if(eEl){eEl.hidden=false;setHudText(eEl,'dhEngPct',`🔧 ${en}%`);eEl.classList.toggle('low',en<25)}if(hEl){hEl.hidden=false;setHudText(hEl,'dhHoverPct',`⚡ ${hv}%`);hEl.classList.toggle('low',hv<25)}}setHudText($('dhHint'),'dhHint',dMode==='steer_north'?'W/S Acelerar·Reversa · A/D Girar suave · Cámara Norte':dMode==='rotary'?'W/S Acelerar·Reversa · A/D Girar · Cámara rotatoria':'WASD Dirección directa · Espacio Freno/Drift')}}const cb=$('cqcBar');if(cb){const hasGun=typeof COMBAT!=='undefined'&&!!COMBAT.equippedWeapon();const inFight=!!(CQC||(typeof COMBAT!=='undefined'&&COMBAT.live.active)||(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()));cb.hidden=!((inFight||hasGun)&&!cur&&!riding);if($('cqcAim'))$('cqcAim').hidden=!hasGun;if($('cqcFire'))$('cqcFire').hidden=!hasGun}}
{const ob=$('ob'),u=S.msgs.some(m=>m.u)||(typeof LIFE!=='undefined'&&typeof LIFE.unreadTotal==='function'&&LIFE.unreadTotal()>0);$('bdg').hidden=!u;const ib=$('ibdg');if(ib){ib.hidden=!S.inv.length;if(S.inv.length)setHudText(ib,'ibdg',String(S.inv.length))}
const missionHud=typeof MD!=='undefined'&&typeof MD.hudObjective==='function'?MD.hudObjective():'';
const initLifeHud=typeof INITIAL_LIFE_DIRECTOR!=='undefined'&&typeof INITIAL_LIFE_DIRECTOR.getHudHint==='function'?INITIAL_LIFE_DIRECTOR.getHudHint():'';
const txt=S.jail>0?`🚔 Bajo custodia (${S.jail}h) — Paga fianza, llama a un contacto o trabaja en celda`:S.wanted>0?`🚨 Nv. ${S.wanted} · ${patrolContact?'Te ven · dobla la esquina o entra en un local':'Rastreando · '+Math.max(0,Math.ceil(evadeT))+' s para bajar la alerta'}`:S.inj?`🩹 Herido (${S.inj}) — Ve a Botica de Doña Milagros o Clínica Consorcio`:S.ill?`🤒 Con ${S.ill} — Pasa por la Botica de Barrio Sur o Clínica`:S.task?`🎯 ${S.task.t} (+$${S.task.pay})`:missionHud?missionHud:initLifeHud?initLifeHud:S.bill>0?`⚡ Recibo Consorcio Cero pendiente: $${S.bill} (abre 📱)`:((S.d-1)%7===4&&S.debt>0&&S.paidW<20)?`⚠️ Viernes de cobro: abona $20 a Mikey`:S.y<25?`🧼 Higiene baja: pasa por la Ducha pública o compra jabón a Yeyo`:'';
ob.hidden=!txt;if(txt)setHudText(ob,'ob',formatPCMoneyText(txt))}}
const modalFullOpen=!!(cur&&!cur.liveDock&&$('dlg')&&!$('dlg').hidden);
const effFrameMs=modalFullOpen?180:(drawFrameMs||(_perfLow?1000/30:0));
const pilotRendering=!!(window.ISLA_PILOT_3D&&window.ISLA_PILOT_3D.active);
const skipLegacy2D=!!(pilotRendering||(window.ISLA_3D_PRIMARY&&!(window.ISLA_PILOT_3D&&window.ISLA_PILOT_3D.startError)));
if(!window.ISLA_PERFORMANCE||window.ISLA_PERFORMANCE.isEnabled('rendering')){
  if(!skipLegacy2D&&(!effFrameMs||now-lastDraw>=effFrameMs)){
    if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.measure('render.classic',draw);else draw();
    if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.recordFrame('classic');
    lastDraw=now;
  }
}
if(typeof syncStreetFightHud3D==='function')syncStreetFightHud3D(pilotRendering);
if(cur&&$('pie')&&!$('pie').hidden&&typeof updatePiePos==='function')updatePiePos(cur);
if(hudNow){const hh=Math.floor(S.t/60),mm=Math.floor(S.t%60),blkSt=typeof blackoutStatus==='function'?blackoutStatus(pl.x,pl.z):{scope:BLK?'island':'none',label:'',shortLabel:'',hereNoPower:!!BLK},wI=(blkSt.scope==='island'||blkSt.hereNoPower)?'⚡':RAIN>.25?'🌧️':(hh<6||hh>=19)?'🌙':(hh>=17)?'🌅':'☀️';
const mb=typeof moneyBreakdown==='function'?moneyBreakdown():{cleanCash:S.m||0,bankTotal:S.bank||0,illicit:0};setHudText($('mo'),'mo',`💵 ${formatPCAmount(mb.cleanCash)}`);const bankHud=$('bankHud');setHudText(bankHud,'bankHud',`🏦 ${formatPCAmount(mb.bankTotal)}`);const illicitHud=$('illicitHud');if(illicitHud){illicitHud.hidden=!(mb.illicit>0);if(!illicitHud.hidden)setHudText(illicitHud,'illicitHud',`🕵️ ${formatPCAmount(mb.illicit)}`)}const tiEl=$('ti'),blkSuffix=blkSt.scope==='island'?' · Apagón isla':(blkSt.hereNoPower?' · Sin luz aquí':'');setHudText(tiEl,'ti',`${wI} ${S.env&&S.env.temp?S.env.temp+'°C ':''}${dayN()} ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}${blkSuffix}`);if(tiEl)tiEl.title=blkSt.label||'';const totDebt=typeof PHYS!=='undefined'?PHYS.totalDebt():(S.debt||0);
const deEl=$('de');setHudText(deEl,'de',S.wanted>0?`🚨 Nv.${S.wanted} · ${formatPCAmount(S.fines)}`:S.fines>0?`⚖️ Multas ${formatPCAmount(S.fines)}`:riding&&riding.t!=='bici'?`⛽ ${Math.round(S[FK(riding)])}%`:`📍 ${upFloor?upFloor.n.split('·')[0].trim():DINFO[curDist].n.split(' ')[0]}`);
if(deEl)deEl.title=(S.wanted>0||S.fines>0)?'Clic para ver multas y motivo de persecución policial':'';
const debtHud=$('debt');debtHud.hidden=totDebt<=0;if(!debtHud.hidden)setHudText(debtHud,'debt',`💳 ${formatPCAmount(totDebt)}`);
if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.hud();
const hunger=clamp(S.h,0,100),thirst=clamp(S.thirst,0,100),hungerHalf=$('needHunger'),thirstHalf=$('needThirst');
[[hungerHalf,hunger], [thirstHalf,thirst]].forEach(([el,value])=>{el.style.setProperty('--p',Math.round(value));el.classList.toggle('low',value<30);el.classList.toggle('critical',value<15)});
$('needsGauge').setAttribute('aria-label',`Hambre ${Math.round(hunger)}%, sed ${Math.round(thirst)}%`);
$('b2').style.width=S.e+'%';$('b3').style.width=S.y+'%';$('b4').style.width=clamp(S.hp,0,100)+'%';
[['s2',S.e],['s3',S.y],['s4',S.hp]].forEach(([id,v])=>{const el=$(id);if(el){if(el.classList)el.classList.toggle('low',v<25);if(el.style&&el.style.setProperty)el.style.setProperty('--p',Math.round(clamp(v,0,100)))}});[['trendHunger',hudTrend('h',S.h)],['trendThirst',hudTrend('thirst',S.thirst)]].forEach(([id,direction])=>{const el=$(id);if(el){el.textContent=direction;el.classList.toggle('up',direction==='↑');el.classList.toggle('down',direction==='↓')}});const illnessStatus=$('illnessStatus'),illSeverity=$('illSeverity');if(S.ill){const level=S.hp<=35?'severe':S.hp<=65?'moderate':'mild',levelName=level==='severe'?'Grave':level==='moderate'?'Moderada':'Leve',rank=level==='severe'?'3':level==='moderate'?'2':'1',illName=({fiebre:'Fiebre',intox:'Intoxicación',intoxicacion:'Intoxicación'})[S.ill]||String(S.ill);illnessStatus.hidden=false;illnessStatus.dataset.level=level;illnessStatus.querySelector('span').textContent=`🤒 ${illName}`;illnessStatus.title=`${illName} · ${levelName} · Salud ${Math.round(S.hp)}%`;illnessStatus.setAttribute('aria-label',`Enfermedad: ${illName}, gravedad ${levelName.toLowerCase()}, nivel ${rank}`);illSeverity.textContent=rank}else illnessStatus.hidden=true;if(typeof NAV_HUD!=='undefined')NAV_HUD.updateHudDom(typeof NAV_HUD.getSharedGpsState==='function'?NAV_HUD.getSharedGpsState({noAutoClear:true}):NAV_HUD.resolveGpsTarget({noAutoClear:true}),typeof MP_LOCAL!=='undefined'&&MP_LOCAL.getRemotes?MP_LOCAL.getRemotes():null,pl);if(typeof GAME_FILTERS!=='undefined')GAME_FILTERS.sync();if(typeof PHYS!=='undefined')PHYS.smartHudTick();if(typeof HUD_MANAGER!=='undefined')HUD_MANAGER.sync()}}
addEventListener('pointerdown',()=>{if(typeof AUDIO!=='undefined')AUDIO.unlock()},{passive:true});
addEventListener('keydown',()=>{if(typeof AUDIO!=='undefined')AUDIO.unlock()},{passive:true});
$('hudTopPeek').addEventListener('click',()=>{if(typeof PHYS!=='undefined')PHYS.wakeTopHud(5)});
$('hudNeedsPeek').addEventListener('click',()=>{if(typeof PHYS!=='undefined')PHYS.wakeVitalsHud(5)});
if($('ob')){$('ob').setAttribute('role','button');$('ob').setAttribute('tabindex','0');$('ob').title='Abrir Diario de Misiones y Objetivos';$('ob').addEventListener('click',()=>{if(cur)return;const hasAct=typeof MD!=='undefined'&&Object.keys(MD.ensure().active||{}).length>0;if(typeof journalDlg==='function')journalDlg(hasAct?'activas':'disponibles');else if(typeof menu==='function')menu('hoy')})}
if($('de')){$('de').setAttribute('role','button');$('de').setAttribute('tabindex','0');$('de').addEventListener('click',()=>{if(cur)return;if((S.wanted>0||S.fines>0||(S.charges&&S.charges.length))&&typeof openPoliceRecordDlg==='function')openPoliceRecordDlg();else if(typeof menu==='function')menu('hoy')})}
if($('gpsClear'))$('gpsClear').addEventListener('click',()=>{if(typeof NAV_HUD!=='undefined')NAV_HUD.clearGpsRoute()});
if($('workShiftCancel'))$('workShiftCancel').addEventListener('click',()=>{if(typeof WORK_SHIFT!=='undefined')WORK_SHIFT.cancel()});
if($('mpHud'))$('mpHud').addEventListener('click',()=>{if(typeof MP_LOCAL!=='undefined')MP_LOCAL.openApp()});
if(typeof HOME_LIFE!=='undefined')HOME_LIFE.syncKidsBodyClass();
if($('dhLimit'))$('dhLimit').addEventListener('click',()=>{
  S.driveAssist=S.driveAssist===false;
  toast(S.driveAssist?'Limitador automático activado.':'Limitador desactivado. Vigila el límite de la vía.');
});
if($('dhMode'))$('dhMode').addEventListener('click',()=>{if(typeof cycleDriveMode==='function')cycleDriveMode()});
if($('dhEng'))$('dhEng').addEventListener('click',()=>{if(typeof toggleEng==='function')toggleEng()});
if($('dhHorn'))$('dhHorn').addEventListener('click',()=>{if(typeof honkHorn==='function')honkHorn()});
if($('dhExit'))$('dhExit').addEventListener('click',()=>{if(typeof dismount2==='function')dismount2()});
// --- Puente explícito de estado global (P0) para motores y directores (window.S, pl, NP, AM, etc.) ---
(() => {
  if (typeof window === 'undefined') return;
  const bind = (name, getter, setter) => {
    try {
      const desc = { configurable: true, enumerable: true, get: getter };
      if (setter) desc.set = setter;
      Object.defineProperty(window, name, desc);
    } catch (_) {}
  };
  bind('S', () => S, v => { S = v; });
  bind('pl', () => pl);
  bind('NP', () => NP);
  bind('AM', () => AM);
  bind('inBld', () => inBld, v => { inBld = v; });
  bind('upFloor', () => upFloor, v => { upFloor = v; });
  bind('riding', () => riding, v => { riding = v; });
  bind('BLK', () => BLK, v => { BLK = !!v; });
  bind('RAIN', () => RAIN, v => { RAIN = Number(v) || 0; });
  bind('tm', () => tm, v => { tm = Number(v) || 0; });
  bind('CQC', () => CQC, v => { CQC = v; });
  bind('SW', () => SW, v => { SW = Number(v) || SW; });
  bind('SH', () => SH, v => { SH = Number(v) || SH; });
  bind('WSIZE', () => WSIZE);
  bind('curDist', () => curDist, v => { curDist = v; });
  bind('H', () => H);
  bind('ITEMS', () => ITEMS);
  if (typeof PLAYER_LIFE !== 'undefined') window.PLAYER_LIFE = PLAYER_LIFE;
})();
// --- Overlay 2D de HUD de combate cuando el renderizador 3D (ISLA_PILOT_3D) está activo ---
let _sfHudCanvas = null, _sfHudCtx = null;
function syncStreetFightHud3D(pilotRendering) {
  const fighting = typeof STREET_FIGHT_ENGINE !== 'undefined' && STREET_FIGHT_ENGINE.isActive();
  document.body.classList.toggle('street-fight-active', !!fighting);
  const active = !!(pilotRendering && typeof STREET_FIGHT_ENGINE !== 'undefined' && STREET_FIGHT_ENGINE.isActive() && typeof document !== 'undefined');
  if (!active) {
    if (_sfHudCanvas) _sfHudCanvas.style.display = 'none';
    return;
  }
  if (!_sfHudCanvas) {
    _sfHudCanvas = document.createElement('canvas');
    _sfHudCanvas.id = 'sfHudCanvas';
    Object.assign(_sfHudCanvas.style, {
      position: 'fixed', inset: '0', width: '100%', height: '100%',
      zIndex: '6', pointerEvents: 'none', display: 'block'
    });
    document.body.appendChild(_sfHudCanvas);
    _sfHudCtx = _sfHudCanvas.getContext('2d');
  }
  const w = Math.max(320, Math.round(window.innerWidth || SW || 800));
  const h = Math.max(240, Math.round(window.innerHeight || SH || 600));
  if (_sfHudCanvas.width !== w || _sfHudCanvas.height !== h) {
    _sfHudCanvas.width = w;
    _sfHudCanvas.height = h;
  }
  _sfHudCanvas.style.display = 'block';
  _sfHudCtx.clearRect(0, 0, w, h);
  STREET_FIGHT_ENGINE.drawCombatHud(_sfHudCtx);
}
let gameRunning=false;
function startGameLoop(){
  if(gameRunning||modelCatalogMode)return;
  gameRunning=true;
  last=performance.now();
  setInterval(save,10000);
  if(window.ISLA_PERFORMANCE)window.ISLA_PERFORMANCE.setLoop('simulation',true);
  requestAnimationFrame(loop);
  window.dispatchEvent(new Event('isla:playing'));
}
