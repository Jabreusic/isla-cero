// The title owns input and audio until the game takes over.
(()=>{
  const root=document.getElementById('titleScreen');
  const nav=root.querySelector('nav'),footer=root.querySelector('footer');
  const params=new URLSearchParams(location.search);
  const read=(key,fallback)=>{try{return localStorage.getItem(key)??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
  const json=key=>{try{return JSON.parse(read(key,'{}'))||{}}catch{return {}}};
  const hasSave=!!json('islacero2').intro,gfx=json('islacero_gfx');
  let busy=false,back,buttons=[],previous='',padMode=false;
  let music=read('isla_title_music','on')==='on',audio,timer,volume;
  const events=new AbortController(),options={signal:events.signal};

  // Four slow chords with a syncopated plucked melody, scheduled on the audio clock.
  function play(){
    if(!music||document.hidden||!window.AudioContext)return;
    if(audio){if(audio.state==='suspended')audio.resume().catch(()=>{});return}
    audio=new AudioContext();
    volume=audio.createGain();
    volume.gain.value=.15;
    volume.connect(audio.destination);
    let beat=0,next=audio.currentTime+.05;
    const chords=[[38,57,60,65,69],[34,53,57,62,65],[41,53,57,60,67],[36,55,59,62,64]];
    function note(midi,time,length,level){
      const osc=audio.createOscillator(),amp=audio.createGain();
      osc.frequency.value=440*2**((midi-69)/12);
      amp.gain.setValueAtTime(0,time);
      amp.gain.linearRampToValueAtTime(level,time+(length>3 ? .65 : .025));
      amp.gain.exponentialRampToValueAtTime(.0001,time+length);
      osc.connect(amp).connect(volume);
      osc.start(time);osc.stop(time+length);
    }
    function schedule(){
      next=Math.max(next,audio.currentTime);
      while(next<audio.currentTime+.6){
        const chord=chords[Math.floor(beat/8)%4],step=beat%8;
        if(!step)chord.forEach((n,i)=>note(n,next+i*.045,5,i ? .24 : .45));
        const pick=[0,2,0,4,0,0,3,1][step];
        if(pick)note(chord[pick]+12,next,1.9,.18);
        beat++;next+=.44;
      }
    }
    schedule();timer=setInterval(schedule,300);
  }
  function silence(){
    clearInterval(timer);
    if(!audio)return;
    const ctx=audio;
    volume.gain.setTargetAtTime(0,ctx.currentTime,.08);
    setTimeout(()=>ctx.close(),400);
    audio=null;
  }
  document.addEventListener('visibilitychange',()=>document.hidden?audio?.suspend():audio&&play(),options);
  root.addEventListener('pointerdown',play,options);
  function hints(){
    footer.textContent=padMode?'↕  Mover     ·     A  Elegir     ·     B  Volver':
      matchMedia('(pointer:coarse)').matches?'Toca una opción':'↑ ↓  Mover     ·     Enter  Elegir     ·     Esc  Volver';
  }
  function screen(title,rows,returnTo,description='',selected=0){
    back=returnTo;
    const panel=document.createElement('div');
    for(const [tag,value] of [['small',title],['p',description]]){
      if(value){const el=document.createElement(tag);el.textContent=value;panel.append(el)}
    }
    for(const [label,action] of rows){
      const b=document.createElement('button');
      b.textContent=label;b.disabled=!action;
      b.onpointermove=()=>{if(!b.disabled&&document.activeElement!==b)b.focus()};
      b.onclick=()=>{if(!busy){play();action()}};
      panel.append(b);
    }
    if(back){
      const b=document.createElement('button');
      b.textContent='Volver';b.onclick=back;panel.append(b);
    }
    nav.replaceChildren(panel);
    buttons=[...panel.querySelectorAll('button:enabled')];
    buttons[selected]?.focus({preventScroll:true});
    hints();
  }
  function main(){
    screen('',[
      ['Continuar partida',hasSave&&(()=>launch('continue'))],
      ['Nueva partida',modes],
      ['Multijugador',()=>screen('Multijugador',hasSave?[['Entrar a la partida',()=>launch('multi')]]:[['Nueva partida',modes]],main,
        hasSave?'Continúa tu partida para abrir el multijugador Wi-Fi / P2P.':'Crea una partida y abre Multijugador desde CERO-TEL.')],
      ['Ajustes',()=>settings()],
      ['Créditos',()=>screen('Créditos',[],main,'Isla Cero · República de Cero, 2041. Música original del menú creada con Web Audio. Portada capturada en Barrio Sur con el motor del juego.')]
    ]);
  }
  function modes(){
    screen('Nueva partida',[['Destino aleatorio','random'],['Origen personalizado','custom'],['Desde cero','from_zero']].map(
      ([name,mode])=>[name,()=>hasSave?screen(name,[['Comenzar nueva vida',()=>launch(mode)]],modes,
        'La nueva vida sustituirá tu partida guardada al comenzar.',1):launch(mode)]),main);
  }
  function settings(i=0){
    const theme=read('islacero_theme','dark');
    const qualities=['ultrabaja','baja','media','alta','ultra'];
    screen('Ajustes',[
      ['Música del menú · '+(music?'Sí':'No'),()=>{
        music=!music;write('isla_title_music',music?'on':'off');music?play():silence();settings(0)
      }],
      ['Calidad · '+(gfx.quality||'media'),()=>{
        gfx.quality=qualities[(qualities.indexOf(gfx.quality||'media')+1)%qualities.length];
        write('islacero_gfx',JSON.stringify(gfx));settings(1)
      }],
      ['Tema del juego · '+(theme==='dark'?'Oscuro':'Claro'),()=>{
        write('islacero_theme',theme==='dark'?'light':'dark');settings(2)
      }],
      ['Controles',()=>screen('Controles',[],()=>settings(3),'WASD para moverte, E para interactuar, I para la mochila y M para el teléfono. En móvil usa el joystick y los botones táctiles. Con mando usa el stick, A para elegir y B para volver.')]
    ],main,'',i);
  }
  function move(step){
    const i=buttons.indexOf(document.activeElement);
    buttons[(i+step+buttons.length)%buttons.length]?.focus();
  }
  window.addEventListener('keydown',e=>{
    if(busy){
      e.stopImmediatePropagation();
      if(document.body.classList.contains('creating')){
        if(e.key==='Escape')startScreen();
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){
          e.preventDefault();
          move(e.key==='ArrowDown'?1:-1);
        }
      }
      return;
    }
    padMode=false;hints();play();
    if(['ArrowDown','ArrowUp','Escape'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Escape')back?.();else move(e.key==='ArrowDown'?1:-1);
    }
  },{...options,capture:true});
  let polling=false;
  function poll(){
    polling=false;
    if(!window.ISLA_TITLE.pending||document.hidden)return;
    const pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
    if(!pad){previous='';padMode=false;hints();return}
    polling=true;
    requestAnimationFrame(poll);
    const down=i=>pad.buttons[i]?.pressed;
    const key=down(0)?'a':down(1)?'b':down(12)||pad.axes[1]<-.55?'up':down(13)||pad.axes[1]>.55?'down':'';
    if(key===previous)return;
    previous=key;
    if(!key)return;
    if(document.body.classList.contains('creating')){
      if(key==='b')startScreen();
      else if(key==='a')document.activeElement?.click();
      else move(key==='up'?-1:1);
      return;
    }
    if(busy)return;
    padMode=true;hints();play();
    if(key==='a')document.activeElement?.click();
    else if(key==='b')back?.();
    else move(key==='up'?-1:1);
  }
  // Classic scripts share global bindings. Fetch in parallel, execute in source order,
  // then run deferred modules after the classic dependencies are ready.
  async function loadGame(){
    const shell=document.getElementById('gameShell');
    const scripts=[...shell.content.querySelectorAll('script')];
    scripts.forEach(s=>s.remove());
    shell.replaceWith(shell.content);
    let batch=[];
    for(const source of scripts.filter(s=>!s.type).concat(scripts.filter(s=>s.type==='module'))){
      const script=document.createElement('script');
      script.async=false;
      if(source.type)script.type=source.type;
      if(!source.src||source.type==='module')await Promise.all(batch.splice(0));
      if(source.src)batch.push(new Promise((resolve,reject)=>{
        script.onload=resolve;
        script.onerror=()=>reject(new Error(source.src||'module'));
      }));
      if(source.src)script.src=source.src;else script.textContent=source.textContent;
      document.body.append(script);
    }
    await Promise.all(batch);
  }
  window.ISLA_TITLE={pending:true,enter(){
    if(!this.pending)return;
    this.pending=false;
    events.abort();silence();
    startGameLoop();
    const reveal=()=>{
      document.body.classList.remove('title-screen','creating');
      root.classList.add('leaving');
      setTimeout(()=>root.remove(),500);
    };
    if(window.ISLA_THREE&&typeof window.ISLA_THREE.bootPrimary3D==='function'){
      window.ISLA_THREE.bootPrimary3D(3500).finally(reveal);
    }else{
      reveal();
    }
  }};
  async function launch(mode){
    if(busy)return;
    busy=true;
    screen('Preparando la isla…',[],null);
    footer.textContent='';
    try{
      await loadGame();
      if(mode==='custom'){
        document.body.classList.add('creating');
        openCustomOrigin();
        const sync=()=>{
          buttons=[...document.querySelectorAll('#do button:enabled')];
          buttons[0]?.focus();
        };
        sync();
        const observer=new MutationObserver(sync);
        observer.observe(document.getElementById('do'),{childList:true});
        events.signal.addEventListener('abort',()=>observer.disconnect());
      }else if(mode==='random'||mode==='from_zero'){
        startQuickGame({mode});
      }else{
        if(mode!=='tools'&&!S.intro)throw new Error('Partida no disponible');
        window.ISLA_TITLE.enter();
        if(mode==='multi')MP_LOCAL.openApp();
      }
    }catch(error){
      console.error('Inicio de Isla Cero',error);
      document.body.classList.remove('creating');
      busy=false;
      screen('No se pudo cargar la isla',[['Reintentar',()=>location.reload()]],null);
    }
  }
  if(params.has('model-catalog')||['sandbox','pilot3d','connectivity-debug'].some(k=>params.get(k)==='1'))launch('tools');
  else {
    main();
    const resume=()=>{if(!polling)poll()};
    window.addEventListener('gamepadconnected',resume,options);
    document.addEventListener('visibilitychange',resume,options);
    resume();
  }
})();
