import {NPCS, readGame, createWorld, saveWorld, finishMission, updateNpcs, nearbyNpc, missionLabel} from './alcarrizos-world.js';
import {pointInPolygon} from './alcarrizos-geometry.js';
import {prepareTerritory, inspectTerritory, ZONE_COLORS} from './alcarrizos-territory.js';
import {createAlcarrizos3D} from './alcarrizos-3d.js';

const canvas = document.getElementById('map');
const ctx = canvas.getContext('2d');
const worldCanvas = document.getElementById('world3d');
const place = document.getElementById('place');
const status = document.getElementById('status');
const curtain = document.getElementById('curtain');
const places = document.getElementById('places');
const stats = document.getElementById('stats');
const mission = document.getElementById('mission');
const territoryLabel = document.getElementById('territory');
const talk = document.getElementById('talk');
const talkText = document.getElementById('talkText');
const talkActions = document.getElementById('talkActions');
let game = readGame(localStorage);
const world = createWorld(game.alcarrizos);
const manifest = await fetch('mapa_alcarrizos/sectores/manifest.json').then(r => {
  if (!r.ok) throw new Error('No se encontró el mapa sectorizado. Ejecuta python mapa_alcarrizos/sectorizar_mapa.py');
  return r.json();
}).catch(error => { status.textContent = error.message; throw error; });
let view = null;
try { view = createAlcarrizos3D(worldCanvas, manifest); }
catch (error) {
  worldCanvas.style.display = 'none';
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:auto';
  status.textContent = `Vista 3D no disponible: ${error.message}. Se muestra el mapa 2D.`;
}

const available = new Set(manifest.available);
const loaded = new Map();
const pending = new Map();
const keys = new Set();
const touch = new Set();
const player = {x: Math.max(0, Math.min(manifest.width - 1, world.x)), y: Math.max(0, Math.min(manifest.height - 1, world.y))};
let zoom = 1.8;
let last = performance.now();
let lastSave = 0;
let lastMini = 0;
let yaw = 0;
let driving = false;
let showZoning = false;
let loadedRevision = 0;
let inspectionKey = '';
let inspection = null;
let busy = false;
let sector = cellOf(player.x, player.y);
let viewWidth = 0, viewHeight = 0;

function cellOf(x, y) {
  return {
    x: Math.max(0, Math.min(manifest.columns - 1, Math.floor(x / manifest.sectorSize))),
    y: Math.max(0, Math.min(manifest.rows - 1, Math.floor(y / manifest.sectorSize)))
  };
}
function idOf(cell) { return `${cell.x}_${cell.y}`; }
function sectorAt(x, y) { return `${x + 1} · ${y + 1}`; }

function persist() {
  world.x = player.x;
  world.y = player.y;
  try { game = saveWorld(localStorage, world); lastSave = performance.now(); }
  catch (error) { status.textContent = `No se pudo guardar: ${error.message}`; }
}
function closeTalk() { talk.hidden = true; }
function showTalk(message, actions = []) {
  talkText.textContent = message;
  talkActions.replaceChildren();
  for (const [label, action] of [...actions, ['Cerrar', closeTalk]]) {
    const button = document.createElement('button');
    button.textContent = label;
    button.addEventListener('click', action);
    talkActions.append(button);
  }
  talk.hidden = false;
}
function startTask(id, message) {
  world.task = id;
  persist();
  showTalk(message);
}
function completeTask(id, amount, message) {
  world.x = player.x;
  world.y = player.y;
  const result = finishMission(localStorage, world, id, amount);
  game = result.game;
  showTalk(result.awarded ? `${message} Recibes PC$${amount * 100}.` : 'Este encargo ya fue pagado.');
}
function interact() {
  if (busy) return;
  if (!talk.hidden) { closeTalk(); return; }
  const npc = nearbyNpc(world, player);
  if (!npc) { status.textContent = 'Acércate a una persona para hablar.'; return; }
  if (npc.id === 'dani' && !world.completed.to_hospital && !world.task) {
    showTalk('Dani: «Necesito que lleves este paquete a Lía, junto al hospital. Te pago al entregarlo.»',
      [['Aceptar encargo', () => startTask('to_hospital', 'Dani te entrega el paquete. Busca a Lía en el hospital. Sobre el mapa verás el destino marcado.')]]);
  } else if (npc.id === 'lia' && world.task === 'to_hospital') {
    completeTask('to_hospital', 45, 'Lía recibe el paquete de Dani.');
  } else if (npc.id === 'lia' && world.completed.to_hospital && !world.completed.to_american && !world.task) {
    showTalk('Lía: «¿Puedes llevar esta receta a Sol en Los Americanos? Te compensaré.»',
      [['Aceptar encargo', () => startTask('to_american', 'Lía te entrega la receta. Busca a Sol en Los Americanos.')]]);
  } else if (npc.id === 'sol' && world.task === 'to_american') {
    completeTask('to_american', 32, 'Sol recibe la receta de Lía.');
  } else {
    showTalk(`${npc.name}, ${npc.role}: «Por aquí siempre hay movimiento. Nos vemos por el barrio.»`);
  }
}

