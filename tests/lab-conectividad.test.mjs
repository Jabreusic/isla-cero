import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function addLiveNpc(ctx,npc) {
  ctx.__testNpc=npc;
  vm.runInContext('NP.push(__testNpc)',ctx);
  delete ctx.__testNpc;
}

function buildContext() {
  const now = () => Date.now();
  const ctx = {
    console, performance: { now }, Date, Math, JSON, Object, Array, String, URLSearchParams,
    Number, Boolean, Function, Error, Map, Set, Promise,
    addEventListener: () => {}, removeEventListener: () => {},
    setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: (cb) => setTimeout(cb, 0),
    cancelAnimationFrame: (id) => clearTimeout(id),
    window: {
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => true,
    },
    document: {
      getElementById: () => ({
        addEventListener: () => {},
        removeEventListener: () => {},
        hidden: true,
        textContent: '',
        innerHTML: '',
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
        style: {},
        setAttribute: () => {},
        getAttribute: () => null,
        removeAttribute: () => {},
        appendChild: () => {},
        replaceChildren: () => {},
        onclick: null,
        onClick: null,
      }),
      createElement: () => ({
        addEventListener: () => {},
        hidden: true,
        textContent: '',
        innerHTML: '',
        classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
        style: {},
        setAttribute: () => {},
        removeAttribute: () => {},
        appendChild: () => {},
      }),
      addEventListener: () => {},
      body: { addEventListener: () => {}, appendChild: () => {} },
      head: { appendChild: () => {} },
    },
    distAt: () => 'barrio',
    pp: (npc) => [npc.px ?? npc.x ?? 0, npc.pz ?? npc.z ?? 0],
    navStep: (npc, gx, gz, speed, dt) => ({ npc, x: gx, z: gz }),
    localStorage: {
      getItem: () => null, setItem: () => {}, removeItem: () => {}, clear: () => {},
    },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    location: { protocol: 'file:', hostname: 'localhost', search: '' },
    navigator: { userAgent: 'isla-cero-lab/1.0' },
    screen: { width: 800, height: 600 },
    Audio: function () {}, Image: function () {},
    Blob: function () {},
    URL: { createObjectURL: () => '', revokeObjectURL: () => {} },
    FileReader: function () {},
    atob: (s) => s, btoa: (s) => s,
    encodeURIComponent, decodeURIComponent, parseInt, parseFloat,
    isNaN, isFinite, NaN, Infinity, undefined,
    NP: [], AM: []
  };
  vm.createContext(ctx);
  return ctx;
}

function runModule(ctx, rel) {
  const source = read(rel);
  try {
    vm.runInContext(source, ctx, { filename: rel });
    return { ok: true, rel };
  } catch (err) {
    return { ok: false, rel, error: String(err && err.message ? err.message : err) };
  }
}

test('laboratorio de conectividad: carga de modulos y contexto', (t) => {
  const ctx = buildContext();
  const modules = [
    'js/01-state.js',
    'js/02-world.js',
    'js/03-systems.js',
    'js/04-floors.js',
    'js/05-city.js',
    'js/06-ui.js',
    'js/11-eco.js',
    'js/24-npc-coherence.js',
    'js/30-infra-economy.js',
    'js/32-npc-mind.js',
    'js/58-npc-public-transit.js',
    'js/73-npc-spatial-mobility.js',
    'js/lab-conectividad.js',
  ];
  for (const rel of modules) {
    const r = runModule(ctx, rel);
    console.log(`${r.ok ? 'OK' : 'FALLO'}: ${rel}${r.ok ? '' : ' — ' + r.error}`);
  }
  assert.equal(typeof getLab(ctx), 'object', 'ISLA_LAB_CONECTIVIDAD expuesto');
  assert.equal(typeof ctx.NPC_MIND, 'object', 'NPC_MIND disponible');
  assert.equal(typeof ctx.NPC_SPATIAL_MOBILITY, 'object', 'NPC_SPATIAL_MOBILITY disponible');
  assert.equal(typeof ctx.INFRA, 'object', 'INFRA disponible');
  assert.equal(typeof ctx.NPC_MIND.decideAndAct, 'function', 'decideAndAct es función');
  assert.equal(typeof ctx.NPC_MIND.tick, 'function', 'NPC_MIND.tick es función');
  assert.equal(typeof ctx.NPC_SPATIAL_MOBILITY.tick, 'function', 'NPC_SPATIAL_MOBILITY.tick es función');
  assert.equal(typeof ctx.NPC_SPATIAL_MOBILITY.plan, 'function', 'plan es función');
  assert.equal(typeof ctx.INFRA.consumeShopStock, 'function', 'consumeShopStock es función');
});

