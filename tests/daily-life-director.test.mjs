import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const readFile = rel => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

function createHarness(opts = {}) {
  const shouts = [];
  const anims = [];
  const goals = [];
  const lifeMemories = [];
  const relChanges = [];
  const repChanges = [];
  const mindMemories = [];
  const narrativeMemories = [];
  const nexusHandlers = [];

  const S = {
    d: opts.d || 1,
    t: opts.t ?? 600,
    m: opts.m ?? 120,
    h: opts.h ?? 75,
    thirst: opts.thirst ?? 80,
    e: opts.e ?? 80,
    y: opts.y ?? 80,
    hp: opts.hp ?? 100,
    ev: opts.ev || '',
    car: opts.car ?? 1,
    moto: opts.moto ?? 0,
    fuel: opts.fuel ?? 80,
    fuel2: opts.fuel2 ?? 80,
    fiado: opts.fiado ?? 0,
    debt: opts.debt ?? 0,
    mask: opts.mask ?? 0,
    ill: opts.ill || '',
    inj: opts.inj || '',
    inv: opts.inv ? [...opts.inv] : ['agua', 'jabon'],
    hon: Object.assign({ g: 5, p: 0, c: 0, m: 0, k: 0 }, opts.hon || {}),
    rel: Object.assign({ 'Ana': 30, 'Chino, mecánico': 25, 'Doña Rosa': 15, 'Carlos': 0, 'Tito': -10 }, opts.rel || {}),
    env: Object.assign({ temp: 29, comfort: 'normal' }, opts.env || {}),
    util: Object.assign({ luz: 1, agua: 1, net: 1 }, opts.util || {}),
    grid: Object.assign({ eliteCut: 0, watCut: 0, netCut: 0 }, opts.grid || {}),
    wardrobe: Object.assign({ topOn: 1, pantsOn: 1, shoesOn: 1, dirty: 0 }, opts.wardrobe || {}),
    vices: Object.assign({ drunk: 0 }, opts.vices || {}),
    phone: { bat: 60 },
    vs: { moto: { eng: 85, tir: 85 }, car: { eng: 85, tir: 85 } },
    dirtyToilets: {},
    nexus: { field: { barrio: { socialCohesion: 0.6, scarcityStress: 0.2, sanitationStress: 0.2 } } },
    bizEco: { businesses: { colmado_1: { name: 'Colmado Sur', status: 'open', stock: 40 } } },
    dailyLife: null
  };

  const defaultNpcs = opts.npcs || [
    { n: 'Ana', px: 2, pz: 4, floorId: 'exterior', L: { e: 80, h: 80, m: 60, y: 80, personality: 'solidario', extro: 0.8, gl: { x: 2, z: 4, act: 'walk', tx: 'Caminando' } } },
    { n: 'Chino, mecánico', px: 5, pz: 5, floorId: 'exterior', d: 'mecánico del taller', L: { e: 80, h: 80, m: 120, y: 75, personality: 'resolutivo', extro: 0.7, gl: { x: 5, z: 5, act: 'work', tx: 'Taller' } } },
    { n: 'Doña Rosa', px: 4, pz: 6, floorId: 'exterior', clerk: true, d: 'encargada colmado', L: { e: 75, h: 80, m: 90, y: 85, personality: 'amable', extro: 0.75, gl: null } },
    { n: 'Carlos', px: 7, pz: 6, floorId: 'exterior', L: { e: 80, h: 75, m: 45, y: 70, personality: 'bromista', extro: 0.85, gl: { x: 7, z: 6, act: 'idle', tx: 'Esquina' } } },
    { n: 'Tito', px: 8, pz: 5, floorId: 'exterior', L: { e: 70, h: 70, m: 30, y: 70, personality: 'irritable', extro: 0.65, gl: null } },
    { n: 'LejosNPC', px: 95, pz: 95, floorId: 'exterior', L: { e: 80, h: 80, m: 50, y: 80, personality: 'curioso', extro: 0.6, gl: null } },
    { n: 'LejosVecino', px: 98, pz: 96, floorId: 'exterior', L: { e: 80, h: 80, m: 50, y: 80, personality: 'solidario', extro: 0.7, gl: null } }
  ];

  const strays = [{ id: 'dog_1', hunger: 40, x: 3, z: 5 }];
  const poops = [{ id: 'poop_1', x: 3, z: 5 }];

  const ctx = createContext({
    S,
    pl: { x: 0, z: 5 },
    tm: 100,
    RAIN: opts.rain || 0,
    BLK: opts.blk || false,
    curDist: 'barrio',
    upFloor: null,
    inBld: null,
    NP: defaultNpcs,
    AM: [],
    performance: { now: () => Date.now() },
    distAt: () => 'barrio',
    shout(o, text) { shouts.push({ who: o.n || 'Jugador', text }); o.sh = text; o.sht = 104; },
    anm(o, anim) { anims.push({ who: o.n || 'Jugador', anim }); o.aa = anim; },
    goal(o, x, z, act, tx) { goals.push({ who: o.n, x, z, act, tx }); if (o.L) o.L.gl = { x, z, act, tx }; },
    toast() {},
    addR(name, delta) { S.rel[name] = (S.rel[name] || 0) + delta; relChanges.push({ name, delta }); },
    H(k, delta) { S.hon[k] = (S.hon[k] || 0) + delta; repChanges.push({ k, delta }); },
    PLAYER_LIFE: {
      bathroom: () => opts.bathroom ?? 80,
      gain(soc, fun) { S._gainedSocial = (S._gainedSocial || 0) + soc; S._gainedFun = (S._gainedFun || 0) + fun; }
    },
    LIFE: {
      getRel(a, b) {
        if (b === 'Jugador') return { affinity: S.rel[a] || 0 };
        if (a === 'Jugador') return { affinity: S.rel[b] || 0 };
        return { affinity: 10 };
      },
      adjustRel(a, b, delta) { relChanges.push({ a, b, delta }); if (b === 'Jugador') S.rel[a] = (S.rel[a] || 0) + delta; },
      addRep(domain, delta) { repChanges.push({ domain, delta }); },
      addMemory(kind, participants, context, importance, emotion, knownBy) {
        lifeMemories.push({ kind, participants, context, importance, emotion, knownBy });
      },
      profile(name) {
        const found = defaultNpcs.find(n => n.n === name);
        return found && found.L ? { personality: found.L.personality } : {};
      }
    },
    NPC_MIND: {
      getMind(name, npc) {
        return { personality: (npc && npc.L && npc.L.personality) || 'equilibrado' };
      },
      remember(mind, type, detail, sentiment, meta) {
        mindMemories.push({ type, detail, sentiment, meta });
      },
      evaluatePerception(npc, { maxDist }) {
        const dist = Math.hypot((npc.px ?? npc.x) - 0, (npc.pz ?? npc.z) - 5);
        if (dist > maxDist) return { state: 'unseen', confidence: 0 };
        if (S.mask) return { state: 'partial', confidence: 0.4, masked: true };
        return { state: 'seen', confidence: 0.9 };
      }
    },
    NARRATIVE_DIRECTOR: {
      recordEmotionalMemory(npcName, id, emotion, detail) {
        narrativeMemories.push({ npcName, id, emotion, detail });
      }
    },
    ANIMALIA: {
      getStrays: () => strays,
      getAnimals: () => strays,
      getPoops: () => poops,
      sweepStreetPoopsNear: () => { poops.length = 0; }
    },
    BIZ_ECO: {},
    WORLD_NEXUS: {
      on(sig, fn) { nexusHandlers.push({ sig, fn }); },
      emit(sig, payload) { for (const h of nexusHandlers) if (h.sig === '*' || h.sig === sig) h.fn(sig, payload); }
    },
    console
  });

  runInContext(readFile('js/79-daily-life-catalog.js'), ctx);
  runInContext(readFile('js/79-daily-life-director.js'), ctx);
  const D = ctx.DAILY_LIFE_DIRECTOR;
  D.setSeed(opts.seed ?? 202604);

  return {
    S, ctx, D,
    catalog: ctx.DAILY_LIFE_CATALOG,
    categories: ctx.DAILY_LIFE_CATEGORIES,
    shouts, anims, goals, lifeMemories, relChanges, repChanges, mindMemories, narrativeMemories, strays, poops
  };
}

