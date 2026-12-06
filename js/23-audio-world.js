// ISLA CERO — 23: SISTEMA DE AUDIO, AMBIENTE, SONIDO ESPACIAL E INTERACCIONES (Fases 1–5)
// Mezclador maestro (7 buses), síntesis procedural Web Audio API, capas por distrito/hora/clima,
// oclusión por paredes/puertas, sonidos de NPC, viviendas, negocios, vehículos, radio y eventos emergentes

const AUDIO_CATALOG={
  // Interfaz y teléfono
  ui_click:{id:'ui_click',cat:'ui',bus:'ui',vol:0.45,prio:3,maxDist:0,dur:0.06,freq:720,wave:'sine',cooldown:0.05},
  ui_inv:{id:'ui_inv',cat:'ui',bus:'ui',vol:0.5,prio:3,maxDist:0,dur:0.12,freq:460,wave:'triangle',cooldown:0.1},
  ui_buy:{id:'ui_buy',cat:'interaccion',bus:'sfx',vol:0.65,prio:5,maxDist:14,dur:0.22,freq:980,wave:'sine',cooldown:0.12},
  ui_cash:{id:'ui_cash',cat:'interaccion',bus:'sfx',vol:0.7,prio:6,maxDist:16,dur:0.28,freq:1180,wave:'triangle',cooldown:0.15},
  phone_msg:{id:'phone_msg',cat:'telefono',bus:'ui',vol:0.65,prio:6,maxDist:0,dur:0.18,freq:880,wave:'sine',cooldown:0.4},
  phone_urgent:{id:'phone_urgent',cat:'telefono',bus:'ui',vol:0.85,prio:9,maxDist:0,dur:0.36,freq:1040,wave:'square',cooldown:0.5},
  phone_call:{id:'phone_call',cat:'telefono',bus:'ui',vol:0.8,prio:8,maxDist:0,dur:0.45,freq:660,wave:'sine',cooldown:0.8},
  mission_done:{id:'mission_done',cat:'evento',bus:'music',vol:0.75,prio:9,maxDist:0,dur:0.6,freq:523,wave:'triangle',cooldown:1.0},

  // Movimiento, puertas y acciones de NPC / Jugador
  step_asphalt:{id:'step_asphalt',cat:'npc',bus:'sfx',vol:0.28,prio:2,maxDist:12,dur:0.06,freq:140,wave:'noise',cooldown:0.22},
  step_interior:{id:'step_interior',cat:'npc',bus:'sfx',vol:0.24,prio:2,maxDist:10,dur:0.05,freq:190,wave:'noise',cooldown:0.22},
  step_dirt:{id:'step_dirt',cat:'npc',bus:'sfx',vol:0.26,prio:2,maxDist:12,dur:0.06,freq:125,wave:'noise',cooldown:0.22},
  step_water:{id:'step_water',cat:'npc',bus:'sfx',vol:0.34,prio:3,maxDist:14,dur:0.12,freq:260,wave:'noise',cooldown:0.24},
  door_open:{id:'door_open',cat:'edificio',bus:'sfx',vol:0.55,prio:5,maxDist:16,dur:0.18,freq:210,wave:'triangle',cooldown:0.2},
  door_close:{id:'door_close',cat:'edificio',bus:'sfx',vol:0.55,prio:5,maxDist:16,dur:0.14,freq:140,wave:'triangle',cooldown:0.2},
  chest_open:{id:'chest_open',cat:'interaccion',bus:'sfx',vol:0.55,prio:5,maxDist:12,dur:0.22,freq:220,wave:'triangle',cooldown:0.2},
  lock_unlock:{id:'lock_unlock',cat:'interaccion',bus:'sfx',vol:0.6,prio:6,maxDist:12,dur:0.18,freq:420,wave:'square',cooldown:0.2},
  eat_bite:{id:'eat_bite',cat:'interaccion',bus:'sfx',vol:0.48,prio:4,maxDist:8,dur:0.12,freq:320,wave:'noise',cooldown:0.25},
  drink_sip:{id:'drink_sip',cat:'interaccion',bus:'sfx',vol:0.45,prio:4,maxDist:8,dur:0.15,freq:420,wave:'sine',cooldown:0.25},
  tool_hit:{id:'tool_hit',cat:'maquinaria',bus:'sfx',vol:0.7,prio:6,maxDist:28,dur:0.16,freq:480,wave:'sawtooth',cooldown:0.25},

  // Voces y conversaciones contextuales de NPC
  voice_greet:{id:'voice_greet',cat:'voz',bus:'voices',vol:0.55,prio:5,maxDist:16,dur:0.18,freq:260,wave:'triangle',cooldown:0.35},
  voice_laugh:{id:'voice_laugh',cat:'voz',bus:'voices',vol:0.6,prio:5,maxDist:18,dur:0.26,freq:340,wave:'sine',cooldown:0.5},
  voice_argue:{id:'voice_argue',cat:'voz',bus:'voices',vol:0.8,prio:8,maxDist:26,dur:0.32,freq:185,wave:'sawtooth',cooldown:0.5},
  voice_murmur:{id:'voice_murmur',cat:'voz',bus:'voices',vol:0.32,prio:2,maxDist:14,dur:0.22,freq:210,wave:'triangle',cooldown:0.8},

  // Electrodomésticos y viviendas
  app_fan:{id:'app_fan',cat:'vivienda',bus:'ambient',vol:0.32,prio:3,maxDist:12,dur:0.4,freq:110,wave:'noise',cooldown:0.35},
  app_ac:{id:'app_ac',cat:'vivienda',bus:'ambient',vol:0.36,prio:3,maxDist:14,dur:0.45,freq:90,wave:'noise',cooldown:0.4},
  app_fridge:{id:'app_fridge',cat:'vivienda',bus:'ambient',vol:0.22,prio:2,maxDist:10,dur:0.4,freq:65,wave:'sine',cooldown:0.4},
  app_tv:{id:'app_tv',cat:'vivienda',bus:'voices',vol:0.45,prio:4,maxDist:18,dur:0.35,freq:300,wave:'triangle',cooldown:0.5},
  app_washer:{id:'app_washer',cat:'vivienda',bus:'ambient',vol:0.42,prio:4,maxDist:14,dur:0.4,freq:130,wave:'noise',cooldown:0.4},
  power_cut:{id:'power_cut',cat:'evento',bus:'sfx',vol:0.82,prio:9,maxDist:40,dur:0.42,freq:95,wave:'sawtooth',cooldown:1.0},

  // Negocios
  biz_colmado:{id:'biz_colmado',cat:'negocio',bus:'ambient',vol:0.4,prio:3,maxDist:18,dur:0.35,freq:280,wave:'triangle',cooldown:0.6},
  biz_fryer:{id:'biz_fryer',cat:'negocio',bus:'ambient',vol:0.46,prio:4,maxDist:18,dur:0.4,freq:620,wave:'noise',cooldown:0.5},
  biz_workshop:{id:'biz_workshop',cat:'negocio',bus:'ambient',vol:0.58,prio:5,maxDist:26,dur:0.3,freq:240,wave:'sawtooth',cooldown:0.5},
  biz_office:{id:'biz_office',cat:'negocio',bus:'ambient',vol:0.3,prio:3,maxDist:14,dur:0.2,freq:540,wave:'square',cooldown:0.5},

  // Vehículos
  veh_start:{id:'veh_start',cat:'vehiculo',bus:'sfx',vol:0.72,prio:7,maxDist:28,dur:0.35,freq:115,wave:'sawtooth',cooldown:0.4},
  veh_stop:{id:'veh_stop',cat:'vehiculo',bus:'sfx',vol:0.5,prio:5,maxDist:22,dur:0.22,freq:80,wave:'triangle',cooldown:0.4},
  veh_horn:{id:'veh_horn',cat:'vehiculo',bus:'sfx',vol:0.8,prio:7,maxDist:42,dur:0.28,freq:390,wave:'sawtooth',cooldown:0.35},
  veh_engine_moto:{id:'veh_engine_moto',cat:'vehiculo',bus:'sfx',vol:0.52,prio:5,maxDist:34,dur:0.25,freq:165,wave:'sawtooth',cooldown:0.22},
  veh_engine_car:{id:'veh_engine_car',cat:'vehiculo',bus:'sfx',vol:0.46,prio:5,maxDist:30,dur:0.25,freq:95,wave:'triangle',cooldown:0.22},
  veh_engine_truck:{id:'veh_engine_truck',cat:'vehiculo',bus:'sfx',vol:0.62,prio:6,maxDist:44,dur:0.28,freq:58,wave:'sawtooth',cooldown:0.24},
  veh_crash:{id:'veh_crash',cat:'evento',bus:'sfx',vol:0.95,prio:10,maxDist:55,dur:0.55,freq:120,wave:'noise',cooldown:0.6},
  veh_alarm:{id:'veh_alarm',cat:'alerta',bus:'sfx',vol:0.88,prio:9,maxDist:48,dur:0.35,freq:840,wave:'square',cooldown:0.5},
  siren_police:{id:'siren_police',cat:'alerta',bus:'sfx',vol:0.9,prio:10,maxDist:65,dur:0.48,freq:720,wave:'sine',cooldown:0.6},

  // Clima, naturaleza y animales
  env_rain_light:{id:'env_rain_light',cat:'clima',bus:'ambient',vol:0.38,prio:4,maxDist:0,dur:0.6,freq:780,wave:'noise',cooldown:0.5},
  env_rain_heavy:{id:'env_rain_heavy',cat:'clima',bus:'ambient',vol:0.62,prio:6,maxDist:0,dur:0.6,freq:520,wave:'noise',cooldown:0.5},
  env_thunder:{id:'env_thunder',cat:'clima',bus:'sfx',vol:0.92,prio:9,maxDist:0,dur:0.9,freq:55,wave:'noise',cooldown:2.0},
  env_wind:{id:'env_wind',cat:'clima',bus:'ambient',vol:0.3,prio:2,maxDist:0,dur:0.6,freq:260,wave:'noise',cooldown:0.55},
  env_waves:{id:'env_waves',cat:'naturaleza',bus:'ambient',vol:0.46,prio:4,maxDist:0,dur:0.7,freq:190,wave:'noise',cooldown:0.65},
  env_birds:{id:'env_birds',cat:'naturaleza',bus:'ambient',vol:0.34,prio:3,maxDist:28,dur:0.2,freq:1450,wave:'sine',cooldown:1.2},
  env_dog:{id:'env_dog',cat:'animal',bus:'ambient',vol:0.48,prio:4,maxDist:32,dur:0.18,freq:290,wave:'sawtooth',cooldown:1.5},
  env_crickets:{id:'env_crickets',cat:'naturaleza',bus:'ambient',vol:0.26,prio:2,maxDist:0,dur:0.25,freq:3200,wave:'sine',cooldown:1.0},
  env_traffic_far:{id:'env_traffic_far',cat:'ambiente',bus:'ambient',vol:0.32,prio:2,maxDist:0,dur:0.6,freq:120,wave:'noise',cooldown:0.6},
  env_industry:{id:'env_industry',cat:'maquinaria',bus:'ambient',vol:0.44,prio:4,maxDist:0,dur:0.55,freq:75,wave:'sawtooth',cooldown:0.6},

  // Combate Live Action y armas
  melee_swing:{id:'melee_swing',cat:'combate',bus:'sfx',vol:0.42,prio:5,maxDist:12,dur:0.09,freq:260,wave:'noise',cooldown:0.12},
  melee_hit:{id:'melee_hit',cat:'combate',bus:'sfx',vol:0.78,prio:8,maxDist:20,dur:0.12,freq:110,wave:'noise',cooldown:0.1},
  melee_block:{id:'melee_block',cat:'combate',bus:'sfx',vol:0.65,prio:7,maxDist:18,dur:0.1,freq:340,wave:'triangle',cooldown:0.12},
  gun_pistol:{id:'gun_pistol',cat:'combate',bus:'sfx',vol:0.95,prio:10,maxDist:55,dur:0.18,freq:180,wave:'noise',cooldown:0.1},
  gun_rifle:{id:'gun_rifle',cat:'combate',bus:'sfx',vol:0.98,prio:10,maxDist:62,dur:0.22,freq:140,wave:'noise',cooldown:0.12},
  gun_shotgun:{id:'gun_shotgun',cat:'combate',bus:'sfx',vol:1.0,prio:10,maxDist:68,dur:0.30,freq:88,wave:'noise',cooldown:0.18},
  weapon_reload:{id:'weapon_reload',cat:'combate',bus:'sfx',vol:0.55,prio:6,maxDist:12,dur:0.14,freq:520,wave:'square',cooldown:0.18},
  weapon_empty:{id:'weapon_empty',cat:'combate',bus:'sfx',vol:0.45,prio:5,maxDist:8,dur:0.06,freq:880,wave:'square',cooldown:0.15}
};

