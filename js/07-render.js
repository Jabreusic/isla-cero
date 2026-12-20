// ISLA CERO — 07: Suelo Mode 7, Cartoon 3D, conducción, física, accidentes, vida NPC, policía y clima
// ---------- Render: suelo Mode 7 (4 distritos + ciudad perimetral + costa este) ----------
const cv=$('cv');let ctx=cv.getContext('2d',{alpha:false}),SW=320,SH=560,hy=150,F=288,CH=8,D=9,gc=document.createElement('canvas'),gx=gc.getContext('2d',{alpha:false,willReadFrequently:true}),img,u32;const legacyMainContext=ctx;var _groundDirty=true;
function getGfxCfg(){const base={quality:'media',display:'auto',fpsCap:0,lowFx:false,crowd:'normal',autoFullscreen:true,characterRenderer:'canvas',visualFilter:'auto'};try{const r=localStorage.getItem('islacero_gfx');if(r)return Object.assign(base,JSON.parse(r))}catch(e){}return base}
var _userExitedFullscreen=false,_wasFullscreenActive=false;
function isFullscreenActive(){return !!(typeof document!=='undefined'&&(document.fullscreenElement||document.webkitFullscreenElement))}
function isTouchMobileDevice(cfgOverride){
  const g=cfgOverride||getGfxCfg();
  if(g.display==='pc')return false;
  if(g.display==='movil')return true;
  if(typeof window==='undefined')return false;
  const coarse=!!(window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);
  const touch=('ontouchstart' in window)||(typeof navigator!=='undefined'&&navigator.maxTouchPoints>0);
  return coarse||touch;
}
function requestGameFullscreen(){
  if(typeof document==='undefined')return Promise.resolve(false);
  if(isFullscreenActive())return Promise.resolve(true);
  const el=document.documentElement;
  if(!el)return Promise.resolve(false);
  try{
    if(el.requestFullscreen){
      _userExitedFullscreen=false;
      let p;
      try{p=el.requestFullscreen({navigationUI:'hide'})}catch(e){p=el.requestFullscreen()}
      if(p&&typeof p.then==='function')return p.then(()=>true).catch(()=>false);
      return Promise.resolve(true);
    }
    if(el.webkitRequestFullscreen){_userExitedFullscreen=false;el.webkitRequestFullscreen();return Promise.resolve(true)}
  }catch(e){}
  return Promise.resolve(false);
}
function exitGameFullscreen(){
  if(typeof document==='undefined')return Promise.resolve(false);
  _userExitedFullscreen=true;
  try{
    if(document.fullscreenElement&&document.exitFullscreen)return document.exitFullscreen().then(()=>true).catch(()=>false);
    if(document.webkitFullscreenElement&&document.webkitExitFullscreen){document.webkitExitFullscreen();return Promise.resolve(true)}
  }catch(e){}
  return Promise.resolve(false);
}
function tryAutoFullscreenOnGesture(){
  const g=getGfxCfg();
  if(g.autoFullscreen===false||_userExitedFullscreen)return false;
  if(!isTouchMobileDevice(g))return false;
  if(isFullscreenActive())return true;
  if(typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(display-mode: fullscreen)').matches)return true;
  requestGameFullscreen();
  return true;
}
function getPerfProfile(cfgOverride){
  const g=cfgOverride||getGfxCfg(),q=g.quality||'media',ultraLow=q==='ultrabaja',low=ultraLow||q==='baja';
  const high=q==='alta',ultra=q==='ultra';
  const lowFx=!!(g.lowFx||low),crowd=g.crowd||(ultraLow?'minima':low?'reducida':'normal');
  const fpsCap=Number(g.fpsCap)||0,effFps=fpsCap>0?fpsCap:(ultraLow?24:low?30:0);
  const maxGroundDist=ultraLow?48:low?62:ultra?118:high?100:80;
  const maxDrawDist=ultraLow?46:low?60:ultra?120:high?102:82;
  const maxDrawSide=ultraLow?38:low?50:ultra?94:high?82:66;
  return {
    quality:q,ultraLow,low,lowFx,crowd,fpsCap:effFps,frameMs:effFps>0?(1000/effFps):0,
    groundStepY:low?2:1,groundStepX:(ultraLow||(low&&g.lowFx))?2:1,
    maxGroundDist,maxDrawDist,maxDrawSide,
    npcDrawDist:crowd==='minima'?28:crowd==='reducida'?42:maxDrawDist,
    trfDrawDist:crowd==='minima'?36:crowd==='reducida'?52:maxDrawDist,
    propDrawDist:crowd==='minima'?26:crowd==='reducida'?40:Math.min(maxDrawDist,ultra?96:high?86:82),
    modelTopoDist:ultraLow?16:low?22:ultra?46:high?38:30,
    popFadeSpan:ultraLow?10:low?14:ultra?24:high?20:18,
    hudInterval:ultraLow?220:low?160:90,simSkip:(crowd==='minima'||ultraLow)?2:1,
    groundDirtyEps:ultraLow?.035:low?.018:.006
  };
}
function rs(){const g=getGfxCfg(),perf=getPerfProfile(g),sc={ultrabaja:.62,baja:.8,media:1,alta:1.45,ultra:1.85}[g.quality]||1;const vw=(typeof visualViewport!=='undefined'&&visualViewport&&visualViewport.width)||innerWidth,vh=(typeof visualViewport!=='undefined'&&visualViewport&&visualViewport.height)||innerHeight,ar=vw/Math.max(1,vh);const pc=(g.display==='pc')||(g.display==='auto'&&vw>=960&&ar>=1.25&&(!window.matchMedia||window.matchMedia('(pointer:fine)').matches));if(document.body&&document.body.classList){document.body.classList.toggle('pc-mode',pc);document.body.classList.toggle('perf-low',perf.lowFx);document.body.classList.toggle('perf-ultralow',perf.ultraLow);document.body.classList.toggle('mobile-landscape',!pc&&vw>vh&&vh<=540);document.body.classList.toggle('is-fullscreen',isFullscreenActive())}const minW=perf.ultraLow?200:perf.low?256:320,minH=perf.ultraLow?150:perf.low?192:240;if(ar>=1||pc){SH=Math.round((pc?360:300)*sc);SW=clamp(Math.round(SH*ar),minW,Math.round(1200*sc));hy=Math.round(SH*.23);F=Math.round(SH*.95)}else{SW=Math.round(320*sc);SH=clamp(Math.round(SW/ar),minH,Math.round(720*sc));hy=Math.round(SH*.27);F=Math.min(SW,SH)*.9}const isCoarseMobile=g.display==='movil'||(!pc&&typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(pointer:coarse)').matches);const pixelCaps=isCoarseMobile?{ultrabaja:42000,baja:78000,media:185000,alta:340000,ultra:560000}:{ultrabaja:56000,baja:110000,media:280000,alta:560000,ultra:880000},pixelCap=pixelCaps[g.quality]||(isCoarseMobile?185000:280000),pixels=SW*SH;if(pixels>pixelCap){const k=Math.sqrt(pixelCap/pixels);SW=Math.max(minW,Math.round(SW*k));SH=Math.max(minH,Math.round(SH*k));if(ar>=1||pc){hy=Math.round(SH*.23);F=Math.round(SH*.95)}else{hy=Math.round(SH*.27);F=Math.min(SW,SH)*.9}}cv.width=SW;cv.height=SH;gc.width=SW;gc.height=SH-hy;img=gx.createImageData(SW,SH-hy);u32=new Uint32Array(img.data.buffer);if(typeof _groundDirty!=='undefined')_groundDirty=true;if(typeof syncPerfRuntime==='function')syncPerfRuntime()}addEventListener('resize',rs);addEventListener('orientationchange',()=>{rs();setTimeout(rs,180)});if(typeof visualViewport!=='undefined'&&visualViewport)visualViewport.addEventListener('resize',rs);if(typeof document!=='undefined'&&document.addEventListener){const onFsChange=()=>{const active=isFullscreenActive();if(_wasFullscreenActive&&!active)_userExitedFullscreen=true;_wasFullscreenActive=active;rs();setTimeout(rs,160)};document.addEventListener('fullscreenchange',onFsChange);document.addEventListener('webkitfullscreenchange',onFsChange);const onGesture=()=>{tryAutoFullscreenOnGesture()};document.addEventListener('pointerdown',onGesture,{capture:true,passive:true});document.addEventListener('touchend',onGesture,{capture:true,passive:true});document.addEventListener('click',onGesture,{capture:true,passive:true})}rs();
const _gInitPerf=getPerfProfile(),TS=(_gInitPerf.ultraLow||_gInitPerf.low)?2048:4096,S_TEX=TS/2048,WX0=-160,WZ0=-220,WSIZE=384,PPU=TS/WSIZE,tc=document.createElement('canvas');tc.width=tc.height=TS;const tg=tc.getContext('2d',{alpha:false,willReadFrequently:true}),X=v=>(v-WX0)*PPU,Z=v=>(v-WZ0)*PPU,rr=(x,z,w,h)=>tg.fillRect(X(x),Z(z),w*PPU,h*PPU);
function makeGroundPattern(size,fn){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');fn(g,size);return tg.createPattern(c,'repeat')}
const _patAsphalt=makeGroundPattern(128,(g,s)=>{for(let i=0;i<840;i++){const v=i%3?255:0,a=i%3?.045:.08;g.fillStyle=`rgba(${v},${v},${v},${a})`;g.fillRect((i*73)%s,(i*106)%s,2+(i&3),1+(i&1));}for(let i=0;i<36;i++){g.fillStyle='rgba(15,23,42,.06)';g.fillRect((i*46)%s,(i*82)%s,6,2);}});
const _patSand=makeGroundPattern(128,(g,s)=>{for(let i=0;i<720;i++){g.fillStyle=i%2?'rgba(120,76,34,.085)':'rgba(255,246,220,.075)';g.fillRect((i*58)%s,(i*94)%s,2+(i&3),2+(i&1));}});
const _patGrass=makeGroundPattern(128,(g,s)=>{for(let i=0;i<640;i++){g.fillStyle=i%2?'rgba(20,64,24,.10)':'rgba(180,235,120,.075)';g.fillRect((i*62)%s,(i*118)%s,2,4+(i&3));}});
const _patPave=makeGroundPattern(128,(g,s)=>{g.strokeStyle='rgba(71,85,105,.16)';g.lineWidth=2;g.strokeRect(.5,.5,s-1,s-1);for(let i=0;i<180;i++){g.fillStyle=i%2?'rgba(255,255,255,.06)':'rgba(30,41,59,.05)';g.fillRect((i*34)%s,(i*46)%s,2,2);}});
// Base geográfica expandida de Isla Cero (Núcleo + Regiones Oeste, Norte, Sur y Costa Este)
tg.fillStyle='#5c7a49';tg.fillRect(0,0,TS,TS);
tg.fillStyle='#4d7c3f';rr(-160,-112,122,74); // Valle Verde (rural, bosques y granjas)
tg.fillStyle='#59a14f';rr(-160,-220,122,108); // Isla Mágica (Gran Parque de Diversiones, Parque Acuático y Escuelita)
tg.fillStyle='#fde68a';rr(-132,-190,88,72); // Gran explanada festiva de Isla Mágica
tg.fillStyle='#fef3c7';rr(-128,-186,34,28); // Cuadrante NO: Rueda, Carrusel y Tren Mágico
tg.fillStyle='#f472b6';rr(-105,-169,14,14); // Explanada Rueda de la Fortuna
tg.fillStyle='#c084fc';rr(-123,-168,14,12); // Explanada Carrusel
tg.strokeStyle='#b45309';tg.lineWidth=2;tg.strokeRect(X(-130),Z(-186),18*PPU,16*PPU); // Vía del Tren Mágico
tg.fillStyle='#fed7aa';rr(-84,-186,40,28); // Cuadrante NE: Montaña Rusa y Parque Acuático
tg.fillStyle='#22d3ee';rr(-62,-180,16,16);tg.strokeStyle='#f8fafc';tg.lineWidth=2;tg.strokeRect(X(-62),Z(-180),16*PPU,16*PPU); // Piscina Chapoteadero
tg.fillStyle='#fbcfe8';rr(-130,-146,36,28); // Cuadrante SO: Dulces, Castillo Inflable y Carritos Chocones
tg.fillStyle='#a855f7';rr(-122,-130,16,10); // Pista Carritos Chocones
tg.fillStyle='#dbeafe';rr(-84,-146,40,28); // Cuadrante SE: Escuelita, Feria, Teatro y Tienda
tg.fillStyle='#38bdf8';rr(-74,-148,16,14); // Patio Escuelita Infantil Estrellitas
tg.fillStyle='#f59e0b';rr(-64,-132,16,10); // Explanada Anfiteatro de Magia y Títeres
// Paseos peatonales arcoíris de Isla Mágica
tg.fillStyle='#f43f5e';rr(-93,-120,10,4); // Entrada festiva desde Valle Verde
tg.fillStyle='#758f53';rr(-160,-38,122,76); // Lomas del Oeste (colinas residenciales)
tg.fillStyle='#78828f';rr(-38,-220,76,108); // Parque Logístico Norte
tg.fillStyle='#dfcfa3';rr(38,-220,50,108); // Bahía Esmeralda (malecón norte)
tg.fillStyle='#f3d999';rr(88,-196,18,84); // Playa Virgen Bahía Esmeralda (protegida)
tg.fillStyle='#c4a87c';rr(-38,38,76,108); // Ensanche Sur (barrio en desarrollo)
tg.fillStyle='#686f78';rr(38,38,68,108); // Complejo Industrial Sur
tg.fillStyle='#2b7da3';rr(106,-220,118,384);tg.fillStyle='#3db8c9';rr(104,-196,5,160);
// Reserva Forestal Valle Verde (x:-132..-98, z:-106..-52) y parcelas agrícolas rurales
tg.fillStyle='#2f5d2b';rr(-132,-106,34,54);
tg.fillStyle='#7c6a46';rr(-80,-104,14,18);rr(-56,-102,12,16);tg.fillStyle='#658c42';rr(-80,-84,14,12);
// Suelo por distrito núcleo
tg.fillStyle='#c9a66b';rr(-38,-38,76,76); // Barrio Sur
tg.fillStyle='#cad5e2';rr(-38,-112,76,74); // Distrito Central (base cerámica 2041)
// Cuadrícula arquitectónica futurista solo en Distrito Central (x:-38..38, z:-112..-38)
tg.strokeStyle='rgba(56,189,248,.16)';tg.lineWidth=1;
for(let gx=-36;gx<=36;gx+=4){tg.beginPath();tg.moveTo(X(gx),Z(-112));tg.lineTo(X(gx),Z(-38));tg.stroke()}
for(let gz=-110;gz<=-40;gz+=4){tg.beginPath();tg.moveTo(X(-38),Z(gz));tg.lineTo(X(38),Z(gz));tg.stroke()}
tg.fillStyle='#7c828a';rr(38,-38,68,76); // Zona Industrial
tg.fillStyle='#e8d8b0';rr(38,-112,56,74); // Costa Dorada malecón
tg.fillStyle='#f4d58d';rr(91,-112,15,74); // Arena dorada Costa Dorada
tg.fillStyle='rgba(255,255,255,.55)';for(let z=-194;z<38;z+=6)rr(105.6,z,.8,3.2); // Espuma de olas en toda la costa este
// Muelles de Zona Industrial sobre el mar + escenarios cotidianos por distrito
tg.fillStyle='#5c6169';rr(104,-22,14,8);rr(104,6,14,8);tg.fillStyle='#f4c430';rr(104,-38,1.2,76);
// Barrio Sur: cancha comunitaria (-26, 26) + Parque Comunitario verde (-26, 19)
tg.fillStyle='#64748b';rr(-31,23.5,10,6.5);tg.strokeStyle='#f8fafc';tg.lineWidth=2;tg.strokeRect(X(-30.5),Z(24),9*PPU,5.5*PPU);tg.beginPath();tg.arc(X(-26),Z(26.75),1.2*PPU,0,7);tg.stroke();
tg.fillStyle='#4d7c0f';rr(-32,16,12,6.2);tg.fillStyle='#d6c5a3';rr(-30,18.2,8,1.8);
// Distrito Central 2041: Plaza Cívica inteligente con anillos luminosos y explanada de mármol-titanio
tg.fillStyle='#15803d';rr(-33,-71,14,14);tg.fillStyle='#e2e8f0';rr(-31,-69,10,10);tg.strokeStyle='#38bdf8';tg.lineWidth=2;tg.strokeRect(X(-31),Z(-69),10*PPU,10*PPU);tg.fillStyle='#0ea5e9';tg.beginPath();tg.arc(X(-26),Z(-64),1.9*PPU,0,7);tg.fill();tg.strokeStyle='#bae6fd';tg.lineWidth=2;tg.beginPath();tg.arc(X(-26),Z(-64),2.35*PPU,0,7);tg.stroke();tg.fillStyle='#e2e8f0';rr(9,-52,18,9.5);tg.strokeStyle='rgba(56,189,248,.65)';tg.lineWidth=1.5;tg.strokeRect(X(9.4),Z(-51.6),17.2*PPU,8.7*PPU);
// Costa Dorada: Parque Paseo Costero verde junto al malecón
tg.fillStyle='#65a30d';rr(86,-86,3.5,16);
// Zona Industrial y Complejo Industrial Sur: patios de carga, rieles de grúa y plataformas logísticas
tg.fillStyle='#52525b';rr(94,-32,9,52);tg.fillStyle='#facc15';for(let rz=-30;rz<18;rz+=4)rr(94.5,rz,1.2,1.6);
tg.fillStyle='#59606a';rr(44,44,24,12);rr(82,44,16,12);rr(44,64,24,14);
// Costa Dorada y Bahía Esmeralda: Malecón de madera junto a la playa y piscina turquesa del Hotel
tg.fillStyle='#c28b5b';rr(89.8,-110,2.4,70);tg.fillStyle='#c9986b';rr(86.6,-192,2.0,78);tg.fillStyle='#22d3ee';rr(48,-99,7,5);tg.strokeStyle='#f8fafc';tg.lineWidth=2;tg.strokeRect(X(48),Z(-99),7*PPU,5*PPU);
// Textura orgánica de alta definición por bioma y distrito
tg.fillStyle=_patGrass;rr(-160,-220,122,258);rr(-32,16,12,6.2);rr(-33,-71,14,14);rr(86,-86,3.5,16);
tg.fillStyle=_patSand;rr(-38,-38,76,76);rr(-38,38,76,108);rr(38,-112,68,74);rr(38,-220,68,108);
// Detalle costero: orilla de arena húmeda y bandas suaves de oleaje
tg.fillStyle='rgba(194,154,96,.38)';rr(102.2,-196,3.8,234);
tg.fillStyle='rgba(255,255,255,.28)';for(let z=-194;z<38;z+=4.5){rr(106.8,z,.55,2.4);rr(108.4,z+1.8,.4,1.9)}
for(let i=0;i<2400;i++){tg.fillStyle=`rgba(${70+Math.random()*40|0},50,25,.08)`;tg.fillRect(X(-38+Math.random()*76),Z(-38+Math.random()*76),(1.5+Math.random()*3.5)*S_TEX,(1.5+Math.random()*2.2)*S_TEX)}
// Líneas sutiles de división de parcelas/manzanas dentro de las regiones de expansión (sin invadir playa ni bosque)
tg.strokeStyle='rgba(255,255,255,.11)';tg.lineWidth=1;
for(let gx=-36;gx<=84;gx+=16){tg.beginPath();tg.moveTo(X(gx),Z(-192));tg.lineTo(X(gx),Z(-112));tg.stroke()}
for(let gx=-36;gx<=100;gx+=16){tg.beginPath();tg.moveTo(X(gx),Z(38));tg.lineTo(X(gx),Z(122));tg.stroke()}
for(let gz=-192;gz<=-112;gz+=16){tg.beginPath();tg.moveTo(X(-38),Z(gz));tg.lineTo(X(87),Z(gz));tg.stroke()}
for(let gz=38;gz<=122;gz+=16){tg.beginPath();tg.moveTo(X(-38),Z(gz));tg.lineTo(X(100),Z(gz));tg.stroke()}

// ---------- RED VIAL COHERENTE EN 3 PASADAS (1: ACERAS, 2: ASFALTO CONTINUO, 3: SEÑALIZACIÓN Y CRUCES) ----------
tg.fillStyle='#879d63';rr(-136,38,98,86);
tg.fillStyle=_patGrass;rr(-136,38,98,86);
const INT_V_ROADS=[
  [-41.5,-192,312,'#d4c7ad','#565b66'],
  [-116,-36,156,'#d4c7ad','#565b66'], // Transversal Lomas Oeste 1
  [-62,-110,230,'#cfc3ab','#565b66'], // Transversal Oeste Central (Lomas + Valle Verde este del bosque)
  [-20,-192,80,'#cfd6df','#505663'], // Transversal Parque Norte 1
  [20,-192,80,'#cfd6df','#505663'],  // Transversal Parque Norte 2
  [56,-192,80,'#ebe0c8','#525b68'],  // Transversal Bahía Norte
  [-20,38,84,'#d8ccb2','#555a66'],   // Transversal Ensanche 1
  [20,38,84,'#d8ccb2','#555a66'],    // Transversal Ensanche 2
  [56,38,84,'#9aa2ad','#444954']     // Transversal Industrial Sur
];
const INT_H_ROADS=[
  [-176,-45,132.5,'#cfd6df','#505663'], // Calle Interior Norte 1 (hasta antes de playa virgen)
  [-132,-45,132.5,'#cfd6df','#505663'], // Calle Interior Norte 2
  [60,-132,232,'#d8ccb2','#555a66'],     // Calle Interior Sur 1
  [104,-132,232,'#d8ccb2','#555a66'],    // Calle Interior Sur 2
  [18,-132,94,'#d4c7ad','#565b66'],     // Calle Interior Oeste 1 (Lomas)
  [-20,-132,94,'#d4c7ad','#565b66'],    // Calle Interior Oeste 3 (Lomas)
  [-56,-91,53,'#b5a384','#5c6168']      // Camino Rural Valle Verde (este de la reserva forestal)
];
// PASADA 1: TODAS las aceras y arcenes primero (nunca cortan el asfalto en intersecciones)
tg.fillStyle='#e2d6b8';
rr(-5.0,-196,10.0,320); // Av. Oeste (N-S)
rr(71.0,-196,10.0,320); // Av. Este (N-S)
rr(-136,-5.0,240,10.0); // Av. Sur (E-O)
rr(-136,-81.0,225,10.0); // Av. Norte (E-O, respeta playa Costa Dorada)
// Aceras diferenciadas por distrito sobre avenidas principales
tg.fillStyle='#dce6f2';rr(-5.0,-112,10.0,74);rr(-38,-81.0,76,10.0); // Distrito Central (titanio 2041)
tg.fillStyle='#9ca3af';rr(71.0,-38,10.0,162);rr(38,-5.0,66,10.0); // Zona Industrial + Ind. Sur (hormigón pesado)
tg.fillStyle='#f0dfc2';rr(71.0,-196,10.0,158);rr(38,-81.0,51,10.0); // Costa Dorada + Bahía Esmeralda (paseo costero)
tg.fillStyle='#b5a384';rr(-136,-81.0,98,10.0); // Valle Verde (arcén rural)
// Aceras de carreteras periféricas
tg.fillStyle='#cfd6df';rr(-136,-156.4,223.5,9.0); // Periférica Norte (hasta x=87.5)
tg.fillStyle='#d6cab0';rr(-136,79.6,236,9.0); // Periférica Sur
tg.fillStyle='#b5a384';rr(-92.4,-192,9.0,312); // Carretera Rural Oeste
// Aceras de calles interiores
for(const[gx,z0,len,swCol]of INT_V_ROADS){tg.fillStyle=swCol;rr(gx-2.6,z0,5.2,len)}
for(const[gz,x0,len,swCol]of INT_H_ROADS){tg.fillStyle=swCol;rr(x0,gz-2.5,len,5.0)}
// Losetas y juntas de expansión en aceras principales
tg.fillStyle=_patPave;
rr(-5.0,-196,10.0,320);rr(71.0,-196,10.0,320);rr(-136,-5.0,240,10.0);rr(-136,-81.0,225,10.0);
rr(-136,-156.4,223.5,9.0);rr(-136,79.6,236,9.0);rr(-92.4,-192,9.0,312);

// PASADA 2: TODO el asfalto continuo (cruce perfecto en TODAS las intersecciones de la isla)
for(const[gx,z0,len,,rdCol]of INT_V_ROADS){tg.fillStyle=rdCol;rr(gx-1.7,z0,3.4,len)}
for(const[gz,x0,len,,rdCol]of INT_H_ROADS){tg.fillStyle=rdCol;rr(x0,gz-1.6,len,3.2)}
// Carreteras periféricas
tg.fillStyle='#464d5c';rr(-136,-155,223.5,6.2); // Autopista Periférica Norte
tg.fillStyle='#505563';rr(-136,81,236,6.2); // Carretera Periférica Sur
tg.fillStyle='#5c6168';rr(-91,-192,6.2,312); // Carretera Rural Oeste
// 4 Avenidas principales
tg.fillStyle='#4b4f5c';rr(-3.4,-196,6.8,320);rr(72.6,-196,6.8,320);rr(-136,-3.4,240,6.8);rr(-136,-79.4,225,6.8);
// Asfalto diferenciado por distrito en avenidas principales
tg.fillStyle='#3f444e';rr(72.6,-38,6.8,162);rr(38,-3.4,66,6.8); // Industrial (asfalto pesado)
tg.fillStyle='#4c566a';rr(72.6,-196,6.8,158);rr(38,-79.4,51,6.8); // Costero (Costa Dorada + Bahía)
tg.fillStyle='#243042';rr(-3.4,-112,6.8,74);rr(-38,-79.4,76,6.8); // Distrito Central 2041 (obsidiana)
// Grano mineral del asfalto + huellas suaves de rodadura + bisel de bordillo en avenidas
tg.fillStyle=_patAsphalt;
rr(-3.4,-196,6.8,320);rr(72.6,-196,6.8,320);rr(-136,-3.4,240,6.8);rr(-136,-79.4,225,6.8);
rr(-136,-155,223.5,6.2);rr(-136,81,236,6.2);rr(-91,-192,6.2,312);
tg.fillStyle='rgba(15,23,42,.11)';
for(const lx of[-2.2,-1.1,1.1,2.2]){rr(lx-.18,-196,.36,320);rr(76+lx-.18,-196,.36,320)}
for(const lz of[-2.2,-1.1,1.1,2.2]){rr(-136,lz-.18,240,.36);rr(-136,-76+lz-.18,225,.36)}
// Bordillos con sombra y perfil claro separando acera y calzada
tg.fillStyle='rgba(15,23,42,.34)';
rr(-3.55,-196,.16,320);rr(3.39,-196,.16,320);rr(72.45,-196,.16,320);rr(79.39,-196,.16,320);
rr(-136,-3.55,240,.16);rr(-136,3.39,240,.16);rr(-136,-79.55,225,.16);rr(-136,-72.61,225,.16);
tg.fillStyle='rgba(255,255,255,.22)';
rr(-3.72,-196,.14,320);rr(3.57,-196,.14,320);rr(72.28,-196,.14,320);rr(79.57,-196,.14,320);
rr(-136,-3.72,240,.14);rr(-136,3.57,240,.14);rr(-136,-79.72,225,.14);rr(-136,-72.43,225,.14);
// Alcantarillas discretas en avenidas principales
for(let z=-108;z<=28;z+=24){if(Math.abs(z)<6||Math.abs(z+76)<6)continue;tg.fillStyle='#334155';tg.beginPath();tg.arc(X(1.6),Z(z),.34*PPU,0,7);tg.fill();tg.strokeStyle='rgba(148,163,184,.5)';tg.lineWidth=S_TEX;tg.stroke()}

// PASADA 3: Señalización vial, bordillos de identidad, líneas de carril y pasos peatonales en todos los distritos
// Bordillos LED cian en Distrito Central 2041
tg.fillStyle='#38bdf8';
rr(-3.55,-112,.16,74);rr(3.39,-112,.16,74);rr(-38,-79.55,76,.16);rr(-38,-72.61,76,.16);
for(let i=-110;i<-38;i+=4){if(Math.abs(i+76)>4.5)rr(-.08,i,.16,2.2)}
for(let i=-36;i<36;i+=4){if(Math.abs(i)>4.5)rr(i,-76.08,2.2,.16)}
// Detalle turquesa costero en Costa Dorada y franjas de precaución en Zona Industrial
tg.fillStyle='rgba(34,211,238,.55)';rr(72.42,-112,.16,74);rr(79.42,-112,.16,74);
tg.fillStyle='rgba(250,204,21,.55)';for(let z=-36;z<36;z+=4)if(Math.abs(z)>4.5)rr(79.45,z,.2,1.8);
// Líneas centrales amarillas en TODA la isla (avenidas principales + periféricas, saltando intersecciones)
const nearIcsZ=z=>Math.abs(z)<4.8||Math.abs(z+76)<4.8||Math.abs(z+152)<4.8||Math.abs(z-84)<4.8;
const nearIcsX=x=>Math.abs(x)<4.8||Math.abs(x-76)<4.8||Math.abs(x+88)<4.8;
tg.fillStyle='#ffd166';
for(let z=-192;z<120;z+=4){
  if(nearIcsZ(z))continue;
  if(z<-112||z>-38)rr(-.1,z,.2,2);
  rr(75.9,z,.2,2);
  if(z>-188&&z<116)rr(-88.0,z,.18,2);
}
for(let x=-134;x<100;x+=4){
  if(nearIcsX(x))continue;
  rr(x,-.1,2,.2);
  if(x<85&&(x<-38||x>38))rr(x,-76.1,2,.2);
  if(x<84)rr(x,-152.1,2.2,.2);
  rr(x,84.0,2,.2);
}
// Líneas centrales sutiles blancas en calles interiores de distritos
tg.fillStyle='rgba(241,245,249,.42)';
for(const[gx,z0,len]of INT_V_ROADS){for(let z=z0+2;z<z0+len-2;z+=5){if(!nearIcsZ(z))rr(gx-.06,z,.12,2.2)}}
for(const[gz,x0,len]of INT_H_ROADS){for(let x=x0+2;x<x0+len-2;x+=5){if(!nearIcsX(x))rr(x,gz-.06,2.2,.12)}}
const paintedCrosswalks=new Set();
function paintCrosswalk(ix,iz){
  const key=`${ix},${iz}`;
  if(paintedCrosswalks.has(key))return;
  paintedCrosswalks.add(key);
  const isCityCross=ix===0&&iz===-76;
  tg.fillStyle=isCityCross?'#7dd3fc':'#fff';
  for(let i=-2.7;i<=2.7;i+=.9){
    rr(ix+i,iz-4.1,.45,1.4);rr(ix+i,iz+2.7,.45,1.4);
    rr(ix-4.1,iz+i,1.4,.45);rr(ix+2.7,iz+i,1.4,.45);
  }
}
ICS.forEach(([ix,iz])=>paintCrosswalk(ix,iz));
[[0,-152],[76,-152],[0,84],[76,84],[-88,0],[-88,-76],[-88,-152],[-88,84]].forEach(([ix,iz])=>paintCrosswalk(ix,iz));
// Baches y reductores en Barrio Sur
tg.fillStyle='#2a2d36';[[-1.5,-12],[1.8,9],[-8,1.4],[12,-1.6],[-1.2,24],[20,1.5]].forEach(q=>{tg.beginPath();tg.ellipse(X(q[0]),Z(q[1]),10*S_TEX,6*S_TEX,0,0,7);tg.fill()});tg.fillStyle='#ffd166';[-14,14].forEach(z=>{for(let i=0;i<6;i++)rr(-3+i,z,.5,.6)});
// Bahías de parqueo señalizadas junto a locales
function paintPkToGround(pk){
  const w=pk.ax==='x'?pk.len:pk.wd,d=pk.ax==='x'?pk.wd:pk.len;
  tg.save();tg.translate(X(pk.x),Z(pk.z));tg.scale(PPU,PPU);
  tg.fillStyle='#334155';tg.fillRect(-w/2,-d/2,w,d);
  tg.lineWidth=.13;tg.strokeStyle='#f8fafc';tg.strokeRect(-w/2+.12,-d/2+.12,w-.24,d-.24);
  tg.fillStyle='#1264b4';tg.fillRect(-.95,-.95,1.9,1.9);
  tg.fillStyle='white';tg.font='bold 1.65px sans-serif';tg.textAlign='center';tg.textBaseline='middle';tg.fillText('P',0,.06);
  tg.restore();
}
// Flechas de sentido y señales de aproximación en la textura 2D.
for(const ix of [-88,0,76])for(const iz of [-152,-76,0,84]){
  for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    tg.save();tg.translate(X(ix),Z(iz));tg.rotate(angle);tg.scale(PPU,PPU);
    tg.fillStyle='#f8fafc';tg.fillRect(.25,4.55,2.9,.22);
    tg.beginPath();tg.moveTo(1.65,6);tg.lineTo(2.55,7.55);tg.lineTo(1.9,7.32);
    tg.lineTo(1.9,9);tg.lineTo(1.4,9);tg.lineTo(1.4,7.32);tg.lineTo(.75,7.55);tg.closePath();tg.fill();
    tg.translate(4.65,6.6);tg.rotate(-angle);
    if(ICS.some(q=>q[0]===ix&&q[1]===iz)){
      tg.fillStyle='#111827';tg.fillRect(-.62,-1.38,1.24,2.76);
      for(const [y,color] of [[-.86,'#ff5151'],[0,'#ffcb41'],[.86,'#36df95']]){
        tg.fillStyle=color;tg.beginPath();tg.arc(0,y,.35,0,Math.PI*2);tg.fill()
      }
    }else{
      tg.fillStyle='#ffcf40';tg.strokeStyle='#222';tg.lineWidth=.12;
      tg.rotate(Math.PI/4);tg.fillRect(-.8,-.8,1.6,1.6);tg.strokeRect(-.8,-.8,1.6,1.6);
      tg.rotate(-Math.PI/4);tg.fillStyle='#222';tg.fillRect(-.14,-.7,.28,1.4);tg.fillRect(-.65,-.14,1.3,.28);
    }
    tg.restore();
  }
}
// Pisos interiores y aceras de edificios
function paintBldToGround(b){if(b.int){const x0=b.x-b.w/2,z0=b.z-b.d/2,fl=b.int.fl;
if(fl==='tile'||fl==='check'||fl==='banca'||fl==='bath'||fl==='marble'){const c1={tile:'#f3e4c6',check:'#ecf8f0',banca:'#faf0d1',bath:'#c8eef9',marble:'#f1f5f9'}[fl],c2={tile:'#d9b689',check:'#a4d4b4',banca:'#e6cf8b',bath:'#8cd4ea',marble:'#cbd5e1'}[fl];tg.fillStyle=c1;rr(x0,z0,b.w,b.d);tg.fillStyle=c2;for(let ix=0;ix<b.w;ix+=.9)for(let iz=0;iz<b.d;iz+=.9)if(((ix/.9|0)+(iz/.9|0))%2===0)rr(x0+ix,z0+iz,Math.min(.9,b.w-ix),Math.min(.9,b.d-iz));if(fl==='bath'){tg.fillStyle='#3b6e80';tg.beginPath();tg.arc(X(b.x),Z(b.z+.4),5,0,7);tg.fill()}}
 else if(fl==='cement'){tg.fillStyle='#7c838d';rr(x0,z0,b.w,b.d);tg.fillStyle='rgba(25,25,30,.28)';tg.beginPath();tg.ellipse(X(b.x-.8),Z(b.z+.2),20,11,0,0,7);tg.fill();tg.fillStyle='#f4c430';const side=b.int.entrySide||'north';for(let ix=-1.4;ix<1.4;ix+=.5){if(side==='south')rr(b.x+ix,b.z-b.d/2+.05,.25,.35);else if(side==='east')rr(b.x+b.w/2-.4,b.z+ix,.35,.25);else if(side==='west')rr(b.x-b.w/2+.05,b.z+ix,.35,.25);else rr(b.x+ix,b.z+b.d/2-.4,.25,.35)}}
else if(fl==='wood'){tg.fillStyle='#b38052';rr(x0,z0,b.w,b.d);tg.fillStyle='rgba(70,40,15,.22)';for(let iz=0;iz<b.d;iz+=.55)rr(x0,z0+iz,b.w,.06);tg.fillStyle='#c94c4c';rr(b.x-1.6,b.z-.2,3.2,2);tg.fillStyle='#f2c94c';rr(b.x-1.3,b.z+.1,2.6,1.4)}
const side=b.int.entrySide||'north',dw=b.int.dw||1.8;tg.fillStyle='#e8d9b0';
const ent=b.wsdId&&typeof WSD!=='undefined'?WSD.entities[b.wsdId]:null;
if(ent&&ent.sitePlan&&ent.sitePlan.accessBounds){const a=ent.sitePlan.accessBounds;rr(a.x0,a.z0,a.x1-a.x0,a.z1-a.z0)}
else if(side==='north')rr(b.x-1,b.z+b.d/2,2,1.6);
else if(side==='south')rr(b.x-1,b.z-b.d/2-1.6,2,1.6);
else if(side==='east')rr(b.x+b.w/2,b.z-1,1.6,2);
else rr(b.x-b.w/2-1.6,b.z-1,1.6,2);
tg.fillStyle='#7f5539';
if(side==='north'||side==='south')rr(b.x-dw/2,side==='north'?b.z+b.d/2-.18:b.z-b.d/2-.22,dw,.4);
else rr(side==='east'?b.x+b.w/2-.18:b.x-b.w/2-.22,b.z-dw/2,.4,dw)}
else{tg.fillStyle='rgba(40,35,30,.32)';rr(b.x-b.w/2-.3,b.z-b.d/2,b.w+.6,b.d+.9);if(b.o){tg.fillStyle='#e8d9b0';rr(b.x-b.w/2,b.z+b.d/2,b.w,1.6)}}}
for(const b of B)paintBldToGround(b);
const baseGroundBuildings=new Set(B);
tg.lineWidth=4;['#ff006e','#3a86ff','#ffbe0b'].forEach((c,i)=>{tg.strokeStyle=c;tg.beginPath();tg.moveTo(X(-5+i*3),Z(-20));tg.bezierCurveTo(X(-3+i*3),Z(-22),X(-2+i*3),Z(-18),X(i*3),Z(-20));tg.stroke()});
ALY.forEach(a=>{tg.fillStyle='#5f594f';rr(a[0],a[1],a[2]-a[0],a[3]-a[1]);tg.fillStyle='rgba(20,20,30,.25)';rr(a[0]+.2,a[1],.4,a[3]-a[1]);for(let i=0;i<14;i++){tg.strokeStyle=['#ff006e','#3a86ff','#ffbe0b','#06d6a0'][i%4];tg.lineWidth=3;tg.beginPath();const gx=a[0]+Math.random()*(a[2]-a[0]),gz=a[1]+Math.random()*(a[3]-a[1]);tg.moveTo(X(gx),Z(gz));tg.lineTo(X(gx+(Math.random()-.5)*2),Z(gz+(Math.random()-.5)*2));tg.stroke()}});
for(let i=0;i<45;i++){tg.fillStyle='rgba(70,100,130,.32)';tg.beginPath();tg.ellipse(X(-34+Math.random()*68),Z(-34+Math.random()*68),(4+Math.random()*6)*S_TEX,(2.5+Math.random()*3.5)*S_TEX,0,0,7);tg.fill()}
for(let i=0;i<260;i++){tg.fillStyle=['rgba(230,57,70,.35)','rgba(255,255,255,.35)','rgba(42,157,143,.32)','rgba(255,209,102,.35)','rgba(34,34,34,.35)'][i%5];tg.fillRect(X(-34+Math.random()*68),Z(-34+Math.random()*68),1.4*S_TEX,1.4*S_TEX)}
const TG_BASE_IMAGE=tg.getImageData(0,0,TS,TS);let TD=new Uint32Array(TG_BASE_IMAGE.data.buffer),_groundTextureVersion=0;const SEA=0xffa37d2b,CITY=0xff756e6c;
let _gCx=NaN,_gCz=NaN,_gCh=NaN,_gW=0,_gH=0;
function rebakeGround(){TD=new Uint32Array(tg.getImageData(0,0,TS,TS).data.buffer);_groundDirty=true;_groundTextureVersion++}
window.ISLA_GROUND_TEXTURE_DATA=Object.freeze({
  canvas:tc,x0:WX0,z0:WZ0,width:WSIZE,height:WSIZE,pixelsPerUnit:PPU,
  get revision(){return _groundTextureVersion}
});
function restoreWorldGround(){tg.putImageData(TG_BASE_IMAGE,0,0);for(const b of B)if(!baseGroundBuildings.has(b))paintBldToGround(b);for(const pk of PK)paintPkToGround(pk);rebakeGround()}
const nc=document.createElement('canvas');nc.width=nc.height=64;{const g=nc.getContext('2d');for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#000':'#fff';g.fillRect(Math.random()*64,Math.random()*64,1,1)}}const grain=ctx.createPattern(nc,'repeat');
function ground(cx,cz0){
  const rows=SH-hy;
  const perf=typeof _perfProf!=='undefined'&&_perfProf?_perfProf:getPerfProfile();
  const eps=perf.groundDirtyEps||.006;
  if(!_groundDirty&&_gW===SW&&_gH===rows&&Math.abs(cx-_gCx)<eps&&Math.abs(cz0-_gCz)<eps&&Math.abs(CH-_gCh)<eps)return;
  _groundDirty=false;_gCx=cx;_gCz=cz0;_gCh=CH;_gW=SW;_gH=rows;
  const halfW=SW*.5,chF=CH*F,invF=1/F,ts=TS,ppu=PPU,wx0=WX0,wz0=WZ0,sea=SEA,city=CITY,td=TD,buf=u32;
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
const LK={},HC=['#1a1410','#4a2c17','#c9a227','#9b2c1a','#bdbdbd','#8338ec','#ff4d9d','#2ec4b6'],SKN=['#f1c27d','#e0ac69','#c68642','#8d5524','#5c3a1e','#ffdbac'],HS=['bald','short','short','afro','mohawk','bun','long','braids','cap','short'],BD=['none','none','stubble','full','goatee','mustache','long','none'],PNT=['#2b3a55','#1f2937','#4a3728','#3d5a80','#5c4742','#8d6e63'],SHOE=['#f8fafc','#1e293b','#e63946','#f4a261','#457b9d'];
const LO={
0:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#c68642',pe:1,ot:'apron',ac:'hoops',pt:'#4a3728',sh:'#222'},
1:{hs:'cap',hc:'#1a1410',bd:'mustache',sk:'#e0ac69',pe:0,cc:'#457b9d',ot:'overalls',pt:'#1d3557',sh:'#3b2f2f'},
2:{hs:'mohawk',hc:'#8338ec',bd:'goatee',sk:'#8d5524',pe:2,ot:'chain',ac:'shades',pt:'#18181b',sh:'#f8fafc'},
3:{hs:'afro',hc:'#4a2c17',bd:'stubble',sk:'#5c3a1e',pe:1,ot:'vest',pt:'#5c4742',sh:'#f4a261'},
4:{hs:'long',hc:'#1a1410',bd:'none',sk:'#c68642',pe:1,ot:'dress',ac:'hoops',pt:'#7f1d1d',sh:'#f8fafc'},
9:{hs:'short',hc:'#4a2c17',bd:'stubble',sk:'#e0ac69',pe:0,ot:'hoodie',pt:'#2b3a55',sh:'#f8fafc'},
20:{hs:'bald',hc:'#bdbdbd',bd:'full',sk:'#c68642',pe:2,ac:'glasses',pt:'#4a3728',sh:'#333'},
22:{hs:'braids',hc:'#1a1410',bd:'none',sk:'#8d5524',pe:1,ot:'dress',ac:'hoops',pt:'#6d28d9',sh:'#f8fafc'},
23:{hs:'cap',hc:'#bdbdbd',bd:'long',sk:'#e0ac69',pe:1,cc:'#8338ec',ot:'vest',pt:'#374151',sh:'#222'},
24:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#c68642',pe:1,ot:'apron',pt:'#78350f',sh:'#333'},
26:{hs:'short',hc:'#ff4d9d',bd:'none',sk:'#ffdbac',pe:1,ot:'hoodie',pt:'#1e3a8a',sh:'#e63946'},
27:{hs:'long',hc:'#9b2c1a',bd:'none',sk:'#e0ac69',pe:1,ot:'dress',ac:'hoops',pt:'#991b1b',sh:'#ffd166'},
29:{hs:'bald',hc:'#1a1410',bd:'stubble',sk:'#5c3a1e',pe:0,ot:'chain',pt:'#111827',sh:'#e63946'},
30:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#ffdbac',pe:1,ot:'dress',ac:'glasses',pt:'#312e81',sh:'#333'},
32:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#c68642',pe:2,ot:'apron',ac:'glasses',pt:'#5c4742',sh:'#222'},
33:{hs:'cap',hc:'#1a1410',bd:'stubble',sk:'#e0ac69',pe:1,cc:'#f77f00',ot:'apron',pt:'#1f2937',sh:'#f8fafc'},
34:{hs:'bald',hc:'#bdbdbd',bd:'mustache',sk:'#8d5524',pe:1,ot:'vest',pt:'#374151',sh:'#333'},
35:{hs:'long',hc:'#4a2c17',bd:'none',sk:'#f1c27d',pe:0,ot:'suit',ac:'glasses',pt:'#0f172a',sh:'#111'},
36:{hs:'short',hc:'#1a1410',bd:'none',sk:'#c68642',pe:0,ot:'suit',pt:'#1e293b',sh:'#111'},
37:{hs:'bun',hc:'#4a2c17',bd:'goatee',sk:'#e0ac69',pe:1,ot:'apron',pt:'#18181b',sh:'#f8fafc'},
38:{hs:'cap',hc:'#1a1410',bd:'full',sk:'#8d5524',pe:2,cc:'#f59e0b',ot:'hivis',pt:'#1f2937',sh:'#3b2f2f'},
39:{hs:'bun',hc:'#4a2c17',bd:'none',sk:'#c68642',pe:1,ot:'apron',ac:'hoops',pt:'#4a3728',sh:'#222'},
40:{hs:'short',hc:'#1a1410',bd:'stubble',sk:'#8d5524',pe:1,ot:'hawaii',ac:'shades',pt:'#d4a373',sh:'#f8fafc'},
45:{hs:'long',hc:'#1a1410',bd:'none',sk:'#e0ac69',pe:1,ot:'press',ac:'glasses',pt:'#1e293b',sh:'#f8fafc'},
46:{hs:'short',hc:'#bdbdbd',bd:'mustache',sk:'#f1c27d',pe:2,ot:'suit',ac:'shades',pt:'#0f172a',sh:'#111'},
47:{hs:'cap',hc:'#4a2c17',bd:'full',sk:'#8d5524',pe:1,cc:'#dc2626',ot:'hivis',pt:'#1f2937',sh:'#3b2f2f'},
48:{hs:'bald',hc:'#bdbdbd',bd:'long',sk:'#c68642',pe:2,ot:'captain',pt:'#1e293b',sh:'#111'},
49:{hs:'bun',hc:'#4a2c17',bd:'none',sk:'#e0ac69',pe:1,ot:'dress',ac:'hoops',pt:'#881337',sh:'#f8fafc'},
50:{hs:'short',hc:'#c9a227',bd:'none',sk:'#ffdbac',pe:1,ot:'hawaii',ac:'shades',pt:'#d4a373',sh:'#06b6d4'},
200:{hs:'cap',hc:'#1a1410',bd:'mustache',sk:'#c68642',pe:2,cc:'#1d3557',ot:'police',ac:'shades',pt:'#0f172a',sh:'#111'},
210:{hs:'afro',hc:'#9b2c1a',bd:'goatee',sk:'#8d5524',pe:1,ot:'vest',pt:'#3d5a80',sh:'#e63946'},
211:{hs:'cap',hc:'#1a1410',bd:'stubble',sk:'#c68642',pe:0,cc:'#f59e0b',ot:'hivis',pt:'#1f2937',sh:'#222'},
212:{hs:'cap',hc:'#4a2c17',bd:'mustache',sk:'#e0ac69',pe:2,cc:'#f59e0b',ot:'hivis',pt:'#1f2937',sh:'#222'},
215:{hs:'cap',hc:'#1a1410',bd:'stubble',sk:'#c68642',pe:2,cc:'#1e3a8a',ot:'police',ac:'shades',pt:'#0f172a',sh:'#111'},
216:{hs:'cap',hc:'#4a2c17',bd:'none',sk:'#8d5524',pe:2,cc:'#1e3a8a',ot:'police',pt:'#0f172a',sh:'#111'},
217:{hs:'short',hc:'#1a1410',bd:'none',sk:'#e0ac69',pe:1,ot:'doctor',pt:'#0f172a',sh:'#f8fafc'},
218:{hs:'bun',hc:'#4a2c17',bd:'none',sk:'#c68642',pe:1,ot:'doctor',pt:'#0f172a',sh:'#f8fafc'},
321:{hs:'cap',hc:'#1a1410',bd:'mustache',sk:'#c68642',pe:1,cc:'#dc2626',ot:'overalls',pt:'#1e293b',sh:'#222'},
322:{hs:'cap',hc:'#4a2c17',bd:'stubble',sk:'#e0ac69',pe:1,cc:'#0284c7',ot:'vest',pt:'#1e293b',sh:'#f8fafc'},
323:{hs:'short',hc:'#1a1410',bd:'none',sk:'#e0ac69',pe:2,ot:'suit',ac:'glasses',pt:'#0f172a',sh:'#111'},
324:{hs:'cap',hc:'#1a1410',bd:'stubble',sk:'#8d5524',pe:2,cc:'#0f172a',ot:'police',ac:'shades',pt:'#0f172a',sh:'#111'},
325:{hs:'bun',hc:'#4a2c17',bd:'none',sk:'#f1c27d',pe:0,ot:'suit',ac:'shades',pt:'#1e293b',sh:'#111'},
326:{hs:'cap',hc:'#1a1410',bd:'none',sk:'#c68642',pe:1,cc:'#0284c7',ot:'vest',pt:'#334155',sh:'#f8fafc'},
327:{hs:'braids',hc:'#1a1410',bd:'none',sk:'#8d5524',pe:2,ot:'hoodie',ac:'hoops',pt:'#1f2937',sh:'#e63946'},
328:{hs:'cap',hc:'#1a1410',bd:'full',sk:'#8d5524',pe:1,cc:'#f59e0b',ot:'hivis',pt:'#1f2937',sh:'#3b2f2f'},
329:{hs:'cap',hc:'#4a2c17',bd:'stubble',sk:'#c68642',pe:0,cc:'#eab308',ot:'hivis',pt:'#1f2937',sh:'#3b2f2f'},
330:{hs:'cap',hc:'#bdbdbd',bd:'mustache',sk:'#e0ac69',pe:1,cc:'#78716c',ot:'vest',pt:'#3d5a80',sh:'#222'},
331:{hs:'bald',hc:'#1a1410',bd:'goatee',sk:'#5c3a1e',pe:0,ot:'overalls',pt:'#1d3557',sh:'#222'},
332:{hs:'short',hc:'#bdbdbd',bd:'mustache',sk:'#f1c27d',pe:2,ot:'suit',ac:'shades',pt:'#1e293b',sh:'#111'},
333:{hs:'long',hc:'#c9a227',bd:'none',sk:'#ffdbac',pe:1,ot:'dress',ac:'shades',pt:'#f43f5e',sh:'#f8fafc'},
334:{hs:'short',hc:'#c9a227',bd:'stubble',sk:'#ffdbac',pe:1,ot:'hawaii',ac:'shades',pt:'#d4a373',sh:'#06b6d4'},
335:{hs:'afro',hc:'#1a1410',bd:'none',sk:'#8d5524',pe:1,ot:'hawaii',pt:'#4a3728',sh:'#f8fafc'},
336:{hs:'short',hc:'#1a1410',bd:'none',sk:'#c68642',pe:0,ot:'apron',pt:'#1e293b',sh:'#111'},
337:{hs:'mohawk',hc:'#ff4d9d',bd:'goatee',sk:'#8d5524',pe:1,ot:'chain',ac:'shades',pt:'#18181b',sh:'#ffd166'},
338:{hs:'cap',hc:'#bdbdbd',bd:'mustache',sk:'#c68642',pe:2,cc:'#1e3a8a',ot:'police',ac:'shades',pt:'#0f172a',sh:'#111'},
339:{hs:'bun',hc:'#1a1410',bd:'none',sk:'#f1c27d',pe:0,ot:'doctor',ac:'glasses',pt:'#0f172a',sh:'#f8fafc'},
340:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#8d5524',pe:1,ot:'apron',ac:'glasses',pt:'#065f46',sh:'#222'},
341:{hs:'short',hc:'#1a1410',bd:'goatee',sk:'#c68642',pe:2,ot:'chain',ac:'shades',pt:'#18181b',sh:'#ffd166'},
342:{hs:'bun',hc:'#9b2c1a',bd:'none',sk:'#f1c27d',pe:1,ot:'suit',ac:'hoops',pt:'#111827',sh:'#f43f5e'},
343:{hs:'cap',hc:'#4a2c17',bd:'mustache',sk:'#e0ac69',pe:1,cc:'#0284c7',ot:'hivis',ac:'glasses',pt:'#1e293b',sh:'#222'},
344:{hs:'bun',hc:'#4a2c17',bd:'none',sk:'#e0ac69',pe:1,ot:'suit',ac:'glasses',pt:'#312e81',sh:'#111'},
345:{hs:'bun',hc:'#1a1410',bd:'none',sk:'#c68642',pe:1,ot:'suit',ac:'glasses',pt:'#451a03',sh:'#111'},
346:{hs:'cap',hc:'#1a1410',bd:'goatee',sk:'#8d5524',pe:1,cc:'#ea580c',ot:'apron',pt:'#1f2937',sh:'#f8fafc'},
347:{hs:'bun',hc:'#bdbdbd',bd:'none',sk:'#c68642',pe:1,ot:'dress',ac:'hoops',pt:'#0369a1',sh:'#222'},
348:{hs:'afro',hc:'#1a1410',bd:'none',sk:'#8d5524',pe:0,ot:'hoodie',pt:'#111827',sh:'#f97316'},
349:{hs:'braids',hc:'#1a1410',bd:'none',sk:'#8d5524',pe:2,ot:'hoodie',ac:'hoops',pt:'#881337',sh:'#f8fafc'},
350:{hs:'cap',hc:'#bdbdbd',bd:'mustache',sk:'#c68642',pe:2,cc:'#78350f',ot:'vest',pt:'#4a3728',sh:'#222'},
351:{hs:'cap',hc:'#1a1410',bd:'stubble',sk:'#8d5524',pe:1,cc:'#1e293b',ot:'hivis',pt:'#0f172a',sh:'#111'},
352:{hs:'long',hc:'#c9a227',bd:'none',sk:'#e0ac69',pe:0,ot:'hawaii',ac:'shades',pt:'#ef4444',sh:'#f8fafc'},
366:{hs:'short',hc:'#bdbdbd',bd:'mustache',sk:'#f1c27d',pe:2,ot:'suit',ac:'shades',pt:'#0f172a',sh:'#111'},
367:{hs:'bald',hc:'#1a1410',bd:'goatee',sk:'#e0ac69',pe:2,ot:'suit',ac:'glasses',pt:'#334155',sh:'#111'},
360:{hs:'short',hc:'#4a2c17',bd:'stubble',sk:'#e0ac69',pe:1,ot:'hoodie',ac:'glasses',pt:'#334155',sh:'#f8fafc'},
361:{hs:'short',hc:'#bdbdbd',bd:'mustache',sk:'#f1c27d',pe:2,ot:'suit',ac:'glasses',pt:'#0f172a',sh:'#111'},
362:{hs:'short',hc:'#1a1410',bd:'none',sk:'#c68642',pe:0,ot:'apron',pt:'#1e293b',sh:'#111'},
363:{hs:'short',hc:'#c9a227',bd:'goatee',sk:'#ffdbac',pe:1,ot:'hawaii',ac:'shades',pt:'#d4a373',sh:'#f8fafc'},
364:{hs:'bald',hc:'#1a1410',bd:'goatee',sk:'#8d5524',pe:1,ot:'hoodie',pt:'#ea580c',sh:'#222'},
365:{hs:'short',hc:'#4a2c17',bd:'stubble',sk:'#e0ac69',pe:1,ot:'doctor',pt:'#1e293b',sh:'#f8fafc'}};
function look(k){if(LK[k])return LK[k];if(k===9&&LO[9])return LK[9]=LO[9];const ent=(typeof AM!=='undefined'&&AM.find(a=>a.k===k))||(typeof NP!=='undefined'&&NP.find(n=>n.k===k));if(typeof NPC_COH!=='undefined')return LK[k]=NPC_COH.resolveNpcLook(k,ent?ent.n:'',LO[k]);const r=n=>{const v=Math.sin(k*91.7+n*37.3)*10000;return v-Math.floor(v)};return LK[k]=LO[k]||{hs:HS[r(1)*HS.length|0],hc:HC[r(2)*HC.length|0],bd:BD[r(3)*BD.length|0],sk:SKN[r(4)*SKN.length|0],pe:r(5)*3|0,pt:PNT[r(6)*PNT.length|0],sh:SHOE[r(7)*SHOE.length|0]}}
const baseCharacterLook=look;
look=function(k){const base=baseCharacterLook(k),appearance=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.characters&&window.ISLA_MODEL_DATA.characters[String(k)];return appearance&&appearance.look?Object.assign({},base,appearance.look):base}
function drawAfro(u,hc,hy2,R,hb,isBack,scale,sideDir){
  const sc=scale||1,sxOff=(sideDir||0)*-.13*u;
  const puffs=[[-.56,-.22,.34],[-.46,-.54,.36],[-.16,-.72,.38],[.16,-.72,.38],[.46,-.54,.36],[.56,-.22,.34],[0,-.48,.48]];
  if(isBack)puffs.push([-.46,.1,.30],[.46,.1,.30],[-.22,.22,.28],[.22,.22,.28],[0,.14,.40]);
  ctx.fillStyle=hc;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);
  // Contorno exterior rizado del afro
  puffs.forEach(([px,py,pr])=>{ctx.beginPath();ctx.arc(sxOff+px*u*sc,hy2+py*u*sc+hb,pr*u*sc,0,7);ctx.fill();ctx.stroke()});
  // Relleno interior sólido sin líneas cruzadas (en espalda cubre completamente el cráneo)
  if(isBack){
    ctx.beginPath();ctx.arc(sxOff,hy2-.06*u+hb,R*1.08*Math.max(1,sc*.95),0,7);ctx.fill();
  }
  puffs.forEach(([px,py,pr])=>{ctx.beginPath();ctx.arc(sxOff+px*u*sc,hy2+py*u*sc+hb,pr*u*sc*.92,0,7);ctx.fill()});
  // Textura y brillos suaves en los rizos superiores
  ctx.fillStyle='rgba(255,255,255,.13)';
  [[-.24,-.68,.16],[.08,-.72,.18],[.34,-.56,.13]].forEach(([px,py,pr])=>{ctx.beginPath();ctx.arc(sxOff+px*u*sc,hy2+py*u*sc+hb,pr*u*sc,0,7);ctx.fill()});
  if(isBack){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(sxOff,hy2-.02*u+hb,R*1.02*Math.max(1,sc*.92),.15*Math.PI,.85*Math.PI);ctx.fill()}
}
const BACK_FLOWING_HAIRS=new Set(['long','long_wavy','curly_long','curly_med','bob','twintails','mullet']);
function drawLongHairBehind(u,L,k,sp,hr,sideDir){
  const hy2=-1.82*u,hb=Math.sin(tm*11+k)*.025*u,hs=L.hs,sxOff=(sideDir||0)*-.18*u;
  ctx.save();ctx.translate(0,hy2);if(hr)ctx.rotate(hr);ctx.translate(0,-hy2+(sp?Math.sin(tm*13)*.028*u:0));
  ctx.fillStyle=L.hc;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);
  if(hs==='bob'){
    ctx.beginPath();ctx.roundRect?ctx.roundRect(sxOff-.58*u,hy2-.16*u,1.16*u,.78*u+hb,.22*u):ctx.rect(sxOff-.58*u,hy2-.16*u,1.16*u,.78*u+hb);ctx.fill();ctx.stroke();
  }else if(hs==='mullet'){
    ctx.beginPath();ctx.roundRect?ctx.roundRect(sxOff-.38*u,hy2+.05*u,.76*u,.92*u+hb,.16*u):ctx.rect(sxOff-.38*u,hy2+.05*u,.76*u,.92*u+hb);ctx.fill();ctx.stroke();
  }else if(hs==='curly_med'||hs==='curly_long'){
    const rows=hs==='curly_long'?4:2,cols=[-0.44,-0.16,0.16,0.44];
    for(let r=0;r<rows;r++)for(const cx of cols){
      ctx.beginPath();ctx.arc(sxOff+cx*u,hy2+(.18+r*.32)*u+hb,.23*u,0,7);ctx.fill();ctx.stroke();
    }
    for(let r=0;r<rows;r++)for(const cx of cols){
      ctx.beginPath();ctx.arc(sxOff+cx*u,hy2+(.18+r*.32)*u+hb,.19*u,0,7);ctx.fill();
    }
  }else if(hs==='twintails'){
    for(const sx of[-1,1]){
      ctx.beginPath();ctx.ellipse(sxOff+sx*.64*u,hy2+.48*u+hb,.19*u,.58*u,sx*-.14,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='#f472b6';ctx.fillRect(sxOff+sx*.54*u-.06*u,hy2-.04*u,.12*u,.09*u);ctx.fillStyle=L.hc;
    }
  }else if(hs==='long_wavy'){
    ctx.beginPath();
    ctx.moveTo(sxOff-.58*u,hy2-.14*u);
    ctx.quadraticCurveTo(sxOff-.70*u,hy2+.42*u,sxOff-.54*u,hy2+.86*u);
    ctx.quadraticCurveTo(sxOff-.66*u,hy2+1.22*u,sxOff-.44*u,hy2+1.46*u+hb);
    ctx.lineTo(sxOff+.44*u,hy2+1.46*u+hb);
    ctx.quadraticCurveTo(sxOff+.66*u,hy2+1.22*u,sxOff+.54*u,hy2+.86*u);
    ctx.quadraticCurveTo(sxOff+.70*u,hy2+.42*u,sxOff+.58*u,hy2-.14*u);
    ctx.closePath();ctx.fill();ctx.stroke();
  }else{
    ctx.beginPath();ctx.roundRect?ctx.roundRect(sxOff-.58*u,hy2-.18*u,1.16*u,1.6*u+hb,.18*u):ctx.rect(sxOff-.58*u,hy2-.18*u,1.16*u,1.6*u+hb);ctx.fill();ctx.stroke();
  }
  ctx.restore();
}
function headBack(u,L,hy2,R,hb){
  const hc=L.hc,hs=L.hs;
  // 1) Orejas y base del cráneo siempre primero
  ctx.fillStyle=L.sk;
  for(const sx of[-1,1]){ctx.beginPath();ctx.arc(sx*R,hy2,.12*u,0,7);ctx.fill();ctx.stroke()}
  ctx.beginPath();ctx.arc(0,hy2,R,0,7);ctx.fill();ctx.stroke();
  // 2) Cabello POR ENCIMA del cráneo según estilo (nunca deja calva la espalda salvo rapado)
  if(hs==='bald'){
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-.18*u,hy2-.35*u,.14*u,.08*u,-.3,0,7);ctx.fill();
  }else if(hs==='afro'||hs==='afro_short'||hs==='afro_big'){
    drawAfro(u,hc,hy2,R,hb,true,hs==='afro_big'?1.18:hs==='afro_short'?.84:1,0);
  }else if(hs==='afro_puff'){
    ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,hy2,R*1.04,0,7);ctx.fill();ctx.stroke();
    for(const sx of[-1,1]){
      const px=sx*.48*u,py=hy2-.56*u+hb;
      ctx.fillStyle=hc;ctx.beginPath();ctx.arc(px,py,.30*u,0,7);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.arc(px-.06*u,py-.08*u,.10*u,0,7);ctx.fill();
      ctx.fillStyle='#facc15';ctx.fillRect(sx*.36*u-.06*u,hy2-.35*u+hb,.12*u,.07*u);
    }
  }else if(hs==='fade'||hs==='undercut'){
    ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,hy2,R*1.04,Math.PI*.92,Math.PI*2.08);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(0,0,0,.16)';ctx.beginPath();ctx.arc(0,hy2,R*.99,.05*Math.PI,.95*Math.PI);ctx.fill();
  }else if(hs==='buzz_coily'){
    ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,hy2,R*1.03,Math.PI*.84,Math.PI*2.16);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.arc(0,hy2,R*1.01,.16*Math.PI,.84*Math.PI);ctx.fill();
  }else if(hs==='mohawk'){
    ctx.fillStyle=hc;ctx.fillRect(-.14*u,hy2-R*1.02,.28*u,R*1.75);ctx.strokeRect(-.14*u,hy2-R*1.02,.28*u,R*1.75);
    for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*.15*u-.1*u,hy2-R*.9);ctx.lineTo(i*.15*u,hy2-R-.44*u-(i===0?.12*u:0)+hb);ctx.lineTo(i*.15*u+.1*u,hy2-R*.9);ctx.closePath();ctx.fill();ctx.stroke()}
  }else{
    ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,hy2,R*1.04,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.arc(-R*.25,hy2-R*.35,R*.32,0,7);ctx.fill();
  }
  if(hs==='curly'||hs==='curly_med'||hs==='curly_long'){
    ctx.fillStyle=hc;
    for(const[px,py,pr]of[[-.48,-.36,.22],[-.24,-.56,.24],[.02,-.62,.24],[.28,-.54,.24],[.48,-.34,.22],[-.50,.04,.21],[.50,.04,.21]]){
      ctx.beginPath();ctx.arc(px*u,hy2+py*u+hb,pr*u,0,7);ctx.fill();ctx.stroke();
    }
  }
  if(hs==='dreads'||hs==='twists'){
    const n=hs==='twists'?4:3,len=hs==='twists'?.78:.98;
    for(let i=-n;i<=n;i++){
      const dx=i*(hs==='twists'?.13:.16)*u;
      ctx.fillStyle=hc;ctx.fillRect(dx-.06*u,hy2-.1*u,.12*u,len*u+Math.abs(i)*.04*u+hb);
      ctx.strokeRect(dx-.06*u,hy2-.1*u,.12*u,len*u+Math.abs(i)*.04*u+hb);
      if(hs==='dreads'&&i%2===0){ctx.fillStyle='#ffd166';ctx.fillRect(dx-.06*u,hy2+.64*u+hb,.12*u,.09*u)}
    }
  }
  if(hs==='cornrows'){
    ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=Math.max(1,u*.035);
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*.17*u,hy2-R*.88);ctx.lineTo(i*.17*u,hy2+R*.78);ctx.stroke()}
    ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);
  }
  if(hs==='bun'){ctx.fillStyle=hc;ctx.beginPath();ctx.arc(0,hy2-R*.82+hb,.26*u,0,7);ctx.fill();ctx.stroke()}
  if(hs==='ponytail'){
    ctx.fillStyle='#f472b6';ctx.fillRect(-.1*u,hy2-.14*u,.2*u,.09*u);
    ctx.fillStyle=hc;ctx.beginPath();ctx.ellipse(0,hy2+.34*u+hb,.22*u,.48*u,0,0,7);ctx.fill();ctx.stroke();
  }
  if(hs==='braids')for(const sx of[-1,1]){ctx.fillStyle=hc;ctx.fillRect(sx*.22*u-.08*u,hy2,.16*u,.98*u+hb);ctx.strokeRect(sx*.22*u-.08*u,hy2,.16*u,.98*u+hb);ctx.fillStyle='#ffbe0b';ctx.fillRect(sx*.22*u-.08*u,hy2+.86*u+hb,.16*u,.12*u)}
  if(hs==='med'){ctx.fillStyle=hc;ctx.fillRect(-.54*u,hy2+.04*u,1.08*u,.46*u+hb);ctx.strokeRect(-.54*u,hy2+.04*u,1.08*u,.46*u+hb)}
  if(hs==='cap'){ctx.fillStyle=L.cc||'#e63946';ctx.beginPath();ctx.arc(0,hy2,R*1.08,Math.PI,2*Math.PI);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#1e293b';ctx.fillRect(-.16*u,hy2-.03*u,.32*u,.08*u)}
  if(L.ac==='bandana'||L.ac==='headband'){ctx.fillStyle=L.ac==='bandana'?'#dc2626':'#facc15';ctx.fillRect(-.5*u,hy2-.28*u,u,.13*u);ctx.strokeRect(-.5*u,hy2-.28*u,u,.13*u)}
}
function drawHead(u,k,fx,sp,bk,an,hr,side,quarter=false){const L=look(k),hy2=-1.82*u,R=.55*u,ex=fx*.11*u,ey=hy2-.07*u,hb=Math.sin(tm*11+k)*.025*u,sideDir=side?(fx>=0?1:-1):0;
ctx.save();ctx.translate(0,hy2);if(hr)ctx.rotate(hr);ctx.translate(0,-hy2+(sp?Math.sin(tm*13)*.028*u:0));
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);ctx.fillStyle=L.hc;
if(bk){
  headBack(u,L,hy2,R,hb);
  if(quarter){
    ctx.fillStyle=L.sk;
    ctx.beginPath();ctx.ellipse(fx*.38*u,hy2+.055*u,.115*u,.145*u,fx*.24,0,7);
    ctx.fill();ctx.stroke();
  }
  ctx.restore();return
}
if(L.hs==='afro'||L.hs==='afro_short'||L.hs==='afro_big')drawAfro(u,L.hc,hy2,R,hb,false,L.hs==='afro_big'?1.18:L.hs==='afro_short'?.84:1,sideDir);
if(L.hs==='afro_puff'){
  for(const sx of[-1,1]){
    const px=sideDir?-sideDir*.32*u+sx*.18*u:sx*.52*u,py=hy2-.56*u+hb;
    ctx.fillStyle=L.hc;ctx.beginPath();ctx.arc(px,py,.29*u,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.arc(px-.06*u,py-.08*u,.09*u,0,7);ctx.fill();
  }
}
if(L.hs==='med'){ctx.fillRect(-.58*u-sideDir*.1*u,hy2-.18*u,1.16*u,.62*u+hb);ctx.strokeRect(-.58*u-sideDir*.1*u,hy2-.18*u,1.16*u,.62*u+hb)}
if(L.hs==='dreads'||L.hs==='twists'){const n=L.hs==='twists'?4:3,len=L.hs==='twists'?.76:.96;for(let i=-n;i<=n;i++){const dx=i*(L.hs==='twists'?.13:.17)*u-sideDir*.1*u;ctx.fillStyle=L.hc;ctx.fillRect(dx-.06*u,hy2-.14*u,.12*u,len*u+Math.abs(i)*.05*u+hb);ctx.strokeRect(dx-.06*u,hy2-.14*u,.12*u,len*u+Math.abs(i)*.05*u+hb);if(L.hs==='dreads'&&i%2===0){ctx.fillStyle='#ffd166';ctx.fillRect(dx-.06*u,hy2+.68*u+hb,.12*u,.09*u)}}}
if(L.hs==='ponytail'){const pDir=sideDir|| (fx>=0?1:-1);ctx.fillStyle=L.hc;ctx.beginPath();ctx.ellipse(-pDir*.52*u,hy2+.18*u+hb,.19*u,.44*u,pDir*.28,0,7);ctx.fill();ctx.stroke()}
if(L.hs==='braids')for(const sx of[-1,1]){const bx=sideDir?-sideDir*.38*u+sx*.14*u:sx*.52*u;ctx.fillStyle=L.hc;ctx.fillRect(bx-.07*u,hy2,.15*u,.98*u+hb);ctx.strokeRect(bx-.07*u,hy2,.15*u,.98*u+hb);ctx.fillStyle='#ffbe0b';ctx.fillRect(bx-.07*u,hy2+.86*u+hb,.15*u,.11*u)}
// En perfil, cubrir la nuca con cabello para estilos no rapados
if(sideDir&&L.hs!=='bald'&&L.hs!=='fade'&&L.hs!=='undercut'&&L.hs!=='mohawk'){
  ctx.fillStyle=L.hc;ctx.beginPath();ctx.arc(-sideDir*.14*u,hy2-.02*u,R*.96,0,7);ctx.fill();ctx.stroke();
}
// Orejas + aretes
ctx.fillStyle=L.sk;for(const sx of[-1,1]){ctx.beginPath();ctx.arc(sx*R*.96,hy2+.04*u,.13*u,0,7);ctx.fill();ctx.stroke();if(L.ac==='hoops'){ctx.strokeStyle='#ffd166';ctx.lineWidth=Math.max(1,u*.055);ctx.beginPath();ctx.arc(sx*R*1.04,hy2+.18*u,.1*u,0,7);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07)}else if(L.ac==='studs'){ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(sx*R*1.04,hy2+.12*u,.045*u,0,7);ctx.fill();ctx.fillStyle=L.sk}}
// Cabeza con volumen cel-shaded
ctx.fillStyle=L.sk;ctx.beginPath();ctx.arc(0,hy2,R,0,7);ctx.fill();
ctx.fillStyle='rgba(0,0,0,.11)';ctx.beginPath();ctx.arc(0,hy2,R,.18*Math.PI,.85*Math.PI);ctx.fill();
ctx.fillStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.ellipse(-R*.3,hy2-R*.35,R*.24,R*.14,-.4,0,7);ctx.fill();
ctx.beginPath();ctx.arc(0,hy2,R,0,7);ctx.stroke();
// Rubor sutil en mejillas
ctx.fillStyle='rgba(235,95,90,.22)';for(const sx of[-1,1]){ctx.beginPath();ctx.ellipse(sx*.27*u+ex*.6,hy2+.14*u,.1*u,.06*u,0,0,7);ctx.fill()}
// Barba
if(L.bd!=='none'){ctx.fillStyle=L.hc;ctx.globalAlpha=L.bd==='stubble'?.36:1;
if(L.bd==='stubble'||L.bd==='full'||L.bd==='mid'||L.bd==='long'||L.bd==='full_long'){ctx.beginPath();ctx.moveTo(R*.98,hy2+.1*u);ctx.arc(0,hy2,R*.98,.04*Math.PI,.96*Math.PI);ctx.lineTo(-R*.98,hy2+.1*u);ctx.quadraticCurveTo(0,hy2+.28*u,R*.98,hy2+.1*u);ctx.closePath();ctx.fill()}
if(L.bd==='mid'){ctx.beginPath();ctx.ellipse(0,hy2+.44*u,.36*u,.24*u,0,0,7);ctx.fill();ctx.stroke()}
if(L.bd==='long'||L.bd==='full_long'){const bh=L.bd==='full_long'?.56:.44;ctx.beginPath();ctx.ellipse(0,hy2+.64*u,.34*u,bh*u,0,0,7);ctx.fill();ctx.stroke()}
if(L.bd==='goatee'){ctx.beginPath();ctx.ellipse(0,hy2+.42*u,.18*u,.14*u,0,0,7);ctx.fill()}
if(L.bd==='mustache'||L.bd==='goatee'||L.bd==='mid'||L.bd==='full_long')for(const sx of[-1,1]){ctx.beginPath();ctx.ellipse(sx*.13*u+ex*.3,hy2+.2*u,.15*u,.055*u,sx*.28,0,7);ctx.fill()}
ctx.globalAlpha=1}
// Cabello / gorra
ctx.fillStyle=L.hc;const top=()=>{ctx.beginPath();ctx.arc(0,hy2,R*1.05,1.08*Math.PI,1.92*Math.PI);ctx.closePath();ctx.fill();ctx.stroke()};
if(['short','bun','braids','long','long_wavy','med','bob','dreads','twists','ponytail','twintails','waves','pixie','sideswept','mullet','afro_puff','cornrows'].includes(L.hs))top();
if(L.hs==='waves'){ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=Math.max(1,u*.035);for(const yy of[-.42,-.31]){ctx.beginPath();ctx.moveTo(-.34*u,hy2+yy*u);ctx.quadraticCurveTo(0,hy2+(yy-.13)*u,.34*u,hy2+yy*u);ctx.stroke()}ctx.strokeStyle=OL}
if(L.hs==='cornrows'){ctx.strokeStyle='rgba(255,255,255,.26)';ctx.lineWidth=Math.max(1,u*.035);for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(i*.16*u,hy2-R*.98);ctx.lineTo(i*.16*u,hy2-.22*u);ctx.stroke()}ctx.strokeStyle=OL}
if(L.hs==='pixie'){ctx.fillStyle=L.hc;ctx.beginPath();ctx.moveTo(-.5*u,hy2-.31*u);ctx.lineTo(-.58*u,hy2-.04*u);ctx.lineTo(-.25*u,hy2-.18*u);ctx.closePath();ctx.fill();ctx.stroke()}
if(L.hs==='sideswept'||L.hs==='bob'){ctx.fillStyle=L.hc;ctx.beginPath();ctx.moveTo(-.5*u,hy2-.42*u);ctx.quadraticCurveTo(.25*u,hy2-.55*u,.48*u,hy2-.29*u);ctx.quadraticCurveTo(.18*u,hy2-.07*u,-.33*u,hy2-.1*u);ctx.closePath();ctx.fill();ctx.stroke()}
if(L.hs==='fade'||L.hs==='undercut'){ctx.fillStyle=L.hc;ctx.beginPath();ctx.arc(0,hy2,R*(L.hs==='undercut'?1.08:1.04),1.16*Math.PI,1.84*Math.PI);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(0,0,0,.22)';ctx.fillRect(-R*.95,hy2-.22*u,.18*u,.24*u);ctx.fillRect(R*.77,hy2-.22*u,.18*u,.24*u)}
if(L.hs==='buzz_coily'){ctx.fillStyle=L.hc;ctx.beginPath();ctx.arc(0,hy2,R*1.04,1.1*Math.PI,1.9*Math.PI);ctx.closePath();ctx.fill();ctx.stroke();for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(i*.18*u,hy2-R*.88+Math.abs(i)*.05*u,.09*u,0,7);ctx.fill()}}
if(L.hs==='curly'||L.hs==='curly_med'||L.hs==='curly_long'){ctx.fillStyle=L.hc;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(i*.2*u,hy2-R*.76+Math.abs(i)*.07*u+hb,.20*u,0,7);ctx.fill();ctx.stroke()}}
if(L.hs==='afro'||L.hs==='afro_short'||L.hs==='afro_big'){ctx.fillStyle=L.hc;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(i*.19*u,hy2-R*.82+Math.abs(i)*.05*u+hb,.17*u,0,7);ctx.fill()}}
if(L.hs==='bun'){ctx.beginPath();ctx.arc(-sideDir*.22*u,hy2-R-.13*u+hb,.22*u,0,7);ctx.fill();ctx.stroke()}
if(L.hs==='mohawk')for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*.15*u-.1*u,hy2-R*.9);ctx.lineTo(i*.15*u,hy2-R-.45*u-(i===0?.14*u:0)+hb);ctx.lineTo(i*.15*u+.1*u,hy2-R*.9);ctx.closePath();ctx.fill();ctx.stroke()}
if(L.hs==='cap'){ctx.fillStyle=L.cc||'#e63946';top();ctx.fillRect((fx>=0?.02:-.62)*u,hy2-.32*u,.6*u,.11*u);ctx.strokeRect((fx>=0?.02:-.62)*u,hy2-.32*u,.6*u,.11*u)}
if(L.hs==='bald'){ctx.fillStyle='rgba(255,255,255,.42)';ctx.beginPath();ctx.ellipse(-.2*u,hy2-.38*u,.13*u,.07*u,-.35,0,7);ctx.fill()}
if(L.ac==='bandana'||L.ac==='headband'){ctx.fillStyle=L.ac==='bandana'?'#dc2626':'#facc15';ctx.fillRect(-.48*u,hy2-.32*u,.96*u,.12*u);ctx.strokeRect(-.48*u,hy2-.32*u,.96*u,.12*u)}
// Expresión facial según emoción y animación
let m='n',br=0;const pe=L.pe;
if(k===9){if(S.h<20||S.e<20||S.hp<35){br=1;m='f'}else if(S.m>150)m='s'}
else if(k<5||(k>=45&&k<=50)){if(S.hon.g<-10){br=2;m='f'}else if(S.hon.g>10||pe===1)m='s';else if(pe===2)br=2}
else{if(pe===1)m='s';else if(pe===2){br=2;m='f'}}
if(an==='cheer'||an==='wave'||an==='dance'||an==='give'||an==='receive'||an==='pay'||an==='handshake'||an==='counter'||an==='wash'||an==='shower'||an==='swim'){m='s';br=0}
else if(an==='sleep'||an==='lie'){m='n';br=0}
else if(an==='eat'){m='eat';br=0}
else if(an==='drink'){m='o';br=0}
else if(an==='think'){m='n';br=1}
else if(an==='doubt'){m='o';br=2}
else if(an==='block'||an==='aim'||an==='wrench'||an==='hammer'){m='n';br=2}
else if(an==='argue'||an==='punch'){m='f';br=2}
else if(an==='hit'||an==='fall'||an==='dodge'){m='o';br=3}
else if(an==='panic'){m='o';br=3}
else if(an==='dazed'){m='o';br=1}
else if((!an||an==='idle'||an==='walk')&&k!==9&&((tm+k*2.7)%11)<.75){br=3;m='o'}
if(quarter){ctx.save();ctx.translate(fx*.135*u,0);ctx.scale(.79,1)}
const bl=((tm+k*1.3)%3.6)<.12,tr=(k===9&&S.e<20)||an==='tired';
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.05);
const o=[0,.06,-.08,0][br]*u,by=ey-.17*u+(br===3?-.06*u:0);
// Ojos cartoon con esclerótica, pupila y brillo
for(const sx of[-1,1]){const x2=sx*.21*u+ex;
if(an==='cheer'){ctx.beginPath();ctx.arc(x2,ey+.02*u,.09*u,Math.PI,2*Math.PI);ctx.stroke()}
else if(an==='hit'||an==='down'){ctx.beginPath();ctx.moveTo(x2-.07*u,ey-.05*u);ctx.lineTo(x2+.07*u,ey+.05*u);ctx.moveTo(x2+.07*u,ey-.05*u);ctx.lineTo(x2-.07*u,ey+.05*u);ctx.stroke()}
else if(an==='sleep'){ctx.beginPath();ctx.arc(x2,ey+.02*u,.09*u,0,Math.PI);ctx.stroke()}
else if(bl){ctx.fillStyle=OL;ctx.fillRect(x2-.08*u,ey,.16*u,.045*u)}
else{const ew=L.eye==='wide'?.115:L.eye==='narrow'?.085:.095,eh=L.eye==='wide'?.145:L.eye==='narrow'?.068:L.eye==='sleepy'?.078:.115;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x2,ey,ew*u,(tr?.065:eh)*u,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=L.eye==='sparkle'?'#2563eb':OL;ctx.beginPath();ctx.arc(x2+fx*.025*u,ey+(tr?.015:0)*u,(L.eye==='wide'?.058:.052)*u,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x2+fx*.01*u-.02*u,ey-.03*u,(L.eye==='sparkle'?.032:.022)*u,0,7);ctx.fill()}
ctx.beginPath();ctx.moveTo(x2+sx*.11*u,by+o);ctx.lineTo(x2-sx*.11*u,by-o);ctx.stroke()}
// Gafas / lentes de sol
if(['shades','glasses','roundglasses','visor'].includes(L.ac)){ctx.lineWidth=Math.max(1,u*.05);ctx.strokeStyle=OL;for(const sx of[-1,1]){const x2=sx*.21*u+ex;ctx.fillStyle=L.ac==='shades'||L.ac==='visor'?'rgba(15,23,42,.88)':'rgba(220,245,255,.32)';if(L.ac==='roundglasses'){ctx.beginPath();ctx.arc(x2,ey,.125*u,0,7);ctx.fill();ctx.stroke()}else{ctx.fillRect(x2-.13*u,ey-.09*u,.26*u,.18*u);ctx.strokeRect(x2-.13*u,ey-.09*u,.26*u,.18*u)}if(L.ac==='shades'||L.ac==='visor'){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(x2-.09*u,ey-.06*u,.06*u,.1*u)}}ctx.beginPath();ctx.moveTo(-.08*u+ex,ey);ctx.lineTo(.08*u+ex,ey);ctx.stroke()}
// Nariz
ctx.strokeStyle='rgba(0,0,0,.38)';ctx.beginPath();const nx=ex*1.2,ny=hy2+.1*u;if(L.nose==='small'){ctx.arc(nx,ny,.025*u,0,Math.PI)}else if(L.nose==='round'){ctx.arc(nx,ny,.075*u,0,Math.PI)}else if(L.nose==='broad'){ctx.moveTo(nx-.1*u,ny);ctx.quadraticCurveTo(nx,ny+.06*u,nx+.1*u,ny)}else if(L.nose==='sharp'){ctx.moveTo(nx,hy2-.06*u);ctx.lineTo(nx+.05*u,ny);ctx.lineTo(nx-.03*u,ny)}else{ctx.moveTo(nx,hy2-.02*u);ctx.lineTo(nx-fx*.05*u,hy2+.12*u)}ctx.stroke();
// Boca expresiva
const my=hy2+.29*u,lip=(L.bd==='none'||L.bd==='stubble')?OL:'#e8a090';ctx.strokeStyle=lip;ctx.fillStyle=lip;ctx.lineWidth=Math.max(1,u*.055);
if(sp||an==='talk'){ctx.fillStyle='#5a1a1a';ctx.beginPath();ctx.ellipse(ex*.3,my,.13*u,Math.abs(Math.sin(tm*14+k))*.11*u+.035*u,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(ex*.3-.08*u,my-.04*u,.16*u,.035*u)}
else if(m==='eat'){const ch=Math.abs(Math.sin(tm*11+k));ctx.fillStyle='#5a1a1a';ctx.beginPath();ctx.ellipse(ex*.3,my,(.08+ch*.04)*u,(.03+ch*.065)*u,0,0,7);ctx.fill();ctx.stroke()}
else if(m==='o'){ctx.fillStyle='#5a1a1a';ctx.beginPath();ctx.ellipse(ex*.3,my,(an==='drink'?.055:.08)*u,(an==='drink'?.065:.1)*u,0,0,7);ctx.fill();ctx.stroke()}
else if(m==='s'||(L.mouth==='smile'&&m==='n')||L.mouth==='freckles'){ctx.beginPath();ctx.arc(ex*.3,my-.06*u,L.mouth==='wide'?.21*u:.16*u,.12*Math.PI,.88*Math.PI);ctx.stroke();if(L.mouth==='freckles')for(const sx of[-1,1]){ctx.fillStyle='rgba(95,45,30,.55)';ctx.beginPath();ctx.arc(ex*.3+sx*.19*u,my-.02*u,.025*u,0,7);ctx.fill()}}
else if(m==='f'){ctx.beginPath();ctx.arc(ex*.3,my+.12*u,.14*u,1.15*Math.PI,1.85*Math.PI);ctx.stroke()}
else if(L.mouth==='soft'){ctx.fillStyle='#a74858';ctx.beginPath();ctx.ellipse(ex*.3,my,.13*u,.045*u,0,0,7);ctx.fill()}
else ctx.fillRect(ex*.3-(L.mouth==='wide'?.18:.12)*u,my,(L.mouth==='wide'?.36:.24)*u,.05*u);
if(quarter)ctx.restore();
// Máscara / pañuelo cubriendo rostro del jugador
if(k===9&&S.mask){ctx.fillStyle='#111827';ctx.strokeStyle=OL;ctx.beginPath();ctx.moveTo(-R*.95,hy2+.05*u);ctx.lineTo(R*.95,hy2+.05*u);ctx.arc(0,hy2,R*.96,.05*Math.PI,.95*Math.PI);ctx.closePath();ctx.fill();ctx.stroke()}
// Efectos cartoon sobre la cabeza (estrellas mareado, chispa enojo, gota cansancio)
if(an==='dazed'){for(let i=0;i<3;i++){const a2=tm*5+i*2.1,sx2=Math.cos(a2)*.48*u,sy2=hy2-R-.22*u+Math.sin(a2)*.14*u;ctx.fillStyle='#ffd166';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.arc(sx2,sy2,.08*u,0,7);ctx.fill();ctx.stroke()}}
else if(an==='argue'){ctx.strokeStyle='#e63946';ctx.lineWidth=Math.max(1.2,u*.06);const vx=.44*u,vy=hy2-R*.55;ctx.beginPath();ctx.moveTo(vx-.08*u,vy-.08*u);ctx.lineTo(vx+.08*u,vy+.08*u);ctx.moveTo(vx+.08*u,vy-.08*u);ctx.lineTo(vx-.08*u,vy+.08*u);ctx.stroke()}
else if(tr){const dy2=((tm*1.2)%1)*.25*u;ctx.fillStyle='#38bdf8';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(.8,u*.035);ctx.beginPath();ctx.arc(.38*u,hy2-.22*u+dy2,.065*u,0,7);ctx.fill();ctx.stroke()}
ctx.restore()}
// ---------- Animación de cuerpo ----------
let DR=1,fev=50,sev=5;const DA={0:'sweep',1:'hammer',4:'laundry'};
// ---------- Conducción: motor, marchas, frenos, pose del conductor ----------
const FK=v=>v.t==='car'?'fuel2':'fuel',IN={l:0,r:0,a:0,b:0},GS={moto:{R:-3,N:0,1:5,2:9,3:14},car:{R:-3,N:0,1:4,2:7,3:10,4:13},bici:{1:5,2:7,3:9}},GR={moto:['R','N',1,2,3],car:['R','N',1,2,3,4],bici:[1,2,3]};
[['cL','l'],['cR','r'],['cA','a'],['cB','b']].forEach(([id,k])=>{const e=$(id);e.addEventListener('pointerdown',ev=>{IN[k]=1;e.setPointerCapture(ev.pointerId)});['pointerup','pointercancel'].forEach(t=>e.addEventListener(t,()=>{IN[k]=0}))});
$('cK').addEventListener('click',()=>toggleEng());$('cU').addEventListener('click',()=>shift(1));$('cD').addEventListener('click',()=>shift(-1));if($('cH'))$('cH').addEventListener('click',()=>honkHorn());
function honkHorn(){if(!riding)return;shout(pl,riding.t==='bici'?'¡Riiing! ¡Paso!':'¡PIIIIII!',1.6);if(typeof ANIMALIA!=='undefined')ANIMALIA.onLoudNoise(pl.x,pl.z,9.5);NP.concat(AM).forEach(o=>{if(!o.vis||o.t==='dog')return;const q=pp(o),d=Math.hypot(q[0]-pl.x,q[1]-pl.z);if(d<8.5&&!(o.dg>tm)){o.dg=tm+2.5;anm(o,'dodge',.8);const sg=(q[0]-pl.x)>=0?1:-1;movo(o,sg*1.5,0)}})}
function spawnCar(){if(S.impound&&S.impound.car)return;S.fuel2=S.fuel2||0;if(VH.some(v=>v.t==='car'))return;const v=mkV('car',(S.vs&&S.vs.car&&S.vs.car.col)||'#8ecae6',-6.5,-4.8);Object.assign(v,{len:3.8,wd:1.7,ax:'x',wait:0,hold:0,k:90})}
function buyCar(){if(S.car)return 'Ya tienes carro.';if(S.m<2400)return 'El sedán usado cuesta $2400.';S.m-=2400;S.car=1;S.fuel2=30;spawnCar();H('g',2);news('Compraste un sedán usado.');return '«Es tuyo.» El sedán está estacionado cerca del colmado de Rosa.'}
function refuelC(){const c=p(18);if(S.fuel2>=100)return 'El tanque está lleno.';if(S.m<c)return 'No te alcanza para gasolina.';S.m-=c;S.fuel2=Math.min(100,S.fuel2+50);return 'Llenas medio tanque del sedán.'}
function nextLight(){const ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z',dir=(ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;
  for(const[ix,iz]of ICS){const onLn=ax==='z'?Math.abs(pl.x-ix)<4.5:Math.abs(pl.z-iz)<4.5;if(!onLn)continue;const al=((ax==='z'?iz-pl.z:ix-pl.x))*dir;if(al>-1.8&&al<16)return{ix,iz,ax,dir,al,ph:tlPhase(ix,iz,ax)}}return null}
