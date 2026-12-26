// ISLA CERO — 07d: Simulación del mundo (choques, vida NPC, CQC, apagones, policía y eventos)
// Extraído de 07-render.js para independizar la simulación del renderizador clásico Mode 7.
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
  if(!priority&&typeof pl!=='undefined'&&pl&&o!==pl&&Number.isFinite(pl.x)&&Number.isFinite(pl.z)){
    const curFloor=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'exterior';
    const npcFloor=o.floorId||o.interiorId;
    if(npcFloor&&String(npcFloor)!==String(curFloor))return;
    const ox=o.px!==undefined?o.px:o.x,oz=o.pz!==undefined?o.pz:o.z;
    if(Number.isFinite(ox)&&Number.isFinite(oz)&&Math.hypot(ox-pl.x,oz-pl.z)>32)return;
  }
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
function argue(a,b,dur,la,lb,event){const A=pp(a),B=pp(b);a.fx=B[0]>A[0]?1:-1;b.fx=-a.fx;const midX=(A[0]+B[0])/2,midZ=(A[1]+B[1])/2;const visible=typeof playerCanPerceiveWorldEvent==='function'?playerCanPerceiveWorldEvent(midX,midZ,28,'exterior'):true;if(visible){anm(a,'argue',dur);anm(b,'argue',dur);const steps=Math.max(1,Math.floor(dur/1.7));for(let i=0;i<steps;i++)afterGame(i*1.7,()=>{const o=i%2?b:a,l=i%2?lb:la;variedShout(o,event||`discusion_${l[0]}`,l,1.6)});afterGame(steps*1.7,()=>{if(Math.random()<.35)resolveNpcAlleyFight(a,b)})}else{if(Math.random()<.28)resolveNpcAlleyFight(a,b)}}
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
    anm(o,'hot',4.5);shout(o,['¡Qué calor adentro sin luz!','¡Ni un abanico sirve!','Salgo a coger fresco...'][o.k%3],2.6);return;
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
  if(cool){goal(o,cool[0],cool[1],'cool_off');anm(o,'hot',3.5);shout(o,'Voy a coger fresco.',2.2);return}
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
  const sitAnim=bench&&Math.hypot(bench.x-pp(o)[0],bench.z-pp(o)[1])<10?'sit_chair':'sit_floor';
  if(!interactNeedObject(o,g,object,'sentarse',sitAnim,2.4))return;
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
  if(!interactNeedObject(o,g,toilet||{n:place&&place.placeName||'inodoro'},'ir_al_baño','toilet',3.0))return;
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
function bump(a,b){
  a.bc=b.bc=tm+12;
  const ap=typeof pp==='function'?pp(a):[a.x,a.z];
  const nearJam=typeof TR!=='undefined'&&TR.some(v=>v&&v.st==='drive'&&(v.v||0)<.35&&Math.hypot((v.x||0)-ap[0],(v.z||0)-ap[1])<5.5);
  if(nearJam)return;
  anm(a,'hit',.5);anm(b,'hit',.5);
  variedShout(a,'choque_persona',['¡Fíjate!','¡Ey, mira por dónde vas!','¡Ay, cuidado ahí!','¡Casi me tumbas!'],1.5);
  variedShout(b,'choque_persona',['¡Ay, cuidado!','¡Oye, suave!','¡Mira por dónde caminas!','¡Tú me empujaste!'],1.5);
  const k=a.t==='kid'?a:b.t==='kid'?b:null;
  if(k&&Math.random()<.5)trip(k);
  else if(Math.random()<.12)argue(a,b,4,['¡Mira por dónde caminas!','¡Fíjate, manín!','¡Casi me tumbas!'],['¡Tú me empujaste!','¡Iba mirando, loco!','¡Suave, que no hay que pelear!'], 'discusion_choque');
}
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
function playerCanPerceiveWorldEvent(x,z,maxDist,eventFloorId){
  if(typeof pl==='undefined'||!pl)return false;
  const curFloor=(typeof upFloor!=='undefined'&&upFloor&&upFloor.id)
    ||(typeof inBld!=='undefined'&&inBld&&inBld.int&&inBld.int.id)||'exterior';
  const targetFloor=String(eventFloorId||'exterior');
  if(curFloor!==targetFloor)return false;
  if(typeof isPlayerInBathroom==='function'&&isPlayerInBathroom())return false;
  const dist=Math.hypot((Number(pl.x)||0)-(Number(x)||0),(Number(pl.z)||0)-(Number(z)||0));
  if(dist>(maxDist||22))return false;
  if(curFloor==='exterior'&&typeof buildingOccludesSegment==='function'){
    try{if(buildingOccludesSegment(pl.x,pl.z,x,z))return false}catch(_){}
  }
  return true;
}
function resolveNpcAlleyFight(a,b){
  if(!a||!b||!a.L||!b.L||a.gone||b.gone||!a.vis||!b.vis)return null;
  if((a.L.injuryRest||0)>0||(b.L.injuryRest||0)>0)return null;
  const ax=a.px??a.x,az=a.pz??a.z,bx=b.px??b.x,bz=b.pz??b.z;
  const midX=(ax+bx)/2,midZ=(az+bz)/2;
  const s0=[a.say,b.say];
  const perceived=playerCanPerceiveWorldEvent(midX,midZ,22,'exterior');
  const mode=perceived?'detailed':'simplified';
  a.fx=bx>=ax?1:-1;b.fx=-a.fx;
  if(perceived){
    anm(a,'punch',4.5);anm(b,'punch',4.5);
    a.say='¡Te voy a dar!';b.say='¡Prueba, pues!';
    shout(a,'¡Te voy a dar! ¡Respeta!',3.2);
    shout(b,'¡Prueba, pues! ¡No me eches bulto!',3.2);
  }
  const aPower=14+Math.round(Math.random()*14);
  const bPower=12+Math.round(Math.random()*14);
  const aPrevHp=Number.isFinite(a.L.hp)?a.L.hp:100;
  const bPrevHp=Number.isFinite(b.L.hp)?b.L.hp:100;
  a.L.hp=Math.max(14,Math.round(aPrevHp-bPower));
  b.L.hp=Math.max(14,Math.round(bPrevHp-aPower));
  a.L.e=Math.max(8,(a.L.e??70)-16);
  b.L.e=Math.max(8,(b.L.e??70)-16);
  const loser=a.L.hp<=b.L.hp?a:b;
  const winner=loser===a?b:a;
  const serious=loser.L.hp<=72;
  const outcome=serious?'injury_clinic':'flee';
  afterGame(4.5,()=>{
    a.say=s0[0];b.say=s0[1];
    anm(loser,'hit',2.0);
    if(serious){
      loser.L.inj='golpe';
      loser.L.injuryRest=Math.max(loser.L.injuryRest||0,2);
      if(typeof goal==='function')goal(loser,31,-63.2,'med',{placeName:'Clínica Consorcio'});
      if(playerCanPerceiveWorldEvent(loser.px??loser.x,loser.pz??loser.z,22,'exterior')){
        shout(loser,'¡Ay! Me abrieron el labio, voy para la clínica...',3.4);
      }
    }else{
      const fleeX=clamp((loser.px??loser.x)+(loser.fx>0?-12:12),-35,102);
      const fleeZ=clamp((loser.pz??loser.z)+8,-108,35);
      if(typeof goal==='function')goal(loser,fleeX,fleeZ,'flee');
      if(playerCanPerceiveWorldEvent(loser.px??loser.x,loser.pz??loser.z,22,'exterior')){
        shout(loser,'¡Ya está bueno, me abro de aquí!',3.0);
      }
    }
    const fDist=typeof distAt==='function'?distAt(midX,midZ):'barrio';
    if(typeof ECO!=='undefined'){
      ECO.addHeat(fDist,4);
      ECO.addRumor(`Hubo una riña en ${typeof DINFO!=='undefined'&&DINFO[fDist]?DINFO[fDist].n:fDist}; ${loser.n} terminó ${serious?'lesionado camino a la clínica':'huyendo del lugar'}.`);
    }
    if(typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.emit==='function'){
      WORLD_NEXUS.emit('security_drop',{district:fDist||'barrio',sourceId:'fight_'+(a.k||a.n),summary:`Pelea real entre ${a.n} y ${b.n}`,data:{winner:winner.n,loser:loser.n,outcome,loserHp:loser.L.hp},cooldown:25});
    }
  });
  if(typeof LIFE!=='undefined'&&typeof LIFE.startRumor==='function'){
    const fDistNow=typeof distAt==='function'?distAt(midX,midZ):'barrio';
    const nearWits=(typeof AM!=='undefined'?AM:[]).filter(o=>o&&o.vis&&o!==a&&o!==b&&Math.hypot((o.px??o.x)-midX,(o.pz??o.z)-midZ)<16).map(o=>o.n);
    LIFE.startRumor(winner.n,loser.n,`Hubo una pelea entre ${a.n} y ${b.n}; ${loser.n} salió mal parado.`,-1,fDistNow||'barrio',[a.n,b.n,...nearWits]);
  }
  return {winner:winner.n,loser:loser.n,aHp:a.L.hp,bHp:b.L.hp,outcome,mode};
}
let robCd=55;
function spawnNpcMug(){
  const cands=AM.filter(o=>o.vis&&!o.clerk&&o.t!=='dog'&&o.t!=='kid'&&o.L&&!bldAt(o.x,o.z,.2)&&Math.hypot(o.x-pl.x,o.z-pl.z)<38);
  if(!cands.length)return false;
  const vic=cands[Math.random()*cands.length|0],mug={x:vic.x+1.1,z:vic.z+.3,k:240+(PD.length%10),c:'#1e293b',mv:0,fx:-1,tg:null,sp:3.2,n:'Asaltante callejero',crimeDone:0,floorId:'exterior',interiorId:''};
  mug.o=()=>mug.crimeDone?[]:[
    ['🛡️ Enfrentar al asaltante (-12 energía)',()=>{
      if((S.e||0)<12)return 'Estás demasiado cansado para intervenir físicamente.';
      mug.crimeDone=1;mug.gone=1;
      S.e=Math.max(0,(S.e||0)-12);
      const chip=Math.min(Math.max(0,(S.hp||50)-15),4+Math.floor(Math.random()*5));
      if(chip>0)S.hp=Math.max(15,(S.hp||50)-chip);
      anm(pl,'punch',1.4);anm(mug,'hit',1.4);
      H('g',8);H('p',6);addR(vic.n,15);
      const vicCash=Math.max(0,Math.floor(vic.L.m||0));
      const tip=vicCash>=10?Math.min(20,Math.floor(vicCash*0.3)):0;
      if(tip>0){vic.L.m=Math.max(0,vic.L.m-tip);S.m=(S.m||0)+tip;}
      news(`Un vecino impidió un asalto callejero contra ${vic.n}.`);
      return tip>0
        ?`Forcejeas con el asaltante y lo haces huir (-12 energía${chip?`, -${chip} salud`:''}). ${vic.n} respira aliviado: «¡Me salvaste! Toma $${tip} de lo que cargo.»`
        :`Forcejeas con el asaltante y lo haces huir (-12 energía${chip?`, -${chip} salud`:''}). ${vic.n} te abraza agradecido: «No ando con efectivo, pero no olvido esto.»`;
    }],
    ['🕶️ Dejarlo pasar',()=>{return 'Decides no intervenir en el asalto.'}]
  ];
  PD.push(mug);anm(mug,'punch',4);anm(vic,'hit',4);
  if(playerCanPerceiveWorldEvent(vic.x,vic.z,22,'exterior')){
    shout(mug,['¡Suelta el celular y el efectivo!','¡Dame la cartera, rápido!','¡No hagas bulto y suelta eso!'][Math.random()*3|0],3.5);
    variedShout(vic,'asalto_victima',['¡Auxilio, me están atracando!','¡Ayuda, que me quieren quitar todo!','¡Llamen a la Policía, me están robando!','¡Suéltame, loco!'],3.5);
  }
  afterGame(10,()=>{if(mug.crimeDone||mug.gone)return;mug.crimeDone=1;const st=Math.min(vic.L.m||0,15+Math.round(Math.random()*20));vic.L.m=Math.max(0,(vic.L.m||0)-st);vic.L.hp=Math.max(25,(vic.L.hp??100)-12);if(playerCanPerceiveWorldEvent(vic.x,vic.z,22,'exterior'))variedShout(vic,'asalto_despues',['¡Me quitaron la cartera!','¡No puede ser, ahí tenía lo del día!','¡Qué impotencia, se fue con mi dinero!','¡Menos mal que no me hizo más daño!'],3);mug.tg={x:clamp(mug.x+18,-35,102),z:clamp(mug.z-12,-108,35)};mug.cb=()=>{mug.gone=1};news(`Asaltaron a ${vic.n} en plena calle${st?` (-$${st})`:''}.`);const vDist=distAt(vic.x,vic.z);if(typeof ECO!=='undefined')ECO.addHeat(vDist,8);if(typeof WORLD_NEXUS!=='undefined')WORLD_NEXUS.emit('security_drop',{district:vDist||'barrio',sourceId:'mug_'+vic.k,summary:`Asalto callejero a ${vic.n}`,data:{stolen:st},cooldown:15})});
  return true}