// Perfiles acústicos por distrito
const DISTRICT_SOUNDSCAPES={
  barrio:{n:'Barrio Sur (Residencial)',layers:['env_dog','app_tv','veh_engine_moto','biz_colmado','voice_murmur']},
  ciudad:{n:'Distrito Central (Ciudad)',layers:['env_traffic_far','veh_horn','biz_office','step_asphalt','voice_murmur']},
  playa:{n:'Costa Dorada (Playa)',layers:['env_waves','env_wind','env_birds','voice_laugh']},
  puerto:{n:'Puerto Industrial',layers:['env_industry','veh_engine_truck','tool_hit','biz_workshop']},
  lomas_oeste:{n:'Lomas del Oeste (Residencial)',layers:['env_birds','env_dog','env_wind','voice_murmur','veh_engine_car']},
  valle_verde:{n:'Valle Verde (Rural y Bosque)',layers:['env_birds','env_wind','env_dog','tool_hit']},
  centro_norte:{n:'Parque Logístico Norte (Autopista)',layers:['env_traffic_far','veh_engine_truck','veh_horn','biz_workshop']},
  bahia_norte:{n:'Bahía Esmeralda (Costa Virgen)',layers:['env_waves','env_wind','env_birds','voice_laugh']},
  ensanche_sur:{n:'Ensanche Sur (Barrio en Expansión)',layers:['tool_hit','voice_murmur','veh_engine_moto','biz_colmado','env_dog']},
  parque_ind_sur:{n:'Complejo Industrial Sur',layers:['env_industry','veh_engine_truck','tool_hit','biz_workshop']}
};

