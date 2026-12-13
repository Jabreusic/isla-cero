// ISLA CERO — 70: FAMILY_WORLD — Distrito Isla Mágica (Parque de Diversiones y Escuelita Infantil),
// Baño y Juegos en la Playa, Ropa Infantil (también regalable en MP) y Decoración de Cuarto Infantil.

function defaultFamilyWorld() {
  return {
    inited: 1,
    schoolEnrolled: false,
    schoolDays: 0,
    schoolDiploma: false,
    ownedKidOutfits: [],
    activeKidOutfit: '',
    kidsRoom: null, // {propId, kidName, decorated:true}
    sandCastles: 0,
    parkRidesTotal: 0,
    beachSwimsTotal: 0
  };
}

var FAMILY_WORLD = (() => {
  const ATTRACTIONS = {
    rueda_fortuna: {
      id: 'rueda_fortuna',
      ic: '🎡',
      n: 'Rueda de la Fortuna Isla Mágica',
      x: -98,
      z: -162,
      price: 5, // PC$500
      energyGain: 20,
      stars: 2,
      desc: 'Sube a las cabinas de colores y mira toda Isla Cero desde arriba.'
    },
    carrusel: {
      id: 'carrusel',
      ic: '🎠',
      n: 'Carrusel de Caballitos',
      x: -116,
      z: -152,
      price: 4, // PC$400
      energyGain: 18,
      stars: 2,
      desc: 'Gira con música alegre en caballitos pintados a mano.'
    },
    montana_rusa: {
      id: 'montana_rusa',
      ic: '🎢',
      n: 'Montaña Rusa Familiar',
      x: -78,
      z: -176,
      price: 7, // PC$700
      energyGain: 25,
      stars: 3,
      desc: '¡Subidas y bajadas súper emocionantes para toda la familia!'
    },
    puesto_algodon: {
      id: 'puesto_algodon',
      ic: '🍭',
      n: 'Algodón de Azúcar y Helados',
      x: -102,
      z: -144,
      price: 3, // PC$300
      hungerGain: 35,
      thirstGain: 25,
      stars: 1,
      desc: 'Algodón rosado, paletas de fruta y helado cremoso.'
    }
  };

  const SCHOOL = {
    id: 'escuelita',
    ic: '🏫',
    n: 'Escuelita Estrellitas del Caribe',
    x: -66,
    z: -142,
    enrollFee: 15, // PC$1,500
    activities: [
      { id: 'colores', ic: '🎨', n: 'Clase de Colores y Pintura', stars: 2, desc: 'Pinta arcoíris, soles y animalitos con acuarelas.' },
      { id: 'letras', ic: '🔤', n: 'Juegos de Letras y Números', stars: 2, desc: 'Aprende las vocales y a contar jugando con bloques.' },
      { id: 'musica', ic: '🎵', n: 'Música, Palmas y Canciones', stars: 2, desc: 'Canta y baila rondas infantiles con sus amiguitos.' },
      { id: 'cuentos', ic: '📚', n: 'Hora del Cuento Mágico', stars: 2, desc: 'Escucha historias caribeñas en la alfombra de lectura.' }
    ]
  };

  const BEACH_SPOTS = [
    { id: 'playa_costa', ic: '🏖️', n: 'Orilla de Costa Dorada', x: 92, z: -76, dist: 'playa' },
    { id: 'playa_esmeralda', ic: '🏝️', n: 'Orilla de Bahía Esmeralda', x: 92, z: -154, dist: 'bahia_norte' }
  ];

  const BEACH_ACTIVITIES = {
    swim_sea: {
      id: 'swim_sea',
      ic: '🏊',
      n: 'Bañarse y chapotear en el mar',
      hygieneSet: 100,
      energyGain: 20,
      stars: 2,
      desc: '¡Agua fresquita del Caribe! Quedas limpiecita y súper refrescada.'
    },
    sand_castle: {
      id: 'sand_castle',
      ic: '🏰',
      n: 'Hacer un Castillo de Arena',
      energyGain: 15,
      stars: 2,
      desc: 'Construye torres y murallas con cubeta y palita en la arena.'
    },
    dolphin_float: {
      id: 'dolphin_float',
      ic: '🛟',
      n: 'Flotar con Flotador de Delfín',
      energyGain: 22,
      stars: 1,
      desc: 'Flota tranquilita en las olas suaves con salvavidas.'
    }
  };

  const KID_OUTFITS = [
    { id: 'vestido_princesa', ic: '👑', n: 'Vestidito Princesa Rosa', price: 18, color: '#f472b6', ot: 'dress', desc: 'Vestido rosado brillante con lacito.' },
    { id: 'traje_playa', ic: '🏖️', n: 'Traje de Baño Tropical', price: 12, color: '#22d3ee', ot: 'tshirt', desc: 'Listo para bañarse en la playa.' },
    { id: 'overol_arcoiris', ic: '🌈', n: 'Overol de Colores', price: 15, color: '#a855f7', ot: 'overalls', desc: 'Cómodo para jugar en el parque.' },
    { id: 'pijama_estrellas', ic: '🌙', n: 'Pijama de Estrellitas', price: 10, color: '#818cf8', ot: 'hoodie', desc: 'Suavecito para dormir en casa.' },
    { id: 'uniforme_escuela', ic: '🏫', n: 'Uniforme de la Escuelita', price: 14, color: '#38bdf8', ot: 'linen', desc: 'Camisita celeste de Estrellitas del Caribe.' },
    { id: 'super_heroina', ic: '🦸', n: 'Traje de Superhéroe', price: 22, color: '#fb7185', ot: 'jacket', desc: 'Capa roja y estrella dorada.' }
  ];

  const KIDS_ROOM_ITEMS = ['cama_infantil', 'mesa_dibujo_kids', 'estante_peluches', 'alfombra_arcoiris', 'lampara_luna', 'casita_juegos'];

  function fmt(amount) {
    if (typeof formatPCAmount === 'function') return formatPCAmount(amount);
    return `$${Math.round(amount)}`;
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultFamilyWorld();
    if (!S.familyWorld || typeof S.familyWorld !== 'object') S.familyWorld = defaultFamilyWorld();
    const fw = S.familyWorld;
    if (!Array.isArray(fw.ownedKidOutfits)) fw.ownedKidOutfits = [];
    if (!Number.isFinite(fw.schoolDays)) fw.schoolDays = 0;
    if (!Number.isFinite(fw.sandCastles)) fw.sandCastles = 0;
    if (!Number.isFinite(fw.parkRidesTotal)) fw.parkRidesTotal = 0;
    if (!Number.isFinite(fw.beachSwimsTotal)) fw.beachSwimsTotal = 0;
    fw.inited = 1;
    return fw;
  }

  function addStars(n) {
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.ensure === 'function') {
      HOME_LIFE.ensure().stars += n;
    }
  }

  function payCost(cost) {
    const c = Math.max(0, Math.round(Number(cost) || 0));
    if (c <= 0) return { ok: true };
    if (typeof S === 'undefined') return { ok: false, msg: 'Sin estado.' };
    if ((Number(S.m) || 0) >= c) {
      S.m -= c;
      if (typeof syncCashState === 'function') syncCashState();
      return { ok: true };
    }
    if (S.banks && (Number(S.banks.cero) || 0) >= c) {
      S.banks.cero -= c;
      S.bank = (Number(S.banks.cero) || 0) + (Number(S.banks.coop) || 0);
      return { ok: true };
    }
    return { ok: false, msg: `Necesitas ${fmt(c)} para esta actividad.` };
  }

  // 1. Atracciones del Parque de Diversiones Isla Mágica
  function rideAttraction(attId) {
    const fw = ensure();
    const att = ATTRACTIONS[attId];
    if (!att) return { ok: false, msg: 'Atracción no encontrada.' };
    const isKid = typeof HOME_LIFE !== 'undefined' && HOME_LIFE.isKidsMode();
    if (!isKid && att.price > 0) {
      const paid = payCost(att.price);
      if (!paid.ok) return paid;
    }
    if (typeof S !== 'undefined') {
      if (att.energyGain && Number.isFinite(S.e)) S.e = Math.min(100, S.e + att.energyGain);
      if (att.hungerGain && Number.isFinite(S.h)) S.h = Math.min(100, S.h + att.hungerGain);
      if (att.thirstGain && Number.isFinite(S.thirst)) S.thirst = Math.min(100, S.thirst + att.thirstGain);
    }
    fw.parkRidesTotal += 1;
    addStars(att.stars || 1);
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, att.hungerGain ? 'eat' : 'cheer', 1.8);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Qué divertido! ${att.n}`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      msg: `${att.ic} ¡Disfrutaste «${att.n}»! (+${att.stars || 1} ⭐)${!isKid && att.price ? ` · -${fmt(att.price)}` : ' · ¡Gratis para niños!'}`
    };
  }

  // 2. Escuelita Infantil Estrellitas del Caribe
  function enrollInSchool(remoteTargetId) {
    const fw = ensure();
    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      const paid = payCost(SCHOOL.enrollFee);
      if (!paid.ok) return paid;
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'school_enroll', { fee: SCHOOL.enrollFee });
      if (typeof save === 'function') save();
      return { ok: true, msg: `🏫 ¡Inscribiste a tu hija en ${SCHOOL.n}! (-${fmt(SCHOOL.enrollFee)})` };
    }
    if (fw.schoolEnrolled) return { ok: false, msg: `Ya estás inscrita en ${SCHOOL.n}.` };
    const isKid = typeof HOME_LIFE !== 'undefined' && HOME_LIFE.isKidsMode();
    if (!isKid) {
      const paid = payCost(SCHOOL.enrollFee);
      if (!paid.ok) return paid;
    }
    fw.schoolEnrolled = true;
    addStars(3);
    if (typeof save === 'function') save();
    return { ok: true, msg: `🏫 ¡Bienvenida a ${SCHOOL.n}! Ya puedes entrar a clases divertidas (+3 ⭐).` };
  }

  function attendSchoolActivity(actId) {
    const fw = ensure();
    const act = SCHOOL.activities.find(a => a.id === actId);
    if (!act) return { ok: false, msg: 'Actividad escolar no encontrada.' };
    if (!fw.schoolEnrolled) {
      fw.schoolEnrolled = true; // Auto-inscripción amigable si entra directo
    }
    fw.schoolDays += 1;
    addStars(act.stars || 2);
    let diplomaMsg = '';
    if (fw.schoolDays >= 5 && !fw.schoolDiploma) {
      fw.schoolDiploma = true;
      addStars(5);
      diplomaMsg = ' 🎓 ¡Ganaste tu Diploma de Estrellitas del Caribe (+5 ⭐)!';
    }
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.6);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Muy bien! ${act.n}`);
    if (typeof save === 'function') save();
    return { ok: true, schoolDays: fw.schoolDays, diploma: fw.schoolDiploma, msg: `${act.ic} ¡Completaste «${act.n}»! (+${act.stars} ⭐ · ${fw.schoolDays} clases).${diplomaMsg}` };
  }

  // 3. Baño y Juegos en la Playa
  function beachActivity(actId, remoteTargetId) {
    const fw = ensure();
    const act = BEACH_ACTIVITIES[actId];
    if (!act) return { ok: false, msg: 'Actividad de playa no encontrada.' };
    if (typeof S !== 'undefined') {
      if (act.hygieneSet) S.y = act.hygieneSet;
      if (act.energyGain && Number.isFinite(S.e)) S.e = Math.min(100, S.e + act.energyGain);
      if (S.env && Number.isFinite(S.env.temp)) S.env.temp = Math.min(S.env.temp, 26);
    }
    if (actId === 'swim_sea') fw.beachSwimsTotal += 1;
    if (actId === 'sand_castle') fw.sandCastles += 1;
    addStars(act.stars || 1);
    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'beach_play', { actId });
    }
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.8);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Qué divertido en la playa! ${act.n}`);
    if (typeof save === 'function') save();
    return { ok: true, msg: `${act.ic} ¡${act.n}! (+${act.stars} ⭐)` };
  }

  // 4. Ropa Infantil (comprar para ti o regalar/vestir a tu hija en MP)
  function wearKidOutfit(outfitId) {
    const fw = ensure();
    const outfit = KID_OUTFITS.find(o => o.id === outfitId);
    if (!outfit) return { ok: false, msg: 'Ropa infantil no encontrada.' };
    if (!fw.ownedKidOutfits.includes(outfitId)) fw.ownedKidOutfits.push(outfitId);
    fw.activeKidOutfit = outfitId;
    if (typeof S !== 'undefined' && S) {
      if (!S.look || typeof S.look !== 'object') S.look = {};
      S.look.cc = outfit.color;
      S.look.ot = outfit.ot;
    }
    if (typeof save === 'function') save();
    return { ok: true, msg: `${outfit.ic} ¡Te pusiste «${outfit.n}»!` };
  }

  function buyKidOutfit(outfitId, remoteTargetId) {
    const fw = ensure();
    const outfit = KID_OUTFITS.find(o => o.id === outfitId);
    if (!outfit) return { ok: false, msg: 'Ropa infantil no encontrada.' };
    const paid = payCost(outfit.price);
    if (!paid.ok) return paid;

    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'gift_outfit', { outfitId });
      if (typeof save === 'function') save();
      return { ok: true, msg: `👗 ¡Compraste «${outfit.n}» (-${fmt(outfit.price)}) y se la enviaste puesta a tu hija!` };
    }

    wearKidOutfit(outfitId);
    addStars(2);
    if (typeof save === 'function') save();
    return { ok: true, msg: `${outfit.ic} ¡Compraste y te pusiste «${outfit.n}»! (-${fmt(outfit.price)} · +2 ⭐)` };
  }

  // 5. Decorar y dedicar habitación infantil en casa
  function decorateKidsRoom(propId, kidName) {
    const fw = ensure();
    const pid = propId || (typeof HOME !== 'undefined' && HOME.activePropId ? HOME.activePropId() : 'casa_barrio');
    const bundleCost = 180; // PC$18,000 por el set infantil completo (descuento familiar)
    const paid = payCost(bundleCost);
    if (!paid.ok) return paid;

    let placedCount = 0;
    if (typeof HOME !== 'undefined' && typeof HOME.autoPlaceItem === 'function') {
      KIDS_ROOM_ITEMS.forEach(itemId => {
        const res = HOME.autoPlaceItem(pid, itemId);
        if (res && res.ok) placedCount += 1;
      });
    }
    fw.kidsRoom = { propId: pid, kidName: kidName || 'Mi Hija', decorated: true };
    addStars(5);
    if (typeof news === 'function') news(`🛏️ ¡Se decoró una habitación infantil para ${fw.kidsRoom.kidName} en casa!`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      placedCount,
      msg: `🛏️✨ ¡Habitación infantil decorada para ${fw.kidsRoom.kidName}! (-${fmt(bundleCost)} · ${placedCount} muebles instalados).`
    };
  }

  // Recepción de eventos familiares desde el Host en Multijugador
  function onRemoteFamilyEvent(packet) {
    if (!packet || !packet.eventKind) return { ok: false };
    const fw = ensure();
    const parent = packet.fromName || 'Papá';
    if (packet.eventKind === 'school_enroll') {
      fw.schoolEnrolled = true;
      addStars(3);
      if (typeof toast === 'function') toast(`🏫 ¡${parent} te inscribió en ${SCHOOL.n}! (+3 ⭐)`);
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡${parent} te apuntó en la escuelita!`);
      if (typeof save === 'function') save();
      return { ok: true };
    }
    if (packet.eventKind === 'gift_outfit' && packet.outfitId) {
      const r = wearKidOutfit(packet.outfitId);
      addStars(2);
      if (typeof toast === 'function') toast(`👗 ¡${parent} te compró ropa nueva! ${r.msg}`);
      if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Qué bonita! ${parent} te compró ropa nueva`);
      return { ok: true };
    }
    if (packet.eventKind === 'beach_play' && packet.actId) {
      return beachActivity(packet.actId);
    }
    return { ok: false };
  }

  // Interacción física en el mundo (al acercarse al Parque, Escuelita o Playa)
  function nearPoint() {
    if (typeof pl === 'undefined' || !pl || (typeof upFloor !== 'undefined' && upFloor)) return null;
    for (const att of Object.values(ATTRACTIONS)) {
      if (Math.hypot(att.x - pl.x, att.z - pl.z) < 4.2) {
        return {
          x: att.x,
          z: att.z,
          n: `${att.ic} ${att.n}`,
          pieChip: '🎡 Parque Isla Mágica',
          d: att.desc,
          o: () => [[`${att.ic} Subir / Disfrutar (${fmt(att.price)})`, () => rideAttraction(att.id).msg, 'pri']]
        };
      }
    }
    if (Math.hypot(SCHOOL.x - pl.x, SCHOOL.z - pl.z) < 4.8) {
      return {
        x: SCHOOL.x,
        z: SCHOOL.z,
        n: `${SCHOOL.ic} ${SCHOOL.n}`,
        pieChip: '🏫 Escuelita Infantil',
        d: 'Inscripción y clases divertidas de colores, letras, música y cuentos.',
        o: () => [
          ['🏫 Abrir Escuelita Estrellitas', () => { openHub('escuela'); return ''; }, 'pri'],
          ...SCHOOL.activities.map(a => [`${a.ic} ${a.n}`, () => attendSchoolActivity(a.id).msg])
        ]
      };
    }
    for (const sp of BEACH_SPOTS) {
      if (Math.hypot(sp.x - pl.x, sp.z - pl.z) < 6.5) {
        return {
          x: sp.x,
          z: sp.z,
          n: `${sp.ic} ${sp.n}`,
          pieChip: '🏖️ Baño y Juegos en la Playa',
          d: 'Mete los pies al mar, chapotea con burbujas o haz un castillo de arena.',
          o: () => Object.values(BEACH_ACTIVITIES).map(a => [`${a.ic} ${a.n}`, () => beachActivity(a.id).msg, 'pri'])
        };
      }
    }
    return null;
  }

  // Dibujo en el mundo de la Rueda de la Fortuna, Carrusel, Escuelita y Sombrillas de Playa
  function drawWorldExtras(L, P, vis, blocked) {
    if (!L || !P || !vis || typeof ctx === 'undefined' || !ctx) return;
    const t = typeof tm === 'number' ? tm : 0;

    // 1. Rueda de la Fortuna giratoria
    const rf = ATTRACTIONS.rueda_fortuna;
    if (vis(rf.x, rf.z) && (!blocked || !blocked(rf.x, rf.z))) {
      L.push([rf.z, () => {
        const a = P(rf.x, rf.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], cy = a[1] - s * 3.8, rad = s * 2.7;
        ctx.save();
        // Patas de soporte
        ctx.strokeStyle = '#334155'; ctx.lineWidth = Math.max(2, s * 0.16);
        ctx.beginPath(); ctx.moveTo(cx - s * 1.4, a[1]); ctx.lineTo(cx, cy); ctx.lineTo(cx + s * 1.4, a[1]); ctx.stroke();
        // Aro exterior
        ctx.strokeStyle = '#f472b6'; ctx.lineWidth = Math.max(2, s * 0.14);
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
        // Rayos y cabinas coloridas girando
        const cols = ['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#facc15', '#22d3ee'];
        for (let i = 0; i < 8; i++) {
          const ang = t * 0.45 + (i * Math.PI) / 4;
          const gx = cx + Math.cos(ang) * rad, gy = cy + Math.sin(ang) * rad;
          ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, s * 0.05);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(gx, gy); ctx.stroke();
          ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(gx, gy, Math.max(3, s * 0.34), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      }]);
    }

    // 2. Carrusel colorido
    const cr = ATTRACTIONS.carrusel;
    if (vis(cr.x, cr.z) && (!blocked || !blocked(cr.x, cr.z))) {
      L.push([cr.z, () => {
        const a = P(cr.x, cr.z);
        if (!a || a[2] < 2) return;
        const s = a[2];
        ctx.save();
        ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(a[0], a[1], s * 1.9, s * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.moveTo(a[0] - s * 2.0, a[1] - s * 2.1); ctx.lineTo(a[0], a[1] - s * 3.4); ctx.lineTo(a[0] + s * 2.0, a[1] - s * 2.1); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(a[0] - s * 0.12, a[1] - s * 2.1, s * 0.24, s * 2.1);
        ctx.restore();
      }]);
    }

    // 3. Edificio Escuelita Infantil
    if (vis(SCHOOL.x, SCHOOL.z) && (!blocked || !blocked(SCHOOL.x, SCHOOL.z))) {
      L.push([SCHOOL.z, () => {
        const a = P(SCHOOL.x, SCHOOL.z);
        if (!a || a[2] < 2) return;
        const s = a[2];
        ctx.save();
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
        ctx.fillRect(a[0] - s * 2.8, a[1] - s * 2.4, s * 5.6, s * 2.4); ctx.strokeRect(a[0] - s * 2.8, a[1] - s * 2.4, s * 5.6, s * 2.4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(a[0] - s * 3.1, a[1] - s * 2.4); ctx.lineTo(a[0], a[1] - s * 3.6); ctx.lineTo(a[0] + s * 3.1, a[1] - s * 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ec4899'; ctx.fillRect(a[0] - s * 0.6, a[1] - s * 1.3, s * 1.2, s * 1.3);
        if (s > 5) {
          ctx.font = `900 ${Math.max(8, s * 0.42)}px system-ui`; ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a'; ctx.fillText('🏫 ESCUELITA', a[0], a[1] - s * 2.65);
        }
        ctx.restore();
      }]);
    }
  }

  // Interfaz unificada "🎡 Parque, Escuelita, Playa y Ropa"
  function openHub(tab = 'parque', remoteTargetId = '', notice = '') {
    if (typeof show !== 'function') return;
    const fw = ensure();
    const escFn = typeof esc === 'function' ? esc : s => String(s);
    const tabs = [
      ['parque', '🎡 Parque'],
      ['escuela', '🏫 Escuelita'],
      ['playa', '🏖️ Playa'],
      ['ropa', '👗 Ropa'],
      ['cuarto', '🛏️ Cuarto']
    ];
    const tabBar = `<div style="display:flex;gap:4px;margin:8px 0;flex-wrap:wrap">${tabs.map(([id, lb]) => `<button type="button" class="store-back" style="margin:0;padding:5px 8px;font-size:11px;${tab === id ? 'background:#ec4899;color:#fff;border-color:#f472b6' : ''}" data-fw-tab="${id}">${lb}</button>`).join('')}</div>`;
    let bodyHtml = '';
    const actions = [];

    if (tab === 'parque') {
      bodyHtml = `<div class="card"><h4><span>🎡 Parque Isla Mágica (Noroeste)</span><span>${fw.parkRidesTotal} paseos</span></h4><div style="font-size:11px;color:var(--mut)">Ubicado justo arriba de Valle Verde. ¡Gratis para niños en Modo Niños!</div></div>`;
      actions.push({
        ic: '📍',
        lb: 'Marcar ruta GPS al Parque Isla Mágica',
        sub: 'Te guía con flecha hasta arriba de Valle Verde',
        price: 'GPS',
        stay: 1,
        fn: () => { if (typeof S !== 'undefined') S.task = { k: 'guide', t: '🎡 Parque Isla Mágica', destN: 'Parque Isla Mágica', x: -98, z: -154, pay: 0 }; return '📍 Ruta marcada hacia 🎡 Parque Isla Mágica (arriba de Valle Verde).'; }
      });
      Object.values(ATTRACTIONS).forEach(att => {
        actions.push({ ic: att.ic, lb: att.n, sub: att.desc, price: fmt(att.price), stay: 1, fn: () => rideAttraction(att.id).msg });
      });
    } else if (tab === 'escuela') {
      bodyHtml = `<div class="card"><h4><span>🏫 ${SCHOOL.n}</span><span>${fw.schoolEnrolled ? `✅ Inscrita · ${fw.schoolDays} clases` : 'Sin inscripción'}</span></h4><div style="font-size:11px;color:var(--mut)">${fw.schoolDiploma ? '🎓 ¡Ya obtuvo su Diploma Estrellitas del Caribe!' : 'Completa 5 clases divertidas para ganar el Diploma infantil.'}</div></div>`;
      if (!fw.schoolEnrolled || remoteTargetId) {
        actions.push({ ic: '📝', lb: remoteTargetId ? 'Apuntar a mi hija en la Escuelita' : 'Inscribirse en la Escuelita', sub: 'Matrícula única para clases de pintura, letras y música', price: fmt(SCHOOL.enrollFee), stay: 1, fn: () => enrollInSchool(remoteTargetId).msg });
      }
      SCHOOL.activities.forEach(a => {
        actions.push({ ic: a.ic, lb: a.n, sub: a.desc, price: `+${a.stars} ⭐`, stay: 1, fn: () => attendSchoolActivity(a.id).msg });
      });
    } else if (tab === 'playa') {
      bodyHtml = `<div class="card"><h4><span>🏖️ Baño y Juegos en la Playa</span><span>🏊 ${fw.beachSwimsTotal} baños · 🏰 ${fw.sandCastles} castillos</span></h4><div style="font-size:11px;color:var(--mut)">Disponible en Costa Dorada y Bahía Esmeralda.</div></div>`;
      Object.values(BEACH_ACTIVITIES).forEach(a => {
        actions.push({ ic: a.ic, lb: a.n, sub: a.desc, price: `+${a.stars} ⭐`, stay: 1, fn: () => beachActivity(a.id, remoteTargetId).msg });
      });
    } else if (tab === 'ropa') {
      bodyHtml = `<div class="card"><h4><span>👗 Boutique Infantil</span><span>${fw.ownedKidOutfits.length}/${KID_OUTFITS.length} conjuntos</span></h4><div style="font-size:11px;color:var(--mut)">${remoteTargetId ? 'Compra ropa y se le pondrá automáticamente a tu hija en multijugador.' : 'Compra o ponte tus vestidos y trajes favoritos.'}</div></div>`;
      KID_OUTFITS.forEach(o => {
        const owned = !remoteTargetId && fw.ownedKidOutfits.includes(o.id);
        actions.push({
          ic: o.ic,
          lb: o.n,
          sub: owned ? 'Toca para ponértelo ahora' : o.desc,
          price: owned ? 'Poner' : fmt(o.price),
          stay: 1,
          fn: () => (owned ? wearKidOutfit(o.id).msg : buyKidOutfit(o.id, remoteTargetId).msg)
        });
      });
    } else if (tab === 'cuarto') {
      bodyHtml = `<div class="card"><h4><span>🛏️ Habitación Infantil en Casa</span><span>${fw.kidsRoom ? `✅ De ${escFn(fw.kidsRoom.kidName)}` : 'Sin decorar'}</span></h4><div style="font-size:11px;color:var(--mut)">Instala camita de estrellas, mesita de dibujo, estante de peluches, alfombra arcoíris, lámpara de luna y casita de juegos.</div></div>`;
      actions.push({
        ic: '✨',
        lb: 'Decorar Habitación Infantil Completa (6 muebles)',
        sub: 'Instala el set infantil en tu casa y dedica el cuarto a tu hija',
        price: fmt(180),
        stay: 1,
        fn: () => decorateKidsRoom('', 'Mi Hija').msg
      });
    }

    const html = `<div class="storefront"><div class="store-hero"><small>EXPANSIÓN FAMILIAR · ISLA CERO</small><strong>🎡 Isla Mágica, Escuelita, Playa y Ropa</strong><span>Diversión en familia arriba de Valle Verde, en la playa y en tu propia casa.</span>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>${tabBar}${bodyHtml}`
      + `<div class="store-list">${actions.map((a, i) => `<div class="store-entry"><button type="button" class="store-product" data-fw-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${escFn(a.lb)}</strong><small>${escFn(a.sub)}</small></span><span class="store-price">${escFn(a.price)}</span></button></div>`).join('')}</div>`
      + `<button type="button" class="store-back" data-fw-back>← Volver</button></div>`;

    show({ n: '🎡 Isla Mágica y Familia', phone: 1, o: () => [] }, 'Parque de diversiones, escuelita infantil, playa, ropa y cuarto infantil.', html);
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#dv [data-fw-tab]').forEach(btn => btn.addEventListener('click', () => openHub(btn.dataset.fwTab, remoteTargetId)));
    document.querySelectorAll('#dv [data-fw-act]').forEach(btn => btn.addEventListener('click', () => {
      const act = actions[Number(btn.dataset.fwAct)];
      if (!act) return;
      const msg = act.fn();
      if (act.stay) {
        if (msg && typeof toast === 'function') toast(msg);
        openHub(tab, remoteTargetId, msg || '');
      }
    }));
    const back = document.querySelector('#dv [data-fw-back]');
    if (back) back.addEventListener('click', () => { if (typeof HOME_LIFE !== 'undefined') HOME_LIFE.openApp('ninos'); else if (typeof menu === 'function') menu('home'); });
  }

  return {
    ATTRACTIONS,
    SCHOOL,
    BEACH_SPOTS,
    BEACH_ACTIVITIES,
    KID_OUTFITS,
    KIDS_ROOM_ITEMS,
    ensure,
    rideAttraction,
    enrollInSchool,
    attendSchoolActivity,
    beachActivity,
    wearKidOutfit,
    buyKidOutfit,
    decorateKidsRoom,
    onRemoteFamilyEvent,
    nearPoint,
    drawWorldExtras,
    openHub
  };
})();
