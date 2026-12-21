// Cada edificio admite una firma. El recuento siempre se deriva de las paredes.
const GANGAS=(()=>{
  const rivals=[{name:'Los del Faro',tag:'FARO',color:'#ff6046'},{name:'La Ola',tag:'OLA',color:'#22d3ee'}];
  const colors=['#c084fc','#bef264','#facc15','#fb71ac'];
  const data=()=>S.st.gangas;
  const designs=typeof GAME_ICON_CELLS==='undefined'?[]:
    [...GAME_ICON_CELLS.keys()].filter(name=>name.startsWith('grafiti_'));
  const selected=g=>Number.isInteger(g.emblem)&&g.emblem>=2&&g.emblem<designs.length?g.emblem:2;
  const badge=i=>designs[i]?gameIcon(designs[i],'street-art'):'';
  let atlas;
  function wallArt(){
    if(!atlas&&typeof Image!=='undefined'){
      atlas=new Image();
      atlas.src='icons/interfaz-4.png';
    }
    return atlas?.naturalWidth?atlas:null;
  }
  function choose(i){
    const g=data();
    if(!g||!Number.isInteger(i)||i<2||i>=designs.length)return;
    g.emblem=i;
    save();
    return open();
  }
  function gallery(g){
    const buttons=designs.map((name,i)=>{
      if(i<2)return '';
      const label=name.slice(8).replaceAll('_',' ');
      return `<button type="button" title="${label}" aria-label="${label}" aria-pressed="${selected(g)===i}" onclick="GANGAS.choose(${i})">${gameIcon(name)}</button>`;
    }).join('');
    show({phone:1,n:'Emblema de la ganga',o:()=>[['← Volver',()=>open()]]},'',
      '<div class="card">Elige el emblema que acompañará tu firma en todas tus fachadas.</div><div class="gang-gallery">'+buttons+'</div>');
    return '';
  }
  const label=id=>SEC_LABELS[id]||id.replaceAll('_',' ');
  function seed(){
    WSD.ensure();
    const walls={},counts=new Map();
    for(const b of Object.values(WSD.entities).sort((a,b)=>String(a.id).localeCompare(String(b.id)))){
      if(!(b.w>=4&&b.d>=4))continue;
      const sector=sectorAt(b.x,b.z),n=counts.get(sector)||0;
      if(n>=2)continue;
      counts.set(sector,n+1);
      walls[b.id]={sector,owner:n,side:'z',sign:1,offset:-b.w*.24};
    }
    return walls;
  }
  function totals(){
    const map=new Map();
    for(const [id,w] of Object.entries(data().walls)){
      if(!WSD.entities[id])continue;
      if(!map.has(w.sector))map.set(w.sector,[0,0,0]);
      map.get(w.sector)[w.owner]++;
    }
    return map;
  }
  function control(scores){
    const best=Math.max(...scores);
    return best>=2&&scores.filter(x=>x===best).length===1?scores.indexOf(best):-1;
  }
  function nearby(){
    if(upFloor||riding||inBld)return null;
    let best=null,dist=2.8;
    for(const b of WSD.queryNearby(pl.x,pl.z,3,'building')){
      if(!(b.w>=4&&b.d>=4))continue;
      const x=pl.x-b.x,z=pl.z-b.z,dx=Math.abs(x)-b.w/2,dz=Math.abs(z)-b.d/2;
      if(Math.max(dx,dz)<-.1)continue;
      const d=Math.hypot(Math.max(0,dx),Math.max(0,dz));
      if(d>=dist)continue;
      const side=dx>dz?'x':'z',along=side==='x'?z:x,limit=(side==='x'?b.d:b.w)/2-1.15;
      best={id:b.id,name:b.name||b.ref?.n||'Edificio',side,sign:Math.sign(side==='x'?x:z),
        offset:clamp(along,-limit,limit),sector:sectorAt(b.x,b.z)};
      dist=d;
    }
    return best;
  }
  const hasSpray=()=>S.inv?.includes('spray_pintura');
  const paintTime=g=>(g.members.some(m=>m.painter)?3:6)-(hasSpray()?1:0);
  function paint(target){
    const g=data(),b=nearby();
    if(!g||!b||target?.id!==b.id||b.side!==target.side||b.sign!==target.sign)return 'Acércate a la misma fachada a pie.';
    if(g.walls[b.id]?.owner===2)return 'Esta fachada ya es tuya.';
    if(S.e<5)return 'Necesitas 5 de energía.';
    const {id,sector,side,sign,offset}=b;
    return WORK_SHIFT.start({title:'Pintando · '+g.tag,subtitle:b.name,timed:true,
      durationSec:paintTime(g),gameMinutes:10,stayPos:{x:pl.x,z:pl.z},maxRadius:1.4,
      onComplete(){
        const here=nearby();
        if(data()!==g||here?.id!==id||here.side!==side||here.sign!==sign||S.e<5)return 'Pintada interrumpida.';
        const before=control(totals().get(sector)||[0,0,0]);
        g.walls[id]={owner:2,sector,side,sign,offset};
        S.e-=5;
        const won=before!==2&&control(totals().get(sector))===2;
        H('c',won?4:1);
        save();
        return won?'Tu ganga controla '+label(sector)+' · +4 calle':'Grafiti en '+b.name+' · +1 calle';
      }});
  }
  function open(note=''){
    const g=data(),opts=[];
    function action(title,fn){opts.push([title,()=>{if(data()!==g)return open();const msg=fn();save();return open(msg)}])}
    let html='';
    if(!g){
      html='<div class="card"><h4>Funda tu ganga</h4>Elige un nombre. Las primeras letras serán tu firma en la calle.<br><input id="gangName" maxlength="24" placeholder="Nombre de la ganga" style="width:95%;padding:9px;font-size:16px"></div>';
      action('Crear ganga',()=>{
        const name=$('gangName')?.value.trim().replace(/\s+/g,' ')||'';
        if(!/^[\p{L}\d][\p{L}\d ]{1,23}$/u.test(name)||rivals.some(r=>r.name.toLowerCase()===name.toLowerCase()))return 'Usa otro nombre de 2 a 24 letras o números.';
        const tag=Array.from(name.replaceAll(' ','').toUpperCase()).slice(0,5).join('');
        if(rivals.some(r=>r.tag===tag))return 'Esa firma pertenece a una ganga rival.';
        S.st.gangas={name,tag,color:colors[0],members:[],walls:seed()};
      });
    }else{
      const b=nearby(),teams=[...rivals,g],map=totals(),sector=b?.sector||sectorAt(pl.x,pl.z);
      const scores=map.get(sector)||[0,0,0];
      const row=(s,v)=>esc(label(s))+' · '+(esc(teams[control(v)]?.name||'En disputa'))+' ('+v[2]+' tuyas)';
      html='<div class="card"><h4 style="color:'+g.color+'">'+esc(g.name)+' / '+esc(g.tag)+'</h4>'+row(sector,scores)+'<br>'+
        teams.map((t,i)=>'<b style="color:'+t.color+'">'+badge(i===2?selected(g):i)+esc(t.name)+' · '+scores[i]+'</b>').join(' / ')+
        '<p>Domina con al menos dos fachadas y más firmas que cada rival. Puedes tapar sus grafitis.</p>'+
        (b?esc(b.name)+' · '+esc(teams[g.walls[b.id]?.owner]?.name||'Sin marca'):'Acércate a menos de 2,8 m de una pared exterior a pie.')+'</div>';
      if(typeof gameIcon==='function'){
        html+='<div class="card"><h4>'+gameIcon('accion_pintar','street-art')+'Pintar fachada · '+paintTime(g)+' s</h4>'+
          gameIcon('spray_pintura','street-art')+(hasSpray()?'Spray en la mochila · 1 s menos':'Spray opcional en la Ferretería del Muelle · 1 s menos')+'</div>';
      }
      if(b&&g.walls[b.id]?.owner!==2)opts.push(['🎨 Pintar fachada · 5 energía',()=>data()===g?paint(b):open()]);
      opts.push(['🌙 Trapicheo · Niebla',()=>TRAPICHEO.open()]);
      if(designs.length)opts.push(['Elegir emblema del grafiti',()=>gallery(g)]);
      action('Cambiar color de la ganga',()=>{g.color=colors[(colors.indexOf(g.color)+1)%colors.length]});
      html+='<div class="card"><h4>Miembros · '+g.members.length+'/6</h4>Recluta contactos con 20 de confianza. Un pintor reduce el tiempo de 6 a 3 segundos.</div>';
      for(const m of g.members){
        action((m.painter?'Pasar a miembro · ':'Nombrar pintor · ')+m.name,()=>{m.painter=!m.painter});
        action('Expulsar · '+m.name,()=>{g.members=g.members.filter(x=>x!==m)});
      }
      const eligible=()=>[...new Set(NP.concat(AM).filter(n=>n.n&&!n.kid&&!n.child&&!n.gone&&R(n.n)>=20).map(n=>n.n))]
        .filter(name=>!g.members.some(m=>m.name===name)).sort((a,b)=>R(b)-R(a));
      if(g.members.length<6)for(const name of eligible().slice(0,5))action('Reclutar · '+name,()=>{
        if(g.members.length<6&&eligible().includes(name))g.members.push({name,painter:false});
      });
      html+='<div class="card"><h4>Territorios con marcas propias</h4>'+([...map].filter(([,v])=>v[2]).map(([s,v])=>row(s,v)).join('<br>')||'Sin firmas aún')+'</div>';
      opts.push(['Disolver ganga',()=>{show({phone:1,n:'Disolver ganga',o:()=>[
        ['Confirmar disolución',()=>{if(data()===g){delete S.st.gangas;save()}return open()}],['← Volver',()=>open()]
      ]},'Se perderán todos tus grafitis y miembros.');return ''}]);
    }
    opts.push(['← Facciones',()=>{menu('gente');return ''}]);
    show({phone:1,n:'Gangas y territorio',o:()=>opts},note,(note?'<div class="card">'+esc(note)+'</div>':'')+html);
    return '';
  }
  function mark(id){
    const g=data(),w=g?.walls[id];
    if(!w)return null;
    const team=w.owner===2?g:rivals[w.owner];
    return {...w,color:team.color,tag:team.tag,emblem:w.owner===2?selected(g):w.owner};
  }
  return {open,mark,paint,nearby,control,totals,choose,wallArt};
})();
