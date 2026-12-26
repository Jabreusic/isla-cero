// ISLA CERO — 82: HUD_MANAGER — Gestor central de contexto, zonas, prioridades y controles del HUD.
// Coordina la visibilidad según la actividad del jugador (exploración, conducción, combate,
// trabajo, conversación, interior, compras) y evita solapamientos en la franja superior.

var HUD_MANAGER = (() => {
  const CONTEXTS = Object.freeze([
    'exploration',
    'driving',
    'combat',
    'work',
    'conversation',
    'interior',
    'shopping'
  ]);

  // Mapa de controles visibles por contexto (fuente de verdad única)
  const CONTEXT_CONTROLS = Object.freeze({
    exploration: Object.freeze({
      movement: true,
      run: true,
      interact: true,
      phone: true,
      backpack: true,
      person: true,
      driving: false,
      combat: false,
      work: false,
      minimap: true,
      cameraStick: true
    }),
    interior: Object.freeze({
      movement: true,
      run: true,
      interact: true,
      phone: true,
      backpack: true,
      person: true,
      driving: false,
      combat: false,
      work: false,
      minimap: true,
      cameraStick: true
    }),
    driving: Object.freeze({
      movement: false,
      run: false,
      interact: true,
      phone: true,
      backpack: false,
      person: false,
      driving: true,
      combat: false,
      work: false,
      minimap: true,
      cameraStick: false
    }),
    combat: Object.freeze({
      movement: true,
      run: false,
      interact: false,
      phone: false,
      backpack: false,
      person: false,
      driving: false,
      combat: true,
      work: false,
      minimap: false,
      cameraStick: true
    }),
    work: Object.freeze({
      movement: true,
      run: false,
      interact: true,
      phone: true,
      backpack: false,
      person: false,
      driving: false,
      combat: false,
      work: true,
      minimap: false,
      cameraStick: true
    }),
    conversation: Object.freeze({
      movement: false,
      run: false,
      interact: false,
      phone: false,
      backpack: false,
      person: false,
      driving: false,
      combat: false,
      work: false,
      minimap: false,
      cameraStick: false
    }),
    shopping: Object.freeze({
      movement: false,
      run: false,
      interact: false,
      phone: false,
      backpack: false,
      person: false,
      driving: false,
      combat: false,
      work: false,
      minimap: false,
      cameraStick: false
    })
  });

  // Iconos semánticos para el botón contextual principal
  const ACTION_ICON_RULES = [
    [/hablar|conversar|saludar|preguntar|chismear/i, '💬'],
    [/comprar|tienda|colmado|vender|pagar|negocio|menú|pedir/i, '🛒'],
    [/entrar|puerta|abrir|subir|bajar|salir|escalera/i, '🚪'],
    [/recoger|tomar|agarrar|coger|levantar/i, '✋'],
    [/reparar|arreglar|mecánic|herramienta|instalar/i, '🔧'],
    [/conducir|manejar|montar|subir al|vehículo|moto|carro|bici/i, '🚗'],
    [/trabajar|turno|chamba|repartir|limpiar|cocinar/i, '💼'],
    [/dormir|descansar|cama|sentarse|sofá|silla/i, '🛋️'],
    [/duchar|bañar|lavar|baño|inodoro/i, '🚿'],
    [/nevera|armario|guardar|inventario|mochila/i, '📦'],
    [/intervenir|ayudar|rescatar/i, '🤝'],
    [/usar|encender|apagar|ver|leer|revisar/i, '⚡']
  ];

  let _state = {
    context: 'exploration',
    layout: 'desktop',
    input: 'pc',
    topBanner: 'none',
    controls: CONTEXT_CONTROLS.exploration,
    lastSyncMs: 0
  };

  function formatActionVerb(rawLabel) {
    const clean = String(rawLabel || 'Interactuar').replace(/\s+/g, ' ').trim();
    const label = clean || 'Interactuar';
    // Si ya comienza con emoji o símbolo no alfanumérico, respetarlo
    if (/^[^\p{L}\p{N}]/u.test(label)) {
      const parts = label.split(/\s+/);
      if (parts.length > 1 && parts[0].length <= 3) {
        return { icon: parts[0], text: parts.slice(1).join(' ') };
      }
    }
    let icon = '⚡';
    for (let i = 0; i < ACTION_ICON_RULES.length; i++) {
      if (ACTION_ICON_RULES[i][0].test(label)) {
        icon = ACTION_ICON_RULES[i][1];
        break;
      }
    }
    return { icon, text: label };
  }

  function detectContext(snap) {
    const s = snap || readLiveSnapshot();
    if (s.inConversation) return 'conversation';
    if (s.inShopping) return 'shopping';
    if (s.inCombat) return 'combat';
    if (s.isDriving) return 'driving';
    if (s.isWorking) return 'work';
    if (s.inInterior) return 'interior';
    return 'exploration';
  }

  function getVisibleControls(context) {
    return CONTEXT_CONTROLS[context] || CONTEXT_CONTROLS.exploration;
  }

  // Resuelve la pila de banners superiores centrales sin solapamientos
  // Prioridad: 1. Alerta crítica/aviso  2. Turno de trabajo  3. GPS
  function resolveTopBannerStack(flags) {
    const hasAlert = !!(flags && flags.alert);
    const hasWork = !!(flags && flags.work);
    const hasGps = !!(flags && flags.gps);
    const compact = !!(flags && flags.compact);

    const active = [];
    if (hasAlert) active.push('alert');
    if (hasWork) active.push('work');
    if (hasGps) active.push('gps');

    const primary = active[0] || 'none';

    // En pantalla móvil horizontal compacta, solo mostramos los 2 elementos de mayor prioridad
    // y el secundario se desplaza debajo del primario; en escritorio/vertical se apilan ordenadamente.
    const slots = {
      alert: { visible: hasAlert, slot: hasAlert ? 0 : -1 },
      work: {
        visible: hasWork,
        slot: !hasWork ? -1 : (hasAlert ? 1 : 0)
      },
      gps: {
        visible: hasGps && !(compact && hasAlert && hasWork),
        slot: !hasGps ? -1 : ((hasAlert ? 1 : 0) + (hasWork ? 1 : 0))
      }
    };

    return { primary, active, slots };
  }

  function readLiveSnapshot() {
    const hasDoc = typeof document !== 'undefined' && !!document.body;
    const body = hasDoc ? document.body : null;
    const dlg = hasDoc ? document.getElementById('dlg') : null;
    const pie = hasDoc ? document.getElementById('pie') : null;
    const workEl = hasDoc ? document.getElementById('workShiftHud') : null;
    const cqcEl = hasDoc ? document.getElementById('cqcBar') : null;

    const dlgOpen = !!(dlg && !dlg.hidden);
    const pieMode = pie && !pie.hidden ? (pie.dataset.mode || '') : '';

    const inConversation = !!(
      (body && (body.classList.contains('deep-conversation') || body.classList.contains('cinematic-active'))) ||
      (typeof CINEMATICS !== 'undefined' && typeof CINEMATICS.isActive === 'function' && CINEMATICS.isActive()) ||
      pieMode === 'talk' ||
      pieMode === 'deep' ||
      (typeof cur !== 'undefined' && cur && cur.liveDock && dlgOpen)
    );

    const inShopping = !!(
      dlgOpen &&
      dlg &&
      (dlg.querySelector('.storefront') ||
        (typeof cur !== 'undefined' && cur && (cur.storefront || cur.shop)))
    );

    const inCombat = !!(
      (body && body.classList.contains('street-fight-active')) ||
      (typeof STREET_FIGHT_ENGINE !== 'undefined' &&
        typeof STREET_FIGHT_ENGINE.isActive === 'function' &&
        STREET_FIGHT_ENGINE.isActive()) ||
      (typeof COMBAT !== 'undefined' &&
        COMBAT &&
        COMBAT.live &&
        (COMBAT.live.active || COMBAT.live.aiming)) ||
      (typeof CQC !== 'undefined' && CQC && CQC.active)
    );

    const isDriving = !!(
      (typeof riding !== 'undefined' && !!riding) ||
      (body && body.classList.contains('riding'))
    );

    const isWorking = !!(
      (workEl && !workEl.hidden) ||
      (typeof WORK_SHIFT !== 'undefined' &&
        WORK_SHIFT &&
        typeof WORK_SHIFT.isActive === 'function' &&
        WORK_SHIFT.isActive())
    );

    const inInterior = !!(
      (typeof inBld !== 'undefined' && !!inBld) ||
      (typeof upFloor !== 'undefined' && !!upFloor)
    );

    return {
      inConversation,
      inShopping,
      inCombat,
      isDriving,
      isWorking,
      inInterior
    };
  }

  function detectLayoutMode() {
    if (typeof window === 'undefined') return 'desktop';
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (w > h && h <= 540) return 'landscape';
    if (coarse || w <= 760) return 'portrait';
    return 'desktop';
  }

  function detectInputMode() {
    if (typeof document === 'undefined' || !document.body) return 'pc';
    if (document.body.classList.contains('gamepad-mode')) return 'gamepad';
    if (document.body.classList.contains('pc-mode')) return 'pc';
    const coarse = typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    return coarse ? 'touch' : 'pc';
  }

  function applyTopStack(layout) {
    if (typeof document === 'undefined') return 'none';
    const alertEl = document.getElementById('alertBanner');
    const workEl = document.getElementById('workShiftHud');
    const gpsEl = document.getElementById('gpsHud');

    const flags = {
      alert: !!(alertEl && !alertEl.hidden && alertEl.textContent.trim()),
      work: !!(workEl && !workEl.hidden),
      gps: !!(gpsEl && !gpsEl.hidden),
      compact: layout === 'landscape'
    };

    const stack = resolveTopBannerStack(flags);
    const body = document.body;
    if (body) body.dataset.hudBanner = stack.primary;

    // Medir alturas reales para calcular desplazamientos limpios sin solapamiento
    const baseTop = layout === 'landscape' ? 38 : 50;
    const gap = layout === 'landscape' ? 5 : 8;
    let cursorY = baseTop;

    const place = (el, slotInfo) => {
      if (!el) return;
      if (!slotInfo.visible) {
        el.classList.toggle('hud-stack-suppressed', !el.hidden && slotInfo.slot >= 0);
        return;
      }
      el.classList.remove('hud-stack-suppressed');
      el.style.setProperty('--hud-stack-top', `${cursorY}px`);
      const h = el.offsetHeight || (el === workEl ? 58 : 30);
      cursorY += h + gap;
    };

    place(alertEl, stack.slots.alert);
    place(workEl, stack.slots.work);
    place(gpsEl, stack.slots.gps);

    return stack.primary;
  }

  function syncContextualButtonVisuals() {
    if (typeof document === 'undefined') return;
    const primary = document.getElementById('contextualPrimary');
    if (primary && !primary.hidden) {
      const raw = primary.dataset.rawLabel || primary.textContent || 'Interactuar';
      if (primary.dataset.formattedFor !== raw) {
        const { icon, text } = formatActionVerb(raw);
        primary.dataset.rawLabel = raw;
        primary.dataset.formattedFor = raw;
        primary.dataset.actionIcon = icon;
        primary.textContent = text;
      }
    }
  }

  function sync() {
    if (typeof document === 'undefined' || !document.body) return _state;
    const body = document.body;
    const context = detectContext();
    const layout = detectLayoutMode();
    const input = detectInputMode();
    const controls = getVisibleControls(context);

    if (body.dataset.hudContext !== context) {
      for (let i = 0; i < CONTEXTS.length; i++) {
        body.classList.toggle('hud-ctx-' + CONTEXTS[i], CONTEXTS[i] === context);
      }
      body.dataset.hudContext = context;
    }
    if (body.dataset.hudLayout !== layout) body.dataset.hudLayout = layout;
    if (body.dataset.hudInput !== input) body.dataset.hudInput = input;

    const topBanner = applyTopStack(layout);
    syncContextualButtonVisuals();

    _state = {
      context,
      layout,
      input,
      topBanner,
      controls,
      lastSyncMs: Date.now()
    };
    if (typeof HUD_MINIMAP !== 'undefined' && typeof HUD_MINIMAP.draw === 'function') {
      HUD_MINIMAP.draw();
    }
    return _state;
  }

  function getState() {
    return _state;
  }

  // Sincronización automática ligera en eventos de resize/orientationchange
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('resize', () => {
      try { sync(); } catch (_) {}
    }, { passive: true });
    window.addEventListener('orientationchange', () => {
      setTimeout(() => { try { sync(); } catch (_) {} }, 120);
    }, { passive: true });
  }

  return {
    CONTEXTS,
    CONTEXT_CONTROLS,
    formatActionVerb,
    detectContext,
    getVisibleControls,
    resolveTopBannerStack,
    sync,
    getState
  };
})();

if (typeof window !== 'undefined') {
  window.HUD_MANAGER = HUD_MANAGER;
}