function playerMustYieldAtCrossing(){
  const px=pl.x,pz=pl.z;
  for(let i=0;i<ICS.length;i++){
    const ix=ICS[i][0],iz=ICS[i][1];
    const dx=px-ix,dz=pz-iz;
    if(dx*dx+dz*dz>=100)continue;
    if(typeof HMN!=='undefined'){
      for(let j=0;j<HMN.length;j++){
        const q=HMN[j];
        if(q&&q!==pl&&!q.gone&&Math.abs(q.x-ix)<2&&Math.abs(q.z-iz)<2)return true;
      }
    }
    if(typeof PD!=='undefined'){
      for(let j=0;j<PD.length;j++){
        const q=PD[j];
        if(q&&q!==pl&&!q.gone&&Math.abs(q.x-ix)<2&&Math.abs(q.z-iz)<2)return true;
      }
    }
  }
  return false;
}
function wrapAng(a){while(a>Math.PI)a-=Math.PI*2;while(a<-Math.PI)a+=Math.PI*2;return a}
const DRIVE_TRAIL=[];
function getDriveMode(){return S.driveMode==='rotary'?'rotary':S.driveMode==='steer_north'?'steer_north':'arcade'}
function driveModeLabel(mode){
  const m=mode||getDriveMode();
  return m==='steer_north'?'🚗 Volante Norte (V)':m==='rotary'?'🏎️ Rotatorio (V)':'🧭 Direccional (V)';
}
function setDriveMode(mode,silent){
  S.driveMode=mode==='rotary'?'rotary':mode==='steer_north'?'steer_north':'arcade';
  if(riding)riding.turnRate=0;
  try{localStorage.setItem('islacero_drive_mode',S.driveMode)}catch(e){}
  if(typeof document!=='undefined'&&document.body&&document.body.classList){
    document.body.classList.toggle('drive-rotary',S.driveMode==='rotary');
    document.body.classList.toggle('drive-steer-north',S.driveMode==='steer_north');
    document.body.classList.toggle('drive-arcade',S.driveMode==='arcade');
  }
  const btn=typeof $==='function'?$('bDriveMode'):null;
  if(btn)btn.textContent=driveModeLabel(S.driveMode);
  const hudBtn=typeof $==='function'?$('dhMode'):null;
  if(hudBtn)hudBtn.textContent=driveModeLabel(S.driveMode);
  if(!silent&&typeof toast==='function'){
    toast(S.driveMode==='steer_north'
      ?'🚗 Volante Norte · W/S acelera y reversa · A/D gira suave · Cámara fija al Norte'
      :S.driveMode==='rotary'
      ?'🏎️ Vista aérea rotatoria · W/S acelera y frena · A/D gira · Espacio drift'
      :'🧭 Vista aérea direccional · WASD apunta directo · Espacio freno/drift');
  }
  return S.driveMode;
}
function toggleDriveMode(){
  const curM=getDriveMode();
  return setDriveMode(curM==='arcade'?'rotary':curM==='rotary'?'arcade':'rotary');
}
function cycleDriveMode(){
  const order=['steer_north','arcade','rotary'];
  const idx=order.indexOf(getDriveMode());
  return setDriveMode(order[(idx+1)%order.length]);
}
try{const savedDm=localStorage.getItem('islacero_drive_mode');if(savedDm==='arcade'||savedDm==='rotary'||savedDm==='steer_north')S.driveMode=savedDm;else if(S.driveMode==='simple'||!S.driveMode)S.driveMode='steer_north'}catch(e){}
function driveTrafficNotice(light){
  const vertical=Math.abs(Math.cos(ang))>Math.abs(Math.sin(ang));
  const across=vertical?pl.x:pl.z,along=vertical?pl.z:pl.x;
  const roads=vertical?[-88,0,76]:[-152,-76,0,84];
  const center=roads.find(c=>Math.abs(across-c)<3.4);
  const inCrossing=(vertical?[-152,-76,0,84]:[-88,0,76]).some(c=>Math.abs(along-c)<4.6);
  if(center!==undefined&&!inCrossing&&vel>1){
    const side=vertical?-Math.sign(Math.cos(ang)):Math.sign(Math.sin(ang));
    if((across-center)*side<-.45)return '⚠ CONTRAVÍA';
    if(vertical&&center===0&&[14,-14].some(z=>(along-z)*side>0&&(along-z)*side<10))return '⚠ REDUCTOR';
  }
  if(light&&light.al>0)return ({r:'🔴 ALTO',y:'🟡 PRECAUCIÓN',g:'🟢 PASO',off:'⚠ CRUCE'})[light.ph];
  return '';
}
function gpText(){const v=riding,st=v.t!=='bici'?S.vs[v.t]:null,warn=st&&(st.eng<25||st.tir<25||st.oil<20)?' ⚠️':'',nl=nextLight(),tlI=driveTrafficNotice(nl),md=getDriveMode()==='steer_north'?'🚗':getDriveMode()==='rotary'?'🏎️':'🧭';return `${tlI?tlI+' · ':''}${md} ${v.n} · ${Math.round(Math.abs(vel)*3.6)} km/h${v.speedLimit?' · Máx. '+v.speedLimit:''}${v.t==='bici'?' · ⚡'+Math.round(S.boardCharge??100)+'%':' · ⛽'+Math.round(S[FK(v)])+'% · 🔧'+Math.round(st.eng)+'%'+warn}`}
function toggleEng(){const v=riding;if(!v)return;if(v.t==='bici'){toast('La patineta eléctrica se recarga al estacionarla.');return}if(v.on){v.on=false;if(typeof AUDIO!=='undefined')AUDIO.play('veh_stop');toast('Motor apagado.');return}if(S[FK(v)]<=0){toast('Sin gasolina: no arranca.');return}const st=S.vs[v.t];if(st.eng<=5){toast('¡Motor fundido! Repáralo en el taller o revisa el aceite.');return}if(st.tir<=5){toast('⚡ Emisores dañados: calibra la levitación antes de encender.');return}v.on=true;if(v.g==='N')v.g=1;if(typeof AUDIO!=='undefined')AUDIO.play('veh_start');toast(st.oil<15?'Arrancó, pero suena seco: ¡falta aceite!':'Brum brum. Motor encendido.')}
function shift(d){const v=riding;if(!v)return;const l=GR[v.t],n=l[clamp(l.indexOf(v.g)+d,0,l.length-1)];if(n===v.g)return;if(n==='R'&&Math.abs(vel)>1){toast('Frena antes de meter reversa.');return}if(v.g==='R'&&n!=='N'&&vel<-.5){toast('Frena primero.');return}v.g=n;toast(n==='N'?'Neutro':n==='R'?'Reversa':'Marcha '+n)}
function mount2(v){if(pl.stun>tm)return;if(v.down){v.down=false;toast('Levantas el vehículo del suelo.');return}riding=v;vel=0;spdT=0;ang=(v.ax==='z'?(v.dir>0?0:Math.PI):(v.dir>0?Math.PI/2:-Math.PI/2));v.lean=0;v.steer=0;v.turnRate=0;v.braking=false;v.drifting=false;pl.x=v.x;pl.z=v.z;DRIVE_TRAIL.length=0;if(typeof resetAerialCam==='function')resetAerialCam(pl.x,pl.z,ang);if(v.t!=='bici'&&S[FK(v)]>0&&S.vs[v.t].eng>5&&S.vs[v.t].tir>5){v.on=true;v.g=1;if(typeof AUDIO!=='undefined')AUDIO.play('veh_start')}setDriveMode(getDriveMode(),true);const m=getDriveMode();toast(m==='steer_north'?'🚗 Volante Norte · W/S Acelera/Reversa · A/D Girar suave · V Cambiar modo · E Bajar':m==='rotary'?'🏎️ Aéreo rotatorio · W/S Acelera/Frena · A/D Girar · V Cambiar modo · E Bajar':'🧭 Aéreo direccional · WASD Mover · Espacio Drift · V Cambiar modo · E Bajar')}
function dismount2(){const v=riding;if(Math.abs(vel)>3.5){toast('Frena antes de bajarte.');return}v.ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z';v.dir=(v.ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;v.x=pl.x+Math.cos(ang)*(v.t==='car'?2.2:1.2);v.z=pl.z-Math.sin(ang)*(v.t==='car'?2.2:1.2);col(v,v.t==='car'?1:.6);if(v.t!=='bici'){v.on=false;v.g='N'}v.braking=false;v.drifting=false;DRIVE_TRAIL.length=0;riding=null;vel=0;if(typeof draw==='function'){draw.cx=pl.x;draw.cz=pl.z}}
function lawTick(dt,road=roadAt(pl.x,pl.z)){const v=riding;if(!v||v.t==='bici'||cur)return;
  const spA=Math.abs(vel),copNear=TR.some(q=>q.cop&&Math.hypot(q.x-pl.x,q.z-pl.z)<24);
  const nl=nextLight();
  if(nl&&nl.ph==='r'&&nl.al>-1.2&&nl.al<1.8&&vel>2.2&&tm>lawCd){
    lawCd=tm+10;
    if(road.signals||road.isRegional||copNear||S.ev==='redada'){flash=.25;addCrime(1,'Pasarse semáforo en rojo',30,true);toast('📸 ¡Fotomulta! Te volaste un semáforo en rojo (+$30).')}
    else{wit(['¡Ey, loco, estaba en rojo!','¡Casi chocas, animal!']);toast('⚠️ Te volaste un semáforo en rojo (cuidado si hay patrulla).')}
  }
  if(road.speedLimit>0&&spA*3.6>road.speedLimit+.001&&(road.signals||road.isRegional||copNear)){spdT+=dt;if(spdT>2.2&&tm>lawCd){lawCd=tm+14;spdT=0;addCrime(1,'Exceso de velocidad',35,true);toast(`📸 Multa por exceso de velocidad (límite ${road.speedLimit} km/h).`)}}else spdT=Math.max(0,spdT-dt*2);
  if(vel>5.2&&copNear&&tm>lawCd){const ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z',dir=(ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;
    const lnC=ax==='z'?(Math.abs(pl.x)<3.6?0:Math.abs(pl.x-76)<3.6?76:null):(Math.abs(pl.z)<3.6?0:Math.abs(pl.z+76)<3.6?-76:null);
    if(lnC!==null){const latOff=(ax==='z'?pl.x-lnC:pl.z-lnC)*dir;if(latOff<-.55){lawCd=tm+16;addCrime(1,'Conducir en contravía',30,true);toast('🚔 ¡Contravía! La patrulla te abrió multa (+$30).');return}}
    if(S.vices&&S.vices.drunk>=40&&tm>lawCd){lawCd=tm+20;addCrime(2,'Conducir bajo efectos del alcohol',55,true);toast('🚔 ¡DUI! Conducías borracho frente a una patrulla (+$55).');return}
    if(!S.lic&&Math.random()<.15){lawCd=tm+22;addCrime(1,'Conducir sin licencia',40,true);toast('🚔 Patrulla detectó que conduces sin Licencia (+$40). Saca tu licencia en Comisaría.')}}}
function ride2(dt){const v=riding,t=v.t,fk=FK(v),stV=t!=='bici'?S.vs[t]:null;
const mode=getDriveMode();
const capK=stV?((stV.tir<25?.76:1)*(stV.eng<25?.78:1)*(stV.turbo?1.25:1)):1;
const topGearSpeed=t==='moto'?14.5:t==='car'?13.8:9.2;
const road=roadAt(pl.x,pl.z);
v.speedLimit=Number(road.speedLimit)||0;
const assisted=S.driveAssist!==false&&v.speedLimit>0;
const power=t==='bici'&&S.boardCharge<=0?.35:1;
const maxSpd=Math.min(topGearSpeed*capK*power,assisted?v.speedLimit/3.6:Infinity);
const acceleration=t==='moto'?8:t==='car'?7:5;
const entrySpeed=vel;
const hb=!!(K[' ']||(typeof gpButtons!=='undefined'&&gpButtons[4]));
const wob=stV&&stV.tir<25?Math.sin(tm*12)*.14:0;
let braking=false,drifting=false;

if(mode==='arcade'){
  // Modo Aéreo Direccional: WASD / stick apunta hacia donde quieres ir en pantalla (Norte arriba)
  let ix=(typeof jv!=='undefined'?jv.x:0)+(typeof gpMove!=='undefined'?gpMove.x:0)+((K.d||K.arrowright||IN.r)?1:0)-((K.a||K.arrowleft||IN.l)?1:0);
  let iz=(typeof jv!=='undefined'?jv.y:0)+(typeof gpMove!=='undefined'?gpMove.y:0)+((K.s||K.arrowdown)?1:0)-((K.w||K.arrowup)?1:0);
  const mag=Math.min(1,Math.hypot(ix,iz));
  const brakeHeld=hb||!!IN.b||(typeof gpDrive!=='undefined'&&gpDrive.brake>.25);
  if(t!=='bici'&&mag>.12&&!v.on&&S[fk]>0&&stV.eng>5&&stV.tir>5){v.on=true;v.g=1;if(typeof AUDIO!=='undefined')AUDIO.play('veh_start')}
  const eng=t==='bici'||v.on;
  if(mag>.12&&eng){
    const targAng=Math.atan2(ix,iz);
    const da=wrapAng(targAng-ang);
    const speedRatio=clamp(Math.abs(vel)/Math.max(1,maxSpd),0,1);
    const baseTurn=(t==='car'?4.8:t==='moto'?6.4:7.2)
      *(brakeHeld?1.25:1)*(Math.abs(vel)<1.2?1.2:1)*(1-speedRatio*.65);
    const targetTurn=clamp(da*4.2,-baseTurn,baseTurn);
    const turnAcceleration=brakeHeld?14:9;
    v.turnRate=(Number.isFinite(v.turnRate)?v.turnRate:0)
      +clamp(targetTurn-(Number.isFinite(v.turnRate)?v.turnRate:0),
        -turnAcceleration*dt,turnAcceleration*dt);
    let step=v.turnRate*dt;
    if(Math.sign(step)===Math.sign(da)&&Math.abs(step)>Math.abs(da)){
      step=da;
      v.turnRate=0;
    }
    ang=wrapAng(ang+step+wob*dt);
    v.steer=clamp(-da*1.4,-1,1);
    const align=Math.cos(da);
    const sharpTurn=Math.abs(da)>1.15&&vel>4.5;
    drifting=(brakeHeld||sharpTurn)&&vel>4.2;
    braking=brakeHeld&&vel>1.2;
    const targetVel=maxSpd*mag*(brakeHeld?0:1)*(align<0?.22:(0.42+0.58*align));
    const accelRate=targetVel>vel?acceleration:(brakeHeld?13:7);
    vel+=clamp(targetVel-vel,-accelRate*dt,accelRate*dt);
    if(t!=='bici'){
      const gList=(GR._num||(GR._num={}))[t]||(GR._num[t]=GR[t].filter(x=>typeof x==='number'));
      v.g=gList[clamp(Math.floor((Math.abs(vel)/Math.max(1,maxSpd))*gList.length),0,gList.length-1)]||1;
    }
  }else{
    braking=(brakeHeld||IN.b)&&Math.abs(vel)>.4;
    const decel=brakeHeld?13:4.5;
    vel-=Math.sign(vel)*Math.min(Math.abs(vel),decel*dt);
    if(Math.abs(vel)<.08)vel=0;
    v.turnRate=(Number.isFinite(v.turnRate)?v.turnRate:0)*Math.exp(-8*dt);
    v.steer=(v.steer||0)*(1-Math.min(1,dt*10));
  }
  v.lean+=((vel>1?v.steer*clamp(vel/7,0,1):0)-v.lean)*Math.min(1,dt*9);
}else{
  // Modo Volante Norte (cámara fija al Norte, giro suave) y Modo Aéreo Rotatorio
  const isNorthSteer=mode==='steer_north';
  const rawSt=clamp((IN.r?1:0)-(IN.l?1:0)+((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0)+(gpDrive.steer||0),-1,1);
  const th=IN.a||K.w||K.arrowup||(gpDrive.gas>.08?gpDrive.gas:0);
  const br=IN.b||K.s||K.arrowdown||(gpDrive.brake>.08?gpDrive.brake:0);
  if(t!=='bici'){
    if((th||br)&&!v.on&&S[fk]>0&&stV.eng>5&&stV.tir>5){v.on=true;v.g=th?1:'R';if(typeof AUDIO!=='undefined')AUDIO.play('veh_start')}
    if(v.on){
      if(th&&vel>=-.25){
        const gList=(GR._num||(GR._num={}))[t]||(GR._num[t]=GR[t].filter(x=>typeof x==='number'));
        v.g=gList[clamp(Math.floor((Math.abs(vel)/Math.max(1,maxSpd))*gList.length),0,gList.length-1)]||1;
      }else if(br&&vel<=0.22){v.g='R'}
    }
  }
  const eng=t==='bici'||v.on;
  const revActive=br&&eng&&(t==='bici'||v.g==='R')&&vel<=0.22;
  const ok=th&&eng;
  let a=0;
  if(hb){
    a=-Math.sign(vel)*Math.min(Math.abs(vel)/dt,13);
    braking=Math.abs(vel)>.2;drifting=Math.abs(rawSt)>.2&&vel>4.5;
  }else if(br&&vel>.22){
    a=-Math.min(vel/dt,12*Number(br));braking=true;
  }else if(ok){
    a=clamp((maxSpd*Number(th)-vel)*2,-7,acceleration*Number(th));
  }else if(revActive){
    a=clamp((Math.max(-4*capK,-maxSpd)*Number(br)-vel)*2,-5,4.5);
  }else a=-Math.sign(vel)*Math.min(Math.abs(vel)/dt,4);
  const v0=vel;vel+=a*dt;if(!ok&&!revActive&&v0*vel<0)vel=0;
  const steerLerp=isNorthSteer?5.8:6.6;
  v.steer=(v.steer||0)+(rawSt-(v.steer||0))*(1-Math.exp(-dt*steerLerp));
  v.lean+=((vel>0?v.steer*clamp(vel/7,0,1):0)-v.lean)*Math.min(1,dt*7.5);
  const spK=Math.abs(vel)<.12?0:(Math.sign(vel)*clamp(0.45+Math.abs(vel)/7.5,0.45,1.1));
  const turnMult=(isNorthSteer?(t==='car'?2.05:t==='moto'?2.45:2.7):(t==='car'?2.55:t==='moto'?3.1:3.4))*(hb?1.23:1)*(1-.4*clamp(Math.abs(vel)/14,0,1));
  ang=wrapAng(ang-(v.steer+wob)*turnMult*dt*spK);
}

// Al cambiar de vía, alcanzar el límite en tiempo finito incluso con gas a fondo.
if(assisted&&vel>maxSpd){
  vel=Math.min(vel,Math.max(maxSpd,entrySpeed-7*dt));
  braking=true;
}
// Asistencia suave en pasos peatonales (sin frenar a 0 en seco)
if(vel>3.2&&playerMustYieldAtCrossing())vel=Math.max(3.2,vel-14*dt);

// Consumo, desgaste y huella
if(t!=='bici'&&v.on){const spA=Math.abs(vel),condG=typeof HUELLA!=='undefined'?HUELLA.gradeIdx((S.huella&&S.huella.trades.cond)||0):0;S[fk]=Math.max(0,S[fk]-(.025+spA*.03)*dt);stV.oil=Math.max(0,stV.oil-spA*dt*.015);stV.tir=Math.max(0,stV.tir-spA*dt*(distAt(pl.x,pl.z)==='barrio'?.018:.01)*(1-condG*.08)*(stV.hoverCore?.65:1));if(S.huella&&spA>1){S.huella.km=(S.huella.km||0)+spA*dt/1000;if(Math.random()<dt*.06)HUELLA.practice('cond','drive_'+t,{diff:t==='car'?2:1,solo:1})}if(stV.oil<=0){stV.eng=Math.max(0,stV.eng-spA*dt*.12);if(Math.random()<dt*.3)toast('⚠️ ¡Sin aceite! El motor se recalienta.')}if(v.on&&stV.eng<=5){v.on=false;toast('¡Se fundió el motor!')}if(v.on&&stV.tir<=5){v.on=false;toast('⚡ Fallaron los emisores: el vehículo desciende.')}if(S[fk]<=0){v.on=false;toast('Se acabó la gasolina.');if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('vehicle_fuel_empty',{subject:'Jugador',x:pl.x,z:pl.z})}}else if(t==='bici')S.boardCharge=Math.max(0,(S.boardCharge??100)-Math.abs(vel)*dt*.018);

// Movimiento con deslizamiento suave en paredes (wall-slide)
const fx=Math.sin(ang),fz=Math.cos(ang);
const ix0=pl.x+fx*vel*dt,iz0=pl.z+fz*vel*dt;
pl.x=ix0;pl.z=iz0;
pl.fx=fx;pl.mv=Math.abs(vel)>.4?1:0;
v.braking=braking;v.drifting=drifting;
col(pl,t==='car'?.95:t==='moto'?.58:.48);
const px=pl.x-ix0,pz=pl.z-iz0,pLen=Math.hypot(px,pz);
if(pLen>.04){
  const nx=px/pLen,nz=pz/pLen;
  const intoWall=-(fx*nx+fz*nz)*vel;
  if(intoWall>0){
    const slideFactor=clamp(1-(intoWall/Math.max(2,Math.abs(vel)))*.55,.45,.94);
    vel*=slideFactor;
    if(stV&&intoWall>6.5)stV.eng=Math.max(0,stV.eng-.8);
  }
}
if(drifting&&Math.abs(vel)>3.5){
  DRIVE_TRAIL.push({x:pl.x-fx*.6,z:pl.z-fz*.6,a:ang,t:tm,car:t==='car'});
  if(DRIVE_TRAIL.length>56)DRIVE_TRAIL.shift();
}
while(DRIVE_TRAIL.length&&tm-DRIVE_TRAIL[0].t>2.4)DRIVE_TRAIL.shift();
lawTick(dt,road);crashes()}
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
// ---------- Choques, caídas, discusiones ----------
let aev=40;
function pp(o){return o.px!==undefined?[o.px,o.pz]:[o.x,o.z]}
function movo(o,dx,dz){if(o.px!==undefined){o.px+=dx;o.pz+=dz}else{o.x+=dx;o.z+=dz}}
function showNextNpcSpeech(o){
  if(o.sht>tm)return false;
  const queue=Array.isArray(o._speechQueue)?o._speechQueue:[];
  const talking=isTalkingToPlayer(o);
  while(queue.length&&(queue[0].expiresAt<=tm||(talking&&!queue[0].priority)))queue.shift();
  const next=queue.shift();
  o._speechQueue=queue;
  if(!next)return false;
  o.sh=next.text;
  o.sht=tm+next.duration;
  return true;
}
function isTalkingToPlayer(o){
  if(!o||o===pl)return false;
  if(typeof window!=='undefined'&&window.DEEP_CONVERSATION_CAMERA&&window.DEEP_CONVERSATION_CAMERA.state&&window.DEEP_CONVERSATION_CAMERA.state.npc===o)return true;
  if(typeof cur!=='undefined'&&cur&&!cur.phone){
    if(cur===o||cur.actor===o)return true;
    if(cur.n&&o.n&&cur.n===o.n&&(cur.L||cur.pts||cur.hx!==undefined||cur.actor||cur.deepConversation))return true;
  }
  return false;
}
function splitSpeechPages(text){
  const words=String(text||'').trim().split(/\s+/).filter(Boolean);
  const lines=[];let line='';
  words.forEach(word=>{
    while(word.length>24){
      if(line){lines.push(line);line=''}
      lines.push(word.slice(0,24));word=word.slice(24);
    }
    if(line&&line.length+1+word.length>24){lines.push(line);line=word}
    else line=line?line+' '+word:word;
  });
  if(line)lines.push(line);
  const pages=[];
  for(let i=0;i<lines.length;i+=2)pages.push(lines.slice(i,i+2).join(' '));
  return pages;
}
function shout(o,t,d,priority){
  if(o?.t==='dog'||o?.species)return;
  if(!o)return;
  if(!priority&&isTalkingToPlayer(o))return;
  const raw=String(t||'').trim();
  const text=(typeof formatPCMoneyText==='function'?formatPCMoneyText(raw):raw).trim();
  if(!text)return;
  if(o!==pl&&!o.mv&&!(o.at>tm)&&typeof anm==='function')anm(o,'talk',Math.min(3,Number.isFinite(d)&&d>0?d:2.4));
  const pages=splitSpeechPages(text);
  const baseDuration=Number.isFinite(d)&&d>0?d:2.4;
  const duration=pages.length>1?Math.max(2.1,Math.min(3.2,baseDuration)):baseDuration;
  let queue=priority?[]:Array.isArray(o._speechQueue)?o._speechQueue:[];
  if(priority){o._speechQueue=[];o.sht=tm;o.sh=''}
  if(o.sht<=tm&&queue.length)showNextNpcSpeech(o);
  if(pages.length===1&&(o.sh===pages[0]&&o.sht>tm||queue.some(item=>item.text===pages[0]&&item.expiresAt>tm)))return;
  if(o.L&&o!==pl&&pages.length===1&&queue.length>=2)return;
  if(o.sht>tm||queue.length){
    let scheduled=Math.max(tm,o.sht||tm)+queue.reduce((sum,item)=>sum+item.duration,0);
    pages.forEach(page=>{
      scheduled+=duration;
      queue.push({text:page,duration,expiresAt:scheduled+10,priority:!!priority});
    });
    o._speechQueue=queue;
    return;
  }
  o.sh=pages.shift();
  o.sht=tm+duration;
  if(pages.length){
    let scheduled=o.sht;
    o._speechQueue=pages.map(page=>{
      scheduled+=duration;
      return{text:page,duration,expiresAt:scheduled+10,priority:!!priority};
    });
  }
}
function variedShout(o,event,lines,d){
  if(!Array.isArray(lines)||!lines.length)return;
  const text=o&&o.L&&o.t!=='dog'&&typeof NPC_MIND!=='undefined'&&NPC_MIND.chooseReaction
    ?NPC_MIND.chooseReaction(o&&o.n,o,event,lines)
    :lines[Math.random()*lines.length|0];
  if(text)shout(o,text,d);
}
function wit(l,event){NP.concat(AM).forEach(o=>{if(!o.vis||o.t==='dog')return;const q=pp(o);if(Math.hypot(q[0]-pl.x,q[1]-pl.z)<10&&Math.random()<.6)variedShout(o,event||'testigo',l,2.5)})}
// Cola de timers pausables basados en tiempo de juego (tm) — se pausan cuando cur está abierto
const GTQ=[];
function afterGame(sec,fn){GTQ.push({t:tm+sec,fn})}
function gtTick(){for(let i=GTQ.length-1;i>=0;i--)if(tm>=GTQ[i].t){const f=GTQ[i].fn;GTQ.splice(i,1);f()}}
function tumble(o,d){anm(o,'fall',.6);afterGame(.6,()=>anm(o,'down',d));afterGame(.6+d,()=>anm(o,'dazed',1.5))}
function trip(o){tumble(o,2.5);variedShout(o,'caida_victima',[
  {voice:'directo y callejero',text:'¡Diache, qué golpe! Déjame coger aire.'},
  {voice:'amable y pausado',text:'¡Ay, me fui de lado! ¿Alguien me ayuda?'},
  {voice:'sarcástico e ingenioso',text:'¡Mira qué gracioso, el piso vino y me saludó!'},
  {voice:'formal y medido',text:'Disculpen, me he caído. Necesito un momento.'},
  {voice:'expresivo y bromista',text:'¡Ay bendito, qué tropezón! Aguanta un chin.'},
  {voice:'cortante y reservado',text:'Estoy bien... dame un momento.'}
],3);const p0=pp(o);NP.concat(AM).forEach(q=>{if(q===o||!q.vis||q.t==='dog')return;const p1=pp(q);if(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])<10&&Math.random()<.6)variedShout(q,'testigo_caida',[
  {voice:'directo y callejero',text:'¡Ey, se cayó! ¿Tú estás bien?'},
  {voice:'amable y pausado',text:'¿Estás bien? Ven, te ayudo a levantarte.'},
  {voice:'sarcástico e ingenioso',text:'La acera ganó esa vuelta. ¿Todo bien?'},
  {voice:'formal y medido',text:'¿Se encuentra bien? Permítame ayudarle.'},
  {voice:'expresivo y bromista',text:'¡Diache, mira! Vamos a ayudar.'},
  {voice:'cortante y reservado',text:'Oye, ¿puedes levantarte?'}
],2.5)})}
function argue(a,b,dur,la,lb,event){const A=pp(a),B=pp(b);a.fx=B[0]>A[0]?1:-1;b.fx=-a.fx;anm(a,'argue',dur);anm(b,'argue',dur);
  const steps=Math.max(1,Math.floor(dur/1.7));
  for(let i=0;i<steps;i++)afterGame(i*1.7,()=>{const o=i%2?b:a,l=i%2?lb:la;variedShout(o,event||`discusion_${l[0]}`,l,1.6)});
  afterGame(steps*1.7,()=>{if(Math.random()<.35){anm(a,'punch',6);anm(b,'punch',6);shout(a,'¡Ahora sí!',2);news('Una discusión terminó a golpes.')}})}