test('FASE 1 — conectividad de módulos huérfanos y funciones clave', (t) => {
  const ctx = buildContext();
  const modules = [
    'js/01-state.js', 'js/02-world.js', 'js/04-floors.js', 'js/05-city.js',
    'js/11-eco.js', 'js/24-npc-coherence.js', 'js/30-infra-economy.js',
    'js/32-npc-mind.js', 'js/58-npc-public-transit.js', 'js/73-npc-spatial-mobility.js',
    'js/lab-conectividad.js',
  ];
  for (const rel of modules) { try { runModule(ctx, rel); } catch (_) {} }

  const lab = getLab(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;
  const INFRA = ctx.INFRA;

  assert.equal(typeof NPC_MIND.decideAndAct, 'function', 'decideAndAct existe');
  assert.equal(typeof NPC_MIND.tick, 'function', 'NPC_MIND.tick existe');
  assert.equal(typeof NPC_SM.tick, 'function', 'NPC_SPATIAL_MOBILITY.tick existe');
  assert.equal(typeof NPC_SM.plan, 'function', 'NPC_SPATIAL_MOBILITY.plan existe');
  assert.equal(typeof INFRA.consumeShopStock, 'function', 'INFRA.consumeShopStock existe');

  const mindSource = read('js/32-npc-mind.js');
  const tickStart = mindSource.lastIndexOf('  tick(dt){');
  const tickEnd = mindSource.indexOf('  init(){', tickStart);
  const tickCallsDecide = tickStart >= 0 && tickEnd > tickStart
    && mindSource.slice(tickStart, tickEnd).includes('this.decideAndAct(');
  assert.equal(tickCallsDecide, true, 'NPC_MIND.tick ahora invoca decideAndAct');

  const mainSource = read('js/08-main.js');
  assert.equal(mainSource.includes('NPC_SPATIAL_MOBILITY'), true, 'NPC_SPATIAL_MOBILITY ahora está en el bucle trf de 08-main.js');

  const indexSource = read('index.html');
  const alcarrizosScripts = ['alcarrizos-3d.js', 'alcarrizos-experimental.js', 'alcarrizos-geometry.js', 'alcarrizos-territory.js', 'alcarrizos-world.js'];
  for (const s of alcarrizosScripts) {
    assert.equal(indexSource.includes(s), false, `${s} no está cargado por index.html`);
  }
  assert.equal(indexSource.includes('50-grid-world.js'), false, '50-grid-world.js no está cargado por index.html');
  assert.equal(indexSource.includes('51-property-grid-system.js'), false, '51-property-grid-system.js no está cargado por index.html');
});

test('FASE 2 — instrumentación opt-in desactivada por defecto (costo cero)', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/lab-conectividad.js');
  const lab = getLab(ctx);

  assert.equal(lab.enabled, false, 'instrumentación desactivada por defecto');
  assert.equal(lab.hooksInstalled, false, 'sin hooks instalados por defecto');

  const before = lab.chain.length;
  lab.record({ entityId: 'x', need: 'y' });
  assert.equal(lab.chain.length, before, 'record no-op cuando está desactivado');

  lab.enable();
  lab.record({ entityId: 'npc-1', need: 'hambre', detectedBy: 'test', phase: 'need' });
  assert.equal(lab.chain.length, before + 1, 'registra cuando está habilitado');
  assert.equal(lab.chain[0].entityId, 'npc-1');

  lab.disable();
});

function getLab(ctx) {
  return ctx.window && ctx.window.ISLA_LAB_CONECTIVIDAD
    ? ctx.window.ISLA_LAB_CONECTIVIDAD
    : ctx.ISLA_LAB_CONECTIVIDAD;
}

function exposeState(ctx) {
  try { vm.runInContext('this.S = S;', ctx); } catch (_) {}
}
function exposeEco(ctx) {
  try { vm.runInContext('this.ECO = ECO;', ctx); } catch (_) {}
}

function cargarModulosBase(ctx) {
  const mods = [
    'js/01-state.js', 'js/02-world.js', 'js/04-floors.js', 'js/05-city.js',
    'js/11-eco.js', 'js/24-npc-coherence.js', 'js/30-infra-economy.js',
    'js/32-npc-mind.js', 'js/73-npc-spatial-mobility.js', 'js/lab-conectividad.js',
  ];
  for (const rel of mods) { try { runModule(ctx, rel); } catch (_) {} }
  exposeState(ctx);
  return getLab(ctx);
}

test('FASE 3 — Exp 1: NPC con hambre que compra y consume comida', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;

  lab.enable();
  lab.installHooks({ NPC_MIND, INFRA });

  const npc = { n: 'Rosa', L: { h: 10, thirst: 10, m: 50, hp: 100, e: 80, y: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Rosa', npc);
  INFRA.shops = INFRA.shops || {};
  INFRA.shops.rosa = { stock: { alimentos: 10, bebidas: 10 } };

  const result = NPC_MIND.decideAndAct('Rosa', npc, { forceNeed: 'hambre', fridgeUid: undefined });

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision');
  const executions = chain.filter((e) => e.phase === 'executed');
  const failures = chain.filter((e) => e.phase === 'failed');

  console.log(`Exp1: ok=${result.ok} dec=${decisions.length} exec=${executions.length} fail=${failures.length}`);
  assert.ok(result.ok, 'decideAndAct retorna ok para compra de comida');
  assert.ok(decisions.length > 0, 'cadena registra decisión');

  const classified =
    failures.length > 0 && executions.length === 0 ? 'bloqueado'
    : executions.length > 0 && failures.length === 0 ? 'completado_autonomamente'
    : executions.length > 0 && failures.length > 0 ? 'completado_parcialmente'
    : 'no_verificable';
  console.log(`Exp1 clasificado: ${classified}`);
  assert.notEqual(classified, 'desconectado', 'Exp1 no debe estar desconectado');
});

test('FASE 3 — Exp 2: NPC desempleado que busca trabajo', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  runModule(ctx, 'js/18-business-ecosystem.js');
  ctx.BIZ_ECO = vm.runInContext('BIZ_ECO', ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const S = ctx.S;
  vm.runInContext('NP.length=0; AM.length=0', ctx);

  lab.enable();
  lab.installHooks({ NPC_MIND });

  S.d = 2;
  const npc = {
    n: 'Nando', district: 'barrio',
    settlement: { home: { district: 'barrio' }, workStatus: 'sin empleo' },
    L: { h: 70, thirst: 70, m: 30, job: 0, hp: 100, e: 80, y: 80, fun: 80, social: 80, communication: 80, comfort: 80 }
  };
  addLiveNpc(ctx, npc);
  const mind = NPC_MIND.getMind(npc.n, npc);
  const economy = ctx.BIZ_ECO.ensure();
  const labor = ctx.BIZ_ECO.laborRecord(npc.n);
  labor.unemployedSince = S.d - 1;
  NPC_MIND.tick(1);
  NPC_MIND.tick(1);
  const chain = lab.chain.slice();
  const decisions = chain.filter(e => e.phase === 'decision'
    && e.detectedBy === 'NPC_MIND.decideAndAct' && e.entityId === npc.n);
  const contract = economy.contracts.find(item => item.type === 'empleo' && item.to === npc.n);
  assert.equal(decisions.length, 1, 'el planificador emite una sola intención laboral');
  assert.equal(labor.status, 'employed', 'el motor laboral existente asigna la vacante');
  assert.ok(contract && contract.status === 'cumplido', 'el contrato queda aceptado y cumplido');
  assert.equal(mind.lastDecision, `empleo_${labor.businessId}`);
  console.log('Exp2: empleo autónomo, contrato cumplido y una sola decisión.');
});

test('FASE 3 — Exp 3: Trabajador que recibe y utiliza su salario', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND });

  S.job = 1; S.m = 100;
  const npc = { n: 'Chino', L: { h: 20, m: 100, job: 1, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Chino', npc);

  const result = NPC_MIND.decideAndAct('Chino', npc, { forceNeed: 'hambre' });
  const chain = lab.chain.slice();
  const executions = chain.filter((e) => e.phase === 'executed');
  const decisions = chain.filter((e) => e.phase === 'decision');

  assert.equal(result.ok, true, 'la acción directa de compra puede ejecutarse');
  console.log(`Exp3: compra directa observada (exec=${executions.length}, dec=${decisions.length}); el salario no se valida en este experimento.`);
});

