// ISLA CERO — Relieve 3D de aceras elevadas, bordillos, rampas en cruces y reductores de velocidad.
// Texturizado procedural por zona de la isla con deterioro realista, grietas, parches, manchas de uso,
// salitre/arena costera y musgo rural. Fusionado en 1 draw call por zona presente (máx. 5 + 1 detalles).

export const SIDEWALK_HEIGHT = 0.14;
export const SIDEWALK_RAMP = 1.1;
export const SIDEWALK_SKIRT = 0.18;
export const SIDEWALK_TRANSITION_HALF = 6.5;

export const SIDEWALK_ZONES = ['central', 'barrio', 'industrial', 'costa', 'rural'];

function smooth01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function hexToRgb01(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

function subtractIntervals(lo, hi, cuts) {
  if (hi <= lo) return [];
  if (!cuts.length) return [[lo, hi]];
  const sorted = cuts
    .map(([a, b]) => [Math.max(lo, Math.min(a, b)), Math.min(hi, Math.max(a, b))])
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);
  const out = [];
  let cursor = lo;
  for (const [a, b] of sorted) {
    if (a > cursor) out.push([cursor, a]);
    if (b > cursor) cursor = b;
  }
  if (cursor < hi) out.push([cursor, hi]);
  return out;
}

export function classifySidewalkZone(x, z) {
  if (x >= -38 && x <= 38 && z >= -112 && z <= -38) return 'central';
  if (x > 38 && z > -38) return 'industrial';
  if (x > 38 && z <= -38) return 'costa';
  if (x < -38) return 'rural';
  return 'barrio';
}

function zoneMaterialConfig(zone) {
  switch (zone) {
    case 'central':
      return { shininess: 36, specular: '#64748b', bumpScale: 0.022, baseTop: '#dce5f0', baseCurb: '#9aa8ba' };
    case 'industrial':
      return { shininess: 10, specular: '#272c33', bumpScale: 0.048, baseTop: '#8e959f', baseCurb: '#606772' };
    case 'costa':
      return { shininess: 16, specular: '#5c5240', bumpScale: 0.036, baseTop: '#ead8b8', baseCurb: '#cbb38a' };
    case 'rural':
      return { shininess: 6, specular: '#2e2a22', bumpScale: 0.052, baseTop: '#c4b599', baseCurb: '#928369' };
    case 'barrio':
    default:
      return { shininess: 11, specular: '#3b372e', bumpScale: 0.046, baseTop: '#d9ccb0', baseCurb: '#a6987e' };
  }
}

const ZONE_RGB = Object.fromEntries(SIDEWALK_ZONES.map(z => {
  const c = zoneMaterialConfig(z);
  return [z, { top: hexToRgb01(c.baseTop), curb: hexToRgb01(c.baseCurb) }];
}));

export function sidewalkZoneWeights(x, z, half = SIDEWALK_TRANSITION_HALF) {
  // Pesos suaves en las fronteras de distrito: x = -38, x = 38, z = -112, z = -38
  const wRural = 1 - smooth01((x - (-38 - half)) / (2 * half));
  const wEast = smooth01((x - (38 - half)) / (2 * half));
  const wMidX = Math.max(0, 1 - wRural - wEast);
  const wNorth38 = 1 - smooth01((z - (-38 - half)) / (2 * half));
  const wSouth112 = smooth01((z - (-112 - half)) / (2 * half));
  const wCentralBand = wNorth38 * wSouth112;

  const weights = {
    rural: wRural,
    central: wMidX * wCentralBand,
    barrio: wMidX * (1 - wCentralBand),
    costa: wEast * wNorth38,
    industrial: wEast * (1 - wNorth38)
  };
  const sum = weights.rural + weights.central + weights.barrio + weights.costa + weights.industrial || 1;
  for (const k of SIDEWALK_ZONES) weights[k] /= sum;
  return weights;
}

function transitionVertexTint(x, z, ownZone, isCurb, jitter = 1) {
  const weights = sidewalkZoneWeights(x, z);
  const key = isCurb ? 'curb' : 'top';
  let r = 0, g = 0, b = 0;
  for (const zName of SIDEWALK_ZONES) {
    const w = weights[zName];
    if (w <= 0) continue;
    const rgb = ZONE_RGB[zName][key];
    r += rgb[0] * w;
    g += rgb[1] * w;
    b += rgb[2] * w;
  }
  const base = ZONE_RGB[ownZone][key];
  const clampTint = v => Math.max(0.68, Math.min(1.32, v));
  const k = isCurb ? jitter * 0.92 : jitter;
  return [
    clampTint((r / Math.max(0.05, base[0])) * k),
    clampTint((g / Math.max(0.05, base[1])) * k),
    clampTint((b / Math.max(0.05, base[2])) * k)
  ];
}

