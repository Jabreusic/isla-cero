// Ground positions on upper floors use local coordinates, even above the same building.
const WORLD_ITEMS={
  room(){return upFloor?'floor:'+upFloor.id:inBld?'building:'+inBld.int.id:'outside'},
  nearby(radius=40){
    const room=this.room();
    return (S.groundItems||[]).filter(o=>o.room===room&&ITEMS[o.itemId]&&
      (o.x-pl.x)**2+(o.z-pl.z)**2<=radius*radius);
  },
  spot(){
    const nearby=this.nearby(2);
    for(const distance of [.85,1.24,.48])for(const turn of [0,1,-1,2,-2,3,-3,4]){
      const angle=(pl.facingYaw??0)+turn*Math.PI/4;
      const x=pl.x+Math.sin(angle)*distance,z=pl.z+Math.cos(angle)*distance;
      if(nearby.some(o=>Math.hypot(o.x-x,o.z-z)<.5))continue;
      if(!upFloor){
        const building=B.find(b=>b.int&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2);
        if((building||null)!==(inBld||null))continue;
      }
      let clear=true;
      for(const t of [.4,.7,1]){
        const px=pl.x+(x-pl.x)*t,pz=pl.z+(z-pl.z)*t,q={x:px,z:pz};
        if(upFloor)colFloor(q,.24);else col(q,.24);
        if(q.x!==px||q.z!==pz){clear=false;break}
      }
      if(clear)return {x,z};
    }
  },
  drop(itemId){
    const index=S.inv.indexOf(itemId);
    if(index<0||!ITEMS[itemId]||['papeles','pasamontanas'].includes(itemId))return {ok:false,msg:'Objeto no disponible.'};
    if(riding)return {ok:false,msg:'Bájate para soltar el objeto.'};
    const pos=this.spot();
    if(!pos)return {ok:false,msg:'Busca un espacio libre en el suelo.'};
    S.dropSequence=(S.dropSequence||0)+1;
    const fresh=typeof takeFoodUnit==='function'?takeFoodUnit(itemId):S.foodFresh?.[itemId];
    (S.groundItems||=[]).push({...pos,room:this.room(),id:'drop-'+S.dropSequence,itemId,fresh});
    S.inv.splice(index,1);
    if(S.weapon===itemId&&!S.inv.includes(itemId))S.weapon='';
    save();
    return {ok:true,msg:'Dejaste '+ITEMS[itemId].n+' en el suelo.'};
  },
  pick(id){
    const item=this.nearby(1.65).find(o=>o.id===id);
    if(!item||riding)return 'Acércate a pie para recogerlo.';
    const error=addItem(item.itemId,Number.isFinite(item.fresh)?{fresh:item.fresh}:undefined);
    if(error)return error;
    S.groundItems.splice(S.groundItems.indexOf(item),1);
    save();
    return 'Recogiste '+ITEMS[item.itemId].n+'.';
  },
  iconFor(itemId){
    const id=String(itemId||'').toLowerCase(),it=typeof ITEMS!=='undefined'?ITEMS[itemId]:null;
    if(id==='laptop')return '💻';
    if(/empanada|fritura|chimi|pastel|pan|snack/.test(id))return '🥟';
    if(/cafe|café|taza/.test(id))return '☕';
    if(/botellon|galon|cubeta/.test(id))return '💧';
    if(/tanque_gas|bidon/.test(id))return '🔥';
    if(/agua|refresco|jugo|cerveza|ron|coco|leche|batida|aceite_cocina/.test(id)||it?.drink)return '🍾';
    if(it?.food)return '🍽️';
    if(/botiquin|med|pastill|suero|venda/.test(id)||it?.medicine)return '🩹';
    if(/powerbank|linterna|pilas|usb|chip|radio|cargador|multimetro|audifonos|bateria_auto/.test(id))return '🔋';
    if(/escoba|suape|recogedor|esponja/.test(id))return '🧹';
    if(/olla|sarten|platos|vasos|cubiertos/.test(id))return '🍳';
    if(/rueda_repuesto|gato_hidraulico|cables_arranque/.test(id))return '🛞';
    if(/llaves_casa|cartera_propia/.test(id))return '🔑';
    if(it?.weap)return '🏏';
    if(it?.tool||/taladro|llave|martillo|destorn|alicate|parche|candado|clavos|tornillos|pintura|fontaneria/.test(id))return '🔧';
    if(/joya|reloj|oro/.test(id))return '💎';
    return '📦';
  },
  ABANDONED_POOL:[
    'agua','empanada','pan_agua','chatarra','pilas','parche','cinta_aislante','jabon',
    'esponja','clavos','tornillos','bolsa_reutilizable','recibo_compra','destornillador','linterna'
  ],
  ABANDONED_SPOTS:[
    {x:-6.5,z:12.5},{x:6.8,z:14.2},{x:19.5,z:4.5},{x:-18.0,z:-4.2},
    {x:-16.5,z:-56.5},{x:16.5,z:-60.5},{x:62.5,z:-12.5},{x:74.0,z:-64.0},
    {x:-66.0,z:-14.0},{x:-8.0,z:66.0}
  ],
  seedAbandoned(opts={}){
    S.groundItems=Array.isArray(S.groundItems)?S.groundItems:[];
    const maxActive=Math.max(1,Number(opts.maxActive)||8);
    const count=Math.max(1,Number(opts.count)||3);
    const curDay=S.d||1;
    // Limpiar comida abandonada totalmente dañada de días anteriores
    for(let i=S.groundItems.length-1;i>=0;i--){
      const gi=S.groundItems[i];
      if(gi&&gi.abandoned&&Number.isFinite(gi.fresh)&&gi.fresh<=0&&(curDay-(gi.spawnedDay||curDay))>=2){
        S.groundItems.splice(i,1);
      }
    }
    const existingAbandoned=S.groundItems.filter(g=>g&&g.abandoned&&g.room==='outside');
    const toSpawn=Math.min(count,Math.max(0,maxActive-existingAbandoned.length));
    if(toSpawn<=0)return [];
    const pool=this.ABANDONED_POOL.filter(id=>typeof ITEMS!=='undefined'&&ITEMS[id]);
    if(!pool.length)return [];
    const spawned=[];
    const candidates=this.ABANDONED_SPOTS.slice();
    for(let s=0;s<candidates.length&&spawned.length<toSpawn;s++){
      const spot=candidates[(curDay*3+s)%candidates.length];
      if(S.groundItems.some(o=>o.room==='outside'&&Math.hypot(o.x-spot.x,o.z-spot.z)<1.2))continue;
      if(typeof B!=='undefined'&&B.some(b=>b&&b.int&&Math.abs(spot.x-b.x)<b.w/2+.4&&Math.abs(spot.z-b.z)<b.d/2+.4))continue;
      const itemId=pool[(curDay*7+s*5+S.groundItems.length)%pool.length];
      const it=ITEMS[itemId];
      S.dropSequence=(S.dropSequence||0)+1;
      const entry={
        id:'abnd-'+S.dropSequence,
        room:'outside',
        x:spot.x,
        z:spot.z,
        itemId,
        fresh:it&&it.food&&it.perish?Math.round(50+((curDay*17+s*11)%40)):undefined,
        abandoned:true,
        spawnedDay:curDay
      };
      S.groundItems.push(entry);
      spawned.push(entry);
    }
    return spawned;
  },
  draw(list,project){
    for(const item of this.nearby())list.push([item.z,()=>{
      const p=project(item.x,item.z);if(!p)return;
      ctx.save();ctx.textAlign='center';ctx.font='20px system-ui';
      ctx.fillText(this.iconFor(item.itemId),p[0],p[1]);ctx.restore();
    }]);
  }
};

