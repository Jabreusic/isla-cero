import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const missionsSource = readFileSync(new URL('../js/09-missions.js', import.meta.url), 'utf8');
const campaignSource = readFileSync(new URL('../js/13-campaign-full.js', import.meta.url), 'utf8');
const cinematicsSource = readFileSync(new URL('../js/88-cinematics.js', import.meta.url), 'utf8');

function createHarness() {
  const honLog = [];
  const relLog = [];
  const newsLog = [];
  const emotionalMemories = [];
  const S = {
    m: 100,
    e: 90,
    d: 2,
    t: 600,
    ch: 1,
    playerName: 'Mateo',
    look: { sk: '#d8a47f', hc: '#1e293b', ac: 'none' },
    camp: { active: {}, done: {}, flags: {}, decisions: [], clues: [], docs: [], pending: [] },
    phone: {},
    rent: 0,
    shifts: 0,
    bank: 0,
    edu: { lvl: 0, courses: {} },
    biz: {},
    job: null,
    st: {},
    sectors: { barrio_1: { st: 'fault', cause: 'test', stage: 'idle' } },
    grid: { fairMode: 0, eliteCut: 1, watCut: 1 }
  };

  const NP = [
    { n: 'Vecina Carmen', x: 10, z: -4 },
    { n: 'Doña Rosa', x: 14, z: -8 },
    { n: 'Mikey', x: -6, z: 12 },
    { n: 'Sofía, periodista', x: 22, z: -42 },
    { n: 'Lic. Vargas', x: 18, z: -48 }
  ];

  const context = createContext({
    S,
    NP,
    pl: { x: 8, z: -4 },
    sectorPower: () => false,
    triggerSectorFault: () => {},
    toast: () => {},
    save: () => {},
    msg: () => {},
    hasElecTool: () => true,
    H: (k, v) => honLog.push({ k, v }),
    addR: (n, v) => relLog.push({ n, v }),
    R: () => 10,
    isEnemy: () => false,
    isAlly: () => false,
    news: (t) => newsLog.push(t),
    NARRATIVE_DIRECTOR: {
      recordEmotionalMemory: (npc, other, tag, intensity, summary) => {
        emotionalMemories.push({ npc, other, tag, intensity, summary });
      }
    },
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval
  });

  runInContext(missionsSource, context);
  runInContext(campaignSource, context);
  runInContext(cinematicsSource, context);

  return { context, S, honLog, relLog, newsLog, emotionalMemories };
}

test('CINEMATICS reproduce prólogo, aplica decisiones, graba memoria NPC y genera pose de cámara', () => {
  const { context, S, honLog, relLog, emotionalMemories } = createHarness();

  const started = runInContext("CINEMATICS.playOnce('prologue_arrival')", context);
  assert.equal(started, true);
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);

  // Beat 0 es title card, avanzamos hasta el beat de decisión
  const pose0 = runInContext('CINEMATICS.getCameraPose(1.0)', context);
  assert.ok(pose0 && pose0.position && pose0.lookAt);
  assert.equal(pose0.mode, 'establishing');

  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);

  // En el beat de decisión no se puede saltar sin decidir
  assert.equal(runInContext('CINEMATICS.advance()', context), false);

  // Elegir postura solidaria
  assert.equal(runInContext("CINEMATICS.choose('barrio_solidario')", context), true);
  assert.equal(S.camp.flags.intro_solidario, 1);
  assert.ok(S.camp.active.ch1_llegada, 'debe iniciar automáticamente la primera misión ch1_llegada');
  assert.ok(honLog.some(e => e.k === 'g' && e.v === 6));
  assert.ok(relLog.some(e => e.n === 'Vecina Carmen' && e.v === 6));
  assert.equal(emotionalMemories.length, 1);
  assert.equal(emotionalMemories[0].npc, 'Vecina Carmen');
  assert.equal(S.camp.cinematics.memories.length, 1);
  assert.equal(S.camp.cinematics.history.length, 1);

  // Avanzar beat de respuesta y cerrar
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext('CINEMATICS.isActive()', context), false);
  assert.ok(S.camp.cinematics.seen.prologue_arrival);

  // playOnce no repite una escena ya vista
  assert.equal(runInContext("CINEMATICS.playOnce('prologue_arrival')", context), false);
});

