import {clipSegment, pointInPolygon, buildingSpec} from './alcarrizos-geometry.js';

export const ALC_CELL_SIZE = 2;
export const ZONE_COLORS = {
  residencial:'#73b873', comercial:'#e5b35c', mixto:'#b19bdd',
  industrial:'#a4aeb4', institucional:'#65b9d5', sin_zona:'#768477'
};
export const ZONE_USES = {
  residencial:['residencial','comercial'],
  comercial:['comercial','residencial','institucional'],
  mixto:['residencial','comercial','institucional'],
  industrial:['industrial','infraestructura','comercial'],
  institucional:['institucional','recreativa'],
  sin_zona:[]
};

function boundsOf(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  return {x0:Math.min(...xs), y0, x1:Math.max(...xs), y1, z0:y0, z1:y1};
}
function overlaps(a, b, margin = 0) {
  return a.x0 < b.x1 + margin && a.x1 > b.x0 - margin &&
    a.y0 < b.y1 + margin && a.y1 > b.y0 - margin;
}
function distanceToSegment(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}
function roadNear(x, y, roads) {
  let closest = null, distance = Infinity;
  for (const road of roads) {
    for (let i = 1; i < road.pts.length; i++) {
      const d = distanceToSegment(x, y, road.pts[i - 1], road.pts[i]);
      if (d < distance) { distance = d; closest = road; }
    }
  }
  return {road:closest, distance};
}
function roadHitsBounds(road, bounds, margin = 1) {
  const extra = (road.w || 5) / 2 + margin;
  for (let i = 1; i < road.pts.length; i++) {
    const a = road.pts[i - 1], b = road.pts[i];
    if (clipSegment(a[0], a[1], b[0], b[1], bounds.x0 - extra, bounds.y0 - extra,
      bounds.x1 + extra, bounds.y1 + extra)) return true;
  }
  return false;
}
function rectPoints(bounds) {
  return [[bounds.x0,bounds.y0],[bounds.x1,bounds.y0],
    [bounds.x1,bounds.y1],[bounds.x0,bounds.y1],[bounds.x0,bounds.y0]];
}
function nearestLandmark(x, y, landmarks, pattern, radius) {
  return landmarks.some(item => pattern.test(item.name) && Math.hypot(x - item.x, y - item.y) <= radius);
}

export function inferZone(x, y, road, building, landmarks, hash = 0) {
  const name = building?.name || '';
  if (building?.landuse === 'industrial' ||
      landmarks.some(item => item.zone === 'industrial' && Math.hypot(x - item.x, y - item.y) < 180)) return 'industrial';
  if (/hospital|clínica|clinica|ayuntamiento|ayintamiento|escuela|colegio|policía|policia/i.test(name) ||
      nearestLandmark(x, y, landmarks, /hospital|ayuntamiento|ayintamiento/i, 90)) return 'institucional';
  if (building?.landuse === 'commercial' || building?.landuse === 'retail') return 'comercial';
  if (road && ['primary','secondary'].includes(road.highway)) return 'comercial';
  if (road && ['motorway','trunk','tertiary'].includes(road.highway)) return 'mixto';
  if (name || (!building && hash % 11 === 0)) return 'comercial';
  return 'residencial';
}

export function prepareTerritory(data, cell, size, landmarks = [], zoningOverrides = {}) {
  const parcels = [], newBuildings = [];
  const sourceBuildings = data.buildings.slice();
  const occupied = sourceBuildings.map(b => boundsOf(b.pts));
  const x0 = cell.x * size, y0 = cell.y * size;
  // Huellas existentes: parcelas ocupadas con ID persistente entre sectores.
  for (const building of sourceBuildings) {
    const spec = buildingSpec(building);
    if (Math.floor(spec.x / size) !== cell.x || Math.floor(spec.y / size) !== cell.y) continue;
    const near = roadNear(spec.x, spec.y, data.roads);
    parcels.push({id:`alc_${building.id}`, source:'osm', sector:`${cell.x}_${cell.y}`,
      pts:building.pts, bounds:boundsOf(building.pts),
      zoning:inferZone(spec.x, spec.y, near.distance < 35 ? near.road : null, building, landmarks),
      status:'ocupada', buildingId:building.id, roadId:near.road?.id || '',
      roadAccess:near.distance < 50});
  }
  // Las parcelas nuevas se alinean a la cuadrícula de 2 m y respetan la calzada.
  const target = Math.max(0, 28 - parcels.length);
  let added = 0;
  for (let i = 0; i < data.roads.length && added < target; i++) {
    const road = data.roads[i];
    if (!['residential','service','tertiary'].includes(road.highway)) continue;
    for (let j = 1; j < road.pts.length && added < target; j++) {
      const a = road.pts[j - 1], b = road.pts[j];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 13) continue;
      const hash = Math.abs(Math.floor((a[0] * 13 + a[1] * 7 + b[0] * 3 + b[1] * 17) * 10));
      if (hash % 4 !== 0) continue;
      const nx = -(b[1] - a[1]) / length * (hash % 2 ? 1 : -1);
      const ny = (b[0] - a[0]) / length * (hash % 2 ? 1 : -1);
      const width = 12 + (hash % 3) * 2, depth = 12 + (hash % 2) * 4;
      const distance = (road.w || 5) / 2 + Math.max(width, depth) / 2 + 5;
      const cx = (a[0] + b[0]) / 2 + nx * distance;
      const cy = (a[1] + b[1]) / 2 + ny * distance;
      const bx = Math.round((cx - width / 2) / ALC_CELL_SIZE) * ALC_CELL_SIZE;
      const by = Math.round((cy - depth / 2) / ALC_CELL_SIZE) * ALC_CELL_SIZE;
      const bounds = {x0:bx, y0:by, x1:bx + width, y1:by + depth, z0:by, z1:by + depth};
      if (bounds.x0 < x0 + 2 || bounds.y0 < y0 + 2 || bounds.x1 > x0 + size - 2 || bounds.y1 > y0 + size - 2) continue;
      if (occupied.some(other => overlaps(bounds, other, 2))) continue;
      if (data.roads.some(other => roadHitsBounds(other, bounds))) continue;
      const id = `alc_parcel_${cell.x}_${cell.y}_${i}_${j}`;
      const zoning = inferZone(cx, cy, road, null, landmarks, hash);
      const built = hash % 3 !== 0;
      const parcel = {id, source:'procedural', sector:`${cell.x}_${cell.y}`,
        pts:rectPoints(bounds), bounds, zoning, status:built?'ocupada':'disponible',
        buildingId:built?`alc_building_${cell.x}_${cell.y}_${i}_${j}`:'',
        roadId:road.id || '', roadAccess:true};
      parcels.push(parcel);
      added++;
      occupied.push(bounds);
      if (built) {
        const inner = {x0:bx + 2, y0:by + 2, x1:bx + width - 2, y1:by + depth - 2};
        newBuildings.push({id:parcel.buildingId, name:'', landuse:'procedural', generated:true, pts:rectPoints(inner)});
      }
    }
  }
  for (const parcel of parcels) {
    const override = zoningOverrides[parcel.id];
    if (override && ZONE_USES[override]) parcel.zoning = override;
  }
  data.buildings.push(...newBuildings);
  data.parcels = parcels;
  return data;
}

