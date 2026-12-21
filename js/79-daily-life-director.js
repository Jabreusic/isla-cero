/* ============================================================================
 * 79-daily-life-director.js — DAILY_LIFE_DIRECTOR (Director de Situaciones Cotidianas)
 * República de Cero · Isla Cero
 *
 * Convierte actividades reales del jugador y los NPC en pequeñas historias
 * emergentes con ciclo completo:
 *   DETONANTE → PERCEPCIÓN → INICIO → REACCIONES → DESARROLLO → DESENLACE → MEMORIA
 *
 * Principios:
 * - Orientado a eventos + escaneo espacial ligero (nunca recorre todos los NPC por frame)
 * - Percepción no omnisciente (distancia, piso/interior, máscara, canal sensorial)
 * - Personalidad, relación, necesidades, rutina y contexto definen cada reacción
 * - Desenlaces dinámicos dependientes de recursos, actores y decisiones reales
 * - Reutiliza S, pl, NP, AM, NPC_MIND, PLAYER_LIFE, LIFE, WORLD_NEXUS, ANIMALIA,
 *   BIZ_ECO, HOME, INFRA, NARRATIVE_DIRECTOR, VEH_WORLD, anm, shout, goal
 * - Situaciones independientes entre NPC (completas cerca, simplificadas lejos)
 * - Persistencia serializable en S.dailyLife y protección contra bucles infinitos
 * ============================================================================ */
