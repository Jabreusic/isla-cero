// ISLA CERO — 65: Sistema Animalia — Fauna Urbana, Mascotas, Callejeros, Comportamientos, Adopción y Cuidado

var ANIMALIA_SPECIES = {
  perro: {
    id: 'perro',
    label: 'Perro',
    icon: '🐶',
    adoptable: true,
    domestic: true,
    baseSpeed: 1.9,
    runSpeed: 3.6,
    scale: 1.0,
    canGuard: true,
    canFollow: true,
    pestControl: false,
    sounds: ['¡Guau!', '¡Guau guau!', '*mueve la cola*', '*olfatea curioso*'],
    happySounds: ['¡Guau! ❤️', '*salta feliz*', '*mueve la cola rápido*'],
    hungrySounds: ['*gime bajito* 🍖', '*mira tu mochila*'],
    guardSounds: ['¡GRRR! ¡GUAU!', '¡GUAU! (Alerta)'],
    breeds: [
      { id: 'sato', n: 'Sato criollo', c: '#b07d4f', accent: '#f3e5c8', size: 1.0 },
      { id: 'canela', n: 'Mestizo canela', c: '#c97b3a', accent: '#fde68a', size: 0.95 },
      { id: 'negro', n: 'Perro guardián oscuro', c: '#334155', accent: '#cbd5e1', size: 1.12 },
      { id: 'manchado', n: 'Sato manchado', c: '#e2e8f0', accent: '#78350f', size: 0.96 },
      { id: 'cachorro', n: 'Cachorro barrial', c: '#d4a373', accent: '#fef3c7', size: 0.78 }
    ]
  },
  gato: {
    id: 'gato',
    label: 'Gato',
    icon: '🐱',
    adoptable: true,
    domestic: true,
    baseSpeed: 1.65,
    runSpeed: 3.4,
    scale: 0.78,
    canGuard: false,
    canFollow: true,
    pestControl: true,
    sounds: ['Miau~', '*observa atento*', '*se lame la pata*', 'Mrrp~'],
    happySounds: ['*ronronea* ❤️', 'Miau~ ♪', '*se frota en tu pierna*'],
    hungrySounds: ['Miauu... 🐟', '*maúlla insistente*'],
    guardSounds: ['¡Fsss!'],
    breeds: [
      { id: 'atigrado', n: 'Gato atigrado', c: '#d97706', accent: '#78350f', size: 0.8 },
      { id: 'barrial_gris', n: 'Gato gris barrial', c: '#64748b', accent: '#e2e8f0', size: 0.78 },
      { id: 'tuxedo', n: 'Gato smoking', c: '#1e293b', accent: '#f8fafc', size: 0.8 },
      { id: 'calico', n: 'Gata tricolor', c: '#f8fafc', accent: '#ea580c', size: 0.76 },
      { id: 'siames', n: 'Siamés criollo', c: '#fef3c7', accent: '#57534e', size: 0.78 }
    ]
  },
  ave: {
    id: 'ave',
    label: 'Ave',
    icon: '🦜',
    adoptable: false,
    domestic: false,
    baseSpeed: 1.25,
    runSpeed: 4.2,
    scale: 0.58,
    canFly: true,
    canGuard: false,
    canFollow: false,
    pestControl: false,
    sounds: ['¡Pío pío!', 'Currucucú~', '*picotea migas*', '*aletea*'],
    happySounds: ['¡Pío! ♪', '*silba alegre*'],
    hungrySounds: ['*picotea el suelo*'],
    guardSounds: ['¡Krá!'],
    breeds: [
      { id: 'paloma', n: 'Paloma de plaza', c: '#94a3b8', accent: '#475569', size: 0.55, adoptable: false },
      { id: 'cotorra', n: 'Cotorra caribeña', c: '#16a34a', accent: '#ef4444', size: 0.62, adoptable: true },
      { id: 'gaviota', n: 'Gaviota costera', c: '#f8fafc', accent: '#64748b', size: 0.66, adoptable: false },
      { id: 'cigua', n: 'Cigua palmera', c: '#78716c', accent: '#fde68a', size: 0.54, adoptable: false },
      { id: 'guaraguao', n: 'Guaraguao isleño', c: '#713f12', accent: '#fef3c7', size: 0.78, adoptable: false }
    ]
  },
  iguana: {
    id: 'iguana',
    label: 'Iguana',
    icon: '🦎',
    adoptable: false,
    domestic: false,
    baseSpeed: 0.85,
    runSpeed: 2.5,
    scale: 0.72,
    canGuard: false,
    canFollow: false,
    pestControl: false,
    sounds: ['*toma el sol*', '*mueve la cabeza*', '*parpadea lento*'],
    happySounds: ['*mastica fruta* 🍍'],
    hungrySounds: ['*busca hojas*'],
    guardSounds: ['*agita la cola*'],
    breeds: [
      { id: 'verde', n: 'Iguana verde caribeña', c: '#4d7c0f', accent: '#84cc16', size: 0.72 },
      { id: 'rinoceronte', n: 'Iguana de roca', c: '#6b705c', accent: '#a3b18a', size: 0.78 }
    ]
  },
  gallo: {
    id: 'gallo',
    label: 'Gallo criollo',
    icon: '🐓',
    adoptable: false,
    domestic: false,
    baseSpeed: 1.15,
    runSpeed: 2.8,
    scale: 0.68,
    canGuard: false,
    canFollow: false,
    pestControl: false,
    sounds: ['¡Kikirikí!', 'Cocorocó~', '*escarba la tierra*'],
    happySounds: ['*picotea maíz* 🌽'],
    hungrySounds: ['*escarba buscando grano*'],
    guardSounds: ['¡KOKOROKÓ!'],
    breeds: [
      { id: 'giro', n: 'Gallo giro', c: '#b45309', accent: '#dc2626', size: 0.7 },
      { id: 'gallina', n: 'Gallina criolla', c: '#d97706', accent: '#fef3c7', size: 0.64 },
      { id: 'pelea', n: 'Gallo de pelea bravo', c: '#991b1b', accent: '#facc15', size: 0.74 }
    ]
  },
  chivo: {
    id: 'chivo',
    label: 'Chivo criollo',
    icon: '🐐',
    adoptable: false,
    domestic: false,
    baseSpeed: 1.4,
    runSpeed: 3.1,
    scale: 0.92,
    canGuard: false,
    canFollow: false,
    pestControl: false,
    sounds: ['¡Beee!', '¡Meee!', '*mastica yerba*', '*resopla*'],
    happySounds: ['¡Beee! 🌿', '*salta contento*'],
    hungrySounds: ['*busca hierba*'],
    guardSounds: ['¡BEEE! (Embiste)'],
    breeds: [
      { id: 'criollo', n: 'Chivo criollo barrial', c: '#d6d3d1', accent: '#57534e', size: 0.92 },
      { id: 'negro', n: 'Chivo prieto', c: '#292524', accent: '#a8a29e', size: 0.95 }
    ]
  },
  cangrejo: {
    id: 'cangrejo',
    label: 'Cangrejo',
    icon: '🦀',
    adoptable: false,
    domestic: false,
    baseSpeed: 0.9,
    runSpeed: 2.1,
    scale: 0.5,
    canGuard: false,
    canFollow: false,
    pestControl: false,
    sounds: ['*chasquea tenazas*', '*camina de lado*'],
    happySounds: ['*burbujea en la arena*'],
    hungrySounds: ['*busca algas*'],
    guardSounds: ['*alza tenazas*'],
    breeds: [
      { id: 'azul', n: 'Cangrejo costero', c: '#ea580c', accent: '#fb923c', size: 0.5 }
    ]
  }
};

var ANIMALIA_COLLARS = [
  { id: 'rojo', n: 'Rojo Caribe', c: '#e63946' },
  { id: 'azul', n: 'Azul Bahía', c: '#2563eb' },
  { id: 'verde', n: 'Verde Palma', c: '#16a34a' },
  { id: 'dorado', n: 'Dorado Sol', c: '#eab308' },
  { id: 'morado', n: 'Morado Barrio', c: '#9333ea' },
  { id: 'turquesa', n: 'Turquesa Mar', c: '#06b6d4' }
];

var ANIMALIA_AILMENTS = {
  pulgas: { id: 'pulgas', n: 'Pulgas / Garrapatas', cureItem: 'champu_mascota', vetCost: 14, hpDrain: 2, hygDrain: 8 },
  deshidratacion: { id: 'deshidratacion', n: 'Deshidratación', cureItem: 'agua', vetCost: 10, hpDrain: 5, hygDrain: 0 },
  herida_leve: { id: 'herida_leve', n: 'Herida leve en pata', cureItem: 'botiquin_vet', vetCost: 20, hpDrain: 4, hygDrain: 2 },
  parasitos: { id: 'parasitos', n: 'Parásitos internos', cureItem: 'botiquin_vet', vetCost: 22, hpDrain: 4, hygDrain: 0 }
};

var ANIMALIA_PET_NAMES = [
  'Canela', 'Toby', 'Luna', 'Coco', 'Sombra', 'Peluche', 'Milo', 'Nube',
  'Chispita', 'Rocky', 'Mora', 'Bimba', 'Tigre', 'Mango', 'Kira', 'Bruno',
  'Nala', 'Simba', 'Lola', 'Pipo', 'Sol', 'Kiko'
];

var ANIMALIA_SUPPLY_CATALOG = [
  { id: 'comida_mascota', icon: '🍖', n: 'Comida para Mascota', price: 6, desc: '+45 hambre para perro o gato (también sirve para callejeros).' },
  { id: 'golosina_mascota', icon: '🦴', n: 'Premio / Galleta Animal', price: 4, desc: '+15 hambre, +22 ánimo y +14 confianza.' },
  { id: 'juguete_mascota', icon: '🎾', n: 'Juguete de Mascota', price: 12, desc: 'Reutilizable: +28 ánimo y +10 vínculo al jugar.' },
  { id: 'champu_mascota', icon: '🧴', n: 'Champú Antipulgas', price: 10, desc: '+55 higiene y elimina pulgas.' },
  { id: 'botiquin_vet', icon: '🩺', n: 'Kit Veterinario Básico', price: 18, desc: '+40 salud y cura heridas leves o parásitos.' },
  { id: 'collar_mascota', icon: '🏷️', n: 'Collar Identificador', price: 14, desc: 'Permite adoptar con seguridad y personalizar color.' },
  { id: 'cama_mascota', icon: '🛏️', n: 'Cama para Mascota (Hogar)', price: 28, desc: 'Se instala en tu vivienda: recupera +20 energía y +10 salud diarias.' },
  { id: 'plato_mascota', icon: '🥣', n: 'Comedero y Bebedero (Hogar)', price: 22, desc: 'Se instala en tu vivienda: permite dejar raciones automáticas en casa.' }
];

