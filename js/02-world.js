// ISLA CERO — 02: Edificios, 23 interiores transitables, vehículos y economía base
// ---------- Mundo (4 Distritos) e Interiores ----------
const CO=[],FP=[],ST=[],MOBJ=[],B=[],pl={x:0,z:6,fx:1,mv:0};let sd=7,inBld=null,upFloor=null,retPos=null,fadeA=0;const RN=()=>(sd=sd*16807%2147483647)/2147483647;
const LANDMARK_HEIGHT={cuarto:5.8,pension_palma:6.1,torres_sur:8.4,
  academia:6.3,ayuntamiento:8.2,consorcio:15.2,banco:9.2,
  comisaria:7.1,clinica:7.5,mirador:12.4,galeria:7.1,
  hotel:11.2,casino:7.6,club_vip:7.4};
const BARRIO_SITE_LAYOUT={
  rosa:{cell:'barrio_p017',x:-13,z:-10},
  taller:{cell:'barrio_p038',x:17,z:-13},
  banca:{cell:'barrio_p037',x:16,z:-22},
  nuevo:{cell:'barrio_p016',x:-13,z:-23},
  botica:{cell:'barrio_p012',x:-23,z:9},
  pawn:{cell:'barrio_p045',x:27,z:-13},
  coop:{cell:'barrio_p048',x:27,z:17},
  mybiz:{cell:'barrio_p002',x:-33,z:-23},
  barber:{cell:'barrio_p042',x:17,z:27},
  panaderia:{cell:'barrio_p021',x:-13,z:27},
  colmado_esquina:{cell:'barrio_p007',x:-35,z:27},
  cerotech:{cell:'barrio_p008',x:-23,z:-33},
  drink_sur:{cell:'barrio_p056',x:27,z:34},
  casa_barrio:{cell:'barrio_p041',x:17,z:17}
};
const BARRIO_LAYOUT_MOVES=[];
function barrioStreetSide(x,z,w,d){
  const distanceToInterval=(value,min,max)=>value<min?min-value:value>max?value-max:0;
  const faces=[
    {side:'north',distance:distanceToInterval(z+d/2,-5.6,-3.6)},
    {side:'south',distance:distanceToInterval(z-d/2,3.6,5.6)},
    {side:'east',distance:distanceToInterval(x+w/2,-5.6,-3.6)},
    {side:'west',distance:distanceToInterval(x-w/2,3.6,5.6)}
  ];
  faces.sort((a,b)=>a.distance-b.distance);
  return faces[0].side;
}
const CENTRAL_FACADES={
  academia:['campus','INSTITUTO TÉCNICO CERO','#254477','#f3e7c4'],
  ayuntamiento:['civic','AYUNTAMIENTO','#245566','#fff0ca'],
  consorcio:['office','CONSORCIO CERO','#142b49','#8ed8df'],
  banco:['civic','BANCO DE CERO','#124568','#eee4ce'],
  cafe:['market','CAFÉ CRISTAL','#7c3529','#f5d8a0'],
  comisaria:['civic','POLICÍA METROPOLITANA','#173468','#e7eef9'],
  armeria:['shop','ARMERÍA OFICIAL','#33413e','#cab994'],
  clinica:['pharmacy','CLÍNICA CONSORCIO','#006360','#e9f8f5'],
  npc_home_ciudad:['residence','RESIDENCIAL MIRADOR','#614335','#f0ddbd'],
  comedor:['market','COMEDOR EJECUTIVO','#993d24','#fff0cf'],
  minimarket_centro:['market','MINI MARKET CENTRAL','#225339','#e8ebbe'],
  galeria:['office','GALERÍA NORTE','#354169','#efd4a4'],
  club_vip:['night','NEÓN CERO','#451758','#ed83cc'],
  cine_centro:['cinema','CINE TEATRO CERO','#862333','#ffd37a']
};
function applyCentralFacade(int){
  if(!int||int.nativeFacade||!CENTRAL_FACADES[int.id])return;
  const [kind,label,trim,frame]=CENTRAL_FACADES[int.id];
  int.nativeFacade={kind,label,trim,frame,central:true};
}
function bld(x,z,w,d,h,col,name,info,o,int,sty,bg){
applyCentralFacade(int);
const entrySideAuthored=!!(int&&['north','south','east','west'].includes(int.entrySide));
const layout=int&&int.id&&((sty||'barrio')==='barrio')?BARRIO_SITE_LAYOUT[int.id]:null;
if(layout){
  const from={x,z},dx=layout.x-x,dz=layout.z-z;
  if(dx||dz){
    for(const wall of int.walls||[]){wall[0]+=dx;wall[2]+=dx;wall[1]+=dz;wall[3]+=dz}
    if(int.st)int.st.forEach(item=>{item.x+=dx;item.z+=dz});
    BARRIO_LAYOUT_MOVES.push({
      id:int.id,from,to:{x:layout.x,z:layout.z},dx,dz,w,d,
      staffNames:[...new Set((int.st||[]).map(item=>item.seller).filter(Boolean))]
    });
  }
  x=layout.x;z=layout.z;int.siteCellId=layout.cell;
}
h=Math.max(h,LANDMARK_HEIGHT[int&&int.id]||0,/residencial mirador/i.test(name)?12.4:0);const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,b={x,z,w,d,h,col,n:name,i:info,o,r:RN(),int:int||null,open:0,sty:sty||'barrio',bg:!!bg,_entrySideAuthored:entrySideAuthored};B.push(b);if(bg)return b;const footprint=[x0,z0,x1,z1];footprint.modelOwner=b;b._footprintRect=footprint;FP.push(footprint);
if(!int){const r=[x0,z0,x1,z1];r.modelOwner=b;b._collisionRect=r;CO.push(r);return b}
if(int.openAir){
  b.openAir=true;b.open=1;b._wallCollisionRects=[];b._wallEntrySide='open';
  if(int.st)int.st.forEach(s=>{s.b=b;s.outdoor=1;if(s.sol){const r=[s.x-s.w/2,s.z-s.d/2,s.x+s.w/2,s.z+s.d/2];r.modelOwner=s;s._collisionRect=r;CO.push(r);MOBJ.push(s)}if(s.o)ST.push(s)});
  return b;
}
const inBarrio=(sty||'barrio')==='barrio'&&x-w/2>=-38&&x+w/2<=38&&z-d/2>=-38&&z+d/2<=38,
side=inBarrio?barrioStreetSide(x,z,w,d):['north','south','east','west'].includes(int.entrySide)?int.entrySide:'north';
reorientBuildingEntry(b,side);
for(const wall of int.walls||[]){
  const rect=wall.slice(0,4);
  rect.modelOwner=b;
  CO.push(rect);
}
// Reserve the back aisle before registering the counter's collision rectangle.
for(const item of int.st||[]){
  if(!item.sol||!item.seller||!['counter','desk','grille','pump','bench'].includes(item.k))continue;
  const axis=item.w>=item.d?'z':'x',half=axis==='z'?item.d/2:item.w/2;
  const limit=(axis==='z'?d:w)/2-half-1.32;
  if(limit<=0||int.id==='clinica')continue;
  const target=b[axis]+Math.max(-limit,Math.min(limit,item[axis]-b[axis]));
  const next={...item,[axis]:target};
  if(!int.st.some(other=>other!==item&&other.sol&&
    Math.abs(other.x-next.x)<(next.w+other.w)/2&&Math.abs(other.z-next.z)<(next.d+other.d)/2))
    item[axis]=target;
}
if(int.st)int.st.forEach(s=>{s.b=b;if(s.sol){const r=[s.x-s.w/2,s.z-s.d/2,s.x+s.w/2,s.z+s.d/2];r.modelOwner=s;s._collisionRect=r;CO.push(r);MOBJ.push(s)}if(s.o)ST.push(s)});return b}
function reorientBuildingEntry(b,side){
if(!b||!b.int||b.int.openAir||!['north','south','east','west'].includes(side))return false;
if(b._wallEntrySide===side)return true;
for(const old of b._wallCollisionRects||[]){const index=CO.indexOf(old);if(index>=0)CO.splice(index,1)}
const x=b.x,z=b.z,w=b.w,d=b.d,x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,t=.28;
const dw=Math.max(.5,Math.min(b.int.dw||1.9,(side==='north'||side==='south'?w:d)-2*t));
b.int.entrySide=side;b.int.dw=dw;
const walls=[],push=(a,b0,c,d0)=>{const rect=[a,b0,c,d0];rect.modelOwner=b;walls.push(rect);CO.push(rect)};
const splitX=(lo,hi,za,zb)=>{if(x-dw/2>lo)push(lo,za,x-dw/2,zb);if(x+dw/2<hi)push(x+dw/2,za,hi,zb)};
const splitZ=(lo,hi,xa,xb)=>{if(z-dw/2>lo)push(xa,lo,xb,z-dw/2);if(z+dw/2<hi)push(xa,z+dw/2,xb,hi)};
if(side==='south')splitX(x0,x1,z0,z0+t);else push(x0,z0,x1,z0+t);
if(side==='north')splitX(x0,x1,z1-t,z1);else push(x0,z1-t,x1,z1);
if(side==='west')splitZ(z0,z1,x0,x0+t);else push(x0,z0,x0+t,z1);
if(side==='east')splitZ(z0,z1,x1-t,x1);else push(x1-t,z0,x1,z1);
b._wallCollisionRects=walls;b._wallEntrySide=side;
return true;
}
function bldAt(x,z,pad=0){for(const b of B){if(!b.int)continue;if(x>b.x-b.w/2-pad&&x<b.x+b.w/2+pad&&z>b.z-b.d/2-pad&&z<b.z+b.d/2+pad)return b}return null}
let _intBldsCache=null,_intBldsLen=-1;
let _activeOccBlds=null;
function setActiveOcclusionWindow(cx,cz){
  if(_intBldsLen!==B.length){_intBldsCache=B.filter(b=>b&&b.int&&!b.openAir);_intBldsLen=B.length}
  const out=[];
  for(let i=0;i<_intBldsCache.length;i++){
    const b=_intBldsCache[i];
    if(Math.abs(b.x-cx)<74&&Math.abs(b.z-cz)<86)out.push(b);
  }
  _activeOccBlds=out;
}
function buildingOccludesSegment(x1,z1,x2,z2){
if(_intBldsLen!==B.length){_intBldsCache=B.filter(b=>b&&b.int&&!b.openAir);_intBldsLen=B.length;_activeOccBlds=null}
const list=_activeOccBlds||_intBldsCache;
const dx=x2-x1,dz=z2-z1,eps=1e-6,minX=x1<x2?x1:x2,maxX=x1>x2?x1:x2,minZ=z1<z2?z1:z2,maxZ=z1>z2?z1:z2;
const absDx=dx<0?-dx:dx,absDz=dz<0?-dz:dz;
for(let i=0;i<list.length;i++){
  const b=list[i],hw=b.w*.5,hd=b.d*.5,x0=b.x-hw,x3=b.x+hw,z0=b.z-hd,z3=b.z+hd;
  if(maxX<x0||minX>x3||maxZ<z0||minZ>z3)continue;
  if(x1>x0+eps&&x1<x3-eps&&z1>z0+eps&&z1<z3-eps&&x2>x0+eps&&x2<x3-eps&&z2>z0+eps&&z2<z3-eps)continue;
  const open=b.open>.15,doorSide=b.int.entrySide||'north',halfDw=(b.int.dw||1.8)*.5;
  if(absDx>eps){
    let t=(x0-x1)/dx;
    if(t>eps&&t<1-eps){const z=z1+dz*t;if(z>=z0-eps&&z<=z3+eps&&!(open&&doorSide==='west'&&Math.abs(z-b.z)<halfDw))return true}
    t=(x3-x1)/dx;
    if(t>eps&&t<1-eps){const z=z1+dz*t;if(z>=z0-eps&&z<=z3+eps&&!(open&&doorSide==='east'&&Math.abs(z-b.z)<halfDw))return true}
  }
  if(absDz>eps){
    let t=(z0-z1)/dz;
    if(t>eps&&t<1-eps){const x=x1+dx*t;if(x>=x0-eps&&x<=x3+eps&&!(open&&doorSide==='south'&&Math.abs(x-b.x)<halfDw))return true}
    t=(z3-z1)/dz;
    if(t>eps&&t<1-eps){const x=x1+dx*t;if(x>=x0-eps&&x<=x3+eps&&!(open&&doorSide==='north'&&Math.abs(x-b.x)<halfDw))return true}
  }
}
return false}

