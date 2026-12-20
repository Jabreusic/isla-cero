import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const setup = readFileSync(new URL('tests/districts-integration.test.mjs', root), 'utf8');
const createWorld = new Function(
  'readFileSync', 'vm', 'root',
  setup.slice(setup.indexOf('function createFullWorldContext()'), setup.indexOf("test('el sistema procedural")) +
  ';return createFullWorldContext;'
)(readFileSync, vm, root);

function makeCtx() {
  const { ctx } = createWorld();
  vm.runInContext(readFileSync(new URL('js/65-animalia.js', root), 'utf8'), ctx);
  vm.runInContext(readFileSync(new URL('js/78a-cruces-catalog.js', root), 'utf8'), ctx);
  vm.runInContext(readFileSync(new URL('js/78-dominican-street-life.js', root), 'utf8'), ctx);
  return ctx;
}

test('1. Identidad: sin referencias visibles a Extraños y Locos y catálogo de 64 personajes en 12 categorías', () => {
  const files = [
    'js/78a-cruces-catalog.js',
    'js/78-dominican-street-life.js',
    'js/09-missions.js',
    'js/06-ui.js'
  ];
  for (const f of files) {
    const src = readFileSync(new URL(f, root), 'utf8');
    assert.doesNotMatch(src, /Extraños y Locos/i, `Found legacy label in ${f}`);
  }
  const ctx = makeCtx();
  const res = vm.runInContext(`(() => {
    const list = CERO_ENCOUNTER_DIRECTOR.getCatalog();
    const cats = new Set(list.map(c => c.category));
    const states = Object.values(CERO_ENCOUNTER_DIRECTOR.STATES);
    const completeIdentity = list.every(c =>
      c.id && c.name && c.realName && c.identity.personality && c.identity.history &&
      c.identity.occupation && c.identity.motivation && c.identity.problemOrDesire &&
      c.identity.weaknesses && c.identity.routine && c.identity.speechStyle &&
      c.identity.postMeetingBehavior && c.appearance.reasonToBeThere
    );
    return { count: list.length, catsCount: cats.size, statesCount: states.length, completeIdentity };
  })()`, ctx);
  assert.equal(res.count, 64);
  assert.equal(res.catsCount, 12);
  assert.equal(res.statesCount, 13);
  assert.equal(res.completeIdentity, true);
});

test('2. Migración de partidas antiguas preserva IDs y progreso sin marcar historias completadas', () => {
  const ctx = makeCtx();
  const res = vm.runInContext(`(() => {
    delete S.crucesDeCero;
    S.streetLife = { met: { abuelo_radio: 3, dona_chisme_5g: 5 }, bottles: [], collectedBottles: 0, coroDrinks: 0 };
    CERO_ENCOUNTER_DIRECTOR.ensure();
    const r1 = CERO_ENCOUNTER_DIRECTOR.getRecord('abuelo_radio');
    const r2 = CERO_ENCOUNTER_DIRECTOR.getRecord('dona_chisme_5g');
    const r3 = CERO_ENCOUNTER_DIRECTOR.getRecord('ex_consorcio');
    return {
      r1State: r1.state, r1Day: r1.firstMetDay, r1Migrated: r1.migratedFromLegacy,
      r2State: r2.state, r2Day: r2.firstMetDay,
      r3State: r3.state, r3Discovered: r3.discovered
    };
  })()`, ctx);
  assert.equal(res.r1State, 'conversado');
  assert.equal(res.r1Day, 3);
  assert.equal(res.r1Migrated, true);
  assert.equal(res.r2State, 'conversado');
  assert.equal(res.r2Day, 5);
  assert.equal(res.r3State, 'no_descubierto');
  assert.equal(res.r3Discovered, false);
});