test('CINEMATICS.playMissionDecision resuelve una misión lista (La cuenta de la luz) con consecuencias reales', () => {
  const { context, S } = createHarness();

  runInContext("MD.start('ch1_cuenta_luz')", context);
  runInContext("MD.clue('ch1_cuenta_luz', 'carmen')", context);
  runInContext("MD.clue('ch1_cuenta_luz', 'ubox')", context);
  assert.equal(runInContext("MD.ready('ch1_cuenta_luz')", context), true);

  assert.equal(runInContext("CINEMATICS.playMissionDecision('ch1_cuenta_luz')", context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext("CINEMATICS.choose('repair')", context), true);

  assert.ok(S.camp.done.ch1_cuenta_luz);
  assert.equal(S.camp.done.ch1_cuenta_luz.res, 'repair');
  assert.equal(S.camp.flags.luz_reparada, 1);
  assert.equal(S.sectors.barrio_1.st, 'normal');

  runInContext('CINEMATICS.advance()', context);
  assert.equal(runInContext('CINEMATICS.isActive()', context), false);
});

test('Avanzar de capítulo en MD.resolve dispara automáticamente la cinemática de transición (Cap. 2)', () => {
  const { context, S } = createHarness();

  runInContext("MD.start('ch1_oportunidades')", context);
  S.shifts = 2;
  assert.equal(runInContext("MD.ready('ch1_oportunidades')", context), true);

  runInContext("MD.resolve('ch1_oportunidades', 'path_community')", context);
  assert.equal(S.ch, 2);
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);
  assert.equal(runInContext('CINEMATICS.getActive().scene.id', context), 'ch2_intro');

  // Modo replay no duplica dinero ni re-registra historial
  runInContext('CINEMATICS.reset()', context);
  const moneyBefore = S.m;
  const historyBefore = S.camp.cinematics.history.length;
  runInContext("CINEMATICS.play('prologue_arrival', { replay: true })", context);
  runInContext('CINEMATICS.skipToDecisionOrEnd()', context);
  assert.equal(runInContext("CINEMATICS.choose('ambicion_pragmatica')", context), true);
  assert.equal(S.m, moneyBefore);
  assert.equal(S.camp.cinematics.history.length, historyBefore);
});

test('CINEMATICS genera escena universal para misiones secundarias y permite alternar el temporizador', () => {
  const { context, S } = createHarness();

  assert.equal(runInContext('CINEMATICS.toggleDecisionTimer()', context), false);
  assert.equal(S.camp.cinematics.timerEnabled, false);
  assert.equal(runInContext('CINEMATICS.toggleDecisionTimer()', context), true);

  runInContext("MD.start('side_barrio_vecino')", context);
  runInContext("MD.clue('side_barrio_vecino', 'hablar')", context);
  assert.equal(runInContext("CINEMATICS.playMissionDecision('side_barrio_vecino')", context), true);
  assert.equal(runInContext('CINEMATICS.advance()', context), true);
  assert.equal(runInContext("CINEMATICS.choose('mediar')", context), true);
  assert.ok(S.camp.done.side_barrio_vecino);
  assert.equal(S.camp.flags.vecino_mediado, 1);
});

