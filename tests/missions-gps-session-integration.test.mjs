import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const stateSrc = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const uiSrc = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
const missionsSrc = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const wsdSrc = readFileSync(new URL('../js/27-spatial-director.js', import.meta.url), 'utf8');
const navSrc = readFileSync(new URL('../js/68-nav-hud.js', import.meta.url), 'utf8');
const initLifeSrc = readFileSync(new URL('../js/80-initial-life-director.js', import.meta.url), 'utf8');
const pilot3dSrc = readFileSync(new URL('../js/60-pilot-3d.mjs', import.meta.url), 'utf8');

const missionCoreSrc = missionsSrc.slice(
  missionsSrc.indexOf('const MISSIONS='),
  missionsSrc.indexOf('// ---------- Fase 3')
);

function createIntegratedHarness() {
  const toasts = [];
  const savedSnapshots = [];
  const B = [
    { n: 'Colmado de Rosa', x: 18, z: 12, w: 6, d: 6, int: { id: 'rosa', entrySide: 'south' } },
    { n: 'Taller de Chino', x: -16, z: -8, w: 7, d: 6, int: { id: 'taller', entrySide: 'south' } },
    { n: 'Casa de cuartos', x: 24, z: -18, w: 8, d: 6, int: { id: 'cuarto', entrySide: 'east' } },
    { n: 'Banca Mireya', x: -24, z: 14, w: 5, d: 5, int: { id: 'banca', entrySide: 'north' } },
    { n: 'Super Lomas', x: -160, z: -40, w: 10, d: 8, int: { id: 'super_lomas', entrySide: 'south' } }
  ];
  const UBOX = [
    { id: 'rosa', bldId: 'rosa', x: 21.5, z: 12.2 }
  ];
  const NP = [
    { n: 'Doña Rosa', x: 18, z: 12, hx: 18, hz: 12, inB: 'rosa', floorId: null },
    { n: 'Vecina Carmen', x: 14, z: 15, hx: 14, hz: 15, inB: null, floorId: null },
    { n: 'Chino, mecánico', x: -16, z: -5, hx: -16, hz: -5, inB: null, floorId: null },
    { n: 'Yeyo, ambulante', x: -10, z: 4, hx: -10, hz: 4, inB: null, floorId: null },
    { n: 'Doña Lourdes, casera', x: 24, z: -18, hx: 24, hz: -18, inB: 'cuarto', floorId: 'cuarto_p2' }
  ];
  const VH = [{ n: 'Patineta eléctrica', veh: 1, t: 'bici', c: '#e63946', x: -4, z: 7 }];
  const pl = { x: 0, z: 6, vx: 0, vz: 0, mv: 0, pose: null, aa: '', at: 0, bk: false };
  const nexusEvents = [];

  const ctx = createContext({
    console,
    Math,
    Date,
    setTimeout,
    clearTimeout,
    JSON,
    Object,
    Array,
    Map,
    Set,
    Number,
    String,
    Boolean,
    window: {},
    localStorage: {
      _m: {},
      getItem(k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; },
      setItem(k, v) { this._m[k] = String(v); },
      removeItem(k) { delete this._m[k]; }
    },
    B,
    UBOX,
    NP,
    VH,
    pl,
    riding: null,
    vel: 0,
    ang: 0,
    CQC: null,
    inBld: null,
    upFloor: null,
    cur: null,
    phoneHistory: [],
    phoneInternetCache: new Set(),
    COMBAT: { live: { active: false, target: null, tracers: [], npcAI: {}, reactions: {} } },
    STREET_FIGHT_ENGINE: {
      _active: false,
      isActive() { return this._active; },
      endFight() { this._active = false; }
    },
    WORLD_ITEMS: { clearAll() { if (ctx.S) ctx.S.groundItems = []; } },
    WORLD_NEXUS: {
      ensure: () => ({ field: { lomas_oeste: { powerStress: 55, sanitationStress: 0, scarcityStress: 0, securityStress: 0 } } }),
      emit: (sig, payload) => nexusEvents.push({ sig, payload }),
      recomputeField: () => {}
    },
    mkV(t, c, x, z) {
      const v = { n: t, veh: 1, t, c, x, z };
      VH.push(v);
      return v;
    },
    phoneMapPlace(id) {
      const b = B.find(x => x.int && x.int.id === id);
      return b ? { id, n: b.n, x: b.x, z: b.z } : null;
    },
    distAt(x, z) {
      if (x < -100) return 'lomas_oeste';
      return 'barrio';
    },
    taskPos: () => (ctx.S && ctx.S.task && Number.isFinite(ctx.S.task.x) ? [ctx.S.task.x, ctx.S.task.z] : null),
    sectorPower: () => false,
    triggerSectorFault: () => {},
    hasElecTool: () => true,
    H: () => {},
    addR: () => {},
    news: () => {},
    msg: () => {},
    adv: () => {},
    anm: () => {},
    toast: m => toasts.push(m),
    save: () => { if (ctx.S) savedSnapshots.push(JSON.parse(JSON.stringify(ctx.S))); },
    applyPlayerLook: () => {},
    closeDlg: () => {},
    rebakeGround: () => {}
  });
  ctx.window = ctx;

  // Minimal D0/S
  runInContext(`
    var D0 = {
      sessionId: '', sessionSeed: null,
      m: 30, bank: 0, e: 80, hp: 100, d: 1, t: 420, ch: 1, intro: 0,
      playerName: 'Alex', rent: 0, shifts: 0, job: 0, task: null,
      st: {}, hon: { g:0, p:0, c:0, m:0, k:0 }, rel: {}, inv: ['agua'],
      edu: { lvl: 0, courses: {} }, biz: {},
      phone: { bat: 88, data: 120 },
      camp: { active: {}, done: {}, failed: {}, abandoned: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [], tracked: null, emergent: [] },
      spatial: { customBuildings: {}, demolished: [], history: [], addresses: {} },
      worldGen: { version: 0, seed: 0, generated: false, buildingIds: [], report: null },
      audioCfg: { vol: 0.7, radioOn: 0 },
      driveMode: 'steer_north',
      groundItems: []
    };
    var S = JSON.parse(JSON.stringify(D0));
  `, ctx);

  // Extract GAME_SESSION + resetForNewGame + startGeneratedWorld from 06-ui.js
  const gsStart = uiSrc.indexOf('let _crBg=0;');
  const gsEnd = uiSrc.indexOf('function applyCreatorOrigin(');
  runInContext(uiSrc.slice(gsStart, gsEnd), ctx);

  // Load MD + NAV_HUD
  runInContext(missionCoreSrc + '\nthis.MD = MD; this.MISSIONS = MISSIONS;', ctx);
  runInContext(navSrc, ctx);

  return { ctx, B, UBOX, NP, VH, pl, toasts, savedSnapshots, nexusEvents };
}

