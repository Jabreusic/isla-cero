// ISLA CERO — 70: FAMILY_WORLD — Distrito Isla Mágica (Gran Parque de Diversiones, Parque Acuático,
// Teatro, Feria de Premios y Escuelita conectada con la Escuela Normal del juego),
// Baño y Juegos en la Playa, Ropa Infantil (también regalable en MP) y Decoración de Cuarto Infantil.

function defaultFamilyWorld() {
  return {
    inited: 1,
    schoolEnrolled: false,
    schoolDays: 0,
    schoolDiploma: false,
    normalSchoolVisits: 0,
    ownedKidOutfits: [],
    activeKidOutfit: '',
    kidsRoom: null, // {propId, kidName, decorated:true}
    sandCastles: 0,
    parkRidesTotal: 0,
    parkTickets: 0,
    visitedAttractions: [],
    parkMedal: false,
    ownedSouvenirs: [],
    beachSwimsTotal: 0
  };
}

var FAMILY_WORLD = (() => {
  const ATTRACTIONS = {
    rueda_fortuna: {
      id: 'rueda_fortuna',
      ic: '🎡',
      n: 'Rueda de la Fortuna Isla Mágica',
      zone: 'Grandes Atracciones',
      x: -98,
      z: -162,
      price: 5, // PC$500
      energyGain: 20,
      stars: 2,
      tickets: 3,
      desc: 'Sube a las cabinas de colores y mira toda Isla Cero desde arriba.'
    },
    carrusel: {
      id: 'carrusel',
      ic: '🎠',
      n: 'Carrusel de Caballitos',
      zone: 'Grandes Atracciones',
      x: -116,
      z: -162,
      price: 4, // PC$400
      energyGain: 18,
      stars: 2,
      tickets: 2,
      desc: 'Gira con música alegre en caballitos pintados a mano.'
    },
    tren_magico: {
      id: 'tren_magico',
      ic: '🚂',
      n: 'Tren Mágico de Isla Cero',
      zone: 'Grandes Atracciones',
      x: -122,
      z: -178,
      price: 4, // PC$400
      energyGain: 20,
      stars: 2,
      tickets: 3,
      desc: 'Recorre las vías festivas de Isla Mágica en locomotora de colores con campana.'
    },
    montana_rusa: {
      id: 'montana_rusa',
      ic: '🎢',
      n: 'Montaña Rusa Familiar',
      zone: 'Adrenalina y Agua',
      x: -78,
      z: -176,
      price: 7, // PC$700
      energyGain: 25,
      stars: 3,
      tickets: 4,
      desc: '¡Subidas y bajadas súper emocionantes para toda la familia!'
    },
    parque_acuatico: {
      id: 'parque_acuatico',
      ic: '💦',
      n: 'Parque Acuático Chapoteadero',
      zone: 'Adrenalina y Agua',
      x: -54,
      z: -172,
      price: 5, // PC$500
      energyGain: 24,
      hygieneSet: 100,
      coolTemp: 25,
      stars: 3,
      tickets: 3,
      desc: 'Toboganes de colores, fuentes de agua fresquita y piscina familiar (100% higiene).'
    },
    puesto_algodon: {
      id: 'puesto_algodon',
      ic: '🍭',
      n: 'Algodón de Azúcar, Palomitas y Helados',
      zone: 'Feria y Dulces',
      x: -102,
      z: -144,
      price: 3, // PC$300
      hungerGain: 35,
      thirstGain: 25,
      stars: 1,
      tickets: 1,
      desc: 'Algodón rosado, palomitas dulces, paletas de fruta y helado cremoso.'
    },
    castillo_inflable: {
      id: 'castillo_inflable',
      ic: '🏰',
      n: 'Castillo Inflable Arcoíris',
      zone: 'Feria y Dulces',
      x: -122,
      z: -138,
      price: 3, // PC$300
      energyGain: 22,
      stars: 2,
      tickets: 2,
      desc: '¡Salta sin parar entre torres suaves de colores y toboganes inflables!'
    },
    carritos_chocones: {
      id: 'carritos_chocones',
      ic: '🚗',
      n: 'Carritos Chocones Neón',
      zone: 'Feria y Dulces',
      x: -114,
      z: -124,
      price: 5, // PC$500
      energyGain: 20,
      stars: 2,
      tickets: 3,
      desc: 'Conduce carritos brillantes con luces de neón y choca entre risas.'
    },
    feria_premios: {
      id: 'feria_premios',
      ic: '🎯',
      n: 'Feria de Aros y Peluches',
      zone: 'Plaza Cultural',
      x: -80,
      z: -136,
      price: 4, // PC$400
      energyGain: 12,
      stars: 2,
      tickets: 5,
      desc: 'Lanza aros y gana un montón de 🎟️ Boletos Mágicos para canjear premios.'
    },
    teatro_magia: {
      id: 'teatro_magia',
      ic: '🎭',
      n: 'Anfiteatro de Magia y Títeres',
      zone: 'Plaza Cultural',
      x: -56,
      z: -126,
      price: 4, // PC$400
      energyGain: 22,
      stars: 3,
      tickets: 3,
      desc: 'Espectáculos de magos, burbujas gigantes y títeres caribeños en vivo.'
    }
  };

  const SOUVENIR_SHOP = {
    id: 'tienda_recuerdos',
    ic: '🎁',
    n: 'Tiendita de Recuerdos y Globos',
    x: -76,
    z: -124,
    desc: 'Canjea tus 🎟️ Boletos Mágicos o compra globos, varitas y peluches del parque.'
  };

  const SOUVENIRS = [
    { id: 'globo_magico', ic: '🎈', n: 'Globo Luminoso Isla Mágica', tickets: 5, price: 6, stars: 2, desc: 'Globo flotante que brilla con colores del arcoíris.' },
    { id: 'varita_estrellas', ic: '🪄', n: 'Varita de Estrellitas', tickets: 8, price: 10, stars: 3, desc: 'Lanza chispitas doradas al agitarla.' },
    { id: 'corona_feria', ic: '👑', n: 'Corona de la Feria Mágica', tickets: 10, price: 12, stars: 3, desc: 'Corona festiva de recuerdo del gran parque.' },
    { id: 'peluche_dragon', ic: '🐉', n: 'Peluche Dragón Caribeño', tickets: 12, price: 15, stars: 4, desc: 'Mascota oficial súper suavecita de Isla Mágica.' },
    { id: 'camara_recuerdos', ic: '📸', n: 'Cámara de Fotos Isla Mágica', tickets: 15, price: 18, stars: 5, desc: 'Guarda recuerdos familiares de cada paseo.' }
  ];

  const SHOW_THEMES = [
    'El Mago de las Burbujas del Caribe',
    'Las Aventuras del Lorito Capitán',
    'El Baile de las Estrellitas Luminosas',
    'El Tesoro Escondido de Isla Mágica'
  ];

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
      { id: 'cuentos', ic: '📚', n: 'Hora del Cuento Mágico', stars: 2, desc: 'Escucha historias caribeñas en la alfombra de lectura.' },
      { id: 'ciencias', ic: '🔬', n: 'Pequeños Exploradores y Naturaleza', stars: 2, desc: 'Descubre plantas, mariposas y experimentos divertidos.' },
      { id: 'deportes', ic: '⚽', n: 'Recreo y Juegos en el Patio', stars: 2, desc: 'Corre, salta la cuerda y juega a la pelota con amigos.' }
    ]
  };

  const NORMAL_SCHOOL = {
    id: 'academia',
    ic: '🎓',
    n: 'Instituto Técnico Cero (Escuela Normal)',
    x: -18,
    z: -48,
    doorX: -18,
    doorZ: -44.2,
    desc: 'La escuela oficial de Isla Cero en Distrito Central con la Prof. Elena Ríos, aulas reales, Educación Básica, Bachillerato y cursos.'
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
    if (!Array.isArray(fw.visitedAttractions)) fw.visitedAttractions = [];
    if (!Array.isArray(fw.ownedSouvenirs)) fw.ownedSouvenirs = [];
    if (!Number.isFinite(fw.schoolDays)) fw.schoolDays = 0;
    if (!Number.isFinite(fw.normalSchoolVisits)) fw.normalSchoolVisits = 0;
    if (!Number.isFinite(fw.sandCastles)) fw.sandCastles = 0;
    if (!Number.isFinite(fw.parkRidesTotal)) fw.parkRidesTotal = 0;
    if (!Number.isFinite(fw.parkTickets)) fw.parkTickets = 0;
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

  function teleportPlayer(x, z) {
    if (typeof upFloor !== 'undefined' && upFloor && typeof exitFloor === 'function') {
      exitFloor();
    }
    if (typeof pl !== 'undefined' && pl) {
      pl.x = x;
      pl.z = z;
      if (typeof S !== 'undefined' && S) S.playerPos = { x, z };
    }
  }

  // 1. Atracciones del Gran Parque de Diversiones Isla Mágica
  function rideAttraction(attId, remoteTargetId) {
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
      if (att.hygieneSet) S.y = att.hygieneSet;
      if (att.coolTemp && S.env && Number.isFinite(S.env.temp)) S.env.temp = Math.min(S.env.temp, att.coolTemp);
    }
    fw.parkRidesTotal += 1;
    const ticketsWon = att.tickets || 2;
    fw.parkTickets += ticketsWon;
    if (!fw.visitedAttractions.includes(attId)) fw.visitedAttractions.push(attId);
    addStars(att.stars || 1);

    let medalMsg = '';
    if (fw.visitedAttractions.length >= 6 && !fw.parkMedal) {
      fw.parkMedal = true;
      addStars(6);
      fw.parkTickets += 10;
      medalMsg = ' 🏆 ¡Ganaste la Medalla Explorador de Isla Mágica (+6 ⭐ y +10 🎟️)!';
    }

    let extraShow = '';
    if (attId === 'teatro_magia') {
      const showTitle = SHOW_THEMES[(fw.parkRidesTotal - 1) % SHOW_THEMES.length];
      extraShow = ` Función: «${showTitle}».`;
    }

    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'park_ride', { attId });
    }
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, att.hungerGain ? 'eat' : 'cheer', 1.8);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Qué divertido! ${att.n}`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      ticketsWon,
      parkTickets: fw.parkTickets,
      parkMedal: fw.parkMedal,
      msg: `${att.ic} ¡Disfrutaste «${att.n}»! (+${att.stars || 1} ⭐ · +${ticketsWon} 🎟️)${!isKid && att.price ? ` · -${fmt(att.price)}` : ' · ¡Gratis para niños!'}${extraShow}${medalMsg}`
    };
  }

  function redeemSouvenir(souvenirId, useTickets = true) {
    const fw = ensure();
    const item = SOUVENIRS.find(s => s.id === souvenirId);
    if (!item) return { ok: false, msg: 'Recuerdo no encontrado.' };
    if (fw.ownedSouvenirs.includes(souvenirId)) {
      return { ok: false, msg: `Ya tienes «${item.n}» en tu colección de Isla Mágica.` };
    }
    if (useTickets) {
      if (fw.parkTickets < item.tickets) {
        return { ok: false, msg: `Necesitas ${item.tickets} 🎟️ Boletos Mágicos (tienes ${fw.parkTickets} 🎟️).` };
      }
      fw.parkTickets -= item.tickets;
    } else {
      const paid = payCost(item.price);
      if (!paid.ok) return paid;
    }
    fw.ownedSouvenirs.push(souvenirId);
    addStars(item.stars || 2);
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.6);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Ganaste ${item.n}!`);
    if (typeof save === 'function') save();
    return {
      ok: true,
      msg: `${item.ic} ¡Conseguiste «${item.n}»! (${useTickets ? `-${item.tickets} 🎟️` : `-${fmt(item.price)}`} · +${item.stars || 2} ⭐)`
    };
  }

  function travelToPark(mode = 'travel', remoteTargetId = '') {
    if (mode === 'gps') {
      if (typeof S !== 'undefined') {
        S.task = { k: 'guide', t: '🎡 Parque Isla Mágica', destN: 'Parque Isla Mágica', x: -88, z: -120, pay: 0 };
      }
      return { ok: true, msg: '📍 Ruta GPS marcada hacia 🎡 Parque Isla Mágica (arriba de Valle Verde).' };
    }
    teleportPlayer(-88, -120);
    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'go_park', {});
    }
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid('¡Llegamos a Isla Mágica!');
    if (typeof save === 'function') save();
    return { ok: true, msg: '🚌✨ ¡El Bus Mágico te dejó justo en el Arco de Entrada de 🎡 Isla Mágica!' };
  }

  // 2. Escuelita Infantil Estrellitas del Caribe + Conexión con la Escuela Normal del Juego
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
    return { ok: true, msg: `🏫 ¡Bienvenida a ${SCHOOL.n}! Ya puedes entrar a clases divertidas o ir a la Escuela Normal (+3 ⭐).` };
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
      diplomaMsg = ' 🎓 ¡Ganaste tu Diploma de Estrellitas del Caribe (+5 ⭐) y beca en la Escuela Normal!';
    }
    if (typeof anm === 'function' && typeof pl !== 'undefined') anm(pl, 'cheer', 1.6);
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') HOME_LIFE.speakKid(`¡Muy bien! ${act.n}`);
    if (typeof save === 'function') save();
    return { ok: true, schoolDays: fw.schoolDays, diploma: fw.schoolDiploma, msg: `${act.ic} ¡Completaste «${act.n}»! (+${act.stars} ⭐ · ${fw.schoolDays} clases).${diplomaMsg}` };
  }

  // Ir a la Escuela Normal del Juego (Instituto Técnico Cero en Distrito Central)
  function goToNormalSchool(mode = 'travel', remoteTargetId = '') {
    const fw = ensure();
    if (mode === 'gps') {
      if (typeof S !== 'undefined') {
        S.task = { k: 'guide', t: '🎓 Escuela Normal (Instituto Técnico Cero)', destN: NORMAL_SCHOOL.n, x: NORMAL_SCHOOL.doorX, z: NORMAL_SCHOOL.doorZ, pay: 0 };
        if (S.phone && typeof S.phone === 'object') S.phone.route = 'academia';
      }
      if (typeof save === 'function') save();
      return { ok: true, mode: 'gps', msg: '📍 Ruta GPS marcada hacia 🎓 Instituto Técnico Cero (Escuela Normal en Distrito Central).' };
    }
    if (mode === 'open_menu') {
      fw.normalSchoolVisits += 1;
      if (typeof eduDlg === 'function') {
        eduDlg(false);
        return { ok: true, mode: 'open_menu', msg: '🎓 Abriendo Instituto Técnico Cero (Escuela Normal).' };
      }
      if (typeof EDU !== 'undefined' && typeof EDU.openMenu === 'function') {
        EDU.openMenu(false, 'resumen');
        return { ok: true, mode: 'open_menu', msg: '🎓 Abriendo Instituto Técnico Cero (Escuela Normal).' };
      }
      return { ok: false, mode: 'open_menu', msg: 'El sistema de la Escuela Normal no está disponible.' };
    }
    // mode === 'travel': Bus escolar directo a la puerta del Instituto Técnico Cero
    teleportPlayer(NORMAL_SCHOOL.doorX, NORMAL_SCHOOL.doorZ);
    fw.normalSchoolVisits += 1;
    if (typeof S !== 'undefined' && S) {
      S.task = { k: 'guide', t: '🎓 Entrar a la Escuela Normal', destN: NORMAL_SCHOOL.n, x: NORMAL_SCHOOL.x, z: NORMAL_SCHOOL.z, pay: 0 };
    }
    if (remoteTargetId && typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.sendFamilyEvent === 'function') {
      MP_LOCAL.sendFamilyEvent(remoteTargetId, 'go_normal_school', {});
    }
    if (typeof HOME_LIFE !== 'undefined' && typeof HOME_LIFE.speakKid === 'function') {
      HOME_LIFE.speakKid('¡Llegamos a la escuela grande del centro!');
    }
    if (typeof save === 'function') save();
    return {
      ok: true,
      mode: 'travel',
      normalSchoolVisits: fw.normalSchoolVisits,
      msg: '🚌🎓 ¡El Bus Escolar te dejó en la entrada del Instituto Técnico Cero (la Escuela Normal)! Entra para hablar con la Prof. Elena Ríos.'
    };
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
    if (packet.eventKind === 'park_ride' && packet.attId) {
      const r = rideAttraction(packet.attId);
      if (typeof toast === 'function') toast(`🎡 ¡${parent} se montó contigo! ${r.msg}`);
      return r;
    }
    if (packet.eventKind === 'go_park') {
      const r = travelToPark('travel');
      if (typeof toast === 'function') toast(`🚌 ¡${parent} te llevó a Isla Mágica!`);
      return r;
    }
    if (packet.eventKind === 'go_normal_school') {
      const r = goToNormalSchool('travel');
      if (typeof toast === 'function') toast(`🚌🎓 ¡${parent} te llevó a la Escuela Normal (Instituto Técnico Cero)!`);
      return r;
    }
    return { ok: false };
  }

  // Interacción física en el mundo (al acercarse al Parque, Tienda, Escuelita o Playa)
  function nearPoint() {
    if (typeof pl === 'undefined' || !pl || (typeof upFloor !== 'undefined' && upFloor)) return null;
    for (const att of Object.values(ATTRACTIONS)) {
      if (Math.hypot(att.x - pl.x, att.z - pl.z) < 4.5) {
        return {
          x: att.x,
          z: att.z,
          n: `${att.ic} ${att.n}`,
          pieChip: `🎡 Isla Mágica · ${att.zone}`,
          d: att.desc,
          o: () => [
            [`${att.ic} Subir / Disfrutar (${fmt(att.price)} · +${att.tickets || 2} 🎟️)`, () => rideAttraction(att.id).msg, 'pri'],
            ['🎡 Abrir Guía Completa de Isla Mágica', () => { openHub('parque'); return ''; }]
          ]
        };
      }
    }
    if (Math.hypot(SOUVENIR_SHOP.x - pl.x, SOUVENIR_SHOP.z - pl.z) < 4.5) {
      return {
        x: SOUVENIR_SHOP.x,
        z: SOUVENIR_SHOP.z,
        n: `${SOUVENIR_SHOP.ic} ${SOUVENIR_SHOP.n}`,
        pieChip: '🎁 Premios y Recuerdos',
        d: SOUVENIR_SHOP.desc,
        o: () => [
          ['🎁 Abrir Tiendita de Premios y Recuerdos', () => { openHub('premios'); return ''; }, 'pri'],
          ...SOUVENIRS.slice(0, 3).map(s => [`${s.ic} Canjear ${s.n} (${s.tickets} 🎟️)`, () => redeemSouvenir(s.id, true).msg])
        ]
      };
    }
    if (Math.hypot(SCHOOL.x - pl.x, SCHOOL.z - pl.z) < 4.8) {
      return {
        x: SCHOOL.x,
        z: SCHOOL.z,
        n: `${SCHOOL.ic} ${SCHOOL.n}`,
        pieChip: '🏫 Escuelita y Bus Escolar',
        d: 'Clases divertidas de colores, letras, música, ciencias y conexión directa con la Escuela Normal del juego.',
        o: () => [
          ['🏫 Abrir Panel de Escuelita y Escuela Normal', () => { openHub('escuela'); return ''; }, 'pri'],
          ['🚌 Ir en Bus Escolar a la Escuela Normal (Instituto Técnico Cero)', () => goToNormalSchool('travel').msg, 'pri'],
          ['🎓 Ver Cursos de la Escuela Normal (Instituto Técnico Cero)', () => goToNormalSchool('open_menu').msg],
          ...SCHOOL.activities.slice(0, 4).map(a => [`${a.ic} ${a.n}`, () => {
            if (typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
              return WORK_SHIFT.start({ title: `${a.ic} ${a.n}`, subtitle: 'Actividad en la Escuelita', timed: true, durationSec: 3.5, gameMinutes: 20, anim: 'use', maxRadius: 5, onComplete: () => attendSchoolActivity(a.id).msg });
            }
            return attendSchoolActivity(a.id).msg;
          }])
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
          o: () => Object.values(BEACH_ACTIVITIES).map(a => [`${a.ic} ${a.n}`, () => {
            if (typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud')) {
              return WORK_SHIFT.start({ title: `${a.ic} ${a.n}`, subtitle: 'Disfrutando en la playa', timed: true, durationSec: 3.5, gameMinutes: 20, anim: 'wave', maxRadius: 6, onComplete: () => beachActivity(a.id).msg });
            }
            return beachActivity(a.id).msg;
          }, 'pri'])
        };
      }
    }
    return null;
  }

  function outdoorObjects() {
    const attractionModels = {
      rueda_fortuna: ['wheel-support', '#f472b6'],
      carrusel: ['carousel', '#facc15'],
      tren_magico: ['train-track', '#38bdf8'],
      montana_rusa: ['coaster', '#ef4444'],
      parque_acuatico: ['waterpark', '#0ea5e9'],
      puesto_algodon: ['cotton-stand', '#ec4899'],
      castillo_inflable: ['bounce-castle', '#a855f7'],
      carritos_chocones: ['bumper-arena', '#38bdf8'],
      feria_premios: ['prize-booth', '#facc15'],
      teatro_magia: ['theater', '#dc2626']
    };
    return [
      { id: 'entrance', model: 'entrance', x: -88, z: -118, lightColor: '#f43f5e' },
      ...Object.entries(attractionModels).map(([id, [model, lightColor]]) => ({
        id, model, motion: id, x: ATTRACTIONS[id].x, z: ATTRACTIONS[id].z, lightColor
      })),
      { id: SOUVENIR_SHOP.id, model: 'souvenir-shop', x: SOUVENIR_SHOP.x,
        z: SOUVENIR_SHOP.z, motion: 'souvenir-shop', lightColor: '#a855f7' },
      { id: SCHOOL.id, model: 'school', x: SCHOOL.x, z: SCHOOL.z, lightColor: '#38bdf8' }
    ];
  }

  // Dibujo en el mundo de todas las atracciones, arco de entrada, tienda y escuelita de Isla Mágica
  function drawWorldExtras(L, P, vis, blocked) {
    if (!L || !P || !vis || typeof ctx === 'undefined' || !ctx) return;
    const t = typeof tm === 'number' ? tm : 0;
    const renderPark = (key, x, z) => {
      if (typeof window === 'undefined' || typeof window.ISLA_MODEL_RENDER !== 'function') return false;
      const model = window.ISLA_MODEL_DATA?.models[`building:magic-${key}`];
      return !!(model && window.ISLA_MODEL_RENDER(`building:magic-${key}`,
        { x, z }, model.bounds, { ax: 'z', dir: 1 }, '#a855f7'));
    };

    // 0. Arco de Bienvenida «ISLA MÁGICA» en la entrada sur (-88, -118)
    if (vis(-88, -118) && (!blocked || !blocked(-88, -118))) {
      L.push([-118, () => {
        const a = P(-88, -118);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        if (renderPark('entrance', -88, -118)) {
          if (s > 4.2) {
            ctx.save(); ctx.font = `900 ${Math.max(8, s * .44)}px system-ui`;
            ctx.textAlign = 'center'; ctx.fillStyle = '#be185d';
            ctx.fillText('✨ ISLA MÁGICA ✨', cx, by - s * 3.42);
            ctx.restore();
          }
          return;
        }
        ctx.save();
        ctx.fillStyle = '#f43f5e'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
        ctx.fillRect(cx - s * 3.8, by - s * 3.1, s * 0.65, s * 3.1); ctx.strokeRect(cx - s * 3.8, by - s * 3.1, s * 0.65, s * 3.1);
        ctx.fillRect(cx + s * 3.15, by - s * 3.1, s * 0.65, s * 3.1); ctx.strokeRect(cx + s * 3.15, by - s * 3.1, s * 0.65, s * 3.1);
        const cols = ['#ef4444', '#f59e0b', '#22c55e', '#38bdf8', '#a855f7'];
        cols.forEach((col, i) => {
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, s * 0.22);
          ctx.beginPath(); ctx.arc(cx, by - s * 2.5, s * (3.5 - i * 0.24), Math.PI, 0); ctx.stroke();
        });
        if (s > 4.2) {
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
          ctx.fillRect(cx - s * 2.6, by - s * 3.6, s * 5.2, s * 0.9); ctx.strokeRect(cx - s * 2.6, by - s * 3.6, s * 5.2, s * 0.9);
          ctx.font = `900 ${Math.max(8, s * 0.44)}px system-ui`; ctx.textAlign = 'center';
          ctx.fillStyle = '#be185d'; ctx.fillText('✨ ISLA MÁGICA ✨', cx, by - s * 3.0);
        }
        ctx.restore();
      }]);
    }

    // 1. Rueda de la Fortuna giratoria con luces
    const rf = ATTRACTIONS.rueda_fortuna;
    if (vis(rf.x, rf.z) && (!blocked || !blocked(rf.x, rf.z))) {
      L.push([rf.z, () => {
        const a = P(rf.x, rf.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], cy = a[1] - s * 4.0, rad = s * 2.9;
        const modeled = renderPark('wheel-support', rf.x, rf.z);
        ctx.save();
        if (!modeled) {
          ctx.strokeStyle = '#334155'; ctx.lineWidth = Math.max(2, s * 0.16);
          ctx.beginPath(); ctx.moveTo(cx - s * 1.5, a[1]); ctx.lineTo(cx, cy); ctx.lineTo(cx + s * 1.5, a[1]); ctx.stroke();
        }
        ctx.strokeStyle = '#f472b6'; ctx.lineWidth = Math.max(2, s * 0.16);
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = Math.max(1.2, s * 0.08);
        ctx.beginPath(); ctx.arc(cx, cy, rad * 0.62, 0, Math.PI * 2); ctx.stroke();
        const cols = ['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#facc15', '#22d3ee'];
        for (let i = 0; i < 8; i++) {
          const ang = t * 0.45 + (i * Math.PI) / 4;
          const gx = cx + Math.cos(ang) * rad, gy = cy + Math.sin(ang) * rad;
          ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1, s * 0.05);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(gx, gy); ctx.stroke();
          ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(gx, gy, Math.max(3, s * 0.36), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(3, s * 0.42), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }]);
    }

    // 2. Carrusel colorido con caballitos animados
    const cr = ATTRACTIONS.carrusel;
    if (vis(cr.x, cr.z) && (!blocked || !blocked(cr.x, cr.z))) {
      L.push([cr.z, () => {
        const a = P(cr.x, cr.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        const modeled = renderPark('carousel', cr.x, cr.z);
        ctx.save();
        if (!modeled) {
          ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(cx, by, s * 2.1, s * 0.65, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.fillRect(cx - s * 0.14, by - s * 2.2, s * 0.28, s * 2.2);
        }
        const hCols = ['#f472b6', '#38bdf8', '#a78bfa', '#fb923c'];
        for (let i = 0; i < 4; i++) {
          const ph = t * 1.4 + i * (Math.PI / 2);
          const hx = cx + Math.cos(ph) * s * 1.35;
          const hy = by - s * 0.85 + Math.sin(ph * 2) * s * 0.22;
          ctx.strokeStyle = '#eab308'; ctx.lineWidth = Math.max(1, s * 0.06);
          ctx.beginPath(); ctx.moveTo(hx, by - s * 2.1); ctx.lineTo(hx, by - s * 0.1); ctx.stroke();
          ctx.fillStyle = hCols[i]; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
          ctx.fillRect(hx - s * 0.24, hy - s * 0.22, s * 0.48, s * 0.34); ctx.strokeRect(hx - s * 0.24, hy - s * 0.22, s * 0.48, s * 0.34);
        }
        if (!modeled) {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath(); ctx.moveTo(cx - s * 2.2, by - s * 2.1); ctx.lineTo(cx, by - s * 3.6); ctx.lineTo(cx + s * 2.2, by - s * 2.1); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.moveTo(cx - s * 0.85, by - s * 2.1); ctx.lineTo(cx, by - s * 3.6); ctx.lineTo(cx + s * 0.85, by - s * 2.1); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
      }]);
    }

    // 3. Montaña Rusa Familiar con colinas y tren animado
    const mr = ATTRACTIONS.montana_rusa;
    if (vis(mr.x, mr.z) && (!blocked || !blocked(mr.x, mr.z))) {
      L.push([mr.z, () => {
        const a = P(mr.x, mr.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        const modeled = renderPark('coaster', mr.x, mr.z);
        ctx.save();
        if (!modeled) {
          ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1.2, s * 0.09);
          for (let i = -3; i <= 3; i++) {
            const px = cx + i * s * 0.95;
            const py = by - s * (1.7 + Math.sin(i * 1.15) * 1.15);
            ctx.beginPath(); ctx.moveTo(px, by); ctx.lineTo(px, py); ctx.stroke();
          }
          ctx.strokeStyle = '#ef4444'; ctx.lineWidth = Math.max(2, s * 0.16);
          ctx.beginPath();
          for (let k = -30; k <= 30; k++) {
            const u = k / 10;
            const px = cx + u * s * 0.95;
            const py = by - s * (1.7 + Math.sin(u * 1.15) * 1.15);
            if (k === -30) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        const carU = ((t * 1.5) % 6) - 3;
        const carCols = ['#facc15', '#38bdf8', '#a855f7'];
        carCols.forEach((cc, idx) => {
          const u = carU - idx * 0.42;
          if (u < -3 || u > 3) return;
          const px = cx + u * s * 0.95;
          const py = by - s * (1.88 + Math.sin(u * 1.15) * 1.15);
          ctx.fillStyle = cc; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.1;
          ctx.fillRect(px - s * 0.24, py - s * 0.22, s * 0.48, s * 0.34); ctx.strokeRect(px - s * 0.24, py - s * 0.22, s * 0.48, s * 0.34);
        });
        ctx.restore();
      }]);
    }

    // 4. Tren Mágico animado
    const tr = ATTRACTIONS.tren_magico;
    if (vis(tr.x, tr.z) && (!blocked || !blocked(tr.x, tr.z))) {
      L.push([tr.z, () => {
        const a = P(tr.x, tr.z);
        if (!a || a[2] < 1.8) return;
        renderPark('train-track', tr.x, tr.z);
        const s = a[2], cx = a[0] + Math.sin(t * 0.9) * s * 1.3, by = a[1];
        ctx.save();
        ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.2;
        ctx.fillRect(cx - s * 1.3, by - s * 1.25, s * 1.35, s * 0.95); ctx.strokeRect(cx - s * 1.3, by - s * 1.25, s * 1.35, s * 0.95);
        ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - s * 1.15, by - s * 1.75, s * 0.32, s * 0.5);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(cx + s * 0.18, by - s * 1.1, s * 1.1, s * 0.8); ctx.strokeRect(cx + s * 0.18, by - s * 1.1, s * 1.1, s * 0.8);
        ctx.fillStyle = '#facc15';
        [-0.95, -0.35, 0.45, 0.98].forEach(wx => {
          ctx.beginPath(); ctx.arc(cx + wx * s, by - s * 0.25, Math.max(2, s * 0.24), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        // Humito blanco festivo
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath(); ctx.arc(cx - s * 1.0, by - s * (2.0 + (t % 1) * 0.6), Math.max(2, s * 0.26), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }]);
    }

    // 5. Parque Acuático Chapoteadero (tobogán + chorros de agua)
    const pa = ATTRACTIONS.parque_acuatico;
    if (vis(pa.x, pa.z) && (!blocked || !blocked(pa.x, pa.z))) {
      L.push([pa.z, () => {
        const a = P(pa.x, pa.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        const modeled = renderPark('waterpark', pa.x, pa.z);
        ctx.save();
        if (!modeled) {
          ctx.fillStyle = '#06b6d4'; ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.ellipse(cx, by, s * 2.5, s * 0.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Tobogán arcoíris
          ctx.strokeStyle = '#f97316'; ctx.lineWidth = Math.max(3, s * 0.35);
          ctx.beginPath(); ctx.moveTo(cx - s * 1.6, by - s * 2.6); ctx.quadraticCurveTo(cx - s * 0.4, by - s * 1.5, cx + s * 0.8, by - s * 0.2); ctx.stroke();
          ctx.strokeStyle = '#334155'; ctx.lineWidth = Math.max(1.5, s * 0.12);
          ctx.beginPath(); ctx.moveTo(cx - s * 1.6, by - s * 2.6); ctx.lineTo(cx - s * 1.6, by - s * 0.1); ctx.stroke();
        }
        // Chorritos brillantes
        const hJet = s * (1.2 + Math.sin(t * 5) * 0.28);
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = Math.max(1.5, s * 0.12);
        ctx.beginPath(); ctx.moveTo(cx + s * 1.1, by - s * 0.2); ctx.quadraticCurveTo(cx + s * 1.5, by - hJet, cx + s * 1.9, by - s * 0.1); ctx.stroke();
        ctx.restore();
      }]);
    }

    // 6. Puesto de Algodón de Azúcar y Helados
    const al = ATTRACTIONS.puesto_algodon;
    if (vis(al.x, al.z) && (!blocked || !blocked(al.x, al.z))) {
      L.push([al.z, () => {
        const a = P(al.x, al.z);
        if (!a || a[2] < 1.8) return;
        if (renderPark('cotton-stand', al.x, al.z)) return;
        const s = a[2], cx = a[0], by = a[1];
        ctx.save();
        ctx.fillStyle = '#fbcfe8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.3;
        ctx.fillRect(cx - s * 1.3, by - s * 1.3, s * 2.6, s * 1.3); ctx.strokeRect(cx - s * 1.3, by - s * 1.3, s * 2.6, s * 1.3);
        ctx.fillStyle = '#ec4899';
        ctx.fillRect(cx - s * 1.5, by - s * 2.1, s * 3.0, s * 0.65); ctx.strokeRect(cx - s * 1.5, by - s * 2.1, s * 3.0, s * 0.65);
        ctx.fillStyle = '#f9a8d4';
        ctx.beginPath(); ctx.arc(cx, by - s * 2.55, Math.max(3, s * 0.55), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }]);
    }

    // 7. Castillo Inflable Arcoíris
    const ci = ATTRACTIONS.castillo_inflable;
    if (vis(ci.x, ci.z) && (!blocked || !blocked(ci.x, ci.z))) {
      L.push([ci.z, () => {
        const a = P(ci.x, ci.z);
        if (!a || a[2] < 1.8) return;
        if (renderPark('bounce-castle', ci.x, ci.z)) return;
        const s = a[2], cx = a[0], by = a[1], bounce = Math.sin(t * 4) * s * 0.08;
        ctx.save();
        ctx.fillStyle = '#a855f7'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.3;
        ctx.fillRect(cx - s * 1.8, by - s * 1.7 + bounce, s * 3.6, s * 1.7 - bounce); ctx.strokeRect(cx - s * 1.8, by - s * 1.7 + bounce, s * 3.6, s * 1.7 - bounce);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(cx - s * 2.0, by - s * 2.4 + bounce, s * 0.7, s * 2.4 - bounce); ctx.strokeRect(cx - s * 2.0, by - s * 2.4 + bounce, s * 0.7, s * 2.4 - bounce);
        ctx.fillRect(cx + s * 1.3, by - s * 2.4 + bounce, s * 0.7, s * 2.4 - bounce); ctx.strokeRect(cx + s * 1.3, by - s * 2.4 + bounce, s * 0.7, s * 2.4 - bounce);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath(); ctx.arc(cx, by - s * 0.4, s * 0.65, Math.PI, 0); ctx.fill(); ctx.stroke();
        ctx.restore();
      }]);
    }

    // 8. Carritos Chocones Neón
    const cc = ATTRACTIONS.carritos_chocones;
    if (vis(cc.x, cc.z) && (!blocked || !blocked(cc.x, cc.z))) {
      L.push([cc.z, () => {
        const a = P(cc.x, cc.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        const modeled = renderPark('bumper-arena', cc.x, cc.z);
        ctx.save();
        if (!modeled) {
          ctx.fillStyle = '#312e81'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6;
          ctx.fillRect(cx - s * 2.2, by - s * 2.2, s * 4.4, s * 0.6); ctx.strokeRect(cx - s * 2.2, by - s * 2.2, s * 4.4, s * 0.6);
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = Math.max(1.2, s * 0.1);
          ctx.beginPath(); ctx.moveTo(cx - s * 2.0, by); ctx.lineTo(cx - s * 2.0, by - s * 1.6); ctx.moveTo(cx + s * 2.0, by); ctx.lineTo(cx + s * 2.0, by - s * 1.6); ctx.stroke();
        }
        const bCols = ['#f43f5e', '#22c55e', '#facc15'];
        bCols.forEach((col, i) => {
          const bx = cx + Math.sin(t * (1.8 + i * 0.5) + i * 2) * s * 1.35;
          ctx.fillStyle = col; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.ellipse(bx, by - s * 0.3, s * 0.42, s * 0.24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      }]);
    }

    // 9. Feria de Aros y Peluches
    const fp = ATTRACTIONS.feria_premios;
    if (vis(fp.x, fp.z) && (!blocked || !blocked(fp.x, fp.z))) {
      L.push([fp.z, () => {
        const a = P(fp.x, fp.z);
        if (!a || a[2] < 1.8) return;
        if (renderPark('prize-booth', fp.x, fp.z)) return;
        const s = a[2], cx = a[0], by = a[1];
        ctx.save();
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.3;
        ctx.fillRect(cx - s * 1.6, by - s * 1.5, s * 3.2, s * 1.5); ctx.strokeRect(cx - s * 1.6, by - s * 1.5, s * 3.2, s * 1.5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(cx - s * 1.8, by - s * 2.2, s * 3.6, s * 0.7); ctx.strokeRect(cx - s * 1.8, by - s * 2.2, s * 3.6, s * 0.7);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(cx, by - s * 1.85, Math.max(2.5, s * 0.26), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }]);
    }

    // 10. Anfiteatro de Magia y Títeres
    const tm2 = ATTRACTIONS.teatro_magia;
    if (vis(tm2.x, tm2.z) && (!blocked || !blocked(tm2.x, tm2.z))) {
      L.push([tm2.z, () => {
        const a = P(tm2.x, tm2.z);
        if (!a || a[2] < 1.8) return;
        if (renderPark('theater', tm2.x, tm2.z)) return;
        const s = a[2], cx = a[0], by = a[1];
        ctx.save();
        ctx.fillStyle = '#7c2d12'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
        ctx.fillRect(cx - s * 2.4, by - s * 0.55, s * 4.8, s * 0.55); ctx.strokeRect(cx - s * 2.4, by - s * 0.55, s * 4.8, s * 0.55);
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(cx - s * 2.1, by - s * 2.5, s * 4.2, s * 1.95); ctx.strokeRect(cx - s * 2.1, by - s * 2.5, s * 4.2, s * 1.95);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(cx - s * 2.1, by - s * 2.5, s * 0.7, s * 1.95);
        ctx.fillRect(cx + s * 1.4, by - s * 2.5, s * 0.7, s * 1.95);
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(cx, by - s * 2.75, Math.max(3, s * 0.45), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }]);
    }

    // 11. Tiendita de Recuerdos y Globos
    if (vis(SOUVENIR_SHOP.x, SOUVENIR_SHOP.z) && (!blocked || !blocked(SOUVENIR_SHOP.x, SOUVENIR_SHOP.z))) {
      L.push([SOUVENIR_SHOP.z, () => {
        const a = P(SOUVENIR_SHOP.x, SOUVENIR_SHOP.z);
        if (!a || a[2] < 1.8) return;
        const s = a[2], cx = a[0], by = a[1];
        const modeled = renderPark('souvenir-shop', SOUVENIR_SHOP.x, SOUVENIR_SHOP.z);
        ctx.save();
        if (!modeled) {
          ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.3;
          ctx.fillRect(cx - s * 1.5, by - s * 1.5, s * 3.0, s * 1.5); ctx.strokeRect(cx - s * 1.5, by - s * 1.5, s * 3.0, s * 1.5);
          ctx.fillStyle = '#8b5cf6';
          ctx.fillRect(cx - s * 1.7, by - s * 2.15, s * 3.4, s * 0.65); ctx.strokeRect(cx - s * 1.7, by - s * 2.15, s * 3.4, s * 0.65);
        }
        // Globos flotantes
        const gCols = ['#f43f5e', '#38bdf8', '#facc15'];
        gCols.forEach((col, i) => {
          const gx = cx + (i - 1) * s * 0.65;
          const gy = by - s * (2.85 + Math.sin(t * 2.5 + i) * 0.16);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(gx, by - s * 2.15); ctx.lineTo(gx, gy); ctx.stroke();
          ctx.fillStyle = col; ctx.strokeStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(gx, gy, Math.max(2.5, s * 0.34), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.restore();
      }]);
    }

    // 12. Edificio Escuelita Infantil con letrero de Bus Escolar
    if (vis(SCHOOL.x, SCHOOL.z) && (!blocked || !blocked(SCHOOL.x, SCHOOL.z))) {
      L.push([SCHOOL.z, () => {
        const a = P(SCHOOL.x, SCHOOL.z);
        if (!a || a[2] < 2) return;
        const s = a[2];
        if (renderPark('school', SCHOOL.x, SCHOOL.z)) {
          if (s > 5) {
            ctx.save(); ctx.font = `900 ${Math.max(8, s * .42)}px system-ui`;
            ctx.textAlign = 'center'; ctx.fillStyle = '#0f172a';
            ctx.fillText('ESCUELITA · BUS ESCOLAR', a[0], a[1] - s * 2.72);
            ctx.restore();
          }
          return;
        }
        ctx.save();
        ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
        ctx.fillRect(a[0] - s * 2.8, a[1] - s * 2.4, s * 5.6, s * 2.4); ctx.strokeRect(a[0] - s * 2.8, a[1] - s * 2.4, s * 5.6, s * 2.4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(a[0] - s * 3.1, a[1] - s * 2.4); ctx.lineTo(a[0], a[1] - s * 3.7); ctx.lineTo(a[0] + s * 3.1, a[1] - s * 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ec4899'; ctx.fillRect(a[0] - s * 0.6, a[1] - s * 1.3, s * 1.2, s * 1.3);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(a[0] - s * 2.2, a[1] - s * 1.6, s * 1.1, s * 0.9); ctx.strokeRect(a[0] - s * 2.2, a[1] - s * 1.6, s * 1.1, s * 0.9);
        ctx.fillRect(a[0] + s * 1.1, a[1] - s * 1.6, s * 1.1, s * 0.9); ctx.strokeRect(a[0] + s * 1.1, a[1] - s * 1.6, s * 1.1, s * 0.9);
        if (s > 5) {
          ctx.font = `900 ${Math.max(8, s * 0.42)}px system-ui`; ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a'; ctx.fillText('🏫 ESCUELITA · BUS ESCOLAR', a[0], a[1] - s * 2.65);
        }
        ctx.restore();
      }]);
    }
  }

  // Interfaz unificada "🎡 Isla Mágica, Premios, Escuela, Playa y Ropa"
  function openHub(tab = 'parque', remoteTargetId = '', notice = '') {
    if (typeof show !== 'function') return;
    const fw = ensure();
    const escFn = typeof esc === 'function' ? esc : s => String(s);
    const totalAtt = Object.keys(ATTRACTIONS).length;
    const tabs = [
      ['parque', '🎡 Parque'],
      ['premios', `🎁 Premios (${fw.parkTickets}🎟️)`],
      ['escuela', '🏫 Escuela'],
      ['playa', '🏖️ Playa'],
      ['ropa', '👗 Ropa'],
      ['cuarto', '🛏️ Cuarto']
    ];
    const tabBar = `<div style="display:flex;gap:4px;margin:8px 0;flex-wrap:wrap">${tabs.map(([id, lb]) => `<button type="button" class="store-back" style="margin:0;padding:5px 8px;font-size:11px;${tab === id ? 'background:#ec4899;color:#fff;border-color:#f472b6' : ''}" data-fw-tab="${id}">${lb}</button>`).join('')}</div>`;
    let bodyHtml = '';
    const actions = [];

    if (tab === 'parque') {
      bodyHtml = `<div class="card"><h4><span>🎡 Gran Parque Isla Mágica</span><span>🎟️ ${fw.parkTickets} boletos · ${fw.visitedAttractions.length}/${totalAtt} zonas</span></h4><div style="font-size:11px;color:var(--mut)">${fw.parkMedal ? '🏆 ¡Tienes la Medalla Explorador de Isla Mágica!' : 'Visita 6 atracciones distintas para ganar la 🏆 Medalla Explorador (+6 ⭐ y +10 🎟️).'} ¡Gratis para niños en Modo Niños!</div></div>`;
      actions.push({
        ic: '🚌',
        lb: 'Ir ahora en Bus Mágico a Isla Mágica',
        sub: 'Te lleva directo al Arco de Entrada del parque (arriba de Valle Verde)',
        price: 'Ir ya',
        stay: 1,
        fn: () => travelToPark('travel', remoteTargetId).msg
      });
      actions.push({
        ic: '📍',
        lb: 'Marcar ruta GPS al Parque Isla Mágica',
        sub: 'Te guía con flecha por la carretera hasta la entrada del parque',
        price: 'GPS',
        stay: 1,
        fn: () => travelToPark('gps').msg
      });
      Object.values(ATTRACTIONS).forEach(att => {
        const done = fw.visitedAttractions.includes(att.id);
        actions.push({
          ic: att.ic,
          lb: `${att.n}${done ? ' ✓' : ''}`,
          sub: `${att.zone} · ${att.desc} (+${att.tickets || 2} 🎟️)`,
          price: fmt(att.price),
          stay: 1,
          fn: () => rideAttraction(att.id, remoteTargetId).msg
        });
      });
    } else if (tab === 'premios') {
      bodyHtml = `<div class="card"><h4><span>🎁 Tiendita de Recuerdos y Globos</span><span>🎟️ ${fw.parkTickets} boletos · ${fw.ownedSouvenirs.length}/${SOUVENIRS.length}</span></h4><div style="font-size:11px;color:var(--mut)">Gana 🎟️ Boletos Mágicos en las atracciones y la Feria de Aros para canjear premios exclusivos.</div></div>`;
      SOUVENIRS.forEach(s => {
        const owned = fw.ownedSouvenirs.includes(s.id);
        actions.push({
          ic: s.ic,
          lb: owned ? `${s.n} (En tu colección)` : `Canjear ${s.n}`,
          sub: `${s.desc} (+${s.stars} ⭐)`,
          price: owned ? 'Tuyo ✓' : `${s.tickets} 🎟️`,
          stay: 1,
          fn: () => redeemSouvenir(s.id, true).msg
        });
        if (!owned && fw.parkTickets < s.tickets) {
          actions.push({
            ic: '💵',
            lb: `Comprar ${s.n} con dinero`,
            sub: 'Si aún no tienes suficientes boletos mágicos',
            price: fmt(s.price),
            stay: 1,
            fn: () => redeemSouvenir(s.id, false).msg
          });
        }
      });
    } else if (tab === 'escuela') {
      bodyHtml = `<div class="card"><h4><span>🏫 ${SCHOOL.n}</span><span>${fw.schoolEnrolled ? `✅ Inscrita · ${fw.schoolDays} clases` : 'Sin inscripción'}</span></h4><div style="font-size:11px;color:var(--mut)">${fw.schoolDiploma ? '🎓 ¡Diploma Estrellitas del Caribe obtenido! Tienes beca para estudiar en la Escuela Normal.' : 'Completa 5 clases divertidas para ganar el Diploma infantil, o ve directo a la Escuela Normal del juego.'}</div></div>`
        + `<div class="card"><h4><span>🎓 Escuela Normal del Juego</span><span>${fw.normalSchoolVisits} visitas</span></h4><div style="font-size:11px;color:var(--mut)">${NORMAL_SCHOOL.n} en Distrito Central (Prof. Elena Ríos): Educación Básica, Bachillerato, aulas reales y cursos.</div></div>`;
      actions.push({
        ic: '🚌',
        lb: 'Ir en Bus Escolar a la Escuela Normal (Instituto Técnico Cero)',
        sub: 'Te lleva directo a la puerta de la escuela normal en Distrito Central',
        price: 'Ir ya',
        stay: 1,
        fn: () => goToNormalSchool('travel', remoteTargetId).msg
      });
      actions.push({
        ic: '📍',
        lb: 'Marcar ruta GPS a la Escuela Normal',
        sub: 'Te guía caminando o en carro hasta el Instituto Técnico Cero',
        price: 'GPS',
        stay: 1,
        fn: () => goToNormalSchool('gps').msg
      });
      actions.push({
        ic: '🎓',
        lb: 'Abrir Clases y Cursos de la Escuela Normal',
        sub: 'Educación Básica (becada en Modo Niños), Bachillerato y talleres con Prof. Elena Ríos',
        price: 'Abrir',
        fn: () => { goToNormalSchool('open_menu'); return ''; }
      });
      if (!fw.schoolEnrolled || remoteTargetId) {
        actions.push({ ic: '📝', lb: remoteTargetId ? 'Apuntar a mi hija en la Escuelita' : 'Inscribirse en la Escuelita Infantil', sub: 'Matrícula única para clases de pintura, letras, música y ciencias', price: fmt(SCHOOL.enrollFee), stay: 1, fn: () => enrollInSchool(remoteTargetId).msg });
      }
      SCHOOL.activities.forEach(a => {
        const timed = typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud');
        actions.push({ ic: a.ic, lb: a.n, sub: a.desc, price: `+${a.stars} ⭐`, stay: timed ? 0 : 1, fn: () => {
          if (timed) return WORK_SHIFT.start({ title: `${a.ic} ${a.n}`, subtitle: 'Actividad en la Escuelita', timed: true, durationSec: 3.5, gameMinutes: 20, anim: 'use', maxRadius: 5, onComplete: () => attendSchoolActivity(a.id).msg });
          return attendSchoolActivity(a.id).msg;
        } });
      });
    } else if (tab === 'playa') {
      bodyHtml = `<div class="card"><h4><span>🏖️ Baño y Juegos en la Playa</span><span>🏊 ${fw.beachSwimsTotal} baños · 🏰 ${fw.sandCastles} castillos</span></h4><div style="font-size:11px;color:var(--mut)">Disponible en Costa Dorada y Bahía Esmeralda.</div></div>`;
      Object.values(BEACH_ACTIVITIES).forEach(a => {
        const timed = !remoteTargetId && typeof WORK_SHIFT !== 'undefined' && WORK_SHIFT.start && typeof document !== 'undefined' && document.getElementById('workShiftHud');
        actions.push({ ic: a.ic, lb: a.n, sub: a.desc, price: `+${a.stars} ⭐`, stay: timed ? 0 : 1, fn: () => {
          if (timed) return WORK_SHIFT.start({ title: `${a.ic} ${a.n}`, subtitle: 'Disfrutando en la playa', timed: true, durationSec: 3.5, gameMinutes: 20, anim: 'wave', maxRadius: 6, onComplete: () => beachActivity(a.id, remoteTargetId).msg });
          return beachActivity(a.id, remoteTargetId).msg;
        } });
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

    const html = `<div class="storefront"><div class="store-hero"><small>EXPANSIÓN FAMILIAR · ISLA CERO</small><strong>🎡 Isla Mágica, Escuela, Playa y Ropa</strong><span>Gran parque de diversiones con 10 atracciones, premios, Escuelita conectada a la Escuela Normal y diversión en familia.</span>${notice ? `<div class="store-notice" role="status">${escFn(notice)}</div>` : ''}</div>${tabBar}${bodyHtml}`
      + `<div class="store-list">${actions.map((a, i) => `<div class="store-entry"><button type="button" class="store-product" data-fw-act="${i}"><span class="store-icon" aria-hidden="true">${a.ic}</span><span class="store-copy"><strong>${escFn(a.lb)}</strong><small>${escFn(a.sub)}</small></span><span class="store-price">${escFn(a.price)}</span></button></div>`).join('')}</div>`
      + `<button type="button" class="store-back" data-fw-back>← Volver</button></div>`;

    show({ n: '🎡 Isla Mágica y Familia', phone: 1, o: () => [] }, 'Gran parque de diversiones, premios, escuelita, escuela normal, playa, ropa y cuarto infantil.', html);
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
    SOUVENIR_SHOP,
    SOUVENIRS,
    SCHOOL,
    NORMAL_SCHOOL,
    BEACH_SPOTS,
    BEACH_ACTIVITIES,
    KID_OUTFITS,
    KIDS_ROOM_ITEMS,
    outdoorObjects,
    ensure,
    rideAttraction,
    redeemSouvenir,
    travelToPark,
    enrollInSchool,
    attendSchoolActivity,
    goToNormalSchool,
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