bld(11.5,-31.5,6.5,3,3.2,'#6a4c93','Esquina de los muchachos','Mikey y los suyos vigilan esta esquina.');B[B.length-1].o=null;
bld(7.5,8.5,3,1.5,2.5,'#2a9d8f','Parada de bus','Una banca bajo un techo de zinc. Pasan guaguas, carros públicos (conchos) y motoconchos.',()=>[['🚌 Transporte Público (Guagua $0.50 / Concho $1 / Motoconcho $1.50)',()=>{transitDlg();return ''}],['Dormir en la banca (riesgo)',sleepStreet],...(S.task?taskOpts('Parada de bus'):[['Hacer carrera / encargo desde la parada',startTaxi]])]);
bld(-13,-10,8,6,4,'#f4a261','Colmado de Rosa','El colmado huele a café y fritura.',null,{id:'rosa',nativeFacade:{kind:'market',label:'COLMADO DE ROSA',trim:'#a42f25',frame:'#fff0cc'},fl:'tile',wc:'#f7e7ce',dw:2,st:[
{k:'counter',n:'Mostrador de Rosa',seller:'Doña Rosa',i:'Frituras calientes, café, comida criolla, paraguas, recargas de datos y libreta de fiado.',x:-13.2,z:-10.6,w:3.6,d:.9,h:1.05,c:'#a47148',sol:1,o:()=>[[`Fritura $${p(ITEMS.fritura.c)} (+25 hambre)`,()=>buyRosa(ITEMS.fritura.c,'h',25,'Comes una fritura. Rosa anota todo en su libreta.')],[`Comida criolla $${p(ITEMS.plato_criollo.c)} (+55)`,()=>buyRosa(ITEMS.plato_criollo.c,'h',55,'Un plato completo. Casi te sientes persona.')],[`🥡 Para llevar: Fritura $${p(ITEMS.fritura.c)} (al inventario)`,()=>buyItem('fritura')],[`🥡 Para llevar: Comida criolla $${p(ITEMS.plato_criollo.c)} (al inventario)`,()=>buyItem('plato_criollo')],[`Beber agua potable aquí $${p(ITEMS.funda_agua.c)} (+28 sed)`,()=>buyDrinkHere('funda_agua')],[`💧 Funda de agua potable $${p(ITEMS.funda_agua.c)} (500 ml)`,()=>buyItem('funda_agua')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)} (600 ml)`,()=>buyItem('botella_agua')],[`🚰 Comprar/llenar botellón $${p(ITEMS.botellon_agua.c)} (18.9 L)`,()=>buyWaterContainer('botellon_agua')],[`♻️ Recargar botellón $${p(5)} (18.9 L)`,()=>refillWaterContainer('botellon_agua')],[`🧴 Comprar/llenar galón $${p(ITEMS.galon_agua.c)} (18.9 L potable)`,()=>buyWaterContainer('galon_agua')],[`♻️ Recargar galón $${p(4)} (18.9 L potable)`,()=>refillWaterContainer('galon_agua')],[`🪣 Comprar/llenar cubeta $${p(ITEMS.cubeta_agua.c)} (10 L · no potable)`,()=>buyWaterContainer('cubeta_agua')],[`🪣 Recargar cubeta $${p(1.5)} (agua no potable)`,()=>refillWaterContainer('cubeta_agua')],[`☂️ Comprar Paraguas plegable $${p(18)}`,()=>buyItem('paraguas')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],[`🦴 Premio / Galleta animal $${p(ITEMS.golosina_mascota.c)}`,()=>buyItem('golosina_mascota')],['🛒 Ingredientes, Cerveza/Ron y Vape/Cigarrillos',()=>{marketSuppliesDlg('food');return ''}],[`📡 Recargar Datos Móviles CERO-TEL`,()=>{dataPackDlg('Colmado de Rosa');return ''}],[`🔌 Cargar batería CERO-TEL ($2 · 100%)`,()=>chargePhone(2,'Colmado de Rosa')],[`Comprar Café artesanal $${p(18)} (comercio legal)`,()=>buyItem('cafe_grano')],[`Comprar Artesanía $${p(14)} (comercio legal)`,()=>buyItem('artesania')],...(S.fiado>0?[[`Pagar fiado a Rosa ($${S.fiado})`,payFiado]]:[]),...(!S.task?[['Pedir encargo (reparto del colmado)',startDeliv]]:[])]},
{k:'fridge',n:'Nevera',i:'Nevera zumbando con bebidas frías.',x:-10.1,z:-10.2,w:1.1,d:.9,h:2.1,c:'#e0f2fe',sol:1,o:()=>[[`💧 Beber agua fría aquí $${p(ITEMS.agua.c)} (+35 sed)`,()=>buyDrinkHere('agua')],[`🥤 Beber refresco aquí $${p(ITEMS.refresco.c)} (+30 sed, +8 energía)`,()=>buyDrinkHere('refresco')],[`🥡 Llevar Agua fría $${p(ITEMS.agua.c)} (al inventario)`,()=>buyItem('agua')],[`🥡 Llevar Refresco $${p(ITEMS.refresco.c)} (al inventario)`,()=>buyItem('refresco')]]},
{k:'slot',n:'Tragamonedas de Rosa',i:'Maquinita de frutas del colmado (requiere luz activa).',x:-15.9,z:-10.1,w:.85,d:.8,h:1.55,c:'#e63946',sol:1,o:()=>[['🎰 Jugar Tragamonedas ($5 / $15 / $30)',()=>{slotDlg('rosa','Colmado de Rosa',0);return ''}]]},
{k:'speaker',n:'Bocina',i:'Suena música del barrio.',x:-15.9,z:-11.9,w:.85,d:.8,h:1.4,c:'#2b2d42',sol:1},
{k:'door',n:'Trastienda de Rosa',i:'Almacén trasero y libreta de gastos del colmado.',x:-16.2,z:-8.6,w:.85,d:.85,h:1.85,c:'#7f5539',sol:1,o:()=>[['Entrar a la trastienda',()=>{enterFloor('rosa_back');return ''}]]},
{k:'table',n:'Mesita',x:-10.2,z:-8.4,w:1.05,d:.85,h:.72,c:'#c68642',sol:1}]});
const CHINO_CAR_JOBS=[
  {part:'Diagnóstico y desmontaje',work:'revisar averías y desmontar el capó',detail:'Capó levantado; motor, radiador y cableado quedan a la vista.'},
  {part:'Motor y refrigeración',work:'cambiar correas, sellar el radiador y ajustar el motor',detail:'Motor reparado; falta montar el sistema de frenos.'},
  {part:'Frenos y suspensión',work:'renovar frenos y alinear la suspensión',detail:'Frenos y suspensión listos; la batería y el cableado siguen abiertos.'},
  {part:'Batería y cableado',work:'instalar batería, fusibles y cableado',detail:'Tablero eléctrico encendido; los emisores aún están sin calibrar.'},
  {part:'Emisores de levitación',work:'montar bobinas y calibrar los emisores',detail:'El campo de levitación ya responde; faltan carrocería y pintura.'},
  {part:'Carrocería y prueba final',work:'cerrar el capó, pintar paneles y probar el carro',detail:'Paneles instalados; solo falta la prueba de entrega.'}
];
function chinoCarStep(){
  if(!Number.isInteger(S.st.chinoCarStep))S.st.chinoCarStep=Math.max(0,Math.min(CHINO_CAR_JOBS.length-1,Math.floor((S.st.chinoCarProg||0)*CHINO_CAR_JOBS.length/100)));
  return S.st.chinoCarStep;
}
function chinoCarOptions(){
  const step=chinoCarStep(),job=CHINO_CAR_JOBS[step],progress=Math.round(step*100/CHINO_CAR_JOBS.length);
  return [
    [`🔧 ${job.part} (2h · +$24 · ${progress}%)`,()=>{
      if(S.e<16)return 'Estás muy cansado para trabajar en el carro.';
      return timedJob(job.part,120,()=>{
      S.e=Math.max(0,S.e-14);S.y=Math.max(0,S.y-8);S.m+=24;
      anm(pl,'wrench',2.5);
      if(typeof HUELLA!=='undefined')HUELLA.practice('mec','taller_car',{diff:2,tool:1});

      S.st.chinoCarStep=step+1;
      S.st.chinoCarProg=Math.round(S.st.chinoCarStep*100/CHINO_CAR_JOBS.length);
      if(S.st.chinoCarStep>=CHINO_CAR_JOBS.length){
        S.st.chinoCarStep=0;S.st.chinoCarProg=0;S.st.chinoCarN=(S.st.chinoCarN||0)+1;
        S.m+=35;addR('Chino, mecánico',6);H('m',3);
        news('Entregaron un carro reparado en Taller de Chino.');
        return '🎉 Carro reparado, probado y entregado. Bono de entrega +$35 (total +$59). Chino recibe otro vehículo con averías.';
      }
      return `Terminaste de ${job.work} (+$24). Reparación al ${S.st.chinoCarProg}%. Próximo trabajo: ${CHINO_CAR_JOBS[S.st.chinoCarStep].part}.`;
      })
    }],
    ['👀 Inspeccionar piezas y estado',()=>`Vehículo de cliente #${(S.st.chinoCarN||0)+1} en plataforma de calibración.\nProgreso: ${progress}%.\nTrabajo actual: ${job.part}.\n${job.detail}\nPendiente: ${CHINO_CAR_JOBS.slice(step).map(j=>j.part).join(', ')}.`]
  ];
}
bld(13,-10,10,6,4,'#457b9d','Taller de Chino','Olor a aceite y radio a todo volumen.',null,{id:'taller',nativeFacade:{kind:'garage',label:'TALLER DE CHINO',trim:'#203b53',frame:'#e9b343'},fl:'cement',wc:'#d4dce3',dw:3.4,st:[
{k:'bench',n:'Banco de taller',i:'Herramientas, llaves y piezas cubiertas de grasa.',x:13,z:-11.8,w:3.4,d:1,h:1,c:'#4a5568',sol:1,o:()=>[[`Trabajar turno 4h (+$${wage()}${S.edu.courses.mec?' · Mecánico Certificado':''})`,work],...(S.st.jobEmployer==='wb_taller_sur'?[['🤝 Volver al taller de Chino',()=>{S.st.jobEmployer='wb_taller';return 'Chino acepta tu regreso al taller.'}]]:[]),['🚗 Modificaciones y Mejoras de Vehículo (Estación Taller)',()=>{craftDlg('veh','taller_mecanico');return ''}],['🛠️ Banco de Fabricación (Herramientas / Armas CQC)',()=>{craftDlg('tool','taller_mecanico');return ''}],...(typeof dismantleDlg==='function'?[['♻️ Desarmar objetos en chatarra / piezas',()=>{dismantleDlg();return ''}]]:[]),...(typeof scavengeScrap==='function'?[['🔩 Buscar chatarra en el patio del taller (1/día)',()=>scavengeScrap('taller','Taller de Chino')]]:[])]},
{k:'pump',n:'Surtidor y mecánica',seller:'Chino, mecánico',i:'Diagnóstico de motor y emisores, kits de calibración, mejoras de levitación y vehículos usados.',x:16.6,z:-10.6,w:1.1,d:1,h:1.8,c:'#e63946',sol:1,o:()=>[[S.moto?`Gasolina moto $${p(12)} (+50)`:'Comprar moto usada $650',S.moto?refuel:buyMoto],[S.car?`Gasolina carro $${p(18)} (+50)`:'Comprar sedán usado $2400',S.car?refuelC:buyCar],...(S.moto||S.car?[['🎨 Pintura, turbo y levitación',()=>{vehModDlg();return ''}],...workshopServiceOptions()]:[]),[`Comprar bidón gasolina $${p(16)}`,()=>buyItem('bidon')],[`Comprar cuarto aceite $${p(14)}`,()=>buyItem('aceite')],[`Comprar kit de calibración $${p(18)}`,()=>buyItem('parche')],[`🔧 Destornillador aislado $${p(18)}`,()=>buyItem('destornillador')],[`⚡ Alicate electricista $${p(28)}`,()=>buyItem('alicate')],[`Papeles y seguro $${p(45)}`,()=>buyItem('papeles')],['🔩 Piezas de Crafteo y Chatarra',()=>{marketSuppliesDlg('parts');return ''}],...(typeof shopSellOptions==='function'?shopSellOptions('taller','Taller de Chino','Chino, mecánico'):[])]},
{k:'hover_parts',n:'Módulos antigravedad',i:'Bobinas, emisores y reguladores recuperados.',x:9.4,z:-11.5,w:1.1,d:1.1,h:1.1,c:'#222222',sol:1},
{k:'carlift',n:'Carro en reparación',i:'Sedán levitante de cliente: motor, frenos, batería, emisores y carrocería requieren trabajo.',x:13,z:-9.6,w:2.9,d:1.4,h:1.95,c:'#b91c1c',sol:1,o:chinoCarOptions},
{k:'stairs',n:'Altillo de repuestos',i:'Escalera al almacén de piezas y oficina de Chino.',x:9.1,z:-8.8,w:1.2,d:1.1,h:1.9,c:'#64748b',sol:1,o:()=>[['Subir al altillo y almacén',()=>{enterFloor('taller_back');return ''}]]}]});
bld(-13,11,9,6,5,'#e9c46a','Casa de cuartos','Se alquilan cuartos. Pagar tarde no se perdona.',null,{id:'cuarto',fl:'wood',wc:'#f3e2c3',dw:2,st:[
{k:'desk',n:'Recepción y Alquiler (Casera)',seller:'Doña Lourdes, casera',i:'Aquí se paga la semana del cuarto y se entregan las llaves del 2.º piso.',x:-10.3,z:9.4,w:2.1,d:.9,h:.95,c:'#8d5524',sol:1,o:()=>[['Alquilar cuarto 7 días $45',rent]]},
{k:'stairs',n:'Escalera 2.º Piso',i:'Sube a tu habitación privada, baño compartido y pasillo.',x:-16.1,z:9.2,w:1.5,d:1.3,h:2.1,c:'#8d5524',sol:1,o:()=>[['Subir al 2.º Piso (Tu cuarto y baño)',()=>{if(S.rent<S.d)return '🔒 La casera cambió el candado del 2.º piso. Paga $45 en recepción para volver a entrar a tu cuarto.';enterFloor('cuarto_p2');return ''}]]},
{k:'sofa',n:'Sofá de espera',i:'Sala común de la entrada de Casa de cuartos.',x:-15.9,z:12.1,w:2.0,d:.9,h:.55,c:'#b07d4f',sol:1},
{k:'nightstand',n:'Mesita de pasillo',i:'Una mesita vieja con avisos de la casera.',x:-14.1,z:12.2,w:.75,d:.65,h:.65,c:'#a47148',sol:1},
{k:'plant',n:'Planta de entrada',i:'Maceta junto a la recepción.',x:-9.5,z:12.4,w:.7,d:.7,h:1.2,c:'#2a9d8f',sol:1}]});
bld(13,-24,5.4,4,3.2,'#ffd166','Banca de Lotería','Doña Mireya, la banquera, anota números en su libreta. «Hoy sale, mi amor.»',null,{id:'banca',nativeFacade:{kind:'shop',label:'BANCA DE LOTERÍA',trim:'#9f272d',frame:'#fff2bf'},fl:'banca',wc:'#fff4cc',dw:1.8,st:[
{k:'grille',n:'Ventanilla de Lotería',seller:'Doña Mireya',i:'Doña Mireya anota números y vende recargas de datos móviles.',x:13.4,z:-24.3,w:2.8,d:.85,h:1.05,c:'#d4a373',sol:1,o:()=>[[`Jugar quiniela $${p(10)} (sorteo mañana)`,bet],['Cobrar premio',cobrar],['📡 Comprar Paquete de Datos Móviles',()=>{dataPackDlg('Banca de Lotería');return ''}],['🔫 Asaltar la banca (alto riesgo)',()=>robShop('banca','Banca de Lotería',75)]]},
{k:'slot',n:'Tragamonedas Banca',i:'Maquinita de apuestas junto a la ventanilla.',x:14.95,z:-23.2,w:.85,d:.8,h:1.55,c:'#d97706',sol:1,o:()=>[['🎰 Jugar Tragamonedas ($5 / $15 / $30)',()=>{slotDlg('banca','Banca de Lotería',0);return ''}]]}]});
bld(-12,-22,6.4,4.6,3.4,'#ff7b54','Colmado El Nuevo','Reggaetón bajito y neveras zumbando.',null,{id:'nuevo',nativeFacade:{kind:'market',label:'COLMADO EL NUEVO',trim:'#165d62',frame:'#fff0cf'},fl:'check',wc:'#fde4d2',dw:1.8,st:[
{k:'counter',n:'Mostrador El Nuevo',seller:'Tito, colmadero',theft:()=>[['🤏 Hurtar botella/mercancía (sin vendedor · sigilo)',()=>stealShop('nuevo','licor','Colmado El Nuevo')]],i:'Frituras, mangú recién hecho y recargas móviles.',x:-12.35,z:-22.9,w:2.5,d:.85,h:1,c:'#e07a5f',sol:1,o:()=>[[`Fritura $${p(ITEMS.fritura.c)} (+22)`,()=>buy(ITEMS.fritura.c,'h',22,'Fritura calientita.')],[`Mangú con salami $${p(ITEMS.mangu.c)} (+45)`,()=>buy(ITEMS.mangu.c,'h',45,'Mangú completo. Hoy se come.')],[`🥡 Para llevar: Mangú $${p(ITEMS.mangu.c)} (al inventario)`,()=>buyItem('mangu')],[`Beber agua potable aquí $${p(ITEMS.funda_agua.c)} (+28 sed)`,()=>buyDrinkHere('funda_agua')],[`💧 Funda de agua potable $${p(ITEMS.funda_agua.c)}`,()=>buyItem('funda_agua')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)}`,()=>buyItem('botella_agua')],[`🚰 Comprar/llenar botellón $${p(ITEMS.botellon_agua.c)}`,()=>buyWaterContainer('botellon_agua')],[`♻️ Recargar botellón $${p(5)}`,()=>refillWaterContainer('botellon_agua')],[`🧴 Comprar/llenar galón $${p(ITEMS.galon_agua.c)}`,()=>buyWaterContainer('galon_agua')],[`♻️ Recargar galón $${p(4)}`,()=>refillWaterContainer('galon_agua')],[`🪣 Cubeta no potable $${p(ITEMS.cubeta_agua.c)}`,()=>buyWaterContainer('cubeta_agua')],[`📡 Recargar Datos Móviles`,()=>{dataPackDlg('Colmado El Nuevo');return ''}],['🤏 Hurtar botella/mercancía (sigilo)',()=>stealShop('nuevo','licor','Colmado El Nuevo')],['🔫 Asaltar Colmado El Nuevo',()=>robShop('nuevo','Colmado El Nuevo',65)]]},
{k:'slot',n:'Tragamonedas El Nuevo',i:'Máquina de frutas conectada a la luz enganchada.',x:-9.68,z:-20.48,w:.85,d:.8,h:1.55,c:'#f59e0b',sol:1,o:()=>[['🎰 Jugar Tragamonedas ($5 / $15 / $30)',()=>{slotDlg('nuevo','Colmado El Nuevo',0);return ''}]]},
{k:'fridge',n:'Nevera fría',i:'Agua fría y bebidas.',x:-14.46,z:-21.93,w:.8,d:1,rot:90,h:1.95,c:'#dbeafe',sol:1,o:()=>[[`Beber agua fría aquí $${p(2)} (+35 sed)`,()=>buyDrinkHere('agua',p(2))],[`Llevar Agua fría $${p(2)}`,()=>buyItemAtPrice('agua',p(2))]]}]});
function bet(){const c=p(10);if(S.bet)return 'Ya jugaste. El sorteo es mañana.';if(S.m<c)return 'No tienes con qué jugar.';S.m-=c;S.bet=c;return 'Mireya anota tu número en la libreta. «Mañana te cuento.»'}
function cobrar(){if(!S.prize)return 'No tienes premios por cobrar.';const g=S.prize;anm(pl,'cheer',3);S.m+=g;S.prize=0;news('Alguien se ganó la quiniela.');return `¡Cobras $${g}! La banca se alborota.`}
bld(13,11,6,5,3,'#48cae4','Baño público','Inodoro gratis, duchas y lavandería.',null,{id:'ducha',nativeFacade:{trim:'#167985',frame:'#e1f4f0'},walls:[[11.53,8.78,11.65,10.12,1.86,'#8ecad3'],[12.94,11.99,13.06,13.22,2.15,'#8ecad3']],fl:'bath',wc:'#daf4fc',dw:2.2,st:[
{k:'toilet',n:'Inodoro público',i:'Uso gratuito.',x:10.95,z:9.45,w:.85,d:1.05,h:.82,c:'#f8fafc',sol:1,o:()=>[['🚻 Usar el baño gratis',useToilet]]},
{k:'sink',n:'Lavamanos',i:'Agua para lavarte las manos.',x:15.33,z:10.92,w:.52,d:.78,rot:270,h:.9,c:'#f8fafc',sol:1,o:()=>[['Lavarse las manos',()=>{if(!hasWater('barrio',false))return 'No hay presión de agua.';adv(2);S.y=Math.min(100,S.y+3);return 'Te lavaste las manos.'}]]},
{k:'shower',n:'Cabina de ducha',i:'Agua tibia según la presión de Cero-Agua.',x:11.55,z:12.52,rot:180,w:1.7,d:1.3,h:2.2,c:'#48cae4',sol:1,o:()=>[[`Ducharte $${p(3)} (+higiene)`,()=>washPublic()]]},
{k:'shower',n:'Cabina 2',i:'Agua tibia según la presión de Cero-Agua.',x:14.45,z:12.52,rot:180,w:1.7,d:1.3,h:2.2,c:'#90e0ef',sol:1,o:()=>[[`Ducharte $${p(3)} (+higiene)`,()=>washPublic()]]}]});
bld(28,11,9,6.5,4.0,'#f4a261',S.home&&S.home.ownBarrio?`🏡 Casa de ${S.playerName||'Alex'}`:'Casa en Venta · Barrio Sur','Una casita de concreto con patio. Sin alquiler mensual si la compras, personalizable con muebles, electrodomésticos y cocina.',null,{id:'casa_barrio',fl:'wood',wc:'#fef3c7',dw:2.1,st:[
{k:'bed',n:'Tu Cama Propia',i:'Descansa sin pagar alquiler semanal.',x:24.8,z:8.9,w:2.0,d:1.4,h:.65,c:'#2563eb',sol:1,o:()=>[['🛌 Dormir en Tu Casa Propia',()=>sleepHome('casa_barrio')]]},
{k:'wardrobe',n:'Armario de Ropa',i:'Guarda y cambia tu vestimenta.',x:24.45,z:10.55,w:1.0,d:.75,h:1.85,c:'#78350f',sol:1,o:()=>[['👕 Abrir Armario de Ropa',()=>{closetDlg();return ''}]]},
{k:'stove',n:'Estufa / Cocina',i:'Prepara comidas caseras con gas o electricidad.',x:26.75,z:8.55,w:1.05,d:.8,h:.92,c:'#94a3b8',sol:1,o:()=>[['🍳 Estufa / Cocina Física (Preparar comidas)',()=>{craftDlg('cook','cocina');return ''}],...(S.inv.includes('tanque_gas')?[['🔥 Conectar Tanque de Gas GLP 3D aquí',()=>placeGasTankAtHome('casa_barrio')]]:[])]},
{k:'shelf',n:'Despensa / Alacena',i:'Almacenamiento seco de víveres, granos y enlatados (sin electricidad).',x:28.05,z:8.55,w:1.0,d:.75,h:1.45,c:'#b45309',sol:1,o:()=>[['🥫 Abrir Despensa / Alacena',()=>{pantryDlg('casa_barrio');return ''}],...(S.inv.includes('botellon_agua')?[['💧 Colocar Botellón de Agua 3D aquí',()=>placeBotellonAtHome('casa_barrio')]]:[])]},
{k:'fridge',n:'Nevera y Congelador',i:'Conserva alimentos refrigerados y congelados (requiere electricidad).',x:29.25,z:8.55,w:.95,d:.8,h:1.65,c:'#dbeafe',sol:1,o:()=>[['🧊 Abrir Nevera y Congelador',()=>{fridgeDlg('casa_barrio');return ''}]]},
{k:'desk',n:'Oficina PC y Personalización',i:'Trabajo remoto (pago al banco), servicios y modo diseño para colocar tus muebles y electrodomésticos.',x:31.1,z:8.8,w:1.85,d:.88,h:.92,c:'#1e3a8a',sol:1,o:()=>[['🎨 Personalizar Hogar y Posicionar Muebles/Electrodomésticos',()=>{if(typeof PHYS!=='undefined')PHYS.openHomeDesignDlg('casa_barrio');return ''}],['🕹️ Lluvia de cocos',()=>ACTIVITIES.run('arcade',{check:()=>homePower('casa_barrio')?'':'Se fue la luz.'})],['💻 Trabajo remoto freelance (pago a banco)',()=>remoteWork('casa_barrio')],['🔌 Panel Servicios (Luz/Agua/Internet)',()=>{utilDlg('casa_barrio');return ''}],['🏠 Mi Vivienda (Comprar Electrodomésticos y Expansiones)',()=>{if(typeof HOME!=='undefined')HOME.openMyHomeDlg('casa_barrio');return ''}],['🎓 Estudiar cursos online',()=>{eduDlg(true);return ''}]]},
{k:'bench',n:'Mesa de Trabajo Doméstica',i:'Fabrica y repara herramientas o utensilios en casa.',x:29.85,z:10.55,w:1.15,d:.72,h:.88,c:'#64748b',sol:1,o:()=>[['🛠️ Mesa de Trabajo Doméstica',()=>{craftDlg('tool','mesa_trabajo');return ''}]]},
{k:'chest',n:'Baúl Doméstico',i:'Guarda objetos generales, equipo y pertenencias bajo llave.',x:31.4,z:10.55,w:1.1,d:.72,h:.72,c:'#92400e',sol:1,o:()=>[['🧰 Abrir Baúl (14 esp)',()=>{stashDlg(14,'casa_barrio');return ''}]]},
{k:'door',n:'🚿 Puerta al Baño Privado',i:'Camina hacia esta puerta para entrar al baño sin abrir menús.',x:23.9,z:12.0,w:.7,d:1.2,h:2.1,c:'#0ea5e9',sol:0,o:()=>[['🚿 Entrar al Baño Privado',()=>{retPos={x:25.4,z:12.0};enterFloor('casa_bano');return ''}]]},
{k:'door',n:'🏗️ Puerta de Ampliaciones',i:'Accede a las ampliaciones construidas en tu vivienda (baño, cocina, oficina, garaje, cuarto, etc.).',x:32.1,z:12.0,w:.7,d:1.2,h:2.1,c:'#0d9488',sol:0,o:()=>{
  const exps=typeof HOME!=='undefined'&&HOME.syncExpansionFloors?HOME.syncExpansionFloors('casa_barrio'):[];
  if(exps.length){
    return exps.map(e=>[`🚪 Entrar a: ${e.name}`,()=>{retPos={x:30.6,z:12.0};enterFloor(e.flId);return ''}]);
  }
  if(typeof PHYS!=='undefined'&&PHYS.hasHomeExpansion('casa_barrio')){
    return [['🛏️ Entrar a la Ampliación',()=>{retPos={x:30.6,z:12.0};enterFloor('casa_extra');return ''}]];
  }
  return [['🏗️ Sin ampliaciones construidas',()=>'Aún no has construido ninguna ampliación. Abre Mi Vivienda en tu teléfono o escritorio para construir habitaciones, baño, cocina, oficina o garaje.']];
}}
]});
bld(-25,11,7,5.5,3.5,'#2a9d8f','Botica Doña Milagros','Remedios del barrio, tés curativos y ventas sin facturas abusivas.',null,{id:'botica',nativeFacade:{kind:'pharmacy',label:'BOTICA DOÑA MILAGROS',trim:'#116757',frame:'#daffef'},fl:'tile',wc:'#dcfce7',dw:2,st:[
{k:'counter',n:'Mostrador Botica',seller:'Doña Milagros',i:'Doña Milagros prepara remedios caseros y fía a gente seria del barrio.',x:-25,z:9.8,w:3.6,d:.9,h:1,c:'#059669',sol:1,o:()=>[
  [`Té de jengibre y limón $${p(6)} (cura fiebre)`,()=>treatBotica('ill','fiebre',6,'Doña Milagros te prepara un té bien caliente. La fiebre cede rápido.')],
  [`Sobada y venda $${p(12)} (cura golpes/cojera)`,()=>treatBotica('inj','golpe',12,'Te soba con mentol y te venda firme. Ya puedes caminar bien.')],
  [`Suero casero $${p(8)} (cura intoxicación)`,()=>treatBotica('ill','intox',8,'Suero de limón, sal y miel. Se te asienta el estómago.')],
  [`Botiquín casero $${p(18)} (al bolsillo)`,()=>buyItem('botiquin')],
  [`Suero oral $${p(8)} (al bolsillo)`,()=>buyItem('suero_oral')],
  [`Antipirético $${p(12)} (al bolsillo)`,()=>buyItem('antipiretico')],
  [`Jarabe para tos seca $${p(10)} (al bolsillo)`,()=>buyItem('jarabe_tos')],
  [`Vendaje estéril $${p(9)} (al bolsillo)`,()=>buyItem('vendaje')],
  [`Pócima de energía tropical $${p(34)} (2 días)`,()=>buyItem('posima_energia')],
  [`Pócima inmunológica $${p(42)} (3 días)`,()=>buyItem('posima_inmunidad')],
  [`Pócima nutricional $${p(30)} (2 días)`,()=>buyItem('posima_nutricion')],
  [`🧴 Champú antipulgas mascotas $${p(ITEMS.champu_mascota.c)}`,()=>buyItem('champu_mascota')],
  [`🩺 Kit veterinario básico $${p(ITEMS.botiquin_vet.c)}`,()=>buyItem('botiquin_vet')],
  [`🐾 Adopción y cuidado animal (Animalia)`,()=>{if(typeof ANIMALIA!=='undefined')ANIMALIA.openApp('adopt');return ''}],
  ...(!S.task?[['Repartir medicinas a un vecino (+$26)',startMedRun]]:[])]},
{k:'fridge',n:'Estante de Hierbas',i:'Frascos de mentol, alcanfor y remedios naturales.',x:-27.6,z:9.4,w:1,d:.8,h:1.9,c:'#10b981',sol:1}]});
bld(26,-10,7,5.5,3.6,'#7c3aed','Empeño El Gato','Compra y venta sin preguntas, mochilas, ropa y herramientas.',null,{id:'pawn',nativeFacade:{kind:'shop',label:'EMPEÑO EL GATO',trim:'#46256a',frame:'#efc566'},fl:'check',wc:'#ede9fe',dw:2,st:[
{k:'grille',n:'Mostrador El Gato',seller:'El Gato, empeñero',i:'El Gato compra objetos según tu reputación en la calle y vende mochilas, portátiles y equipo.',x:26,z:-10.4,w:3.4,d:.9,h:1.05,c:'#4c1d95',sol:1,o:()=>[['Abrir catálogo y ventas de El Gato',()=>{pawnDlg();return ''}],['💻 Comprar Portátil CeroBook ($165 · trabajo remoto/cursos)',()=>buyItem('laptop')],['🕶️ Préstamo rápido de barrio (El Gato)',()=>{if(typeof PHYS!=='undefined')PHYS.openLoansDlg();return ''}]]},
{k:'chest',n:'Perchero de Ropa',i:'Compra prendas o equípate las que ya posees.',x:23.4,z:-11.4,w:1.2,d:.8,h:1.2,c:'#6d28d9',sol:1,o:()=>[['🛍️ Abrir Tienda y Guardarropa',()=>{clothCatalogDlg(false);return ''}]]}]});
bld(26,22,7.4,5.5,3.8,'#0f766e','Cooperativa Popular del Sur','Banco comunitario de Barrio Sur: comisiones bajas (1% retiro, $0 transferencia) y tarjeta Coop-Card.',null,{id:'coop',nativeFacade:{kind:'shop',label:'COOPERATIVA DEL SUR',trim:'#0b4549',frame:'#ebf8f5'},fl:'tile',wc:'#ccfbf1',dw:2,st:[
{k:'grille',n:'Ventanilla Cooperativa Sur',seller:'Doña Elsa, cajera',i:'Cuenta comunitaria sin cuota mensual, retiros al 1% y tarjeta Coop-Card ($5).',x:26,z:20.8,w:3.6,d:.9,h:1.05,c:'#115e59',sol:1,o:()=>[['🏦 Abrir Cuenta Cooperativa Popular del Sur',()=>{bankDlg('coop');return ''}]]}]});
bld(-26,-24,7.5,5.5,3.8,'#ea580c','Local Comercial · Emprendimiento','Espacio comercial en Barrio Sur para montar tu propio puesto de chimi, colmado o lavadero con empleados.',null,{id:'mybiz',fl:'tile',wc:'#ffedd5',dw:2.2,st:[
{k:'counter',n:'Caja de Tu Negocio',i:'Compra tu propio negocio, repón stock, contrata empleado NPC, paga arbitrio/protección y cobra ganancias.',x:-26,z:-25.2,w:3.8,d:.9,h:1.05,c:'#c2410c',sol:1,o:()=>[['🏪 Gestionar Tu Negocio Propio',()=>{bizDlg();return ''}]]}]});
bld(13,24,7,5.2,3.6,'#db2777','Barbería Corte Cero','Peinados, tintes, barba, lentes y estilo caribeño al instante.',null,{id:'barber',nativeFacade:{kind:'barber',label:'CORTE CERO',trim:'#202f46',frame:'#fff5da'},fl:'check',wc:'#fce7f3',dw:2,st:[
{k:'desk',n:'Sillón de Barbería',seller:'Barbero Eddy',i:'Eddy transforma tu peinado, color de pelo, barba y lentes/accesorios.',x:13.6,z:23,w:1,d:1.15,h:1,c:'#be185d',sol:1,o:()=>[['💈 Personalizar Peinado, Pelo, Barba y Lentes',()=>{barberDlg();return ''}]]},
{k:'mirror',n:'Espejo de Barbería',linkedTo:'Sillón de Barbería',i:'Espejo iluminado alineado al sillón de corte de Eddy.',x:13.6,z:21.75,w:1.2,d:.22,h:1.4,c:'#e2e8f0',sol:1},
{k:'sink',n:'Lavacabezas',i:'Estación de lavado con agua tibia antes o después del corte.',x:15.5,z:22.1,w:.8,d:.75,h:.9,c:'#f8fafc',sol:1,o:()=>[['🚿 Lavarse el cabello ($4 · +8 higiene)',()=>{if(S.m<4)return 'Necesitas $4.';S.m-=4;S.y=Math.min(100,S.y+8);adv(10);return 'Te lavan el cabello con champú fresco (+8 higiene).'}]]},
{k:'sofa',n:'Sillón de Espera',i:'Asiento acolchado mientras esperas turno con Eddy.',x:10.7,z:22.3,w:1.8,d:.85,h:.75,c:'#9d174d',sol:1}]});
bld(-13,24,7.4,5.2,3.7,'#d97706','Panadería La Espiga','Pan sobao, empanadas recién horneadas y café colado. Propietario: Panadero Don Luis.',null,{id:'panaderia',nativeFacade:{kind:'market',label:'PANADERÍA LA ESPIGA',trim:'#96391c',frame:'#ffedc2'},ownerNpc:'Panadero Don Luis',fl:'tile',wc:'#fef3c7',dw:2,st:[
{k:'counter',n:'Vitrina y Horno La Espiga',seller:'Panadero Don Luis',i:'Pan caliente todo el día y turnos de ayudante de panadería.',x:-13,z:22.8,w:3.6,d:.9,h:1.05,c:'#92400e',sol:1,o:()=>[[`🥐 Comprar Empanada tibia $${p(ITEMS.empanada.c)}`,()=>buyItem('empanada')],[`☕ Llevar Café cargado $${p(ITEMS.cafe_taza.c)} (+25 energía)`,()=>buyItem('cafe_taza')],[`🌾 Comprar ingredientes de cocina`,()=>{marketSuppliesDlg('food');return ''}],[`👨‍🍳 Turno Ayudante de Panadería 3h (+$10)`,()=>{if(S.e<20)return 'Demasiado cansado para hornear.';return timedJob('Panadería',180,()=>{S.m+=10;S.e=Math.max(0,S.e-18);if(typeof HUELLA!=='undefined')HUELLA.practice('coc','panaderia',{diff:1});return 'Turno en Panadería La Espiga completado (+$10).'})}]]}]});
bld(-35,27,5.8,5.0,3.6,'#16a34a','Colmado La Esquina','Colmado familiar al suroeste de Barrio Sur: víveres frescos, bebidas, agua y precios competitivos.',null,{id:'colmado_esquina',nativeFacade:{kind:'market',label:'COLMADO LA ESQUINA',trim:'#145837',frame:'#fbefc2'},ownerNpc:'Don Ramiro, bodeguero',fl:'tile',wc:'#dcfce7',dw:2,st:[
{k:'counter',n:'Mostrador La Esquina',seller:'Don Ramiro, bodeguero',i:'Competencia directa de los colmados del centro del barrio: frituras, mangú, agua potable y comida para mascotas.',x:-35,z:25.8,w:3.2,d:.9,h:1.05,c:'#15803d',sol:1,o:()=>[[`Empanada tibia $${p(ITEMS.empanada.c)} (+18 hambre)`,()=>buy(ITEMS.empanada.c,'h',18,'Empanada recién hecha en Colmado La Esquina.')],[`Mangú con salami $${p(ITEMS.mangu.c)} (+45 hambre)`,()=>buy(ITEMS.mangu.c,'h',45,'Un mangú bien servido sin filas.')],[`🥡 Para llevar: Empanada $${p(ITEMS.empanada.c)}`,()=>buyItem('empanada')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)}`,()=>buyItem('botella_agua')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],['🛒 Ingredientes y víveres',()=>{marketSuppliesDlg('food');return ''}],['📡 Recargar Datos Móviles CERO-TEL',()=>{dataPackDlg('Colmado La Esquina');return ''}]]}]});
bld(-26,34,7.4,5.2,5.0,'#0d9488','Pensión La Palma','Cuartos económicos y tranquilos en Barrio Sur ($42/sem o $12/noche). Alternativa directa a Casa de Cuartos.',null,{id:'pension_palma',ownerNpc:'Doña Marisol, pensionera',fl:'wood',wc:'#ccfbf1',dw:2,st:[
{k:'desk',n:'Recepción Pensión La Palma',seller:'Doña Marisol, pensionera',i:'Doña Marisol alquila cuartos limpios y ventilados a precio justo sin abusos.',x:-27.2,z:32.8,w:2.4,d:.9,h:1,c:'#0f766e',sol:1,o:()=>[[`🔑 Alquilar cuarto 7 días ($42 · mejor precio)`,()=>{if(S.m<42)return 'Necesitas $42 para alquilar la semana en Pensión La Palma.';S.m-=42;S.rent=Math.max(S.rent||0,S.d)+7;addR('Doña Marisol, pensionera',5);return offerHomePower('cuarto_p2',`Alquilaste cuarto en Pensión La Palma hasta el Día ${S.rent}. Puedes descansar arriba o en tu cuarto.`)}],[`🛏️ Pasar una noche ($12 · descanso completo)`,()=>{if(S.m<12)return 'Necesitas $12 para pasar la noche.';S.m-=12;advanceToHour(7,'sleep');S.e=100;S.hp=Math.min(100,S.hp+18);return 'Dormiste tranquilo en Pensión La Palma (+100% energía, +18 salud).'}]]},
{k:'stairs',n:'Escalera 2.º Piso · Pensión La Palma',i:'Sube a los cuartos y áreas comunes de Pensión La Palma.',x:-23.4,z:32.8,w:1.3,d:1.0,h:1.9,c:'#0f766e',sol:1,o:()=>[['🏠 Subir a los cuartos de Pensión La Palma',()=>{enterFloor('pension_palma_p2');return ''}]]}]});
bld(-15,34,8.2,5.6,6.8,'#475569','Torres del Sur · Multi-Apartamentos','Edificio residencial con pasillo común y 3 apartamentos independientes. Administradora: Lucía.',null,{id:'torres_sur',ownerNpc:'Administradora Lucía',fl:'tile',wc:'#e2e8f0',dw:2.2,st:[
{k:'desk',n:'Recepción Torres del Sur',seller:'Administradora Lucía',i:'Acceso a los apartamentos 101, 102 y 103 del edificio.',x:-15,z:32.8,w:3.2,d:.9,h:1,c:'#334155',sol:1,o:()=>[['🏢 Subir al Pasillo de Apartamentos (101 / 102 / 103)',()=>{enterFloor('torres_sur');return ''}]]}]});
bld(-29,-34,8.0,5.4,4.8,'#0284c7','Centro Tecnológico CeroTech','Venta de portátiles, electrónica y reparaciones. Propietario: Ing. Mateo.',null,{id:'cerotech',nativeFacade:{kind:'shop',label:'CEROTECH',trim:'#123751',frame:'#70e4f4'},ownerNpc:'Ing. Mateo',fl:'marble',wc:'#e0f2fe',dw:2.1,st:[
{k:'counter',n:'Mostrador CeroTech',seller:'Ing. Mateo',i:'Portátiles CeroBook, USB, multímetros, powerbanks y soporte técnico.',x:-29,z:-35.2,w:3.8,d:.9,h:1.05,c:'#0369a1',sol:1,o:()=>[['💻 Comprar Portátil CeroBook ($165 · trabajo remoto/cursos)',()=>buyItem('laptop')],[`🔋 Powerbank 20,000mAh $${p(38)}`,()=>buyItem('powerbank')],[`🔌 Multímetro digital $${p(36)}`,()=>buyItem('multimetro')],[`💾 USB Cero-OS $${p(65)}`,()=>buyItem('usb')],[`🛠️ Mesa de Electrónica (Fabricar dispositivos)`,()=>{craftDlg('tool','mesa_electronica');return ''}],[`💻 Pasantía Técnica 3h (+$18 · req. Informática o HUELLA)`,()=>{if(S.e<20)return 'Sin energía para soporte técnico.';return timedJob('Soporte técnico',180,()=>{S.m+=18;S.e=Math.max(0,S.e-16);if(typeof HUELLA!=='undefined')HUELLA.practice('inf','cerotech',{diff:2});return 'Completaste turno técnico en CeroTech (+$18).'})}],...(typeof shopSellOptions==='function'?shopSellOptions('tech','CeroTech','Ing. Mateo'):[])]}]} );
bld(13,33,6.4,5.0,3.5,'#fb923c','Casa de Doña Carmen','Vivienda privada de la Vecina Carmen en Barrio Sur. Toca la puerta si eres de confianza.',()=>[
  ['🚪 Tocar la puerta de Doña Carmen',()=>{if(R('Vecina Carmen')>=12){enterFloor('casa_carmen');return ''}return 'Vecina Carmen se asoma por la ventana: «Hola vecino, pasa cuando nos conozcamos un poquito mejor (requiere confianza ≥ 12).»'}]
]);
// --- Distrito Central: La Ciudad (x:-38..38, z:-112..-38) ---
bld(-18,-48,10,6,5.5,'#6366f1','Instituto Técnico Cero','Escuela oficial de Isla Cero: Educación Básica, Bachillerato, cursos técnicos y aula infantil conectada con Isla Mágica.',null,{id:'academia',fl:'marble',wc:'#eef2ff',dw:2.4,st:[
{k:'desk',n:'Inscripción y Cursos',seller:'Prof. Elena Ríos',i:'Prof. Elena Ríos inscribe en Educación Básica, Bachillerato, Título Técnico, cursos y Aula Infantil.',x:-18,z:-49.5,w:4,d:1,h:1,c:'#4338ca',sol:1,o:()=>[['🎓 Abrir Catálogo de Estudios y Cursos',()=>{eduDlg(false);return ''}],...(typeof FAMILY_WORLD!=='undefined'?[['🏫 Aula Infantil y Escuelita Estrellitas',()=>{FAMILY_WORLD.openHub('escuela');return ''}],['🚌 Bus Mágico hacia Isla Mágica',()=>FAMILY_WORLD.travelToPark('travel').msg]]:[])]},
{k:'table',n:'Aula de Estudio',i:'Pizarra y pupitres para estudiar en la escuela normal o tomar clases infantiles.',x:-21.4,z:-48.6,w:1.8,d:1,h:.85,c:'#818cf8',sol:1,o:()=>[['📖 Revisar tu CV y requisitos laborales',()=>{eduDlg(false);return ''}],...(typeof FAMILY_WORLD!=='undefined'?[['🎨 Tomar Clase Infantil aquí en la Escuela Normal',()=>FAMILY_WORLD.attendSchoolActivity(['colores','letras','musica','cuentos','ciencias','deportes'][(FAMILY_WORLD.ensure().schoolDays||0)%6]).msg]]:[])]}]},'ciudad');
bld(20,-48,11,6,7.2,'#cbd5e1','Ayuntamiento de Isla Cero','Palacio Municipal de República de Cero: presupuestos millonarios, placas doradas y baches eternos.',null,{id:'ayuntamiento',fl:'marble',wc:'#f8fafc',dw:2.6,st:[
{k:'desk',n:'Ventanilla Municipal',seller:'Secretaria Magaly',i:'Trámites municipales, arbitrios, ayudas sociales y empleos de inspección.',x:19.4,z:-49.6,w:4,d:1,h:1.05,c:'#92400e',sol:1,o:()=>[
  ...(!S.idDoc?[['🪪 Registro Civil: Sacar Cédula Insular ($15 · obligatorio para empleos formales)',()=>buyLicense('idDoc',15,'Cédula Insular emitida en el Registro Civil del Ayuntamiento. Ya aparece en tu app Identidad.')]]:[]),
  ['📜 Pagar Arbitrio Municipal ($25 · +5 Comerciantes, +4 Policía)',()=>{if(S.m<25)return 'Necesitas $25.';S.m-=25;H('m',5);H('p',4);return 'Recibo sellado con tres firmas y un timbre fiscal. «Ciudadano al día.»'}],
  [`🏛️ Contribución patrimonial pendiente: $${fiscalState().taxDue||0}`,payMunicipalTax],
  ['🤝 Solicitar Ayuda Social del Barrio (+$35 cada 3 días)',muniAid],
  ['💼 Turno Inspector Municipal 4h (req. Bachillerato + Cédula)',()=>workMuni(false)],
  ['💰 Turno Inspector «flexible» 4h (cobra peaje · más dinero)',()=>workMuni(true)],
  ['📋 Leer Tablón de Obras Públicas',()=>'PRESUPUESTO MUNICIPAL 2041:\n• Asfaltado Barrio Sur: $4,500,000 ejecutados (obra: 2 cubetas de gravilla)\n• Acueducto Zona Sur: fondos redirigidos a fuente iluminada en Costa Dorada\n• Estatuas y placas del Alcalde Aurelio: $1,800,000 (100% ejecutado)'],
  ...(!(S.st&&S.st.mayorPass===S.d)?[['🪪 Solicitar Audiencia con el Señor Alcalde ($20 + Cédula · pase hoy)',()=>{if(!S.idDoc)return 'Secretaria Magaly niega con la cabeza: «Sin Cédula Insular no puedo anotarlo en la agenda del Señor Alcalde.»';if((S.y||0)<40)return 'Secretaria Magaly baja la voz: «Dese una ducha antes de subir, que la escolta no deja pasar a nadie así.»';if(S.m<20)return 'Necesitas $20 para el sello de audiencia.';S.m-=20;S.st=S.st||{};S.st.mayorPass=S.d;save();return 'Secretaria Magaly sella tu pase oficial: «Listo, está en agenda para hoy. Recuerde hablarle de usted al Señor Alcalde.»'}]]:[])]},
{k:'stairs',n:'Despacho del Alcalde (2.º Piso)',i:'Acceso vigilado por Escolta Municipal hacia el Despacho del Alcalde Don Aurelio Peña.',x:24,z:-48.8,w:1.3,d:1.1,h:2.3,c:'#b45309',sol:1,o:()=>[
  ['🏛️ Subir al Despacho del Señor Alcalde (Control de Escolta)',()=>{
    if(typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.checkRestrictedAccess==='function'){
      const gate=DIALOGUE_WORLD.checkRestrictedAccess('ayuntamiento_p2');
      if(!gate.allowed)return gate.msg;
      if(gate.msg&&typeof toast==='function')toast(gate.msg);
    }
    enterFloor('ayuntamiento_p2');return '';
  }],
  ...(!(S.st&&S.st.mayorPass===S.d)?[['💵 «Acompañamiento exprés» con la Escolta ($35 · subir sin cita)',()=>{if(S.wanted>0)return 'Escolta Municipal: «Con alerta policial activa ni por el doble lo dejo subir.»';if(S.m<35)return 'Necesitas $35 en efectivo.';S.m-=35;S.st=S.st||{};S.st.mayorPass=S.d;H('c',2);save();enterFloor('ayuntamiento_p2');return 'La escolta guarda el billete sin mirarte y te abre el cordón de terciopelo.'}]]:[])
]}]},'ciudad');
bld(-15,-88,12,7,11.5,'#3b82f6','Torre Consorcio Cero','Cristal, neón y control absoluto sobre la isla.',null,{id:'consorcio',fl:'marble',wc:'#dbeafe',dw:2.4,st:[
{k:'desk',n:'Ventanilla de Servicios CERO',i:'Luz, agua e internet. Contratos, facturación y reclamos.',x:-18.45,z:-87.2,w:1.7,d:.8,h:1,c:'#0e7490',sol:1,o:()=>[['🔌 Contratos, pagos y reclamos',()=>{CERO_SERVICES.open();return ''}]]},
{k:'desk',n:'Recepción Consorcio',seller:'Elena, recepción',i:'«Un futuro mejor para todos» (términos y condiciones aplican).',x:-15,z:-89.5,w:4,d:1,h:1,c:'#1e3a8a',sol:1,o:()=>[['Turno administrativo 4h (+$68 + estudios)',workCorp],['💻 Analista de Sistemas 4h (req. Informática + Bachiller)',workSysCorp],...(S.bill>0?[[`Pagar factura CERO ($${S.bill})`,payBill]]:[])]},
{k:'fridge',n:'Archivo Confidencial',i:'Carpetas cifradas del Consorcio Cero.',x:-19.3,z:-90.2,w:1.4,d:.9,h:2.2,c:'#0f172a',sol:1,o:()=>[['Revisar documentos del Consorcio',consDocs]]},
{k:'stairs',n:'Ascensor Piso 18',i:'Acceso restringido a oficinas ejecutivas y sala de servidores eléctricos.',x:-10.4,z:-89.6,w:1.3,d:1.1,h:2.3,c:'#0284c7',sol:1,o:()=>[['🏢 Subir al Piso 18 (Control de Seguridad)',()=>{
  if(typeof DIALOGUE_WORLD!=='undefined'&&typeof DIALOGUE_WORLD.checkRestrictedAccess==='function'){
    const gate=DIALOGUE_WORLD.checkRestrictedAccess('consorcio_p2');
    if(!gate.allowed)return gate.msg;
    if(gate.msg&&typeof toast==='function')toast(gate.msg);
  }
  enterFloor('consorcio_p2');return '';
}]]}]},'ciudad');
bld(15,-88,10,6.5,8.5,'#64748b','Banco de Cero','Aquí se guarda el dinero que casi nadie tiene.',null,{id:'banco',fl:'marble',wc:'#e2e8f0',dw:2.2,st:[
{k:'grille',n:'Ventanilla del Banco',seller:'Rubén, cajero',theft:()=>[['💻 Hackear terminal/ATM (USB Cero-OS)',()=>hackTarget('atm','banco')]],i:'Banco corporativo central: tarjeta Cero-Card, depósitos, transferencias y retiros (3% comisión).',x:15,z:-89.4,w:4,d:.9,h:1.05,c:'#334155',sol:1,o:()=>[['🏦 Abrir Panel Banco de Cero',()=>{bankDlg('cero');return ''}],[`Depositar $50 (saldo Cero: $${S.banks.cero||0})`,()=>bankDep(50)],[`Retirar rápido $50`,()=>bankWdr(50)],['📊 Turno Analista Bancario 4h (req. Finanzas + Cédula)',workBank],['💻 Hackear terminal/ATM (USB Cero-OS)',()=>hackTarget('atm','banco')],['🔫 Asaltar Banco de Cero (Nv.3 · ganzúa/USB)',()=>robShop('banco','Banco de Cero',240)]]}]},'ciudad');
bld(-15,-64,8,5.5,5.2,'#0284c7','Café Cristal','Un café aquí cuesta lo que un almuerzo en Barrio Sur.',null,{id:'cafe',fl:'marble',wc:'#f0f9ff',dw:2,st:[
{k:'counter',n:'Barra Cristal',seller:'Nico, barista',theft:()=>[['🤏 Hurtar perfume de exhibición (sin vendedor)',()=>stealShop('cafe','perfume','Café Cristal')]],i:'Precios corporativos con vista a la avenida y enchufes para cargar tu móvil.',x:-15,z:-63.35,w:3.6,d:.9,h:1.05,c:'#0f172a',sol:1,o:()=>[[`Café de especialidad $${p(22)} (+40 energía)`,()=>buy(22,'e',40,'Un café diminuto, carísimo, pero te despierta de golpe.')],[`Almuerzo ejecutivo $${p(38)} (+80 hambre, +20 salud)`,()=>{const r=buy(38,'h',80,'Comida elegante. Por un minuto te sientes del Consorcio.');if(r.startsWith('Comida'))S.hp=Math.min(100,S.hp+20);return r}],[`🔌 Cargar CERO-TEL ($2 · 100%)`,()=>chargePhone(2,'Café Cristal')],...(S.inv.includes('cafe_grano')?[[`☕ Vender Café artesanal legal (+$${S.perm?42:34})`,()=>sellLegal('cafe_grano',S.perm?42:34,'Café Cristal')]]:[]),['🤏 Hurtar perfume de exhibición (sigilo)',()=>stealShop('cafe','perfume','Café Cristal')],['🔫 Asaltar caja de Café Cristal',()=>robShop('cafe','Café Cristal',95)]]},
{k:'table',n:'Mesa Café',x:-17.6,z:-63.1,w:1.05,d:.85,h:.72,c:'#cbd5e1',sol:1},
{k:'table',n:'Mesa Café',x:-12.4,z:-63.1,w:1.05,d:.85,h:.72,c:'#cbd5e1',sol:1}]},'ciudad');
bld(15,-64,9,6,6.2,'#1e293b','Comisaría Metropolitana','Orden, vigilancia y tarifas oficiales.',null,{id:'comisaria',fl:'marble',wc:'#e2e8f0',dw:2.2,st:[
{k:'desk',n:'Recepción Policial',seller:'Sargento Ortiz',i:'Sargento Ortiz gestiona multas, licencias oficiales y «tarifas».',x:15,z:-63.35,w:3.8,d:.9,h:1.05,c:'#1e3a8a',sol:1,o:()=>[
  ...(S.fines>0||S.wanted>0?[[`Pagar multas y limpiar expediente ($${Math.max(35,S.fines)})`,payFines],['Pagar «tarifa oficial» (soborno rápido)',bribeStation]]:[]),
  ...(typeof CRIM!=='undefined'?[['⚖️ Impugnar identificación policial',()=>CRIM.contestFalseAccusation()]]:[]),
  ...(!S.idDoc?[['🪪 Sacar Cédula Insular ($15 · +$10 en trabajos formales)',()=>buyLicense('idDoc',15,'Cédula Insular emitida. Ya eres ciudadano verificado (+$10 en turnos formales).')]]:[]),
  ...(!S.lic?[['🚗 Tramitar Licencia de Conducir ($40 + Prueba de Tránsito)',()=>{drivingTestDlg(0,0);return ''}]]:[]),
  ...(!S.perm?[['📜 Permiso de Comercio Legal ($85 · +25% venta honesta)',()=>buyLicense('perm',85,'Permiso de Comercio Legal activo. Ahora vendes café y artesanía con margen máximo.')]]:[]),
  ['📋 Licencias Civiles de Posesión y Uso (Armería)',()=>{if(typeof COMBAT!=='undefined')COMBAT.openLicenseDlg();return ''}],
  ...(S.inv.some(id=>ITEMS[id]&&ITEMS[id].ill)?[['🛡️ Entregar objeto robado (recompensa cívica +$20)',turnInLoot]]:[]),
  ['Pagar «colaboración ciudadana» $40 (+12 Policía)',()=>{if(S.m<40)return 'Sin $40 nadie te atiende.';S.m-=40;H('p',12);news('Alguien arregló sus papeles en la Comisaría.');return 'El sargento guarda el billete: «Todo en orden, ciudadano.»'}]]},
{k:'door',n:'Celdas y Depósito',i:'Acceso a los calabozos y al depósito de vehículos incautados.',x:18.2,z:-62.7,w:1,d:.9,h:2,c:'#334155',sol:1,o:()=>[['Entrar a Celdas y Depósito Policial',()=>{enterFloor('comisaria_p2');return ''}]]}]},'ciudad');
bld(13,-102,8.5,5.5,5.0,'#334155','Armería Oficial Isla Cero','Comercio regulado de armas deportivas y de defensa. Horario: 09:00–18:00. Requiere licencia aprobada.',null,{id:'armeria',schedule:[9,18],category:'comercial',fl:'marble',wc:'#cbd5e1',dw:2,st:[
{k:'counter',n:'Mostrador Armería Oficial',noStorefront:true,seller:'Inspector Vega',i:'Control estricto de licencias, registro de series e inventario limitado.',x:13,z:-103.4,w:3.8,d:.9,h:1.05,c:'#0f172a',sol:1,o:()=>[['🏛️ Abrir Catálogo y Registro de Armería',()=>{if(typeof COMBAT!=='undefined')COMBAT.openArmoryDlg();return ''}],['📋 Consultar / Tramitar Licencia Civil',()=>{if(typeof COMBAT!=='undefined')COMBAT.openLicenseDlg();return ''}]]}]},'ciudad');
bld(31,-64,10,6,6.5,'#f8fafc','Clínica Consorcio Cero','Salud privatizada de primer nivel... mientras puedas pagarla.',null,{id:'clinica',fl:'marble',wc:'#f0fdfa',dw:2.4,st:[
{k:'desk',n:'Admisión Clínica',seller:'Dra. Salcedo',i:'Dra. Salcedo: «Antes de revisar el pulso, confirme su método de pago.»',x:30.2,z:-63.35,w:3.8,d:.9,h:1.05,c:'#0d9488',sol:1,o:()=>[
  [`Tratamiento completo $${S.ins>=S.d?8:p(55+(BLK?15:0))}${S.ins>=S.d?' (con Seguro)':''}`,treatClinic],
  [S.ins>=S.d?`Seguro Médico activo (hasta día ${S.ins})`:'Contratar Seguro Médico Cero ($45 / 7 días)',buyIns],
  [`Comprar antibióticos $${p(28)}`,()=>buyItem('antibioticos')],
  [`Comprar suero oral $${p(8)}`,()=>buyItem('suero_oral')],
  ...(S.medBill>0?[[`Pagar factura médica pendiente ($${S.medBill})`,payMedBill]]:[])]},
{k:'stairs',n:'Sala de Emergencias',i:'Camillas, facturación y turnos de camillero/asistente.',x:34.6,z:-63.4,w:1.3,d:1.1,h:2.2,c:'#0d9488',sol:1,o:()=>[['Entrar a Emergencias y Camillas',()=>{enterFloor('clinica_p2');return ''}]]}]},'ciudad');
bld(-28,-88,8,6,9.5,'#38bdf8','Residencial Mirador','Apartamentos VIP en Distrito Central con planta eléctrica, agua 24/7 y Fibra Cero-Net.',()=>[
  ...(S.home.ownApto||S.home.aptoRent>=S.d?[['🏢 Subir a Tu Apartamento VIP',()=>{if(typeof HOME!=='undefined')HOME.enterProperty('apto_ciudad');else enterFloor('apto_ciudad');return ''}],['🏠 Mi Vivienda (Muebles y Expansiones)',()=>{if(typeof HOME!=='undefined')HOME.openMyHomeDlg('apto_ciudad');return ''}]]:[]),
  ...(!S.home.ownApto?[['🔑 Alquilar Apartamento VIP ($90 / 7 días)',()=>{if(S.m<90)return 'El alquiler VIP semanal cuesta $90.';S.m-=90;S.home.aptoRent=Math.max(S.home.aptoRent||0,S.d)+7;if(typeof HOME!=='undefined')HOME.ensure();H('m',4);H('k',3);return `Apartamento VIP alquilado hasta el día ${S.home.aptoRent}. Luz, agua y fibra 24/7.`}]]:[]),
  ...(!S.home.ownApto?[['🏢 Comprar Apartamento VIP ($3800)',()=>typeof HOME!=='undefined'?HOME.buyProperty('apto_ciudad','cash'):'Compra no disponible.']]:[])],null,'ciudad');
