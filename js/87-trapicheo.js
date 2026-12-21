// Niebla es una sustancia ficticia. El reloj de la partida gobierna cultivos y contratos.
const TRAPICHEO=(()=>{
  const suppliers=[
    {name:'Luz de Neón',item:'seeds',label:'semillas',qty:3,cost:12,limit:2},
    {name:'El Eclipse',item:'packs',label:'paquetes',qty:3,cost:27,limit:2}
  ];
  const staff={
    harvest:{name:'Cira',role:'Cosecha',fee:8},
    pack:{name:'Nelo',role:'Empaque',fee:6},
    sell:{name:'Rubí',role:'Ventas',fee:12}
  };
  const now=()=>S.d*1440+S.t;
  const here=()=>sectorAt(pl.x,pl.z);
  const label=id=>SEC_LABELS[id]||id.replaceAll('_',' ');
  const distance=p=>Math.hypot(pl.x-p.x,pl.z-p.z);
  const outside=()=>!upFloor&&!inBld&&!riding;
  const tasks={
    plant:['Plantar Niebla',15,3],harvest:['Cosechar Niebla',15,3],
    pack:['Empacar Niebla',10,2],sell:['Trapicheo',5,1]
  };
  function state(){
    const s=S.st.niebla??={seeds:0,raw:0,packs:0,plots:[],zones:{},crew:{},log:[],sales:0,balance:0,seq:0};
    if(s.day!==S.d){s.day=S.d;s.purchases=[0,0]}
    return s;
  }
  function record(s,text,cash=0){
    if(cash){S.m+=cash;s.balance+=cash}
    if(cash>0)markIllicitCash(cash,'Trapicheo de Niebla');
    s.log.unshift('Día '+S.d+' · '+text+(cash?' · '+(cash>0?'+':'−')+formatPCAmount(Math.abs(cash)):''));
    s.log.length=Math.min(s.log.length,6);
    return s.log[0];
  }
  function market(id=here()){
    const z=state().zones[id],district=id.slice(0,id.lastIndexOf('_'));
    const base=(Number(id.split('_').at(-1))+S.d)%4===0?52:8;
    const local=z?Math.max(0,z.pressure-Math.floor((now()-z.at)/10)):0;
    const heat=Math.min(100,base+local+Math.floor((S.eco?.heat?.[district]||0)/3));
    const hot=heat>=50;
    const owned=S.st.gangas&&GANGAS.control(GANGAS.totals().get(id)||[])===2;
    return {id,district,local,heat,hot,owned,price:(hot?24:15)+(owned?3:0),risk:hot?28:5};
  }
  function order(i){
    const s=state(),p=suppliers[i];
    if(!p||s.purchases[i]>=p.limit)return 'Proveedor agotado. Vuelve mañana.';
    if(S.m<p.cost)return 'Efectivo insuficiente.';
    s.purchases[i]++;
    s[p.item]+=p.qty;
    return record(s,p.name+' · +'+p.qty+' '+p.label,-p.cost);
  }
  function harvest(s,p){
    s.plots.splice(s.plots.indexOf(p),1);
    s.raw+=4;
    return 'Cosecha · +4 unidades';
  }
  function pack(s){
    const n=Math.min(s.raw,4);
    s.raw-=n;s.packs+=n;
    return 'Empaque · +'+n+' paquetes';
  }
  function sell(s,id,agent=''){
    const m=market(id);
    const prefix=agent?agent+' · ':'';
    s.packs--;
    s.zones[id]={pressure:Math.min(90,m.local+22),at:now()};
    if(typeof ECO!=='undefined'&&DINFO[m.district])ECO.addHeat(m.district,3);
    if(Math.random()*100<m.risk){
      if(!agent)addCrime(1,'Trapicheo de Niebla',20,true);
      return record(s,prefix+'Paquete incautado en '+label(id));
    }
    s.sales++;
    return record(s,prefix+'Venta en '+label(id),m.price);
  }
  function check(job,p){
    const s=state();
    if(S.jail>0)return 'No disponible durante la condena.';
    if(S.e<tasks[job][2])return 'Te falta energía.';
    if(job!=='pack'&&!outside())return 'Sal a pie al exterior.';
    if(job==='plant'){
      if(!s.seeds)return 'Compra semillas a un proveedor.';
      if(s.plots.length>=3)return 'Ya tienes tres cultivos.';
      if(trafficRoadAt(pl.x,pl.z)||s.plots.some(a=>distance(a)<2))return 'Busca espacio libre fuera de la calzada y a 2 m de otros cultivos.';
    }
    if(job==='harvest'){
      if(!s.plots.includes(p)||distance(p)>3)return 'Acércate al cultivo a menos de 3 m.';
      if(p.ready>now())return 'La planta sigue creciendo.';
    }
    if(job==='pack'&&!s.raw)return 'No hay cosecha pendiente.';
    if(job==='sell'&&!s.packs)return 'No quedan paquetes.';
    return '';
  }
  function work(job,p){
    const s=state(),id=here(),error=check(job,p);
    if(error)return error;
    const [title,gameMinutes,energy]=tasks[job];
    return WORK_SHIFT.start({title,timed:true,durationSec:job==='sell'?3:5,gameMinutes,maxRadius:1.5,
      subtitle:label(id)+' · '+energy+' de energía',
      onComplete(){
        if(s!==state()||id!==here())return 'Actividad interrumpida.';
        const error=check(job,p);
        if(error)return error;
        S.e-=energy;
        let result;
        if(job==='plant'){
          s.seeds--;
          s.plots.push({id:++s.seq,x:pl.x,z:pl.z,sector:id,ready:now()+120});
          result=record(s,'Niebla plantada · cosecha en 2 h');
        }else if(job==='sell')result=sell(s,id);
        else result=record(s,job==='pack'?pack(s):harvest(s,p));
        save();
        return result;
      }});
  }
  function hire(job){
    const s=state(),emp=staff[job];
    if(s.crew[job])return 'Ya tiene contrato.';
    if(S.m<emp.fee)return 'Efectivo insuficiente.';
    if(!outside())return 'Contrata en la calle del sector elegido.';
    s.crew[job]={sector:here(),next:now()+60,left:3};
    return record(s,emp.name+' · contrato en '+label(here()),-emp.fee);
  }
  function tick(){
    const s=S.st?.niebla;
    if(!s||!Object.keys(s.crew).length)return;
    for(const job of ['harvest','pack','sell']){
      const c=s.crew[job];
      if(!c||c.next>now())continue;
      const name=staff[job].name;
      const p=s.plots.find(a=>a.sector===c.sector&&a.ready<=now());
      const available=job==='harvest'?p:job==='pack'?s.raw:s.packs;
      if(!available){c.next=now()+10;continue}
      c.next=now()+60;
      if(!--c.left)delete s.crew[job];
      if(job==='sell')sell(s,c.sector,name);
      else record(s,name+' · '+(job==='pack'?pack(s):harvest(s,p)));
    }
  }
  function open(page='home',notice=''){
    const s=state(),m=market(),opts=[];
    const icon=id=>id&&typeof gameIcon==='function'?gameIcon('niebla_'+id,'street-art'):'';
    const card=(title,body,id)=>'<div class="card"><h4>'+icon(id)+title+'</h4>'+body+'</div>';
    const status=z=>icon(z.hot?'calor':'frio')+'<b style="color:'+(z.hot?'#fb923c':'#67e8f9')+'">'+(z.hot?'Zona caliente':'Zona fría')+' · '+z.heat+'/100</b>';
    const link=(text,to)=>opts.push([text,()=>open(to)]);
    function action(text,fn){
      opts.push([text,()=>{
        if(state()!==s)return open();
        const result=fn();
        if(result){save();return open(page,result)}
        return '';
      }]);
    }
    let html=notice?card('Aviso',esc(notice)):'';
    html+=card('Niebla · '+esc(label(m.id)),status(m)+(m.owned?' · Tu territorio':'')+
      '<div class="street-stock">'+[['semillas','Semillas',s.seeds],['cosecha','Cosecha',s.raw],['paquete','Paquetes',s.packs]].map(([id,name,count])=>
        '<span>'+icon(id)+name+' <b>'+count+'</b></span>').join('')+'</div>'+
      'Efectivo '+formatPCAmount(S.m)+' · Neto '+formatPCAmount(s.balance),'luna');
    if(page==='home'){
      html+=card('Trapicheo · '+formatPCAmount(m.price)+' por paquete',
        icon('riesgo')+'Riesgo de incautación '+m.risk+' %. Una venta personal detectada genera un cargo y una multa. Las ventas suben la presión local.'+
        '<p>Compra paquetes o planta semillas, cosecha y empaca. Vende a pie en la calle.</p>');
      action('Vender 1 paquete · '+formatPCAmount(m.price),()=>work('sell'));
      link('📦 Proveedores','supply');
      link('🌱 Cultivar y empacar · '+s.plots.length+'/3','grow');
      link('🤝 Contratar · '+Object.keys(s.crew).length+' en activo','crew');
      link('🌡️ Zonas y actividad','zones');
    }else if(page==='supply'){
      html+=card('Proveedores','Las existencias se renuevan a medianoche.');
      suppliers.forEach((p,i)=>{
        const left=p.limit-s.purchases[i];
        html+=card(p.name,p.qty+' '+p.label+' por lote · '+left+' lotes disponibles',i?'eclipse':'neon');
        if(left)action('Comprar '+p.qty+' '+p.label+' · '+formatPCAmount(p.cost),()=>order(i));
      });
    }else if(page==='grow'){
      html+=card('Cultivos','Planta a pie fuera de la calzada. Cada planta da 4 unidades en 2 horas de juego. Empaca hasta 4 por tanda.','brote');
      action('Plantar aquí · 1 semilla',()=>work('plant'));
      action('Empacar cosecha',()=>work('pack'));
      for(const p of s.plots){
        const title='Cultivo #'+p.id;
        const progress=clamp(Math.floor(100*(1-(p.ready-now())/120)),0,100);
        html+=card(title+' · '+esc(label(p.sector)),'<progress max="100" value="'+progress+'"></progress> '+progress+' %<br>'+
          (progress===100?'Listo para cosechar':Math.ceil(p.ready-now())+' min restantes')+' · '+Math.round(distance(p))+' m',progress===100?'flor':'brote');
        if(distance(p)<=3&&progress===100)action('Cosechar #'+p.id,()=>work('harvest',p));
        opts.push(['📍 GPS · '+title,()=>{
          NAV_HUD.setGpsRoute({id:'niebla_'+p.id,n:title,x:p.x,z:p.z});
          closeDlg();return '';
        }]);
      }
    }else if(page==='crew'){
      html+=card('Personal','Pago único por 3 tareas. Cada persona hace una por hora y espera si falta producto. Cosecha y ventas quedan en el sector del contrato. El empaque usa el inventario común.','contrato');
      for(const [job,emp] of Object.entries(staff)){
        const c=s.crew[job];
        html+=card(emp.name+' · '+emp.role,c?esc(label(c.sector))+' · '+c.left+' pendientes · próximo intento en '+Math.max(0,Math.ceil(c.next-now()))+' min':'Disponible · '+formatPCAmount(emp.fee),{harvest:'cira',pack:'nelo',sell:'rubi'}[job]);
        if(c)action('Finalizar sin reembolso · '+emp.name,()=>{
          delete s.crew[job];return record(s,emp.name+' · fin de contrato');
        });
        else action('Contratar · '+emp.name+' · '+emp.role,()=>hire(job));
      }
    }else{
      html+=card('Presión por sector','Desde 50 puntos la zona está caliente. Las zonas de mayor actividad cambian cada día y la presión local baja con el tiempo. Tu ganga suma '+formatPCAmount(3)+' al precio en sus territorios.');
      const ids=new Set([m.id,...Object.keys(SEC_LABELS),...Object.keys(s.zones)]);
      html+=card('Historial · '+s.sales+' ventas',s.log.map(esc).join('<br>')||'Sin movimientos','historial');
      for(const id of ids){
        const z=market(id);
        html+=card(esc(label(id)),status(z)+' · '+formatPCAmount(z.price)+' · '+z.risk+' % de riesgo');
      }
    }
    if(page!=='home')link('← Trapicheo','home');
    else opts.push(['← Facciones',()=>{menu('gente');return ''}]);
    show({phone:1,n:'Trapicheo · Niebla',o:()=>opts},notice,html);
    return '';
  }
  function plots(){
    return (S.st?.niebla?.plots||[]).map(p=>({...p,growth:clamp(1-(p.ready-now())/120,0,1)}));
  }
  return {open,tick,plots,market};
})();