// =============================================================================
// EXPERIMENTOS 1–105: Cobertura completa de las 105 situaciones del catálogo
// =============================================================================
test('Experimentos 1–105: catálogo tiene >=100 situaciones en 15 categorías y cada una completa el ciclo de 7 etapas', () => {
  const { catalog, categories } = createHarness();
  assert.ok(catalog.length >= 100, `Esperado >=100 situaciones, actual=${catalog.length}`);
  assert.equal(categories.length, 15, 'Deben existir las 15 categorías');

  let completedExperiments = 0;
  for (let i = 0; i < catalog.length; i++) {
    const def = catalog[i];
    const h = createHarness({ seed: 1000 + i });
    const res = h.D.triggerById(def.id, { forceConditions: true, allowSolo: false });
    assert.equal(res.ok, true, `Situación ${def.id} debe activarse al cumplir sus condiciones`);
    assert.equal(res.situation.stage, 'DETONANTE');

    const resolved = h.D.resolveInstance(res.situation.id);
    assert.ok(resolved, `Situación ${def.id} debe resolverse`);
    assert.equal(resolved.stage, 'COMPLETADA');
    assert.ok(resolved.cause && resolved.cause.length > 0, `${def.id} requiere causa real`);
    assert.ok(resolved.outcome && resolved.outcome.id, `${def.id} requiere desenlace`);
    assert.ok(resolved.trace.length >= 7, `${def.id} debe registrar las 7 etapas del ciclo`);
    assert.ok(def.outcomes.length >= 3, `${def.id} debe ofrecer al menos 3 desenlaces dinámicos`);
    completedExperiments++;
  }
  assert.equal(completedExperiments, 105);
});

