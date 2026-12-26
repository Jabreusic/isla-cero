// ISLA CERO — 78: CRUCES DE CERO (CERO_ENCOUNTER_DIRECTOR) y Vida Callejera Dominicana
// Rediseño integral del sistema de encuentros narrativos dinámicos, coros de bebida,
// botellas reciclables, alcoholismo y escenas icónicas dominicanas en 3D.

var CERO_ENCOUNTER_DIRECTOR = (function () {
  'use strict';

  const STATES = {
    NO_DESCUBIERTO: 'no_descubierto',
    DESCUBIERTO: 'descubierto',
    DISPONIBLE: 'disponible',
    CONVERSADO: 'conversado',
    ACEPTADO: 'aceptado',
    EN_DESARROLLO: 'en_desarrollo',
    APLAZADO: 'aplazado',
    RECHAZADO: 'rechazado',
    ABANDONADO: 'abandonado',
    FALLIDO: 'fallido',
    RESUELTO: 'resuelto',
    REENCUENTRO_DISPONIBLE: 'reencuentro_disponible',
    HISTORIA_CONCLUIDA: 'historia_concluida'
  };

  const STATE_LABELS = {
    no_descubierto: 'No descubierto',
    descubierto: 'Descubierto',
    disponible: 'Disponible',
    conversado: 'Conversado',
    aceptado: 'Aceptado',
    en_desarrollo: 'En desarrollo',
    aplazado: 'Aplazado',
    rechazado: 'Rechazado',
    abandonado: 'Abandonado',
    fallido: 'Fallido',
    resuelto: 'Resuelto',
    reencuentro_disponible: 'Reencuentro disponible',
    historia_concluida: 'Historia concluida'
  };

  const DISCOVERY_SOURCES = [
    'exploracion', 'rumor', 'conversacion', 'cerotel',
    'noticias', 'recomendacion', 'evento_observado', 'llamada', 'migracion_legado'
  ];

  const STAGES = [
    'aparicion', 'presentacion', 'detonante', 'decision',
    'desarrollo', 'desenlace', 'consecuencias', 'reencuentro'
  ];

  function _catalog() {
    if (typeof CRUCES_DE_CERO_CATALOG !== 'undefined' && CRUCES_DE_CERO_CATALOG && Array.isArray(CRUCES_DE_CERO_CATALOG.CHARACTERS)) {
      return CRUCES_DE_CERO_CATALOG.CHARACTERS;
    }
    return [];
  }

  function _byId(id) {
    const list = _catalog();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function _nowDay() {
    return (typeof S !== 'undefined' && S && Number.isFinite(S.d)) ? S.d : 1;
  }

  function _nowMin() {
    return (typeof S !== 'undefined' && S && Number.isFinite(S.t)) ? S.t : 600;
  }

  function _nowHour() {
    return Math.floor((_nowMin() % 1440) / 60);
  }

  function _nowWeekday() {
    return (_nowDay() - 1) % 7;
  }

  function _nowAbsMin() {
    return (_nowDay() - 1) * 1440 + _nowMin();
  }

  function _hash01(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
  }

  function _defaultRecord(ch) {
    return {
      id: ch.id,
      state: STATES.NO_DESCUBIERTO,
      stage: 'aparicion',
      discovered: false,
      discoveredVia: null,
      discoveredDay: 0,
      firstMetDay: 0,
      lastSeenDay: 0,
      lastResolvedDay: 0,
      cooldownUntilDay: 0,
      cooldownUntilMin: 0,
      chapter: 1,
      trust: 0,
      timesMet: 0,
      tradesCount: 0,
      investigated: false,
      negotiated: false,
      negotiatedBonus: 0,
      decisions: [],
      memory: [],
      rewardsClaimed: {},
      remainingBudget: ch && ch.resources ? (ch.resources.funds || 0) : 0,
      activeObjective: null,
      lastOutcome: null,
      reencounterPending: false,
      reencounterNote: '',
      migratedFromLegacy: false,
      legacyMetDay: 0
    };
  }

  function ensure() {
    if (typeof S === 'undefined' || !S) {
      return { version: 2, migrationVersion: 1, records: {}, rumors: [], activeSpawnIds: [], lastRumorMin: 0 };
    }
    if (!S.crucesDeCero || typeof S.crucesDeCero !== 'object') {
      S.crucesDeCero = {
        version: 2,
        migrationVersion: 0,
        records: {},
        rumors: [],
        activeSpawnIds: [],
        lastRumorMin: 0
      };
    }
    const st = S.crucesDeCero;
    if (!st.records || typeof st.records !== 'object') st.records = {};
    if (!Array.isArray(st.rumors)) st.rumors = [];
    if (!Array.isArray(st.activeSpawnIds)) st.activeSpawnIds = [];
    const list = _catalog();
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      if (!st.records[ch.id]) {
        st.records[ch.id] = _defaultRecord(ch);
      } else {
        const r = st.records[ch.id];
        if (!r.rewardsClaimed) r.rewardsClaimed = {};
        if (!Array.isArray(r.decisions)) r.decisions = [];
        if (!Array.isArray(r.memory)) r.memory = [];
        if (typeof r.remainingBudget !== 'number') r.remainingBudget = ch.resources ? (ch.resources.funds || 0) : 0;
        if (!r.state) r.state = STATES.NO_DESCUBIERTO;
      }
    }
    if (st.migrationVersion < 1) {
      migrateLegacyState(st);
    }
    return st;
  }

  function migrateLegacyState(st) {
    const target = st || ensure();
    const legacyMet = (typeof S !== 'undefined' && S && S.streetLife && S.streetLife.met) ? S.streetLife.met : null;
    let migrated = 0;
    if (legacyMet && typeof legacyMet === 'object') {
      const ids = Object.keys(legacyMet);
      for (let i = 0; i < ids.length; i++) {
        const id = ids[i];
        const ch = _byId(id);
        if (!ch) continue;
        const rec = target.records[id] || (target.records[id] = _defaultRecord(ch));
        const metDay = Number(legacyMet[id]) || 1;
        // Conocer a un personaje en partidas antiguas NO completa su historia:
        // se migra a 'conversado' preservando ID y día original.
        if (!rec.discovered || rec.state === STATES.NO_DESCUBIERTO) {
          rec.discovered = true;
          rec.discoveredVia = 'migracion_legado';
          rec.discoveredDay = metDay;
          rec.firstMetDay = metDay;
          rec.lastSeenDay = metDay;
          rec.timesMet = Math.max(1, rec.timesMet || 0);
          rec.state = STATES.CONVERSADO;
          rec.stage = 'detonante';
          rec.migratedFromLegacy = true;
          rec.legacyMetDay = metDay;
          rec.memory.push(`Migrado de partida anterior (conocido el día ${metDay}).`);
          migrated++;
        }
      }
    }
    target.migrationVersion = 1;
    return migrated;
  }

  function getRecord(id) {
    const st = ensure();
    if (!st.records[id]) {
      const ch = _byId(id);
      if (!ch) return null;
      st.records[id] = _defaultRecord(ch);
    }
    return st.records[id];
  }

  // ===========================================================================
  // 1. VALIDACIÓN ESPACIAL SEGURA (Nunca en edificios, muros, calles ni vehículos)
  // ===========================================================================
  function _isOnRoadCarriageway(x, z) {
    const roadX = [0, 76, -88];
    const roadZ = [0, -76, -152, 84];
    for (let i = 0; i < roadX.length; i++) {
      if (Math.abs(x - roadX[i]) < 3.55) return true;
    }
    for (let i = 0; i < roadZ.length; i++) {
      if (Math.abs(z - roadZ[i]) < 3.55) return true;
    }
    return false;
  }

  function _isInsideBuildingOrWall(x, z, pad) {
    const m = pad || 0.85;
    if (typeof B !== 'undefined' && Array.isArray(B)) {
      for (let i = 0; i < B.length; i++) {
        const b = B[i];
        if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
        const hw = (b.w || 4) / 2 + m;
        const hd = (b.d || 4) / 2 + m;
        if (Math.abs(x - b.x) < hw && Math.abs(z - b.z) < hd) return true;
      }
    }
    if (typeof CO !== 'undefined' && Array.isArray(CO)) {
      for (let i = 0; i < CO.length; i++) {
        const r = CO[i];
        if (!r || r.length < 4) continue;
        if (x >= r[0] - m && x <= r[2] + m && z >= r[1] - m && z <= r[3] + m) return true;
      }
    }
    return false;
  }

  function _isInsideVehicle(x, z) {
    const lists = [];
    if (typeof VH !== 'undefined' && Array.isArray(VH)) lists.push(VH);
    if (typeof TR !== 'undefined' && Array.isArray(TR)) lists.push(TR);
    for (let l = 0; l < lists.length; l++) {
      const arr = lists[l];
      for (let i = 0; i < arr.length; i++) {
        const v = arr[i];
        if (!v || v.down || !Number.isFinite(v.x) || !Number.isFinite(v.z)) continue;
        const hw = ((v.ax === 'x' ? (v.len || 3.8) : (v.wd || 1.8)) / 2) + 0.65;
        const hd = ((v.ax === 'x' ? (v.wd || 1.8) : (v.len || 3.8)) / 2) + 0.65;
        if (Math.abs(x - v.x) < hw && Math.abs(z - v.z) < hd) return true;
      }
    }
    if (typeof DOMINICAN_LIFE !== 'undefined' && typeof DOMINICAN_LIFE.getRdScenes === 'function') {
      const rds = DOMINICAN_LIFE.getRdScenes();
      for (let i = 0; i < rds.length; i++) {
        const sc = rds[i];
        if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
        if (Math.abs(x - sc.x) < 2.6 && Math.abs(z - sc.z) < 2.6) return true;
      }
    }
    return false;
  }

  function isPointSafe(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return { ok: false, reason: 'invalid_coords' };
    // Mar Caribe o fuera de los límites navegables de la isla
    if (x > 101 || x < -145 || z > 120 || z < -195) return { ok: false, reason: 'out_of_bounds_or_water' };
    if (_isOnRoadCarriageway(x, z)) return { ok: false, reason: 'on_road' };
    if (_isInsideBuildingOrWall(x, z, 0.85)) return { ok: false, reason: 'inside_building_or_wall' };
    if (_isInsideVehicle(x, z)) return { ok: false, reason: 'inside_vehicle' };
    return { ok: true, reason: 'safe' };
  }

  function findSafeSpawnPoint(rawX, rawZ) {
    const direct = isPointSafe(rawX, rawZ);
    if (direct.ok) return { ok: true, x: +rawX.toFixed(2), z: +rawZ.toFixed(2), adjusted: false, reason: 'safe' };
    // Buscar en espiral cercana acera/espacio caminable sin entrar en calles ni edificios
    const radii = [1.8, 3.2, 4.6, 6.0, 7.8, 10.0];
    const angles = 12;
    for (let ri = 0; ri < radii.length; ri++) {
      const r = radii[ri];
      for (let ai = 0; ai < angles; ai++) {
        const ang = (ai / angles) * Math.PI * 2;
        const cx = rawX + Math.cos(ang) * r;
        const cz = rawZ + Math.sin(ang) * r;
        const check = isPointSafe(cx, cz);
        if (check.ok) {
          return { ok: true, x: +cx.toFixed(2), z: +cz.toFixed(2), adjusted: true, reason: 'adjusted_from_' + direct.reason };
        }
      }
    }
    return { ok: false, x: rawX, z: rawZ, adjusted: false, reason: direct.reason };
  }

  // ===========================================================================
  // 2. EVALUADOR DE CONDICIONES INDIVIDUALES DE APARICIÓN
  // ===========================================================================
  function _hourInRange(hour, range) {
    if (!Array.isArray(range) || range.length < 2) return true;
    const s = range[0], e = range[1];
    if (s <= e) return hour >= s && hour < e;
    return hour >= s || hour < e; // turno nocturno que cruza medianoche
  }

  function _weatherMatches(req) {
    if (!req || req === 'any') return true;
    const rainVal = typeof RAIN === 'number' ? RAIN : 0;
    const isStorm = (typeof S !== 'undefined' && S && S.ev === 'tormenta') || rainVal >= 0.65;
    const isRain = rainVal >= 0.2 || isStorm;
    if (req === 'clear') return !isRain;
    if (req === 'rain') return isRain;
    if (req === 'storm') return isStorm;
    if (req === 'no_storm') return !isStorm;
    return true;
  }

  function _checkWorldEvent(req) {
    if (!req) return true;
    const ev = (typeof S !== 'undefined' && S && S.ev) ? S.ev : '';
    const isBlk = !!(typeof BLK !== 'undefined' && BLK) || ev === 'apagon';
    let nexusHasPowerCut = false;
    if (typeof WORLD_NEXUS !== 'undefined' && typeof WORLD_NEXUS.ensure === 'function') {
      const nx = WORLD_NEXUS.ensure();
      if (nx && Array.isArray(nx.events)) {
        nexusHasPowerCut = nx.events.some(e => e && e.type === 'power_cut');
      }
    }
    if (Array.isArray(req.avoid) && req.avoid.includes(ev)) return false;
    if (Array.isArray(req.anyOf) && req.anyOf.length) {
      const matched = req.anyOf.some(tag => {
        if (tag === 'blackout') return isBlk || nexusHasPowerCut;
        if (tag === 'tormenta') return ev === 'tormenta' || (typeof RAIN === 'number' && RAIN >= 0.45);
        return ev === tag;
      });
      if (!matched) return false;
    }
    return true;
  }

  function _checkEconomicState(req) {
    if (!req || typeof S === 'undefined' || !S) return true;
    const cash = Number(S.m) || 0;
    if (typeof req.minCash === 'number' && cash < req.minCash) return false;
    if (typeof req.maxCash === 'number' && cash > req.maxCash) return false;
    if (req.requiresDebt && !(S.debt > 0)) return false;
    if (req.requiresJob && !S.job) return false;
    if (req.requiresBiz && !(S.biz && S.biz.type)) return false;
    return true;
  }

  function _checkPersonalNeeds(req) {
    if (!req || typeof S === 'undefined' || !S) return true;
    if (typeof req.maxEnergy === 'number' && (Number(S.e) || 100) > req.maxEnergy) return false;
    if (typeof req.maxHunger === 'number' && (Number(S.h) || 100) > req.maxHunger) return false;
    if (typeof req.minDrunk === 'number' && (Number(S.vices && S.vices.drunk) || 0) < req.minDrunk) return false;
    if (req.lowHygiene && (Number(S.y) || 100) > 55) return false;
    return true;
  }

  function _checkReputation(req) {
    if (!req || typeof S === 'undefined' || !S) return true;
    const val = (S.h && typeof S.h === 'object') ? (Number(S.h[req.key]) || 0) : 0;
    if (typeof req.min === 'number' && val < req.min) return false;
    if (typeof req.max === 'number' && val > req.max) return false;
    return true;
  }

  function _checkAvailability(req) {
    if (!req) return true;
    if (req.requiresItem && (typeof S === 'undefined' || !Array.isArray(S.inv) || !S.inv.includes(req.requiresItem))) return false;
    if (req.requiresVehicle && (typeof S === 'undefined' || (!S.moto && !S.car))) return false;
    if (req.requiresAnimal && typeof ANIMALIA === 'undefined') return false;
    return true;
  }

  function evaluateSpawnConditions(chOrId, opts) {
    const ch = typeof chOrId === 'string' ? _byId(chOrId) : chOrId;
    if (!ch) return { eligible: false, failedReasons: ['unknown_character'], probability: 0 };
    const options = opts || {};
    const rec = getRecord(ch.id);
    const app = ch.appearance || {};
    const failed = [];
    const nowDay = _nowDay();
    const nowAbs = _nowAbsMin();
    const hour = typeof options.hour === 'number' ? options.hour : _nowHour();
    const weekday = typeof options.weekday === 'number' ? options.weekday : _nowWeekday();

    // Si la historia ya concluyó (y no es comerciante recurrente), no reaparece como encuentro activo
    if (rec.state === STATES.HISTORIA_CONCLUIDA && ch.category !== 'encuentro_recurrente') {
      failed.push('story_concluded');
    }

    // Si tiene objetivo activo en desarrollo, el personaje permanece disponible en su punto para entregar/reportar
    const hasActiveObj = rec.state === STATES.EN_DESARROLLO || rec.state === STATES.ACEPTADO;

    if (!hasActiveObj) {
      // Tiempo de enfriamiento
      if (!options.ignoreCooldown && (rec.cooldownUntilDay > nowDay || rec.cooldownUntilMin > nowAbs)) {
        failed.push('cooldown_active');
      }
      // Horario y días habituales
      if (!_hourInRange(hour, app.hours)) {
        failed.push('outside_schedule_hours');
      }
      if (Array.isArray(app.days) && app.days.length && !app.days.includes(weekday)) {
        failed.push('outside_schedule_days');
      }
      // Clima
      if (!_weatherMatches(app.weather)) {
        failed.push('weather_mismatch');
      }
      // Estado económico
      if (!_checkEconomicState(app.economicState)) {
        failed.push('economic_condition_unmet');
      }
      // Acontecimientos recientes
      if (!_checkWorldEvent(app.recentEvents)) {
        failed.push('recent_event_unmet');
      }
      // Necesidades personales
      if (!_checkPersonalNeeds(app.personalNeeds)) {
        failed.push('personal_need_unmet');
      }
      // Reputación del jugador
      if (!_checkReputation(app.reputation)) {
        failed.push('reputation_unmet');
      }
      // Encuentros anteriores requeridos
      if (Array.isArray(app.priorEncounters) && app.priorEncounters.length) {
        const st = ensure();
        const metAll = app.priorEncounters.every(pid => st.records[pid] && st.records[pid].timesMet > 0);
        if (!metAll) failed.push('prior_encounter_unmet');
      }
      // Disponibilidad de objetos/vehículos/sistemas
      if (!_checkAvailability(app.availability)) {
        failed.push('availability_unmet');
      }
    }

    // Probabilidad contextual determinista por ventana de 2 horas (proximidad NO basta)
    let prob = typeof app.baseProbability === 'number' ? app.baseProbability : 0.72;
    if (rec.state === STATES.REENCUENTRO_DISPONIBLE || rec.state === STATES.APLAZADO) prob = Math.min(0.98, prob + 0.2);
    if (hasActiveObj) prob = 1.0;
    const bucket = Math.floor(hour / 2);
    const roll = _hash01(`${ch.id}:${nowDay}:${bucket}`);
    if (!options.ignoreProbability && roll > prob) {
      failed.push('contextual_probability_miss');
    }

    // Lugar válido y ubicación físicamente segura
    const place = (ch.validPlaces && ch.validPlaces[0]) || { label: ch.districtName, x: ch.x, z: ch.z };
    const safePos = findSafeSpawnPoint(place.x, place.z);
    if (!safePos.ok) {
      failed.push('unsafe_location_' + safePos.reason);
    }

    return {
      eligible: failed.length === 0,
      failedReasons: failed,
      probability: prob,
      roll: roll,
      place: place,
      safePos: safePos,
      reasonToBeThere: app.reasonToBeThere || `Rutina habitual en ${ch.districtName}.`
    };
  }

  // ===========================================================================
  // 3. INTEGRACIONES CON SISTEMAS REALES DE ISLA CERO
  // ===========================================================================
  function _syncSystemsMemory(ch, rec, summary, sentiment) {
    // 1. NPC_MIND
    if (typeof NPC_MIND !== 'undefined' && typeof NPC_MIND.getMind === 'function') {
      try {
        const mind = NPC_MIND.getMind(ch.name);
        if (mind && typeof NPC_MIND.remember === 'function') {
          NPC_MIND.remember(mind, 'cruce_de_cero', summary, sentiment || 0, { encounterId: ch.id, state: rec.state });
        }
        if (typeof NPC_MIND.recordPlayerAction === 'function') {
          NPC_MIND.recordPlayerAction(ch.name, null, {
            action: 'cruce_de_cero',
            detail: summary,
            sentiment: sentiment || 0
          });
        }
      } catch (e) {}
    }
    // 2. LIFE (relaciones y memoria social)
    if (typeof LIFE !== 'undefined' && typeof LIFE.onPlayerAction === 'function') {
      try {
        const kind = sentiment > 0 ? 'help' : sentiment < 0 ? 'conflict' : 'talk';
        LIFE.onPlayerAction(kind, ch.name, summary);
      } catch (e) {}
    }
    // 3. Relación en S.rel
    if (typeof addR === 'function' && sentiment) {
      try { addR(ch.name, Math.round(sentiment * 4)); } catch (e) {}
    }
    // 4. WORLD_NEXUS (eventos emergentes cuando hay solidaridad, estafa o denuncia)
    if (typeof WORLD_NEXUS !== 'undefined' && typeof WORLD_NEXUS.emit === 'function' && Math.abs(sentiment || 0) >= 2) {
      try {
        const evType = ch.category === 'solidaridad' ? 'neighbor_solidarity'
          : ch.category === 'estafa' && sentiment < 0 ? 'security_drop'
          : 'community_adaptation';
        WORLD_NEXUS.emit(evType, { district: ch.dist, sourceId: 'cruces_' + ch.id, summary: summary, cooldown: 90 });
      } catch (e) {}
    }
    // 5. STRATEGIC_NPC (noticias relevantes)
    if (typeof STRATEGIC_NPC !== 'undefined' && typeof STRATEGIC_NPC.recordNews === 'function' && Math.abs(sentiment || 0) >= 3) {
      try {
        STRATEGIC_NPC.recordNews('comunidad', `Cruces de Cero · ${ch.name}`, summary, `cruce_${ch.id}_${_nowDay()}`);
      } catch (e) {}
    }
    // 6. Compatibilidad de guardado legado (sin marcar completado)
    if (typeof S !== 'undefined' && S) {
      if (!S.streetLife) S.streetLife = { met: {}, bottles: [], collectedBottles: 0, coroDrinks: 0 };
      if (!S.streetLife.met) S.streetLife.met = {};
      if (rec.timesMet > 0 && !S.streetLife.met[ch.id]) {
        S.streetLife.met[ch.id] = rec.firstMetDay || _nowDay();
      }
    }
  }

  function _applyReputation(repObj) {
    if (!repObj || typeof H !== 'function') return;
    const keys = Object.keys(repObj);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (repObj[k]) H(k, repObj[k]);
    }
  }

  function _payFromCharacterBudget(ch, rec, amount) {
    const req = Math.max(0, Math.round(Number(amount) || 0));
    if (!req) return 0;
    const available = Math.max(0, Math.round(Number(rec.remainingBudget) || 0));
    const paid = Math.min(req, available);
    if (paid > 0) {
      rec.remainingBudget = available - paid;
      if (typeof S !== 'undefined' && S) {
        S.m = Math.round(((Number(S.m) || 0) + paid) * 100) / 100;
        if (typeof syncCashState === 'function') syncCashState();
      }
    }
    return paid;
  }

  function _grantRewardOnce(ch, rec, rewardKey, opts) {
    if (rec.rewardsClaimed[rewardKey]) {
      return { granted: false, alreadyClaimed: true, money: 0, items: [] };
    }
    rec.rewardsClaimed[rewardKey] = _nowDay();
    const o = opts || {};
    const rew = ch.rewards || {};
    const maxPay = typeof o.money === 'number' ? o.money : (rew.moneyMax || 0);
    const paid = _payFromCharacterBudget(ch, rec, maxPay);
    const givenItems = [];
    const itemList = Array.isArray(o.items) ? o.items : (rew.items || []);
    if (typeof S !== 'undefined' && S && Array.isArray(S.inv)) {
      for (let i = 0; i < itemList.length; i++) {
        const itemId = itemList[i];
        if (typeof ITEMS === 'undefined' || ITEMS[itemId]) {
          S.inv.push(itemId);
          givenItems.push(itemId);
        }
      }
    }
    if (rew.rep && !o.skipRep) {
      const scaled = o.partial ? Object.fromEntries(Object.entries(rew.rep).map(([k, v]) => [k, Math.sign(v) * Math.max(1, Math.floor(Math.abs(v) / 2))])) : rew.rep;
      _applyReputation(scaled);
    }
    if (rew.contactUnlock && typeof addR === 'function') {
      try { addR(rew.contactUnlock, o.partial ? 3 : 6); } catch (e) {}
    }
    if (rew.nextEncounterHint) {
      discover(rew.nextEncounterHint, 'recomendacion', `${ch.name} te recomendó buscar a alguien con un asunto pendiente.`);
    }
    return { granted: true, alreadyClaimed: false, money: paid, items: givenItems };
  }

  function _setCooldown(ch, rec, daysOverride) {
    const days = typeof daysOverride === 'number' ? daysOverride : (ch.appearance && ch.appearance.cooldownDays ? ch.appearance.cooldownDays : 2);
    const hrs = (ch.appearance && ch.appearance.cooldownHours) ? ch.appearance.cooldownHours : 18;
    rec.cooldownUntilDay = _nowDay() + days;
    rec.cooldownUntilMin = _nowAbsMin() + hrs * 60;
  }

  // ===========================================================================
  // 4. DESCUBRIMIENTO ORGÁNICO (Sin GPS de desconocidos)
  // ===========================================================================
  function discover(id, source, customRumor) {
    const ch = _byId(id);
    if (!ch) return { ok: false, msg: 'Personaje no encontrado.' };
    const st = ensure();
    const rec = getRecord(id);
    const src = DISCOVERY_SOURCES.includes(source) ? source : 'rumor';
    const rumorText = customRumor || ch.narrative.rumor;

    if (!rec.discovered) {
      rec.discovered = true;
      rec.discoveredVia = src;
      rec.discoveredDay = _nowDay();
      if (rec.state === STATES.NO_DESCUBIERTO) {
        rec.state = src === 'exploracion' ? STATES.DISPONIBLE : STATES.DESCUBIERTO;
      }
      st.rumors.unshift({
        id: ch.id,
        district: ch.districtName,
        source: src,
        day: _nowDay(),
        text: rumorText,
        habit: `${ch.districtName} · ${ch.appearance.hours[0]}:00–${ch.appearance.hours[1]}:00`
      });
      if (st.rumors.length > 30) st.rumors.length = 30;
      if (typeof toast === 'function' && src !== 'migracion_legado') {
        toast(`🧭 Nuevo rumor en Cruces de Cero (${ch.districtName})`);
      }
      if (typeof save === 'function') save();
      return { ok: true, newlyDiscovered: true, state: rec.state, rumor: rumorText };
    }
    return { ok: true, newlyDiscovered: false, state: rec.state };
  }

  function generateOrganicRumor(source) {
    const st = ensure();
    const list = _catalog();
    const undiscovered = list.filter(ch => {
      const r = st.records[ch.id];
      return r && !r.discovered;
    });
    if (!undiscovered.length) return null;
    const pick = undiscovered[Math.floor(Math.random() * undiscovered.length)];
    const res = discover(pick.id, source || 'rumor', pick.narrative.rumor);
    if (res.newlyDiscovered && (source === 'cerotel' || source === 'llamada') && typeof msg === 'function') {
      msg('Red Vecinal · Isla Cero', `🧭 ${pick.narrative.rumor} (Zona habitual: ${pick.districtName}).`);
    }
    return { id: pick.id, district: pick.districtName, text: pick.narrative.rumor, source: source || 'rumor' };
  }

  // ===========================================================================
  // 5. MOTOR DE OBJETIVOS REALES (ANIMALIA, Vehículos, Entregas, Finanzas, Carreras, Retos)
  // ===========================================================================
  function _spawnObjectiveAnimal(ch, spec) {
    const safe = findSafeSpawnPoint(spec.x, spec.z);
    const ax = safe.ok ? safe.x : spec.x;
    const az = safe.ok ? safe.z : spec.z;
    const animalId = `cruce_animal_${ch.id}`;
    if (typeof ANIMALIA !== 'undefined' && typeof ANIMALIA.ensure === 'function') {
      const aData = ANIMALIA.ensure();
      if (aData && Array.isArray(aData.animals)) {
        let existing = aData.animals.find(a => a && a.id === animalId);
        if (!existing) {
          existing = {
            id: animalId,
            species: spec.species || 'gato',
            breedName: spec.species === 'perro' ? 'Viralata del barrio' : 'Gato criollo',
            name: spec.name || 'Mascota perdida',
            color: spec.color || '#f97316',
            status: 'callejero',
            owner: ch.name,
            x: ax,
            z: az,
            homeX: ax,
            homeZ: az,
            district: spec.district || ch.dist,
            hunger: 65,
            thirst: 65,
            energy: 80,
            health: 95,
            hygiene: 75,
            mood: 60,
            trust: 45,
            mode: 'esperar',
            say: '¡Miau / Guau! (Parece perdido)',
            bio: `Animal extraviado de ${ch.name} (Cruces de Cero).`,
            _cruceId: ch.id
          };
          aData.animals.push(existing);
        } else {
          existing.x = ax;
          existing.z = az;
          existing._cruceId = ch.id;
        }
        return { animalId: existing.id, name: existing.name, x: existing.x, z: existing.z, inAnimalia: true };
      }
    }
    return { animalId: animalId, name: spec.name || 'Animal perdido', x: ax, z: az, inAnimalia: false };
  }

  function _initObjectiveFor(ch, rec) {
    const obj = ch.objective || {};
    const type = obj.type || 'investigation_clues';
    const base = {
      type: type,
      startedDay: _nowDay(),
      startedMin: _nowAbsMin(),
      startedTm: typeof tm === 'number' ? tm : 0,
      completed: false,
      failed: false
    };

    if (type === 'animal_search') {
      const animalRef = _spawnObjectiveAnimal(ch, obj.animalSpec || { species: 'gato', name: 'Perdido', x: ch.x + 8, z: ch.z + 8, district: ch.dist });
      return Object.assign(base, {
        animalId: animalRef.animalId,
        animalName: animalRef.name,
        animalX: animalRef.x,
        animalZ: animalRef.z,
        inAnimalia: animalRef.inAnimalia,
        animalFound: false
      });
    }

    if (type === 'vehicle_repair') {
      return Object.assign(base, {
        vehicleLabel: obj.vehicleLabel || 'Vehículo averiado',
        fault: obj.fault || 'Avería mecánica real',
        requiredItemsAny: obj.requiredItemsAny || ['aceite', 'llave_inglesa'],
        repaired: false
      });
    }

    if (type === 'item_delivery') {
      if (obj.providedItem && typeof S !== 'undefined' && S && Array.isArray(S.inv)) {
        S.inv.push(obj.providedItem);
      }
      return Object.assign(base, {
        providedItem: obj.providedItem || null,
        requiredItem: obj.requiredItem || null,
        requiredItemsAny: obj.requiredItemsAny || null,
        deliveryPoint: obj.deliveryPoint || null,
        recipientSelf: !!obj.recipientSelf,
        deliveredAtTarget: false
      });
    }

    if (type === 'financial_verify') {
      return Object.assign(base, {
        needLabel: obj.needLabel || 'Necesidad verificable',
        billTotal: obj.billTotal || 20,
        alreadyHas: obj.alreadyHas || 6,
        deficit: obj.deficit || 14,
        paidAmount: 0,
        recipientInstitution: obj.recipientInstitution || 'Comercio local'
      });
    }

    if (type === 'race_route') {
      const cps = (obj.checkpoints || []).map((c, idx) => ({
        idx: idx,
        label: c.label,
        x: c.x,
        z: c.z,
        radius: c.radius || 6.5,
        reached: false
      }));
      return Object.assign(base, {
        checkpoints: cps,
        currentIdx: 0,
        timeLimitSec: obj.timeLimitSec || 75,
        elapsedSec: 0,
        stake: rec.negotiated ? 0 : (obj.stake || 0)
      });
    }

    if (type === 'collection_task') {
      return Object.assign(base, {
        collectionKind: obj.collectionKind || 'bottles',
        requiredCount: obj.requiredCount || 3,
        unitPrice: obj.unitPrice || 4
      });
    }

    if (type === 'investigation_clues' || type === 'chapter_arc') {
      const isCh2 = type === 'chapter_arc' && rec.chapter >= 2;
      if (isCh2) {
        return Object.assign(base, {
          chapterMode: 2,
          requiredItem: obj.chapter2Item || 'cafe_taza',
          clues: []
        });
      }
      const clues = (obj.clues || []).map(cl => ({
        id: cl.id,
        label: cl.label,
        x: cl.x,
        z: cl.z,
        found: false
      }));
      return Object.assign(base, {
        chapterMode: 1,
        clues: clues
      });
    }

    if (type === 'skill_challenge') {
      return Object.assign(base, {
        challengeKind: obj.challengeKind || 'domino',
        stake: obj.stake || 0,
        scamCost: obj.scamCost || 0,
        minEnergy: obj.minEnergy || 0,
        energyCost: obj.energyCost || 0,
        minHygiene: obj.minHygiene || 0,
        spot: obj.spot || null,
        spotVisited: !obj.spot,
        stepDone: false
      });
    }

    if (type === 'recurring_merchant') {
      return Object.assign(base, {
        stock: obj.stock || [],
        storyTrigger: obj.storyTrigger || 'second_visit'
      });
    }

    return base;
  }

  function _hasAnyItem(items) {
    if (!Array.isArray(items) || !items.length) return null;
    if (typeof S === 'undefined' || !S || !Array.isArray(S.inv)) return null;
    for (let i = 0; i < items.length; i++) {
      if (S.inv.includes(items[i])) return items[i];
    }
    return null;
  }

  function _consumeItem(itemId) {
    if (!itemId || typeof S === 'undefined' || !S || !Array.isArray(S.inv)) return false;
    const idx = S.inv.indexOf(itemId);
    if (idx < 0) return false;
    S.inv.splice(idx, 1);
    return true;
  }

  function checkObjectiveProgress(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec || !rec.activeObjective) {
      return { ready: false, progressText: 'Sin objetivo activo.' };
    }
    const ao = rec.activeObjective;

    if (ao.type === 'animal_search') {
      // Verificar si el jugador se acercó o interactuó con el animal real en ANIMALIA
      if (!ao.animalFound && typeof pl !== 'undefined' && pl) {
        let ax = ao.animalX, az = ao.animalZ;
        if (typeof ANIMALIA !== 'undefined' && typeof ANIMALIA.getById === 'function') {
          const live = ANIMALIA.getById(ao.animalId);
          if (live) {
            ax = live.x;
            az = live.z;
            if (live.trust >= 55) ao.animalFound = true;
          }
        }
        if (Math.hypot(pl.x - ax, pl.z - az) <= 4.2) {
          ao.animalFound = true;
          if (typeof toast === 'function') toast(`🐾 Encontraste y calmaste a ${ao.animalName}. Vuelve con ${ch.name}.`);
        }
      }
      return {
        ready: !!ao.animalFound,
        progressText: ao.animalFound
          ? `✅ Encontraste a ${ao.animalName}. Regresa con ${ch.name} para entregarlo.`
          : `🐾 Busca a ${ao.animalName} en ${ch.districtName} (acércate para calmarlo).`
      };
    }

    if (ao.type === 'vehicle_repair') {
      const toolOrPart = _hasAnyItem(ao.requiredItemsAny);
      return {
        ready: !!(toolOrPart || ao.repaired),
        foundItem: toolOrPart,
        progressText: toolOrPart
          ? `✅ Llevas ${ITEMS[toolOrPart] ? ITEMS[toolOrPart].n : toolOrPart}. Listo para reparar ${ao.vehicleLabel}.`
          : `🔧 Necesitas conseguir: ${(ao.requiredItemsAny || []).map(k => (ITEMS[k] ? ITEMS[k].n : k)).join(' o ')}.`
      };
    }

    if (ao.type === 'item_delivery') {
      const reqList = ao.requiredItemsAny || (ao.requiredItem ? [ao.requiredItem] : []);
      const held = _hasAnyItem(reqList);
      if (ao.deliveryPoint) {
        if (!ao.deliveredAtTarget && held && typeof pl !== 'undefined' && pl) {
          if (Math.hypot(pl.x - ao.deliveryPoint.x, pl.z - ao.deliveryPoint.z) <= 5.5) {
            if (_consumeItem(held)) {
              ao.deliveredAtTarget = true;
              if (typeof toast === 'function') toast(`📦 Entregaste el encargo en ${ao.deliveryPoint.label}. Regresa con ${ch.name}.`);
            }
          }
        }
        if (ao.deliveredAtTarget) {
          return { ready: true, progressText: `✅ Entregado en ${ao.deliveryPoint.label}. Vuelve con ${ch.name}.` };
        }
        if (!held) {
          return {
            ready: false,
            missingProvided: !!ao.providedItem,
            progressText: `⚠️ No llevas el artículo requerido (${reqList.map(k => (ITEMS[k] ? ITEMS[k].n : k)).join(' / ')}) en tu mochila.`
          };
        }
        return {
          ready: false,
          progressText: `📦 Lleva ${ITEMS[held] ? ITEMS[held].n : held} hasta ${ao.deliveryPoint.label}.`
        };
      }
      return {
        ready: !!held,
        foundItem: held,
        progressText: held
          ? `✅ Llevas ${ITEMS[held] ? ITEMS[held].n : held} para entregar a ${ch.name}.`
          : `📦 Consigue ${reqList.map(k => (ITEMS[k] ? ITEMS[k].n : k)).join(' o ')} y tráelo a ${ch.name}.`
      };
    }

    if (ao.type === 'financial_verify') {
      const rem = Math.max(0, ao.deficit - (ao.paidAmount || 0));
      const canPay = typeof S !== 'undefined' && (Number(S.m) || 0) >= rem;
      return {
        ready: rem <= 0 || canPay,
        remainingDeficit: rem,
        progressText: rem <= 0
          ? `✅ Necesidad financiera cubierta ($${ao.deficit}).`
          : `💵 Déficit verificable: $${rem} de $${ao.billTotal} (${ao.needLabel} · ${ao.recipientInstitution}).`
      };
    }

    if (ao.type === 'race_route') {
      const cps = ao.checkpoints || [];
      if (ao.failed) {
        return { ready: false, failed: true, progressText: `⏱️ Se agotó el tiempo límite (${ao.timeLimitSec}s).` };
      }
      const next = cps[ao.currentIdx];
      if (next && typeof pl !== 'undefined' && pl) {
        if (Math.hypot(pl.x - next.x, pl.z - next.z) <= (next.radius || 6.5)) {
          next.reached = true;
          ao.currentIdx++;
          if (typeof toast === 'function') {
            toast(ao.currentIdx >= cps.length
              ? `🏁 ¡Completaste el circuito de ${ch.name}!`
              : `🏁 Punto ${ao.currentIdx}/${cps.length}: ${next.label}`);
          }
        }
      }
      const doneAll = cps.length > 0 && cps.every(c => c.reached);
      const remSec = Math.max(0, Math.round(ao.timeLimitSec - (ao.elapsedSec || 0)));
      return {
        ready: doneAll,
        progressText: doneAll
          ? `🏁 ¡Circuito completado en ${Math.round(ao.elapsedSec || 0)}s! Habla con ${ch.name}.`
          : `🏁 Siguiente punto (${ao.currentIdx + 1}/${cps.length}): ${next ? next.label : 'Meta'} · Tiempo restante: ${remSec}s.`
      };
    }

    if (ao.type === 'collection_task') {
      const collected = (typeof S !== 'undefined' && S && S.streetLife) ? (S.streetLife.collectedBottles || 0) : 0;
      return {
        ready: collected >= ao.requiredCount,
        collected: collected,
        progressText: `🍾 Botellas recogidas: ${collected}/${ao.requiredCount} (recoge botellas reales tiradas por la calle).`
      };
    }

    if (ao.type === 'investigation_clues' || ao.type === 'chapter_arc') {
      if (ao.chapterMode === 2 && ao.requiredItem) {
        const held = _hasAnyItem([ao.requiredItem]);
        return {
          ready: !!held,
          foundItem: held,
          progressText: held
            ? `✅ Cap. 2 listo: lleva ${ITEMS[held] ? ITEMS[held].n : held} a ${ch.name}.`
            : `📖 Cap. 2: consigue ${ITEMS[ao.requiredItem] ? ITEMS[ao.requiredItem].n : ao.requiredItem} para continuar la historia.`
        };
      }
      const clues = ao.clues || [];
      if (typeof pl !== 'undefined' && pl) {
        for (let i = 0; i < clues.length; i++) {
          const cl = clues[i];
          if (!cl.found && Math.hypot(pl.x - cl.x, pl.z - cl.z) <= 6.5) {
            cl.found = true;
            if (typeof toast === 'function') toast(`🔎 Pista verificada: ${cl.label}`);
          }
        }
      }
      const foundCount = clues.filter(c => c.found).length;
      return {
        ready: clues.length > 0 && foundCount >= clues.length,
        foundCount: foundCount,
        totalClues: clues.length,
        progressText: foundCount >= clues.length
          ? `✅ Verificaste todos los puntos (${foundCount}/${clues.length}). Regresa con ${ch.name}.`
          : `🔎 Puntos verificados: ${foundCount}/${clues.length} · Pendiente: ${(clues.find(c => !c.found) || {}).label || ''}`
      };
    }

    if (ao.type === 'skill_challenge') {
      if (ao.spot && !ao.spotVisited && typeof pl !== 'undefined' && pl) {
        if (Math.hypot(pl.x - ao.spot.x, pl.z - ao.spot.z) <= 6.5) {
          ao.spotVisited = true;
          if (typeof toast === 'function') toast(`📍 Llegaste a ${ao.spot.label}.`);
        }
      }
      return {
        ready: !!ao.spotVisited,
        progressText: ao.spotVisited
          ? `🎯 Desafío listo para ejecutar con ${ch.name}.`
          : `📍 Dirígete primero a ${ao.spot.label} para completar el reto.`
      };
    }

    if (ao.type === 'recurring_merchant') {
      return { ready: true, progressText: `🛒 Comerciante activo en ${ch.districtName}.` };
    }

    return { ready: false, progressText: 'En progreso.' };
  }

  // ===========================================================================
  // 6. ACCIONES NARRATIVAS DEL JUGADOR (Todas las opciones de Req. 4)
  // ===========================================================================
  function _recordDecision(rec, choice, outcome, note) {
    rec.decisions.push({ day: _nowDay(), choice: choice, outcome: outcome || null });
    if (rec.decisions.length > 20) rec.decisions.shift();
    if (note) {
      rec.memory.push(note);
      if (rec.memory.length > 15) rec.memory.shift();
    }
  }

  function talk(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');
    rec.timesMet = (rec.timesMet || 0) + 1;
    if (!rec.firstMetDay) rec.firstMetDay = _nowDay();
    rec.lastSeenDay = _nowDay();
    if (rec.state === STATES.NO_DESCUBIERTO || rec.state === STATES.DESCUBIERTO || rec.state === STATES.DISPONIBLE) {
      rec.state = STATES.CONVERSADO;
      rec.stage = 'detonante';
    }
    _syncSystemsMemory(ch, rec, `Conversaste con ${ch.name} en ${ch.districtName}.`, 1);
    if (typeof save === 'function') save();
    return {
      ok: true,
      state: rec.state,
      msg: `${ch.name}: ${ch.narrative.presentation}\n\n${ch.narrative.trigger}`
    };
  }

  function investigate(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');
    rec.investigated = true;
    if (rec.state === STATES.DISPONIBLE || rec.state === STATES.DESCUBIERTO) {
      rec.state = STATES.CONVERSADO;
    }
    rec.stage = 'decision';
    _recordDecision(rec, 'investigar', null, `Investigó detalles de ${ch.name}.`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      state: rec.state,
      msg: `🔎 ${ch.narrative.investigateText}`
    };
  }

  function negotiate(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    rec.negotiated = true;
    const repG = (typeof S !== 'undefined' && S && S.h) ? (Number(S.h.g) || 0) : 0;
    const repM = (typeof S !== 'undefined' && S && S.h) ? (Number(S.h.m) || 0) : 0;
    rec.negotiatedBonus = (repG >= 10 || repM >= 10) ? 4 : 0;
    rec.stage = 'decision';
    _recordDecision(rec, 'negociar', null, `Negoció condiciones con ${ch.name}.`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      bonus: rec.negotiatedBonus,
      msg: `🤝 ${ch.narrative.negotiateText}`
    };
  }

  function ignore(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    rec.lastOutcome = 'ignorado';
    _recordDecision(rec, 'ignorar', 'ignorado', `Pasaste de largo frente a ${ch.name}.`);
    if (typeof save === 'function') save();
    return { ok: true, state: rec.state, msg: `Sigues tu camino sin involucrarte con ${ch.name}.` };
  }

  function postpone(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');
    rec.state = STATES.APLAZADO;
    rec.stage = 'decision';
    _recordDecision(rec, 'aplazar', null, `Quedaste en volver más tarde con ${ch.name}.`);
    if (typeof save === 'function') save();
    return { ok: true, state: rec.state, msg: `⏳ ${ch.name}: ${ch.narrative.postponeText}` };
  }

  function reject(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');
    rec.state = STATES.RECHAZADO;
    rec.stage = 'consecuencias';
    rec.lastOutcome = 'rechazado';
    rec.activeObjective = null;
    rec.trust = Math.max(-100, (rec.trust || 0) - 4);
    _setCooldown(ch, rec, 2);
    _recordDecision(rec, 'rechazar', 'rechazado', `Rechazaste la propuesta de ${ch.name}.`);
    _syncSystemsMemory(ch, rec, `Rechazaste la propuesta de ${ch.name}.`, -1);
    if (typeof save === 'function') save();
    return { ok: true, state: rec.state, msg: `🚫 ${ch.name}: ${ch.narrative.rejectText}` };
  }

  function abandon(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    rec.state = STATES.ABANDONADO;
    rec.stage = 'consecuencias';
    rec.lastOutcome = 'abandonado';
    rec.activeObjective = null;
    rec.trust = Math.max(-100, (rec.trust || 0) - 12);
    _setCooldown(ch, rec, 3);
    _recordDecision(rec, 'abandonar', 'abandonado', `Abandonaste el compromiso con ${ch.name}.`);
    _syncSystemsMemory(ch, rec, `Dejaste a medias el compromiso con ${ch.name}.`, -2);
    if (typeof save === 'function') save();
    return { ok: true, state: rec.state, msg: `⚠️ ${ch.name}: ${ch.narrative.abandonText}` };
  }

  // Aceptar SIEMPRE inicia el desarrollo real; NUNCA resuelve al instante
  function accept(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');
    rec.timesMet = Math.max(1, (rec.timesMet || 0) + (rec.state === STATES.CONVERSADO ? 0 : 1));
    if (!rec.firstMetDay) rec.firstMetDay = _nowDay();
    rec.lastSeenDay = _nowDay();

    // Transición formal: aceptado -> en_desarrollo con objetivo real
    rec.state = STATES.ACEPTADO;
    rec.activeObjective = _initObjectiveFor(ch, rec);
    rec.state = STATES.EN_DESARROLLO;
    rec.stage = 'desarrollo';
    _recordDecision(rec, 'aceptar', null, `Aceptaste iniciar el objetivo real de ${ch.name}.`);
    if (typeof save === 'function') save();

    const prog = checkObjectiveProgress(id);
    return {
      ok: true,
      state: rec.state,
      objective: rec.activeObjective,
      msg: `🧭 Compromiso en desarrollo con ${ch.name}.\nObjetivo real: ${ch.objective.summary}\n${prog.progressText}`
    };
  }

  function helpPartially(id) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no disponible.' };
    if (!rec.discovered) discover(id, 'exploracion');

    // Si es financiero, la ayuda parcial requiere aportar efectivo real (ej. $5)
    if (ch.objective && ch.objective.type === 'financial_verify') {
      const part = Math.min(6, Math.ceil((ch.objective.deficit || 10) / 2));
      if (typeof S === 'undefined' || (Number(S.m) || 0) < part) {
        return { ok: false, msg: `Necesitas al menos $${part} para ayudar parcialmente a ${ch.name}.` };
      }
      S.m = Math.round(((Number(S.m) || 0) - part) * 100) / 100;
      if (typeof syncCashState === 'function') syncCashState();
    }

    const rKey = `partial_ch${rec.chapter}`;
    const granted = _grantRewardOnce(ch, rec, rKey, { money: 0, items: [], partial: true });
    rec.state = STATES.RESUELTO;
    rec.stage = 'consecuencias';
    rec.lastOutcome = 'parcial';
    rec.lastResolvedDay = _nowDay();
    rec.activeObjective = null;
    rec.trust = Math.min(100, (rec.trust || 0) + 8);
    rec.reencounterPending = true;
    rec.reencounterNote = 'Agradeció tu ayuda parcial, aunque la situación no se resolvió del todo.';
    _setCooldown(ch, rec, 2);
    _recordDecision(rec, 'ayuda_parcial', 'parcial', `Ayudaste parcialmente a ${ch.name}.`);
    _syncSystemsMemory(ch, rec, `Ayudaste parcialmente a ${ch.name}.`, 1);
    if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(6, 6);
    if (typeof save === 'function') save();
    return {
      ok: true,
      state: rec.state,
      granted: granted,
      msg: `🤝 ${ch.narrative.partialText}\n${ch.narrative.outcomes.parcial}`
    };
  }

  // Comercio real para encuentros recurrentes (no son misiones artificiales)
  function tradeWithMerchant(id, itemId) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec || !ch.objective || ch.objective.type !== 'recurring_merchant') {
      return { ok: false, msg: 'Este personaje no opera como comerciante.' };
    }
    const stock = ch.objective.stock || [];
    const entry = stock.find(s => s.itemId === itemId) || stock[0];
    if (!entry) return { ok: false, msg: 'Sin inventario disponible.' };
    const disc = (rec.trust >= 15 && ch.resources && ch.resources.discountPct) ? (1 - ch.resources.discountPct / 100) : 1;
    const price = Math.max(1, Math.round(entry.price * disc));
    if (typeof S === 'undefined' || (Number(S.m) || 0) < price) {
      return { ok: false, msg: `Necesitas $${price} para comprar ${ITEMS[entry.itemId] ? ITEMS[entry.itemId].n : entry.itemId}.` };
    }
    S.m = Math.round(((Number(S.m) || 0) - price) * 100) / 100;
    if (typeof syncCashState === 'function') syncCashState();
    if (Array.isArray(S.inv)) S.inv.push(entry.itemId);
    rec.tradesCount = (rec.tradesCount || 0) + 1;
    rec.trust = Math.min(100, (rec.trust || 0) + 5);
    rec.lastSeenDay = _nowDay();

    // Efecto real especial de Don Termo 24h (baja alcohol y sube energía)
    let extraMsg = '';
    if (ch.id === 'vendedor_cafe_termo' && S.vices) {
      S.vices.drunk = Math.max(0, (S.vices.drunk || 0) - 40);
      S.vices.alc = Math.max(0, (S.vices.alc || 0) - 10);
      S.e = Math.min(100, (S.e || 50) + 20);
      extraMsg = ' El café negro te despeja la cabeza (-40% alcohol, +20 energía).';
    }
    if (rec.state !== STATES.RESUELTO && rec.state !== STATES.REENCUENTRO_DISPONIBLE) {
      rec.state = STATES.CONVERSADO;
    }
    if (rec.tradesCount >= 2 && !rec.rewardsClaimed.merchant_bond) {
      _grantRewardOnce(ch, rec, 'merchant_bond', { money: 0, items: [] });
      rec.state = STATES.REENCUENTRO_DISPONIBLE;
      rec.reencounterNote = 'Ya eres cliente habitual y confía en ti para contarte su historia.';
      extraMsg += ` ${ch.name} ya te considera cliente de confianza y te guarda descuento.`;
    }
    _syncSystemsMemory(ch, rec, `Compraste ${ITEMS[entry.itemId] ? ITEMS[entry.itemId].n : entry.itemId} a ${ch.name} ($${price}).`, 1);
    if (typeof save === 'function') save();
    return {
      ok: true,
      price: price,
      itemId: entry.itemId,
      msg: `🛒 Compraste ${ITEMS[entry.itemId] ? ITEMS[entry.itemId].n : entry.itemId} a ${ch.name} (-$${price}).${extraMsg}`
    };
  }

  // Resolución verificada de objetivos reales
  function resolveChallenge(ch,rec,won,stake,prepaid=false) {
      if(prepaid && won) S.m+=stake;
      if (won) {
        const pay = prepaid ? stake : stake || ch.rewards.moneyMax || 0;
        const g = _grantRewardOnce(ch, rec, `win_ch${rec.chapter}`, { money: pay });
        if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(12, 16);
        rec.state = STATES.RESUELTO;
        rec.stage = 'desenlace';
        rec.lastOutcome = 'exito';
        rec.lastResolvedDay = _nowDay();
        rec.activeObjective = null;
        rec.trust = Math.min(100, (rec.trust || 0) + (ch.rewards.trustDelta || 14));
        rec.reencounterPending = true;
        _setCooldown(ch, rec);
        _recordDecision(rec, 'completar_reto', 'exito', `Superaste el reto con ${ch.name}.`);
        _syncSystemsMemory(ch, rec, `Superaste el desafío con ${ch.name}.`, 2);
        if (typeof save === 'function') save();
        return { ok: true, outcome: 'exito', granted: g, msg: `🏆 ${ch.narrative.outcomes.exito}${g.money ? ` (+PC$ ${g.money})` : ''}` };
      } else {
        if (!prepaid && stake > 0 && typeof S !== 'undefined' && S) {
          S.m = Math.max(0, Math.round(((Number(S.m) || 0) - stake) * 100) / 100);
          if (typeof syncCashState === 'function') syncCashState();
        }
        rec.state = STATES.FALLIDO;
        rec.stage = 'consecuencias';
        rec.lastOutcome = 'fallo';
        rec.lastResolvedDay = _nowDay();
        rec.activeObjective = null;
        rec.reencounterPending = true;
        _setCooldown(ch, rec, 1);
        _recordDecision(rec, 'fallar_reto', 'fallo', `Perdiste el reto ante ${ch.name}.`);
        _syncSystemsMemory(ch, rec, `Perdiste el reto con ${ch.name}.`, -1);
        if (typeof save === 'function') save();
        return { ok: true, outcome: 'fallo', msg: `📉 ${ch.narrative.outcomes.fallo}${stake ? ` (-PC$ ${stake})` : ''}` };
      }
  }

  function completeObjective(id, actionChoice) {
    const ch = _byId(id);
    const rec = getRecord(id);
    if (!ch || !rec) return { ok: false, msg: 'Encuentro no encontrado.' };
    if (rec.state !== STATES.EN_DESARROLLO || !rec.activeObjective) {
      return { ok: false, msg: 'Primero debes aceptar e iniciar el objetivo real.' };
    }
    const ao = rec.activeObjective;
    const prog = checkObjectiveProgress(id);
    const choice = actionChoice || 'default';

    // 1. ESTAFAS: decidir caer o desenmascarar
    if (ao.type === 'skill_challenge' && ao.challengeKind === 'scam_inspect') {
      if (choice === 'expose' && rec.investigated) {
        const g = _grantRewardOnce(ch, rec, `expose_${rec.chapter}`, { money: 0, items: [] });
        rec.state = STATES.RESUELTO;
        rec.stage = 'desenlace';
        rec.lastOutcome = 'exito';
        rec.lastResolvedDay = _nowDay();
        rec.activeObjective = null;
        rec.reencounterPending = true;
        _setCooldown(ch, rec, 3);
        _recordDecision(rec, 'desenmascarar_estafa', 'exito', `Desenmascaraste la estafa de ${ch.name}.`);
        _syncSystemsMemory(ch, rec, `Desenmascaraste el engaño de ${ch.name}.`, 2);
        if (typeof save === 'function') save();
        return { ok: true, outcome: 'exito', granted: g, msg: `🛡️ ${ch.narrative.outcomes.exito}` };
      }
      if (choice === 'buy_blind') {
        const loss = ao.scamCost || 15;
        if (typeof S === 'undefined' || (Number(S.m) || 0) < loss) {
          return { ok: false, msg: `No tienes $${loss} en efectivo.` };
        }
        S.m = Math.round(((Number(S.m) || 0) - loss) * 100) / 100;
        if (typeof syncCashState === 'function') syncCashState();
        rec.state = STATES.FALLIDO;
        rec.stage = 'consecuencias';
        rec.lastOutcome = 'estafa';
        rec.lastResolvedDay = _nowDay();
        rec.activeObjective = null;
        rec.reencounterPending = true;
        rec.reencounterNote = `Te estafó $${loss}; puedes confrontarlo si lo vuelves a ver.`;
        _setCooldown(ch, rec, 2);
        _recordDecision(rec, 'caer_en_estafa', 'estafa', `Perdiste $${loss} en el engaño de ${ch.name}.`);
        _syncSystemsMemory(ch, rec, `Fuiste estafado por ${ch.name} (-$${loss}).`, -2);
        if (typeof save === 'function') save();
        return { ok: true, outcome: 'fallo', loss: loss, msg: `💸 ${ch.narrative.outcomes.fallo} (-$${loss}).` };
      }
      return { ok: false, msg: 'Investiga primero el objeto/oferta para desenmascarar la estafa, o decide si rechazar.' };
    }

    // 2. DESAFÍOS DE HABILIDAD (Dominó, boxeo, Grabul, mimo, freestyle, trivia, foto, charla)
    if (ao.type === 'skill_challenge') {
      if (!prog.ready) return { ok: false, msg: prog.progressText };
      if (ao.minEnergy && (Number(S && S.e) || 0) < ao.minEnergy) {
        return { ok: false, msg: `Necesitas al menos ${ao.minEnergy}% de energía para este reto.` };
      }
      if (ao.minHygiene && (Number(S && S.y) || 0) < ao.minHygiene) {
        return { ok: false, msg: `Necesitas al menos ${ao.minHygiene}% de higiene/presencia para esta sesión.` };
      }
      let won = true;
      let stake = (choice === 'friendly' || rec.negotiated) ? 0 : (ao.stake || 0);
      if (stake > 0 && (Number(S && S.m) || 0) < stake) {
        return { ok: false, msg: `Necesitas $${stake} para cubrir la apuesta (o negocia jugar amistoso).` };
      }

      if (ao.challengeKind === 'domino') {
        if (stake > rec.remainingBudget) return {ok:false,msg:'Papo solo puede jugar amistoso hoy.'};
        const msg=DOMINO.open(stake,{target:1,x:10,z:-31,energy:ao.energyCost||5,
          challenge:win=>resolveChallenge(ch,rec,win,stake,true).msg});
        return {ok:!msg,msg};
      }
      if (typeof ACTIVITIES!=='undefined' && ACTIVITIES.games[ao.challengeKind]) {
        const msg=ACTIVITIES.run(ao.challengeKind,{energy:ao.energyCost||4,bet:stake,
          settle:win=>resolveChallenge(ch,rec,win,stake,stake>0).msg});
        return {ok:!msg,msg};
      }
      if (ao.energyCost) S.e=Math.max(0,S.e-ao.energyCost);
      if (ao.challengeKind === 'grabul_duel') {
        if (choice === 'calm_down') {
          won = true;
          stake = 0;
        } else {
          // Beber afecta alcoholismo real
          if (typeof DOMINICAN_LIFE !== 'undefined' && typeof DOMINICAN_LIFE.applyAlcohol === 'function') {
            DOMINICAN_LIFE.applyAlcohol(30, 11, 10);
          }
          if (typeof DOMINICAN_LIFE !== 'undefined' && typeof DOMINICAN_LIFE.dropBottleAt === 'function') {
            DOMINICAN_LIFE.dropBottleAt(ch.x, ch.z, 'grabul');
          }
          won = choice === 'steady_pulse' || (Number(S && S.vices && S.vices.drunk) || 0) < 65;
        }

      } else if (ao.challengeKind === 'mime_game' || ao.challengeKind === 'banter_deal' || ao.challengeKind === 'style_chat') {
        if (choice === 'tip' && ao.optionalTip && typeof S !== 'undefined' && (Number(S.m) || 0) >= ao.optionalTip) {
          S.m = Math.round(((Number(S.m) || 0) - ao.optionalTip) * 100) / 100;
          if (typeof syncCashState === 'function') syncCashState();
        }
        won = true;
      }

      return resolveChallenge(ch,rec,won,stake);
    }

    // 3. RESTO DE OBJETIVOS REALES: deben estar realmente cumplidos
    if (!prog.ready) {
      if (ao.failed) {
        rec.state = STATES.FALLIDO;
        rec.stage = 'consecuencias';
        rec.lastOutcome = 'fallo';
        rec.lastResolvedDay = _nowDay();
        rec.activeObjective = null;
        _setCooldown(ch, rec, 2);
        _recordDecision(rec, 'tiempo_agotado', 'fallo', `No lograste completar a tiempo el objetivo de ${ch.name}.`);
        if (typeof save === 'function') save();
      }
      return { ok: false, msg: prog.progressText };
    }

    // Consumir recursos reales según el tipo de objetivo
    let payout = (ch.rewards.moneyMax || 0) + (rec.negotiatedBonus || 0);
    if (ao.type === 'vehicle_repair') {
      if (prog.foundItem === 'aceite' || prog.foundItem === 'cinta_aislante' || prog.foundItem === 'parche') {
        _consumeItem(prog.foundItem);
      }
      if (typeof S !== 'undefined' && S) S.e = Math.max(0, (Number(S.e) || 0) - 10);
      ao.repaired = true;
    } else if (ao.type === 'item_delivery' && !ao.deliveryPoint) {
      if (!prog.foundItem || !_consumeItem(prog.foundItem)) {
        return { ok: false, msg: 'No tienes el objeto requerido en tu mochila.' };
      }
    } else if (ao.type === 'financial_verify') {
      const rem = prog.remainingDeficit || 0;
      if (rem > 0) {
        if (typeof S === 'undefined' || (Number(S.m) || 0) < rem) {
          return { ok: false, msg: `Necesitas $${rem} para cubrir la necesidad verificable.` };
        }
        S.m = Math.round(((Number(S.m) || 0) - rem) * 100) / 100;
        if (typeof syncCashState === 'function') syncCashState();
        ao.paidAmount = ao.deficit;
      }
      payout = 0; // solidaridad verificada no devuelve dinero inventado
      if (ch.id === 'limpiabotas_vip' && typeof S !== 'undefined' && S) {
        S.y = Math.min(100, (Number(S.y) || 50) + 28);
      }
    } else if (ao.type === 'collection_task' && ao.collectionKind === 'bottles') {
      const stLife = (typeof S !== 'undefined' && S && S.streetLife) ? S.streetLife : null;
      const qty = stLife ? Math.min(5, stLife.collectedBottles || 0) : 0;
      if (qty < ao.requiredCount) return { ok: false, msg: prog.progressText };
      stLife.collectedBottles -= qty;
      const rate = (qty >= 5 && rec.negotiated) ? (ao.unitPrice + 1) : ao.unitPrice;
      payout = qty * rate;
    } else if (ao.type === 'chapter_arc' && ao.chapterMode === 2 && ao.requiredItem) {
      if (!_consumeItem(ao.requiredItem)) return { ok: false, msg: prog.progressText };
    }

    // Efectos de servicio real al resolver
    if (ch.id === 'barbero_callejero' && typeof S !== 'undefined' && S) {
      S.y = Math.min(100, (Number(S.y) || 50) + 30);
    }
    if (ch.id === 'cantora_iglesia' && typeof S !== 'undefined' && S && S.vices) {
      S.vices.drunk = Math.max(0, (S.vices.drunk || 0) - 35);
      S.vices.alc = Math.max(0, (S.vices.alc || 0) - 15);
    }
    if (ch.id === 'abuela_remedios' && typeof S !== 'undefined' && S) {
      S.hp = Math.min(100, (Number(S.hp) || 70) + 18);
      S.e = Math.min(100, (Number(S.e) || 50) + 18);
    }

    const rewardKey = `resolve_ch${rec.chapter}`;
    const granted = _grantRewardOnce(ch, rec, rewardKey, { money: payout });

    // Si es historia por capítulos y aún falta el Capítulo 2, queda en reencuentro_disponible
    const hasNextChapter = ch.objective.type === 'chapter_arc' && rec.chapter < 2;
    if (hasNextChapter) {
      rec.chapter = 2;
      rec.state = STATES.REENCUENTRO_DISPONIBLE;
      rec.reencounterPending = true;
      rec.reencounterNote = `Capítulo 2 desbloqueado con ${ch.name}.`;
    } else {
      rec.state = ch.category === 'historia_capitulos' ? STATES.HISTORIA_CONCLUIDA : STATES.RESUELTO;
      rec.reencounterPending = ch.category !== 'historia_capitulos';
    }
    rec.stage = hasNextChapter ? 'reencuentro' : 'consecuencias';
    rec.lastOutcome = 'exito';
    rec.lastResolvedDay = _nowDay();
    rec.activeObjective = null;
    rec.trust = Math.min(100, (rec.trust || 0) + (ch.rewards.trustDelta || 16));
    _setCooldown(ch, rec);
    _recordDecision(rec, 'completar_objetivo', 'exito', `Resolviste el asunto real de ${ch.name}.`);
    _syncSystemsMemory(ch, rec, `Completaste el encuentro con ${ch.name}.`, 3);
    if (typeof save === 'function') save();

    const itemTxt = granted.items.length
      ? ` · Objetos: ${granted.items.map(k => (ITEMS[k] ? ITEMS[k].n : k)).join(', ')}`
      : '';
    const moneyTxt = granted.money > 0 ? ` · +$${granted.money}` : '';
    const infoTxt = ch.rewards.info ? `\n💡 ${ch.rewards.info}` : '';
    return {
      ok: true,
      outcome: 'exito',
      state: rec.state,
      granted: granted,
      msg: `✅ ${ch.narrative.outcomes.exito}${moneyTxt}${itemTxt}${infoTxt}`
    };
  }

  // ===========================================================================
  // 7. MENÚ INTERACTIVO DE ENCUENTRO (Secuencia narrativa completa)
  // ===========================================================================
  function _reencounterMemoryLine(ch, rec) {
    if (rec.timesMet <= 0) return '';
    if (rec.lastOutcome === 'exito') return `💬 ${ch.name} te reconoce con aprecio: «${ch.narrative.reencounterHook}»`;
    if (rec.lastOutcome === 'parcial') return `💬 ${ch.name} recuerda que le echaste una mano parcial la última vez.`;
    if (rec.lastOutcome === 'abandonado') return `💬 ${ch.name} te mira con recelo: «La última vez me dejaste esperando.»`;
    if (rec.lastOutcome === 'estafa') return `💬 ${ch.name} evita tu mirada al recordar el truco de la última vez.`;
    if (rec.state === STATES.APLAZADO) return `💬 ${ch.name}: «¡Volviste! Seguimos con lo que dejamos pendiente.»`;
    return `💬 ${ch.name} ya te conoce (${rec.timesMet} encuentro${rec.timesMet === 1 ? '' : 's'}).`;
  }

  function buildEncounterOptions(ch) {
    const rec = getRecord(ch.id);
    if (!rec.discovered) discover(ch.id, 'exploracion');
    const ops = [];

    // Caso 1: Encuentro en desarrollo (objetivo real activo)
    if (rec.state === STATES.EN_DESARROLLO && rec.activeObjective) {
      const prog = checkObjectiveProgress(ch.id);
      const ao = rec.activeObjective;

      if (ao.type === 'skill_challenge' && ao.challengeKind === 'scam_inspect') {
        if (!rec.investigated) {
          ops.push(['🔎 Inspeccionar de cerca antes de pagar', () => investigate(ch.id).msg]);
        } else {
          ops.push(['🛡️ Desenmascarar la estafa', () => completeObjective(ch.id, 'expose').msg]);
        }
        ops.push([`💸 Pagar $${ao.scamCost} sin revisar más`, () => completeObjective(ch.id, 'buy_blind').msg]);
      } else if (ao.type === 'skill_challenge') {
        if (ao.challengeKind === 'domino') {
          ops.push(['🁣 Jugar contra Papo ($15)', () => completeObjective(ch.id, 'play').msg]);
          ops.push(['🁣 Jugar mano amistosa (sin apuesta)', () => completeObjective(ch.id, 'friendly').msg]);
        } else if (ao.challengeKind === 'grabul_duel') {
          ops.push(['🥃 Aceptar el trago y probar pulso', () => completeObjective(ch.id, 'steady_pulse').msg]);
          ops.push(['💧 Convencerlo de bajarle al romo', () => completeObjective(ch.id, 'calm_down').msg]);
        } else {
          ops.push([`🎯 Ejecutar desafío (${prog.progressText})`, () => completeObjective(ch.id, 'default').msg]);
        }
      } else if (prog.ready) {
        ops.push([`✅ Completar objetivo real (${ch.name})`, () => completeObjective(ch.id).msg]);
      } else {
        ops.push([`📋 Ver progreso: ${prog.progressText}`, () => prog.progressText]);
      }

      if (ch.objective.partialAllowed) {
        ops.push(['🤝 Ayudar parcialmente y cerrar aquí', () => helpPartially(ch.id).msg]);
      }
      ops.push(['⚠️ Abandonar compromiso', () => abandon(ch.id).msg]);
      ops.push(['⏳ Seguir en ello y volver luego', () => `${ch.name}: «Aquí estaré cuando termines.»`]);
      return ops;
    }

    // Caso 2: Comerciante recurrente (comercio real + historia progresiva)
    if (ch.objective && ch.objective.type === 'recurring_merchant') {
      const stock = ch.objective.stock || [];
      for (let i = 0; i < stock.length; i++) {
        const s = stock[i];
        const nm = (typeof ITEMS !== 'undefined' && ITEMS[s.itemId]) ? ITEMS[s.itemId].n : s.itemId;
        const disc = (rec.trust >= 15 && ch.resources && ch.resources.discountPct) ? (1 - ch.resources.discountPct / 100) : 1;
        const pr = Math.max(1, Math.round(s.price * disc));
        ops.push([`🛒 Comprar ${nm} ($${pr})`, () => tradeWithMerchant(ch.id, s.itemId).msg]);
      }
      ops.push(['🗣️ Conversar sobre su historia y el barrio', () => {
        const t = talk(ch.id);
        return `${t.msg}\n\n${ch.identity.history}`;
      }]);
      ops.push(['🔎 Preguntar por la calidad y rutina', () => investigate(ch.id).msg]);
      ops.push(['👋 Despedirse', () => ignore(ch.id).msg]);
      return ops;
    }

    // Caso 3: Presentación -> Detonante -> Decisión
    ops.push(['🗣️ Conversar y escuchar su situación', () => {
      const mem = _reencounterMemoryLine(ch, rec);
      const t = talk(ch.id);
      return (mem ? mem + '\n\n' : '') + t.msg;
    }]);
    ops.push(['🔎 Investigar / preguntar detalles', () => investigate(ch.id).msg]);
    ops.push([`🧭 Aceptar e iniciar objetivo real (${ch.objective.summary.slice(0, 68)}${ch.objective.summary.length > 68 ? '…' : ''})`, () => accept(ch.id).msg]);
    if (ch.objective.negotiable) {
      ops.push(['🤝 Negociar condiciones', () => negotiate(ch.id).msg]);
    }
    if (ch.objective.partialAllowed) {
      ops.push(['🤲 Ayudar parcialmente', () => helpPartially(ch.id).msg]);
    }
    ops.push(['⏳ Regresar después (aplazar)', () => postpone(ch.id).msg]);
    ops.push(['🚫 Rechazar', () => reject(ch.id).msg]);
    ops.push(['🚶 Ignorar y seguir camino', () => ignore(ch.id).msg]);
    return ops;
  }

  // ===========================================================================
  // 8. SINCRONIZACIÓN DE ACTORES EN EL MUNDO Y TICK EN TIEMPO REAL
  // ===========================================================================
  function syncWorldActors() {
    if (typeof PD === 'undefined' || !Array.isArray(PD)) return [];
    const st = ensure();
    const list = _catalog();
    const nowDay = _nowDay();

    // Actualizar estados de reencuentro cuando termina el cooldown
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      const rec = st.records[ch.id];
      if (rec && rec.reencounterPending && rec.state === STATES.RESUELTO && nowDay >= rec.cooldownUntilDay) {
        rec.state = STATES.REENCUENTRO_DISPONIBLE;
      }
    }

    // Evaluar despawn de actores existentes cuyas condiciones dejaron de cumplirse
    for (let i = PD.length - 1; i >= 0; i--) {
      const p = PD[i];
      if (!p || !p._cruceId) continue;
      const ch = _byId(p._cruceId);
      const rec = ch ? getRecord(ch.id) : null;
      if (!ch || !rec) {
        PD.splice(i, 1);
        continue;
      }
      const ev = evaluateSpawnConditions(ch);
      const keepActive = rec.state === STATES.EN_DESARROLLO || rec.state === STATES.ACEPTADO;
      if (!ev.eligible && !keepActive) {
        PD.splice(i, 1);
      }
    }

    // Spawnear hasta 10 personajes que SÍ cumplan sus condiciones individuales (proximidad sola NO basta)
    const activeInPd = PD.filter(p => p && !p.gone && p._cruceId);
    const activeIds = new Set(activeInPd.map(p => p._cruceId));
    const candidates = [];
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      if (activeIds.has(ch.id)) continue;
      const ev = evaluateSpawnConditions(ch);
      if (!ev.eligible || !ev.safePos.ok) continue;
      const d = (typeof pl !== 'undefined' && pl) ? Math.hypot(ev.safePos.x - pl.x, ev.safePos.z - pl.z) : 0;
      candidates.push({ ch: ch, ev: ev, dist: d });
    }
    candidates.sort((a, b) => a.dist - b.dist);

    for (let i = 0; i < candidates.length && activeIds.size < 10; i++) {
      const { ch, ev } = candidates[i];
      const rec = getRecord(ch.id);
      if (rec.state === STATES.NO_DESCUBIERTO && rec.discovered) {
        rec.state = STATES.DISPONIBLE;
      }
      activeIds.add(ch.id);
      PD.push({
        x: ev.safePos.x,
        z: ev.safePos.z,
        k: 210 + (i % 40),
        c: ch.color,
        mv: 0,
        fx: 1,
        sp: 0,
        n: ch.name,
        pieChip: ch.categoryLabel,
        _cruceId: ch.id,
        _cruceReason: ev.reasonToBeThere,
        o: () => buildEncounterOptions(ch)
      });
    }

    st.activeSpawnIds = Array.from(activeIds);
    return st.activeSpawnIds;
  }

  function tick(dt) {
    if (!dt || dt <= 0) return;
    const st = ensure();
    const list = _catalog();

    // 1. Actualizar objetivos reales activos (carreras con cronómetro, pistas, animales, entregas)
    for (let i = 0; i < list.length; i++) {
      const ch = list[i];
      const rec = st.records[ch.id];
      if (!rec || rec.state !== STATES.EN_DESARROLLO || !rec.activeObjective) continue;
      const ao = rec.activeObjective;
      if (ao.type === 'race_route' && !ao.failed) {
        ao.elapsedSec = (ao.elapsedSec || 0) + dt;
        const prog = checkObjectiveProgress(ch.id);
        if (!prog.ready && ao.elapsedSec > ao.timeLimitSec) {
          ao.failed = true;
          rec.state = STATES.FALLIDO;
          rec.lastOutcome = 'fallo';
          rec.activeObjective = null;
          _setCooldown(ch, rec, 1);
          if (typeof toast === 'function') toast(`⏱️ Se agotó el tiempo en el circuito de ${ch.name}.`);
        }
      } else if (ao.type === 'animal_search' || ao.type === 'investigation_clues' || ao.type === 'chapter_arc' || ao.type === 'item_delivery' || ao.type === 'skill_challenge') {
        checkObjectiveProgress(ch.id);
      }
    }

    // 2. Descubrimiento orgánico por exploración al avistar a un personaje legítimamente presente
    if (typeof pl !== 'undefined' && pl && typeof PD !== 'undefined' && Array.isArray(PD)) {
      for (let i = 0; i < PD.length; i++) {
        const p = PD[i];
        if (!p || p.gone || !p._cruceId) continue;
        if (Math.hypot(p.x - pl.x, p.z - pl.z) <= 10) {
          const rec = getRecord(p._cruceId);
          if (rec && !rec.discovered) {
            discover(p._cruceId, 'exploracion');
          }
        }
      }
    }

    // 3. Rumores orgánicos periódicos por CERO-TEL / calle (sin exponer GPS de desconocidos)
    const nowAbs = _nowAbsMin();
    if (nowAbs - (st.lastRumorMin || 0) >= 360) {
      st.lastRumorMin = nowAbs;
      generateOrganicRumor('rumor');
    }
  }

  // ===========================================================================
  // 9. INTERFAZ CERO-TEL: CRUCES DE CERO (Sin GPS para desconocidos)
  // ===========================================================================
  function getSummaryStats() {
    const st = ensure();
    const list = _catalog();
    let discovered = 0, active = 0, resolved = 0, concluded = 0;
    for (let i = 0; i < list.length; i++) {
      const r = st.records[list[i].id];
      if (!r) continue;
      if (r.discovered) discovered++;
      if (r.state === STATES.EN_DESARROLLO || r.state === STATES.ACEPTADO || r.state === STATES.APLAZADO) active++;
      if (r.state === STATES.RESUELTO || r.state === STATES.REENCUENTRO_DISPONIBLE) resolved++;
      if (r.state === STATES.HISTORIA_CONCLUIDA) concluded++;
    }
    return { total: list.length, discovered, active, resolved, concluded };
  }

  function openCrucesDlg(tab) {
    const curTab = tab || 'activos';
    const st = ensure();
    const list = _catalog();
    const stats = getSummaryStats();
    const escFn = typeof esc === 'function' ? esc : (s => String(s || ''));

    const activeList = list.filter(ch => {
      const r = st.records[ch.id];
      return r && (r.state === STATES.EN_DESARROLLO || r.state === STATES.ACEPTADO || r.state === STATES.APLAZADO);
    });
    const knownList = list.filter(ch => {
      const r = st.records[ch.id];
      return r && r.discovered;
    });
    const historyList = list.filter(ch => {
      const r = st.records[ch.id];
      return r && (r.decisions.length > 0 || r.state === STATES.RESUELTO || r.state === STATES.HISTORIA_CONCLUIDA || r.state === STATES.FALLIDO);
    });

    const tabBar = `<div class="inv-tabs">${[
      ['activos', `🧭 Activos (${activeList.length})`],
      ['conocidos', `👥 Conocidos (${knownList.length})`],
      ['rumores', `🗣️ Rumores (${st.rumors.length})`],
      ['historial', `📖 Historial (${historyList.length})`]
    ].map(([k, lb]) => `<button type="button" class="inv-tab${curTab === k ? ' on' : ''}" onclick="CERO_ENCOUNTER_DIRECTOR.openCrucesDlg('${k}')">${lb}</button>`).join('')}</div>`;

    let sectionHtml = '';
    const ops = [];

    if (curTab === 'activos') {
      sectionHtml = `<div class="card"><h4><span>🧭 Cruces en Desarrollo o Aplazados</span><span>${activeList.length}</span></h4>`
        + (activeList.length ? activeList.map(ch => {
          const r = st.records[ch.id];
          const prog = r.activeObjective ? checkObjectiveProgress(ch.id) : { progressText: 'Aplazado: vuelve a buscarlo en su zona habitual.' };
          return `<div style="padding:6px 0;border-bottom:1px solid var(--bd)"><b>${escFn(ch.name)}</b> <span class="pill">${escFn(ch.categoryLabel)}</span> <span class="pill">${escFn(STATE_LABELS[r.state] || r.state)}</span>`
            + `<div style="font-size:11.5px;color:var(--mut);margin-top:2px">📍 ${escFn(ch.districtName)} (${ch.appearance.hours[0]}:00–${ch.appearance.hours[1]}:00) · ${escFn(prog.progressText)}</div></div>`;
        }).join('') : '<div style="color:var(--mut)">No tienes compromisos activos en Cruces de Cero. Explora los distritos o revisa Rumores.</div>')
        + `</div>`;
      // Solo permite marcar ruta a un punto de objetivo ya acordado (NUNCA a personajes desconocidos)
      activeList.slice(0, 4).forEach(ch => {
        const r = st.records[ch.id];
        const ao = r.activeObjective;
        if (ao && ao.deliveryPoint) {
          ops.push([`📍 Marcar entrega acordada: ${ao.deliveryPoint.label}`, () => {
            if (S.phone) S.phone.route = { x: ao.deliveryPoint.x, z: ao.deliveryPoint.z, label: ao.deliveryPoint.label };
            if (typeof toast === 'function') toast(`📍 Ruta marcada hacia ${ao.deliveryPoint.label}.`);
            return '';
          }]);
        }
      });
    } else if (curTab === 'conocidos') {
      sectionHtml = `<div class="card"><h4><span>👥 Personas Descubiertas</span><span>${knownList.length}/${stats.total}</span></h4>`
        + (knownList.length ? knownList.slice(0, 20).map(ch => {
          const r = st.records[ch.id];
          return `<div style="padding:6px 0;border-bottom:1px solid var(--bd)"><b>${escFn(ch.name)}</b> <span class="pill">${escFn(STATE_LABELS[r.state] || r.state)}</span> <span class="pill">${escFn(ch.categoryLabel)}</span>`
            + `<div style="font-size:11.5px;color:var(--mut)">${escFn(ch.identity.occupation)} · Zona habitual: <b>${escFn(ch.districtName)}</b> (${ch.appearance.hours[0]}:00–${ch.appearance.hours[1]}:00) · Confianza: ${r.trust}</div></div>`;
        }).join('') : '<div style="color:var(--mut)">Aún no has conocido a nadie en Cruces de Cero. Camina la isla, habla con vecinos y escucha noticias.</div>')
        + `</div>`;
    } else if (curTab === 'rumores') {
      sectionHtml = `<div class="card"><h4><span>🗣️ Rumores y Pistas Orgánicas</span><span>${st.rumors.length}</span></h4>`
        + `<div style="font-size:11.5px;color:var(--mut);margin-bottom:6px">Los encuentros no aparecen por GPS: descúbrelos explorando, conversando con vecinos, leyendo noticias o escuchando rumores.</div>`
        + (st.rumors.length ? st.rumors.slice(0, 12).map(rm =>
          `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>📍 ${escFn(rm.district)}</b> <span class="pill">${escFn(rm.source)}</span><div style="font-size:11.5px;color:var(--mut)">«${escFn(rm.text)}»</div></div>`
        ).join('') : '<div style="color:var(--mut)">Aún no has escuchado rumores. Conversa con vecinos o pregunta en la calle.</div>')
        + `</div>`;
      ops.push(['🗣️ Escuchar rumor reciente de la isla', () => {
        const rm = generateOrganicRumor('rumor');
        openCrucesDlg('rumores');
        return rm ? `🗣️ Rumor en ${rm.district}: «${rm.text}»` : 'Ya conoces todos los rumores disponibles.';
      }]);
    } else {
      sectionHtml = `<div class="card"><h4><span>📖 Memoria y Desenlaces</span><span>${historyList.length}</span></h4>`
        + (historyList.length ? historyList.slice(0, 15).map(ch => {
          const r = st.records[ch.id];
          const lastMem = r.memory.length ? r.memory[r.memory.length - 1] : 'Sin notas.';
          return `<div style="padding:5px 0;border-bottom:1px solid var(--bd)"><b>${escFn(ch.name)}</b> <span class="pill">${escFn(STATE_LABELS[r.state] || r.state)}</span><div style="font-size:11.5px;color:var(--mut)">${escFn(lastMem)}</div></div>`;
        }).join('') : '<div style="color:var(--mut)">Todavía no hay desenlaces registrados.</div>')
        + `</div>`;
    }

    if (typeof DOMINICAN_LIFE !== 'undefined' && typeof DOMINICAN_LIFE.collectBottleNear === 'function') {
      ops.push(['🍾 Recoger botella reciclable cercana (+$2)', () => {
        const r = DOMINICAN_LIFE.collectBottleNear(5);
        return r ? r.msg : 'No hay botellas vacías cerca ahora mismo.';
      }]);
    }
    ops.push(['← Volver al Diario', () => { if (typeof journalDlg === 'function') journalDlg('activas'); return ''; }]);

    const headerCard = `<div class="card"><h4><span>🧭 CRUCES DE CERO</span><span>${stats.discovered}/${stats.total} descubiertos</span></h4>`
      + `<div class="app-stat-row"><span>🧭 Activos <b>${stats.active}</b></span><span>✅ Resueltos <b>${stats.resolved}</b></span><span>🏁 Concluidos <b>${stats.concluded}</b></span></div>`
      + `<div style="font-size:11.5px;color:var(--mut);margin-top:5px">Encuentros narrativos dinámicos en los 12 distritos de Isla Cero. Cada persona tiene su horario, rutina, motivo y memoria.</div></div>`;

    if (typeof show === 'function') {
      show(
        { n: '🧭 CRUCES DE CERO · Isla Cero', phone: 1, o: () => ops },
        `Cruces de Cero: ${stats.discovered}/${stats.total} descubiertos · ${stats.active} activos · ${stats.resolved + stats.concluded} resueltos.`,
        headerCard + tabBar + sectionHtml
      );
    }
  }

  function recordCombatOutcome(foeName, playerWon, reason) {
    const st = ensure();
    const day = (typeof S !== 'undefined' && S && S.d) ? S.d : 1;
    const norm = s => String(s || '').trim().toLowerCase();
    const targetNorm = norm(foeName);
    const cat = _catalog();
    let matchedChar = null;
    if (targetNorm) {
      matchedChar = cat.find(c => norm(c.name) === targetNorm || norm(c.id) === targetNorm)
        || cat.find(c => norm(c.name).includes(targetNorm) || targetNorm.includes(norm(c.name)));
    }
    if (!matchedChar) {
      // Buscar si algún encuentro activo involucra un combate/confrontación
      const activeId = Object.keys(st.records || {}).find(id => st.records[id] && st.records[id].state === STATES.ACTIVE);
      if (activeId) matchedChar = _byId(activeId);
    }
    if (!matchedChar) {
      if (!st.combatLog) st.combatLog = [];
      st.combatLog.push({ day, foeName: foeName || 'desconocido', playerWon: !!playerWon, reason: reason || '' });
      if (st.combatLog.length > 40) st.combatLog.shift();
      return { ok: true, matched: false, foeName: foeName || '' };
    }
    const rec = getRecord(matchedChar.id);
    if (!rec.history) rec.history = [];
    const entry = {
      day,
      type: 'combat_outcome',
      foeName: foeName || matchedChar.name,
      playerWon: !!playerWon,
      reason: reason || (playerWon ? 'ko' : 'defeat')
    };
    rec.history.push(entry);
    if (rec.history.length > 20) rec.history.shift();
    rec.combatOutcome = entry;
    rec.lastInteractionDay = day;
    if (typeof rec.trust === 'number') {
      rec.trust = Math.max(-100, Math.min(100, rec.trust + (playerWon ? -6 : -2)));
    }
    if (rec.state === STATES.ACTIVE && playerWon) {
      rec.combatWon = true;
      if (rec.stage === STAGES.OBJECTIVE || rec.stage === STAGES.INTERACTION) {
        rec.stage = STAGES.RESOLUTION;
      }
    }
    return { ok: true, matched: true, charId: matchedChar.id, charName: matchedChar.name, state: rec.state, entry };
  }

  return {
    STATES: STATES,
    STATE_LABELS: STATE_LABELS,
    STAGES: STAGES,
    DISCOVERY_SOURCES: DISCOVERY_SOURCES,
    getCatalog: _catalog,
    getCharacter: _byId,
    ensure: ensure,
    migrateLegacyState: migrateLegacyState,
    getRecord: getRecord,
    getSummaryStats: getSummaryStats,
    isPointSafe: isPointSafe,
    findSafeSpawnPoint: findSafeSpawnPoint,
    evaluateSpawnConditions: evaluateSpawnConditions,
    discover: discover,
    generateOrganicRumor: generateOrganicRumor,
    talk: talk,
    investigate: investigate,
    negotiate: negotiate,
    ignore: ignore,
    postpone: postpone,
    reject: reject,
    abandon: abandon,
    accept: accept,
    helpPartially: helpPartially,
    tradeWithMerchant: tradeWithMerchant,
    checkObjectiveProgress: checkObjectiveProgress,
    completeObjective: completeObjective,
    recordCombatOutcome: recordCombatOutcome,
    buildEncounterOptions: buildEncounterOptions,
    syncWorldActors: syncWorldActors,
    tick: tick,
    openCrucesDlg: openCrucesDlg
  };
})();