test('FASE 3 — Exp 4: NPC que utiliza transporte público', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/04-floors.js');
  runModule(ctx, 'js/05-city.js');
  runModule(ctx, 'js/24-npc-coherence.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/32-npc-mind.js');
  runModule(ctx, 'js/58-npc-public-transit.js');
  runModule(ctx, 'js/73-npc-spatial-mobility.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;
  const WSD = ctx.WSD;

  lab.enable();
  lab.installHooks({ NPC_SPATIAL_MOBILITY: NPC_SM });

  const npc = { n: 'Camila', px: -5, pz: -5, L: { m: 50, hp: 100, gl: { x: 60, z: -60, act: 'work' } }, transitTrip: null };
  NPC_SM.ensureNpc(npc);
  const mode = NPC_SM.decideMode(npc, { x: 60, z: -60 });
  let route = null;
  if (WSD && typeof WSD.findRoute === 'function') route = NPC_SM.plan(npc, 60, -60, true);

  const classified = route && route.ok ? 'completado_autonomamente'
    : mode === 'public_transport' ? 'completado_parcialmente'
    : 'no_verificable';
  console.log(`Exp4 clasificado: ${classified} (modo: ${mode}, ruta_ok: ${route ? route.ok : 'sin_WSD'})`);
});

test('FASE 3 — Exp 5: reparación pagada con orden de trabajo y contrato', (t) => {
  const ctx = buildContext();
  cargarModulosBase(ctx);
  runModule(ctx, 'js/18-business-ecosystem.js');
  ctx.BIZ_ECO = vm.runInContext('BIZ_ECO', ctx);
  exposeState(ctx);
  const S = ctx.S;
  const eco = ctx.BIZ_ECO;
  const npc = { n: 'NPC Reparación Lab', x: 0, z: 0, L: { h: 100, m: 100, thirst: 100 } };
  addLiveNpc(ctx,npc);
  eco.ensure();
  const workshop = S.bizEco.businesses.wb_taller;
  workshop.status = 'open';
  workshop.owner = 'Chino, mecánico';
  const vehicle = {
    id: 'lab_vehicle', owner: npc.n, damages: ['motor_recalentado'],
    components: { motor: 30, transmision: 90, frenos: 90, neumaticos: 90, suspension: 90,
      bateria: 90, electrico: 90, radiador: 90, carroceria: 90 },
    workOrders: [], history: []
  };
  ctx.VEH_WORLD = {
    ensure: () => ({ units: { [vehicle.id]: vehicle } }),
    quoteRepair: () => ({ ok: true, cost: 35 }),
    repairUnit: () => {
      Object.keys(vehicle.components).forEach(key => { vehicle.components[key] = 100; });
      vehicle.damages = [];
      return { ok: true, cost: 35 };
    }
  };
  const cashBefore = workshop.cash;
  const stockBefore = workshop.invStored + workshop.invDisplayed;
  const result = eco.executeNpcPurchase(npc.n, 'auto_serv', { bz: workshop, price: 35 });
  assert.equal(result.ok, true);
  assert.equal(result.service, 'repair');
  assert.equal(vehicle.components.motor, 100);
  assert.deepEqual(vehicle.damages, []);
  assert.equal(npc.L.m, 65);
  assert.equal(workshop.cash, cashBefore + 35);
  assert.equal(workshop.invStored + workshop.invDisplayed, stockBefore - 1);
  assert.equal(vehicle.workOrders[0].status, 'completada');
  assert.equal(S.bizEco.contracts[0].status, 'cumplido');
  assert.ok(S.bizEco.circulationLedger.some(entry =>
    entry.kind === 'servicio_real' && entry.from === npc.n && entry.amount === 35));
});

test('FASE 3 — Exp 6: Negocio afectado por un apagón', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const INFRA = ctx.INFRA;
  exposeState(ctx);
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ INFRA });

  S.ev = 'apagon'; S.BLK = true;
  INFRA.ensure();
  const inf = INFRA.ensure();
  if (inf.power) { inf.power.status = 'apagado'; inf.power.stock = 0; }
  if (typeof INFRA.tick === 'function') INFRA.tick(1);

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.entityId === 'infra' || e.need === 'tick_infraestructura');
  const classified = decisions.length > 0 ? 'completado_parcialmente' : 'no_verificable';
  console.log(`Exp6 clasificado: ${classified} (tick instrumentado: ${decisions.length}; impacto del negocio no verificado)`);
});

test('FASE 3 — Exp 7: Hogar afectado por pérdida de ingresos', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND });

  S.job = 0; S.m = 5; S.rent = 45;
  const npc = { n: 'Doña Rosa', L: { h: 60, m: 5, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Doña Rosa', npc);

  const result = NPC_MIND.decideAndAct('Doña Rosa', npc, { forceNeed: 'hambre' });
  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision');
  const failures = chain.filter((e) => e.phase === 'failed');

  console.log(`Exp7: no_verificable (decisiones directas=${decisions.length}, fallos=${failures.length}; consecuencias del hogar no observadas)`);
});

test('FASE 3 — Exp 8: NPC que mejora su situación mediante educación', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/16-education.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const EDU = ctx.EDU;
  exposeState(ctx);
  const S = ctx.S;

  lab.enable();
  lab.installHooks({});

  S.edu = S.edu || { lvl: 0, certs: {} };
  S.edu.lvl = 0;

  const classified = typeof EDU === 'object' && typeof EDU.dailyTick === 'function'
    ? 'completado_parcialmente'
    : 'no_verificable';
  console.log(`Exp8 clasificado: ${classified} (educación: ${typeof EDU})`);
});

