// ISLA CERO — 63: WORLD_NEXUS — Bus Causal Sistémico, Campo de Presiones y Reacciones Emergentes (v4.8)
// Conecta INFRA, CARIB, ECO, CITY_ALIVE, INFO_GOV, NPC_MIND, NPC_SOCIAL, NEIGHBOR_UTILS y STRATEGIC_NPC
// mediante leyes causales generales (sin historias guionadas) para producir cadenas emergentes reales.
const WORLD_NEXUS = (() => {
  const DISTRICTS = [
    'barrio', 'ciudad', 'puerto', 'playa',
    'lomas_oeste', 'valle_verde', 'centro_norte',
    'bahia_norte', 'ensanche_sur', 'parque_ind_sur'
  ];
  const MAX_DEPTH = 5;
  const MAX_LOG = 48;
  const listeners = Object.create(null);
  const cooldowns = Object.create(null);
  let sampleAcc = 0;

  function clampN(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function defaultState() {
    const field = {};
    DISTRICTS.forEach(d => {
      field[d] = {
        powerStress: 0, waterStress: 0, sanitationStress: 0,
        scarcityStress: 0, securityStress: 0, netStress: 0,
        socialTension: 0, priceFactor: 1.0, barterBoost: 1.0
      };
    });
    return { inited: 1, version: 1, field, chainLog: [], nextId: 1, lastDay: 1, stats: { signals: 0, cascades: 0 } };
  }

  function ensure() {
    if (typeof S === 'undefined') return defaultState();
    if (!S.nexus || typeof S.nexus !== 'object' || !S.nexus.field) {
      S.nexus = defaultState();
    }
    DISTRICTS.forEach(d => {
      if (!S.nexus.field[d]) {
        S.nexus.field[d] = {
          powerStress: 0, waterStress: 0, sanitationStress: 0,
          scarcityStress: 0, securityStress: 0, netStress: 0,
          socialTension: 0, priceFactor: 1.0, barterBoost: 1.0
        };
      }
    });
    if (!Array.isArray(S.nexus.chainLog)) S.nexus.chainLog = [];
    if (!S.nexus.stats) S.nexus.stats = { signals: 0, cascades: 0 };
    return S.nexus;
  }

  function on(signal, handler) {
    if (!signal || typeof handler !== 'function') return;
    if (!listeners[signal]) listeners[signal] = [];
    listeners[signal].push(handler);
  }

  function emit(signal, payload = {}) {
    const nx = ensure();
    const depth = Number(payload.depth || 0);
    if (depth > MAX_DEPTH) return null;
    const dist = payload.district || 'barrio';
    const nowT = typeof tm === 'number' ? tm : 0;
    const cdSec = payload.cooldown !== undefined ? payload.cooldown : 12;
    const cdKey = `${signal}:${dist}`;
    if (!payload.force && cooldowns[cdKey] !== undefined && nowT < cooldowns[cdKey]) return null;
    cooldowns[cdKey] = nowT + cdSec;

    const evt = {
      id: `nx_${nx.nextId++}`,
      signal,
      district: dist,
      causeId: payload.causeId || null,
      depth,
      day: typeof S !== 'undefined' ? (S.d || 1) : 1,
      hour: typeof S !== 'undefined' ? Math.floor(((S.t || 0) % 1440) / 60) : 0,
      summary: payload.summary || `${signal} en ${dist}`,
      data: payload.data || {}
    };

    nx.stats.signals++;
    if (depth > 0) nx.stats.cascades++;
    nx.chainLog.unshift(evt);
    if (nx.chainLog.length > MAX_LOG) nx.chainLog.length = MAX_LOG;

    const fns = (listeners[signal] || []).concat(listeners['*'] || []);
    for (const fn of fns) {
      try { fn(evt, nx); } catch (e) { /* aislar fallo de un suscriptor */ }
    }
    return evt;
  }

  // Calcular campo de presiones reales por distrito leyendo el estado vivo de los módulos existentes
  function recomputeField() {
    const nx = ensure();
    const inf = typeof INFRA !== 'undefined' && INFRA.ensure ? INFRA.ensure() : null;
    const car = typeof CARIB !== 'undefined' && CARIB.ensure ? CARIB.ensure() : null;
    const heatMap = (typeof S !== 'undefined' && S.eco && S.eco.heat) ? S.eco.heat : {};
    const isNight = typeof NT !== 'undefined' ? !!NT : false;
    const globalBlk = typeof BLK !== 'undefined' ? !!BLK : false;
    const watCut = !!(typeof S !== 'undefined' && S.grid && S.grid.watCut);
    const netCut = !!(typeof S !== 'undefined' && S.grid && S.grid.netCut);
    const unionStrike = !!(car && car.union && car.union.strike);
    const termFuel = inf && inf.fuel && inf.fuel.terminal;
    const lowFuel = !!(inf && inf.fuel && (
      (inf.fuel.diesel !== undefined && inf.fuel.diesel < 25) ||
      (inf.fuel.gasoline !== undefined && inf.fuel.gasoline < 25) ||
      (termFuel && termFuel.diesel && termFuel.diesel.stock < 600) ||
      (termFuel && termFuel.gasolina && termFuel.gasolina.stock < 600)
    ));

    DISTRICTS.forEach(d => {
      const f = nx.field[d];
      // 1. Estrés eléctrico
      let pwr = globalBlk ? 72 : 0;
      const sub = inf && inf.power && inf.power.substations && inf.power.substations[d];
      if (sub && ((sub.status && sub.status !== 'ok') || sub.ok === false || sub.ok === 0 || sub.fault)) pwr = Math.max(pwr, 85);
      if (typeof UBOX !== 'undefined' && Array.isArray(UBOX)) {
        const nowT = typeof tm === 'number' ? tm : 0;
        const cutBoxes = UBOX.filter(u => u.sty === d && u.cutUntil > nowT).length;
        if (cutBoxes > 0) pwr = Math.max(pwr, Math.min(100, 35 + cutBoxes * 20));
      }
      f.powerStress = clampN(Math.round(pwr), 0, 100);

      // 2. Estrés hídrico
      let wat = (watCut && d === 'barrio') ? 78 : watCut ? 45 : 0;
      const dep = inf && inf.water && ((inf.water.reservoirs && inf.water.reservoirs[d]) || (inf.water.deposits && inf.water.deposits[d]) || (inf.water.districts && inf.water.districts[d]));
      if (dep) {
        if (typeof dep.pressure === 'number' && dep.pressure < 40) wat = Math.max(wat, Math.round((45 - dep.pressure) * 2.2));
        if (typeof dep.level === 'number' && dep.level < 30) wat = Math.max(wat, Math.round((35 - dep.level) * 2.5));
        if (dep.leak || dep.contaminated) wat = Math.max(wat, 65);
      }
      f.waterStress = clampN(Math.round(wat), 0, 100);

      // 3. Estrés sanitario (basura acumulada / desbordada en zafacones del distrito)
      let san = 0;
      if (car && car.trash && Array.isArray(car.trash.bins)) {
        const bins = car.trash.bins.filter(b => b.dist === d);
        if (bins.length) {
          const avgFill = bins.reduce((a, b) => a + (b.fill || 0), 0) / bins.length;
          const over = bins.filter(b => (b.fill || 0) >= 80).length;
          san = Math.max(0, (avgFill - 35) * 1.2) + over * 18;
        }
      }
      f.sanitationStress = clampN(Math.round(san), 0, 100);

      // 4. Estrés de escasez (stock real en tiendas + combustible + paro sindical)
      let scar = (unionStrike ? 34 : 0) + (lowFuel ? 32 : 0);
      if (inf && inf.shops) {
        const dShops = Object.values(inf.shops).filter(sh => (sh.dist || sh.district || 'barrio') === d);
        if (dShops.length) {
          let emptyItems = 0, totalItems = 0;
          dShops.forEach(sh => {
            if (!sh.stock) return;
            Object.values(sh.stock).forEach(qty => { totalItems++; if (qty <= 2) emptyItems++; });
          });
          if (totalItems > 0) scar += Math.round((emptyItems / totalItems) * 65);
        }
      }
      f.scarcityStress = clampN(Math.round(scar), 0, 100);

      // 5. Estrés de seguridad (calor delictivo + oscuridad nocturna sin luz + alarmas)
      let sec = Math.min(75, (heatMap[d] || 0) * 1.35);
      if (isNight && f.powerStress >= 50) sec += 25;
      f.securityStress = clampN(Math.round(sec), 0, 100);

      // 6. Estrés de telecomunicaciones
      let net = netCut ? 75 : 0;
      const nd = inf && inf.net && inf.net.nodes && inf.net.nodes[d];
      const ndSt = nd && (nd.status || nd.state);
      if (ndSt && (ndSt === 'caido' || ndSt === 'lento' || ndSt === 'averia')) net = Math.max(net, ndSt === 'lento' ? 45 : 90);
      f.netStress = clampN(Math.round(net), 0, 100);

      // 7. Tensión social compuesta (amplificada cuando coinciden múltiples crisis)
      const stresses = [f.powerStress, f.waterStress, f.sanitationStress, f.scarcityStress, f.securityStress];
      const activeCount = stresses.filter(v => v >= 50).length;
      const avg = stresses.reduce((a, b) => a + b, 0) / stresses.length;
      f.socialTension = clampN(Math.round(avg + (activeCount >= 2 ? (activeCount - 1) * 14 : 0)), 0, 100);

      // Factores derivados que consumen la economía y el trueque NPC
      f.priceFactor = +(1 + (f.scarcityStress * 0.0035) + (f.securityStress * 0.0015)).toFixed(2);
      f.barterBoost = +(1 + (f.scarcityStress * 0.012) + (f.powerStress * 0.004)).toFixed(2);
    });
    return nx.field;
  }

  // Helper seguro para propagar rumor/noticia sin romper separación ciudadano/motor
  function broadcastRumor(dist, title, body, verified) {
    if (typeof INFO_GOV !== 'undefined' && typeof INFO_GOV.publishInfo === 'function') {
      INFO_GOV.publishInfo({
        kind: verified ? 'confirmada' : 'rumor',
        scope: 'publica',
        district: dist,
        title,
        body
      });
    } else if (typeof news === 'function') {
      news(`${title}: ${body}`);
    }
  }

  // =========================================================================
  // LEYES CAUSALES UNIVERSALES (SIN HISTORIAS GUIONADAS)
  // =========================================================================

  // Ley 1: Basura desbordada -> deterioro sanitario NPC -> demanda médica -> escasez / rumor
  on('trash_overflow', (evt, nx) => {
    const d = evt.district;
    if (typeof AM !== 'undefined' && Array.isArray(AM)) {
      const locals = AM.filter(a => a.vis && a.L && typeof distAt === 'function' && distAt(a.x, a.z) === d);
      let sickCount = 0;
      locals.slice(0, 5).forEach(a => {
        a.L.hp = Math.max(25, (a.L.hp || 100) - 6);
        a.L.e = Math.max(20, (a.L.e || 80) - 5);
        sickCount++;
      });
      if (sickCount > 0) {
        emit('health_demand', {
          district: d, causeId: evt.id, depth: evt.depth + 1,
          summary: `${sickCount} vecinos afectados por basura acumulada en ${d} buscan remedios`,
          data: { affected: sickCount }
        });
      }
    }
    if (typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
      S.city.distVal[d] = Math.max(0.55, +(S.city.distVal[d] - 0.02).toFixed(3));
    }
  });

  // Ley 2: Demanda médica -> consumo real de stock en botica/clínica -> posible escasez -> rumor
  on('health_demand', (evt) => {
    const d = evt.district;
    if (typeof INFRA !== 'undefined' && INFRA.ensure) {
      const shops = INFRA.ensure().shops || {};
      const medShop = shops.botica || shops.clinica || Object.values(shops)[0];
      if (medShop && medShop.stock) {
        const key = Object.keys(medShop.stock).find(k => /med|agua|botiquin|remedio/i.test(k)) || Object.keys(medShop.stock)[0];
        if (key && medShop.stock[key] > 0) {
          medShop.stock[key] = Math.max(0, medShop.stock[key] - Math.min(3, evt.data.affected || 2));
          if (medShop.stock[key] <= 2) {
            emit('stock_depleted', {
              district: d, causeId: evt.id, depth: evt.depth + 1,
              summary: `Stock crítico de ${key} tras alza de demanda sanitaria en ${d}`,
              data: { item: key, shop: medShop.n || 'botica' }
            });
          }
        }
      }
    }
  });

  // Ley 3: Corte de luz / sabotaje UBOX -> deterioro en frío + oscuridad -> oportunidad delictiva + vecinos compartiendo
  on('power_cut', (evt, nx) => {
    const d = evt.district;
    const isNight = typeof NT !== 'undefined' ? !!NT : false;
    if (isNight) {
      if (typeof ECO !== 'undefined' && typeof ECO.addHeat === 'function') ECO.addHeat(d, 5);
      else if (typeof S !== 'undefined' && S.eco && S.eco.heat) S.eco.heat[d] = (S.eco.heat[d] || 0) + 5;
      emit('security_drop', {
        district: d, causeId: evt.id, depth: evt.depth + 1,
        summary: `Oscuridad por corte eléctrico eleva oportunidad delictiva en ${d}`
      });
    }
    if (typeof STRATEGIC_NPC !== 'undefined' && typeof STRATEGIC_NPC.requestRepair === 'function') {
      const actor = (typeof NP !== 'undefined' && NP[0]) ? NP[0].n : 'Vecino';
      STRATEGIC_NPC.requestRepair(actor, 'power', d);
    }
    broadcastRumor(d, `Corte eléctrico en ${d}`, 'Comercios encienden plantas y vecinos buscan respaldo.', false);
  });

  // Ley 4: Paro sindical o falta de combustible -> bloqueo de proveedores -> escasez de comercios
  on('logistics_disrupted', (evt) => {
    const d = evt.district;
    if (typeof INFRA !== 'undefined' && INFRA.ensure) {
      const shops = INFRA.ensure().shops || {};
      Object.values(shops).forEach(sh => {
        if (!sh.stock) return;
        const ks = Object.keys(sh.stock);
        if (ks.length) {
          const k = ks[0];
          sh.stock[k] = Math.max(0, sh.stock[k] - 2);
        }
      });
    }
    emit('stock_depleted', {
      district: d, causeId: evt.id, depth: evt.depth + 1,
      summary: `Retraso logístico reduce inventario comercial en ${d}`
    });
  });

  // Ley 5: Escasez comercial -> impulso de trueque entre NPCs + rumor de precios + migración de demanda
  on('stock_depleted', (evt, nx) => {
    const d = evt.district;
    const f = nx.field[d];
    if (f) {
      f.barterBoost = Math.min(2.2, +(f.barterBoost + 0.35).toFixed(2));
      f.priceFactor = Math.min(1.65, +(f.priceFactor + 0.12).toFixed(2));
    }
    emit('barter_surge', {
      district: d, causeId: evt.id, depth: evt.depth + 1,
      summary: `Escasez en ${d} dispara el trueque vecinal y ofertas entre NPCs (x${f ? f.barterBoost : 1.35})`
    });
    broadcastRumor(d, `Escasez en ${d}`, 'Varios comercios reportan estantes bajos; suben precios y trueques.', false);
  });

  // Ley 6: Ola de trueque -> activar intercambio real en NPC_SOCIAL si está disponible
  on('barter_surge', (evt) => {
    if (typeof NPC_SOCIAL !== 'undefined' && typeof NPC_SOCIAL.tickBarter === 'function') {
      NPC_SOCIAL.tickBarter(4.0);
    }
  });

  // Ley 7: Caída de seguridad / robos -> baja plusvalía local, sube plusvalía vecina y alerta a testigos
  on('security_drop', (evt) => {
    const d = evt.district;
    if (typeof S !== 'undefined' && S.city && S.city.distVal) {
      if (S.city.distVal[d] !== undefined) S.city.distVal[d] = Math.max(0.5, +(S.city.distVal[d] - 0.03).toFixed(3));
      const safer = DISTRICTS.find(x => x !== d && S.city.distVal[x] !== undefined);
      if (safer) S.city.distVal[safer] = Math.min(1.8, +(S.city.distVal[safer] + 0.015).toFixed(3));
    }
    if (typeof STRATEGIC_NPC !== 'undefined' && typeof STRATEGIC_NPC.recordNews === 'function') {
      STRATEGIC_NPC.recordNews('seguridad', `Inquietud vecinal en ${d}`, `La inseguridad y la oscuridad en ${d} desplazan clientes hacia otros distritos.`, `nx_sec_${evt.id}`);
    }
  });

  // Ley 8: Tensión social crítica -> Solidaridad vecinal (si honor barrio alto) o Paro/Protesta (si honor bajo)
  on('social_tension_peak', (evt) => {
    const d = evt.district;
    const honG = (typeof S !== 'undefined' && S.hon) ? (S.hon.g || 0) : 0;
    if (honG >= 10) {
      emit('neighbor_solidarity', {
        district: d, causeId: evt.id, depth: evt.depth + 1,
        summary: `Vecinos de ${d} organizan red de apoyo y trueque ante la crisis`
      });
      broadcastRumor(d, `Solidaridad en ${d}`, 'Vecinos comparten agua, generadores y comida ante las dificultades.', true);
    } else {
      if (typeof CARIB !== 'undefined' && CARIB.ensure) {
        const car = CARIB.ensure();
        if (car.union && !car.union.strike) {
          car.union.strike = 1;
          emit('logistics_disrupted', {
            district: d, causeId: evt.id, depth: evt.depth + 1,
            summary: `Tensión social en ${d} desencadena paro parcial de sindicatos de transporte`
          });
        }
      }
      broadcastRumor(d, `Tensión ciudadana en ${d}`, 'Protestas vecinales por servicios, basura y costo de vida.', true);
    }
  });

  // Ley 9: Retroalimentación positiva / alivio (cuando el jugador o los sistemas resuelven problemas)
  on('relief_event', (evt, nx) => {
    const d = evt.district;
    if (typeof S !== 'undefined' && S.city && S.city.distVal && S.city.distVal[d] !== undefined) {
      S.city.distVal[d] = Math.min(1.6, +(S.city.distVal[d] + 0.025).toFixed(3));
    }
    if (typeof S !== 'undefined' && S.eco && S.eco.heat && S.eco.heat[d] > 0) {
      S.eco.heat[d] = Math.max(0, S.eco.heat[d] - 4);
    }
    const f = nx.field[d];
    if (f) f.socialTension = Math.max(0, f.socialTension - 15);
  });

  // Muestreo periódico: detecta cruces de umbral reales y dispara señales espontáneamente
  function tick(dt) {
    sampleAcc += dt;
    if (sampleAcc < 3.5) return;
    sampleAcc = 0;
    const field = recomputeField();
    DISTRICTS.forEach(d => {
      const f = field[d];
      if (f.sanitationStress >= 65) {
        emit('trash_overflow', { district: d, cooldown: 45, summary: `Basura desbordada en ${d} (estrés sanitario ${f.sanitationStress}%)` });
      }
      if (f.powerStress >= 70) {
        emit('power_cut', { district: d, cooldown: 50, summary: `Corte eléctrico activo en ${d} (estrés ${f.powerStress}%)` });
      }
      if (f.scarcityStress >= 60) {
        emit('stock_depleted', { district: d, cooldown: 55, summary: `Escasez comercial crítica en ${d} (${f.scarcityStress}%)` });
      }
      if (f.securityStress >= 60) {
        emit('security_drop', { district: d, cooldown: 55, summary: `Aumento de inseguridad en ${d} (${f.securityStress}%)` });
      }
      if (f.socialTension >= 68) {
        emit('social_tension_peak', { district: d, cooldown: 75, summary: `Tensión social crítica en ${d} (${f.socialTension}%)` });
      }
    });
  }

  function priceFactor(district) {
    const nx = ensure();
    const f = nx.field[district || 'barrio'];
    return f ? f.priceFactor : 1.0;
  }

  function barterBoost(district) {
    const nx = ensure();
    const f = nx.field[district || 'barrio'];
    return f ? f.barterBoost : 1.0;
  }

  function getSnapshot(district) {
    const nx = ensure();
    const d = district || (typeof distAt === 'function' && typeof pl !== 'undefined' ? distAt(pl.x, pl.z) : 'barrio');
    return {
      district: d,
      pressures: Object.assign({}, nx.field[d]),
      recentChains: nx.chainLog.slice(0, 12),
      stats: Object.assign({}, nx.stats)
    };
  }

  function openInspectorDlg() {
    recomputeField();
    const d = typeof distAt === 'function' && typeof pl !== 'undefined' ? distAt(pl.x, pl.z) : 'barrio';
    const snap = getSnapshot(d);
    const pr = snap.pressures;
    const html = `<div class="card"><h4><span>🧬 WORLD_NEXUS · ${esc((typeof DINFO !== 'undefined' && DINFO[d] && DINFO[d].n) || d)}</span><span>Señales: ${snap.stats.signals} · Cascadas: ${snap.stats.cascades}</span></h4>`
      + `<div class="kv">`
      + `<div class="kvi"><small>⚡ Luz</small><strong>${pr.powerStress}%</strong></div>`
      + `<div class="kvi"><small>💧 Agua</small><strong>${pr.waterStress}%</strong></div>`
      + `<div class="kvi"><small>🗑️ Basura</small><strong>${pr.sanitationStress}%</strong></div>`
      + `<div class="kvi"><small>📦 Escasez</small><strong>${pr.scarcityStress}%</strong></div>`
      + `<div class="kvi"><small>🚨 Seguridad</small><strong>${pr.securityStress}%</strong></div>`
      + `<div class="kvi"><small>🔥 Tensión</small><strong>${pr.socialTension}% (x${pr.priceFactor} precios)</strong></div>`
      + `</div></div>`
      + `<div class="card"><h4><span>🔗 Cadenas Causales Recientes</span><span>${snap.recentChains.length}</span></h4>`
      + (snap.recentChains.length
        ? snap.recentChains.slice(0, 8).map(e => `<div style="font-size:11px;padding:3px 0;border-bottom:1px solid var(--bd)">${'↳ '.repeat(Math.min(3, e.depth))}<b>[${esc(e.signal)}]</b> ${esc(e.summary)}</div>`).join('')
        : '<div style="font-size:11.5px;color:var(--mut)">Aún no hay cadenas emergentes activas. Altera luz, basura o combustible para observar reacciones en cadena.</div>')
      + `</div>`;
    show({
      n: '🧬 Inspector Emergente · WORLD_NEXUS', modal: 1,
      o: () => [
        ['🔄 Recalcular Presiones', () => { recomputeField(); openInspectorDlg(); return ''; }, 'pri'],
        ['← Volver al Sandbox', () => { if (typeof CARIB !== 'undefined' && CARIB.SANDBOX) CARIB.SANDBOX.openTools(); return ''; }, 'cls']
      ]
    }, 'Observador de reacciones cruzadas en vivo.', html);
  }

  return {
    DISTRICTS, ensure, on, emit, recomputeField, tick,
    priceFactor, barterBoost, getSnapshot, openInspectorDlg
  };
})();
