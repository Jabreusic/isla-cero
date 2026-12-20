// ISLA CERO — 63: WORLD_NEXUS v2 — Bus Causal Sistémico, Adaptación Estructural (5 Niveles) y Expediente Causal
// Conecta INFRA, CARIB, ECO, CITY_ALIVE, INFO_GOV, NPC_MIND, NPC_SOCIAL, NEIGHBOR_UTILS y STRATEGIC_NPC
// mediante leyes causales generales (sin historias guionadas) para producir cadenas emergentes y adaptación real.
const WORLD_NEXUS = (() => {
  const DISTRICTS = [
    'barrio', 'ciudad', 'puerto', 'playa',
    'lomas_oeste', 'valle_verde', 'centro_norte',
    'bahia_norte', 'ensanche_sur', 'parque_ind_sur'
  ];
  const MAX_SYNC_DEPTH = 5;
  const MAX_LOG = 60;
  const MAX_ARCHIVE = 240;
  const listeners = Object.create(null);
  let sampleAcc = 0;

  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function defaultDistrictField() {
    return {
      powerStress: 0, waterStress: 0, sanitationStress: 0,
      scarcityStress: 0, securityStress: 0, netStress: 0,
      socialTension: 0, socialCohesion: 50,
      priceFactor: 1.0, barterBoost: 1.0, attractiveness: 50
    };
  }

  function defaultDistrictAdaptation() {
    return {
      outageNights: 0,
      outageHours: 0,
      outageStreakDays: 0,
      stableDays: 0,
      generatorsOwned: 0,
      gridDependency: 1.0,
      camerasInstalled: 0,
      altSupplierActive: false,
      infraTier: 1,
      infraFailures: 0,
      economyProfile: 'normal',
      fuelDemandBoost: 0,
      attractedBusinesses: 0,
      deliveryDelayFactor: 1.0
    };
  }

  function defaultState() {
    const field = {};
    const adaptation = {};
    DISTRICTS.forEach(d => {
      field[d] = defaultDistrictField();
      adaptation[d] = defaultDistrictAdaptation();
    });
    return {
      inited: 1,
      version: 2,
      field,
      adaptation,
      chainLog: [],
      events: {},
      eventOrder: [],
      dispatchQueue: [],
      crewCapacity: 2,
      cooldowns: {},
      playerHelpMemory: {},
      nextId: 1,
      lastDay: typeof S !== 'undefined' ? (S.d || 1) : 1,
      stats: { signals: 0, cascades: 0, adaptations: 0, preventions: 0, transformations: 0 }
    };
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultState();
    if (!S.nexus || typeof S.nexus !== 'object' || !S.nexus.field) {
      S.nexus = defaultState();
    }
    const nx = S.nexus;
    nx.version = 2;
    if (!nx.adaptation || typeof nx.adaptation !== 'object') nx.adaptation = {};
    DISTRICTS.forEach(d => {
      nx.field[d] = Object.assign(defaultDistrictField(), nx.field[d] || {});
      nx.adaptation[d] = Object.assign(defaultDistrictAdaptation(), nx.adaptation[d] || {});
    });
    if (!Array.isArray(nx.chainLog)) nx.chainLog = [];
    if (!nx.events || typeof nx.events !== 'object') nx.events = {};
    if (!Array.isArray(nx.eventOrder)) nx.eventOrder = [];
    if (!Array.isArray(nx.dispatchQueue)) nx.dispatchQueue = [];
    if (!Number.isFinite(nx.crewCapacity)) nx.crewCapacity = 2;
    if (!nx.cooldowns || typeof nx.cooldowns !== 'object') nx.cooldowns = {};
    if (!nx.playerHelpMemory || typeof nx.playerHelpMemory !== 'object') nx.playerHelpMemory = {};
    if (!nx.stats) nx.stats = { signals: 0, cascades: 0, adaptations: 0, preventions: 0, transformations: 0 };
    if (!Number.isFinite(nx.lastDay)) nx.lastDay = S.d || 1;
    return nx;
  }

  function on(signal, handler) {
    if (!signal || typeof handler !== 'function') return;
    if (!listeners[signal]) listeners[signal] = [];
    listeners[signal].push(handler);
  }

  function archiveEvent(nx, evt) {
    nx.events[evt.id] = evt;
    nx.eventOrder.push(evt.id);
    if (nx.eventOrder.length > MAX_ARCHIVE) {
      const oldId = nx.eventOrder.shift();
      delete nx.events[oldId];
    }
    nx.chainLog.unshift(evt);
    if (nx.chainLog.length > MAX_LOG) nx.chainLog.length = MAX_LOG;
  }

  function emit(signal, payload = {}) {
    const nx = ensure();
    const depth = Number(payload.depth || 0);
    if (depth > MAX_SYNC_DEPTH) return null;

    const dist = payload.district || 'barrio';
    const data = payload.data || {};
    const sourceId = payload.sourceId || data.sourceId || data.bId || data.faultId || data.shopId || 'district';
    const nowT = typeof tm === 'number' ? tm : 0;
    const cdSec = payload.cooldown !== undefined ? payload.cooldown : 12;
    const cdKey = `${signal}:${dist}:${sourceId}`;

    // Evitar duplicados en caliente y tras guardar/cargar usando el cooldown persistido
    if (!payload.force && nx.cooldowns[cdKey] !== undefined && nowT < nx.cooldowns[cdKey]) return null;
    nx.cooldowns[cdKey] = nowT + cdSec;

    const parent = payload.causeId ? nx.events[payload.causeId] : null;
    const rootCauseId = payload.rootCauseId || (parent ? (parent.rootCauseId || parent.id) : null);

    const evt = {
      id: `nx_${nx.nextId++}`,
      signal,
      district: dist,
      sourceId,
      causeId: payload.causeId || null,
      rootCauseId,
      depth,
      day: payload.day !== undefined ? payload.day : (typeof S !== 'undefined' ? (S.d || 1) : 1),
      hour: payload.hour !== undefined ? payload.hour : (typeof S !== 'undefined' ? Math.floor(((S.t || 0) % 1440) / 60) : 0),
      summary: payload.summary || `${signal} en ${dist}`,
      affected: Array.isArray(payload.affected) ? payload.affected.slice(0, 12) : [],
      playerInvolved: !!payload.playerInvolved,
      status: payload.status || 'active',
      data
    };

    nx.stats.signals++;
    if (depth > 0 || evt.causeId) nx.stats.cascades++;
    archiveEvent(nx, evt);

    const fns = (listeners[signal] || []).concat(listeners['*'] || []);
    for (const fn of fns) {
      try { fn(evt, nx); } catch (e) { /* aislar fallo de un suscriptor */ }
    }
    return evt;
  }

  // Enlazar consecuencias longitudinales a través de días/semanas sin tope de 5 saltos síncronos
  function linkConsequence(parentEventId, signal, payload = {}) {
    const nx = ensure();
    const parent = nx.events[parentEventId];
    return emit(signal, Object.assign({}, payload, {
      causeId: parentEventId,
      rootCauseId: parent ? (parent.rootCauseId || parent.id) : parentEventId,
      depth: 0,
      force: payload.force !== undefined ? payload.force : true
    }));
  }

  // Gestión de cola institucional con capacidad finita y repriorización dinámica
  function enqueueDispatch(nx, kind, dist, sourceId, priority, causeId) {
    const existing = nx.dispatchQueue.find(t => t.kind === kind && t.district === dist && t.sourceId === sourceId && t.status !== 'done');
    if (existing) {
      existing.priority = Math.max(existing.priority, priority);
      rebalanceDispatch(nx);
      return existing;
    }
    const ticket = {
      id: `dsp_${nx.nextId++}`,
      kind,
      district: dist,
      sourceId: sourceId || 'district',
      priority: Number(priority || 50),
      status: 'pending',
      assignedCrew: null,
      createdDay: typeof S !== 'undefined' ? (S.d || 1) : 1,
      causeId: causeId || null
    };
    nx.dispatchQueue.push(ticket);
    rebalanceDispatch(nx);
    return ticket;
  }

  function rebalanceDispatch(nx) {
    const open = nx.dispatchQueue.filter(t => t.status !== 'done');
    open.sort((a, b) => (b.priority - a.priority) || (a.createdDay - b.createdDay));
    const cap = Math.max(1, nx.crewCapacity || 2);
    open.forEach((t, idx) => {
      if (idx < cap) {
        t.status = 'assigned';
        t.assignedCrew = `cuadrilla_${idx + 1}`;
      } else {
        t.status = 'pending';
        t.assignedCrew = null;
      }
    });
  }

  function resolveDispatch(nx, kind, dist, sourceId) {
    let resolved = 0;
    nx.dispatchQueue.forEach(t => {
      if (t.status === 'done') return;
      const matchKind = !kind || t.kind === kind;
      const matchDist = !dist || t.district === dist;
      const matchSrc = !sourceId || sourceId === 'district' || t.sourceId === sourceId;
      if (matchKind && matchDist && matchSrc) {
        t.status = 'done';
        t.assignedCrew = null;
        resolved++;
      }
    });
    if (resolved > 0) rebalanceDispatch(nx);
    return resolved;
  }

  // Calcular cohesión comunitaria real del distrito (independiente del honor personal S.hon.g del jugador)
  function computeSocialCohesion(d, nx) {
    const ad = nx.adaptation[d];
    const f = nx.field[d];
    const heat = (typeof S !== 'undefined' && S.eco && S.eco.heat && S.eco.heat[d]) || 0;
    let relBonus = 0;
    if (typeof S !== 'undefined' && S.life && S.life.rels) {
      const vals = Object.values(S.life.rels).filter(v => typeof v === 'number');
      if (vals.length) {
        const avgRel = vals.reduce((a, b) => a + b, 0) / vals.length;
        relBonus = clampN((avgRel - 10) * 0.4, -10, 15);
      }
    }
    const helpBonus = Math.min(14, ((nx.playerHelpMemory[d] && nx.playerHelpMemory[d].length) || 0) * 3.5);
    const stabilityBonus = Math.min(24, (ad.stableDays || 0) * 0.6);
    const crimePenalty = Math.min(35, heat * 0.75);
    const base = typeof f.socialCohesion === 'number' ? f.socialCohesion : 50;
    const target = clampN(Math.round(45 + stabilityBonus + relBonus + helpBonus - crimePenalty), 5, 95);
    return Math.round(base * 0.6 + target * 0.4);
  }

  // Calcular campo de presiones reales por distrito leyendo el estado vivo de los módulos existentes
  function recomputeField() {
    const nx = ensure();
    const inf = typeof INFRA !== 'undefined' && INFRA.ensure ? INFRA.ensure() : null;
    const car = typeof CARIB !== 'undefined' && CARIB.ensure ? CARIB.ensure() : null;
    const heatMap = (typeof S !== 'undefined' && S.eco && S.eco.heat) ? S.eco.heat : {};
    const isNight = typeof NT !== 'undefined' ? !!NT : false;
    const globalBlk = typeof BLK !== 'undefined' ? !!BLK : false;
    const watCut = !!(typeof S !== 'undefined' && S.grid && S.grid.watCut);
    const netCut = !!(typeof S !== 'undefined' && S.grid && S.grid.netCut);
    const unionStrike = !!(car && car.union && car.union.strike);
    const termFuel = inf && inf.fuel && inf.fuel.terminal;
    const lowFuel = !!(inf && inf.fuel && (
      (inf.fuel.diesel !== undefined && inf.fuel.diesel < 25) ||
      (inf.fuel.gasoline !== undefined && inf.fuel.gasoline < 25) ||
      (termFuel && termFuel.diesel && termFuel.diesel.stock < 600) ||
      (termFuel && termFuel.gasolina && termFuel.gasolina.stock < 600)
    ));

    DISTRICTS.forEach(d => {
      const f = nx.field[d];
      const ad = nx.adaptation[d];

      // 1. Estrés eléctrico (mitigado por dependencia real de la red: generadores privados + tier infraestructura)
      let pwr = globalBlk ? 72 : 0;
      const sub = inf && inf.power && inf.power.substations && inf.power.substations[d];
      if (sub && ((sub.status && sub.status !== 'ok') || sub.ok === false || sub.ok === 0 || sub.fault)) pwr = Math.max(pwr, 85);
      if (typeof UBOX !== 'undefined' && Array.isArray(UBOX)) {
        const nowT = typeof tm === 'number' ? tm : 0;
        const cutBoxes = UBOX.filter(u => u.sty === d && u.cutUntil > nowT).length;
        if (cutBoxes > 0) pwr = Math.max(pwr, Math.min(100, 35 + cutBoxes * 20));
      }
      const depMult = clampN(ad.gridDependency || 1.0, 0.3, 1.0);
      const tierMult = ad.infraTier >= 3 ? 0.72 : ad.infraTier === 2 ? 0.86 : 1.0;
      f.powerStress = clampN(Math.round(pwr * depMult * tierMult), 0, 100);

      // 2. Estrés hídrico
      let wat = (watCut && d === 'barrio') ? 78 : watCut ? 45 : 0;
      const dep = inf && inf.water && ((inf.water.reservoirs && inf.water.reservoirs[d]) || (inf.water.deposits && inf.water.deposits[d]) || (inf.water.districts && inf.water.districts[d]));
      if (dep) {
        if (typeof dep.pressure === 'number' && dep.pressure < 40) wat = Math.max(wat, Math.round((45 - dep.pressure) * 2.2));
        if (typeof dep.level === 'number' && dep.level < 30) wat = Math.max(wat, Math.round((35 - dep.level) * 2.5));
        if (dep.leak || dep.contaminated) wat = Math.max(wat, 65);
      }
      f.waterStress = clampN(Math.round(wat), 0, 100);

      // 3. Estrés sanitario (basura acumulada / desbordada en zafacones del distrito)
      let san = 0;
      if (car && car.trash && Array.isArray(car.trash.bins)) {
        const bins = car.trash.bins.filter(b => b.dist === d);
        if (bins.length) {
          const avgFill = bins.reduce((a, b) => a + (b.fill || 0), 0) / bins.length;
          const over = bins.filter(b => (b.fill || 0) >= 80).length;
          san = Math.max(0, (avgFill - 35) * 1.2) + over * 18;
        }
      }
      f.sanitationStress = clampN(Math.round(san), 0, 100);

      // 4. Estrés de escasez (mitigado si comercios activaron proveedores alternos)
      const strikePenalty = unionStrike ? (ad.altSupplierActive ? 14 : 34) : 0;
      let scar = strikePenalty + (lowFuel ? 32 : 0);
      if (inf && inf.shops) {
        const dShops = Object.values(inf.shops).filter(sh => (sh.dist || sh.district || 'barrio') === d);
        if (dShops.length) {
          let emptyItems = 0, totalItems = 0;
          dShops.forEach(sh => {
            if (!sh.stock) return;
            Object.values(sh.stock).forEach(qty => { totalItems++; if (qty <= 2) emptyItems++; });
          });
          if (totalItems > 0) scar += Math.round((emptyItems / totalItems) * 65);
        }
      }
      f.scarcityStress = clampN(Math.round(scar), 0, 100);

      // 5. Estrés de seguridad (cámaras instaladas disuaden el delito local)
      const camDeterrence = Math.min(30, (ad.camerasInstalled || 0) * 10);
      let sec = Math.max(0, Math.min(75, (heatMap[d] || 0) * 1.35) - camDeterrence);
      if (isNight && f.powerStress >= 50) sec += Math.max(8, 25 - Math.round(camDeterrence * 0.5));
      f.securityStress = clampN(Math.round(sec), 0, 100);

      // 6. Estrés de telecomunicaciones
      let net = netCut ? 75 : 0;
      const nd = inf && inf.net && inf.net.nodes && inf.net.nodes[d];
      const ndSt = nd && (nd.status || nd.state);
      if (ndSt && (ndSt === 'caido' || ndSt === 'lento' || ndSt === 'averia')) net = Math.max(net, ndSt === 'lento' ? 45 : 90);
      f.netStress = clampN(Math.round(net), 0, 100);

      // 7. Tensión social compuesta y cohesión comunitaria
      const stresses = [f.powerStress, f.waterStress, f.sanitationStress, f.scarcityStress, f.securityStress];
      const activeCount = stresses.filter(v => v >= 50).length;
      const avg = stresses.reduce((a, b) => a + b, 0) / stresses.length;
      f.socialTension = clampN(Math.round(avg + (activeCount >= 2 ? (activeCount - 1) * 14 : 0)), 0, 100);
      f.socialCohesion = computeSocialCohesion(d, nx);

      // Factores derivados (precios, trueque y atractivo orgánico del distrito)
      f.priceFactor = +(1 + (f.scarcityStress * 0.0035) + (f.securityStress * 0.0015)).toFixed(2);
      f.barterBoost = +(1 + (f.scarcityStress * 0.012) + (f.powerStress * 0.004)).toFixed(2);
      f.attractiveness = clampN(Math.round(60 + Math.min(25, ad.stableDays * 0.4) - (f.securityStress * 0.5) - (f.sanitationStress * 0.35)), 5, 100);
    });
    return nx.field;
  }

  // Helper seguro para propagar rumor/noticia sin romper separación ciudadano/motor
  function broadcastRumor(dist, title, body, verified) {
    if (typeof INFO_GOV !== 'undefined' && typeof INFO_GOV.publishInfo === 'function') {
      INFO_GOV.publishInfo({
        kind: verified ? 'confirmada' : 'rumor',
        scope: 'publica',
        district: dist,
        title,
        body
      });
    } else if (typeof news === 'function') {
      news(`${title}: ${body}`);
    }
  }

  // =========================================================================
  // LEYES CAUSALES UNIVERSALES (SIN HISTORIAS GUIONADAS)
  // =========================================================================

  // Ley 1: Basura desbordada -> deterioro sanitario NPC -> demanda médica real (mayor cerca de hospital/clínica)
  on('trash_overflow', (evt, nx) => {
    const d = evt.district;
    const nearHospital = !!(evt.data && evt.data.nearHospital);
    const affectedActors = [];
    let sickCount = 0;

    if (typeof AM !== 'undefined' && Array.isArray(AM)) {
      const locals = AM.filter(a => a.vis && a.L && typeof distAt === 'function' && distAt(a.x, a.z) === d);
      const maxHit = nearHospital ? 8 : 5;
      locals.slice(0, maxHit).forEach(a => {
        a.L.hp = Math.max(25, (a.L.hp || 100) - (nearHospital ? 8 : 6));
        a.L.e = Math.max(20, (a.L.e || 80) - 5);
        sickCount++;
        if (a.n) affectedActors.push(a.n);
      });
    }
    if (sickCount > 0 || nearHospital) {
      evt.affected = affectedActors;
      emit('health_demand', {
        district: d,
        sourceId: evt.sourceId,
        causeId: evt.id,
        depth: evt.depth + 1,
        affected: affectedActors,
        summary: `${sickCount || 2} vecinos afectados por basura acumulada en ${d}${nearHospital ? ' (entorno hospitalario)' : ''} buscan medicamentos`,
        data: { affected: sickCount || 2, nearHospital }
      });
    }
    if (typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
      S.city.distVal[d] = Math.max(0.55, +(S.city.distVal[d] - 0.015).toFixed(3));
    }
  });

  // Ley 2: Demanda médica -> compras reales de NPCs con su dinero + redirección a otra farmacia si se agota
  on('health_demand', (evt, nx) => {
    const d = evt.district;
    if (typeof INFRA === 'undefined' || !INFRA.ensure) return;
    const shops = INFRA.ensure().shops || {};
    const medShops = Object.entries(shops).filter(([id, sh]) =>
      sh && sh.stock && (/botica|clinica|farmacia/i.test(id) || /botica|clínica|clinica|farmacia/i.test(sh.n || ''))
    );
    if (!medShops.length) return;

    const findMedKey = sh => Object.keys(sh.stock).find(k => /med|agua|botiquin|remedio|suero/i.test(k)) || Object.keys(sh.stock)[0];
    const localPair = medShops.find(([, sh]) => (sh.dist || sh.district || 'barrio') === d) || medShops[0];
    const [localId, localShop] = localPair;
    const localKey = findMedKey(localShop);
    if (!localKey) return;

    const unitPrice = Math.round((localShop.unitPrice || 8) * priceFactor(d));
    const buyers = (typeof AM !== 'undefined' && Array.isArray(AM))
      ? AM.filter(a => a.vis && a.L && typeof distAt === 'function' && distAt(a.x, a.z) === d).slice(0, evt.data.affected || 3)
      : [];
    const needCount = buyers.length || Math.min(3, evt.data.affected || 2);

    let boughtLocal = 0;
    let redirectedCount = 0;
    let fallbackName = '';
    const affectedNames = [];

    for (let i = 0; i < needCount; i++) {
      const npc = buyers[i];
      // Si el NPC tiene dinero explícito, verificar si le alcanza
      if (npc && npc.L && typeof npc.L.m === 'number' && npc.L.m < unitPrice) continue;

      if ((localShop.stock[localKey] || 0) > 0) {
        localShop.stock[localKey] = Math.max(0, localShop.stock[localKey] - 1);
        if (npc && npc.L && typeof npc.L.m === 'number') npc.L.m -= unitPrice;
        localShop.cash = (localShop.cash || 0) + unitPrice;
        boughtLocal++;
        if (npc && npc.n) affectedNames.push(npc.n);
      } else {
        // Sin stock local: el enfermo busca otra farmacia con inventario disponible
        const alt = medShops.find(([id, sh]) => {
          if (id === localId) return false;
          const k = findMedKey(sh);
          return k && (sh.stock[k] || 0) > 0;
        });
        if (alt) {
          const [, altShop] = alt;
          const altKey = findMedKey(altShop);
          altShop.stock[altKey] = Math.max(0, altShop.stock[altKey] - 1);
          if (npc && npc.L && typeof npc.L.m === 'number') npc.L.m -= unitPrice;
          altShop.cash = (altShop.cash || 0) + unitPrice;
          redirectedCount++;
          fallbackName = altShop.n || alt[0];
          if (npc && npc.n) affectedNames.push(npc.n);
        }
      }
    }

    evt.data.boughtLocal = boughtLocal;
    evt.data.redirectedCount = redirectedCount;
    evt.data.redirectedTo = fallbackName || null;
    if (affectedNames.length) evt.affected = affectedNames;

    if ((localShop.stock[localKey] || 0) <= 2) {
      emit('stock_depleted', {
        district: d,
        sourceId: localId,
        causeId: evt.id,
        depth: evt.depth + 1,
        affected: affectedNames.concat(localShop.n || localId),
        summary: `Stock crítico de ${localKey} en ${localShop.n || localId}${fallbackName ? ` (enfermos acuden a ${fallbackName})` : ''}`,
        data: { item: localKey, shop: localShop.n || localId, shopId: localId, redirectedTo: fallbackName || null, redirectedCount }
      });
    }
  });

  // Ley 2b: Reabastecimiento de farmacia/comercio -> normaliza precios y escasez del distrito
  on('stock_replenished', (evt, nx) => {
    const d = evt.district;
    recomputeField();
    const f = nx.field[d];
    if (f) {
      f.scarcityStress = Math.max(0, Math.round(f.scarcityStress * 0.45));
      f.priceFactor = +(1 + (f.scarcityStress * 0.0035) + (f.securityStress * 0.0015)).toFixed(2);
      f.barterBoost = +(1 + (f.scarcityStress * 0.012) + (f.powerStress * 0.004)).toFixed(2);
    }
    evt.status = 'stabilized';
  });

  // Ley 3: Corte de luz / avería -> escalamiento progresivo por duración (apagón de 5 min no quiebra comercios; 3 días sí)
  on('power_cut', (evt, nx) => {
    const d = evt.district;
    const ad = nx.adaptation[d];
    const durationMin = Number((evt.data && evt.data.durationMin) !== undefined ? evt.data.durationMin : 90);
    const isBrief = durationMin < 30;
    const isNight = typeof NT !== 'undefined' ? !!NT : false;
    const priority = Number((evt.data && evt.data.priority) || (durationMin >= 180 ? 85 : 65));

    ad.infraFailures = (ad.infraFailures || 0) + 1;
    ad.outageHours = (ad.outageHours || 0) + (durationMin / 60);

    // Registrar ticket independiente por sourceId en cola de despacho finita
    enqueueDispatch(nx, 'power', d, evt.sourceId, priority, evt.id);

    if (typeof STRATEGIC_NPC !== 'undefined' && typeof STRATEGIC_NPC.requestRepair === 'function') {
      const actor = (typeof NP !== 'undefined' && NP[0]) ? NP[0].n : 'Vecino';
      STRATEGIC_NPC.requestRepair(actor, 'power', d);
    }

    // Un apagón breve (<30 min) NO provoca colapso económico ni caída de seguridad
    if (isBrief) {
      evt.data.economicImpact = 0;
      evt.status = 'stabilized';
      return;
    }

    // Impacto progresivo por horas sin luz, mitigado por generadores privados del distrito
    const hours = Math.max(1, durationMin / 60);
    const depMult = clampN(ad.gridDependency || 1.0, 0.3, 1.0);
    const lossScale = Math.round(hours * 12 * depMult);
    evt.data.economicImpact = lossScale;

    // Si hay generadores privados operando durante el corte, aumenta la demanda real de combustible
    if (ad.generatorsOwned > 0) {
      const fuelBurn = Math.round(ad.generatorsOwned * Math.max(1, hours * 0.8));
      ad.fuelDemandBoost = Math.min(60, (ad.fuelDemandBoost || 0) + fuelBurn);
      consumeDistrictFuel(fuelBurn, d, evt.id, evt.depth + 1);
    }

    // Si dura >= 24h (1 a 3 días), deteriora mercancía refrigerada y finanzas reales
    if (hours >= 24 && typeof INFRA !== 'undefined' && INFRA.ensure) {
      const shops = INFRA.ensure().shops || {};
      const spoiledShops = [];
      Object.entries(shops).forEach(([id, sh]) => {
        if ((sh.dist || sh.district || 'barrio') !== d) return;
        if (sh.hasGenerator) return;
        const spoilLoss = Math.round(lossScale * (hours >= 48 ? 2.2 : 1.0));
        sh.lostValue = (sh.lostValue || 0) + spoilLoss;
        if (typeof sh.cash === 'number') sh.cash = Math.max(0, sh.cash - spoilLoss);
        if (sh.stock) {
          Object.keys(sh.stock).forEach(k => {
            if (/leche|carne|pollo|pescado|queso|fritura|mangu|fresco|med/i.test(k)) {
              sh.stock[k] = Math.max(0, sh.stock[k] - Math.min(sh.stock[k], Math.ceil(hours / 24)));
            }
          });
        }
        spoiledShops.push(sh.n || id);
      });
      if (spoiledShops.length) {
        emit('refrigeration_loss', {
          district: d,
          sourceId: evt.sourceId,
          causeId: evt.id,
          depth: evt.depth + 1,
          affected: spoiledShops,
          status: 'irreversible',
          summary: `Pérdida de mercancía refrigerada tras ${Math.round(hours)}h sin luz en ${d}`,
          data: { hours, lossScale, shops: spoiledShops }
        });
      }
    }

    if (isNight) {
      ad.outageNights = (ad.outageNights || 0) + 1;
      const heatAdd = Math.max(2, Math.round(5 - Math.min(3, ad.camerasInstalled || 0)));
      if (typeof ECO !== 'undefined' && typeof ECO.addHeat === 'function') ECO.addHeat(d, heatAdd);
      else if (typeof S !== 'undefined' && S.eco && S.eco.heat) S.eco.heat[d] = (S.eco.heat[d] || 0) + heatAdd;
      emit('security_drop', {
        district: d,
        sourceId: evt.sourceId,
        causeId: evt.id,
        depth: evt.depth + 1,
        summary: `Oscuridad por corte eléctrico eleva oportunidad delictiva en ${d}`
      });
      // Nivel 3 (Adaptación): tras noches repetidas de apagón, vecinos/comercios adquieren generadores
      if (ad.outageNights >= 3) {
        triggerGeneratorAdaptation(nx, d, evt.id, evt.depth + 1);
      }
    }
    broadcastRumor(d, `Corte eléctrico en ${d}`, 'Comercios encienden plantas y vecinos buscan respaldo.', false);
  });

  function consumeDistrictFuel(liters, dist, causeId, depth) {
    if (typeof INFRA === 'undefined' || !INFRA.ensure) return;
    const inf = INFRA.ensure();
    if (!inf.fuel) return;
    let remaining = null;
    if (inf.fuel.terminal && inf.fuel.terminal.diesel) {
      inf.fuel.terminal.diesel.stock = Math.max(0, inf.fuel.terminal.diesel.stock - liters);
      remaining = inf.fuel.terminal.diesel.stock;
    } else if (typeof inf.fuel.diesel === 'number') {
      inf.fuel.diesel = Math.max(0, inf.fuel.diesel - liters);
      remaining = inf.fuel.diesel;
    }
    if (remaining !== null && remaining < 550) {
      const nx = ensure();
      nx.adaptation[dist].deliveryDelayFactor = Math.min(2.2, +(nx.adaptation[dist].deliveryDelayFactor + 0.25).toFixed(2));
      emit('fuel_shortage', {
        district: dist,
        sourceId: 'fuel_terminal',
        causeId,
        depth,
        summary: `Alta demanda de generadores reduce reservas de combustible (${remaining}L) y retrasa entregas`,
        data: { remaining, litersBurned: liters }
      });
    }
  }

  // Nivel 3 (Adaptación energética): compra real de generadores -> menos dependencia de red + más consumo de combustible
  function triggerGeneratorAdaptation(nx, dist, causeId, depth) {
    const ad = nx.adaptation[dist];
    if (ad.generatorsOwned >= 8) return false;
    ad.generatorsOwned += 1;
    ad.gridDependency = +(Math.max(0.35, 1.0 - ad.generatorsOwned * 0.12)).toFixed(2);
    nx.stats.adaptations++;
    if (ad.generatorsOwned >= 4 && ad.economyProfile === 'normal') {
      ad.economyProfile = 'resiliente_offgrid';
      nx.stats.transformations++;
    }
    emit('community_adaptation', {
      district: dist,
      sourceId: `gen_${ad.generatorsOwned}`,
      causeId,
      depth,
      summary: `Vecinos y comercios de ${dist} compran generador #${ad.generatorsOwned} (dependencia red: ${Math.round(ad.gridDependency * 100)}%)`,
      data: { kind: 'generator', generatorsOwned: ad.generatorsOwned, gridDependency: ad.gridDependency }
    });
    return true;
  }

  // Ley 3b: Escasez de combustible -> afecta transporte y entregas
  on('fuel_shortage', (evt) => {
    emit('logistics_disrupted', {
      district: evt.district,
      sourceId: 'fuel_logistics',
      causeId: evt.id,
      depth: evt.depth + 1,
      summary: `Escasez de combustible retrasa camiones y entregas comerciales en ${evt.district}`,
      data: { reason: 'fuel' }
    });
  });

  // Ley 4: Paro sindical o falta de combustible -> bloqueo de proveedores -> búsqueda de proveedores alternos + escasez
  on('logistics_disrupted', (evt, nx) => {
    const d = evt.district;
    const ad = nx.adaptation[d];
    if (typeof INFRA !== 'undefined' && INFRA.ensure) {
      const shops = INFRA.ensure().shops || {};
      Object.values(shops).forEach(sh => {
        if (!sh.stock) return;
        const ks = Object.keys(sh.stock);
        if (ks.length) {
          const k = ks[0];
          const drop = ad.altSupplierActive ? 1 : 2;
          sh.stock[k] = Math.max(0, sh.stock[k] - drop);
        }
      });
    }
    // Adaptación comercial ante huelga: comerciantes buscan proveedores alternos
    if (!ad.altSupplierActive && (!evt.data || evt.data.reason !== 'fuel')) {
      ad.altSupplierActive = true;
      nx.stats.adaptations++;
      emit('supplier_switch', {
        district: d,
        sourceId: 'alt_supplier',
        causeId: evt.id,
        depth: evt.depth + 1,
        summary: `Comerciantes de ${d} acuerdan rutas con proveedores alternos para sortear la interrupción`
      });
    }
    emit('stock_depleted', {
      district: d,
      sourceId: evt.sourceId,
      causeId: evt.id,
      depth: evt.depth + 1,
      summary: `Retraso logístico reduce inventario comercial en ${d}`
    });
    // Propagación interdistrital desde nodos de suministro (Puerto, Parque Norte, Valle Verde)
    const SUPPLY_LINKS = {
      puerto: ['barrio', 'ciudad', 'ensanche_sur'],
      centro_norte: ['ciudad', 'bahia_norte', 'lomas_oeste'],
      valle_verde: ['lomas_oeste', 'barrio', 'playa']
    };
    const dependents = SUPPLY_LINKS[d];
    if (dependents && (!evt.data || !evt.data.propagated)) {
      for (const dep of dependents) {
        const df = nx.field[dep];
        if (!df) continue;
        df.scarcityStress = clampN((df.scarcityStress || 0) + 10, 0, 100);
        df.priceFactor = +(clampN((df.priceFactor || 1) + 0.05, 0.85, 1.45)).toFixed(2);
      }
      broadcastRumor(d, 'Onda logística', `La disrupción en ${d} encarece suministros en ${dependents.join(', ')}.`, true);
    }
  });

  // Ley 5: Escasez comercial -> impulso de trueque entre NPCs + rumor de precios
  on('stock_depleted', (evt, nx) => {
    const d = evt.district;
    const f = nx.field[d];
    if (f) {
      f.barterBoost = Math.min(2.2, +(f.barterBoost + 0.35).toFixed(2));
      f.priceFactor = Math.min(1.65, +(f.priceFactor + 0.12).toFixed(2));
    }
    emit('barter_surge', {
      district: d,
      sourceId: evt.sourceId,
      causeId: evt.id,
      depth: evt.depth + 1,
      summary: `Escasez en ${d} dispara el trueque vecinal y ofertas entre NPCs (x${f ? f.barterBoost : 1.35})`
    });
    broadcastRumor(d, `Escasez en ${d}`, 'Varios comercios reportan estantes bajos; suben precios y trueques.', false);
  });

  // Ley 6: Ola de trueque -> activar intercambio real en NPC_SOCIAL
  on('barter_surge', () => {
    if (typeof NPC_SOCIAL !== 'undefined' && typeof NPC_SOCIAL.tickBarter === 'function') {
      NPC_SOCIAL.tickBarter(4.0);
    }
  });

  // Ley 7: Caída de seguridad / robos -> baja plusvalía LOCAL solamente (SIN transferencia mágica a otro distrito)
  // y puede detonar instalación de cámaras por comerciantes
  on('security_drop', (evt, nx) => {
    const d = evt.district;
    const ad = nx.adaptation[d];
    ad.stableDays = 0;
    if (typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
      const penalty = Math.max(0.01, 0.03 - (ad.camerasInstalled || 0) * 0.008);
      S.city.distVal[d] = Math.max(0.5, +(S.city.distVal[d] - penalty).toFixed(3));
    }
    if (typeof STRATEGIC_NPC !== 'undefined' && typeof STRATEGIC_NPC.recordNews === 'function') {
      STRATEGIC_NPC.recordNews('seguridad', `Inquietud vecinal en ${d}`, `La inseguridad y la oscuridad en ${d} afectan el ánimo comercial del sector.`, `nx_sec_${evt.id}`);
    }
  });

  // Ley 7b: Comerciante instala cámara de seguridad -> reduce oportunidad delictiva local
  on('camera_installed', (evt, nx) => {
    const d = evt.district;
    const ad = nx.adaptation[d];
    ad.camerasInstalled = (ad.camerasInstalled || 0) + 1;
    nx.stats.adaptations++;
    if (typeof S !== 'undefined' && S.eco && S.eco.heat && S.eco.heat[d] > 0) {
      S.eco.heat[d] = Math.max(0, S.eco.heat[d] - 6);
    }
    recomputeField();
  });

  // Ley 8: Tensión social crítica -> se bifurca por COHESIÓN COMUNITARIA REAL del distrito (NO por S.hon.g del jugador)
  on('social_tension_peak', (evt, nx) => {
    const d = evt.district;
    const cohesion = nx.field[d] ? nx.field[d].socialCohesion : 50;
    if (cohesion >= 55) {
      emit('neighbor_solidarity', {
        district: d,
        sourceId: 'community',
        causeId: evt.id,
        depth: evt.depth + 1,
        summary: `Vecinos de ${d} (cohesión ${cohesion}%) organizan red de apoyo y trueque ante la crisis`
      });
      broadcastRumor(d, `Solidaridad en ${d}`, 'Vecinos comparten agua, generadores y comida ante las dificultades.', true);
    } else {
      if (typeof CARIB !== 'undefined' && CARIB.ensure) {
        const car = CARIB.ensure();
        if (car.union && !car.union.strike) {
          car.union.strike = 1;
          emit('logistics_disrupted', {
            district: d,
            sourceId: 'union_strike',
            causeId: evt.id,
            depth: evt.depth + 1,
            summary: `Baja cohesión (${cohesion}%) y tensión en ${d} desencadenan paro parcial de transporte`
          });
        }
      }
      broadcastRumor(d, `Tensión ciudadana en ${d}`, 'Protestas vecinales por servicios, basura y costo de vida.', true);
    }
  });

  // Ley 9: Retroalimentación positiva / alivio: detiene el problema activo, PERO NUNCA borra pérdidas irreversibles ni quiebras
  on('relief_event', (evt, nx) => {
    const d = evt.district;
    const kind = evt.data && evt.data.kind;
    resolveDispatch(nx, kind, d, evt.sourceId);

    // Solo suaviza el calor delictivo y la tensión aguda; no reembolsa dinero ni reabre negocios quebrados
    if (typeof S !== 'undefined' && S.eco && S.eco.heat && S.eco.heat[d] > 0) {
      S.eco.heat[d] = Math.max(0, S.eco.heat[d] - 4);
    }
    const f = nx.field[d];
    if (f) {
      f.socialTension = Math.max(0, f.socialTension - 15);
      f.socialCohesion = clampN((f.socialCohesion || 50) + (evt.playerInvolved ? 4 : 2), 5, 95);
    }
    if (typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
      S.city.distVal[d] = Math.min(1.6, +(S.city.distVal[d] + 0.015).toFixed(3));
    }

    // Memoria persistente si el jugador ayudó a resolver la crisis
    if (evt.playerInvolved) {
      if (!nx.playerHelpMemory[d]) nx.playerHelpMemory[d] = [];
      const beneficiaries = Array.isArray(evt.affected) && evt.affected.length ? evt.affected.slice(0, 6) : [`Vecinos de ${d}`];
      nx.playerHelpMemory[d].push({ day: evt.day, eventId: evt.id, summary: evt.summary, beneficiaries });
      if (nx.playerHelpMemory[d].length > 20) nx.playerHelpMemory[d].shift();
      if (typeof S !== 'undefined' && S.eco && S.eco.npcMem) {
        beneficiaries.forEach(name => {
          if (!S.eco.npcMem[name]) S.eco.npcMem[name] = [];
          S.eco.npcMem[name].push({ day: evt.day, kind: 'helped_crisis', district: d, summary: evt.summary });
        });
      }
    }
    evt.status = 'stabilized';
  });

  // Evolución diaria autónoma (Nivel 4 Prevención + Nivel 5 Transformación + estabilidad a largo plazo sin el jugador)
  function onNewDay(day) {
    const nx = ensure();
    const curDay = Number(day || (typeof S !== 'undefined' ? S.d : nx.lastDay + 1));
    if (curDay <= nx.lastDay) return;
    const elapsed = curDay - nx.lastDay;
    nx.lastDay = curDay;

    recomputeField();

    DISTRICTS.forEach(d => {
      const f = nx.field[d];
      const ad = nx.adaptation[d];
      const inCrisis = f.powerStress >= 50 || f.waterStress >= 50 || f.securityStress >= 55 || f.sanitationStress >= 65;

      if (!inCrisis) {
        ad.stableDays += elapsed;
        ad.outageStreakDays = 0;
        // Mejora orgánica por meses de estabilidad (economía, seguridad y atracción de negocios)
        if (ad.stableDays >= 15 && typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
          S.city.distVal[d] = Math.min(1.85, +(S.city.distVal[d] + 0.008 * Math.min(elapsed, 5)).toFixed(3));
        }
        if (typeof S !== 'undefined' && S.eco && S.eco.heat && S.eco.heat[d] > 0) {
          S.eco.heat[d] = Math.max(0, +(S.eco.heat[d] - 0.8 * elapsed).toFixed(1));
        }
        if (ad.stableDays >= 30 && f.securityStress <= 20) {
          ad.attractedBusinesses = Math.min(12, ad.attractedBusinesses + 1);
          if (ad.stableDays >= 60 && ad.economyProfile !== 'polo_seguro') {
            ad.economyProfile = 'polo_seguro';
            nx.stats.transformations++;
          }
        }
        // Decaimiento gradual de demanda extra de combustible y proveedores alternos cuando se estabiliza
        if (ad.fuelDemandBoost > 0) ad.fuelDemandBoost = Math.max(0, ad.fuelDemandBoost - 2 * elapsed);
        if (ad.deliveryDelayFactor > 1.0) ad.deliveryDelayFactor = Math.max(1.0, +(ad.deliveryDelayFactor - 0.1 * elapsed).toFixed(2));
      } else {
        ad.stableDays = 0;
        if (f.powerStress >= 50) ad.outageStreakDays += elapsed;
      }

      // Nivel 4 (Prevención institucional): si un distrito acumula averías repetidas, CEROENERGÍA refuerza su red
      if (ad.infraFailures >= 4 && ad.infraTier < 3) {
        ad.infraTier += 1;
        ad.infraFailures = 0;
        nx.stats.preventions++;
        emit('infra_upgraded', {
          district: d,
          sourceId: `tier_${ad.infraTier}`,
          day: curDay,
          force: true,
          summary: `CEROENERGÍA refuerza subestación y cableado en ${d} (Nivel ${ad.infraTier}) tras averías reiteradas`,
          data: { infraTier: ad.infraTier }
        });
      }
    });

    // Avanzar tickets asignados de la cola institucional (autonomía sin el jugador presente)
    const doneTickets = [];
    nx.dispatchQueue.forEach(t => {
      if (t.status === 'assigned' && (curDay - t.createdDay) >= 1) {
        t.status = 'done';
        t.assignedCrew = null;
        doneTickets.push(t);
      }
    });
    if (doneTickets.length) {
      rebalanceDispatch(nx);
      doneTickets.forEach(t => {
        linkConsequence(t.causeId, 'relief_event', {
          district: t.district,
          sourceId: t.sourceId,
          day: curDay,
          summary: `Cuadrilla completó reparación (${t.kind}) en ${t.district}`,
          data: { kind: t.kind, autonomous: 1 }
        });
      });
    }
  }

  // Muestreo periódico: detecta cambios de día y cruces de umbral reales (funciona aunque el jugador esté lejos)
  function tick(dt) {
    const nx = ensure();
    if (typeof S !== 'undefined' && S.d > nx.lastDay) onNewDay(S.d);
    sampleAcc += dt;
    if (sampleAcc < 3.5) return;
    sampleAcc = 0;
    const field = recomputeField();
    DISTRICTS.forEach(d => {
      const f = field[d];
      if (f.sanitationStress >= 65) {
        emit('trash_overflow', { district: d, sourceId: 'sanitation', cooldown: 45, summary: `Basura desbordada en ${d} (estrés sanitario ${f.sanitationStress}%)` });
      }
      if (f.powerStress >= 70) {
        emit('power_cut', { district: d, sourceId: 'grid', cooldown: 50, summary: `Corte eléctrico activo en ${d} (estrés ${f.powerStress}%)` });
      }
      if (f.scarcityStress >= 60) {
        emit('stock_depleted', { district: d, sourceId: 'market', cooldown: 55, summary: `Escasez comercial crítica en ${d} (${f.scarcityStress}%)` });
      }
      if (f.securityStress >= 60) {
        emit('security_drop', { district: d, sourceId: 'security', cooldown: 55, summary: `Aumento de inseguridad en ${d} (${f.securityStress}%)` });
      }
      if (f.socialTension >= 68) {
        emit('social_tension_peak', { district: d, sourceId: 'tension', cooldown: 75, summary: `Tensión social crítica en ${d} (${f.socialTension}%)` });
      }
    });
  }

  // =========================================================================
  // EXPEDIENTE CAUSAL (RECONSTRUCCIÓN HISTÓRICA DE CUALQUIER EVENTO)
  // =========================================================================
  function buildDossier(eventId) {
    const nx = ensure();
    const target = nx.events[eventId] || nx.chainLog.find(e => e.id === eventId);
    if (!target) return null;

    // Caminar hacia atrás hasta el ORIGEN real
    const chain = [];
    const seen = new Set();
    let cur = target;
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.unshift(cur);
      cur = cur.causeId ? nx.events[cur.causeId] : null;
    }

    const origin = chain[0];
    const consequences = chain.slice(1);
    const affectedSet = new Set();
    let playerInvolved = false;
    chain.forEach(step => {
      (step.affected || []).forEach(a => affectedSet.add(a));
      if (step.playerInvolved) playerInvolved = true;
    });

    const estado = target.status === 'irreversible'
      ? 'Irreversible (consecuencias permanentes)'
      : target.status === 'stabilized'
        ? 'Estabilizado'
        : 'Consecuencias activas';

    return {
      eventId: target.id,
      event: target.summary,
      signal: target.signal,
      district: target.district,
      day: target.day,
      origin: { id: origin.id, day: origin.day, signal: origin.signal, summary: origin.summary },
      consequences: consequences.map(c => ({ id: c.id, day: c.day, signal: c.signal, summary: c.summary })),
      affected: Array.from(affectedSet),
      playerParticipation: playerInvolved ? 'Intervención directa del jugador' : 'Ninguna',
      status: estado
    };
  }

  function formatDossierText(dossier) {
    if (!dossier) return 'Expediente causal no encontrado.';
    const dName = (typeof DINFO !== 'undefined' && DINFO[dossier.district] && DINFO[dossier.district].n) || dossier.district;
    const lines = [
      'WORLD_NEXUS — EXPEDIENTE CAUSAL',
      `Evento: ${dossier.event}`,
      `Distrito: ${dName}`,
      `Día: ${dossier.day}`,
      '',
      'ORIGEN',
      `Día ${dossier.origin.day}: ${dossier.origin.summary}`,
      '',
      'CONSECUENCIAS'
    ];
    if (dossier.consequences.length) {
      dossier.consequences.forEach(c => lines.push(`Día ${c.day}: ${c.summary}`));
    } else {
      lines.push('(Evento raíz sin pasos intermedios previos)');
    }
    lines.push('', 'AFECTADOS');
    if (dossier.affected.length) dossier.affected.forEach(a => lines.push(`- ${a}`));
    else lines.push('- Población y comercios locales');
    lines.push('', `Participación del jugador: ${dossier.playerParticipation}`, `Estado: ${dossier.status}`);
    return lines.join('\n');
  }

  function priceFactor(district) {
    const nx = ensure();
    const f = nx.field[district || 'barrio'];
    return f ? f.priceFactor : 1.0;
  }

  function barterBoost(district) {
    const nx = ensure();
    const f = nx.field[district || 'barrio'];
    return f ? f.barterBoost : 1.0;
  }

  function getSnapshot(district) {
    const nx = ensure();
    const d = district || (typeof distAt === 'function' && typeof pl !== 'undefined' ? distAt(pl.x, pl.z) : 'barrio');
    return {
      district: d,
      pressures: Object.assign({}, nx.field[d]),
      adaptation: Object.assign({}, nx.adaptation[d]),
      openDispatches: nx.dispatchQueue.filter(t => t.status !== 'done').length,
      recentChains: nx.chainLog.slice(0, 12),
      stats: Object.assign({}, nx.stats)
    };
  }

  function openDossierDlg(eventId) {
    const dossier = buildDossier(eventId);
    const txt = formatDossierText(dossier);
    const html = `<div class="card"><pre style="white-space:pre-wrap;font-size:11px;line-height:1.45;margin:0">${esc(txt)}</pre></div>`;
    show({
      n: '📂 Expediente Causal · WORLD_NEXUS', modal: 1,
      o: () => [
        ['← Volver al Inspector', () => { openInspectorDlg(); return ''; }, 'cls']
      ]
    }, '', html);
  }

  function openInspectorDlg() {
    recomputeField();
    const d = typeof distAt === 'function' && typeof pl !== 'undefined' ? distAt(pl.x, pl.z) : 'barrio';
    const snap = getSnapshot(d);
    const pr = snap.pressures;
    const ad = snap.adaptation;
    const html = `<div class="card"><h4><span>🧬 WORLD_NEXUS · ${esc((typeof DINFO !== 'undefined' && DINFO[d] && DINFO[d].n) || d)}</span><span>Señales: ${snap.stats.signals} · Cascadas: ${snap.stats.cascades}</span></h4>`
      + `<div class="kv">`
      + `<div class="kvi"><small>⚡ Luz</small><strong>${pr.powerStress}% (red ${Math.round(ad.gridDependency * 100)}%)</strong></div>`
      + `<div class="kvi"><small>💧 Agua</small><strong>${pr.waterStress}%</strong></div>`
      + `<div class="kvi"><small>🗑️ Basura</small><strong>${pr.sanitationStress}%</strong></div>`
      + `<div class="kvi"><small>📦 Escasez</small><strong>${pr.scarcityStress}% (x${pr.priceFactor})</strong></div>`
      + `<div class="kvi"><small>🚨 Seguridad</small><strong>${pr.securityStress}% (📹${ad.camerasInstalled})</strong></div>`
      + `<div class="kvi"><small>🤝 Cohesión</small><strong>${pr.socialCohesion}% · ${esc(ad.economyProfile)}</strong></div>`
      + `</div>`
      + `<div style="font-size:11px;color:var(--mut);margin-top:6px">🔋 Generadores: ${ad.generatorsOwned} · 🏗️ Red Tier ${ad.infraTier} · 🚐 Cuadrillas activas: ${snap.openDispatches}/${ensure().crewCapacity} · ☀️ Días estables: ${ad.stableDays}</div>`
      + `</div>`
      + `<div class="card"><h4><span>🔗 Cadenas Causales Recientes</span><span>${snap.recentChains.length}</span></h4>`
      + (snap.recentChains.length
        ? snap.recentChains.slice(0, 8).map(e => `<div style="font-size:11px;padding:3px 0;border-bottom:1px solid var(--bd)">${'↳ '.repeat(Math.min(3, e.depth))}<b>[${esc(e.signal)}]</b> Día ${e.day}: ${esc(e.summary)}</div>`).join('')
        : '<div style="font-size:11.5px;color:var(--mut)">Aún no hay cadenas emergentes activas. Altera luz, basura o combustible para observar reacciones en cadena.</div>')
      + `</div>`;
    const dossierBtns = snap.recentChains.slice(0, 3).map(e => [
      `📂 Expediente: ${e.signal} (Día ${e.day})`,
      () => { openDossierDlg(e.id); return ''; }
    ]);
    show({
      n: '🧬 Inspector Emergente · WORLD_NEXUS', modal: 1,
      o: () => [
        ...dossierBtns,
        ['🔄 Recalcular Presiones', () => { recomputeField(); openInspectorDlg(); return ''; }, 'pri'],
        ['← Volver al Sandbox', () => { if (typeof CARIB !== 'undefined' && CARIB.SANDBOX) CARIB.SANDBOX.openTools(); return ''; }, 'cls']
      ]
    }, '', html);
  }

  return {
    DISTRICTS,
    ensure,
    on,
    emit,
    linkConsequence,
    recomputeField,
    onNewDay,
    tick,
    priceFactor,
    barterBoost,
    buildDossier,
    formatDossierText,
    getSnapshot,
    openDossierDlg,
    openInspectorDlg
  };
})();
if(typeof window!=='undefined')window.WORLD_NEXUS=WORLD_NEXUS;
