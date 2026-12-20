import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const systemsSrc = readFileSync(new URL('../js/03-systems.js', import.meta.url), 'utf8');
const stateSrc = readFileSync(new URL('../js/01-state.js', import.meta.url), 'utf8');
const lifeSrc = readFileSync(new URL('../js/76-player-life.js', import.meta.url), 'utf8');
const dialogueSrc = readFileSync(new URL('../js/55-dialogue-world.js', import.meta.url), 'utf8');
const homeSrc = readFileSync(new URL('../js/20-home-system.js', import.meta.url), 'utf8');

test('Inversor muestra carga/Wh reales y permite mejorar capacidad a 5kWh y 10kWh', () => {
  const S = { m: 1000, util: { luz: 'none', inv: 0, invCharge: 0 } };
  const ctx = createContext({
    S, upFloor: null, toast() {}, save() {}, ensureWaterState() {},
    homeGridPowerAvailable: () => false
  });
  const start = systemsSrc.indexOf('const INVERTER_TIERS=');
  const end = systemsSrc.indexOf('function homeGridPowerAvailable(', start);
  runInContext(systemsSrc.slice(start, end), ctx);

  let st = ctx.getInverterStatus();
  assert.equal(st.installed, false);
  const r1 = ctx.upgradeInverter();
  assert.equal(r1.ok, true);
  st = ctx.getInverterStatus();
  assert.equal(st.level, 1);
  assert.equal(st.whMax, 2500);
  assert.equal(st.pct, 100);

  const r2 = ctx.upgradeInverter();
  assert.equal(r2.ok, true);
  assert.equal(ctx.getInverterStatus().whMax, 5000);

  const r3 = ctx.upgradeInverter();
  assert.equal(r3.ok, true);
  assert.equal(ctx.getInverterStatus().whMax, 10000);
  assert.equal(ctx.getInverterStatus().nextTier, null);
});

test('Expediente policial registra motivo incluso en delitos con rostro cubierto y abre panel de multas', () => {
  const views = [];
  const S = { d: 3, wanted: 0, fines: 0, charges: [], fineLog: [], impound: {}, ev: 'normal', mask: 1 };
  const ctx = createContext({
    S, pl: { x: 0, z: 0 }, TR: [], COPS: [], evadeT: 0,
    distAt: () => 'ciudad', clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    H() {}, toast() {}, news() {}, esc: String,
    show(view, msg, html) { views.push({ view, msg, html }); }
  });
  const start = systemsSrc.indexOf('function clearPolice(');
  const end = systemsSrc.indexOf('function payFines(', start);
  runInContext(systemsSrc.slice(start, end), ctx);

  ctx.addCrime(2, 'Sabotaje eléctrico nocturno', 65, true, true);
  assert.equal(S.wanted, 2);
  assert.equal(S.wantedReason, 'Sabotaje eléctrico nocturno');
  assert.equal(S.fineLog.length, 1);
  assert.equal(S.fineLog[0].anon, true);

  ctx.openPoliceRecordDlg();
  assert.match(views.at(-1).html, /Sabotaje eléctrico nocturno/);
  assert.match(views.at(-1).html, /Buscado Nivel 2/);
});

test('Doña Rosa habla en primera persona sobre Colmado de Rosa', () => {
  const ctx = createContext({
    S: { d: 1, ev: 'normal', job: 0 },
    DINFO: { barrio: { n: 'Barrio Sur' } },
    NPC_MIND: {
      PLACE_DIRECTORY: {
        comida: [{ id: 'rosa', n: 'Colmado de Rosa', district: 'barrio' }]
      },
      getMind: () => ({ knownPlaces: ['rosa'], needs: {}, memory: [], knownFacts: [] })
    }
  });
  runInContext(dialogueSrc + '\nthis.DIALOGUE_WORLD=DIALOGUE_WORLD;', ctx);
  const rosa = { n: 'Doña Rosa', idx: 0 };
  const reply = ctx.DIALOGUE_WORLD.askAboutPlace(rosa, 'rosa');
  assert.match(reply, /mi local/i);
  assert.doesNotMatch(reply, /Es lo que sé de ahí/i);
});