// Emisoras ficticias de radio (sin música protegida; programación conectada al estado real del mundo)
const RADIO_STATIONS=[
  {id:'isla985',n:'📻 Radio Isla 98.5 FM · Noticias y Barrio',genre:'Noticias y música local',bpm:102,baseHz:220},
  {id:'caribe_hits',n:'🎶 Caribe Hits 101.3 · Ritmo Urbano',genre:'Dembow y música caribeña',bpm:118,baseHz:262},
  {id:'salsa_oro',n:'🎺 Salsa & Bachata Clásica 94.1',genre:'Clásicos del barrio',bpm:96,baseHz:196},
  {id:'cero_info',n:'🏛️ Cero Informa · Tráfico y Economía',genre:'Boletines en vivo',bpm:84,baseHz:174}
];

const _TOM='sonidos/Free Fantasy SFX Pack By TomMusic/OGG Files/';
const _RPG='sonidos/RPG Sound Pack/';

// Mapa global de librerías reales de sonido (.ogg / .wav) con variaciones aleatorias
const AUDIO_SAMPLE_MAP={
  // UI, inventario, dinero y teléfono (RPG Sound Pack)
  ui_click:[_RPG+'interface/interface1.wav',_RPG+'interface/interface2.wav'],
  ui_inv:[_RPG+'inventory/cloth.wav',_RPG+'inventory/cloth-heavy.wav'],
  ui_buy:[_RPG+'inventory/coin.wav',_RPG+'inventory/coin2.wav'],
  ui_cash:[_RPG+'inventory/coin3.wav',_RPG+'inventory/coin2.wav'],
  phone_msg:[_RPG+'interface/interface4.wav'],
  phone_urgent:[_RPG+'interface/interface6.wav'],
  phone_call:[_RPG+'interface/interface5.wav'],
  mission_done:[_RPG+'interface/interface3.wav'],
  // Pasos reales por superficie (TomMusic)
  step_asphalt:[1,2,3,4,5].map(i=>`${_TOM}SFX/Footsteps/Stone/Stone Walk ${i}.ogg`),
  step_interior:[1,2,3,4,5].map(i=>`${_TOM}SFX/Footsteps/Wood/Wood Walk ${i}.ogg`),
  step_dirt:[1,2,3,4,5].map(i=>`${_TOM}SFX/Footsteps/Dirt/Dirt Walk ${i}.ogg`),
  step_water:[1,2,3,4,5].map(i=>`${_TOM}SFX/Footsteps/Water/Water Walk ${i}.ogg`),
  // Puertas, baúles y cerraduras
  door_open:[`${_TOM}SFX/Doors Gates and Chests/Door Open 1.ogg`,`${_TOM}SFX/Doors Gates and Chests/Door Open 2.ogg`,_RPG+'world/door.wav'],
  door_close:[`${_TOM}SFX/Doors Gates and Chests/Door Close 1.ogg`,`${_TOM}SFX/Doors Gates and Chests/Door Close 2.ogg`],
  chest_open:[`${_TOM}SFX/Doors Gates and Chests/Chest Open 1.ogg`,`${_TOM}SFX/Doors Gates and Chests/Chest Open 2.ogg`],
  lock_unlock:[`${_TOM}SFX/Doors Gates and Chests/Lock Unlock.ogg`],
  // Comida, bebida, cocina y herramientas
  drink_sip:[_RPG+'inventory/bottle.wav',_RPG+'inventory/bubble.wav'],
  eat_bite:[_RPG+'inventory/wood-small.wav',_RPG+'misc/random1.wav'],
  tool_hit:[`${_TOM}SFX/Chopping and Mining/mine 1.ogg`,`${_TOM}SFX/Chopping and Mining/mine 2.ogg`,`${_TOM}SFX/Chopping and Mining/chop 1.ogg`],
  biz_fryer:[`${_TOM}SFX/Torch/Light Torch 1.ogg`],
  // Combate Live Action y armas
  melee_swing:[_RPG+'battle/swing.wav',_RPG+'battle/swing2.wav',_RPG+'battle/swing3.wav'],
  melee_hit:[`${_TOM}SFX/Attacks/Bow Attacks Hits and Blocks/Bow Impact Hit 1.ogg`,`${_TOM}SFX/Attacks/Bow Attacks Hits and Blocks/Bow Impact Hit 2.ogg`],
  melee_block:[`${_TOM}SFX/Attacks/Sword Attacks Hits and Blocks/Sword Blocked 1.ogg`,`${_TOM}SFX/Attacks/Sword Attacks Hits and Blocks/Sword Blocked 2.ogg`],
  weapon_reload:[`${_TOM}SFX/Doors Gates and Chests/Lock Unlock.ogg`,_RPG+'inventory/metal-small1.wav'],
  weapon_empty:[_RPG+'inventory/metal-small3.wav']
};