test('FASE 1: 120 nuevas partidas sin recargar garantizan aislamiento total de sesión, vehículos, combate, edificios y temporizadores', () => {
  const { ctx, B, VH, NP, pl } = createIntegratedHarness();
  const seenSessions = new Set();

  // Simular WSD con edificios custom y caché de navegación
  let wsdResetCalls = 0;
  ctx.WSD = {
    DISTRICTS: { barrio: {}, ciudad: {} },
    entities: {},
    _routeCache: { 'ped:a:b': { ok: true } },
    ensure() {},
    clearNavigationCaches() { this._routeCache = {}; },
    resetSession(ids) {
      wsdResetCalls++;
      for (const id of ids) {
        const idx = B.findIndex(b => b.wsdId === id);
        if (idx >= 0) B.splice(idx, 1);
        delete this.entities[id];
      }
      this._routeCache = {};
      return { ok: true, removed: ids.length };
    }
  };

  for (let i = 0; i < 120; i++) {
    // Contaminar el mundo antes de iniciar nueva partida
    const customId = `custom_bld_${i}`;
    B.push({ n: `Edificio ${i}`, x: 50 + i, z: 50, w: 6, d: 6, wsdId: customId });
    ctx.S.spatial.customBuildings[customId] = { id: customId, name: `Edificio ${i}` };
    ctx.S.worldGen.buildingIds = [customId];
    ctx.S.m = 9999;
    ctx.S.audioCfg = { vol: 0.42, radioOn: 1 };
    ctx.S.driveMode = 'rotary';
    VH.push({ n: 'Carro viejo', veh: 1, t: 'car', x: 99, z: 99 });
    ctx.riding = VH[VH.length - 1];
    ctx.CQC = { foe: NP[0], foeHp: 40 };
    ctx.COMBAT.live.active = true;
    ctx.STREET_FIGHT_ENGINE._active = true;
    ctx.inBld = B[0];
    ctx.upFloor = { id: 'cuarto_p2' };
    NP[1].x = 250;
    NP[1]._hostile = true;

    let staleTimerFired = false;
    ctx.GAME_SESSION.schedule(() => { staleTimerFired = true; }, 5);

    // Iniciar nueva partida
    const res = ctx.resetForNewGame({ seed: `origin_${i}`, mode: i % 2 === 0 ? 'random' : 'custom' });
    const worldRes = ctx.startGeneratedWorld();

    assert.equal(worldRes.ok, true);
    assert.ok(res.sessionId && !seenSessions.has(res.sessionId), 'Cada partida debe tener sessionId único');
    seenSessions.add(res.sessionId);
    assert.equal(ctx.S.sessionSeed, `origin_${i}`);
    assert.equal(ctx.S.m, 30, 'Dinero debe reiniciarse');
    assert.equal(ctx.riding, null, 'Referencia al vehículo conducido debe limpiarse');
    assert.equal(VH.length, 1, 'Solo debe quedar el vehículo base inicial');
    assert.equal(ctx.CQC, null, 'Combate CQC anterior debe limpiarse');
    assert.equal(ctx.COMBAT.live.active, false, 'COMBAT.live debe limpiarse');
    assert.equal(ctx.STREET_FIGHT_ENGINE.isActive(), false, 'Pelea callejera debe terminar');
    assert.equal(ctx.inBld, null, 'Referencia interior debe limpiarse');
    assert.equal(ctx.upFloor, null, 'Referencia planta superior debe limpiarse');
    assert.equal(B.some(b => b.wsdId === customId), false, 'Edificios personalizados anteriores deben eliminarse');
    assert.equal(Object.keys(ctx.WSD._routeCache).length, 0, 'Caché de navegación debe limpiarse');
    assert.equal(NP[1].x, 14, 'NPCs modificados deben restaurarse');
    assert.equal(NP[1]._hostile, undefined);
    assert.equal(ctx.GAME_SESSION.pendingTimers, 0, 'Temporizadores de partida anterior deben cancelarse');
    assert.equal(staleTimerFired, false);
    // Preferencias globales conservadas
    assert.equal(ctx.S.audioCfg.vol, 0.42);
    assert.equal(ctx.S.driveMode, 'rotary');
  }

  assert.equal(seenSessions.size, 120);
  assert.ok(wsdResetCalls >= 120);
});