test('Linterna LED se enciende, apaga, consume pilas y se recarga con pilas AA', () => {
  const S = { inv: ['linterna', 'pilas'], flashlightOn: false, flashlightBat: 100 };
  const ctx = createContext({ S });
  const start = stateSrc.indexOf('function toggleFlashlight(');
  const end = stateSrc.indexOf('const HAIR_TYPES=', start);
  runInContext(stateSrc.slice(start, end), ctx);

  const onMsg = ctx.toggleFlashlight();
  assert.equal(S.flashlightOn, true);
  assert.match(onMsg, /encendida/i);

  S.flashlightBat = 0;
  S.flashlightOn = false;
  const autoRecharge = ctx.toggleFlashlight();
  assert.equal(S.flashlightOn, true);
  assert.equal(S.flashlightBat, 100);
  assert.equal(S.inv.includes('pilas'), false);
  assert.match(autoRecharge, /Cambiaste las pilas/i);
});

test('Inodoro sin agua deja el inodoro sucio, baja higiene/limpieza y genera reacción vecinal', () => {
  const shouts = [];
  const S = { d: 2, y: 80, toiletDueDay: 2 };
  const pr = { cleanliness: 90 };
  const ctx = createContext({
    S, pl: { x: 0, z: 0 }, upFloor: { id: 'casa_barrio' }, inBld: null,
    NP: [{ n: 'Vecina Carmen', x: 2, z: 2, vis: 1 }], AM: [],
    HOME: { ensure: () => ({ props: { casa_barrio: pr } }) },
    advanceGameMinutes() {}, consumeHomeWater: () => ({ ok: false, reason: 'Sin agua' }),
    shout(who, txt) { shouts.push({ who: who.n, txt }); }, addR() {}, H() {}
  });
  const start = stateSrc.indexOf('function useToilet(');
  const end = stateSrc.indexOf('function toggleFlashlight(', start);
  runInContext(stateSrc.slice(start, end), ctx);

  const res = ctx.useToilet();
  assert.match(res, /SIN AGUA/i);
  assert.equal(S.dirtyToilets.casa_barrio, 1);
  assert.equal(pr.cleanliness, 72);
  assert.equal(S.y, 74);
  assert.equal(shouts.length, 1);
});

test('Al aguantar el baño al límite ocurre accidente: suelta caca, ensucia ropa, baja higiene y reputación', () => {
  const shouts = [], honor = [], toasts = [];
  const S = { d: 5, t: 600, y: 80, e: 80, wardrobe: { dirty: 0 }, playerName: 'Alex' };
  const poops = [];
  const ctx = createContext({
    S, pl: { x: 10, z: 10, fx: 1 }, upFloor: null, inBld: null, tm: 50,
    OUTFITS: [{ n: 'Básico', price: 0 }],
    NP: [{ n: 'Doña Rosa', x: 12, z: 10, vis: 1 }], AM: [],
    ANIMALIA: { ensure: () => ({ poops }) },
    anm() {}, shout(who, txt) { shouts.push({ who: who.n || 'player', txt }); },
    addR() {}, H(f, v) { honor.push([f, v]); }, news() {}, toast(m) { toasts.push(m); }
  });
  runInContext(lifeSrc + '\nthis.PLAYER_LIFE=PLAYER_LIFE;', ctx);
  ctx.PLAYER_LIFE.state().due = ctx.PLAYER_LIFE.now() - 40;
  ctx.PLAYER_LIFE.tick(5, 'walk');

  assert.equal(poops.length, 1);
  assert.equal(poops[0].species, 'player');
  assert.equal(S.wardrobe.dirty, 55);
  assert.ok(S.y < 50);
  assert.ok(honor.some(([f, v]) => f === 'g' && v < 0));
  assert.ok(shouts.length >= 2);
  assert.ok(toasts.some(t => /accidente/i.test(t)));
});

