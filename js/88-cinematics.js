// ISLA CERO — 88: Motor de Cinemáticas Híbridas, Historia y Decisiones (CINEMATICS)
// Combina cámara en vivo sobre el mundo (3D Three.js + 2D Mode-7), retratos expresivos,
// tarjetas de decisión con consecuencias visibles, memoria NPC ("recordará esto") y
// temporizador opcional en momentos de alta tensión.

var CINEMATICS = (() => {
  const MAX_HISTORY = 30;
  const MAX_MEMORIES = 24;

  // Perfiles visuales para retratos expresivos SVG (coherentes con el canon de Isla Cero)
  const PORTRAIT_PROFILES = {
    'Jugador': { skin: '#d8a47f', hair: '#1e293b', shirt: '#0284c7', accent: '#38bdf8', role: 'Protagonista', accessory: 'none' },
    'Narrador': { skin: null, hair: null, shirt: null, accent: '#94a3b8', role: 'República de Cero · 2041' },
    'Vecina Carmen': { skin: '#c6865c', hair: '#475569', shirt: '#d97706', accent: '#fbbf24', role: 'Representante de Barrio Sur', accessory: 'earrings' },
    'Doña Rosa': { skin: '#b97a56', hair: '#cbd5e1', shirt: '#059669', accent: '#34d399', role: 'Dueña del Colmado', accessory: 'bun' },
    'Chino, mecánico': { skin: '#d49a6a', hair: '#0f172a', shirt: '#334155', accent: '#f97316', role: 'Mecánico · Barrio Sur', accessory: 'cap' },
    'Mikey': { skin: '#8d5524', hair: '#0f172a', shirt: '#991b1b', accent: '#f87171', role: 'Poder informal · Barrio Sur', accessory: 'shades' },
    'Sofía, periodista': { skin: '#e0ac89', hair: '#3b1d14', shirt: '#4f46e5', accent: '#818cf8', role: 'Periodista clandestina', accessory: 'glasses' },
    'Lic. Vargas': { skin: '#deb08e', hair: '#64748b', shirt: '#0f172a', accent: '#38bdf8', role: 'Consorcio Cero · Legal', accessory: 'tie' },
    'Secretaria Magaly': { skin: '#c88c64', hair: '#1e1b4b', shirt: '#7c3aed', accent: '#c084fc', role: 'Ayuntamiento de Isla Cero', accessory: 'glasses' },
    'Sargento Ortiz': { skin: '#a86f4c', hair: '#1e293b', shirt: '#1d4ed8', accent: '#60a5fa', role: 'Policía Metropolitana', accessory: 'cap' },
    'Mateo, sindicalista': { skin: '#9a613c', hair: '#1e293b', shirt: '#b45309', accent: '#fb923c', role: 'Sindicato · El Puerto', accessory: 'cap' },
    'Camila, hotel': { skin: '#d89b72', hair: '#451a03', shirt: '#0891b2', accent: '#22d3ee', role: 'Costa Dorada · Hotel', accessory: 'earrings' },
    'Doña Lourdes, casera': { skin: '#b57b56', hair: '#94a3b8', shirt: '#be185d', accent: '#f472b6', role: 'Casa de cuartos', accessory: 'bun' },
    'El Capitán': { skin: '#8c5633', hair: '#cbd5e1', shirt: '#1e3a8a', accent: '#38bdf8', role: 'Muelle · Zona Industrial', accessory: 'cap' },
    'Ing. Valdés': { skin: '#c9936d', hair: '#475569', shirt: '#0f766e', accent: '#2dd4bf', role: 'Planta Cero-Agua y Luz', accessory: 'glasses' },
    'Doña Milagros': { skin: '#a86f4c', hair: '#e2e8f0', shirt: '#15803d', accent: '#4ade80', role: 'Botica comunitaria', accessory: 'bun' },
    'Doña Elsa, cajera': { skin: '#c78c65', hair: '#334155', shirt: '#0369a1', accent: '#38bdf8', role: 'Cooperativa Popular del Sur', accessory: 'glasses' }
  };

  const TONE_META = {
    barrio: { label: '⚖️ Barrio', color: '#34d399' },
    corp: { label: '💼 Consorcio', color: '#38bdf8' },
    calle: { label: '🕶️ Calle', color: '#f87171' },
    mediador: { label: '🤝 Mediador', color: '#fbbf24' },
    prensa: { label: '📰 Prensa', color: '#818cf8' },
    tecnico: { label: '🔧 Técnico', color: '#2dd4bf' },
    libre: { label: '🔥 Libre', color: '#fb923c' },
    neutral: { label: '🧭 Neutral', color: '#cbd5e1' }
  };

  const MOOD_ICONS = {
    neutral: '',
    warm: '🙂',
    serious: '😐',
    tense: '😠',
    smirk: '😏',
    worried: '😟',
    shocked: '😮'
  };

  let _active = null;
  let _queue = [];
  let _dom = null;
  let _typeTimer = null;
  let _decisionTimer = null;
  let _decisionStart = 0;
  let _decisionDuration = 0;
  let _keyHandler = null;
  let _memoryTimers = [];

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureState() {
    if (typeof S === 'undefined') {
      return { seen: {}, memories: [], history: [], timerEnabled: true, voiceEnabled: false };
    }
    const camp = typeof MD !== 'undefined' && typeof MD.ensure === 'function'
      ? MD.ensure()
      : (S.camp = S.camp || { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] });
    if (!camp.cinematics || typeof camp.cinematics !== 'object') {
      camp.cinematics = { seen: {}, memories: [], history: [], timerEnabled: true, voiceEnabled: false };
    }
    const cs = camp.cinematics;
    if (!cs.seen || typeof cs.seen !== 'object') cs.seen = {};
    if (!Array.isArray(cs.memories)) cs.memories = [];
    if (!Array.isArray(cs.history)) cs.history = [];
    if (typeof cs.timerEnabled !== 'boolean') cs.timerEnabled = true;
    if (typeof cs.voiceEnabled !== 'boolean') cs.voiceEnabled = false;
    return cs;
  }

  // Perfil de voz (Web Speech API) por personaje para diálogos hablados opcionales
  const VOICE_TUNING = {
    'Vecina Carmen': { pitch: 1.08, rate: 1.0 },
    'Doña Rosa': { pitch: 1.04, rate: 0.96 },
    'Chino, mecánico': { pitch: 0.92, rate: 1.04 },
    'Mikey': { pitch: 0.82, rate: 0.92 },
    'Sofía, periodista': { pitch: 1.12, rate: 1.06 },
    'Lic. Vargas': { pitch: 0.88, rate: 0.95 },
    'Mateo, sindicalista': { pitch: 0.86, rate: 0.98 },
    'Camila, hotel': { pitch: 1.15, rate: 1.02 },
    'Narrador': { pitch: 0.96, rate: 0.97 }
  };

  function stopVoice() {
    if (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.cancel === 'function') {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  function speakLine(speaker, text) {
    const cs = ensureState();
    if (!cs.voiceEnabled) return;
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    stopVoice();
    const clean = String(text || '').replace(/[«»""]/g, '').replace(/\n+/g, '. ').trim();
    if (!clean) return;
    try {
      const utt = new SpeechSynthesisUtterance(clean);
      utt.lang = 'es-DO';
      const tune = VOICE_TUNING[speaker] || { pitch: 1.0, rate: 1.0 };
      utt.pitch = tune.pitch;
      utt.rate = tune.rate;
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const esVoice = voices.find(v => /es[-_](DO|419|MX|CO|US|ES)/i.test(v.lang)) || voices.find(v => /^es/i.test(v.lang));
      if (esVoice) utt.voice = esVoice;
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  function hasFlag(flag) {
    const c = typeof MD !== 'undefined' && typeof MD.ensure === 'function' ? MD.ensure() : (typeof S !== 'undefined' && S.camp);
    return !!(c && c.flags && c.flags[flag]);
  }

  function playerName() {
    return (typeof S !== 'undefined' && S.playerName) ? S.playerName : 'Alex';
  }

  function getPortraitProfile(speaker) {
    if (speaker === 'Jugador' || speaker === playerName()) {
      const lk = typeof S !== 'undefined' && S.look ? S.look : {};
      return {
        skin: lk.sk || '#d8a47f',
        hair: lk.hc || '#1e293b',
        shirt: '#0284c7',
        accent: '#38bdf8',
        role: `${playerName()} · Protagonista`,
        accessory: lk.ac && lk.ac !== 'none' ? 'glasses' : 'none'
      };
    }
    if (PORTRAIT_PROFILES[speaker]) return PORTRAIT_PROFILES[speaker];
    // Hash fallback so any NPC in Isla Cero gets a coherent portrait
    let h = 0;
    const str = String(speaker || 'NPC');
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    const skins = ['#e0ac89', '#d49a6a', '#c6865c', '#a86f4c', '#8d5524'];
    const shirts = ['#0284c7', '#059669', '#d97706', '#7c3aed', '#be123c', '#334155'];
    return {
      skin: skins[h % skins.length],
      hair: '#1e293b',
      shirt: shirts[(h >> 3) % shirts.length],
      accent: '#7dd3fc',
      role: 'Habitante de Isla Cero',
      accessory: 'none'
    };
  }

  function buildPortraitSVG(speaker, mood = 'neutral') {
    const p = getPortraitProfile(speaker);
    if (!p.skin) return '';
    const mouthPath = mood === 'warm'
      ? 'M26 42 Q34 48 42 42'
      : mood === 'tense'
        ? 'M26 45 Q34 40 42 45'
        : mood === 'worried'
          ? 'M27 45 Q34 42 41 45'
          : mood === 'smirk'
            ? 'M27 43 Q36 45 43 40'
            : mood === 'shocked'
              ? 'M31 43 A3 3.5 0 1 0 37 43 A3 3.5 0 1 0 31 43'
              : 'M27 43 L41 43';
    const browL = mood === 'tense' ? 'M22 28 L30 31' : mood === 'worried' ? 'M22 31 L30 28' : 'M22 29 L30 29';
    const browR = mood === 'tense' ? 'M46 28 L38 31' : mood === 'worried' ? 'M46 31 L38 28' : 'M38 29 L46 29';
    let accSvg = '';
    if (p.accessory === 'shades') {
      accSvg = '<rect x="20" y="30" width="12" height="7" rx="2" fill="#020617"/><rect x="36" y="30" width="12" height="7" rx="2" fill="#020617"/><line x1="32" y1="33" x2="36" y2="33" stroke="#020617" stroke-width="2"/>';
    } else if (p.accessory === 'glasses') {
      accSvg = '<rect x="21" y="30" width="11" height="7" rx="2" fill="none" stroke="#e2e8f0" stroke-width="1.6"/><rect x="36" y="30" width="11" height="7" rx="2" fill="none" stroke="#e2e8f0" stroke-width="1.6"/><line x1="32" y1="33" x2="36" y2="33" stroke="#e2e8f0" stroke-width="1.4"/>';
    } else if (p.accessory === 'cap') {
      accSvg = `<path d="M18 22 Q34 10 50 22 Z" fill="${p.shirt}"/><rect x="16" y="20" width="38" height="4" rx="2" fill="${p.accent}"/>`;
    } else if (p.accessory === 'tie') {
      accSvg = '<polygon points="34,53 31,66 34,68 37,66" fill="#ef4444"/>';
    } else if (p.accessory === 'bun') {
      accSvg = `<circle cx="34" cy="11" r="6" fill="${p.hair}"/>`;
    } else if (p.accessory === 'earrings') {
      accSvg = '<circle cx="17" cy="39" r="2.2" fill="#facc15"/><circle cx="51" cy="39" r="2.2" fill="#facc15"/>';
    }
    return `<svg viewBox="0 0 68 68" aria-hidden="true">
      <path d="M12 68 Q14 51 34 51 Q54 51 56 68 Z" fill="${p.shirt}"/>
      <rect x="29" y="45" width="10" height="9" rx="4" fill="${p.skin}"/>
      <circle cx="34" cy="33" r="16" fill="${p.skin}"/>
      <path d="M18 31 Q18 14 34 14 Q50 14 50 31 Q46 21 34 21 Q22 21 18 31 Z" fill="${p.hair}"/>
      <circle cx="27" cy="34" r="2.1" fill="#0f172a"/>
      <circle cx="41" cy="34" r="2.1" fill="#0f172a"/>
      <path d="${browL}" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="${browR}" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="${mouthPath}" fill="none" stroke="#451a03" stroke-width="2" stroke-linecap="round"/>
      ${accSvg}
    </svg>`;
  }

  // =========================================================================
  // RESOLUCIÓN DE CÁMARA EN VIVO SOBRE EL MUNDO (3D Three.js + 2D Mode-7)
  // =========================================================================
  const SCENE_PRESENCE_RADIUS = 12;

  function findLiveNpc(name) {
    if (!name || typeof name !== 'string') return null;
    const pools = [];
    if (typeof NP !== 'undefined' && Array.isArray(NP)) pools.push(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) pools.push(AM);
    for (const pool of pools) {
      const npc = pool.find(n => n && n.n === name);
      if (!npc) continue;
      let nx = Number.isFinite(npc.px) ? npc.px : npc.x;
      let nz = Number.isFinite(npc.pz) ? npc.pz : npc.z;
      if (typeof pp === 'function') {
        try {
          const p = pp(npc);
          if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) { nx = p[0]; nz = p[1]; }
        } catch (_) {}
      }
      if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;
      return { npc, x: nx, z: nz };
    }
    return null;
  }

  function isSpeakerInScene(speaker) {
    if (!speaker || speaker === 'Jugador' || speaker === 'Narrador' || speaker === playerName()) return true;
    const live = findLiveNpc(speaker);
    if (!live) return false;
    const px = typeof pl !== 'undefined' && pl && Number.isFinite(pl.x) ? pl.x : 0;
    const pz = typeof pl !== 'undefined' && pl && Number.isFinite(pl.z) ? pl.z : 0;
    const dist = Math.hypot(live.x - px, live.z - pz);
    if (dist > SCENE_PRESENCE_RADIUS) return false;
    const curFloorId = typeof upFloor !== 'undefined' && upFloor ? upFloor.id : null;
    const npcFloorId = live.npc.floorId || null;
    if (curFloorId !== npcFloorId) return false;
    return true;
  }

  function resolveWorldPoint(target) {
    const px = typeof pl !== 'undefined' && pl && Number.isFinite(pl.x) ? pl.x : 0;
    const pz = typeof pl !== 'undefined' && pl && Number.isFinite(pl.z) ? pl.z : 0;
    if (!target || target === 'player') return { x: px, z: pz, inScene: true };
    if (typeof target === 'object' && Number.isFinite(target.x) && Number.isFinite(target.z)) {
      return { x: target.x, z: target.z, inScene: Math.hypot(target.x - px, target.z - pz) <= SCENE_PRESENCE_RADIUS };
    }
    if (typeof target === 'string') {
      const live = findLiveNpc(target);
      if (live) {
        return { x: live.x, z: live.z, inScene: isSpeakerInScene(target) };
      }
    }
    return { x: px, z: pz, inScene: false };
  }

  function getCameraPose(elapsedSec = 0) {
    if (!_active) return null;
    const beat = _active.beats[_active.index];
    if (!beat) return null;
    const cam = beat.camera || {};
    let mode = cam.mode || 'two_shot';
    const px = typeof pl !== 'undefined' && pl && Number.isFinite(pl.x) ? pl.x : 0;
    const pz = typeof pl !== 'undefined' && pl && Number.isFinite(pl.z) ? pl.z : 0;
    const targetName = cam.target || (beat.speaker && beat.speaker !== 'Narrador' && beat.speaker !== 'Jugador' ? beat.speaker : 'player');
    const focus = resolveWorldPoint(targetName);
    const isPhoneCall = !!(beat.phoneCall || (typeof targetName === 'string' && targetName !== 'player' && !focus.inScene));

    // Si el personaje NO está físicamente en la escena, mantener la cámara en el jugador (modo llamada CERO-TEL)
    let lookX = isPhoneCall ? px : focus.x;
    let lookZ = isPhoneCall ? pz : focus.z;
    if (isPhoneCall) {
      if (mode !== 'establishing') mode = 'closeup';
    } else if (mode === 'two_shot') {
      const dist = Math.hypot(focus.x - px, focus.z - pz);
      if (dist > 0.2 && dist <= SCENE_PRESENCE_RADIUS) {
        lookX = (px + focus.x) * 0.5;
        lookZ = (pz + focus.z) * 0.5;
      }
    }

    const t = Math.max(0, elapsedSec);
    const drift = Math.sin(t * 0.35) * (cam.drift != null ? cam.drift : 0.14);
    const distance = isPhoneCall && mode !== 'establishing'
      ? 4.2
      : (cam.distance != null ? cam.distance : (mode === 'establishing' ? 11.5 : mode === 'closeup' ? 4.4 : 5.8));
    const pitch = cam.pitch != null
      ? cam.pitch
      : (mode === 'establishing' ? 0.44 : mode === 'closeup' ? 0.18 : 0.26);
    const yaw = (cam.yaw != null ? cam.yaw : 0.32) + drift;
    const fov = cam.fov != null
      ? cam.fov
      : (mode === 'establishing' ? 56 : mode === 'closeup' ? 46 : 50);
    const targetY = cam.targetY != null ? cam.targetY : (mode === 'establishing' ? 1.8 : 1.42);

    const hDist = Math.cos(pitch) * distance;
    const vDist = Math.sin(pitch) * distance;
    return {
      mode,
      phoneCall: isPhoneCall,
      fov,
      lookAt: { x: lookX, y: targetY, z: lookZ },
      position: {
        x: lookX + Math.sin(yaw) * hDist,
        y: targetY + Math.max(0.85, vDist),
        z: lookZ + Math.cos(yaw) * hDist
      }
    };
  }

  function get2DCamera(fallbackX, fallbackZ) {
    if (!_active) return [fallbackX, fallbackZ];
    const pose = getCameraPose((Date.now() - _active.beatStartedAt) / 1000);
    if (!pose) return [fallbackX, fallbackZ];
    const zOff = pose.mode === 'establishing' ? 10.2 : pose.mode === 'closeup' ? 6.6 : 7.8;
    return [pose.lookAt.x, pose.lookAt.z + zOff];
  }

  // =========================================================================
  // MEMORIA NPC ("X recordará esto") + REGISTRO EN NARRATIVE_DIRECTOR
  // =========================================================================
  function recordMemory(npcName, text, tone = 'neutral', sceneId = '') {
    const cs = ensureState();
    const day = typeof S !== 'undefined' && Number.isFinite(S.d) ? S.d : 1;
    const entry = { day, npc: npcName, text, tone, sceneId };
    cs.memories.unshift(entry);
    if (cs.memories.length > MAX_MEMORIES) cs.memories.length = MAX_MEMORIES;
    if (typeof NARRATIVE_DIRECTOR !== 'undefined' && typeof NARRATIVE_DIRECTOR.recordEmotionalMemory === 'function') {
      try {
        const intensity = tone === 'barrio' || tone === 'mediador' ? 28 : tone === 'calle' || tone === 'corp' ? -18 : 15;
        NARRATIVE_DIRECTOR.recordEmotionalMemory(npcName, playerName(), 'cinematic_decision', intensity, text);
      } catch (_) {}
    }
    showMemoryBanner(npcName, text);
    if (typeof save === 'function') save();
    return entry;
  }

  function showMemoryBanner(npcName, detail) {
    if (!_dom || !_dom.memoryStack) return;
    const el = document.createElement('div');
    el.className = 'cine-memory-pill';
    el.innerHTML = `<span>🧠</span><div><div>${escHtml(npcName)} recordará esto.</div>${detail ? `<small>${escHtml(detail)}</small>` : ''}</div>`;
    _dom.memoryStack.appendChild(el);
    const tid = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.35s ease';
      setTimeout(() => el.remove(), 380);
    }, 4600);
    _memoryTimers.push(tid);
  }

  // =========================================================================
  // CONSTRUCCIÓN DE IMPACTO VISIBLE
  // =========================================================================
  function formatEffectsToPills(effects, customBadges) {
    const pills = [];
    if (Array.isArray(customBadges)) {
      customBadges.forEach(b => pills.push(b));
    }
    if (!effects || typeof effects !== 'object') return pills;
    if (effects.money) {
      const pos = effects.money > 0;
      pills.push({ text: `${pos ? '+' : '-'}$${Math.abs(effects.money)}`, cls: pos ? 'gold' : 'neg' });
    }
    if (effects.hon) {
      const names = { g: 'Barrio', m: 'Comerciantes', c: 'Calle', k: 'Consorcio', p: 'Policía' };
      Object.entries(effects.hon).forEach(([k, v]) => {
        if (!v) return;
        pills.push({ text: `${v > 0 ? '+' : ''}${v} ${names[k] || k}`, cls: v > 0 ? 'pos' : 'neg' });
      });
    }
    if (effects.rel) {
      Object.entries(effects.rel).forEach(([npc, v]) => {
        if (!v) return;
        pills.push({ text: `${v > 0 ? '+' : ''}${v} ${npc.split(',')[0]}`, cls: v > 0 ? 'pos' : 'neg' });
      });
    }
    if (effects.doc) pills.push({ text: `📄 ${effects.doc}`, cls: 'gold' });
    if (effects.restoreSec) pills.push({ text: `⚡ Sector ${effects.restoreSec} restaurado`, cls: 'pos' });
    return pills;
  }

  function applyDirectEffects(effects) {
    if (!effects || typeof effects !== 'object') return;
    if (typeof S !== 'undefined') {
      if (effects.money) S.m = Math.max(0, (S.m || 0) + effects.money);
      if (effects.hon && typeof H === 'function') {
        Object.entries(effects.hon).forEach(([k, v]) => H(k, v));
      }
      if (effects.rel && typeof addR === 'function') {
        Object.entries(effects.rel).forEach(([k, v]) => addR(k, v));
      }
      const c = typeof MD !== 'undefined' && typeof MD.ensure === 'function' ? MD.ensure() : S.camp;
      if (c && effects.flags) {
        c.flags = c.flags || {};
        effects.flags.forEach(f => { c.flags[f] = 1; });
      }
      if (c && effects.doc && Array.isArray(c.docs) && !c.docs.includes(effects.doc)) {
        c.docs.unshift(effects.doc);
      }
      if (c && effects.pending && Array.isArray(c.pending) && !c.pending.includes(effects.pending)) {
        c.pending.unshift(effects.pending);
      }
      if (effects.news && typeof news === 'function') news(effects.news);
    }
  }

  // =========================================================================
  // CATÁLOGO DE ESCENAS CINEMATOGRÁFICAS DE LA HISTORIA
  // =========================================================================
  const SCENES = {
    prologue_arrival: {
      id: 'prologue_arrival',
      chapter: 1,
      badge: 'Prólogo · Cap. 1',
      title: 'Llegada a República de Cero',
      mood: 'barrio',
      buildBeats() {
        const name = playerName();
        const il = typeof S !== 'undefined' && S.initialLife ? S.initialLife : null;
        const distName = (il && il.district && typeof MD !== 'undefined' && typeof MD.districtLabel === 'function')
          ? MD.districtLabel(il.district)
          : 'Barrio Sur';
        const roleTag = il && il.variantLabel ? ` (${il.variantLabel})` : '';
        const debtLine = (typeof S !== 'undefined' && (S.debt || 0) > 0)
          ? 'con una deuda que pesa'
          : 'con lo justo para empezar';
        return [
          {
            type: 'title',
            eyebrow: `REPÚBLICA DE CERO · 2041 · ${distName.toUpperCase()}`,
            title: 'CAPÍTULO 1 · NADIE TE CONOCE',
            subtitle: `La isla funciona a la perfección... para quienes la controlan. Hoy empiezas en ${distName}${roleTag}.`,
            camera: { target: 'player', mode: 'establishing', distance: 11.5, pitch: 0.42 }
          },
          {
            speaker: 'Narrador',
            text: `${distName} amanece entre olor a café colado, motores cansados y postes que chispean cuando el Consorcio recorta la luz. Llegas ${debtLine}, ${name}. Tu objetivo superior y tu brújula GPS te guiarán paso a paso.`,
            camera: { target: 'player', mode: 'establishing', distance: 9.0, pitch: 0.35 }
          },
          {
            speaker: 'Vecina Carmen',
            mood: 'warm',
            text: `«¡Ey, cara nueva! Bienvenido a República de Cero. Aquí nadie te regala nada, pero tampoco te dejan solo si sabes caminar derecho. El Consorcio manda arriba; abajo nos sostenemos entre vecinos... o cada quien por su cuenta.»`,
            camera: { target: 'Vecina Carmen', mode: 'two_shot', distance: 5.2, pitch: 0.24 }
          },
          {
            speaker: 'Vecina Carmen',
            mood: 'serious',
            text: `«Dime algo antes de que empiece tu primer día: ¿con qué intención pisas Isla Cero?»`,
            camera: { target: 'Vecina Carmen', mode: 'closeup', distance: 4.3, pitch: 0.2 },
            decision: {
              prompt: 'Tu postura inicial definirá cómo te mira el barrio y activará tu primera misión con ruta GPS.',
              choices: [
                {
                  id: 'barrio_solidario',
                  tone: 'barrio',
                  label: '«Vengo a ganarme la vida sin pisar a nadie y a echar una mano aquí.»',
                  meta: '+6 Barrio · +6 Vecina Carmen · Inicia «Llegada a Cero» + GPS',
                  effects: { hon: { g: 6 }, rel: { 'Vecina Carmen': 6 }, flags: ['intro_solidario'] },
                  memory: { npc: 'Vecina Carmen', text: 'Prometiste caminar derecho junto a Barrio Sur.' },
                  reply: {
                    speaker: 'Vecina Carmen',
                    mood: 'warm',
                    text: '«Eso me gusta oír. Sigue el marcador GPS en pantalla hacia Casa de cuartos o el Colmado de Doña Rosa para dar tu primer paso.»'
                  },
                  onSelect() {
                    if (typeof MD !== 'undefined' && MD.canStart('ch1_llegada')) MD.start('ch1_llegada');
                  }
                },
                {
                  id: 'ambicion_pragmatica',
                  tone: 'corp',
                  label: '«Vengo a subir rápido. Si el sistema tiene reglas, aprenderé a usarlas.»',
                  meta: '+$20 · +4 Comerciantes · +3 Consorcio · Inicia «Llegada a Cero» + GPS',
                  effects: { money: 20, hon: { m: 4, k: 3 }, rel: { 'Vecina Carmen': 2 }, flags: ['intro_pragmatico'] },
                  memory: { npc: 'Vecina Carmen', text: 'Notó tu ambición práctica desde el primer encuentro.' },
                  reply: {
                    speaker: 'Vecina Carmen',
                    mood: 'serious',
                    text: '«Pragmático... bueno, aquí los que aprenden rápido llegan lejos. Ya tienes marcada en el GPS tu primera pista en Barrio Sur.»'
                  },
                  onSelect() {
                    if (typeof MD !== 'undefined' && MD.canStart('ch1_llegada')) MD.start('ch1_llegada');
                  }
                },
                {
                  id: 'calle_supervivencia',
                  tone: 'calle',
                  label: '«No confío en promesas. Sobreviviré a mi manera, sin deber favores.»',
                  meta: '+6 Calle · +4 Mikey · Inicia «Llegada a Cero» + GPS',
                  effects: { hon: { c: 6 }, rel: { Mikey: 4, 'Vecina Carmen': -2 }, flags: ['intro_callejero'] },
                  memory: { npc: 'Vecina Carmen', text: 'Vio que prefieres abrirte paso sin depender de nadie.' },
                  reply: {
                    speaker: 'Vecina Carmen',
                    mood: 'worried',
                    text: '«Duro desde el día uno... ten cuidado con Mikey y con los callejones de noche. Sigue la brújula GPS cuando quieras resolver tu techo.»'
                  },
                  onSelect() {
                    if (typeof MD !== 'undefined' && MD.canStart('ch1_llegada')) MD.start('ch1_llegada');
                  }
                }
              ]
            }
          }
        ];
      }
    },

    ch1_cuenta_luz_climax: {
      id: 'ch1_cuenta_luz_climax',
      chapter: 1,
      missionId: 'ch1_cuenta_luz',
      badge: 'Cap. 1 · Decisión Clave',
      title: 'La Cuenta de la Luz',
      mood: 'tense',
      buildBeats() {
        const m = typeof MISSIONS !== 'undefined' ? MISSIONS.ch1_cuenta_luz : null;
        return [
          {
            speaker: 'Doña Rosa',
            mood: 'worried',
            text: '«Mira las neveras, hijo... tres noches seguidas sin luz mientras en Costa Dorada ni parpadean los letreros. Tú viste los cables y los registros. ¿Qué vamos a hacer con esas pruebas?»',
            camera: { target: 'Doña Rosa', mode: 'two_shot', distance: 5.0, pitch: 0.22 }
          },
          {
            speaker: 'Narrador',
            text: 'Tu celular vibra: un mensaje anónimo con el sello del Lic. Vargas ofrece comprar el silencio antes de que el barrio se entere. La decisión es tuya.',
            camera: { target: 'Doña Rosa', mode: 'closeup', distance: 4.2, pitch: 0.2 },
            decision: {
              missionId: 'ch1_cuenta_luz',
              timerSec: 22,
              defaultChoiceId: 'ignore',
              choices: m ? buildMissionChoices(m, {
                expose: { tone: 'barrio', memory: { npc: 'Doña Rosa', text: 'Expusiste el desvío eléctrico para defender el barrio.' } },
                repair: { tone: 'tecnico', memory: { npc: 'Doña Rosa', text: 'Reparaste la caja eléctrica con tus propias manos.' } },
                sell_corp: { tone: 'corp', memory: { npc: 'Lic. Vargas', text: 'Vendiste el informe de Barrio Sur al Consorcio.' } },
                ignore: { tone: 'neutral', memory: { npc: 'Doña Rosa', text: 'Miraste hacia otro lado durante los apagones.' } }
              }) : []
            }
          }
        ];
      }
    },

    ch1_precio_barrio_climax: {
      id: 'ch1_precio_barrio_climax',
      chapter: 1,
      missionId: 'ch1_precio_barrio',
      badge: 'Cap. 1 · Tensión en la Esquina',
      title: 'El Precio del Barrio',
      mood: 'tense',
      buildBeats() {
        const m = typeof MISSIONS !== 'undefined' ? MISSIONS.ch1_precio_barrio : null;
        return [
          {
            speaker: 'Mikey',
            mood: 'smirk',
            text: '«Ya sé que estuviste husmeando la libreta de Rosa. Te voy a hablar claro: sin orden en esta esquina, entran bandas peores. Y los de arriba también cobran su parte.»',
            camera: { target: 'Mikey', mode: 'two_shot', distance: 4.9, pitch: 0.22 }
          },
          {
            speaker: 'Mikey',
            mood: 'tense',
            text: '«Así que decide ahora mismo dónde te paras. No me gustan las medias tintas.»',
            camera: { target: 'Mikey', mode: 'closeup', distance: 4.0, pitch: 0.18 },
            decision: {
              missionId: 'ch1_precio_barrio',
              timerSec: 18,
              defaultChoiceId: 'stay_out',
              choices: m ? buildMissionChoices(m, {
                pay_protect: { tone: 'calle', memory: { npc: 'Mikey', text: 'Te integraste a su círculo de control en Barrio Sur.' } },
                expose_quota: { tone: 'prensa', memory: { npc: 'Mikey', text: 'Entregaste el registro de cuotas a Sofía.' } },
                split_deal: { tone: 'mediador', memory: { npc: 'Doña Rosa', text: 'Mediaste con Mikey para bajarle la cuota al colmado.' } },
                stay_out: { tone: 'neutral', memory: { npc: 'Mikey', text: 'Elegiste mantenerte al margen de las cuotas.' } }
              }) : []
            }
          }
        ];
      }
    },

    ch1_oportunidades_climax: {
      id: 'ch1_oportunidades_climax',
      chapter: 1,
      missionId: 'ch1_oportunidades',
      badge: 'Final de Cap. 1 · Rumbo',
      title: 'Una Isla de Oportunidades',
      mood: 'barrio',
      buildBeats() {
        const m = typeof MISSIONS !== 'undefined' ? MISSIONS.ch1_oportunidades : null;
        return [
          {
            speaker: 'Vecina Carmen',
            mood: 'warm',
            text: '«Ya demostraste que puedes sostenerte en República de Cero. Ahora todo el mundo en Barrio Sur habla de ti, y Distrito Central empezó a notar tu nombre.»',
            camera: { target: 'Vecina Carmen', mode: 'two_shot', distance: 5.0, pitch: 0.24 }
          },
          {
            speaker: 'Vecina Carmen',
            mood: 'serious',
            text: '«Antes de dar el salto al siguiente capítulo, dime: ¿qué camino vas a consolidar?»',
            camera: { target: 'Vecina Carmen', mode: 'closeup', distance: 4.2, pitch: 0.2 },
            decision: {
              missionId: 'ch1_oportunidades',
              choices: m ? buildMissionChoices(m, {
                path_community: { tone: 'barrio', memory: { npc: 'Vecina Carmen', text: 'Elegiste consolidar tu camino junto a Barrio Sur.' } },
                path_business: { tone: 'corp', memory: { npc: 'Lic. Vargas', text: 'Apuntaste al mundo formal, bancos y empresas.' } },
                path_street: { tone: 'calle', memory: { npc: 'Mikey', text: 'Elegiste crecer por la vía callejera e informal.' } }
              }) : []
            }
          }
        ];
      }
    },

    ch2_intro: {
      id: 'ch2_intro',
      chapter: 2,
      badge: 'Transición · Cap. 2',
      title: 'La Deuda',
      mood: 'corp',
      buildBeats() {
        const allyLine = hasFlag('luz_expuesta') || hasFlag('mikey_expuesto')
          ? 'Tu nombre ya suena entre quienes se atreven a incomodar al Consorcio.'
          : hasFlag('luz_negociada') || hasFlag('mikey_aliado')
            ? 'Ya entiendes cómo se mueve el dinero detrás del telón en Isla Cero.'
            : 'Sobreviviste a Barrio Sur, pero el verdadero tablero está más arriba.';
        return [
          {
            type: 'title',
            eyebrow: 'CAPÍTULO 2',
            title: 'LA DEUDA',
            subtitle: 'Todos le deben algo a alguien: comercios, obreros, inquilinos y hasta el propio Ayuntamiento.',
            camera: { target: 'Sofía, periodista', mode: 'establishing', distance: 12.5, pitch: 0.44 }
          },
          {
            speaker: 'Sofía, periodista',
            mood: 'serious',
            text: `«${allyLine} Descubrí que tu deuda inicial y las facturas de Doña Rosa nacen de la misma red financiera en Distrito Central.»`,
            camera: { target: 'Sofía, periodista', mode: 'two_shot', distance: 5.2, pitch: 0.24 }
          },
          {
            speaker: 'Lic. Vargas',
            mood: 'smirk',
            text: '«La deuda no es un accidente, es arquitectura económica. Quien entiende el crédito en República de Cero decide quién abre un negocio... y quién lo pierde.»',
            camera: { target: 'Lic. Vargas', mode: 'closeup', distance: 4.5, pitch: 0.2 },
            decision: {
              prompt: 'Define tu estrategia para el Capítulo 2:',
              choices: [
                {
                  id: 'ch2_ruta_verdad',
                  tone: 'prensa',
                  label: 'Seguir el rastro del dinero junto a Sofía y la Cooperativa',
                  meta: '+6 Barrio · +6 Sofía · Ventaja investigativa',
                  effects: { hon: { g: 6 }, rel: { 'Sofía, periodista': 6 }, flags: ['ch2_stance_verdad'] },
                  memory: { npc: 'Sofía, periodista', text: 'Decidiste seguir el rastro financiero del Consorcio.' },
                  reply: { speaker: 'Sofía, periodista', mood: 'warm', text: '«Perfecto. Empieza revisando los proveedores de Barrio Sur y las facturas de Doña Milagros.»' }
                },
                {
                  id: 'ch2_ruta_poder',
                  tone: 'corp',
                  label: 'Aprender el juego de Vargas y ganar peso en Distrito Central',
                  meta: '+$35 · +6 Consorcio · +6 Lic. Vargas',
                  effects: { money: 35, hon: { k: 6 }, rel: { 'Lic. Vargas': 6 }, flags: ['ch2_stance_poder'] },
                  memory: { npc: 'Lic. Vargas', text: 'Aceptaste jugar bajo las reglas de Distrito Central.' },
                  reply: { speaker: 'Lic. Vargas', mood: 'smirk', text: '«Inteligente. Cuando quieras negociar contratos reales, sabes dónde encontrarme.»' }
                },
                {
                  id: 'ch2_ruta_libre',
                  tone: 'libre',
                  label: 'No casarme con ningún bando y moverme a conveniencia',
                  meta: '+5 Comerciantes · +5 Calle',
                  effects: { hon: { m: 5, c: 5 }, flags: ['ch2_stance_libre'] },
                  memory: { npc: 'Sofía, periodista', text: 'Dejaste claro que no perteneces a ningún bando.' },
                  reply: { speaker: 'Narrador', text: 'El Capítulo 2 está abierto. Tus decisiones en los 4 distritos definirán tu reputación.' }
                }
              ]
            }
          }
        ];
      }
    },

    ch3_intro: {
      id: 'ch3_intro',
      chapter: 3,
      badge: 'Transición · Cap. 3',
      title: 'La Reputación',
      mood: 'barrio',
      buildBeats() {
        const repTone = hasFlag('ch2_fin_coop')
          ? 'Tras respaldar la Cooperativa Popular del Sur, los vecinos ven en ti una voz capaz de frenar al Consorcio.'
          : 'Tu acuerdo financiero con Distrito Central abrió puertas en los pisos altos... y despertó sospechas abajo.';
        return [
          {
            type: 'title',
            eyebrow: 'CAPÍTULO 3',
            title: 'LA REPUTACIÓN',
            subtitle: 'Ya nadie pregunta quién eres. Ahora todos quieren saber de qué lado estás.',
            camera: { target: 'player', mode: 'establishing', distance: 11.5, pitch: 0.42 }
          },
          {
            speaker: 'Narrador',
            text: `${repTone} El puerto, Costa Dorada, el Ayuntamiento y Barrio Sur esperan tu próximo movimiento.`,
            camera: { target: 'player', mode: 'closeup', distance: 4.8, pitch: 0.22 }
          },
          {
            speaker: 'Sofía, periodista',
            mood: 'serious',
            text: '«Se acerca el choque final por las concesiones de agua y energía. Reúne apoyos y busca las llaves del archivo maestro en Distrito Central.»',
            camera: { target: 'Sofía, periodista', mode: 'two_shot', distance: 5.0, pitch: 0.24 }
          }
        ];
      }
    },

    ch4_intro: {
      id: 'ch4_intro',
      chapter: 4,
      badge: 'Capítulo Final · Cap. 4',
      title: 'República de Cero',
      mood: 'epilogue',
      buildBeats() {
        return [
          {
            type: 'title',
            eyebrow: 'CAPÍTULO 4 · FINAL',
            title: 'REPÚBLICA DE CERO',
            subtitle: 'El Expediente Maestro está en tus manos. Una sola decisión cambiará el destino de toda la isla.',
            camera: { target: 'Sofía, periodista', mode: 'establishing', distance: 12.8, pitch: 0.45 }
          },
          {
            speaker: 'Sofía, periodista',
            mood: 'worried',
            text: '«Aquí están las firmas que conectan los apagones, el desvío del agua y las obras fantasma. Si lo publicamos, la isla entera despierta... pero el Consorcio responderá con todo.»',
            camera: { target: 'Sofía, periodista', mode: 'two_shot', distance: 5.0, pitch: 0.22 }
          },
          {
            speaker: 'Lic. Vargas',
            mood: 'serious',
            text: '«No seas ingenuo. Puedes quemar la isla por un titular de un día... o sentarte a la mesa donde se decide el futuro de República de Cero. Habla con Sofía cuando estés listo para decidir.»',
            camera: { target: 'Lic. Vargas', mode: 'closeup', distance: 4.4, pitch: 0.2 }
          }
        ];
      }
    },

    ch4_verdad_climax: {
      id: 'ch4_verdad_climax',
      chapter: 4,
      missionId: 'ch4_verdad',
      badge: 'Final · República de Cero',
      title: 'La Decisión Final',
      mood: 'epilogue',
      buildBeats() {
        const m = typeof MISSIONS !== 'undefined' ? MISSIONS.ch4_verdad : null;
        return [
          {
            speaker: 'Narrador',
            text: 'El Expediente Maestro descansa sobre la mesa. Afuera, Barrio Sur aguanta otro corte de voltaje mientras las luces de Costa Dorada brillan sobre el mar.',
            camera: { target: 'player', mode: 'establishing', distance: 10.5, pitch: 0.36 }
          },
          {
            speaker: 'Sofía, periodista',
            mood: 'serious',
            text: '«Todo lo que viviste desde tu primera noche en Barrio Sur te trajo hasta aquí. ¿Qué haces con la verdad de República de Cero?»',
            camera: { target: 'Sofía, periodista', mode: 'closeup', distance: 4.2, pitch: 0.2 },
            decision: {
              missionId: 'ch4_verdad',
              choices: m ? buildMissionChoices(m, {
                expose: { tone: 'barrio', memory: { npc: 'Sofía, periodista', text: 'Exposiste al Consorcio Cero frente a toda la isla.' } },
                negotiate: { tone: 'mediador', memory: { npc: 'Lic. Vargas', text: 'Negociaste un nuevo pacto de poder en República de Cero.' } },
                sell: { tone: 'corp', memory: { npc: 'Doña Rosa', text: 'Vendiste el expediente y enterraste la verdad por dinero.' } },
                destroy: { tone: 'libre', memory: { npc: 'Sofía, periodista', text: 'Quemaste el expediente para mantener tu libertad total.' } }
              }) : []
            }
          }
        ];
      }
    }
  };

  // =========================================================================
  // GUIONES HABLADOS DE INICIO DE MISIÓN (BRIEFINGS TIPO GTA)
  // =========================================================================
  const MISSION_INTROS = {
    ch1_llegada: [
      { speaker: 'Vecina Carmen', mood: 'warm', text: '«Mira, lo primero en Barrio Sur es no dormir mirando el techo del cielo. Habla con Doña Lourdes en Casa de cuartos o pásate donde Doña Rosa para que entiendas cómo se mueve el barrio.»' },
      { speaker: 'Jugador', mood: 'neutral', text: '«Entendido. Voy a revisar el cuarto y a conocer cómo funciona esto.»' }
    ],
    ch1_favor: [
      { speaker: 'Chino, mecánico', mood: 'tense', text: '«Oye, me alegra que pasaras por el taller. Le reparé la camioneta a un contratista de Distrito Central, se llevó las llaves sonriendo y lleva dos semanas haciéndose el loco con el pago.»' },
      { speaker: 'Chino, mecánico', mood: 'serious', text: '«Si puedes averiguar con Yeyo dónde se mete —o hacer un turno para ver cómo operan esas subcontratas—, te doy tu parte cuando resolvamos el cobro.»' }
    ],
    ch1_cuenta_luz: [
      { speaker: 'Doña Rosa', mood: 'worried', text: '«Pasa, mi hijo, que esto ya no es normal. Cada vez que cae la tarde se va la luz en nuestra cuadra, pero miras hacia Costa Dorada y parece mediodía.»' },
      { speaker: 'Doña Rosa', mood: 'serious', text: '«Vecina Carmen vio a alguien tocando la caja exterior del colmado. Si tienes herramienta revisa la caja UBOX, consulta CERO-NET o pregúntale a Carmen. Necesito pruebas antes de que se me dañe toda la mercancía.»' }
    ],
    ch1_precio_barrio: [
      { speaker: 'Mikey', mood: 'smirk', text: '«Tú eres el nuevo que anda preguntando por el barrio, ¿verdad? Si vas a caminar por mis esquinas, mejor que sepas quién mantiene el orden aquí.»' },
      { speaker: 'Mikey', mood: 'serious', text: '«Habla con Doña Mireya, mira la libreta de Rosa si te atreves, y vuelve conmigo cuando entiendas por qué cada negocio paga su cuota.»' }
    ],
    ch1_confianza: [
      { speaker: 'Doña Rosa', mood: 'worried', text: '«Me acaban de subir el precio del arroz y el aceite otra vez, y me tienen dos cajas retenidas en El Puerto por un supuesto “sello” que nunca existió.»' },
      { speaker: 'Doña Rosa', mood: 'warm', text: '«Pregunta por Mateo o El Capitán en el muelle, o compara los precios en CERO-NET. Si rompemos este bloqueo, el barrio entero te lo va a agradecer.»' }
    ],
    ch1_oportunidades: [
      { speaker: 'Vecina Carmen', mood: 'warm', text: '«Ya dejaste de ser un desconocido aquí. Ahora necesitas demostrar que puedes sostenerte: un trabajo, un negocio propio, ahorro en el banco o un curso técnico.»' },
      { speaker: 'Vecina Carmen', mood: 'serious', text: '«Cuando tengas esa base lista, vuelve conmigo. Hay gente en Distrito Central preguntando por tu nombre.»' }
    ],
    side_barrio_fiado: [
      { speaker: 'Doña Rosa', mood: 'worried', text: '«Mira esta libreta de fiado... Don Pancho me debe $20, pero el pobre se gasta todo en medicinas. En cambio Pelao anda presumiendo efectivo en el callejón mientras me debe $45.»' },
      { speaker: 'Doña Rosa', mood: 'serious', text: '«Averigua qué pasa con ellos y dime tú cómo deberíamos manejarlo.»' }
    ],
    ch2_proveedor: [
      { speaker: 'Doña Rosa', mood: 'tense', text: '«Todas las facturas nuevas vienen del mismo distribuidor, y cuando preguntas quién manda ahí, siempre sale el sello de Consorcio Cero.»' },
      { speaker: 'Doña Rosa', mood: 'serious', text: '«Revisa ese rastro conmigo; si no paramos este monopolio, van a ahogar cada colmado de Barrio Sur.»' }
    ],
    ch2_factura: [
      { speaker: 'Doña Milagros', mood: 'worried', text: '«Nos están cobrando recargos por “estabilidad eléctrica” de días en los que ni siquiera hubo luz. Si pagamos esto, cerramos el lunes.»' },
      { speaker: 'Doña Milagros', mood: 'serious', text: '«Échale un ojo al recibo y ayúdame a decidir si lo impugnamos o buscamos respaldo en la Cooperativa.»' }
    ],
    ch2_apagon: [
      { speaker: 'Ing. Valdés', mood: 'serious', text: '«Ese apagón no fue un transformador viejo. Alguien bajó el interruptor desde Torre Consorcio Piso 18 justo antes de que vencieran las cargas refrigeradas.»' },
      { speaker: 'Ing. Valdés', mood: 'worried', text: '«Tengo el registro técnico aquí. Investiga conmigo y decide en manos de quién termina esta prueba.»' }
    ],
    ch2_cobrador: [
      { speaker: 'Mikey', mood: 'serious', text: '«Hay un prestamista apretando a un comerciante que ya pagó el doble de lo que pidió. Eso calienta la calle y trae patrullas que nadie quiere.»' },
      { speaker: 'Mikey', mood: 'smirk', text: '«Revisa las cuentas conmigo y dime si lo cerramos por las buenas o cobramos como manda la esquina.»' }
    ],
    ch2_puerto: [
      { speaker: 'Mateo, sindicalista', mood: 'tense', text: '«De noche salen contenedores sin manifiesto rumbo a Costa Dorada mientras bloquean los alimentos básicos del barrio.»' },
      { speaker: 'Mateo, sindicalista', mood: 'serious', text: '«Ayúdame a confirmar el manifiesto nocturno y decidimos si lo filtramos a la prensa o negociamos paso libre.»' }
    ],
    ch2_cooperativa: [
      { speaker: 'Doña Elsa, cajera', mood: 'worried', text: '«Banco de Cero nos mandó una auditoría exprés para asfixiar la Cooperativa Popular del Sur y quedarse con las cuentas del barrio.»' },
      { speaker: 'Doña Elsa, cajera', mood: 'serious', text: '«Si revisas los papeles conmigo verás la trampa completa. Lo que decidamos hoy va a definir tu nombre en toda la isla.»' }
    ],
    ch3_nombre: [
      { speaker: 'Sofía, periodista', mood: 'serious', text: '«Las tarifas de luz y transporte tienen a Barrio Sur y Distrito Central al borde del estallido. Todos quieren saber de qué lado estás.»' },
      { speaker: 'Sofía, periodista', mood: 'warm', text: '«Mira las cifras de la mesa conmigo y fija tu postura frente a toda la isla.»' }
    ],
    ch3_mesa: [
      { speaker: 'Vecina Carmen', mood: 'warm', text: '«Rosa, Mateo y los vecinos están dispuestos a sentarse en la misma mesa si tú coordinas el frente común.»' },
      { speaker: 'Vecina Carmen', mood: 'serious', text: '«Revisa el borrador del pacto y decide si lo sellamos por la gente o si pones condiciones.»' }
    ],
    ch3_contrato: [
      { speaker: 'Secretaria Magaly', mood: 'worried', text: '«Cierra la puerta... Tengo en la mesa la concesión de agua y luz que firmó el Ayuntamiento. Hay cláusulas que garantizan ganancias al Consorcio aunque Barrio Sur quede a oscuras.»' },
      { speaker: 'Secretaria Magaly', mood: 'serious', text: '«Revisa esa cláusula rápido y decide qué hacemos antes de que Don Aurelio pregunte por la carpeta.»' }
    ],
    ch3_costa: [
      { speaker: 'Camila, hotel', mood: 'worried', text: '«Aquí llenan piscinas turquesas las 24 horas mientras desplazan a las familias pescadoras de la orilla.»' },
      { speaker: 'Camila, hotel', mood: 'serious', text: '«Tengo el plano de los desvíos de agua. Míralo conmigo y decide si lo exponemos o si juegas el tablero inmobiliario.»' }
    ],
    ch3_puerto_red: [
      { speaker: 'Mateo, sindicalista', mood: 'tense', text: '«El contrabando que cruza el muelle tiene firma de oficina con aire acondicionado. Ya ubiqué las cuentas que lo lavan.»' },
      { speaker: 'Mateo, sindicalista', mood: 'serious', text: '«Revisa la ruta conmigo y decide si tumbamos la red o si cobras peaje.»' }
    ],
    ch3_llaves: [
      { speaker: 'Sofía, periodista', mood: 'serious', text: '«Llegamos al último candado. Con acceso municipal y empresarial tenemos el Expediente Maestro de República de Cero.»' },
      { speaker: 'Sofía, periodista', mood: 'warm', text: '«Aseguremos esas llaves hoy. Cuando abras ese archivo, nada en la isla volverá a ser igual.»' }
    ],
    ch4_verdad: [
      { speaker: 'Sofía, periodista', mood: 'worried', text: '«Aquí está todo: nombres, contratos, apagones programados y cuentas en Costa Dorada. El Expediente Maestro completo.»' },
      { speaker: 'Sofía, periodista', mood: 'serious', text: '«Verifica las firmas conmigo. En cuanto estés listo, el destino de República de Cero quedará en tus manos.»' }
    ]
  };

  // Escenas de epílogo jugable tras la decisión final del Capítulo 4
  const EPILOGUE_SCENES = {
    expose: {
      id: 'epilogue_expose', chapter: 4, badge: 'Epílogo · Final 1', title: 'La Verdad en la Calle', mood: 'epilogue',
      buildBeats() {
        return [
          { type: 'title', eyebrow: 'EPÍLOGO JUGABLE · FINAL 1', title: 'LA VERDAD EN LA CALLE', subtitle: 'El Expediente Maestro salió a la luz. República de Cero despertó.', camera: { target: 'player', mode: 'establishing', distance: 12.5, pitch: 0.44 } },
          { speaker: 'Sofía, periodista', mood: 'warm', text: '«¡Lo logramos! Las radios, los colmados y las plazas están leyendo cada página. Barrio Sur recuperó luz y agua justa... y aunque el Consorcio no se rendirá fácil, ya nadie podrá volver a tapar el sol con un dedo.»', camera: { target: 'Sofía, periodista', mode: 'two_shot', distance: 5.0, pitch: 0.22 } }
        ];
      }
    },
    negotiate: {
      id: 'epilogue_negotiate', chapter: 4, badge: 'Epílogo · Final 2', title: 'La Mesa de Poder', mood: 'corp',
      buildBeats() {
        return [
          { type: 'title', eyebrow: 'EPÍLOGO JUGABLE · FINAL 2', title: 'LA MESA DE PODER', subtitle: 'No derribaste el tablero: ahora te sientas en la cabecera.', camera: { target: 'player', mode: 'establishing', distance: 12.5, pitch: 0.44 } },
          { speaker: 'Lic. Vargas', mood: 'smirk', text: '«Bien jugado. El acuerdo ya está firmado: tus negocios tienen prioridad, las inversiones suben y tu voz pesa en cada concesión de la isla. Bienvenido al círculo que decide.»', camera: { target: 'Lic. Vargas', mode: 'two_shot', distance: 5.0, pitch: 0.22 } }
        ];
      }
    },
    sell: {
      id: 'epilogue_sell', chapter: 4, badge: 'Epílogo · Final 3', title: 'El Precio del Silencio', mood: 'tense',
      buildBeats() {
        return [
          { type: 'title', eyebrow: 'EPÍLOGO JUGABLE · FINAL 3', title: 'EL PRECIO DEL SILENCIO', subtitle: 'Bolsillos llenos en Costa Dorada. Miradas frías en Barrio Sur.', camera: { target: 'player', mode: 'establishing', distance: 12.5, pitch: 0.44 } },
          { speaker: 'Doña Rosa', mood: 'worried', text: '«Todo el barrio sabe que los papeles desaparecieron la misma noche en que te sobró el dinero. Disfruta tu lujo... pero aquí abajo nadie olvida quién vendió la verdad.»', camera: { target: 'Doña Rosa', mode: 'closeup', distance: 4.4, pitch: 0.2 } }
        ];
      }
    },
    destroy: {
      id: 'epilogue_destroy', chapter: 4, badge: 'Epílogo · Final 4', title: 'Cenizas en el Caribe', mood: 'barrio',
      buildBeats() {
        return [
          { type: 'title', eyebrow: 'EPÍLOGO JUGABLE · FINAL 4', title: 'CENIZAS EN EL CARIBE', subtitle: 'Sin dueños, sin bandos y sin cadenas. La isla sigue siendo tuya para caminarla.', camera: { target: 'player', mode: 'establishing', distance: 12.5, pitch: 0.44 } },
          { speaker: 'Narrador', text: 'Las páginas ardieron frente a la brisa salada. Ni el Consorcio te compra ni la política te posee. República de Cero sigue girando, imperfecta y viva, y eres libre de escribir el resto de tu historia.', camera: { target: 'player', mode: 'closeup', distance: 4.8, pitch: 0.22 } }
        ];
      }
    }
  };

  function buildMissionIntroScene(missionId) {
    const m = typeof MISSIONS !== 'undefined' ? MISSIONS[missionId] : null;
    if (!m) return null;
    const nextHint = typeof MD !== 'undefined' && typeof MD.objective === 'function' ? MD.objective(missionId) : m.summary;
    const scripted = MISSION_INTROS[missionId];
    const beats = scripted
      ? scripted.map((b, idx) => ({
          speaker: b.speaker,
          mood: b.mood || 'serious',
          text: idx === scripted.length - 1 ? `${b.text}\n\n🧭 Objetivo: ${nextHint}` : b.text,
          camera: { target: b.speaker === 'Jugador' ? 'player' : b.speaker, mode: idx === 0 ? 'two_shot' : 'closeup', distance: idx === 0 ? 5.2 : 4.4, pitch: 0.22 }
        }))
      : [
          {
            speaker: m.giver,
            mood: 'serious',
            text: `«Qué bueno que estás aquí. Necesito una mano con un asunto serio en ${typeof MD !== 'undefined' ? MD.districtLabel(m.district) : 'la isla'}: ${m.summary}»`,
            camera: { target: m.giver, mode: 'two_shot', distance: 5.2, pitch: 0.24 }
          },
          {
            speaker: m.giver,
            mood: 'warm',
            text: `«Cuando tengas lo necesario vuelve conmigo y decidimos juntos cómo cerrarlo.»\n\n🧭 Objetivo: ${nextHint}`,
            camera: { target: m.giver, mode: 'closeup', distance: 4.4, pitch: 0.2 }
          }
        ];
    return {
      id: `intro_${missionId}`,
      chapter: m.chapter || 1,
      missionId,
      badge: m.type === 'main' ? `Cap. ${m.chapter} · Inicio` : 'Historia Secundaria',
      title: m.title,
      mood: m.district === 'ciudad' ? 'corp' : m.district === 'puerto' ? 'tense' : 'barrio',
      buildBeats() { return beats; }
    };
  }

  // =========================================================================
  // GENERADOR UNIVERSAL PARA CUALQUIER MISIÓN LISTA (33 MISIONES)
  // =========================================================================
  function inferTone(resId, label, effects) {
    const s = `${resId} ${label}`.toLowerCase();
    const hon = (effects && effects.hon) || {};
    if (/expon|denunc|filtr|prensa|sofía|public/.test(s)) return 'prensa';
    if (/repar|arregl|técnic|estabil/.test(s)) return 'tecnico';
    if (/mediar|negoci|pact|acuerd|equilib|compens|cooperat/.test(s)) return 'mediador';
    if (/destru|quem|libre|margen|ignorar/.test(s)) return 'libre';
    if ((hon.k || 0) >= 6 || /vender|consorcio|vargas|cubrir|callar|soborno/.test(s)) return 'corp';
    if ((hon.c || 0) >= 6 || /mikey|tajada|chantaj|calle|presionar/.test(s)) return 'calle';
    if ((hon.g || 0) >= 6 || /barrio|defender|ayudar|respald|pueblo/.test(s)) return 'barrio';
    return 'neutral';
  }

  function buildMissionChoices(mission, overrides = {}) {
    return Object.entries(mission.resolutions || {}).map(([resId, res]) => {
      const ov = overrides[resId] || {};
      const reqs = [];
      let disabled = false;
      let disabledReason = '';
      if (res.cost) {
        reqs.push(`Costo: $${res.cost}`);
        if (typeof S !== 'undefined' && (S.m || 0) < res.cost) {
          disabled = true;
          disabledReason = `Te faltan $${res.cost - (S.m || 0)}`;
        }
      }
      if (res.reqTool) {
        reqs.push('Req: Herramienta / Electricidad');
        if (typeof hasElecTool === 'function' && !hasElecTool()) {
          disabled = true;
          disabledReason = 'Requiere herramienta eléctrica o curso';
        }
      }
      const pills = formatEffectsToPills(res.effects).slice(0, 3).map(p => p.text);
      const meta = disabled
        ? `🔒 ${disabledReason}`
        : [...reqs, ...pills].join(' · ') || 'Decisión con consecuencias permanentes';
      return {
        id: resId,
        missionResId: resId,
        tone: ov.tone || inferTone(resId, res.lb, res.effects),
        label: res.lb,
        meta,
        disabled,
        effects: res.effects,
        memory: ov.memory || {
          npc: mission.giver,
          text: `Decidiste «${res.lb.replace(/^[^\wÁÉÍÓÚáéíóúÑñ]+/, '').slice(0, 64)}» en ${mission.title}.`
        },
        reply: {
          speaker: mission.giver,
          mood: ((res.effects && res.effects.hon && res.effects.hon.g) || 0) < 0 ? 'worried' : 'serious',
          text: res.msg
        }
      };
    });
  }

  function buildMissionScene(missionId) {
    if (missionId === 'ch1_cuenta_luz') return SCENES.ch1_cuenta_luz_climax;
    if (missionId === 'ch1_precio_barrio') return SCENES.ch1_precio_barrio_climax;
    if (missionId === 'ch1_oportunidades') return SCENES.ch1_oportunidades_climax;
    if (missionId === 'ch4_verdad') return SCENES.ch4_verdad_climax;
    const m = typeof MISSIONS !== 'undefined' ? MISSIONS[missionId] : null;
    if (!m) return null;
    const c = typeof MD !== 'undefined' && typeof MD.ensure === 'function' ? MD.ensure() : null;
    const active = c && c.active && c.active[missionId];
    const clueLines = active && Array.isArray(active.clues)
      ? active.clues.map(k => m.clues && m.clues[k]).filter(Boolean)
      : Object.values(m.clues || {}).slice(0, 1);
    return {
      id: `mission_${missionId}`,
      chapter: m.chapter || 1,
      missionId,
      badge: m.type === 'main' ? `Cap. ${m.chapter} · Decisión` : 'Historia Secundaria',
      title: m.title,
      mood: m.district === 'ciudad' ? 'corp' : m.district === 'puerto' ? 'tense' : 'barrio',
      buildBeats() {
        return [
          {
            speaker: m.giver,
            mood: 'serious',
            text: clueLines.length
              ? `«Volviste justo a tiempo con lo que descubriste. Ya confirmamos lo esencial:\n• ${clueLines.join('\n• ')}»`
              : `«Ya tienes todo sobre la mesa respecto a «${m.title}». Escucha bien antes de dar el paso.»`,
            camera: { target: m.giver, mode: 'two_shot', distance: 5.2, pitch: 0.24 }
          },
          {
            speaker: m.giver,
            mood: 'worried',
            text: '«Ahora te toca a ti decidir cómo cerramos esto. Lo que elijas va a quedar marcado en la isla.»',
            camera: { target: m.giver, mode: 'closeup', distance: 4.3, pitch: 0.2 },
            decision: {
              missionId,
              choices: buildMissionChoices(m)
            }
          }
        ];
      }
    };
  }

  // =========================================================================
  // DOM & RENDERIZADO DEL OVERLAY CINEMATOGRÁFICO
  // =========================================================================
  function ensureDom() {
    if (typeof document === 'undefined') return null;
    if (_dom && document.body.contains(_dom.root)) return _dom;
    const root = document.createElement('div');
    root.id = 'cineRoot';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Escena cinematográfica de Isla Cero');
    root.innerHTML = `
      <div class="cine-vignette"></div>
      <div class="cine-bar-top">
        <div class="cine-meta">
          <span class="cine-badge" id="cineBadge">ESCENA</span>
          <span class="cine-scene-title" id="cineSceneTitle">Isla Cero</span>
        </div>
        <div class="cine-top-actions">
          <button type="button" class="cine-ctrl-btn" id="cineVoiceToggle" title="Activar o desactivar voz hablada en español">🗣️ Voz: OFF</button>
          <button type="button" class="cine-ctrl-btn" id="cineTimerToggle" title="Activar o pausar temporizador de decisiones">⏱️ Reloj: ON</button>
          <button type="button" class="cine-ctrl-btn" id="cineSkipBtn" title="Avanzar a la siguiente decisión o cerrar">⏭️ Saltar</button>
        </div>
      </div>
      <div class="cine-stage">
        <div class="cine-memory-stack" id="cineMemoryStack"></div>
        <div class="cine-title-card" id="cineTitleCard" hidden>
          <div class="cine-title-eyebrow" id="cineTitleEyebrow"></div>
          <h2 class="cine-title-main" id="cineTitleMain"></h2>
          <p class="cine-title-sub" id="cineTitleSub"></p>
          <span class="cine-title-cta">Toca o pulsa Espacio para continuar ▸</span>
        </div>
        <div class="cine-panel" id="cinePanel" hidden>
          <div class="cine-impact-strip" id="cineImpactStrip" hidden></div>
          <div class="cine-dialogue-card" id="cineDialogueCard">
            <div class="cine-portrait" id="cinePortrait"></div>
            <div class="cine-copy">
              <div class="cine-speaker-row">
                <span class="cine-speaker" id="cineSpeaker"></span>
                <span class="cine-role" id="cineRole"></span>
              </div>
              <div class="cine-text" id="cineText"></div>
              <div class="cine-next-hint" id="cineNextHint">
                <span id="cineHintLeft">Toca o pulsa Espacio para continuar</span>
                <span id="cineBeatCount">1/1</span>
              </div>
            </div>
          </div>
          <div class="cine-timer-wrap" id="cineTimerWrap" hidden>
            <span class="cine-timer-label" id="cineTimerLabel">⏱️ Decide pronto · 15s</span>
            <div class="cine-timer-track"><div class="cine-timer-fill" id="cineTimerFill"></div></div>
          </div>
          <div class="cine-choices" id="cineChoices" hidden></div>
        </div>
      </div>
      <div class="cine-bar-bot" id="cineFoot">ISLA CERO · Cinemática interactiva · Espacio: continuar · 1-4: decidir</div>
    `;
    document.body.appendChild(root);
    _dom = {
      root,
      badge: root.querySelector('#cineBadge'),
      sceneTitle: root.querySelector('#cineSceneTitle'),
      voiceToggle: root.querySelector('#cineVoiceToggle'),
      timerToggle: root.querySelector('#cineTimerToggle'),
      skipBtn: root.querySelector('#cineSkipBtn'),
      memoryStack: root.querySelector('#cineMemoryStack'),
      titleCard: root.querySelector('#cineTitleCard'),
      titleEyebrow: root.querySelector('#cineTitleEyebrow'),
      titleMain: root.querySelector('#cineTitleMain'),
      titleSub: root.querySelector('#cineTitleSub'),
      panel: root.querySelector('#cinePanel'),
      impactStrip: root.querySelector('#cineImpactStrip'),
      dialogueCard: root.querySelector('#cineDialogueCard'),
      portrait: root.querySelector('#cinePortrait'),
      speaker: root.querySelector('#cineSpeaker'),
      role: root.querySelector('#cineRole'),
      text: root.querySelector('#cineText'),
      nextHint: root.querySelector('#cineNextHint'),
      hintLeft: root.querySelector('#cineHintLeft'),
      beatCount: root.querySelector('#cineBeatCount'),
      timerWrap: root.querySelector('#cineTimerWrap'),
      timerLabel: root.querySelector('#cineTimerLabel'),
      timerFill: root.querySelector('#cineTimerFill'),
      choices: root.querySelector('#cineChoices'),
      foot: root.querySelector('#cineFoot')
    };

    _dom.titleCard.addEventListener('click', (e) => { e.stopPropagation(); advance(); });
    _dom.root.addEventListener('click', (e) => {
      if (!_active) return;
      if (e.target && e.target.closest && e.target.closest('button, input, .cine-choices')) return;
      if (_active.typing) { finishTypewriter(); return; }
      const beat = _active.beats[_active.index];
      if (beat && beat.decision && !_active.choiceMadeOnBeat) return;
      advance();
    });
    _dom.skipBtn.addEventListener('click', () => skipToDecisionOrEnd());
    _dom.timerToggle.addEventListener('click', () => toggleDecisionTimer());
    if (_dom.voiceToggle) _dom.voiceToggle.addEventListener('click', () => toggleVoice());
    return _dom;
  }

  function clearTimers() {
    if (_typeTimer) { clearInterval(_typeTimer); _typeTimer = null; }
    if (_decisionTimer) { clearInterval(_decisionTimer); _decisionTimer = null; }
  }

  function syncTimerToggleBtn() {
    const cs = ensureState();
    if (_dom && _dom.timerToggle) {
      _dom.timerToggle.textContent = cs.timerEnabled ? '⏱️ Reloj: ON' : '⏱️ Reloj: OFF';
    }
    if (_dom && _dom.voiceToggle) {
      _dom.voiceToggle.textContent = cs.voiceEnabled ? '🗣️ Voz: ON' : '🗣️ Voz: OFF';
    }
  }

  function toggleVoice() {
    const cs = ensureState();
    cs.voiceEnabled = !cs.voiceEnabled;
    if (!cs.voiceEnabled) stopVoice();
    syncTimerToggleBtn();
    if (typeof save === 'function') save();
    if (cs.voiceEnabled && _active) {
      const b = _active.beats[_active.index];
      if (b && b.text) speakLine(b.speaker || 'Narrador', b.text);
    }
    return cs.voiceEnabled;
  }

  function toggleDecisionTimer() {
    const cs = ensureState();
    cs.timerEnabled = !cs.timerEnabled;
    syncTimerToggleBtn();
    if (!cs.timerEnabled && _decisionTimer) {
      clearInterval(_decisionTimer);
      _decisionTimer = null;
      if (_dom && _dom.timerWrap) _dom.timerWrap.hidden = true;
    }
    if (typeof save === 'function') save();
    return cs.timerEnabled;
  }

  function finishTypewriter() {
    if (!_active || !_active.typing) return;
    if (_typeTimer) { clearInterval(_typeTimer); _typeTimer = null; }
    _active.typing = false;
    if (_dom && _dom.text) _dom.text.textContent = _active.fullText;
    const beat = _active.beats[_active.index];
    if (beat && beat.decision && !_active.choiceMadeOnBeat) {
      showDecisionCards(beat.decision);
    }
  }

  function renderBeat() {
    if (!_active) return;
    clearTimers();
    const beat = _active.beats[_active.index];
    if (!beat) { finish(); return; }
    _active.beatStartedAt = Date.now();
    _active.choiceMadeOnBeat = false;
    _active.typing = false;
    _active.fullText = String(beat.text || '');

    const d = ensureDom();
    if (!d) return;

    d.root.dataset.mood = beat.mood || _active.scene.mood || 'barrio';
    d.impactStrip.hidden = true;
    d.impactStrip.innerHTML = '';
    d.choices.hidden = true;
    d.choices.innerHTML = '';
    d.timerWrap.hidden = true;

    if (beat.type === 'title') {
      d.titleCard.hidden = false;
      d.panel.hidden = true;
      d.titleEyebrow.textContent = beat.eyebrow || '';
      d.titleMain.textContent = beat.title || _active.scene.title;
      d.titleSub.textContent = beat.subtitle || '';
      return;
    }

    d.titleCard.hidden = true;
    d.panel.hidden = false;
    const spk = beat.speaker || 'Narrador';
    const prof = getPortraitProfile(spk);
    const isPhoneCall = !!(beat.phoneCall || (spk !== 'Jugador' && spk !== 'Narrador' && spk !== playerName() && !isSpeakerInScene(spk)));
    d.root.dataset.call = isPhoneCall ? 'phone' : 'live';
    d.panel.style.setProperty('--cine-accent', isPhoneCall ? '#25d366' : (prof.accent || '#38bdf8'));
    d.speaker.textContent = spk === 'Jugador' ? playerName() : spk;
    const baseRole = beat.role || prof.role || '';
    d.role.textContent = isPhoneCall ? `📞 Llamada CERO-TEL${baseRole ? ' · ' + baseRole : ''}` : baseRole;
    d.beatCount.textContent = `${_active.index + 1}/${_active.beats.length}`;

    if (prof.skin) {
      d.portrait.hidden = false;
      const moodIcon = isPhoneCall ? '📞' : (MOOD_ICONS[beat.mood] || '');
      d.portrait.innerHTML = buildPortraitSVG(spk, beat.mood || 'neutral')
        + (moodIcon ? `<span class="cine-portrait-mood">${moodIcon}</span>` : '');
    } else {
      d.portrait.hidden = true;
      d.portrait.innerHTML = '';
    }

    d.hintLeft.textContent = beat.decision
      ? 'Elige una decisión abajo'
      : 'Toca o pulsa Espacio para continuar';

    // Typewriter suave (en entorno headless o texto corto se muestra directo)
    const full = _active.fullText;
    speakLine(spk, full);
    if (full.length <= 2) {
      d.text.textContent = full;
      if (beat.decision) showDecisionCards(beat.decision);
      return;
    }
    _active.typing = true;
    let cursor = 0;
    d.text.textContent = '';
    _typeTimer = setInterval(() => {
      cursor += 3;
      if (cursor >= full.length) {
        finishTypewriter();
      } else {
        d.text.textContent = full.slice(0, cursor);
      }
    }, 18);
  }

  function showDecisionCards(decision) {
    if (!_active || !_dom) return;
    const d = _dom;
    const choices = (decision.choices || []).filter(Boolean);
    d.choices.innerHTML = '';
    d.choices.hidden = false;

    choices.forEach((ch, idx) => {
      const tone = TONE_META[ch.tone] || TONE_META.neutral;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cine-choice-btn';
      btn.style.setProperty('--choice-accent', tone.color);
      btn.disabled = !!ch.disabled;
      btn.innerHTML = `
        <div class="cine-choice-top">
          <span class="cine-choice-tone">${escHtml(tone.label)}</span>
          <span class="cine-choice-key">${idx + 1}</span>
        </div>
        <div class="cine-choice-label">${escHtml(ch.label)}</div>
        ${ch.meta ? `<div class="cine-choice-meta">${escHtml(ch.meta)}</div>` : ''}
      `;
      btn.addEventListener('click', () => choose(ch.id));
      d.choices.appendChild(btn);
    });

    const cs = ensureState();
    if (decision.timerSec && decision.timerSec > 0 && cs.timerEnabled && !_active.replay) {
      _decisionDuration = decision.timerSec * 1000;
      _decisionStart = Date.now();
      d.timerWrap.hidden = false;
      d.timerFill.style.width = '100%';
      d.timerLabel.textContent = `⏱️ Momento tenso · ${Math.ceil(decision.timerSec)}s`;
      _decisionTimer = setInterval(() => {
        if (!_active) { clearTimers(); return; }
        const elapsed = Date.now() - _decisionStart;
        const rem = Math.max(0, _decisionDuration - elapsed);
        const pct = clamp((rem / _decisionDuration) * 100, 0, 100);
        d.timerFill.style.width = `${pct.toFixed(1)}%`;
        d.timerLabel.textContent = `⏱️ Momento tenso · ${Math.ceil(rem / 1000)}s`;
        if (rem <= 0) {
          clearInterval(_decisionTimer);
          _decisionTimer = null;
          const fallback = choices.find(c => c.id === decision.defaultChoiceId && !c.disabled)
            || choices.find(c => !c.disabled);
          if (fallback) choose(fallback.id, true);
        }
      }, 100);
    } else {
      d.timerWrap.hidden = true;
    }
  }

  // =========================================================================
  // EJECUCIÓN DE DECISIONES (CONSECUENCIAS REALES + MEMORIA + REPLAY SEGURO)
  // =========================================================================
  function choose(choiceId, timedOut = false) {
    if (!_active) return false;
    const beat = _active.beats[_active.index];
    if (!beat || !beat.decision || _active.choiceMadeOnBeat) return false;
    const decision = beat.decision;
    const ch = (decision.choices || []).find(c => c.id === choiceId);
    if (!ch || ch.disabled) return false;

    clearTimers();
    _active.choiceMadeOnBeat = true;
    _active.lastChoice = ch;

    const cs = ensureState();
    const pills = formatEffectsToPills(ch.effects);
    let outcomeMsg = ch.reply && ch.reply.text ? ch.reply.text : '';

    // En modo replay no se duplican recompensas ni se re-resuelve la misión
    if (!_active.replay) {
      if (decision.missionId && ch.missionResId && typeof MD !== 'undefined' && typeof MD.resolve === 'function') {
        const resOut = MD.resolve(decision.missionId, ch.missionResId);
        if (resOut && !outcomeMsg) outcomeMsg = resOut;
      } else {
        applyDirectEffects(ch.effects);
        if (typeof ch.onSelect === 'function') {
          try { ch.onSelect(); } catch (_) {}
        }
      }

      if (ch.memory && ch.memory.npc) {
        recordMemory(ch.memory.npc, ch.memory.text, ch.tone || 'neutral', _active.scene.id);
      }

      const day = typeof S !== 'undefined' && Number.isFinite(S.d) ? S.d : 1;
      cs.history.unshift({
        day,
        sceneId: _active.scene.id,
        title: _active.scene.title,
        choiceId: ch.id,
        choiceLabel: ch.label,
        tone: ch.tone || 'neutral',
        timedOut: !!timedOut,
        impacts: pills.map(p => p.text)
      });
      if (cs.history.length > MAX_HISTORY) cs.history.length = MAX_HISTORY;
      if (typeof save === 'function') save();
      if (typeof NAV_HUD !== 'undefined' && typeof NAV_HUD.invalidateSharedGps === 'function') {
        try { NAV_HUD.invalidateSharedGps(); } catch (_) {}
      }
    }

    // Inyectar beat de respuesta inmediata con los pills de impacto visibles (sin texto técnico pegado al diálogo)
    if (ch.reply || pills.length) {
      const replyBeat = {
        speaker: (ch.reply && ch.reply.speaker) || beat.speaker || 'Narrador',
        mood: (ch.reply && ch.reply.mood) || 'serious',
        text: (timedOut ? '(El tiempo se agotó.)\n' : '') + (outcomeMsg || 'Tu decisión ha quedado grabada en Isla Cero.'),
        camera: beat.camera,
        _impactPills: pills
      };
      _active.beats.splice(_active.index + 1, 0, replyBeat);
    }

    _active.index += 1;
    renderBeat();

    // Mostrar banda de impacto en el beat de respuesta
    const current = _active && _active.beats[_active.index];
    if (_dom && current && Array.isArray(current._impactPills) && current._impactPills.length) {
      _dom.impactStrip.innerHTML = current._impactPills
        .map(p => `<span class="cine-impact-pill ${escHtml(p.cls || '')}">${escHtml(p.text)}</span>`)
        .join('');
      _dom.impactStrip.hidden = false;
    }
    return true;
  }

  function advance() {
    if (!_active) return false;
    if (_active.typing) { finishTypewriter(); return true; }
    const beat = _active.beats[_active.index];
    if (beat && beat.decision && !_active.choiceMadeOnBeat) return false;
    _active.index += 1;
    if (_active.index >= _active.beats.length) {
      finish();
    } else {
      renderBeat();
    }
    return true;
  }

  function skipToDecisionOrEnd() {
    if (!_active) return;
    if (_active.typing) finishTypewriter();
    const curBeat = _active.beats[_active.index];
    if (curBeat && curBeat.decision && !_active.choiceMadeOnBeat) {
      if (typeof toast === 'function') toast('⚖️ Debes tomar esta decisión para continuar la escena.');
      return;
    }
    // Buscar la próxima decisión pendiente en la escena
    for (let i = _active.index + 1; i < _active.beats.length; i++) {
      if (_active.beats[i] && _active.beats[i].decision) {
        _active.index = i;
        renderBeat();
        return;
      }
    }
    finish();
  }

  function finish() {
    if (!_active) return;
    clearTimers();
    stopVoice();
    const finished = _active;
    _active = null;

    const cs = ensureState();
    if (!finished.replay) {
      cs.seen[finished.scene.id] = {
        day: typeof S !== 'undefined' && Number.isFinite(S.d) ? S.d : 1,
        choice: finished.lastChoice ? finished.lastChoice.id : null
      };
      if (typeof save === 'function') save();
    }

    if (typeof document !== 'undefined') {
      document.body.classList.remove('cinematic-active');
      if (_dom && _dom.root) {
        _dom.root.classList.remove('open');
        _dom.root.hidden = true;
      }
      if (_keyHandler) {
        window.removeEventListener('keydown', _keyHandler, true);
        _keyHandler = null;
      }
    }

    if (typeof HUD_MANAGER !== 'undefined' && typeof HUD_MANAGER.sync === 'function') {
      try { HUD_MANAGER.sync(); } catch (_) {}
    }

    if (typeof finished.onDone === 'function') {
      try { finished.onDone(finished.lastChoice || null); } catch (_) {}
    }

    if (_queue.length > 0) {
      const next = _queue.shift();
      play(next.sceneOrId, next.opts);
    }
  }

  function bindKeys() {
    if (typeof window === 'undefined') return;
    if (_keyHandler) window.removeEventListener('keydown', _keyHandler, true);
    _keyHandler = (e) => {
      if (!_active) return;
      const k = e.key;
      if (k === ' ' || k === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        advance();
      } else if (k >= '1' && k <= '4') {
        const beat = _active.beats[_active.index];
        if (beat && beat.decision && !_active.choiceMadeOnBeat) {
          const ch = (beat.decision.choices || [])[Number(k) - 1];
          if (ch && !ch.disabled) {
            e.preventDefault();
            e.stopPropagation();
            choose(ch.id);
          }
        }
      } else if (k === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        skipToDecisionOrEnd();
      }
    };
    window.addEventListener('keydown', _keyHandler, true);
  }

  // =========================================================================
  // API PÚBLICA
  // =========================================================================
  function play(sceneOrId, opts = {}) {
    const scene = typeof sceneOrId === 'string' ? SCENES[sceneOrId] : sceneOrId;
    if (!scene || typeof scene.buildBeats !== 'function') return false;
    if (_active) {
      _queue.push({ sceneOrId: scene, opts });
      return true;
    }
    const beats = scene.buildBeats();
    if (!Array.isArray(beats) || !beats.length) return false;

    // Cerrar diálogo/pie/scrim abiertos para que la cinemática respire limpia sobre el mundo 3D
    if (typeof closeDlg === 'function') {
      try { closeDlg(); } catch (_) {}
    }
    if (typeof document !== 'undefined') {
      ['pie', 'dlg', 'scrim'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.hidden = true;
      });
    }

    _active = {
      scene,
      beats: beats.slice(),
      index: 0,
      replay: !!opts.replay,
      onDone: opts.onDone || null,
      beatStartedAt: Date.now(),
      typing: false,
      fullText: '',
      choiceMadeOnBeat: false,
      lastChoice: null
    };

    const d = ensureDom();
    if (d) {
      d.badge.textContent = scene.badge || 'CINEMÁTICA';
      d.sceneTitle.textContent = scene.title || 'Isla Cero';
      syncTimerToggleBtn();
      d.root.hidden = false;
      requestAnimationFrame(() => d.root.classList.add('open'));
      document.body.classList.add('cinematic-active');
      bindKeys();
    }

    if (typeof HUD_MANAGER !== 'undefined' && typeof HUD_MANAGER.sync === 'function') {
      try { HUD_MANAGER.sync(); } catch (_) {}
    }

    renderBeat();
    return true;
  }

  function playOnce(sceneId, opts = {}) {
    const cs = ensureState();
    if (cs.seen[sceneId] && !opts.force) {
      if (typeof opts.onDone === 'function') {
        try { opts.onDone(null); } catch (_) {}
      }
      return false;
    }
    return play(sceneId, opts);
  }

  function playMissionIntro(missionId, opts = {}) {
    const scene = buildMissionIntroScene(missionId);
    if (!scene) return false;
    return play(scene, opts);
  }

  function playEpilogue(epilogueId, opts = {}) {
    const scene = EPILOGUE_SCENES[epilogueId];
    if (!scene) return false;
    return play(scene, opts);
  }

  function playMissionDecision(missionId, opts = {}) {
    const scene = buildMissionScene(missionId);
    if (!scene) return false;
    return play(scene, opts);
  }

  function isActive() {
    return !!_active;
  }

  function getActive() {
    return _active;
  }

  function listScenes() {
    const cs = ensureState();
    return Object.values(SCENES).map(s => ({
      id: s.id,
      chapter: s.chapter,
      badge: s.badge,
      title: s.title,
      seen: !!cs.seen[s.id],
      seenDay: cs.seen[s.id] ? cs.seen[s.id].day : null
    }));
  }

  function getState() {
    return ensureState();
  }

  function reset() {
    clearTimers();
    _memoryTimers.forEach(t => clearTimeout(t));
    _memoryTimers = [];
    _queue = [];
    if (_active) {
      _active = null;
      if (typeof document !== 'undefined') {
        document.body.classList.remove('cinematic-active');
        if (_dom && _dom.root) {
          _dom.root.classList.remove('open');
          _dom.root.hidden = true;
        }
      }
    }
  }

  return {
    SCENES,
    MISSION_INTROS,
    EPILOGUE_SCENES,
    PORTRAIT_PROFILES,
    TONE_META,
    play,
    playOnce,
    playMissionIntro,
    playEpilogue,
    playMissionDecision,
    advance,
    choose,
    skipToDecisionOrEnd,
    finish,
    isActive,
    getActive,
    isSpeakerInScene,
    getCameraPose,
    get2DCamera,
    recordMemory,
    toggleDecisionTimer,
    toggleVoice,
    listScenes,
    getState,
    reset
  };
})();

if (typeof window !== 'undefined') {
  window.CINEMATICS = CINEMATICS;
}