function simulateDistantShopRaid(b){
  if(!b||!b.int)return null;
  const liveBiz=typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.ensure==='function'
    ?Object.values(BIZ_ECO.ensure().businesses||{}).find(x=>x&&x.bId===b.int.id):null;
  const availCash=liveBiz?Math.max(0,Math.floor(liveBiz.cash||0)):0;
  const cashLoss=liveBiz?Math.min(availCash,Math.max(15,Math.round(availCash*0.22))):22;
  const availStock=liveBiz?Math.max(0,(liveBiz.invDisplayed||0)+(liveBiz.invStored||0)):0;
  const stockLoss=liveBiz?Math.min(availStock,Math.max(1,Math.min(4,Math.ceil(availStock*0.15)))):2;
  if(liveBiz){
    liveBiz.cash=Math.max(0,Math.round((liveBiz.cash-cashLoss)*100)/100);
    const fromDisp=Math.min(liveBiz.invDisplayed||0,stockLoss);
    liveBiz.invDisplayed=Math.max(0,(liveBiz.invDisplayed||0)-fromDisp);
    const rem=stockLoss-fromDisp;
    if(rem>0)liveBiz.invStored=Math.max(0,(liveBiz.invStored||0)-Math.min(liveBiz.invStored||0,rem));
    if(liveBiz.register){
      liveBiz.register.discrepancy=(liveBiz.register.discrepancy||0)+cashLoss;
      liveBiz.register.expenses=(liveBiz.register.expenses||0)+cashLoss;
    }
    if(liveBiz.stats){
      liveBiz.stats.lostCash=(liveBiz.stats.lostCash||0)+cashLoss;
      liveBiz.stats.lostStock=(liveBiz.stats.lostStock||0)+stockLoss;
    }
    liveBiz.closedEarlyDay=S.d||1;
  }
  b._closedAfterRaidDay=S.d||1;
  const dist=b.sty||(typeof distAt==='function'?distAt(b.x,b.z):'barrio')||'barrio';
  if(typeof ECO!=='undefined')ECO.onShopIncident(b.int.id,'theft',{witnessed:1,mask:1,cashLoss,stockLoss,bizApplied:true,closeEarly:true});
  if(typeof WORLD_NEXUS!=='undefined'&&typeof WORLD_NEXUS.emit==='function'){
    WORLD_NEXUS.emit('security_drop',{district:dist,sourceId:b.int.id,summary:`Asalto comercial en ${b.n}`,data:{bId:b.int.id,cashLoss,stockLoss,mode:'simplified'},cooldown:15});
  }
  if(typeof LIFE!=='undefined'&&typeof LIFE.startRumor==='function'){
    const st0=b.int.st&&b.int.st.find(s=>s.seller);
    const owner=(st0&&st0.seller)||'Vecino';
    LIFE.startRumor(owner,b.n,`Asaltaron ${b.n} y cerraron temprano tras perder ${cashLoss}.`, -1, dist, [owner]);
  }
  news(`Un ladrón asaltó ${b.n}${cashLoss?` (-${cashLoss})`:''} y el local cerró temprano.`,{confirmed:true,source:'shop_raid_simplified'});
  return {mode:'simplified',bId:b.int.id,cashLoss,stockLoss};
}
function spawnShopRaid(){
  const shops=B.filter(b=>b.int&&['rosa','nuevo','botica','cafe','pawn'].includes(b.int.id)&&b._closedAfterRaidDay!==(S.d||1)&&Math.hypot(b.x-pl.x,b.z-pl.z)<42);
  if(!shops.length)return false;
  const b=shops[Math.random()*shops.length|0],st0=b.int.st&&b.int.st.find(s=>s.seller),slName=(st0&&st0.seller)||'el vendedor';
  const isDistant=(typeof upFloor!=='undefined'&&!!upFloor)||Math.hypot(b.x-pl.x,b.z-pl.z)>32;
  if(isDistant){simulateDistantShopRaid(b);return true;}
  const slNpc=findNpc(slName);if(slNpc&&!slNpc.vis)return false;
  const liveBiz=typeof BIZ_ECO!=='undefined'&&typeof BIZ_ECO.ensure==='function'
    ?Object.values(BIZ_ECO.ensure().businesses||{}).find(x=>x&&x.bId===b.int.id):null;
  const isPlayerOwned=!!(liveBiz&&liveBiz.owner==='Jugador');
  const rob={
    x:b.x,z:b.z+b.d/2-.9,k:250+(PD.length%10),c:'#7f1d1d',mv:0,fx:1,tg:null,sp:3.3,
    n:'Ladrón en '+b.n,crimeDone:0,
    floorId:b.int.id,interiorId:b.int.id,_shopRaidBId:b.int.id,vis:1
  };
  const cleanupRob=()=>{
    rob.gone=1;
    if(b.int&&Array.isArray(b.int.npcs)){
      const idx=b.int.npcs.indexOf(rob);
      if(idx>=0)b.int.npcs.splice(idx,1);
    }
  };
  rob.o=()=>rob.crimeDone?[]:[
    ['🛡️ Detener al ladrón en '+b.n+' (-14 energía)',()=>{
      if((S.e||0)<14)return 'Estás demasiado cansado para reducir al ladrón.';
      rob.crimeDone=1;cleanupRob();
      S.e=Math.max(0,(S.e||0)-14);
      const chip=Math.min(Math.max(0,(S.hp||50)-15),5+Math.floor(Math.random()*5));
      if(chip>0)S.hp=Math.max(15,(S.hp||50)-chip);
      anm(pl,'punch',1.4);anm(rob,'hit',1.4);
      H('m',8);H('p',8);H('g',6);addR(slName,12);
      const shopCash=liveBiz?Math.max(0,Math.floor(liveBiz.cash||0)):0;
      const reward=shopCash>=40?Math.min(25,Math.floor(shopCash*0.15)):0;
      if(reward>0&&liveBiz){liveBiz.cash=Math.max(0,Math.round((liveBiz.cash-reward)*100)/100);S.m=(S.m||0)+reward;}
      news(`Frustran intento de robo en ${b.n}.`);
      return reward>0
        ?`Reduces al ladrón y lo sacas del local (-14 energía${chip?`, -${chip} salud`:''}). ${slName} te agradece emocionado: «¡Gracias por defender mi negocio! Toma $${reward} de la caja.»`
        :`Reduces al ladrón y lo sacas del local (-14 energía${chip?`, -${chip} salud`:''}). ${slName} te agradece de corazón: «¡Me salvaste el día! Te debo una grande.»`;
    }],
    ['🏃 Salir del local',()=>{return 'Te apartas mientras el ladrón actúa.'}]
  ];
  PD.push(rob);
  if(!Array.isArray(b.int.npcs))b.int.npcs=[];
  b.int.npcs.push(rob);
  anm(rob,'punch',4);
  if(slNpc)slNpc._raidShockUntil=tm+15;
  const playerInsideShop=typeof inBld!=='undefined'&&inBld===b;
  const playerNearDoor=playerCanPerceiveWorldEvent(b.x,b.z+b.d/2,14,'exterior');
  if(playerInsideShop||playerNearDoor){
    shout(rob,['¡Vacía la caja rápido!','¡Abre la caja, ahora mismo!','¡No te muevas y dame el dinero!'][Math.random()*3|0],3.5);
    if(slNpc)variedShout(slNpc,'asalto_comercio_victima',['¡Socorro, me están robando!','¡Llamen a la Policía, rápido!','¡No se lleven la caja!','¡Ayuda, por favor!'],3.5);
  }
  if(isPlayerOwned){
    const bs=typeof ECO!=='undefined'&&ECO.biz?ECO.biz(b.int.id):null;
    const hasAlarm=!!(bs&&(bs.alarm||bs.cam));
    const alertText=hasAlarm
      ?`🚨 Alarma de ${b.n}: se detectó un intento de asalto en tu negocio.`
      :`📞 Empleado de ${b.n}: «¡Jefe, nos están asaltando el local ahora mismo!»`;
    if(typeof msg==='function')msg(b.n,alertText,{priority:'critical',category:'personal'});
  }
  afterGame(11,()=>{
    if(rob.crimeDone||rob.gone)return;
    rob.crimeDone=1;
    const availCash=liveBiz?Math.max(0,Math.floor(liveBiz.cash||0)):0;
    const cashLoss=liveBiz?Math.min(availCash,Math.max(15,Math.round(availCash*0.25))):25;
    const availStock=liveBiz?Math.max(0,(liveBiz.invDisplayed||0)+(liveBiz.invStored||0)):0;
    const stockLoss=liveBiz?Math.min(availStock,Math.max(1,Math.min(5,Math.ceil(availStock*0.18)))):2;
    if(liveBiz){
      liveBiz.cash=Math.max(0,Math.round((liveBiz.cash-cashLoss)*100)/100);
      const fromDisp=Math.min(liveBiz.invDisplayed||0,stockLoss);
      liveBiz.invDisplayed=Math.max(0,(liveBiz.invDisplayed||0)-fromDisp);
      const rem=stockLoss-fromDisp;
      if(rem>0)liveBiz.invStored=Math.max(0,(liveBiz.invStored||0)-Math.min(liveBiz.invStored||0,rem));
      if(liveBiz.register){
        liveBiz.register.discrepancy=(liveBiz.register.discrepancy||0)+cashLoss;
        liveBiz.register.expenses=(liveBiz.register.expenses||0)+cashLoss;
        if(Array.isArray(liveBiz.register.ledger))liveBiz.register.ledger.unshift({d:S.d||1,t:'loss_robbery',a:-cashLoss,note:'Asalto al local'});
      }
      if(liveBiz.stats){
        liveBiz.stats.lostCash=(liveBiz.stats.lostCash||0)+cashLoss;
        liveBiz.stats.lostStock=(liveBiz.stats.lostStock||0)+stockLoss;
      }
      liveBiz.closedEarlyDay=S.d||1;
    }
    b._closedAfterRaidDay=S.d||1;
    if(slNpc){
      slNpc._raidShockUntil=tm+60;
      if(playerInsideShop||playerNearDoor)shout(slNpc,'¡Me vaciaron la caja! Voy a tener que cerrar por hoy...',3.8);
    }
    const witnesses=(typeof AM!=='undefined'?AM:[]).filter(o=>o&&o.vis&&o.t!=='dog'&&Math.hypot((o.px??o.x)-b.x,(o.pz??o.z)-b.z)<14);
    witnesses.slice(0,2).forEach(w=>{
      if(playerCanPerceiveWorldEvent(w.px??w.x,w.pz??w.z,18,'exterior')){
        shout(w,'¡Asaltaron el colmado! ¡Voy a avisar a la Policía!',3.2);
      }
    });
    rob.floorId='exterior';rob.interiorId='';
    if(b.int&&Array.isArray(b.int.npcs)){
      const idx=b.int.npcs.indexOf(rob);
      if(idx>=0)b.int.npcs.splice(idx,1);
    }
    rob.tg={x:b.x,z:b.z+b.d/2+14};rob.cb=()=>{rob.gone=1};
    news(`Un ladrón asaltó ${b.n}${cashLoss?` (-$${cashLoss})`:''} y el local cerró temprano.`);
    if(typeof ECO!=='undefined'){
      ECO.onShopIncident(b.int.id,'theft',{witnessed:witnesses.length?1:0,mask:1,cashLoss,stockLoss,bizApplied:true,closeEarly:true});
    }
    if(typeof WORLD_NEXUS!=='undefined'){
      WORLD_NEXUS.emit('security_drop',{district:b.sty||distAt(b.x,b.z)||'barrio',sourceId:b.int.id,summary:`Asalto comercial en ${b.n}`,data:{bId:b.int.id,cashLoss,stockLoss},cooldown:15});
    }
  });
  return true}
