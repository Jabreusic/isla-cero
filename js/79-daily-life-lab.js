/* ============================================================================
 * 79-daily-life-lab.js — Laboratorio de Situaciones Cotidianas (Solo Desarrollo)
 * República de Cero · DAILY_LIFE_DIRECTOR
 *
 * Apertura exclusiva de desarrollo:
 *   - Query param: ?daily-life-lab=1
 *   - Atajo de teclado: Alt+Shift+D
 *   - Botón desde sandbox.html o API window.DAILY_LIFE_LAB.open()
 * ============================================================================ */
(function (global) {
  'use strict';

  if (typeof document === 'undefined') return;

  let panel = null;
  let isOpen = false;
  let activeTab = 'live';
  let refreshTimer = null;
  let lastSimReport = null;

  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function director() {
    return global.DAILY_LIFE_DIRECTOR;
  }

  function catalog() {
    return Array.isArray(global.DAILY_LIFE_CATALOG) ? global.DAILY_LIFE_CATALOG : [];
  }

  function categories() {
    return Array.isArray(global.DAILY_LIFE_CATEGORIES) ? global.DAILY_LIFE_CATEGORIES : [];
  }

  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement('section');
    panel.id = 'dailyLifeLabPanel';
    panel.setAttribute('aria-label', 'Laboratorio de Situaciones Cotidianas');
    panel.style.cssText = [
      'position:fixed', 'top:10px', 'right:10px', 'z-index:2147482000',
      'width:min(440px,calc(100vw - 20px))', 'max-height:calc(100vh - 20px)',
      'display:flex', 'flex-direction:column', 'gap:8px',
      'background:rgba(9,15,28,0.97)', 'color:#e2e8f0',
      'border:1px solid #38bdf8', 'border-radius:12px', 'padding:12px',
      'font:12px/1.4 system-ui,-apple-system,sans-serif',
      'box-shadow:0 16px 48px rgba(0,0,0,0.68)', 'overflow:hidden'
    ].join(';');

    panel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid #1e293b;padding-bottom:6px">
        <div>
          <strong style="color:#38bdf8;font-size:13px">🧪 DAILY_LIFE_DIRECTOR · Laboratorio</strong>
          <div id="dll-subtitle" style="font-size:10px;color:#94a3b8">Director de Situaciones Cotidianas (Dev)</div>
        </div>
        <button id="dll-close" type="button" style="background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:3px 8px;cursor:pointer">✕</button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
        <select id="dll-cat" style="background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px;font-size:11px"></select>
        <input id="dll-search" type="search" placeholder="Filtrar situación…" style="background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px;font-size:11px">
      </div>

      <div style="display:flex;gap:6px;align-items:center">
        <select id="dll-sit" style="flex:1;min-width:0;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:5px;font-size:11px"></select>
        <button id="dll-trigger" type="button" style="background:#0284c7;color:#fff;border:none;border-radius:6px;padding:6px 10px;font-weight:700;cursor:pointer;font-size:11px">Activar</button>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:11px;color:#cbd5e1">
        <label style="display:flex;align-items:center;gap:4px;cursor:pointer">
          <input id="dll-force" type="checkbox" checked> Forzar condiciones
        </label>
        <label style="display:flex;align-items:center;gap:4px;cursor:pointer">
          <input id="dll-npc-only" type="checkbox"> Solo NPC
        </label>
        <label style="display:flex;align-items:center;gap:4px">
          Semilla:
          <input id="dll-seed" type="number" value="202604" style="width:74px;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:5px;padding:2px 5px;font-size:11px">
        </label>
        <button id="dll-apply-seed" type="button" style="background:#334155;color:#e2e8f0;border:none;border-radius:5px;padding:3px 7px;cursor:pointer;font-size:10px">Fijar</button>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap">
        <button id="dll-step" type="button" style="background:#1e3a8a;color:#e0f2fe;border:none;border-radius:6px;padding:5px 8px;cursor:pointer;font-size:11px">Avanzar etapa</button>
        <button id="dll-resolve" type="button" style="background:#166534;color:#dcfce7;border:none;border-radius:6px;padding:5px 8px;cursor:pointer;font-size:11px">Resolver activas</button>
        <button id="dll-sim30" type="button" style="background:#7c3aed;color:#f5f3ff;border:none;border-radius:6px;padding:5px 8px;cursor:pointer;font-size:11px;font-weight:700">Simular 30 días</button>
        <button id="dll-reset" type="button" style="background:#7f1d1d;color:#fee2e2;border:none;border-radius:6px;padding:5px 8px;cursor:pointer;font-size:11px">Reset</button>
      </div>

      <div id="dll-tabs" style="display:flex;gap:4px;border-bottom:1px solid #1e293b;padding-bottom:6px">
        <button data-tab="live" type="button" style="flex:1;padding:4px;border-radius:5px;border:1px solid #334155;cursor:pointer;font-size:11px">Activas / Hist.</button>
        <button data-tab="decisions" type="button" style="flex:1;padding:4px;border-radius:5px;border:1px solid #334155;cursor:pointer;font-size:11px">Decisiones NPC</button>
        <button data-tab="ignored" type="button" style="flex:1;padding:4px;border-radius:5px;border:1px solid #334155;cursor:pointer;font-size:11px">Ignoradas</button>
        <button data-tab="metrics" type="button" style="flex:1;padding:4px;border-radius:5px;border:1px solid #334155;cursor:pointer;font-size:11px">30d / Métricas</button>
      </div>

      <div id="dll-body" style="overflow:auto;flex:1;min-height:180px;max-height:46vh;background:#020617;border:1px solid #1e293b;border-radius:8px;padding:8px;font:11px/1.45 ui-monospace,SFMono-Regular,Consolas,monospace"></div>
    `;

    document.body.appendChild(panel);

    const catSel = panel.querySelector('#dll-cat');
    catSel.innerHTML = `<option value="all">Todas (${catalog().length})</option>` +
      categories().map(c => `<option value="${escHtml(c.id)}">${escHtml(c.label)}</option>`).join('');

    function populateSituations() {
      const cat = catSel.value;
      const q = (panel.querySelector('#dll-search').value || '').trim().toLowerCase();
      const sitSel = panel.querySelector('#dll-sit');
      const list = catalog().filter(s => {
        if (cat !== 'all' && s.category !== cat) return false;
        if (q && !s.title.toLowerCase().includes(q) && !s.id.toLowerCase().includes(q)) return false;
        return true;
      });
      sitSel.innerHTML = list.map(s => `<option value="${escHtml(s.id)}">[${escHtml(s.category.slice(0, 5))}] ${escHtml(s.title)}</option>`).join('');
    }
    populateSituations();

    catSel.addEventListener('change', populateSituations);
    panel.querySelector('#dll-search').addEventListener('input', populateSituations);
    panel.querySelector('#dll-close').addEventListener('click', close);

    panel.querySelector('#dll-apply-seed').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      const seed = Number(panel.querySelector('#dll-seed').value) || 0;
      d.setSeed(seed);
      render();
    });

    panel.querySelector('#dll-trigger').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      const sitId = panel.querySelector('#dll-sit').value;
      const force = panel.querySelector('#dll-force').checked;
      const npcOnly = panel.querySelector('#dll-npc-only').checked;
      const seed = Number(panel.querySelector('#dll-seed').value) || 0;
      let subject = 'Jugador';
      if (npcOnly) {
        const pool = [...(global.NP || []), ...(global.AM || [])].filter(o => o && !o.gone && o.n && o.t !== 'dog');
        if (pool.length) subject = pool[0].n;
      }
      d.triggerById(sitId, { forceConditions: force, subject, seed, allowSolo: true });
      activeTab = 'live';
      render();
    });

    panel.querySelector('#dll-step').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      const snap = d.getSnapshot();
      if (snap.active.length) d.stepInstance(snap.active[0].id);
      render();
    });

    panel.querySelector('#dll-resolve').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      d.resolveAllActive();
      render();
    });

    panel.querySelector('#dll-sim30').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      const seed = Number(panel.querySelector('#dll-seed').value) || 202604;
      lastSimReport = d.simulateDays(30, { seed });
      activeTab = 'metrics';
      render();
    });

    panel.querySelector('#dll-reset').addEventListener('click', () => {
      const d = director();
      if (!d) return;
      const seed = Number(panel.querySelector('#dll-seed').value) || 0;
      d.reset({ seed });
      lastSimReport = null;
      render();
    });

    panel.querySelectorAll('#dll-tabs button').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        render();
      });
    });

    return panel;
  }

  function renderSituationCard(sit, isActive) {
    const perc = (sit.perceptions || []).map(p =>
      `<span style="color:${p.perceived ? '#86efac' : '#64748b'}">${escHtml(p.npcName)}(${p.perceived ? (p.knownSubject ? 'vio/sabe' : 'percibió/no sabe') : p.reason})</span>`
    ).join(', ') || 'pendiente';
    const reacts = (sit.reactions || []).map(r =>
      `<div>• <b>${escHtml(r.npcName)}</b> [${escHtml(r.personality)}] → <span style="color:#facc15">${escHtml(r.stance)}</span> (${escHtml(r.reason)})${r.line ? ` «${escHtml(r.line)}»` : ''}</div>`
    ).join('') || '<div style="color:#64748b">Sin reacciones aún</div>';
    const outcomeHtml = sit.outcome
      ? `<div style="color:#34d399"><b>Desenlace:</b> ${escHtml(sit.outcome.label)} (${escHtml(sit.outcome.when)}) · Consecuencias: ${escHtml((sit.consequences || []).join(', ') || 'leves')}</div>`
      : '';
    const interveneBtn = isActive && !sit.playerIntervention
      ? `<button data-intervene="${escHtml(sit.id)}" type="button" style="margin-top:4px;background:#0f766e;color:#fff;border:none;border-radius:4px;padding:3px 7px;cursor:pointer;font-size:10px">🤝 Intervenir</button>`
      : '';

    return `<div style="border:1px solid ${isActive ? '#38bdf8' : '#1e293b'};border-radius:6px;padding:6px;margin-bottom:6px;background:${isActive ? '#0c192c' : '#060c18'}">
      <div style="display:flex;justify-content:space-between;gap:4px">
        <b style="color:${isActive ? '#38bdf8' : '#cbd5e1'}">${escHtml(sit.title)}</b>
        <span style="color:#94a3b8">${escHtml(sit.stage)} · ${escHtml(sit.mode)}</span>
      </div>
      <div style="color:#94a3b8;font-size:10px">ID: ${escHtml(sit.id)} · Cat: ${escHtml(sit.category)} · Sujeto: ${escHtml(sit.subject)} · Causa: ${escHtml(sit.cause)}</div>
      <div style="font-size:10px;margin-top:3px"><b>Percepción:</b> ${perc}</div>
      <div style="font-size:10px;margin-top:3px">${reacts}</div>
      ${outcomeHtml}
      ${interveneBtn}
    </div>`;
  }

  function render() {
    if (!panel || !isOpen) return;
    const d = director();
    const body = panel.querySelector('#dll-body');
    const sub = panel.querySelector('#dll-subtitle');
    if (!d) {
      body.textContent = 'DAILY_LIFE_DIRECTOR no está cargado.';
      return;
    }

    const snap = d.getSnapshot();
    sub.textContent = `Catálogo: ${snap.catalogSize} · Activas: ${snap.activeCount} · Resueltas: ${snap.stats.resolved} · Semilla: ${snap.seed || 'aleatoria'} · ${snap.stats.avgMsPerTick} ms/tick`;

    panel.querySelectorAll('#dll-tabs button').forEach(btn => {
      const sel = btn.getAttribute('data-tab') === activeTab;
      btn.style.background = sel ? '#0284c7' : '#0f172a';
      btn.style.color = sel ? '#fff' : '#cbd5e1';
    });

    if (activeTab === 'live') {
      const actHtml = snap.active.length
        ? `<div style="color:#38bdf8;margin-bottom:4px"><b>ACTIVAS (${snap.active.length})</b></div>` + snap.active.map(s => renderSituationCard(s, true)).join('')
        : '<div style="color:#64748b;margin-bottom:6px">No hay situaciones activas ahora mismo.</div>';
      const histHtml = snap.recentHistory.length
        ? `<div style="color:#94a3b8;margin:6px 0 4px"><b>HISTORIAL RECIENTE (${snap.recentHistory.length})</b></div>` + snap.recentHistory.slice(0, 8).map(s => renderSituationCard(s, false)).join('')
        : '';
      body.innerHTML = actHtml + histHtml;
      body.querySelectorAll('button[data-intervene]').forEach(b => {
        b.addEventListener('click', () => {
          d.intervene(b.getAttribute('data-intervene'), 'ayudar');
          render();
        });
      });
    } else if (activeTab === 'decisions') {
      const all = snap.active.concat(snap.recentHistory.slice(0, 6));
      if (!all.length) {
        body.textContent = 'Activa una situación para inspeccionar decisiones de NPC.';
        return;
      }
      body.innerHTML = all.map(s => {
        const rows = (s.reactions || []).map(r =>
          `<div style="margin:3px 0;padding:4px;background:#0f172a;border-radius:4px">
            <b>${escHtml(r.npcName)}</b> · pers: ${escHtml(r.personality)} · rel: ${r.rel} · dist: ${r.dist}m · sabeAutor: ${r.knownSubject ? 'sí' : 'no'}<br>
            Postura: <b style="color:#facc15">${escHtml(r.stance)}</b> (score ${r.score ?? '-'}) · anim: ${escHtml(r.anim)} · move: ${escHtml(r.move)}
          </div>`
        ).join('') || '<div style="color:#64748b">Aún no llega a etapa REACCIONES.</div>';
        return `<div style="margin-bottom:8px"><b style="color:#38bdf8">${escHtml(s.title)}</b> (${escHtml(s.stage)})${rows}</div>`;
      }).join('');
    } else if (activeTab === 'ignored') {
      if (!snap.recentIgnored.length) {
        body.textContent = 'Sin situaciones ignoradas registradas todavía.';
        return;
      }
      body.innerHTML = snap.recentIgnored.map(ig =>
        `<div style="border-bottom:1px solid #1e293b;padding:3px 0">
          <b>${escHtml(ig.sitId)}</b> → <span style="color:#f87171">${escHtml(ig.reason)}</span>
          <span style="color:#64748b">(${escHtml(ig.detail)} · D${ig.day} ${ig.time}m)</span>
        </div>`
      ).join('');
    } else if (activeTab === 'metrics') {
      const st = snap.stats;
      const simHtml = lastSimReport ? `
        <div style="border:1px solid #7c3aed;border-radius:6px;padding:6px;margin-bottom:8px;background:#140e29">
          <b style="color:#c4b5fd">Simulación ${lastSimReport.days} días (semilla ${lastSimReport.seed})</b><br>
          Disparadas: ${lastSimReport.triggered} · Resueltas: ${lastSimReport.resolved} · Ignoradas: ${lastSimReport.ignored}<br>
          Solo NPC: ${lastSimReport.npcOnly} · Simplificadas: ${lastSimReport.simplified}<br>
          Variedad: ${lastSimReport.uniqueSituations} situaciones · ${lastSimReport.uniqueCategories}/15 categorías · ${lastSimReport.uniqueOutcomes} desenlaces distintos<br>
          Máx. simultáneas: ${lastSimReport.maxSimultaneous} (límite OK: ${lastSimReport.withinCap ? 'SÍ' : 'NO'})<br>
          Rendimiento: ${lastSimReport.elapsedMs} ms total · ${lastSimReport.avgMsPerTick} ms/tick
        </div>` : '<div style="color:#94a3b8;margin-bottom:8px">Pulsa «Simular 30 días» para medir frecuencia, variedad y rendimiento.</div>';

      const catRows = Object.entries(st.byCategory || {}).map(([k, v]) => `${k}: ${v}`).join('\n') || 'sin datos';
      const stanceRows = Object.entries(st.byStance || {}).map(([k, v]) => `${k}: ${v}`).join(' · ') || 'sin datos';
      body.innerHTML = simHtml + `
        <div><b>Acumulado de sesión</b></div>
        <div>Disparadas: ${st.triggered} · Resueltas: ${st.resolved} · Ignoradas: ${st.ignored}</div>
        <div>Solo NPC: ${st.npcOnly} · Simplificadas: ${st.simplified} · Intervenciones: ${st.interventions}</div>
        <div>NPCs con memoria: ${snap.memoryNpcCount} · Promedio tick: ${st.avgMsPerTick} ms</div>
        <div style="margin-top:6px"><b>Posturas:</b> ${escHtml(stanceRows)}</div>
        <pre style="margin:6px 0 0;white-space:pre-wrap;color:#94a3b8">${escHtml(catRows)}</pre>
      `;
    }
  }

  function open() {
    ensurePanel();
    panel.style.display = 'flex';
    isOpen = true;
    render();
    if (!refreshTimer) refreshTimer = setInterval(render, 900);
  }

  function close() {
    if (panel) panel.style.display = 'none';
    isOpen = false;
    if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
  }

  function toggle() {
    if (isOpen) close();
    else open();
    return isOpen;
  }

  // Atajo exclusivo de desarrollador: Alt+Shift+D
  global.addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && String(e.key).toLowerCase() === 'd') {
      e.preventDefault();
      toggle();
    }
  });

  // Auto-apertura si viene ?daily-life-lab=1 en la URL
  try {
    const params = new URLSearchParams(global.location && global.location.search || '');
    if (params.get('daily-life-lab') === '1') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', open);
      else open();
    }
  } catch (_) {}

  global.DAILY_LIFE_LAB = { open, close, toggle, render, isOpen: () => isOpen };
})(typeof window !== 'undefined' ? window : globalThis);