test('3. Condiciones de aparición individuales y ubicación segura (proximidad sola NO basta)', () => {
  const ctx = makeCtx();
  const res = vm.runInContext(`(() => {
    // Don Paraguas solo aparece cuando llueve
    RAIN = 0; S.ev = ''; S.t = 720; // 12:00 despejado
    pl.x = -10; pl.z = -162; // Justo encima de Don Paraguas
    const clearEval = CERO_ENCOUNTER_DIRECTOR.evaluateSpawnConditions('vendedor_sombrillas', { ignoreProbability: true });
    RAIN = 0.7; S.ev = 'tormenta';
    const rainEval = CERO_ENCOUNTER_DIRECTOR.evaluateSpawnConditions('vendedor_sombrillas', { ignoreProbability: true });

    // El Técnico Fugitivo solo aparece de noche/apagón
    RAIN = 0; S.ev = ''; BLK = 0; S.t = 720;
    const dayEval = CERO_ENCOUNTER_DIRECTOR.evaluateSpawnConditions('ex_consorcio', { ignoreProbability: true });
    S.ev = 'apagon'; BLK = 1; S.t = 1320; // 22:00 apagón
    const nightBlkEval = CERO_ENCOUNTER_DIRECTOR.evaluateSpawnConditions('ex_consorcio', { ignoreProbability: true });

    // Ubicación segura: un punto sobre la carretera central (x=0, z=0) o en el mar (x=120) no es seguro y se corrige
    const roadCheck = CERO_ENCOUNTER_DIRECTOR.isPointSafe(0, 0);
    const oceanCheck = CERO_ENCOUNTER_DIRECTOR.isPointSafe(120, -50);
    const safeAdj = CERO_ENCOUNTER_DIRECTOR.findSafeSpawnPoint(0, 12);

    // Todos los 64 personajes tienen un punto seguro resoluble
    const allSafe = CERO_ENCOUNTER_DIRECTOR.getCatalog().every(c =>
      CERO_ENCOUNTER_DIRECTOR.findSafeSpawnPoint(c.x, c.z).ok
    );

    return {
      clearEligible: clearEval.eligible,
      clearFailed: clearEval.failedReasons,
      rainEligible: rainEval.eligible,
      dayEligible: dayEval.eligible,
      nightBlkEligible: nightBlkEval.eligible,
      roadOk: roadCheck.ok,
      oceanOk: oceanCheck.ok,
      safeAdjOk: safeAdj.ok,
      safeAdjOffRoad: Math.abs(safeAdj.x) >= 3.55,
      allSafe
    };
  })()`, ctx);
  assert.equal(res.clearEligible, false);
  assert.ok(res.clearFailed.includes('weather_mismatch'));
  assert.equal(res.rainEligible, true);
  assert.equal(res.dayEligible, false);
  assert.equal(res.nightBlkEligible, true);
  assert.equal(res.roadOk, false);
  assert.equal(res.oceanOk, false);
  assert.equal(res.safeAdjOk, true);
  assert.equal(res.safeAdjOffRoad, true);
  assert.equal(res.allSafe, true);
});