function randEv(){const r=Math.random();if(r<.4)argue(AM[0],AM[1],6,['¡Tú hiciste trampa!','¡Eso no se vale!','¡Siempre ganas tú!'],['¡Mentira, mano!','¡Cállate y juega!','¡Paga lo que debes!']);else if(r<.75)trip(AM[6]);else argue(AM[8],AM[9],5,['¡Me debes plata!','¡Esta es mi calle!'],['¡Cuál plata, loco!','¡Vete de aquí!'])}
function lying(v){const m={wx:v.x,wz:v.z,ax:v.ax||'x',dir:v.dir||1},g=PJ(v.x,0,v.z);if(!g)return;const s=F/(CZ0-v.z);ctx.lineWidth=Math.max(1,s*.05);ctx.strokeStyle=OL;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g[0],g[1],s*.9,s*.3,0,0,7);ctx.fill();bxl(m,-.95,.95,-.2,.55,0,.32,v.c);bxl(m,.75,1.05,-.2,.2,0,.4,'#2a2a2a');bxl(m,-1.05,-.75,-.2,.2,0,.4,'#2a2a2a')}
function fall(){const v=riding;v.down=true;v.ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z';v.dir=(v.ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;v.x=pl.x+Math.sin(ang)*.9;v.z=pl.z+Math.cos(ang)*.9;col(v,.6);col(pl);v.on=false;if(v.t!=='bici')v.g='N';riding=null;vel=0;tumble(pl,3);pl.stun=tm+5.3;addMedicalAilment('rasguno',34,'caída');addMedicalAilment('hematoma',48,'caída');shout(pl,'¡AY!',2);toast('🩹 ¡Te caíste! Quedas adolorido y cojeando.');wit(['¡Se cayó el muchacho!','¿Estás bien?','¡Ay, Dios mío!','¡Levántalo con calma!'],'jugador_caida')}
function knock(o,imp){const bk=riding.t!=='car';tumble(o,3);variedShout(o,'atropello_jugador_victima',[
  {voice:'directo y callejero',text:'¡Ay! ¿Tú estás loco? Mira cómo me diste.'},
  {voice:'amable y pausado',text:'¡Diache, eso dolió! Ayúdame a levantarme.'},
  {voice:'sarcástico e ingenioso',text:'¿Y el freno lo dejaste en la casa? ¡Llama ayuda!'},
  {voice:'formal y medido',text:'¡Tenga cuidado! Me ha golpeado, llamen a emergencias.'},
  {voice:'expresivo y bromista',text:'¡Diache! ¡Llamen a alguien, por favor!'},
  {voice:'cortante y reservado',text:'No te acerques. Llama a emergencias.'}
],3);H('g',-6);H('p',-3);S.hp-=Math.round(imp*.4);vel*=.4;news(`${o.n} fue atropellado por un ${bk?'motorista':'carro'}.`);toast(`¡Atropellaste a ${o.n}!`);wit(['¡Lo atropelló!','¡Llamen a alguien!','¡Busca ayuda, rápido!','¡Ese motor iba demasiado recio!'],'atropello_jugador_testigo');const q0=pp(o);spawnAmb(q0[0],q0[1],'¡Atropello, paramédicos en escena!');addCrime(2,'Atropello en vía pública',65,false);
afterGame(4.2,()=>{const q=pp(o);if(Math.hypot(q[0]-pl.x,q[1]-pl.z)<6&&Math.random()<.5){anm(o,'punch',2.5);S.hp-=6;anm(pl,'hit',1.5);toast(`${o.n} se levantó y te soltó una trompada.`)}});if(bk&&imp>7)fall()}
function crashes(){const v=riding;if(!v)return;const t=v.t,L=t==='car'?3.8:1.9,W=t==='car'?1.7:.6,ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z',hx=(ax==='x'?L:W)/2,hz=(ax==='x'?W:L)/2,sp=Math.abs(vel);
for(const q of TR){const zx=q.ax==='z',qx=(zx?q.wd:q.len)/2,qz=(zx?q.len:q.wd)/2,dx=Math.abs(q.x-pl.x),dz=Math.abs(q.z-pl.z);
if(dx<hx+qx&&dz<hz+qz){const px=hx+qx-dx,pz=hz+qz-dz,pen=Math.min(px,pz),imp=sp+q.v*.5,sev=imp*Math.min(1,pen/.6);if(px<pz)pl.x+=(pl.x>=q.x?1:-1)*px*.6;else pl.z+=(pl.z>=q.z?1:-1)*pz*.6;if(sev>1.5&&!(q.cd>tm)){crash2(q,imp,sev);return}vel*=.85}
else if(sp>5&&!(q.warn>tm)&&dx<hx+qx+2.5&&dz<hz+qz+2.5){q.warn=tm+3;shout(q,['¡PIIII! ¡Él no es loco pa\' meterse ahí!','¡Dale, métete si tú eres loco!','¡PIIII! ¡Coñaso, aprende a manejar!','¡Klk, tú sacaste esa licencia en una funda?!'][Math.random()*4|0],2.2)}}
if(sp>3.5){const sg=vel>0?1:-1,h1=Math.sin(ang)*sg,h2=Math.cos(ang)*sg;
for(const list of [NP,AM]){for(let i=0;i<list.length;i++){const o=list[i];if(!o.vis||o.t==='dog'||(o.at>tm&&(o.aa==='down'||o.aa==='fall'||o.aa==='dazed')))continue;const ox=o.px!==undefined?o.px:o.x,oz=o.pz!==undefined?o.pz:o.z,rx=ox-pl.x,rz=oz-pl.z;
if(Math.abs(rx)<hx+.45&&Math.abs(rz)<hz+.45){knock(o,sp);return}
const ah=rx*h1+rz*h2,cr=rx*h2-rz*h1;if(ah>0&&ah<6&&Math.abs(cr)<1.4&&!(o.dg>tm)){o.dg=tm+2;anm(o,'dodge',.9);shout(o,['¡Él no es loco pa\' chocarme!','¡Tírame el carro arriba si tú eres loco!','¡Coñaso, frena que voy pasando!','¡Diablo, loco, me vas a matar!'][Math.random()*4|0],2.2);const s2=cr>=0?1:-1;movo(o,h2*s2*1.6,-h1*s2*1.6)}}}}}
// ---------- Vida propia de los NPC: necesidades, deudas, accidentes entre ellos ----------
let HMN=[],lastD=0;
function humans(){return NP.concat(AM).filter(o=>o.L)}
function HUM(){return humans().filter(o=>o.vis).map(o=>{const q=pp(o);return{x:q[0],z:q[1]}})}
function initLife(){NP.concat(AM).forEach(o=>{if(o.t==='dog')return;const stand=o.clerk&&shopkeeperCounterPosition(o);if(stand){if(o.px!==undefined){o.px=stand.x;o.pz=stand.z}else{o.x=stand.x;o.z=stand.z}}const p=pp(o),di=distAt(p[0],p[1]),isRich=di==='ciudad'||di==='playa'||/Turista|Lic\.|Ejecutiva|Mikey/i.test(o.n);
  if(isRich){o.rich=1;const pool=['celular','reloj','perfume','cadena','tablet'];o.pkt={cash:Math.round(45+Math.random()*85),items:[pool[Math.random()*pool.length|0],...(/Turista|Vargas/i.test(o.n)?['joya']:[])]}}
  else if(di==='puerto'){const pool=['cartera','licor','celular','reloj'];o.pkt={cash:Math.round(25+Math.random()*40),items:[pool[Math.random()*pool.length|0]]}}
  else{const pool=['cartera','licor','perfume'];o.pkt={cash:Math.round(12+Math.random()*30),items:[pool[Math.random()*pool.length|0]]}}
  o.hx=p[0];o.hz=p[1];o.sp=o.sp||(o.clerk?1.55:1.4);
  o.L={h:(o.clerk?68:55)+Math.random()*28,e:(o.clerk?68:50)+Math.random()*28,m:Math.round((o.clerk?45:10)+Math.random()*85),d:o.clerk?0:(Math.random()<.6?Math.round(Math.random()*160):0),hp:100,thirst:65+Math.random()*30,y:65+Math.random()*30,social:65+Math.random()*30,fun:65+Math.random()*30,communication:70+Math.random()*25,comfort:70+Math.random()*25,ill:'',inj:'',illnessRest:0,injuryRest:0,nx:o.clerk?12+Math.random()*18:0,errCd:o.clerk?65+Math.random()*95:9999,gl:null,inc:({'Doña Rosa':.15,'Chino, mecánico':.2,Mikey:.1,'Yeyo, ambulante':.1})[o.n]||(o.clerk?.12:.03)}})}
function clerkHasCounterCover(o){
  if(!o||!o.clerk)return true;
  const workers=typeof NP!=='undefined'&&typeof AM!=='undefined'?NP.concat(AM):[];
  return workers.some(w=>{
    if(w===o||!w.vis||!w.L||!w.L.gl)return false;
    const g=w.L.gl,tx=g.tx;
    return g.act==='work'&&g.workUntil&&tm<g.workUntil&&tx&&tx.coverSeller===o.n;
  });
}
function clerkHandleInPlaceNeed(o,need){
  const L=o.L;
  if(need==='sed'){L.thirst=Math.min(100,(L.thirst||0)+42);anm(o,'drink',1.8);L.nx=tm+14;return true}
  if(need==='toilet'){L.toiletDueAt=(S.d||1)*1440+(S.t||0)+4320;if(typeof NPC_MIND!=='undefined')NPC_MIND.getMind(o.n,o).toiletDueAt=L.toiletDueAt;L.nx=tm+16;return true}
  if(need==='higiene'){L.y=Math.min(100,(L.y||0)+28);L.nx=tm+16;return true}
  if(need==='ropa'){L.clothesDirty=Math.max(0,(L.clothesDirty||0)-35);L.nx=tm+18;return true}
  if(need==='eat'){L.h=Math.min(100,(L.h||0)+36);L.thirst=Math.min(100,(L.thirst||0)+12);anm(o,'drink',1.8);L.nx=tm+16;return true}
  if(need==='rest'||need==='sueno'){L.e=Math.min(100,(L.e||0)+26);L.nx=tm+16;return true}
  if(need==='social'||need==='comunicacion'||need==='entretenimiento'){L.social=Math.min(100,(L.social||0)+18);L.fun=Math.min(100,(L.fun||0)+18);L.communication=Math.min(100,(L.communication||0)+18);L.nx=tm+18;return true}
  return false;
}
function spotCrowdCount(hs,x,z,radius,excludeNpc,acts){
  let count=0;
  for(const q of hs){
    if(q===excludeNpc||!q||!q.L||q.sleepTask)continue;
    const g=q.L.gl;
    if(g&&(!acts||acts.includes(g.act))&&Math.hypot(g.x-x,g.z-z)<=radius){count++;continue}
    if(!acts&&q.vis){const qp=pp(q);if(Math.hypot(qp[0]-x,qp[1]-z)<=radius)count++}
  }
  return count;
}
function venueCrowdCount(hs,placeId,excludeNpc){
  if(!placeId)return 0;
  let count=0;
  for(const q of hs){
    if(q===excludeNpc||!q||!q.L||!q.L.gl)continue;
    const g=q.L.gl,pid=g.tx&&(g.tx.placeId||(g.tx.building&&g.tx.building.int&&g.tx.building.int.id));
    if(pid===placeId)count++;
  }
  return count;
}
function clerkErrand(o){const L=o.L;
  if(!clerkHasCounterCover(o)){L.errCd=tm+75;return}
  const di=distAt(o.hx,o.hz);
  const dests=di==='barrio'?[[-13,-9,'eat','Vuelvo en 5 min, voy a comer algo.'],[-25,12.5,'med','Voy rápido a la botica, ya regreso.'],[15,-85,'bank','Cerrado un momento, voy al banco.']]:di==='ciudad'?[[-15,-62,'eat','Voy por un café rápido, ya vuelvo.'],[15,-85,'bank','Salgo un momento al banco.']]:di==='puerto'?[[61,-10,'eat','Voy a comer a la cantina, ya regreso.']]:[[84,-62,'eat','Voy rápido por un coco frío, ya vuelvo.']];
  const pick=dests[Math.random()*dests.length|0];L.errCd=tm+110+Math.random()*110;
  const service=pick[2]==='eat'?needDestination(o,'comida'):pick[2]==='med'?needDestination(o,'salud'):null;
  if((pick[2]==='eat'||pick[2]==='med')&&!service){L.errCd=tm+45;return}
  goal(o,service?service.x:pick[0],service?service.z:pick[1],pick[2],service||undefined);shout(o,pick[3],3)}
function witAt(x,z,l,event){NP.concat(AM).forEach(o=>{if(!o.vis||o.t==='dog')return;const q=pp(o);if(Math.hypot(q[0]-x,q[1]-z)<10&&Math.random()<.6)variedShout(o,event||'testigo_evento',l,2.5)})}
function goal(o,x,z,act,tx){if(o.t==='sit'){o.t0='sit';o.t='stand'}o.L.gl={x,z,act,tx};o.L.lastDecision=act;if(typeof NPC_MIND!=='undefined'){const mind=NPC_MIND.getMind(o.n,o);mind.lastDecision=act;mind.lastDecisionDay=S.d||1}}
function done(o){o.L.gl={x:o.hx,z:o.hz,act:'back'}}
function findShelter(x,z){let best=null,bd=32;for(const b of B){if(!b.int||bldClosed(b))continue;const d=Math.hypot(b.x-x,b.z-z);if(d<bd){bd=d;best=b}}return best?[best.x+((x*7%1)-.5)*1.2,best.z+best.d/2-1.1]:null}
function needDestination(o,category){return typeof NPC_MIND!=='undefined'&&NPC_MIND.findNeedDestination?NPC_MIND.findNeedDestination(o,category):null}
function homeNeedDestination(o){
  const settlement=o&&(o.settlement||NPC_SETTLEMENTS.get(o.n));
  const home=settlement&&settlement.home;
  const building=home&&NPC_SETTLEMENTS.buildingById(home.buildingId);
  const bed=typeof NPC_MIND!=='undefined'&&NPC_MIND.homeBed?NPC_MIND.homeBed(o):null;
  if(!building||!bed)return null;
  return{x:building.x,z:building.z+building.d/2+1.6,placeId:home.floorId,placeName:home.name,building,homeBed:bed,homeUnit:home.unit};
}
function interactNeedObject(o,g,object,action,animation,duration){
  if(!g.objectInteractionUntil){
    const name=object&&object.n||object&&object.name||'actividad';
    g.objectInteractionUntil=tm+duration;
    g.objectInteractionName=name;
    if(typeof NPC_MIND!=='undefined'&&NPC_MIND.recordObjectInteraction){
      NPC_MIND.recordObjectInteraction(o,object||{n:name},action);
    }
    anm(o,animation==='wash'?'shower':animation,duration);
    return false;
  }
  return tm>=g.objectInteractionUntil;
}
function startHomeSleep(o,g){
  const bed=g.tx&&g.tx.homeBed||(typeof NPC_MIND!=='undefined'&&NPC_MIND.homeBed?NPC_MIND.homeBed(o):null);
  if(!bed){
    shout(o,'No encontré una cama disponible en mi vivienda.',2.5);
    o.L.gl=null;o.L.nx=tm+8;
    return;
  }
  if(typeof NPC_MIND!=='undefined'&&NPC_MIND.recordObjectInteraction){
    NPC_MIND.recordObjectInteraction(o,bed,'acostarse',`descanso en ${g.tx&&g.tx.homeUnit||o.settlement&&o.settlement.home&&o.settlement.home.unit||'su vivienda'}`);
  }
  o.sleepTask={elapsed:0,bedName:bed.n||'cama'};
  o.vis=0;
  o.L.gl=null;
}
function npcShopPurchase(o,g,action){
  const L=o.L,tx=g.tx||{},place=tx.placeId?tx:null;
  const category=action==='drink'||action==='hygiene_bottle'?'bebidas':'alimentos';
  const cost=action==='drink'||action==='hygiene_bottle'?3:(place&&place.cost||8);
  const canUseCredit=(action==='eat'||action==='hygiene_bottle')&&L.d<200;
  if(L.m<cost&&!canUseCredit){
    anm(o,'doubt');
    shout(o,action==='eat'?'Sin plata no hay comida...':'No tengo para comprar agua.',2.5);
    L.gl=null;L.nx=tm+5;
    return true;
  }
  if(!tx.shopStage){
    const shop=place&&place.shopId&&typeof INFRA!=='undefined'?INFRA.ensure().shops[place.shopId]:null;
    if(shop&&(shop.stock[category]||0)<1){
      anm(o,'doubt');
      if(typeof NPC_MIND!=='undefined')NPC_MIND.remember(NPC_MIND.getMind(o.n,o),'agotado',`${shop.n} no tenía ${category}.`,-1,{placeId:place.placeId,shopId:place.shopId});
      shout(o,'El mostrador no tiene ese producto; buscaré otro comercio.',2.5);
      L.gl=null;L.nx=tm+4;
      return true;
    }
    const product=typeof NPC_MIND!=='undefined'&&NPC_MIND.selectShopProduct
      ?NPC_MIND.selectShopProduct(o,category,action==='drink'?'sed':'hambre',place&&place.placeId):null;
    if(!product){
      anm(o,'think');
      shout(o,'No encontré un producto para comprar aquí.',2.2);
      L.gl=null;L.nx=tm+5;
      return true;
    }
    tx.product=product;
    tx.shopStage='selecting';
    tx.shopReadyAt=tm+1.8;
    g.tx=tx;
    if(typeof NPC_MIND!=='undefined'&&NPC_MIND.recordObjectInteraction){
      NPC_MIND.recordObjectInteraction(o,{n:tx.counterName||'mostrador'},'elegir',product.name);
    }
    anm(o,'think',1.8);
    return true;
  }
  if(tx.shopStage==='selecting'){
    if(tm<tx.shopReadyAt)return true;
    tx.shopStage='paying';
    tx.shopReadyAt=tm+1.4;
    anm(o,'give',1.4);
    return true;
  }
  if(tm<tx.shopReadyAt)return true;
  const stock=place&&place.shopId&&typeof INFRA!=='undefined'
    ?INFRA.consumeShopStock(place.shopId,category,1):{ok:true};
  if(!stock.ok){
    if(typeof NPC_MIND!=='undefined')NPC_MIND.remember(NPC_MIND.getMind(o.n,o),'agotado',`${place.placeName} no tenía ${category}.`,-1,{placeId:place.placeId});
    shout(o,'Se agotó el producto antes de pagar; buscaré otro comercio.',2.5);
    L.gl=null;L.nx=tm+4;
    return true;
  }
  if(L.m>=cost)L.m-=cost;else L.d+=cost;
  if(place&&typeof NPC_STREET_FOOD!=='undefined')NPC_STREET_FOOD.recordSale(place.shopId,cost);
  if(typeof NPC_MIND!=='undefined'&&NPC_MIND.recordObjectInteraction){
    NPC_MIND.recordObjectInteraction(o,{n:tx.counterName||'mostrador'},'comprar',`${tx.product.name} por $${cost}`);
  }
  if(action==='eat'){
    L.h=Math.min(100,L.h+(tx.product.h||45));L.thirst=Math.min(100,L.thirst+8);L.e=Math.min(100,L.e+(tx.product.e||0));
    const shop=place&&place.shopId&&typeof INFRA!=='undefined'?INFRA.ensure().shops[place.shopId]:null;
    if(shop&&shop.fridgeTemp>=12&&Math.random()<.12){L.ill='intoxicacion';L.illnessRest=0;L.hp=Math.max(0,L.hp-8);shout(o,'La comida estaba mala; me cayó pesado.',2.5)}
    anm(o,'eat',2.2);
  }else if(action==='drink'){
    L.thirst=Math.min(100,L.thirst+38);
    L.h=Math.min(100,L.h+4);
    anm(o,'drink',2.2);
  }else{
    L.y=Math.min(100,L.y+18);L.thirst=Math.min(100,L.thirst+15);
    anm(o,'wash',2.2);
  }
  done(o);
  return true;
}
function socialPartner(o,hs){
  const p=pp(o);let best=null,score=Infinity;
  for(const q of hs){
    if(q===o||q.t==='dog'||!q.L||!q.vis||q.sleepTask||q.L.gl||q.clerk||isTalkingToPlayer(q))continue;
    const qp=pp(q),d=Math.hypot(p[0]-qp[0],p[1]-qp[1]);
    if(d>10)continue;
    const a=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(o.n,o):null,b=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(q.n,q):null;
    const compat=a&&b&&a.tastes&&b.tastes&&a.tastes.music===b.tastes.music?2:0,s=d-compat;
    if(s<score){score=s;best=q}
  }
  return best;
}
function decide(o,hs){if(isTalkingToPlayer(o))return;const L=o.L,p=pp(o),M=NP[2],h=S.t/60;
if(o.sAct&&L.hp>=40&&L.h>=18&&L.e>=15&&L.thirst>=18&&L.y>=15&&L.social>=12&&L.fun>=12&&!L.ill&&!L.inj)return;
if(RAIN>.35&&!o.clerk&&(o.k%3!==0)&&!bldAt(p[0],p[1],.15)){const shP=findShelter(p[0],p[1]);if(shP){goal(o,shP[0],shP[1],'shelter');o.sp=2.05;shout(o,['¡Qué aguacero!','¡A buscar techo!','¡Me voy a empapar!'][o.k%3],2.4);return}}
// Reacción física real ante apagones y cortes de agua
const curB=bldAt(p[0],p[1],.2),dNow=distAt(p[0],p[1]);
const noPwr=BLK||(curB&&curB.int&&typeof hasPower==='function'&&!hasPower(curB.int.id,curB.sty));
const wInf=typeof INFRA!=='undefined'&&INFRA.ensure().water;
const wDep=wInf&&((wInf.districts&&wInf.districts[dNow])||(wInf.deposits&&wInf.deposits[dNow]));
const noWat=!!(S.grid&&S.grid.watCut)||!!(wDep&&(wDep.pressure<25||wDep.level<15));
const need=typeof NPC_MIND!=='undefined'&&NPC_MIND.priorityFor?NPC_MIND.priorityFor(o):null;
if(need==='lesion'||need==='enfermedad'||need==='salud'){
  const clinic=needDestination(o,'salud');
  if(clinic){goal(o,clinic.x,clinic.z,'med',clinic);shout(o,L.inj?'Voy a que me revisen este golpe.':'Necesito pasar por la clínica.',2.5)}
  else{const home=homeNeedDestination(o);goal(o,home?home.x:o.hx,home?home.z:o.hz,'rest',home||undefined);shout(o,'No me alcanza para atenderme; voy a descansar en casa.',2.5)}
  return;
}
if(noPwr){
  if(curB&&curB.int&&!o.clerk&&Math.random()<.55){
    goal(o,curB.x+((o.k%3)-1)*1.4,curB.z+curB.d/2+2.4,'cool_off');
    anm(o,'tired',5);shout(o,['¡Qué calor adentro sin luz!','¡Ni un abanico sirve!','Salgo a coger fresco...'][o.k%3],2.6);return;
  }
  if((h>=19||h<6)&&!o.clerk&&Math.random()<.45){
    goal(o,o.hx,o.hz,'rest');anm(o,'tired',4);shout(o,'Esta calle está muy oscura sin luz, me recojo.',2.4);return;
  }
}
const clerkOnDuty=!!(o.clerk&&o.vis&&!clerkHasCounterCover(o));
if(noWat&&!o.clerk&&Math.random()<.32){
  const wp=dNow==='barrio'?[-12.5,14.5]:[46,16];
  if(spotCrowdCount(hs,wp[0],wp[1],2.8,o,['fetch_water'])<2){
    const spread=((o.k||0)%3-1)*.75;
    goal(o,wp[0]+spread,wp[1],'fetch_water');shout(o,['Voy a buscar agua al tanque...','Sin agua no se puede ni cocinar.','¡Otra vez la llave seca!'][o.k%3],2.5);return;
  }
}
if(need==='sed'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'sed'))return;
  const water=needDestination(o,'comida');
  if(water&&venueCrowdCount(hs,water.placeId,o)<3)goal(o,water.x,water.z,'drink',water);
  else if(spotCrowdCount(hs,dNow==='barrio'?-12.5:46,dNow==='barrio'?14.5:16,2.8,o,['fetch_water'])<2)goal(o,dNow==='barrio'?-12.5:46,dNow==='barrio'?14.5:16,'fetch_water');
  else{L.nx=tm+10;return}
  shout(o,'Necesito agua.',2.2);return;
}
if(need==='sueno'){
  if(clerkOnDuty&&L.e>=12&&clerkHandleInPlaceNeed(o,'sueno'))return;
  const home=homeNeedDestination(o);
  if(home){goal(o,home.x,home.z,'sleep',home);shout(o,'Me está venciendo el sueño; voy a casa a acostarme.',2.5)}
  else{goal(o,o.hx,o.hz,'rest');shout(o,'No encuentro mi casa ahora; voy a descansar.',2.5)}
  return;
}
if(need==='toilet'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'toilet'))return;
  const home=NPC_MIND.homeFixtureDestination(o,'toilet');
  const restroom=home||needDestination(o,'sanitario');
  if(restroom){
    if(spotCrowdCount(hs,restroom.x,restroom.z,2.8,o,['toilet','hygiene'])>=1){L.nx=tm+12;return}
    goal(o,restroom.x,restroom.z,'toilet',restroom);shout(o,'Necesito ir al baño; voy a buscar un inodoro.',2.2);return;
  }
}
if(need==='higiene'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'higiene'))return;
  const home=NPC_MIND.homeFixtureDestination(o,'shower');
  const shower=home||needDestination(o,'higiene');
  if(shower&&spotCrowdCount(hs,shower.x,shower.z,2.8,o,['toilet','hygiene'])<1){goal(o,shower.x,shower.z,'hygiene',shower);shout(o,'Voy a buscar una ducha.',2.2);return}
  const bottle=needDestination(o,'comida');
  if(bottle&&venueCrowdCount(hs,bottle.placeId,o)<3){goal(o,bottle.x,bottle.z,'hygiene_bottle',bottle);return}
  L.nx=tm+12;return;
}
if(need==='ropa'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'ropa'))return;
  const laundry=needDestination(o,'lavanderia');
  if(laundry&&spotCrowdCount(hs,laundry.x,laundry.z,2.8,o,['laundry'])<2){goal(o,laundry.x,laundry.z,'laundry',laundry);shout(o,'Tengo la ropa sucia; voy a lavarla.',2.2);return}
  L.nx=tm+12;return;
}
if(need==='temperatura'){
  if(clerkOnDuty){L.comfort=Math.min(100,(L.comfort||0)+15);L.nx=tm+14;return}
  const cool=findShelter(p[0],p[1]);
  if(cool){goal(o,cool[0],cool[1],'cool_off');shout(o,'Voy a coger fresco.',2.2);return}
}
if(!o.clerk&&typeof LIFE!=='undefined'&&LIFE.economicStatus&&LIFE.economicWorkAllowed(o.n)&&L.e>=32&&L.hp>=45&&L.h>=24&&L.thirst>=20&&L.y>=18){
  const economy=LIFE.economicStatus(o.n,o);
  if(economy.motivation>=42){
    const workplace=LIFE.economicWorkplace(o);
    goal(o,workplace.x,workplace.z,'work',workplace);
    shout(o,economy.householdArrears>0?'Tengo que buscar un turno; el hogar debe gastos.':'Voy a buscar un turno para cubrir los gastos de la casa.',2.5);
    return;
  }
}
if(need==='social'||need==='comunicacion'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,need))return;
  const peer=socialPartner(o,hs);
  if(peer){const q=pp(peer),dx=p[0]-q[0],dz=p[1]-q[1],d=Math.hypot(dx,dz)||1;goal(o,q[0]+dx/d*1.6,q[1]+dz/d*1.6,'socialize',peer);return}
  if(need==='social'){
    const place=needDestination(o,'ocio');
    if(place&&venueCrowdCount(hs,place.placeId,o)<3){goal(o,place.x,place.z,'leisure',place);return}
  }else{
    const place=needDestination(o,'internet');
    if(place&&venueCrowdCount(hs,place.placeId,o)<3){goal(o,place.x,place.z,'communicate',place);return}
  }
}
if(need==='entretenimiento'){
  if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'entretenimiento'))return;
  const place=needDestination(o,'ocio');
  if(place&&venueCrowdCount(hs,place.placeId,o)<3){goal(o,place.x,place.z,'leisure',place);return}
}
if(L.hp<35){const home=homeNeedDestination(o);goal(o,home?home.x:o.hx,home?home.z:o.hz,'rest',home||undefined);shout(o,'Me siento mal; voy a descansar en casa.',2.5);return}
if(L.h<25){if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'eat'))return;if(L.m>=8||L.d<200){const meal=needDestination(o,'comida');if(meal&&venueCrowdCount(hs,meal.placeId,o)<3){goal(o,meal.x,meal.z,'eat',meal);shout(o,o.clerk?'¡Vuelvo ahora, voy a comer algo!':'¡Tengo hambre!',2.4)}else{L.nx=tm+15;shout(o,'No encuentro un comercio abierto con comida disponible.',2.5)}}else{const r=hs.filter(q=>q!==o&&q.L.m>40).sort((a,b)=>b.L.m-a.L.m)[0];if(r){const q=pp(r);goal(o,q[0],q[1],'beg',r);shout(o,'¿Me prestas pa comer?',2)}}return}
if(L.e<18){if(clerkOnDuty&&clerkHandleInPlaceNeed(o,'rest'))return;const home=homeNeedDestination(o);goal(o,home?home.x:o.hx,home?home.z:o.hz,home?'sleep':'rest',home||undefined);shout(o,o.clerk?'Cierro un ratico, estoy agotado.':'Estoy muerto de sueño; me voy a acostar.',2.4);return}
if(o.clerk&&tm>L.errCd&&Math.random()<.35){clerkErrand(o);return}
if(L.d>40&&L.m>35&&Math.random()<.5&&o!==M&&!clerkOnDuty){const q=pp(M);goal(o,q[0],q[1],'pay');return}
if(!o.clerk&&Math.random()<.42){
  const localVenues=B.filter(b=>b&&b.int&&!bldClosed(b)&&b.sty===dNow&&venueCrowdCount(hs,b.int.id,o)<3&&
    (['comercial','recreativa','institucional'].includes(b.int.category)||['cafe','comedor','cantina','oasis','colmado_esquina','panaderia','minimarket_centro','colmado_puerto','mercado_playa','heladeria','super_lomas','finca_valle','chiringuito_bahia','colmado_ensanche','comedor_sur','centro_ensanche','resort_bahia','clinica_lomas','cafe_lomas','coop_valle','terminal_norte','parador_norte','chiringuito_bahia','mercado_bahia','panaderia_ensanche','taller_sur','fabrica_sur'].includes(b.int.id)));
  if(localVenues.length){
    const pick=localVenues[(Math.floor(Math.random()*localVenues.length))];
    const side=pick.int.entrySide||'north',slot=((o.k||0)%5-2)*.55;
    const tx=side==='east'?pick.x+pick.w/2+.9:side==='west'?pick.x-pick.w/2-.9:pick.x+slot;
    const tz=side==='south'?pick.z-pick.d/2-.9:side==='north'?pick.z+pick.d/2+.9:pick.z+slot;
    goal(o,tx,tz,'leisure',{placeId:pick.int.id,n:pick.n,district:dNow,x:tx,z:tz});
    return;
  }
}}
function arrive(o,g,dt){const L=o.L,a=g.act,M=NP[2],place=g.tx&&g.tx.placeId?g.tx:null;
if(typeof NPC_SERVICES!=='undefined'&&NPC_SERVICES.handleNpcArrival(o,g))return;
if(a==='eat'||a==='drink'){
  npcShopPurchase(o,g,a);
}
else if(a==='bank'){if(!L.rs)L.rs=tm+6;if(tm>L.rs){L.rs=0;shout(o,'Listo, vuelvo al negocio.',2);done(o)}}
else if(a==='med'){
  const cost=place&&place.cost||10;
  const urgent=L.hp<30||!!L.inj;
  if(L.m<cost&&!urgent){shout(o,'No me alcanza para la consulta; voy a descansar.',2.5);goal(o,o.hx,o.hz,'rest');return}
  const desk=place&&place.building&&place.building.int&&place.building.int.st
    ?place.building.int.st.find(item=>item&&['desk','counter'].includes(item.k))
    :null;
  if(!interactNeedObject(o,g,desk||{n:place&&place.placeName||'consultorio'},'consultarse','interact',2.4))return;
  if(!g.clinicAdmitted&&typeof LIFE!=='undefined'){
    const slot=LIFE.reserveClinicSlot(o.n,place&&place.id||'clinica',100-L.hp+(L.inj?25:0));
    if(!slot.ok){shout(o,`La clínica está llena; me toca esperar (${slot.position} en cola).`,2.5);done(o);return}
    g.clinicAdmitted=1;
  }
  if(!L.rs)L.rs=tm+6;
  if(tm>L.rs){L.rs=0;if(L.m>=cost)L.m-=cost;else if(typeof LIFE!=='undefined')LIFE.economicRecord(o.n).medicalDebt=(LIFE.economicRecord(o.n).medicalDebt||0)+cost;
    L.hp=Math.min(100,L.hp+35);L.e=Math.min(100,L.e+12);L.ill='';L.inj='';L.illnessRest=0;L.injuryRest=0;shout(o,'Me atendieron; ya puedo volver.',2.5);done(o)}
}
else if(a==='pay'){if(L.d>0&&L.m>=Math.min(L.d,40)){const c=Math.min(L.m-5,L.d);L.m-=c;L.d-=c;M.L.m+=c;anm(o,'give',1.8);anm(M,'receive',1.8);shout(o,'¡Aquí tienes, Mikey!',2)}else{argue(M,o,5,['¡Ya venció lo mío!','¡El viernes o te busco!'],['¡Dame hasta mañana!','¡No tengo, Mikey!']);L.d=Math.round(L.d*1.05)}done(o)}
else if(a==='beg'){const d=g.tx;if(d&&d.L.m>25&&Math.random()<.6){d.L.m-=12;L.m+=12;shout(d,'Toma, pero es pa comida.',2);shout(o,'¡Dios te lo pague!',2)}else{if(d)shout(d,'No tengo, mano.',2);if(d&&Math.random()<.2)argue(o,d,4,['¡Eres un tacaño!'],['¡Trabaja, pues!'])}done(o)}
else if(a==='sleep'||a==='rest'&&g.tx&&g.tx.homeBed){startHomeSleep(o,g)}
else if(a==='socialize'){
  const peer=g.tx;
  if(!peer||!peer.vis||peer.sleepTask||peer.L&&peer.L.gl){abandonGoal(o,'target_unavailable');return}
  if(!interactNeedObject(o,g,{n:peer&&peer.n||'conversación'},'conversar','talk',2.2))return;
  if(peer&&peer.L){L.social=Math.min(100,L.social+42);L.communication=Math.min(100,L.communication+24);L.fun=Math.min(100,L.fun+14);peer.L.social=Math.min(100,peer.L.social+20);peer.L.communication=Math.min(100,peer.L.communication+12);peer.L.fun=Math.min(100,peer.L.fun+8);
    const exchange=typeof NPC_MIND!=='undefined'?NPC_MIND.npcToNpcTalk(o.n,peer.n):null;
    if(typeof LIFE!=='undefined'&&LIFE.adjustRel){LIFE.adjustRel(o.n,peer.n,{know:4,aff:2,trust:1});LIFE.adjustRel(peer.n,o.n,{know:4,aff:2,trust:1})}
    if(exchange&&exchange.dialogue&&exchange.dialogue.length>1){
      shout(o,exchange.dialogue[0],2.8);
      afterGame(1.1,()=>{if(peer.vis&&!peer.sleepTask){anm(peer,'talk',2.8);shout(peer,exchange.dialogue[1],2.8)}});
    }else{
      shout(o,`¡Qué bueno hablar un rato con ${peer.n}!`,2.5);
    }
  }
  done(o);
}
else if(a==='leisure'){
  const bench=typeof ST!=='undefined'&&Array.isArray(ST)
    ?ST.filter(item=>item&&['bench_park','bench','chair'].includes(item.k)).sort((x,y)=>Math.hypot(x.x-pp(o)[0],x.z-pp(o)[1])-Math.hypot(y.x-pp(o)[0],y.z-pp(o)[1]))[0]
    :null;
  const object=bench&&Math.hypot(bench.x-pp(o)[0],bench.z-pp(o)[1])<10?bench:{n:place&&place.placeName||'espacio recreativo'};
  if(!interactNeedObject(o,g,object,'sentarse','sit',2.4))return;
  if(object.obj3dId&&typeof OBJ3D!=='undefined'){
    const use=OBJ3D.npcUseObject(o,'exterior',object.obj3dId);
    if(use.ok){
      L.fun=Math.min(100,L.fun+20);L.social=Math.min(100,L.social+8);
      done(o);
      return;
    }
  }
  const cost=place&&place.cost||0;
  if(L.m>=cost){L.m-=cost;L.fun=Math.min(100,L.fun+48);L.social=Math.min(100,L.social+12);L.comfort=Math.min(100,L.comfort+16)}
  done(o);
}
else if(a==='communicate'){
  const device=place&&place.building&&place.building.int&&place.building.int.st
    ?place.building.int.st.find(item=>item&&['desk','computer','router'].includes(item.k))
    :null;
  if(!interactNeedObject(o,g,device||{n:place&&place.placeName||'teléfono'},'conectarse',device&&device.k==='computer'?'use':'phone',2.2))return;
  const district=place&&place.building&&typeof distAt==='function'?distAt(place.building.x,place.building.z):distAt(pp(o)[0],pp(o)[1]);
  const online=typeof INFRA==='undefined'||INFRA.getDistrictNetState(district).status!=='caido';
  if(online&&L.m>=(place&&place.cost||0)){L.m-=place&&place.cost||0;L.communication=Math.min(100,L.communication+45);L.fun=Math.min(100,L.fun+8)}
  else if(!online)shout(o,'La red sigue caída; intentaré más tarde.',2.2);
  done(o);
}
else if(a==='work'){
  if(!g.workUntil){
    const tool=place&&place.building&&place.building.int&&place.building.int.st
      ?place.building.int.st.find(item=>item&&['bench','desk','counter','pump'].includes(item.k))
      :null;
    if(!interactNeedObject(o,g,tool||{n:place&&place.placeName||'puesto de trabajo'},'iniciar_turno','use',2.2))return;
    if(typeof LIFE==='undefined'||!LIFE.beginEconomicShift(o.n)){done(o);return}
    g.workUntil=tm+60;
    return;
  }
  if(tm>=g.workUntil){
    const economy=typeof LIFE!=='undefined'?LIFE.economicStatus(o.n,o):null;
    const pay=economy?Math.round(20+Math.min(14,economy.income<economy.expenses?8:14)):28;
    if(typeof LIFE!=='undefined')LIFE.finishEconomicShift(o.n,pay);
    else L.m+=pay;
    done(o);
  }
}
else if(a==='hygiene'){
  const shower=place&&place.fixture||place&&place.building&&place.building.int&&place.building.int.st
    ?place.fixture||place.building.int.st.find(item=>item&&['shower','sink'].includes(item.k))
    :null;
  if(!interactNeedObject(o,g,shower||{n:place&&place.placeName||'ducha'},'ducharse','wash',2.8))return;
  if(shower&&shower.obj3dId&&place.building.int.id&&typeof OBJ3D!=='undefined'){
    const use=OBJ3D.npcUseObject(o,place.building.int.id,shower.obj3dId);
    if(!use.ok&&use.msg)shout(o,use.msg,2.2);
    done(o);
    return;
  }
  const district=place&&place.building&&typeof distAt==='function'?distAt(place.building.x,place.building.z):'barrio';
  const water=typeof INFRA==='undefined'||INFRA.getBuildingWaterState(district,false).hasWater;
  if(water){const paid=L.m>=3;if(paid)L.m-=3;else if(L.d<200)L.d+=3;L.y=Math.min(100,L.y+(paid?58:24));L.hp=Math.min(100,L.hp+4);done(o)}
  else{if(typeof NPC_MIND!=='undefined')NPC_MIND.remember(NPC_MIND.getMind(o.n,o),'sin_agua','No pude usar la ducha pública porque no había agua.',-1,{placeId:'ducha'});shout(o,'No hay agua en la ducha; compraré agua para asearme.',2.2);L.gl=null;L.nx=tm+3}
}
else if(a==='toilet'){
  const toilet=place&&place.fixture||place&&place.building&&place.building.int&&place.building.int.st
    ?place.fixture||place.building.int.st.find(item=>item&&item.k==='toilet')
    :null;
  if(!interactNeedObject(o,g,toilet||{n:place&&place.placeName||'inodoro'},'ir_al_baño','interact',2.4))return;
  L.toiletDueAt=(S.d||1)*1440+(S.t||0)+4320;
  if(typeof NPC_MIND!=='undefined')NPC_MIND.getMind(o.n,o).toiletDueAt=L.toiletDueAt;
  done(o);
}
else if(a==='laundry'){
  const machine=place&&place.fixture||place&&place.building&&place.building.int&&place.building.int.st
    ?place.fixture||place.building.int.st.find(item=>item&&(item.k==='washer'||/lavadora/i.test(item.n||'')))
    :null;
  const district=place&&place.building&&typeof distAt==='function'?distAt(place.building.x,place.building.z):'barrio';
  const powered=!place||!place.building||typeof hasPower!=='function'||hasPower(place.building.int.id,place.building.sty);
  const watered=typeof INFRA==='undefined'||!INFRA.getBuildingWaterState||INFRA.getBuildingWaterState(district,false).hasWater;
  if(!machine||!powered||!watered){
    const mind=typeof NPC_MIND!=='undefined'?NPC_MIND.getMind(o.n,o):null;
    if(mind)NPC_MIND.remember(mind,!watered?'sin_agua':'agotado',`No pude lavar la ropa en ${place&&place.placeName||'la lavandería'}.`,-1,{placeId:place&&place.placeId});
    shout(o,!watered?'No hay agua para lavar.':'La lavadora no está disponible.',2.2);L.gl=null;L.nx=tm+12;return;
  }
  if(!interactNeedObject(o,g,machine||{n:place&&place.placeName||'lavadora'},'lavar_ropa','wash',3))return;
  const cost=place&&place.cost||5;
  if(L.m<cost){shout(o,'No me alcanza para la lavandería; volveré cuando tenga dinero.',2.2);L.gl=null;L.nx=tm+12;return}
  L.m-=cost;
  L.clothesDirty=0;
  L.clothesDaysSame=0;
  L.clothesLastDay=S.d||1;
  if(typeof NPC_MIND!=='undefined'){
    const mind=NPC_MIND.getMind(o.n,o);
    mind.clothes.dirty=0;mind.clothes.daysSame=0;mind.clothes.lastDay=S.d||1;
  }
  done(o);
}
else if(a==='hygiene_bottle'){
  npcShopPurchase(o,g,a);
}
else if(a==='rest'){
  L.e=Math.min(100,L.e+3*dt);L.hp=Math.min(100,L.hp+1.2*dt);
  if(L.ill){L.illnessRest+=dt;if(L.illnessRest>90&&L.hp>55){L.ill='';L.illnessRest=0}}
  if(L.inj){L.injuryRest+=dt;if(L.injuryRest>65&&L.hp>55){L.inj='';L.injuryRest=0}}
  if(!L.rs)L.rs=tm+(L.ill?30:L.inj?25:10);
  if(tm>L.rs){L.rs=0;L.e=Math.max(L.e,65);L.hp=Math.max(L.hp,60);done(o)}
}
else if(a==='shelter'){L.comfort=Math.min(100,L.comfort+8*dt);if(RAIN<.15){o.sp=o.clerk?1.55:1.4;done(o)}}
else if(a==='cool_off'){anm(o,'tired',2.5);L.comfort=Math.min(100,L.comfort+2.5*dt);if(!BLK){done(o)}else{if(!L.rs)L.rs=tm+14;if(tm>L.rs){L.rs=0;done(o)}}}
else if(a==='fetch_water'){if(!L.rs)L.rs=tm+8;anm(o,'use',2);if(tm>L.rs){L.rs=0;L.thirst=Math.min(100,L.thirst+32);shout(o,'Conseguí algo de agua pa resolver.',2.2);done(o)}}
else if(a==='flee_bank'||a==='flee_robbery'){o.mv=0}
else if(a==='watch'){if(tm>g.tx||!ACC.length)done(o)}else if(a==='back'){L.gl=null;L.lastDecision='rutina_normal';if(o.t0){o.t=o.t0;o.t0=null}if(typeof NPC_MIND!=='undefined')NPC_MIND.getMind(o.n,o).lastDecision='rutina_normal'}}
function bump(a,b){a.bc=b.bc=tm+4;anm(a,'hit',.5);anm(b,'hit',.5);variedShout(a,'choque_persona',['¡Fíjate!','¡Ey, mira por dónde vas!','¡Ay, cuidado ahí!','¡Casi me tumbas!'],1.5);variedShout(b,'choque_persona',['¡Ay, cuidado!','¡Oye, suave!','¡Mira por dónde caminas!','¡Tú me empujaste!'],1.5);const k=a.t==='kid'?a:b.t==='kid'?b:null;if(k&&Math.random()<.5)trip(k);else if(Math.random()<.2)argue(a,b,4,['¡Mira por dónde caminas!','¡Fíjate, manín!','¡Casi me tumbas!'],['¡Tú me empujaste!','¡Iba mirando, loco!','¡Suave, que no hay que pelear!'], 'discusion_choque')}
function knockH(h,v){h.L.hp=Math.max(0,h.L.hp-20);h.L.inj=h.L.hp<40?'fractura':'golpe';h.L.injuryRest=0;tumble(h,3.5);variedShout(h,'atropello_victima',['¡Ay, me pegó!','¡Diache, me diste!','¡Llamen a alguien, me duele!','¡Mira cómo me dejaste!'],3);v.hold=8;v.v=0;variedShout(v,'atropello_conductor',['¡Se me atravesó!','¡Frena, frena!','¡Ay, no lo vi!','¡Qué lío, déjame ver si está bien!'],3);if(v.t==='moto')v.dn=tm+8;news(`${h.n} fue atropellado por un ${v.t==='moto'?'motorista':'vehículo'}.`);const p=pp(h);spawnAmb(p[0],p[1],'¡Atropello en la calle!');witAt(p[0],p[1],['¡Lo atropellaron!','¡Llamen a alguien!','¡Oye, busca una ambulancia!','¡Tenía que venir más despacio!'],'testigo_atropello')}
function summarizeNpcLife(o,dt){
const L=o.L,scale=o.vis?1:.7,pos=pp(o),indoors=!!bldAt(pos[0],pos[1],.1);
L.h=Math.max(0,L.h-.06*dt);L.e=Math.min(100,Math.max(0,L.e-.04*dt+(!o.vis ? .34*dt : 0)));
L.clothesDirty=Math.min(100,(L.clothesDirty||0)+dt*(L.gl&&L.gl.act==='work'?.07:.035));
if(L.clothesLastDay!==S.d){const days=Math.max(1,(S.d||1)-(L.clothesLastDay||S.d||1));L.clothesDaysSame=(L.clothesDaysSame||0)+days;L.clothesDirty=Math.min(100,L.clothesDirty+days*5);L.clothesLastDay=S.d||1}
L.thirst=Math.max(0,L.thirst-.035*dt*scale);L.y=Math.max(0,L.y-(.015+(L.clothesDirty>50?.008:0))*dt*scale);
L.social=Math.max(0,L.social-(.008+(L.extro||50)*.00004)*dt*scale);L.fun=Math.max(0,L.fun-.008*dt*scale);L.communication=Math.max(0,L.communication-.005*dt*scale);
const hour=S.t/60,ambient=30+(hour>=10&&hour<17?3:0)-RAIN*5;
if(ambient>30&&!indoors)L.comfort=Math.max(0,L.comfort-(ambient-30)*.008*dt*scale);else L.comfort=Math.min(100,L.comfort+(indoors?.008:.003)*dt);
L.m+=L.inc*dt;
if(!L.ill&&(L.y<12||L.thirst<8)&&Math.random()<dt*.00012){L.ill='fiebre';L.illnessRest=0}
if(L.ill){L.hp-=.025*dt;L.e=Math.max(0,L.e-.01*dt)}
if(L.inj)L.hp-=.008*dt;
if(L.h<=0||L.e<=0||L.thirst<=0)L.hp-=.12*dt;else if(L.h>40&&L.e>25&&!L.ill)L.hp=Math.min(100,L.hp+.02*dt);
if(L.hp<=0){L.hp=30;L.h=40;L.e=40;L.thirst=35;L.gl=null;o.sleepTask=null}
if(o.sleepTask){
  o.sleepTask.elapsed+=dt;
  L.e=Math.min(100,L.e+3*dt);
  L.hp=Math.min(100,L.hp+.25*dt);
  if(o.sleepTask.elapsed>=14||L.e>=82){
    o.sleepTask=null;
    L.e=Math.max(65,L.e);
    L.gl={x:o.hx,z:o.hz,act:'back'};
    const mind=S.npcMind&&S.npcMind.agents&&S.npcMind.agents[o.n];
    if(mind)mind.lastDecision='despertar_en_casa';
  }
}
if(L.gl&&Math.hypot(pos[0]-L.gl.x,pos[1]-L.gl.z)<1.35)arrive(o,L.gl,dt)
}
function life(dt){if(typeof bankWitnessTick==='function')bankWitnessTick();const hs=humans();
if(S.d!==lastD){if(lastD){hs.forEach(o=>{o.L.d=Math.round(o.L.d*1.04)});const w=hs.filter(o=>!o.L.gl&&o.L.d>70&&o!==NP[2]).sort((a,b)=>b.L.d-a.L.d)[0];if(w){const q=pp(NP[2]);goal(w,q[0],q[1],'pay');news(`Mikey fue a cobrarle a ${w.n}.`)}}lastD=S.d}
for(const o of hs){if(typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive()&&STREET_FIGHT_ENGINE.session.enemy.actor===o)continue;const step=typeof WORLD_ACTIVITY!=='undefined'?WORLD_ACTIVITY.simulationStep(o,dt):{dt,detailed:true};if(!step)continue;if(!step.detailed){summarizeNpcLife(o,step.dt);continue}const stepDt=step.dt;showNextNpcSpeech(o);const L=o.L,sl=!o.vis,pos0=pp(o),indoors=!!bldAt(pos0[0],pos0[1],.1),scale=sl?.7:1;
L.h=Math.max(0,L.h-.06*stepDt);L.e=Math.min(100,Math.max(0,L.e-.04*stepDt+(sl?.34*stepDt:0)));
L.clothesDirty=Math.min(100,(L.clothesDirty||0)+stepDt*(L.gl&&L.gl.act==='work'?.07:.035));
if(L.clothesLastDay!==S.d){const days=Math.max(1,(S.d||1)-(L.clothesLastDay||S.d||1));L.clothesDaysSame=(L.clothesDaysSame||0)+days;L.clothesDirty=Math.min(100,L.clothesDirty+days*5);L.clothesLastDay=S.d||1}
L.thirst=Math.max(0,L.thirst-.035*stepDt*scale);L.y=Math.max(0,L.y-(.015+(L.clothesDirty>50?.008:0))*stepDt*scale);
L.social=Math.max(0,L.social-(.008+(L.extro||50)*.00004)*stepDt*scale);L.fun=Math.max(0,L.fun-.008*stepDt*scale);L.communication=Math.max(0,L.communication-.005*stepDt*scale);
const hour=S.t/60,ambient=30+(hour>=10&&hour<17?3:0)-RAIN*5;
if(ambient>30&&!indoors)L.comfort=Math.max(0,L.comfort-(ambient-30)*.008*stepDt*scale);else L.comfort=Math.min(100,L.comfort+(indoors?.008:.003)*stepDt);
L.m+=L.inc*stepDt;
if(!L.ill&&(L.y<12||L.thirst<8)&&Math.random()<stepDt*.00012){L.ill='fiebre';L.illnessRest=0;if(!sl)shout(o,'Me está subiendo la fiebre...',2.5)}
if(L.ill){L.hp-=.025*stepDt;L.e=Math.max(0,L.e-.01*stepDt)}
if(L.inj)L.hp-=.008*stepDt;
if(L.h<=0||L.e<=0||L.thirst<=0)L.hp-=.12*stepDt;else if(L.h>40&&L.e>25&&!L.ill)L.hp=Math.min(100,L.hp+.02*stepDt);
if(L.hp<=0){L.hp=30;L.h=40;L.e=40;L.thirst=35;L.gl=null;o.sleepTask=null;tumble(o,8);shout(o,'¡Me siento mal!',4);news(`${o.n} se desmayó.`);const p=pp(o);witAt(p[0],p[1],[`¡Se desmayó ${o.n}!`,'¡Ayuda, se cayó!'])}
if(o.sleepTask){
  o.sleepTask.elapsed+=stepDt;
  L.e=Math.min(100,L.e+3*stepDt);
  L.hp=Math.min(100,L.hp+.25*stepDt);
  if(o.sleepTask.elapsed>=14||L.e>=82){
    o.sleepTask=null;
    L.e=Math.max(65,L.e);
    L.gl={x:o.hx,z:o.hz,act:'back'};
    if(typeof NPC_MIND!=='undefined')NPC_MIND.getMind(o.n,o).lastDecision='despertar_en_casa';
    shout(o,'Desperté después de descansar en mi cama.',2.2);
  }
  if(o.sleepTask)continue;
}
if(L.gl){const g=L.gl;
if(g.act==='beg'||g.act==='socialize'){if(!g.tx||g.act==='socialize'&&(!g.tx.L||!g.tx.vis||g.tx.sleepTask||g.tx.L.gl)){abandonGoal(o,'target_gone');continue}const q=pp(g.tx);if(g.act==='beg'){g.x=q[0];g.z=q[1]}else{const dx=pp(o)[0]-q[0],dz=pp(o)[1]-q[1],d=Math.hypot(dx,dz)||1;g.x=q[0]+dx/d*1.6;g.z=q[1]+dz/d*1.6}}
// Rutinas inteligentes: abandonar si el negocio destino está cerrado/sin luz, sin dinero o emergencia
if(['eat','drink','bank','med','hygiene','hygiene_bottle','toilet','laundry','leisure','communicate'].includes(g.act)){
  const gb=g.tx&&g.tx.building||bldAt(g.x,g.z,.8);
  if(gb&&gb.int){const st0=gb.int.st&&gb.int.st.find(s=>s.seller);const openOk=!bldClosed(gb)&&(!st0||servingSeller(st0.seller,st0.x,st0.z));const pwrOk=typeof hasPower!=='function'||hasPower(gb.int.id,gb.sty);
    if(!openOk&&!isShopOwner(o,gb)&&Math.hypot(pp(o)[0]-g.x,pp(o)[1]-g.z)<5.5){shout(o,'Está cerrado, vuelvo luego.',2.2);abandonGoal(o,'closed');continue}
    if(!pwrOk&&(g.act==='bank'||g.act==='communicate')&&Math.hypot(pp(o)[0]-g.x,pp(o)[1]-g.z)<4.5){shout(o,'Sin sistema eléctrico aquí...',2.2);abandonGoal(o,'no_power');continue}}
  if(g.act==='eat'&&L.m<8&&L.d>=200){shout(o,'No me alcanza ni pa comer...',2.2);abandonGoal(o,'no_money');continue}
}
const p=pp(o);if(Math.hypot(p[0]-g.x,p[1]-g.z)<1.35)arrive(o,g,stepDt)}else if(tm>L.nx){L.nx=tm+(sl?12:3);decide(o,hs)}}
const hv=hs.filter(o=>o.vis&&(typeof WORLD_ACTIVITY==='undefined'||WORLD_ACTIVITY.collisionRelevant(o)));for(let i=0;i<hv.length;i++)for(let j=i+1;j<hv.length;j++){const a=hv[i],b=hv[j],pa=pp(a),pb=pp(b),dx=pb[0]-pa[0],dz=pb[1]-pa[1];if(Math.abs(dx)>.9||Math.abs(dz)>.9)continue;const d=Math.hypot(dx,dz);if(d<.85){const ov=.85-d,ang=d<=.01?(((a.k||i)-(b.k||j))*1.7+.4):0,ux=d>.01?dx/d:Math.cos(ang),uz=d>.01?dz/d:Math.sin(ang);const aPin=!!(a.clerk&&!a.mv),bPin=!!(b.clerk&&!b.mv);if(aPin&&bPin)continue;if(aPin||(b.mv&&!a.mv))movo(b,ux*ov,uz*ov);else if(bPin||(a.mv&&!b.mv))movo(a,-ux*ov,-uz*ov);else{movo(a,-ux*ov/2,-uz*ov/2);movo(b,ux*ov/2,uz*ov/2)}if((a.mv||b.mv)&&!(a.bc>tm)&&!(b.bc>tm))bump(a,b)}}
const activeTraffic=typeof WORLD_ACTIVITY==='undefined'?TR:TR.filter(v=>{const tier=WORLD_ACTIVITY.tierFor(v);return tier==='full'||tier==='medium'});
for(const v of activeTraffic){if(v.t==='moto'&&!(v.dis>tm)&&Math.random()<dt*.004)v.dis=tm+3}
for(let i=0;i<activeTraffic.length;i++){const a=activeTraffic[i];if(a.st==='parked')continue;const zx=a.ax==='z',ax=(zx?a.wd:a.len)/2,az=(zx?a.len:a.wd)/2;
for(let j=i+1;j<activeTraffic.length;j++){const b=activeTraffic[j];if(b.st==='parked'||a.cd>tm||b.cd>tm||(a.v<1.2&&b.v<1.2))continue;const zb=b.ax==='z',bx2=(zb?b.wd:b.len)/2,bz2=(zb?b.len:b.wd)/2,dx=a.x-b.x,dz=a.z-b.z,px=ax+bx2-Math.abs(dx),pz=az+bz2-Math.abs(dz);
if(px>0&&pz>0){const pen=Math.min(px,pz),rv=Math.abs(a.v-b.v)+(a.ax!==b.ax?Math.max(a.v,b.v)*.6:0),sev=rv*Math.min(1,pen/.55);
if(px<pz){const sg=dx>=0?1:-1,mv=px*.55;a.x+=sg*mv;b.x-=sg*mv;if(a.ax==='x')a.pos=a.x;if(b.ax==='x')b.pos=b.x}
else{const sg=dz>=0?1:-1,mv=pz*.55;a.z+=sg*mv;b.z-=sg*mv;if(a.ax==='z')a.pos=a.z;if(b.ax==='z')b.pos=b.z}
if(sev>1.3)tcrash2(a,b,sev);else{a.v*=.65;b.v*=.65;a.cd=b.cd=tm+1.5}}}
if(a.v>=4.0){for(const h of hv){const q=pp(h);if((h.at>tm&&['down','fall'].includes(h.aa)))continue;const dx=q[0]-a.x,dz=q[1]-a.z,ah=(zx?dz:dx)*a.dir;
if(Math.abs(dx)<ax+.18&&Math.abs(dz)<az+.18&&ah>-.2){knockH(h,a);openAcc([a],6,{vic:h});break}
const lt=Math.abs(zx?dx:dz);if(ah>0&&ah<5&&lt<a.wd/2+1&&!(h.dg>tm)){h.dg=tm+2;if(Math.random()<(a.dis>tm?.5:.95)){anm(h,'dodge',.9);shout(h,'¡CUIDADO!',1.5);const s2=(zx?dx:dz)>=0?1:-1;movo(h,zx?s2*1.8:0,zx?0:s2*1.8)}}}}
if(!riding&&!upFloor&&!(pl.stun>tm)&&Math.abs(pl.x-a.x)<ax+.15&&Math.abs(pl.z-a.z)<az+.15){const alP=(zx?(pl.z-a.z):(pl.x-a.x))*a.dir;if(a.v>=4.4&&alP>-.25){tumble(pl,3);pl.stun=tm+5;S.hp-=Math.round(8+a.v);a.hold=6;a.v=0;shout(a,'¡Se me atravesó!',3);toast('¡Un vehículo te atropelló!');news('Alguien fue atropellado en la calle.')}else if(a.v>.5&&!(a.sht>tm)){a.v*=.4;shout(a,'¡Cuidado, mano!',1.5)}}}}
// ---------- Accidentes: gravedad, bajarse del carro, cómo se resuelven ----------
const ACC=[],PD=[];LO[200]={hs:'cap',hc:'#1a1410',bd:'mustache',sk:'#c68642',pe:2,cc:'#1d3557'};
function mkPed(v){const zx=v.ax==='z',sd=(v.wd||1)/2+.8,p={x:v.x+(zx?sd:-.3),z:v.z+(zx?-.3:sd),k:100+PD.length+(v.k||0),c:v.c,v,mv:0,fx:1,tg:null,sp:2.2,n:'el conductor'};PD.push(p);return p}
function mkAgent(x,z){const p={x,z,k:200,c:'#1d3557',mv:0,fx:1,tg:null,sp:3,n:'el agente'};PD.push(p);return p}
function pedTick(dt){for(let i=PD.length-1;i>=0;i--)if(!PD[i]||PD[i].gone)PD.splice(i,1);for(const q of PD){if(q.waitUntil){q.mv=0;q.fm='f';if(tm>=q.waitUntil){q.waitUntil=0;if(q.cb){const f=q.cb;q.cb=null;f()}}continue}
if(q.tg){const dx=q.tg.x-q.x,dz=q.tg.z-q.z,d=Math.hypot(dx,dz);if(d>.55)navStep(q,q.tg.x,q.tg.z,q.sp,dt);else{q.mv=0;q.bk=false;q.fm='f';q.tg=null;if(q.cb){const f=q.cb;q.cb=null;f()}}}}
for(let i=PD.length-1;i>=0;i--)if(PD[i].gone)PD.splice(i,1);for(const a of ACC.slice())if(!a.res&&!cur&&tm>a.end)finishAcc(a)}
function openAcc(vs,sev,opt){opt=opt||{};const acc={vs,sev,x:vs[0].x,z:vs[0].z,peds:[],end:tm+35,res:0,pl:opt.pl,vic:opt.vic};ACC.push(acc);
vs.forEach(v=>{if(v.t==='bici')return;v.hold=999;v.v=0;v.out=0;if(v.t==='moto')v.dn=tm+999});news('Hubo un accidente en la calle.');
humans().forEach(o=>{if(!o.vis||o.L.gl)return;const p=pp(o);if(Math.hypot(p[0]-acc.x,p[1]-acc.z)<16&&Math.random()<.45){goal(o,acc.x+(Math.random()-.5)*5,acc.z+2+Math.random()*2,'watch',tm+30);variedShout(o,'miron_accidente',['¡Un accidente!','¡Vamos a ver qué pasó!','¡Se formó el lío!','¡Ojalá no haya nadie herido!'],2)}});
afterGame(1.5,()=>exitCars(acc));afterGame(40,()=>{vs.forEach(v=>{if(acc.res&&v.out)return;if(acc.res){v.hold=0;v.dn=0;v.out=0}})})}
function exitCars(acc){if(acc.res)return;acc.vs.forEach(v=>{if(v.t==='bici')return;const p=mkPed(v);v.out=p;acc.peds.push(p);anm(p,'dazed',1.2)});const p0=acc.peds[0];if(!p0)return;
if(acc.pl){p0.tg={x:pl.x+(p0.x<pl.x?-1.3:1.3),z:pl.z+.4};p0.sp=3;p0.cb=()=>{shout(p0,'¡¿Tú no tienes ojos?!',2.5);anm(p0,'argue',4);afterGame(.9,()=>{if(!cur&&!acc.res)accDlg(acc,p0)})};return}
if(acc.vic){const q=pp(acc.vic);p0.tg={x:q[0]+1,z:q[1]+.5};p0.cb=()=>{shout(p0,'¿Estás bien?',2);afterGame(2.5,()=>resolveNPC(acc))};return}
const p1=acc.peds[1];if(p1)argue(p0,p1,6,['¡Tú no tienes ojos, mano!','¿Tú sabes con quién tú estás hablando?','¡Eso es un carro nuevo, mi hermano!'],['¡Tú frenaste de golpe, loco!','¡Yo lo arreglo con mi compadre!','¡Llama a tu primo el abogado!']);afterGame(7.5,()=>resolveNPC(acc))}
function finishAcc(acc){if(acc.fin)return;acc.fin=1;acc.res=1;const i=ACC.indexOf(acc);if(i>=0)ACC.splice(i,1);acc.peds.forEach(p=>{p.tg={x:p.v.x,z:p.v.z};p.cb=()=>{p.gone=1;const v=p.v;v.out=0;v.hold=0;v.dn=0;v.cd=tm+8;if(v.st==='drive'){v.pos=clamp(v.pos+v.dir*.7,v.mn,v.mx);if(v.ax==='z')v.z=v.pos;else v.x=v.pos}}});afterGame(15,()=>acc.vs.forEach(v=>{v.hold=0;v.dn=0;v.out=0;v.cd=tm+8}))}
function resolveNPC(acc){if(acc.res)return;const p0=acc.peds[0],o=acc.peds[1]||acc.vic,r=Math.random();if(!p0||!o){finishAcc(acc);return}
if(r<.5){shout(p0,'¿Cuánto es?',2);shout(o,'¡Dame dos mil y no pasó nada!',2.5);afterGame(3,()=>{anm(p0,'cheer',1.5);anm(o,'cheer',1.5);news('Los del accidente se arreglaron entre ellos.');finishAcc(acc)})}
else if(r<.75){const ax=Math.abs(acc.x)<4,ag=mkAgent(ax?acc.x+3.8:acc.x-22,ax?acc.z-22:acc.z+3.8);ag.tg={x:acc.x+1.5,z:acc.z+1.2};ag.cb=()=>{shout(ag,'¡Esos papeles!',2);argue(ag,p0,4,['¡Esto es una infracción!'],['¡Déle, agente, resuélvame!']);afterGame(4.5,()=>{news('El agente de la AMET «arregló» el asunto.');ag.tg={x:acc.x+(ax?30:0),z:acc.z+(ax?0:30)};ag.cb=()=>{ag.gone=1};finishAcc(acc)})}}
else if(r<.9){anm(p0,'punch',6);anm(o,'punch',6);shout(p0,'¡Ahora sí!',2);news('Un accidente terminó en pelea.');witAt(acc.x,acc.z,['¡Pelea!','¡Sepárenlos!']);afterGame(6.5,()=>finishAcc(acc))}
else{shout(p0,'¡Ahí te ves!',2);p0.sp=4;news('Un conductor se dio a la fuga.');finishAcc(acc)}}
function endPl(acc,msg){finishAcc(acc);return msg}
function accDlg(acc,p){const cost=Math.round(acc.sev*22+30),o={n:'Accidente',d:'El conductor se bajó gritando: «¿Tú sabes con quién te metiste? ¡Esto lo arreglamos aquí mismo o llamo al agente!»',lock:()=>!acc.fin,o:()=>acc.fin?[]:[
[`Arreglar en el momento ($${cost})`,()=>{if(S.m<cost)return 'No te alcanza el dinero.';S.m-=cost;H('g',2);anm(p,'cheer',2);shout(p,'¡Ahora sí hablamos!',2);return endPl(acc,'Pagaste $'+cost+' y se acabó el lío.')}],
['Pedir disculpas',()=>{if(acc.sev<4&&Math.random()<.5){H('g',1);return endPl(acc,'«Todo bien, hermano, pero ten cuidado».')}return 'El conductor sigue molesto: «Pide perdón con dinero».'}],
['Discutir',()=>{H('g',-2);if(Math.random()<.45)return endPl(acc,'Discuten tanto que el conductor se cansa y se va.');anm(p,'punch',2.5);S.hp-=6;anm(pl,'hit',1.5);return 'El conductor te suelta una trompada. Sigues en el lío.'}],
['Esperar al agente',()=>{if(S.car&&S.vs.car.glove.includes('papeles'))return endPl(acc,'Muestras tus papeles y seguro de la guantera. El agente refunfuña y te deja seguir sin pagar.');const c=Math.round(cost*1.4);if(S.m<c)return 'El agente pide $'+c+' de «colaboración» y no los tienes.';S.m-=c;return endPl(acc,'El agente de la AMET llegó, anotó algo y se llevó $'+c+'.')}],
['Darte a la fuga',()=>{H('p',-8);H('g',-8);addCrime(2,'Fuga de accidente',55,true);shout(p,'¡Agarren a ese!',3);wit(['¡Se escapó!','¡Agarren al motorista!']);return endPl(acc,'Aceleras y te vas. La policía abre expediente por fuga.')}]]};show(o)}
function crash2(q,imp,sev){const v=riding,bk=v.t!=='car',lv=sev<4?'leve':sev<8?'medio':'fuerte';q.v=0;q.cd=tm+8;if(v.t!=='bici'){const stV=S.vs[v.t],armK=stV.armor?.65:1;stV.eng=Math.max(0,stV.eng-sev*2.6*armK);stV.tir=Math.max(0,stV.tir-sev*1.4*armK);if(stV.eng<=5||stV.tir<=5)v.on=false}
shout(q,sev<4?['¡Ey, cuidado!','¡Me rayaste, mano!'][Math.random()*2|0]:['¡Mira por dónde vas!','¡Ay, mi carro!','¡Te vas a matar, mano!'][Math.random()*3|0],3);H('g',-2);S.hp-=Math.round(sev*(bk?1.4:.6));S.e=Math.max(0,S.e-5);vel=-vel*.2;
if(sev>=7){addMedicalAilment('fractura',92,'choque vehicular');addMedicalAilment('hematoma',70,'choque vehicular');spawnAmb(pl.x,pl.z,'¡Choque grave, ambulancia en camino!')}else if(sev>=4.5){addMedicalAilment('golpe',50,'choque vehicular');addMedicalAilment('hematoma',55,'choque vehicular')}
if(bk&&sev>=4)fall();else if(bk){anm(pl,'hit',.6);toast('¡Casi te caes! Rozaste un carro.')}else{toast('¡Choque '+lv+'!');if(sev>8)v.on=false}
if(sev>=2.5){news('Hubo un choque en la calle.');openAcc([q],sev,{pl:1})}else q.hold=1.5}
function tcrash2(a,b,sev){a.cd=b.cd=tm+10;a.v=0;b.v=0;if(sev<2.4){a.hold=1.8;b.hold=1.8;shout(a,'¡Ey, cuidado!',2);shout(b,'¡Me rayaste!',2);return}if(sev>=3.2){a.smoke=b.smoke=tm+20;a.spark=b.spark=tm+1.4}shout(a,'¡Ciego!',2.2);shout(b,'¡Mira por dónde vas!',2.2);openAcc([a,b],sev,{})}
const CHARACTER_ANIMATIONS=Object.freeze({idle:0,walk:0,run:0,sit:0,lie:0,crouch:0,tired:0,dance:4,think:3,eat:2.6,drink:2.2,sleep:5,talk:3,doubt:2.8,cheer:2.5,use:2.4,interact:2.4,receive:1.8,give:1.8,wave:2,handshake:2,phone:3,carry:3,pay:2,shower:3,cook:3,wrench:3,hammer:3,sweep:3,laundry:3,wash:2.6,counter:0,swim:0,block:0.6,aim:0,smoke:3,punch:1,hit:1,down:3,fall:1,dazed:2,argue:2,dodge:1,panic:4,slam:1,knock:1,ride:0,sf_stance:0.5,sf_jab_l:0.45,sf_cross_r:0.65,sf_body_l:0.55,sf_body_r:0.65,sf_hook_l:0.72,sf_hook_r:0.78,sf_uppercut:0.82,sf_charge_l:0.96,sf_charge_r:1.06,sf_shove:0.56,sf_feint:0.28,sf_guard_hi:0.7,sf_guard_lo:0.7,sf_dodge_l:0.38,sf_dodge_r:0.38,sf_lean_back:0.36,sf_step_back:0.36,sf_hit_hi:0.36,sf_hit_lo:0.36,sf_stunned:0.75,sf_fatigued:1.15,sf_knockdown:2.0,sf_surrender:2.0,sf_counter:0.5});
const UPPER_BODY_ANIMATIONS=new Set(['wave','talk','phone','drink','eat','smoke','pay','give','receive','cheer','use','interact','carry','aim','doubt','think','argue','block']);
const STATIONARY_ANIMATIONS=new Set(['sit','lie','sleep','dance','shower','cook','wrench','hammer','sweep','laundry','wash','counter','swim']);
function anm(o,a,d){if(!o||!a||((o.t==='dog'||o.species)&&['talk','wave','handshake'].includes(a)))return false;const key=Object.hasOwn(CHARACTER_ANIMATIONS,a)?a:'use';o.aa=key;o.at=tm+(Number.isFinite(d)&&d>0?d:CHARACTER_ANIMATIONS[key]||1);return true}
function cancelStationaryAnim(o){if(!o||!(o.at>tm))return false;if(STATIONARY_ANIMATIONS.has(o.aa)){o.aa='';o.at=0;return true}return false}
function resolveEntityAnim(o,opts){
  const cfg=opts||{},mv=!!(cfg.mv!==undefined?cfg.mv:o&&o.mv),talking=!!cfg.talking;
  const activeTimed=o&&o.at>tm&&o.aa&&Object.hasOwn(CHARACTER_ANIMATIONS,o.aa)?o.aa:'';
  if(activeTimed==='down'||activeTimed==='fall')return activeTimed;
  if(cfg.riding)return 'ride';
  if(cfg.inWater&&o&&o.t==='swim')return 'swim';
  if(activeTimed){
    if(mv&&STATIONARY_ANIMATIONS.has(activeTimed)){o.aa='';o.at=0}
    else if(activeTimed==='swim'&&!cfg.inWater){o.aa='';o.at=0}
    else return activeTimed;
  }
  if(cfg.aiming)return 'aim';
  const persistentPose=cfg.pose!==undefined?cfg.pose:(o&&o.pose)||'';
  if(persistentPose&&Object.hasOwn(CHARACTER_ANIMATIONS,persistentPose)){
    if(!(mv&&(persistentPose==='sit'||persistentPose==='lie'||persistentPose==='sleep')))return persistentPose;
  }
  if(cfg.rushing&&mv)return 'run';
  if(cfg.tired)return 'tired';
  if(mv)return cfg.sprinting?'run':'walk';
  if(talking)return 'talk';
  if(o&&o.t==='sit')return 'sit';
  const sched=cfg.schedAct!==undefined?cfg.schedAct:(o&&o.sAct)||'';
  if(sched&&Object.hasOwn(CHARACTER_ANIMATIONS,sched))return sched;
  if(cfg.defaultAct&&Object.hasOwn(CHARACTER_ANIMATIONS,cfg.defaultAct))return cfg.defaultAct;
  return 'idle';
}
initLife();applyPlayerLook();
function limb(u,x,y,a,kb,l,wd,col,shoe,dim,pantsStyle,shoeStyle,skin){ctx.save();ctx.translate(x*u,y*u);const l1=l*.52,l2=l*.5;ctx.rotate(a);ctx.fillStyle=dim?sh(col,.76):col;ctx.beginPath();ctx.roundRect?ctx.roundRect(-wd*u/2,-.03*u,wd*u,(l1+.05)*u,wd*u*.4):ctx.rect(-wd*u/2,0,wd*u,l1*u);ctx.fill();ctx.stroke();
if(pantsStyle==='shorts'||pantsStyle==='skirt'){ctx.fillStyle=col;ctx.fillRect(-wd*u*.56,0,wd*u*1.12,l1*u*.45);ctx.fillStyle=dim?sh(skin||'#c68642',.8):(skin||'#c68642');ctx.fillRect(-wd*u*.42,l1*u*.45,wd*u*.84,l1*u*.52)}
else if(pantsStyle==='cargo'){ctx.fillStyle=sh(col,1.25);ctx.fillRect(-wd*u*.53,l1*u*.5,wd*u*1.06,l1*u*.28)}
ctx.translate(0,l1*u);ctx.rotate(kb);ctx.beginPath();ctx.roundRect?ctx.roundRect(-wd*u*.46,-.02*u,wd*u*.92,(l2+.02)*u,wd*u*.35):ctx.rect(-wd*u*.46,0,wd*u*.92,l2*u);ctx.fill();ctx.stroke();
if(shoe){const sx=-wd*u*.45-(DR<0?.13*u:0);ctx.fillStyle=dim?sh(shoe,.8):shoe;ctx.beginPath();const boot=shoeStyle==='boots',sandal=shoeStyle==='sandals';ctx.roundRect?ctx.roundRect(sx,(l2-(boot?.22:.11))*u,(wd+.13)*u,(boot?.26:sandal?.09:.15)*u,.05*u):ctx.rect(sx,(l2-.11)*u,(wd+.13)*u,.15*u);ctx.fill();ctx.stroke();if(!sandal){ctx.fillStyle=shoeStyle==='loafers'?'#d6bc9a':'#fff';ctx.fillRect(sx,(l2+.01)*u,(wd+.13)*u,.035*u)}}ctx.restore()}
function arm(u,sx,a1,a2,sl,skin,tool,dim,offX){const ox=offX!==undefined?offX:.13,bare=sl===skin;ctx.save();ctx.translate(sx*ox*u,-1.24*u);ctx.rotate(-DR*a1);ctx.fillStyle=dim?sh(sl,.78):sl;ctx.beginPath();ctx.roundRect?ctx.roundRect((bare?-.072:-.08)*u,-.03*u,(bare?.144:.16)*u,.38*u,.07*u):ctx.rect(-.08*u,0,.16*u,.36*u);ctx.fill();ctx.stroke();ctx.translate(0,.34*u);ctx.rotate(-DR*a2);ctx.fillStyle=dim?sh(skin,.84):skin;ctx.beginPath();ctx.roundRect?ctx.roundRect(-.065*u,-.02*u,.13*u,.34*u,.06*u):ctx.rect(-.065*u,0,.13*u,.32*u);ctx.fill();ctx.stroke();if(bare){ctx.fillStyle=dim?sh(skin,.84):skin;ctx.beginPath();ctx.arc(0,0,.066*u,0,7);ctx.fill()}
if(tool==='hammer'){ctx.fillStyle='#8b5a2b';ctx.fillRect(-.035*u,.24*u,.07*u,.52*u);ctx.strokeRect(-.035*u,.24*u,.07*u,.52*u);ctx.fillStyle='#94a3b8';ctx.fillRect(-.17*u,.7*u,.34*u,.16*u);ctx.strokeRect(-.17*u,.7*u,.34*u,.16*u)}
if(tool==='broom'){ctx.fillStyle='#8b5a2b';ctx.fillRect(-.03*u,.24*u,.06*u,1.42*u);ctx.fillStyle='#e9c46a';ctx.fillRect(-.19*u,1.6*u,.38*u,.32*u);ctx.strokeRect(-.19*u,1.6*u,.38*u,.32*u)}
if(tool==='cash'){ctx.fillStyle='#22c55e';ctx.fillRect(-.12*u,.3*u,.28*u,.15*u);ctx.strokeRect(-.12*u,.3*u,.28*u,.15*u);ctx.fillStyle='#dcfce7';ctx.fillRect(-.04*u,.34*u,.12*u,.07*u)}
if(tool==='wrench'){ctx.fillStyle='#cbd5e1';ctx.fillRect(-.04*u,.26*u,.08*u,.46*u);ctx.strokeRect(-.04*u,.26*u,.08*u,.46*u);ctx.beginPath();ctx.arc(0,.74*u,.11*u,.3,Math.PI*1.7);ctx.stroke()}
if(tool==='pan'){ctx.fillStyle='#1e293b';ctx.fillRect(-.035*u,.26*u,.07*u,.32*u);ctx.fillStyle='#334155';ctx.beginPath();ctx.ellipse(0,.72*u,.24*u,.14*u,0,0,7);ctx.fill();ctx.stroke()}
if(tool==='phone'){ctx.fillStyle='#0f172a';ctx.fillRect(-.09*u,.26*u,.18*u,.28*u);ctx.strokeRect(-.09*u,.26*u,.18*u,.28*u);ctx.fillStyle='#38bdf8';ctx.fillRect(-.065*u,.29*u,.13*u,.21*u)}
if(tool==='bag'){ctx.fillStyle='#d97706';ctx.fillRect(-.18*u,.34*u,.36*u,.42*u);ctx.strokeRect(-.18*u,.34*u,.36*u,.42*u);ctx.strokeStyle='#fef3c7';ctx.beginPath();ctx.arc(0,.34*u,.1*u,Math.PI,0);ctx.stroke();ctx.strokeStyle=OL}
if(tool==='parcel'){ctx.fillStyle='#c08457';ctx.fillRect(-.16*u,.27*u,.32*u,.25*u);ctx.strokeRect(-.16*u,.27*u,.32*u,.25*u);ctx.fillStyle='#fef3c7';ctx.fillRect(-.025*u,.27*u,.05*u,.25*u)}
if(tool==='food'){ctx.fillStyle='#fbbf24';ctx.beginPath();ctx.ellipse(0,.39*u,.14*u,.1*u,0,0,7);ctx.fill();ctx.stroke()}
if(tool==='cup'){ctx.fillStyle='#38bdf8';ctx.fillRect(-.11*u,.26*u,.22*u,.27*u);ctx.strokeRect(-.11*u,.26*u,.22*u,.27*u);ctx.fillStyle='#e0f2fe';ctx.fillRect(-.13*u,.23*u,.26*u,.05*u)}
ctx.fillStyle=dim?sh(skin,.84):skin;ctx.beginPath();ctx.arc(0,.34*u,.095*u,0,7);ctx.fill();ctx.stroke();ctx.restore()}
function outfit(u,c,L,bk,side,isPl,npcDirty){ctx.save();if(side)ctx.scale(.62,1);
const wd=isPl&&S.wardrobe?S.wardrobe:null,bareTop=!!(wd&&!wd.topOn),dirty=wd?wd.dirty||0:npcDirty||0,isFem=L.gender==='female';
const drawAnatomicalTorso=()=>{
  ctx.beginPath();
  if(isFem){
    // Silueta femenina anatómica: hombros suaves, cintura entallada y cadera curva
    ctx.moveTo(-.30*u,-.45*u);
    ctx.quadraticCurveTo(-.22*u,-.66*u,-.21*u,-.76*u);
    ctx.quadraticCurveTo(-.23*u,-.96*u,-.29*u,-1.18*u);
    ctx.quadraticCurveTo(-.29*u,-1.29*u,-.10*u,-1.34*u);
    ctx.lineTo(-.09*u,-1.44*u);ctx.lineTo(.09*u,-1.44*u);ctx.lineTo(.10*u,-1.34*u);
    ctx.quadraticCurveTo(.29*u,-1.29*u,.29*u,-1.18*u);
    ctx.quadraticCurveTo(.23*u,-.96*u,.21*u,-.76*u);
    ctx.quadraticCurveTo(.22*u,-.66*u,.30*u,-.45*u);
  }else{
    // Silueta masculina anatómica: trapecios, hombros redondeados, torso en V hacia cintura natural
    ctx.moveTo(-.27*u,-.45*u);
    ctx.quadraticCurveTo(-.24*u,-.66*u,-.26*u,-.84*u);
    ctx.quadraticCurveTo(-.31*u,-1.05*u,-.33*u,-1.20*u);
    ctx.quadraticCurveTo(-.33*u,-1.30*u,-.11*u,-1.35*u);
    ctx.lineTo(-.10*u,-1.44*u);ctx.lineTo(.10*u,-1.44*u);ctx.lineTo(.11*u,-1.35*u);
    ctx.quadraticCurveTo(.33*u,-1.30*u,.33*u,-1.20*u);
    ctx.quadraticCurveTo(.31*u,-1.05*u,.26*u,-.84*u);
    ctx.quadraticCurveTo(.24*u,-.66*u,.27*u,-.45*u);
  }
  ctx.closePath();
};
if(bareTop){
  ctx.fillStyle=L.sk;
  drawAnatomicalTorso();ctx.fill();
  // Sombreado lateral suave dentro de la silueta anatómica
  ctx.save();drawAnatomicalTorso();ctx.clip();
  ctx.fillStyle='rgba(0,0,0,.11)';ctx.fillRect(.06*u,-1.45*u,.35*u,1.05*u);
  ctx.fillStyle='rgba(255,255,255,.10)';ctx.fillRect(-.34*u,-1.35*u,.18*u,.88*u);
  ctx.restore();
  // Contorno del torso real (ya no sobre la sombra)
  ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.072);
  drawAnatomicalTorso();ctx.stroke();
  if(isFem){
    const braC=(wd&&wd.braCol)||(wd&&wd.underwearCol)||'#f472b6';
    if(bk){
      // Espalda femenina + banda trasera y tirantes del brasier
      ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=Math.max(1,u*.036);
      ctx.beginPath();ctx.moveTo(0,-1.30*u);ctx.lineTo(0,-.54*u);
      ctx.moveTo(-.18*u,-1.18*u);ctx.quadraticCurveTo(-.11*u,-1.08*u,-.05*u,-1.16*u);
      ctx.moveTo(.18*u,-1.18*u);ctx.quadraticCurveTo(.11*u,-1.08*u,.05*u,-1.16*u);ctx.stroke();
      ctx.fillStyle=braC;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.05);
      ctx.fillRect(-.24*u,-1.01*u,.48*u,.10*u);ctx.strokeRect(-.24*u,-1.01*u,.48*u,.10*u);
      ctx.fillRect(-.18*u,-1.31*u,.055*u,.31*u);ctx.fillRect(.125*u,-1.31*u,.055*u,.31*u);
      ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(-.028*u,-.99*u,.056*u,.06*u);
    }else if(side){
      // Perfil femenino con pecho y copa de brasier + banda lateral
      const fDir=DR>=0?1:-1;
      ctx.fillStyle=braC;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.055);
      ctx.fillRect(-.23*u,-1.00*u,.46*u,.11*u);ctx.strokeRect(-.23*u,-1.00*u,.46*u,.11*u);
      ctx.beginPath();ctx.ellipse(fDir*.20*u,-.99*u,.15*u,.13*u,0,0,7);ctx.fill();ctx.stroke();
      ctx.fillRect(fDir*.06*u,-1.31*u,.06*u,.28*u);
    }else{
      // Frente femenino: clavículas, pechos con brasier estructurado y ombligo
      ctx.strokeStyle='rgba(0,0,0,.2)';ctx.lineWidth=Math.max(1,u*.035);
      ctx.beginPath();
      ctx.moveTo(-.19*u,-1.25*u);ctx.quadraticCurveTo(-.09*u,-1.22*u,-.03*u,-1.25*u);
      ctx.moveTo(.19*u,-1.25*u);ctx.quadraticCurveTo(.09*u,-1.22*u,.03*u,-1.25*u);ctx.stroke();
      // Tirantes del brasier
      ctx.fillStyle=braC;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.05);
      ctx.fillRect(-.18*u,-1.30*u,.05*u,.24*u);ctx.fillRect(.13*u,-1.30*u,.05*u,.24*u);
      // Banda inferior + puente central
      ctx.fillRect(-.24*u,-.94*u,.48*u,.075*u);ctx.strokeRect(-.24*u,-.94*u,.48*u,.075*u);
      // Copas del brasier (pechos con volumen cel-shaded)
      for(const sx of[-1,1]){
        ctx.fillStyle=braC;ctx.beginPath();ctx.ellipse(sx*.135*u,-.99*u,.13*u,.115*u,sx*-.08,0,7);ctx.fill();ctx.stroke();
        ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(sx*.135*u-.03*u,-1.03*u,.055*u,.038*u,0,0,7);ctx.fill();
      }
      // Ombligo
      ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.arc(0,-.60*u,.023*u,0,7);ctx.fill();
    }
  }else{
    // Detalles anatómicos masculinos (sin forma de camisa)
    ctx.strokeStyle='rgba(0,0,0,.22)';ctx.lineWidth=Math.max(1,u*.036);
    if(bk){
      ctx.beginPath();ctx.moveTo(0,-1.30*u);ctx.lineTo(0,-.52*u);
      ctx.moveTo(-.21*u,-1.18*u);ctx.quadraticCurveTo(-.13*u,-1.04*u,-.06*u,-1.14*u);
      ctx.moveTo(.21*u,-1.18*u);ctx.quadraticCurveTo(.13*u,-1.04*u,.06*u,-1.14*u);ctx.stroke();
    }else{
      ctx.beginPath();
      ctx.moveTo(-.22*u,-1.25*u);ctx.quadraticCurveTo(-.10*u,-1.21*u,-.03*u,-1.25*u);
      ctx.moveTo(.22*u,-1.25*u);ctx.quadraticCurveTo(.10*u,-1.21*u,.03*u,-1.25*u);
      ctx.moveTo(-.23*u,-1.02*u);ctx.quadraticCurveTo(-.12*u,-.95*u,-.03*u,-1.01*u);
      ctx.moveTo(.23*u,-1.02*u);ctx.quadraticCurveTo(.12*u,-.95*u,.03*u,-1.01*u);
      ctx.moveTo(0,-1.01*u);ctx.lineTo(0,-.68*u);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.26)';ctx.beginPath();ctx.arc(0,-.60*u,.025*u,0,7);ctx.fill();
    }
  }
  ctx.restore();return;
}
const ot=L.ot;
const isCrop=ot==='crop_top';
if(isCrop){
  // Abdomen descubierto debajo del crop top
  ctx.fillStyle=L.sk;drawAnatomicalTorso();ctx.fill();drawAnatomicalTorso();ctx.stroke();
  if(!bk){ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.arc(0,-.59*u,.022*u,0,7);ctx.fill()}
}
const drawClothedTorso=()=>{
  ctx.beginPath();
  if(isCrop){
    const wBot=isFem?.27:.30,wTop=isFem?.31:.34;
    ctx.moveTo(-wBot*u,-.74*u);ctx.lineTo(wBot*u,-.74*u);ctx.lineTo(wTop*u,-1.32*u);ctx.lineTo(-wTop*u,-1.32*u);
  }else if(isFem){
    const flare=(ot==='dress'||ot==='sundress'||ot==='kimono')?.44:.36;
    ctx.moveTo(-flare*u,-.45*u);ctx.quadraticCurveTo(-.28*u,-.72*u,-.27*u,-.82*u);ctx.lineTo(-.31*u,-1.32*u);
    ctx.lineTo(.31*u,-1.32*u);ctx.lineTo(.27*u,-.82*u);ctx.quadraticCurveTo(.28*u,-.72*u,flare*u,-.45*u);
  }else{
    ctx.moveTo(-.43*u,-.45*u);ctx.lineTo(.43*u,-.45*u);ctx.lineTo(.34*u,-1.32*u);ctx.lineTo(-.34*u,-1.32*u);
  }
  ctx.closePath();
};
ctx.fillStyle=c;drawClothedTorso();ctx.fill();
// Cel-shading lateral en torso
ctx.save();drawClothedTorso();ctx.clip();
ctx.fillStyle='rgba(0,0,0,.14)';ctx.fillRect(.09*u,-1.34*u,.38*u,.92*u);
ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(-.42*u,-1.34*u,.24*u,.88*u);
if(isFem&&!bk&&!side){
  ctx.fillStyle='rgba(0,0,0,.09)';
  ctx.beginPath();ctx.arc(-.12*u,-.96*u,.12*u,.1*Math.PI,.9*Math.PI);ctx.fill();
  ctx.beginPath();ctx.arc(.12*u,-.96*u,.12*u,.1*Math.PI,.9*Math.PI);ctx.fill();
}
ctx.restore();
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.078);
drawClothedTorso();ctx.stroke();
// Cuello
ctx.fillStyle=ot==='turtleneck'?sh(c,.88):L.sk;ctx.fillRect(-.10*u,-1.44*u,.20*u,.16*u);ctx.strokeRect(-.10*u,-1.44*u,.20*u,.16*u);
if(bk){ctx.strokeStyle='rgba(0,0,0,.3)';ctx.lineWidth=Math.max(1,u*.045);ctx.beginPath();ctx.moveTo(0,-1.28*u);ctx.lineTo(0,isCrop?-.76*u:-.5*u);ctx.stroke();if(ot==='hoodie'){ctx.fillStyle=sh(c,.82);ctx.beginPath();ctx.ellipse(0,-1.25*u,.25*u,.14*u,0,0,7);ctx.fill();ctx.stroke()}else if(ot==='vest'||ot==='biker_vest'){ctx.fillStyle=ot==='biker_vest'?'#1f2937':'#8a6a3a';ctx.fillRect(-.28*u,-1.24*u,.56*u,.62*u);ctx.strokeRect(-.28*u,-1.24*u,.56*u,.62*u)}else if(ot==='tracksuit'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.32*u,-1.26*u,.05*u,.76*u);ctx.fillRect(.27*u,-1.26*u,.05*u,.76*u)}
if(isPl&&S.bag){const xl=S.bag==='grande',bc=xl?'#334155':'#c2410c',bp=xl?'#1e293b':'#9a3412';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.065);ctx.fillStyle=bc;ctx.beginPath();ctx.roundRect?ctx.roundRect(-.3*u,-1.24*u,.6*u,.72*u,.12*u):ctx.rect(-.3*u,-1.24*u,.6*u,.72*u);ctx.fill();ctx.stroke();ctx.fillStyle=bp;ctx.fillRect(-.24*u,-.86*u,.48*u,.26*u);ctx.strokeRect(-.24*u,-.86*u,.48*u,.26*u);ctx.fillStyle='#facc15';ctx.fillRect(-.06*u,-.82*u,.12*u,.06*u)}if(dirty>=40){ctx.fillStyle=`rgba(101,67,33,${Math.min(.62,(dirty-25)/110).toFixed(2)})`;ctx.beginPath();ctx.ellipse(-.14*u,-.83*u,.12*u,.09*u,.3,0,7);ctx.ellipse(.17*u,-.64*u,.1*u,.08*u,-.2,0,7);ctx.fill()}ctx.restore();return}
if(ot==='hoodie'){ctx.fillStyle=sh(c,.82);ctx.fillRect(-.24*u,-.78*u,.48*u,.26*u);ctx.strokeRect(-.24*u,-.78*u,.48*u,.26*u);ctx.strokeStyle='#f8fafc';ctx.lineWidth=Math.max(1,u*.045);ctx.beginPath();ctx.moveTo(-.09*u,-1.28*u);ctx.lineTo(-.09*u,-1.02*u);ctx.moveTo(.09*u,-1.28*u);ctx.lineTo(.09*u,-1.02*u);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='guayabera'){ctx.strokeStyle='rgba(100,116,139,.45)';ctx.lineWidth=Math.max(1,u*.04);for(const gx of[-.18,.18]){ctx.beginPath();ctx.moveTo(gx*u,-1.26*u);ctx.lineTo(gx*u,-.5*u);ctx.stroke();ctx.fillStyle='rgba(226,232,240,.85)';ctx.fillRect((gx-.09)*u,-1.08*u,.18*u,.16*u);ctx.fillRect((gx-.09)*u,-.74*u,.18*u,.16*u)}ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='denim'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.14*u,-1.3*u,.28*u,.82*u);ctx.fillStyle='#facc15';for(let by=-1.15;by<=-.65;by+=.24){ctx.beginPath();ctx.arc(-.18*u,by*u,.035*u,0,7);ctx.fill()}}
else if(ot==='sport'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.34*u,-1.08*u,.68*u,.12*u);ctx.fillStyle='#1e293b';ctx.fillRect(-.16*u,-1.32*u,.32*u,.1*u)}
else if(ot==='tank'){ctx.fillStyle=L.sk;ctx.beginPath();ctx.arc(0,-1.32*u,.2*u,0,Math.PI);ctx.fill()}
else if(ot==='apron'){ctx.fillStyle='#fff8eb';ctx.fillRect(-.3*u,-1.1*u,.6*u,.66*u);ctx.strokeRect(-.3*u,-1.1*u,.6*u,.66*u);ctx.fillStyle='#e76f51';ctx.fillRect(-.14*u,-.84*u,.28*u,.18*u)}
else if(ot==='overalls'){ctx.fillStyle='#1d3557';ctx.fillRect(-.34*u,-.95*u,.68*u,.5*u);ctx.strokeRect(-.34*u,-.95*u,.68*u,.5*u);ctx.fillRect(-.24*u,-1.32*u,.11*u,.42*u);ctx.fillRect(.13*u,-1.32*u,.11*u,.42*u);ctx.fillStyle='#ffd166';ctx.fillRect(-.21*u,-.96*u,.06*u,.06*u);ctx.fillRect(.15*u,-.96*u,.06*u,.06*u)}
else if(ot==='chain'){ctx.strokeStyle='#ffd166';ctx.lineWidth=Math.max(1.4,u*.07);ctx.beginPath();ctx.arc(0,-1.22*u,.2*u,.15*Math.PI,.85*Math.PI);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='vest'){ctx.fillStyle='#8d5524';ctx.fillRect(-.34*u,-1.3*u,.18*u,.82*u);ctx.fillRect(.16*u,-1.3*u,.18*u,.82*u);ctx.strokeRect(-.34*u,-1.3*u,.18*u,.82*u);ctx.strokeRect(.16*u,-1.3*u,.18*u,.82*u)}
else if(ot==='suit'){ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(-.14*u,-1.32*u);ctx.lineTo(.14*u,-1.32*u);ctx.lineTo(0,-.9*u);ctx.closePath();ctx.fill();ctx.fillStyle='#dc2626';ctx.fillRect(-.045*u,-1.24*u,.09*u,.48*u)}
else if(ot==='press'){ctx.fillStyle='#0f172a';ctx.fillRect(-.14*u,-.98*u,.28*u,.22*u);ctx.fillStyle='#fff';ctx.fillRect(-.11*u,-.95*u,.22*u,.14*u);ctx.strokeStyle='#38bdf8';ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.moveTo(-.12*u,-1.3*u);ctx.lineTo(0,-.98*u);ctx.lineTo(.12*u,-1.3*u);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='hivis'){ctx.fillStyle='#bef264';ctx.fillRect(-.36*u,-1.28*u,.72*u,.78*u);ctx.strokeRect(-.36*u,-1.28*u,.72*u,.78*u);ctx.fillStyle='#e2e8f0';ctx.fillRect(-.36*u,-1.08*u,.72*u,.1*u);ctx.fillRect(-.36*u,-.78*u,.72*u,.1*u)}
else if(ot==='hawaii'){ctx.fillStyle='#f43f5e';for(const[fx2,fy2]of[[-.18,-1.1],[.15,-.95],[-.1,-.68],[.2,-.64]]){ctx.beginPath();ctx.arc(fx2*u,fy2*u,.08*u,0,7);ctx.fill()}}
else if(ot==='police'||ot==='captain'){ctx.fillStyle='#ffd166';ctx.fillRect(.1*u,-1.12*u,.13*u,.13*u);ctx.fillStyle='#111';ctx.fillRect(-.42*u,-.58*u,.84*u,.11*u)}
else if(ot==='doctor'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.34*u,-1.3*u,.68*u,.84*u);ctx.strokeRect(-.34*u,-1.3*u,.68*u,.84*u);ctx.fillStyle='#ef4444';ctx.fillRect(-.04*u,-1.14*u,.08*u,.26*u);ctx.fillRect(-.13*u,-1.05*u,.26*u,.08*u)}
else if(ot==='dress'){ctx.fillStyle='rgba(255,255,255,.32)';ctx.fillRect(-.38*u,-.56*u,.76*u,.1*u)}
else if(ot==='linen'||ot==='workshirt'){ctx.strokeStyle=sh(c,.65);ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.moveTo(0,-1.3*u);ctx.lineTo(0,-.48*u);ctx.stroke();ctx.fillStyle=ot==='workshirt'?'#facc15':'#f8fafc';ctx.fillRect(-.28*u,-1.05*u,.18*u,.16*u);ctx.fillRect(.1*u,-1.05*u,.18*u,.16*u)}
else if(ot==='polo'){ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(-.13*u,-1.31*u);ctx.lineTo(0,-1.13*u);ctx.lineTo(.13*u,-1.31*u);ctx.stroke();ctx.fillRect(-.02*u,-1.13*u,.04*u,.2*u)}
else if(ot==='leather'||ot==='coat'){ctx.fillStyle=sh(c,.7);ctx.fillRect(-.34*u,-1.3*u,.17*u,.84*u);ctx.fillRect(.17*u,-1.3*u,.17*u,.84*u);ctx.fillStyle='#f8fafc';ctx.fillRect(-.1*u,-1.25*u,.2*u,.72*u);ctx.fillStyle=c;ctx.fillRect(-.03*u,-1.27*u,.06*u,.79*u)}
else if(ot==='windbreaker'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.03*u,-1.29*u,.06*u,.8*u);ctx.fillStyle=sh(c,.65);ctx.fillRect(-.35*u,-.59*u,.7*u,.1*u);ctx.fillRect(-.27*u,-.85*u,.2*u,.18*u)}
else if(ot==='blouse'){ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.moveTo(-.14*u,-1.3*u);ctx.lineTo(0,-1.08*u);ctx.lineTo(.14*u,-1.3*u);ctx.stroke();ctx.fillRect(-.35*u,-.55*u,.7*u,.09*u)}
else if(ot==='striped'){ctx.fillStyle='rgba(255,255,255,.75)';for(let yy=-1.22;yy<-.52;yy+=.2)ctx.fillRect(-.35*u,yy*u,.7*u,.07*u)}
else if(ot==='travelvest'){ctx.fillStyle=sh(c,.6);ctx.fillRect(-.34*u,-1.28*u,.2*u,.8*u);ctx.fillRect(.14*u,-1.28*u,.2*u,.8*u);ctx.fillStyle='#fef3c7';ctx.fillRect(-.32*u,-.84*u,.16*u,.15*u);ctx.fillRect(.16*u,-.84*u,.16*u,.15*u)}
else if(ot==='floral'){ctx.fillStyle='#fef08a';for(const [px,py] of [[-.2,-1.12],[.16,-.98],[-.11,-.72],[.2,-.61]]){ctx.beginPath();ctx.arc(px*u,py*u,.07*u,0,7);ctx.fill()}}
else if(ot==='crop_top'){ctx.fillStyle=L.sk;ctx.beginPath();ctx.arc(0,-1.32*u,.17*u,0,Math.PI);ctx.fill();ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-.25*u,-.82*u,.50*u,.06*u)}
else if(ot==='sundress'){ctx.fillStyle=L.sk;ctx.fillRect(-.28*u,-1.33*u,.56*u,.16*u);ctx.fillStyle=c;ctx.fillRect(-.18*u,-1.33*u,.055*u,.18*u);ctx.fillRect(.125*u,-1.33*u,.055*u,.18*u);ctx.fillStyle='#fff7ed';ctx.fillRect(-.31*u,-.82*u,.62*u,.07*u)}
else if(ot==='blazer_fem'){ctx.fillStyle='#f8fafc';ctx.beginPath();ctx.moveTo(-.13*u,-1.32*u);ctx.lineTo(.13*u,-1.32*u);ctx.lineTo(0,-.84*u);ctx.closePath();ctx.fill();ctx.fillStyle='#facc15';ctx.beginPath();ctx.arc(0,-.74*u,.038*u,0,7);ctx.fill()}
else if(ot==='offshoulder'){ctx.fillStyle=L.sk;ctx.fillRect(-.31*u,-1.33*u,.62*u,.17*u);ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(-.30*u,-1.18*u,.60*u,.07*u)}
else if(ot==='cardigan'){ctx.fillStyle='#fef3c7';ctx.fillRect(-.12*u,-1.30*u,.24*u,.83*u);ctx.fillStyle='#78350f';for(let by=-1.14;by<=-.62;by+=.24){ctx.beginPath();ctx.arc(-.15*u,by*u,.03*u,0,7);ctx.fill()}}
else if(ot==='corset_top'){ctx.fillStyle=L.sk;ctx.beginPath();ctx.arc(0,-1.32*u,.21*u,0,Math.PI);ctx.fill();ctx.strokeStyle='#fbbf24';ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.moveTo(-.14*u,-1.12*u);ctx.lineTo(-.10*u,-.52*u);ctx.moveTo(.14*u,-1.12*u);ctx.lineTo(.10*u,-.52*u);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='kimono'){ctx.strokeStyle='#fef3c7';ctx.lineWidth=Math.max(1.2,u*.055);ctx.beginPath();ctx.moveTo(-.16*u,-1.30*u);ctx.lineTo(.18*u,-.78*u);ctx.moveTo(.16*u,-1.30*u);ctx.lineTo(-.10*u,-.92*u);ctx.stroke();ctx.fillStyle='#f59e0b';ctx.fillRect(-.30*u,-.82*u,.60*u,.10*u);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else if(ot==='tracksuit'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.025*u,-1.30*u,.05*u,.83*u);ctx.fillRect(-.33*u,-1.26*u,.05*u,.78*u);ctx.fillRect(.28*u,-1.26*u,.05*u,.78*u)}
else if(ot==='jersey'){ctx.fillStyle=L.sk;ctx.beginPath();ctx.arc(0,-1.32*u,.19*u,0,Math.PI);ctx.fill();ctx.fillStyle='#f8fafc';ctx.font=`900 ${Math.max(6,u*.24)}px system-ui`;ctx.textAlign='center';ctx.fillText('09',0,-.86*u)}
else if(ot==='bomber'){ctx.fillStyle='#1f2937';ctx.fillRect(-.36*u,-.54*u,.72*u,.09*u);ctx.fillRect(-.18*u,-1.32*u,.36*u,.08*u);ctx.fillStyle='#e2e8f0';ctx.fillRect(-.02*u,-1.24*u,.04*u,.70*u)}
else if(ot==='turtleneck'){ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(-.10*u,-1.40*u,.20*u,.05*u)}
else if(ot==='biker_vest'){ctx.fillStyle='#f8fafc';ctx.fillRect(-.11*u,-1.28*u,.22*u,.80*u);ctx.strokeStyle='#94a3b8';ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.moveTo(-.26*u,-1.26*u);ctx.lineTo(-.12*u,-.96*u);ctx.moveTo(.26*u,-1.26*u);ctx.lineTo(.12*u,-.96*u);ctx.stroke();ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.08)}
else{ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(0,-1.3*u,.16*u,0,Math.PI);ctx.fill()}
// Manchas visibles si la ropa está sucia (>=40%)
if(dirty>=40){ctx.fillStyle=`rgba(101,67,33,${Math.min(.62,(dirty-25)/110).toFixed(2)})`;ctx.beginPath();ctx.ellipse(-.14*u,-.82*u,.12*u,.08*u,.3,0,7);ctx.ellipse(.16*u,-.66*u,.1*u,.07*u,-.2,0,7);if(dirty>=70)ctx.ellipse(.02*u,-1.05*u,.11*u,.07*u,0,0,7);ctx.fill()}
ctx.restore()}
function pose(k,w,an,sp,fx){const d=fx>=0?1:-1,t=tm,P={rot:0,dx:0,dy:0,sx:1,sy:1,hr:0,lg:[0,0],kn:[0,0],ar:[[.12,.18],[.12,.18]],tool:0},p=t*9.2+k,q=t*15.5+k;
if(an==='walk'){const s=Math.sin(p),c2=Math.cos(p),b=Math.abs(s);P.lg=[.62*s,-.62*s];P.kn=[Math.max(0,c2)*.55,Math.max(0,-c2)*.55];P.ar=[[-.42*s,.18+.22*Math.max(0,-s)],[.42*s,.18+.22*Math.max(0,s)]];P.dy=b*.09;P.rot=.03*s+d*.03;P.hr=-.03*s;P.sx=1+(1-b)*.04;P.sy=1+b*.04}
else if(an==='sit'){P.dy=-.28;P.lg=[1.15,1.05];P.kn=[-1.1,-1.0];P.ar=[[.25,.45],[.25,.45]];P.rot=-d*.05}
else if(an==='lie'){P.rot=-d*1.44;P.dx=-d*.48;P.dy=-.08;P.ar=[[.15,.25],[.45,.6]];P.lg=[.08,-.05];P.kn=[.12,.1]}
else if(an==='crouch'){const s=w?Math.sin(t*7.5+k):0;P.dy=-.22+Math.abs(s)*.04;P.lg=[.65+.35*s,-.35-.35*s];P.kn=[.95,.85];P.rot=d*.24;P.ar=[[.35-.25*s,.65],[.35+.25*s,.65]];P.hr=-d*.14}
else if(an==='dance'){const beat=Math.sin(t*7+k),step=Math.sin(t*14+k);P.dx=d*beat*.16;P.dy=Math.abs(step)*.13;P.rot=beat*.16;P.hr=-beat*.18;P.lg=[.36*beat,-.36*beat];P.kn=[Math.max(0,step)*.45,Math.max(0,-step)*.45];P.ar=[[1.6+beat*.55,.45],[1.6-beat*.55,.45]];P.sx=1+Math.abs(beat)*.05}
else if(an==='think'){const s=Math.sin(t*2.2+k);P.ar=[[.24,.38],[1.85+s*.08,1.42]];P.hr=d*(.18+s*.07);P.rot=d*.04;P.dy=s*.012}
else if(an==='doubt'){const s=Math.sin(t*3.5+k);P.ar=[[.75+s*.12,.18],[1.1-s*.12,-.38]];P.hr=-d*(.2+s*.09);P.rot=-d*.06;P.dy=s*.012}
else if(an==='use'){const s=Math.sin(t*8+k);P.ar=[[.8,.48],[1.25+s*.28,.48-s*.26]];P.hr=d*.06;P.rot=d*.04;P.dy=Math.abs(s)*.018}
else if(an==='interact'){const s=Math.sin(t*5+k);P.ar=[[.45,.35],[1.25+s*.2,.22]];P.hr=d*.05+s*.04;P.dx=d*.05;P.rot=d*.04}
else if(an==='receive'){const s=Math.sin(t*5+k);P.ar=[[.75,.22],[1.12+s*.12,.2]];P.hr=d*.08;P.rot=d*.05;P.tool='parcel'}
else if(an==='give'){const s=Math.sin(t*5+k);P.ar=[[.3,.22],[1.45+s*.16,.14]];P.hr=d*.07;P.dx=d*.08;P.tool='parcel'}
else if(an==='eat'){const ch=Math.sin(t*7);P.ar=[[.18,.28],[1.75+ch*.28,1.35]];P.hr=d*.08+ch*.05;P.tool='food'}
else if(an==='drink'){P.ar=[[.18,.25],[2.05,1.18]];P.hr=-d*.26;P.tool='cup'}
else if(an==='smoke'){const pf=Math.sin(t*2.6);P.ar=[[.16,.24],[pf>0?1.85:.55,pf>0?1.35:.45]];P.hr=pf>0?-d*.08:0}
else if(an==='run'){const s=Math.sin(q),c2=Math.cos(q),b=Math.abs(s);P.lg=[1.05*s,-1.05*s];P.kn=[.25+Math.max(0,c2)*1.05,.25+Math.max(0,-c2)*1.05];P.ar=[[-1.1*s,1.15],[1.1*s,1.15]];P.dy=b*.16;P.rot=d*.17+.04*s;P.dx=d*.06;P.hr=-d*.08;P.sx=1+(1-b)*.07;P.sy=1+b*.07}
else if(an==='tired'){const s=Math.sin(t*5.5+k),b=w?Math.abs(s):0;P.lg=w?[.35*s,-.35*s]:[.06,-.06];P.kn=[.22,.22];P.ar=w?[[-.2*s,.35],[.2*s,.35]]:[[.22,.35],[.25,.4]];P.rot=d*.13;P.dy=b*.03+Math.sin(t*3.2+k)*.015;P.hr=d*.16+Math.sin(t*3.2+k)*.04;P.sy=.96+Math.sin(t*3.2+k)*.02;P.sx=1.03}
else if(an==='talk'){P.ar=[[.18+Math.sin(t*3.5+k)*.14,.25],[1.18+Math.sin(t*5.5+k)*.45,-.45+Math.sin(t*7.5+k)*.55]];P.dy=Math.sin(t*9+k)*.016;P.hr=Math.sin(t*4+k)*.09}
else if(an==='punch'){const c=(t*3.4+k)%1,x=c<.28?-.9*c/.28:c<.48?-.9+2.55*(c-.28)/.2:1.65*(1-(c-.48)/.52),e=c<.28?1.9*c/.28:c<.48?1.9*(1-(c-.28)/.2):0,st=c>=.28&&c<.55?1:0;P.ar=[[.95,1.5],[x,e]];P.lg=[.45,-.45];P.kn=[.25,.35];P.rot=d*st*.22;P.dx=d*st*.16;P.hr=-d*st*.1;P.sx=1+st*.08;P.sy=1-st*.05}
else if(an==='hit'){P.rot=-d*(.28+Math.sin(t*15)*.06);P.dx=-d*.2;P.hr=-d*.22;P.ar=[[1.4+Math.sin(t*12)*.4,.35],[1.1+Math.sin(t*12+2)*.4,.55]];P.lg=[.35,-.3];P.kn=[.3,.2];P.dy=.05;P.sx=.92;P.sy=1.08}
else if(an==='hammer'){const c=(t*2.4+k)%1,sw=c<.55?.8+1.7*c/.55:2.5-2.1*(c-.55)/.45;P.ar=[[1.05,.35],[sw,.4]];P.tool='hammer';P.rot=d*(c>.55&&c<.72?.09:-.03);P.hr=d*(c>.55?.06:-.05);P.kn=[.15,.15];P.dy=Math.sin(t*4.8)*.02}
else if(an==='sweep'){const s=Math.sin(t*3.2+k);P.ar=[[.95,.25],[.95,.32]];P.rot=s*.12;P.dx=s*.14;P.hr=-s*.06;P.lg=[s*.22,-s*.22];P.kn=[.15,.15];P.tool='broom'}
else if(an==='laundry'){P.ar=[[2.55+Math.sin(t*3.2+k)*.22,.15],[2.35+Math.sin(t*3.2+k+1)*.3,.15]];P.dy=Math.sin(t*3.2)*.025;P.hr=-.08}
else if(an==='scoot'){P.ar=[[1.04,.82],[1.04,.82]];P.lg=[.23,-.25];P.kn=[.27,.12]}
else if(an==='ride'){P.ar=[[1.2,.2],[1.2,.2]];P.lg=[1,1];P.kn=[1,1]}
else if(an==='slam'){const b=Math.abs(Math.sin(t*9));P.ar=[[.2,.25],[1.55-b,.35]];P.hr=b*.1}
else if(an==='wave'){P.ar=[[.12,.18],[2.68,Math.sin(t*10)*.75]];P.hr=-d*.08;P.dy=Math.abs(Math.sin(t*5))*.03}
else if(an==='cheer'){const b=Math.abs(Math.sin(t*8.5));P.ar=[[2.85,.18],[2.85,.18]];P.dy=b*.3;P.kn=[b*.45,b*.45];P.sx=1+(1-b)*.08;P.sy=1+b*.08;P.hr=Math.sin(t*8.5)*.08}
else if(an==='down'){P.rot=-d*1.48;P.dx=-d*.55;P.dy=-.05;P.ar=[[1.6,.4],[.7,.6]];P.lg=[.2,-.15];P.kn=[.35,.2]}
else if(an==='fall'){P.rot=-d*(.55+Math.sin(t*12)*.35);P.dy=.28;P.dx=-d*.32;P.ar=[[2.55,.4],[2.25,.5]];P.lg=[1.2,-.5];P.kn=[.6,.4]}
else if(an==='dazed'){P.rot=Math.sin(t*4.5)*.2;P.hr=Math.cos(t*4.5)*.16;P.ar=[[.55,.45],[1.25,.65]];P.lg=[.1,-.1];P.kn=[.25,.25]}
else if(an==='panic'){P.ar=[[2.35+Math.sin(t*13)*.18,.3],[2.35-Math.sin(t*13)*.18,.3]];P.hr=Math.sin(t*15)*.12;P.rot=Math.sin(t*12)*.08;P.dy=Math.abs(Math.sin(t*11))*.08;P.lg=[.25,-.25];P.kn=[.3,.3]}
else if(an==='argue'){P.ar=[[1.05+Math.sin(t*9+k)*.65,.55],[1.45+Math.sin(t*11+k)*.75,.45+Math.sin(t*8)*.4]];P.dx=d*.12*(.5+Math.sin(t*3.2));P.rot=d*.1;P.hr=d*.08+Math.sin(t*10)*.07;P.lg=[.22,-.22];P.kn=[.15,.15];P.dy=Math.abs(Math.sin(t*9))*.03}
else if(an==='dodge'){P.dy=Math.abs(Math.sin(t*10))*.32;P.ar=[[2.25,.25],[2.25,.25]];P.lg=[.75,-.75];P.kn=[.5,.5];P.rot=-d*.14}
else if(an==='pay'){const s=Math.sin(t*5+k);P.ar=[[.15,.22],[1.22+s*.15,.18]];P.hr=d*(.08+s*.04);P.rot=d*.05;P.tool='cash'}
else if(an==='handshake'){const s=Math.sin(t*9+k);P.ar=[[.14,.2],[1.15+s*.22,.32-s*.18]];P.hr=d*.06+s*.05;P.rot=d*.05;P.dy=Math.abs(s)*.02}
else if(an==='shower'){const s=Math.sin(t*8.5+k);P.ar=[[1.95+s*.35,1.25],[1.95-s*.35,1.25]];P.hr=Math.sin(t*5)*.1;P.dy=Math.abs(s)*.025}
else if(an==='sleep'){const b=Math.sin(t*1.8+k);P.dy=-.32+b*.02;P.rot=-d*1.38;P.dx=-d*.45;P.hr=d*(.08+b*.025);P.ar=[[.2,.45],[.2,.45]];P.kn=[.25,.25]}
else if(an==='cook'){const s=Math.sin(t*7.5+k);P.ar=[[.55,.45],[1.05+s*.28,.45+Math.cos(t*7.5+k)*.22]];P.hr=d*.1;P.rot=d*.04;P.tool='pan'}
else if(an==='wrench'){const s=Math.sin(t*8+k);P.dy=-.14;P.kn=[.45,.45];P.rot=d*.16;P.hr=d*.12;P.ar=[[.65,.4],[1.15+s*.45,.35-s*.25]];P.tool='wrench'}
else if(an==='knock'){const c=(t*5.5+k)%1,hit=c<.35?1.55:1.1;P.ar=[[.15,.2],[hit,.95]];P.rot=d*(c<.35?.06:0);P.hr=d*.05}
else if(an==='phone'){P.ar=[[1.18,.78],[1.22,.82]];P.hr=d*.24;P.rot=d*.04;P.tool='phone'}
else if(an==='carry'){const s=w?Math.sin(p):0;P.lg=w?[.55*s,-.55*s]:[0,0];P.kn=w?[Math.max(0,Math.cos(p))*.45,Math.max(0,-Math.cos(p))*.45]:[0,0];P.ar=[[-.3*s,.2],[.45,.55]];P.tool='bag'}
else if(an==='wash'){const s=Math.sin(t*8.5+k),c2=Math.cos(t*8.5+k);P.ar=[[1.05+s*.28,.62+c2*.25],[1.05-s*.28,.62-c2*.25]];P.rot=d*.08+s*.03;P.hr=d*.1+s*.05;P.dy=Math.abs(s)*.02;P.kn=[.14,.14]}
else if(an==='counter'){const br=Math.sin(t*2.2+k),g=Math.sin(t*1.6+k);P.ar=[[.42+g*.08,.55],[.58-g*.12,.52+br*.08]];P.dy=br*.012;P.hr=Math.sin(t*1.3+k)*.06}
else if(an==='swim'){const s=Math.sin(t*5.4+k),c2=Math.cos(t*5.4+k);P.ar=[[1.45+s*.85,.35+Math.max(0,c2)*.4],[1.45-s*.85,.35+Math.max(0,-c2)*.4]];P.lg=[.35*s,-.35*s];P.kn=[.35,.35];P.rot=s*.09;P.hr=-s*.07;P.dy=Math.abs(c2)*.05}
else if(an==='block'){const br=Math.sin(t*6+k);P.ar=[[1.52+br*.08,1.28],[1.68-br*.08,1.22]];P.lg=[.38,-.34];P.kn=[.42,.38];P.rot=-d*.1;P.dx=-d*.06;P.dy=-.06;P.hr=d*.08;P.sx=1.04;P.sy=.96}
else if(an==='aim'){const st=Math.sin(t*3.2+k)*.02;P.ar=[[1.22,.58],[1.56+st,.08]];P.lg=[.34,-.32];P.kn=[.22,.2];P.rot=d*.06;P.dx=d*.05;P.hr=d*.06}
// --- Animaciones articuladas individuales de STREET_FIGHT_ENGINE ---
else if(an==='sf_stance'){const bob=Math.sin(t*7.2+k);P.ar=[[1.35+bob*.08,1.15],[1.52-bob*.08,1.10]];P.lg=[.36,-.34];P.kn=[.35,.32];P.dy=Math.abs(bob)*.04;P.rot=d*.05;P.hr=-d*.04}
else if(an==='sf_jab_l'){const c=(t*4.5+k)%1,ext=c<.32?-.35*c/.32:c<.58?1.72:1.72*(1-(c-.58)/.42);P.ar=[[ext,.22],[1.42,1.18]];P.lg=[.42,-.38];P.kn=[.28,.34];P.rot=d*(c>=.32&&c<.6?.14:-.04);P.dx=d*(c>=.32&&c<.6?.14:0);P.hr=-d*.06}
else if(an==='sf_cross_r'){const c=(t*3.3+k)%1,ext=c<.36?-.85*c/.36:c<.60?1.92:1.92*(1-(c-.60)/.40);P.ar=[[1.25,1.25],[ext,.12]];P.lg=[.52,-.48];P.kn=[.32,.42];P.rot=d*(c>=.36&&c<.62?.26:-.12);P.dx=d*(c>=.36&&c<.62?.22:-.05);P.hr=-d*.10;P.sx=1+(c>=.36&&c<.6?.09:0)}
else if(an==='sf_body_l'){const c=(t*3.8+k)%1,ext=c<.35?-.45:c<.62?1.55:1.55*(1-(c-.62)/.38);P.ar=[[ext,.85],[1.38,1.12]];P.lg=[.55,-.42];P.kn=[.62,.55];P.dy=-.14;P.rot=d*.24;P.dx=d*.14;P.hr=-d*.12}
else if(an==='sf_body_r'){const c=(t*3.4+k)%1,ext=c<.38?-.70:c<.64?1.68:1.68*(1-(c-.64)/.36);P.ar=[[1.32,1.18],[ext,.82]];P.lg=[.58,-.46];P.kn=[.66,.58];P.dy=-.16;P.rot=d*.28;P.dx=d*.18;P.hr=-d*.14}
else if(an==='sf_hook_l'){const c=(t*3.1+k)%1,sw=c<.38?-1.1:c<.62?1.88:1.2*(1-(c-.62)/.38);P.ar=[[sw,1.35],[1.35,1.22]];P.lg=[.48,-.44];P.kn=[.38,.36];P.rot=d*(c<.38?-.18:.28);P.dx=d*(c>=.38&&c<.65?.16:-.06);P.hr=d*(c<.38?-.12:.10)}
else if(an==='sf_hook_r'){const c=(t*2.9+k)%1,sw=c<.40?-1.25:c<.64?2.05:1.3*(1-(c-.64)/.36);P.ar=[[1.30,1.25],[sw,1.42]];P.lg=[.52,-.48];P.kn=[.42,.40];P.rot=d*(c<.40?-.22:.32);P.dx=d*(c>=.40&&c<.66?.20:-.08);P.hr=d*(c<.40?-.14:.12)}
else if(an==='sf_uppercut'){const c=(t*2.8+k)%1,up=c<.40?.35:c<.66?2.45:1.6*(1-(c-.66)/.34);P.ar=[[1.18,1.25],[up,.92]];P.lg=[.46,-.44];P.kn=[c<.40?.78:.22,c<.40?.72:.24];P.dy=c<.40?-.18:.12;P.rot=d*(c<.40?.18:-.14);P.hr=-d*.14}
else if(an==='sf_charge_l'||an==='sf_charge_r'){const isL=an==='sf_charge_l',c=(t*2.2+k)%1,sw=c<.48?-1.35:c<.70?2.18:1.4*(1-(c-.70)/.30);P.ar=isL?[[sw,.35],[1.32,1.25]]:[[1.32,1.25],[sw,.35]];P.lg=[.58,-.52];P.kn=[.46,.42];P.rot=d*(c<.48?-.26:.34);P.dx=d*(c<.48?-.14:.26);P.sx=1+(c>=.48&&c<.72?.12:0);P.sy=1-(c>=.48&&c<.72?.07:0)}
else if(an==='sf_shove'){const c=(t*3.8+k)%1,ext=c<.3?-.25:c<.6?1.65:1.65*(1-(c-.6)/.4);P.ar=[[ext,.12],[ext,.12]];P.lg=[.52,-.42];P.kn=[.35,.32];P.rot=d*.22;P.dx=d*.20}
else if(an==='sf_feint'){const c=(t*6.5+k)%1;P.ar=[[1.05+Math.sin(c*Math.PI)*.45,.65],[1.38,1.15]];P.lg=[.40,-.36];P.kn=[.34,.32];P.rot=d*.10;P.dx=d*.08}
else if(an==='sf_guard_hi'){P.ar=[[1.68,1.42],[1.78,1.38]];P.lg=[.36,-.34];P.kn=[.42,.40];P.rot=-d*.08;P.dy=-.05;P.hr=d*.10}
else if(an==='sf_guard_lo'){P.ar=[[1.12,1.52],[1.22,1.48]];P.lg=[.46,-.40];P.kn=[.64,.60];P.rot=d*.16;P.dy=-.16;P.hr=d*.14}
else if(an==='sf_dodge_l'){P.ar=[[1.45,1.22],[1.55,1.18]];P.lg=[.55,-.45];P.kn=[.62,.54];P.rot=-.32;P.dx=-.24;P.dy=-.14;P.hr=.16}
else if(an==='sf_dodge_r'){P.ar=[[1.45,1.22],[1.55,1.18]];P.lg=[.45,-.55];P.kn=[.54,.62];P.rot=.32;P.dx=.24;P.dy=-.14;P.hr=-.16}
else if(an==='sf_lean_back'){P.ar=[[1.25,.85],[1.32,.88]];P.lg=[.44,-.44];P.kn=[.48,.42];P.rot=-d*.34;P.dx=-d*.18;P.hr=-d*.18}
else if(an==='sf_step_back'){P.ar=[[1.48,1.15],[1.52,1.12]];P.lg=[.68,-.58];P.kn=[.46,.42];P.rot=-d*.16;P.dx=-d*.24;P.dy=.06}
else if(an==='sf_hit_hi'){P.rot=-d*.32;P.dx=-d*.22;P.hr=-d*.30;P.ar=[[1.55,.45],[1.25,.65]];P.lg=[.35,-.32];P.kn=[.30,.28];P.sx=.92;P.sy=1.08}
else if(an==='sf_hit_lo'){P.rot=d*.34;P.dx=-d*.10;P.dy=-.16;P.hr=d*.24;P.ar=[[.85,1.45],[.95,1.40]];P.lg=[.32,-.30];P.kn=[.65,.62]}
else if(an==='sf_stunned'){P.rot=Math.sin(t*7.5)*.24;P.hr=Math.cos(t*7.5)*.22;P.ar=[[.65,.55],[1.15,.72]];P.lg=[.18,-.18];P.kn=[.36,.36]}
else if(an==='sf_fatigued'){const b=Math.sin(t*4.5);P.rot=d*(.24+b*.04);P.dy=-.10+b*.02;P.hr=d*.22;P.ar=[[.42,.72],[.48,.75]];P.lg=[.28,-.26];P.kn=[.48,.46]}
else if(an==='sf_knockdown'){P.rot=-d*1.48;P.dx=-d*.55;P.dy=-.06;P.ar=[[1.7,.45],[.85,.62]];P.lg=[.25,-.18];P.kn=[.35,.22]}
else if(an==='sf_surrender'){P.ar=[[2.65,.22],[2.65,.22]];P.lg=[.22,-.22];P.kn=[.25,.25];P.rot=-d*.06;P.hr=-d*.08}
else{const br=Math.sin(t*2.4+k);P.dy=br*.016;P.sy=1+br*.022;P.sx=1-br*.012;P.hr=Math.sin(t*1.1+k*1.7)*.045;P.ar=[[.08+br*.045,.18],[.08+Math.sin(t*2.4+k+1)*.045,.18]]}
if(w&&an!=='carry'&&UPPER_BODY_ANIMATIONS.has(an)){const s=Math.sin(p),c2=Math.cos(p),b=Math.abs(s);P.lg=[.58*s,-.58*s];P.kn=[Math.max(0,c2)*.5,Math.max(0,-c2)*.5];P.dy+=b*.07;P.rot+=.025*s}
return P}
let CQC=null;
function cqcStyle(n){if(/Mikey|Flaco|Pelao|Guardia|Estibador|Capitán|Ramón/i.test(n.n))return 'fighter';if(/Turista|Abuela|Tía|Sofía|Elena|Magaly|Lic\.|Valeria/i.test(n.n))return 'coward';return 'civil'}
function cqcEnd(res,txt){if(!CQC)return txt||'';const n=CQC.foe;CQC=null;
  if(res==='win'){H('c',3);H('g',-6);H('p',-3);if(!S.mask)addR(n.n,-22);tumble(n,4);news(`Hubo una pelea. ${n.n} salió derrotado.`);return txt||`Derribas a ${n.n}. El barrio comenta lo ocurrido.`}
  if(res==='flee'){H('c',1);if(!S.mask)addR(n.n,-12);shout(n,'¡Auxilio! ¡Llamen a la policía!',3);if(n.L){const q=pp(n);goal(n,clamp(q[0]+(q[0]>pl.x?12:-12),-35,102),clamp(q[1]+8,-108,35),'back')}return txt||`${n.n} huye pidiendo ayuda.`}
  if(res==='loss'){addMedicalAilment('golpe',48,'pelea callejera');addMedicalAilment('hematoma',42,'pelea callejera');const l=Math.min(S.m,20);S.m-=l;H('g',-4);tumble(pl,3);news('Alguien perdió una pelea en la calle.');return txt||`${n.n} te derriba. Quedas adolorido y pierdes $${l}.`}
  return txt||'Te retiras del combate.'}