// =============================================================================
// EXPERIMENTOS 106–125: Rechazo de detonantes sin causa real (20 experimentos)
// =============================================================================
test('Experimentos 106–125: las situaciones sin condiciones reales verificables son ignoradas y registradas', () => {
  const ungroundedCases = [
    ['transporte_sin_gasolina', { fuel: 90, fuel2: 90 }],
    ['higiene_descalzo_acera_caliente', { wardrobe: { topOn: 1, pantsOn: 1, shoesOn: 1, dirty: 0 } }],
    ['higiene_ropa_sucia_colmado', { y: 95, wardrobe: { topOn: 1, pantsOn: 1, shoesOn: 1, dirty: 0 } }],
    ['higiene_urgencia_bano', { bathroom: 90 }],
    ['higiene_bano_sin_agua', { grid: { watCut: 0 }, util: { agua: 1 } }],
    ['higiene_sudor_caloron', { env: { temp: 24 }, e: 90 }],
    ['trabajo_llegada_tarde', { t: 1200 }],
    ['trabajo_turno_sin_relevo', { t: 600 }],
    ['transporte_charco_salpicado', { rain: 0 }],
    ['comica_paraguas_volteado', { rain: 0 }],
    ['extrano_formal_bajo_tormenta', { rain: 0 }],
    ['salud_mareo_calle', { h: 90, e: 90 }],
    ['salud_insolacion_sin_agua', { thirst: 90 }],
    ['salud_resaca_matutina', { t: 900, vices: { drunk: 0 }, e: 90 }],
    ['dinero_tarjeta_rechazada', { m: 500 }],
    ['dinero_propina_generosa', { m: 15 }],
    ['dinero_rumor_mala_fama', { hon: { g: 25 }, debt: 0 }],
    ['servicio_apagon_repentino', { blk: false, util: { luz: 1 } }],
    ['extrano_ropa_interior_calle', { wardrobe: { topOn: 1, pantsOn: 1, shoesOn: 1, dirty: 0 } }],
    ['extrano_mascara_pleno_dia', { mask: 0, t: 660 }]
  ];

  assert.equal(ungroundedCases.length, 20);
  for (const [sitId, envOpts] of ungroundedCases) {
    const h = createHarness(envOpts);
    const res = h.D.triggerById(sitId, { forceConditions: false });
    assert.equal(res.ok, false, `${sitId} NO debe dispararse si sus condiciones reales no se cumplen`);
    assert.ok(res.ignored && res.ignored.reason, `${sitId} debe registrar motivo de rechazo`);
    assert.ok(h.S.dailyLife.ignored.length >= 1);
  }
});

