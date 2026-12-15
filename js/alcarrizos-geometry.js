// Geometría y reglas territoriales compartidas por el visor y el renderizador.
export function clipSegment(ax, ay, bx, by, x0, y0, x1, y1) {
  const dx = bx - ax, dy = by - ay;
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    if (t0 > t1) return null;
  }
  return [ax + dx * t0, ay + dy * t0, ax + dx * t1, ay + dy * t1];
}

export function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i], b = points[j];
    if ((a[1] > y) !== (b[1] > y) &&
        x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

export function buildingSpec(building) {
  const points = building.pts;
  const center = points.reduce((sum, p) => [sum[0] + p[0], sum[1] + p[1]], [0, 0]);
  const count = points.length;
  const x = center[0] / count, y = center[1] / count;
  const hash = Math.abs(Math.floor(x * 31 + y * 17 + count * 97));
  const colors = ['#c8a282', '#b89478', '#d2b991', '#aaa18f', '#dbba99', '#bcb4a3'];
  return {x, y, height:building.generated ? 3 + hash % 3 : 3.3 + (hash % 4) * 1.25 + (building.name ? 1.8 : 0),
    wall:colors[hash % colors.length], roof:hash % 3 === 0 ? '#a65e4d' : '#615e58'};
}

function boxOf(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function overlaps(a, b, margin = 0) {
  return a[0] < b[2] + margin && a[2] > b[0] - margin &&
    a[1] < b[3] + margin && a[3] > b[1] - margin;
}
function distanceToSegment(x, y, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
}

// Completa calles sin huellas OSM con viviendas ficticias y estables por coordenada.
export function proceduralBuildings(data, cell, size) {
  const result = [], boxes = data.buildings.map(b => boxOf(b.pts));
  const limit = Math.max(0, 28 - data.buildings.length);
  const x0 = cell.x * size, y0 = cell.y * size;
  for (let i = 0; i < data.roads.length && result.length < limit; i++) {
    const road = data.roads[i];
    if (!['residential', 'service', 'tertiary'].includes(road.highway)) continue;
    for (let j = 1; j < road.pts.length && result.length < limit; j++) {
      const a = road.pts[j - 1], b = road.pts[j];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (length < 12) continue;
      const hash = Math.abs(Math.floor((a[0] * 13 + a[1] * 7 + b[0] * 3 + b[1] * 17) * 10));
      if (hash % 5 !== 0) continue;
      const ux = (b[0] - a[0]) / length, uy = (b[1] - a[1]) / length;
      const side = hash % 2 ? 1 : -1, nx = -uy * side, ny = ux * side;
      const width = 8 + hash % 5, depth = 7 + hash % 3;
      const offset = (road.w || 5) / 2 + depth / 2 + 3;
      const cx = (a[0] + b[0]) / 2 + nx * offset;
      const cy = (a[1] + b[1]) / 2 + ny * offset;
      if (cx < x0 + 15 || cy < y0 + 15 || cx > x0 + size - 15 || cy > y0 + size - 15) continue;
      const points = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]) =>
        [cx + ux * u * width / 2 + nx * v * depth / 2,
         cy + uy * u * width / 2 + ny * v * depth / 2]);
      points.push(points[0]);
      const box = boxOf(points);
      if (boxes.some(other => overlaps(box, other, 3))) continue;
      if (data.roads.some(other => other.pts.slice(1).some((end, k) =>
        distanceToSegment(cx, cy, other.pts[k], end) < (other.w || 5) / 2 + depth / 2 + 1))) continue;
      result.push({name:'', landuse:'procedural', generated:true, pts:points});
      boxes.push(box);
    }
  }
  return result;
}