test('4. Objetivos reales: ANIMALIA (gato Tigre), entrega real, reparación vehicular y necesidad financiera verificable', () => {
  const ctx = makeCtx();
  const res = vm.runInContext(`(() => {
    ANIMALIA.init();
    S.m = 100; S.e = 80; S.inv = [];

    // A. Animal real en ANIMALIA (Doña Michi)
    const a1 = CERO_ENCOUNTER_DIRECTOR.accept('gato_loco_lady');
    // No se resuelve instantáneamente al aceptar
    const premature = CERO_ENCOUNTER_DIRECTOR.completeObjective('gato_loco_lady');
    const tigre = ANIMALIA.getById('cruce_animal_gato_loco_lady');
    // Ir físicamente hasta Tigre
    pl.x = tigre.x; pl.z = tigre.z;
    CERO_ENCOUNTER_DIRECTOR.tick(0.5);
    const completedAnimal = CERO_ENCOUNTER_DIRECTOR.completeObjective('gato_loco_lady');
    // Anti-explotación: no puede cobrar dos veces
    const recMichi = CERO_ENCOUNTER_DIRECTOR.getRecord('gato_loco_lady');

    // B. Entrega real (Flash de Barrio Sur)
    const b1 = CERO_ENCOUNTER_DIRECTOR.accept('repartidor_sin_frenos');
    const hasEmpanada = S.inv.includes('empanada');
    const prematureDel = CERO_ENCOUNTER_DIRECTOR.completeObjective('repartidor_sin_frenos');
    pl.x = -12; pl.z = -90; // Mini Market Central
    CERO_ENCOUNTER_DIRECTOR.tick(0.5);
    const completedDel = CERO_ENCOUNTER_DIRECTOR.completeObjective('repartidor_sin_frenos');

    // C. Reparación vehicular real (Wilber el Camionero)
    CERO_ENCOUNTER_DIRECTOR.accept('camionero_cuentero');
    const noOil = CERO_ENCOUNTER_DIRECTOR.completeObjective('camionero_cuentero');
    S.inv.push('aceite');
    const withOil = CERO_ENCOUNTER_DIRECTOR.completeObjective('camionero_cuentero');

    // D. Necesidad financiera verificable (Doña Mela: déficit $14)
    const cashBeforeMela = S.m;
    CERO_ENCOUNTER_DIRECTOR.accept('senora_empanadas');
    const melaDone = CERO_ENCOUNTER_DIRECTOR.completeObjective('senora_empanadas');
    const cashDiffMela = S.m - cashBeforeMela;

    return {
      aState: a1.state,
      prematureOk: premature.ok,
      tigreExists: !!tigre,
      completedAnimalOk: completedAnimal.ok,
      michiStateAfter: recMichi.state,
      hasEmpanada,
      prematureDelOk: prematureDel.ok,
      completedDelOk: completedDel.ok,
      noOilOk: noOil.ok,
      withOilOk: withOil.ok,
      melaDoneOk: melaDone.ok,
      cashDiffMela
    };
  })()`, ctx);
  assert.equal(res.aState, 'en_desarrollo');
  assert.equal(res.prematureOk, false);
  assert.equal(res.tigreExists, true);
  assert.equal(res.completedAnimalOk, true);
  assert.equal(res.michiStateAfter, 'resuelto');
  assert.equal(res.hasEmpanada, true);
  assert.equal(res.prematureDelOk, false);
  assert.equal(res.completedDelOk, true);
  assert.equal(res.noOilOk, false);
  assert.equal(res.withOilOk, true);
  assert.equal(res.melaDoneOk, true);
  assert.equal(res.cashDiffMela, -14);
});

