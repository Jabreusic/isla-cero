import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const narrativeSource = readFileSync(new URL('../js/71-narrative-director.js', import.meta.url), 'utf8');
const nexusSource = readFileSync(new URL('../js/63-world-nexus.js', import.meta.url), 'utf8');

function createHarness(options = {}) {
  const chino = { n: 'Chino, mecánico', L: { m: 120 }, t: 'person', x: 10, z: 10 };
  const rosa = { n: 'Doña Rosa', L: { m: 140 }, t: 'person', x: 20, z: 10 };
  const yeyo = { n: 'Yeyo, ambulante', L: { m: 60 }, t: 'person', x: 15, z: 15 };

  const S = {
    d: 1,
    t: 600,
    m: options.cash ?? 250,
    job: options.job ?? null,
    shifts: options.shifts ?? 0,
    st: { jobEmployer: options.jobEmployer ?? null },
    life: { rels: {}, chats: {}, rumors: [], newsPortal: [] },
    npcSocial: { playerLoans: [] },
    bizEco: {
      businesses: {
        wb_taller: { id: 'wb_taller', name: 'Taller de Chino', owner: 'Chino, mecánico', status: 'open', cash: 90, dist: 'barrio', employees: [{ name: 'Chino, mecánico', morale: 75 }] },
        wb_rosa: { id: 'wb_rosa', name: 'Colmado de Rosa', owner: 'Doña Rosa', status: 'open', cash: 80, dist: 'barrio', employees: [{ name: 'Doña Rosa', morale: 80 }] }
      }
    },
    ...options.state
  };

  const chats = [];
  const relChanges = [];
  const articles = [];
  const rumors = [];
  const shownDialogs = [];

  const context = createContext({
    S,
    tm: 100,
    NP: [chino, rosa, yeyo],
    AM: [],
    LIFE_NPC_PROFILES: {
      'Chino, mecánico': { secret: 'Puede reparar motores que oficialmente ya no tienen piezas' },
      'Doña Rosa': { secret: 'Registra la protección y el fiado en una libreta separada' }
    },
    LIFE: {
      adjustRel(a, b, delta) { relChanges.push({ a, b, delta }); },
      publishArticle(cat, title, text) { articles.push({ cat, title, text }); },
      spreadRumor(origin, text) { rumors.push({ origin, text }); }
    },
    addR(name, delta) { relChanges.push({ a: name, b: 'Jugador', rel: delta }); },
    msg(from, text) { chats.push({ from, text, day: S.d }); },
    show(obj, prompt) { shownDialogs.push({ obj, prompt }); },
    save() {}
  });

  runInContext(nexusSource, context);
  runInContext(narrativeSource, context);

  return {
    S, chino, rosa, yeyo, context,
    chats, relChanges, articles, rumors, shownDialogs,
    ND: context.NARRATIVE_DIRECTOR,
    NX: context.WORLD_NEXUS
  };
}

function advanceDays(h, count) {
  for (let i = 0; i < count; i++) {
    h.S.d += 1;
    h.ND.dailyTick();
  }
}

test('retrocompatibilidad, persistencia JSON, promesas rotas y secretos activos conectados a WORLD_NEXUS', () => {
  const h = createHarness();
  const st = h.ND.ensure();
  assert.equal(st.version, 1);
  assert.ok(st.secrets.sec_prof_chino_mec_nico, 'debe hidratar secretos de LIFE_NPC_PROFILES');

  // Promesa que vence y se rompe automáticamente
  const pr = h.ND.createPromise('Jugador', 'Doña Rosa', 'favor', 'Traer repuestos antes del día 3', 3, 'Confianza');
  h.S.d = 4;
  h.ND.dailyTick();
  assert.equal(pr.status, 'broken');
  const psych = h.ND.getPsych('Doña Rosa');
  assert.ok(psych.loyalty.Jugador < 0);
  assert.ok(psych.emotionalMemory.length >= 1);

  // Secreto que escala hasta quedar expuesto y emite señal en WORLD_NEXUS
  const sec = h.ND.registerSecret('Doña Rosa', 'test', 'Cuenta paralela', 'sec_test_1');
  h.ND.advanceSecret('sec_test_1', 30, 'Jugador');
  assert.equal(sec.visibility, 'clue');
  h.ND.advanceSecret('sec_test_1', 60, 'Sofía, periodista');
  assert.equal(sec.visibility, 'exposed');
  assert.ok(h.S.nexus.chainLog.some(e => e.signal === 'narrative:secret_exposed'));

  // Serialización limpia
  const clone = JSON.parse(JSON.stringify(h.S.narrative));
  assert.equal(clone.secrets.sec_test_1.visibility, 'exposed');
});

