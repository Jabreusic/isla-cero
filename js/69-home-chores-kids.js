// ISLA CERO — 69: HOME_LIFE — Zafacones, Trastes, Quehaceres del Hogar y Modo Niños Familiar
// Permite llevar el estado diario de trastes sucios, zafacón doméstico y oficios del hogar,
// y ofrece un Modo Niños seguro y divertido para vivir en casa de la familia, ayudar con los oficios,
// recibir mesadas (también sincronizadas por Multijugador) y disfrutar actividades y juguetes.

  function defaultHomeLife() {
  return {
    inited: 1,
    kidsMode: false,
    lockedByHost: false,
    kidGender: 'female', // 'female' (niña) | 'male' (niño)
    voiceEnabled: true,
    followParentId: '',
    parentName: 'Papá',
    familyHomeId: 'casa_barrio',
    allowanceMult: 1, // 1x, 2x, 5x
    autoAllowance: true,
    stars: 0,
    choresCompletedTotal: 0,
    allowanceEarnedTotal: 0,
    toysOwned: [],
    drawingsCount: 0,
    pendingRewards: [], // [{id, fromId, fromName, choreId, choreName, reward, day}] (lado papá en MP)
    homes: {}, // propId -> {dirtyDishes, trashFill, bedMade, floorTidy, laundryDone, plantsWatered, doneToday:[], lastDailyD}
    lastDailyD: 0
  };
}

