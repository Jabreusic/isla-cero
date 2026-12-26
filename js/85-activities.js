const ACTIVITIES=(()=>{
  const {start,pick,shuffle}=MINIGAME_ENGINE;
  function meter(g,label,action,then,width=22,center=50){
    let phase=0,value=0;
    width-=g.level;
    g.draw(label+`<div class="mg-meter"><i style="left:${center-width/2}%;width:${width}%"></i><b></b></div>`,
      [[action,()=>then(Math.abs(value-center)<=width/2,value)]],'Pulsa en la zona verde.');
    const mark=g.root.querySelector('.mg-meter b');
    const subject=g.root.querySelector('.mg-moving');
    g.animate(dt=>{
      phase+=dt*(.7+g.level*.075);
      value=100*(1-Math.abs(phase%2-1));
      mark.style.left=value+'%';
      if(subject)subject.setAttribute('transform','translate('+((value-center)*2.2)+' 0)');
    });
  }
  function wash(st,car,claim){
    const zones=['Capó','Techo','Maletero','Frente','Puertas','Defensa'];
    const steps=['Mojar','Enjabonar','Enjuagar','Secar'];
    let phase=0,spots=[],errors=0;
    const began=performance.now();
    return start({id:'wash',title:'Lavadero de la esquina',energy:12,minutes:25,work:true,
      check:running=>S.t<420||S.t>=1140?'Cerró el lavadero.':S.grid?.watCut?'Se fue el agua.':
        !running&&(st.queue[0]!==car||st.water<15||st.soap<12)?'Faltan materiales o el vehículo ya salió.':'',
      enter(){st.queue.shift();st.water-=15;st.soap-=12},
      settle(win){
        if(!win||!claim(car.id))return 'Sin entrega ni pago.';
        const seconds=(performance.now()-began)/1000;
        const tip=Math.max(0,4-errors-Math.floor(seconds/18));
        st.washedToday=(st.washedToday||0)+1;
        st.ownerCash=(st.ownerCash||0)+4;
        S.m+=car.pay+tip;
        return `${Math.ceil(seconds)} s · ${errors} errores · PC$ ${car.pay} + ${tip} de propina.`;
      }
    },g=>{
      const dirty=shuffle([0,1,2,3,4,5]).slice(0,Math.min(6,3+g.level));
      function draw(){
        if(!spots.length)spots=dirty.slice();
        const icon=['🟤','💧','🫧','💦'][phase];
        g.draw(`<div class="mg-steps">${steps.map((label,i)=>'<div class="'+(phase===i?'now':i<phase?'past':'')+'">'+(phase>i?'✓ ':i+1+' ')+label+'</div>').join('')}</div>
          <div class="mg-car" data-phase="${phase}">${MG_ART.car()}${zones.map((_,i)=>'<span>'+(spots.includes(i)?icon:'✨')+'</span>').join('')}</div>`,
          zones.map((name,i)=>[name,()=>{
            if(!spots.includes(i))errors++;
            else spots=spots.filter(n=>n!==i);
            if(!spots.length&&++phase===4)return g.finish(true,'¡Quedó nítido!');
            draw();
          }]),car.vehicle+' · '+steps[phase]+' · '+spots.length+' pendientes · '+errors+' errores');
        const buttons=g.root.querySelectorAll('footer button');
        g.root.querySelectorAll('.mg-car span').forEach((zone,i)=>{
          zone.title=zones[i];
          zone.classList.toggle('dirty',spots.includes(i));
          buttons[i].setAttribute('aria-label',zones[i]+(spots.includes(i)?', pendiente':', lista'));
          buttons[i].onfocus=()=>zone.classList.add('pointed');
          buttons[i].onblur=()=>zone.classList.remove('pointed');
          zone.onclick=()=>buttons[i].click();
        });
      }
      draw();
    });
  }

  function questions(g,steps){
    let index=0,errors=0;
    function draw(){
      const [prompt,answer,...other]=steps[index];
      g.draw('<h3>'+prompt+'</h3>',shuffle([answer,...other]).map(option=>[option,()=>{
        if(option===answer)index++;
        else if(++errors>=Math.max(1,3-Math.floor(g.level/2)))return g.finish(false,'Demasiados errores.');
        if(index===steps.length)return g.finish(true,'Tarea completada.');
        draw();
      }]),`Paso ${index+1} de ${steps.length} · Errores ${errors}`);
    }
    draw();
  }
  function repair(g,phone=false){
    const cases=phone?[
      ['No carga por cable','Puerto','Pines doblados','Pinza','Conectar cable'],
      ['Imagen con rayas','Pantalla','Panel roto','Ventosa','Probar imagen'],
      ['No suenan llamadas','Altavoz','Membrana rota','Espátula','Reproducir tono']
    ]:[
      ['No arranca y las luces apenas brillan','Batería','Voltaje bajo','Multímetro','Probar arranque'],
      ['El carro se inclina al rodar','Neumático','Presión baja','Manómetro','Revisar presión'],
      ['Sube la temperatura al conducir','Radiador','Fuga visible','Probador de presión','Comprobar temperatura']
    ];
    const fault=pick(cases),seen=new Set();
    function inspect(){
      g.draw('<h3>'+fault[0]+'</h3>',cases.map(c=>[c[1],()=>{
        seen.add(c);
        if(c!==fault)return inspect();
        questions(g,[3,1,4].map((column,i)=>[[fault[2]+' · ¿Con qué lo verificas?',phone?'¿Qué módulo instalas?':'¿Qué componente reparas?','Prueba de entrega'][i],
          fault[column],...cases.filter(x=>x!==fault).map(x=>x[column])]));
      },seen.has(c)]),seen.size?'Sin avería en esa pieza. Sigue revisando.':'Inspecciona los componentes.');
    }
    inspect();
  }

  function shift(cfg){
    const title=cfg.title,mechanic=/Taller/i.test(title);
    return start({id:mechanic?'mechanic':'job-'+title,title,work:true,enter:cfg.onStart,
      settle(win){
        if(!win){cfg.onCancel?.();adv(10,'work');S.e=Math.max(0,S.e-2);return 'Turno sin pago.'}
        adv(cfg.gameMinutes,'work');
        return cfg.onComplete?.();
      }
    },g=>{
      g.scene=mechanic?'mechanic':/Técnico|Sistemas/.test(title)?'electric':/Banco|Bancario|Casino|mostrador/i.test(title)?'colmado':'warehouse';
      if(mechanic)return repair(g);
      if(/Técnico|Sistemas/.test(title))return circuit(g);
      if(/Estibador/.test(title))return warehouse(g);
      if(/Banco|Bancario|Casino|mostrador/i.test(title))return store(g);
      const tasks=/Hotel|Concierge/.test(title)?[['Reserva confirmada','Dar llave','Anular'],['Salida','Recoger llave','Dar llave']]:
        /Socorrista/.test(title)?[['Oleaje alto','Bandera roja','Bandera verde'],['Bañista en apuros','Lanzar flotador','Retirar boya']]:
        /Camillero|Paramédico/.test(title)?[['Traslado solicitado','Preparar camilla','Archivar'],['Admisión','Registrar paciente','Dar salida']]:
        [['Solicitud sin firma','Devolver','Sellar'],['Expediente completo','Registrar','Rechazar']];
      questions(g,shuffle(tasks));
    });
  }
  function warehouse(g){
    questions(g,shuffle([['Leche fría','Nevera','Estante','Caja fuerte'],['Harina','Estante','Nevera','Caja fuerte'],['Recaudación','Caja fuerte','Nevera','Estante']])
      .concat([['Pedido · 2 lotes de 3 cajas','6 cajas','5 cajas','8 cajas']]));
  }
  function circuit(g){
    const bits=Array.from({length:4},()=>pick([0,1]));
    bits[0]=0;
    function draw(){
      g.draw('<h2>⚡ '+bits.map(b=>b?'━':'┃').join(' ')+' 💡</h2>',bits.map((b,i)=>['Girar '+(i+1),()=>{
        bits[i]^=1;
        if(bits.every(Boolean))g.finish(true,'Circuito cerrado.');
        else draw();
      }]),'Conecta la fuente con la lámpara en línea recta.');
    }
    draw();
  }
  function store(g){
    const kg=pick([2,3,4]),price=pick([7,9,12]),total=kg*price;
    const ask=(q,n)=>[q,String(n),String(n+1),String(n-2)];
    questions(g,[ask('Pedido de '+kg+' kg · ¿Cuántas bolsas de medio kilo?',kg*2),
      ask(kg+' kg a PC$ '+price+' · ¿Cuánto cobras?',total),ask('Pagó con PC$ 50 · ¿Cuánto devuelves?',50-total)]);
  }
  function cook(g){
    const who=pick(['Ana','Luis','Lola']),order=pick(['Repollo','Tomate','Cebolla']);
    meter(g,'Chimi de '+who+' con '+order,'Retirar del fuego',ok=>{
      if(!ok)return g.finish(false,'La carne quedó fuera de punto.');
      questions(g,[['Agrega el ingrediente pedido',order,...['Repollo','Tomate','Cebolla'].filter(x=>x!==order)],
        ['¿Quién hizo el pedido?',who,...['Ana','Luis','Lola'].filter(x=>x!==who)]]);
    },34);
  }
  function business(b){
    return start({id:b.type,title:b.type==='chimi'?'Chimi al momento':'Caja del colmado',energy:5,minutes:15,work:true,
      check:running=>!running&&!b.stock?'Agotado. Repón mercancía.':!hasPower('mybiz','barrio')?'Local sin luz.':'',
      enter(){b.stock--},
      settle(win){if(win){b.cash=(b.cash||0)+8;return '+PC$ 8 en caja.'}return 'Pedido perdido.'}
    },b.type==='chimi'?cook:store);
  }

  function roulette(bet){
    const wheel=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
    const color=n=>!n?'green':wheel.indexOf(n)%2?'red':'black';
    return start({id:'roulette',title:'Ruleta · PC$ '+bet,bet,energy:1,minutes:3,
      settle(win,{gain=0}){S.m+=gain}
    },g=>{
      function spin(label,mult,match){
        const n=pick(wheel),gain=match(n)?bet*mult:0;
        const angle=(wheel.indexOf(n)+.5)*360/37;
        g.draw('<div>▼</div><div class="mg-wheel" style="--angle:-'+angle+'deg">'+MG_ART.wheel()+'</div>',[],label+' · Girando…');
        let time=0;
        g.animate(dt=>{
          if((time+=dt)>1.5)g.finish(gain>0,label+' · Cobras PC$ '+gain,
            {gain,body:'<h2 class="mg-number '+color(n)+'">'+n+'</h2>'});
        });
      }
      const choices=[
        ['Rojo',2,n=>color(n)==='red'],['Negro',2,n=>color(n)==='black'],
        ['Par',2,n=>n>0&&n%2===0],['Impar',2,n=>n%2===1],
        ...[0,1,2].map(i=>[(i*12+1)+'–'+(i*12+12),3,n=>Math.ceil(n/12)===i+1])
      ];
      const options=choices.map(([label,mult,match])=>[label+' ×'+mult,()=>spin(label,mult,match)]);
      for(let i=0;i<=36;i++){
        options.push([String(i),()=>spin('Pleno '+i,36,n=>n===i)]);
      }
      g.draw('<div class="mg-felt">Un número paga ×36 · El cero solo gana a pleno</div>',options,'Elige dónde colocar la ficha.');
      const footer=g.root.querySelector('footer');
      footer.classList.add('mg-bets');
      g.root.querySelectorAll('footer button').forEach((b,i)=>{
        if(i>=choices.length&&i<options.length)b.className=color(i-choices.length);
      });
    });
  }

  function cups(bet){
    return start({id:'cups',title:'Tres vasitos',energy:2,minutes:5,bet,
      settle(win,data){
        if(data.quit)return;
        if(win){S.m+=bet*2.5;H('c',2)}
        return 'La bolita quedó en el vaso '+(data.ball+1)+'.';
      }
    },g=>{
      const slots=[0,1,2],ball=pick(slots);
      let a=0,b=1,elapsed=-1.4,round=0;
      const speed=.74-g.level*.07;
      const cups='<div class="mg-cups">'+('<i>'+MG_ART.cup()+'</i>').repeat(3)+'</div>';
      function paint(t){
        g.root.querySelectorAll('.mg-cups i').forEach((node,i)=>{
          const source=slots[i],dest=source===a?b:source===b?a:source;
          const y=source===dest?0:Math.sin(Math.PI*t)*(source===a?-24:24);
          node.style.transform='translate('+100*(source+(dest-source)*t)+'%,'+y+'px)';
          node.classList.toggle('lifted',elapsed<-.45&&i===ball);
        });
      }
      g.draw(cups,[],'Sigue la bolita hasta que se detengan.');
      g.animate(dt=>{
        elapsed+=dt;
        if(elapsed>=speed){
          const i=slots.indexOf(a),j=slots.indexOf(b);
          [slots[i],slots[j]]=[b,a];
          elapsed=0;
          if(++round>=4+g.level){
            g.draw(cups,[0,1,2].map(n=>['Vaso '+(n+1),()=>g.finish(n===slots[ball],'',{ball:slots[ball]})]),'¿Dónde quedó?');
            paint(0);return false;
          }
          a=pick(slots);b=pick(slots.filter(x=>x!==a));
        }
        paint(Math.max(0,elapsed/speed));
      });
    });
  }

  function fish(st){
    if(st.fishDay!==S.d)Object.assign(st,{fishDay:S.d,buyer:30});
    return start({id:'fish',title:'Pesca de costa',energy:6,minutes:20,
      check:()=>st.buyer<10?'El comerciante ya compró suficiente hoy.':'',
      settle(win,{price}){if(win){st.buyer-=price;st.stockFish++;S.m+=price;return 'Venta al puesto +PC$ '+price}}
    },g=>meter(g,'🎣 Apunta al cardumen','Lanzar',ok=>{
      if(!ok)return g.finish(false,'Lanzaste fuera del banco.');
      const [species,price]=pick([['Sardina',5],['Jurel',7],['Pargo',10]]);
      let tension=50,progress=0,elapsed=0;
      g.draw('🐟 '+species+'<div class="mg-meter"><i style="left:25%;width:50%"></i><b></b></div><output></output>',
        [['Recoger sedal',()=>{tension+=17}]],'Mantén la tensión en verde durante 5 segundos. Deja de pulsar para aflojar.');
      const mark=g.root.querySelector('.mg-meter b'),out=g.root.querySelector('output');
      g.animate(dt=>{
        elapsed+=dt;
        tension-=dt*(18+g.level*3+Math.sin(elapsed*4)*10);
        if(tension>=25&&tension<=75)progress+=dt;
        mark.style.left=tension+'%';
        out.textContent=Math.floor(progress*20)+' %';
        if(tension<=0||tension>=100)return g.finish(false,'Se escapó el pez.');
        if(progress>=5)g.draw('¡Picaste un '+species+'!',[['Vender por PC$ '+price,()=>g.finish(true,species,{price})]]);
      });
    },34));
  }

  function sport(g,mode){
    const soccer=mode==='penalty',triple=mode==='triple';
    let shots=0,hits=0;
    const rival=Math.min(4,1+Math.floor(g.level/2)+pick([0,1]));
    function shoot(){
      meter(g,(soccer?'⚽':'🏀')+' Tiro '+(shots+1)+'/5 · Aciertos '+hits+' · Bolo '+rival,
        soccer?'Patear':'Tirar',ok=>{
          if(ok)hits++;
          if(++shots===5)return g.finish(hits>rival,'Tú '+hits+' · Bolo '+rival);
          shoot();
        },triple?16:30,pick([24,45,68]));
    }
    if(soccer)meter(g,'Recibe el pase','Controlar balón',ok=>ok?shoot():g.finish(false,'Perdiste el control.'));
    else shoot();
  }

  function pool(g){
    const pockets=[[10,10],[230,10],[450,10],[10,220],[230,220],[450,220]];
    const cue={x:110,y:115,color:'ivory'},balls=[cue,{x:305,y:105,color:'#ffb634'},{x:320,y:125,color:'#ff6450'},{x:330,y:89,color:'#ef92bf'}];
    let angle=0,power=215,moving=false,cpu=false,hits=[0,0],sunk=false,foul=false,skill=.23;
    let playerShots=0;
    function shoot(){
      if(moving)return;
      if(!cpu)playerShots++;
      moving=true;sunk=foul=false;
      cue.vx=Math.cos(angle)*power;cue.vy=Math.sin(angle)*power;
    }
    function turn(){
      if(balls.length===1||playerShots>=12&&!cpu)return g.finish(hits[0]>hits[1],'Bolas · '+hits.join(' / '));
      g.draw('<canvas width="460" height="230"></canvas><output></output>',cpu?[]:[
        ['↶ 8°',()=>angle-=.14],['− 1°',()=>angle-=.01745],['+ 1°',()=>angle+=.01745],['↷ 8°',()=>angle+=.14],
        ['Potencia',()=>power=power>=395?155:power+60],['Tirar',shoot]
      ],'Tú '+hits[0]+' · Mery '+hits[1]+' · Tiros '+playerShots+'/12 · Toca el paño para apuntar. Emboca las de color.');
      const table=g.root.querySelector('canvas'),ctx=table.getContext('2d'),out=g.root.querySelector('output');
      table.width=920;table.height=460;ctx.scale(2,2);
      const felt=ctx.createRadialGradient(230,115,10,230,115,245);
      felt.addColorStop(0,'#1ba786');felt.addColorStop(1,'#04514b');
      table.onpointerdown=e=>{
        if(cpu||moving)return;
        const bounds=table.getBoundingClientRect();
        angle=Math.atan2((e.clientY-bounds.top)*230/bounds.height-cue.y,(e.clientX-bounds.left)*460/bounds.width-cue.x);
      };
      if(cpu){
        const target=balls[1];
        angle=Math.atan2(target.y-cue.y,target.x-cue.x)+(Math.random()-.5)*skill;
        power=335;
      }
      let wait=0;
      function circle(x,y,r,c){
        ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
      g.animate(dt=>{
        if(cpu&&!moving&&(wait+=dt)>.95)shoot();
        ctx.fillStyle=felt;ctx.fillRect(0,0,460,230);
        ctx.strokeStyle='#ecfffb55';ctx.beginPath();ctx.moveTo(110,0);ctx.lineTo(110,230);ctx.stroke();
        pockets.forEach(([x,y])=>{circle(x,y,17,'#be884b');circle(x,y,14,'#081b25')});
        if(!moving){
          for(let i=12;i<300;i+=9)circle(cue.x+Math.cos(angle)*i,cue.y+Math.sin(angle)*i,1,'white');
          out.textContent=cpu?'Mery apunta…':'Potencia '+power;
        }else{
          out.textContent='En movimiento';
          for(let step=0;step<5;step++){
            for(const b of balls){
              if(b.out)continue;
              for(const k of ['x','y']){
                const v='v'+k,max=k==='x'?451:221;
                b[v]=(b[v]||0)*Math.exp(-.23*dt);
                b[k]+=b[v]*dt/5;
                if(b[k]<9||b[k]>max){b[k]=Math.max(9,Math.min(max,b[k]));b[v]*=-.88}
              }
              if(pockets.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<15)){
                b.out=true;b.vx=b.vy=0;
                if(b===cue)foul=true;else{sunk=true;hits[+cpu]++}
              }
            }
            for(let i=0;i<balls.length;i++)for(const b of balls.slice(i+1)){
              const a=balls[i],d=Math.hypot(b.x-a.x,b.y-a.y);
              if(!d||d>=18||a.out||b.out)continue;
              const x=(b.x-a.x)/d,y=(b.y-a.y)/d,v=(a.vx-b.vx)*x+(a.vy-b.vy)*y;
              if(v>0){a.vx-=x*v;a.vy-=y*v;b.vx+=x*v;b.vy+=y*v}
            }
          }
          if(balls.every(b=>Math.hypot(b.vx,b.vy)<4)){
            for(let i=balls.length-1;i>0;i--)if(balls[i].out)balls.splice(i,1);
            if(foul){
              Object.assign(cue,{out:false,x:80,y:115});
              while(balls.slice(1).some(b=>Math.hypot(cue.x-b.x,cue.y-b.y)<19))cue.y+=20;
            }
            if(!sunk||foul)cpu=!cpu;
            moving=false;angle=0;power=215;turn();return false;
          }
        }
        balls.forEach(b=>{
          if(b.out)return;
          circle(b.x+2,b.y+3,10,'#001c2866');
          const shine=ctx.createRadialGradient(b.x-3,b.y-4,0,b.x,b.y,10);
          shine.addColorStop(0,'#fff');shine.addColorStop(.4,b.color);shine.addColorStop(.75,b.color);shine.addColorStop(1,'#192334');
          circle(b.x,b.y,9,shine);
        });
      });
    }
    g.draw('Elige el nivel de Mery',[['Amistoso',turn],['Experta',()=>{skill=.045;turn()}]]);
  }

  function rhythm(g,rap=false){
    let count=0,elapsed=0,beats=0,last=-1;
    const period=.84-.055*g.level;
    const audio=window.AudioContext?new AudioContext():null;
    g.root.addEventListener('close',()=>audio?.close(),{once:true});
    g.draw('<h2>♫</h2><output></output>',[['Marcar pulso',()=>{
      const beat=Math.round(elapsed/period);
      if(beat>0&&beat!==last&&Math.abs(elapsed-beat*period)<.19){count++;last=beat}
    }]],'Pulsa al destello · 4 de 7 para avanzar');
    const note=g.root.querySelector('h2'),score=g.root.querySelector('output');
    g.animate(dt=>{
      elapsed+=dt;
      note.style.color=elapsed%period<.19?'#ffda92':'#427083';
      score.textContent='Pulsos '+count+' · '+beats+'/7';
      if(elapsed>=period*(beats+1)){
        beats++;
        if(audio){
          const tone=audio.createOscillator(),gain=audio.createGain();
          tone.frequency.value=beats%2?330:440;
          gain.gain.value=.055;tone.connect(gain).connect(audio.destination);tone.start();tone.stop(audio.currentTime+.09);
        }
      }
      if(elapsed>period*7+.23){
        if(rap&&count>=4)questions(g,[['La noche es mía, suena la…','melodía','esquina','calle'],['De la costa al callejón, canta el…','corazón','barrio','puente'],['¿Qué sonaba en el primer verso?','Melodía','Corazón','Bocina']]);
        else g.finish(count>=4,count+' pulsos.');
      }
    });
  }
  function boxing(g){
    let stamina=4,round=0;
    function next(){
      const hook=pick([true,false]);
      let time=0;
      function defend(block){
        if(hook===block||stamina<=0)return g.finish(false,'Entró el golpe.');
        stamina+=block?-1:1;
        if(++round===5)g.finish(true,'Sobreviviste al asalto.');
        else next();
      }
      g.draw('<h2>'+ (hook?'Gancho':'Directo')+'</h2>',[['Bloquear',()=>defend(true)],['Esquivar',()=>defend(false)]],
        'Bloquea directos y esquiva ganchos · Resistencia '+stamina);
      g.animate(dt=>{if((time+=dt)>2.5-g.level*.2)g.finish(false,'Te faltó reflejo.')});
    }
    next();
  }
  function parking(g){
    let x=0,y=0;
    const walls=[2,6,8,12,16,18];
    function draw(){
      g.draw('<div class="mg-parking">'+Array.from({length:25},(_,i)=>'<div>'+(i===5*y+x?'🚕':walls.includes(i)?'🚙':i===24?'🅿️':'')+'</div>').join('')+'</div>',
        [['←',-1,0],['↑',0,-1],['↓',0,1],['→',1,0]].map(([label,a,b])=>[label,()=>{
          x+=a;y+=b;
          if(walls.includes(5*y+x))return g.finish(false,'Choque.');
          if(5*y+x===24)return g.finish(true,'Estacionado.');
          draw();
        },x+a<0||x+a>4||y+b<0||y+b>4]),'Llega al parqueo sin chocar.');
    }
    draw();
  }
  function route(g){
    let pos=0,distance=0;
    const stops=shuffle([2,4,7,9]);
    function draw(){
      g.draw('Ruta lineal · Kilómetro '+pos+' · Recorrido '+distance,stops.map((km,i)=>['Pedido km '+km,()=>{
        distance+=Math.abs(km-pos);pos=km;stops.splice(i,1);
        if(!stops.length)g.finish(distance===9,'Recorriste '+distance+' km.');
        else draw();
      }]),'Entrega todos los pedidos en 9 km.');
    }
    draw();
  }
  function arcade(g){
    let lane=1,height=0,target=pick([0,1,2]),points=0;
    g.draw('<div class="mg-arcade">'+MG_ART.coast()+'<i>🥥</i><em>🧺</em><output></output></div>',[['←',()=>lane=Math.max(0,lane-1)],['→',()=>lane=Math.min(2,lane+1)]],'Atrapa cinco cocos antes de que caigan.');
    const screen=g.root.querySelector('section div');
    g.animate(dt=>{
      height+=dt*(3+g.level*.4);
      screen.style.setProperty('--lane',lane);
      screen.style.setProperty('--target',target);
      screen.style.setProperty('--fall',height/5);
      g.root.querySelector('output').textContent=points+' / 5';
      if(height>=5){
        if(lane!==target)return g.finish(false,'Cocos recogidos · '+points);
        if(++points===5)return g.finish(true,'¡Canasta llena!');
        height=0;target=pick([0,1,2]);
      }
    });
  }
  function lockpick(g){
    let pin=0,errors=0;
    const total=3;
    function next(){
      meter(g,`🔓 Perno ${pin+1} de ${total} · Errores ${errors}/2`,'Fijar perno',ok=>{
        if(ok){
          if(++pin>=total)return g.finish(true,'Cerradura abierta sin ruido.');
          next();
        }else{
          if(++errors>=2)return g.finish(false,'Se trabó la ganzúa e hiciste ruido.');
          next();
        }
      },Math.max(18,28-pin*4),pick([28,50,72]));
    }
    next();
  }
  const games={
    free:['Tiros libres',g=>sport(g,'free')],triple:['Triples',g=>sport(g,'triple')],
    penalty:['Penaltis',g=>sport(g,'penalty')],pool:['Billar',pool],sparring:['Boxeo',boxing],
    dance:['Baile',g=>rhythm(g)],freestyle:['Freestyle',g=>rhythm(g,true)],
    photo_session:['Fotografía',g=>meter(g,'📷 Encuadra la silueta en el centro','Capturar',ok=>g.finish(ok,ok?'Foto centrada':'Fuera de cuadro'))],
    barber:['Barbería',g=>g.draw('Cliente · Degradado bajo',['Al ras','Degradado bajo','Afro'].map(s=>[s,()=>{
      if(s!=='Degradado bajo')return g.finish(false,'Estilo incorrecto.');
      meter(g,'Perfila el contorno','Cortar',ok=>g.finish(ok,'Corte terminado.'));
    }]))],
    phone:['Celulares',g=>repair(g,true)],mechanic:['Mecánica',g=>repair(g,false)],lockpick:['Ganzúa y sigilo',lockpick],
    parking:['Estacionamiento',parking],route:['Repartos',route],
    arcade:['Lluvia de cocos',arcade],warehouse:['Almacén',warehouse],electric:['Electricidad',circuit],
    trivia:['Trivia de pelota',g=>questions(g,[['¿Cuántos outs cierran la media entrada?','3','2','4'],['¿Cuántas bases tiene el diamante contando el plato?','4','5','3']])],
    mime_game:['Mímica',g=>questions(g,[['👐 🧼 💦','Lavar','Comer','Dormir'],['🎣 🐟','Pescar','Cocinar','Bailar']])]
  };
  function run(id,options={}){
    const [title,play]=games[id];
    return start({id,title,energy:5,minutes:15,settle(win){
      if(win&&typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(6,10);
    },...options},play);
  }
  function menu(){
    if(S.e<5)return 'Necesitas 5 de energía para jugar.';
    return start({id:'lobby',title:'Actividades del barrio'},g=>{
      const cards=Object.entries(games).filter(([id])=>id!=='arcade').map(([id,[name]])=>[
        MG_ART.card(id,name),()=>{g.quit();run(id)},false,name
      ]);
      g.draw('Práctica con vecinos · 5 de energía · 15 min',cards);
    });
  }
  return {wash,shift,business,cups,roulette,fish,menu,run,games};
})();