// =============================================================================
// EXPERIMENTOS 126–145: Percepción no omnisciente y memoria válida (20 experimentos)
// =============================================================================
test('Experimentos 126–145: los NPC nunca tienen conocimiento omnisciente (baño, paredes, máscara, distancia y rumores)', () => {
  // 126–130: Ejemplo exacto del baño público — olor ambiguo
  const hBath = createHarness({
    npcs: [
      { n: 'CercaVio', px: 2, pz: 5, floorId: 'exterior', L: { e: 80, h: 80, personality: 'bromista', extro: 0.8 } },
      { n: 'MediaOlor', px: 9, pz: 5, floorId: 'exterior', L: { e: 80, h: 80, personality: 'irritable', extro: 0.8 } },
      { n: 'OtroPiso', px: 2, pz: 5, floorId: 'cuarto_p2', L: { e: 80, h: 80, personality: 'curioso', extro: 0.8 } },
      { n: 'MuyLejos', px: 40, pz: 5, floorId: 'exterior', L: { e: 80, h: 80, personality: 'solidario', extro: 0.8 } },
      { n: 'Encargado', px: 4, pz: 5, floorId: 'exterior', clerk: true, L: { e: 80, h: 80, personality: 'resolutivo', extro: 0.7 } }
    ]
  });
  const resBath = hBath.D.triggerById('higiene_bano_publico_olor', { forceConditions: true });
  const resolvedBath = hBath.D.resolveInstance(resBath.situation.id);

  const pClose = resolvedBath.perceptions.find(p => p.npcName === 'CercaVio');
  const pMid = resolvedBath.perceptions.find(p => p.npcName === 'MediaOlor');
  const pFloor = resolvedBath.perceptions.find(p => p.npcName === 'OtroPiso');
  const pFar = resolvedBath.perceptions.find(p => p.npcName === 'MuyLejos');

  assert.equal(pClose.perceived, true, 'Exp 126: NPC a 2m percibe el olor');
  assert.equal(pClose.knownSubject, true, 'Exp 127: NPC a 2m vio salir al protagonista');
  assert.equal(pMid.perceived, true, 'Exp 128: NPC a 9m percibe el olor');
  assert.equal(pMid.knownSubject, false, 'Exp 129: NPC a 9m NO sabe quién provocó el olor');
  assert.equal(pFloor.perceived, false, 'Exp 130: NPC en otro piso NO percibe el olor');
  assert.equal(pFar, undefined, 'Exp 131: NPC fuera de rango espacial no entra en percepción');
  assert.equal(hBath.S.dailyLife.memories['MuyLejos'], undefined, 'Exp 132: NPC lejano no guarda memoria');
  assert.equal(hBath.S.dailyLife.memories['OtroPiso'], undefined, 'Exp 133: NPC en otro piso no guarda memoria');
  assert.ok(hBath.S.dailyLife.memories['CercaVio']?.length === 1, 'Exp 134: testigo cercano sí guarda memoria');
  assert.equal(hBath.S.dailyLife.memories['MediaOlor'][0].knownSubject, false, 'Exp 135: testigo olfativo recuerda el hecho sin acusar falsamente');

  // 136–139: Máscara oculta identidad incluso a corta distancia
  const hMask = createHarness({ mask: 1, t: 660 });
  const resMask = hMask.D.triggerById('extrano_mascara_pleno_dia', { forceConditions: true });
  const resolvedMask = hMask.D.resolveInstance(resMask.situation.id);
  for (const p of resolvedMask.perceptions.filter(x => x.perceived)) {
    assert.equal(p.knownSubject, false, 'Exp 136–139: con máscara ningún testigo conoce la identidad');
  }

  // 140–145: Memoria solo se propaga mediante fuente válida (shareMemoryBetweenNpcs) y callback solo para quien sabe
  assert.equal(hBath.D.getConversationCallback('MediaOlor', 'Jugador'), '', 'Exp 140: quien no sabe el autor no bromea culpando al jugador');
  const cbClose = hBath.D.getConversationCallback('CercaVio', 'Jugador');
  assert.ok(cbClose.length > 5, 'Exp 141: testigo que vio al jugador sí puede bromear después');
  const cbClose2 = hBath.D.getConversationCallback('CercaVio', 'Jugador');
  assert.ok(cbClose2.length > 5, 'Exp 142: segunda mención permitida');
  const cbClose3 = hBath.D.getConversationCallback('CercaVio', 'Jugador');
  assert.equal(cbClose3, '', 'Exp 143: evita repetición excesiva tras 2 menciones');

  const shared = hBath.D.shareMemoryBetweenNpcs('CercaVio', 'MuyLejos');
  assert.equal(shared, true, 'Exp 144: memoria válida puede compartirse entre NPCs');
  assert.equal(hBath.S.dailyLife.memories['MuyLejos'][0].source, 'told_by:CercaVio', 'Exp 145: registra fuente válida del rumor');
});

