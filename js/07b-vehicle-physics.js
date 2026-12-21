// ISLA CERO — 07b: Física de vehículos, modos de conducción e infracciones de tránsito
// Extraído de 07-render.js para independizar la simulación del renderizador clásico Mode 7.
// ---------- Conducción: motor, marchas, frenos, pose del conductor ----------
const FK=v=>v.t==='car'?'fuel2':'fuel',IN={l:0,r:0,a:0,b:0},GS={moto:{R:-3,N:0,1:5,2:9,3:14},car:{R:-3,N:0,1:4,2:7,3:10,4:13},bici:{1:5,2:7,3:9}},GR={moto:['R','N',1,2,3],car:['R','N',1,2,3,4],bici:[1,2,3]};
[['cL','l'],['cR','r'],['cA','a'],['cB','b']].forEach(([id,k])=>{const e=$(id);e.addEventListener('pointerdown',ev=>{IN[k]=1;e.setPointerCapture(ev.pointerId)});['pointerup','pointercancel'].forEach(t=>e.addEventListener(t,()=>{IN[k]=0}))});
$('cK').addEventListener('click',()=>toggleEng());$('cU').addEventListener('click',()=>shift(1));$('cD').addEventListener('click',()=>shift(-1));if($('cH'))$('cH').addEventListener('click',()=>honkHorn());
function honkHorn(){if(!riding)return;shout(pl,riding.t==='bici'?'¡Riiing! ¡Paso!':'¡PIIIIII!',1.6);if(typeof ANIMALIA!=='undefined')ANIMALIA.onLoudNoise(pl.x,pl.z,9.5);NP.concat(AM).forEach(o=>{if(!o.vis||o.t==='dog')return;const q=pp(o),d=Math.hypot(q[0]-pl.x,q[1]-pl.z);if(d<8.5&&!(o.dg>tm)){o.dg=tm+2.5;anm(o,'dodge',.8);const sg=(q[0]-pl.x)>=0?1:-1;movo(o,sg*1.5,0)}})}
function spawnCar(){if(S.impound&&S.impound.car)return;S.fuel2=S.fuel2||0;if(VH.some(v=>v.t==='car'))return;const v=mkV('car',(S.vs&&S.vs.car&&S.vs.car.col)||'#8ecae6',-6.5,-4.8);Object.assign(v,{len:3.8,wd:1.7,ax:'x',wait:0,hold:0,k:90})}
if(S.car)spawnCar();
function buyCar(){if(S.car)return 'Ya tienes carro.';if(S.m<2400)return 'El sedán usado cuesta $2400.';S.m-=2400;S.car=1;S.fuel2=30;spawnCar();H('g',2);news('Compraste un sedán usado.');return '«Es tuyo.» El sedán está estacionado cerca del colmado de Rosa.'}
function refuelC(){const c=p(18);if(S.fuel2>=100)return 'El tanque está lleno.';if(S.m<c)return 'No te alcanza para gasolina.';S.m-=c;S.fuel2=Math.min(100,S.fuel2+50);return 'Llenas medio tanque del sedán.'}
function nextLight(){
  const ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z';
  const dir=Math.sign(ax==='x'?Math.sin(ang):Math.cos(ang))||1;
  const front=vehicleHalfExtents(riding).halfLen;
  let nearest=null;
  for(const head of TL){
    if(head.ax!==ax||head.dir!==dir)continue;
    const {ix,iz}=head;
    const across=ax==='z'?pl.x-ix:pl.z-iz;
    if(Math.abs(across)>3.65)continue;
    const al=(ax==='z'?iz-pl.z:ix-pl.x)*dir;
    const gap=al-4.55-front;
    if(gap< -3||gap>38||nearest&&gap>=nearest.gap)continue;
    nearest={ix,iz,ax,dir,al,gap,head,ph:tlPhase(ix,iz,ax)};
  }
  return nearest;
}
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
function crossedWarnedRed(v,light,dt){
  const prev=v.signalApproach;
  if(!light||light.ph!=='r'||vel<=0&&light.gap<0){v.signalApproach=null;return false}
  const same=prev&&prev.head===light.head&&tm-prev.time<=Math.max(.25,dt*2);
  const canStop=light.gap>Math.max(1,vel*.45+vel*vel/16);
  const warned=same?prev.warned||canStop:canStop;
  v.signalApproach={head:light.head,time:tm,gap:light.gap,warned,displayed:same&&prev.displayed};
  return !!(same&&prev.displayed&&prev.warned&&prev.gap>=0&&light.gap<0&&vel>2.2);
}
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
  if(light&&light.gap>=0&&light.ph!=='off'){
    const notice={r:'🔴 ALTO',y:'🟡 PRECAUCIÓN',g:'🟢 PASO'}[light.ph];
    return notice+' · '+Math.ceil(light.gap)+' m';
  }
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
function vehicleHalfExtents(v){
  const t=v&&v.t;
  const len=Number.isFinite(v&&v.len)?v.len:(t==='car'?3.8:t==='moto'?2.0:1.5);
  const wd=Number.isFinite(v&&v.wd)?v.wd:(t==='car'?1.7:t==='moto'?.8:.65);
  return{halfLen:len*.5,halfWid:wd*.5};
}
function dismount2(){const v=riding;if(Math.abs(vel)>3.5){toast('Frena antes de bajarte.');return}v.ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z';v.dir=(v.ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;v.x=pl.x+Math.cos(ang)*(v.t==='car'?2.2:1.2);v.z=pl.z-Math.sin(ang)*(v.t==='car'?2.2:1.2);const ext=vehicleHalfExtents(v);if(typeof colVehicleOBB==='function')colVehicleOBB(v,ext.halfLen,ext.halfWid,ang);else col(v,v.t==='car'?1:.6);if(v.t!=='bici'){v.on=false;v.g='N'}v.braking=false;v.drifting=false;DRIVE_TRAIL.length=0;riding=null;vel=0;if(typeof draw==='function'){draw.cx=pl.x;draw.cz=pl.z}}
function lawTick(dt,road=roadAt(pl.x,pl.z)){const v=riding;if(!v||v.t==='bici'||cur)return;
  const spA=Math.abs(vel),copNear=TR.some(q=>q.cop&&Math.hypot(q.x-pl.x,q.z-pl.z)<24);
  const nl=nextLight();
  if(crossedWarnedRed(v,nl,dt)&&tm>lawCd){
    lawCd=tm+10;
    if(road.signals||road.isRegional||copNear||S.ev==='redada'){flash=.25;addCrime(1,'Pasarse semáforo en rojo',30,true);toast('📸 ¡Fotomulta! Te volaste un semáforo en rojo (+$30).')}
    else{wit(['¡Ey, loco, estaba en rojo!','¡Casi chocas, animal!']);toast('⚠️ Te volaste un semáforo en rojo (cuidado si hay patrulla).')}
  }
  if(road.speedLimit>0&&spA*3.6>road.speedLimit+.001&&(road.signals||road.isRegional||copNear)){spdT+=dt;if(spdT>2.2&&tm>lawCd){lawCd=tm+14;spdT=0;addCrime(1,'Exceso de velocidad',35,true);toast(`📸 Multa por exceso de velocidad (límite ${road.speedLimit} km/h).`)}}else spdT=Math.max(0,spdT-dt*2);
  if(vel>5.2&&copNear&&tm>lawCd){const ax=Math.abs(Math.sin(ang))>=Math.abs(Math.cos(ang))?'x':'z',dir=(ax==='x'?Math.sign(Math.sin(ang)):Math.sign(Math.cos(ang)))||1;
    const lnC=ax==='z'?(Math.abs(pl.x)<3.6?0:Math.abs(pl.x-76)<3.6?76:null):(Math.abs(pl.z)<3.6?0:Math.abs(pl.z+76)<3.6?-76:null);
    if(lnC!==null){const latOff=(ax==='z'?pl.x-lnC:pl.z-lnC)*dir;if((ax==='z'?-latOff:latOff)<-.55){lawCd=tm+16;addCrime(1,'Conducir en contravía',30,true);toast('🚔 ¡Contravía! La patrulla te abrió multa (+$30).');return}}
    if(S.vices&&S.vices.drunk>=40&&tm>lawCd){lawCd=tm+20;addCrime(2,'Conducir bajo efectos del alcohol',55,true);toast('🚔 ¡DUI! Conducías borracho frente a una patrulla (+$55).');return}
    if(!S.lic&&Math.random()<.15){lawCd=tm+22;addCrime(1,'Conducir sin licencia',40,true);toast('🚔 Patrulla detectó que conduces sin Licencia (+$40). Saca tu licencia en Comisaría.')}}}
function ride2(dt){const v=riding,t=v.t,fk=FK(v),stV=t!=='bici'?S.vs[t]:null;
const mode=getDriveMode();
const capK=stV?((stV.tir<25?.76:1)*(stV.eng<25?.78:1)*(stV.turbo?1.25:1)):1;
// Escala urbana del sedán base (135 km/h en el catálogo).
const spec=t==='car'&&typeof VEH_CATALOG!=='undefined'&&VEH_CATALOG[v.bodyModel];
const topGearSpeed=t==='moto'?14.5:t==='car'?13.8*(spec?.maxSpd||135)/135:9.2;
const road=roadAt(pl.x,pl.z);
v.speedLimit=Number(road.speedLimit)||0;
const assisted=S.driveAssist!==false&&v.speedLimit>0;
const power=t==='bici'&&S.boardCharge<=0?.35:1;
const maxSpd=Math.min(topGearSpeed*capK*power,assisted?v.speedLimit/3.6:Infinity);
const acceleration=t==='moto'?8:t==='car'?(spec?.accel||7):5;
const entrySpeed=vel;
const _isRotaryDrive=typeof getDriveMode==='function'&&getDriveMode()==='rotary';
const hb=!!(K[' ']||(typeof gpButtons!=='undefined'&&(_isRotaryDrive?gpButtons[2]:gpButtons[4])));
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
const ext=vehicleHalfExtents(v);
if(typeof colVehicleOBB==='function')colVehicleOBB(pl,ext.halfLen,ext.halfWid,ang);
else col(pl,t==='car'?.95:t==='moto'?.58:.48);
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