test('FASE 2: Motor de misiones bloquea pistas inexistentes, resoluciones sin requisitos y contratos no aceptados o remotos', () => {
  const { ctx, pl } = createIntegratedHarness();
  const { MD } = ctx;

  // Estados iniciales
  assert.equal(MD.getState('ch1_cuenta_luz'), MD.STATES.AVAILABLE);
  MD.start('ch1_cuenta_luz');
  assert.equal(MD.getState('ch1_cuenta_luz'), MD.STATES.ACCEPTED);

  // Pista inexistente rechazada
  assert.equal(MD.clue('ch1_cuenta_luz', 'pista_inventada_xyz'), false);
  assert.equal(ctx.S.camp.active.ch1_cuenta_luz.clues.length, 0);

  // No se puede resolver sin completar objetivos/pistas
  const premature = MD.resolve('ch1_cuenta_luz', 'expose');
  assert.match(premature, /no cumples los objetivos/i);
  assert.equal(ctx.S.camp.done.ch1_cuenta_luz, undefined);

  // Pista real #1 -> EN PROGRESO
  assert.equal(MD.clue('ch1_cuenta_luz', 'carmen'), true);
  assert.equal(MD.getState('ch1_cuenta_luz'), MD.STATES.IN_PROGRESS);
  assert.match(MD.resolve('ch1_cuenta_luz', 'expose'), /no cumples los objetivos/i);

  // Pista real #2 -> LISTA PARA ENTREGAR
  assert.equal(MD.clue('ch1_cuenta_luz', 'ubox'), true);
  assert.equal(MD.getState('ch1_cuenta_luz'), MD.STATES.READY);

  // Resolución válida + recompensa única (no repetible)
  MD.resolve('ch1_cuenta_luz', 'repair');
  assert.equal(MD.getState('ch1_cuenta_luz'), MD.STATES.COMPLETED);
  const cashAfter = ctx.S.m;
  assert.match(MD.resolve('ch1_cuenta_luz', 'repair'), /ya fue completada/i);
  assert.equal(ctx.S.m, cashAfter);

  // Abandono y reanudación
  MD.start('ch1_favor');
  assert.equal(MD.abandon('ch1_favor'), true);
  assert.equal(MD.getState('ch1_favor'), MD.STATES.ABANDONED);
  assert.equal(MD.canStart('ch1_favor'), true);
  MD.start('ch1_favor');
  assert.equal(MD.getState('ch1_favor'), MD.STATES.ACCEPTED);

  // Contratos emergentes: bloquea cobrar sin aceptar Y bloquea cobrar lejos del distrito
  const contracts = MD.syncEmergentContracts();
  assert.equal(contracts.length, 1);
  const cid = contracts[0].id;
  const beforeMoney = ctx.S.m;
  assert.match(MD.completeEmergent(cid), /debes aceptar/i);
  assert.equal(ctx.S.m, beforeMoney);

  MD.acceptEmergent(cid);
  // Jugador en Barrio Sur (lejos de lomas_oeste) -> bloqueado, marca GPS
  pl.x = 0; pl.z = 6;
  assert.match(MD.completeEmergent(cid), /acudir físicamente/i);
  assert.equal(ctx.S.m, beforeMoney);

  // Jugador viaja físicamente a lomas_oeste -> permite completar
  pl.x = -158; pl.z = -40;
  const okMsg = MD.completeEmergent(cid);
  assert.match(okMsg, /Completaste/i);
  assert.ok(ctx.S.m > beforeMoney);
});