function cqcAction(act){
  if(typeof COMBAT!=='undefined'){
    if(act==='jab'||act==='light')return COMBAT.attack('light').msg;
    if(act==='heavy')return COMBAT.attack('heavy').msg;
    if(act==='shove')return COMBAT.attack('shove').msg;
    if(act==='block')return COMBAT.block().msg;
    if(act==='dodge')return COMBAT.dodge().msg;
  }
  return 'Combate no disponible.';
}
function cqcTick(dt){
  if(typeof COMBAT!=='undefined')COMBAT.tick(dt);
  if(!CQC)return;const n=CQC.foe,q=pp(n);if(!n.vis||Math.hypot(q[0]-pl.x,q[1]-pl.z)>18){CQC=null}
}
function fight(n){if(S.e<15)return 'Estás muy cansado para pelear.';
  if(cur)closeDlg();
  if(typeof COMBAT!=='undefined'){
    COMBAT.engageLive(n);
    addCrime(1,'Pelea en vía pública',35,false,!!S.mask);wit(['¡Se formó la pelea!','¡Sepárenlos!','¡Llamen a la policía!']);
    toast(`🥊 Combate Live Action vs ${n.n}: F golpe · G fuerte · Q empujar · V bloquear · C esquivar`);
    return '';
  }
  return cqcEnd('retreat','');}
