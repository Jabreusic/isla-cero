// Necesidades del personaje. El reloj y los hábitos se guardan con la partida.
const PLAYER_LIFE={
  limit(v){return Math.max(0,Math.min(100,v))},
  now(){return (S.d||1)*1440+(S.t||0)},
  state(){
    if(!S.playerLife)S.playerLife={social:75,fun:70,care:50,style:0,minutes:0,purchases:0};
    return S.playerLife;
  },
  bathroom(){
    const p=this.state();
    if(!Number.isFinite(p.due))p.due=(S.toiletDueDay??((S.d||1)+3))*1440+(S.t||0);
    return this.limit((p.due-this.now())/43.2);
  },
  toilet(){this.state().due=this.now()+4320},
  gain(social,fun){
    const p=this.state();
    p.social=this.limit(p.social+social);
    p.fun=this.limit(p.fun+fun);
  },
  appearance(){
    const w=S.wardrobe||{},outfit=OUTFITS[S.outfit||0]||OUTFITS[0];
    const dressed=w.topOn!==0&&w.pantsOn!==0&&w.shoesOn!==0;
    const hygiene=this.limit(S.y??75),clean=this.limit(100-(w.dirty||0));
    const care=this.limit(hygiene*.65+clean*.35-(dressed?0:25));
    const premium=dressed&&outfit.price>=100;
    return {outfit,care,hygiene,clean,dressed,premium};
  },
  tick(dm,mode){
    if(!(dm>0))return;
    const p=this.state(),wc=this.bathroom();
    if(mode==='sleep')return;
    const radio=S.audioCfg?.radioOn&&S.phone?.bat>0;
    this.gain(-dm/38,radio?dm/22:-dm/(mode==='work'?22:34));
    const a=this.appearance(),weight=1-Math.exp(-dm/2880);
    p.care+=(a.care-p.care)*weight;
    p.style+=((a.premium?a.care:0)-p.style)*weight;
    p.minutes+=dm;
    if(wc<=0)S.y=Math.max(0,S.y-dm*.025);
    if(p.social<15||p.fun<15)S.e=Math.max(0,S.e-dm*.006);
    for(const [k,v,msg] of [['wc',wc,'🚻 Busca un inodoro.'],['social',p.social,'💬 Te vendría bien conversar.'],['fun',p.fun,'🎲 Tómate un rato de ocio.']]){
      if(v>20)p[k+'Alert']=false;
      if(v<15&&!p[k+'Alert']){p[k+'Alert']=true;toast(msg)}
    }
  },
  image(){
    const p=this.state(),a=this.appearance();
    const businesses=Object.values(S.bizEco?.businesses||{}).filter(b=>b.owner==='Jugador'&&b.status==='open').length+(S.biz?.type?1:0);
    const homes=new Set(Object.entries(S.homeSys?.props||{}).filter(([,h])=>h.role==='owner').map(([id])=>id));
    if(S.home?.ownBarrio)homes.add('casa_barrio');
    if(S.home?.ownApto)homes.add('apto_ciudad');
    if(S.worldExp?.homes?.lomasOwn)homes.add('casa_lomas');
    if(S.worldExp?.homes?.ensancheOwn)homes.add('condo_ensanche');
    const assets=Math.min(18,businesses*6+homes.size*4);
    const style=Math.min(6,p.purchases*2)+p.style*.06+(a.premium?6:0);
    const score=Math.round(this.limit(a.care*.36+p.care*.34+style+assets));
    const habit=p.minutes<720?'Formando hábitos':p.care>=70?'Cuida su presentación':p.care<35?'Descuido habitual':'Cuidado variable';
    return {...a,score,habit,businesses,homes:homes.size};
  },
  greeting(name){
    if(S.mask)return '';
    const a=this.image();
    if(a.clean<35)return '«Esa ropa necesita una lavada.»';
    if(!a.dressed)return '«¿Saliste de casa con tanta prisa?»';
    if(a.care<40)return '«¿Todo bien? Te veo algo descuidado.»';
    if(a.premium&&a.care>=70)return '«¡Qué bien te queda ese conjunto!»';
    if(this.state().care>=70)return '«Tú siempre andas impecable.»';
    if(a.businesses&&S.met?.[name]&&a.score>=55)return '«¿Cómo van las ventas?»';
    if(a.homes&&S.met?.[name]&&a.score>=55)return '«¿Qué tal te va con la casa?»';
    if(this.state().care<35)return '«Hoy te veo mejor que de costumbre.»';
    return '';
  },
  urgent(){
    const p=this.state();return p.social<15||p.fun<15||this.bathroom()<15;
  },
  needs(){
    const p=this.state();
    return [['wc','🚻','Baño',this.bathroom()],['social','💬','Social',p.social],['fun','🎲','Ocio',p.fun]];
  },
  hud(){
    for(const [id,icon,label,v] of this.needs()){
      const el=$('life-'+id);if(!el)continue;
      const n=Math.round(v);
      if(el.dataset.value===String(n))continue;
      el.dataset.value=String(n);
      el.style.setProperty('--p',n);
      el.classList.toggle('low',n<25);
      el.setAttribute('aria-valuenow',n);
      el.title=label+' · '+n+'%';
      el.querySelector('b').style.width=n+'%';
    }
  },
  panel(){
    const a=this.image(),p=this.state();
    return `<div class="card life-summary"><h4>Necesidades</h4>
      ${this.needs().map(([,ic,label,v])=>`<div class="life-meter"><span>${ic} ${label}</span><meter min="0" max="100" low="25" high="60" optimum="100" value="${v}"></meter><b>${Math.round(v)}%</b></div>`).join('')}
      <small>Usa un inodoro, conversa o chatea con los vecinos, juega dominó o con tu mascota, mira TV o escucha la radio. Sin baño pierdes higiene. El aislamiento y el aburrimiento agotan tu energía.</small>
      <h4>Imagen pública · ${a.score}/100</h4>
      <div>${a.habit} · Higiene ${Math.round(a.hygiene)}% · Ropa limpia ${Math.round(a.clean)}%</div>
      <div>${esc(a.outfit.n)}${a.premium?' · Alta gama':''} · Compras de alta gama ${p.purchases}</div>
      <div>Negocios abiertos ${a.businesses} · Viviendas propias ${a.homes}</div>
      <small>Tu imagen combina presentación actual, hábitos recientes, ropa de $100 o más y patrimonio. La confianza de cada vecino depende también de cómo lo tratas.</small></div>`;
  }
};