async function loadCell(cell) {
  const id = idOf(cell);
  if (!available.has(id)) return null;
  if (loaded.has(id)) return loaded.get(id);
  if (pending.has(id)) return pending.get(id);
  const job = fetch(`mapa_alcarrizos/sectores/${id}.json`)
    .then(r => { if (!r.ok) throw new Error(`Error al cargar el sector ${id}`); return r.json(); })
    .then(data => {
      prepareTerritory(data, cell, manifest.sectorSize,
        [...manifest.landmarks, ...(manifest.zoneSeeds || [])], world.zoningOverrides);
      loaded.set(id, data); pending.delete(id);
      if (!busy && (Math.abs(cell.x - sector.x) > 1 || Math.abs(cell.y - sector.y) > 1)) loaded.delete(id);
      loadedRevision++;
      return data;
    })
    .catch(error => { pending.delete(id); status.textContent = error.message; throw error; });
  pending.set(id, job);
  return job;
}

function loadNeighbors(center) {
  for (let y = center.y - 1; y <= center.y + 1; y++) {
    for (let x = center.x - 1; x <= center.x + 1; x++) {
      if (x < 0 || y < 0 || x >= manifest.columns || y >= manifest.rows) continue;
      loadCell({x, y}).then(data => {
        if (view && data && Math.abs(x - sector.x) <= 1 && Math.abs(y - sector.y) <= 1) view.addSector({x, y}, data);
      }).catch(() => {});
    }
  }
  pruneLoaded(center);
  if (view) view.trim(center);
}

function pruneLoaded(center) {
  for (const id of loaded.keys()) {
    const [x, y] = id.split('_').map(Number);
    if (Math.abs(x - center.x) > 1 || Math.abs(y - center.y) > 1) { loaded.delete(id); loadedRevision++; }
  }
}

async function enterSector(next, target) {
  busy = true;
  curtain.classList.add('visible');
  try {
    const data = await loadCell(next);
    if (view && data) view.addSector(next, data);
    await new Promise(resolve => setTimeout(resolve, 220));
    sector = next;
    player.x = target.x;
    player.y = target.y;
    loadNeighbors(next);
    persist();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    curtain.classList.remove('visible');
    busy = false;
    pruneLoaded(sector);
  }
}

function moveTo(x, y) {
  const target = {
    x: Math.max(0, Math.min(manifest.width - 1, x)),
    y: Math.max(0, Math.min(manifest.height - 1, y))
  };
  if (isBlocked(target.x, target.y) && !isBlocked(player.x, player.y)) return;
  const next = cellOf(target.x, target.y);
  if (next.x !== sector.x || next.y !== sector.y) enterSector(next, target);
  else Object.assign(player, target);
}