export function inspectTerritory(x, y, loaded, sectorSize) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const cx = Math.floor(x / ALC_CELL_SIZE), cy = Math.floor(y / ALC_CELL_SIZE);
  const cell = {id:`g_${cx}_${cy}`, cx, cz:cy,
    bounds:{x0:cx * ALC_CELL_SIZE, y0:cy * ALC_CELL_SIZE,
      x1:(cx + 1) * ALC_CELL_SIZE, y1:(cy + 1) * ALC_CELL_SIZE,
      z0:cy * ALC_CELL_SIZE, z1:(cy + 1) * ALC_CELL_SIZE}};
  const sector = `${Math.floor(x / sectorSize)}_${Math.floor(y / sectorSize)}`;
  let parcel = null, building = null, closest = null, roadDistance = Infinity;
  for (const data of loaded.values()) {
    for (const item of data.parcels || []) {
      if (x >= item.bounds.x0 && x < item.bounds.x1 && y >= item.bounds.y0 && y < item.bounds.y1 &&
          pointInPolygon(x, y, item.pts)) parcel = item;
    }
    for (const item of data.buildings) {
      if (pointInPolygon(x, y, item.pts)) { building = item; break; }
    }
    const near = roadNear(x, y, data.roads);
    if (near.distance < roadDistance) { closest = near.road; roadDistance = near.distance; }
  }
  const onRoad = closest && roadDistance <= (closest.w || 5) / 2;
  const terrain = building ? 'edificio' : onRoad ? 'carretera' : parcel ? 'parcela' : 'libre';
  const zoning = parcel?.zoning || (roadDistance < 35 ? inferZone(x, y, closest, null, []) : 'sin_zona');
  return {cell, sector, layer:'suelo', terrain, zoning,
    parcel:parcel ? {id:parcel.id, status:parcel.status, zoning:parcel.zoning,
      buildingId:parcel.buildingId, roadAccess:parcel.roadAccess} : null,
    buildingId:building?.id || '', roadId:onRoad ? closest.id || '' : ''};
}

export function canBuildOnParcel(parcel, x, y, width, depth, category = 'residencial') {
  if (!parcel) return {ok:false, reason:'No hay parcela en esta celda.'};
  if (parcel.status !== 'disponible') return {ok:false, reason:'La parcela está ocupada.'};
  if (!parcel.roadAccess) return {ok:false, reason:'La parcela no tiene acceso vial.'};
  if (!(ZONE_USES[parcel.zoning] || []).includes(category)) return {ok:false, reason:`Uso ${category} no permitido en zona ${parcel.zoning}.`};
  if (![x, y, width, depth].every(Number.isFinite) || width <= 0 || depth <= 0) return {ok:false, reason:'Medidas inválidas.'};
  const b = {x0:x - width / 2, x1:x + width / 2, y0:y - depth / 2, y1:y + depth / 2};
  if ([b.x0,b.x1,b.y0,b.y1].some(v => v % ALC_CELL_SIZE !== 0)) return {ok:false, reason:'La obra no está alineada a celdas de 2 m.'};
  if (b.x0 < parcel.bounds.x0 || b.x1 > parcel.bounds.x1 || b.y0 < parcel.bounds.y0 || b.y1 > parcel.bounds.y1)
    return {ok:false, reason:'La obra excede la parcela.'};
  return {ok:true, parcelId:parcel.id, zoning:parcel.zoning};
}
