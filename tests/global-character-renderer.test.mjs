import test from 'node:test';
import assert from 'node:assert/strict';
import { createGlobalCharacterRenderer } from '../js/73-global-character-renderer.mjs';

function makeRenderer() {
  const scene = {
    children: [],
    add(mesh) { this.children.push(mesh); },
    remove(mesh) { this.children = this.children.filter(item => item !== mesh); }
  };
  class FakeScene {
    constructor() { return scene; }
  }
  class FakeCamera {
    constructor() { this.position = { z: 0 }; }
    updateProjectionMatrix() {}
  }
  class FakeGeometry {}
  class FakeTexture {
    constructor(canvas) { this.image = canvas; }
    dispose() {}
  }
  class FakeMaterial {
    constructor(options) { Object.assign(this, options); }
    dispose() {}
  }
  class FakeMesh {
    constructor(geometry, material) {
      this.geometry = geometry;
      this.material = material;
      this.position = { x: 0, y: 0, z: 0 };
      this.scale = { set(x, y, z) { Object.assign(this, { x, y, z }); } };
    }
  }
  const webgl = {
    info: { render: { calls: 0 } },
    domElement: { style: {}, remove() { this.removed = true; } },
    renderCount: 0,
    dispose() { this.disposed = true; },
    forceContextLoss() { this.contextLost = true; },
    setPixelRatio() {},
    setClearColor() {},
    setSize() {},
    render(currentScene) {
      this.renderCount++;
      this.info.render.calls = currentScene.children.filter(mesh => mesh.visible).length;
    }
  };
  const fakeThree = {
    Scene: FakeScene,
    OrthographicCamera: FakeCamera,
    PlaneGeometry: FakeGeometry,
    CanvasTexture: FakeTexture,
    MeshBasicMaterial: FakeMaterial,
    Mesh: FakeMesh,
    SRGBColorSpace: 'srgb'
  };
  let timestamp = 0;
  const spatialCalls = { hierarchy: 0, surface: 0 };
  const context = { clearRect() {} };
  const documentRef = {
    body: { appendChild() {} },
    createElement() {
      return { getContext: () => context, width: 0, height: 0 };
    }
  };
  const renderer = createGlobalCharacterRenderer({
    THREE: fakeThree,
    screenCanvas: {},
    drawSprite() {},
    documentRef,
    windowRef: {
      ISLA_WSD: {
        hierarchyAt() {
          spatialCalls.hierarchy++;
          return { district: { id: 'barrio-sur' }, building: null, floor: null, room: null };
        },
        classifySurfaceAt() {
          spatialCalls.surface++;
          return { district: 'barrio-sur', primary: 'sidewalk' };
        }
      }
    },
    now: () => timestamp,
    requestFrame: () => 1,
    cancelFrame() {},
    rendererFactory: () => webgl
  });
  return {
    renderer,
    webgl,
    spatialCalls,
    setTime(value) { timestamp = value; }
  };
}

function cardArgs(color = '#3a86ff', action = 'idle') {
  return [color, 64, 145, 43, 1, 0, 1, 0, false, action, false, 'f', false, 0];
}

test('global renderer pools stable actors and separates population from visible characters', () => {
  const { renderer, webgl, setTime, spatialCalls } = makeRenderer();
  renderer.setEnabled(true);
  renderer.setPopulationCount(1000);
  const actors = Array.from({ length: 1000 }, (_, index) => ({
    id: `npc-${index}`, x: index, z: index * 0.1
  }));

  renderer.beginFrame(800, 600);
  for (const actor of actors) renderer.captureSprite(actor, cardArgs(), actor.x, 300, 20);
  renderer.endFrame();
  setTime(20);
  renderer.renderNow(20);

  assert.deepEqual(
    (({ populationTotal, trackedActors, visibleActors }) =>
      ({ populationTotal, trackedActors, visibleActors }))(renderer.getStats()),
    { populationTotal: 1000, trackedActors: 1000, visibleActors: 1000 }
  );
  assert.equal(webgl.info.render.calls, 1000);
  assert.equal(renderer.getCharacterState(actors[0]).spatial.districtId, 'barrio-sur');
  assert.ok(spatialCalls.hierarchy > 0);

  renderer.beginFrame(800, 600);
  for (const actor of actors.slice(0, 100)) {
    renderer.captureSprite(actor, cardArgs(), actor.x + 1, 300, 20);
  }
  renderer.endFrame();
  setTime(40);
  renderer.renderNow(40);

  const stats = renderer.getStats();
  assert.equal(stats.populationTotal, 1000);
  assert.equal(stats.trackedActors, 1000);
  assert.equal(stats.visibleActors, 100);
  assert.equal(webgl.info.render.calls, 100);
  assert.ok(stats.textureUpdates >= 1000);
});

test('important appearance changes repaint immediately and LOD remains visual-only', () => {
  const { renderer, setTime } = makeRenderer();
  const actor = { id: 'resident-1', x: 2, z: 4 };
  renderer.setEnabled(true);
  renderer.beginFrame(640, 480);
  renderer.captureSprite(actor, cardArgs(), 200, 220, 10);
  renderer.endFrame();
  const first = renderer.getStats().textureUpdates;
  assert.equal(renderer.getCharacterState(actor).lod, 3);

  setTime(16);
  renderer.beginFrame(640, 480);
  renderer.captureSprite(actor, cardArgs('#e63946'), 201, 220, 10);
  renderer.endFrame();
  assert.equal(renderer.getStats().textureUpdates, first + 1);
  assert.equal(renderer.getCharacterState(actor).visible, true);
});

test('handles the requested synthetic population sizes without equating them to visible actors', () => {
  const { renderer, setTime } = makeRenderer();
  const actors = Array.from({ length: 1000 }, (_, index) => ({ id: `stress-${index}` }));
  renderer.setEnabled(true);

  for (const count of [150, 300, 500, 1000]) {
    renderer.setPopulationCount(count);
    renderer.beginFrame(800, 600);
    for (const actor of actors.slice(0, count)) {
      renderer.captureSprite(actor, cardArgs(), 100, 200, 16);
    }
    renderer.endFrame();
    setTime(count);
    renderer.renderNow(count);
    const stats = renderer.getStats();
    assert.equal(stats.populationTotal, count);
    assert.equal(stats.visibleActors, count);
    assert.equal(stats.trackedActors, count);
  }
});

test('presentation caps are independent from actor collection and can switch between 30 and 60 FPS', () => {
  const { renderer, webgl } = makeRenderer();
  const actor = { id: 'moving-actor' };
  renderer.setFrameRate(30);
  renderer.setEnabled(true);
  renderer.beginFrame(800, 600);
  renderer.captureSprite(actor, cardArgs('#3a86ff', 'walk'), 120, 200, 30);
  renderer.endFrame();

  renderer.renderNow(16);
  assert.equal(webgl.renderCount, 0);
  renderer.renderNow(34);
  assert.equal(webgl.renderCount, 1);
  assert.equal(renderer.getStats().visibleActors, 1);

  renderer.setFrameRate(0);
  renderer.renderNow(51);
  assert.equal(webgl.renderCount, 2);
});

test('releases the overlay WebGL renderer and recreates it when re-enabled', () => {
  const { renderer, webgl } = makeRenderer();
  renderer.setEnabled(true);
  renderer.setEnabled(false);

  assert.equal(renderer.releaseRenderer(), true);
  assert.equal(webgl.disposed, true);
  assert.equal(webgl.contextLost, true);
  assert.equal(webgl.domElement.removed, true);

  renderer.setEnabled(true);
  assert.equal(renderer.enabled, true);
});
