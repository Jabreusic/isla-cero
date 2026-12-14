(function () {
  function getModel(key) {
    const data = window.ISLA_MODEL_DATA;
    return data && data.models && data.models[key];
  }

  function modelScale(model, bounds) {
    return {
      x: bounds.x / model.bounds.x,
      y: bounds.y / model.bounds.y,
      z: bounds.z / model.bounds.z
    };
  }

  function modelPoint(center, orientation, x, y, z) {
    const dir = orientation.dir < 0 ? -1 : 1;
    if (orientation.ax === 'x') {
      return [center.x + z * dir, y, center.z - x * dir];
    }
    return [center.x + x, y, center.z + z * dir];
  }

  window.ISLA_MODEL_RENDER = function (key, center, bounds, orientation, bodyColor, hoverLevel) {
    const model = getModel(key);
    if (!model || !model.parts || !model.parts.length) return false;

    const orient = orientation || { ax: 'z', dir: 1 };
    const scale = modelScale(model, bounds);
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

    for (const part of model.parts) {
      if (!part || !part.size || !part.position) continue;
      const hx = part.size.x * scale.x / 2;
      const hy = part.size.y * scale.y / 2;
      const hz = part.size.z * scale.z / 2;
      const px = part.position.x * scale.x;
      const py = part.position.y * scale.y - restOffset * (1 - lift);
      const pz = part.position.z * scale.z;
      const localFaces = [];
      if (part.shape === 'cylinder') {
        const count = Math.max(6, Math.min(16, Math.round(part.segments || 8)));
        for (let i = 0; i < count; i++) {
          const a = i * 2 * Math.PI / count, b = (i + 1) * 2 * Math.PI / count;
          const va = [hx * Math.cos(a), hz * Math.sin(a)];
          const vb = [hx * Math.cos(b), hz * Math.sin(b)];
          localFaces.push(['front', [[vb[0],-hy,vb[1]],[va[0],-hy,va[1]],
            [va[0],hy,va[1]],[vb[0],hy,vb[1]]]]);
          localFaces.push(['top', [[0,hy,0],[vb[0],hy,vb[1]],
            [va[0],hy,va[1]],[0,hy,0]]]);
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
        const worldVertices = vertices.map(([x,y,z]) => modelPoint(center, orient,
          px + x, py + y * cosine - z * sine, pz + y * sine + z * cosine));
        const a = worldVertices[0], b = worldVertices[1], c = worldVertices[2];
        const ux = b[0]-a[0], uy = b[1]-a[1], uz = b[2]-a[2];
        const vx = c[0]-a[0], vy = c[1]-a[1], vz = c[2]-a[2];
        const winding = orient.ax !== 'x' && orient.dir < 0 ? -1 : 1;
        const nx = (uy*vz-uz*vy)*winding, ny = (uz*vx-ux*vz)*winding,
          nz = (ux*vy-uy*vx)*winding;
        const d = worldVertices[3];
        const faceCenter = [(a[0]+b[0]+c[0]+d[0])/4,
          (a[1]+b[1]+c[1]+d[1])/4,(a[2]+b[2]+c[2]+d[2])/4];
        if (nx*(camera.x-faceCenter[0])+ny*(camera.y-faceCenter[1])+
          nz*(camera.z-faceCenter[2]) <= .0001) continue;
        const points = worldVertices.map(vertex => PJ(vertex[0], vertex[1], vertex[2]));
        if (points.some(point => !point)) continue;
        faces.push({ points, color: color(part.faces[face] || part.faces.front || '#94a3b8'),
          worldDepth: worldVertices.reduce((sum, vertex) => sum + vertex[2], 0) / 4,
          layer: part.layer || 0 });
      }
    }

    faces.sort((a, b) => a.worldDepth - b.worldDepth || a.layer - b.layer);
    ctx.save();
    ctx.strokeStyle = 'rgba(15,23,42,.48)';
    ctx.lineWidth = Math.min(1.5, Math.max(.6, F / Math.max(1, CZ0 - center.z) * .014));
    for (const face of faces) quad(face.points[0], face.points[1], face.points[2], face.points[3], face.color);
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
      if (orient.ax === 'x') {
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
