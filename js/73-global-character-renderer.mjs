import * as THREE from '../vendor/three/package/build/three.module.js';

const CARD_WIDTH = 224;
const CARD_HEIGHT = 192;
const MAX_TRACKED_ACTORS = 2000;
const STALE_FRAMES = 180;
const ANIMATED_ACTIONS = new Set([
  'fall', 'down', 'sleep', 'walk', 'run', 'swim', 'talk', 'wave', 'argue', 'dance', 'hammer',
  'sweep', 'carry', 'ride', 'crouch', 'tired', 'cheer', 'handshake', 'eat', 'drink', 'toilet',
  'sit_chair', 'sit_floor', 'push', 'breathe', 'look_around', 'sniff_armpit', 'hot', 'cold',
  'bad_smell', 'punch', 'hit', 'block', 'dodge', 'dazed', 'panic', 'interact', 'use', 'give',
  'receive', 'think', 'doubt', 'cook', 'wash', 'shower', 'wrench'
]);

function actorDetails(identity) {
  if (identity && typeof identity === 'object' && 'actor' in identity) {
    return {
      actor: identity.actor,
      id: identity.id,
      role: identity.role,
      appearanceVersion: identity.appearanceVersion,
      spatial: identity.spatial
    };
  }
  return {
    actor: identity, id: undefined, role: undefined,
    appearanceVersion: undefined, spatial: undefined
  };
}

function positionOf(actor) {
  if (!actor || typeof actor !== 'object') return null;
  const x = Number.isFinite(actor.worldX) ? actor.worldX
    : Number.isFinite(actor.px) ? actor.px : actor.x;
  const z = Number.isFinite(actor.worldZ) ? actor.worldZ
    : Number.isFinite(actor.pz) ? actor.pz : actor.z;
  return Number.isFinite(x) && Number.isFinite(z) ? { x, z } : null;
}

function stateKey(identity, args) {
  const { actor, role } = actorDetails(identity);
  const state = [
    args[0], args[4], args[5], args[6], args[8], args[9],
    args[10], args[11], args[12], args[13], role,
    actor && actor.appearanceVersion,
    actor && actor.clothesDirty,
    actorDetails(identity).appearanceVersion,
  ];
  return JSON.stringify(state);
}

function lodFor(size, role) {
  if (role === 'player' || size >= 44) return 0;
  if (size >= 27) return 1;
  if (size >= 13) return 2;
  return 3;
}

function repaintInterval(lod, frameRate) {
  const frameMs = frameRate ? 1000 / frameRate : 1000 / 60;
  return Math.max(frameMs, [0, 55, 170, 480][lod]);
}