bld(-30,-48,7.5,5.2,4.8,'#0369a1','Comedor Ejecutivo','Almuerzos rápidos para oficinistas y estudiantes del centro.',null,{id:'comedor',fl:'tile',wc:'#f8fafc',dw:2,st:[
{k:'counter',n:'Barra Comedor Ejecutivo',seller:'Chef Marcos',i:'Platos del día, café y turnos de mesero.',x:-30,z:-49.3,w:3.4,d:.9,h:1.05,c:'#0f172a',sol:1,o:()=>[[`Almuerzo del día $${p(18)} (+60 hambre)`,()=>buy(18,'h',60,'Almuerzo balanceado de oficinista.')],[`🥡 Para llevar: Comida criolla $${p(ITEMS.plato_criollo.c)} (al inventario)`,()=>buyItem('plato_criollo')],[`Café expreso $${p(8)} (+26 energía)`,()=>buy(8,'e',26,'Expreso fuerte para seguir el día.')],['🍽️ Turno de mesero 4h (+$16)',()=>{if(S.e<22)return 'Estás muy cansado.';return timedJob('Mesero',240,()=>{S.m+=16;S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-8);S.shifts++;H('m',2);return 'Turno en Comedor Ejecutivo completado (+$16).'})}]]}]},'ciudad');
bld(-12,-95,7.4,5.2,4.6,'#10b981','Mini Market Central','Autoservicio urbano en Distrito Central: bebidas, comida rápida, agua y víveres.',null,{id:'minimarket_centro',ownerNpc:'Cajera Patricia',fl:'tile',wc:'#ecfdf5',dw:2.2,st:[
{k:'counter',n:'Caja Mini Market Central',seller:'Cajera Patricia',i:'Abastecimiento urbano sin monopolio: comida para llevar, agua potable, suministros y recargas.',x:-12,z:-96.3,w:3.6,d:.9,h:1.05,c:'#059669',sol:1,o:()=>[[`Plato del día $${p(ITEMS.plato_dia.c)} (+50 hambre)`,()=>buy(ITEMS.plato_dia.c,'h',50,'Bandeja fresca de Mini Market Central.')],[`🥡 Para llevar: Plato del día $${p(ITEMS.plato_dia.c)}`,()=>buyItem('plato_dia')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)}`,()=>buyItem('botella_agua')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],['🛒 Víveres y bebidas',()=>{marketSuppliesDlg('food');return ''}],['📡 Recargar Datos Móviles CERO-TEL',()=>{dataPackDlg('Mini Market Central');return ''}]]}]},'ciudad');
bld(28,-102,8.5,5.5,6.2,'#4f46e5','Galería Comercial Norte','Tienda física de ropa ejecutiva, probadores y accesorios CERO-TEL.',null,{id:'galeria',fl:'marble',wc:'#eef2ff',dw:2.2,st:[
{k:'counter',n:'Mostrador Galería Norte',seller:'Vendedora Sofi',i:'Ropa con probador físico, electrodomésticos del hogar, paraguas, linternas y powerbanks.',x:28,z:-103.3,w:3.6,d:.9,h:1.05,c:'#312e81',sol:1,o:()=>[['🛍️ Tienda de Ropa y Probador Físico',()=>{clothCatalogDlg(false);return ''}],['🏠 Tienda de Electrodomésticos del Hogar',()=>{applianceShopDlg();return ''}],['🔩 Piezas de Crafteo (Chatarra, Cobre, Celdas, Tubos)',()=>{marketSuppliesDlg('parts');return ''}],[`☂️ Comprar Paraguas plegable $${p(18)}`,()=>buyItem('paraguas')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],[`🦴 Premio / Galleta animal $${p(ITEMS.golosina_mascota.c)}`,()=>buyItem('golosina_mascota')],['🛒 Ingredientes, Cerveza/Ron y Vape/Cigarrillos',()=>{marketSuppliesDlg('food');return ''}],[`🔦 Comprar Linterna LED $${p(22)}`,()=>buyItem('linterna')],[`🔋 Comprar Powerbank $${p(38)}`,()=>buyItem('powerbank')],[`🔌 Cargar CERO-TEL ($2 · 100%)`,()=>chargePhone(2,'Galería Comercial Norte')]]}]},'ciudad');
// --- Zona Industrial: El Puerto (x:38..106, z:-38..38) ---
bld(48,13,10,6,5.5,'#0284c7','Planta Cero-Agua y Luz','Desde aquí el Consorcio bombea el agua y reparte la carga eléctrica a toda Isla Cero.',null,{id:'planta',fl:'cement',wc:'#e0f2fe',dw:2.6,st:[
{k:'server',n:'Panel Cero-Agua (Acueducto)',i:'Control de bombas y presión de agua hacia los 4 distritos.',x:45.2,z:11.3,w:2,d:1,h:2.2,c:'#0369a1',sol:1,o:()=>[['💧 Abrir Panel Central Red CERO',()=>{gridPanelDlg('planta');return ''}],['⚡ Turno Técnico de Red CERO 4h (req. Curso Electricidad)',workTechGrid]]},
{k:'server',n:'Subestación Cero-Luz y Red',i:'Distribución eléctrica y antenas Cero-Net por distrito.',x:50.8,z:11.3,w:2,d:1,h:2.2,c:'#0f172a',sol:1,o:()=>[['⚡ Ver / Redirigir Luz, Agua e Internet',()=>{gridPanelDlg('planta');return ''}],['⚡ Turno Técnico de Red CERO 4h (req. Curso Electricidad)',workTechGrid]]}]},'puerto');
bld(89,-13,11,6.5,5,'#9a3412','Almacén del Puerto','Contenedores, grúas y mercancía que a veces desaparece.',null,{id:'puerto',fl:'cement',wc:'#d6d3d1',dw:3.4,st:[
{k:'bench',n:'Muelle de carga',i:'Cajas pesadas listas para estibar.',x:89,z:-14.8,w:4,d:1.1,h:1,c:'#57534e',sol:1,o:()=>[['Turno de estibador 4h (+$16)',workPort],...(!S.task?[['Transporte de mercancía al centro',startPortRun]]:[])]},
{k:'tires',n:'Contenedor aduanal',i:'Cargas sin sello oficial.',x:92.8,z:-14.6,w:1.6,d:1.2,h:1.6,c:'#b91c1c',sol:1}]},'puerto');
bld(61,-12,8,5.5,3.8,'#78716c','Cantina del Muelle','Comida abundante y sindicato obrero.',null,{id:'cantina',fl:'tile',wc:'#e7e5e4',dw:2,st:[
{k:'counter',n:'Barra obrera',seller:'Doña Clara',i:'Arroz, habichuela y café fuerte para el turno.',x:61.6,z:-13.4,w:3.2,d:.9,h:1,c:'#7c2d12',sol:1,o:()=>[[`Plato obrero $${p(9)} (+48 hambre)`,()=>buy(9,'h',48,'Un plato generoso. Aquí se come sin poses.')],[`Café cargado $${p(4)} (+25 energía)`,()=>buy(4,'e',25,'Café negro y espeso. Listo para otro turno.')]]},
{k:'slot',n:'Tragamonedas del Muelle',i:'Máquina donde los estibadores prueban suerte.',x:58.1,z:-13.4,w:.85,d:.8,h:1.55,c:'#dc2626',sol:1,o:()=>[['🎰 Jugar Tragamonedas ($5 / $15 / $30)',()=>{slotDlg('cantina','Cantina del Muelle',0);return ''}]]}]},'puerto');
bld(98,27,7.0,5.0,3.8,'#ea580c','Colmado del Muelle','Abastecimiento rápido para obreros y transportistas de Zona Industrial.',null,{id:'colmado_puerto',ownerNpc:'Don Cheo, colmadero',fl:'tile',wc:'#ffedd5',dw:2,st:[
{k:'counter',n:'Mostrador del Muelle',seller:'Don Cheo, colmadero',i:'Víveres, empanadas, bebidas frías y agua potable para el puerto.',x:98,z:25.7,w:3.4,d:.9,h:1.05,c:'#c2410c',sol:1,o:()=>[[`Fritura portuaria $${p(ITEMS.fritura.c)} (+25 hambre)`,()=>buy(ITEMS.fritura.c,'h',25,'Fritura caliente recién salida en el puerto.')],[`Plato obrero $${p(ITEMS.plato_obrero.c)} (+48 hambre)`,()=>buy(ITEMS.plato_obrero.c,'h',48,'Comida fuerte para la jornada del muelle.')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)}`,()=>buyItem('botella_agua')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],['🛒 Víveres y bebidas',()=>{marketSuppliesDlg('food');return ''}]]}]},'puerto');
bld(62,13,9,6,4.5,'#b45309','Depósito de Combustible','Gasolina al por mayor para transportistas.',()=>[[`Gasolina moto al por mayor $${p(8)} (+60)`,()=>fuelBulk('fuel',8,60)],[`Gasolina carro al por mayor $${p(12)} (+60)`,()=>fuelBulk('fuel2',12,60)]],null,'puerto');
bld(50,26,8.5,5.5,4.2,'#ca8a04','Ferretería del Muelle','Herramientas eléctricas, repuestos y materiales para obras.',null,{id:'ferreteria',fl:'cement',wc:'#fef9c3',dw:2.4,st:[
{k:'counter',n:'Mostrador Ferretería',seller:'Don Ernesto',i:'Herramientas mecánicas/eléctricas, electrodomésticos y trabajo de bodega.',x:50,z:24.7,w:3.6,d:.9,h:1.05,c:'#854d0e',sol:1,o:()=>[[`🔧 Destornillador aislado $${p(18)}`,()=>buyItem('destornillador')],[`⚡ Alicate electricista $${p(28)}`,()=>buyItem('alicate')],[`🔧 Llave inglesa $${p(34)} (repara motor en calle)`,()=>buyItem('llave_inglesa')],[`🔩 Taladro inalámbrico $${p(52)}`,()=>buyItem('taladro')],[`🪚 Sierra de mano $${p(26)}`,()=>buyItem('sierra')],[`📟 Multímetro digital $${p(42)}`,()=>buyItem('multimetro')],[`🔌 Cautín / Soldador $${p(36)}`,()=>buyItem('soldador')],[`🔒 Candado reforzado $${p(24)}`,()=>buyItem('candado')],[`🧴 Detergente líquido $${p(11)}`,()=>buyItem('detergente')],[`🔦 Linterna LED $${p(22)}`,()=>buyItem('linterna')],[`📼 Cinta aislante $${p(12)}`,()=>buyItem('cinta_aislante')],['🏠 Tienda de Electrodomésticos del Hogar',()=>{applianceShopDlg();return ''}],['🔩 Piezas de Crafteo (Chatarra, Cobre, Celdas, Tubos)',()=>{marketSuppliesDlg('parts');return ''}],[`Comprar bidón gasolina $${p(16)}`,()=>buyItem('bidon')],[`Comprar kit de calibración $${p(18)}`,()=>buyItem('parche')],['📦 Turno bodeguero 4h (+$15)',()=>{if(S.e<22)return 'Estás agotado.';return timedJob('Bodega',240,()=>{S.m+=15;S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-12);S.shifts++;H('m',2);if(typeof HUELLA!=='undefined')HUELLA.practice('const','ferreteria',{diff:1});if(typeof EDU!=='undefined')EDU.recordWorkExp('const',1);return 'Turno en Ferretería del Muelle completado (+$15).'})}],
  [`🚰 Servicio de fontanería domiciliaria (+$${44+(S.edu.certs&&S.edu.certs.plom?S.edu.certs.plom*9:0)})`,()=>{if(S.e<18)return 'Estás agotado.';return timedJob('Fontanería',120,()=>{const pay=44+(S.edu.certs&&S.edu.certs.plom?S.edu.certs.plom*9:0);S.m+=pay;S.e=Math.max(0,S.e-16);S.y=Math.max(0,S.y-10);S.shifts++;if(typeof HUELLA!=='undefined')HUELLA.practice('plom','gig_plom',{diff:2,tool:1});if(typeof EDU!=='undefined')EDU.recordWorkExp('plom',1);return `Reparaste fugas y válvulas de tinaco (+$${pay} · práctica Fontanería).`})}],
  [`🔌 Reparar electrodomésticos del barrio (+$${46+(S.edu.certs&&S.edu.certs.electro?S.edu.certs.electro*10:0)})`,()=>{if(S.e<18)return 'Estás agotado.';return timedJob('Electrodomésticos',120,()=>{const pay=46+(S.edu.certs&&S.edu.certs.electro?S.edu.certs.electro*10:0);S.m+=pay;S.e=Math.max(0,S.e-16);S.y=Math.max(0,S.y-6);S.shifts++;if(typeof HUELLA!=='undefined')HUELLA.practice('electro','gig_electro',{diff:2,tool:1});if(typeof EDU!=='undefined')EDU.recordWorkExp('electro',1);return `Reparaste abanicos y un inversor doméstico (+$${pay} · práctica Electrodomésticos).`})}],
  [`Comprar Spray de pintura $${p(ITEMS.spray_pintura.c)}`,()=>buyItem('spray_pintura')],
  ...(typeof shopSellOptions==='function'?shopSellOptions('ferreteria','Ferretería del Muelle','Don Ernesto'):[])]}]},'puerto');
