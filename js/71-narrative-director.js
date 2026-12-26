// ISLA CERO — 71: NARRATIVE_DIRECTOR v1 — Director Narrativo Emergente
// Conecta WORLD_NEXUS (qué pasa) y STRATEGIC_NPC / LIFE / NPC_MIND (qué quieren los NPCs)
// para detectar fricciones humanas, sostener arcos multi-día sin final prefijado y
// registrar memoria emocional, promesas y secretos activos con consecuencias persistentes.

var NARRATIVE_DIRECTOR = (() => {
  const VERSION = 1;
  const MAX_PLAYER_ARCS = 3;
  const MAX_WORLD_ARCS = 4;
  const FAMILY_COOLDOWN_DAYS = 14;
  const MIN_DAYS_BETWEEN_CROSSROADS = 2;
  const MAX_EMOTIONAL_MEMORY = 24;
  const MAX_CHRONICLE = 80;

  let _subscribed = false;
  let _slowAcc = 0;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function currentDay() {
    return typeof S !== 'undefined' && Number.isFinite(Number(S.d)) ? Number(S.d) : 1;
  }

  function defaultState() {
    return {
      version: VERSION,
      nextId: 1,
      lastDailyD: 0,
      psychology: {},
      promises: [],
      secrets: {},
      arcs: [],
      encounters: [],
      chronicle: [],
      cooldowns: {},
      signals: [],
      investments: []
    };
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultState();
    if (!S.narrative || typeof S.narrative !== 'object') {
      S.narrative = defaultState();
    }
    const st = S.narrative;
    st.version = VERSION;
    if (!Number.isInteger(st.nextId) || st.nextId < 1) st.nextId = 1;
    if (!Number.isFinite(st.lastDailyD)) st.lastDailyD = 0;
    if (!st.psychology || typeof st.psychology !== 'object') st.psychology = {};
    if (!Array.isArray(st.promises)) st.promises = [];
    if (!st.secrets || typeof st.secrets !== 'object') st.secrets = {};
    if (!Array.isArray(st.arcs)) st.arcs = [];
    if (!Array.isArray(st.encounters)) st.encounters = [];
    if (!Array.isArray(st.chronicle)) st.chronicle = [];
    if (!st.cooldowns || typeof st.cooldowns !== 'object') st.cooldowns = {};
    if (!Array.isArray(st.signals)) st.signals = [];
    if (!Array.isArray(st.investments)) st.investments = [];
    seedSecretsFromProfiles(st);
    return st;
  }

  function nextId(st, prefix) {
    return `${prefix}_${st.nextId++}`;
  }

  // =========================================================================
  // 1. CAPA PSICOLÓGICA PROFUNDA (Memoria emocional, deudas morales, lealtad)
  // =========================================================================
  function getPsych(npcName) {
    const st = ensure();
    const key = String(npcName || '').trim();
    if (!key) return null;
    if (!st.psychology[key]) {
      st.psychology[key] = {
        emotionalDebt: {},
        loyalty: {},
        jealousy: {},
        moralStress: 0,
        avoiding: {},
        contradictions: [],
        emotionalMemory: []
      };
    }
    const p = st.psychology[key];
    if (!p.emotionalDebt) p.emotionalDebt = {};
    if (!p.loyalty) p.loyalty = {};
    if (!p.jealousy) p.jealousy = {};
    if (!p.avoiding) p.avoiding = {};
    if (!Number.isFinite(p.moralStress)) p.moralStress = 0;
    if (!Array.isArray(p.contradictions)) p.contradictions = [];
    if (!Array.isArray(p.emotionalMemory)) p.emotionalMemory = [];
    return p;
  }

  function recordEmotionalMemory(npcName, otherName, tag, intensity, summary) {
    const p = getPsych(npcName);
    if (!p) return null;
    const st = ensure();
    const entry = {
      id: nextId(st, 'em'),
      day: currentDay(),
      other: otherName || 'Jugador',
      tag: tag || 'evento',
      intensity: clamp(Number(intensity) || 10, -100, 100),
      summary: String(summary || '')
    };
    p.emotionalMemory.unshift(entry);
    if (p.emotionalMemory.length > MAX_EMOTIONAL_MEMORY) {
      p.emotionalMemory.length = MAX_EMOTIONAL_MEMORY;
    }
    return entry;
  }

  function adjustEmotionalDebt(npcName, otherName, delta, reason) {
    const p = getPsych(npcName);
    if (!p) return 0;
    const target = otherName || 'Jugador';
    p.emotionalDebt[target] = clamp((Number(p.emotionalDebt[target]) || 0) + (Number(delta) || 0), -100, 100);
    if (reason) recordEmotionalMemory(npcName, target, delta >= 0 ? 'deuda_moral_favor' : 'deuda_moral_agravio', delta, reason);
    return p.emotionalDebt[target];
  }

  function adjustLoyalty(npcName, otherName, delta, reason) {
    const p = getPsych(npcName);
    if (!p) return 0;
    const target = otherName || 'Jugador';
    p.loyalty[target] = clamp((Number(p.loyalty[target]) || 0) + (Number(delta) || 0), -100, 100);
    if (reason) recordEmotionalMemory(npcName, target, delta >= 0 ? 'lealtad' : 'traicion', delta, reason);
    return p.loyalty[target];
  }

  function adjustJealousy(npcName, otherName, delta) {
    const p = getPsych(npcName);
    if (!p) return 0;
    const target = otherName || 'Jugador';
    p.jealousy[target] = clamp((Number(p.jealousy[target]) || 0) + (Number(delta) || 0), 0, 100);
    return p.jealousy[target];
  }

  function recordContradiction(npcName, claimed, actual) {
    const p = getPsych(npcName);
    if (!p) return null;
    const st = ensure();
    const item = {
      id: nextId(st, 'ctr'),
      claimed: String(claimed || ''),
      actual: String(actual || ''),
      day: currentDay(),
      exposed: false
    };
    p.contradictions.unshift(item);
    if (p.contradictions.length > 10) p.contradictions.length = 10;
    p.moralStress = clamp(p.moralStress + 15, 0, 100);
    return item;
  }

  function syncRel(npcName, relDelta, trustDelta, resentDelta) {
    if (typeof addR === 'function' && relDelta) addR(npcName, relDelta);
    if (typeof LIFE !== 'undefined' && typeof LIFE.adjustRel === 'function') {
      try {
        LIFE.adjustRel(npcName, 'Jugador', {
          aff: relDelta || 0,
          trust: trustDelta || 0,
          resent: resentDelta || 0
        });
      } catch (e) { /* aislar firmas alternativas */ }
    }
  }

  function emitNexus(signal, payload) {
    if (typeof WORLD_NEXUS !== 'undefined' && typeof WORLD_NEXUS.emit === 'function') {
      try {
        return WORLD_NEXUS.emit(signal, Object.assign({ playerInvolved: true }, payload || {}));
      } catch (e) { /* noop */ }
    }
    return null;
  }

  function sendChat(from, text) {
    if (!from || !text) return;
    if (typeof msg === 'function') {
      try { msg(from, text); return; } catch (e) { /* fallback */ }
    }
    if (typeof LIFE !== 'undefined' && typeof LIFE.syncIncomingMsg === 'function') {
      try { LIFE.syncIncomingMsg(from, text); return; } catch (e) { /* fallback */ }
    }
    if (typeof S !== 'undefined' && S.life && S.life.chats) {
      const tid = 'dm_' + String(from).toLowerCase().replace(/[^a-z0-9]+/g, '_');
      const cur = S.life.chats[tid];
      const th = (cur && !Array.isArray(cur) && Array.isArray(cur.msgs))
        ? cur
        : (S.life.chats[tid] = { id: tid, name: from, isGroup: false, members: [from], msgs: [], unread: 0, lastD: currentDay(), lastT: (S && S.t) || 0, blocked: 0 });
      th.msgs.push({ from, text, d: currentDay(), h: Math.floor(((S && S.t) || 0) / 60), m: Math.floor(((S && S.t) || 0) % 60) });
      th.msgs = th.msgs.slice(-30);
      th.unread = (th.unread || 0) + 1;
      th.lastD = currentDay();
    }
  }

  function publishRumorOrNews(npcName, text, newsTitle, newsCat) {
    if (typeof LIFE !== 'undefined') {
      if (typeof LIFE.spreadRumor === 'function' && text) {
        try { LIFE.spreadRumor(npcName, text); } catch (e) { /* noop */ }
      } else if (typeof S !== 'undefined' && S.life && Array.isArray(S.life.rumors) && text) {
        S.life.rumors.unshift({
          id: `nr_${Date.now()}_${Math.floor(Math.random() * 999)}`,
          origin: npcName,
          currentText: text,
          knownBy: [npcName, 'Jugador'],
          d: currentDay()
        });
      }
      if (newsTitle && typeof LIFE.publishArticle === 'function') {
        try {
          LIFE.publishArticle(newsCat || 'local', newsTitle, text, `nar_${currentDay()}_${newsTitle.slice(0, 14)}`);
        } catch (e) { /* noop */ }
      }
    }
  }

  function findNpc(name) {
    const pool = (typeof NP !== 'undefined' ? NP : []).concat(typeof AM !== 'undefined' ? AM : []);
    return pool.find(p => p && p.n === name && p.t !== 'dog' && !p.dead) || null;
  }

  // =========================================================================
  // 2. PROMESAS Y COMPROMISOS
  // =========================================================================
  function createPromise(from, to, kind, summary, dueDay, stakes) {
    const st = ensure();
    const pr = {
      id: nextId(st, 'pr'),
      from: from || 'Jugador',
      to: to || 'Jugador',
      kind: kind || 'favor',
      summary: String(summary || ''),
      createdDay: currentDay(),
      dueDay: Number.isFinite(Number(dueDay)) ? Number(dueDay) : currentDay() + 5,
      stakes: String(stakes || ''),
      status: 'active'
    };
    st.promises.unshift(pr);
    if (st.promises.length > 60) st.promises.length = 60;
    return pr;
  }

  function resolvePromise(promiseId, status, note) {
    const st = ensure();
    const pr = st.promises.find(p => p && p.id === promiseId);
    if (!pr || pr.status !== 'active') return null;
    pr.status = status;
    pr.resolvedDay = currentDay();
    if (note) pr.note = note;

    const npc = pr.from === 'Jugador' ? pr.to : pr.from;
    if (status === 'kept') {
      adjustLoyalty(npc, 'Jugador', 15, `Cumplió el compromiso: ${pr.summary}`);
      syncRel(npc, 4, 8, -4);
      emitNexus('narrative:promise_kept', { sourceId: pr.id, summary: `Compromiso cumplido: ${pr.summary}`, data: { promiseId: pr.id, npc } });
    } else if (status === 'broken') {
      adjustLoyalty(npc, 'Jugador', -25, `Rompió el compromiso: ${pr.summary}`);
      adjustEmotionalDebt(npc, 'Jugador', pr.from === 'Jugador' ? -20 : 20, `Incumplimiento: ${pr.summary}`);
      syncRel(npc, -6, -12, 12);
      emitNexus('narrative:promise_broken', { sourceId: pr.id, summary: `Compromiso roto: ${pr.summary}`, data: { promiseId: pr.id, npc } });
    }
    return pr;
  }

  function checkPromisesDaily() {
    const st = ensure();
    const today = currentDay();
    for (const pr of st.promises) {
      if (!pr || pr.status !== 'active') continue;
      if (today > pr.dueDay) {
        resolvePromise(pr.id, 'broken', `Venció el día ${pr.dueDay} sin cumplirse.`);
      }
    }
  }

  // =========================================================================
  // 3. SECRETOS ACTIVOS (hidratados desde LIFE_NPC_PROFILES + dinámicos)
  // =========================================================================
  function seedSecretsFromProfiles(st) {
    if (typeof LIFE_NPC_PROFILES === 'undefined') return;
    Object.entries(LIFE_NPC_PROFILES).forEach(([npcName, prof]) => {
      if (!prof || !prof.secret) return;
      const sid = `sec_prof_${npcName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
      if (!st.secrets[sid]) {
        st.secrets[sid] = {
          id: sid,
          holder: npcName,
          kind: 'profile_secret',
          summary: prof.secret,
          visibility: 'hidden',
          knownBy: [npcName],
          evidenceLevel: 0,
          createdDay: currentDay(),
          lastChangeDay: currentDay()
        };
      }
    });
  }

  function registerSecret(holder, kind, summary, customId) {
    const st = ensure();
    const id = customId || nextId(st, 'sec');
    if (st.secrets[id]) return st.secrets[id];
    const sec = {
      id,
      holder,
      kind: kind || 'personal',
      summary: String(summary || ''),
      visibility: 'hidden',
      knownBy: [holder],
      evidenceLevel: 0,
      createdDay: currentDay(),
      lastChangeDay: currentDay()
    };
    st.secrets[id] = sec;
    return sec;
  }

  function advanceSecret(secretId, evidenceGain, knower) {
    const st = ensure();
    const sec = st.secrets[secretId];
    if (!sec) return null;
    sec.evidenceLevel = clamp((sec.evidenceLevel || 0) + (Number(evidenceGain) || 0), 0, 100);
    if (knower && !sec.knownBy.includes(knower)) sec.knownBy.push(knower);
    const prev = sec.visibility;
    if (sec.evidenceLevel >= 85) sec.visibility = 'exposed';
    else if (sec.evidenceLevel >= 50) sec.visibility = 'suspected';
    else if (sec.evidenceLevel >= 20) sec.visibility = 'clue';
    if (sec.visibility !== prev) sec.lastChangeDay = currentDay();
    if (sec.visibility === 'exposed' && prev !== 'exposed') {
      const p = getPsych(sec.holder);
      if (p) p.moralStress = clamp(p.moralStress + 25, 0, 100);
      emitNexus('narrative:secret_exposed', {
        sourceId: sec.id,
        summary: `Secreto expuesto de ${sec.holder}: ${sec.summary}`,
        data: { secretId: sec.id, holder: sec.holder }
      });
    }
    return sec;
  }

  // =========================================================================
  // 4. UTILIDADES DE ARCOS Y ENCUENTROS
  // =========================================================================
  function activeArcs(scope) {
    const st = ensure();
    return st.arcs.filter(a => a && a.stage !== 'resolved' && a.stage !== 'aftermath' && (!scope || a.scope === scope));
  }

  function hasActiveFamily(family) {
    return activeArcs().some(a => a.family === family);
  }

  function familyOnCooldown(family) {
    const st = ensure();
    const until = st.cooldowns[family] || 0;
    return currentDay() < until;
  }

  function canStartPlayerArc(family) {
    if (hasActiveFamily(family)) return false;
    if (familyOnCooldown(family)) return false;
    return activeArcs('player').length < MAX_PLAYER_ARCS;
  }

  function canStartWorldArc(family) {
    if (activeArcs('world').some(a => a.family === family)) return false;
    const st = ensure();
    const cdKey = `world:${family}`;
    if (currentDay() < (st.cooldowns[cdKey] || 0)) return false;
    return activeArcs('world').length < MAX_WORLD_ARCS;
  }

  function createArc({ family, scope = 'player', cast = {}, refs = {}, summary = '', expiresIn = 12 }) {
    const st = ensure();
    const today = currentDay();
    const arc = {
      id: nextId(st, 'arc'),
      family,
      scope,
      stage: 'seed',
      cast,
      refs,
      tension: 20,
      startedDay: today,
      stageDay: today,
      lastCrossroadsDay: 0,
      expiresDay: today + expiresIn,
      beats: [{ day: today, stage: 'seed', summary: summary || `Inicio de arco ${family}`, actor: cast.lead || 'Sistema', choiceId: null }],
      outcome: null
    };
    st.arcs.unshift(arc);
    emitNexus('narrative:arc_started', {
      sourceId: arc.id,
      district: refs.district || 'barrio',
      summary: summary || `Nueva historia emergente: ${family}`,
      data: { arcId: arc.id, family, lead: cast.lead }
    });
    return arc;
  }

  function addBeat(arc, stage, summary, actor, choiceId) {
    arc.stage = stage;
    arc.stageDay = currentDay();
    arc.beats.push({
      day: currentDay(),
      stage,
      summary: String(summary || ''),
      actor: actor || arc.cast.lead || 'Sistema',
      choiceId: choiceId || null
    });
  }

  function createEncounter(arc, npc, title, prompt, choices, expiresIn = 4, channel = 'dialogue') {
    const st = ensure();
    // Evitar duplicados pendientes en el mismo arco
    const existing = st.encounters.find(e => e && e.arcId === arc.id && (e.status === 'pending' || e.status === 'presented'));
    if (existing) return existing;
    const today = currentDay();
    const enc = {
      id: nextId(st, 'enc'),
      arcId: arc.id,
      npc,
      channel,
      title,
      prompt,
      choices,
      createdDay: today,
      expiresDay: today + expiresIn,
      status: 'pending'
    };
    st.encounters.unshift(enc);
    arc.lastCrossroadsDay = today;
    return enc;
  }

  function finishArc(arc, code, summary) {
    const st = ensure();
    arc.stage = 'resolved';
    arc.stageDay = currentDay();
    arc.outcome = { code, summary, day: currentDay() };
    const cdKey = arc.scope === 'world' ? `world:${arc.family}` : arc.family;
    st.cooldowns[cdKey] = currentDay() + FAMILY_COOLDOWN_DAYS;
    st.chronicle.unshift({
      arcId: arc.id,
      family: arc.family,
      scope: arc.scope || 'player',
      lead: arc.cast.lead,
      code,
      summary,
      startedDay: arc.startedDay,
      resolvedDay: currentDay()
    });
    if (st.chronicle.length > MAX_CHRONICLE) st.chronicle.length = MAX_CHRONICLE;

    // Cerrar encuentros pendientes del arco
    st.encounters.forEach(e => {
      if (e && e.arcId === arc.id && (e.status === 'pending' || e.status === 'presented')) {
        e.status = 'resolved';
      }
    });

    emitNexus(arc.scope === 'world' ? 'narrative:world_arc_resolved' : 'narrative:arc_resolved', {
      sourceId: arc.id,
      district: arc.refs.district || 'barrio',
      playerInvolved: arc.scope !== 'world',
      summary,
      data: { arcId: arc.id, family: arc.family, scope: arc.scope, code, lead: arc.cast.lead }
    });
    if (typeof save === 'function') {
      try { save(); } catch (e) { /* noop */ }
    }
  }

  // =========================================================================
  // 5. ACCIONES EXPLÍCITAS DEL JUGADOR QUE ALIMENTAN HISTORIAS
  // =========================================================================
  function registerNpcDebt(npcName, amount, dueDay, direction = 'npc_owes_player') {
    const st = ensure();
    const amt = Math.max(1, Math.floor(Number(amount) || 0));
    const due = Number.isFinite(Number(dueDay)) ? Number(dueDay) : currentDay() + 4;
    const from = direction === 'npc_owes_player' ? npcName : 'Jugador';
    const to = direction === 'npc_owes_player' ? 'Jugador' : npcName;
    const pr = createPromise(from, to, 'loan_repay', `Devolver $${amt} prestados`, due, `$${amt} y confianza mutua`);
    pr.amount = amt;
    pr.direction = direction;
    if (direction === 'npc_owes_player' && typeof S !== 'undefined') {
      S.m = Math.max(0, (Number(S.m) || 0) - amt);
      const npc = findNpc(npcName);
      if (npc && npc.L) npc.L.m = (Number(npc.L.m) || 0) + amt;
    }
    return pr;
  }

  function investInNpcBusiness(bizId, amount) {
    const st = ensure();
    const businesses = typeof S !== 'undefined' && S.bizEco && S.bizEco.businesses;
    const biz = businesses && businesses[bizId];
    const amt = Math.max(10, Math.floor(Number(amount) || 0));
    if (!biz || biz.owner === 'Jugador') return { ok: false, msg: 'No se encontró un negocio de NPC válido para respaldar.' };
    if (typeof S !== 'undefined' && (Number(S.m) || 0) < amt) return { ok: false, msg: `Necesitas $${amt} en efectivo.` };

    if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - amt);
    biz.cash = (Number(biz.cash) || 0) + amt;
    const pr = createPromise(
      biz.owner,
      'Jugador',
      'partnership',
      `Reconocer participación y devolver respaldo de $${amt} en ${biz.name || bizId}`,
      currentDay() + 10,
      `Sociedad en ${biz.name || bizId}`
    );
    const inv = {
      id: nextId(st, 'inv'),
      bizId,
      owner: biz.owner,
      bizName: biz.name || bizId,
      amount: amt,
      initialCash: biz.cash,
      day: currentDay(),
      promiseId: pr.id,
      status: 'active'
    };
    st.investments.unshift(inv);
    adjustEmotionalDebt(biz.owner, 'Jugador', 30, `Rescataste ${biz.name || bizId} con $${amt}.`);
    adjustLoyalty(biz.owner, 'Jugador', 18, `Confianza por apoyo financiero en ${biz.name || bizId}.`);
    syncRel(biz.owner, 6, 10, -4);
    emitNexus('narrative:business_rescued', {
      sourceId: bizId,
      district: biz.dist || 'barrio',
      summary: `El jugador invirtió $${amt} para rescatar ${biz.name || bizId} (${biz.owner}).`,
      data: { bizId, owner: biz.owner, amount: amt, investmentId: inv.id }
    });
    return { ok: true, investment: inv, promise: pr, msg: `Respaldaste ${biz.name || bizId} con $${amt}. ${biz.owner} prometió reconocerte como socio.` };
  }

  // =========================================================================
  // 6. DETECTOR DE FRICCIONES (3 FAMILIAS PILOTO COMPLETAS)
  // =========================================================================
  function detectAprendiz(st) {
    if (!canStartPlayerArc('el_aprendiz')) return null;
    if (typeof S === 'undefined') return null;

    const businesses = (S.bizEco && S.bizEco.businesses) || {};
    const chinoBiz = Object.values(businesses).find(b => b && b.owner === 'Chino, mecánico' && b.status === 'open') || null;
    const worksWithChino = S.job === 'taller'
      || (S.st && chinoBiz && S.st.jobEmployer === chinoBiz.id)
      || (Number(S.shifts || 0) >= 3 && !!chinoBiz);
    const hasOffer = !!(S.bizEco && S.bizEco.playerCareer && S.bizEco.playerCareer.offer);
    if (!worksWithChino && !hasOffer) return null;

    const lead = 'Chino, mecánico';
    const sec = registerSecret(
      lead,
      'financial_strain',
      'El taller acumula facturas atrasadas de repuestos y Chino intenta ocultarlo para no perder respeto.',
      'sec_chino_taller_crisis'
    );
    advanceSecret(sec.id, 25, 'Jugador');
    const arc = createArc({
      family: 'el_aprendiz',
      scope: 'player',
      cast: { lead, rival: 'Taller Pesado del Sur', ally: 'Vecina Carmen', witness: 'Mateo, sindicalista' },
      refs: { bizId: chinoBiz ? chinoBiz.id : 'taller', secretId: sec.id, district: 'barrio' },
      summary: 'Trabajando junto a Chino, empiezas a notar tensiones económicas que intenta disimular en el taller.',
      expiresIn: 14
    });
    sendChat(lead, 'Oye, gracias por echar la mano en el taller. Si ves facturas en la mesa no te preocupes, yo tengo eso controlado.');
    return arc;
  }

  function detectDeudaPeligrosa(st) {
    if (!canStartPlayerArc('deuda_peligrosa')) return null;
    if (typeof S === 'undefined') return null;

    // Caso A: Préstamo vencido en NPC_SOCIAL (jugador debe a NPC)
    const loans = (S.npcSocial && Array.isArray(S.npcSocial.playerLoans)) ? S.npcSocial.playerLoans : [];
    const overdueSocial = loans.find(l => l && (l.status === 'overdue' || (l.status === 'active' && currentDay() > l.dueDay)) && (l.remaining || 0) > 0);
    if (overdueSocial) {
      const lead = overdueSocial.npc;
      const p = getPsych(lead);
      if (p) p.avoiding.Jugador = true;
      const arc = createArc({
        family: 'deuda_peligrosa',
        scope: 'player',
        cast: { lead, witness: 'Vecina Carmen' },
        refs: { loanNpc: lead, amount: overdueSocial.remaining, direction: 'player_owes_npc', district: 'barrio' },
        summary: `Tu deuda de $${overdueSocial.remaining} con ${lead} venció y la tensión empieza a notarse en el barrio.`,
        expiresIn: 10
      });
      sendChat(lead, `Mano, quedamos en que me resolvías esos $${overdueSocial.remaining}. La gente ya me pregunta si todo bien contigo.`);
      return arc;
    }

    // Caso B: Promesa de préstamo donde un NPC le debe al jugador y venció
    const brokenNpcLoan = st.promises.find(pr => pr && pr.kind === 'loan_repay' && pr.direction === 'npc_owes_player' && (pr.status === 'broken' || (pr.status === 'active' && currentDay() > pr.dueDay)));
    if (brokenNpcLoan) {
      const lead = brokenNpcLoan.from;
      const p = getPsych(lead);
      if (p) p.avoiding.Jugador = true;
      const arc = createArc({
        family: 'deuda_peligrosa',
        scope: 'player',
        cast: { lead, witness: 'Yeyo, ambulante' },
        refs: { promiseId: brokenNpcLoan.id, amount: brokenNpcLoan.amount || 30, direction: 'npc_owes_player', district: 'barrio' },
        summary: `${lead} no devolvió los $${brokenNpcLoan.amount || 30} a tiempo y empezó a evitar cruzarse contigo.`,
        expiresIn: 10
      });
      publishRumorOrNews('Yeyo, ambulante', `Dicen por el barrio que ${lead} anda esquivando a quien le prestó dinero.`, null);
      return arc;
    }
    return null;
  }

  function detectSocioDesleal(st) {
    if (!canStartPlayerArc('socio_desleal')) return null;
    if (typeof S === 'undefined') return null;

    const businesses = (S.bizEco && S.bizEco.businesses) || {};
    const inv = st.investments.find(item => {
      if (!item || item.status !== 'active') return false;
      const biz = businesses[item.bizId];
      if (!biz || biz.status !== 'open') return false;
      const grewEnough = (Number(biz.cash) || 0) >= Math.max(item.initialCash + 60, 220);
      const daysPassed = currentDay() - item.day >= 3;
      return grewEnough && daysPassed;
    });
    if (!inv) return null;

    const biz = businesses[inv.bizId];
    const lead = inv.owner;
    recordContradiction(
      lead,
      `Prometió reconocerte como socio en ${inv.bizName}`,
      'Registra las nuevas ganancias solo a su nombre tras superar la crisis'
    );
    const sec = registerSecret(
      lead,
      'unfair_exclusion',
      `${lead} planea apartar al jugador de las ganancias de ${inv.bizName} ahora que el negocio levantó.`,
      `sec_exclusion_${inv.bizId}`
    );
    advanceSecret(sec.id, 40, 'Sofía, periodista');
    const arc = createArc({
      family: 'socio_desleal',
      scope: 'player',
      cast: { lead, ally: 'Lic. Vargas', witness: 'Sofía, periodista' },
      refs: { bizId: inv.bizId, investmentId: inv.id, promiseId: inv.promiseId, secretId: sec.id, district: biz.dist || 'barrio' },
      summary: `${inv.bizName} prosperó gracias a tu respaldo, pero ${lead} empezó a cerrar las cuentas sin consultarte.`,
      expiresIn: 12
    });
    sendChat('Sofía, periodista', `Oye, me llegó un dato: en ${inv.bizName} están moviendo buena caja, pero tu nombre no figura en ningún acuerdo. Habla con ${lead}.`);
    return arc;
  }

  function detectUltimaOportunidad(st) {
    if (!canStartPlayerArc('ultima_oportunidad') || typeof S === 'undefined') return null;
    const pool = (typeof NP !== 'undefined' ? NP : []).concat(typeof AM !== 'undefined' ? AM : []);
    const struggling = pool.find(p => p && p.n && p.t !== 'dog' && !p.dead && (
      (p.L && ((Number(p.L.m) || 0) < 15 || (Number(p.L.h) || 100) < 28)) ||
      (S.npcMind && S.npcMind.agents && S.npcMind.agents[p.n] && S.npcMind.agents[p.n].needs && S.npcMind.agents[p.n].needs.hambre < 30)
    ));
    if (!struggling) return null;

    const lead = struggling.n;
    const arc = createArc({
      family: 'ultima_oportunidad',
      scope: 'player',
      cast: { lead, ally: 'Vecina Carmen', rival: 'Administradora Lucía' },
      refs: { district: struggling.district || 'barrio', reliefCost: 45 },
      summary: `${lead} y su hogar están al borde del desalojo tras días sin poder cubrir gastos básicos.`,
      expiresIn: 10
    });
    sendChat('Vecina Carmen', `Oye, ${lead} está a punto de perder su techo por unos atrasos. Si pasas por ahí, dale una vuelta.`);
    return arc;
  }

  function detectVecinoSospechoso(st) {
    if (!canStartPlayerArc('vecino_sospechoso') || typeof S === 'undefined') return null;
    const activeSec = Object.values(st.secrets).find(sec => sec && sec.holder && (sec.kind === 'illegal_activity' || sec.kind === 'profile_secret') && sec.visibility !== 'exposed' && (sec.evidenceLevel || 0) >= 25);
    const hasCrimCue = S.ev === 'redada' || (S.crim && (S.crim.heat || 0) >= 15);
    if (!activeSec && !hasCrimCue) return null;

    const lead = activeSec ? activeSec.holder : 'Mikey';
    const sec = activeSec || registerSecret(lead, 'illegal_activity', `${lead} mueve mercancía nocturna fuera de registro en Barrio Sur.`, `sec_susp_${lead.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`);
    advanceSecret(sec.id, 20, 'Jugador');
    recordContradiction(lead, 'Dice que solo trabaja turnos normales de día', 'Fue visto moviendo cajas y efectivo en horarios de apagón');
    const arc = createArc({
      family: 'vecino_sospechoso',
      scope: 'player',
      cast: { lead, ally: 'Sargento Ortiz', witness: 'Sofía, periodista' },
      refs: { secretId: sec.id, district: 'barrio' },
      summary: `${lead} empezó a comportarse de forma extraña y sus horarios contradicen lo que cuenta a los vecinos.`,
      expiresIn: 12
    });
    sendChat('Sofía, periodista', `¿Has notado lo raro que anda ${lead} últimamente? Sus cuentas no cuadran con lo que dice.`);
    return arc;
  }

  function detectImperioCaido(st) {
    if (!canStartPlayerArc('imperio_caido') || typeof S === 'undefined') return null;
    const businesses = (S.bizEco && S.bizEco.businesses) || {};
    const failing = Object.values(businesses).find(b => b && b.status === 'open' && b.owner && b.owner !== 'Jugador' && (Number(b.cash) || 0) <= 45 && !st.investments.some(i => i.bizId === b.id && i.status === 'active'));
    if (!failing) return null;

    const lead = failing.owner;
    const arc = createArc({
      family: 'imperio_caido',
      scope: 'player',
      cast: { lead, rival: 'Lic. Vargas', witness: 'Doña Rosa' },
      refs: { bizId: failing.id, bizName: failing.name || failing.id, district: failing.dist || 'barrio' },
      summary: `${lead} está a punto de perder ${failing.name || failing.id} por falta de liquidez y los acreedores ya rondan el local.`,
      expiresIn: 10
    });
    sendChat(lead, `No me gusta pedir favores, pero ${failing.name || 'mi negocio'} está contra la pared. Si tienes cabeza para negocios, hablemos.`);
    return arc;
  }

  function detectEmpleadoEjemplar(st) {
    if (!canStartPlayerArc('empleado_ejemplar') || typeof S === 'undefined') return null;
    const hasWorkplace = !!(S.job || (S.st && S.st.jobEmployer));
    if (!hasWorkplace || Number(S.shifts || 0) < 6) return null;

    const businesses = (S.bizEco && S.bizEco.businesses) || {};
    const empBiz = (S.st && S.st.jobEmployer && businesses[S.st.jobEmployer]) || Object.values(businesses).find(b => b && b.status === 'open' && b.owner !== 'Jugador');
    const lead = empBiz ? empBiz.owner : 'Lic. Vargas';
    const arc = createArc({
      family: 'empleado_ejemplar',
      scope: 'player',
      cast: { lead, ally: 'Mateo, sindicalista', rival: 'Supervisor recomendado' },
      refs: { bizId: empBiz ? empBiz.id : 'empleo', district: empBiz ? (empBiz.dist || 'barrio') : 'ciudad' },
      summary: `Tras cumplir ${S.shifts} turnos ejemplares, ${lead} ascendió a un recomendado menos cualificado como tu supervisor.`,
      expiresIn: 10
    });
    sendChat('Mateo, sindicalista', `Me contaron lo que hizo ${lead} con el puesto de supervisor después de todos tus turnos. Eso no se queda callado.`);
    return arc;
  }

  function detectGuerraComercial(st) {
    if (!canStartPlayerArc('guerra_comercial') || typeof S === 'undefined') return null;
    const openBiz = Object.values((S.bizEco && S.bizEco.businesses) || {}).filter(b => b && b.status === 'open' && b.owner && b.owner !== 'Jugador');
    if (openBiz.length < 2) return null;
    // Preferir dos negocios del mismo distrito o los dos primeros activos
    let pair = null;
    for (let i = 0; i < openBiz.length && !pair; i++) {
      for (let j = i + 1; j < openBiz.length; j++) {
        if (openBiz[i].dist === openBiz[j].dist && openBiz[i].owner !== openBiz[j].owner) {
          pair = [openBiz[i], openBiz[j]];
          break;
        }
      }
    }
    if (!pair && openBiz[0].owner !== openBiz[1].owner) pair = [openBiz[0], openBiz[1]];
    if (!pair) return null;

    const [bizA, bizB] = pair;
    const arc = createArc({
      family: 'guerra_comercial',
      scope: 'player',
      cast: { lead: bizA.owner, rival: bizB.owner, witness: 'Yeyo, ambulante' },
      refs: { bizAId: bizA.id, bizBId: bizB.id, bizAName: bizA.name || bizA.id, bizBName: bizB.name || bizB.id, district: bizA.dist || 'barrio' },
      summary: `${bizA.name || bizA.id} y ${bizB.name || bizB.id} entraron en guerra de precios por sobrevivir en el mismo sector.`,
      expiresIn: 12
    });
    sendChat(bizA.owner, `La competencia con ${bizB.owner} nos está ahogando a los dos. Necesito saber de qué lado estás.`);
    return arc;
  }

  function detectAmorInteresado(st) {
    if (!canStartPlayerArc('amor_interesado') || typeof S === 'undefined') return null;
    const netWorth = (Number(S.m) || 0) + (Number(S.bank) || 0);
    const ownsBiz = Object.values((S.bizEco && S.bizEco.businesses) || {}).some(b => b && b.owner === 'Jugador' && b.status === 'open');
    if (netWorth < 600 && !ownsBiz) return null;

    const lead = findNpc('Turista Leo') ? 'Turista Leo' : (findNpc('Camila, hotel') ? 'Camila, hotel' : 'Yeyo, ambulante');
    const sec = registerSecret(lead, 'hidden_interest', `${lead} busca respaldo económico rápido tras notar tu reciente salto financiero.`, `sec_interes_${lead.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`);
    advanceSecret(sec.id, 30, 'Vecina Carmen');
    recordContradiction(lead, 'Asegura que solo le importa tu compañía sin interés material', 'Preguntó en el barrio cuánto dinero manejas antes de acercarse');
    const arc = createArc({
      family: 'amor_interesado',
      scope: 'player',
      cast: { lead, witness: 'Vecina Carmen' },
      refs: { secretId: sec.id, district: 'playa' },
      summary: `Desde que mejoró tu situación económica, ${lead} se acercó con intensidad inusual.`,
      expiresIn: 10
    });
    sendChat(lead, 'Últimamente no paro de pensar en ti. Deberíamos salir pronto y hablar de planes grandes juntos.');
    return arc;
  }

  function detectPrecioFama(st) {
    if (!canStartPlayerArc('precio_fama') || typeof S === 'undefined') return null;
    const honG = Number(S.hon && S.hon.g) || 0;
    const repBarrio = Number(S.life && S.life.rep && S.life.rep.barrio) || 0;
    const netWorth = (Number(S.m) || 0) + (Number(S.bank) || 0);
    if (honG < 25 && repBarrio < 25 && st.chronicle.length < 2 && netWorth < 1000) return null;

    const lead = findNpc('Vecina Carmen') ? 'Vecina Carmen' : 'Doña Rosa';
    const rival = findNpc('Mikey') ? 'Mikey' : 'Lic. Vargas';
    adjustJealousy(rival, 'Jugador', 35);
    const arc = createArc({
      family: 'precio_fama',
      scope: 'player',
      cast: { lead, rival, witness: 'Sofía, periodista' },
      refs: { district: 'barrio' },
      summary: `Tu nombre ya suena por toda Isla Cero: llegan admiradores pidiendo favores mientras ${rival} alimenta envidias.`,
      expiresIn: 12
    });
    publishRumorOrNews(rival, `Dicen que el Jugador se cree dueño del sector desde que todos hablan de él.`, null);
    sendChat(lead, `Todo el mundo habla de ti esta semana, pero ten ojo: ${rival} anda regando comentarios para tumbarte la imagen.`);
    return arc;
  }

  // =========================================================================
  // 6B. HISTORIAS AUTÓNOMAS ENTRE NPCs (scope: 'world', sin jugador)
  // =========================================================================
  function detectWorldArcs(st) {
    if (typeof S === 'undefined') return;
    const openBiz = Object.values((S.bizEco && S.bizEco.businesses) || {}).filter(b => b && b.status === 'open' && b.owner && b.owner !== 'Jugador');

    // Arco autónomo 1: Guerra comercial silenciosa entre dos negocios NPC
    if (openBiz.length >= 2 && canStartWorldArc('world_guerra_comercial')) {
      const a = openBiz[0], b = openBiz[1];
      if (a.owner !== b.owner) {
        const arc = createArc({
          family: 'world_guerra_comercial',
          scope: 'world',
          cast: { lead: a.owner, rival: b.owner },
          refs: { bizAId: a.id, bizBId: b.id, bizAName: a.name || a.id, bizBName: b.name || b.id, district: a.dist || 'barrio' },
          summary: `${a.owner} (${a.name || a.id}) y ${b.owner} (${b.name || b.id}) iniciaron una disputa comercial en ${a.dist || 'barrio'}.`,
          expiresIn: 8
        });
        publishRumorOrNews(a.owner, `Se nota la tensión entre ${a.name || a.id} y ${b.name || b.id} por quedarse con la clientela.`, null);
        return arc;
      }
    }

    // Arco autónomo 2: Investigación periodística de Sofía sobre un secreto activo
    const juicySec = Object.values(st.secrets).find(s => s && s.holder && s.holder !== 'Sofía, periodista' && s.visibility !== 'exposed');
    if (juicySec && canStartWorldArc('world_investigacion')) {
      const arc = createArc({
        family: 'world_investigacion',
        scope: 'world',
        cast: { lead: 'Sofía, periodista', rival: juicySec.holder },
        refs: { secretId: juicySec.id, district: 'ciudad' },
        summary: `Sofía, periodista empezó a seguir pistas sobre un secreto de ${juicySec.holder}.`,
        expiresIn: 7
      });
      return arc;
    }
  }

  function advanceWorldArc(arc, daysInStage) {
    const today = currentDay();
    if (arc.stage === 'seed' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `La fricción entre ${arc.cast.lead} y ${arc.cast.rival} se hace visible en el distrito.`, arc.cast.lead);
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 35, arc.cast.lead);
      return;
    }
    if ((arc.stage === 'tension' && daysInStage >= 2) || today > arc.expiresDay) {
      if (arc.family === 'world_guerra_comercial') {
        const businesses = (S.bizEco && S.bizEco.businesses) || {};
        const a = businesses[arc.refs.bizAId], b = businesses[arc.refs.bizBId];
        const aWins = !b || (Number(a && a.cash) || 0) >= (Number(b && b.cash) || 0);
        const winner = aWins ? a : b;
        const loser = aWins ? b : a;
        if (winner) winner.cash = (Number(winner.cash) || 0) + 35;
        if (loser) loser.cash = Math.max(10, (Number(loser.cash) || 0) - 35);
        adjustJealousy(loser ? loser.owner : arc.cast.rival, winner ? winner.owner : arc.cast.lead, 40);
        const summary = `${winner ? (winner.name || winner.owner) : arc.cast.lead} ganó terreno comercial frente a ${loser ? (loser.name || loser.owner) : arc.cast.rival} en ${arc.refs.district}.`;
        publishRumorOrNews('Sofía, periodista', summary, `Cambio de fuerzas comerciales en ${arc.refs.district}`, 'empresas');
        finishArc(arc, 'world_comercio_resuelto', summary);
      } else {
        if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 60, 'Diario Cero');
        const summary = `Sofía, periodista publicó hallazgos que pusieron bajo escrutinio a ${arc.cast.rival}.`;
        publishRumorOrNews('Sofía, periodista', summary, `Investigación local señala a ${arc.cast.rival}`, 'local');
        finishArc(arc, 'world_secreto_filtrado', summary);
      }
    }
  }

  function detectFrictions() {
    const st = ensure();
    // Ritmo natural: máximo 1 arco nuevo del jugador por día para evitar saturación
    const detectors = [
      detectAprendiz,
      detectDeudaPeligrosa,
      detectSocioDesleal,
      detectUltimaOportunidad,
      detectVecinoSospechoso,
      detectImperioCaido,
      detectEmpleadoEjemplar,
      detectGuerraComercial,
      detectAmorInteresado,
      detectPrecioFama
    ];
    for (const fn of detectors) {
      if (fn(st)) break;
    }
    detectWorldArcs(st);
  }

  // =========================================================================
  // 7. MÁQUINA DE ESTADOS DE ARCOS (Escalada y Encrucijadas)
  // =========================================================================
  function advanceArc(arc) {
    const today = currentDay();
    const daysInStage = today - (arc.stageDay || arc.startedDay);

    if (arc.scope === 'world') {
      advanceWorldArc(arc, daysInStage);
      return;
    }

    // Expiración por inacción del jugador
    if (today > arc.expiresDay && arc.stage !== 'resolved' && arc.stage !== 'aftermath') {
      resolveByInaction(arc);
      return;
    }

    if (arc.family === 'el_aprendiz') advanceAprendiz(arc, daysInStage);
    else if (arc.family === 'deuda_peligrosa') advanceDeudaPeligrosa(arc, daysInStage);
    else if (arc.family === 'socio_desleal') advanceSocioDesleal(arc, daysInStage);
    else if (arc.family === 'ultima_oportunidad') advanceUltimaOportunidad(arc, daysInStage);
    else if (arc.family === 'vecino_sospechoso') advanceVecinoSospechoso(arc, daysInStage);
    else if (arc.family === 'imperio_caido') advanceImperioCaido(arc, daysInStage);
    else if (arc.family === 'empleado_ejemplar') advanceEmpleadoEjemplar(arc, daysInStage);
    else if (arc.family === 'guerra_comercial') advanceGuerraComercial(arc, daysInStage);
    else if (arc.family === 'amor_interesado') advanceAmorInteresado(arc, daysInStage);
    else if (arc.family === 'precio_fama') advancePrecioFama(arc, daysInStage);
  }

  function advanceAprendiz(arc, daysInStage) {
    const lead = arc.cast.lead;
    const today = currentDay();
    if (arc.stage === 'seed' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 25, 0, 100);
      addBeat(arc, 'tension', 'Un familiar cercano a Chino cuestiona cuánto peso estás ganando en el taller.', arc.cast.ally);
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 30, 'Jugador');
      sendChat(arc.cast.ally, `Te digo en confianza: el taller de ${lead} anda apretado de caja y su gente teme que termines llevándote los clientes.`);
    } else if (arc.stage === 'tension' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 25, 0, 100);
      addBeat(arc, 'twist', 'Llega una oferta de la competencia y Chino sospecha que estuviste hablando con ellos.', arc.cast.rival);
      sendChat(lead, 'Me contaron que te buscaron de la competencia. Cuando pases por el taller tenemos que hablar claro.');
    } else if (arc.stage === 'twist' && (today - (arc.lastCrossroadsDay || 0)) >= MIN_DAYS_BETWEEN_CROSSROADS) {
      arc.tension = clamp(arc.tension + 20, 0, 100);
      addBeat(arc, 'crossroads', 'Chino te confronta sobre el futuro del taller y tu lealtad.', lead);
      createEncounter(
        arc,
        lead,
        'El futuro del taller',
        `${lead} te mira serio junto a las herramientas: «Sé que el taller está apretado y sé que te ofrecieron irte. Dime de frente qué vas a hacer.»`,
        [
          { id: 'respaldar_socio', label: '🤝 Respaldar el taller ($80) y pactar sociedad real', tone: 'ally', cost: 80 },
          { id: 'aceptar_competencia', label: '💼 Aceptar la oferta de la competencia', tone: 'rival', cost: 0 },
          { id: 'abrir_propio', label: '🔧 Independizarme y abrir mi propio camino', tone: 'neutral', cost: 0 }
        ],
        5
      );
    }
  }

  function advanceDeudaPeligrosa(arc, daysInStage) {
    const lead = arc.cast.lead;
    const amt = arc.refs.amount || 30;
    const isNpcDebtor = arc.refs.direction === 'npc_owes_player';
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'tension', isNpcDebtor ? `${lead} sigue evitándote mientras corren comentarios en el barrio.` : `La deuda vencida con ${lead} genera desconfianza entre vecinos.`, lead);
      if (isNpcDebtor) {
        sendChat(lead, `Oye, no pienses que me olvidé de los $${amt}, es que esta semana todo se me vino encima. Hablamos en persona.`);
      }
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `Llega el momento de resolver cara a cara la deuda de $${amt} con ${lead}.`, lead);
      createEncounter(
        arc,
        lead,
        'La deuda pendiente',
        isNpcDebtor
          ? `${lead} baja la mirada al verte: «Sé que te fallé con los $${amt}. No los tengo completos hoy. ¿Cómo quieres que lo resolvamos?»`
          : `${lead} te detiene con gesto tenso: «Ya pasó la fecha de los $${amt}. Si no resolvemos esto hoy, la confianza se rompe aquí.»`,
        [
          { id: 'renegociar', label: '📝 Renegociar plazo (+5 días y compromiso firme)', tone: 'neutral', cost: 0 },
          { id: 'perdonar', label: isNpcDebtor ? '🕊️ Perdonar la deuda para salvar la amistad' : `💵 Pagar $${amt} ahora y cerrar con respeto`, tone: 'ally', cost: isNpcDebtor ? 0 : amt },
          { id: 'presionar', label: isNpcDebtor ? '⚡ Exigir lo que tenga y exponer su falta de palabra' : '🚪 Negarme y cortar la relación', tone: 'rival', cost: 0 }
        ],
        4
      );
    }
  }

  function advanceSocioDesleal(arc, daysInStage) {
    const lead = arc.cast.lead;
    const st = ensure();
    const inv = st.investments.find(i => i && i.id === arc.refs.investmentId);
    const bizName = inv ? inv.bizName : 'el negocio';
    if (arc.stage === 'seed' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'tension', `${lead} evade hablar de reparto de beneficios en ${bizName}.`, lead);
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 30, 'Jugador');
      sendChat(lead, `Gracias otra vez por la mano con ${bizName}, pero los gastos son míos y ahora mismo no puedo estar repartiendo caja.`);
    } else if (arc.stage === 'tension' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `Tienes pruebas de que ${bizName} prospera mientras ${lead} intenta excluirte.`, lead);
      createEncounter(
        arc,
        lead,
        `Acuerdo de ${bizName}`,
        `${lead} se cruza de brazos detrás del mostrador: «Agradezco que me ayudaras cuando estuve mal, pero ${bizName} es mío. Dime qué pretendes.»`,
        [
          { id: 'exigir_contrato', label: '⚖️ Exigir reparto justo y respaldo legal (Lic. Vargas)', tone: 'neutral', cost: 0 },
          { id: 'aceptar_salida', label: '💵 Aceptar devolución pactada y cerrar en paz', tone: 'ally', cost: 0 },
          { id: 'exponer_traicion', label: '📢 Exponer su deslealtad en el barrio y romper lazos', tone: 'rival', cost: 0 }
        ],
        5
      );
    }
  }

  function advanceUltimaOportunidad(arc, daysInStage) {
    const lead = arc.cast.lead;
    const cost = arc.refs.reliefCost || 45;
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `${arc.cast.rival} dio ultimátum de desalojo a ${lead}.`, arc.cast.rival);
      sendChat(lead, 'Me dieron plazo hasta esta semana o nos sacan a la calle. No sé a quién más acudir.');
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `${lead} necesita una respuesta antes del desalojo.`, lead);
      createEncounter(
        arc,
        lead,
        'Evitar el desalojo',
        `${lead} sostiene el aviso de desalojo con las manos temblando: «Me faltan $${cost} para frenar esto hoy. ¿Puedes echarnos una mano?»`,
        [
          { id: 'ayudar_familia', label: `🤝 Cubrir los $${cost} y salvar su vivienda`, tone: 'ally', cost },
          { id: 'movilizar_barrio', label: '🏘️ Organizar colecta vecinal con Vecina Carmen', tone: 'neutral', cost: 0 },
          { id: 'no_intervenir', label: '🚪 Decirle que no puedes meterte en esto', tone: 'rival', cost: 0 }
        ],
        4
      );
    }
  }

  function advanceVecinoSospechoso(arc, daysInStage) {
    const lead = arc.cast.lead;
    if (arc.stage === 'seed' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'tension', `Nuevas pistas confirman que ${lead} oculta movimientos ilícitos nocturnos.`, arc.cast.witness);
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 30, 'Jugador');
    } else if (arc.stage === 'tension' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `${lead} nota que sabes demasiado sobre sus movimientos.`, lead);
      createEncounter(
        arc,
        lead,
        'Movimientos sospechosos',
        `${lead} te habla en voz baja en la esquina: «Sé que andas mirando mis horarios. Antes de que hagas algo que no puedes deshacer, dime qué vas a hacer.»`,
        [
          { id: 'confrontar_privado', label: '🗣️ Confrontarlo en privado y exigirle que pare', tone: 'neutral', cost: 0 },
          { id: 'avisar_autoridad', label: '🚔 Entregar las pruebas a Sargento Ortiz y Sofía', tone: 'rival', cost: 0 },
          { id: 'encubrir_favor', label: '🕶️ Guardar silencio a cambio de $60', tone: 'ally', cost: 0 }
        ],
        4
      );
    }
  }

  function advanceImperioCaido(arc, daysInStage) {
    const lead = arc.cast.lead;
    const bizName = arc.refs.bizName || 'el negocio';
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `Los acreedores presionan para rematar ${bizName}.`, arc.cast.rival);
      sendChat(lead, `Si no consigo capital o comprador antes de fin de semana, pierdo ${bizName} para siempre.`);
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `${lead} pone el futuro de ${bizName} sobre la mesa.`, lead);
      createEncounter(
        arc,
        lead,
        `Rescate o compra de ${bizName}`,
        `${lead} mira el local casi vacío: «Construí ${bizName} desde cero y hoy me lo quitan. ¿Vienes a ayudarme a levantarlo o a comprármelo barato?»`,
        [
          { id: 'rescatar_aliado', label: '🤝 Rescatarlo ($90) y mantenerlo al frente como aliado', tone: 'ally', cost: 90 },
          { id: 'comprar_activos', label: '🏢 Adquirir sus activos ($110) y quedarte con el negocio', tone: 'rival', cost: 110 },
          { id: 'dejar_caer', label: '🚪 No arriesgar capital y dejar que cierre', tone: 'neutral', cost: 0 }
        ],
        4
      );
    }
  }

  function advanceEmpleadoEjemplar(arc, daysInStage) {
    const lead = arc.cast.lead;
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', 'El nuevo supervisor recomendado se atribuye tu trabajo frente al equipo.', arc.cast.rival);
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `Llega el momento de enfrentar a ${lead} por el favoritismo laboral.`, lead);
      createEncounter(
        arc,
        lead,
        'Injusticia en el trabajo',
        `${lead} te llama aparte: «Sé que llevas meses cumpliendo aquí, pero decidí poner a alguien de mi confianza como supervisor. ¿Algún problema?»`,
        [
          { id: 'confrontar_jefe', label: '💼 Exigir reconocimiento salarial (+$50 bono) o respeto real', tone: 'neutral', cost: 0 },
          { id: 'reclamo_sindical', label: '📢 Denunciar favoritismo junto a Mateo, sindicalista', tone: 'rival', cost: 0 },
          { id: 'renunciar_digno', label: '🚶 Renunciar con dignidad y buscar tu propio rumbo', tone: 'ally', cost: 0 }
        ],
        4
      );
    }
  }

  function advanceGuerraComercial(arc, daysInStage) {
    const lead = arc.cast.lead;
    const rival = arc.cast.rival;
    if (arc.stage === 'seed' && daysInStage >= 2) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `${arc.refs.bizAName} y ${arc.refs.bizBName} recortan precios al límite.`, rival);
      sendChat(rival, `No te dejes convencer por ${lead}. Si me respaldas a mí, te conviene mucho más.`);
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `Tu decisión inclinará la balanza entre ${arc.refs.bizAName} y ${arc.refs.bizBName}.`, lead);
      createEncounter(
        arc,
        lead,
        'Guerra comercial en el sector',
        `${lead} te pide definición: «Solo uno de los dos va a sobrevivir este mes frente a ${rival}. ¿Nos apoyas, medias una tregua o vas a aprovechar nuestra caída?»`,
        [
          { id: 'apoyar_local', label: `🤝 Respaldar a ${arc.refs.bizAName} frente a ${rival}`, tone: 'ally', cost: 0 },
          { id: 'mediar_acuerdo', label: '⚖️ Mediar pacto de precios y zonas para salvar ambos', tone: 'neutral', cost: 0 },
          { id: 'aprovechar_caida', label: '💰 Aprovechar el caos y captar su clientela (+$75)', tone: 'rival', cost: 0 }
        ],
        5
      );
    }
  }

  function advanceAmorInteresado(arc, daysInStage) {
    const lead = arc.cast.lead;
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `${arc.cast.witness} te advierte que ${lead} estuvo averiguando tu saldo y propiedades.`, arc.cast.witness);
      sendChat(arc.cast.witness, `Te aprecio demasiado para callarme: ${lead} anduvo preguntando cuánto tienes en el banco antes de buscarte.`);
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `${lead} te propone un gasto conjunto que pone a prueba sus intenciones.`, lead);
      createEncounter(
        arc,
        lead,
        'Intenciones bajo prueba',
        `${lead} te sonríe y te toma la mano: «Contigo siento que todo es posible. Por cierto, necesito un empujón de $65 para un asunto personal... ¿confías en mí?»`,
        [
          { id: 'probar_intenciones', label: '🔎 Poner límites y confrontar la contradicción con calma', tone: 'neutral', cost: 0 },
          { id: 'seguir_sabiendo', label: '💸 Entregar los $65 y ver hasta dónde llega', tone: 'ally', cost: 65 },
          { id: 'cortar_raiz', label: '🚪 Cortar la relación de raíz ahora mismo', tone: 'rival', cost: 0 }
        ],
        4
      );
    }
  }

  function advancePrecioFama(arc, daysInStage) {
    const lead = arc.cast.lead;
    const rival = arc.cast.rival;
    if (arc.stage === 'seed' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 35, 0, 100);
      addBeat(arc, 'tension', `Los rumores de ${rival} dividen opiniones mientras vecinos te piden apoyo.`, rival);
    } else if (arc.stage === 'tension' && daysInStage >= 1) {
      arc.tension = clamp(arc.tension + 30, 0, 100);
      addBeat(arc, 'crossroads', `Debes decidir cómo usar tu influencia pública en Isla Cero.`, lead);
      createEncounter(
        arc,
        lead,
        'El peso de tu nombre',
        `${lead} te habla claro: «Ahora todos te miran. Unos esperan que ayudes al barrio y ${rival} espera que resbales para atacarte. ¿Cómo vas a responder?»`,
        [
          { id: 'respaldar_comunidad', label: '🌟 Patrocinar mejora vecinal ($40) y consolidar liderazgo', tone: 'ally', cost: 40 },
          { id: 'desmentir_rival', label: `📢 Desenmascarar a ${rival} públicamente en Diario Cero`, tone: 'rival', cost: 0 },
          { id: 'mantener_perfil_bajo', label: '🧘 Rechazar oportunistas y mantener perfil bajo', tone: 'neutral', cost: 0 }
        ],
        5
      );
    }
  }

  // =========================================================================
  // 8. RESOLUCIÓN DE DECISIONES E INACCIÓN (CONSECUENCIAS PERSISTENTES)
  // =========================================================================
  function resolveByInaction(arc) {
    const lead = arc.cast.lead;
    if (arc.family === 'el_aprendiz') {
      adjustLoyalty(lead, 'Jugador', -20, 'Evitaste definir tu postura cuando el taller te necesitaba.');
      syncRel(lead, -5, -8, 10);
      finishArc(arc, 'distanciamiento_taller', `Dejaste pasar el momento en el taller de ${lead}; la relación se enfrió por silencio.`);
    } else if (arc.family === 'deuda_peligrosa') {
      adjustLoyalty(lead, 'Jugador', -35, 'La deuda vencida nunca se resolvió.');
      syncRel(lead, -10, -15, 20);
      publishRumorOrNews(lead, `La deuda sin resolver entre ${lead} y el Jugador dejó mal sabor en el barrio.`, null);
      finishArc(arc, 'deuda_enquistada', `La deuda con ${lead} quedó sin resolver y rompió la confianza.`);
    } else if (arc.family === 'socio_desleal') {
      const st = ensure();
      const inv = st.investments.find(i => i && i.id === arc.refs.investmentId);
      if (inv) inv.status = 'excluded';
      if (arc.refs.promiseId) resolvePromise(arc.refs.promiseId, 'broken', 'El propietario excluyó al jugador tras no reclamar.');
      finishArc(arc, 'exclusion_consumada', `${lead} consolidó el control total del negocio y te dejó fuera del reparto.`);
    } else {
      adjustLoyalty(lead, 'Jugador', -15, `El asunto de ${arc.family} quedó sin respuesta a tiempo.`);
      syncRel(lead, -4, -6, 8);
      finishArc(arc, `${arc.family}_expirado`, `La situación con ${lead} siguió su curso sin tu intervención.`);
    }
  }

  function resolveEncounter(encounterId, choiceId) {
    const st = ensure();
    const enc = st.encounters.find(e => e && e.id === encounterId);
    if (!enc || (enc.status !== 'pending' && enc.status !== 'presented')) {
      return { ok: false, msg: 'Ese asunto ya fue resuelto o venció.' };
    }
    const choice = enc.choices.find(c => c.id === choiceId);
    if (!choice) return { ok: false, msg: 'Opción no válida.' };
    const arc = st.arcs.find(a => a && a.id === enc.arcId);
    if (!arc) return { ok: false, msg: 'No se encontró la historia asociada.' };

    if (choice.cost > 0 && typeof S !== 'undefined' && (Number(S.m) || 0) < choice.cost) {
      return { ok: false, msg: `Necesitas $${choice.cost} en efectivo para elegir esa opción.` };
    }

    enc.status = 'resolved';
    enc.chosenId = choiceId;
    addBeat(arc, 'resolved', `Decisión tomada: ${choice.label}`, 'Jugador', choiceId);

    let msgOut = '';
    if (arc.family === 'el_aprendiz') msgOut = applyAprendizOutcome(arc, choiceId);
    else if (arc.family === 'deuda_peligrosa') msgOut = applyDeudaOutcome(arc, choiceId);
    else if (arc.family === 'socio_desleal') msgOut = applySocioOutcome(arc, choiceId);
    else if (arc.family === 'ultima_oportunidad') msgOut = applyUltimaOportunidadOutcome(arc, choiceId);
    else if (arc.family === 'vecino_sospechoso') msgOut = applyVecinoSospechosoOutcome(arc, choiceId);
    else if (arc.family === 'imperio_caido') msgOut = applyImperioCaidoOutcome(arc, choiceId);
    else if (arc.family === 'empleado_ejemplar') msgOut = applyEmpleadoEjemplarOutcome(arc, choiceId);
    else if (arc.family === 'guerra_comercial') msgOut = applyGuerraComercialOutcome(arc, choiceId);
    else if (arc.family === 'amor_interesado') msgOut = applyAmorInteresadoOutcome(arc, choiceId);
    else if (arc.family === 'precio_fama') msgOut = applyPrecioFamaOutcome(arc, choiceId);

    return { ok: true, arc, outcome: arc.outcome, msg: msgOut };
  }

  function applyAprendizOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const biz = typeof S !== 'undefined' && S.bizEco && S.bizEco.businesses && S.bizEco.businesses[arc.refs.bizId];
    if (choiceId === 'respaldar_socio') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - 80);
      if (biz) biz.cash = (Number(biz.cash) || 0) + 80;
      createPromise(lead, 'Jugador', 'partnership', 'Sociedad formal en el taller de Chino', currentDay() + 20, 'Beneficios compartidos y lealtad');
      adjustLoyalty(lead, 'Jugador', 45, 'Respaldaste el taller cuando nadie más apostaba por él.');
      adjustEmotionalDebt(lead, 'Jugador', 35, 'Salvaste el taller en su momento crítico.');
      syncRel(lead, 14, 18, -10);
      const summary = `Invertiste $80 y te convertiste en socio de confianza de ${lead}.`;
      finishArc(arc, 'sociedad_taller', summary);
      return `${lead} te estrecha la mano con firmeza: «Esto no se me olvida nunca. Desde hoy este taller también es tuyo.»`;
    }
    if (choiceId === 'aceptar_competencia') {
      adjustLoyalty(lead, 'Jugador', -55, 'Te fuiste con la competencia conociendo sus debilidades.');
      adjustJealousy(lead, 'Jugador', 45);
      syncRel(lead, -18, -22, 30);
      if (typeof S !== 'undefined' && S.st) S.st.jobEmployer = 'taller_sur';
      publishRumorOrNews(lead, `Se comenta en Barrio Sur que el aprendiz de ${lead} se pasó a la competencia.`, null);
      const summary = `Dejaste a ${lead} por la competencia; ahora es un rival que conoce cómo trabajas.`;
      finishArc(arc, 'rivalidad_taller', summary);
      return `${lead} deja caer la llave sobre el banco: «Te enseñé el oficio y te vas enfrente. Recuerda que sé exactamente cómo trabajas.»`;
    }
    // abrir_propio
    adjustLoyalty(lead, 'Jugador', -12, 'Decidiste independizarte y competir por tu cuenta.');
    adjustJealousy(lead, 'Jugador', 28);
    syncRel(lead, -2, 4, 8);
    const summary = `Te separaste de ${lead} para emprender tu propio camino, con respeto tenso y competencia directa.`;
    finishArc(arc, 'independencia_taller', summary);
    return `${lead} asiente despacio: «Al menos me lo dices a la cara. Suerte por tu cuenta, pero en la calle cada cliente se pelea.»`;
  }

  function applyDeudaOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const amt = arc.refs.amount || 30;
    const isNpcDebtor = arc.refs.direction === 'npc_owes_player';
    const p = getPsych(lead);
    if (p) p.avoiding.Jugador = false;

    if (choiceId === 'renegociar') {
      const pr = ensure().promises.find(x => x && x.id === arc.refs.promiseId);
      if (pr) {
        pr.status = 'renegotiated';
        pr.dueDay = currentDay() + 5;
      }
      if (!isNpcDebtor && typeof S !== 'undefined' && S.npcSocial && Array.isArray(S.npcSocial.playerLoans)) {
        const loan = S.npcSocial.playerLoans.find(l => l && l.npc === lead && (l.remaining || 0) > 0);
        if (loan) { loan.dueDay = currentDay() + 5; loan.status = 'active'; }
      }
      adjustLoyalty(lead, 'Jugador', 18, 'Aceptaste renegociar la deuda con dignidad.');
      syncRel(lead, 6, 10, -8);
      const summary = `Renegociaste la deuda de $${amt} con ${lead} con un nuevo plazo de 5 días.`;
      finishArc(arc, 'deuda_renegociada', summary);
      return `${lead} respira aliviado: «Gracias por darme margen. En cinco días te respondo como se debe.»`;
    }
    if (choiceId === 'perdonar') {
      if (isNpcDebtor) {
        if (arc.refs.promiseId) {
          const pr = ensure().promises.find(x => x && x.id === arc.refs.promiseId);
          if (pr) pr.status = 'kept';
        }
        adjustLoyalty(lead, 'Jugador', 40, `Perdonaste una deuda de $${amt} en un momento difícil.`);
        adjustEmotionalDebt(lead, 'Jugador', 50, `Te debe un favor moral enorme por perdonar $${amt}.`);
        syncRel(lead, 15, 16, -15);
        const summary = `Perdonaste los $${amt} a ${lead}, ganando una lealtad profunda y una deuda moral a tu favor.`;
        finishArc(arc, 'deuda_perdonada', summary);
        return `${lead} te mira sorprendido: «Nadie hace eso por aquí. Si algún día necesitas respaldo, cuenta conmigo sin preguntar.»`;
      } else {
        if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - amt);
        if (typeof S !== 'undefined' && S.npcSocial && Array.isArray(S.npcSocial.playerLoans)) {
          const loan = S.npcSocial.playerLoans.find(l => l && l.npc === lead && (l.remaining || 0) > 0);
          if (loan) { loan.remaining = 0; loan.status = 'repaid'; loan.repaidDay = currentDay(); }
        }
        adjustLoyalty(lead, 'Jugador', 20, `Saldaste la deuda de $${amt} cara a cara.`);
        syncRel(lead, 8, 12, -10);
        const summary = `Pagaste los $${amt} pendientes a ${lead} y restauraste la confianza.`;
        finishArc(arc, 'deuda_saldada', summary);
        return `${lead} guarda el efectivo y asiente: «Tardaste, pero diste la cara. Seguimos bien.»`;
      }
    }
    // presionar
    let recovered = 0;
    if (isNpcDebtor) {
      const npc = findNpc(lead);
      if (npc && npc.L && (Number(npc.L.m) || 0) > 0) {
        recovered = Math.min(amt, Math.floor(Number(npc.L.m) * 0.5));
        npc.L.m -= recovered;
        if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + recovered;
      }
    }
    adjustLoyalty(lead, 'Jugador', -50, 'El conflicto por la deuda escaló en público.');
    syncRel(lead, -16, -20, 28);
    publishRumorOrNews(lead, `Hubo discusión fuerte por una deuda de $${amt} con ${lead}; todo el sector se enteró.`, null);
    const summary = isNpcDebtor
      ? `Presionaste a ${lead} en público, recuperaste $${recovered} y rompiste la relación.`
      : `Te negaste a resolver la deuda con ${lead}, rompiendo el vínculo y dañando tu reputación.`;
    finishArc(arc, 'deuda_ruptura', summary);
    return isNpcDebtor
      ? `${lead} te entrega $${recovered} con rabia: «Quédate con esto, pero no me vuelvas a dirigir la palabra.»`
      : `${lead} niega con la cabeza: «Perfecto. Todo el barrio va a saber cuánto vale tu palabra.»`;
  }

  function applySocioOutcome(arc, choiceId) {
    const st = ensure();
    const lead = arc.cast.lead;
    const inv = st.investments.find(i => i && i.id === arc.refs.investmentId);
    const biz = typeof S !== 'undefined' && S.bizEco && S.bizEco.businesses && S.bizEco.businesses[arc.refs.bizId];
    const baseAmt = inv ? inv.amount : 100;

    if (choiceId === 'exigir_contrato') {
      const payout = Math.min(Math.floor(baseAmt * 1.4), biz ? Math.max(0, Math.floor((biz.cash || 0) * 0.5)) : Math.floor(baseAmt * 1.4));
      if (biz) biz.cash = Math.max(0, (biz.cash || 0) - payout);
      if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + payout;
      if (inv) inv.status = 'formalized';
      if (arc.refs.promiseId) resolvePromise(arc.refs.promiseId, 'kept', 'Acuerdo formalizado bajo presión legal.');
      adjustLoyalty(lead, 'Jugador', -15, 'Te impusiste con respaldo legal.');
      syncRel(lead, -4, 4, 10);
      const summary = `Exigiste respaldo legal en ${inv ? inv.bizName : 'el negocio'} y recuperaste $${payout} con participación reconocida.`;
      finishArc(arc, 'sociedad_formalizada', summary);
      return `${lead} firma a regañadientes y te entrega $${payout}: «Está bien, tú ganas. Todo por escrito de ahora en adelante.»`;
    }
    if (choiceId === 'aceptar_salida') {
      const buyout = Math.min(baseAmt, biz ? Math.max(0, Math.floor((biz.cash || 0) * 0.4)) : baseAmt);
      if (biz) biz.cash = Math.max(0, (biz.cash || 0) - buyout);
      if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + buyout;
      if (inv) inv.status = 'bought_out';
      if (arc.refs.promiseId) resolvePromise(arc.refs.promiseId, 'renegotiated', 'Salida pactada con devolución de capital.');
      syncRel(lead, 2, 2, -2);
      const summary = `Aceptaste $${buyout} de salida en ${inv ? inv.bizName : 'el negocio'} y cerraste el conflicto sin guerra.`;
      finishArc(arc, 'salida_negociada', summary);
      return `${lead} te entrega $${buyout}: «Así quedamos en paz y cada quien sigue con lo suyo.»`;
    }
    // exponer_traicion
    if (inv) inv.status = 'exposed';
    if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 100, 'Diario Cero');
    if (arc.refs.promiseId) resolvePromise(arc.refs.promiseId, 'broken', 'Traición expuesta públicamente.');
    if (biz && Array.isArray(biz.employees)) {
      biz.employees.forEach(emp => { if (emp) emp.morale = Math.max(10, (emp.morale || 60) - 20); });
    }
    adjustLoyalty(lead, 'Jugador', -65, 'Expusiste públicamente su deslealtad comercial.');
    syncRel(lead, -22, -25, 35);
    publishRumorOrNews(
      'Sofía, periodista',
      `${lead} intentó excluir a quien rescató ${inv ? inv.bizName : 'su negocio'} en plena crisis.`,
      `Polémica comercial en ${inv ? inv.bizName : 'Barrio Sur'}`,
      'empresas'
    );
    const summary = `Expusiste la deslealtad de ${lead} en el barrio y en Diario Cero; ganaste un enemigo declarado.`;
    finishArc(arc, 'traicion_expuesta', summary);
    return `${lead} te mira con furia: «Arruinaste mi nombre por todo el barrio. Esto no se queda así.»`;
  }

  function applyUltimaOportunidadOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const cost = arc.refs.reliefCost || 45;
    if (choiceId === 'ayudar_familia') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - cost);
      const npc = findNpc(lead);
      if (npc && npc.L) npc.L.m = (Number(npc.L.m) || 0) + cost;
      adjustLoyalty(lead, 'Jugador', 50, 'Salvaste a su familia del desalojo.');
      adjustEmotionalDebt(lead, 'Jugador', 55, 'Nunca olvidarán que les salvaste el techo.');
      syncRel(lead, 18, 20, -15);
      finishArc(arc, 'familia_salvada', `Cubriste $${cost} y evitaste el desalojo de ${lead}, forjando una amistad incondicional.`);
      return `${lead} te abraza con los ojos húmedos: «Nos salvaste la vida hoy. Esta casa siempre tendrá la puerta abierta para ti.»`;
    }
    if (choiceId === 'movilizar_barrio') {
      adjustLoyalty(lead, 'Jugador', 28, 'Movilizaste al barrio para frenar el desalojo.');
      adjustLoyalty(arc.cast.ally, 'Jugador', 20, 'Lideraste solidaridad vecinal.');
      syncRel(lead, 10, 12, -8);
      publishRumorOrNews(arc.cast.ally, `Vecinos organizados lograron frenar el desalojo de ${lead}.`, 'Solidaridad vecinal evita desalojo en Barrio Sur', 'local');
      finishArc(arc, 'rescate_comunitario', `Organizaste una colecta junto a ${arc.cast.ally} y lograste frenar el desalojo de ${lead}.`);
      return `${lead} sonríe aliviado: «Juntaron lo necesario entre todos. Gracias por no dejarnos solos.»`;
    }
    adjustLoyalty(lead, 'Jugador', -25, 'Te negaste a ayudarlos al borde del desalojo.');
    syncRel(lead, -8, -10, 12);
    publishRumorOrNews(arc.cast.ally, `Desalojaron a ${lead} esta semana; pocos movieron un dedo.`, null);
    finishArc(arc, 'desalojo_consumado', `No interviniste y ${lead} perdió su vivienda en el barrio.`);
    return `${lead} recoge sus cosas en silencio: «Entiendo... cada quien vela por lo suyo aquí.»`;
  }

  function applyVecinoSospechosoOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    if (choiceId === 'avisar_autoridad') {
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 100, 'Sargento Ortiz');
      adjustLoyalty(lead, 'Jugador', -65, 'Lo denunciaste ante la policía y la prensa.');
      adjustLoyalty('Sargento Ortiz', 'Jugador', 25, 'Aportaste pruebas clave.');
      syncRel(lead, -22, -25, 35);
      publishRumorOrNews('Sofía, periodista', `Operativo en el sector tras pruebas que vinculan a ${lead} con actividad ilegal.`, `Investigación policial alcanza a ${lead}`, 'seguridad');
      finishArc(arc, 'vecino_denunciado', `Entregaste pruebas sobre ${lead} a las autoridades; el caso llegó a Diario Cero.`);
      return `Sargento Ortiz toma el expediente: «Con esto ya podemos actuar. Ten cuidado, ${lead} sabrá quién habló.»`;
    }
    if (choiceId === 'encubrir_favor') {
      if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + 60;
      const p = getPsych(lead);
      if (p) p.moralStress = clamp(p.moralStress + 20, 0, 100);
      createPromise('Jugador', lead, 'keep_secret', `Guardar silencio sobre los movimientos de ${lead}`, currentDay() + 15, 'Complicidad silenciosa');
      adjustLoyalty(lead, 'Jugador', 25, 'Lo encubriste cuando pudiste hundirlo.');
      adjustEmotionalDebt(lead, 'Jugador', 25, 'Cómplices en un secreto delicado.');
      finishArc(arc, 'vecino_encubierto', `Aceptaste $60 para encubrir a ${lead}, atando tu reputación a su secreto.`);
      return `${lead} te desliza $60: «Sabía que eras inteligente. Tú no viste nada y aquí nadie sale herido.»`;
    }
    adjustLoyalty(lead, 'Jugador', 10, 'Preferiste hablarle de frente en vez de entregarlo.');
    syncRel(lead, 4, 6, -4);
    finishArc(arc, 'vecino_confrontado', `Confrontaste a ${lead} en privado y acordó detener sus movimientos en el sector.`);
    return `${lead} baja la voz: «Está bien, lo dejo aquí antes de que se caliente la calle. Gracias por hablarme de frente.»`;
  }

  function applyImperioCaidoOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const biz = typeof S !== 'undefined' && S.bizEco && S.bizEco.businesses && S.bizEco.businesses[arc.refs.bizId];
    const bizName = arc.refs.bizName || 'el negocio';
    if (choiceId === 'rescatar_aliado') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - 90);
      if (biz) biz.cash = (Number(biz.cash) || 0) + 90;
      adjustLoyalty(lead, 'Jugador', 55, `Rescataste ${bizName} sin arrebatárselo.`);
      adjustEmotionalDebt(lead, 'Jugador', 50, `Te debe la supervivencia de ${bizName}.`);
      syncRel(lead, 16, 20, -14);
      finishArc(arc, 'imperio_rescatado', `Rescataste ${bizName} con $90 y ganaste un aliado empresarial incondicional en ${lead}.`);
      return `${lead} te estrecha la mano: «Me devolviste el futuro. Cuando necesites respaldo en esta isla, cuenta conmigo.»`;
    }
    if (choiceId === 'comprar_activos') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - 110);
      if (biz) { biz.owner = 'Jugador'; biz.cash = Math.max(60, Number(biz.cash) || 60); }
      adjustLoyalty(lead, 'Jugador', -45, `Compraste ${bizName} aprovechando su quiebra.`);
      adjustJealousy(lead, 'Jugador', 50);
      syncRel(lead, -14, -15, 25);
      publishRumorOrNews('Sofía, periodista', `El Jugador adquirió los activos de ${bizName} tras la caída financiera de ${lead}.`, `Cambio de dueño en ${bizName}`, 'empresas');
      finishArc(arc, 'imperio_adquirido', `Adquiriste ${bizName} por $110; ganaste un activo clave y un expropietario resentido.`);
      return `${lead} deja las llaves sobre la mesa: «Es tuyo. Disfrútalo mientras te dure.»`;
    }
    if (biz) biz.status = 'closed';
    publishRumorOrNews('Doña Rosa', `${bizName} cerró sus puertas definitivamente por falta de liquidez.`, `Cierra ${bizName} tras crisis financiera`, 'empresas');
    finishArc(arc, 'imperio_cerrado', `Dejaste caer ${bizName}, que cerró sus puertas definitivamente.`);
    return `${lead} baja la santamaría: «Se acabó una etapa. Nadie quiso apostar por este lugar.»`;
  }

  function applyEmpleadoEjemplarOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    if (choiceId === 'confrontar_jefe') {
      if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + 50;
      adjustLoyalty(lead, 'Jugador', -10, 'Exigiste compensación frente al favoritismo.');
      syncRel(lead, 2, 4, 4);
      finishArc(arc, 'bono_arrancado', `Confrontaste a ${lead} y lograste un bono de $50 y respeto en el puesto.`);
      return `${lead} suspira y saca $50: «Tienes razón en una cosa: sin ti esto no camina. Toma esto y seguimos hablando.»`;
    }
    if (choiceId === 'reclamo_sindical') {
      adjustLoyalty('Mateo, sindicalista', 'Jugador', 35, 'Lideraste un reclamo laboral justo.');
      adjustLoyalty(lead, 'Jugador', -45, 'Llevaste el conflicto al sindicato.');
      syncRel(lead, -15, -18, 25);
      publishRumorOrNews('Mateo, sindicalista', `Trabajadores denuncian favoritismo en el negocio de ${lead}.`, 'Tensión laboral por ascensos irregulares', 'local');
      finishArc(arc, 'reclamo_sindical', `Junto a Mateo, sindicalista expusiste el favoritismo de ${lead} y agitaste el sector laboral.`);
      return `Mateo te da una palmada: «Así se defiende el trabajo digno. ${lead} ya no va a poder tapar esto.»`;
    }
    if (typeof S !== 'undefined' && S.st) S.st.jobEmployer = null;
    adjustLoyalty(lead, 'Jugador', -20, 'Renunciaste por dignidad ante el favoritismo.');
    finishArc(arc, 'renuncia_digna', `Renunciaste frente al favoritismo de ${lead} para construir tu propio camino.`);
    return `Dejas el uniforme doblado sobre el mostrador. ${lead} sabe que acaba de perder a su mejor trabajador.`;
  }

  function applyGuerraComercialOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const rival = arc.cast.rival;
    const businesses = (typeof S !== 'undefined' && S.bizEco && S.bizEco.businesses) || {};
    const bizA = businesses[arc.refs.bizAId];
    const bizB = businesses[arc.refs.bizBId];
    if (choiceId === 'apoyar_local') {
      if (bizA) bizA.cash = (Number(bizA.cash) || 0) + 60;
      if (bizB) bizB.cash = Math.max(10, (Number(bizB.cash) || 0) - 50);
      adjustLoyalty(lead, 'Jugador', 40, `Respaldaste a ${arc.refs.bizAName} en plena guerra comercial.`);
      adjustLoyalty(rival, 'Jugador', -45, `Inclinaste la guerra comercial en su contra.`);
      syncRel(lead, 12, 14, -10);
      syncRel(rival, -14, -16, 22);
      finishArc(arc, 'guerra_aliado_gana', `Respaldaste a ${arc.refs.bizAName}, que se impuso sobre ${arc.refs.bizBName}.`);
      return `${lead} celebra: «Con tu respaldo aguantamos la tormenta. ${rival} ya no nos saca del mapa.»`;
    }
    if (choiceId === 'mediar_acuerdo') {
      adjustLoyalty(lead, 'Jugador', 22, 'Mediaste una tregua comercial justa.');
      adjustLoyalty(rival, 'Jugador', 22, 'Mediaste una tregua comercial justa.');
      syncRel(lead, 8, 10, -6);
      syncRel(rival, 8, 10, -6);
      publishRumorOrNews('Yeyo, ambulante', `${arc.refs.bizAName} y ${arc.refs.bizBName} firmaron tregua comercial gracias a tu mediación.`, 'Acuerdo comercial calma precios en el barrio', 'empresas');
      finishArc(arc, 'guerra_tregua', `Mediaste un acuerdo de convivencia entre ${arc.refs.bizAName} y ${arc.refs.bizBName}.`);
      return `Tanto ${lead} como ${rival} aceptan repartir horarios y ofertas. El barrio respira aliviado.`;
    }
    if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + 75;
    if (bizA) bizA.cash = Math.max(10, (Number(bizA.cash) || 0) - 30);
    if (bizB) bizB.cash = Math.max(10, (Number(bizB.cash) || 0) - 30);
    adjustLoyalty(lead, 'Jugador', -35, 'Aprovechaste su guerra comercial para lucrarte.');
    adjustLoyalty(rival, 'Jugador', -35, 'Aprovechaste su guerra comercial para lucrarte.');
    finishArc(arc, 'guerra_oportunismo', `Aprovechaste la guerra entre ${arc.refs.bizAName} y ${arc.refs.bizBName}, ganando $75 y dos rivales.`);
    return `Captaste clientes de ambos bandos y sumaste $75, pero ni ${lead} ni ${rival} te lo perdonarán pronto.`;
  }

  function applyAmorInteresadoOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    if (choiceId === 'probar_intenciones') {
      if (arc.refs.secretId) advanceSecret(arc.refs.secretId, 70, 'Jugador');
      adjustLoyalty(lead, 'Jugador', 15, 'Te enfrentaste a la verdad sin humillarlo.');
      syncRel(lead, 4, 8, -4);
      finishArc(arc, 'amor_sincerado', `Confrontaste las contradicciones de ${lead}; las cartas quedaron sobre la mesa sin perder tu patrimonio.`);
      return `${lead} baja la guardia: «Está bien, me acerqué porque vi que estabas progresando... pero no esperaba que me hablaras con tanta claridad.»`;
    }
    if (choiceId === 'seguir_sabiendo') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - 65);
      adjustEmotionalDebt(lead, 'Jugador', 25, 'Te aprovechó $65 sabiendo tú sus intenciones.');
      syncRel(lead, 10, -4, 0);
      finishArc(arc, 'amor_costoso', `Entregaste $65 a ${lead} sabiendo sus intenciones; la cercanía creció a un alto costo.`);
      return `${lead} sonríe encantado al guardar los $65: «Sabía que podía contar contigo.»`;
    }
    adjustLoyalty(lead, 'Jugador', -40, 'Cortaste la relación señalando su interés.');
    adjustJealousy(lead, 'Jugador', 35);
    syncRel(lead, -14, -12, 20);
    publishRumorOrNews(lead, `Hubo ruptura sonada con el Jugador; las versiones en el barrio están divididas.`, null);
    finishArc(arc, 'amor_cortado', `Cortaste de raíz con ${lead} y protegiste tus bienes, desatando chismes en el sector.`);
    return `${lead} se levanta ofendido: «Qué fácil es juzgar cuando tienes dinero. Ya verás.»`;
  }

  function applyPrecioFamaOutcome(arc, choiceId) {
    const lead = arc.cast.lead;
    const rival = arc.cast.rival;
    if (choiceId === 'respaldar_comunidad') {
      if (typeof S !== 'undefined') S.m = Math.max(0, (Number(S.m) || 0) - 40);
      if (typeof S !== 'undefined' && S.hon) S.hon.g = (Number(S.hon.g) || 0) + 10;
      adjustLoyalty(lead, 'Jugador', 35, 'Usaste tu fama para respaldar al barrio.');
      syncRel(lead, 12, 14, -10);
      publishRumorOrNews(lead, `El Jugador destinó recursos propios a mejorar el sector pese a los rumores.`, 'Reconocimiento vecinal silencia críticas', 'local');
      finishArc(arc, 'fama_liderazgo', `Invertiste $40 en la comunidad y convertiste tu fama en respeto real.`);
      return `${lead} sonríe orgullosa: «Con hechos así, los chismes de ${rival} se caen solos.»`;
    }
    if (choiceId === 'desmentir_rival') {
      adjustLoyalty(rival, 'Jugador', -55, 'Lo desenmascaraste en público.');
      adjustJealousy(rival, 'Jugador', 50);
      syncRel(rival, -18, -20, 30);
      publishRumorOrNews('Sofía, periodista', `Cruce público entre el Jugador y ${rival} divide al barrio.`, `Tensión pública entre figuras del sector`, 'local');
      finishArc(arc, 'fama_guerra_publica', `Enfrentaste a ${rival} en Diario Cero; defendiste tu nombre pero ganaste un enemigo frontal.`);
      return `El titular sale esa misma tarde. Ganaste el debate, pero ${rival} ya busca revancha.`;
    }
    adjustLoyalty(lead, 'Jugador', 5, 'Elegiste prudencia ante el ruido.');
    finishArc(arc, 'fama_perfil_bajo', `Rechazaste oportunistas y bajaste el perfil hasta que pasó la tormenta mediática.`);
    return `Decides alejarte del ruido y enfocarte en los tuyos. Los oportunistas se cansan y se marchan.`;
  }

  // =========================================================================
  // 9. PUENTE CON DIALOGUE_WORLD, UI (#pie / #dlg) Y COMPORTAMIENTO NPC
  // =========================================================================
  function getPendingEncounterForNpc(npcName) {
    const st = ensure();
    return st.encounters.find(e => e && e.npc === npcName && (e.status === 'pending' || e.status === 'presented')) || null;
  }

  function openEncounterDialog(npc, encounterId) {
    const st = ensure();
    const enc = st.encounters.find(e => e && e.id === encounterId);
    if (!enc || (enc.status !== 'pending' && enc.status !== 'presented')) {
      return 'Ese asunto ya quedó cerrado.';
    }
    enc.status = 'presented';
    if (typeof show !== 'function') return enc.prompt;
    const opts = enc.choices.map(ch => [
      ch.label,
      () => {
        const res = resolveEncounter(enc.id, ch.id);
        return res.msg || '';
      },
      ch.tone === 'rival' ? 'dng' : ch.tone === 'ally' ? 'pri' : ''
    ]);
    opts.push(['← Dejarlo para después', () => '', 'cls']);
    show({
      n: `${npc.n} · ${enc.title}`,
      x: npc.x || npc.px || 0,
      z: npc.z || npc.pz || 0,
      actor: npc,
      o: () => opts
    }, enc.prompt);
    return '';
  }

  function npcOptions(npc) {
    if (!npc || !npc.n) return [];
    const enc = getPendingEncounterForNpc(npc.n);
    if (!enc) return [];
    return [[`⚡ Asunto pendiente: ${enc.title}`, () => openEncounterDialog(npc, enc.id), 'pri']];
  }

  function getSubtleCue(npc) {
    if (!npc || !npc.n) return '';
    const st = ensure();
    const enc = getPendingEncounterForNpc(npc.n);
    if (enc) return `Tenemos un asunto pendiente sobre «${enc.title}». Hablémoslo claro.`;
    const arc = activeArcs('player').find(a => a.cast && (a.cast.lead === npc.n || a.cast.ally === npc.n || a.cast.witness === npc.n));
    if (arc) {
      if (arc.family === 'el_aprendiz' && arc.cast.lead === npc.n) return 'Los repuestos están carísimos este mes... pero tranquilo, el taller sigue en pie.';
      if (arc.family === 'deuda_peligrosa' && arc.cast.lead === npc.n) return 'Ando con la cabeza llena de cuentas... luego cuadramos bien lo nuestro.';
      if (arc.family === 'socio_desleal' && arc.cast.lead === npc.n) return 'El negocio por fin está respirando, aunque aquí todavía hay muchos gastos que solo yo cargo.';
      if (arc.family === 'ultima_oportunidad' && arc.cast.lead === npc.n) return 'No he dormido pensando en el alquiler... ojalá aparezca una salida antes del viernes.';
      if (arc.family === 'vecino_sospechoso' && arc.cast.lead === npc.n) return '¿Qué miras tanto? Yo solo hago mis diligencias como todo el mundo.';
      if (arc.family === 'imperio_caido' && arc.cast.lead === npc.n) return 'Cuando un negocio tiembla, enseguida aparecen los buitres.';
      if (arc.family === 'empleado_ejemplar' && arc.cast.lead === npc.n) return 'Aquí las decisiones de mando las tomo yo, no las horas que cuente cada quien.';
      if (arc.family === 'guerra_comercial' && (arc.cast.lead === npc.n || arc.cast.rival === npc.n)) return 'Esta pelea de precios no la aguantamos los dos; alguien va a tener que ceder.';
      if (arc.family === 'amor_interesado' && arc.cast.lead === npc.n) return 'Me encanta la gente que sabe salir adelante como tú... tenemos que vernos más.';
      if (arc.family === 'precio_fama' && arc.cast.lead === npc.n) return 'Tu nombre está en boca de todo el barrio esta semana; cuida con quién te rodeas.';
    }
    const worldArc = activeArcs('world')[0];
    if (worldArc && worldArc.cast && (worldArc.cast.lead === npc.n || worldArc.cast.rival === npc.n)) {
      return `Ando metido en un lío con ${worldArc.cast.lead === npc.n ? worldArc.cast.rival : worldArc.cast.lead}; esta semana se decide todo.`;
    }
    const p = st.psychology[npc.n];
    if (p && p.emotionalMemory && p.emotionalMemory[0] && (currentDay() - p.emotionalMemory[0].day) <= 10) {
      const mem = p.emotionalMemory[0];
      if (mem.intensity >= 30) return `Todavía tengo presente lo que hiciste: ${mem.summary}`;
      if (mem.intensity <= -30) return `No se me olvida lo que pasó: ${mem.summary}`;
    }
    return '';
  }

  function getNpcBehaviorHints(npcName) {
    const p = getPsych(npcName);
    const enc = getPendingEncounterForNpc(npcName);
    return {
      avoidPlayer: !!(p && p.avoiding && p.avoiding.Jugador),
      hasUrgentEncounter: !!enc,
      loyaltyToPlayer: p ? (p.loyalty.Jugador || 0) : 0,
      emotionalDebtToPlayer: p ? (p.emotionalDebt.Jugador || 0) : 0
    };
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function processAftermathEchoes(st) {
    const today = currentDay();
    const allyCodes = new Set(['familia_salvada', 'imperio_rescatado', 'sociedad_taller', 'deuda_perdonada', 'guerra_aliado_gana', 'fama_liderazgo', 'rescate_comunitario']);
    const rivalCodes = new Set(['rivalidad_taller', 'traicion_expuesta', 'imperio_adquirido', 'vecino_denunciado', 'deuda_ruptura', 'fama_guerra_publica', 'guerra_oportunismo', 'amor_cortado']);

    const entry = st.chronicle.find(c => c && !c.echoed && c.scope !== 'world' && (today - (c.resolvedDay || 0)) >= 4 && (allyCodes.has(c.code) || rivalCodes.has(c.code)));
    if (!entry) return null;

    entry.echoed = true;
    entry.echoDay = today;
    const lead = entry.lead || 'Un vecino';
    let echoSummary = '';

    if (allyCodes.has(entry.code)) {
      const bonus = 35;
      if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + bonus;
      adjustEmotionalDebt(lead, 'Jugador', -20, `Devolvió parte de su gratitud por «${entry.code}».`);
      syncRel(lead, 4, 5, -4);
      echoSummary = `${lead} no olvidó tu apoyo (${entry.code}) y te envió $${bonus} en señal de gratitud y respaldo.`;
      sendChat(lead, `Oye, no me olvidé de lo que hiciste por mí. Ahí te mando $${bonus} y si necesitas una mano en el barrio, ya sabes dónde estoy.`);
    } else {
      if (typeof S !== 'undefined' && S.hon && typeof S.hon.g === 'number') S.hon.g = Math.max(-50, S.hon.g - 2);
      adjustJealousy(lead, 'Jugador', 10);
      echoSummary = `${lead} sigue guardando rencor tras «${entry.code}» y volvió a mover rumores en tu contra.`;
      publishRumorOrNews(lead, `${lead} volvió a señalar al Jugador por el conflicto pasado (${entry.code}).`, null);
      sendChat(lead, 'No creas que aquí se nos olvidó lo que hiciste. La isla es pequeña.');
    }

    entry.echoSummary = echoSummary;
    recordEmotionalMemory(lead, 'Jugador', 'eco_historia', allyCodes.has(entry.code) ? 20 : -20, echoSummary);
    emitNexus('narrative:echo_triggered', {
      sourceId: entry.arcId || `echo_${today}`,
      district: 'barrio',
      summary: echoSummary,
      data: { family: entry.family, code: entry.code, lead, kind: allyCodes.has(entry.code) ? 'ally' : 'rival' }
    });
    return { entry, summary: echoSummary };
  }

  function renderChronicleHtml() {
    const st = ensure();
    const pArcs = activeArcs('player');
    const wArcs = activeArcs('world');
    const activePromises = st.promises.filter(p => p && p.status === 'active').slice(0, 5);
    const bonds = Object.entries(st.psychology || {})
      .map(([name, p]) => ({
        name,
        loyalty: Number(p && p.loyalty && p.loyalty.Jugador) || 0,
        debt: Number(p && p.emotionalDebt && p.emotionalDebt.Jugador) || 0
      }))
      .filter(b => Math.abs(b.loyalty) >= 15 || Math.abs(b.debt) >= 15)
      .sort((a, b) => (Math.abs(b.loyalty) + Math.abs(b.debt)) - (Math.abs(a.loyalty) + Math.abs(a.debt)))
      .slice(0, 6);

    const activeHtml = pArcs.length
      ? pArcs.map(a => `<article class="mi-story-item"><span>${escapeHtml(a.family.replace(/_/g, ' '))} · ${escapeHtml(a.stage)}</span><p><b>${escapeHtml(a.cast.lead || 'Vecino')}</b>: ${escapeHtml((a.beats[a.beats.length - 1] && a.beats[a.beats.length - 1].summary) || '')}</p></article>`).join('')
      : '<p class="mi-muted">No tienes conflictos narrativos abiertos hoy; el barrio observa tus próximos pasos.</p>';

    const promisesHtml = activePromises.length
      ? activePromises.map(pr => `<article class="mi-story-item"><span>Vence día ${pr.dueDay}</span><p>${escapeHtml(pr.from)} → ${escapeHtml(pr.to)}: ${escapeHtml(pr.summary)}</p></article>`).join('')
      : '';

    const bondsHtml = bonds.length
      ? bonds.map(b => `<span class="mi-tag">${escapeHtml(b.name)}: ${b.loyalty >= 0 ? '🤝' : '⚡'} lealtad ${b.loyalty >= 0 ? '+' : ''}${b.loyalty}${b.debt ? ` · deuda moral ${b.debt >= 0 ? '+' : ''}${b.debt}` : ''}</span>`).join(' ')
      : '';

    const historyHtml = st.chronicle.length
      ? st.chronicle.slice(0, 8).map(c => `<article class="mi-story-item"><span>Día ${c.resolvedDay}${c.scope === 'world' ? ' · Ciudad' : ''}</span><p>${escapeHtml(c.summary)}${c.echoSummary ? `<br><small class="mi-muted">Eco (día ${c.echoDay}): ${escapeHtml(c.echoSummary)}</small>` : ''}</p></article>`).join('')
      : '<p class="mi-muted">Tus decisiones y sus consecuencias quedarán registradas aquí.</p>';

    const worldNote = wArcs.length ? `<p class="mi-muted">Mientras tanto, ocurren ${wArcs.length} historia(s) paralela(s) entre vecinos en la ciudad.</p>` : '';

    return `<section class="mi-section"><div class="mi-section-heading"><div><span class="mi-eyebrow">CRÓNICA EMERGENTE</span><h3>Historias vividas</h3></div><span class="mi-count">${st.chronicle.length} desenlaces</span></div><div class="mi-story">${activeHtml}${promisesHtml}</div>${bondsHtml ? `<div class="mi-choices" style="margin-top:8px">${bondsHtml}</div>` : ''}${worldNote}<div class="mi-story" style="margin-top:8px">${historyHtml}</div></section>`;
  }

  function getChronicleSummary() {
    const st = ensure();
    return {
      activeArcs: activeArcs(),
      activePromises: st.promises.filter(p => p && p.status === 'active'),
      chronicle: st.chronicle.slice(0, 20)
    };
  }

  // =========================================================================
  // 10. CICLO DIARIO, TICK LENTO Y CONEXIÓN CON WORLD_NEXUS
  // =========================================================================
  function subscribeWorldNexus() {
    if (_subscribed) return;
    if (typeof WORLD_NEXUS === 'undefined' || typeof WORLD_NEXUS.on !== 'function') return;
    _subscribed = true;
    WORLD_NEXUS.on('*', evt => {
      if (!evt || !evt.signal || String(evt.signal).startsWith('narrative:')) return;
      const st = ensure();
      st.signals.unshift({ id: evt.id, signal: evt.signal, district: evt.district, day: evt.day || currentDay(), summary: evt.summary });
      if (st.signals.length > 40) st.signals.length = 40;
    });
  }

  function dailyTick() {
    const st = ensure();
    subscribeWorldNexus();
    const today = currentDay();
    if (st.lastDailyD === today) return st;
    st.lastDailyD = today;

    checkPromisesDaily();
    processAftermathEchoes(st);
    detectFrictions();
    activeArcs().forEach(arc => advanceArc(arc));

    // Caducar encuentros vencidos
    st.encounters.forEach(enc => {
      if (enc && (enc.status === 'pending' || enc.status === 'presented') && today > enc.expiresDay) {
        enc.status = 'expired';
      }
    });
    return st;
  }

  function tick(sdt) {
    _slowAcc += Number(sdt) || 0;
    if (_slowAcc < 3.0) return;
    _slowAcc = 0;
    subscribeWorldNexus();
  }

  return {
    VERSION,
    MAX_PLAYER_ARCS,
    MAX_WORLD_ARCS,
    ensure,
    getPsych,
    recordEmotionalMemory,
    adjustEmotionalDebt,
    adjustLoyalty,
    adjustJealousy,
    recordContradiction,
    createPromise,
    resolvePromise,
    registerSecret,
    advanceSecret,
    registerNpcDebt,
    investInNpcBusiness,
    detectFrictions,
    activeArcs,
    getPendingEncounterForNpc,
    openEncounterDialog,
    resolveEncounter,
    npcOptions,
    getSubtleCue,
    getNpcBehaviorHints,
    getChronicleSummary,
    renderChronicleHtml,
    processAftermathEchoes,
    dailyTick,
    tick
  };
})();