export function createGlobalCharacterRenderer({
  THREE: three = THREE,
  screenCanvas,
  drawSprite,
  windowRef = window,
  documentRef = document,
  now = () => performance.now(),
  requestFrame = callback => requestAnimationFrame(callback),
  cancelFrame = handle => cancelAnimationFrame(handle),
  rendererFactory = options => new three.WebGLRenderer(options)
}) {
  if (!screenCanvas || typeof drawSprite !== 'function') {
    throw new TypeError('Se requiere el canvas principal y la función de dibujo de personajes.');
  }

  const scene = new three.Scene();
  const camera = new three.OrthographicCamera(0, 1, 1, 0, 0.1, 1000);
  camera.position.z = 100;
  const geometry = new three.PlaneGeometry(1, 1);
  const records = new Map();
  const objectIds = new WeakMap();
  const spatialCells = new Map();
  let renderer = null;
  let overlay = null;
  let rafHandle = 0;
  let nextObjectId = 1;
  let frame = 0;
  let order = 0;
  let width = 0;
  let height = 0;
  let frameRate = 0;
  let lastRender = 0;
  let lastSimulationFrame = now();
  let enabled = false;
  let capturing = false;
  let populationTotal = null;
  let textureUpdates = 0;
  let lastFrameMs = 0;
  let fpsFrames = 0;
  let fpsStarted = now();
  let measuredFps = 0;

  function resolveKey(identity, actor) {
    const details = actorDetails(identity);
    if (details.id !== undefined && details.id !== null) return `id:${details.id}`;
    if (actor && typeof actor === 'object') {
      for (const prop of ['uuid', 'npcId', 'actorId', 'slotKey', 'id']) {
        if (actor[prop] !== undefined && actor[prop] !== null) {
          return `id:${actor.category || actor.type || 'actor'}:${actor[prop]}`;
        }
      }
      let key = objectIds.get(actor);
      if (!key) {
        key = `actor:${nextObjectId++}`;
        objectIds.set(actor, key);
      }
      return key;
    }
    if (identity !== undefined && identity !== null) return `id:${identity}`;
    return `anonymous:${frame}:${order}`;
  }

  function ensureRenderer() {
    if (renderer) return;
    renderer = rendererFactory({ alpha: true, antialias: false, premultipliedAlpha: true });
    renderer.setPixelRatio(1);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.className = 'isla-global-character-layer';
    Object.assign(renderer.domElement.style, {
      position: 'fixed',
      inset: '0',
      width: '100vw',
      height: '100dvh',
      zIndex: '1',
      pointerEvents: 'none',
      display: 'none'
    });
    documentRef.body.appendChild(renderer.domElement);
    overlay = renderer.domElement;
  }

  function setViewport(nextWidth, nextHeight) {
    if (!renderer || !nextWidth || !nextHeight) return;
    if (width === nextWidth && height === nextHeight) return;
    width = nextWidth;
    height = nextHeight;
    renderer.setSize(width, height, false);
    camera.left = 0;
    camera.right = width;
    camera.top = height;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
  }

  function resolveSpatial(actor, supplied) {
    if (supplied) return supplied;
    if (!actor || typeof actor !== 'object') return null;
    const location = positionOf(actor);
    const floorId = actor.floorId || actor.inFloorId || actor.floor;
    const buildingId = actor.buildingId || actor.interiorId;
    if (floorId || buildingId) {
      return {
        districtId: actor.districtId || null,
        buildingId: typeof buildingId === 'object' ? buildingId.id : buildingId || null,
        floorId: typeof floorId === 'object' ? (floorId.id || floorId.floorId) : floorId || null
      };
    }
    if (!location || !windowRef.ISLA_WSD) return null;
    const cell = `${Math.floor(location.x / 2)}:${Math.floor(location.z / 2)}`;
    if (!spatialCells.has(cell)) {
      const hierarchy = windowRef.ISLA_WSD.hierarchyAt(location.x, location.z);
      const surface = windowRef.ISLA_WSD.classifySurfaceAt(location.x, location.z);
      spatialCells.set(cell, {
        districtId: hierarchy.district && hierarchy.district.id || surface.district || null,
        buildingId: hierarchy.building && hierarchy.building.id || null,
        floorId: hierarchy.floor && hierarchy.floor.id || null,
        roomId: hierarchy.room && hierarchy.room.id || null,
        surface: surface.primary
      });
      if (spatialCells.size > 4096) spatialCells.delete(spatialCells.keys().next().value);
    }
    return spatialCells.get(cell);
  }

  function paint(record) {
    const context = record.canvas.getContext('2d');
    context.clearRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
    // Añadir el mismo margen a ambos lados del punto de apoyo original.
    const [color, x, y, ...pose] = record.args;
    drawSprite(context, color, x + (CARD_WIDTH - 128) / 2, y + (CARD_HEIGHT - 160) / 2, ...pose);
    record.texture.needsUpdate = true;
    const performanceLab = windowRef.ISLA_PERFORMANCE;
    if (performanceLab) performanceLab.recordTextureUpdate();
    record.stateKey = stateKey(record.identity, record.args);
    record.lastPaint = now();
    record.dirty = false;
    textureUpdates++;
  }

  function makeRecord(key, identity) {
    const canvas = documentRef.createElement('canvas');
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const texture = new three.CanvasTexture(canvas);
    texture.colorSpace = three.SRGBColorSpace;
    const material = new three.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.01,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
    const mesh = new three.Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    const record = {
      key, identity, actor: actorDetails(identity).actor, canvas, texture, material, mesh,
      args: [], stateKey: '', lastPaint: 0, dirty: true, visible: false,
      seenFrame: 0, lastSeen: now(), lod: 3, x: 0, y: 0, size: 0,
      fromX: 0, fromY: 0, targetX: 0, targetY: 0,
      moveStarted: now(), moveDuration: 0, spatial: null, spatialCell: ''
    };
    records.set(key, record);
    return record;
  }

  function captureSprite(identity, args, x, y, size) {
    if (!enabled || !capturing) return false;
    const details = actorDetails(identity);
    const key = resolveKey(identity, details.actor);
    const record = records.get(key) || makeRecord(key, identity);
    const timestamp = now();
    record.identity = identity;
    record.actor = details.actor;
    record.args = args;
    record.lod = lodFor(size, details.role);
    record.seenFrame = frame;
    record.lastSeen = timestamp;
    record.visible = true;
    record.mesh.visible = true;
    record.size = size;
    record.fromX = record.mesh.position.x || x;
    record.fromY = record.mesh.position.y || height - y;
    record.targetX = x;
    record.targetY = height - y + size * 1.55;
    record.moveStarted = timestamp;
    record.moveDuration = Math.min(100, Math.max(16, timestamp - lastSimulationFrame));
    record.mesh.scale.set(size * 2.3 * CARD_WIDTH / 128, size * 3.1 * CARD_HEIGHT / 160, 1);
    record.mesh.renderOrder = order++;
    record.mesh.material.opacity = 1;
    record.spatial = resolveSpatial(details.actor, details.spatial);
    const nextState = stateKey(identity, args);
    if (record.dirty || record.stateKey !== nextState) paint(record);
    return true;
  }

  function beginFrame(viewWidth, viewHeight) {
    if (!enabled) return;
    setViewport(viewWidth, viewHeight);
    frame++;
    order = 0;
    capturing = true;
  }

  function endFrame() {
    if (!enabled || !capturing) return;
    capturing = false;
    const timestamp = now();
    for (const record of records.values()) {
      if (record.seenFrame !== frame) {
        record.visible = false;
        record.mesh.visible = false;
      }
    }
    lastSimulationFrame = timestamp;
    for (const [key, record] of records) {
      if (!record.visible && frame - record.seenFrame > STALE_FRAMES) {
        scene.remove(record.mesh);
        record.texture.dispose();
        record.material.dispose();
        records.delete(key);
      }
    }
    while (records.size > MAX_TRACKED_ACTORS) {
      const oldest = [...records.values()].filter(record => !record.visible)
        .sort((a, b) => a.lastSeen - b.lastSeen)[0];
      if (!oldest) break;
      scene.remove(oldest.mesh);
      oldest.texture.dispose();
      oldest.material.dispose();
      records.delete(oldest.key);
    }
  }

  function render(nowMs) {
    if (!enabled || !renderer) return;
    const targetInterval = frameRate ? 1000 / frameRate : 1000 / 60;
    if (nowMs - lastRender < targetInterval - 0.5) return;
    const performanceLab = windowRef.ISLA_PERFORMANCE;
    if (performanceLab && !performanceLab.isEnabled('rendering')) return;
    const started = now();
    lastRender = nowMs;
    for (const record of records.values()) {
      if (!record.visible) continue;
      const elapsed = nowMs - record.moveStarted;
      const t = Math.max(0, Math.min(1, elapsed / Math.max(1, record.moveDuration)));
      record.mesh.position.x = record.fromX + (record.targetX - record.fromX) * t;
      record.mesh.position.y = record.fromY + (record.targetY - record.fromY) * t;
      const interval = repaintInterval(record.lod, frameRate);
      const action = record.args[9];
      const talking = !!record.args[8];
      const moving = !!record.args[5];
      const animated = moving || talking || ANIMATED_ACTIONS.has(action);
      if (record.dirty || (animated && nowMs - record.lastPaint >= interval)) paint(record);
    }
    if (performanceLab) performanceLab.measure('characters.overlay-render', () => renderer.render(scene, camera));
    else renderer.render(scene, camera);
    lastFrameMs = Math.max(0, now() - started);
    fpsFrames++;
    if (nowMs - fpsStarted >= 1000) {
      measuredFps = fpsFrames * 1000 / (nowMs - fpsStarted);
      fpsFrames = 0;
      fpsStarted = nowMs;
    }
  }

  function animationFrame(timestamp) {
    rafHandle = 0;
    if (!enabled) return;
    render(timestamp);
    rafHandle = requestFrame(animationFrame);
  }

  function setEnabled(value) {
    if (value) {
      ensureRenderer();
      enabled = true;
      const performanceLab = windowRef.ISLA_PERFORMANCE;
      if (performanceLab) performanceLab.setLoop('characters-overlay', true);
      overlay.style.display = 'block';
      lastRender = 0;
      if (!rafHandle) rafHandle = requestFrame(animationFrame);
      return;
    }
    enabled = false;
    const performanceLab = windowRef.ISLA_PERFORMANCE;
    if (performanceLab) performanceLab.setLoop('characters-overlay', false);
    capturing = false;
    if (rafHandle) cancelFrame(rafHandle);
    rafHandle = 0;
    if (overlay) overlay.style.display = 'none';
    for (const record of records.values()) record.mesh.visible = false;
  }

  function releaseRenderer() {
    if (!renderer) return false;
    renderer.dispose();
    if (typeof renderer.forceContextLoss === 'function') renderer.forceContextLoss();
    if (overlay) overlay.remove();
    renderer = null;
    overlay = null;
    width = 0;
    height = 0;
    return true;
  }

  return Object.freeze({
    get enabled() { return enabled; },
    get isCapturing() { return capturing; },
    beginFrame,
    endFrame,
    captureSprite,
    setEnabled,
    releaseRenderer,
    setFrameRate(value) {
      frameRate = Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
    },
    setPopulationCount(value) {
      populationTotal = Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
    },
    getCharacterState(identity) {
      const details = actorDetails(identity);
      const key = resolveKey(identity, details.actor);
      const record = records.get(key);
      return record ? {
        key: record.key, visible: record.visible, lod: record.lod,
        spatial: record.spatial, x: record.targetX, y: record.targetY
      } : null;
    },
    getStats() {
      const visible = [...records.values()].filter(record => record.visible).length;
      return {
        enabled, populationTotal, trackedActors: records.size, visibleActors: visible,
        fps: measuredFps, frameMs: lastFrameMs, drawCalls: renderer && renderer.info.render.calls || 0,
        textureUpdates, estimatedTextureBytes: records.size * CARD_WIDTH * CARD_HEIGHT * 4
      };
    },
    renderNow: render
  });
}

export function installGlobalCharacterRenderer() {
  const canvas = document.getElementById('cv');
  if (!canvas || !window.ISLA_CHARACTER_DRAW) {
    throw new Error('No se pudo instalar el motor global: faltan el canvas principal o el dibujante 2D.');
  }
  const renderer = createGlobalCharacterRenderer({
    screenCanvas: canvas,
    drawSprite: (context, ...args) => window.ISLA_CHARACTER_DRAW.drawSprite(context, ...args)
  });
  window.ISLA_GLOBAL_CHARACTER_RENDERER = renderer;
  const rawConfig = localStorage.getItem('islacero_gfx');
  if (rawConfig) {
    const config = JSON.parse(rawConfig);
    renderer.setFrameRate(Number(config.fpsCap) || 0);
    if (config.characterRenderer === 'three') renderer.setEnabled(true);
  }
  return renderer;
}