bld(88,13,8,5.5,4.2,'#0d9488','Dispensario Obrero','Atención médica rápida y accesible para trabajadores portuarios.',null,{id:'dispensario',fl:'check',wc:'#f0fdfa',dw:2,st:[
{k:'desk',n:'Enfermería del Puerto',seller:'Enf. Carla',i:'Curación rápida de golpes, fiebre y venta de botiquines.',x:88,z:11.7,w:3.2,d:.9,h:1,c:'#0f766e',sol:1,o:()=>[[`🩹 Curación obrera $${p(14)} (+50 salud, alivia padecimientos)`,()=>{const c=p(14);if(S.m<c)return `Necesitas $${c}.`;S.m-=c;ensureMedical();S.medical.ailments={};syncLegacyMedical();S.hp=Math.min(100,S.hp+50);return 'Enf. Carla te atiende con rapidez (+50 salud).'}],[`Comprar botiquín $${p(22)}`,()=>buyItem('botiquin')],[`Comprar suero oral $${p(8)}`,()=>buyItem('suero_oral')],[`Comprar antibióticos $${p(28)}`,()=>buyItem('antibioticos')]]}]},'puerto');
// --- Costa Dorada: La Playa (x:38..106, z:-112..-38) ---
bld(60,-89,12,7,9.5,'#f59e0b','Hotel Sol Dorado','Todo está diseñado para aparentar felicidad.',null,{id:'hotel',fl:'banca',wc:'#fef9c3',dw:2.6,st:[
{k:'desk',n:'Recepción Sol Dorado',seller:'Camila, hotel',theft:()=>[['🤏 Hurtar joya de vitrina VIP (sin vendedor)',()=>stealShop('hotel','joya','Hotel Sol Dorado')]],i:'Sonrisas obligatorias para turistas y salarios bajos.',x:60,z:-90.8,w:4.2,d:1,h:1.05,c:'#d97706',sol:1,o:()=>[[`Turno hotel 4h (+$${S.edu.courses.hosp?84:54}${S.edu.courses.hosp?' Concierge':''})`,workHotel],['Suite de lujo $110 (descanso total)',hotelSleep],...(S.inv.includes('cafe_grano')?[[`☕ Vender Café artesanal legal (+$${S.perm?46:38})`,()=>sellLegal('cafe_grano',S.perm?46:38,'Hotel Sol Dorado')]]:[]),...(S.inv.includes('artesania')?[[`🎨 Vender Artesanía legal (+$${S.perm?36:29})`,()=>sellLegal('artesania',S.perm?36:29,'Hotel Sol Dorado')]]:[]),['🤏 Hurtar joya de vitrina VIP (sigilo)',()=>stealShop('hotel','joya','Hotel Sol Dorado')]]},
{k:'counter',n:'Lobby Bar y Boutique',seller:'Camila, hotel',i:'Cócteles frente a las palmeras, boutique de ropa y carga rápida.',x:55.8,z:-90.2,w:2,d:.9,h:1.05,c:'#0891b2',sol:1,o:()=>[[`Cóctel tropical $${p(24)} (+30 hambre, +25 energía)`,()=>{const r=buy(24,'h',30,'Dulce, frío y a precio de turista.');if(r.startsWith('Dulce'))S.e=Math.min(100,S.e+25);return r}],['🛍️ Boutique de Ropa Sol Dorado',()=>{clothCatalogDlg(false);return ''}],['🔌 Cargar CERO-TEL ($2 · 100%)',()=>chargePhone(2,'Hotel Sol Dorado')]]},
{k:'stairs',n:'Ascensor Suites',i:'Planta de suites con balcón al Caribe y cuarto de servicio.',x:64.5,z:-90.5,w:1.3,d:1.1,h:2.3,c:'#d97706',sol:1,o:()=>[['Subir a Planta de Suites',()=>{enterFloor('hotel_p2');return ''}]]}]},'playa');
bld(60,-64,11,6.5,6.8,'#be185d','Casino Sol Dorado','Neón, aire helado y energía VIP desviada de Barrio Sur. Apuestas de alto nivel.',null,{id:'casino',fl:'marble',wc:'#311042',dw:2.4,st:[
{k:'table',n:'Mesa Blackjack 21',seller:'Crupier Renata',i:'Cartas reales contra la casa. Apuestas desde $25.',x:56.8,z:-65,w:2.2,d:1.2,h:.9,c:'#065f46',sol:1,o:()=>[['🃏 Jugar Blackjack 21',()=>{bjDlg();return ''}],['💼 Turno Crupier / Host VIP 4h (req. Curso Hotelería)',workCasino]]},
{k:'desk',n:'Ruleta Sol Dorado',seller:'Crupier Renata',i:'Rojo, Negro, Docenas o Cero (x14).',x:60.2,z:-65.2,w:2.4,d:1.1,h:.95,c:'#7f1d1d',sol:1,o:()=>[['🎡 Jugar Ruleta Sol Dorado',()=>{roulDlg();return ''}]]},
{k:'slot',n:'Tragamonedas VIP',i:'Apuestas High-Roller ($50 / $150) con Jackpot x20.',x:63.7,z:-65.3,w:.95,d:.85,h:1.65,c:'#eab308',sol:1,o:()=>[['🎰 Tragamonedas VIP ($50 / $150)',()=>{slotDlg('casino','Casino Sol Dorado',1);return ''}]]}]},'playa');
bld(85.6,-64,7.5,5,3.8,'#06b6d4','Bar Playa Oasis','Música frente al mar, turistas y sol.',null,{id:'oasis',fl:'wood',wc:'#ecfeff',dw:2.2,st:[
{k:'counter',n:'Barra Oasis',seller:'Beto, bartender',i:'Pescado frito, coco frío y trabajo de playa.',x:85.6,z:-65.3,w:3.8,d:.9,h:1.05,c:'#0e7490',sol:1,o:()=>[[`Coco frío $${p(8)} (+18 hambre, +18 energía)`,()=>{const r=buy(8,'h',18,'Agua de coco bien fría frente al mar.');if(r.startsWith('Agua'))S.e=Math.min(100,S.e+18);return r}],[`Pescado con tostones $${p(22)} (+65 hambre)`,()=>buy(22,'h',65,'Recién frito mirando el Caribe.')],[`🥡 Para llevar: Pescado $${p(22)} (al inventario)`,()=>buyItem('pescado')],[`🥡 Para llevar: Coco frío $${p(8)} (al inventario)`,()=>buyItem('coco')],['Turno socorrista 3h (+$44)',workGuard],...(S.inv.includes('artesania')?[[`🎨 Vender Artesanía legal (+$${S.perm?34:27})`,()=>sellLegal('artesania',S.perm?34:27,'Bar Playa Oasis')]]:[])]}]},'playa');
bld(60,-48,8.5,5.2,4.5,'#ec4899','Boutique Sol Dorado','Moda caribeña, probadores físicos y souvenirs de Costa Dorada.',null,{id:'boutique',fl:'marble',wc:'#fdf2f8',dw:2.2,st:[
{k:'counter',n:'Mostrador Boutique Sol',seller:'Estilista Valeria',i:'Compra y pruébate atuendos en cabina física.',x:60,z:-49.3,w:3.6,d:.9,h:1.05,c:'#be185d',sol:1,o:()=>[['🛍️ Probador y Tienda de Ropa',()=>{clothCatalogDlg(false);return ''}],[`Comprar Artesanía $${p(14)}`,()=>buyItem('artesania')],[`🔌 Cargar CERO-TEL ($2 · 100%)`,()=>chargePhone(2,'Boutique Sol Dorado')]]}]},'playa');
bld(86,-102,7.0,5.0,4.0,'#0ea5e9','Mercado Costa Fresca','Mini mercado playero con frutas, cocos, agua potable y comida fresca.',null,{id:'mercado_playa',ownerNpc:'Doña Teresa, mercadera',fl:'tile',wc:'#e0f2fe',dw:2,st:[
{k:'counter',n:'Mostrador Costa Fresca',seller:'Doña Teresa, mercadera',i:'Alternativa local en Costa Dorada a precios accesibles.',x:86,z:-103.3,w:3.4,d:.9,h:1.05,c:'#0284c7',sol:1,o:()=>[[`Coco fresco $${p(ITEMS.coco_fresco.c)} (+18 hambre, +15 energía)`,()=>{const r=buy(ITEMS.coco_fresco.c,'h',18,'Agua de coco fresca en Mercado Costa Fresca.');if(r.startsWith('Agua'))S.e=Math.min(100,S.e+15);return r}],[`Comida criolla $${p(ITEMS.plato_criollo.c)} (+55 hambre)`,()=>buy(ITEMS.plato_criollo.c,'h',55,'Comida casera sin sobreprecio turístico.')],[`💧 Botella potable $${p(ITEMS.botella_agua.c)}`,()=>buyItem('botella_agua')],[`🍖 Comida para mascota $${p(ITEMS.comida_mascota.c)}`,()=>buyItem('comida_mascota')],['🛒 Víveres y bebidas',()=>{marketSuppliesDlg('food');return ''}]]}]},'playa');
bld(85.5,-48,7.5,5,3.8,'#14b8a6','Heladería del Malecón','Helados tropicales, batidas frías y vista al Caribe.',null,{id:'heladeria',fl:'tile',wc:'#f0fdfa',dw:2,st:[
{k:'counter',n:'Barra Heladería',seller:'Heladero Nico',i:'Helados de mango, chinola, agua fría y turno de barra.',x:85.5,z:-49.3,w:3.2,d:.9,h:1.05,c:'#0d9488',sol:1,o:()=>[[`Helado tropical $${p(6)} (+20 hambre, +15 energía)`,()=>{const r=buy(6,'h',20,'Helado de mango y chinola frente a la brisa marina.');if(r.startsWith('Helado'))S.e=Math.min(100,S.e+15);return r}],[`Coco frío $${p(8)} (+18 hambre, +18 energía)`,()=>{const r=buy(8,'h',18,'Agua de coco bien fría.');if(r.startsWith('Agua'))S.e=Math.min(100,S.e+18);return r}],[`🥡 Para llevar: Coco frío $${p(8)} (al inventario)`,()=>buyItem('coco')],['🍦 Turno de barra 3h (+$14)',()=>{if(S.e<20)return 'Estás agotado.';return timedJob('Heladería',180,()=>{S.m+=14;S.e=Math.max(0,S.e-16);S.y=Math.max(0,S.y-6);S.shifts++;H('m',2);return 'Turno en Heladería del Malecón completado (+$14).'})}]]}]},'playa');
bld(26,30,8,5.2,4.2,'#9333ea','Drink La Esquina Caliente','Vida nocturna de Barrio Sur hasta las 4 AM: música a tope, frías, coro y DJ.',null,{id:'drink_sur',fl:'tile',wc:'#2e1065',dw:2.2,st:[
{k:'counter',n:'Barra La Esquina Caliente',seller:'DJ Chulo',i:'Abierto 18:00–04:00. Cerveza Gobernador, Ron Grabul, coro y DJ.',x:26,z:28.7,w:3.6,d:.9,h:1.05,c:'#7e22ce',sol:1,o:()=>[[`🍺 Cerveza Gobernador fría $${p(10)} (+16 energía)`,()=>{const r=buy(10,'e',16,'Una Gobernador bien vestida de novia mientras suena el dembow.');if(r.startsWith('Una'))S.vices.drunk=Math.min(100,(S.vices.drunk||0)+24),S.vices.alc=Math.min(100,(S.vices.alc||0)+9);return r}],[`🥃 Trago de Ron Grabul $${p(12)} (+22 energía)`,()=>{const r=buy(12,'e',22,'Trago fuerte de Ron Grabul en el coro nocturno.');if(r.startsWith('Trago'))S.vices.drunk=Math.min(100,(S.vices.drunk||0)+34),S.vices.alc=Math.min(100,(S.vices.alc||0)+13);return r}],[`🍾 Llevar Botella de Ron Grabul $${p(26)}`,()=>buyItem('ron_grabul')],[`🍺 Llevar Cerveza Gobernador $${p(10)}`,()=>buyItem('cerveza_gobernador')],['🛒 Comprar Cerveza / Ron / Cigarrillos / Vape',()=>{marketSuppliesDlg('food');return ''}],['🎧 Turno nocturno DJ / Seguridad 4h (+$20)',()=>{if(S.e<22)return 'Estás agotado.';return timedJob('DJ y seguridad',240,()=>{S.m+=20;S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-10);S.shifts++;H('c',3);H('g',2);return 'Turno nocturno en Drink La Esquina Caliente completado (+$20).'})}]]},
{k:'speaker',n:'Torre de Bocinas Chipeo',i:'Bajos retumbando hasta la madrugada.',x:22.8,z:28.2,w:.95,d:.85,h:1.6,c:'#1e1b4b',sol:1}]},'barrio');
bld(-15,-102,9,5.5,6.5,'#0f172a','Club Nocturno Neón Cero','Lounge VIP abierto de 19:00 a 04:00 en Distrito Central.',null,{id:'club_vip',fl:'marble',wc:'#1e1b4b',dw:2.4,st:[
{k:'counter',n:'Barra Neón VIP',seller:'Hostess Luna',i:'Abierto 19:00–04:00. Cócteles VIP, ambiente con aire acondicionado y turno nocturno.',x:-15,z:-103.4,w:4,d:.9,h:1.05,c:'#be185d',sol:1,o:()=>[[`🍸 Cóctel Neón VIP $${p(24)} (+30 energía)`,()=>{const r=buy(24,'e',30,'Cóctel helado bajo luces neón y aire a 19°C.');if(r.startsWith('Cóctel'))S.vices.drunk=Math.min(100,(S.vices.drunk||0)+26);return r}],['💼 Turno Bartender VIP 4h (+$26)',()=>{if(S.e<22)return 'Estás agotado.';return timedJob('Bartender VIP',240,()=>{S.m+=26;S.e=Math.max(0,S.e-20);S.y=Math.max(0,S.y-8);S.shifts++;H('m',3);return 'Turno nocturno en Club Neón Cero completado (+$26).'})}]]},
{k:'speaker',n:'Cabina DJ Neón',i:'Música electrónica y caribeña hasta las 4 AM.',x:-18.4,z:-103,w:1.1,d:.9,h:1.5,c:'#38bdf8',sol:1}]},'ciudad');
// --- 2 Bombas de Gasolina Exteriores (islas abiertas con bombero despachador) ---
const gasOpts=(attendant)=>[[S.moto?`⛽ ${attendant||'Bombero'} llena moto $${p(10)} (+60)`:'Necesitas moto para echar gasolina',()=>S.moto?fuelBulk('fuel',10,60):'No tienes moto aún.'],[S.car?`⛽ ${attendant||'Bombero'} llena carro $${p(16)} (+60)`:'Necesitas carro para echar gasolina',()=>S.car?fuelBulk('fuel2',16,60):'No tienes carro aún.'],...['moto','car'].filter(k=>S[k]).map(k=>[`⚡ Diagnóstico rápido de emisores${S.moto&&S.car?` ${k==='car'?'carro':'moto'}`:''} $${p(6)} (+40%)`,()=>fixVeh('tir',6,'Reajustas los emisores y compruebas el campo de levitación.',40,k)]),[`🛢️ Comprar bidón de gasolina $${p(16)}`,()=>buyItem('bidon')],[`🧴 Comprar cuarto de aceite $${p(14)}`,()=>buyItem('aceite')],[`🔧 Comprar kit de calibración $${p(18)}`,()=>buyItem('parche')],[`🩹 Comprar botiquín $${p(22)}`,()=>buyItem('botiquin')]];
bld(50,-14,9.4,5.8,3.9,'#dc2626','Bomba Cero-Oil','Estación de gasolina exterior al aire libre con islas de surtidores y bombero despachador.',null,{id:'gas1',openAir:1,fl:'cement',wc:'#fee2e2',dw:9,st:[
{k:'pump',outdoor:1,n:'Surtidor 1 · Bomba Cero-Oil',seller:'Don Nico, bombero',i:'Estación exterior: Don Nico te reposta gasolina, aceite o bidones.',x:47.6,z:-13.6,w:1.05,d:.95,h:1.85,c:'#dc2626',sol:1,o:()=>gasOpts('Don Nico')},
{k:'pump',outdoor:1,n:'Surtidor 2 · Bomba Cero-Oil',seller:'Don Nico, bombero',i:'Isla exterior de combustible y lubricantes.',x:52.4,z:-13.6,w:1.05,d:.95,h:1.85,c:'#f59e0b',sol:1,o:()=>gasOpts('Don Nico')}]},'puerto');
bld(32,-88,9.4,5.8,4.0,'#0284c7','Estación Sol-Gas','Bomba de gasolina exterior moderna entre Distrito Central y Costa Dorada.',null,{id:'gas2',openAir:1,fl:'cement',wc:'#e0f2fe',dw:9,st:[
{k:'pump',outdoor:1,n:'Surtidor 1 · Sol-Gas',seller:'Jairo, bombero',i:'Estación exterior: Jairo te reposta gasolina y revisa emisores.',x:29.8,z:-87.6,w:1.05,d:.95,h:1.85,c:'#0284c7',sol:1,o:()=>gasOpts('Jairo')},
{k:'pump',outdoor:1,n:'Surtidor 2 · Sol-Gas',seller:'Jairo, bombero',i:'Gasolina, aceites sintéticos y calibración de emisores.',x:34.2,z:-87.6,w:1.05,d:.95,h:1.85,c:'#eab308',sol:1,o:()=>gasOpts('Jairo')}]},'ciudad');

