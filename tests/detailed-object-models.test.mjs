import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const drawn = [];
const scope = {
  window: {}, CX: 0, CH: 3, CZ0: 5, F: 500, SW: 800, OL: '#000000',
  ctx: { save() {}, restore() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {} },
  PJ(x, y, z) { return [400 + x * 500 / (5 - z), (3 - y) * 500 / (5 - z)]; },
  quad(...args) { drawn.push(args); },
  sh(color) { return color; }
};
vm.createContext(scope);
for (const file of ['js/36-model-editor-data.js', 'js/36-detailed-object-models.js',
  'js/36-phase1-object-models.js', 'js/36-phase2-object-models.js',
  'js/36-phase3-object-models.js', 'js/36-phase4-object-models.js',
  'js/36-phase5-object-models.js',
  'js/37-model-editor-runtime.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), scope);
}

test('laptop y caja registradora tienen siluetas y detalles visibles propios', () => {
  for (const [kind, required, visible] of [
    ['laptop', ['screen-shell', 'display', 'hinge', 'keyboard', 'touchpad'], '#38bdf8'],
    ['register', ['cash-drawer', 'drawer-handle', 'keys-row-1', 'price-display', 'receipt'], '#4ade80']
  ]) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${kind}`];
    assert.ok(model, kind);
    for (const part of required) assert.ok(model.parts.some(item => item.id === part), `${kind}: ${part}`);
    drawn.length = 0;
    assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${kind}`, { x: 0, z: 0 }, model.bounds,
      { ax: 'z', dir: 1 }), true);
    assert.ok(drawn.some(face => face[4] === visible), `${kind}: detalle frontal visible`);
    assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
  }
});

test('la PC y la portátil conservan proporciones visuales sin reducir su huella de colisión', () => {
  const project = scope.PJ;
  scope.PJ = (x, y, z) => [x, y, z];
  try {
    for (const [kind, bounds] of [
      ['laptop', { x: 1.5, y: .35, z: .4 }],
      ['desktop-pc', { x: 1.85, y: .92, z: .88 }]
    ]) {
      const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${kind}`];
      drawn.length = 0;
      scope.window.ISLA_MODEL_RENDER(`furniture:${kind}`, { x: 0, z: 0 }, bounds);
      const xs = drawn.flatMap(face => face.slice(0, 4).map(point => point[0]));
      const visibleWidth = Math.max(...xs) - Math.min(...xs);
      const uniformScale = Math.min(bounds.x / model.bounds.x,
        bounds.y / model.bounds.y, bounds.z / model.bounds.z);
      assert.ok(visibleWidth <= model.bounds.x * uniformScale + .01, kind);
      const [collision] = scope.window.ISLA_MODEL_COLLISION_RECTS(`furniture:${kind}`,
        { x: 0, z: 0 }, bounds);
      assert.ok(Math.abs(collision.x1 - collision.x0 - bounds.x) < .001, `${kind}: colisión`);
    }
  } finally {
    scope.PJ = project;
  }
});

test('la nevera comercial tiene exhibición y compresor distintos de la doméstica', () => {
  const models = scope.window.ISLA_MODEL_DATA.models;
  const home = models['furniture:home-fridge'];
  const commercial = models['furniture:display-fridge'];
  assert.ok(home.parts.some(part => part.id === 'freezer-door'));
  assert.ok(commercial.parts.some(part => part.id === 'glass'));
  assert.ok(commercial.parts.some(part => part.id === 'compressor-vent'));
  assert.equal(commercial.parts.filter(part => part.id.startsWith('bottle-')).length, 9);
});

test('la banca y la estantería tienen estructura abierta y se ven desde cuatro lados', () => {
  for (const [key, definingPart] of [
    ['bench_park', 'back-slat-high'], ['storage-shelf', 'shelf-2']
  ]) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model?.parts.some(part => part.id === definingPart), key);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
    }
  }
});

test('infraestructura y taller tienen diez modelos con piezas visibles', () => {
  const cases = [
    ['diesel-generator', 'engine-case'], ['sector-transformer', 'cooling-fin-0'],
    ['solar-array', 'cells'], ['battery-inverter', 'inverter-screen'],
    ['breaker-panel', 'breaker-0-0'], ['air-compressor', 'pressure-tank'],
    ['arc-welder', 'cable-port'], ['heavy-workbench', 'vise-jaw'],
    ['hydraulic-lift', 'hydraulic-post--1'], ['warehouse-forklift', 'mast--1']
  ];
  for (const [key, definingPart] of cases) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model?.parts.some(part => part.id === definingPart), key);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
    }
  }
});

test('tecnología y comercio muestran once modelos diferenciados en cuatro orientaciones', () => {
  const cases = [
    ['desktop-pc', 'monitor-frame'], ['fiber-router', 'left-antenna'],
    ['game-console', 'controller'], ['card-terminal', 'card-slot'],
    ['display-fridge', 'bottle-0'], ['chest-freezer', 'lid'],
    ['refrigerated-case', 'product-0'], ['ice-maker', 'ice-cube-0'],
    ['soda-dispenser', 'nozzle-0'], ['commercial-fryer', 'left-basket'],
    ['cola-vending', 'drink-0-0']
  ];
  for (const [key, definingPart] of cases) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model?.parts.some(part => part.id === definingPart), key);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
    }
  }
});

test('los diez modelos de hogar y baño tienen piezas propias y caras proyectables', () => {
  const cases = [
    ['home-bed', 'pillow-left'], ['home-sofa', 'seat-cushion-0'],
    ['dining-table', 'leg--1--1'], ['wardrobe', 'left-handle'],
    ['home-fridge', 'freezer-door'], ['range-oven', 'burner--1--1'],
    ['home-washer', 'drum-window'], ['home-toilet', 'bowl-opening'],
    ['home-basin', 'tap-spout'], ['home-shower', 'shower-head']
  ];
  for (const [key, definingPart] of cases) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${key}`];
    assert.ok(model?.parts.some(part => part.id === definingPart), key);
    assert.ok(model.colliders?.length > 0, `${key}: colisión`);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${key}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${key} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
    }
  }
});