function serviceHome(){
  const current=activeHomeLocationId();
  if(current)return current;
  const id=HOME.activePropId();
  return ['owner','tenant'].includes(S.homeSys.props[id]?.role)?id:'cuarto_p2';
}

const CERO_DESKTOP={
  open(){
    const fid=serviceHome();
    const online=fn=>()=>{
      if(!homePower(fid))return 'Sin electricidad. Revisa los servicios de tu vivienda.';
      if(!homeNet(fid))return 'Sin conexión. Visita la Torre Consorcio Cero en el Centro.';
      fn();return '';
    };
    show({n:'💻 CeroBook',o:()=>[
      ['💼 Trabajo remoto',()=>remoteWork(fid,true)],
      ['🎓 Aula virtual',online(()=>eduDlg(true))],
      ['🛒 Tienda y pedidos',online(()=>PHYS.openOnlineShopApp())],
      ['📰 Diario Cero',online(()=>LIFE.openNewsPortal(''))],
      ['🔌 Contratos y reclamos',online(()=>CERO_SERVICES.open(fid))],
      ['📊 Mis finanzas',()=>'Efectivo $'+S.m+' · Banco $'+S.bank+' · Factura pendiente $'+(S.bill||0)]
    ]},'Escritorio · '+(homePower(fid)?homeNet(fid)?'En línea':'Sin internet':'Sin electricidad'));
  }
};