// --- 2 Plantas de Gas GLP Exteriores (cilindros de cocina + vehículos a gas GLP) ---
const glpOpts=(attendant)=>[
  [`🔥 Comprar Tanque de Gas GLP 25 lb lleno ($${p(22)})`,()=>buyGasTank()],
  [`🔄 Recargar tu Tanque de Gas GLP al 100% ($${p(12)})`,()=>refillGasTank()],
  ...(S.moto?[[S.vs&&S.vs.moto&&S.vs.moto.glp?`⛽ ${attendant||'Despachador'} reposta Moto con GLP ($${p(6)} · +65%)`:`🔧 Instalar Kit Gas GLP en Moto ($${p(95)} · ahorra 45%)`,()=>S.vs&&S.vs.moto&&S.vs.moto.glp?fuelGlpVeh('moto'):installGlpKit('moto')]]:[]),
  ...(S.car?[[S.vs&&S.vs.car&&S.vs.car.glp?`⛽ ${attendant||'Despachador'} reposta Carro con GLP ($${p(9)} · +65%)`:`🔧 Instalar Kit Gas GLP en Carro ($${p(160)} · ahorra 45%)`,()=>S.vs&&S.vs.car&&S.vs.car.glp?fuelGlpVeh('car'):installGlpKit('car')]]:[])
];
bld(43,-22,9.2,5.6,3.9,'#ea580c','Planta de Gas Cero-GLP','Envasadora exterior de Gas GLP: recarga tanques de estufa y reposta vehículos a gas.',null,{id:'glp1',openAir:1,isGasPlant:1,fl:'cement',wc:'#ffedd5',dw:9,st:[
{k:'glp_tank',outdoor:1,n:'Tanque Industrial Cero-GLP',i:'Depósito presurizado de Gas Licuado de Petróleo (GLP).',x:40.8,z:-23.0,w:2.8,d:1.4,h:1.75,c:'#f8fafc',sol:1},
{k:'glp_pump',outdoor:1,n:'Despacho GLP · Cero-GLP',seller:'Don Cheo, despachador GLP',i:'Recarga tanques de gas para tu estufa o reposta vehículos con Kit GLP.',x:45.2,z:-21.6,w:1.1,d:.95,h:1.85,c:'#ea580c',sol:1,o:()=>glpOpts('Don Cheo')}]},'puerto');
bld(-30,-102,9.2,5.6,3.9,'#d97706','Envasadora Caribe-Gas GLP','Planta de gas exterior en Distrito Central para cilindros domésticos y vehículos a GLP.',null,{id:'glp2',openAir:1,isGasPlant:1,fl:'cement',wc:'#fef3c7',dw:9,st:[
{k:'glp_tank',outdoor:1,n:'Tanque Industrial Caribe-Gas',i:'Reserva presurizada de Gas GLP para Distrito Central.',x:-32.2,z:-103.0,w:2.8,d:1.4,h:1.75,c:'#f8fafc',sol:1},
{k:'glp_pump',outdoor:1,n:'Despacho GLP · Caribe-Gas',seller:'Ramón, despachador GLP',i:'Compra/recarga cilindros de 25 lb o reposta vehículos con GLP.',x:-27.8,z:-101.6,w:1.1,d:.95,h:1.85,c:'#d97706',sol:1,o:()=>glpOpts('Ramón')}]},'ciudad');
const PALM=[[-6,-14],[7,-15],[-6,15.2],[6,19],[-21,5.5],[21,-5.5],[-31,-18],[31,5.5],[92,-105],[92,-94],[92,-83],[92,-69],[92,-58],[92,-46],[68,-71.2],[82,-84],[48,-62],[48,-96],[-8,-52],[8,-52],[-8,-98],[8,-98],[52,-54],[70,-54],[88,-54],[94,-83],[94,-62],[94,-90],[-22,-54],[22,-54],[-22,-96],[22,-96]];