test('5. Carrera con checkpoints reales, estafa desenmascarable, comerciante recurrente, capítulos y descubrimiento orgánico sin GPS', () => {
  const ctx = makeCtx();
  const res = vm.runInContext(`(() => {
    S.m = 100; S.e = 90; S.inv = [];

    // A. Carrera real (Yoni Turbo)
    CERO_ENCOUNTER_DIRECTOR.accept('patinador_loco');
    const beforeCp = CERO_ENCOUNTER_DIRECTOR.completeObjective('patinador_loco');
    const cps = CERO_ENCOUNTER_DIRECTOR.getRecord('patinador_loco').activeObjective.checkpoints;
    for (const cp of cps) {
      pl.x = cp.x; pl.z = cp.z;
      CERO_ENCOUNTER_DIRECTOR.tick(1);
    }
    const afterCp = CERO_ENCOUNTER_DIRECTOR.completeObjective('patinador_loco');

    // B. Estafa (CeroCoin Bro): investigar permite desenmascarar sin perder dinero
    const cashBeforeScam = S.m;
    CERO_ENCOUNTER_DIRECTOR.investigate('estafador_cripto');
    CERO_ENCOUNTER_DIRECTOR.accept('estafador_cripto');
    const exposed = CERO_ENCOUNTER_DIRECTOR.completeObjective('estafador_cripto', 'expose');
    const cashAfterExpose = S.m;

    // C. Comerciante recurrente (El Rey del Frío-Frío)
    const t1 = CERO_ENCOUNTER_DIRECTOR.tradeWithMerchant('tigre_frio_frio', 'refresco');
    const t2 = CERO_ENCOUNTER_DIRECTOR.tradeWithMerchant('tigre_frio_frio', 'refresco');
    const merchRec = CERO_ENCOUNTER_DIRECTOR.getRecord('tigre_frio_frio');

    // D. Historia por capítulos (Don Ramón Cap 1 -> Reencuentro -> Cap 2 -> Historia concluida)
    CERO_ENCOUNTER_DIRECTOR.accept('filosofo_esquina');
    pl.x = -16; pl.z = -66;
    CERO_ENCOUNTER_DIRECTOR.tick(0.5);
    const ch1Done = CERO_ENCOUNTER_DIRECTOR.completeObjective('filosofo_esquina');
    const stateAfterCh1 = CERO_ENCOUNTER_DIRECTOR.getRecord('filosofo_esquina').state;
    CERO_ENCOUNTER_DIRECTOR.accept('filosofo_esquina');
    S.inv.push('cafe_taza');
    const ch2Done = CERO_ENCOUNTER_DIRECTOR.completeObjective('filosofo_esquina');
    const stateAfterCh2 = CERO_ENCOUNTER_DIRECTOR.getRecord('filosofo_esquina').state;

    // E. Decisiones de aplazar / rechazar / abandonar
    const post = CERO_ENCOUNTER_DIRECTOR.postpone('poeta_semaforo');
    const rej = CERO_ENCOUNTER_DIRECTOR.reject('mimo_parque');
    CERO_ENCOUNTER_DIRECTOR.accept('turista_perdido');
    const aban = CERO_ENCOUNTER_DIRECTOR.abandon('turista_perdido');

    // F. Descubrimiento orgánico sin GPS de desconocidos
    const rumor = CERO_ENCOUNTER_DIRECTOR.generateOrganicRumor('rumor');
    let capturedHtml = '';
    const prevShow = show;
    show = (o, body, html) => { capturedHtml = html || ''; };
    try {
      CERO_ENCOUNTER_DIRECTOR.openCrucesDlg('rumores');
    } finally {
      show = prevShow;
    }
    const noGpsForUnknown = !/Marcar GPS/i.test(capturedHtml);

    return {
      beforeCpOk: beforeCp.ok,
      afterCpOk: afterCp.ok,
      exposedOk: exposed.ok,
      cashPreserved: cashAfterExpose === cashBeforeScam,
      tradesOk: t1.ok && t2.ok,
      merchState: merchRec.state,
      ch1DoneOk: ch1Done.ok,
      stateAfterCh1,
      ch2DoneOk: ch2Done.ok,
      stateAfterCh2,
      postState: post.state,
      rejState: rej.state,
      abanState: aban.state,
      rumorGenerated: !!rumor && !!rumor.text,
      noGpsForUnknown
    };
  })()`, ctx);
  assert.equal(res.beforeCpOk, false);
  assert.equal(res.afterCpOk, true);
  assert.equal(res.exposedOk, true);
  assert.equal(res.cashPreserved, true);
  assert.equal(res.tradesOk, true);
  assert.equal(res.merchState, 'reencuentro_disponible');
  assert.equal(res.ch1DoneOk, true);
  assert.equal(res.stateAfterCh1, 'reencuentro_disponible');
  assert.equal(res.ch2DoneOk, true);
  assert.equal(res.stateAfterCh2, 'historia_concluida');
  assert.equal(res.postState, 'aplazado');
  assert.equal(res.rejState, 'rechazado');
  assert.equal(res.abanState, 'abandonado');
  assert.equal(res.rumorGenerated, true);
  assert.equal(res.noGpsForUnknown, true);
});
