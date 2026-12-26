// ISLA CERO — 67: PATRIMONIO VIVO — Coros/Fiestas Privadas, Torneos Patrocinados y Mecenazgo Comunitario
// Sumideros de dinero entretenidos y sistémicos para mid/late-game conectados a HOME, LIFE, CARIB, INFRA y VEH_WORLD.

function defaultPatrimonio(){
  return {
    inited: 1,
    totalSpent: 0,
    partiesHosted: 0,
    tournamentsSponsored: 0,
    lastPartyDayByProp: {},
    lastTournamentDay: 0,
    activeParty: null, // {propId, tierId, day, guests, noiseRisk, extras, ended}
    civicWorks: {}, // key: `${district}:${workId}` -> {id, workId, district, status:'building'|'active', daysDone, daysReq, startedD, completedD, health, totalInvested}
    donationsTotal: 0,
    history: [], // [{day, kind, title, cost, summary}]
    lastDailyD: 0
  };
}

var PATRIMONIO = (() => {
  const PARTY_TIERS = {
    coro_patio: {
      id: 'coro_patio',
      ic: '🎲',
      n: 'Coro de Patio y Dominó',
      cost: 1500, // PC$150,000
      guestsMin: 4,
      guestsMax: 6,
      relGain: 6,
      repBarrio: 5,
      repAmigos: 6,
      repComercio: 2,
      repDigital: 2,
      honG: 3,
      honC: 4,
      mess: 10,
      noiseRisk: 0.10,
      desc: 'Picadera criolla, música de barrio y mesas de dominó con tus vecinos y panas.'
    },
    fiesta_casa: {
      id: 'fiesta_casa',
      ic: '🎶',
      n: 'Fiesta Caribeña con DJ',
      cost: 4500, // PC$450,000
      guestsMin: 7,
      guestsMax: 10,
      relGain: 11,
      repBarrio: 9,
      repAmigos: 12,
      repComercio: 5,
      repDigital: 6,
      honG: 5,
      honC: 8,
      mess: 18,
      noiseRisk: 0.28,
      desc: 'DJ invitado, luces, tragos y baile hasta tarde. Todos comentan al día siguiente.'
    },
    gala_villa: {
      id: 'gala_villa',
      ic: '🥂',
      n: 'Gala VIP Open Bar y Orquesta',
      cost: 12000, // PC$1,200,000
      guestsMin: 10,
      guestsMax: 14,
      relGain: 16,
      repBarrio: 10,
      repAmigos: 16,
      repComercio: 16,
      repDigital: 15,
      honG: 8,
      honC: 10,
      mess: 24,
      noiseRisk: 0.35,
      desc: 'Orquesta en vivo, barra abierta premium y titulares en Diario Cero.'
    }
  };

  const PARTY_EXTRAS = {
    sonido_pro: {
      id: 'sonido_pro',
      ic: '🔊',
      n: 'Sonido Profesional / Chipeo',
      cost: 1200, // PC$120,000
      repMult: 1.35,
      noiseDelta: 0.20,
      desc: '+35% impacto social y publicaciones, pero aumenta riesgo de queja nocturna.'
    },
    seguridad_permiso: {
      id: 'seguridad_permiso',
      ic: '🛡️',
      n: 'Permiso Municipal + Seguridad',
      cost: 1500, // PC$150,000
      noiseClear: true,
      desc: 'Evita multas por ruido nocturno y mantiene el orden durante todo el evento.'
    },
    catering_premium: {
      id: 'catering_premium',
      ic: '🍤',
      n: 'Catering Gourmet Caribeño',
      cost: 1800, // PC$180,000
      relBonus: 5,
      energyBonus: 18,
      desc: '+5 afinidad extra con cada invitado y recupera energía/ánimo del anfitrión.'
    }
  };

  const TOURNAMENT_TIERS = {
    domino_barrio: {
      id: 'domino_barrio',
      kind: 'domino',
      ic: '🁣',
      n: 'Copa Barrial de Dominó',
      cost: 2500, // PC$250,000
      prizePool: 2000,
      entrants: 8,
      repBarrio: 10,
      repAmigos: 8,
      repComercio: 4,
      repDigital: 4,
      honG: 5,
      honC: 6,
      desc: 'Torneo relámpago en la cancha/colmado con bolsa garantizada para el podio.'
    },
    domino_isla: {
      id: 'domino_isla',
      kind: 'domino',
      ic: '🏆',
      n: 'Gran Clásico Nacional de Dominó',
      cost: 12000, // PC$1,200,000
      prizePool: 10000,
      entrants: 16,
      repBarrio: 20,
      repAmigos: 18,
      repComercio: 12,
      repDigital: 14,
      honG: 10,
      honC: 12,
      desc: '16 jugadores de toda Isla Cero compitiendo bajo cobertura del Diario Cero.'
    },
    betta_copa: {
      id: 'betta_copa',
      kind: 'betta',
      ic: '🐟',
      n: 'Copa Caribeña de Peces Betta',
      cost: 5000, // PC$500,000
      prizePool: 4000,
      entrants: 8,
      repBarrio: 12,
      repAmigos: 10,
      repComercio: 14,
      repDigital: 8,
      honG: 6,
      honC: 8,
      desc: 'Exhibición y duelo de criadores locales con premios en efectivo.'
    },
    betta_elite: {
      id: 'betta_elite',
      kind: 'betta',
      ic: '👑',
      n: 'Campeonato Élite Sol Dorado de Betas',
      cost: 20000, // PC$2,000,000
      prizePool: 16000,
      entrants: 12,
      repBarrio: 16,
      repAmigos: 16,
      repComercio: 25,
      repDigital: 22,
      honG: 12,
      honC: 14,
      desc: 'El máximo escaparate de criadores de la isla con gala y cobertura VIP.'
    }
  };

  const CIVIC_WORKS = {
    solar_comunitaria: {
      id: 'solar_comunitaria',
      ic: '☀️',
      n: 'Micro-planta Solar Comunitaria',
      cost: 35000, // PC$3,500,000
      days: 3,
      powerKw: 140,
      preventsRollingCut: true,
      repBarrio: 28,
      repComercio: 16,
      honG: 16,
      desc: 'Aporta +140 kW locales y blinda la subestación del distrito contra cortes rotativos.'
    },
    cisterna_barrial: {
      id: 'cisterna_barrial',
      ic: '💧',
      n: 'Cisterna y Bombeo Barrial',
      cost: 22000, // PC$2,200,000
      days: 2,
      waterLpm: 90,
      minPressure: 55,
      qualityBoost: 8,
      repBarrio: 22,
      repComercio: 10,
      honG: 14,
      desc: 'Estabiliza presión y calidad de CEROAGUA incluso cuando cae la planta central.'
    },
    asfaltado_alumbrado: {
      id: 'asfaltado_alumbrado',
      ic: '🛣️',
      n: 'Reasfaltado y Alumbrado Público',
      cost: 18000, // PC$1,800,000
      days: 2,
      upgradesSurface: true,
      crimeReduction: 0.35,
      repBarrio: 18,
      repComercio: 14,
      honG: 12,
      desc: 'Convierte calles deterioradas/tierra en asfalto y mejora la seguridad nocturna.'
    },
    parque_cancha: {
      id: 'parque_cancha',
      ic: '🏀',
      n: 'Renovación de Parque y Cancha',
      cost: 15000, // PC$1,500,000
      days: 2,
      moraleBoost: 15,
      energyRegen: 6,
      repBarrio: 20,
      repAmigos: 15,
      honG: 14,
      desc: 'Espacio recreativo vivo: eleva el ánimo vecinal y otorga placa comunitaria.'
    },
    clinica_movil: {
      id: 'clinica_movil',
      ic: '🚑',
      n: 'Unidad Médica Comunitaria 24/7',
      cost: 40000, // PC$4,000,000
      days: 4,
      medDiscount: 0.40,
      repBarrio: 30,
      repComercio: 12,
      honG: 20,
      desc: 'Atención comunitaria rápida en el sector y -40% en consultas y botica.'
    }
  };

  const DONATION_TIERS = [
    { id: 'becas', ic: '📚', n: 'Becas y Útiles Escolares', cost: 500, repBarrio: 5, honG: 4 },
    { id: 'comedor', ic: '🍲', n: 'Jornada de Comedor Comunitario', cost: 2500, repBarrio: 12, honG: 8 },
    { id: 'fondo_isla', ic: '🏛️', n: 'Fondo de Desarrollo Vecinal', cost: 10000, repBarrio: 25, honG: 15 }
  ];

  const DISTRICT_LABELS = {
    barrio: 'Barrio Sur',
    ciudad: 'Distrito Central',
    puerto: 'Zona Portuaria',
    playa: 'Costa Dorada',
    lomas_oeste: 'Lomas del Oeste',
    valle_verde: 'Valle Verde',
    centro_norte: 'Centro Norte',
    bahia_norte: 'Bahía Norte',
    ensanche_sur: 'Ensanche Sur',
    parque_ind_sur: 'Parque Industrial Sur'
  };

  function distName(d) {
    if (typeof DINFO !== 'undefined' && DINFO[d] && DINFO[d].n) return DINFO[d].n;
    return DISTRICT_LABELS[d] || d || 'Barrio Sur';
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultPatrimonio();
    if (!S.patrimonio || typeof S.patrimonio !== 'object') S.patrimonio = defaultPatrimonio();
    const p = S.patrimonio;
    if (!p.lastPartyDayByProp || typeof p.lastPartyDayByProp !== 'object') p.lastPartyDayByProp = {};
    if (!p.civicWorks || typeof p.civicWorks !== 'object') p.civicWorks = {};
    if (!Array.isArray(p.history)) p.history = [];
    if (!Number.isFinite(p.totalSpent)) p.totalSpent = 0;
    if (!Number.isFinite(p.partiesHosted)) p.partiesHosted = 0;
    if (!Number.isFinite(p.tournamentsSponsored)) p.tournamentsSponsored = 0;
    if (!Number.isFinite(p.donationsTotal)) p.donationsTotal = 0;
    if (!Number.isFinite(p.lastTournamentDay)) p.lastTournamentDay = 0;
    if (!Number.isFinite(p.lastDailyD)) p.lastDailyD = S.d || 1;
    p.inited = 1;
    return p;
  }

  function fmt(amount) {
    if (typeof formatPCAmount === 'function') return formatPCAmount(amount);
    return `$${Math.round(amount)}`;
  }

  function totalAvailableFunds() {
    const cash = Math.max(0, Number(S.m) || 0);
    const cero = Math.max(0, Number(S.banks && S.banks.cero) || 0);
    const coop = Math.max(0, Number(S.banks && S.banks.coop) || 0);
    return cash + cero + coop;
  }

  function paySmart(amount, label) {
    const cost = Math.max(0, Math.round(Number(amount) || 0));
    if (cost <= 0) return { ok: true, source: 'free' };
    if (typeof payFunds === 'function') {
      if ((Number(S.m) || 0) >= cost) {
        const err = payFunds(cost, 'cash');
        if (!err) return { ok: true, source: 'Efectivo' };
      }
      if (S.banks && (Number(S.banks.cero) || 0) >= cost) {
        const err = payFunds(cost, 'cero');
        if (!err) return { ok: true, source: 'Banco de Cero' };
      }
      if (S.banks && (Number(S.banks.coop) || 0) >= cost) {
        const err = payFunds(cost, 'coop');
        if (!err) return { ok: true, source: 'Cooperativa Sur' };
      }
    }
    // Pago combinado (efectivo + cuentas bancarias) si el total alcanza
    const cash = Math.max(0, Number(S.m) || 0);
    const cero = Math.max(0, Number(S.banks && S.banks.cero) || 0);
    const coop = Math.max(0, Number(S.banks && S.banks.coop) || 0);
    if (cash + cero + coop < cost) {
      return { ok: false, msg: `Fondos insuficientes: necesitas ${fmt(cost)} (tienes ${fmt(cash + cero + coop)} entre efectivo y bancos).` };
    }
    let rem = cost;
    const fromCash = Math.min(cash, rem);
    S.m = Math.max(0, cash - fromCash);
    rem -= fromCash;
    if (rem > 0 && S.banks && Number(S.banks.cero) > 0) {
      const fromCero = Math.min(cero, rem);
      S.banks.cero = Math.max(0, cero - fromCero);
      rem -= fromCero;
    }
    if (rem > 0 && S.banks && Number(S.banks.coop) > 0) {
      const fromCoop = Math.min(coop, rem);
      S.banks.coop = Math.max(0, coop - fromCoop);
      rem -= fromCoop;
    }
    if (S.banks) S.bank = (Number(S.banks.cero) || 0) + (Number(S.banks.coop) || 0);
    if (Array.isArray(S.txLog)) {
      S.txLog.unshift({ d: S.d || 1, t: S.t || 480, amt: -cost, desc: label || 'Patrimonio y Comunidad' });
      if (S.txLog.length > 60) S.txLog.length = 60;
    }
    return { ok: true, source: fromCash === cost ? 'Efectivo' : 'Efectivo + Banco' };
  }

  function recordHistory(p, kind, title, cost, summary) {
    p.totalSpent += Math.max(0, Math.round(Number(cost) || 0));
    p.history.unshift({ day: S.d || 1, kind, title, cost, summary });
    if (p.history.length > 30) p.history.length = 30;
  }

  function applyReputation(repObj, honG, honC) {
    if (typeof LIFE !== 'undefined' && typeof LIFE.addRep === 'function') {
      Object.entries(repObj || {}).forEach(([domain, val]) => {
        if (val) LIFE.addRep(domain, val);
      });
    }
    if (typeof H === 'function') {
      if (honG) H('g', honG);
      if (honC) H('c', honC);
    }
  }

  function candidateNpcs(limit) {
    const names = [];
    const seen = new Set();
    const pushName = nm => {
      if (!nm || typeof nm !== 'string' || seen.has(nm)) return;
      seen.add(nm);
      names.push(nm);
    };
    if (typeof NP !== 'undefined' && Array.isArray(NP)) {
      NP.filter(n => n && n.n && n.t !== 'dog' && !n.dead).forEach(n => pushName(n.n));
    }
    if (S && S.rel && typeof S.rel === 'object') {
      Object.keys(S.rel).forEach(pushName);
    }
    if (names.length < limit) {
      ['Doña Rosa', 'Chino, mecánico', 'Camila, hotel', 'Lic. Vargas', 'Doña Mireya', 'Rubén, cajero', 'El Capitán', 'Huésped VIP', 'Don Tobías', 'Crupier Renata', 'Papo', 'Marisol'].forEach(pushName);
    }
    return names.slice(0, limit);
  }

  function publishSocialPost(author, text, district) {
    if (typeof LIFE !== 'undefined' && S.life && Array.isArray(S.life.posts)) {
      S.life.posts.unshift({
        id: `pat_${S.d || 1}_${S.life.posts.length + 1}`,
        author,
        d: S.d || 1,
        t: S.t || 720,
        dist: district || 'barrio',
        text,
        likes: 4 + Math.floor(Math.random() * 14),
        liked: false
      });
      if (S.life.posts.length > 60) S.life.posts.length = 60;
    }
  }

  function legacyRank() {
    const p = ensure();
    const activeWorks = Object.values(p.civicWorks).filter(w => w.status === 'active').length;
    const score = Math.round(p.totalSpent / 500) + activeWorks * 25 + p.partiesHosted * 6 + p.tournamentsSponsored * 10;
    if (score >= 220) return { score, title: '👑 Leyenda de Isla Cero', next: null };
    if (score >= 120) return { score, title: '🏛️ Mecenas de la Isla', next: 220 };
    if (score >= 55) return { score, title: '🌟 Padrino del Barrio', next: 120 };
    if (score >= 15) return { score, title: '🤝 Anfitrión Reconocido', next: 55 };
    return { score, title: '🌱 Vecino en Ascenso', next: 15 };
  }

  // =========================================================================
  // PILAR 1A: COROS Y FIESTAS PRIVADAS EN TUS PROPIEDADES
  // =========================================================================
  function ownedProperties() {
    if (typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
      const h = HOME.ensure();
      return Object.values(h.props || {}).filter(pr => pr && (pr.role === 'owner' || pr.role === 'tenant'));
    }
    return [];
  }

  function hostParty(propId, tierId, extraIds = [], rng = Math.random) {
    const p = ensure();
    const tier = PARTY_TIERS[tierId];
    if (!tier) return { ok: false, msg: 'Tipo de fiesta no válido.' };

    let prop = null;
    if (typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
      const h = HOME.ensure();
      prop = h.props[propId];
      if (!prop || !['owner', 'tenant'].includes(prop.role)) {
        return { ok: false, msg: 'Necesitas una vivienda propia o alquilada para organizar una fiesta.' };
      }
      if (tierId === 'gala_villa' && prop.role !== 'owner') {
        return { ok: false, msg: 'La Gala VIP requiere ser propietario de la vivienda.' };
      }
    }

    const pid = prop ? prop.id : (propId || 'casa_barrio');
    if (p.lastPartyDayByProp[pid] === (S.d || 1)) {
      return { ok: false, msg: 'Ya organizaste una fiesta hoy en esta vivienda. Espera hasta mañana.' };
    }

    const validExtras = (Array.isArray(extraIds) ? extraIds : []).map(id => PARTY_EXTRAS[id]).filter(Boolean);
    const totalCost = tier.cost + validExtras.reduce((sum, e) => sum + e.cost, 0);
    const paid = paySmart(totalCost, `Fiesta: ${tier.n}`);
    if (!paid.ok) return paid;

    const guestCount = tier.guestsMin + Math.floor(rng() * (tier.guestsMax - tier.guestsMin + 1));
    const guests = candidateNpcs(guestCount);
    const repMult = validExtras.reduce((m, e) => m * (e.repMult || 1), 1);
    const relGain = tier.relGain + validExtras.reduce((s, e) => s + (e.relBonus || 0), 0);
    const energyBonus = validExtras.reduce((s, e) => s + (e.energyBonus || 0), 0);

    // Actualizar afinidad con cada invitado
    guests.forEach(nm => {
      if (typeof LIFE !== 'undefined' && typeof LIFE.adjustRel === 'function') {
        LIFE.adjustRel('Jugador', nm, relGain);
      } else if (S.rel) {
        S.rel[nm] = Math.min(100, (Number(S.rel[nm]) || 0) + relGain);
      }
    });

    // Actualizar vivienda (visitantes y limpieza)
    const dist = prop ? prop.dist : 'barrio';
    if (prop) {
      prop.visitors = guests.slice(0, 8);
      prop.cleanliness = Math.max(15, (Number(prop.cleanliness) || 85) - tier.mess);
    }

    // Energía del jugador si contrató catering
    if (energyBonus && Number.isFinite(S.e)) {
      S.e = Math.min(100, S.e + energyBonus);
    }

    // Reputación y honor
    applyReputation({
      barrio: Math.round(tier.repBarrio * repMult),
      amigos: Math.round(tier.repAmigos * repMult),
      comercio: Math.round(tier.repComercio * repMult),
      digital: Math.round(tier.repDigital * repMult)
    }, tier.honG, tier.honC);

    // Riesgo de queja por ruido nocturno (si es >= 21:00 y sin permiso/seguridad)
    const hour = (Number(S.t) || 720) / 60;
    const hasPermit = validExtras.some(e => e.noiseClear);
    const rawNoise = tier.noiseRisk + validExtras.reduce((s, e) => s + (e.noiseDelta || 0), 0);
    const isNight = hour >= 21 || hour < 5;
    let fineApplied = 0;
    if (isNight && !hasPermit && rng() < rawNoise) {
      fineApplied = tierId === 'gala_villa' ? 250 : tierId === 'fiesta_casa' ? 120 : 60;
      S.fines = (Number(S.fines) || 0) + fineApplied;
    }

    // Publicaciones sociales y noticias
    const hostName = S.playerName || 'Alex';
    const propName = prop ? prop.n : 'tu vivienda';
    if (guests[0]) {
      publishSocialPost(guests[0], `¡Qué nivel el ${tier.n.toLowerCase()} de ${hostName} en ${propName}! Se prendió ${distName(dist)}.`, dist);
    }
    if (tierId === 'gala_villa' && typeof LIFE !== 'undefined' && typeof LIFE.publishArticle === 'function') {
      LIFE.publishArticle('social', `Gala VIP de ${hostName} en ${propName}`, `${guests.length} invitados disfrutaron de música en vivo y barra abierta en ${distName(dist)}.`, `party_${S.d || 1}_${pid}`);
    }
    if (typeof news === 'function') {
      news(`${tier.ic} ${hostName} organizó «${tier.n}» en ${propName} con ${guests.length} invitados.${fineApplied ? ` Hubo queja por ruido nocturno (multa ${fmt(fineApplied)}).` : ''}`);
    }

    p.partiesHosted += 1;
    p.lastPartyDayByProp[pid] = S.d || 1;
    p.activeParty = { propId: pid, tierId, day: S.d || 1, guests, fineApplied };
    recordHistory(p, 'fiesta', `${tier.n} (${propName})`, totalCost, `${guests.length} invitados · +${relGain} afinidad${fineApplied ? ` · Multa ruido ${fmt(fineApplied)}` : ''}`);

    if (typeof save === 'function') save();
    return {
      ok: true,
      cost: totalCost,
      guests,
      relGain,
      fineApplied,
      msg: `${tier.ic} ¡${tier.n} en ${propName} completada! Asistieron ${guests.length} personas (+${relGain} afinidad con cada una). Pagado: ${fmt(totalCost)} (${paid.source}).${fineApplied ? ` ⚠️ La policía dejó una multa por ruido nocturno de ${fmt(fineApplied)}.` : ''}`
    };
  }

  // =========================================================================
  // PILAR 1B: PATROCINIO DE TORNEOS DE DOMINÓ Y BETAS
  // =========================================================================
  function sponsorTournament(tierId, playerJoins = true, rng = Math.random, matchBonus = 0) {
    const p = ensure();
    const tier = TOURNAMENT_TIERS[tierId];
    if (!tier) return { ok: false, msg: 'Torneo no válido.' };
    if (p.lastTournamentDay === (S.d || 1)) {
      return { ok: false, msg: 'Ya patrocinaste un torneo hoy. Espera hasta mañana para organizar otro.' };
    }

    const paid = paySmart(tier.cost, `Torneo: ${tier.n}`);
    if (!paid.ok) return paid;

    const npcPool = candidateNpcs(tier.entrants);
    const hostName = S.playerName || 'Alex';
    const entrants = npcPool.map(name => ({
      name,
      isPlayer: false,
      score: 40 + rng() * 60
    }));

    if (playerJoins) {
      let bonus = 0;
      if (tier.kind === 'domino') {
        const wins = Number(S.carib && S.carib.domino && S.carib.domino.wins) || 0;
        bonus = Math.min(25, wins * 3);
      } else if (tier.kind === 'betta') {
        const fish = (S.carib && S.carib.bettas && Array.isArray(S.carib.bettas.owned)) ? S.carib.bettas.owned : [];
        const bestStr = fish.reduce((mx, f) => Math.max(mx, Number(f.str) || 0), 0);
        bonus = Math.min(28, bestStr * 0.7);
      }
      entrants.push({ name: hostName, isPlayer: true, score: 44 + bonus + (Number(matchBonus) || 0) + rng() * 58 });
    }

    entrants.sort((a, b) => b.score - a.score);
    const podium = entrants.slice(0, 3);
    const shares = [0.60, 0.25, 0.15];
    let playerPrize = 0;

    podium.forEach((entry, idx) => {
      const prize = Math.round(tier.prizePool * shares[idx]);
      entry.prize = prize;
      if (entry.isPlayer) {
        playerPrize = prize;
        S.m = (Number(S.m) || 0) + prize;
      } else if (typeof LIFE !== 'undefined' && typeof LIFE.economicRecord === 'function') {
        const rec = LIFE.economicRecord(entry.name);
        if (rec) rec.cash = (Number(rec.cash) || 0) + prize;
      }
    });

    applyReputation({
      barrio: tier.repBarrio,
      amigos: tier.repAmigos,
      comercio: tier.repComercio,
      digital: tier.repDigital
    }, tier.honG, tier.honC);

    const winner = podium[0];
    publishSocialPost(winner.isPlayer ? (podium[1]?.name || 'Doña Rosa') : winner.name, `¡Histórico ${tier.n} patrocinado por ${hostName}! Campeón: ${winner.name} (${fmt(winner.prize)}).`, 'barrio');
    if (typeof LIFE !== 'undefined' && typeof LIFE.publishArticle === 'function') {
      LIFE.publishArticle('deportes', `${tier.n}: triunfo de ${winner.name}`, `${hostName} patrocinó la bolsa de ${fmt(tier.prizePool)} con ${entrants.length} participantes.`, `tourn_${S.d || 1}_${tierId}`);
    }
    if (typeof news === 'function') {
      news(`${tier.ic} ${tier.n} (patrocinado por ${hostName}): 1.º ${podium[0].name}, 2.º ${podium[1].name}, 3.º ${podium[2].name}.`);
    }

    p.tournamentsSponsored += 1;
    p.lastTournamentDay = S.d || 1;
    recordHistory(p, 'torneo', tier.n, tier.cost, `Campeón: ${winner.name}${playerPrize ? ` · Ganaste ${fmt(playerPrize)}` : ''}`);

    if (typeof save === 'function') save();
    return {
      ok: true,
      cost: tier.cost,
      podium,
      playerPrize,
      msg: `${tier.ic} ¡${tier.n} celebrado! Podio: 🥇 ${podium[0].name} (${fmt(podium[0].prize)}), 🥈 ${podium[1].name}, 🥉 ${podium[2].name}.${playerPrize ? ` ¡Además ganaste ${fmt(playerPrize)} en el podio!` : ''}`
    };
  }

  // =========================================================================
  // PILAR 2: MECENAZGO E INFRAESTRUCTURA COMUNITARIA
  // =========================================================================
  function workKey(district, workId) {
    return `${district}:${workId}`;
  }

  function fundCivicWork(district, workId) {
    const p = ensure();
    const def = CIVIC_WORKS[workId];
    if (!def) return { ok: false, msg: 'Obra comunitaria no encontrada.' };
    if (!DISTRICT_LABELS[district]) return { ok: false, msg: 'Distrito no válido.' };

    const key = workKey(district, workId);
    const existing = p.civicWorks[key];
    if (existing && existing.status === 'building') {
      return { ok: false, msg: `${def.n} en ${distName(district)} ya está en construcción (${existing.daysDone}/${existing.daysReq} días).` };
    }
    if (existing && existing.status === 'active') {
      return { ok: false, msg: `${def.n} ya está inaugurada en ${distName(district)}.` };
    }

    const paid = paySmart(def.cost, `Obra comunitaria: ${def.n} (${distName(district)})`);
    if (!paid.ok) return paid;

    p.civicWorks[key] = {
      id: key,
      workId,
      district,
      status: 'building',
      daysDone: 0,
      daysReq: def.days,
      startedD: S.d || 1,
      completedD: 0,
      health: 100,
      totalInvested: def.cost
    };

    const hostName = S.playerName || 'Alex';
    if (typeof news === 'function') {
      news(`${def.ic} ${hostName} financió «${def.n}» en ${distName(district)} (${fmt(def.cost)} · ${def.days} días de obra).`);
    }
    if (typeof LIFE !== 'undefined' && typeof LIFE.publishArticle === 'function') {
      LIFE.publishArticle('comunidad', `Inician obras de ${def.n} en ${distName(district)}`, `El mecenazgo de ${hostName} aportó ${fmt(def.cost)} para transformar el sector.`, `civic_start_${key}`);
    }
    recordHistory(p, 'obra', `${def.n} · ${distName(district)}`, def.cost, `En construcción (${def.days} días)`);

    if (typeof save === 'function') save();
    return {
      ok: true,
      key,
      cost: def.cost,
      msg: `${def.ic} ¡Obra financiada! ${def.n} en ${distName(district)} estará lista en ${def.days} días (pagado ${fmt(def.cost)} desde ${paid.source}).`
    };
  }

  function donateCommunity(district, tierId) {
    const p = ensure();
    const tier = DONATION_TIERS.find(t => t.id === tierId);
    if (!tier) return { ok: false, msg: 'Donación no válida.' };
    if (!DISTRICT_LABELS[district]) return { ok: false, msg: 'Distrito no válido.' };

    const paid = paySmart(tier.cost, `Donación: ${tier.n} (${distName(district)})`);
    if (!paid.ok) return paid;

    p.donationsTotal += tier.cost;
    // También repara al 100% obras comunitarias del distrito
    Object.values(p.civicWorks).forEach(w => {
      if (w.district === district && w.status === 'active') w.health = 100;
    });

    applyReputation({ barrio: tier.repBarrio, amigos: Math.round(tier.repBarrio * 0.6), digital: Math.round(tier.repBarrio * 0.4) }, tier.honG, 0);
    const hostName = S.playerName || 'Alex';
    publishSocialPost(candidateNpcs(1)[0] || 'Doña Rosa', `Gracias a ${hostName} por aportar ${fmt(tier.cost)} en ${tier.n} para ${distName(district)}. ¡Así sí se apoya al barrio!`, district);
    if (typeof news === 'function') {
      news(`${tier.ic} ${hostName} donó ${fmt(tier.cost)} a «${tier.n}» en ${distName(district)}.`);
    }
    recordHistory(p, 'donacion', `${tier.n} · ${distName(district)}`, tier.cost, `+${tier.repBarrio} reputación comunitaria`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      cost: tier.cost,
      msg: `${tier.ic} ¡Donación registrada! ${tier.n} en ${distName(district)} (-${fmt(tier.cost)}). Los vecinos celebran tu aporte.`
    };
  }

  // Consultas sistémicas para INFRA, VEH_WORLD y clínica
  function districtBoosts(district) {
    const p = ensure();
    const res = {
      powerKw: 0,
      preventsRollingCut: false,
      waterLpm: 0,
      minPressure: 0,
      qualityBoost: 0,
      upgradesSurface: false,
      crimeReduction: 0,
      moraleBoost: 0,
      energyRegen: 0,
      medDiscount: 0,
      activeCount: 0
    };
    for (const w of Object.values(p.civicWorks)) {
      if (w.district !== district || w.status !== 'active') continue;
      const def = CIVIC_WORKS[w.workId];
      if (!def) continue;
      res.activeCount += 1;
      if (def.powerKw) res.powerKw += def.powerKw;
      if (def.preventsRollingCut) res.preventsRollingCut = true;
      if (def.waterLpm) res.waterLpm += def.waterLpm;
      if (def.minPressure) res.minPressure = Math.max(res.minPressure, def.minPressure);
      if (def.qualityBoost) res.qualityBoost += def.qualityBoost;
      if (def.upgradesSurface) res.upgradesSurface = true;
      if (def.crimeReduction) res.crimeReduction = Math.min(0.6, res.crimeReduction + def.crimeReduction);
      if (def.moraleBoost) res.moraleBoost += def.moraleBoost;
      if (def.energyRegen) res.energyRegen += def.energyRegen;
      if (def.medDiscount) res.medDiscount = Math.max(res.medDiscount, def.medDiscount);
    }
    return res;
  }

  function globalMedicalDiscount() {
    const p = ensure();
    for (const w of Object.values(p.civicWorks)) {
      if (w.status === 'active' && w.workId === 'clinica_movil') return CIVIC_WORKS.clinica_movil.medDiscount;
    }
    return 0;
  }

  function hasAsphaltUpgrade(district) {
    return districtBoosts(district).upgradesSurface;
  }

  // Avance diario (obras en construcción + bonos de parque comunitario)
  function dailyTick() {
    const p = ensure();
    const curD = (typeof S !== 'undefined' && S.d) ? S.d : 1;
    if (curD <= p.lastDailyD) return;
    const elapsed = curD - p.lastDailyD;
    p.lastDailyD = curD;

    const hostName = (typeof S !== 'undefined' && S.playerName) || 'Alex';
    for (const w of Object.values(p.civicWorks)) {
      if (w.status !== 'building') continue;
      w.daysDone += elapsed;
      if (w.daysDone >= w.daysReq) {
        w.daysDone = w.daysReq;
        w.status = 'active';
        w.completedD = curD;
        const def = CIVIC_WORKS[w.workId];
        if (def) {
          applyReputation({ barrio: def.repBarrio || 0, amigos: def.repAmigos || 0, comercio: def.repComercio || 0, digital: 8 }, def.honG || 0, 0);
          if (typeof news === 'function') {
            news(`🎉 ¡Inaugurada ${def.n} en ${distName(w.district)}! Financiada por ${hostName}.`);
          }
          if (typeof LIFE !== 'undefined' && typeof LIFE.publishArticle === 'function') {
            LIFE.publishArticle('comunidad', `Inauguran ${def.n} en ${distName(w.district)}`, `La obra financiada por ${hostName} ya opera en beneficio de todo el sector.`, `civic_done_${w.id}`);
          }
          publishSocialPost(candidateNpcs(1)[0] || 'Doña Rosa', `¡Por fin inauguraron ${def.n} en ${distName(w.district)}! Respeto total para ${hostName}.`, w.district);
        }
      }
    }

    if (p.activeParty && p.activeParty.day < curD) {
      p.activeParty = null;
    }
  }

  function tick() {
    if (typeof S === 'undefined') return;
    const p = ensure();
    if ((S.d || 1) > p.lastDailyD) dailyTick();
  }

  // =========================================================================
  // INTERFAZ EN CERO-TEL ("👑 Legado y Eventos")
  // =========================================================================
  function openApp(tab = 'resumen', district = 'barrio', notice = '') {
    const p = ensure();
    const rank = legacyRank();
    const funds = totalAvailableFunds();
    const activeWorks = Object.values(p.civicWorks).filter(w => w.status === 'active');
    const buildingWorks = Object.values(p.civicWorks).filter(w => w.status === 'building');

    const tabs = [
      ['resumen', '👑 Legado'],
      ['fiestas', '🎉 Fiestas'],
      ['torneos', '🏆 Torneos'],
      ['obras', '⚡ Mecenazgo']
    ];
    const tabBar = `<div style="display:flex;gap:4px;margin:8px 0;flex-wrap:wrap">${tabs.map(([id, lb]) => `<button type="button" class="store-back" style="margin:0;padding:5px 9px;${tab === id ? 'background:var(--acc);color:#fff;border-color:var(--acc)' : ''}" data-pat-tab="${id}">${lb}</button>`).join('')}</div>`;

    let bodyHtml = '';
    const actions = [];

    if (tab === 'resumen') {
      const histHtml = p.history.length
        ? p.history.slice(0, 6).map(h => `<div style="padding:4px 0;border-bottom:1px solid var(--bd);font-size:11px"><b>Día ${h.day} · ${esc(h.title)}</b> <span style="color:#f59e0b">-${fmt(h.cost)}</span><div style="color:var(--mut)">${esc(h.summary)}</div></div>`).join('')
        : '<div style="font-size:11px;color:var(--mut)">Aún no has organizado eventos ni financiado obras comunitarias.</div>';
      bodyHtml = `<div class="card"><h4><span>${esc(rank.title)}</span><span>Índice ${rank.score}</span></h4><div style="font-size:11px;color:var(--mut)">Invertido en la isla: <b>${fmt(p.totalSpent)}</b> · Fiestas: <b>${p.partiesHosted}</b> · Torneos: <b>${p.tournamentsSponsored}</b> · Obras activas: <b>${activeWorks.length}</b>${buildingWorks.length ? ` (${buildingWorks.length} en obra)` : ''}</div></div>`
        + `<div class="card"><h4>📜 Historial reciente</h4>${histHtml}</div>`;
      actions.push(
        { ic: '🎉', lb: 'Organizar Coro o Fiesta', sub: 'Invita vecinos y amigos a tu casa o villa', price: 'Abrir', fn: () => { openApp('fiestas', district); return ''; } },
        { ic: '🏆', lb: 'Patrocinar Torneo', sub: 'Dominó o Peces Betta con premios reales', price: 'Abrir', fn: () => { openApp('torneos', district); return ''; } },
        { ic: '⚡', lb: 'Financiar Obras Comunitarias', sub: 'Plantas solares, cisternas, asfaltado y parques', price: 'Abrir', fn: () => { openApp('obras', district); return ''; } }
      );
    } else if (tab === 'fiestas') {
      const props = ownedProperties();
      const targetProp = props[0];
      if (!targetProp) {
        bodyHtml = `<div class="card"><b>🏠 Sin vivienda activa</b><div style="font-size:11px;color:var(--mut);margin-top:4px">Alquila un cuarto o compra una casa/villa para poder organizar fiestas y coros.</div></div>`;
      } else {
        bodyHtml = `<div class="card"><b>📍 Sede principal: ${esc(targetProp.n)}</b><div style="font-size:11px;color:var(--mut);margin-top:4px">Las fiestas traen invitados reales, suben afinidad y generan publicaciones en la red social.</div></div>`;
        Object.values(PARTY_TIERS).forEach(t => {
          actions.push({
            ic: t.ic,
            lb: `${t.n} (${targetProp.n})`,
            sub: t.desc,
            price: fmt(t.cost),
            stay: 1,
            fn: () => hostParty(targetProp.id, t.id, []).msg
          });
          actions.push({
            ic: '🛡️',
            lb: `${t.n} + Permiso y Catering`,
            sub: 'Sin riesgo de multa por ruido + afinidad y energía extra',
            price: fmt(t.cost + PARTY_EXTRAS.seguridad_permiso.cost + PARTY_EXTRAS.catering_premium.cost),
            stay: 1,
            fn: () => hostParty(targetProp.id, t.id, ['seguridad_permiso', 'catering_premium']).msg
          });
        });
      }
    } else if (tab === 'torneos') {
      bodyHtml = `<div class="card"><b>🏆 Patrocinio Deportivo y Cultural</b><div style="font-size:11px;color:var(--mut);margin-top:4px">Pon la bolsa de premios, participa si quieres y gana cobertura en Diario Cero.</div></div>`;
      Object.values(TOURNAMENT_TIERS).forEach(t => {
        actions.push({
          ic: t.ic,
          lb: `${t.n} (Participar y Patrocinar)`,
          sub: t.kind === 'domino' ? `${t.desc} · Juega la mano decisiva en mesa.` : t.desc,
          price: fmt(t.cost),
          stay: t.kind === 'domino' && typeof DOMINO !== 'undefined' && typeof document !== 'undefined' && document.body ? 0 : 1,
          fn: () => {
            if (t.kind === 'domino' && typeof DOMINO !== 'undefined' && typeof document !== 'undefined' && document.body) {
              const pCur = ensure();
              if (pCur.lastTournamentDay === (S.d || 1)) return 'Ya patrocinaste un torneo hoy. Espera hasta mañana para organizar otro.';
              if (totalAvailableFunds() < t.cost) return `Necesitas ${fmt(t.cost)} entre efectivo y bancos para patrocinar ${t.n}.`;
              const err = DOMINO.open(0, {
                target: 1,
                challenge(win) {
                  return sponsorTournament(t.id, true, Math.random, win ? 32 : 0).msg;
                }
              });
              if (err && typeof toast === 'function') toast(err);
              return err || '';
            }
            return sponsorTournament(t.id, true).msg;
          }
        });
      });
    } else if (tab === 'obras') {
      const distBtns = `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">${['barrio', 'ciudad', 'puerto', 'playa', 'lomas_oeste', 'ensanche_sur'].map(d => `<button type="button" class="store-back" style="margin:0;padding:4px 8px;font-size:11px;${district === d ? 'background:#0ea5e9;color:#fff;border-color:#0ea5e9' : ''}" data-pat-dist="${d}">${esc(distName(d))}</button>`).join('')}</div>`;
      const boosts = districtBoosts(district);
      bodyHtml = distBtns + `<div class="card"><h4><span>⚡ ${esc(distName(district))}</span><span>${boosts.activeCount} obras activas</span></h4><div style="font-size:11px;color:var(--mut)">Solar local: <b>+${boosts.powerKw} kW</b> · Agua local: <b>+${boosts.waterLpm} Lpm</b> · Asfaltado: <b>${boosts.upgradesSurface ? 'Sí' : 'No'}</b></div></div>`;
      Object.values(CIVIC_WORKS).forEach(w => {
        const rec = p.civicWorks[workKey(district, w.id)];
        const badge = rec ? (rec.status === 'active' ? '✅ Activa' : `🏗️ ${rec.daysDone}/${rec.daysReq}d`) : fmt(w.cost);
        actions.push({
          ic: w.ic,
          lb: w.n,
          sub: `${w.desc} (${w.days} días de obra)`,
          price: badge,
          stay: 1,
          fn: () => fundCivicWork(district, w.id).msg
        });
      });
      DONATION_TIERS.forEach(d => {
        actions.push({
          ic: d.ic,
          lb: `Donar: ${d.n}`,
          sub: `Aporte directo a ${distName(district)} (mantiene obras al 100%)`,
          price: fmt(d.cost),
          stay: 1,
          fn: () => donateCommunity(district, d.id).msg
        });
      });
    }

    const html = `<div class="storefront"><div class="store-hero"><small>PATRIMONIO Y COMUNIDAD · ISLA CERO</small><strong>👑 Legado, Eventos y Mecenazgo</strong><span>Disfruta tu fortuna armando coros, patrocinando torneos y transformando la isla.</span><div class="store-balances"><b>💳 Disponible: ${fmt(funds)}</b><b>${esc(rank.title)}</b></div>${notice ? `<div class="store-notice" role="status">${esc(notice)}</div>` : ''}</div>${tabBar}${bodyHtml}`
      + `<div class="store-list">${actions.map((a, i) => `<div class="store-entry"><button type="button" class="store-product" data-pat-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${esc(a.lb)}</strong><small>${esc(a.sub)}</small></span><span class="store-price">${esc(a.price)}</span></button></div>`).join('')}</div>`
      + `<button type="button" class="store-back" data-pat-back>← Volver al Teléfono</button></div>`;

    show({ n: '👑 Patrimonio y Comunidad', phone: 1, o: () => [] }, 'Organiza fiestas, patrocina torneos y financia obras comunitarias en Isla Cero.', html);
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#dv [data-pat-tab]').forEach(btn => btn.addEventListener('click', () => openApp(btn.dataset.patTab, district)));
    document.querySelectorAll('#dv [data-pat-dist]').forEach(btn => btn.addEventListener('click', () => openApp('obras', btn.dataset.patDist)));
    document.querySelectorAll('#dv [data-pat-act]').forEach(btn => btn.addEventListener('click', () => {
      const act = actions[Number(btn.dataset.patAct)];
      if (!act) return;
      const msg = act.fn();
      if (act.stay) {
        if (msg && typeof toast === 'function') toast(msg);
        openApp(tab, district, msg || '');
      }
    }));
    const back = document.querySelector('#dv [data-pat-back]');
    if (back) back.addEventListener('click', () => { if (typeof menu === 'function') menu('home'); });
  }

  return {
    PARTY_TIERS,
    PARTY_EXTRAS,
    TOURNAMENT_TIERS,
    CIVIC_WORKS,
    DONATION_TIERS,
    ensure,
    legacyRank,
    hostParty,
    sponsorTournament,
    fundCivicWork,
    donateCommunity,
    districtBoosts,
    globalMedicalDiscount,
    hasAsphaltUpgrade,
    dailyTick,
    tick,
    openApp
  };
})();
