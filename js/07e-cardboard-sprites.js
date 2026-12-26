// ISLA CERO — 07e: Sprites 2D de cartón (personajes, animaciones, ISLA_CHARACTER_DRAW y resolveBuildingModelKey)
// Independizado de 07-render.js para conservar los personajes 2D dentro del motor 3D.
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
else if(an==='sleep'||an==='lie'||an==='breathe'){m='n';br=0}
else if(an==='eat'){m='eat';br=0}
else if(an==='drink'){m='o';br=0}
else if(an==='think'||an==='look_around'){m='n';br=1}
else if(an==='doubt'){m='o';br=2}
else if(an==='block'||an==='aim'||an==='wrench'||an==='hammer'||an==='push'){m='n';br=2}
else if(an==='toilet'){m='f';br=2}
else if(an==='hot'){m='o';br=1}
else if(an==='cold'){m='f';br=1}
else if(an==='bad_smell'||an==='sniff_armpit'){m='f';br=2}
else if(an==='argue'||an==='punch'){m='f';br=2}
else if(an==='hit'||an==='fall'||an==='dodge'){m='o';br=3}
else if(an==='panic'){m='o';br=3}
else if(an==='dazed'){m='o';br=1}
else if((!an||an==='idle'||an==='walk')&&k!==9&&((tm+k*2.7)%11)<.75){br=3;m='o'}
if(quarter){ctx.save();ctx.translate(fx*.135*u,0);ctx.scale(.79,1)}
const bl=((tm+k*1.3)%3.6)<.12,tr=(k===9&&S.e<20)||an==='tired'||an==='hot';
const idleCycle=an==='idle'&&tm>0?(tm+k*2.3)%14:0;
const idleLook=idleCycle>7.8&&idleCycle<10.2?Math.sin((idleCycle-7.8)*2.6)*.048*u:0;
const glanceX=an==='look_around'?Math.sin(tm*2.6+k)*.058*u:an==='sniff_armpit'?fx*.04*u:an==='cold'?Math.sin(tm*38+k)*.015*u:idleLook;
const glanceY=an==='sniff_armpit'?.035*u:0;
if(an==='hot'){ctx.fillStyle='rgba(239,68,68,.34)';for(const sx of[-1,1]){ctx.beginPath();ctx.ellipse(sx*.27*u+ex*.6,hy2+.14*u,.13*u,.08*u,0,0,7);ctx.fill()}}
ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.05);
const o=[0,.06,-.08,0][br]*u,by=ey-.17*u+(br===3?-.06*u:0);
// Ojos cartoon con esclerótica, pupila y brillo
for(const sx of[-1,1]){const x2=sx*.21*u+ex;
if(an==='cheer'||(an==='eat'&&Math.sin(tm*7+k)>.65)){ctx.beginPath();ctx.arc(x2,ey+.02*u,.09*u,Math.PI,2*Math.PI);ctx.stroke()}
else if(an==='hit'||an==='down'){ctx.beginPath();ctx.moveTo(x2-.07*u,ey-.05*u);ctx.lineTo(x2+.07*u,ey+.05*u);ctx.moveTo(x2+.07*u,ey-.05*u);ctx.lineTo(x2-.07*u,ey+.05*u);ctx.stroke()}
else if(an==='toilet'||an==='bad_smell'){ctx.beginPath();ctx.moveTo(x2-sx*.07*u,ey-.05*u);ctx.lineTo(x2+sx*.05*u,ey);ctx.lineTo(x2-sx*.07*u,ey+.05*u);ctx.stroke()}
else if(an==='sleep'||(an==='breathe'&&Math.sin(tm*1.65+k)>.25)){ctx.beginPath();ctx.arc(x2,ey+.02*u,.09*u,0,Math.PI);ctx.stroke()}
else if(bl){ctx.fillStyle=OL;ctx.fillRect(x2-.08*u,ey,.16*u,.045*u)}
else{const ew=L.eye==='wide'?.115:L.eye==='narrow'?.085:.095,eh=L.eye==='wide'?.145:L.eye==='narrow'?.068:L.eye==='sleepy'?.078:.115;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x2,ey,ew*u,(tr?.065:eh)*u,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=L.eye==='sparkle'?'#2563eb':OL;ctx.beginPath();ctx.arc(x2+fx*.025*u+glanceX,ey+(tr?.015:0)*u+glanceY,(L.eye==='wide'?.058:.052)*u,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x2+fx*.01*u+glanceX-.02*u,ey-.03*u+glanceY,(L.eye==='sparkle'?.032:.022)*u,0,7);ctx.fill()}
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
else if(tr||an==='toilet'||an==='push'){const dy2=((tm*1.4)%1)*.25*u;ctx.fillStyle='#38bdf8';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(.8,u*.035);ctx.beginPath();ctx.arc(.38*u,hy2-.22*u+dy2,.065*u,0,7);ctx.fill();ctx.stroke()}
ctx.restore()}
// ---------- Animación de cuerpo ----------
let DR=1,fev=50,sev=5;const DA={0:'sweep',1:'hammer',4:'laundry'};

