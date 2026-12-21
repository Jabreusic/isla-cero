// Doble seis, parejas alternas. La cadena siempre se guarda de izquierda a derecha.
const DOMINO = (() => {
  const sum=t=>t[0]+t[1];
  function deal(scores=[0,0],round=1){
    const deck=[];
    for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)deck.push([a,b]);
    MINIGAME_ENGINE.shuffle(deck);
    const hands=Array.from({length:4},()=>deck.splice(0,7));
    return {hands,turn:hands.findIndex(h=>h.some(t=>sum(t)===12)),chain:[],scores,round,passes:0};
  }
  function moves(s){
    if(s.end)return [];
    const out=[],c=s.chain;
    s.hands[s.turn].forEach((t,i)=>{
      if(!c.length){
        if(sum(t)===12)out.push({i,side:1});
      }else{
        if(t.includes(c[0][0]))out.push({i,side:0});
        if(t.includes(c.at(-1)[1]))out.push({i,side:1});
      }
    });
    return out;
  }
  function play(s,move){
    if(s.end)return false;
    const legal=moves(s),hand=s.hands[s.turn];
    let cap=false;
    if(!move){
      if(legal.length)return false;
      s.passes++;
      s.last=null;
    }else{
      if(!legal.some(m=>m.i===move.i&&m.side===move.side))return false;
      const [t]=hand.splice(move.i,1),c=s.chain;
      cap=!hand.length&&legal.length===2&&t[0]!==t[1]&&c[0][0]!==c.at(-1)[1];
      if(move.side){
        if(c.length&&t[0]!==c.at(-1)[1])t.reverse();
        c.push(t);
      }else{
        if(t[1]!==c[0][0])t.reverse();
        c.unshift(t);
      }
      s.last=t;
      s.passes=0;
    }
    if(!hand.length||s.passes===4){
      const totals=[0,0];
      s.hands.forEach((h,i)=>h.forEach(t=>totals[i%2]+=sum(t)));
      const team=!hand.length?s.turn%2:totals[0]===totals[1]?-1:Number(totals[1]<totals[0]);
      const points=team<0?0:totals[1-team]+(cap?25:0);
      if(team>=0)s.scores[team]+=points;
      s.end={team,points,totals,reason:hand.length?'Tranca':cap?'Capicúa (+25)':'Dominó'};
    }else s.turn=(s.turn+1)%4;
    return true;
  }
  function choose(s,level){
    const options=moves(s),h=s.hands[s.turn];
    if(!options.length||Math.random()<.35-level*.06)return MINIGAME_ENGINE.pick(options);
    const rank=({i,side})=>{
      const t=h[i],v=side?s.chain.at(-1)?.[1]:s.chain[0]?.[0];
      const open=t[0]===v?t[1]:t[0];
      const support=h.filter(x=>x.includes(open)).length-1;
      if(s.turn===2)return sum(t)+support*4;
      if(s.turn===3)return sum(t)+(t[0]===t[1]?9:0);
      return sum(t)+support*level-(open===0?4:0)-(t.includes(6)&&h.length>3?5:0);
    };
    return options.sort((a,b)=>rank(b)-rank(a))[0];
  }

  const dots=Object.freeze(['','5','19','159','1379','13579','134679']);
  function tile(t){
    return '<span class="mg-tile">'+t.map(n=>'<i>'+[...dots[n]].map(p=>`<b style="grid-area:${Math.ceil(p/3)}/${(p-1)%3+1}"></b>`).join('')+'</i>').join('')+'</span>';
  }
  function open(bet=0,{target=200,table,challenge,invited=false,x=-5.1,z=-16,energy=5}={}){
    const stats=CARIB.ensure().domino??={played:0,wins:0};
    if(stats.day!==S.d)Object.assign(stats,{day:S.d,budget:150,count:0});
    const bank=table||stats;
    const key=table?'pot':'budget';
    if(bet&&!challenge&&(bank[key]<bet||stats.count>=5))return 'Nadie en la mesa puede apostar más hoy. Juega amistoso.';
    return MINIGAME_ENGINE.start({
      id:'domino',title:'Dominó de barrio',bet,energy,minutes:target===1?20:45,
      enter(){
        if(bet&&!challenge){stats.count++;if(table)table.handsToday=(table.handsToday||0)+1}
      },
      settle(win,{quit}){
        stats.played++;
        if(win)stats.wins++;
        if(challenge)return challenge(win);
        if(bet)bank[key]+=win?-bet:bet;
        if(win)S.m+=bet*2;
        if(!quit&&typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(win?12:5,win?18:6);
        return bet?(win?'Ganancia neta +':'Perdiste ')+ 'PC$ '+bet:'Partida amistosa';
      }
    },g=>{
      const names=['Tú',x===10?'Papo':'Rafa','Mery','Bolo'];
      let s=deal(),log='Sale el doble seis. Mery juega contigo.',selected=-1;
      function act(move){
        const actor=s.turn;
        if(!play(s,move))return;
        selected=-1;
        log=names[actor]+(move?' · '+s.last.join(' | ')+(move.side?' →':' ←'):' pasa');
        if(typeof anm==='function'){
          const person=actor?PD.find(p=>p._dominoSeat===actor&&Math.hypot(p.x-x,p.z-z)<3):pl;
          if(person)anm(person,move?'slam':'talk',.65);
        }
        render();
      }
      function render(){
        const options=moves(s),ops=[],end=s.end;
        const seat=i=>`<div class="mg-player ${!end&&s.turn===i?'hot':''}">${MG_ART.avatar(i)}<div>${names[i]}<small>${s.hands[i].length} ${s.hands[i].length===1?'ficha':'fichas'}</small></div></div>`;
        const board=s.chain.map(t=>`<span class="${s.last===t?'placed':''}">${tile(t)}</span>`).join('');
        if(!g.board||g.board.last!==s.last||g.board.chain!==s.chain)g.board={x,z,chain:s.chain,last:s.last,invited};
        let msg=log;
        if(end){
          const over=target===1?end.team!==-1:Math.max(...s.scores)>=target;
          msg+=` · ${end.reason} (${end.totals.join(' / ')}) · ${end.team<0?'Empate':(end.team?'Rivales':'Tu pareja')+' +'+end.points}`;
          ops.push(['Repartir otra mano',()=>{s=deal(s.scores,s.round+1);log='Sale el doble seis';render()}]);
          if(over){g.finish(end.team===0,msg+' · '+s.scores.join(' a '),{body:'<div class="mg-felt"><div class="mg-chain">'+board+'</div></div>'});return}
        }else if(!s.turn){
          if(!options.length)ops.push(['Pasar',()=>act()]);
          else if(selected>=0){
            ops.push(['← Izquierda',()=>act({i:selected,side:0})],['Derecha →',()=>act({i:selected,side:1})],['Cambiar ficha',()=>{selected=-1;render()}]);
            msg='¿Dónde colocas el '+s.hands[0][selected].join(' | ')+'?';
          }else s.hands[0].forEach((t,i)=>{
            const fits=options.filter(m=>m.i===i);
            ops.push([tile(t),()=>{
              if(fits.length===2){selected=i;render()}else act(fits[0]);
            },!fits.length,'Jugar '+t.join(' y ')]);
          });
        }
        const rack=!end&&s.turn===0&&selected<0&&options.length?'':s.hands[0].map(tile).join('');
        const side=n=>`<div class="mg-edge">${n??'–'}</div>`;
        g.draw(`<div class="mg-score"><div>Nosotros <b>${s.scores[0]}</b></div>
          <small>${target===1?(s.round===1?'Mano única':'Desempate'):'A '+target+' puntos · Mano '+s.round}</small>
          <div><b>${s.scores[1]}</b> Rivales</div></div>
          <div class="mg-felt"><div class="mg-seats">${seat(1)}${seat(2)}${seat(3)}</div>
          <div class="mg-chain">${board||'<div class="mg-stamp">ISLA CERO</div>'}</div>
          <div class="mg-seats">${side(s.chain[0]?.[0])}${seat(0)}${side(s.chain.at(-1)?.[1])}</div></div>
          <div class="mg-rack">${rack}</div>`,ops,(!end&&!s.turn?'Tu turno · ':'')+msg);
        if(!end&&s.turn!==0){
          let elapsed=0;
          g.animate(dt=>{elapsed+=dt;if(elapsed>.74){act(choose(s,g.level));return false}});
        }
      }
      render();
    });
  }
  return {open,deal,moves,play,choose,dots};
})();