function isBrigadeHours(){const h=S.t/60;return h>=7&&h<19}
function startBrigade(ev){ev.mode='brigade';
if(!isBrigadeHours()){ev.st='waiting_hours';ev.t=tm+999;ev.truck=null;ev.peds=[];toast('⚡ Apagón fuera de horario laboral: la Brigada del Consorcio Cero solo despacha de 07:00 a 19:00.');return}
ev.id=ev.id||`blackout_${S.d||1}_${Math.round(tm)}`;
ev.st='driving_to';ev.t=tm+45;
const laneX=Math.abs(ev.x)<Math.abs(ev.x-76)?0:76;
const dir=ev.z>0?-1:1;
ev.tx=laneX+dir*1.4;ev.tz=clamp(ev.z+2.2,-104,32);
const startZ=clamp(ev.tz-dir*28,-108,35);
ev.truck={x:ev.tx,z:startZ,ax:'z',dir,len:5.2,wd:2,c:'#f59e0b',t:'truck',k:220,util:1,v:5.8,wait:0,hold:0};
ev.peds=[];
toast('🚚 La Brigada del Consorcio Cero salió desde la planta rumbo a la avería.');}
function deployBrigadeCrew(ev){
  ev.st='approach';ev.t=tm+35;ev.truck.v=0;
  if(typeof NPC_SERVICES!=='undefined'){
    const crew=NPC_SERVICES.electricalFieldCrew();
    ev.id=ev.id||`blackout_${S.d||1}_${Math.round(tm)}`;
    ev.serviceCrew=1;
    ev.workersArrived=new Set();
    ev.peds=crew;
    crew.forEach((worker,index)=>{
      worker.publicServiceTask={type:'electric',eventId:ev.id};
      worker.vis=1;
      goal(worker,ev.x+(index===0?-.85:.85),ev.z+.85,'service_blackout_arrive',{eventId:ev.id});
    });
    shout(crew[0],'Brigada CEROENERGÍA: aseguramos el poste antes de reparar.',3.2);
    return;
  }
  const tx=ev.truck.x,tz=ev.truck.z;
  const t1={x:tx+1.6,z:tz-.6,k:211,c:'#eab308',mv:0,fx:1,tg:{x:ev.x-.85,z:ev.z+.85},sp:2.2,n:'Técnico Consorcio'};
  const t2={x:tx+1.6,z:tz+.8,k:212,c:'#eab308',mv:0,fx:-1,tg:{x:ev.x+.85,z:ev.z+.85},sp:2.2,n:'Técnico Consorcio'};
  PD.push(t1,t2);ev.peds=[t1,t2];shout(t1,'Brigada Consorcio Cero: zona de trabajo.',3);
  t1.cb=()=>{if(!BLK_EV||BLK_EV!==ev)return;ev.st='fix';ev.t=tm+20;anm(t1,'wrench',20);anm(t2,'hammer',20);shout(t1,'Reparando transformador (tarifa reconexión +15%).',3.2)}
}
function triggerBlackout(mode){if(BLK_EV||!PO.length)return;let pi=0,bd=1e9;PO.forEach((q,i)=>{const d=Math.hypot(q[0]-pl.x,q[1]-pl.z);if(d<bd){bd=d;pi=i}});
const px=PO[pi][0],pz=PO[pi][1],dPole=distAt(px,pz),sec=sectorAt(px,pz),secLabel=(typeof SEC_LABELS!=='undefined'&&SEC_LABELS[sec])||sec;
const md=mode||((dPole==='barrio'||dPole==='ensanche_sur')&&Math.random()<.35?'loco':'brigade');
flash=.65;triggerSectorFault(sec,'Avería de transformador','outage');toast(`⚡ ¡PUM! Explotó un transformador en ${secLabel}. Apagón solo en este sector.`);news(`Explotó un transformador: apagón sectorial en ${secLabel} (resto de la isla con luz).`);
if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('power_cut',{district:dPole||'barrio',sourceId:'transformer_'+pi,summary:`Explosión de transformador en ${secLabel}`,data:{pole:pi,mode:md,sec},cooldown:20});
if(typeof AUDIO!=='undefined')AUDIO.play('power_cut',{x:px,z:pz,volMult:1.15});
BLK_EV={pi,x:px,z:pz,sec,secLabel,mode:md,st:'approach',t:tm+36,paid:0,peds:[],truck:null};
if(md==='loco'){
  const loco={x:clamp(px+10.5,-36,102),z:clamp(pz+4.0,-108,35),k:210,c:'#f59e0b',mv:0,fx:-1,tg:{x:px+.95,z:pz+.95},sp:2.1,n:'Tito Voltaje (Loco del Poste)',d:'Tito mira el transformador echando chispas. No sube sin que le paguen.',o:()=>[
    ...(BLK_EV&&!BLK_EV.paid?[['💵 Pagar $10 pa que intente empatar (+4 Barrio)',()=>{if(S.m<10)return 'No tienes $10 encima.';S.m-=10;BLK_EV.paid=1;H('g',4);BLK_EV.st='fix';BLK_EV.t=tm+9;anm(loco,'sweep',9);shout(loco,'¡Ahora sí! Aguántame ahí que subo.',2.8);return 'Le pagas $10 a Tito. Sube al poste a intentar empatar el cable (+4 Barrio).'}]]:[]),
    ['⚠️ Advertirle que es peligroso',()=>{shout(loco,'¡Sin cuartos ni me acerco, tranquilo!',2.6);return 'Tito dice que solo se arriesga si le pagan.'}]]};
  PD.push(loco);BLK_EV.peds.push(loco);shout(loco,'¡Se fue la luz! Si juntan $10 yo empato eso.',3.2);
  loco.cb=()=>{if(!BLK_EV||BLK_EV.mode!=='loco'||BLK_EV.paid)return;BLK_EV.st='wait_pay';BLK_EV.t=tm+32;anm(loco,'talk',4);shout(loco,'¿Nadie va a poner $10? Sin cuartos no subo.',3.2)}
}else startBrigade(BLK_EV)}
function blkTick(dt){if(!BLK_EV){blkCd-=dt;if(blkCd<0){blkCd=95+Math.random()*80;if(S.t>1080||S.t<360||S.ev==='apagon')triggerBlackout()}return}
const ev=BLK_EV;
if(ev.st==='waiting_hours'){if(isBrigadeHours()){toast('🚚 07:00 — La Brigada del Consorcio Cero salió a reparar el transformador.');startBrigade(ev)}return}
if(ev.st==='driving_to'&&ev.truck){
  const dz=ev.tz-ev.truck.z;
  if(Math.abs(dz)<=.9){ev.truck.z=ev.tz;deployBrigadeCrew(ev)}
  else{ev.truck.z+=Math.sign(dz)*6.2*dt;ev.truck.dir=dz>=0?1:-1}
  return;
}
if(ev.st==='returning'&&ev.truck){
  ev.truck.z+=ev.truck.dir*6.5*dt;
  if(Math.abs(ev.truck.z-ev.tz)>32||ev.truck.z<-108||ev.truck.z>36){ev.truck=null;BLK_EV=null}
  return;
}
if(ev.st==='wait_pay'&&tm>=ev.t){
  const loco=ev.peds[0];
  if(Math.random()<.2){
    ev.paid=1;ev.st='fix';ev.t=tm+9;
    if(loco){anm(loco,'sweep',9);shout(loco,'¡Al fin juntaron los $10 los vecinos! Allá voy.',3)}
  }else{
    if(loco){loco.o=null;shout(loco,'Sin cuartos no me electrocuto. Ahí se quedan sin luz.',3.2);loco.tg={x:clamp(ev.x+16,-36,102),z:clamp(ev.z+8,-108,35)};loco.cb=()=>{loco.gone=1}}
    startBrigade(ev);
  }
  return;
}
if(ev.st==='fix'&&tm>=ev.t){
  if(ev.mode==='loco'){
    const loco=ev.peds[0],ok=Math.random()<.55;
    if(ok){if(ev.sec&&S.sectors&&S.sectors[ev.sec]){S.sectors[ev.sec].st='restored';S.sectors[ev.sec].stage='idle';S.sectors[ev.sec].cause='';S.sectors[ev.sec].restoredAt=tm}if(S.ev!=='apagon')BLK=false;if(loco){loco.o=null;anm(loco,'cheer',3);shout(loco,'¡LISTO! ¡Que se haga la luz!',3.5);loco.tg={x:clamp(ev.x+14,-36,102),z:clamp(ev.z+6,-108,35)};loco.cb=()=>{loco.gone=1}}toast(`💡 ¡Tito Voltaje empató el cable! Volvió la luz en ${ev.secLabel||'el sector'}.`);news(`El Loco del Poste arregló el transformador en ${ev.secLabel||'el barrio'}.`);witAt(ev.x,ev.z,['¡VOLVIÓ LA LUZ!','¡Ese loco resuelve más que el Consorcio!']);BLK_EV=null}
    else{flash=.85;if(loco){loco.o=null;tumble(loco,3.5);shout(loco,'¡AY MI MADRE, ME DIO CORRIENTE!',3.5)}spawnAmb(ev.x,ev.z,'¡Corrientazo en el poste, abran paso!');toast(`⚡ ¡Tito Voltaje falló y recibió un corrientazo! ${ev.secLabel||'El sector'} sigue sin luz.`);news('Un vecino recibió un corrientazo intentando arreglar un poste.');ev.st='zapped';ev.t=tm+4}
  }else{
    if(ev.sec&&S.sectors&&S.sectors[ev.sec]){S.sectors[ev.sec].st='restored';S.sectors[ev.sec].stage='idle';S.sectors[ev.sec].cause='';S.sectors[ev.sec].restoredAt=tm}if(S.ev!=='apagon')BLK=false;PM=Math.max(PM,1.15);toast(`💡 La brigada del Consorcio restauró la luz en ${ev.secLabel||'el sector'} y regresa a su base.`);news(`Brigada del Consorcio Cero reparó la avería eléctrica en ${ev.secLabel||'el sector'}.`);
    if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('relief_event',{district:distAt(ev.x,ev.z)||'barrio',sourceId:'transformer_'+ev.pi,summary:'Brigada restauró servicio eléctrico',data:{kind:'power'},cooldown:15});
    ev.st='returning';
    if(ev.serviceCrew&&typeof NPC_SERVICES!=='undefined'){
      NPC_SERVICES.finishBlackoutRepair(ev);
      NPC_SERVICES.returnElectricalCrew(ev);
    }else{
      ev.peds.forEach(t=>{shout(t,'Trabajo facturado. Volvemos a base.',2);if(ev.truck){t.tg={x:ev.truck.x+1.5,z:ev.truck.z};t.cb=()=>{t.gone=1}}else t.gone=1});
    }
    if(!ev.truck)BLK_EV=null;
  }
}else if(ev.st==='zapped'&&tm>=ev.t){
  const loco=ev.peds[0];if(loco){loco.tg={x:clamp(ev.x+12,-36,102),z:clamp(ev.z+6,-108,35)};loco.cb=()=>{loco.gone=1}}
  startBrigade(ev)
}}
function retenDlg(){const v=riding;if(!v||v.t==='bici')return;const hasP=(v.t==='car'&&S.vs.car.glove.includes('papeles'))||S.inv.includes('papeles'),missingDocs=[];if(!S.lic)missingDocs.push('Conducir sin licencia');if(!hasP)missingDocs.push('Conducir sin papeles');let doneR=0;
  show({n:'🚔 Retén AMET — Control de Tránsito',lock:()=>!doneR,o:()=>doneR?[]:[
    ...(hasP&&S.lic?[['✅ Mostrar papeles y Licencia (100% legal, +3 Policía)',()=>{doneR=1;H('p',3);return 'El agente saluda cuadrado: «Licencia y seguro al día. Buen viaje, ciudadano ejemplar.»'}]]:[]),
    ['Pagar «tarifa oficial» sin recibo ($28)',()=>{if(S.m<28)return 'No tienes $28 encima.';S.m-=28;doneR=1;H('p',1);return 'El agente dobla el billete en la libreta: «Siga con cuidado.»'}],
    [`Aceptar multa formal ($45; ${missingDocs.length?`faltan: ${missingDocs.join(' y ')}`:'solicitud de revisión'})`,()=>{doneR=1;S.fines+=45;missingDocs.forEach(charge=>{if(!S.charges.includes(charge))S.charges.push(charge)});S.charges=S.charges.slice(-6);return `Te entregan la boleta de $45${missingDocs.length?` por ${missingDocs.join(' y ')}`:''} para pagar en la Comisaría Metropolitana.`}],
    ['Acelerar y fugarte (Nv.2 Buscado)',()=>{doneR=1;addCrime(2,'Fuga de retén AMET',55,true);return '¡Aceleras dejando atrás el retén! La patrulla avisa por radio.'}]]},
    'Un agente AMET levanta la mano junto a la patrulla: «Buenas, ciudadano. Licencia, matrícula y seguro del Consorcio, por favor.»')}
