// Estado del mundo experimental dentro del mismo guardado de Isla Cero.
export const NPCS = [
  {id:'dani', name:'Dani', role:'Mensajero', x:2896.2, y:1867.8, color:'#ffbf69'},
  {id:'lia', name:'Lía', role:'Trabajadora del hospital', x:670.1, y:1486.3, color:'#83d4e6'},
  {id:'sol', name:'Sol', role:'Comerciante', x:1170.8, y:2029.9, color:'#ec91b1'},
  {id:'mara', name:'Mara', role:'Vecina', x:2295.1, y:1930.0, color:'#c7a0e8'},
  {id:'tino', name:'Tino', role:'Conductor', x:5197.3, y:2300.6, color:'#a2d59d'}
];

export function readGame(storage) {
  try {
    const saved = JSON.parse(storage.getItem('islacero2') || 'null');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
  } catch (_) {}
  return {saveVersion:2, m:30, h:75, e:80, hon:{g:0,p:0,c:0,m:0,k:0}, gigs:0};
}

export function createWorld(saved) {
  const source = saved && typeof saved === 'object' ? saved : {};
  const npc = {};
  for (const def of NPCS) {
    const old = source.version >= 2 ? source.npc?.[def.id] || {} : {};
    npc[def.id] = {
      x:Number.isFinite(old.x) ? old.x : def.x + 6,
      y:Number.isFinite(old.y) ? old.y : def.y + 6,
      targetX:Number.isFinite(old.targetX) ? old.targetX : def.x,
      targetY:Number.isFinite(old.targetY) ? old.targetY : def.y
    };
  }
  return {
    version:3,
    x:Number.isFinite(source.x) ? source.x : 2896.2,
    y:Number.isFinite(source.y) ? source.y : 1867.8,
    task:['to_hospital','to_american'].includes(source.task) ? source.task : null,
    completed:source.completed && typeof source.completed === 'object' ? source.completed : {},
    zoningOverrides:source.zoningOverrides && typeof source.zoningOverrides === 'object' ? source.zoningOverrides : {},
    npc
  };
}

export function saveWorld(storage, world) {
  const latest = readGame(storage);
  latest.alcarrizos = world;
  storage.setItem('islacero2', JSON.stringify(latest));
  return latest;
}

export function finishMission(storage, world, id, reward) {
  const latest = readGame(storage);
  const previous = latest.alcarrizos?.completed || {};
  if (previous[id]) {
    world.completed[id] = true;
    world.task = null;
    return {awarded:false, game:latest};
  }
  world.completed[id] = true;
  world.task = null;
  latest.alcarrizos = world;
  latest.m = Math.round(((Number(latest.m) || 0) + reward) * 100) / 100;
  latest.gigs = (Number(latest.gigs) || 0) + 1;
  latest.hon = {...latest.hon, g:(Number(latest.hon?.g) || 0) + 2};
  latest.news = Array.isArray(latest.news) ? latest.news : [];
  latest.news.unshift(`Completaste un encargo en Los Alcarrizos (+PC$${reward * 100}).`);
  latest.news = latest.news.slice(0, 40);
  storage.setItem('islacero2', JSON.stringify(latest));
  return {awarded:true, game:latest};
}

export function updateNpcs(world, player, dt) {
  for (const def of NPCS) {
    if (Math.hypot(def.x - player.x, def.y - player.y) > 650) continue;
    const npc = world.npc[def.id];
    const dx = npc.targetX - npc.x, dy = npc.targetY - npc.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 0.8) {
      npc.targetX = def.x + (Math.random() - 0.5) * 18;
      npc.targetY = def.y + (Math.random() - 0.5) * 18;
    } else {
      const step = Math.min(distance, dt * 1.2);
      npc.x += dx / distance * step;
      npc.y += dy / distance * step;
    }
  }
}

export function nearbyNpc(world, player) {
  let found = null, best = 17;
  for (const def of NPCS) {
    const npc = world.npc[def.id];
    const distance = Math.hypot(npc.x - player.x, npc.y - player.y);
    if (distance < best) { found = def; best = distance; }
  }
  return found;
}

export function missionLabel(world) {
  if (world.task === 'to_hospital') return 'Encargo: lleva el paquete de Dani a Lía, en el hospital.';
  if (world.task === 'to_american') return 'Encargo: lleva la receta de Lía a Sol, en Los Americanos.';
  if (world.completed.to_american) return 'Encargos de Los Alcarrizos completados.';
  return 'Habla con Dani en Puente Blanco para comenzar un encargo.';
}
