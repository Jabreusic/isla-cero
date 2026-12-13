// ISLA CERO — 68: NAV_HUD — Sistema GPS Claro, Indicadores Multijugador con Flecha y Nombre, y HUD de Navegación
// Reemplaza el círculo amarillo ambiguo por balizas con nombre/distancia, guías de rumbo, flechas direccionales en borde
// y etiquetas/flechas con nombre para jugadores remotos en multijugador.

var NAV_HUD = (() => {
  const MP_PALETTE = ['#38bdf8', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#facc15'];
  const _arrivalNotified = { routeId: '', at: 0 };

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

  function cardinalLabel(dx, dz) {
    // En Isla Cero: +x es Este, -z es Norte, +z es Sur
    const deg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function resolveGpsTarget(opts = {}) {
    const state = opts.S || (typeof S !== 'undefined' ? S : null);
    const player = opts.pl || (typeof pl !== 'undefined' ? pl : null);
    if (!state) return null;

    // 1. Ruta GPS marcada explícitamente en el mapa de CERO-TEL
    if (state.phone && state.phone.route && typeof phoneMapPlace === 'function') {
      const place = phoneMapPlace(state.phone.route);
      if (place && Number.isFinite(place.x) && Number.isFinite(place.z)) {
        const dist = player ? Math.hypot(place.x - player.x, place.z - player.z) : 999;
        if (dist <= 5.5 && !opts.noAutoClear) {
          const rId = state.phone.route;
          delete state.phone.route;
          const now = Date.now();
          if (_arrivalNotified.routeId !== rId || now - _arrivalNotified.at > 4000) {
            _arrivalNotified.routeId = rId;
            _arrivalNotified.at = now;
            if (typeof toast === 'function') toast(`📍 Llegaste a ${place.n}`);
          }
        } else {
          return {
            x: place.x,
            z: place.z,
            label: place.n || 'Destino GPS',
            kind: 'gps',
            icon: '📍',
            color: '#38bdf8',
            accent: '#0284c7',
            canClear: true,
            dist: Math.round(dist)
          };
        }
      }
    }

    // 2. Objetivo activo de encargo/misión (S.task)
    const tp = opts.taskPos !== undefined
      ? opts.taskPos
      : (typeof taskPos === 'function' ? taskPos() : null);
    if (Array.isArray(tp) && Number.isFinite(tp[0]) && Number.isFinite(tp[1])) {
      const tk = state.task || {};
      const label = tk.destN || tk.to || tk.t || 'Objetivo';
      const dist = player ? Math.round(Math.hypot(tp[0] - player.x, tp[1] - player.z)) : 0;
      return {
        x: tp[0],
        z: tp[1],
        label,
        kind: 'task',
        icon: '🎯',
        color: '#ffb703',
        accent: '#d97706',
        canClear: false,
        dist
      };
    }

    return null;
  }

  function clearGpsRoute() {
    if (typeof S !== 'undefined' && S.phone && S.phone.route) {
      delete S.phone.route;
      if (typeof toast === 'function') toast('🧭 Ruta GPS cancelada.');
      if (typeof save === 'function') save();
      return true;
    }
    return false;
  }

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

    // Mantener el pill dentro de la pantalla alrededor del punto anclado
    const px = clampNum(x - pillW / 2, 10, (ctx.canvas ? ctx.canvas.width : 800) - pillW - 10);
    const py = clampNum(y - pillH / 2, 54, (ctx.canvas ? ctx.canvas.height : 600) - pillH - 14);
    const pcx = px + pillW / 2;
    const pcy = py + pillH / 2;

    // Flecha direccional clara apuntando hacia el objetivo desde el borde del pill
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

    // Pill oscuro de alto contraste con borde del color del indicador
    drawRoundedRect(ctx, px, py, pillW, pillH, 12);
    ctx.fillStyle = 'rgba(11, 18, 30, 0.90)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();

    // Punto indicador y texto
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pcx, pcy + 0.5);
    ctx.restore();
  }

  // Baliza 3D/2D clara en el mundo + guía de rumbo corta desde el jugador
  function drawGpsWorldMarker(ctx, target, PJ, P, pl, tm, F, CZ0) {
    if (!ctx || !target || !PJ) return;
    const pulse = 0.5 + 0.5 * Math.sin((tm || 0) * 5.2);

    // 1. Guía sutil de 4 puntos desde los pies del jugador hacia el destino
    if (pl && P) {
      const dx = target.x - pl.x;
      const dz = target.z - pl.z;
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

    // 2. Baliza vertical + anillo pulsante + etiqueta flotante en el destino
    const g = PJ(target.x, 0, target.z);
    const topH = 3.5 + Math.sin((tm || 0) * 4.5) * 0.22;
    const t2 = PJ(target.x, topH, target.z);
    if (!g || !t2) return;
    const denom = Math.max(2, (CZ0 || 0) - target.z);
    const s = (F || 280) / denom;
    if (s < 1.5) return;

    ctx.save();
    // Haz vertical luminoso
    const grad = ctx.createLinearGradient(g[0], g[1], t2[0], t2[1] - 18);
    grad.addColorStop(0, target.color + '88');
    grad.addColorStop(1, target.color + '00');
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(3, s * 0.22);
    ctx.beginPath();
    ctx.moveTo(g[0], g[1]);
    ctx.lineTo(t2[0], t2[1] - 14);
    ctx.stroke();

    // Anillo pulsante en el suelo
    ctx.strokeStyle = target.color;
    ctx.fillStyle = target.color + '2e';
    ctx.lineWidth = Math.max(1.8, s * 0.08);
    ctx.beginPath();
    ctx.ellipse(g[0], g[1], (0.68 + pulse * 0.25) * s, (0.22 + pulse * 0.08) * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flecha invertida clara apuntando al destino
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

    // Etiqueta con nombre y distancia sobre la baliza
    const dist = pl ? Math.round(Math.hypot(target.x - pl.x, target.z - pl.z)) : (target.dist || 0);
    const label = `${target.icon} ${String(target.label || '').slice(0, 18)} · ${dist}m`;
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

  // Flecha GPS en borde de pantalla (funciona en vista normal y conducción aérea)
  function drawGpsEdgePointer(ctx, target, screenPos, pl, SW, SH, hy, aerialOpts) {
    if (!ctx || !target || !pl) return false;
    const dist = Math.round(Math.hypot(target.x - pl.x, target.z - pl.z));
    let onScreen = false;
    let dxScreen = target.x - pl.x;
    let dyScreen = target.z - pl.z;

    if (aerialOpts) {
      const cosR = Math.cos(aerialOpts.camRot || 0);
      const sinR = Math.sin(aerialOpts.camRot || 0);
      const dx = target.x - aerialOpts.cx;
      const dz = target.z - aerialOpts.cz;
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
        // Objetivo detrás de la cámara o sobre el horizonte: proyectar en 360° real según posición relativa
        dxScreen = target.x - pl.x;
        dyScreen = target.z - pl.z;
      }
    }

    if (onScreen) return false;
    const edge = projectEdgeIndicator(dxScreen, dyScreen, SW, SH, 62, 84, 92);
    drawEdgeBadge(ctx, edge.x, edge.y, edge.angle, target.label, `${dist}m`, target.color, target.icon);
    return true;
  }

  // Indicadores con flecha y nombre para jugadores remotos en multijugador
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
      // Evitar solapamiento vertical si varios jugadores están en el mismo borde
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

  // Actualiza los pills del HUD DOM (#gpsHud y #mpHud)
  function updateHudDom(target, remotesObj, pl) {
    if (typeof document === 'undefined') return;

    const gpsEl = document.getElementById('gpsHud');
    if (gpsEl) {
      if (!target || !pl) {
        gpsEl.hidden = true;
      } else {
        const dx = target.x - pl.x;
        const dz = target.z - pl.z;
        const dist = Math.round(Math.hypot(dx, dz));
        const dir = cardinalLabel(dx, dz);
        const deg = Math.round(Math.atan2(dx, -dz) * 180 / Math.PI);
        gpsEl.hidden = false;
        gpsEl.dataset.kind = target.kind;
        const arrowEl = document.getElementById('gpsArrow');
        const labelEl = document.getElementById('gpsLabel');
        const distEl = document.getElementById('gpsDist');
        const clearEl = document.getElementById('gpsClear');
        if (arrowEl) arrowEl.style.transform = `rotate(${deg}deg)`;
        if (labelEl) labelEl.textContent = `${target.icon} ${target.label}`;
        if (distEl) distEl.textContent = `${dist}m · ${dir}`;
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

  return {
    playerColor,
    cardinalLabel,
    resolveGpsTarget,
    clearGpsRoute,
    projectEdgeIndicator,
    drawGpsWorldMarker,
    drawGpsEdgePointer,
    drawMultiplayerIndicators,
    updateHudDom
  };
})();