function bustDlg(cop){let doneB=0;const bCost=Math.round(Math.max(30,(S.fines||40)*.75));
  show({n:'🚨 ¡Alto! Policía Metropolitana',lock:()=>!doneB,o:()=>doneB?[]:[
    ['Entregarte (ir a Comisaría Metropolitana)',()=>{doneB=1;arrestPlayer();return ''}],
    ...(S.wanted<=2?[[`Ofrecer «tarifa oficial» ($${bCost})`,()=>{if(S.m<bCost)return `No tienes $${bCost} encima.`;S.m-=bCost;doneB=1;clearPolice();H('g',-3);return `El agente mira a ambos lados y guarda los $${bCost}: «Que no te vuelva a ver por aquí.»`}]]:[]),
    ['Forcejear y escapar (-20 energía · Nv.3)',()=>{doneB=1;S.e=Math.max(0,S.e-20);tumble(cop,4);addCrime(3,'Resistencia a la autoridad',60,true);return '¡Empujas al agente y echas a correr! Escóndete en un callejón o local.'}]]},
    `El agente te bloquea el paso con las esposas listas.\nNivel de búsqueda: ${S.wanted} · Cargos: ${S.charges.join(', ')||'Infracción'}`)}
let patrolContact=false;
function patrolSees(c,d,inAlley){
  if(inBld||d>(inAlley?5:24)||buildingOccludesSegment(c.x,c.z,pl.x,pl.z))return false;
  if(d<4)return true;
  const heading=c.fm==='s'?(c.fx<0?-Math.PI/2:Math.PI/2):c.fm==='b'?Math.PI:0;
  const forward=((pl.x-c.x)*Math.sin(heading)+(pl.z-c.z)*Math.cos(heading))/d;
  return forward>-.25||c.trackingUntil>tm;
}
function copTick(dt){patrolContact=false;COPS=COPS.filter(c=>!c.gone);
  if(upFloor){if(S.wanted>0&&upFloor.id!=='comisaria_p2'){evadeT-=dt*1.4;if(evadeT<=0){COPS.forEach(c=>{c.gone=1});COPS=[];S.wanted=S.wanted===1?0:S.wanted-1;evadeT=18;toast('🕵️ Despistaste a la patrulla desde adentro.')}}return}
  if(riding&&riding.t!=='bici'&&!cur&&S.wanted<=1){retCd-=dt;if(retCd<0){const d=distAt(pl.x,pl.z);retCd=65+Math.random()*55;if(d!=='barrio'||S.ev==='redada'){
    const nearIntersection=ICS.some(([ix,iz])=>Math.hypot(pl.x-ix,pl.z-iz)<10),nearNorthCheckpoint=Math.hypot(pl.x-12,pl.z+165.4)<14;
    if(nearIntersection||nearNorthCheckpoint){vel=0;retenDlg();return}
  }}}
  if(S.wanted<=0){if(COPS.length){COPS.forEach(c=>{c.gone=1});COPS=[]}
    if(S.wardrobe&&!S.wardrobe.pantsOn&&!inBld&&!upFloor){
      const cp=TR.find(v=>v.cop&&Math.hypot(v.x-pl.x,v.z-pl.z)<14);
      const witN=AM.concat(NP).find(o=>o.vis&&o.t!=='dog'&&Math.hypot(pp(o)[0]-pl.x,pp(o)[1]-pl.z)<7.5&&!(o.sht>tm));
      if(witN)shout(witN,['¡Ey, está en calzones en la calle!','¡Llamen a la policía, exhibicionista!','¡Ponte pantalones, loco!'][witN.k%3],2.6);
      if(cp&&!(cp.sht>tm)){shout(cp,'¡Alto! Exhibicionismo público en la vía.',2.8);addCrime(1,'Exhibicionismo público',45,true)}
    }
    if(S.wardrobe&&(S.wardrobe.daysSame>=2||S.wardrobe.dirty>=50)&&!upFloor&&Math.random()<dt*.06){
      const witN=AM.concat(NP).find(o=>o.vis&&o.t!=='dog'&&Math.hypot(pp(o)[0]-pl.x,pp(o)[1]-pl.z)<5.5&&!(o.sht>tm));
      if(witN)shout(witN,S.wardrobe.dirty>=50?'¡Lava esa ropa, está toda manchada!':`Oye, llevas ${S.wardrobe.daysSame} días con la misma ropa...`,2.6);
    }
    if(S.mask&&!inBld&&distAt(pl.x,pl.z)==='ciudad'){const cp=TR.find(v=>v.cop&&Math.hypot(v.x-pl.x,v.z-pl.z)<10&&!(v.sht>tm));if(cp)shout(cp,'¡Ey! Quítate esa máscara en Distrito Central.',2.4)}return}
  const inAlley=ALY.some(a=>pl.x>a[0]&&pl.x<a[2]&&pl.z>a[1]&&pl.z<a[3]),hidNow=inAlley||!!inBld;
  const maxC=Math.min(2,S.wanted),dNow=distAt(pl.x,pl.z);
  if(COPS.length<maxC&&!hidNow&&(dNow!=='barrio'||S.wanted>=2||S.ev==='redada')){
    const angC=Math.random()*6.28,cx=pl.x+Math.cos(angC)*15,cz=pl.z+Math.sin(angC)*15;
    const spawn={x:cx,z:cz};
    col(spawn,.4);
    if(!bldAt(cx,cz,.4)&&Math.hypot(spawn.x-cx,spawn.z-cz)<.1){
    const cp={x:cx,z:cz,k:215+(COPS.length%2),c:'#1e3a8a',mv:0,fx:1,tg:{x:pl.x,z:pl.z},sp:3.1+S.wanted*.35,n:'Agente Policía'};
    PD.push(cp);COPS.push(cp);shout(cp,'¡Alto, Policía Metropolitana!',2.6)}}
  let seen=false;
  for(const c of COPS){if(c.at>tm&&(c.aa==='down'||c.aa==='fall'))continue;
    const d=Math.hypot(pl.x-c.x,pl.z-c.z);
    if(patrolSees(c,d,inAlley)){
      patrolContact=seen=true;
      c.trackingUntil=tm+1.2;
      c.lastSeen={x:pl.x,z:pl.z};
      c.tg=c.lastSeen;
      c.searchStep=0;
      c.sp=3.1+S.wanted*.35;
      evadeT=12+S.wanted*3;
      if(d<1.35&&!cur){bustDlg(c);return}
    }else if(!c.tg&&c.lastSeen&&c.searchStep<4){
      const angle=(c.searchStep++ + c.k)*Math.PI/2;
      const x=c.lastSeen.x+Math.sin(angle)*4,z=c.lastSeen.z+Math.cos(angle)*4;
      if(!bldAt(x,z,.4)){c.tg={x,z};c.sp=2.4}
    }
  }
  if(!seen){evadeT-=dt;if(evadeT<=0){COPS.forEach(c=>{c.gone=1});COPS=[];
    if(S.wanted===1){S.wanted=0;toast('🕵️ Despistaste a la patrulla. La alerta bajó.')}
    else{S.wanted=Math.max(1,S.wanted-1);evadeT=18;toast(S.charges?.length?'🕵️ Los despistaste por ahora, pero tu expediente sigue abierto en Comisaría.':'🕵️ La búsqueda continúa en la zona. Sigue fuera de vista.')}}}}