const CHARACTER_ANIMATIONS=Object.freeze({idle:0,walk:0,run:0,sit:0,sit_chair:0,sit_floor:0,toilet:3.2,lie:0,crouch:0,tired:0,dance:4,think:3,eat:2.6,drink:2.2,sleep:5,talk:3,doubt:2.8,cheer:2.5,use:2.4,interact:2.4,receive:1.8,give:1.8,wave:2,handshake:2,phone:3,carry:3,pay:2,shower:3,cook:3,wrench:3,hammer:3,sweep:3,laundry:3,wash:2.6,counter:0,swim:0,block:0.6,aim:0,smoke:3,punch:1,hit:1,push:1.6,breathe:3.4,look_around:3,sniff_armpit:2.6,hot:3.2,cold:3.2,bad_smell:3,down:3,fall:1,dazed:2,argue:2,dodge:1,panic:4,slam:1,knock:1,ride:0,sf_stance:0.5,sf_jab_l:0.45,sf_cross_r:0.65,sf_body_l:0.55,sf_body_r:0.65,sf_hook_l:0.72,sf_hook_r:0.78,sf_uppercut:0.82,sf_charge_l:0.96,sf_charge_r:1.06,sf_shove:0.56,sf_feint:0.28,sf_guard_hi:0.7,sf_guard_lo:0.7,sf_dodge_l:0.38,sf_dodge_r:0.38,sf_lean_back:0.36,sf_step_back:0.36,sf_hit_hi:0.36,sf_hit_lo:0.36,sf_stunned:0.75,sf_fatigued:1.15,sf_knockdown:2.0,sf_surrender:2.0,sf_counter:0.5});
const UPPER_BODY_ANIMATIONS=new Set(['wave','talk','phone','drink','eat','smoke','pay','give','receive','cheer','use','interact','carry','aim','doubt','think','argue','block','push','breathe','look_around','sniff_armpit','hot','cold','bad_smell']);
const STATIONARY_ANIMATIONS=new Set(['sit','sit_chair','sit_floor','toilet','lie','sleep','dance','shower','cook','wrench','hammer','sweep','laundry','wash','counter','swim']);
function anm(o,a,d){
  if(!o||!a||((o.t==='dog'||o.species)&&['talk','wave','handshake'].includes(a)))return false;
  const key=Object.hasOwn(CHARACTER_ANIMATIONS,a)?a:'use';
  const isPlayer=typeof pl!=='undefined'&&o===pl;
  const isCritical=key==='down'||key==='fall'||key==='dazed'||key.startsWith('sf_');
  if(!isPlayer&&!isCritical&&typeof pl!=='undefined'&&pl&&Number.isFinite(pl.x)&&Number.isFinite(pl.z)){
    const curFloor=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)
      ||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'exterior';
    const npcFloor=o.floorId||o.interiorId;
    if(npcFloor&&String(npcFloor)!==String(curFloor))return false;
    const ox=o.px!==undefined?o.px:o.x,oz=o.pz!==undefined?o.pz:o.z;
    if(Number.isFinite(ox)&&Number.isFinite(oz)&&Math.hypot(ox-pl.x,oz-pl.z)>38)return false;
  }
  o.aa=key;o.at=tm+(Number.isFinite(d)&&d>0?d:CHARACTER_ANIMATIONS[key]||1);return true
}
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
    if(!(mv&&(persistentPose==='sit'||persistentPose==='sit_chair'||persistentPose==='sit_floor'||persistentPose==='toilet'||persistentPose==='lie'||persistentPose==='sleep')))return persistentPose;
  }
  if(cfg.rushing&&mv)return 'run';
  if(cfg.tired)return 'tired';
  if(mv)return cfg.sprinting?'run':'walk';
  if(talking)return 'talk';
  if(o&&o.t==='sit')return 'sit';
  const sched=cfg.schedAct!==undefined?cfg.schedAct:(o&&o.sAct)||'';
  if(sched&&Object.hasOwn(CHARACTER_ANIMATIONS,sched))return sched;
  if(cfg.defaultAct&&Object.hasOwn(CHARACTER_ANIMATIONS,cfg.defaultAct))return cfg.defaultAct;
  if(cfg.ambient&&Object.hasOwn(CHARACTER_ANIMATIONS,cfg.ambient))return cfg.ambient;
  return 'idle';
}
function resolveAmbientAnim(o,opts){
  const cfg=opts||{},seed=Number(o&&o.k)||0,cyc=(tm+seed*3.1)%16;
  const locId=cfg.locId||(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'';
  const dirtyToilet=!!(locId&&typeof S!=='undefined'&&S&&S.dirtyToilets&&S.dirtyToilets[locId]>0);
  if(dirtyToilet&&cyc<4.2)return 'bad_smell';
  const hyg=Number.isFinite(cfg.hygiene)?cfg.hygiene:(o&&o.L&&Number.isFinite(o.L.y)?o.L.y:100);
  const dirty=Number.isFinite(cfg.dirty)?cfg.dirty:(o&&o.L&&Number.isFinite(o.L.clothesDirty)?o.L.clothesDirty:0);
  if((hyg<24||dirty>=65)&&cyc>=4.5&&cyc<7.2)return 'sniff_armpit';
  if(cfg.nearBadSmell&&cyc<3.8)return 'bad_smell';
  const filterKey=cfg.filterKey||(typeof GAME_FILTERS!=='undefined'&&GAME_FILTERS.current&&GAME_FILTERS.current().key)||'';
  if((filterKey==='calor'||cfg.hot||(typeof BLK!=='undefined'&&BLK&&locId))&&cyc>=8.0&&cyc<11.2)return 'hot';
  if((filterKey==='frio'||cfg.cold)&&cyc>=8.0&&cyc<11.2)return 'cold';
  return '';
}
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
else if(an==='sit'||an==='sit_chair'){const br=Math.sin(t*2.1+k);P.dy=-.28+br*.01;P.lg=[1.16,1.08];P.kn=[-1.12,-1.06];P.ar=[[.28+br*.03,.54],[.28-br*.03,.54]];P.rot=-d*.04;P.hr=Math.sin(t*1.1+k)*.045;P.sy=1+br*.014}
else if(an==='sit_floor'){const br=Math.sin(t*2.0+k);P.dy=-.52+br*.012;P.lg=[1.42,1.26];P.kn=[-.52,-.88];P.ar=[[.38+br*.03,.62],[-.28,.44]];P.rot=d*.07;P.hr=Math.sin(t*1.2+k)*.06;P.sx=1.03;P.sy=.98+br*.014}
else if(an==='toilet'){const sq=Math.max(0,Math.sin(t*2.4+k)),shk=sq>.55?Math.sin(t*28+k)*.028:0;P.dy=-.31-sq*.03;P.dx=shk;P.lg=[1.24,1.16];P.kn=[-1.22,-1.14];P.ar=[[.94+sq*.1,.88+sq*.12],[.98+sq*.1,.9+sq*.12]];P.rot=d*(.18+sq*.09);P.hr=d*(.16+sq*.1);P.sx=1+sq*.055;P.sy=.96-sq*.04}
else if(an==='lie'){P.rot=-d*1.44;P.dy=.48;P.ar=[[.15,.25],[.45,.6]];P.lg=[.08,-.05];P.kn=[.12,.1]}
else if(an==='crouch'){const s=w?Math.sin(t*7.5+k):0;P.dy=-.22+Math.abs(s)*.04;P.lg=[.65+.35*s,-.35-.35*s];P.kn=[.95,.85];P.rot=d*.24;P.ar=[[.35-.25*s,.65],[.35+.25*s,.65]];P.hr=-d*.14}
else if(an==='dance'){const beat=Math.sin(t*7.2+k),step=Math.sin(t*14.4+k),groove=Math.cos(t*7.2+k);P.dx=d*beat*.18;P.dy=Math.abs(step)*.15;P.rot=beat*.18;P.hr=-beat*.2;P.lg=[.42*beat,-.42*beat];P.kn=[.15+Math.max(0,step)*.48,.15+Math.max(0,-step)*.48];P.ar=[[1.65+beat*.62,.55+groove*.28],[1.65-beat*.62,.55-groove*.28]];P.sx=1+Math.abs(beat)*.06;P.sy=1-Math.abs(step)*.04}
else if(an==='think'){const s=Math.sin(t*2.2+k);P.ar=[[.24,.38],[1.85+s*.08,1.42]];P.hr=d*(.18+s*.07);P.rot=d*.04;P.dy=s*.012}
else if(an==='doubt'){const s=Math.sin(t*3.5+k);P.ar=[[.75+s*.12,.18],[1.1-s*.12,-.38]];P.hr=-d*(.2+s*.09);P.rot=-d*.06;P.dy=s*.012}
else if(an==='use'){const s=Math.sin(t*8+k),c2=Math.cos(t*8+k);P.ar=[[.86-s*.2,.52+c2*.18],[1.32+s*.32,.5-s*.28]];P.hr=d*(.08+s*.03);P.rot=d*.06;P.dx=d*.04;P.dy=Math.abs(s)*.022}
else if(an==='interact'){const s=Math.sin(t*5.4+k),c2=Math.cos(t*5.4+k);P.ar=[[.42+c2*.14,.38],[1.32+s*.26,.24+c2*.16]];P.hr=d*(.08+s*.05);P.dx=d*(.07+Math.max(0,s)*.03);P.rot=d*.07;P.dy=Math.abs(s)*.018}
else if(an==='receive'){const s=Math.sin(t*5+k);P.ar=[[.75,.22],[1.12+s*.12,.2]];P.hr=d*.08;P.rot=d*.05;P.tool='parcel'}
else if(an==='give'){const s=Math.sin(t*5+k);P.ar=[[.3,.22],[1.45+s*.16,.14]];P.hr=d*.07;P.dx=d*.08;P.tool='parcel'}
else if(an==='eat'){const cyc=(t*1.9+k)%1,bite=cyc<.45?Math.sin(cyc/.45*Math.PI):0,chew=cyc>=.45?Math.sin((cyc-.45)*24):0;P.ar=[[.2,.32],[1.38+bite*.68,1.02+bite*.46]];P.hr=d*(.06+bite*.09)+chew*.045;P.dy=Math.abs(chew)*.018;P.rot=d*(.03+bite*.03);P.tool='food'}
else if(an==='drink'){const sip=Math.sin(t*2.6+k)*.5+.5;P.ar=[[.18,.26],[1.78+sip*.36,1.05+sip*.22]];P.hr=-d*(.18+sip*.14);P.rot=-d*.03;P.tool='cup'}
else if(an==='smoke'){const pf=Math.sin(t*2.6);P.ar=[[.16,.24],[pf>0?1.85:.55,pf>0?1.35:.45]];P.hr=pf>0?-d*.08:0}
else if(an==='run'){const s=Math.sin(q),c2=Math.cos(q),b=Math.abs(s);P.lg=[1.05*s,-1.05*s];P.kn=[.25+Math.max(0,c2)*1.05,.25+Math.max(0,-c2)*1.05];P.ar=[[-1.1*s,1.15],[1.1*s,1.15]];P.dy=b*.16;P.rot=d*.17+.04*s;P.dx=d*.06;P.hr=-d*.08;P.sx=1+(1-b)*.07;P.sy=1+b*.07}
else if(an==='tired'){const s=Math.sin(t*5.5+k),b=w?Math.abs(s):0;P.lg=w?[.35*s,-.35*s]:[.06,-.06];P.kn=[.22,.22];P.ar=w?[[-.2*s,.35],[.2*s,.35]]:[[.22,.35],[.25,.4]];P.rot=d*.13;P.dy=b*.03+Math.sin(t*3.2+k)*.015;P.hr=d*.16+Math.sin(t*3.2+k)*.04;P.sy=.96+Math.sin(t*3.2+k)*.02;P.sx=1.03}
else if(an==='talk'){const g1=Math.sin(t*5.6+k),g2=Math.sin(t*3.9+k+1.2);P.ar=[[.42+g2*.28,.36+Math.cos(t*4.2+k)*.24],[1.22+g1*.46,-.38+Math.sin(t*7.6+k)*.54]];P.dy=Math.abs(g1)*.022;P.hr=Math.sin(t*4.4+k)*.11;P.rot=d*(.03+g2*.025)}
else if(an==='punch'){const c=(t*3.4+k)%1,x=c<.28?-.9*c/.28:c<.48?-.9+2.55*(c-.28)/.2:1.65*(1-(c-.48)/.52),e=c<.28?1.9*c/.28:c<.48?1.9*(1-(c-.28)/.2):0,st=c>=.28&&c<.55?1:0;P.ar=[[.95,1.5],[x,e]];P.lg=[.45,-.45];P.kn=[.25,.35];P.rot=d*st*.22;P.dx=d*st*.16;P.hr=-d*st*.1;P.sx=1+st*.08;P.sy=1-st*.05}
else if(an==='hit'){P.rot=-d*(.28+Math.sin(t*15)*.06);P.dx=-d*.2;P.hr=-d*.22;P.ar=[[1.4+Math.sin(t*12)*.4,.35],[1.1+Math.sin(t*12+2)*.4,.55]];P.lg=[.35,-.3];P.kn=[.3,.2];P.dy=.05;P.sx=.92;P.sy=1.08}
else if(an==='push'){const surge=Math.sin(t*5.8+k)*.5+.5;P.ar=[[1.42+surge*.24,.14-surge*.08],[1.42+surge*.24,.14-surge*.08]];P.lg=[.68,-.52];P.kn=[.56,.34];P.rot=d*(.26+surge*.08);P.dx=d*(.14+surge*.1);P.dy=-.08-surge*.03;P.hr=d*.1;P.sx=1+surge*.05;P.sy=.96-surge*.03}
else if(an==='breathe'){const inh=Math.sin(t*1.65+k)*.5+.5;P.dy=inh*.048;P.sy=1+inh*.065;P.sx=1+inh*.038;P.rot=-d*inh*.04;P.hr=-d*(.02+inh*.09);P.ar=[[.12+inh*.12,.22+inh*.1],[.12+inh*.12,.22+inh*.1]]}
else if(an==='look_around'){const sc=Math.sin(t*2.1+k);P.hr=sc*.28;P.rot=sc*.06;P.dx=sc*.035;P.ar=[[.14,.22],[.35+Math.abs(sc)*.18,.34]];P.dy=Math.abs(sc)*.012}
else if(an==='sniff_armpit'){const sn=Math.sin(t*9+k);P.ar=[[.18,.28],[2.38+sn*.06,1.42]];P.hr=d*(.34+sn*.06);P.rot=d*(.1+sn*.02);P.dy=-.02+Math.abs(sn)*.015}
else if(an==='hot'){const fan=Math.sin(t*12+k),br=Math.sin(t*3.2+k);P.ar=[[.24,.38],[1.92+fan*.28,1.12+Math.cos(t*12+k)*.36]];P.rot=d*(.08+br*.02);P.hr=d*(.1+br*.04);P.dy=br*.02;P.sy=.97+br*.02;P.sx=1.02}
else if(an==='cold'){const shv=Math.sin(t*36+k);P.dx=shv*.045;P.dy=-.05+Math.abs(shv)*.012;P.rot=shv*.03;P.hr=d*.1+shv*.03;P.ar=[[1.18+shv*.04,1.48],[1.18-shv*.04,1.48]];P.lg=[.08,-.08];P.kn=[.24,.24];P.sx=.96;P.sy=.95}
else if(an==='bad_smell'){const wv=Math.sin(t*11+k);P.ar=[[1.92,1.48],[1.38+wv*.44,.68-wv*.52]];P.rot=-d*.15;P.dx=-d*.09;P.hr=-d*(.18+wv*.05);P.dy=Math.abs(wv)*.016;P.lg=[-.14,.18];P.kn=[.18,.18]}
else if(an==='hammer'){const c=(t*2.4+k)%1,sw=c<.55?.8+1.7*c/.55:2.5-2.1*(c-.55)/.45;P.ar=[[1.05,.35],[sw,.4]];P.tool='hammer';P.rot=d*(c>.55&&c<.72?.09:-.03);P.hr=d*(c>.55?.06:-.05);P.kn=[.15,.15];P.dy=Math.sin(t*4.8)*.02}
else if(an==='sweep'){const s=Math.sin(t*3.2+k);P.ar=[[.95,.25],[.95,.32]];P.rot=s*.12;P.dx=s*.14;P.hr=-s*.06;P.lg=[s*.22,-s*.22];P.kn=[.15,.15];P.tool='broom'}
else if(an==='laundry'){P.ar=[[2.55+Math.sin(t*3.2+k)*.22,.15],[2.35+Math.sin(t*3.2+k+1)*.3,.15]];P.dy=Math.sin(t*3.2)*.025;P.hr=-.08}
else if(an==='scoot'){P.ar=[[1.04,.82],[1.04,.82]];P.lg=[.23,-.25];P.kn=[.27,.12]}
else if(an==='ride'){P.ar=[[1.2,.2],[1.2,.2]];P.lg=[1,1];P.kn=[1,1]}
else if(an==='slam'){const b=Math.abs(Math.sin(t*9));P.ar=[[.2,.25],[1.55-b,.35]];P.hr=b*.1}
else if(an==='wave'){const wv=Math.sin(t*10.5+k);P.ar=[[.18,.26],[2.62+wv*.12,wv*.78]];P.hr=-d*(.1+wv*.04);P.rot=-d*.04;P.dy=Math.abs(Math.sin(t*5.2+k))*.042}
else if(an==='cheer'){const b=Math.abs(Math.sin(t*8.5));P.ar=[[2.85,.18],[2.85,.18]];P.dy=b*.3;P.kn=[b*.45,b*.45];P.sx=1+(1-b)*.08;P.sy=1+b*.08;P.hr=Math.sin(t*8.5)*.08}
else if(an==='down'){const gr=Math.sin(t*2.4+k);P.rot=-d*1.48;P.dy=.49+gr*.012;P.ar=[[1.62+gr*.06,.42],[.72-gr*.05,.62]];P.lg=[.2,-.15];P.kn=[.35,.2];P.sy=1+gr*.018}
else if(an==='fall'){const fl=Math.sin(t*14+k);P.rot=-d*(.68+fl*.32);P.dy=.32+Math.abs(fl)*.06;P.dx=-d*.12;P.ar=[[2.62+fl*.32,.35],[2.28-fl*.35,.52]];P.lg=[1.28+fl*.22,-.58-fl*.18];P.kn=[.65,.42];P.hr=-d*.24}
else if(an==='dazed'){P.rot=Math.sin(t*4.5)*.2;P.hr=Math.cos(t*4.5)*.16;P.ar=[[.55,.45],[1.25,.65]];P.lg=[.1,-.1];P.kn=[.25,.25]}
else if(an==='panic'){P.ar=[[2.35+Math.sin(t*13)*.18,.3],[2.35-Math.sin(t*13)*.18,.3]];P.hr=Math.sin(t*15)*.12;P.rot=Math.sin(t*12)*.08;P.dy=Math.abs(Math.sin(t*11))*.08;P.lg=[.25,-.25];P.kn=[.3,.3]}
else if(an==='argue'){P.ar=[[1.05+Math.sin(t*9+k)*.65,.55],[1.45+Math.sin(t*11+k)*.75,.45+Math.sin(t*8)*.4]];P.dx=d*.12*(.5+Math.sin(t*3.2));P.rot=d*.1;P.hr=d*.08+Math.sin(t*10)*.07;P.lg=[.22,-.22];P.kn=[.15,.15];P.dy=Math.abs(Math.sin(t*9))*.03}
else if(an==='dodge'){P.dy=Math.abs(Math.sin(t*10))*.32;P.ar=[[2.25,.25],[2.25,.25]];P.lg=[.75,-.75];P.kn=[.5,.5];P.rot=-d*.14}
else if(an==='pay'){const s=Math.sin(t*5+k);P.ar=[[.15,.22],[1.22+s*.15,.18]];P.hr=d*(.08+s*.04);P.rot=d*.05;P.tool='cash'}
else if(an==='handshake'){const s=Math.sin(t*9+k);P.ar=[[.14,.2],[1.15+s*.22,.32-s*.18]];P.hr=d*.06+s*.05;P.rot=d*.05;P.dy=Math.abs(s)*.02}
else if(an==='shower'){const s=Math.sin(t*8.5+k);P.ar=[[1.95+s*.35,1.25],[1.95-s*.35,1.25]];P.hr=Math.sin(t*5)*.1;P.dy=Math.abs(s)*.025}
else if(an==='sleep'){const b=Math.sin(t*1.55+k);P.dy=.44+b*.026;P.rot=-d*1.4;P.hr=d*(.07+b*.03);P.ar=[[.22+b*.04,.48],[.28-b*.04,.52]];P.lg=[.14,-.08];P.kn=[.32,.26];P.sy=1+b*.025;P.sx=1-b*.012}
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
else if(an==='sf_knockdown'){P.rot=-d*1.48;P.dy=.5;P.ar=[[1.7,.45],[.85,.62]];P.lg=[.25,-.18];P.kn=[.35,.22]}
else if(an==='sf_surrender'){P.ar=[[2.65,.22],[2.65,.22]];P.lg=[.22,-.22];P.kn=[.25,.25];P.rot=-d*.06;P.hr=-d*.08}
else{const br=Math.sin(t*2.4+k),cyc=t>0?(t+k*2.3)%14:0;P.dy=br*.016;P.sy=1+br*.022;P.sx=1-br*.012;P.hr=Math.sin(t*1.1+k*1.7)*.045;P.ar=[[.08+br*.045,.18],[.08+Math.sin(t*2.4+k+1)*.045,.18]];
  if(cyc>3.8&&cyc<6.0){const inh=Math.sin((cyc-3.8)/2.2*Math.PI);P.dy+=inh*.032;P.sy+=inh*.042;P.sx+=inh*.024;P.hr-=d*inh*.055}
  else if(cyc>7.8&&cyc<10.2){const sc=Math.sin((cyc-7.8)*2.6);P.hr=sc*.22;P.rot=sc*.035}
  else if(cyc>11.9&&cyc<13.5){const sn=Math.sin((cyc-11.9)/1.6*Math.PI);P.ar[1]=[.08+sn*1.95,.18+sn*1.12];P.hr=d*sn*.28;P.rot=d*sn*.07}}
if(w&&an!=='carry'&&UPPER_BODY_ANIMATIONS.has(an)){const s=Math.sin(p),c2=Math.cos(p),b=Math.abs(s);P.lg=[.58*s,-.58*s];P.kn=[Math.max(0,c2)*.5,Math.max(0,-c2)*.5];P.dy+=b*.07;P.rot+=.025*s}
return P}
let CQC=null;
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
  const inward=act==='eat'||act==='drink'||act==='phone'||act==='think'||act==='smoke'||act==='shower'||act==='block'||act==='wash'||act==='cook'||act==='counter'||act==='toilet'||act==='hot'||act==='cold'||act==='bad_smell'||act==='sniff_armpit';
  const signedForearm=act==='wave'||act==='talk'||act==='doubt'||act==='argue'||act==='handshake'||act==='swim'||act==='bad_smell'||act==='hot';
  const ang1=act==='hammer'?(sx>0?Math.min(1.55,Math.abs(a1)*.62):.35):act==='sweep'?.38:act==='cold'?.85:inward?Math.min(1.45,Math.abs(a1)*.72):Math.abs(a1);
  const ang2=act==='hammer'?(sx>0?.35:.25):act==='cold'?-1.25:inward?-Math.min(1.35,Math.abs(a2)*.82):signedForearm?a2:Math.abs(a2);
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
const prone=['sleep','lie','down','fall','sf_knockdown'].includes(act);
const seated=['sit','sit_chair','sit_floor','toilet'].includes(act);
const diagonal=(fm==='df'||fm==='db')&&!seated&&!prone;
const view=bk||fm==='db'?'b':fm==='df'?'f':(fm||(w?'s':'f'));
ctx.save();ctx.translate(x,y);
const onBed=k===9&&act==='sleep'&&typeof pl!=='undefined'&&pl.bedSleep&&pl.bedSleep.until>tm;
const shS=clamp(1-P.dy*.75,.55,1.08);
if(!onBed){ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(0,0,.52*u*shS,.18*u*shS,0,0,7);ctx.fill()}
if(act==='run'){ctx.fillStyle='rgba(245,235,215,.55)';for(let i=0;i<2;i++){const ph=(tm*6+k+i*.5)%1;ctx.beginPath();ctx.arc((view==='s'?-DR:0)*(.25+ph*.65)*u,-(.08+ph*.22)*u,(.14*(1-ph)+.04)*u,0,7);ctx.fill()}}