test('Flujo conectado extremo a extremo: prólogo → misión → GPS automático → siguiente historia → NARRATIVE_DIRECTOR.arcs', () => {
  const navHudSource = readFileSync(new URL('../js/68-nav-hud.js', import.meta.url), 'utf8');
  const { context, S } = createHarness();
  runInContext(navHudSource, context);

  // Simular inicio en otro distrito (ej. Lomas del Oeste) lejos de Vecina Carmen
  S.initialLife = { district: 'lomas_oeste', variantLabel: 'Recién llegado' };
  context.pl.x = -80;
  context.pl.z = -90;
  context.NP.push({ n: 'Chino, mecánico', x: 16, z: 6 });

  // 1. Prólogo adapta el texto al distrito real y la cámara no salta a chunks vacíos (> 28m)
  assert.equal(runInContext("CINEMATICS.playOnce('prologue_arrival')", context), true);
  const beat0 = runInContext('CINEMATICS.getActive().beats[0]', context);
  assert.match(beat0.subtitle, /Lomas del Oeste/i);
  runInContext('CINEMATICS.advance()', context);
  runInContext('CINEMATICS.advance()', context); // Beat de Vecina Carmen (a > 12m -> modo llamada CERO-TEL)
  assert.equal(runInContext("CINEMATICS.isSpeakerInScene('Vecina Carmen')", context), false);
  const safePose = runInContext('CINEMATICS.getCameraPose(0.5)', context);
  assert.equal(safePose.phoneCall, true);
  assert.equal(safePose.lookAt.x, -80);
  assert.equal(safePose.lookAt.z, -90);

  // Elegir opción en prólogo inicia ch1_llegada sin contaminar el diálogo hablado
  runInContext('CINEMATICS.advance()', context);
  assert.equal(runInContext("CINEMATICS.choose('barrio_solidario')", context), true);
  assert.ok(S.camp.active.ch1_llegada);
  runInContext('CINEMATICS.advance()', context);

  // 2. Completar ch1_llegada deja 0 activas y NO auto-marca la siguiente misión (queda libre como blip GTA)
  runInContext("MD.clue('ch1_llegada', 'casera')", context);
  runInContext("MD.resolve('ch1_llegada', 'ask_shelter')", context);
  assert.equal(runInContext('MD.hudObjective()', context), '');
  assert.equal(runInContext('NAV_HUD.getPrimaryObjective()', context), null);
  const availBlips = runInContext('MD.getMapBlips()', context);
  assert.ok(availBlips.some(b => b.missionId === 'ch1_favor' && b.letter === 'CH' && b.status === 'available'));

  // 3. Al entrar al edificio donde está el NPC (incluso sin npc.inB), NAV_HUD NO pide salir al exterior
  const rosaBld = { x: 14, z: -8, w: 7, d: 6, n: 'Colmado de Rosa', int: { id: 'rosa', entrySide: 'north' } };
  context.B = [rosaBld];
  const guidanceInside = runInContext(
    "NAV_HUD.resolveSpatialGuidance({ x: 14.2, z: -8.1, placeId: 'rosa', interiorId: null }, { x: 14, z: -6.5 }, { inBld: B[0], upFloor: null })",
    context
  );
  assert.equal(guidanceInside.floorRelation, 'same');
  assert.equal(guidanceInside.spaceHint, '');

  // 4. NARRATIVE_DIRECTOR.arcs (no .active) se recoge en NAV_HUD.collectObjectives()
  S.narrative = {
    arcs: [{ id: 'arc_1', scope: 'player', status: 'active', title: 'Deuda oculta', leadNpc: 'Mikey', stage: 1, totalStages: 3 }]
  };
  const allObjs = runInContext('NAV_HUD.collectObjectives()', context);
  assert.ok(allObjs.some(o => o.id === 'narrative_arc_1' && o.entity === 'Mikey'));
});