let robCd=55;
function spawnNpcMug(){
  const cands=AM.filter(o=>o.vis&&!o.clerk&&o.t!=='dog'&&o.t!=='kid'&&o.L&&!bldAt(o.x,o.z,.2)&&Math.hypot(o.x-pl.x,o.z-pl.z)<38);
  if(!cands.length)return false;
  const vic=cands[Math.random()*cands.length|0],mug={x:vic.x+1.1,z:vic.z+.3,k:240+(PD.length%10),c:'#1e293b',mv:0,fx:-1,tg:null,sp:3.2,n:'Asaltante callejero',crimeDone:0};
  mug.o=()=>mug.crimeDone?[]:[
    ['🛡️ Defender a '+vic.n+' (+$25, +10 Barrio, +6 Policía)',()=>{mug.crimeDone=1;mug.gone=1;anm(pl,'punch',1.2);S.m+=25;H('g',10);H('p',6);addR(vic.n,15);toast(`🛡️ Frustraste el asalto a ${vic.n} (+$25).`);news(`Un vecino impidió un asalto callejero contra ${vic.n}.`);return `${vic.n} respira aliviado: «¡Me salvaste, hermano! Toma $25 de agradecimiento.»`}],
    ['🕶️ Dejarlo pasar',()=>{return 'Decides no intervenir en el asalto.'}]
  ];
  PD.push(mug);anm(mug,'punch',4);anm(vic,'hit',4);
  shout(mug,['¡Suelta el celular y el efectivo!','¡Dame la cartera, rápido!','¡No hagas bulto y suelta eso!'][Math.random()*3|0],3.5);variedShout(vic,'asalto_victima',['¡Auxilio, me están atracando!','¡Ayuda, que me quieren quitar todo!','¡Llamen a la Policía, me están robando!','¡Suéltame, loco!'],3.5);
  toast(`🚨 Asalto en la calle cerca de ${vic.n}! Puedes intervenir.`);
  afterGame(10,()=>{if(mug.crimeDone||mug.gone)return;mug.crimeDone=1;const st=Math.min(vic.L.m,15+Math.round(Math.random()*20));vic.L.m=Math.max(0,vic.L.m-st);variedShout(vic,'asalto_despues',['¡Me quitaron la cartera!','¡No puede ser, ahí tenía lo del día!','¡Qué impotencia, se fue con mi dinero!','¡Menos mal que no me hizo más daño!'],3);mug.tg={x:clamp(mug.x+18,-35,102),z:clamp(mug.z-12,-108,35)};mug.cb=()=>{mug.gone=1};news(`Asaltaron a ${vic.n} en plena calle (-$${st}).`);const vDist=distAt(vic.x,vic.z);if(typeof ECO!=='undefined')ECO.addHeat(vDist,8);if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('security_drop',{district:vDist||'barrio',sourceId:'mug_'+vic.k,summary:`Asalto callejero a ${vic.n}`,data:{stolen:st},cooldown:15})});
  return true}