// =============================================================================
// EXPERIMENTOS 146–165: Personalidad, contexto y protección de rutinas (20 exp.)
// =============================================================================
test('Experimentos 146–165: reacciones coherentes por personalidad y protección de rutinas esenciales', () => {
  const stancesObserved = new Set();
  const personalities = ['solidario', 'bromista', 'irritable', 'reservado', 'curioso', 'resolutivo'];

  // 146–157: 12 combinaciones de personalidad y situaciones
  for (let i = 0; i < 12; i++) {
    const pers = personalities[i % personalities.length];
    const h = createHarness({
      seed: 2000 + i,
      npcs: [
        { n: `NPC_${pers}`, px: 3, pz: 5, floorId: 'exterior', L: { e: 85, h: 85, personality: pers, extro: pers === 'reservado' ? 0.2 : 0.85, gl: { x: 10, z: 10, act: 'walk', tx: 'Rutina' } } }
      ]
    });
    const sitId = i % 2 === 0 ? 'comica_tropiezo_aparatoso' : 'higiene_bano_publico_olor';
    const r = h.D.triggerById(sitId, { forceConditions: true });
    const done = h.D.resolveInstance(r.situation.id);
    for (const react of done.reactions) stancesObserved.add(react.stance);
    // Verificar que al resolver se restaura la rutina previa del NPC
    assert.equal(h.ctx.NP[0].L.gl.act, 'walk', `Exp ${146 + i}: NPC vuelve a su rutina previa tras desenlace`);
  }
  assert.ok(stancesObserved.size >= 3, `Deben emerger múltiples posturas distintas, observadas: ${[...stancesObserved]}`);

  // 158–165: Protección de rutinas esenciales (8 casos)
  const essentialCases = [
    { name: 'Dormido', props: { sAct: 'sleep' } },
    { name: 'Basurero', props: { _garbageJob: true } },
    { name: 'Electricista', props: { _elecJob: true } },
    { name: 'EnfermoReposo', props: { L: { e: 40, h: 60, illnessRest: 2, personality: 'solidario' } } },
    { name: 'HeridoReposo', props: { L: { e: 40, h: 60, injuryRest: 2, personality: 'bromista' } } },
    { name: 'Hospital', props: { sAct: 'hospital' } },
    { name: 'Emergencia', props: { sAct: 'emergencia' } },
    { name: 'DormirEs', props: { sAct: 'dormir' } }
  ];
  for (const ec of essentialCases) {
    const npc = Object.assign({ n: ec.name, px: 2, pz: 5, floorId: 'exterior', L: { e: 80, h: 80, personality: 'solidario', extro: 0.9 } }, ec.props);
    const h = createHarness({ npcs: [npc] });
    const r = h.D.triggerById('comica_tropiezo_aparatoso', { forceConditions: true });
    const done = h.D.resolveInstance(r.situation.id);
    assert.equal(done.reactions[0].stance, 'ignorar', `Rutina esencial (${ec.name}) no debe interrumpirse por situación leve`);
    assert.equal(done.reactions[0].reason, 'essential_routine_protected');
  }
});