// Loops ambientales BGS reales por región/interior/hora/clima
const AUDIO_BGS_LOOPS={
  inside_day:`${_TOM}BGS Loops/Interior Day/Inside Day.ogg`,
  inside_day_rain:`${_TOM}BGS Loops/Interior Day/Inside Day Rain.ogg`,
  inside_day_storm:`${_TOM}BGS Loops/Interior Day/Inside Day Storm.ogg`,
  inside_night:`${_TOM}BGS Loops/Interior Night/Inside Night.ogg`,
  inside_night_rain:`${_TOM}BGS Loops/Interior Night/Inside Night Rain.ogg`,
  inside_night_storm:`${_TOM}BGS Loops/Interior Night/Inside Night Storm.ogg`,
  beach:`${_TOM}BGS Loops/Beach/Beach.ogg`,
  beach_rain:`${_TOM}BGS Loops/Beach/Beach Rain.ogg`,
  beach_storm:`${_TOM}BGS Loops/Beach/Beach Storm.ogg`,
  sea:`${_TOM}BGS Loops/Sea/Sea.ogg`,
  sea_rain:`${_TOM}BGS Loops/Sea/Sea Rain.ogg`,
  sea_storm:`${_TOM}BGS Loops/Sea/Sea Storm.ogg`,
  forest_day:`${_TOM}BGS Loops/Forest Day/Forest Day.ogg`,
  forest_day_rain:`${_TOM}BGS Loops/Forest Day/Forest Day Rain.ogg`,
  forest_day_storm:`${_TOM}BGS Loops/Forest Day/Forest Day Storm.ogg`,
  forest_night:`${_TOM}BGS Loops/Forest Night/Forest Night.ogg`,
  forest_night_rain:`${_TOM}BGS Loops/Forest Night/Forest Night Rain.ogg`,
  forest_night_storm:`${_TOM}BGS Loops/Forest Night/Forest Night Storm.ogg`
};