function spawnShopRaid(){
  const shops=B.filter(b=>b.int&&['rosa','nuevo','botica','cafe','pawn'].includes(b.int.id)&&Math.hypot(b.x-pl.x,b.z-pl.z)<42);
  if(!shops.length)return false;
  const b=shops[Math.random()*shops.length|0],st0=b.int.st&&b.int.st.find(s=>s.seller),slName=(st0&&st0.seller)||'el vendedor';
  const slNpc=findNpc(slName);if(slNpc&&!slNpc.vis)return false;
  const rob={x:b.x,z:b.z+b.d/2-.9,k:250+(PD.length%10),c:'#7f1d1d',mv:0,fx:1,tg:null,sp:3.3,n:'Ladrón en '+b.n,crimeDone:0};
  rob.o=()=>rob.crimeDone?[]:[
    ['🛡️ Detener al ladrón en '+b.n+' (+$35, +8 Comerciantes)',()=>{rob.crimeDone=1;rob.gone=1;anm(pl,'punch',1.2);S.m+=35;H('m',8);H('p',8);H('g',6);addR(slName,12);toast(`🛡️ Detuviste el asalto en ${b.n} (+$35).`);news(`Frustran intento de robo en ${b.n}.`);return `${slName} te agradece emocionado: «¡Gracias por defender mi negocio! Toma $35.»`}],
    ['🏃 Salir del local',()=>{return 'Te apartas mientras el ladrón actúa.'}]
  ];
  PD.push(rob);anm(rob,'punch',4);
  shout(rob,['¡Vacía la caja rápido!','¡Abre la caja, ahora mismo!','¡No te muevas y dame el dinero!'][Math.random()*3|0],3.5);if(slNpc)variedShout(slNpc,'asalto_comercio_victima',['¡Socorro, me están robando!','¡Llamen a la Policía, rápido!','¡No se lleven la caja!','¡Ayuda, por favor!'],3.5);
  toast(`🚨 ¡Están asaltando ${b.n}!`);
  afterGame(11,()=>{if(rob.crimeDone||rob.gone)return;rob.crimeDone=1;rob.tg={x:b.x,z:b.z+b.d/2+14};rob.cb=()=>{rob.gone=1};news(`Un ladrón asaltó ${b.n} y huyó.`);if(typeof ECO!=='undefined')ECO.onShopIncident(b.int.id,'theft',{witnessed:1,mask:1});if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('security_drop',{district:b.sty||distAt(b.x,b.z)||'barrio',sourceId:b.int.id,summary:`Asalto comercial en ${b.n}`,data:{bId:b.int.id},cooldown:15})});
  return true}
function npcCrimeTick(dt){if(upFloor)return;robCd-=dt;if(robCd>0)return;
  robCd=(S.t<360||S.t>=1140)?52+Math.random()*28:82+Math.random()*40;
  if(Math.random()<.5){if(!spawnNpcMug())spawnShopRaid()}else{if(!spawnShopRaid())spawnNpcMug()}}
function evn(dt){aev-=dt;if(aev<0){aev=45+Math.random()*45;randEv()}sev-=dt;if(sev<0){sev=6+Math.random()*6;anm(AM[Math.random()<.5?0:1],'slam',.7)}
fev-=dt;if(fev<0){fev=70+Math.random()*60;const a=AM[8],b=AM[9],s0=[a.say,b.say];anm(a,'punch',9);anm(b,'punch',9);a.fx=b.x>a.x?1:-1;b.fx=-a.fx;a.say='¡Te voy a dar!';b.say='¡Prueba, pues!';toast('Se armó una pelea en el callejón.');news('Pelea en el callejón.');afterGame(9,()=>{a.say=s0[0];b.say=s0[1]})}
if(S.ev==='tormenta')rainT=.9;else{wxCd-=dt;if(wxCd<0){if(rainT>0){rainT=0;wxCd=190+Math.random()*140;toast('☀️ Escampa la lluvia y despeja el cielo en Isla Cero.')}else if(Math.random()<.22){rainT=Math.random()<.28?.82:.42;wxCd=22+Math.random()*20;toast(rainT>.7?'⛈️ Chubasco tropical pasajero en Isla Cero.':'🌧️ Llovizna ligera en la isla.')}else{wxCd=140+Math.random()*110}}}
RAIN+=(rainT-RAIN)*Math.min(1,dt*.45);flash=Math.max(0,flash-dt*2.2);
if(RAIN>.78&&Math.random()<dt*.035){flash=.75}
gtTick();blkTick(dt);sectorTick(dt);copTick(dt);ambTick();npcCrimeTick(dt);if(typeof nightCoroTick==='function')nightCoroTick(dt)}
function limbF(u,sx,y,st,l,wd,col,shoe,pantsStyle,shoeStyle,skin){const fwd=st>0,sc=1+st*.18,lift=Math.max(0,-st)*.14;ctx.save();ctx.translate(sx*u,(y-lift)*u);
ctx.fillStyle=fwd?col:sh(col,.8);ctx.beginPath();ctx.roundRect?ctx.roundRect(-wd*u/2,0,wd*u,l*sc*u,wd*u*.4):ctx.rect(-wd*u/2,0,wd*u,l*sc*u);ctx.fill();ctx.stroke();
if(pantsStyle==='shorts'||pantsStyle==='skirt'){ctx.fillStyle=col;ctx.fillRect(-wd*u*.58,0,wd*u*1.16,l*sc*u*.4);ctx.fillStyle=skin||'#c68642';ctx.fillRect(-wd*u*.43,l*sc*u*.4,wd*u*.86,l*sc*u*.54)}else if(pantsStyle==='cargo'){ctx.fillStyle=sh(col,1.25);ctx.fillRect(-wd*u*.55,l*sc*u*.43,wd*u*1.1,l*sc*u*.22)}else if(pantsStyle==='joggers'){ctx.fillStyle=sh(col,.65);ctx.fillRect(-wd*u*.5,l*sc*u*.77,wd*u,l*sc*u*.12)}else if(pantsStyle==='jeans'){ctx.strokeStyle=sh(col,1.5);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,l*sc*u*.8);ctx.stroke()}
if(shoe){ctx.fillStyle=fwd?shoe:sh(shoe,.82);ctx.beginPath();const boot=shoeStyle==='boots',sandal=shoeStyle==='sandals';ctx.roundRect?ctx.roundRect(-wd*u*.58,(l*sc-(boot?.23:.11))*u,wd*u*1.16,(boot?.27:sandal?.09:.15)*u,.05*u):ctx.rect(-wd*u*.58,(l*sc-.11)*u,wd*u*1.16,.15*u);ctx.fill();ctx.stroke();if(!sandal){ctx.fillStyle=shoeStyle==='loafers'?'#d6bc9a':'#fff';ctx.fillRect(-wd*u*.56,(l*sc+.01)*u,wd*u*1.12,.032*u)}}ctx.restore()}
function armF(u,sx,st,a1,a2,sl,skin,tool,act,offX){const moving=(act==='walk'||act==='run'||act==='tired'),bare=sl===skin,ox=offX!==undefined?offX:(bare?.33:.41);
if(act==='scoot'||act==='ride'){
  // El antebrazo apunta hacia la cámara y se acorta en la vista frontal.
  ctx.save();
  ctx.translate(sx*(bare?ox-.02:.35)*u,-1.24*u);
  ctx.scale(sx,1);
  ctx.lineCap='round';
  const segment=(x,y,ex,ey,color,width)=>{
    ctx.beginPath();ctx.moveTo(x*u,y*u);ctx.lineTo(ex*u,ey*u);
    ctx.strokeStyle=OL;ctx.lineWidth=(width+.055)*u;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=width*u;ctx.stroke();
  };
  segment(0,0,.065,.25,sl,.145);
  segment(.065,.25,-.075,.17,skin,.13);
  ctx.restore();return;
}
if(!moving){
  const inward=act==='eat'||act==='drink'||act==='phone'||act==='think'||act==='smoke'||act==='shower'||act==='block'||act==='wash'||act==='cook'||act==='counter';
  const signedForearm=act==='wave'||act==='talk'||act==='doubt'||act==='argue'||act==='handshake'||act==='swim';
  const ang1=act==='hammer'?(sx>0?Math.min(1.55,Math.abs(a1)*.62):.35):act==='sweep'?.38:inward?Math.min(1.45,Math.abs(a1)*.72):Math.abs(a1);
  const ang2=act==='hammer'?(sx>0?.35:.25):inward?-Math.min(1.35,Math.abs(a2)*.82):signedForearm?a2:Math.abs(a2);
  arm(u,sx,DR*sx*ang1,DR*sx*ang2,sl,skin,tool,0,bare?ox-.02:.39);return
}
const fwd=st>0,sc=1+st*.2,angOut=sx*(.12+Math.abs(st)*.1);
ctx.save();ctx.translate(sx*ox*u,-1.24*u);ctx.rotate(-angOut);
ctx.fillStyle=fwd?sl:sh(sl,.8);ctx.beginPath();ctx.roundRect?ctx.roundRect((bare?-.072:-.085)*u,-.03*u,(bare?.144:.17)*u,.36*sc*u,.07*u):ctx.rect(-.085*u,0,.17*u,.36*sc*u);ctx.fill();ctx.stroke();
ctx.translate(0,.33*sc*u);ctx.rotate(sx*.06);
ctx.fillStyle=fwd?skin:sh(skin,.85);ctx.beginPath();ctx.roundRect?ctx.roundRect(-.07*u,-.02*u,.14*u,.31*sc*u,.06*u):ctx.rect(-.07*u,0,.14*u,.31*sc*u);ctx.fill();ctx.stroke();
if(bare){ctx.fillStyle=fwd?skin:sh(skin,.85);ctx.beginPath();ctx.arc(0,0,.068*u,0,7);ctx.fill()}
ctx.fillStyle=fwd?skin:sh(skin,.85);ctx.beginPath();ctx.arc(0,.31*sc*u,.092*u,0,7);ctx.fill();ctx.stroke();ctx.restore()}
function captureGlobalSprite(identity,c,x,y,s,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty){
  const renderer=window.ISLA_GLOBAL_CHARACTER_RENDERER;
  if(!renderer||!renderer.enabled||!renderer.isCapturing)return false;
  if(identity===null&&typeof k==='string')identity={id:`character:${k}`};
  if(identity===null&&k===9&&c===plColor())identity={actor:pl,id:'player',role:'player',appearanceVersion:JSON.stringify(S.wardrobe)};
  return renderer.captureSprite(identity,[c,64,145,43,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty],x,y,s);
}
function sprite(c,x,y,s,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty,renderIdentity=null,drawContext=ctx,forceCanvas=false){
  if(renderIdentity&&typeof renderIdentity.save==='function'){
    drawContext=renderIdentity;
    renderIdentity=null;
  }
  if(drawContext&&typeof drawContext.save!=='function'){
    if(!renderIdentity)renderIdentity=drawContext;
    drawContext=ctx;
  }
  if(!drawContext)throw new TypeError('Se requiere un contexto de dibujo para el personaje.');
  if(!forceCanvas&&drawContext===legacyMainContext&&captureGlobalSprite(renderIdentity,c,x,y,s,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty))return;
  const previousContext=ctx;
  ctx=drawContext;
  try{return drawSprite(c,x,y,s,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty)}
  finally{ctx=previousContext}
}
function drawSprite(c,x,y,s,k,w,fx,bob,sp,an,bk,fm,umb,npcDirty){ // personaje cartoon 3D articulado (frente, espalda y perfil)
const appearance=window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.characters&&window.ISLA_MODEL_DATA.characters[String(k)],u=s,L=look(k),act=an||(w?'walk':sp?'talk':'idle'),P=pose(k,w,act,sp,fx);if(appearance){if(typeof appearance.shirt==='string')c=appearance.shirt;const body=appearance.body||{};P.sx*=Number.isFinite(body.width)?clamp(body.width,.65,1.45):1;P.sy*=Number.isFinite(body.height)?clamp(body.height,.65,1.45):1}DR=fx>=0?1:-1;
const diagonal=(fm==='df'||fm==='db')&&!['sit','lie','sleep','down','fall'].includes(act);
const view=bk||fm==='db'?'b':fm==='df'?'f':(fm||(w?'s':'f'));
ctx.save();ctx.translate(x,y);
const onBed=k===9&&act==='sleep'&&typeof pl!=='undefined'&&pl.bedSleep&&pl.bedSleep.until>tm;
const shS=clamp(1-P.dy*.75,.55,1.08);
if(!onBed){ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(0,0,.52*u*shS,.18*u*shS,0,0,7);ctx.fill()}
if(act==='run'){ctx.fillStyle='rgba(245,235,215,.55)';for(let i=0;i<2;i++){const ph=(tm*6+k+i*.5)%1;ctx.beginPath();ctx.arc((view==='s'?-DR:0)*(.25+ph*.65)*u,-(.08+ph*.22)*u,(.14*(1-ph)+.04)*u,0,7);ctx.fill()}}
const prone=['sleep','lie','down','fall'].includes(act);
ctx.rotate(view==='s'||prone?P.rot:P.rot*.35);ctx.translate((view==='s'||prone?P.dx:0)*u,-P.dy*u);ctx.scale(P.sx,P.sy);ctx.lineWidth=Math.max(1.2,u*.078);ctx.strokeStyle=OL;
const isPl=k===9,wd=isPl&&S.wardrobe?S.wardrobe:null,isFem=L.gender==='female';
const sleeveless=['tank','sundress','jersey','offshoulder','corset_top'].includes(L.ot);
const sk=L.sk,slC=(wd&&!wd.topOn)||sleeveless?sk:c,pt=(wd&&!wd.pantsOn)?sk:(L.pt||'#33415c'),shC=(wd&&!wd.shoesOn)?null:(L.sh||'#f8fafc');
const armOff=(wd&&!wd.topOn)?(isFem?.30:.34):(isFem?.36:.41);
const drawUnderwear=()=>{if(!wd||wd.pantsOn)return;const uc=isFem?(wd.braCol||wd.underwearCol||'#f472b6'):(wd.underwearCol||'#f8fafc');ctx.fillStyle=uc;if(isFem){ctx.beginPath();ctx.moveTo(-.30*u,-.56*u);ctx.lineTo(.30*u,-.56*u);ctx.lineTo(.14*u,-.34*u);ctx.lineTo(-.14*u,-.34*u);ctx.closePath();ctx.fill();ctx.stroke()}else{ctx.fillRect(-.32*u,-.56*u,.64*u,.22*u);ctx.strokeRect(-.32*u,-.56*u,.64*u,.22*u);ctx.fillStyle='#1e293b';ctx.fillRect(-.32*u,-.56*u,.64*u,.055*u)}};
if(BACK_FLOWING_HAIRS.has(L.hs)&&view!=='b')drawLongHairBehind(u,L,k,sp,P.hr,view==='s'?DR:0);
if(diagonal){
  // Tres cuartos: el brazo lejano queda detrás de la ropa y el cercano cruza el torso.
  const back=view==='b',across=back?-DR:DR,near=across>0?0:1,far=1-near;
  const drawLeg=(i,depth)=>{
    ctx.save();
    ctx.translate(0,depth*.045*u);
    limb(u,depth<0?across*.14:-across*.14,-.52,-DR*P.lg[i]*.72,DR*P.kn[i]*.72,
      act==='crouch'?.38:.52,.17,pt,shC,depth<0?1:0,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
    ctx.restore();
  };
  const drawArm=(i,depth)=>arm(u,depth<0?across:-across,P.ar[i][0]*.78,P.ar[i][1],
    slC,sk,i===1?P.tool:0,depth<0?1:0,armOff*.75);
  drawLeg(far,-1);
  drawLeg(near,1);
  drawUnderwear();
  drawArm(far,-1);
  ctx.save();
  ctx.translate(DR*.035*u,0);
  ctx.scale(.86,1);
  outfit(u,c,L,back,false,isPl,npcDirty);
  ctx.restore();
  drawArm(near,1);
  ctx.save();
  ctx.translate(DR*.045*u,0);
  ctx.scale(.94,1);
  if(back&&BACK_FLOWING_HAIRS.has(L.hs))drawLongHairBehind(u,L,k,sp,P.hr,DR);
  drawHead(u,k,DR,sp,back,act,P.hr,false,true);
  ctx.restore();
}else if(view==='f'||view==='b'){
  const sw=act==='run'?Math.sin(tm*15.5+k):act==='walk'?Math.sin(tm*9.2+k):act==='dance'?Math.sin(tm*7+k)*.7:act==='tired'&&w?Math.sin(tm*5.5+k)*.5:act==='crouch'&&w?Math.sin(tm*7.5+k)*.6:(w&&(act==='carry'||UPPER_BODY_ANIMATIONS.has(act)))?Math.sin(tm*9.2+k)*.85:0;
  if(['sit','lie','sleep','down','fall'].includes(act)){
    limb(u,-.17,-.52,-P.lg[0],P.kn[0],.52,.17,pt,shC,0,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
    limb(u,.17,-.52,-P.lg[1],P.kn[1],.52,.17,pt,shC,0,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
  }else{
    const legLen=act==='crouch'?.38:.52;
    limbF(u,-.17,-.52,sw,legLen,.17,pt,shC,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
    limbF(u,.17,-.52,-sw,legLen,.17,pt,shC,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
  }
  drawUnderwear();
  if(view==='b'){armF(u,-1,-sw,P.ar[0][0],P.ar[0][1],slC,sk,0,act,armOff);armF(u,1,sw,P.ar[1][0],P.ar[1][1],slC,sk,P.tool,act,armOff);outfit(u,c,L,true,false,isPl,npcDirty);if(BACK_FLOWING_HAIRS.has(L.hs))drawLongHairBehind(u,L,k,sp,P.hr,0);drawHead(u,k,0,sp,true,act,P.hr,false)}
  else{outfit(u,c,L,false,false,isPl,npcDirty);drawHead(u,k,w?0:fx*.3,sp,false,act,P.hr,false);armF(u,-1,-sw,P.ar[0][0],P.ar[0][1],slC,sk,0,act,armOff);armF(u,1,sw,P.ar[1][0],P.ar[1][1],slC,sk,P.tool,act,armOff)}
}else{
  const bI=DR>0?0:1,fI=1-bI;
  limb(u,bI?.12:-.12,-.52,-DR*P.lg[bI],DR*P.kn[bI],.52,.17,pt,shC,1,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
  arm(u,bI?1:-1,P.ar[bI][0],P.ar[bI][1],slC,sk,bI===1?P.tool:0,1,.12);
  drawUnderwear();
  outfit(u,c,L,false,true,isPl,npcDirty);
  limb(u,fI?.12:-.12,-.52,-DR*P.lg[fI],DR*P.kn[fI],.52,.17,pt,shC,0,wd&&!wd.pantsOn?'regular':L.pants,L.shoes,sk);
  drawHead(u,k,fx,sp,false,act,P.hr,true);
  arm(u,fI?1:-1,P.ar[fI][0],P.ar[fI][1],slC,sk,fI===1?P.tool:0,0,.12);
}
if(act==='cheer'){ctx.fillStyle='#ffd166';for(let i=0;i<3;i++){const a2=tm*7+i*2.1;ctx.beginPath();ctx.arc(Math.cos(a2)*.65*u,-2.1*u+Math.sin(a2)*.35*u,.07*u,0,7);ctx.fill()}}
else if(act==='smoke'){ctx.fillStyle='rgba(226,232,240,.65)';for(let i=0;i<3;i++){const ph=(tm*1.4+i*.33)%1;ctx.beginPath();ctx.arc(DR*(.28+ph*.22)*u,(-1.72-ph*.85)*u,(.07+ph*.14)*u,0,7);ctx.fill()}}
else if(act==='shower'){ctx.fillStyle='rgba(56,189,248,.78)';for(let i=0;i<4;i++){const ph=(tm*2.8+i*.25)%1;ctx.beginPath();ctx.arc((-.35+i*.24)*u,(-2.25+ph*1.4)*u,.06*u,0,7);ctx.fill()}ctx.fillStyle='rgba(255,255,255,.72)';ctx.beginPath();ctx.arc(.28*u,-1.95*u,.09*u,0,7);ctx.arc(-.26*u,-1.75*u,.07*u,0,7);ctx.fill()}
else if(act==='sleep'){ctx.fillStyle='#bae6fd';ctx.font=`900 ${Math.max(7,u*.34)}px system-ui`;ctx.textAlign='center';const ph=(tm*.9)%1;ctx.fillText('Zzz',(DR*.28+ph*.22)*u,(-2.05-ph*.55)*u)}
else if(act==='cook'){ctx.fillStyle='rgba(248,250,252,.58)';for(let i=0;i<3;i++){const ph=(tm*1.6+i*.33)%1;ctx.beginPath();ctx.arc(DR*(.36+Math.sin(tm*5+i)*.08)*u,(-1.15-ph*.7)*u,(.06+ph*.09)*u,0,7);ctx.fill()}}
else if(act==='wrench'){ctx.fillStyle='#fde047';for(let i=0;i<3;i++){const a2=tm*15+i*2.1,r2=(.15+((tm*4+i*.3)%1)*.25)*u;ctx.beginPath();ctx.arc(DR*.45*u+Math.cos(a2)*r2,-1.05*u+Math.sin(a2)*r2,.045*u,0,7);ctx.fill()}}
else if(act==='hit'){ctx.fillStyle='#ffb703';ctx.beginPath();ctx.arc(DR*.38*u,-1.45*u,.18*u,0,7);ctx.fill();ctx.stroke()}
else if(act==='wash'){ctx.fillStyle='rgba(224,242,254,.82)';ctx.strokeStyle='rgba(56,189,248,.85)';ctx.lineWidth=Math.max(1,u*.04);for(let i=0;i<3;i++){const ph=(tm*1.8+i*.33)%1;ctx.beginPath();ctx.arc((DR*.28+Math.sin(tm*6+i)*.18)*u,(-1.05-ph*.65)*u,(.05+ph*.06)*u,0,7);ctx.fill();ctx.stroke()}}
else if(act==='dance'){ctx.fillStyle='#f472b6';ctx.font=`900 ${Math.max(8,u*.36)}px system-ui`;ctx.textAlign='center';const ph=(tm*1.5+k)%1;ctx.fillText('♪',(DR*.45+Math.sin(tm*5)*.14)*u,(-2.15-ph*.55)*u)}
else if(act==='think'){ctx.fillStyle='#e2e8f0';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.035);for(let i=0;i<3;i++){const r2=(.04+i*.03)*u;ctx.beginPath();ctx.arc(DR*(.34+i*.14)*u,(-2.1-i*.18)*u,r2,0,7);ctx.fill();ctx.stroke()}}
else if(act==='doubt'){ctx.fillStyle='#fbbf24';ctx.font=`900 ${Math.max(8,u*.38)}px system-ui`;ctx.textAlign='center';ctx.fillText('?',DR*.42*u,(-2.22-Math.abs(Math.sin(tm*4))*.12)*u)}
else if(act==='panic'){ctx.fillStyle='#ef4444';ctx.font=`900 ${Math.max(8,u*.4)}px system-ui`;ctx.textAlign='center';ctx.fillText('!',0,(-2.45-Math.abs(Math.sin(tm*9))*.14)*u)}
else if(act==='block'){ctx.strokeStyle='rgba(96,165,250,.85)';ctx.lineWidth=Math.max(1.4,u*.07);ctx.beginPath();ctx.arc(DR*.22*u,-1.35*u,.48*u,DR>0?-.9:Math.PI-.9,DR>0?.9:Math.PI+.9);ctx.stroke()}
if(umb&&!['down','fall','punch','hit','dodge','swim','shower','sleep','lie','block','aim'].includes(act)){const uc=['#e63946','#0284c7','#f59e0b','#10b981','#8b5cf6'][k%5];ctx.strokeStyle='#1e293b';ctx.lineWidth=Math.max(1.2,u*.06);ctx.beginPath();ctx.moveTo(.22*u,-1.05*u);ctx.lineTo(.08*u,-2.48*u);ctx.stroke();ctx.fillStyle=uc;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);ctx.beginPath();ctx.arc(.08*u,-2.15*u,.92*u,Math.PI*1.05,Math.PI*1.95);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(-.18*u,-2.45*u,.36*u,Math.PI*1.1,Math.PI*1.85);ctx.fill()}
ctx.restore()}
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
function resolveBuildingModelKey(b){
  const n=String(b.n||''),id=String(b.int&&b.int.id||'');
  if(id==='casa_barrio'){
    const expansions=typeof S!=='undefined'&&S.homeSys&&S.homeSys.props&&
      S.homeSys.props.casa_barrio&&Array.isArray(S.homeSys.props.casa_barrio.expansions)
      ?S.homeSys.props.casa_barrio.expansions:[];
    const secondFloor=expansions.includes('segundo_nivel_casa');
    const patio=expansions.includes('patio_jardin');
    if(secondFloor)return patio?'home-2f-patio':'home-2f';
    if(patio)return 'home-patio';
    if(expansions.includes('balcon'))return 'home-balcony';
    return 'home';
  }
  if(b.streetFoodVariant==='cart')return 'street-food-cart';
  if(b.streetFoodVariant==='grill')return 'street-food-grill';
  if(b.int&&b.int.openAir){
    if(b.int.isGasPlant||/^glp/.test(id))return 'gas-plant';
    if(/^gas/.test(id)||/bomba|estaci[oó]n.*gas/i.test(n))return 'fuel-station';
  }
  if(/parada de bus/i.test(n)||(b.w<=3.5&&b.d<=2.2&&!b.int))return 'bus-stop';
  const landmark={
    ducha:'public-bath',rosa:'corner-store',nuevo:'corner-store',colmado_esquina:'corner-store',
    colmado_puerto:'corner-store',cafe:'cafe',heladeria:'ice-cream-shop',
    cerotech:'tech-store',boutique:'boutique',ferreteria:'hardware-store',
    cantina:'cantina',planta:'utility-plant',
    panaderia:'bakery',botica:'pharmacy',barber:'barbershop',pawn:'pawnshop',
    banca:'lottery-booth',torres_sur:'residential-tower',pension_palma:'guesthouse',
    consorcio:'corporate-tower',mirador:'residential-tower',banco:'bank',
    clinica:'clinic',dispensario:'clinic',comisaria:'police',
    academia:'school',ayuntamiento:'city-hall',hotel:'hotel',casino:'casino',
    cine_centro:'cinema'
  }[id];
  if(landmark)return landmark;
  if(typeof window!=='undefined' && window.ISLA_DOM_CATALOG){
    const model=dominicanFacade(b,n);
    if(model)return model;
  }
  if(/torre consorcio/i.test(n))return 'corporate-tower';
  if(/residencial|torres del sur/i.test(n))return 'residential-tower';
  if(/hotel/i.test(n))return 'hotel';
  if(/casino/i.test(n))return 'casino';
  if(b.sty==='ciudad'){
    if(/cl[ií]nica|comisar[ií]a|ayuntamiento|escuela|instituto|hospital|universidad/i.test(n))return 'civic';
    return 'ciudad';
  }
  if(b.sty==='puerto')return 'puerto';
  if(b.sty==='playa')return 'playa';
  if(/taller|mec[aá]nic|lavadero|garage/i.test(n)||id==='taller')return 'workshop';
  if(/cl[ií]nica|comisar[ií]a|ayuntamiento|escuela|instituto|teatro|iglesia/i.test(n))return 'civic';
  if(/tu casa|casa propia|casa de do[nñ]a|vivienda|hogar/i.test(n)||id==='casa_propia')return 'home';
  if(b.f2||b.h>=5.2||/torres|pensi[oó]n|casa de cuartos/i.test(n))return 'barrio-2f';
  if(b.int)return 'barrio-shop';
  return 'barrio';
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
  const data=typeof window!=='undefined'&&window.ISLA_MODEL_DATA&&window.ISLA_MODEL_DATA.models;
  return !!(data&&data[`building:${resolveBuildingModelKey(b)}`]);
}
if(typeof window!=='undefined'){window.resolveBuildingModelKey=resolveBuildingModelKey;window.hasBuildingModel=hasBuildingModel}
function house(b,x,y,s,f,night){const op=Number.isFinite(b.open)?clamp(b.open,0,1):0;if(b.int&&b.int.openAir&&typeof window.ISLA_MODEL_RENDER==='function'&&window.ISLA_MODEL_RENDER(`building:${resolveBuildingModelKey(b)}`,{x:b.x,z:b.z},{x:b.w,y:b.h,z:b.d},{ax:'z',dir:1},b.col))return;if(op>.92){const dw=(b.int&&b.int.dw||1.8)*s;ctx.save();ctx.globalAlpha=clamp((op-.92)/.08,0,1);ctx.translate(x,y);ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,s*.07);ctx.fillStyle=b.col;for(const sx of[-1,1]){ctx.fillRect(sx*dw/2-(sx>0?0:s*.22),-s*.5,s*.22,s*.5);ctx.strokeRect(sx*dw/2-(sx>0?0:s*.22),-s*.5,s*.22,s*.5)}if(b.int&&b.int.id.indexOf('lavanderia_')===0){ctx.fillStyle='#1e3a5f';ctx.beginPath();ctx.moveTo(-dw*.72,-s*.55);ctx.lineTo(dw*.72,-s*.55);ctx.lineTo(dw*.92,-s*.78);ctx.lineTo(-dw*.92,-s*.78);ctx.closePath();ctx.fill();ctx.stroke()}ctx.restore();return}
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
  if(lt.st==='building'||lt.st==='halted'){ctx.strokeStyle='#f59e0b';ctx.lineWidth=Math.max(1.2,s*.06);for(let sx=-w/2;sx<=w/2;sx+=Math.max(6,w/3)){ctx.beginPath();ctx.moveTo(sx,0);ctx.lineTo(sx,-h-s*.5);ctx.stroke()}ctx.fillStyle='#facc15';ctx.fillRect(-w/2,-s*.45,w,s*.16);ctx.strokeStyle=OL}
  else if(lt.st==='house_poor'||lt.st==='abandoned'){ctx.strokeStyle='#1e293b';ctx.lineWidth=Math.max(1,s*.05);ctx.beginPath();ctx.moveTo(-w*.2,-h*.8);ctx.lineTo(-w*.1,-h*.5);ctx.lineTo(-w*.16,-h*.2);ctx.stroke();ctx.strokeStyle=OL}}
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
window.ISLA_CHARACTER_DRAW=Object.freeze({
  drawSprite(context,...args){
    while(args.length<14)args.push(undefined);
    return sprite(...args,context);
  },
  withContext(context,draw){
    if(!context||typeof draw!=='function')
      throw new TypeError('Se requiere un contexto de dibujo y una función.');
    const previousContext=ctx;
    ctx=context;
    try{return draw()}
    finally{ctx=previousContext}
  }
});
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
const amAnim=typeof resolveEntityAnim==='function'?resolveEntityAnim(a,{mv:a.mv,talking:amTalking,rushing:a.rushing,sprinting:a.t==='kid'&&a.mv,defaultAct:a.k===24&&!a.mv?'laundry':''}):(a.at>tm?a.aa:a.rushing&&a.mv?'run':(a.t==='kid'&&a.mv?'run':a.k===24&&!a.mv?'laundry':undefined));
sprite(a.c,x,y-(k==='sit'&&!a.mv?.12*s:0),s*(k==='kid'?.7:1),a.k,a.mv,a.fx,a.mv?Math.abs(Math.sin(tm*8))*.1:0,amTalking,amAnim,a.bk,a.fm,RAIN>.25&&!a.clerk&&!bldAt(a.x,a.z,.15)&&(a.k%3===0),a.L&&a.L.clothesDirty||0,undefined,a);
if(k==='sit'&&!a.mv){ctx.fillStyle='#f5f5f5';ctx.fillRect(x-.4*s,y-.5*s,.8*s,.1*s);ctx.strokeRect(x-.4*s,y-.5*s,.8*s,.1*s)}
if(k==='kid'&&!['down','fall','sit','sleep'].includes(amAnim)){ctx.fillStyle='#e63946';ctx.beginPath();ctx.arc(x+a.fx*.7*s,y-Math.abs(Math.sin(tm*6))*.8*s-.2*s,.18*s,0,7);ctx.fill();ctx.stroke()}
if(a.say&&s>12&&(tm+a.k*4)%14<3.5){ctx.font=`700 ${Math.max(8,s*.4)}px system-ui`;const tw=ctx.measureText(a.say).width+8,by=y-(k==='kid'?1.9:2.8)*s;ctx.textAlign='center';ctx.fillStyle='#fff';ctx.strokeStyle=OL;ctx.lineWidth=1.5;ctx.fillRect(x-tw/2,by-s*.5,tw,s*.6);ctx.strokeRect(x-tw/2,by-s*.5,tw,s*.6);ctx.fillStyle=OL;ctx.fillText(a.say,x,by-s*.07)}}
let tev=15;const GL=[];let NT=false,CX=0,CZ0=0;