function npcCrimeTick(dt){if(upFloor)return;robCd-=dt;if(robCd>0)return;
  robCd=(S.t<360||S.t>=1140)?52+Math.random()*28:82+Math.random()*40;
  if(Math.random()<.5){if(!spawnNpcMug())spawnShopRaid()}else{if(!spawnShopRaid())spawnNpcMug()}}
function evn(dt){aev-=dt;if(aev<0){aev=45+Math.random()*45;randEv()}sev-=dt;if(sev<0){sev=6+Math.random()*6;anm(AM[Math.random()<.5?0:1],'slam',.7)}
fev-=dt;if(fev<0){fev=70+Math.random()*60;resolveNpcAlleyFight(AM[8],AM[9])}
if(S.ev==='tormenta')rainT=.9;else{wxCd-=dt;if(wxCd<0){if(rainT>0){rainT=0;wxCd=190+Math.random()*140;if(typeof upFloor==='undefined'||(!upFloor&&!inBld))toast('☀️ Escampa la lluvia y despeja el cielo en Isla Cero.',{channel:'ambient'})}else if(Math.random()<.22){rainT=Math.random()<.28?.82:.42;wxCd=22+Math.random()*20;if(typeof upFloor==='undefined'||(!upFloor&&!inBld))toast(rainT>.7?'⛈️ Chubasco tropical pasajero en Isla Cero.':'🌧️ Llovizna ligera en la isla.',{channel:'ambient'})}else{wxCd=140+Math.random()*110}}}
RAIN+=(rainT-RAIN)*Math.min(1,dt*.45);flash=Math.max(0,flash-dt*2.2);
if(RAIN>.78&&Math.random()<dt*.035){flash=.75}
gtTick();blkTick(dt);sectorTick(dt);copTick(dt);ambTick();npcCrimeTick(dt);if(typeof nightCoroTick==='function')nightCoroTick(dt)}

initLife();applyPlayerLook();