function isNearZoneBoundary(x0, x1, z0, z1, pad = SIDEWALK_TRANSITION_HALF + 2) {
  for (const bx of [-38, 38]) {
    if (x1 >= bx - pad && x0 <= bx + pad) return true;
  }
  for (const bz of [-112, -38]) {
    if (z1 >= bz - pad && z0 <= bz + pad) return true;
  }
  return false;
}

export function buildSidewalkSegments(sidewalks = [], roads = []) {
  const segments = [];
  for (const sw of sidewalks) {
    if (!sw || ![sw.x0, sw.x1, sw.z0, sw.z1].every(Number.isFinite)) continue;
    const dx = sw.x1 - sw.x0;
    const dz = sw.z1 - sw.z0;
    if (dx <= 0.1 || dz <= 0.1) continue;
    const horizontal = dx >= dz;
    const lo = horizontal ? sw.x0 : sw.z0;
    const hi = horizontal ? sw.x1 : sw.z1;
    const swRoadId = sw.road && sw.road.id;
    const cuts = [];
    for (const rd of roads) {
      if (!rd || rd.id === swRoadId) continue;
      const overlapCross = horizontal
        ? (rd.z1 > sw.z0 + 0.05 && rd.z0 < sw.z1 - 0.05)
        : (rd.x1 > sw.x0 + 0.05 && rd.x0 < sw.x1 - 0.05);
      if (!overlapCross) continue;
      const rLo = (horizontal ? rd.x0 : rd.z0) - 0.12;
      const rHi = (horizontal ? rd.x1 : rd.z1) + 0.12;
      if (rHi > lo && rLo < hi) cuts.push([rLo, rHi]);
    }
    const pieces = subtractIntervals(lo, hi, cuts);
    for (const [a, b] of pieces) {
      if (b - a < 0.75) continue;
      segments.push({
        horizontal,
        x0: horizontal ? a : sw.x0,
        x1: horizontal ? b : sw.x1,
        z0: horizontal ? sw.z0 : a,
        z1: horizontal ? sw.z1 : b,
        lo: a,
        hi: b,
        rampStart: a > lo + 0.05,
        rampEnd: b < hi - 0.05
      });
    }
  }
  return segments;
}

export function createSidewalkElevationLookup(segments = [], roads = []) {
  const cellSize = 16;
  const cells = new Map();
  for (let i = 0; i < segments.length; i++) {
    const s = segments[i];
    const cx0 = Math.floor(s.x0 / cellSize);
    const cx1 = Math.floor(s.x1 / cellSize);
    const cz0 = Math.floor(s.z0 / cellSize);
    const cz1 = Math.floor(s.z1 / cellSize);
    for (let cx = cx0; cx <= cx1; cx++) {
      for (let cz = cz0; cz <= cz1; cz++) {
        const key = cx * 65536 + cz;
        let bucket = cells.get(key);
        if (!bucket) cells.set(key, bucket = []);
        bucket.push(s);
      }
    }
  }

  return function sidewalkElevationAt(x, z) {
    if (!Number.isFinite(x) || !Number.isFinite(z)) return 0;
    for (let i = 0; i < roads.length; i++) {
      const r = roads[i];
      if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return 0;
    }
    const key = Math.floor(x / cellSize) * 65536 + Math.floor(z / cellSize);
    const bucket = cells.get(key);
    if (!bucket) return 0;
    let best = 0;
    for (let i = 0; i < bucket.length; i++) {
      const s = bucket[i];
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const along = s.horizontal ? x : z;
      let lift = SIDEWALK_HEIGHT;
      if (s.rampStart && along - s.lo < SIDEWALK_RAMP) {
        lift = Math.min(lift, SIDEWALK_HEIGHT * Math.max(0, (along - s.lo) / SIDEWALK_RAMP));
      }
      if (s.rampEnd && s.hi - along < SIDEWALK_RAMP) {
        lift = Math.min(lift, SIDEWALK_HEIGHT * Math.max(0, (s.hi - along) / SIDEWALK_RAMP));
      }
      if (lift > best) best = lift;
    }
    return best;
  };
}