// ---------- Vehículos ----------
const VH=[];let riding=null,vel=0,ang=0;
// --- Cajeros ATM 3D físicos en los 4 distritos + Bancos de Parques interactivos ---
function atmOpts(bk,place){return[
  [`💵 Depositar $50 en ${bk==='coop'?'Cooperativa Sur':'Banco de Cero'}`,()=>{if(typeof anm==='function')anm(pl,'pay',1.4);if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');return bankOp(bk,'dep',50)}],
  [`💸 Retirar $50 de ${bk==='coop'?'Cooperativa Sur':'Banco de Cero'}`,()=>{if(typeof anm==='function')anm(pl,'receive',1.4);if(typeof AUDIO!=='undefined')AUDIO.play('ui_cash');return bankOp(bk,'wdr',50)}],
  ['🏦 Abrir panel completo de Banco',()=>{if(typeof anm==='function')anm(pl,'use',1.2);bankDlg(bk);return ''}],
  ['📡 Recargar datos móviles CERO-NET',()=>{dataPackDlg('ATM '+place);return ''}],
  ['💻 Hackear cajero ATM (USB Cero-OS · riesgo)',()=>{if(typeof anm==='function')anm(pl,'use',1.8);return hackTarget('atm',place)}]
]}
[
  {k:'atm',outdoor:1,atmId:'atm_ciudad',n:'🏧 Cajero ATM · Banco de Cero',i:'Cajero automático 24h en Distrito Central.',x:21.2,z:-83.2,w:.95,d:.85,h:1.95,c:'#1e3a8a',sol:1,o:()=>typeof PHYS!=='undefined'?PHYS.atmOptions('atm_ciudad'):atmOpts('cero','Distrito Central')},
  {k:'atm',outdoor:1,atmId:'atm_barrio',n:'🏧 Cajero ATM · Barrio Sur',i:'Cajero automático 24h junto a Cooperativa del Sur.',x:21.5,z:22.0,w:.95,d:.85,h:1.95,c:'#047857',sol:1,o:()=>typeof PHYS!=='undefined'?PHYS.atmOptions('atm_barrio'):atmOpts('coop','Barrio Sur')},
  {k:'atm',outdoor:1,atmId:'atm_playa',n:'🏧 Cajero ATM · Costa Dorada',i:'Cajero automático 24h en zona turística.',x:53.0,z:-86.5,w:.95,d:.85,h:1.95,c:'#0284c7',sol:1,o:()=>typeof PHYS!=='undefined'?PHYS.atmOptions('atm_playa'):atmOpts('cero','Costa Dorada')},
  {k:'atm',outdoor:1,atmId:'atm_puerto',n:'🏧 Cajero ATM · Puerto Industrial',i:'Cajero automático 24h para obreros y transportistas.',x:55.5,z:22.0,w:.95,d:.85,h:1.95,c:'#1d4ed8',sol:1,o:()=>typeof PHYS!=='undefined'?PHYS.atmOptions('atm_puerto'):atmOpts('coop','Puerto Industrial')},
  {k:'bench_park',outdoor:1,n:'🪑 Banco del Parque Comunitario (Barrio Sur)',i:'Descansa a la sombra de los árboles.',x:-26.0,z:18.8,w:2.1,d:.8,h:.65,c:'#92400e',sol:1,o:()=>[['🪑 Sentarte y descansar 30m (+22 energía)',()=>{pl.pose='sit';if(typeof anm==='function')anm(pl,'sit',2.5);adv(30,'sleep');S.e=Math.min(100,S.e+22);return 'Te sientas en el parque de Barrio Sur a tomar fresco (+22 energía).'}]]},
  {k:'bench_park',outdoor:1,n:'🪑 Banco del Parque Cívico (Distrito Central)',i:'Vista a la plaza verde y la fuente.',x:-26.0,z:-64.0,w:2.1,d:.8,h:.65,c:'#92400e',sol:1,o:()=>[['🪑 Sentarte y descansar 30m (+22 energía)',()=>{pl.pose='sit';if(typeof anm==='function')anm(pl,'sit',2.5);adv(30,'sleep');S.e=Math.min(100,S.e+22);return 'Descansas en el Parque Cívico del Centro (+22 energía).'}]]},
  {k:'bench_park',outdoor:1,n:'🪑 Banco del Paseo Costero (Playa)',i:'Brisa marina frente al Mar Caribe.',x:88.5,z:-78.0,w:2.1,d:.8,h:.65,c:'#92400e',sol:1,o:()=>[['🪑 Sentarte mirando el mar 30m (+26 energía)',()=>{pl.pose='sit';if(typeof anm==='function')anm(pl,'sit',2.5);adv(30,'sleep');S.e=Math.min(100,S.e+26);return 'Disfrutas la brisa marina desde el banco del malecón (+26 energía).'}]]},
  {k:'garage_sign',outdoor:1,n:'🅿️ Garaje Privado · Tu Casa',i:'Guarda, estaciona o llama tus vehículos comprados (patineta eléctrica, moto de plataforma, carro) junto a tu casa en Barrio Sur.',x:34.2,z:12.2,w:1.1,d:.9,h:1.8,c:'#0284c7',sol:1,o:()=>typeof PHYS!=='undefined'?[['🅿️ Abrir Garaje Privado (Guardar / Sacar vehículos)',()=>{PHYS.openHomeGarageDlg();return ''}]]:[]}
].forEach(s=>ST.push(s));
function mkV(t,c,x,z){const v={n:{moto:'Moto de plataforma',car:'Carro',bici:'Patineta eléctrica'}[t],veh:1,t,c,x,z,dir:1,sp:8,g:t==='bici'?1:'N',on:false,lean:0,stall:0};
  if(t==='car'){
    const car=S.vs?.car,unit=S.vehWorld?.units?.[car?.unitId];
    if(unit?.owner==='Jugador')Object.assign(v,{bodyModel:car.bodyModel,n:unit.n,c:car.col||unit.color});
  }
  VH.push(v);return v}
mkV('bici','#e63946',-4,7);
function spawnMoto(){if(S.impound&&S.impound.moto)return;S.fuel=S.fuel||0;if(!VH.some(v=>v.t==='moto'))mkV('moto',(S.vs&&S.vs.moto&&S.vs.moto.col)||'#2b2d42',9,-5)}if(S.moto)spawnMoto();
function buyMoto(){if(S.moto)return 'Ya tienes moto.';if(S.m<650)return 'La moto usada cuesta $650.';S.m-=650;S.moto=1;S.fuel=40;spawnMoto();H('g',1);news('Compraste una moto usada.');return '«Es tuya. Tiene algo de gasolina.» La moto está frente al taller.'}
function refuel(){const c=p(12);if(S.fuel>=100)return 'El tanque está lleno.';if(S.m<c)return 'No te alcanza para gasolina.';S.m-=c;S.fuel=Math.min(100,S.fuel+50);return 'Llenas medio tanque.'}

// ---------- Acciones, supervivencia y encargos ----------
function wage(){const cTier=(S.edu.certs&&S.edu.certs.mec)||0;const certBon=cTier>0?cTier*2:(S.edu.courses.mec?4:0);const pracBon=S.huella?Math.floor((S.huella.trades.mec||0)/15):0;return 16+3*Math.floor(S.shifts/5)+(R('Chino, mecánico')>=25?2:0)+certBon+pracBon+(S.st.chinoRaise||0)}
function buy(c,k,v,t){c=p(c);if(S.m<c)return 'No te alcanza el dinero.';S.m-=c;S[k]=Math.min(100,S[k]+v);adv(k==='y'?15:10);return t}
function buyRosa(c,k,v,t){const cost=p(c);if(S.m>=cost){S.m-=cost;S[k]=Math.min(100,S[k]+v);addR('Doña Rosa',1);H('m',1);adv(10);return t}
if(R('Doña Rosa')>=8&&S.fiado+cost<=45){S.fiado+=cost;if(!S.fiadoD)S.fiadoD=S.d;S[k]=Math.min(100,S[k]+v);adv(10);return `No tienes efectivo, pero Rosa suspira y te apunta en la libreta: «Te lo fío porque te conozco. Me debes $${S.fiado}.»`}
return 'No te alcanza el dinero. '+(R('Doña Rosa')<8?'Gánate primero la confianza de Rosa para que te fíe.':'Tienes la libreta llena ($'+S.fiado+').')}
function payFiado(){if(!S.fiado)return 'No le debes nada a Rosa.';const c=Math.min(S.m,S.fiado);if(c<=0)return 'No tienes efectivo para abonar.';S.m-=c;S.fiado-=c;if(!S.fiado)S.fiadoD=0;addR('Doña Rosa',5);H('m',3);H('g',2);return S.fiado?`Abonas $${c} a tu libreta. Restan $${S.fiado}.`:'¡Libreta saldada! Rosa sonríe: «Así da gusto fiar.»'}
function work(){const h=S.t/60;if(!S.job)return '«¿Y tú quién eres? Habla primero con Chino.»';if(S.st.jobEmployer==='wb_taller_sur')return 'Ahora trabajas para Maestro Tito. Habla con Chino si quieres regresar.';if(S.y<25)return 'Chino arruga la nariz: «Hermano, date una ducha primero. Así no puedes atender clientes.»';if(h<6||h>14)return 'Los turnos son de 6:00 a 14:00 para terminar a las 18:00.';if(S.e<25)return 'Estás muy cansado para trabajar.';
  const finish=()=>{
    S.jobTrack=Object.assign({lastWorkDay:0,hiredDay:0,missedDays:0,lateDays:0,warnings:0,firedCount:0,firedDay:0},S.jobTrack||{});const late=h>10;const w=late?Math.max(8,Math.round(wage()*.8)):wage();anm(pl,'hammer',3);S.m+=w;S.e=Math.max(0,S.e-22);S.y=Math.max(0,S.y-14);S.shifts++;S.jobTrack.lastWorkDay=S.d;S.jobTrack.missedDays=0;let note=`Turno terminado: +$${w}. Turnos hechos: ${S.shifts}.`;if(late){S.jobTrack.lateDays++;addR('Chino, mecánico',-2);note=`Llegaste tarde (${typeof fmtT==='function'?fmtT(S.t):Math.floor(h)+':00'}): Chino descuenta 20% del turno (+$${w}). Tardanzas: ${S.jobTrack.lateDays}/3.`;if(S.jobTrack.lateDays>=3){S.jobTrack.lateDays=0;S.jobTrack.warnings++;if(S.jobTrack.warnings>=3){S.job=0;S.jobTrack.firedCount++;S.jobTrack.firedDay=S.d;addR('Chino, mecánico',-8);if(typeof H==='function')H('m',-2);news('Chino te despidió del taller por tardanzas repetidas.');msg('Chino','Demasiadas llegadas tarde. Te pagué este último turno, pero ya busqué reemplazo.');note+=` ¡Amonestación ${S.jobTrack.warnings}/3! Chino te despidió por impuntualidad.`}else{msg('Chino',`Llevas varias llegadas tarde (amonestación ${S.jobTrack.warnings}/3). Si llegas a 3 te busco reemplazo.`);note+=` Recibes amonestación (${S.jobTrack.warnings}/3).`}}}else{addR('Chino, mecánico',3);H('g',1);H('m',1)}if(typeof HUELLA!=='undefined'){HUELLA.practice('mec','taller_turno',{diff:2,tool:1});HUELLA.trainApt('str',.8);HUELLA.learn('mecanica_veh','Taller de Chino')}if(typeof EDU!=='undefined')EDU.recordWorkExp('mec',1);checkCh();return note;
  };
  if(typeof WORK_SHIFT!=='undefined')return WORK_SHIFT.start({title:'🔧 Turno en Taller de Chino',subtitle:'Reparando motores y atendiendo vehículos en el taller',durationSec:7,gameMinutes:240,anim:'hammer',stayPos:{x:pl.x,z:pl.z},maxRadius:9,onComplete:finish});
  const r=finish();adv(240,'work');return r;}
function offerHomePower(id,message){
  if(id==='apto_ciudad'||S.util?.luz!=='none'||typeof utilDlg!=='function')return message;
  utilDlg(id,message+' Puedes contratar Cero-Luz ahora o después desde Servicios UBOX.');
  return '';
}
function rent(){if(S.m<45)return 'No tienes $45.';S.m-=45;S.rent=Math.max(S.rent,S.d)+7;S.st.room=1;news('Alquilaste un cuarto en Barrio Sur.');return offerHomePower('cuarto_p2',`Cuarto pagado hasta el día ${S.rent}.`)}
function findNearbyBed(){
  if(typeof cur!=='undefined'&&cur&&cur.k==='bed')return cur;
  const list=[];
  if(typeof upFloor!=='undefined'&&upFloor&&Array.isArray(upFloor.st)){
    for(const it of upFloor.st)if(it&&it.k==='bed')list.push(it);
    if(typeof HOME!=='undefined'&&typeof HOME.floorObjects==='function'){
      for(const it of HOME.floorObjects(upFloor.id))if(it&&it.k==='bed')list.push(it);
    }
  }else if(typeof inBld!=='undefined'&&inBld&&inBld.int&&Array.isArray(inBld.int.st)){
    for(const it of inBld.int.st)if(it&&it.k==='bed')list.push(it);
  }
  if(!list.length)return null;
  let best=list[0],bestD=Infinity;
  for(const b of list){
    const d=Math.hypot((b.x||0)-pl.x,(b.z||0)-pl.z);
    if(d<bestD){bestD=d;best=b}
  }
  return bestD<4.2?best:null;
}
function startBedSleep(bed,dur){
  const target=bed||findNearbyBed();
  if(!target||typeof pl==='undefined')return false;
  const d=Number.isFinite(dur)&&dur>0?dur:2.6;
  pl.bedSleep={x:target.x,z:target.z,d:target.d||1.5,h:target.h||.68,until:(typeof tm==='number'?tm:0)+d};
  if(typeof anm==='function')anm(pl,'sleep',d);
  return true;
}
function sleepHome(flId){const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  const local=typeof HOME_PROPERTIES_DEF!=='undefined'&&HOME_PROPERTIES_DEF[fid]?.groundHome;
  const ok=local?inBld?.int?.id===fid&&HOME.canEnter(fid).ok:
    (fid==='casa_barrio'&&S.home.ownBarrio)||(fid==='apto_ciudad'&&(S.home.ownApto||S.home.aptoRent>=S.d))||(S.rent>=S.d);
  if(!ok)return 'No tienes cuarto ni vivienda pagada. Paga el alquiler o compra una casa primero.';
  startBedSleep(null,2.6);
  const pwr=homePower(fid),isVip=fid==='apto_ciudad',isOwn=fid==='casa_barrio';
  const hasAC=isVip||(pwr&&S.appliances&&S.appliances.ac),hasFan=pwr&&S.appliances&&S.appliances.ventilador;
  const noisy=!hasAC&&typeof NOISE_EV!=='undefined'&&!!NOISE_EV&&fid!=='apto_ciudad';
  advanceToHour(7,'sleep');
  const eMax=typeof HUELLA!=='undefined'?HUELLA.bonuses().energyMax:100;
  S.e=hasAC?eMax:pwr?(noisy?Math.round(eMax*.86):eMax):(noisy?Math.round(eMax*.64):Math.round(eMax*.76));S.hp=Math.min(100,S.hp+(hasAC?32:(S.util.cama||isOwn||hasFan)?25:15));S.y=Math.max(0,S.y-(hasAC?1:hasFan?2:pwr?4:9));
  if(hasAC&&!isVip)addCeroBillCharge(4,'Consumo de aire acondicionado','consumo');
  if(noisy)return `Dormiste con el escándalo del carro chipeado afuera (${S.e}% energía). Un Aire Acondicionado aísla el ruido.`;
  if(!pwr)return 'Dormiste con calor sin luz ni abanico (apagón en Barrio Sur): solo recuperas 76% energía. Instala un inversor o mejora de vivienda.';
  return isVip?'Duermes con aire acondicionado y agua garantizada en Residencial Mirador. 100% energía y +30 salud.':(S.util.cama||isOwn)?'Descanso profundo en tu casa propia. 100% energía y +25 salud.':'Duermes completo. Despiertas con energía.'}
function findNearbyShower(){
  const list=(typeof upFloor!=='undefined'&&upFloor&&Array.isArray(upFloor.st))
    ?upFloor.st
    :(typeof inBld!=='undefined'&&inBld&&inBld.int&&Array.isArray(inBld.int.st)?inBld.int.st:[]);
  let best=null,bestD=99;
  for(const o of list){
    if(!o||o.k!=='shower')continue;
    const d=typeof pl!=='undefined'?Math.hypot((o.x||0)-pl.x,(o.z||0)-pl.z):0;
    if(d<bestD){bestD=d;best=o}
  }
  return best?{x:best.x,z:best.z}:null;
}
function washPublic(){
  if(S.m<p(3))return 'No te alcanza el dinero.';
  const water=hasWater('barrio',false);
  if(typeof pl!=='undefined'&&typeof tm==='number'){pl.showeringUntil=tm+3.2;pl.showerTarget=findNearbyShower()}
  if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('wash_public',{subject:'Jugador'});
  return buy(3,'y',water?70:28,water?'Ducha con agua tibia.':'Solo hay cubetas (+28 higiene).');
}
function washHome(flId){const fid=flId||(upFloor&&upFloor.id)||'cuarto_p2';
  const showerSpot=typeof findNearbyShower==='function'?findNearbyShower():null;
  if(!hasWater(fid==='apto_ciudad'?'ciudad':'barrio',true))return '🚰 Abres la llave y solo sale aire: hay escasez de agua en Barrio Sur (o no tienes conexión). Instala un Tinaco/Cisterna, conéctate o redirige el acueducto en la Planta Cero-Agua.';
  if(fid==='apto_ciudad'||fid==='casa_barrio'||S.rent>=S.d){
    const watRes=typeof consumeHomeWater==='function'?consumeHomeWater(35,fid):{ok:true,source:'red'};
    if(!watRes.ok)return watRes.reason;
    const heater=fid==='casa_barrio'&&typeof OBJ3D!=='undefined'&&OBJ3D.ensure().instances.seed_bano_cal,hot=!!(heater&&heater.on&&!heater.broken&&OBJ3D.checkPower(heater));
    if(typeof consumeHomePower==='function')consumeHomePower(hot?280:35,fid,hot?'calentador de ducha':'luz del baño');
    S.y=Math.min(100,S.y+(fid==='apto_ciudad'?95:hot?90:fid==='casa_barrio'?65:75));if(hot)S.e=Math.min(100,S.e+12);if(typeof pl!=='undefined'&&typeof tm==='number'){pl.showeringUntil=tm+3.2;pl.showerTarget=showerSpot}adv(15);
    const note=watRes.source==='tinaco'?` (Tinaco: ${Math.round(watRes.tinacoLevel)}L)`:watRes.source==='cisterna_bomba'?` (Cisterna: ${Math.round(watRes.cisternaLevel)}L · bomba ${watRes.powerSource})`:'';
    return (fid==='apto_ciudad'?'Ducha caliente con presión VIP 24/7 (+95 higiene)':hot?'Te duchas con agua caliente del calentador (+90 higiene, +12 energía)':fid==='casa_barrio'?'Te duchas con agua fría en casa (+65 higiene)':'Te duchas en casa con buena presión (+75 higiene)')+note+'.';
  }
  const before=S.y,result=buy(2,'y',65,'Te cuelas rápido en el baño compartido por $2.');if(S.y>before&&typeof pl!=='undefined'&&typeof tm==='number'){pl.showeringUntil=tm+3.2;pl.showerTarget=showerSpot}return result}
function sleepStreet(){advanceToHour(7,'sleep');S.e=Math.min(100,S.e+45);S.hp=Math.max(1,S.hp-8);ensureMedical();const gotIll=!Object.keys(S.medical.ailments).length&&Math.random()<.28;if(gotIll)addMedicalAilment('gripe_tropical',48,'dormir a la intemperie');if(Math.random()<.4){const l=Math.round(S.m*.3);S.m-=l;news('Te robaron durmiendo en la calle.');return `Alguien te robó $${l} mientras dormías.`+(gotIll?' Además amaneces con gripe tropical.':'')}return gotIll?'Dormiste con frío a la intemperie y amaneces con gripe tropical. Pasa por la Botica de Doña Milagros.':'Dormiste mal, con frío y un ojo abierto.'}
function recordMikeyDebtPayment(amount,creditMikey){
  const activeLoans=(S.phys&&Array.isArray(S.phys.loans)?S.phys.loans:[]).filter(l=>l&&(l.status==='activo'||l.status==='mora')&&(l.remaining||0)>0&&(l.offerId==='barrio_mikey'||/mikey/i.test(l.lender||'')));
  const loanDue=Math.max(0,Math.round(activeLoans.reduce((sum,l)=>sum+(Number(l.remaining)||0),0)*100)/100);
  const baseDebt=Math.max(0,Math.round((Number(S.debt)||0)*100)/100);
  const totalDue=Math.round((baseDebt+loanDue)*100)/100;
  const requested=Math.min(Math.max(0,Math.round((Number(amount)||0)*100)/100),totalDue);
  if(!requested)return 0;
  const paidBase=Math.min(requested,baseDebt);
  S.debt=Math.max(0,Math.round((baseDebt-paidBase)*100)/100);
  let left=Math.max(0,Math.round((requested-paidBase)*100)/100),paidLoans=0;
  for(const l of activeLoans){
    if(left<=0)break;
    const rem=Math.max(0,Math.round((Number(l.remaining)||0)*100)/100);
    const take=Math.min(rem,left);
    if(take<=0)continue;
    l.remaining=Math.max(0,Math.round((rem-take)*100)/100);
    if(l.remaining===0)l.status='pagado';
    paidLoans=Math.round((paidLoans+take)*100)/100;
    left=Math.max(0,Math.round((left-take)*100)/100);
  }
  const paid=Math.round((paidBase+paidLoans)*100)/100;
  if(!paid)return 0;
  S.paidW=Math.round(((Number(S.paidW)||0)+paid)*100)/100;
  S.st=S.st||{};
  S.st.paid=1;
  if(creditMikey&&typeof findNpc==='function'){
    const mikey=findNpc('Mikey');
    if(mikey&&mikey.L)mikey.L.m=Math.max(0,Math.round(((Number(mikey.L.m)||0)+paid)*100)/100);
  }
  return paid;
}
function activeNpcLoansFor(npcName){
  const list=S.phys&&Array.isArray(S.phys.loans)?S.phys.loans:[];
  if(npcName==='Mikey')return list.filter(l=>l&&(l.status==='activo'||l.status==='mora')&&(l.remaining||0)>0&&(l.offerId==='barrio_mikey'||/mikey/i.test(l.lender||'')));
  if(npcName==='El Gato, empeñero')return list.filter(l=>l&&(l.status==='activo'||l.status==='mora')&&(l.remaining||0)>0&&(l.offerId==='barrio_gato'||/gato/i.test(l.lender||'')));
  return [];
}
function npcLoanTotalFor(npcName){
  return Math.max(0,Math.round(activeNpcLoansFor(npcName).reduce((sum,l)=>sum+(Number(l.remaining)||0),0)*100)/100);
}
function mikeyTotalDebt(){
  return Math.max(0,Math.round(((Number(S.debt)||0)+npcLoanTotalFor('Mikey'))*100)/100);
}
function applyNpcLoanPayment(npcName,amount){
  let left=Math.max(0,Math.round((Number(amount)||0)*100)/100),applied=0;
  for(const l of activeNpcLoansFor(npcName)){
    if(left<=0)break;
    const rem=Math.max(0,Math.round((Number(l.remaining)||0)*100)/100);
    const take=Math.min(rem,left);
    if(take<=0)continue;
    l.remaining=Math.max(0,Math.round((rem-take)*100)/100);
    if(l.remaining===0)l.status='pagado';
    applied=Math.round((applied+take)*100)/100;
    left=Math.max(0,Math.round((left-take)*100)/100);
  }
  return applied;
}
function payDebt(amt){
  if(typeof cashSync==='function')cashSync();
  const totalDue=mikeyTotalDebt();
  if(!(totalDue>0))return 'Ya no debes nada.';
  const requested=amt===undefined?50:Number(amt);
  if(!Number.isFinite(requested)||requested<=0)return 'Indica un monto válido para pagar.';
  const c=Math.min(Math.round(requested*100)/100,totalDue);
  if(S.m<c)return `No tienes $${c} para pagar.`;
  S.m=Math.max(0,Math.round((S.m-c)*100)/100);
  recordMikeyDebtPayment(c,true);
  if(typeof cashSync==='function')cashSync();
  H('c',2);addR('Mikey',4);checkCh();
  if(typeof save==='function')save();
  const left=mikeyTotalDebt();
  return left?`Pagas $${c}. Deuda restante: $${left}.`:'¡Saldaste toda la deuda con Mikey! El barrio comenta que cumples tu palabra.'
}
function payBillByCash(amount){
  if(!S.bill)return 'No tienes recibos pendientes.';
  const c=Math.min(S.bill,Math.max(0,Math.round(Number(amount)||0)));
  if(!c)return 'Indica un monto válido para pagar.';
  if(S.m<c)return `No te alcanza el efectivo: necesitas $${c}.`;
  S.m-=c;settleCeroBill(c,'Efectivo');
  if(!S.bill)S.utilityDebt={overdueDays:0,suspended:0,planUntil:0};
  H('k',3);
  return S.bill?`Abonaste $${c} en efectivo. Saldo pendiente: $${S.bill}.`:`Pagaste $${c} al Consorcio Cero. «Gracias por financiar el futuro.»`;
}
function payBill(){if(!S.bill)return 'No tienes recibos pendientes.';return payBillByCash(S.bill)}
function payBillFromBank(bk,amount){
  if(!S.bill)return 'No tienes recibos pendientes.';
  if(!BANKS[bk]||!bankAccounts()[bk])return 'No tienes una cuenta habilitada en ese banco.';
  const c=Math.min(S.bill,Math.max(0,Math.round(Number(amount)||0)));
  const balance=Math.max(0,Number(S.banks&&S.banks[bk])||0);
  if(!c)return 'Indica un monto válido para pagar.';
  if(balance<c)return `Saldo insuficiente en ${BANKS[bk].n}: necesitas $${c}.`;
  S.banks[bk]-=c;syncBankTotal();settleCeroBill(c,BANKS[bk].n);
  S.txLog.unshift({d:S.d,b:bk,t:'Pago recibo Consorcio Cero',a:-c});S.txLog=S.txLog.slice(0,20);
  if(!S.bill)S.utilityDebt={overdueDays:0,suspended:0,planUntil:0};
  H('k',3);
  return S.bill?`Abonaste $${c} desde ${BANKS[bk].n}. Saldo pendiente: $${S.bill}.`:`Pagaste $${c} al Consorcio Cero desde ${BANKS[bk].n}.`;
}
function negotiateBill(){
  if(!S.bill)return 'No tienes recibos pendientes.';
  const down=Math.max(20,Math.ceil(S.bill*.25));
  if(S.m<down)return `El acuerdo requiere un abono inicial de $${down}.`;
  S.m-=down;settleCeroBill(down,'Efectivo · plan de pago');
  S.utilityDebt={overdueDays:0,suspended:0,planUntil:S.d+7};
  msg('Consorcio Cero',`Acuerdo activo hasta el día ${S.utilityDebt.planUntil}. Saldo pendiente: $${S.bill}.`);
  return `Abonaste $${down}. Restablecieron el servicio y tienes hasta el día ${S.utilityDebt.planUntil} para pagar $${S.bill}.`;
}
function workCorp(){const h=S.t/60;if(h<7||h>15)return 'Oficina abierta de 7:00 a 15:00.';if(S.y<50)return 'Seguridad te frena: «Código de higiene corporativa mínimo: 50%.»';if(S.hon.g<5&&S.hon.k<0)return 'Recursos Humanos: «Necesitamos mejores referencias en la isla.»';if(S.e<28)return 'Estás muy cansado para oficina.';const base=Math.round(20*eduMult()),bon=(S.idDoc&&!S.wanted&&!S.charges.length)?3:0;
  const finish=()=>{S.m+=base+bon;S.e=Math.max(0,S.e-24);S.y=Math.max(0,S.y-8);S.shifts++;H('k',3);H('g',1);checkCh();return `Turno administrativo completado: +$${base+bon}${bon?' (incluye +$3 bono ciudadano verificado)':''}${S.edu.lvl?' (bono estudios)':''}.`};
  if(typeof WORK_SHIFT!=='undefined')return WORK_SHIFT.start({title:'🏢 Turno Administrativo',subtitle:'Procesando expedientes en Torre Consorcio',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:finish});
  const r=finish();adv(240,'work');return r;}
function workPort(){const h=S.t/60;if(h<5||h>17)return 'El muelle opera turnos de 5:00 a 17:00.';if(S.e<30)return 'Necesitas al menos 30% de energía para estibar carga.';
  const finish=()=>{S.m+=16;S.e=Math.max(0,S.e-28);S.y=Math.max(0,S.y-22);S.shifts++;addR('Mateo, sindicalista',4);H('g',2);H('m',2);anm(pl,'hammer',2.5);checkCh();return 'Turno de estibador en el puerto: +$16. Acabas cubierto de polvo y sudor.'};
  if(typeof WORK_SHIFT!=='undefined')return WORK_SHIFT.start({title:'⚓ Turno Estibador del Puerto',subtitle:'Cargando contenedores y mercancía en el muelle',durationSec:7,gameMinutes:240,anim:'hammer',stayPos:{x:pl.x,z:pl.z},maxRadius:10,onComplete:finish});
  const r=finish();adv(240,'work');return r;}
function workHotel(){const h=S.t/60;if(h<7||h>19)return 'Turnos de hotel de 7:00 a 19:00.';if(S.y<45)return 'La gerente te mira el uniforme: «Aquí vendemos perfección. Dúchate primero.»';if(S.e<25)return 'Estás agotado para atender turistas.';const hosp=!!S.edu.courses.hosp,base=Math.round((hosp?25:16)*eduMult()),tip=Math.round(Math.random()*(hosp?3:2)),bon=(S.idDoc&&!S.wanted&&!S.charges.length)?3:0;
  const finish=()=>{S.m+=base+tip+bon;S.e=Math.max(0,S.e-22);S.y=Math.max(0,S.y-12);S.shifts++;addR('Camila, hotel',4);H('m',2);H('g',1);checkCh();return `Turno ${hosp?'Concierge Bilingüe':'en Sol Dorado'}: +$${base+bon} y $${tip} de propina${bon?' (incluye bono Cédula)':''}.`};
  if(typeof WORK_SHIFT!=='undefined')return WORK_SHIFT.start({title:`🏨 Turno ${hosp?'Concierge VIP':'Hotel Sol Dorado'}`,subtitle:'Recibiendo huéspedes y atendiendo recepción',durationSec:6.5,gameMinutes:240,anim:'use',onComplete:finish});
  const r=finish();adv(240,'work');return r;}
function workGuard(){const h=S.t/60;if(h<8||h>17)return 'La playa tiene socorrista de 8:00 a 17:00.';if(S.e<22)return 'Demasiado cansado para vigilar el mar.';
  const finish=()=>{S.m+=12;S.e=Math.max(0,S.e-18);S.y=Math.max(0,S.y-10);S.shifts++;H('g',2);checkCh();return 'Turno de socorrista en Costa Dorada: +$12. Sol, brisa y turistas imprudentes.'};
  if(typeof WORK_SHIFT!=='undefined')return WORK_SHIFT.start({title:'🛟 Turno Socorrista',subtitle:'Vigilando la costa en Playa Costa Dorada',durationSec:6,gameMinutes:180,anim:'use',stayPos:{x:pl.x,z:pl.z},maxRadius:12,onComplete:finish});
  const r=finish();adv(180,'work');return r;}
const BANKS={
  cero:{n:'Banco de Cero',sub:'Corporativo · Distrito Central',wdrPct:.03,wdrMin:2,xferPct:.02,xferMin:1,cardCost:15,maint:5,cardN:'Cero-Card',minDeposit:50,tellerLimit:1000,atmLimit:300},
  coop:{n:'Cooperativa Popular del Sur',sub:'Comunitario · Barrio Sur',wdrPct:.01,wdrMin:1,xferPct:0,xferMin:0,cardCost:5,maint:0,cardN:'Coop-Card',minDeposit:20,tellerLimit:500,atmLimit:150}
};
function bankAccounts(){
  if(!S.bankAccounts||typeof S.bankAccounts!=='object')S.bankAccounts={};
  S.bankAccounts.cero=Boolean(S.bankAccounts.cero||(S.banks&&S.banks.cero>0)||(S.cards&&S.cards.cero));
  S.bankAccounts.coop=Boolean(S.bankAccounts.coop||(S.banks&&S.banks.coop>0)||(S.cards&&S.cards.coop));
  return S.bankAccounts;
}
function hasRegisteredBusiness(){
  return !!S.biz?.type||Object.values(S.bizEco?.businesses||{}).some(b=>b.owner==='Jugador'&&b.status==='open');
}
function bankOpeningMinimum(bk){const base=BANKS[bk].minDeposit;return bk==='cero'&&!S.job&&!S.shifts&&!hasRegisteredBusiness()?base*2:base}
function cashRound(v){const n=Number(v);return Number.isFinite(n)?Math.round(n*100)/100:0}
function cashSync(){
  if(typeof syncCashState==='function')return syncCashState();
  const cash=Math.max(0,cashRound(S.m));
  S.m=cash;
  if(S.fiscal&&typeof S.fiscal==='object'){
    const prev=Number.isFinite(S.fiscal.illicitCash)?Math.max(0,cashRound(S.fiscal.illicitCash)):0;
    S.fiscal.illicitCash=Math.min(cash,prev);
  }
  return cash;
}
function fiscalState(){
  if(!S.fiscal)S.fiscal={illicitCash:0,depositDay:0,depositTotal:0,declaredShifts:0,taxDue:0,lastAssessment:0};
  return S.fiscal;
}
function markIllicitCash(amount,origin){
  const cash=cashSync(),f=fiscalState();
  f.illicitCash=Math.min(cash,cashRound((f.illicitCash||0)+Math.max(0,cashRound(amount))));
  f.lastOrigin=origin;f.lastCrimeDay=S.d;
}
function depositAllowances(){
  const f=fiscalState(),today=f.depositDay===S.d?f.depositTotal||0:0;
  const business=hasRegisteredBusiness();
  const shifts=Math.max(0,(S.shifts||0)-(f.declaredShifts||0));
  const salary=shifts||((S.job&&f.salaryDay!==S.d)?1:0);
  return {today,shifts,ordinary:Math.max(0,cashRound((S.job||S.shifts||business?500:200)-today)),
    salario:Math.min(5000,150*salary),negocio:business?Math.max(0,cashRound(1000-today)):0};
}
function reviewCashDeposit(amount,source){
  const cash=cashSync(),f=fiscalState(),v=Math.max(0,cashRound(amount));
  if(f.depositDay!==S.d){f.depositDay=S.d;f.depositTotal=0}
  const illicit=Math.min(cash,Math.max(0,cashRound(f.illicitCash)));
  const clean=Math.max(0,cashRound(cash-illicit));
  if(v>clean+1e-9)return 'Depósito retenido: hay efectivo vinculado a un robo en tu bolsillo. Solo se admite efectivo limpio. Este importe no se puede declarar como salario ni ventas.';
  if(v>5000)return 'Depósito superior a $5,000 retenido para revisión de procedencia; no se movió efectivo.';
  if(source==='apertura')return '';
  const limits=depositAllowances();
  if(source==='salario'&&!limits.salario)return 'No hay turnos nuevos registrados para justificar este salario.';
  if(source==='negocio'&&!hasRegisteredBusiness())return 'No hay negocio registrado para justificar este depósito.';
  const available=source==='salario'?limits.salario:source==='negocio'?limits.negocio:limits.ordinary;
  if(v>available)return `Depósito retenido para revisión de procedencia. Disponible por este concepto $${available}. En ventanilla abre Finanzas → Justificar ingresos.`;
  return '';
}
function recordCashDeposit(amount,source){const f=fiscalState();f.depositTotal=cashRound((f.depositTotal||0)+Math.max(0,cashRound(amount)));if(source==='salario'){f.declaredShifts=Math.min(S.shifts||0,(f.declaredShifts||0)+Math.ceil(amount/150));f.salaryDay=S.d}}
function ceroRevenueDaily(){
  const f=fiscalState();if(S.d%7!==0||f.lastAssessment===S.d)return;
  if((S.m||0)<=0)f.illicitCash=0;
  f.lastAssessment=S.d;
  if(f.taxDue>50){f.taxDue+=Math.max(2,Math.round(f.taxDue*.05));if(typeof msg==='function')msg('Gobierno Municipal',`Recargo por mora fiscal. Total pendiente: $${f.taxDue}.`)}
  const wealth=Math.max(0,S.m||0)+Math.max(0,S.banks?.cero||0)+Math.max(0,S.banks?.coop||0);
  const levy=wealth>300?Math.min(500,Math.max(10,Math.round((wealth-300)*.05))):0;
  if(levy){f.taxDue=(f.taxDue||0)+levy;if(typeof msg==='function')msg('Gobierno Municipal',`Contribución patrimonial: $${levy}. Total pendiente: $${f.taxDue}. Paga en el Ayuntamiento.`)}
}
function payMunicipalTax(){const f=fiscalState(),due=f.taxDue||0;if(!due)return 'No tienes contribuciones municipales pendientes.';const available=(S.m||0)+(S.banks?.cero||0)+(S.banks?.coop||0);if(available<due)return `Debes $${due}; reúne fondos para saldar la contribución.`;let left=due;const cash=Math.min(S.m||0,left);S.m-=cash;f.illicitCash=Math.min(f.illicitCash||0,S.m);left-=cash;for(const bk of ['cero','coop']){const paid=Math.min(S.banks?.[bk]||0,left);if(paid){S.banks[bk]-=paid;left-=paid}}f.taxDue=0;if(typeof syncBankTotal==='function')syncBankTotal();return `Pagaste $${due} al Gobierno Municipal. «El progreso tiene su precio.»`}
function bankFee(bk,op,amt){const B0=BANKS[bk]||BANKS.cero;if(amt<=0)return 0;
  if(op==='wdr')return Math.max(B0.wdrMin,Math.round(amt*B0.wdrPct));
  if(op==='xfer')return B0.xferPct?Math.max(B0.xferMin,Math.round(amt*B0.xferPct)):0;
  return 0}
function npcBankBalance(npc){
  if(!npc||!npc.n)return 0;
  if(!S.npcBankBalances||typeof S.npcBankBalances!=='object')S.npcBankBalances={};
  if(!S.npcBankCashSnapshot||typeof S.npcBankCashSnapshot!=='object')S.npcBankCashSnapshot={};
  const cash=Number(npc.L&&npc.L.m);
  if(!Object.prototype.hasOwnProperty.call(S.npcBankBalances,npc.n))
    S.npcBankBalances[npc.n]=Math.max(0,Math.round(Number.isFinite(cash)?cash:0));
  if(Number.isFinite(cash)){
    if(Object.prototype.hasOwnProperty.call(S.npcBankCashSnapshot,npc.n)){
      const change=cash-S.npcBankCashSnapshot[npc.n];
      S.npcBankBalances[npc.n]=Math.max(0,(Number(S.npcBankBalances[npc.n])||0)+change);
    }
    S.npcBankCashSnapshot[npc.n]=cash;
  }
  return Math.max(0,Number(S.npcBankBalances[npc.n])||0)
}
function npcBankReserve(npc){
  const balance=npcBankBalance(npc);
  if(!S.npcBankReserves||typeof S.npcBankReserves!=='object')S.npcBankReserves={};
  if(!Object.prototype.hasOwnProperty.call(S.npcBankReserves,npc.n)){
    S.npcBankReserves[npc.n]=Math.max(10,Math.round(balance*.15));
  }
  return Math.max(0,Number(S.npcBankReserves[npc.n])||0)
}
function npcBankAvailable(npc){
  return Math.max(0,npcBankBalance(npc)-npcBankReserve(npc))
}
function npcTransferBank(amount){
  const numeric=Number(amount);
  if(!Number.isFinite(numeric)||numeric<=0)return '';
  const total=Math.round(numeric*100)/100;
  return ['coop','cero'].find(bk=>bankAccounts()[bk]&&
    (Number(S.banks&&S.banks[bk])||0)>=total+bankFee(bk,'xfer',total))||''
}
function npcBankTransfer(name,direction,amount,bk){
  const numeric=Number(amount),value=Math.round(numeric*100)/100,npc=typeof findNpc==='function'?findNpc(name):null;
  if(!npc||!npc.n)return 'No se encontró a esa persona en la isla.';
  if(direction!=='send'&&direction!=='receive')return 'Tipo de transferencia no válido.';
  if(!BANKS[bk]||!bankAccounts()[bk])return 'Necesitas una cuenta bancaria abierta para transferir.';
  if(!Number.isFinite(numeric)||value<=0)return 'Indica un monto válido.';
  S.banks=S.banks||{cero:0,coop:0};
  const balance=Math.max(0,Number(S.banks[bk])||0),npcBalance=npcBankBalance(npc);
  const npcAvailable=npcBankAvailable(npc);
  const fee=direction==='send'?bankFee(bk,'xfer',value):0;
  if(direction==='send'&&balance<value+fee)return `Saldo insuficiente: necesitas $${value+fee} en ${BANKS[bk].n}.`;
  if(direction==='receive'&&npcAvailable<value)return `${npc.n} solo tiene $${npcAvailable} disponible para transferirte.`;
  if(direction==='send'){
    S.banks[bk]=Math.max(0,cashRound(balance-value-fee));
    S.npcBankBalances[npc.n]=cashRound(npcBalance+value);
    if(npc.L&&Number.isFinite(Number(npc.L.m))){
      npc.L.m=cashRound(npc.L.m+value);
      S.npcBankCashSnapshot[npc.n]=npc.L.m;
    }
  }else{
    S.banks[bk]=cashRound(balance+value);
    S.npcBankBalances[npc.n]=Math.max(0,cashRound(npcBalance-value));
    if(npc.L&&Number.isFinite(Number(npc.L.m))){
      npc.L.m=Math.max(0,cashRound(npc.L.m-value));
      S.npcBankCashSnapshot[npc.n]=npc.L.m;
    }
  }
  syncBankTotal();
  const sent=direction==='send';
  const description=`Transferencia ${sent?'a':'de'} ${npc.n}`;
  S.txLog=S.txLog||[];
  S.txLog.unshift({d:S.d||1,b:bk,t:`${description}${fee?` (com. $${fee})`:''}`,a:sent?-cashRound(value+fee):value});
  S.txLog=S.txLog.slice(0,20);
  if(!Array.isArray(S.npcTransfers))S.npcTransfers=[];
  S.npcTransfers.unshift({d:S.d||1,npc:npc.n,direction,bank:bk,amount:value,fee});
  S.npcTransfers=S.npcTransfers.slice(0,30);
  if(typeof save==='function')save();
  return sent?`Transferiste $${value} a ${npc.n} desde ${BANKS[bk].n}${fee?` (comisión $${fee})`:''}.`:`Recibiste $${value} de ${npc.n} en ${BANKS[bk].n}.`
}
function payMikeyDebtFromBank(bk,amount){
  const totalDue=typeof mikeyTotalDebt==='function'?mikeyTotalDebt():Math.max(0,Number(S.debt)||0);
  if(!(totalDue>0))return 'Ya no debes nada a Mikey.';
  const numeric=Number(amount);
  const paid=Math.min(totalDue,Math.max(0,Math.round((Number.isFinite(numeric)?numeric:0)*100)/100));
  if(!(paid>0))return 'Indica un monto válido.';
  if(!BANKS[bk]||!bankAccounts()[bk])return 'Necesitas una cuenta bancaria abierta para pagar.';
  const result=npcBankTransfer('Mikey','send',paid,bk);
  if(!result.startsWith('Transferiste $'))return result;
  recordMikeyDebtPayment(paid,false);
  H('c',2);addR('Mikey',4);checkCh();
  if(typeof save==='function')save();
  const left=typeof mikeyTotalDebt==='function'?mikeyTotalDebt():Math.max(0,Number(S.debt)||0);
  return left?`Abonaste $${paid} a Mikey desde ${BANKS[bk].n}. Deuda restante: $${left}.`:'¡Pagaste toda la deuda con Mikey desde el banco! El barrio comenta que cumples tu palabra.'
}
function bankOp(bk,op,amt,toBk,source){const B0=BANKS[bk]||BANKS.cero;S.banks=S.banks||{cero:S.bank||0,coop:0};S.cards=S.cards||{cero:0,coop:0};const accounts=bankAccounts();cashSync();
  if(op==='open'){
    if(accounts[bk])return `Ya tienes cuenta en ${B0.n}.`;
    if(bk==='cero'&&!S.idDoc)return 'Banco de Cero exige cédula insular para abrir cuenta.';
    if(bk==='coop'&&!S.idDoc&&!S.lic)return 'La Cooperativa exige cédula o licencia para identificarte.';
    const minimum=bankOpeningMinimum(bk);
    if(S.m<minimum)return `Depósito inicial mínimo: $${minimum}. Tienes $${S.m}.`;
    const review=reviewCashDeposit(minimum,'apertura');if(review)return review;
    S.m=Math.max(0,cashRound(S.m-minimum));S.banks[bk]=cashRound((S.banks[bk]||0)+minimum);accounts[bk]=1;syncBankTotal();cashSync();
    S.txLog.unshift({d:S.d,b:bk,t:'Apertura de cuenta',a:minimum});S.txLog=S.txLog.slice(0,20);
    if(typeof save==='function')save();
    return `Abriste cuenta en ${B0.n} con $${minimum}. La tarjeta se solicita por separado.`;
  }
  if(!accounts[bk])return `Primero abre una cuenta presencial en ${B0.n}.`;
  if(op==='card'){if(S.cards[bk])return `Ya tienes tu tarjeta ${B0.cardN} activa.`;if(S.m<B0.cardCost)return `Emitir ${B0.cardN} cuesta $${B0.cardCost} en efectivo.`;S.m=Math.max(0,cashRound(S.m-B0.cardCost));S.cards[bk]=1;cashSync();S.txLog.unshift({d:S.d,b:bk,t:`Emisión ${B0.cardN}`,a:-B0.cardCost});S.txLog=S.txLog.slice(0,20);if(typeof save==='function')save();return `💳 Tarjeta ${B0.cardN} emitida (-$${B0.cardCost}). Ya puedes pagar compras y recargas con tarjeta.`}
  if(op==='dep'){const v=Math.min(Math.max(0,cashRound(amt)),S.m);if(v<=0)return 'No tienes ese efectivo para depositar.';if(v>500&&!source)return 'Para depósitos mayores de $500 declara la procedencia en ventanilla. Abre Finanzas → Justificar ingresos.';const review=reviewCashDeposit(v,source);if(review)return review;S.m=Math.max(0,cashRound(S.m-v));S.banks[bk]=cashRound((S.banks[bk]||0)+v);recordCashDeposit(v,source);syncBankTotal();cashSync();S.txLog.unshift({d:S.d,b:bk,t:`Depósito${source?` (${source})`:''}`,a:v});S.txLog=S.txLog.slice(0,20);if(typeof HUELLA!=='undefined'){HUELLA.practice('adm','bank_dep',{diff:1});HUELLA.learn('tarifas_banco',B0.n)}if(typeof save==='function')save();return `Depositaste $${v} en ${B0.n}. Saldo: $${S.banks[bk]}.`}
  if(op==='wdr'){const bal=cashRound(S.banks[bk]||0),req=Math.max(0,cashRound(amt));const fee=bankFee(bk,'wdr',req);if(req>B0.tellerLimit)return `Límite por retiro en ventanilla: $${B0.tellerLimit}.`;if(req<=0||bal<cashRound(req+fee))return `Fondos insuficientes: necesitas $${cashRound(req+fee)} ($${req} + $${fee} comisión).`;S.banks[bk]=Math.max(0,cashRound(bal-req-fee));S.m=cashRound(S.m+req);syncBankTotal();cashSync();S.txLog.unshift({d:S.d,b:bk,t:`Retiro (com. $${fee})`,a:-cashRound(req+fee)});S.txLog=S.txLog.slice(0,20);if(typeof HUELLA!=='undefined')HUELLA.learn('tarifas_banco',B0.n);if(typeof save==='function')save();return `Retiraste $${req} de ${B0.n} (comisión $${fee}). Saldo: $${S.banks[bk]}.`}
  if(op==='xfer'&&toBk&&toBk!==bk){if(!accounts[toBk])return `Primero abre una cuenta en ${BANKS[toBk].n}.`;const bal=cashRound(S.banks[bk]||0),req=Math.max(0,cashRound(amt)),fee=bankFee(bk,'xfer',req);if(req<=0||bal<cashRound(req+fee))return `Necesitas $${cashRound(req+fee)} ($${req} + $${fee} comisión) en ${B0.n}.`;S.banks[bk]=Math.max(0,cashRound(bal-req-fee));S.banks[toBk]=cashRound((S.banks[toBk]||0)+req);syncBankTotal();S.txLog.unshift({d:S.d,b:bk,t:`Transf. a ${BANKS[toBk].n} (com. $${fee})`,a:-cashRound(req+fee)});S.txLog=S.txLog.slice(0,20);if(typeof save==='function')save();return `Transferiste $${req} a ${BANKS[toBk].n} (comisión $${fee}).`}
  return ''}
function bankIncomeDlg(bk,fromPhone,notice=''){
  const bank=BANKS[bk],limits=depositAllowances();
  const clean=Math.max(0,cashRound(cashSync()-(fiscalState().illicitCash||0)));
  const ops=[],rows=[
    ['salario','Salario',limits.salario,limits.shifts?`${limits.shifts} turnos pendientes · hasta $150 por turno`:limits.salario?'Empleo activo · cupo de hoy':'Completa un nuevo turno de trabajo.'],
    ['negocio','Ventas del negocio',limits.negocio,hasRegisteredBusiness()?'Negocio registrado · hasta $1000 al día contando depósitos anteriores':'Abre un negocio o reactiva un local propio.'],
    ['','Efectivo ordinario',limits.ordinary,'Cupo diario compartido entre las dos entidades.']
  ];
  const html=`<div class="card"><h4>Justificar ingresos · ${esc(bank.n)}</h4>
    <p>${fromPhone?'Consulta desde el celular. Para entregar efectivo, visita la ventanilla y elige Finanzas → Justificar ingresos.':'El banco comprueba tus turnos y negocios automáticamente. Elige un depósito para confirmarlo.'}</p>
    <div>Efectivo limpio $${clean} · Depositado hoy $${limits.today}</div>
    ${notice?`<p role="status">${esc(notice)}</p>`:''}</div>`
    +rows.map(([source,name,available,reason])=>{
      const amount=Math.min(clean,available);
      if(!fromPhone&&amount>0)ops.push([`Depositar $${amount} · ${name}`,()=>{
        const result=bankOp(bk,'dep',amount,null,source);
        bankIncomeDlg(bk,false,result);return '';
      }]);
      return `<div class="card"><h4>${name} · disponible $${available}</h4>${reason}</div>`;
    }).join('');
  if(fromPhone&&typeof phoneMapSelect==='function')ops.push(['📍 Marcar sucursal en el mapa',()=>{phoneMapSelect(bk==='coop'?'coop':'banco');return ''}]);
  ops.push(['← Volver a la cuenta',()=>{bankDlg(bk,fromPhone);return ''}]);
  show({n:'Justificar ingresos',phone:!!fromPhone,modal:1,o:()=>ops},'Procedencia del efectivo',html);
}
function bankDlg(bk,fromPhone,notice=''){const totalCash=cashSync(),f=fiscalState(),illicit=Math.min(totalCash,Math.max(0,cashRound(f.illicitCash))),cleanCash=Math.max(0,cashRound(totalCash-illicit)),B0=BANKS[bk]||BANKS.cero,other=bk==='cero'?'coop':'cero',bal=cashRound((S.banks&&S.banks[bk])||0),bankTotal=cashRound(cashRound((S.banks&&S.banks.cero)||0)+cashRound((S.banks&&S.banks.coop)||0)),isOpen=!!bankAccounts()[bk],minOpen=bankOpeningMinimum(bk);
  const recent=S.txLog.filter(x=>x.b===bk).slice(0,5);
  const body=`${B0.n} (${B0.sub})\nCuenta: ${isOpen?'✅ Abierta':'⬜ Pendiente de apertura presencial'} · Saldo: $${bal} · Total en cuentas: $${bankTotal}\nEfectivo limpio: $${cleanCash}${illicit>0?` · Dinero ilícito por blanquear: $${illicit}`:''}\nTarjeta ${B0.cardN}: ${S.cards[bk]?'✅ Activa':'⬜ No emitida ($'+B0.cardCost+')'}\nApertura: ${bk==='cero'?'cédula':'cédula o licencia'} + depósito mínimo $${minOpen}\nComisiones: Retiro ${Math.round(B0.wdrPct*100)}% (mín $${B0.wdrMin}) · Transferencia ${Math.round(B0.xferPct*100)}% · Mantenimiento $${B0.maint}/sem\nLímites: ventanilla $${B0.tellerLimit} · cajero $${B0.atmLimit}`;
  const reqNote=!isOpen?`<div style="margin-top:6px;font-size:12px;color:var(--mut)">Apertura presencial: ${bk==='cero'?'cédula insular':'cédula o licencia'} + depósito inicial $${minOpen}</div>`:'';
  const illicitNote=illicit>0?`<div style="margin-top:6px;font-size:11.5px;color:#fbbf24">🕵️ Tienes $${illicit} ilícito pendiente de blanquear: el banco solo acepta efectivo limpio ($${cleanCash}).</div>`:'';
  const noticeHtml=notice?`<div class="card" role="status" style="border-color:var(--acc);padding:8px 10px;font-size:12.5px">${esc(notice)}</div>`:'';
  const splitHtml=`<div class="money-split"><span class="ms-cash">💵 Efectivo limpio: $${cleanCash}</span><span class="ms-bank">🏦 En cuentas: $${bankTotal}</span><span class="ms-illicit">🕵️ Ilícito por blanquear: $${illicit}</span></div>`;
  const html=noticeHtml+`<div class="card"><h4><span>🏦 ${esc(B0.n)}</span><span>${isOpen?`$${bal}`:'Sin abrir'}</span></h4>${splitHtml}<div class="kv"><div class="kvi"><small>Cuenta</small><strong>${isOpen?'✅ Abierta':'⬜ Pendiente'}</strong></div><div class="kvi"><small>Saldo ${esc(B0.n)}</small><strong style="color:var(--ac2)">$${bal}</strong></div><div class="kvi"><small>Tarjeta ${B0.cardN}</small><strong>${S.cards[bk]?'✅ Activa':'⬜ $'+B0.cardCost}</strong></div><div class="kvi"><small>Com. Retiro / Transf.</small><strong>${Math.round(B0.wdrPct*100)}% · ${B0.xferPct?Math.round(B0.xferPct*100)+'%':'$0'}</strong></div></div>${reqNote}${illicitNote}</div>`
    +`<div class="card"><h4>Últimos Movimientos</h4>${recent.length?recent.map(x=>`<div style="display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px solid var(--bd)"><span>Día ${x.d} · ${esc(x.t)}</span><b style="color:${x.a>=0?'var(--ok)':'var(--bad)'}">${x.a>=0?'+':'-'}$${Math.abs(x.a)}</b></div>`).join(''):'<span style="color:var(--mut)">Sin movimientos todavía.</span>'}</div>`;
  const runBankAction=(...args)=>{const res=bankOp(...args);toast(res);bankDlg(bk,fromPhone,res);return ''};
  const buildOps=()=>{const ops=[];
    if(!isOpen){
      if(!fromPhone)ops.push([`🏦 Abrir cuenta · depósito inicial $${minOpen}`,()=>runBankAction(bk,'open',0)]);
      else ops.push(['📍 Abrir cuenta presencialmente',()=>`Visita ${B0.n} con ${bk==='cero'?'cédula':'cédula o licencia'} y $${minOpen}.`]);
    }
    if(isOpen)ops.push(['📋 Justificar ingresos',()=>{bankIncomeDlg(bk,fromPhone);return ''}]);
    if(isOpen&&!fromPhone){
      ops.push([`💵 Depositar $50 (sin comisión)`,()=>runBankAction(bk,'dep',50)]);
      if(cleanCash>0)ops.push([illicit>0?`💵 Depositar efectivo limpio ($${cleanCash})`:`💵 Depositar todo ($${cleanCash})`,()=>runBankAction(bk,'dep',cleanCash)]);
      ops.push([`💸 Retirar $50 (comisión $${bankFee(bk,'wdr',50)})`,()=>runBankAction(bk,'wdr',50)]);
      if(bal>bankFee(bk,'wdr',10)){let mx=Math.min(B0.tellerLimit,Math.max(0,bal-bankFee(bk,'wdr',bal)));while(mx>0&&mx+bankFee(bk,'wdr',mx)>bal)mx--;if(mx>0)ops.push([`💸 Retirar máximo ($${mx} · com. $${bankFee(bk,'wdr',mx)})`,()=>runBankAction(bk,'wdr',mx)])}
    }
    if(isOpen&&!S.cards[bk])ops.push([`💳 Solicitar Tarjeta ${B0.cardN} ($${B0.cardCost})`,()=>{if(fromPhone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se solicitó la tarjeta ni se descontaron MB.';return runBankAction(bk,'card',0)}]);
    if(isOpen&&bankAccounts()[other]&&bal>=25)ops.push([`🔁 Transferir $25 a ${BANKS[other].n} (comisión $${bankFee(bk,'xfer',25)})`,()=>{if(fromPhone&&!useData(3))return '📵 Sin datos o conexión (se requieren 3 MB): no se realizó la transferencia ni se descontaron MB.';return runBankAction(bk,'xfer',25,other)}]);
    if(fromPhone)ops.push(['← Volver a App Banco',()=>{appBanco();return ''}]);
    return ops};
  if(!fromPhone&&typeof showStorefront==='function'){
    const extra=`<div class="card"><h4><span>${isOpen?'✅ Cuenta Abierta':'⬜ Pendiente de apertura'}</span><span style="color:var(--ac2)">$${bal}</span></h4><div class="kv"><div class="kvi"><small>Tarjeta ${B0.cardN}</small><strong>${S.cards[bk]?'✅ Activa':'⬜ $'+B0.cardCost}</strong></div><div class="kvi"><small>Com. Retiro / Transf.</small><strong>${Math.round(B0.wdrPct*100)}% · ${B0.xferPct?Math.round(B0.xferPct*100)+'%':'$0'}</strong></div><div class="kvi"><small>Límites</small><strong>Vent. $${B0.tellerLimit} · ATM $${B0.atmLimit}</strong></div></div>${reqNote}${illicitNote}</div>`
      +(recent.length?`<div class="card"><h4>Últimos Movimientos</h4>${recent.map(x=>`<div style="display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px solid var(--bd)"><span>Día ${x.d} · ${esc(x.t)}</span><b style="color:${x.a>=0?'var(--ok)':'var(--bad)'}">${x.a>=0?'+':'-'}$${Math.abs(x.a)}</b></div>`).join('')}</div>`:'');
    showStorefront(B0.n,`${B0.sub} · ${isOpen?'Operaciones de cuenta, depósitos, retiros y tarjetas':'Abre tu cuenta presencialmente con tu documento'}`,buildOps(),'finanzas',notice,null,'',extra);
    return;
  }
  const o={n:`🏦 ${B0.n}`,phone:!!fromPhone,refreshPhone:fromPhone?()=>bankDlg(bk,true):null,o:buildOps};
  show(o,body,html)}
function bankDep(n){return bankOp('cero','dep',n)}
function bankWdr(n){return bankOp('cero','wdr',n)}
function fuelBulk(fk,cost,add){const k=fk==='fuel'?'moto':'car';if(!S[k])return k==='moto'?'No tienes moto.':'No tienes carro.';const c=p(cost);if(S[fk]>=100)return 'El tanque ya está lleno.';if(S.m<c)return 'No te alcanza.';S.m-=c;S[fk]=Math.min(100,S[fk]+add);return `Cargas combustible por $${c}. Tanque: ${Math.round(S[fk])}%.`}
function activeOpenStoreBiz(){
  if(typeof inBld==='undefined'||!inBld||!inBld.int||typeof BIZ_ECO==='undefined'||!BIZ_ECO.ensure)return null;
  return Object.values(BIZ_ECO.ensure().businesses||{}).find(b=>b&&b.bId===inBld.int.id&&b.status==='open')||null;
}
function canConsumeActiveStoreStock(){
  const biz=activeOpenStoreBiz();
  if(!biz)return '';
  if((biz.invDisplayed||0)<=0&&(biz.invStored||0)<=0)return `📦 ${biz.name} se quedó sin mercancía disponible. Espera al próximo abastecimiento o busca otro comercio.`;
  return '';
}
function consumeActiveStoreStock(cost){
  const biz=activeOpenStoreBiz();
  if(!biz)return '';
  if((biz.invDisplayed||0)<=0&&(biz.invStored||0)>0){biz.invStored--;biz.invDisplayed=(biz.invDisplayed||0)+1;}
  if((biz.invDisplayed||0)<=0)return `📦 ${biz.name} se quedó sin mercancía disponible. Espera al próximo abastecimiento o busca otro comercio.`;
  biz.invDisplayed--;
  biz.cash=Math.round(((Number(biz.cash)||0)+(Number(cost)||0))*100)/100;
  if(biz.stats){biz.stats.totalSales=Math.round(((Number(biz.stats.totalSales)||0)+(Number(cost)||0))*100)/100;biz.stats.customersServed=(biz.stats.customersServed||0)+1;}
  return '';
}
function buyItem(id){
  const it=ITEMS[id];if(!it)return 'Artículo no disponible.';
  const c=Math.max(0,Math.round((Number(p(it.c))||0)*100)/100);
  if(S.m<c)return `No te alcanza ($${c}).`;
  if(typeof invCap==='function'&&Array.isArray(S.inv)&&S.inv.length>=invCap())return `Sin espacio en bolsillos/mochila (${S.inv.length}/${invCap()}).`;
  if(typeof invW==='function'&&typeof maxW==='function'&&invW()+(it.w||0)>maxW()+1e-6)return `Demasiado peso (${invW().toFixed(1)}/${maxW()}kg). Consigue una mochila más grande.`;
  if(typeof canConsumeActiveStoreStock==='function'){const preErr=canConsumeActiveStoreStock();if(preErr)return preErr;}
  const invBefore=Array.isArray(S.inv)?S.inv.length:0;
  const err=addItem(id);if(err)return err;
  if(typeof consumeActiveStoreStock==='function'){
    const stErr=consumeActiveStoreStock(c);
    if(stErr){if(Array.isArray(S.inv)&&S.inv.length>invBefore)S.inv.splice(S.inv.lastIndexOf(id),1);return stErr;}
  }
  S.m=Math.max(0,Math.round(((Number(S.m)||0)-c)*100)/100);
  if(typeof DAILY_LIFE_DIRECTOR!=='undefined')DAILY_LIFE_DIRECTOR.emit('buy_item',{subject:'Jugador',itemId:id});
  return `Compraste ${it.n} (${it.w}kg).`;
}
function buyItemAtPrice(id,cost){
  const it=ITEMS[id];if(!it)return 'Artículo no disponible.';
  const c=Math.max(0,Math.round((Number(cost)||0)*100)/100);
  if(S.m<c)return `No te alcanza ($${c}).`;
  if(typeof invCap==='function'&&Array.isArray(S.inv)&&S.inv.length>=invCap())return `Sin espacio en bolsillos/mochila (${S.inv.length}/${invCap()}).`;
  if(typeof invW==='function'&&typeof maxW==='function'&&invW()+(it.w||0)>maxW()+1e-6)return `Demasiado peso (${invW().toFixed(1)}/${maxW()}kg). Consigue una mochila más grande.`;
  if(typeof canConsumeActiveStoreStock==='function'){const preErr=canConsumeActiveStoreStock();if(preErr)return preErr;}
  const invBefore=Array.isArray(S.inv)?S.inv.length:0;
  const err=addItem(id);if(err)return err;
  if(typeof consumeActiveStoreStock==='function'){
    const stErr=consumeActiveStoreStock(c);
    if(stErr){if(Array.isArray(S.inv)&&S.inv.length>invBefore)S.inv.splice(S.inv.lastIndexOf(id),1);return stErr;}
  }
  S.m=Math.max(0,Math.round(((Number(S.m)||0)-c)*100)/100);
  return `Compraste ${it.n} (${it.w}kg).`;
}
function buyDrinkHere(id,shopPrice){
  const it=ITEMS[id];if(!it||!it.food)return 'Bebida no disponible.';
  const rawCost=Number.isFinite(shopPrice)?shopPrice:(typeof p==='function'?p(it.c):it.c);
  const cost=Math.max(0,Math.round((Number(rawCost)||0)*100)/100);
  if(S.m<cost)return `No te alcanza ($${cost}).`;
  if(typeof canConsumeActiveStoreStock==='function'){const preErr=canConsumeActiveStoreStock();if(preErr)return preErr;}
  if(typeof consumeActiveStoreStock==='function'){const stErr=consumeActiveStoreStock(cost);if(stErr)return stErr;}
  S.m=Math.max(0,Math.round(((Number(S.m)||0)-cost)*100)/100);
  const sed=id==='agua'?35:id==='botella_agua'?38:id==='funda_agua'?28:30;
  S.thirst=Math.min(100,(S.thirst||0)+sed);
  S.e=Math.min(100,(S.e||0)+(it.e||0));
  if(typeof anm==='function'&&typeof pl!=='undefined')anm(pl,'drink',1.8);
  return `Bebiste ${it.n} aquí (-$${cost}): +${sed} sed. Sed actual: ${Math.round(S.thirst)}%.`;
}
function ownKey(){return riding&&riding.t!=='bici'?riding.t:S.car?'car':S.moto?'moto':null}
function workshopServiceOptions(prices,place){
const costs=prices||{eng:S.edu.courses.mec?20:35,tir:S.edu.courses.mec?16:25,oil:15};
const shop=place||'Taller de Chino',keys=['moto','car'].filter(k=>S[k]),opts=[];
for(const k of keys){
 const suffix=keys.length>1?` ${k==='car'?'carro':'moto'}`:'';
 if(Number.isFinite(costs.eng))opts.push([`🔧 Reparar motor${suffix} $${p(costs.eng)} (100%)`,()=>fixVeh('eng',costs.eng,`Motor reparado en ${shop}.`,undefined,k)]);
 if(Number.isFinite(costs.tir))opts.push([`⚡ Calibrar emisores${suffix} $${p(costs.tir)} (100%)`,()=>fixVeh('tir',costs.tir,`Emisores alineados en ${shop}.`,undefined,k)]);
 if(Number.isFinite(costs.oil))opts.push([`🛢️ Cambio de aceite${suffix} $${p(costs.oil)} (100%)`,()=>fixVeh('oil',costs.oil,`Aceite renovado en ${shop}.`,undefined,k)]);
}
return opts;
}
function fixVeh(part,cost,msg2,add,kSel){const k=kSel&&S[kSel]?kSel:ownKey();if(!k)return 'No tienes moto ni carro todavía.';const c=p(cost);if(S.m<c)return `No tienes $${c}.`;const st=S.vs[k];if(st[part]>=100)return 'Ya está al 100%.';S.m-=c;st[part]=add?Math.min(100,st[part]+add):100;if(typeof HUELLA!=='undefined')HUELLA.practice('mec','fix_'+part,{diff:part==='eng'?3:1,tool:1});return msg2+` (${Math.round(st[part])}%)`}
function useOnVeh(v,id,src){const st=S.vs[v.t],fk=FK(v),idx=src.indexOf(id);if(idx<0)return 'No tienes ese artículo.';
if(id==='bidon'){if(S[fk]>=100)return 'El tanque ya está lleno.';S[fk]=Math.min(100,S[fk]+45);src.splice(idx,1);return `Vacías el bidón en el tanque (${Math.round(S[fk])}%).`}
if(id==='aceite'){if(st.oil>=100)return 'El aceite está lleno.';st.oil=Math.min(100,st.oil+55);src.splice(idx,1);return `Echas un cuarto de aceite al motor (${Math.round(st.oil)}%).`}
if(id==='parche'){if(st.tir>=100)return 'Los emisores ya están calibrados.';st.tir=Math.min(100,st.tir+50);src.splice(idx,1);return `Calibras y refuerzas los emisores (${Math.round(st.tir)}%).`}
if(id==='botiquin'){S.hp=Math.min(100,S.hp+45);src.splice(idx,1);return 'Usas el botiquín (+45 salud).'}
if(id==='agua'){S.h=Math.min(100,S.h+10);S.e=Math.min(100,S.e+8);S.thirst=Math.min(100,S.thirst+35);src.splice(idx,1);return 'Tomas agua fría (+10 hambre, +8 energía, +35 sed).'}
return 'Guarda los papeles en la guantera para mostrarlos a la AMET.'}
function vehDlg(v,part){if(v.down){v.down=false;toast('Levantas el vehículo del suelo.');return}if(v.t==='bici'){mount2(v);return}
const st=S.vs[v.t],fk=FK(v),tCap=v.t==='car'?6:2,gCap=v.t==='car'?3:0;
const summary=()=>`Estado de tu ${v.n}:\n• Motor: ${Math.round(st.eng)}% ${st.eng<25?'⚠️ (echa humo)':''}\n• Emisores: ${Math.round(st.tir)}% ${st.tir<25?'⚠️ (campo inestable)':''}\n• Aceite: ${Math.round(st.oil)}% ${st.oil<20?'⚠️ (bajo)':''}\n• Gasolina: ${Math.round(S[fk])}%\n\nMaletero${v.t==='moto'?' / Parrilla':''}: ${st.trunk.length}/${tCap}${gCap?` · Guantera: ${st.glove.length}/${gCap} ($${S.gCash||0})`:''}`;
const openBox=(kind)=>{const arr=kind==='trunk'?st.trunk:st.glove,cap=kind==='trunk'?tCap:gCap,nm=kind==='trunk'?(v.t==='moto'?'Parrilla de Moto':'Maletero del Carro'):'Guantera del Carro';
  const o={n:nm,x:v.x,z:v.z,pieChip:`${arr.length}/${cap} esp${kind==='glove'&&arr.includes('papeles')?' · ✅ AMET':''}`,o:()=>{const ops=[];
    arr.forEach(id=>{const it=ITEMS[id]||{n:id};ops.push([`Usar: ${it.n}`,()=>useOnVeh(v,id,arr)]);ops.push([`Sacar: ${it.n}`,()=>{const idx=arr.indexOf(id);if(idx<0)return 'Ese artículo ya no está aquí.';const err=addItem(id);if(err)return err;arr.splice(idx,1);return `Sacaste ${it.n}.`}])});
    if(arr.length<cap)S.inv.forEach(id=>{const it=ITEMS[id]||{n:id};ops.push([`Guardar: ${it.n}`,()=>{if(arr.length>=cap)return 'No cabe más aquí.';const idx=S.inv.indexOf(id);if(idx<0)return 'Ya no llevas ese artículo.';S.inv.splice(idx,1);arr.push(id);return `Guardaste ${it.n} en ${nm}.`}])});
    if(kind==='glove'){ops.push([`Guardar $20 (hay $${S.gCash||0})`,()=>{if(S.m<20)return 'No tienes $20.';if(typeof depositCashToStash==='function'){const r=depositCashToStash('gCash','gIllicitCash',20);if(!r.ok)return 'No tienes $20.';}else{S.m-=20;S.gCash=(S.gCash||0)+20;}return `Efectivo en guantera: $${S.gCash}.`}]);if((S.gCash||0)>0)ops.push([`Sacar $${S.gCash}`,()=>{if(typeof withdrawCashFromStash==='function'){const r=withdrawCashFromStash('gCash','gIllicitCash');if(!r.ok)return 'La guantera está vacía.';return `Sacaste $${r.moved} de la guantera.`}const g=S.gCash;S.m+=g;S.gCash=0;return `Sacaste $${g} de la guantera.`}])}
    ops.push(['← Volver',()=>{vehDlg(v);return ''},'cls']);return ops}};
  show(o)};
const vHtml=`<div class="card"><h4><span>Estado mecánico</span><span>⛽ ${Math.round(S[fk])}%</span></h4><div class="kv">`
  +`<div class="kvi"><small>Motor</small><strong>${Math.round(st.eng)}%${st.eng<25?' ⚠️':''}</strong><div class="mbar"><span style="width:${st.eng}%;background:${st.eng<25?'#f43f5e':'#34d399'}"></span></div></div>`
  +`<div class="kvi"><small>Emisores</small><strong>${Math.round(st.tir)}%${st.tir<25?' ⚠️':''}</strong><div class="mbar"><span style="width:${st.tir}%;background:${st.tir<25?'#f43f5e':'#38bdf8'}"></span></div></div>`
  +`<div class="kvi"><small>Aceite</small><strong>${Math.round(st.oil)}%${st.oil<20?' ⚠️':''}</strong><div class="mbar"><span style="width:${st.oil}%;background:${st.oil<20?'#f43f5e':'#facc15'}"></span></div></div>`
  +`<div class="kvi"><small>Gasolina</small><strong>${Math.round(S[fk])}%</strong><div class="mbar"><span style="width:${S[fk]}%;background:${S[fk]<20?'#f43f5e':'#fb923c'}"></span></div></div></div></div>`
  +`<div class="card"><h4><span>Almacenamiento</span><span>${st.trunk.length}/${tCap}${gCap?` · Guantera ${st.glove.length}/${gCap}`:''}</span></h4><div>${st.trunk.length?st.trunk.map(id=>`<span class="pill">${esc((ITEMS[id]||{n:id}).n)}</span>`).join(''):'<span style="color:var(--mut)">Maletero vacío</span>'}${gCap&&st.glove.includes('papeles')?'<span class="pill" style="border-color:var(--ok)">✅ Papeles AMET</span>':''}${gCap&&S.gCash?`<span class="pill">💵 $${S.gCash}</span>`:''}</div></div>`;
const partLabel=part&&typeof vehicleSectionLabel==='function'?vehicleSectionLabel(v,part):'';
const o={n:`🚘 ${v.n}${partLabel?` · ${partLabel}`:''}`,x:v.x,z:v.z,pieChip:`${partLabel?`📍 ${partLabel} · `:''}${v.locked?'🔒 Seguro · ':''}⛽${Math.round(S[fk])}% · 🔧${Math.round(st.eng)}% · ⚡${Math.round(st.tir)}%`,o:()=>[
  ...(partLabel?[[`🔍 Inspeccionar ${partLabel}`,()=>vehicleSectionDescription(v,part)]]:[]),
  ['🔑 Conducir',()=>{v.locked=0;closeDlg();mount2(v);return ''},'pri'],
  [`🧭 Manejo: ${(S.driveMode||'simple')==='simple'?'Simple (Carriles)':'Libre'}`,()=>{S.driveMode=(S.driveMode||'simple')==='simple'?'libre':'simple';return `🧭 Modo de manejo cambiado a: ${S.driveMode==='simple'?'Simple (Carriles e intersecciones)':'Libre'}.`}],
  [v.locked?'🔓 Quitar seguro':'🔒 Poner seguro',()=>{v.locked=v.locked?0:1;return v.locked?'🔒 Pusiste seguro a las puertas de tu vehículo.':'🔓 Quitaste el seguro de las puertas.'}],
  ...(v.stolen&&!v._sold?[['💰 Vender vehículo robado (+$180)',()=>{if(!v.stolen||v._sold)return 'Este vehículo ya fue vendido.';const nearFence=Math.hypot(v.x-13,v.z+10)<18||Math.hypot(v.x-26,v.z+10)<18;if(!nearFence)return 'Lleva el vehículo robado cerca del Taller de Chino o Empeño El Gato (Barrio Sur) para venderlo.';const vi=VH.indexOf(v);if(vi<0)return 'Este vehículo ya no está disponible para la venta.';VH.splice(vi,1);v._sold=1;v.stolen=0;S.m=cashRound((Number(S.m)||0)+180);if(typeof markIllicitCash==='function')markIllicitCash(180,'Venta de vehículo robado');H('c',6);if(typeof closeDlg==='function')closeDlg();if(typeof save==='function')save();return '💰 Vendiste el vehículo robado por piezas (+$180 en efectivo ilícito).'},'pri']]:[]),
  [`🧰 Maletero (${st.trunk.length}/${tCap})`,()=>{openBox('trunk');return ''}],
  ...(gCap?[[`📂 Guantera (${st.glove.length}/${gCap})`,()=>{openBox('glove');return ''}]]:[]),
  ...(['bidon','aceite','parche'].filter(id=>S.inv.includes(id)||st.trunk.includes(id)).map(id=>[`🔧 Usar ${ITEMS[id].n}`,()=>useOnVeh(v,id,st.trunk.includes(id)?st.trunk:S.inv)])),
  ...((S.inv.includes('llave_inglesa')||st.trunk.includes('llave_inglesa'))&&st.eng<95?[['🔧 Reparar motor (+28%)',()=>{if(S.e<12)return 'Estás muy cansado para reparar el motor.';S.e=Math.max(0,S.e-10);st.eng=Math.min(100,st.eng+28);if(typeof HUELLA!=='undefined')HUELLA.practice('mec','road_fix',{diff:2,tool:1});adv(20,'work');return `Ajustas correas y bujías con tu Llave inglesa. Motor al ${Math.round(st.eng)}%.`}]]:[]),
  ...(st.sound?[[st.musicOn?'🔇 Apagar Música':'🔊 Encender Música',()=>{st.musicOn=st.musicOn?0:1;toast(st.musicOn?`🔊 Música encendida: ${SOUND_LVLS[st.sound].n}`:'🔇 Música apagada.');return ''}]]:[]),
  ['📊 Ficha técnica',()=>{show({n:`🚘 ${v.n} · Ficha`,o:()=>[['← Volver',()=>{vehDlg(v);return ''},'cls']]},summary(),vHtml);return ''}]
]};
show(o)}
function hotelSleep(){if(S.m<110)return 'La suite cuesta $110.';S.m-=110;advanceToHour(7.5,'sleep');S.e=100;S.hp=100;S.y=100;S.h=Math.max(S.h,80);return 'Duermes con aire acondicionado y desayuno incluido. Todo al 100%.'}