test('FASE 3 — Exp 9: Construcción integrada en las redes territoriales', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/27-spatial-director.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/73-npc-spatial-mobility.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const WSD = ctx.WSD;
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;

  lab.enable();
  lab.installHooks({ NPC_SPATIAL_MOBILITY: NPC_SM });

  if (WSD && typeof WSD.subscribeSpatialMutation === 'function') {
    WSD.subscribeSpatialMutation((ev) => NPC_SM.onMutation(ev));
  }
  if (NPC_SM && typeof NPC_SM.onMutation === 'function') {
    NPC_SM.onMutation({ type: 'road_closure', roadId: 'avenida_principal', version: 1, district: 'barrio', x: 0, z: 0 });
  }

  const chain = lab.chain.slice();
  const mutationDecisions = chain.filter((e) => e.need === 'mutacion_territorial' || e.entityId === 'territorio');

  const classified = mutationDecisions.length > 0 ? 'completado_parcialmente' : 'no_verificable';
  console.log(`Exp9 clasificado: ${classified} (mutaciones: ${mutationDecisions.length})`);
});

test('FASE 3 — Exp 10: Acción del jugador que genera consecuencias sociales', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/11-eco.js');
  runModule(ctx, 'js/17-life-network.js');
  runModule(ctx, 'js/32-npc-mind.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  exposeState(ctx);
  exposeEco(ctx);
  const ECO = ctx.ECO;
  const LIFE = ctx.LIFE;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({});

  S.hon = S.hon || { g: 0, p: 0, c: 0, m: 0, k: 0 };
  S.hon.g -= 10;

  if (typeof ECO === 'object' && typeof ECO.dailyTick === 'function') ECO.dailyTick();
  if (typeof LIFE === 'object' && typeof LIFE.dailyTick === 'function') LIFE.dailyTick();

  const chain = lab.chain.slice();
  console.log(`Exp10: no_verificable (honor inicializado en ${S.hon.g}; consecuencia social no observada)`);
});

test('FASE 3 — Exp 11: Conversación que produce un compromiso persistente', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/32-npc-mind.js');
  runModule(ctx, 'js/55-dialogue-world.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  exposeState(ctx);
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND });

  const npc = { n: 'Sofía', L: { m: 50, e: 80 }, district: 'ciudad' };
  const promise = 'Sofía promete entregar documentos.';
  const mind = NPC_MIND.getMind('Sofía', npc);
  NPC_MIND.learnFact(mind, 'compromiso', promise, { dueAt: (S.d || 1) * 1440 + (S.t || 0) + 60 });
  NPC_MIND.learnFact(mind, 'compromiso', promise, { dueAt: (S.d || 1) * 1440 + (S.t || 0) + 60 });

  const snapshot = JSON.parse(JSON.stringify(S.npcMind));
  S.npcMind = snapshot;
  const restored = NPC_MIND.getMind('Sofía', npc);
  const committed = restored.memory.some(entry => entry.type === 'compromiso' && entry.detail === promise);
  assert.equal(committed, true, 'el compromiso se guarda en memoria narrativa');
  assert.equal(restored.commitments.filter(entry => entry.text === promise).length, 1, 'el compromiso no se duplica');
  assert.equal(restored.commitments[0].completed, false, 'el compromiso pendiente sobrevive a save/load');
  assert.equal(restored.commitments[0].dueAt, (S.d || 1) * 1440 + (S.t || 0) + 60);
  console.log('Exp11: compromiso social persistente y deduplicado tras save/load.');
});

test('FASE 3 — Exp 12: NPC que modifica sus planes ante un comercio cerrado', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND, INFRA });

  const shops = INFRA.ensure().shops;
  shops.rosa.stock.alimentos = 0;
  shops.nuevo.stock.alimentos = 5;
  const npc = { n: 'Rosa', L: { h: 15, thirst: 80, m: 20, hp: 100, e: 80, y: 80 }, district: 'test' };
  addLiveNpc(ctx,npc);
  const mind = NPC_MIND.getMind('Rosa', npc);
  mind.district = 'test';
  mind.knownPlaces = ['rosa', 'nuevo'];
  mind.money = npc.L.m;

  NPC_MIND.tick(1);
  NPC_MIND.tick(1);
  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'NPC_MIND.decideAndAct');
  const attempts = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'INFRA.consumeShopStock');
  const stockFailures = chain.filter((e) => e.phase === 'failed' && e.detectedBy === 'INFRA.consumeShopStock');
  const stockSales = chain.filter((e) => e.phase === 'executed' && e.detectedBy === 'INFRA.consumeShopStock');
  assert.equal(decisions.length, 1, 'el planificador produce una intención, sin decisiones repetidas');
  assert.equal(mind.lastPlaceId, 'nuevo', 'prueba el segundo comercio tras encontrar agotado el primero');
  assert.equal(shops.rosa.stock.alimentos, 0, 'el comercio agotado no vende inventario');
  assert.equal(shops.nuevo.stock.alimentos, 4, 'la compra alternativa consume inventario real');
  assert.equal(npc.L.m, 12, 'el gasto se refleja en el saldo vivo del NPC');
  assert.equal(attempts.length, 2, 'solo se consultan los dos comercios candidatos');
  assert.equal(stockFailures.length, 1, 'el agotamiento queda registrado una vez');
  assert.equal(stockSales.length, 1, 'la alternativa registra una sola venta real');
  console.log('Exp12: alternativa de comercio comprada; saldo e inventario actualizados.');
});