function pushQuad(positions, normals, colors, uvs, a, b, c, d, n, colA, uvA, uvB, uvC, uvD, colB = colA, colC = colA, colD = colA) {
  positions.push(
    a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
    a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]
  );
  uvs.push(
    uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1],
    uvA[0], uvA[1], uvC[0], uvC[1], uvD[0], uvD[1]
  );
  colors.push(
    colA[0], colA[1], colA[2], colB[0], colB[1], colB[2], colC[0], colC[1], colC[2],
    colA[0], colA[1], colA[2], colC[0], colC[1], colC[2], colD[0], colD[1], colD[2]
  );
  for (let i = 0; i < 6; i++) {
    normals.push(n[0], n[1], n[2]);
  }
}

function makeRng(seedStart) {
  let seed = seedStart >>> 0 || 1337;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function drawCrack(ctx, bctx, x0, y0, len, angle, depth, rand, maxY) {
  let x = x0, y = y0, a = angle;
  ctx.beginPath();
  bctx.beginPath();
  ctx.moveTo(x, y);
  bctx.moveTo(x, y);
  const segs = 4 + Math.floor(rand() * 4);
  for (let i = 0; i < segs; i++) {
    a += (rand() - 0.5) * 0.9;
    x += Math.cos(a) * (len / segs);
    y = Math.max(2, Math.min(maxY - 2, y + Math.sin(a) * (len / segs)));
    ctx.lineTo(x, y);
    bctx.lineTo(x, y);
    if (depth > 0 && rand() < 0.35) {
      drawCrack(ctx, bctx, x, y, len * 0.45, a + (rand() < 0.5 ? 0.7 : -0.7), depth - 1, rand, maxY);
    }
  }
  ctx.stroke();
  bctx.stroke();
}

export function createZoneSidewalkTextures(THREE, zone, size = 256, anisotropy = 4) {
  if (typeof document === 'undefined' || !document.createElement) return { map: null, bumpMap: null };
  const s = Math.max(128, Math.min(512, size));
  const half = s / 2;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = s;
  colorCanvas.height = s;
  const ctx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = s;
  bumpCanvas.height = s;
  const bctx = bumpCanvas.getContext('2d');
  if (!ctx || !bctx) return { map: null, bumpMap: null };

  const cfg = zoneMaterialConfig(zone);
  const seedOffset = SIDEWALK_ZONES.indexOf(zone) * 9173 + 4219;
  const rand = makeRng(seedOffset);

  // Fondo base diferenciado para superficie superior (0..half) y bordillo (half..s)
  ctx.fillStyle = cfg.baseTop;
  ctx.fillRect(0, 0, s, half);
  ctx.fillStyle = cfg.baseCurb;
  ctx.fillRect(0, half, s, half);

  bctx.fillStyle = '#929292';
  bctx.fillRect(0, 0, s, s);

  // 1. Grano mineral / textura base de concreto/piedra
  const grainDensity = zone === 'central' ? 32 : zone === 'industrial' || zone === 'rural' ? 10 : 14;
  const grainAmp = zone === 'central' ? 14 : zone === 'industrial' || zone === 'rural' ? 34 : 26;
  const specks = Math.round((s * s) / grainDensity);
  for (let i = 0; i < specks; i++) {
    const x = Math.floor(rand() * s);
    const y = Math.floor(rand() * s);
    const d = Math.floor((rand() - 0.5) * grainAmp);
    ctx.fillStyle = d >= 0 ? `rgba(255,255,255,${(d / 160).toFixed(2)})` : `rgba(30,28,24,${(-d / 130).toFixed(2)})`;
    ctx.fillRect(x, y, 2, 2);
    const bv = Math.max(40, Math.min(230, 146 + d * 2));
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 2, 2);
  }

  // 2. Patrón de losetas/adoquines superior (y: 0..half)
  const cols = zone === 'central' ? 2 : zone === 'costa' ? 6 : 4;
  const rows = zone === 'central' ? 1 : zone === 'costa' ? 3 : 2;
  const tileW = s / cols;
  const tileH = half / rows;
  const joint = Math.max(2, Math.round(s / (zone === 'central' ? 140 : 92)));

  // Variación de envejecimiento por loseta
  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      const jitter = (rand() - 0.5) * (zone === 'central' ? 0.05 : 0.16);
      ctx.fillStyle = jitter >= 0 ? `rgba(255,252,245,${jitter.toFixed(2)})` : `rgba(45,40,32,${(-jitter).toFixed(2)})`;
      ctx.fillRect(gx * tileW + joint, gy * tileH + joint, tileW - joint * 2, tileH - joint * 2);
    }
  }

  // Banda sutil de desgaste peatonal por el centro de la acera (paso constante de gente)
  if (zone === 'barrio' || zone === 'costa' || zone === 'industrial') {
    const wearGrad = ctx.createLinearGradient(0, 0, 0, half);
    wearGrad.addColorStop(0, 'rgba(35,32,26,0.14)');
    wearGrad.addColorStop(0.5, zone === 'industrial' ? 'rgba(30,34,40,0.16)' : 'rgba(255,250,238,0.13)');
    wearGrad.addColorStop(1, 'rgba(35,32,26,0.18)');
    ctx.fillStyle = wearGrad;
    ctx.fillRect(0, 0, s, half);
  }

  // Juntas de expansión + bisel en relieve
  ctx.fillStyle = zone === 'central' ? 'rgba(56,189,248,0.22)' : 'rgba(48,46,42,0.48)';
  bctx.fillStyle = '#323232';
  for (let gx = 0; gx <= cols; gx++) {
    const x = Math.round(gx * tileW);
    ctx.fillRect(x, 0, joint, half);
    bctx.fillRect(x, 0, joint, half);
  }
  for (let gy = 0; gy <= rows; gy++) {
    const y = Math.round(gy * tileH);
    ctx.fillRect(0, y, s, joint);
    bctx.fillRect(0, y, s, joint);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  bctx.fillStyle = '#dcdcdc';
  for (let gx = 0; gx < cols; gx++) {
    const x = Math.round(gx * tileW) + joint;
    ctx.fillRect(x, 0, Math.max(1, joint - 1), half);
    bctx.fillRect(x, 0, Math.max(1, joint - 1), half);
  }

  // 3. Deterioro y muestras de uso específicas por zona (superficie superior)
  if (zone === 'barrio') {
    // Parche de cemento fresco gris reparando una loseta rota
    const px = Math.floor(rand() * (s * 0.55)) + s * 0.1;
    const py = Math.floor(rand() * (half * 0.45)) + half * 0.1;
    const pw = tileW * (0.65 + rand() * 0.45);
    const ph = tileH * (0.55 + rand() * 0.4);
    ctx.fillStyle = 'rgba(148,154,162,0.58)';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(55,58,64,0.55)';
    ctx.lineWidth = Math.max(1.5, s / 160);
    ctx.strokeRect(px, py, pw, ph);
    bctx.fillStyle = '#a8a8a8';
    bctx.fillRect(px, py, pw, ph);

    // Grietas ramificadas por raíces/uso
    ctx.strokeStyle = 'rgba(38,34,28,0.68)';
    ctx.lineWidth = Math.max(1.2, s / 190);
    bctx.strokeStyle = '#1d1d1d';
    bctx.lineWidth = Math.max(1.5, s / 170);
    for (let c = 0; c < 4; c++) {
      drawCrack(ctx, bctx, rand() * s, rand() * half, s * 0.22, rand() * Math.PI * 2, 1, rand, half);
    }

    // Manchas oscuras de humedad, charcos y aceite doméstico
    for (let m = 0; m < 5; m++) {
      const mx = rand() * s, my = rand() * half;
      const mr = s * (0.04 + rand() * 0.07);
      const mg = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
      mg.addColorStop(0, 'rgba(42,38,30,0.34)');
      mg.addColorStop(1, 'rgba(42,38,30,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Brotes sutiles de musgo/hierba en juntas húmedas
    ctx.fillStyle = 'rgba(78,112,52,0.52)';
    for (let w = 0; w < 6; w++) {
      const wx = Math.round(Math.floor(rand() * cols) * tileW);
      const wy = rand() * half;
      ctx.fillRect(wx - 1, wy, joint + 2, s * (0.03 + rand() * 0.05));
    }
  } else if (zone === 'industrial') {
    // Manchas oscuras de aceite / diésel y huellas de carga pesada
    for (let m = 0; m < 7; m++) {
      const mx = rand() * s, my = rand() * half;
      const mr = s * (0.05 + rand() * 0.09);
      const mg = ctx.createRadialGradient(mx, my, 1, mx, my, mr);
      mg.addColorStop(0, 'rgba(20,22,26,0.48)');
      mg.addColorStop(1, 'rgba(20,22,26,0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grietas estructurales de carga
    ctx.strokeStyle = 'rgba(28,30,36,0.72)';
    ctx.lineWidth = Math.max(1.4, s / 170);
    bctx.strokeStyle = '#181818';
    bctx.lineWidth = Math.max(1.8, s / 150);
    for (let c = 0; c < 5; c++) {
      drawCrack(ctx, bctx, rand() * s, rand() * half, s * 0.28, rand() * Math.PI * 2, 1, rand, half);
    }
  } else if (zone === 'costa') {
    // Acumulaciones de arena dorada arrastrada por la brisa marina
    for (let d = 0; d < 6; d++) {
      const dx = rand() * s, dy = rand() * half;
      const dr = s * (0.08 + rand() * 0.12);
      const dg = ctx.createRadialGradient(dx, dy, 1, dx, dy, dr);
      dg.addColorStop(0, 'rgba(244,218,154,0.46)');
      dg.addColorStop(1, 'rgba(244,218,154,0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(dx, dy, dr, 0, Math.PI * 2);
      ctx.fill();
    }
    // Blanqueado suave por salitre
    ctx.fillStyle = 'rgba(255,252,244,0.16)';
    for (let g = 0; g < 3; g++) {
      ctx.fillRect(rand() * s, rand() * half, s * 0.18, s * 0.04);
    }
  } else if (zone === 'rural') {
    // Tierra arcillosa y brotes de hierba en juntas y bordes
    for (let t = 0; t < 7; t++) {
      const tx = rand() * s, ty = rand() * half;
      const tr = s * (0.06 + rand() * 0.1);
      const tg = ctx.createRadialGradient(tx, ty, 1, tx, ty, tr);
      tg.addColorStop(0, 'rgba(118,92,58,0.42)');
      tg.addColorStop(1, 'rgba(118,92,58,0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(tx, ty, tr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(72,114,48,0.62)';
    for (let w = 0; w < 10; w++) {
      const wx = rand() * s, wy = rand() * half;
      ctx.fillRect(wx, wy, s * (0.02 + rand() * 0.04), s * (0.015 + rand() * 0.03));
    }
    ctx.strokeStyle = 'rgba(54,44,32,0.65)';
    ctx.lineWidth = Math.max(1.3, s / 180);
    bctx.strokeStyle = '#202020';
    bctx.lineWidth = Math.max(1.6, s / 160);
    for (let c = 0; c < 4; c++) {
      drawCrack(ctx, bctx, rand() * s, rand() * half, s * 0.24, rand() * Math.PI * 2, 1, rand, half);
    }
  } else if (zone === 'central') {
    // Micro-huellas de uso muy sutiles + brillo arquitectónico
    ctx.fillStyle = 'rgba(148,163,184,0.12)';
    ctx.fillRect(0, half * 0.42, s, half * 0.16);
  }

  // 4. Mitad inferior (y: half..s): bloques de bordillo con desgaste, pintura y suciedad en la cuneta
  const curbGrad = ctx.createLinearGradient(0, half, 0, s);
  curbGrad.addColorStop(0, 'rgba(255,255,255,0.28)');
  curbGrad.addColorStop(0.16, 'rgba(235,235,235,0.06)');
  curbGrad.addColorStop(0.7, 'rgba(60,62,68,0.28)');
  curbGrad.addColorStop(1, 'rgba(24,26,30,0.62)');
  ctx.fillStyle = curbGrad;
  ctx.fillRect(0, half, s, half);

  // Detalles de bordillo por zona
  if (zone === 'central') {
    // Filo superior LED cian limpio
    ctx.fillStyle = 'rgba(56,189,248,0.68)';
    ctx.fillRect(0, half, s, Math.max(3, Math.round(s / 64)));
  } else if (zone === 'industrial') {
    // Franjas amarillas/negras desgastadas en la parte superior del bordillo
    const bandH = Math.round(half * 0.34);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(234,179,8,0.62)' : 'rgba(28,30,36,0.55)';
      ctx.fillRect(i * (s / 4), half + 2, s / 4, bandH);
    }
    // Raspaduras sobre la pintura
    ctx.fillStyle = cfg.baseCurb;
    for (let sc = 0; sc < 14; sc++) {
      ctx.fillRect(rand() * s, half + 2 + rand() * bandH, s * 0.03, s * 0.015);
    }
  } else if (zone === 'barrio') {
    // Restos de pintura amarilla vieja y despostillada en el bordillo + salpicaduras oscuras
    ctx.fillStyle = 'rgba(235,190,68,0.34)';
    ctx.fillRect(s * 0.08, half + 2, s * 0.32, Math.round(half * 0.28));
    ctx.fillRect(s * 0.56, half + 2, s * 0.28, Math.round(half * 0.24));
    // Esquinas despostilladas en el bordillo (bump oscuro)
    bctx.fillStyle = '#252525';
    ctx.fillStyle = 'rgba(42,38,32,0.55)';
    for (let ch = 0; ch < 6; ch++) {
      const cx = rand() * s;
      const cw = s * (0.02 + rand() * 0.035);
      ctx.fillRect(cx, half, cw, Math.max(3, s * 0.022));
      bctx.fillRect(cx, half, cw, Math.max(3, s * 0.022));
    }
  } else if (zone === 'costa') {
    // Borde turquesa costero muy sutil + arena acumulada en la base del bordillo
    ctx.fillStyle = 'rgba(34,211,238,0.30)';
    ctx.fillRect(0, half, s, Math.max(2, Math.round(s / 80)));
    ctx.fillStyle = 'rgba(244,216,150,0.38)';
    ctx.fillRect(0, s - Math.round(half * 0.22), s, Math.round(half * 0.22));
  } else if (zone === 'rural') {
    // Tierra y hierba pegada a la base del bordillo rústico
    ctx.fillStyle = 'rgba(104,82,50,0.48)';
    ctx.fillRect(0, s - Math.round(half * 0.34), s, Math.round(half * 0.34));
    ctx.fillStyle = 'rgba(72,110,48,0.42)';
    for (let g = 0; g < 8; g++) {
      ctx.fillRect(rand() * s, s - Math.round(half * 0.26), s * 0.05, Math.round(half * 0.2));
    }
  }

  // Juntas verticales entre bloques de bordillo
  const curbBlocks = zone === 'central' ? 2 : 4;
  ctx.fillStyle = 'rgba(40,42,48,0.58)';
  bctx.fillStyle = '#262626';
  for (let gx = 0; gx <= curbBlocks; gx++) {
    const x = Math.round(gx * (s / curbBlocks));
    ctx.fillRect(x, half, joint + 1, half);
    bctx.fillRect(x, half, joint + 1, half);
  }
  // Arista superior marcada del bordillo
  bctx.fillStyle = '#f2f2f2';
  bctx.fillRect(0, half, s, Math.max(2, joint));

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = anisotropy;

  return { map, bumpMap };
}

export function createSidewalkRelief(THREE, world, heightAt, options = {}) {
  const roads = Array.isArray(world?.roads) ? world.roads : [];
  const sidewalks = Array.isArray(world?.sidewalks) ? world.sidewalks : [];
  const segments = buildSidewalkSegments(sidewalks, roads);
  const elevationAt = createSidewalkElevationLookup(segments, roads);
  const maxStep = options.mobile ? 12 : 8;

  const buckets = new Map();
  const getBucket = (zone) => {
    let b = buckets.get(zone);
    if (!b) buckets.set(zone, b = { positions: [], normals: [], colors: [], uvs: [] });
    return b;
  };

  for (const s of segments) {
    const len = s.hi - s.lo;
    const nearBorder = isNearZoneBoundary(s.x0, s.x1, s.z0, s.z1);
    const segStep = nearBorder ? Math.min(maxStep, 4) : maxStep;
    const count = Math.max(1, Math.ceil(len / segStep));
    const step = len / count;

    for (let i = 0; i < count; i++) {
      const a0 = s.lo + i * step;
      const a1 = i === count - 1 ? s.hi : s.lo + (i + 1) * step;
      const x0 = s.horizontal ? a0 : s.x0;
      const x1 = s.horizontal ? a1 : s.x1;
      const z0 = s.horizontal ? s.z0 : a0;
      const z1 = s.horizontal ? s.z1 : a1;
      const midX = (x0 + x1) * 0.5;
      const midZ = (z0 + z1) * 0.5;
      const zone = classifySidewalkZone(midX, midZ);
      const bucket = getBucket(zone);

      // Variación determinística sutil por bloque (±3%) + mezcla suave por vértice en fronteras de distrito
      const hash = Math.abs(Math.sin(midX * 12.9898 + midZ * 78.233) * 43758.5453) % 1;
      const jitter = 0.97 + hash * 0.06;
      const c00Top = transitionVertexTint(x0, z0, zone, false, jitter);
      const c10Top = transitionVertexTint(x1, z0, zone, false, jitter);
      const c11Top = transitionVertexTint(x1, z1, zone, false, jitter);
      const c01Top = transitionVertexTint(x0, z1, zone, false, jitter);
      const c00Curb = transitionVertexTint(x0, z0, zone, true, jitter);
      const c10Curb = transitionVertexTint(x1, z0, zone, true, jitter);
      const c11Curb = transitionVertexTint(x1, z1, zone, true, jitter);
      const c01Curb = transitionVertexTint(x0, z1, zone, true, jitter);

      const liftAt = (coord) => {
        let lift = SIDEWALK_HEIGHT;
        if (s.rampStart && coord - s.lo < SIDEWALK_RAMP) {
          lift = Math.min(lift, Math.max(0.015, SIDEWALK_HEIGHT * ((coord - s.lo) / SIDEWALK_RAMP)));
        }
        if (s.rampEnd && s.hi - coord < SIDEWALK_RAMP) {
          lift = Math.min(lift, Math.max(0.015, SIDEWALK_HEIGHT * ((s.hi - coord) / SIDEWALK_RAMP)));
        }
        return lift;
      };

      const l0 = liftAt(a0);
      const l1 = liftAt(a1);
      const y00g = heightAt(x0, z0);
      const y10g = heightAt(x1, z0);
      const y11g = heightAt(x1, z1);
      const y01g = heightAt(x0, z1);

      const y00 = y00g + l0;
      const y10 = y10g + (s.horizontal ? l1 : l0);
      const y11 = y11g + l1;
      const y01 = y01g + (s.horizontal ? l0 : l1);

      const b00 = y00g - SIDEWALK_SKIRT;
      const b10 = y10g - SIDEWALK_SKIRT;
      const b11 = y11g - SIDEWALK_SKIRT;
      const b01 = y01g - SIDEWALK_SKIRT;

      const uScale = zone === 'central' ? 3.8 : 3.2;
      const u0 = (s.horizontal ? x0 : z0) / uScale;
      const u1 = (s.horizontal ? x1 : z1) / uScale;
      const vTop0 = 0.52;
      const vTop1 = 0.98;
      if (s.horizontal) {
        pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
          [x0, y00, z0], [x0, y01, z1], [x1, y11, z1], [x1, y10, z0],
          [0, 1, 0], c00Top,
          [u0, vTop0], [u0, vTop1], [u1, vTop1], [u1, vTop0],
          c01Top, c11Top, c10Top);
      } else {
        pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
          [x0, y00, z0], [x0, y01, z1], [x1, y11, z1], [x1, y10, z0],
          [0, 1, 0], c00Top,
          [u0, vTop0], [u1, vTop0], [u1, vTop1], [u0, vTop1],
          c01Top, c11Top, c10Top);
      }

      const vCurbBot = 0.02;
      const vCurbTop = 0.48;
      const ux0 = x0 / uScale, ux1 = x1 / uScale;
      const uz0 = z0 / uScale, uz1 = z1 / uScale;

      pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
        [x0, b00, z0], [x0, y00, z0], [x1, y10, z0], [x1, b10, z0],
        [0, 0, -1], c00Curb,
        [ux0, vCurbBot], [ux0, vCurbTop], [ux1, vCurbTop], [ux1, vCurbBot],
        c00Curb, c10Curb, c10Curb);
      pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
        [x1, b11, z1], [x1, y11, z1], [x0, y01, z1], [x0, b01, z1],
        [0, 0, 1], c11Curb,
        [ux1, vCurbBot], [ux1, vCurbTop], [ux0, vCurbTop], [ux0, vCurbBot],
        c11Curb, c01Curb, c01Curb);
      pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
        [x0, b01, z1], [x0, y01, z1], [x0, y00, z0], [x0, b00, z0],
        [-1, 0, 0], c01Curb,
        [uz1, vCurbBot], [uz1, vCurbTop], [uz0, vCurbTop], [uz0, vCurbBot],
        c01Curb, c00Curb, c00Curb);
      pushQuad(bucket.positions, bucket.normals, bucket.colors, bucket.uvs,
        [x1, b10, z0], [x1, y10, z0], [x1, y11, z1], [x1, b11, z1],
        [1, 0, 0], c10Curb,
        [uz0, vCurbBot], [uz0, vCurbTop], [uz1, vCurbTop], [uz1, vCurbBot],
        c10Curb, c11Curb, c11Curb);
    }
  }

  const root = new THREE.Group();
  root.name = 'sidewalk-relief-3d';
  const texSize = options.textureSize || (options.mobile ? 256 : 512);
  const anisotropy = options.anisotropy || 4;
  const zoneTextures = {};

  for (const [zone, bucket] of buckets.entries()) {
    if (!bucket.positions.length) continue;
    const cfg = zoneMaterialConfig(zone);
    const textures = createZoneSidewalkTextures(THREE, zone, texSize, anisotropy);
    zoneTextures[zone] = textures;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(bucket.positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(bucket.normals, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(bucket.colors, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(bucket.uvs, 2));
    const mat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      map: textures.map || null,
      bumpMap: textures.bumpMap || null,
      bumpScale: cfg.bumpScale,
      shininess: cfg.shininess,
      specular: cfg.specular,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.name = `sidewalk-zone-${zone}`;
    mesh.receiveShadow = true;
    root.add(mesh);
  }

  // Detalles viales en relieve (1 draw call fusionado): reductores de velocidad 3D y rejillas de alcantarilla
  const dPos = [];
  const dNor = [];
  const dCol = [];
  const dUv = [];

  const addBox = (cx, cz, w, d, h, col) => {
    const x0 = cx - w * 0.5, x1 = cx + w * 0.5;
    const z0 = cz - d * 0.5, z1 = cz + d * 0.5;
    const g00 = heightAt(x0, z0), g10 = heightAt(x1, z0), g11 = heightAt(x1, z1), g01 = heightAt(x0, z1);
    const side = [col[0] * 0.72, col[1] * 0.72, col[2] * 0.72];
    pushQuad(dPos, dNor, dCol, dUv, [x0, g00 + h, z0], [x0, g01 + h, z1], [x1, g11 + h, z1], [x1, g10 + h, z0], [0, 1, 0], col, [0, 0.52], [0, 0.98], [0.5, 0.98], [0.5, 0.52]);
    pushQuad(dPos, dNor, dCol, dUv, [x0, g00 - 0.04, z0], [x0, g00 + h, z0], [x1, g10 + h, z0], [x1, g10 - 0.04, z0], [0, 0, -1], side, [0, 0.02], [0, 0.48], [0.5, 0.48], [0.5, 0.02]);
    pushQuad(dPos, dNor, dCol, dUv, [x1, g11 - 0.04, z1], [x1, g11 + h, z1], [x0, g01 + h, z1], [x0, g01 - 0.04, z1], [0, 0, 1], side, [0, 0.02], [0, 0.48], [0.5, 0.48], [0.5, 0.02]);
  };

  for (const bz of [-14, 14]) {
    for (let i = 0; i < 6; i++) {
      const col = i % 2 === 0 ? [0.98, 0.80, 0.22] : [0.16, 0.19, 0.24];
      addBox(-2.5 + i, bz + 0.3, 0.96, 0.65, 0.085, col);
    }
  }
  for (let z = -108; z <= 28; z += 24) {
    if (Math.abs(z) < 6 || Math.abs(z + 76) < 6) continue;
    addBox(3.15, z, 0.55, 0.72, 0.025, [0.22, 0.26, 0.32]);
    addBox(-3.15, z, 0.55, 0.72, 0.025, [0.22, 0.26, 0.32]);
  }

  if (dPos.length) {
    const detailTex = zoneTextures.barrio || Object.values(zoneTextures)[0] || { map: null, bumpMap: null };
    const dGeom = new THREE.BufferGeometry();
    dGeom.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    dGeom.setAttribute('normal', new THREE.Float32BufferAttribute(dNor, 3));
    dGeom.setAttribute('color', new THREE.Float32BufferAttribute(dCol, 3));
    dGeom.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2));
    const dMat = new THREE.MeshPhongMaterial({
      vertexColors: true,
      map: detailTex.map || null,
      bumpMap: detailTex.bumpMap || null,
      bumpScale: 0.024,
      shininess: 18
    });
    const dMesh = new THREE.Mesh(dGeom, dMat);
    dMesh.name = 'street-relief-details';
    root.add(dMesh);
  }

  return {
    root,
    segments,
    elevationAt,
    zones: Array.from(buckets.keys()),
    zoneTextures,
    drawCalls: root.children.length
  };
}