var ANIMALIA = (function () {
  var _inited = false;
  var _behaviorAccum = 0;
  var _needAccum = 0;
  var _nextId = 1;

  function _clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function _dist(x1, z1, x2, z2) {
    return Math.hypot((x2 || 0) - (x1 || 0), (z2 || 0) - (z1 || 0));
  }

  function _pick(arr) {
    return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : '';
  }

  function _hasPlayerHome() {
    if (typeof S === 'undefined' || !S) return false;
    var rented = (S.rent || 0) >= (S.d || 1);
    var ownB = !!(S.home && S.home.ownBarrio);
    var ownA = !!(S.home && (S.home.ownApto || (S.home.aptoRent || 0) >= (S.d || 1)));
    return rented || ownB || ownA;
  }

  function _playerHomeFloorId() {
    if (typeof S === 'undefined' || !S) return 'cuarto_p2';
    if (S.home && S.home.ownBarrio) return 'casa_barrio';
    if (S.home && (S.home.ownApto || (S.home.aptoRent || 0) >= (S.d || 1))) return 'apto_ciudad';
    return 'cuarto_p2';
  }

  function _isPlayerHomeFloor(floorId) {
    if (!floorId) return false;
    return floorId === 'cuarto_p2' || floorId === 'casa_barrio' || floorId === 'apto_ciudad';
  }

  function _districtLabel(d) {
    if (typeof DINFO !== 'undefined' && DINFO && DINFO[d]) return DINFO[d].n;
    var map = {
      barrio: 'Barrio Sur',
      ciudad: 'Distrito Central',
      puerto: 'Zona Industrial',
      playa: 'Costa Dorada',
      valle_verde: 'Valle Verde'
    };
    return map[d] || d || 'Isla Cero';
  }

  function _defaultSeedAnimals() {
    return [
      // Callejeros adoptables en Barrio Sur, Centro, Puerto, Costa y Valle
      {
        id: 'an_sato_barrio', species: 'perro', breedId: 'sato', name: 'Sato de Barrio Sur',
        status: 'callejero', owner: null, district: 'barrio',
        x: -7.5, z: 4.5, homeX: -7.5, homeZ: 4.5,
        pts: [[-7.5, 4.5], [-11, -3], [-2, 8], [3, -2], [-9, 13]],
        hunger: 48, thirst: 52, health: 82, hygiene: 54, happiness: 58, energy: 78, trust: 24, bond: 0,
        ailment: null, vaccinated: false, dewormed: false, collar: null,
        bio: 'Un sato criollo simpático que ronda cerca del Colmado de Rosa buscando caricias y sobras.'
      },
      {
        id: 'an_cachorro_botica', species: 'perro', breedId: 'cachorro', name: 'Cachorro de la Botica',
        status: 'callejero', owner: null, district: 'barrio',
        x: -21.5, z: 14.5, homeX: -21.5, homeZ: 14.5,
        pts: [[-21.5, 14.5], [-18, 11], [-24, 17], [-16, 15]],
        hunger: 38, thirst: 40, health: 66, hygiene: 48, happiness: 52, energy: 72, trust: 32, bond: 0,
        ailment: 'herida_leve', vaccinated: false, dewormed: false, collar: null,
        bio: 'Un cachorro inquieto con una patita lastimada que se refugia cerca de la Botica Doña Milagros.'
      },
      {
        id: 'an_gato_colmado', species: 'gato', breedId: 'atigrado', name: 'Michi del Callejón',
        status: 'callejero', owner: null, district: 'barrio',
        x: -16.2, z: -5.5, homeX: -16.2, homeZ: -5.5,
        pts: [[-16.2, -5.5], [-10, -14], [-18, -11], [-6, -15]],
        hunger: 52, thirst: 58, health: 88, hygiene: 74, happiness: 60, energy: 80, trust: 18, bond: 0,
        ailment: null, vaccinated: false, dewormed: false, collar: null,
        bio: 'Gato atigrado ágil y observador. Si le das comida y paciencia, se vuelve inseparable.'
      },
      {
        id: 'an_gato_centro', species: 'gato', breedId: 'tuxedo', name: 'Gato de la Plaza',
        status: 'callejero', owner: null, district: 'ciudad',
        x: 6.5, z: -56.0, homeX: 6.5, homeZ: -56.0,
        pts: [[6.5, -56.0], [14, -58], [2, -62], [11, -50]],
        hunger: 55, thirst: 50, health: 84, hygiene: 65, happiness: 62, energy: 76, trust: 20, bond: 0,
        ailment: 'pulgas', vaccinated: false, dewormed: false, collar: null,
        bio: 'Un elegante gato blanco y negro que duerme bajo las bancas del Distrito Central.'
      },
      {
        id: 'an_perro_puerto', species: 'perro', breedId: 'negro', name: 'Capitán del Muelle',
        status: 'callejero', owner: null, district: 'puerto',
        x: 56.0, z: 6.0, homeX: 56.0, homeZ: 6.0,
        pts: [[56, 6], [62, 12], [50, 14], [60, 2]],
        hunger: 44, thirst: 48, health: 86, hygiene: 50, happiness: 55, energy: 84, trust: 22, bond: 0,
        ailment: null, vaccinated: false, dewormed: false, collar: null,
        bio: 'Perro mestizo fuerte y leal que acompaña a los estibadores en Zona Industrial.'
      },
      {
        id: 'an_gato_playa', species: 'gato', breedId: 'calico', name: 'Brisa de Costa Dorada',
        status: 'callejero', owner: null, district: 'playa',
        x: 54.0, z: -64.0, homeX: 54.0, homeZ: -64.0,
        pts: [[54, -64], [62, -68], [58, -74], [48, -66]],
        hunger: 58, thirst: 46, health: 90, hygiene: 72, happiness: 68, energy: 78, trust: 26, bond: 0,
        ailment: null, vaccinated: false, dewormed: false, collar: null,
        bio: 'Gata tricolor que persigue sombras de palmeras y pide pescado fresco en la costa.'
      },
      {
        id: 'an_cotorra_barrio', species: 'ave', breedId: 'cotorra', name: 'Cotorra Esmeralda',
        status: 'callejero', owner: null, district: 'barrio',
        x: 11.5, z: -15.5, homeX: 11.5, homeZ: -15.5,
        pts: [[11.5, -15.5], [16, -18], [8, -20], [14, -12]],
        hunger: 65, thirst: 65, health: 94, hygiene: 85, happiness: 75, energy: 85, trust: 25, bond: 0,
        ailment: null, vaccinated: false, dewormed: false, collar: null,
        bio: 'Una cotorra caribeña muy parlanchina que se posa cerca de las palmas de Barrio Sur.'
      },

      // Mascotas con dueño (NPCs del mundo)
      {
        id: 'an_npc_rosa_cat', species: 'gato', breedId: 'siames', name: 'Dulce (de Doña Rosa)',
        status: 'mascota_npc', owner: 'Doña Rosa', district: 'barrio',
        x: -10.2, z: -6.2, homeX: -10.2, homeZ: -6.2,
        pts: [[-10.2, -6.2], [-15.5, -6.5], [-12.5, -5.0]],
        hunger: 88, thirst: 86, health: 96, hygiene: 90, happiness: 88, energy: 80, trust: 45, bond: 0,
        ailment: null, vaccinated: true, dewormed: true, collar: '#e63946',
        bio: 'La consentida del Colmado de Rosa. Mantiene el almacén libre de ratones.'
      },
      {
        id: 'an_npc_chino_dog', species: 'perro', breedId: 'canela', name: 'Tuerca (del Taller)',
        status: 'mascota_npc', owner: 'Chino, mecánico', district: 'barrio',
        x: 8.5, z: 7.5, homeX: 8.5, homeZ: 7.5,
        pts: [[8.5, 7.5], [12.5, 5.5], [6.5, 10.5]],
        hunger: 84, thirst: 82, health: 94, hygiene: 74, happiness: 86, energy: 82, trust: 40, bond: 0,
        ailment: null, vaccinated: true, dewormed: true, collar: '#2563eb',
        bio: 'El perro guardián del Taller de Chino. Conoce el sonido de cada motor.'
      },

      // Fauna silvestre / urbana (aves, gallos, iguanas, cangrejos)
      {
        id: 'an_paloma_1', species: 'ave', breedId: 'paloma', name: 'Paloma de Plaza',
        status: 'silvestre', owner: null, district: 'ciudad',
        x: 2.0, z: -48.0, homeX: 2.0, homeZ: -48.0,
        pts: [[2, -48], [6, -50], [-2, -52], [4, -45]],
        hunger: 75, thirst: 75, health: 95, hygiene: 80, happiness: 70, energy: 90, trust: 10, bond: 0
      },
      {
        id: 'an_paloma_2', species: 'ave', breedId: 'paloma', name: 'Paloma Urbana',
        status: 'silvestre', owner: null, district: 'barrio',
        x: -3.5, z: -16.5, homeX: -3.5, homeZ: -16.5,
        pts: [[-3.5, -16.5], [1, -18], [-6, -13], [2, -14]],
        hunger: 75, thirst: 75, health: 95, hygiene: 80, happiness: 70, energy: 90, trust: 10, bond: 0
      },
      {
        id: 'an_gaviota_1', species: 'ave', breedId: 'gaviota', name: 'Gaviota Costera',
        status: 'silvestre', owner: null, district: 'playa',
        x: 68.0, z: -70.0, homeX: 68.0, homeZ: -70.0,
        pts: [[68, -70], [74, -66], [64, -76], [72, -74]],
        hunger: 75, thirst: 80, health: 96, hygiene: 86, happiness: 78, energy: 92, trust: 8, bond: 0
      },
      {
        id: 'an_gallo_sur', species: 'gallo', breedId: 'giro', name: 'Gallo de Barrio Sur',
        status: 'silvestre', owner: null, district: 'barrio',
        x: -14.5, z: 18.0, homeX: -14.5, homeZ: 18.0,
        pts: [[-14.5, 18], [-11, 21], [-17, 22], [-12, 16]],
        hunger: 78, thirst: 75, health: 95, hygiene: 78, happiness: 80, energy: 88, trust: 15, bond: 0
      },
      {
        id: 'an_gallina_sur', species: 'gallo', breedId: 'gallina', name: 'Gallina Criolla',
        status: 'silvestre', owner: null, district: 'barrio',
        x: -13.0, z: 19.2, homeX: -13.0, homeZ: 19.2,
        pts: [[-13, 19.2], [-15.5, 20.5], [-10.5, 19.5]],
        hunger: 76, thirst: 76, health: 94, hygiene: 78, happiness: 78, energy: 85, trust: 15, bond: 0
      },
      {
        id: 'an_iguana_1', species: 'iguana', breedId: 'verde', name: 'Iguana Caribeña',
        status: 'silvestre', owner: null, district: 'playa',
        x: 45.0, z: -52.0, homeX: 45.0, homeZ: -52.0,
        pts: [[45, -52], [49, -54], [43, -56], [47, -49]],
        hunger: 80, thirst: 78, health: 96, hygiene: 85, happiness: 75, energy: 84, trust: 12, bond: 0
      },
      {
        id: 'an_cangrejo_1', species: 'cangrejo', breedId: 'azul', name: 'Cangrejo de Arena',
        status: 'silvestre', owner: null, district: 'playa',
        x: 74.0, z: -58.0, homeX: 74.0, homeZ: -58.0,
        pts: [[74, -58], [76, -61], [72, -60], [75, -55]],
        hunger: 82, thirst: 90, health: 95, hygiene: 90, happiness: 75, energy: 86, trust: 5, bond: 0
      },
      // Animales expandidos con temperamentos territoriales / ariscos / activos
      {
        id: 'an_gallo_bravo', species: 'gallo', breedId: 'pelea', name: 'Gallo Bravo del Callejón',
        status: 'silvestre', owner: null, district: 'barrio', temperament: 'territorial',
        x: 4.5, z: 16.5, homeX: 4.5, homeZ: 16.5,
        pts: [[4.5, 16.5], [8.5, 18.0], [2.0, 21.5], [7.5, 22.0]],
        hunger: 75, thirst: 75, health: 98, hygiene: 80, happiness: 72, energy: 92, trust: 8, bond: 0,
        bio: 'Gallo territorial muy celoso de su esquina. Si te le acercas demasiado, corre a picarte.'
      },
      {
        id: 'an_perro_bravo', species: 'perro', breedId: 'negro', name: 'Perro Bravo del Sur',
        status: 'callejero', owner: null, district: 'barrio', temperament: 'territorial',
        x: -18.5, z: 17.5, homeX: -18.5, homeZ: 17.5,
        pts: [[-18.5, 17.5], [-14.0, 17.0], [-20.5, 20.5], [-16.0, 21.5]],
        hunger: 36, thirst: 45, health: 92, hygiene: 52, happiness: 42, energy: 88, trust: 10, bond: 0,
        bio: 'Sato guardián arisco que muerde a desconocidos si invaden su callejón. Con comida se vuelve tu amigo.'
      },
      {
        id: 'an_gato_arisco', species: 'gato', breedId: 'barrial_gris', name: 'Gato Arisco del Muelle',
        status: 'callejero', owner: null, district: 'barrio', temperament: 'feisty',
        x: 5.5, z: -15.5, homeX: 5.5, homeZ: -15.5,
        pts: [[5.5, -15.5], [8.5, -17.5], [2.5, -19.5], [6.5, -13.0]],
        hunger: 50, thirst: 55, health: 90, hygiene: 72, happiness: 55, energy: 88, trust: 12, bond: 0,
        bio: 'Gato callejero nervioso y de uñas rápidas; si intentas tocarlo sin confianza, te araña.'
      },
      {
        id: 'an_cigua_1', species: 'ave', breedId: 'cigua', name: 'Cigua Palmera',
        status: 'silvestre', owner: null, district: 'barrio',
        x: -4.0, z: 2.5, homeX: -4.0, homeZ: 2.5,
        pts: [[-4.0, 2.5], [5.5, -4.5], [-8.0, -5.5], [4.0, 8.0]],
        hunger: 75, thirst: 75, health: 95, hygiene: 85, happiness: 82, energy: 92, trust: 12, bond: 0
      },
      {
        id: 'an_guaraguao_1', species: 'ave', breedId: 'guaraguao', name: 'Guaraguao del Centro',
        status: 'silvestre', owner: null, district: 'ciudad',
        x: -4.0, z: -72.0, homeX: -4.0, homeZ: -72.0,
        pts: [[-4, -72], [10, -76], [-10, -82], [6, -68]],
        hunger: 80, thirst: 80, health: 98, hygiene: 90, happiness: 80, energy: 95, trust: 5, bond: 0
      },
      {
        id: 'an_chivo_1', species: 'chivo', breedId: 'criollo', name: 'Chivo de la Loma',
        status: 'silvestre', owner: null, district: 'barrio', temperament: 'territorial',
        x: -20.5, z: -2.0, homeX: -20.5, homeZ: -2.0,
        pts: [[-20.5, -2.0], [-18.5, 4.0], [-22.0, 6.0], [-19.0, -6.0]],
        hunger: 72, thirst: 70, health: 95, hygiene: 70, happiness: 76, energy: 88, trust: 15, bond: 0,
        bio: 'Chivo criollo suelto que ramonea por las esquinas de Barrio Sur.'
      }
    ];
  }

  function _normalizeAnimal(raw) {
    var sp = ANIMALIA_SPECIES[raw.species] || ANIMALIA_SPECIES.perro;
    var breed = (sp.breeds || []).find(function (b) { return b.id === raw.breedId; }) || sp.breeds[0];
    var a = Object.assign({
      id: 'an_' + (_nextId++),
      species: sp.id,
      breedId: breed.id,
      breedName: breed.n,
      name: sp.label,
      c: breed.c,
      accent: breed.accent,
      size: breed.size || sp.scale || 1,
      status: 'callejero', // callejero | mascota_npc | mascota_jugador | silvestre
      owner: null,
      district: 'barrio',
      x: 0, z: 0, homeX: 0, homeZ: 0,
      fx: 1, mv: 0, yOff: 0,
      pts: null, ptIdx: 0,
      state: 'roam', // roam | rest | sleep | shelter | forage | approach_player | follow_player | flee | play | guard | fly | chase_attack
      stateTimer: 1.5 + Math.random() * 2.5,
      temperament: 'calm', // calm | territorial | feisty | skittish
      attackCd: 0,
      poopCd: (sp.canFly ? 220 + Math.random() * 180 : 210 + Math.random() * 180),
      socialCd: 6 + Math.random() * 12,
      nestCd: sp.canFly ? 18 + Math.random() * 25 : 9999,
      _stallTime: 0,
      _lastMoveX: raw.x || 0,
      _lastMoveZ: raw.z || 0,
      mode: 'seguir', // para mascota_jugador: seguir | en_casa | esperar
      homeFloor: null,
      inFloor: null, // null = exterior, o id de planta interior (cuarto_p2, casa_barrio, apto_ciudad)
      hunger: 70,
      thirst: 70,
      health: 90,
      hygiene: 75,
      happiness: 70,
      energy: 80,
      trust: 20,
      bond: 0,
      ailment: null,
      vaccinated: false,
      dewormed: false,
      collar: null,
      adoptedDay: 0,
      lastFedDay: 0,
      lastPetTime: -99,
      say: '',
      sayUntil: 0,
      bio: '',
      vis: true
    }, raw || {});
    a.c = a.c || breed.c;
    a.accent = a.accent || breed.accent;
    a.breedName = a.breedName || breed.n;
    a.size = a.size || breed.size || sp.scale || 1;
    if (a.homeX === undefined) a.homeX = a.x;
    if (a.homeZ === undefined) a.homeZ = a.z;
    if (a.tx === undefined || a.tz === undefined || (_dist(a.x, a.z, a.tx, a.tz) < 0.35)) {
      if (Array.isArray(a.pts) && a.pts.length > 1) {
        a.ptIdx = (a.ptIdx + 1) % a.pts.length;
        a.tx = a.pts[a.ptIdx][0];
        a.tz = a.pts[a.ptIdx][1];
      } else {
        var ang0 = Math.random() * Math.PI * 2;
        a.tx = a.homeX + Math.cos(ang0) * 3.5;
        a.tz = a.homeZ + Math.sin(ang0) * 3.5;
      }
    }
    if (!a.temperament || a.temperament === 'calm') {
      if (a.species === 'gallo' && a.breedId !== 'gallina') a.temperament = 'territorial';
    }
    return a;
  }

  function ensure() {
    if (typeof S === 'undefined' || !S) return { animals: [], shelter: [], homeGear: { bed: false, bowl: false, bowlFood: 0, bowlWater: 0 }, stats: { adopted: 0, fedStrays: 0, healed: 0 }, lastDay: 0 };
    if (!S.animalia || typeof S.animalia !== 'object') {
      S.animalia = {
        inited: 1,
        animals: _defaultSeedAnimals().map(_normalizeAnimal),
        shelter: [
          {
            id: 'sh_luna', species: 'perro', breedId: 'manchado', name: 'Luna',
            fee: 18, vaccinated: true, dewormed: true,
            bio: 'Perrita rescatada de 1 año, vacunada, cariñosa y excelente compañera de barrio.'
          },
          {
            id: 'sh_milo', species: 'gato', breedId: 'barrial_gris', name: 'Milo',
            fee: 15, vaccinated: true, dewormed: true,
            bio: 'Gato joven tranquilo y limpio. Ideal para apartamento o casa.'
          },
          {
            id: 'sh_coco', species: 'ave', breedId: 'cotorra', name: 'Coco',
            fee: 22, vaccinated: true, dewormed: true,
            bio: 'Cotorra rescatada y socializada que alegra el hogar con silbidos.'
          }
        ],
        homeGear: { bed: false, bowl: false, bowlFood: 0, bowlWater: 0 },
        poops: [],
        nests: [],
        chaosEvents: [],
        controlLog: [],
        stats: { adopted: 0, fedStrays: 0, healed: 0 },
        lastDay: S.d || 1
      };
    } else {
      if (!Array.isArray(S.animalia.animals) || !S.animalia.animals.length) {
        S.animalia.animals = _defaultSeedAnimals().map(_normalizeAnimal);
        S.animalia._normalized = true;
      } else if (!S.animalia._normalized) {
        S.animalia.animals = S.animalia.animals.map(_normalizeAnimal);
        // Asegurar que los nuevos animales expandidos existan también en partidas guardadas
        var existingIds = new Set(S.animalia.animals.map(function (x) { return x.id; }));
        _defaultSeedAnimals().forEach(function (seed) {
          if (!existingIds.has(seed.id)) S.animalia.animals.push(_normalizeAnimal(seed));
        });
        S.animalia._normalized = true;
      }
      if (!Array.isArray(S.animalia.shelter)) S.animalia.shelter = [];
      if (!Array.isArray(S.animalia.poops)) S.animalia.poops = [];
      if (!Array.isArray(S.animalia.nests)) S.animalia.nests = [];
      if (!Array.isArray(S.animalia.chaosEvents)) S.animalia.chaosEvents = [];
      if (!Array.isArray(S.animalia.controlLog)) S.animalia.controlLog = [];
      if (!S.animalia.homeGear) S.animalia.homeGear = { bed: false, bowl: false, bowlFood: 0, bowlWater: 0 };
      if (!S.animalia.stats) S.animalia.stats = { adopted: 0, fedStrays: 0, healed: 0 };
    }
    S.animalia._normalized = true;
    return S.animalia;
  }

  function init() {
    ensure();
    _inited = true;
    return true;
  }

  function getAnimals() {
    return ensure().animals;
  }

  function _seedInitialNests(data) {
    if (data.nests.length >= 6) return;
    var candidates = [];
    if (typeof PO !== 'undefined' && Array.isArray(PO)) {
      for (var pi = 0; pi < PO.length; pi += 4) {
        var pole = PO[pi];
        if (pole && Number.isFinite(pole[0]) && Number.isFinite(pole[1])) {
          candidates.push({ kind: 'pole', x: pole[0] + 0.12, z: pole[1] + 0.06, yOff: 5.95, label: 'palo de luz' });
        }
      }
    }
    if (typeof B !== 'undefined' && Array.isArray(B)) {
      for (var bi = 0; bi < B.length; bi += 6) {
        var bld = B[bi];
        if (!bld || bld.bg || bld.openAir || !Number.isFinite(bld.x) || !Number.isFinite(bld.z)) continue;
        var h = Math.max(2.6, Number(bld.h) || 3.4);
        candidates.push({ kind: 'roof', x: bld.x + (bld.w || 4) * 0.22, z: bld.z - (bld.d || 4) * 0.18, yOff: h + 0.24, label: bld.n || 'techo' });
      }
    }
    for (var ci = 0; ci < candidates.length && data.nests.length < 8; ci++) {
      var c = candidates[ci];
      var dup = data.nests.some(function (n) { return _dist(n.x, n.z, c.x, c.z) < 9; });
      if (dup) continue;
      data.nests.push({
        id: 'nest_' + (data.nests.length + 1),
        kind: c.kind,
        x: +c.x.toFixed(2),
        z: +c.z.toFixed(2),
        yOff: +c.yOff.toFixed(2),
        label: c.label,
        eggs: (ci % 3) + 1,
        builder: ''
      });
    }
  }

  function getNests() {
    var data = ensure();
    if (!data.nests.length) _seedInitialNests(data);
    return data.nests;
  }

  function _pickNestSite(a) {
    var data = ensure();
    if (!data.nests.length) _seedInitialNests(data);
    // Preferir nido propio o cercano
    var own = a.nestId ? data.nests.find(function (n) { return n.id === a.nestId; }) : null;
    if (own) return own;
    var nearby = data.nests.find(function (n) { return _dist(n.x, n.z, a.x, a.z) < 34; });
    if (nearby && (data.nests.length >= 16 || Math.random() < 0.6)) {
      a.nestId = nearby.id;
      return nearby;
    }
    // Construir un nido nuevo en un palo de luz o techo cercano
    var best = null, bestD = 38;
    if (typeof PO !== 'undefined' && Array.isArray(PO)) {
      for (var i = 0; i < PO.length; i++) {
        var p = PO[i];
        if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
        var d = _dist(a.x, a.z, p[0], p[1]);
        if (d < bestD && !data.nests.some(function (n) { return _dist(n.x, n.z, p[0], p[1]) < 6; })) {
          bestD = d;
          best = { kind: 'pole', x: p[0] + 0.12, z: p[1] + 0.06, yOff: 5.95, label: 'palo de luz' };
        }
      }
    }
    if (!best && typeof B !== 'undefined' && Array.isArray(B)) {
      for (var j = 0; j < B.length; j++) {
        var b = B[j];
        if (!b || b.bg || b.openAir || !Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
        var db = _dist(a.x, a.z, b.x, b.z);
        if (db < bestD && !data.nests.some(function (n) { return _dist(n.x, n.z, b.x, b.z) < 7; })) {
          bestD = db;
          best = { kind: 'roof', x: b.x + (b.w || 4) * 0.2, z: b.z - (b.d || 4) * 0.18, yOff: Math.max(2.6, Number(b.h) || 3.4) + 0.24, label: b.n || 'techo' };
        }
      }
    }
    if (best && data.nests.length < 18) {
      var created = {
        id: 'nest_' + (data.nests.length + 1) + '_' + Math.floor(Math.random() * 999),
        kind: best.kind,
        x: +best.x.toFixed(2),
        z: +best.z.toFixed(2),
        yOff: +best.yOff.toFixed(2),
        label: best.label,
        eggs: 1 + Math.floor(Math.random() * 3),
        builder: a.name || 'Ave'
      };
      data.nests.push(created);
      a.nestId = created.id;
      return created;
    }
    return nearby || data.nests[0] || null;
  }

  function _findInterestingPlace(a, sp, isHot, raining) {
    if (a.inFloor) return null;
    // 1. Si tiene hambre, buscar puesto de comida callejera o colmado/mercado cercano
    if ((a.hunger || 60) < 68 && (a.species === 'perro' || a.species === 'gato' || a.species === 'ave')) {
      if (typeof NPC_STREET_FOOD_STALLS !== 'undefined' && Array.isArray(NPC_STREET_FOOD_STALLS)) {
        var bestStall = null, bestSd = 26;
        for (var si = 0; si < NPC_STREET_FOOD_STALLS.length; si++) {
          var st = NPC_STREET_FOOD_STALLS[si];
          if (!st) continue;
          var sd = _dist(a.x, a.z, st.x, st.z);
          if (sd < bestSd) { bestSd = sd; bestStall = st; }
        }
        if (bestStall) {
          return { x: bestStall.x + (Math.random() - 0.5) * 2.4, z: bestStall.z + 2.1, act: 'forage', line: a.species === 'perro' ? 'Olfateando fritura... 🐾' : a.species === 'gato' ? 'Miau... huele a pescado 🐟' : 'Picoteando migajas 🐦' };
        }
      }
      if (typeof B !== 'undefined' && Array.isArray(B)) {
        var bestShop = null, bestBd = 24;
        for (var bi = 0; bi < B.length; bi++) {
          var b = B[bi];
          if (!b || !b.int || !/colmado|panad|comedor|mercad|fritura|caf/i.test(b.n || '')) continue;
          var bd = _dist(a.x, a.z, b.x, b.z);
          if (bd < bestBd) { bestBd = bd; bestShop = b; }
        }
        if (bestShop) {
          return { x: bestShop.x + (Math.random() - 0.5) * 2, z: bestShop.z + (bestShop.d || 4) / 2 + 1.4, act: 'forage', line: 'Buscando comida cerca del local...' };
        }
      }
    }
    // 2. Si hace calor o llueve, buscar sombra en parques o junto a palmeras
    if ((isHot || raining) && a.species !== 'cangrejo') {
      if (typeof PALM !== 'undefined' && Array.isArray(PALM)) {
        var bestPalm = null, bestPd = 22;
        for (var pi = 0; pi < PALM.length; pi++) {
          var pm = PALM[pi];
          var pd = _dist(a.x, a.z, pm[0], pm[1]);
          if (pd < bestPd) { bestPd = pd; bestPalm = pm; }
        }
        if (bestPalm) {
          return { x: bestPalm[0] + (Math.random() - 0.5) * 1.4, z: bestPalm[1] + (Math.random() - 0.5) * 1.4, act: 'shelter', line: isHot ? 'Buscando sombra fresca...' : 'Refugiándose de la lluvia...' };
        }
      }
    }
    // 3. Explorar parques protegidos cercanos
    if (typeof WSD !== 'undefined' && Array.isArray(WSD.PROTECTED)) {
      for (var wi = 0; wi < WSD.PROTECTED.length; wi++) {
        var zone = WSD.PROTECTED[wi];
        if (!zone || zone.cat !== 'recreativa') continue;
        var zx = (zone.x0 + zone.x1) / 2, zz = (zone.z0 + zone.z1) / 2;
        if (_dist(a.x, a.z, zx, zz) < 28) {
          return { x: zx + (Math.random() - 0.5) * 3.5, z: zz + (Math.random() - 0.5) * 3.5, act: 'roam', line: '' };
        }
      }
    }
    return null;
  }

  function _tryAnimalSocial(a, animals, sp, now) {
    if ((a.socialCd || 0) > 0 || a.inFloor) return false;
    for (var j = 0; j < animals.length; j++) {
      var other = animals[j];
      if (!other || other === a || other.inFloor) continue;
      var d = _dist(a.x, a.z, other.x, other.z);
      if (d > 5.5) continue;
      if (a.species === other.species && (a.species === 'perro' || a.species === 'gato')) {
        a.state = 'play';
        a.stateTimer = 3.6;
        a.tx = other.x + (Math.random() - 0.5) * 1.4;
        a.tz = other.z + (Math.random() - 0.5) * 1.4;
        a.socialCd = 18 + Math.random() * 14;
        other.socialCd = 18 + Math.random() * 14;
        a.happiness = _clamp((a.happiness || 50) + 6, 0, 100);
        other.happiness = _clamp((other.happiness || 50) + 6, 0, 100);
        _say(a, a.species === 'perro' ? '¡Guau, guau! 🐾' : '¡Mrrrau! 🐱', 2.4);
        if (Math.random() < 0.7) _say(other, other.species === 'perro' ? '¡Arf! 🐕' : '¡Miau! 🐈', 2.2);
        return true;
      }
      if (a.species === 'perro' && other.species === 'gato' && d < 4.2) {
        a.state = 'play';
        a.stateTimer = 2.6;
        a.tx = other.x;
        a.tz = other.z;
        other.state = 'flee';
        other.stateTimer = 2.4;
        other.tx = other.x + (other.x >= a.x ? 5 : -5);
        other.tz = other.z + (other.z >= a.z ? 4 : -4);
        a.socialCd = 24;
        other.socialCd = 24;
        _say(a, '¡Guau! 🐕', 1.8);
        _say(other, '¡Fssss! 😾', 1.8);
        return true;
      }
      if (a.species === 'gallo' && other.species === 'gallo') {
        a.state = 'rest';
        a.stateTimer = 2.4;
        a.socialCd = 26;
        other.socialCd = 26;
        _say(a, '¡KOKOROKÓ! 🐓', 2.4);
        _say(other, '¡KI-KIRI-KÍ! 🐓', 2.4);
        return true;
      }
    }
    return false;
  }

  function _tryAnimalNpcInteraction(a, sp, now) {
    if ((a.socialCd || 0) > 0 || a.inFloor || sp.canFly || a.species === 'cangrejo' || a.species === 'iguana') return false;
    var lists = [];
    if (typeof NP !== 'undefined' && Array.isArray(NP)) lists.push(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) lists.push(AM);
    for (var li = 0; li < lists.length; li++) {
      var list = lists[li];
      for (var ni = 0; ni < list.length; ni++) {
        var npc = list[ni];
        if (!npc || npc.vis === 0 || npc.gone || npc.t === 'dog') continue;
        var nx = npc.px !== undefined ? npc.px : npc.x;
        var nz = npc.pz !== undefined ? npc.pz : npc.z;
        if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;
        var d = _dist(a.x, a.z, nx, nz);
        if (d > 4.8 || d < 0.7) continue;
        a.state = 'interact_npc';
        a.stateTimer = 3.2;
        a.tx = nx + (a.x >= nx ? 0.9 : -0.9);
        a.tz = nz + 0.6;
        a.socialCd = 22 + Math.random() * 16;
        a.happiness = _clamp((a.happiness || 50) + 8, 0, 100);
        a.hunger = _clamp((a.hunger || 50) + 12, 0, 100);
        _say(a, a.species === 'perro' ? '¡Guau! *mueve la cola* 🐾' : a.species === 'gato' ? '¡Miau! *se frota* 🐱' : _pick(sp.sounds), 2.4);
        var npcLine = a.species === 'perro'
          ? _pick(['¡Qué buen perrito! Toma un chin.', '¡Ven acá, campeoncito! 🐕', '¡Mira qué chulo este perro!'])
          : a.species === 'gato'
            ? _pick(['¡Pspsps, ven michi! 🐱', 'Qué gatito tan manso.', 'Toma un bocadito, gatito.'])
            : '¡Ey, animalito, anda con cuidado!';
        if (typeof shout === 'function') shout(npc, npcLine, 2.6);
        else { npc.sh = npcLine; npc.sht = now + 2.6; }
        return true;
      }
    }
    return false;
  }

  function getPlayerPets() {
    return ensure().animals.filter(function (a) { return a.status === 'mascota_jugador'; });
  }

  function getStrays() {
    return ensure().animals.filter(function (a) { return a.status === 'callejero'; });
  }

  function getById(id) {
    return ensure().animals.find(function (a) { return a.id === id; }) || null;
  }

  function _isAdoptable(a) {
    if (!a || a.status !== 'callejero') return false;
    var sp = ANIMALIA_SPECIES[a.species];
    if (!sp) return false;
    if (sp.adoptable) return true;
    var breed = (sp.breeds || []).find(function (b) { return b.id === a.breedId; });
    return !!(breed && breed.adoptable);
  }

  function _say(a, text, dur) {
    var now = typeof tm === 'number' ? tm : 0;
    a.say = text;
    a.sayUntil = now + (dur || 2.8);
  }

  function _invIndex(itemIds) {
    if (typeof S === 'undefined' || !S || !Array.isArray(S.inv)) return -1;
    for (var i = 0; i < itemIds.length; i++) {
      var idx = S.inv.indexOf(itemIds[i]);
      if (idx >= 0) return idx;
    }
    return -1;
  }

  function _consumeInv(itemIds) {
    var idx = _invIndex(itemIds);
    if (idx < 0) return null;
    var id = S.inv[idx];
    S.inv.splice(idx, 1);
    return id;
  }

  function _hasInv(itemId) {
    return typeof S !== 'undefined' && S && Array.isArray(S.inv) && S.inv.indexOf(itemId) >= 0;
  }

  // --- Acciones de interacción y cuidado ---

  function petAnimal(a) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
    var now = typeof tm === 'number' ? tm : 0;
    if (a.state === 'flee') {
      return { ok: false, msg: `${a.name} está asustado ahora. Acércate despacio o dale algo de comida.` };
    }
    if (a.species === 'gato' && a.status === 'callejero' && (a.temperament === 'feisty' || a.trust < 22) && (a.attackCd || 0) <= 0 && Math.random() < 0.45) {
      var res = triggerAnimalAttack(a, 'scratch');
      return { ok: false, scratched: true, msg: res.msg };
    }
    if (a.species === 'perro' && a.status === 'callejero' && a.temperament === 'territorial' && a.trust < 25 && (a.attackCd || 0) <= 0 && Math.random() < 0.4) {
      var bRes = triggerAnimalAttack(a, 'bite');
      return { ok: false, bitten: true, msg: bRes.msg };
    }
    a.happiness = _clamp(a.happiness + 14, 0, 100);
    if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + 10, 0, 100);
    } else if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + 7, 0, 100);
      if (typeof S !== 'undefined' && S) S.e = _clamp((S.e || 50) + 3, 0, 100);
    }
    a.state = 'play';
    a.stateTimer = 2.5;
    a.lastPetTime = now;
    _say(a, _pick(sp.happySounds || sp.sounds), 2.8);
    if (typeof H === 'function') H('g', 1);
    if (typeof save === 'function') save();
    var extra = a.status === 'callejero' && _isAdoptable(a)
      ? ` Confianza: ${Math.round(a.trust)}/100${a.trust >= 60 ? ' (¡ya confía en ti para adopción!)' : ''}.`
      : a.status === 'mascota_jugador'
        ? ` Vínculo: ${Math.round(a.bond)}/100 · Ánimo: ${Math.round(a.happiness)}%.`
        : '';
    return { ok: true, msg: `Acaricias a ${a.name}. ${a.say}${extra}` };
  }

  function feedAnimal(a, preferItem) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var data = ensure();
    var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
    var candidates = preferItem ? [preferItem] : ['comida_mascota', 'golosina_mascota', 'pescado', 'empanada', 'fritura', 'mangu', 'plato_criollo', 'hotdog', 'chimi'];
    var used = _consumeInv(candidates);
    if (!used) {
      return { ok: false, msg: 'No llevas comida para darle. Compra Comida para Mascota ($6) en el Colmado de Rosa o desde la app Animalia.' };
    }
    var hGain = used === 'comida_mascota' ? 45 : used === 'golosina_mascota' ? 18 : 28;
    var hapGain = used === 'golosina_mascota' ? 22 : 12;
    var trustGain = used === 'golosina_mascota' ? 16 : used === 'comida_mascota' ? 18 : 12;

    a.hunger = _clamp(a.hunger + hGain, 0, 100);
    a.happiness = _clamp(a.happiness + hapGain, 0, 100);
    a.energy = _clamp(a.energy + 10, 0, 100);
    if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + trustGain, 0, 100);
      data.stats.fedStrays = (data.stats.fedStrays || 0) + 1;
      if (typeof H === 'function') H('g', 2);
    } else if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + 9, 0, 100);
      a.lastFedDay = (typeof S !== 'undefined' && S.d) || 1;
    }
    a.state = 'play';
    a.stateTimer = 3.2;
    _say(a, _pick(sp.happySounds || sp.sounds), 3.0);
    if (typeof save === 'function') save();
    var itemName = (typeof ITEMS !== 'undefined' && ITEMS[used] && ITEMS[used].n) || used;
    var adoptHint = a.status === 'callejero' && _isAdoptable(a)
      ? ` Confianza: ${Math.round(a.trust)}/100${a.trust >= 60 ? ' · ¡Listo para adoptar!' : ''}.`
      : '';
    return { ok: true, used: used, msg: `Le das ${itemName} a ${a.name}. Hambre: ${Math.round(a.hunger)}%.${adoptHint}` };
  }

  function waterAnimal(a) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var used = _consumeInv(['funda_agua', 'botella_agua', 'agua', 'coco_fresco', 'coco']);
    if (!used && !(a.inFloor && _isPlayerHomeFloor(a.inFloor) && typeof hasWater === 'function' && hasWater())) {
      return { ok: false, msg: 'Necesitas agua en tu mochila (funda o botella de agua) o estar en tu vivienda con agua disponible.' };
    }
    a.thirst = _clamp(a.thirst + 50, 0, 100);
    a.happiness = _clamp(a.happiness + 8, 0, 100);
    if (a.ailment === 'deshidratacion') {
      a.ailment = null;
      a.health = _clamp(a.health + 15, 0, 100);
    }
    if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + 12, 0, 100);
      if (typeof H === 'function') H('g', 1);
    } else if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + 6, 0, 100);
    }
    _say(a, '*bebe agua fresco* 💧', 2.6);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Le das agua fresca a ${a.name}. Sed: ${Math.round(a.thirst)}%.` };
  }

  function playWithAnimal(a) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    if (a.energy < 15) return { ok: false, msg: `${a.name} está muy cansado para jugar ahora. Déjalo descansar.` };
    var hasToy = _hasInv('juguete_mascota');
    var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
    a.happiness = _clamp(a.happiness + (hasToy ? 28 : 16), 0, 100);
    a.energy = _clamp(a.energy - 14, 0, 100);
    a.hunger = _clamp(a.hunger - 5, 0, 100);
    if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + (hasToy ? 12 : 7), 0, 100);
      if (typeof S !== 'undefined' && S) S.e = _clamp((S.e || 50) + 4, 0, 100);
    } else if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + (hasToy ? 12 : 7), 0, 100);
    }
    a.state = 'play';
    if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(3,hasToy?18:12);
    a.stateTimer = 4.0;
    _say(a, _pick(sp.happySounds || sp.sounds), 3.0);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Juegas con ${a.name}${hasToy ? ' usando tu juguete 🎾' : ''}. Ánimo: ${Math.round(a.happiness)}%.` };
  }

  function washAnimal(a) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var used = _consumeInv(['champu_mascota']);
    if (!used) {
      return { ok: false, msg: 'Necesitas Champú Antipulgas ($10 en Botica Doña Milagros o app Animalia).' };
    }
    a.hygiene = _clamp(a.hygiene + 55, 0, 100);
    a.happiness = _clamp(a.happiness + 8, 0, 100);
    var cured = '';
    if (a.ailment === 'pulgas') {
      a.ailment = null;
      a.health = _clamp(a.health + 12, 0, 100);
      cured = ' ¡Se eliminaron las pulgas!';
    }
    if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + 14, 0, 100);
      if (typeof H === 'function') H('g', 2);
    } else if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + 8, 0, 100);
    }
    _say(a, '*se sacude limpio* ✨', 2.8);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Bañas a ${a.name} con champú antipulgas. Higiene: ${Math.round(a.hygiene)}%.${cured}` };
  }

  function healAnimal(a, viaVet) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var data = ensure();
    if (viaVet) {
      var ail = a.ailment ? ANIMALIA_AILMENTS[a.ailment] : null;
      var cost = ail ? ail.vetCost : 16;
      if (typeof S !== 'undefined' && (S.m || 0) < cost) {
        return { ok: false, msg: `La consulta veterinaria cuesta $${cost} y solo tienes $${Math.round(S.m || 0)}.` };
      }
      if (typeof S !== 'undefined') S.m -= cost;
      a.ailment = null;
      a.health = 100;
      a.vaccinated = true;
      a.dewormed = true;
      data.stats.healed = (data.stats.healed || 0) + 1;
      if (a.status === 'callejero') a.trust = _clamp(a.trust + 25, 0, 100);
      if (a.status === 'mascota_jugador') a.bond = _clamp(a.bond + 10, 0, 100);
      if (typeof H === 'function') H('g', 2);
      _say(a, '*sano y fuerte* 💚', 3.0);
      if (typeof save === 'function') save();
      return { ok: true, msg: `Atención veterinaria completa para ${a.name} (-$${cost}). Salud 100%, vacunado y desparasitado.` };
    }
    var used = _consumeInv(['botiquin_vet', 'botiquin', 'vendaje']);
    if (!used) {
      return { ok: false, msg: 'Necesitas un Kit Veterinario ($18 en Botica / app Animalia) o llevarlo a consulta veterinaria.' };
    }
    a.health = _clamp(a.health + (used === 'botiquin_vet' ? 45 : 28), 0, 100);
    var cured = '';
    if (a.ailment && (used === 'botiquin_vet' || a.ailment === 'herida_leve')) {
      cured = ` Curaste: ${ANIMALIA_AILMENTS[a.ailment] ? ANIMALIA_AILMENTS[a.ailment].n : a.ailment}.`;
      a.ailment = null;
    }
    if (used === 'botiquin_vet') a.dewormed = true;
    data.stats.healed = (data.stats.healed || 0) + 1;
    if (a.status === 'callejero') {
      a.trust = _clamp(a.trust + 24, 0, 100);
      if (typeof H === 'function') H('g', 3);
    } else if (a.status === 'mascota_jugador') {
      a.bond = _clamp(a.bond + 10, 0, 100);
    }
    _say(a, '*se siente mejor* 💚', 3.0);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Atiendes a ${a.name}. Salud: ${Math.round(a.health)}%.${cured}` };
  }

  // --- Sistema de Adopción ---

  function adoptStray(a, customName) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    if (!_isAdoptable(a)) return { ok: false, msg: `${a.name} no es un animal adoptable.` };
    var pets = getPlayerPets();
    var maxPets = _hasPlayerHome() ? 3 : 1;
    if (pets.length >= maxPets) {
      return {
        ok: false,
        msg: _hasPlayerHome()
          ? `Ya cuidas ${pets.length} mascotas (máximo ${maxPets} en tu vivienda).`
          : 'Sin vivienda propia/alquilada solo puedes llevar 1 mascota contigo. Alquila un cuarto para adoptar más.'
      };
    }
    var rescued = a.ailment && a.health < 75;
    if (a.trust < 60 && !rescued) {
      return { ok: false, msg: `${a.name} aún no confía suficiente en ti (${Math.round(a.trust)}/60). Aliméntalo, dale agua o acarícialo primero.` };
    }
    var usedCollar = _consumeInv(['collar_mascota']);
    var data = ensure();
    a.status = 'mascota_jugador';
    a.owner = 'Jugador';
    a.name = (customName && String(customName).trim()) || _pick(ANIMALIA_PET_NAMES);
    a.collar = usedCollar ? ANIMALIA_COLLARS[Math.floor(Math.random() * ANIMALIA_COLLARS.length)].c : '#e63946';
    a.mode = 'seguir';
    a.homeFloor = _hasPlayerHome() ? _playerHomeFloorId() : null;
    a.bond = Math.max(35, Math.round(a.trust * 0.6));
    a.happiness = _clamp(a.happiness + 20, 0, 100);
    a.adoptedDay = (typeof S !== 'undefined' && S.d) || 1;
    a.state = 'follow_player';
    data.stats.adopted = (data.stats.adopted || 0) + 1;
    _say(a, '¡Nuevo hogar! ❤️', 3.5);
    if (typeof H === 'function') H('g', 5);
    if (typeof news === 'function') news(`Adoptaste a ${a.name} (${a.breedName}) en ${_districtLabel(a.district)}.`);
    if (typeof WORLD_NEXUS !== 'undefined' && WORLD_NEXUS.emit) {
      WORLD_NEXUS.emit('relief_event', { district: a.district || 'barrio', sourceId: 'adopt_' + a.id, summary: `Adopción comunitaria: ${a.name}`, cooldown: 10 });
    }
    if (typeof save === 'function') save();
    return { ok: true, pet: a, msg: `¡Adoptaste a ${a.name} (${a.breedName})! Ahora te sigue y puedes cuidarlo desde el mundo o tu app 🐾 Animalia.` };
  }

  function adoptFromShelter(shelterId, customName) {
    var data = ensure();
    var idx = data.shelter.findIndex(function (s) { return s.id === shelterId; });
    if (idx < 0) return { ok: false, msg: 'Ese animal ya fue adoptado del refugio.' };
    var pets = getPlayerPets();
    var maxPets = _hasPlayerHome() ? 3 : 1;
    if (pets.length >= maxPets) {
      return { ok: false, msg: `Límite de mascotas alcanzado (${pets.length}/${maxPets}).` };
    }
    var shItem = data.shelter[idx];
    var discount = (typeof S !== 'undefined' && S.hon && S.hon.g >= 20) ? 0.5 : 1;
    var fee = Math.round((shItem.fee || 15) * discount);
    if (typeof S !== 'undefined' && (S.m || 0) < fee) {
      return { ok: false, msg: `La cuota de vacunación/collar del refugio es $${fee} y tienes $${Math.round(S.m || 0)}.` };
    }
    if (typeof S !== 'undefined') S.m -= fee;
    data.shelter.splice(idx, 1);

    var px = (typeof pl !== 'undefined' && pl) ? pl.x + 1.1 : -6;
    var pz = (typeof pl !== 'undefined' && pl) ? pl.z + 0.8 : 4;
    var pet = _normalizeAnimal({
      id: 'an_pet_' + Date.now().toString(36) + '_' + (_nextId++),
      species: shItem.species,
      breedId: shItem.breedId,
      name: (customName && String(customName).trim()) || shItem.name,
      status: 'mascota_jugador',
      owner: 'Jugador',
      district: (typeof distAt === 'function' ? distAt(px, pz) : 'barrio'),
      x: px, z: pz, homeX: px, homeZ: pz,
      inFloor: (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null,
      homeFloor: _hasPlayerHome() ? _playerHomeFloorId() : null,
      mode: (typeof upFloor !== 'undefined' && upFloor && _isPlayerHomeFloor(upFloor.id)) ? 'en_casa' : 'seguir',
      hunger: 88, thirst: 88, health: 100, hygiene: 92, happiness: 85, energy: 90,
      trust: 85, bond: 45,
      vaccinated: true, dewormed: true,
      collar: '#06b6d4',
      adoptedDay: (typeof S !== 'undefined' && S.d) || 1,
      bio: shItem.bio
    });
    data.animals.push(pet);
    data.stats.adopted = (data.stats.adopted || 0) + 1;
    _say(pet, '¡Feliz contigo! ❤️', 3.5);
    if (typeof H === 'function') H('g', 4);
    if (typeof news === 'function') news(`Refugio Patitas: adoptaste a ${pet.name} (${pet.breedName}).`);
    if (typeof save === 'function') save();
    return { ok: true, pet: pet, msg: `¡Adoptaste a ${pet.name} del Refugio Patitas (-$${fee} por vacunas y collar)!` };
  }

  function setPetMode(pet, mode) {
    if (typeof pet === 'string') pet = getById(pet);
    if (!pet || pet.status !== 'mascota_jugador') return { ok: false, msg: 'No es una de tus mascotas.' };
    if (mode === 'en_casa') {
      if (!_hasPlayerHome()) return { ok: false, msg: 'Necesitas tener una vivienda alquilada o propia para dejar a tu mascota en casa.' };
      pet.mode = 'en_casa';
      pet.homeFloor = _playerHomeFloorId();
      pet.inFloor = pet.homeFloor;
      pet.x = -1.2 + (Math.random() - 0.5) * 1.6;
      pet.z = 0.6 + (Math.random() - 0.5) * 1.2;
      pet.state = 'rest';
      _say(pet, 'En casa 🏠', 2.5);
      if (typeof save === 'function') save();
      return { ok: true, msg: `${pet.name} ahora descansa y cuida tu vivienda (${pet.homeFloor}).` };
    }
    if (mode === 'seguir') {
      pet.mode = 'seguir';
      if (typeof upFloor !== 'undefined' && upFloor) {
        pet.inFloor = upFloor.id;
        pet.x = (typeof pl !== 'undefined' ? pl.x : 0) + 0.9;
        pet.z = (typeof pl !== 'undefined' ? pl.z : 0) + 0.5;
      } else {
        pet.inFloor = null;
        if (typeof pl !== 'undefined' && pl) {
          pet.x = pl.x + 1.1;
          pet.z = pl.z + 0.7;
        }
      }
      pet.state = 'follow_player';
      _say(pet, '¡Vamos! 🐾', 2.5);
      if (typeof save === 'function') save();
      return { ok: true, msg: `${pet.name} te acompaña ahora.` };
    }
    if (mode === 'esperar') {
      pet.mode = 'esperar';
      pet.state = 'rest';
      _say(pet, '*espera quieto*', 2.5);
      if (typeof save === 'function') save();
      return { ok: true, msg: `${pet.name} se queda esperando aquí.` };
    }
    return { ok: false, msg: 'Modo inválido.' };
  }

  function renamePet(pet, newName) {
    if (typeof pet === 'string') pet = getById(pet);
    if (!pet || pet.status !== 'mascota_jugador') return { ok: false, msg: 'No es tu mascota.' };
    var clean = String(newName || '').trim().slice(0, 22);
    if (!clean) return { ok: false, msg: 'Nombre inválido.' };
    pet.name = clean;
    if (typeof save === 'function') save();
    return { ok: true, msg: `Ahora tu mascota se llama ${pet.name}.` };
  }

  function setCollar(pet, collarHex) {
    if (typeof pet === 'string') pet = getById(pet);
    if (!pet || pet.status !== 'mascota_jugador') return { ok: false, msg: 'No es tu mascota.' };
    pet.collar = collarHex || '#e63946';
    if (typeof save === 'function') save();
    return { ok: true, msg: `Collar de ${pet.name} actualizado.` };
  }

  function rehomePet(pet) {
    if (typeof pet === 'string') pet = getById(pet);
    if (!pet || pet.status !== 'mascota_jugador') return { ok: false, msg: 'No es tu mascota.' };
    pet.status = 'mascota_npc';
    pet.owner = 'Vecina Carmen';
    pet.inFloor = null;
    pet.mode = 'esperar';
    pet.x = -6;
    pet.z = 12;
    if (typeof news === 'function') news(`Entregaste a ${pet.name} en adopción responsable con vecinos de Barrio Sur.`);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Entregaste a ${pet.name} en adopción responsable con Vecina Carmen. Estará bien cuidado.` };
  }

  function buySupply(supplyId) {
    var item = ANIMALIA_SUPPLY_CATALOG.find(function (s) { return s.id === supplyId; });
    if (!item) return { ok: false, msg: 'Artículo no disponible.' };
    var price = typeof p === 'function' ? p(item.price) : item.price;
    if (typeof S === 'undefined' || (S.m || 0) < price) {
      return { ok: false, msg: `Cuesta $${price} y solo tienes $${Math.round((S && S.m) || 0)}.` };
    }
    var data = ensure();
    if (supplyId === 'cama_mascota') {
      if (!_hasPlayerHome()) return { ok: false, msg: 'Necesitas una vivienda para instalar la cama de mascota.' };
      if (data.homeGear.bed) return { ok: false, msg: 'Ya tienes una cama de mascota instalada en tu vivienda.' };
      S.m -= price;
      data.homeGear.bed = true;
      if (typeof save === 'function') save();
      return { ok: true, msg: `Instalaste una Cama para Mascota en tu vivienda (-$${price}).` };
    }
    if (supplyId === 'plato_mascota') {
      if (!_hasPlayerHome()) return { ok: false, msg: 'Necesitas una vivienda para instalar el comedero.' };
      if (data.homeGear.bowl) return { ok: false, msg: 'Ya tienes comedero y bebedero en tu vivienda.' };
      S.m -= price;
      data.homeGear.bowl = true;
      data.homeGear.bowlFood = 3;
      data.homeGear.bowlWater = 3;
      if (typeof save === 'function') save();
      return { ok: true, msg: `Instalaste Comedero y Bebedero en tu vivienda (-$${price}, incluye 3 raciones iniciales).` };
    }
    S.m -= price;
    if (!Array.isArray(S.inv)) S.inv = [];
    S.inv.push(supplyId);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Compraste ${item.n} (-$${price}). Guardado en tu mochila.` };
  }

  function refillHomeBowl() {
    var data = ensure();
    if (!data.homeGear.bowl) return { ok: false, msg: 'Aún no has instalado el Comedero en tu vivienda.' };
    var usedFood = _consumeInv(['comida_mascota']);
    var usedWater = _consumeInv(['funda_agua', 'botella_agua', 'agua']);
    if (!usedFood && !usedWater && !(typeof hasWater === 'function' && hasWater())) {
      return { ok: false, msg: 'Lleva Comida para Mascota o agua para rellenar el comedero.' };
    }
    if (usedFood) data.homeGear.bowlFood = Math.min(6, (data.homeGear.bowlFood || 0) + 3);
    if (usedWater || (typeof hasWater === 'function' && hasWater())) data.homeGear.bowlWater = Math.min(6, (data.homeGear.bowlWater || 0) + 3);
    if (typeof save === 'function') save();
    return { ok: true, msg: `Comedero de casa rellenado (🍖 ${data.homeGear.bowlFood} raciones · 💧 ${data.homeGear.bowlWater} cargas).` };
  }

  function whistlePets() {
    var pets = getPlayerPets().filter(function (p0) { return p0.mode === 'seguir'; });
    if (!pets.length) return { ok: false, msg: 'No tienes mascotas en modo "Seguir".' };
    var floorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    pets.forEach(function (pet, idx) {
      pet.inFloor = floorId;
      if (typeof pl !== 'undefined' && pl) {
        pet.x = pl.x + (idx % 2 === 0 ? 1.0 : -1.0);
        pet.z = pl.z + 0.7 + idx * 0.4;
      }
      pet.state = 'follow_player';
      _say(pet, '¡Aquí estoy! 🐾', 2.4);
    });
    return { ok: true, msg: `Silbas y ${pets.map(function (p0) { return p0.name; }).join(', ')} acude(n) a tu lado.` };
  }

  // --- Beneficios sistémicos en Isla Cero ---

  function homeGuardBonus() {
    var pets = getPlayerPets();
    var bonus = 0;
    pets.forEach(function (pet) {
      var sp = ANIMALIA_SPECIES[pet.species];
      if (sp && sp.canGuard && pet.health >= 40 && (pet.mode === 'en_casa' || pet.mode === 'seguir')) {
        bonus += 0.35 + (pet.bond / 100) * 0.25;
      }
    });
    return _clamp(bonus, 0, 0.8);
  }

  function homePestBonus() {
    var pets = getPlayerPets();
    return pets.some(function (pet) {
      var sp = ANIMALIA_SPECIES[pet.species];
      return sp && sp.pestControl && pet.health >= 40;
    });
  }

  // --- Reacciones a eventos del mundo (bocina, combate, tormenta) ---

  function onLoudNoise(x, z, radius) {
    var r = radius || 9;
    var animals = ensure().animals;
    animals.forEach(function (a) {
      if (a.inFloor) return;
      var d = _dist(a.x, a.z, x, z);
      if (d > r) return;
      var sp = ANIMALIA_SPECIES[a.species];
      if (a.status === 'mascota_jugador' && sp && sp.canGuard) {
        a.state = 'guard';
        a.stateTimer = 4.0;
        _say(a, _pick(sp.guardSounds), 2.8);
      } else {
        a.state = 'flee';
        a.stateTimer = 3.5;
        var dx = a.x - x, dz = a.z - z;
        var len = Math.max(0.1, Math.hypot(dx, dz));
        a.tx = a.x + (dx / len) * 6;
        a.tz = a.z + (dz / len) * 6;
        if (sp && sp.canFly) a.yOff = 1.6;
      }
    });
  }

  // --- Reacciones de NPCs, ataques animales, defecación callejera y pisar caca ---

  function _nearbyNpcComment(x, z, lines, excludeNpc) {
    if (!lines || !lines.length) return null;
    var pool = [];
    if (typeof NP !== 'undefined' && Array.isArray(NP)) pool = pool.concat(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) pool = pool.concat(AM);
    if (typeof PD !== 'undefined' && Array.isArray(PD)) pool = pool.concat(PD);
    var best = null, bd = 10.5;
    for (var i = 0; i < pool.length; i++) {
      var n = pool[i];
      if (!n || n === excludeNpc || n.t === 'dog' || n.vis === 0 || n.gone) continue;
      var nx = n.px !== undefined ? n.px : n.x;
      var nz = n.pz !== undefined ? n.pz : n.z;
      var d = _dist(x, z, nx, nz);
      if (d < bd) { bd = d; best = n; }
    }
    if (best) {
      var line = _pick(lines);
      if (typeof shout === 'function') shout(best, line, 3.2);
      else { best.sh = line; best.sht = (typeof tm === 'number' ? tm : 0) + 3.2; }
      return { npc: best, line: line };
    }
    return null;
  }

  function triggerAnimalAttack(a, kind) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: '' };
    var now = typeof tm === 'number' ? tm : 0;
    var cfgMap = {
      peck: {
        dmg: 5, ailment: 'rasguno', sev: 24, cd: 16,
        animalSay: '¡KOKOROKÓ! 🐓⚡',
        plSay: '¡Ay! ¡Ese gallo loco me picó!',
        toastMsg: `🐓 ¡${a.name} te picó! (-5 salud · rasguño leve).`,
        npcLines: ['¡Jajaja, te corrió el gallo!', '¡Ese gallo no respeta a nadie, mano!', '¡Corre que ese gallo está bravo!']
      },
      scratch: {
        dmg: 6, ailment: 'rasguno', sev: 30, cd: 18,
        animalSay: '¡FSSS! 🐾⚡',
        plSay: '¡Auch! ¡El gato me arañó!',
        toastMsg: `🐱 ¡${a.name} te arañó! (-6 salud · rasguño).`,
        npcLines: ['¡Ese michi tiene las uñas afiladas!', '¡Jajaja, no toques gatos ariscos sin comida!', '¡Ay, te dejó el zarpazo!']
      },
      bite: {
        dmg: 10, ailment: 'rasguno', sev: 42, cd: 22,
        animalSay: '¡GRRR! ¡MORDISCO! 🦷',
        plSay: '¡Ay mi madre! ¡Me mordió ese perro!',
        toastMsg: `🐶 ¡${a.name} te mordió! (-10 salud · dale comida para ganar su confianza).`,
        npcLines: ['¡Cuidado con ese sato que muerde!', '¡A ese perro hay que tirarle comida pa que se calme!', '¡Ay, ve a curarte esa mordida!']
      },
      butt: {
        dmg: 7, ailment: 'golpe', sev: 34, cd: 20,
        animalSay: '¡BEEE! 💥',
        plSay: '¡Ey! ¡Ese chivo me dio un cabezazo!',
        toastMsg: `🐐 ¡${a.name} te embistió! (-7 salud).`,
        npcLines: ['¡Jajaja, te llevó el chivo!', '¡Ese chivo anda suelto haciendo reguero!']
      }
    };
    var cfg = cfgMap[kind] || cfgMap.bite;
    a.attackCd = cfg.cd;
    a.state = 'flee';
    a.stateTimer = 2.6;
    if (typeof pl !== 'undefined' && pl) {
      var dx = a.x - pl.x, dz = a.z - pl.z;
      var len = Math.max(0.1, Math.hypot(dx, dz));
      a.tx = a.x + (dx / len) * 5.0;
      a.tz = a.z + (dz / len) * 5.0;
    }
    _say(a, cfg.animalSay, 2.8);
    if (typeof S !== 'undefined' && S) {
      S.hp = _clamp((S.hp || 100) - cfg.dmg, 1, 100);
      if (typeof addMedicalAilment === 'function' && cfg.ailment) {
        addMedicalAilment(cfg.ailment, cfg.sev, a.name);
      }
    }
    if (typeof pl !== 'undefined' && pl) {
      if (typeof anm === 'function') anm(pl, 'hit', 0.9);
      if (typeof shout === 'function') shout(pl, cfg.plSay, 2.8);
      _nearbyNpcComment(pl.x, pl.z, cfg.npcLines, null);
    }
    if (typeof toast === 'function') toast(cfg.toastMsg);
    _recordChaosEvent(a, 'attack', now);
    return { ok: true, kind: kind, dmg: cfg.dmg, msg: cfg.toastMsg, at: now };
  }

  function _buildingAt(x, z) {
    if (typeof B === 'undefined' || !Array.isArray(B)) return null;
    for (var i = 0; i < B.length; i++) {
      var b = B[i];
      if (!b || !b.int || b.bg) continue;
      if (Math.abs(x - b.x) <= b.w / 2 - 0.15 && Math.abs(z - b.z) <= b.d / 2 - 0.15) return b;
    }
    return null;
  }

  function _adjustBuildingCleanliness(bId, delta) {
    if (!bId || !delta) return;
    if (typeof BIZ_ECO !== 'undefined' && typeof BIZ_ECO.ensure === 'function') {
      var businesses = BIZ_ECO.ensure().businesses || {};
      var biz = Object.values(businesses).find(function (b) { return b && (b.bId === bId || b.id === bId); });
      if (biz) {
        if (!Number.isFinite(biz.cleanliness)) biz.cleanliness = 85;
        biz.cleanliness = _clamp(biz.cleanliness + delta, 0, 100);
      }
    }
    if (typeof HOME !== 'undefined' && typeof HOME.ensure === 'function') {
      var pr = (HOME.ensure().props || {})[bId];
      if (pr) {
        if (!Number.isFinite(pr.cleanliness)) pr.cleanliness = 85;
        pr.cleanliness = _clamp(pr.cleanliness + delta, 0, 100);
      }
    }
  }

  function _recordChaosEvent(a, kind, now) {
    var data = ensure();
    if (!Array.isArray(data.chaosEvents)) data.chaosEvents = [];
    var tNow = typeof now === 'number' ? now : (typeof tm === 'number' ? tm : 0);
    var dist = (a && a.district) || (typeof distAt === 'function' && a ? distAt(a.x, a.z) : 'barrio') || 'barrio';
    var bld = a ? _buildingAt(a.x, a.z) : null;
    data.chaosEvents.push({
      animalId: a ? a.id : '',
      species: a ? a.species : '',
      kind: kind || 'attack',
      district: dist,
      bId: bld && bld.int ? bld.int.id : '',
      x: a ? a.x : 0,
      z: a ? a.z : 0,
      at: tNow
    });
    if (data.chaosEvents.length > 24) data.chaosEvents.shift();
    var recent = data.chaosEvents.filter(function (ev) { return ev.district === dist && (tNow - (ev.at || 0)) <= 180; });
    if (recent.length >= 2) {
      dispatchAnimalControl(dist);
    }
  }

  function shooAnimal(a, actor) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: 'Animal no encontrado.' };
    var now = typeof tm === 'number' ? tm : 0;
    var bld = !a.inFloor ? _buildingAt(a.x, a.z) : null;
    a.state = 'flee';
    a.stateTimer = 4.2;
    if (bld) {
      a.tx = bld.x + (Math.random() - 0.5) * 2.2;
      a.tz = bld.z + bld.d / 2 + 2.8;
      // Empujar inmediatamente hacia la salida si estaba dentro del local
      a.z = Math.max(a.z, bld.z + bld.d / 2 + 0.45);
    } else {
      var ox = (actor && typeof actor === 'object' && Number.isFinite(actor.x)) ? actor.x : (typeof pl !== 'undefined' && pl ? pl.x : a.x - 1);
      var oz = (actor && typeof actor === 'object' && Number.isFinite(actor.z)) ? actor.z : (typeof pl !== 'undefined' && pl ? pl.z : a.z - 1);
      var dx = a.x - ox, dz = a.z - oz;
      var len = Math.max(0.1, Math.hypot(dx, dz));
      a.tx = a.x + (dx / len) * 6.5;
      a.tz = a.z + (dz / len) * 6.5;
    }
    _say(a, '*se asusta y sale corriendo* 💨', 2.4);
    if (actor === 'player' && typeof shout === 'function' && typeof pl !== 'undefined' && pl) {
      shout(pl, '¡Fuera, chu-chu!', 2.0);
    } else if (actor && typeof actor === 'object' && typeof shout === 'function') {
      shout(actor, bld ? '¡Fuera de aquí, animal! ¡Esto es un local!' : '¡Chu, fuera de aquí!', 2.6);
    }
    return { ok: true, exitedBuilding: !!bld, msg: bld ? `👋 Espantaste a ${a.name} fuera de ${bld.n}.` : `👋 Ahuyentaste a ${a.name}.`, at: now };
  }

  function dispatchAnimalControl(district) {
    var data = ensure();
    var dist = district || 'barrio';
    var now = typeof tm === 'number' ? tm : 0;
    var relocated = [];
    for (var i = data.animals.length - 1; i >= 0; i--) {
      var a = data.animals[i];
      if (!a || a.inFloor) continue;
      if ((a.district || 'barrio') !== dist) continue;
      if (a.status === 'callejero' && (a.temperament === 'arisco' || a.temperament === 'timido' || (a.attackCd || 0) > 0 || _buildingAt(a.x, a.z))) {
        a.state = 'flee';
        a.attackCd = 0;
        if (data.shelter.length < 10) {
          data.shelter.push({
            id: a.id, species: a.species, breedId: a.breedId, breedName: a.breedName,
            name: a.name, fee: 35, bio: `Rescatado por Control Animal en ${_districtLabel(dist)}.`,
            ailment: a.ailment || null, vaccinated: !!a.vaccinated
          });
        }
        relocated.push(a.name);
        data.animals.splice(i, 1);
      } else if (a.status === 'mascota_jugador' && _buildingAt(a.x, a.z)) {
        shooAnimal(a, { x: a.x, z: a.z - 1 });
      }
    }
    data.chaosEvents = (data.chaosEvents || []).filter(function (ev) { return ev.district !== dist; });
    var entry = { district: dist, relocated: relocated.slice(), at: now };
    if (!Array.isArray(data.controlLog)) data.controlLog = [];
    data.controlLog.unshift(entry);
    data.controlLog = data.controlLog.slice(0, 15);
    var msgTxt = relocated.length
      ? `🚐 Control Animal acudió a ${_districtLabel(dist)}: trasladó a ${relocated.join(', ')} al Refugio Municipal.`
      : `🚐 Patrulla de Control Animal calmó el alboroto en ${_districtLabel(dist)}.`;
    if (typeof news === 'function') news(msgTxt);
    if (typeof toast === 'function') toast(msgTxt);
    return { ok: true, district: dist, relocatedCount: relocated.length, relocated: relocated, msg: msgTxt };
  }

  function cleanPoop(poopOrId, cleaner) {
    var data = ensure();
    if (!Array.isArray(data.poops)) return { ok: false, msg: 'No hay suciedad para limpiar.' };
    var id = typeof poopOrId === 'string' ? poopOrId : (poopOrId && poopOrId.id);
    var idx = data.poops.findIndex(function (p0) { return p0 && p0.id === id; });
    if (idx < 0) return { ok: false, msg: 'Esa suciedad ya fue limpiada.' };
    var p0 = data.poops.splice(idx, 1)[0];
    var isPlayer = !cleaner || cleaner === 'player';
    if (p0.bId) _adjustBuildingCleanliness(p0.bId, 12);
    if (isPlayer) {
      if (typeof anm === 'function' && typeof pl !== 'undefined' && pl) anm(pl, 'use', 1.0);
      if (typeof adv === 'function') adv(2);
      if (typeof H === 'function') H('m', 1);
      var tip = 0;
      if (p0.bId && typeof BIZ_ECO !== 'undefined' && typeof BIZ_ECO.ensure === 'function') {
        var biz = Object.values(BIZ_ECO.ensure().businesses || {}).find(function (b) { return b && (b.bId === p0.bId || b.id === p0.bId); });
        if (biz && biz.owner !== 'Jugador' && typeof S !== 'undefined' && S) {
          tip = 3;
          S.m = (S.m || 0) + tip;
        }
      }
      var msgTxt = p0.bId
        ? `🧹 Limpiaste la caca dentro de ${p0.bldName || p0.bId} (+higiene del local${tip ? ` · +$${tip} propina` : ''}).`
        : '🧹 Recogiste la caca de la acera (+1 civismo).';
      if (typeof toast === 'function') toast(msgTxt);
      return { ok: true, poop: p0, tip: tip, msg: msgTxt };
    }
    return { ok: true, poop: p0, cleaner: String(cleaner), msg: `🧹 ${cleaner} limpió la caca${p0.bldName ? ` en ${p0.bldName}` : ' en la calle'}.` };
  }

  function sweepStreetPoopsNear(x, z, radius, workerName) {
    var data = ensure();
    if (!Array.isArray(data.poops) || !data.poops.length) return 0;
    var rad = Number.isFinite(radius) ? radius : 8.0;
    var ids = [];
    for (var i = 0; i < data.poops.length; i++) {
      var p0 = data.poops[i];
      if (!p0 || p0.bId) continue; // Solo vía pública; interiores los limpia el local o el jugador
      if (_dist(x, z, p0.x, p0.z) <= rad) ids.push(p0.id);
    }
    ids.forEach(function (id) { cleanPoop(id, workerName || 'Aseo Urbano'); });
    return ids.length;
  }

  var _playerBirdPoopCd = 0;

  function triggerBirdPoop(a, targetNpc) {
    if (typeof a === 'string') a = getById(a);
    if (!a) return { ok: false, msg: '' };
    a.poopCd = 240 + Math.random() * 180;
    if (!targetNpc) _playerBirdPoopCd = 420;
    _say(a, '💩 *plop*', 2.0);
    if (targetNpc) {
      var npcLine = _pick(['¡Ay mi madre, me cagó una paloma encima!', '¡Qué asco, me cayó caca de ave en la camisa!', '¡Malditas aves, justo ahora!']);
      if (typeof shout === 'function') shout(targetNpc, npcLine, 3.4);
      else { targetNpc.sh = npcLine; targetNpc.sht = (typeof tm === 'number' ? tm : 0) + 3.4; }
      var tx = targetNpc.px !== undefined ? targetNpc.px : targetNpc.x;
      var tz = targetNpc.pz !== undefined ? targetNpc.pz : targetNpc.z;
      _nearbyNpcComment(tx, tz, ['¡Jajaja, te bautizó la paloma!', '¡Dicen que eso da buena suerte, compadre! 😂', '¡Limpia eso rápido que huele feo!'], targetNpc);
      return { ok: true, target: 'npc', msg: npcLine };
    }
    if (typeof S !== 'undefined' && S) {
      S.y = _clamp((S.y || 80) - 14, 0, 100);
      if (S.wardrobe) S.wardrobe.dirty = Math.min(100, (S.wardrobe.dirty || 0) + 18);
    }
    var msgTxt = `💩 ¡${a.name} te cagó encima desde el aire! (-14 higiene · dicen que da buena suerte).`;
    if (typeof pl !== 'undefined' && pl) {
      if (typeof anm === 'function') anm(pl, 'hit', 0.8);
      if (typeof shout === 'function') shout(pl, '¡No puede ser, un ave me cagó encima!', 3.0);
      _nearbyNpcComment(pl.x, pl.z, ['¡Jajaja, te bautizó la paloma!', '¡Dicen que eso trae suerte en la lotería! 😂', '¡Ay mano, te cayó directo en la cabeza!'], null);
    }
    if (typeof toast === 'function') toast(msgTxt);
    return { ok: true, target: 'player', msg: msgTxt };
  }

  function spawnStreetPoop(a) {
    if (typeof a === 'string') a = getById(a);
    if (!a || a.inFloor) return null;
    var data = ensure();
    if (!Array.isArray(data.poops)) data.poops = [];
    var now = typeof tm === 'number' ? tm : 0;
    var bld = _buildingAt(a.x, a.z);
    var poop = {
      id: 'poop_' + (_nextId++),
      x: +(a.x - (a.fx >= 0 ? 0.48 : -0.48)).toFixed(2),
      z: +(a.z + 0.16).toFixed(2),
      species: a.species,
      animalName: a.name,
      bId: bld && bld.int ? bld.int.id : '',
      bldName: bld ? bld.n : '',
      createdAt: now,
      steppedPlayer: false,
      steppedNpcs: []
    };
    data.poops.push(poop);
    if (data.poops.length > 18) data.poops.shift();
    a.poopCd = 210 + Math.random() * 180;
    _say(a, '*hace sus necesidades* 💩', 2.4);
    if (poop.bId) {
      _adjustBuildingCleanliness(poop.bId, -14);
      _nearbyNpcComment(poop.x, poop.z, [
        `¡Oye! ¡Ese animal se hizo caca dentro de ${poop.bldName}!`,
        '¡Qué desastre en el piso! ¡Traigan el trapeador!'
      ], null);
    }
    return poop;
  }

  function getPoops() {
    var data = ensure();
    return Array.isArray(data.poops) ? data.poops : [];
  }

  function _tickStreetPoops(now) {
    var data = ensure();
    if (!Array.isArray(data.poops) || !data.poops.length) return;
    var hasPl = typeof pl !== 'undefined' && pl && !(typeof upFloor !== 'undefined' && upFloor) && !(typeof riding !== 'undefined' && riding);
    var npcs = [];
    if (typeof NP !== 'undefined' && Array.isArray(NP)) npcs = npcs.concat(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) npcs = npcs.concat(AM);
    if (typeof PD !== 'undefined' && Array.isArray(PD)) npcs = npcs.concat(PD);

    for (var i = data.poops.length - 1; i >= 0; i--) {
      var p0 = data.poops[i];
      if (!p0 || (now - (p0.createdAt || 0)) > 180) {
        data.poops.splice(i, 1);
        continue;
      }
      // Limpieza automática dentro de edificios por personal de limpieza o encargado del local
      if (p0.bId && (now - (p0.createdAt || 0)) > 12) {
        var cleanedByStaff = false;
        if (typeof BIZ_ECO !== 'undefined' && typeof BIZ_ECO.ensure === 'function') {
          var bizRec = Object.values(BIZ_ECO.ensure().businesses || {}).find(function (b) { return b && (b.bId === p0.bId || b.id === p0.bId); });
          var hasCleaner = !!(bizRec && ((Array.isArray(bizRec.employees) && bizRec.employees.some(function (em) { return em && em.role === 'limpieza'; })) || (bizRec.equipment && bizRec.equipment.estacion_limpieza)));
          if (hasCleaner || (bizRec && bizRec.owner !== 'Jugador')) {
            var cleanerNpc = npcs.find(function (n) {
              if (!n || n.t === 'dog' || n.vis === 0 || n.gone) return false;
              var nx0 = n.px !== undefined ? n.px : n.x;
              var nz0 = n.pz !== undefined ? n.pz : n.z;
              return _dist(nx0, nz0, p0.x, p0.z) < 7.5;
            });
            cleanPoop(p0.id, cleanerNpc ? cleanerNpc.n : 'Personal de limpieza');
            if (cleanerNpc && typeof shout === 'function') shout(cleanerNpc, '🧹 Ya limpié y desinfecté ese piso.', 2.8);
            cleanedByStaff = true;
          }
        }
        if (cleanedByStaff) continue;
      }
      // Jugador pisa la caca
      if (hasPl && !p0.steppedPlayer && _dist(pl.x, pl.z, p0.x, p0.z) < 0.72) {
        p0.steppedPlayer = true;
        if (typeof S !== 'undefined' && S) {
          S.y = _clamp((S.y || 80) - 12, 0, 100);
          if (S.wardrobe) S.wardrobe.dirty = Math.min(100, (S.wardrobe.dirty || 0) + 20);
        }
        if (typeof anm === 'function') anm(pl, 'dodge', 0.9);
        if (typeof shout === 'function') shout(pl, _pick(['¡Coñaso! ¡Pisé una mielda de caca en la calle!', '¡Diablo, qué bajo el diablo! ¡Pisé caca en la calle!', '¡Wácatelas, coñaso! ¡Pisé caca!']), 3.4);
        if (typeof toast === 'function') toast('💩 ¡Coñaso, pisaste caca en la calle! (-12 higiene · ropa/zapatos sucios).');
        _nearbyNpcComment(pl.x, pl.z, ['¡Jajaja, pisaste una mielda, compadre! 😂', '¡Diablo, y qué bajo el diablo es ese! Limpia ese tenis.', '¡Coñaso, mira por dónde caminas, pana!'], null);
        p0.createdAt = Math.min(p0.createdAt, now - 165);
      }
      // NPCs pisan la caca
      for (var ni = 0; ni < npcs.length; ni++) {
        var n = npcs[ni];
        if (!n || n.t === 'dog' || n.vis === 0 || n.gone) continue;
        var nKey = n.n || String(n.k || ni);
        if (p0.steppedNpcs.indexOf(nKey) >= 0) continue;
        var nx = n.px !== undefined ? n.px : n.x;
        var nz = n.pz !== undefined ? n.pz : n.z;
        if (_dist(nx, nz, p0.x, p0.z) < 0.72) {
          p0.steppedNpcs.push(nKey);
          var nLine = _pick(['¡Coñaso! ¡Pisé una mielda!', '¡Diablo, mis tenis nuevos llenos de mielda!', '¡Y qué bajo el diablo es ese! ¡Recojan la caca de sus perros!', '¡Wácatelas, coñaso!']);
          if (typeof shout === 'function') shout(n, nLine, 3.4);
          else { n.sh = nLine; n.sht = now + 3.4; }
          if (typeof anm === 'function') anm(n, 'hit', 0.8);
          _nearbyNpcComment(nx, nz, ['¡Jajaja, pisaste una mielda, compadre!', '¡Diablo, qué bajo el diablo es ese! Limpia ese zapato.', '¡Por andar mirando el celular, coñaso! 😂'], n);
          p0.createdAt = Math.min(p0.createdAt, now - 165);
          break;
        }
      }
    }
  }

  // --- Simulación en tiempo real (tick) y diaria (dailyTick) ---

  function _pickNextTarget(a, sp) {
    if (a.inFloor) {
      a.tx = (Math.random() - 0.5) * 5.2;
      a.tz = (Math.random() - 0.5) * 3.4;
      return;
    }
    var canSkipBld = !!(sp && sp.canFly && a.state === 'fly');
    // Las aves en vuelo recorren libremente un radio amplio sobre calles, techos y plazas
    if(a.inFloor && typeof FLOORS!=='undefined' && FLOORS[a.inFloor]){
      const room=FLOORS[a.inFloor];
      a.tx=(Math.random()-.5)*(room.w-.8);
      a.tz=(Math.random()-.5)*(room.d-.8);
      return;
    }
    if (canSkipBld) {
      var flyAng = Math.random() * Math.PI * 2;
      var flyRad = 10 + Math.random() * 18;
      var cxBase = (typeof pl !== 'undefined' && pl && _dist(a.homeX, a.homeZ, pl.x, pl.z) < 42) ? (a.homeX * 0.5 + pl.x * 0.5) : a.homeX;
      var czBase = (typeof pl !== 'undefined' && pl && _dist(a.homeX, a.homeZ, pl.x, pl.z) < 42) ? (a.homeZ * 0.5 + pl.z * 0.5) : a.homeZ;
      a.tx = _clamp(cxBase + Math.cos(flyAng) * flyRad, -34, 96);
      a.tz = _clamp(czBase + Math.sin(flyAng) * flyRad, -102, 32);
      return;
    }
    if (Array.isArray(a.pts) && a.pts.length > 1) {
      for (var tries = 0; tries < a.pts.length; tries++) {
        a.ptIdx = (a.ptIdx + 1) % a.pts.length;
        var cx = a.pts[a.ptIdx][0] + (Math.random() - 0.5) * 1.8;
        var cz = a.pts[a.ptIdx][1] + (Math.random() - 0.5) * 1.8;
        if (canSkipBld || typeof bldAt !== 'function' || !bldAt(cx, cz, 0.35)) {
          a.tx = _clamp(cx, -34, 96);
          a.tz = _clamp(cz, -102, 32);
          return;
        }
      }
    }
    // Respaldo: buscar punto abierto alrededor de su zona
    for (var k = 0; k < 8; k++) {
      var ang = Math.random() * Math.PI * 2;
      var rad = (sp && sp.canFly ? 6 : 3.5) + Math.random() * 5.5;
      var rx = _clamp(a.homeX + Math.cos(ang) * rad, -34, 96);
      var rz = _clamp(a.homeZ + Math.sin(ang) * rad, -102, 32);
      if (canSkipBld || typeof bldAt !== 'function' || !bldAt(rx, rz, 0.35)) {
        a.tx = rx;
        a.tz = rz;
        return;
      }
    }
    a.tx = a.homeX + (Math.random() - 0.5) * 4;
    a.tz = a.homeZ + (Math.random() - 0.5) * 4;
  }

  // Old saves and landing birds can start inside a relocated building.
  function recoverOutdoorPosition(a) {
    if (a.inFloor || a.yOff > .4 || a.state==='fly' || typeof bldAt!=='function') return;
    var b=bldAt(a.x,a.z,.25);
    if (!b || b.openAir || !Number.isFinite(b.w+b.d)) return;
    if (a.mode==='seguir' && typeof pl!=='undefined' && bldAt(pl.x,pl.z)===b) return;
    var edges=[[b.x-b.w/2-.4,a.z],[b.x+b.w/2+.4,a.z],
      [a.x,b.z-b.d/2-.4],[a.x,b.z+b.d/2+.4]];
    edges.sort((p,q)=>_dist(a.x,a.z,...p)-_dist(a.x,a.z,...q));
    var free=edges.find(([x,z])=>!bldAt(x,z,.28));
    if(free){a.x=free[0];a.z=free[1];a.mv=0;}
  }

  function _moveToward(a, gx, gz, speed, dt) {
    a._blocked = false;
    var dx = gx - a.x, dz = gz - a.z;
    var d = Math.hypot(dx, dz);
    if (d < 0.25) {
      a.mv = 0;
      return true;
    }
    var step = Math.min(d, speed * dt);
    var nx = a.x + (dx / d) * step;
    var nz = a.z + (dz / d) * step;
    if (Math.abs(dx) > 0.04) a.fx = dx >= 0 ? 1 : -1;

    // Evitar atravesar edificios exteriores si no está volando ni en interior
    var sp = ANIMALIA_SPECIES[a.species];
    if (!a.inFloor && !(sp && sp.canFly && (a.yOff > 0.4 || a.state === 'fly')) && typeof bldAt === 'function') {
      var hit = bldAt(nx, nz, 0.25);
      if (hit && !hit.openAir && !(a.mode==='seguir' && typeof pl!=='undefined'
        && bldAt(pl.x,pl.z)===hit && bldAt(a.x,a.z)===hit)) {
        // Intentar deslizar en Z o en X
        var hitXOnly = bldAt(nx, a.z, 0.25);
        var hitZOnly = bldAt(a.x, nz, 0.25);
        if (!hitZOnly || hitZOnly.openAir) {
          nx = a.x;
        } else if (!hitXOnly || hitXOnly.openAir) {
          nz = a.z;
        } else {
          a._blocked = true;
          a.mv = 0;
          return true;
        }
      }
    }
    if (a.inFloor) {
      var room = typeof FLOORS !== 'undefined' && FLOORS[a.inFloor];
      var hw = room ? room.w/2-.32 : 4.6, hd = room ? room.d/2-.32 : 2.6;
      nx = _clamp(nx, -hw, hw);
      nz = _clamp(nz, -hd, hd);
      if (room && ((room.st||[]).some(o=>o.sol&&Math.abs(nx-o.x)<o.w/2+.14&&Math.abs(nz-o.z)<o.d/2+.14)
        || (room.walls||[]).some(([x0,z0,x1,z1])=>nx>x0-.14&&nx<x1+.14&&nz>z0-.14&&nz<z1+.14))) {
        a._blocked=true;a.mv=0;return true;
      }
    } else {
      nx = _clamp(nx, -132, 100);
      nz = _clamp(nz, -190, 118);
    }
    var moved = Math.hypot(nx - a.x, nz - a.z);
    if (moved < 0.0005) {
      a._blocked = true;
      a.mv = 0;
      return true;
    }
    a.x = nx;
    a.z = nz;
    a.mv = 1;
    // Detector anti-atasco: si el animal se queda patinando en una esquina, cambiar de rumbo limpio
    a._stallTime = (a._stallTime || 0) + dt;
    if (a._stallTime >= 1.35) {
      var netDist = _dist(a.x, a.z, a._lastMoveX ?? a.x, a._lastMoveZ ?? a.z);
      a._lastMoveX = a.x;
      a._lastMoveZ = a.z;
      a._stallTime = 0;
      if (netDist < 0.18) {
        a._blocked = true;
        a.mv = 0;
        return true;
      }
    }
    return false;
  }

  function tick(dt) {
    if (!dt || dt <= 0) return;
    var data = ensure();
    var animals = data.animals;
    var now = typeof tm === 'number' ? tm : 0;
    var raining = (typeof RAIN === 'number' && RAIN > 0.3) || (typeof S !== 'undefined' && S && S.ev === 'tormenta');
    var hour = (typeof S !== 'undefined' && S && typeof S.t === 'number') ? S.t / 60 : 12;
    var isNight = hour < 6 || hour >= 22;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var hasPl = typeof pl !== 'undefined' && pl;
    var plOnFoot = hasPl && !(typeof riding !== 'undefined' && riding) && !curFloorId;

    // Sincronizar mascotas en modo 'seguir' cuando el jugador cambia entre exterior e interior
    animals.forEach(function (a) {
      if (a.status === 'mascota_jugador' && a.mode === 'seguir') {
        if (a.inFloor !== curFloorId) {
          a.inFloor = curFloorId;
          if (hasPl) {
            a.x = pl.x + (a.fx >= 0 ? -0.9 : 0.9);
            a.z = pl.z + 0.6;
          }
        }
      }
    });

    _tickStreetPoops(now);
    _playerBirdPoopCd = Math.max(0, _playerBirdPoopCd - dt);

    _behaviorAccum += dt;
    var doDecisions = _behaviorAccum >= 0.35;
    if (doDecisions) _behaviorAccum = 0;

    _needAccum += dt;
    var doNeeds = _needAccum >= 12;
    if (doNeeds) _needAccum = 0;

    for (var i = 0; i < animals.length; i++) {
      var a = animals[i];
      var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
      if(doDecisions)recoverOutdoorPosition(a);
      a.stateTimer = Math.max(0, (a.stateTimer || 0) - dt);
      a.attackCd = Math.max(0, (a.attackCd || 0) - dt);
      a.poopCd = Math.max(0, (a.poopCd || 0) - dt);
      a.socialCd = Math.max(0, (a.socialCd || 0) - dt);
      a.nestCd = Math.max(0, (a.nestCd || 0) - dt);

      // Desgaste suave en tiempo real
      if (doNeeds && (a.status === 'mascota_jugador' || a.status === 'callejero')) {
        a.hunger = _clamp(a.hunger - (a.status === 'mascota_jugador' ? 0.55 : 0.25), 0, 100);
        a.thirst = _clamp(a.thirst - (a.status === 'mascota_jugador' ? 0.65 : 0.30), 0, 100);
        a.hygiene = _clamp(a.hygiene - (raining && !a.inFloor ? 0.8 : 0.18), 0, 100);
        if (a.state === 'sleep' || a.state === 'rest') {
          a.energy = _clamp(a.energy + 1.8, 0, 100);
        } else if (a.mv) {
          a.energy = _clamp(a.energy - 0.3, 0, 100);
        }
      }

      // Solo simular movimiento detallado si está en la misma capa (interior/exterior) y relativamente cerca
      var sameLayer = (a.inFloor || null) === (curFloorId || null);
      if (!sameLayer) {
        a.mv = 0;
        continue;
      }

      var distPl = hasPl ? _dist(a.x, a.z, pl.x, pl.z) : 999;
      if (!a.inFloor && distPl > 65 && a.status !== 'mascota_jugador') {
        a.mv = 0;
        continue;
      }

      // Ave volando puede cagar encima del jugador o un NPC cercano (evento poco frecuente)
      if (sp.canFly && !a.inFloor && (a.yOff || 0) > 1.0 && a.poopCd <= 0) {
        if (plOnFoot && distPl < 1.6 && _playerBirdPoopCd <= 0) {
          if (Math.random() < 0.08) {
            triggerBirdPoop(a, null);
          } else {
            a.poopCd = 60 + Math.random() * 60;
          }
        } else if (typeof NP !== 'undefined' && Array.isArray(NP)) {
          for (var bi2 = 0; bi2 < NP.length; bi2++) {
            var np0 = NP[bi2];
            if (np0 && np0.vis && _dist(a.x, a.z, np0.px, np0.pz) < 1.5) {
              if (Math.random() < 0.12) triggerBirdPoop(a, np0);
              else a.poopCd = 60 + Math.random() * 60;
              break;
            }
          }
        }
      }

      // Animales terrestres defecan en la calle periódicamente
      if (!a.inFloor && !sp.canFly && a.species !== 'cangrejo' && a.species !== 'iguana' && a.poopCd <= 0 && a.state !== 'sleep' && distPl < 38) {
        spawnStreetPoop(a);
      }

      // Decisiones de IA
      if (doDecisions) {
        // Reacción a vehículos cercanos en exterior
        if (!a.inFloor && typeof TR !== 'undefined' && Array.isArray(TR)) {
          for (var ti = 0; ti < TR.length; ti++) {
            var veh = TR[ti];
            if (veh && veh.st === 'drive' && _dist(a.x, a.z, veh.x, veh.z) < 4.2) {
              a.state = sp.canFly ? 'fly' : 'flee';
              a.stateTimer = 2.8;
              a.tx = a.x + (a.x >= veh.x ? 5.5 : -5.5);
              a.tz = a.z + (a.z >= veh.z ? 4.5 : -4.5);
              if (sp.canFly) a.yOff = Math.max(a.yOff || 0, 1.8);
              break;
            }
          }
        }

        // Mascota del jugador
        if (a.status === 'mascota_jugador') {
          if (a.mode === 'seguir' && !(typeof riding !== 'undefined' && riding)) {
            if (distPl > 2.1) {
              a.state = 'follow_player';
            } else if (a.state === 'follow_player') {
              a.state = 'rest';
              a.stateTimer = 1.8;
            }
            if (distPl > 26 && hasPl) {
              a.x = pl.x - 1.2;
              a.z = pl.z + 0.8;
            }
          } else if (a.mode === 'en_casa') {
            if (a.stateTimer <= 0) {
              a.state = Math.random() < 0.4 ? 'sleep' : 'roam';
              a.stateTimer = 3.5 + Math.random() * 4.5;
              _pickNextTarget(a, sp);
            }
          } else if (a.mode === 'esperar') {
            a.state = 'rest';
          }
        } else {
          // Comportamientos agresivos / territoriales hacia el jugador a pie
          var canAggro = plOnFoot && a.attackCd <= 0 && a.state !== 'flee';
          if (canAggro && a.species === 'gallo' && a.temperament === 'territorial' && distPl < 3.0) {
            a.state = 'chase_attack';
            a.stateTimer = 3.2;
            _say(a, '¡KOKOROKÓ! 🐓', 2.0);
          } else if (canAggro && a.species === 'perro' && a.status === 'callejero' && a.temperament === 'territorial' && a.trust < 30 && distPl < 4.2) {
            a.state = 'chase_attack';
            a.stateTimer = 3.6;
            _say(a, '¡GRRR! ¡GUAU!', 2.2);
          } else if (canAggro && a.species === 'gato' && a.status === 'callejero' && a.temperament === 'feisty' && a.trust < 22 && distPl < 1.35 && pl.mv) {
            triggerAnimalAttack(a, 'scratch');
          } else if (canAggro && a.species === 'chivo' && a.temperament === 'territorial' && distPl < 2.6) {
            a.state = 'chase_attack';
            a.stateTimer = 2.8;
            _say(a, '¡BEEE! 🐐', 2.0);
          } else if (a.state !== 'flee' && a.state !== 'chase_attack' && a.stateTimer <= 0) {
            // Fauna silvestre tímida huye si el jugador corre muy cerca
            if (a.status === 'silvestre' && a.temperament !== 'territorial' && hasPl && distPl < 3.0 && pl.mv) {
              a.state = sp.canFly ? 'fly' : 'flee';
              a.stateTimer = 3.2;
              var fdx = a.x - pl.x, fdz = a.z - pl.z;
              var flen = Math.max(0.1, Math.hypot(fdx, fdz));
              a.tx = _clamp(a.x + (fdx / flen) * 7.5, -34, 96);
              a.tz = _clamp(a.z + (fdz / flen) * 7.5, -102, 32);
              if (sp.canFly) a.yOff = Math.max(a.yOff || 0, 2.2);
            } else if (sp.canFly && !raining && (a.nestCd || 0) <= 0 && Math.random() < 0.45) {
              // Las aves buscan un palo de luz o techo para hacer/cuidar su nido
              var nestSite = _pickNestSite(a);
              if (nestSite) {
                a.state = 'nest';
                a.stateTimer = 8.5 + Math.random() * 6.5;
                a.nestCd = 28 + Math.random() * 25;
                a.tx = nestSite.x;
                a.tz = nestSite.z;
                a.nestTargetY = nestSite.yOff;
                _say(a, '🪺 Volando al nido (' + nestSite.label + ')', 2.4);
              } else {
                a.state = 'fly';
                a.stateTimer = 5.5 + Math.random() * 6.0;
                _pickNextTarget(a, sp);
              }
            } else if (sp.canFly && !raining && Math.random() < 0.72) {
              // Las aves despegan y vuelan libremente por el cielo, calles y plazas
              a.state = 'fly';
              a.stateTimer = 5.5 + Math.random() * 6.0;
              _pickNextTarget(a, sp);
            } else if (raining && !a.inFloor && a.species !== 'cangrejo') {
              var shelterSpot = _findInterestingPlace(a, sp, false, true);
              a.state = 'shelter';
              a.stateTimer = 5.0;
              a.tx = shelterSpot ? shelterSpot.x : a.homeX;
              a.tz = shelterSpot ? shelterSpot.z : a.homeZ;
            } else if (isNight && a.species !== 'gato' && Math.random() < 0.5) {
              a.state = 'sleep';
              a.stateTimer = 6 + Math.random() * 5;
            } else if (_tryAnimalSocial(a, animals, sp, now)) {
              // Interacción animal-animal activada
            } else if (_tryAnimalNpcInteraction(a, sp, now)) {
              // Interacción animal-NPC activada
            } else if (a.status === 'callejero' && a.temperament !== 'territorial' && hasPl && distPl < 7.5 && (a.trust >= 28 || a.hunger < 45)) {
              a.state = 'approach_player';
              a.stateTimer = 3.5;
              if (a.hunger < 45 && Math.random() < 0.35) _say(a, _pick(sp.hungrySounds), 2.6);
            } else if (Math.random() < 0.42) {
              var hotNow = typeof S !== 'undefined' && S && S.env && S.env.temp >= 32;
              var interest = _findInterestingPlace(a, sp, hotNow, raining);
              if (interest) {
                a.state = interest.act;
                a.stateTimer = 5.5 + Math.random() * 4.5;
                a.tx = interest.x;
                a.tz = interest.z;
                if (interest.line && Math.random() < 0.45) _say(a, interest.line, 2.4);
              } else {
                a.state = 'roam';
                a.stateTimer = 4.5 + Math.random() * 4.5;
                _pickNextTarget(a, sp);
              }
            } else if (Math.random() < 0.16) {
              // Breve pausa natural (olfatear, picotear, lamerse) — nunca quedarse estático mucho tiempo
              a.state = 'rest';
              a.stateTimer = 1.4 + Math.random() * 1.8;
              if (Math.random() < 0.35) _say(a, _pick(sp.sounds), 2.4);
            } else {
              a.state = 'roam';
              a.stateTimer = 4.5 + Math.random() * 4.5;
              _pickNextTarget(a, sp);
            }
          }
        }
      }

      // Ejecutar movimiento del estado actual
      if(a.inFloor||sp.canFly)a._crossExit=null;
      else if((doDecisions||a._crossExit)&&typeof NPC_SPATIAL_MOBILITY!=='undefined'&&NPC_SPATIAL_MOBILITY.animalCrossingExit){
        const follows=hasPl&&['follow_player','approach_player','chase_attack'].includes(a.state);
        const exit=NPC_SPATIAL_MOBILITY.animalCrossingExit(a,follows?pl.x:a.tx??a.x,follows?pl.z:a.tz??a.z);
        if(exit){
          _moveToward(a,exit.x,exit.z,Math.max(1.8,sp.baseSpeed),dt);
          continue;
        }
      }
      if (a.state === 'chase_attack' && plOnFoot) {
        _moveToward(a, pl.x, pl.z, sp.runSpeed * 0.95, dt);
        if (_dist(a.x, a.z, pl.x, pl.z) < 1.25 && a.attackCd <= 0) {
          var atkKind = a.species === 'gallo' ? 'peck' : a.species === 'gato' ? 'scratch' : a.species === 'chivo' ? 'butt' : 'bite';
          triggerAnimalAttack(a, atkKind);
        } else if (a.stateTimer <= 0 || distPl > 7.5) {
          a.state = 'roam';
          a.stateTimer = 2.0;
          _pickNextTarget(a, sp);
        }
      } else if (a.state === 'follow_player' && hasPl) {
        var targetX = pl.x - (pl.fx >= 0 ? 1.15 : -1.15);
        var targetZ = pl.z + 0.65;
        var spd = distPl > 4.2 ? sp.runSpeed : sp.baseSpeed * 1.15;
        _moveToward(a, targetX, targetZ, spd, dt);
      } else if (a.state === 'approach_player' && hasPl) {
        if (distPl > 1.7) {
          _moveToward(a, pl.x, pl.z, sp.baseSpeed, dt);
        } else {
          a.mv = 0;
          a.fx = pl.x >= a.x ? 1 : -1;
        }
      } else if (a.state === 'nest' && sp.canFly) {
        var arrivedNest = _moveToward(a, a.tx !== undefined ? a.tx : a.homeX, a.tz !== undefined ? a.tz : a.homeZ, sp.runSpeed * 0.78, dt);
        if (arrivedNest) {
          a.mv = 0;
          if (Math.random() < dt * 0.18) _say(a, '🪺 Cuidando el nido...', 2.2);
        }
      } else if (a.state === 'fly' && sp.canFly) {
        var arrivedFly = _moveToward(a, a.tx !== undefined ? a.tx : a.homeX, a.tz !== undefined ? a.tz : a.homeZ, sp.runSpeed * 0.82, dt);
        if (arrivedFly) _pickNextTarget(a, sp);
      } else if (a.state === 'flee') {
        var arrivedFlee = _moveToward(a, a.tx ?? a.homeX, a.tz ?? a.homeZ, sp.runSpeed, dt);
        if (arrivedFlee) a.stateTimer = 0;
      } else if (a.state === 'play' || a.state === 'interact_npc') {
        var arrivedSoc = _moveToward(a, a.tx !== undefined ? a.tx : a.homeX, a.tz !== undefined ? a.tz : a.homeZ, a.state === 'play' ? sp.runSpeed * 0.72 : sp.baseSpeed, dt);
        if (arrivedSoc && a._blocked) {
          a.state = 'roam';
          a.stateTimer = 1.5;
          _pickNextTarget(a, sp);
        }
      } else if (a.state === 'roam' || a.state === 'forage' || a.state === 'shelter') {
        var arrived = _moveToward(a, a.tx !== undefined ? a.tx : a.homeX, a.tz !== undefined ? a.tz : a.homeZ, sp.baseSpeed, dt);
        if (arrived) {
          if (a._blocked) {
            _pickNextTarget(a, sp);
          } else {
            if (a.state === 'forage') a.hunger = _clamp((a.hunger || 50) + 12, 0, 100);
            a.stateTimer = Math.min(a.stateTimer, 0.7);
          }
        }
      } else {
        a.mv = 0;
      }

      // Altura de vuelo suave para aves (incluye posarse en nidos en postes y techos)
      if (sp.canFly) {
        if (a.state === 'nest') {
          var nestY = Number.isFinite(a.nestTargetY) ? a.nestTargetY : 4.2;
          var dyNest = nestY - (a.yOff || 0);
          a.yOff = (a.yOff || 0) + Math.sign(dyNest) * Math.min(Math.abs(dyNest), dt * 2.8);
        } else if (a.state === 'fly' || a.state === 'flee') {
          var targetAlt = a.breedId === 'guaraguao' ? 3.2 : 2.3;
          a.yOff = Math.min(targetAlt, (a.yOff || 0) + dt * 2.2);
        } else if ((a.yOff || 0) > 0) {
          a.yOff = Math.max(0, a.yOff - dt * 1.6);
        }
      } else {
        a.yOff = 0;
      }

      if (!a.inFloor && typeof distAt === 'function') {
        a.district = distAt(a.x, a.z) || a.district;
      }
      // Comerciantes espantan animales callejeros/fauna que entren dentro de un local
      if (!a.inFloor && (a.status === 'callejero' || a.status === 'fauna') && a.state !== 'flee') {
        var inBizBld = _buildingAt(a.x, a.z);
        if (inBizBld) {
          var clerkNpc = (typeof NP !== 'undefined' && Array.isArray(NP)) ? NP.find(function (n) {
            if (!n || n.vis === 0 || n.gone) return false;
            var nx1 = n.px !== undefined ? n.px : n.x;
            var nz1 = n.pz !== undefined ? n.pz : n.z;
            return _dist(nx1, nz1, a.x, a.z) < 6.5;
          }) : null;
          shooAnimal(a, clerkNpc || { x: inBizBld.x, z: inBizBld.z - 1 });
        }
      }
    }
  }

  function dailyTick() {
    var data = ensure();
    var day = (typeof S !== 'undefined' && S && S.d) || 1;
    var gear = data.homeGear || {};
    var alerts = [];

    data.animals.forEach(function (a) {
      if (a.status === 'mascota_jugador') {
        // Si tiene comedero en casa con raciones, come y bebe automáticamente
        var autoFed = false;
        if (gear.bowl && (a.mode === 'en_casa' || _hasPlayerHome())) {
          if (gear.bowlFood > 0 && a.hunger < 75) {
            gear.bowlFood--;
            a.hunger = _clamp(a.hunger + 40, 0, 100);
            autoFed = true;
          }
          if (gear.bowlWater > 0 && a.thirst < 75) {
            gear.bowlWater--;
            a.thirst = _clamp(a.thirst + 45, 0, 100);
          }
        }
        if (!autoFed) a.hunger = _clamp(a.hunger - 22, 0, 100);
        a.thirst = _clamp(a.thirst - 26, 0, 100);
        a.hygiene = _clamp(a.hygiene - 12, 0, 100);
        a.energy = _clamp(a.energy + (gear.bed ? 24 : 12), 0, 100);

        // Riesgo de padecimientos si hay descuido
        if (!a.ailment) {
          if (a.thirst < 20) a.ailment = 'deshidratacion';
          else if (a.hygiene < 22 && Math.random() < 0.45) a.ailment = 'pulgas';
          else if (!a.dewormed && a.hunger < 25 && Math.random() < 0.3) a.ailment = 'parasitos';
        }
        if (a.ailment && ANIMALIA_AILMENTS[a.ailment]) {
          var ail = ANIMALIA_AILMENTS[a.ailment];
          a.health = _clamp(a.health - ail.hpDrain, 10, 100);
          a.hygiene = _clamp(a.hygiene - ail.hygDrain, 0, 100);
        } else if (a.hunger >= 55 && a.thirst >= 55) {
          a.health = _clamp(a.health + (gear.bed ? 12 : 6), 0, 100);
          a.happiness = _clamp(a.happiness + 6, 0, 100);
          a.bond = _clamp(a.bond + 3, 0, 100);
        } else {
          a.happiness = _clamp(a.happiness - 10, 0, 100);
        }

        if (a.hunger < 30 || a.thirst < 30 || a.ailment) {
          alerts.push(`${a.name} necesita cuidados (${a.ailment ? ANIMALIA_AILMENTS[a.ailment].n : a.hunger < 30 ? 'hambre' : 'sed'}).`);
        }
      } else if (a.status === 'callejero') {
        // Los callejeros sobreviven buscando restos, con variación natural
        a.hunger = _clamp(a.hunger - 8 + Math.random() * 10, 22, 85);
        a.thirst = _clamp(a.thirst - 8 + Math.random() * 10, 25, 85);
        a.energy = _clamp(a.energy + 15, 40, 100);
      }
    });

    // Reponer refugio si se vació
    if (data.shelter.length < 2 && day % 3 === 0) {
      var spId = Math.random() < 0.55 ? 'perro' : 'gato';
      var sp = ANIMALIA_SPECIES[spId];
      var br = _pick(sp.breeds);
      data.shelter.push({
        id: 'sh_' + day + '_' + (_nextId++),
        species: spId,
        breedId: br.id,
        name: _pick(ANIMALIA_PET_NAMES),
        fee: spId === 'perro' ? 18 : 15,
        vaccinated: true,
        dewormed: true,
        bio: `${br.n} rescatado por vecinos de Isla Cero. Listo para un hogar responsable.`
      });
    }

    if (alerts.length && typeof msg === 'function') {
      msg('🐾 Animalia', alerts.join(' '));
    }
    data.lastDay = day;
  }

  // --- Interacción en el mundo (Menú radial / Pie) ---

  function animalOptions(a) {
    var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
    var ops = [];

    if (a.status === 'silvestre') {
      ops.push(['👀 Observar de cerca', function () {
        a.happiness = _clamp(a.happiness + 5, 0, 100);
        _say(a, _pick(sp.sounds), 2.6);
        return `${a.name} (${a.breedName}): ${a.say}`;
      }]);
      ops.push(['🍖 Dar comida / migas', function () { return feedAnimal(a).msg; }]);
      return ops;
    }

    ops.push(['❤️ Acariciar', function () { return petAnimal(a).msg; }]);
    ops.push(['🍖 Dar de comer', function () { return feedAnimal(a).msg; }]);
    ops.push(['💧 Dar agua', function () { return waterAnimal(a).msg; }]);

    if (a.status === 'mascota_jugador') {
      ops.push(['🎾 Jugar', function () { return playWithAnimal(a).msg; }]);
      if (a.hygiene < 80 || a.ailment === 'pulgas') {
        ops.push(['🧴 Bañar con champú', function () { return washAnimal(a).msg; }]);
      }
      if (a.ailment || a.health < 80) {
        ops.push(['🩺 Curar con kit vet', function () { return healAnimal(a, false).msg; }]);
      }
      if (a.mode !== 'seguir') {
        ops.push(['🐾 Ven conmigo (Seguir)', function () { return setPetMode(a, 'seguir').msg; }]);
      } else {
        ops.push(['⏸️ Esperar aquí', function () { return setPetMode(a, 'esperar').msg; }]);
      }
      if (_hasPlayerHome() && a.mode !== 'en_casa') {
        ops.push(['🏠 Enviar a casa', function () { return setPetMode(a, 'en_casa').msg; }]);
      }
      ops.push(['📱 Abrir ficha en Animalia', function () { openApp('pets'); return ''; }]);
    } else if (a.status === 'callejero') {
      if (a.ailment || a.health < 78) {
        ops.push(['🩺 Curar callejero', function () { return healAnimal(a, false).msg; }]);
      }
      if (a.hygiene < 65) {
        ops.push(['🧴 Limpiar antipulgas', function () { return washAnimal(a).msg; }]);
      }
      if (_isAdoptable(a)) {
        var ready = a.trust >= 60 || (a.ailment && a.health < 75);
        ops.push([
          ready ? `🏡 Adoptar a ${a.name}` : `🏡 Adoptar (confianza ${Math.round(a.trust)}/60)`,
          function () { return adoptStray(a).msg; }
        ]);
      }
    } else if (a.status === 'mascota_npc') {
      ops.push(['🎾 Jugar un rato', function () { return playWithAnimal(a).msg; }]);
    }
    if (a.status === 'callejero' || a.status === 'fauna') {
      ops.push(['👋 Espantar / ahuyentar', function () { return shooAnimal(a, 'player').msg; }]);
    }

    return ops;
  }

  function _toInteractable(a) {
    var sp = ANIMALIA_SPECIES[a.species] || ANIMALIA_SPECIES.perro;
    var tag = a.status === 'mascota_jugador'
      ? `❤️ Tu mascota · 🍖${Math.round(a.hunger)}% · 💧${Math.round(a.thirst)}% · 💖${Math.round(a.bond)}`
      : a.status === 'callejero'
        ? `Callejero · Confianza ${Math.round(a.trust)}/100${a.ailment ? ' · ⚠️ Herido/Enfermo' : ''}`
        : a.status === 'mascota_npc'
          ? `Mascota de ${a.owner}`
          : `Fauna local · ${a.breedName}`;
    return {
      _animalia: a,
      x: a.x,
      z: a.z,
      n: `${sp.icon} ${a.name}`,
      pieChip: tag,
      d: a.bio || `${a.name} (${a.breedName}).`,
      o: function () { return animalOptions(a); }
    };
  }

  function nearPoop() {
    if (typeof pl === 'undefined' || !pl) return null;
    if (typeof upFloor !== 'undefined' && upFloor) return null;
    var poops = getPoops();
    var best = null, bd = 2.1;
    for (var i = 0; i < poops.length; i++) {
      var p0 = poops[i];
      if (!p0) continue;
      if (typeof buildingOccludesSegment === 'function' && buildingOccludesSegment(pl.x, pl.z, p0.x, p0.z)) continue;
      var d = _dist(p0.x, p0.z, pl.x, pl.z);
      if (d < bd) { bd = d; best = p0; }
    }
    if (!best) return null;
    return {
      _poop: best,
      x: best.x,
      z: best.z,
      n: `💩 Caca de ${best.animalName || 'animal'}`,
      pieChip: best.bId ? `Dentro de ${best.bldName || best.bId}` : 'En la vía pública',
      d: best.bId ? `Suciedad animal dentro de ${best.bldName || 'un local'}. Límpiala para mantener la higiene.` : 'Caca animal en la acera. Puedes recogerla para mantener limpia la calle.',
      o: function () { return [['🧹 Limpiar y recoger caca', function () { return cleanPoop(best.id, 'player').msg; }]]; }
    };
  }

  function nearAnimal() {
    if (typeof pl === 'undefined' || !pl) return null;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var animals = ensure().animals;
    var best = null, bd = 2.4;
    for (var i = 0; i < animals.length; i++) {
      var a = animals[i];
      if ((a.inFloor || null) !== curFloorId) continue;
      if (!curFloorId && typeof buildingOccludesSegment === 'function' && buildingOccludesSegment(pl.x, pl.z, a.x, a.z)) continue;
      var d = _dist(a.x, a.z, pl.x, pl.z);
      if (d < bd) {
        bd = d;
        best = a;
      }
    }
    if (best) return _toInteractable(best);
    return nearPoop();
  }

  function pickAtScreen(cx, cy, maxDist) {
    if (typeof PJ !== 'function' || typeof pl === 'undefined' || !pl) return null;
    var curFloorId = (typeof upFloor !== 'undefined' && upFloor) ? upFloor.id : null;
    var animals = ensure().animals;
    var best = null, bestD = 50;
    for (var i = 0; i < animals.length; i++) {
      var a = animals[i];
      if ((a.inFloor || null) !== curFloorId) continue;
      if (_dist(a.x, a.z, pl.x, pl.z) > (maxDist || 6.0)) continue;
      if (!curFloorId && typeof buildingOccludesSegment === 'function' && buildingOccludesSegment(pl.x, pl.z, a.x, a.z)) continue;
      var pt = PJ(a.x, 0.55 + (a.yOff || 0), a.z);
      if (!pt) continue;
      var sd = Math.hypot(pt[0] - cx, pt[1] - cy);
      if (sd < bestD) {
        bestD = sd;
        best = a;
      }
    }
    return best ? _toInteractable(best) : null;
  }

  // --- Renderizado 2.5D procedural para cada especie ---

  function drawAnimal(a, x, y, s, options) {
    if (typeof ctx === 'undefined' || !ctx || s < 1.5) return;
    var drawShadow = !options || options.drawShadow !== false;
    var drawLabels = !options || options.drawLabels !== false;
    var now = typeof tm === 'number' ? tm : 0;
    var ol = typeof OL !== 'undefined' ? OL : '#1e293b';
    var shade = typeof sh === 'function' ? sh : function (c) { return c; };
    var sc = s * (a.size || 1);
    var sleep = a.state === 'sleep';
    var sit = a.state === 'rest' || a.state === 'shelter';
    var lift = (a.yOff || 0) * s;

    ctx.save();
    ctx.translate(x, y);

    // Sombra en el suelo
    if (drawShadow) {
      ctx.fillStyle = 'rgba(0,0,0,.26)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 0.48 * sc, 0.14 * sc, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.translate(0, -lift);
    ctx.scale(a.fx >= 0 ? 1 : -1, 1);
    ctx.strokeStyle = ol;
    ctx.lineWidth = Math.max(1, sc * 0.065);

    var st = a.mv ? Math.sin(now * 16) : 0;
    var bb = Math.abs(st) * 0.06 * sc;

    if (a.species === 'perro') {
      var wag = Math.sin(now * (a.state === 'play' || a.bond > 50 ? 20 : 11)) * 0.14 * sc;
      if (sleep) {
        // Perro acurrucado durmiendo
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.ellipse(0, -0.18 * sc, 0.44 * sc, 0.2 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.32 * sc, -0.22 * sc, 0.18 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ol;
        ctx.fillRect(0.34 * sc, -0.25 * sc, 0.08 * sc, 0.025 * sc);
      } else {
        // Cola
        ctx.strokeStyle = ol;
        ctx.lineWidth = Math.max(1.4, sc * 0.085);
        ctx.beginPath();
        ctx.moveTo(-0.4 * sc, -0.46 * sc - bb);
        ctx.quadraticCurveTo(-0.66 * sc, -0.7 * sc - bb + wag, -0.6 * sc, -0.88 * sc - bb);
        ctx.stroke();
        ctx.lineWidth = Math.max(1, sc * 0.065);
        // Patas
        var legs = [[-0.3, 1], [-0.18, -1], [0.16, -1], [0.28, 1]];
        for (var li = 0; li < legs.length; li++) {
          var lx = legs[li][0], ph = legs[li][1];
          ctx.save();
          ctx.translate(lx * sc, -0.26 * sc - bb);
          ctx.rotate(st * ph * 0.45);
          ctx.fillStyle = shade(a.c, ph < 0 ? 0.82 : 1);
          ctx.fillRect(-0.05 * sc, 0, 0.1 * sc, 0.26 * sc);
          ctx.strokeRect(-0.05 * sc, 0, 0.1 * sc, 0.26 * sc);
          ctx.restore();
        }
        // Cuerpo
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.ellipse(-0.02 * sc, -0.44 * sc - bb, 0.44 * sc, 0.2 * sc, sit ? -0.22 : 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Collar si tiene dueño
        if (a.collar) {
          ctx.fillStyle = a.collar;
          ctx.fillRect(0.22 * sc, -0.6 * sc - bb, 0.1 * sc, 0.24 * sc);
        }
        // Cabeza, hocico, ojo, oreja
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.arc(0.42 * sc, -0.62 * sc - bb, 0.21 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a.accent || '#f3e5c8';
        ctx.beginPath(); ctx.ellipse(0.58 * sc, -0.56 * sc - bb, 0.13 * sc, 0.09 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ol;
        ctx.beginPath(); ctx.arc(0.67 * sc, -0.59 * sc - bb, 0.045 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(0.47 * sc, -0.68 * sc - bb, 0.048 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ol;
        ctx.beginPath(); ctx.arc(0.49 * sc, -0.68 * sc - bb, 0.026 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = shade(a.c, 0.72);
        ctx.beginPath(); ctx.ellipse(0.3 * sc, -0.54 * sc - bb, 0.085 * sc, 0.16 * sc, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    } else if (a.species === 'gato') {
      if (sleep) {
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.ellipse(0, -0.16 * sc, 0.36 * sc, 0.17 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0.24 * sc, -0.2 * sc, 0.15 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        // Cola felina alta curvada
        ctx.strokeStyle = a.c;
        ctx.lineWidth = Math.max(1.5, sc * 0.09);
        ctx.beginPath();
        ctx.moveTo(-0.34 * sc, -0.4 * sc - bb);
        ctx.bezierCurveTo(-0.62 * sc, -0.58 * sc - bb, -0.58 * sc + Math.sin(now * 6) * 0.1 * sc, -0.96 * sc - bb, -0.36 * sc, -0.96 * sc - bb);
        ctx.stroke();
        ctx.strokeStyle = ol;
        ctx.lineWidth = Math.max(1, sc * 0.06);
        // Patas finas
        var cLegs = [[-0.24, 1], [-0.14, -1], [0.14, -1], [0.24, 1]];
        for (var ci = 0; ci < cLegs.length; ci++) {
          ctx.save();
          ctx.translate(cLegs[ci][0] * sc, -0.24 * sc - bb);
          ctx.rotate(st * cLegs[ci][1] * 0.42);
          ctx.fillStyle = a.c;
          ctx.fillRect(-0.04 * sc, 0, 0.08 * sc, 0.24 * sc);
          ctx.strokeRect(-0.04 * sc, 0, 0.08 * sc, 0.24 * sc);
          ctx.restore();
        }
        // Cuerpo + mancha/collar
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.ellipse(0, -0.38 * sc - bb, 0.36 * sc, 0.18 * sc, sit ? -0.28 : 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (a.collar) {
          ctx.fillStyle = a.collar;
          ctx.fillRect(0.18 * sc, -0.52 * sc - bb, 0.08 * sc, 0.2 * sc);
        }
        // Cabeza + orejas triangulares
        ctx.fillStyle = a.c;
        ctx.beginPath(); ctx.arc(0.35 * sc, -0.56 * sc - bb, 0.18 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.22 * sc, -0.68 * sc - bb); ctx.lineTo(0.26 * sc, -0.86 * sc - bb); ctx.lineTo(0.36 * sc, -0.71 * sc - bb); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.36 * sc, -0.71 * sc - bb); ctx.lineTo(0.45 * sc, -0.85 * sc - bb); ctx.lineTo(0.48 * sc, -0.67 * sc - bb); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Ojo verde/amarillo
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(0.42 * sc, -0.58 * sc - bb, 0.042 * sc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ol;
        ctx.beginPath(); ctx.arc(0.43 * sc, -0.58 * sc - bb, 0.02 * sc, 0, Math.PI * 2); ctx.fill();
      }
    } else if (a.species === 'ave') {
      var flap = lift > 4 ? Math.sin(now * 24) * 0.28 * sc : 0;
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.ellipse(0, -0.34 * sc - bb, 0.28 * sc, 0.16 * sc, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Ala
      ctx.fillStyle = a.accent || shade(a.c, 0.8);
      ctx.beginPath(); ctx.ellipse(-0.04 * sc, -0.36 * sc - bb - flap, 0.2 * sc, 0.1 * sc, lift > 4 ? -0.6 : 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cabeza y pico
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.arc(0.24 * sc, -0.48 * sc - bb, 0.13 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(0.35 * sc, -0.5 * sc - bb); ctx.lineTo(0.48 * sc, -0.45 * sc - bb); ctx.lineTo(0.34 * sc, -0.42 * sc - bb); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Patitas
      if (lift < 4) {
        ctx.beginPath(); ctx.moveTo(-0.04 * sc, -0.18 * sc); ctx.lineTo(-0.04 * sc, 0); ctx.moveTo(0.06 * sc, -0.18 * sc); ctx.lineTo(0.06 * sc, 0); ctx.stroke();
      }
    } else if (a.species === 'gallo') {
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.ellipse(0, -0.36 * sc - bb, 0.3 * sc, 0.18 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cola plumaje
      ctx.fillStyle = a.accent || '#dc2626';
      ctx.beginPath(); ctx.ellipse(-0.3 * sc, -0.48 * sc - bb, 0.14 * sc, 0.2 * sc, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cabeza + cresta roja + pico
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.arc(0.26 * sc, -0.54 * sc - bb, 0.13 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(0.25 * sc, -0.68 * sc - bb, 0.08 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.moveTo(0.38 * sc, -0.55 * sc - bb); ctx.lineTo(0.49 * sc, -0.51 * sc - bb); ctx.lineTo(0.37 * sc, -0.48 * sc - bb); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.05 * sc, -0.18 * sc); ctx.lineTo(-0.05 * sc, 0); ctx.moveTo(0.08 * sc, -0.18 * sc); ctx.lineTo(0.08 * sc, 0); ctx.stroke();
    } else if (a.species === 'iguana') {
      // Cola larga verde
      ctx.strokeStyle = a.c;
      ctx.lineWidth = Math.max(1.5, sc * 0.09);
      ctx.beginPath();
      ctx.moveTo(-0.34 * sc, -0.16 * sc);
      ctx.quadraticCurveTo(-0.75 * sc, -0.1 * sc + Math.sin(now * 5) * 0.08 * sc, -1.0 * sc, -0.06 * sc);
      ctx.stroke();
      ctx.strokeStyle = ol;
      ctx.lineWidth = Math.max(1, sc * 0.06);
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.ellipse(0, -0.2 * sc, 0.38 * sc, 0.13 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0.38 * sc, -0.26 * sc, 0.15 * sc, 0.1 * sc, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (a.species === 'cangrejo') {
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.ellipse(0, -0.18 * sc, 0.28 * sc, 0.16 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = a.accent || '#fb923c';
      ctx.beginPath(); ctx.arc(-0.32 * sc, -0.3 * sc, 0.09 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.32 * sc, -0.3 * sc, 0.09 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (a.species === 'chivo') {
      var gLegs = [[-0.26, 1], [-0.14, -1], [0.14, -1], [0.26, 1]];
      for (var gi = 0; gi < gLegs.length; gi++) {
        ctx.save();
        ctx.translate(gLegs[gi][0] * sc, -0.28 * sc - bb);
        ctx.rotate(st * gLegs[gi][1] * 0.42);
        ctx.fillStyle = a.c;
        ctx.fillRect(-0.045 * sc, 0, 0.09 * sc, 0.28 * sc);
        ctx.strokeRect(-0.045 * sc, 0, 0.09 * sc, 0.28 * sc);
        ctx.restore();
      }
      ctx.fillStyle = a.c;
      ctx.beginPath(); ctx.ellipse(0, -0.46 * sc - bb, 0.40 * sc, 0.21 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(0.40 * sc, -0.64 * sc - bb, 0.17 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Cuernos + barbilla
      ctx.strokeStyle = a.accent || '#57534e'; ctx.lineWidth = Math.max(1.4, sc * 0.065);
      ctx.beginPath(); ctx.moveTo(0.34 * sc, -0.78 * sc - bb); ctx.quadraticCurveTo(0.24 * sc, -0.96 * sc - bb, 0.16 * sc, -0.88 * sc - bb); ctx.stroke();
      ctx.fillStyle = a.accent || '#57534e';
      ctx.beginPath(); ctx.moveTo(0.48 * sc, -0.50 * sc - bb); ctx.lineTo(0.55 * sc, -0.40 * sc - bb); ctx.lineTo(0.43 * sc, -0.45 * sc - bb); ctx.closePath(); ctx.fill();
    }

    ctx.restore();

    // Etiqueta / burbuja de estado o sonido
    var showSay = drawLabels && a.say && (a.sayUntil || 0) > now && s > 7;
    var urgent = drawLabels && a.status === 'mascota_jugador' && (a.ailment ? '🩺' : a.hunger < 28 ? '🍖' : a.thirst < 28 ? '💧' : '');
    if (showSay || (urgent && s > 7)) {
      var label = showSay ? a.say : `${a.name} ${urgent}`;
      ctx.save();
      ctx.font = `700 ${Math.max(8, s * 0.36)}px system-ui`;
      var tw = ctx.measureText(label).width + 10;
      var by = y - lift - 1.25 * sc;
      ctx.textAlign = 'center';
      ctx.fillStyle = a.status === 'mascota_jugador' ? '#fef3c7' : '#ffffff';
      ctx.strokeStyle = ol;
      ctx.lineWidth = 1.4;
      ctx.fillRect(x - tw / 2, by - s * 0.44, tw, s * 0.52);
      ctx.strokeRect(x - tw / 2, by - s * 0.44, tw, s * 0.52);
      ctx.fillStyle = ol;
      ctx.fillText(label, x, by - s * 0.06);
      ctx.restore();
    } else if (drawLabels && a.status === 'mascota_jugador' && s > 10) {
      ctx.save();
      ctx.font = `700 ${Math.max(8, s * 0.34)}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = ol;
      ctx.lineWidth = 2.4;
      ctx.strokeText(`🐾 ${a.name}`, x, y - lift - 1.12 * sc);
      ctx.fillText(`🐾 ${a.name}`, x, y - lift - 1.12 * sc);
      ctx.restore();
    }
  }

  function drawStreetPoop(p0, x, y, s) {
    if (typeof ctx === 'undefined' || !ctx || s < 1.5) return;
    var now = typeof tm === 'number' ? tm : 0;
    var ol = typeof OL !== 'undefined' ? OL : '#2b1d14';
    ctx.save();
    ctx.translate(x, y);
    if(p0.steppedPlayer||p0.steppedNpcs?.length)ctx.scale(1.65,.26);
    // Sombra en el pavimento para alto contraste
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 0.02 * s, 0.36 * s, 0.14 * s, 0, 0, Math.PI * 2); ctx.fill();
    // Espiral 3D marrón bien visible con brillo
    ctx.strokeStyle = ol;
    ctx.lineWidth = Math.max(1.2, s * 0.055);
    ctx.fillStyle = '#7c4a1e';
    ctx.beginPath(); ctx.ellipse(0, -0.06 * s, 0.30 * s, 0.13 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8b5422';
    ctx.beginPath(); ctx.ellipse(0, -0.17 * s, 0.22 * s, 0.11 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#a16207';
    ctx.beginPath(); ctx.ellipse(0, -0.27 * s, 0.12 * s, 0.08 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Onditas verdes de mal olor
    ctx.strokeStyle = 'rgba(132,204,22,0.75)';
    ctx.lineWidth = Math.max(1, s * 0.03);
    for (var wi = -1; wi <= 1; wi += 2) {
      var wx = wi * 0.11 * s, wy = -0.34 * s - ((now * 1.4 + (wi > 0 ? 0.5 : 0)) % 1) * 0.24 * s;
      ctx.beginPath(); ctx.moveTo(wx, wy + 0.12 * s); ctx.quadraticCurveTo(wx + wi * 0.06 * s, wy + 0.05 * s, wx, wy); ctx.stroke();
    }
    // Mosquitas zumbando
    ctx.fillStyle = '#111827';
    for (var fi = 0; fi < 3; fi++) {
      var fa = now * 7.5 + fi * 2.1;
      ctx.beginPath(); ctx.arc(Math.cos(fa) * 0.28 * s, -0.36 * s + Math.sin(fa * 1.5) * 0.09 * s, Math.max(1.2, s * 0.032), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawWorldExtras(L, P, visFn, blockedFn) {
    var data = ensure();
    var poops = data.poops || [];
    for (var pi = 0; pi < poops.length; pi++) {
      var pp0 = poops[pi];
      if (visFn && !visFn(pp0.x, pp0.z)) continue;
      if (blockedFn && blockedFn(pp0.x, pp0.z)) continue;
      (function (poop) {
        L.push([poop.z, function () {
          var g = P(poop.x, poop.z);
          if (!g || g[2] < 2) return;
          drawStreetPoop(poop, g[0], g[1], g[2]);
        }]);
      })(pp0);
    }
    var animals = data.animals;
    for (var i = 0; i < animals.length; i++) {
      var a = animals[i];
      if (a.inFloor) continue;
      if (visFn && !visFn(a.x, a.z)) continue;
      if (blockedFn && blockedFn(a.x, a.z)) continue;
      (function (an) {
        L.push([an.z + 0.05, function () {
          var g = P(an.x, an.z);
          if (!g || g[2] < 2) return;
          var sc = typeof inS === 'function' ? g[2] * inS(an.x, an.z) : g[2];
          drawAnimal(an, g[0], g[1], sc);
        }]);
      })(a);
    }
  }

  function drawFloorExtras(L, P, floorId) {
    if (!floorId) return;
    var data = ensure();
    var animals = data.animals;
    for (var i = 0; i < animals.length; i++) {
      var a = animals[i];
      if (a.inFloor !== floorId) continue;
      (function (an) {
        L.push([an.z + 0.05, function () {
          var g = P(an.x, an.z);
          if (!g || g[2] < 2) return;
          drawAnimal(an, g[0], g[1], g[2] * 0.85);
        }]);
      })(a);
    }
  }

  // --- App de Teléfono: 🐾 Animalia ---

  function badgeCount() {
    var pets = getPlayerPets();
    var urgent = pets.filter(function (p0) { return p0.ailment || p0.hunger < 30 || p0.thirst < 30; }).length;
    return urgent ? String(urgent) : '';
  }

  function openApp(tab) {
    var activeTab = tab || 'pets';
    var data = ensure();
    var _esc = typeof esc === 'function' ? esc : function (s) { return String(s || ''); };
    var pets = getPlayerPets();
    var strays = getStrays();
    var gear = data.homeGear || {};

    var tabsHtml = '<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">'
      + [['pets', `🐾 Mis Mascotas (${pets.length})`], ['adopt', `🏡 Adopción (${data.shelter.length})`], ['shop', '🛒 Tienda y Vet']].map(function (t) {
        var on = t[0] === activeTab;
        return `<button type="button" onclick="ANIMALIA.openApp('${t[0]}')" style="flex:1;padding:7px 8px;border-radius:10px;border:1px solid ${on ? '#d97706' : '#334155'};background:${on ? '#d97706' : '#1e293b'};color:#fff;font-weight:700;font-size:12px;cursor:pointer">${t[1]}</button>`;
      }).join('') + '</div>';

    var html = `<div style="font-size:13px;line-height:1.45">${tabsHtml}`;
    var opts = [];

    if (activeTab === 'pets') {
      html += `<div style="background:rgba(15,23,42,.55);border:1px solid #334155;border-radius:10px;padding:8px 10px;margin-bottom:10px">`
        + `<strong>Equipamiento en vivienda:</strong> ${gear.bed ? '🛏️ Cama instalada' : 'Sin cama'} · ${gear.bowl ? `🥣 Comedero (🍖${gear.bowlFood || 0} · 💧${gear.bowlWater || 0})` : 'Sin comedero'}`
        + `<br><small style="color:#94a3b8">Protección hogar: +${Math.round(homeGuardBonus() * 100)}% · Control plagas: ${homePestBonus() ? 'Activo 🐱' : 'No'}</small></div>`;

      if (!pets.length) {
        html += `<div style="padding:12px;text-align:center;color:#cbd5e1">Aún no tienes mascotas adoptadas.<br>Acércate a un perro o gato callejero en la ciudad para ganarte su confianza, o visita la pestaña <strong>🏡 Adopción</strong>.</div>`;
        opts.push(['🏡 Ver Refugio y Callejeros', function () { openApp('adopt'); return ''; }]);
      } else {
        pets.forEach(function (pet) {
          var sp = ANIMALIA_SPECIES[pet.species] || ANIMALIA_SPECIES.perro;
          var ailTxt = pet.ailment && ANIMALIA_AILMENTS[pet.ailment] ? ` · <span style="color:#f87171">⚠️ ${ANIMALIA_AILMENTS[pet.ailment].n}</span>` : '';
          html += `<div style="background:rgba(30,41,59,.75);border:1px solid #475569;border-radius:12px;padding:10px;margin-bottom:8px">`
            + `<div style="display:flex;justify-content:space-between;align-items:center"><strong>${sp.icon} ${_esc(pet.name)}</strong><span style="font-size:11px;color:#fbbf24">${_esc(pet.breedName)} · ${pet.mode === 'en_casa' ? '🏠 En casa' : pet.mode === 'seguir' ? '🐾 Siguiéndote' : '⏸️ Esperando'}</span></div>`
            + `<div style="font-size:12px;color:#e2e8f0;margin-top:4px">🍖 Hambre ${Math.round(pet.hunger)}% · 💧 Sed ${Math.round(pet.thirst)}% · 🧼 Higiene ${Math.round(pet.hygiene)}%<br>❤️ Salud ${Math.round(pet.health)}% · 😊 Ánimo ${Math.round(pet.happiness)}% · 💖 Vínculo ${Math.round(pet.bond)}/100${ailTxt}</div>`
            + `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:7px">`
            + `<button type="button" onclick="toast(ANIMALIA.feedAnimal('${pet.id}').msg);ANIMALIA.openApp('pets')" style="padding:4px 7px;border-radius:7px;border:0;background:#059669;color:#fff;font-size:11px;cursor:pointer">🍖 Comer</button>`
            + `<button type="button" onclick="toast(ANIMALIA.waterAnimal('${pet.id}').msg);ANIMALIA.openApp('pets')" style="padding:4px 7px;border-radius:7px;border:0;background:#0284c7;color:#fff;font-size:11px;cursor:pointer">💧 Agua</button>`
            + `<button type="button" onclick="toast(ANIMALIA.washAnimal('${pet.id}').msg);ANIMALIA.openApp('pets')" style="padding:4px 7px;border-radius:7px;border:0;background:#7c3aed;color:#fff;font-size:11px;cursor:pointer">🧴 Bañar</button>`
            + `<button type="button" onclick="toast(ANIMALIA.healAnimal('${pet.id}',true).msg);ANIMALIA.openApp('pets')" style="padding:4px 7px;border-radius:7px;border:0;background:#dc2626;color:#fff;font-size:11px;cursor:pointer">🩺 Vet</button>`
            + `<button type="button" onclick="toast(ANIMALIA.setPetMode('${pet.id}','${pet.mode === 'seguir' ? 'en_casa' : 'seguir'}').msg);ANIMALIA.openApp('pets')" style="padding:4px 7px;border-radius:7px;border:0;background:#d97706;color:#fff;font-size:11px;cursor:pointer">${pet.mode === 'seguir' ? '🏠 A casa' : '🐾 Seguir'}</button>`
            + `</div></div>`;
        });
        opts.push(['📣 Silbar a mis mascotas', function () { return whistlePets().msg; }]);
        if (gear.bowl) {
          opts.push(['🥣 Rellenar comedero de casa', function () { return refillHomeBowl().msg; }]);
        }
      }
    } else if (activeTab === 'adopt') {
      html += `<div style="margin-bottom:8px"><strong>🏡 Refugio Comunitario «Patitas de Isla Cero»</strong><br><small style="color:#94a3b8">Todos los animales del refugio están vacunados y desparasitados.</small></div>`;
      if (!data.shelter.length) {
        html += `<div style="color:#94a3b8;margin-bottom:10px">No hay animales en el refugio hoy. Revisa de nuevo en unos días o rescata callejeros en la ciudad.</div>`;
      } else {
        data.shelter.forEach(function (shItem) {
          var sp = ANIMALIA_SPECIES[shItem.species] || ANIMALIA_SPECIES.perro;
          var br = (sp.breeds || []).find(function (b) { return b.id === shItem.breedId; }) || sp.breeds[0];
          var disc = (typeof S !== 'undefined' && S.hon && S.hon.g >= 20) ? 0.5 : 1;
          var fee = Math.round((shItem.fee || 15) * disc);
          html += `<div style="background:rgba(30,41,59,.75);border:1px solid #475569;border-radius:10px;padding:9px;margin-bottom:7px">`
            + `<strong>${sp.icon} ${_esc(shItem.name)}</strong> <span style="color:#fbbf24">(${_esc(br.n)})</span><br>`
            + `<small style="color:#cbd5e1">${_esc(shItem.bio)}</small><br>`
            + `<button type="button" onclick="toast(ANIMALIA.adoptFromShelter('${shItem.id}').msg);ANIMALIA.openApp('pets')" style="margin-top:6px;padding:5px 10px;border-radius:8px;border:0;background:#059669;color:#fff;font-weight:700;font-size:12px;cursor:pointer">🏡 Adoptar ($${fee} vacunas/collar)</button>`
            + `</div>`;
        });
      }
      html += `<div style="margin-top:10px"><strong>🐾 Callejeros avistados en la isla (${strays.length})</strong></div>`;
      strays.slice(0, 6).forEach(function (st) {
        var sp = ANIMALIA_SPECIES[st.species] || ANIMALIA_SPECIES.perro;
        html += `<div style="padding:5px 0;border-bottom:1px solid rgba(148,163,184,.2);font-size:12px">${sp.icon} <strong>${_esc(st.name)}</strong> · ${_esc(_districtLabel(st.district))} · Confianza ${Math.round(st.trust)}/100${st.ailment ? ' · ⚠️ Necesita curación' : ''}</div>`;
      });
    } else if (activeTab === 'shop') {
      html += `<div style="margin-bottom:8px"><strong>🛒 Tienda Animalia & Suministros</strong> · Efectivo: <strong>$${Math.round((typeof S !== 'undefined' && S.m) || 0)}</strong></div>`;
      ANIMALIA_SUPPLY_CATALOG.forEach(function (it) {
        var pr = typeof p === 'function' ? p(it.price) : it.price;
        html += `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid rgba(148,163,184,.2)">`
          + `<div><strong>${it.icon} ${_esc(it.n)}</strong><br><small style="color:#cbd5e1">${_esc(it.desc)}</small></div>`
          + `<button type="button" onclick="toast(ANIMALIA.buySupply('${it.id}').msg);ANIMALIA.openApp('shop')" style="white-space:nowrap;padding:6px 9px;border-radius:8px;border:0;background:#0284c7;color:#fff;font-weight:700;font-size:12px;cursor:pointer">$${pr}</button>`
          + `</div>`;
      });
    }

    html += '</div>';
    opts.push(['← Pantalla de Inicio', function () { if (typeof menu === 'function') menu('home'); return ''; }]);

    if (typeof show === 'function') {
      show({ n: '🐾 Animalia · Mascotas y Fauna', phone: 1, o: function () { return opts; } }, 'Red comunitaria de mascotas, adopción y cuidado animal de Isla Cero.', html);
    }
    return html;
  }

  return {
    SPECIES: ANIMALIA_SPECIES,
    COLLARS: ANIMALIA_COLLARS,
    AILMENTS: ANIMALIA_AILMENTS,
    SUPPLY_CATALOG: ANIMALIA_SUPPLY_CATALOG,
    ensure: ensure,
    init: init,
    getAnimals: getAnimals,
    getPlayerPets: getPlayerPets,
    getStrays: getStrays,
    getById: getById,
    petAnimal: petAnimal,
    feedAnimal: feedAnimal,
    waterAnimal: waterAnimal,
    playWithAnimal: playWithAnimal,
    washAnimal: washAnimal,
    healAnimal: healAnimal,
    adoptStray: adoptStray,
    adoptFromShelter: adoptFromShelter,
    setPetMode: setPetMode,
    renamePet: renamePet,
    setCollar: setCollar,
    rehomePet: rehomePet,
    buySupply: buySupply,
    refillHomeBowl: refillHomeBowl,
    whistlePets: whistlePets,
    homeGuardBonus: homeGuardBonus,
    homePestBonus: homePestBonus,
    onLoudNoise: onLoudNoise,
    getPoops: getPoops,
    getNests: getNests,
    spawnStreetPoop: spawnStreetPoop,
    cleanPoop: cleanPoop,
    sweepStreetPoopsNear: sweepStreetPoopsNear,
    shooAnimal: shooAnimal,
    dispatchAnimalControl: dispatchAnimalControl,
    nearPoop: nearPoop,
    triggerAnimalAttack: triggerAnimalAttack,
    triggerBirdPoop: triggerBirdPoop,
    tick: tick,
    dailyTick: dailyTick,
    animalOptions: animalOptions,
    nearAnimal: nearAnimal,
    pickAtScreen: pickAtScreen,
    drawAnimal: drawAnimal,
    drawWorldExtras: drawWorldExtras,
    drawFloorExtras: drawFloorExtras,
    badgeCount: badgeCount,
    openApp: openApp
  };
})();
