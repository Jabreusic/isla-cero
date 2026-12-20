(function () {
  function getModel(key) {
    const data = window.ISLA_MODEL_DATA;
    return data && data.models && data.models[key];
  }

  function modelScale(model, bounds, visual) {
    if (visual && model.keepProportions) {
      const factor = Math.min(bounds.x / model.bounds.x,
        bounds.y / model.bounds.y, bounds.z / model.bounds.z);
      return { x: factor, y: factor, z: factor };
    }
    return {
      x: bounds.x / model.bounds.x,
      y: bounds.y / model.bounds.y,
      z: bounds.z / model.bounds.z
    };
  }

  function modelPoint(center, orientation, x, y, z) {
    if (Number.isFinite(orientation.rot)) {
      const turn = ((Math.round(orientation.rot / 90) % 4) + 4) % 4;
      const rx = turn === 1 ? z : turn === 2 ? -x : turn === 3 ? -z : x;
      const rz = turn === 1 ? -x : turn === 2 ? -z : turn === 3 ? x : z;
      return [center.x + rx, (center.y || 0) + y, center.z + rz];
    }
    const dir = orientation.dir < 0 ? -1 : 1;
    const wy = (center.y || 0) + y;
    if (orientation.ax === 'x') {
      return [center.x + z * dir, wy, center.z - x * dir];
    }
    return [center.x + x, wy, center.z + z * dir];
  }

  window.ISLA_MODEL_RENDER = function (key, center, bounds, orientation, bodyColor, hoverLevel) {
    const model = getModel(key);
    if (!model || !model.parts || !model.parts.length) return false;

    const orient = orientation || { ax: 'z', dir: 1 };
    const scale = modelScale(model, bounds, true);
    const camDepth = CZ0 - center.z;
    const maxHoriz = Math.max(bounds.x, bounds.z) * .62;
    if (camDepth + maxHoriz <= .65) return true;
    if (camDepth > 1.2 && typeof SW === 'number' && typeof F === 'number') {
      const screenSpan = (Math.abs(center.x - CX) - maxHoriz) * F / camDepth;
      if (screenSpan > SW * .54) return true;
    }
    const faces = [];
    const camera = { x: CX, y: CH, z: CZ0 };
    const color = value => value === '@body' ? (bodyColor || '#64748b')
      : value === '@body-dark' ? sh(bodyColor || '#64748b', .72)
      : value === '@body-light' ? sh(bodyColor || '#64748b', 1.16)
      : model.hoverHeight && ['#5be7ef', '#2bbecf', '#b4fbff'].includes(value) ? sh(value, .25 + .75 * lift)
      : value;
    const lift = model.hoverHeight ? Math.max(0, Math.min(1, Number.isFinite(hoverLevel) ? hoverLevel : 1)) : 0;
    const bottoms = model.hoverHeight ? model.parts.filter(part => part && part.position && part.size)
      .map(part => (part.position.y - part.size.y / 2) * scale.y) : [];
    const restOffset = bottoms.length ? Math.min(...bottoms) : 0;

    if (model.hoverHeight) {
      const footprint = (width, length) => [[-width,-length],[width,-length],
        [width,length],[-width,length]].map(([x, z]) => {
        const world = modelPoint(center, orient, x, .02, z);
        return PJ(world[0], world[1], world[2]);
      });
      const groundPatch = (points, fill) => {
        if (points.some(point => !point)) return;
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      ctx.save();
      groundPatch(footprint(model.bounds.x * scale.x * .53,
        model.bounds.z * scale.z * .51), 'rgba(9,24,35,.32)');
      if (lift > .01) groundPatch(footprint(model.bounds.x * scale.x * .36,
        model.bounds.z * scale.z * .38), `rgba(53,218,232,${(.21 * lift).toFixed(3)})`);
      ctx.restore();
    }

    const EPS = .008;
    // Cache unscaled local solid AABBs per model to avoid per-frame allocations.
    if (!model._solidBase || model._solidLen !== model.parts.length) {
      const base = [];
      for (let pi = 0; pi < model.parts.length; pi++) {
        const p = model.parts[pi];
        if (!p || !p.size || !p.position || p.shape === 'cylinder' || p.shape === 'wedge' || p.tiltX) continue;
        const sampleColor = p.faces && (p.faces.front || p.faces.top);
        if (typeof sampleColor === 'string' && sampleColor.startsWith('rgba(')) continue;
        const hx = p.size.x / 2, hy = p.size.y / 2, hz = p.size.z / 2;
        base.push({ pi, groundFloor: !!p.groundFloor, x0: p.position.x - hx, x1: p.position.x + hx, y0: p.position.y - hy, y1: p.position.y + hy, z0: p.position.z - hz, z1: p.position.z + hz });
      }
      model._solidBase = base;
      model._solidLen = model.parts.length;
    }
    const solidBase = model._solidBase;
    const yShift = restOffset * (1 - lift) - (orient.bob || 0);
    const isBuriedInSolid = (localVerts, ownerIdx) => {
      const m = .004;
      const a = localVerts[0], b = localVerts[1], c = localVerts[2], d = localVerts[3];
      const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
      const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
      let lnx = uy*vz-uz*vy, lny = uz*vx-ux*vz, lnz = ux*vy-uy*vx;
      const len = Math.hypot(lnx, lny, lnz);
      if (len <= 1e-7) return true;
      lnx /= len; lny /= len; lnz /= len;
      const px = (a[0]+b[0]+c[0]+d[0])/4 + lnx * m;
      const py = (a[1]+b[1]+c[1]+d[1])/4 + lny * m;
      const pz = (a[2]+b[2]+c[2]+d[2])/4 + lnz * m;
      for (let bi = 0; bi < solidBase.length; bi++) {
        const sb = solidBase[bi];
        if (sb.pi === ownerIdx) continue;
        const x0 = sb.x0 * scale.x, x1 = sb.x1 * scale.x;
        const solidScaleY = sb.groundFloor ? 1 : scale.y;
        const y0 = sb.y0 * solidScaleY - yShift, y1 = sb.y1 * solidScaleY - yShift;
        const z0 = sb.z0 * scale.z, z1 = sb.z1 * scale.z;
        if (px <= x0 || px >= x1 || py <= y0 || py >= y1 || pz <= z0 || pz >= z1) continue;
        let inside = true;
        for (let k = 0; k < 4; k++) {
          const v = localVerts[k];
          if (v[0] < x0 - m || v[0] > x1 + m || v[1] < y0 - m || v[1] > y1 + m || v[2] < z0 - m || v[2] > z1 + m) {
            inside = false; break;
          }
        }
        if (inside) return true;
      }
      return false;
    };

    for (let partIndex = 0; partIndex < model.parts.length; partIndex++) {
      const part = model.parts[partIndex];
      if (!part || !part.size || !part.position) continue;
      const hx = part.size.x * scale.x / 2;
      const partScaleY = part.groundFloor ? 1 : scale.y;
      const hy = part.size.y * partScaleY / 2;
      const hz = part.size.z * scale.z / 2;
      const px = part.position.x * scale.x;
      const py = part.position.y * partScaleY - yShift;
      const pz = part.position.z * scale.z;
      const localFaces = [];
      if (part.shape === 'cylinder' || part.shape === 'cone') {
        const count = Math.max(6, Math.min(16, Math.round(part.segments || 8)));
        const topK = part.shape === 'cone' ? Math.max(.05, Math.min(1, (Number.isFinite(part.topRadius) ? part.topRadius : .18) * 2)) : 1;
        for (let i = 0; i < count; i++) {
          const a = i * 2 * Math.PI / count, b = (i + 1) * 2 * Math.PI / count;
          const va = [hx * Math.cos(a), hz * Math.sin(a)];
          const vb = [hx * Math.cos(b), hz * Math.sin(b)];
          const ta = [va[0] * topK, va[1] * topK];
          const tb = [vb[0] * topK, vb[1] * topK];
          localFaces.push(['front', [[vb[0],-hy,vb[1]],[va[0],-hy,va[1]],
            [ta[0],hy,ta[1]],[tb[0],hy,tb[1]]]]);
          localFaces.push(['top', [[0,hy,0],[tb[0],hy,tb[1]],
            [ta[0],hy,ta[1]],[0,hy,0]]]);
          localFaces.push(['bottom', [[0,-hy,0],[va[0],-hy,va[1]],
            [vb[0],-hy,vb[1]],[0,-hy,0]]]);
        }
      } else {
        const frontTop = part.shape === 'wedge'
          ? hy - Math.max(0, Math.min(1, Number(part.slope) || 0)) * 2 * hy : hy;
        localFaces.push(
          ['front', [[-hx,-hy,hz],[hx,-hy,hz],[hx,frontTop,hz],[-hx,frontTop,hz]]],
          ['back', [[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]]],
          ['right', [[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,frontTop,hz]]],
          ['left', [[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,frontTop,hz],[-hx,hy,-hz]]],
          ['top', [[-hx,frontTop,hz],[hx,frontTop,hz],[hx,hy,-hz],[-hx,hy,-hz]]],
          ['bottom', [[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]]]
        );
      }
      const tilt = Number(part.tiltX) || 0;
      const cosine = tilt ? Math.cos(tilt) : 1, sine = tilt ? Math.sin(tilt) : 0;
      for (const [face, vertices] of localFaces) {
        const localTransformed = vertices.map(([x,y,z]) => [
          px + x, py + y * cosine - z * sine, pz + y * sine + z * cosine
        ]);
        if (isBuriedInSolid(localTransformed, partIndex)) continue;
        const worldVertices = localTransformed.map(([x,y,z]) => modelPoint(center, orient, x, y, z));
        const a = worldVertices[0], b = worldVertices[1], c = worldVertices[2];
        const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
        const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
        const winding = Number.isFinite(orient.rot) ? 1 : orient.ax !== 'x' && orient.dir < 0 ? -1 : 1;
        const rnx = (uy*vz-uz*vy)*winding, rny = (uz*vx-ux*vz)*winding,
          rnz = (ux*vy-uy*vx)*winding;
        const nLen = Math.hypot(rnx, rny, rnz);
        if (nLen <= 1e-7) continue;
        const nx = rnx / nLen, ny = rny / nLen, nz = rnz / nLen;
        const d = worldVertices[3];
        const fx = (a[0]+b[0]+c[0]+d[0])/4;
        const fy = (a[1]+b[1]+c[1]+d[1])/4;
        const fz = (a[2]+b[2]+c[2]+d[2])/4;
        const dx = camera.x - fx, dy = camera.y - fy, dz = camera.z - fz;
        if (nx*dx + ny*dy + nz*dz <= .0001) continue;
        const points = worldVertices.map(vertex => PJ(vertex[0], vertex[1], vertex[2]));
        if (points.some(point => !point)) continue;
        let minX = points[0][0], maxX = minX, minY = points[0][1], maxY = minY;
        for (let k = 1; k < 4; k++) {
          const sx = points[k][0], sy = points[k][1];
          if (sx < minX) minX = sx; else if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy; else if (sy > maxY) maxY = sy;
        }
        faces.push({
          points, worldVertices,
          fx, fy, fz, nx, ny, nz,
          minX, maxX, minY, maxY,
          camDist2: dx*dx + dy*dy + dz*dz,
          color: color(part.faces[face] || part.faces.front || '#94a3b8'),
          layer: part.layer || 0,
          partIndex
        });
      }
    }

    faces.sort((a, b) => (b.camDist2 - a.camDist2) || (a.layer - b.layer) || (a.partIndex - b.partIndex));

    const n = faces.length;
    const topoDist = (typeof _perfProf !== 'undefined' && _perfProf && _perfProf.modelTopoDist) || 34;
    let ordered = faces;
    if (n > 1 && camDepth <= topoDist) {
      const outEdges = Array.from({ length: n }, () => []);
      const inDegree = new Int32Array(n);
      const quadsOverlap2D = (pA, pB) => {
        for (let pass = 0; pass < 2; pass++) {
          const poly = pass === 0 ? pA : pB;
          for (let i = 0; i < 4; i++) {
            const p1 = poly[i], p2 = poly[(i + 1) & 3];
            const ax = p1[1] - p2[1], ay = p2[0] - p1[0];
            if (ax * ax + ay * ay <= 1e-6) continue;
            let minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
            for (let k = 0; k < 4; k++) {
              const vA = pA[k][0] * ax + pA[k][1] * ay;
              if (vA < minA) minA = vA; if (vA > maxA) maxA = vA;
              const vB = pB[k][0] * ax + pB[k][1] * ay;
              if (vB < minB) minB = vB; if (vB > maxB) maxB = vB;
            }
            if (maxA <= minB + 1e-3 || maxB <= minA + 1e-3) return false;
          }
        }
        return true;
      };
      const planeSide = (verts, plane) => {
        let minD = Infinity, maxD = -Infinity;
        for (let k = 0; k < 4; k++) {
          const v = verts[k];
          const dist = (v[0] - plane.fx) * plane.nx + (v[1] - plane.fy) * plane.ny + (v[2] - plane.fz) * plane.nz;
          if (dist < minD) minD = dist;
          if (dist > maxD) maxD = dist;
        }
        if (minD >= -EPS && maxD <= EPS) return 0; // coplanar
        if (minD >= -EPS && maxD > EPS) return 1;  // strictly in front of plane
        if (maxD <= EPS && minD < -EPS) return -1; // strictly behind plane
        return 2; // straddles plane
      };
      for (let i = 0; i < n; i++) {
        const a = faces[i];
        for (let j = i + 1; j < n; j++) {
          const b = faces[j];
          if (a.partIndex === b.partIndex) continue;
          if (a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY) continue;
          if (!quadsOverlap2D(a.points, b.points)) continue;
          const bVsA = planeSide(b.worldVertices, a);
          const aVsB = planeSide(a.worldVertices, b);
          let dir = 0; // 1 => a before b, -1 => b before a
          if (bVsA === 0 && aVsB === 0) {
            if (a.layer !== b.layer) dir = a.layer < b.layer ? 1 : -1;
            else dir = a.partIndex < b.partIndex ? 1 : -1;
          } else {
            const o1 = bVsA === 1 ? 1 : bVsA === -1 ? -1 : 0;
            const o2 = aVsB === -1 ? 1 : aVsB === 1 ? -1 : 0;
            if (o1 && (!o2 || o1 === o2)) dir = o1;
            else if (o2 && !o1) dir = o2;
          }
          if (dir === 1) { outEdges[i].push(j); inDegree[j]++; }
          else if (dir === -1) { outEdges[j].push(i); inDegree[i]++; }
        }
      }
      const visited = new Uint8Array(n);
      ordered = new Array(n);
      for (let step = 0; step < n; step++) {
        let pick = -1;
        for (let i = 0; i < n; i++) {
          if (!visited[i] && inDegree[i] === 0) { pick = i; break; }
        }
        if (pick < 0) {
          let bestDeg = Infinity;
          for (let i = 0; i < n; i++) {
            if (!visited[i] && inDegree[i] < bestDeg) { bestDeg = inDegree[i]; pick = i; }
          }
        }
        visited[pick] = 1;
        ordered[step] = faces[pick];
        const next = outEdges[pick];
        for (let k = 0; k < next.length; k++) inDegree[next[k]]--;
      }
    }

    ctx.save();
    ctx.strokeStyle = 'rgba(15,23,42,.48)';
    ctx.lineWidth = Math.min(1.5, Math.max(.6, F / Math.max(1, CZ0 - center.z) * .014));
    for (const face of ordered) quad(face.points[0], face.points[1], face.points[2], face.points[3], face.color);
    ctx.restore();
    return true;
  };

  window.ISLA_MODEL_DRAW_REFERENCE = function (family, id, facing, width, height) {
    const type = String(id);
    let item;
    let bounds;
    let drawOriginal;

    if (family === 'vehicle') {
      const source = TR.concat(VH).find(vehicle => vehicle.t === type);
      if (!source) return false;
      const defaults = {
        car: { x: 1.7, y: 1.45, z: 3.8 },
        truck: { x: 2.1, y: 2.8, z: 6 },
        bus: { x: 2.3, y: 2.9, z: 7 },
        moto: { x: 1, y: 1.25, z: 2.2 },
        bici: { x: .8, y: 1.6, z: 1.8 }
      }[type] || { x: 1.7, y: 1.45, z: 3.8 };
      item = Object.assign({}, source, {
        x: 0,
        z: 0,
        wd: source.wd || defaults.x,
        len: source.len || defaults.z,
        ax: facing && facing.ax === 'x' ? 'x' : 'z',
        dir: facing && facing.dir < 0 ? -1 : 1,
        dn: 0,
        down: false,
        out: true,
        v: 0,
        k: 0,
        st: 'parked',
        smoke: 0,
        spark: 0,
        alarmOn: 0,
        chipeo: false,
        veh: false,
        cop: false,
        amb: false,
        util: false,
        garbage: false,
        concho: false,
        guagua: false
      });
      bounds = { x: item.wd, y: defaults.y, z: item.len };
      drawOriginal = scale => type === 'moto' || type === 'bici'
        ? drawM(type, item.c, 0, 0, item.ax, item.dir)
        : dTR3(item, SW / 2, hy + CH * scale, scale);
    } else if (family === 'building') {
      const source = B.find(building => building.sty === type);
      if (!source) return false;
      item = Object.assign({}, source, { x: 0, z: 0, open: 0, _lot: null, sg: '', n: '' });
      bounds = { x: item.w, y: item.h, z: item.d };
      drawOriginal = scale => house(item, SW / 2, hy + CH * scale, scale, .5, false);
    } else if (family === 'furniture') {
      const source = ST.find(object => String(object.k) === type);
      if (!source) return false;
      item = Object.assign({}, source, { x: 0, z: 0 });
      bounds = { x: item.w, y: item.h, z: item.d };
      drawOriginal = () => furn(item);
    } else if (family === 'prop') {
      const propType = Number(type);
      if (!Number.isInteger(propType)) return false;
      item = PR.find(prop => prop.t === propType);
      if (!item) return false;
      const sizes = [
        [.9, .7, .8], [.84, .8, .84], [.8, .7, .8], [.6, .9, .3], [.6, .95, .3],
        [1.4, .8, .2], [4.4, 1.05, .45], [2.6, 2.1, .2], [1.7, .82, .45],
        [1.7, 1.1, .3], [.92, 1.22, .3], [2.2, 1.9, .2], [1.3, 3.6, .18],
        [.83, .95, .55], [1, 1.3, 1]
      ][propType] || [1, 1, 1];
      bounds = { x: sizes[0], y: sizes[1], z: sizes[2] };
      drawOriginal = scale => prop(propType, SW / 2, hy + CH * scale, scale, item.r || .5);
    } else if (family === 'landmark') {
      const source = LM.find(landmark => landmark.t === type);
      if (!source) return false;
      item = Object.assign({}, source, { x: 0, z: 0 });
      const sizes = {
        fountain: [4.2, 1.9, 4.2], cont: [3.2, 4.9, 6.2],
        crane: [9.5, 9, 1.8], ship: [6.8, 9.2, 17.5],
        yacht: [4.3, 2.7, 10.5], watertower: [5.8, 7.75, 5.8],
        hoop: [1.6, 4, 1.3], billboard: [5.4, 5.2, .4],
        kiosk: [2.8, 2.65, 1.8], statue: [2.2, 4.3, 2.2]
      }[type] || [item.w || 2, item.h || 3, item.d || 2];
      bounds = { x: sizes[0], y: sizes[1], z: sizes[2] };
      drawOriginal = () => drawLM(item);
    } else {
      return false;
    }

    const canvasWidth = Math.max(1, Math.min(1400, Math.round(width)));
    const canvasHeight = Math.max(1, Math.min(1000, Math.round(height)));
    cv.width = canvasWidth;
    cv.height = canvasHeight;
    SW = canvasWidth;
    SH = canvasHeight;
    F = SH * .78;
    hy = SH * .12;
    const displayHeight = family === 'building' ? bounds.y + .8 : bounds.y;
    const depthExtent = family === 'vehicle'
      ? item.ax === 'x' ? bounds.x : bounds.z
      : bounds.z;
    const cameraClearance = Math.max(4.8, family === 'vehicle' ? depthExtent * .9 : displayHeight * .35);
    const distance = Math.max(
      depthExtent / 2 + cameraClearance,
      displayHeight * F / (SH * .6),
      Math.max(bounds.x, bounds.z) * F / (SW * .62)
    );
    CX = 0;
    CZ0 = distance;
    D = distance;
    const scale = F / distance;
    CH = (SH * .6 - hy) / scale;

    const previousRenderer = window.ISLA_MODEL_RENDER;
    const previousNight = NT;
    window.ISLA_MODEL_RENDER = () => false;
    NT = false;
    GL.length = 0;
    ctx.save();
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, SW, SH);
      drawOriginal(scale);
    } finally {
      ctx.restore();
      window.ISLA_MODEL_RENDER = previousRenderer;
      NT = previousNight;
      GL.length = 0;
    }
    return true;
  };

  window.ISLA_MODEL_COLLISION_RECTS = function (key, center, bounds, orientation) {
    const model = getModel(key);
    if (!model || !model.colliders || !model.colliders.length) return null;

    const orient = orientation || { ax: 'z', dir: 1 };
    const scale = modelScale(model, bounds);
    const dir = orient.dir < 0 ? -1 : 1;
    return model.colliders.map(collider => {
      const x = collider.position.x * scale.x;
      const z = collider.position.z * scale.z;
      let worldX, worldZ, halfX, halfZ;
      if (Number.isFinite(orient.rot)) {
        const turn = ((Math.round(orient.rot / 90) % 4) + 4) % 4;
        worldX = center.x + (turn === 1 ? z : turn === 2 ? -x : turn === 3 ? -z : x);
        worldZ = center.z + (turn === 1 ? -x : turn === 2 ? -z : turn === 3 ? x : z);
        halfX = (turn % 2 ? collider.size.z * scale.z : collider.size.x * scale.x) / 2;
        halfZ = (turn % 2 ? collider.size.x * scale.x : collider.size.z * scale.z) / 2;
      } else if (orient.ax === 'x') {
        worldX = center.x + z * dir;
        worldZ = center.z - x * dir;
        halfX = collider.size.z * scale.z / 2;
        halfZ = collider.size.x * scale.x / 2;
      } else {
        worldX = center.x + x;
        worldZ = center.z + z * dir;
        halfX = collider.size.x * scale.x / 2;
        halfZ = collider.size.z * scale.z / 2;
      }
      return {
        x0: worldX - halfX, z0: worldZ - halfZ,
        x1: worldX + halfX, z1: worldZ + halfZ
      };
    });
  };
})();
