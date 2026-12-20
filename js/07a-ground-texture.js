// ISLA CERO — 07a: Textura territorial independiente del renderizador clásico Mode 7.
// Genera el lienzo geográfico del mundo (4 distritos + regiones de expansión + red vial)
// y mantiene la compatibilidad con Mode 7 bajo demanda (sin reservar el búfer CPU de 64 MiB en 3D).
const _gInitPerf=typeof getPerfProfile==='function'?getPerfProfile():{ultraLow:false,low:false};
const TS=(_gInitPerf.ultraLow||_gInitPerf.low)?2048:4096,S_TEX=TS/2048,WX0=-160,WZ0=-220,WSIZE=384,PPU=TS/WSIZE;
const tc=document.createElement('canvas');tc.width=tc.height=TS;
const tg=tc.getContext('2d',{alpha:false});
const X=v=>(v-WX0)*PPU,Z=v=>(v-WZ0)*PPU,rr=(x,z,w,h)=>tg.fillRect(X(x),Z(z),w*PPU,h*PPU);
function makeGroundPattern(size,fn){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');fn(g,size);return tg.createPattern(c,'repeat')}
const _patAsphalt=makeGroundPattern(128,(g,s)=>{
  for(let i=0;i<840;i++){
    const v=i%3?255:0,a=i%3?.05:.09;
    g.fillStyle=`rgba(${v},${v},${v},${a})`;
    g.fillRect((i*73)%s,(i*106)%s,2+(i&3),1+(i&1));
  }
  for(let i=0;i<44;i++){
    g.fillStyle=i%2?'rgba(15,23,42,.08)':'rgba(148,163,184,.05)';
    g.fillRect((i*46)%s,(i*82)%s,5+(i&3),2);
  }
  g.strokeStyle='rgba(15,23,42,.08)';g.lineWidth=1;
  g.beginPath();g.moveTo(14,0);g.lineTo(19,38);g.lineTo(15,79);g.lineTo(22,128);g.stroke();
});
const _patSand=makeGroundPattern(128,(g,s)=>{
  for(let y=0;y<s;y+=16){
    g.fillStyle='rgba(255,248,225,.055)';
    g.beginPath();g.ellipse(s/2,y+6,s*.55,3.5,0,0,Math.PI*2);g.fill();
  }
  for(let i=0;i<720;i++){
    g.fillStyle=i%2?'rgba(120,76,34,.095)':'rgba(255,246,220,.085)';
    g.fillRect((i*58)%s,(i*94)%s,2+(i&3),2+(i&1));
  }
});
const _patGrass=makeGroundPattern(128,(g,s)=>{
  for(let i=0;i<36;i++){
    g.fillStyle=i%2?'rgba(24,72,28,.075)':'rgba(168,224,108,.065)';
    g.beginPath();g.arc((i*53)%s,(i*89)%s,7+(i%7),0,Math.PI*2);g.fill();
  }
  for(let i=0;i<640;i++){
    g.fillStyle=i%2?'rgba(20,64,24,.11)':'rgba(180,235,120,.085)';
    g.fillRect((i*62)%s,(i*118)%s,2,4+(i&3));
  }
});
const _patPave=makeGroundPattern(128,(g,s)=>{
  g.strokeStyle='rgba(51,65,85,.18)';g.lineWidth=2;g.strokeRect(.5,.5,s-1,s-1);
  g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1;g.strokeRect(2.5,2.5,s-5,s-5);
  g.strokeStyle='rgba(71,85,105,.12)';g.beginPath();g.moveTo(s/2,0);g.lineTo(s/2,s);g.moveTo(0,s/2);g.lineTo(s,s/2);g.stroke();
  for(let i=0;i<220;i++){
    g.fillStyle=i%2?'rgba(255,255,255,.065)':'rgba(30,41,59,.055)';
    g.fillRect((i*34)%s,(i*46)%s,2,2);
  }
});

// Transiciones orgánicas entre distritos (sin cortes rectos de estilo 2D)
function _seamSeed(a,b,i){
  let h=(Math.imul(a*17|0,374761393)^Math.imul(b*19|0,668265263)^Math.imul(i+1,1442695041))|0;
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}
function paintDistrictTransitionBand(axis,coord,start,end,colorA,colorB,halfWidth=6.5,seedBase=1){
  const a0=X(axis==='x'?coord-halfWidth:start),b0=Z(axis==='x'?start:coord-halfWidth);
  const a1=X(axis==='x'?coord+halfWidth:start),b1=Z(axis==='x'?start:coord+halfWidth);
  const grad=tg.createLinearGradient(a0,b0,a1,b1);
  grad.addColorStop(0,colorA);
  grad.addColorStop(.5,colorA.replace('rgb(','rgba(').replace(')',',.52)'));
  grad.addColorStop(1,'rgba(0,0,0,0)');
  tg.fillStyle=grad;
  if(axis==='x')rr(coord-halfWidth,start,halfWidth*2,end-start);
  else rr(start,coord-halfWidth,end-start,halfWidth*2);

  const grad2=tg.createLinearGradient(a1,b1,a0,b0);
  grad2.addColorStop(0,colorB);
  grad2.addColorStop(.5,colorB.replace('rgb(','rgba(').replace(')',',.52)'));
  grad2.addColorStop(1,'rgba(0,0,0,0)');
  tg.fillStyle=grad2;
  if(axis==='x')rr(coord-halfWidth,start,halfWidth*2,end-start);
  else rr(start,coord-halfWidth,end-start,halfWidth*2);

  // Parches orgánicos (hierba, grava, arena, tierra) para quebrar cualquier línea recta
  const span=Math.max(4,end-start);
  const count=Math.min(260,Math.max(28,Math.round(span*2.4)));
  for(let i=0;i<count;i++){
    const r1=_seamSeed(seedBase,coord,i*4);
    const r2=_seamSeed(seedBase,coord,i*4+1);
    const r3=_seamSeed(seedBase,coord,i*4+2);
    const r4=_seamSeed(seedBase,coord,i*4+3);
    const along=start+r1*span;
    const across=(r2-.5)*halfWidth*1.85;
    const radius=(.8+r3*2.6)*PPU;
    const useA=across>0?(r4>.36):(r4>.64);
    const col=useA?colorA:colorB;
    const alpha=.16+.24*(1-Math.abs(across)/(halfWidth*1.05));
    if(alpha<=.02)continue;
    tg.fillStyle=col.replace('rgb(','rgba(').replace(')',`,${alpha.toFixed(2)})`);
    const px=axis==='x'?X(coord+across):X(along);
    const pz=axis==='x'?Z(along):Z(coord+across);
    tg.beginPath();
    tg.ellipse(px,pz,radius*(1.1+r4*.5),radius*(.7+r3*.4),r1*Math.PI,0,Math.PI*2);
    tg.fill();
  }
}
function paintDistrictTransitions(){
  // Textura de losetas/hormigón base sobre distritos urbanos e industriales antes de mezclar bordes
  tg.fillStyle=_patPave;
  rr(-38,-112,76,74);rr(38,-38,66,76);rr(-38,-196,76,84);rr(38,38,66,86);

  // Fronteras verticales Oeste <-> Centro (x = -38)
  paintDistrictTransitionBand('x',-38,-196,-112,'rgb(89,161,79)','rgb(120,130,143)',6.5,11);   // Isla Mágica <-> Logístico Norte
  paintDistrictTransitionBand('x',-38,-112,-38,'rgb(77,124,63)','rgb(202,213,226)',7.2,12);   // Valle Verde <-> Distrito Central
  paintDistrictTransitionBand('x',-38,-38,38,'rgb(117,143,83)','rgb(201,166,107)',7.5,13);    // Lomas del Oeste <-> Barrio Sur
  paintDistrictTransitionBand('x',-38,38,124,'rgb(135,157,99)','rgb(196,168,124)',7.2,14);    // Mirador del Oeste <-> Ensanche Sur

  // Fronteras verticales Centro <-> Este (x = 38)
  paintDistrictTransitionBand('x',38,-196,-112,'rgb(120,130,143)','rgb(223,207,163)',6.8,21); // Logístico Norte <-> Bahía Esmeralda
  paintDistrictTransitionBand('x',38,-112,-38,'rgb(202,213,226)','rgb(232,216,176)',7.2,22);  // Distrito Central <-> Costa Dorada
  paintDistrictTransitionBand('x',38,-38,38,'rgb(201,166,107)','rgb(124,130,138)',7.5,23);    // Barrio Sur <-> Zona Industrial
  paintDistrictTransitionBand('x',38,38,124,'rgb(196,168,124)','rgb(104,111,120)',7.2,24);    // Ensanche Sur <-> Industrial Sur

  // Fronteras horizontales Norte <-> Centro-Norte (z = -112)
  paintDistrictTransitionBand('z',-112,-136,-38,'rgb(89,161,79)','rgb(77,124,63)',6.5,31);    // Isla Mágica <-> Valle Verde
  paintDistrictTransitionBand('z',-112,-38,38,'rgb(120,130,143)','rgb(202,213,226)',6.8,32);  // Logístico Norte <-> Distrito Central
  paintDistrictTransitionBand('z',-112,38,104,'rgb(223,207,163)','rgb(232,216,176)',6.5,33);  // Bahía Esmeralda <-> Costa Dorada

  // Fronteras horizontales Centro-Norte <-> Centro-Sur (z = -38)
  paintDistrictTransitionBand('z',-38,-136,-38,'rgb(77,124,63)','rgb(117,143,83)',7.0,41);    // Valle Verde <-> Lomas del Oeste
  paintDistrictTransitionBand('z',-38,-38,38,'rgb(202,213,226)','rgb(201,166,107)',7.4,42);   // Distrito Central <-> Barrio Sur
  paintDistrictTransitionBand('z',-38,38,104,'rgb(232,216,176)','rgb(124,130,138)',7.2,43);   // Costa Dorada <-> Zona Industrial

  // Fronteras horizontales Centro-Sur <-> Sur (z = 38)
  paintDistrictTransitionBand('z',38,-136,-38,'rgb(117,143,83)','rgb(135,157,99)',6.8,51);    // Lomas del Oeste <-> Mirador del Oeste
  paintDistrictTransitionBand('z',38,-38,38,'rgb(201,166,107)','rgb(196,168,124)',6.8,52);    // Barrio Sur <-> Ensanche Sur
  paintDistrictTransitionBand('z',38,38,104,'rgb(124,130,138)','rgb(104,111,120)',6.5,53);    // Zona Industrial <-> Industrial Sur

  // Transición suave entre paseo costero y arena de playa en Costa Dorada / Bahía Esmeralda
  paintDistrictTransitionBand('x',90.5,-112,-38,'rgb(232,216,176)','rgb(244,213,141)',3.2,61);
  paintDistrictTransitionBand('x',88.0,-196,-112,'rgb(223,207,163)','rgb(243,217,153)',3.2,62);
}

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

function paintPkToGround(pk){
  const w=pk.ax==='x'?pk.len:pk.wd,d=pk.ax==='x'?pk.wd:pk.len;
  tg.save();tg.translate(X(pk.x),Z(pk.z));tg.scale(PPU,PPU);
  tg.fillStyle='#334155';tg.fillRect(-w/2,-d/2,w,d);
  tg.lineWidth=.13;tg.strokeStyle='#f8fafc';tg.strokeRect(-w/2+.12,-d/2+.12,w-.24,d-.24);
  tg.fillStyle='#1264b4';tg.fillRect(-.95,-.95,1.9,1.9);
  tg.fillStyle='white';tg.font='bold 1.65px sans-serif';tg.textAlign='center';tg.textBaseline='middle';tg.fillText('P',0,.06);
  tg.restore();
}

function paintBldToGround(b){
  if(b.int){
    const x0=b.x-b.w/2,z0=b.z-b.d/2,fl=b.int.fl;
    if(fl==='tile'||fl==='check'||fl==='banca'||fl==='bath'||fl==='marble'){
      const c1={tile:'#f3e4c6',check:'#ecf8f0',banca:'#faf0d1',bath:'#c8eef9',marble:'#f1f5f9'}[fl],c2={tile:'#d9b689',check:'#a4d4b4',banca:'#e6cf8b',bath:'#8cd4ea',marble:'#cbd5e1'}[fl];
      tg.fillStyle=c1;rr(x0,z0,b.w,b.d);tg.fillStyle=c2;
      for(let ix=0;ix<b.w;ix+=.9)for(let iz=0;iz<b.d;iz+=.9)if(((ix/.9|0)+(iz/.9|0))%2===0)rr(x0+ix,z0+iz,Math.min(.9,b.w-ix),Math.min(.9,b.d-iz));
      if(fl==='bath'){tg.fillStyle='#3b6e80';tg.beginPath();tg.arc(X(b.x),Z(b.z+.4),5,0,7);tg.fill()}
    }else if(fl==='cement'){
      tg.fillStyle='#7c838d';rr(x0,z0,b.w,b.d);
      tg.fillStyle='rgba(25,25,30,.28)';tg.beginPath();tg.ellipse(X(b.x-.8),Z(b.z+.2),20,11,0,0,7);tg.fill();
      tg.fillStyle='#f4c430';const side=b.int.entrySide||'north';
      for(let ix=-1.4;ix<1.4;ix+=.5){
        if(side==='south')rr(b.x+ix,b.z-b.d/2+.05,.25,.35);
        else if(side==='east')rr(b.x+b.w/2-.4,b.z+ix,.35,.25);
        else if(side==='west')rr(b.x-b.w/2+.05,b.z+ix,.35,.25);
        else rr(b.x+ix,b.z+b.d/2-.4,.25,.35);
      }
    }else if(fl==='wood'){
      tg.fillStyle='#b38052';rr(x0,z0,b.w,b.d);
      tg.fillStyle='rgba(70,40,15,.22)';for(let iz=0;iz<b.d;iz+=.55)rr(x0,z0+iz,b.w,.06);
      tg.fillStyle='#c94c4c';rr(b.x-1.6,b.z-.2,3.2,2);tg.fillStyle='#f2c94c';rr(b.x-1.3,b.z+.1,2.6,1.4);
    }
    const side=b.int.entrySide||'north',dw=b.int.dw||1.8;tg.fillStyle='#e8d9b0';
    const ent=b.wsdId&&typeof WSD!=='undefined'?WSD.entities[b.wsdId]:null;
    if(ent&&ent.sitePlan&&ent.sitePlan.accessBounds){const a=ent.sitePlan.accessBounds;rr(a.x0,a.z0,a.x1-a.x0,a.z1-a.z0)}
    else if(side==='north')rr(b.x-1,b.z+b.d/2,2,1.6);
    else if(side==='south')rr(b.x-1,b.z-b.d/2-1.6,2,1.6);
    else if(side==='east')rr(b.x+b.w/2,b.z-1,1.6,2);
    else rr(b.x-b.w/2-1.6,b.z-1,1.6,2);
    tg.fillStyle='#7f5539';
    if(side==='north'||side==='south')rr(b.x-dw/2,side==='north'?b.z+b.d/2-.18:b.z-b.d/2-.22,dw,.4);
    else rr(side==='east'?b.x+b.w/2-.18:b.x-b.w/2-.22,b.z-dw/2,.4,dw);
  }else{
    tg.fillStyle='rgba(40,35,30,.32)';rr(b.x-b.w/2-.3,b.z-b.d/2,b.w+.6,b.d+.9);
    if(b.o){tg.fillStyle='#e8d9b0';rr(b.x-b.w/2,b.z+b.d/2,b.w,1.6)}
  }
}

function paintBaseWorldGround(){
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
  paintDistrictTransitions();
  // PASADA 1: TODAS las aceras y arcenes primero (nunca cortan el asfalto en intersecciones)
  const wsdRoads=(typeof WSD!=='undefined'&&typeof WSD.roadNetwork==='function')?WSD.roadNetwork():null;
  const wsdSidewalks=(typeof WSD!=='undefined'&&typeof WSD.sidewalks==='function')?WSD.sidewalks():null;
  const roadStyleById={
    road_ns_west:{sw:'#e2d6b8',rd:'#4b4f5c'},road_ns_east:{sw:'#e2d6b8',rd:'#4b4f5c'},
    road_ew_south:{sw:'#e2d6b8',rd:'#4b4f5c'},road_ew_north:{sw:'#e2d6b8',rd:'#4b4f5c'},
    hwy_perif_norte:{sw:'#cfd6df',rd:'#464d5c'},hwy_perif_sur:{sw:'#d6cab0',rd:'#505563'},
    rd_oeste_rural:{sw:'#b5a384',rd:'#5c6168'},
    st_v_enlace_oeste:{sw:'#d4c7ad',rd:'#565b66'},st_v_w_lomas1:{sw:'#d4c7ad',rd:'#565b66'},
    st_v_w_lomas2:{sw:'#cfc3ab',rd:'#565b66'},st_v_n_c1:{sw:'#cfd6df',rd:'#505663'},
    st_v_n_c2:{sw:'#cfd6df',rd:'#505663'},st_v_n_e1:{sw:'#ebe0c8',rd:'#525b68'},
    st_v_s_c1:{sw:'#d8ccb2',rd:'#555a66'},st_v_s_c2:{sw:'#d8ccb2',rd:'#555a66'},
    st_v_s_e1:{sw:'#9aa2ad',rd:'#444954'},st_int_n1:{sw:'#cfd6df',rd:'#505663'},
    st_int_n2:{sw:'#cfd6df',rd:'#505663'},st_int_s1:{sw:'#d8ccb2',rd:'#555a66'},
    st_int_s2:{sw:'#d8ccb2',rd:'#555a66'},st_int_w1:{sw:'#d4c7ad',rd:'#565b66'},
    st_int_w2:{sw:'#b5a384',rd:'#5c6168'},st_int_w3:{sw:'#d4c7ad',rd:'#565b66'}
  };
  if(wsdRoads&&wsdSidewalks&&wsdRoads.length){
    for(const sw of wsdSidewalks){
      const st=roadStyleById[sw.road&&sw.road.id];
      tg.fillStyle=(st&&st.sw)||'#d8ccb2';
      rr(sw.x0,sw.z0,sw.x1-sw.x0,sw.z1-sw.z0);
    }
  }else{
    tg.fillStyle='#e2d6b8';
    rr(-5.0,-196,10.0,320);rr(71.0,-196,10.0,320);rr(-136,-5.0,240,10.0);rr(-136,-81.0,225,10.0);
    tg.fillStyle='#cfd6df';rr(-136,-156.4,223.5,9.0);
    tg.fillStyle='#d6cab0';rr(-136,79.6,236,9.0);
    tg.fillStyle='#b5a384';rr(-92.4,-192,9.0,312);
    for(const[gx,z0,len,swCol]of INT_V_ROADS){tg.fillStyle=swCol;rr(gx-2.6,z0,5.2,len)}
    for(const[gz,x0,len,swCol]of INT_H_ROADS){tg.fillStyle=swCol;rr(x0,gz-2.5,len,5.0)}
  }
  // Aceras diferenciadas por distrito sobre avenidas principales
  tg.fillStyle='#dce6f2';rr(-5.6,-112,11.2,74);rr(-38,-81.6,76,11.2); // Distrito Central (titanio 2041)
  tg.fillStyle='#9ca3af';rr(70.4,-38,11.2,162);rr(38,-5.6,66,11.2); // Zona Industrial + Ind. Sur (hormigón pesado)
  tg.fillStyle='#f0dfc2';rr(70.4,-196,11.2,158);rr(38,-81.6,51,11.2); // Costa Dorada + Bahía Esmeralda (paseo costero)
  tg.fillStyle='#b5a384';rr(-136,-81.6,98,11.2); // Valle Verde (arcén rural)
  // Transiciones suaves de aceras entre distritos (banda de 12 m sin cortes bruscos)
  const paintCorridorBlend=(alongAxis,seam,crossStart,crossSize,halfLen,colNeg,colPos)=>{
    const x0=alongAxis==='x'?seam-halfLen:crossStart,z0=alongAxis==='x'?crossStart:seam-halfLen;
    const x1=alongAxis==='x'?seam+halfLen:crossStart,z1=alongAxis==='x'?crossStart:seam+halfLen;
    const g=tg.createLinearGradient(X(x0),Z(z0),X(x1),Z(z1));
    g.addColorStop(0,colNeg);g.addColorStop(1,colPos);
    tg.fillStyle=g;
    if(alongAxis==='x')rr(seam-halfLen,crossStart,halfLen*2,crossSize);
    else rr(crossStart,seam-halfLen,crossSize,halfLen*2);
  };
  paintCorridorBlend('z',-112,-5.6,11.2,6,'#e2d6b8','#dce6f2');   // Av. Oeste: Norte <-> Distrito Central
  paintCorridorBlend('z',-38,-5.6,11.2,6,'#dce6f2','#e2d6b8');    // Av. Oeste: Distrito Central <-> Barrio Sur
  paintCorridorBlend('z',-38,70.4,11.2,6,'#f0dfc2','#9ca3af');    // Av. Este: Costa Dorada <-> Industrial
  paintCorridorBlend('x',-38,-81.6,11.2,6,'#b5a384','#dce6f2');   // Av. Norte: Valle Verde <-> Distrito Central
  paintCorridorBlend('x',38,-81.6,11.2,6,'#dce6f2','#f0dfc2');    // Av. Norte: Distrito Central <-> Costa Dorada
  paintCorridorBlend('x',38,-5.6,11.2,6,'#e2d6b8','#9ca3af');     // Av. Sur: Barrio Sur <-> Industrial
  // Losetas y juntas de expansión en aceras principales
  tg.fillStyle=_patPave;
  rr(-5.6,-196,11.2,320);rr(70.4,-196,11.2,320);rr(-136,-5.6,240,11.2);rr(-136,-81.6,225,11.2);
  rr(-136,-156.4,223.5,9.0);rr(-136,79.6,236,9.0);rr(-92.4,-192,9.0,312);

  // PASADA 2: TODO el asfalto continuo directamente desde la geometría real de WSD.roadNetwork()
  if(wsdRoads&&wsdRoads.length){
    for(const rd of wsdRoads){
      const st=roadStyleById[rd.id];
      tg.fillStyle=(st&&st.rd)||(rd.type==='avenida'?'#4b4f5c':'#555a66');
      rr(rd.x0,rd.z0,rd.x1-rd.x0,rd.z1-rd.z0);
    }
  }else{
    for(const[gx,z0,len,,rdCol]of INT_V_ROADS){tg.fillStyle=rdCol;rr(gx-1.7,z0,3.4,len)}
    for(const[gz,x0,len,,rdCol]of INT_H_ROADS){tg.fillStyle=rdCol;rr(x0,gz-1.8,len,3.6)}
    tg.fillStyle='#464d5c';rr(-136,-155.2,223.5,6.4);
    tg.fillStyle='#505563';rr(-136,80.8,236,6.4);
    tg.fillStyle='#5c6168';rr(-91.2,-190,6.4,308);
    tg.fillStyle='#4b4f5c';rr(-3.6,-196,7.2,320);rr(72.4,-196,7.2,320);rr(-136,-3.6,240,7.2);rr(-136,-79.6,225,7.2);
  }
  // Asfalto diferenciado por distrito en avenidas principales (exactamente 7.2 m)
  tg.fillStyle='#3f444e';rr(72.4,-38,7.2,162);rr(38,-3.6,66,7.2); // Industrial (asfalto pesado)
  tg.fillStyle='#4c566a';rr(72.4,-196,7.2,158);rr(38,-79.6,51,7.2); // Costero (Costa Dorada + Bahía)
  tg.fillStyle='#243042';rr(-3.6,-112,7.2,74);rr(-38,-79.6,76,7.2); // Distrito Central 2041 (obsidiana)
  // Transiciones suaves de asfalto en fronteras entre distritos (banda de 14 m)
  paintCorridorBlend('z',-112,-3.6,7.2,7,'#4b4f5c','#243042');    // Av. Oeste: Norte <-> Distrito Central 2041
  paintCorridorBlend('z',-38,-3.6,7.2,7,'#243042','#4b4f5c');     // Av. Oeste: Distrito Central 2041 <-> Barrio Sur
  paintCorridorBlend('z',-38,72.4,7.2,7,'#4c566a','#3f444e');     // Av. Este: Costa Dorada <-> Industrial
  paintCorridorBlend('x',-38,-79.6,7.2,7,'#4b4f5c','#243042');    // Av. Norte: Valle Verde <-> Distrito Central 2041
  paintCorridorBlend('x',38,-79.6,7.2,7,'#243042','#4c566a');     // Av. Norte: Distrito Central 2041 <-> Costa Dorada
  paintCorridorBlend('x',38,-3.6,7.2,7,'#4b4f5c','#3f444e');      // Av. Sur: Barrio Sur <-> Industrial
  // Grano mineral del asfalto + huellas suaves de rodadura + bisel de bordillo en avenidas
  tg.fillStyle=_patAsphalt;
  rr(-3.6,-196,7.2,320);rr(72.4,-196,7.2,320);rr(-136,-3.6,240,7.2);rr(-136,-79.6,225,7.2);
  rr(-136,-155.2,223.5,6.4);rr(-136,80.8,236,6.4);rr(-91.2,-190,6.4,308);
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
  if(typeof ICS!=='undefined')ICS.forEach(([ix,iz])=>paintCrosswalk(ix,iz));
  [[0,-152],[76,-152],[0,84],[76,84],[-88,0],[-88,-76],[-88,-152],[-88,84]].forEach(([ix,iz])=>paintCrosswalk(ix,iz));
  // Baches y reductores en Barrio Sur
  tg.fillStyle='#2a2d36';[[-1.5,-12],[1.8,9],[-8,1.4],[12,-1.6],[-1.2,24],[20,1.5]].forEach(q=>{tg.beginPath();tg.ellipse(X(q[0]),Z(q[1]),10*S_TEX,6*S_TEX,0,0,7);tg.fill()});tg.fillStyle='#ffd166';[-14,14].forEach(z=>{for(let i=0;i<6;i++)rr(-3+i,z,.5,.6)});
  // Flechas de sentido y señales de aproximación en la textura 2D.
  const icsList=typeof ICS!=='undefined'?ICS:[];
  for(const ix of [-88,0,76])for(const iz of [-152,-76,0,84]){
    for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
      tg.save();tg.translate(X(ix),Z(iz));tg.rotate(angle);tg.scale(PPU,PPU);
      tg.fillStyle='#f8fafc';tg.fillRect(.25,4.55,2.9,.22);
      tg.beginPath();tg.moveTo(1.65,6);tg.lineTo(2.55,7.55);tg.lineTo(1.9,7.32);
      tg.lineTo(1.9,9);tg.lineTo(1.4,9);tg.lineTo(1.4,7.32);tg.lineTo(.75,7.55);tg.closePath();tg.fill();
      tg.translate(4.65,6.6);tg.rotate(-angle);
      if(icsList.some(q=>q[0]===ix&&q[1]===iz)){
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
  if(typeof B!=='undefined')for(const b of B)paintBldToGround(b);
  tg.lineWidth=4;['#ff006e','#3a86ff','#ffbe0b'].forEach((c,i)=>{tg.strokeStyle=c;tg.beginPath();tg.moveTo(X(-5+i*3),Z(-20));tg.bezierCurveTo(X(-3+i*3),Z(-22),X(-2+i*3),Z(-18),X(i*3),Z(-20));tg.stroke()});
  if(typeof ALY!=='undefined')ALY.forEach(a=>{tg.fillStyle='#5f594f';rr(a[0],a[1],a[2]-a[0],a[3]-a[1]);tg.fillStyle='rgba(20,20,30,.25)';rr(a[0]+.2,a[1],.4,a[3]-a[1]);for(let i=0;i<14;i++){tg.strokeStyle=['#ff006e','#3a86ff','#ffbe0b','#06d6a0'][i%4];tg.lineWidth=3;tg.beginPath();const gx=a[0]+Math.random()*(a[2]-a[0]),gz=a[1]+Math.random()*(a[3]-a[1]);tg.moveTo(X(gx),Z(gz));tg.lineTo(X(gx+(Math.random()-.5)*2),Z(gz+(Math.random()-.5)*2));tg.stroke()}});
  for(let i=0;i<45;i++){tg.fillStyle='rgba(70,100,130,.32)';tg.beginPath();tg.ellipse(X(-34+Math.random()*68),Z(-34+Math.random()*68),(4+Math.random()*6)*S_TEX,(2.5+Math.random()*3.5)*S_TEX,0,0,7);tg.fill()}
  for(let i=0;i<260;i++){tg.fillStyle=['rgba(230,57,70,.35)','rgba(255,255,255,.35)','rgba(42,157,143,.32)','rgba(255,209,102,.35)','rgba(34,34,34,.35)'][i%5];tg.fillRect(X(-34+Math.random()*68),Z(-34+Math.random()*68),1.4*S_TEX,1.4*S_TEX)}
}

paintBaseWorldGround();
let TD=null,_tdDirty=true,_groundTextureVersion=0;
function ensureMode7GroundBuffer(){
  if(!TD||_tdDirty){
    TD=new Uint32Array(tg.getImageData(0,0,TS,TS).data.buffer);
    _tdDirty=false;
  }
  return TD;
}
function rebakeGround(){
  _tdDirty=true;
  if(typeof _groundDirty!=='undefined')_groundDirty=true;
  _groundTextureVersion++;
}
function restoreWorldGround(){
  paintBaseWorldGround();
  if(typeof PK!=='undefined')for(const pk of PK)paintPkToGround(pk);
  rebakeGround();
}
window.ISLA_GROUND_TEXTURE_DATA=Object.freeze({
  canvas:tc,x0:WX0,z0:WZ0,width:WSIZE,height:WSIZE,pixelsPerUnit:PPU,
  get revision(){return _groundTextureVersion},
  paintBuilding:paintBldToGround,
  paintParking:paintPkToGround,
  rebake:rebakeGround,
  restore:restoreWorldGround,
  ensureMode7Buffer:ensureMode7GroundBuffer,
  hasMode7Buffer(){return !!TD}
});
