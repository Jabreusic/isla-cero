// ISLA CERO — 07: Suelo Mode 7, Cartoon 3D, conducción, física, accidentes, vida NPC, policía y clima
// ---------- Render: suelo Mode 7 (4 distritos + ciudad perimetral + costa este) ----------
const cv=$('cv');let ctx=cv.getContext('2d',{alpha:false}),SW=320,SH=560,hy=150,F=288,CH=8,D=9,gc=document.createElement('canvas'),gx=gc.getContext('2d',{alpha:false,willReadFrequently:true}),img,u32;const legacyMainContext=ctx;var _groundDirty=true;
// Configuración gráfica y perfiles de rendimiento movidos a js/07c-gfx-config.js
function rs(){const g=getGfxCfg(),perf=getPerfProfile(g),sc={ultrabaja:.62,baja:.8,media:1,alta:1.45,ultra:1.85}[g.quality]||1;const vw=(typeof visualViewport!=='undefined'&&visualViewport&&visualViewport.width)||innerWidth,vh=(typeof visualViewport!=='undefined'&&visualViewport&&visualViewport.height)||innerHeight,ar=vw/Math.max(1,vh);const pc=(g.display==='pc')||(g.display==='auto'&&vw>=960&&ar>=1.25&&(!window.matchMedia||window.matchMedia('(pointer:fine)').matches));if(document.body&&document.body.classList){document.body.classList.toggle('pc-mode',pc);document.body.classList.toggle('perf-low',perf.lowFx);document.body.classList.toggle('perf-ultralow',perf.ultraLow);document.body.classList.toggle('mobile-landscape',!pc&&vw>vh&&vh<=540);document.body.classList.toggle('is-fullscreen',isFullscreenActive())}const minW=perf.ultraLow?200:perf.low?256:320,minH=perf.ultraLow?150:perf.low?192:240;if(ar>=1||pc){SH=Math.round((pc?360:300)*sc);SW=clamp(Math.round(SH*ar),minW,Math.round(1200*sc));hy=Math.round(SH*.23);F=Math.round(SH*.95)}else{SW=Math.round(320*sc);SH=clamp(Math.round(SW/ar),minH,Math.round(720*sc));hy=Math.round(SH*.27);F=Math.min(SW,SH)*.9}const isCoarseMobile=g.display==='movil'||(!pc&&typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);const pixelCaps=isCoarseMobile?{ultrabaja:42000,baja:78000,media:185000,alta:340000,ultra:560000}:{ultrabaja:56000,baja:110000,media:280000,alta:560000,ultra:880000},pixelCap=pixelCaps[g.quality]||(isCoarseMobile?185000:280000),pixels=SW*SH;if(pixels>pixelCap){const k=Math.sqrt(pixelCap/pixels);SW=Math.max(minW,Math.round(SW*k));SH=Math.max(minH,Math.round(SH*k));if(ar>=1||pc){hy=Math.round(SH*.23);F=Math.round(SH*.95)}else{hy=Math.round(SH*.27);F=Math.min(SW,SH)*.9}}cv.width=SW;cv.height=SH;gc.width=SW;gc.height=SH-hy;img=gx.createImageData(SW,SH-hy);u32=new Uint32Array(img.data.buffer);if(typeof _groundDirty!=='undefined')_groundDirty=true;if(typeof syncPerfRuntime==='function')syncPerfRuntime()}addEventListener('resize',rs);addEventListener('orientationchange',()=>{rs();setTimeout(rs,180)});if(typeof visualViewport!=='undefined'&&visualViewport)visualViewport.addEventListener('resize',rs);if(typeof document!=='undefined'&&document.addEventListener){const onFsChange=()=>{const active=isFullscreenActive();if(_wasFullscreenActive&&!active)_userExitedFullscreen=true;_wasFullscreenActive=active;rs();setTimeout(rs,160)};document.addEventListener('fullscreenchange',onFsChange);document.addEventListener('webkitfullscreenchange',onFsChange);const onGesture=()=>{tryAutoFullscreenOnGesture()};document.addEventListener('pointerdown',onGesture,{capture:true,passive:true});document.addEventListener('touchend',onGesture,{capture:true,passive:true});document.addEventListener('click',onGesture,{capture:true,passive:true})}rs();
// Textura territorial movida a js/07a-ground-texture.js (búfer Mode 7 bajo demanda).
const SEA=0xffa37d2b,CITY=0xff756e6c;
let _gCx=NaN,_gCz=NaN,_gCh=NaN,_gW=0,_gH=0;
const nc=document.createElement('canvas');nc.width=nc.height=64;{const g=nc.getContext('2d');for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#000':'#fff';g.fillRect(Math.random()*64,Math.random()*64,1,1)}}const grain=ctx.createPattern(nc,'repeat');
function ground(cx,cz0){
  const rows=SH-hy;
  const perf=typeof _perfProf!=='undefined'&&_perfProf?_perfProf:getPerfProfile();
  const eps=perf.groundDirtyEps||.006;
  if(!_groundDirty&&_gW===SW&&_gH===rows&&Math.abs(cx-_gCx)<eps&&Math.abs(cz0-_gCz)<eps&&Math.abs(CH-_gCh)<eps)return;
  _groundDirty=false;_gCx=cx;_gCz=cz0;_gCh=CH;_gW=SW;_gH=rows;
  const td=(typeof ensureMode7GroundBuffer==='function')?ensureMode7GroundBuffer():(typeof TD!=='undefined'?TD:null);if(!td)return;
  const halfW=SW*.5,chF=CH*F,invF=1/F,ts=TS,ppu=PPU,wx0=WX0,wz0=WZ0,sea=SEA,city=CITY,buf=u32;
  const stepY=(typeof _perfLow!=='undefined'&&_perfLow)?2:(perf.groundStepY||1);
  const stepX=perf.groundStepX||1;
  const maxZd=perf.maxGroundDist||80;
  const useBilinear=!perf.low&&!perf.ultraLow&&stepX===1&&stepY===1;
  const tsMax=ts-1;
  for(let j=0;j<rows;j+=stepY){
    const zd=chF/(j+1),o=j*SW;
    if(zd>maxZd){
      buf.fill(0,o,Math.min(buf.length,o+SW*stepY));
      continue;
    }
    const tz=(cz0-zd-wz0)*ppu,st=zd*invF*ppu,t0=(cx-halfW*zd*invF-wx0)*ppu;
    if(tz<0||tz>=ts){
      if(stepX===2){
        for(let i=0;i<SW;i+=2){const c=(t0+i*st)>=ts?sea:city;buf[o+i]=c;if(i+1<SW)buf[o+i+1]=c}
      }else{
        for(let i=0;i<SW;i++)buf[o+i]=(t0+i*st)>=ts?sea:city;
      }
    }else if(useBilinear&&zd<28){
      const iz=tz|0,iz1=iz<tsMax?iz+1:iz,ro0=iz*ts,ro1=iz1*ts;
      const fz=((tz-iz)*256)|0,ifz=256-fz;
      for(let i=0;i<SW;i++){
        const tx=t0+i*st;
        if(tx<0){buf[o+i]=city;continue}
        if(tx>=ts){buf[o+i]=sea;continue}
        const ix=tx|0,ix1=ix<tsMax?ix+1:ix;
        const c00=td[ro0+ix],c10=td[ro0+ix1],c01=td[ro1+ix],c11=td[ro1+ix1];
        if(c00===c10&&c00===c01&&c00===c11){buf[o+i]=c00;continue}
        const fx=((tx-ix)*256)|0,ifx=256-fx;
        const w00=(ifx*ifz)>>8,w10=(fx*ifz)>>8,w01=(ifx*fz)>>8,w11=256-w00-w10-w01;
        const r=((c00&255)*w00+(c10&255)*w10+(c01&255)*w01+(c11&255)*w11)>>8;
        const g=(((c00>>8)&255)*w00+((c10>>8)&255)*w10+((c01>>8)&255)*w01+((c11>>8)&255)*w11)>>8;
        const b=(((c00>>16)&255)*w00+((c10>>16)&255)*w10+((c01>>16)&255)*w01+((c11>>16)&255)*w11)>>8;
        buf[o+i]=0xff000000|(b<<16)|(g<<8)|r;
      }
    }else{
      const ro=(tz|0)*ts;
      if(stepX===2){
        for(let i=0;i<SW;i+=2){const tx=t0+i*st,c=(tx>=0&&tx<ts)?td[ro+(tx|0)]:(tx>=ts?sea:city);buf[o+i]=c;if(i+1<SW)buf[o+i+1]=c}
      }else{
        for(let i=0;i<SW;i++){const tx=t0+i*st;buf[o+i]=(tx>=0&&tx<ts)?td[ro+(tx|0)]:(tx>=ts?sea:city)}
      }
    }
    if(stepY===2&&j+1<rows)buf.copyWithin(o+SW,o,o+SW);
  }
  gx.putImageData(img,0,0);
}
const lerpc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t|0),rgb=c=>`rgb(${c})`,OL='#2b1d14';
// Sprites 2D de cartón (cabezas, ropa, poses, animaciones, ISLA_CHARACTER_DRAW) movidos a js/07e-cardboard-sprites.js
// Física de vehículos e infracciones de tránsito movidas a js/07b-vehicle-physics.js
function rider(m,t,k,c){
  const p=PJ(m.wx,.765+(m.yOffset||0),m.wz);
  if(!p)return;
  const side=m.ax==='x',bk=!side&&m.dir<0;
  drawSprite(c,p[0],p[1],F/(CZ0-m.wz),k,0,m.dir||1,0,false,'scoot',bk,side?'s':bk?'b':'f',false,0);
}
function driver(v,s){
  const p=T3({wx:v.x,wz:v.z,ax:v.ax,dir:v.dir},.15,1.6-vehicleHoverDrop(v),.34);
  if(!p)return;
  ctx.save();
  ctx.beginPath();ctx.rect(p[0]-.29*s,p[1]-.21*s,.58*s,.42*s);ctx.clip();
  drawSprite(v===riding?plColor():v.driverColor||v.c,p[0],p[1]+.76*s,s*.56,
    v===riding?9:v.k||0,0,v.dir||1,0,false,'ride',false,v.ax==='x'?'s':'f',false,0);
  ctx.restore();
}
// Simulación de mundo (choques, vida NPC, policía, apagones, eventos) movida a js/07d-world-simulation.js
function palm(x,y,s){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,.9*s,.25*s,0,0,7);ctx.fill();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,s*.08);ctx.fillStyle='#a47148';ctx.beginPath();ctx.moveTo(-.18*s,0);ctx.lineTo(.18*s,0);ctx.lineTo(.1*s,-3.4*s);ctx.lineTo(-.1*s,-3.4*s);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle='#38b000';for(let i=0;i<5;i++){ctx.save();ctx.translate(0,-3.4*s);ctx.rotate(-1.3+i*.65+Math.sin(tm*1.5+i)*.05);ctx.beginPath();ctx.ellipse(0,-.8*s,.28*s,1*s,0,0,7);ctx.fill();ctx.stroke();ctx.restore()}ctx.restore()}
function houseWall(b,face,xA,zA,xB,zB){const p0=PJ(xA,0,zA),p1=PJ(xB,0,zB),p2=PJ(xB,b.h,zB),p3=PJ(xA,b.h,zA),anchor=PJ(b.x,0,b.z+b.d/2);if(!p0||!p1||!p2||!p3||!anchor)return;const op=Number.isFinite(b.open)?clamp(b.open,0,1):0;ctx.save();ctx.translate(anchor[0],anchor[1]);if(op>0){ctx.globalAlpha=clamp(1-op*1.12,0,1);ctx.scale(1,1-op*.32)}ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,F/Math.max(.6,CZ0-(zA+zB)/2)*.09);ctx.beginPath();ctx.moveTo(p0[0]-anchor[0],p0[1]-anchor[1]);ctx.lineTo(p1[0]-anchor[0],p1[1]-anchor[1]);ctx.lineTo(p2[0]-anchor[0],p2[1]-anchor[1]);ctx.lineTo(p3[0]-anchor[0],p3[1]-anchor[1]);ctx.closePath();ctx.fillStyle=b.sty==='ciudad'?sh(b.col,face==='rear'?.58:.68):sh(b.col,face==='rear'?.72:.82);ctx.fill();ctx.stroke();
if(b.sty==='ciudad'){ctx.strokeStyle=NT&&!BLK?'rgba(56,189,248,.48)':'rgba(186,230,253,.38)';ctx.lineWidth=Math.max(1,F/Math.max(.6,CZ0-(zA+zB)/2)*.035);const bands=Math.max(2,Math.min(7,Math.floor(b.h/1.8)));for(let bi=1;bi<=bands;bi++){const k=bi/(bands+1);ctx.beginPath();ctx.moveTo(p0[0]+(p3[0]-p0[0])*k-anchor[0],p0[1]+(p3[1]-p0[1])*k-anchor[1]);ctx.lineTo(p1[0]+(p2[0]-p1[0])*k-anchor[0],p1[1]+(p2[1]-p1[1])*k-anchor[1]);ctx.stroke()}}
if(face==='side'&&b.sty!=='ciudad'&&b.d>=2.8&&b.h>=2.3){
  const sideX=xA+(CX>=b.x?.018:-.018),span=zB-zA;
  const windows=Math.max(1,Math.min(3,Math.floor(Math.abs(span)/3.2)));
  const floors=b.h>=5?2:1,glass=NT&&!BLK?'#f9dfa2':'#9fc8d8';
  const panel=(x,za,zb,ya,yb,fill)=>{
    const pts=[[x,ya,za],[x,ya,zb],[x,yb,zb],[x,yb,za]].map(v=>PJ(...v));
    if(pts.some(v=>!v))return;
    ctx.fillStyle=fill;ctx.beginPath();
    pts.forEach((v,i)=>i?ctx.lineTo(v[0]-anchor[0],v[1]-anchor[1]):
      ctx.moveTo(v[0]-anchor[0],v[1]-anchor[1]));
    ctx.closePath();ctx.fill();
  };
  for(let floor=0;floor<floors;floor++)for(let i=0;i<windows;i++){
    const z=zA+span*(i+.5)/windows,width=Math.min(.92,Math.abs(span)/(windows*2.5));
    const low=.92+floor*2.45,high=Math.min(low+1,b.h-.35);
    panel(sideX,z-width/2,z+width/2,low-.08,high+.08,'#5b4a40');
    panel(sideX+(CX>=b.x?.012:-.012),z-width*.43,z+width*.43,low,high,glass);
    panel(sideX+(CX>=b.x?.018:-.018),z-.025,z+.025,low,high,'#e2e8f0');
    panel(sideX,z-width*.6,z+width*.6,low-.13,low-.08,sh(b.col,.64));
  }
  panel(sideX,zA,zB,b.h-.23,b.h-.09,sh(b.col,.64));
  const outward=CX>=b.x?.23:-.23,zPad=Math.sign(span)*.16;
  const roof=[[xA,b.h-.05,zA-zPad],[xA,b.h-.05,zB+zPad],
    [xA+outward,b.h+.17,zB+zPad],[xA+outward,b.h+.17,zA-zPad]]
    .map(v=>PJ(...v));
  if(roof.every(v=>v)){
    ctx.fillStyle=b.sty==='puerto'?'#3f4650':b.sty==='playa'?'#94a3b8':'#9a6d54';
    ctx.beginPath();roof.forEach((v,i)=>i?ctx.lineTo(v[0]-anchor[0],v[1]-anchor[1]):
      ctx.moveTo(v[0]-anchor[0],v[1]-anchor[1]));
    ctx.closePath();ctx.fill();ctx.stroke();
  }
}
ctx.restore()}
function houseRoof(b){
  const op=Number.isFinite(b.open)?clamp(b.open,0,1):0;
  if(op>.92)return;
  const anchor=PJ(b.x,0,b.z+b.d/2);
  if(!anchor)return;
  const oh=b.sty==='ciudad'?.12:.24;
  const x0=b.x-b.w/2-oh,x1=b.x+b.w/2+oh,z0=b.z-b.d/2-oh,z1=b.z+b.d/2+oh;
  const topY=b.h;
  const basePts=[[x0,topY,z0],[x1,topY,z0],[x1,topY,z1],[x0,topY,z1]].map(v=>PJ(...v));
  if(basePts.some(v=>!v))return;
  const drawPoly=(pts,fill,stroke=true)=>{
    if(pts.some(v=>!v))return;
    ctx.fillStyle=fill;
    ctx.beginPath();
    pts.forEach((v,i)=>i?ctx.lineTo(v[0]-anchor[0],v[1]-anchor[1]):ctx.moveTo(v[0]-anchor[0],v[1]-anchor[1]));
    ctx.closePath();
    ctx.fill();
    if(stroke)ctx.stroke();
  };
  ctx.save();
  ctx.translate(anchor[0],anchor[1]);
  if(op>0){ctx.globalAlpha=clamp(1-op*1.12,0,1);ctx.scale(1,1-op*.32)}
  ctx.strokeStyle=OL;
  ctx.lineWidth=Math.max(1.3,F/Math.max(.8,CZ0-b.z)*.075);
  if(b.sty==='ciudad'){
    // Azotea plana 3D con parapeto y plataforma técnica 2041
    drawPoly(basePts,'#1e293b',true);
    const ins=Math.min(.45,Math.min(b.w,b.d)*.12);
    const innerPts=[[x0+ins,topY+.04,z0+ins],[x1-ins,topY+.04,z0+ins],[x1-ins,topY+.04,z1-ins],[x0+ins,topY+.04,z1-ins]].map(v=>PJ(...v));
    drawPoly(innerPts,'#334155',true);
    if(!BLK){
      ctx.strokeStyle=b.r>.66?'#38bdf8':b.r>.33?'#22d3ee':'#a855f7';
      ctx.lineWidth=Math.max(1.1,F/Math.max(.8,CZ0-b.z)*.045);
      if(innerPts.every(v=>v)){
        ctx.beginPath();
        innerPts.forEach((v,i)=>i?ctx.lineTo(v[0]-anchor[0],v[1]-anchor[1]):ctx.moveTo(v[0]-anchor[0],v[1]-anchor[1]));
        ctx.closePath();ctx.stroke();
      }
    }
  }else{
    // Cubierta / tejado 3D a cuatro aguas (cierra completamente la tapa superior del edificio)
    const baseCol=b.sty==='puerto'?'#52525b':b.sty==='playa'?'#0891b2':(b.r>.5?'#9aa5a8':'#b0735a');
    const darkCol=sh(baseCol,.78),lightCol=sh(baseCol,1.1);
    drawPoly(basePts,darkCol,true);
    const ridgeH=clamp(Math.min(b.w,b.d)*.17,.42,1.05);
    const rY=topY+ridgeH;
    const insetX=Math.min(b.w*.28,b.d*.32),insetZ=Math.min(b.d*.28,b.w*.32);
    const rx0=b.w>=b.d?b.x-b.w/2+insetX:b.x,rx1=b.w>=b.d?b.x+b.w/2-insetX:b.x;
    const rz0=b.w>=b.d?b.z:b.z-b.d/2+insetZ,rz1=b.w>=b.d?b.z:b.z+b.d/2-insetZ;
    const pFL=basePts[3],pFR=basePts[2],pBR=basePts[1],pBL=basePts[0];
    const pR0=PJ(rx0,rY,rz0),pR1=PJ(rx1,rY,rz1);
    if(pR0&&pR1){
      if(b.w>=b.d){
        // Cumbrera horizontal (E-O): faldón trasero, laterales y faldón frontal
        drawPoly([pBL,pBR,pR1,pR0],darkCol,true);
        if(CX<=b.x)drawPoly([pBL,pR0,pFL],sh(baseCol,.88),true);
        if(CX>=b.x)drawPoly([pBR,pFR,pR1],sh(baseCol,.88),true);
        drawPoly([pFL,pFR,pR1,pR0],lightCol,true);
      }else{
        // Cumbrera profunda (N-S): faldón trasero, laterales y faldón frontal
        drawPoly([pBL,pBR,pR0],darkCol,true);
        drawPoly([pBL,pR0,pR1,pFL],CX<=b.x?lightCol:darkCol,true);
        drawPoly([pBR,pFR,pR1,pR0],CX>=b.x?lightCol:darkCol,true);
        drawPoly([pFL,pFR,pR1],sh(baseCol,.96),true);
      }
      // Cumbrera superior marcada
      ctx.strokeStyle=sh(baseCol,.55);
      ctx.lineWidth=Math.max(1.4,F/Math.max(.8,CZ0-b.z)*.065);
      ctx.beginPath();ctx.moveTo(pR0[0]-anchor[0],pR0[1]-anchor[1]);ctx.lineTo(pR1[0]-anchor[0],pR1[1]-anchor[1]);ctx.stroke();
    }
  }
  ctx.restore();
}
function proceduralSideDoor(b){
 if(!b.proceduralWorld||!b.int||b.int.entrySide==='north'||b.open>.92)return;
 const side=b.int.entrySide,dw=b.int.dw||1.8,h=Math.min(2,b.h*.76),
   visible=side==='south'?CZ0<b.z:side==='east'?CX>b.x:CX<b.x;
 if(!visible)return;
 const
   x=side==='east'?b.x+b.w/2:side==='west'?b.x-b.w/2:b.x,
   z=side==='south'?b.z-b.d/2:b.z;
 const points=side==='south'
   ?[[x-dw/2,0,z],[x+dw/2,0,z],[x+dw/2,h,z],[x-dw/2,h,z]]
   :[[x,0,z-dw/2],[x,0,z+dw/2],[x,h,z+dw/2],[x,h,z-dw/2]];
 const projected=points.map(p=>PJ(...p));if(projected.some(p=>!p))return;
 ctx.save();ctx.fillStyle=bldClosed(b)?'#475569':'#231b16';ctx.strokeStyle=OL;ctx.lineWidth=2;
 ctx.beginPath();projected.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));
 ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function dominicanFacade(b,n){
  const label=b.sg||n;
  if(label){
    if(/pica\s*pollo/i.test(label))return 'DOM-020';
    if(/peluquería|salón de belleza/i.test(label))return 'DOM-023';
    if(/gomera/i.test(label))return 'DOM-025';
    if(/chimi/i.test(label))return 'DOM-028';
    if(/ventorrillo|yuca y ñame|mercado costa fresca/i.test(label))return 'DOM-029';
    if(/repuestos?/i.test(label))return 'DOM-030';
    if(/\bdrink\b/i.test(label))return 'DOM-031';
    if(/comedor/i.test(label))return 'DOM-032';
    if(/(?:plaza|galería) comercial/i.test(label))return 'DOM-033';
    if(/lavadero/i.test(label))return 'DOM-034';
    if(/iglesia/i.test(label))return 'DOM-036';
    if(/hospital/i.test(label))return 'DOM-038';
    if(/colmado|mini market/i.test(label))return 'DOM-019';
  }
  // Solo las parcelas procedurales usan la variación por coordenadas.
  if(n||b.int||b.bg||b.category||!Number.isFinite(b.x)||!Number.isFinite(b.z))return;
  const hash=Math.imul(Math.round(b.x*100),73856093)^Math.imul(Math.round(b.z*100),19349663);
  const seed=(hash^(hash>>>16))>>>0;
  if(b.sty==='ciudad'){
    if(b.h>=10)return ['DOM-014','DOM-017','ciudad'][seed%3];
    return ['DOM-011','DOM-013','DOM-015','DOM-018','ciudad'][seed%5];
  }
  if(b.sty!=='barrio')return;
  if(b.f2||b.h>=5.2)return ['DOM-004','DOM-006','DOM-007','DOM-012','DOM-016'][seed%5];
  if(b.sg && !/se vende|se alquila/i.test(b.sg))return 'DOM-008';
  if(b.w<3.5)return 'DOM-005';
  return ['DOM-001','DOM-002','DOM-003','DOM-008','DOM-009','DOM-010'][seed%6];
}
function hasBuildingModel(b){
  if(b.workPhase||b.lotState==='vacant'||b.lotState==='demolished')return true;
  const data=typeof window!=='undefined'&&window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models;
  return !!(data&&data[`building:${resolveBuildingModelKey(b)}`]);
}
if(typeof window!=='undefined'){window.hasBuildingModel=hasBuildingModel}
function house(b,x,y,s,f,night){const op=Number.isFinite(b.open)?clamp(b.open,0,1):0;if(b.int&&b.int.openAir&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`building:${resolveBuildingModelKey(b)}`,{x:b.x,z:b.z},{x:b.w,y:b.h,z:b.d},{ax:'z',dir:1},b.col))return;if(op>.92){const dw=(b.int&&b.int.dw||1.8)*s;ctx.save();ctx.globalAlpha=clamp((op-.92)/.08,0,1);ctx.translate(x,y);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,s*.07);ctx.fillStyle=b.col;for(const sx of[-1,1]){ctx.fillRect(sx*dw/2-(sx>0?0:s*.22),-s*.5,s*.22,s*.5);ctx.strokeRect(sx*dw/2-(sx>0?0:s*.22),-s*.5,s*.22,s*.5)}if(b.int&&b.int.id.indexOf('lavanderia_')===0){ctx.fillStyle='#1e3a5f';ctx.beginPath();ctx.moveTo(-dw*.72,-s*.55);ctx.lineTo(dw*.72,-s*.55);ctx.lineTo(dw*.92,-s*.78);ctx.lineTo(-dw*.92,-s*.78);ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore();return}
if(b.workPhase||b.lotState==='vacant'||b.lotState==='demolished'){
  const phase=b.workPhase,w=b.w*s,h=b.h*s;
  ctx.save();ctx.translate(x,y);
  const rect=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,width,height)};
  rect(-w/2,-s*.4,w,s*.45,phase>=2?'#989fa4':'#997452');
  if(phase>=2)for(const x of [-.45,-.15,.15,.45])rect(x*w,-h,s*.24,h,'#889398');
  if(phase>=3)rect(-w/2,-h,w,s*.24,'#70787d');
  for(const side of [-1,1]){
    if(phase>=4)rect(side<0?-w/2:s,-h+s*.25,w/2-s,h-s*.25,phase===7?'#edce96':'#b9694b');
    if(phase>=6)rect(side*s,-h,s*.09,h,'#38bdf8');
    if(phase===7)rect(side*w*.32-s*.5,-h*.68,s,s*1.2,'#264860');
  }
  if(phase>=5)rect(-w/2-s*.2,-h-s*.22,w+s*.4,s*.32,'#515a60');
  rect(-w/2,-s*.9,w,s*.67,b.lotState==='halted'?'#c33836':'#ffbf3d');
  ctx.fillStyle='#171717';ctx.font='bold '+Math.max(9,s*.4)+'px system-ui';ctx.textAlign='center';
  ctx.fillText(b.sg,0,-s*.41,w*.95);ctx.restore();return;
}
let modelDrawn=false;const bModelKey=typeof resolveBuildingModelKey==='function'?resolveBuildingModelKey(b):b.sty;if(op<.92&&typeof window.ISLA_MODEL_RENDER==='function'){ctx.save();if(op>0)ctx.globalAlpha=clamp(1-op*1.12,0,1);modelDrawn=!!window.ISLA_MODEL_RENDER(`building:${bModelKey}`,{x:b.x,z:b.z},{x:b.w,y:b.h,z:b.d},{ax:'z',dir:1},b.col);ctx.restore()}
const w=b.w*s,h=b.h*s;ctx.save();ctx.translate(x,y);if(op>0){ctx.globalAlpha=clamp(1-op*1.12,0,1);ctx.scale(1,1-op*.32)}ctx.lineWidth=Math.max(1.5,s*.09);ctx.strokeStyle=OL;
if(!modelDrawn){ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-w/2+3,-4,w,5);
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,s*.09);
ctx.fillStyle=b.col;ctx.fillRect(-w/2,-h,w,h);ctx.strokeRect(-w/2,-h,w,h);
const slabW=w+s*.5,slabY=-h-s*.16,slabD=s*.42;
ctx.fillStyle=b.sty==='ciudad'?'#1e293b':b.sty==='puerto'?'#3f4650':b.sty==='playa'?'#94a3b8':'#8d6e63';
ctx.beginPath();ctx.moveTo(-slabW/2,slabY);ctx.lineTo(slabW/2,slabY);ctx.lineTo(slabW/2-s*.38,slabY-slabD);ctx.lineTo(-slabW/2+s*.38,slabY-slabD);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=sh(b.col,.82);ctx.fillRect(-w/2-s*.08,slabY,w+s*.16,s*.16);ctx.strokeRect(-w/2-s*.08,slabY,w+s*.16,s*.16);
ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=Math.max(1,s*.025);for(let px=-slabW/2+s*.55;px<slabW/2-s*.25;px+=s*.55){ctx.beginPath();ctx.moveTo(px,slabY-slabD*.12);ctx.lineTo(px-s*.18,slabY-slabD*.88);ctx.stroke()}ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,s*.09);
if(b.sty==='ciudad'){
  const neon=b.r>.66?'#38bdf8':b.r>.33?'#22d3ee':'#a855f7',neonGl=b.r>.66?'rgba(56,189,248,.42)':b.r>.33?'rgba(34,211,238,.4)':'rgba(168,85,247,.38)';
  // Muro cortina de cristal 2041 con reflejo diagonal (sin ctx.clip para máximo rendimiento)
  ctx.fillStyle=night?'rgba(15,23,42,.52)':'rgba(186,230,253,.24)';ctx.fillRect(-w/2+s*.1,-h+s*.1,w-s*.2,h-s*.1);
  ctx.fillStyle=night?'rgba(56,189,248,.09)':'rgba(255,255,255,.24)';
  ctx.beginPath();ctx.moveTo(-w*.46,-h);ctx.lineTo(-w*.14,-h);ctx.lineTo(w*.3,0);ctx.lineTo(-w*.02,0);ctx.closePath();ctx.fill();
  // Bandas panorámicas inteligentes (LOD rápido en torres lejanas)
  const rows=Math.max(2,Math.min(7,Math.floor(b.h/1.75)));
  if(s<4.5){
    for(let r2=0;r2<rows;r2++){
      const wy=-h+s*.42+r2*(h-s*2.2)/rows,bh=Math.max(2,(h-s*2.2)/rows*.55);
      ctx.fillStyle=night&&!BLK?((b.r*17+r2)%3>=1?'#38bdf8':'#1e293b'):'#bae6fd';
      ctx.fillRect(-w/2+s*.24,wy,w-s*.48,bh);
    }
  }else{
    const cols=Math.max(2,Math.min(5,Math.floor(b.w/1.75)));
    for(let r2=0;r2<rows;r2++){
      const wy=-h+s*.42+r2*(h-s*2.3)/rows,bh=Math.max(s*.45,(h-s*2.3)/rows*.58);
      ctx.fillStyle=night&&!BLK?'#0f172a':'#0c4a6e';ctx.fillRect(-w/2+s*.24,wy,w-s*.48,bh);
      for(let c2=0;c2<cols;c2++){
        const cw=(w-s*.62)/cols,wx=-w/2+s*.31+c2*cw,lit=((b.r*41+r2*3+c2*5)%5)>=1.4;
        ctx.fillStyle=night&&!BLK?(lit?(((b.r*19+r2+c2)%7<1)?'#f0abfc':'#38bdf8'):'#1e293b'):'#bae6fd';
        ctx.fillRect(wx+s*.06,wy+s*.06,Math.max(2,cw-s*.12),Math.max(2,bh-s*.12));
      }
      ctx.strokeRect(-w/2+s*.24,wy,w-s*.48,bh);
    }
  }
  // Aletas verticales LED en las esquinas (estética élite 2041)
  ctx.fillStyle=BLK?'#334155':neon;
  ctx.fillRect(-w/2+s*.05,-h+s*.1,s*.1,h-s*.2);ctx.fillRect(w/2-s*.15,-h+s*.1,s*.1,h-s*.2);
  // Corona arquitectónica escalonada + anillo holo + paneles solares/aguja aérea
  ctx.fillStyle='#0f172a';ctx.fillRect(-w/2,-h-s*.46,w,s*.46);ctx.strokeRect(-w/2,-h-s*.46,w,s*.46);
  ctx.fillStyle='#1e293b';ctx.beginPath();ctx.moveTo(-w*.44,-h-s*.46);ctx.lineTo(w*.44,-h-s*.46);ctx.lineTo(w*.34,-h-s*.88);ctx.lineTo(-w*.34,-h-s*.88);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=BLK?'#475569':neon;ctx.fillRect(-w/2,-h-s*.42,w,s*.1);ctx.fillRect(-w*.35,-h-s*.88,w*.7,s*.09);
  // Panel solar inclinado en azotea
  ctx.fillStyle='#0369a1';ctx.fillRect(-w*.26,-h-s*1.12,w*.26,s*.22);ctx.strokeRect(-w*.26,-h-s*1.12,w*.26,s*.22);
  // Aguja/antena de telecomunicaciones + baliza de aviación en torres altas
  if(b.h>=7.5){
    ctx.fillStyle='#cbd5e1';ctx.fillRect(-s*.07,-h-s*2.05,s*.14,s*1.18);ctx.strokeRect(-s*.07,-h-s*2.05,s*.14,s*1.18);
    const blink=Math.sin(tm*4.5+b.r*12)>0;
    ctx.fillStyle=!BLK&&blink?'#f43f5e':'#38bdf8';ctx.beginPath();ctx.arc(0,-h-s*2.1,s*.14,0,7);ctx.fill();
    if(night&&!BLK&&op<.3)GL.push([x,y-h-s*2.1,s*1.7,blink?'rgba(244,63,94,.55)':'rgba(56,189,248,.45)']);
  }
  if(night&&!BLK&&op<.3)GL.push([x,y-h*.5,s*2.8,'rgba(56,189,248,.24)'],[x,y-h-s*.4,s*2.6,neonGl]);
}
else{ctx.fillStyle=b.sty==='puerto'?'#52525b':b.sty==='playa'?'#0891b2':(b.r>.5?'#9aa5a8':'#b0735a');ctx.beginPath();ctx.moveTo(-w/2-s*.3,-h-s*.18);ctx.lineTo(w/2+s*.3,-h-s*.18);ctx.lineTo(w/2,-h-s*.72);ctx.lineTo(0,-h-s*1.08);ctx.lineTo(-w/2,-h-s*.72);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineWidth=Math.max(1,s*.025);for(let i=-w/2;i<w/2;i+=s*.38){ctx.beginPath();ctx.moveTo(i,-h-s*.18);ctx.lineTo(i*0.55,-h-s*.72);ctx.stroke()}ctx.beginPath();ctx.moveTo(0,-h-s*.18);ctx.lineTo(0,-h-s*1.08);ctx.stroke();ctx.lineWidth=Math.max(1.5,s*.09);
if(b.f2){const fy=-2.4*s;ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(-w/2,-h,w,h+fy);ctx.strokeRect(-w/2,-h,w,h+fy);ctx.fillStyle='#8b7d6b';ctx.fillRect(-w/2-s*.25,fy-s*.1,w+s*.5,s*.2);ctx.strokeRect(-w/2-s*.25,fy-s*.1,w+s*.5,s*.2);ctx.lineWidth=1;for(let i=-w/2;i<=w/2;i+=s*.35){ctx.beginPath();ctx.moveTo(i,fy-s*.1);ctx.lineTo(i,fy-s*.8);ctx.stroke()}ctx.beginPath();ctx.moveTo(-w/2-s*.25,fy-s*.8);ctx.lineTo(w/2+s*.25,fy-s*.8);ctx.stroke();ctx.lineWidth=Math.max(1.5,s*.09);ctx.fillStyle=night?'#ffe58a':'#222';ctx.fillRect(w*.1,fy-s*1.9,s*.8,s*1.1);ctx.strokeRect(w*.1,fy-s*1.9,s*.8,s*1.1);if(b.r>.8){ctx.lineWidth=1.5;for(let i=-w/2+s*.3;i<w/2;i+=s*.7){ctx.beginPath();ctx.moveTo(i,-h-s*.8);ctx.lineTo(i+s*.05,-h-s*1.8);ctx.stroke()}ctx.lineWidth=Math.max(1.5,s*.09)}}
if(b.sty==='barrio'){if(b.r>.72){ctx.fillStyle='#2563eb';ctx.fillRect(w*.1,-h-s*1.7,s*.9,s*.9);ctx.strokeRect(w*.1,-h-s*1.7,s*.9,s*.9)}
if(b.r>.62&&b.r<.7){ctx.fillStyle='#ff006e';ctx.fillRect(-w*.4,-h*.4,w*.8,h*.28);ctx.fillStyle='#ffbe0b';ctx.beginPath();ctx.arc(-w*.2,-h*.26,h*.1,0,7);ctx.fill();ctx.fillStyle='#3a86ff';ctx.fillRect(w*.05,-h*.36,w*.3,h*.15);ctx.strokeRect(-w*.4,-h*.4,w*.8,h*.28)}
if(b.r>.93){ctx.fillStyle='#222';ctx.beginPath();ctx.ellipse(w*.3,-h-s*.95,s*.3,s*.18,0,0,7);ctx.fill();ctx.beginPath();ctx.arc(w*.3+s*.28,-h-s*1.05,s*.15,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(w*.3+s*.2,-h-s*1.15);ctx.lineTo(w*.3+s*.25,-h-s*1.4);ctx.lineTo(w*.3+s*.33,-h-s*1.15);ctx.fill();ctx.beginPath();ctx.moveTo(w*.3-s*.3,-h-s*.95);ctx.quadraticCurveTo(w*.3-s*.7,-h-s*1.2,w*.3-s*.55,-h-s*1.5);ctx.stroke()}
if(b.r<.22){ctx.fillStyle='#ddd';ctx.beginPath();ctx.arc(-w*.25,-h-s*1.2,s*.4,0,7);ctx.fill();ctx.stroke()}
if(b.r>.4&&b.r<.62){ctx.beginPath();ctx.moveTo(-w/2,-h*.5);ctx.lineTo(w/2,-h*.45);ctx.stroke();['#ff006e','#fff','#ffbe0b','#3a86ff'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(-w/2+w*(i+.5)/4-s*.2,-h*.46,s*.4,s*.55)})}}
const n=Math.max(1,Math.floor(b.w/3));for(let i=0;i<n;i++){const wx=-w/2+w*(i+.5)/n-s*.4,lt=(b.r*97+i)%3>=1;ctx.fillStyle=night?(!lt?'#27324a':(b.r*53+i)%4<1?'#7ad7ff':'#ffe58a'):'#cfeaf5';if(night&&lt&&op<.3)GL.push([x+wx+s*.4,y-h*.75+s*.45,s*1.6,'rgba(255,200,110,.3)']);ctx.fillRect(wx,-h*.75,s*.8,s*.9);ctx.strokeRect(wx,-h*.75,s*.8,s*.9)}}
 if(b.int){const dw=(b.int.dw||1.8)*s,dh=Math.min(h*.76,(b.int.id==='taller'?2.6:2)*s),cls=typeof bldClosed==='function'&&bldClosed(b);ctx.fillStyle=cls?'#475569':(b.sty==='ciudad'?(night&&!BLK?'#0c4a6e':'#0f172a'):(night?'#4a3a22':'#231b16'));ctx.fillRect(-dw/2,-dh,dw,dh);ctx.strokeRect(-dw/2,-dh,dw,dh);if(cls){ctx.strokeStyle='#1e293b';ctx.lineWidth=Math.max(1,s*.04);for(let sy=-dh+s*.28;sy<0;sy+=s*.28){ctx.beginPath();ctx.moveTo(-dw/2,sy);ctx.lineTo(dw/2,sy);ctx.stroke()}ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,s*.09);ctx.fillStyle='#dc2626';ctx.fillRect(-dw*.42,-dh*.62,dw*.84,s*.36);ctx.fillStyle='#fff';ctx.font=`900 ${Math.max(6,s*.2)}px system-ui`;ctx.textAlign='center';ctx.fillText('CERRADO',0,-dh*.62+s*.26)}else if(b.sty==='ciudad'){ctx.strokeStyle='rgba(56,189,248,.75)';ctx.lineWidth=Math.max(1,s*.04);ctx.beginPath();ctx.moveTo(0,-dh);ctx.lineTo(0,0);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,s*.09)}ctx.fillStyle=b.sty==='ciudad'?(BLK?'#334155':'#0284c7'):(b.int.id==='taller'?'#f4c430':'#e63946');ctx.fillRect(-dw/2-s*.12,-dh-s*.22,dw+s*.24,s*.24);ctx.strokeRect(-dw/2-s*.12,-dh-s*.22,dw+s*.24,s*.24);if(b.sty==='ciudad'&&!BLK){ctx.fillStyle='#7dd3fc';ctx.fillRect(-dw/2,-dh-s*.14,dw,s*.07)}if(night&&!cls&&op<.3)GL.push([x,y-dh*.5,s*2.2,b.sty==='ciudad'?'rgba(56,189,248,.38)':'rgba(255,215,130,.32)'])}
 else if(!b.int){ctx.fillStyle=b.sty==='ciudad'?'#0f172a':'#5b3a29';ctx.fillRect(-s*.5,-s*1.7,s,s*1.7);ctx.strokeRect(-s*.5,-s*1.7,s,s*1.7);if(b.sty==='ciudad'&&!BLK){ctx.fillStyle='#38bdf8';ctx.fillRect(-s*.5,-s*1.82,s,s*.1)}}
}else if(b.int&&typeof bldClosed==='function'&&bldClosed(b)){
  const dw=(b.int.dw||1.8)*s,dh=Math.min(h*.76,(b.int.id==='taller'?2.6:2)*s);
  ctx.fillStyle='#dc2626';ctx.fillRect(-dw*.42,-dh*.62,dw*.84,s*.36);
  ctx.fillStyle='#fff';ctx.font=`900 ${Math.max(6,s*.2)}px system-ui`;ctx.textAlign='center';ctx.fillText('CERRADO',0,-dh*.62+s*.26);
}else if(night&&!BLK&&op<.3){
  if(b.sty==='ciudad')GL.push([x,y-h*.5,s*2.8,'rgba(56,189,248,.22)'],[x,y-h-s*.35,s*2.4,'rgba(56,189,248,.34)']);
  else if(b.int)GL.push([x,y-Math.min(h*.38,s),s*2.1,'rgba(255,215,130,.28)']);
}
if(b._lot&&S.city&&S.city.lots&&S.city.lots[b._lot]){const lt=S.city.lots[b._lot];
  if(lt.st==='house_poor'||lt.st==='abandoned'){ctx.strokeStyle='#1e293b';ctx.lineWidth=Math.max(1,s*.05);ctx.beginPath();ctx.moveTo(-w*.2,-h*.8);ctx.lineTo(-w*.1,-h*.5);ctx.lineTo(-w*.16,-h*.2);ctx.stroke();ctx.strokeStyle=OL}}