const CERO_SERVICES={
  names:{luz:'Luz',agua:'Agua',net:'Internet'},
  status(kind,fid){
    if(S.util[kind]!=='legal')return 'Falta contratar el servicio';
    if(S.utilityDebt?.suspended)return 'Suspensión por deuda. Revisa la factura';
    const available=kind==='net'?homeNet(fid):kind==='luz'?homePower(fid):hasWater(fid==='apto_ciudad'?'ciudad':'barrio',true);
    return available?'Servicio disponible':'Incidencia en revisión';
  },
  claim(kind,fid){
    if(S.util[kind]!=='legal')return 'Primero abre un contrato de '+this.names[kind]+'.';
    const tickets=S.serviceClaims||=[];
    let ticket=tickets.find(t=>t.kind===kind&&t.fid===fid&&!t.closed);
    if(!ticket){
      ticket={id:tickets.length+1,kind,fid,day:S.d};
      tickets.push(ticket);save();
    }
    return 'Reclamo #'+ticket.id+' · '+this.names[kind]+' · '+this.status(kind,fid);
  },
  open(fid=serviceHome()){
    const homes=Object.values(HOME.ensure().props).filter(p=>['owner','tenant'].includes(p.role));
    const ops=[['📄 Abrir contrato o mejorar servicios',()=>{utilDlg(fid);return ''}],
      ['📡 Revisar medidor y denunciar conexiones ajenas',()=>{NEIGHBOR_UTILS.openHome();return ''}]];
    for(const home of homes)if(home.id!==fid)
      ops.push(['Cambiar a '+home.n,()=>{this.open(home.id);return ''}]);
    if(S.bill>0)ops.push(['Pagar factura CERO $'+S.bill,payBill]);
    for(const [kind,name] of Object.entries(this.names))
      ops.push(['Reclamar · '+name,()=>this.claim(kind,fid)]);
    for(const t of (S.serviceClaims||[]).slice().reverse()){
      if(t.closed)continue;
      ops.push(['Consultar #'+t.id+' · '+this.names[t.kind],()=>{
        const status=this.status(t.kind,t.fid);
        show({n:'Reclamo #'+t.id,o:()=>[
          ['Cerrar reclamo',()=>{t.closed=S.d;save();this.open(fid);return ''}],
          ['Volver',()=>{this.open(fid);return ''}]
        ]},this.names[t.kind]+' · Día '+t.day+' · '+status);
        return '';
      }]);
    }
    show({n:'Servicios CERO · Atención al cliente',o:()=>ops},
      (S.homeSys.props[fid]?.n||'Vivienda')+'\n'+Object.entries(this.names).map(([k,n])=>n+' · '+this.status(k,fid)).join('\n'));
  }
};