test('los ocho reemplazos de la fase 1 conservan detalles y proyectan cuatro orientaciones', () => {
  const cases = [
    ['chair', 'backrest', '#c0843d'],
    ['mirror', 'glass', '#b9e5f7'],
    ['bathtub', 'water', '#7dd3fc'],
    ['microwave', 'door-window', '#172b3d'],
    ['coffeemaker', 'carafe', '#243b4a'],
    ['printer', 'paper', '#ffffff'],
    ['cctv', 'lens', '#38bdf8'],
    ['streetlamp', 'diffuser', '#fef08a']
  ];
  for (const [kind, definingPart, visibleColor] of cases) {
    const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${kind}`];
    assert.ok(model?.parts.some(part => part.id === definingPart), kind);
    for (const ax of ['x', 'z']) for (const dir of [-1, 1]) {
      drawn.length = 0;
      assert.equal(scope.window.ISLA_MODEL_RENDER(`furniture:${kind}`, { x: 0, z: 0 },
        model.bounds, { ax, dir }), true);
      assert.ok(drawn.length > 0, `${kind} ${ax} ${dir}`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
      if (ax === 'z' && dir === 1)
        assert.ok(drawn.some(face => face[4] === visibleColor), `${kind}: detalle visible`);
    }
  }
});

test('el juego proyecta inclinaciones y cilindros con caras visibles', () => {
  const project = scope.PJ;
  scope.PJ = (x, y, z) => [x, y, z];
  try {
    drawn.length = 0;
    const laptop = scope.window.ISLA_MODEL_DATA.models['furniture:laptop'];
    scope.window.ISLA_MODEL_RENDER('furniture:laptop', { x: 0, z: 0 }, laptop.bounds);
    const screen = drawn.find(face => face[4] === '#38bdf8' &&
      Math.abs(face[0][2] - face[3][2]) > .02);
    assert.ok(screen, 'la pantalla se inclina hacia atrás');

    drawn.length = 0;
    const register = scope.window.ISLA_MODEL_DATA.models['furniture:register'];
    scope.window.ISLA_MODEL_RENDER('furniture:register', { x: 0, z: 0 }, register.bounds);
    const slopedTop = drawn.find(face => face[4] === '#94a3b8' &&
      Math.abs(face[0][1] - face[3][1]) > .03);
    assert.ok(slopedTop, 'el teclado tiene superficie inclinada');

    drawn.length = 0;
    const washer = scope.window.ISLA_MODEL_DATA.models['furniture:home-washer'];
    scope.window.ISLA_MODEL_RENDER('furniture:home-washer', { x: 0, z: 0 }, washer.bounds);
    const windowPoints = drawn.filter(face => face[4] === '#38bdf8')
      .flatMap(face => face.slice(0, 4));
    assert.ok(windowPoints.length > 12, 'la puerta de la lavadora es facetada');
    const span = axis => Math.max(...windowPoints.map(point => point[axis])) -
      Math.min(...windowPoints.map(point => point[axis]));
    assert.ok(span(0) > .3 && span(1) > .3, 'la puerta conserva forma circular');

    for (const kind of ['hydrant', 'tank', 'bin']) {
      drawn.length = 0;
      const model = scope.window.ISLA_MODEL_DATA.models[`furniture:${kind}`];
      scope.window.ISLA_MODEL_RENDER(`furniture:${kind}`, { x: 0, z: 0 }, model.bounds);
      assert.ok(drawn.length > 15, `${kind} tiene lados facetados`);
      assert.ok(drawn.every(face => face.slice(0, 4).every(point => point.every(Number.isFinite))));
    }
    assert.ok(scope.window.ISLA_MODEL_DATA.models['furniture:hydrant'].parts
      .some(part => part.id === 'front-nozzle' && part.tiltX), 'la boquilla frontal apunta hacia fuera');
  } finally {
    scope.PJ = project;
  }
});