test('MD.getMapBlips expone puntos tipo GTA (C, R, CH, M, ?) con progreso, instrucción y enfoque GPS', () => {
  const navHudSource = readFileSync(new URL('../js/68-nav-hud.js', import.meta.url), 'utf8');
  const { context, S } = createHarness();
  runInContext(navHudSource, context);
  context.NP.push({ n: 'Chino, mecánico', x: 16, z: 6 });

  const initialBlips = runInContext('MD.getMapBlips()', context);
  assert.ok(initialBlips.length >= 4);
  const carmen = initialBlips.find(b => b.missionId === 'ch1_llegada');
  const rosa = initialBlips.find(b => b.missionId === 'ch1_cuenta_luz');
  const mikey = initialBlips.find(b => b.missionId === 'ch1_precio_barrio');
  const sideFiado = initialBlips.find(b => b.missionId === 'side_barrio_fiado');

  assert.equal(carmen.letter, 'C');
  assert.equal(rosa.letter, 'R');
  assert.equal(mikey.letter, 'M');
  assert.equal(sideFiado.letter, '?');
  assert.equal(rosa.status, 'available');
  assert.match(rosa.instruction, /Doña Rosa/i);

  // Enfocar un punto disponible marca ruta GPS hacia su contacto
  assert.equal(runInContext("MD.focusMissionBlip('ch1_cuenta_luz')", context), true);
  assert.ok(S.phone.personalRoute);
  assert.match(S.phone.personalRoute.label, /\[R\] La cuenta de la luz/);

  // Iniciar misión y obtener 1 de 2 pistas actualiza progreso (50%) e instrucción
  runInContext("MD.start('ch1_cuenta_luz')", context);
  runInContext("MD.clue('ch1_cuenta_luz', 'carmen')", context);
  const midBlips = runInContext('MD.getMapBlips()', context);
  const rosaActive = midBlips.find(b => b.missionId === 'ch1_cuenta_luz');
  assert.equal(rosaActive.status, 'active');
  assert.equal(rosaActive.progress, 1);
  assert.equal(rosaActive.total, 2);
  assert.equal(rosaActive.pct, 50);
  assert.match(rosaActive.instruction, /Consigue 1 pista/i);

  // Obtener 2.ª pista marca estado 'ready' (100%)
  runInContext("MD.clue('ch1_cuenta_luz', 'ubox')", context);
  const readyBlips = runInContext('MD.getMapBlips()', context);
  const rosaReady = readyBlips.find(b => b.missionId === 'ch1_cuenta_luz');
  assert.equal(rosaReady.status, 'ready');
  assert.equal(rosaReady.pct, 100);
  assert.match(rosaReady.instruction, /Pruebas reunidas/i);
});

test('Briefings hablados al iniciar misión, toggle de voz opcional y epílogo cinematográfico en Cap. 4', () => {
  const { context, S } = createHarness();

  // 1. Iniciar misión con escena (startWithScene) dispara briefing hablado de Chino con instrucción
  runInContext("MD.startWithScene('ch1_favor')", context);
  assert.ok(S.camp.active.ch1_favor);
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);
  assert.equal(runInContext('CINEMATICS.getActive().scene.id', context), 'intro_ch1_favor');
  const firstBeat = runInContext('CINEMATICS.getActive().beats[0]', context);
  assert.equal(firstBeat.speaker, 'Chino, mecánico');
  assert.match(firstBeat.text, /camioneta|taller/i);
  runInContext('CINEMATICS.reset()', context);

  // 2. Toggle de voz hablada persiste en S.camp.cinematics.voiceEnabled
  assert.equal(runInContext('CINEMATICS.toggleVoice()', context), true);
  assert.equal(S.camp.cinematics.voiceEnabled, true);
  assert.equal(runInContext('CINEMATICS.toggleVoice()', context), false);

  // 3. Resolver Cap. 4 dispara automáticamente la cinemática de epílogo correspondiente
  S.ch = 4;
  runInContext("MD.start('ch4_verdad')", context);
  runInContext("MD.clue('ch4_verdad', 'expediente')", context);
  runInContext("MD.resolve('ch4_verdad', 'expose')", context);
  assert.equal(S.camp.epilogue, 'expose');
  assert.equal(runInContext('CINEMATICS.isActive()', context), true);
  assert.equal(runInContext('CINEMATICS.getActive().scene.id', context), 'epilogue_expose');
});

