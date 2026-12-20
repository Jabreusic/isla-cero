// ISLA CERO — 34: Vida Caribeña, Equipamiento Comercial, Basura/Zafacones, Betas, Dominó y Conchos/Sindicatos (v4.2)
const CARIB = (() => {
  const UNIONS = {
    ruta_sur: { id:'ruta_sur', n:'Sindicato Ruta Sur', col:'#ef4444', route:'Barrio Sur ↔ Ciudad ↔ Ensanche Sur', fare:10, fee:12, shouts:['¡Barrio Sur — Ciudad! ¡Sube!','¡Concho Ruta Sur, queda uno!','¡Baja pa Barrio Sur!'] },
    fenatracero: { id:'fenatracero', n:'FENATRACERO', col:'#facc15', route:'Ciudad ↔ Costa Dorada ↔ Norte', fare:15, fee:15, shouts:['¡Ciudad — Costa Dorada! ¡Sube, sube!','¡Guagua directa a la Playa!','¡Avanza atrás que caben dos!'] },
    puerto_union: { id:'puerto_union', n:'Unión Choferes del Puerto', col:'#38bdf8', route:'Puerto ↔ Industrial ↔ Ciudad', fare:12, fee:14, shouts:['¡Puerto — Zona Industrial! ¡Rápido!','¡Concho al Muelle!','¡Sube que nos vamos pal Puerto!'] }
  };

  const BETTA_BREEDS = [
    { id:'plakat', n:'Plakat Criollo', price:25, col:'#ef4444', str:14, agg:16, sta:15 },
    { id:'corona', n:'Cola Corona', price:45, col:'#38bdf8', str:18, agg:20, sta:18 },
    { id:'halfmoon', n:'Halfmoon Azul', price:70, col:'#6366f1', str:22, agg:22, sta:24 },
    { id:'dragon', n:'Dragón Rojo', price:110, col:'#f59e0b', str:28, agg:29, sta:26 }
  ];

  const EXTRA_FLOORS = {
    banco_boveda: {
      id:'banco_boveda', n:'🏦 Bóveda · Banco de Cero', w:14, d:9, h:3.5, wc:'#cbd5e1', sp:[0,2.2], win:'#94a3b8',
      zones:[{x:-7,z:-4.5,w:7,d:9,c:'#475569',lb:'Bóveda Blindada'},{x:0,z:-4.5,w:7,d:9,c:'#94a3b8',lb:'Oficina Gerencia'}],
      walls:[[0,-4.5,.25,1.2,3,'#334155']],
      st:[
        {k:'vault',n:'🏦 Bóveda Central',x:-4.2,z:-3.65,w:2.2,d:1.4,h:2.1,c:'#334155',sol:1,pieChip:'🔒 Seguridad Máxima',o:()=>CARIB.vaultOpts('banco_boveda','Bóveda Central del Banco',220)},
        {k:'desk',n:'Escritorio de Gerencia',x:4.2,z:-3.8,w:2.2,d:1.0,h:.9,c:'#1e293b',sol:1,o:()=>[['📋 Consultar estado de cuenta',()=>{return `Saldo bancario: $${S.bank||0} · Efectivo: $${S.m}.`}]]},
        {k:'door',down:1,n:'Salir al Banco',x:0,z:4.15,w:1.5,d:.5,h:2.1,c:'#475569',sol:0,o:()=>[['🚪 Volver al Banco',()=>{exitFloor();return ''}]]}
      ], npcs:[]
    },
    pawn_trastienda: {
      id:'pawn_trastienda', n:'📦 Trastienda · Empeño El Gato', w:12, d:8, h:3.2, wc:'#e2e8f0', sp:[0,2.0], win:'#94a3b8',
      zones:[{x:-6,z:-4,w:12,d:8,c:'#64748b',lb:'Bodega y Caja Fuerte'}], walls:[],
      st:[
        {k:'vault',n:'🔐 Caja Fuerte El Gato',x:-4.4,z:-3.25,w:1.6,d:1.2,h:1.6,c:'#1e293b',sol:1,pieChip:'🔐 Objetos de valor',o:()=>CARIB.vaultOpts('pawn_trastienda','Caja Fuerte de El Gato',120)},
        {k:'vitrina',n:'🪟 Vitrina de Empeños Raros',x:3.8,z:-3.4,w:2.2,d:.9,h:1.3,c:'#a855f7',sol:1,o:()=>[['💎 Ver piezas empeñadas',()=>'Relojes antiguos, cadenas doradas y herramientas usadas a buen precio.']]},
        {k:'door',down:1,n:'Salir a Empeño El Gato',x:0,z:3.65,w:1.5,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['🚪 Volver al local',()=>{exitFloor();return ''}]]}
      ], npcs:[]
    },
    casino_oficina: {
      id:'casino_oficina', n:'🎰 Oficina VIP · Casino Sol Dorado', w:14, d:9, h:3.4, wc:'#312e81', sp:[0,2.2], win:'#818cf8',
      zones:[{x:-7,z:-4.5,w:14,d:9,c:'#1e1b4b',lb:'Contabilidad y Caja Fuerte VIP'}], walls:[],
      st:[
        {k:'vault',n:'🔐 Caja Fuerte Sol Dorado',x:-4.8,z:-3.7,w:2.0,d:1.3,h:1.9,c:'#0f172a',sol:1,pieChip:'💰 Recaudación VIP',o:()=>CARIB.vaultOpts('casino_oficina','Caja Fuerte del Casino',260)},
        {k:'desk',n:'Consola CCTV del Casino',x:4.4,z:-3.85,w:2.2,d:1.0,h:.95,c:'#334155',sol:1,o:()=>[['💻 Desactivar cámaras 3m (USB)',()=>{if(!S.inv.includes('usb'))return 'Necesitas un USB Cero-OS.';S.camOff=tm+180;return '💻 Cámaras del Casino cegadas por 3 minutos.'}]]},
        {k:'door',down:1,n:'Salir al Casino',x:0,z:4.15,w:1.5,d:.5,h:2.1,c:'#be185d',sol:0,o:()=>[['🚪 Volver al salón VIP',()=>{exitFloor();return ''}]]}
      ], npcs:[]
    },
    colmado_almacen: {
      id:'colmado_almacen', n:'🧊 Almacén · Colmado El Nuevo', w:12, d:8, h:3.2, wc:'#fef3c7', sp:[0,2.0], win:'#fde68a',
      zones:[{x:-6,z:-4,w:12,d:8,c:'#d6a77a',lb:'Almacén y Cuarto Frío'}], walls:[],
      st:[
        {k:'fridge',n:'🧊 Cuarto Frío Comercial',x:-4.2,z:-3.3,w:1.8,d:1.1,h:2.0,c:'#38bdf8',sol:1,o:()=>[['🌡️ Revisar temperatura frío',()=>{const p=typeof hasPower==='function'?hasPower('nuevo','barrio'):!BLK;return p?'🧊 Cuarto frío operando a 3°C. Mercancía segura.':'⚠️ Sin electricidad: el cuarto frío se está calentando.'}]]},
        {k:'vault',n:'🔐 Caja Chica del Colmado',x:4.4,z:-3.35,w:1.3,d:1.0,h:1.3,c:'#475569',sol:1,pieChip:'💵 Caja Chica',o:()=>CARIB.vaultOpts('colmado_almacen','Caja Chica de El Nuevo',75)},
        {k:'door',down:1,n:'Salir al Colmado',x:0,z:3.65,w:1.5,d:.5,h:2.1,c:'#7f5539',sol:0,o:()=>[['🚪 Volver al mostrador',()=>{exitFloor();return ''}]]}
      ], npcs:[]
    },
    cafe_cocina: {
      id:'cafe_cocina', n:'☕ Cocina · Café Cristal', w:12, d:8, h:3.3, wc:'#f8fafc', sp:[0,2.0], win:'#bae6fd',
      zones:[{x:-6,z:-4,w:12,d:8,c:'#e2e8f0',lb:'Cocina y Tostador'}], walls:[],
      st:[
        {k:'stove',n:'☕ Tostador y Cocina Café Cristal',x:-4.2,z:-3.35,w:1.8,d:1.0,h:1.0,c:'#334155',sol:1,o:()=>[['☕ Preparar café artesanal (+$18 turno rápido)',()=>{if(S.e<12)return 'Estás cansado.';S.e=Math.max(0,S.e-10);S.m+=18;adv(25,'work');return 'Preparas espresso y panini en cocina (+$18).'}]]},
        {k:'fridge',n:'🧊 Nevera de Postres',x:4.3,z:-3.35,w:1.4,d:1.0,h:1.9,c:'#e0f2fe',sol:1,o:()=>[['🧁 Revisar frescura',()=>'Postres y leche fría conservados a 4°C.']]},
        {k:'door',down:1,n:'Salir a Café Cristal',x:0,z:3.65,w:1.5,d:.5,h:2.1,c:'#0284c7',sol:0,o:()=>[['🚪 Volver al salón',()=>{exitFloor();return ''}]]}
      ], npcs:[]
    }
  };

  let ridingTransit = null;
  let dominoState = null;
  let booted = false;

  function ensure() {
    if (!S.carib || typeof S.carib !== 'object') {
      S.carib = {
        trash: {
          bins: [
            { id:'bin_bs_1', x:-7.5, z:-10.2, dist:'barrio', n:'Zafacón Colmado Rosa', fill:52 },
            { id:'bin_bs_2', x:6.8, z:10.5, dist:'barrio', n:'Zafacón Esquina Sur', fill:68 },
            { id:'bin_bs_3', x:-18.5, z:6.2, dist:'barrio', n:'Zafacón Callejón Oeste', fill:82 },
            { id:'bin_bs_4', x:19.5, z:-18.2, dist:'barrio', n:'Zafacón Taller Chino', fill:44 },
            { id:'bin_cd_1', x:-6.2, z:-64.5, dist:'ciudad', n:'Zafacón Café Cristal', fill:28 },
            { id:'bin_cd_2', x:6.4, z:-82.0, dist:'ciudad', n:'Zafacón Torre Consorcio', fill:22 },
            { id:'bin_pt_1', x:69.5, z:-8.5, dist:'puerto', n:'Zafacón Almacén Puerto', fill:60 },
            { id:'bin_pt_2', x:82.5, z:12.0, dist:'puerto', n:'Zafacón Cantina Muelle', fill:74 },
            { id:'bin_pl_1', x:69.5, z:-68.0, dist:'playa', n:'Zafacón Costa Dorada', fill:30 },
            { id:'bin_pl_2', x:86.5, z:-84.0, dist:'playa', n:'Zafacón Malecón Playa', fill:36 },
            { id:'bin_lo_1', x:-81.5, z:-12.0, dist:'lomas_oeste', n:'Zafacón Lomas Oeste', fill:58 },
            { id:'bin_es_1', x:6.5, z:76.0, dist:'ensanche_sur', n:'Zafacón Ensanche Sur', fill:76 }
          ],
          delayUntilDay: 1,
          collectedTotal: 0,
          complaints: 0
        },
        bettas: {
          roster: [],
          wins: 0,
          losses: 0,
          tankClean: 90,
          lastBreedDay: 0
        },
        domino: { played: 0, wins: 0 },
        union: { member: '', shifts: 0, feePaidDay: 0, strike: 0 },
        suppliers: { lastDay: 0, deliveriesToday: 0, playerShifts: 0, restocked: {} },
        vaultsRobbed: {},
        registersRobbed: {}
      };
    }
    if (!S.carib.suppliers) S.carib.suppliers = { lastDay: 0, deliveriesToday: 0, playerShifts: 0, restocked: {} };
    return S.carib;
  }

  // 0. Limpiar objetos decorativos (tendederos, postes de luz, palmas) que caigan dentro de edificios
  function sanitizeWorldProps() {
    if (typeof B === 'undefined') return { removedProps: 0, removedPoles: 0, removedPalms: 0 };
    const insideAnyBld = (x, z, pad = 0.65) => B.some(b => {
      const x0 = b.x - b.w / 2 - pad, x1 = b.x + b.w / 2 + pad;
      const z0 = b.z - b.d / 2 - pad, z1 = b.z + b.d / 2 + pad;
      if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return true;
      if (b.int && Math.abs(x - b.x) < (b.int.dw || 1.9) * .65 && z >= b.z + b.d / 2 - .2 && z <= b.z + b.d / 2 + 1.45) return true;
      return false;
    });
    const onParking = (x, z) => typeof PK !== 'undefined' && PK.some(pk => Math.hypot(x - pk.x, z - pk.z) < 2.25);
    let removedProps = 0, removedPoles = 0, removedPalms = 0;
    if (typeof PR !== 'undefined' && Array.isArray(PR)) {
      for (let i = PR.length - 1; i >= 0; i--) {
        if (insideAnyBld(PR[i].x, PR[i].z, PR[i].t === 11 ? 1.15 : 0.65) || onParking(PR[i].x, PR[i].z)) { PR.splice(i, 1); removedProps++; }
      }
    }
    if (typeof PO !== 'undefined' && Array.isArray(PO)) {
      for (let i = PO.length - 1; i >= 0; i--) {
        if (insideAnyBld(PO[i][0], PO[i][1], 0.55) || onParking(PO[i][0], PO[i][1])) { PO.splice(i, 1); removedPoles++; }
      }
    }
    if (typeof PALM !== 'undefined' && Array.isArray(PALM)) {
      for (let i = PALM.length - 1; i >= 0; i--) {
        if (insideAnyBld(PALM[i][0], PALM[i][1], 0.6) || onParking(PALM[i][0], PALM[i][1])) { PALM.splice(i, 1); removedPalms++; }
      }
    }
    return { removedProps, removedPoles, removedPalms };
  }

  // Poblar distritos que quedaban con poca vida (+20 NPCs con rutinas por distrito)
  function populateDistricts() {
    if (typeof AM === 'undefined' || AM.some(a => a._caribPop)) return;
    const extras = [
      // Lomas Oeste
      { n:'Vecina Marisol', x:-72, z:-12, pts:[[-72,-12],[-82,-16],[-74,-4]], c:'#ec4899', say:'En Lomas Oeste todo es cuesta arriba.' },
      { n:'Mecánico Brayan', x:-96, z:12, pts:[[-96,12],[-84,14],[-92,4]], c:'#2563eb', say:'¿Algún motor fallando por aquí?' },
      { n:'Vendedor de Frutas', x:-78, z:22, pts:[[-78,22],[-70,18]], c:'#16a34a', say:'¡Aguacate y mangos frescos!' },
      // Valle Verde
      { n:'Agricultor Don José', x:-108, z:-56, pts:[[-108,-56],[-96,-64],[-112,-46]], c:'#15803d', say:'La cosecha de plátanos viene buena.' },
      { n:'Ganadera Lucía', x:-98, z:-82, pts:[[-98,-82],[-110,-76]], c:'#ca8a04', say:'Sin agua de pozo se seca el conuco.' },
      { n:'Joven Rural', x:-82, z:-62, pts:[[-82,-62],[-92,-52]], c:'#0284c7', say:'Aire limpio en Valle Verde.' },
      // Parque Logístico Norte
      { n:'Despachador Norte', x:-12, z:-138, pts:[[-12,-138],[10,-142]], c:'#f97316', say:'Revisando contenedores del Norte.' },
      { n:'Camionero Héctor', x:16, z:-156, pts:[[16,-156],[-8,-156]], c:'#475569', say:'Cargando mercancía pa la ciudad.' },
      { n:'Guardia Logístico', x:-24, z:-162, pts:[[-24,-162],[-10,-164]], c:'#1e3a8a', say:'Zona logística vigilada.' },
      // Bahía Esmeralda
      { n:'Coquero Bahía', x:72, z:-144, pts:[[72,-144],[84,-138]], c:'#10b981', say:'¡Agua de coco bien fría!' },
      { n:'Turista Elena', x:84, z:-158, pts:[[84,-158],[76,-168]], c:'#f43f5e', say:'¡Qué hermosa Bahía Esmeralda!' },
      { n:'Pescador Raúl', x:90, z:-134, pts:[[90,-134],[82,-126]], c:'#0ea5e9', say:'Salió buen pargo esta mañana.' },
      // Ensanche Sur
      { n:'Albañil Junior', x:-14, z:72, pts:[[-14,72],[10,74]], c:'#eab308', say:'Levantando bloques en Ensanche Sur.' },
      { n:'Doña Carmen Sur', x:14, z:88, pts:[[14,88],[-6,88]], c:'#a855f7', say:'Esperando que pase el camión de basura.' },
      { n:'Estudiante Luis', x:-8, z:96, pts:[[-8,96],[12,92]], c:'#3b82f6', say:'Voy a coger el concho pal centro.' },
      // Complejo Industrial Sur
      { n:'Ingeniero Industrial', x:68, z:72, pts:[[68,72],[84,78]], c:'#0f172a', say:'Supervisando la planta del sur.' },
      { n:'Operario Fábrica', x:82, z:88, pts:[[82,88],[66,84]], c:'#64748b', say:'Turno pesado en el Complejo Sur.' },
      // Refuerzo Distrito Central / Puerto / Playa
      { n:'Ejecutiva Paola', x:-16, z:-72, pts:[[-16,-72],[14,-74]], c:'#0f172a', say:'Día movido en Distrito Central.' },
      { n:'Estibador Félix', x:84, z:-4, pts:[[84,-4],[68,8]], c:'#b45309', say:'Descargando furgones en el muelle.' },
      { n:'Salvavidas Playa', x:92, z:-74, pts:[[92,-74],[88,-92]], c:'#ef4444', say:'Todo tranquilo en Costa Dorada.' }
    ];
    extras.forEach((e, i) => {
      AM.push({
        _caribPop: 1, t: 'stand', n: e.n, x: e.x, z: e.z, hx: e.x, hz: e.z,
        pts: e.pts, sp: 1.45, int: 40 + (i % 4) * 15, c: e.c, fx: 1, say: e.say, vis: 1, k: 420 + i,
        L: { h: 80, e: 80, hp: 100, m: 45, d: 0, inc: .03, nx: 0, errCd: 40, gl: null }
      });
    });
  }

  // 1. Garantizar cajas de fusibles (UBOX) en TODOS los edificios transitables + casas
  function ensureAllUBoxes() {
    if (typeof B === 'undefined' || typeof UBOX === 'undefined') return;
    B.forEach(b => {
      if (!b.int || !b.int.id) return;
      const id = b.int.id;
      if (typeof BIZ_UTIL !== 'undefined' && !BIZ_UTIL[id]) {
        BIZ_UTIL[id] = { luz: 'legal', agua: 'legal', net: 'legal', gen: b.sty === 'ciudad' || b.sty === 'playa' ? 1 : 0 };
      }
      if (typeof WSD === 'undefined' || !WSD.GRID || !WSD.GRID.ensureUtilityBox) {
        console.warn(`[WSD] No se pudo validar el contador de ${b.n || id}: gestor espacial no disponible.`);
        return;
      }
      const entity = Object.values(WSD.entities).find(item => item.ref === b);
      if (!entity) {
        console.warn(`[WSD] No se pudo validar el contador de ${b.n || id}: edificio sin registro espacial.`);
        return;
      }
      const result = WSD.GRID.ensureUtilityBox(entity);
      if (!result.ok && result.code !== 'utility_space_unavailable') {
        console.warn(`[WSD] Contador rechazado para ${b.n || id}: ${result.reason}`);
      }
    });
  }

  // 2. Añadir habitaciones extra (FLOORS) + cajas registradoras, vitrinas, bóvedas y fusibles interiores
  function upgradeInteriors() {
    if (typeof FLOORS !== 'undefined') {
      Object.entries(EXTRA_FLOORS).forEach(([k, fl]) => { if (!FLOORS[k]) FLOORS[k] = fl; });
      // Caja de fusibles interior en viviendas
      ['cuarto_p2', 'casa_barrio', 'apto_ciudad'].forEach(fid => {
        const fl = FLOORS[fid];
        if (!fl || fl.st.some(s => s.k === 'fusebox')) return;
        fl.st.push({
          k:'fusebox', n:'⚡ Caja de Fusibles Doméstica', x: -fl.w/2 + 0.5, z: fl.d/2 - 0.65, w:.65, d:.45, h:1.3, c:'#f59e0b', sol:0,
          pieChip:'⚡ Tablero eléctrico',
          o:()=>[
            ['⚡ Revisar fusibles y breaker',()=>{const p=typeof homePower==='function'?homePower(fid):!BLK;return p?'✅ Breakers arriba: circuito doméstico estable.':'⚠️ Sin corriente en la acometida (apagón o corte del sector).'}],
            ['🔌 Panel de Servicios y Mejoras',()=>{if(typeof utilDlg==='function')utilDlg(fid);return ''}]
          ]
        });
      });
      // Pecera de Betas + Caja Fuerte en Tu Casa Propia (adosadas a muros)
      if (FLOORS.casa_barrio && !FLOORS.casa_barrio.st.some(s => s.k === 'betta_tank')) {
        FLOORS.casa_barrio.st.push({
          k:'betta_tank', n:'🐟 Pecera de Betas', x: 7.15, z: 3.3, w:1.3, d:.75, h:1.15, c:'#0ea5e9', sol:1,
          pieChip:'🐟 Crianza de Betas', o:()=>CARIB.bettaTankOpts('casa_barrio')
        });
        FLOORS.casa_barrio.st.push({
          k:'vault', n:'🔐 Caja Fuerte Personal', x: -7.4, z: 0.75, w:.9, d:.75, h:1.05, c:'#334155', sol:1,
          pieChip:'💵 Ahorro seguro', o:()=>[
            ['💵 Guardar $50 en caja fuerte',()=>{if(S.m<50)return 'No tienes $50.';if(typeof depositCashToStash==='function'){const r=depositCashToStash('stashCash','stashIllicitCash',50);if(!r.ok)return 'No tienes $50.';}else{S.m-=50;S.stashCash=(S.stashCash||0)+50;}if(typeof save==='function')save();return `Guardaste $50. Total en caja fuerte: $${S.stashCash}.`}],
            ['💵 Retirar todo ($'+(S.stashCash||0)+')',()=>{if(typeof withdrawCashFromStash==='function'){const r=withdrawCashFromStash('stashCash','stashIllicitCash');if(!r.ok)return 'La caja fuerte está vacía.';if(typeof save==='function')save();return `Retiraste $${r.moved} de tu caja fuerte.`}const g=S.stashCash||0;if(!g)return 'La caja fuerte está vacía.';S.m+=g;S.stashCash=0;return `Retiraste $${g} de tu caja fuerte.`}]
          ]
        });
      }
    }

    // Equipamiento comercial 3D en planta baja (sin superposiciones, verificado por distancia)
    if (typeof B === 'undefined' || typeof ST === 'undefined') return;
    const roomBackMap = {
      banco: ['banco_boveda', '🏦 Entrar a Bóveda del Banco'],
      pawn: ['pawn_trastienda', '📦 Entrar a Trastienda'],
      casino: ['casino_oficina', '🎰 Entrar a Oficina VIP'],
      nuevo: ['colmado_almacen', '🧊 Entrar al Almacén'],
      cafe: ['cafe_cocina', '☕ Entrar a la Cocina']
    };
    const registerIds = new Set(['rosa','nuevo','cafe','pawn','botica','cantina','bar','hotel','banco','super_lomas','mercado_valle','plaza_norte']);
    const vitrinaIds = new Set(['rosa','nuevo','cafe','pawn','botica','super_lomas','plaza_norte']);

    const sellerPockets = (b) => {
      const z0 = b.z - b.d / 2;
      return (b.int && b.int.st || [])
        .filter(s => s && s.seller && ['counter','desk','grille'].includes(s.k))
        .map(c => ({
          x0: c.x - (c.w || 2) / 2 - 0.12,
          x1: c.x + (c.w || 2) / 2 + 0.12,
          z0,
          z1: c.z - (c.d || 0.9) / 2
        }));
    };

    const placeInBld = (b, item, candidates) => {
      if (!b.int.st) b.int.st = [];
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
      const dw = (b.int && b.int.dw) || 1.8;
      const pockets = sellerPockets(b);
      const list = Array.isArray(candidates) && candidates.length ? candidates : [[item.x, item.z]];
      for (const [cx, cz] of list) {
        if (cx - item.w / 2 < x0 + 0.08 || cx + item.w / 2 > x1 - 0.08 || cz - item.d / 2 < z0 + 0.08 || cz + item.d / 2 > z1 - 0.08) continue;
        const side=b.int.entrySide||'north';
        const clearance=side==='east'?x1-cx-item.w/2:side==='west'?cx-item.w/2-x0:
          side==='south'?cz-item.d/2-z0:z1-cz-item.d/2;
        const across=side==='east'||side==='west'?Math.abs(cz-b.z)-item.d/2:Math.abs(cx-b.x)-item.w/2;
        if(clearance<1.15&&across<dw/2+.08)continue;
        // Regla SELLER_SPACE: nunca invadir el espacio de trabajo detrás del mostrador del vendedor
        const inSellerSpace = pockets.some(pk =>
          cx + item.w / 2 > pk.x0 && cx - item.w / 2 < pk.x1 &&
          cz + item.d / 2 > pk.z0 && cz - item.d / 2 < pk.z1
        );
        if (inSellerSpace) continue;
        const blocked = b.int.st.some(e => Math.abs(e.x - cx) < (e.w + item.w) * .52 && Math.abs(e.z - cz) < (e.d + item.d) * .52);
        if (blocked) continue;
        item.x = Number(cx.toFixed(2));
        item.z = Number(cz.toFixed(2));
        item.b = b;
        b.int.st.push(item);
        ST.push(item);
        return true;
      }
      return false;
    };

    B.forEach(b => {
      if (!b.int || !b.int.id) return;
      const id = b.int.id;
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
      const mainCounter = (b.int.st || []).find(s => s.seller && ['counter','desk','grille'].includes(s.k))
        || (b.int.st || []).find(s => ['counter','desk','grille'].includes(s.k));
      if (registerIds.has(id)) {
        b.int.st=(b.int.st||[]).filter(s=>!(s.k==='register'&&s.pieChip==='💵 Cobro y Arqueo'));
        if(mainCounter){
          const baseOpts=typeof mainCounter.o==='function'?mainCounter.o:[];
          mainCounter.n=/mostrador|caja/i.test(mainCounter.n||'')?mainCounter.n:`Mostrador y Caja · ${b.n}`;
          mainCounter.i='Atiende ventas y muestra las opciones de cobro y arqueo del mostrador.';
          mainCounter.pieChip='🏪 Mostrador y Caja';
          mainCounter.o=()=>{
            const base=typeof baseOpts==='function'?baseOpts():baseOpts;
            return [...(Array.isArray(base)?base:[]),...CARIB.registerOpts(id,b.n,b.sty||'barrio')];
          };
        }
      }
      if (vitrinaIds.has(id) && !(b.int.st || []).some(s => s.k === 'vitrina')) {
        // Reglas COUNTER_PROXIMITY + CUSTOMER_AREA_PROXIMITY: vitrina junto al mostrador y accesible desde el área de clientes
        const vitW = 1.25, vitD = 0.65;
        const vitCandidates = mainCounter ? [
          [mainCounter.x - (mainCounter.w || 2) / 2 - vitW / 2 - 0.14, mainCounter.z + 0.12],
          [mainCounter.x + (mainCounter.w || 2) / 2 + vitW / 2 + 0.14, mainCounter.z + 0.12],
          [x0 + vitW / 2 + 0.14, mainCounter.z + 0.25],
          [x1 - vitW / 2 - 0.14, mainCounter.z + 0.25],
          [x0 + vitW / 2 + 0.14, mainCounter.z + 0.95],
          [x1 - vitW / 2 - 0.14, mainCounter.z + 0.95]
        ] : [
          [x0 + 0.85, b.z],
          [x1 - 0.85, b.z]
        ];
        if(id==='nuevo')vitCandidates.unshift([b.x-.5,b.z+1.55]);
        if(id==='cafe')vitCandidates.unshift([b.x-2.6,b.z-.06]);
        placeInBld(b, {
          k:'vitrina', rot:id==='nuevo'?180:0, n:`🪟 Vitrina · ${b.n}`, x: vitCandidates[0][0], z: vitCandidates[0][1], w:vitW, d:vitD, h:1.25, c:'#38bdf8', sol:1,
          pieChip:'🛒 Productos en exhibición', o:()=>CARIB.vitrinaOpts(id, b.n)
        }, vitCandidates);
      }
      if (roomBackMap[id] && !(b.int.st || []).some(s => s._backDoor)) {
        const [flId, lbl] = roomBackMap[id];
        // Puerta a bóveda/trastienda/cocina adosada a la pared trasera fuera del puesto del vendedor
        placeInBld(b, {
          _backDoor:1, k:'door', n:lbl, x: x0 + 0.72, z: z0 + 0.4, w:1.0, d:.55, h:1.95, c:'#475569', sol:0,
          pieChip:'🚪 Habitación extra', o:()=>[[lbl, ()=>{ enterFloor(flId); return ''; }, 'pri']]
        }, [
          [x0 + 0.72, z0 + 0.4],
          [x1 - 0.72, z0 + 0.4],
          [x0 + 0.65, z0 + 1.15],
          [x1 - 0.65, z0 + 1.15]
        ]);
      }
    });

    // Estaciones exteriores: Mesa de Dominó (Barrio Sur) + Patio de Betas (Barrio Sur)
    if (!ST.some(s => s._domino)) {
      ST.push({
        _domino:1, outdoor:1, k:'table', n:'🁢 Mesa de Dominó · Barrio Sur', x:-5.1, z:-16.0, w:1.25, d:1.05, h:.76, c:'#b45309', sol:1,
        pieChip:'🁢 Dominó Caribeño', o:()=>[
          ['🁢 Jugar Dominó ($10)',()=>{CARIB.openDomino(10);return ''},'pri'],
          ['🁢 Jugar Dominó ($25)',()=>{CARIB.openDomino(25);return ''}],
          ['🁢 Partida Fuerte ($50)',()=>{CARIB.openDomino(50);return ''}]
        ]
      });
    }
    if (!ST.some(s => s._bettaClub)) {
      ST.push({
        _bettaClub:1, outdoor:1, k:'betta_tank', n:'🐟 Patio de Betas · Barrio Sur', x:-17.2, z:-15.2, w:1.6, d:.9, h:1.15, c:'#0284c7', sol:1,
        pieChip:'🐟 Crianza y Jugadas', o:()=>CARIB.bettaClubOpts()
      });
    }
  }

  // Opciones de Caja Registradora
  function registerOpts(bId, bName, dist) {
    const c = ensure();
    return [
      ['🧾 Consultar ventas del día', () => {
        const pwr = typeof hasPower === 'function' ? hasPower(bId, dist) : !BLK;
        return pwr ? `💵 Caja de ${bName} operativa. Efectivo estimado en gaveta: $${45 + (bId.length * 13) % 90}.` : `⚡ Caja registradora de ${bName} sin electricidad: operando en efectivo manual.`;
      }],
      ['🕶️ Vaciar caja registradora (robo)', () => {
        if (c.registersRobbed[bId] === S.d) return 'Esta caja registradora ya fue vaciada hoy.';
        const pwr = typeof hasPower === 'function' ? hasPower(bId, dist) : !BLK;
        const loot = 35 + Math.floor(Math.random() * 55);
        c.registersRobbed[bId] = S.d;
        S.m += loot; H('c', 6); H('m', -8);
        if (typeof WORLD_NEXUS !== 'undefined') WORLD_NEXUS.emit('security_drop', { district: dist || 'barrio', summary: `Robo a caja en ${bName}`, data: { bId, loot }, cooldown: 6 });
        if (pwr && !(S.camOff > tm)) { addCrime(2, `Robo a caja en ${bName}`, 65, true); return `¡Forzaste la gaveta y sacaste $${loot}, pero la cámara te grabó!` }
        return `Aprovechaste el descuido y sacaste $${loot} de la caja registradora de ${bName}.`;
      }, 'dng']
    ];
  }

  // Opciones de Vitrina comercial
  function vitrinaOpts(bId, bName) {
    const items = bId === 'pawn' ? ['ganzua','linterna','llave_inglesa'] : bId === 'botica' ? ['botiquin','agua'] : ['fritura','agua','refresco','cafe'];
    return items.filter(id => typeof ITEMS !== 'undefined' && ITEMS[id]).map(id => {
      const it = ITEMS[id], price = typeof p === 'function' ? p(it.c) : it.c;
      return [`🛒 ${it.n} ($${price})`, () => {
        if (S.m < price) return `Necesitas $${price}.`;
        const err = typeof addItem === 'function' ? addItem(id) : '';
        if (err) return err;
        S.m -= price;
        return `Tomaste ${it.n} de la vitrina de ${bName} (-$${price}).`;
      }, 'pri'];
    });
  }

  // Opciones de Bóveda / Caja Fuerte
  function vaultOpts(vId, vName, baseLoot) {
    const c = ensure();
    return [
      ['🔍 Inspeccionar cerradura', () => c.vaultsRobbed[vId] === S.d ? `${vName} ya fue abierta hoy.` : `${vName}: cerradura reforzada. Requiere Ganzúa o USB Cero-OS para forzarla.`],
      ['🔓 Forzar bóveda / caja fuerte', () => {
        if (c.vaultsRobbed[vId] === S.d) return 'La bóveda ya está vacía hoy.';
        const hasUsb = S.inv.includes('usb'), hasPick = S.inv.includes('ganzua');
        if (!hasUsb && !hasPick) return '🔒 Necesitas una Ganzúa o un USB Cero-OS para abrir esta bóveda.';
        if (S.e < 16) return 'Estás muy cansado para forzar la bóveda.';
        S.e = Math.max(0, S.e - 14);
        const ok = Math.random() < (hasUsb ? .82 : .55);
        if (!ok) { addCrime(2, `Intento de robo en ${vName}`, 80, true); return '🚨 ¡Saltó la alarma silenciosa! No lograste abrir la bóveda.' }
        c.vaultsRobbed[vId] = S.d;
        S.m += baseLoot; H('c', 12);
        if (typeof WORLD_NEXUS !== 'undefined') WORLD_NEXUS.emit('security_drop', { district: typeof curDist === 'function' ? curDist() : 'ciudad', summary: `Robo a bóveda ${vName}`, data: { vId, baseLoot }, cooldown: 6 });
        if (!(S.camOff > tm)) addCrime(3, `Robo mayor en ${vName}`, 120, true);
        news(`¡Golpe millonario! Abrieron ${vName}.`);
        return `💰 ¡Bóveda abierta! Te llevas $${baseLoot} en efectivo.`;
      }, 'dng']
    ];
  }

  // 3. Sistema de Basura, Zafacones y Camiones de Basura (Aseo Urbano)
  function spawnTransitAndGarbage() {
    if (typeof TR === 'undefined') return;
    // 2 Camiones de Basura 3D (Aseo Urbano)
    if (!TR.some(v => v.garbage)) {
      const lanes = [
        { ax:'z', dir:1, laneC:0, pos:-20, mn:-110, mx:36 },
        { ax:'x', dir:-1, laneC:0, pos:48, mn:-36, mx:102 }
      ];
      lanes.forEach((ln, i) => {
        const v = {
          ax:ln.ax, dir:ln.dir, t:'truck', garbage:1, c:'#15803d',
          laneC:ln.laneC, off:ln.laneC + trafficLaneOffset({ax:ln.ax,t:'truck'},ln.dir), pos:ln.pos, mn:ln.mn, mx:ln.mx,
          v:0, sp:4.8, len:6.4, wd:2.2, hold:0, wait:0, st:'drive', k:300 + i,
          n:'🚛 Camión de Basura (Aseo Urbano)'
        };
        v.x = v.ax === 'z' ? v.off : v.pos;
        v.z = v.ax === 'z' ? v.pos : v.off;
        addTrafficVehicle(v);
      });
    }
    // 3 Guaguas Concho + 3 Carros Concho con Sindicatos
    if (!TR.some(v => v.guagua)) {
      const specs = [
        { guagua:1, union:'fenatracero', ax:'z', dir:1, laneC:0, pos:-62, c:'#0ea5e9', n:'🚌 Guagua Concho (FENATRACERO)' },
        { guagua:1, union:'ruta_sur', ax:'x', dir:1, laneC:0, pos:-14, c:'#e11d48', n:'🚌 Guagua Concho (Ruta Sur)' },
        { guagua:1, union:'puerto_union', ax:'z', dir:-1, laneC:76, pos:8, c:'#0284c7', n:'🚌 Guagua Concho (Puerto)' },
        { concho:1, union:'ruta_sur', ax:'z', dir:-1, laneC:0, pos:12, c:'#dc2626', n:'🚕 Carro Concho (Ruta Sur)' },
        { concho:1, union:'fenatracero', ax:'x', dir:-1, laneC:-76, pos:24, c:'#eab308', n:'🚕 Carro Concho (FENATRACERO)' },
        { concho:1, union:'puerto_union', ax:'x', dir:1, laneC:0, pos:62, c:'#2563eb', n:'🚕 Carro Concho (Puerto)' }
      ];
      specs.forEach((sp, i) => {
        const isBus = !!sp.guagua;
        const v = {
          ax:sp.ax, dir:sp.dir, t:isBus ? 'bus' : 'car', guagua:sp.guagua || 0, concho:sp.concho || 0,
          union:sp.union, c:sp.c, laneC:sp.laneC, off:sp.laneC + trafficLaneOffset({ax:sp.ax,t:isBus?'bus':'car'},sp.dir), pos:sp.pos,
          mn:sp.ax === 'z' ? -110 : -36, mx:sp.ax === 'z' ? 36 : 102,
          v:0, sp:isBus ? 5.8 : 6.8, len:isBus ? 6.8 : 3.9, wd:isBus ? 2.25 : 1.7,
          hold:0, wait:0, st:'drive', k:320 + i, n:sp.n, shoutCd:0
        };
        v.x = v.ax === 'z' ? v.off : v.pos;
        v.z = v.ax === 'z' ? v.pos : v.off;
        addTrafficVehicle(v);
      });
    }
    // 2 Camiones de Proveedores Matutinos (surten negocios 05:00–08:00 antes de abrir)
    if (!TR.some(v => v.supplier)) {
      const supSpecs = [
        { ax:'z', dir:1, laneC:0, pos:-44, c:'#f97316', n:'📦 Camión Proveedor · CEROLOGÍSTICA' },
        { ax:'x', dir:1, laneC:0, pos:18, c:'#0284c7', n:'📦 Distribuidora Caribe · Reparto' }
      ];
      supSpecs.forEach((sp, i) => {
        const v = {
          ax:sp.ax, dir:sp.dir, t:'truck', supplier:1, c:sp.c,
          laneC:sp.laneC, off:sp.laneC + trafficLaneOffset({ax:sp.ax,t:'truck'},sp.dir), pos:sp.pos,
          mn:sp.ax === 'z' ? -110 : -36, mx:sp.ax === 'z' ? 36 : 102,
          v:0, sp:5.6, len:6.0, wd:2.15, hold:0, wait:0, st:'drive', k:340 + i, n:sp.n
        };
        v.x = v.ax === 'z' ? v.off : v.pos;
        v.z = v.ax === 'z' ? v.pos : v.off;
        addTrafficVehicle(v);
      });
    }
  }

  function supplierOpts(v) {
    const c = ensure(), h = S.t / 60, isMorning = h >= 5 && h < 8.5;
    return [
      [`📦 Turno de Reparto Matutino (+$48 · ${isMorning ? 'Activo' : '05:00–08:30'})`, () => {
        if (!isMorning) return '📦 Los repartos a comercios se realizan temprano en la mañana (05:00–08:30) antes de abrir.';
        if (S.e < 16) return 'Estás muy cansado para cargar mercancía.';
        S.e = Math.max(0, S.e - 14); S.m += 48; H('m', 4); H('g', 2);
        c.suppliers.playerShifts++; c.suppliers.deliveriesToday++;
        if (typeof INFRA !== 'undefined') {
          const shops = INFRA.ensure().shops || {};
          Object.values(shops).slice(0, 3).forEach(sh => {
            if (sh.stock) Object.keys(sh.stock).forEach(k => { sh.stock[k] = Math.min(40, (sh.stock[k] || 0) + 6); });
          });
        }
        adv(40, 'work');
        return '📦 Completaste el reparto matutino surtiendo colmados y comercios (+$48, +4 Comerciantes).';
      }, 'pri'],
      ['📋 Ver estado de abastecimiento hoy', () => `📦 Entregas matutinas hoy: ${c.suppliers.deliveriesToday} · Tus turnos: ${c.suppliers.playerShifts}.`]
    ];
  }

  function trashBinOpts(bin) {
    const c = ensure();
    const nowMin = ((S.d || 1) * 1440) + (S.t || 0);
    return [
      ['🗑️ Botar basura', () => {
        if ((bin.lastDumpMin || 0) > nowMin - 60) return `Ya botaste basura en ${bin.n} hace poco.`;
        bin.lastDumpMin = nowMin;
        bin.fill = Math.min(100, bin.fill + 3);
        H('g', 1);
        return `Botaste tus desperdicios en ${bin.n} (llenado: ${Math.round(bin.fill)}%).`;
      }],
      ['♻️ Reciclar botellas (+$1–$2)', () => {
        if ((bin.nextRecycleMin || 0) > nowMin) return `Ya revisaste ${bin.n} hace poco. Espera unas horas a que se acumulen más botellas.`;
        if (bin.fill < 20) return 'Este zafacón está casi vacío, no hay botellas útiles.';
        if (S.e < 6) return 'Estás muy cansado.';
        S.e = Math.max(0, S.e - 5);
        S.y = Math.max(0, S.y - 5);
        const pay = 1 + Math.floor(Math.random() * 2);
        bin.fill = Math.max(0, bin.fill - 20);
        bin.nextRecycleMin = nowMin + 240;
        S.m += pay; adv(12, 'work');
        return `♻️ Recolectaste botellas y latas reciclables (+$${pay}).`;
      }, 'pri'],
      ['🧹 Limpiar acumulación (+$4 · +4 Barrio)', () => {
        if (bin.lastCleanDay === S.d) return `Ya limpiaste ${bin.n} hoy. El barrio te lo agradece.`;
        if (bin.fill < 50) return 'No hay suficiente basura acumulada aquí (requiere ≥50%).';
        if (S.e < 12) return 'Estás cansado.';
        S.e = Math.max(0, S.e - 10);
        S.y = Math.max(0, S.y - 7);
        bin.fill = Math.max(0, bin.fill - 45);
        bin.lastCleanDay = S.d;
        S.m += 4; H('g', 4); adv(20, 'work');
        if (typeof WORLD_NEXUS !== 'undefined') WORLD_NEXUS.emit('relief_event', { district: bin.dist || 'barrio', sourceId: bin.id || 'trash', playerInvolved: true, summary: `Limpieza comunitaria en ${bin.n}`, data: { kind: 'sanitation' }, cooldown: 6 });
        return `🧹 Limpiaste la basura desbordada en ${bin.n} (+$4, +4 Barrio).`;
      }],
      ['📞 Reportar retraso del camión', () => {
        c.trash.complaints++;
        c.trash.delayUntilDay = Math.min(c.trash.delayUntilDay, S.d);
        return `📞 Reportaste ${bin.n} (${Math.round(bin.fill)}%). El Ayuntamiento promete enviar el camión pronto.`;
      }]
    ];
  }

  // 4. Crianza y Jugadas de Peces Beta
  function mkBetta(breedObj, customName) {
    const b = breedObj || BETTA_BREEDS[0];
    return {
      id: 'bt_' + Math.random().toString(36).slice(2, 7),
      name: customName || `${b.n} #${Math.floor(10 + Math.random() * 89)}`,
      breed: b.n, col: b.col,
      str: b.str + Math.floor(Math.random() * 4),
      agg: b.agg + Math.floor(Math.random() * 4),
      sta: b.sta + Math.floor(Math.random() * 4),
      hp: 100, hunger: 85, wins: 0, val: b.price
    };
  }

  function bettaTankOpts(locId) {
    const c = ensure(), bt = c.bettas;
    const ops = [];
    if (bt.roster.length) {
      const top = bt.roster[0];
      ops.push([`🍽️ Alimentar Betas ($4 · ${bt.roster.length})`, () => {
        if (S.m < 4) return 'Necesitas $4 para alimento.';
        S.m -= 4;
        bt.roster.forEach(f => { f.hunger = 100; f.hp = Math.min(100, f.hp + 20); f.sta = Math.min(45, f.sta + 1); });
        return `🐟 Alimentaste a tus ${bt.roster.length} betas. Energía y salud al máximo.`;
      }, 'pri']);
      ops.push([`💧 Cambiar agua (${Math.round(bt.tankClean)}%)`, () => {
        const wOk = typeof hasWater === 'function' ? hasWater(locId, 'barrio') : true;
        if (!wOk) return '💧 No hay agua corriente para cambiar las peceras.';
        bt.tankClean = 100;
        bt.roster.forEach(f => { f.hp = Math.min(100, f.hp + 15); });
        return '💧 Agua limpia renovada en tus peceras (100%).';
      }]);
      ops.push([`🪞 Entrenar a ${top.name} con espejo`, () => {
        if (S.e < 8) return 'Estás cansado.';
        S.e = Math.max(0, S.e - 6);
        top.agg = Math.min(48, top.agg + 2);
        top.str = Math.min(48, top.str + 1);
        adv(15, 'work');
        return `🪞 ${top.name} se luce frente al espejo: Fuerza ${top.str}, Agresividad ${top.agg}.`;
      }]);
      if (bt.roster.length >= 2) {
        ops.push(['🥚 Cruzar Betas (Crianza)', () => {
          if (bt.lastBreedDay === S.d) return 'Tus betas ya se reprodujeron hoy. Espera a mañana.';
          if (bt.roster.length >= 6) return 'Tienes el máximo de 6 betas en tus peceras.';
          const [a, b] = bt.roster;
          bt.lastBreedDay = S.d;
          const baby = {
            id: 'bt_' + Math.random().toString(36).slice(2, 7),
            name: `Cría ${a.breed.split(' ')[0]}×${b.breed.split(' ')[0]}`,
            breed: 'Híbrido Criollo', col: '#10b981',
            str: Math.min(50, Math.round((a.str + b.str) / 2) + 3),
            agg: Math.min(50, Math.round((a.agg + b.agg) / 2) + 3),
            sta: Math.min(50, Math.round((a.sta + b.sta) / 2) + 3),
            hp: 100, hunger: 90, wins: 0, val: Math.round((a.val + b.val) * .75)
          };
          bt.roster.push(baby);
          return `🥚 ¡Crianza exitosa! Nació ${baby.name} (Fza ${baby.str} · Agr ${baby.agg} · Val $${baby.val}).`;
        }]);
      }
      ops.push([`💵 Vender ${top.name} ($${top.val + top.wins * 12})`, () => {
        const pay = top.val + top.wins * 12;
        bt.roster.shift(); S.m += pay;
        return `💵 Vendiste a ${top.name} por $${pay}.`;
      }]);
    }
    ops.push(['🐟 Comprar Beta (Criadero)', () => {
      show({
        n: '🐟 Comprar Peces Beta', x: pl.x, z: pl.z, pieChip: `💵 $${S.m} · ${bt.roster.length}/6`,
        o: () => BETTA_BREEDS.map(br => [`🐟 ${br.n} ($${br.price})`, () => {
          if (bt.roster.length >= 6) return 'Máximo 6 betas en tu pecera.';
          if (S.m < br.price) return `Necesitas $${br.price}.`;
          S.m -= br.price;
          const nb = mkBetta(br);
          bt.roster.push(nb);
          return `🐟 Compraste a ${nb.name} (Fza ${nb.str}, Agr ${nb.agg}, Res ${nb.sta}).`;
        }, 'pri'])
      });
      return '';
    }]);
    return ops;
  }

  function runBettaMatch(bet) {
    const c = ensure(), bt = c.bettas;
    const stake = Math.max(0, Math.round(Number(bet) || 0));
    if (stake <= 0) return 'Apuesta inválida.';
    if (S.m < stake) return `Necesitas $${stake} para entrar a la jugada.`;
    const day = S.d || 1;
    if (bt.matchDay !== day) { bt.matchDay = day; bt.matchesToday = 0; bt.clubPot = 240; }
    if ((bt.matchesToday || 0) >= 6) return '🐟 El patio de betas ya cerró las jugadas de hoy.';
    const netWin = Math.round(stake * 1.85) - stake;
    if ((bt.clubPot || 0) < netWin) return '🐟 La banca del patio no tiene fondos suficientes para cubrir esa jugada hoy.';
    const mine = bt.roster[0] || null;
    if (mine && mine.hp <= 25) return `🐟 ${mine.name} está demasiado agotado (HP ${mine.hp}%) para pelear hoy.`;
    bt.matchesToday = (bt.matchesToday || 0) + 1;
    const pPower = mine ? (mine.str * 1.2 + mine.agg * 1.1 + mine.sta + mine.hp * .25) : 52;
    const oppName = ['El Rayo Azul', 'Tiburón de Rosa', 'Sombra Negra', 'Furia Roja'][Math.floor(Math.random() * 4)];
    const oPower = 48 + Math.floor(Math.random() * 28);
    const pRoll = pPower * (.82 + Math.random() * .38);
    const oRoll = oPower * (.82 + Math.random() * .38);
    adv(15);
    if (pRoll >= oRoll) {
      bt.clubPot = Math.max(0, (bt.clubPot || 0) - netWin);
      S.m = Math.round(((Number(S.m) || 0) + netWin) * 100) / 100; bt.wins++; H('c', 2);
      if (mine) { mine.wins++; mine.hp = Math.max(20, mine.hp - 18); mine.val += 10; }
      return `🏆 ¡Ganó ${mine ? mine.name : 'tu gallo azul'} contra ${oppName}! Cobras +$${netWin} netos.`;
    } else {
      bt.clubPot = (bt.clubPot || 0) + stake;
      S.m = Math.max(0, Math.round(((Number(S.m) || 0) - stake) * 100) / 100); bt.losses++;
      if (mine) mine.hp = Math.max(15, mine.hp - 30);
      return `💧 Perdió ${mine ? mine.name : 'tu apuesta'} contra ${oppName}. Pierdes $${stake}.`;
    }
  }

  function bettaClubOpts() {
    const c = ensure(), mine = c.bettas.roster[0];
    return [
      [`🏆 Jugada de Betas $15${mine ? ` (${mine.name})` : ''}`, () => runBettaMatch(15), 'pri'],
      ['🏆 Jugada Fuerte $40', () => runBettaMatch(40)],
      ['🏆 Jugada Mayor $80', () => runBettaMatch(80), 'dng'],
      ...bettaTankOpts('barrio')
    ];
  }

  // 5. Juego de Dominó Caribeño Jugable (28 fichas)
  function openDomino(bet) {
    if (S.m < bet) { toast(`Necesitas $${bet} para sentarte a jugar dominó.`); return; }
    const deck = [];
    for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) deck.push([i, j]);
    for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    dominoState = {
      bet,
      player: deck.slice(0, 7),
      cpu: deck.slice(7, 14),
      board: [],
      left: null, right: null,
      log: 'Empieza la mano. Tira tu mejor ficha.',
      done: 0
    };
    S.m -= bet;
    renderDomino();
  }

  function playDominoTile(idx) {
    const st = dominoState; if (!st || st.done) return '';
    const tile = st.player[idx]; if (!tile) return '';
    if (st.board.length === 0) {
      st.board.push(tile); st.left = tile[0]; st.right = tile[1];
    } else if (tile[0] === st.left) {
      st.board.unshift([tile[1], tile[0]]); st.left = tile[1];
    } else if (tile[1] === st.left) {
      st.board.unshift([tile[0], tile[1]]); st.left = tile[0];
    } else if (tile[0] === st.right) {
      st.board.push([tile[0], tile[1]]); st.right = tile[1];
    } else if (tile[1] === st.right) {
      st.board.push([tile[1], tile[0]]); st.right = tile[0];
    } else {
      st.log = `⚠️ La ficha [${tile[0]}|${tile[1]}] no cuadra con ${st.left} ni ${st.right}.`;
      renderDomino(); return '';
    }
    st.player.splice(idx, 1);
    if (typeof anm === 'function') anm(pl, 'slam', 1.2);
    if (typeof shout === 'function') shout(pl, `¡Toma [${tile[0]}|${tile[1]}]!`, 2.2);
    if (!st.player.length) return finishDomino('win', '🎉 ¡DOMINÓ! Ganaste la mano.');
    cpuDominoTurn();
    return '';
  }

  function passDomino() {
    const st = dominoState; if (!st || st.done) return '';
    st.log = 'Pasaste turno («¡Agua!»). Le toca a Don Pancho.';
    if (typeof shout === 'function') shout(pl, '¡Paso!', 1.8);
    cpuDominoTurn(true);
    return '';
  }

  function cpuDominoTurn(playerPassed) {
    const st = dominoState; if (!st || st.done) return;
    const matchIdx = st.cpu.findIndex(t => st.left === null || t[0] === st.left || t[1] === st.left || t[0] === st.right || t[1] === st.right);
    if (matchIdx >= 0) {
      const t = st.cpu.splice(matchIdx, 1)[0];
      if (t[0] === st.left) { st.board.unshift([t[1], t[0]]); st.left = t[1]; }
      else if (t[1] === st.left) { st.board.unshift([t[0], t[1]]); st.left = t[0]; }
      else if (t[0] === st.right) { st.board.push([t[0], t[1]]); st.right = t[1]; }
      else { st.board.push([t[1], t[0]]); st.right = t[0]; }
      st.log = `Don Pancho tira [${t[0]}|${t[1]}]. Puntas: ${st.left} y ${st.right}.`;
      if (!st.cpu.length) { finishDomino('loss', 'Don Pancho cerró con dominó.'); return; }
    } else {
      if (playerPassed) {
        const pSum = st.player.reduce((a, t) => a + t[0] + t[1], 0);
        const cSum = st.cpu.reduce((a, t) => a + t[0] + t[1], 0);
        if (pSum <= cSum) finishDomino('win', `🔒 ¡TRANCA! Ganas por puntos (${pSum} vs ${cSum}).`);
        else finishDomino('loss', `🔒 ¡TRANCA! Pierdes por puntos (${pSum} vs ${cSum}).`);
        return;
      }
      st.log = 'Don Pancho dice «¡Paso!». Te toca de nuevo.';
    }
    renderDomino();
  }

  function finishDomino(res, reason) {
    const st = dominoState, c = ensure();
    if (!st || st.paid) return '';
    st.done = 1; st.paid = 1; c.domino.played++;
    adv(18);
    if(typeof PLAYER_LIFE!=='undefined')PLAYER_LIFE.gain(15,35);
    if (res === 'win') {
      c.domino.wins++;
      const prize = st.bet * 2;
      S.m += prize; H('g', 3);
      st.log = `${reason} Cobras $${prize}.`;
    } else {
      st.log = `${reason} Perdiste $${st.bet}.`;
    }
    renderDomino();
    return '';
  }

  function renderDomino() {
    const st = dominoState; if (!st) return;
    const canPlay = t => st.left === null || t[0] === st.left || t[1] === st.left || t[0] === st.right || t[1] === st.right;
    const boardHtml = st.board.length ? st.board.slice(-8).map(t => `<span class="pcard">[${t[0]}|${t[1]}]</span>`).join('') : '<span style="color:var(--mut)">Mesa vacía — tira primero</span>';
    const html = `<div class="card"><h4><span>🁢 Mesa de Dominó · Apuesta $${st.bet}</span><span>Rival: ${st.cpu.length} fichas</span></h4><div style="margin:6px 0">${boardHtml}</div><div style="font-size:12px;color:var(--ac)">${esc(st.log)}</div></div>`
      + `<div class="card"><h4><span>Tus Fichas (${st.player.length})</span><span>Puntas: ${st.left ?? '-'} · ${st.right ?? '-'}</span></h4><div>${st.player.map(t => `<span class="pcard${canPlay(t)?'':' red'}">[${t[0]}|${t[1]}]</span>`).join('')}</div></div>`;
    const ops = st.done
      ? [['🁢 Jugar otra ($' + st.bet + ')', () => { openDomino(st.bet); return ''; }, 'pri']]
      : [
          ...st.player.map((t, i) => canPlay(t) ? [`🁢 Tirar [${t[0]}|${t[1]}]`, () => playDominoTile(i), 'pri'] : null).filter(Boolean),
          ['✋ Pasar turno', () => passDomino()]
        ];
    show({ n: '🁢 Dominó Caribeño', modal: 1, o: () => ops }, st.log, html);
  }

  // 6. Guaguas Concho y Carros Concho con Sindicatos
  function transitOpts(v) {
    const c = ensure(), u = UNIONS[v.union] || UNIONS.ruta_sur;
    const isMem = c.union.member === u.id;
    const fare = isMem ? 0 : u.fare;
    return [
      [`${v.guagua ? '🚌' : '🚕'} Abordar (${fare ? '$' + fare : 'Gratis socio'})`, () => {
        if (c.union.strike) return `✊ ${u.n} está en huelga hoy. No hay servicio.`;
        if (S.m < fare) return `El pasaje cuesta $${fare}.`;
        S.m -= fare;
        ridingTransit = v;
        if (typeof shout === 'function') shout(pl, '¡Sube ahí, chofer!', 1.8);
        return `Subiste a ${v.n} (${u.route})${v.driverNpc?` · Conduce ${v.driverNpc}`:''}. Pulsa E / Acción para pedir parada.`;
      }, 'pri'],
      [`✊ ${isMem ? `Trabajar turno (${u.n} · +$${v.guagua ? 38 : 52})` : `Afiliarse a ${u.n} ($${u.fee})`}`, () => {
        if (!isMem) {
          if (S.m < u.fee) return `La inscripción sindical cuesta $${u.fee}.`;
          S.m -= u.fee; c.union.member = u.id; c.union.feePaidDay = S.d; H('g', 3);
          return `✊ Te afiliaste a ${u.n} (${u.route}). Pasajes gratis y acceso a turnos de chofer/cobrador.`;
        }
        if (S.e < 16) return 'Estás muy cansado para echar turno.';
        S.e = Math.max(0, S.e - 14);
        const pay = v.guagua ? 38 : 52;
        S.m += pay; c.union.shifts++; adv(45, 'work');
        return `🚌 Completaste un turno en ${u.n} (+$${pay}).`;
      }]
    ];
  }

  function exitTransit() {
    if (!ridingTransit) return false;
    const v = ridingTransit;
    ridingTransit = null;
    pl.x = clamp(v.x + (v.ax === 'z' ? 1.9 : 0), -134, 104);
    pl.z = clamp(v.z + (v.ax === 'x' ? 1.9 : 0), -194, 122);
    if (typeof col === 'function') col(pl, .5);
    if (typeof shout === 'function') shout(pl, '¡En la esquina, gracias!', 2.0);
    toast('🚏 Pediste parada y te bajaste del transporte público.');
    return true;
  }

  // Tick principal (basura, camiones con tapón, voceo de guaguas/conchos y viaje como pasajero)
  function tick(dt) {
    const c = ensure();
    // 1. Acumulación de basura en zafacones
    const rate = dt * 0.14;
    c.trash.bins.forEach(bin => {
      const mult = (bin.dist === 'barrio' || bin.dist === 'ensanche_sur') ? 1.45 : .75;
      bin.fill = Math.min(100, bin.fill + rate * mult);
    });
    // Retrasos realistas del camión de basura (a veces dura mucho sin pasar)
    const delayed = S.d < (c.trash.delayUntilDay || 1);
    if (typeof TR !== 'undefined') {
      TR.forEach(v => {
        if (v.garbage) {
          // Detenerse en zafacones llenos causando tapón real
          if (!delayed && v.hold <= 0 && v.st === 'drive' && !v.garbageState) {
            const nearBin = c.trash.bins.find(b => b.fill >= 35 && Math.hypot(b.x - v.x, b.z - v.z) < 6.5);
            if (nearBin) {
              if (typeof NPC_SERVICES !== 'undefined') {
                if (NPC_SERVICES.startGarbageCollection(v, nearBin) && Math.random() < .28) c.trash.delayUntilDay = S.d + 2;
              } else {
                v.hold = 15;
                v.say = '♻️ Recogiendo basura...';
                nearBin.fill = 0;
                c.trash.collectedTotal++;
                if (Math.random() < .28) c.trash.delayUntilDay = S.d + 2;
                if (Math.hypot(v.x - pl.x, v.z - pl.z) < 12 && typeof shout === 'function') shout(v, '♻️ Aseo Urbano: recogiendo zafacón', 2.6);
              }
            }
          }
        }
        if (v.supplier) {
          const h = S.t / 60;
          if (c.suppliers.lastDay !== S.d) { c.suppliers.lastDay = S.d; c.suppliers.deliveriesToday = 0; c.suppliers.restocked = {}; }
          if (h >= 5 && h < 8 && v.hold <= 0 && v.st === 'drive' && typeof B !== 'undefined') {
            const shopB = B.find(b => b.int && ['rosa','nuevo','cafe','botica','cantina','hotel','super_lomas'].includes(b.int.id) && !c.suppliers.restocked[b.int.id] && Math.hypot(b.x - v.x, (b.z + b.d / 2) - v.z) < 9.5);
            if (shopB) {
              const sid = shopB.int.id;
              c.suppliers.restocked[sid] = 1;
              c.suppliers.deliveriesToday++;
              v.hold = 12; v.say = `📦 Surtiendo ${shopB.n}...`;
              if (typeof INFRA !== 'undefined' && INFRA.ensure().shops[sid] && INFRA.ensure().shops[sid].stock) {
                const stObj = INFRA.ensure().shops[sid].stock;
                Object.keys(stObj).forEach(k => { stObj[k] = Math.min(45, (stObj[k] || 0) + 12); });
              }
              if (typeof shout === 'function') shout(v, `📦 ${v.driverNpc||'Conductor de reparto'} entrega mercancía a ${shopB.n}.`, 2.5);
            }
          }
        }
        if (v.guagua || v.concho) {
          if (c.union.strike) { v.hold = Math.max(v.hold, 4); v.say = '✊ Paro sindical'; }
          v.shoutCd = (v.shoutCd || 0) - dt;
          if (v.shoutCd <= 0 && !c.union.strike && Math.hypot(v.x - pl.x, v.z - pl.z) < 10.5) {
            v.shoutCd = 11 + Math.random() * 6;
            const u = UNIONS[v.union] || UNIONS.ruta_sur;
            if (typeof shout === 'function') shout(v, u.shouts[Math.floor(Math.random() * u.shouts.length)], 2.8);
          }
        }
      });
    }
    // 2. Si el jugador viaja en Guagua / Carro Concho
    if (ridingTransit) {
      pl.x = ridingTransit.x;
      pl.z = ridingTransit.z;
      pl.mv = 0;
    }
  }

  function nearExtra() {
    const c = ensure();
    if (!upFloor) {
      for (const bin of c.trash.bins) {
        if (!buildingOccludesSegment(pl.x, pl.z, bin.x, bin.z) && Math.hypot(bin.x - pl.x, bin.z - pl.z) < 2.1) {
          return {
            _trashBin: bin, x: bin.x, z: bin.z, n: `🗑️ ${bin.n}`,
            pieChip: `🗑️ Basura: ${Math.round(bin.fill)}%${bin.fill >= 80 ? ' · 🪰 Desbordado' : ''}`,
            o: () => trashBinOpts(bin)
          };
        }
      }
      if (typeof TR !== 'undefined') {
        for (const v of TR) {
          if ((v.guagua || v.concho) && !buildingOccludesSegment(pl.x, pl.z, v.x, v.z) && Math.hypot(v.x - pl.x, v.z - pl.z) < 3.6) {
            const u = UNIONS[v.union] || UNIONS.ruta_sur;
            return {
              _transit: v, x: v.x, z: v.z, n: v.n,
              pieChip: `🚏 ${u.route}${v.driverNpc?` · Conduce ${v.driverNpc}`:''}`,
              o: () => transitOpts(v)
            };
          }
          if (v.supplier && !buildingOccludesSegment(pl.x, pl.z, v.x, v.z) && Math.hypot(v.x - pl.x, v.z - pl.z) < 4.2) {
            return {
              _supplier: v, x: v.x, z: v.z, n: v.n,
              pieChip: '📦 Reparto Matutino (05:00–08:30)',
              o: () => supplierOpts(v)
            };
          }
        }
      }
    }
    return null;
  }

  function drawWorldExtras(L, P, vis, blocked) {
    const c = ensure();
    for (const bin of c.trash.bins) {
      if (!vis(bin.x, bin.z) || blocked(bin.x, bin.z)) continue;
      L.push([bin.z + .1, () => {
        const g = P(bin.x, bin.z); if (!g || g[2] < 2) return;
        const x = g[0], y = g[1], s = g[2];
        ctx.save(); ctx.translate(x, y); ctx.strokeStyle = OL; ctx.lineWidth = Math.max(1, s * .06);
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, 0, .55 * s, .18 * s, 0, 0, 7); ctx.fill();
        // Cuerpo del zafacón
        ctx.fillStyle = bin.fill >= 80 ? '#78350f' : '#166534';
        ctx.fillRect(-.38 * s, -1.05 * s, .76 * s, 1.05 * s); ctx.strokeRect(-.38 * s, -1.05 * s, .76 * s, 1.05 * s);
        ctx.fillStyle = '#14532d'; ctx.fillRect(-.44 * s, -1.18 * s, .88 * s, .14 * s); ctx.strokeRect(-.44 * s, -1.18 * s, .88 * s, .14 * s);
        // Bolsas desbordadas si fill >= 55%
        if (bin.fill >= 55) {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.ellipse(.48 * s, -.22 * s, .28 * s, .24 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
        }
        if (bin.fill >= 80) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(-.46 * s, -.2 * s, .25 * s, .22 * s, 0, 0, 7); ctx.fill(); ctx.stroke();
          // Moscas animadas
          ctx.fillStyle = '#111';
          for (let i = 0; i < 3; i++) {
            const a2 = tm * 6 + i * 2.1;
            ctx.beginPath(); ctx.arc(Math.cos(a2) * .42 * s, -1.35 * s + Math.sin(a2 * 1.4) * .16 * s, Math.max(1.2, s * .045), 0, 7); ctx.fill();
          }
        }
        ctx.restore();
      }]);
    }
  }

  // 7. Sistema de Vehículos NPC Funcionales: Seguro, Alarma, Maletero, Puente Eléctrico y Robo
  function stealNpcVeh(v) {
    if (!v || v.stolen) return 'Este vehículo ya no está disponible.';
    if (v.locked) return '🔒 El vehículo tiene seguro puesto. Fuerza la cerradura primero.';
    const hasTool = S.inv.includes('destornillador') || S.inv.includes('alicate') || S.inv.includes('ganzua');
    if (!v.keysInside) {
      if (S.e < 10) return 'Estás muy cansado para hacer puente eléctrico.';
      S.e = Math.max(0, S.e - 8);
      const ok = Math.random() < (hasTool ? .92 : .68);
      if (!ok) {
        if (v.alarm) { v.alarmOn = tm + 20; toast('🚨 ¡Sonó la alarma del vehículo!'); }
        return '⚡ Falló el puente eléctrico. Intenta de nuevo o usa un Destornillador / Alicate.';
      }
    }
    const ownerNear = v.out && !v.out.gone && Math.hypot(v.out.x - v.x, v.out.z - v.z) < 10;
    const witNear = typeof AM !== 'undefined' && AM.concat(NP || []).some(o => o.vis && o.t !== 'dog' && Math.hypot(pp(o)[0] - v.x, pp(o)[1] - v.z) < 9.5);
    v.stolen = 1;
    if (v.pk) { v.pk.occ = null; v.pk = null; }
    const idx = typeof TR !== 'undefined' ? TR.indexOf(v) : -1;
    if (idx >= 0) TR.splice(idx, 1);
    const nv = {
      veh: 1, stolen: 1, t: v.t === 'moto' ? 'moto' : 'car', c: v.c || '#e63946',
      x: v.x, z: v.z, ax: v.ax || 'x', dir: v.dir || 1,
      len: v.t === 'moto' ? 1.9 : 3.8, wd: v.t === 'moto' ? .6 : 1.7,
      n: v.t === 'moto' ? '🏍️ Moto Robada' : '🚘 Carro Robado', locked: 0, on: 1, g: 1
    };
    if (typeof VH !== 'undefined') VH.push(nv);
    if (nv.t === 'car' && S.fuel2 < 25) S.fuel2 = 55;
    if (nv.t === 'moto' && S.fuel < 25) S.fuel = 55;
    H('c', 7);
    if (typeof WORLD_NEXUS !== 'undefined') WORLD_NEXUS.emit('security_drop', { district: typeof distAt === 'function' ? distAt(v.x, v.z) : 'barrio', summary: `Robo de ${nv.n}`, data: { stolenVeh: 1 }, cooldown: 6 });
    if (ownerNear && v.out) {
      shout(v.out, '¡EY! ¡ESE ES MI CARRO! ¡POLICÍA!', 3.2);
      addCrime(2, 'Robo de vehículo', 95, true);
    } else if (witNear && !S.mask) {
      addCrime(2, 'Robo de vehículo', 85, true);
    }
    if (typeof mount2 === 'function') mount2(nv);
    return `🔑 ¡Arrancaste ${nv.n}${v.keysInside ? ' (tenía las llaves puestas)' : ' con puente eléctrico'}! Puedes venderlo en Taller de Chino o Empeño.`;
  }

  function forceNpcVehLock(v) {
    if (!v || !v.locked) return 'El vehículo ya está abierto (sin seguro).';
    const hasPick = S.inv.includes('ganzua'), hasTool = hasPick || S.inv.includes('destornillador') || S.inv.includes('alicate');
    if (!hasTool) return '🔒 Tiene seguro puesto. Necesitas una Ganzúa (Empeño) o Destornillador / Alicate para forzar la puerta.';
    if (S.e < 8) return 'Estás muy cansado.';
    S.e = Math.max(0, S.e - 6);
    const prob = hasPick ? .85 : .58;
    const ok = Math.random() < prob;
    if (v.alarm && (!hasPick || !ok)) {
      v.alarmOn = tm + 22;
      if (v.out && !v.out.gone) shout(v.out, '¡Mi alarma! ¿Quién toca mi carro?!', 3.0);
      addCrime(1, 'Intento de robo de vehículo (alarma)', 55, true);
    }
    if (!ok) return '🔒 La cerradura resistió. Intenta de nuevo o usa una Ganzúa.';
    v.locked = false;
    return '🔓 ¡Chas! Botaste el seguro de la puerta. Ahora puedes robar el vehículo o revisar el maletero.';
  }

  function npcVehDlg(v, part) {
    if (!v) return;
    const typeLabel = v.t === 'moto' ? 'Moto' : v.t === 'truck' ? 'Camión' : v.t === 'bus' ? 'Autobús' : 'Carro';
    const label = `${v.t === 'moto' ? '🏍️' : v.t === 'truck' ? '🚚' : v.t === 'bus' ? '🚌' : '🚗'} ${typeLabel} estacionado`;
    const partLabel = part && typeof vehicleSectionLabel === 'function' ? vehicleSectionLabel(v, part) : '';
    const chip = `${v.locked ? '🔒 Con seguro' : '🔓 Sin seguro'}${v.alarm ? ' · 🚨 Alarma' : ''}${v.keysInside ? ' · 🔑 Llaves puestas' : ''}`;
    show({
      n: `${label}${partLabel ? ` · ${partLabel}` : ''}`, x: v.x, z: v.z, pieChip: `${partLabel ? `📍 ${partLabel} · ` : ''}${chip}`,
      o: () => [
        ...(partLabel ? [[`🔍 Inspeccionar ${partLabel}`, () => vehicleSectionDescription(v, part)]] : []),
        ...(['car','moto'].includes(v.t) ? (!v.locked ? [[`🔑 Subir y robar${v.keysInside ? ' (llaves puestas)' : ' (puente)'}`, () => stealNpcVeh(v), 'dng']] : [['🔓 Forzar cerradura (Ganzúa/Herramienta)', () => forceNpcVehLock(v), 'dng']]) : (v.locked ? [['🔓 Forzar puerta de cabina', () => forceNpcVehLock(v), 'dng']] : [])),
        [v.t === 'truck' ? '📦 Revisar compartimiento de carga' : v.t === 'bus' ? '🚪 Revisar acceso de pasajeros' : '🧰 Revisar maletero', () => {
          if (v.locked) return '🔒 El maletero tiene seguro puesto. Fuerza la cerradura primero.';
          if (v.t === 'truck') return 'La caja de carga está cerrada y requiere la llave del conductor.';
          if (v.t === 'bus') return 'Las puertas de pasajeros están cerradas; no hay compartimiento personal.';
          if (v.trunkLooted) return 'El maletero ya está vacío.';
          v.trunkLooted = 1;
          const loot = 12 + Math.floor(Math.random() * 28);
          S.m += loot; H('c', 3);
          return `🧰 Abriste el maletero sin seguro y encontraste $${loot} en efectivo.`;
        }],
        ['🔍 Inspeccionar estado', () => `${label}: ${chip}. ${v.locked ? 'Necesitas herramienta para abrirlo.' : 'Puertas sin seguro: puedes entrar directamente.'}`]
      ]
    });
  }

  // 8. Modo Sandbox / Observador sin jugador (Clave: 0099)
  const SANDBOX = {
    active: false,
    code: '0099',
    enter(pin) {
      if (String(pin || '').trim() !== this.code) return { ok: false, msg: '❌ Clave incorrecta. Acceso denegado.' };
      this.active = true;
      if (typeof riding !== 'undefined' && riding) riding = null;
      if (typeof upFloor !== 'undefined' && upFloor) upFloor = null;
      S.intro = 1;
      closeDlg();
      toast('🧪 MODO SANDBOX ACTIVADO (Sin jugador · Cámara libre · Pulsa Acción/E para herramientas).');
      return { ok: true, msg: 'Modo Sandbox activado.' };
    },
    exit() {
      this.active = false;
      closeDlg();
      toast('🚪 Saliste del Modo Sandbox. Volviendo al modo normal.');
      return { ok: true };
    },
    openPrompt() {
      if (!location.pathname.endsWith('sandbox.html')) return;
      let pin = '';
      const renderPin = (err) => {
        const html = `<div class="card" style="text-align:center"><h4><span>🧪 Acceso Modo Sandbox</span><span>Clave 4 dígitos</span></h4><div style="font-size:24px;letter-spacing:8px;font-weight:900;color:var(--ac);margin:8px 0">${pin.padEnd(4, '•')}</div>${err ? `<div style="color:#f43f5e;font-size:11.5px">${esc(err)}</div>` : '<div style="font-size:11px;color:var(--mut)">Modo caja de arena sin jugador para probar NPCs, clima y servicios.</div>'}</div>`;
        show({
          n: '🧪 Modo Sandbox · Clave', modal: 1,
          o: () => [
            ['0', () => { if (pin.length < 4) pin += '0'; renderPin(); return ''; }],
            ['9', () => { if (pin.length < 4) pin += '9'; renderPin(); return ''; }],
            ['⌫ Borrar', () => { pin = pin.slice(0, -1); renderPin(); return ''; }],
            ['✅ Entrar a Sandbox', () => { const r = this.enter(pin); if (!r.ok) { pin = ''; renderPin(r.msg); } return ''; }, 'pri'],
            ['← Volver', () => { if (typeof startScreen === 'function') startScreen(); return ''; }, 'cls']
          ]
        }, 'Ingresa la clave de acceso.', html);
      };
      renderPin();
    },
    openTools() {
      const distCoords = {
        barrio: [0, 0], ciudad: [0, -76], puerto: [76, 0], playa: [76, -76],
        lomas_oeste: [-80, 0], valle_verde: [-98, -68], centro_norte: [0, -148],
        bahia_norte: [78, -148], ensanche_sur: [0, 82], parque_ind_sur: [76, 82]
      };
      show({
        n: '🧪 Panel Sandbox (Caja de Arena)', modal: 1,
        o: () => [
          ['📍 Teletransportar a Distrito', () => {
            show({
              n: '📍 Teletransporte Sandbox', modal: 1,
              o: () => Object.entries(distCoords).map(([id, [x, z]]) => [
                `📍 ${(DINFO[id] && DINFO[id].n) || id}`,
                () => { pl.x = x; pl.z = z; if (typeof draw !== 'undefined') { draw.cx = x; draw.cz = z; } closeDlg(); toast(`📍 Cámara en ${(DINFO[id] && DINFO[id].n) || id}`); return ''; }
              ])
            });
            return '';
          }, 'pri'],
          [BLK ? '💡 Restaurar Electricidad' : '⚡ Provocar Apagón + Avería Poste', () => {
            if (BLK) { BLK = false; BLK_EV = null; return '💡 Electricidad restaurada.'; }
            if (typeof triggerBlackout === 'function') triggerBlackout('brigade');
            return '⚡ Apagón provocado en el poste más cercano.';
          }],
          [S.grid.watCut ? '💧 Restaurar Agua' : '💧 Cortar Agua en la Isla', () => {
            S.grid.watCut = S.grid.watCut ? 0 : 1;
            return S.grid.watCut ? '💧 Corte de agua activado.' : '💧 Suministro de agua restaurado.';
          }],
          [S.grid.netCut ? '📡 Restaurar Internet' : '📡 Cortar Internet (CERORED)', () => {
            S.grid.netCut = S.grid.netCut ? 0 : 1;
            return S.grid.netCut ? '📡 Red CERORED cortada.' : '📡 Red CERORED restaurada.';
          }],
          [RAIN > .2 ? '☀️ Despejar Clima (Sol)' : '🌧️ Activar Lluvia Tropical', () => {
            rainT = RAIN > .2 ? 0 : .85;
            return rainT > 0 ? '🌧️ Lluvia activada.' : '☀️ Cielo despejado.';
          }],
          ['⏩ Avanzar +2 Horas', () => { if (typeof adv === 'function') adv(120); return `🕒 Hora actual: ${Math.floor(S.t / 60)}:00`; }],
          ['🧬 Inspector WORLD_NEXUS (Emergencia)', () => { if (typeof WORLD_NEXUS !== 'undefined') WORLD_NEXUS.openInspectorDlg(); return ''; }, 'pri'],
          ['➕ Spawnear NPC / Vehículo / Basura', () => {
            show({
              n: '➕ Spawner Sandbox', modal: 1,
              o: () => [
                ['🧑 Spawnear NPC Vecino aquí', () => { AM.push({ t:'stand', n:'Vecino Sandbox', x:pl.x + 2, z:pl.z, hx:pl.x + 2, hz:pl.z, sp:1.5, c:'#38bdf8', fx:1, say:'¡Probando vida en Isla Cero!', vis:1, k:500 + AM.length, L:{ h:80, e:80, hp:100, m:50, d:0, inc:.02, nx:0, errCd:30, gl:null } }); if(typeof NPC_SETTLEMENTS!=='undefined')NPC_SETTLEMENTS.assignNpc(AM[AM.length-1]); return '🧑 NPC spawneado.'; }],
                ['🗑️ Spawnear Zafacón Desbordado', () => { ensure().trash.bins.push({ id:'sb_bin_' + Date.now(), x:pl.x + 2, z:pl.z, dist:distAt(pl.x, pl.z), n:'Zafacón Sandbox', fill:95 }); return '🗑️ Zafacón lleno spawneado.'; }],
                ['🚗 Spawnear Carro Estacionado (Sin seguro)', () => { TR.push({ ax:'x', dir:1, t:'car', c:'#e63946', x:pl.x + 2.5, z:pl.z, len:3.8, wd:1.7, v:0, sp:6, st:'parked', locked:false, keysInside:true, alarm:false, k:550 + TR.length }); return '🚗 Carro estacionado spawneado.'; }],
                ['← Volver al Panel Sandbox', () => { this.openTools(); return ''; }, 'cls']
              ]
            });
            return '';
          }],
          ['🚪 Salir de Modo Sandbox', () => { this.exit(); return ''; }, 'dng']
        ]
      }, 'Modo observador sin jugador. Usa WASD/Joystick para recorrer los 10 distritos.');
    }
  };

  function init() {
    if (booted) return;
    booted = true;
    ensure();
    sanitizeWorldProps();
    populateDistricts();
    ensureAllUBoxes();
    upgradeInteriors();
    spawnTransitAndGarbage();
  }

  init();

  return {
    UNIONS, BETTA_BREEDS, EXTRA_FLOORS, SANDBOX,
    ensure, init, tick, nearExtra, drawWorldExtras, sanitizeWorldProps, populateDistricts,
    vaultOpts, registerOpts, vitrinaOpts, trashBinOpts, supplierOpts,
    bettaTankOpts, bettaClubOpts, runBettaMatch,
    openDomino, playDominoTile, passDomino,
    transitOpts, exitTransit, npcVehDlg, stealNpcVeh, forceNpcVehLock,
    isRidingTransit: () => !!ridingTransit,
    getRidingTransit: () => ridingTransit
  };
})();
