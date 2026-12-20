// ISLA CERO — 07c: Configuración gráfica, pantalla completa y perfiles de rendimiento
// Extraído de 07-render.js para independizar los ajustes gráficos del renderizador Mode 7.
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