(function (global) {
  'use strict';

  const STAGES = [
    'DETONANTE', 'PERCEPCION', 'INICIO', 'REACCIONES',
    'DESARROLLO', 'DESENLACE', 'MEMORIA'
  ];

  const MAX_ACTIVE_NEAR = 3;
  const MAX_ACTIVE_FAR = 4;
  const MAX_ACTIVE_TOTAL = 7;
  const MAX_CASCADE_DEPTH = 2;
  const NEAR_RADIUS = 38;
  const SCAN_INTERVAL_SEC = 1.6;
  const STAGE_DURATION_SEC = {
    DETONANTE: 0.4,
    PERCEPCION: 0.6,
    INICIO: 2.2,
    REACCIONES: 3.8,
    DESARROLLO: 3.6,
    DESENLACE: 2.4,
    MEMORIA: 0.5
  };

  function defaultDailyLife() {
    return {
      version: 1,
      nextId: 1,
      seed: 0,
      rngState: 0,
      active: [],
      history: [],
      ignored: [],
      cooldowns: {},
      npcCooldowns: {},
      memories: {},
      npcHabits: {},
      lastDailyD: 0,
      stats: {
        triggered: 0,
        resolved: 0,
        ignored: 0,
        npcOnly: 0,
        simplified: 0,
        interventions: 0,
        byCategory: {},
        byOutcome: {},
        byStance: {},
        totalTickMs: 0,
        tickCount: 0
      }
    };
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function nowMinutes() {
    const s = global.S;
    if (!s) return 0;
    return ((s.d || 1) - 1) * 1440 + (s.t || 0);
  }

  function nowRealSec() {
    if (typeof global.tm === 'number' && Number.isFinite(global.tm)) return global.tm;
    return Date.now() / 1000;
  }

  function getCatalog() {
    return Array.isArray(global.DAILY_LIFE_CATALOG) ? global.DAILY_LIFE_CATALOG : [];
  }

  function getCatalogById(id) {
    if (global.DAILY_LIFE_BY_ID && global.DAILY_LIFE_BY_ID[id]) return global.DAILY_LIFE_BY_ID[id];
    return getCatalog().find(s => s.id === id) || null;
  }

  function getNpcPos(o) {
    if (!o) return [0, 0];
    if (typeof o.px === 'number' && typeof o.pz === 'number') return [o.px, o.pz];
    return [Number(o.x) || 0, Number(o.z) || 0];
  }

  function getPlayerPos() {
    const p = global.pl;
    if (!p) return [0, 0];
    return [Number(p.x) || 0, Number(p.z) || 0];
  }

  function getCurrentFloorId() {
    if (global.upFloor && global.upFloor.id) return String(global.upFloor.id);
    if (global.inBld && global.inBld.int && global.inBld.int.id) return String(global.inBld.int.id);
    return 'exterior';
  }

  function getCurrentDistrict(x, z) {
    if (typeof global.distAt === 'function') {
      try { return global.distAt(x, z) || 'barrio'; } catch (_) {}
    }
    if (global.WSD && typeof global.WSD.districtForPoint === 'function') {
      try { return global.WSD.districtForPoint(x, z) || 'barrio'; } catch (_) {}
    }
    return global.curDist || 'barrio';
  }

  function getAllLiveNpcs() {
    const out = [];
    const seen = new Set();
    const lists = [global.NP, global.AM];
    for (const arr of lists) {
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) {
        const o = arr[i];
        if (!o || o.gone || o.vis === 0 || o.t === 'dog' || !o.n) continue;
        if (seen.has(o.n)) continue;
        seen.add(o.n);
        out.push(o);
      }
    }
    return out;
  }

  function findNpcByName(name) {
    if (!name || name === 'Jugador') return null;
    if (global.LIFE && typeof global.LIFE.liveNpc === 'function') {
      try {
        const found = global.LIFE.liveNpc(name);
        if (found) return found;
      } catch (_) {}
    }
    const all = getAllLiveNpcs();
    return all.find(n => n.n === name) || null;
  }

  function isNpcMechanic(npc) {
    if (!npc || !npc.n) return false;
    const text = `${npc.n} ${npc.d || ''} ${npc.role || ''} ${npc.job || ''}`.toLowerCase();
    return /chino|mec[aá]nic|taller|gomero/.test(text);
  }

  function isNpcClerkOrCleaner(npc) {
    if (!npc) return false;
    if (npc.clerk) return true;
    const text = `${npc.n || ''} ${npc.d || ''} ${npc.role || ''}`.toLowerCase();
    return /colmad|cajer|vendedor|encargad|limpie|conserj|botica|barber|dueno|dueñ/.test(text);
  }

  function isNpcEssentialBusy(npc) {
    if (!npc) return false;
    if (npc._garbageJob || npc._elecJob || npc.garbageState) return true;
    const L = npc.L;
    if (L && (L.illnessRest > 0 || L.injuryRest > 0)) return true;
    const act = String(npc.sAct || (L && L.gl && L.gl.act) || '').toLowerCase();
    return act === 'sleep' || act === 'dormir' || act === 'emergencia' || act === 'hospital';
  }

  function getNpcRelationship(npcName, subjectName) {
    if (!npcName || !subjectName || npcName === subjectName) return 0;
    if (global.LIFE && typeof global.LIFE.getRel === 'function') {
      try {
        const r = global.LIFE.getRel(npcName, subjectName);
        if (r && typeof r.affinity === 'number') return r.affinity;
        if (typeof r === 'number') return r;
      } catch (_) {}
    }
    const s = global.S;
    if (subjectName === 'Jugador' && s && s.rel && typeof s.rel[npcName] === 'number') {
      return s.rel[npcName];
    }
    return 0;
  }

  function getNpcPersonality(npc) {
    let traits = {
      warmth: 0.5,
      humor: 0.45,
      temper: 0.35,
      curiosity: 0.45,
      caution: 0.4,
      civic: 0.5,
      extro: 0.5,
      label: 'equilibrado'
    };
    if (!npc) return traits;

    let rawP = '';
    if (global.NPC_MIND && typeof global.NPC_MIND.getMind === 'function') {
      try {
        const mind = global.NPC_MIND.getMind(npc.n, npc);
        if (mind && mind.personality) rawP = String(mind.personality);
      } catch (_) {}
    }
    if (!rawP && npc.L && npc.L.personality) rawP = String(npc.L.personality);
    if (!rawP && global.LIFE && typeof global.LIFE.profile === 'function') {
      try {
        const prof = global.LIFE.profile(npc.n);
        if (prof && prof.personality) rawP = String(prof.personality);
      } catch (_) {}
    }

    const p = rawP.toLowerCase();
    if (/amab|solidar|emp[aá]t|generos|servicial|calid/.test(p)) {
      traits.warmth = 0.85; traits.civic = 0.8; traits.temper = 0.15; traits.label = 'solidario';
    } else if (/brom|jocos|alegr|chistos|extrov|charlat/.test(p)) {
      traits.humor = 0.85; traits.extro = 0.85; traits.warmth = 0.65; traits.label = 'bromista';
    } else if (/gru[nñ]|estrict|impac|irrita|brav|temper|sever/.test(p)) {
      traits.temper = 0.85; traits.warmth = 0.25; traits.humor = 0.2; traits.label = 'irritable';
    } else if (/curios|chism|observ|metich/.test(p)) {
      traits.curiosity = 0.85; traits.extro = 0.7; traits.label = 'curioso';
    } else if (/t[ií]mid|reserv|tranquil|caut|prudent|seri/.test(p)) {
      traits.caution = 0.8; traits.extro = 0.25; traits.temper = 0.25; traits.label = 'reservado';
    } else if (/pr[aá]ctic|resolu|l[ií]der|valient|protector/.test(p)) {
      traits.civic = 0.85; traits.warmth = 0.7; traits.caution = 0.25; traits.label = 'resolutivo';
    } else {
      // Determinismo ligero basado en el nombre si el NPC no tiene etiqueta explícita
      let h = 0;
      const str = String(npc.n || 'npc');
      for (let i = 0; i < str.length; i++) h = ((h * 31) + str.charCodeAt(i)) >>> 0;
      traits.warmth = 0.25 + ((h % 70) / 100);
      traits.humor = 0.2 + (((h >>> 4) % 70) / 100);
      traits.temper = 0.15 + (((h >>> 8) % 70) / 100);
      traits.curiosity = 0.25 + (((h >>> 12) % 65) / 100);
      traits.caution = 0.2 + (((h >>> 16) % 65) / 100);
      traits.civic = 0.3 + (((h >>> 20) % 60) / 100);
      traits.extro = npc.L && typeof npc.L.extro === 'number' ? clamp(npc.L.extro, 0.1, 0.95) : (0.25 + (((h >>> 24) % 65) / 100));
    }
    return traits;
  }

  // ===========================================================================
  // Motor principal DAILY_LIFE_DIRECTOR
  // ===========================================================================
  const DAILY_LIFE_DIRECTOR = (() => {
    let _eventIndex = null;
    let _scanAcc = 0;
    let _cascadeDepth = 0;
    let _nexusBound = false;
    let _listeners = [];

    function ensure() {
      if (!global.S) global.S = {};
      if (!global.S.dailyLife || typeof global.S.dailyLife !== 'object') {
        global.S.dailyLife = defaultDailyLife();
      }
      const dl = global.S.dailyLife;
      const base = defaultDailyLife();
      for (const k of Object.keys(base)) {
        if (dl[k] === undefined || dl[k] === null) dl[k] = base[k];
      }
      if (!dl.stats || typeof dl.stats !== 'object') dl.stats = base.stats;
      for (const k of Object.keys(base.stats)) {
        if (dl.stats[k] === undefined) dl.stats[k] = base.stats[k];
      }
      if (!Array.isArray(dl.active)) dl.active = [];
      if (!Array.isArray(dl.history)) dl.history = [];
      if (!Array.isArray(dl.ignored)) dl.ignored = [];
      return dl;
    }

    function buildEventIndex() {
      if (_eventIndex) return _eventIndex;
      _eventIndex = Object.create(null);
      for (const def of getCatalog()) {
        for (const ev of (def.triggerEvents || ['world_scan'])) {
          if (!_eventIndex[ev]) _eventIndex[ev] = [];
          _eventIndex[ev].push(def);
        }
      }
      return _eventIndex;
    }

    function setSeed(seed) {
      const dl = ensure();
      const s = (Number(seed) >>> 0);
      dl.seed = s;
      dl.rngState = s || 0;
      return dl.seed;
    }

    function rand() {
      const dl = ensure();
      if (!dl.seed) return Math.random();
      // Mulberry32 determinista
      let t = (dl.rngState = (dl.rngState + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    function pick(arr) {
      if (!Array.isArray(arr) || !arr.length) return null;
      return arr[Math.floor(rand() * arr.length) % arr.length];
    }

    function onUpdate(fn) {
      if (typeof fn === 'function') _listeners.push(fn);
    }

    function notify(type, payload) {
      for (let i = 0; i < _listeners.length; i++) {
        try { _listeners[i](type, payload); } catch (_) {}
      }
    }

    function logIgnored(sitId, reason, detail) {
      const dl = ensure();
      dl.stats.ignored = (dl.stats.ignored || 0) + 1;
      dl.ignored.push({
        sitId,
        reason,
        detail: detail || '',
        day: (global.S && global.S.d) || 1,
        time: Math.round((global.S && global.S.t) || 0)
      });
      if (dl.ignored.length > 80) dl.ignored.splice(0, dl.ignored.length - 80);
    }

    // =========================================================================
    // 1. VERIFICACIÓN DE CONDICIONES REALES
    // =========================================================================
    function evaluateCondition(def, ctx) {
      const s = global.S || {};
      const cond = def.condition || {};
      const check = cond.check || 'always_npc';
      const t = Number(s.t || 420);
      const hour = t / 60;
      const rain = Number(global.RAIN || 0) > 0.25 || s.ev === 'tormenta';
      const blk = !!global.BLK || s.ev === 'apagon' || (s.util && s.util.luz === 0);
      const watCut = !!(s.grid && s.grid.watCut) || (s.util && s.util.agua === 0);
      const netCut = !!(s.grid && s.grid.netCut) || (s.util && s.util.net === 0);
      const temp = (s.env && typeof s.env.temp === 'number') ? s.env.temp : 29;
      const subjectIsPlayer = ctx.subject === 'Jugador';
      const subjectNpc = subjectIsPlayer ? null : findNpcByName(ctx.subject);

      switch (check) {
        case 'toilet_used': {
          if (ctx.eventName === 'use_toilet' || ctx.eventName === 'npc_toilet') {
            return { ok: true, cause: ctx.noWater ? 'uso_bano_sin_agua' : 'uso_bano_publico' };
          }
          const locId = getCurrentFloorId();
          const dirty = s.dirtyToilets && s.dirtyToilets[locId] > 0;
          if (dirty) return { ok: true, cause: 'bano_sucio_actual' };
          return { ok: false, reason: 'no_toilet_event_or_dirty' };
        }
        case 'no_water_toilet': {
          if (ctx.noWater || watCut) return { ok: true, cause: 'corte_agua_bano' };
          return { ok: false, reason: 'water_available' };
        }
        case 'low_hygiene_or_dirty_clothes': {
          const thr = cond.threshold || 28;
          if (subjectIsPlayer) {
            const y = typeof s.y === 'number' ? s.y : 80;
            const dirty = s.wardrobe ? (s.wardrobe.dirty || 0) : 0;
            if (y <= thr || dirty >= 70) return { ok: true, cause: y <= thr ? `higiene_baja_${Math.round(y)}` : `ropa_sucia_${Math.round(dirty)}` };
            return { ok: false, reason: 'hygiene_and_clothes_clean' };
          }
          if (subjectNpc && subjectNpc.L && ((subjectNpc.L.y || 80) <= thr || (subjectNpc.L.clothesDirty || 0) >= 70)) {
            return { ok: true, cause: 'npc_ropa_sucia' };
          }
          return { ok: false, reason: 'npc_clean' };
        }
        case 'barefoot_outside': {
          const outside = getCurrentFloorId() === 'exterior';
          if (subjectIsPlayer && outside && s.wardrobe && s.wardrobe.shoesOn === 0) {
            return { ok: true, cause: 'jugador_descalzo_exterior' };
          }
          return { ok: false, reason: 'wearing_shoes_or_indoors' };
        }
        case 'bathroom_critical': {
          const thr = cond.threshold || 15;
          if (subjectIsPlayer && global.PLAYER_LIFE && typeof global.PLAYER_LIFE.bathroom === 'function') {
            const b = global.PLAYER_LIFE.bathroom();
            if (b <= thr) return { ok: true, cause: `bano_critico_${Math.round(b)}` };
          }
          if (ctx.eventName === 'bathroom_urgent') return { ok: true, cause: 'urgencia_fisiologica' };
          return { ok: false, reason: 'bathroom_ok' };
        }
        case 'hot_and_tired': {
          const e = subjectIsPlayer ? (s.e ?? 80) : (subjectNpc?.L?.e ?? 80);
          if (temp >= (cond.tempMin || 30) && e <= 55) return { ok: true, cause: `calor_${temp}C_fatiga` };
          return { ok: false, reason: 'temp_or_energy_ok' };
        }
        case 'near_water_point': {
          if (ctx.eventName === 'wash_public') return { ok: true, cause: 'lavado_en_llave' };
          return { ok: !watCut && hour >= 7 && hour <= 19, cause: 'uso_llave_publica', reason: 'water_cut_or_night' };
        }
        case 'work_hours_morning':
          return (hour >= 7 && hour <= 11.5) ? { ok: true, cause: 'horario_entrada_laboral' } : { ok: false, reason: 'outside_morning_shift' };
        case 'shift_change_hour':
          return (hour >= 15.5 && hour <= 19) ? { ok: true, cause: 'cambio_de_turno' } : { ok: false, reason: 'not_shift_change' };
        case 'near_workplace':
          return (hour >= 8 && hour <= 18) ? { ok: true, cause: 'actividad_taller_trabajo' } : { ok: false, reason: 'workplace_closed' };
        case 'daytime_hours':
          return (hour >= 7 && hour <= 19) ? { ok: true, cause: 'actividad_diurna' } : { ok: false, reason: 'nighttime' };
        case 'business_open':
          return (hour >= 7 && hour <= 21) ? { ok: true, cause: 'comercio_abierto' } : { ok: false, reason: 'businesses_closed' };
        case 'near_shop_or_blackout':
          return (blk || (hour >= 10 && hour <= 21 && temp >= 29)) ? { ok: true, cause: blk ? 'apagon_sin_hielo' : 'demanda_calor_colmado' } : { ok: false, reason: 'cool_and_powered' };
        case 'near_shop':
          return (hour >= 7 && hour <= 22) ? { ok: true, cause: 'actividad_comercial' } : { ok: false, reason: 'shops_closed' };
        case 'shop_low_stock_or_open': {
          if (ctx.eventName === 'stock_depleted') return { ok: true, cause: 'desabasto_comercial' };
          const nx = s.nexus && s.nexus.field && s.nexus.field[ctx.district || 'barrio'];
          if (nx && nx.scarcityStress >= 0.35) return { ok: true, cause: 'estres_escasez_distrito' };
          return (hour >= 8 && hour <= 19) ? { ok: true, cause: 'rotacion_inventario' } : { ok: false, reason: 'shops_closed' };
        }
        case 'has_fiado_or_debt': {
          if (subjectIsPlayer && ((s.fiado || 0) > 0 || (s.debt || 0) > 0)) return { ok: true, cause: 'deuda_o_fiado_activo' };
          if (!subjectIsPlayer && ctx.nearbyNpcs && ctx.nearbyNpcs.length >= 1) return { ok: true, cause: 'cuenta_pendiente_npc' };
          return { ok: false, reason: 'no_active_debt' };
        }
        case 'net_issue_or_shop':
          return (netCut || ctx.eventName === 'net_cut' || (hour >= 9 && hour <= 20)) ? { ok: true, cause: netCut ? 'corte_red' : 'falla_verifone' } : { ok: false, reason: 'shops_closed' };
        case 'evening_or_night':
          return (hour >= 18 || hour < 3) ? { ok: true, cause: 'ambiente_nocturno' } : { ok: false, reason: 'daytime' };
        case 'late_night':
          return (hour >= 22 || hour < 3) ? { ok: true, cause: 'madrugada_cierre' } : { ok: false, reason: 'not_late_night' };
        case 'residential_day':
          return (hour >= 7 && hour <= 20) ? { ok: true, cause: 'convivencia_vecinal' } : { ok: false, reason: 'quiet_hours' };
        case 'sanitation_or_residential': {
          if (ctx.eventName === 'trash_overflow') return { ok: true, cause: 'desborde_basura' };
          const nx = s.nexus && s.nexus.field && s.nexus.field[ctx.district || 'barrio'];
          if (nx && nx.sanitationStress >= 0.3) return { ok: true, cause: 'acumulacion_sanitaria' };
          return (hour >= 6 && hour <= 19) ? { ok: true, cause: 'recoleccion_barrio' } : { ok: false, reason: 'nighttime' };
        }
        case 'near_vehicle_or_home':
          return (hour >= 7 && hour <= 22) ? { ok: true, cause: 'estacionamiento_barrio' } : { ok: false, reason: 'late_night' };
        case 'meal_hours':
          return ((hour >= 11 && hour <= 14.5) || (hour >= 17.5 && hour <= 21)) ? { ok: true, cause: 'hora_comida' } : { ok: false, reason: 'outside_meal_hours' };
        case 'vehicle_out_of_fuel': {
          if (subjectIsPlayer) {
            const hasVeh = !!(s.car || s.moto || global.riding);
            const fuel = global.riding && global.riding.t === 'car' ? (s.fuel2 ?? 100) : (s.fuel ?? 100);
            if (hasVeh && fuel <= 5) return { ok: true, cause: `combustible_critico_${Math.round(fuel)}` };
            return { ok: false, reason: 'player_has_fuel' };
          }
          return { ok: true, cause: 'vehiculo_npc_sin_gasolina' };
        }
        case 'near_road_or_vehicle':
        case 'near_road':
          return { ok: getCurrentFloorId() === 'exterior', cause: 'circulacion_vial', reason: 'indoors' };
        case 'rain_or_wet_road':
        case 'rain_or_storm':
          return rain ? { ok: true, cause: 'lluvia_activa' } : { ok: false, reason: 'dry_weather' };
        case 'rain_no_umbrella': {
          const hasUmb = Array.isArray(s.inv) && s.inv.includes('paraguas');
          return (rain && (!subjectIsPlayer || !hasUmb)) ? { ok: true, cause: 'lluvia_sin_paraguas' } : { ok: false, reason: 'dry_or_has_umbrella' };
        }
        case 'has_stray_animal': {
          if (global.ANIMALIA && typeof global.ANIMALIA.getStrays === 'function') {
            const strays = global.ANIMALIA.getStrays() || [];
            if (strays.length > 0) return { ok: true, cause: 'animal_callejero_cerca' };
          }
          return { ok: getCurrentFloorId() === 'exterior', cause: 'perro_callejero_barrio', reason: 'indoors' };
        }
        case 'has_any_animal': {
          if (global.ANIMALIA && typeof global.ANIMALIA.getAnimals === 'function') {
            const animals = global.ANIMALIA.getAnimals() || [];
            if (animals.length > 0) return { ok: true, cause: 'animal_presente' };
          }
          return { ok: getCurrentFloorId() === 'exterior', cause: 'fauna_urbana', reason: 'indoors' };
        }
        case 'has_poop_or_animal': {
          if (global.ANIMALIA && typeof global.ANIMALIA.getPoops === 'function') {
            const poops = global.ANIMALIA.getPoops() || [];
            if (poops.length > 0) return { ok: true, cause: 'excremento_en_acera' };
          }
          return { ok: ctx.eventName === 'animal_poop' || getCurrentFloorId() === 'exterior', cause: 'acera_con_mascotas', reason: 'indoors' };
        }
        case 'morning_hours':
          return (hour >= 5.5 && hour <= 9.5) ? { ok: true, cause: 'amanecer_barrio' } : { ok: false, reason: 'not_morning' };
        case 'afternoon_or_evening':
          return (hour >= 14 && hour <= 22) ? { ok: true, cause: 'tarde_social' } : { ok: false, reason: 'not_afternoon' };
        case 'low_hunger_or_energy': {
          const thr = cond.threshold || 22;
          const h = subjectIsPlayer ? (s.h ?? 80) : (subjectNpc?.L?.h ?? 80);
          const e = subjectIsPlayer ? (s.e ?? 80) : (subjectNpc?.L?.e ?? 80);
          if (h <= thr || e <= thr) return { ok: true, cause: h <= thr ? 'hambre_severa' : 'agotamiento_severo' };
          return { ok: false, reason: 'vitals_stable' };
        }
        case 'low_thirst': {
          const thr = cond.threshold || 25;
          const th = subjectIsPlayer ? (s.thirst ?? 80) : (subjectNpc?.L?.thirst ?? 80);
          if (th <= thr) return { ok: true, cause: `sed_critica_${Math.round(th)}` };
          return { ok: false, reason: 'hydrated' };
        }
        case 'is_ill_or_rain': {
          const ill = subjectIsPlayer ? !!s.ill : !!(subjectNpc && subjectNpc.L && subjectNpc.L.ill);
          if (ill || rain) return { ok: true, cause: ill ? 'enfermedad_activa' : 'clima_humedo' };
          return { ok: false, reason: 'healthy_and_dry' };
        }
        case 'npc_ill_or_residential': {
          if (subjectNpc && subjectNpc.L && subjectNpc.L.ill) return { ok: true, cause: 'vecino_enfermo' };
          return (hour >= 8 && hour <= 19) ? { ok: true, cause: 'cuidado_vecinal' } : { ok: false, reason: 'nighttime' };
        }
        case 'is_injured_or_outdoor': {
          const inj = subjectIsPlayer ? !!s.inj : !!(subjectNpc && subjectNpc.L && subjectNpc.L.inj);
          if (inj || ctx.eventName === 'player_injured') return { ok: true, cause: 'herida_activa' };
          return (getCurrentFloorId() === 'exterior' && hour >= 7 && hour <= 20) ? { ok: true, cause: 'acera_irregular' } : { ok: false, reason: 'indoors_or_night' };
        }
        case 'morning_drunk_or_tired': {
          const drunk = subjectIsPlayer ? (s.vices && s.vices.drunk > 10) : false;
          const tired = subjectIsPlayer ? (s.e ?? 80) < 35 : (subjectNpc?.L?.e ?? 80) < 40;
          if (hour >= 6 && hour <= 11 && (drunk || tired)) return { ok: true, cause: 'resaca_o_trasnocho' };
          return { ok: false, reason: 'rested_or_not_morning' };
        }
        case 'two_npcs_near': {
          const count = (ctx.nearbyNpcs || []).length;
          return count >= 1 ? { ok: true, cause: 'encuentro_vecinos' } : { ok: false, reason: 'no_nearby_npcs' };
        }
        case 'has_known_npc': {
          const hasKnown = (ctx.nearbyNpcs || []).some(n => getNpcRelationship(n.n, ctx.subject) >= 10);
          return hasKnown ? { ok: true, cause: 'conocido_cercano' } : { ok: false, reason: 'no_known_npc_near' };
        }
        case 'outdoor_day':
          return (getCurrentFloorId() === 'exterior' && hour >= 7 && hour <= 20) ? { ok: true, cause: 'actividad_calle_diurna' } : { ok: false, reason: 'indoors_or_night' };
        case 'low_cash_or_shop': {
          const cash = subjectIsPlayer ? (s.m ?? 100) : (subjectNpc?.L?.m ?? 50);
          if (cash <= 25) return { ok: true, cause: 'efectivo_bajo_caja' };
          return { ok: false, reason: 'sufficient_funds' };
        }
        case 'has_good_cash': {
          const cash = subjectIsPlayer ? (s.m ?? 0) : (subjectNpc?.L?.m ?? 0);
          return cash >= 150 ? { ok: true, cause: 'holgura_efectivo' } : { ok: false, reason: 'tight_budget' };
        }
        case 'low_rep_or_wanted': {
          const rep = (s.hon && typeof s.hon.g === 'number') ? s.hon.g : 0;
          if (rep <= -5 || (s.wanted || 0) > 0 || (s.debt || 0) >= 80) return { ok: true, cause: 'reputacion_o_deuda_conocida' };
          return { ok: false, reason: 'clean_reputation' };
        }
        case 'night_or_drunk': {
          const drunk = subjectIsPlayer && s.vices && (s.vices.drunk || 0) >= 25;
          if (drunk || hour >= 20 || hour < 4) return { ok: true, cause: drunk ? 'consumo_alcohol' : 'vida_nocturna' };
          return { ok: false, reason: 'sober_daytime' };
        }
        case 'night_or_blackout':
          return (blk || hour >= 19 || hour < 5) ? { ok: true, cause: blk ? 'calle_sin_luz' : 'calle_nocturna' } : { ok: false, reason: 'bright_daylight' };
        case 'blackout_active':
          return (blk || ctx.eventName === 'power_cut') ? { ok: true, cause: 'apagon_activo' } : { ok: false, reason: 'power_normal' };
        case 'power_ok':
          return (!blk && (ctx.eventName === 'power_restored' || hour >= 6)) ? { ok: true, cause: 'restablecimiento_electrico' } : { ok: false, reason: 'still_blackout' };
        case 'water_cut_active':
          return (watCut || ctx.eventName === 'water_cut') ? { ok: true, cause: 'corte_agua_activo' } : { ok: false, reason: 'water_normal' };
        case 'net_cut_active':
          return (netCut || ctx.eventName === 'net_cut') ? { ok: true, cause: 'corte_internet_activo' } : { ok: false, reason: 'internet_normal' };
        case 'inappropriate_clothing': {
          const outside = getCurrentFloorId() === 'exterior';
          const badCloth = s.wardrobe && (s.wardrobe.pantsOn === 0 || s.wardrobe.topOn === 0);
          return (subjectIsPlayer && outside && badCloth) ? { ok: true, cause: 'vestimenta_inadecuada_calle' } : { ok: false, reason: 'properly_dressed' };
        }
        case 'wearing_mask_public': {
          const day = hour >= 7 && hour <= 19;
          return (subjectIsPlayer && !!s.mask && day) ? { ok: true, cause: 'mascara_a_pleno_dia' } : { ok: false, reason: 'no_mask_or_night' };
        }
        case 'blackout_or_spoiled_food': {
          const spoiled = s.foodFresh && Object.values(s.foodFresh).some(v => v <= 20);
          return (blk || spoiled) ? { ok: true, cause: spoiled ? 'alimento_danado' : 'apagon_nevera' } : { ok: false, reason: 'food_fresh_and_powered' };
        }
        case 'hot_weather':
          return (temp >= 30 && hour >= 10 && hour <= 17) ? { ok: true, cause: `ola_calor_${temp}C` } : { ok: false, reason: 'mild_temperature' };
        default:
          return { ok: true, cause: 'actividad_cotidiana' };
      }
    }

    // Fuerza condiciones reales en el mundo para el Laboratorio de Situaciones
    function forceConditionsFor(def) {
      const s = global.S || (global.S = {});
      const check = def.condition && def.condition.check;
      if (!s.wardrobe) s.wardrobe = { topOn: 1, pantsOn: 1, shoesOn: 1, dirty: 0 };
      if (!s.env) s.env = { temp: 29, comfort: 'normal' };
      if (!s.util) s.util = { luz: 1, agua: 1, net: 1 };
      if (!s.grid) s.grid = { eliteCut: 0, watCut: 0, netCut: 0 };
      if (!s.vices) s.vices = { drunk: 0 };
      if (!s.hon) s.hon = { g: 0, p: 0, c: 0, m: 0, k: 0 };

      switch (check) {
        case 'toilet_used':
          s.dirtyToilets = s.dirtyToilets || {};
          s.dirtyToilets[getCurrentFloorId()] = 1;
          break;
        case 'no_water_toilet':
        case 'water_cut_active':
          s.grid.watCut = 1; s.util.agua = 0;
          break;
        case 'low_hygiene_or_dirty_clothes':
          s.y = 15; s.wardrobe.dirty = 85;
          break;
        case 'barefoot_outside':
          s.wardrobe.shoesOn = 0;
          break;
        case 'bathroom_critical':
          if (s.playerLife) s.playerLife.due = nowMinutes();
          break;
        case 'hot_and_tired':
          s.env.temp = 34; s.e = 30;
          break;
        case 'work_hours_morning':
          s.t = 540; // 09:00
          break;
        case 'shift_change_hour':
          s.t = 1020; // 17:00
          break;
        case 'meal_hours':
          s.t = 750; // 12:30
          break;
        case 'morning_hours':
          s.t = 420; // 07:00
          break;
        case 'evening_or_night':
        case 'night_or_blackout':
          s.t = 1260; // 21:00
          break;
        case 'late_night':
          s.t = 1380; // 23:00
          break;
        case 'afternoon_or_evening':
          s.t = 960; // 16:00
          break;
        case 'vehicle_out_of_fuel':
          s.car = 1; s.fuel2 = 0; s.fuel = 0;
          break;
        case 'rain_or_wet_road':
        case 'rain_or_storm':
        case 'rain_no_umbrella':
          global.RAIN = 0.8; s.ev = 'tormenta';
          break;
        case 'low_hunger_or_energy':
          s.h = 12; s.e = 18;
          break;
        case 'low_thirst':
          s.thirst = 12;
          break;
        case 'is_ill_or_rain':
          s.ill = 'gripe_tropical';
          break;
        case 'is_injured_or_outdoor':
          s.inj = 1;
          break;
        case 'morning_drunk_or_tired':
          s.t = 480; s.vices.drunk = 35; s.e = 25;
          break;
        case 'has_fiado_or_debt':
          s.fiado = Math.max(s.fiado || 0, 45);
          break;
        case 'low_cash_or_shop':
          s.m = 10;
          break;
        case 'has_good_cash':
          s.m = Math.max(s.m || 0, 250);
          break;
        case 'low_rep_or_wanted':
          s.hon.g = -12;
          break;
        case 'night_or_drunk':
          s.t = 1290; s.vices.drunk = 45;
          break;
        case 'blackout_active':
        case 'blackout_or_spoiled_food':
          global.BLK = true; s.ev = 'apagon'; s.util.luz = 0;
          break;
        case 'net_cut_active':
        case 'net_issue_or_shop':
          s.grid.netCut = 1; s.util.net = 0;
          break;
        case 'inappropriate_clothing':
          s.wardrobe.pantsOn = 0;
          break;
        case 'wearing_mask_public':
          s.t = 660; s.mask = 1;
          break;
        case 'hot_weather':
          s.t = 780; s.env.temp = 35;
          break;
        default:
          if ((s.t || 0) < 480 || (s.t || 0) > 1140) s.t = 660;
          break;
      }
    }

    // =========================================================================
    // 2. PERCEPCIÓN NO OMNISCIENTE
    // =========================================================================
    function evaluateNpcPerception(npc, sit, def) {
      if (!npc || !npc.n) return { perceived: false, knownSubject: false, reason: 'invalid_npc', dist: Infinity };
      if (npc.n === sit.subject) return { perceived: true, knownSubject: true, reason: 'is_subject', dist: 0, channel: 'direct' };

      const [nx, nz] = getNpcPos(npc);
      const dist = Math.hypot(nx - sit.x, nz - sit.z);
      const npcFloor = npc.floorId || 'exterior';
      const sameSpace = npcFloor === (sit.floorId || 'exterior');

      // Separación de piso / pared: nunca hay omnisciencia a través de paredes o pisos
      if (!sameSpace) {
        if (def.sensory === 'sound' && dist <= def.range * 0.45) {
          return {
            perceived: true,
            knownSubject: false,
            reason: 'heard_through_wall',
            dist: Number(dist.toFixed(1)),
            channel: 'sound',
            identityLabel: 'alguien del otro lado'
          };
        }
        return { perceived: false, knownSubject: false, reason: 'different_floor_or_wall', dist: Number(dist.toFixed(1)) };
      }

      if (dist > def.range) {
        return { perceived: false, knownSubject: false, reason: 'out_of_range', dist: Number(dist.toFixed(1)) };
      }

      const masked = sit.subject === 'Jugador' && !!(global.S && global.S.mask);

      // Canal olfativo ambiguo (ej. mal olor de baño público): detectan el olor, no necesariamente al autor
      if (def.sensory === 'smell' && def.attribution === 'ambiguous') {
        const sawExit = dist <= 5.5 && !masked;
        return {
          perceived: true,
          knownSubject: sawExit,
          reason: sawExit ? 'smelled_and_saw_exit' : 'smelled_only_unknown_culprit',
          dist: Number(dist.toFixed(1)),
          channel: 'smell',
          identityLabel: sawExit ? sit.subject : 'alguien que salió del baño'
        };
      }

      // Integración con NPC_MIND.evaluatePerception si está disponible para vista sobre el jugador
      if (def.sensory === 'sight' && sit.subject === 'Jugador' && global.NPC_MIND && typeof global.NPC_MIND.evaluatePerception === 'function') {
        try {
          const p = global.NPC_MIND.evaluatePerception(npc, { maxDist: def.range });
          if (p && p.state === 'unseen') {
            return { perceived: false, knownSubject: false, reason: 'npc_mind_unseen', dist: Number(dist.toFixed(1)) };
          }
          if (p && p.state === 'partial') {
            return {
              perceived: true,
              knownSubject: !masked && dist <= def.range * 0.6,
              reason: masked ? 'masked_partial' : 'partial_sight',
              dist: Number(dist.toFixed(1)),
              channel: 'sight',
              identityLabel: masked ? 'alguien encapuchado' : sit.subject
            };
          }
        } catch (_) {}
      }

      if (def.sensory === 'sound') {
        const knows = !masked && def.attribution !== 'environmental' && dist <= def.range * 0.7;
        return {
          perceived: true,
          knownSubject: knows,
          reason: knows ? 'heard_and_located' : 'heard_only',
          dist: Number(dist.toFixed(1)),
          channel: 'sound',
          identityLabel: knows ? sit.subject : 'alguien cerca'
        };
      }

      const knowsSight = !masked && def.attribution !== 'environmental';
      return {
        perceived: true,
        knownSubject: knowsSight,
        reason: masked ? 'seen_masked' : 'seen_directly',
        dist: Number(dist.toFixed(1)),
        channel: def.sensory,
        identityLabel: knowsSight ? sit.subject : (masked ? 'alguien encapuchado' : 'el ambiente')
      };
    }

    // =========================================================================
    // 3. DECISIÓN POR PERSONALIDAD Y CONTEXTO
    // =========================================================================
    function decideNpcReaction(npc, sit, def, perception) {
      const dl = ensure();
      const traits = getNpcPersonality(npc);
      const L = npc.L || {};
      const energy = typeof L.e === 'number' ? L.e : 75;
      const hunger = typeof L.h === 'number' ? L.h : 75;
      const rel = perception.knownSubject ? getNpcRelationship(npc.n, sit.subject) : 0;
      const rep = (perception.knownSubject && sit.subject === 'Jugador' && global.S && global.S.hon)
        ? (global.S.hon.g || 0)
        : 0;
      const essentialBusy = isNpcEssentialBusy(npc);
      const isClerk = isNpcClerkOrCleaner(npc);
      const isMech = isNpcMechanic(npc);
      const habits = dl.npcHabits[npc.n] || { helpCount: 0, protestCount: 0, humorCount: 0 };
      const priorMems = (dl.memories[npc.n] || []).filter(m => m.knownSubject && m.subject === sit.subject);
      const onNpcCd = (dl.npcCooldowns[npc.n] || 0) > nowMinutes();

      // Protección estricta de rutinas esenciales en situaciones menores
      if (essentialBusy && def.severity <= 2) {
        return {
          npcName: npc.n,
          stance: 'ignorar',
          reason: 'essential_routine_protected',
          personality: traits.label,
          rel,
          dist: perception.dist,
          knownSubject: perception.knownSubject,
          anim: 'idle',
          move: 'continue',
          line: ''
        };
      }

      if (onNpcCd && def.severity <= 2) {
        return {
          npcName: npc.n,
          stance: 'ignorar',
          reason: 'npc_reaction_cooldown',
          personality: traits.label,
          rel,
          dist: perception.dist,
          knownSubject: perception.knownSubject,
          anim: 'idle',
          move: 'continue',
          line: ''
        };
      }

      const sev = def.severity || 2;
      const distFactor = 1 - clamp(perception.dist / Math.max(1, def.range), 0, 1);
      const fatiguePenalty = energy < 30 || hunger < 25 ? 0.35 : 0;
      const relBonus = clamp(rel / 40, -0.5, 0.7);
      const repBonus = clamp(rep / 40, -0.35, 0.35);

      const scores = {
        ignorar: (0.58 - sev * 0.14) + (1 - traits.extro) * 0.65 + fatiguePenalty + (1 - distFactor) * 0.45 + (isClerk && sev === 1 ? 0.25 : 0),
        observar: 0.32 + traits.curiosity * 0.55 + distFactor * 0.2,
        bromear: traits.humor * 0.92 + (rel >= 15 ? 0.3 : 0) - (sev >= 3 ? 0.45 : 0) + (def.category === 'situaciones_comicas' ? 0.35 : 0),
        ayudar: traits.warmth * 0.78 + traits.civic * 0.35 + relBonus + repBonus - fatiguePenalty + (def.category === 'solidaridad_comunitaria' || def.category === 'salud' ? 0.35 : 0) + Math.min(0.2, habits.helpCount * 0.03),
        protestar: traits.temper * 0.95 - relBonus * 0.55 + (def.sensory === 'smell' || def.category === 'comportamientos_extranos' ? 0.3 : 0) + (sev >= 2 ? 0.15 : 0),
        preocuparse: traits.warmth * 0.62 + (def.category === 'salud' || def.category === 'animales' ? 0.45 : 0) + (rel >= 10 ? 0.25 : 0),
        retirarse: traits.caution * 0.78 + (def.sensory === 'smell' ? 0.4 : 0) + (sev >= 3 ? 0.25 : 0) - traits.civic * 0.2,
        investigar: traits.curiosity * 0.75 + (!perception.knownSubject ? 0.25 : 0) + (isMech && def.category === 'transporte_transito' ? 0.3 : 0),
        informar: traits.civic * 0.55 + (sev >= 3 ? 0.25 : 0) + (def.category === 'servicios_publicos' ? 0.3 : 0),
        intervenir: traits.civic * 0.68 + (isClerk && (def.category === 'higiene_fisiologia' || def.category === 'colmados_comercio') ? 0.65 : 0) + (isMech && def.category === 'transporte_transito' ? 0.75 : 0) + (sev >= 2 ? 0.2 : 0),
        pedir_ayuda: (sev >= 3 ? 0.45 : 0.05) + (1 - traits.caution) * 0.2 + (def.category === 'salud' || def.category === 'transporte_transito' ? 0.2 : 0)
      };

      // Influencia de experiencias previas con el mismo sujeto
      if (priorMems.length > 0) {
        const lastMem = priorMems[priorMems.length - 1];
        if (lastMem.emotion === 'amused' || lastMem.emotion === 'warm') {
          scores.bromear += 0.2;
          scores.ayudar += 0.15;
        } else if (lastMem.emotion === 'tense' || lastMem.emotion === 'annoyed') {
          scores.protestar += 0.2;
          scores.retirarse += 0.15;
        }
      }

      // Pequeña variación natural controlada por PRNG
      let bestStance = 'ignorar';
      let bestScore = -Infinity;
      for (const st of Object.keys(scores)) {
        const v = scores[st] + rand() * 0.28;
        scores[st] = Number(v.toFixed(3));
        if (v > bestScore) {
          bestScore = v;
          bestStance = st;
        }
      }

      const tpl = (def.reactions && def.reactions[bestStance]) || { anim: 'idle', move: 'continue', lines: [] };
      const line = bestStance === 'ignorar' ? '' : (pick(tpl.lines) || '');

      return {
        npcName: npc.n,
        stance: bestStance,
        score: Number(bestScore.toFixed(3)),
        scores,
        reason: bestStance === 'ignorar' ? 'low_priority_or_indifferent' : `personality_${traits.label}_rel_${Math.round(rel)}`,
        personality: traits.label,
        rel,
        isClerk,
        isMechanic: isMech,
        dist: perception.dist,
        knownSubject: perception.knownSubject,
        anim: tpl.anim || 'idle',
        move: tpl.move || 'face',
        line
      };
    }

    // =========================================================================
    // 4. EJECUCIÓN FÍSICA Y VERBAL EN EL MUNDO
    // =========================================================================
    function performNpcPhysicalAction(npc, decision, sit) {
      if (!npc || !decision || decision.stance === 'ignorar' || sit.mode === 'simplified') return;

      // Animación física real
      if (typeof global.anm === 'function' && decision.anim && decision.anim !== 'idle') {
        try { global.anm(npc, decision.anim, 2.8); } catch (_) {}
      }

      // Diálogo natural (evitando spam)
      if (decision.line && typeof global.shout === 'function') {
        const now = nowRealSec();
        if (!npc.sht || npc.sht <= now) {
          try { global.shout(npc, decision.line, 4.2, 2); } catch (_) {}
        }
      }

      // Movimiento contextual seguro sin romper rutinas esenciales ni puestos fijos
      if (typeof global.goal === 'function' && !npc.clerk && !isNpcEssentialBusy(npc)) {
        const [nx, nz] = getNpcPos(npc);
        const dx = sit.x - nx;
        const dz = sit.z - nz;
        const d = Math.hypot(dx, dz) || 1;
        if (npc.L && !decision._savedPrevGoal) {
          sit._prevGoals = sit._prevGoals || {};
          if (!sit._prevGoals[npc.n]) {
            sit._prevGoals[npc.n] = npc.L.gl ? Object.assign({}, npc.L.gl) : null;
          }
          decision._savedPrevGoal = true;
        }
        if (decision.move === 'approach' && d > 2.2) {
          const tx = sit.x - (dx / d) * 1.8;
          const tz = sit.z - (dz / d) * 1.8;
          try { global.goal(npc, tx, tz, 'daily_life', sit.title); } catch (_) {}
        } else if (decision.move === 'retreat') {
          const tx = nx - (dx / d) * 4.5;
          const tz = nz - (dz / d) * 4.5;
          try { global.goal(npc, tx, tz, 'daily_life_retreat', 'Alejándose'); } catch (_) {}
        }
      }
    }

    function restoreNpcRoutines(sit) {
      if (!sit || !sit._prevGoals) return;
      for (const npcName of Object.keys(sit._prevGoals)) {
        const npc = findNpcByName(npcName);
        if (!npc || !npc.L) continue;
        const prev = sit._prevGoals[npcName];
        if (npc.L.gl && (npc.L.gl.act === 'daily_life' || npc.L.gl.act === 'daily_life_retreat')) {
          npc.L.gl = prev ? Object.assign({}, prev) : null;
        }
      }
      delete sit._prevGoals;
    }

    // =========================================================================
    // 5. SELECCIÓN DINÁMICA DE DESENLACE Y CONSECUENCIAS REALES
    // =========================================================================
    function evaluateOutcomeCondition(when, sit, def) {
      const s = global.S || {};
      const reactions = sit.reactions || [];
      const activeReactors = reactions.filter(r => r.stance !== 'ignorar');
      const helpers = activeReactors.filter(r => r.stance === 'ayudar' || r.stance === 'intervenir');
      const protesters = activeReactors.filter(r => r.stance === 'protestar');
      const mechanics = activeReactors.filter(r => r.isMechanic);
      const clerks = activeReactors.filter(r => r.isClerk);
      const friends = activeReactors.filter(r => r.knownSubject && r.rel >= 20);
      const nxDist = s.nexus && s.nexus.field && s.nexus.field[sit.district || 'barrio'];
      const cohesion = nxDist && typeof nxDist.socialCohesion === 'number' ? nxDist.socialCohesion : 0.5;
      const subjectIsPlayer = sit.subject === 'Jugador';
      const subjectNpc = subjectIsPlayer ? null : findNpcByName(sit.subject);

      switch (when) {
        case 'player_intervened':
          return !!sit.playerIntervention;
        case 'has_mechanic':
          return mechanics.length > 0 || (sit.forcedOutcomeHint === 'has_mechanic');
        case 'has_neighbor_helper':
          return helpers.length > 0 && mechanics.length === 0;
        case 'has_helper':
          return helpers.length > 0 || !!sit.playerIntervention;
        case 'has_cleaner_or_clerk':
          return clerks.length > 0 || helpers.some(h => h.stance === 'intervenir');
        case 'high_crowding_no_cleaner':
          return clerks.length === 0 && protesters.length >= 1;
        case 'friend_witnessed':
          return friends.length > 0;
        case 'traffic_protest':
          return protesters.length > 0 && helpers.length === 0;
        case 'no_helper_leaves':
          return helpers.length === 0 && mechanics.length === 0 && protesters.length === 0 && (subjectIsPlayer ? (s.e ?? 80) >= 35 : rand() < 0.5);
        case 'player_has_water':
          return subjectIsPlayer && Array.isArray(s.inv) && s.inv.some(id => /agua|botell|jugo/.test(String(id)));
        case 'has_money':
          return subjectIsPlayer ? (s.m ?? 0) >= 20 : ((subjectNpc && subjectNpc.L && subjectNpc.L.m) || 0) >= 20;
        case 'high_cohesion':
          return cohesion >= 0.55;
        case 'irritable_reactor':
          return protesters.length > 0;
        case 'strict_boss':
          return protesters.length > 0 || (clerks.length > 0 && clerks[0].personality === 'irritable');
        case 'high_rep':
          return (s.hon && (s.hon.g || 0) >= 10) || false;
        case 'low_energy':
          return subjectIsPlayer ? (s.e ?? 80) < 35 : ((subjectNpc && subjectNpc.L && subjectNpc.L.e) || 80) < 35;
        case 'low_thirst':
          return subjectIsPlayer ? (s.thirst ?? 80) < 35 : ((subjectNpc && subjectNpc.L && subjectNpc.L.thirst) || 80) < 35;
        case 'high_temp':
          return (s.env && s.env.temp >= 33) || false;
        case 'scarcity':
          return !!(nxDist && nxDist.scarcityStress >= 0.4);
        case 'default':
        default:
          return true;
      }
    }

    function resolveOutcome(sit, def) {
      const candidates = def.outcomes || [];
      if (!candidates.length) {
        return { id: 'resuelto', label: 'Resuelto sin novedad', when: 'default', effects: {} };
      }
      // Si el jugador intervino, priorizar desenlaces de intervención
      if (sit.playerIntervention) {
        const pi = candidates.find(o => o.when === 'player_intervened');
        if (pi) return pi;
      }
      // Evaluar en orden dinámico los desenlaces no-default cuya condición se cumple
      const matching = candidates.filter(o => o.when !== 'default' && evaluateOutcomeCondition(o.when, sit, def));
      if (matching.length > 0) {
        return matching[0];
      }
      return candidates.find(o => o.when === 'default') || candidates[candidates.length - 1];
    }

    function applyOutcomeEffects(sit, outcome, def) {
      const fx = (outcome && outcome.effects) || {};
      const s = global.S || {};
      const subjectIsPlayer = sit.subject === 'Jugador';
      const subjectNpc = subjectIsPlayer ? null : findNpcByName(sit.subject);
      const applied = [];

      // Escalar consecuencias para que incidentes leves (sev 1) nunca sean exagerados
      const scale = def.severity <= 1 ? 0.6 : 1;

      if (fx.cleanToilet) {
        s.dirtyToilets = s.dirtyToilets || {};
        if (s.dirtyToilets[sit.floorId]) {
          s.dirtyToilets[sit.floorId] = 0;
          applied.push('bano_limpiado');
        }
      }
      if (fx.dirtyToilet) {
        s.dirtyToilets = s.dirtyToilets || {};
        s.dirtyToilets[sit.floorId] = (s.dirtyToilets[sit.floorId] || 0) + fx.dirtyToilet;
        applied.push('bano_sucio');
      }
      if (typeof fx.fuelDelta === 'number' && subjectIsPlayer) {
        if (s.car) s.fuel2 = clamp((s.fuel2 || 0) + fx.fuelDelta, 0, 100);
        else s.fuel = clamp((s.fuel || 0) + fx.fuelDelta, 0, 100);
        applied.push(`combustible_${fx.fuelDelta > 0 ? '+' : ''}${fx.fuelDelta}`);
      }
      if (typeof fx.engineDelta === 'number' && subjectIsPlayer && s.vs) {
        const vk = s.car ? 'car' : 'moto';
        if (s.vs[vk]) {
          s.vs[vk].eng = clamp((s.vs[vk].eng || 50) + fx.engineDelta, 0, 100);
          applied.push(`motor_${fx.engineDelta > 0 ? '+' : ''}${fx.engineDelta}`);
        }
      }
      if (typeof fx.cashDelta === 'number') {
        if (subjectIsPlayer) {
          s.m = Math.max(0, (s.m || 0) + fx.cashDelta);
          applied.push(`efectivo_${fx.cashDelta > 0 ? '+' : ''}${fx.cashDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.m = Math.max(0, (subjectNpc.L.m || 0) + fx.cashDelta);
          applied.push(`npc_efectivo_${fx.cashDelta > 0 ? '+' : ''}${fx.cashDelta}`);
        }
      }
      if (typeof fx.hygieneDelta === 'number') {
        if (subjectIsPlayer) {
          s.y = clamp((s.y ?? 80) + fx.hygieneDelta, 0, 100);
          applied.push(`higiene_${fx.hygieneDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.y = clamp((subjectNpc.L.y ?? 80) + fx.hygieneDelta, 0, 100);
        }
      }
      if (typeof fx.dirtyClothesDelta === 'number' && subjectIsPlayer && s.wardrobe) {
        s.wardrobe.dirty = clamp((s.wardrobe.dirty || 0) + fx.dirtyClothesDelta, 0, 100);
        applied.push(`ropa_sucia_+${fx.dirtyClothesDelta}`);
      }
      if (typeof fx.energyDelta === 'number') {
        if (subjectIsPlayer) {
          s.e = clamp((s.e ?? 80) + fx.energyDelta, 0, 100);
          applied.push(`energia_${fx.energyDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.e = clamp((subjectNpc.L.e ?? 80) + fx.energyDelta, 0, 100);
        }
      }
      if (typeof fx.hungerDelta === 'number') {
        if (subjectIsPlayer) {
          s.h = clamp((s.h ?? 80) + fx.hungerDelta, 0, 100);
          applied.push(`hambre_${fx.hungerDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.h = clamp((subjectNpc.L.h ?? 80) + fx.hungerDelta, 0, 100);
        }
      }
      if (typeof fx.thirstDelta === 'number') {
        if (subjectIsPlayer) {
          s.thirst = clamp((s.thirst ?? 80) + fx.thirstDelta, 0, 100);
          applied.push(`sed_${fx.thirstDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.thirst = clamp((subjectNpc.L.thirst ?? 80) + fx.thirstDelta, 0, 100);
        }
      }
      if (typeof fx.hpDelta === 'number') {
        if (subjectIsPlayer) {
          s.hp = clamp((s.hp ?? 100) + fx.hpDelta, 1, 100);
          applied.push(`salud_${fx.hpDelta}`);
        } else if (subjectNpc && subjectNpc.L) {
          subjectNpc.L.hp = clamp((subjectNpc.L.hp ?? 100) + fx.hpDelta, 1, 100);
        }
      }
      if (typeof fx.phoneBatDelta === 'number' && subjectIsPlayer && s.phone) {
        s.phone.bat = clamp((s.phone.bat ?? 50) + fx.phoneBatDelta, 0, 100);
        applied.push(`bateria_+${fx.phoneBatDelta}`);
      }
      if ((fx.socialDelta || fx.funDelta) && subjectIsPlayer && global.PLAYER_LIFE && typeof global.PLAYER_LIFE.gain === 'function') {
        try {
          global.PLAYER_LIFE.gain(fx.socialDelta || 0, fx.funDelta || 0);
          applied.push('bienestar_social_ocio');
        } catch (_) {}
      }

      // Relaciones reales (solo con NPC que realmente percibieron y conocen al sujeto)
      if (typeof fx.relDelta === 'number' && fx.relDelta !== 0) {
        const delta = Math.round(fx.relDelta * scale) || (fx.relDelta > 0 ? 1 : -1);
        const knowingReactors = (sit.reactions || []).filter(r => r.stance !== 'ignorar' && r.knownSubject);
        for (const r of knowingReactors.slice(0, 3)) {
          if (global.LIFE && typeof global.LIFE.adjustRel === 'function') {
            try { global.LIFE.adjustRel(r.npcName, sit.subject, delta); } catch (_) {}
          }
          if (subjectIsPlayer && typeof global.addR === 'function') {
            try { global.addR(r.npcName, delta); } catch (_) {}
          }
        }
        if (knowingReactors.length > 0) applied.push(`relacion_${delta > 0 ? '+' : ''}${delta}`);
      }

      // Reputación comunitaria (solo si hubo testigos que conocen al sujeto y severidad >= 2 o acción positiva clara)
      if (typeof fx.repDelta === 'number' && fx.repDelta !== 0 && subjectIsPlayer) {
        const knownWitnesses = (sit.reactions || []).filter(r => r.knownSubject).length;
        if (knownWitnesses > 0) {
          const repD = clamp(Math.round(fx.repDelta * scale), -2, 3);
          if (repD !== 0) {
            if (typeof global.H === 'function') {
              try { global.H('g', repD); } catch (_) {}
            } else if (s.hon) {
              s.hon.g = (s.hon.g || 0) + repD;
            }
            if (global.LIFE && typeof global.LIFE.addRep === 'function') {
              try { global.LIFE.addRep('barrio', repD); } catch (_) {}
            }
            applied.push(`reputacion_${repD > 0 ? '+' : ''}${repD}`);
          }
        }
      }

      // Integración con ANIMALIA
      if (fx.feedAnimal && global.ANIMALIA && typeof global.ANIMALIA.getStrays === 'function') {
        try {
          const strays = global.ANIMALIA.getStrays();
          if (strays && strays.length) {
            strays[0].hunger = clamp((strays[0].hunger || 50) + 25, 0, 100);
            applied.push('animal_alimentado');
          }
        } catch (_) {}
      }
      if (fx.cleanPoop && global.ANIMALIA && typeof global.ANIMALIA.sweepStreetPoopsNear === 'function') {
        try {
          global.ANIMALIA.sweepStreetPoopsNear(sit.x, sit.z, 14);
          applied.push('acera_limpiada');
        } catch (_) {}
      }

      // Integración con BIZ_ECO
      if (fx.restockShop && global.BIZ_ECO && s.bizEco && s.bizEco.businesses) {
        const bizList = Object.values(s.bizEco.businesses);
        const targetBiz = bizList.find(b => b && b.status === 'open');
        if (targetBiz && typeof targetBiz.stock === 'number') {
          targetBiz.stock = Math.min(100, targetBiz.stock + 15);
          applied.push('comercio_reabastecido');
        }
      }

      // Propagación orgánica de memoria entre testigos reales (fuente válida)
      if (fx.propagateMemory && (sit.reactions || []).length >= 2) {
        shareMemoryBetweenNpcs(sit.reactions[0].npcName, sit.reactions[1].npcName);
        applied.push('memoria_compartida');
      }

      // Discurso de cierre en modo completo
      if (sit.mode !== 'simplified' && outcome.speech && typeof global.shout === 'function') {
        const speakerInfo = (sit.reactions || []).find(r => r.stance !== 'ignorar');
        const speakerNpc = speakerInfo ? findNpcByName(speakerInfo.npcName) : subjectNpc;
        if (speakerNpc) {
          try { global.shout(speakerNpc, outcome.speech, 4.0, 2); } catch (_) {}
          if (outcome.anim && typeof global.anm === 'function') {
            try { global.anm(speakerNpc, outcome.anim, 2.2); } catch (_) {}
          }
        }
      }

      return applied;
    }

    // =========================================================================
    // 6. MEMORIA NO OMNISCIENTE Y RECUERDOS EN CONVERSACIÓN
    // =========================================================================
    function recordMemories(sit, def) {
      const dl = ensure();
      const s = global.S || {};
      const day = s.d || 1;
      const witnesses = (sit.perceptions || []).filter(p => p.perceived);
      const knownByNames = [];

      for (const w of witnesses) {
        const npcName = w.npcName;
        if (!npcName || npcName === 'Jugador') continue;
        knownByNames.push(npcName);

        const reaction = (sit.reactions || []).find(r => r.npcName === npcName);
        // Actualizar hábitos del NPC
        if (!dl.npcHabits[npcName]) dl.npcHabits[npcName] = { helpCount: 0, protestCount: 0, humorCount: 0 };
        if (reaction) {
          if (reaction.stance === 'ayudar' || reaction.stance === 'intervenir') dl.npcHabits[npcName].helpCount++;
          if (reaction.stance === 'protestar') dl.npcHabits[npcName].protestCount++;
          if (reaction.stance === 'bromear') dl.npcHabits[npcName].humorCount++;
          // Enfriamiento individual para evitar reacciones repetitivas
          dl.npcCooldowns[npcName] = nowMinutes() + 18;
        }

        // Guardar memoria individual solo si presenció o experimentó el hecho
        if (!dl.memories[npcName]) dl.memories[npcName] = [];
        const mem = {
          id: `dlm_${sit.id}_${npcName}`,
          sitId: def.id,
          title: def.title,
          tag: (def.memory && def.memory.tag) || def.id,
          day,
          subject: w.knownSubject ? sit.subject : null,
          knownSubject: !!w.knownSubject,
          outcomeId: sit.outcome ? sit.outcome.id : 'resuelto',
          outcomeLabel: sit.outcome ? sit.outcome.label : '',
          emotion: (def.memory && def.memory.emotion) || 'neutral',
          importance: (def.memory && def.memory.importance) || 1,
          persistence: def.persistence || 'short',
          source: w.npcName === sit.subject ? 'experienced' : 'witnessed',
          mentionedCount: 0
        };
        dl.memories[npcName].push(mem);
        if (dl.memories[npcName].length > 24) dl.memories[npcName].shift();

        // Sincronizar con NPC_MIND (respetando conocimiento real)
        if (global.NPC_MIND && typeof global.NPC_MIND.getMind === 'function' && typeof global.NPC_MIND.remember === 'function') {
          try {
            const npcObj = findNpcByName(npcName);
            const mind = global.NPC_MIND.getMind(npcName, npcObj);
            if (mind) {
              const detail = w.knownSubject
                ? `${def.title} (${sit.subject}): ${mem.outcomeLabel}`
                : `${def.title}: ${mem.outcomeLabel}`;
              global.NPC_MIND.remember(mind, 'daily_life', detail, mem.emotion === 'annoyed' || mem.emotion === 'tense' ? -1 : 1, { sitId: def.id, knownSubject: w.knownSubject });
            }
          } catch (_) {}
        }

        // Sincronizar con NARRATIVE_DIRECTOR si es relevante
        if (mem.importance >= 2 && global.NARRATIVE_DIRECTOR && typeof global.NARRATIVE_DIRECTOR.recordEmotionalMemory === 'function') {
          try {
            global.NARRATIVE_DIRECTOR.recordEmotionalMemory(npcName, def.id, mem.emotion, mem.outcomeLabel);
          } catch (_) {}
        }
      }

      // Registrar en LIFE.addMemory con lista estricta de testigos (knownBy)
      if (knownByNames.length > 0 && global.LIFE && typeof global.LIFE.addMemory === 'function') {
        try {
          const participants = [sit.subject].concat(knownByNames.slice(0, 3));
          global.LIFE.addMemory(
            `daily_${def.id}`,
            participants,
            `${def.title}: ${sit.outcome ? sit.outcome.label : 'resuelto'}`,
            (def.memory && def.memory.importance) || 1,
            (def.memory && def.memory.emotion) || 'neutral',
            knownByNames
          );
        } catch (_) {}
      }

      sit.memoryRecordedFor = knownByNames;
    }

    function shareMemoryBetweenNpcs(fromNpcName, toNpcName) {
      const dl = ensure();
      if (!fromNpcName || !toNpcName || fromNpcName === toNpcName) return false;
      const fromList = dl.memories[fromNpcName];
      if (!Array.isArray(fromList) || !fromList.length) return false;
      const shareable = fromList.slice().reverse().find(m => m.persistence !== 'ephemeral');
      if (!shareable) return false;
      if (!dl.memories[toNpcName]) dl.memories[toNpcName] = [];
      if (dl.memories[toNpcName].some(m => m.sitId === shareable.sitId && m.day === shareable.day)) return false;
      dl.memories[toNpcName].push(Object.assign({}, shareable, {
        id: `${shareable.id}_told_${toNpcName}`,
        source: `told_by:${fromNpcName}`,
        mentionedCount: 0
      }));
      if (dl.memories[toNpcName].length > 24) dl.memories[toNpcName].shift();
      return true;
    }

    function getConversationCallback(npcName, targetSubject) {
      const dl = ensure();
      const subject = targetSubject || 'Jugador';
      const list = dl.memories[npcName];
      if (!Array.isArray(list) || !list.length) return '';
      const s = global.S || {};
      const curDay = s.d || 1;
      // Solo recuerdos que el NPC realmente conoció del sujeto y aún no ha repetido demasiado
      const mem = list.slice().reverse().find(m =>
        m.knownSubject &&
        m.subject === subject &&
        (m.mentionedCount || 0) < 2 &&
        (curDay - (m.day || curDay)) <= (m.persistence === 'long' ? 21 : m.persistence === 'medium' ? 10 : 4)
      );
      if (!mem) return '';
      const def = getCatalogById(mem.sitId);
      const lines = def && def.memory && def.memory.callbackLines;
      if (!Array.isArray(lines) || !lines.length) return '';
      mem.mentionedCount = (mem.mentionedCount || 0) + 1;
      return pick(lines) || lines[0];
    }

    // =========================================================================
    // 7. CREACIÓN Y AVANCE DEL CICLO DE VIDA (7 ETAPAS)
    // =========================================================================
    function createSituationInstance(def, ctx) {
      const dl = ensure();
      const s = global.S || {};
      const [px, pz] = getPlayerPos();
      const sx = typeof ctx.x === 'number' ? ctx.x : px;
      const sz = typeof ctx.z === 'number' ? ctx.z : pz;
      const distToPlayer = Math.hypot(sx - px, sz - pz);
      const mode = ctx.mode || (distToPlayer <= NEAR_RADIUS ? 'full' : 'simplified');

      const variant = pick(def.startVariants) || { id: 'std', text: def.title, anim: 'idle', bubble: '' };
      const id = `dl_${dl.nextId++}`;

      const sit = {
        id,
        sitId: def.id,
        category: def.category,
        title: def.title,
        severity: def.severity,
        mode,
        stage: 'DETONANTE',
        stageIdx: 0,
        stageTimer: 0,
        elapsedSec: 0,
        maxDurationSec: def.maxDurationSec || 28,
        day: s.d || 1,
        timeMin: Math.round(s.t || 0),
        cause: ctx.cause || 'condicion_verificada',
        sourceEvent: ctx.eventName || 'world_scan',
        subject: ctx.subject || 'Jugador',
        npcOnly: ctx.subject !== 'Jugador',
        x: Number(sx.toFixed(2)),
        z: Number(sz.toFixed(2)),
        floorId: ctx.floorId || getCurrentFloorId(),
        district: ctx.district || getCurrentDistrict(sx, sz),
        startVariant: variant,
        perceptions: [],
        reactions: [],
        development: null,
        outcome: null,
        consequences: [],
        memoryRecordedFor: [],
        playerIntervention: null,
        forcedOutcomeHint: ctx.forcedOutcomeHint || null,
        trace: [{ stage: 'DETONANTE', detail: `${def.title} (${ctx.cause || 'verificado'})`, t: Math.round(s.t || 0) }]
      };

      dl.active.push(sit);
      dl.cooldowns[def.id] = nowMinutes() + (def.cooldownMin || 120);
      dl.stats.triggered++;
      if (sit.npcOnly) dl.stats.npcOnly++;
      if (mode === 'simplified') dl.stats.simplified++;
      dl.stats.byCategory[def.category] = (dl.stats.byCategory[def.category] || 0) + 1;

      notify('started', sit);
      return sit;
    }

    function advanceStage(sit) {
      const dl = ensure();
      const def = getCatalogById(sit.sitId);
      if (!def) {
        sit.stage = 'DONE';
        return;
      }

      const nextIdx = sit.stageIdx + 1;
      if (nextIdx >= STAGES.length) {
        finalizeSituation(sit, def);
        return;
      }

      sit.stageIdx = nextIdx;
      sit.stage = STAGES[nextIdx];
      sit.stageTimer = 0;

      if (sit.stage === 'PERCEPCION') {
        const allNpcs = getAllLiveNpcs();
        const perceptions = [];
        // Evaluar solo NPCs cercanos (filtro espacial ligero por bounding box antes de hypot)
        const maxR = def.range + 4;
        for (let i = 0; i < allNpcs.length; i++) {
          const npc = allNpcs[i];
          const [nx, nz] = getNpcPos(npc);
          if (Math.abs(nx - sit.x) > maxR || Math.abs(nz - sit.z) > maxR) continue;
          const p = evaluateNpcPerception(npc, sit, def);
          perceptions.push(Object.assign({ npcName: npc.n }, p));
        }
        sit.perceptions = perceptions;
        const perceivedCount = perceptions.filter(p => p.perceived).length;
        sit.trace.push({ stage: 'PERCEPCION', detail: `${perceivedCount}/${perceptions.length} NPC percibieron (${def.sensory})`, t: Math.round((global.S && global.S.t) || 0) });
      } else if (sit.stage === 'INICIO') {
        const sv = sit.startVariant;
        // Nunca inyectar animaciones ni burbujas autónomas de NPC sobre el jugador
        if (sit.mode !== 'simplified' && sit.subject !== 'Jugador') {
          const subjObj = findNpcByName(sit.subject);
          if (subjObj) {
            if (sv.anim && sv.anim !== 'idle' && typeof global.anm === 'function') {
              try { global.anm(subjObj, sv.anim, 2.2); } catch (_) {}
            }
            if (sv.bubble && typeof global.shout === 'function') {
              try { global.shout(subjObj, sv.bubble, 3.8, 2); } catch (_) {}
            }
          }
        }
        sit.trace.push({ stage: 'INICIO', detail: sv.text || def.title, t: Math.round((global.S && global.S.t) || 0) });
      } else if (sit.stage === 'REACCIONES') {
        const perceivers = (sit.perceptions || []).filter(p => p.perceived && p.npcName !== sit.subject);
        const maxR = (def.eligibleActors && def.eligibleActors.maxReactors) || 4;
        const sorted = perceivers.slice().sort((a, b) => a.dist - b.dist).slice(0, maxR);
        const reactions = [];

        for (const p of sorted) {
          const npc = findNpcByName(p.npcName);
          if (!npc) continue;
          const dec = decideNpcReaction(npc, sit, def, p);
          reactions.push(dec);
          dl.stats.byStance[dec.stance] = (dl.stats.byStance[dec.stance] || 0) + 1;
          performNpcPhysicalAction(npc, dec, sit);
        }
        sit.reactions = reactions;
        const summary = reactions.map(r => `${r.npcName}:${r.stance}`).join(', ') || 'sin reacciones';
        sit.trace.push({ stage: 'REACCIONES', detail: summary, t: Math.round((global.S && global.S.t) || 0) });
      } else if (sit.stage === 'DESARROLLO') {
        const devBeat = pick(def.developments) || { id: 'dev', text: 'La escena se desarrolla.' };
        sit.development = devBeat;
        if (sit.mode !== 'simplified' && devBeat.bubble && typeof global.shout === 'function') {
          const actorInfo = (sit.reactions || []).find(r => r.stance !== 'ignorar');
          const actor = actorInfo ? findNpcByName(actorInfo.npcName) : null;
          if (actor) {
            try { global.shout(actor, devBeat.bubble, 3.8, 2); } catch (_) {}
            if (devBeat.anim && typeof global.anm === 'function') {
              try { global.anm(actor, devBeat.anim, 2.2); } catch (_) {}
            }
          }
        }
        sit.trace.push({ stage: 'DESARROLLO', detail: devBeat.text, t: Math.round((global.S && global.S.t) || 0) });
      } else if (sit.stage === 'DESENLACE') {
        const outcome = resolveOutcome(sit, def);
        sit.outcome = { id: outcome.id, label: outcome.label, when: outcome.when };
        _cascadeDepth++;
        try {
          sit.consequences = applyOutcomeEffects(sit, outcome, def);
        } finally {
          _cascadeDepth = Math.max(0, _cascadeDepth - 1);
        }
        dl.stats.byOutcome[outcome.id] = (dl.stats.byOutcome[outcome.id] || 0) + 1;
        sit.trace.push({ stage: 'DESENLACE', detail: `${outcome.label} [${sit.consequences.join(', ') || 'sin cambio mayor'}]`, t: Math.round((global.S && global.S.t) || 0) });
      } else if (sit.stage === 'MEMORIA') {
        recordMemories(sit, def);
        restoreNpcRoutines(sit);
        sit.trace.push({ stage: 'MEMORIA', detail: `Recordado por: ${(sit.memoryRecordedFor || []).join(', ') || 'nadie'}`, t: Math.round((global.S && global.S.t) || 0) });
      }

      notify('stage', sit);
    }

    function finalizeSituation(sit, def) {
      const dl = ensure();
      restoreNpcRoutines(sit);
      const idx = dl.active.indexOf(sit);
      if (idx >= 0) dl.active.splice(idx, 1);
      sit.stage = 'COMPLETADA';
      dl.stats.resolved++;
      dl.history.push(sit);
      if (dl.history.length > 60) dl.history.splice(0, dl.history.length - 60);
      notify('resolved', sit);
    }

    // =========================================================================
    // 8. DISPARO POR EVENTOS Y ESCANEO ESPACIAL LIGERO
    // =========================================================================
    function canSpawnMore(mode) {
      const dl = ensure();
      if (dl.active.length >= MAX_ACTIVE_TOTAL) return false;
      const nearCount = dl.active.filter(s => s.mode !== 'simplified').length;
      const farCount = dl.active.length - nearCount;
      if (mode === 'simplified') return farCount < MAX_ACTIVE_FAR;
      return nearCount < MAX_ACTIVE_NEAR;
    }

    function tryTriggerDefinition(def, ctx) {
      const dl = ensure();
      if (!def) return null;

      if (_cascadeDepth >= MAX_CASCADE_DEPTH) {
        logIgnored(def.id, 'cascade_guard', `depth=${_cascadeDepth}`);
        return null;
      }

      const [px, pz] = getPlayerPos();
      const sx = typeof ctx.x === 'number' ? ctx.x : px;
      const sz = typeof ctx.z === 'number' ? ctx.z : pz;
      const mode = ctx.mode || (Math.hypot(sx - px, sz - pz) <= NEAR_RADIUS ? 'full' : 'simplified');

      if (!ctx.ignoreCapacity && !canSpawnMore(mode)) {
        logIgnored(def.id, 'capacity_full', `active=${dl.active.length}`);
        return null;
      }

      if (!ctx.ignoreCooldown && (dl.cooldowns[def.id] || 0) > nowMinutes()) {
        logIgnored(def.id, 'cooldown', `until=${Math.round(dl.cooldowns[def.id])}`);
        return null;
      }

      if (dl.active.some(a => a.sitId === def.id)) {
        logIgnored(def.id, 'already_active', def.id);
        return null;
      }

      if (ctx.subject !== 'Jugador' && def.requiresPlayer) {
        logIgnored(def.id, 'requires_player', ctx.subject);
        return null;
      }

      // Recolectar NPCs cercanos al punto para evaluar condición
      const allNpcs = getAllLiveNpcs();
      const nearbyNpcs = [];
      for (let i = 0; i < allNpcs.length; i++) {
        const o = allNpcs[i];
        if (o.n === ctx.subject) continue;
        const [ox, oz] = getNpcPos(o);
        if (Math.abs(ox - sx) <= def.range && Math.abs(oz - sz) <= def.range) {
          nearbyNpcs.push(o);
        }
      }

      const evalCtx = Object.assign({}, ctx, {
        x: sx,
        z: sz,
        district: ctx.district || getCurrentDistrict(sx, sz),
        nearbyNpcs
      });

      const condRes = ctx.skipConditionCheck ? { ok: true, cause: ctx.cause || 'forzado_lab' } : evaluateCondition(def, evalCtx);
      if (!condRes.ok) {
        logIgnored(def.id, condRes.reason || 'condition_unmet', def.condition && def.condition.check);
        return null;
      }

      if (nearbyNpcs.length < ((def.eligibleActors && def.eligibleActors.minReactors) || 1) && !ctx.allowSolo) {
        logIgnored(def.id, 'no_eligible_actors', `near=${nearbyNpcs.length}`);
        return null;
      }

      return createSituationInstance(def, Object.assign(evalCtx, {
        mode,
        cause: condRes.cause
      }));
    }

    function emit(eventName, payload) {
      if (!eventName) return [];
      const dl = ensure();
      if (_cascadeDepth >= MAX_CASCADE_DEPTH) {
        logIgnored(eventName, 'cascade_guard', 'emit_blocked');
        return [];
      }
      const idx = buildEventIndex();
      const defs = idx[eventName];
      if (!defs || !defs.length) return [];

      const created = [];
      const baseCtx = Object.assign({ eventName, subject: 'Jugador' }, payload || {});
      for (let i = 0; i < defs.length; i++) {
        const sit = tryTriggerDefinition(defs[i], baseCtx);
        if (sit) {
          created.push(sit);
          break; // Una situación principal por evento para no saturar
        }
      }
      return created;
    }

    function scanAmbientSituations() {
      const dl = ensure();
      const catalog = getCatalog();
      if (!catalog.length) return;

      // 1) Evaluar 3 candidatas aleatorias cercanas al jugador (sin colar situaciones de NPC al jugador)
      if (canSpawnMore('full')) {
        const [px, pz] = getPlayerPos();
        const curFloor = getCurrentFloorId();
        const nearNpcs = getAllLiveNpcs().filter(n => {
          if (isNpcEssentialBusy(n)) return false;
          if (String(n.floorId || 'exterior') !== curFloor) return false;
          const [nx, nz] = getNpcPos(n);
          if (Math.hypot(nx - px, nz - pz) > 22) return false;
          if (curFloor === 'exterior' && typeof global.buildingOccludesSegment === 'function') {
            try { if (global.buildingOccludesSegment(px, pz, nx, nz)) return false; } catch (_) {}
          }
          return true;
        });
        for (let k = 0; k < 3; k++) {
          const def = pick(catalog);
          if (!def) continue;
          if (rand() > 0.35) continue;
          let subject = 'Jugador';
          let sx = px, sz = pz;
          if (!def.requiresPlayer && def.allowsNpcOnly) {
            const npcCand = pick(nearNpcs);
            if (!npcCand) continue;
            subject = npcCand.n;
            const np = getNpcPos(npcCand);
            sx = np[0]; sz = np[1];
          }
          const sit = tryTriggerDefinition(def, {
            eventName: 'world_scan',
            subject,
            x: sx,
            z: sz,
            floorId: curFloor
          });
          if (sit) break;
        }
      }

      // 2) Evaluar 1 situación autónoma entre NPCs (cerca o lejos simplificada)
      const allNpcs = getAllLiveNpcs();
      if (allNpcs.length >= 2) {
        const npcSubject = pick(allNpcs);
        if (npcSubject && !isNpcEssentialBusy(npcSubject)) {
          const [nx, nz] = getNpcPos(npcSubject);
          const npcDefs = catalog.filter(d => d.allowsNpcOnly && !d.requiresPlayer);
          const def = pick(npcDefs);
          if (def && rand() <= 0.45) {
            tryTriggerDefinition(def, {
              eventName: 'world_scan',
              subject: npcSubject.n,
              x: nx,
              z: nz,
              floorId: npcSubject.floorId || 'exterior'
            });
          }
        }
      }
    }

    function bindWorldNexus() {
      if (_nexusBound) return;
      if (global.WORLD_NEXUS && typeof global.WORLD_NEXUS.on === 'function') {
        _nexusBound = true;
        global.WORLD_NEXUS.on('*', (evtOrSignal, payloadOrNx) => {
          const isObj = evtOrSignal && typeof evtOrSignal === 'object';
          const signal = isObj ? evtOrSignal.signal : evtOrSignal;
          const payload = isObj ? evtOrSignal : payloadOrNx;
          if (!signal || typeof signal !== 'string') return;
          if (['power_cut', 'trash_overflow', 'stock_depleted', 'social_tension_peak', 'relief_event'].includes(signal)) {
            const [px, pz] = getPlayerPos();
            const curFloor = getCurrentFloorId();
            const dist = (payload && payload.district) || getCurrentDistrict(px, pz);
            const nearNpc = getAllLiveNpcs().find(n => {
              if (String(n.floorId || 'exterior') !== curFloor) return false;
              const [nx, nz] = getNpcPos(n);
              return Math.hypot(nx - px, nz - pz) <= 24;
            });
            emit(signal, {
              subject: nearNpc ? nearNpc.n : 'Vecindario',
              district: dist,
              floorId: nearNpc ? String(nearNpc.floorId || 'exterior') : 'exterior',
              cause: `world_nexus:${signal}`,
              sourceId: payload && payload.sourceId,
              causeId: payload && payload.id
            });
          }
        });
      }
    }

    function tick(dt) {
      const t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      const dl = ensure();
      bindWorldNexus();

      const stepDt = clamp(Number(dt) || 0.25, 0.01, 2.0);

      // Avanzar situaciones activas
      for (let i = dl.active.length - 1; i >= 0; i--) {
        const sit = dl.active[i];
        if (!sit) continue;
        // En modo simplificado (lejos del jugador) avanza 3x más rápido sin animaciones
        const speedMul = sit.mode === 'simplified' ? 3.0 : 1.0;
        sit.stageTimer = (sit.stageTimer || 0) + stepDt * speedMul;
        sit.elapsedSec = (sit.elapsedSec || 0) + stepDt * speedMul;

        const targetDur = STAGE_DURATION_SEC[sit.stage] || 1.5;
        if (sit.stageTimer >= targetDur || sit.elapsedSec >= (sit.maxDurationSec || 28)) {
          if (sit.elapsedSec >= (sit.maxDurationSec || 28) && sit.stageIdx < 5) {
            // Forzar cierre limpio si excede duración máxima
            sit.stageIdx = 4;
          }
          advanceStage(sit);
        }
      }

      // Escaneo espacial ligero cada SCAN_INTERVAL_SEC
      _scanAcc += stepDt;
      if (_scanAcc >= SCAN_INTERVAL_SEC) {
        _scanAcc = 0;
        scanAmbientSituations();
      }

      const t1 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      dl.stats.totalTickMs += Math.max(0, t1 - t0);
      dl.stats.tickCount++;
    }

    function dailyTick() {
      const dl = ensure();
      const curDay = (global.S && global.S.d) || 1;
      if (dl.lastDailyD === curDay) return;
      dl.lastDailyD = curDay;

      // Depurar memorias efímeras viejas y mantener tamaño compacto
      for (const npcName of Object.keys(dl.memories)) {
        dl.memories[npcName] = (dl.memories[npcName] || []).filter(m => {
          const age = curDay - (m.day || curDay);
          if (m.persistence === 'ephemeral') return age <= 2;
          if (m.persistence === 'short') return age <= 7;
          if (m.persistence === 'medium') return age <= 18;
          return age <= 45;
        });
        if (!dl.memories[npcName].length) delete dl.memories[npcName];
      }

      // Limpiar enfriamientos vencidos
      const nowM = nowMinutes();
      for (const k of Object.keys(dl.cooldowns)) {
        if (dl.cooldowns[k] <= nowM) delete dl.cooldowns[k];
      }
      for (const k of Object.keys(dl.npcCooldowns)) {
        if (dl.npcCooldowns[k] <= nowM) delete dl.npcCooldowns[k];
      }
      if (dl.history.length > 60) dl.history.splice(0, dl.history.length - 60);
      if (dl.ignored.length > 80) dl.ignored.splice(0, dl.ignored.length - 80);
    }

    // =========================================================================
    // 9. INTERVENCIÓN DEL JUGADOR E INTERACCIONES CONTEXTUALES
    // =========================================================================
    function intervene(instanceId, actionType, opts) {
      const dl = ensure();
      const sit = dl.active.find(a => a.id === instanceId);
      if (!sit) return { ok: false, message: 'La situación ya terminó.' };
      const curFloor = getCurrentFloorId();
      const sitFloor = String(sit.floorId || 'exterior');
      if (sitFloor !== curFloor) {
        return { ok: false, message: 'No puedes intervenir desde otra planta o interior.' };
      }
      if (opts && opts.maxDist) {
        const [px, pz] = getPlayerPos();
        if (Math.hypot((sit.x || 0) - px, (sit.z || 0) - pz) > opts.maxDist) {
          return { ok: false, message: 'Estás demasiado lejos para intervenir.' };
        }
      }
      if(sit.sitId==='social_invitacion_domino' && actionType==='ayudar' && typeof DOMINO!=='undefined'){
        if(sit.playerIntervention)return {ok:false,message:'Ya respondiste a esta invitación.'};
        const message=DOMINO.open(0,{target:1,x:sit.x,z:sit.z,invited:true});
        if(message)return {ok:false,message};
      }
      sit.playerIntervention = {
        action: actionType || 'ayudar',
        time: Math.round((global.S && global.S.t) || 0)
      };
      dl.stats.interventions = (dl.stats.interventions || 0) + 1;
      sit.trace.push({ stage: sit.stage, detail: `Intervención del jugador (${sit.playerIntervention.action})`, t: sit.playerIntervention.time });
      if (typeof global.anm === 'function' && global.pl) {
        try { global.anm(global.pl, 'give', 2.0); } catch (_) {}
      }
      if (typeof global.toast === 'function') {
        try { global.toast(`🤝 Interviniste en: ${sit.title}`, { channel: 'personal', priority: 'normal' }); } catch (_) {}
      }
      notify('intervened', sit);
      return { ok: true, situation: sit };
    }

    function getNearbyActionable(x, z, maxDist, floorIdOverride) {
      const dl = ensure();
      const r = maxDist || 8;
      const [px, pz] = (typeof x === 'number' && typeof z === 'number') ? [x, z] : getPlayerPos();
      const curFloor = floorIdOverride !== undefined ? String(floorIdOverride || 'exterior') : getCurrentFloorId();
      return dl.active.filter(sit => {
        if (sit.mode === 'simplified' || sit.playerIntervention) return false;
        if (sit.stageIdx < 2 || sit.stageIdx > 4) return false;
        const sitFloor = String(sit.floorId || 'exterior');
        if (sitFloor !== curFloor) return false;
        if (Math.hypot(sit.x - px, sit.z - pz) > r) return false;
        if (curFloor === 'exterior' && typeof global.buildingOccludesSegment === 'function') {
          try {
            if (global.buildingOccludesSegment(px, pz, sit.x, sit.z)) return false;
          } catch (_) {}
        }
        return true;
      });
    }

    // =========================================================================
    // 10. API DEL LABORATORIO DE SITUACIONES Y SIMULACIÓN DE 30 DÍAS
    // =========================================================================
    function triggerById(sitId, opts) {
      const options = opts || {};
      const def = getCatalogById(sitId);
      if (!def) return { ok: false, error: `Situación no encontrada: ${sitId}` };
      if (options.seed !== undefined) setSeed(options.seed);
      if (options.forceConditions) forceConditionsFor(def);

      const [px, pz] = getPlayerPos();
      const sit = tryTriggerDefinition(def, {
        eventName: options.forceConditions ? ((def.triggerEvents && def.triggerEvents[0]) || 'lab_trigger') : 'lab_check',
        subject: options.subject || (def.requiresPlayer ? 'Jugador' : 'Jugador'),
        x: typeof options.x === 'number' ? options.x : px,
        z: typeof options.z === 'number' ? options.z : pz,
        floorId: options.floorId || getCurrentFloorId(),
        mode: options.mode,
        noWater: !!options.noWater,
        forcedOutcomeHint: options.forcedOutcomeHint || null,
        ignoreCooldown: options.ignoreCooldown !== false,
        ignoreCapacity: options.ignoreCapacity !== false,
        allowSolo: !!options.allowSolo,
        skipConditionCheck: !!options.skipConditionCheck,
        cause: options.forceConditions ? `condicion_forzada:${def.condition.check}` : undefined
      });

      if (!sit) {
        const dl = ensure();
        const lastIg = dl.ignored[dl.ignored.length - 1];
        return { ok: false, ignored: lastIg || { sitId, reason: 'rejected' } };
      }

      if (options.resolveImmediately) {
        resolveInstance(sit.id);
      }
      return { ok: true, situation: sit };
    }

    function stepInstance(instanceId) {
      const dl = ensure();
      const sit = dl.active.find(a => a.id === instanceId);
      if (!sit) return null;
      advanceStage(sit);
      return sit;
    }

    function resolveInstance(instanceId) {
      const dl = ensure();
      let guard = 0;
      while (guard < 12) {
        const sit = dl.active.find(a => a.id === instanceId);
        if (!sit) break;
        advanceStage(sit);
        guard++;
      }
      return dl.history.find(h => h.id === instanceId) || null;
    }

    function resolveAllActive() {
      const dl = ensure();
      const ids = dl.active.map(a => a.id);
      return ids.map(id => resolveInstance(id));
    }

    function simulateDays(days, opts) {
      const options = opts || {};
      const numDays = clamp(Number(days) || 30, 1, 365);
      const dl = ensure();
      if (options.seed !== undefined) setSeed(options.seed);
      else if (!dl.seed) setSeed(202604);

      const s = global.S || (global.S = {});
      const startDay = s.d || 1;
      const startTriggered = dl.stats.triggered;
      const startResolved = dl.stats.resolved;
      const startIgnored = dl.stats.ignored;
      const startNpcOnly = dl.stats.npcOnly;
      const startSimplified = dl.stats.simplified;
      const catCounts = {};
      const outcomeSet = new Set();
      const sitSet = new Set();
      let maxSimultaneous = 0;
      const tStart = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

      for (let d = 0; d < numDays; d++) {
        s.d = startDay + d;
        // Variar condiciones reales del mundo por día (clima, apagón, cortes, horarios)
        const rWx = rand();
        global.RAIN = rWx < 0.25 ? 0.7 : 0;
        global.BLK = rWx >= 0.25 && rWx < 0.42;
        if (!s.grid) s.grid = {};
        s.grid.watCut = (rWx >= 0.42 && rWx < 0.55) ? 1 : 0;
        s.grid.netCut = (rWx >= 0.55 && rWx < 0.65) ? 1 : 0;
        if (!s.env) s.env = { temp: 29 };
        s.env.temp = 27 + Math.floor(rand() * 9);

        // 8 bloques horarios por día (06:00 a 23:00)
        const hours = [6.5, 8.5, 10.5, 12.5, 15.0, 17.5, 20.0, 22.5];
        for (let hi = 0; hi < hours.length; hi++) {
          s.t = Math.round(hours[hi] * 60);
          // Simular desgaste ligero de necesidades
          s.h = clamp((s.h ?? 70) - 8 + (hi === 3 || hi === 6 ? 35 : 0), 10, 100);
          s.thirst = clamp((s.thirst ?? 70) - 9 + (hi % 3 === 0 ? 30 : 0), 10, 100);
          s.e = clamp((s.e ?? 75) - 7 + (hi === 0 ? 45 : 0), 15, 100);
          s.y = clamp((s.y ?? 75) - 5 + (hi === 0 ? 30 : 0), 10, 100);

          // Disparar eventos reales esporádicos
          if (global.BLK && hi === 5) emit('power_cut', { subject: 'Jugador', cause: 'sim_apagon' });
          if (hi === 1 && rand() < 0.35) emit('use_toilet', { subject: 'Jugador', noWater: !!s.grid.watCut });
          if (hi === 4 && rand() < 0.3) emit('buy_item', { subject: 'Jugador' });

          // Avanzar 4 pasos de tick por bloque horario
          for (let step = 0; step < 4; step++) {
            tick(1.6);
            if (dl.active.length > maxSimultaneous) maxSimultaneous = dl.active.length;
          }
        }
        dailyTick();
      }

      // Resolver las que hayan quedado activas al final del último día
      resolveAllActive();

      const tEnd = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      const recent = dl.history.filter(h => h.day >= startDay);
      for (const h of recent) {
        catCounts[h.category] = (catCounts[h.category] || 0) + 1;
        if (h.outcome && h.outcome.id) outcomeSet.add(`${h.sitId}:${h.outcome.id}`);
        sitSet.add(h.sitId);
      }

      const elapsedMs = Math.max(0.01, tEnd - tStart);
      return {
        days: numDays,
        seed: dl.seed,
        triggered: dl.stats.triggered - startTriggered,
        resolved: dl.stats.resolved - startResolved,
        ignored: dl.stats.ignored - startIgnored,
        npcOnly: dl.stats.npcOnly - startNpcOnly,
        simplified: dl.stats.simplified - startSimplified,
        uniqueSituations: sitSet.size,
        uniqueCategories: Object.keys(catCounts).length,
        uniqueOutcomes: outcomeSet.size,
        byCategory: catCounts,
        maxSimultaneous,
        withinCap: maxSimultaneous <= MAX_ACTIVE_TOTAL,
        elapsedMs: Number(elapsedMs.toFixed(2)),
        avgMsPerTick: Number((dl.stats.totalTickMs / Math.max(1, dl.stats.tickCount)).toFixed(4))
      };
    }

    function getSnapshot() {
      const dl = ensure();
      return {
        version: dl.version,
        seed: dl.seed,
        catalogSize: getCatalog().length,
        activeCount: dl.active.length,
        active: dl.active,
        recentHistory: dl.history.slice(-20).reverse(),
        recentIgnored: dl.ignored.slice(-25).reverse(),
        memoryNpcCount: Object.keys(dl.memories).length,
        stats: Object.assign({}, dl.stats, {
          avgMsPerTick: Number((dl.stats.totalTickMs / Math.max(1, dl.stats.tickCount)).toFixed(4))
        })
      };
    }

    function recordExternalEvent(eventType, payload) {
      const dl = ensure();
      const s = global.S || {};
      const day = s.d || 1;
      const p = payload || {};
      const typeStr = String(eventType || 'external');
      const masked = !!(s && s.mask);
      const isFight = typeStr === 'street_fight' || typeStr === 'combat';
      const title = p.title || (isFight ? `Pelea callejera con ${p.foe || 'un rival'}` : `Evento: ${typeStr}`);
      const outcomeLabel = p.outcomeLabel || (isFight
        ? (p.playerWon ? `Venciste a ${p.foe || 'tu rival'} (${p.reason || 'ko'})` : `Combate con ${p.foe || 'rival'} (${p.reason || 'fin'})`)
        : (p.detail || 'Registrado'));

      const entry = {
        id: `ext_${typeStr}_${day}_${Math.round(nowMinutes())}`,
        sitId: `ext_${typeStr}`,
        category: isFight ? 'convivencia' : (p.category || 'general'),
        title,
        day,
        subject: 'Jugador',
        outcome: { id: p.reason || (p.playerWon ? 'win' : 'end'), label: outcomeLabel },
        payload: p,
        external: true
      };
      dl.history.push(entry);
      if (dl.history.length > 120) dl.history.shift();

      // Registrar memoria en el rival y en testigos cercanos (respetando máscara)
      const witnessNames = new Set();
      if (p.foe && typeof p.foe === 'string') witnessNames.add(p.foe);
      const pos = getPlayerPos();
      const npcs = getAllLiveNpcs();
      for (const npc of npcs) {
        if (!npc || !npc.n || npc.n === 'Jugador' || npc.vis === 0) continue;
        const nPos = getNpcPos(npc);
        if (Math.hypot(nPos[0] - pos[0], nPos[1] - pos[1]) <= 18) {
          witnessNames.add(npc.n);
        }
      }

      let memoriesRecorded = 0;
      for (const npcName of witnessNames) {
        if (!dl.memories[npcName]) dl.memories[npcName] = [];
        const isFoe = p.foe && npcName === p.foe;
        const mem = {
          id: `dlm_${entry.id}_${npcName}`,
          sitId: entry.sitId,
          title,
          tag: isFight ? 'pelea_callejera' : typeStr,
          day,
          subject: masked ? null : 'Jugador',
          knownSubject: !masked,
          outcomeId: entry.outcome.id,
          outcomeLabel,
          emotion: isFoe ? 'annoyed' : (isFight ? 'tense' : 'neutral'),
          importance: isFight ? 2 : 1,
          persistence: isFight ? 'medium' : 'short',
          source: isFoe ? 'experienced' : 'witnessed',
          mentionedCount: 0
        };
        dl.memories[npcName].push(mem);
        if (dl.memories[npcName].length > 24) dl.memories[npcName].shift();
        memoriesRecorded++;

        if (global.NPC_MIND && typeof global.NPC_MIND.getMind === 'function' && typeof global.NPC_MIND.remember === 'function') {
          try {
            const npcObj = findNpcByName(npcName);
            const mind = global.NPC_MIND.getMind(npcName, npcObj);
            if (mind) {
              global.NPC_MIND.remember(mind, 'daily_life', `${title}: ${outcomeLabel}`, isFoe ? -2 : -1, { sitId: entry.sitId, knownSubject: !masked });
            }
          } catch (_) {}
        }
      }

      // Emitir al bus interno por si alguna situación cotidiana reacciona a este evento
      try { emit(typeStr, Object.assign({ subject: 'Jugador' }, p)); } catch (_) {}
      notify('external_event', entry);
      return { ok: true, entry, witnesses: witnessNames.size, memoriesRecorded };
    }

    function reset(opts) {
      if (global.S) global.S.dailyLife = defaultDailyLife();
      if (opts && opts.seed !== undefined) setSeed(opts.seed);
      _scanAcc = 0;
      _cascadeDepth = 0;
      return ensure();
    }

    return {
      VERSION: 1,
      STAGES,
      MAX_ACTIVE_NEAR,
      MAX_ACTIVE_FAR,
      MAX_ACTIVE_TOTAL,
      MAX_CASCADE_DEPTH,
      defaultState: defaultDailyLife,
      ensure,
      setSeed,
      onUpdate,
      evaluateCondition,
      forceConditionsFor,
      evaluateNpcPerception,
      decideNpcReaction,
      emit,
      recordExternalEvent,
      tick,
      dailyTick,
      intervene,
      getNearbyActionable,
      getConversationCallback,
      shareMemoryBetweenNpcs,
      triggerById,
      stepInstance,
      resolveInstance,
      resolveAllActive,
      simulateDays,
      getSnapshot,
      reset
    };
  })();

  if (typeof global !== 'undefined') {
    global.defaultDailyLife = defaultDailyLife;
    global.DAILY_LIFE_DIRECTOR = DAILY_LIFE_DIRECTOR;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DAILY_LIFE_DIRECTOR, defaultDailyLife };
  }
})(typeof window !== 'undefined' ? window : globalThis);
