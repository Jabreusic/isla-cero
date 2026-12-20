import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const readFile = rel => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');

function createHarness() {
  const storage = new Map();
  const emittedNexus = [];
  const lifeMemories = [];
  const mindMemories = [];
  const caminoRecords = [];
  const toasts = [];
  const dlgs = [];

  const FLOORS = {
    cuarto_p2: { id: 'cuarto_p2', n: 'Cuarto Barrio Sur', sp: [0, 2.3] },
    pension_palma_p2: { id: 'pension_palma_p2', n: 'Pensión La Palma', sp: [0, 2.3] },
    casa_barrio: { id: 'casa_barrio', n: 'Casa Propia Barrio Sur', sp: [0, 2.2] },
    apto_ciudad: { id: 'apto_ciudad', n: 'Apto Distrito Central', sp: [0, 2.3] },
    lomas_home: { id: 'lomas_home', n: 'Casa Lomas', sp: [0, 2.2] },
    ensanche_apto: { id: 'ensanche_apto', n: 'Apto Ensanche Sur', sp: [0, 2.2] },
    casa_carmen: { id: 'casa_carmen', n: 'Casa de Doña Carmen', sp: [0, 2.0] },
    hotel_p2: { id: 'hotel_p2', n: 'Hotel Sol Dorado', sp: [0, 2.3] }
  };

  // Sample buildings & colliders matching real world layout (doors remain clear)
  const B = [
    { x: -13, z: 11, w: 9, d: 6 },
    { x: -26, z: 34, w: 7.4, d: 5.2 },
    { x: 17, z: 17, w: 9, d: 6.5 },
    { x: -28, z: -88, w: 8, d: 6 },
    { x: -104, z: -12, w: 8, d: 6 },
    { x: 12, z: 70, w: 8, d: 6 },
    { x: 13, z: 33, w: 6.4, d: 5.0 },
    { x: 60, z: -89, w: 12, d: 7 }
  ];
  const CO = B.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, z0: b.z - b.d / 2, z1: b.z + b.d / 2 }));

  const ctx = createContext({
    console,
    Math,
    Date,
    Number,
    String,
    Array,
    Object,
    Set,
    Map,
    JSON,
    URLSearchParams,
    location: { search: '' },
    localStorage: {
      getItem: k => storage.has(k) ? storage.get(k) : null,
      setItem: (k, v) => storage.set(k, String(v))
    },
    document: { getElementById: () => null },
    window: { addEventListener() {} },
    setTimeout: () => 0,
    clearTimeout: () => {},
    FLOORS,
    B,
    CO,
    VH: [],
    pl: { x: 0, z: 6, fx: 1, mv: 0 },
    inBld: null,
    upFloor: null,
    retPos: { x: 0, z: 6 },
    enterFloor(id) {
      const fl = FLOORS[id];
      if (!fl) throw new Error(`Unknown floor ${id}`);
      ctx.upFloor = fl;
      ctx.pl.x = fl.sp[0];
      ctx.pl.z = fl.sp[1];
    },
    spawnMoto() {
      if (!ctx.VH.some(v => v.t === 'moto')) ctx.VH.push({ t: 'moto', x: 9, z: -5 });
    },
    spawnCar() {
      if (!ctx.VH.some(v => v.t === 'car')) ctx.VH.push({ t: 'car', x: -6.5, z: -4.8 });
    },
    show(o, body) { dlgs.push({ o, body }); },
    closeDlg() {},
    toast(m) { toasts.push(m); },
    KNOW_INFO: {
      tarifas_banco: 'Tarifas bancarias',
      diag_elec: 'Diagnóstico eléctrico',
      mecanica_veh: 'Mecánica vehicular',
      rutas_isla: 'Rutas de la isla',
      gestion_inv: 'Gestión de inventario',
      docs_falsos: 'Documentos falsos',
      tramites_muni: 'Trámites municipales',
      precios_isla: 'Precios de la isla'
    },
    HUELLA: {
      ensure() { return ctx.getS().huella; },
      record(t) { ctx.getS().huella.log.unshift(t); }
    },
    EDU: {
      ensure() { return ctx.getS().edu; }
    },
    HOME: {
      ensure() {
        const S = ctx.getS();
        const hs = S.homeSys;
        hs.inited = 1;
        hs.props = hs.props || {};
        if (S.home.ownBarrio) hs.props.casa_barrio = hs.props.casa_barrio || { id: 'casa_barrio', owner: 'Jugador', role: 'owner', keys: true, unlocked: true, issues: [], cleanliness: 100 };
        if (S.home.ownApto) hs.props.apto_ciudad = hs.props.apto_ciudad || { id: 'apto_ciudad', owner: 'Jugador', role: 'owner', keys: true, unlocked: true, issues: [], cleanliness: 100 };
        if (S.rent >= S.d) hs.props.cuarto_p2 = hs.props.cuarto_p2 || { id: 'cuarto_p2', owner: 'Doña Lourdes', role: 'tenant', keys: true, unlocked: true, issues: [], cleanliness: 100 };
        return hs;
      }
    },
    VEH_WORLD: {
      ensure() {
        const S = ctx.getS();
        const vw = S.vehWorld;
        vw.inited = 1;
        vw.units = vw.units || {};
        if (S.moto) vw.units.player_moto = vw.units.player_moto || { id: 'player_moto', model: 'moto', owner: 'Jugador', x: 9, z: -5, dist: 'barrio' };
        if (S.car) vw.units.player_car = vw.units.player_car || { id: 'player_car', model: 'sedan', owner: 'Jugador', x: -6.5, z: -4.8, dist: 'barrio' };
        return vw;
      }
    },
    BIZ_ECO: {
      ensure() { ctx.getS().bizEco.inited = 1; return ctx.getS().bizEco; },
      createBusinessRecord(id, type, name, owner, dist) {
        return { id, type, name, owner, dist, status: 'open', foundedD: 1, cash: 45, invStored: 24, invDisplayed: 12 };
      }
    },
    LIFE: {
      addMemory(kind, participants, context, importance, emotion, knownBy) {
        lifeMemories.push({ kind, participants, context, importance, emotion, knownBy });
      }
    },
    NPC_MIND: {
      getMind(name) {
        const S = ctx.getS();
        S.npcMind.agents[name] = S.npcMind.agents[name] || { name, memories: [] };
        return S.npcMind.agents[name];
      },
      remember(mind, type, detail, sentiment, meta) {
        mind.memories.push({ type, detail, sentiment, meta });
        mindMemories.push({ npc: mind.name, type, detail });
      }
    },
    MI_CAMINO: {
      ensure() {
        const S = ctx.getS();
        S.miCamino = S.miCamino || { version: 1, goals: {}, tracked: null, aspirations: [], personalProject: '', biography: [], bioKeys: [] };
        return S.miCamino;
      },
      record(id, text, day) {
        const mc = ctx.MI_CAMINO.ensure();
        mc.biography.push({ id, d: day, text });
        caminoRecords.push({ id, text, day });
      },
      refresh() {}
    },
    WORLD_NEXUS: {
      emit(signal, payload) { emittedNexus.push({ signal, payload }); }
    },
    NARRATIVE_DIRECTOR: {
      ensure() {
        const S = ctx.getS();
        S.narrative = S.narrative || { version: 1, chronicle: [] };
        return S.narrative;
      }
    },
    DAILY_LIFE_DIRECTOR: {
      ensure() {
        const S = ctx.getS();
        S.dailyLife = S.dailyLife || { version: 1, seed: 1, rngState: 1, active: [], history: [], ignored: [] };
        return S.dailyLife;
      }
    },
    CERO_ENCOUNTER_DIRECTOR: {
      ensure() { const S = ctx.getS(); S.crucesDeCero = S.crucesDeCero || { version: 2, records: {}, activeSpawnIds: [] }; return S.crucesDeCero; },
      syncWorldActors() { ctx.getS().crucesDeCero.synced = true; }
    },
    PHYS: {
      totalDebt() {
        const S = ctx.getS();
        const loans = (S.phys && Array.isArray(S.phys.loans) ? S.phys.loans : [])
          .reduce((a, l) => a + (l && l.status !== 'pagado' ? (Number(l.remaining) || 0) : 0), 0);
        return Math.round((Number(S.debt) || 0) + loans);
      }
    }
  });

  runInContext(readFile('js/01-state.js'), ctx);
  // Override distAt with full 10+ district bounds matching 28-world-expansion.js
  runInContext(`
    distAt = (x, z) => {
      if (x < -38) return z < -112 ? 'parque_magico' : (z < -38 ? 'valle_verde' : (z < 38 ? 'lomas_oeste' : 'mirador_oeste'));
      if (x < 38) return z < -112 ? 'centro_norte' : (z < -38 ? 'ciudad' : (z < 38 ? 'barrio' : 'ensanche_sur'));
      return z < -112 ? 'bahia_norte' : (z < -38 ? 'playa' : (z < 38 ? 'puerto' : 'parque_ind_sur'));
    };
  `, ctx);
  runInContext(readFile('js/80-initial-life-director.js'), ctx);
  runInContext('this.D0 = D0; this.INITIAL_LIFE_DIRECTOR = INITIAL_LIFE_DIRECTOR; this.save = save; this.getS = () => S;', ctx);

  function resetState() {
    runInContext('S = JSON.parse(JSON.stringify(D0)); VH.length = 0; upFloor = null; inBld = null; pl.x = 0; pl.z = 6;', ctx);
  }

  return { ctx, storage, emittedNexus, lifeMemories, mindMemories, caminoRecords, toasts, dlgs, resetState };
}

