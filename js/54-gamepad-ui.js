// Navegación de todas las interfaces con mandos de mapeo estándar.
function gamepadNextIndex(items,current,dx,dy){
  if(!items.length)return -1;
  if(current<0)return 0;
  const a=items[current].getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;
  let best=-1,bestScore=Infinity;
  items.forEach((item,i)=>{
    if(i===current)return;
    const r=item.getBoundingClientRect(),vx=r.left+r.width/2-ax,vy=r.top+r.height/2-ay;
    const forward=vx*dx+vy*dy,side=Math.abs(vx*dy-vy*dx);
    if(forward<4)return;
    const score=forward+side*2.4;
    if(score<bestScore){best=i;bestScore=score}
  });
  return best;
}
const GAMEPAD_UI=(()=>{
  let selected=null,selectionKey='',nextMove=0,lastDirection='',lastView=null;
  const hints=$('padHints');
  const isVisible=el=>!!(el&&el.getClientRects().length&&!el.disabled&&getComputedStyle(el).visibility!=='hidden');
  const choices=()=>Array.from(document.querySelectorAll('#dlg button,#dlg [role="button"],#dlg input,#dlg select,#dlg a[href],#pie button,#invSelectedActions button')).filter(isVisible);
  const keyFor=el=>{
    if(!el)return '';
    for(const name of ['storeAction','storeItem','storeTab'])if(el.dataset&&el.dataset[name]!==undefined)return name+':'+el.dataset[name];
    return el.id||el.getAttribute('aria-label')||el.textContent?.trim().slice(0,60)||'';
  };
  function focus(el){
    if(selected&&selected.classList)selected.classList.remove('gp-selected');
    selected=el||null;
    if(!selected)return;
    selectionKey=keyFor(selected);
    selected.classList.add('gp-selected');
    selected.focus({preventScroll:true});
    selected.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
  }
  function preferred(items){
    const query=cur?cur._storeView?document.querySelector('[data-store-action], [data-store-item]'):cur.invModal?document.querySelector('#invSelectedActions button,.inv-card'):document.querySelector('#dv .storefront')?document.querySelector('#dv .store-entry > .store-inline-detail .store-actions button,#dv .store-product'):cur.phoneLauncher?document.querySelector('.app-ic'):!$('pie').hidden?document.querySelector('#pieRing button'):document.querySelector('#do button,#dv button,#dv [role="button"]'):null;
    return items.includes(query)?query:items.find(el=>el.id!=='dx'&&el.id!=='pieHub'&&!el.classList.contains('store-back'))||items[0];
  }
  function sync(){
    const items=choices();
    if(!items.length){focus(null);return items}
    if(!items.includes(selected)){
      const restored=items.find(el=>keyFor(el)===selectionKey&&selectionKey&&el.id!=='dx');
      focus(restored||preferred(items));
    }
    return items;
  }
  function back(){
    if(!cur||cur.lock&&cur.lock())return;
    if(typeof closeStoreItemCard==='function'&&closeStoreItemCard())return;
    if(cur._storeView){const button=document.querySelector('[data-store-back]');if(button){button.click();return}}
    if(cur.invModal&&document.querySelector('#invSelectedActions')){document.querySelector('.inv-card.selected')?.click();return}
    if(cur.phone){phoneBack();return}
    if(!$('pie').hidden){$('pieHub').click();return}
    closeDlg();
  }
  function cycleTab(dir){
    const selector=cur._storeView?'[data-store-tab]':cur.invModal?'.inv-tab':document.querySelector('#dv .storefront')?'#dv .store-tabs button':cur.phone?'#tabs button':'';
    if(!selector)return false;
    const tabs=Array.from(document.querySelectorAll(selector)).filter(isVisible);
    if(!tabs.length)return false;
    const active=tabs.findIndex(el=>el.classList.contains('on')||el.getAttribute('aria-selected')==='true');
    const next=tabs[(active+dir+tabs.length)%tabs.length];
    next.click();selectionKey='';selected=null;sync();return true;
  }
  function updateHints(){
    if(!hints)return;
    hints.hidden=false;
    const dMode=typeof getDriveMode==='function'?getDriveMode():'arcade';
    const inFight=typeof STREET_FIGHT_ENGINE!=='undefined'&&STREET_FIGHT_ENGINE.isActive();
    const text=cur?cur._storeView?'✚ / stick Elegir  ·  A Abrir / comprar  ·  B Volver  ·  LB/RB Sección':cur.invModal?'✚ / stick Elegir  ·  A Abrir / usar  ·  B Volver  ·  LB/RB Categoría':cur.phone?'✚ / stick Elegir  ·  A Abrir  ·  B Atrás':!$('pie').hidden?'✚ / stick Elegir  ·  A Confirmar  ·  B Volver':'✚ / stick Elegir  ·  A Confirmar  ·  B Cerrar':inFight?'Stick Desplazar/Esquivar  ·  X Puño izq  ·  Y Puño der  ·  LB Guardia  ·  B Esquivar  ·  RB Empujar':riding?(dMode==='rotary'?'Stick Girar  ·  RT Acelerar  ·  LT Frenar  ·  Y Modo aéreo  ·  B Bajar':'Stick Mover  ·  LB Drift  ·  Y Modo aéreo  ·  B Bajar'):`Stick Mover  ·  RT Correr  ·  A ${tgt?.n?String(tgt.n).slice(0,34):'Acción'}  ·  X Mochila  ·  Start Teléfono`;
    if(hints.textContent!==text)hints.textContent=text;
  }
  function update(pad,edge){
    updateHints();
    if(!cur){if(selected)focus(null);lastView=null;return}
    if(lastView!==cur){selectionKey='';selected=null;lastView=cur}
    let items=sync();
    if(edge(4)&&cycleTab(-1))return;
    if(edge(5)&&cycleTab(1))return;
    if(edge(1)){back();return}
    if(edge(0)){if(selected&&items.includes(selected))selected.click();return}
    const stickX=pad.axes[0]||0,stickY=pad.axes[1]||0;
    const dx=pad.buttons[14]?.pressed?-1:pad.buttons[15]?.pressed?1:Math.abs(stickX)>.55?Math.sign(stickX):0;
    const dy=pad.buttons[12]?.pressed?-1:pad.buttons[13]?.pressed?1:Math.abs(stickY)>.55?Math.sign(stickY):0;
    const direction=Math.abs(dx)>Math.abs(dy)?[dx,0]:dy?[0,dy]:[0,0];
    const id=direction.join(',');
    if(id==='0,0'){lastDirection='';return}
    const now=performance.now();
    if(id===lastDirection&&now<nextMove)return;
    lastDirection=id;nextMove=now+210;
    items=sync();const next=gamepadNextIndex(items,items.indexOf(selected),...direction);
    if(next>=0)focus(items[next]);
  }
  function disconnect(){if(hints)hints.hidden=true;if(selected)focus(null);lastView=null;lastDirection=''}
  return{update,disconnect};
})();