if(b.sg&&s>=10){
  const sgAlpha=clamp((s-10)/6,0,1);
  ctx.save();ctx.globalAlpha*=sgAlpha;
  ctx.font=`800 ${Math.max(7,Math.min(13,s*.32))}px system-ui`;ctx.textAlign='center';
  const tw=Math.min(w*.88,ctx.measureText(b.sg).width+8),bh=Math.max(12,s*.42);
  if(b.sty==='ciudad'){ctx.fillStyle='rgba(15,23,42,.86)';ctx.strokeStyle=BLK?'#475569':'#38bdf8';ctx.fillRect(-tw/2,-s*2.15,tw,bh);ctx.strokeRect(-tw/2,-s*2.15,tw,bh);ctx.fillStyle=BLK?'#94a3b8':'#e0f2fe';ctx.fillText(b.sg,0,-s*2.15+bh*.74,tw-6);ctx.strokeStyle=OL}
  else{ctx.fillStyle='#fff3dc';ctx.fillRect(-tw/2,-s*2.15,tw,bh);ctx.strokeRect(-tw/2,-s*2.15,tw,bh);ctx.fillStyle=OL;ctx.fillText(b.sg,0,-s*2.15+bh*.74,tw-6)}
  ctx.restore();
}
if(b.n&&op<.25&&s>=8.5){
  const inLiveLoop=typeof window!=='undefined'&&Array.isArray(window._signQueue);
  const zd=typeof CZ0==='number'?(CZ0-(b.z+b.d/2)):10;
  const dx=typeof CX==='number'?Math.abs(b.x-CX):0;
  const maxSignDist=20,fadeStartDist=12;
  const nearOk=!inLiveLoop||(zd>1.2&&zd<maxSignDist&&dx<15);
  const distAlpha=inLiveLoop
    ?clamp((maxSignDist-zd)/(maxSignDist-fadeStartDist),0,1)*clamp((15-dx)/5,0,1)
    :clamp((s-8.5)/7.5,0,1);
  const signAlpha=nearOk?distAlpha*distAlpha*(3-2*distAlpha)*clamp(1-op/.25,0,1):0;
  if(signAlpha>.04){
    const fontSize=Math.max(8,Math.min(15,s*.38));
    const bh=Math.max(13,fontSize*1.4);
    const maxW=Math.max(50,w*.92);
    ctx.font=`800 ${fontSize}px system-ui`;
    const tw=Math.min(maxW,ctx.measureText(b.n).width+10);
    // Integrado en la fachada superior del edificio (no flotando en el cielo)
    const localY=-h+Math.min(h*.14,s*.34);
    const signItem={
      sx:x,sy:y+localY,tw,bh,fontSize,text:b.n,alpha:signAlpha,
      isCity:b.sty==='ciudad',z:b.z+b.d/2
    };
    const drawSign=it=>{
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
    };
    if(inLiveLoop){
      window._signQueue.push(signItem);
    }else{
      ctx.restore();
      drawSign(signItem);
      return;
    }
  }
}ctx.restore()}
function drawTL(t){const g=PJ(t.x,0,t.z);if(!g)return;const s=F/(CZ0-t.z);if(s<1.8)return;const ph=tlPhase(t.ix,t.iz,t.ax),armD=t.ax==='z'?1:-1,isCityTL=t.ix===0&&t.iz===-76;
  ctx.save();ctx.translate(g[0],g[1]);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,s*.055);
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,.35*s,.11*s,0,0,7);ctx.fill();
  ctx.fillStyle=isCityTL?'#cbd5e1':'#334155';ctx.fillRect(-.1*s,-4.6*s,.2*s,4.6*s);ctx.strokeRect(-.1*s,-4.6*s,.2*s,4.6*s);
  if(isCityTL&&!BLK){ctx.fillStyle='#38bdf8';ctx.fillRect(-.035*s,-4.2*s,.07*s,3.2*s)}
  ctx.fillStyle=isCityTL?'#94a3b8':'#334155';
  ctx.fillRect(armD>0?0:-1.25*s,-4.5*s,1.25*s,.16*s);ctx.strokeRect(armD>0?0:-1.25*s,-4.5*s,1.25*s,.16*s);
  const bx=armD*.85*s;ctx.fillStyle=isCityTL?'#020617':'#0f172a';ctx.fillRect(bx-.26*s,-4.45*s,.52*s,1.22*s);ctx.strokeRect(bx-.26*s,-4.45*s,.52*s,1.22*s);
  if(isCityTL&&!BLK){ctx.strokeStyle='#38bdf8';ctx.lineWidth=Math.max(1,s*.035);ctx.strokeRect(bx-.26*s,-4.45*s,.52*s,1.22*s);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,s*.055)}
  const blkOn=ph==='off'&&Math.sin(tm*6)>0;
  [['r',-4.2,'#ef4444','rgba(239,68,68,.55)'],['y',-3.84,'#facc15','rgba(250,204,21,.5)'],['g',-3.48,'#22c55e','rgba(34,197,94,.55)']].forEach(([k,yy,col,gl])=>{
    const on=(ph===k)||(k==='y'&&blkOn);ctx.fillStyle=on?col:'#1e293b';ctx.beginPath();ctx.arc(bx,yy*s,.15*s,0,7);ctx.fill();ctx.stroke();
    if(on)GL.push([g[0]+bx,g[1]+yy*s,s*1.5,gl])});
  ctx.restore()}