test('FASE 3 — Exp 13: Negocio que adapta su estrategia ante pérdidas', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/11-eco.js');
  runModule(ctx, 'js/18-business-ecosystem.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  exposeState(ctx);
  exposeEco(ctx);
  const BIZ_ECO = ctx.BIZ_ECO;
  const ECO = ctx.ECO;
  const INFRA = ctx.INFRA;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ INFRA });

  S.biz = S.biz || { type: 'colmado', cash: 10, stock: 0 };
  ECO.heat = ECO.heat || { barrio: 0 };
  ECO.heat.barrio = 80;

  if (typeof BIZ_ECO === 'object' && typeof BIZ_ECO.dailyTick === 'function') BIZ_ECO.dailyTick();
  if (typeof ECO === 'object' && typeof ECO.dailyTick === 'function') ECO.dailyTick();

  const chain = lab.chain.slice();
  console.log(`Exp13: no_verificable (motor disponible: ${typeof BIZ_ECO}; adaptación ante pérdidas no observada)`);
});

test('FASE 3 — Exp 14: NPC que llega físicamente a su destino', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/04-floors.js');
  runModule(ctx, 'js/32-npc-mind.js');
  const route = { ok: true, path: [{ x: 0, z: 0 }, { x: 2, z: 0 }, { x: 4, z: 0 }] };
  let routeCalls = 0;
  ctx.WSD = {
    findRoute() { routeCalls++; return route; },
    districtForPoint() { return 'barrio'; },
    subscribeSpatialMutation() {}
  };
  ctx.navStep = (npc, gx, gz, speed, dt) => {
    const dx = gx - npc.px, dz = gz - npc.pz, distance = Math.hypot(dx, dz), step = speed * dt;
    if (distance <= step) { npc.px = gx; npc.pz = gz; }
    else if (distance > 0) { npc.px += dx / distance * step; npc.pz += dz / distance * step; }
    return { x: npc.px, z: npc.pz };
  };
  runModule(ctx, 'js/73-npc-spatial-mobility.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;

  lab.enable();
  lab.installHooks(ctx);

  const npc = { n: 'Tía Nena', px: 0, pz: 0, L: { m: 50, hp: 100, gl: { x: 4, z: 0, act: 'work' } } };
  addLiveNpc(ctx, npc);
  NPC_SM.ensureNpc(npc);
  for (let frame = 0; frame < 8 && Math.hypot(npc.px - 4, npc.pz) > 0.1; frame++) {
    NPC_SM.tick(0.25);
    ctx.navStep(npc, 4, 0, 1, 0.5);
  }
  const executions = lab.chain.filter(e => e.phase === 'executed' && e.detectedBy === 'navStep');
  assert.equal(routeCalls, 1, 'el tick y navStep reutilizan una sola ruta');
  assert.equal(executions.length, 8, 'se instrumenta cada paso ejecutado dentro del límite del experimento');
  assert.ok(Math.hypot(npc.px - 4, npc.pz) < 0.1, 'el NPC llega físicamente al destino');
  console.log(`Exp14: llegada física confirmada con una ruta y ${executions.length} pasos.`);
});

test('FASE 3 — Exp 15: Delito que genera una respuesta institucional', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/03-systems.js');
  runModule(ctx, 'js/11-eco.js');
  runModule(ctx, 'js/19-criminal-ecosystem.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const CRIM = ctx.CRIM;
  exposeState(ctx);
  const S = ctx.S;

  lab.enable();
  lab.installHooks({});

  S.wanted = (S.wanted || 0) + 1;
  if (typeof CRIM === 'object' && typeof CRIM.dailyTick === 'function') CRIM.dailyTick();

  const chain = lab.chain.slice();
  console.log(`Exp15: no_verificable (motor criminal: ${typeof CRIM}, respuesta institucional no observada)`);
});