if(prone){
  // Centrar el torso al girar y mantener la elevación en el eje vertical del lienzo.
  ctx.translate(-Math.sin(P.rot)*1.32*P.sy*u,-P.dy*P.sx*u);
  ctx.rotate(P.rot);
}else{
  ctx.rotate(view==='s'?P.rot:P.rot*.35);
  ctx.translate(view==='s'?P.dx*u:0,-P.dy*u);
}
ctx.scale(P.sx,P.sy);ctx.lineWidth=Math.max(1.2,u*.078);ctx.strokeStyle=OL;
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
  if(seated||prone){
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
else if(act==='sleep'){ctx.fillStyle='#bae6fd';ctx.textAlign='center';for(let i=0;i<2;i++){const ph=(tm*.75+i*.5)%1;ctx.font=`900 ${Math.max(6,u*(.24+ph*.16))}px system-ui`;ctx.globalAlpha=1-ph*.65;ctx.fillText(i?'z':'Zzz',(DR*(.24+i*.16)+ph*.24)*u,(-2.0-ph*.65)*u)}ctx.globalAlpha=1}
else if(act==='toilet'){const sq=Math.max(0,Math.sin(tm*2.4+k));if(sq>.45){ctx.strokeStyle='rgba(132,204,22,.72)';ctx.lineWidth=Math.max(1,u*.04);for(let i=-1;i<=1;i+=2){const ph=(tm*1.4+(i>0?.5:0))%1;ctx.beginPath();ctx.moveTo(i*.28*u,(-.75-ph*.55)*u);ctx.quadraticCurveTo(i*.36*u,(-.92-ph*.55)*u,i*.24*u,(-1.12-ph*.55)*u);ctx.stroke()}}}
else if(act==='hot'){ctx.fillStyle='#38bdf8';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(.8,u*.03);for(let i=0;i<2;i++){const ph=(tm*1.9+i*.5)%1;ctx.beginPath();ctx.arc((i?-.38:.42)*u,(-2.05+ph*.55)*u,.055*u,0,7);ctx.fill();ctx.stroke()}ctx.strokeStyle='rgba(251,146,60,.65)';ctx.lineWidth=Math.max(1,u*.035);const wf=Math.sin(tm*12)*.08*u;ctx.beginPath();ctx.arc(DR*.34*u,-1.72*u,.24*u,-.5+wf,.5+wf);ctx.stroke()}
else if(act==='cold'){ctx.fillStyle='rgba(224,242,254,.72)';for(let i=0;i<2;i++){const ph=(tm*1.2+i*.5)%1;ctx.beginPath();ctx.arc(DR*(.22+ph*.36)*u,(-1.62-ph*.22)*u,(.055+ph*.085)*u,0,7);ctx.fill()}ctx.strokeStyle='rgba(147,197,253,.75)';ctx.lineWidth=Math.max(1,u*.035);for(const sx of[-1,1]){ctx.beginPath();ctx.moveTo(sx*.56*u,-1.45*u);ctx.lineTo(sx*.62*u,-1.15*u);ctx.stroke()}}
else if(act==='bad_smell'||act==='sniff_armpit'){ctx.strokeStyle='rgba(132,204,22,.82)';ctx.lineWidth=Math.max(1.1,u*.045);const n=act==='bad_smell'?3:2;for(let i=0;i<n;i++){const ph=(tm*1.5+i*.33)%1,bx=(act==='bad_smell'?(-.28+i*.28):DR*.34)*u,by=(act==='bad_smell'?-1.55:-1.38)-ph*.68;ctx.beginPath();ctx.moveTo(bx,by*u);ctx.quadraticCurveTo(bx+.09*u,(by-.14)*u,bx-.04*u,(by-.28)*u);ctx.stroke()}}
else if(act==='breathe'){const ph=(tm*.85)%1;if(ph>.45){ctx.strokeStyle='rgba(224,242,254,.68)';ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.arc(DR*(.26+(ph-.45)*.5)*u,-1.65*u,(.1+ph*.14)*u,-.6,.6);ctx.stroke()}}
else if(act==='push'){ctx.fillStyle='rgba(245,235,215,.58)';const ph=(tm*3.2+k)%1;ctx.beginPath();ctx.arc(-DR*(.2+ph*.45)*u,(-.08-ph*.15)*u,(.12*(1-ph)+.04)*u,0,7);ctx.fill()}
else if(act==='eat'){const ph=(tm*3.8+k)%1;ctx.fillStyle='#f59e0b';ctx.beginPath();ctx.arc(DR*(.24+ph*.16)*u,(-1.55+ph*.32)*u,.038*u,0,7);ctx.fill()}
else if(act==='fall'){ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=Math.max(1.1,u*.045);ctx.beginPath();ctx.arc(0,-1.2*u,.78*u,-.4,.7);ctx.stroke()}
else if(act==='cook'){ctx.fillStyle='rgba(248,250,252,.58)';for(let i=0;i<3;i++){const ph=(tm*1.6+i*.33)%1;ctx.beginPath();ctx.arc(DR*(.36+Math.sin(tm*5+i)*.08)*u,(-1.15-ph*.7)*u,(.06+ph*.09)*u,0,7);ctx.fill()}}
else if(act==='wrench'){ctx.fillStyle='#fde047';for(let i=0;i<3;i++){const a2=tm*15+i*2.1,r2=(.15+((tm*4+i*.3)%1)*.25)*u;ctx.beginPath();ctx.arc(DR*.45*u+Math.cos(a2)*r2,-1.05*u+Math.sin(a2)*r2,.045*u,0,7);ctx.fill()}}
else if(act==='hit'){ctx.fillStyle='#ffb703';ctx.beginPath();ctx.arc(DR*.38*u,-1.45*u,.18*u,0,7);ctx.fill();ctx.stroke()}
else if(act==='wash'){ctx.fillStyle='rgba(224,242,254,.82)';ctx.strokeStyle='rgba(56,189,248,.85)';ctx.lineWidth=Math.max(1,u*.04);for(let i=0;i<3;i++){const ph=(tm*1.8+i*.33)%1;ctx.beginPath();ctx.arc((DR*.28+Math.sin(tm*6+i)*.18)*u,(-1.05-ph*.65)*u,(.05+ph*.06)*u,0,7);ctx.fill();ctx.stroke()}}
else if(act==='dance'){ctx.font=`900 ${Math.max(8,u*.36)}px system-ui`;ctx.textAlign='center';for(let i=0;i<2;i++){const ph=(tm*1.5+k+i*.5)%1;ctx.fillStyle=i?'#facc15':'#f472b6';ctx.fillText(i?'♫':'♪',(DR*(.36+i*.22)+Math.sin(tm*5+i*2)*.14)*u,(-2.12-ph*.58)*u)}}
else if(act==='think'){ctx.fillStyle='#e2e8f0';ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1,u*.035);for(let i=0;i<3;i++){const r2=(.04+i*.03)*u;ctx.beginPath();ctx.arc(DR*(.34+i*.14)*u,(-2.1-i*.18)*u,r2,0,7);ctx.fill();ctx.stroke()}}
else if(act==='doubt'){ctx.fillStyle='#fbbf24';ctx.font=`900 ${Math.max(8,u*.38)}px system-ui`;ctx.textAlign='center';ctx.fillText('?',DR*.42*u,(-2.22-Math.abs(Math.sin(tm*4))*.12)*u)}
else if(act==='panic'){ctx.fillStyle='#ef4444';ctx.font=`900 ${Math.max(8,u*.4)}px system-ui`;ctx.textAlign='center';ctx.fillText('!',0,(-2.45-Math.abs(Math.sin(tm*9))*.14)*u)}
else if(act==='block'){ctx.strokeStyle='rgba(96,165,250,.85)';ctx.lineWidth=Math.max(1.4,u*.07);ctx.beginPath();ctx.arc(DR*.22*u,-1.35*u,.48*u,DR>0?-.9:Math.PI-.9,DR>0?.9:Math.PI+.9);ctx.stroke()}
if(umb&&!prone&&!['punch','hit','dodge','swim','shower','block','aim'].includes(act)){const uc=['#e63946','#0284c7','#f59e0b','#10b981','#8b5cf6'][k%5];ctx.strokeStyle='#1e293b';ctx.lineWidth=Math.max(1.2,u*.06);ctx.beginPath();ctx.moveTo(.22*u,-1.05*u);ctx.lineTo(.08*u,-2.48*u);ctx.stroke();ctx.fillStyle=uc;ctx.strokeStyle=OL;ctx.lineWidth=Math.max(1.2,u*.07);ctx.beginPath();ctx.arc(.08*u,-2.15*u,.92*u,Math.PI*1.05,Math.PI*1.95);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.arc(-.18*u,-2.45*u,.36*u,Math.PI*1.1,Math.PI*1.85);ctx.fill()}
ctx.restore()}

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

if(typeof window!=='undefined'){window.resolveBuildingModelKey=resolveBuildingModelKey}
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

