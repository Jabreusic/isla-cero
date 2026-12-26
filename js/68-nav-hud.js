// ISLA CERO — 68: NAV_HUD — Director Central de Objetivos, GPS Inteligente (WSD),
// Navegación Exterior/Interior, Marcadores Diferenciados e Indicadores Multijugador.

var NAV_HUD = (() => {
  const MP_PALETTE = ['#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#facc15'];

  // Código visual unificado de marcadores (HUD, Canvas 2D y Three.js 3D)
  const MARKER_STYLES = {
    main_mission:  { color: '#facc15', accent: '#ca8a04', icon: '🟡', label: 'Misión principal' },
    gps:           { color: '#38bdf8', accent: '#0284c7', icon: '📍', label: 'Destino GPS personal' },
    personal_gps:  { color: '#38bdf8', accent: '#0284c7', icon: '📍', label: 'Destino GPS personal' },
    task:          { color: '#34d399', accent: '#059669', icon: '🎯', label: 'Trabajo o encargo' },
    job:           { color: '#34d399', accent: '#059669', icon: '🟢', label: 'Trabajo o encargo' },
    side_mission:  { color: '#a855f7', accent: '#7e22ce', icon: '🟣', label: 'Misión secundaria' },
    dynamic_event: { color: '#fb923c', accent: '#ea580c', icon: '🟠', label: 'Acontecimiento dinámico' },
    danger:        { color: '#f43f5e', accent: '#be123c', icon: '🔴', label: 'Peligro o emergencia' },
    interaction:   { color: '#f8fafc', accent: '#94a3b8', icon: '⚪', label: 'Interacción disponible' }
  };

  const _arrivalNotified = { routeId: '', at: 0 };
  const SHARED_GPS_TTL_MS = 110;
  let _sharedGpsCache = {
    valid: false,
    at: 0,
    x: NaN,
    z: NaN,
    spaceKey: '',
    routeSig: '',
    target: null,
    computations: 0
  };
  let _routeState = {
    key: '',
    mode: 'pedestrian',
    waypoints: [],
    distance: 0,
    roadIds: [],
    ok: false,
    computedAt: 0,
    targetX: 0,
    targetZ: 0
  };

  function invalidateSharedGps() {
    _sharedGpsCache.valid = false;
    _sharedGpsCache.target = null;
  }

  function resetSession() {
    _arrivalNotified.routeId = '';
    _arrivalNotified.at = 0;
    invalidateSharedGps();
    _routeState = {
      key: '',
      mode: 'pedestrian',
      waypoints: [],
      distance: 0,
      roadIds: [],
      ok: false,
      computedAt: 0,
      targetX: 0,
      targetZ: 0
    };
  }

  function clampNum(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function hashColorIndex(key) {
    const str = String(key || 'p');
    let h = 0;
    for (let i = 0; i < str.length; i++) h = ((h * 31) + str.charCodeAt(i)) | 0;
    return Math.abs(h) % MP_PALETTE.length;
  }

  function playerColor(idOrName) {
    return MP_PALETTE[hashColorIndex(idOrName)];
  }

  function styleForKind(kind) {
    return MARKER_STYLES[kind] || MARKER_STYLES.gps;
  }

  function cardinalLabel(dx, dz) {
    // En Isla Cero: +x es Este, -z es Norte, +z es Sur
    const deg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function currentTravelMode() {
    if (typeof CARIB !== 'undefined' && typeof CARIB.isRidingTransit === 'function' && CARIB.isRidingTransit()) {
      return 'publicTransport';
    }
    if (typeof riding !== 'undefined' && riding) {
      return riding.t === 'bici' ? 'pedestrian' : 'vehicle';
    }
    return 'pedestrian';
  }

  function travelModeLabel(mode) {
    if (mode === 'vehicle') return 'En vehículo';
    if (mode === 'publicTransport') return 'Transporte público';
    return 'A pie';
  }

  // ---------- Resolución de coordenadas 3D/WSD de edificios, puertas y NPCs ----------
  function findBuildingById(placeId) {
    if (!placeId) return null;
    if (typeof WSD !== 'undefined' && WSD.entities) {
      const ent = WSD.entities[placeId] || Object.values(WSD.entities).find(e => e && (e.id === placeId || e.interiorId === placeId || (e.ref && e.ref.int && e.ref.int.id === placeId)));
      if (ent && ent.ref) return ent.ref;
    }
    if (typeof B !== 'undefined' && Array.isArray(B)) {
      return B.find(b => b && ((b.int && b.int.id === placeId) || b.wsdId === placeId)) || null;
    }
    return null;
  }

  function buildingEntranceCoords(building) {
    if (!building) return null;
    // Convención 3D unificada (igual que 59-pilot-3d-source.js): north = +d/2, south = -d/2
    const side = (building.int && building.int.entrySide) || 'north';
    const hw = (building.w || 6) / 2;
    const hd = (building.d || 6) / 2;
    const gap = 1.1;
    if (side === 'north') return { x: building.x, z: building.z + hd + gap };
    if (side === 'south') return { x: building.x, z: building.z - hd - gap };
    if (side === 'east')  return { x: building.x + hw + gap, z: building.z };
    if (side === 'west')  return { x: building.x - hw - gap, z: building.z };
    return { x: building.x, z: building.z + hd + gap };
  }

  function resolve3DEntrance(placeId) {
    if (!placeId) return null;
    // 1. Topología WSD (entradas físicas reales del mundo 3D)
    if (typeof WSD !== 'undefined' && WSD.topology && WSD.topology.entrances) {
      const ent = Object.values(WSD.topology.entrances).find(e => e && (e.interiorId === placeId || e.buildingId === placeId));
      if (ent && Number.isFinite(ent.x) && Number.isFinite(ent.z)) {
        return { id: placeId, n: ent.label || ent.name || placeId, x: ent.x, z: ent.z };
      }
    }
    // 2. Puente 3D directo (ISLA_PILOT_SOURCE.explorationPlaces)
    if (typeof window !== 'undefined' && window.ISLA_PILOT_SOURCE && typeof window.ISLA_PILOT_SOURCE.explorationPlaces === 'function') {
      try {
        const places = window.ISLA_PILOT_SOURCE.explorationPlaces();
        const found = Array.isArray(places) ? places.find(p => p && p.id === placeId) : null;
        if (found && Number.isFinite(found.x) && Number.isFinite(found.z)) {
          return { id: placeId, n: found.label || placeId, x: found.x, z: found.z };
        }
      } catch (_) {}
    }
    // 3. Puerta exterior 3D del edificio
    const b = findBuildingById(placeId);
    if (b && Number.isFinite(b.x) && Number.isFinite(b.z)) {
      const door = buildingEntranceCoords(b);
      if (door && Number.isFinite(door.x) && Number.isFinite(door.z)) {
        return { id: placeId, n: b.n || placeId, x: door.x, z: door.z };
      }
      return { id: placeId, n: b.n || placeId, x: b.x, z: b.z };
    }
    return null;
  }

  function resolvePlaceCoords(placeId) {
    if (!placeId) return null;
    const door3d = resolve3DEntrance(placeId);
    if (door3d && Number.isFinite(door3d.x) && Number.isFinite(door3d.z)) {
      if (typeof phoneMapPlace === 'function') {
        const meta = phoneMapPlace(placeId);
        if (meta && meta.n) door3d.n = meta.n;
      }
      return door3d;
    }
    if (typeof phoneMapPlace === 'function') {
      const place = phoneMapPlace(placeId);
      if (place && Number.isFinite(place.x) && Number.isFinite(place.z)) {
        return { id: place.id || placeId, n: place.n || placeId, x: place.x, z: place.z };
      }
    }
    return null;
  }

  function buildingIdAtPoint(x, z, pad = 0.5) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || typeof B === 'undefined' || !Array.isArray(B)) return null;
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (!b || !b.int || !b.int.id) continue;
      const hw = (b.w || 6) / 2 + pad;
      const hd = (b.d || 6) / 2 + pad;
      if (Math.abs(x - b.x) <= hw && Math.abs(z - b.z) <= hd) return b.int.id;
    }
    return null;
  }

  function resolveLiveNpcCoords(npcName) {
    if (!npcName) return null;
    const pools = [];
    if (typeof NP !== 'undefined' && Array.isArray(NP)) pools.push(NP);
    if (typeof AM !== 'undefined' && Array.isArray(AM)) pools.push(AM);
    for (const pool of pools) {
      const npc = pool.find(n => n && n.n === npcName);
      if (!npc) continue;
      let nx = Number.isFinite(npc.px) ? npc.px : npc.x;
      let nz = Number.isFinite(npc.pz) ? npc.pz : npc.z;
      if (typeof pp === 'function') {
        try {
          const p = pp(npc);
          if (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) { nx = p[0]; nz = p[1]; }
        } catch (_) {}
      }
      if (!Number.isFinite(nx) || !Number.isFinite(nz)) continue;
      const rawInB = npc.inB && typeof npc.inB === 'object' ? (npc.inB.int && npc.inB.int.id) : npc.inB;
      const inferredInB = rawInB || buildingIdAtPoint(nx, nz, 0.45);
      return {
        x: nx,
        z: nz,
        entity: npc.n,
        interiorId: inferredInB || null,
        floorId: npc.floorId || null
      };
    }
    return null;
  }

  // ---------- Distinción Exterior / Interior / Plantas ----------
  function resolveSpatialGuidance(target, player, opts = {}) {
    const curFloor = opts.upFloor !== undefined ? opts.upFloor : (typeof upFloor !== 'undefined' ? upFloor : null);
    const curInBld = opts.inBld !== undefined ? opts.inBld : (typeof inBld !== 'undefined' ? inBld : null);

    const playerSpace = curFloor ? 'upper_floor' : (curInBld ? 'interior' : 'exterior');
    const playerFloorId = curFloor ? curFloor.id : null;
    const playerBldId = curInBld && curInBld.int ? curInBld.int.id : (curFloor && curFloor.parentId ? curFloor.parentId : null);

    const targetFloorId = target.floorId || null;
    let targetBldId = target.interiorId || null;
    if (!targetBldId && !targetFloorId && Number.isFinite(target.x) && Number.isFinite(target.z)) {
      const insideId = buildingIdAtPoint(target.x, target.z, 0.45);
      if (insideId) targetBldId = insideId;
    }
    const targetSpace = targetFloorId ? 'upper_floor' : (targetBldId ? 'interior' : 'exterior');

    const out = {
      navX: target.x,
      navZ: target.z,
      playerSpace,
      targetSpace,
      floorRelation: 'same', // 'same' | 'up' | 'down' | 'enter' | 'exit'
      spaceHint: ''
    };

    // Si el jugador ya está dentro del edificio donde está el objetivo (por ID o por coordenadas), guiar directo al objetivo sin pedir salir
    if (playerSpace === 'interior' && curInBld && targetSpace !== 'upper_floor') {
      const sameById = !!(playerBldId && (targetBldId === playerBldId || target.placeId === playerBldId));
      const sameByBox = Number.isFinite(target.x) && Number.isFinite(target.z) &&
        Math.abs(target.x - curInBld.x) <= ((curInBld.w || 6) / 2 + 2.2) &&
        Math.abs(target.z - curInBld.z) <= ((curInBld.d || 6) / 2 + 2.2);
      if (sameById || sameByBox) {
        out.targetSpace = 'interior';
        out.floorRelation = 'same';
        out.spaceHint = '';
        // Si el punto venía de la puerta exterior (acera), acercarlo al NPC o mostrador real dentro del local
        const liveIn = target.entity ? resolveLiveNpcCoords(target.entity) : null;
        if (liveIn && Number.isFinite(liveIn.x) && Number.isFinite(liveIn.z) &&
            Math.abs(liveIn.x - curInBld.x) <= (curInBld.w || 6) / 2 + 0.5 &&
            Math.abs(liveIn.z - curInBld.z) <= (curInBld.d || 6) / 2 + 0.5) {
          out.navX = liveIn.x;
          out.navZ = liveIn.z;
        } else if (curInBld.int && Array.isArray(curInBld.int.st)) {
          const st = (target.entity && curInBld.int.st.find(s => s && s.seller === target.entity))
            || curInBld.int.st.find(s => s && (s.k === 'counter' || s.k === 'desk' || s.k === 'grille'));
          if (st && Number.isFinite(st.x) && Number.isFinite(st.z)) {
            out.navX = st.x;
            out.navZ = st.z;
          }
        }
        return out;
      }
    }

    // Caso 1: Jugador en planta superior y objetivo en otra planta o exterior -> guiar a escaleras/salida
    if (playerSpace === 'upper_floor' && (targetSpace !== 'upper_floor' || targetFloorId !== playerFloorId)) {
      out.floorRelation = 'down';
      out.spaceHint = '↓ Baja a planta baja';
      if (curFloor && curFloor.exit && Number.isFinite(curFloor.exit.x) && Number.isFinite(curFloor.exit.z)) {
        out.navX = curFloor.exit.x;
        out.navZ = curFloor.exit.z;
      }
      return out;
    }

    // Caso 2: Jugador en interior planta baja y objetivo en planta superior del mismo edificio
    if (playerSpace === 'interior' && targetSpace === 'upper_floor' && (!targetBldId || targetBldId === playerBldId)) {
      out.floorRelation = 'up';
      out.spaceHint = '↑ Sube a la planta superior';
      return out;
    }

    // Caso 3: Jugador en interior y objetivo está en exterior o en otro edificio -> guiar a la puerta de salida
    if (playerSpace === 'interior' && (targetSpace === 'exterior' || (targetBldId && targetBldId !== playerBldId))) {
      out.floorRelation = 'exit';
      out.spaceHint = '🚪 Sal al exterior';
      if (curInBld) {
        const door = buildingEntranceCoords(curInBld);
        if (door) {
          out.navX = door.x;
          out.navZ = door.z;
        }
      }
      return out;
    }

    // Caso 4: Jugador en exterior y objetivo está dentro de un edificio / planta superior -> guiar a la entrada
    if (playerSpace === 'exterior' && (targetSpace === 'interior' || targetSpace === 'upper_floor')) {
      const b = findBuildingById(targetBldId || target.placeId);
      out.floorRelation = targetSpace === 'upper_floor' ? 'up' : 'enter';
      out.spaceHint = targetSpace === 'upper_floor'
        ? `↑ Entra a ${b ? b.n : 'edificio'} (planta superior)`
        : `🚪 Entra a ${b ? b.n : 'edificio'}`;
      if (b) {
        const door = buildingEntranceCoords(b);
        if (door) {
          out.navX = door.x;
          out.navZ = door.z;
        }
      }
      return out;
    }

    return out;
  }

  // ---------- Enrutamiento Inteligente con WSD ----------
  function pathLength(points) {
    if (!Array.isArray(points) || points.length < 2) return 0;
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      total += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
    }
    return total;
  }

  function pointToSegmentDist(px, pz, ax, az, bx, bz) {
    const dx = bx - ax;
    const dz = bz - az;
    const len2 = dx * dx + dz * dz;
    if (len2 < 1e-6) return Math.hypot(px - ax, pz - az);
    const t = clampNum(((px - ax) * dx + (pz - az) * dz) / len2, 0, 1);
    return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
  }

  function minDistToPath(px, pz, points) {
    if (!Array.isArray(points) || points.length < 2) return Infinity;
    let best = Infinity;
    for (let i = 1; i < points.length; i++) {
      const d = pointToSegmentDist(px, pz, points[i - 1].x, points[i - 1].z, points[i].x, points[i].z);
      if (d < best) best = d;
    }
    return best;
  }

  function computeTurnInstruction(player, waypoints) {
    if (!player || !Array.isArray(waypoints) || waypoints.length < 2) {
      return { text: 'Sigue hacia el destino', nextDist: 0 };
    }
    // Buscar el segmento más cercano hacia adelante
    let nextIdx = 1;
    let bestD = Infinity;
    for (let i = 0; i < waypoints.length - 1; i++) {
      const d = pointToSegmentDist(player.x, player.z, waypoints[i].x, waypoints[i].z, waypoints[i + 1].x, waypoints[i + 1].z);
      if (d < bestD) {
        bestD = d;
        nextIdx = i + 1;
      }
    }
    const wp = waypoints[nextIdx];
    const distToWp = Math.round(Math.hypot(wp.x - player.x, wp.z - player.z));
    if (nextIdx >= waypoints.length - 1) {
      return { text: distToWp <= 12 ? 'Llegando al destino' : 'Sigue recto al destino', nextDist: distToWp };
    }
    const nextWp = waypoints[nextIdx + 1];
    const v1x = wp.x - player.x;
    const v1z = wp.z - player.z;
    const v2x = nextWp.x - wp.x;
    const v2z = nextWp.z - wp.z;
    const cross = v1x * v2z - v1z * v2x;
    const dot = v1x * v2x + v1z * v2z;
    const angle = Math.atan2(cross, dot) * 180 / Math.PI;
    if (Math.abs(angle) < 28) return { text: 'Sigue recto', nextDist: distToWp };
    if (angle >= 28 && angle <= 145) return { text: 'Gira a la derecha', nextDist: distToWp };
    if (angle <= -28 && angle >= -145) return { text: 'Gira a la izquierda', nextDist: distToWp };
    return { text: 'Da la vuelta en la intersección', nextDist: distToWp };
  }

  function computeRoute(from, to, modeOverride, opts = {}) {
    if (!from || !to || !Number.isFinite(from.x) || !Number.isFinite(from.z) || !Number.isFinite(to.x) || !Number.isFinite(to.z)) {
      return { ok: false, mode: 'pedestrian', waypoints: [], distance: 0, roadIds: [], turn: null };
    }
    const mode = modeOverride || currentTravelMode();
    const directDist = Math.hypot(to.x - from.x, to.z - from.z);

    // En interiores o distancias muy cortas (< 8m), ir directo
    const curFloor = opts.upFloor !== undefined ? opts.upFloor : (typeof upFloor !== 'undefined' ? upFloor : null);
    const curInBld = opts.inBld !== undefined ? opts.inBld : (typeof inBld !== 'undefined' ? inBld : null);
    if (curFloor || curInBld || directDist < 8 || typeof WSD === 'undefined' || typeof WSD.findRoute !== 'function') {
      const wps = [{ x: from.x, z: from.z }, { x: to.x, z: to.z }];
      return {
        ok: false,
        mode,
        waypoints: wps,
        distance: Math.round(directDist),
        roadIds: [],
        turn: { text: directDist <= 10 ? 'Llegando al destino' : 'Sigue hacia el destino', nextDist: Math.round(directDist) }
      };
    }

    const now = Date.now();
    const targetMoved = Math.hypot(to.x - _routeState.targetX, to.z - _routeState.targetZ) > 3.5;
    const modeChanged = _routeState.mode !== mode;
    const deviated = _routeState.waypoints.length >= 2 ? minDistToPath(from.x, from.z, _routeState.waypoints) > 6.5 : true;
    const stale = (now - _routeState.computedAt) > 2500;
    const roadClosed = _routeState.roadIds.some(rid => typeof WSD.isRoadClosed === 'function' && WSD.isRoadClosed(rid));

    if (opts.forceRecalc || !_routeState.ok || targetMoved || modeChanged || deviated || stale || roadClosed) {
      let res = WSD.findRoute({ x: from.x, z: from.z }, { x: to.x, z: to.z }, mode);
      // Si el modo vehicular no tiene ruta conectada, intentar peatonal
      if ((!res || !res.ok) && mode !== 'pedestrian') {
        res = WSD.findRoute({ x: from.x, z: from.z }, { x: to.x, z: to.z }, 'pedestrian');
      }
      if (res && res.ok && Array.isArray(res.path) && res.path.length > 0) {
        const wps = [{ x: from.x, z: from.z }, ...res.path.map(n => ({ x: n.x, z: n.z })), { x: to.x, z: to.z }];
        _routeState = {
          key: `${mode}:${Math.round(to.x)}:${Math.round(to.z)}`,
          mode: res.mode || mode,
          waypoints: wps,
          distance: Math.round(pathLength(wps)),
          roadIds: Array.isArray(res.roadIds) ? res.roadIds : [],
          ok: true,
          computedAt: now,
          targetX: to.x,
          targetZ: to.z
        };
      } else {
        const wps = [{ x: from.x, z: from.z }, { x: to.x, z: to.z }];
        _routeState = {
          key: `direct:${Math.round(to.x)}:${Math.round(to.z)}`,
          mode,
          waypoints: wps,
          distance: Math.round(directDist),
          roadIds: [],
          ok: false,
          computedAt: now,
          targetX: to.x,
          targetZ: to.z
        };
      }
    }

    const turn = computeTurnInstruction(from, _routeState.waypoints);
    return {
      ok: _routeState.ok,
      mode: _routeState.mode,
      waypoints: _routeState.waypoints,
      distance: _routeState.distance,
      roadIds: _routeState.roadIds,
      turn
    };
  }

  // ---------- API Pública de Rutas GPS (Personal vs Misión/Actividad) ----------
  function normalizeTargetSpec(spec) {
    if (!spec) return null;
    if (typeof spec === 'string') {
      const place = resolvePlaceCoords(spec);
      if (!place) return null;
      return { id: place.id, placeId: place.id, x: place.x, z: place.z, label: place.n };
    }
    const pid = spec.placeId || spec.id || null;
    let x = Number.isFinite(spec.x) ? spec.x : null;
    let z = Number.isFinite(spec.z) ? spec.z : null;
    let label = spec.label || spec.n || spec.title || '';
    if ((!Number.isFinite(x) || !Number.isFinite(z)) && pid) {
      const place = resolvePlaceCoords(pid);
      if (place) {
        x = place.x;
        z = place.z;
        if (!label) label = place.n;
      }
    }
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    return {
      id: pid || `custom_${Math.round(x)}_${Math.round(z)}`,
      placeId: pid,
      x,
      z,
      label: label || 'Destino GPS',
      kind: spec.kind || null,
      source: spec.source || null,
      interiorId: spec.interiorId || null,
      floorId: spec.floorId || null,
      entity: spec.entity || null,
      radius: Number.isFinite(spec.radius) ? spec.radius : 5.5
    };
  }

  function setPersonalRoute(spec, opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    if (!state) return false;
    if (!state.phone) state.phone = {};
    const norm = normalizeTargetSpec(spec);
    if (!norm) return false;
    state.phone.personalRoute = {
      id: norm.id,
      placeId: norm.placeId,
      x: norm.x,
      z: norm.z,
      label: norm.label,
      interiorId: norm.interiorId,
      floorId: norm.floorId
    };
    state.phone.route = norm.placeId || norm.id;
    state.phone.routeSource = 'personal';
    _routeState.computedAt = 0;
    invalidateSharedGps();
    if (!opts.silent && typeof save === 'function') save();
    return true;
  }

  // API unificada que cubre tanto NAV_HUD.setGpsTarget(...) como NAV_HUD.setGpsRoute(...)
  function setGpsTarget(spec, opts = {}) {
    invalidateSharedGps();
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    if (!state) return false;
    if (!state.phone) state.phone = {};
    const norm = normalizeTargetSpec(spec);
    if (!norm) return false;

    const src = opts.source || norm.source || (norm.kind && norm.kind !== 'gps' && norm.kind !== 'personal_gps' ? 'mission' : 'activity');
    if (src === 'personal') {
      return setPersonalRoute(norm, opts);
    }

    state.phone.missionRoute = {
      id: norm.id,
      placeId: norm.placeId,
      x: norm.x,
      z: norm.z,
      label: norm.label,
      kind: norm.kind || 'dynamic_event',
      interiorId: norm.interiorId,
      floorId: norm.floorId,
      entity: norm.entity,
      radius: norm.radius
    };
    _routeState.computedAt = 0;
    invalidateSharedGps();
    if (!opts.silent && typeof save === 'function') save();
    return true;
  }

  function setGpsRoute(spec, opts = {}) {
    // Llamado desde acciones del jugador (ej. "Marcar ruta a la Comisaría") -> ruta personal
    return setPersonalRoute(spec, opts);
  }

  function clearMissionRoute(opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    if (!state || !state.phone) return false;
    let cleared = false;
    if (state.phone.missionRoute) {
      delete state.phone.missionRoute;
      cleared = true;
    }
    if (state.phone.routeSource === 'mission' && !state.phone.personalRoute) {
      delete state.phone.route;
      delete state.phone.routeSource;
      cleared = true;
    }
    if (cleared) _routeState.computedAt = 0;
    return cleared;
  }

  function clearGpsRoute(opts = {}) {
    invalidateSharedGps();
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    if (!state || !state.phone) return false;
    let cleared = false;
    if (state.phone.personalRoute) {
      delete state.phone.personalRoute;
      cleared = true;
    }
    if (state.phone.route && state.phone.routeSource !== 'mission') {
      delete state.phone.route;
      delete state.phone.routeSource;
      cleared = true;
    } else if (state.phone.route && !state.phone.missionRoute) {
      delete state.phone.route;
      delete state.phone.routeSource;
      cleared = true;
    }
    if (cleared) {
      _routeState.computedAt = 0;
      if (!opts.silent && typeof toast === 'function') toast('🧭 Ruta GPS cancelada.');
      if (!opts.silent && typeof save === 'function') save();
    }
    return cleared;
  }

  // ---------- FASE 3: Director Central de Objetivos ----------
  function collectObjectives(opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    const player = opts.pl || (typeof pl !== 'undefined' ? pl : null);
    if (!state) return [];
    const list = [];

    // 1. Destinos de Cero (actividad inicial en curso)
    if (state.initialLife && state.initialLife.openingEvent && state.initialLife.openingEvent.status === 'in_progress') {
      const ev = state.initialLife.openingEvent;
      const act = ev.activity;
      if (act && Number.isFinite(act.x) && Number.isFinite(act.z)) {
        const st = styleForKind('dynamic_event');
        list.push({
          id: `init_${ev.id}`,
          source: 'initial_life',
          kind: 'dynamic_event',
          priority: 95,
          title: ev.title || 'Acontecimiento inicial',
          description: act.label || ev.title || 'Completa la actividad inicial',
          nextAction: act.label || 'Acudir al punto marcado',
          x: act.x,
          z: act.z,
          entity: ev.title,
          interiorId: null,
          floorId: null,
          progress: act.dwellSec ? Math.min(1, act.dwellSec / (act.requiredDwellSec || 1.1)) : 0,
          total: 1,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: ev.icon || st.icon,
          canClear: false
        });
      }
    }

    // 2. Historia Principal y Misiones Secundarias (MD)
    if (typeof MD !== 'undefined' && typeof MISSIONS !== 'undefined' && state.camp && state.camp.active) {
      const camp = state.camp;
      const orderedIds = [];
      if (camp.tracked && camp.active[camp.tracked] && MISSIONS[camp.tracked]) {
        orderedIds.push(camp.tracked);
      }
      if (!camp.trackPaused) {
        Object.keys(camp.active).forEach(id => {
          if (MISSIONS[id] && !orderedIds.includes(id)) orderedIds.push(id);
        });
      }
      for (const id of orderedIds) {
        const m = MISSIONS[id];
        const mState = camp.active[id];
        const next = typeof MD.getNextTarget === 'function' ? MD.getNextTarget(id) : null;
        if (!next) continue;
        let tx = next.x;
        let tz = next.z;
        let interiorId = next.interiorId || null;
        let floorId = next.floorId || null;
        // Seguir NPC en movimiento si existe en NP
        if (next.npc) {
          const liveNpc = resolveLiveNpcCoords(next.npc);
          if (liveNpc) {
            tx = liveNpc.x;
            tz = liveNpc.z;
            interiorId = liveNpc.interiorId;
            floorId = liveNpc.floorId;
          }
        }
        if ((!Number.isFinite(tx) || !Number.isFinite(tz)) && next.placeId) {
          const place = resolvePlaceCoords(next.placeId);
          if (place) { tx = place.x; tz = place.z; }
        }
        if (!Number.isFinite(tx) || !Number.isFinite(tz)) continue;

        const kind = m.type === 'main' ? 'main_mission' : 'side_mission';
        const st = styleForKind(kind);
        const isTracked = camp.tracked === id;
        const need = m.minClues || 1;
        const got = Math.min(need, (mState.clues || []).length);
        const blipMeta = typeof MD.getBlipMeta === 'function' ? MD.getBlipMeta(m) : { letter: kind === 'main_mission' ? 'M' : '?' };
        list.push({
          id: `mission_${id}`,
          missionId: id,
          source: 'missions',
          kind,
          blipLetter: blipMeta.letter,
          priority: (isTracked ? 90 : 70) + (kind === 'main_mission' ? 5 : 0),
          title: m.title,
          description: next.description || MD.objective(id),
          nextAction: next.nextAction || MD.objective(id),
          x: tx,
          z: tz,
          placeId: next.placeId || null,
          entity: next.npc || m.giver,
          interiorId,
          floorId,
          progress: got,
          total: need,
          ready: typeof MD.ready === 'function' ? MD.ready(id) : (got >= need),
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false,
          dynamic: !!next.dynamic
        });
      }

      // Contratos emergentes activos (WORLD_NEXUS)
      const emergent = Array.isArray(camp.emergent) ? camp.emergent.filter(e => e && e.status === 'active') : [];
      for (const em of emergent) {
        let tx = em.x, tz = em.z;
        if ((!Number.isFinite(tx) || !Number.isFinite(tz)) && em.placeId) {
          const place = resolvePlaceCoords(em.placeId);
          if (place) { tx = place.x; tz = place.z; }
        }
        if (!Number.isFinite(tx) || !Number.isFinite(tz)) continue;
        const st = styleForKind('job');
        list.push({
          id: `emergent_${em.id}`,
          contractId: em.id,
          source: 'emergent',
          kind: 'job',
          priority: 78,
          title: em.title,
          description: em.desc || em.title,
          nextAction: `Acudir a ${MD.districtLabel(em.district)} (+$${em.pay})`,
          x: tx,
          z: tz,
          placeId: em.placeId || null,
          entity: em.title,
          interiorId: null,
          floorId: null,
          progress: 0,
          total: 1,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false
        });
      }
    }

    // 3. Trabajos y Encargos activos (S.task)
    const tp = opts.taskPos !== undefined
      ? opts.taskPos
      : (typeof taskPos === 'function' ? taskPos() : null);
    if (Array.isArray(tp) && Number.isFinite(tp[0]) && Number.isFinite(tp[1])) {
      const tk = state.task || {};
      const st = styleForKind('task');
      list.push({
        id: 'active_task',
        source: 'task',
        kind: 'task',
        priority: 82,
        title: tk.t || 'Encargo activo',
        description: tk.d || tk.destN || tk.to || 'Completa el encargo',
        nextAction: tk.destN || tk.to || tk.t || 'Objetivo',
        label: tk.destN || tk.to || tk.t || 'Objetivo',
        x: tp[0],
        z: tp[1],
        entity: tk.to || tk.destN || null,
        interiorId: tk.interiorId || null,
        floorId: tk.floorId || null,
        progress: 0,
        total: 1,
        available: true,
        color: st.color,
        accent: st.accent,
        icon: st.icon,
        canClear: false
      });
    }

    // 4. Cruces de Cero (CERO_ENCOUNTER_DIRECTOR)
    if (typeof CERO_ENCOUNTER_DIRECTOR !== 'undefined' && state.cruces && state.cruces.records) {
      const records = state.cruces.records;
      for (const [cid, rec] of Object.entries(records)) {
        if (!rec || rec.state !== 'en_desarrollo' || !rec.activeObjective) continue;
        const ao = rec.activeObjective;
        let tx = Number.isFinite(ao.x) ? ao.x : (Number.isFinite(ao.targetX) ? ao.targetX : null);
        let tz = Number.isFinite(ao.z) ? ao.z : (Number.isFinite(ao.targetZ) ? ao.targetZ : null);
        if ((!Number.isFinite(tx) || !Number.isFinite(tz)) && ao.npcName) {
          const live = resolveLiveNpcCoords(ao.npcName);
          if (live) { tx = live.x; tz = live.z; }
        }
        if (!Number.isFinite(tx) || !Number.isFinite(tz)) continue;
        const st = styleForKind('dynamic_event');
        list.push({
          id: `cruce_${cid}`,
          source: 'cruces',
          kind: 'dynamic_event',
          priority: 74,
          title: ao.title || rec.name || 'Cruce de Cero',
          description: ao.summary || ao.description || 'Encuentro activo en la isla',
          nextAction: ao.nextAction || ao.summary || 'Seguir encuentro',
          x: tx,
          z: tz,
          entity: ao.npcName || rec.name || null,
          interiorId: null,
          floorId: null,
          progress: ao.progress || 0,
          total: ao.total || 1,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false
        });
      }
    }

    // 5. Historias Emergentes (NARRATIVE_DIRECTOR: soporta .arcs y legado .active)
    const narrativeList = state.narrative && (Array.isArray(state.narrative.arcs) ? state.narrative.arcs : (Array.isArray(state.narrative.active) ? state.narrative.active : null));
    if (typeof NARRATIVE_DIRECTOR !== 'undefined' && narrativeList) {
      for (const story of narrativeList) {
        if (!story || story.scope === 'world' || (story.status && story.status !== 'active')) continue;
        const npcName = story.leadNpc || story.npc || (Array.isArray(story.cast) ? story.cast[0] : null);
        const live = npcName ? resolveLiveNpcCoords(npcName) : null;
        if (!live) continue;
        const st = styleForKind('side_mission');
        list.push({
          id: `narrative_${story.id}`,
          source: 'narrative',
          kind: 'side_mission',
          priority: 62,
          title: story.title || 'Historia emergente',
          description: story.summary || 'Sigue el desarrollo de la historia',
          nextAction: npcName ? `Hablar con ${npcName}` : 'Continuar historia',
          x: live.x,
          z: live.z,
          entity: npcName,
          interiorId: live.interiorId,
          floorId: live.floorId,
          progress: story.stage || 0,
          total: story.totalStages || 3,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false
        });
      }
    }

    // 6. Ruta explícita de misión/actividad en S.phone.missionRoute (si no está ya en la lista)
    if (state.phone && state.phone.missionRoute && Number.isFinite(state.phone.missionRoute.x) && Number.isFinite(state.phone.missionRoute.z)) {
      const mr = state.phone.missionRoute;
      const already = list.some(o => o.missionId && mr.missionId && o.missionId === mr.missionId);
      if (!already) {
        const st = styleForKind(mr.kind || 'dynamic_event');
        list.push({
          id: `mr_${mr.id || 'active'}`,
          source: 'mission_route',
          kind: mr.kind || 'dynamic_event',
          priority: 85,
          title: mr.label || 'Objetivo activo',
          description: mr.label || 'Acude al destino marcado',
          nextAction: mr.label || 'Llegar al punto',
          x: mr.x,
          z: mr.z,
          placeId: mr.placeId || null,
          entity: mr.entity || mr.npc || null,
          interiorId: mr.interiorId || null,
          floorId: mr.floorId || null,
          progress: 0,
          total: 1,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false
        });
      }
    }

    // 7. Emergencia de salud crítica (si no hay objetivo más urgente)
    if (Number.isFinite(state.hp) && state.hp <= 20) {
      const clinic = resolvePlaceCoords('clinica_lomas') || resolvePlaceCoords('farmacia_playa');
      if (clinic) {
        const st = styleForKind('danger');
        list.push({
          id: 'need_health_critical',
          source: 'needs',
          kind: 'danger',
          priority: 60,
          title: 'Salud crítica',
          description: 'Busca atención médica de inmediato',
          nextAction: `Ir a ${clinic.n}`,
          x: clinic.x,
          z: clinic.z,
          placeId: clinic.id,
          entity: clinic.n,
          interiorId: null,
          floorId: null,
          progress: 0,
          total: 1,
          available: true,
          color: st.color,
          accent: st.accent,
          icon: st.icon,
          canClear: false
        });
      }
    }

    // Ordenar por prioridad descendente, luego por distancia ascendente
    list.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      if (player) {
        const da = Math.hypot(a.x - player.x, a.z - player.z);
        const db = Math.hypot(b.x - player.x, b.z - player.z);
        return da - db;
      }
      return 0;
    });

    return list;
  }

  function getPrimaryObjective(opts = {}) {
    const all = collectObjectives(opts);
    return all.length ? all[0] : null;
  }

  // ---------- Resolución del Destino GPS Activo ----------
  function enrichWithNavigation(rawTarget, player, opts = {}) {
    if (!rawTarget) return null;
    const guidance = resolveSpatialGuidance(rawTarget, player, opts);
    const navX = Number.isFinite(guidance.navX) ? guidance.navX : rawTarget.x;
    const navZ = Number.isFinite(guidance.navZ) ? guidance.navZ : rawTarget.z;
    const straightDist = player ? Math.round(Math.hypot(navX - player.x, navZ - player.z)) : (rawTarget.dist || 0);
    const route = (player && !opts.skipRouting)
      ? computeRoute({ x: player.x, z: player.z }, { x: navX, z: navZ }, opts.mode, opts)
      : null;

    return Object.assign({}, rawTarget, {
      x: rawTarget.x,
      z: rawTarget.z,
      navX,
      navZ,
      dist: route && route.ok ? route.distance : straightDist,
      straightDist,
      routeDist: route && route.ok ? route.distance : straightDist,
      routeOk: !!(route && route.ok),
      waypoints: route ? route.waypoints : [],
      turnHint: guidance.spaceHint || (route && route.turn ? route.turn.text : ''),
      nextTurnDist: route && route.turn ? route.turn.nextDist : 0,
      travelMode: route ? route.mode : currentTravelMode(),
      floorRelation: guidance.floorRelation,
      playerSpace: guidance.playerSpace,
      targetSpace: guidance.targetSpace
    });
  }

  function resolveGpsTarget(opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    const player = opts.pl || (typeof pl !== 'undefined' ? pl : null);
    if (!state) return null;

    // 1. Ruta GPS personal marcada explícitamente en CERO-TEL (prioridad sobre misiones, separada de ellas)
    if (state.phone) {
      const pr = state.phone.personalRoute;
      const legacyId = (!pr && state.phone.route && state.phone.routeSource !== 'mission') ? state.phone.route : null;
      if (pr || legacyId) {
        let place = null;
        if (pr && !String(pr.placeId).startsWith('vehicle_') && Number.isFinite(pr.x) && Number.isFinite(pr.z)) {
          place = { id: pr.id, n: pr.label || 'Destino GPS', x: pr.x, z: pr.z, interiorId: pr.interiorId, floorId: pr.floorId };
        } else {
          const lookupId = (pr && (pr.placeId || pr.id)) || legacyId;
          place = resolvePlaceCoords(lookupId);
        }

        if (!place || !Number.isFinite(place.x) || !Number.isFinite(place.z)) {
          // Limpiar destinos inexistentes sin afectar misiones activas
          delete state.phone.personalRoute;
          if (state.phone.routeSource !== 'mission') {
            delete state.phone.route;
            delete state.phone.routeSource;
          }
        } else {
          const dist = player ? Math.hypot(place.x - player.x, place.z - player.z) : 999;
          if (dist <= 5.5 && !opts.noAutoClear) {
            const rId = place.id || legacyId;
            delete state.phone.personalRoute;
            if (state.phone.routeSource !== 'mission') {
              delete state.phone.route;
              delete state.phone.routeSource;
            }
            const now = Date.now();
            if (_arrivalNotified.routeId !== rId || now - _arrivalNotified.at > 4000) {
              _arrivalNotified.routeId = rId;
              _arrivalNotified.at = now;
              if (typeof toast === 'function') toast(`📍 Llegaste a ${place.n}`);
            }
          } else {
            const st = styleForKind('gps');
            return enrichWithNavigation({
              id: place.id,
              x: place.x,
              z: place.z,
              label: place.n || 'Destino GPS',
              title: place.n || 'Destino GPS',
              description: 'Destino GPS personal',
              kind: 'gps',
              icon: st.icon,
              color: st.color,
              accent: st.accent,
              canClear: true,
              interiorId: place.interiorId || null,
              floorId: place.floorId || null,
              dist: Math.round(dist)
            }, player, opts);
          }
        }
      }
    }

    // 2. Objetivo principal unificado (Misiones, Destinos de Cero, Encargos, Cruces, Contratos, Historias)
    const primary = getPrimaryObjective(opts);
    if (primary) {
      return enrichWithNavigation({
        id: primary.id,
        missionId: primary.missionId || null,
        x: primary.x,
        z: primary.z,
        label: primary.label || primary.title,
        title: primary.title,
        description: primary.description,
        nextAction: primary.nextAction,
        progress: primary.progress,
        total: primary.total,
        kind: primary.kind,
        source: primary.source,
        blipLetter: primary.blipLetter || null,
        icon: primary.icon,
        color: primary.color,
        accent: primary.accent,
        canClear: !!primary.canClear,
        interiorId: primary.interiorId || null,
        floorId: primary.floorId || null,
        entity: primary.entity || null
      }, player, opts);
    }

    return null;
  }

  // ---------- Renderizado 2D / Edge Pointers / Multijugador ----------
  function projectEdgeIndicator(dxScreen, dyScreen, SW, SH, padX = 56, padTop = 76, padBottom = 86) {
    const cx = SW / 2;
    const cy = SH / 2;
    const angle = Math.atan2(dyScreen, dxScreen);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const halfW = Math.max(40, SW / 2 - padX);
    const halfHTop = Math.max(40, cy - padTop);
    const halfHBot = Math.max(40, SH - cy - padBottom);
    const tx = Math.abs(cos) > 1e-4 ? halfW / Math.abs(cos) : 1e9;
    const ty = sin < -1e-4 ? halfHTop / Math.abs(sin) : (sin > 1e-4 ? halfHBot / Math.abs(sin) : 1e9);
    const t = Math.min(tx, ty);
    return {
      x: clampNum(cx + cos * t, padX, SW - padX),
      y: clampNum(cy + sin * t, padTop, SH - padBottom),
      angle
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawEdgeBadge(ctx, x, y, angle, label, distText, color, icon) {
    const shortLabel = String(label || '').length > 15 ? String(label).slice(0, 14) + '…' : String(label || '');
    const text = `${icon ? icon + ' ' : ''}${shortLabel}${distText ? ' · ' + distText : ''}`;
    ctx.save();
    ctx.font = '800 11px system-ui';
    const textW = ctx.measureText ? ctx.measureText(text).width : text.length * 6.5;
    const pillW = Math.max(76, textW + 22);
    const pillH = 24;

    const px = clampNum(x - pillW / 2, 10, (ctx.canvas ? ctx.canvas.width : 800) - pillW - 10);
    const py = clampNum(y - pillH / 2, 54, (ctx.canvas ? ctx.canvas.height : 600) - pillH - 14);
    const pcx = px + pillW / 2;
    const pcy = py + pillH / 2;

    const tipDistX = pillW / 2 + 12;
    const tipDistY = pillH / 2 + 12;
    const arrowX = pcx + Math.cos(angle) * tipDistX;
    const arrowY = pcy + Math.sin(angle) * tipDistY;

    ctx.save();
    ctx.translate(arrowX, arrowY);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-5, -6.5);
    ctx.lineTo(-2.5, 0);
    ctx.lineTo(-5, 6.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawRoundedRect(ctx, px, py, pillW, pillH, 12);
    ctx.fillStyle = 'rgba(11, 18, 30, 0.90)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pcx, pcy + 0.5);
    ctx.restore();
  }

  // Baliza 3D/2D clara en el mundo + trazado de ruta WSD desde el jugador
  function drawGpsWorldMarker(ctx, target, PJ, P, pl, tm, F, CZ0) {
    if (!ctx || !target || !PJ) return;
    const pulse = 0.5 + 0.5 * Math.sin((tm || 0) * 5.2);
    const tx = Number.isFinite(target.navX) ? target.navX : target.x;
    const tz = Number.isFinite(target.navZ) ? target.navZ : target.z;

    // 1. Trazado de ruta por waypoints WSD (o guía corta directa)
    if (pl && P) {
      if (Array.isArray(target.waypoints) && target.waypoints.length >= 2) {
        ctx.save();
        ctx.strokeStyle = target.color;
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 3.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        let started = false;
        for (const wp of target.waypoints) {
          const pt = P(wp.x, wp.z);
          if (!pt || pt[2] < 1.5) continue;
          if (!started) { ctx.moveTo(pt[0], pt[1]); started = true; }
          else ctx.lineTo(pt[0], pt[1]);
        }
        if (started) ctx.stroke();
        ctx.restore();
      } else {
        const dx = tx - pl.x;
        const dz = tz - pl.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 4.5) {
          const ux = dx / dist;
          const uz = dz / dist;
          ctx.save();
          for (let step = 1; step <= 4; step++) {
            const dStep = step * 2.1;
            if (dStep >= dist - 1.5) break;
            const pt = P(pl.x + ux * dStep, pl.z + uz * dStep);
            if (!pt || pt[2] < 2) continue;
            const phase = ((tm || 0) * 3 - step * 0.45) % 1;
            const alpha = 0.28 + 0.42 * Math.max(0, Math.sin(phase * Math.PI));
            ctx.fillStyle = target.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(pt[0], pt[1], Math.max(2.2, pt[2] * 0.11), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
    }

    // 2. Baliza vertical + anillo pulsante + etiqueta flotante en el destino
    const g = PJ(tx, 0, tz);
    const topH = 3.5 + Math.sin((tm || 0) * 4.5) * 0.22;
    const t2 = PJ(tx, topH, tz);
    if (!g || !t2) return;
    const denom = Math.max(2, (CZ0 || 0) - tz);
    const s = (F || 280) / denom;
    if (s < 1.5) return;

    ctx.save();
    const grad = ctx.createLinearGradient(g[0], g[1], t2[0], t2[1] - 18);
    grad.addColorStop(0, target.color + '88');
    grad.addColorStop(1, target.color + '00');
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(3, s * 0.22);
    ctx.beginPath();
    ctx.moveTo(g[0], g[1]);
    ctx.lineTo(t2[0], t2[1] - 14);
    ctx.stroke();

    ctx.strokeStyle = target.color;
    ctx.fillStyle = target.color + '2e';
    ctx.lineWidth = Math.max(1.8, s * 0.08);
    ctx.beginPath();
    ctx.ellipse(g[0], g[1], (0.68 + pulse * 0.25) * s, (0.22 + pulse * 0.08) * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = target.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    const aw = Math.max(7, s * 0.30);
    const ah = Math.max(9, s * 0.38);
    ctx.beginPath();
    ctx.moveTo(t2[0], t2[1] + ah * 0.65);
    ctx.lineTo(t2[0] - aw, t2[1] - ah * 0.45);
    ctx.lineTo(t2[0] + aw, t2[1] - ah * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const dist = Number.isFinite(target.routeDist) ? target.routeDist : (pl ? Math.round(Math.hypot(tx - pl.x, tz - pl.z)) : (target.dist || 0));
    const floorTag = target.floorRelation === 'up' ? ' ↑' : (target.floorRelation === 'down' ? ' ↓' : '');
    const label = `${target.icon} ${String(target.label || '').slice(0, 18)} · ${dist}m${floorTag}`;
    ctx.font = '800 11px system-ui';
    const tw = (ctx.measureText ? ctx.measureText(label).width : label.length * 6.5) + 16;
    const bx = t2[0] - tw / 2;
    const by = t2[1] - ah * 0.55 - 26;
    drawRoundedRect(ctx, bx, by, tw, 21, 10);
    ctx.fillStyle = 'rgba(11, 18, 30, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = target.color;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, t2[0], by + 10.5);
    ctx.restore();
  }

  function drawGpsEdgePointer(ctx, target, screenPos, pl, SW, SH, hy, aerialOpts) {
    if (!ctx || !target || !pl) return false;
    const tx = Number.isFinite(target.navX) ? target.navX : target.x;
    const tz = Number.isFinite(target.navZ) ? target.navZ : target.z;
    const dist = Number.isFinite(target.routeDist) ? target.routeDist : Math.round(Math.hypot(tx - pl.x, tz - pl.z));
    let onScreen = false;
    let dxScreen = tx - pl.x;
    let dyScreen = tz - pl.z;

    if (aerialOpts) {
      const cosR = Math.cos(aerialOpts.camRot || 0);
      const sinR = Math.sin(aerialOpts.camRot || 0);
      const dx = tx - aerialOpts.cx;
      const dz = tz - aerialOpts.cz;
      const sx = SW / 2 + (dx * cosR - dz * sinR) * aerialOpts.ppm;
      const sy = SH / 2 + (dx * sinR + dz * cosR) * aerialOpts.ppm;
      onScreen = sx >= 28 && sx <= SW - 28 && sy >= 52 && sy <= SH - 64;
      dxScreen = sx - SW / 2;
      dyScreen = sy - SH / 2;
    } else {
      onScreen = !!(screenPos && screenPos[0] >= 24 && screenPos[0] <= SW - 24 && screenPos[1] >= (hy || 0) && screenPos[1] <= SH - 36);
      if (screenPos && screenPos[1] >= (hy || 0)) {
        dxScreen = screenPos[0] - SW / 2;
        dyScreen = screenPos[1] - SH / 2;
      } else {
        dxScreen = tx - pl.x;
        dyScreen = tz - pl.z;
      }
    }

    if (onScreen) return false;
    const floorTag = target.floorRelation === 'up' ? ' ↑' : (target.floorRelation === 'down' ? ' ↓' : '');
    const edge = projectEdgeIndicator(dxScreen, dyScreen, SW, SH, 62, 84, 92);
    drawEdgeBadge(ctx, edge.x, edge.y, edge.angle, target.label, `${dist}m${floorTag}`, target.color, target.icon);
    return true;
  }

  function drawMultiplayerIndicators(ctx, remotesObj, projFn, pl, SW, SH, hy, currentFloorId, aerialOpts) {
    if (!ctx || !remotesObj || !pl) return [];
    const list = Object.values(remotesObj).filter(Boolean);
    if (!list.length) return [];

    const drawn = [];
    const usedSlots = [];

    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const col = playerColor(r.id || r.name || i);
      const name = String(r.name || 'Jugador').slice(0, 12);
      const dist = Math.round(Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z));
      const sameFloor = (r.floorId || '') === (currentFloorId || '');

      let onScreen = false;
      let dxScreen = (r.rx || 0) - pl.x;
      let dyScreen = (r.rz || 0) - pl.z;

      if (sameFloor) {
        if (aerialOpts) {
          const cosR = Math.cos(aerialOpts.camRot || 0);
          const sinR = Math.sin(aerialOpts.camRot || 0);
          const dx = (r.rx || 0) - aerialOpts.cx;
          const dz = (r.rz || 0) - aerialOpts.cz;
          const sx = SW / 2 + (dx * cosR - dz * sinR) * aerialOpts.ppm;
          const sy = SH / 2 + (dx * sinR + dz * cosR) * aerialOpts.ppm;
          onScreen = sx >= 24 && sx <= SW - 24 && sy >= 48 && sy <= SH - 56;
          dxScreen = sx - SW / 2;
          dyScreen = sy - SH / 2;
        } else if (typeof projFn === 'function') {
          const pt = projFn(r.rx || 0, r.rz || 0);
          onScreen = !!(pt && pt[0] >= 22 && pt[0] <= SW - 22 && pt[1] >= (hy || 0) && pt[1] <= SH - 30);
          if (pt && pt[1] >= (hy || 0)) {
            dxScreen = pt[0] - SW / 2;
            dyScreen = pt[1] - SH / 2;
          }
        }
      }

      if (onScreen && sameFloor) continue;

      const edge = projectEdgeIndicator(dxScreen, dyScreen, SW, SH, 62, 84, 92);
      let ey = edge.y;
      for (const prev of usedSlots) {
        if (Math.abs(prev.x - edge.x) < 95 && Math.abs(prev.y - ey) < 30) {
          ey = clampNum(ey + 32, 84, SH - 92);
        }
      }
      usedSlots.push({ x: edge.x, y: ey });

      const suffix = sameFloor ? `${dist}m` : 'Interior';
      drawEdgeBadge(ctx, edge.x, ey, edge.angle, name, suffix, col, '👤');
      drawn.push({ id: r.id, name, dist, x: edge.x, y: ey, angle: edge.angle, color: col, sameFloor });
    }
    return drawn;
  }

  function updateHudDom(target, remotesObj, pl) {
    if (typeof document === 'undefined') return;

    const gpsEl = document.getElementById('gpsHud');
    if (gpsEl) {
      if (!target || !pl) {
        gpsEl.hidden = true;
      } else {
        const tx = Number.isFinite(target.navX) ? target.navX : target.x;
        const tz = Number.isFinite(target.navZ) ? target.navZ : target.z;
        const dx = tx - pl.x;
        const dz = tz - pl.z;
        const dist = Number.isFinite(target.routeDist) ? target.routeDist : Math.round(Math.hypot(dx, dz));
        const dir = cardinalLabel(dx, dz);
        const deg = Math.round(Math.atan2(dx, -dz) * 180 / Math.PI);
        gpsEl.hidden = false;
        gpsEl.dataset.kind = target.kind;
        if (gpsEl.style && target.color) {
          gpsEl.style.borderColor = target.color;
        }
        const arrowEl = document.getElementById('gpsArrow');
        const labelEl = document.getElementById('gpsLabel');
        const distEl = document.getElementById('gpsDist');
        const clearEl = document.getElementById('gpsClear');
        if (arrowEl) {
          arrowEl.style.transform = `rotate(${deg}deg)`;
          if (target.color) arrowEl.style.color = target.color;
        }
        const blipPrefix = target.blipLetter ? `[${target.blipLetter}] ` : '';
        const progTag = (Number.isFinite(target.total) && target.total > 1)
          ? ` (${Math.min(target.total, target.progress || 0)}/${target.total})`
          : '';
        const actionTag = (target.nextAction && target.nextAction !== target.label && target.nextAction !== target.title)
          ? ` · ${target.nextAction}`
          : '';
        const hintSuffix = target.turnHint ? ` · ${target.turnHint}` : '';
        if (labelEl) labelEl.textContent = `${target.icon} ${blipPrefix}${target.label}${actionTag}${progTag}`;
        if (distEl) distEl.textContent = `${dist}m · ${dir}${hintSuffix}`;
        if (clearEl) clearEl.hidden = !target.canClear;
      }
    }

    const mpEl = document.getElementById('mpHud');
    if (mpEl) {
      const list = remotesObj ? Object.values(remotesObj).filter(Boolean) : [];
      if (!list.length || !pl) {
        mpEl.hidden = true;
      } else {
        mpEl.hidden = false;
        const summary = list.slice(0, 3).map(r => {
          const d = Math.round(Math.hypot((r.rx || 0) - pl.x, (r.rz || 0) - pl.z));
          const col = playerColor(r.id || r.name);
          const nm = String(r.name || 'Jugador').slice(0, 10);
          return `<span class="mp-chip"><i style="background:${col}"></i><b>${nm}</b> <small>${d}m</small></span>`;
        }).join('');
        const extra = list.length > 3 ? `<span class="mp-chip">+${list.length - 3}</span>` : '';
        const html = `<span class="mp-badge">👥 ${list.length}</span>${summary}${extra}`;
        if (mpEl._lastHtml !== html) {
          mpEl._lastHtml = html;
          mpEl.innerHTML = html;
        }
      }
    }
  }

  function getSharedGpsState(opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    const player = opts.pl || (typeof pl !== 'undefined' ? pl : null);
    if (!state) return null;
    const now = typeof opts.now === 'number' ? opts.now : (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
    const px = player && Number.isFinite(player.x) ? player.x : 0;
    const pz = player && Number.isFinite(player.z) ? player.z : 0;
    const curFloorId = (opts.upFloor !== undefined ? opts.upFloor : (typeof upFloor !== 'undefined' ? upFloor : null))?.id || '';
    const curBldId = (opts.inBld !== undefined ? opts.inBld : (typeof inBld !== 'undefined' ? inBld : null))?.int?.id || '';
    const mode = currentTravelMode();
    const pr = state.phone && state.phone.personalRoute;
    const campTracked = state.camp && state.camp.tracked ? state.camp.tracked : '';
    const campClues = campTracked && state.camp.active && state.camp.active[campTracked] && Array.isArray(state.camp.active[campTracked].clues)
      ? state.camp.active[campTracked].clues.length : 0;
    const campDoneCount = state.camp && state.camp.done ? Object.keys(state.camp.done).length : 0;
    const routeSig = `${pr ? `${pr.id || ''}:${Math.round(pr.x || 0)},${Math.round(pr.z || 0)}` : ''}|${state.phone?.route || ''}|${state.task?.t || ''}|${state.ch || 0}|${campTracked}:${campClues}:${campDoneCount}`;
    const spaceKey = `${curFloorId}|${curBldId}|${mode}`;
    const allowReuse = !opts.force && _sharedGpsCache.valid &&
      (now - _sharedGpsCache.at) < SHARED_GPS_TTL_MS &&
      Math.hypot(px - _sharedGpsCache.x, pz - _sharedGpsCache.z) < 0.45 &&
      _sharedGpsCache.spaceKey === spaceKey &&
      _sharedGpsCache.routeSig === routeSig &&
      (opts.noAutoClear || !_sharedGpsCache.target || (_sharedGpsCache.target.dist ?? 999) > 6.5);
    if (allowReuse) return _sharedGpsCache.target;

    const target = resolveGpsTarget(opts);
    _sharedGpsCache.valid = true;
    _sharedGpsCache.at = now;
    _sharedGpsCache.x = px;
    _sharedGpsCache.z = pz;
    _sharedGpsCache.spaceKey = spaceKey;
    _sharedGpsCache.routeSig = routeSig;
    _sharedGpsCache.target = target;
    _sharedGpsCache.computations++;
    return target;
  }

  return {
    MARKER_STYLES,
    styleForKind,
    playerColor,
    cardinalLabel,
    currentTravelMode,
    travelModeLabel,
    resetSession,
    invalidateSharedGps,
    getSharedGpsState,
    getSharedGpsStats() { return { computations: _sharedGpsCache.computations, valid: _sharedGpsCache.valid }; },
    computeRoute,
    resolve3DEntrance,
    resolveSpatialGuidance,
    setGpsTarget,
    setGpsRoute,
    setPersonalRoute,
    clearGpsRoute,
    clearMissionRoute,
    collectObjectives,
    getPrimaryObjective,
    resolveGpsTarget,
    projectEdgeIndicator,
    drawGpsWorldMarker,
    drawGpsEdgePointer,
    drawMultiplayerIndicators,
    updateHudDom
  };
})();
if (typeof window !== 'undefined') window.OBJECTIVE_DIRECTOR = NAV_HUD;