test('Arco El aprendiz (Chino): dos partidas con decisiones opuestas producen desenlaces divergentes', () => {
  // Partida A: respaldar el taller y pactar sociedad
  const hA = createHarness({ job: 'taller', shifts: 4, cash: 200 });
  hA.ND.dailyTick(); // día 1: seed
  assert.equal(hA.ND.activeArcs('player').length, 1);
  assert.equal(hA.ND.activeArcs('player')[0].family, 'el_aprendiz');

  // Escala a tension (día 3), twist (día 5), crossroads (día 6)
  advanceDays(hA, 6);
  const encA = hA.ND.getPendingEncounterForNpc('Chino, mecánico');
  assert.ok(encA, 'Chino debe presentar la encrucijada del taller');
  assert.equal(hA.ND.npcOptions(hA.chino).length, 1);
  assert.match(hA.ND.npcOptions(hA.chino)[0][0], /^⚡ Asunto pendiente:/);
  assert.ok(hA.ND.getSubtleCue(hA.chino).includes('El futuro del taller'));

  const tallerCashBefore = hA.S.bizEco.businesses.wb_taller.cash;
  const resA = hA.ND.resolveEncounter(encA.id, 'respaldar_socio');
  assert.equal(resA.ok, true);
  assert.equal(resA.outcome.code, 'sociedad_taller');
  assert.equal(hA.S.m, 120);
  assert.equal(hA.S.bizEco.businesses.wb_taller.cash, tallerCashBefore + 80);
  assert.ok(hA.ND.getPsych('Chino, mecánico').loyalty.Jugador >= 40);
  assert.ok(hA.ND.getPsych('Chino, mecánico').emotionalDebt.Jugador >= 30);

  // Partida B: aceptar la oferta de la competencia
  const hB = createHarness({ job: 'taller', shifts: 4, cash: 200 });
  hB.ND.dailyTick();
  advanceDays(hB, 6);
  const encB = hB.ND.getPendingEncounterForNpc('Chino, mecánico');
  const resB = hB.ND.resolveEncounter(encB.id, 'aceptar_competencia');
  assert.equal(resB.ok, true);
  assert.equal(resB.outcome.code, 'rivalidad_taller');
  assert.equal(hB.S.m, 200);
  assert.ok(hB.ND.getPsych('Chino, mecánico').loyalty.Jugador <= -50);
  assert.ok(hB.ND.getPsych('Chino, mecánico').jealousy.Jugador >= 40);
  assert.ok(hB.rumors.length >= 1);
});

test('Arco Una deuda peligrosa: evasión del deudor y divergencia entre perdonar vs presionar', () => {
  // Rama 1: perdonar la deuda crea deuda moral profunda
  const h1 = createHarness({ cash: 200 });
  h1.ND.registerNpcDebt('Yeyo, ambulante', 40, 2, 'npc_owes_player');
  assert.equal(h1.S.m, 160);
  advanceDays(h1, 2); // día 3: deuda vencida -> seed
  assert.equal(h1.ND.getNpcBehaviorHints('Yeyo, ambulante').avoidPlayer, true);
  advanceDays(h1, 2); // tensión -> encrucijada
  const enc1 = h1.ND.getPendingEncounterForNpc('Yeyo, ambulante');
  assert.ok(enc1);
  const r1 = h1.ND.resolveEncounter(enc1.id, 'perdonar');
  assert.equal(r1.outcome.code, 'deuda_perdonada');
  assert.equal(h1.ND.getNpcBehaviorHints('Yeyo, ambulante').avoidPlayer, false);
  assert.ok(h1.ND.getPsych('Yeyo, ambulante').emotionalDebt.Jugador >= 40);

  // Rama 2: presionar recupera efectivo parcial y rompe la relación
  const h2 = createHarness({ cash: 200 });
  h2.ND.registerNpcDebt('Yeyo, ambulante', 40, 2, 'npc_owes_player');
  advanceDays(h2, 4);
  const enc2 = h2.ND.getPendingEncounterForNpc('Yeyo, ambulante');
  const cashBefore = h2.S.m;
  const r2 = h2.ND.resolveEncounter(enc2.id, 'presionar');
  assert.equal(r2.outcome.code, 'deuda_ruptura');
  assert.ok(h2.S.m > cashBefore, 'debe recuperar parte del dinero del deudor');
  assert.ok(h2.ND.getPsych('Yeyo, ambulante').loyalty.Jugador <= -40);
});