function pole(x,y,s,r,spk,isCity){ctx.save();ctx.translate(x,y);ctx.lineWidth=Math.max(1,s*.06);ctx.strokeStyle=OL;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,.4*s,.12*s,0,0,7);ctx.fill();
if(isCity){
  // Pilón luminoso de titanio 2041 (cero madera en Distrito Central)
  ctx.fillStyle='#cbd5e1';ctx.fillRect(-.1*s,-6*s,.2*s,6*s);ctx.strokeRect(-.1*s,-6*s,.2*s,6*s);
  ctx.fillStyle='#1e293b';ctx.fillRect(-.18*s,-.55*s,.36*s,.55*s);ctx.strokeRect(-.18*s,-.55*s,.36*s,.55*s);
  ctx.fillStyle=BLK?'#475569':'#38bdf8';ctx.fillRect(-.035*s,-5.4*s,.07*s,4.2*s);
  ctx.fillStyle='#94a3b8';ctx.beginPath();ctx.moveTo(-.08*s,-5.95*s);ctx.lineTo(.95*s,-6.28*s);ctx.lineTo(.95*s,-6.08*s);ctx.lineTo(.08*s,-5.78*s);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle=BLK?'#475569':'#e0f2fe';ctx.fillRect(.32*s,-6.16*s,.56*s,.11*s);
  if(NT&&!BLK)GL.push([x+.6*s,y-6.1*s,s*1.1,'rgba(186,230,253,.72)'],[x+.6*s,y,s*3.9,'rgba(56,189,248,.34)']);
}else{
  ctx.fillStyle='#6b4a2e';ctx.fillRect(-.12*s,-6*s,.24*s,6*s);ctx.strokeRect(-.12*s,-6*s,.24*s,6*s);ctx.fillRect(-.9*s,-5.9*s,1.8*s,.18*s);ctx.strokeRect(-.9*s,-5.9*s,1.8*s,.18*s);if(r<.5){ctx.fillStyle=BLK?'#555':'#ddd';ctx.fillRect(-.1*s,-6.05*s,.5*s,.14*s);ctx.strokeRect(-.1*s,-6.05*s,.5*s,.14*s);if(NT&&!BLK)GL.push([x+.2*s,y-5.9*s,s*.9,'rgba(255,230,150,.6)'],[x+.2*s,y,s*3.5,'rgba(255,225,140,.35)'])}
  if(r>.55||spk){ctx.fillStyle=spk?'#475569':'#8d99ae';ctx.fillRect(.15*s,-5.2*s,.55*s,.8*s);ctx.strokeRect(.15*s,-5.2*s,.55*s,.8*s)}
}
if(spk){const on=Math.sin(tm*28)>-.2;if(on){ctx.strokeStyle='#38bdf8';ctx.lineWidth=Math.max(1.5,s*.08);for(let i=0;i<4;i++){const a2=tm*19+i*1.6,rad=(.55+((i*7+tm*13)%1)*.55)*s;ctx.beginPath();ctx.moveTo(.35*s,-5.4*s);ctx.lineTo(.35*s+Math.cos(a2)*rad*.5,-5.4*s+Math.sin(a2)*rad*.5);ctx.lineTo(.35*s+Math.cos(a2+.3)*rad,-5.4*s+Math.sin(a2-.3)*rad);ctx.stroke()}ctx.fillStyle='#fde047';ctx.beginPath();ctx.arc(.35*s,-5.4*s,.24*s,0,7);ctx.fill();GL.push([x+.35*s,y-5.4*s,s*3,'rgba(56,189,248,.65)'])}}ctx.restore()}
function wire(w,P){const A=P(w[0],w[2]),C=P(w[3],w[5]);if(!A||!C)return;const ya=A[1]-w[1]*A[2],yc=C[1]-w[4]*C[2];if((A[0]<-50&&C[0]<-50)||(A[0]>SW+50&&C[0]>SW+50))return;ctx.strokeStyle='#1a1410';ctx.lineWidth=Math.max(1,(A[2]+C[2])*.02);ctx.beginPath();ctx.moveTo(A[0],ya);const cy=(ya+yc)/2+w[6]*(A[2]+C[2])*.5*Math.hypot(w[3]-w[0],w[5]-w[2])*.12,mx=(A[0]+C[0])/2;ctx.quadraticCurveTo(mx,cy,C[0],yc);ctx.stroke();if(w[7]){const sw=(A[2]+C[2])/2;[.25,.5,.75].forEach((t,i)=>{const px=(1-t)*(1-t)*A[0]+2*t*(1-t)*mx+t*t*C[0],py=(1-t)*(1-t)*ya+2*t*(1-t)*cy+t*t*yc;ctx.fillStyle=['#ff006e','#fff','#ffbe0b'][i];ctx.fillRect(px-sw*.2,py,sw*.4,sw*.6)})}}
function prop(t,x,y,s,r){ctx.save();ctx.translate(x,y);ctx.lineWidth=Math.max(1,s*.07);ctx.strokeStyle=OL;ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,0,.5*s,.15*s,0,0,7);ctx.fill();
if(t===0){ctx.fillStyle='#222';ctx.beginPath();ctx.ellipse(0,-.35*s,.45*s,.4*s,0,0,7);ctx.fill();ctx.stroke()}
else if(t===1){ctx.fillStyle='#333';ctx.beginPath();ctx.arc(0,-.4*s,.42*s,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#8a7';ctx.beginPath();ctx.arc(0,-.4*s,.17*s,0,7);ctx.fill()}
else if(t===2){ctx.fillStyle='#c68642';ctx.fillRect(-.4*s,-.7*s,.8*s,.7*s);ctx.strokeRect(-.4*s,-.7*s,.8*s,.7*s)}
else if(t===3){ctx.fillStyle=r>.5?'#1d4ed8':'#b91c1c';ctx.fillRect(-.3*s,-.9*s,.6*s,.9*s);ctx.strokeRect(-.3*s,-.9*s,.6*s,.9*s)}
else if(t===4){ctx.fillStyle='#f5f5f5';ctx.fillRect(-.3*s,-.5*s,.6*s,.1*s);ctx.strokeRect(-.3*s,-.5*s,.6*s,.1*s);ctx.fillRect(-.3*s,-.95*s,.6*s,.45*s);ctx.strokeRect(-.3*s,-.95*s,.6*s,.45*s)}
else if(t===6){ctx.fillStyle='#ffb703';ctx.fillRect(-2.2*s,-1.05*s,4.4*s,.45*s);ctx.strokeRect(-2.2*s,-1.05*s,4.4*s,.45*s);ctx.fillStyle='#222';for(let ix=-1.9;ix<2;ix+=.8)ctx.fillRect(ix*s,-1.05*s,.35*s,.45*s);ctx.fillStyle='#666';ctx.fillRect(-1.8*s,-.6*s,.22*s,.6*s);ctx.fillRect(1.58*s,-.6*s,.22*s,.6*s)}
else if(t===7){ctx.fillStyle='#8d5524';ctx.fillRect(-.07*s,-2.1*s,.14*s,2.1*s);ctx.fillStyle=['#e63946','#06b6d4','#ffb703','#fb7185'][r*4|0];ctx.beginPath();ctx.arc(0,-2*s,1.3*s,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke()}
else if(t===8){ctx.fillStyle='#e2e8f0';ctx.fillRect(-.85*s,-.45*s,1.7*s,.45*s);ctx.strokeRect(-.85*s,-.45*s,1.7*s,.45*s);if(!BLK){ctx.fillStyle='#38bdf8';ctx.fillRect(-.78*s,-.12*s,1.56*s,.08*s)}ctx.fillStyle='#10b981';ctx.beginPath();ctx.arc(-.45*s,-.68*s,.32*s,0,7);ctx.arc(.45*s,-.68*s,.32*s,0,7);ctx.arc(0,-.82*s,.35*s,0,7);ctx.fill();ctx.stroke()}
else if(t===9){ctx.fillStyle='#f8fafc';ctx.fillRect(-.85*s,-.28*s,1.7*s,.18*s);ctx.strokeRect(-.85*s,-.28*s,1.7*s,.18*s);ctx.fillStyle=['#38bdf8','#f43f5e','#facc15','#10b981'][r*4|0];ctx.fillRect(-.78*s,-.35*s,1.2*s,.12*s);ctx.strokeRect(-.78*s,-.35*s,1.2*s,.12*s);ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.ellipse(.85*s,-1.05*s,.22*s,.95*s,.12,0,7);ctx.fill();ctx.stroke()}
else if(t===10){ctx.fillStyle='#0284c7';ctx.fillRect(-.42*s,-1.1*s,.84*s,1.1*s);ctx.strokeRect(-.42*s,-1.1*s,.84*s,1.1*s);ctx.fillStyle='#0369a1';ctx.fillRect(-.46*s,-1.22*s,.92*s,.14*s);ctx.strokeRect(-.46*s,-1.22*s,.92*s,.14*s)}
else if(t===11){ctx.fillStyle='#78350f';ctx.fillRect(-1.1*s,-1.9*s,.1*s,1.9*s);ctx.fillRect(1*s,-1.9*s,.1*s,1.9*s);ctx.beginPath();ctx.moveTo(-1.05*s,-1.75*s);ctx.quadraticCurveTo(0,-1.55*s,1.05*s,-1.75*s);ctx.stroke();['#ef4444','#f8fafc','#38bdf8','#facc15'].forEach((cc,i)=>{ctx.fillStyle=cc;ctx.fillRect((-.8+i*.46)*s,-1.65*s,.32*s,.52*s);ctx.strokeRect((-.8+i*.46)*s,-1.65*s,.32*s,.52*s)})}
else if(t===12){ctx.fillStyle='#cbd5e1';ctx.fillRect(-.08*s,-3.7*s,.16*s,3.7*s);ctx.strokeRect(-.08*s,-3.7*s,.16*s,3.7*s);if(!BLK){ctx.fillStyle='#38bdf8';ctx.fillRect(-.03*s,-3.2*s,.06*s,2.5*s)}ctx.fillStyle='#1e293b';ctx.fillRect(-.72*s,-3.68*s,1.44*s,.14*s);ctx.strokeRect(-.72*s,-3.68*s,1.44*s,.14*s);for(const lx of[-.62,.62]){ctx.fillStyle=NT&&!BLK?'#7dd3fc':'#e0f2fe';ctx.beginPath();ctx.arc(lx*s,-3.48*s,.17*s,0,7);ctx.fill();ctx.stroke();if(NT&&!BLK)GL.push([x+lx*s,y-3.48*s,s*2.3,'rgba(56,189,248,.48)'])}}
else if(t===13){ctx.fillStyle='#f97316';ctx.beginPath();ctx.moveTo(-.28*s,0);ctx.lineTo(0,-.65*s);ctx.lineTo(.28*s,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#334155';ctx.fillRect(.32*s,-.95*s,.55*s,.95*s);ctx.strokeRect(.32*s,-.95*s,.55*s,.95*s)}
else if(t===14){ctx.fillStyle='#f8fafc';ctx.fillRect(-.5*s,-.65*s,1*s,.65*s);ctx.strokeRect(-.5*s,-.65*s,1*s,.65*s);ctx.fillStyle='#10b981';ctx.beginPath();ctx.arc(0,-.95*s,.42*s,0,7);ctx.fill();ctx.stroke();if(NT&&!BLK)GL.push([x,y-.65*s,s*1.8,'rgba(56,189,248,.4)'])}
else if(t===15){
  // Tótem holográfico inteligente Consorcio Cero 2041 (Distrito Central)
  ctx.fillStyle='#0f172a';ctx.fillRect(-.34*s,-2.35*s,.68*s,2.35*s);ctx.strokeRect(-.34*s,-2.35*s,.68*s,2.35*s);
  ctx.fillStyle=BLK?'#1e293b':'#0c4a6e';ctx.fillRect(-.25*s,-2.12*s,.5*s,1.45*s);
  if(!BLK){
    const pulse=.65+.35*Math.sin(tm*3.5+r*9),scan=-2.08*s+((tm*.7+r)%1)*1.32*s;
    ctx.fillStyle=`rgba(56,189,248,${pulse.toFixed(2)})`;ctx.fillRect(-.2*s,-1.95*s,.4*s,.22*s);
    ctx.fillStyle='rgba(125,211,252,.78)';ctx.fillRect(-.2*s,-1.55*s,.28*s,.12*s);ctx.fillRect(-.2*s,-1.32*s,.38*s,.1*s);ctx.fillRect(-.2*s,scan,.4*s,.05*s);
    if(NT)GL.push([x,y-1.45*s,s*2.1,'rgba(56,189,248,.42)']);
  }
}
else{ctx.fillStyle='#a47148';ctx.fillRect(-.7*s,-.7*s,1.4*s,.12*s);ctx.strokeRect(-.7*s,-.7*s,1.4*s,.12*s);ctx.fillRect(-.6*s,-.58*s,.1*s,.58*s);ctx.fillRect(.5*s,-.58*s,.1*s,.58*s);ctx.fillStyle='#fff';ctx.fillRect(-.3*s,-.78*s,.15*s,.08*s);ctx.fillRect(.1*s,-.78*s,.15*s,.08*s)}ctx.restore()}
function drawLM(m){const model=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models&&window.ISLA_MODEL_DATA.models[`landmark:${m.t}`];if(model&&!model.pilotOnly&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`landmark:${m.t}`,{x:m.x,z:m.z},model.bounds,{ax:'z',dir:1}))return;const g=PJ(m.x,0,m.z);if(!g)return;const s=F/(CZ0-m.z);ctx.save();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.1,s*.055);
if(m.t==='fountain'){
  // Fuente Cinética Holográfica 2041 (Plaza Cívica, Distrito Central)
  box3(m.x,m.z,4.2,4.2,0,.55,'#1e293b','#334155','#0f172a');
  box3(m.x,m.z,3.4,3.4,.52,.14,'#0284c7','#38bdf8','#0369a1');
  box3(m.x,m.z,1.1,1.1,.55,1.35,'#cbd5e1','#f8fafc','#94a3b8');
  const top=PJ(m.x,1.95,m.z);if(top){
    ctx.strokeStyle='#7dd3fc';ctx.lineWidth=Math.max(1.5,s*.09);
    for(let i=-2;i<=2;i++){const jet=(1+Math.sin(tm*6+i)*.18)*s;ctx.beginPath();ctx.moveTo(top[0],top[1]);ctx.quadraticCurveTo(top[0]+i*.35*s,top[1]-.9*jet,top[0]+i*.65*s,top[1]+.7*s);ctx.stroke()}
    if(!BLK){
      const hyH=top[1]-1.05*s+Math.sin(tm*2.8)*.14*s,hr=s*(.42+Math.sin(tm*3)*.04);
      ctx.strokeStyle='rgba(56,189,248,.85)';ctx.lineWidth=Math.max(1.4,s*.07);
      ctx.beginPath();ctx.ellipse(top[0],hyH,hr*1.2,hr*.45,Math.sin(tm*1.4)*.25,0,7);ctx.stroke();
      ctx.fillStyle='rgba(125,211,252,.55)';ctx.beginPath();ctx.moveTo(top[0],hyH-.42*s);ctx.lineTo(top[0]+.28*s,hyH);ctx.lineTo(top[0],hyH+.42*s);ctx.lineTo(top[0]-.28*s,hyH);ctx.closePath();ctx.fill();ctx.stroke();
      if(NT)GL.push([top[0],hyH,s*3.8,'rgba(56,189,248,.58)']);
    }
  }
}else if(m.t==='cont'){
  box3(m.x,m.z,m.w,m.d,0,2.5,m.c1,sh(m.c1,1.16),sh(m.c1,.76));
  box3(m.x,m.z-.1,m.w*.96,m.d*.92,2.5,2.4,m.c2,sh(m.c2,1.16),sh(m.c2,.76));
}else if(m.t==='crane'){
  box3(m.x,m.z-1,1.2,1.2,0,7.2,'#eab308','#fde047','#ca8a04');
  box3(m.x,m.z+1,1.2,1.2,0,7.2,'#eab308','#fde047','#ca8a04');
  box3(m.x+2.6,m.z,9.5,1.6,7.2,1.2,'#facc15','#fef08a','#ca8a04');
  box3(m.x+.6,m.z,2.1,1.8,5.4,1.8,'#1e293b','#334155','#0f172a');
}else if(m.t==='ship'){
  const bob=Math.sin(tm*1.4)*.15;
  box3(m.x,m.z,6.8,17.5,bob,2.4,'#991b1b','#b91c1c','#7f1d1d');
  box3(m.x,m.z,6.6,17,2.4+bob,1.1,'#334155','#475569','#1e293b');
  box3(m.x,m.z-5.2,5.6,4.2,3.5+bob,3.6,'#f8fafc','#ffffff','#cbd5e1');
  box3(m.x,m.z-6,1.6,1.6,7.1+bob,2.1,'#dc2626','#ef4444','#991b1b');
  box3(m.x-1.2,m.z+2.2,2.4,5.4,3.5+bob,2,'#2563eb','#3b82f6','#1d4ed8');
  box3(m.x+1.4,m.z+2.2,2.4,5.4,3.5+bob,2,'#059669','#10b981','#047857');
  box3(m.x,m.z+2.2,2.6,4.8,5.5+bob,1.8,'#d97706','#f59e0b','#b45309');
}else if(m.t==='yacht'){
  const bob=Math.sin(tm*1.9+1)*.18;
  box3(m.x,m.z,4.2,10.5,bob,1.35,'#f8fafc','#ffffff','#cbd5e1');
  box3(m.x,m.z,4.3,10.2,.9+bob,.25,'#06b6d4','#22d3ee','#0891b2');
  box3(m.x,m.z-1,3.2,5.2,1.35+bob,1.5,'#ffffff','#f8fafc','#cbd5e1');
  box3(m.x,m.z-.6,2.8,2.2,2.1+bob,.6,'#0284c7','#38bdf8','#0369a1');
}else if(m.t==='watertower'){
  for(const[ox,oz]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])box3(m.x+ox,m.z+oz,.32,.32,0,4.8,'#475569','#64748b','#334155');
  box3(m.x,m.z,2.9,2.9,4.8,2.6,'#0284c7','#38bdf8','#0369a1');
  box3(m.x,m.z,3.1,3.1,7.4,.35,'#0f172a','#334155','#020617');
  const tp=PJ(m.x,6.2,m.z+1.5);if(tp&&s>4){ctx.font=`800 ${Math.max(6,s*.28)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText('CERO-AGUA',tp[0],tp[1])}
}else if(m.t==='hoop'){
  box3(m.x,m.z,.25,.25,0,3.6,'#475569','#64748b','#334155');
  box3(m.x,m.z+.2,1.6,.18,2.9,1.1,'#f8fafc','#ffffff','#cbd5e1');
  const hp=PJ(m.x,3.1,m.z+.55);if(hp){ctx.strokeStyle='#f97316';ctx.lineWidth=Math.max(2,s*.09);ctx.beginPath();ctx.ellipse(hp[0],hp[1],.28*s,.09*s,0,0,7);ctx.stroke()}
}else if(m.t==='billboard'){
  // Valla Holográfica 2041 de acceso a Distrito Central
  box3(m.x-1.8,m.z,.35,.35,0,3.2,'#94a3b8','#cbd5e1','#475569');box3(m.x+1.8,m.z,.35,.35,0,3.2,'#94a3b8','#cbd5e1','#475569');
  box3(m.x,m.z,5.6,.4,2.8,2.5,BLK?'#1e293b':'#0f172a',BLK?'#334155':'#1e3a8a','#020617');
  const bp=PJ(m.x,4.1,m.z+.25);if(bp&&s>3){
    const msgs=['CONSORCIO CERO · 2041','AURELIO 2041 · ¡OBRAS!','TORRE VIP · ÉLITE 24/7','CERO-NET 10G · FUTURO'],txt=msgs[Math.floor(tm/5)%msgs.length];
    if(!BLK){
      ctx.strokeStyle='#38bdf8';ctx.lineWidth=Math.max(1.2,s*.05);ctx.strokeRect(bp[0]-2.45*s,bp[1]-1.05*s,4.9*s,2.05*s);
      ctx.font=`900 ${Math.max(6,s*.34)}px system-ui`;ctx.textAlign='center';ctx.fillStyle=Math.floor(tm/5)%2?'#fde047':'#7dd3fc';ctx.fillText(txt,bp[0],bp[1]+.12*s);
      if(NT)GL.push([bp[0],bp[1],s*4.2,'rgba(56,189,248,.42)']);
    }
  }
}else if(m.t==='kiosk'){
  box3(m.x,m.z,2.6,1.6,0,1.05,'#dc2626','#ef4444','#991b1b');
  box3(m.x,m.z,2.8,1.8,2.3,.35,'#facc15','#fde047','#ca8a04');
  for(const ox of[-1.1,1.1])box3(m.x+ox,m.z+.6,.14,.14,1.05,1.25,'#cbd5e1','#fff','#94a3b8');
  const kp=PJ(m.x,1.5,m.z);if(kp)smokeFx(kp[0],kp[1],s*.65);
}else if(m.t==='statue'){
  // Monumento Cívico Modernista 2041 (obsidiana, oro y anillo LED)
  box3(m.x,m.z,2.4,2.4,0,1.1,'#0f172a','#334155','#020617');
  box3(m.x,m.z,1.05,1.05,1.1,2.6,'#eab308','#fde047','#ca8a04');
  const sp=PJ(m.x,4.05,m.z);if(sp){ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(sp[0],sp[1],.34*s,0,7);ctx.fill();ctx.stroke();if(!BLK){ctx.strokeStyle='#38bdf8';ctx.lineWidth=Math.max(1.2,s*.055);ctx.beginPath();ctx.ellipse(sp[0],sp[1],.62*s,.22*s,Math.sin(tm*1.5)*.3,0,7);ctx.stroke();if(NT)GL.push([sp[0],sp[1],s*2.4,'rgba(56,189,248,.4)'])}}
}else if(m.t==='busstop'){
  // Parada Inteligente de Cristal 2041 (Distrito Central)
  box3(m.x,m.z,.22,3.6,0,2.55,'#0284c7','#7dd3fc','#0369a1');
  box3(m.x+.55,m.z,1.6,3.8,2.45,.2,'#0f172a','#334155','#020617');
  const bp=PJ(m.x+.3,2.2,m.z);if(bp&&!BLK){
    ctx.fillStyle='#38bdf8';ctx.fillRect(bp[0]-.7*s,bp[1]-.15*s,1.4*s,.12*s);
    if(NT)GL.push([bp[0],bp[1],s*2.8,'rgba(56,189,248,.48)']);
  }
}else if(m.t==='silo'){
  box3(m.x-1.2,m.z,2.1,2.1,0,6.2,'#64748b','#94a3b8','#475569');
  box3(m.x+1.3,m.z,1.7,1.7,0,7.8,'#475569','#64748b','#334155');
  const sm=PJ(m.x+1.3,8.1,m.z);if(sm)smokeFx(sm[0],sm[1],s*1.2);
}else if(m.t==='lifeguard'){
  for(const[ox,oz]of[[-.8,-.8],[.8,-.8],[-.8,.8],[.8,.8]])box3(m.x+ox,m.z+oz,.2,.2,0,2.4,'#8d5524','#a47148','#6b4a2e');
  box3(m.x,m.z,2.2,2.2,2.4,1.6,'#f8fafc','#ffffff','#cbd5e1');
  box3(m.x,m.z,2.5,2.5,4,.35,'#ef4444','#f87171','#dc2626');
}else if(m.t==='stage'){
  box3(m.x,m.z,5,3.4,0,.7,'#7c3aed','#a855f7','#5b21b6');
  box3(m.x,m.z-1.4,5,.25,.7,2.8,'#1e1b4b','#312e81','#0f172a');
  if(NT&&!BLK){for(let i=-1;i<=1;i++){const lp=PJ(m.x+i*1.6,3.3,m.z-1.2);if(lp)GL.push([lp[0],lp[1],s*2.2,['rgba(244,114,182,.5)','rgba(56,189,248,.5)','rgba(250,204,21,.5)'][i+1]])}}
}ctx.restore()}
function dAM(a,x,y,s){const k=a.t;ctx.lineWidth=Math.max(1,s*.07);ctx.strokeStyle=OL;
if(k==='dog'){ctx.save();ctx.translate(x,y);ctx.scale(a.fx,1);ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(0,0,.55*s,.15*s,0,0,7);ctx.fill();const st=a.mv?Math.sin(tm*16):0,bb=Math.abs(st)*.06*s;
// Cola moviéndose
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.5,s*.09);ctx.beginPath();ctx.moveTo(-.42*s,-.5*s-bb);ctx.quadraticCurveTo(-.68*s,-.72*s-bb+Math.sin(tm*14)*.12*s,-.62*s,-.88*s-bb);ctx.stroke();
ctx.lineWidth=Math.max(1,s*.07);
// 4 patas animadas
for(const[lx,ph]of[[-.32,1],[-.2,-1],[.18,-1],[.3,1]]){ctx.save();ctx.translate(lx*s,-.28*s-bb);ctx.rotate(st*ph*.45);ctx.fillStyle=sh(a.c,ph<0?.82:1);ctx.fillRect(-.055*s,0,.11*s,.28*s);ctx.strokeRect(-.055*s,0,.11*s,.28*s);ctx.restore()}
// Cuerpo + collar rojo + cabeza + hocico + oreja caída
ctx.fillStyle=a.c;ctx.beginPath();ctx.ellipse(-.02*s,-.45*s-bb,.45*s,.21*s,0,0,7);ctx.fill();ctx.stroke();
ctx.fillStyle='#e63946';ctx.fillRect(.24*s,-.62*s-bb,.1*s,.25*s);
ctx.fillStyle=a.c;ctx.beginPath();ctx.arc(.45*s,-.64*s-bb,.22*s,0,7);ctx.fill();ctx.stroke();
ctx.fillStyle='#f3e5c8';ctx.beginPath();ctx.ellipse(.62*s,-.58*s-bb,.13*s,.09*s,0,0,7);ctx.fill();ctx.stroke();
ctx.fillStyle=OL;ctx.beginPath();ctx.arc(.7*s,-.61*s-bb,.045*s,0,7);ctx.fill();
ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(.5*s,-.7*s-bb,.05*s,0,7);ctx.fill();ctx.fillStyle=OL;ctx.beginPath();ctx.arc(.52*s,-.7*s-bb,.028*s,0,7);ctx.fill();
ctx.fillStyle=sh(a.c,.72);ctx.beginPath();ctx.ellipse(.32*s,-.56*s-bb,.09*s,.17*s,.25+Math.sin(tm*10)*.08,0,7);ctx.fill();ctx.stroke();ctx.restore();return}
if(k==='swim'&&(typeof NPC_COH==='undefined'||NPC_COH.isWaterZone(a.x,a.z))){const bob=Math.sin(tm*3.2+a.k)*.08*s;ctx.save();if(ctx.clip){ctx.beginPath();ctx.rect(x-2*s,y-3.5*s,4*s,2.95*s);ctx.clip()}sprite(a.c,x,y+.55*s+bob,s,a.k,0,a.fx,0,cur===a,'swim',false,'f',false,a.L&&a.L.clothesDirty||0,undefined,a,true);ctx.restore();ctx.strokeStyle='rgba(255,255,255,.78)';ctx.lineWidth=Math.max(1.2,s*.06);ctx.beginPath();ctx.ellipse(x,y-.52*s,.75*s+Math.sin(tm*4+a.k)*.12*s,.22*s,0,0,7);ctx.stroke();return}
if(k==='sit'&&!a.mv){ctx.fillStyle='#f5f5f5';ctx.fillRect(x-.35*s,y-1.1*s,.7*s,.7*s);ctx.strokeRect(x-.35*s,y-1.1*s,.7*s,.7*s)}
if(k==='cart'){const cx2=x-a.fx*1.3*s;ctx.fillStyle='#c68642';ctx.fillRect(cx2-.6*s,y-.8*s,1.2*s,.6*s);ctx.strokeRect(cx2-.6*s,y-.8*s,1.2*s,.6*s);ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(cx2,y-1.5*s,.8*s,Math.PI,0);ctx.fill();ctx.stroke()}
const amTalking=cur===a||!!(a.say&&s>12&&(tm+a.k*4)%14<3.5);
const amAmb=typeof resolveAmbientAnim==='function'?resolveAmbientAnim(a,{hygiene:a.L&&a.L.y,dirty:a.L&&a.L.clothesDirty}):'';
const amAnim=typeof resolveEntityAnim==='function'?resolveEntityAnim(a,{mv:a.mv,talking:amTalking,rushing:a.rushing,sprinting:a.t==='kid'&&a.mv,defaultAct:a.k===24&&!a.mv?'laundry':'',ambient:amAmb}):(a.at>tm?a.aa:a.rushing&&a.mv?'run':(a.t==='kid'&&a.mv?'run':a.k===24&&!a.mv?'laundry':undefined));
sprite(a.c,x,y-(k==='sit'&&!a.mv?.12*s:0),s*(k==='kid'?.7:1),a.k,a.mv,a.fx,a.mv?Math.abs(Math.sin(tm*8))*.1:0,amTalking,amAnim,a.bk,a.fm,RAIN>.25&&!a.clerk&&!bldAt(a.x,a.z,.15)&&(a.k%3===0),a.L&&a.L.clothesDirty||0,undefined,a);
if(k==='sit'&&!a.mv){ctx.fillStyle='#f5f5f5';ctx.fillRect(x-.4*s,y-.5*s,.8*s,.1*s);ctx.strokeRect(x-.4*s,y-.5*s,.8*s,.1*s)}
if(k==='kid'&&!['down','fall','sit','sleep'].includes(amAnim)){ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(x+a.fx*.7*s,y-Math.abs(Math.sin(tm*6))*.8*s-.2*s,.18*s,0,7);ctx.fill();ctx.stroke()}
if(a.say&&s>12&&(tm+a.k*4)%14<3.5){ctx.font=`700 ${Math.max(8,s*.4)}px system-ui`;const tw=ctx.measureText(a.say).width+8,by=y-(k==='kid'?1.9:2.8)*s;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=1.5;ctx.fillRect(x-tw/2,by-s*.5,tw,s*.6);ctx.strokeRect(x-tw/2,by-s*.5,tw,s*.6);ctx.fillStyle=OL;ctx.fillText(a.say,x,by-s*.07)}}
let tev=15;const GL=[];let NT=false,CX=0,CZ0=0;