test('WORK_SHIFT gestiona barra de progreso, pausa si te alejas y releva al NPC durante el turno', () => {
  const elMap = {
    workShiftHud: { hidden: true, classList: { toggle() {}, remove() {} } },
    workShiftTitle: { textContent: '' },
    workShiftPct: { textContent: '' },
    workShiftFill: { style: { width: '0%' } },
    workShiftSub: { textContent: '' }
  };
  let completed = false;
  const ctx = createContext({
    pl: { x: 0, z: 0 },
    document: { getElementById: id => elMap[id] || null },
    closeDlg() {}, anm() {}, adv() {}, toast() {}
  });
  const start = systemsSrc.indexOf('const WORK_SHIFT=');
  const end = systemsSrc.indexOf('// ---------- Sistema de Educación', start);
  runInContext(systemsSrc.slice(start, end) + '\nthis.WORK_SHIFT=WORK_SHIFT;', ctx);

  ctx.WORK_SHIFT.start({
    title: 'Cubriendo Colmado',
    durationSec: 4,
    gameMinutes: 60,
    stayPos: { x: 0, z: 0 },
    maxRadius: 5,
    npcRelieved: 'Doña Rosa',
    onComplete: () => { completed = true; return 'Pagado'; }
  });
  assert.equal(ctx.WORK_SHIFT.isRelieved('Doña Rosa'), true);
  assert.equal(elMap.workShiftHud.hidden, false);

  // Si te alejas, pausa
  ctx.pl.x = 20;
  ctx.WORK_SHIFT.tick(2);
  assert.equal(ctx.WORK_SHIFT.active.paused, true);
  assert.equal(completed, false);

  // Regresas al mostrador y completas el turno
  ctx.pl.x = 0;
  ctx.WORK_SHIFT.tick(4.1);
  assert.equal(completed, true);
  assert.equal(ctx.WORK_SHIFT.isRelieved('Doña Rosa'), false);
  assert.equal(elMap.workShiftHud.hidden, true);
});

test('Comprar vivienda vacía quita muebles base y construir expansión genera sala específica', () => {
  const FLOORS = {
    casa_barrio: {
      id: 'casa_barrio', n: 'Casa', w: 16, d: 10, st: [
        { k: 'bed', n: 'Cama' },
        { k: 'sofa', n: 'Sofá' },
        { k: 'door', n: 'Puerta' },
        { k: 'toilet', n: 'Inodoro' }
      ]
    }
  };
  const S = { m: 10000, d: 1, home: {}, homeSys: null };
  const ctx = createContext({
    S, FLOORS, B: [], DINFO: { barrio: { n: 'Barrio Sur' } },
    defaultHomeSys: () => ({ inited: 0, props: {}, storage: [], history: [] }),
    payFunds(cost) { S.m -= cost; return ''; },
    H() {}, news() {}, save() {}, toast() {},
    esc: String
  });
  runInContext(homeSrc + '\nthis.HOME=HOME;', ctx);

  ctx.HOME.buyProperty('casa_barrio', 'cash', { furnished: false });
  assert.equal(FLOORS.casa_barrio.st.some(s => s.k === 'bed' || s.k === 'sofa'), false);
  assert.equal(FLOORS.casa_barrio.st.some(s => s.k === 'door'), true);

  const flId = ctx.HOME.buildExpansionFloor('casa_barrio', 'nuevo_bano');
  assert.equal(flId, 'exp_casa_barrio_nuevo_bano');
  assert.match(FLOORS[flId].n, /Segundo Baño/i);
  assert.ok(FLOORS[flId].st.some(s => s.k === 'shower'));
  assert.ok(FLOORS[flId].st.some(s => s.k === 'toilet'));

  const flGarage = ctx.HOME.buildExpansionFloor('casa_barrio', 'marquesina_garaje');
  assert.match(FLOORS[flGarage].n, /Marquesina/i);
});
