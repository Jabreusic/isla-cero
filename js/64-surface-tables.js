// ISLA CERO — 64: Mesas Montables (Variante Hogar y Negocio), Expansión de Mostradores y Catálogo 3D de Sobremesa
var SURFACE_TABLE_VARIANTS = {
  negocio: {
    id: 'mesa_negocio',
    variant: 'negocio',
    k: 'mesa_negocio',
    n: 'Mostrador / Mesa Comercial Montable',
    desc: 'Superficie reforzada de atención al público con 3 ranuras para caja registradora, POS, balanza o mini vitrina.',
    w: 2.2, d: 0.9, h: 1.0, c: '#78350f', topCol: '#e2e8f0',
    slots: 3, price: 180
  },
  hogar: {
    id: 'mesa_hogar',
    variant: 'hogar',
    k: 'mesa_hogar',
    n: 'Mesa de Hogar / Encimera Montable',
    desc: 'Mesa doméstica con 3 ranuras superiores para cafetera, microondas, licuadora, portátil, radio o lámpara.',
    w: 1.6, d: 0.85, h: 0.82, c: '#a47148', topCol: '#f5e6cc',
    slots: 3, price: 95
  }
};

var TABLETOP_OBJECTS = {
  // --- Objetos comerciales (para mostradores y mesa_negocio) ---
  caja_registradora: {
    id: 'caja_registradora', n: 'Caja Registradora', icon: '💵', scope: 'negocio',
    w: 0.48, d: 0.42, h: 0.28, c: '#1e293b', accent: '#22c55e', price: 65, powerW: 35,
    desc: 'Gaveta de cobro y arqueo directo sobre el mostrador.'
  },
  pos_terminal: {
    id: 'pos_terminal', n: 'Terminal POS / PC de Cobro', icon: '🖥️', scope: 'negocio',
    w: 0.44, d: 0.36, h: 0.36, c: '#0f172a', accent: '#38bdf8', price: 110, powerW: 60,
    desc: 'Pantalla táctil de facturación conectada a CERORED.'
  },
  balanza: {
    id: 'balanza', n: 'Balanza Comercial', icon: '⚖️', scope: 'negocio',
    w: 0.40, d: 0.36, h: 0.24, c: '#cbd5e1', accent: '#f59e0b', price: 45, powerW: 15,
    desc: 'Pesa víveres, frutas y mercancía al detalle en el mostrador.'
  },
  vitrina_mesa: {
    id: 'vitrina_mesa', n: 'Mini Vitrina de Sobremesa', icon: '🪟', scope: 'negocio',
    w: 0.62, d: 0.44, h: 0.42, c: '#bae6fd', accent: '#f4a261', price: 85, powerW: 25,
    desc: 'Exhibidor compacto de cristal para frituras, panes o artículos destacados.'
  },
  cafetera_pro: {
    id: 'cafetera_pro', n: 'Cafetera Espresso Comercial', icon: '☕', scope: 'negocio',
    w: 0.46, d: 0.40, h: 0.38, c: '#334155', accent: '#ef4444', price: 120, powerW: 850,
    desc: 'Prepara café espresso en barra para clientes y personal.'
  },
  libreta_cuentas: {
    id: 'libreta_cuentas', n: 'Libreta de Fiado y Cuentas', icon: '📒', scope: 'negocio',
    w: 0.32, d: 0.26, h: 0.08, c: '#fef3c7', accent: '#b45309', price: 12, powerW: 0,
    desc: 'Registro manual de ventas, fiados y pagos de proveedores.'
  },
  telefono_fijo: {
    id: 'telefono_fijo', n: 'Teléfono Fijo de Local', icon: '☎️', scope: 'negocio',
    w: 0.28, d: 0.26, h: 0.16, c: '#334155', accent: '#94a3b8', price: 35, powerW: 5,
    desc: 'Línea fija para pedidos, proveedores y clientes.'
  },
  datafono: {
    id: 'datafono', n: 'Datáfono Portátil', icon: '💳', scope: 'negocio',
    w: 0.22, d: 0.28, h: 0.12, c: '#1e3a8a', accent: '#38bdf8', price: 55, powerW: 10,
    desc: 'Acepta pagos con Cero-Card y Coop-Card en barra.'
  },

  // --- Objetos domésticos (para mesa_hogar y superficies del hogar) ---
  cafetera_hogar: {
    id: 'cafetera_hogar', n: 'Cafetera Doméstica', icon: '☕', scope: 'hogar',
    w: 0.32, d: 0.30, h: 0.32, c: '#1e293b', accent: '#f59e0b', price: 38, powerW: 600,
    desc: 'Cuela café recién hecho en casa (+14 energía).'
  },
  microondas_mesa: {
    id: 'microondas_mesa', n: 'Horno Microondas', icon: '🍲', scope: 'hogar',
    w: 0.54, d: 0.38, h: 0.32, c: '#e2e8f0', accent: '#0f172a', price: 75, powerW: 900,
    desc: 'Calienta comidas rápidas sobre la encimera (+18 hambre).'
  },
  licuadora_mesa: {
    id: 'licuadora_mesa', n: 'Licuadora', icon: '🥤', scope: 'hogar',
    w: 0.26, d: 0.26, h: 0.38, c: '#14b8a6', accent: '#e0f2fe', price: 42, powerW: 450,
    desc: 'Prepara batidas y jugos naturales (+22 sed).'
  },
  laptop_mesa: {
    id: 'laptop_mesa', n: 'Portátil CeroBook', icon: '💻', scope: 'ambos',
    w: 0.42, d: 0.30, h: 0.24, c: '#334155', accent: '#38bdf8', price: 165, powerW: 65,
    desc: 'Estación portátil para trabajo remoto y cursos online.'
  },
  radio_mesa: {
    id: 'radio_mesa', n: 'Radio de Mesa FM', icon: '📻', scope: 'hogar',
    w: 0.36, d: 0.22, h: 0.24, c: '#7c2d12', accent: '#fde047', price: 28, powerW: 15,
    desc: 'Sintoniza noticias y música caribeña en tu hogar.'
  },
  plato_frutas: {
    id: 'plato_frutas', n: 'Frutero Caribeño', icon: '🍍', scope: 'hogar',
    w: 0.36, d: 0.36, h: 0.20, c: '#f59e0b', accent: '#22c55e', price: 16, powerW: 0,
    desc: 'Frutas frescas listas para merendar (+10 hambre).'
  },

  // --- Objetos universales (ambas variantes) ---
  lampara_mesa: {
    id: 'lampara_mesa', n: 'Lámpara de Sobremesa', icon: '💡', scope: 'ambos',
    w: 0.24, d: 0.24, h: 0.38, c: '#fbbf24', accent: '#fef08a', price: 24, powerW: 18,
    desc: 'Ilumina la superficie de trabajo o estudio.'
  },
  maceta_mesa: {
    id: 'maceta_mesa', n: 'Maceta Decorativa', icon: '🪴', scope: 'ambos',
    w: 0.24, d: 0.24, h: 0.30, c: '#b45309', accent: '#22c55e', price: 18, powerW: 0,
    desc: 'Aporta frescura visual a mesas de hogar o mostradores.'
  },
  router_mesa: {
    id: 'router_mesa', n: 'Router Fibra CERORED', icon: '📡', scope: 'ambos',
    w: 0.30, d: 0.22, h: 0.14, c: '#0f172a', accent: '#22c55e', price: 48, powerW: 12,
    desc: 'Enrutador Wi-Fi montado sobre mesa/escritorio sin ocupar espacio del suelo.'
  },
  impresora_mesa: {
    id: 'impresora_mesa', n: 'Impresora / Facturadora', icon: '🖨️', scope: 'negocio',
    w: 0.42, d: 0.36, h: 0.24, c: '#cbd5e1', accent: '#334155', price: 78, powerW: 55,
    desc: 'Imprime recibos y facturas directamente desde el mostrador o mesa comercial.'
  }
};