test('Arco El socio desleal: rescate, prosperidad, contradicción y 3 salidas (contrato, exposición, inacción)', () => {
  // Rama A: exponer traición publica en Diario Cero y baja moral del negocio
  const h = createHarness({ cash: 300 });
  const invRes = h.ND.investInNpcBusiness('wb_rosa', 100);
  assert.equal(invRes.ok, true);
  assert.equal(h.S.bizEco.businesses.wb_rosa.cash, 180);

  // El negocio prospera días después
  h.S.bizEco.businesses.wb_rosa.cash = 320;
  advanceDays(h, 4); // día 5: detecta contradicción y dispara arco
  assert.equal(h.ND.activeArcs('player')[0].family, 'socio_desleal');
  assert.ok(h.ND.getPsych('Doña Rosa').contradictions.length >= 1);
  assert.ok(h.chats.some(c => c.from === 'Sofía, periodista'));

  advanceDays(h, 4); // escala a encrucijada
  const enc = h.ND.getPendingEncounterForNpc('Doña Rosa');
  assert.ok(enc);
  const res = h.ND.resolveEncounter(enc.id, 'exponer_traicion');
  assert.equal(res.outcome.code, 'traicion_expuesta');
  assert.ok(h.articles.length >= 1, 'debe publicar la polémica en Diario Cero');
  assert.equal(h.S.bizEco.businesses.wb_rosa.employees[0].morale, 60);

  // Rama B: inacción termina en exclusión consumada
  const hIdle = createHarness({ cash: 300 });
  hIdle.ND.investInNpcBusiness('wb_rosa', 100);
  hIdle.S.bizEco.businesses.wb_rosa.cash = 320;
  advanceDays(hIdle, 4); // seed día 5 (expiresDay 17)
  advanceDays(hIdle, 14); // pasa expiresDay sin actuar
  assert.equal(hIdle.ND.activeArcs('player').some(a => a.family === 'socio_desleal'), false);
  assert.ok(hIdle.S.narrative.chronicle.some(c => c.code === 'exclusion_consumada'));
});

test('Familias 4-7: La última oportunidad, El vecino sospechoso, El imperio caído y El empleado ejemplar', () => {
  // 4. La última oportunidad (vecino con efectivo crítico -> salvar vivienda)
  const h4 = createHarness({ cash: 150, state: { bizEco: { businesses: {} } } });
  h4.yeyo.L.m = 8;
  h4.ND.dailyTick();
  assert.equal(h4.ND.activeArcs('player')[0].family, 'ultima_oportunidad');
  advanceDays(h4, 2);
  const enc4 = h4.ND.getPendingEncounterForNpc('Yeyo, ambulante');
  assert.ok(enc4);
  const r4 = h4.ND.resolveEncounter(enc4.id, 'ayudar_familia');
  assert.equal(r4.outcome.code, 'familia_salvada');
  assert.equal(h4.S.m, 105);
  assert.ok(h4.ND.getPsych('Yeyo, ambulante').emotionalDebt.Jugador >= 50);

  // 5. El vecino sospechoso (redada / secreto -> denunciar a autoridades)
  const h5 = createHarness({ cash: 150, state: { ev: 'redada', bizEco: { businesses: {} } } });
  h5.ND.dailyTick();
  assert.equal(h5.ND.activeArcs('player')[0].family, 'vecino_sospechoso');
  advanceDays(h5, 4);
  const enc5 = h5.ND.getPendingEncounterForNpc('Mikey');
  assert.ok(enc5);
  const r5 = h5.ND.resolveEncounter(enc5.id, 'avisar_autoridad');
  assert.equal(r5.outcome.code, 'vecino_denunciado');
  assert.ok(h5.articles.length >= 1);

  // 6. El imperio caído (negocio en quiebra -> comprar activos transfiere propiedad)
  const h6 = createHarness({ cash: 200 });
  h6.S.bizEco.businesses = {
    wb_rosa: { id: 'wb_rosa', name: 'Colmado de Rosa', owner: 'Doña Rosa', status: 'open', cash: 30, dist: 'barrio', employees: [] }
  };
  h6.ND.dailyTick();
  assert.equal(h6.ND.activeArcs('player')[0].family, 'imperio_caido');
  advanceDays(h6, 2);
  const enc6 = h6.ND.getPendingEncounterForNpc('Doña Rosa');
  assert.ok(enc6);
  const r6 = h6.ND.resolveEncounter(enc6.id, 'comprar_activos');
  assert.equal(r6.outcome.code, 'imperio_adquirido');
  assert.equal(h6.S.bizEco.businesses.wb_rosa.owner, 'Jugador');
  assert.equal(h6.S.m, 90);

  // 7. El empleado ejemplar (turnos >= 6 -> reclamo sindical)
  const h7 = createHarness({ job: 'oficina', shifts: 7, cash: 120 });
  h7.S.bizEco.businesses = {
    wb_rosa: { id: 'wb_rosa', name: 'Colmado de Rosa', owner: 'Doña Rosa', status: 'open', cash: 200, dist: 'barrio', employees: [] }
  };
  h7.S.st.jobEmployer = 'wb_rosa';
  h7.ND.dailyTick();
  assert.equal(h7.ND.activeArcs('player')[0].family, 'empleado_ejemplar');
  advanceDays(h7, 2);
  const enc7 = h7.ND.getPendingEncounterForNpc('Doña Rosa');
  assert.ok(enc7);
  const r7 = h7.ND.resolveEncounter(enc7.id, 'reclamo_sindical');
  assert.equal(r7.outcome.code, 'reclamo_sindical');
  assert.ok(h7.ND.getPsych('Mateo, sindicalista').loyalty.Jugador >= 30);
});