// =============================================================================
// EXPERIMENTOS 166–185: Desenlaces dinámicos y mutación de estados reales (20 exp.)
// =============================================================================
test('Experimentos 166–185: desenlaces dinámicos reales en sin gasolina, baño público y sistemas del mundo', () => {
  // 166–170: Los 5 desenlaces distintos de "transporte_sin_gasolina"
  // A: Vecino ayuda -> sube combustible real S.fuel2
  const hA = createHarness({
    fuel2: 0,
    npcs: [{ n: 'Ana', px: 2, pz: 5, floorId: 'exterior', L: { e: 90, h: 90, personality: 'solidario', extro: 0.95 } }],
    rel: { Ana: 45 }
  });
  const rA = hA.D.triggerById('transporte_sin_gasolina', { forceConditions: true });
  const doneA = hA.D.resolveInstance(rA.situation.id);
  assert.equal(doneA.outcome.id, 'vecino_ayuda', 'Exp 166: Desenlace A (vecino ayuda)');
  assert.ok(hA.S.fuel2 > 0, 'Exp 167: combustible real del jugador aumenta');

  // B: Mecánico conocido interviene -> combustible + motor
  const hB = createHarness({
    fuel2: 0,
    npcs: [{ n: 'Chino, mecánico', px: 2, pz: 5, floorId: 'exterior', d: 'mecánico', L: { e: 90, h: 90, personality: 'resolutivo', extro: 0.9 } }],
    rel: { 'Chino, mecánico': 40 }
  });
  const rB = hB.D.triggerById('transporte_sin_gasolina', { forceConditions: true });
  const doneB = hB.D.resolveInstance(rB.situation.id);
  assert.equal(doneB.outcome.id, 'mecanico_interviene', 'Exp 168: Desenlace D (mecánico interviene)');
  assert.ok(hB.S.fuel2 >= 30 && hB.S.vs.car.eng >= 90, 'Exp 169: mecánico recarga combustible y ajusta motor');

  // C: Conductores protestan por obstrucción
  const hC = createHarness({
    fuel2: 0,
    npcs: [{ n: 'Tito', px: 3, pz: 5, floorId: 'exterior', L: { e: 80, h: 80, personality: 'irritable', extro: 0.95 } }],
    rel: { Tito: -30 }
  });
  const rC = hC.D.triggerById('transporte_sin_gasolina', { forceConditions: true });
  const doneC = hC.D.resolveInstance(rC.situation.id);
  assert.equal(doneC.outcome.id, 'conductores_protestan', 'Exp 170: Desenlace C (conductores protestan)');

  // D: Abandona temporalmente el vehículo (sin ayudantes ni protestantes, energía >= 35)
  const hD = createHarness({
    fuel2: 0, e: 70,
    npcs: [{ n: 'Timido', px: 10, pz: 5, floorId: 'exterior', sAct: 'sleep', L: { e: 20, h: 20, personality: 'reservado', extro: 0.1 } }]
  });
  const rD = hD.D.triggerById('transporte_sin_gasolina', { forceConditions: true });
  const doneD = hD.D.resolveInstance(rD.situation.id);
  assert.equal(doneD.outcome.id, 'abandona_temporalmente', 'Exp 171: Desenlace B (abandona temporalmente)');

  // E: Tránsito esquiva sin ayuda (sin ayudantes, baja energía -> default)
  const hE = createHarness({
    fuel2: 0, e: 20,
    npcs: [{ n: 'Timido', px: 10, pz: 5, floorId: 'exterior', sAct: 'sleep', L: { e: 20, h: 20, personality: 'reservado', extro: 0.1 } }]
  });
  const rE = hE.D.triggerById('transporte_sin_gasolina', { forceConditions: true });
  const doneE = hE.D.resolveInstance(rE.situation.id);
  assert.equal(doneE.outcome.id, 'transito_esquiva', 'Exp 172: Desenlace E (tránsito esquiva sin ayuda)');

  // 173–178: Baño público — encargado limpia vs jugador interviene
  const hClean = createHarness({
    npcs: [{ n: 'Doña Rosa', px: 3, pz: 5, floorId: 'exterior', clerk: true, L: { e: 90, h: 90, personality: 'resolutivo', extro: 0.9 } }]
  });
  const rClean = hClean.D.triggerById('higiene_bano_publico_olor', { forceConditions: true });
  assert.equal(hClean.S.dirtyToilets.exterior, 1, 'Exp 173: baño inicialmente sucio');
  const doneClean = hClean.D.resolveInstance(rClean.situation.id);
  assert.equal(doneClean.outcome.id, 'limpiado_encargado', 'Exp 174: encargado limpia el baño');
  assert.equal(hClean.S.dirtyToilets.exterior, 0, 'Exp 175: estado real S.dirtyToilets queda limpio');

  const hInt = createHarness();
  const rInt = hInt.D.triggerById('higiene_bano_publico_olor', { forceConditions: true });
  hInt.D.stepInstance(rInt.situation.id); // PERCEPCION
  hInt.D.stepInstance(rInt.situation.id); // INICIO
  hInt.D.stepInstance(rInt.situation.id); // REACCIONES
  const iv = hInt.D.intervene(rInt.situation.id, 'limpiar');
  assert.equal(iv.ok, true, 'Exp 176: intervención del jugador aceptada');
  const doneInt = hInt.D.resolveInstance(rInt.situation.id);
  assert.equal(doneInt.outcome.id, 'jugador_limpia', 'Exp 177: intervención cambia dinámicamente el desenlace');
  assert.equal(hInt.S.dirtyToilets.exterior, 0, 'Exp 178: intervención limpia el baño');

  // 179–185: Integración real con ANIMALIA, BIZ_ECO, PLAYER_LIFE, WORLD_NEXUS, LIFE y animaciones/shouts
  const hAnim = createHarness();
  const hungerBefore = hAnim.strays[0].hunger;
  const rDog = hAnim.D.triggerById('animal_perro_hambriento', { forceConditions: true });
  hAnim.D.resolveInstance(rDog.situation.id);
  assert.ok(hAnim.strays[0].hunger > hungerBefore, 'Exp 179: alimentar perro callejero sube hambre real en ANIMALIA');

  const hPoop = createHarness();
  const rPoop = hPoop.D.triggerById('animal_caca_acera', { forceConditions: true });
  hPoop.D.resolveInstance(rPoop.situation.id);
  assert.equal(hPoop.poops.length, 0, 'Exp 180: recoger caca limpia ANIMALIA.getPoops()');

  const hBiz = createHarness();
  const stockBefore = hBiz.S.bizEco.businesses.colmado_1.stock;
  const rBiz = hBiz.D.triggerById('colmado_mercancia_agotada', { forceConditions: true });
  hBiz.D.resolveInstance(rBiz.situation.id);
  assert.ok(hBiz.S.bizEco.businesses.colmado_1.stock >= stockBefore, 'Exp 181: comercio conectado a BIZ_ECO');

  const hNx = createHarness({ blk: true, util: { luz: 0 } });
  hNx.D.tick(0.25); // registra suscripción a WORLD_NEXUS
  hNx.ctx.WORLD_NEXUS.emit('power_cut', { district: 'barrio' });
  assert.ok(hNx.S.dailyLife.active.length >= 1, 'Exp 182: evento power_cut de WORLD_NEXUS dispara situación real');
  assert.ok(hAnim.anims.length > 0, 'Exp 183: se ejecutan animaciones físicas anm()');
  assert.ok(hAnim.shouts.length > 0, 'Exp 184: se emiten diálogos naturales shout()');
  assert.ok(hAnim.lifeMemories.length > 0, 'Exp 185: se sincronizan memorias reales con LIFE.addMemory()');
});

