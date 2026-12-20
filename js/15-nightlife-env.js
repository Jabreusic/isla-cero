// ISLA CERO — 15: Vida Nocturna, Sistema de Sonido Vehicular (Chipeo 4 Niveles), Coros de Ruido y Clima Térmico (Calor/Frío/Abanico/AC)
const SOUND_LVLS=[
  {lv:0,n:'Sin sonido',cost:0,rad:0,musicGain:0,d:'Radio apagada.'},
  {lv:1,n:'Bajo (Estéreo básico)',cost:90,rad:6,musicGain:0.22,d:'Música suave dentro del vehículo.'},
  {lv:2,n:'Normal (2 bocinas)',cost:180,rad:12,musicGain:0.3,d:'Se escucha en la acera, bocinas visibles en capó.'},
  {lv:3,n:'Alto (Chipeo de barrio)',cost:340,rad:22,musicGain:0.48,d:'Retumba la cuadra; +Calle, molesta de noche.'},
  {lv:4,n:'Extremo (Chipeo Competencia)',cost:620,rad:36,musicGain:0.68,d:'Bajos extremos con neón en capó; atrae coro y policía nocturna.'}
];
function buyVehSound(vk,lv){
  const st=S.vs&&S.vs[vk],sl=SOUND_LVLS[lv];
  if(!st||!sl)return 'Vehículo o nivel inválido.';
  if((st.sound||0)>=lv)return `Tu ${vk==='car'?'carro':'moto'} ya tiene sonido ${SOUND_LVLS[st.sound].n}.`;
  if(S.m<sl.cost)return `Necesitas $${sl.cost}.`;
  S.m-=sl.cost;st.sound=lv;st.musicOn=1;H('c',lv>=3?4:1);save();
  if(typeof AUDIO!=='undefined')AUDIO.syncMusic();
  return `🔊 Instalaste ${sl.n} en tu ${vk==='car'?'carro':'moto'} (-$${sl.cost}). ¡Sube el volumen!`;
}
function soundModDlg(vk){
  const st=S.vs[vk],curLv=st.sound||0;
  const station=typeof RADIO_STATIONS!=='undefined'&&typeof AUDIO!=='undefined'?RADIO_STATIONS[(AUDIO.cfg().radioStation||0)%RADIO_STATIONS.length]:null;
  const body=`🔊 EQUIPO DE SONIDO / CHIPEO (${vk==='car'?'Carro':'Moto'})\nActual: ${SOUND_LVLS[curLv].n} · Efectivo: $${S.m}\nEmisora: ${station?station.n:'Radio Isla 98.5 FM'} · Alcance exterior: ${SOUND_LVLS[curLv].rad} m.\nLa música usa la emisora sintonizada; el volumen depende del nivel instalado y del mezclador. Las bocinas Nivel 2–4 se ven en 3D sobre el capó y pulsan al ritmo del bajo.`;
  show({n:'🔊 Taller de Sonido y Chipeo',o:()=>[
    ...SOUND_LVLS.slice(1).map(sl=>[curLv>=sl.lv?`✅ ${sl.n}`:`🔊 Instalar ${sl.n} ($${sl.cost})`,()=>{toast(buyVehSound(vk,sl.lv));soundModDlg(vk);return ''}]),
    ...(curLv?[[st.musicOn?'🔇 Apagar equipo de música':'🔊 Encender equipo de música',()=>{st.musicOn=st.musicOn?0:1;save();if(typeof AUDIO!=='undefined')AUDIO.syncMusic();soundModDlg(vk);return ''}]]:[]),
    ['← Volver al Taller de Mejoras',()=>{vehModDlg(vk);return ''},'cls']
  ]},body);
}