test('FASE 3 & 4: GPS unificado sigue el siguiente paso/NPC móvil, separa ruta personal de misiones, limpia destinos inválidos y distingue interiores', () => {
  const { ctx, NP, pl } = createIntegratedHarness();
  const { MD, NAV_HUD } = ctx;

  // setGpsTarget existe y funciona para actividades iniciales
  assert.equal(typeof NAV_HUD.setGpsTarget, 'function');
  assert.equal(typeof NAV_HUD.setGpsRoute, 'function');
  assert.equal(NAV_HUD.setGpsTarget({ x: 30, z: 20, label: 'Evento inicial', kind: 'dynamic_event', source: 'activity' }), true);
  assert.equal(NAV_HUD.resolveGpsTarget().kind, 'dynamic_event');
  NAV_HUD.clearMissionRoute();

  // Misión con múltiples pasos: el GPS señala primero a Vecina Carmen (pista 1), luego a la caja UBOX (pista 2), luego a Doña Rosa (entrega)
  MD.start('ch1_cuenta_luz');
  const step1 = NAV_HUD.resolveGpsTarget();
  assert.equal(step1.kind, 'main_mission');
  assert.equal(step1.color, '#facc15');
  assert.equal(step1.entity, 'Vecina Carmen');
  assert.equal(step1.x, 14);

  // Si Vecina Carmen se mueve, el GPS la sigue dinámicamente
  NP[1].x = 28; NP[1].z = 19;
  const step1Moved = NAV_HUD.resolveGpsTarget();
  assert.equal(step1Moved.x, 28);
  assert.equal(step1Moved.z, 19);

  // Recoger pista 1 -> el GPS avanza automáticamente a la caja UBOX
  MD.clue('ch1_cuenta_luz', 'carmen');
  const step2 = NAV_HUD.resolveGpsTarget();
  assert.equal(step2.x, 21.5);
  assert.equal(step2.z, 12.2);

  // Recoger pista 2 -> el GPS avanza a Doña Rosa (que está en interior 'rosa') y guía a la puerta de entrada exterior
  MD.clue('ch1_cuenta_luz', 'ubox');
  const step3 = NAV_HUD.resolveGpsTarget();
  assert.equal(step3.entity, 'Doña Rosa');
  assert.equal(step3.targetSpace, 'interior');
  assert.equal(step3.floorRelation, 'enter');
  assert.equal(step3.navX, 18);
  assert.equal(step3.navZ, 7.9); // Puerta sur 3D/física del edificio (z=12 - d/2=3 - 1.1)

  // Pausar misión NO elimina la ruta GPS personal del jugador
  NAV_HUD.setPersonalRoute('taller');
  assert.equal(NAV_HUD.resolveGpsTarget().kind, 'gps');
  MD.untrack();
  const stillPersonal = NAV_HUD.resolveGpsTarget();
  assert.equal(stillPersonal.kind, 'gps');
  assert.equal(stillPersonal.label, 'Taller de Chino');

  // Destino inexistente se limpia automáticamente sin borrar misiones activas
  ctx.S.phone.personalRoute = { id: 'lugar_inexistente_999', placeId: 'lugar_inexistente_999' };
  ctx.S.phone.route = 'lugar_inexistente_999';
  ctx.S.phone.routeSource = 'personal';
  MD.track('ch1_cuenta_luz');
  const resolved = NAV_HUD.resolveGpsTarget();
  assert.equal(ctx.S.phone.personalRoute, undefined);
  assert.equal(resolved.kind, 'main_mission');
  assert.ok(ctx.S.camp.active.ch1_cuenta_luz, 'La misión activa sigue intacta');
});

