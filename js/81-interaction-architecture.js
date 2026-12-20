// ISLA CERO — 81: Arquitectura Común de Acciones, Transacciones Atómicas y Feedback Universal
// Capa compartida de metadatos explícitos, validación previa, protección anti-doble clic
// y feedback visual/sonoro/narrativo sin depender de regex sobre el texto del botón.
(function(global){
  'use strict';

  const FAILURE_PATTERNS = [
    /^❌/u,
    /^⚠️/u,
    /^🔒/u,
    /^🚫/u,
    /^No te alcanza\b/i,
    /^No tienes\b/i,
    /^No hay\b/i,
    /^Sin espacio\b/i,
    /^Sin saldo\b/i,
    /^Sin energ[ií]a\b/i,
    /^Sin electricidad\b/i,
    /^Sin agua\b/i,
    /^Sin gas\b/i,
    /^Sin \$/i,
    /^Receta inv[aá]lida\b/i,
    /^(?:Nevera|Congelador|Despensa|Mochila|Maletero|Guantera)\s+llen[ao]\b/i,
    /^(?:Art[ií]culo|Bebida|Negocio|Parada|Objeto|Transporte)\s+(?:no disponible|inv[aá]lid[oa])\b/i,
    /^Demasiado peso\b/i,
    /^(?:Te\s+)?faltan?\b/i,
    /^A[uú]n no conoces\b/i,
    /^No puedes\b/i,
    /^No se puede\b/i,
    /^No se encontr[oó]\b/i,
    /^No queda\b/i,
    /^No llevas\b/i,
    /^No lo aceptan\b/i,
    /^No est[aá] en tu\b/i,
    /^Necesitas\b/i,
    /^Est[aá]s (?:demasiado |muy )?cansad[oa]\b/i,
    /^Est[aá]s agotad[oa]\b/i,
    /^Ya (?:est[aá]|tienes|jugaste|trabajas|ayudaste|te salud[oó]|vaciaste|decidiste|revisaste)\b/i,
    /^Acceso restringido\b/i,
    /^(?:Este personaje|El NPC) no est[aá]\b/i,
    /^Debes estar f[ií]sicamente\b/i,
    /^Acude f[ií]sicamente\b/i,
    /\bse qued[oó] sin mercanc[ií]a\b/i,
    /\bagot[oó] el agua potable\b/i,
    /\bVENCIDO\b/,
    /\bfuera de servicio\b/i,
    /^El tanque ya est[aá] lleno\b/i,
    /^El aceite est[aá] lleno\b/i,
    /^Los emisores ya est[aá]n calibrados\b/i,
    /^Ese alimento ya no est[aá]\b/i,
    /^Ya no llevas ese alimento\b/i,
    /^El mostrador qued[oó] sin quien atienda\b/i
  ];

  const _inflight = new Set();
  const _scrollMemory = new Map();

  function roundMoney(v){
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }

  function isFailureMessage(text){
    const clean = String(text || '').trim();
    if(!clean) return false;
    return FAILURE_PATTERNS.some(rx => rx.test(clean));
  }

  function captureSnapshot(state, biz){
    const s = state || (typeof S !== 'undefined' ? S : null);
    if(!s) return null;
    return {
      m: Number(s.m) || 0,
      bank: Number(s.bank) || 0,
      h: Number(s.h) || 0,
      thirst: Number(s.thirst) || 0,
      e: Number(s.e) || 0,
      hp: Number(s.hp) || 0,
      y: Number(s.y) || 0,
      invLen: Array.isArray(s.inv) ? s.inv.length : 0,
      bizCash: biz ? Number(biz.cash) || 0 : null,
      bizDisplayed: biz ? Number(biz.invDisplayed) || 0 : null,
      bizStored: biz ? Number(biz.invStored) || 0 : null
    };
  }

  function diffSnapshot(before, state, biz){
    if(!before) return {};
    const after = captureSnapshot(state, biz);
    if(!after) return {};
    const changes = {};
    const dm = roundMoney(after.m - before.m);
    if(dm) changes.money = dm;
    const db = roundMoney(after.bank - before.bank);
    if(db) changes.bank = db;
    const dh = Math.round(after.h - before.h);
    if(dh) changes.hunger = dh;
    const dt = Math.round(after.thirst - before.thirst);
    if(dt) changes.thirst = dt;
    const de = Math.round(after.e - before.e);
    if(de) changes.energy = de;
    const dhp = Math.round(after.hp - before.hp);
    if(dhp) changes.health = dhp;
    const dy = Math.round(after.y - before.y);
    if(dy) changes.hygiene = dy;
    const dinv = after.invLen - before.invLen;
    if(dinv) changes.invDelta = dinv;
    return changes;
  }

  function createAction(def){
    const d = def || {};
    return {
      id: d.id || 'action_' + Math.random().toString(36).slice(2, 8),
      label: d.label || '',
      entity: d.entity || null,
      type: d.type || 'contextual',
      tier: d.tier || 2,
      requirements: d.requirements || null,
      cost: d.cost || null,
      available: d.available !== undefined ? d.available : true,
      animation: d.animation || null,
      sound: d.sound || null,
      npcReaction: d.npcReaction || null,
      navBehavior: d.navBehavior || 'close',
      run: typeof d.run === 'function' ? d.run : () => ({ ok: true, status: 'success', message: '' })
    };
  }

  function validateRequirements(action, state){
    const s = state || (typeof S !== 'undefined' ? S : null);
    if(typeof action.available === 'function'){
      const av = action.available(s);
      if(av === false) return { ok: false, reason: 'Acción no disponible en este momento.' };
      if(av && typeof av === 'object' && av.ok === false){
        return { ok: false, reason: av.reason || 'Acción no disponible en este momento.' };
      }
    } else if(action.available === false){
      return { ok: false, reason: 'Acción no disponible en este momento.' };
    }
    const req = action.requirements;
    if(!req || !s) return { ok: true };
    if(Number.isFinite(req.money) && (Number(s.m) || 0) < req.money){
      return { ok: false, reason: `No te alcanza ($${roundMoney(req.money)}).` };
    }
    if(Number.isFinite(req.energy) && (Number(s.e) || 0) < req.energy){
      return { ok: false, reason: `Sin energía suficiente (requiere ${req.energy}%).` };
    }
    if(req.invSpace && Array.isArray(s.inv) && typeof invCap === 'function' && s.inv.length + (Number(req.invSpace) || 1) > invCap()){
      return { ok: false, reason: `Sin espacio en bolsillos/mochila (${s.inv.length}/${invCap()}).` };
    }
    if(req.power && typeof hasPower === 'function' && !hasPower(req.power === true ? undefined : req.power)){
      return { ok: false, reason: 'Sin electricidad para realizar esta acción.' };
    }
    if(req.water && typeof hasWater === 'function' && !hasWater(req.water === true ? undefined : req.water, false)){
      return { ok: false, reason: 'Sin presión de agua disponible.' };
    }
    if(Array.isArray(req.items) && req.items.length && Array.isArray(s.inv)){
      const counts = {};
      req.items.forEach(id => { counts[id] = (counts[id] || 0) + 1; });
      const missing = Object.entries(counts)
        .filter(([id, qty]) => s.inv.filter(x => x === id).length < qty)
        .map(([id]) => (typeof ITEMS !== 'undefined' && ITEMS[id] ? ITEMS[id].n : id));
      if(missing.length){
        return { ok: false, reason: `Te faltan: ${missing.join(', ')}.` };
      }
    }
    return { ok: true };
  }

  function normalizeResult(raw, meta){
    const m = meta || {};
    if(raw && typeof raw === 'object' && ('ok' in raw || 'status' in raw)){
      const ok = 'ok' in raw ? !!raw.ok : raw.status === 'success' || raw.status === 'partial';
      const status = raw.status || (ok ? 'success' : 'failed');
      const message = String(raw.message !== undefined ? raw.message : (raw.msg !== undefined ? raw.msg : ''));
      return {
        ok,
        status,
        message,
        reason: ok ? '' : (raw.reason || message || 'No se pudo completar la acción.'),
        changes: raw.changes || {},
        animation: ok ? (raw.animation !== undefined ? raw.animation : m.animation || null) : null,
        sound: raw.sound !== undefined ? raw.sound : (ok ? (m.sound || null) : 'ui_error'),
        npcReaction: ok ? (raw.npcReaction || m.npcReaction || null) : null,
        navBehavior: raw.navBehavior || m.navBehavior || (ok ? 'close' : 'stay')
      };
    }
    const text = (raw === undefined || raw === null || raw === 'undefined') ? '' : String(raw);
    const failed = isFailureMessage(text);
    return {
      ok: !failed,
      status: failed ? 'failed' : 'success',
      message: text,
      reason: failed ? text : '',
      changes: {},
      animation: !failed ? (m.animation || null) : null,
      sound: !failed ? (m.sound || null) : 'ui_error',
      npcReaction: !failed ? (m.npcReaction || null) : null,
      navBehavior: m.navBehavior || (!failed ? 'close' : 'stay')
    };
  }

  function playFeedbackSound(soundKey){
    if(!soundKey || typeof AUDIO === 'undefined' || typeof AUDIO.play !== 'function') return;
    try {
      AUDIO.play(soundKey);
    } catch(_e){}
  }

  function emitFeedback(result, target){
    if(!result) return;
    if(!result.ok){
      playFeedbackSound(result.sound || 'ui_error');
      return;
    }
    if(result.animation && typeof anm === 'function' && typeof pl !== 'undefined'){
      if(result.animation.player){
        anm(pl, result.animation.player, result.animation.duration || 2.0);
      }
      if(result.animation.actor && target){
        const actor = (typeof findDialogActor === 'function') ? findDialogActor(target) : target;
        if(actor) anm(actor, result.animation.actor, result.animation.actorDuration || result.animation.duration || 2.4);
      }
    }
    if(result.sound) playFeedbackSound(result.sound);
    if(result.npcReaction && result.npcReaction.bubble && target && typeof shout === 'function'){
      const actor = (typeof findDialogActor === 'function') ? findDialogActor(target) : target;
      if(actor) shout(actor, result.npcReaction.bubble, 4.4, true);
    }
  }

  function formatChangesBadge(changes){
    if(!changes || typeof changes !== 'object') return '';
    const parts = [];
    if(changes.money) parts.push(`${changes.money > 0 ? '+' : '-'}$${Math.abs(changes.money)}`);
    if(changes.bank) parts.push(`🏦 ${changes.bank > 0 ? '+' : '-'}$${Math.abs(changes.bank)}`);
    if(changes.hunger) parts.push(`${changes.hunger > 0 ? '+' : ''}${changes.hunger} hambre`);
    if(changes.thirst) parts.push(`${changes.thirst > 0 ? '+' : ''}${changes.thirst} sed`);
    if(changes.energy) parts.push(`${changes.energy > 0 ? '+' : ''}${changes.energy} energía`);
    if(changes.health) parts.push(`${changes.health > 0 ? '+' : ''}${changes.health} salud`);
    if(changes.hygiene) parts.push(`${changes.hygiene > 0 ? '+' : ''}${changes.hygiene} higiene`);
    return parts.join(' · ');
  }

  function execute(actionOrFn, ctx){
    const action = typeof actionOrFn === 'function'
      ? createAction({ ...(ctx || {}), run: actionOrFn })
      : createAction(actionOrFn);
    const lockKey = (ctx && ctx.lockKey) || action.id || 'global';
    if(_inflight.has(lockKey)){
      return { ok: false, status: 'running', message: '', reason: 'Acción en curso.', changes: {}, animation: null, sound: null, npcReaction: null, navBehavior: 'stay' };
    }
    const check = validateRequirements(action, ctx && ctx.state);
    if(!check.ok){
      const failRes = {
        ok: false,
        status: 'failed',
        message: check.reason,
        reason: check.reason,
        changes: {},
        animation: null,
        sound: 'ui_error',
        npcReaction: null,
        navBehavior: 'stay'
      };
      emitFeedback(failRes, (ctx && ctx.target) || action.entity);
      return failRes;
    }
    const before = captureSnapshot(ctx && ctx.state, ctx && ctx.biz);
    _inflight.add(lockKey);
    let raw;
    try {
      raw = action.run(ctx || {});
    } finally {
      _inflight.delete(lockKey);
    }
    const res = normalizeResult(raw, action);
    if(!res.changes || !Object.keys(res.changes).length){
      res.changes = diffSnapshot(before, ctx && ctx.state, ctx && ctx.biz);
    }
    emitFeedback(res, (ctx && ctx.target) || action.entity);
    return res;
  }

  // Preservación de scroll en menús que se reconstruyen
  function captureViewScroll(key){
    if(typeof document === 'undefined' || !key) return;
    const dbody = document.getElementById('dbody');
    const opts = document.getElementById('do');
    const list = document.querySelector('#dv .store-list');
    _scrollMemory.set(String(key), {
      dbody: dbody ? dbody.scrollTop : 0,
      opts: opts ? opts.scrollTop : 0,
      list: list ? list.scrollTop : 0
    });
  }

  function restoreViewScroll(key){
    if(typeof document === 'undefined' || !key) return;
    const saved = _scrollMemory.get(String(key));
    if(!saved) return;
    const apply = () => {
      const dbody = document.getElementById('dbody');
      const opts = document.getElementById('do');
      const list = document.querySelector('#dv .store-list');
      if(dbody && saved.dbody > 0) dbody.scrollTop = saved.dbody;
      if(opts && saved.opts > 0) opts.scrollTop = saved.opts;
      if(list && saved.list > 0) list.scrollTop = saved.list;
    };
    apply();
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(apply);
  }

  function clearViewScroll(key){
    if(key) _scrollMemory.delete(String(key));
    else _scrollMemory.clear();
  }

  // Decidir si el menú radial debe permanecer abierto tras una acción
  function shouldKeepRadialOpen(o, label, result){
    if(result && typeof result === 'object' && result.navBehavior){
      if(result.navBehavior === 'stay' || result.navBehavior === 'refresh') return true;
      if(result.navBehavior === 'close') return false;
    }
    const txt = typeof result === 'string' ? result : (result && result.message) || '';
    if(isFailureMessage(txt)) return true;
    const lb = String(label || '');
    // En conversaciones con NPC o acciones repetibles de objetos, mantener abierto hasta que el jugador cierre
    if(o && (o.deepConversation || o.L || o.pts || o.hx !== undefined || o.actor)){
      if(/^(👋|🚪|cerrar|despedir|salir|pelear|asaltar|huir)/i.test(lb)) return false;
      return true;
    }
    if(/inspeccionar|revisar|encender|apagar|beber|comer|guardar|sacar|retirar|limpiar|usar|hablar|saludar|preguntar|escuchar|regalar|dar \$|ayudar/i.test(lb)){
      return true;
    }
    return false;
  }

  const API = {
    FAILURE_PATTERNS,
    isFailureMessage,
    createAction,
    validateRequirements,
    normalizeResult,
    execute,
    emitFeedback,
    formatChangesBadge,
    captureSnapshot,
    diffSnapshot,
    captureViewScroll,
    restoreViewScroll,
    clearViewScroll,
    shouldKeepRadialOpen
  };

  global.INTERACTION_ARCH = API;
})(typeof window !== 'undefined' ? window : globalThis);