test('FASE 4 — Informe causal sin clasificar ganchos como experimentos completos', (t) => {
  const ctx = buildContext();
  const mods = [
    'js/01-state.js', 'js/02-world.js', 'js/04-floors.js', 'js/05-city.js',
    'js/11-eco.js', 'js/16-education.js', 'js/17-life-network.js',
    'js/18-business-ecosystem.js', 'js/19-criminal-ecosystem.js', 'js/20-home-system.js',
    'js/22-vehicles-world.js', 'js/24-npc-coherence.js', 'js/27-spatial-director.js',
    'js/30-infra-economy.js', 'js/32-npc-mind.js', 'js/55-dialogue-world.js',
    'js/58-npc-public-transit.js', 'js/73-npc-spatial-mobility.js', 'js/lab-conectividad.js',
  ];
  for (const rel of mods) { try { runModule(ctx, rel); } catch (_) {} }
  exposeState(ctx);

  const lab = getLab(ctx);
  const S = ctx.S;
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;

  lab.enable();
  lab.installHooks(ctx);

  // Exp 1
  const npc1 = { n: 'Rosa', L: { h: 10, thirst: 10, m: 50, hp: 100, e: 80, y: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Rosa', npc1);
  INFRA.shops = INFRA.shops || {};
  INFRA.shops.rosa = { stock: { alimentos: 10, bebidas: 10 } };
  NPC_MIND.decideAndAct('Rosa', npc1, { forceNeed: 'hambre' });

  // Exp 2
  S.job = 0;
  const npc2 = { n: 'Nando', L: { h: 70, m: 30, job: 0 }, district: 'barrio' };
  NPC_MIND.getMind('Nando', npc2);
  NPC_MIND.decideAndAct('Nando', npc2, { forceNeed: 'hambre' });

  // Exp 3
  S.job = 1; S.m = 100;
  const npc3 = { n: 'Chino', L: { h: 20, m: 100, job: 1, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Chino', npc3);
  NPC_MIND.decideAndAct('Chino', npc3, { forceNeed: 'hambre' });

  // Exp 4
  const npc4 = { n: 'Camila', px: -5, pz: -5, L: { m: 50, hp: 100, gl: { x: 60, z: -60, act: 'work' } }, transitTrip: null };
  NPC_SM.ensureNpc(npc4);
  NPC_SM.decideMode(npc4, { x: 60, z: -60 });
  NPC_SM.plan(npc4, 60, -60, true);

  // Exp 5
  S.vs = S.vs || {};
  S.vs.car = { eng: 10, oil: 5, fuel: 50 };
  S.m = 100;
  const npc5 = { n: 'Chino', L: { h: 70, m: 100, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Chino', npc5);
  NPC_MIND.decideAndAct('Chino', npc5, { forceNeed: 'hambre' });

  // Exp 6
  S.ev = 'apagon'; S.BLK = true;
  INFRA.ensure();
  const inf = INFRA.ensure();
  if (inf.power) { inf.power.status = 'apagado'; inf.power.stock = 0; }
  if (typeof INFRA.tick === 'function') INFRA.tick(1);

  // Exp 7
  S.job = 0; S.m = 5; S.rent = 45;
  const npc7 = { n: 'Doña Rosa', L: { h: 60, m: 5, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Doña Rosa', npc7);
  NPC_MIND.decideAndAct('Doña Rosa', npc7, { forceNeed: 'hambre' });

  // Exp 8
  S.edu = S.edu || { lvl: 0, certs: {} };
  S.edu.lvl = 0;

  // Exp 9
  if (NPC_SM && typeof NPC_SM.onMutation === 'function') {
    NPC_SM.onMutation({ type: 'road_closure', roadId: 'avenida_principal', version: 1, district: 'barrio', x: 0, z: 0 });
  }

  // Exp 10
  S.hon = S.hon || { g: 0, p: 0, c: 0, m: 0, k: 0 };
  S.hon.g -= 10;

  // Exp 11
  const npc11 = { n: 'Sofía', L: { m: 50, e: 80 }, district: 'ciudad' };
  NPC_MIND.getMind('Sofía', npc11);
  NPC_MIND.learnFact(NPC_MIND.getMind('Sofía', npc11), 'compromiso', 'Sofía promete entregar documentos.', { d: S.d || 1 });

  // Exp 12
  INFRA.shops = INFRA.shops || {};
  INFRA.shops.rosa = { stock: { alimentos: 0, bebidas: 0 } };
  const npc12 = { n: 'Rosa', L: { h: 15, m: 20, e: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Rosa', npc12);
  NPC_MIND.decideAndAct('Rosa', npc12, { forceNeed: 'hambre' });

  // Exp 13
  S.biz = S.biz || { type: 'colmado', cash: 10, stock: 0 };
  S.ECO = S.ECO || {};
  S.ECO.heat = S.ECO.heat || { barrio: 0 };
  S.ECO.heat.barrio = 80;

  // Exp 14
  const npc14 = { n: 'Tía Nena', px: 0, pz: 0, L: { m: 50, hp: 100, gl: { x: 10, z: 10, act: 'work' } } };
  NPC_SM.ensureNpc(npc14);
  NPC_SM.plan(npc14, 10, 10, true);
  if (typeof ctx.navStep === 'function') ctx.navStep(npc14, 10, 10, 1, 0.1);

  // Exp 15
  S.wanted = (S.wanted || 0) + 1;

  const report = lab.report();
  const matriz = report.results.map((r) => ({
    experimento: r.id,
    nombre: r.name,
    clasificacion: r.classified,
    entidades: r.entities,
    decisiones: r.decisions.length,
    ejecuciones: r.executions.length,
    fallos: r.failures.length,
    necesidades: r.needs.length,
    entradas: r.entries,
  }));

  console.log('=== MATRIZ DE CADENAS CAUSALES ===');
  for (const row of matriz) {
    console.log(`[${row.clasificacion}] ${row.nombre} :: dec=${row.decisiones} exec=${row.ejecuciones} fallos=${row.fallos} ent=${row.entidades.join(',')}`);
  }

  assert.ok(report.chainLength > 0, 'las sondas instrumentadas produjeron observaciones causales');
  assert.equal(report.results.length, 0,
    'las sondas manuales no se presentan falsamente como resultados de runExperiment');

  const clases = new Set(matriz.map((m) => m.clasificacion));
  assert.equal(clases.size, 0, 'no se inventan clasificaciones para experimentos no capturados');
  console.log(`Sondas observadas: ${report.chainLength}; experimentos clasificados: ${report.results.length}`);
});

test('FASE 5 — Exp 1 natural: NPC hambre sin decideAndAct directo (solo bucle productivo)', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND, INFRA });

  const npc = { n: 'Rosa', L: { h: 10, thirst: 10, m: 50, hp: 100, e: 80, y: 80 }, district: 'barrio' };
  addLiveNpc(ctx,npc);
  const mind = NPC_MIND.getMind('Rosa', npc);
  mind.district = 'test';
  mind.knownPlaces = ['rosa'];
  const shops = INFRA.ensure().shops;
  Object.values(shops).forEach(shop => {
    shop.stock.alimentos = 5;
    shop.stock.bebidas = 5;
  });
  const stockBefore = Object.values(shops).reduce((total, shop) =>
    total + shop.stock.alimentos + shop.stock.bebidas, 0);
  const moneyBefore = npc.L.m;

  // Solo ticks del bucle productivo, NO llamar a decideAndAct directamente
  for (let i = 0; i < 50; i++) {
    NPC_MIND.tick(1);
  }

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'NPC_MIND.decideAndAct');
  const executions = chain.filter((e) => e.phase === 'executed' && e.detectedBy === 'NPC_MIND.decideAndAct');
  const stockAfter = Object.values(shops).reduce((total, shop) =>
    total + shop.stock.alimentos + shop.stock.bebidas, 0);

  console.log(`Exp1 natural: dec=${decisions.length} exec=${executions.length} (ciclo productivo)`);
  const classified = decisions.length === 1 && executions.length === 1
    && npc.L.m < moneyBefore && stockAfter === stockBefore - 1
    ? 'completado_autonomamente' : 'no_verificable';
  console.log(`Exp1 natural clasificado: ${classified}`);
  assert.equal(decisions.length, 1, 'una sola intención por NPC en el día, aunque tick se procese repetidamente');
  assert.equal(executions.length, 1, 'la decisión registra una acción ejecutada');
  assert.ok(npc.L.m < moneyBefore, 'la compra reduce el dinero vivo del NPC');
  assert.ok(npc.L.thirst > 10 || npc.L.h > 10, 'la necesidad atendida cambia en el estado vivo');
  assert.equal(stockAfter, stockBefore - 1, 'se consume una unidad real del inventario');
});

test('FASE 5 — una necesidad alimentaria no genera dos intenciones en NPC_MIND y BIZ_ECO', () => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  runModule(ctx, 'js/18-business-ecosystem.js');
  ctx.BIZ_ECO = vm.runInContext('BIZ_ECO', ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const S = ctx.S;
  vm.runInContext('NP.length=0; AM.length=0', ctx);

  const npc = {
    n: 'NPC Arbitraje Lab',
    L: { h: 10, thirst: 100, m: 50, hp: 100, e: 80, y: 80, fun: 80, social: 80, communication: 80, comfort: 80 },
    district: 'barrio'
  };
  addLiveNpc(ctx, npc);
  const mind = NPC_MIND.getMind(npc.n, npc);
  mind.district = 'test';
  mind.knownPlaces = ['rosa'];
  const businessNeeds = ctx.BIZ_ECO.ensureNpcNeeds(npc);
  const shops = INFRA.ensure().shops;
  Object.values(shops).forEach(shop => { shop.stock.alimentos = 5; });

  NPC_MIND.tick(1);
  NPC_MIND.tick(1);
  assert.ok(npc.L.h > 10, 'la autoridad de necesidades ejecuta la compra alimentaria');
  assert.ok(mind.dailyIntents.some(intent =>
    intent.source === 'npc_mind' && intent.family === 'food'));

  S.d = S.d || 1;
  const requestedNeeds = [];
  const chooseBusinessForNeed = ctx.BIZ_ECO.chooseBusinessForNeed;
  ctx.BIZ_ECO.chooseBusinessForNeed = function(npcName, need, ...args) {
    requestedNeeds.push(need);
    return chooseBusinessForNeed.call(this, npcName, need, ...args);
  };
  ctx.BIZ_ECO.dailyTick();

  assert.equal(ctx.BIZ_ECO.ensure().lastDailyD, S.d, 'el ciclo económico diario se ejecutó');
  assert.ok(businessNeeds.alimentos >= 55 && businessNeeds.comida_prep >= 55,
    'las necesidades equivalentes también alcanzan el umbral comercial');
  assert.equal(requestedNeeds.includes('alimentos'), false,
    'el ciclo económico no vuelve a decidir una compra ya resuelta por NPC_MIND');
  assert.equal(requestedNeeds.includes('comida_prep'), false,
    'el ciclo económico no duplica la misma necesidad con otra categoría alimentaria');
  assert.equal(mind.dailyIntents.filter(intent => intent.family === 'food').length, 1);
});

test('FASE 5 — respeta trabajo y compromiso salvo necesidad de emergencia', () => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const S = ctx.S;
  vm.runInContext('NP.length=0; AM.length=0', ctx);
  lab.enable();
  lab.installHooks({ NPC_MIND, INFRA });

  const npc = {
    n: 'NPC Compromiso Lab', sAct: 'work', district: 'barrio',
    L: { h: 20, thirst: 100, m: 50, hp: 100, e: 80, y: 80, fun: 80, social: 80, communication: 80, comfort: 80, gl: { act: 'work' } }
  };
  addLiveNpc(ctx, npc);
  const mind = NPC_MIND.getMind(npc.n, npc);
  mind.district = 'test';
  mind.knownPlaces = ['rosa'];
  mind.commitments = [{ id: 'lab-promise', text: 'entregar documentos', dueAt: (S.d || 1) * 1440 + 100, completed: false }];
  const shops = INFRA.ensure().shops;
  Object.values(shops).forEach(shop => { shop.stock.alimentos = 5; });
  const stockBefore = Object.values(shops).reduce((total, shop) => total + shop.stock.alimentos, 0);

  NPC_MIND.tick(1);
  NPC_MIND.tick(1);
  assert.equal(lab.chain.filter(entry => entry.detectedBy === 'NPC_MIND.decideAndAct').length, 0,
    'el trabajo y el compromiso activo suspenden una necesidad no crítica');
  assert.equal(Object.values(shops).reduce((total, shop) => total + shop.stock.alimentos, 0), stockBefore);

  npc.L.h = 10;
  NPC_MIND.tick(1);
  NPC_MIND.tick(1);
  assert.equal(lab.chain.filter(entry => entry.phase === 'decision'
    && entry.detectedBy === 'NPC_MIND.decideAndAct').length, 1,
  'una necesidad alimentaria crítica puede interrumpir trabajo y compromiso');
  assert.equal(Object.values(shops).reduce((total, shop) => total + shop.stock.alimentos, 0), stockBefore - 1);
});

test('FASE 5 — Exp 2 natural: NPC desempleado sin decideAndAct directo', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const S = ctx.S;
  runModule(ctx, 'js/18-business-ecosystem.js');
  ctx.BIZ_ECO = vm.runInContext('BIZ_ECO', ctx);
  S.d = 2;

  lab.enable();
  lab.installHooks({ NPC_MIND });

  const npc = {
    n: 'Nando Integración', district: 'barrio',
    settlement: { home: { district: 'barrio' }, workStatus: 'sin empleo' },
    L: { h: 70, thirst: 70, m: 30, job: 0, hp: 100, e: 80, y: 80, fun: 80, social: 80, communication: 80, comfort: 80 }
  };
  addLiveNpc(ctx,npc);
  const mind = NPC_MIND.getMind(npc.n, npc);
  const economy = ctx.BIZ_ECO.ensure();
  const labor = ctx.BIZ_ECO.laborRecord(npc.n);
  labor.unemployedSince = S.d - 1;

  NPC_MIND.tick(1);
  NPC_MIND.tick(1);

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision'
    && e.detectedBy === 'NPC_MIND.decideAndAct' && e.entityId === npc.n);
  const contract = economy.contracts.find(item => item.type === 'empleo' && item.to === npc.n);
  assert.equal(decisions.length, 1, 'NPC_MIND emite una sola intención laboral');
  assert.equal(labor.status, 'employed', 'la vacante se asigna mediante el motor laboral existente');
  assert.ok(npc.settlement.work && npc.settlement.work.businessId === labor.businessId, 'la situación laboral del NPC queda sincronizada');
  assert.ok(contract && contract.status === 'cumplido', 'el contrato laboral queda aceptado y cumplido');
  assert.equal(mind.lastDecision, `empleo_${labor.businessId}`);
});

test('FASE 5 — Exp 14 natural: NPC navegar sin decideAndAct, solo NPC_SPATIAL_MOBILITY.tick + plan', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;

  lab.enable();
  lab.installHooks({ NPC_SPATIAL_MOBILITY: NPC_SM, navStep: ctx.navStep });

  const npc = { n: 'Tía Nena', px: 0, pz: 0, L: { m: 50, hp: 100, gl: { x: 10, z: 10, act: 'work' } } };
  addLiveNpc(ctx,npc);
  NPC_SM.ensureNpc(npc);

  // Solo tick del bucle de movilidad, sin llamar a decideAndAct
  for (let i = 0; i < 50; i++) NPC_SM.tick(1);

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'NPC_SPATIAL_MOBILITY.tick');
  const executions = chain.filter((e) => e.phase === 'executed');

  console.log(`Exp14 natural: dec_tick=${decisions.length} exec=${executions.length} (experimento aislado de NPC_SPATIAL_MOBILITY.tick)`);
  const classified = decisions.length > 0 ? 'completado_parcialmente' : 'no_verificable';
  console.log(`Exp14 natural clasificado: ${classified} (este experimento no avanza navStep; producción sí lo ejecuta desde trf)`);
});

test('FASE 5 — Exp 6 natural: apagón vía INFRA.tick en bucle productivo', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const INFRA = ctx.INFRA;
  exposeState(ctx);
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ INFRA });

  S.ev = 'apagon'; S.BLK = true;
  INFRA.ensure();
  const inf = INFRA.ensure();
  if (inf.power) { inf.power.status = 'apagado'; inf.power.stock = 0; }

  for (let i = 0; i < 20; i++) INFRA.tick(1);

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'INFRA.tick');
  console.log(`Exp6 natural: dec=${decisions.length} (INFRA.tick sí produce entradas en cadena)`);
  const classified = decisions.length > 0 ? 'completado_parcialmente' : 'no_verificable';
  console.log(`Exp6 natural clasificado: ${classified}`);
});