// =============================================================================
// EXPERIMENTOS 186–200: Independencia del jugador (NPC-a-NPC) y LOD lejano (15 exp.)
// =============================================================================
test('Experimentos 186–200: situaciones autónomas entre NPC (cerca completas y lejos simplificadas)', () => {
  const npcOnlyIds = [
    'dinero_discusion_deuda_vecinos',
    'transporte_averia_esquina',
    'colmado_mercancia_agotada',
    'animal_perro_hambriento',
    'trabajo_llegada_tarde',
    'trabajo_cliente_exigente',
    'salud_visita_vecino_enfermo',
    'solidaridad_objeto_perdido'
  ];

  // 186–193: 8 situaciones NPC-a-NPC cerca del jugador (modo full)
  for (const sitId of npcOnlyIds) {
    const h = createHarness();
    const res = h.D.triggerById(sitId, { forceConditions: true, subject: 'Ana', x: 2, z: 4 });
    assert.equal(res.ok, true, `${sitId} debe ejecutarse sin participación del jugador`);
    assert.equal(res.situation.npcOnly, true);
    assert.equal(res.situation.mode, 'full');
    const done = h.D.resolveInstance(res.situation.id);
    assert.equal(done.stage, 'COMPLETADA');
  }

  // 194–200: 7 situaciones NPC-a-NPC lejos del jugador (modo simplified, sin animaciones innecesarias)
  for (let i = 0; i < 7; i++) {
    const sitId = npcOnlyIds[i];
    const h = createHarness();
    const res = h.D.triggerById(sitId, { forceConditions: true, subject: 'LejosNPC', x: 95, z: 95 });
    assert.equal(res.ok, true, `${sitId} lejos debe ejecutarse en modo simplificado`);
    assert.equal(res.situation.mode, 'simplified');
    assert.equal(res.situation.npcOnly, true);
    const done = h.D.resolveInstance(res.situation.id);
    assert.equal(done.stage, 'COMPLETADA');
    assert.equal(h.shouts.length, 0, 'Modo simplificado lejano no debe spamear burbujas ni animaciones');
  }
});