test('Familias 8-10: La guerra comercial, El amor interesado y El precio de la fama', () => {
  // 8. La guerra comercial (2 negocios compitiendo -> mediar acuerdo)
  const h8 = createHarness({ cash: 150 });
  h8.ND.dailyTick();
  const arc8 = h8.ND.activeArcs('player').find(a => a.family === 'guerra_comercial');
  assert.ok(arc8);
  advanceDays(h8, 3);
  const enc8 = h8.ND.getPendingEncounterForNpc(arc8.cast.lead);
  assert.ok(enc8);
  const r8 = h8.ND.resolveEncounter(enc8.id, 'mediar_acuerdo');
  assert.equal(r8.outcome.code, 'guerra_tregua');
  assert.ok(h8.articles.length >= 1);

  // 9. El amor interesado (salto patrimonial >= 600 -> probar intenciones)
  const h9 = createHarness({ cash: 700, state: { bizEco: { businesses: {} } } });
  h9.ND.dailyTick();
  const arc9 = h9.ND.activeArcs('player').find(a => a.family === 'amor_interesado');
  assert.ok(arc9);
  advanceDays(h9, 2);
  const enc9 = h9.ND.getPendingEncounterForNpc(arc9.cast.lead);
  assert.ok(enc9);
  const r9 = h9.ND.resolveEncounter(enc9.id, 'probar_intenciones');
  assert.equal(r9.outcome.code, 'amor_sincerado');

  // 10. El precio de la fama (reputación alta -> respaldar comunidad)
  const h10 = createHarness({ cash: 200, state: { hon: { g: 35 }, bizEco: { businesses: {} } } });
  h10.ND.dailyTick();
  const arc10 = h10.ND.activeArcs('player').find(a => a.family === 'precio_fama');
  assert.ok(arc10);
  advanceDays(h10, 2);
  const enc10 = h10.ND.getPendingEncounterForNpc(arc10.cast.lead);
  assert.ok(enc10);
  const r10 = h10.ND.resolveEncounter(enc10.id, 'respaldar_comunidad');
  assert.equal(r10.outcome.code, 'fama_liderazgo');
  assert.equal(h10.S.m, 160);
  assert.equal(h10.S.hon.g, 45);
});