function isBlocked(x, y) {
  for (const data of loaded.values()) {
    for (const building of data.buildings) {
      if (pointInPolygon(x, y, building.pts)) return true;
    }
  }
  return false;
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  viewWidth = rect.width;
  viewHeight = rect.height;
  canvas.width = Math.floor(viewWidth * dpr);
  canvas.height = Math.floor(viewHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (view) view.resize();
}
addEventListener('resize', resize);
resize();

function roadColor(type) {
  if (type === 'motorway' || type === 'trunk') return '#dfa868';
  if (type === 'primary' || type === 'secondary') return '#d6c7a2';
  return '#9caa9b';
}
function drawPath(points, close = false) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  if (close) ctx.closePath();
}
function drawSector(cell, data) {
  const x = cell.x * manifest.sectorSize;
  const y = cell.y * manifest.sectorSize;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, Math.min(manifest.sectorSize, manifest.width - x), Math.min(manifest.sectorSize, manifest.height - y));
  ctx.clip();
  ctx.fillStyle = '#2f493d';
  ctx.fillRect(x, y, manifest.sectorSize, manifest.sectorSize);
  for (const road of data.roads) {
    drawPath(road.pts);
    ctx.lineWidth = Math.max(4, road.w || 4) + 2;
    ctx.strokeStyle = '#25352f';
    ctx.stroke();
    ctx.lineWidth = Math.max(4, road.w || 4);
    ctx.strokeStyle = roadColor(road.highway);
    ctx.stroke();
  }
  if (showZoning) for (const parcel of data.parcels || []) {
    drawPath(parcel.pts, true);
    ctx.fillStyle = ZONE_COLORS[parcel.zoning] || ZONE_COLORS.sin_zona;
    ctx.globalAlpha = .25; ctx.fill();
    ctx.globalAlpha = .9; ctx.lineWidth = parcel.status === 'disponible' ? 1.8 : .7; ctx.strokeStyle = ctx.fillStyle; ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#9c7962';
  ctx.strokeStyle = '#573e35';
  ctx.lineWidth = 1;
  for (const building of data.buildings) {
    drawPath(building.pts, true);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function draw() {
  ctx.fillStyle = '#1b302b';
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.save();
  ctx.translate(viewWidth / 2, viewHeight / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-player.x, -player.y);
  for (let y = sector.y - 1; y <= sector.y + 1; y++) {
    for (let x = sector.x - 1; x <= sector.x + 1; x++) {
      if ((x + 1) * manifest.sectorSize < player.x - viewWidth / (2 * zoom) ||
          x * manifest.sectorSize > player.x + viewWidth / (2 * zoom) ||
          (y + 1) * manifest.sectorSize < player.y - viewHeight / (2 * zoom) ||
          y * manifest.sectorSize > player.y + viewHeight / (2 * zoom)) continue;
      const data = loaded.get(`${x}_${y}`);
      if (data) drawSector({x, y}, data);
    }
  }
  for (const landmark of manifest.landmarks) {
    if (Math.abs(landmark.x - player.x) > viewWidth / zoom || Math.abs(landmark.y - player.y) > viewHeight / zoom) continue;
    ctx.fillStyle = '#ffd37c';
    ctx.beginPath(); ctx.arc(landmark.x, landmark.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '12px system-ui';
    ctx.fillText(landmark.name, landmark.x + 8, landmark.y - 7);
  }
  const target = world.task === 'to_hospital' ? NPCS.find(n => n.id === 'lia')
    : world.task === 'to_american' ? NPCS.find(n => n.id === 'sol') : null;
  if (target) {
    ctx.strokeStyle = '#ffe174'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(target.x, target.y, 13, 0, Math.PI * 2); ctx.stroke();
  }
  for (const def of NPCS) {
    const npc = world.npc[def.id];
    if (Math.abs(npc.x - player.x) > viewWidth / zoom || Math.abs(npc.y - player.y) > viewHeight / zoom) continue;
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#152525'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(npc.x, npc.y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 11px system-ui'; ctx.fillStyle = '#fff7e3';
    ctx.fillText(def.name, npc.x + 8, npc.y + 4);
  }
  if (showZoning && inspection) {
    const b = inspection.cell.bounds;
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#fff';
    ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
  }
  ctx.restore();
  ctx.fillStyle = '#fff3d4';
  ctx.strokeStyle = '#2b302a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(viewWidth / 2, viewHeight / 2, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ef704e';
  ctx.beginPath(); ctx.arc(viewWidth / 2, viewHeight / 2, 3.5, 0, Math.PI * 2); ctx.fill();
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (!busy) {
    if (keys.has('q')) yaw -= dt * 1.5;
    if (keys.has('r')) yaw += dt * 1.5;
    const left = keys.has('a') || keys.has('arrowleft') || touch.has('left');
    const right = keys.has('d') || keys.has('arrowright') || touch.has('right');
    const up = keys.has('w') || keys.has('arrowup') || touch.has('up');
    const down = keys.has('s') || keys.has('arrowdown') || touch.has('down');
    let dx = Number(right) - Number(left), dy = Number(down) - Number(up);
    if ((dx || dy) && talk.hidden) {
      const speed = driving ? 27 : keys.has('shift') ? 11 : 6.5;
      const length = Math.hypot(dx, dy);
      const forward = -dy / length, side = dx / length;
      const mx = side * Math.cos(yaw) + forward * Math.sin(yaw);
      const my = -side * Math.sin(yaw) + forward * Math.cos(yaw);
      moveTo(player.x + mx * speed * dt, player.y + my * speed * dt);
    }
    updateNpcs(world, player, dt);
    if (now - lastSave > 5000) persist();
  }
  const closest = manifest.landmarks.reduce((best, item) =>
    Math.hypot(item.x - player.x, item.y - player.y) < Math.hypot(best.x - player.x, best.y - player.y) ? item : best,
    manifest.landmarks[0]);
  place.textContent = `${closest.name} · sector ${sectorAt(sector.x, sector.y)}`;
  if (!busy) status.textContent = `${loaded.size} sectores en memoria · posición ${Math.round(player.x)}, ${Math.round(player.y)}`;
  const near = nearbyNpc(world, player);
  if (near && !busy) status.textContent += ` · E: hablar con ${near.name}`;
  stats.textContent = `${game.playerName || 'Alex'} · PC$${Math.round((Number(game.m) || 0) * 100).toLocaleString('es-DO')} · ${Number(game.gigs) || 0} encargos`;
  const destination = world.task === 'to_hospital' ? NPCS.find(n => n.id === 'lia')
    : world.task === 'to_american' ? NPCS.find(n => n.id === 'sol') : null;
  mission.textContent = missionLabel(world) + (destination ? ` (${Math.round(Math.hypot(destination.x - player.x, destination.y - player.y))} m)` : '');
  const key = `${Math.floor(player.x / 2)}_${Math.floor(player.y / 2)}_${loadedRevision}`;
  if (key !== inspectionKey) {
    inspection = inspectTerritory(player.x, player.y, loaded, manifest.sectorSize);
    inspectionKey = key;
  }
  if (inspection) territoryLabel.textContent = `Celda ${inspection.cell.id} · ${inspection.terrain} · zona ${inspection.zoning}${inspection.parcel ? ` · parcela ${inspection.parcel.id} (${inspection.parcel.status})` : ''}`;
  if (view) view.render(player, world, yaw, driving, now);
  if (now - lastMini > 120) { draw(); lastMini = now; }
  requestAnimationFrame(frame);
}

addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (key === 'e' && !e.repeat) interact();
  if (key === 'v' && !e.repeat) toggleVehicle();
  if (key === 'p' && !e.repeat) toggleZoning();
  if (key === 'escape') closeTalk();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
  keys.add(key);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => { keys.clear(); touch.clear(); });
addEventListener('pagehide', persist);
document.getElementById('interactButton').addEventListener('click', interact);
const vehicleButton = document.getElementById('vehicleButton');
const zoningButton = document.getElementById('zoningButton');
function toggleZoning() {
  showZoning = !showZoning;
  if (view) view.setZoningVisible(showZoning);
  zoningButton.textContent = showZoning ? 'Ocultar parcelas y zonas · P' : 'Mostrar parcelas y zonas · P';
}
zoningButton.addEventListener('click', toggleZoning);
function toggleVehicle() {
  driving = !driving;
  vehicleButton.textContent = driving ? '🚗 Conduciendo · V' : '🚶 A pie · V';
}
vehicleButton.addEventListener('click', toggleVehicle);
function handleWheel(e) {
  e.preventDefault();
  if (view) view.zoom(e.deltaY > 0 ? 1.1 : 0.9);
  else zoom = Math.max(0.7, Math.min(4, zoom * (e.deltaY > 0 ? 0.9 : 1.1)));
}
worldCanvas.addEventListener('wheel', handleWheel, {passive: false});
canvas.addEventListener('wheel', handleWheel, {passive: false});
let dragX = null;
worldCanvas.addEventListener('pointerdown', e => { dragX = e.clientX; worldCanvas.setPointerCapture(e.pointerId); });
worldCanvas.addEventListener('pointermove', e => {
  if (dragX === null) return;
  yaw -= (e.clientX - dragX) * 0.006;
  dragX = e.clientX;
});
worldCanvas.addEventListener('pointerup', () => { dragX = null; });
worldCanvas.addEventListener('pointercancel', () => { dragX = null; });
for (const button of document.querySelectorAll('[data-dir]')) {
  const dir = button.dataset.dir;
  button.addEventListener('pointerdown', e => { e.preventDefault(); button.setPointerCapture(e.pointerId); touch.add(dir); });
  button.addEventListener('pointerup', () => touch.delete(dir));
  button.addEventListener('pointercancel', () => touch.delete(dir));
}
for (const landmark of manifest.landmarks.filter(item => !item.name.includes('Emergencia')).slice(0, 7)) {
  const button = document.createElement('button');
  button.textContent = landmark.name;
  button.addEventListener('click', () => {
    if (busy) return;
    const target = {x: landmark.x, y: landmark.y};
    const next = cellOf(target.x, target.y);
    if (next.x !== sector.x || next.y !== sector.y) enterSector(next, target);
    else Object.assign(player, target);
  });
  places.append(button);
}

const initialData = await loadCell(sector);
if (view && initialData) view.addSector(sector, initialData);
loadNeighbors(sector);
persist();
requestAnimationFrame(frame);
