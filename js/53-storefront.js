// Catálogo físico compartido por mostradores, servicios, bancos, talleres y casa de empeño.
function isStorefrontTarget(o){
  if(!o||!o.o||o.noStorefront)return false;
  if(['counter','fridge','grille','pump','bench'].includes(o.k))return true;
  if(o.k==='desk')return !/^escritorio$/i.test(String(o.n||'').trim());
  return false;
}
function storeSection(label){
  const s=String(label||'').toLowerCase();
  if(/hurtar|asaltar|robar|hackear|estafa|soborno|colaboración ciudadana|tarifa oficial/.test(s))return 'otros';
  if(/vender|empeñar|entregar objeto robado/.test(s))return 'ventas';
  if(/justificar ingresos|abrir cuenta|abrir panel.*banco|cuenta comunitaria|depositar|retirar|transferir|solicitar tarjeta|préstamo|microcrédito|pagar (multa|factura|recibo|arbitrio|contribución|fiado|cuota|deuda)|contribución patrimonial|alquilar /.test(s))return 'finanzas';
  if(/turno\b|trabajar |pasantía|pedir encargo|repartir |transporte de mercancía|llevar lote|llevar cosecha|flete|servicio de fontanería|reparar electrodomésticos del barrio/.test(s))return 'trabajo';
  if(/desarmar|buscar chatarra|banco de fabricación|mesa de electrónica|modificaciones y mejoras|reparar motor|calibrar emisores|cambio de aceite|diagnóstico|cargar (cero-tel|batería)|recargar datos/.test(s))return 'servicios';
  if(/comprar|llevar|beber|funda|botella|fritura|comida|plato|almuerzo|merienda|mangú|agua fría|refresco|coco|pescado|café|empanada|helado|cóctel|cerveza|trago de ron|botiquín|suero oral|antibiótico|antipirético|jarabe|vendaje|pócima|paraguas|detergente|powerbank|licencia|papeles|botellón|galón|cubeta|recargar (botellón|galón|cubeta)|gasolina|aceite|kit de calibración|destornillador|alicate|llave inglesa|taladro|sierra|multímetro|soldador|candado|linterna|cinta aislante|mochila|pañuelo|ganzúa|usb |portátil|piezas de crafteo|ingredientes|chatarra|cable de cobre/.test(s))return 'compras';
  if(typeof ITEMS!=='undefined'&&Object.values(ITEMS).some(it=>s.includes(it.n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,''))))return 'compras';
  return 'servicios';
}
function storeProductKey(label){
  const s=String(label||'').toLowerCase();
  if(/ingredientes|comprar cerveza\s*\/\s*ron|piezas de crafteo|catálogo de piezas/.test(s))return '';
  if(/botellón/.test(s))return 'botellon_agua';
  if(/galón/.test(s))return 'galon_agua';
  if(/cubeta/.test(s))return 'cubeta_agua';
  if(/botella potable|botella de agua/.test(s))return 'botella_agua';
  if(/funda|agua potable aquí/.test(s))return 'funda_agua';
  if(/agua fría/.test(s))return 'agua';
  if(/refresco/.test(s))return 'refresco';
  if(/café artesanal|cafe artesanal/.test(s))return 'cafe_grano';
  if(/plato obrero del sur/.test(s))return 'plato_obrero_sur';
  if(/pescado/.test(s))return 'pescado';
  if(/empanada\s*\/\s*merienda/.test(s))return 'empanada_horneada';
  if(/comida fresca para llevar/.test(s))return 'plato_criollo';
  if(/cerveza fría en barra/.test(s))return 'cerveza_bar';
  if(/coco recién|agua de coco fresca/.test(s))return 'coco_fresco';
  if(/fritura/.test(s))return 'fritura';
  if(/kit de calibración/.test(s))return 'parche';
  if(typeof ITEMS!=='undefined')return Object.keys(ITEMS).find(id=>s.includes(ITEMS[id].n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,'')))||'';
  return '';
}
function storeItemDetail(label){
  const low=String(label).toLocaleLowerCase('es');
  if(/cubeta|no potable/.test(low))return 'Agua para limpieza · no potable';
  if(/agua|funda|botella|botellón|galón/.test(low))return 'Elige beber aquí o llevar, según el artículo';
  if(/para llevar|llevar/.test(low))return 'Se guarda en la mochila para usar después';
  if(/abrir cuenta/.test(low))return 'Apertura presencial con documento y depósito mínimo';
  if(/depositar/.test(low))return 'Ingresa efectivo limpio a tu cuenta bancaria';
  if(/retirar/.test(low))return 'Retira efectivo desde tu saldo bancario';
  if(/transferir/.test(low))return 'Envía fondos a tu otra cuenta bancaria';
  if(/tarjeta/.test(low))return 'Permite pagos online, recargas y uso de cajeros ATM';
  if(/turno\b|trabajar|pasantía/.test(low))return 'Jornada laboral remunerada · suma experiencia';
  if(/desarmar/.test(low))return 'Convierte objetos en chatarra y piezas de crafteo';
  if(/vender|empeñar/.test(low))return 'Convierte este objeto de tu mochila en efectivo';
  if(/hurtar|asaltar|hackear/.test(low))return 'Actividad de alto riesgo · genera alerta policial';
  const id=typeof ITEMS!=='undefined'?Object.keys(ITEMS).find(key=>low.includes(ITEMS[key].n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,''))):'';
  return id?ITEMS[id].d||`${ITEMS[id].w} kg · va al inventario`:'Toca para elegir o ejecutar';
}
function storeEntries(opts,section){
  const entries=[],byKey=new Map();
  opts.forEach((opt,index)=>{
    if(storeSection(opt[0])!==section)return;
    const productId=section==='compras'?storeProductKey(opt[0]):'';
    const key=productId||`action_${index}`;
    let entry=byKey.get(key);
    if(!entry){entry={key,productId,options:[]};byKey.set(key,entry);entries.push(entry)}
    entry.options.push({opt,index});
  });
  return entries;
}
function storeActionLabel(label,productId){
  const s=String(label||'').toLowerCase();
  if(/recargar/.test(s))return 'Recargar envase';
  if(/beber/.test(s))return 'Beber aquí';
  if(/llevar|funda|botella/.test(s)&&productId)return 'Comprar y guardar';
  if(/comprar\/llenar|cubeta no potable/.test(s))return 'Comprar envase lleno';
  if(/vender/.test(s))return 'Vender ahora';
  const it=productId&&typeof ITEMS!=='undefined'&&ITEMS[productId];
  if(it&&(it.food||it.vice)){
    if(/comprar/.test(s))return 'Comprar y guardar';
    return it.vice?'Consumir aquí':it.drink?'Beber aquí':'Comer aquí';
  }
  return String(label).replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();
}
function storeConsumableActions(entry,source){
  const it=entry.productId&&typeof ITEMS!=='undefined'&&ITEMS[entry.productId];
  const actions=entry.options.map(({opt,index})=>({label:storeActionLabel(opt[0],entry.productId),price:(String(opt[0]).match(/\$\s*[\d.,]+/)||[])[0]||'',run:opt[1],index}));
  if(!it||!source||(!it.food&&!it.vice))return actions;
  const hasCarry=actions.some(action=>action.label==='Comprar y guardar');
  if(!hasCarry){
    const price=actions[0]?.price||'',cost=Number(price.slice(1).replace(',','.'));
    if(Number.isFinite(cost))actions.push({label:'Comprar y guardar',price,run:()=>buyItemAtPrice(entry.productId,cost),index:-1});
  }
  if(entry.productId==='botella_agua'&&!actions.some(action=>action.label==='Beber aquí')){
    const drinkPrice=actions[0]?.price||'';
    const drinkCost=Number(String(drinkPrice).replace(/[^\d,.-]/g,'').replace(',','.'));
    actions.unshift({label:'Beber aquí',price:drinkPrice,run:()=>Number.isFinite(drinkCost)&&drinkCost>0?buyDrinkHere('botella_agua',drinkCost):buyDrinkHere('botella_agua'),index:-2});
  }
  return actions;
}
function storefrontBankPurchase(action,source){
  const payDist=(source&&source.b&&typeof distAt==='function')?distAt(source.b.x,source.b.z):(typeof curDist!=='undefined'?curDist:'barrio');
  if((typeof BLK!=='undefined'&&BLK)||(typeof hasPower==='function'&&!hasPower(payDist))){
    return '⚡ Sin electricidad: el terminal de pago bancario está fuera de servicio durante el apagón. Usa efectivo.';
  }
  const rawPrice=String(action.price||'').replace(/[^\d,.-]/g,'').replace(',','.');
  const amount=Math.round((Number(rawPrice)||0)*100)/100;
  const recipient=source&&source.seller;
  if(!amount||!recipient)return 'No hay un monto o comercio válido para transferir.';
  if(typeof findNpc==='function'&&!findNpc(recipient))return `No se encontró a ${recipient} para recibir la transferencia.`;
  const bank=npcTransferBank(amount);
  if(!bank)return 'No tienes saldo suficiente en una cuenta bancaria abierta para esta transferencia.';
  const cashBefore=Number(S.m)||0,before=cur;
  S.m=cashBefore+amount;
  let result;
  try{result=action.run()}catch(error){S.m=cashBefore;throw error}
  const cashAfter=Number(S.m)||0;
  if(cur!==before||cashAfter>cashBefore){S.m=cashBefore;return result}
  S.m=cashBefore;
  const receipt=npcBankTransfer(recipient,'send',amount,bank);
  if(!receipt.startsWith('Transferiste $'))return receipt;
  return `${result?`${result} `:''}${receipt}`
}
function storeEntryIcon(label,section){
  const s=String(label||'').toLowerCase();
  if(section==='finanzas')return /tarjeta/.test(s)?'💳':/retirar/.test(s)?'💸':/transferir/.test(s)?'🔁':/depositar/.test(s)?'💵':'🏦';
  if(section==='trabajo')return /repartir|transporte|llevar|flete/.test(s)?'🚛':'💼';
  if(section==='ventas')return '💰';
  if(section==='otros')return '🕶️';
  if(/agua|funda|botella|refresco|galón|cubeta/.test(s))return '💧';
  if(/comida|fritura|mangú|empanada|pescado|coco|plato|almuerzo|helado|café|cóctel|cerveza|ron/.test(s))return '🍽️';
  if(/suero|antibiótico|botiquín|curación|tratamiento|seguro|pócima|consulta/.test(s))return '🩺';
  if(/cédula|licencia|permiso|pasaporte/.test(s))return '🪪';
  if(/desarmar|recicl/.test(s))return '♻️';
  if(/chatarra|cobre|tubo|pieza|crafte|taller|reparar|motor|emisor|aceite|gasolina/.test(s))return '🔧';
  if(/recargar|datos|cargar|powerbank|portátil|usb|multímetro/.test(s))return '🔌';
  if(/barber|peinado|ropa|probador/.test(s))return '🛍️';
  return '📦';
}
// El mismo panel de acciones se usa en tiendas, muebles y catálogos de negocios.
// Se mantiene dentro de #dv para conservar los eventos de cada menú.
function positionStoreItemCard(){
  if(typeof document==='undefined')return;
  const panel=document.querySelector('#dv .store-entry > .store-inline-detail');
  if(!panel)return;
  const entry=panel.parentElement,anchor=entry&&entry.querySelector('.store-product'),dlg=document.getElementById('dlg');
  if(!anchor||!dlg)return;
  if(!panel.querySelector('.store-card-close')){
    const close=document.createElement('button');
    close.type='button';close.className='store-card-close';close.setAttribute('aria-label','Cerrar opciones del artículo');close.textContent='✕';
    close.addEventListener('click',()=>anchor.click());
    panel.insertBefore(close,panel.firstChild);
    panel.scrollIntoView?.({block:'nearest'});
  }
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label',`Opciones de ${anchor.querySelector('.store-copy strong')?.textContent||'artículo'}`);

}
function closeStoreItemCard(){
  const close=typeof document!=='undefined'&&document.querySelector('#dv .store-entry > .store-inline-detail .store-card-close');
  if(!close)return false;
  close.click();return true;
}
if(typeof window!=='undefined'){
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&closeStoreItemCard()){
      event.preventDefault();event.stopImmediatePropagation();
    }
  },true);
}
function openStorefront(source,section='compras',notice=''){
  const opts=source.o().filter(opt=>opt&&opt[1]&&!/^←/.test(String(opt[0]||'')));
  const title=(source.b&&source.b.n)||source.n||'Tienda';
  if(source.b&&source.b.int&&source.seller&&typeof ECO!=='undefined'){
    const sellerLabel=servingSeller(source.seller,source.x,source.z)||source.seller;
    const bs=ECO.biz&&ECO.biz(source.b.int.id);
    if(bs&&bs.recognized&&!S.mask){
      bs.alertMode=1;
      const ropts=[['🚪 Salir del local',()=>{closeDlg();return ''}]];
      if(S.inv.includes('pasamontanas'))ropts.unshift(['🎭 Ponerte el pasamontañas',()=>{S.mask=1;return 'Te pones el pasamontañas. Rostro cubierto.'}]);
      ropts.push(['🕊️ Pedir disculpas a '+sellerLabel+' ($25)',()=>{if(S.m<25)return 'Necesitas $25.';S.m-=25;bs.recognized=0;bs.alertMode=0;addR(sellerLabel,24);return sellerLabel+' acepta tus disculpas. Ya puedes volver a comprar aquí.'}]);
      return show({n:title,o:()=>ropts},`🚨 ${sellerLabel} te reconoce del robo anterior y mantiene la mano en el botón de alarma: «¡Fuera de aquí ahora mismo o llamo a la policía!»`);
    }
    if(ECO.onVisitShop){const greeting=ECO.onVisitShop(source.b.int.id,sellerLabel);if(greeting)notice=notice?`${notice} ${greeting}`:greeting}
  }
  return showStorefront(title,source.i||'Compra, venta y servicios del local.',opts,section,notice,source);
}
function showStorefront(title,description,optsOrProvider,section='compras',notice='',source=null,selectedKey='',extraHtml='',qtyState=1,payMethod='cash'){
  const resolveOpts=()=>typeof optsOrProvider==='function'?optsOrProvider():(Array.isArray(optsOrProvider)?optsOrProvider:[]);
  const opts=resolveOpts().filter(opt=>opt&&opt[1]);
  const sections=[
    ['compras','🛒 Comprar'],
    ['ventas','💰 Vender'],
    ['finanzas','🏦 Finanzas'],
    ['servicios','🔧 Servicios'],
    ['trabajo','💼 Trabajo'],
    ['otros','🕶️ Riesgo']
  ];
  const counts=Object.fromEntries(sections.map(([key])=>[key,storeEntries(opts,key).length]));
  if(!counts[section])section=sections.find(([key])=>counts[key])?.[0]||'compras';
  const entries=storeEntries(opts,section),selected=entries.find(entry=>entry.key===selectedKey),current=section;
  const mb=typeof moneyBreakdown==='function'?moneyBreakdown():{cleanCash:S.m||0,bankTotal:S.bank||0,illicit:0};
  const activeBiz=(source&&source.b&&source.b.int&&typeof BIZ_ECO!=='undefined'&&BIZ_ECO.ensure)
    ?Object.values(BIZ_ECO.ensure().businesses||{}).find(b=>b&&b.bId===source.b.int.id):null;
  const stockBadge=activeBiz?`<b>📦 Stock: ${activeBiz.invDisplayed||0} exh / ${activeBiz.invStored||0} alm</b>${typeof activeBiz.waterStock==='number'?`<b>💧 Agua: ${activeBiz.waterStock}</b>`:''}`:'';
  const fiadoBadge=(typeof S!=='undefined'&&S.fiado>0&&/rosa/i.test(title))?`<b style="color:#fbbf24">📒 Fiado: $${S.fiado}</b>`:'';
  const headerBadge=/banco|cooperativa/i.test(title)?'BANCA Y FINANZAS · ISLA CERO':/clínica|botica|dispensario/i.test(title)?'SALUD · ISLA CERO':/ayuntamiento|comisaría/i.test(title)?'SERVICIOS PÚBLICOS · ISLA CERO':/taller|reciclaje|ferretería/i.test(title)?'TALLER Y MATERIALES · ISLA CERO':'COMERCIO Y SERVICIOS · ISLA CERO';
  const base=`<div class="storefront"><div class="store-hero"><small>${headerBadge}</small><strong>${esc(title)}</strong><span>${esc(description)}</span><div class="store-balances"><b style="color:var(--ok)">💵 Efectivo: $${mb.cleanCash}</b><b style="color:var(--ac2)">🏦 Banco: $${mb.bankTotal}</b>${mb.illicit>0?`<b style="color:#fbbf24">🕵️ Ilícito: $${mb.illicit}</b>`:''}${fiadoBadge}<b>🎒 Mochila: ${S.inv.length}/${invCap()}</b>${stockBadge}</div></div>${extraHtml||''}${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}`;
  const freeSlots=typeof invCap==='function'?Math.max(1,invCap()-S.inv.length):1;
  const availStock=activeBiz?Math.max(0,(activeBiz.invDisplayed||0)+(activeBiz.invStored||0)):99;
  const qtyMax=Math.max(1,Math.min(10,freeSlots,availStock||10));
  const safeQty=Math.max(1,Math.min(qtyMax,Number(qtyState)||1));
  const canBankPay=!!(section==='compras'&&source&&source.seller);
  const useBank=canBankPay&&payMethod==='bank';
  const selectedActions=selected?(()=>{
    const first=selected.options[0].opt[0],it=selected.productId&&typeof ITEMS!=='undefined'&&ITEMS[selected.productId];
    const name=it?it.n:String(first).replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();
    const baseActions=storeConsumableActions(selected,source);
    const carryAct=section==='compras'&&it?baseActions.find(a=>a.label==='Comprar y guardar'&&a.price):null;
    const unitPrice=carryAct?Number(String(carryAct.price).replace(/[^\d,.-]/g,'').replace(',','.')):NaN;
    const hasQtyStepper=!!(carryAct&&Number.isFinite(unitPrice)&&unitPrice>0);
    const actions=baseActions.map(action=>{
      const isCarry=action===carryAct;
      const qty=isCarry?safeQty:1;
      const rawUnit=Number(String(action.price||'').replace(/[^\d,.-]/g,'').replace(',','.'));
      const totalAmt=Number.isFinite(rawUnit)?Math.round(rawUnit*qty*100)/100:NaN;
      const runBase=qty>1?()=>{
        let bought=0,lastMsg='';
        for(let k=0;k<qty;k++){
          const beforeLen=S.inv.length,beforeCash=S.m;
          lastMsg=action.run()||'';
          if(S.inv.length>beforeLen||S.m<beforeCash)bought++;
          else break;
        }
        return bought>=qty?`🧾 Recibo: ×${bought} ${it.n} ($${unitPrice} c/u · Total $${Math.round(unitPrice*bought*100)/100}).`:(bought>0?`🧾 Compraste ×${bought} ${it.n}. ${lastMsg}`:lastMsg);
      }:action.run;
      if(useBank&&action.price&&action.label!=='Vender ahora'){
        const bankAction={...action,price:Number.isFinite(totalAmt)?`$${totalAmt}`:action.price,run:runBase};
        return {
          ...action,
          label:`🏦 ${action.label}${qty>1?` ×${qty}`:''}`,
          price:Number.isFinite(totalAmt)?`$${totalAmt}`:action.price,
          run:()=>storefrontBankPurchase(bankAction,source),
          transfer:1
        };
      }
      return {
        ...action,
        label:`${action.label}${qty>1?` ×${qty}`:''}`,
        price:Number.isFinite(totalAmt)?`$${totalAmt}`:action.price,
        run:runBase
      };
    });
    selected._actions=actions;
    const qtyBar=hasQtyStepper?`<div class="store-qty-row"><span class="store-unit-tag">$${unitPrice} / unidad${activeBiz?` · Disp.: ${availStock}`:''}</span><div class="store-stepper"><button type="button" data-store-qty="-1" aria-label="Menos cantidad">−</button><b>×${safeQty}</b><button type="button" data-store-qty="1" aria-label="Más cantidad">+</button></div><strong class="store-total-tag">Total: $${Math.round(unitPrice*safeQty*100)/100}</strong></div>`:'';
    const payToggle=canBankPay&&baseActions.some(a=>a.price&&a.label!=='Vender ahora')?`<div class="store-pay-toggle" role="radiogroup" aria-label="Método de pago"><button type="button" class="${!useBank?'on':''}" data-store-pay="cash">💵 Efectivo</button><button type="button" class="${useBank?'on':''}" data-store-pay="bank">🏦 Transferencia</button></div>`:'';
    return `<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(name)}</strong><span>${esc(it?.d||storeItemDetail(first))}</span>${it?`<small>Peso: ${it.w} kg · En mochila: ${S.inv.filter(id=>id===selected.productId).length}</small>`:''}</div>${qtyBar}${payToggle}<div class="store-actions">${actions.map((action,i)=>`<button type="button" data-store-action="${i}"><strong>${esc(action.label)}</strong><span>${action.price?esc(action.price):'Ejecutar'}</span></button>`).join('')}</div><div class="store-hint">${selected.productId==='cubeta_agua'?'La cubeta contiene agua no potable.':selected.productId&&/agua|refresco/.test(selected.productId)?'Beber aquí recupera sed ahora. Guardar deja el artículo en la mochila para beberlo después.':'Elige cantidad, método de pago y confirma la operación.'}</div></div>`;
  })():'';
  const totalFunds=(mb.cleanCash||0)+(mb.bankTotal||0);
  const body=`<div class="store-tabs" role="tablist" aria-label="Secciones del local">${sections.filter(([key])=>counts[key]).map(([key,label])=>`<button type="button" role="tab" aria-selected="${key===current}" class="${key===current?'on':''}" data-store-tab="${key}">${label} <small>${counts[key]}</small></button>`).join('')}</div><div class="store-list">${entries.map((entry,index)=>{const label=String(entry.options[0].opt[0]),it=entry.productId&&typeof ITEMS!=='undefined'&&ITEMS[entry.productId],price=label.match(/\$\s*[\d.,]+/),priceNum=price?Number(price[0].replace(/[^\d,.-]/g,'').replace(',','.')):0,cantAfford=current==='compras'&&Number.isFinite(priceNum)&&priceNum>totalFunds,ownedQty=entry.productId&&Array.isArray(S.inv)?S.inv.filter(id=>id===entry.productId).length:0,name=it?it.n:label.replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();const isSelected=!!(selected&&selected.key===entry.key),icon=(typeof productArt==='function'&&(entry.productId||productArtIdFromLabel(label))?productArt(entry.productId||productArtIdFromLabel(label)):storeEntryIcon(label,current));const isNav=/^←|^abrir (panel|catálogo|tienda|cuenta|garaje|banco|mesa|probador)/i.test(name);return `<div class="store-entry"><button type="button" class="store-product${isSelected?' on':''}${isNav?' store-nav':''}${cantAfford?' store-unaffordable':''}" aria-expanded="${isSelected}" data-store-item="${index}"><span class="store-icon" aria-hidden="true">${icon}</span><span class="store-copy"><strong>${esc(name)}${ownedQty?` <em class="store-owned-badge">🎒×${ownedQty}</em>`:''}</strong><small>${esc(it?.d||storeItemDetail(label))}</small></span><span class="store-price${cantAfford?' store-price-short':''}">${price?esc(price[0]):isNav?'Ir ›':'Elegir'}</span></button>${isSelected?selectedActions:''}</div>`}).join('')}</div>`;
  const ownerTools=activeBiz?.owner==='Jugador'
    ?'<div class="store-actions"><button data-owner-panel="equip">⚙️ Equipos y respaldo</button><button data-owner-panel="local">💧 Agua y gestión</button></div>':'';
  const html=base+ownerTools+body+'</div>',view={n:`🏪 ${title}`,_storeView:1,modal:1,o:()=>[]};
  show(view,'',html);
  if(ownerTools)document.querySelectorAll('#dv [data-owner-panel]').forEach(button=>button.addEventListener('click',()=>{
    if(button.dataset.ownerPanel==='equip')BIZ_ECO.openManagerDlg('equip',activeBiz.id);
    else BIZ_ECO.openLocalDlg(activeBiz.id);
  }));
  if(selected)document.querySelector?.('#dv .store-inline-detail')?.scrollIntoView?.({block:'nearest'});
  document.querySelectorAll('#dv [data-store-tab]').forEach(button=>button.addEventListener('click',()=>showStorefront(title,description,optsOrProvider,button.dataset.storeTab,'',source,'',extraHtml,1,payMethod)));
  document.querySelectorAll('#dv [data-store-qty]').forEach(button=>button.addEventListener('click',()=>{
    const nextQty=Math.max(1,Math.min(qtyMax,safeQty+Number(button.dataset.storeQty)));
    showStorefront(title,description,optsOrProvider,current,'',source,selected?selected.key:'',extraHtml,nextQty,payMethod);
  }));
  document.querySelectorAll('#dv [data-store-pay]').forEach(button=>button.addEventListener('click',()=>{
    showStorefront(title,description,optsOrProvider,current,'',source,selected?selected.key:'',extraHtml,safeQty,button.dataset.storePay);
  }));
  document.querySelectorAll('#dv [data-store-item]').forEach(button=>button.addEventListener('click',()=>{
    const entry=entries[Number(button.dataset.storeItem)];
    const label=String(entry.options[0].opt[0]);
    const isDirectNav=entry.options.length===1&&!entry.productId&&/^←|justificar ingresos|abrir (panel|catálogo|tienda|cuenta|garaje|banco|probador)|subir al /i.test(label);
    if(isDirectNav){
      const before=cur,res=entry.options[0].opt[1]();
      if(cur!==before)return;
      const msg=res===undefined||res===null?'':String(res);
      showStorefront(title,description,source?()=>source.o().filter(opt=>opt&&opt[1]&&!/^←/.test(String(opt[0]||''))):optsOrProvider,current,msg,source,'',extraHtml,1,payMethod);
      return;
    }
    showStorefront(title,description,optsOrProvider,current,'',source,selected&&selected.key===entry.key?'':entry.key,extraHtml,1,payMethod);
  }));
  document.querySelectorAll('#dv [data-store-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=selected?selected._actions[Number(button.dataset.storeAction)]:null;if(!action)return;
    if(source&&source.seller&&!servingSeller(source.seller,source.x,source.z)){
      showStorefront(title,description,optsOrProvider,current,'El mostrador quedó sin quien atienda. Vuelve cuando regrese un dependiente.',source,selected.key,extraHtml,safeQty,payMethod);
      return;
    }
    const waterSale=/^(agua|funda_agua|botella_agua|galon_agua|botellon_agua)$/.test(selected.productId||'')&&
      action.label!=='Vender ahora'&&typeof BIZ_ECO!=='undefined';
    const waterBiz=waterSale?BIZ_ECO.waterBusinessForStore(title):null;
    if(waterBiz&&!(waterBiz.waterStock>0)){
      showStorefront(title,description,optsOrProvider,current,`${waterBiz.name} agotó el agua potable.`,source,selected.key,extraHtml,safeQty,payMethod);
      return;
    }
    const before=cur,beforeCash=S.m,result=action.run();if(cur!==before)return;
    const norm=(typeof INTERACTION_ARCH!=='undefined'&&INTERACTION_ARCH.normalizeResult)?INTERACTION_ARCH.normalizeResult(result):null;
    if(norm&&!norm.ok&&typeof AUDIO!=='undefined'&&AUDIO.play)AUDIO.play('ui_error');
    else if(typeof AUDIO!=='undefined'&&AUDIO.play)AUDIO.play('ui_click');
    if(waterBiz&&(S.m<beforeCash||action.transfer&&String(result||'').includes('Transferiste $')))BIZ_ECO.takeWaterFromStore(title);
    const message=result===undefined||result===null?'':String(result);
    if(message&&typeof toast==='function')toast(message);
    showStorefront(title,description,source?()=>source.o().filter(opt=>opt&&opt[1]&&!/^←/.test(String(opt[0]||''))):optsOrProvider,current,message,source,selected.key,extraHtml,1,payMethod);
    if(typeof save==='function')save();
  }));
}