var HOME_LIFE = (() => {
  const CHORES = {
    wash_dishes: {
      id: 'wash_dishes',
      ic: '🍽️',
      n: 'Fregar los trastes',
      baseReward: 8, // PC$800
      stars: 2,
      cleanGain: 10,
      energyCost: 4,
      desc: 'Lava los platos, vasos y ollas acumulados en el fregadero.'
    },
    take_out_trash: {
      id: 'take_out_trash',
      ic: '🗑️',
      n: 'Sacar el zafacón',
      baseReward: 10, // PC$1,000
      stars: 2,
      cleanGain: 12,
      energyCost: 5,
      desc: 'Vacía el zafacón de la casa y saca la funda de basura afuera.'
    },
    make_bed: {
      id: 'make_bed',
      ic: '🛏️',
      n: 'Tender la cama y ordenar cuarto',
      baseReward: 5, // PC$500
      stars: 1,
      cleanGain: 6,
      energyCost: 2,
      desc: 'Deja tu cama tendida, almohadas listas y juguetes recogidos.'
    },
    sweep_floor: {
      id: 'sweep_floor',
      ic: '🧹',
      n: 'Barrer y trapear la sala',
      baseReward: 10, // PC$1,000
      stars: 2,
      cleanGain: 14,
      energyCost: 5,
      desc: 'Barre el polvo y deja el piso de la casa reluciente.'
    },
    fold_laundry: {
      id: 'fold_laundry',
      ic: '👕',
      n: 'Doblar y guardar la ropa',
      baseReward: 7, // PC$700
      stars: 2,
      cleanGain: 7,
      energyCost: 3,
      desc: 'Dobla la ropa limpia y acomódala en el armario.'
    },
    water_plants: {
      id: 'water_plants',
      ic: '🪴',
      n: 'Regar las plantas y patio',
      baseReward: 6, // PC$600
      stars: 1,
      cleanGain: 6,
      energyCost: 3,
      desc: 'Echa agua fresca a las matas y mantén bonito el frente.'
    }
  };

  const KIDS_ACTIVITIES = {
    draw_paint: {
      id: 'draw_paint',
      ic: '🎨',
      n: 'Dibujar y pintar',
      energyGain: 12,
      stars: 1,
      cost: 0,
      desc: 'Haz un dibujo colorido de Isla Cero para pegarlo en la nevera.'
    },
    play_console: {
      id: 'play_console',
      ic: '🎮',
      n: 'Jugar videojuegos en casa',
      energyGain: 16,
      stars: 1,
      cost: 0,
      desc: 'Échate unas partidas divertidas en la sala.'
    },
    watch_cartoons: {
      id: 'watch_cartoons',
      ic: '📺',
      n: 'Ver muñequitos en la TV',
      energyGain: 14,
      stars: 0,
      cost: 0,
      desc: 'Relájate viendo tus programas favoritos en el sofá.'
    },
    read_story: {
      id: 'read_story',
      ic: '📚',
      n: 'Leer cuentos y hacer la tarea',
      energyGain: 6,
      stars: 2,
      cost: 0,
      desc: 'Aprende cosas nuevas y gana 2 estrellitas extra.'
    },
    play_park: {
      id: 'play_park',
      ic: '🛝',
      n: 'Jugar en el parque / patio',
      energyGain: 15,
      stars: 1,
      cost: 0,
      desc: 'Corre, salta y diviértete al aire libre.'
    },
    buy_icecream: {
      id: 'buy_icecream',
      ic: '🍦',
      n: 'Comprar helado y chucherías',
      energyGain: 15,
      hungerGain: 25,
      thirstGain: 20,
      stars: 0,
      cost: 5, // PC$500
      desc: 'Gasta un poquito de tu mesada en un rico helado tropical.'
    }
  };

  const KIDS_TOYS = [
    { id: 'peluche_caribe', ic: '🧸', n: 'Peluche Delfín Caribeño', price: 15, starsBonus: 2, desc: 'Un peluche suave para decorar tu cuarto.' },
    { id: 'set_arte', ic: '🖍️', n: 'Maletín de Arte y Acuarelas', price: 25, starsBonus: 3, desc: 'Lápices, marcadores y pinturas profesionales.' },
    { id: 'patineta_neon', ic: '🛹', n: 'Patineta Neón', price: 60, starsBonus: 4, desc: 'Brilla con colores súper geniales al rodar.' },
    { id: 'casa_munecas', ic: '🏡', n: 'Casita de Muñecas Isla Cero', price: 85, starsBonus: 5, desc: 'Con muebles en miniatura y luces.' },
    { id: 'bici_infantil', ic: '🚲', n: 'Bicicleta con Canasta', price: 120, starsBonus: 6, desc: 'Ideal para pasear por el barrio y el parque.' }
  ];

  function fmt(amount) {
    if (typeof formatPCAmount === 'function') return formatPCAmount(amount);
    return `$${Math.round(amount)}`;
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultHomeLife();
    if (!S.homeLife || typeof S.homeLife !== 'object') S.homeLife = defaultHomeLife();
    const hl = S.homeLife;
    if (!hl.homes || typeof hl.homes !== 'object') hl.homes = {};
    if (!Array.isArray(hl.toysOwned)) hl.toysOwned = [];
    if (!Array.isArray(hl.pendingRewards)) hl.pendingRewards = [];
    if (!Number.isFinite(hl.stars)) hl.stars = 0;
    if (!Number.isFinite(hl.choresCompletedTotal)) hl.choresCompletedTotal = 0;
    if (!Number.isFinite(hl.allowanceEarnedTotal)) hl.allowanceEarnedTotal = 0;
    if (!Number.isFinite(hl.allowanceMult) || hl.allowanceMult < 1) hl.allowanceMult = 1;
    if (!Number.isFinite(hl.drawingsCount)) hl.drawingsCount = 0;
    if (!hl.familyHomeId) hl.familyHomeId = 'casa_barrio';
    if (!Number.isFinite(hl.lastDailyD)) hl.lastDailyD = S.d || 1;
    hl.inited = 1;
    return hl;
  }

  function ensureHomeState(propId) {
    const hl = ensure();
    const pid = propId || activeFamilyHomeId();
    if (!hl.homes[pid]) {
      hl.homes[pid] = {
        dirtyDishes: 3,
        trashFill: 40,
        bedMade: false,
        floorTidy: false,
        laundryDone: false,
        plantsWatered: false,
        doneToday: [],
        lastDailyD: (typeof S !== 'undefined' && S.d) || 1
      };
    }
    const hs = hl.homes[pid];
    if (!Array.isArray(hs.doneToday)) hs.doneToday = [];
    if (!Number.isFinite(hs.dirtyDishes)) hs.dirtyDishes = 0;
    if (!Number.isFinite(hs.trashFill)) hs.trashFill = 0;
    return hs;
  }

  function activeFamilyHomeId() {
    const hl = ensure();
    if (typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.remoteHomeOwner === 'function') {
      for (const cand of ['villa_playa', 'apto_ciudad', 'casa_barrio', 'casa_puerto']) {
        if (MP_LOCAL.remoteHomeOwner(cand)) return cand;
      }
    }
    if (typeof HOME !== 'undefined' && typeof HOME.activePropId === 'function') {
      return HOME.activePropId() || hl.familyHomeId || 'casa_barrio';
    }
    return hl.familyHomeId || 'casa_barrio';
  }

  function isKidsMode() {
    return !!ensure().kidsMode;
  }

  function spriteScale(forKids) {
    const kid = forKids !== undefined ? !!forKids : isKidsMode();
    return kid ? 0.72 : 1.0;
  }

  function speakKid(phrase) {
    const hl = ensure();
    if (!hl.voiceEnabled || !phrase) return false;
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis && typeof SpeechSynthesisUtterance === 'function') {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(phrase));
        u.lang = 'es-ES';
        u.rate = 0.96;
        u.pitch = 1.25;
        window.speechSynthesis.speak(u);
        return true;
      }
    } catch (e) {}
    return false;
  }

  function syncKidsBodyClass() {
    if (typeof document === 'undefined') return;
    const on = isKidsMode();
    if (document.body && document.body.classList) {
      document.body.classList.toggle('kids-mode', on);
    }
  }

  function releaseFollow(force) {
    const hl = ensure();
    if (hl.handHeld && !force) return false;
    if (hl.followParentId || hl.handHeld) {
      hl.followParentId = '';
      hl.handHeld = false;
      return true;
    }
    return false;
  }

  function canSelfToggleKidsMode() {
    const hl = ensure();
    if (hl.lockedByHost) return false;
    if (typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.getState === 'function') {
      const st = MP_LOCAL.getState();
      if (st && st.role === 'guest') return false;
    }
    return true;
  }

  function applyKidAppearance(gender) {
    const hl = ensure();
    hl.kidGender = gender === 'male' ? 'male' : 'female';
    if (typeof S !== 'undefined' && S) {
      if (!S.look || typeof S.look !== 'object') S.look = {};
      S.look.gender = hl.kidGender;
      S.look.bd = 'none';
      if (hl.kidGender === 'female') {
        if (!S.look.hs || S.look.hs === 'bald' || S.look.hs === 'short') S.look.hs = 'ponytail';
        S.look.cc = '#f472b6';
      } else {
        if (!S.look.hs || S.look.hs === 'bald') S.look.hs = 'short';
        S.look.cc = '#38bdf8';
      }
    }
    if (typeof save === 'function') save();
    return hl.kidGender;
  }

  function setKidsMode(enabled, opts = {}) {
    const hl = ensure();
    if (!opts.fromHost && !canSelfToggleKidsMode()) {
      return { ok: false, kidsMode: hl.kidsMode, msg: '🔒 Solo el anfitrión (Papá) puede cambiar el Modo Niños desde su panel de Host.' };
    }
    hl.kidsMode = !!enabled;
    if (opts.fromHost) hl.lockedByHost = true;
    if (opts.parentName) hl.parentName = String(opts.parentName).trim().slice(0, 20) || 'Papá';
    if (opts.familyHomeId) hl.familyHomeId = opts.familyHomeId;
    if (opts.kidGender) hl.kidGender = opts.kidGender === 'male' ? 'male' : 'female';

    if (hl.kidsMode && typeof S !== 'undefined') {
      // Experiencia segura y libre de deudas/alquiler para jugar en familia
      S.debt = 0;
      S.fines = 0;
      S.wanted = 0;
      S.charges = [];
      S.rent = Math.max(Number(S.rent) || 0, (S.d || 1) + 999);
      if (S.home) S.home.ownBarrio = Math.max(Number(S.home.ownBarrio) || 0, 1);
      applyKidAppearance(hl.kidGender);
      if (typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
        const h = HOME.ensure();
        const famProp = h.props[hl.familyHomeId] || h.props.casa_barrio;
        if (famProp && famProp.role === 'none') {
          famProp.role = 'visitor';
          famProp.keys = true;
          famProp.unlocked = true;
        }
      }
      speakKid('¡Modo niños activado! Toca los dibujos grandes para jugar');
    } else {
      hl.followParentId = '';
    }
    syncKidsBodyClass();
    if (typeof save === 'function') save();
    return {
      ok: true,
      kidsMode: hl.kidsMode,
      msg: hl.kidsMode
        ? `🌟 ¡Modo Niños (${hl.kidGender === 'female' ? 'Niña' : 'Niño'}) activado! Ahora eres pequeñit${hl.kidGender === 'female' ? 'a' : 'o'}, tienes botones grandes con dibujos y vives en casa de ${hl.parentName}.`
        : '👤 Modo Normal restaurado.'
    };
  }

  function setAllowanceConfig(mult, autoAllowance) {
    const hl = ensure();
    if (Number.isFinite(Number(mult)) && Number(mult) >= 1) {
      hl.allowanceMult = Math.min(10, Math.round(Number(mult)));
    }
    if (typeof autoAllowance === 'boolean') {
      hl.autoAllowance = autoAllowance;
    }
    if (typeof save === 'function') save();
    return {
      ok: true,
      allowanceMult: hl.allowanceMult,
      autoAllowance: hl.autoAllowance,
      msg: `💵 Mesada configurada: ${hl.allowanceMult}× (${hl.autoAllowance ? 'entrega automática activada' : 'aprobación manual'}).`
    };
  }

  // Llamar cuando alguien cocina o come en casa para acumular trastes/basura reales
  function addMess(propId, dishes = 1, trash = 10) {
    const hs = ensureHomeState(propId);
    hs.dirtyDishes = Math.min(12, hs.dirtyDishes + Math.max(0, dishes));
    hs.trashFill = Math.min(100, hs.trashFill + Math.max(0, trash));
    return hs;
  }

  function choreReward(choreId) {
    const hl = ensure();
    const def = CHORES[choreId];
    if (!def) return 0;
    return Math.round(def.baseReward * (hl.allowanceMult || 1));
  }

  function isChorePending(propId, choreId) {
    const hs = ensureHomeState(propId);
    if (choreId === 'wash_dishes') return hs.dirtyDishes > 0;
    if (choreId === 'take_out_trash') return hs.trashFill >= 15;
    if (choreId === 'make_bed') return !hs.bedMade;
    if (choreId === 'sweep_floor') return !hs.floorTidy;
    if (choreId === 'fold_laundry') return !hs.laundryDone;
    if (choreId === 'water_plants') return !hs.plantsWatered;
    return !hs.doneToday.includes(choreId);
  }

  function doChore(propId, choreId) {
    const hl = ensure();
    const def = CHORES[choreId];
    if (!def) return { ok: false, msg: 'Oficio no encontrado.' };
    const pid = propId || activeFamilyHomeId();
    const hs = ensureHomeState(pid);

    if (!isChorePending(pid, choreId)) {
      return { ok: false, msg: `✅ «${def.n}» ya está listo por ahora.` };
    }

    // Aplicar efecto real en el hogar
    if (choreId === 'wash_dishes') {
      hs.dirtyDishes = 0;
      hs.trashFill = Math.min(100, hs.trashFill + 8);
    } else if (choreId === 'take_out_trash') {
      hs.trashFill = 0;
    } else if (choreId === 'make_bed') {
      hs.bedMade = true;
    } else if (choreId === 'sweep_floor') {
      hs.floorTidy = true;
      hs.trashFill = Math.min(100, hs.trashFill + 10);
    } else if (choreId === 'fold_laundry') {
      hs.laundryDone = true;
    } else if (choreId === 'water_plants') {
      hs.plantsWatered = true;
    }

    if (!hs.doneToday.includes(choreId)) hs.doneToday.push(choreId);

    // Subir limpieza real de HOME
    if (typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
      const pr = HOME.ensure().props[pid];
      if (pr) pr.cleanliness = Math.min(100, (Number(pr.cleanliness) || 80) + def.cleanGain);
    }

    // Energía (en Modo Niños cansa muy poquito)
    if (typeof S !== 'undefined' && Number.isFinite(S.e)) {
      const costE = hl.kidsMode ? Math.max(1, Math.floor(def.energyCost / 2)) : def.energyCost;
      S.e = Math.max(10, S.e - costE);
    }
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'work', 1.4);

    hl.stars += def.stars;
    hl.choresCompletedTotal += 1;

    const reward = choreReward(choreId);
    let paidNow = 0;
    let notifiedParent = false;

    // En multijugador: avisar a papá/anfitrión para que vea el oficio y dé la mesada
    const mpConnected = typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.getState === 'function' && MP_LOCAL.getState().count > 0;
    if (mpConnected && typeof MP_LOCAL.notifyChoreDone === 'function') {
      MP_LOCAL.notifyChoreDone(pid, choreId, def.n, reward);
      notifiedParent = true;
    }

    // Si está en Modo Niños y juega sola (o mesada local automática sin host MP), recibe su mesada al instante
    if (hl.kidsMode && !mpConnected && reward > 0 && typeof S !== 'undefined') {
      S.m = (Number(S.m) || 0) + reward;
      paidNow = reward;
      hl.allowanceEarnedTotal += reward;
      if (typeof syncCashState === 'function') syncCashState();
    }

    if (typeof save === 'function') save();
    return {
      ok: true,
      choreId,
      starsGained: def.stars,
      reward,
      paidNow,
      notifiedParent,
      msg: `${def.ic} ¡Completaste «${def.n}»! (+${def.stars} ⭐)${paidNow ? ` · Recibiste ${fmt(paidNow)} de mesada.` : notifiedParent ? ` · Se avisó a la sala para tu mesada (${fmt(reward)}).` : ' · La casa quedó más limpia.'}`
    };
  }

  // Recibido por el papá/anfitrión en multijugador cuando una hija completa un oficio
  function onRemoteChoreDone(packet) {
    const hl = ensure();
    if (!packet || !packet.fromId || !packet.choreName) return null;
    const reward = Math.max(1, Math.round(Number(packet.reward) || choreReward(packet.choreId) || 8));

    // Sincronizar también limpieza local si el oficio fue en nuestra casa
    if (packet.propId) {
      const hs = ensureHomeState(packet.propId);
      if (packet.choreId === 'wash_dishes') hs.dirtyDishes = 0;
      else if (packet.choreId === 'take_out_trash') hs.trashFill = 0;
      else if (packet.choreId === 'make_bed') hs.bedMade = true;
      else if (packet.choreId === 'sweep_floor') hs.floorTidy = true;
      else if (packet.choreId === 'fold_laundry') hs.laundryDone = true;
      else if (packet.choreId === 'water_plants') hs.plantsWatered = true;
    }

    // Si el papá tiene mesada automática activa y no está en modo niños, paga al instante por MP_LOCAL
    if (!hl.kidsMode && hl.autoAllowance && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendCash === 'function') {
      const res = MP_LOCAL.sendCash(packet.fromId, reward, 'auto');
      if (typeof toast === 'function') {
        toast(`🌟 ${packet.fromName} hizo «${packet.choreName}» · Mesada enviada: ${fmt(reward)}`);
      }
      return { autoPaid: true, msg: res };
    }

    // Si no, queda pendiente en el tablero de familia para aprobar con 1 clic
    const entry = {
      id: `rew_${Date.now()}_${hl.pendingRewards.length + 1}`,
      fromId: packet.fromId,
      fromName: packet.fromName || 'Hija',
      choreId: packet.choreId,
      choreName: packet.choreName,
      reward,
      day: (typeof S !== 'undefined' && S.d) || 1
    };
    hl.pendingRewards.unshift(entry);
    if (hl.pendingRewards.length > 15) hl.pendingRewards.length = 15;
    if (typeof toast === 'function') {
      toast(`🌟 ${entry.fromName} completó «${entry.choreName}»! Abre 🏠 Familia para darle su mesada (${fmt(reward)}).`);
    }
    if (typeof save === 'function') save();
    return { autoPaid: false, entry };
  }

  function payPendingReward(rewardId) {
    const hl = ensure();
    const idx = hl.pendingRewards.findIndex(r => r.id === rewardId);
    if (idx < 0) return { ok: false, msg: 'Recompensa ya atendida.' };
    const entry = hl.pendingRewards[idx];
    if (typeof MP_LOCAL === 'undefined' || typeof MP_LOCAL.sendCash !== 'function') {
      return { ok: false, msg: 'Multijugador no disponible.' };
    }
    const res = MP_LOCAL.sendCash(entry.fromId, entry.reward, 'auto');
    if (/Fondos insuficientes|Saldo insuficiente|no conectado/i.test(res)) {
      return { ok: false, msg: res };
    }
    hl.pendingRewards.splice(idx, 1);
    if (typeof save === 'function') save();
    return { ok: true, msg: `💛 Mesada pagada a ${entry.fromName} por «${entry.choreName}»: ${res}` };
  }

  // Actividades divertidas de Modo Niños
  function doKidsActivity(actId) {
    const hl = ensure();
    const act = KIDS_ACTIVITIES[actId];
    if (!act) return { ok: false, msg: 'Actividad no encontrada.' };
    if (act.cost > 0) {
      if ((Number(S.m) || 0) < act.cost) {
        return { ok: false, msg: `Necesitas ${fmt(act.cost)} de tu mesada. ¡Haz un oficio en casa para ganarla!` };
      }
      S.m -= act.cost;
      if (typeof syncCashState === 'function') syncCashState();
    }
    if (typeof S !== 'undefined') {
      if (act.energyGain && Number.isFinite(S.e)) S.e = Math.min(100, S.e + act.energyGain);
      if (act.hungerGain && Number.isFinite(S.h)) S.h = Math.min(100, S.h + act.hungerGain);
      if (act.thirstGain && Number.isFinite(S.thirst)) S.thirst = Math.min(100, S.thirst + act.thirstGain);
    }
    if (act.stars) hl.stars += act.stars;
    if (actId === 'draw_paint') hl.drawingsCount += 1;
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.5);
    if (typeof save === 'function') save();
    return {
      ok: true,
      msg: `${act.ic} ¡Qué divertido! ${act.n}${act.stars ? ` (+${act.stars} ⭐)` : ''}${act.cost ? ` (-${fmt(act.cost)})` : ''}.`
    };
  }

  function buyToy(toyId) {
    const hl = ensure();
    const toy = KIDS_TOYS.find(t => t.id === toyId);
    if (!toy) return { ok: false, msg: 'Juguete no encontrado.' };
    if (hl.toysOwned.includes(toyId)) return { ok: false, msg: `Ya tienes ${toy.n} en tu colección.` };
    if ((Number(S.m) || 0) < toy.price) {
      return { ok: false, msg: `Te faltan ${fmt(toy.price - (Number(S.m) || 0))} para comprar ${toy.n}. ¡Ayuda con los oficios!` };
    }
    S.m -= toy.price;
    hl.toysOwned.push(toyId);
    hl.stars += toy.starsBonus;
    if (typeof syncCashState === 'function') syncCashState();
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.8);
    if (typeof save === 'function') save();
    return { ok: true, msg: `${toy.ic} ¡Compraste ${toy.n} con tu mesada! (+${toy.starsBonus} ⭐)` };
  }

  function dailyTick() {
    const hl = ensure();
    const curD = (typeof S !== 'undefined' && S.d) ? S.d : 1;
    if (curD <= hl.lastDailyD) return;
    const elapsed = Math.min(5, curD - hl.lastDailyD);
    hl.lastDailyD = curD;

    Object.keys(hl.homes).forEach(pid => {
      const hs = hl.homes[pid];
      hs.dirtyDishes = Math.min(12, (hs.dirtyDishes || 0) + 2 * elapsed);
      hs.trashFill = Math.min(100, (hs.trashFill || 0) + 22 * elapsed);
      hs.bedMade = false;
      hs.floorTidy = false;
      hs.laundryDone = false;
      hs.plantsWatered = false;
      hs.doneToday = [];
      hs.lastDailyD = curD;
      // Si el zafacón está desbordado o hay demasiados trastes, baja un poco la limpieza del hogar
      if ((hs.trashFill >= 85 || hs.dirtyDishes >= 8) && typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
        const pr = HOME.ensure().props[pid];
        if (pr) pr.cleanliness = Math.max(20, (Number(pr.cleanliness) || 80) - 8);
      }
    });

    if (hl.kidsMode && typeof S !== 'undefined') {
      S.rent = Math.max(Number(S.rent) || 0, curD + 999);
    }
    syncKidsBodyClass();
  }

  // Ayudas recibidas desde el papá/mamá en Multijugador (bañar, dar de comer, dormir, curar, abrazar, llevar de la mano)
  // Diversión enviada por el Host adulto (fiesta de burbujas, helado, sorpresa, carrera)
  function onHostFun(packet) {
    const hl = ensure();
    if (!packet || !packet.kind) return { ok: false };
    const parent = packet.fromName || hl.parentName || 'Papá';
    const kind = packet.kind;
    let msg = '';
    let voice = '';

    if (kind === 'confetti_party') {
      hl.stars += 2;
      if (typeof S !== 'undefined' && Number.isFinite(S.e)) S.e = Math.min(100, S.e + 18);
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'dance', 2.8);
      msg = `🎈✨ ¡Fiesta de burbujas y baile con ${parent}! (+2 ⭐)`;
      voice = `¡Fiesta y baile con ${parent}!`;
    } else if (kind === 'give_treat') {
      if (typeof S !== 'undefined') {
        S.h = Math.min(100, (Number(S.h) || 60) + 35);
        S.thirst = Math.min(100, (Number(S.thirst) || 60) + 30);
      }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'eat', 1.8);
      msg = `🍦 ¡${parent} te regaló un helado tropical delicioso!`;
      voice = `¡Qué rico! ${parent} te regaló un helado`;
    } else if (kind === 'give_surprise') {
      hl.stars += 3;
      const unowned = KIDS_TOYS.find(t => !hl.toysOwned.includes(t.id));
      if (unowned) {
        hl.toysOwned.push(unowned.id);
        msg = `🎁✨ ¡Sorpresa de ${parent}! Te regaló: ${unowned.ic} ${unowned.n} (+3 ⭐)`;
        voice = `¡Sorpresa! ${parent} te regaló un juguete nuevo`;
      } else {
        if (typeof S !== 'undefined') S.m = (Number(S.m) || 0) + 10;
        if (typeof syncCashState === 'function') syncCashState();
        msg = `🎁✨ ¡Sorpresa dorada de ${parent}! +${fmt(10)} y +3 ⭐`;
        voice = `¡Sorpresa mágica de ${parent}!`;
      }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 2.0);
    } else if (kind === 'mini_race') {
      if (typeof S !== 'undefined' && Number.isFinite(packet.x) && Number.isFinite(packet.z)) {
        S.task = { k: 'guide', t: `🏁 ¡Corre hasta ${parent}!`, destN: parent, x: packet.x, z: packet.z, pay: 0 };
      }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'wave', 1.8);
      msg = `🏁 ¡Carrera! ¡Corre siguiendo la flecha hasta ${parent}!`;
      voice = `¡Carrera! Corre hasta ${parent}`;
    } else {
      return { ok: false };
    }

    if (typeof toast === 'function') toast(msg);
    if (voice) speakKid(voice);
    if (typeof save === 'function') save();
    return { ok: true, kind, msg };
  }

  function onParentCare(packet) {
    const hl = ensure();
    if (!packet || !packet.action) return { ok: false, msg: 'Acción inválida.' };
    const parent = packet.fromName || hl.parentName || 'Papá';
    const act = packet.action;
    let msg = '';
    let voice = '';

    if (act === 'feed') {
      if (typeof S !== 'undefined') { S.h = 100; S.thirst = 100; }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'eat', 1.8);
      msg = `🍽️ ¡${parent} te dio de comer y beber! Pancita llena ❤️`;
      voice = `¡Qué rico! ${parent} te dio de comer`;
    } else if (act === 'bath') {
      if (typeof S !== 'undefined') { S.y = 100; }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.8);
      msg = `🛁 ¡${parent} te bañó con burbujas! Quedaste limpiecita ✨`;
      voice = `¡Qué fresquita! ${parent} te bañó con burbujas`;
    } else if (act === 'sleep') {
      if (typeof S !== 'undefined') { S.e = 100; }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'sleep', 2.0);
      msg = `😴 ¡${parent} te acostó a descansar! Energía al 100% 🌟`;
      voice = `¡Dulces sueños! ${parent} te acostó a descansar`;
    } else if (act === 'heal') {
      if (typeof S !== 'undefined') { S.hp = 100; S.inj = ''; S.ill = ''; }
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.6);
      msg = `🩹 ¡${parent} te curó y ya estás sanita! ❤️`;
      voice = `¡Listo! ${parent} te curó`;
    } else if (act === 'hug') {
      if (typeof S !== 'undefined' && Number.isFinite(S.e)) S.e = Math.min(100, S.e + 15);
      hl.stars += 1;
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'wave', 1.8);
      msg = `🤗 ¡${parent} te dio un abrazo gigante! (+1 ⭐)`;
      voice = `¡Un abrazo grande de ${parent}!`;
    } else if (act === 'hold_hand') {
      hl.followParentId = packet.fromId || '';
      hl.handHeld = true;
      msg = `🤝 ¡${parent} te agarró de la mano!`;
      voice = `¡Vamos de la mano con ${parent}!`;
    } else if (act === 'release_hand') {
      hl.followParentId = '';
      hl.handHeld = false;
      msg = `👋 ${parent} te soltó la mano. ¡Ya puedes caminar solita!`;
      voice = 'Ya puedes caminar libremente';
    } else if (act === 'follow_toggle') {
      if (hl.followParentId && hl.followParentId === packet.fromId) {
        hl.followParentId = '';
        hl.handHeld = false;
        msg = `👋 Ya puedes caminar libremente.`;
        voice = 'Ahora puedes caminar solita';
      } else {
        hl.followParentId = packet.fromId || '';
        hl.handHeld = true;
        msg = `🤝 ¡Vas de la mano con ${parent}!`;
        voice = `¡Vamos de la mano con ${parent}!`;
      }
    } else {
      return { ok: false, msg: 'Cuidado no reconocido.' };
    }

    if (typeof toast === 'function') toast(msg);
    if (voice) speakKid(voice);
    if (typeof save === 'function') save();
    return { ok: true, action: act, msg };
  }

  // Botones visuales gigantes (sin lectura) para niños de 3 años
  let _playCycle = 0;
  function kidsQuickAction(actionId) {
    const hl = ensure();
    if (actionId === 'eat') {
      if (typeof S !== 'undefined') S.h = Math.min(100, (Number(S.h) || 60) + 40);
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'eat', 1.6);
      speakKid('¡Hora de comer! Qué rico');
      if (typeof toast === 'function') toast('🍔 ¡Ñam ñam! Qué rico');
      if (typeof save === 'function') save();
      return { ok: true, action: 'eat' };
    }
    if (actionId === 'drink') {
      if (typeof S !== 'undefined') S.thirst = Math.min(100, (Number(S.thirst) || 60) + 45);
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'eat', 1.4);
      speakKid('¡Agüita y juguito fresco!');
      if (typeof toast === 'function') toast('💧 ¡Juguito fresco!');
      if (typeof save === 'function') save();
      return { ok: true, action: 'drink' };
    }
    if (actionId === 'bath') {
      if (typeof S !== 'undefined') S.y = 100;
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.6);
      speakKid('¡A bañarse con burbujas!');
      if (typeof toast === 'function') toast('🛁 ¡Burbujas! Limpiecita ✨');
      if (typeof save === 'function') save();
      return { ok: true, action: 'bath' };
    }
    if (actionId === 'sleep') {
      if (typeof S !== 'undefined') S.e = 100;
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'sleep', 1.8);
      speakKid('¡A dormir y descansar!');
      if (typeof toast === 'function') toast('😴 ¡Descansaste súper bien! 🌟');
      if (typeof save === 'function') save();
      return { ok: true, action: 'sleep' };
    }
    if (actionId === 'play') {
      const cycle = ['draw_paint', 'play_console', 'play_park'];
      const pick = cycle[_playCycle % cycle.length];
      _playCycle += 1;
      const r = doKidsActivity(pick);
      speakKid('¡A jugar! Ganaste una estrellita');
      if (typeof toast === 'function') toast(r.msg);
      return { ok: true, action: 'play', picked: pick };
    }
    if (actionId === 'dance') {
      if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'dance', 2.4);
      if (typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendChat === 'function' && MP_LOCAL.getState && MP_LOCAL.getState().count > 0) {
        MP_LOCAL.sendChat('💃 ¡A bailar!', 'dance');
      }
      speakKid('¡A bailar!');
      if (typeof toast === 'function') toast('💃 ¡A bailar! 🎶');
      return { ok: true, action: 'dance' };
    }
    if (actionId === 'dad') {
      releaseFollow();
      if (typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.getRemotes === 'function') {
        const remotes = Object.values(MP_LOCAL.getRemotes() || {}).filter(Boolean);
        if (remotes.length && typeof MP_LOCAL.teleportToPlayer === 'function') {
          const target = remotes[0];
          const res = MP_LOCAL.teleportToPlayer(target.id);
          speakKid(`¡Llegaste con ${target.name || 'papá'}!`);
          if (typeof toast === 'function') toast(`👨 ${res}`);
          if (typeof save === 'function') save();
          return { ok: true, action: 'dad', targetId: target.id };
        }
      }
      speakKid('¡Vamos a casa!');
      if (typeof toast === 'function') toast('🏠 ¡A jugar en casa!');
      return { ok: true, action: 'dad' };
    }
    return { ok: false };
  }

  function tick(dt) {
    if (typeof S === 'undefined') return;
    const hl = ensure();
    if ((S.d || 1) > hl.lastDailyD) dailyTick();

    // En Modo Niños, nunca baja a niveles angustiantes para que pueda jugar sin estrés
    if (hl.kidsMode) {
      if (Number.isFinite(S.h) && S.h < 35) S.h = 35;
      if (Number.isFinite(S.thirst) && S.thirst < 35) S.thirst = 35;
      if (Number.isFinite(S.e) && S.e < 35) S.e = 35;
      if (Number.isFinite(S.hp) && S.hp < 80) S.hp = 80;
    }

    // Ir de la mano / seguir automáticamente a papá en multijugador
    if (hl.followParentId && dt > 0 && typeof pl !== 'undefined' && pl && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.getRemotes === 'function') {
      const parent = MP_LOCAL.getRemotes()[hl.followParentId];
      if (!parent) {
        hl.followParentId = '';
      } else {
        const curFloor = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
        if ((parent.floorId || null) !== curFloor) {
          if (parent.floorId && typeof enterFloor === 'function') enterFloor(parent.floorId);
          else if (!parent.floorId && typeof exitFloor === 'function') exitFloor();
        }
        const dx = (parent.rx || 0) - pl.x;
        const dz = (parent.rz || 0) - pl.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 2.0) {
          const step = Math.min(dist - 1.4, Math.max(0.05, 5.2 * dt));
          pl.x += (dx / dist) * step;
          pl.z += (dz / dist) * step;
          pl.fx = dx >= 0 ? 1 : -1;
          pl.mv = 1;
        }
      }
    }
  }

  // =========================================================================
  // INTERFAZ EN CERO-TEL Y MI VIVIENDA ("🏡 Hogar y Familia")
  // =========================================================================
  function openApp(tab = 'oficios', propId = '', notice = '') {
    if (typeof show !== 'function') return;
    const hl = ensure();
    const pid = propId || activeFamilyHomeId();
    const hs = ensureHomeState(pid);
    const escFn = typeof esc === 'function' ? esc : s => String(s);
    const tabs = [
      ['oficios', '🧹 Oficios'],
      ['ninos', '🌟 Modo Niños'],
      ['juguetes', '🧸 Juguetes'],
      ['familia', '👨‍👧‍👧 Familia']
    ];
    const tabBar = `<div style="display:flex;gap:4px;margin:8px 0;flex-wrap:wrap">${tabs.map(([id, lb]) => `<button type="button" class="store-back" style="margin:0;padding:5px 9px;${tab === id ? 'background:#0ea5e9;color:#fff;border-color:#38bdf8' : ''}" data-hl-tab="${id}">${lb}</button>`).join('')}</div>`;

    let bodyHtml = '';
    const actions = [];

    if (tab === 'oficios') {
      bodyHtml = `<div class="card"><h4><span>🏠 Estado de la Casa</span><span>⭐ ${hl.stars} estrellitas</span></h4><div style="font-size:11px;color:var(--mut)">🍽️ Trastes sucios: <b>${hs.dirtyDishes}</b> · 🗑️ Zafacón: <b>${hs.trashFill}%</b> · 🛏️ Cama: <b>${hs.bedMade ? 'Tendida' : 'Sin tender'}</b> · 🧹 Sala: <b>${hs.floorTidy ? 'Limpia' : 'Pendiente'}</b></div></div>`;
      Object.values(CHORES).forEach(c => {
        const pending = isChorePending(pid, c.id);
        const rew = choreReward(c.id);
        actions.push({
          ic: c.ic,
          lb: c.n,
          sub: pending ? `${c.desc} (+${c.stars} ⭐)` : '✅ ¡Listo por hoy!',
          price: pending ? fmt(rew) : 'Hecho',
          stay: pending && typeof WORK_SHIFT !== 'undefined' && typeof document !== 'undefined' && document.getElementById('workShiftHud') ? 0 : 1,
          fn: () => {
            if (pending && typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
              WORK_SHIFT.start({
                title: `${c.ic} ${c.n}`,
                subtitle: 'Haciendo oficio en casa...',
                timed: true,
                durationSec: 3.5,
                gameMinutes: 15,
                anim: 'work',
                maxRadius: 4.5,
                onComplete: () => doChore(pid, c.id).msg
              });
              return '';
            }
            return doChore(pid, c.id).msg;
          }
        });
      });
    } else if (tab === 'ninos') {
      bodyHtml = `<div class="card"><h4><span>${hl.kidsMode ? '🌟 Modo Niños ACTIVO' : '👤 Modo Normal'}</span><span>⭐ ${hl.stars} · 🎨 ${hl.drawingsCount} dibujos</span></h4><div style="font-size:11px;color:var(--mut)">${hl.kidsMode ? `Vives en casa de ${escFn(hl.parentName)} sin alquiler ni deudas. ¡Haz oficios para ganar mesada y diviértete!` : 'Activa el Modo Niños para que tus hijas vivan en tu casa, hagan oficios, reciban mesada y jueguen seguras.'}</div></div>`;
      if (canSelfToggleKidsMode()) {
        actions.push({
          ic: hl.kidsMode ? '👤' : '🌟',
          lb: hl.kidsMode ? 'Desactivar Modo Niños' : 'Activar Modo Niños (Solo / Local)',
          sub: hl.kidsMode ? 'Vuelve al modo adulto estándar' : 'En Multijugador, solo el Host decide quién es niño',
          price: hl.kidsMode ? 'Cambiar' : 'Activar',
          stay: 1,
          fn: () => setKidsMode(!hl.kidsMode).msg
        });
      } else {
        bodyHtml += `<div class="card" style="font-size:11px;color:var(--mut)">🔒 El anfitrión (${escFn(hl.parentName)}) controla el Modo Niños desde su panel de Host.</div>`;
      }
      actions.push({
        ic: hl.kidGender === 'female' ? '👧' : '👦',
        lb: hl.kidGender === 'female' ? 'Apariencia actual: 👧 Niña (cambiar a Niño)' : 'Apariencia actual: 👦 Niño (cambiar a Niña)',
        sub: 'Cambia estatura infantil, cabello y ropa colorida',
        price: hl.kidGender === 'female' ? 'Niña' : 'Niño',
        stay: 1,
        fn: () => { applyKidAppearance(hl.kidGender === 'female' ? 'male' : 'female'); return `✨ Apariencia cambiada a ${hl.kidGender === 'female' ? '👧 Niña' : '👦 Niño'}.`; }
      });
      actions.push({
        ic: hl.voiceEnabled ? '🔊' : '🔇',
        lb: `Voz hablada en botones de niños: ${hl.voiceEnabled ? 'Activada' : 'Silencio'}`,
        sub: 'Dice en voz alta qué hace cada dibujo para niños que aún no leen',
        price: hl.voiceEnabled ? 'ON' : 'OFF',
        stay: 1,
        fn: () => { hl.voiceEnabled = !hl.voiceEnabled; if (typeof save === 'function') save(); return hl.voiceEnabled ? '🔊 Voz infantil activada.' : '🔇 Voz infantil silenciada.'; }
      });
      Object.values(KIDS_ACTIVITIES).forEach(act => {
        actions.push({
          ic: act.ic,
          lb: act.n,
          sub: `${act.desc}${act.stars ? ` (+${act.stars} ⭐)` : ''}`,
          price: act.cost ? fmt(act.cost) : 'Gratis',
          stay: 1,
          fn: () => doKidsActivity(act.id).msg
        });
      });
      if (typeof FAMILY_WORLD !== 'undefined') {
        actions.unshift({
          ic: '🎡',
          lb: 'Parque Isla Mágica, Escuelita, Playa y Ropa',
          sub: 'Rueda de la fortuna, carrusel, escuelita, playa y ropita',
          price: 'Abrir',
          fn: () => { FAMILY_WORLD.openHub('parque'); return ''; }
        });
      }
    } else if (tab === 'juguetes') {
      bodyHtml = `<div class="card"><h4><span>🧸 Tienda de Juguetes</span><span>${hl.toysOwned.length}/${KIDS_TOYS.length} tuyos</span></h4><div style="font-size:11px;color:var(--mut)">Usa la mesada que ganas ayudando en casa para comprar juguetes y coleccionarlos.</div></div>`;
      KIDS_TOYS.forEach(t => {
        const owned = hl.toysOwned.includes(t.id);
        actions.push({
          ic: t.ic,
          lb: t.n,
          sub: owned ? '✅ Ya está en tu cuarto' : `${t.desc} (+${t.starsBonus} ⭐)`,
          price: owned ? 'Tuyo' : fmt(t.price),
          stay: 1,
          fn: () => buyToy(t.id).msg
        });
      });
    } else if (tab === 'familia') {
      bodyHtml = `<div class="card"><h4><span>👨‍👧‍👧 Control Familiar y Mesadas</span><span>Mesada ${hl.allowanceMult}×</span></h4><div style="font-size:11px;color:var(--mut)">Entrega automática en multijugador: <b>${hl.autoAllowance ? 'Activada' : 'Manual'}</b> · Oficios completados: <b>${hl.choresCompletedTotal}</b> · Total mesadas: <b>${fmt(hl.allowanceEarnedTotal)}</b></div></div>`;
      if (hl.pendingRewards.length) {
        hl.pendingRewards.forEach(pr => {
          actions.push({
            ic: '💛',
            lb: `Dar mesada a ${pr.fromName}: ${pr.choreName}`,
            sub: 'Envía la recompensa por el oficio que completó en casa',
            price: fmt(pr.reward),
            stay: 1,
            fn: () => payPendingReward(pr.id).msg
          });
        });
      }
      actions.push(
        { ic: '⚡', lb: `Mesada automática en multijugador: ${hl.autoAllowance ? 'ON' : 'OFF'}`, sub: 'Si está ON, al terminar un oficio tu hija recibe la mesada al instante', price: hl.autoAllowance ? 'ON' : 'OFF', stay: 1, fn: () => setAllowanceConfig(hl.allowanceMult, !hl.autoAllowance).msg },
        { ic: '💵', lb: 'Mesada Normal (1× · PC$500–PC$1,000)', sub: 'Recompensa estándar por oficio', price: hl.allowanceMult === 1 ? 'Activa' : '1×', stay: 1, fn: () => setAllowanceConfig(1).msg },
        { ic: '💵', lb: 'Mesada Generosa (2× · PC$1,000–PC$2,000)', sub: 'Doble mesada por cada oficio', price: hl.allowanceMult === 2 ? 'Activa' : '2×', stay: 1, fn: () => setAllowanceConfig(2).msg },
        { ic: '👑', lb: 'Mesada Súper (5× · PC$2,500–PC$5,000)', sub: 'Para cuando papá tiene mucho dinero', price: hl.allowanceMult === 5 ? 'Activa' : '5×', stay: 1, fn: () => setAllowanceConfig(5).msg }
      );
    }

    const html = `<div class="storefront"><div class="store-hero"><small>HOGAR, OFICIOS Y MODO NIÑOS · ISLA CERO</small><strong>🏡 Casa en Familia</strong><span>Zafacones, trastes, quehaceres del hogar y diversión segura para jugar con tus hijas.</span><div class="store-balances"><b>⭐ ${hl.stars} estrellas</b><b>💵 ${fmt(typeof S !== 'undefined' ? S.m : 0)}</b><b>🗑️ ${hs.trashFill}%</b><b>🍽️ ${hs.dirtyDishes} trastes</b></div>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>${tabBar}${bodyHtml}`
      + `<div class="store-list">${actions.map((a, i) => `<div class="store-entry"><button type="button" class="store-product" data-hl-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${escFn(a.lb)}</strong><small>${escFn(a.sub)}</small></span><span class="store-price">${escFn(a.price)}</span></button></div>`).join('')}</div>`
      + `<button type="button" class="store-back" data-hl-back>← Volver</button></div>`;

    show({ n: '🏡 Hogar y Modo Niños', phone: 1, o: () => [] }, 'Quehaceres del hogar, zafacón, trastes y Modo Niños familiar.', html);
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#dv [data-hl-tab]').forEach(btn => btn.addEventListener('click', () => openApp(btn.dataset.hlTab, pid)));
    document.querySelectorAll('#dv [data-hl-act]').forEach(btn => btn.addEventListener('click', () => {
      const act = actions[Number(btn.dataset.hlAct)];
      if (!act) return;
      const msg = act.fn();
      if (act.stay) {
        if (msg && typeof toast === 'function') toast(msg);
        openApp(tab, pid, msg || '');
      }
    }));
    const back = document.querySelector('#dv [data-hl-back]');
    if (back) back.addEventListener('click', () => { if (typeof menu === 'function') menu('home'); });
  }

  return {
    CHORES,
    KIDS_ACTIVITIES,
    KIDS_TOYS,
    ensure,
    ensureHomeState,
    activeFamilyHomeId,
    isKidsMode,
    spriteScale,
    speakKid,
    syncKidsBodyClass,
    releaseFollow,
    canSelfToggleKidsMode,
    applyKidAppearance,
    setKidsMode,
    setAllowanceConfig,
    addMess,
    choreReward,
    isChorePending,
    doChore,
    onRemoteChoreDone,
    onParentCare,
    onHostFun,
    kidsQuickAction,
    payPendingReward,
    doKidsActivity,
    buyToy,
    dailyTick,
    tick,
    openApp
  };
})();