test('Historias autónomas entre NPCs (scope: world) avanzan sin el jugador y respetan cupos', () => {
  const h = createHarness({ cash: 150 });
  h.ND.dailyTick();
  const worldBefore = h.ND.activeArcs('world');
  assert.ok(worldBefore.length >= 1, 'debe iniciar al menos una historia autónoma entre NPCs');
  assert.ok(worldBefore.length <= h.ND.MAX_WORLD_ARCS);
  assert.ok(h.ND.activeArcs('player').length <= h.ND.MAX_PLAYER_ARCS);

  // Avanzar 5 días sin intervención del jugador: el arco autónomo se resuelve y publica noticia
  advanceDays(h, 5);
  const worldResolved = h.S.narrative.chronicle.filter(c => c.scope === 'world');
  assert.ok(worldResolved.length >= 1, 'las historias autónomas deben resolverse y quedar en crónica');
  assert.ok(h.articles.length >= 1, 'las historias autónomas deben reflejarse en Diario Cero');
  assert.ok(h.S.nexus.chainLog.some(e => e.signal === 'narrative:world_arc_resolved'));
});

test('Ecos a largo plazo y vista HTML de Crónica de Historias', () => {
  const h = createHarness({ job: 'taller', shifts: 4, cash: 250 });
  h.ND.dailyTick();
  advanceDays(h, 6);
  const enc = h.ND.getPendingEncounterForNpc('Chino, mecánico');
  assert.ok(enc);
  h.ND.resolveEncounter(enc.id, 'respaldar_socio');

  const cashAfterResolve = h.S.m;
  advanceDays(h, 5); // 5 días después -> dispara eco de aliado agradecido
  assert.ok(h.S.m >= cashAfterResolve + 35, 'el eco de aliado debe devolver gratitud en efectivo');
  assert.ok(h.S.nexus.chainLog.some(e => e.signal === 'narrative:echo_triggered'));

  const html = h.ND.renderChronicleHtml();
  assert.match(html, /CRÓNICA EMERGENTE/);
  assert.match(html, /Chino, mecánico/);
  assert.match(html, /Eco \(día/);
});

test('Simulación de estrés de 30 días: dos partidas con estilos opuestos viven historias completamente diferentes', () => {
  function run30DayProfile(style) {
    const h = createHarness({
      job: 'taller',
      shifts: 6,
      cash: 650,
      state: { hon: { g: 30 }, ev: style === 'rival' ? 'redada' : null }
    });
    h.yeyo.L.m = 10;
    h.ND.registerNpcDebt('Yeyo, ambulante', 30, 3, 'npc_owes_player');

    for (let day = 1; day <= 30; day++) {
      h.S.d = day;
      h.ND.dailyTick();
      assert.ok(h.ND.activeArcs('player').length <= h.ND.MAX_PLAYER_ARCS, `día ${day} excede MAX_PLAYER_ARCS`);
      assert.ok(h.ND.activeArcs('world').length <= h.ND.MAX_WORLD_ARCS, `día ${day} excede MAX_WORLD_ARCS`);

      // Resolver cualquier encuentro pendiente según el estilo del jugador
      const pending = h.S.narrative.encounters.filter(e => e && (e.status === 'pending' || e.status === 'presented'));
      for (const enc of pending) {
        const preferred = enc.choices.find(c => c.tone === style && (c.cost || 0) <= h.S.m)
          || enc.choices.find(c => (c.cost || 0) <= h.S.m)
          || enc.choices[0];
        h.ND.resolveEncounter(enc.id, preferred.id);
      }
    }
    return h;
  }

  const coop = run30DayProfile('ally');
  const rival = run30DayProfile('rival');

  const coopCodes = coop.S.narrative.chronicle.filter(c => c.scope !== 'world').map(c => c.code);
  const rivalCodes = rival.S.narrative.chronicle.filter(c => c.scope !== 'world').map(c => c.code);

  assert.ok(coopCodes.length >= 2, 'la partida cooperativa debe acumular varias historias resueltas');
  assert.ok(rivalCodes.length >= 2, 'la partida rival debe acumular varias historias resueltas');
  assert.notDeepEqual(coopCodes, rivalCodes, 'dos jugadores con decisiones opuestas deben vivir historias distintas');

  const coopLoyaltySum = Object.values(coop.S.narrative.psychology).reduce((sum, p) => sum + (p.loyalty.Jugador || 0), 0);
  const rivalLoyaltySum = Object.values(rival.S.narrative.psychology).reduce((sum, p) => sum + (p.loyalty.Jugador || 0), 0);
  assert.ok(coopLoyaltySum > rivalLoyaltySum, 'la memoria emocional global debe reflejar trayectorias opuestas');
});