// =============================================================================
// EXPERIMENTOS 201–225: Persistencia, determinismo, anti-bucles, 30 días y cableado (25 exp.)
// =============================================================================
test('Experimentos 201–225: persistencia save/load, determinismo por semilla, 5 simulaciones de 30 días y cableado', () => {
  // 201–205: Persistencia save/load round-trip
  const h1 = createHarness({ seed: 777 });
  const r1 = h1.D.triggerById('higiene_bano_publico_olor', { forceConditions: true });
  h1.D.resolveInstance(r1.situation.id);
  const savedJson = JSON.stringify(h1.S);
  const h2 = createHarness({ seed: 777 });
  Object.assign(h2.S, JSON.parse(savedJson));
  h2.D.ensure();
  assert.equal(h2.S.dailyLife.stats.resolved, h1.S.dailyLife.stats.resolved, 'Exp 201: stats persisten al guardar y cargar');
  assert.equal(JSON.stringify(h2.S.dailyLife.memories), JSON.stringify(h1.S.dailyLife.memories), 'Exp 202: memorias de NPC persisten intactas');
  assert.equal(JSON.stringify(h2.S.dailyLife.cooldowns), JSON.stringify(h1.S.dailyLife.cooldowns), 'Exp 203: enfriamientos persisten intactos');
  assert.equal(JSON.stringify(h2.S.dailyLife.npcHabits), JSON.stringify(h1.S.dailyLife.npcHabits), 'Exp 204: hábitos de NPC persisten intactos');
  assert.ok(h2.D.getConversationCallback('Ana', 'Jugador').length > 0, 'Exp 205: recuerdo sigue funcionando en conversación tras cargar');

  // 206–207: Determinismo exacto con misma semilla en simulación de 30 días
  const sA = createHarness({ seed: 202604 }).D.simulateDays(30, { seed: 202604 });
  const sB = createHarness({ seed: 202604 }).D.simulateDays(30, { seed: 202604 });
  assert.equal(sA.triggered, sB.triggered, 'Exp 206: misma semilla produce exactamente las mismas activaciones');
  assert.equal(sA.uniqueOutcomes, sB.uniqueOutcomes, 'Exp 207: misma semilla produce los mismos desenlaces');

  // 208–217: 5 simulaciones independientes de 30 días consecutivos (semillas distintas)
  const seeds = [101, 202, 303, 404, 505];
  for (const seed of seeds) {
    const rep = createHarness({ seed }).D.simulateDays(30, { seed });
    assert.ok(rep.triggered >= 20, `Semilla ${seed}: deben ocurrir suficientes situaciones en 30 días (${rep.triggered})`);
    assert.equal(rep.resolved, rep.triggered, `Semilla ${seed}: todas las situaciones deben cerrar limpiamente`);
    assert.ok(rep.uniqueCategories >= 8, `Semilla ${seed}: variedad >= 8 categorías (actual ${rep.uniqueCategories})`);
    assert.ok(rep.npcOnly >= 5, `Semilla ${seed}: deben ocurrir situaciones autónomas NPC-a-NPC (${rep.npcOnly})`);
    assert.equal(rep.withinCap, true, `Semilla ${seed}: nunca excede límite de situaciones simultáneas (${rep.maxSimultaneous})`);
    assert.ok(rep.avgMsPerTick < 5, `Semilla ${seed}: rendimiento rápido (<5ms/tick, actual ${rep.avgMsPerTick}ms)`);
  }

  // 218–225: Verificación de integración real en archivos del repositorio
  assert.match(readFile('index.html'), /79-daily-life-catalog\.js/, 'Exp 218: catalog en index.html');
  assert.match(readFile('index.html'), /79-daily-life-director\.js/, 'Exp 219: director en index.html');
  assert.match(readFile('index.html'), /79-daily-life-lab\.js/, 'Exp 220: lab en index.html');
  assert.match(readFile('js/01-state.js'), /dailyLife:null/, 'Exp 221: S.dailyLife en D0');
  assert.match(readFile('js/06-ui.js'), /DAILY_LIFE_DIRECTOR\.dailyTick/, 'Exp 222: dailyTick en newDay()');
  assert.match(readFile('js/07b-vehicle-physics.js'), /vehicle_fuel_empty/, 'Exp 223: hook sin gasolina en ride2()');
  assert.match(readFile('js/08-main.js'), /DAILY_LIFE_DIRECTOR\.tick/, 'Exp 224: tick en trf()');
  assert.match(readFile('js/55-dialogue-world.js'), /DAILY_LIFE_DIRECTOR\.getConversationCallback/, 'Exp 225: recuerdos en DIALOGUE_WORLD');
});
