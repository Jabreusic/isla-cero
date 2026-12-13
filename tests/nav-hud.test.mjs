import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import test from 'node:test';

const navSource = readFileSync(new URL('../js/68-nav-hud.js', import.meta.url), 'utf8');

function createMockCtx(width = 800, height = 600) {
  const texts = [];
  const ctx = {
    canvas: { width, height },
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    closePath() {},
    arc() {},
    ellipse() {},
    fill() {},
    stroke() {},
    createLinearGradient() { return { addColorStop() {} }; },
    measureText(t) { return { width: String(t).length * 7 }; },
    fillText(t, x, y) { texts.push({ text: String(t), x, y }); }
  };
  return { ctx, texts };
}

function createHarness(overrides = {}) {
  const S = {
    phone: {},
    task: null,
    ...overrides
  };
  const pl = { x: 0, z: 0 };
  const toasts = [];
  const places = {
    banco: { id: 'banco', n: 'Banco de Cero', x: 60, z: -80 },
    rosa: { id: 'rosa', n: 'Colmado de Rosa', x: 2, z: -2 }
  };

  const dom = {
    gpsHud: { hidden: true, dataset: {} },
    gpsArrow: { style: {} },
    gpsLabel: { textContent: '' },
    gpsDist: { textContent: '' },
    gpsClear: { hidden: true },
    mpHud: { hidden: true, innerHTML: '' }
  };

  const context = createContext({
    S,
    pl,
    phoneMapPlace: id => places[id] || null,
    taskPos: () => (S.task && S.task.x !== undefined ? [S.task.x, S.task.z] : null),
    toast: msg => toasts.push(msg),
    save: () => {},
    document: { getElementById: id => dom[id] || null }
  });

  runInContext(navSource, context);
  return { S, pl, toasts, dom, NAV_HUD: context.NAV_HUD };
}

test('resolveGpsTarget prioritizes phone map route, auto-clears on arrival, and falls back to S.task', () => {
  const { S, pl, toasts, NAV_HUD } = createHarness({
    phone: { route: 'banco' },
    task: { t: 'Reparto', destN: 'Taller de Chino', x: 15, z: 10 }
  });

  const t1 = NAV_HUD.resolveGpsTarget();
  assert.equal(t1.kind, 'gps');
  assert.equal(t1.label, 'Banco de Cero');
  assert.equal(t1.canClear, true);
  assert.equal(t1.dist, 100);

  // Move to Colmado de Rosa route (within 5.5m) -> auto-clears and notifies arrival
  S.phone.route = 'rosa';
  const t2 = NAV_HUD.resolveGpsTarget();
  assert.equal(S.phone.route, undefined);
  assert.ok(toasts.some(m => m.includes('Llegaste a Colmado de Rosa')));
  // Falls back immediately to active task
  assert.equal(t2.kind, 'task');
  assert.equal(t2.label, 'Taller de Chino');
  assert.equal(t2.canClear, false);

  // Manual clearGpsRoute
  S.phone.route = 'banco';
  assert.equal(NAV_HUD.clearGpsRoute(), true);
  assert.equal(S.phone.route, undefined);
});

test('cardinalLabel maps world deltas to N/NE/E/S/O accurately', () => {
  const { NAV_HUD } = createHarness();
  assert.equal(NAV_HUD.cardinalLabel(0, -10), 'N');
  assert.equal(NAV_HUD.cardinalLabel(10, -10), 'NE');
  assert.equal(NAV_HUD.cardinalLabel(10, 0), 'E');
  assert.equal(NAV_HUD.cardinalLabel(0, 10), 'S');
  assert.equal(NAV_HUD.cardinalLabel(-10, 0), 'O');
});

test('drawGpsEdgePointer renders named distance badge when off-screen and skips when on-screen', () => {
  const { pl, NAV_HUD } = createHarness();
  const target = { x: 80, z: -60, label: 'Banco de Cero', icon: '📍', color: '#38bdf8' };

  const { ctx: ctxOn, texts: textsOn } = createMockCtx(800, 600);
  const drewOn = NAV_HUD.drawGpsEdgePointer(ctxOn, target, [400, 320], pl, 800, 600, 200);
  assert.equal(drewOn, false);
  assert.equal(textsOn.length, 0);

  const { ctx: ctxOff, texts: textsOff } = createMockCtx(800, 600);
  const drewOff = NAV_HUD.drawGpsEdgePointer(ctxOff, target, [-50, 320], pl, 800, 600, 200);
  assert.equal(drewOff, true);
  assert.ok(textsOff.some(t => t.text.includes('Banco de Cero') && t.text.includes('100m')));
});

test('drawMultiplayerIndicators draws off-screen players with name, distance, interior tag, and de-overlaps slots', () => {
  const { pl, NAV_HUD } = createHarness();
  const remotes = {
    p1: { id: 'p1', name: 'Carlos', rx: 50, rz: 0, floorId: '' },
    p2: { id: 'p2', name: 'Ana', rx: 60, rz: 2, floorId: '' },
    p3: { id: 'p3', name: 'Luis', rx: 5, rz: 5, floorId: 'casa_barrio' },
    p4: { id: 'p4', name: 'Visible', rx: 3, rz: 3, floorId: '' }
  };

  const projFn = (x, z) => (x === 3 && z === 3 ? [400, 340] : [950, 300]);
  const { ctx, texts } = createMockCtx(800, 600);
  const drawn = NAV_HUD.drawMultiplayerIndicators(ctx, remotes, projFn, pl, 800, 600, 200, '');

  // p4 is on-screen on same floor -> skipped; p1, p2, p3 drawn
  assert.equal(drawn.length, 3);
  assert.ok(texts.some(t => t.text.includes('Carlos') && t.text.includes('50m')));
  assert.ok(texts.some(t => t.text.includes('Ana') && t.text.includes('60m')));
  assert.ok(texts.some(t => t.text.includes('Luis') && t.text.includes('Interior')));

  // p1 and p2 are on the same right edge -> vertical positions separated
  const d1 = drawn.find(d => d.id === 'p1');
  const d2 = drawn.find(d => d.id === 'p2');
  assert.ok(Math.abs(d1.y - d2.y) >= 30);
});

test('updateHudDom populates #gpsHud and #mpHud and hides them when empty', () => {
  const { pl, dom, NAV_HUD } = createHarness();
  NAV_HUD.updateHudDom(
    { x: 30, z: -40, label: 'Banco de Cero', icon: '📍', kind: 'gps', canClear: true },
    { p1: { id: 'p1', name: 'Carlos', rx: 12, rz: 0 } },
    pl
  );

  assert.equal(dom.gpsHud.hidden, false);
  assert.equal(dom.gpsHud.dataset.kind, 'gps');
  assert.equal(dom.gpsLabel.textContent, '📍 Banco de Cero');
  assert.equal(dom.gpsDist.textContent, '50m · NE');
  assert.equal(dom.gpsClear.hidden, false);

  assert.equal(dom.mpHud.hidden, false);
  assert.ok(dom.mpHud.innerHTML.includes('Carlos'));
  assert.ok(dom.mpHud.innerHTML.includes('12m'));

  NAV_HUD.updateHudDom(null, {}, pl);
  assert.equal(dom.gpsHud.hidden, true);
  assert.equal(dom.mpHud.hidden, true);
});