const AUDIO={
  ctx:null,
  unlocked:false,
  activeVoices:[], // [{id, prio, bus, endAt, dist}]
  lastPlayed:{},   // cooldown map
  emitters:{},     // active spatial emitters keyed by id (no leaks when changing zones!)
  currentZone:'',
  ambTimer:0,
  stepTimer:0,
  engTimer:0,
  history:[],      // bounded log for diagnostics & verification (max 40)
  MAX_VOICES:14,

  cfg(){
    if(!S.audioCfg)S.audioCfg=defaultAudioCfg();
    return S.audioCfg;
  },

  setVolume(bus,val){
    const c=this.cfg();
    if(typeof c[bus]==='number'){
      c[bus]=clamp(+(val),0,1);
      try{localStorage.setItem('islacero_audio',JSON.stringify(c))}catch(e){}
      save();
    }
    return c[bus];
  },

  loadSavedCfg(){
    try{
      const raw=localStorage.getItem('islacero_audio');
      if(raw){S.audioCfg=Object.assign(defaultAudioCfg(),JSON.parse(raw))}
    }catch(e){}
    return this.cfg();
  },

  // Inicialización segura de Web Audio API al primer gesto del usuario (silencioso si headless/Node)
  unlock(){
    if(this.unlocked)return true;
    try{
      const AC=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
      if(AC&&!this.ctx)this.ctx=new AC();
      if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();
      this.unlocked=true;
    }catch(e){}
    return this.unlocked;
  },

  // Cálculo de audio espacial: distancia, paneo estéreo, oclusión por paredes/puertas e interior/exterior
  computeSpatial(soundDef,opts){
    const o=opts||{},c=this.cfg();
    if(!soundDef.maxDist||o.x===undefined||o.z===undefined||!c.spatial){
      return{gain:1,pan:0,lowpassHz:18000,dist:0,occluded:false,reverb:!!(upFloor||inBld)};
    }
    const dx=o.x-(typeof pl!=='undefined'?pl.x:0);
    const dz=o.z-(typeof pl!=='undefined'?pl.z:0);
    const dist=Math.hypot(dx,dz);
    if(dist>soundDef.maxDist)return{gain:0,pan:0,lowpassHz:800,dist,occluded:true,reverb:false};

    // Atenuación suave por distancia
    let gain=Math.max(0,1-(dist/soundDef.maxDist));
    gain=+(gain*gain).toFixed(3);

    // Paneo estéreo (-1 izquierda .. +1 derecha)
    const pan=clamp(+(dx/Math.max(6,soundDef.maxDist*0.5)).toFixed(2),-1,1);

    // Oclusión por paredes, puertas cerradas o cabina de vehículo
    let occluded=!!o.occluded;
    let lowpassHz=18000;
    const playerInside=!!(upFloor||inBld);
    if(o.inside!==undefined&&o.inside!==playerInside){occluded=true}
    if(o.doorClosed){gain*=0.45;lowpassHz=1400;occluded=true}
    else if(occluded){gain*=0.52;lowpassHz=2200}
    if(typeof riding!=='undefined'&&riding&&riding.t==='car'&&!o.inCar){gain*=0.62;lowpassHz=Math.min(lowpassHz,2600)}

    return{gain:+gain.toFixed(3),pan,lowpassHz,dist:+dist.toFixed(1),occluded,reverb:playerInside};
  },

  // Reproducción centralizada con prioridad, límite de voces simultáneas y anti-saturación
  play(soundId,opts){
    const def=AUDIO_CATALOG[soundId];
    if(!def)return{played:false,reason:'unknown_sound'};
    const c=this.cfg(),o=opts||{};
    if(S.phone&&!S.phone.sound&&def.cat==='telefono')return{played:false,reason:'phone_muted'};
    if(def.bus==='music'&&c.muteMusic)return{played:false,reason:'music_muted'};
    if(def.bus==='ambient'&&c.muteAmbient)return{played:false,reason:'ambient_muted'};

    const nowSec=(typeof tm==='number'?tm:Date.now()/1000);
    // Cooldown anti-repetición descontrolada
    if(this.lastPlayed[soundId]&&(nowSec-this.lastPlayed[soundId])<(def.cooldown||0.1)){
      return{played:false,reason:'cooldown'};
    }

    // Limpiar voces terminadas
    this.activeVoices=this.activeVoices.filter(v=>v.endAt>nowSec);

    // Calcular espacialidad y volumen final
    const sp=this.computeSpatial(def,o);
    if(sp.gain<=0.01)return{played:false,reason:'out_of_range'};
    const busVol=c[def.bus]!==undefined?c[def.bus]:1;
    const finalVol=+(clamp(def.vol*(o.volMult||1)*sp.gain*busVol*c.master,0,1)).toFixed(3);
    if(finalVol<=0.005)return{played:false,reason:'silent'};

    // Control estricto de saturación (MAX_VOICES): si está lleno, solo entra si tiene mayor prioridad que la voz más baja
    if(this.activeVoices.length>=this.MAX_VOICES){
      let minIdx=0;
      for(let i=1;i<this.activeVoices.length;i++){
        if(this.activeVoices[i].prio<this.activeVoices[minIdx].prio)minIdx=i;
      }
      if(def.prio<=this.activeVoices[minIdx].prio){
        return{played:false,reason:'voice_limit'};
      }
      this.activeVoices.splice(minIdx,1);
    }

    this.lastPlayed[soundId]=nowSec;
    const voice={id:soundId,bus:def.bus,prio:def.prio,vol:finalVol,pan:sp.pan,occluded:sp.occluded,reverb:sp.reverb,endAt:nowSec+def.dur};
    this.activeVoices.push(voice);
    this.history.unshift({id:soundId,bus:def.bus,vol:finalVol,pan:sp.pan,occluded:sp.occluded,reverb:sp.reverb,d:S.d,t:Math.round(S.t)});
    this.history=this.history.slice(0,40);

    // Reproducción de librería real (.ogg/.wav) si existe mapeo, con fallback automático a síntesis Web Audio
    const usedSample=this.playSample(soundId,finalVol,sp,o);
    if(!usedSample)this.synthTone(def,finalVol,sp,o);
    return{played:true,voice,sample:usedSample};
  },

  _bufCache:{},
  _bufLoading:{},
  _bgsEl:null,
  _bgsKey:'',

  playSample(soundId,vol,sp,o){
    const list=AUDIO_SAMPLE_MAP[soundId];
    if(!list||!list.length)return false;
    if(typeof fetch!=='function'||!this.ctx||this.ctx.state!=='running')return false;
    const url=list[Math.floor(Math.random()*list.length)];
    const buf=this._bufCache[url];
    if(buf){
      try{
        const ctx=this.ctx,t0=ctx.currentTime;
        const src=ctx.createBufferSource();
        src.buffer=buf;
        if(o&&o.pitchMult)src.playbackRate.setValueAtTime(clamp(o.pitchMult,0.6,1.6),t0);
        const filt=ctx.createBiquadFilter();
        filt.type='lowpass';
        filt.frequency.setValueAtTime(sp.lowpassHz||16000,t0);
        const g=ctx.createGain();
        g.gain.setValueAtTime(clamp(vol*0.85,0.01,1),t0);
        let node=filt;
        src.connect(filt);
        if(ctx.createStereoPanner){
          const pan=ctx.createStereoPanner();
          pan.pan.setValueAtTime(sp.pan||0,t0);
          filt.connect(pan);node=pan;
        }
        node.connect(g);g.connect(ctx.destination);
        src.start(t0);
        return true;
      }catch(e){return false}
    }
    if(!this._bufLoading[url]){
      this._bufLoading[url]=1;
      try{
        fetch(encodeURI(url)).then(r=>r.ok?r.arrayBuffer():null).then(ab=>ab&&this.ctx?this.ctx.decodeAudioData(ab):null).then(dec=>{
          if(dec)this._bufCache[url]=dec;
        }).catch(()=>{});
      }catch(e){}
    }
    return false;
  },

  desiredBgsKey(){
    const inside=!!(typeof upFloor!=='undefined'&&upFloor)||(typeof inBld!=='undefined'&&!!inBld);
    const h=(S.t||420)/60,isNight=(h<6||h>=19);
    const storm=S.ev==='tormenta',rain=storm||(typeof RAIN==='number'&&RAIN>0.2);
    const wx=storm?'_storm':rain?'_rain':'';
    if(inside)return (isNight?'inside_night':'inside_day')+wx;
    const d=typeof distAt==='function'?distAt(pl.x,pl.z):'barrio';
    if(d==='playa'||d==='bahia_norte')return 'beach'+wx;
    if(d==='puerto'||d==='parque_ind_sur')return 'sea'+wx;
    return (isNight?'forest_night':'forest_day')+wx;
  },

  syncAmbientLoop(){
    if(typeof Audio==='undefined')return;
    const c=this.cfg();
    const key=this.desiredBgsKey();
    const targetVol=(c.muteAmbient||!this.unlocked)?0:clamp(c.ambient*c.master*0.36,0,0.65);
    if(this._bgsKey!==key){
      this._bgsKey=key;
      const url=AUDIO_BGS_LOOPS[key];
      if(!url)return;
      try{
        if(this._bgsEl){this._bgsEl.pause();this._bgsEl.src=''}
        const el=new Audio(encodeURI(url));
        el.loop=true;el.volume=targetVol;
        this._bgsEl=el;
        if(targetVol>0.01)el.play().catch(()=>{});
      }catch(e){}
    }else if(this._bgsEl){
      try{
        this._bgsEl.volume=targetVol;
        if(targetVol>0.01&&this._bgsEl.paused)this._bgsEl.play().catch(()=>{});
        else if(targetVol<=0.01&&!this._bgsEl.paused)this._bgsEl.pause();
      }catch(e){}
    }
  },

  synthTone(def,vol,sp,o){
    if(!this.ctx||this.ctx.state!=='running')return;
    try{
      const ctx=this.ctx,t0=ctx.currentTime,dur=def.dur||0.15;
      const g=ctx.createGain();
      g.gain.setValueAtTime(0.0001,t0);
      g.gain.linearRampToValueAtTime(vol*0.28,t0+0.015);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);

      const filt=ctx.createBiquadFilter();
      filt.type='lowpass';
      filt.frequency.setValueAtTime(sp.lowpassHz||12000,t0);

      let outNode=filt;
      if(ctx.createStereoPanner){
        const pan=ctx.createStereoPanner();
        pan.pan.setValueAtTime(sp.pan||0,t0);
        filt.connect(pan);outNode=pan;
      }
      outNode.connect(g);
      g.connect(ctx.destination);

      if(def.wave==='noise'){
        const len=Math.max(1,Math.floor(ctx.sampleRate*dur));
        const buf=ctx.createBuffer(1,len,ctx.sampleRate);
        const data=buf.getChannelData(0);
        let b0=0;
        for(let i=0;i<len;i++){const w=Math.random()*2-1;b0=0.92*b0+w*0.08;data[i]=b0*2.5}
        const src=ctx.createBufferSource();
        src.buffer=buf;
        filt.frequency.setValueAtTime(Math.min(sp.lowpassHz||12000,def.freq*2.2),t0);
        src.connect(filt);src.start(t0);src.stop(t0+dur);
      }else{
        const osc=ctx.createOscillator();
        osc.type=def.wave||'sine';
        const baseF=(o.pitchMult||1)*(def.freq||300);
        osc.frequency.setValueAtTime(baseF,t0);
        if(o.freqEnd)osc.frequency.exponentialRampToValueAtTime(Math.max(30,o.freqEnd),t0+dur);
        osc.connect(filt);osc.start(t0);osc.stop(t0+dur);
      }
    }catch(e){}
  },

  // ---------- Voces contextuales de NPC según personalidad y situación ----------
  playNpcVoice(npcName,mood,pos){
    const id=mood==='argue'?'voice_argue':mood==='laugh'?'voice_laugh':mood==='murmur'?'voice_murmur':'voice_greet';
    let pitch=1.0;
    if(typeof LIFE!=='undefined'&&npcName){
      const pr=LIFE.profile(npcName);
      pitch=0.78+((pr.seed%45)/100);
    }
    return this.play(id,{pitchMult:pitch,x:pos?pos.x:undefined,z:pos?pos.z:undefined});
  },

  // ---------- Eventos emergentes reutilizables ----------
  emitEvent(eventKind,opts){
    const o=opts||{};
    const map={
      accident:'veh_crash',
      alarm:'veh_alarm',
      police_chase:'siren_police',
      power_cut:'power_cut',
      thunder:'env_thunder',
      argue:'voice_argue',
      buy:'ui_buy',
      cash:'ui_cash',
      door_open:'door_open',
      door_close:'door_close',
      msg:'phone_msg',
      urgent:'phone_urgent',
      mission:'mission_done',
      truck_unload:'tool_hit'
    };
    const sid=map[eventKind]||'ui_click';
    return this.play(sid,o);
  },

  // ---------- Perfil horario (Mañana / Mediodía / Tarde / Noche / Madrugada) ----------
  timePhase(hour){
    const h=hour!==undefined?hour:(S.t/60);
    if(h>=5&&h<11)return{id:'manana',intensity:0.75,extra:'env_birds'};
    if(h>=11&&h<15)return{id:'mediodia',intensity:1.0,extra:'env_traffic_far'};
    if(h>=15&&h<19.5)return{id:'tarde',intensity:0.88,extra:'voice_murmur'};
    if(h>=19.5||h<1.5)return{id:'noche',intensity:0.55,extra:'env_crickets'};
    return{id:'madrugada',intensity:0.25,extra:'env_wind'};
  },

  // ---------- Limpieza automática de emisores al cambiar de zona (evita acumulación) ----------
  syncZoneEmitters(zoneKey){
    if(this.currentZone===zoneKey)return;
    this.currentZone=zoneKey;
    this.emitters={}; // Libera emisores de la zona anterior
  },

  // ---------- Actualización periódica conectada al mundo real (distrito, clima, casa, negocio, vehículo) ----------
  update(dt){
    const dNow=typeof distAt==='function'&&typeof pl!=='undefined'?distAt(pl.x,pl.z):'barrio';
    const zoneKey=`${dNow}:${upFloor?upFloor.id:inBld&&inBld.int?inBld.int.id:'ext'}`;
    this.syncZoneEmitters(zoneKey);

    // Pasos del jugador al caminar según superficie real (interior madera, agua, tierra o asfalto)
    if(typeof pl!=='undefined'&&pl.mv&&!riding){
      this.stepTimer-=dt;
      if(this.stepTimer<=0){
        this.stepTimer=0.38;
        const inW=typeof NPC_COH!=='undefined'&&NPC_COH.isWaterZone&&NPC_COH.isWaterZone(pl.x,pl.z);
        const stepId=(upFloor||inBld)?'step_interior':inW?'step_water':(dNow==='barrio'||dNow==='valle_verde'||dNow==='lomas_oeste')?'step_dirt':'step_asphalt';
        this.play(stepId,{volMult:0.8});
      }
    }
    this.syncAmbientLoop();

    // Audio vehicular dinámico si está conduciendo
    if(typeof riding!=='undefined'&&riding&&riding.t!=='bici'&&riding.on){
      this.engTimer-=dt;
      if(this.engTimer<=0){
        this.engTimer=0.28;
        const sid=riding.t==='moto'?'veh_engine_moto':'veh_engine_car';
        const spdMult=0.85+Math.min(1.1,Math.abs(typeof vel==='number'?vel:0)*0.08);
        this.play(sid,{pitchMult:spdMult,inCar:true});
      }
    }

    // Capas ambientales cada ~1.2s (ligero y eficiente)
    this.ambTimer-=dt;
    if(this.ambTimer>0)return;
    this.ambTimer=1.2;

    const tp=this.timePhase();
    const isInside=!!(upFloor||inBld);

    // 1. Clima real (lluvia y tormentas)
    if((typeof RAIN==='number'&&RAIN>0.25)||S.ev==='tormenta'){
      const heavy=S.ev==='tormenta'||RAIN>0.65;
      this.play(heavy?'env_rain_heavy':'env_rain_light',{occluded:isInside,volMult:isInside?0.6:1});
      if(S.ev==='tormenta'&&Math.random()<0.15)this.play('env_thunder');
    }

    // 2. Si está dentro de una vivienda propia: solo suenan electrodomésticos ENCENDIDOS y con LUZ
    if(upFloor&&typeof HOME!=='undefined'&&S.homeSys&&S.homeSys.props[upFloor.id]){
      const pr=S.homeSys.props[upFloor.id];
      if(HOME.hasPower(upFloor.id)){
        pr.placed.forEach(p=>{
          if(!p.on)return;
          const map={abanico_pedestal:'app_fan',abanico_techo:'app_fan',abanico_pared:'app_fan',aire_ac:'app_ac',nevera:'app_fridge',tv_smart:'app_tv',lavadora:'app_washer'};
          const sid=map[p.itemId];
          if(sid){
            this.emitters[p.uid]=sid;
            this.play(sid,{inside:true,volMult:0.85});
          }
        });
      }
      return;
    }

    // 3. Si está dentro de un negocio: perfil acústico según actividad del negocio
    if(inBld&&inBld.int){
      const bid=inBld.int.id;
      const bSound=/taller/.test(bid)?'biz_workshop':/comedor|cantina|oasis|cafe/.test(bid)?'biz_fryer':/banco|consorcio|ayuntamiento|academia/.test(bid)?'biz_office':'biz_colmado';
      this.emitters[bid]=bSound;
      this.play(bSound,{inside:true,volMult:0.9});
      return;
    }

    // 4. Exterior: identidad acústica del distrito + ciclo día/noche
    const sc=DISTRICT_SOUNDSCAPES[dNow]||DISTRICT_SOUNDSCAPES.barrio;
    const pick=sc.layers[Math.floor(Math.random()*sc.layers.length)];
    this.emitters['dist_'+dNow]=pick;
    this.play(pick,{volMult:tp.intensity});
    if(tp.extra&&Math.random()<0.4)this.play(tp.extra,{volMult:tp.intensity*0.8});
  },

  // ---------- Radio con noticias reales del mundo ----------
  radioBroadcast(){
    const c=this.cfg(),st=RADIO_STATIONS[c.radioStation%RADIO_STATIONS.length];
    const realNews=(S.life&&S.life.newsPortal&&S.life.newsPortal[0])?S.life.newsPortal[0].title:(S.news[0]||'Tránsito fluido en los cuatro distritos.');
    this.play('ui_click');
    return`${st.n}\n🎵 ${st.genre}\n📰 Boletín en vivo: «${realNews}»`;
  },

  // ---------- UI de Configuración y Accesibilidad de Audio ----------
  openAudioCfgDlg(){
    const c=this.cfg();
    const pct=v=>`${Math.round((v||0)*100)}%`;
    const html=`<div class="card"><h4>🔊 Mezclador de Audio · Isla Cero</h4><div class="kv">`
      +`<div class="kvi"><small>General</small><strong>${pct(c.master)}</strong></div>`
      +`<div class="kvi"><small>Ambiente</small><strong>${c.muteAmbient?'OFF':pct(c.ambient)}</strong></div>`
      +`<div class="kvi"><small>Efectos / Voces</small><strong>${pct(c.sfx)} / ${pct(c.voices)}</strong></div>`
      +`<div class="kvi"><small>Música / Radio</small><strong>${c.muteMusic?'OFF':pct(c.music)} / ${pct(c.radio)}</strong></div></div>`
      +`<div style="margin-top:5px;font-size:11.5px">🎧 Audio Espacial 3D: <b>${c.spatial?'Activado':'Desactivado'}</b> · Emisora: <b>${esc(RADIO_STATIONS[c.radioStation%RADIO_STATIONS.length].n)}</b></div></div>`;
    const cyc=v=>v>=0.95?0.25:v>=0.7?1.0:v>=0.4?0.75:0.5;
    show({n:'🔊 Configuración de Audio y Radio',phone:1,o:()=>[
      [`🔊 Volumen General (${pct(c.master)})`,()=>{this.setVolume('master',cyc(c.master));this.play('ui_click');this.openAudioCfgDlg();return ''}],
      [`🌿 Volumen Ambiente (${pct(c.ambient)})`,()=>{this.setVolume('ambient',cyc(c.ambient));this.openAudioCfgDlg();return ''}],
      [`💥 Volumen Efectos (${pct(c.sfx)})`,()=>{this.setVolume('sfx',cyc(c.sfx));this.play('ui_buy');this.openAudioCfgDlg();return ''}],
      [`🗣️ Volumen Voces (${pct(c.voices)})`,()=>{this.setVolume('voices',cyc(c.voices));this.playNpcVoice('Doña Rosa','greet');this.openAudioCfgDlg();return ''}],
      [c.muteMusic?'🎵 Activar Música':'🔇 Silenciar Música',()=>{c.muteMusic=c.muteMusic?0:1;save();this.openAudioCfgDlg();return ''}],
      [c.muteAmbient?'🌿 Activar Ambiente':'🔇 Silenciar Ambiente',()=>{c.muteAmbient=c.muteAmbient?0:1;save();this.openAudioCfgDlg();return ''}],
      [`🎧 Audio Espacial (${c.spatial?'ON':'OFF'})`,()=>{c.spatial=c.spatial?0:1;save();this.openAudioCfgDlg();return ''}],
      [`📻 Sintonizar Radio (${RADIO_STATIONS[c.radioStation%RADIO_STATIONS.length].n})`,()=>{c.radioStation=(c.radioStation+1)%RADIO_STATIONS.length;save();toast(this.radioBroadcast());this.openAudioCfgDlg();return ''}],
      ['← Volver a Ajustes',()=>{appAjustes();return ''}]
    ]},'Configura volúmenes independientes, audio espacial y emisoras de radio.',html);
  }
};