test('D0 has zero automatic Mikey debt and supports reproducible seeded generation', () => {
  const { ctx } = createHarness();
  assert.equal(ctx.D0.debt, 0, 'D0.debt must default to 0 (no forced Mikey debt)');

  const planA = ctx.INITIAL_LIFE_DIRECTOR.generateLifePlan({ mode: 'random', seed: 'isla-cero-2041' });
  const planB = ctx.INITIAL_LIFE_DIRECTOR.generateLifePlan({ mode: 'random', seed: 'isla-cero-2041' });
  assert.deepEqual(planA, planB, 'Identical seed must produce identical life plan');

  // Mechanic trajectory produces multiple distinct coherent variants across seeds
  const mecVariants = new Set();
  for (let i = 1; i <= 80; i++) {
    const p = ctx.INITIAL_LIFE_DIRECTOR.generateLifePlan({ mode: 'custom', trajectoryId: 'mecanico', seed: `mec_${i}` });
    mecVariants.add(p.variantId);
  }
  assert.ok(mecVariants.size >= 4, `Expected >=4 mechanic variants, got ${mecVariants.size}: ${[...mecVariants].join(', ')}`);
});

test('550 new games across seeds: diversity, districts, economy, debt, housing, jobs, coherence, spawn accessibility, and campaign', () => {
  const { ctx, resetState } = createHarness();
  const ILD = ctx.INITIAL_LIFE_DIRECTOR;

  const stats = {
    total: 550,
    trajectories: new Set(),
    variants: new Set(),
    districts: {},
    openingEvents: new Set(),
    perspectives: new Set(),
    withDebt: 0,
    withoutDebt: 0,
    withMikeyDebt: 0,
    withLegalDebt: 0,
    withHousing: 0,
    withoutHousing: 0,
    withOwnedHome: 0,
    withRentedHome: 0,
    withJob: 0,
    withoutJob: 0,
    withBusiness: 0,
    withVehicle: 0,
    minCash: Infinity,
    maxCash: -Infinity,
    minBank: Infinity,
    maxBank: -Infinity,
    carmenHardcodedCount: 0,
    blockedSpawns: 0,
    contradictions: []
  };

  for (let i = 1; i <= stats.total; i++) {
    resetState();
    const mode = i <= 400 ? 'random' : (i <= 475 ? 'from_zero' : 'custom');
    const customTraj = mode === 'custom' ? ILD.TRAJECTORIES[i % ILD.TRAJECTORIES.length].id : undefined;
    const res = ILD.startNewLife({ mode, seed: `seed_550_${i}`, trajectoryId: customTraj });
    const plan = res.plan;
    const S = ctx.getS();

    stats.trajectories.add(plan.trajectoryId);
    stats.variants.add(plan.variantId);
    stats.districts[plan.district] = (stats.districts[plan.district] || 0) + 1;
    stats.openingEvents.add(plan.openingEventId);
    stats.perspectives.add(plan.perspectiveId);

    const totalDebt = ILD.totalDebtAmount();
    if (totalDebt > 0) stats.withDebt++;
    else stats.withoutDebt++;
    if (S.debt > 0) stats.withMikeyDebt++;
    if (S.phys.loans.length > 0) stats.withLegalDebt++;

    const hasHome = ILD.hasHousing();
    if (hasHome) stats.withHousing++;
    else stats.withoutHousing++;
    if (plan.housing.startsWith('own_')) stats.withOwnedHome++;
    if (plan.housing.startsWith('rent_')) stats.withRentedHome++;

    if (S.job) stats.withJob++;
    else stats.withoutJob++;
    if (ILD.hasPlayerBusiness()) stats.withBusiness++;
    if (S.moto || S.car) stats.withVehicle++;

    stats.minCash = Math.min(stats.minCash, S.m);
    stats.maxCash = Math.max(stats.maxCash, S.m);
    stats.minBank = Math.min(stats.minBank, S.bank);
    stats.maxBank = Math.max(stats.maxBank, S.bank);

    // Must never send the old hardcoded Carmen/Chino/Mikey welcome message
    if (S.msgs.some(m => m.from === 'Vecina Carmen' && /taller de Chino.*Mikey/i.test(m.text))) {
      stats.carmenHardcodedCount++;
    }

    // Spawn accessibility: exterior point must not be inside any building collider
    const ext = res.spawn.ext;
    const hitCollider = ctx.CO.some(c => ext.x >= c.x0 && ext.x <= c.x1 && ext.z >= c.z0 && ext.z <= c.z1);
    if (hitCollider) stats.blockedSpawns++;

    // Coherence checks
    if (plan.openingEventId === 'debt_due_notice' && totalDebt <= 0) {
      stats.contradictions.push(`seed_${i}: debt_due_notice without debt`);
    }
    if (plan.openingEventId === 'moto_breakdown_rain' && !S.moto && !S.car) {
      stats.contradictions.push(`seed_${i}: vehicle breakdown without vehicle`);
    }
    if (plan.openingEventId === 'biz_supplier_delay' && !ILD.hasPlayerBusiness()) {
      stats.contradictions.push(`seed_${i}: biz_supplier_delay without business`);
    }
    if (plan.openingEventId === 'work_first_day_back' && !S.job) {
      stats.contradictions.push(`seed_${i}: work_first_day_back without job`);
    }
    if (plan.housing === 'own_barrio_worn') {
      const issues = S.homeSys.props.casa_barrio?.issues || [];
      if (!issues.some(x => x.id === 'inherited_wear')) {
        stats.contradictions.push(`seed_${i}: inherited worn house missing HOME issue`);
      }
    }
    if (plan.biz && !Object.values(S.bizEco.businesses).some(b => b.owner === 'Jugador')) {
      stats.contradictions.push(`seed_${i}: business not registered in BIZ_ECO`);
    }
    if (S.bank > 0 && !S.bankAccounts.cero && !S.bankAccounts.coop) {
      stats.contradictions.push(`seed_${i}: bank balance without open bank account`);
    }
    if (res.spawn.floorId && (!ctx.FLOORS[res.spawn.floorId] || ctx.upFloor?.id !== res.spawn.floorId)) {
      stats.contradictions.push(`seed_${i}: invalid interior spawn ${res.spawn.floorId}`);
    }
    if (S.playerPos.dist !== plan.district) {
      stats.contradictions.push(`seed_${i}: playerPos.dist mismatch`);
    }
  }

  assert.equal(stats.carmenHardcodedCount, 0, 'Must never send hardcoded Carmen/Chino/Mikey message');
  assert.equal(stats.blockedSpawns, 0, 'All spawn exterior coordinates must be collision-free');
  assert.deepEqual(stats.contradictions, [], `Found coherence contradictions: ${stats.contradictions.slice(0, 5).join('; ')}`);

  assert.equal(stats.trajectories.size, 12, 'All 12 trajectories must appear');
  assert.ok(stats.variants.size >= 20, `Expected >=20 variants, got ${stats.variants.size}`);
  assert.ok(Object.keys(stats.districts).length >= 7, `Expected >=7 districts, got ${Object.keys(stats.districts).length}`);
  assert.ok((stats.districts.barrio || 0) < stats.total * 0.55, 'Must not always start in Barrio Sur');
  assert.ok(stats.openingEvents.size >= 15, `Expected >=15 opening event types, got ${stats.openingEvents.size}`);
  assert.equal(stats.perspectives.size, 7, 'All 7 Consorcio campaign perspectives must be represented');

  assert.ok(stats.withoutDebt > stats.withDebt, 'Majority of starts should have no debt');
  assert.ok(stats.withDebt > 20, 'Some starts should have coherent debt');
  assert.ok(stats.withLegalDebt > 0 && stats.withMikeyDebt > 0, 'Both legal and street debts should exist in appropriate origins');
  assert.ok(stats.withHousing > 100 && stats.withoutHousing > 80, 'Must have starts both with and without housing');
  assert.ok(stats.withOwnedHome > 20 && stats.withRentedHome > 100, 'Must have both owned and rented housing');
  assert.ok(stats.withJob > 30 && stats.withoutJob > 100, 'Must have starts both with and without job');
  assert.ok(stats.withBusiness > 20, 'Must have starts with registered player businesses');
  assert.ok(stats.withVehicle > 80, 'Must have starts with vehicles');
  assert.ok(stats.maxCash - stats.minCash >= 120, 'Cash diversity must span a wide range');
  assert.ok(stats.maxBank >= 250, 'Bank savings diversity must span a wide range');
});

