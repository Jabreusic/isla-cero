// Catálogo físico compartido por mostradores, suministros y casa de empeño.
function isStorefrontTarget(o){
  if(!o||!o.o)return false;
  if(['counter','fridge','grille','pump'].includes(o.k))return true;
  return o.k==='desk'&&/venta|comprar|medicamentos|remedios|artesanía|productos|mercancía/i.test(o.i||'');
}
function storeSection(label){
  const s=String(label||'').toLowerCase();
  if(/hurtar|asaltar|robar|hackear|estafa/.test(s))return 'otros';
  if(/vender|empeñar/.test(s))return 'ventas';
  if(/comprar|llevar|beber|funda|botella|fritura|comida|plato|almuerzo|merienda|mangú|agua fría|refresco|coco|pescado|café|empanada|helado|cóctel|cerveza|trago de ron|botiquín|suero oral|antibiótico|paraguas|detergente|powerbank|licencia|papeles|botellón|galón|cubeta|recargar (botellón|galón|cubeta)/.test(s))return 'compras';
  if(typeof ITEMS!=='undefined'&&Object.values(ITEMS).some(it=>s.includes(it.n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,''))))return 'compras';
  return 'servicios';
}
function storeProductKey(label){
  const s=String(label||'').toLowerCase();
  if(/ingredientes|comprar cerveza\s*\/\s*ron|piezas de crafteo/.test(s))return '';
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
  const id=Object.keys(ITEMS).find(key=>low.includes(ITEMS[key].n.toLocaleLowerCase('es').replace(/^\p{Extended_Pictographic}\s*/u,'')));
  return id?ITEMS[id].d||`${ITEMS[id].w} kg · va al inventario`:'Toca para ver las opciones';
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
  const it=productId&&ITEMS[productId];
  if(it&&(it.food||it.vice)){
    if(/comprar/.test(s))return 'Comprar y guardar';
    return it.vice?'Consumir aquí':it.drink?'Beber aquí':'Comer aquí';
  }
  return String(label).replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();
}
function storeConsumableActions(entry,source){
  const it=entry.productId&&ITEMS[entry.productId];
  const actions=entry.options.map(({opt,index})=>({label:storeActionLabel(opt[0],entry.productId),price:(String(opt[0]).match(/\$\s*[\d.,]+/)||[])[0]||'',run:opt[1],index}));
  if(!it||!source||(!it.food&&!it.vice))return actions;
  const hasCarry=actions.some(action=>action.label==='Comprar y guardar');
  if(!hasCarry){
    const price=actions[0]?.price||'',cost=Number(price.slice(1).replace(',','.'));
    if(Number.isFinite(cost))actions.push({label:'Comprar y guardar',price,run:()=>buyItemAtPrice(entry.productId,cost),index:-1});
  }
  if(entry.productId==='botella_agua'&&!actions.some(action=>action.label==='Beber aquí'))actions.unshift({label:'Beber aquí',price:actions[0]?.price||'',run:()=>buyDrinkHere('botella_agua'),index:-2});
  return actions;
}
function storefrontBankPurchase(action,source){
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
function openStorefront(source,section='compras',notice=''){
  const opts=source.o().filter(opt=>opt&&opt[1]&&!/^←/.test(String(opt[0]||'')));
  const title=(source.b&&source.b.n)||source.n||'Tienda';
  if(source.b&&source.b.int&&source.seller&&typeof ECO!=='undefined'&&ECO.onVisitShop){const greeting=ECO.onVisitShop(source.b.int.id,servingSeller(source.seller,source.x,source.z)||source.seller);if(greeting)notice=notice?`${notice} ${greeting}`:greeting}
  return showStorefront(title,source.i||'Compra, venta y servicios del local.',opts,section,notice,source);
}
function showStorefront(title,description,opts,section='compras',notice='',source=null,selectedKey=''){
  const sections=[['compras','🛒 Comprar'],['ventas','💰 Vender'],['servicios','🔧 Servicios'],['otros','⋯ Otros']];
  const counts=Object.fromEntries(sections.map(([key])=>[key,storeEntries(opts,key).length]));
  if(!counts[section])section=sections.find(([key])=>counts[key])?.[0]||'compras';
  const entries=storeEntries(opts,section),selected=entries.find(entry=>entry.key===selectedKey),current=section;
  const mb=typeof moneyBreakdown==='function'?moneyBreakdown():{cleanCash:S.m||0,bankTotal:S.bank||0,illicit:0};
  const base=`<div class="storefront"><div class="store-hero"><small>COMERCIO · ISLA CERO</small><strong>${esc(title)}</strong><span>${esc(description)}</span><div class="store-balances"><b style="color:var(--ok)">💵 Efectivo: $${mb.cleanCash}</b><b style="color:var(--ac2)">🏦 Banco: $${mb.bankTotal}</b>${mb.illicit>0?`<b style="color:#fbbf24">🕵️ Ilícito: $${mb.illicit}</b>`:''}<b>🎒 Mochila: ${S.inv.length}/${invCap()}</b></div></div>${notice?`<div class="store-notice" role="status">${esc(notice)}</div>`:''}`;
  const selectedActions=selected?(()=>{
    const first=selected.options[0].opt[0],it=selected.productId&&ITEMS[selected.productId];
    const name=it?it.n:String(first).replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();
    const actions=storeConsumableActions(selected,source);
    const transferActions=section==='compras'&&source&&source.seller
      ?actions.filter(action=>action.price&&action.label!=='Vender ahora').map(action=>({
        ...action,label:`🏦 Transferir · ${action.label}`,
        run:()=>storefrontBankPurchase(action,source),transfer:1
      }))
      :[];
    actions.push(...transferActions);
    selected._actions=actions;
    return `<div class="store-inline-detail"><div class="store-inline-copy"><strong>${esc(name)}</strong><span>${esc(it?.d||storeItemDetail(first))}</span>${it?`<small>Peso: ${it.w} kg · En mochila: ${S.inv.filter(id=>id===selected.productId).length}</small>`:''}</div><div class="store-actions">${actions.map((action,i)=>`<button type="button" data-store-action="${i}"><strong>${esc(action.label)}</strong><span>${action.price?esc(action.price):'Elegir'}</span></button>`).join('')}</div><div class="store-hint">${selected.productId==='cubeta_agua'?'La cubeta contiene agua no potable.':selected.productId&&/agua|refresco/.test(selected.productId)?'Beber aquí recupera sed ahora. Guardar deja el artículo en la mochila para beberlo después.':'Elige una acción para completar la operación.'}</div></div>`;
  })():'';
  const body=`<div class="store-tabs" role="tablist" aria-label="Secciones de la tienda">${sections.filter(([key])=>counts[key]).map(([key,label])=>`<button type="button" role="tab" aria-selected="${key===current}" class="${key===current?'on':''}" data-store-tab="${key}">${label} <small>${counts[key]}</small></button>`).join('')}</div><div class="store-list">${entries.map((entry,index)=>{const label=String(entry.options[0].opt[0]),it=entry.productId&&ITEMS[entry.productId],price=label.match(/\$\s*[\d.,]+/),name=it?it.n:label.replace(/\$\s*[\d.,]+/,'').replace(/\s*\([^)]*\)/g,'').trim();const isSelected=!!(selected&&selected.key===entry.key),icon=/agua|funda|botella|refresco|galón|cubeta/i.test(name)?'💧':/comida|fritura|mangú|empanada|pescado|coco/i.test(name)?'🍽️':/vender/i.test(name)?'💰':/recargar|datos|cargar/i.test(name)?'🔌':'📦';return `<div class="store-entry"><button type="button" class="store-product${isSelected?' on':''}" aria-expanded="${isSelected}" data-store-item="${index}"><span class="store-icon" aria-hidden="true">${icon}</span><span class="store-copy"><strong>${esc(name)}</strong><small>${esc(it?.d||storeItemDetail(label))}</small></span><span class="store-price">${price?esc(price[0]):'Abrir'}</span></button>${isSelected?selectedActions:''}</div>`}).join('')}</div>`;
  const html=base+body+'</div>',view={n:`🏪 ${title}`,_storeView:1,modal:1,o:()=>[]};
  show(view,'',html);
  document.querySelectorAll('#dv [data-store-tab]').forEach(button=>button.addEventListener('click',()=>showStorefront(title,description,opts,button.dataset.storeTab,'',source)));
  document.querySelectorAll('#dv [data-store-item]').forEach(button=>button.addEventListener('click',()=>{const entry=entries[Number(button.dataset.storeItem)];showStorefront(title,description,opts,current,'',source,selected&&selected.key===entry.key?'':entry.key)}));
  document.querySelectorAll('#dv [data-store-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=selected?selected._actions[Number(button.dataset.storeAction)]:null;if(!action)return;
    if(source&&source.seller&&!servingSeller(source.seller,source.x,source.z)){
      showStorefront(title,description,opts,current,'El mostrador quedó sin quien atienda. Vuelve cuando regrese un dependiente.',source,selected.key);
      return;
    }
    const waterSale=/^(agua|funda_agua|botella_agua|galon_agua|botellon_agua)$/.test(selected.productId||'')&&
      action.label!=='Vender ahora'&&typeof BIZ_ECO!=='undefined';
    const waterBiz=waterSale?BIZ_ECO.waterBusinessForStore(title):null;
    if(waterBiz&&!(waterBiz.waterStock>0)){
      showStorefront(title,description,opts,current,`${waterBiz.name} agotó el agua potable.`,source,selected.key);
      return;
    }
    const before=cur,beforeCash=S.m,result=action.run();if(cur!==before)return;
    if(waterBiz&&(S.m<beforeCash||action.transfer&&String(result||'').includes('Transferiste $')))BIZ_ECO.takeWaterFromStore(title);
    const message=result===undefined||result===null?'':String(result);
    showStorefront(title,description,source?source.o().filter(opt=>opt&&opt[1]&&!/^←/.test(String(opt[0]||''))):opts,current,message,source,selected.key);
    if(typeof save==='function')save();
  }));
}