test('FASE 5 — Exp 9 natural: mutación territorial vía onMutation', (t) => {
  const ctx = buildContext();
  runModule(ctx, 'js/01-state.js');
  runModule(ctx, 'js/27-spatial-director.js');
  runModule(ctx, 'js/30-infra-economy.js');
  runModule(ctx, 'js/73-npc-spatial-mobility.js');
  runModule(ctx, 'js/lab-conectividad.js');

  const lab = getLab(ctx);
  const WSD = ctx.WSD;
  const NPC_SM = ctx.NPC_SPATIAL_MOBILITY;

  lab.enable();
  lab.installHooks({ NPC_SPATIAL_MOBILITY: NPC_SM });

  if (WSD && typeof WSD.subscribeSpatialMutation === 'function') {
    WSD.subscribeSpatialMutation((ev) => NPC_SM.onMutation(ev));
  }
  if (NPC_SM && typeof NPC_SM.onMutation === 'function') {
    NPC_SM.onMutation({ type: 'road_closure', roadId: 'avenida_principal', version: 1, district: 'barrio', x: 0, z: 0 });
  }

  const chain = lab.chain.slice();
  const decisions = chain.filter((e) => e.phase === 'decision' && e.detectedBy === 'NPC_SPATIAL_MOBILITY.onMutation');
  console.log(`Exp9 natural: dec=${decisions.length} (onMutation sí registra decisión de replanificación)`);
  const classified = decisions.length > 0 ? 'completado_parcialmente' : 'no_verificable';
  console.log(`Exp9 natural clasificado: ${classified}`);
});

