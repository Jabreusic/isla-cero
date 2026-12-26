// ISLA CERO — 83: HUD_MINIMAP — Minimapa táctico dinámico en Canvas 2D.
// Centrado en el jugador, con calles (WSD.ROADS), edificios, marcadores clave,
// rutas GPS de NAV_HUD, zoom automático al conducir y toque para ampliar.

var HUD_MINIMAP = (() => {
  const WALK_SPAN = 92;
  const DRIVE_MIN_SPAN = 135;
  const DRIVE_MAX_SPAN = 225;
  const BASE_INTERVAL_MS = 75;
  const LOW_PERF_INTERVAL_MS = 140;

  const DISTRICT_COLORS = {
    barrio: '#5c5240',
    ciudad: '#445263',
    puerto: '#3c434d',
    playa: '#6e6346',
    lomas_oeste: '#375434',
    valle_verde: '#2a4a30',
    parque_magico: '#6b3e5d',
    centro_norte: '#3d4a5c',
    bahia_norte: '#635b43',
    ensanche_sur: '#57483b',
    parque_ind_sur: '#373a40'
  };

  // Lugares clave que se destacan con marcador en el minimapa
  const LANDMARK_COLORS = {
    clinica: '#10b981',
    botica: '#34d399',
    comisaria: '#3b82f6',
    ayuntamiento: '#f59e0b',
    banco: '#38bdf8',
    casa_barrio: '#fbbf24',
    cuarto_p2: '#fbbf24',
    casino: '#ec4899',
    taller: '#fb923c'
  };

  let _enabled = true;
  let _currentSpan = WALK_SPAN;
  let _lastRenderMs = 0;

  // Índice espacial ligero (celdas 2D) para evitar recorrer todas las entidades y edificios en cada frame
  const SPATIAL_CELL = 36;
  let _entityIndex = { sourceRef: null, count: -1, cells: new Map() };
  let _landmarkIndex = { sourceRef: null, count: -1, cells: new Map() };

  function cellKey(cx, cz) {
    return `${cx},${cz}`;
  }

  function rebuildEntityIndex(entitiesObj) {
    const cells = new Map();
    const list = entitiesObj ? Object.values(entitiesObj) : [];
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (!e || !Number.isFinite(e.x) || !Number.isFinite(e.z)) continue;
      const gx = Math.floor(e.x / SPATIAL_CELL);
      const gz = Math.floor(e.z / SPATIAL_CELL);
      const key = cellKey(gx, gz);
      let bucket = cells.get(key);
      if (!bucket) { bucket = []; cells.set(key, bucket); }
      bucket.push(e);
    }
    _entityIndex = { sourceRef: entitiesObj, count: list.length, cells };
    return _entityIndex;
  }

  function rebuildLandmarkIndex(buildingsArr) {
    const cells = new Map();
    const list = Array.isArray(buildingsArr) ? buildingsArr : [];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (!b || !b.int || !b.int.id || !Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
      const col = landmarkColorForId(b.int.id);
      if (!col) continue;
      const gx = Math.floor(b.x / SPATIAL_CELL);
      const gz = Math.floor(b.z / SPATIAL_CELL);
      const key = cellKey(gx, gz);
      let bucket = cells.get(key);
      if (!bucket) { bucket = []; cells.set(key, bucket); }
      bucket.push({ x: b.x, z: b.z, col, id: b.int.id });
    }
    _landmarkIndex = { sourceRef: buildingsArr, count: list.length, cells };
    return _landmarkIndex;
  }

  function queryCells(cells, minX, minZ, maxX, maxZ, visitor) {
    const x0 = Math.floor(minX / SPATIAL_CELL);
    const x1 = Math.floor(maxX / SPATIAL_CELL);
    const z0 = Math.floor(minZ / SPATIAL_CELL);
    const z1 = Math.floor(maxZ / SPATIAL_CELL);
    for (let gx = x0; gx <= x1; gx++) {
      for (let gz = z0; gz <= z1; gz++) {
        const bucket = cells.get(cellKey(gx, gz));
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) visitor(bucket[i]);
      }
    }
  }

  function queryNearbyEntities(cx, cz, radius, entitiesObj) {
    const src = entitiesObj || (typeof WSD !== 'undefined' ? WSD.entities : null);
    if (!src) return [];
    const keysLen = Object.keys(src).length;
    if (_entityIndex.sourceRef !== src || _entityIndex.count !== keysLen) {
      rebuildEntityIndex(src);
    }
    const out = [];
    const r = Math.max(1, Number(radius) || 50);
    queryCells(_entityIndex.cells, cx - r, cz - r, cx + r, cz + r, e => {
      if (e.x >= cx - r && e.x <= cx + r && e.z >= cz - r && e.z <= cz + r) out.push(e);
    });
    return out;
  }

  function clampVal(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function computeTargetSpan(opts) {
    const isDriving = !!(opts && opts.isDriving);
    if (!isDriving) return WALK_SPAN;
    const speed = Math.abs(Number(opts && opts.speed) || 0);
    // Velocidad típica en el juego: 0..18 unidades/s (o km/h escalado)
    const t = clampVal(speed / 16, 0, 1);
    return Math.round(DRIVE_MIN_SPAN + (DRIVE_MAX_SPAN - DRIVE_MIN_SPAN) * t);
  }

  function worldToMini(wx, wz, cx, cz, span, size) {
    const half = span / 2;
    return {
      x: ((wx - (cx - half)) / span) * size,
      y: ((wz - (cz - half)) / span) * size
    };
  }

  function clampEdgePoint(px, py, size, pad) {
    const half = size / 2;
    const dx = px - half;
    const dy = py - half;
    const maxR = half - (pad || 9);
    const dist = Math.hypot(dx, dy);
    if (dist <= maxR || dist < 0.001) return { x: px, y: py, clamped: false, angle: Math.atan2(dy, dx) };
    return {
      x: half + (dx / dist) * maxR,
      y: half + (dy / dist) * maxR,
      clamped: true,
      angle: Math.atan2(dy, dx)
    };
  }

  function landmarkColorForId(id) {
    if (!id) return null;
    if (LANDMARK_COLORS[id]) return LANDMARK_COLORS[id];
    if (id.startsWith('gas')) return '#ef4444';
    if (id.includes('colmado') || id.includes('rosa') || id.includes('super')) return '#fbbf24';
    return null;
  }

  function shouldRender() {
    if (!_enabled) return false;
    if (typeof document === 'undefined' || !document.body) return false;
    const body = document.body;
    if (body.classList.contains('dlg-open') || body.classList.contains('deep-conversation') || body.classList.contains('street-fight-active')) {
      return false;
    }
    if (typeof HUD_MANAGER !== 'undefined' && typeof HUD_MANAGER.getState === 'function') {
      const st = HUD_MANAGER.getState();
      if (st && st.controls && st.controls.minimap === false) return false;
    }
    const anchor = resolveAnchorPoint();
    return !!(anchor && Number.isFinite(anchor.x) && Number.isFinite(anchor.z));
  }

  function resolveAnchorPoint() {
    if (typeof upFloor !== 'undefined' && upFloor && typeof retPos !== 'undefined' && retPos &&
        Number.isFinite(retPos.x) && Number.isFinite(retPos.z)) {
      return { x: retPos.x, z: retPos.z, indoors: true };
    }
    if (typeof pl !== 'undefined' && pl && Number.isFinite(pl.x) && Number.isFinite(pl.z)) {
      return { x: pl.x, z: pl.z, indoors: !!(typeof inBld !== 'undefined' && inBld) };
    }
    return null;
  }

  function resolvePlayerHeading(opts) {
    const isDriving = opts && opts.isDriving !== undefined
      ? !!opts.isDriving
      : (typeof riding !== 'undefined' && !!riding);
    const driveAng = opts && opts.ang !== undefined
      ? opts.ang
      : (typeof ang === 'number' ? ang : NaN);
    const player = opts && opts.player !== undefined
      ? opts.player
      : (typeof pl !== 'undefined' ? pl : null);

    let yaw = Math.PI; // Por defecto apuntando al Norte (-z)
    if (isDriving && Number.isFinite(driveAng)) {
      yaw = driveAng;
    } else if (player) {
      if (Number.isFinite(player.facingYaw)) yaw = player.facingYaw;
      else if (Number.isFinite(player.yaw)) yaw = player.yaw;
      else if (Number.isFinite(player.a)) yaw = player.a;
      else if (Number.isFinite(player.ang)) yaw = player.ang;
    }
    // En Isla Cero: yaw = atan2(dx, dz) -> 0 = Sur (+z), PI/2 = Este (+x), PI = Norte (-z).
    // La flecha del canvas apunta hacia arriba (-y = Norte) en ángulo 0 -> rotación = PI - yaw.
    return Math.PI - yaw;
  }

  function normalizeRemotes(remotes) {
    if (!remotes) return [];
    if (Array.isArray(remotes)) return remotes;
    if (typeof remotes === 'object') {
      return Object.entries(remotes).map(([id, data]) => (
        data && typeof data === 'object' ? Object.assign({ id }, data) : null
      )).filter(Boolean);
    }
    return [];
  }

  function getRoadList(wsdObj) {
    const w = wsdObj || (typeof WSD !== 'undefined' ? WSD : null);
    if (!w) return [];
    if (typeof w.roadNetwork === 'function') {
      const net = w.roadNetwork();
      if (Array.isArray(net)) return net;
    }
    return Array.isArray(w.ROADS) ? w.ROADS : [];
  }

  function draw(nowMs) {
    const wrap = typeof document !== 'undefined' ? document.getElementById('hudMinimap') : null;
    const canvas = typeof document !== 'undefined' ? document.getElementById('hudMinimapCanvas') : null;
    if (!wrap || !canvas) return false;

    const visible = shouldRender();
    if (wrap.hidden !== !visible) wrap.hidden = !visible;
    if (!visible) return false;

    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const prof = typeof getPerfProfile === 'function' ? getPerfProfile() : null;
    const isLowPerf = !!(document.body.classList.contains('perf-low') || document.body.classList.contains('perf-ultralow') || document.body.classList.contains('mobile-low-fx') || (prof && (prof.low || prof.lowEndMobile)));
    const isMobile = !!(document.body.classList.contains('mobile-perf') || (prof && prof.mobile));
    const minInterval = (prof && Number.isFinite(prof.minimapInterval)) ? prof.minimapInterval : (isLowPerf ? LOW_PERF_INTERVAL_MS : BASE_INTERVAL_MS);
    if (now - _lastRenderMs < minInterval) return false;
    _lastRenderMs = now;

    // Tamaño responsive sincronizado con CSS (dpr limitado en móvil para ahorrar fill-rate)
    const cssSize = Math.max(96, Math.round(canvas.clientWidth || wrap.clientWidth || 116));
    const dpr = isLowPerf ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
    const pxSize = Math.round(cssSize * dpr);
    if (canvas.width !== pxSize || canvas.height !== pxSize) {
      canvas.width = pxSize;
      canvas.height = pxSize;
    }

    const g = canvas.getContext('2d');
    if (!g) return false;

    const isDriving = typeof riding !== 'undefined' && !!riding;
    const speed = isDriving && typeof vel === 'number' ? Math.abs(vel) : 0;
    const targetSpan = computeTargetSpan({ isDriving, speed });
    _currentSpan += (targetSpan - _currentSpan) * 0.22;
    const span = _currentSpan;
    const half = span / 2;
    const anchor = resolveAnchorPoint() || { x: 0, z: 0, indoors: false };
    const cx = anchor.x;
    const cz = anchor.z;

    g.save();
    g.scale(dpr, dpr);

    // 1. Fondo océano y tierra
    g.fillStyle = '#0a2540';
    g.fillRect(0, 0, cssSize, cssSize);

    const mx = x => ((x - (cx - half)) / span) * cssSize;
    const mz = z => ((z - (cz - half)) / span) * cssSize;

    // 2. Distritos (WSD.DISTRICTS)
    if (typeof WSD !== 'undefined' && WSD.DISTRICTS) {
      for (const d of Object.values(WSD.DISTRICTS)) {
        const b = d.bounds;
        if (b.x1 < cx - half || b.x0 > cx + half || b.z1 < cz - half || b.z0 > cz + half) continue;
        g.fillStyle = DISTRICT_COLORS[d.id] || '#3d4c41';
        g.fillRect(mx(b.x0), mz(b.z0), mx(b.x1) - mx(b.x0), mz(b.z1) - mz(b.z0));
      }
      // Zonas verdes y playas protegidas
      if (Array.isArray(WSD.PROTECTED)) {
        for (const pr of WSD.PROTECTED) {
          if (pr.x1 < cx - half || pr.x0 > cx + half || pr.z1 < cz - half || pr.z0 > cz + half) continue;
          g.fillStyle = pr.cat === 'natural' ? 'rgba(34,197,94,0.34)' : 'rgba(101,163,13,0.42)';
          g.fillRect(mx(pr.x0), mz(pr.z0), mx(pr.x1) - mx(pr.x0), mz(pr.z1) - mz(pr.z0));
        }
      }
      // Red vial territorial completa (núcleo + carreteras regionales/dinámicas)
      const roads = getRoadList(WSD);
      if (roads.length) {
        g.fillStyle = '#1e293b';
        for (const rd of roads) {
          if (rd.x1 < cx - half || rd.x0 > cx + half || rd.z1 < cz - half || rd.z0 > cz + half) continue;
          const rw = Math.max(2, mx(rd.x1) - mx(rd.x0));
          const rh = Math.max(2, mz(rd.z1) - mz(rd.z0));
          g.fillRect(mx(rd.x0), mz(rd.z0), rw, rh);
        }
      }
      // Edificios (consulta espacial por celdas en vez de recorrer todo el mundo)
      if (WSD.entities) {
        const eCount = Object.keys(WSD.entities).length;
        if (_entityIndex.sourceRef !== WSD.entities || _entityIndex.count !== eCount) {
          rebuildEntityIndex(WSD.entities);
        }
        const padSpan = half + 10;
        queryCells(_entityIndex.cells, cx - padSpan, cz - padSpan, cx + padSpan, cz + padSpan, e => {
          if (e.x < cx - padSpan || e.x > cx + padSpan || e.z < cz - padSpan || e.z > cz + padSpan) return;
          const bw = Math.max(3, mx(e.bounds.x1) - mx(e.bounds.x0));
          const bd = Math.max(3, mz(e.bounds.z1) - mz(e.bounds.z0));
          g.fillStyle = e.category === 'institucional' ? '#60a5fa' :
                        e.category === 'industrial' ? '#f59e0b' :
                        e.category === 'residencial' ? '#34d399' : '#94a3b8';
          g.fillRect(mx(e.x) - bw / 2, mz(e.z) - bd / 2, bw, bd);
        });
      }
    } else if (typeof B !== 'undefined' && Array.isArray(B)) {
      // Fallback si WSD aún no pobló entidades
      g.fillStyle = '#94a3b8';
      for (const b of B) {
        if (!b || b.x < cx - half - 10 || b.x > cx + half + 10 || b.z < cz - half - 10 || b.z > cz + half + 10) continue;
        g.fillRect(mx(b.x) - 3, mz(b.z) - 3, 6, 6);
      }
    }

    // 3. Marcadores de lugares importantes (índice espacial)
    if (typeof B !== 'undefined' && Array.isArray(B)) {
      if (_landmarkIndex.sourceRef !== B || _landmarkIndex.count !== B.length) {
        rebuildLandmarkIndex(B);
      }
      queryCells(_landmarkIndex.cells, cx - half, cz - half, cx + half, cz + half, lm => {
        if (lm.x < cx - half || lm.x > cx + half || lm.z < cz - half || lm.z > cz + half) return;
        const px = mx(lm.x), py = mz(lm.z);
        g.fillStyle = lm.col;
        g.strokeStyle = '#0f172a';
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(px, py, 2.8, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });
    }

    // 3b. Puntos de misión tipo GTA (iniciales de contacto: C, R, CH, M, S, V o ? para secundarias)
    if (typeof MD !== 'undefined' && typeof MD.getMapBlips === 'function') {
      const blips = MD.getMapBlips();
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.008);
      for (let i = 0; i < blips.length; i++) {
        const b = blips[i];
        if (!b || !Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
        const bx = mx(b.x), by = mz(b.z);
        const inside = bx >= 7 && bx <= cssSize - 7 && by >= 7 && by <= cssSize - 7;
        // Mostrar en el borde del radar si es la misión principal seguida o la siguiente historia principal
        const clampToEdge = !inside && (b.tracked || (b.type === 'main' && i === 0));
        if (!inside && !clampToEdge) continue;
        const pt = clampToEdge ? clampEdgePoint(bx, by, cssSize, 10) : { x: bx, y: by };
        const rad = b.tracked || b.status === 'ready' ? 7.2 : (b.type === 'main' ? 6.4 : 5.6);
        g.save();
        if (b.tracked || b.status === 'ready') {
          g.strokeStyle = b.color || '#facc15';
          g.globalAlpha = 0.35 + pulse * 0.5;
          g.lineWidth = 2;
          g.beginPath();
          g.arc(pt.x, pt.y, rad + 2.4 + pulse * 1.4, 0, Math.PI * 2);
          g.stroke();
          g.globalAlpha = 1;
        }
        g.fillStyle = b.color || '#facc15';
        g.strokeStyle = '#090d16';
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = '#090d16';
        g.font = `900 ${b.letter.length > 1 ? 6.5 : 8}px system-ui`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(b.letter, pt.x, pt.y + 0.5);
        g.restore();
      }
    }

    // 4. Ruta GPS activa compartida desde NAV_HUD (evita recalcular ruta por separado)
    if (typeof NAV_HUD !== 'undefined' && (typeof NAV_HUD.getSharedGpsState === 'function' || typeof NAV_HUD.resolveGpsTarget === 'function')) {
      const target = typeof NAV_HUD.getSharedGpsState === 'function'
        ? NAV_HUD.getSharedGpsState({ noAutoClear: true, now })
        : NAV_HUD.resolveGpsTarget({ noAutoClear: true });
      if (target && Number.isFinite(target.x) && Number.isFinite(target.z)) {
        const style = typeof NAV_HUD.styleForKind === 'function'
          ? NAV_HUD.styleForKind(target.kind)
          : { color: '#38bdf8' };
        const routeCol = target.color || style.color || '#38bdf8';

        // Reutiliza waypoints ya calculados por NAV_HUD; solo cae a computeRoute si no vinieron adjuntos
        let waypoints = Array.isArray(target.waypoints) && target.waypoints.length >= 2 ? target.waypoints : null;
        if (!waypoints && typeof NAV_HUD.computeRoute === 'function') {
          const route = NAV_HUD.computeRoute(pl, target);
          if (route && Array.isArray(route.waypoints) && route.waypoints.length >= 2) waypoints = route.waypoints;
        }
        if (waypoints) {
          g.save();
          g.strokeStyle = routeCol;
          g.lineWidth = 2.6;
          g.lineCap = 'round';
          g.lineJoin = 'round';
          g.beginPath();
          for (let i = 0; i < waypoints.length; i++) {
            const wp = waypoints[i];
            const wx = mx(wp.x), wy = mz(wp.z);
            if (i === 0) g.moveTo(wx, wy);
            else g.lineTo(wx, wy);
          }
          g.stroke();
          g.restore();
        }

        // Pin de destino (o flecha en el borde si queda fuera del radio)
        const tx = mx(target.x), ty = mz(target.z);
        const edge = clampEdgePoint(tx, ty, cssSize, 9);
        g.save();
        g.fillStyle = routeCol;
        g.strokeStyle = '#0f172a';
        g.lineWidth = 1.6;
        if (edge.clamped) {
          g.translate(edge.x, edge.y);
          g.rotate(edge.angle);
          g.beginPath();
          g.moveTo(5, 0);
          g.lineTo(-4, -3.5);
          g.lineTo(-4, 3.5);
          g.closePath();
          g.fill();
          g.stroke();
        } else {
          g.beginPath();
          g.arc(edge.x, edge.y, 4.2, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        g.restore();
      }
    }

    // 5. Jugadores remotos (multijugador: soporta objeto diccionario de MP_LOCAL y array)
    if (typeof MP_LOCAL !== 'undefined' && typeof MP_LOCAL.getRemotes === 'function') {
      const remotes = normalizeRemotes(MP_LOCAL.getRemotes());
      for (const r of remotes) {
        if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.z)) continue;
        const rx = mx(r.x), ry = mz(r.z);
        if (rx < 2 || rx > cssSize - 2 || ry < 2 || ry > cssSize - 2) continue;
        g.fillStyle = (typeof NAV_HUD !== 'undefined' && NAV_HUD.playerColor) ? NAV_HUD.playerColor(r.id || r.name) : '#f472b6';
        g.strokeStyle = '#0f172a';
        g.lineWidth = 1.2;
        g.beginPath();
        g.arc(rx, ry, 3, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }

    // 6. Jugador en el centro con flecha direccional
    const heading = resolvePlayerHeading();
    const mid = cssSize / 2;
    g.save();
    g.translate(mid, mid);
    g.rotate(heading);
    g.fillStyle = '#38bdf8';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, -5.5);
    g.lineTo(4.2, 4.5);
    g.lineTo(0, 2.2);
    g.lineTo(-4.2, 4.5);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    // 7. Brújula Norte compacta
    g.fillStyle = 'rgba(15,23,42,0.78)';
    g.fillRect(mid - 7, 3, 14, 12);
    g.font = '900 9px system-ui';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#fbbf24';
    g.fillText('N', mid, 9.5);

    g.restore();

    // Actualizar etiqueta de zoom automático al conducir o estado interior
    const badge = document.getElementById('hudMinimapMode');
    if (badge) {
      badge.textContent = isDriving ? '🚗' : anchor.indoors ? '🏠' : '🗺️';
    }
    wrap.dataset.zoom = isDriving ? 'drive' : anchor.indoors ? 'interior' : 'walk';
    return true;
  }

  function expand() {
    if (typeof cur !== 'undefined' && cur) return false;
    if (typeof menu === 'function') {
      menu('map');
      return true;
    }
    return false;
  }

  function setEnabled(flag) {
    _enabled = !!flag;
    const wrap = typeof document !== 'undefined' ? document.getElementById('hudMinimap') : null;
    if (wrap && !_enabled) wrap.hidden = true;
    return _enabled;
  }

  function isEnabled() {
    return _enabled;
  }

  function init() {
    if (typeof document === 'undefined') return;
    const wrap = document.getElementById('hudMinimap');
    if (!wrap || (wrap.dataset && wrap.dataset.bound === '1')) return;
    if (wrap.dataset) wrap.dataset.bound = '1';
    wrap.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      expand();
    });
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
      init();
    }
  }

  return {
    WALK_SPAN,
    DRIVE_MIN_SPAN,
    DRIVE_MAX_SPAN,
    computeTargetSpan,
    worldToMini,
    clampEdgePoint,
    landmarkColorForId,
    resolvePlayerHeading,
    normalizeRemotes,
    getRoadList,
    queryNearbyEntities,
    setEnabled,
    isEnabled,
    expand,
    draw,
    init
  };
})();

if (typeof window !== 'undefined') {
  window.HUD_MINIMAP = HUD_MINIMAP;
}