var SURFACE_SYS = {
  VARIANTS: SURFACE_TABLE_VARIANTS,
  CATALOG: TABLETOP_OBJECTS,

  ensure() {
    if (typeof S === 'undefined') return {};
    if (!S.surfaces || typeof S.surfaces !== 'object') S.surfaces = {};
    return S.surfaces;
  },

  revision: 0,
  supports(it) {
    return it && (['mesa_negocio','mesa_hogar','counter','desk','table','grille','encimera','kitchenCounter','nightstand'].includes(it.k)
      || (it.k==='bench' && /mesa/i.test(it.n)));
  },
  ensureSurface(it, floorId) {
    if (!this.supports(it) || it._surfaceBound) return;
    this.bindSurface(it, this.variantOf(it), [], floorId);
    const peers=it.b?.int?.st;
    if(peers&&!it.surfaceId&&!it.placedUid&&!it.decorUid){
      const index=peers.filter(o=>o.n===it.n&&this.supports(o)).indexOf(it);
      if(index>0)it.surfaceId=this.surfaceId(it)+':'+index;
    }
  },
  portable(id) {
    const item=ITEMS[id];
    if (!item || ['papeles','pasamontanas','tanque_gas','botellon_agua'].includes(id) || item.weap || item.w>3) return '';
    if (id==='laptop') return 'laptop_mesa';
    const key='inv_'+id;
    this.CATALOG[key] ||= {id:key,n:item.n,scope:'ambos',inventory:true,icon:'📦',desc:'Retira el objeto para usarlo.',
      w:.27,d:.21,h:item.drink ? .32 : .16,c:'#ca8a49',accent:'#fef3c7',price:0};
    return key;
  },
  placeInventory(it,id) {
    const index=S.inv.indexOf(id),key=this.portable(id);
    if (index<0 || !key) return {ok:false,reason:'Objeto no disponible.'};
    const result=this.mount(it,key,undefined,{free:true,silent:true});
    if (result.ok) {
      result.entry.inventoryId=id;
      result.entry.fresh=S.foodFresh?.[id];
      S.inv.splice(index,1);
      save();
    }
    return result;
  },
  nearby() {
    const list=upFloor ? upFloor.st.concat(HOME.floorObjects(upFloor.id)) : inBld?.int?.st||[];
    return list.filter(it=>this.supports(it)&&Math.hypot(
      Math.max(0,Math.abs(pl.x-it.x)-it.w/2),Math.max(0,Math.abs(pl.z-it.z)-it.d/2))<=1.35);
  },
  choose(id) {
    show({n:'Colocar '+ITEMS[id].n,o:()=>this.nearby().map(it=>{
      this.ensureSurface(it,upFloor?.id||inBld?.int?.id);
      return [it.n+' · '+this.getMounted(it).length+'/'+this.slotCount(it),()=>{
        const result=this.placeInventory(it,id);
        if(!result.ok)return result.reason;
        this.openSurfaceDlg(it,result.msg);return '';
      }];
    })},'Elige una superficie cercana.');
  },
  surfaceId(it) {
    if (!it) return '';
    if (it.surfaceId) return it.surfaceId;
    if (it.decorUid || it.placedUid || it.uid) return 'placed:'+(it.decorUid||it.placedUid||it.uid);
    const prefix = it.b && it.b.int && it.b.int.id ? `bld_${it.b.int.id}` : (it._floorId || (typeof upFloor !== 'undefined' && upFloor ? `fl_${upFloor.id}` : 'world'));
    const clean = String(it.n || it.k || 'mesa').toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 28);
    return `${prefix}:${clean}`;
  },

  variantOf(it) {
    if (!it) return 'hogar';
    if (it.surfaceVariant === 'negocio' || it.surfaceVariant === 'hogar') return it.surfaceVariant;
    if (it.k === 'mesa_negocio' || it.k === 'counter' || it.k === 'grille' || it.seller) return 'negocio';
    return 'hogar';
  },

  slotCount(it) {
    if (!it) return 3;
    if (Number.isFinite(it.surfaceSlots) && it.surfaceSlots > 0) return it.surfaceSlots;
    const w = Number(it.w) || 1.6;
    if (w >= 2.0) return 3;
    if (w >= 1.2) return 2;
    return 1;
  },

  slotOffsetX(it, slotIndex) {
    const count = this.slotCount(it);
    const w = Number(it.w) || 1.6;
    if (count <= 1) return 0;
    const span = Math.max(0.4, w * 0.66);
    const step = span / (count - 1);
    return -span / 2 + slotIndex * step;
  },

  getMounted(it) {
    const store = this.ensure();
    const id = this.surfaceId(it);
    if (!id) return [];
    const list = store[id];
    if (!Array.isArray(list)) return [];
    for (const entry of list) if (entry.inventoryId && !this.CATALOG[entry.id]) this.portable(entry.inventoryId);
    return list;
  },

  catalogForVariant(variant) {
    const v = variant === 'negocio' ? 'negocio' : 'hogar';
    return Object.values(this.CATALOG).filter(obj => !obj.inventory && (obj.scope === v || obj.scope === 'ambos'));
  },

  canMount(it, itemId, slotIndex) {
    const obj = this.CATALOG[itemId];
    if (!it || !obj) return { ok: false, reason: 'Objeto o superficie no válidos.' };
    const variant = this.variantOf(it);
    if (obj.scope !== 'ambos' && obj.scope !== variant) {
      return {
        ok: false,
        reason: variant === 'hogar'
          ? `${obj.n} es equipo comercial; solo puede montarse en mostradores o mesas de negocio.`
          : `${obj.n} es un objeto doméstico; solo puede montarse en mesas de hogar.`
      };
    }
    const maxSlots = this.slotCount(it);
    const mounted = this.getMounted(it);
    let slot = Number.isInteger(slotIndex) ? slotIndex : -1;
    if (slot < 0) {
      for (let i = 0; i < maxSlots; i++) {
        if (!mounted.some(m => m.slot === i)) { slot = i; break; }
      }
    }
    if (slot < 0 || slot >= maxSlots) return { ok: false, reason: `No hay ranuras libres en esta superficie (${mounted.length}/${maxSlots}).` };
    if (mounted.some(m => m.slot === slot)) return { ok: false, reason: `La ranura ${slot + 1} ya está ocupada.` };
    return { ok: true, slot, variant, obj };
  },

  mount(it, itemId, slotIndex, opts) {
    const options = opts || {};
    const check = this.canMount(it, itemId, slotIndex);
    if (!check.ok) return check;
    const obj = check.obj;
    if (!options.free && typeof S !== 'undefined') {
      if ((S.m || 0) < obj.price) return { ok: false, reason: `Necesitas $${obj.price} para montar ${obj.n}.` };
      S.m -= obj.price;
    }
    const store = this.ensure();
    const sid = this.surfaceId(it);
    if (!Array.isArray(store[sid])) store[sid] = [];
    const entry = { id: obj.id, slot: check.slot, on: 1, placedDay: (typeof S !== 'undefined' && S.d) || 1 };
    if (options.free) entry.free=true;
    this.revision++;
    store[sid].push(entry);
    store[sid].sort((a, b) => a.slot - b.slot);
    if (!options.silent && typeof save === 'function') save();
    return { ok: true, entry, msg: `${obj.icon} Montaste ${obj.n} en la ranura ${check.slot + 1} de ${it.n}.` };
  },

  unmount(it, slotIndex) {
    const store = this.ensure();
    const sid = this.surfaceId(it);
    const list = Array.isArray(store[sid]) ? store[sid] : [];
    const idx = list.findIndex(m => m.slot === slotIndex);
    if (idx < 0) return { ok: false, msg: 'No hay ningún objeto en esa ranura.' };
    const {inventoryId,fresh}=list[idx];
    if(inventoryId){
      const prior=S.foodFresh?.[inventoryId],error=addItem(inventoryId);
      if(error)return {ok:false,msg:error};
      if(Number.isFinite(fresh))S.foodFresh[inventoryId]=Math.min(prior??100,fresh);
    }
    this.revision++;
    const [removed] = list.splice(idx, 1);
    const obj = this.CATALOG[removed.id];
    const refund = obj && !removed.free ? Math.round(obj.price * 0.6) : 0;
    if (refund > 0 && typeof S !== 'undefined') S.m = (S.m || 0) + refund;
    if (typeof save === 'function') save();
    return { ok: true, removed, refund, msg: `Retiraste ${obj ? obj.n : removed.id}${refund ? ` (+$${refund} recuperados)` : ''}.` };
  },

  useMounted(it, slotIndex) {
    const mounted = this.getMounted(it).find(m => m.slot === slotIndex);
    if (!mounted) return { ok: false, msg: 'Ranura vacía.' };
    const obj = this.CATALOG[mounted.id];
    if (!obj) return { ok: false, msg: 'Objeto desconocido.' };
    if (obj.id === 'caja_registradora') {
      return { ok: true, msg: `💵 Caja Registradora en ${it.n}: gaveta cerrada y cuadre al día.` };
    }
    if (obj.id === 'pos_terminal' || obj.id === 'datafono') {
      const online = typeof BLK === 'undefined' || !BLK;
      return { ok: true, msg: online ? `${obj.icon} ${obj.n} en línea con CERORED: listo para cobrar con tarjeta.` : `⚠️ ${obj.n} sin señal/electricidad: cobro solo en efectivo.` };
    }
    if (obj.id === 'balanza') {
      return { ok: true, msg: '⚖️ Balanza comercial calibrada a 0.00 lb. Lista para despachar.' };
    }
    if (obj.id === 'vitrina_mesa') {
      return { ok: true, msg: `🪟 Mini Vitrina de ${it.n}: productos frescos a la vista del cliente.` };
    }
    if (obj.id === 'cafetera_pro' || obj.id === 'cafetera_hogar') {
      if (typeof S !== 'undefined') S.e = Math.min(100, (S.e || 0) + 14);
      if (typeof adv === 'function') adv(10);
      return { ok: true, msg: '☕ Preparaste una taza de café caliente (+14 energía).' };
    }
    if (obj.id === 'microondas_mesa') {
      if (typeof S !== 'undefined') S.h = Math.min(100, (S.h || 0) + 18);
      if (typeof adv === 'function') adv(8);
      return { ok: true, msg: '🍲 Calentaste una comida rápida en el microondas (+18 hambre).' };
    }
    if (obj.id === 'licuadora_mesa') {
      if (typeof S !== 'undefined') S.thirst = Math.min(100, (S.thirst || 0) + 22);
      if (typeof adv === 'function') adv(8);
      return { ok: true, msg: '🥤 Preparaste un jugo natural en la licuadora (+22 sed).' };
    }
    if (obj.id === 'plato_frutas') {
      if (typeof S !== 'undefined') S.h = Math.min(100, (S.h || 0) + 10);
      return { ok: true, msg: '🍍 Comiste fruta fresca del frutero (+10 hambre).' };
    }
    if (obj.id === 'laptop_mesa') {
      return { ok: true, msg: '💻 Portátil CeroBook listo en la mesa para estudio y trabajo remoto.' };
    }
    if (obj.id === 'lampara_mesa') {
      mounted.on = mounted.on ? 0 : 1;
      if (typeof save === 'function') save();
      return { ok: true, msg: mounted.on ? '💡 Lámpara encendida.' : '⚪ Lámpara apagada.' };
    }
    if (obj.id === 'radio_mesa') {
      return { ok: true, msg: '📻 Radio de mesa sintonizada en Radio Isla 98.5 FM.' };
    }
    return { ok: true, msg: `${obj.icon} ${obj.n}: ${obj.desc}` };
  },

  createTable(variant, cfg) {
    const base = this.VARIANTS[variant === 'negocio' ? 'negocio' : 'hogar'];
    const table = Object.assign({
      k: base.k,
      n: base.n,
      i: base.desc,
      w: base.w,
      d: base.d,
      h: base.h,
      c: base.c,
      sol: 1,
      surfaceVariant: base.variant,
      surfaceSlots: base.slots
    }, cfg || {});
    const extraOpts = typeof table.o === 'function' ? table.o : null;
    table.o = () => {
      const mounted = this.getMounted(table);
      const maxSlots = this.slotCount(table);
      const baseList = extraOpts ? extraOpts() : [];
      return [
        [`🧱 Objetos sobre la mesa (${mounted.length}/${maxSlots})`, () => { this.openSurfaceDlg(table); return ''; }, 'pri'],
        ...(Array.isArray(baseList) ? baseList : [])
      ];
    };
    table._surfaceBound=1;
    return table;
  },

  openSurfaceDlg(it, notice) {
    if (typeof show !== 'function') return;
    const variant = this.variantOf(it);
    const maxSlots = this.slotCount(it);
    const mounted = this.getMounted(it);
    const catalog = this.catalogForVariant(variant);
    const escFn = typeof esc === 'function' ? esc : (s => String(s));
    const slotCards = Array.from({ length: maxSlots }, (_, slot) => {
      const entry = mounted.find(m => m.slot === slot);
      const obj = entry && this.CATALOG[entry.id];
      if (!obj) {
        return `<div class="store-entry"><div class="store-product" style="opacity:.75;cursor:default"><span class="store-icon">⬜</span><span class="store-copy"><strong>Ranura ${slot + 1} · Libre</strong><small>Elige un objeto del catálogo inferior para montarlo aquí.</small></span><span class="store-price">Libre</span></div></div>`;
      }
      return `<div class="store-entry"><button type="button" class="store-product on" data-surface-use="${slot}"><span class="store-icon">${obj.icon}</span><span class="store-copy"><strong>Ranura ${slot + 1} · ${escFn(obj.n)}</strong><small>${escFn(obj.desc)}</small></span><span class="store-price">Usar</span></button><div class="store-inline-detail"><div class="store-actions"><button type="button" data-surface-remove="${slot}"><strong>🗑️ Retirar de la mesa</strong><span>${entry.inventoryId?'A la mochila':entry.free?'Retirar':'+$'+Math.round(obj.price * 0.6)}</span></button></div></div></div>`;
    }).join('');

    const ownedCards=[...new Set(S.inv||[])].filter(id=>this.portable(id)).map(id=>
      `<button type="button" class="store-product" data-surface-inventory="${escFn(id)}" ${mounted.length>=maxSlots?'disabled':''}><strong>${escFn(ITEMS[id].n)}</strong><span>Colocar</span></button>`).join('');
    const fromBag=ownedCards?'<div class="id-section-title">De mi mochila</div><div class="store-list">'+ownedCards+'</div>':'';
    const catalogCards = catalog.map(obj => {
      const freeSlot = mounted.length < maxSlots;
      return `<div class="store-entry"><button type="button" class="store-product" data-surface-mount="${obj.id}" ${freeSlot ? '' : 'disabled'}><span class="store-icon">${obj.icon}</span><span class="store-copy"><strong>${escFn(obj.n)}</strong><small>${escFn(obj.desc)}${obj.powerW ? ` · ⚡${obj.powerW}W` : ''}</small></span><span class="store-price">$${obj.price}</span></button></div>`;
    }).join('');

    const html = `<div class="storefront"><div class="store-hero"><small>MESA MONTABLE · VARIANTE ${variant === 'negocio' ? 'NEGOCIO / MOSTRADOR' : 'HOGAR'}</small><strong>${escFn(it.n)}</strong><span>Coloca y opera objetos físicos 3D directamente encima de esta superficie.</span><div class="store-balances"><b>💵 Efectivo: $${typeof S !== 'undefined' ? (S.m || 0) : 0}</b><b>🧱 Ocupadas: ${mounted.length}/${maxSlots}</b><b>🏷️ ${variant === 'negocio' ? 'Uso Comercial' : 'Uso Doméstico'}</b></div></div>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}<div class="id-section-title">Encima de la superficie</div><div class="store-list">${slotCards}</div>${fromBag}<div class="id-section-title">Catálogo disponible (${variant === 'negocio' ? 'Negocio' : 'Hogar'})</div><div class="store-list">${catalogCards}</div></div>`;
    show({ n: `🧱 ${it.n}`, modal: 1, o: () => [] }, `Gestiona los objetos montados sobre ${it.n}.`, html);
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#dv [data-surface-use]').forEach(btn => btn.addEventListener('click', () => {
      if(this.getMounted(it).some(m=>m.slot===Number(btn.dataset.surfaceUse)&&m.id==='laptop_mesa'))return CERO_DESKTOP.open();
      const res = this.useMounted(it, Number(btn.dataset.surfaceUse));
      this.openSurfaceDlg(it, res.msg);
    }));
    document.querySelectorAll('#dv [data-surface-remove]').forEach(btn => btn.addEventListener('click', () => {
      const res = this.unmount(it, Number(btn.dataset.surfaceRemove));
      this.openSurfaceDlg(it, res.msg);
    }));
    document.querySelectorAll('#dv [data-surface-inventory]').forEach(btn => btn.addEventListener('click', () => {
      const result=this.placeInventory(it,btn.dataset.surfaceInventory);
      this.openSurfaceDlg(it,result.ok?result.msg:result.reason);
    }));
    document.querySelectorAll('#dv [data-surface-mount]').forEach(btn => btn.addEventListener('click', () => {
      const res = this.mount(it, btn.dataset.surfaceMount);
      this.openSurfaceDlg(it, res.ok ? res.msg : res.reason);
    }));
  },

  bindSurface(surface, variant, defaults, floorId) {
    if (!surface) return;
    if (floorId && !surface._floorId) surface._floorId = floorId;
    surface.surfaceVariant = variant === 'negocio' ? 'negocio' : 'hogar';
    const store = this.ensure();
    const sid = this.surfaceId(surface);
    if (!Array.isArray(store[sid]) && Array.isArray(defaults) && defaults.length) {
      defaults.slice(0, this.slotCount(surface)).forEach((itemId, idx) => {
        this.mount(surface, itemId, idx, { free: true, silent: true });
      });
    }
    if (!surface._surfaceBound) {
      surface._surfaceBound = 1;
      const prevO = surface.o;
      const isBiz = surface.surfaceVariant === 'negocio';
      surface.o = () => {
        const options = typeof prevO === 'function' ? prevO() : [];
        const base=Array.isArray(options)?options.slice():[];
        const count = this.getMounted(surface).length;
        if(this.getMounted(surface).some(m=>m.id==='laptop_mesa')||
           (!isBiz&&surface.k==='desk'&&typeof activeHomeLocationId==='function'&&activeHomeLocationId()&&(S.inv?.includes('laptop')||S.appliances?.laptop||surface._floorId==='apto_ciudad')))
          base.unshift(['💻 Abrir CeroBook',()=>{CERO_DESKTOP.open();return ''}]);
        const label = isBiz
          ? `🧱 Objetos sobre el mostrador (${count}/${this.slotCount(surface)})`
          : `🧱 Objetos sobre la mesa (${count}/${this.slotCount(surface)})`;
        return [...(Array.isArray(base) ? base : []), [label, () => { this.openSurfaceDlg(surface); return ''; }]];
      };
    }
  },

  seedDefaultCounters() {
    if (typeof B === 'undefined') return;
    const presets = {
      rosa: ['caja_registradora', 'balanza', 'libreta_cuentas'],
      nuevo: ['caja_registradora', 'vitrina_mesa', 'balanza'],
      banca: ['caja_registradora', 'libreta_cuentas', 'lampara_mesa'],
      cuarto: ['libreta_cuentas', 'telefono_fijo', 'lampara_mesa'],
      botica: ['caja_registradora', 'pos_terminal', 'telefono_fijo'],
      pawn: ['caja_registradora', 'balanza', 'lampara_mesa'],
      coop: ['pos_terminal', 'libreta_cuentas', 'lampara_mesa'],
      barber: ['caja_registradora', 'telefono_fijo', 'maceta_mesa'],
      panaderia: ['vitrina_mesa', 'caja_registradora', 'balanza'],
      torres_sur: ['pos_terminal', 'telefono_fijo', 'lampara_mesa'],
      cerotech: ['pos_terminal', 'datafono', 'lampara_mesa'],
      academia: ['pos_terminal', 'libreta_cuentas', 'lampara_mesa'],
      ayuntamiento: ['pos_terminal', 'telefono_fijo', 'lampara_mesa'],
      consorcio: ['pos_terminal', 'telefono_fijo', 'maceta_mesa'],
      banco: ['pos_terminal', 'telefono_fijo', 'lampara_mesa'],
      cafe: ['cafetera_pro', 'caja_registradora', 'vitrina_mesa'],
      comisaria: ['pos_terminal', 'telefono_fijo', 'lampara_mesa'],
      armeria: ['caja_registradora', 'libreta_cuentas', 'lampara_mesa'],
      clinica: ['pos_terminal', 'telefono_fijo', 'lampara_mesa'],
      comedor: ['caja_registradora', 'vitrina_mesa', 'cafetera_pro'],
      galeria: ['pos_terminal', 'vitrina_mesa', 'datafono'],
      cantina: ['caja_registradora', 'cafetera_pro', 'libreta_cuentas'],
      ferreteria: ['caja_registradora', 'balanza', 'libreta_cuentas'],
      dispensario: ['libreta_cuentas', 'telefono_fijo', 'lampara_mesa'],
      hotel: ['pos_terminal', 'telefono_fijo', 'maceta_mesa'],
      casino: ['pos_terminal', 'datafono', 'lampara_mesa'],
      oasis: ['caja_registradora', 'cafetera_pro', 'vitrina_mesa'],
      boutique: ['pos_terminal', 'vitrina_mesa', 'maceta_mesa'],
      heladeria: ['vitrina_mesa', 'caja_registradora', 'datafono'],
      drink_sur: ['caja_registradora', 'datafono', 'lampara_mesa'],
      club_vip: ['pos_terminal', 'datafono', 'lampara_mesa'],
      super_lomas: ['pos_terminal', 'balanza', 'datafono'],
      mercado_valle: ['caja_registradora', 'balanza', 'vitrina_mesa'],
      plaza_norte: ['pos_terminal', 'vitrina_mesa', 'datafono']
    };
    const fallbackPreset = ['caja_registradora', 'pos_terminal', 'lampara_mesa'];
    B.forEach(b => {
      if (!b || !b.int || !Array.isArray(b.int.st)) return;
      const counters = b.int.st.filter(s => s && (s.seller || s.k === 'mesa_negocio' || s.surfaceVariant === 'negocio' || b.int.category === 'comercial' || b.int.category === 'recreativa') && ['counter', 'desk', 'grille', 'mesa_negocio'].includes(s.k));
      counters.forEach((counter, idx) => {
        if (!counter.b) counter.b = b;
        const chosen = idx === 0 ? (presets[b.int.id] || fallbackPreset) : ['caja_registradora', 'maceta_mesa'];
        this.bindSurface(counter, 'negocio', chosen);
      });
    });
  },

  seedHomeTables() {
    if (typeof FLOORS === 'undefined') return;
    const addHomeTable = (floorId, cfg, defaults) => {
      const fl = FLOORS[floorId];
      if (!fl || !Array.isArray(fl.st)) return;
      if (fl.st.some(s => s && s.k === 'mesa_hogar')) return;
      const tbl = this.createTable('hogar', Object.assign({ _floorId: floorId }, cfg));
      fl.st.push(tbl);
      const store = this.ensure();
      const sid = this.surfaceId(tbl);
      if (!Array.isArray(store[sid]) && Array.isArray(defaults)) {
        defaults.forEach((itemId, idx) => this.mount(tbl, itemId, idx, { free: true, silent: true }));
      }
    };
    // Mesas montables dedicadas en viviendas principales
    addHomeTable('casa_barrio', { n: 'Mesa de Hogar · Encimera', x: 5.2, z: -1.3, w: 1.5, d: 0.75, h: 0.82 }, ['cafetera_hogar', 'plato_frutas']);
    addHomeTable('apto_ciudad', { n: 'Barra / Mesa VIP', x: 6.0, z: -1.3, w: 1.6, d: 0.78, h: 0.85 }, ['cafetera_hogar', 'lampara_mesa']);

    // Vincular escritorios y mesas existentes en todos los interiores residenciales y oficinas
    const floorSurfaceBindings = {
      cuarto_p2: [
        { match: s => s.k === 'desk', variant: 'hogar', defaults: ['lampara_mesa'] },
        { match: s => s.k === 'table', variant: 'hogar', defaults: ['lampara_mesa'] }
      ],
      casa_extra: [
        { match: s => s.k === 'desk', variant: 'hogar', defaults: ['laptop_mesa', 'lampara_mesa'] }
      ],
      casa_carmen: [
        { match: s => s.k === 'table', variant: 'hogar', defaults: ['cafetera_hogar', 'plato_frutas'] }
      ],
      rosa_back: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['libreta_cuentas', 'lampara_mesa'] }
      ],
      banco_boveda: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['pos_terminal', 'telefono_fijo'] }
      ],
      casino_oficina: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['pos_terminal', 'lampara_mesa'] }
      ],
      taller_back: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['libreta_cuentas', 'telefono_fijo'] }
      ],
      consorcio_p2: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['pos_terminal', 'telefono_fijo'] }
      ],
      comisaria_p2: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['telefono_fijo', 'lampara_mesa'] }
      ],
      clinica_p2: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['pos_terminal', 'lampara_mesa'] }
      ],
      ayuntamiento_p2: [
        { match: s => s.k === 'desk', variant: 'negocio', defaults: ['libreta_cuentas', 'telefono_fijo'] }
      ]
    };
    Object.entries(floorSurfaceBindings).forEach(([fid, rules]) => {
      const fl = FLOORS[fid];
      if (!fl || !Array.isArray(fl.st)) return;
      rules.forEach(rule => {
        const target = fl.st.find(s => s && rule.match(s));
        if (target) this.bindSurface(target, rule.variant, rule.defaults, fid);
      });
    });
  },

  MODEL_MAP: {
    caja_registradora: 'register',
    pos_terminal: 'card-terminal',
    balanza: 'scale',
    vitrina_mesa: 'refrigerated-case',
    cafetera_pro: 'espresso-machine',
    libreta_cuentas: 'ledger-book',
    telefono_fijo: 'desk-phone',
    datafono: 'card-reader',
    cafetera_hogar: 'coffeemaker',
    microondas_mesa: 'microwave',
    licuadora_mesa: 'blender',
    laptop_mesa: 'laptop',
    radio_mesa: 'caribbean-radio',
    plato_frutas: 'fruit-bowl',
    lampara_mesa: 'desk-lamp',
    maceta_mesa: 'plant',
    router_mesa: 'fiber-router',
    impresora_mesa: 'printer'
  },

  drawMounted(it, box3, quad, PJ, ctx, s, sh, tm, BLK) {
    if (!it || typeof box3 !== 'function') return;
    const has3dModel = typeof window !== 'undefined' && typeof window.ISLA_MODEL_RENDER === 'function';
    if (!has3dModel && (it.k === 'mesa_negocio' || it.k === 'mesa_hogar')) {
      const topC = it.k === 'mesa_negocio' ? '#e2e8f0' : '#f5e6cc';
      box3(it.x, it.z, it.w * 1.04, it.d * 1.04, it.h - 0.08, 0.08, topC, sh(topC, 1.08), sh(topC, 0.85));
    }
    const mounted = this.getMounted(it);
    if (!mounted.length) return;
    mounted.forEach(entry => {
      const obj = this.CATALOG[entry.id];
      if (!obj) return;
      const mx = it.x + this.slotOffsetX(it, entry.slot);
      const mz = it.z;
      const y0 = it.h;
      const mKey = this.MODEL_MAP[obj.id];
      const drawn3d = has3dModel && mKey && window.ISLA_MODEL_RENDER(
        `furniture:${mKey}`, { x: mx, y: y0, z: mz }, { x: obj.w, y: obj.h, z: obj.d }, { ax: 'z', dir: 1 }, obj.c
      );
      if (drawn3d) {
        if (obj.id === 'lampara_mesa' && entry.on && !BLK) {
          const glow = PJ(mx, y0 + obj.h * 0.72, mz);
          if (glow) {
            ctx.fillStyle = 'rgba(254,240,138,.36)';
            ctx.beginPath(); ctx.arc(glow[0], glow[1], Math.max(3, s * 0.22), 0, 7); ctx.fill();
          }
        }
        return;
      }
      box3(mx, mz, obj.w, obj.d, y0, obj.h, obj.c, sh(obj.c, 1.15), sh(obj.c, 0.78));
      const zf = mz + obj.d / 2 + 0.02;
      if (obj.id === 'caja_registradora' || obj.id === 'pos_terminal' || obj.id === 'laptop_mesa') {
        const scr = obj.accent;
        quad(PJ(mx - obj.w * 0.32, y0 + obj.h * 0.38, zf), PJ(mx + obj.w * 0.32, y0 + obj.h * 0.38, zf),
          PJ(mx + obj.w * 0.32, y0 + obj.h * 0.86, zf), PJ(mx - obj.w * 0.32, y0 + obj.h * 0.86, zf), BLK ? '#0f172a' : scr);
      } else if (obj.id === 'lampara_mesa') {
        const glow = PJ(mx, y0 + obj.h + 0.04, mz);
        if (glow && entry.on && !BLK) {
          ctx.fillStyle = 'rgba(254,240,138,.85)';
          ctx.beginPath(); ctx.arc(glow[0], glow[1], Math.max(2.5, s * 0.14), 0, 7); ctx.fill();
        }
      } else if (obj.id === 'maceta_mesa' || obj.id === 'plato_frutas') {
        const top = PJ(mx, y0 + obj.h + 0.03, mz);
        if (top) {
          ctx.fillStyle = obj.accent;
          ctx.beginPath(); ctx.arc(top[0], top[1], Math.max(2.5, s * 0.12), 0, 7); ctx.fill();
        }
      } else if (obj.id === 'vitrina_mesa' || obj.id === 'microondas_mesa') {
        quad(PJ(mx - obj.w * 0.36, y0 + obj.h * 0.2, zf), PJ(mx + obj.w * 0.36, y0 + obj.h * 0.2, zf),
          PJ(mx + obj.w * 0.36, y0 + obj.h * 0.82, zf), PJ(mx - obj.w * 0.36, y0 + obj.h * 0.82, zf), obj.accent);
      }
    });
  },

  consolidateFloorClutter() {
    // Migra equipos de sobremesa (POS, routers, caja registradora y PC de inventario) del suelo hacia mostradores/mesas cercanas
    const migrated = [];
    const removeFromWorld = (it) => {
      if (typeof ST !== 'undefined') {
        const stIdx = ST.indexOf(it);
        if (stIdx >= 0) ST.splice(stIdx, 1);
      }
      if (typeof MOBJ !== 'undefined') {
        const mIdx = MOBJ.indexOf(it);
        if (mIdx >= 0) MOBJ.splice(mIdx, 1);
      }
      if (typeof CO !== 'undefined') {
        for (let ci = CO.length - 1; ci >= 0; ci--) {
          if (CO[ci] === it._collisionRect || CO[ci].modelOwner === it) CO.splice(ci, 1);
        }
      }
    };
    const migrateList = (list, defaultVariant) => {
      if (!Array.isArray(list)) return;
      const surfaces = list.filter(s => s && !/caja registradora|pc de inventario/i.test(s.n || '') && (s.surfaceVariant || ['counter', 'desk', 'grille', 'mesa_negocio', 'mesa_hogar', 'table'].includes(s.k)));
      if (!surfaces.length) return;
      for (let i = list.length - 1; i >= 0; i--) {
        const it = list[i];
        if (!it) continue;
        const isPos = it.k === 'pos' || /pc de inventario/i.test(it.n || '');
        const isReg = it.k === 'register' || /^caja registradora$/i.test((it.n || '').trim());
        const isRouter = it.k === 'router';
        if (!isPos && !isReg && !isRouter) continue;
        const tabletopId = isReg ? 'caja_registradora' : isPos ? 'pos_terminal' : 'router_mesa';
        const target = surfaces.find(s => this.canMount(s, tabletopId).ok)
          || surfaces.find(s => this.getMounted(s).some(m => m.id === tabletopId))
          || surfaces[0];
        if (!target) continue;
        if (!this.getMounted(target).some(m => m.id === tabletopId)) {
          this.mount(target, tabletopId, undefined, { free: true, silent: true });
        }
        list.splice(i, 1);
        removeFromWorld(it);
        migrated.push({ from: it.n, to: target.n, item: tabletopId, scope: defaultVariant });
      }
    };
    if (typeof B !== 'undefined') {
      B.forEach(b => { if (b && b.int && Array.isArray(b.int.st)) migrateList(b.int.st, 'negocio'); });
    }
    if (typeof FLOORS !== 'undefined') {
      Object.values(FLOORS).forEach(fl => { if (fl && Array.isArray(fl.st)) migrateList(fl.st, 'hogar'); });
    }
    return migrated;
  },

  init() {
    this.ensure();
    this.seedDefaultCounters();
    this.seedHomeTables();
    this.consolidateFloorClutter();
    if(typeof B!=='undefined')for(const b of B)for(const it of b.int?.st||[])this.ensureSurface(it,b.int.id);
    if(typeof FLOORS!=='undefined')for(const fl of Object.values(FLOORS))for(const it of fl.st||[])this.ensureSurface(it,fl.id);
  }
};

if (typeof window !== 'undefined' && typeof B !== 'undefined') {
  try { SURFACE_SYS.init(); } catch (e) {}
}