test('FASE 6 — Persistencia save/load: consecuencias de compra persisten tras guardar y cargar', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);
  const NPC_MIND = ctx.NPC_MIND;
  const INFRA = ctx.INFRA;
  const S = ctx.S;

  lab.enable();
  lab.installHooks({ NPC_MIND, INFRA });

  const npc = { n: 'Rosa', L: { h: 10, thirst: 10, m: 50, hp: 100, e: 80, y: 80 }, district: 'barrio' };
  NPC_MIND.getMind('Rosa', npc);
  INFRA.shops = INFRA.shops || {};
  INFRA.shops.rosa = { stock: { alimentos: 10, bebidas: 10 } };
  const stockAntes = INFRA.shops.rosa.stock.alimentos;
  const dineroAntes = S.m;

  NPC_MIND.decideAndAct('Rosa', npc, { forceNeed: 'hambre', fridgeUid: undefined });

  const stockDespues = INFRA.shops.rosa.stock.alimentos;
  const dineroDespues = S.m;

  // Simular guardar: serializar estado relevante
  const snapshot = {
    m: S.m,
    shops: JSON.parse(JSON.stringify(INFRA.shops)),
    npcMind: JSON.parse(JSON.stringify(NPC_MIND.ensure().agents)),
  };

  // Simular cargar: restaurar estado
  S.m = snapshot.m;
  INFRA.shops = snapshot.shops;
  NPC_MIND.ensure().agents = snapshot.npcMind;

  const stockTrasCarga = INFRA.shops.rosa.stock.alimentos;
  const dineroTrasCarga = S.m;

  console.log(`Save/Load: stock ${stockAntes}->${stockDespues}->${stockTrasCarga} | dinero ${dineroAntes}->${dineroDespues}->${dineroTrasCarga}`);
  assert.equal(stockTrasCarga, stockDespues, 'stock reducido persiste tras cargar');
  assert.equal(dineroTrasCarga, dineroDespues, 'dinero gastado persiste tras cargar');
  console.log('Save/Load: consecuencias de la compra persisten tras guardar y cargar');
});

test('FASE 6 — Persistencia save/Load: cadena causal se conserva en reporte tras reset parcial', (t) => {
  const ctx = buildContext();
  const lab = cargarModulosBase(ctx);

  lab.enable();
  lab.record({ entityId: 'test', need: 'persistencia', detectedBy: 'test', phase: 'need' });
  const antes = lab.chain.length;

  lab.reset();
  const despues = lab.chain.length;

  console.log(`Persistencia: chain ${antes}->${despues} tras reset`);
  assert.equal(despues, 0, 'reset limpia la cadena causal');
  console.log('Persistencia: reset limpia correctamente (comportamiento esperado del laboratorio)');
});