test('GPS prioriza entradas 3D/WSD (no centro 2D invertido), detecta NPCs en AM y arranque es 3D-first', () => {
  const navHudSource = readFileSync(new URL('../js/68-nav-hud.js', import.meta.url), 'utf8');
  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const titleJs = readFileSync(new URL('../js/title.js', import.meta.url), 'utf8');
  const { context } = createHarness();

  // Simular topología 3D WSD y NPC ambiental en AM
  context.WSD = {
    topology: {
      entrances: {
        ent_rosa: { interiorId: 'rosa', label: 'Colmado de Doña Rosa', x: 14.5, z: -2.9 }
      }
    },
    entities: {}
  };
  context.AM = [{ n: 'Doña Lourdes, casera', px: -12.4, pz: 8.6 }];
  runInContext(navHudSource, context);

  // 1. Entrada 3D real desde WSD.topology.entrances
  const door3d = runInContext("NAV_HUD.resolve3DEntrance('rosa')", context);
  assert.equal(door3d.x, 14.5);
  assert.equal(door3d.z, -2.9);

  // 2. NPC en AM resuelto en vivo por MD.resolveEntityCoords
  const lourdes = runInContext("MD.resolveEntityCoords('Doña Lourdes, casera', 'cuarto')", context);
  assert.equal(lourdes.x, -12.4);
  assert.equal(lourdes.z, 8.6);
  assert.equal(lourdes.dynamic, true);

  // 3. Arranque 3D-first configurado en index.html y title.js
  assert.match(indexHtml, /ISLA_3D_PRIMARY\s*=\s*true/);
  assert.match(indexHtml, /bootPrimary3D/);
  assert.match(titleJs, /bootPrimary3D/);
});

test('groupNpcOpts promueve pistas (🔎), escenas de decisión (🎬) e inicios de misión al primer clic', () => {
  const uiSource = readFileSync(new URL('../js/06-ui.js', import.meta.url), 'utf8');
  const startIdx = uiSource.indexOf('function groupNpcOpts(raw){');
  const endIdx = uiSource.indexOf('const NPC_CATS=', startIdx);
  const fnCode = uiSource.slice(startIdx, endIdx);
  const ctx = createContext({});
  runInContext(fnCode, ctx);

  const grouped = ctx.groupNpcOpts([
    ['Saludar', () => {}],
    ['💬 [Personaje clave] Opinión, vínculos y confidencia', () => {}],
    ['⚡ [Cap. 1] «La cuenta de la luz» — Investigar los apagones', () => {}],
    ['🔎 [La cuenta de la luz] Preguntar qué vio en los apagones', () => {}],
    ['🎬 [La cuenta de la luz] Tomar decisión (escena)', () => {}],
    ['🎁 Regalar algo', () => {}]
  ]);

  assert.equal(grouped.urgent.length, 2);
  assert.match(grouped.urgent[0][0], /^🎬/);
  assert.match(grouped.urgent[1][0], /^🔎/);
  assert.match(grouped.story[0][0], /\[Cap\. 1\]/);
  assert.match(grouped.story[1][0], /\[Personaje clave\]/);
});

test('Misiones del puerto requieren pista física con El Capitán/Mateo (no volver a clicar en Chino) y 3D incluye nubes de lluvia, postes por sector y efecto mojado', () => {
  const { context } = createHarness();
  context.NP.push({ n: 'Chino, mecánico', x: 16, z: 6 }, { n: 'El Capitán', x: 88, z: -12 });

  runInContext("MD.start('side_puerto_repuestos')", context);
  const nextTarget = runInContext("MD.getNextTarget('side_puerto_repuestos')", context);
  assert.equal(nextTarget.npc, 'El Capitán');
  assert.equal(nextTarget.placeId, 'puerto');

  // Chino NO debe ofrecer "Investigar pista" sobre sí mismo
  const chinoOps = runInContext("MD.npcOpts({ n: 'Chino, mecánico' })", context);
  assert.equal(chinoOps.some(o => /Investigar pista/i.test(o[0])), false);

  // El Capitán en El Puerto SÍ ofrece verificar los números de serie
  const capOps = runInContext("MD.npcOpts({ n: 'El Capitán' })", context);
  assert.equal(capOps.some(o => /Repuestos de segunda/i.test(o[0])), true);

  const atmoSrc = readFileSync(new URL('../js/60-pilot-3d-atmosphere.mjs', import.meta.url), 'utf8');
  const pilotSrc = readFileSync(new URL('../js/60-pilot-3d.mjs', import.meta.url), 'utf8');
  assert.match(atmoSrc, /uRain/);
  assert.match(pilotSrc, /lampSectorPowered/);
  assert.match(pilotSrc, /applyCharacterWetness/);
});
