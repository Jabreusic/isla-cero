/* ============================================================================
 * 25b-street-fight-lab.js — Laboratorio de Combate (STREET_FIGHT_ENGINE)
 * Isla Cero
 *
 * Apertura:
 *   - Query param: ?combat-lab=1
 *   - Atajo de teclado: Alt+Shift+C
 *   - API: window.STREET_FIGHT_LAB.open()
 * ============================================================================ */
(function (global) {
  'use strict';

  if (typeof document === 'undefined') return;

  let panel = null;
  let isOpen = false;
  let refreshTimer = null;

  function engine() {
    return global.STREET_FIGHT_ENGINE;
  }

  function runValidationSuite() {
    const sf = engine();
    if (!sf) return { ok: false, checks: [], summary: 'STREET_FIGHT_ENGINE no cargado.' };

    const checks = [];
    // 1. 30 FPS vs 60 FPS estabilidad
    const sim60 = sf.runAutomatedDuel({ fps: 60, profileId: 'technical', strategy: 'mixed', seed: 101, maxSec: 18 });
    const sim30 = sf.runAutomatedDuel({ fps: 30, profileId: 'technical', strategy: 'mixed', seed: 101, maxSec: 18 });
    checks.push({
      name: 'Estabilidad 30 y 60 FPS',
      ok: !!(sim60.outcome && sim30.outcome && sim60.steps > 0 && sim30.steps > 0),
      detail: `60fps=${sim60.outcome.reason} (${sim60.outcome.duration}s) · 30fps=${sim30.outcome.reason} (${sim30.outcome.duration}s)`
    });

    // 2. Anti-spam: repetir jab único vs estrategia variada ante Técnico/Veterano
    const spam = sf.runAutomatedDuel({ fps: 60, profileId: 'veteran', strategy: 'spam_jab', seed: 202, maxSec: 20 });
    const mixed = sf.runAutomatedDuel({ fps: 60, profileId: 'veteran', strategy: 'defensive_counter', seed: 202, maxSec: 20 });
    const spamScore = (spam.outcome.playerStats.damageDealt || 0) - (100 - spam.outcome.playerHp);
    const mixedScore = (mixed.outcome.playerStats.damageDealt || 0) - (100 - mixed.outcome.playerHp);
    checks.push({
      name: 'Sin estrategia dominante por repetición',
      ok: !spam.outcome.playerWon || mixedScore >= spamScore,
      detail: `Spam jab daño=${spam.outcome.playerStats.damageDealt} (HP ${spam.outcome.playerHp}) · Variado daño=${mixed.outcome.playerStats.damageDealt} (HP ${mixed.outcome.playerHp})`
    });

    // 3. Daño solo en ventana de impacto (nunca al pulsar)
    const plA = { x: 0, z: 0, fx: 1 };
    const foeA = { n: 'Test Impacto', x: 2.0, z: 0, vis: 1 };
    sf.startFight(foeA, { profileId: 'novice', headless: true, playerActor: plA });
    sf.session.enemy.profile = { ...sf.session.enemy.profile, defense: 0, dodgeSkill: 0, aggression: 0 };
    const hp0 = sf.session.enemy.hp;
    const pressRes = sf.playerStrike('right_cross');
    const hpOnPress = sf.session.enemy.hp;
    for (let i = 0; i < 20; i++) sf.tick(1 / 60);
    const hpAfterWindow = sf.session.enemy.hp;
    sf.endFight('escape', 'test');
    checks.push({
      name: 'Daño únicamente en ventana de impacto',
      ok: pressRes.ok && hpOnPress === hp0 && hpAfterWindow < hp0,
      detail: `Al pulsar: ${hpOnPress}/${hp0} · Tras ventana: ${hpAfterWindow}/${hp0}`
    });

    // 4. Bloquear no regala contraataque
    sf.startFight(foeA, { profileId: 'novice', headless: true, playerActor: plA });
    sf.playerGuard(true, 'high');
    const freeCounter = sf.session.player.counterUntil > sf.session.elapsed;
    sf.endFight('escape', 'test');
    checks.push({
      name: 'Guardia sin contraataque gratuito',
      ok: !freeCounter,
      detail: freeCounter ? 'ERROR: concedió contraataque sin golpe' : 'Correcto: requiere bloqueo preciso o esquiva real'
    });

    // 5. Colisión con obstáculos respetada
    const plObs = { x: 0, z: 0, fx: 1 };
    sf.startFight({ n: 'Obstáculo', x: 2.0, z: 0, vis: 1 }, {
      profileId: 'novice', headless: true, playerActor: plObs,
      obstacles: [{ x: -0.9, z: 0, w: 0.8, d: 2.0 }]
    });
    const xBefore = plObs.x;
    sf.playerDodge('back');
    const respected = plObs.x === xBefore;
    sf.endFight('escape', 'test');
    checks.push({
      name: 'Colisiones con paredes/vehículos/muebles',
      ok: respected,
      detail: respected ? 'Retroceso detenido por obstáculo' : `Atravesó obstáculo (${xBefore} -> ${plObs.x})`
    });

    const passed = checks.filter(c => c.ok).length;
    return {
      ok: passed === checks.length,
      passed,
      total: checks.length,
      checks,
      summary: `${passed}/${checks.length} verificaciones aprobadas`
    };
  }

  function ensurePanel() {
    if (panel) return panel;
    const sf = engine();
    panel = document.createElement('section');
    panel.id = 'streetFightLabPanel';
    panel.setAttribute('aria-label', 'Laboratorio de Combate STREET_FIGHT_ENGINE');
    panel.style.cssText = [
      'position:fixed', 'top:10px', 'right:10px', 'z-index:2147482001',
      'width:min(430px,calc(100vw - 20px))', 'max-height:calc(100vh - 20px)',
      'display:flex', 'flex-direction:column', 'gap:8px',
      'background:rgba(11,18,30,0.97)', 'color:#e2e8f0',
      'border:1px solid #f43f5e', 'border-radius:12px', 'padding:12px',
      'font:12px/1.4 system-ui,-apple-system,sans-serif',
      'box-shadow:0 16px 48px rgba(0,0,0,0.72)', 'overflow:auto'
    ].join(';');

    const profileOpts = sf ? Object.values(sf.AI_PROFILES).map(p => `<option value="${p.id}">${p.label}</option>`).join('') : '';
    const modOpts = sf ? Object.values(sf.MODALITIES).map(m => `<option value="${m.id}">${m.label}</option>`).join('') : '';

    panel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:6px">
        <div>
          <strong style="color:#fb7185;font-size:13px">🥊 STREET_FIGHT_ENGINE · Laboratorio</strong>
          <div style="font-size:10px;color:#94a3b8">Pruebas en vivo, perfiles IA, fatiga y validación 30/60 FPS</div>
        </div>
        <button id="sfl-close" type="button" style="background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:3px 8px;cursor:pointer">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <label style="font-size:11px;color:#cbd5e1">Rival IA
          <select id="sfl-profile" style="width:100%;margin-top:2px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px">${profileOpts}</select>
        </label>
        <label style="font-size:11px;color:#cbd5e1">Modalidad
          <select id="sfl-mod" style="width:100%;margin-top:2px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px">${modOpts}</select>
        </label>
        <label style="font-size:11px;color:#cbd5e1">Dificultad
          <select id="sfl-diff" style="width:100%;margin-top:2px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px">
            <option value="0.8">Principiante (0.8x)</option>
            <option value="1.0" selected>Normal (1.0x)</option>
            <option value="1.25">Difícil (1.25x)</option>
            <option value="1.45">Campeón (1.45x)</option>
          </select>
        </label>
        <label style="font-size:11px;color:#cbd5e1">Condición física
          <select id="sfl-cond" style="width:100%;margin-top:2px;background:#0f172a;color:#fff;border:1px solid #334155;border-radius:6px;padding:4px">
            <option value="normal">Óptima</option>
            <option value="hungry">Con hambre (H=15)</option>
            <option value="tired">Agotado (E=18)</option>
            <option value="drunk">Ebrio (Alcohol=65)</option>
            <option value="injured">Lesionado</option>
          </select>
        </label>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button id="sfl-start" type="button" style="background:#e11d48;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer;font-size:11px">🥊 Iniciar duelo en vivo</button>
        <button id="sfl-stop" type="button" style="background:#334155;color:#fff;border:none;border-radius:6px;padding:6px 10px;cursor:pointer;font-size:11px">Detener</button>
        <button id="sfl-validate" type="button" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer;font-size:11px">✅ Validar motor</button>
      </div>
      <pre id="sfl-out" style="margin:0;background:#020617;border:1px solid #1e293b;border-radius:8px;padding:8px;max-height:240px;overflow:auto;font:11px/1.4 ui-monospace,Consolas,monospace;color:#cbd5e1">Listo. Usa F/J (izq), G/K (der), S+golpe (bajo), V/L (guardia), C (esquiva), Q (empujón), U (finta).</pre>
    `;

    document.body.appendChild(panel);
    const out = panel.querySelector('#sfl-out');

    panel.querySelector('#sfl-close').onclick = close;
    panel.querySelector('#sfl-start').onclick = () => {
      const s = engine();
      if (!s) return;
      const profileId = panel.querySelector('#sfl-profile').value;
      const modality = panel.querySelector('#sfl-mod').value;
      const difficulty = Number(panel.querySelector('#sfl-diff').value) || 1.0;
      const condMode = panel.querySelector('#sfl-cond').value;
      if (global.S) {
        global.S.hp = 100;
        global.S.h = condMode === 'hungry' ? 15 : 85;
        global.S.e = condMode === 'tired' ? 18 : 90;
        global.S.inj = condMode === 'injured' ? 'esguince' : '';
        if (global.S.vices) global.S.vices.drunk = condMode === 'drunk' ? 65 : 0;
      }
      const p = global.pl || { x: 0, z: 0 };
      const foe = { n: `Sparring (${s.AI_PROFILES[profileId].label})`, x: p.x + 2.1, z: p.z, vis: 1, combatProfile: profileId };
      if (typeof global.COMBAT !== 'undefined') {
        global.COMBAT.engageLive(foe, { modality, profileId, difficulty });
      } else {
        s.startFight(foe, { modality, profileId, difficulty });
      }
      out.textContent = `Duelo iniciado: ${foe.n} · ${modality} · ${difficulty}x · cond=${condMode}`;
    };

    panel.querySelector('#sfl-stop').onclick = () => {
      const s = engine();
      if (s && s.isActive()) s.endFight('escape', 'Detenido desde laboratorio.');
      out.textContent = 'Combate detenido.';
    };

    panel.querySelector('#sfl-validate').onclick = () => {
      const rep = runValidationSuite();
      out.textContent = `=== VALIDACIÓN STREET_FIGHT_ENGINE (${rep.summary}) ===\n` +
        rep.checks.map(c => `${c.ok ? '✅' : '❌'} ${c.name}\n   ${c.detail}`).join('\n');
    };

    return panel;
  }

  function renderLiveTelemetry() {
    if (!isOpen || !panel) return;
    const s = engine();
    if (!s || !s.isActive()) return;
    const snap = s.getHudSnapshot();
    const out = panel.querySelector('#sfl-out');
    if (snap && out) {
      out.textContent =
        `[${snap.modality}] ${snap.player.name} vs ${snap.enemy.name}\n` +
        `JUGADOR: HP ${snap.player.hp}/${snap.player.maxHp} · RES ${snap.player.stamina}/${snap.player.maxStamina} · EST ${snap.player.state}\n` +
        `  Combo x${snap.player.combo} · Contra: ${snap.player.counterReady ? 'ACTIVA' : 'no'} · Pen: ${snap.player.penalties.join(',') || 'ninguna'}\n` +
        `RIVAL (${snap.enemy.profile}): HP ${snap.enemy.hp}/${snap.enemy.maxHp} · RES ${snap.enemy.stamina}/${snap.enemy.maxStamina} · EST ${snap.enemy.state}\n` +
        `  Señal: ${snap.enemy.telegraph ? snap.enemy.telegraph.name + ' (' + Math.round(snap.enemy.telegraph.progress * 100) + '%)' : 'ninguna'}`;
    }
  }

  function open() {
    ensurePanel();
    panel.style.display = 'flex';
    isOpen = true;
    if (!refreshTimer) refreshTimer = setInterval(renderLiveTelemetry, 150);
  }

  function close() {
    if (panel) panel.style.display = 'none';
    isOpen = false;
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
  }

  global.STREET_FIGHT_LAB = { open, close, runValidationSuite };

  document.addEventListener('keydown', e => {
    if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      if (isOpen) close(); else open();
    }
  });

  try {
    if (new URLSearchParams(location.search).get('combat-lab') === '1') {
      setTimeout(open, 400);
    }
  } catch (e) {}
})(typeof window !== 'undefined' ? window : globalThis);
