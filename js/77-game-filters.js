// ISLA CERO — 77: Filtros visuales de juego (calor, frío, mojado, normal, caribe, nocturno)
(function(){
  const MODES=['auto','normal','calor','frio','mojado','caribe','nocturno','off'];
  const LABELS={
    auto:'🌦️ Automático (Clima real)',
    normal:'⚪ Normal',
    calor:'☀️ Calor (Sol caribeño)',
    frio:'❄️ Frío (Fresco / A/C)',
    mojado:'🌧️ Mojado (Lluvia / Húmedo)',
    caribe:'🌴 Caribe (Vibrante)',
    nocturno:'🌙 Nocturno (Neón)',
    off:'🚫 Desactivado'
  };
  const SHORT_LABELS={
    normal:'Normal',
    calor:'Calor',
    frio:'Frío',
    mojado:'Mojado',
    caribe:'Caribe',
    nocturno:'Nocturno',
    off:'Desactivado'
  };

  function clamp01(v){return v<0?0:v>1?1:v}
  function round2(v){return Math.round(v*100)/100}

  function buildCanvasFilter(key,intensity,skipCanvasFilter){
    const k=round2(clamp01(intensity));
    if(skipCanvasFilter||k<=0.01||key==='normal'||key==='off')return 'none';
    if(key==='calor'){
      return `saturate(${round2(1+0.16*k)}) sepia(${round2(0.14*k)}) contrast(${round2(1+0.04*k)}) brightness(${round2(1+0.03*k)})`;
    }
    if(key==='frio'){
      return `saturate(${round2(1-0.14*k)}) hue-rotate(${round2(-9*k)}deg) brightness(${round2(1+0.02*k)}) contrast(${round2(1+0.04*k)})`;
    }
    if(key==='mojado'){
      return `saturate(${round2(1-0.18*k)}) contrast(${round2(1+0.08*k)}) brightness(${round2(1-0.06*k)}) hue-rotate(${round2(-5*k)}deg)`;
    }
    if(key==='caribe'){
      return `saturate(${round2(1+0.22*k)}) contrast(${round2(1+0.05*k)}) sepia(${round2(0.06*k)})`;
    }
    if(key==='nocturno'){
      return `contrast(${round2(1+0.09*k)}) saturate(${round2(1+0.08*k)}) brightness(${round2(1-0.05*k)}) hue-rotate(${round2(-6*k)}deg)`;
    }
    return 'none';
  }

  function resolveState(input){
    const rawMode=input&&typeof input.mode==='string'?input.mode:'auto';
    const mode=MODES.includes(rawMode)?rawMode:'auto';
    const ultraLow=!!(input&&input.ultraLow);
    const lowFx=!!(input&&input.lowFx);

    if(mode==='off'){
      return{mode,key:'off',intensity:0,canvasFilter:'none',overlayOpacity:0};
    }

    if(mode!=='auto'){
      const intensity=mode==='normal'?0:1;
      const skipCanvas=mode==='normal';
      return{
        mode,
        key:mode,
        intensity,
        canvasFilter:buildCanvasFilter(mode,intensity,skipCanvas),
        overlayOpacity:intensity
      };
    }

    // En modo automático con perfil ultrabaja, priorizamos FPS máximos.
    if(ultraLow){
      return{mode,key:'normal',intensity:0,canvasFilter:'none',overlayOpacity:0};
    }

    const temp=Number.isFinite(input&&input.temp)?input.temp:28;
    const comfort=(input&&input.comfort)||'normal';
    const rain=clamp01(Number(input&&input.rain)||0);
    const storm=!!(input&&input.storm);
    const blackout=!!(input&&input.blackout);
    const hour=Number.isFinite(input&&input.hour)?input.hour:12;
    const insideRoom=!!(input&&input.insideRoom);
    const hasUmbrella=!!(input&&input.hasUmbrella);

    let key='normal';
    let intensity=0;

    if(!insideRoom&&(storm||rain>0.22)){
      key='mojado';
      const baseRain=storm?Math.max(0.7,rain):rain;
      intensity=clamp01((baseRain-0.15)/0.75)*(hasUmbrella?0.62:1);
    }else if(comfort==='frio'||temp<=21){
      key='frio';
      if(insideRoom){
        intensity=0.52;
      }else{
        intensity=clamp01(0.48+(21-temp)*0.12);
      }
    }else if(comfort==='calor'||temp>=32){
      key='calor';
      const rawHeat=clamp01((temp-31.5)/4.5);
      intensity=insideRoom?rawHeat*0.45:Math.max(0.38,rawHeat);
    }else if(blackout||(!insideRoom&&(hour>=20.5||hour<5.2))){
      key='nocturno';
      intensity=blackout?0.78:0.48;
    }

    // Cuantizar a pasos de 0.1 para evitar reescrituras CSS innecesarias.
    intensity=Math.round(clamp01(intensity)*10)/10;
    const skipCanvas=lowFx;
    return{
      mode,
      key,
      intensity,
      canvasFilter:buildCanvasFilter(key,intensity,skipCanvas),
      overlayOpacity:intensity
    };
  }

  let _lastSignature='';
  let _lastResolved={mode:'auto',key:'normal',intensity:0,canvasFilter:'none',overlayOpacity:0};

  function ensureOverlay(){
    if(typeof document==='undefined'||!document.body)return null;
    let el=document.getElementById('gameFilterOverlay');
    if(!el){
      el=document.createElement('div');
      el.id='gameFilterOverlay';
      el.setAttribute('aria-hidden','true');
      document.body.appendChild(el);
    }
    return el;
  }

  function currentEnvInput(){
    const cfg=typeof getGfxCfg==='function'?getGfxCfg():{visualFilter:'auto'};
    const perf=typeof getPerfProfile==='function'?getPerfProfile(cfg):{lowFx:!!cfg.lowFx,ultraLow:cfg.quality==='ultrabaja'};
    const hasS=typeof S!=='undefined'&&S;
    const env=hasS&&S.env?S.env:{temp:28,comfort:'normal'};
    const rainVal=typeof RAIN==='number'?RAIN:0;
    const inside=!!((typeof inBld!=='undefined'&&inBld)||(typeof upFloor!=='undefined'&&upFloor));
    const umbrella=!!(hasS&&Array.isArray(S.inv)&&S.inv.includes('paraguas'));
    return{
      mode:cfg.visualFilter||'auto',
      temp:env.temp,
      comfort:env.comfort,
      rain:rainVal,
      storm:!!(hasS&&S.ev==='tormenta'),
      blackout:!!(typeof BLK!=='undefined'&&BLK),
      hour:hasS&&Number.isFinite(S.t)?S.t/60:12,
      insideRoom:inside,
      hasUmbrella:umbrella,
      lowFx:!!perf.lowFx,
      ultraLow:!!perf.ultraLow
    };
  }

  function sync(force){
    const next=resolveState(currentEnvInput());
    _lastResolved=next;
    const sig=`${next.key}|${next.intensity}|${next.canvasFilter}`;
    if(!force&&sig===_lastSignature)return next;
    _lastSignature=sig;

    if(typeof document==='undefined')return next;
    const overlay=ensureOverlay();
    if(overlay){
      overlay.dataset.filter=next.key;
      overlay.style.setProperty('--filter-intensity',String(next.overlayOpacity));
    }
    const cv2d=document.getElementById('cv');
    if(cv2d&&cv2d.style.filter!==next.canvasFilter){
      cv2d.style.filter=next.canvasFilter==='none'?'':next.canvasFilter;
    }
    const cv3d=document.getElementById('pilot3dCanvas');
    if(cv3d&&cv3d.style.filter!==next.canvasFilter){
      cv3d.style.filter=next.canvasFilter==='none'?'':next.canvasFilter;
    }
    return next;
  }

  function getActive(){return _lastResolved}

  const api={MODES,LABELS,SHORT_LABELS,resolveState,buildCanvasFilter,sync,getActive};
  if(typeof window!=='undefined')window.GAME_FILTERS=api;
  if(typeof globalThis!=='undefined')globalThis.GAME_FILTERS=api;
})();