test('Playable first 5 minutes across 24 distinct starts: dynamic goals, choices, ignoring, campaign, and save/load persistence', () => {
  const { ctx, storage, emittedNexus, caminoRecords, resetState } = createHarness();
  const ILD = ctx.INITIAL_LIFE_DIRECTOR;

  const scenarios = [
    ...ILD.TRAJECTORIES.map((t, idx) => ({ mode: 'custom', trajectoryId: t.id, seed: `play_traj_${t.id}_${idx}` })),
    { mode: 'from_zero', seed: 'play_zero_1' },
    { mode: 'from_zero', seed: 'play_zero_2' },
    { mode: 'from_zero', seed: 'play_zero_3' },
    { mode: 'custom', trajectoryId: 'mecanico', variantId: 'mec_independiente', seed: 'play_mec_indep' },
    { mode: 'custom', trajectoryId: 'mecanico', variantId: 'mec_taller_propio', seed: 'play_mec_taller' },
    { mode: 'custom', trajectoryId: 'heredero', variantId: 'heredero_casa_deteriorada', seed: 'play_heredero_worn' },
    { mode: 'custom', trajectoryId: 'endeudado', variantId: 'deuda_banco', seed: 'play_deuda_banco' },
    { mode: 'custom', trajectoryId: 'buscavidas', variantId: 'busca_contactos', seed: 'play_busca' },
    { mode: 'custom', trajectoryId: 'emprendedor', variantId: 'emp_colmado', seed: 'play_emp' },
    { mode: 'custom', trajectoryId: 'deportista', variantId: 'dep_boxeo', seed: 'play_dep' },
    { mode: 'random', seed: 'play_rand_1' },
    { mode: 'random', seed: 'play_rand_2' }
  ];
  assert.ok(scenarios.length >= 20, 'Must test at least 20 distinct playable starts');

  let resolvedCount = 0;
  let ignoredCount = 0;

  scenarios.forEach((sc, idx) => {
    resetState();
    const res = ILD.startNewLife(sc);
    const S = ctx.getS();
    S.intro = 1;

    // 1. Dynamic goals must fit real state
    const goals = ILD.getDynamicGoals();
    assert.ok(goals.length >= 2, `Scenario ${sc.seed} should have dynamic goals`);
    if (ILD.hasHousing()) {
      assert.ok(!goals.some(g => /Encontrar alojamiento/i.test(g)), `Housed player (${sc.seed}) should not be told to rent a room`);
    }
    if (S.job) {
      assert.ok(!goals.some(g => /Generar tus primeros ingresos/i.test(g)), `Employed player (${sc.seed}) should not be told to look for work`);
    }
    if (S.debt === 0) {
      assert.ok(!goals.some(g => /Mikey|deuda de barrio/i.test(g)), `Debt-free player (${sc.seed}) should not see Mikey debt goal`);
    }

    // 2. First 5 minutes: open & interact with opening event (some resolve, some ignore)
    const evId = S.initialLife.openingEvent.id;
    const evDef = ILD.OPENING_EVENTS[evId];
    assert.ok(evDef && evDef.choices.length >= 2, `Opening event ${evId} must have multiple choices`);

    const shouldIgnore = idx % 4 === 3;
    const choice = shouldIgnore
      ? evDef.choices.find(c => c.effect && c.effect.ignored)
      : evDef.choices.find(c => !(c.effect && c.effect.ignored) && !((c.effect?.m || 0) < 0 && S.m < Math.abs(c.effect.m)));
    assert.ok(choice, `Valid choice not found for ${evId}`);

    const outcome = ILD.resolveOpeningEvent(choice.id);
    assert.equal(outcome.ok, true, `Resolving ${evId}/${choice.id} failed: ${outcome.msg}`);
    if (shouldIgnore) {
      assert.equal(S.initialLife.openingEvent.status, 'ignored');
      ignoredCount++;
    } else {
      assert.equal(S.initialLife.openingEvent.status, 'resolved');
      resolvedCount++;
    }

    // After resolving/ignoring, HUD hint clears (no forced Chino/Casa de cuartos prompt)
    assert.equal(ILD.getHudHint(), '');

    // 3. Campaign compatibility: checkCh advances cleanly with origin perspective
    S.shifts = Math.max(S.shifts, 1);
    S.d = 4;
    ctx.checkCh();
    assert.equal(S.ch, 2, `Campaign chapter should advance cleanly for ${sc.seed}`);
    const entry = ILD.getCampaignEntry();
    assert.ok(S.msgs.some(m => m.from === entry.ch2MsgFrom), `Chapter 2 message should match perspective (${entry.id}) for ${sc.seed}`);

    // 4. Save & load persistence round-trip
    ctx.save();
    const raw = storage.get('islacero2');
    assert.ok(raw, 'Saved state must exist in localStorage');
    const loaded = JSON.parse(raw);
    assert.deepEqual(loaded.initialLife, JSON.parse(JSON.stringify(S.initialLife)), `initialLife must persist cleanly across save/load for ${sc.seed}`);
    assert.equal(loaded.playerPos.dist, res.plan.district);
  });

  assert.ok(resolvedCount >= 15, 'At least 15 starts resolved their opening event');
  assert.ok(ignoredCount >= 5, 'At least 5 starts ignored their opening event cleanly');
  assert.ok(emittedNexus.length >= scenarios.length * 2, 'WORLD_NEXUS should receive start and resolution events');
  assert.ok(caminoRecords.length >= scenarios.length, 'MI_CAMINO should record origin biography entries');
});