// ---------- Coro Nocturno de Vecinos Adictos al Ruido (Chipeo en la Esquina) ----------
let NOISE_EV=null,noiseCd=30;
function spawnNightCoro(){
  if(NOISE_EV||upFloor)return false;
  const cx=7.5,cz=16.5;
  const car={x:cx,z:cz,ax:'x',dir:1,len:3.8,wd:1.7,c:'#7c3aed',t:'car',k:265,v:0,wait:0,hold:999,st:'parked',chipeo:1,sound:4,musicOn:1};
  const peds=[
    {x:cx-1.4,z:cz+1.4,k:266,c:'#f43f5e',mv:0,fx:1,tg:null,sp:1.6,n:'El Chipeador (Coro Ruido)'},
    {x:cx+1.2,z:cz+1.5,k:267,c:'#facc15',mv:0,fx:-1,tg:null,sp:1.6,n:'Vecino del Coro'},
    {x:cx,z:cz+2.1,k:268,c:'#38bdf8',mv:0,fx:1,tg:null,sp:1.6,n:'Pana del Coro'}
  ];
  const coroMenu=()=>!NOISE_EV?[]:[
    ['🍺 Unirte al coro y beber ($8 · +18 energía, +4 Calle)',()=>{if(S.m<8)return 'Necesitas $8 para cooperar con la fría.';S.m-=8;S.e=Math.min(100,S.e+18);S.vices.drunk=Math.min(100,(S.vices.drunk||0)+25);H('c',4);anm(pl,'drink',2.6);return 'Brindas con el coro frente al carro chipeado. ¡El bajo hace vibrar las ventanas!'}],
    ['🗣️ Pedir que bajen la música (Honor Barrio ≥15)',()=>{if(S.hon.g<15)return 'Se ríen y suben más el volumen: «¿Y tú quién eres?» (necesitas Honor Barrio ≥15 o llama a la Policía).';clearNightCoro('Los convenciste por respeto: bajaron la música y Barrio Sur duerme en paz.');H('g',8);return 'Por respeto a ti apagan el chipeo y se recogen (+8 Barrio).'}],
    ['🚔 Llamar a la Policía por contaminación sónica (911)',()=>{clearNightCoro('Una patrulla llegó por denuncia de ruido y disolvió el coro nocturno.');H('p',6);H('c',-4);H('g',4);return 'Llega la patrulla con sirena y manda a apagar el chipeo (+6 Policía, +4 Barrio).'}]
  ];
  peds.forEach(p=>{p.o=coroMenu;PD.push(p);anm(p,'dance',6)});
  NOISE_EV={car,peds,end:tm+95,x:cx,z:cz};
  shout(peds[0],'¡Sube el bajo que hoy no duerme Barrio Sur!',3.5);
  toast('🔊 ¡Un carro chipeado armó un coro con música extrema en Barrio Sur!');
  news('Vecinos reportan carro chipeado con música a todo volumen en la esquina.');
  return true;
}
function clearNightCoro(msgTxt){
  if(!NOISE_EV)return;
  NOISE_EV.peds.forEach(p=>{p.gone=1});
  NOISE_EV=null;
  if(msgTxt){toast('🔇 '+msgTxt);news(msgTxt)}
}
function nightCoroTick(dt){
  const h=S.t/60,isNight=h>=20||h<4;
  if(NOISE_EV){
    if(!isNight||tm>NOISE_EV.end){clearNightCoro('El coro del chipeo recogió sus bocinas al amanecer.');return}
    for(const p of NOISE_EV.peds)if(p.at<=tm)anm(p,'dance',4);
    if(Math.random()<dt*.18){const p0=NOISE_EV.peds[0];if(p0){anm(p0,'cheer',2.5);shout(p0,['¡Bum bum bum! ¡Klk!','¡Pasa el vaso, mi loco!','¡Esto es chipeo fino, dime to!'][Math.random()*3|0],2.2)}}
    if(Math.random()<dt*.09&&typeof witAt==='function'){
      witAt(NOISE_EV.x,NOISE_EV.z,['¡Y qué maldita bulla del diablo e\' esa a esta hora!','¡Coñaso, bajen ese chipeo que uno trabaja mañana!','¡Diablo, no dejan pegar un ojo con esa bulla!'],'bulla_chipeo');
    }
    return;
  }
  if(!isNight)return;
  noiseCd-=dt;
  if(noiseCd<=0){noiseCd=75+Math.random()*65;spawnNightCoro()}
}

// ---------- Sistema de Ambiente y Temperatura Real (Calor, Frío, Abanico y Aire Acondicionado) ----------
function calcAmbientTemp(){
  const h=S.t/60,di=distAt(pl.x,pl.z);
  // Curva térmica caribeña: 22°C madrugada -> 35°C mediodía/tarde (+calor en asfalto/puerto, brisa en playa)
  let t=22+Math.max(0,Math.sin((h-6)/14*Math.PI))*13.5;
  if(di==='puerto')t+=1.5;else if(di==='playa')t-=1.5;
  if(S.ev==='tormenta'||RAIN>.35)t-=4.5;
  if(upFloor&&(upFloor.id==='cuarto_p2'||upFloor.id==='casa_barrio'||upFloor.id==='apto_ciudad')){
    const pwr=homePower(upFloor.id);
    if(upFloor.id==='apto_ciudad'||(pwr&&S.appliances&&S.appliances.ac))t=21;
    else if(pwr&&S.appliances&&S.appliances.ventilador)t-=4;
    else if(!pwr&&t>30)t+=2; // Cuarto encerrado sin luz ni abanico da más calor
  }else if(inBld&&inBld.int&&['club_vip','casino','hotel','banco','consorcio','clinica','galeria'].includes(inBld.int.id)&&hasPower(inBld.int.id,inBld.sty)){
    t=21;
  }
  return Math.round(t);
}
let _envWarnCd=0;
function envTick(dm,md){
  if(!S.env)S.env={temp:29,comfort:'normal'};
  const t=calcAmbientTemp();
  S.env.temp=t;
  S.env.comfort=t>=34?'calor':t<=21&&RAIN>.3?'frio':'normal';
  if(t>=34&&!inBld&&!upFloor&&!md){
    S.e=Math.max(0,S.e-.018*dm);
    S.y=Math.max(0,S.y-.008*dm);
    if(tm>_envWarnCd){_envWarnCd=tm+35;shout(pl,['¡Coñaso, qué calorón del diablo hace hoy!','¡Qué calorón! Necesito agua fría o sombra.'][Math.random()*2|0],2.5)}
  }else if(t<=21&&RAIN>.35&&!inBld&&!upFloor&&!S.inv.includes('paraguas')){
    if(tm>_envWarnCd){_envWarnCd=tm+35;shout(pl,['¡Brrr, qué frío con este aguacero!','¡Coñaso, me empapé entero con este aguacero!'][Math.random()*2|0],2.5)}
  }
  // Ruido del jugador si lleva música alta/extrema de noche cerca de patrulla
  if(riding&&S.vs&&S.vs[riding.t]&&S.vs[riding.t].musicOn&&(S.vs[riding.t].sound||0)>=3){
    const h=S.t/60;
    if((h>=22||h<6)&&TR.some(q=>q.cop&&Math.hypot(q.x-pl.x,q.z-pl.z)<18)&&tm>lawCd){
      lawCd=tm+25;addCrime(1,'Contaminación sónica nocturna',50,true);
      toast('🚔 ¡Multa de $50 por música a alto volumen de madrugada!');
    }
  }
}
