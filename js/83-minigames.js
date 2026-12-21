// Una sesión exclusiva. Las entradas se cobran al aceptar y nunca al mostrar el resultado.
const MINIGAME_ENGINE = (() => {
  let active = null;
  const pick = list => list[Math.floor(Math.random()*list.length)];
  function shuffle(list) {
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function navigate(step) {
    const buttons=[...active.root.querySelectorAll('button:enabled')];
    const index=buttons.indexOf(document.activeElement);
    buttons[(index+step+buttons.length)%buttons.length]?.focus();
  }
  function pad(edge) {
    if(edge(1)) active.quit();
    else if(edge(0)) document.activeElement?.click();
    else if(edge(12)||edge(14)) navigate(-1);
    else if(edge(13)||edge(15)) navigate(1);
  }
  if(typeof window!=='undefined' && window.addEventListener) window.addEventListener('keydown',event=>{
    if(!active)return;
    event.stopImmediatePropagation();
    if(event.key==='Tab')return;
    event.preventDefault();
    if(event.repeat)return;
    if(event.key==='Escape')active.quit();
    else if(['Enter',' '].includes(event.key))document.activeElement?.click();
    else if(event.key.startsWith('Arrow'))navigate(/Left|Up/.test(event.key)?-1:1);
  },true);

  function start({id,title,energy=0,minutes=0,bet=0,check,enter,settle,work=false},play){
    if(active)return 'Termina la actividad actual.';
    if(!Number.isFinite(bet)||bet<0||S.m<bet)return 'Saldo insuficiente.';
    if(S.e<energy)return 'Te falta energía para empezar.';
    const problem=check?.();
    if(problem)return problem;
    const owner=S, stats=(S.minigames??={})[id]??={played:0,wins:0};
    const root=document.createElement('dialog');
    root.tabIndex=-1;
    root.className='isla-game';
    root.setAttribute('data-game',id);
    root.setAttribute('aria-label',title);
    document.body.append(root);
    root.showModal();
    const level=Math.min(5,1+Math.floor(stats.wins/3));
    let done=false,revision=0,frame=0;
    const live=()=>active===game&&owner===S&&root.open;
    function close(){
      if(active!==game)return;
      active=null;
      cancelAnimationFrame(frame);
      root.close();
      root.remove();
    }
    function draw(body,actions=[],message=''){
      if(!live())return;
      const stamp=++revision;
      cancelAnimationFrame(frame);
      const scene=game.scene||id;
      const illustrate=!done&&!['lobby','domino','wash','cups','roulette','slots','arcade','parking'].includes(id)&&!body.includes('<canvas');
      root.setAttribute('data-state',done?'finished':'playing');
      root.innerHTML=`<header><strong></strong><small><em>NIV. ${level}</em> PC$ ${S.m}</small></header>
        <section>${illustrate?MG_ART.scene(scene):''}${body}</section>
        <p aria-live="polite"></p><footer></footer>`;
      root.querySelector('strong').textContent=title;
      root.querySelector('p').textContent=message;
      const footer=root.querySelector('footer');
      for(const [label,fn,disabled,hint] of [...actions,[done?'Volver':'Abandonar',quit]]){
        const b=document.createElement('button');
        b.type='button';
        b.innerHTML=label;
        if(fn===quit&&!done){
          b.className='mg-exit';
          b.title=id==='lobby'?'Cerrar (Esc)':'Abandonar (Esc)';
          b.setAttribute('aria-label',b.title);
        }
        if(hint)b.setAttribute('aria-label',hint);
        b.disabled=!!disabled;
        b.onclick=()=>{
          if(!live()||stamp!==revision||b.disabled)return;
          const issue=!done&&fn!==quit&&check?.(true);
          if(issue)return finish(false,issue);
          fn();
        };
        footer.append(b);
      }
      if(id==='lobby')footer.classList.add('mg-grid');
      if(done||actions.length)footer.querySelector('button:enabled')?.focus({preventScroll:true});
      else root.focus({preventScroll:true});
    }
    function animate(fn){
      const stamp=revision;
      let last=performance.now();
      function loop(now){
        if(!live()){close();return}
        if(stamp!==revision||done)return;
        const dt=Math.min(.05,(now-last)/1000);
        last=now;
        if(fn(dt,now)!==false&&stamp===revision)frame=requestAnimationFrame(loop);
      }
      frame=requestAnimationFrame(loop);
    }
    function finish(win,message='',data={}){
      if(!live()||done)return;
      done=true;
      const problem=check?.(true);
      if(problem){win=false;message=problem}
      stats.played++;
      if(win)stats.wins++;
      const result=settle?.(win,data,!!problem);
      if(minutes)adv(minutes,work?'work':undefined);
      if(typeof syncCashState==='function')syncCashState();
      save();
      root.setAttribute('data-result',win?'won':'lost');
      draw((data.body||'')+`<h2>${win?'¡Lo lograste!':'Fin de la actividad'}</h2>`,[],[message,result].filter(Boolean).join(' '));
    }
    function quit(){
      if(!done&&id!=='lobby')finish(false,'Abandonaste la actividad.',{quit:true});
      close();
    }
    const game=active={id,root,draw,finish,quit,level,animate};
    game.status={id,root,quit,get board(){return game.board}};
    root.oncancel=e=>{e.preventDefault();quit()};
    closeDlg();
    S.m-=bet;
    S.e-=energy;
    enter?.();
    save();
    play(game);
    return '';
  }
  return {start,pad,shuffle,pick,get active(){return active?.status||null}};
})();