if (typeof window !== 'undefined') {
  window.CERO_ENCOUNTER_DIRECTOR = CERO_ENCOUNTER_DIRECTOR;
  window.CRUCES_DE_CERO = CERO_ENCOUNTER_DIRECTOR;
}

// =============================================================================
// Vida Callejera Dominicana: Coros de Bebida, Botellas Tiradas, Alcoholismo
// y Escenas Icónicas RD en 3D (integrado con CERO_ENCOUNTER_DIRECTOR)
// =============================================================================
var DOMINICAN_LIFE = (function () {
  'use strict';

  // 8 Coros de bebida permanentes distribuidos por toda la isla
  const CORO_SPOTS = [
    { id: 'coro_esquina', name: 'Coro del Colmadón (Barrio Sur)', dist: 'barrio', x: -16, z: -15, drink: 'cerveza_gobernador' },
    { id: 'coro_drink', name: 'Coro La Esquina Caliente', dist: 'barrio', x: 24, z: 33, drink: 'ron_grabul' },
    { id: 'coro_malecon', name: 'Coro del Malecón (Costa Dorada)', dist: 'playa', x: 87, z: -66, drink: 'cerveza_gobernador' },
    { id: 'coro_puerto', name: 'Coro de Estibadores (Puerto)', dist: 'puerto', x: 54, z: 16, drink: 'ron_grabul' },
    { id: 'coro_centro', name: 'Coro de la Plaza (Centro)', dist: 'ciudad', x: -24, z: -60, drink: 'cerveza_gobernador' },
    { id: 'coro_ensanche', name: 'Coro El Ensanche Sur', dist: 'ensanche_sur', x: -14, z: 66, drink: 'ron_grabul' },
    { id: 'coro_lomas', name: 'Coro del Mirador (Lomas)', dist: 'lomas_oeste', x: -74, z: 14, drink: 'cerveza_gobernador' },
    { id: 'coro_bahia', name: 'Coro Bahía Esmeralda', dist: 'bahia_norte', x: 64, z: -156, drink: 'cerveza_gobernador' }
  ];

  const CORO_SHOUTS = [
    '¡Fría la Gobernador, vestida de novia! 🍺',
    '¡Pasa el Ron Grabul que hoy se bebe! 🥃',
    '¡Klk, siéntate a darte un trago con el coro!',
    '¡Dime to! ¡Sirve otra ronda que el Consorcio no nos amarga!',
    '¡Coñaso, esa Gobernador está a punto de nieve!',
    '¡Salud mi pana! ¡Un trago de Grabul pa\' los nervios!'
  ];

  // Escenas icónicas dominicanas vivas en 3D por toda la isla
  const RD_SCENES = [
    {
      id: 'palo_luz_1', kind: 'pole_climber', name: 'Técnico Enganchao en Palo de Luz', dist: 'barrio',
      x: -7.5, z: -13.5, yOff: 4.5, color: '#f97316',
      shouts: ['¡Klk abajo, no muevan la escalera!', '¡Ya casi engancho esta fase, coñaso!', '¡Si me da un corrientazo avisen a Doña Rosa!', '¡Bájale dos a los gritos que me desconcentran!']
    },
    {
      id: 'palo_luz_2', kind: 'pole_climber', name: 'Electricista del Palo de Luz (Sur)', dist: 'ensanche_sur',
      x: -7.5, z: 54, yOff: 4.5, color: '#eab308',
      shouts: ['¡Pásame el alicate, manín!', '¡Esta fase está viva, cuidado abajo!', '¡Con esto se acaba el apagón aquí!']
    },
    {
      id: 'chichigua_1', kind: 'kites', name: 'Carajitos Volando Chichigua', dist: 'barrio',
      x: -25, z: 18, yOff: 0, color: '#ec4899', kiteColor: '#f43f5e',
      shouts: ['¡Dale hilo que subió bien alto! 🪁', '¡Cuidado con los cables de luz, muchacho!', '¡Le voy a cortar el hilo con navajita!', '¡Mira qué alto va esa chichigua!']
    },
    {
      id: 'chichigua_2', kind: 'kites', name: 'Coro de Chichiguas en Lomas', dist: 'lomas_oeste',
      x: -66, z: 20, yOff: 0, color: '#38bdf8', kiteColor: '#facc15',
      shouts: ['¡Suelta cola que viene brisa fuerte! 🪁', '¡Esta chichigua vuela más alto que el techo!', '¡Klk, vamos a echar un pique de chichiguas!']
    },
    {
      id: 'platanera_1', kind: 'platanera', name: 'Guagua Platanera de Víveres', dist: 'barrio',
      x: 32, z: 1.65, yOff: 0, color: '#16a34a',
      ax: 'x', dir: 1, min: -42, max: 52, speed: 2.3, yaw: Math.PI / 2,
      shouts: ['¡PLÁTANO, YUCA, YAUTÍA, GUINEO MADURO, AGUACATE! 🍌', '¡A 3 por 100 los plátanos barahoneros, doña!', '¡Dime to, llévese su mangú fresco!', '¡Aguacate mantequilla, guineo y batata!']
    },
    {
      id: 'platanera_2', kind: 'platanera', name: 'Platanera del Valle Verde', dist: 'valle_verde',
      x: -89.65, z: -56, yOff: 0, color: '#65a30d',
      ax: 'z', dir: 1, min: -92, max: 42, speed: 2.2, yaw: 0,
      shouts: ['¡VÍVERES FRESCOS DEL CAMPO: PLÁTANO, ÑAME Y YUCA! 🍌', '¡Llévese su cepa de plátano verde, vecino!']
    },
    {
      id: 'concho_danao_1', kind: 'broken_concho', name: 'Carro Concho Dañao (Barrio Sur)', dist: 'barrio',
      x: 1.65, z: 42, yOff: 0, color: '#eab308',
      ax: 'z', dir: -1, min: -85, max: 55, speed: 0, repaired: false, yaw: Math.PI,
      shouts: ['¡Coñaso, se calentó el radiador otra vez!', '¡Échenme una mano a empujar este carro concho!', '¡El pasaje sigue igual aunque empujemos!', '¡Él no es loco pa\' dejarme botado aquí!']
    },
    {
      id: 'concho_danao_2', kind: 'broken_concho', name: 'Carro Concho Dañao (Centro)', dist: 'ciudad',
      x: -1.65, z: -58, yOff: 0, color: '#dc2626',
      ax: 'z', dir: 1, min: -95, max: 45, speed: 0, repaired: false, yaw: 0,
      shouts: ['¡Coñaso, se partió la correa del motor!', '¡Bájense a empujar que ya prende en segunda!', '¡Agua pal radiador, mi hermano!']
    },
    {
      id: 'pelea_betas_1', kind: 'beta_fight', name: 'Pelea de Betas de la Esquina', dist: 'barrio',
      x: -17, z: 25, yOff: 0, color: '#0284c7',
      shouts: ['¡Dale al beta azul, que ese no corre! 🐟', '¡Voy $15 al rojo cola de corona!', '¡Klk, mete tu apuesta ahí, sin bulto!', '¡Ese beta tiene casta de campeón!']
    },
    {
      id: 'pelea_betas_2', kind: 'beta_fight', name: 'Pelea de Betas del Muelle', dist: 'puerto',
      x: 62, z: 12, yOff: 0, color: '#ef4444',
      shouts: ['¡Suelta el beta negro que ese muerde! 🐟', '¡Apuesta limpia, $10 al ganador!']
    },
    {
      id: 'coro_playa_1', kind: 'beach_coro', name: 'Coro en la Playa (Costa Dorada)', dist: 'playa',
      x: 92, z: -76, yOff: 0, color: '#0ea5e9',
      shouts: ['¡Esto sí es vida: brisa, playa y Gobernador fría! 🏖️🍺', '¡Pasa el pescado frito con tostones!', '¡Dime to, métete al agua que está rica!', '¡Sube la bocina que estamos en playa!']
    },
    {
      id: 'coro_playa_2', kind: 'beach_coro', name: 'Coro Playero Bahía Norte', dist: 'bahia_norte',
      x: 78, z: -148, yOff: 0, color: '#14b8a6',
      shouts: ['¡Neverita llena de hielo y Gobernador! 🏖️', '¡Klk, pásate por el coro del malecón!']
    },
    {
      id: 'domino_capicua', kind: 'domino', name: 'Mesa de Dominó Capicúa', dist: 'barrio',
      x: 10, z: -31, yOff: 0, color: '#10b981',
      shouts: ['¡Falta uno! ¿Te sientas a jugar dominó?', '¡Pasa con el doble seis, manín!', '¡Te la tranqué, paga la ronda de Gobernador!']
    },
    {
      id: 'lavadero_esquina', kind: 'carwash', name: 'Lavadero Callejero de la Esquina', dist: 'ensanche_sur',
      x: 8, z: 58, yOff: 0, color: '#38bdf8',
      shouts: ['¡Lavadito con cera y brillo de gomas por $12, klk! 🧽', '¡Te dejo esa nave nítida, patrón!']
    }
  ];

  const DRUNK_PLAYER_SHOUTS = [
    '¡Klk, el piso se está moviendo solo, coñaso!',
    '¡Dame otra Gobernador bien fría!',
    '¡Ese Ron Grabul pega como un camión sin freno!',
    '¡Dime to! ¡Yo estoy bien, no estoy borracho na\'!'
  ];

  const DRUNK_NPC_REACTIONS = [
    '¡Compadre, suelta ese Ron Grabul que vas haciendo eses!',
    '¡Diablo, qué bajo a romo tienes encima, bebe agua!',
    '¡Klk contigo! Te pasaste de Gobernador hoy.',
    '¡Coñaso, tómate un café negro antes de caerte!'
  ];

  let _tickAccum = 0;
  let _coroShoutCd = 0;
  let _drunkCd = 0;
  let _npcVehicleReactCd = 0;

  const PLATANERA_NPC_REACTIONS = [
    '¡Ey platanero, párame ahí que quiero 5 plátanos verdes!',
    '¡A cómo están los aguacates hoy, compadre?!',
    '¡Diablo, ese megáfono de la platanera despierta al barrio entero!',
    '¡Guárdame una mano de guineos maduros, manín!'
  ];
  const CONCHO_BROKEN_NPC_REACTIONS = [
    '¡Coñaso, otra vez ese carro concho dañado tapando el carril!',
    '¡Échenle agua al radiador que se va a fundir!',
    '¡Ayuden a empujar ese concho, mi gente!',
    '¡Ese chofer nunca le cambia la correa a esa lata!'
  ];
  const CONCHO_FIXED_NPC_REACTIONS = [
    '¡Qué bien, ya prendió ese carro concho!',
    '¡Dale suave que se te vuelve a calentar, compadre!',
    '¡Esa sí es solidaridad de barrio, klk!'
  ];

  function _rdSceneNpcPos(sc) {
    if (sc.kind === 'platanera') {
      return sc.ax === 'x'
        ? { x: sc.x, z: sc.z + 1.85 }
        : { x: sc.x + 1.85, z: sc.z };
    }
    if (sc.kind === 'broken_concho') {
      return sc.ax === 'x'
        ? { x: sc.x + (sc.dir || 1) * 2.4, z: sc.z + 1.35 }
        : { x: sc.x + 1.55, z: sc.z + (sc.dir || 1) * 1.4 };
    }
    return { x: sc.x, z: sc.z };
  }

  function _rdVehicleDims(sc) {
    const isPlat = sc.kind === 'platanera';
    return { wd: isPlat ? 1.9 : 1.7, len: isPlat ? 4.5 : 3.8 };
  }

  function _rdVehicleHalfExtents(sc) {
    const d = _rdVehicleDims(sc);
    return sc.ax === 'x'
      ? { hw: d.len / 2, hd: d.wd / 2 }
      : { hw: d.wd / 2, hd: d.len / 2 };
  }

  function getTrafficObstacles() {
    const out = [];
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
      const d = _rdVehicleDims(sc);
      out.push({
        x: sc.x, z: sc.z,
        ax: sc.ax || 'z', dir: sc.dir || 1,
        wd: d.wd, len: d.len,
        v: sc.v || 0,
        t: sc.kind === 'platanera' ? 'truck' : 'car',
        rdSceneId: sc.id,
        st: (sc.v || 0) < 0.1 ? 'parked' : 'drive'
      });
    }
    return out;
  }

  function _rdVehicleBlockedGap(sc, nextX, nextZ) {
    const zx = sc.ax === 'z';
    const d = _rdVehicleDims(sc);
    const halfLen = d.len / 2, halfWd = d.wd / 2;
    let minGap = Infinity;
    let leaderV = Infinity;
    let overlaps = false;
    const checkOther = (ox, oz, ow, ol, ov, sameDir) => {
      if (!Number.isFinite(ox) || !Number.isFinite(oz)) return;
      const dx = ox - sc.x, dz = oz - sc.z;
      const along = (zx ? dz : dx) * (sc.dir || 1);
      const lat = Math.abs(zx ? dx : dz);
      if (along > 0 && lat < halfWd + ow / 2 + 0.55) {
        const gap = along - halfLen - ol / 2;
        if (gap < minGap) {
          minGap = gap;
          leaderV = sameDir ? (ov || 0) : 0;
        }
      }
      const ndx = Math.abs(ox - nextX), ndz = Math.abs(oz - nextZ);
      const nxLim = (zx ? halfWd + ow / 2 : halfLen + ol / 2) + 0.18;
      const nzLim = (zx ? halfLen + ol / 2 : halfWd + ow / 2) + 0.18;
      if (ndx < nxLim && ndz < nzLim) overlaps = true;
    };
    if (typeof TR !== 'undefined' && Array.isArray(TR)) {
      for (let i = 0; i < TR.length; i++) {
        const q = TR[i];
        if (!q || q.down || q.towed) continue;
        const qSame = q.ax === sc.ax;
        const qw = qSame ? (q.wd || 1.7) : (q.len || 3.8);
        const ql = qSame ? (q.len || 3.8) : (q.wd || 1.7);
        checkOther(q.x, q.z, qw, ql, q.v || 0, qSame && q.dir === sc.dir);
      }
    }
    if (typeof VH !== 'undefined' && Array.isArray(VH)) {
      for (let i = 0; i < VH.length; i++) {
        const q = VH[i];
        if (!q || q.down) continue;
        const isRidingThis = typeof riding !== 'undefined' && riding === q && typeof pl !== 'undefined' && pl;
        const qx = isRidingThis ? pl.x : q.x;
        const qz = isRidingThis ? pl.z : q.z;
        const qw = q.t === 'car' ? 1.8 : 1.0;
        const ql = q.t === 'car' ? 3.8 : 2.0;
        checkOther(qx, qz, qw, ql, isRidingThis && typeof vel === 'number' ? Math.max(0, vel) : 0, false);
      }
    }
    for (let i = 0; i < RD_SCENES.length; i++) {
      const o = RD_SCENES[i];
      if (!o || o.id === sc.id || (o.kind !== 'platanera' && o.kind !== 'broken_concho')) continue;
      const od = _rdVehicleDims(o);
      const sameAx = o.ax === sc.ax;
      checkOther(o.x, o.z, sameAx ? od.wd : od.len, sameAx ? od.len : od.wd, o.v || 0, sameAx && o.dir === sc.dir);
    }
    const pedLists = [];
    if (typeof pl !== 'undefined' && pl && !(typeof riding !== 'undefined' && riding) && !(typeof upFloor !== 'undefined' && upFloor)) pedLists.push([pl]);
    if (typeof NP !== 'undefined' && Array.isArray(NP)) pedLists.push(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) pedLists.push(AM);
    if (typeof PD !== 'undefined' && Array.isArray(PD)) pedLists.push(PD);
    for (let l = 0; l < pedLists.length; l++) {
      const arr = pedLists[l];
      for (let j = 0; j < arr.length; j++) {
        const p = arr[j];
        if (!p || p.gone || p.vis === 0 || p._rdSceneId === sc.id) continue;
        const px = p.px !== undefined ? p.px : p.x;
        const pz = p.pz !== undefined ? p.pz : p.z;
        if (!Number.isFinite(px) || !Number.isFinite(pz)) continue;
        const along = (zx ? pz - sc.z : px - sc.x) * (sc.dir || 1);
        const lat = Math.abs(zx ? px - sc.x : pz - sc.z);
        if (along > 0 && lat < halfWd + 0.65) {
          const gap = along - halfLen - 0.35;
          if (gap < minGap) { minGap = gap; leaderV = 0; }
        }
      }
    }
    const laneC = zx ? (Math.abs(sc.x) < 10 ? 0 : Math.round(sc.x / 4) * 4) : (Math.abs(sc.z) < 10 ? 0 : Math.round(sc.z / 4) * 4);
    const pos = zx ? sc.z : sc.x;
    const crossings = zx ? [-152, -76, 0, 84] : [-88, 0, 76];
    let signalGap = Infinity;
    for (let i = 0; i < crossings.length; i++) {
      const ic = crossings[i];
      const stopGap = (ic - pos) * (sc.dir || 1) - halfLen - 4.4;
      if (stopGap < -0.2 || stopGap > 14) continue;
      const ix = zx ? laneC : ic, iz = zx ? ic : laneC;
      const hasSignal = typeof ICS !== 'undefined' && Array.isArray(ICS) && ICS.some(q => q[0] === ix && q[1] === iz);
      const ph = hasSignal && typeof tlPhase === 'function' ? tlPhase(ix, iz, sc.ax) : 'off';
      const curV = sc.v || 0;
      const red = ph === 'r' || (ph === 'y' && stopGap > curV * curV / 18);
      const crossOccupied = typeof TR !== 'undefined' && Array.isArray(TR) && TR.some(q =>
        q && q.st !== 'parked' && q.ax !== sc.ax && Math.abs(q.x - ix) < 5.0 && Math.abs(q.z - iz) < 5.0);
      if (red || crossOccupied) {
        signalGap = Math.min(signalGap, Math.max(0, stopGap));
      }
    }
    return { minGap, leaderV, signalGap, overlaps };
  }

  function _pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  const _RD_SCENE_DEFAULTS = RD_SCENES.map(sc => ({
    id: sc.id,
    name: sc.name,
    x: sc.x,
    z: sc.z,
    yOff: sc.yOff || 0,
    dir: sc.dir,
    speed: sc.speed || 0,
    repaired: !!sc.repaired,
    yaw: sc.yaw,
    shouts: Array.isArray(sc.shouts) ? sc.shouts.slice() : []
  }));

  function _nowGameMin() {
    if (typeof S === 'undefined' || !S) return 0;
    return ((S.d || 1) - 1) * 1440 + Math.floor(S.t || 0);
  }

  function _sceneState(sc) {
    const root = ensure();
    if (!root.scenes || typeof root.scenes !== 'object') root.scenes = {};
    if (!root.claimedRewards || typeof root.claimedRewards !== 'object') root.claimedRewards = {};
    const day = (typeof S !== 'undefined' && S && S.d) || 1;
    const hour = ((typeof S !== 'undefined' && S && S.t) || 420) / 60;
    let st = root.scenes[sc.id];
    if (!st || typeof st !== 'object') {
      st = { day: 0 };
      root.scenes[sc.id] = st;
    }
    if (sc.kind === 'pole_climber') {
      if (st.day !== day) {
        st.day = day;
        st.phase = 'working';
        st.funds = 28;
        st.helped = false;
        st.warned = false;
        sc.yOff = 4.5;
      } else if (st.phase === 'evacuated') {
        sc.yOff = 0;
      }
    } else if (sc.kind === 'carwash') {
      if (st.day !== day) {
        st.day = day;
        st.water = 100;
        st.soap = 100;
        st.ownerCash = 95;
        st.washedToday = 0;
        st.lastSpawnMin = _nowGameMin();
        st.nextCarSeq = 1;
        st.queue = [];
        // Generar clientes iniciales según horario y tráfico
        if (hour >= 7 && hour < 19) {
          const initialCount = (hour >= 8 && hour <= 11) || (hour >= 14 && hour <= 17) ? 2 : 1;
          for (let i = 0; i < initialCount; i++) {
            const types = ['Sedán compacto', 'Yipeta urbana', 'Carro concho', 'Camioneta de carga'];
            st.queue.push({
              id: `wash_${sc.id}_d${day}_c${st.nextCarSeq++}`,
              vehicle: types[(day + i) % types.length],
              pay: 12 + ((day + i) % 3) * 2
            });
          }
        }
      } else if (hour >= 7 && hour < 19 && st.queue.length < 3) {
        const nowM = _nowGameMin();
        const interval = (hour >= 8 && hour <= 11) || (hour >= 14 && hour <= 17) ? 55 : 90;
        if (nowM - (st.lastSpawnMin || 0) >= interval) {
          const trafficFactor = (typeof TR !== 'undefined' && Array.isArray(TR) && TR.length > 0) ? 1 : 1;
          const addCount = Math.min(3 - st.queue.length, Math.floor((nowM - (st.lastSpawnMin || 0)) / interval) * trafficFactor);
          const types = ['Sedán compacto', 'Yipeta urbana', 'Carro concho', 'Camioneta de carga'];
          for (let i = 0; i < addCount; i++) {
            st.queue.push({
              id: `wash_${sc.id}_d${day}_c${st.nextCarSeq++}`,
              vehicle: types[(day + st.nextCarSeq) % types.length],
              pay: 12 + (st.nextCarSeq % 3) * 2
            });
          }
          st.lastSpawnMin = nowM;
        }
      }
    } else if (sc.kind === 'platanera') {
      if (st.day !== day) {
        st.day = day;
        st.cratesToUnload = 3;
        st.crateSeq = 1;
        st.stockMangu = 8;
        st.stockCoco = 8;
        st.driverCash = 70;
      }
    } else if (sc.kind === 'broken_concho') {
      if (st.day !== day && !st.repaired) {
        st.day = day;
        st.driverCash = 36;
      }
      if (st.repaired) {
        sc.repaired = true;
        if (!sc.speed) sc.speed = 6.2;
      }
    } else if (sc.kind === 'beta_fight') {
      if (st.day !== day) {
        st.day = day;
        st.pot = 80;
        st.matchesToday = 0;
        st.lastWatchMin = -999;
      }
    } else if (sc.kind === 'domino') {
      if (st.day !== day) {
        st.day = day;
        st.pot = 120;
        st.handsToday = 0;
      }
    } else if (sc.kind === 'kites') {
      if (st.day !== day) {
        st.day = day;
        st.giftedToday = false;
      }
      if (typeof st.lastActMin !== 'number') st.lastActMin = -999;
    } else if (sc.kind === 'beach_coro') {
      if (st.day !== day) {
        st.day = day;
        st.stockDrinks = 10;
        st.stockFish = 8;
      }
      if (typeof st.lastDanceMin !== 'number') st.lastDanceMin = -999;
    }
    return st;
  }

  function _claimRewardOnce(rewardId) {
    const root = ensure();
    if (!root.claimedRewards || typeof root.claimedRewards !== 'object') root.claimedRewards = {};
    if (root.claimedRewards[rewardId]) return false;
    root.claimedRewards[rewardId] = (typeof S !== 'undefined' && S && S.d) || 1;
    return true;
  }

  function resetSession() {
    for (let i = 0; i < _RD_SCENE_DEFAULTS.length; i++) {
      const def = _RD_SCENE_DEFAULTS[i];
      const sc = RD_SCENES[i];
      if (!sc || sc.id !== def.id) continue;
      sc.name = def.name;
      sc.x = def.x;
      sc.z = def.z;
      sc.yOff = def.yOff;
      sc.dir = def.dir;
      sc.speed = def.speed;
      sc.v = 0;
      sc.repaired = def.repaired;
      sc.yaw = def.yaw;
      sc.stopUntil = 0;
      sc.shouts = def.shouts.slice();
    }
    _tickAccum = 0;
    _coroShoutCd = 0;
    _drunkCd = 0;
    _npcVehicleReactCd = 0;
  }

  function ensure() {
    if (typeof S === 'undefined' || !S) {
      return { met: {}, bottles: [], collectedBottles: 0, coroDrinks: 0, scenes: {}, claimedRewards: {} };
    }
    if (!S.streetLife || typeof S.streetLife !== 'object') {
      S.streetLife = { met: {}, bottles: [], collectedBottles: 0, coroDrinks: 0, scenes: {}, claimedRewards: {} };
    }
    if (!S.streetLife.met) S.streetLife.met = {};
    if (!S.streetLife.scenes || typeof S.streetLife.scenes !== 'object') S.streetLife.scenes = {};
    if (!S.streetLife.claimedRewards || typeof S.streetLife.claimedRewards !== 'object') S.streetLife.claimedRewards = {};
    if (!Array.isArray(S.streetLife.bottles)) S.streetLife.bottles = [];
    if (!S.streetLife.bottles.length) _seedBottles(S.streetLife);
    if (typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined') CERO_ENCOUNTER_DIRECTOR.ensure();
    return S.streetLife;
  }

  function _seedBottles(st) {
    let seq = 1;
    for (let i = 0; i < CORO_SPOTS.length; i++) {
      const c = CORO_SPOTS[i];
      for (let k = 0; k < 4; k++) {
        const ang = (i * 1.3 + k * 1.57);
        const r = 1.4 + (k % 3) * 0.9;
        st.bottles.push({
          id: 'bot_' + (seq++),
          brand: (i + k) % 3 === 0 ? 'grabul' : 'gobernador',
          x: +(c.x + Math.cos(ang) * r).toFixed(2),
          z: +(c.z + Math.sin(ang) * r).toFixed(2),
          rot: +(ang % 6.28).toFixed(2),
          lying: k % 2 === 0
        });
      }
    }
  }

  function dropBottleAt(x, z, brand) {
    const st = ensure();
    if (st.bottles.length >= 60) st.bottles.shift();
    st.bottles.push({
      id: 'bot_' + Date.now() + '_' + Math.floor(Math.random() * 999),
      brand: brand === 'grabul' ? 'grabul' : 'gobernador',
      x: +(x + (Math.random() - 0.5) * 1.4).toFixed(2),
      z: +(z + (Math.random() - 0.5) * 1.4).toFixed(2),
      rot: +(Math.random() * 6.28).toFixed(2),
      lying: Math.random() < 0.7
    });
  }

  function getBottles() {
    return ensure().bottles;
  }

  function collectBottleNear(radius) {
    const st = ensure();
    if (typeof pl === 'undefined' || !pl) return null;
    const maxD = radius || 2.4;
    for (let i = 0; i < st.bottles.length; i++) {
      const b = st.bottles[i];
      if (Math.hypot(b.x - pl.x, b.z - pl.z) <= maxD) {
        st.bottles.splice(i, 1);
        st.collectedBottles = (st.collectedBottles || 0) + 1;
        if (typeof S !== 'undefined' && S) S.m = Math.round(((S.m || 0) + 2) * 100) / 100;
        if (typeof anm === 'function') anm(pl, 'use', 1.0);
        return {
          ok: true,
          bottle: b,
          msg: `🍾 Recogiste una botella vacía de ${b.brand === 'grabul' ? 'Ron Grabul' : 'Cerveza Gobernador'} (+$2 reciclaje).`
        };
      }
    }
    return null;
  }

  function applyAlcohol(drunkAdd, depAdd, energyAdd) {
    if (typeof S === 'undefined' || !S) return;
    if (!S.vices) S.vices = { drunk: 0, nic: 0, alc: 0, craving: 0 };
    S.vices.drunk = Math.min(100, (S.vices.drunk || 0) + (drunkAdd || 20));
    S.vices.alc = Math.min(100, (S.vices.alc || 0) + (depAdd || 8));
    if (energyAdd) S.e = Math.min(100, (S.e || 50) + energyAdd);
    if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(8, 12);
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'drink', 2.2);
  }

  function _coroMenu(coro) {
    return [
      ['🍺 Beber Cerveza Gobernador fría ($8)', () => {
        if ((S.m || 0) < 8) return 'No te alcanzan los $8 para la fría.';
        S.m -= 8;
        ensure().coroDrinks = (ensure().coroDrinks || 0) + 1;
        applyAlcohol(24, 9, 15);
        dropBottleAt(coro.x, coro.z, 'gobernador');
        return `🍺 Te diste una Cerveza Gobernador bien fría en ${coro.name}. «¡Vestida de novia!»`;
      }],
      ['🥃 Darte un trago de Ron Grabul ($10)', () => {
        if ((S.m || 0) < 10) return 'Necesitas $10 para el trago de Ron Grabul.';
        S.m -= 10;
        ensure().coroDrinks = (ensure().coroDrinks || 0) + 1;
        applyAlcohol(34, 13, 20);
        dropBottleAt(coro.x, coro.z, 'grabul');
        return `🥃 ¡Uf! Trago de Ron Grabul en ${coro.name}. Sube el ambiente y el alcohol.`;
      }],
      ['🍻 Brindar una ronda al coro ($24 · +Barrio)', () => {
        if ((S.m || 0) < 24) return 'Necesitas $24 para brindar la ronda.';
        S.m -= 24;
        if (typeof H === 'function') H('g', 5);
        applyAlcohol(18, 7, 12);
        dropBottleAt(coro.x, coro.z, 'gobernador');
        dropBottleAt(coro.x + 0.6, coro.z - 0.4, 'grabul');
        return '🍻 ¡El coro explota de alegría! «¡Este sí es un pana bacano, klk!» (+5 Barrio).';
      }],
      ['🍾 Recoger botella vacía cercana (+$2)', () => {
        const res = collectBottleNear(6);
        return res ? res.msg : 'No hay botellas vacías cerca ahora mismo.';
      }]
    ];
  }

  function _rdSceneMenu(sc) {
    const st = _sceneState(sc);
    const day = (typeof S !== 'undefined' && S && S.d) || 1;
    const hour = ((typeof S !== 'undefined' && S && S.t) || 420) / 60;
    if (sc.kind === 'pole_climber') {
      return [
        ['🔧 Pasarle cinta aislante / herramientas (+$18 · +Barrio)', () => {
          if (st.phase === 'evacuated') return '⚡ El electricista ya bajó del poste al escuchar del inspector. Vuelve mañana.';
          if (st.helped || st.phase === 'helped') return '⚡ «¡Ya terminamos de empalmar esta fase, manín! Si mañana se daña otra te aviso.»';
          if ((S.e || 0) < 10) return 'Estás demasiado cansado para sostener la escalera y pasar herramientas.';
          const rid = `pole_help_${sc.id}_d${day}`;
          const finishPole = () => {
            if (!_claimRewardOnce(rid)) return '⚡ Ya cobraste por ayudar con este poste hoy.';
            const hasTool = Array.isArray(S.inv) && (S.inv.includes('alicate') || S.inv.includes('destornillador') || S.inv.includes('cinta_aislante'));
            const basePay = hasTool ? 22 : 18;
            const pay = Math.min(st.funds || 0, basePay);
            if (pay <= 0) return '⚡ «Manín, ya no me queda efectivo para pagarte la mano hoy.»';
            st.funds = Math.max(0, (st.funds || 0) - pay);
            st.helped = true;
            st.phase = 'helped';
            S.e = Math.max(0, (S.e || 0) - 10);
            S.m = Math.round(((S.m || 0) + pay) * 100) / 100;
            if (typeof H === 'function') H('g', 3);
            if (typeof adv === 'function') adv(20, 'work');
            if (typeof save === 'function') save();
            return `⚡ «¡Gracias manín! ${hasTool ? 'Con tu herramienta propia quedó nítido' : 'Con esto no me da corrientazo'}. Toma $${pay} por la mano.» (+3 Barrio)`;
          };
          if (typeof ACTIVITIES !== 'undefined' && ACTIVITIES.run && typeof document !== 'undefined' && document.body) {
            return ACTIVITIES.run('electric', { title: '⚡ Empalme en el poste', energy: 0, minutes: 0, work: true, settle: win => win ? finishPole() : '⚡ No lograste cerrar la fase a tiempo. Intenta de nuevo.' });
          }
          return finishPole();
        }],
        ['🚨 Avisarle que viene el inspector del Consorcio (+$10)', () => {
          if (st.phase === 'evacuated' || st.warned) return '⚡ «¡Ya bajé del poste y guardé la escalera, manín! No hace falta avisar dos veces.»';
          if (st.phase === 'helped') return '⚡ «Tranquilo, ya terminé el empalme y voy bajando ahora mismo.»';
          const rid = `pole_warn_${sc.id}_d${day}`;
          if (!_claimRewardOnce(rid)) return '⚡ Ya le avisaste del inspector hoy.';
          const pay = Math.min(st.funds || 0, 10);
          if (pay <= 0) return '⚡ «¡Gracias por el pitazo, manín! Hoy ando pelao, pero te debo una.»';
          st.funds = Math.max(0, (st.funds || 0) - pay);
          st.warned = true;
          st.phase = 'evacuated';
          sc.yOff = 0;
          S.m = Math.round(((S.m || 0) + pay) * 100) / 100;
          if (typeof adv === 'function') adv(5);
          if (typeof save === 'function') save();
          return `⚡ «¡Diablo, gracias por el pitazo! Me bajo de una vez antes que llegue el inspector. Toma $${pay}.»`;
        }],
        ['🗣️ Vocearle desde abajo', () => st.phase === 'evacuated'
          ? '⚡ «Aquí abajo disimulando hasta que pase la camioneta del Consorcio...»'
          : st.phase === 'helped'
            ? '⚡ «¡Quedó firme la fase, manín! Nos vemos mañana.»'
            : '⚡ «¡Klk abajo! No muevan esa escalera que estoy agarrando la fase viva!»']
      ];
    }
    if (sc.kind === 'kites') {
      return [
        ['🪁 Volar la chichigua un rato (+20 ocio · +10 social · 20 min)', () => {
          const nowM = _nowGameMin();
          if (nowM - (st.lastActMin || -999) < 60) {
            return '🪁 Acabas de soltar el hilo y la brisa aflojó un poco. Espera al menos una hora para echar otro pique.';
          }
          if ((S.e || 0) < 6) return 'Estás muy cansado para correr con la chichigua.';
          const finishKite = () => {
            st.lastActMin = _nowGameMin();
            S.e = Math.max(0, (S.e || 0) - 6);
            if (typeof adv === 'function') adv(20);
            if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(10, 20);
            if (typeof save === 'function') save();
            return '🪁 ¡Agarras el hilo y la chichigua sube altísimo con la brisa del barrio! «¡Eso ta\' pasao!»';
          };
          if (typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
            return WORK_SHIFT.start({ title: '🪁 Volando chichigua', subtitle: 'Soltando hilo con la brisa del barrio', timed: true, durationSec: 4, gameMinutes: 0, anim: 'wave', maxRadius: 5, onComplete: finishKite });
          }
          return finishKite();
        }],
        ['💵 Regalarles $5 para hilo y pegamento (+4 Barrio)', () => {
          if (st.giftedToday) return '🪁 «¡Ya tenemos hilo y pegamento de sobra por hoy, compadre! Gracias.»';
          if ((S.m || 0) < 5) return 'No tienes $5.';
          S.m = Math.round(((S.m || 0) - 5) * 100) / 100;
          st.giftedToday = true;
          if (typeof H === 'function') H('g', 4);
          if (typeof save === 'function') save();
          return '🪁 «¡Gracias compadre! Ahora sí le ganamos a los de la otra esquina!» (+4 Barrio).';
        }]
      ];
    }
    if (sc.kind === 'platanera') {
      sc.stopUntil = (typeof tm === 'number' ? tm : 0) + 12;
      return [
        [`🍌 Comprar víveres / plátanos para mangú ($5 · quedan ${st.stockMangu})`, () => {
          if ((st.stockMangu || 0) <= 0) return '🍌 «Se me acabaron los plátanos barahoneros de esta ruta, manín. Mañana traigo más.»';
          if ((S.m || 0) < 5) return 'Necesitas $5.';
          if (typeof addItem === 'function') {
            const err = addItem('mangu');
            if (err) return err;
          } else if (Array.isArray(S.inv)) {
            S.inv.push('mangu');
          }
          S.m = Math.round(((S.m || 0) - 5) * 100) / 100;
          st.stockMangu--;
          st.driverCash = Math.round(((st.driverCash || 0) + 5) * 100) / 100;
          if (typeof save === 'function') save();
          return '🍌 Compraste plátanos barahoneros bien verdes y aguacate ($5). «¡A la orden, mi hermano!»';
        }],
        [`🥥 Comprar coco y yuca fresca ($5 · quedan ${st.stockCoco})`, () => {
          if ((st.stockCoco || 0) <= 0) return '🥥 «Ya vendí todos los cocos y la yuca hoy, vecino.»';
          if ((S.m || 0) < 5) return 'Necesitas $5.';
          if (typeof addItem === 'function') {
            const err = addItem('coco');
            if (err) return err;
          } else if (Array.isArray(S.inv)) {
            S.inv.push('coco');
          }
          S.m = Math.round(((S.m || 0) - 5) * 100) / 100;
          st.stockCoco--;
          st.driverCash = Math.round(((st.driverCash || 0) + 5) * 100) / 100;
          if (typeof save === 'function') save();
          return '🥥 Compraste víveres frescos de la platanera ($5).';
        }],
        [`💪 Ayudar a descargar racimos de plátanos (+$14 · quedan ${st.cratesToUnload})`, () => {
          if ((st.cratesToUnload || 0) <= 0) return '🍌 «Ya descargamos toda la mercancía de esta ruta, manín. Mañana vengo con carga fresca del campo.»';
          if ((st.driverCash || 0) < 14) return '🍌 «Manín, tengo que vender unos víveres primero antes de poder pagarte la descarga.»';
          if ((S.e || 0) < 12) return 'Estás muy cansado.';
          const finishUnload = () => {
            const rid = `plat_${sc.id}_d${day}_c${st.crateSeq || 1}`;
            if (!_claimRewardOnce(rid)) return '🍌 Ese racimo ya fue descargado y pagado.';
            st.crateSeq = (st.crateSeq || 1) + 1;
            st.cratesToUnload--;
            st.driverCash = Math.max(0, Math.round(((st.driverCash || 0) - 14) * 100) / 100);
            S.e = Math.max(0, (S.e || 0) - 12);
            S.m = Math.round(((S.m || 0) + 14) * 100) / 100;
            if (typeof H === 'function') H('g', 2);
            if (typeof adv === 'function') adv(20, 'work');
            if (typeof save === 'function') save();
            return `🍌 Descargaste un racimo pesado con el platanero (+$14 · +2 Barrio). Quedan ${st.cratesToUnload} racimos en la cama.`;
          };
          if (typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
            return WORK_SHIFT.start({ title: '🍌 Descargando racimos', subtitle: 'Bajando víveres de la camioneta platanera', timed: true, durationSec: 4, gameMinutes: 0, anim: 'work', maxRadius: 4, onComplete: finishUnload });
          }
          return finishUnload();
        }]
      ];
    }
    if (sc.kind === 'broken_concho') {
      if (sc.repaired || st.repaired) {
        return [
          ['👋 Saludar al chofer del carro concho en marcha', () => '🚗 «¡Klk mi pana! Gracias a ti el concho está rodando nítido otra vez!»']
        ];
      }
      return [
        ['🚗 Ayudar a empujar el carro concho (+$12 · +3 Barrio)', () => {
          if (sc.repaired || st.repaired) return '🚗 Este carro concho ya arrancó y está en ruta.';
          if ((S.e || 0) < 10) return 'Estás demasiado cansado para empujar.';
          const finishPush = () => {
            const rid = `concho_fix_${sc.id}_d${day}`;
            if (!_claimRewardOnce(rid)) return '🚗 Ya cobraste por ayudar con este carro concho hoy.';
            const pay = Math.min(st.driverCash || 12, 12);
            st.driverCash = Math.max(0, (st.driverCash || 12) - pay);
            S.e = Math.max(0, (S.e || 0) - 10);
            S.m = Math.round(((S.m || 0) + pay) * 100) / 100;
            if (typeof H === 'function') H('g', 3);
            st.repaired = true;
            sc.repaired = true;
            sc.speed = 6.2;
            sc.name = '🚗 Carro Concho en Ruta';
            sc.shouts = ['¡Gracias mi pana, ya arrancó el concho! 🚗', '¡Suban que vamos pa\'l centro!', '¡Ahora sí está rodando nítido!'];
            if (typeof adv === 'function') adv(15, 'work');
            if (typeof save === 'function') save();
            return `🚗 ¡A la cuenta de tres... PRENDIÓ! El carro concho arranca a circular por la avenida. «¡Gracias mi pana, toma $${pay} pa' una fría!»`;
          };
          if (typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
            return WORK_SHIFT.start({ title: '🚗 Empujando carro concho', subtitle: 'Cogiendo impulso para encenderlo en segunda', timed: true, durationSec: 4, gameMinutes: 0, anim: 'work', maxRadius: 4, onComplete: finishPush });
          }
          return finishPush();
        }],
        ['🔧 Revisar el radiador y la correa (+$24 · +4 Barrio)', () => {
          if (sc.repaired || st.repaired) return '🚗 Este carro concho ya fue reparado y está en ruta.';
          if ((S.e || 0) < 12) return 'Necesitas energía.';
          const finishRepair = () => {
            const rid = `concho_fix_${sc.id}_d${day}`;
            if (!_claimRewardOnce(rid)) return '🚗 Ya cobraste por reparar este carro concho hoy.';
            const pay = Math.min(st.driverCash || 24, 24);
            st.driverCash = Math.max(0, (st.driverCash || 24) - pay);
            S.e = Math.max(0, (S.e || 0) - 12);
            S.m = Math.round(((S.m || 0) + pay) * 100) / 100;
            if (typeof H === 'function') H('g', 4);
            st.repaired = true;
            sc.repaired = true;
            sc.speed = 6.5;
            sc.name = '🚗 Carro Concho en Ruta';
            sc.shouts = ['¡Quedó como nuevo el radiador, klk! 🚗', '¡Concho en ruta, pasa pa\' atrás!'];
            if (typeof adv === 'function') adv(20, 'work');
            if (typeof save === 'function') save();
            return `🔧 Ajustaste la correa y le echaste agua al radiador. El carro concho prende y sale circulando. «¡Tú sí sabes de mecánica, manín! +$${pay}.»`;
          };
          if (typeof ACTIVITIES !== 'undefined' && ACTIVITIES.run && typeof document !== 'undefined' && document.body) {
            return ACTIVITIES.run('mechanic', { title: '🔧 Reparar carro concho', energy: 0, minutes: 0, work: true, settle: win => win ? finishRepair() : '🔧 No lograste arreglar la falla del concho.' });
          }
          return finishRepair();
        }]
      ];
    }
    if (sc.kind === 'beta_fight') {
      const betBeta = side => () => {
        if ((st.matchesToday || 0) >= 6) return '🐟 Ya terminaron las peleas de betas de hoy en esta esquina; los peces necesitan descansar.';
        if ((st.pot || 0) < 10) return '🐟 El coro se quedó sin fondos en la banca hoy. Vuelve mañana.';
        if ((S.m || 0) < 10) return 'Necesitas $10 para apostar en la pelea de betas.';
        st.matchesToday = (st.matchesToday || 0) + 1;
        if (typeof adv === 'function') adv(15);
        if (Math.random() < 0.47) {
          st.pot = Math.max(0, (st.pot || 0) - 10);
          S.m = Math.round(((S.m || 0) + 10) * 100) / 100;
          if (typeof save === 'function') save();
          return `🐟 ¡GANÓ EL BETA ${side}! El coro se alborota y cobras +$10. «¡Coñaso, qué pez tan guapo!»`;
        }
        st.pot = (st.pot || 0) + 10;
        S.m = Math.max(0, Math.round(((S.m || 0) - 10) * 100) / 100);
        if (typeof save === 'function') save();
        return `🐟 ¡El beta ${side} corrió y perdió! Sueltas $10. «¡Te la aplicaron, manín!»`;
      };
      return [
        [`🐟 Apostar $10 al Beta Azul (${6 - (st.matchesToday || 0)} peleas hoy)`, betBeta('AZUL')],
        [`🐟 Apostar $10 al Beta Rojo Cola de Corona (${6 - (st.matchesToday || 0)} peleas hoy)`, betBeta('ROJO')],
        ['👀 Mirar la pelea sin apostar (+12 ocio · 15 min)', () => {
          const nowM = _nowGameMin();
          if (nowM - (st.lastWatchMin || -999) < 60) return '🐟 Ya estuviste mirando el coro hace un rato; date una vuelta primero.';
          st.lastWatchMin = nowM;
          if (typeof adv === 'function') adv(15);
          if (typeof PLAYER_LIFE !== 'undefined' && PLAYER_LIFE.gain) PLAYER_LIFE.gain(6, 12);
          return '🐟 Disfrutas el coro de la esquina mientras los betas abren las branquias (+12 ocio).';
        }]
      ];
    }
    if (sc.kind === 'beach_coro') {
      return [
        [`🍺 Sacar Gobernador fría de la neverita ($8 · quedan ${st.stockDrinks})`, () => {
          if ((st.stockDrinks || 0) <= 0) return '🍺 La neverita se quedó sin frías por hoy.';
          if ((S.m || 0) < 8) return 'Necesitas $8.';
          S.m = Math.round(((S.m || 0) - 8) * 100) / 100;
          st.stockDrinks--;
          applyAlcohol(22, 8, 16);
          dropBottleAt(sc.x, sc.z, 'gobernador');
          if (typeof save === 'function') save();
          return '🏖️🍺 ¡Gobernador helada frente al Mar Caribe! «¡Esto sí es vida, klk!»';
        }],
        [`🐟 Comer pescado frito con tostones ($10 · quedan ${st.stockFish})`, () => {
          if ((st.stockFish || 0) <= 0) return '🐟 Ya se acabó el pescado frito de la freidora hoy.';
          if ((S.m || 0) < 10) return 'Necesitas $10.';
          S.m = Math.round(((S.m || 0) - 10) * 100) / 100;
          st.stockFish--;
          S.h = Math.min(100, (S.h || 50) + 45);
          S.e = Math.min(100, (S.e || 50) + 15);
          if (typeof adv === 'function') adv(15);
          if (typeof save === 'function') save();
          return '🐟 Pescado frito crujiente con tostones y limón en la arena (+45 hambre).';
        }],
        ['💃 Bailar con el coro en la playa (+20 ocio · +14 social · 20 min)', () => {
          const nowM = _nowGameMin();
          if (nowM - (st.lastDanceMin || -999) < 60) {
            return '🎶 Acabas de bailar en la arena y te falta el aire. Toma un respiro y vuelve en una hora.';
          }
          if ((S.e || 0) < 8) return 'Estás muy cansado para bailar en la arena.';
          return ACTIVITIES.run('dance',{energy:8,minutes:20,enter(){st.lastDanceMin=nowM},
            settle(win){if(win)PLAYER_LIFE.gain(14,20)}});
        }],
        ['🎣 Pescar y vender al puesto',()=>ACTIVITIES.fish(st)]
      ];
    }
    if (sc.kind === 'domino') {
      return [
        [`🁣 Jugar mano de dominó ($15 · ${5 - (st.handsToday || 0)} manos hoy)`, () => {
          if ((st.handsToday || 0) >= 5) return '🁣 Ya se jugaron todas las manos en esta mesa por hoy. El coro recogió las fichas.';
          if ((st.pot || 0) < 15) return '🁣 Nadie en la mesa tiene efectivo para cubrir otra apuesta hoy.';
          if ((S.m || 0) < 15) return 'Necesitas $15 para la mano.';
          if ((S.e || 0) < 5) return 'Estás demasiado cansado para concentrarte en el dominó.';
          return DOMINO.open(15,{table:st,target:1,x:sc.x,z:sc.z});
        }],
        ['🁣 Amistosa a 200',()=>DOMINO.open(0,{x:sc.x,z:sc.z})]
      ];
    }
    // Lavadero callejero con horario real, agua, jabón, clientes finitos según tráfico y propinas
    const qLen = (st.queue && st.queue.length) || 0;
    return [
      [`🧽 Ayudar en el lavadero callejero (${qLen ? `${qLen} vehículo${qLen > 1 ? 's' : ''} en turno` : 'sin clientes'})`, () => {
        if (hour < 7 || hour >= 19) return '🧽 «El lavadero está cerrado ahora mismo, manín. Abrimos de 7:00 a 19:00.»';
        const waterCut = !!(typeof S !== 'undefined' && S && S.grid && S.grid.watCut);
        if (waterCut || (st.water || 0) < 15) return '💧 «No hay agua suficiente en el tanque para lavar carros ahora mismo.»';
        if ((st.soap || 0) < 12) return '🧼 «Se nos acabó el jabón y la cera hoy, manín. Mañana reponemos insumos.»';
        if (!st.queue || !st.queue.length) return '🧽 «Manín, vuelve más tarde, que ahora mismo esto está muerto — no hay vehículos esperando lavado.»';
        if ((S.e || 0) < 12) return 'Estás demasiado cansado para lavar un vehículo.';
        const car = st.queue[0];
        return ACTIVITIES.wash(st,car,_claimRewardOnce);
      }]
    ];
  }

  function getRdScenes() {
    return RD_SCENES;
  }

  function syncWorldActors() {
    if (typeof PD === 'undefined' || !Array.isArray(PD)) return;
    ensure();
    // Los compañeros de mesa comparten los controles de su anfitrión.
    for (const [x,z,scene] of [[-5.1,-16,null],[10,-31,RD_SCENES.find(s=>s.kind==='domino')]]) {
      for(const seat of [1,2,3]){
        if(scene&&seat===1)continue;
        if(PD.some(p=>p&&!p.gone&&p._dominoSeat===seat&&Math.abs(p.x-x)<2))continue;
        PD.push({x:x+([0,-.84,0,.84][seat]),z:z-(seat===2?.84:0),_dominoSeat:seat,
          n:['','Rafa','Mery','Bolo'][seat],k:151+seat,c:['','#10b981','#e87951','#4f77c9'][seat],
          vis:1,mv:0,fx:seat===3?-1:1,sp:0,o:()=>scene?_rdSceneMenu(scene):ST.find(t=>t._domino)?.o()||[]});
      }
    }
    // 0. Mantener los NPCs de escenas icónicas RD
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (PD.some(p => p && !p.gone && p._rdSceneId === sc.id)) continue;
      const pos = _rdSceneNpcPos(sc);
      PD.push({
        x: pos.x, z: pos.z, yOff: sc.yOff || 0,
        k: 150 + i, c: sc.color,
        mv: 0, fx: i % 2 ? 1 : -1, sp: 0,
        vis: sc.kind === 'broken_concho' && sc.repaired ? 0 : 1,
        n: sc.name,
        ...(sc.kind==='domino'?{_dominoSeat:1,x:sc.x-.84}:{}),
        _rdSceneId: sc.id,
        _rdSceneKind: sc.kind,
        o: () => _rdSceneMenu(sc)
      });
    }
    // 1. Mantener al menos 1 representante físico por cada coro de bebida
    for (let i = 0; i < CORO_SPOTS.length; i++) {
      const coro = CORO_SPOTS[i];
      if (PD.some(p => p && !p.gone && p._coroId === coro.id)) continue;
      PD.push({
        x: coro.x, z: coro.z, k: 180 + i, c: i % 2 ? '#16a34a' : '#b45309',
        mv: 0, fx: i % 2 ? 1 : -1, sp: 0,
        n: `🍺 ${coro.name}`,
        _coroId: coro.id,
        o: () => _coroMenu(coro)
      });
    }
    // 2. Sincronizar encuentros narrativos de CRUCES DE CERO
    if (typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined') {
      CERO_ENCOUNTER_DIRECTOR.syncWorldActors();
    }
  }

  function tick(dt) {
    if (!dt || dt <= 0) return;
    const stepDt = Math.min(dt, 0.12);
    const nowT = typeof tm === 'number' ? tm : 0;
    for (let i = 0; i < RD_SCENES.length; i++) {
      const sc = RD_SCENES[i];
      if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
      const talkingToThis = typeof cur !== 'undefined' && cur && (cur._rdSceneId === sc.id || cur.n === sc.name);
      const stoppedForService = sc.kind === 'platanera' && (talkingToThis || (Number(sc.stopUntil) || 0) > nowT);
      const wantsDrive = !!(sc.ax && sc.speed && sc.speed > 0 && !stoppedForService);
      const curV = Number(sc.v) || 0;
      const probeStep = Math.max(curV, wantsDrive ? sc.speed : 0) * stepDt * (sc.dir || 1);
      const probeX = sc.ax === 'x' ? sc.x + probeStep : sc.x;
      const probeZ = sc.ax === 'z' ? sc.z + probeStep : sc.z;
      const nav = _rdVehicleBlockedGap(sc, probeX, probeZ);
      let targetV = wantsDrive ? sc.speed : 0;
      if (targetV > 0) {
        const safeGap = 2.2 + curV * 0.85;
        if (nav.minGap < 1.6 || nav.overlaps) targetV = 0;
        else if (nav.minGap < safeGap + 4) {
          const follow = Math.max(0, (Number.isFinite(nav.leaderV) ? nav.leaderV : 0) + (nav.minGap - safeGap) * 0.9);
          targetV = Math.min(targetV, follow);
        }
        if (nav.signalGap < 14) {
          targetV = Math.min(targetV, nav.signalGap < 0.6 ? 0 : Math.sqrt(12 * Math.max(0, nav.signalGap - 0.35)));
        }
      }
      const nextV = Math.max(0, curV + Math.max(-10 * stepDt, Math.min(3.2 * stepDt, targetV - curV)));
      const clampedV = Math.min(nextV, Math.max(0, (Math.min(nav.minGap - 1.2, nav.signalGap - 0.25)) / Math.max(stepDt, 0.001)));
      sc.v = nav.overlaps ? 0 : clampedV;
      if (sc.v > 0.02) {
        const move = sc.v * stepDt * (sc.dir || 1);
        const nx = sc.ax === 'x' ? sc.x + move : sc.x;
        const nz = sc.ax === 'z' ? sc.z + move : sc.z;
        const postCheck = _rdVehicleBlockedGap(sc, nx, nz);
        if (!postCheck.overlaps) {
          sc.x = nx;
          sc.z = nz;
        } else {
          sc.v = 0;
        }
        if (sc.ax === 'x') {
          if (sc.dir > 0 && sc.x >= sc.max) { sc.dir = -1; sc.z = -1.65; sc.v = 0; }
          else if (sc.dir < 0 && sc.x <= sc.min) { sc.dir = 1; sc.z = 1.65; sc.v = 0; }
          sc.yaw = sc.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          if (sc.dir > 0 && sc.z >= sc.max) {
            sc.dir = -1;
            if (Math.abs(sc.x + 1.65) < 0.5) sc.x = 1.65;
            else if (Math.abs(sc.x + 89.65) < 0.5) sc.x = -86.35;
            sc.v = 0;
          } else if (sc.dir < 0 && sc.z <= sc.min) {
            sc.dir = 1;
            if (Math.abs(sc.x - 1.65) < 0.5) sc.x = -1.65;
            else if (Math.abs(sc.x + 86.35) < 0.5) sc.x = -89.65;
            sc.v = 0;
          }
          sc.yaw = sc.dir > 0 ? 0 : Math.PI;
        }
      }
      const inCab = wantsDrive || sc.v > 0.05 || (sc.kind === 'broken_concho' && sc.repaired);
      if (typeof PD !== 'undefined' && Array.isArray(PD)) {
        const npc = PD.find(p => p && !p.gone && p._rdSceneId === sc.id);
        if (npc) {
          const pos = _rdSceneNpcPos(sc);
          npc.x = pos.x;
          npc.z = pos.z;
          npc.n = sc.name;
          npc.vis = inCab ? 0 : 1;
        }
      }
      const ext = _rdVehicleHalfExtents(sc);
      const pad = 0.55;
      const lists = [];
      if (typeof NP !== 'undefined' && Array.isArray(NP)) lists.push(NP);
      if (typeof AM !== 'undefined' && Array.isArray(AM)) lists.push(AM);
      if (typeof PD !== 'undefined' && Array.isArray(PD)) lists.push(PD);
      for (let l = 0; l < lists.length; l++) {
        const arr = lists[l];
        for (let j = 0; j < arr.length; j++) {
          const o = arr[j];
          if (!o || o.gone || o.vis === 0 || o._rdSceneId === sc.id) continue;
          const ox = o.px !== undefined ? o.px : o.x;
          const oz = o.pz !== undefined ? o.pz : o.z;
          if (!Number.isFinite(ox) || !Number.isFinite(oz)) continue;
          const dx = ox - sc.x, dz = oz - sc.z;
          const limX = ext.hw + pad, limZ = ext.hd + pad;
          if (Math.abs(dx) < limX && Math.abs(dz) < limZ) {
            if (limX - Math.abs(dx) < limZ - Math.abs(dz)) {
              const nx = sc.x + (dx >= 0 ? limX : -limX);
              if (o.px !== undefined) o.px = nx; else o.x = nx;
            } else {
              const nz = sc.z + (dz >= 0 ? limZ : -limZ);
              if (o.pz !== undefined) o.pz = nz; else o.z = nz;
            }
          }
        }
      }
    }
    _npcVehicleReactCd = Math.max(0, _npcVehicleReactCd - dt);
    if (_npcVehicleReactCd <= 0 && typeof shout === 'function') {
      _npcVehicleReactCd = 6.5 + Math.random() * 5;
      const pool = [];
      if (typeof NP !== 'undefined' && Array.isArray(NP)) pool.push(...NP);
      if (typeof AM !== 'undefined' && Array.isArray(AM)) pool.push(...AM);
      if (typeof PD !== 'undefined' && Array.isArray(PD)) pool.push(...PD);
      let reacted = false;
      for (let i = 0; i < RD_SCENES.length && !reacted; i++) {
        const sc = RD_SCENES[i];
        if (sc.kind !== 'platanera' && sc.kind !== 'broken_concho') continue;
        const st = sc.kind === 'platanera' ? _sceneState(sc) : null;
        for (let j = 0; j < pool.length; j++) {
          const n = pool[j];
          if (!n || n.gone || n.vis === 0 || n.t === 'dog' || n._rdSceneId === sc.id) continue;
          // Validar ubicación exterior y actividad del NPC (nunca desde un baño ni dentro de un edificio)
          const npcFloor = String(n.floorId || n.interiorId || 'exterior').toLowerCase();
          if (npcFloor !== 'exterior' || /bano|baño|restroom|toilet|ducha/.test(npcFloor)) continue;
          const act = String(n.sAct || (n.L && n.L.gl && n.L.gl.act) || '').toLowerCase();
          if (act === 'toilet' || act === 'shower' || act === 'sleep' || act === 'dormir' || act === 'med') continue;
          if (typeof DIALOGUE_WORLD !== 'undefined' && typeof DIALOGUE_WORLD.isNpcInBathroom === 'function' && DIALOGUE_WORLD.isNpcInBathroom(n)) continue;
          const nx = n.px !== undefined ? n.px : n.x;
          const nz = n.pz !== undefined ? n.pz : n.z;
          if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;
          if (typeof bldAt === 'function' && bldAt(nx, nz, 0.2)) continue;
          const dist = Math.hypot(nx - sc.x, nz - sc.z);
          if (dist >= 14) continue;
          if (sc.kind === 'platanera') {
            const hasMoney = !!(n.L && typeof n.L.m === 'number' && n.L.m >= 5);
            const wantsFood = !!(n.L && (typeof n.L.h !== 'number' || n.L.h < 82));
            const hasStock = !!(st && (st.stockMangu || 0) > 0);
            if (hasMoney && wantsFood && hasStock && dist <= 8.5) {
              // Compra real: se acerca/orienta, paga $5, descuenta inventario y satisface necesidad
              n.fx = sc.x >= nx ? 1 : -1;
              n.L.m = Math.max(0, Math.round((n.L.m - 5) * 100) / 100);
              n.L.h = Math.min(100, (n.L.h || 60) + 18);
              st.stockMangu = Math.max(0, (st.stockMangu || 0) - 1);
              if (typeof anm === 'function') { try { anm(n, 'give', 1.6); } catch (_) {} }
              shout(n, PLATANERA_NPC_REACTIONS[0], 3.4);
              reacted = true;
              break;
            }
            // Sin dinero/necesidad/stock: solo reacción ambiental al megáfono (no pide 5 plátanos falsos)
            n.fx = sc.x >= nx ? 1 : -1;
            shout(n, PLATANERA_NPC_REACTIONS[2], 3.4);
            reacted = true;
            break;
          } else {
            const lines = sc.repaired ? CONCHO_FIXED_NPC_REACTIONS : CONCHO_BROKEN_NPC_REACTIONS;
            n.fx = sc.x >= nx ? 1 : -1;
            shout(n, _pick(lines), 3.4);
            reacted = true;
            break;
          }
        }
      }
    }
    if (typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined') {
      CERO_ENCOUNTER_DIRECTOR.tick(dt);
    }
    _tickAccum += dt;
    if (_tickAccum >= 4) {
      _tickAccum = 0;
      syncWorldActors();
    }
    _coroShoutCd = Math.max(0, _coroShoutCd - dt);
    if (_coroShoutCd <= 0 && typeof PD !== 'undefined' && typeof pl !== 'undefined' && pl) {
      _coroShoutCd = 8 + Math.random() * 7;
      for (let i = 0; i < PD.length; i++) {
        const p = PD[i];
        if (!p || p.gone) continue;
        if (p._rdSceneId && Math.hypot(p.x - pl.x, p.z - pl.z) < 26) {
          const sc = RD_SCENES.find(x => x.id === p._rdSceneId);
          if (sc) {
            if (typeof anm === 'function') {
              const animName = sc.kind === 'pole_climber' || sc.kind === 'broken_concho' ? 'wrench'
                : sc.kind === 'beach_coro' ? 'dance' : sc.kind === 'domino' ? 'slam' : 'cheer';
              anm(p, animName, 3.0);
            }
            if (typeof shout === 'function') shout(p, _pick(sc.shouts), 3.6);
            break;
          }
        }
        if (p._coroId && Math.hypot(p.x - pl.x, p.z - pl.z) < 22) {
          if (typeof anm === 'function') anm(p, Math.random() < 0.65 ? 'drink' : 'cheer', 2.8);
          if (typeof shout === 'function') shout(p, _pick(CORO_SHOUTS), 3.4);
          break;
        }
      }
    }
    _drunkCd = Math.max(0, _drunkCd - dt);
    if (_drunkCd <= 0 && typeof S !== 'undefined' && S && S.vices && (S.vices.drunk || 0) >= 55 && typeof pl !== 'undefined') {
      _drunkCd = 16 + Math.random() * 14;
      if (typeof shout === 'function') shout(pl, _pick(DRUNK_PLAYER_SHOUTS), 3.0);
      if (typeof wit === 'function') wit(DRUNK_NPC_REACTIONS, 'jugador_borracho');
    }
  }

  function openCrucesDlg(tab) {
    if (typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined') {
      CERO_ENCOUNTER_DIRECTOR.openCrucesDlg(tab);
    }
  }

  return {
    get ENCOUNTERS() {
      return typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined' ? CERO_ENCOUNTER_DIRECTOR.getCatalog() : [];
    },
    CORO_SPOTS: CORO_SPOTS,
    RD_SCENES: RD_SCENES,
    ensure: ensure,
    getBottles: getBottles,
    getRdScenes: getRdScenes,
    getTrafficObstacles: getTrafficObstacles,
    dropBottleAt: dropBottleAt,
    collectBottleNear: collectBottleNear,
    applyAlcohol: applyAlcohol,
    syncWorldActors: syncWorldActors,
    tick: tick,
    resetSession: resetSession,
    openCrucesDlg: openCrucesDlg
  };
})();