test('FASE 4: GPS usa la red vial WSD para distancia real y recalcula al cerrar calles', () => {
  const { ctx, pl } = createIntegratedHarness();
  const { NAV_HUD } = ctx;

  let roadClosed = false;
  ctx.WSD = {
    isRoadClosed: id => roadClosed && id === 'av_directa',
    findRoute(from, to, mode) {
      if (!roadClosed) {
        return {
          ok: true,
          mode,
          path: [{ x: 0, z: 20 }, { x: 40, z: 20 }],
          roadIds: ['av_directa']
        };
      }
      return {
        ok: true,
        mode,
        path: [{ x: 0, z: 45 }, { x: 40, z: 45 }],
        roadIds: ['av_alterna']
      };
    }
  };

  pl.x = 0; pl.z = 0;
  NAV_HUD.setPersonalRoute({ id: 'dest_wsd', x: 40, z: 0, label: 'Puerto' });
  const r1 = NAV_HUD.resolveGpsTarget();
  assert.equal(r1.routeOk, true);
  // Distancia real por red (0,0 -> 0,20 -> 40,20 -> 40,0 = 80m) > línea recta (40m)
  assert.equal(r1.straightDist, 40);
  assert.equal(r1.routeDist, 80);
  assert.ok(r1.waypoints.length >= 4);

  // Cerrar la avenida directa -> GPS recalcula automáticamente por ruta alterna (130m)
  roadClosed = true;
  const r2 = NAV_HUD.resolveGpsTarget();
  assert.equal(r2.routeDist, 130);
});

test('FASE 5: Three.js pilot habilita balizas 3D sincronizadas con NAV_HUD, trazado de ruta y resetSession', () => {
  assert.match(pilot3dSrc, /marker\.name='gps-navigation-beacon'/);
  assert.match(pilot3dSrc, /routeLine\.name='gps-route-line'/);
  assert.match(pilot3dSrc, /window\.NAV_HUD/);
  assert.match(pilot3dSrc, /m\.visible=true/);
  assert.match(pilot3dSrc, /gpsEdge3d/);
  assert.match(pilot3dSrc, /state\.resetSession=/);
  assert.match(pilot3dSrc, /state\.rebuildWorld=/);
});
